"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import Lenis from "lenis";
import { AnimatePresence, motion } from "framer-motion";
import { Check } from "lucide-react";
import {
  createScope,
  createTimeline,
  stagger,
  svg,
  utils,
  type Scope,
} from "animejs";

export interface TransitionOrigin {
  x: number;
  y: number;
}

interface SceneTransitionContextValue {
  navigateToSection: (
    sectionId: string,
    label?: string,
    origin?: TransitionOrigin
  ) => void;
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

// Constellation grid inspired by juliangarnier/anime advanced-grid-staggering
const GRID_COLS = 13;
const GRID_ROWS = 7;
const SCRAMBLE_GLYPHS = "0123456789ABCDEF·—•✧";

interface ActiveTransition {
  runId: number;
  sectionId: string;
  code: string;
  label: string;
  vw: number;
  vh: number;
  originX: number;
  originY: number;
  coverMaxRadius: number;
  revealMaxRadius: number;
  originGridIndex: number;
}

/**
 * Anime.js v5 Cosmic Aperture & Celestial Line-Drawing Scene Overlay
 * Techniques directly derived from juliangarnier/anime v5.1.0:
 *  - createScope({ root }) for safe React lifecycle & automatic revert
 *  - createTimeline({ defaults, onComplete }) with .label() & .call() sync
 *  - 2D radial grid stagger({ grid: [13, 7], from, axis }) from clicked tab
 *  - svg.createDrawable(...) symmetric draw-in ('0.5 0.5' -> '0 1') & erase ('1 1')
 *  - Center-out character stagger + optical unblur + monospace glyph scramble
 */
function AnimeSceneOverlay({
  transition,
  onScrollJump,
  onComplete,
}: {
  transition: ActiveTransition;
  onScrollJump: (sectionId: string) => void;
  onComplete: () => void;
}) {
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const scopeRef = useRef<Scope | null>(null);

  const onScrollJumpRef = useRef(onScrollJump);
  const onCompleteRef = useRef(onComplete);
  onScrollJumpRef.current = onScrollJump;
  onCompleteRef.current = onComplete;

  const eyebrowText = `${transition.code} · ĐỖ TIẾN ĐẠT`;
  const titleChars = useMemo(
    () => Array.from(transition.label.normalize("NFC")),
    [transition.label]
  );

  // Precompute 13x7 constellation star coordinates across viewport
  const gridStars = useMemo(() => {
    const padX = transition.vw * 0.055;
    const padY = transition.vh * 0.085;
    const spanX = Math.max(1, transition.vw - padX * 2);
    const spanY = Math.max(1, transition.vh - padY * 2);

    const points: Array<{
      id: number;
      cx: number;
      cy: number;
      fill: string;
      centerClearance: number;
    }> = [];

    const palette = ["#e2e8f0", "#c4b5fd", "#5eead4", "#f9a8d4", "#ffffff"];
    const midX = transition.vw / 2;
    const midY = transition.vh / 2;
    const clearRx = Math.min(265, transition.vw * 0.25);
    const clearRy = Math.min(135, transition.vh * 0.19);

    for (let row = 0; row < GRID_ROWS; row++) {
      for (let col = 0; col < GRID_COLS; col++) {
        const idx = row * GRID_COLS + col;
        const cx = padX + (col / (GRID_COLS - 1)) * spanX;
        const cy = padY + (row / (GRID_ROWS - 1)) * spanY;
        const fill = palette[(row * 5 + col * 3) % palette.length];
        // Smooth elliptical sanctuary around center typography so stars never overlap letters
        const normDist = Math.hypot((cx - midX) / clearRx, (cy - midY) / clearRy);
        const centerClearance =
          normDist < 0.92
            ? 0
            : normDist < 1.35
              ? (normDist - 0.92) / 0.43
              : 1;
        points.push({ id: idx, cx, cy, fill, centerClearance });
      }
    }
    return points;
  }, [transition.vw, transition.vh]);

  useEffect(() => {
    const rootEl = overlayRef.current;
    if (!rootEl) return;

    const scope = createScope({ root: rootEl }).add(() => {
      const orbitPaths = rootEl.querySelectorAll<SVGGeometryElement>(
        ".anime-orbit-drawable"
      );
      const dividerPath = rootEl.querySelector<SVGGeometryElement>(
        ".anime-divider-drawable"
      );
      const titleBlurWrap = rootEl.querySelector<HTMLElement>(
        ".anime-title-blur-wrap"
      );
      const eyebrowEl = rootEl.querySelector<HTMLElement>(
        ".anime-eyebrow-text"
      );

      const orbitDrawables = svg.createDrawable(orbitPaths, 0.5, 0.5);
      const dividerDrawable = dividerPath
        ? svg.createDrawable(dividerPath, 0.5, 0.5)
        : [];

      const blurProxy = { amount: 11 };
      const applyBlur = () => {
        if (!titleBlurWrap) return;
        titleBlurWrap.style.filter =
          blurProxy.amount > 0.08
            ? `blur(${blurProxy.amount.toFixed(2)}px)`
            : "none";
      };
      applyBlur();

      const targetEyebrowChars = Array.from(eyebrowText.normalize("NFC"));
      const scrambleProxy = { progress: 0 };
      const applyScramble = () => {
        if (!eyebrowEl) return;
        const p = scrambleProxy.progress;
        const revealedCount = utils.round(p * targetEyebrowChars.length, 0);
        const out = targetEyebrowChars
          .map((ch, idx) => {
            if (ch === " " || ch === "·") return ch;
            if (idx < revealedCount) return ch;
            const seed = utils.round(
              (p * 37 + idx * 7) % SCRAMBLE_GLYPHS.length,
              0
            );
            return SCRAMBLE_GLYPHS[
              Math.abs(seed) % SCRAMBLE_GLYPHS.length
            ];
          })
          .join("");
        eyebrowEl.textContent = out;
      };
      applyScramble();

      const tl = createTimeline({
        defaults: {
          ease: "inOutQuart",
        },
        onComplete: () => {
          onCompleteRef.current();
        },
      });

      tl.label("ENTER", 0)
        // 1. Soft ambient dimming veil behind the expanding portal
        .add(
          ".anime-ambient-veil",
          {
            opacity: [0, 1],
            duration: 500,
            ease: "outQuad",
          },
          "ENTER"
        )
        // 2. Cosmic iris expands organically from the clicked header button
        .add(
          ".anime-cover-mask",
          {
            r: [0, transition.coverMaxRadius],
            duration: 940,
            ease: "inOutQuint",
          },
          "ENTER"
        )
        // 3. Glowing starlight wavefront locked to the exact expanding portal edge
        .add(
          ".anime-cover-halo",
          {
            r: [0, transition.coverMaxRadius],
            opacity: [
              { to: 0.95, duration: 220, ease: "outSine" },
              { to: 0.65, duration: 480, ease: "inOutQuad" },
              { to: 0, duration: 240, ease: "inQuad" },
            ],
            strokeWidth: [3.2, 1.5, 0.4],
            duration: 940,
            ease: "inOutQuint",
          },
          "ENTER"
        )
        // 4. Deep Milky-Way nebula clouds breathe inside the masked portal
        .add(
          ".anime-nebula-glow",
          {
            opacity: [0, 0.9],
            duration: 840,
            ease: "outQuart",
          },
          "ENTER+=150"
        )
        // 5. Iconic Anime.js 2D Grid Stagger radiating from clicked tab cell
        .add(
          ".anime-grid-star",
          {
            r: [
              { to: 2.6, duration: 360, ease: "outSine" },
              { to: 1.2, duration: 500, ease: "inOutQuad" },
            ],
            opacity: [
              { to: 0.9, duration: 320, ease: "outSine" },
              { to: 0.28, duration: 520, ease: "inOutQuad" },
            ],
            translateX: [
              {
                to: stagger(10, {
                  grid: [GRID_COLS, GRID_ROWS],
                  from: transition.originGridIndex,
                  axis: "x",
                }),
                duration: 420,
                ease: "outSine",
              },
              { to: 0, duration: 540, ease: "inOutSine" },
            ],
            translateY: [
              {
                to: stagger(10, {
                  grid: [GRID_COLS, GRID_ROWS],
                  from: transition.originGridIndex,
                  axis: "y",
                }),
                duration: 420,
                ease: "outSine",
              },
              { to: 0, duration: 540, ease: "inOutSine" },
            ],
            delay: stagger(26, {
              grid: [GRID_COLS, GRID_ROWS],
              from: transition.originGridIndex,
            }),
          },
          "ENTER+=140"
        )
        // 6. Celestial orbital astrolabe fades in & glides smoothly
        .add(
          ".anime-orbit-stage",
          {
            opacity: [0, 1],
            scale: [0.9, 1],
            rotate: [-24, 6],
            duration: 1320,
            ease: "outCubic",
          },
          "ENTER+=150"
        )
        // 7. Anime.js svg.createDrawable symmetrical stroke drawing
        .add(
          orbitDrawables,
          {
            draw: ["0.5 0.5", "0 1"],
            duration: 820,
            delay: stagger(55),
            ease: "outQuart",
          },
          "ENTER+=170"
        )
        // 8. Monospace eyebrow fade-in + Anime.js glyph scramble resolve
        .add(
          ".anime-eyebrow-wrap",
          {
            opacity: [0, 1],
            y: [12, 0],
            duration: 460,
            ease: "outCubic",
          },
          "ENTER+=270"
        )
        .add(
          scrambleProxy,
          {
            progress: [0, 1],
            duration: 560,
            ease: "outCubic",
            onUpdate: applyScramble,
          },
          "ENTER+=270"
        )
        // 9. Optical blur-to-focus + center-out character stagger (animejs-v4-logo-animation)
        .add(
          blurProxy,
          {
            amount: [11, 0],
            duration: 620,
            ease: "outQuart",
            onUpdate: applyBlur,
          },
          "ENTER+=310"
        )
        .add(
          ".anime-title-char",
          {
            opacity: [0, 1],
            y: [26, 0],
            scale: [0.85, 1],
            duration: 700,
            delay: stagger(38, { from: "center" }),
            ease: "outExpo",
          },
          "ENTER+=310"
        )
        // 10. Signature starlight hairline drawn from center outward
        .add(
          dividerDrawable,
          {
            draw: ["0.5 0.5", "0 1"],
            duration: 720,
            ease: "inOutQuint",
          },
          "ENTER+=360"
        )
        // 11. SWITCH: synced scroll jump at 100% opaque coverage (zero flicker)
        .label("SWITCH", 960)
        .call(() => {
          onScrollJumpRef.current(transition.sectionId);
        }, "SWITCH")
        // 12. EXIT after a calm 300ms breathing hold
        .label("EXIT", 1260)
        .add(
          ".anime-title-char",
          {
            opacity: 0,
            y: -20,
            scale: 0.94,
            duration: 440,
            delay: stagger(22, { from: "center" }),
            ease: "inOutCubic",
          },
          "EXIT"
        )
        .add(
          blurProxy,
          {
            amount: 7,
            duration: 420,
            ease: "inOutQuad",
            onUpdate: applyBlur,
          },
          "EXIT"
        )
        .add(
          ".anime-eyebrow-wrap",
          {
            opacity: 0,
            y: -12,
            duration: 340,
            ease: "inOutQuad",
          },
          "EXIT"
        )
        .add(
          dividerDrawable,
          {
            draw: "1 1",
            duration: 440,
            ease: "inOutQuart",
          },
          "EXIT+=40"
        )
        .add(
          orbitDrawables,
          {
            draw: "1 1",
            duration: 600,
            delay: stagger(42, { from: "last" }),
            ease: "inOutQuart",
          },
          "EXIT+=40"
        )
        .add(
          ".anime-orbit-stage",
          {
            scale: 1.12,
            rotate: 18,
            opacity: 0,
            duration: 640,
            ease: "inOutCubic",
          },
          "EXIT+=80"
        )
        .add(
          ".anime-grid-star",
          {
            r: 0,
            opacity: 0,
            duration: 480,
            delay: stagger(14, {
              grid: [GRID_COLS, GRID_ROWS],
              from: "center",
            }),
            ease: "inOutQuad",
          },
          "EXIT+=40"
        )
        // Clear ambient backdrop early so the revealed section shines crisply through the iris
        .add(
          ".anime-ambient-veil",
          {
            opacity: 0,
            duration: 380,
            ease: "outQuad",
          },
          "EXIT+=110"
        )
        // 13. Center-out luminous iris portal punches open smoothly to reveal the target section
        .add(
          ".anime-reveal-mask",
          {
            r: [0, transition.revealMaxRadius],
            duration: 860,
            ease: "inOutQuint",
          },
          "EXIT+=140"
        )
        .add(
          ".anime-reveal-halo",
          {
            r: [0, transition.revealMaxRadius],
            opacity: [
              { to: 0.92, duration: 200, ease: "outSine" },
              { to: 0.58, duration: 420, ease: "inOutQuad" },
              { to: 0, duration: 240, ease: "inQuad" },
            ],
            strokeWidth: [1.2, 2.6, 0.35],
            duration: 860,
            ease: "inOutQuint",
          },
          "EXIT+=140"
        );
    });

    scopeRef.current = scope;

    return () => {
      scope.revert();
      scopeRef.current = null;
    };
  }, [eyebrowText, transition]);

  const cx = transition.vw / 2;
  const cy = transition.vh / 2;

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-[120] pointer-events-none overflow-hidden select-none"
      aria-hidden="true"
    >
      {/* Subtle Ambient Dimming Veil */}
      <div className="anime-ambient-veil absolute inset-0 bg-[#04060e]/45 backdrop-blur-[5px] opacity-0" />

      {/* Fullscreen Masked Cosmic Portal + 13x7 Anime.js Constellation Grid */}
      <svg
        width={transition.vw}
        height={transition.vh}
        viewBox={`0 0 ${transition.vw} ${transition.vh}`}
        className="absolute inset-0 h-full w-full block"
      >
        <defs>
          <radialGradient id="animeCosmosBg" cx="50%" cy="46%" r="74%">
            <stop offset="0%" stopColor="#141b44" />
            <stop offset="46%" stopColor="#080c21" />
            <stop offset="100%" stopColor="#040611" />
          </radialGradient>

          <radialGradient id="animeNebulaA" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#7c6cff" stopOpacity="0.34" />
            <stop offset="50%" stopColor="#2be6c8" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#050712" stopOpacity="0" />
          </radialGradient>

          <radialGradient id="animeNebulaB" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#f472b6" stopOpacity="0.22" />
            <stop offset="55%" stopColor="#7c6cff" stopOpacity="0.1" />
            <stop offset="100%" stopColor="#050712" stopOpacity="0" />
          </radialGradient>

          <linearGradient id="animeHaloGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#7c6cff" />
            <stop offset="50%" stopColor="#5eead4" />
            <stop offset="100%" stopColor="#f472b6" />
          </linearGradient>

          <mask id="animePortalMask" maskUnits="userSpaceOnUse">
            <rect
              x="0"
              y="0"
              width={transition.vw}
              height={transition.vh}
              fill="black"
            />
            <circle
              className="anime-cover-mask"
              cx={transition.originX}
              cy={transition.originY}
              r="0"
              fill="white"
            />
            <circle
              className="anime-reveal-mask"
              cx={cx}
              cy={cy}
              r="0"
              fill="black"
            />
          </mask>
        </defs>

        {/* Masked Milky-Way Space + Ambient Nebulae + Staggered Constellation Grid */}
        <g mask="url(#animePortalMask)">
          <rect
            x="0"
            y="0"
            width={transition.vw}
            height={transition.vh}
            fill="url(#animeCosmosBg)"
          />
          <ellipse
            className="anime-nebula-glow"
            cx={cx - transition.vw * 0.08}
            cy={cy - transition.vh * 0.05}
            rx={Math.max(260, transition.vw * 0.34)}
            ry={Math.max(200, transition.vh * 0.32)}
            fill="url(#animeNebulaA)"
            opacity="0"
          />
          <ellipse
            className="anime-nebula-glow"
            cx={cx + transition.vw * 0.14}
            cy={cy + transition.vh * 0.1}
            rx={Math.max(220, transition.vw * 0.28)}
            ry={Math.max(180, transition.vh * 0.26)}
            fill="url(#animeNebulaB)"
            opacity="0"
          />

          {/* 13x7 Starlight Grid Staggered Radially from Clicked Header Tab */}
          <g>
            {gridStars.map((star) => (
              <g key={star.id} opacity={star.centerClearance}>
                <circle
                  className="anime-grid-star"
                  cx={star.cx}
                  cy={star.cy}
                  r="0"
                  fill={star.fill}
                  opacity="0"
                />
              </g>
            ))}
          </g>
        </g>

        {/* Luminous Leading Wavefront Rings */}
        <circle
          className="anime-cover-halo"
          cx={transition.originX}
          cy={transition.originY}
          r="0"
          fill="none"
          stroke="url(#animeHaloGrad)"
          strokeWidth="3"
          opacity="0"
        />
        <circle
          className="anime-reveal-halo"
          cx={cx}
          cy={cy}
          r="0"
          fill="none"
          stroke="url(#animeHaloGrad)"
          strokeWidth="2"
          opacity="0"
        />
      </svg>

      {/* Centered Celestial Astrolabe & Editorial Typography Stage */}
      <div className="absolute inset-0 flex items-center justify-center px-6">
        {/* Fine-line Celestial Orbital Geometry (svg.createDrawable) */}
        <div className="anime-orbit-stage pointer-events-none absolute flex items-center justify-center opacity-0">
          <svg
            viewBox="-260 -260 520 520"
            className="h-[340px] w-[340px] sm:h-[490px] sm:w-[490px] overflow-visible"
            fill="none"
          >
            <defs>
              <linearGradient
                id="animeOrbitStrokeA"
                x1="0%"
                y1="0%"
                x2="100%"
                y2="100%"
              >
                <stop offset="0%" stopColor="#7c6cff" stopOpacity="0.85" />
                <stop offset="50%" stopColor="#5eead4" stopOpacity="0.95" />
                <stop offset="100%" stopColor="#f472b6" stopOpacity="0.7" />
              </linearGradient>
              <linearGradient
                id="animeOrbitStrokeB"
                x1="100%"
                y1="0%"
                x2="0%"
                y2="100%"
              >
                <stop offset="0%" stopColor="#5eead4" stopOpacity="0.6" />
                <stop offset="50%" stopColor="#c4b5fd" stopOpacity="0.35" />
                <stop offset="100%" stopColor="#7c6cff" stopOpacity="0.65" />
              </linearGradient>
            </defs>

            {/* Primary Outer Orbital Circle */}
            <circle
              className="anime-orbit-drawable"
              cx="0"
              cy="0"
              r="214"
              stroke="url(#animeOrbitStrokeA)"
              strokeWidth="1.25"
              strokeLinecap="round"
            />
            {/* Secondary Inner Fine Orbit */}
            <circle
              className="anime-orbit-drawable"
              cx="0"
              cy="0"
              r="164"
              stroke="url(#animeOrbitStrokeB)"
              strokeWidth="1"
              strokeLinecap="round"
            />
            {/* Tilted Cosmic Ellipse A */}
            <ellipse
              className="anime-orbit-drawable"
              cx="0"
              cy="0"
              rx="236"
              ry="118"
              transform="rotate(-22)"
              stroke="url(#animeOrbitStrokeB)"
              strokeWidth="0.9"
              strokeLinecap="round"
            />
            {/* Tilted Cosmic Ellipse B */}
            <ellipse
              className="anime-orbit-drawable"
              cx="0"
              cy="0"
              rx="236"
              ry="118"
              transform="rotate(22)"
              stroke="url(#animeOrbitStrokeB)"
              strokeWidth="0.75"
              strokeLinecap="round"
            />
            {/* Four Cardinal Astrolabe Hairline Ticks */}
            <line
              className="anime-orbit-drawable"
              x1="0"
              y1="-238"
              x2="0"
              y2="-202"
              stroke="#5eead4"
              strokeWidth="1.25"
              strokeLinecap="round"
            />
            <line
              className="anime-orbit-drawable"
              x1="0"
              y1="202"
              x2="0"
              y2="238"
              stroke="#5eead4"
              strokeWidth="1.25"
              strokeLinecap="round"
            />
            <line
              className="anime-orbit-drawable"
              x1="-238"
              y1="0"
              x2="-202"
              y2="0"
              stroke="#c4b5fd"
              strokeWidth="1.15"
              strokeLinecap="round"
            />
            <line
              className="anime-orbit-drawable"
              x1="202"
              y1="0"
              x2="238"
              y2="0"
              stroke="#c4b5fd"
              strokeWidth="1.15"
              strokeLinecap="round"
            />
          </svg>
        </div>

        {/* Center Editorial Title Lockup */}
        <div className="relative z-10 flex flex-col items-center text-center">
          <div className="anime-eyebrow-wrap opacity-0">
            <span className="anime-eyebrow-text font-mono text-[11px] sm:text-xs font-medium uppercase tracking-[0.38em] text-[#5eead4]/90">
              {eyebrowText}
            </span>
          </div>

          <div className="anime-title-blur-wrap mt-3 will-change-[filter]">
            <span
              className="inline-flex flex-wrap items-center justify-center font-black text-4xl sm:text-6xl md:text-7xl tracking-tight text-white drop-shadow-[0_12px_36px_rgba(255,255,255,0.28)]"
              style={{ fontFamily: "var(--font-swash-mixed)" }}
            >
              {titleChars.map((ch, idx) => (
                <span
                  key={`${transition.runId}-${idx}`}
                  className="anime-title-char inline-block opacity-0 will-change-transform"
                >
                  {ch === " " ? "\u00A0" : ch}
                </span>
              ))}
            </span>
          </div>

          {/* Signature Starlight Hairline Drawn from Center via svg.createDrawable */}
          <svg
            viewBox="0 0 260 8"
            className="mt-5 h-2 w-44 sm:w-64 overflow-visible"
            fill="none"
          >
            <defs>
              <linearGradient
                id="animeDividerGrad"
                x1="0%"
                y1="0%"
                x2="100%"
                y2="0%"
              >
                <stop offset="0%" stopColor="#7c6cff" stopOpacity="0" />
                <stop offset="25%" stopColor="#7c6cff" stopOpacity="0.9" />
                <stop offset="50%" stopColor="#5eead4" stopOpacity="1" />
                <stop offset="75%" stopColor="#f472b6" stopOpacity="0.85" />
                <stop offset="100%" stopColor="#7c6cff" stopOpacity="0" />
              </linearGradient>
            </defs>
            <line
              className="anime-divider-drawable"
              x1="4"
              y1="4"
              x2="256"
              y2="4"
              stroke="url(#animeDividerGrad)"
              strokeWidth="1.75"
              strokeLinecap="round"
            />
          </svg>
        </div>
      </div>
    </div>
  );
}

