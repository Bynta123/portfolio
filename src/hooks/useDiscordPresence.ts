"use client";

import { useEffect, useState } from "react";
import { PROFILE } from "@/data/portfolio";

export interface DiscordBadge {
  id?: string;
  description?: string;
  badge_image: string;
}

export interface DiscordActivity {
  name: string;
  prefix: string;
  detail: string;
  imageUrl: string;
  partyText: string;
  startedAt?: number;
}

export interface LiveSpotifyTrack {
  trackId: string;
  song: string;
  artist: string;
  album: string;
  albumArtUrl: string;
  start: number;
  end: number;
}

export interface DiscordPresenceState {
  displayName: string;
  username: string;
  avatarUrl: string;
  bannerUrl: string;
  decorationUrl: string | null;
  status: "online" | "idle" | "dnd" | "offline";
  customStatus: { emojiUrl?: string; emojiText?: string; text?: string } | null;
  clan: { tag: string; imageUrl?: string } | null;
  badges: DiscordBadge[];
  activity: DiscordActivity | null;
  spotify: LiveSpotifyTrack | null;
}

const DEFAULT_STATE: DiscordPresenceState = {
  displayName: PROFILE.shortName,
  username: PROFILE.handle,
  avatarUrl: "https://cdn.discordapp.com/embed/avatars/0.png",
  bannerUrl: PROFILE.manualBannerUrl,
  decorationUrl: null,
  status: "offline",
  customStatus: null,
  clan: null,
  badges: [],
  activity: null,
  spotify: null,
};

interface LanyardActivity {
  type: number;
  name?: string;
  state?: string;
  details?: string;
  application_id?: string;
  emoji?: { id?: string; name?: string; animated?: boolean };
  assets?: { large_image?: string; small_image?: string };
  party?: { size?: number[] };
  timestamps?: { start?: number };
}

interface LanyardSpotify {
  track_id?: string;
  song?: string;
  artist?: string;
  album?: string;
  album_art_url?: string;
  timestamps?: { start?: number; end?: number };
}

interface LanyardData {
  discord_status?: "online" | "idle" | "dnd" | "offline";
  listening_to_spotify?: boolean;
  spotify?: LanyardSpotify | null;
  discord_user?: {
    id: string;
    username?: string;
    avatar?: string;
    banner?: string;
    discriminator?: string;
  };
  activities?: LanyardActivity[];
}

function parseLanyard(
  data: LanyardData,
  prev: DiscordPresenceState
): DiscordPresenceState {
  const u = data.discord_user;
  let avatarUrl = prev.avatarUrl;
  let bannerUrl = prev.bannerUrl;
  let username = prev.username;

  if (u) {
    if (u.avatar) {
      const ext = u.avatar.startsWith("a_") ? "gif" : "png";
      avatarUrl = `https://cdn.discordapp.com/avatars/${u.id}/${u.avatar}.${ext}?size=256`;
    }
    if (u.banner) {
      const ext = u.banner.startsWith("a_") ? "gif" : "png";
      bannerUrl = `https://cdn.discordapp.com/banners/${u.id}/${u.banner}.${ext}?size=600`;
    }
    if (u.username) {
      username = `@${u.username}`;
    }
  }

  const activities = data.activities ?? [];
  const customAct = activities.find((a) => a.type === 4);
  let customStatus: DiscordPresenceState["customStatus"] = null;
  if (customAct && (customAct.state || customAct.emoji?.name)) {
    customStatus = {
      text: customAct.state,
      emojiUrl: customAct.emoji?.id
        ? `https://cdn.discordapp.com/emojis/${customAct.emoji.id}.${
            customAct.emoji.animated ? "gif" : "png"
          }`
        : undefined,
      emojiText: !customAct.emoji?.id ? customAct.emoji?.name : undefined,
    };
  }

  const mainAct = activities.find((a) => [0, 1, 2, 3].includes(a.type));
  let activity: DiscordActivity | null = null;
  if (mainAct) {
    const prefix =
      mainAct.type === 0
        ? "Đang chơi"
        : mainAct.type === 1
          ? "Đang stream"
          : mainAct.type === 2
            ? "Đang nghe"
            : "Đang xem";
    const key = mainAct.assets?.large_image ?? mainAct.assets?.small_image;
    let imageUrl = "https://cdn.discordapp.com/embed/avatars/0.png";
    if (key) {
      if (key.startsWith("mp:external/")) {
        imageUrl = `https://media.discordapp.net/external/${key.slice(12)}`;
      } else if (mainAct.application_id) {
        imageUrl = `https://cdn.discordapp.com/app-assets/${mainAct.application_id}/${key}.png`;
      }
    }
    const partySize = mainAct.party?.size;
    const partyText =
      Array.isArray(partySize) && partySize.length >= 2
        ? `${partySize[0]}/${partySize[1]} người`
        : "";
    activity = {
      name: mainAct.name ?? "",
      prefix,
      detail: [mainAct.details, mainAct.state].filter(Boolean).join(" · "),
      imageUrl,
      partyText,
      startedAt: mainAct.timestamps?.start,
    };
  }

  let spotify: LiveSpotifyTrack | null = null;
  if (data.listening_to_spotify && data.spotify?.song && data.spotify?.track_id) {
    spotify = {
      trackId: data.spotify.track_id,
      song: data.spotify.song,
      artist: data.spotify.artist ?? "",
      album: data.spotify.album ?? "",
      albumArtUrl: data.spotify.album_art_url ?? "",
      start: data.spotify.timestamps?.start ?? Date.now(),
      end: data.spotify.timestamps?.end ?? Date.now() + 180_000,
    };
  }

  return {
    ...prev,
    username,
    avatarUrl,
    bannerUrl,
    status: data.discord_status ?? "offline",
    customStatus,
    activity,
    spotify,
  };
}

