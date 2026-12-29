"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import {
  AnimatePresence,
  motion,
  useScroll,
  useTransform,
} from "framer-motion";
import {
  Camera,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Maximize2,
  X,
} from "lucide-react";
import { PORTRAITS } from "@/data/portfolio";

export function PolaroidGallerySection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  // Video Frames 00:34–00:36: Scroll-driven floating & rotating Polaroid scatter explosion!
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  const leftDrift = useTransform(scrollYProgress, [0, 1], [55, -55]);
  const rightDrift = useTransform(scrollYProgress, [0, 1], [-45, 50]);
  const tiltDriftA = useTransform(scrollYProgress, [0, 0.5, 1], [-10, -4, 3]);
  const tiltDriftB = useTransform(scrollYProgress, [0, 0.5, 1], [11, 4, -3]);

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
        {/* Heading */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <span className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.26em] text-[#5b52ff] font-semibold">
            <Camera className="h-3.5 w-3.5" />
            03 · Khoảnh khắc cá nhân
          </span>
          <h2 className="mt-2 font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-950">
            Ảnh Giới Thiệu Về Tôi
          </h2>
          <p className="mt-3 max-w-lg mx-auto text-sm sm:text-base text-slate-600">
            Bốn khung hình mang bốn sắc thái khác nhau của Đỗ Tiến Đạt — cuộn để
            cảm nhận chuyển động nổi và nhấn vào từng tấm ảnh để xem toàn màn
            hình.
          </p>
        </motion.div>

        {/* Scattered 3D Parallax Polaroid Stage */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-6 items-center">
          {PORTRAITS.map((photo, idx) => {
            const isEven = idx % 2 === 0;
            return (
              <motion.div
                key={photo.id}
                style={{
                  y: isEven ? leftDrift : rightDrift,
                  rotate: isEven ? tiltDriftA : tiltDriftB,
                }}
                whileHover={{
                  scale: 1.07,
                  rotate: 0,
                  y: -14,
                  zIndex: 30,
                  transition: { type: "spring", stiffness: 320, damping: 22 },
                }}
                onClick={() => setLightboxIdx(idx)}
                className="group relative mx-auto w-full max-w-[290px] rounded-[20px] bg-white p-3 pb-5 shadow-[0_24px_60px_-20px_rgba(15,23,42,0.28)] border border-slate-900/10 cursor-pointer will-change-transform"
              >
                {/* Photo Frame */}
                <div className="relative aspect-[3/4] w-full overflow-hidden rounded-[14px] bg-slate-100">
                  <Image
                    src={photo.src}
                    alt={photo.title}
                    fill
                    sizes="(max-width: 640px) 290px, 260px"
                    className="object-cover object-top transition-transform duration-700 group-hover:scale-106"
                  />
                  {/* Hover Zoom Icon */}
                  <div className="absolute inset-0 bg-slate-950/0 group-hover:bg-slate-950/25 transition-colors flex items-center justify-center">
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-slate-900 opacity-0 scale-75 group-hover:opacity-100 group-hover:scale-100 transition-all shadow-xl">
                      <Maximize2 className="h-4 w-4" />
                    </span>
                  </div>
                  <span className="absolute top-2.5 left-2.5 rounded-full bg-slate-950/75 px-2.5 py-0.5 font-mono text-[9.5px] font-semibold text-white backdrop-blur-md">
                    {photo.tag}
                  </span>
                </div>

                {/* Polaroid Handwritten-Style Footer */}
                <div className="mt-3.5 px-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-sm font-extrabold text-slate-950">
                      {photo.title}
                    </h3>
                    <span className="inline-flex items-center gap-1 font-mono text-[10px] text-slate-500">
                      <MapPin className="h-2.5 w-2.5 text-[#5b52ff]" />
                      {photo.location}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-500 line-clamp-1">
                    {photo.caption}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Smooth Transition Gradient from Editorial Light back to Obsidian Night */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-b from-transparent to-[#05070e]" />

      {/* Fullscreen Animated Photo Lightbox */}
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
              <div className="relative w-full aspect-[3/4] max-h-[75vh] overflow-hidden rounded-[26px] border border-white/20 shadow-2xl bg-black">
                <Image
                  src={PORTRAITS[lightboxIdx].src}
                  alt={PORTRAITS[lightboxIdx].title}
                  fill
                  sizes="(max-width: 768px) 92vw, 520px"
                  className="object-contain"
                />
              </div>
              <div className="mt-4 text-center">
                <p className="font-mono text-xs text-[#2be6c8]">
                  {PORTRAITS[lightboxIdx].tag} · {PORTRAITS[lightboxIdx].location}
                </p>
                <h3 className="mt-1 font-display text-xl font-bold text-white">
                  {PORTRAITS[lightboxIdx].title}
                </h3>
                <p className="text-sm text-slate-300">
                  {PORTRAITS[lightboxIdx].caption}
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
