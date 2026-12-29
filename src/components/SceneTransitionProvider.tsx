"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import Lenis from "lenis";
import { AnimatePresence, motion } from "framer-motion";
import { Check } from "lucide-react";

interface SceneTransitionContextValue {
  navigateToSection: (sectionId: string, label?: string) => void;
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
  home: { code: "SCENE 00", title: "PORTFOLIO" },
  about: { code: "SCENE 01", title: "ABOUT ME" },
  journey: { code: "SCENE 02", title: "JOURNEY" },
  portfolio: { code: "SCENE 03", title: "PORTFOLIO" },
  gallery: { code: "SCENE 04", title: "GALLERY" },
  music: { code: "SCENE 05", title: "SPOTIFY & VIBES" },
  contact: { code: "SCENE 06", title: "CONTACT" },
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

// 6 symmetric center-out staggered cosmic shutter blades
const SHUTTER_BLADES = [
  { idx: 0, delay: 0.09 },
  { idx: 1, delay: 0.045 },
  { idx: 2, delay: 0 },
  { idx: 3, delay: 0 },
  { idx: 4, delay: 0.045 },
  { idx: 5, delay: 0.09 },
];

export function SceneTransitionProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const lenisRef = useRef<Lenis | null>(null);
  const [activeSection, setActiveSection] = useState("home");
  const [isLightZone, setIsLightZone] = useState(false);

  const [transitionState, setTransitionState] = useState<{
    active: boolean;
    phase: "cover" | "reveal";
    code: string;
    label: string;
  }>({
    active: false,
    phase: "cover",
    code: "",
    label: "",
  });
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
      duration: 1.15,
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

