"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  Copy,
  Mail,
  Send,
} from "lucide-react";
import { PROFILE } from "@/data/portfolio";
import type {
  GuestbookEntry,
  GuestbookMood,
} from "@/app/api/guestbook/route";
import { useSceneTransition } from "./SceneTransitionProvider";
import { BidirectionalReveal } from "./ScrollMotionSystem";
import { RichIcon } from "./RichIcon";

// Minimal editorial category tags (no cheesy system emojis!) — maps cleanly to existing Postgres enum
const NOTE_TAGS: {
  id: GuestbookMood;
  label: string;
  dot: string;
  avatarBg: string;
  ring: string;
}[] = [
  {
    id: "spark",
    label: "Ghé thăm",
    dot: "#a78bfa",
    avatarBg: "from-[#4c3ec7] to-[#7c6cff]",
    ring: "border-[#a78bfa]/60 bg-[#7c6cff]/15 text-white",
  },
  {
    id: "fire",
    label: "Ấn tượng",
    dot: "#fb923c",
    avatarBg: "from-[#c2410c] to-[#f97316]",
    ring: "border-[#fb923c]/60 bg-[#f97316]/15 text-white",
  },
  {
    id: "heart",
    label: "Yêu thích",
    dot: "#fb7185",
    avatarBg: "from-[#be123c] to-[#f43f5e]",
    ring: "border-[#fb7185]/60 bg-[#f43f5e]/15 text-white",
  },
  {
    id: "code",
    label: "Bàn về code",
    dot: "#2be6c8",
    avatarBg: "from-[#0f766e] to-[#14b8a6]",
    ring: "border-[#2be6c8]/60 bg-[#2be6c8]/15 text-white",
  },
  {
    id: "music",
    label: "Âm nhạc",
    dot: "#1ED760",
    avatarBg: "from-[#15803d] to-[#1ED760]",
    ring: "border-[#1ED760]/60 bg-[#1ED760]/15 text-white",
  },
];

const TAG_MAP: Record<GuestbookMood, (typeof NOTE_TAGS)[number]> =
  Object.fromEntries(NOTE_TAGS.map((t) => [t.id, t])) as Record<
    GuestbookMood,
    (typeof NOTE_TAGS)[number]
  >;

function getInitials(name: string): string {
  const parts = name
    .trim()
    .replace(/\([^)]*\)/g, "")
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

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

/* Official Brand SVG Icons */
function GitHubBrandIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="#ffffff" className="h-5 w-5">
      <path d="M12 .5C5.73.5.98 5.24.98 11.52c0 5.02 3.26 9.28 7.77 10.79.57.1.78-.25.78-.55v-2.1c-3.16.69-3.83-1.36-3.83-1.36-.52-1.31-1.26-1.66-1.26-1.66-1.03-.71.08-.7.08-.7 1.14.08 1.74 1.17 1.74 1.17 1.01 1.73 2.65 1.23 3.3.94.1-.74.4-1.23.72-1.51-2.53-.29-5.18-1.26-5.18-5.63 0-1.24.45-2.26 1.17-3.05-.12-.29-.51-1.45.11-3.02 0 0 .96-.31 3.14 1.16a10.9 10.9 0 0 1 5.72 0c2.18-1.47 3.14-1.16 3.14-1.16.62 1.57.23 2.73.11 3.02.73.79 1.17 1.81 1.17 3.05 0 4.38-2.66 5.34-5.2 5.62.41.35.77 1.04.77 2.1v3.11c0 .3.21.66.79.55 4.5-1.51 7.76-5.77 7.76-10.79C23.02 5.24 18.27.5 12 .5Z" />
    </svg>
  );
}

function SpotifyBrandIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="#1ED760" className="h-5 w-5">
      <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0Zm5.52 17.34a.75.75 0 0 1-1.03.25c-2.82-1.72-6.36-2.11-10.54-1.16a.75.75 0 1 1-.33-1.46c4.58-1.04 8.5-.6 11.65 1.32.36.22.47.68.25 1.05Zm1.47-3.27a.94.94 0 0 1-1.29.31c-3.23-1.99-8.15-2.56-11.97-1.4a.94.94 0 1 1-.55-1.8c4.37-1.32 9.8-.68 13.5 1.6.44.27.58.85.31 1.29Zm.13-3.4C15.98 8.4 9.9 8.2 6.34 9.3a1.12 1.12 0 1 1-.66-2.15c4.1-1.25 10.9-1 15.15 1.55a1.13 1.13 0 0 1-1.71 1.47Z" />
    </svg>
  );
}

function TikTokBrandIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5">
      <path
        fill="#25F4EE"
        d="M16.6 2.5c.45 2.15 1.95 3.85 4.1 4.15v3.1c-1.5 0-2.9-.5-4.1-1.3v6.55c0 3.45-2.75 6-6.1 6-3.4 0-6-2.75-6-6s2.7-6 6-6c.35 0 .65.05.95.1v3.2c-.3-.1-.6-.15-.95-.15-1.6 0-2.9 1.3-2.9 2.85 0 1.6 1.3 2.9 2.9 2.9 1.65 0 3-1.3 3-2.9V2.5h3.1Z"
      />
      <path
        fill="#FE2C55"
        opacity="0.82"
        d="M17.3 3.2c.45 2.15 1.95 3.85 4.1 4.15v3.1c-1.5 0-2.9-.5-4.1-1.3v6.55c0 3.45-2.75 6-6.1 6-1.4 0-2.7-.45-3.75-1.25.65.2 1.3.3 1.95.3 1.65 0 3-1.3 3-2.9V3.2h4.9Z"
      />
      <path
        fill="#ffffff"
        d="M16.6 2.5c.2.95.65 1.85 1.3 2.55-.85-.7-1.45-1.55-1.7-2.55h.4Zm-2.7 12.5c0 1.6-1.3 2.9-3 2.9-.75 0-1.45-.3-1.95-.75.5.3 1.1.45 1.75.45 1.6 0 2.9-1.3 2.9-2.9V3.2h.3V15Z"
      />
    </svg>
  );
}

function DiscordBrandIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="#ffffff" className="h-5 w-5">
      <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994.021-.041.001-.09-.041-.106a13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028ZM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418Zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418Z" />
    </svg>
  );
}

function GmailBrandIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5">
      <path
        fill="#4285F4"
        d="M2.5 6.8v11.7c0 .83.67 1.5 1.5 1.5h2.5v-8.4L2.5 6.8Z"
      />
      <path
        fill="#34A853"
        d="M17.5 20H20c.83 0 1.5-.67 1.5-1.5V6.8l-4 4.8V20Z"
      />
      <path
        fill="#FBBC05"
        d="M17.5 11.6V6.2l4-2.2v2.8l-4 4.8Z"
      />
      <path
        fill="#EA4335"
        d="M6.5 11.6 12 15.7l5.5-4.1V6.2L12 10.3 6.5 6.2v5.4Z"
      />
      <path
        fill="#C5221F"
        d="M2.5 4c0-.83.95-1.3 1.62-.8L6.5 5v1.2L2.5 6.8V4Z"
      />
      <path
        fill="#FBBC05"
        d="M21.5 4c0-.83-.95-1.3-1.62-.8L17.5 5v1.2l4 .6V4Z"
      />
    </svg>
  );
}

