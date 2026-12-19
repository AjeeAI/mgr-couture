"use client";

import { useState } from "react";
import Image from "next/image";
import GarmentMorph from "@/components/GarmentMorph";
import { handedOffPhoto } from "@/lib/photo-handoff";
import { IMAGES } from "@/lib/site";
import type { CatalogItem } from "@/lib/types";

export default function GarmentGallery({ item }: { item: CatalogItem }) {
  const images = item.images?.length ? item.images : [IMAGES.garmentFallback];
  const [chosen, setIndex] = useState(0);
  const preview = handedOffPhoto(item.id);
  const index = Math.min(chosen, images.length - 1);

  return (
    <div role="group" aria-label="Photos">
      <GarmentMorph id={item.id}>
        <div className="relative aspect-[4/5] overflow-hidden rounded-2xl border border-mgr-primary/15 bg-mgr-surface">
          {/* eslint-disable-next-line @next/next/no-img-element -- already downloaded by the card */}
          {preview && index === 0 && <img src={preview} alt="" className="absolute inset-0 h-full w-full object-cover" />}
          <Image
            key={images[index]}
            src={images[index]}
            alt={images.length > 1 ? `${item.title}, photo ${index + 1} of ${images.length}` : item.title}
            fill
            loading="eager"
            fetchPriority={index === 0 ? "high" : "auto"}
            sizes="(max-width: 1023px) 100vw, 700px"
            className="object-cover"
          />
        </div>
      </GarmentMorph>
      {images.length > 1 && (
        <div className="mt-4 flex flex-wrap gap-3">
          {images.map((src, i) => (
            <button
              key={src}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Show photo ${i + 1}`}
              aria-current={i === index ? "true" : undefined}
              className={`relative w-18 h-22 overflow-hidden rounded-lg border transition ${
                i === index ? "border-mgr-primary" : "border-mgr-primary/15 opacity-60 hover:opacity-100"
              }`}
            >
              <Image src={src} alt="" fill sizes="72px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
