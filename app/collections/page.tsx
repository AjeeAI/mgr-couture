"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Image from "next/image";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { useCatalog } from "@/lib/queries/catalog";
import { useContactSettings } from "@/lib/queries/settings";
import { useShortlist } from "@/components/providers/ShortlistContext";
import { getSupabaseBrowserClient } from "@/lib/supabase";
import type { CatalogItem } from "@/lib/types";

const categories = ["All", "Gowns", "Suits", "Traditional"];

function CollectionsContent() {
  const searchParams = useSearchParams();
  const preselectedSku = searchParams.get('sku');

  const { data: items = [], isLoading: loading } = useCatalog();
  const { whatsappNumber } = useContactSettings();
  const { toggleShortlist, isInShortlist } = useShortlist();
  const [activeCategory, setActiveCategory] = useState("All");
  
  // User selection override state (undefined means use URL parameter if available)
  const [selectedItemOverride, setSelectedItemOverride] = useState<CatalogItem | null | undefined>(undefined);

  // Derived selected item: user override takes precedence, fallback to URL parameter lookup
  const selectedItem = selectedItemOverride !== undefined
    ? selectedItemOverride
    : (preselectedSku && items.length > 0
        ? items.find((it) => it.sku.toLowerCase() === preselectedSku.toLowerCase()) || null
        : null);

  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  // Inquiry form states
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [specialRequests, setSpecialRequests] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Custom inline validation & error states
  const [fieldErrors, setFieldErrors] = useState<{ [key: string]: string }>({});
  const [submitError, setSubmitError] = useState<string | null>(null);

  const supabase = getSupabaseBrowserClient();

  const handleSelectItem = (item: CatalogItem | null) => {
    setSelectedItemOverride(item);
    setCurrentImageIndex(0);
    setFullName("");
    setEmail("");
    setPhone("");
    setEventDate("");
    setSpecialRequests("");
    setFieldErrors({});
    setSubmitError(null);
  };

  // Prevent background scrolling when the slide-over is open
  useEffect(() => {
    if (selectedItem) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => { document.body.style.overflow = 'unset'; };
  }, [selectedItem]);

  // Auto-scroll carousel logic
  useEffect(() => {
    if (!selectedItem || !selectedItem.images || selectedItem.images.length <= 1) return;
    
    const interval = setInterval(() => {
      setCurrentImageIndex((prevIndex) => 
        prevIndex === selectedItem.images.length - 1 ? 0 : prevIndex + 1
      );
    }, 4000);

    return () => clearInterval(interval);
  }, [selectedItem]);

  const handleNextImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (selectedItem && selectedItem.images) {
      setCurrentImageIndex((prev) => prev === selectedItem.images.length - 1 ? 0 : prev + 1);
    }
  };

  const handlePrevImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (selectedItem && selectedItem.images) {
      setCurrentImageIndex((prev) => prev === 0 ? selectedItem.images.length - 1 : prev - 1);
    }
  };

  const validateInquiryForm = () => {
    const errs: { [key: string]: string } = {};

    if (!fullName.trim()) {
      errs.fullName = "Please enter your full name.";
    }

    if (!email.trim()) {
      errs.email = "Please enter your email address.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errs.email = "Please enter a valid email address (e.g. victoria@domain.com).";
    }

    if (!phone.trim()) {
      errs.phone = "Please enter your WhatsApp or contact phone number.";
    } else if (phone.replace(/\D/g, "").length < 7) {
      errs.phone = "Please enter a valid phone number with country code.";
    }

    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  // Handle Form Submission, Database Logging, and WhatsApp Handoff
  const handleInquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    if (!selectedItem) return;

    if (!validateInquiryForm()) {
      return;
    }

    setIsSubmitting(true);

    try {
      const formattedDate = eventDate ? new Date(eventDate).toLocaleDateString() : "Not specified";

      // 1. Save lead securely to Supabase inquiries table
      const { error } = await supabase.from('inquiries').insert([
        {
          full_name: fullName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          event_date: eventDate || null,
          sku_reference: selectedItem.sku,
          item_title: selectedItem.title,
          special_requests: `Event / Collection Date: ${formattedDate}\nNotes: ${specialRequests.trim() || "None"}`,
        }
      ]);

      if (error) {
        console.error("Database log error:", error.message);
      }

      // 2. Format pre-filled WhatsApp message including image link, event date, and client details
      const primaryImage = selectedItem.images?.[0] || "";
      const message = encodeURIComponent(
        `Hello MGR Couture, I have submitted an inquiry on your website and would like to proceed.\n\n` +
        `*Piece:* ${selectedItem.title} (${selectedItem.sku})\n` +
        `*Category:* ${selectedItem.category}\n\n` +
        `*Client Name:* ${fullName.trim()}\n` +
        `*Phone / WhatsApp:* ${phone.trim()}\n` +
        `*Email:* ${email.trim()}\n` +
        `*Event / Collection Date:* ${formattedDate}\n` +
        `*Notes:* ${specialRequests.trim() || "None"}\n\n` +
        `*Lookbook Image Preview:* ${primaryImage}`
      );

      const targetNumber = whatsappNumber || "2349065440091";
      const whatsappUrl = `https://wa.me/${targetNumber}?text=${message}`;

      // 3. Close slide-over and open WhatsApp handoff
      handleSelectItem(null);
      window.open(whatsappUrl, '_blank');
    } catch (err: unknown) {
      console.error("Submission failed:", err);
      const msg = err instanceof Error ? err.message : "An unexpected error occurred. Please try again.";
      setSubmitError(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredItems = activeCategory === "All" 
    ? items 
    : items.filter(item => item.category === activeCategory);

  return (
    <div className="min-h-screen flex flex-col bg-mgr-background selection:bg-mgr-primary/30 selection:text-white">
      <Header />

      <main className="flex-grow pt-32 pb-24 md:pt-40 md:pb-32">
        <div className="max-w-[1440px] mx-auto px-6 md:px-20">
          
          {/* Page Header */}
          <div className="mb-16 text-center">
            <p className="font-body text-xs text-mgr-primary mb-4 tracking-[0.3em] uppercase font-semibold">
              The Archive
            </p>
            <h1 className="font-display text-4xl md:text-6xl text-mgr-foreground mb-6">
              Our Collections
            </h1>
            <p className="font-body text-mgr-text-neutral max-w-xl mx-auto">
              Explore our curated selection of bespoke garments. Each piece is a testament to meticulous craftsmanship and timeless design.
            </p>
          </div>

          {/* Category Filter */}
          <div className="flex flex-wrap justify-center gap-8 mb-16 border-b border-mgr-primary/10 pb-6">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setActiveCategory(category)}
                className={`font-body text-xs tracking-widest uppercase transition-colors duration-300 ${
                  activeCategory === category 
                    ? "text-mgr-primary border-b border-mgr-primary pb-1" 
                    : "text-mgr-text-neutral hover:text-mgr-foreground"
                }`}
              >
                {category}
              </button>
            ))}
          </div>

          {/* Catalog Grid */}
          {loading ? (
            <div className="py-24 text-center font-body text-xs text-mgr-text-neutral tracking-widest uppercase">
              Loading collections from archive...
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="py-24 text-center font-body text-xs text-mgr-text-neutral tracking-widest uppercase">
              No garments found in this category.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-12">
              {filteredItems.map((item) => (
                <div 
                  key={item.id} 
                  className="group cursor-pointer"
                  onClick={() => handleSelectItem(item)}
                >
                  
                  {/* Image Container */}
                  <div className="relative aspect-[3/4] overflow-hidden mb-6 bg-mgr-surface rounded-2xl border border-mgr-primary/15 shadow-xl transition-all duration-500 group-hover:border-mgr-primary/40">
                    <Image
                      src={item.images?.[0] || "https://res.cloudinary.com/hewpj3ti/image/upload/v1785046898/dress1_ywli2j.png"}
                      alt={item.title}
                      fill
                      unoptimized
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      className="object-cover transition-transform duration-[1.5s] ease-out group-hover:scale-105"
                    />

                    {/* Darkened High-Contrast SKU Badge */}
                    <div className="absolute top-4 left-4 z-10">
                      <span className="bg-black/80 backdrop-blur-md text-mgr-primary border border-mgr-primary/40 px-3 py-1 font-body text-[10px] font-semibold tracking-widest rounded-full uppercase shadow-lg">
                        {item.sku}
                      </span>
                    </div>
                    
                    <div className="absolute inset-0 bg-mgr-background/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                    
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                      <span className="bg-mgr-background/90 backdrop-blur-md border border-mgr-primary/40 text-mgr-primary font-body text-[10px] tracking-widest px-6 py-3 uppercase rounded-full gold-bloom">
                        View Details
                      </span>
                    </div>
                  </div>

                  {/* Product Info */}
                  <div className="text-center">
                    <p className="font-body text-[10px] text-mgr-text-neutral tracking-widest uppercase mb-1">
                      {item.category}
                    </p>
                    <h3 className="font-display text-xl text-mgr-foreground transition-colors group-hover:text-mgr-primary mb-2">
                      {item.title}
                    </h3>
                    {item.price && (
                      <p className="font-body text-sm text-mgr-primary tracking-wider">
                        {item.price}
                      </p>
                    )}
                  </div>
                  
                </div>
              ))}
            </div>
          )}

        </div>
      </main>

      <Footer />

      {/* --- SLIDE-OVER OVERLAY & PANEL --- */}
      <div 
        className={`fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] transition-opacity duration-500 ${
          selectedItem ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
        onClick={() => handleSelectItem(null)}
      ></div>

      <div 
        className={`fixed top-0 right-0 h-full w-full md:w-[500px] bg-mgr-surface z-[101] shadow-2xl transform transition-transform duration-500 ease-out flex flex-col border-l border-mgr-primary/20 overflow-y-auto ${
          selectedItem ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {selectedItem && (
          <div className="flex flex-col min-h-full">
            {/* Close Button */}
            <button 
              onClick={() => handleSelectItem(null)}
              className="absolute top-6 right-6 z-20 w-10 h-10 bg-mgr-background/50 backdrop-blur-md rounded-full flex items-center justify-center text-mgr-foreground hover:text-mgr-primary hover:bg-mgr-background transition-colors border border-mgr-primary/20 cursor-pointer"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </button>

            {/* Feature Image Carousel */}
            <div className="relative w-full aspect-[4/5] bg-mgr-background group flex-shrink-0">
              {selectedItem.images?.map((img, idx) => (
                <Image
                  key={idx}
                  src={img}
                  alt={`${selectedItem.title} - Image ${idx + 1}`}
                  fill
                  unoptimized
                  className={`object-cover transition-opacity duration-700 ease-in-out ${
                    idx === currentImageIndex ? "opacity-100 z-10" : "opacity-0 z-0"
                  }`}
                />
              ))}

              {/* Carousel Navigation */}
              {selectedItem.images && selectedItem.images.length > 1 && (
                <>
                  <div className="absolute inset-0 flex items-center justify-between px-4 z-20 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <button 
                      onClick={handlePrevImage}
                      className="w-10 h-10 rounded-full bg-mgr-background/30 backdrop-blur-sm border border-mgr-primary/30 flex items-center justify-center text-white hover:bg-mgr-primary/20 hover:text-mgr-primary transition-all cursor-pointer"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
                    </button>
                    <button 
                      onClick={handleNextImage}
                      className="w-10 h-10 rounded-full bg-mgr-background/30 backdrop-blur-sm border border-mgr-primary/30 flex items-center justify-center text-white hover:bg-mgr-primary/20 hover:text-mgr-primary transition-all cursor-pointer"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6"/></svg>
                    </button>
                  </div>

                  <div className="absolute bottom-6 left-0 right-0 flex justify-center gap-2 z-20">
                    {selectedItem.images.map((_, idx) => (
                      <button
                        key={idx}
                        onClick={(e) => {
                          e.stopPropagation();
                          setCurrentImageIndex(idx);
                        }}
                        className={`h-1 transition-all duration-500 rounded-full cursor-pointer ${
                          idx === currentImageIndex 
                            ? "w-6 bg-mgr-primary" 
                            : "w-2 bg-white/50 hover:bg-white/80"
                        }`}
                        aria-label={`Go to slide ${idx + 1}`}
                      />
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* Details & Inquiry Form Content */}
            <div className="p-8 md:p-12 flex-grow">
              <p className="font-body text-[10px] text-mgr-primary tracking-widest uppercase mb-4">
                {selectedItem.sku} • {selectedItem.category}
              </p>
              <h2 className="font-display text-3xl text-mgr-foreground mb-2">
                {selectedItem.title}
              </h2>
              {selectedItem.price && (
                <p className="font-body text-xl text-mgr-primary tracking-wider mb-4">
                  {selectedItem.price}
                </p>
              )}
              
              <div className="space-y-4 font-body text-sm text-mgr-text-neutral leading-relaxed mb-6">
                <p>{selectedItem.description}</p>
              </div>

              {/* Bespoke Shortlist & Bag Action */}
              <div className="mb-8">
                <button
                  type="button"
                  onClick={() => toggleShortlist(selectedItem)}
                  className={`w-full py-3.5 px-4 font-body text-xs uppercase tracking-widest font-semibold flex items-center justify-center gap-2.5 border transition-all rounded-sm cursor-pointer ${
                    isInShortlist(selectedItem.id)
                      ? "bg-mgr-primary text-mgr-background border-mgr-primary shadow-gold"
                      : "bg-mgr-primary/10 border-mgr-primary/30 text-mgr-primary hover:bg-mgr-primary/20"
                  }`}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill={isInShortlist(selectedItem.id) ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
                    <path d="M3 6h18" />
                    <path d="M16 10a4 4 0 0 1-8 0" />
                  </svg>
                  <span>{isInShortlist(selectedItem.id) ? "Shortlisted in Bag ✓" : "Add to Bespoke Shortlist"}</span>
                </button>
              </div>

              {/* Inquiry Form with Custom Inline Validation */}
              <form onSubmit={handleInquirySubmit} noValidate className="space-y-6 pt-6 border-t border-mgr-primary/25">
                <h3 className="font-display text-xl text-mgr-foreground">
                  Consultation & Inquiry
                </h3>
                <p className="font-body text-xs text-mgr-text-neutral">
                  Fill out your details below to log your inquiry and proceed directly to WhatsApp with your lookbook request.
                </p>

                {/* Full Name */}
                <div>
                  <label className="block font-body text-[10px] text-mgr-text-neutral mb-2 uppercase tracking-widest">
                    Full Name <span className="text-mgr-primary">*</span>
                  </label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => {
                      setFullName(e.target.value);
                      if (fieldErrors.fullName) setFieldErrors(prev => ({ ...prev, fullName: "" }));
                    }}
                    placeholder="e.g. Victoria Sterling"
                    className={`w-full bg-transparent border-0 border-b px-0 py-3 transition-colors placeholder:text-mgr-text-neutral/30 text-mgr-foreground font-body text-sm outline-none ${
                      fieldErrors.fullName 
                        ? "border-rose-400 focus:border-rose-400" 
                        : "border-mgr-primary/30 focus:border-mgr-secondary"
                    }`}
                  />
                  {fieldErrors.fullName && (
                    <p className="mt-1.5 text-rose-400 font-body text-[11px] tracking-wide flex items-center gap-1.5 animate-fade-in">
                      <span className="text-[10px]">⚠</span> {fieldErrors.fullName}
                    </p>
                  )}
                </div>

                {/* Email Address */}
                <div>
                  <label className="block font-body text-[10px] text-mgr-text-neutral mb-2 uppercase tracking-widest">
                    Email Address <span className="text-mgr-primary">*</span>
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (fieldErrors.email) setFieldErrors(prev => ({ ...prev, email: "" }));
                    }}
                    placeholder="e.g. victoria@example.com"
                    className={`w-full bg-transparent border-0 border-b px-0 py-3 transition-colors placeholder:text-mgr-text-neutral/30 text-mgr-foreground font-body text-sm outline-none ${
                      fieldErrors.email 
                        ? "border-rose-400 focus:border-rose-400" 
                        : "border-mgr-primary/30 focus:border-mgr-secondary"
                    }`}
                  />
                  {fieldErrors.email && (
                    <p className="mt-1.5 text-rose-400 font-body text-[11px] tracking-wide flex items-center gap-1.5 animate-fade-in">
                      <span className="text-[10px]">⚠</span> {fieldErrors.email}
                    </p>
                  )}
                </div>

                {/* Phone and Event Date Row */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="relative">
                    <label htmlFor="phone" className="block font-body text-[10px] text-mgr-text-neutral mb-2 uppercase tracking-[0.2em]">
                      WhatsApp / Contact <span className="text-mgr-primary">*</span>
                    </label>
                    <input 
                      type="tel" 
                      id="phone"
                      name="phone" 
                      value={phone}
                      onChange={(e) => {
                        setPhone(e.target.value);
                        if (fieldErrors.phone) setFieldErrors(prev => ({ ...prev, phone: "" }));
                      }}
                      placeholder="+234 800 000 0000"
                      className={`w-full bg-transparent border-0 border-b px-0 py-3 transition-colors placeholder:text-mgr-text-neutral/30 text-mgr-foreground font-body text-sm outline-none ${
                        fieldErrors.phone 
                          ? "border-rose-400 focus:border-rose-400" 
                          : "border-mgr-primary/30 focus:border-mgr-secondary"
                      }`} 
                    />
                    {fieldErrors.phone && (
                      <p className="mt-1.5 text-rose-400 font-body text-[11px] tracking-wide flex items-center gap-1.5 animate-fade-in">
                        <span className="text-[10px]">⚠</span> {fieldErrors.phone}
                      </p>
                    )}
                  </div>
                  
                  <div className="relative">
                    <label htmlFor="eventDate" className="block font-body text-[10px] text-mgr-text-neutral mb-2 uppercase tracking-[0.2em]">
                      Event / Collection Date
                    </label>
                    <input 
                      type="date" 
                      id="eventDate"
                      name="eventDate" 
                      value={eventDate}
                      onChange={(e) => setEventDate(e.target.value)}
                      className="w-full bg-transparent border-0 border-b border-mgr-primary/30 focus:border-mgr-secondary px-0 py-3 transition-colors text-mgr-foreground font-body text-sm outline-none cursor-pointer" 
                    />
                  </div>
                </div>

                {/* Special Requests */}
                <div>
                  <label className="block font-body text-[10px] text-mgr-text-neutral mb-2 uppercase tracking-widest">
                    Special Requests / Timeline Notes
                  </label>
                  <textarea
                    rows={3}
                    value={specialRequests}
                    onChange={(e) => setSpecialRequests(e.target.value)}
                    placeholder="Mention any custom measurements, fitting preferences, or event details..."
                    className="w-full bg-transparent border-0 border-b border-mgr-primary/30 focus:border-mgr-secondary px-0 py-3 transition-colors placeholder:text-mgr-text-neutral/30 text-mgr-foreground font-body text-sm outline-none resize-none"
                  ></textarea>
                </div>

                {/* Inline Server / Submission Error Banner (Replaces native browser alert) */}
                {submitError && (
                  <div className="p-4 bg-rose-950/40 border border-rose-500/40 text-rose-300 font-body text-xs rounded-xl flex items-center gap-2">
                    <span className="text-sm">⚠</span>
                    <p>{submitError}</p>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-5 flex items-center justify-center bg-mgr-primary/10 text-mgr-primary border border-mgr-primary/40 hover:bg-mgr-primary hover:text-mgr-background transition-all duration-300 font-body text-xs uppercase tracking-widest font-bold gold-bloom disabled:opacity-50 cursor-pointer mt-4"
                >
                  {isSubmitting ? "Logging Lead..." : "Submit & Continue to WhatsApp ➔"}
                </button>
              </form>
            </div>
          </div>
        )}
      </div>

    </div>
  );
}

export default function CollectionsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-mgr-background">
          <div className="w-8 h-8 border-2 border-mgr-primary border-t-transparent rounded-full animate-spin"></div>
        </div>
      }
    >
      <CollectionsContent />
    </Suspense>
  );
}
