"use client";

import { useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { getSupabaseBrowserClient } from '@/lib/supabase';
import { useCatalog } from '@/lib/queries/catalog';
import { useContactSettings } from '@/lib/queries/settings';

// Fallback catalog lookup in case database items are still loading
const fallbackCatalogItems = [
  { sku: "MGR-EVN-01", title: "The Royal Gown", images: ["https://res.cloudinary.com/hewpj3ti/image/upload/v1785046898/dress1_ywli2j.png"] },
  { sku: "MGR-MN-01", title: "The Signature Blazer", images: ["https://res.cloudinary.com/hewpj3ti/image/upload/v1785046905/suit1_ihwsty.png"] },
  { sku: "MGR-EVN-02", title: "Midnight Silhouette", images: ["https://res.cloudinary.com/hewpj3ti/image/upload/v1785046898/dress1_ywli2j.png"] },
  { sku: "MGR-MN-02", title: "Sovereign Tuxedo", images: ["https://res.cloudinary.com/hewpj3ti/image/upload/v1785046905/suit1_ihwsty.png"] },
  { sku: "MGR-CST-01", title: "The Signature Ensemble", images: ["https://res.cloudinary.com/hewpj3ti/image/upload/v1785268022/IMG-20260728-WA0086_ron9ol.jpg"] },
];

function FormContent() {
  const searchParams = useSearchParams();
  const prefilledSku = searchParams.get('sku') || ''; 

  const { data: dbItems = [] } = useCatalog();
  const { whatsappNumber } = useContactSettings();
  const allCatalog = dbItems.length > 0 ? dbItems : fallbackCatalogItems;
  
  // Controlled form states
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [sku, setSku] = useState(prefilledSku);
  const [requests, setRequests] = useState("");

  // Custom inline validation & status states
  const [fieldErrors, setFieldErrors] = useState<{ [key: string]: string }>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');

  const supabase = getSupabaseBrowserClient();

  // Look up the full details using the SKU
  const matchedItem = allCatalog.find(
    item => item.sku.toLowerCase() === (sku || prefilledSku).toLowerCase()
  );

  const validateForm = () => {
    const errs: { [key: string]: string } = {};

    if (!fullName.trim()) {
      errs.fullName = "Please enter your full name.";
    }

    if (!email.trim()) {
      errs.email = "Please enter your email address.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errs.email = "Please enter a valid email address (e.g. evelyn@domain.com).";
    }

    if (!phone.trim()) {
      errs.phone = "Please enter your WhatsApp or contact phone number.";
    } else if (phone.replace(/\D/g, "").length < 7) {
      errs.phone = "Please enter a valid phone number with international country code.";
    }

    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitError(null);

    // Run custom inline validation
    if (!validateForm()) {
      return;
    }

    setStatus('loading');
    
    const submittedSku = sku.trim();
    const itemDetails = allCatalog.find(
      item => item.sku.toLowerCase() === submittedSku.toLowerCase()
    );

    const data = {
      full_name: fullName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      event_date: eventDate || null,
      sku_reference: submittedSku || null,
      special_requests: requests.trim() || null,
      item_title: itemDetails ? itemDetails.title : null,
      item_image_url: itemDetails ? (itemDetails.images?.[0] || null) : null,
      created_at: new Date().toISOString(),
    };

    // Insert into Supabase 'inquiries' table
    const { error } = await supabase.from('inquiries').insert([data]);

    if (error) {
      console.error('Supabase Error:', error);
      setStatus('error');
      setSubmitError(error.message || "Failed to log inquiry. Please verify your connection.");
    } else {
      setStatus('success');
      
      // Build WhatsApp message
      const targetNumber = whatsappNumber || "2349065440091"; 
      let message = `Hello MGR Couture! I am *${data.full_name}*.\n\nI would like to book a bespoke consultation.`;
      
      if (itemDetails) {
        message += `\n\n*Inquiry Details:*\nPiece: ${itemDetails.title}\nSKU: ${data.sku_reference}\nReference Image: ${itemDetails.images?.[0] || ""}`;
      } else if (data.sku_reference) {
        message += `\n\n*Inquiry Details:*\nCustom Request / SKU: ${data.sku_reference}`;
      }

      if (data.special_requests) {
        message += `\n\n*My Notes:*\n${data.special_requests}`;
      }
      
      setTimeout(() => {
        window.open(`https://wa.me/${targetNumber}?text=${encodeURIComponent(message)}`, '_blank');
        setStatus('idle');
        setFullName("");
        setEmail("");
        setPhone("");
        setEventDate("");
        setRequests("");
        setFieldErrors({});
      }, 1500);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-10 max-w-3xl mx-auto relative z-10">
      
      {/* Name and Email Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        
        {/* Full Name Field */}
        <div className="relative">
          <label htmlFor="fullName" className="block font-body text-[10px] text-mgr-text-neutral mb-3 uppercase tracking-[0.2em]">
            Full Name <span className="text-mgr-primary">*</span>
          </label>
          <input 
            type="text" 
            id="fullName"
            name="fullName" 
            value={fullName}
            onChange={(e) => {
              setFullName(e.target.value);
              if (fieldErrors.fullName) setFieldErrors(prev => ({ ...prev, fullName: "" }));
            }}
            placeholder="Evelyn Thorne"
            className={`w-full bg-transparent border-0 border-b px-0 py-3 transition-colors placeholder:text-mgr-text-neutral/30 text-mgr-foreground font-body text-sm outline-none ${
              fieldErrors.fullName 
                ? "border-rose-400 focus:border-rose-400" 
                : "border-mgr-primary/30 focus:border-mgr-secondary"
            }`} 
          />
          {fieldErrors.fullName && (
            <p className="mt-2 text-rose-400 font-body text-[11px] tracking-wide flex items-center gap-1.5 animate-fade-in">
              <span className="text-[10px]">⚠</span> {fieldErrors.fullName}
            </p>
          )}
        </div>
        
        {/* Email Field */}
        <div className="relative">
          <label htmlFor="email" className="block font-body text-[10px] text-mgr-text-neutral mb-3 uppercase tracking-[0.2em]">
            Email Address <span className="text-mgr-primary">*</span>
          </label>
          <input 
            type="email" 
            id="email"
            name="email" 
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (fieldErrors.email) setFieldErrors(prev => ({ ...prev, email: "" }));
            }}
            placeholder="evelyn@domain.com"
            className={`w-full bg-transparent border-0 border-b px-0 py-3 transition-colors placeholder:text-mgr-text-neutral/30 text-mgr-foreground font-body text-sm outline-none ${
              fieldErrors.email 
                ? "border-rose-400 focus:border-rose-400" 
                : "border-mgr-primary/30 focus:border-mgr-secondary"
            }`} 
          />
          {fieldErrors.email && (
            <p className="mt-2 text-rose-400 font-body text-[11px] tracking-wide flex items-center gap-1.5 animate-fade-in">
              <span className="text-[10px]">⚠</span> {fieldErrors.email}
            </p>
          )}
        </div>
      </div>

      {/* Phone and Event Date Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        
        {/* Phone / WhatsApp Field */}
        <div className="relative">
          <label htmlFor="phone" className="block font-body text-[10px] text-mgr-text-neutral mb-3 uppercase tracking-[0.2em]">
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
            placeholder="+1 (555) 000-0000"
            className={`w-full bg-transparent border-0 border-b px-0 py-3 transition-colors placeholder:text-mgr-text-neutral/30 text-mgr-foreground font-body text-sm outline-none ${
              fieldErrors.phone 
                ? "border-rose-400 focus:border-rose-400" 
                : "border-mgr-primary/30 focus:border-mgr-secondary"
            }`} 
          />
          {fieldErrors.phone && (
            <p className="mt-2 text-rose-400 font-body text-[11px] tracking-wide flex items-center gap-1.5 animate-fade-in">
              <span className="text-[10px]">⚠</span> {fieldErrors.phone}
            </p>
          )}
        </div>
        
        {/* Event Date Field */}
        <div className="relative">
          <label htmlFor="eventDate" className="block font-body text-[10px] text-mgr-text-neutral mb-3 uppercase tracking-[0.2em]">
            Event / Timeline Date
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

      {/* SKU Reference Field */}
      <div className="relative">
        <label htmlFor="sku" className="block font-body text-[10px] text-mgr-text-neutral mb-3 uppercase tracking-[0.2em]">
          Design SKU or Vision
        </label>
        <input 
          type="text" 
          id="sku"
          name="sku" 
          value={sku}
          onChange={(e) => setSku(e.target.value)}
          placeholder="e.g. MGR-EVN-01 or custom request"
          className="w-full bg-transparent border-0 border-b border-mgr-primary/30 focus:border-mgr-secondary px-0 py-3 transition-colors placeholder:text-mgr-text-neutral/30 text-mgr-foreground font-body text-sm outline-none" 
        />
        {/* UX Bonus: Show the user which dress they selected */}
        {matchedItem && (
          <p className="mt-2 text-xs text-mgr-primary font-body tracking-wider flex items-center gap-2">
            <span>Piece Selected:</span>
            <span className="font-semibold">{matchedItem.title}</span>
          </p>
        )}
      </div>

      {/* Special Requests Textarea */}
      <div className="relative">
        <label htmlFor="requests" className="block font-body text-[10px] text-mgr-text-neutral mb-3 uppercase tracking-[0.2em]">
          Special Requests & Fitting Details
        </label>
        <textarea 
          id="requests"
          name="requests" 
          rows={4}
          value={requests}
          onChange={(e) => setRequests(e.target.value)}
          placeholder="Details about your style, occasion, fabric preferences, or specific measurements..."
          className="w-full bg-transparent border-0 border-b border-mgr-primary/30 focus:border-mgr-secondary px-0 py-3 transition-colors placeholder:text-mgr-text-neutral/30 text-mgr-foreground font-body text-sm resize-none outline-none"
        ></textarea>
      </div>

      {/* Custom Inline Server / Submission Error Banner */}
      {submitError && (
        <div className="p-4 bg-rose-950/40 border border-rose-500/40 rounded-xl text-rose-300 font-body text-xs flex items-center gap-3">
          <span className="text-base">⚠</span>
          <p>{submitError}</p>
        </div>
      )}

      {/* Submit Button & Status Messages */}
      <div className="pt-4">
        <button 
          type="submit" 
          disabled={status === 'loading' || status === 'success'}
          className={`w-full py-6 font-body text-xs uppercase tracking-[0.3em] transition-all duration-500 font-bold ${
            status === 'success' 
              ? 'bg-emerald-900/60 text-emerald-300 border border-emerald-500/50' 
              : 'bg-mgr-primary/10 text-mgr-primary border border-mgr-primary/40 hover:bg-mgr-primary hover:text-mgr-background gold-bloom'
          } disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer`}
        >
          {status === 'idle' && 'Send Inquiry & Continue to WhatsApp ➔'}
          {status === 'loading' && 'Transmitting Lead Details...'}
          {status === 'success' && 'Redirecting to Atelier Concierge WhatsApp...'}
          {status === 'error' && 'Retry Submission'}
        </button>
      </div>
    </form>
  );
}

export default function ContactForm() {
  return (
    <Suspense fallback={
      <div className="w-full py-20 flex justify-center items-center">
        <div className="w-6 h-6 border-2 border-mgr-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    }>
      <FormContent />
    </Suspense>
  );
}
