import { NextResponse } from "next/server";
import { montraFetch } from "@/lib/api/client";
import { MONTRA_API_PATHS } from "@/lib/api/paths";

export const revalidate = 15;

export async function GET() {
  try {
    const upstream = await montraFetch<unknown>(MONTRA_API_PATHS.health);
    return NextResponse.json({ status: "reachable", checkedAt: new Date().toISOString(), upstream });
  } catch {
    return NextResponse.json({ status: "unavailable", checkedAt: new Date().toISOString() }, { status: 502 });
  }
}
