"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { motion, useScroll, useSpring, useTransform } from "framer-motion";
import {
  ArrowUpRight,
  ListMusic,
  Play,
} from "lucide-react";
import {
  HOBBIES,
  PROFILE,
  SPOTIFY_RECENT_ARTISTS,
  SPOTIFY_TOP_TRACKS,
} from "@/data/portfolio";
import type { LiveSpotifyTrack } from "@/hooks/useDiscordPresence";
import { BidirectionalReveal } from "./ScrollMotionSystem";
import { RichIcon } from "./RichIcon";

interface MusicVinylSectionProps {
  liveSpotify: LiveSpotifyTrack | null;
}

function SpotifyLogo({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0Zm5.52 17.34a.75.75 0 0 1-1.03.25c-2.82-1.72-6.36-2.11-10.54-1.16a.75.75 0 1 1-.33-1.46c4.58-1.04 8.5-.6 11.65 1.32.36.22.47.68.25 1.05Zm1.47-3.27a.94.94 0 0 1-1.29.31c-3.23-1.99-8.15-2.56-11.97-1.4a.94.94 0 1 1-.55-1.8c4.37-1.32 9.8-.68 13.5 1.6.44.27.58.85.31 1.29Zm.13-3.4C15.98 8.4 9.9 8.2 6.34 9.3a1.12 1.12 0 1 1-.66-2.15c4.1-1.25 10.9-1 15.15 1.55a1.13 1.13 0 0 1-1.71 1.47Z" />
    </svg>
  );
}

