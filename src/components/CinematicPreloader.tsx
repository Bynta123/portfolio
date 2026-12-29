"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

export function CinematicPreloader() {
  const [visible, setVisible] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) return;

    try {
      if (window.sessionStorage.getItem("td_intro_played_v2")) {
        return;
      }
      window.sessionStorage.setItem("td_intro_played_v2", "1");
    } catch {
      // ignore storage errors
    }

    setVisible(true);
    let current = 0;
    const timer = window.setInterval(() => {
      current += Math.floor(Math.random() * 14) + 10;
      if (current >= 100) {
        current = 100;
        setProgress(100);
        window.clearInterval(timer);
        window.setTimeout(() => setVisible(false), 320);
      } else {
        setProgress(current);
      }
    }, 65);

    return () => window.clearInterval(timer);
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="fixed inset-0 z-[150] flex flex-col items-center justify-center bg-[#04060c] overflow-hidden"
          initial={{ clipPath: "inset(0% 0% 0% 0%)" }}
          exit={{
            clipPath: "inset(0% 0% 100% 0%)",
            transition: { duration: 0.78, ease: [0.76, 0, 0.24, 1] },
          }}
        >
          {/* Subtle radial glow */}
          <div
            className="pointer-events-none absolute h-[420px] w-[420px] rounded-full blur-[120px]"
            style={{
              background:
                "radial-gradient(circle, rgba(124,108,255,0.28), rgba(43,230,200,0.12), transparent 70%)",
            }}
          />

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="relative z-10 flex flex-col items-center text-center px-6"
          >
            <div className="font-mono text-[11px] uppercase tracking-[0.38em] text-[#2be6c8]/90 mb-3">
              PORTFOLIO EXPERIENCE · 2026
            </div>

            <div className="font-display text-4xl sm:text-6xl font-extrabold tracking-tight text-white">
              ĐỖ TIẾN ĐẠT
            </div>

            <div className="mt-6 w-56 h-[2px] rounded-full bg-white/10 overflow-hidden">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-[#7c6cff] via-[#2be6c8] to-[#ff5d8f]"
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.12, ease: "linear" }}
              />
            </div>

            <div className="mt-3 font-mono text-xs text-white/55 tabular-nums">
              LOADING SCENE · {String(progress).padStart(2, "0")}%
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
