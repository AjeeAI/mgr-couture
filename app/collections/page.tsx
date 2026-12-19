import type { Metadata } from "next";
import CollectionsView from "@/components/CollectionsView";
import PublicPage from "@/components/PublicPage";
import ScrollReveal from "@/components/ScrollReveal";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Collections",
  description: "Explore agbadas, kaftans and bespoke tailoring by MGR Couture, made to your measurements.",
  alternates: { canonical: "/collections" },
};

export default function CollectionsPage() {
  return (
    <PublicPage>
      <div className="max-w-[1440px] mx-auto px-5 md:px-20 pt-32 md:pt-40 pb-24 md:pb-32">
        <div className="mb-10 md:mb-12 text-center">
          <p className="eyebrow mb-4">The Archive</p>
          <h1 className="font-display text-4xl md:text-6xl text-mgr-foreground mb-5">Our Collections</h1>
          <p className="font-body text-mgr-text-neutral max-w-xl mx-auto leading-relaxed">
            Explore our curated selection of bespoke garments. Each piece is a testament to meticulous craftsmanship and timeless design.
          </p>
        </div>
        <CollectionsView />
      </div>
      <ScrollReveal />
    </PublicPage>
  );
}
