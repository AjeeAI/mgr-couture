"use client";

import { useState } from "react";
import Link from "next/link";
import type { Inquiry } from "@/lib/types";

interface InquiriesViewProps {
  inquiries: Inquiry[];
}

export default function InquiriesView({ inquiries }: InquiriesViewProps) {
  const [selectedInquiry, setSelectedInquiry] = useState<Inquiry | null>(null);

  const formatDate = (dateString: string | null | undefined) => {
    if (!dateString) return "Not specified";
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return dateString;
    return new Intl.DateTimeFormat('en-US', { 
      month: 'short', 
      day: '2-digit', 
      year: 'numeric' 
    }).format(date);
  };

  const getCleanPhone = (phone: string | null | undefined) => {
    if (!phone) return "";
    return phone.replace(/[^0-9]/g, '');
  };

  return (
    <div>
      {/* Data Table */}
      <div className="bg-mgr-surface border border-mgr-primary/10 rounded-2xl shadow-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-mgr-primary/20 bg-mgr-background/50">
                <th className="p-6 font-body text-[10px] text-mgr-text-neutral tracking-[0.2em] uppercase whitespace-nowrap">Date Received</th>
                <th className="p-6 font-body text-[10px] text-mgr-text-neutral tracking-[0.2em] uppercase whitespace-nowrap">Client Details</th>
                <th className="p-6 font-body text-[10px] text-mgr-text-neutral tracking-[0.2em] uppercase whitespace-nowrap">Inquiry / SKU</th>
                <th className="p-6 font-body text-[10px] text-mgr-text-neutral tracking-[0.2em] uppercase min-w-[240px]">Special Requests</th>
                <th className="p-6 font-body text-[10px] text-mgr-text-neutral tracking-[0.2em] uppercase text-right whitespace-nowrap">Actions</th>
              </tr>
            </thead>
            
            <tbody className="divide-y divide-mgr-primary/10">
              {inquiries.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-16 text-center">
                    <p className="font-body text-mgr-text-neutral mb-2">No inquiries found in the database.</p>
                    <p className="font-body text-xs text-mgr-primary tracking-widest uppercase">Awaiting your first client inquiry.</p>
                  </td>
                </tr>
              ) : (
                inquiries.map((inquiry) => {
                  const cleanPhone = getCleanPhone(inquiry.phone);
                  return (
                    <tr 
                      key={inquiry.id} 
                      onClick={() => setSelectedInquiry(inquiry)}
                      className="hover:bg-mgr-primary/5 transition-colors group cursor-pointer"
                    >
                      
                      {/* Date */}
                      <td className="p-6 align-top whitespace-nowrap">
                        <p className="font-body text-sm text-mgr-foreground font-mono">
                          {formatDate(inquiry.created_at)}
                        </p>
                        {inquiry.event_date && (
                          <div className="font-body text-[10px] text-mgr-primary tracking-widest uppercase mt-2">
                            <span className="text-mgr-text-neutral/50 block">Event Date:</span>
                            <span className="font-semibold">{formatDate(inquiry.event_date)}</span>
                          </div>
                        )}
                      </td>

                      {/* Client Details */}
                      <td className="p-6 align-top">
                        <p className="font-display text-lg text-mgr-foreground mb-1 group-hover:text-mgr-primary transition-colors">
                          {inquiry.full_name}
                        </p>
                        <div className="flex flex-col gap-1 font-body text-xs text-mgr-text-neutral">
                          {inquiry.email && (
                            <a 
                              href={`mailto:${inquiry.email}`} 
                              onClick={(e) => e.stopPropagation()}
                              className="hover:text-mgr-primary transition-colors underline decoration-mgr-primary/20"
                            >
                              {inquiry.email}
                            </a>
                          )}
                          {cleanPhone ? (
                            <a 
                              href={`https://wa.me/${cleanPhone}`} 
                              target="_blank" 
                              rel="noopener noreferrer" 
                              onClick={(e) => e.stopPropagation()}
                              className="text-emerald-400 hover:text-emerald-300 transition-colors flex items-center gap-1 font-mono text-[11px]"
                            >
                              <span>WhatsApp:</span> {inquiry.phone}
                            </a>
                          ) : (
                            <span className="text-mgr-text-neutral/50 italic text-[11px]">No phone</span>
                          )}
                        </div>
                      </td>

                      {/* Inquiry / SKU */}
                      <td className="p-6 align-top">
                        {inquiry.item_title ? (
                          <div>
                            <p className="font-body text-sm text-mgr-foreground mb-1.5 font-medium">
                              {inquiry.item_title}
                            </p>
                            {inquiry.sku_reference && (
                              <Link
                                href={`/collections?sku=${encodeURIComponent(inquiry.sku_reference)}`}
                                target="_blank"
                                onClick={(e) => e.stopPropagation()}
                                className="inline-flex items-center gap-1 font-body text-[10px] border border-mgr-primary/40 bg-black/60 px-2.5 py-1 text-mgr-primary uppercase tracking-wider rounded hover:bg-mgr-primary hover:text-mgr-background transition-all"
                                title="Open piece in Archive"
                              >
                                {inquiry.sku_reference} ↗
                              </Link>
                            )}
                          </div>
                        ) : inquiry.sku_reference ? (
                          <Link
                            href={`/collections?sku=${encodeURIComponent(inquiry.sku_reference)}`}
                            target="_blank"
                            onClick={(e) => e.stopPropagation()}
                            className="inline-flex items-center gap-1 font-body text-[10px] border border-mgr-primary/40 bg-black/60 px-2.5 py-1 text-mgr-primary uppercase tracking-wider rounded hover:bg-mgr-primary hover:text-mgr-background transition-all"
                            title="Open piece in Archive"
                          >
                            {inquiry.sku_reference} ↗
                          </Link>
                        ) : (
                          <span className="font-body text-[10px] text-mgr-text-neutral tracking-widest uppercase italic bg-mgr-background/50 px-2.5 py-1 rounded border border-mgr-primary/10">
                            General Inquiry
                          </span>
                        )}
                      </td>

                      {/* Special Requests */}
                      <td className="p-6 align-top">
                        <p className="font-body text-sm text-mgr-text-neutral leading-relaxed line-clamp-2 group-hover:line-clamp-none transition-all">
                          {inquiry.special_requests || <span className="italic opacity-50">No additional notes provided.</span>}
                        </p>
                      </td>

                      {/* Actions */}
                      <td className="p-6 align-top text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-2">
                          {cleanPhone && (
                            <a
                              href={`https://wa.me/${cleanPhone}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              className="px-3 py-1.5 bg-emerald-950/60 text-emerald-300 border border-emerald-500/30 rounded font-body text-[10px] uppercase tracking-wider hover:bg-emerald-900 transition-colors"
                              title="Chat on WhatsApp"
                            >
                              WhatsApp
                            </a>
                          )}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedInquiry(inquiry);
                            }}
                            className="px-3 py-1.5 bg-mgr-primary/10 text-mgr-primary border border-mgr-primary/30 rounded font-body text-[10px] uppercase tracking-wider hover:bg-mgr-primary hover:text-mgr-background transition-all"
                          >
                            Open Details &rarr;
                          </button>
                        </div>
                      </td>

                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* --- INQUIRY DETAILS SLIDE-OVER DRAWER --- */}
      <div 
        className={`fixed inset-0 bg-black/70 backdrop-blur-sm z-[100] transition-opacity duration-300 ${
          selectedInquiry ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
        onClick={() => setSelectedInquiry(null)}
      ></div>

      <div 
        className={`fixed top-0 right-0 h-full w-full md:w-[540px] bg-mgr-surface z-[101] shadow-2xl transform transition-transform duration-500 ease-out flex flex-col border-l border-mgr-primary/20 overflow-y-auto ${
          selectedInquiry ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {selectedInquiry && (
          <div className="flex flex-col min-h-full p-8 md:p-10">
            
            {/* Header & Close Button */}
            <div className="flex items-center justify-between pb-6 border-b border-mgr-primary/15 mb-8">
              <div>
                <span className="font-body text-[10px] text-mgr-primary uppercase tracking-[0.25em] font-semibold">
                  Client Dossier
                </span>
                <h2 className="font-display text-2xl md:text-3xl text-mgr-foreground mt-1">
                  {selectedInquiry.full_name}
                </h2>
              </div>

              <button 
                onClick={() => setSelectedInquiry(null)}
                className="w-10 h-10 bg-mgr-background/80 hover:bg-mgr-background rounded-full flex items-center justify-center text-mgr-foreground hover:text-mgr-primary transition-colors border border-mgr-primary/20 cursor-pointer"
                aria-label="Close dossier"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
              </button>
            </div>

            {/* Quick Action Contact Hub */}
            <div className="grid grid-cols-2 gap-4 mb-8">
              {selectedInquiry.phone ? (
                <a
                  href={`https://wa.me/${getCleanPhone(selectedInquiry.phone)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-4 bg-emerald-950/40 border border-emerald-500/40 rounded-xl flex flex-col items-center justify-center text-center hover:bg-emerald-900/50 transition-all group"
                >
                  <span className="font-body text-[10px] text-emerald-400 uppercase tracking-widest mb-1">
                    WhatsApp Chat
                  </span>
                  <span className="font-mono text-xs text-white group-hover:underline">
                    {selectedInquiry.phone}
                  </span>
                </a>
              ) : (
                <div className="p-4 bg-mgr-background/40 border border-mgr-primary/10 rounded-xl text-center opacity-50">
                  <span className="font-body text-[10px] text-mgr-text-neutral uppercase tracking-widest">
                    No Phone Provided
                  </span>
                </div>
              )}

              {selectedInquiry.email ? (
                <a
                  href={`mailto:${selectedInquiry.email}`}
                  className="p-4 bg-mgr-primary/10 border border-mgr-primary/30 rounded-xl flex flex-col items-center justify-center text-center hover:bg-mgr-primary/20 transition-all group"
                >
                  <span className="font-body text-[10px] text-mgr-primary uppercase tracking-widest mb-1">
                    Send Email
                  </span>
                  <span className="font-body text-xs text-white truncate max-w-full group-hover:underline">
                    {selectedInquiry.email}
                  </span>
                </a>
              ) : (
                <div className="p-4 bg-mgr-background/40 border border-mgr-primary/10 rounded-xl text-center opacity-50">
                  <span className="font-body text-[10px] text-mgr-text-neutral uppercase tracking-widest">
                    No Email Provided
                  </span>
                </div>
              )}
            </div>

            {/* Inquiry Details Grid */}
            <div className="space-y-6 flex-grow">
              
              {/* Date Metadata */}
              <div className="grid grid-cols-2 gap-6 p-4 bg-mgr-background/40 border border-mgr-primary/10 rounded-xl">
                <div>
                  <span className="block font-body text-[10px] text-mgr-text-neutral uppercase tracking-widest mb-1">
                    Date Received
                  </span>
                  <span className="font-body text-xs text-mgr-foreground font-mono">
                    {formatDate(selectedInquiry.created_at)}
                  </span>
                </div>
                <div>
                  <span className="block font-body text-[10px] text-mgr-text-neutral uppercase tracking-widest mb-1">
                    Target Event Date
                  </span>
                  <span className="font-body text-xs text-mgr-primary font-semibold font-mono">
                    {formatDate(selectedInquiry.event_date)}
                  </span>
                </div>
              </div>

              {/* Garment Piece & SKU */}
              <div className="p-5 bg-mgr-background/40 border border-mgr-primary/10 rounded-xl">
                <span className="block font-body text-[10px] text-mgr-primary uppercase tracking-widest mb-2 font-semibold">
                  Garment Selection
                </span>
                
                {selectedInquiry.item_title || selectedInquiry.sku_reference ? (
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <h4 className="font-display text-lg text-mgr-foreground mb-1">
                        {selectedInquiry.item_title || "Bespoke Commission"}
                      </h4>
                      {selectedInquiry.sku_reference && (
                        <span className="font-mono text-xs text-mgr-primary bg-black/60 px-2 py-0.5 rounded border border-mgr-primary/30">
                          {selectedInquiry.sku_reference}
                        </span>
                      )}
                    </div>

                    {selectedInquiry.sku_reference && (
                      <Link
                        href={`/collections?sku=${encodeURIComponent(selectedInquiry.sku_reference)}`}
                        target="_blank"
                        className="px-4 py-2 bg-mgr-primary/15 text-mgr-primary border border-mgr-primary/40 rounded font-body text-xs uppercase tracking-wider hover:bg-mgr-primary hover:text-mgr-background transition-all whitespace-nowrap"
                      >
                        Open Piece ↗
                      </Link>
                    )}
                  </div>
                ) : (
                  <p className="font-body text-xs text-mgr-text-neutral italic">
                    General Bespoke Atelier Consultation (No specific catalogue piece referenced)
                  </p>
                )}
              </div>

              {/* Special Requests / Timeline Notes */}
              <div className="p-5 bg-mgr-background/40 border border-mgr-primary/10 rounded-xl">
                <span className="block font-body text-[10px] text-mgr-text-neutral uppercase tracking-widest mb-2">
                  Client Notes & Special Requests
                </span>
                <p className="font-body text-sm text-mgr-foreground leading-relaxed whitespace-pre-line">
                  {selectedInquiry.special_requests || "No additional requests recorded for this inquiry."}
                </p>
              </div>

            </div>

            {/* Bottom Dismiss Button */}
            <div className="pt-8 border-t border-mgr-primary/15 mt-8 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedInquiry(null)}
                className="px-6 py-2.5 bg-mgr-primary/10 text-mgr-primary border border-mgr-primary/30 rounded font-body text-xs uppercase tracking-widest hover:bg-mgr-primary hover:text-mgr-background transition-colors"
              >
                Close Dossier
              </button>
            </div>

          </div>
        )}
      </div>

    </div>
  );
}
