import type { MetadataRoute } from "next";
import { getCatalog } from "@/lib/catalog-server";
import { garmentPath } from "@/lib/garment";
import { SITE_URL } from "@/lib/site";

export const revalidate = 300;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const garments = await getCatalog().catch(() => []);
  return ["", "/collections", "/atelier", ...garments.map(garmentPath)].map((path) => ({ url: `${SITE_URL}${path}` }));
}
