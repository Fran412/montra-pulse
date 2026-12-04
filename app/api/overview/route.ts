import { NextResponse } from "next/server";
import { montraFetch } from "@/lib/api/client";
import { MONTRA_API_PATHS } from "@/lib/api/paths";

export const revalidate = 30;

export async function GET() {
  const [stats, tokens] = await Promise.allSettled([
    montraFetch<unknown>(MONTRA_API_PATHS.stats),
    montraFetch<unknown>(MONTRA_API_PATHS.tokens),
  ]);

  const payload = {
    fetchedAt: new Date().toISOString(),
    status: stats.status === "fulfilled" && tokens.status === "fulfilled" ? "live" : "partial",
    stats: stats.status === "fulfilled" ? stats.value : null,
    tokens: tokens.status === "fulfilled" ? tokens.value : null,
    errors: {
      stats: stats.status === "rejected" ? "Stats endpoint unavailable" : null,
      tokens: tokens.status === "rejected" ? "Token endpoint unavailable" : null,
    },
  };

  if (stats.status === "rejected" && tokens.status === "rejected") {
    return NextResponse.json({ ...payload, status: "unavailable" }, { status: 502 });
  }
  return NextResponse.json(payload);
}
