"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import Lenis from "lenis";
import { AnimatePresence, motion } from "framer-motion";
import { Check } from "lucide-react";
import {
  createScope,
  createTimeline,
  stagger,
  svg,
  utils,
  type Scope,
} from "animejs";
import {
  EldritchPortalShader,
  type EldritchPortalShaderHandle,
} from "./EldritchPortalShader";

export interface TransitionOrigin {
  x: number;
  y: number;
}

interface SceneTransitionContextValue {
  navigateToSection: (
    sectionId: string,
    label?: string,
    origin?: TransitionOrigin
  ) => void;
  showToast: (message: string) => void;
  activeSection: string;
  isLightZone: boolean;
}

const SceneTransitionContext = createContext<SceneTransitionContextValue>({
  navigateToSection: () => {},
  showToast: () => {},
  activeSection: "home",
  isLightZone: false,
});

export function useSceneTransition() {
  return useContext(SceneTransitionContext);
}

const SECTION_META: Record<string, { code: string; title: string }> = {
  home: { code: "00", title: "Portfolio" },
  about: { code: "01", title: "About Me" },
  journey: { code: "02", title: "Hành Trình" },
  portfolio: { code: "03", title: "Portfolio" },
  gallery: { code: "04", title: "Khoảnh Khắc" },
  music: { code: "05", title: "Spotify & Đam Mê" },
  contact: { code: "06", title: "Liên Hệ" },
};

const TRACKED_SECTIONS = [
  "home",
  "about",
  "journey",
  "portfolio",
  "gallery",
  "music",
  "contact",
];

// Constellation grid inspired by juliangarnier/anime advanced-grid-staggering
const GRID_COLS = 13;
const GRID_ROWS = 7;
const SCRAMBLE_GLYPHS = "0123456789ABCDEF·—•✧";

// Deterministic SVG <path> builders so createDrawable & createMotionPath stay 100% locked
function circlePath(
  radius: number,
  startDeg = -90,
  clockwise = true
): string {
  const s = (startDeg * Math.PI) / 180;
  const opp = ((startDeg + 180) * Math.PI) / 180;
  const x1 = (Math.cos(s) * radius).toFixed(2);
  const y1 = (Math.sin(s) * radius).toFixed(2);
  const x2 = (Math.cos(opp) * radius).toFixed(2);
  const y2 = (Math.sin(opp) * radius).toFixed(2);
  const sweep = clockwise ? 1 : 0;
  return `M ${x1} ${y1} A ${radius} ${radius} 0 1 ${sweep} ${x2} ${y2} A ${radius} ${radius} 0 1 ${sweep} ${x1} ${y1}`;
}

function regularPolygonPath(
  sides: number,
  radius: number,
  rotationDeg = -90
): string {
  const cmds: string[] = [];
  for (let i = 0; i < sides; i++) {
    const rad = ((rotationDeg + (i * 360) / sides) * Math.PI) / 180;
    const x = (Math.cos(rad) * radius).toFixed(2);
    const y = (Math.sin(rad) * radius).toFixed(2);
    cmds.push(`${i === 0 ? "M" : "L"} ${x} ${y}`);
  }
  cmds.push("Z");
  return cmds.join(" ");
}

function arcSegmentPath(
  radius: number,
  startDeg: number,
  endDeg: number
): string {
  const s = (startDeg * Math.PI) / 180;
  const e = (endDeg * Math.PI) / 180;
  const x1 = Math.cos(s) * radius;
  const y1 = Math.sin(s) * radius;
  const x2 = Math.cos(e) * radius;
  const y2 = Math.sin(e) * radius;
  const largeArc = endDeg - startDeg > 180 ? 1 : 0;
  return `M ${x1.toFixed(2)} ${y1.toFixed(2)} A ${radius} ${radius} 0 ${largeArc} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`;
}

// 6 crisp geometric Eldritch rune motifs carved sequentially around the outer band
const ELDRITCH_RUNE_PATHS = [
  "M 0,-8 L 0,8 M -4.5,-3.5 L 0,-8 L 4.5,-3.5 M -3.5,3 L 3.5,3",
  "M 0,-7.5 L 5,0 L 0,7.5 L -5,0 Z M 0,-3 L 0,3",
  "M -4.5,-5.5 L 0,-1 L 4.5,-5.5 M -4.5,1 L 0,5.5 L 4.5,1 M 0,-8 L 0,8",
  "M -4.5,-6 L 4.5,6 M 4.5,-6 L -4.5,6 M -4.5,-6 L 4.5,-6 M -4.5,6 L 4.5,6",
  "M 0,-8 L 0,8 M -5,0 L 5,0 M -3.5,-4.5 L 3.5,-4.5 M -3.5,4.5 L 3.5,4.5",
  "M -4,-6.5 L 4,0 L -4,6.5 M 1,-7.5 L 1,7.5 M -4,0 L 4,0",
];

// Precomputed procedural sacred geometry paths
const OUTER_RING_PATH = circlePath(236, -90, true);
const INNER_BAND_RING_PATH = circlePath(208, 90, false);
const MID_RING_OUTER_PATH = circlePath(156, -90, true);
const MID_RING_INNER_PATH = circlePath(138, 90, false);
const CORE_SANCTUM_PATH = circlePath(108, -90, true);

const OCTAGRAM_SQ_A_OUTER_PATH = regularPolygonPath(4, 206, -90);
const OCTAGRAM_SQ_B_OUTER_PATH = regularPolygonPath(4, 206, -45);
const OCTAGRAM_SQ_A_INNER_PATH = regularPolygonPath(4, 195, -90);
const OCTAGRAM_SQ_B_INNER_PATH = regularPolygonPath(4, 195, -45);
const HEXAGRAM_TRI_A_PATH = regularPolygonPath(3, 144, -90);
const HEXAGRAM_TRI_B_PATH = regularPolygonPath(3, 144, 90);
const SATELLITE_CIRCLE_PATH = circlePath(10.5, -90, true);

const OCTAGRAM_VERTICES = Array.from({ length: 8 }, (_, i) => {
  const deg = -90 + i * 45;
  const rad = (deg * Math.PI) / 180;
  return {
    id: i,
    deg,
    x: Number((Math.cos(rad) * 206).toFixed(2)),
    y: Number((Math.sin(rad) * 206).toFixed(2)),
  };
});

const OUTER_RUNES = Array.from({ length: 36 }, (_, i) => ({
  id: i,
  deg: i * 10,
  d: ELDRITCH_RUNE_PATHS[i % ELDRITCH_RUNE_PATHS.length],
}));

const OUTER_SPOKES = Array.from({ length: 12 }, (_, i) => {
  const deg = -90 + i * 30 + 15;
  const rad = (deg * Math.PI) / 180;
  return {
    id: i,
    x1: Number((Math.cos(rad) * 208).toFixed(2)),
    y1: Number((Math.sin(rad) * 208).toFixed(2)),
    x2: Number((Math.cos(rad) * 236).toFixed(2)),
    y2: Number((Math.sin(rad) * 236).toFixed(2)),
    dotX: Number((Math.cos(rad) * 246).toFixed(2)),
    dotY: Number((Math.sin(rad) * 246).toFixed(2)),
  };
});

const MID_ARC_SEGMENTS = Array.from({ length: 12 }, (_, i) => ({
  id: i,
  d: arcSegmentPath(149, -90 + i * 30 + 4, -90 + i * 30 + 26),
}));

