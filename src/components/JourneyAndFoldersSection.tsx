"use client";

import { useRef } from "react";
import Image from "next/image";
import { motion, useScroll, useSpring } from "framer-motion";
import { MoreHorizontal } from "lucide-react";
import {
  EDUCATION_TIMELINE,
  EXPERIENCE_TIMELINE,
  PORTRAITS,
  PROJECTS,
} from "@/data/portfolio";
import { useSceneTransition } from "./SceneTransitionProvider";
import { BidirectionalReveal } from "./ScrollMotionSystem";
import { RichIcon } from "./RichIcon";

interface JourneyAndFoldersSectionProps {
  onSelectPortfolioTab: (tab: "projects" | "skills") => void;
}

export function JourneyAndFoldersSection({
  onSelectPortfolioTab,
}: JourneyAndFoldersSectionProps) {
  const { navigateToSection } = useSceneTransition();
  const timelineRef = useRef<HTMLDivElement | null>(null);

  // Bidirectional scroll-scrubbed glowing laser spine (draws down on scroll down, retracts on scroll up!)
  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ["start 78%", "end 62%"],
  });
  const spineProgress = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 26,
    restDelta: 0.001,
  });

  const openFolder = (
    targetSection: string,
    sceneLabel: string,
    tab?: "projects" | "skills"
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
        {/* Split Education & Experience Timelines */}
        <div
          ref={timelineRef}
          className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-12"
        >
          {/* Left: Education */}
          <div>
            <BidirectionalReveal direction="left" distance={22} className="flex items-center gap-3 mb-7">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#7c6cff]/15 border border-[#7c6cff]/30 shadow-[0_8px_20px_-6px_rgba(124,108,255,0.45)]">
                <RichIcon name="graduation" size={28} />
              </span>
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#2be6c8]">
                  Education
                </p>
                <h3 className="font-display text-2xl sm:text-3xl font-bold text-white">
                  Học vấn &amp; Nền tảng
                </h3>
              </div>
            </BidirectionalReveal>

            <div className="relative space-y-4 pl-5">
              {/* Background static track */}
              <div className="pointer-events-none absolute left-[15px] top-4 bottom-4 w-[2px] rounded-full bg-white/8" />
              {/* Scroll-scrubbed live glowing violet-cyan beam */}
              <motion.div
                style={{ scaleY: spineProgress }}
                className="pointer-events-none absolute left-[15px] top-4 bottom-4 w-[2px] origin-top rounded-full bg-gradient-to-b from-[#7c6cff] via-[#2be6c8] to-[#fde68a] shadow-[0_0_12px_rgba(43,230,200,0.75)]"
              />

              {EDUCATION_TIMELINE.map((item, idx) => (
                <BidirectionalReveal
                  key={item.index}
                  direction="left"
                  distance={26}
                  delay={idx * 0.08}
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

                  <div className="cinema-sheen rounded-2xl border border-white/10 bg-white/[0.03] p-5 backdrop-blur-xl transition-all duration-300 hover:border-white/25 hover:bg-white/[0.06] hover:-translate-y-0.5">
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
                </BidirectionalReveal>
              ))}
            </div>
          </div>

          {/* Right: Experience & Milestones */}
          <div>
            <BidirectionalReveal direction="right" distance={22} className="flex items-center gap-3 mb-7">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#2be6c8]/15 border border-[#2be6c8]/30 shadow-[0_8px_20px_-6px_rgba(43,230,200,0.4)]">
                <RichIcon name="briefcase" size={28} />
              </span>
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#a79bff]">
                  Experience
                </p>
                <h3 className="font-display text-2xl sm:text-3xl font-bold text-white">
                  Kinh nghiệm &amp; Sản phẩm
                </h3>
              </div>
            </BidirectionalReveal>

            <div className="relative space-y-4 pl-5">
              <div className="pointer-events-none absolute left-[15px] top-4 bottom-4 w-[2px] rounded-full bg-white/8" />
              <motion.div
                style={{ scaleY: spineProgress }}
                className="pointer-events-none absolute left-[15px] top-4 bottom-4 w-[2px] origin-top rounded-full bg-gradient-to-b from-[#2be6c8] via-[#7c6cff] to-[#fb923c] shadow-[0_0_12px_rgba(124,108,255,0.75)]"
              />

              {EXPERIENCE_TIMELINE.map((item, idx) => (
                <BidirectionalReveal
                  key={item.index}
                  direction="right"
                  distance={26}
                  delay={idx * 0.08}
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

                  <div className="cinema-sheen rounded-2xl border border-white/10 bg-white/[0.03] p-5 backdrop-blur-xl transition-all duration-300 hover:border-white/25 hover:bg-white/[0.06] hover:-translate-y-0.5">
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
                </BidirectionalReveal>
              ))}
            </div>
          </div>
        </div>

        {/* COMPACT 3D INTERACTIVE FROSTED-GLASS FOLDERS (100% Hidden Inside Until Hover!) */}
        <div className="mt-24 sm:mt-28">
          <div className="text-center mb-10">
            <span className="font-mono text-xs uppercase tracking-[0.26em] text-slate-400">
              Rê chuột vào từng thư mục để mở xem nhanh
            </span>
          </div>

          <div className="mx-auto max-w-4xl grid grid-cols-1 sm:grid-cols-3 gap-10 sm:gap-7">
            {/* Folder 1: 6 GitHub Projects */}
            <motion.button
              type="button"
              initial={{ opacity: 0, y: 28, filter: "blur(5px)" }}
              whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              viewport={{ once: false, amount: 0.22 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              onClick={() => openFolder("portfolio", "PROJECTS", "projects")}
              className="group relative mx-auto w-full max-w-[240px] pt-12 text-left cursor-pointer perspective-1000"
            >
              {/* Back Pocket (z-0) */}
              <div className="relative z-0 h-[156px] w-full rounded-[22px] bg-gradient-to-b from-[#1a223b] to-[#0d1222] border border-white/12 shadow-[0_24px_55px_-18px_rgba(0,0,0,0.85)]">
                {/* Folder Ear Tab */}
                <div className="absolute -top-3.5 left-0 h-7 w-24 rounded-t-2xl bg-[#1a223b] border-t border-x border-white/12" />

                {/* Preview Cards (z-10) — Completely Hidden Inside Folder at Rest, Pop Out on Hover! */}
                <div className="pointer-events-none absolute inset-x-3 top-3 z-10 h-24">
                  {PROJECTS.slice(0, 3).map((proj, idx) => {
                    const fanStyles = [
                      "opacity-0 translate-y-12 scale-75 rotate-0 group-hover:opacity-100 group-hover:-translate-y-12 group-hover:-translate-x-5 group-hover:-rotate-12 group-hover:scale-95",
                      "opacity-0 translate-y-12 scale-75 rotate-0 group-hover:opacity-100 group-hover:-translate-y-17 group-hover:scale-100 group-hover:rotate-1",
                      "opacity-0 translate-y-12 scale-75 rotate-0 group-hover:opacity-100 group-hover:-translate-y-11 group-hover:translate-x-5 group-hover:rotate-12 group-hover:scale-95",
                    ];
                    return (
                      <div
                        key={proj.id}
                        className={`absolute inset-x-1 top-0 h-20 rounded-xl border border-white/25 p-2.5 shadow-2xl transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${fanStyles[idx]}`}
                        style={{
                          background: `linear-gradient(135deg, ${proj.accentFrom}, ${proj.accentTo})`,
                          zIndex: idx === 1 ? 15 : 10 + idx,
                        }}
                      >
                        <p className="font-mono text-[8.5px] font-bold uppercase tracking-wider text-black/70">
                          {proj.category} · {proj.year}
                        </p>
                        <p className="mt-0.5 font-display text-[11px] font-extrabold text-slate-950 line-clamp-1">
                          {proj.name}
                        </p>
                        <p className="mt-0.5 text-[9.5px] text-slate-900/80 line-clamp-1">
                          {proj.tagline}
                        </p>
                      </div>
                    );
                  })}
                </div>

                {/* Frosted Glass Front Flap (z-20 — ALWAYS in front of tucked cards!) */}
                <div className="absolute inset-x-0 bottom-0 z-20 h-[116px] origin-bottom rounded-[20px] border border-white/20 bg-gradient-to-b from-[#1e2642]/92 via-[#10162c]/96 to-[#090d1b]/98 backdrop-blur-xl p-4 flex flex-col justify-end transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:[transform:rotateX(-26deg)_translateY(5px)] shadow-[inset_0_1px_0_rgba(255,255,255,0.28)]">
                  <div className="flex items-end justify-between">
                    <div>
                      <div className="font-display text-2xl font-extrabold text-white leading-none">
                        {PROJECTS.length}
                      </div>
                      <div className="mt-1 text-xs font-semibold text-slate-300">
                        Dự án GitHub
                      </div>
                    </div>
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/10 text-slate-300 group-hover:bg-[#2be6c8] group-hover:text-slate-950 transition-colors">
                      <MoreHorizontal className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </div>
              </div>
            </motion.button>

            {/* Folder 2: 4 Personal Portraits */}
            <motion.button
              type="button"
              initial={{ opacity: 0, y: 28, filter: "blur(5px)" }}
              whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              viewport={{ once: false, amount: 0.22 }}
              transition={{ duration: 0.6, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              onClick={() => openFolder("gallery", "PHOTO STORY")}
              className="group relative mx-auto w-full max-w-[240px] pt-12 text-left cursor-pointer perspective-1000"
            >
              <div className="relative z-0 h-[156px] w-full rounded-[22px] bg-gradient-to-b from-[#251c3c] to-[#100c20] border border-white/12 shadow-[0_24px_55px_-18px_rgba(0,0,0,0.85)]">
                <div className="absolute -top-3.5 left-0 h-7 w-24 rounded-t-2xl bg-[#251c3c] border-t border-x border-white/12" />

                {/* Hidden Photo Cards — Pop Out & Fan on Hover Only! */}
                <div className="pointer-events-none absolute inset-x-3 top-3 z-10 h-24">
                  {PORTRAITS.slice(0, 3).map((photo, idx) => {
                    const fanStyles = [
                      "opacity-0 translate-y-12 scale-75 rotate-0 group-hover:opacity-100 group-hover:-translate-y-13 group-hover:-translate-x-7 group-hover:-rotate-14 group-hover:scale-100",
                      "opacity-0 translate-y-12 scale-75 rotate-0 group-hover:opacity-100 group-hover:-translate-y-19 group-hover:scale-105 group-hover:rotate-1",
                      "opacity-0 translate-y-12 scale-75 rotate-0 group-hover:opacity-100 group-hover:-translate-y-12 group-hover:translate-x-7 group-hover:rotate-14 group-hover:scale-100",
                    ];
                    return (
                      <div
                        key={photo.id}
                        className={`absolute left-1/2 -translate-x-1/2 top-0 h-24 w-18 overflow-hidden rounded-xl border-2 border-white/90 bg-white shadow-2xl transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${fanStyles[idx]}`}
                        style={{ zIndex: idx === 1 ? 15 : 10 + idx }}
                      >
                        <Image
                          src={photo.src}
                          alt={photo.alt}
                          fill
                          sizes="80px"
                          className="object-cover object-top"
                        />
                      </div>
                    );
                  })}
                </div>

                <div className="absolute inset-x-0 bottom-0 z-20 h-[116px] origin-bottom rounded-[20px] border border-white/20 bg-gradient-to-b from-[#2b2046]/92 via-[#17112b]/96 to-[#0c0818]/98 backdrop-blur-xl p-4 flex flex-col justify-end transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:[transform:rotateX(-26deg)_translateY(5px)] shadow-[inset_0_1px_0_rgba(255,255,255,0.28)]">
                  <div className="flex items-end justify-between">
                    <div>
                      <div className="font-display text-2xl font-extrabold text-white leading-none">
                        {PORTRAITS.length}
                      </div>
                      <div className="mt-1 text-xs font-semibold text-slate-300">
                        Ảnh giới thiệu
                      </div>
                    </div>
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/10 text-slate-300 group-hover:bg-[#ff5d8f] group-hover:text-white transition-colors">
                      <MoreHorizontal className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </div>
              </div>
            </motion.button>

            {/* Folder 3: Tech Stack */}
            <motion.button
              type="button"
              initial={{ opacity: 0, y: 28, filter: "blur(5px)" }}
              whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              viewport={{ once: false, amount: 0.22 }}
              transition={{ duration: 0.6, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
              onClick={() => openFolder("portfolio", "TECH STACK", "skills")}
              className="group relative mx-auto w-full max-w-[240px] pt-12 text-left cursor-pointer perspective-1000"
            >
              <div className="relative z-0 h-[156px] w-full rounded-[22px] bg-gradient-to-b from-[#132a35] to-[#09151e] border border-white/12 shadow-[0_24px_55px_-18px_rgba(0,0,0,0.85)]">
                <div className="absolute -top-3.5 left-0 h-7 w-24 rounded-t-2xl bg-[#132a35] border-t border-x border-white/12" />

                <div className="pointer-events-none absolute inset-x-3 top-3 z-10 h-24">
                  {[
                    {
                      title: "Next.js + React 19",
                      sub: "App Router · Motion",
                      bg: "from-[#0ea5e9] to-[#6366f1]",
                      fan: "opacity-0 translate-y-12 scale-75 rotate-0 group-hover:opacity-100 group-hover:-translate-y-12 group-hover:-translate-x-5 group-hover:-rotate-12 group-hover:scale-95",
                    },
                    {
                      title: "Supabase Realtime",
                      sub: "Presence · Postgres",
                      bg: "from-[#10b981] to-[#2be6c8]",
                      fan: "opacity-0 translate-y-12 scale-75 rotate-0 group-hover:opacity-100 group-hover:-translate-y-17 group-hover:scale-100",
                    },
                    {
                      title: "AI Vibe Code",
                      sub: "Fast & Clean Build",
                      bg: "from-[#a855f7] to-[#ff5d8f]",
                      fan: "opacity-0 translate-y-12 scale-75 rotate-0 group-hover:opacity-100 group-hover:-translate-y-11 group-hover:translate-x-5 group-hover:rotate-12 group-hover:scale-95",
                    },
                  ].map((card, idx) => (
                    <div
                      key={card.title}
                      className={`absolute inset-x-1 top-0 h-20 rounded-xl border border-white/25 bg-gradient-to-br ${card.bg} p-2.5 shadow-2xl transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${card.fan}`}
                      style={{ zIndex: idx === 1 ? 15 : 10 + idx }}
                    >
                      <p className="font-mono text-[8.5px] font-bold uppercase tracking-wider text-black/70">
                        STACK 0{idx + 1}
                      </p>
                      <p className="mt-0.5 font-display text-[11px] font-extrabold text-slate-950">
                        {card.title}
                      </p>
                      <p className="text-[9.5px] font-medium text-slate-900/80">
                        {card.sub}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="absolute inset-x-0 bottom-0 z-20 h-[116px] origin-bottom rounded-[20px] border border-white/20 bg-gradient-to-b from-[#163442]/92 via-[#0d1f29]/96 to-[#071118]/98 backdrop-blur-xl p-4 flex flex-col justify-end transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:[transform:rotateX(-26deg)_translateY(5px)] shadow-[inset_0_1px_0_rgba(255,255,255,0.28)]">
                  <div className="flex items-end justify-between">
                    <div>
                      <div className="font-display text-2xl font-extrabold text-white leading-none">
                        17+
                      </div>
                      <div className="mt-1 text-xs font-semibold text-slate-300">
                        Công nghệ &amp; Stack
                      </div>
                    </div>
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/10 text-slate-300 group-hover:bg-[#7c6cff] group-hover:text-white transition-colors">
                      <MoreHorizontal className="h-3.5 w-3.5" />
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
