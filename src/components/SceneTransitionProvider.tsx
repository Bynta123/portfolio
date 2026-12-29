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

// Procedural Doctor Strange Eldritch Sacred Geometry helpers
function regularPolygonPoints(
  sides: number,
  radius: number,
  rotationDeg = 0
): string {
  const pts: string[] = [];
  for (let i = 0; i < sides; i++) {
    const rad = ((rotationDeg + (i * 360) / sides) * Math.PI) / 180;
    pts.push(
      `${(Math.cos(rad) * radius).toFixed(2)},${(Math.sin(rad) * radius).toFixed(2)}`
    );
  }
  return pts.join(" ");
}

function arcSegmentPath(
  radius: number,
  startDeg: number,
  endDeg: number
): string {
  const s = (startDeg * Math.PI) / 180;
  const e = (endDeg * Math.PI) / 180;
  const x1 = Math.cos(s) * radius;
  const y1 = Math.sin(s) * radius;
  const x2 = Math.cos(e) * radius;
  const y2 = Math.sin(e) * radius;
  const largeArc = endDeg - startDeg > 180 ? 1 : 0;
  return `M ${x1.toFixed(2)} ${y1.toFixed(2)} A ${radius} ${radius} 0 ${largeArc} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`;
}

// 6 crisp geometric Eldritch rune motifs arranged cleanly around the outer band
const ELDRITCH_RUNE_PATHS = [
  "M 0,-8 L 0,8 M -4.5,-3.5 L 0,-8 L 4.5,-3.5 M -3.5,3 L 3.5,3",
  "M 0,-7.5 L 5,0 L 0,7.5 L -5,0 Z M 0,-3 L 0,3",
  "M -4.5,-5.5 L 0,-1 L 4.5,-5.5 M -4.5,1 L 0,5.5 L 4.5,1 M 0,-8 L 0,8",
  "M -4.5,-6 L 4.5,6 M 4.5,-6 L -4.5,6 M -4.5,-6 L 4.5,-6 M -4.5,6 L 4.5,6",
  "M 0,-8 L 0,8 M -5,0 L 5,0 M -3.5,-4.5 L 3.5,-4.5 M -3.5,4.5 L 3.5,4.5",
  "M -4,-6.5 L 4,0 L -4,6.5 M 1,-7.5 L 1,7.5 M -4,0 L 4,0",
];

// Precomputed static sacred geometry constants (deterministic, zero runtime overhead)
const OCTAGRAM_SQ_A_OUTER = regularPolygonPoints(4, 206, 45);
const OCTAGRAM_SQ_B_OUTER = regularPolygonPoints(4, 206, 0);
const OCTAGRAM_SQ_A_INNER = regularPolygonPoints(4, 195, 45);
const OCTAGRAM_SQ_B_INNER = regularPolygonPoints(4, 195, 0);
const HEXAGRAM_TRI_A = regularPolygonPoints(3, 144, -90);
const HEXAGRAM_TRI_B = regularPolygonPoints(3, 144, 90);

const OCTAGRAM_VERTICES = Array.from({ length: 8 }, (_, i) => {
  const deg = i * 45;
  const rad = (deg * Math.PI) / 180;
  return {
    id: i,
    deg,
    x: Number((Math.cos(rad) * 206).toFixed(2)),
    y: Number((Math.sin(rad) * 206).toFixed(2)),
  };
});

const OUTER_RUNES = Array.from({ length: 36 }, (_, i) => ({
  id: i,
  deg: i * 10,
  d: ELDRITCH_RUNE_PATHS[i % ELDRITCH_RUNE_PATHS.length],
}));

const OUTER_SPOKES = Array.from({ length: 12 }, (_, i) => {
  const deg = i * 30 + 15;
  const rad = (deg * Math.PI) / 180;
  return {
    id: i,
    x1: Number((Math.cos(rad) * 208).toFixed(2)),
    y1: Number((Math.sin(rad) * 208).toFixed(2)),
    x2: Number((Math.cos(rad) * 236).toFixed(2)),
    y2: Number((Math.sin(rad) * 236).toFixed(2)),
    dotX: Number((Math.cos(rad) * 246).toFixed(2)),
    dotY: Number((Math.sin(rad) * 246).toFixed(2)),
  };
});

const MID_ARC_SEGMENTS = Array.from({ length: 12 }, (_, i) => ({
  id: i,
  d: arcSegmentPath(149, i * 30 + 4, i * 30 + 26),
}));