const MID_TICKS = Array.from({ length: 24 }, (_, i) => {
  const rad = ((-90 + i * 15) * Math.PI) / 180;
  const inner = i % 2 === 0 ? 136 : 140;
  return {
    id: i,
    x1: Number((Math.cos(rad) * inner).toFixed(2)),
    y1: Number((Math.sin(rad) * inner).toFixed(2)),
    x2: Number((Math.cos(rad) * 156).toFixed(2)),
    y2: Number((Math.sin(rad) * 156).toFixed(2)),
  };
});

const ELDRITCH_SPARKS = Array.from({ length: 28 }, (_, i) => {
  const deg = i * (360 / 28) + ((i * 7) % 11) - 5;
  const rad = (deg * Math.PI) / 180;
  const baseR = 196 + ((i * 19) % 58);
  const drift = 18 + ((i * 13) % 26);
  return {
    id: i,
    cx: Number((Math.cos(rad) * baseR).toFixed(2)),
    cy: Number((Math.sin(rad) * baseR).toFixed(2)),
    dx: Number((Math.cos(rad) * drift).toFixed(2)),
    dy: Number((Math.sin(rad) * drift).toFixed(2)),
    maxR: Number((1.45 + ((i * 5) % 4) * 0.45).toFixed(2)),
    fill: i % 3 === 0 ? "#fef3c7" : i % 3 === 1 ? "#fbbf24" : "#fb923c",
  };
});

interface ActiveTransition {
  runId: number;
  sectionId: string;
  code: string;
  label: string;
  vw: number;
  vh: number;
  originX: number;
  originY: number;
  coverMaxRadius: number;
  revealMaxRadius: number;
  coverMaxDist: number;
  revealMaxDist: number;
  originGridIndex: number;
}

/**
 * Movie-Accurate Progressive Doctor Strange Spell-Casting Transition
 * Powered by Anime.js v5 + HyperFrames WebGL Shader & Cinema Motion Craft:
 *  - Every stroke starts completely invisible (draw: '0 0') and is sketched progressively
 *    in mid-air with 4 live white-hot spark stylus tips riding svg.createMotionPath(...)
 *  - Sequence: Fiery Sling-Ring Portal -> Outer Circles traced 360° -> Octagram Squares
 *    sketched corner-to-corner -> 8 Corner Satellite Sigils -> Inner Rings & Hexagram ->
 *    36 Arcane Runes carved clockwise -> Title Materialize & Key-Light Sweep ->
 *    Dead-Still Hold -> Accelerating Un-weave & Center Sling-Ring Exit
 */
