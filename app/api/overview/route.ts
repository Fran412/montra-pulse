import { NextResponse } from "next/server";
import { montraFetch } from "@/lib/api/client";
import { MONTRA_API_PATHS } from "@/lib/api/paths";
import type { MontraStats, MontraTokensResponse } from "@/types/montra";

export const revalidate = 30;

export async function GET() {
  const [health, stats, tokens] = await Promise.allSettled([
    montraFetch<{ ok: boolean; lag?: number; indexer?: { stale?: boolean; behind?: boolean; lastError?: string | null } }>(MONTRA_API_PATHS.health),
    montraFetch<MontraStats>(MONTRA_API_PATHS.stats),
    montraFetch<MontraTokensResponse>(MONTRA_API_PATHS.tokens),
  ]);
  const payload = {
    fetchedAt: new Date().toISOString(),
    status: stats.status === "fulfilled" && tokens.status === "fulfilled" ? "live" : "partial",
    health: health.status === "fulfilled" ? health.value : null,
    stats: stats.status === "fulfilled" ? stats.value : null,
    tokens: tokens.status === "fulfilled" ? tokens.value : null,
    errors: {
      health: health.status === "rejected" ? "Health endpoint unavailable" : null,
      stats: stats.status === "rejected" ? "Stats endpoint unavailable" : null,
      tokens: tokens.status === "rejected" ? "Token endpoint unavailable" : null,
    },
  };
  if (stats.status === "rejected" && tokens.status === "rejected") {
    return NextResponse.json({ ...payload, status: "unavailable" }, { status: 502 });
  }
  return NextResponse.json(payload);
}
