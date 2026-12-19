import { whatsappLink, formatDate, todayIso } from "@/lib/format";
import { getSupabaseBrowserClient } from "@/lib/supabase";
import { garmentPath } from "@/lib/garment";
import type { CatalogItem } from "@/lib/types";

export type InquiryValues = {
  fullName: string;
  email: string;
  phone: string;
  eventDate: string;
  sku: string;
  requests: string;
};

export type InquiryErrors = Partial<Record<keyof InquiryValues, string>>;

export const EMPTY_INQUIRY: InquiryValues = { fullName: "", email: "", phone: "", eventDate: "", sku: "", requests: "" };

export function validateInquiry(v: InquiryValues): InquiryErrors {
  const errors: InquiryErrors = {};
  if (!v.fullName.trim()) errors.fullName = "Please enter your full name.";
  if (!v.email.trim()) errors.email = "Please enter your email address.";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email.trim())) errors.email = "Please enter a valid email address.";
  const digits = v.phone.replace(/\D/g, "").length;
  if (!v.phone.trim()) errors.phone = "Please enter your WhatsApp or phone number.";
  else if (digits < 7 || digits > 15) errors.phone = "Please enter a valid phone number, with country code.";
  if (v.eventDate && v.eventDate < todayIso()) errors.eventDate = "Please choose a date in the future.";
  return errors;
}

/** Finds the catalog pieces named in a SKU field, which may hold several separated by commas. */
export function matchPieces(sku: string, catalog: CatalogItem[]): CatalogItem[] {
  const wanted = sku.split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
  return catalog.filter((item) => wanted.includes(item.sku.toLowerCase()));
}

/** Only writes columns that exist in the inquiries table; titles are looked up from the SKU. */
export async function saveInquiry(v: InquiryValues): Promise<boolean> {
  try {
    const { error } = await getSupabaseBrowserClient().from("inquiries").insert({
      full_name: v.fullName.trim(),
      email: v.email.trim(),
      phone: v.phone.trim(),
      event_date: v.eventDate || null,
      sku_reference: v.sku.trim() || null,
      special_requests: v.requests.trim() || null,
    });
    if (error) console.error("Inquiry could not be saved:", error.message);
    return !error;
  } catch (err) {
    console.error("Inquiry could not be saved:", err);
    return false;
  }
}

export function inquiryWhatsappLink(whatsappNumber: string, v: InquiryValues, pieces: CatalogItem[]): string {
  const lines = ["Hello MGR Couture, I would like to book a bespoke consultation.", ""];
  if (pieces.length) {
    for (const p of pieces) {
      lines.push(`*Piece:* ${p.title} (${p.sku})`);
      lines.push(window.location.origin + garmentPath(p));
    }
  } else if (v.sku.trim()) {
    lines.push(`*Design idea:* ${v.sku.trim()}`);
  }
  lines.push(`*Name:* ${v.fullName.trim()}`, `*Phone:* ${v.phone.trim()}`, `*Email:* ${v.email.trim()}`);
  if (v.eventDate) lines.push(`*Event date:* ${formatDate(v.eventDate)}`);
  if (v.requests.trim()) lines.push(`*Notes:* ${v.requests.trim()}`);
  return whatsappLink(whatsappNumber, lines.join("\n"));
}
