import { NextResponse, type NextRequest } from "next/server";
import { getAdminAccess, getSupabasePublicClient, getSupabaseServerClient } from "@/lib/supabase-server";

export const dynamic = "force-dynamic";

/** Vercel Cron sends CRON_SECRET; the test button in admin settings relies on the staff session. */
async function isAuthorized(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") === `Bearer ${secret}`) return true;
  return (await getAdminAccess(await getSupabaseServerClient())) === "ok";
}

export async function GET(request: NextRequest) {
  if (!(await isAuthorized(request))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const start = Date.now();
  const { error } = await getSupabasePublicClient().from("catalog_items").select("id").limit(1);
  const timestamp = new Date().toISOString();

  if (error) {
    console.error("Keep-alive ping failed:", error.message);
    return NextResponse.json({ status: "error", error: error.message, timestamp }, { status: 502 });
  }
  return NextResponse.json({ status: "success", timestamp, durationMs: Date.now() - start });
}
