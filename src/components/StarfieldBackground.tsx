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
      sparkle: boolean;
      inBand: boolean;
      color: [number, number, number];
      vx: number;
      vy: number;
      phase: number;
      speed: number;
    }

    interface ShootingStar {
      x: number;
      y: number;
      vx: number;
      vy: number;
      length: number;
      life: number;
      maxLife: number;
    }

    const COLORS: [number, number, number][] = [
      [255, 255, 255],
      [245, 248, 255],
      [196, 181, 253], // lavender stardust
      [124, 108, 255], // violet
      [94, 234, 212],  // cyan mist
      [251, 207, 232], // rose dust
      [254, 240, 138], // warm starlight gold
    ];

    let stars: Star[] = [];
    let meteors: ShootingStar[] = [];
    let nextMeteorAt = 2.4;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const total = w < 640 ? 150 : 280;
      stars = Array.from({ length: total }, (_, idx) => {
        // Concentrate ~55% of stars along a luminous diagonal Milky Way corridor
        const inBand = idx < total * 0.58;
        let x: number;
        let y: number;
        if (inBand) {
          const u = Math.random();
          const spread = (Math.random() + Math.random() - 1) * (h * 0.28);
          x = u * w;
          y = h * 0.78 - u * (h * 0.64) + spread;
        } else {
          x = Math.random() * w;
          y = Math.random() * h;
        }

        const sparkle = Math.random() < (inBand ? 0.14 : 0.08);
        return {
          x,
          y,
          r: sparkle
            ? Math.random() * 1.5 + 1.4
            : Math.random() * 1.15 + 0.35,
          sparkle,
          inBand,
          color: COLORS[Math.floor(Math.random() * COLORS.length)],
          vx: (Math.random() - 0.5) * 0.035,
          vy: (Math.random() - 0.5) * 0.035,
          phase: Math.random() * Math.PI * 2,
          speed: Math.random() * 1.4 + 0.45,
        };
      });
    };

    resize();
    window.addEventListener("resize", resize);

    let t = 0;
    const render = () => {
      t += 0.016;
      ctx.clearRect(0, 0, w, h);

      // Draw sparkling Milky Way & deep-space stars
      for (const s of stars) {
        s.x += s.vx;
        s.y += s.vy;
        if (s.x < -4) s.x = w + 4;
        if (s.x > w + 4) s.x = -4;
        if (s.y < -4) s.y = h + 4;
        if (s.y > h + 4) s.y = -4;

        const twinkle = Math.sin(t * s.speed + s.phase) * 0.5 + 0.5;
        const alpha = 0.2 + twinkle * (s.inBand ? 0.8 : 0.65);
        const [r, g, b] = s.color;

        if (s.sparkle) {
          // Soft outer star halo
          const glowR = s.r * 4.4;
          const grad = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, glowR);
          grad.addColorStop(0, `rgba(${r},${g},${b},${alpha * 0.65})`);
          grad.addColorStop(0.4, `rgba(${r},${g},${b},${alpha * 0.2})`);
          grad.addColorStop(1, `rgba(${r},${g},${b},0)`);
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(s.x, s.y, glowR, 0, Math.PI * 2);
          ctx.fill();

          // Crisp 4-point diamond star flare
          const arm = s.r * (2.6 + twinkle * 2.2);
          ctx.strokeStyle = `rgba(${r},${g},${b},${alpha * 0.72})`;
          ctx.lineWidth = 0.85;
          ctx.beginPath();
          ctx.moveTo(s.x - arm, s.y);
          ctx.lineTo(s.x + arm, s.y);
          ctx.moveTo(s.x, s.y - arm);
          ctx.lineTo(s.x, s.y + arm);
          ctx.stroke();
        }

        ctx.fillStyle = `rgba(${r},${g},${b},${alpha})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Periodic Shooting Stars (Sao Băng)
      if (!reduceMotion && t > nextMeteorAt) {
        nextMeteorAt = t + 3.2 + Math.random() * 4.5;
        const startX = w * (0.25 + Math.random() * 0.7);
        const startY = h * (0.04 + Math.random() * 0.35);
        const speed = 11 + Math.random() * 6;
        meteors.push({
          x: startX,
          y: startY,
          vx: -speed * 0.88,
          vy: speed * 0.48,
          length: 95 + Math.random() * 75,
          life: 0,
          maxLife: 0.72 + Math.random() * 0.35,
        });
      }

      meteors = meteors.filter((m) => {
        m.life += 0.016;
        m.x += m.vx;
        m.y += m.vy;
        const progress = m.life / m.maxLife;
        if (progress >= 1) return false;
        const opacity = Math.sin(progress * Math.PI) * 0.95;

        const tailX = m.x - (m.vx / Math.hypot(m.vx, m.vy)) * m.length;
        const tailY = m.y - (m.vy / Math.hypot(m.vx, m.vy)) * m.length;

        const grad = ctx.createLinearGradient(m.x, m.y, tailX, tailY);
        grad.addColorStop(0, `rgba(255,255,255,${opacity})`);
        grad.addColorStop(0.3, `rgba(94,234,212,${opacity * 0.75})`);
        grad.addColorStop(0.7, `rgba(124,108,255,${opacity * 0.3})`);
        grad.addColorStop(1, "rgba(124,108,255,0)");

        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.8;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(m.x, m.y);
        ctx.lineTo(tailX, tailY);
        ctx.stroke();

        ctx.fillStyle = `rgba(255,255,255,${opacity})`;
        ctx.beginPath();
        ctx.arc(m.x, m.y, 1.8, 0, Math.PI * 2);
        ctx.fill();

        return true;
      });

      if (!reduceMotion) {
        rafId = requestAnimationFrame(render);
      }
    };

    rafId = requestAnimationFrame(render);

    // Subtle pointer ambient cosmic aura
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
      <div className="fixed inset-0 -z-20 pointer-events-none overflow-hidden bg-[#04060e]">
        {/* Deep Night Sky Gradient */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 1300px 850px at 50% 0%, #0e1338 0%, #06091a 48%, #03050b 100%)",
          }}
        />

        {/* Diagonal Luminous Milky Way Band */}
        <div
          className="milky-way-band absolute -inset-x-1/4 -inset-y-1/4 blur-3xl"
          style={{
            background:
              "linear-gradient(180deg, transparent 22%, rgba(124, 108, 255, 0.16) 36%, rgba(167, 139, 250, 0.22) 45%, rgba(94, 234, 212, 0.2) 52%, rgba(255, 93, 143, 0.13) 60%, transparent 76%)",
          }}
        />

        {/* Galactic Core Glows */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 680px 360px at 26% 64%, rgba(124, 108, 255, 0.22), transparent 68%), radial-gradient(ellipse 640px 320px at 74% 28%, rgba(43, 230, 200, 0.18), transparent 68%), radial-gradient(ellipse 520px 280px at 52% 46%, rgba(251, 207, 232, 0.12), transparent 70%)",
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
            "radial-gradient(circle, rgba(124,108,255,0.13) 0%, rgba(43,230,200,0.06) 40%, transparent 72%)",
        }}
      />
    </>
  );
}
