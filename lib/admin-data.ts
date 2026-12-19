import "server-only";
import { getSupabaseServerClient } from "@/lib/supabase-server";
import type { Inquiry } from "@/lib/types";

/** All inquiries for staff, plus whether the status column exists yet. */
export async function getInquiries(): Promise<{ inquiries: Inquiry[]; tracking: boolean; error: string | null }> {
  const supabase = await getSupabaseServerClient();
  const [list, statusColumn] = await Promise.all([
    supabase.from("inquiries").select("*").order("created_at", { ascending: false }),
    supabase.from("inquiries").select("status").limit(1),
  ]);
  if (list.error) console.error("Error fetching inquiries:", list.error.message);
  return {
    inquiries: (list.data as Inquiry[]) || [],
    tracking: !statusColumn.error,
    error: list.error?.message ?? null,
  };
}
