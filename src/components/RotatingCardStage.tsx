"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";

const CARD_PHOTOS = [
  { src: "/images/portrait-spotlight.webp", alt: "Đỗ Tiến Đạt 01" },
  { src: "/images/portrait-chair.webp", alt: "Đỗ Tiến Đạt 02" },
  { src: "/images/portrait-bouquet.webp", alt: "Đỗ Tiến Đạt 03" },
  { src: "/images/portrait-river.webp", alt: "Đỗ Tiến Đạt 04" },
];

// Slow, hypnotic rotation speed: 32 deg/sec (~5.6 seconds per half-turn photo flip)
const DEG_PER_SEC = 32;

export function RotatingCardStage() {
  const tiltWrapperRef = useRef<HTMLDivElement | null>(null);
  const cardInnerRef = useRef<HTMLDivElement | null>(null);
  const shadowRef = useRef<HTMLDivElement | null>(null);
  const sheenFrontRef = useRef<HTMLDivElement | null>(null);
  const sheenBackRef = useRef<HTMLDivElement | null>(null);

  const [frontIdx, setFrontIdx] = useState(0);
  const [backIdx, setBackIdx] = useState(1);
  const [paused, setPaused] = useState(false);

  const angleRef = useRef(0);
  const elapsedRef = useRef(0);
  const lastStepRef = useRef(-1);
  const pausedRef = useRef(false);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) return;

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const factor = pausedRef.current ? 0.3 : 1;
      elapsedRef.current += dt * factor;
      angleRef.current += DEG_PER_SEC * factor * dt;

      const t = elapsedRef.current;
      const angle = angleRef.current;

      // Smooth zero-gravity 3D gyroscopic sway: tilts left <-> right AND nods forward <-> back
      const tiltZ = Math.sin(t * 0.78) * 10;
      const pitchX = Math.cos(t * 0.58) * 8.5;

      if (tiltWrapperRef.current) {
        tiltWrapperRef.current.style.transform = `rotateZ(${tiltZ.toFixed(2)}deg) rotateX(${pitchX.toFixed(2)}deg)`;
      }

      if (cardInnerRef.current) {
        cardInnerRef.current.style.transform = `rotateY(${angle.toFixed(2)}deg)`;
      }

      if (shadowRef.current) {
        const sx = tiltZ * 1.4;
        shadowRef.current.style.transform = `translate3d(calc(-50% + ${sx.toFixed(1)}px), 0, 0) scaleX(${(1 - Math.abs(Math.sin((angle * Math.PI) / 180)) * 0.28).toFixed(3)})`;
      }

      // Dynamic glossy foil light reflection sweeping across the card as it turns & sways
      const rad = (angle * Math.PI) / 180;
      const glarePos = 50 + Math.sin(rad + tiltZ * 0.06) * 68;
      const glareOpacity = 0.08 + Math.abs(Math.sin(rad)) * 0.3;
      const glareAngle = 115 + tiltZ * 1.8;
      if (sheenFrontRef.current) {
        sheenFrontRef.current.style.background = `linear-gradient(${glareAngle.toFixed(1)}deg, transparent ${glarePos - 28}%, rgba(255,255,255,${glareOpacity.toFixed(3)}) ${glarePos}%, transparent ${glarePos + 28}%)`;
      }
      if (sheenBackRef.current) {
        sheenBackRef.current.style.background = `linear-gradient(${glareAngle.toFixed(1)}deg, transparent ${100 - glarePos - 28}%, rgba(255,255,255,${glareOpacity.toFixed(3)}) ${100 - glarePos}%, transparent ${100 - glarePos + 28}%)`;
      }

      // Swap the hidden face 20 degrees AFTER it has rotated out of view -> zero flicker!
      if (angle >= 110) {
        const step = Math.floor((angle - 110) / 180);
        if (step > lastStepRef.current) {
          lastStepRef.current = step;
          const nextPhotoIdx = (step + 2) % CARD_PHOTOS.length;
          if (step % 2 === 0) {
            setFrontIdx(nextPhotoIdx);
          } else {
            setBackIdx(nextPhotoIdx);
          }
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const frontPhoto = CARD_PHOTOS[frontIdx];
  const backPhoto = CARD_PHOTOS[backIdx];

  return (
    <div
      className="relative flex items-center justify-center select-none"
      style={{ perspective: "1200px" }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Hidden preload of all 4 portraits so every card flip is instantaneous */}
      <div className="sr-only" aria-hidden="true">
        {CARD_PHOTOS.map((p) => (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img key={p.src} src={p.src} alt="" />
        ))}
      </div>

      {/* Dynamic Ambient Shadow Tracking the Card's Left-Right Sway & Spin */}
      <div
        ref={shadowRef}
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-7 left-1/2 -translate-x-1/2 h-9 w-44 rounded-full bg-[#7c6cff]/45 blur-2xl will-change-transform"
      />

      {/* Levitating 3D Housing */}
      <motion.div
        animate={{ y: [0, -9, 0] }}
        transition={{ duration: 4.6, repeat: Infinity, ease: "easeInOut" }}
        style={{ transformStyle: "preserve-3d" }}
        className="relative w-[198px] sm:w-[230px] md:w-[252px] aspect-[2.5/3.5]"
      >
        {/* Dynamic Left <-> Right + Forward <-> Back Gyroscopic Tilt Wrapper */}
        <div
          ref={tiltWrapperRef}
          style={{ transformStyle: "preserve-3d" }}
          className="relative h-full w-full will-change-transform"
        >
          {/* 3D Double-Sided Rotating Card */}
          <div
            ref={cardInnerRef}
            style={{ transformStyle: "preserve-3d" }}
            className="relative h-full w-full will-change-transform"
          >
            {/* FRONT FACE (0deg) */}
            <div
              style={{
                backfaceVisibility: "hidden",
                WebkitBackfaceVisibility: "hidden",
                transform: "translateZ(2px)",
              }}
              className="absolute inset-0 rounded-[24px] p-[2.5px] bg-gradient-to-br from-white/90 via-[#c4b5fd]/80 to-[#5eead4]/85 shadow-[0_30px_80px_-14px_rgba(0,0,0,0.92),0_0_45px_-10px_rgba(167,139,250,0.5)]"
            >
              <div className="relative h-full w-full overflow-hidden rounded-[21.5px] bg-[#070a14]">
                <Image
                  src={frontPhoto.src}
                  alt={frontPhoto.alt}
                  fill
                  priority
                  unoptimized
                  sizes="(max-width: 640px) 200px, 255px"
                  className="object-cover object-top"
                />
                <div className="pointer-events-none absolute inset-2.5 rounded-[15px] border border-white/25" />
                <span className="pointer-events-none absolute top-3.5 left-4 text-[11px] text-white/80 drop-shadow">
                  ✦
                </span>
                <span className="pointer-events-none absolute bottom-3.5 right-4 text-[11px] text-white/80 drop-shadow">
                  ✦
                </span>
                <div
                  ref={sheenFrontRef}
                  className="pointer-events-none absolute inset-0"
                />
              </div>
            </div>

            {/* BACK FACE (180deg) */}
            <div
              style={{
                backfaceVisibility: "hidden",
                WebkitBackfaceVisibility: "hidden",
                transform: "rotateY(180deg) translateZ(2px)",
              }}
              className="absolute inset-0 rounded-[24px] p-[2.5px] bg-gradient-to-br from-[#ffb085]/90 via-white/85 to-[#7c6cff]/85 shadow-[0_30px_80px_-14px_rgba(0,0,0,0.92),0_0_45px_-10px_rgba(94,234,212,0.5)]"
            >
              <div className="relative h-full w-full overflow-hidden rounded-[21.5px] bg-[#070a14]">
                <Image
                  src={backPhoto.src}
                  alt={backPhoto.alt}
                  fill
                  priority
                  unoptimized
                  sizes="(max-width: 640px) 200px, 255px"
                  className="object-cover object-top"
                />
                <div className="pointer-events-none absolute inset-2.5 rounded-[15px] border border-white/25" />
                <span className="pointer-events-none absolute top-3.5 left-4 text-[11px] text-white/80 drop-shadow">
                  ✦
                </span>
                <span className="pointer-events-none absolute bottom-3.5 right-4 text-[11px] text-white/80 drop-shadow">
                  ✦
                </span>
                <div
                  ref={sheenBackRef}
                  className="pointer-events-none absolute inset-0"
                />
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
