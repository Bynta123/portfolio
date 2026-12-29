import { NextResponse } from "next/server";
import { metric } from "@vercel/functions";
import { createSupabaseServerClient } from "@/lib/supabase";

export interface DailyVisitPoint {
  date: string;
  label: string;
  weekday: string;
  count: number;
}

export interface AnalyticsPayload {
  onlineFallback: number;
  visitors7d: number;
  todayVisitors: number;
  daily: DailyVisitPoint[];
  updatedAt: string;
  source: "supabase" | "fallback";
}

const VN_TZ = "Asia/Ho_Chi_Minh";
const WEEKDAY_VI = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];

function getVietnamDateString(offsetDays = 0): string {
  const now = new Date();
  now.setUTCDate(now.getUTCDate() + offsetDays);
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: VN_TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);

  const y = parts.find((p) => p.type === "year")?.value ?? "2026";
  const m = parts.find((p) => p.type === "month")?.value ?? "01";
  const d = parts.find((p) => p.type === "day")?.value ?? "01";
  return `${y}-${m}-${d}`;
}

function buildLast7Dates(): { date: string; label: string; weekday: string }[] {
  const result: { date: string; label: string; weekday: string }[] = [];
  for (let offset = -6; offset <= 0; offset++) {
    const dateStr = getVietnamDateString(offset);
    const [y, m, d] = dateStr.split("-").map(Number);
    const utcDate = new Date(Date.UTC(y, m - 1, d));
    const weekday = WEEKDAY_VI[utcDate.getUTCDay()];
    result.push({
      date: dateStr,
      label: `${String(d).padStart(2, "0")}/${String(m).padStart(2, "0")}`,
      weekday,
    });
  }
  return result;
}

function sanitizeToken(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const cleaned = raw.trim().replace(/[^a-zA-Z0-9_-]/g, "");
  if (cleaned.length < 12 || cleaned.length > 64) return null;
  return cleaned;
}

async function computeStats(): Promise<AnalyticsPayload> {
  const days = buildLast7Dates();
  const startDate = days[0].date;
  const todayDate = days[days.length - 1].date;
  const supabase = createSupabaseServerClient();

  if (!supabase) {
    return {
      onlineFallback: 1,
      visitors7d: 1,
      todayVisitors: 1,
      daily: days.map((d, idx) => ({ ...d, count: idx === 6 ? 1 : 0 })),
      updatedAt: new Date().toISOString(),
      source: "fallback",
    };
  }

  const cutoffIso = new Date(Date.now() - 90_000).toISOString();

  const [visitsRes, presenceRes] = await Promise.all([
    supabase
      .from("portfolio_visits")
      .select("visitor_key, visit_date")
      .gte("visit_date", startDate)
      .lte("visit_date", todayDate),
    supabase
      .from("portfolio_presence")
      .select("session_id", { count: "exact", head: true })
      .gte("last_ping_at", cutoffIso),
  ]);

  if (visitsRes.error) {
    console.error("[analytics] Failed to read portfolio_visits:", visitsRes.error.message);
  }
  if (presenceRes.error) {
    console.error("[analytics] Failed to read portfolio_presence:", presenceRes.error.message);
  }

  const rows = visitsRes.data ?? [];
  const unique7d = new Set<string>();
  const perDay = new Map<string, Set<string>>();

  for (const row of rows) {
    unique7d.add(row.visitor_key);
    let set = perDay.get(row.visit_date);
    if (!set) {
      set = new Set<string>();
      perDay.set(row.visit_date, set);
    }
    set.add(row.visitor_key);
  }

  const daily: DailyVisitPoint[] = days.map((d) => ({
    ...d,
    count: perDay.get(d.date)?.size ?? 0,
  }));

  const todayVisitors = perDay.get(todayDate)?.size ?? 0;
  const onlineFallback = Math.max(presenceRes.count ?? 1, 1);

  return {
    onlineFallback,
    visitors7d: unique7d.size,
    todayVisitors,
    daily,
    updatedAt: new Date().toISOString(),
    source: "supabase",
  };
}

export async function GET() {
  const startedAt = performance.now();
  try {
    const payload = await computeStats();
    metric("portfolio.analytics.read", 1, { outcome: "success" });
    return NextResponse.json(payload, {
      headers: { "Cache-Control": "no-store, max-age=0" },
    });
  } catch (err) {
    console.error("[analytics] GET error:", err);
    metric("portfolio.analytics.read", 1, { outcome: "error" });
    return NextResponse.json(
      { error: "Unable to load portfolio analytics" },
      { status: 500 }
    );
  } finally {
    metric("portfolio.analytics.duration_ms", performance.now() - startedAt, {
      method: "GET",
    });
  }
}

export async function POST(request: Request) {
  const startedAt = performance.now();
  try {
    let body: Record<string, unknown> = {};
    try {
      body = (await request.json()) as Record<string, unknown>;
    } catch {
      body = {};
    }

    const visitorKey = sanitizeToken(body.visitorKey);
    const sessionId = sanitizeToken(body.sessionId);
    const supabase = createSupabaseServerClient();

    if (supabase) {
      const todayDate = getVietnamDateString(0);
      const staleIso = new Date(Date.now() - 95_000).toISOString();
      const tasks: PromiseLike<unknown>[] = [];

      if (visitorKey) {
        tasks.push(
          supabase
            .from("portfolio_visits")
            .upsert(
              { visitor_key: visitorKey, visit_date: todayDate },
              { onConflict: "visitor_key,visit_date", ignoreDuplicates: true }
            )
            .then(({ error }) => {
              if (error) {
                console.error("[analytics] Visit upsert error:", error.message);
              }
            })
        );
      }

      if (sessionId) {
        tasks.push(
          supabase
            .from("portfolio_presence")
            .upsert(
              { session_id: sessionId, last_ping_at: new Date().toISOString() },
              { onConflict: "session_id" }
            )
            .then(({ error }) => {
              if (error) {
                console.error("[analytics] Presence upsert error:", error.message);
              }
            })
        );
      }

      // Periodically prune stale heartbeat rows
      tasks.push(
        supabase
          .from("portfolio_presence")
          .delete()
          .lt("last_ping_at", staleIso)
          .then(({ error }) => {
            if (error) {
              console.error("[analytics] Presence cleanup error:", error.message);
            }
          })
      );

      await Promise.all(tasks);
    }

    const payload = await computeStats();
    metric("portfolio.analytics.visit", 1, { outcome: "success" });

    return NextResponse.json(payload, {
      headers: { "Cache-Control": "no-store, max-age=0" },
    });
  } catch (err) {
    console.error("[analytics] POST error:", err);
    metric("portfolio.analytics.visit", 1, { outcome: "error" });
    return NextResponse.json(
      { error: "Unable to record portfolio visit" },
      { status: 500 }
    );
  } finally {
    metric("portfolio.analytics.duration_ms", performance.now() - startedAt, {
      method: "POST",
    });
  }
}
