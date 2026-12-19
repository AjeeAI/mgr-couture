"use client";

import Image from "next/image";
import Link from "next/link";
import GarmentMorph from "@/components/GarmentMorph";
import { useShortlist } from "@/components/providers/ShortlistContext";
import { BagIcon } from "@/components/ui/icons";
import { garmentPath, garmentSlug } from "@/lib/garment";
import { handOffPhoto } from "@/lib/photo-handoff";
import { IMAGES } from "@/lib/site";
import type { CatalogItem } from "@/lib/types";

type Props = { item: CatalogItem; sizes: string; eager?: boolean; heading?: "h2" | "h3" };

export default function GarmentCard({ item, sizes, eager = false, heading: Heading = "h2" }: Props) {
  const { toggleShortlist, isInShortlist } = useShortlist();
  const saved = isInShortlist(item.id);

  return (
    <li id={garmentSlug(item)} data-reveal className="relative scroll-mt-28">
      <Link href={garmentPath(item)} onClick={(e) => handOffPhoto(item.id, e.currentTarget)} className="group block">
        <GarmentMorph id={item.id}>
          <div className="relative aspect-[3/4] overflow-hidden mb-4 md:mb-6 bg-mgr-surface rounded-2xl border border-mgr-primary/15 transition-colors duration-500 group-hover:border-mgr-primary/50">
            <Image
              src={item.images?.[0] || IMAGES.garmentFallback}
              alt={item.title}
              fill
              loading={eager ? "eager" : "lazy"}
              sizes={sizes}
              className="object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-105"
            />
          </div>
        </GarmentMorph>
        <div className="text-center">
          <Heading className="font-display text-base md:text-xl text-mgr-foreground transition-colors group-hover:text-mgr-primary mb-1">{item.title}</Heading>
          <p className="font-body text-sm text-mgr-text-neutral">
            {item.category}{item.price && <span className="text-mgr-primary"> · {item.price}</span>}
          </p>
        </div>
      </Link>
      <button
        type="button"
        onClick={() => toggleShortlist(item)}
        aria-pressed={saved}
        aria-label={`${saved ? "Remove" : "Save"} ${item.title} ${saved ? "from" : "to"} shortlist`}
        className="absolute top-2 right-2 md:top-4 md:right-4 w-11 h-11 rounded-full bg-mgr-background/80 border border-mgr-primary/40 text-mgr-primary hover:bg-mgr-background flex items-center justify-center transition-colors"
      >
        <BagIcon size={18} filled={saved} />
      </button>
    </li>
  );
}
