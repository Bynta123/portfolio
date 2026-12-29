import { NextResponse } from "next/server";
import { PROFILE } from "@/data/portfolio";

export async function GET() {
  try {
    const res = await fetch(
      `https://grux.audibert.dev/user/${PROFILE.discordId}`,
      {
        next: { revalidate: 300 },
        headers: { Accept: "application/json" },
      }
    );
    if (!res.ok) {
      return NextResponse.json({ success: false }, { status: 200 });
    }
    const data = await res.json();
    return NextResponse.json(data, {
      headers: {
        "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
      },
    });
  } catch (err) {
    console.error("[discord-profile] Upstream fetch failed:", err);
    return NextResponse.json({ success: false }, { status: 200 });
  }
}