export function SceneTransitionProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const lenisRef = useRef<Lenis | null>(null);
  const [activeSection, setActiveSection] = useState("home");
  const [isLightZone, setIsLightZone] = useState(false);

  const [activeTransition, setActiveTransition] =
    useState<ActiveTransition | null>(null);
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

  const performScrollJump = useCallback((sectionId: string) => {
    const target = document.getElementById(sectionId);
    if (!target) return;
    const offset = sectionId === "home" ? 0 : -88;
    const top = Math.max(
      0,
      target.getBoundingClientRect().top + window.scrollY + offset
    );
    window.scrollTo({ top, behavior: "auto" });
    setActiveSection(sectionId);
  }, []);

  const handleTransitionComplete = useCallback(() => {
    setActiveTransition(null);
    lenisRef.current?.start();
    animatingRef.current = false;
  }, []);

  const navigateToSection = useCallback(
    (sectionId: string, customLabel?: string, origin?: TransitionOrigin) => {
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

      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const originX = origin ? origin.x : vw / 2;
      const originY = origin ? origin.y : 48;

      const maxDx = Math.max(originX, vw - originX);
      const maxDy = Math.max(originY, vh - originY);
      const coverMaxRadius = Math.ceil(Math.hypot(maxDx, maxDy) + 64);
      const revealMaxRadius = Math.ceil(Math.hypot(vw / 2, vh / 2) + 64);

      const col = Math.min(
        GRID_COLS - 1,
        Math.max(0, Math.round((originX / Math.max(1, vw)) * (GRID_COLS - 1)))
      );
      const row = Math.min(
        GRID_ROWS - 1,
        Math.max(0, Math.round((originY / Math.max(1, vh)) * (GRID_ROWS - 1)))
      );
      const originGridIndex = row * GRID_COLS + col;

      lenisRef.current?.stop();

      setActiveTransition({
        runId: Date.now(),
        sectionId,
        code: meta.code,
        label: meta.title,
        vw,
        vh,
        originX,
        originY,
        coverMaxRadius,
        revealMaxRadius,
        originGridIndex,
      });
    },
    []
  );

  // Safety guarantee: ensure Lenis never stays locked if provider unmounts mid-transition
  useEffect(() => {
    return () => {
      lenisRef.current?.start();
      animatingRef.current = false;
    };
  }, []);

  return (
    <SceneTransitionContext.Provider
      value={{ navigateToSection, showToast, activeSection, isLightZone }}
    >
      {children}

      {activeTransition && (
        <AnimeSceneOverlay
          key={activeTransition.runId}
          transition={activeTransition}
          onScrollJump={performScrollJump}
          onComplete={handleTransitionComplete}
        />
      )}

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