export function useDiscordPresence(): DiscordPresenceState {
  const [state, setState] = useState<DiscordPresenceState>(DEFAULT_STATE);

  useEffect(() => {
    let disposed = false;
    let socket: WebSocket | null = null;
    let hb: number | null = null;
    let reconnectTimer: number | null = null;

    fetch(`https://api.lanyard.rest/v1/users/${PROFILE.discordId}`)
      .then((r) => r.json())
      .then((res: { success?: boolean; data?: LanyardData }) => {
        if (!disposed && res?.success && res.data) {
          setState((prev) => parseLanyard(res.data!, prev));
        }
      })
      .catch(() => {});

    fetch("/api/discord-profile")
      .then((r) => r.json())
      .then(
        (res: {
          success?: boolean;
          data?: {
            profile?: {
              display_name?: string;
              username?: string;
              avatar_image?: string;
              avatar_decoration_image?: string;
              clan?: { tag?: string; clan_image?: string };
              badges?: DiscordBadge[];
            };
          };
        }) => {
          if (disposed || !res?.success || !res.data?.profile) return;
          const p = res.data.profile;
          setState((prev) => ({
            ...prev,
            displayName: p.display_name || p.username || prev.displayName,
            avatarUrl:
              prev.avatarUrl.includes("embed/avatars") && p.avatar_image
                ? p.avatar_image
                : prev.avatarUrl,
            decorationUrl: p.avatar_decoration_image ?? prev.decorationUrl,
            clan: p.clan?.tag
              ? { tag: p.clan.tag, imageUrl: p.clan.clan_image }
              : prev.clan,
            badges: Array.isArray(p.badges) ? p.badges : prev.badges,
          }));
        }
      )
      .catch(() => {});

    const connect = () => {
      if (disposed) return;
      try {
        socket = new WebSocket("wss://api.lanyard.rest/socket");
        socket.onopen = () => {
          socket?.send(
            JSON.stringify({ op: 2, d: { subscribe_to_id: PROFILE.discordId } })
          );
        };
        socket.onmessage = (event) => {
          if (disposed) return;
          try {
            const payload = JSON.parse(event.data) as {
              op: number;
              t?: string;
              d?: LanyardData & { heartbeat_interval?: number };
            };
            if (payload.op === 1) {
              if (hb) window.clearInterval(hb);
              hb = window.setInterval(() => {
                if (socket?.readyState === WebSocket.OPEN) {
                  socket.send(JSON.stringify({ op: 3 }));
                }
              }, payload.d?.heartbeat_interval ?? 30_000);
            }
            if (
              (payload.t === "INIT_STATE" || payload.t === "PRESENCE_UPDATE") &&
              payload.d
            ) {
              setState((prev) => parseLanyard(payload.d!, prev));
            }
          } catch {
            // ignore malformed socket messages
          }
        };
        socket.onclose = () => {
          if (hb) window.clearInterval(hb);
          if (!disposed) {
            reconnectTimer = window.setTimeout(connect, 6000);
          }
        };
        socket.onerror = () => {
          socket?.close();
        };
      } catch {
        // ignore websocket errors
      }
    };

    connect();

    return () => {
      disposed = true;
      if (hb) window.clearInterval(hb);
      if (reconnectTimer) window.clearTimeout(reconnectTimer);
      socket?.close();
    };
  }, []);

  return state;
}
