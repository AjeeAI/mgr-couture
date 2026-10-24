"use client";

import Image from "next/image";
import Link from "next/link";
import { useShortlist } from "@/components/providers/ShortlistContext";
import { useContactSettings } from "@/lib/queries/settings";

export default function ShortlistDrawer() {
  const { shortlist, removeFromShortlist, clearShortlist, isBagOpen, setIsBagOpen } = useShortlist();
  const { whatsappNumber } = useContactSettings();

  if (!isBagOpen) return null;

  const handleWhatsAppConsultation = () => {
    if (shortlist.length === 0) return;
    const piecesList = shortlist
      .map((item, idx) => `${idx + 1}. ${item.title} (SKU: ${item.sku})`)
      .join("\n");
    const text = `Hello MGR Couture Atelier,\n\nI would like to enquire about the following pieces from your bespoke collection:\n\n${piecesList}\n\nPlease advise on availability, measurements, and consultation scheduling.`;
    const cleanNumber = whatsappNumber.replace(/[^0-9]/g, "");
    const url = `https://wa.me/${cleanNumber}?text=${encodeURIComponent(text)}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[250] transition-opacity duration-300"
        onClick={() => setIsBagOpen(false)}
      />

      {/* Slide-over Panel */}
      <div 
        className="fixed top-0 right-0 h-full w-full max-w-md bg-mgr-surface z-[251] shadow-2xl border-l border-mgr-primary/20 flex flex-col transform transition-transform duration-500 ease-out"
        role="dialog"
        aria-modal="true"
        aria-label="Bespoke Shortlist"
      >
        {/* Drawer Header */}
        <div className="flex items-center justify-between px-6 py-6 border-b border-mgr-primary/15 bg-mgr-surface">
          <div>
            <p className="font-body text-[10px] text-mgr-primary uppercase tracking-[0.25em] font-semibold">
              Bespoke Wardrobe
            </p>
            <h2 className="font-display text-2xl text-mgr-foreground">
              Your Shortlist ({shortlist.length})
            </h2>
          </div>
          
          <button
            onClick={() => setIsBagOpen(false)}
            aria-label="Close Shortlist"
            className="w-10 h-10 bg-mgr-background rounded-full flex items-center justify-center text-mgr-foreground hover:text-mgr-primary transition-colors border border-mgr-primary/20 cursor-pointer"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>

        {/* Shortlist Content */}
        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-4">
          {shortlist.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center px-4 py-16">
              <div className="w-16 h-16 rounded-full bg-mgr-primary/10 border border-mgr-primary/30 flex items-center justify-center text-mgr-primary mb-6">
                <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
                  <path d="M3 6h18" />
                  <path d="M16 10a4 4 0 0 1-8 0" />
                </svg>
              </div>
              <h3 className="font-display text-xl text-mgr-foreground mb-2">
                Your shortlist is empty
              </h3>
              <p className="font-body text-xs text-mgr-text-neutral mb-8 leading-relaxed max-w-xs">
                Explore our digital archive and shortlist your favorite garments to discuss during your private consultation.
              </p>
              <Link
                href="/collections"
                onClick={() => setIsBagOpen(false)}
                className="px-8 py-3.5 bg-mgr-primary text-mgr-background font-body text-xs uppercase tracking-widest hover:bg-white transition-all font-bold"
              >
                Explore Collections
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between text-[11px] font-body text-mgr-text-neutral pb-2 border-b border-mgr-primary/10">
                <span>Selected Pieces ({shortlist.length})</span>
                <button
                  onClick={clearShortlist}
                  className="text-mgr-primary/80 hover:text-rose-400 transition-colors uppercase tracking-wider text-[10px]"
                >
                  Clear All
                </button>
              </div>

              {shortlist.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center gap-4 p-3 bg-mgr-background/50 border border-mgr-primary/15 rounded-xl hover:border-mgr-primary/30 transition-all group"
                >
                  {/* Thumbnail */}
                  <div className="relative w-16 h-20 bg-mgr-surface rounded-lg overflow-hidden shrink-0 border border-mgr-primary/20">
                    <Image
                      src={item.images?.[0] || "https://res.cloudinary.com/hewpj3ti/image/upload/v1785046898/dress1_ywli2j.png"}
                      alt={item.title}
                      fill
                      unoptimized
                      className="object-cover"
                    />
                  </div>

                  {/* Details */}
                  <div className="flex-1 min-w-0">
                    <span className="inline-block text-[9px] font-body text-mgr-primary bg-black/60 border border-mgr-primary/30 px-2 py-0.5 rounded-full uppercase tracking-wider mb-1">
                      {item.sku}
                    </span>
                    <h4 className="font-display text-sm text-mgr-foreground truncate">
                      {item.title}
                    </h4>
                    <p className="font-body text-[11px] text-mgr-text-neutral">
                      {item.category} {item.price ? `• ${item.price}` : ""}
                    </p>
                  </div>

                  {/* Remove Button */}
                  <button
                    onClick={() => removeFromShortlist(item.id)}
                    aria-label={`Remove ${item.title}`}
                    className="w-8 h-8 rounded-full flex items-center justify-center text-mgr-text-neutral hover:text-rose-400 hover:bg-rose-950/30 transition-colors cursor-pointer shrink-0"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M18 6 6 18" />
                      <path d="m6 6 12 12" />
                    </svg>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        {shortlist.length > 0 && (
          <div className="p-6 border-t border-mgr-primary/15 bg-mgr-surface space-y-3">
            <button
              onClick={handleWhatsAppConsultation}
              className="w-full py-4 bg-emerald-600 hover:bg-emerald-500 text-white font-body text-xs uppercase tracking-widest font-bold transition-all flex items-center justify-center gap-2.5 shadow-lg cursor-pointer"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>
              </svg>
              <span>Consult via WhatsApp</span>
            </button>

            <Link
              href="/atelier"
              onClick={() => setIsBagOpen(false)}
              className="w-full py-3.5 bg-mgr-primary/15 border border-mgr-primary/40 text-mgr-primary hover:bg-mgr-primary hover:text-mgr-background font-body text-xs uppercase tracking-widest text-center transition-all block font-semibold"
            >
              Book Studio Consultation
            </Link>

            <p className="font-body text-[10px] text-center text-mgr-text-neutral tracking-wider pt-1">
              Private fittings, custom fabric sourcing & worldwide delivery.
            </p>
          </div>
        )}
      </div>
    </>
  );
}