export function ContactGuestbookSection() {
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

  const socialPlatforms = [
    {
      name: "GitHub",
      sub: `${PROFILE.handle} · 7 repositories`,
      href: PROFILE.githubUrl,
      iconBg: "bg-[#161b22] border-white/15",
      glowColor: "rgba(167, 139, 250, 0.25)",
      borderHover: "hover:border-[#a78bfa]/70",
      shadowHover: "hover:shadow-[0_14px_34px_-12px_rgba(124,108,255,0.55)]",
      icon: <GitHubBrandIcon />,
    },
    {
      name: "Spotify",
      sub: `T.Đạt · Playlist "${PROFILE.spotifyPlaylistName}"`,
      href: PROFILE.spotifyUrl,
      iconBg: "bg-[#091f12] border-[#1ED760]/30",
      glowColor: "rgba(30, 215, 96, 0.24)",
      borderHover: "hover:border-[#1ED760]/70",
      shadowHover: "hover:shadow-[0_14px_34px_-12px_rgba(30,215,96,0.5)]",
      icon: <SpotifyBrandIcon />,
    },
    {
      name: "TikTok",
      sub: "@_hellomnnhen_",
      href: PROFILE.tiktokUrl,
      iconBg: "bg-[#0c0d12] border-white/15",
      glowColor: "rgba(254, 44, 85, 0.24)",
      borderHover: "hover:border-[#FE2C55]/70",
      shadowHover: "hover:shadow-[0_14px_34px_-12px_rgba(254,44,85,0.48)]",
      icon: <TikTokBrandIcon />,
    },
    {
      name: "Gmail",
      sub: PROFILE.email,
      href: gmailUrl,
      iconBg: "bg-white/95 border-white/25",
      glowColor: "rgba(234, 67, 53, 0.22)",
      borderHover: "hover:border-[#EA4335]/70",
      shadowHover: "hover:shadow-[0_14px_34px_-12px_rgba(234,67,53,0.45)]",
      icon: <GmailBrandIcon />,
    },
  ];

  return (
    <section
      id="contact"
      className="relative topo-dark pt-28 pb-24 sm:pt-32 sm:pb-32 px-4 sm:px-6 overflow-hidden"
    >
      <div className="mx-auto max-w-6xl">
        <BidirectionalReveal direction="up" distance={26} className="text-center mb-14">
          <span className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.26em] text-[#2be6c8]">
            <RichIcon name="memo" size={18} />
            05 · Kết nối &amp; Sổ lưu bút
          </span>
          <h2 className="mt-2 font-display text-4xl sm:text-5xl font-extrabold text-white">
            Liên Hệ &amp; Guestbook
          </h2>
          <p className="mt-3 max-w-xl mx-auto text-sm sm:text-base text-slate-400">
            Muốn trao đổi dự án, thực tập hoặc đơn giản là để lại một lời chào
            trên portfolio của mình? Kết nối ngay bên dưới nhé!
          </p>
        </BidirectionalReveal>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT: Direct Email & Authentic Brand Social Cards */}
          <BidirectionalReveal
            direction="left"
            distance={28}
            className="lg:col-span-5 space-y-6"
          >
            <div className="cinema-sheen rounded-[26px] border border-white/12 bg-white/[0.035] p-6 backdrop-blur-xl">
              <div className="flex items-center gap-2.5">
                <RichIcon name="envelope" size={26} />
                <h3 className="font-display text-xl font-bold text-white">
                  Gửi Email Trực Tiếp
                </h3>
              </div>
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

            <div className="rounded-[26px] border border-white/12 bg-white/[0.035] p-6 backdrop-blur-xl">
              <h3 className="font-display text-lg font-bold text-white mb-4">
                Tìm mình trên các nền tảng
              </h3>
              <div className="space-y-3">
                {socialPlatforms.map((item) => (
                  <a
                    key={item.name}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`group relative flex items-center justify-between overflow-hidden rounded-2xl border border-white/10 bg-[#0b0f1e]/85 px-4 py-3.5 transition-all duration-300 hover:-translate-y-1 ${item.borderHover} ${item.shadowHover}`}
                  >
                    <div
                      className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                      style={{
                        background: `radial-gradient(280px circle at 15% 50%, ${item.glowColor}, transparent 72%)`,
                      }}
                    />

                    <div className="relative z-10 flex items-center gap-3.5 min-w-0">
                      <span
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border shadow-md transition-all duration-300 group-hover:scale-112 group-hover:-rotate-6 ${item.iconBg}`}
                      >
                        {item.icon}
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-white group-hover:translate-x-0.5 transition-transform">
                          {item.name}
                        </p>
                        <p className="font-mono text-[11px] text-slate-400 truncate">
                          {item.sub}
                        </p>
                      </div>
                    </div>

                    <ArrowUpRight className="relative z-10 h-4 w-4 text-slate-400 transition-all duration-300 group-hover:text-white group-hover:translate-x-1 group-hover:-translate-y-1 shrink-0" />
                  </a>
                ))}

                <button
                  type="button"
                  onClick={handleCopyDiscord}
                  className="group relative w-full flex items-center justify-between overflow-hidden rounded-2xl border border-white/10 bg-[#0b0f1e]/85 px-4 py-3.5 text-left transition-all duration-300 hover:-translate-y-1 hover:border-[#5865F2]/80 hover:shadow-[0_14px_34px_-12px_rgba(88,101,242,0.55)] cursor-pointer"
                >
                  <div
                    className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                    style={{
                      background:
                        "radial-gradient(280px circle at 15% 50%, rgba(88, 101, 242, 0.28), transparent 72%)",
                    }}
                  />
                  <div className="relative z-10 flex items-center gap-3.5">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#5865F2] border border-white/15 shadow-md transition-all duration-300 group-hover:scale-112 group-hover:rotate-6">
                      <DiscordBrandIcon />
                    </span>
                    <div>
                      <p className="text-sm font-bold text-white group-hover:translate-x-0.5 transition-transform">
                        Discord
                      </p>
                      <p className="font-mono text-[11px] text-slate-400">
                        ID: {PROFILE.discordId}
                      </p>
                    </div>
                  </div>
                  <span className="relative z-10 inline-flex items-center gap-1 rounded-lg bg-white/[0.06] px-2.5 py-1 font-mono text-[10px] text-slate-300 group-hover:bg-[#5865F2] group-hover:text-white transition-colors">
                    <Copy className="h-3 w-3" />
                    Chép
                  </span>
                </button>
              </div>
            </div>
          </BidirectionalReveal>

          {/* RIGHT: Clean Minimal Designer Guestbook (No Cheesy Emojis!) */}
          <BidirectionalReveal
            direction="right"
            distance={28}
            className="lg:col-span-7 space-y-6"
          >
            <form
              onSubmit={handleSubmit}
              className="cinema-sheen rounded-[26px] border border-white/12 bg-white/[0.035] p-6 sm:p-7 backdrop-blur-xl space-y-4"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <RichIcon name="memo" size={24} />
                  <h3 className="font-display text-xl font-bold text-white">
                    Viết lời nhắn (Guestbook)
                  </h3>
                </div>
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
                  placeholder="Nhập tên của bạn..."
                  className="w-full rounded-xl border border-white/12 bg-black/40 px-4 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none focus:border-[#2be6c8] transition-colors"
                />
              </div>

              <div>
                <label
                  htmlFor="gb-message"
                  className="block text-xs font-semibold text-slate-300 mb-1.5"
                >
                  Nội dung lời nhắn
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

              {/* Clean Minimal Editorial Tag Selector (Zero Cheesy Emojis) */}
              <div>
                <span className="block text-xs font-semibold text-slate-300 mb-2">
                  Chủ đề
                </span>
                <div className="flex flex-wrap gap-2">
                  {NOTE_TAGS.map((tag) => {
                    const selected = mood === tag.id;
                    return (
                      <button
                        key={tag.id}
                        type="button"
                        onClick={() => setMood(tag.id)}
                        className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                          selected
                            ? tag.ring
                            : "border-white/10 bg-white/[0.03] text-slate-400 hover:border-white/20 hover:text-slate-200"
                        }`}
                      >
                        <span
                          className="h-2 w-2 rounded-full shrink-0"
                          style={{
                            backgroundColor: tag.dot,
                            boxShadow: selected
                              ? `0 0 10px ${tag.dot}`
                              : "none",
                          }}
                        />
                        <span>{tag.label}</span>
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

            {/* Compact Guestbook Feed: Clean Monogram Initials Avatars + 2 Latest Visible + Inner Scroll */}
            <div className="rounded-[26px] border border-white/12 bg-white/[0.035] p-6 backdrop-blur-xl">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-display text-lg font-bold text-white">
                  Lời nhắn từ khách ghé thăm{" "}
                  <span className="font-mono text-sm text-[#2be6c8]">
                    ({totalEntries})
                  </span>
                </h3>
                {entries.length > 2 && (
                  <span className="font-mono text-[10.5px] text-slate-400">
                    2 mới nhất · Cuộn xem thêm
                  </span>
                )}
              </div>

              <div
                data-lenis-prevent
                className="guestbook-scroll space-y-3 max-h-[214px] overflow-y-auto pr-1.5"
              >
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
                    {entries.map((item, idx) => {
                      const tagMeta = TAG_MAP[item.mood] ?? TAG_MAP.spark;
                      return (
                        <motion.div
                          key={item.id}
                          initial={{ opacity: 0, y: 12 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0 }}
                          className={`rounded-2xl border p-3.5 transition-colors ${
                            idx < 2
                              ? "border-white/12 bg-black/35"
                              : "border-white/8 bg-black/25"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2.5 min-w-0">
                              {/* Sleek Initials Monogram Avatar */}
                              <span
                                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${tagMeta.avatarBg} text-[11px] font-bold tracking-tight text-white shadow-sm ring-1 ring-white/15`}
                              >
                                {getInitials(item.author_name)}
                              </span>
                              <span className="text-sm font-bold text-white truncate">
                                {item.author_name}
                              </span>
                              <span className="hidden sm:inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[10px] font-medium text-slate-300">
                                <span
                                  className="h-1.5 w-1.5 rounded-full"
                                  style={{ backgroundColor: tagMeta.dot }}
                                />
                                {tagMeta.label}
                              </span>
                            </div>
                            <span className="font-mono text-[10.5px] text-slate-500 shrink-0">
                              {formatDateVi(item.created_at)}
                            </span>
                          </div>
                          <p className="mt-1.5 pl-10 text-xs sm:text-[13px] text-slate-300 leading-relaxed whitespace-pre-wrap break-words">
                            {item.message}
                          </p>
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>
                )}
              </div>

              {entries.length > 2 && (
                <div className="mt-3 pt-2.5 border-t border-white/8 flex items-center justify-center gap-1.5 font-mono text-[10.5px] text-slate-400">
                  <ChevronDown className="h-3.5 w-3.5 text-[#2be6c8] animate-bounce" />
                  <span>
                    Cuộn xuống trong khung để xem {entries.length - 2} lời nhắn
                    cũ hơn
                  </span>
                </div>
              )}
            </div>
          </BidirectionalReveal>
        </div>
      </div>
    </section>
  );
}
