const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Formats a timestamp or a date-only string. Date-only values are read as a
 * local calendar day: `new Date("2026-05-01")` means UTC midnight and would
 * show as 30 April anywhere west of Greenwich.
 */
export function formatDate(value: string | null | undefined, fallback = "Not specified"): string {
  if (!value) return fallback;
  const date = new Date(DATE_ONLY.test(value) ? `${value}T00:00:00` : value);
  if (isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" }).format(date);
}

/** Today as YYYY-MM-DD in the visitor's own timezone. */
export function todayIso(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/**
 * Digits for a wa.me link. Local Nigerian numbers (0803...) are converted to
 * international form, because wa.me rejects a leading zero.
 */
export function whatsappDigits(phone: string | null | undefined): string {
  let digits = (phone || "").replace(/\D/g, "");
  if (digits.startsWith("00")) digits = digits.slice(2);
  else if (digits.length === 11 && digits.startsWith("0")) digits = `234${digits.slice(1)}`;
  return digits;
}

export function whatsappLink(phone: string, text?: string): string {
  const base = `https://wa.me/${whatsappDigits(phone)}`;
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}

export function errorMessage(err: unknown, fallback = "Something went wrong. Please try again."): string {
  return err instanceof Error && err.message ? err.message : fallback;
}
