"use client";

import { useEffect, useImperativeHandle, useRef, forwardRef } from "react";

export interface EldritchShaderState {
  time: number;
  cover: number;
  reveal: number;
  sweep: number;
  energy: number;
}

export interface EldritchPortalShaderHandle {
  renderFrame: (state: EldritchShaderState) => void;
  isWebGLReady: () => boolean;
}

const VERTEX_SHADER_SRC = `
attribute vec2 a_pos;
varying vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

// Synthesized from heygen-com/hyperframes shader-transitions
// (ridged-burn + sdf-iris + swirl-vortex + light-leak + ACES filmic tone-map)
const FRAGMENT_SHADER_SRC = `
precision highp float;

varying vec2 v_uv;
uniform vec2 u_resolution;
uniform vec2 u_origin;
uniform float u_time;
uniform float u_cover;
uniform float u_cover_max;
uniform float u_reveal;
uniform float u_reveal_max;
uniform float u_sweep;
uniform float u_energy;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 4; i++) {
    v += a * vnoise(p);
    p = rot * p * 2.03;
    a *= 0.5;
  }
  return v;
}

float ridged(vec2 p) {
  float v = 0.0;
  float a = 0.55;
  mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 4; i++) {
    v += a * (1.0 - abs(vnoise(p) * 2.0 - 1.0));
    p = rot * p * 2.04;
    a *= 0.5;
  }
  return v;
}

vec3 aces(vec3 x) {
  return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
}

vec3 slingRingFire(vec2 delta, float dist, float radius, float activeMask, float timeSign) {
  if (activeMask <= 0.001 || radius <= 0.002) return vec3(0.0);

  float angle = atan(delta.y, delta.x);
  vec2 polarUV = vec2(angle * 3.8 + u_time * 3.4 * timeSign, dist * 16.0 - u_time * 2.6);
  float flameNoise = ridged(polarUV);
  float perturbedDist = dist + (flameNoise - 0.55) * 0.025 * activeMask;

  float edgeDiff = abs(perturbedDist - radius);
  float ringCore = exp(-edgeDiff * 54.0);
  float ringMid  = exp(-abs(perturbedDist - radius + 0.015) * 24.0) * 0.65;
  float ringHalo = exp(-edgeDiff * 11.5) * 0.44;

  float heat = clamp(ringCore * 1.25 + ringMid * 0.72 + ringHalo * 0.5, 0.0, 1.0);

  vec3 ember  = vec3(0.76, 0.22, 0.03);
  vec3 orange = vec3(0.98, 0.48, 0.08);
  vec3 gold   = vec3(1.00, 0.80, 0.30);
  vec3 white  = vec3(1.00, 0.97, 0.88);

  vec3 col = mix(ember, orange, smoothstep(0.0, 0.3, heat));
  col = mix(col, gold, smoothstep(0.28, 0.62, heat));
  col = mix(col, white, smoothstep(0.65, 1.0, heat));

  float sparkBand = exp(-abs(dist - radius) * 20.0);
  vec2 sparkUV1 = vec2(angle * 18.0 + u_time * 5.8 * timeSign, dist * 55.0 - u_time * 6.2);
  vec2 sparkUV2 = vec2(angle * 28.0 - u_time * 4.2 * timeSign, dist * 78.0 - u_time * 8.5);
  float sp1 = smoothstep(0.84, 0.96, vnoise(sparkUV1)) * sparkBand;
  float sp2 = smoothstep(0.88, 0.98, vnoise(sparkUV2)) * sparkBand;
  vec3 sparks = gold * sp1 * 2.3 + white * sp2 * 3.1;

  return (col * heat * 2.15 + sparks) * activeMask;
}

