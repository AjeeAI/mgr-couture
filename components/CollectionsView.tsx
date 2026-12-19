"use client";

import { useState } from "react";
import GarmentCard from "@/components/GarmentCard";
import { useCatalog } from "@/lib/queries/catalog";

export default function CollectionsView() {
  const { data: items = [], isLoading, isError, refetch } = useCatalog();
  const [category, setCategory] = useState("All");

  // Only offer categories that have something in them
  const categories = ["All", ...new Set(items.map((i) => i.category))];
  const filtered = category === "All" ? items : items.filter((i) => i.category === category);

  return (
    <>
      {items.length > 0 && (
        <div role="group" aria-label="Filter by category" className="flex flex-wrap justify-center gap-2 md:gap-3 mb-10 md:mb-14">
          {categories.map((name) => (
            <button
              key={name}
              type="button"
              onClick={() => setCategory(name)}
              aria-pressed={category === name}
              className={`min-h-11 px-5 rounded-full border font-body text-sm transition-colors ${
                category === name
                  ? "bg-mgr-primary text-mgr-background border-mgr-primary font-semibold"
                  : "border-mgr-primary/25 text-mgr-text-neutral hover:text-mgr-foreground hover:border-mgr-primary/60"
              }`}
            >
              {name} <span className="opacity-75">{name === "All" ? items.length : items.filter((i) => i.category === name).length}</span>
            </button>
          ))}
        </div>
      )}

      {isLoading ? (
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 md:gap-12" aria-busy="true">
          {[0, 1, 2, 3, 4, 5].map((i) => <div key={i} className="aspect-[3/4] card animate-pulse" />)}
        </div>
      ) : isError ? (
        <div className="card py-16 px-6 text-center">
          <p className="font-body text-sm text-mgr-text-neutral mb-5">The collection could not be loaded. Please check your connection.</p>
          <button type="button" onClick={() => refetch()} className="btn btn-outline">Try again</button>
        </div>
      ) : items.length === 0 ? (
        <p className="card py-16 px-6 text-center font-body text-sm text-mgr-text-neutral">New pieces are on their way.</p>
      ) : (
        <ul className="grid grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-10 md:gap-12">
          {filtered.map((item, i) => (
            <GarmentCard key={item.id} item={item} eager={i < 3} sizes="(max-width: 1023px) 50vw, (max-width: 1440px) 33vw, 420px" />
          ))}
        </ul>
      )}
    </>
  );
}
