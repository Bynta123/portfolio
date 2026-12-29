"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { Briefcase, GraduationCap, MoreHorizontal } from "lucide-react";
import {
  EDUCATION_TIMELINE,
  EXPERIENCE_TIMELINE,
  PORTRAITS,
  PROJECTS,
} from "@/data/portfolio";
import { useSceneTransition } from "./SceneTransitionProvider";

interface JourneyAndFoldersSectionProps {
  onSelectPortfolioTab: (tab: "projects" | "skills" | "analytics") => void;
}

export function JourneyAndFoldersSection({
  onSelectPortfolioTab,
}: JourneyAndFoldersSectionProps) {
  const { navigateToSection } = useSceneTransition();

  const openFolder = (
    targetSection: string,
    sceneLabel: string,
    tab?: "projects" | "skills" | "analytics"
  ) => {
    if (tab) onSelectPortfolioTab(tab);
    navigateToSection(targetSection, sceneLabel);
  };

  return (
    <section
      id="journey"
      className="relative topo-dark pt-8 pb-28 sm:pb-36 px-4 sm:px-6 overflow-hidden"
    >
      <div className="mx-auto max-w-6xl">
        {/* Split Education & Experience Timelines (Video Frames 00:13–00:19) */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-12">
          {/* Left: Education */}
          <div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.55 }}
              className="flex items-center gap-3 mb-7"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#7c6cff]/15 border border-[#7c6cff]/30 text-[#a79bff]">
                <GraduationCap className="h-5 w-5" />
              </span>
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#2be6c8]">
                  Education
                </p>
                <h3 className="font-display text-2xl sm:text-3xl font-bold text-white">
                  Học vấn &amp; Nền tảng
                </h3>
              </div>
            </motion.div>

            <div className="relative space-y-4 pl-5 before:absolute before:left-[15px] before:top-4 before:bottom-4 before:w-px before:bg-gradient-to-b before:from-[#7c6cff]/70 before:via-[#2be6c8]/40 before:to-transparent">
              {EDUCATION_TIMELINE.map((item, idx) => (
                <motion.div
                  key={item.index}
                  initial={{ opacity: 0, x: -24 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{
                    duration: 0.55,
                    delay: idx * 0.1,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="group relative pl-6"
                >
                  {/* Numbered Milestone Node */}
                  <span
                    className="absolute -left-[20px] top-4 flex h-8 w-8 items-center justify-center rounded-full border text-xs font-mono font-bold text-white shadow-lg transition-transform duration-300 group-hover:scale-115"
                    style={{
                      backgroundColor: "#0c1122",
                      borderColor: `${item.accent}80`,
                      boxShadow: `0 0 18px ${item.accent}44`,
                    }}
                  >
                    {idx + 1}
                  </span>

                  <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 backdrop-blur-xl transition-all duration-300 hover:border-white/25 hover:bg-white/[0.06] hover:-translate-y-0.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-semibold text-sm text-white">
                        {item.org}
                      </span>
                      <span className="rounded-full bg-white/[0.06] border border-white/10 px-2.5 py-0.5 font-mono text-[10.5px] text-slate-300">
                        {item.period}
                      </span>
                    </div>
                    <h4
                      className="mt-2 font-display text-base sm:text-lg font-bold"
                      style={{ color: item.accent }}
                    >
                      {item.role}
                    </h4>
                    <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-slate-400">
                      <span>{item.meta}</span>
                      <span className="rounded-md bg-white/[0.06] px-2 py-0.5 font-mono text-[10px] text-slate-300">
                        {item.badge}
                      </span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Right: Experience & Milestones */}
          <div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.55 }}
              className="flex items-center gap-3 mb-7"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#2be6c8]/15 border border-[#2be6c8]/30 text-[#2be6c8]">
                <Briefcase className="h-5 w-5" />
              </span>
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#a79bff]">
                  Experience
                </p>
                <h3 className="font-display text-2xl sm:text-3xl font-bold text-white">
                  Kinh nghiệm &amp; Sản phẩm
                </h3>
              </div>
            </motion.div>

            <div className="relative space-y-4 pl-5 before:absolute before:left-[15px] before:top-4 before:bottom-4 before:w-px before:bg-gradient-to-b before:from-[#2be6c8]/70 before:via-[#7c6cff]/40 before:to-transparent">
              {EXPERIENCE_TIMELINE.map((item, idx) => (
                <motion.div
                  key={item.index}
                  initial={{ opacity: 0, x: 24 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{
                    duration: 0.55,
                    delay: idx * 0.08,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="group relative pl-6"
                >
                  <span
                    className="absolute -left-[20px] top-4 flex h-8 w-8 items-center justify-center rounded-full border text-xs font-mono font-bold text-white shadow-lg transition-transform duration-300 group-hover:scale-115"
                    style={{
                      backgroundColor: "#0c1122",
                      borderColor: `${item.accent}80`,
                      boxShadow: `0 0 18px ${item.accent}44`,
                    }}
                  >
                    {idx + 1}
                  </span>

                  <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 backdrop-blur-xl transition-all duration-300 hover:border-white/25 hover:bg-white/[0.06] hover:-translate-y-0.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-semibold text-sm text-white">
                        {item.org}
                      </span>
                      <span className="rounded-full bg-white/[0.06] border border-white/10 px-2.5 py-0.5 font-mono text-[10.5px] text-slate-300">
                        {item.period}
                      </span>
                    </div>
                    <h4
                      className="mt-2 font-display text-base sm:text-lg font-bold"
                      style={{ color: item.accent }}
                    >
                      {item.role}
                    </h4>
                    <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-slate-400">
                      <span>{item.meta}</span>
                      <span className="rounded-md bg-white/[0.06] px-2 py-0.5 font-mono text-[10px] text-slate-300">
                        {item.badge}
                      </span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>

        {/* THREE 3D INTERACTIVE FROSTED-GLASS FOLDERS (Signature Video Frames 00:20–00:24!) */}
        <div className="mt-24 sm:mt-28">
          <div className="text-center mb-12">
            <span className="font-mono text-xs uppercase tracking-[0.26em] text-slate-400">
              Rê chuột vào từng thư mục để mở xem nhanh
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-8">
            {/* Folder 1: 6 Projects */}
            <motion.button
              type="button"
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.6 }}
              onClick={() => openFolder("portfolio", "PROJECTS", "projects")}
              className="group relative mx-auto w-full max-w-[320px] pt-14 text-left cursor-pointer perspective-1000"
            >
              {/* Folder Back Shell + Tab */}
              <div className="relative h-[185px] w-full rounded-[24px] bg-gradient-to-b from-[#1a223b] to-[#0f1426] border border-white/12 shadow-[0_28px_65px_-20px_rgba(0,0,0,0.85)]">
                {/* Folder Top-Left Ear Tab */}
                <div className="absolute -top-4 left-0 h-8 w-28 rounded-t-2xl bg-[#1a223b] border-t border-x border-white/12" />

                {/* Fanned Project Preview Cards Popping Out on Hover! */}
                <div className="pointer-events-none absolute inset-x-4 top-2 h-32">
                  {PROJECTS.slice(0, 3).map((proj, idx) => {
                    const fanStyles = [
                      "group-hover:-translate-y-16 group-hover:-translate-x-8 group-hover:-rotate-12",
                      "group-hover:-translate-y-22 group-hover:scale-105 group-hover:rotate-1 z-20",
                      "group-hover:-translate-y-15 group-hover:translate-x-8 group-hover:rotate-12",
                    ];
                    return (
                      <div
                        key={proj.id}
                        className={`absolute inset-x-3 top-2 h-24 rounded-2xl border border-white/20 p-3 shadow-2xl transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${fanStyles[idx]}`}
                        style={{
                          background: `linear-gradient(135deg, ${proj.accentFrom}, ${proj.accentTo})`,
                          transform: `translateY(${idx * 4}px) rotate(${(idx - 1) * 3}deg)`,
                        }}
                      >
                        <p className="font-mono text-[9px] font-bold uppercase tracking-wider text-black/70">
                          {proj.category} · {proj.year}
                        </p>
                        <p className="mt-1 font-display text-xs font-extrabold text-slate-950 line-clamp-1">
                          {proj.name}
                        </p>
                        <p className="mt-1 text-[10px] text-slate-900/80 line-clamp-2">
                          {proj.tagline}
                        </p>
                      </div>
                    );
                  })}
                </div>

                {/* Frosted Glass Front Flap (Tilts Open in 3D on Hover!) */}
                <div className="absolute inset-x-0 bottom-0 h-[132px] origin-bottom rounded-[22px] border border-white/20 bg-gradient-to-b from-white/[0.13] to-[#0a0f20]/90 backdrop-blur-xl p-5 flex flex-col justify-end transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:[transform:rotateX(-24deg)_translateY(4px)] shadow-[inset_0_1px_0_rgba(255,255,255,0.28)]">
                  <div className="flex items-end justify-between">
                    <div>
                      <div className="font-display text-3xl font-extrabold text-white leading-none">
                        {PROJECTS.length}
                      </div>
                      <div className="mt-1 text-xs font-semibold text-slate-300">
                        Dự án GitHub
                      </div>
                    </div>
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-slate-300 group-hover:bg-[#2be6c8] group-hover:text-slate-950 transition-colors">
                      <MoreHorizontal className="h-4 w-4" />
                    </span>
                  </div>
                </div>
              </div>
            </motion.button>

            {/* Folder 2: 4 Personal Portrait Photos */}
            <motion.button
              type="button"
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              onClick={() => openFolder("gallery", "PHOTO STORY")}
              className="group relative mx-auto w-full max-w-[320px] pt-14 text-left cursor-pointer perspective-1000"
            >
              <div className="relative h-[185px] w-full rounded-[24px] bg-gradient-to-b from-[#241b38] to-[#110e22] border border-white/12 shadow-[0_28px_65px_-20px_rgba(0,0,0,0.85)]">
                <div className="absolute -top-4 left-0 h-8 w-28 rounded-t-2xl bg-[#241b38] border-t border-x border-white/12" />

                {/* Fanned Portrait Photo Cards Popping Out on Hover! */}
                <div className="pointer-events-none absolute inset-x-4 top-2 h-32">
                  {PORTRAITS.slice(0, 3).map((photo, idx) => {
                    const fanStyles = [
                      "group-hover:-translate-y-17 group-hover:-translate-x-9 group-hover:-rotate-14",
                      "group-hover:-translate-y-24 group-hover:scale-108 group-hover:rotate-2 z-20",
                      "group-hover:-translate-y-16 group-hover:translate-x-9 group-hover:rotate-14",
                    ];
                    return (
                      <div
                        key={photo.id}
                        className={`absolute left-1/2 -translate-x-1/2 top-0 h-28 w-22 overflow-hidden rounded-xl border-2 border-white/80 bg-white shadow-2xl transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${fanStyles[idx]}`}
                        style={{
                          transform: `translateX(${(idx - 1) * 14}px) rotate(${(idx - 1) * 6}deg)`,
                        }}
                      >
                        <Image
                          src={photo.src}
                          alt={photo.title}
                          fill
                          sizes="100px"
                          className="object-cover object-top"
                        />
                      </div>
                    );
                  })}
                </div>

                <div className="absolute inset-x-0 bottom-0 h-[132px] origin-bottom rounded-[22px] border border-white/20 bg-gradient-to-b from-white/[0.13] to-[#120d22]/90 backdrop-blur-xl p-5 flex flex-col justify-end transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:[transform:rotateX(-24deg)_translateY(4px)] shadow-[inset_0_1px_0_rgba(255,255,255,0.28)]">
                  <div className="flex items-end justify-between">
                    <div>
                      <div className="font-display text-3xl font-extrabold text-white leading-none">
                        {PORTRAITS.length}
                      </div>
                      <div className="mt-1 text-xs font-semibold text-slate-300">
                        Ảnh giới thiệu cá nhân
                      </div>
                    </div>
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-slate-300 group-hover:bg-[#ff5d8f] group-hover:text-white transition-colors">
                      <MoreHorizontal className="h-4 w-4" />
                    </span>
                  </div>
                </div>
              </div>
            </motion.button>

            {/* Folder 3: Tech Stack & Live Telemetry */}
            <motion.button
              type="button"
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              onClick={() => openFolder("portfolio", "TECH STACK", "skills")}
              className="group relative mx-auto w-full max-w-[320px] pt-14 text-left cursor-pointer perspective-1000"
            >
              <div className="relative h-[185px] w-full rounded-[24px] bg-gradient-to-b from-[#132933] to-[#0a161f] border border-white/12 shadow-[0_28px_65px_-20px_rgba(0,0,0,0.85)]">
                <div className="absolute -top-4 left-0 h-8 w-28 rounded-t-2xl bg-[#132933] border-t border-x border-white/12" />

                <div className="pointer-events-none absolute inset-x-4 top-2 h-32">
                  {[
                    {
                      title: "Next.js + React 19",
                      sub: "App Router · Motion",
                      bg: "from-[#0ea5e9] to-[#6366f1]",
                      fan: "group-hover:-translate-y-16 group-hover:-translate-x-8 group-hover:-rotate-12",
                    },
                    {
                      title: "Supabase Realtime",
                      sub: "Presence · 7-Day Stats",
                      bg: "from-[#10b981] to-[#2be6c8]",
                      fan: "group-hover:-translate-y-22 group-hover:scale-105 z-20",
                    },
                    {
                      title: "AI Vibe Code",
                      sub: "Fast & Clean Shipping",
                      bg: "from-[#a855f7] to-[#ff5d8f]",
                      fan: "group-hover:-translate-y-15 group-hover:translate-x-8 group-hover:rotate-12",
                    },
                  ].map((card, idx) => (
                    <div
                      key={card.title}
                      className={`absolute inset-x-3 top-2 h-24 rounded-2xl border border-white/25 bg-gradient-to-br ${card.bg} p-3 shadow-2xl transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${card.fan}`}
                      style={{
                        transform: `translateY(${idx * 4}px) rotate(${(idx - 1) * 3}deg)`,
                      }}
                    >
                      <p className="font-mono text-[9px] font-bold uppercase tracking-wider text-black/70">
                        STACK 0{idx + 1}
                      </p>
                      <p className="mt-1 font-display text-xs font-extrabold text-slate-950">
                        {card.title}
                      </p>
                      <p className="mt-0.5 text-[10px] font-medium text-slate-900/80">
                        {card.sub}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="absolute inset-x-0 bottom-0 h-[132px] origin-bottom rounded-[22px] border border-white/20 bg-gradient-to-b from-white/[0.13] to-[#08151d]/90 backdrop-blur-xl p-5 flex flex-col justify-end transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:[transform:rotateX(-24deg)_translateY(4px)] shadow-[inset_0_1px_0_rgba(255,255,255,0.28)]">
                  <div className="flex items-end justify-between">
                    <div>
                      <div className="font-display text-3xl font-extrabold text-white leading-none">
                        17+
                      </div>
                      <div className="mt-1 text-xs font-semibold text-slate-300">
                        Công nghệ &amp; Công cụ
                      </div>
                    </div>
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-slate-300 group-hover:bg-[#7c6cff] group-hover:text-white transition-colors">
                      <MoreHorizontal className="h-4 w-4" />
                    </span>
                  </div>
                </div>
              </div>
            </motion.button>
          </div>
        </div>
      </div>
    </section>
  );
}
