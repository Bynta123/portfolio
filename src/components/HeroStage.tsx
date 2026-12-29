"use client";

import { useRef } from "react";
import Image from "next/image";
import { motion, useScroll, useTransform } from "framer-motion";
import {
  ArrowDown,
  BarChart3,
  Eye,
  Radio,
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

  const bgScale = useTransform(scrollYProgress, [0, 1], [1.02, 1.18]);
  const bgY = useTransform(scrollYProgress, [0, 1], [0, 50]);
  const titleY = useTransform(scrollYProgress, [0, 1], [0, -85]);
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
      {/* Sticky Full-Viewport Real Milky Way Hero Stage */}
      <div className="sticky top-0 h-screen w-full overflow-hidden flex flex-col justify-between pt-20 sm:pt-24">
        {/* Layer 1: Real Photorealistic Milky Way Galaxy & Mountain Silhouettes with Parallax */}
        <motion.div
          style={{ scale: bgScale, y: bgY }}
          className="pointer-events-none absolute inset-0 z-0 will-change-transform"
        >
          <Image
            src="/images/milkyway-hero.webp"
            alt="Bầu trời ngân hà Milky Way lung linh"
            fill
            priority
            unoptimized
            sizes="100vw"
            className="object-cover object-center contrast-[1.06] saturate-[1.12]"
          />
          {/* Atmospheric depth glaze so foreground white swash lettering pops like crystal */}
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, rgba(4,6,14,0.38) 0%, rgba(4,6,14,0.06) 36%, rgba(4,6,14,0.22) 76%, #05070e 100%)",
            }}
          />

          {/* Subtle Shimmering 4-Point Diamond Starlight Accents Over the Real Milky Way */}
          {[
            { top: "16%", left: "22%", size: 15, delay: 0 },
            { top: "24%", right: "23%", size: 13, delay: 0.9 },
            { top: "48%", left: "12%", size: 12, delay: 1.5 },
            { top: "44%", right: "14%", size: 16, delay: 0.4 },
            { top: "29%", left: "41%", size: 10, delay: 2.0 },
            { top: "36%", right: "34%", size: 11, delay: 1.2 },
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
                scale: [0.6, 1.25, 0.6],
                opacity: [0.3, 1, 0.3],
                rotate: [0, 45, 0],
              }}
              transition={{
                duration: 3.2 + i * 0.45,
                delay: sp.delay,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="absolute text-white drop-shadow-[0_0_12px_rgba(255,255,255,0.95)]"
            >
              <path
                d="M12 1L14.3 9.7L23 12L14.3 14.3L12 23L9.7 14.3L1 12L9.7 9.7L12 1Z"
                fill="currentColor"
              />
            </motion.svg>
          ))}
        </motion.div>

        {/* Layer 2: Luxury Marlino-Inspired Swash Serif "Portfolio" Typography + Clean Portrait */}
        <div className="relative z-20 mx-auto my-auto flex w-full max-w-5xl flex-col items-center justify-center px-4 text-center">
          <motion.div
            style={{ y: titleY, opacity: titleOpacity }}
            className="w-full max-w-3xl flex flex-col items-center select-none"
          >
            {/* Editorial Luxury Top Hairline Framing (Marlino Poster Style) */}
            <div className="w-full flex items-center justify-between gap-4 px-2 sm:px-6 mb-2 text-[11px] sm:text-xs font-medium tracking-[0.14em] text-white/85">
              <div className="flex items-center gap-3">
                <span className="font-sans font-semibold text-white">
                  {PROFILE.fullName}
                </span>
                <span className="hidden sm:inline-block h-px w-20 bg-white/55" />
              </div>
              <span className="font-mono text-white/85">
                {PROFILE.handle} · 2026
              </span>
            </div>

            {/* Bespoke Marlino-Style Decorative Swash Serif "Portfolio" Wordmark */}
            <h1 className="sr-only">Portfolio — Đỗ Tiến Đạt</h1>
            <div className="relative flex items-center justify-center w-full max-w-[330px] sm:max-w-[500px] md:max-w-[600px] py-1">
              <Image
                src="/images/portfolio-wordmark.webp"
                alt="Portfolio"
                width={1086}
                height={255}
                priority
                unoptimized
                className="w-full h-auto object-contain select-none drop-shadow-[0_0_28px_rgba(255,255,255,0.34)] drop-shadow-[0_14px_34px_rgba(0,0,0,0.72)]"
              />
            </div>
          </motion.div>

          {/* Clean Centerpiece Portrait Floating Below the Swash Headline */}
          <motion.div
            style={{ y: portraitY, scale: portraitScale }}
            className="relative mt-4 sm:mt-5 flex items-center justify-center"
          >
            <div className="pointer-events-none absolute -inset-4 rounded-[34px] border border-white/15 bg-white/[0.03] backdrop-blur-[2px]" />

            <div className="group relative w-[195px] sm:w-[228px] md:w-[248px] aspect-[3/4] rounded-[26px] p-[2px] bg-gradient-to-b from-white/75 via-[#f5c2a8]/65 to-[#a78bfa]/70 shadow-[0_32px_90px_-16px_rgba(0,0,0,0.92),0_0_55px_-12px_rgba(255,200,175,0.35)]">
              <div className="relative h-full w-full overflow-hidden rounded-[24px] bg-[#080b16]">
                <Image
                  src="/images/portrait-spotlight.webp"
                  alt="Đỗ Tiến Đạt"
                  fill
                  priority
                  sizes="(max-width: 640px) 200px, 250px"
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
                className="hidden md:flex absolute -left-52 top-10 items-center gap-2.5 rounded-2xl border border-white/18 bg-[#080c1c]/82 px-4 py-2.5 backdrop-blur-xl shadow-[0_18px_40px_rgba(0,0,0,0.65)]"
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
                className="hidden md:flex absolute -right-48 bottom-12 items-center gap-2.5 rounded-2xl border border-white/18 bg-[#080c1c]/82 px-4 py-2.5 backdrop-blur-xl shadow-[0_18px_40px_rgba(0,0,0,0.65)]"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#7c6cff]/25 text-[#5eead4]">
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

        {/* Bottom Seamless Mountain-to-Obsidian Fade */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-36 bg-gradient-to-t from-[#05070e] via-[#05070e]/75 to-transparent" />

        {/* Bottom Live Telemetry Dock */}
        <motion.div
          style={{ opacity: hudOpacity }}
          className="relative z-30 mx-auto w-full max-w-5xl px-4 pb-5"
        >
          <div className="flex flex-col md:flex-row items-center justify-between gap-3 rounded-3xl border border-white/15 bg-[#080c1c]/78 px-4 py-3 sm:px-6 sm:py-3.5 backdrop-blur-2xl shadow-[0_20px_60px_-15px_rgba(0,0,0,0.88)]">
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
              onClick={() => navigateToSection("about", "About Me")}
              className="group inline-flex items-center gap-2 rounded-full bg-white text-[#05070e] px-4 py-2 text-xs font-bold transition-all hover:bg-[#5eead4] hover:scale-[1.03] cursor-pointer"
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