void main() {
  float aspect = u_resolution.x / max(1.0, u_resolution.y);
  vec2 aspectScale = vec2(aspect, 1.0);

  vec2 dCover = (v_uv - u_origin) * aspectScale;
  float distCover = length(dCover);

  vec2 dCenter = (v_uv - vec2(0.5)) * aspectScale;
  float distCenter = length(dCenter);

  float coverAngle = atan(dCover.y, dCover.x);
  float coverEdgePerturb =
    (ridged(vec2(coverAngle * 3.0 + u_time * 2.2, distCover * 9.0)) - 0.5) * 0.017;
  float coverMask = smoothstep(
    u_cover + 0.013,
    u_cover - 0.013,
    distCover + coverEdgePerturb
  );

  float revealAngle = atan(dCenter.y, dCenter.x);
  float revealEdgePerturb =
    (ridged(vec2(revealAngle * 3.0 - u_time * 2.5, distCenter * 9.0)) - 0.5) * 0.017;
  float revealMask = u_reveal > 0.001
    ? smoothstep(
        u_reveal + 0.013,
        u_reveal - 0.013,
        distCenter + revealEdgePerturb
      )
    : 0.0;

  float portalBody = clamp(coverMask * (1.0 - revealMask), 0.0, 1.0);

  // Swirl-vortex cosmic dimension interior + warm Eldritch sanctum glow
  float swirlAng = (1.0 - clamp(distCenter, 0.0, 1.0)) * 1.45 + u_time * 0.28;
  float cs = cos(swirlAng);
  float sn = sin(swirlAng);
  vec2 swirlUV = vec2(
    dCenter.x * cs - dCenter.y * sn,
    dCenter.x * sn + dCenter.y * cs
  );
  float nebula = fbm(swirlUV * 3.1 + vec2(u_time * 0.12, -u_time * 0.08));

  vec3 spaceDeep   = vec3(0.016, 0.020, 0.055);
  vec3 spaceIndigo = vec3(0.048, 0.052, 0.128);
  vec3 sanctumWarm = vec3(0.26, 0.115, 0.04);
  vec3 violetMist  = vec3(0.11, 0.072, 0.22);

  float centerGlow = exp(-distCenter * distCenter * 5.0);
  float midRingAura = exp(-abs(distCenter - 0.27) * 8.2) * 0.38;

  vec3 bg = mix(spaceDeep, spaceIndigo, clamp(nebula * 0.95, 0.0, 1.0));
  bg += violetMist * nebula * smoothstep(0.18, 0.72, distCenter) * 0.46;
  bg += sanctumWarm * (centerGlow * 0.88 + midRingAura) * (0.62 + 0.38 * nebula) * u_energy;

  // Optical cinema vignette
  float vig = smoothstep(1.25, 0.30, distCenter);
  bg *= mix(0.68, 1.06, vig);

  // HyperFrames light-sweep-pass: diagonal traveling golden key light + anamorphic flare
  float diagCoord = v_uv.x * 0.72 + v_uv.y * 0.52;
  float sweepBand = exp(-pow((diagCoord - u_sweep) * 5.8, 2.0));
  float anamorphicStreak = exp(-abs(v_uv.y - 0.5) * 18.0) * sweepBand * 0.45;
  vec3 sweepColor =
    vec3(1.0, 0.80, 0.42) * sweepBand * 0.16 +
    vec3(1.0, 0.92, 0.72) * anamorphicStreak * 0.30;
  bg += sweepColor * u_energy;

  // Subtle film grain to prevent dark gradient banding
  float grain = (hash(gl_FragCoord.xy + fract(u_time) * 100.0) - 0.5) * 0.017;
  bg += grain;

  float coverActive =
    smoothstep(0.0, 0.07, u_cover) *
    (1.0 - smoothstep(u_cover_max * 0.86, u_cover_max, u_cover));
  float revealActive =
    smoothstep(0.0, 0.07, u_reveal) *
    (1.0 - smoothstep(u_reveal_max * 0.84, u_reveal_max, u_reveal));

  vec3 fireCover  = slingRingFire(dCover, distCover, u_cover, coverActive, 1.0);
  vec3 fireReveal = slingRingFire(dCenter, distCenter, u_reveal, revealActive, -1.0);
  vec3 totalFire  = fireCover + fireReveal;

  vec3 color = bg * portalBody + totalFire;
  color = aces(color);

  float fireAlpha = clamp(max(totalFire.r, max(totalFire.g, totalFire.b)) * 1.15, 0.0, 1.0);
  float alpha = clamp(max(portalBody, fireAlpha), 0.0, 1.0);

  gl_FragColor = vec4(color * alpha, alpha);
}
`;

interface WebGLProgramRefs {
  gl: WebGLRenderingContext;
  program: WebGLProgram;
  buffer: WebGLBuffer;
  uResolution: WebGLUniformLocation | null;
  uOrigin: WebGLUniformLocation | null;
  uTime: WebGLUniformLocation | null;
  uCover: WebGLUniformLocation | null;
  uCoverMax: WebGLUniformLocation | null;
  uReveal: WebGLUniformLocation | null;
  uRevealMax: WebGLUniformLocation | null;
  uSweep: WebGLUniformLocation | null;
  uEnergy: WebGLUniformLocation | null;
  width: number;
  height: number;
}

function compileShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

interface EldritchPortalShaderProps {
  vw: number;
  vh: number;
  originX: number;
  originY: number;
  coverMaxDist: number;
  revealMaxDist: number;
  onWebGLStatus?: (ready: boolean) => void;
}

export const EldritchPortalShader = forwardRef<
  EldritchPortalShaderHandle,
  EldritchPortalShaderProps
>(function EldritchPortalShader(
  { vw, vh, originX, originY, coverMaxDist, revealMaxDist, onWebGLStatus },
  ref
) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const glRefs = useRef<WebGLProgramRefs | null>(null);

  const originNormX = originX / Math.max(1, vw);
  const originNormY = 1.0 - originY / Math.max(1, vh);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Cap pixel ratio at 1.5 for crisp 60fps WebGL fragment evaluation on HiDPI screens
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const width = Math.max(1, Math.round(vw * dpr));
    const height = Math.max(1, Math.round(vh * dpr));
    canvas.width = width;
    canvas.height = height;

    const gl = canvas.getContext("webgl", {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: "high-performance",
    });

    if (!gl) {
      onWebGLStatus?.(false);
      return;
    }

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER_SRC);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER_SRC);
    if (!vs || !fs) {
      if (vs) gl.deleteShader(vs);
      if (fs) gl.deleteShader(fs);
      onWebGLStatus?.(false);
      return;
    }

    const program = gl.createProgram();
    if (!program) {
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      onWebGLStatus?.(false);
      return;
    }

    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    gl.deleteShader(vs);
    gl.deleteShader(fs);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      onWebGLStatus?.(false);
      return;
    }

    const buffer = gl.createBuffer();
    if (!buffer) {
      gl.deleteProgram(program);
      onWebGLStatus?.(false);
      return;
    }

    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const posLoc = gl.getAttribLocation(program, "a_pos");
    gl.useProgram(program);
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    gl.viewport(0, 0, width, height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);

    glRefs.current = {
      gl,
      program,
      buffer,
      uResolution: gl.getUniformLocation(program, "u_resolution"),
      uOrigin: gl.getUniformLocation(program, "u_origin"),
      uTime: gl.getUniformLocation(program, "u_time"),
      uCover: gl.getUniformLocation(program, "u_cover"),
      uCoverMax: gl.getUniformLocation(program, "u_cover_max"),
      uReveal: gl.getUniformLocation(program, "u_reveal"),
      uRevealMax: gl.getUniformLocation(program, "u_reveal_max"),
      uSweep: gl.getUniformLocation(program, "u_sweep"),
      uEnergy: gl.getUniformLocation(program, "u_energy"),
      width,
      height,
    };

    onWebGLStatus?.(true);

    return () => {
      const refs = glRefs.current;
      if (refs) {
        refs.gl.deleteBuffer(refs.buffer);
        refs.gl.deleteProgram(refs.program);
        glRefs.current = null;
      }
    };
  }, [vw, vh, onWebGLStatus]);

  useImperativeHandle(
    ref,
    () => ({
      isWebGLReady: () => glRefs.current !== null,
      renderFrame: (state: EldritchShaderState) => {
        const r = glRefs.current;
        if (!r) return;
        const { gl } = r;
        gl.useProgram(r.program);
        gl.uniform2f(r.uResolution, r.width, r.height);
        gl.uniform2f(r.uOrigin, originNormX, originNormY);
        gl.uniform1f(r.uTime, state.time);
        gl.uniform1f(r.uCover, state.cover);
        gl.uniform1f(r.uCoverMax, coverMaxDist);
        gl.uniform1f(r.uReveal, state.reveal);
        gl.uniform1f(r.uRevealMax, revealMaxDist);
        gl.uniform1f(r.uSweep, state.sweep);
        gl.uniform1f(r.uEnergy, state.energy);
        gl.drawArrays(gl.TRIANGLES, 0, 6);
      },
    }),
    [originNormX, originNormY, coverMaxDist, revealMaxDist]
  );

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 h-full w-full block"
      style={{ width: vw, height: vh }}
    />
  );
});
