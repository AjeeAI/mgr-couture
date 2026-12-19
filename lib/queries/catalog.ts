import { useQuery, useQueryClient } from "@tanstack/react-query";
import type { SupabaseClient } from "@supabase/supabase-js";
import { revalidatePublicPages } from "@/lib/actions";
import { getSupabaseBrowserClient } from "@/lib/supabase";
import type { CatalogItem } from "@/lib/types";

export const catalogKey = ["catalog"] as const;

export async function fetchCatalogItems(supabase: SupabaseClient): Promise<CatalogItem[]> {
  const { data, error } = await supabase
    .from("catalog_items")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return (data as CatalogItem[]) || [];
}

/** Cached catalog. Public pages arrive with it already filled in by the server. */
export function useCatalog() {
  return useQuery({
    queryKey: catalogKey,
    queryFn: () => fetchCatalogItems(getSupabaseBrowserClient()),
  });
}

/** Refreshes this browser's cache and the prerendered public pages after an admin change. */
export function useInvalidateCatalog() {
  const queryClient = useQueryClient();
  return async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: catalogKey }),
      revalidatePublicPages().catch((err) => console.error("Public page refresh failed:", err)),
    ]);
  };
}
