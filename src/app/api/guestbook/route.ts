import { NextResponse } from "next/server";
import { metric } from "@vercel/functions";
import { createSupabaseServerClient } from "@/lib/supabase";

export type GuestbookMood = "spark" | "fire" | "heart" | "code" | "music";

export interface GuestbookEntry {
  id: number;
  author_name: string;
  message: string;
  mood: GuestbookMood;
  created_at: string;
}

const ALLOWED_MOODS = new Set<GuestbookMood>([
  "spark",
  "fire",
  "heart",
  "code",
  "music",
]);

export async function GET() {
  const startedAt = performance.now();
  try {
    const supabase = createSupabaseServerClient();
    if (!supabase) {
      return NextResponse.json({ entries: [], total: 0 });
    }

    const { data, count, error } = await supabase
      .from("portfolio_guestbook")
      .select("id, author_name, message, mood, created_at", { count: "exact" })
      .order("created_at", { ascending: false })
      .limit(30);

    if (error) {
      console.error("[guestbook] GET error:", error.message);
      metric("portfolio.guestbook.read", 1, { outcome: "error" });
      return NextResponse.json(
        { error: "Không thể tải sổ lưu bút" },
        { status: 500 }
      );
    }

    metric("portfolio.guestbook.read", 1, { outcome: "success" });
    return NextResponse.json(
      { entries: data ?? [], total: count ?? (data?.length ?? 0) },
      { headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  } finally {
    metric("portfolio.guestbook.duration_ms", performance.now() - startedAt, {
      method: "GET",
    });
  }
}

export async function POST(request: Request) {
  const startedAt = performance.now();
  try {
    const body = (await request.json()) as {
      authorName?: string;
      message?: string;
      mood?: string;
    };

    const authorName = (body.authorName ?? "").trim().slice(0, 50);
    const message = (body.message ?? "").trim().slice(0, 400);
    const rawMood = (body.mood ?? "spark") as GuestbookMood;
    const mood: GuestbookMood = ALLOWED_MOODS.has(rawMood) ? rawMood : "spark";

    if (authorName.length < 1 || message.length < 2) {
      return NextResponse.json(
        { error: "Vui lòng nhập tên và lời nhắn (tối thiểu 2 ký tự)." },
        { status: 400 }
      );
    }

    const supabase = createSupabaseServerClient();
    if (!supabase) {
      return NextResponse.json(
        { error: "Chưa cấu hình kết nối cơ sở dữ liệu." },
        { status: 503 }
      );
    }

    const { data, error } = await supabase
      .from("portfolio_guestbook")
      .insert({ author_name: authorName, message, mood })
      .select("id, author_name, message, mood, created_at")
      .single();

    if (error) {
      console.error("[guestbook] INSERT error:", error.message);
      metric("portfolio.guestbook.created", 1, { outcome: "error" });
      return NextResponse.json(
        { error: "Không thể gửi lời nhắn, vui lòng thử lại." },
        { status: 500 }
      );
    }

    metric("portfolio.guestbook.created", 1, { outcome: "success" });
    return NextResponse.json({ entry: data }, { status: 201 });
  } catch (err) {
    console.error("[guestbook] POST exception:", err);
    metric("portfolio.guestbook.created", 1, { outcome: "error" });
    return NextResponse.json(
      { error: "Dữ liệu gửi lên không hợp lệ." },
      { status: 400 }
    );
  } finally {
    metric("portfolio.guestbook.duration_ms", performance.now() - startedAt, {
      method: "POST",
    });
  }
}
