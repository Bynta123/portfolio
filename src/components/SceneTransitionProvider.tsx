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
  home: { code: "00", title: "Portfolio" },
  about: { code: "01", title: "About Me" },
  journey: { code: "02", title: "Hành Trình" },
  portfolio: { code: "03", title: "Portfolio" },
  gallery: { code: "04", title: "Khoảnh Khắc" },
  music: { code: "05", title: "Spotify & Đam Mê" },
  contact: { code: "06", title: "Liên Hệ" },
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
      duration: 1.2,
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
        code: "00",
        title: customLabel || sectionId,
      };
      const label = meta.title;

      setTransitionState({
        active: true,
        phase: "cover",
        code: meta.code,
        label,
      });
      lenisRef.current?.stop();

      // Slow, silky wave covers the viewport (~820ms) + gentle hold (~320ms)
      window.setTimeout(() => {
        const offset = sectionId === "home" ? 0 : -88;
        const top = Math.max(
          0,
          target.getBoundingClientRect().top + window.scrollY + offset
        );
        window.scrollTo({ top, behavior: "auto" });
        setActiveSection(sectionId);

        window.setTimeout(() => {
          setTransitionState({
            active: true,
            phase: "reveal",
            code: meta.code,
            label,
          });

          // Smooth curved exit lift (~920ms)
          window.setTimeout(() => {
            setTransitionState({
              active: false,
              phase: "cover",
              code: "",
              label: "",
            });
            lenisRef.current?.start();
            animatingRef.current = false;
          }, 920);
        }, 280);
      }, 840);
    },
    []
  );

  return (
    <SceneTransitionContext.Provider
      value={{ navigateToSection, showToast, activeSection, isLightZone }}
    >
      {children}

      {/* Slow, Fluid Curved Silk Wave Veil Transition (Zero Harsh Strips) */}
      <AnimatePresence>
        {transitionState.active && (
          <div
            className="fixed inset-0 z-[120] pointer-events-none overflow-hidden"
            aria-hidden="true"
          >
            {/* Soft Ambient Dimming Backdrop */}
            <motion.div
              className="absolute inset-0 bg-[#04060e]/50 backdrop-blur-[6px]"
              initial={{ opacity: 0 }}
              animate={{
                opacity: transitionState.phase === "cover" ? 1 : 0,
              }}
              transition={{ duration: 0.72, ease: [0.4, 0, 0.2, 1] }}
            />

            {/* Single Seamless Silk Curved Wave Curtain */}
            <motion.div
              className="absolute inset-0 will-change-transform"
              initial={{ y: "118vh" }}
              animate={{
                y: transitionState.phase === "cover" ? "0vh" : "-118vh",
              }}
              transition={{
                duration: transitionState.phase === "cover" ? 0.84 : 0.9,
                ease:
                  transitionState.phase === "cover"
                    ? [0.22, 1, 0.36, 1]
                    : [0.65, 0, 0.2, 1],
              }}
            >
              {/* Smooth Sculpted Top Leading Wave Crest */}
              <svg
                viewBox="0 0 1440 160"
                preserveAspectRatio="none"
                className="absolute -top-[14vh] left-0 h-[14.5vh] w-full block"
              >
                <defs>
                  <linearGradient id="silkCrestGlow" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#7c6cff" stopOpacity="0" />
                    <stop offset="28%" stopColor="#7c6cff" stopOpacity="0.8" />
                    <stop offset="50%" stopColor="#5eead4" stopOpacity="0.95" />
                    <stop offset="72%" stopColor="#f472b6" stopOpacity="0.7" />
                    <stop offset="100%" stopColor="#7c6cff" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path
                  d="M0,160 Q720,0 1440,160 L1440,160 L0,160 Z"
                  fill="#060916"
                />
                <path
                  d="M0,158 Q720,-2 1440,158"
                  fill="none"
                  stroke="url(#silkCrestGlow)"
                  strokeWidth="3"
                />
              </svg>

              {/* Main Deep Milky-Way Velvet Veil Body */}
              <div
                className="relative h-full w-full flex flex-col items-center justify-center px-6 overflow-hidden"
                style={{
                  background:
                    "radial-gradient(ellipse 900px 520px at 50% 48%, #121738 0%, #070b1c 52%, #050712 100%)",
                }}
              >
                {/* Soft Breathing Aurora Cloud */}
                <motion.div
                  initial={{ scale: 0.78, opacity: 0 }}
                  animate={
                    transitionState.phase === "cover"
                      ? { scale: 1.08, opacity: 0.85 }
                      : { scale: 1.25, opacity: 0 }
                  }
                  transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
                  className="pointer-events-none absolute h-[420px] w-[560px] rounded-full blur-[95px]"
                  style={{
                    background:
                      "radial-gradient(circle, rgba(124,108,255,0.34) 0%, rgba(43,230,200,0.2) 48%, rgba(255,93,143,0.12) 72%, transparent 100%)",
                  }}
                />

                {/* Graceful Editorial Title Blur-to-Focus Reveal */}
                <motion.div
                  initial={{ opacity: 0, y: 26, filter: "blur(10px)" }}
                  animate={
                    transitionState.phase === "cover"
                      ? { opacity: 1, y: 0, filter: "blur(0px)" }
                      : { opacity: 0, y: -24, filter: "blur(8px)" }
                  }
                  transition={{
                    duration: 0.56,
                    delay: transitionState.phase === "cover" ? 0.18 : 0,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="relative z-10 flex flex-col items-center text-center"
                >
                  <span className="font-mono text-[11px] font-medium uppercase tracking-[0.38em] text-[#5eead4]/85">
                    {transitionState.code} · ĐỖ TIẾN ĐẠT
                  </span>

                  <span
                    className="mt-3 italic font-bold text-4xl sm:text-6xl md:text-7xl tracking-tight text-milky-shimmer drop-shadow-[0_10px_35px_rgba(124,108,255,0.45)]"
                    style={{ fontFamily: "var(--font-editorial)" }}
                  >
                    {transitionState.label}
                  </span>

                  {/* Delicate Expanding Starlight Hairline */}
                  <motion.div
                    initial={{ scaleX: 0, opacity: 0 }}
                    animate={
                      transitionState.phase === "cover"
                        ? { scaleX: 1, opacity: 0.9 }
                        : { scaleX: 0.3, opacity: 0 }
                    }
                    transition={{
                      duration: 0.65,
                      delay: transitionState.phase === "cover" ? 0.22 : 0,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="mt-5 h-[1.5px] w-40 sm:w-56 origin-center rounded-full"
                    style={{
                      background:
                        "linear-gradient(90deg, transparent, #7c6cff 25%, #5eead4 55%, #f472b6 80%, transparent)",
                    }}
                  />
                </motion.div>
              </div>

              {/* Smooth Sculpted Bottom Trailing Wave Arc */}
              <svg
                viewBox="0 0 1440 160"
                preserveAspectRatio="none"
                className="absolute -bottom-[14vh] left-0 h-[14.5vh] w-full block"
              >
                <path
                  d="M0,0 L1440,0 Q720,160 0,0 Z"
                  fill="#050712"
                />
                <path
                  d="M0,2 Q720,162 1440,2"
                  fill="none"
                  stroke="url(#silkCrestGlow)"
                  strokeWidth="2.5"
                />
              </svg>
            </motion.div>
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