function AnimeSceneOverlay({
  transition,
  onScrollJump,
  onComplete,
}: {
  transition: ActiveTransition;
  onScrollJump: (sectionId: string) => void;
  onComplete: () => void;
}) {
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const scopeRef = useRef<Scope | null>(null);
  const shaderRef = useRef<EldritchPortalShaderHandle | null>(null);
  const [webglReady, setWebglReady] = useState(true);

  const onScrollJumpRef = useRef(onScrollJump);
  const onCompleteRef = useRef(onComplete);
  onScrollJumpRef.current = onScrollJump;
  onCompleteRef.current = onComplete;

  const eyebrowText = `${transition.code} · ĐỖ TIẾN ĐẠT`;
  const titleChars = useMemo(
    () => Array.from(transition.label.normalize("NFC")),
    [transition.label]
  );

  // Precompute 13x7 cosmic starlight grid with wide circular sanctuary around the Mandala
  const gridStars = useMemo(() => {
    const padX = transition.vw * 0.055;
    const padY = transition.vh * 0.085;
    const spanX = Math.max(1, transition.vw - padX * 2);
    const spanY = Math.max(1, transition.vh - padY * 2);

    const points: Array<{
      id: number;
      cx: number;
      cy: number;
      fill: string;
      centerClearance: number;
    }> = [];

    const palette = ["#fef3c7", "#fde68a", "#c4b5fd", "#e2e8f0", "#fb923c"];
    const midX = transition.vw / 2;
    const midY = transition.vh / 2;
    const mandalaRadius = Math.min(
      285,
      Math.min(transition.vw, transition.vh) * 0.36
    );

    for (let row = 0; row < GRID_ROWS; row++) {
      for (let col = 0; col < GRID_COLS; col++) {
        const idx = row * GRID_COLS + col;
        const cx = padX + (col / (GRID_COLS - 1)) * spanX;
        const cy = padY + (row / (GRID_ROWS - 1)) * spanY;
        const fill = palette[(row * 5 + col * 3) % palette.length];
        const dist = Math.hypot(cx - midX, cy - midY);
        const centerClearance =
          dist < mandalaRadius * 0.94
            ? 0
            : dist < mandalaRadius * 1.32
              ? (dist - mandalaRadius * 0.94) / (mandalaRadius * 0.38)
              : 1;
        points.push({ id: idx, cx, cy, fill, centerClearance });
      }
    }
    return points;
  }, [transition.vw, transition.vh]);

  useEffect(() => {
    const rootEl = overlayRef.current;
    if (!rootEl) return;

    const mainEl = document.querySelector<HTMLElement>("main");
    const resetMainCamera = () => {
      if (!mainEl) return;
      mainEl.style.transform = "";
      mainEl.style.transformOrigin = "";
      mainEl.style.filter = "";
    };

    const scope = createScope({ root: rootEl }).add(() => {
      // Grab each progressive drawing stage individually so every stroke draws from 0 -> 1 in order
      const outerRingEl = rootEl.querySelector<SVGPathElement>(
        ".eldritch-ring-outer-main"
      );
      const innerBandEl = rootEl.querySelector<SVGPathElement>(
        ".eldritch-ring-inner-band"
      );
      const outerSpokesEls = rootEl.querySelectorAll<SVGGeometryElement>(
        ".eldritch-outer-spoke"
      );
      const sqAOuterEl = rootEl.querySelector<SVGPathElement>(
        ".eldritch-sq-a-outer"
      );
      const sqBOuterEl = rootEl.querySelector<SVGPathElement>(
        ".eldritch-sq-b-outer"
      );
      const sqAInnerEl = rootEl.querySelector<SVGPathElement>(
        ".eldritch-sq-a-inner"
      );
      const sqBInnerEl = rootEl.querySelector<SVGPathElement>(
        ".eldritch-sq-b-inner"
      );
      const vertexRingEls = rootEl.querySelectorAll<SVGGeometryElement>(
        ".eldritch-vertex-ring"
      );
      const midRingEls = rootEl.querySelectorAll<SVGGeometryElement>(
        ".eldritch-mid-ring"
      );
      const midArcEls = rootEl.querySelectorAll<SVGGeometryElement>(
        ".eldritch-mid-arc"
      );
      const midTickEls = rootEl.querySelectorAll<SVGGeometryElement>(
        ".eldritch-mid-tick"
      );
      const hexTriEls = rootEl.querySelectorAll<SVGGeometryElement>(
        ".eldritch-hex-tri"
      );
      const coreRingEl = rootEl.querySelector<SVGPathElement>(
        ".eldritch-core-ring"
      );
      const runePathEls = rootEl.querySelectorAll<SVGGeometryElement>(
        ".eldritch-rune-path"
      );
      const dividerPathEl = rootEl.querySelector<SVGGeometryElement>(
        ".anime-divider-drawable"
      );

      // Initialize ALL strokes completely hidden ('0 0') so nothing pops in early
      const outerRingDraw = outerRingEl
        ? svg.createDrawable(outerRingEl, 0, 0)
        : [];
      const innerBandDraw = innerBandEl
        ? svg.createDrawable(innerBandEl, 0, 0)
        : [];
      const outerSpokesDraw = svg.createDrawable(outerSpokesEls, 0, 0);
      const sqAOuterDraw = sqAOuterEl
        ? svg.createDrawable(sqAOuterEl, 0, 0)
        : [];
      const sqBOuterDraw = sqBOuterEl
        ? svg.createDrawable(sqBOuterEl, 0, 0)
        : [];
      const sqAInnerDraw = sqAInnerEl
        ? svg.createDrawable(sqAInnerEl, 0, 0)
        : [];
      const sqBInnerDraw = sqBInnerEl
        ? svg.createDrawable(sqBInnerEl, 0, 0)
        : [];
      const vertexRingsDraw = svg.createDrawable(vertexRingEls, 0, 0);
      const midRingsDraw = svg.createDrawable(midRingEls, 0, 0);
      const midArcsDraw = svg.createDrawable(midArcEls, 0, 0);
      const midTicksDraw = svg.createDrawable(midTickEls, 0, 0);
      const hexTrisDraw = svg.createDrawable(hexTriEls, 0, 0);
      const coreRingDraw = coreRingEl
        ? svg.createDrawable(coreRingEl, 0, 0)
        : [];
      const runesDraw = svg.createDrawable(runePathEls, 0, 0);
      const dividerDraw = dividerPathEl
        ? svg.createDrawable(dividerPathEl, 0.5, 0.5)
        : [];

      const allExitDrawables = [
        ...outerRingDraw,
        ...innerBandDraw,
        ...outerSpokesDraw,
        ...sqAOuterDraw,
        ...sqBOuterDraw,
        ...sqAInnerDraw,
        ...sqBInnerDraw,
        ...vertexRingsDraw,
        ...midRingsDraw,
        ...midArcsDraw,
        ...midTicksDraw,
        ...hexTrisDraw,
        ...coreRingDraw,
      ];

      const titleBlurWrap = rootEl.querySelector<HTMLElement>(
        ".anime-title-blur-wrap"
      );
      const eyebrowEl = rootEl.querySelector<HTMLElement>(
        ".anime-eyebrow-text"
      );
      const coverMaskCircle = rootEl.querySelector<SVGCircleElement>(
        ".anime-cover-mask"
      );
      const revealMaskCircle = rootEl.querySelector<SVGCircleElement>(
        ".anime-reveal-mask"
      );
      const coverHaloFallback = rootEl.querySelector<SVGCircleElement>(
        ".anime-cover-halo-fallback"
      );
      const revealHaloFallback = rootEl.querySelector<SVGCircleElement>(
        ".anime-reveal-halo-fallback"
      );

      // Single-owner portal proxy keeping WebGL fiery Sling-Ring & SVG mask pixel-locked
      const portalProxy = {
        time: 0,
        coverNorm: 0,
        revealNorm: 0,
        sweep: -0.45,
        energy: 0,
      };

      const syncPortalFrame = () => {
        const coverPx = portalProxy.coverNorm * transition.coverMaxRadius;
        const revealPx = portalProxy.revealNorm * transition.revealMaxRadius;

        if (coverMaskCircle) coverMaskCircle.setAttribute("r", coverPx.toFixed(2));
        if (revealMaskCircle) revealMaskCircle.setAttribute("r", revealPx.toFixed(2));
        if (coverHaloFallback) coverHaloFallback.setAttribute("r", coverPx.toFixed(2));
        if (revealHaloFallback) revealHaloFallback.setAttribute("r", revealPx.toFixed(2));

        shaderRef.current?.renderFrame({
          time: portalProxy.time,
          cover: portalProxy.coverNorm * transition.coverMaxDist,
          reveal: portalProxy.revealNorm * transition.revealMaxDist,
          sweep: portalProxy.sweep,
          energy: portalProxy.energy,
        });
      };

      // HyperFrames camera depth & focus-rack proxy on <main>
      const cameraProxy = { scale: 1, blur: 0 };
      const syncCameraOrigin = () => {
        if (!mainEl) return;
        const centerY = window.scrollY + window.innerHeight / 2;
        mainEl.style.transformOrigin = `50% ${Math.round(centerY)}px`;
      };
      const applyCamera = () => {
        if (!mainEl) return;
        const s = cameraProxy.scale;
        const b = cameraProxy.blur;
        if (Math.abs(s - 1) < 0.0005 && b < 0.08) {
          resetMainCamera();
          return;
        }
        mainEl.style.transform = `scale(${s.toFixed(4)})`;
        mainEl.style.filter = b > 0.08 ? `blur(${b.toFixed(2)}px)` : "";
      };
      syncCameraOrigin();

      const blurProxy = { amount: 11 };
      const applyBlur = () => {
        if (!titleBlurWrap) return;
        titleBlurWrap.style.filter =
          blurProxy.amount > 0.08
            ? `blur(${blurProxy.amount.toFixed(2)}px)`
            : "none";
      };
      applyBlur();

      const targetEyebrowChars = Array.from(eyebrowText.normalize("NFC"));
      const scrambleProxy = { progress: 0 };
      const applyScramble = () => {
        if (!eyebrowEl) return;
        const p = scrambleProxy.progress;
        const revealedCount = utils.round(p * targetEyebrowChars.length, 0);
        const out = targetEyebrowChars
          .map((ch, idx) => {
            if (ch === " " || ch === "·") return ch;
            if (idx < revealedCount) return ch;
            const seed = utils.round(
              (p * 37 + idx * 7) % SCRAMBLE_GLYPHS.length,
              0
            );
            return SCRAMBLE_GLYPHS[Math.abs(seed) % SCRAMBLE_GLYPHS.length];
          })
          .join("");
        eyebrowEl.textContent = out;
      };
      applyScramble();

      syncPortalFrame();

      const tl = createTimeline({
        defaults: {
          ease: "inOutQuart",
        },
        onUpdate: () => {
          syncPortalFrame();
        },
        onComplete: () => {
          resetMainCamera();
          onCompleteRef.current();
        },
      });

      // Motion paths for live white-hot spark tips riding the exact drawing edge
      const outerMotionPath = outerRingEl
        ? svg.createMotionPath(outerRingEl)
        : null;
      const innerBandMotionPath = innerBandEl
        ? svg.createMotionPath(innerBandEl)
        : null;
      const sqAMotionPath = sqAOuterEl
        ? svg.createMotionPath(sqAOuterEl)
        : null;
      const sqBMotionPath = sqBOuterEl
        ? svg.createMotionPath(sqBOuterEl)
        : null;

      tl.label("ENTER", 0)
        // Continuous shader time & energy across the ~3.25s movie-paced spell cast
        .add(
          portalProxy,
          {
            time: [0, 3.3],
            duration: 3260,
            ease: "linear",
          },
          "ENTER"
        )
        .add(
          portalProxy,
          {
            energy: [
              { to: 1, duration: 860, ease: "outCubic" },
              { to: 1, duration: 1580, ease: "linear" },
              { to: 0, duration: 760, ease: "inQuad" },
            ],
          },
          "ENTER"
        )
        // 1. Outgoing page optical camera push (HyperFrames motion.md)
        .add(
          cameraProxy,
          {
            scale: [1, 1.032],
            blur: [0, 5.5],
            duration: 700,
            ease: "inQuad",
            onUpdate: applyCamera,
          },
          "ENTER"
        )
        .add(
          ".anime-ambient-veil",
          {
            opacity: [0, 1],
            duration: 420,
            ease: "outQuad",
          },
          "ENTER"
        )
        // 2. Fiery WebGL Sling-Ring portal ripples open from the clicked header button
        .add(
          portalProxy,
          {
            coverNorm: [0, 1],
            duration: 860,
            ease: "inOutQuint",
          },
          "ENTER"
        )
        .add(
          ".anime-cover-halo-fallback",
          {
            opacity: [
              { to: 1, duration: 180, ease: "outSine" },
              { to: 0.7, duration: 460, ease: "inOutQuad" },
              { to: 0, duration: 220, ease: "inQuad" },
            ],
            duration: 860,
          },
          "ENTER"
        )
        // 3. Outer Milky-Way Constellation Grid Stagger radiating from clicked tab
        .add(
          ".anime-grid-star",
          {
            r: [
              { to: 2.3, duration: 360, ease: "outSine" },
              { to: 1.05, duration: 520, ease: "inOutQuad" },
            ],
            opacity: [
              { to: 0.84, duration: 320, ease: "outSine" },
              { to: 0.26, duration: 540, ease: "inOutQuad" },
            ],
            translateX: [
              {
                to: stagger(10, {
                  grid: [GRID_COLS, GRID_ROWS],
                  from: transition.originGridIndex,
                  axis: "x",
                }),
                duration: 420,
                ease: "outSine",
              },
              { to: 0, duration: 540, ease: "inOutSine" },
            ],
            translateY: [
              {
                to: stagger(10, {
                  grid: [GRID_COLS, GRID_ROWS],
                  from: transition.originGridIndex,
                  axis: "y",
                }),
                duration: 420,
                ease: "outSine",
              },
              { to: 0, duration: 540, ease: "inOutSine" },
            ],
            delay: stagger(24, {
              grid: [GRID_COLS, GRID_ROWS],
              from: transition.originGridIndex,
            }),
          },
          "ENTER+=140"
        )
        // Stage becomes ready cleanly (all inner strokes are at draw '0 0', so nothing pops in!)
        .set(".eldritch-mandala-stage", { opacity: 1, scale: 1 }, "ENTER+=200")
        // Continuous slow counter-rotation across the casting & hold phases
        .add(
          ".eldritch-layer-outer",
          {
            rotate: [-16, 18],
            duration: 2150,
            ease: "inOutSine",
          },
          "ENTER+=260"
        )
        .add(
          ".eldritch-layer-octagram",
          {
            rotate: [14, -18],
            duration: 2150,
            ease: "inOutSine",
          },
          "ENTER+=260"
        )
        .add(
          ".eldritch-layer-mid",
          {
            rotate: [-12, 20],
            duration: 2150,
            ease: "inOutSine",
          },
          "ENTER+=260"
        )
        .add(
          ".eldritch-layer-core",
          {
            rotate: [10, -16],
            duration: 2150,
            ease: "inOutSine",
          },
          "ENTER+=260"
        )

        // === STAGE 1 (260ms -> 1120ms): OUTER MAGIC CIRCLES TRACED 360° BY SPARK STYLUSES ===
        .add(
          outerRingDraw,
          {
            draw: ["0 0", "0 1"],
            duration: 780,
            ease: "inOutCubic",
          },
          "ENTER+=260"
        )
        .add(
          innerBandDraw,
          {
            draw: ["0 0", "0 1"],
            duration: 740,
            ease: "inOutCubic",
          },
          "ENTER+=390"
        )
        .add(
          outerSpokesDraw,
          {
            draw: ["0 0", "0 1"],
            duration: 260,
            delay: stagger(38, { from: "first" }),
            ease: "outCubic",
          },
          "ENTER+=580"
        )
        .add(
          ".eldritch-outer-dot",
          {
            opacity: [0, 0.85],
            scale: [0, 1],
            duration: 220,
            delay: stagger(38, { from: "first" }),
            ease: "outBack",
          },
          "ENTER+=680"
        )
        .add(
          ".eldritch-dashed-outer",
          {
            opacity: [0, 0.48],
            duration: 420,
            ease: "outQuad",
          },
          "ENTER+=860"
        )

        // === STAGE 2 (640ms -> 1520ms): INTERLOCKING OCTAGRAM SQUARES SKETCHED CORNER-BY-CORNER ===
        .add(
          sqAOuterDraw,
          {
            draw: ["0 0", "0 1"],
            duration: 740,
            ease: "inOutCubic",
          },
          "ENTER+=640"
        )
        .add(
          sqBOuterDraw,
          {
            draw: ["0 0", "0 1"],
            duration: 740,
            ease: "inOutCubic",
          },
          "ENTER+=790"
        )
        .add(
          sqAInnerDraw,
          {
            draw: ["0 0", "0 1"],
            duration: 640,
            ease: "inOutCubic",
          },
          "ENTER+=800"
        )
        .add(
          sqBInnerDraw,
          {
            draw: ["0 0", "0 1"],
            duration: 640,
            ease: "inOutCubic",
          },
          "ENTER+=940"
        )
        // 8 Mini Corner Satellite Magic Circles drawn around the octagram vertices
        .add(
          vertexRingsDraw,
          {
            draw: ["0 0", "0 1"],
            duration: 340,
            delay: stagger(55, { from: "first" }),
            ease: "outQuart",
          },
          "ENTER+=960"
        )
        .add(
          ".eldritch-vertex-core",
          {
            opacity: [0, 1],
            scale: [0, 1],
            duration: 240,
            delay: stagger(55, { from: "first" }),
            ease: "outBack",
          },
          "ENTER+=1080"
        )

        // === STAGE 3 (1000ms -> 1820ms): INNER RINGS, 12 ENERGY ARCS, HEXAGRAM & TICKS TRACED ===
        .add(
          midRingsDraw,
          {
            draw: ["0 0", "0 1"],
            duration: 680,
            delay: stagger(110),
            ease: "inOutCubic",
          },
          "ENTER+=1000"
        )
        .add(
          midArcsDraw,
          {
            draw: ["0 0", "0 1"],
            duration: 280,
            delay: stagger(32, { from: "first" }),
            ease: "outCubic",
          },
          "ENTER+=1120"
        )
        .add(
          midTicksDraw,
          {
            draw: ["0 0", "0 1"],
            duration: 220,
            delay: stagger(18, { from: "first" }),
            ease: "outCubic",
          },
          "ENTER+=1180"
        )
        .add(
          hexTrisDraw,
          {
            draw: ["0 0", "0 1"],
            duration: 620,
            delay: stagger(140),
            ease: "inOutCubic",
          },
          "ENTER+=1180"
        )
        .add(
          coreRingDraw,
          {
            draw: ["0 0", "0 1"],
            duration: 560,
            ease: "inOutCubic",
          },
          "ENTER+=1280"
        )
        .add(
          ".eldritch-dashed-core",
          {
            opacity: [0, 0.42],
            duration: 380,
            ease: "outQuad",
          },
          "ENTER+=1500"
        )

        // === STAGE 4 (1100ms -> 1960ms): 36 ANCIENT ELDRITCH RUNES CARVED CLOCKWISE STROKE-BY-STROKE ===
        .add(
          runesDraw,
          {
            draw: ["0 0", "0 1"],
            duration: 240,
            delay: stagger(22, { from: "first" }),
            ease: "outCubic",
          },
          "ENTER+=1100"
        )
        // Golden ember sparks flare outward as the spell locks into full power
        .add(
          ".eldritch-spark",
          {
            opacity: [
              { to: 0.96, duration: 280, ease: "outSine" },
              { to: 0.45, duration: 640, ease: "inOutQuad" },
            ],
            r: [
              {
                to: (_el, idx) =>
                  ELDRITCH_SPARKS[(idx ?? 0) % ELDRITCH_SPARKS.length].maxR,
                duration: 320,
                ease: "outSine",
              },
              { to: 0.9, duration: 600, ease: "inOutQuad" },
            ],
            translateX: (_el, idx) =>
              ELDRITCH_SPARKS[(idx ?? 0) % ELDRITCH_SPARKS.length].dx,
            translateY: (_el, idx) =>
              ELDRITCH_SPARKS[(idx ?? 0) % ELDRITCH_SPARKS.length].dy,
            duration: 920,
            delay: stagger(18, { from: "center" }),
            ease: "outQuart",
          },
          "ENTER+=1360"
        )

        // === STAGE 5 (1400ms -> 2040ms): TITLE MATERIALIZES INSIDE COMPLETED SANCTUM + KEY-LIGHT SWEEP ===
        .add(
          ".anime-eyebrow-wrap",
          {
            opacity: [0, 1],
            y: [10, 0],
            duration: 420,
            ease: "outCubic",
          },
          "ENTER+=1400"
        )
        .add(
          scrambleProxy,
          {
            progress: [0, 1],
            duration: 500,
            ease: "outCubic",
            onUpdate: applyScramble,
          },
          "ENTER+=1400"
        )
        .add(
          blurProxy,
          {
            amount: [11, 0],
            duration: 560,
            ease: "outQuart",
            onUpdate: applyBlur,
          },
          "ENTER+=1440"
        )
        .add(
          ".anime-title-char",
          {
            opacity: [0, 1],
            y: [22, 0],
            scale: [0.87, 1],
            duration: 620,
            delay: stagger(32, { from: "center" }),
            ease: "outExpo",
          },
          "ENTER+=1440"
        )
        .add(
          dividerDraw,
          {
            draw: ["0.5 0.5", "0 1"],
            duration: 600,
            ease: "outQuart",
          },
          "ENTER+=1520"
        )
        // HyperFrames diagonal golden key-light sweep right as the full spell locks in
        .add(
          portalProxy,
          {
            sweep: [-0.45, 1.55],
            duration: 800,
            ease: "inOutSine",
          },
          "ENTER+=1640"
        );

      // Attach live white-hot spark stylus comets to the 4 hero drawing strokes
      if (outerMotionPath) {
        tl.add(
          ".eldritch-stylus-outer",
          {
            translateX: outerMotionPath.translateX,
            translateY: outerMotionPath.translateY,
            opacity: [
              { to: 1, duration: 60, ease: "outSine" },
              { to: 1, duration: 620, ease: "linear" },
              { to: 0, duration: 100, ease: "inQuad" },
            ],
            duration: 780,
            ease: "inOutCubic",
          },
          "ENTER+=260"
        );
      }
      if (innerBandMotionPath) {
        tl.add(
          ".eldritch-stylus-inner-band",
          {
            translateX: innerBandMotionPath.translateX,
            translateY: innerBandMotionPath.translateY,
            opacity: [
              { to: 1, duration: 60, ease: "outSine" },
              { to: 1, duration: 580, ease: "linear" },
              { to: 0, duration: 100, ease: "inQuad" },
            ],
            duration: 740,
            ease: "inOutCubic",
          },
          "ENTER+=390"
        );
      }
      if (sqAMotionPath) {
        tl.add(
          ".eldritch-stylus-sq-a",
          {
            translateX: sqAMotionPath.translateX,
            translateY: sqAMotionPath.translateY,
            opacity: [
              { to: 1, duration: 60, ease: "outSine" },
              { to: 1, duration: 580, ease: "linear" },
              { to: 0, duration: 100, ease: "inQuad" },
            ],
            duration: 740,
            ease: "inOutCubic",
          },
          "ENTER+=640"
        );
      }
      if (sqBMotionPath) {
        tl.add(
          ".eldritch-stylus-sq-b",
          {
            translateX: sqBMotionPath.translateX,
            translateY: sqBMotionPath.translateY,
            opacity: [
              { to: 1, duration: 60, ease: "outSine" },
              { to: 1, duration: 580, ease: "linear" },
              { to: 0, duration: 100, ease: "inQuad" },
            ],
            duration: 740,
            ease: "inOutCubic",
          },
          "ENTER+=790"
        );
      }

      // === SYNCED SCROLL JUMP AT 100% OPAQUE COVERAGE ===
      tl.label("SWITCH", 960)
        .call(() => {
          onScrollJumpRef.current(transition.sectionId);
          syncCameraOrigin();
          cameraProxy.scale = 1.038;
          cameraProxy.blur = 5.5;
          applyCamera();
        }, "SWITCH")

        // === EXIT AFTER SERENE DEAD-STILL HOLD (~2040ms -> 2420ms) ===
        .label("EXIT", 2420)
        .add(
          ".anime-title-char",
          {
            opacity: 0,
            y: -16,
            scale: 0.95,
            duration: 300,
            delay: stagger(15, { from: "center" }),
            ease: "inCubic",
          },
          "EXIT"
        )
        .add(
          blurProxy,
          {
            amount: 7,
            duration: 300,
            ease: "inQuad",
            onUpdate: applyBlur,
          },
          "EXIT"
        )
        .add(
          ".anime-eyebrow-wrap",
          {
            opacity: 0,
            y: -10,
            duration: 240,
            ease: "inQuad",
          },
          "EXIT"
        )
        .add(
          dividerDraw,
          {
            draw: "1 1",
            duration: 300,
            ease: "inQuart",
          },
          "EXIT+=20"
        )
        .add(
          ".eldritch-layer-outer",
          {
            rotate: 52,
            duration: 520,
            ease: "inCubic",
          },
          "EXIT"
        )
        .add(
          ".eldritch-layer-octagram",
          {
            rotate: -52,
            duration: 520,
            ease: "inCubic",
          },
          "EXIT"
        )
        .add(
          ".eldritch-layer-mid",
          {
            rotate: 56,
            duration: 520,
            ease: "inCubic",
          },
          "EXIT"
        )
        .add(
          runesDraw,
          {
            draw: "1 1",
            duration: 260,
            delay: stagger(5, { from: "last" }),
            ease: "inQuad",
          },
          "EXIT"
        )
        .add(
          allExitDrawables,
          {
            draw: "1 1",
            duration: 440,
            delay: stagger(8, { from: "last" }),
            ease: "inQuart",
          },
          "EXIT+=20"
        )
        .add(
          ".eldritch-outer-dot, .eldritch-vertex-core, .eldritch-dashed-outer, .eldritch-dashed-core, .eldritch-spark",
          {
            opacity: 0,
            duration: 300,
            ease: "inQuad",
          },
          "EXIT+=20"
        )
        .add(
          ".eldritch-mandala-stage",
          {
            scale: 1.2,
            opacity: 0,
            duration: 500,
            ease: "inCubic",
          },
          "EXIT+=40"
        )
        .add(
          ".anime-grid-star",
          {
            r: 0,
            opacity: 0,
            duration: 360,
            delay: stagger(11, {
              grid: [GRID_COLS, GRID_ROWS],
              from: "center",
            }),
            ease: "inQuad",
          },
          "EXIT+=30"
        )
        .add(
          ".anime-ambient-veil",
          {
            opacity: 0,
            duration: 280,
            ease: "outQuad",
          },
          "EXIT+=80"
        )
        // Center-out blazing WebGL Sling-Ring aperture opens smoothly to reveal destination section
        .add(
          portalProxy,
          {
            revealNorm: [0, 1],
            duration: 760,
            ease: "inOutQuint",
          },
          "EXIT+=100"
        )
        .add(
          ".anime-reveal-halo-fallback",
          {
            opacity: [
              { to: 1, duration: 160, ease: "outSine" },
              { to: 0.68, duration: 380, ease: "inOutQuad" },
              { to: 0, duration: 220, ease: "inQuad" },
            ],
            duration: 760,
          },
          "EXIT+=100"
        )
        // Incoming destination section settles razor-sharp from optical depth rack
        .add(
          cameraProxy,
          {
            scale: [1.038, 1],
            blur: [5.5, 0],
            duration: 660,
            ease: "outExpo",
            onUpdate: applyCamera,
          },
          "EXIT+=150"
        );
    });

    scopeRef.current = scope;

    return () => {
      scope.revert();
      scopeRef.current = null;
      resetMainCamera();
    };
  }, [eyebrowText, transition]);

  const cx = transition.vw / 2;
  const cy = transition.vh / 2;

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-[120] pointer-events-none overflow-hidden select-none"
      aria-hidden="true"
    >
      {/* Subtle Ambient Dimming Veil */}
      <div className="anime-ambient-veil absolute inset-0 bg-[#04050d]/42 backdrop-blur-[5px] opacity-0" />

      {/* HyperFrames-Inspired Real-Time WebGL GLSL Fiery Sling-Ring Portal Shader */}
      <EldritchPortalShader
        ref={shaderRef}
        vw={transition.vw}
        vh={transition.vh}
        originX={transition.originX}
        originY={transition.originY}
        coverMaxDist={transition.coverMaxDist}
        revealMaxDist={transition.revealMaxDist}
        onWebGLStatus={setWebglReady}
      />

      {/* Synchronized SVG Layer: Masked 13x7 Anime.js Constellation Grid + Graceful Non-WebGL Fallback */}
      <svg
        width={transition.vw}
        height={transition.vh}
        viewBox={`0 0 ${transition.vw} ${transition.vh}`}
        className="absolute inset-0 h-full w-full block"
      >
        <defs>
          <radialGradient id="animeCosmosBgFallback" cx="50%" cy="48%" r="74%">
            <stop offset="0%" stopColor="#1c1412" />
            <stop offset="38%" stopColor="#0c0c1d" />
            <stop offset="100%" stopColor="#04050e" />
          </radialGradient>

          <linearGradient
            id="slingRingGradFallback"
            x1="0%"
            y1="0%"
            x2="100%"
            y2="100%"
          >
            <stop offset="0%" stopColor="#fef3c7" />
            <stop offset="35%" stopColor="#fbbf24" />
            <stop offset="70%" stopColor="#f97316" />
            <stop offset="100%" stopColor="#fde68a" />
          </linearGradient>

          <mask id="animePortalMask" maskUnits="userSpaceOnUse">
            <rect
              x="0"
              y="0"
              width={transition.vw}
              height={transition.vh}
              fill="black"
            />
            <circle
              className="anime-cover-mask"
              cx={transition.originX}
              cy={transition.originY}
              r="0"
              fill="white"
            />
            <circle
              className="anime-reveal-mask"
              cx={cx}
              cy={cy}
              r="0"
              fill="black"
            />
          </mask>
        </defs>

        <g mask="url(#animePortalMask)">
          {!webglReady && (
            <rect
              x="0"
              y="0"
              width={transition.vw}
              height={transition.vh}
              fill="url(#animeCosmosBgFallback)"
            />
          )}

          {/* 13x7 Starlight Grid Staggered Radially from Clicked Header Tab */}
          <g>
            {gridStars.map((star) => (
              <g key={star.id} opacity={star.centerClearance}>
                <circle
                  className="anime-grid-star"
                  cx={star.cx}
                  cy={star.cy}
                  r="0"
                  fill={star.fill}
                  opacity="0"
                />
              </g>
            ))}
          </g>
        </g>

        {/* Non-WebGL Fallback Wavefront Rings */}
        {!webglReady && (
          <>
            <circle
              className="anime-cover-halo-fallback"
              cx={transition.originX}
              cy={transition.originY}
              r="0"
              fill="none"
              stroke="url(#slingRingGradFallback)"
              strokeWidth="3.2"
              opacity="0"
            />
            <circle
              className="anime-reveal-halo-fallback"
              cx={cx}
              cy={cy}
              r="0"
              fill="none"
              stroke="url(#slingRingGradFallback)"
              strokeWidth="2.6"
              opacity="0"
            />
          </>
        )}
      </svg>

      {/* Centered Progressive Movie-Style Doctor Strange Tao Mandala + Editorial Typography */}
      <div className="absolute inset-0 flex items-center justify-center px-6">
        <div className="eldritch-mandala-stage pointer-events-none absolute flex items-center justify-center opacity-0">
          <svg
            viewBox="-275 -275 550 550"
            className="h-[370px] w-[370px] sm:h-[550px] sm:w-[550px] overflow-visible"
            fill="none"
          >
            <defs>
              <linearGradient
                id="eldritchGoldBright"
                x1="0%"
                y1="0%"
                x2="100%"
                y2="100%"
              >
                <stop offset="0%" stopColor="#fffbeb" stopOpacity="0.98" />
                <stop offset="30%" stopColor="#fde68a" stopOpacity="0.95" />
                <stop offset="68%" stopColor="#f59e0b" stopOpacity="0.92" />
                <stop offset="100%" stopColor="#fb923c" stopOpacity="0.88" />
              </linearGradient>

              <linearGradient
                id="eldritchAmberSoft"
                x1="100%"
                y1="0%"
                x2="0%"
                y2="100%"
              >
                <stop offset="0%" stopColor="#fde68a" stopOpacity="0.82" />
                <stop offset="50%" stopColor="#f97316" stopOpacity="0.74" />
                <stop offset="100%" stopColor="#fbbf24" stopOpacity="0.84" />
              </linearGradient>

              <radialGradient id="eldritchStylusFlare" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
                <stop offset="30%" stopColor="#fef08a" stopOpacity="0.95" />
                <stop offset="65%" stopColor="#f97316" stopOpacity="0.55" />
                <stop offset="100%" stopColor="#ea580c" stopOpacity="0" />
              </radialGradient>

              <filter
                id="eldritchGlow"
                x="-25%"
                y="-25%"
                width="150%"
                height="150%"
              >
                <feGaussianBlur stdDeviation="2.6" result="softGlow" />
                <feMerge>
                  <feMergeNode in="softGlow" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            <g filter="url(#eldritchGlow)">
              {/* LAYER A: Outer Arcane Rune Band (Clockwise Rotation) */}
              <g className="eldritch-layer-outer">
                <path
                  className="eldritch-ring-outer-main"
                  d={OUTER_RING_PATH}
                  stroke="url(#eldritchGoldBright)"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                />
                <path
                  className="eldritch-ring-inner-band"
                  d={INNER_BAND_RING_PATH}
                  stroke="url(#eldritchAmberSoft)"
                  strokeWidth="1.05"
                  strokeLinecap="round"
                />
                <circle
                  className="eldritch-dashed-outer"
                  cx="0"
                  cy="0"
                  r="246"
                  stroke="#fbbf24"
                  strokeWidth="0.9"
                  strokeDasharray="2 8"
                  opacity="0"
                />

                {/* 12 Radial Band Spokes Drawn Outward + Outer Spark Dots */}
                {OUTER_SPOKES.map((spoke) => (
                  <g key={spoke.id}>
                    <line
                      className="eldritch-outer-spoke"
                      x1={spoke.x1}
                      y1={spoke.y1}
                      x2={spoke.x2}
                      y2={spoke.y2}
                      stroke="#fbbf24"
                      strokeOpacity="0.55"
                      strokeWidth="0.8"
                      strokeLinecap="round"
                    />
                    <circle
                      className="eldritch-outer-dot"
                      cx={spoke.dotX}
                      cy={spoke.dotY}
                      r="1.8"
                      fill="#fef3c7"
                      opacity="0"
                      style={{
                        transformBox: "fill-box",
                        transformOrigin: "center",
                      }}
                    />
                  </g>
                ))}

                {/* 36 Procedural Arcane Runes Carved Stroke-by-Stroke Clockwise */}
                {OUTER_RUNES.map((rune) => (
                  <g
                    key={rune.id}
                    transform={`rotate(${rune.deg}) translate(0, -222)`}
                  >
                    <path
                      className="eldritch-rune-path"
                      d={rune.d}
                      stroke="#fde68a"
                      strokeWidth="1.0"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </g>
                ))}

                {/* Live Blazing Spark Stylus Tips Tracing Both Outer Circles */}
                <g className="eldritch-stylus-outer" opacity="0">
                  <circle cx="0" cy="0" r="14" fill="url(#eldritchStylusFlare)" />
                  <circle cx="0" cy="0" r="3.4" fill="#ffffff" />
                </g>
                <g className="eldritch-stylus-inner-band" opacity="0">
                  <circle cx="0" cy="0" r="11.5" fill="url(#eldritchStylusFlare)" />
                  <circle cx="0" cy="0" r="2.8" fill="#ffffff" />
                </g>
              </g>

              {/* LAYER B: Interlocking Double-Border Octagram Squares & 8 Corner Sigils (Counter-Clockwise) */}
              <g className="eldritch-layer-octagram">
                <path
                  className="eldritch-sq-a-outer"
                  d={OCTAGRAM_SQ_A_OUTER_PATH}
                  stroke="url(#eldritchGoldBright)"
                  strokeWidth="1.3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  className="eldritch-sq-b-outer"
                  d={OCTAGRAM_SQ_B_OUTER_PATH}
                  stroke="url(#eldritchGoldBright)"
                  strokeWidth="1.3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  className="eldritch-sq-a-inner"
                  d={OCTAGRAM_SQ_A_INNER_PATH}
                  stroke="url(#eldritchAmberSoft)"
                  strokeWidth="0.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity="0.8"
                />
                <path
                  className="eldritch-sq-b-inner"
                  d={OCTAGRAM_SQ_B_INNER_PATH}
                  stroke="url(#eldritchAmberSoft)"
                  strokeWidth="0.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity="0.8"
                />

                {/* 8 Corner Mini Satellite Magic Circles Drawn Around Every Octagram Vertex */}
                {OCTAGRAM_VERTICES.map((v) => (
                  <g key={v.id} transform={`translate(${v.x}, ${v.y})`}>
                    <path
                      className="eldritch-vertex-ring"
                      d={SATELLITE_CIRCLE_PATH}
                      stroke="#fde68a"
                      strokeWidth="1.0"
                      strokeLinecap="round"
                    />
                    <g
                      className="eldritch-vertex-core"
                      opacity="0"
                      style={{
                        transformBox: "fill-box",
                        transformOrigin: "center",
                      }}
                    >
                      <circle
                        cx="0"
                        cy="0"
                        r="5"
                        stroke="#fb923c"
                        strokeOpacity="0.7"
                        strokeWidth="0.7"
                      />
                      <circle cx="0" cy="0" r="1.9" fill="#fffbeb" />
                    </g>
                  </g>
                ))}

                {/* Live Blazing Spark Stylus Tips Racing Along Both Interlocking Squares */}
                <g className="eldritch-stylus-sq-a" opacity="0">
                  <circle cx="0" cy="0" r="13" fill="url(#eldritchStylusFlare)" />
                  <circle cx="0" cy="0" r="3.2" fill="#ffffff" />
                </g>
                <g className="eldritch-stylus-sq-b" opacity="0">
                  <circle cx="0" cy="0" r="12" fill="url(#eldritchStylusFlare)" />
                  <circle cx="0" cy="0" r="3.0" fill="#ffffff" />
                </g>
              </g>

              {/* LAYER C: Middle Segmented Energy Ring & Interlocking Sacred Hexagram (Clockwise) */}
              <g className="eldritch-layer-mid">
                <path
                  className="eldritch-mid-ring"
                  d={MID_RING_OUTER_PATH}
                  stroke="url(#eldritchAmberSoft)"
                  strokeWidth="1.05"
                  strokeLinecap="round"
                  opacity="0.86"
                />
                <path
                  className="eldritch-mid-ring"
                  d={MID_RING_INNER_PATH}
                  stroke="#fb923c"
                  strokeWidth="0.8"
                  strokeLinecap="round"
                  opacity="0.68"
                />

                {MID_ARC_SEGMENTS.map((seg) => (
                  <path
                    key={seg.id}
                    className="eldritch-mid-arc"
                    d={seg.d}
                    stroke="#fef3c7"
                    strokeWidth="1.15"
                    strokeLinecap="round"
                    opacity="0.82"
                  />
                ))}

                {MID_TICKS.map((t) => (
                  <line
                    key={t.id}
                    className="eldritch-mid-tick"
                    x1={t.x1}
                    y1={t.y1}
                    x2={t.x2}
                    y2={t.y2}
                    stroke="#fbbf24"
                    strokeOpacity="0.55"
                    strokeWidth="0.75"
                    strokeLinecap="round"
                  />
                ))}

                <path
                  className="eldritch-hex-tri"
                  d={HEXAGRAM_TRI_A_PATH}
                  stroke="#fbbf24"
                  strokeWidth="0.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity="0.46"
                />
                <path
                  className="eldritch-hex-tri"
                  d={HEXAGRAM_TRI_B_PATH}
                  stroke="#fb923c"
                  strokeWidth="0.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity="0.46"
                />
              </g>

              {/* LAYER D: Inner Sanctum Halo & Golden Sling-Ring Ember Sparks (Counter-Clockwise) */}
              <g className="eldritch-layer-core">
                <path
                  className="eldritch-core-ring"
                  d={CORE_SANCTUM_PATH}
                  stroke="#fde68a"
                  strokeWidth="0.8"
                  strokeLinecap="round"
                  opacity="0.5"
                />
                <circle
                  className="eldritch-dashed-core"
                  cx="0"
                  cy="0"
                  r="118"
                  stroke="#fbbf24"
                  strokeWidth="0.7"
                  strokeDasharray="3 7"
                  opacity="0"
                />
                {ELDRITCH_SPARKS.map((sp) => (
                  <circle
                    key={sp.id}
                    className="eldritch-spark"
                    cx={sp.cx}
                    cy={sp.cy}
                    r="0"
                    fill={sp.fill}
                    opacity="0"
                  />
                ))}
              </g>
            </g>
          </svg>
        </div>

        {/* Center Editorial Title Lockup — Materializes Inside the Completed Sanctum */}
        <div className="relative z-10 flex flex-col items-center text-center">
          <div className="anime-eyebrow-wrap opacity-0">
            <span className="anime-eyebrow-text font-mono text-[11px] sm:text-xs font-medium uppercase tracking-[0.38em] text-[#fde68a]/95 drop-shadow-[0_0_12px_rgba(251,191,36,0.45)]">
              {eyebrowText}
            </span>
          </div>

          <div className="anime-title-blur-wrap mt-3 will-change-[filter]">
            <span
              className="inline-flex flex-wrap items-center justify-center font-black text-4xl sm:text-6xl md:text-7xl tracking-tight text-white drop-shadow-[0_4px_28px_rgba(251,191,36,0.44)]"
              style={{ fontFamily: "var(--font-swash-mixed)" }}
            >
              {titleChars.map((ch, idx) => (
                <span
                  key={`${transition.runId}-${idx}`}
                  className="anime-title-char inline-block opacity-0 will-change-transform"
                >
                  {ch === " " ? "\u00A0" : ch}
                </span>
              ))}
            </span>
          </div>

          {/* Signature Golden Filigree Hairline Drawn from Center via svg.createDrawable */}
          <svg
            viewBox="0 0 260 10"
            className="mt-5 h-2.5 w-44 sm:w-64 overflow-visible"
            fill="none"
          >
            <defs>
              <linearGradient
                id="animeDividerGrad"
                x1="0%"
                y1="0%"
                x2="100%"
                y2="0%"
              >
                <stop offset="0%" stopColor="#f97316" stopOpacity="0" />
                <stop offset="22%" stopColor="#f59e0b" stopOpacity="0.9" />
                <stop offset="50%" stopColor="#fffbeb" stopOpacity="1" />
                <stop offset="78%" stopColor="#f59e0b" stopOpacity="0.9" />
                <stop offset="100%" stopColor="#f97316" stopOpacity="0" />
              </linearGradient>
            </defs>
            <line
              className="anime-divider-drawable"
              x1="4"
              y1="5"
              x2="256"
              y2="5"
              stroke="url(#animeDividerGrad)"
              strokeWidth="1.75"
              strokeLinecap="round"
            />
          </svg>
        </div>
      </div>
    </div>
  );
}

