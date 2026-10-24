"use client";

import Link from "next/link";
import { useShortlist } from "@/components/providers/ShortlistContext";
import { useContactSettings } from "@/lib/queries/settings";

export default function ClientConciergeModal() {
  const { isConciergeOpen, setIsConciergeOpen, setIsBagOpen, shortlist } = useShortlist();
  const { whatsappNumber, phoneDisplay } = useContactSettings();

  if (!isConciergeOpen) return null;

  const handleDirectWhatsApp = () => {
    const text = "Hello MGR Couture Atelier, I would like to speak with a private client stylist regarding a bespoke commission.";
    const cleanNumber = whatsappNumber.replace(/[^0-9]/g, "");
    window.open(`https://wa.me/${cleanNumber}?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
  };

  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/75 backdrop-blur-sm z-[250] transition-opacity duration-300"
        onClick={() => setIsConciergeOpen(false)}
      />

      {/* Modal Container */}
      <div 
        className="fixed top-0 right-0 h-full w-full max-w-md bg-mgr-surface z-[251] shadow-2xl border-l border-mgr-primary/20 flex flex-col transform transition-transform duration-500 ease-out"
        role="dialog"
        aria-modal="true"
        aria-label="Client Services and Concierge"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-6 border-b border-mgr-primary/15 bg-mgr-surface">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              <p className="font-body text-[10px] text-emerald-400 uppercase tracking-[0.25em] font-semibold">
                Atelier Concierge Online
              </p>
            </div>
            <h2 className="font-display text-2xl text-mgr-foreground">
              Client Services
            </h2>
          </div>
          
          <button
            onClick={() => setIsConciergeOpen(false)}
            aria-label="Close Concierge"
            className="w-10 h-10 bg-mgr-background rounded-full flex items-center justify-center text-mgr-foreground hover:text-mgr-primary transition-colors border border-mgr-primary/20 cursor-pointer"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          
          {/* VIP WhatsApp Card */}
          <div className="p-6 bg-mgr-background/70 border border-mgr-primary/20 rounded-2xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-mgr-primary/5 rounded-full blur-2xl"></div>
            
            <p className="font-body text-[10px] text-mgr-primary tracking-widest uppercase mb-1 font-semibold">
              Instant Private Channel
            </p>
            <h3 className="font-display text-xl text-mgr-foreground mb-2">
              VIP WhatsApp Stylist
            </h3>
            <p className="font-body text-xs text-mgr-text-neutral mb-4 leading-relaxed">
              Connect directly with our head stylist for instant fabric recommendations, timeline estimates, and private event fittings.
            </p>
            
            <button
              onClick={handleDirectWhatsApp}
              className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-500 text-white font-body text-xs uppercase tracking-widest font-bold transition-all flex items-center justify-center gap-2 rounded-lg shadow-md cursor-pointer"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>
              </svg>
              <span>Chat via WhatsApp ({phoneDisplay})</span>
            </button>
          </div>

          {/* Bespoke Booking Link */}
          <div className="p-6 bg-mgr-background/40 border border-mgr-primary/10 rounded-2xl hover:border-mgr-primary/30 transition-all">
            <h3 className="font-display text-lg text-mgr-foreground mb-1">
              Book a Private Consultation
            </h3>
            <p className="font-body text-xs text-mgr-text-neutral mb-4 leading-relaxed">
              Reserve your tailored consultation at the MGR Couture Atelier or schedule a remote measurement session.
            </p>
            <Link
              href="/atelier"
              onClick={() => setIsConciergeOpen(false)}
              className="inline-flex items-center gap-2 font-body text-xs text-mgr-primary hover:text-white uppercase tracking-widest transition-colors font-semibold"
            >
              <span>Begin Atelier Booking &rarr;</span>
            </Link>
          </div>

          {/* Shortlist Quick Access */}
          <div className="p-6 bg-mgr-background/40 border border-mgr-primary/10 rounded-2xl">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-display text-lg text-mgr-foreground">
                Your Bespoke Shortlist
              </h3>
              <span className="font-body text-xs text-mgr-primary font-bold">
                {shortlist.length} item{shortlist.length === 1 ? "" : "s"}
              </span>
            </div>
            <p className="font-body text-xs text-mgr-text-neutral mb-4">
              Review saved archive pieces and submit them together in a consolidated consultation request.
            </p>
            <button
              onClick={() => {
                setIsConciergeOpen(false);
                setIsBagOpen(true);
              }}
              className="w-full py-3 bg-mgr-primary/15 border border-mgr-primary/30 text-mgr-primary hover:bg-mgr-primary hover:text-mgr-background font-body text-xs uppercase tracking-widest transition-all rounded-lg font-semibold cursor-pointer"
            >
              Open Shortlist Drawer
            </button>
          </div>

          {/* Bespoke Journey Information */}
          <div className="px-2 space-y-3">
            <p className="font-body text-[10px] text-mgr-primary uppercase tracking-[0.2em] font-semibold">
              The Bespoke Commitment
            </p>
            <ul className="space-y-2.5 font-body text-xs text-mgr-text-neutral">
              <li className="flex items-start gap-2">
                <span className="text-mgr-primary">◆</span>
                <span><strong>Tailoring Timeline:</strong> 2 to 4 weeks depending on silhouette intricacy.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-mgr-primary">◆</span>
                <span><strong>Worldwide Delivery:</strong> Insured white-glove international dispatch.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-mgr-primary">◆</span>
                <span><strong>Confidentiality:</strong> Private red carpet & VIP discretion guaranteed.</span>
              </li>
            </ul>
          </div>

        </div>

        {/* Staff Portal Link */}
        <div className="p-6 border-t border-mgr-primary/15 bg-mgr-surface/90">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-body text-[10px] text-mgr-text-neutral uppercase tracking-wider">
                Atelier Administration
              </p>
              <p className="font-body text-xs text-mgr-foreground/80">
                Staff & Designer Terminal
              </p>
            </div>
            <Link
              href="/admin/dashboard"
              onClick={() => setIsConciergeOpen(false)}
              className="px-4 py-2 border border-mgr-primary/30 text-mgr-primary hover:bg-mgr-primary hover:text-mgr-background font-body text-[11px] uppercase tracking-widest transition-all rounded"
            >
              Staff Portal &rarr;
            </Link>
          </div>
        </div>

      </div>
    </>
  );
}
