"use client";

import { ArrowUp } from "lucide-react";
import { PROFILE } from "@/data/portfolio";
import { useSceneTransition } from "./SceneTransitionProvider";

export function Footer() {
  const { navigateToSection } = useSceneTransition();

  return (
    <footer className="relative bg-[#04060c] border-t border-white/8 pt-14 pb-16 overflow-hidden">
      {/* Kinetic Outro Marquee */}
      <div className="overflow-hidden opacity-20 select-none mb-10">
        <div className="animate-marquee font-display text-5xl sm:text-7xl font-extrabold tracking-tight text-white whitespace-nowrap">
          <span className="mx-6">ĐỖ TIẾN ĐẠT · PORTFOLIO 2026</span>
          <span className="mx-6 text-[#2be6c8]">BYNTA123</span>
          <span className="mx-6">NEXT.JS · MOTION · SUPABASE</span>
          <span className="mx-6">ĐỖ TIẾN ĐẠT · PORTFOLIO 2026</span>
          <span className="mx-6 text-[#7c6cff]">IST1LM1KSH3R</span>
          <span className="mx-6">NEXT.JS · MOTION · SUPABASE</span>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        <p className="text-xs sm:text-sm text-slate-400 text-center sm:text-left">
          © 2026{" "}
          <strong className="text-white">{PROFILE.fullName}</strong> (
          {PROFILE.handle}) · Xây dựng với Next.js, Framer Motion, Lenis &amp;
          Supabase Realtime.
        </p>

        <button
          type="button"
          onClick={() => navigateToSection("home", "BACK TO TOP")}
          className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-4 py-2 text-xs font-semibold text-slate-300 hover:border-[#2be6c8] hover:text-white transition-all cursor-pointer"
        >
          <ArrowUp className="h-3.5 w-3.5" />
          Lên đầu trang
        </button>
      </div>
    </footer>
  );
}
