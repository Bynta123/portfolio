"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useSceneTransition } from "./SceneTransitionProvider";

const NAV_ITEMS = [
  { id: "home", label: "Home", sceneLabel: "WELCOME" },
  { id: "about", label: "About", sceneLabel: "ABOUT ME" },
  { id: "portfolio", label: "Portfolio", sceneLabel: "PORTFOLIO" },
  { id: "gallery", label: "Ảnh", sceneLabel: "GALLERY" },
  { id: "music", label: "Nhạc", sceneLabel: "SPOTIFY & VIBES" },
  { id: "contact", label: "Contact", sceneLabel: "CONTACT" },
];

export function FloatingNavbar({ liveViewers }: { liveViewers: number }) {
  const { activeSection, isLightZone, navigateToSection } = useSceneTransition();
  const [eyeOffset, setEyeOffset] = useState({ x: 0, y: 0 });
  const [blink, setBlink] = useState(false);

  // Subtle mascot eye tracking toward cursor
  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 3.2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2.2;
      setEyeOffset({ x: nx, y: ny });
    };
    window.addEventListener("mousemove", onMove, { passive: true });
    return () => window.removeEventListener("mousemove", onMove);
  }, []);

  // Periodic cute blink
  useEffect(() => {
    const interval = window.setInterval(() => {
      setBlink(true);
      window.setTimeout(() => setBlink(false), 140);
    }, 3800);
    return () => window.clearInterval(interval);
  }, []);

  // Map journey section to About pill for clean nav focus
  const highlightedId =
    activeSection === "journey" ? "about" : activeSection;

  return (
    <header className="fixed top-7 inset-x-0 z-[90] flex justify-center px-3 pointer-events-none">
      <div className="flex items-center gap-2 pointer-events-auto max-w-full">
        <nav
          aria-label="Điều hướng chính"
          className={`relative flex items-center gap-0.5 sm:gap-1 rounded-full p-1.5 backdrop-blur-2xl transition-colors duration-500 shadow-[0_14px_45px_-12px_rgba(0,0,0,0.45)] ${
            isLightZone
              ? "bg-white/85 border border-slate-900/12 text-slate-700"
              : "bg-[#0c1020]/75 border border-white/12 text-slate-300"
          }`}
        >
          {NAV_ITEMS.map((item) => {
            const isActive = highlightedId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  navigateToSection(item.id, item.sceneLabel, {
                    x: rect.left + rect.width / 2,
                    y: rect.top + rect.height / 2,
                  });
                }}
                className={`relative rounded-full px-3 sm:px-4 py-1.5 text-xs sm:text-[13px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  isActive
                    ? "text-white"
                    : isLightZone
                      ? "text-slate-600 hover:text-slate-950"
                      : "text-slate-300/80 hover:text-white"
                }`}
              >
                {isActive && (
                  <>
                    {/* Sliding Liquid Active Pill */}
                    <motion.span
                      layoutId="floating-nav-pill"
                      transition={{
                        type: "spring",
                        stiffness: 420,
                        damping: 32,
                      }}
                      className="absolute inset-0 rounded-full bg-gradient-to-r from-[#5b52ff] via-[#7c6cff] to-[#2be6c8] shadow-[0_4px_20px_rgba(124,108,255,0.55)]"
                    />

                    {/* Iconic Animated Floating Ghost Mascot Perched on Active Pill */}
                    <motion.span
                      layoutId="nav-mascot"
                      transition={{
                        type: "spring",
                        stiffness: 340,
                        damping: 26,
                      }}
                      className="pointer-events-none absolute -top-6 left-1/2 -translate-x-1/2 hidden sm:block"
                    >
                      <motion.div
                        animate={{ y: [0, -3.5, 0], rotate: [-2, 2.5, -2] }}
                        transition={{
                          duration: 2.8,
                          repeat: Infinity,
                          ease: "easeInOut",
                        }}
                        className="relative drop-shadow-[0_6px_14px_rgba(124,108,255,0.65)]"
                      >
                        <svg
                          width="28"
                          height="28"
                          viewBox="0 0 32 32"
                          fill="none"
                        >
                          <path
                            d="M16 3C9.9 3 6 7.5 6 13.5V25.2C6 26.5 7.5 27.2 8.5 26.4L10.8 24.5C11.4 24 12.2 24 12.8 24.5L14.9 26.2C15.5 26.7 16.5 26.7 17.1 26.2L19.2 24.5C19.8 24 20.6 24 21.2 24.5L23.5 26.4C24.5 27.2 26 26.5 26 25.2V13.5C26 7.5 22.1 3 16 3Z"
                            fill="#ffffff"
                            stroke={isLightZone ? "#1e293b" : "#7c6cff"}
                            strokeWidth="1.2"
                          />
                          {/* Cute Rosy Cheeks */}
                          <circle cx="10.5" cy="16.5" r="1.5" fill="#ff5d8f" fillOpacity="0.45" />
                          <circle cx="21.5" cy="16.5" r="1.5" fill="#ff5d8f" fillOpacity="0.45" />
                          {/* Interactive Tracking Eyes */}
                          <ellipse
                            cx={12.5 + eyeOffset.x * 0.45}
                            cy={13.5 + eyeOffset.y * 0.45}
                            rx="1.8"
                            ry={blink ? "0.35" : "2.1"}
                            fill="#0f172a"
                          />
                          <ellipse
                            cx={19.5 + eyeOffset.x * 0.45}
                            cy={13.5 + eyeOffset.y * 0.45}
                            rx="1.8"
                            ry={blink ? "0.35" : "2.1"}
                            fill="#0f172a"
                          />
                        </svg>
                      </motion.div>
                    </motion.span>
                  </>
                )}
                <span className="relative z-10">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Compact Real-time Live Viewers Pill */}
        <button
          type="button"
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            navigateToSection("about", "LIVE ANALYTICS", {
              x: rect.left + rect.width / 2,
              y: rect.top + rect.height / 2,
            });
          }}
          title="Số người đang xem portfolio trực tuyến"
          className={`hidden md:inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-mono font-semibold backdrop-blur-2xl transition-all duration-500 cursor-pointer hover:scale-105 ${
            isLightZone
              ? "bg-white/85 border border-slate-900/12 text-slate-800 shadow-lg"
              : "bg-[#0c1020]/75 border border-white/12 text-emerald-300 shadow-[0_14px_45px_-12px_rgba(0,0,0,0.45)]"
          }`}
        >
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
          </span>
          <span className="tabular-nums">{liveViewers} live</span>
        </button>
      </div>
    </header>
  );
}
