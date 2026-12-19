"use client";

import { Suspense, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import Field from "@/components/ui/Field";
import { AlertIcon, ChatIcon, CheckIcon } from "@/components/ui/icons";
import { todayIso } from "@/lib/format";
import {
  EMPTY_INQUIRY, inquiryWhatsappLink, matchPieces, saveInquiry, validateInquiry,
  type InquiryErrors, type InquiryValues,
} from "@/lib/inquiry";
import { useCatalog } from "@/lib/queries/catalog";
import { useContactSettings } from "@/lib/queries/settings";
import type { CatalogItem } from "@/lib/types";

/**
 * The inquiry form. With `item` it is about that garment (its own page);
 * without, the client may name a piece or describe an idea.
 */
export function InquiryForm({ item, initialSku = "" }: { item?: CatalogItem; initialSku?: string }) {
  const { data: catalog = [] } = useCatalog();
  const { whatsappNumber } = useContactSettings();
  const formRef = useRef<HTMLFormElement>(null);

  const [values, setValues] = useState<InquiryValues>({ ...EMPTY_INQUIRY, sku: item?.sku ?? initialSku });
  const [errors, setErrors] = useState<InquiryErrors>({});
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<{ saved: boolean; link: string } | null>(null);

  const pieces = item ? [item] : matchPieces(values.sku, catalog);

  const bind = (name: keyof InquiryValues) => ({
    name,
    value: values[name],
    error: errors[name],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setValues((v) => ({ ...v, [name]: e.target.value }));
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    },
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const found = validateInquiry(values);
    setErrors(found);
    const firstError = Object.keys(found)[0];
    if (firstError) {
      formRef.current?.querySelector<HTMLElement>(`[name="${firstError}"]`)?.focus();
      return;
    }

    // Open the tab during the click itself. Browsers block pop-ups opened after
    // waiting on the network, and the inquiry would never reach WhatsApp.
    const tab = window.open("", "_blank");
    if (tab) tab.opener = null;

    setSending(true);
    const link = inquiryWhatsappLink(whatsappNumber, values, pieces);
    const saved = await saveInquiry(values);
    if (tab) tab.location.href = link;
    setSending(false);
    setResult({ saved, link });
  };

  if (result) {
    return (
      <div role="status" className="p-8 text-center rounded-2xl border border-mgr-primary/20 bg-mgr-background/50 animate-fade-in">
        <div className={`w-14 h-14 mx-auto mb-5 rounded-full border flex items-center justify-center ${
          result.saved ? "text-emerald-400 border-emerald-500/40 bg-emerald-500/10" : "text-amber-400 border-amber-500/40 bg-amber-500/10"
        }`}>
          {result.saved ? <CheckIcon size={24} /> : <AlertIcon size={24} />}
        </div>
        <h3 className="font-display text-2xl text-mgr-foreground mb-3">
          {result.saved ? "Your inquiry is with us" : "One more step"}
        </h3>
        <p className="font-body text-base text-mgr-text-neutral leading-relaxed mb-6 max-w-sm mx-auto">
          {result.saved
            ? "We have your details. Continue on WhatsApp to speak with the atelier right away."
            : "We could not record your inquiry on our side. Your message is ready on WhatsApp, so please send it there to reach us."}
        </p>
        <div className="flex flex-col gap-3 max-w-xs mx-auto">
          <a href={result.link} target="_blank" rel="noopener noreferrer" className="btn btn-whatsapp">
            <ChatIcon size={16} /> Continue on WhatsApp
          </a>
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => {
              if (result.saved) setValues({ ...EMPTY_INQUIRY, sku: item?.sku ?? "" });
              setResult(null);
            }}
          >
            {result.saved ? "Send another" : "Back to form"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit} noValidate className="space-y-7 relative z-10">
      <div className={`grid grid-cols-1 gap-7 ${item ? "" : "md:grid-cols-2 md:gap-x-10"}`}>
        <Field label="Full name" required autoComplete="name" maxLength={200} placeholder="Evelyn Thorne" {...bind("fullName")} />
        <Field label="Email" required type="email" autoComplete="email" maxLength={320} placeholder="evelyn@example.com" {...bind("email")} />
        <Field label="WhatsApp / phone" required type="tel" autoComplete="tel" maxLength={40} placeholder="+234 800 000 0000" {...bind("phone")} />
        <Field label="Event date" type="date" min={todayIso()} suppressHydrationWarning {...bind("eventDate")} />
      </div>

      {!item && (
        <Field
          label="Design code or idea"
          maxLength={500}
          placeholder="A code such as MGR-TRD-Y7VT, or your idea"
          hint={pieces.length > 0 && <span className="text-mgr-primary">Selected: {pieces.map((p) => p.title).join(", ")}</span>}
          {...bind("sku")}
        />
      )}

      <Field
        as="textarea"
        label="Notes"
        rows={item ? 3 : 4}
        maxLength={5000}
        placeholder="Style, occasion, fabric preferences or measurements"
        {...bind("requests")}
      />

      <button type="submit" disabled={sending} className="btn btn-primary w-full">
        {sending ? "Sending..." : "Send and continue to WhatsApp"}
      </button>
    </form>
  );
}

function PrefilledForm() {
  return <InquiryForm initialSku={useSearchParams().get("sku") || ""} />;
}

export default function ContactForm() {
  return (
    <Suspense fallback={<InquiryForm />}>
      <PrefilledForm />
    </Suspense>
  );
}
