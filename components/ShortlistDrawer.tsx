"use client";

import Image from "next/image";
import Link from "next/link";
import { useShortlist } from "@/components/providers/ShortlistContext";
import Drawer from "@/components/ui/Drawer";
import { BagIcon, ChatIcon, CloseIcon } from "@/components/ui/icons";
import { whatsappLink } from "@/lib/format";
import { garmentPath } from "@/lib/garment";
import { useCatalog } from "@/lib/queries/catalog";
import { useContactSettings } from "@/lib/queries/settings";
import { IMAGES } from "@/lib/site";

export default function ShortlistDrawer() {
  const { shortlist, removeFromShortlist, clearShortlist, isBagOpen, setIsBagOpen } = useShortlist();
  const { data: catalog = [] } = useCatalog();
  const { whatsappNumber } = useContactSettings();
  const close = () => setIsBagOpen(false);

  // Saved copies go stale when the atelier edits a piece, so prefer the live version.
  const pieces = shortlist.map((saved) => catalog.find((item) => item.id === saved.id) ?? saved);

  const message =
    "Hello MGR Couture, I would like to ask about these pieces:\n\n" +
    pieces.map((p, i) => `${i + 1}. ${p.title} (${p.sku})`).join("\n") +
    "\n\nPlease advise on availability, measurements and booking a consultation.";

  return (
    <Drawer
      open={isBagOpen}
      onClose={close}
      label="Your shortlist"
      eyebrow="Bespoke wardrobe"
      title={`Your Shortlist (${pieces.length})`}
      footer={
        pieces.length > 0 && (
          <div className="flex flex-col gap-3">
            <a href={whatsappLink(whatsappNumber, message)} target="_blank" rel="noopener noreferrer" className="btn btn-whatsapp">
              <ChatIcon size={16} /> Send on WhatsApp
            </a>
            <Link
              href={`/atelier?sku=${encodeURIComponent(pieces.map((p) => p.sku).join(", "))}`}
              onClick={close}
              className="btn btn-outline"
            >
              Book a consultation
            </Link>
          </div>
        )
      }
    >
      {pieces.length === 0 ? (
        <div className="h-full flex flex-col items-center justify-center text-center px-8 py-16">
          <div className="w-16 h-16 rounded-full bg-mgr-primary/10 border border-mgr-primary/30 flex items-center justify-center text-mgr-primary mb-6">
            <BagIcon size={28} />
          </div>
          <h3 className="font-display text-xl text-mgr-foreground mb-2">Your shortlist is empty</h3>
          <p className="font-body text-sm text-mgr-text-neutral mb-8 leading-relaxed max-w-xs">
            Save the pieces you love and we will discuss them together at your consultation.
          </p>
          <Link href="/collections" onClick={close} className="btn btn-primary">Explore collections</Link>
        </div>
      ) : (
        <div className="px-6 py-4">
          <div className="flex justify-end mb-2">
            <button type="button" onClick={clearShortlist} className="font-body text-sm text-mgr-text-neutral hover:text-rose-400 py-2">
              Clear all
            </button>
          </div>
          <ul className="space-y-3">
            {pieces.map((item) => (
              <li key={item.id} className="flex items-center gap-2 p-3 bg-mgr-background/50 border border-mgr-primary/15 rounded-xl">
                <Link href={garmentPath(item)} onClick={close} className="flex items-center gap-4 flex-1 min-w-0 group">
                  <span className="relative w-16 h-20 bg-mgr-surface rounded-lg overflow-hidden shrink-0">
                    <Image src={item.images?.[0] || IMAGES.garmentFallback} alt="" fill sizes="64px" className="object-cover" />
                  </span>
                  <span className="min-w-0">
                    <span className="block font-display text-base text-mgr-foreground group-hover:text-mgr-primary line-clamp-2">{item.title}</span>
                    <span className="block font-body text-sm text-mgr-text-neutral mt-1">
                      {item.category}{item.price ? ` · ${item.price}` : ""}
                    </span>
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={() => removeFromShortlist(item.id)}
                  aria-label={`Remove ${item.title}`}
                  className="w-11 h-11 rounded-full flex items-center justify-center text-mgr-text-neutral hover:text-rose-400 hover:bg-rose-950/30 transition-colors shrink-0"
                >
                  <CloseIcon size={16} />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Drawer>
  );
}
