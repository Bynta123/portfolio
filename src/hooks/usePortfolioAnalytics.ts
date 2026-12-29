"use client";

import { useEffect, useRef, useState } from "react";
import { getSupabaseBrowserClient } from "@/lib/supabase";
import type { AnalyticsPayload, DailyVisitPoint } from "@/app/api/analytics/route";

function getOrCreateToken(storage: Storage, key: string): string {
  try {
    const existing = storage.getItem(key);
    if (existing && existing.length >= 12) return existing;
    const created =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID().replace(/-/g, "")
        : `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 14)}`;
    storage.setItem(key, created);
    return created;
  } catch {
    return `anon_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
  }
}

export interface PortfolioAnalyticsState {
  liveViewers: number;
  visitors7d: number;
  todayVisitors: number;
  daily: DailyVisitPoint[];
  realtimeConnected: boolean;
  loading: boolean;
}

export function usePortfolioAnalytics(): PortfolioAnalyticsState {
  const [realtimeCount, setRealtimeCount] = useState<number>(0);
  const [onlineFallback, setOnlineFallback] = useState<number>(1);
  const [visitors7d, setVisitors7d] = useState<number>(1);
  const [todayVisitors, setTodayVisitors] = useState<number>(1);
  const [daily, setDaily] = useState<DailyVisitPoint[]>([]);
  const [realtimeConnected, setRealtimeConnected] = useState(false);
  const [loading, setLoading] = useState(true);

  const tokensRef = useRef<{ visitorKey: string; sessionId: string } | null>(null);

  useEffect(() => {
    const visitorKey = getOrCreateToken(window.localStorage, "td_portfolio_visitor_v2");
    const sessionId = getOrCreateToken(window.sessionStorage, "td_portfolio_session_v2");
    tokensRef.current = { visitorKey, sessionId };

    let disposed = false;

    const sendHeartbeat = async () => {
      if (disposed) return;
      try {
        const res = await fetch("/api/analytics", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ visitorKey, sessionId }),
          cache: "no-store",
        });
        if (!res.ok) return;
        const data = (await res.json()) as AnalyticsPayload;
        if (disposed) return;
        setOnlineFallback(Math.max(data.onlineFallback ?? 1, 1));
        setVisitors7d(Math.max(data.visitors7d ?? 1, 1));
        setTodayVisitors(data.todayVisitors ?? 1);
        setDaily(data.daily ?? []);
        setLoading(false);
      } catch {
        if (!disposed) setLoading(false);
      }
    };

    void sendHeartbeat();

    const interval = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void sendHeartbeat();
      }
    }, 35_000);

    // Supabase Realtime Presence for 0ms live viewer updates
    const supabase = getSupabaseBrowserClient();
    let channel: ReturnType<NonNullable<typeof supabase>["channel"]> | null = null;

    if (supabase) {
      channel = supabase.channel("portfolio-live-viewers", {
        config: {
          presence: {
            key: sessionId,
          },
        },
      });

      const syncPresence = () => {
        if (!channel || disposed) return;
        const state = channel.presenceState();
        const count = Object.keys(state).length;
        if (count > 0) {
          setRealtimeCount(count);
        }
      };

      channel
        .on("presence", { event: "sync" }, syncPresence)
        .on("presence", { event: "join" }, syncPresence)
        .on("presence", { event: "leave" }, syncPresence)
        .subscribe(async (status) => {
          if (disposed) return;
          if (status === "SUBSCRIBED") {
            setRealtimeConnected(true);
            await channel?.track({
              sessionId,
              online_at: new Date().toISOString(),
            });
          } else if (status === "CLOSED" || status === "CHANNEL_ERROR") {
            setRealtimeConnected(false);
          }
        });
    }

    return () => {
      disposed = true;
      window.clearInterval(interval);
      if (channel && supabase) {
        void channel.untrack();
        void supabase.removeChannel(channel);
      }
    };
  }, []);

  const liveViewers = Math.max(
    realtimeConnected && realtimeCount > 0 ? realtimeCount : onlineFallback,
    1
  );

  return {
    liveViewers,
    visitors7d,
    todayVisitors,
    daily,
    realtimeConnected,
    loading,
  };
}
