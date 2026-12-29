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
  offline: { dot: "bg-slate-400", label: "Offline · Bến Tre, VN" },
};

export function HeroStage({ analytics, discord }: HeroStageProps) {
  const containerRef = useRef<HTMLElement | null>(null);
  const { navigateToSection } = useSceneTransition();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"],
  });

  const galaxyScale = useTransform(scrollYProgress, [0, 1], [1, 1.15]);
  const titleY = useTransform(scrollYProgress, [0, 1], [0, -90]);
  const titleOpacity = useTransform(scrollYProgress, [0, 0.72], [1, 0.08]);
  const portraitY = useTransform(scrollYProgress, [0, 1], [0, -45]);
  const portraitScale = useTransform(scrollYProgress, [0, 1], [1, 1.06]);
  const hudOpacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);

  const maxDaily = Math.max(1, ...analytics.daily.map((d) => d.count));
  const statusInfo = STATUS_STYLE[discord.status];

  return (
    <section
      id="home"
      ref={containerRef}
      className="relative h-[145vh] w-full"
    >
      {/* Sticky Full-Viewport Milky Way Hero Stage */}
      <div className="sticky top-0 h-screen w-full overflow-hidden flex flex-col justify-between pt-20 sm:pt-24">
        {/* Layer 1: Sparkling Milky Way Nebula + Celestial Accents */}
        <motion.div
          style={{ scale: galaxyScale }}
          className="pointer-events-none absolute inset-0 z-0"
        >
          {/* Radiant Milky Way Diagonal Dust Core */}
          <div
            className="absolute left-1/2 top-[38%] -translate-x-1/2 -translate-y-1/2 h-[380px] w-[125vw] -rotate-[19deg] blur-[65px] opacity-85"
            style={{
              background:
                "linear-gradient(90deg, transparent 5%, rgba(124,108,255,0.28) 25%, rgba(255,255,255,0.22) 48%, rgba(43,230,200,0.28) 68%, rgba(255,93,143,0.2) 86%, transparent 98%)",
            }}
          />

          {/* Glowing Luminous Crescent Moon + Halo */}
          <div
            className="hidden sm:block absolute top-[14%] right-[11%] h-14 w-14 rounded-full"
            style={{
              background:
                "radial-gradient(circle at 35% 32%, #fffef5, #f5edd2 58%, #d4c89b 100%)",
              boxShadow:
                "0 0 48px 14px rgba(255,250,220,0.22), 0 0 110px 38px rgba(124,108,255,0.16)",
            }}
          />

          {/* Subtle Ringed Cosmic Planet Left */}
          <div className="hidden md:block absolute top-[26%] left-[9%] -rotate-[22deg] opacity-85">
            <div
              className="relative h-10 w-10 rounded-full"
              style={{
                background:
                  "radial-gradient(circle at 30% 30%, #a78bfa, #4f46e5 68%, #1e1b4b 100%)",
                boxShadow: "0 0 24px rgba(124,108,255,0.45)",
              }}
            >
              <div className="absolute left-1/2 top-1/2 h-4 w-[76px] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#c4b5fd]/55 shadow-[0_0_12px_rgba(124,108,255,0.45)]" />
            </div>
          </div>

          {/* Crisp Star-Twinkle Sparkle Accents */}
          {[
            { top: "18%", left: "24%", size: 16, delay: 0 },
            { top: "22%", right: "25%", size: 14, delay: 0.9 },
            { top: "54%", left: "14%", size: 12, delay: 1.6 },
            { top: "48%", right: "16%", size: 18, delay: 0.5 },
            { top: "34%", left: "36%", size: 10, delay: 2.1 },
          ].map((sp, i) => (
            <motion.svg
              key={i}
              viewBox="0 0 24 24"
              fill="none"
              style={{
                top: sp.top,
                left: sp.left,
                right: sp.right,
                width: sp.size,
                height: sp.size,
              }}
              animate={{
                scale: [0.65, 1.25, 0.65],
                opacity: [0.35, 1, 0.35],
                rotate: [0, 45, 0],
              }}
              transition={{
                duration: 3.4 + i * 0.4,
                delay: sp.delay,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="absolute text-white drop-shadow-[0_0_10px_rgba(255,255,255,0.9)]"
            >
              <path
                d="M12 1L14.3 9.7L23 12L14.3 14.3L12 23L9.7 14.3L1 12L9.7 9.7L12 1Z"
                fill="currentColor"
              />
            </motion.svg>
          ))}
        </motion.div>

        {/* Layer 2: Unobstructed Sculptural Editorial "Portfolio" Typography + Clean Stardust Portrait */}
        <div className="relative z-20 mx-auto my-auto flex w-full max-w-6xl flex-col items-center justify-center px-4 text-center">
          {/* Top Sculptural Headline — 100% Clear & Unobstructed! */}
          <motion.div
            style={{ y: titleY, opacity: titleOpacity }}
            className="flex flex-col items-center select-none"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-4 py-1.5 font-mono text-[11px] font-medium tracking-[0.26em] text-[#5eead4] uppercase backdrop-blur-md shadow-[0_0_24px_rgba(43,230,200,0.18)]">
              <Sparkles className="h-3.5 w-3.5" />
              {PROFILE.fullName} · {PROFILE.handle}
            </span>

            <p className="mt-3 sm:mt-4 font-mono text-[11px] sm:text-xs tracking-[0.42em] uppercase text-slate-300/80">
              Welcome to my
            </p>

            {/* Artistic High-Fashion "Portfolio" Title */}
            <div className="relative mt-0.5">
              {/* Soft behind-text galaxy halo */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 h-16 sm:h-24 blur-[42px] opacity-65"
                style={{
                  background:
                    "linear-gradient(90deg, #7c6cff 0%, #2be6c8 50%, #ff5d8f 100%)",
                }}
              />
              <h1
                className="relative italic font-extrabold leading-[0.95] tracking-[-0.02em] text-milky-shimmer drop-shadow-[0_12px_38px_rgba(124,108,255,0.45)]"
                style={{
                  fontFamily: "var(--font-editorial)",
                  fontSize: "clamp(3.6rem, 9.2vw, 7.2rem)",
                }}
              >
                Portfolio
              </h1>
            </div>
          </motion.div>

          {/* Clean Centerpiece Portrait Floating BELOW the Headline (Zero Text Overlap!) */}
          <motion.div
            style={{ y: portraitY, scale: portraitScale }}
            className="relative mt-5 sm:mt-6 flex items-center justify-center"
          >
            {/* Outer Cosmic Orbit Ring */}
            <div className="pointer-events-none absolute -inset-5 rounded-[38px] border border-white/[0.07] bg-gradient-to-b from-[#7c6cff]/10 via-transparent to-[#2be6c8]/10 blur-[1px]" />

            <div className="group relative w-[205px] sm:w-[238px] md:w-[258px] aspect-[3/4] rounded-[28px] p-[2px] bg-gradient-to-b from-[#ffb085]/80 via-[#7c6cff]/70 to-[#2be6c8]/75 shadow-[0_32px_90px_-18px_rgba(0,0,0,0.92),0_0_65px_-12px_rgba(124,108,255,0.5)]">
              <div className="relative h-full w-full overflow-hidden rounded-[26px] bg-[#080b16]">
                <Image
                  src="/images/portrait-spotlight.webp"
                  alt="Đỗ Tiến Đạt"
                  fill
                  priority
                  sizes="(max-width: 640px) 210px, 260px"
                  className="object-cover object-top transition-transform duration-700 group-hover:scale-105"
                />
              </div>

              {/* Left Floating Discord Live Pill */}
              <motion.div
                animate={{ y: [0, -7, 0] }}
                transition={{
                  duration: 4.2,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="hidden md:flex absolute -left-52 top-10 items-center gap-2.5 rounded-2xl border border-white/15 bg-[#0a0f22]/85 px-4 py-2.5 backdrop-blur-xl shadow-[0_18px_40px_rgba(0,0,0,0.6)]"
              >
                <span className={`h-2.5 w-2.5 rounded-full ${statusInfo.dot}`} />
                <div className="text-left">
                  <p className="text-xs font-bold text-white leading-none">
                    {statusInfo.label}
                  </p>
                  <p className="mt-1 font-mono text-[10.5px] text-slate-300 max-w-[155px] truncate">
                    {discord.spotify
                      ? `♫ ${discord.spotify.song}`
                      : discord.activity
                        ? `${discord.activity.prefix} ${discord.activity.name}`
                        : "Bến Tre · VN"}
                  </p>
                </div>
              </motion.div>

              {/* Right Floating 7-Day Visitor Pill */}
              <motion.div
                animate={{ y: [0, 7, 0] }}
                transition={{
                  duration: 4.8,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="hidden md:flex absolute -right-48 bottom-12 items-center gap-2.5 rounded-2xl border border-white/15 bg-[#0a0f22]/85 px-4 py-2.5 backdrop-blur-xl shadow-[0_18px_40px_rgba(0,0,0,0.6)]"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#7c6cff]/25 text-[#2be6c8]">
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
        </div>

        {/* Seamless Bottom Gradient Seam */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-32 bg-gradient-to-t from-[#05070e] via-[#05070e]/75 to-transparent" />

        {/* Bottom Live Telemetry Dock */}
        <motion.div
          style={{ opacity: hudOpacity }}
          className="relative z-30 mx-auto w-full max-w-5xl px-4 pb-5"
        >
          <div className="flex flex-col md:flex-row items-center justify-between gap-3 rounded-3xl border border-white/14 bg-[#090d1e]/80 px-4 py-3 sm:px-6 sm:py-3.5 backdrop-blur-2xl shadow-[0_20px_60px_-15px_rgba(0,0,0,0.85)]">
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
                    const pct = Math.max(
                      18,
                      Math.round((d.count / maxDaily) * 100)
                    );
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
