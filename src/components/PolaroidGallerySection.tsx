"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import {
  AnimatePresence,
  motion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  X,
} from "lucide-react";
import { PORTRAITS } from "@/data/portfolio";
import { BidirectionalReveal } from "./ScrollMotionSystem";
import { RichIcon } from "./RichIcon";

export function PolaroidGallerySection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  const smoothScroll = useSpring(scrollYProgress, {
    stiffness: 130,
    damping: 26,
    restDelta: 0.0005,
  });

  // Bidirectional scroll parallax + soft optical breath on the outer track (never conflicts with inner hover!)
  const leftDrift = useTransform(smoothScroll, [0, 1], [46, -46]);
  const rightDrift = useTransform(smoothScroll, [0, 1], [-38, 42]);
  const photoBreath = useTransform(smoothScroll, [0, 0.5, 1], [0.95, 1.02, 0.95]);

  const navigateLightbox = (delta: number) => {
    setLightboxIdx((curr) => {
      if (curr === null) return null;
      return (curr + delta + PORTRAITS.length) % PORTRAITS.length;
    });
  };

  return (
    <section
      id="gallery"
      ref={sectionRef}
      className="relative topo-light text-slate-900 pt-10 pb-28 sm:pb-36 px-4 sm:px-6 overflow-hidden"
    >
      <div className="mx-auto max-w-6xl">
        <BidirectionalReveal direction="up" distance={26} className="text-center mb-16">
          <span className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.26em] text-[#5b52ff] font-semibold">
            <RichIcon name="camera" size={20} />
            03 · Khoảnh khắc cá nhân
          </span>
          <h2 className="mt-2 font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-950">
            Ảnh Giới Thiệu Về Tôi
          </h2>
          <p className="mt-3 max-w-lg mx-auto text-sm sm:text-base text-slate-600">
            Nhấn vào từng tấm ảnh để phóng to toàn màn hình.
          </p>
        </BidirectionalReveal>

        {/* Stationary-Hitbox Outer Wrapper + Smooth Inner Polaroid Visual (Zero Hover Jitter!) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-6 items-center">
          {PORTRAITS.map((photo, idx) => {
            const isEven = idx % 2 === 0;
            const isHovered = hoveredIdx === idx;
            return (
              <motion.div
                key={photo.id}
                style={{
                  y: isEven ? leftDrift : rightDrift,
                  scale: photoBreath,
                  zIndex: isHovered ? 30 : 10 + idx,
                }}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx((curr) => (curr === idx ? null : curr))}
                onClick={() => setLightboxIdx(idx)}
                className="relative mx-auto w-full max-w-[275px] p-2 cursor-pointer"
              >
                {/* Inner animated visual card — hitbox on outer wrapper never shifts away from cursor */}
                <div
                  style={{
                    transform: isHovered
                      ? "translate3d(0, -14px, 0) scale(1.06) rotate(0deg)"
                      : `translate3d(0, 0, 0) scale(1) rotate(${photo.rotate}deg)`,
                    transition:
                      "transform 480ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 480ms cubic-bezier(0.22, 1, 0.36, 1)",
                  }}
                  className={`relative w-full rounded-[22px] bg-white p-2.5 pb-4 border border-slate-900/10 will-change-transform ${
                    isHovered
                      ? "shadow-[0_34px_75px_-18px_rgba(15,23,42,0.42)]"
                      : "shadow-[0_22px_55px_-20px_rgba(15,23,42,0.26)]"
                  }`}
                >
                  <div className="relative aspect-[3/4] w-full overflow-hidden rounded-[15px] bg-slate-100">
                    <Image
                      src={photo.src}
                      alt={photo.alt}
                      fill
                      sizes="(max-width: 640px) 275px, 260px"
                      className={`object-cover object-top transition-transform duration-700 ease-out ${
                        isHovered ? "scale-105" : "scale-100"
                      }`}
                    />
                    <div
                      className={`absolute inset-0 transition-colors duration-300 flex items-center justify-center ${
                        isHovered ? "bg-slate-950/20" : "bg-slate-950/0"
                      }`}
                    >
                      <span
                        className={`flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-slate-900 shadow-xl transition-all duration-300 ${
                          isHovered
                            ? "opacity-100 scale-100"
                            : "opacity-0 scale-75"
                        }`}
                      >
                        <Maximize2 className="h-4 w-4" />
                      </span>
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-b from-transparent to-[#05070e]" />

      {/* Clean Fullscreen Photo Lightbox */}
      <AnimatePresence>
        {lightboxIdx !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxIdx(null)}
            className="fixed inset-0 z-[140] flex items-center justify-center bg-slate-950/92 backdrop-blur-xl p-4"
          >
            <button
              type="button"
              onClick={() => setLightboxIdx(null)}
              aria-label="Đóng ảnh"
              className="absolute right-5 top-5 z-20 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white border border-white/15 hover:bg-white/20 transition-colors cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                navigateLightbox(-1);
              }}
              aria-label="Ảnh trước"
              className="absolute left-3 sm:left-6 z-20 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white border border-white/15 hover:bg-white/20 transition-colors cursor-pointer"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                navigateLightbox(1);
              }}
              aria-label="Ảnh tiếp theo"
              className="absolute right-3 sm:right-6 z-20 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white border border-white/15 hover:bg-white/20 transition-colors cursor-pointer"
            >
              <ChevronRight className="h-5 w-5" />
            </button>

            <motion.div
              key={PORTRAITS[lightboxIdx].id}
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              transition={{ duration: 0.3 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-lg w-full flex flex-col items-center"
            >
              <div className="relative w-full aspect-[3/4] max-h-[82vh] overflow-hidden rounded-[26px] border border-white/20 shadow-2xl bg-black">
                <Image
                  src={PORTRAITS[lightboxIdx].src}
                  alt={PORTRAITS[lightboxIdx].alt}
                  fill
                  sizes="(max-width: 768px) 92vw, 520px"
                  className="object-contain"
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
