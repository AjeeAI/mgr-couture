"use server";

import { revalidatePath } from "next/cache";
import { getAdminAccess, getSupabaseServerClient } from "@/lib/supabase-server";

/** Rebuilds the prerendered public pages so admin edits show immediately. */
export async function revalidatePublicPages() {
  if ((await getAdminAccess(await getSupabaseServerClient())) !== "ok") return;
  revalidatePath("/");
  revalidatePath("/collections");
  revalidatePath("/collections/[slug]", "page");
  revalidatePath("/atelier");
  revalidatePath("/sitemap.xml");
}
