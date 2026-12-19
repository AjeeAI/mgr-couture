"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import GarmentMorph from "@/components/GarmentMorph";
import { ChevronLeft, ChevronRight } from "@/components/ui/icons";
import { garmentPath } from "@/lib/garment";
import { useCatalog } from "@/lib/queries/catalog";
import { handOffPhoto } from "@/lib/photo-handoff";
import { IMAGES } from "@/lib/site";

const PER_PAGE = 4;
const arrow =
  "w-12 h-12 border border-mgr-primary/40 rounded-full flex items-center justify-center text-mgr-primary hover:bg-mgr-primary/10 transition-colors disabled:opacity-30 disabled:hover:bg-transparent";

export default function Showcase() {
  const { data: items = [], isLoading, isError, refetch } = useCatalog();
  const [page, setPage] = useState(0);
  const pages = Math.max(1, Math.ceil(items.length / PER_PAGE));
  const current = Math.min(page, pages - 1);
  const visible = items.slice(current * PER_PAGE, (current + 1) * PER_PAGE);

  return (
    <section className="py-20 md:py-28 px-6 md:px-20 bg-mgr-background scroll-mt-16" id="showcase">
      <div className="max-w-[1440px] mx-auto">
        <div className="flex justify-between items-end gap-6 mb-12 md:mb-16">
          <div data-reveal>
            <p className="eyebrow mb-4">Curated Selection</p>
            <h2 className="font-display text-3xl md:text-5xl text-mgr-foreground">The Showcase</h2>
          </div>
          {pages > 1 && (
            <div className="flex items-center gap-3">
              <span className="hidden sm:block font-body text-sm text-mgr-text-neutral mr-2" aria-live="polite">{current + 1} of {pages}</span>
              <button type="button" onClick={() => setPage(current - 1)} disabled={current === 0} aria-label="Previous pieces" className={arrow}><ChevronLeft /></button>
              <button type="button" onClick={() => setPage(current + 1)} disabled={current >= pages - 1} aria-label="Next pieces" className={arrow}><ChevronRight /></button>
            </div>
          )}
        </div>

        {isLoading ? (
          <div className="grid grid-cols-2 gap-4 md:gap-12" aria-busy="true">
            {[0, 1, 2, 3].map((i) => <div key={i} className="aspect-[4/5] card animate-pulse" />)}
          </div>
        ) : isError ? (
          <div className="card py-16 px-6 text-center">
            <p className="font-body text-sm text-mgr-text-neutral mb-5">The showcase could not be loaded.</p>
            <button type="button" onClick={() => refetch()} className="btn btn-outline">Try again</button>
          </div>
        ) : items.length === 0 ? (
          <p className="card py-16 px-6 text-center font-body text-sm text-mgr-text-neutral">New pieces are on their way.</p>
        ) : (
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:gap-12 md:pb-20">
            {visible.map((item, idx) => (
              <Link
                href={garmentPath(item)}
                key={item.id}
                data-reveal
                onClick={(e) => handOffPhoto(item.id, e.currentTarget)}
                className={`group block ${idx % 2 ? "md:translate-y-20" : ""}`}
              >
                <GarmentMorph id={item.id}>
                  <div className="relative overflow-hidden mb-4 md:mb-6 aspect-[4/5] bg-mgr-surface rounded-2xl border border-mgr-primary/15 transition-colors duration-500 group-hover:border-mgr-primary/50">
                    <Image
                      src={item.images?.[0] || IMAGES.garmentFallback}
                      alt={item.title}
                      fill
                      sizes="(max-width: 1440px) 50vw, 640px"
                      className="object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-105"
                    />
                  </div>
                </GarmentMorph>
                <h3 className="font-display text-lg md:text-2xl text-mgr-foreground mb-1 group-hover:text-mgr-primary transition-colors">{item.title}</h3>
                <p className="font-body text-sm text-mgr-text-neutral">{item.category}{item.price ? ` · ${item.price}` : ""}</p>
              </Link>
            ))}
          </div>
        )}

        <div className="mt-14 text-center">
          <Link href="/collections" className="btn btn-outline">View all {items.length > 0 ? `${items.length} pieces` : "collections"}</Link>
        </div>
      </div>
    </section>
  );
}
