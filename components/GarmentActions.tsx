"use client";

import { useState } from "react";
import { useShortlist } from "@/components/providers/ShortlistContext";
import { BagIcon, ShareIcon } from "@/components/ui/icons";
import { garmentPath } from "@/lib/garment";
import type { CatalogItem } from "@/lib/types";

export default function GarmentActions({ item }: { item: CatalogItem }) {
  const { toggleShortlist, isInShortlist } = useShortlist();
  const [notice, setNotice] = useState("");
  const saved = isInShortlist(item.id);

  const share = async () => {
    const url = window.location.origin + garmentPath(item);
    // Phones open their own share sheet; elsewhere the link is copied
    if (navigator.share && window.matchMedia("(pointer: coarse)").matches) {
      await navigator.share({ title: item.title, url }).catch(() => {}); // closing the sheet is not an error
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      setNotice("Link copied.");
    } catch {
      setNotice(`Copy this link: ${url}`);
    }
  };

  return (
    <div>
      <a href="#ask" className="btn btn-primary w-full">Ask about this piece</a>
      <div className="grid grid-cols-2 gap-3 mt-3">
        <button type="button" onClick={() => toggleShortlist(item)} aria-pressed={saved} className="btn btn-outline !px-3">
          <BagIcon size={16} filled={saved} /> {saved ? "Saved" : "Save"}
        </button>
        <button type="button" onClick={share} className="btn btn-outline !px-3">
          <ShareIcon size={16} /> Share
        </button>
      </div>
      <p role="status" className="font-body text-sm text-mgr-primary mt-3 min-h-5 break-all">{notice}</p>
    </div>
  );
}
