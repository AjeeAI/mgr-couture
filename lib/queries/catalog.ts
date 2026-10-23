import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getSupabaseBrowserClient } from "@/lib/supabase";
import type { CatalogItem } from "@/lib/types";

// Standardized Query Keys
export const catalogKeys = {
  all: ["catalog"] as const,
  lists: () => [...catalogKeys.all, "list"] as const,
  list: (category?: string) => [...catalogKeys.lists(), { category: category || "All" }] as const,
  details: () => [...catalogKeys.all, "detail"] as const,
  detail: (idOrSku: string) => [...catalogKeys.details(), idOrSku] as const,
};

// Fetch function
export async function fetchCatalogItems(): Promise<CatalogItem[]> {
  const supabase = getSupabaseBrowserClient();
  const { data, error } = await supabase
    .from("catalog_items")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching catalog items:", error);
    throw new Error(error.message);
  }

  return (data as CatalogItem[]) || [];
}

/**
 * Custom hook to access cached catalog items.
 * Uses TanStack Query v5 with production-standard TTL (5m fresh, 15m gc).
 * If category is provided, `select` filters the in-memory cache without extra network fetches.
 */
export function useCatalog(category?: string) {
  return useQuery({
    queryKey: catalogKeys.all,
    queryFn: fetchCatalogItems,
    select: (items) => {
      if (!category || category === "All") return items;
      return items.filter((item) => item.category.toLowerCase() === category.toLowerCase());
    },
  });
}

/**
 * Hook to immediately invalidate and refresh catalog caches after admin mutations.
 */
export function useInvalidateCatalog() {
  const queryClient = useQueryClient();
  return async () => {
    await queryClient.invalidateQueries({ queryKey: catalogKeys.all });
  };
}
