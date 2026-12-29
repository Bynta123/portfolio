"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  Copy,
  GraduationCap,
  MapPin,
  Radio,
  Sparkles,
  TrendingUp,
  User,
  Users,
} from "lucide-react";
import { PORTRAITS, PROFILE } from "@/data/portfolio";
import type { PortfolioAnalyticsState } from "@/hooks/usePortfolioAnalytics";
import type { DiscordPresenceState } from "@/hooks/useDiscordPresence";
import { useSceneTransition } from "./SceneTransitionProvider";

interface AboutSpotlightSectionProps {
  analytics: PortfolioAnalyticsState;
  discord: DiscordPresenceState;
}

const STATUS_DOT: Record<DiscordPresenceState["status"], string> = {
  online: "bg-[#23a55a]",
  idle: "bg-[#f0b232]",
  dnd: "bg-[#f23f43]",
  offline: "bg-[#80848e]",
};

export function AboutSpotlightSection({
  analytics,
  discord,
}: AboutSpotlightSectionProps) {
  const { navigateToSection, showToast } = useSceneTransition();

  // Rotating role index
  const [roleIdx, setRoleIdx] = useState(0);
  // Session uptime
  const [uptime, setUptime] = useState("00:00:00");
  // Portrait spotlight interactive state
  const [selectedPortraitIdx, setSelectedPortraitIdx] = useState(0);
  const [spotlightActive, setSpotlightActive] = useState(false);
  const [spotPos, setSpotPos] = useState({ x: 50, y: 42 });
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const cardRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const t = window.setInterval(() => {
      setRoleIdx((i) => (i + 1) % PROFILE.roles.length);
    }, 3200);
    return () => window.clearInterval(t);
  }, []);

  useEffect(() => {
    const started = Date.now();
    const timer = window.setInterval(() => {
      const sec = Math.floor((Date.now() - started) / 1000);
      const h = String(Math.floor(sec / 3600)).padStart(2, "0");
      const m = String(Math.floor((sec % 3600) / 60)).padStart(2, "0");
      const s = String(sec % 60).padStart(2, "0");
      setUptime(`${h}:${m}:${s}`);
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * 100;
    const py = ((e.clientY - rect.top) / rect.height) * 100;
    setSpotPos({
      x: Math.max(0, Math.min(100, px)),
      y: Math.max(0, Math.min(100, py)),
    });
    const rx = ((py - 50) / 50) * -7;
    const ry = ((px - 50) / 50) * 7;
    setTilt({ rx, ry });
    setSpotlightActive(true);
  };

  const handlePointerLeave = () => {
    setSpotlightActive(false);
    setTilt({ rx: 0, ry: 0 });
  };

  const copyDiscordId = () => {
    navigator.clipboard?.writeText(PROFILE.discordId).catch(() => {});
    showToast("Đã sao chép Discord ID!");
  };

  const activePortrait = PORTRAITS[selectedPortraitIdx];
  // Reveal alter-ego portrait under the spotlight lens (crimson spotlight when viewing other photos, studio chair when viewing spotlight!)
  const revealPortrait =
    activePortrait.id === "spotlight" ? PORTRAITS[0] : PORTRAITS[1];

  const maxDaily = Math.max(1, ...analytics.daily.map((d) => d.count));

  return (
    <section
      id="about"
      className="relative topo-dark py-24 sm:py-32 px-4 sm:px-6 overflow-hidden"
    >
      {/* Subtle Ambient Accent Orbs */}
      <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-[320px] w-[720px] rounded-full bg-[#7c6cff]/10 blur-[130px]" />

      <div className="mx-auto max-w-6xl">
        {/* Giant Video-Style Section Header Reveal */}
        <motion.div
          initial={{ opacity: 0, y: 36 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          className="text-center mb-14 sm:mb-18"
        >
          <span className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.28em] text-[#2be6c8]">
            <Sparkles className="h-3.5 w-3.5" />
            01 · Giới thiệu về tôi
          </span>
          <h2 className="mt-3 font-display text-4xl sm:text-6xl font-extrabold tracking-tight text-white">
            About Me
          </h2>
        </motion.div>

        {/* 3-Column Editorial Stage (Video Layout Elevated to Awwwards Bento!) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-6 items-center">
          {/* LEFT COLUMN: Identity, Role Kinetic Swap & CTA */}
          <motion.div
            initial={{ opacity: 0, x: -32 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-4 space-y-5 order-2 lg:order-1"
          >
            <div>
              <p className="font-display text-2xl sm:text-3xl font-bold bg-gradient-to-r from-[#7c6cff] via-[#60a5fa] to-[#2be6c8] bg-clip-text text-transparent">
                Hi, I&apos;m
              </p>
              <h3 className="mt-1 font-display text-4xl sm:text-5xl font-extrabold leading-[1.05] text-white">
                Đỗ Tiến
                <br />
                Đạt
              </h3>
            </div>

            {/* Animated Role Switcher */}
            <div className="h-7 overflow-hidden">
              <AnimatePresence mode="wait">
                <motion.p
                  key={roleIdx}
                  initial={{ y: 18, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: -18, opacity: 0 }}
                  transition={{ duration: 0.35 }}
                  className="font-mono text-sm font-semibold text-[#2be6c8]"
                >
                  &gt; {PROFILE.roles[roleIdx]}
                </motion.p>
              </AnimatePresence>
            </div>

            {/* Metadata Pills */}
            <div className="flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-slate-300">
                <GraduationCap className="h-3.5 w-3.5 text-[#7c6cff]" />
                Sinh viên năm cuối · NTTU
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-slate-300">
                <MapPin className="h-3.5 w-3.5 text-[#2be6c8]" />
                {PROFILE.location}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-slate-300">
                <User className="h-3.5 w-3.5 text-[#ff5d8f]" />
                {PROFILE.gender} · {PROFILE.birthYear}
              </span>
            </div>

            {/* Live Vibe Coding Uptime Chip */}
            <div className="inline-flex items-center gap-2 rounded-full border border-dashed border-white/15 bg-white/[0.025] px-3.5 py-2 font-mono text-[11px] text-slate-400">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>
                AI Vibe Code · phiên mở{" "}
                <strong className="text-[#2be6c8] tabular-nums">{uptime}</strong>
              </span>
            </div>

            {/* Magnetic Action Buttons */}
            <div className="flex flex-wrap gap-3 pt-1">
              <button
                type="button"
                onClick={() => navigateToSection("portfolio", "PORTFOLIO")}
                className="group inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#5b52ff] to-[#2be6c8] px-5 py-3 text-sm font-bold text-[#05070e] shadow-[0_12px_32px_-8px_rgba(124,108,255,0.65)] transition-all hover:scale-[1.03] hover:brightness-110 cursor-pointer"
              >
                <span>&lt;/&gt; Xem Dự Án</span>
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </button>
              <button
                type="button"
                onClick={() => navigateToSection("gallery", "PHOTO STORY")}
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.05] px-5 py-3 text-sm font-semibold text-white transition-all hover:border-[#2be6c8]/60 hover:bg-white/[0.09] cursor-pointer"
              >
                Bộ Ảnh Giới Thiệu
              </button>
            </div>
          </motion.div>

          {/* CENTER COLUMN: Interactive Dual-Layer Spotlight Portrait (Signature Video Effect!) */}
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 24 }}
            whileInView={{ opacity: 1, scale: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-4 flex flex-col items-center order-1 lg:order-2 perspective-1000"
          >
            <div
              ref={cardRef}
              onPointerMove={handlePointerMove}
              onPointerLeave={handlePointerLeave}
              onClick={() => setSpotlightActive((s) => !s)}
              style={{
                transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
                transition: spotlightActive
                  ? "transform 0.1s ease-out"
                  : "transform 0.5s cubic-bezier(0.22, 1, 0.36, 1)",
              }}
              className="relative w-full max-w-[340px] aspect-[3/4] rounded-[30px] p-[2px] bg-gradient-to-b from-white/25 via-[#7c6cff]/40 to-[#2be6c8]/40 shadow-[0_35px_90px_-20px_rgba(0,0,0,0.9),0_0_55px_-18px_rgba(124,108,255,0.4)] cursor-crosshair select-none touch-none"
            >
              <div className="relative h-full w-full overflow-hidden rounded-[28px] bg-[#0a0e1b]">
                {/* Base Layer Portrait */}
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activePortrait.id}
                    initial={{ opacity: 0, scale: 1.05 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    transition={{ duration: 0.45 }}
                    className="absolute inset-0"
                  >
                    <Image
                      src={activePortrait.src}
                      alt={activePortrait.title}
                      fill
                      sizes="(max-width: 768px) 320px, 350px"
                      className="object-cover object-top"
                    />
                  </motion.div>
                </AnimatePresence>

                {/* Hidden Alter-Ego Spotlight Layer (Revealed inside Cursor Lens!) */}
                <div
                  className="pointer-events-none absolute inset-0 transition-[clip-path] duration-100 ease-out"
                  style={{
                    clipPath: spotlightActive
                      ? `circle(92px at ${spotPos.x}% ${spotPos.y}%)`
                      : `circle(0px at ${spotPos.x}% ${spotPos.y}%)`,
                  }}
                >
                  <Image
                    src={revealPortrait.src}
                    alt={revealPortrait.title}
                    fill
                    sizes="(max-width: 768px) 320px, 350px"
                    className="object-cover object-top scale-[1.03] saturate-125 contrast-105"
                  />
                  {/* Warm spotlight rim glow */}
                  <div
                    className="absolute inset-0"
                    style={{
                      background: `radial-gradient(circle 92px at ${spotPos.x}% ${spotPos.y}%, transparent 62%, rgba(255, 118, 86, 0.55) 95%, rgba(124,108,255,0.75) 100%)`,
                    }}
                  />
                </div>

                {/* Luminous Spotlight Ring Indicator */}
                <div
                  className="pointer-events-none absolute h-[184px] w-[184px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#ff8a5b]/70 shadow-[0_0_32px_rgba(255,118,86,0.55),inset_0_0_24px_rgba(255,118,86,0.28)] transition-opacity duration-200"
                  style={{
                    left: `${spotPos.x}%`,
                    top: `${spotPos.y}%`,
                    opacity: spotlightActive ? 1 : 0,
                  }}
                />

                {/* Top Hint Pill */}
                <div className="pointer-events-none absolute top-3.5 inset-x-3.5 flex items-center justify-between">
                  <span className="rounded-full border border-white/15 bg-black/50 px-3 py-1 font-mono text-[10px] tracking-wider text-white/90 backdrop-blur-md">
                    {activePortrait.tag}
                  </span>
                  <span className="rounded-full border border-[#2be6c8]/30 bg-black/55 px-2.5 py-1 font-mono text-[10px] text-[#2be6c8] backdrop-blur-md">
                    {spotlightActive ? "SPOTLIGHT ON" : "RÊ CHUỘT SOI ẢNH"}
                  </span>
                </div>

                {/* Bottom Caption */}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#05070e] via-[#05070e]/70 to-transparent p-4 pt-12">
                  <p className="text-xs font-semibold text-white">
                    {activePortrait.title}
                  </p>
                  <p className="text-[11px] text-slate-300/80">
                    {activePortrait.caption}
                  </p>
                </div>
              </div>
            </div>

            {/* Interactive 4-Portrait Quick Switcher */}
            <div className="mt-4 flex items-center gap-2.5">
              {PORTRAITS.map((photo, idx) => {
                const selected = idx === selectedPortraitIdx;
                return (
                  <button
                    key={photo.id}
                    type="button"
                    onClick={() => setSelectedPortraitIdx(idx)}
                    title={photo.title}
                    className={`relative h-12 w-10 overflow-hidden rounded-xl border-2 transition-all duration-300 cursor-pointer ${
                      selected
                        ? "border-[#2be6c8] scale-110 shadow-[0_0_20px_rgba(43,230,200,0.5)]"
                        : "border-white/15 opacity-60 hover:opacity-100 hover:scale-105"
                    }`}
                  >
                    <Image
                      src={photo.src}
                      alt={photo.title}
                      fill
                      sizes="44px"
                      className="object-cover object-top"
                    />
                  </button>
                );
              })}
            </div>
          </motion.div>

          {/* RIGHT COLUMN: Bio + Live Visitors & 7-Day Chart + Live Discord Card */}
          <motion.div
            initial={{ opacity: 0, x: 32 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-4 space-y-4 order-3"
          >
            <p className="text-sm sm:text-[15px] leading-relaxed text-slate-300">
              {PROFILE.bio}
            </p>

            {/* LIVE VISITOR & 7-DAY ANALYTICS BENTO CARD */}
            <div className="rounded-2xl border border-white/12 bg-gradient-to-br from-[#0e1429]/90 via-[#0a0f1f]/90 to-[#0d1424]/90 p-4 backdrop-blur-xl shadow-xl">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-[#2be6c8]">
                  <TrendingUp className="h-3.5 w-3.5" />
                  <span>Thống kê tham quan</span>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 border border-emerald-400/25 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-ping" />
                  {analytics.realtimeConnected ? "Realtime" : "Live"}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-white/[0.04] border border-white/8 p-3">
                  <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                    <Radio className="h-3.5 w-3.5 text-emerald-400" />
                    <span>Đang xem</span>
                  </div>
                  <div className="mt-1 font-display text-2xl font-extrabold text-white tabular-nums">
                    {analytics.liveViewers}
                  </div>
                  <p className="text-[10px] text-emerald-300/80">
                    trực tuyến ngay lúc này
                  </p>
                </div>

                <div className="rounded-xl bg-white/[0.04] border border-white/8 p-3">
                  <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                    <Users className="h-3.5 w-3.5 text-[#a79bff]" />
                    <span>7 ngày qua</span>
                  </div>
                  <div className="mt-1 font-display text-2xl font-extrabold text-white tabular-nums">
                    {analytics.visitors7d.toLocaleString("vi-VN")}
                  </div>
                  <p className="text-[10px] text-slate-400">
                    Hôm nay:{" "}
                    <span className="text-[#2be6c8] font-semibold">
                      {analytics.todayVisitors}
                    </span>{" "}
                    người
                  </p>
                </div>
              </div>

              {/* Interactive 7-Day Daily Bar Chart */}
              {analytics.daily.length > 0 && (
                <div className="mt-3.5 pt-3 border-t border-white/8">
                  <div className="flex items-end justify-between gap-2 h-16">
                    {analytics.daily.map((day, i) => {
                      const ratio = Math.max(
                        12,
                        Math.round((day.count / maxDaily) * 100)
                      );
                      const isToday = i === analytics.daily.length - 1;
                      return (
                        <div
                          key={day.date}
                          title={`${day.weekday} (${day.label}): ${day.count} lượt tham quan`}
                          className="group/col flex-1 flex flex-col items-center gap-1"
                        >
                          <span className="font-mono text-[9px] text-slate-400 opacity-0 group-hover/col:opacity-100 transition-opacity tabular-nums">
                            {day.count}
                          </span>
                          <div className="w-full h-10 flex items-end rounded-md bg-white/[0.04] p-[2px]">
                            <motion.div
                              initial={{ height: 0 }}
                              whileInView={{ height: `${ratio}%` }}
                              viewport={{ once: true }}
                              transition={{
                                duration: 0.6,
                                delay: i * 0.05,
                                ease: [0.22, 1, 0.36, 1],
                              }}
                              className={`w-full rounded-[4px] ${
                                isToday
                                  ? "bg-gradient-to-t from-[#7c6cff] to-[#2be6c8] shadow-[0_0_12px_rgba(43,230,200,0.45)]"
                                  : "bg-gradient-to-t from-[#7c6cff]/45 to-[#7c6cff]/85 group-hover/col:from-[#7c6cff] group-hover/col:to-[#2be6c8]"
                              }`}
                            />
                          </div>
                          <span
                            className={`font-mono text-[9px] ${
                              isToday
                                ? "text-[#2be6c8] font-bold"
                                : "text-slate-500"
                            }`}
                          >
                            {day.weekday}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* LIVE DISCORD RICH PRESENCE CARD (Preserving Tiến Đạt's Lanyard + Grux!) */}
            <div className="rounded-2xl border border-white/10 bg-white/[0.035] p-3.5 backdrop-blur-xl">
              <div className="flex items-center gap-3">
                <div className="relative h-12 w-12 shrink-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={discord.avatarUrl}
                    alt="Discord Avatar"
                    className="h-12 w-12 rounded-full object-cover ring-2 ring-white/15"
                  />
                  {discord.decorationUrl && (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={discord.decorationUrl}
                      alt=""
                      className="pointer-events-none absolute -inset-1.5 h-[60px] w-[60px] object-contain"
                    />
                  )}
                  <span
                    className={`absolute bottom-0 right-0 h-3.5 w-3.5 rounded-full border-2 border-[#080b16] ${STATUS_DOT[discord.status]}`}
                  />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-bold text-white truncate">
                      {discord.displayName}
                    </span>
                    {discord.clan && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-bold text-slate-200">
                        {discord.clan.imageUrl && (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img
                            src={discord.clan.imageUrl}
                            alt=""
                            className="h-3 w-3 rounded-sm"
                          />
                        )}
                        {discord.clan.tag}
                      </span>
                    )}
                  </div>
                  <div className="mt-0.5 flex items-center gap-2">
                    <span className="font-mono text-[11px] text-slate-400">
                      {discord.username}
                    </span>
                    <button
                      type="button"
                      onClick={copyDiscordId}
                      className="inline-flex items-center gap-1 rounded-md bg-white/[0.06] px-1.5 py-0.5 font-mono text-[10px] text-slate-300 hover:bg-[#7c6cff]/30 hover:text-white transition-colors cursor-pointer"
                      title="Sao chép Discord ID"
                    >
                      <Copy className="h-2.5 w-2.5" />
                      ID
                    </button>
                  </div>
                </div>

                {discord.badges.length > 0 && (
                  <div className="hidden sm:flex items-center gap-1">
                    {discord.badges.slice(0, 4).map((b, i) => (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        key={b.id ?? i}
                        src={b.badge_image}
                        alt={b.description ?? "badge"}
                        title={b.description ?? ""}
                        className="h-4 w-4"
                      />
                    ))}
                  </div>
                )}
              </div>

              {discord.activity && (
                <div className="mt-2.5 flex items-center gap-2.5 rounded-xl bg-black/30 border border-white/8 px-2.5 py-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={discord.activity.imageUrl}
                    alt={discord.activity.name}
                    className="h-8 w-8 rounded-lg object-cover shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-white truncate">
                      {discord.activity.prefix} {discord.activity.name}
                    </p>
                    {discord.activity.detail && (
                      <p className="text-[11px] text-slate-400 truncate">
                        {discord.activity.detail}
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
