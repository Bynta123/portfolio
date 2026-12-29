"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  Code2,
  Copy,
  Flame,
  Github,
  Heart,
  Mail,
  MessageSquareHeart,
  Music,
  Radio,
  Send,
  Sparkles,
  Users,
} from "lucide-react";
import { PROFILE } from "@/data/portfolio";
import type { PortfolioAnalyticsState } from "@/hooks/usePortfolioAnalytics";
import type {
  GuestbookEntry,
  GuestbookMood,
} from "@/app/api/guestbook/route";
import { useSceneTransition } from "./SceneTransitionProvider";

interface ContactGuestbookSectionProps {
  analytics: PortfolioAnalyticsState;
}

const MOODS: {
  id: GuestbookMood;
  label: string;
  emoji: string;
  icon: typeof Sparkles;
  color: string;
}[] = [
  { id: "spark", label: "Ấn tượng", emoji: "✨", icon: Sparkles, color: "#7c6cff" },
  { id: "fire", label: "Quá cháy", emoji: "🔥", icon: Flame, color: "#f97316" },
  { id: "heart", label: "Yêu thích", emoji: "❤️", icon: Heart, color: "#ff5d8f" },
  { id: "code", label: "Code đỉnh", emoji: "💻", icon: Code2, color: "#2be6c8" },
  { id: "music", label: "Chill", emoji: "🎵", icon: Music, color: "#38bdf8" },
];

const MOOD_EMOJI_MAP: Record<GuestbookMood, string> = {
  spark: "✨",
  fire: "🔥",
  heart: "❤️",
  code: "💻",
  music: "🎵",
};