export function MusicVinylSection({ liveSpotify }: MusicVinylSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [selectedEmbed, setSelectedEmbed] = useState<
    { type: "playlist" } | { type: "track"; id: string; title: string }
  >({ type: "playlist" });

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });
  const smoothScroll = useSpring(scrollYProgress, {
    stiffness: 130,
    damping: 26,
    restDelta: 0.0005,
  });
  const studioY = useTransform(smoothScroll, [0, 1], [22, -22]);
  const hobbiesY = useTransform(smoothScroll, [0, 1], [-18, 22]);

  const [spotifyProgress, setSpotifyProgress] = useState(0);

  useEffect(() => {
    if (!liveSpotify) return;
    const update = () => {
      const total = Math.max(1, liveSpotify.end - liveSpotify.start);
      const elapsed = Math.max(0, Date.now() - liveSpotify.start);
      setSpotifyProgress(Math.min(100, (elapsed / total) * 100));
    };
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, [liveSpotify]);

  const embedUrl =
    selectedEmbed.type === "playlist"
      ? `https://open.spotify.com/embed/playlist/${PROFILE.spotifyPlaylistId}?utm_source=generator&theme=0`
      : `https://open.spotify.com/embed/track/${selectedEmbed.id}?utm_source=generator&theme=0`;

  return (
    <section
      id="music"
      ref={sectionRef}
      className="relative topo-dark pt-28 pb-24 sm:pt-32 sm:pb-32 px-4 sm:px-6 overflow-hidden"
    >
      <div className="pointer-events-none absolute top-16 left-1/4 h-[340px] w-[420px] rounded-full bg-[#1ED760]/10 blur-[140px]" />
      <div className="pointer-events-none absolute bottom-12 right-1/4 h-[320px] w-[420px] rounded-full bg-[#7c6cff]/12 blur-[140px]" />

      <div className="mx-auto max-w-6xl relative z-10">
        {/* Header — Bidirectional Focus Reveal */}
        <BidirectionalReveal
          direction="up"
          distance={26}
          className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-5"
        >
          <div>
            <span className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.26em] text-[#1ED760]">
              <SpotifyLogo className="h-3.5 w-3.5" />
              04 · Spotify &amp; Sở thích cá nhân
            </span>
            <h2 className="mt-2 font-display text-3xl sm:text-5xl font-extrabold text-white">
              Âm Nhạc &amp; Đam Mê
            </h2>
          </div>

          <a
            href={PROFILE.spotifyPlaylistUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex items-center gap-2.5 self-start md:self-auto rounded-full border border-[#1ED760]/35 bg-[#1ED760]/12 px-5 py-2.5 text-xs font-bold text-[#1ED760] backdrop-blur-xl transition-all hover:bg-[#1ED760] hover:text-[#041208] hover:scale-105"
          >
            <SpotifyLogo className="h-4 w-4" />
            <span>
              Mở Playlist &quot;{PROFILE.spotifyPlaylistName}&quot; (133 bài)
            </span>
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </a>
        </BidirectionalReveal>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-stretch">
          {/* LEFT: SPOTIFY MUSIC STUDIO WITH REAL ALBUM ARTWORK */}
          <motion.div
            style={{ y: studioY }}
            className="lg:col-span-7 will-change-transform"
          >
            <BidirectionalReveal
              direction="left"
              distance={26}
              className="flex h-full flex-col gap-5 rounded-[30px] border border-white/12 bg-gradient-to-br from-[#0e1623]/92 via-[#090e1c]/95 to-[#0b1322]/92 p-5 sm:p-7 backdrop-blur-2xl shadow-[0_28px_75px_-25px_rgba(0,0,0,0.85)]"
            >
            {liveSpotify ? (
              <div className="relative overflow-hidden rounded-2xl border border-[#1ED760]/35 bg-gradient-to-r from-[#1ED760]/18 via-[#12261e]/80 to-[#0c1424]/90 p-4">
                <div className="flex items-center gap-4">
                  <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl ring-2 ring-[#1ED760]/50 shadow-lg">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={liveSpotify.albumArtUrl}
                      alt={liveSpotify.song}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-widest text-[#1ED760]">
                      <span className="flex items-end gap-[2px] h-3">
                        {[0.1, 0.35, 0, 0.5].map((d, i) => (
                          <i
                            key={i}
                            style={{ animationDelay: `${d}s` }}
                            className="block w-[2.5px] rounded-full bg-[#1ED760] eq-bar-playing"
                          />
                        ))}
                      </span>
                      <span>Đang nghe trực tiếp trên Spotify</span>
                    </div>
                    <p className="mt-1 font-display text-base font-extrabold text-white truncate">
                      {liveSpotify.song}
                    </p>
                    <p className="text-xs text-slate-300 truncate">
                      {liveSpotify.artist}
                    </p>
                    <div className="mt-2 h-1 w-full rounded-full bg-white/10 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#1ED760] transition-[width] duration-700"
                        style={{ width: `${spotifyProgress}%` }}
                      />
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedEmbed({
                        type: "track",
                        id: liveSpotify.trackId,
                        title: liveSpotify.song,
                      })
                    }
                    className="shrink-0 rounded-full bg-[#1ED760] px-3 py-1.5 text-[11px] font-bold text-[#041208] hover:brightness-110 transition-all cursor-pointer"
                  >
                    Nghe cùng
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3">
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#1ED760]/15 border border-[#1ED760]/30">
                    <RichIcon
                      name="disc"
                      size={28}
                      className="animate-[spin_9s_linear_infinite]"
                    />
                  </span>
                  <div>
                    <p className="text-sm font-bold text-white">
                      Spotify · T.Đạt —{" "}
                      <span className="text-[#1ED760]">
                        {PROFILE.spotifyPlaylistName}
                      </span>
                    </p>
                    <p className="font-mono text-[11px] text-slate-400">
                      Chọn bài hay nghe bên dưới hoặc phát thẳng danh sách 133 bài
                    </p>
                  </div>
                </div>

                {selectedEmbed.type === "track" && (
                  <button
                    type="button"
                    onClick={() => setSelectedEmbed({ type: "playlist" })}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#1ED760]/40 bg-[#1ED760]/12 px-3 py-1.5 text-[11px] font-bold text-[#1ED760] hover:bg-[#1ED760] hover:text-[#041208] transition-colors cursor-pointer"
                  >
                    <ListMusic className="h-3.5 w-3.5" />
                    Xem cả Playlist
                  </button>
                )}
              </div>
            )}

            {/* Official Dark Interactive Spotify Embed Player */}
            <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#121212] shadow-inner">
              <iframe
                key={embedUrl}
                src={embedUrl}
                width="100%"
                height={selectedEmbed.type === "playlist" ? "352" : "152"}
                allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                loading="lazy"
                title="Spotify Player của Đỗ Tiến Đạt"
                className="block w-full border-0 transition-all duration-300"
              />
            </div>

            {/* 8 Real Top Spotify Tracks With Real Album Cover Art */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.16em] text-slate-400">
                  <SpotifyLogo className="h-3.5 w-3.5 text-[#1ED760]" />
                  Bài nghe nhiều trên Spotify
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedEmbed({ type: "playlist" })}
                  className={`font-mono text-[11px] transition-colors cursor-pointer ${
                    selectedEmbed.type === "playlist"
                      ? "text-[#1ED760] font-bold"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  Full Playlist (133)
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {SPOTIFY_TOP_TRACKS.map((track) => {
                  const isActive =
                    selectedEmbed.type === "track" &&
                    selectedEmbed.id === track.id;
                  return (
                    <button
                      key={track.id}
                      type="button"
                      onClick={() =>
                        setSelectedEmbed({
                          type: "track",
                          id: track.id,
                          title: track.title,
                        })
                      }
                      className={`group relative flex items-center gap-3 rounded-xl border p-2 text-left transition-all duration-300 cursor-pointer overflow-hidden ${
                        isActive
                          ? "border-[#1ED760]/70 bg-[#1ED760]/12 shadow-[0_0_24px_-6px_rgba(30,215,96,0.45)]"
                          : "border-white/8 bg-white/[0.025] hover:border-white/25 hover:bg-white/[0.06] hover:-translate-y-0.5"
                      }`}
                    >
                      {/* Real Spotify Album Cover Art + Play/Equalizer Overlay */}
                      <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-[#141722] ring-1 ring-white/10 shadow-md">
                        <Image
                          src={track.cover}
                          alt={track.title}
                          fill
                          sizes="48px"
                          unoptimized
                          className="object-cover transition-transform duration-500 group-hover:scale-110"
                        />
                        <div
                          className={`absolute inset-0 flex items-center justify-center transition-opacity duration-200 ${
                            isActive
                              ? "bg-black/55 opacity-100"
                              : "bg-black/50 opacity-0 group-hover:opacity-100"
                          }`}
                        >
                          {isActive ? (
                            <span className="flex items-end gap-[2px] h-3.5">
                              {[0.1, 0.35, 0].map((d, i) => (
                                <i
                                  key={i}
                                  style={{ animationDelay: `${d}s` }}
                                  className="block w-[2.5px] rounded-full bg-[#1ED760] eq-bar-playing"
                                />
                              ))}
                            </span>
                          ) : (
                            <Play className="h-4 w-4 fill-white text-white ml-0.5" />
                          )}
                        </div>
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold text-white truncate">
                          {track.title}
                        </p>
                        <p className="text-[11px] text-slate-400 truncate mt-0.5">
                          {track.artist}
                        </p>
                      </div>

                      <span
                        className="shrink-0 rounded-full px-2 py-0.5 font-mono text-[9.5px] font-semibold border border-white/10"
                        style={{
                          color: track.accent,
                          backgroundColor: `${track.accent}18`,
                        }}
                      >
                        {track.tag}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Recently Played Spotify Artists Marquee */}
            <div className="pt-3 border-t border-white/8 overflow-hidden">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-slate-500 mb-2.5">
                Nghệ sĩ hay nghe gần đây trên Spotify
              </p>
              <div className="overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
                <div className="animate-marquee flex items-center gap-2.5">
                  {[0, 1].map((dup) => (
                    <div key={dup} className="flex items-center gap-2.5 pr-2.5">
                      {SPOTIFY_RECENT_ARTISTS.map((artist) => (
                        <span
                          key={`${dup}-${artist}`}
                          className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[11px] font-medium text-slate-300 whitespace-nowrap"
                        >
                          {artist}
                        </span>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            </div>
            </BidirectionalReveal>
          </motion.div>

          {/* RIGHT: HOBBIES BENTO WITH REALISTIC 3D RENDERED ICONS */}
          <motion.div
            style={{ y: hobbiesY }}
            className="lg:col-span-5 flex flex-col justify-between gap-4 will-change-transform"
          >
            <BidirectionalReveal
              direction="right"
              distance={24}
              className="rounded-[24px] border border-white/10 bg-white/[0.03] px-5 py-4 backdrop-blur-xl"
            >
              <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#2be6c8]">
                Ngoài giờ code
              </p>
              <h3 className="mt-1 font-display text-xl sm:text-2xl font-extrabold text-white">
                Sở Thích &amp; Năng Lượng
              </h3>
              <p className="mt-1 text-xs text-slate-400">
                Những điều giữ lửa sáng tạo và cân bằng nhịp sống hằng ngày.
              </p>
            </BidirectionalReveal>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3.5 flex-1">
              {HOBBIES.map((hobby, idx) => (
                <motion.div
                  key={hobby.label}
                  initial={{ opacity: 0, y: 20, filter: "blur(5px)" }}
                  whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  viewport={{ once: false, amount: 0.2 }}
                  transition={{
                    duration: 0.52,
                    delay: idx * 0.07,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  whileHover={{ y: -4, scale: 1.015 }}
                  className={`cinema-sheen group relative overflow-hidden rounded-[22px] border border-white/10 bg-[#0b1020]/90 p-5 backdrop-blur-xl transition-all duration-300 ${hobby.borderHover}`}
                >
                  <div
                    className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${hobby.gradient} opacity-45 group-hover:opacity-100 transition-opacity duration-500`}
                  />

                  <div className="relative z-10 flex items-start gap-4">
                    {/* Realistic 3D Rendered Icon */}
                    <div
                      className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-white/12 bg-white/[0.05] p-2 shadow-lg transition-all duration-300 group-hover:scale-110 group-hover:-rotate-6"
                      style={{
                        boxShadow: `0 12px 28px -10px ${hobby.color}55`,
                      }}
                    >
                      <Image
                        src={hobby.iconImage}
                        alt={hobby.label}
                        width={44}
                        height={44}
                        unoptimized
                        className="h-10 w-10 object-contain drop-shadow-[0_6px_12px_rgba(0,0,0,0.45)]"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="font-display text-base font-bold text-white">
                          {hobby.label}
                        </h4>
                        <span
                          className="rounded-full px-2 py-0.5 font-mono text-[9px] font-bold tracking-wider"
                          style={{
                            color: hobby.color,
                            backgroundColor: `${hobby.color}18`,
                          }}
                        >
                          {hobby.tag}
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-300/85">
                        {hobby.desc}
                      </p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
