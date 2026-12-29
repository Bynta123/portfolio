"use client";

import { useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useScroll,
  useTransform,
} from "framer-motion";
import {
  ArrowRight,
  BarChart3,
  ChevronLeft,
  ChevronRight,
  Code2,
  ExternalLink,
  FolderGit2,
  Github,
  Radio,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import {
  PROJECTS,
  SKILL_GROUPS,
  type ProjectItem,
} from "@/data/portfolio";
import type { PortfolioAnalyticsState } from "@/hooks/usePortfolioAnalytics";

interface PortfolioShowcaseSectionProps {
  activeTab: "projects" | "skills" | "analytics";
  onTabChange: (tab: "projects" | "skills" | "analytics") => void;
  analytics: PortfolioAnalyticsState;
}

const TABS: {
  id: "projects" | "skills" | "analytics";
  label: string;
  icon: typeof FolderGit2;
}[] = [
  { id: "projects", label: "Dự án", icon: FolderGit2 },
  { id: "skills", label: "Kỹ năng & Stack", icon: Code2 },
  { id: "analytics", label: "Thống kê 7 ngày", icon: BarChart3 },
];

export function PortfolioShowcaseSection({
  activeTab,
  onTabChange,
  analytics,
}: PortfolioShowcaseSectionProps) {
  const transitionRef = useRef<HTMLDivElement | null>(null);
  const carouselRef = useRef<HTMLDivElement | null>(null);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(
    null
  );

  // Video Frames 00:25–00:27: Giant horizontal "PORTFOLIO" kinetic sweep & Dark -> Light morph!
  const { scrollYProgress } = useScroll({
    target: transitionRef,
    offset: ["start end", "end start"],
  });

  const marqueeX = useTransform(scrollYProgress, [0, 1], ["28%", "-34%"]);
  const wipeScale = useTransform(scrollYProgress, [0.15, 0.55], [0.92, 1.08]);

  const scrollCarousel = (dir: -1 | 1) => {
    const el = carouselRef.current;
    if (!el) return;
    const step = Math.max(320, el.clientWidth * 0.72);
    el.scrollBy({ left: dir * step, behavior: "smooth" });
  };

  const maxDaily = Math.max(1, ...analytics.daily.map((d) => d.count));

  return (
    <div id="portfolio" className="relative">
      {/* Dramatic Scroll-Driven Kinetic Typography Wipe: Dark -> Light */}
      <div
        ref={transitionRef}
        className="relative overflow-hidden bg-gradient-to-b from-[#05070e] via-[#0c1124] to-[#f4f6fb] py-20 sm:py-28 select-none"
      >
        <motion.div
          style={{ x: marqueeX, scale: wipeScale }}
          className="whitespace-nowrap will-change-transform"
        >
          <span className="font-display text-[20vw] sm:text-[15vw] font-extrabold tracking-[-0.05em] leading-none text-white drop-shadow-[0_18px_50px_rgba(124,108,255,0.45)]">
            PORTFOLIO
          </span>
          <span className="mx-8 font-display text-[20vw] sm:text-[15vw] font-extrabold tracking-[-0.05em] leading-none text-transparent [-webkit-text-stroke:2px_rgba(124,108,255,0.6)]">
            PROJECTS
          </span>
          <span className="font-display text-[20vw] sm:text-[15vw] font-extrabold tracking-[-0.05em] leading-none text-slate-900">
            2026
          </span>
        </motion.div>
      </div>

      {/* Crisp Architectural Editorial Light Zone (Video Frames 00:28–00:33) */}
      <section className="relative topo-light text-slate-900 pt-24 pb-16 sm:pt-28 sm:pb-24 px-4 sm:px-6 overflow-hidden">
        <div className="mx-auto max-w-6xl">
          {/* Header + Segmented Pill Tabs */}
          <div className="flex flex-col items-center text-center mb-12">
            <span className="font-mono text-xs uppercase tracking-[0.26em] text-[#5b52ff] font-semibold">
              02 · Sản phẩm &amp; Năng lực
            </span>
            <h2 className="mt-2 font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-950">
              Portfolio
            </h2>
            <p className="mt-3 max-w-xl text-sm sm:text-base text-slate-600">
              Tổng hợp các dự án thực tế trên GitHub của{" "}
              <strong className="text-slate-900">@Bynta123</strong>, bộ công
              nghệ sử dụng và thống kê lượt khách tham quan trực tiếp 7 ngày.
            </p>

            {/* Video-Inspired Sliding Pill Tabs */}
            <div className="mt-8 inline-flex flex-wrap justify-center gap-1.5 rounded-2xl bg-white/90 p-1.5 shadow-[0_12px_35px_-12px_rgba(15,23,42,0.14)] border border-slate-900/10 backdrop-blur-xl">
              {TABS.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => onTabChange(tab.id)}
                    className={`relative flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                      active
                        ? "text-white"
                        : "text-slate-600 hover:text-slate-950"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="portfolio-tab-pill"
                        transition={{
                          type: "spring",
                          stiffness: 420,
                          damping: 32,
                        }}
                        className="absolute inset-0 rounded-xl bg-gradient-to-r from-[#2563eb] via-[#5b52ff] to-[#0ea5e9] shadow-[0_8px_22px_-6px_rgba(37,99,235,0.65)]"
                      />
                    )}
                    <Icon className="relative z-10 h-4 w-4" />
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Animated Tab Views */}
          <AnimatePresence mode="wait">
            {activeTab === "projects" && (
              <motion.div
                key="projects-tab"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -14 }}
                transition={{ duration: 0.35 }}
                className="relative"
              >
                {/* Carousel Navigation Arrows (Like Video Frames 00:28–00:33) */}
                <button
                  type="button"
                  onClick={() => scrollCarousel(-1)}
                  aria-label="Dự án trước"
                  className="hidden md:flex absolute -left-5 top-1/2 -translate-y-1/2 z-20 h-11 w-11 items-center justify-center rounded-full bg-gradient-to-r from-[#2563eb] to-[#5b52ff] text-white shadow-[0_12px_28px_-6px_rgba(37,99,235,0.65)] transition-transform hover:scale-110 cursor-pointer"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollCarousel(1)}
                  aria-label="Dự án tiếp theo"
                  className="hidden md:flex absolute -right-5 top-1/2 -translate-y-1/2 z-20 h-11 w-11 items-center justify-center rounded-full bg-gradient-to-r from-[#2563eb] to-[#5b52ff] text-white shadow-[0_12px_28px_-6px_rgba(37,99,235,0.65)] transition-transform hover:scale-110 cursor-pointer"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>

                {/* Horizontal Snap Carousel */}
                <div
                  ref={carouselRef}
                  className="no-scrollbar flex gap-6 overflow-x-auto snap-x snap-mandatory pb-4 pt-2 px-1"
                >
                  {PROJECTS.map((project, idx) => (
                    <motion.article
                      key={project.id}
                      initial={{ opacity: 0, y: 24 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{ duration: 0.5, delay: idx * 0.06 }}
                      className="group snap-start shrink-0 w-[86vw] sm:w-[360px] md:w-[375px] rounded-[24px] bg-white border border-slate-900/10 overflow-hidden shadow-[0_18px_45px_-20px_rgba(15,23,42,0.18)] transition-all duration-400 hover:-translate-y-2 hover:shadow-[0_28px_60px_-20px_rgba(91,82,255,0.28)]"
                    >
                      {/* Thumbnail with exact 2:1 GitHub OG aspect ratio (no edge clipping) */}
                      <div
                        className="relative aspect-[2/1] w-full overflow-hidden"
                        style={{
                          background: `linear-gradient(135deg, ${project.accentFrom}, ${project.accentTo})`,
                        }}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={project.ogImage}
                          alt={project.name}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-107"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/65 via-transparent to-transparent" />
                        <div className="absolute top-3 left-3 flex items-center gap-1.5">
                          <span className="rounded-full bg-white/90 px-2.5 py-1 font-mono text-[10px] font-bold text-slate-900 shadow-sm backdrop-blur-md">
                            {project.category}
                          </span>
                          {project.featured && (
                            <span className="rounded-full bg-[#5b52ff] px-2.5 py-1 font-mono text-[10px] font-bold text-white shadow-sm">
                              Nổi bật
                            </span>
                          )}
                        </div>
                        <span className="absolute top-3 right-3 rounded-full bg-slate-950/75 px-2.5 py-1 font-mono text-[10px] font-semibold text-white backdrop-blur-md">
                          {project.year}
                        </span>
                      </div>

                      {/* Card Body */}
                      <div className="p-5 flex flex-col justify-between h-[245px]">
                        <div>
                          <h3 className="font-display text-lg font-extrabold text-slate-950 line-clamp-1">
                            {project.name}
                          </h3>
                          <p className="mt-1.5 text-xs sm:text-[13px] text-slate-600 line-clamp-3 leading-relaxed">
                            {project.description}
                          </p>

                          <div className="mt-3.5 flex flex-wrap gap-1.5">
                            {project.tags.slice(0, 4).map((tag) => (
                              <span
                                key={tag}
                                className="rounded-lg bg-slate-100 border border-slate-200 px-2.5 py-0.5 font-mono text-[10.5px] font-medium text-slate-700"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => setSelectedProject(project)}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#2563eb] to-[#5b52ff] px-4 py-2 text-xs font-bold text-white shadow-md transition-all hover:brightness-110 hover:scale-[1.03] cursor-pointer"
                          >
                            <span>Chi tiết</span>
                            <ArrowRight className="h-3.5 w-3.5" />
                          </button>

                          <div className="flex items-center gap-2">
                            {project.liveUrl && (
                              <a
                                href={project.liveUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 hover:border-[#2563eb] hover:text-[#2563eb] transition-colors"
                              >
                                <ExternalLink className="h-3.5 w-3.5" />
                                Demo
                              </a>
                            )}
                            <a
                              href={project.githubUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={`GitHub ${project.repoName}`}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-900 hover:text-white transition-colors"
                            >
                              <Github className="h-4 w-4" />
                            </a>
                          </div>
                        </div>
                      </div>
                    </motion.article>
                  ))}
                </div>
              </motion.div>
            )}

            {activeTab === "skills" && (
              <motion.div
                key="skills-tab"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -14 }}
                transition={{ duration: 0.35 }}
                className="space-y-8"
              >
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {SKILL_GROUPS.map((group) => (
                    <div
                      key={group.label}
                      className="rounded-[24px] bg-white border border-slate-900/10 p-6 shadow-[0_15px_40px_-20px_rgba(15,23,42,0.14)]"
                    >
                      <p className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[#5b52ff] mb-4">
                        {group.label}
                      </p>
                      <div className="flex flex-wrap gap-2.5">
                        {group.items.map((skill) => (
                          <div
                            key={skill.name}
                            className="group/chip inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/90 px-3.5 py-2 text-xs font-bold text-slate-800 transition-all duration-300 hover:-translate-y-1 hover:border-[#5b52ff] hover:bg-white hover:shadow-md"
                          >
                            {skill.customIcon === "react" ? (
                              <span
                                className="h-2.5 w-2.5 rounded-full"
                                style={{ backgroundColor: skill.color }}
                              />
                            ) : skill.customIcon === "ai" ? (
                              <Sparkles className="h-4 w-4 text-[#7c6cff]" />
                            ) : skill.customIcon === "css" ? (
                              <span className="h-2.5 w-2.5 rounded-full bg-[#2965F1]" />
                            ) : (
                              /* eslint-disable-next-line @next/next/no-img-element */
                              <img
                                src={`https://cdn.simpleicons.org/${skill.iconSlug}/${
                                  skill.color === "#FFFFFF"
                                    ? "0f172a"
                                    : skill.color.replace("#", "")
                                }`}
                                alt={skill.name}
                                className="h-4 w-4 object-contain"
                                loading="lazy"
                              />
                            )}
                            <span>{skill.name}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Infinite Tech Marquee Ribbon */}
                <div className="overflow-hidden rounded-2xl bg-slate-950 py-4 text-white shadow-xl">
                  <div className="animate-marquee flex items-center gap-8 font-mono text-xs uppercase tracking-[0.2em] text-slate-300">
                    {[0, 1].map((dup) => (
                      <div key={dup} className="flex items-center gap-8 pr-8">
                        {SKILL_GROUPS.flatMap((g) => g.items).map((item) => (
                          <span
                            key={`${dup}-${item.name}`}
                            className="inline-flex items-center gap-2.5"
                          >
                            <span className="h-1.5 w-1.5 rounded-full bg-[#2be6c8]" />
                            <span>{item.name}</span>
                          </span>
                        ))}
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === "analytics" && (
              <motion.div
                key="analytics-tab"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -14 }}
                transition={{ duration: 0.35 }}
                className="rounded-[28px] bg-white border border-slate-900/10 p-6 sm:p-8 shadow-[0_22px_55px_-22px_rgba(15,23,42,0.16)]"
              >
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
                  <div className="rounded-2xl bg-emerald-50 border border-emerald-200/80 p-5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-emerald-700 uppercase font-mono">
                        Đang xem trực tuyến
                      </span>
                      <Radio className="h-4 w-4 text-emerald-600 animate-pulse" />
                    </div>
                    <div className="mt-2 font-display text-4xl font-extrabold text-emerald-950 tabular-nums">
                      {analytics.liveViewers}
                    </div>
                    <p className="mt-1 text-xs text-emerald-700">
                      Đồng bộ tức thì qua Supabase Realtime Presence
                    </p>
                  </div>

                  <div className="rounded-2xl bg-indigo-50 border border-indigo-200/80 p-5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-indigo-700 uppercase font-mono">
                        Tổng khách 7 ngày
                      </span>
                      <Users className="h-4 w-4 text-indigo-600" />
                    </div>
                    <div className="mt-2 font-display text-4xl font-extrabold text-indigo-950 tabular-nums">
                      {analytics.visitors7d.toLocaleString("vi-VN")}
                    </div>
                    <p className="mt-1 text-xs text-indigo-700">
                      Số người tham quan duy nhất trong 7 ngày gần nhất
                    </p>
                  </div>

                  <div className="rounded-2xl bg-sky-50 border border-sky-200/80 p-5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-sky-700 uppercase font-mono">
                        Tham quan hôm nay
                      </span>
                      <BarChart3 className="h-4 w-4 text-sky-600" />
                    </div>
                    <div className="mt-2 font-display text-4xl font-extrabold text-sky-950 tabular-nums">
                      {analytics.todayVisitors.toLocaleString("vi-VN")}
                    </div>
                    <p className="mt-1 text-xs text-sky-700">
                      Tính theo múi giờ Việt Nam (GMT+7)
                    </p>
                  </div>
                </div>

                {/* Expanded 7-Day Column Chart */}
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-display text-base font-bold text-slate-900">
                      Biểu đồ lượt khách tham quan 7 ngày gần nhất
                    </h3>
                    <span className="font-mono text-[11px] text-slate-500">
                      Cập nhật trực tiếp từ Postgres
                    </span>
                  </div>
                  <div className="grid grid-cols-7 gap-2 sm:gap-4 items-end h-48 rounded-2xl bg-slate-50 border border-slate-200/80 p-4 sm:p-6">
                    {analytics.daily.map((day, idx) => {
                      const heightPct = Math.max(
                        10,
                        Math.round((day.count / maxDaily) * 100)
                      );
                      const isToday = idx === analytics.daily.length - 1;
                      return (
                        <div
                          key={day.date}
                          className="flex flex-col items-center justify-end h-full gap-2"
                        >
                          <span className="font-mono text-xs font-bold text-slate-700 tabular-nums">
                            {day.count}
                          </span>
                          <div className="w-full max-w-[44px] flex-1 flex items-end rounded-xl bg-slate-200/70 p-1">
                            <motion.div
                              initial={{ height: 0 }}
                              animate={{ height: `${heightPct}%` }}
                              transition={{
                                duration: 0.6,
                                delay: idx * 0.06,
                                ease: [0.22, 1, 0.36, 1],
                              }}
                              className={`w-full rounded-lg ${
                                isToday
                                  ? "bg-gradient-to-t from-[#2563eb] via-[#5b52ff] to-[#2be6c8]"
                                  : "bg-gradient-to-t from-slate-700 to-indigo-500"
                              }`}
                            />
                          </div>
                          <div className="text-center">
                            <p
                              className={`font-mono text-[11px] font-bold ${
                                isToday ? "text-[#2563eb]" : "text-slate-700"
                              }`}
                            >
                              {day.weekday}
                            </p>
                            <p className="font-mono text-[9.5px] text-slate-400">
                              {day.label}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* Project Details Modal */}
      <AnimatePresence>
        {selectedProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedProject(null)}
            className="fixed inset-0 z-[130] flex items-center justify-center bg-slate-950/75 backdrop-blur-md p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-xl overflow-hidden rounded-[28px] bg-white text-slate-900 shadow-2xl border border-slate-200"
            >
              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                aria-label="Đóng"
                className="absolute right-4 top-4 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-slate-950/70 text-white hover:bg-slate-950 transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>

              <div
                className="relative aspect-[2/1] w-full overflow-hidden"
                style={{
                  background: `linear-gradient(135deg, ${selectedProject.accentFrom}, ${selectedProject.accentTo})`,
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={selectedProject.ogImage}
                  alt={selectedProject.name}
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="p-6 sm:p-7">
                <div className="flex items-center gap-2 font-mono text-xs text-[#5b52ff] font-semibold">
                  <span>{selectedProject.category}</span>
                  <span>·</span>
                  <span>{selectedProject.year}</span>
                </div>
                <h3 className="mt-1 font-display text-2xl font-extrabold text-slate-950">
                  {selectedProject.name}
                </h3>
                <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">
                  {selectedProject.description}
                </p>

                <ul className="mt-4 space-y-2">
                  {selectedProject.highlights.map((h) => (
                    <li
                      key={h}
                      className="flex items-start gap-2 text-xs sm:text-sm text-slate-700"
                    >
                      <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#5b52ff] shrink-0" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-5 flex flex-wrap gap-1.5">
                  {selectedProject.tags.map((t) => (
                    <span
                      key={t}
                      className="rounded-lg bg-slate-100 px-2.5 py-1 font-mono text-xs font-medium text-slate-700"
                    >
                      {t}
                    </span>
                  ))}
                </div>

                <div className="mt-6 flex flex-wrap gap-3">
                  <a
                    href={selectedProject.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl bg-slate-950 px-5 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-slate-800 transition-colors"
                  >
                    <Github className="h-4 w-4" />
                    Xem mã nguồn GitHub
                  </a>
                  {selectedProject.liveUrl && (
                    <a
                      href={selectedProject.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#2563eb] to-[#5b52ff] px-5 py-2.5 text-xs sm:text-sm font-bold text-white hover:brightness-110 transition-all"
                    >
                      <ExternalLink className="h-4 w-4" />
                      Mở Live Demo
                    </a>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
