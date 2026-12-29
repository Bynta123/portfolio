"use client";

import { useEffect, useRef } from "react";

export function StarfieldBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const glowRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let w = 0;
    let h = 0;
    let rafId = 0;

    interface Star {
      x: number;
      y: number;
      r: number;
      bright: boolean;
      color: [number, number, number];
      vx: number;
      vy: number;
      phase: number;
      speed: number;
    }

    const COLORS: [number, number, number][] = [
      [255, 255, 255],
      [255, 255, 255],
      [124, 108, 255],
      [43, 230, 200],
      [255, 93, 143],
    ];

    let stars: Star[] = [];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = w < 640 ? 75 : 145;
      stars = Array.from({ length: count }, () => {
        const bright = Math.random() < 0.16;
        return {
          x: Math.random() * w,
          y: Math.random() * h,
          r: bright ? Math.random() * 1.6 + 1.5 : Math.random() * 1.1 + 0.5,
          bright,
          color: COLORS[Math.floor(Math.random() * COLORS.length)],
          vx: (Math.random() - 0.5) * 0.04,
          vy: (Math.random() - 0.5) * 0.04,
          phase: Math.random() * Math.PI * 2,
          speed: Math.random() * 0.4 + 0.15,
        };
      });
    };

    resize();
    window.addEventListener("resize", resize);

    let t = 0;
    const render = () => {
      t += 0.016;
      ctx.clearRect(0, 0, w, h);

      for (const s of stars) {
        s.x += s.vx;
        s.y += s.vy;
        if (s.x < -4) s.x = w + 4;
        if (s.x > w + 4) s.x = -4;
        if (s.y < -4) s.y = h + 4;
        if (s.y > h + 4) s.y = -4;

        const alpha = 0.22 + (Math.sin(t * s.speed + s.phase) * 0.5 + 0.5) * 0.72;
        const [r, g, b] = s.color;

        if (s.bright) {
          const glowR = s.r * 3.4;
          const grad = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, glowR);
          grad.addColorStop(0, `rgba(${r},${g},${b},${alpha * 0.5})`);
          grad.addColorStop(1, `rgba(${r},${g},${b},0)`);
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(s.x, s.y, glowR, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.fillStyle = `rgba(${r},${g},${b},${alpha})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!reduceMotion) {
        rafId = requestAnimationFrame(render);
      }
    };

    rafId = requestAnimationFrame(render);

    // Subtle pointer ambient aura
    let pointerRaf: number | null = null;
    let px = 0;
    let py = 0;
    const onPointerMove = (e: MouseEvent) => {
      px = e.clientX;
      py = e.clientY;
      if (!glowRef.current) return;
      glowRef.current.style.opacity = "1";
      if (!pointerRaf) {
        pointerRaf = requestAnimationFrame(() => {
          if (glowRef.current) {
            glowRef.current.style.transform = `translate3d(${px - 230}px, ${py - 230}px, 0)`;
          }
          pointerRaf = null;
        });
      }
    };

    const onLeave = () => {
      if (glowRef.current) glowRef.current.style.opacity = "0";
    };

    if (window.matchMedia("(pointer: fine)").matches) {
      window.addEventListener("mousemove", onPointerMove, { passive: true });
      document.addEventListener("mouseleave", onLeave);
    }

    return () => {
      cancelAnimationFrame(rafId);
      if (pointerRaf) cancelAnimationFrame(pointerRaf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", onPointerMove);
      document.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  return (
    <>
      <div className="fixed inset-0 -z-20 pointer-events-none overflow-hidden bg-[#05070e]">
        {/* Deep Cosmic Aurora */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 1000px 560px at 18% 10%, rgba(124,108,255,0.18), transparent 62%), radial-gradient(ellipse 760px 460px at 84% 8%, rgba(43,230,200,0.12), transparent 60%), radial-gradient(ellipse 680px 440px at 52% 45%, rgba(255,93,143,0.08), transparent 68%)",
          }}
        />
        <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
      </div>

      {/* Ambient Mouse Glow */}
      <div
        ref={glowRef}
        className="pointer-events-none fixed left-0 top-0 z-10 h-[460px] w-[460px] rounded-full opacity-0 transition-opacity duration-300 will-change-transform"
        style={{
          background:
            "radial-gradient(circle, rgba(124,108,255,0.12) 0%, rgba(43,230,200,0.05) 40%, transparent 72%)",
        }}
      />
    </>
  );
}
