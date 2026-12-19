import "server-only";
import { QueryClient, dehydrate } from "@tanstack/react-query";
import { toContactSettings } from "@/lib/contact-settings";
import { getCatalog } from "@/lib/catalog-server";
import { catalogKey } from "@/lib/queries/catalog";
import { contactSettingsKey } from "@/lib/queries/settings";
import { getSupabasePublicClient } from "@/lib/supabase-server";

/**
 * Loads the catalog and contact details on the server so public pages arrive
 * complete. Failures are left out and the browser retries them.
 */
export async function prefetchPublicData() {
  const queryClient = new QueryClient();
  const supabase = getSupabasePublicClient();
  await Promise.all([
    queryClient.prefetchQuery({ queryKey: catalogKey, queryFn: getCatalog }),
    queryClient.prefetchQuery({
      queryKey: contactSettingsKey,
      queryFn: async () => {
        const { data, error } = await supabase.from("contact_settings").select("*").eq("id", "contact").maybeSingle();
        if (error) throw new Error(error.message);
        return toContactSettings(data);
      },
    }),
  ]);
  return dehydrate(queryClient);
}
