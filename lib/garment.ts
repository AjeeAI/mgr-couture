import type { CatalogItem } from "@/lib/types";

const slugify = (text: string) =>
  text.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** Readable name plus the code, e.g. navy-blue-agbada-mgr-trd-y7vt */
export function garmentSlug(item: Pick<CatalogItem, "title" | "sku">): string {
  return [slugify(item.title), slugify(item.sku)].filter(Boolean).join("-");
}

export function garmentPath(item: Pick<CatalogItem, "title" | "sku">): string {
  return `/collections/${garmentSlug(item)}`;
}

/** The code at the end identifies the piece, so links survive a change of title. */
export function findGarment(slug: string, catalog: CatalogItem[]): CatalogItem | undefined {
  const wanted = slugify(slug);
  return (
    catalog.find((item) => garmentSlug(item) === wanted) ??
    catalog.find((item) => {
      const code = slugify(item.sku);
      return code !== "" && (wanted === code || wanted.endsWith(`-${code}`));
    })
  );
}

/** Pieces from the same category first, then the newest of the rest. */
export function similarGarments(item: CatalogItem, catalog: CatalogItem[], count = 4): CatalogItem[] {
  const others = catalog.filter((other) => other.id !== item.id);
  return [
    ...others.filter((other) => other.category === item.category),
    ...others.filter((other) => other.category !== item.category),
  ].slice(0, count);
}

/** Naira amount for search engines, or null when the price is words or a range. */
export function nairaAmount(price: string | null | undefined): string | null {
  const match = price?.trim().match(/^(?:₦|NGN|N)\s*(\d[\d,]*(?:\.\d{1,2})?)$/i);
  return match ? match[1].replace(/,/g, "") : null;
}
