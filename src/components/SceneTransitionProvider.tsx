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

const SECTION_LABELS: Record<string, string> = {
  home: "WELCOME",
  about: "ABOUT ME",
  journey: "JOURNEY & FOLDERS",
  portfolio: "PORTFOLIO",
  gallery: "PHOTO STORY",
  music: "VINYL LOUNGE",
  contact: "CONTACT & GUESTBOOK",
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

const CURTAIN_STRIPS = [0, 1, 2, 3, 4];

export function SceneTransitionProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const lenisRef = useRef<Lenis | null>(null);
  const [activeSection, setActiveSection] = useState("home");
  const [isLightZone, setIsLightZone] = useState(false);

  // Multi-strip cinematic wipe state
  const [transitionState, setTransitionState] = useState<{
    active: boolean;
    phase: "cover" | "reveal";
    label: string;
  }>({
    active: false,
    phase: "cover",
    label: "",
  });
  const animatingRef = useRef(false);

  // Global toast state
  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2600);
  }, []);

  // Initialize Lenis buttery smooth scroll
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

  // Track active section and dark/light navbar contrast zone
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

      const label =
        customLabel || SECTION_LABELS[sectionId] || sectionId.toUpperCase();

      setTransitionState({ active: true, phase: "cover", label });
      lenisRef.current?.stop();

      // Jump cleanly behind the opaque curtain at peak coverage
      window.setTimeout(() => {
        const offset = sectionId === "home" ? 0 : -88;
        const top = Math.max(
          0,
          target.getBoundingClientRect().top + window.scrollY + offset
        );
        window.scrollTo({ top, behavior: "auto" });
        setActiveSection(sectionId);

        setTransitionState({ active: true, phase: "reveal", label });

        window.setTimeout(() => {
          setTransitionState({ active: false, phase: "cover", label: "" });
          lenisRef.current?.start();
          animatingRef.current = false;
        }, 560);
      }, 460);
    },
    []
  );

  return (
    <SceneTransitionContext.Provider
      value={{ navigateToSection, showToast, activeSection, isLightZone }}
    >
      {children}

      {/* Multi-strip Cinematic Scene Transition Overlay */}
      <AnimatePresence>
        {transitionState.active && (
          <div
            className="fixed inset-0 z-[120] pointer-events-none flex overflow-hidden"
            aria-hidden="true"
          >
            {CURTAIN_STRIPS.map((idx) => (
              <motion.div
                key={idx}
                className="relative flex-1 h-full border-r border-white/[0.04] last:border-r-0"
                style={{
                  background:
                    idx % 2 === 0
                      ? "linear-gradient(180deg, #070914 0%, #0d1126 55%, #05070e 100%)"
                      : "linear-gradient(180deg, #090b18 0%, #121734 55%, #060811 100%)",
                }}
                initial={{ y: "100%" }}
                animate={{
                  y: transitionState.phase === "cover" ? "0%" : "-100%",
                }}
                transition={{
                  duration: 0.44,
                  delay: idx * 0.032,
                  ease: [0.76, 0, 0.24, 1],
                }}
              >
                {/* Leading neon horizon line */}
                <div
                  className="absolute inset-x-0 top-0 h-[3px]"
                  style={{
                    background:
                      "linear-gradient(90deg, #7c6cff 0%, #2be6c8 55%, #ff5d8f 100%)",
                    boxShadow: "0 0 24px rgba(43, 230, 200, 0.7)",
                  }}
                />
              </motion.div>
            ))}

            {/* Kinetic Chapter Label Flash */}
            <motion.div
              className="absolute inset-0 flex flex-col items-center justify-center gap-2"
              initial={{ opacity: 0, scale: 0.92, y: 12 }}
              animate={
                transitionState.phase === "cover"
                  ? { opacity: 1, scale: 1, y: 0 }
                  : { opacity: 0, scale: 1.06, y: -14 }
              }
              transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
            >
              <span className="font-mono text-[11px] tracking-[0.35em] text-[#2be6c8] uppercase">
                ĐỖ TIẾN ĐẠT // SCENE
              </span>
              <span className="font-display text-3xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-white drop-shadow-[0_0_30px_rgba(124,108,255,0.55)]">
                {transitionState.label}
              </span>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Floating Global Toast */}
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
