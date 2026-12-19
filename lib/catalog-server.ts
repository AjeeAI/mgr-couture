import "server-only";
import { cache } from "react";
import { fetchCatalogItems } from "@/lib/queries/catalog";
import { getSupabasePublicClient } from "@/lib/supabase-server";

/** The public catalog, loaded once per page however many parts ask for it. Throws if it cannot be read. */
export const getCatalog = cache(() => fetchCatalogItems(getSupabasePublicClient()));