const MID_TICKS = Array.from({ length: 24 }, (_, i) => {
  const rad = ((i * 15) * Math.PI) / 180;
  const inner = i % 2 === 0 ? 136 : 140;
  return {
    id: i,
    x1: Number((Math.cos(rad) * inner).toFixed(2)),
    y1: Number((Math.sin(rad) * inner).toFixed(2)),
    x2: Number((Math.cos(rad) * 156).toFixed(2)),
    y2: Number((Math.sin(rad) * 156).toFixed(2)),
  };
});

const ELDRITCH_SPARKS = Array.from({ length: 28 }, (_, i) => {
  const deg = i * (360 / 28) + ((i * 7) % 11) - 5;
  const rad = (deg * Math.PI) / 180;
  const baseR = 196 + ((i * 19) % 58);
  const drift = 16 + ((i * 13) % 24);
  return {
    id: i,
    cx: Number((Math.cos(rad) * baseR).toFixed(2)),
    cy: Number((Math.sin(rad) * baseR).toFixed(2)),
    dx: Number((Math.cos(rad) * drift).toFixed(2)),
    dy: Number((Math.sin(rad) * drift).toFixed(2)),
    maxR: Number((1.4 + ((i * 5) % 4) * 0.45).toFixed(2)),
    fill: i % 3 === 0 ? "#fef3c7" : i % 3 === 1 ? "#fbbf24" : "#fb923c",
  };
});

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
 * Anime.js v5 Doctor Strange Eldritch Mandala & Sling-Ring Portal Transition
 * Techniques derived from juliangarnier/anime v5.1.0:
 *  - createScope({ root }) for safe React lifecycle & automatic revert
 *  - createTimeline({ defaults, onComplete }) with .label() & .call() sync
 *  - Multi-layer counter-rotating Eldritch Tao Mandala via svg.createDrawable
 *  - Sequential perimeter arcane rune ignition + radial ember spark burst
 *  - 2D radial grid stagger({ grid: [13, 7], from, axis }) from clicked tab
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

  // Precompute 13x7 cosmic starlight grid with wide circular sanctuary around the Mandala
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

    const palette = ["#fef3c7", "#fde68a", "#c4b5fd", "#e2e8f0", "#fb923c"];
    const midX = transition.vw / 2;
    const midY = transition.vh / 2;
    const mandalaRadius = Math.min(285, Math.min(transition.vw, transition.vh) * 0.36);

    for (let row = 0; row < GRID_ROWS; row++) {
      for (let col = 0; col < GRID_COLS; col++) {
        const idx = row * GRID_COLS + col;
        const cx = padX + (col / (GRID_COLS - 1)) * spanX;
        const cy = padY + (row / (GRID_ROWS - 1)) * spanY;
        const fill = palette[(row * 5 + col * 3) % palette.length];
        const dist = Math.hypot(cx - midX, cy - midY);
        const centerClearance =
          dist < mandalaRadius * 0.9
            ? 0
            : dist < mandalaRadius * 1.28
              ? (dist - mandalaRadius * 0.9) / (mandalaRadius * 0.38)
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
      const mandalaPaths = rootEl.querySelectorAll<SVGGeometryElement>(
        ".eldritch-drawable"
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

      const mandalaDrawables = svg.createDrawable(mandalaPaths, 0.5, 0.5);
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
            return SCRAMBLE_GLYPHS[Math.abs(seed) % SCRAMBLE_GLYPHS.length];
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
        // 1. Soft atmospheric dimming veil behind the expanding Sling-Ring portal
        .add(
          ".anime-ambient-veil",
          {
            opacity: [0, 1],
            duration: 480,
            ease: "outQuad",
          },
          "ENTER"
        )
        // 2. Cosmic Sling-Ring portal expands smoothly from the clicked header button
        .add(
          ".anime-cover-mask",
          {
            r: [0, transition.coverMaxRadius],
            duration: 940,
            ease: "inOutQuint",
          },
          "ENTER"
        )
        // 3. Fiery golden Eldritch rim hugging the exact expanding portal edge
        .add(
          ".anime-cover-halo",
          {
            r: [0, transition.coverMaxRadius],
            opacity: [
              { to: 1, duration: 200, ease: "outSine" },
              { to: 0.72, duration: 500, ease: "inOutQuad" },
              { to: 0, duration: 240, ease: "inQuad" },
            ],
            strokeWidth: [4, 1.8, 0.45],
            duration: 940,
            ease: "inOutQuint",
          },
          "ENTER"
        )
        // 4. Warm golden sanctum core & cosmic nebula glow
        .add(
          ".anime-nebula-glow",
          {
            opacity: [0, 0.92],
            duration: 840,
            ease: "outQuart",
          },
          "ENTER+=140"
        )
        // 5. Iconic Anime.js 2D Constellation Grid Stagger radiating from clicked tab
        .add(
          ".anime-grid-star",
          {
            r: [
              { to: 2.5, duration: 350, ease: "outSine" },
              { to: 1.15, duration: 500, ease: "inOutQuad" },
            ],
            opacity: [
              { to: 0.88, duration: 310, ease: "outSine" },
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
            delay: stagger(25, {
              grid: [GRID_COLS, GRID_ROWS],
              from: transition.originGridIndex,
            }),
          },
          "ENTER+=130"
        )
        // 6. Doctor Strange Tao Mandala Master Stage Conjure (scale + opacity)
        .add(
          ".eldritch-mandala-stage",
          {
            opacity: [0, 1],
            scale: [0.76, 1],
            duration: 820,
            ease: "outExpo",
          },
          "ENTER+=120"
        )
        // 7. Multi-Layer Counter-Rotating Sacred Geometry Rings
        .add(
          ".eldritch-layer-outer",
          {
            rotate: [-34, 14],
            duration: 1420,
            ease: "outCubic",
          },
          "ENTER+=120"
        )
        .add(
          ".eldritch-layer-octagram",
          {
            rotate: [28, -12],
            duration: 1420,
            ease: "outCubic",
          },
          "ENTER+=120"
        )
        .add(
          ".eldritch-layer-mid",
          {
            rotate: [-24, 18],
            duration: 1420,
            ease: "outCubic",
          },
          "ENTER+=120"
        )
        .add(
          ".eldritch-layer-core",
          {
            rotate: [18, -16],
            duration: 1420,
            ease: "outCubic",
          },
          "ENTER+=120"
        )
        // 8. Anime.js svg.createDrawable symmetrical stroke conjuring across all sacred polygons & rings
        .add(
          mandalaDrawables,
          {
            draw: ["0.5 0.5", "0 1"],
            duration: 780,
            delay: stagger(26),
            ease: "outQuart",
          },
          "ENTER+=140"
        )
        // 9. Sequential perimeter arcane rune ignition (36 runes lighting up clockwise!)
        .add(
          ".eldritch-rune",
          {
            opacity: [0, 0.92],
            scale: [0.55, 1],
            duration: 380,
            delay: stagger(13, { from: "first" }),
            ease: "outBack",
          },
          "ENTER+=220"
        )
        // 10. Golden Sling-Ring ember sparks showering outward around the mandala rim
        .add(
          ".eldritch-spark",
          {
            opacity: [
              { to: 0.95, duration: 280, ease: "outSine" },
              { to: 0.4, duration: 640, ease: "inOutQuad" },
            ],
            r: [
              {
                to: (_el, idx) =>
                  ELDRITCH_SPARKS[(idx ?? 0) % ELDRITCH_SPARKS.length].maxR,
                duration: 320,
                ease: "outSine",
              },
              { to: 0.85, duration: 600, ease: "inOutQuad" },
            ],
            translateX: (_el, idx) =>
              ELDRITCH_SPARKS[(idx ?? 0) % ELDRITCH_SPARKS.length].dx,
            translateY: (_el, idx) =>
              ELDRITCH_SPARKS[(idx ?? 0) % ELDRITCH_SPARKS.length].dy,
            duration: 920,
            delay: stagger(18, { from: "center" }),
            ease: "outQuart",
          },
          "ENTER+=240"
        )
        // 11. Monospace eyebrow fade-in + Anime.js glyph scramble resolve
        .add(
          ".anime-eyebrow-wrap",
          {
            opacity: [0, 1],
            y: [10, 0],
            duration: 460,
            ease: "outCubic",
          },
          "ENTER+=260"
        )
        .add(
          scrambleProxy,
          {
            progress: [0, 1],
            duration: 540,
            ease: "outCubic",
            onUpdate: applyScramble,
          },
          "ENTER+=260"
        )
        // 12. Optical blur-to-focus + center-out character stagger (animejs-v4-logo-animation)
        .add(
          blurProxy,
          {
            amount: [11, 0],
            duration: 600,
            ease: "outQuart",
            onUpdate: applyBlur,
          },
          "ENTER+=300"
        )
        .add(
          ".anime-title-char",
          {
            opacity: [0, 1],
            y: [24, 0],
            scale: [0.86, 1],
            duration: 680,
            delay: stagger(36, { from: "center" }),
            ease: "outExpo",
          },
          "ENTER+=300"
        )
        // 13. Signature golden filigree hairline drawn from center outward
        .add(
          dividerDrawable,
          {
            draw: ["0.5 0.5", "0 1"],
            duration: 700,
            ease: "outQuart",
          },
          "ENTER+=340"
        )
        // 14. SWITCH: synced scroll jump at 100% opaque coverage (zero flicker)
        .label("SWITCH", 960)
        .call(() => {
          onScrollJumpRef.current(transition.sectionId);
        }, "SWITCH")
        // 15. EXIT after a serene 340ms hold so the Eldritch mandala shines in full glory
        .label("EXIT", 1300)
        .add(
          ".anime-title-char",
          {
            opacity: 0,
            y: -18,
            scale: 0.94,
            duration: 420,
            delay: stagger(20, { from: "center" }),
            ease: "inOutCubic",
          },
          "EXIT"
        )
        .add(
          blurProxy,
          {
            amount: 7,
            duration: 400,
            ease: "inOutQuad",
            onUpdate: applyBlur,
          },
          "EXIT"
        )
        .add(
          ".anime-eyebrow-wrap",
          {
            opacity: 0,
            y: -10,
            duration: 320,
            ease: "inOutQuad",
          },
          "EXIT"
        )
        .add(
          dividerDrawable,
          {
            draw: "1 1",
            duration: 420,
            ease: "inOutQuart",
          },
          "EXIT+=30"
        )
        // Counter-spin acceleration + stroke un-draw as the spell dissolves into golden light
        .add(
          ".eldritch-layer-outer",
          {
            rotate: 42,
            duration: 640,
            ease: "inCubic",
          },
          "EXIT"
        )
        .add(
          ".eldritch-layer-octagram",
          {
            rotate: -40,
            duration: 640,
            ease: "inCubic",
          },
          "EXIT"
        )
        .add(
          ".eldritch-layer-mid",
          {
            rotate: 46,
            duration: 640,
            ease: "inCubic",
          },
          "EXIT"
        )
        .add(
          ".eldritch-rune",
          {
            opacity: 0,
            scale: 0.45,
            duration: 340,
            delay: stagger(8, { from: "last" }),
            ease: "inQuad",
          },
          "EXIT"
        )
        .add(
          mandalaDrawables,
          {
            draw: "1 1",
            duration: 560,
            delay: stagger(16, { from: "last" }),
            ease: "inOutQuart",
          },
          "EXIT+=30"
        )
        .add(
          ".eldritch-spark",
          {
            opacity: 0,
            r: 0,
            duration: 420,
            ease: "inQuad",
          },
          "EXIT+=40"
        )
        .add(
          ".eldritch-mandala-stage",
          {
            scale: 1.18,
            opacity: 0,
            duration: 640,
            ease: "inOutCubic",
          },
          "EXIT+=60"
        )
        .add(
          ".anime-grid-star",
          {
            r: 0,
            opacity: 0,
            duration: 460,
            delay: stagger(14, {
              grid: [GRID_COLS, GRID_ROWS],
              from: "center",
            }),
            ease: "inOutQuad",
          },
          "EXIT+=40"
        )
        .add(
          ".anime-ambient-veil",
          {
            opacity: 0,
            duration: 360,
            ease: "outQuad",
          },
          "EXIT+=110"
        )
        // 16. Center-out blazing Sling-Ring aperture opens smoothly to reveal destination section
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
              { to: 1, duration: 190, ease: "outSine" },
              { to: 0.68, duration: 430, ease: "inOutQuad" },
              { to: 0, duration: 240, ease: "inQuad" },
            ],
            strokeWidth: [1.6, 3.6, 0.45],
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
      <div className="anime-ambient-veil absolute inset-0 bg-[#04050d]/45 backdrop-blur-[5px] opacity-0" />

      {/* Fullscreen Masked Cosmic Portal + 13x7 Anime.js Constellation Grid */}
      <svg
        width={transition.vw}
        height={transition.vh}
        viewBox={`0 0 ${transition.vw} ${transition.vh}`}
        className="absolute inset-0 h-full w-full block"
      >
        <defs>
          <radialGradient id="animeCosmosBg" cx="50%" cy="48%" r="74%">
            <stop offset="0%" stopColor="#1c1412" />
            <stop offset="38%" stopColor="#0c0c1d" />
            <stop offset="100%" stopColor="#04050e" />
          </radialGradient>

          <radialGradient id="eldritchSanctumGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.28" />
            <stop offset="42%" stopColor="#ea580c" stopOpacity="0.14" />
            <stop offset="72%" stopColor="#7c6cff" stopOpacity="0.06" />
            <stop offset="100%" stopColor="#050610" stopOpacity="0" />
          </radialGradient>

          <radialGradient id="cosmicOuterAura" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#7c6cff" stopOpacity="0.16" />
            <stop offset="55%" stopColor="#f97316" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#050610" stopOpacity="0" />
          </radialGradient>

          <linearGradient id="slingRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fef3c7" />
            <stop offset="35%" stopColor="#fbbf24" />
            <stop offset="70%" stopColor="#f97316" />
            <stop offset="100%" stopColor="#fde68a" />
          </linearGradient>

          <filter
            id="slingRingGlow"
            x="-20%"
            y="-20%"
            width="140%"
            height="140%"
          >
            <feGaussianBlur stdDeviation="3.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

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

        {/* Masked Midnight Space + Warm Eldritch Sanctum Aura + Staggered Constellation Grid */}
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
            cx={cx}
            cy={cy}
            rx={Math.max(260, Math.min(transition.vw, transition.vh) * 0.44)}
            ry={Math.max(240, Math.min(transition.vw, transition.vh) * 0.42)}
            fill="url(#eldritchSanctumGlow)"
            opacity="0"
          />
          <ellipse
            className="anime-nebula-glow"
            cx={cx + transition.vw * 0.16}
            cy={cy - transition.vh * 0.14}
            rx={Math.max(220, transition.vw * 0.3)}
            ry={Math.max(180, transition.vh * 0.28)}
            fill="url(#cosmicOuterAura)"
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

        {/* Blazing Sling-Ring Wavefront Halos */}
        <circle
          className="anime-cover-halo"
          cx={transition.originX}
          cy={transition.originY}
          r="0"
          fill="none"
          stroke="url(#slingRingGrad)"
          strokeWidth="3.5"
          filter="url(#slingRingGlow)"
          opacity="0"
        />
        <circle
          className="anime-reveal-halo"
          cx={cx}
          cy={cy}
          r="0"
          fill="none"
          stroke="url(#slingRingGrad)"
          strokeWidth="2.8"
          filter="url(#slingRingGlow)"
          opacity="0"
        />
      </svg>

      {/* Centered Doctor Strange Eldritch Tao Mandala + Editorial Typography */}
      <div className="absolute inset-0 flex items-center justify-center px-6">
        <div className="eldritch-mandala-stage pointer-events-none absolute flex items-center justify-center opacity-0">
          <svg
            viewBox="-275 -275 550 550"
            className="h-[370px] w-[370px] sm:h-[545px] sm:w-[545px] overflow-visible"
            fill="none"
          >
            <defs>
              <linearGradient
                id="eldritchGoldBright"
                x1="0%"
                y1="0%"
                x2="100%"
                y2="100%"
              >
                <stop offset="0%" stopColor="#fffbeb" stopOpacity="0.98" />
                <stop offset="30%" stopColor="#fde68a" stopOpacity="0.95" />
                <stop offset="68%" stopColor="#f59e0b" stopOpacity="0.92" />
                <stop offset="100%" stopColor="#fb923c" stopOpacity="0.88" />
              </linearGradient>

              <linearGradient
                id="eldritchAmberSoft"
                x1="100%"
                y1="0%"
                x2="0%"
                y2="100%"
              >
                <stop offset="0%" stopColor="#fde68a" stopOpacity="0.8" />
                <stop offset="50%" stopColor="#f97316" stopOpacity="0.72" />
                <stop offset="100%" stopColor="#fbbf24" stopOpacity="0.82" />
              </linearGradient>

              <filter
                id="eldritchGlow"
                x="-25%"
                y="-25%"
                width="150%"
                height="150%"
              >
                <feGaussianBlur stdDeviation="2.6" result="softGlow" />
                <feMerge>
                  <feMergeNode in="softGlow" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            <g filter="url(#eldritchGlow)">
              {/* LAYER A: Outer Arcane Rune Band (Clockwise Rotation) */}
              <g className="eldritch-layer-outer">
                <circle
                  className="eldritch-drawable"
                  cx="0"
                  cy="0"
                  r="236"
                  stroke="url(#eldritchGoldBright)"
                  strokeWidth="1.35"
                  strokeLinecap="round"
                />
                <circle
                  className="eldritch-drawable"
                  cx="0"
                  cy="0"
                  r="208"
                  stroke="url(#eldritchAmberSoft)"
                  strokeWidth="1.05"
                  strokeLinecap="round"
                />
                {/* Fine dotted outer energy aura */}
                <circle
                  cx="0"
                  cy="0"
                  r="246"
                  stroke="#fbbf24"
                  strokeOpacity="0.45"
                  strokeWidth="0.9"
                  strokeDasharray="2 8"
                />

                {/* 12 Radial Band Dividers & Outer Satellite Dots */}
                {OUTER_SPOKES.map((spoke) => (
                  <g key={spoke.id}>
                    <line
                      x1={spoke.x1}
                      y1={spoke.y1}
                      x2={spoke.x2}
                      y2={spoke.y2}
                      stroke="#fbbf24"
                      strokeOpacity="0.45"
                      strokeWidth="0.75"
                    />
                    <circle
                      cx={spoke.dotX}
                      cy={spoke.dotY}
                      r="1.7"
                      fill="#fef3c7"
                      opacity="0.75"
                    />
                  </g>
                ))}

                {/* 36 Procedural Arcane Eldritch Runes Igniting Around Perimeter */}
                {OUTER_RUNES.map((rune) => (
                  <g
                    key={rune.id}
                    transform={`rotate(${rune.deg}) translate(0, -222)`}
                  >
                    <path
                      className="eldritch-rune"
                      d={rune.d}
                      stroke="#fde68a"
                      strokeWidth="0.95"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      opacity="0"
                      style={{
                        transformBox: "fill-box",
                        transformOrigin: "center",
                      }}
                    />
                  </g>
                ))}
              </g>

              {/* LAYER B: Interlocking Double-Border Octagram Squares & 8 Corner Sigils (Counter-Clockwise) */}
              <g className="eldritch-layer-octagram">
                <polygon
                  className="eldritch-drawable"
                  points={OCTAGRAM_SQ_A_OUTER}
                  stroke="url(#eldritchGoldBright)"
                  strokeWidth="1.25"
                  strokeLinejoin="round"
                />
                <polygon
                  className="eldritch-drawable"
                  points={OCTAGRAM_SQ_B_OUTER}
                  stroke="url(#eldritchGoldBright)"
                  strokeWidth="1.25"
                  strokeLinejoin="round"
                />
                <polygon
                  className="eldritch-drawable"
                  points={OCTAGRAM_SQ_A_INNER}
                  stroke="url(#eldritchAmberSoft)"
                  strokeWidth="0.75"
                  strokeLinejoin="round"
                  opacity="0.78"
                />
                <polygon
                  className="eldritch-drawable"
                  points={OCTAGRAM_SQ_B_INNER}
                  stroke="url(#eldritchAmberSoft)"
                  strokeWidth="0.75"
                  strokeLinejoin="round"
                  opacity="0.78"
                />

                {/* 8 Corner Mini Satellite Magic Circles at Every Octagram Vertex */}
                {OCTAGRAM_VERTICES.map((v) => (
                  <g key={v.id} transform={`translate(${v.x}, ${v.y})`}>
                    <circle
                      className="eldritch-drawable"
                      cx="0"
                      cy="0"
                      r="10.5"
                      stroke="#fde68a"
                      strokeWidth="0.95"
                    />
                    <circle
                      cx="0"
                      cy="0"
                      r="5"
                      stroke="#fb923c"
                      strokeOpacity="0.65"
                      strokeWidth="0.65"
                    />
                    <circle cx="0" cy="0" r="1.8" fill="#fffbeb" />
                  </g>
                ))}
              </g>

              {/* LAYER C: Middle Segmented Energy Ring & Interlocking Sacred Hexagram (Clockwise) */}
              <g className="eldritch-layer-mid">
                <circle
                  className="eldritch-drawable"
                  cx="0"
                  cy="0"
                  r="156"
                  stroke="url(#eldritchAmberSoft)"
                  strokeWidth="1.0"
                  opacity="0.82"
                />
                <circle
                  className="eldritch-drawable"
                  cx="0"
                  cy="0"
                  r="138"
                  stroke="#fb923c"
                  strokeWidth="0.75"
                  opacity="0.62"
                />

                {/* 12 Arcane Energy Arcs inside the middle channel */}
                {MID_ARC_SEGMENTS.map((seg) => (
                  <path
                    key={seg.id}
                    className="eldritch-drawable"
                    d={seg.d}
                    stroke="#fef3c7"
                    strokeWidth="1.15"
                    strokeLinecap="round"
                    opacity="0.78"
                  />
                ))}

                {/* 24 Fine Astrolabe Compass Ticks */}
                {MID_TICKS.map((t) => (
                  <line
                    key={t.id}
                    x1={t.x1}
                    y1={t.y1}
                    x2={t.x2}
                    y2={t.y2}
                    stroke="#fbbf24"
                    strokeOpacity="0.5"
                    strokeWidth="0.7"
                  />
                ))}

                {/* Sacred Dual Interlocking Triangles (Subtle Filigree Behind Outer Text) */}
                <polygon
                  className="eldritch-drawable"
                  points={HEXAGRAM_TRI_A}
                  stroke="#fbbf24"
                  strokeWidth="0.75"
                  opacity="0.42"
                />
                <polygon
                  className="eldritch-drawable"
                  points={HEXAGRAM_TRI_B}
                  stroke="#fb923c"
                  strokeWidth="0.75"
                  opacity="0.42"
                />
              </g>

              {/* LAYER D: Inner Sanctum Halo & Golden Sling-Ring Ember Sparks (Counter-Clockwise) */}
              <g className="eldritch-layer-core">
                <circle
                  className="eldritch-drawable"
                  cx="0"
                  cy="0"
                  r="108"
                  stroke="#fde68a"
                  strokeWidth="0.75"
                  opacity="0.48"
                />
                <circle
                  cx="0"
                  cy="0"
                  r="118"
                  stroke="#fbbf24"
                  strokeWidth="0.7"
                  strokeDasharray="3 7"
                  opacity="0.38"
                />
                {ELDRITCH_SPARKS.map((sp) => (
                  <circle
                    key={sp.id}
                    className="eldritch-spark"
                    cx={sp.cx}
                    cy={sp.cy}
                    r="0"
                    fill={sp.fill}
                    opacity="0"
                  />
                ))}
              </g>
            </g>
          </svg>
        </div>

        {/* Center Editorial Title Lockup framed inside the Eldritch Sanctum */}
        <div className="relative z-10 flex flex-col items-center text-center">
          <div className="anime-eyebrow-wrap opacity-0">
            <span className="anime-eyebrow-text font-mono text-[11px] sm:text-xs font-medium uppercase tracking-[0.38em] text-[#fde68a]/95 drop-shadow-[0_0_12px_rgba(251,191,36,0.45)]">
              {eyebrowText}
            </span>
          </div>

          <div className="anime-title-blur-wrap mt-3 will-change-[filter]">
            <span
              className="inline-flex flex-wrap items-center justify-center font-black text-4xl sm:text-6xl md:text-7xl tracking-tight text-white drop-shadow-[0_4px_28px_rgba(251,191,36,0.42)]"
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

          {/* Signature Golden Filigree Hairline Drawn from Center via svg.createDrawable */}
          <svg
            viewBox="0 0 260 10"
            className="mt-5 h-2.5 w-44 sm:w-64 overflow-visible"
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
                <stop offset="0%" stopColor="#f97316" stopOpacity="0" />
                <stop offset="22%" stopColor="#f59e0b" stopOpacity="0.9" />
                <stop offset="50%" stopColor="#fffbeb" stopOpacity="1" />
                <stop offset="78%" stopColor="#f59e0b" stopOpacity="0.9" />
                <stop offset="100%" stopColor="#f97316" stopOpacity="0" />
              </linearGradient>
            </defs>
            <line
              className="anime-divider-drawable"
              x1="4"
              y1="5"
              x2="256"
              y2="5"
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
