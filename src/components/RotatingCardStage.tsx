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

// Slow, graceful rotation speed: 34 deg/sec (~5.3 seconds per half-turn flip)
const DEG_PER_SEC = 34;

export function RotatingCardStage() {
  const cardInnerRef = useRef<HTMLDivElement | null>(null);
  const sheenFrontRef = useRef<HTMLDivElement | null>(null);
  const sheenBackRef = useRef<HTMLDivElement | null>(null);

  const [frontIdx, setFrontIdx] = useState(0);
  const [backIdx, setBackIdx] = useState(1);
  const [paused, setPaused] = useState(false);

  const angleRef = useRef(0);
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

      // Gently slow down when hovered instead of stopping abruptly
      const speed = pausedRef.current ? DEG_PER_SEC * 0.28 : DEG_PER_SEC;
      angleRef.current += speed * dt;
      const angle = angleRef.current;

      if (cardInnerRef.current) {
        // Subtle organic wobble around the tilted card axis
        const wobbleX = Math.sin((angle * Math.PI) / 180) * 3.5;
        cardInnerRef.current.style.transform = `rotateY(${angle}deg) rotateX(${wobbleX}deg)`;
      }

      // Dynamic glossy foil light reflection sweeping across the card as it turns
      const rad = (angle * Math.PI) / 180;
      const glarePos = 50 + Math.sin(rad) * 65;
      const glareOpacity = 0.08 + Math.abs(Math.sin(rad)) * 0.28;
      if (sheenFrontRef.current) {
        sheenFrontRef.current.style.background = `linear-gradient(118deg, transparent ${glarePos - 28}%, rgba(255,255,255,${glareOpacity}) ${glarePos}%, transparent ${glarePos + 28}%)`;
      }
      if (sheenBackRef.current) {
        sheenBackRef.current.style.background = `linear-gradient(118deg, transparent ${100 - glarePos - 28}%, rgba(255,255,255,${glareOpacity}) ${100 - glarePos}%, transparent ${100 - glarePos + 28}%)`;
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

      {/* Subtle Levitating Ambient Starlight Aura Beneath Card */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-7 left-1/2 -translate-x-1/2 h-9 w-44 rounded-full bg-[#7c6cff]/45 blur-2xl"
      />

      {/* Tilted Playing-Card Housing (Nghiêng nghiêng + Levitating Bob) */}
      <motion.div
        animate={{ y: [0, -8, 0] }}
        transition={{ duration: 4.8, repeat: Infinity, ease: "easeInOut" }}
        style={{ transformStyle: "preserve-3d" }}
        className="relative w-[198px] sm:w-[230px] md:w-[252px] aspect-[2.5/3.5]"
      >
        <div
          style={{
            transformStyle: "preserve-3d",
            transform: "rotateZ(-6deg) rotateX(6deg)",
          }}
          className="relative h-full w-full"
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
              {/* Delicate Playing-Card Inner Etched Rim + Corner Stars */}
              <div className="pointer-events-none absolute inset-2.5 rounded-[15px] border border-white/25" />
              <span className="pointer-events-none absolute top-3.5 left-4 text-[11px] text-white/80 drop-shadow">
                ✦
              </span>
              <span className="pointer-events-none absolute bottom-3.5 right-4 text-[11px] text-white/80 drop-shadow">
                ✦
              </span>
              {/* Dynamic Glossy Foil Sheen */}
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
