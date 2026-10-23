"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";

export default function Footer() {
  const [modalType, setModalType] = useState<"privacy" | "terms" | null>(null);

  return (
    <footer className="bg-mgr-surface py-[80px] border-t border-mgr-primary/10 relative">
      <div className="flex flex-col md:flex-row justify-between items-center px-6 md:px-20 max-w-[1440px] mx-auto gap-12">
        
        {/* Footer Brand */}
        <div className="mb-8 md:mb-0 text-center md:text-left flex flex-col items-center md:items-start">
          <Link href="/" className="block mb-4 transition-opacity hover:opacity-80 duration-300">
            <Image 
              src="https://res.cloudinary.com/hewpj3ti/image/upload/v1785046551/mgr_logo_cropped_tua45d.png"
              alt="MGR Couture"
              width={180}
              height={50}
              unoptimized
              className="h-8 w-auto md:h-10"
            />
          </Link>
          <span className="font-body text-xs text-mgr-text-neutral tracking-widest uppercase block">
            Bespoke Elegance • Timely Worldwide Delivery
          </span>
        </div>

        {/* Footer Links — All Clickable & Openable */}
        <div className="flex flex-wrap justify-center md:justify-end gap-x-12 gap-y-6">
          <button 
            type="button"
            onClick={() => setModalType("privacy")}
            className="text-mgr-text-neutral hover:text-mgr-primary transition-colors duration-300 font-body text-[10px] uppercase tracking-[0.2em] cursor-pointer"
          >
            Privacy Policy
          </button>
          
          <button 
            type="button"
            onClick={() => setModalType("terms")}
            className="text-mgr-text-neutral hover:text-mgr-primary transition-colors duration-300 font-body text-[10px] uppercase tracking-[0.2em] cursor-pointer"
          >
            Terms of Service
          </button>
          
          <Link 
            href="/atelier" 
            className="text-mgr-text-neutral hover:text-mgr-primary transition-colors duration-300 font-body text-[10px] uppercase tracking-[0.2em]"
          >
            Atelier Booking
          </Link>

          <Link 
            href="/admin/dashboard" 
            className="text-mgr-text-neutral/40 hover:text-mgr-primary transition-colors duration-300 font-body text-[10px] uppercase tracking-[0.2em]"
          >
            Staff Portal
          </Link>
        </div>
      </div>

      {/* Copyright */}
      <div className="mt-16 text-center border-t border-mgr-primary/5 pt-8 mx-6 md:mx-20 max-w-[1440px] md:mx-auto">
        <p className="text-mgr-text-neutral/60 font-body text-[10px] tracking-[0.3em] uppercase">
          © {new Date().getFullYear()} MGR COUTURE. ALL RIGHTS RESERVED.
        </p>
      </div>

      {/* --- LEGAL / BESPOKE POLICY MODAL --- */}
      {modalType && (
        <div 
          className="fixed inset-0 bg-black/80 backdrop-blur-md z-[300] flex items-center justify-center p-6 animate-fade-in"
          onClick={() => setModalType(null)}
        >
          <div 
            className="bg-mgr-surface border border-mgr-primary/30 w-full max-w-xl p-8 md:p-10 rounded-2xl shadow-2xl relative max-h-[85vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-4 border-b border-mgr-primary/15 mb-6">
              <h3 className="font-display text-2xl text-mgr-foreground">
                {modalType === "privacy" ? "Privacy & Client Discretion" : "Bespoke Terms & Commission Guidelines"}
              </h3>
              <button
                type="button"
                onClick={() => setModalType(null)}
                className="w-8 h-8 rounded-full bg-mgr-background flex items-center justify-center text-mgr-text-neutral hover:text-mgr-primary transition-colors border border-mgr-primary/20 cursor-pointer"
                aria-label="Close modal"
              >
                ✕
              </button>
            </div>

            {/* Modal Body */}
            {modalType === "privacy" ? (
              <div className="space-y-4 font-body text-xs text-mgr-text-neutral leading-relaxed">
                <p>
                  At MGR Couture, discretion is paramount. We treat client information, bespoke measurements, fitting photographs, and event dates with uncompromising confidentiality.
                </p>
                <p>
                  <strong className="text-mgr-primary uppercase tracking-wider block mb-1">Data Collection:</strong>
                  Personal details collected via our inquiry forms and lookbook drawers are utilized strictly for consultation scheduling, fabric procurement, and direct concierge communication via WhatsApp and email.
                </p>
                <p>
                  <strong className="text-mgr-primary uppercase tracking-wider block mb-1">Confidentiality:</strong>
                  We do not monetize, sell, or disclose client identities or lookbook requests to third parties. Lookbook fitting assets remain strictly within our private atelier archives.
                </p>
              </div>
            ) : (
              <div className="space-y-4 font-body text-xs text-mgr-text-neutral leading-relaxed">
                <p>
                  Every MGR Couture garment is a handcrafted, bespoke creation tailored to your distinctive personality and individual specifications.
                </p>
                <p>
                  <strong className="text-mgr-primary uppercase tracking-wider block mb-1">Fittings & Measurements:</strong>
                  Bespoke garments are cut using customized pattern blocks. Clients are advised to ensure accurate measurements during consultation. Milestones and fitting sessions are mutually confirmed prior to construction.
                </p>
                <p>
                  <strong className="text-mgr-primary uppercase tracking-wider block mb-1">Our Hallmark Guarantee:</strong>
                  We take pride in our 100% timely delivery record. We do not accept sudden style compromises or unannounced delays—your piece is delivered as envisioned, strictly on your timeline.
                </p>
              </div>
            )}

            {/* Modal Footer */}
            <div className="mt-8 pt-4 border-t border-mgr-primary/15 flex justify-end">
              <button
                type="button"
                onClick={() => setModalType(null)}
                className="px-6 py-2.5 bg-mgr-primary/15 text-mgr-primary border border-mgr-primary/30 rounded font-body text-xs uppercase tracking-widest hover:bg-mgr-primary hover:text-mgr-background transition-all"
              >
                Understood
              </button>
            </div>
          </div>
        </div>
      )}
    </footer>
  );
}
