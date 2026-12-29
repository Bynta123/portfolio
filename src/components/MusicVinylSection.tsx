"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  BookOpen,
  Film,
  Headphones,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Volleyball,
} from "lucide-react";
import { HOBBIES, PLAYLIST } from "@/data/portfolio";

declare global {
  interface Window {
    YT?: {
      Player: new (
        id: string,
        opts: {
          height: string;
          width: string;
          videoId: string;
          playerVars?: Record<string, number>;
          events?: {
            onReady?: () => void;
            onStateChange?: (e: { data: number }) => void;
          };
        }
      ) => YTPlayer;
      PlayerState: {
        ENDED: number;
        PLAYING: number;
        PAUSED: number;
      };
    };
    onYouTubeIframeAPIReady?: () => void;
  }
}

interface YTPlayer {
  playVideo: () => void;
  pauseVideo: () => void;
  loadVideoById: (id: string) => void;
  getPlayerState: () => number;
  getCurrentTime: () => number;
  getDuration: () => number;
  seekTo: (sec: number, allowSeekAhead: boolean) => void;
  destroy?: () => void;
}

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec <= 0) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

const HOBBY_ICONS = {
  volleyball: Volleyball,
  film: Film,
  book: BookOpen,
  music: Headphones,
};

export function MusicVinylSection() {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [curTime, setCurTime] = useState(0);
  const [durTime, setDurTime] = useState(0);
  const [stackHovered, setStackHovered] = useState(false);

  const playerRef = useRef<YTPlayer | null>(null);
  const readyRef = useRef(false);
  const idxRef = useRef(0);

  useEffect(() => {
    idxRef.current = currentIdx;
  }, [currentIdx]);

  useEffect(() => {
    let disposed = false;

    const initPlayer = () => {
      if (disposed || !window.YT?.Player || playerRef.current) return;
      playerRef.current = new window.YT.Player("td-yt-player", {
        height: "0",
        width: "0",
        videoId: PLAYLIST[0].videoId,
        playerVars: { playsinline: 1, rel: 0, controls: 0 },
        events: {
          onReady: () => {
            readyRef.current = true;
          },
          onStateChange: (e) => {
            if (disposed || !window.YT) return;
            if (e.data === window.YT.PlayerState.PLAYING) {
              setIsPlaying(true);
            } else if (e.data === window.YT.PlayerState.PAUSED) {
              setIsPlaying(false);
            } else if (e.data === window.YT.PlayerState.ENDED) {
              const next = (idxRef.current + 1) % PLAYLIST.length;
              setCurrentIdx(next);
              playerRef.current?.loadVideoById(PLAYLIST[next].videoId);
            }
          },
        },
      });
    };

    if (window.YT?.Player) {
      initPlayer();
    } else {
      window.onYouTubeIframeAPIReady = initPlayer;
      if (!document.getElementById("yt-iframe-api-script")) {
        const script = document.createElement("script");
        script.id = "yt-iframe-api-script";
        script.src = "https://www.youtube.com/iframe_api";
        document.body.appendChild(script);
      }
    }

    const ticker = window.setInterval(() => {
      if (!readyRef.current || !playerRef.current) return;
      try {
        const c = playerRef.current.getCurrentTime?.() ?? 0;
        const d = playerRef.current.getDuration?.() ?? 0;
        setCurTime(c);
        setDurTime(d);
      } catch {
        // ignore transient player read errors
      }
    }, 450);

    return () => {
      disposed = true;
      window.clearInterval(ticker);
    };
  }, []);

  const selectTrack = (index: number, autoplay = true) => {
    const next = (index + PLAYLIST.length) % PLAYLIST.length;
    setCurrentIdx(next);
    setCurTime(0);
    setDurTime(0);
    if (readyRef.current && playerRef.current) {
      playerRef.current.loadVideoById(PLAYLIST[next].videoId);
      if (autoplay) {
        setIsPlaying(true);
      } else {
        playerRef.current.pauseVideo();
        setIsPlaying(false);
      }
    }
  };

  const togglePlay = () => {
    if (!readyRef.current || !playerRef.current) return;
    if (isPlaying) {
      playerRef.current.pauseVideo();
      setIsPlaying(false);
    } else {
      playerRef.current.playVideo();
      setIsPlaying(true);
    }
  };

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!readyRef.current || !playerRef.current || durTime <= 0) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    playerRef.current.seekTo(durTime * ratio, true);
  };

  const activeSong = PLAYLIST[currentIdx];
  const progressPct = durTime > 0 ? Math.min(100, (curTime / durTime) * 100) : 0;

  return (
    <section
      id="music"
      className="relative topo-dark py-24 sm:py-32 px-4 sm:px-6 overflow-hidden"
    >
      {/* Hidden YouTube audio iframe */}
      <div className="sr-only pointer-events-none" aria-hidden="true">
        <div id="td-yt-player" />
      </div>

      <div className="mx-auto max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{ duration: 0.6 }}
          className="mb-12 flex flex-col sm:flex-row sm:items-end justify-between gap-4"
        >
          <div>
            <span className="font-mono text-xs uppercase tracking-[0.26em] text-[#2be6c8]">
              04 · Âm nhạc &amp; Sở thích
            </span>
            <h2 className="mt-2 font-display text-3xl sm:text-5xl font-extrabold text-white">
              Vinyl Lounge &amp; Vibes
            </h2>
          </div>
          <p className="text-sm text-slate-400 max-w-sm">
            Góc nhạc quen thuộc trong những đêm code — rê chuột vào chồng đĩa để
            rút từng bài ra nghe thử.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Glossy Vinyl Player Card */}
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-7 rounded-[28px] border border-white/12 bg-gradient-to-br from-[#12162d]/90 via-[#0b0f20]/90 to-[#0d1624]/90 p-6 sm:p-8 backdrop-blur-xl shadow-2xl"
          >
            <div className="flex flex-col sm:flex-row items-center gap-6">
              {/* Spinning Vinyl Disc */}
              <div className="relative h-32 w-32 shrink-0 rounded-full overflow-hidden border-4 border-white/12 bg-[#141722] shadow-[0_18px_45px_-12px_rgba(0,0,0,0.85)]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`https://img.youtube.com/vi/${activeSong.videoId}/hqdefault.jpg`}
                  alt={activeSong.title}
                  className={`h-full w-full object-cover ${
                    isPlaying ? "vinyl-spinning" : "scale-[1.42]"
                  }`}
                />
                {/* Vinyl grooves */}
                <div
                  className="pointer-events-none absolute inset-0 rounded-full opacity-55 mix-blend-multiply"
                  style={{
                    background:
                      "repeating-radial-gradient(circle at 50% 50%, rgba(0,0,0,0.38) 0px, rgba(0,0,0,0.38) 1px, transparent 1px, transparent 5px)",
                  }}
                />
                {/* Center spindle */}
                <div className="pointer-events-none absolute left-1/2 top-1/2 h-7 w-7 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#090b12] ring-2 ring-white/20" />
              </div>

              {/* Track Info + Controls */}
              <div className="min-w-0 flex-1 w-full text-center sm:text-left">
                <div className="inline-flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.18em] text-[#2be6c8]">
                  <span className="flex items-end gap-[2.5px] h-4">
                    {[0.1, 0.35, 0, 0.5].map((delay, i) => (
                      <i
                        key={i}
                        style={{ animationDelay: `${delay}s` }}
                        className={`block w-[3px] rounded-full bg-[#2be6c8] ${
                          isPlaying ? "eq-bar-playing" : "h-1 opacity-40"
                        }`}
                      />
                    ))}
                  </span>
                  <span>{isPlaying ? "Đang phát nhạc" : "Sẵn sàng phát"}</span>
                </div>

                <h3 className="mt-1.5 font-display text-2xl font-extrabold text-white truncate">
                  {activeSong.title}
                </h3>
                <p className="text-sm text-slate-400 truncate">
                  {activeSong.artist}
                </p>

                {/* Seekable Progress */}
                <div className="mt-4 flex items-center gap-3">
                  <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                    {formatTime(curTime)}
                  </span>
                  <div
                    onClick={handleSeek}
                    title="Nhấn để tua"
                    className="h-1.5 flex-1 rounded-full bg-white/10 overflow-hidden cursor-pointer"
                  >
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#7c6cff] to-[#2be6c8] transition-[width] duration-300"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                  <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                    {formatTime(durTime)}
                  </span>
                </div>

                {/* Playback Controls */}
                <div className="mt-4 flex items-center justify-center sm:justify-start gap-3">
                  <button
                    type="button"
                    onClick={() => selectTrack(currentIdx - 1, true)}
                    aria-label="Bài trước"
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-white/12 bg-white/[0.05] text-slate-300 hover:border-[#7c6cff] hover:text-white transition-all cursor-pointer"
                  >
                    <SkipBack className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={togglePlay}
                    aria-label={isPlaying ? "Tạm dừng" : "Phát nhạc"}
                    className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-r from-[#7c6cff] to-[#2be6c8] text-[#05070e] shadow-[0_12px_30px_-8px_rgba(124,108,255,0.75)] transition-transform hover:scale-107 cursor-pointer"
                  >
                    {isPlaying ? (
                      <Pause className="h-5 w-5 fill-current" />
                    ) : (
                      <Play className="h-5 w-5 fill-current ml-0.5" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => selectTrack(currentIdx + 1, true)}
                    aria-label="Bài tiếp theo"
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-white/12 bg-white/[0.05] text-slate-300 hover:border-[#7c6cff] hover:text-white transition-all cursor-pointer"
                  >
                    <SkipForward className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Interactive Book-Spine Stacked Playlist (Signature Original Feature Upgraded!) */}
            <div className="mt-7 pt-6 border-t border-white/10">
              <div className="flex items-center justify-between mb-3">
                <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-slate-400">
                  Playlist · Rê chuột để rút đĩa
                </span>
                <span className="font-mono text-[11px] text-[#2be6c8]">
                  {PLAYLIST.length} bài hát
                </span>
              </div>

              <div
                onMouseEnter={() => setStackHovered(true)}
                onMouseLeave={() => setStackHovered(false)}
                className="relative space-y-2 transition-all duration-500"
              >
                {PLAYLIST.map((track, idx) => {
                  const active = idx === currentIdx;
                  const lean = (idx % 2 === 0 ? -1 : 1) * (1.2 + idx * 0.35);
                  return (
                    <motion.button
                      key={track.videoId}
                      type="button"
                      onClick={() => selectTrack(idx, true)}
                      animate={{
                        rotate: stackHovered ? 0 : lean * 0.65,
                        marginTop: idx === 0 ? 0 : stackHovered ? 10 : -4,
                      }}
                      whileHover={{ x: 18, scale: 1.02 }}
                      transition={{
                        type: "spring",
                        stiffness: 320,
                        damping: 26,
                      }}
                      className={`relative w-full flex items-center gap-3 rounded-2xl border p-3 pl-5 text-left overflow-hidden cursor-pointer shadow-xl ${
                        active
                          ? "border-[#2be6c8]/60 bg-[#12182d] z-20"
                          : "border-white/10 bg-[#0d1122]/95 hover:border-[#7c6cff]/60"
                      }`}
                      style={{ zIndex: active ? 25 : PLAYLIST.length - idx }}
                    >
                      {/* Colored Book Spine */}
                      <span
                        className="absolute left-0 top-2 bottom-2 w-1.5 rounded-r-full"
                        style={{ background: track.spine }}
                      />
                      <span className="font-mono text-[11px] text-slate-500 w-5">
                        0{idx + 1}
                      </span>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={`https://img.youtube.com/vi/${track.videoId}/mqdefault.jpg`}
                        alt={track.title}
                        loading="lazy"
                        className="h-10 w-10 rounded-lg object-cover shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-bold text-white truncate">
                          {track.title}
                        </p>
                        <p className="text-xs text-slate-400 truncate">
                          {track.artist}
                        </p>
                      </div>
                      <span
                        className={`flex h-8 w-8 items-center justify-center rounded-full shrink-0 ${
                          active
                            ? "bg-gradient-to-r from-[#7c6cff] to-[#2be6c8] text-[#05070e]"
                            : "bg-white/[0.06] text-slate-300"
                        }`}
                      >
                        {active && isPlaying ? (
                          <Pause className="h-3.5 w-3.5 fill-current" />
                        ) : (
                          <Play className="h-3.5 w-3.5 fill-current ml-0.5" />
                        )}
                      </span>
                    </motion.button>
                  );
                })}
              </div>
            </div>
          </motion.div>

          {/* Right: 4 Hobbies Bento Cards */}
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-4"
          >
            {HOBBIES.map((hobby, idx) => {
              const Icon = HOBBY_ICONS[hobby.icon];
              return (
                <motion.div
                  key={hobby.label}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.45, delay: idx * 0.08 }}
                  whileHover={{ y: -6, scale: 1.02 }}
                  className="rounded-[24px] border border-white/10 bg-white/[0.035] p-6 backdrop-blur-xl transition-colors hover:border-white/25"
                >
                  <div
                    className="flex h-12 w-12 items-center justify-center rounded-2xl mb-4"
                    style={{ backgroundColor: hobby.bg, color: hobby.color }}
                  >
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="font-display text-base font-bold text-white">
                    {hobby.label}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                    {hobby.desc}
                  </p>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