export function SceneTransitionProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const lenisRef = useRef<Lenis | null>(null);
  const [activeSection, setActiveSection] = useState("home");
  const [isLightZone, setIsLightZone] = useState(false);

  const [activeTransition, setActiveTransition] =
    useState<ActiveTransition | null>(null);
  const animatingRef = useRef(false);

  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2600);
  }, []);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) return;

    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.95,
    });
    lenisRef.current = lenis;

    let rafId = 0;
    function raf(time: number) {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    }
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  useEffect(() => {
    let ticking = false;

    const updateScrollState = () => {
      ticking = false;
      const probe = 160;
      let current = "home";

      for (const id of TRACKED_SECTIONS) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= probe) {
          current = id;
        }
      }
      setActiveSection(current);

      const lightZoneEl = document.getElementById("editorial-light-zone");
      if (lightZoneEl) {
        const rect = lightZoneEl.getBoundingClientRect();
        setIsLightZone(rect.top <= 70 && rect.bottom >= 70);
      }
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(updateScrollState);
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    updateScrollState();

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const performScrollJump = useCallback((sectionId: string) => {
    const target = document.getElementById(sectionId);
    if (!target) return;
    const offset = sectionId === "home" ? 0 : -88;
    const top = Math.max(
      0,
      target.getBoundingClientRect().top + window.scrollY + offset
    );
    window.scrollTo({ top, behavior: "auto" });
    setActiveSection(sectionId);
  }, []);

  const handleTransitionComplete = useCallback(() => {
    setActiveTransition(null);
    lenisRef.current?.start();
    animatingRef.current = false;
  }, []);

  const navigateToSection = useCallback(
    (sectionId: string, customLabel?: string, origin?: TransitionOrigin) => {
      const target = document.getElementById(sectionId);
      if (!target) return;

      const prefersReduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      if (prefersReduced) {
        target.scrollIntoView({ behavior: "auto" });
        setActiveSection(sectionId);
        return;
      }

      if (animatingRef.current) return;
      animatingRef.current = true;

      const meta = SECTION_META[sectionId] ?? {
        code: "00",
        title: customLabel || sectionId,
      };

      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const originX = origin ? origin.x : vw / 2;
      const originY = origin ? origin.y : 48;

      const maxDx = Math.max(originX, vw - originX);
      const maxDy = Math.max(originY, vh - originY);
      const coverMaxRadius = Math.ceil(Math.hypot(maxDx, maxDy) + 64);
      const revealMaxRadius = Math.ceil(Math.hypot(vw / 2, vh / 2) + 64);

      const aspect = vw / Math.max(1, vh);
      const oxNorm = originX / Math.max(1, vw);
      const oyNorm = 1.0 - originY / Math.max(1, vh);
      const coverMaxDist =
        Math.hypot(
          Math.max(oxNorm, 1 - oxNorm) * aspect,
          Math.max(oyNorm, 1 - oyNorm)
        ) + 0.14;
      const revealMaxDist = Math.hypot(0.5 * aspect, 0.5) + 0.16;

      const col = Math.min(
        GRID_COLS - 1,
        Math.max(0, Math.round((originX / Math.max(1, vw)) * (GRID_COLS - 1)))
      );
      const row = Math.min(
        GRID_ROWS - 1,
        Math.max(0, Math.round((originY / Math.max(1, vh)) * (GRID_ROWS - 1)))
      );
      const originGridIndex = row * GRID_COLS + col;

      lenisRef.current?.stop();

      setActiveTransition({
        runId: Date.now(),
        sectionId,
        code: meta.code,
        label: meta.title,
        vw,
        vh,
        originX,
        originY,
        coverMaxRadius,
        revealMaxRadius,
        coverMaxDist,
        revealMaxDist,
        originGridIndex,
      });
    },
    []
  );

  useEffect(() => {
    return () => {
      lenisRef.current?.start();
      animatingRef.current = false;
    };
  }, []);

  return (
    <SceneTransitionContext.Provider
      value={{ navigateToSection, showToast, activeSection, isLightZone }}
    >
      {children}

      {activeTransition && (
        <AnimeSceneOverlay
          key={activeTransition.runId}
          transition={activeTransition}
          onScrollJump={performScrollJump}
          onComplete={handleTransitionComplete}
        />
      )}

      {/* Global Floating Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.96 }}
            transition={{ duration: 0.25 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[140] flex items-center gap-2.5 rounded-full bg-[#111525]/95 border border-white/15 px-5 py-2.5 text-sm font-semibold text-white shadow-[0_20px_50px_rgba(0,0,0,0.65)] backdrop-blur-xl"
          >
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#2be6c8]/20 text-[#2be6c8]">
              <Check className="h-3.5 w-3.5" strokeWidth={3} />
            </span>
            <span>{toast}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </SceneTransitionContext.Provider>
  );
}