  const navigateToSection = useCallback(
    (sectionId: string, customLabel?: string) => {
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
        code: "SCENE",
        title: sectionId.toUpperCase(),
      };
      const label = customLabel || meta.title;

      setTransitionState({
        active: true,
        phase: "cover",
        code: meta.code,
        label,
      });
      lenisRef.current?.stop();

      // Switch viewport cleanly behind opaque cosmic shutter
      window.setTimeout(() => {
        const offset = sectionId === "home" ? 0 : -88;
        const top = Math.max(
          0,
          target.getBoundingClientRect().top + window.scrollY + offset
        );
        window.scrollTo({ top, behavior: "auto" });
        setActiveSection(sectionId);

        setTransitionState({
          active: true,
          phase: "reveal",
          code: meta.code,
          label,
        });

        window.setTimeout(() => {
          setTransitionState({
            active: false,
            phase: "cover",
            code: "",
            label: "",
          });
          lenisRef.current?.start();
          animatingRef.current = false;
        }, 620);
      }, 540);
    },
    []
  );

  const letters = transitionState.label.split("");

  return (
    <SceneTransitionContext.Provider
      value={{ navigateToSection, showToast, activeSection, isLightZone }}
    >
      {children}

      {/* Upgraded Cinematic Header Scene Transition: 6-Blade Cosmic Shutter + Prismatic Flare + Split-Letter Reveal */}
      <AnimatePresence>
        {transitionState.active && (
          <div
            className="fixed inset-0 z-[120] pointer-events-none flex overflow-hidden"
            aria-hidden="true"
          >
            {SHUTTER_BLADES.map(({ idx, delay }) => {
              const fromBottom = idx % 2 === 0;
              return (
                <motion.div
                  key={idx}
                  className="relative flex-1 h-full border-r border-white/[0.04] last:border-r-0 overflow-hidden"
                  style={{
                    background:
                      idx % 2 === 0
                        ? "linear-gradient(180deg, #04060f 0%, #0d1230 50%, #04060f 100%)"
                        : "linear-gradient(180deg, #060918 0%, #14193c 50%, #050712 100%)",
                  }}
                  initial={{ y: fromBottom ? "105%" : "-105%" }}
                  animate={{
                    y:
                      transitionState.phase === "cover"
                        ? "0%"
                        : fromBottom
                          ? "-105%"
                          : "105%",
                  }}
                  transition={{
                    duration: 0.46,
                    delay,
                    ease: [0.77, 0, 0.175, 1],
                  }}
                >
                  {/* Leading Neon Horizon Beam */}
                  <div
                    className={`absolute inset-x-0 h-[3px] ${
                      fromBottom ? "top-0" : "bottom-0"
                    }`}
                    style={{
                      background:
                        "linear-gradient(90deg, #7c6cff 0%, #2be6c8 50%, #ff5d8f 100%)",
                      boxShadow:
                        "0 0 26px 4px rgba(43, 230, 200, 0.72), 0 0 52px 8px rgba(124, 108, 255, 0.55)",
                    }}
                  />
                </motion.div>
              );
            })}

            {/* Prismatic Central Aurora Ring + Horizontal Light Beam */}
            <motion.div
              className="absolute inset-0 flex items-center justify-center"
              initial={{ opacity: 0 }}
              animate={{ opacity: transitionState.phase === "cover" ? 1 : 0 }}
              transition={{ duration: 0.25 }}
            >
              <motion.div
                initial={{ scale: 0.4, opacity: 0 }}
                animate={
                  transitionState.phase === "cover"
                    ? { scale: 1.15, opacity: 0.9 }
                    : { scale: 1.6, opacity: 0 }
                }
                transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
                className="h-[340px] w-[340px] rounded-full blur-[70px]"
                style={{
                  background:
                    "radial-gradient(circle, rgba(124,108,255,0.45), rgba(43,230,200,0.28) 50%, transparent 72%)",
                }}
              />
              <motion.div
                initial={{ scaleX: 0, opacity: 0 }}
                animate={
                  transitionState.phase === "cover"
                    ? { scaleX: 1, opacity: 0.95 }
                    : { scaleX: 1.3, opacity: 0 }
                }
                transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                className="absolute h-[1.5px] w-[62vw] max-w-[680px]"
                style={{
                  background:
                    "linear-gradient(90deg, transparent, #7c6cff 25%, #ffffff 50%, #2be6c8 75%, transparent)",
                  boxShadow: "0 0 20px rgba(43,230,200,0.8)",
                }}
              />
            </motion.div>

            {/* Split-Letter Kinetic 3D Title Overlay */}
            <div className="absolute inset-0 flex flex-col items-center justify-center px-6">
              <motion.span
                initial={{ opacity: 0, y: 12, letterSpacing: "0.5em" }}
                animate={
                  transitionState.phase === "cover"
                    ? { opacity: 1, y: 0, letterSpacing: "0.34em" }
                    : { opacity: 0, y: -12, letterSpacing: "0.55em" }
                }
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                className="mb-3 rounded-full border border-white/15 bg-white/[0.06] px-4 py-1 font-mono text-[10.5px] font-bold uppercase text-[#5eead4] backdrop-blur-md"
              >
                {transitionState.code} · ĐỖ TIẾN ĐẠT
              </motion.span>

              <div className="flex flex-wrap justify-center overflow-hidden py-1">
                {letters.map((char, idx) => (
                  <motion.span
                    key={`${transitionState.label}-${idx}`}
                    initial={{ y: 48, opacity: 0, rotateX: 55 }}
                    animate={
                      transitionState.phase === "cover"
                        ? { y: 0, opacity: 1, rotateX: 0 }
                        : { y: -44, opacity: 0, rotateX: -45 }
                    }
                    transition={{
                      duration: 0.34,
                      delay: 0.08 + idx * 0.022,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="inline-block font-display text-3xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-white drop-shadow-[0_0_28px_rgba(124,108,255,0.65)]"
                  >
                    {char === " " ? "\u00A0" : char}
                  </motion.span>
                ))}
              </div>
            </div>
          </div>
        )}
      </AnimatePresence>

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
