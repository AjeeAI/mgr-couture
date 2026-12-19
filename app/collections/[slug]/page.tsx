import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { InquiryForm } from "@/components/ContactForm";
import GarmentActions from "@/components/GarmentActions";
import GarmentCard from "@/components/GarmentCard";
import GarmentGallery from "@/components/GarmentGallery";
import PublicPage from "@/components/PublicPage";
import ScrollReveal from "@/components/ScrollReveal";
import { ChevronLeft } from "@/components/ui/icons";
import { getCatalog } from "@/lib/catalog-server";
import { findGarment, garmentPath, garmentSlug, nairaAmount, similarGarments } from "@/lib/garment";
import { IMAGES, SITE_URL } from "@/lib/site";
import type { CatalogItem } from "@/lib/types";

type Props = { params: Promise<{ slug: string }> };

export const revalidate = 300;

/** Pieces added later are built on their first visit. */
export async function generateStaticParams() {
  const catalog = await getCatalog().catch(() => []);
  return catalog.map((item) => ({ slug: garmentSlug(item) }));
}

const summary = (item: CatalogItem) =>
  item.description?.trim() || `${item.title} by MGR Couture, made to your measurements.`;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const item = findGarment((await params).slug, await getCatalog());
  if (!item) return { title: "Page not found" };
  const description = summary(item);
  const path = garmentPath(item);
  // Padded, not cropped, so a portrait photo keeps its head and hem in link previews
  const image = (item.images?.[0] || IMAGES.garmentFallback).replace("/image/upload/", "/image/upload/f_jpg,q_auto,c_pad,b_auto,w_1200,h_630/");
  return {
    title: item.title,
    description,
    alternates: { canonical: path },
    openGraph: { type: "website", siteName: "MGR Couture", title: item.title, description, url: path, images: [{ url: image, alt: item.title }] },
  };
}

function structuredData(item: CatalogItem) {
  const url = SITE_URL + garmentPath(item);
  const price = nairaAmount(item.price);
  const data = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Product",
        name: item.title,
        sku: item.sku,
        category: item.category,
        description: summary(item),
        image: item.images ?? [],
        url,
        brand: { "@type": "Brand", name: "MGR Couture" },
        ...(item.fabric && { material: item.fabric }),
        ...(price && { offers: { "@type": "Offer", price, priceCurrency: "NGN", url } }),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Collections", item: `${SITE_URL}/collections` },
          { "@type": "ListItem", position: 2, name: item.title, item: url },
        ],
      },
    ],
  };
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export default async function GarmentPage({ params }: Props) {
  const { slug } = await params;
  const catalog = await getCatalog();
  const item = findGarment(slug, catalog);
  if (!item) notFound();
  // Old titles and bare codes lead to the current address
  if (slug !== garmentSlug(item)) redirect(garmentPath(item));

  const similar = similarGarments(item, catalog);
  const details = [
    ["Fabric", item.fabric],
    ["Making time", item.making_time],
    ["Fit", "Made to your measurements"],
    ["Design code", item.sku],
  ].filter(([, value]) => value);

  return (
    <PublicPage>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: structuredData(item) }} />

      <div className="max-w-[1440px] mx-auto px-5 md:px-20 pt-24 md:pt-32 pb-20 md:pb-28">
        {/* Returns to this piece in the list, so its photo settles back into its card */}
        <Link href={`/collections#${garmentSlug(item)}`} className="inline-flex items-center gap-2 min-h-11 mb-4 md:mb-6 font-body text-sm text-mgr-text-neutral hover:text-mgr-primary transition-colors">
          <ChevronLeft size={16} /> All collections
        </Link>

        <div className="grid lg:grid-cols-12 gap-10 lg:gap-16 items-start">
          <div className="lg:col-span-7">
            <GarmentGallery key={item.id} item={item} />
          </div>

          <div className="lg:col-span-5 lg:sticky lg:top-28">
            <p className="eyebrow mb-4">{item.category}</p>
            <h1 className="font-display text-4xl md:text-5xl text-mgr-foreground leading-[1.15] mb-4 break-words">{item.title}</h1>
            <p className={`font-body text-lg mb-8 ${item.price ? "text-mgr-primary" : "text-mgr-text-neutral"}`}>
              {item.price || "Price on consultation"}
            </p>
            {item.description?.trim() && (
              <p className="font-body text-base text-slate-300 leading-[1.8] mb-8 whitespace-pre-line">{item.description}</p>
            )}

            <dl className="border-t border-mgr-primary/15 mb-8 font-body text-sm">
              {details.map(([label, value]) => (
                <div key={label} className="flex justify-between gap-6 py-3.5 border-b border-mgr-primary/15">
                  <dt className="text-mgr-text-neutral shrink-0">{label}</dt>
                  <dd className="text-mgr-foreground text-right">{value}</dd>
                </div>
              ))}
            </dl>

            <GarmentActions key={item.id} item={item} />
            <Link href="/atelier" className="inline-flex items-center min-h-11 font-body text-sm text-mgr-text-neutral underline underline-offset-4 decoration-mgr-primary/40 hover:text-mgr-primary transition-colors">
              How a commission works
            </Link>
          </div>
        </div>
      </div>

      <section id="ask" className="bg-mgr-surface py-20 md:py-28 px-5 md:px-20 scroll-mt-16">
        <div className="max-w-[1440px] mx-auto grid lg:grid-cols-12 gap-12">
          <div className="lg:col-span-5">
            <p className="eyebrow mb-5">Make it yours</p>
            <h2 className="font-display text-3xl md:text-5xl text-mgr-foreground mb-6">Ask about this piece</h2>
            <p className="font-body text-lg text-mgr-text-neutral leading-[1.8]">
              Send your details and continue the conversation with the atelier on WhatsApp. {item.title} will be named in your message.
            </p>
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <InquiryForm key={item.id} item={item} />
          </div>
        </div>
      </section>

      {similar.length > 0 && (
        <section aria-labelledby="similar" className="max-w-[1440px] mx-auto px-5 md:px-20 py-20 md:py-28">
          <h2 id="similar" className="font-display text-3xl md:text-4xl text-mgr-foreground text-center mb-10 md:mb-14">You may also like</h2>
          <ul className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-10 md:gap-8">
            {similar.map((other) => (
              <GarmentCard key={other.id} item={other} heading="h3" sizes="(max-width: 1023px) 50vw, 310px" />
            ))}
          </ul>
        </section>
      )}
      <ScrollReveal />
    </PublicPage>
  );
}
