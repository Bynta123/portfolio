"use client";

import { useRef } from "react";
import Image from "next/image";
import { motion, useScroll, useTransform } from "framer-motion";
import {
  ArrowDown,
  BarChart3,
  Eye,
  Radio,
  Sparkles,
  Users,
} from "lucide-react";
import { PROFILE } from "@/data/portfolio";
import type { PortfolioAnalyticsState } from "@/hooks/usePortfolioAnalytics";
import type { DiscordPresenceState } from "@/hooks/useDiscordPresence";
import { useSceneTransition } from "./SceneTransitionProvider";

interface HeroStageProps {
  analytics: PortfolioAnalyticsState;
  discord: DiscordPresenceState;
}

const STATUS_STYLE: Record<
  DiscordPresenceState["status"],
  { dot: string; label: string }
> = {
  online: { dot: "bg-emerald-400", label: "Discord Online" },
  idle: { dot: "bg-amber-400", label: "Discord Idle" },
  dnd: { dot: "bg-rose-500", label: "Do Not Disturb" },
  offline: { dot: "bg-slate-400", label: "Offline · Sẵn sàng qua Email" },
};

export function HeroStage({ analytics, discord }: HeroStageProps) {
  const containerRef = useRef<HTMLElement | null>(null);
  const { navigateToSection } = useSceneTransition();

  // Scroll-driven depth parallax (recreating & elevating the video's forest/title/portrait split!)
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"],
  });

  const bgScale = useTransform(scrollYProgress, [0, 1], [1, 1.18]);
  const titleY = useTransform(scrollYProgress, [0, 1], [32, -165]);
  const titleScale = useTransform(scrollYProgress, [0, 0.7], [0.94, 1.09]);
  const titleOpacity = useTransform(scrollYProgress, [0, 0.25, 0.85], [0.95, 1, 0.15]);

  const portraitY = useTransform(scrollYProgress, [0, 1], [0, -70]);
  const portraitScale = useTransform(scrollYProgress, [0, 1], [1, 1.06]);

  const leftLeafX = useTransform(scrollYProgress, [0, 1], [0, -140]);
  const rightLeafX = useTransform(scrollYProgress, [0, 1], [0, 140]);
  const foliageScale = useTransform(scrollYProgress, [0, 1], [1, 1.24]);
  const hudOpacity = useTransform(scrollYProgress, [0, 0.45], [1, 0]);

  const maxDaily = Math.max(
    1,
    ...analytics.daily.map((d) => d.count)
  );
  const statusInfo = STATUS_STYLE[discord.status];

  return (
    <section
      id="home"
      ref={containerRef}
      className="relative h-[165vh] w-full"
    >
      {/* Sticky Full-Viewport Cinematic Parallax Stage */}
      <div className="sticky top-0 h-screen w-full overflow-hidden flex flex-col justify-between">
        {/* Layer 1: Atmospheric Mountain / Horizon Depth Backdrop */}
        <motion.div
          style={{ scale: bgScale }}
          className="absolute inset-0 z-0 pointer-events-none"
        >
          {/* Glowing Celestial Horizon */}
          <div
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse 900px 540px at 50% 44%, rgba(255, 118, 86, 0.22) 0%, rgba(124, 108, 255, 0.24) 36%, rgba(11, 16, 36, 0.82) 72%, #05070e 100%)",
            }}
          />

          {/* Layered Atmospheric Mountain Silhouettes (SVG for crisp 4K parallax) */}
          <svg
            viewBox="0 0 1440 720"
            preserveAspectRatio="xMidYMax slice"
            className="absolute inset-x-0 bottom-0 h-[76vh] w-full opacity-95"
          >
            <defs>
              <linearGradient id="mtnFar" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#262e57" stopOpacity="0.72" />
                <stop offset="100%" stopColor="#080b18" stopOpacity="0.96" />
              </linearGradient>
              <linearGradient id="mtnMid" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#161b36" stopOpacity="0.92" />
                <stop offset="100%" stopColor="#05070e" stopOpacity="1" />
              </linearGradient>
              <radialGradient id="sunHalo" cx="50%" cy="34%" r="36%">
                <stop offset="0%" stopColor="#ffb085" stopOpacity="0.45" />
                <stop offset="45%" stopColor="#7c6cff" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#05070e" stopOpacity="0" />
              </radialGradient>
            </defs>
            <rect width="1440" height="720" fill="url(#sunHalo)" />
            {/* Far Ridge */}
            <path
              d="M0 440 L180 315 L360 390 L570 225 L750 310 L960 190 L1180 320 L1350 265 L1440 315 L1440 720 L0 720 Z"
              fill="url(#mtnFar)"
            />
            {/* Snow/Mist Highlight on Far Peak */}
            <path
              d="M570 225 L635 280 L595 292 L570 268 L532 290 Z M960 190 L1022 250 L972 260 L950 232 L905 256 Z"
              fill="#e2e8ff"
              fillOpacity="0.16"
            />
            {/* Near Ridge */}
            <path
              d="M0 510 L240 415 L470 490 L720 395 L980 480 L1230 390 L1440 465 L1440 720 L0 720 Z"
              fill="url(#mtnMid)"
            />
          </svg>
        </motion.div>

        {/* Layer 2: Giant Kinetic Display Title (BEHIND Portrait Card for 3D Depth!) */}
        <motion.div
          style={{ y: titleY, scale: titleScale, opacity: titleOpacity }}
          className="pointer-events-none absolute inset-x-0 top-[15vh] sm:top-[16vh] z-10 flex flex-col items-center text-center px-4 select-none"
        >
          <span className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.05] px-4 py-1.5 font-mono text-[11px] font-medium tracking-[0.26em] text-[#2be6c8] uppercase backdrop-blur-md">
            <Sparkles className="h-3.5 w-3.5" />
            {PROFILE.fullName} · {PROFILE.handle}
          </span>
          <h1 className="font-display text-[11.5vw] sm:text-[9.5vw] lg:text-[8.2vw] font-extrabold leading-[0.88] tracking-[-0.04em] text-white drop-shadow-[0_14px_45px_rgba(0,0,0,0.65)]">
            WELCOME TO
            <span className="block bg-gradient-to-r from-white via-[#c7c0ff] to-[#2be6c8] bg-clip-text text-transparent">
              MY PORTFOLIO
            </span>
          </h1>
        </motion.div>

        {/* Layer 3: Center Editorial Spotlight Portrait Floating IN FRONT of Title */}
        <motion.div
          style={{ y: portraitY, scale: portraitScale }}
          className="relative z-20 mt-auto mb-auto pt-[26vh] sm:pt-[28vh] flex flex-col items-center justify-center px-4"
        >
          <div className="group relative w-[245px] sm:w-[295px] md:w-[330px] aspect-[3/4] rounded-[30px] p-[2px] bg-gradient-to-b from-[#ff8a5b]/70 via-[#7c6cff]/60 to-[#2be6c8]/60 shadow-[0_35px_95px_-20px_rgba(0,0,0,0.9),0_0_60px_-15px_rgba(124,108,255,0.45)]">
            <div className="relative h-full w-full overflow-hidden rounded-[28px] bg-[#090c18]">
              <Image
                src="/images/portrait-spotlight.webp"
                alt="Đỗ Tiến Đạt — Spotlight Editorial Portrait"
                fill
                priority
                sizes="(max-width: 640px) 250px, 330px"
                className="object-cover object-top transition-transform duration-700 group-hover:scale-105"
              />
              {/* Bottom editorial gradient fade */}
              <div className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-[#05070e] via-[#05070e]/55 to-transparent" />

              {/* Editorial Caption Inside Portrait Frame */}
              <div className="absolute inset-x-4 bottom-4 flex items-end justify-between">
                <div>
                  <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#ffb085]">
                    CREATIVE DEVELOPER
                  </p>
                  <p className="font-display text-lg font-bold text-white leading-tight">
                    {PROFILE.fullName}
                  </p>
                </div>
                <span className="rounded-full border border-white/20 bg-black/45 px-2.5 py-1 font-mono text-[10px] text-[#2be6c8] backdrop-blur-md">
                  2026
                </span>
              </div>
            </div>

            {/* Floating Ambient Orbit Chip Left */}
            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 4.2, repeat: Infinity, ease: "easeInOut" }}
              className="hidden sm:flex absolute -left-24 top-10 items-center gap-2 rounded-2xl border border-white/15 bg-[#0b1020]/85 px-3.5 py-2 backdrop-blur-xl shadow-2xl"
            >
              <span className={`h-2.5 w-2.5 rounded-full ${statusInfo.dot}`} />
              <div className="text-left">
                <p className="text-[11px] font-bold text-white leading-none">
                  {statusInfo.label}
                </p>
                <p className="mt-1 font-mono text-[10px] text-slate-400">
                  {discord.activity
                    ? `${discord.activity.prefix} ${discord.activity.name}`
                    : "Bến Tre · VN"}
                </p>
              </div>
            </motion.div>

            {/* Floating Ambient Orbit Chip Right */}
            <motion.div
              animate={{ y: [0, 8, 0] }}
              transition={{ duration: 4.8, repeat: Infinity, ease: "easeInOut" }}
              className="hidden sm:flex absolute -right-24 bottom-16 items-center gap-2.5 rounded-2xl border border-white/15 bg-[#0b1020]/85 px-3.5 py-2.5 backdrop-blur-xl shadow-2xl"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#7c6cff]/20 text-[#2be6c8]">
                <Eye className="h-4 w-4" />
              </span>
              <div className="text-left">
                <p className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                  7 ngày qua
                </p>
                <p className="font-display text-sm font-bold text-white tabular-nums">
                  {analytics.visitors7d.toLocaleString("vi-VN")} lượt khách
                </p>
              </div>
            </motion.div>
          </div>
        </motion.div>

        {/* Layer 4: Foreground Framing Foliage Vignettes (Part Outward on Scroll like Video!) */}
        <motion.div
          style={{ x: leftLeafX, scale: foliageScale }}
          className="pointer-events-none absolute -left-10 bottom-0 top-0 z-30 w-[26vw] max-w-[340px] hidden sm:block"
        >
          <svg
            viewBox="0 0 320 900"
            preserveAspectRatio="xMinYMax slice"
            className="h-full w-full"
          >
            <path
              d="M0 0 L130 0 C95 75, 160 155, 85 235 C140 285, 65 380, 120 465 C180 545, 70 650, 155 750 C215 815, 190 865, 255 900 L0 900 Z"
              fill="#04060c"
              fillOpacity="0.9"
            />
            <path
              d="M0 110 C60 130, 110 190, 65 250 C120 275, 150 350, 90 420 C145 480, 115 590, 185 675 L0 740 Z"
              fill="#090d1a"
              fillOpacity="0.65"
            />
          </svg>
        </motion.div>

        <motion.div
          style={{ x: rightLeafX, scale: foliageScale }}
          className="pointer-events-none absolute -right-10 bottom-0 top-0 z-30 w-[26vw] max-w-[340px] hidden sm:block"
        >
          <svg
            viewBox="0 0 320 900"
            preserveAspectRatio="xMaxYMax slice"
            className="h-full w-full"
          >
            <path
              d="M320 0 L190 0 C225 75, 160 155, 235 235 C180 285, 255 380, 200 465 C140 545, 250 650, 165 750 C105 815, 130 865, 65 900 L320 900 Z"
              fill="#04060c"
              fillOpacity="0.9"
            />
            <path
              d="M320 110 C260 130, 210 190, 255 250 C200 275, 170 350, 230 420 C175 480, 205 590, 135 675 L320 740 Z"
              fill="#090d1a"
              fillOpacity="0.65"
            />
          </svg>
        </motion.div>

        {/* Bottom Gradient Seamless Seam */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 h-40 bg-gradient-to-t from-[#05070e] via-[#05070e]/85 to-transparent" />

        {/* Layer 5: Floating Live Telemetry Dock (Live Viewers + 7-Day Visitors + Scroll Cue) */}
        <motion.div
          style={{ opacity: hudOpacity }}
          className="relative z-40 mx-auto w-full max-w-5xl px-4 pb-6"
        >
          <div className="flex flex-col md:flex-row items-center justify-between gap-3 rounded-3xl border border-white/12 bg-[#0a0e1d]/80 px-4 py-3 sm:px-6 sm:py-3.5 backdrop-blur-2xl shadow-[0_20px_60px_-15px_rgba(0,0,0,0.8)]">
            {/* Live Now + 7-Day Counters */}
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 sm:gap-6">
              {/* Live Viewers */}
              <div className="flex items-center gap-2.5">
                <span className="relative flex h-9 w-9 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-400 border border-emerald-400/25">
                  <Radio className="h-4 w-4" />
                  <span className="absolute -right-0.5 -top-0.5 flex h-2.5 w-2.5">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-80" />
                    <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400" />
                  </span>
                </span>
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="font-display text-lg font-extrabold text-white tabular-nums leading-none">
                      {analytics.liveViewers}
                    </span>
                    <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider text-emerald-300">
                      {analytics.realtimeConnected ? "LIVE" : "ACTIVE"}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-400">
                    Đang xem portfolio
                  </p>
                </div>
              </div>

              <div className="hidden sm:block h-8 w-px bg-white/10" />

              {/* 7-Day Visitors */}
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-[#7c6cff]/15 text-[#a79bff] border border-[#7c6cff]/30">
                  <Users className="h-4 w-4" />
                </span>
                <div>
                  <div className="font-display text-lg font-extrabold text-white tabular-nums leading-none">
                    {analytics.visitors7d.toLocaleString("vi-VN")}
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-400">
                    Tham quan trong 7 ngày
                  </p>
                </div>
              </div>

              {/* Mini 7-Day Sparkline Bars */}
              {analytics.daily.length > 0 && (
                <div
                  className="hidden lg:flex items-end gap-1.5 h-8 pl-2"
                  title="Biểu đồ khách tham quan 7 ngày gần nhất"
                >
                  {analytics.daily.map((d) => {
                    const pct = Math.max(18, Math.round((d.count / maxDaily) * 100));
                    return (
                      <div
                        key={d.date}
                        title={`${d.weekday} (${d.label}): ${d.count} khách`}
                        className="group/bar flex flex-col items-center gap-0.5"
                      >
                        <div className="w-2.5 h-6 flex items-end rounded-full bg-white/5 overflow-hidden">
                          <div
                            className="w-full rounded-full bg-gradient-to-t from-[#7c6cff] to-[#2be6c8] transition-all duration-500 group-hover/bar:brightness-125"
                            style={{ height: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                  <BarChart3 className="ml-1 h-3.5 w-3.5 text-slate-500" />
                </div>
              )}
            </div>

            {/* Quick Action Scroll Cue */}
            <button
              type="button"
              onClick={() => navigateToSection("about", "ABOUT ME")}
              className="group inline-flex items-center gap-2 rounded-full bg-white text-[#05070e] px-4 py-2 text-xs font-bold transition-all hover:bg-[#2be6c8] hover:scale-[1.03] cursor-pointer"
            >
              <span>Khám phá về tôi</span>
              <ArrowDown className="h-3.5 w-3.5 transition-transform group-hover:translate-y-0.5" />
            </button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
