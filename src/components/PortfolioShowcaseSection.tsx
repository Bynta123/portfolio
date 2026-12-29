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
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Github,
  X,
} from "lucide-react";
import {
  PROJECTS,
  SKILL_GROUPS,
  type ProjectItem,
} from "@/data/portfolio";
import { BidirectionalReveal } from "./ScrollMotionSystem";
import {
  AnimeJsBrandIcon,
  Css3BrandIcon,
  ReactBrandIcon,
  RichIcon,
  WebGLBrandIcon,
  type RichIconName,
} from "./RichIcon";

interface PortfolioShowcaseSectionProps {
  activeTab: "projects" | "skills";
  onTabChange: (tab: "projects" | "skills") => void;
}

const TABS: {
  id: "projects" | "skills";
  label: string;
  icon: RichIconName;
}[] = [
  { id: "projects", label: "Dự án", icon: "folder" },
  { id: "skills", label: "Kỹ năng & Stack", icon: "laptop" },
];

export function PortfolioShowcaseSection({
  activeTab,
  onTabChange,
}: PortfolioShowcaseSectionProps) {
  const transitionRef = useRef<HTMLDivElement | null>(null);
  const carouselRef = useRef<HTMLDivElement | null>(null);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(
    null
  );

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

  return (
    <div id="portfolio" className="relative">
      {/* Scroll-Driven Kinetic Typography Wipe: Dark -> Light */}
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

      {/* Crisp Architectural Editorial Light Zone */}
      <section className="relative topo-light text-slate-900 pt-24 pb-16 sm:pt-28 sm:pb-24 px-4 sm:px-6 overflow-hidden">
        <div className="mx-auto max-w-6xl">
          <BidirectionalReveal direction="up" distance={26} className="flex flex-col items-center text-center mb-12">
            <span className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.26em] text-[#5b52ff] font-semibold">
              <RichIcon name="rocket" size={18} />
              02 · Sản phẩm &amp; Năng lực
            </span>
            <h2 className="mt-2 font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-950">
              Portfolio
            </h2>
            <p className="mt-3 max-w-xl text-sm sm:text-base text-slate-600">
              Tổng hợp các dự án thực tế trên GitHub của{" "}
              <strong className="text-slate-900">@Bynta123</strong> cùng bộ công
              nghệ mình thường xuyên sử dụng.
            </p>

            {/* Clean 2-Tab Switcher with Crisp 3D Icons */}
            <div className="mt-8 inline-flex flex-wrap justify-center gap-1.5 rounded-2xl bg-white/90 p-1.5 shadow-[0_12px_35px_-12px_rgba(15,23,42,0.14)] border border-slate-900/10 backdrop-blur-xl">
              {TABS.map((tab) => {
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => onTabChange(tab.id)}
                    className={`relative flex items-center gap-2 rounded-xl px-6 py-2.5 text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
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
                    <RichIcon name={tab.icon} size={18} className="relative z-10" />
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </BidirectionalReveal>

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

                <div
                  ref={carouselRef}
                  className="no-scrollbar flex gap-6 overflow-x-auto snap-x snap-mandatory pb-4 pt-2 px-1"
                >
                  {PROJECTS.map((project, idx) => (
                    <motion.article
                      key={project.id}
                      initial={{ opacity: 0, y: 28, filter: "blur(5px)" }}
                      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                      viewport={{ once: false, amount: 0.18 }}
                      transition={{
                        duration: 0.58,
                        delay: Math.min(idx, 3) * 0.06,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className="cinema-sheen group snap-start shrink-0 w-[86vw] sm:w-[360px] md:w-[375px] rounded-[24px] bg-white border border-slate-900/10 overflow-hidden shadow-[0_18px_45px_-20px_rgba(15,23,42,0.18)] transition-all duration-400 hover:-translate-y-2 hover:shadow-[0_28px_60px_-20px_rgba(91,82,255,0.28)]"
                    >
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
                          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-106"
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
                  {SKILL_GROUPS.map((group, gIdx) => (
                    <BidirectionalReveal
                      key={group.label}
                      direction="up"
                      delay={gIdx * 0.08}
                      className="cinema-sheen rounded-[24px] bg-white border border-slate-900/10 p-6 shadow-[0_15px_40px_-20px_rgba(15,23,42,0.14)]"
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
                              <ReactBrandIcon className="h-4 w-4 shrink-0" />
                            ) : skill.customIcon === "ai" ? (
                              <RichIcon name="wand" size={16} />
                            ) : skill.customIcon === "css" ? (
                              <Css3BrandIcon className="h-4 w-4 shrink-0" />
                            ) : skill.customIcon === "animejs" ? (
                              <AnimeJsBrandIcon className="h-4 w-4 shrink-0" />
                            ) : skill.customIcon === "webgl" ? (
                              <WebGLBrandIcon className="h-4 w-4 shrink-0" />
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
                    </BidirectionalReveal>
                  ))}
                </div>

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