function formatDateVi(iso: string): string {
  try {
    return new Intl.DateTimeFormat("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    }).format(new Date(iso));
  } catch {
    return "";
  }
}

export function ContactGuestbookSection({
  analytics,
}: ContactGuestbookSectionProps) {
  const { showToast } = useSceneTransition();

  const [entries, setEntries] = useState<GuestbookEntry[]>([]);
  const [totalEntries, setTotalEntries] = useState(0);
  const [loadingEntries, setLoadingEntries] = useState(true);

  const [authorName, setAuthorName] = useState("");
  const [message, setMessage] = useState("");
  const [mood, setMood] = useState<GuestbookMood>("spark");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);

  useEffect(() => {
    fetch("/api/guestbook", { cache: "no-store" })
      .then((r) => r.json())
      .then((res: { entries?: GuestbookEntry[]; total?: number }) => {
        if (Array.isArray(res.entries)) {
          setEntries(res.entries);
          setTotalEntries(res.total ?? res.entries.length);
        }
      })
      .catch(() => {})
      .finally(() => setLoadingEntries(false));
  }, []);

  const handleCopyEmail = () => {
    navigator.clipboard?.writeText(PROFILE.email).catch(() => {});
    setCopiedEmail(true);
    showToast("Đã sao chép địa chỉ email!");
    window.setTimeout(() => setCopiedEmail(false), 2000);
  };

  const handleCopyDiscord = () => {
    navigator.clipboard?.writeText(PROFILE.discordId).catch(() => {});
    showToast("Đã sao chép Discord ID!");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const trimmedName = authorName.trim();
    const trimmedMessage = message.trim();
    if (!trimmedName || trimmedMessage.length < 2) {
      setErrorMsg("Vui lòng nhập tên và lời nhắn (tối thiểu 2 ký tự).");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/guestbook", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          authorName: trimmedName,
          message: trimmedMessage,
          mood,
        }),
      });
      const data = (await res.json()) as {
        entry?: GuestbookEntry;
        error?: string;
      };
      if (!res.ok || !data.entry) {
        setErrorMsg(data.error ?? "Không thể gửi lời nhắn, vui lòng thử lại.");
        return;
      }
      setEntries((prev) => [data.entry!, ...prev]);
      setTotalEntries((n) => n + 1);
      setAuthorName("");
      setMessage("");
      showToast("Đã gửi lời nhắn lên sổ lưu bút!");
    } catch {
      setErrorMsg("Lỗi kết nối mạng, vui lòng thử lại.");
    } finally {
      setSubmitting(false);
    }
  };

  const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
    PROFILE.email
  )}`;

  return (
    <section
      id="contact"
      className="relative topo-dark pt-28 pb-24 sm:pt-32 sm:pb-32 px-4 sm:px-6 overflow-hidden"
    >
      <div className="mx-auto max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-14"
        >
          <span className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.26em] text-[#2be6c8]">
            <MessageSquareHeart className="h-3.5 w-3.5" />
            05 · Kết nối &amp; Sổ lưu bút
          </span>
          <h2 className="mt-2 font-display text-4xl sm:text-5xl font-extrabold text-white">
            Liên Hệ &amp; Guestbook
          </h2>
          <p className="mt-3 max-w-xl mx-auto text-sm sm:text-base text-slate-400">
            Muốn trao đổi dự án, thực tập hoặc đơn giản là để lại một lời chào
            trên portfolio của mình? Kết nối ngay bên dưới nhé!
          </p>
        </motion.div>

        {/* 2-Column Layout Inspired by Video Frames 00:37–00:41 */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT: Direct Email, Live Telemetry Summary & Find Me Socials */}
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-5 space-y-6"
          >
            {/* Direct Email Box */}
            <div className="rounded-[26px] border border-white/12 bg-white/[0.035] p-6 backdrop-blur-xl">
              <h3 className="font-display text-xl font-bold text-white">
                Gửi Email Trực Tiếp
              </h3>
              <p className="mt-1.5 text-xs sm:text-sm text-slate-400">
                Phản hồi nhanh nhất qua Gmail — sao chép hoặc mở ngay khung soạn
                thư.
              </p>

              <div className="mt-4 flex items-center gap-2 rounded-xl border border-white/12 bg-black/35 p-1.5 pl-3.5">
                <span className="font-mono text-xs text-slate-200 truncate flex-1">
                  {PROFILE.email}
                </span>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-2 text-xs font-semibold text-white hover:bg-white/20 transition-colors cursor-pointer shrink-0"
                >
                  {copiedEmail ? (
                    <Check className="h-3.5 w-3.5 text-[#2be6c8]" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  <span>{copiedEmail ? "Đã chép" : "Chép"}</span>
                </button>
              </div>

              <a
                href={gmailUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#5b52ff] via-[#7c6cff] to-[#2be6c8] py-3 text-sm font-bold text-[#05070e] shadow-[0_12px_30px_-8px_rgba(124,108,255,0.65)] transition-all hover:brightness-110 hover:scale-[1.01]"
              >
                <Mail className="h-4 w-4" />
                Mở Gmail &amp; Soạn Thư
              </a>
            </div>

            {/* Find Me Social Stack */}
            <div className="rounded-[26px] border border-white/12 bg-white/[0.035] p-6 backdrop-blur-xl">
              <h3 className="font-display text-lg font-bold text-white mb-4">
                Tìm mình trên các nền tảng
              </h3>
              <div className="space-y-2.5">
                <a
                  href={PROFILE.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 transition-all hover:border-[#7c6cff]/70 hover:bg-white/[0.07]"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#161b22] text-white border border-white/10">
                      <Github className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-sm font-bold text-white">GitHub</p>
                      <p className="font-mono text-[11px] text-slate-400">
                        {PROFILE.handle} · 7 repositories
                      </p>
                    </div>
                  </div>
                  <span className="text-xs text-slate-400">↗</span>
                </a>

                <a
                  href={PROFILE.spotifyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 transition-all hover:border-emerald-400/70 hover:bg-white/[0.07]"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1ED760] text-[#051209] font-bold text-sm">
                      ♫
                    </span>
                    <div>
                      <p className="text-sm font-bold text-white">Spotify</p>
                      <p className="font-mono text-[11px] text-slate-400">
                        Playlist &amp; gu nhạc cá nhân
                      </p>
                    </div>
                  </div>
                  <span className="text-xs text-slate-400">↗</span>
                </a>

                <a
                  href={PROFILE.tiktokUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 transition-all hover:border-[#ff5d8f]/70 hover:bg-white/[0.07]"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-black text-white border border-white/15 font-bold text-xs">
                      TT
                    </span>
                    <div>
                      <p className="text-sm font-bold text-white">TikTok</p>
                      <p className="font-mono text-[11px] text-slate-400">
                        @_hellomnnhen_
                      </p>
                    </div>
                  </div>
                  <span className="text-xs text-slate-400">↗</span>
                </a>

                <button
                  type="button"
                  onClick={handleCopyDiscord}
                  className="w-full flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-left transition-all hover:border-[#5865F2]/70 hover:bg-white/[0.07] cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#5865F2] text-white font-bold text-xs">
                      DC
                    </span>
                    <div>
                      <p className="text-sm font-bold text-white">Discord ID</p>
                      <p className="font-mono text-[11px] text-slate-400">
                        {PROFILE.discordId}
                      </p>
                    </div>
                  </div>
                  <Copy className="h-3.5 w-3.5 text-slate-400" />
                </button>
              </div>
            </div>

            {/* Compact Live Telemetry Pill Card */}
            <div className="rounded-2xl border border-white/10 bg-gradient-to-r from-emerald-500/10 via-[#7c6cff]/10 to-[#2be6c8]/10 px-5 py-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <Radio className="h-4 w-4 text-emerald-400 animate-pulse" />
                <div>
                  <p className="font-display text-lg font-extrabold text-white tabular-nums leading-none">
                    {analytics.liveViewers} đang xem
                  </p>
                  <p className="text-[11px] text-slate-400">Trực tuyến ngay lúc này</p>
                </div>
              </div>
              <div className="h-8 w-px bg-white/10" />
              <div className="flex items-center gap-2.5">
                <Users className="h-4 w-4 text-[#2be6c8]" />
                <div>
                  <p className="font-display text-lg font-extrabold text-white tabular-nums leading-none">
                    {analytics.visitors7d.toLocaleString("vi-VN")} khách
                  </p>
                  <p className="text-[11px] text-slate-400">Trong 7 ngày qua</p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* RIGHT: Interactive Guestbook Wall (Supabase Postgres) */}
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-7 space-y-6"
          >
            {/* Write Comment Form */}
            <form
              onSubmit={handleSubmit}
              className="rounded-[26px] border border-white/12 bg-white/[0.035] p-6 sm:p-7 backdrop-blur-xl space-y-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-display text-xl font-bold text-white">
                  Viết lời nhắn (Guestbook)
                </h3>
                <span className="font-mono text-[11px] text-[#2be6c8]">
                  Lưu trực tiếp lên Supabase
                </span>
              </div>

              <div>
                <label
                  htmlFor="gb-name"
                  className="block text-xs font-semibold text-slate-300 mb-1.5"
                >
                  Tên của bạn
                </label>
                <input
                  id="gb-name"
                  type="text"
                  maxLength={50}
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  placeholder="Ví dụ: Minh Khôi, Dev Friend..."
                  className="w-full rounded-xl border border-white/12 bg-black/40 px-4 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none focus:border-[#2be6c8] transition-colors"
                />
              </div>

              <div>
                <label
                  htmlFor="gb-message"
                  className="block text-xs font-semibold text-slate-300 mb-1.5"
                >
                  Cảm nhận hoặc lời chào
                </label>
                <textarea
                  id="gb-message"
                  rows={3}
                  maxLength={400}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Để lại vài dòng nhận xét về portfolio hoặc gửi lời chào tới Tiến Đạt..."
                  className="w-full resize-none rounded-xl border border-white/12 bg-black/40 px-4 py-3 text-sm text-white placeholder:text-slate-500 outline-none focus:border-[#2be6c8] transition-colors"
                />
              </div>

              {/* Mood Picker */}
              <div>
                <span className="block text-xs font-semibold text-slate-300 mb-2">
                  Chọn cảm xúc
                </span>
                <div className="flex flex-wrap gap-2">
                  {MOODS.map((m) => {
                    const selected = mood === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setMood(m.id)}
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                          selected
                            ? "border-[#2be6c8] bg-[#2be6c8]/15 text-white scale-105"
                            : "border-white/10 bg-white/[0.03] text-slate-400 hover:text-white"
                        }`}
                      >
                        <span>{m.emoji}</span>
                        <span>{m.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {errorMsg && (
                <p className="text-xs font-medium text-rose-400">{errorMsg}</p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#2563eb] via-[#5b52ff] to-[#2be6c8] py-3 text-sm font-bold text-white shadow-[0_14px_34px_-10px_rgba(91,82,255,0.65)] transition-all hover:brightness-110 disabled:opacity-60 cursor-pointer"
              >
                <Send className="h-4 w-4" />
                <span>{submitting ? "Đang gửi..." : "Gửi lời nhắn"}</span>
              </button>
            </form>

            {/* Live Comments Feed */}
            <div className="rounded-[26px] border border-white/12 bg-white/[0.035] p-6 backdrop-blur-xl">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-display text-lg font-bold text-white">
                  Lời nhắn từ khách ghé thăm{" "}
                  <span className="font-mono text-sm text-[#2be6c8]">
                    ({totalEntries})
                  </span>
                </h3>
              </div>

              <div className="space-y-3 max-h-[340px] overflow-y-auto pr-1">
                {loadingEntries ? (
                  <p className="text-xs text-slate-500 py-4 text-center">
                    Đang tải sổ lưu bút...
                  </p>
                ) : entries.length === 0 ? (
                  <p className="text-xs text-slate-500 py-4 text-center">
                    Hãy là người đầu tiên để lại lời nhắn!
                  </p>
                ) : (
                  <AnimatePresence initial={false}>
                    {entries.map((item) => (
                      <motion.div
                        key={item.id}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="rounded-2xl border border-white/8 bg-black/30 p-4"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#7c6cff]/30 to-[#2be6c8]/25 border border-white/15 text-sm">
                              {MOOD_EMOJI_MAP[item.mood] ?? "✨"}
                            </span>
                            <span className="text-sm font-bold text-white truncate">
                              {item.author_name}
                            </span>
                          </div>
                          <span className="font-mono text-[10.5px] text-slate-500 shrink-0">
                            {formatDateVi(item.created_at)}
                          </span>
                        </div>
                        <p className="mt-2 pl-10 text-xs sm:text-sm text-slate-300 leading-relaxed whitespace-pre-wrap break-words">
                          {item.message}
                        </p>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
