export type CatalogItem = {
  id: string;
  sku: string;
  title: string;
  category: string;
  images: string[];
  description: string;
  price?: string | null;
  /** The next two are present once supabase/setup.sql has been run. */
  fabric?: string | null;
  making_time?: string | null;
  created_at?: string;
};

export const INQUIRY_STATUSES = ["new", "contacted", "in_production", "completed", "archived"] as const;
export type InquiryStatus = (typeof INQUIRY_STATUSES)[number];

export const STATUS_LABELS: Record<InquiryStatus, string> = {
  new: "New",
  contacted: "Contacted",
  in_production: "In production",
  completed: "Completed",
  archived: "Archived",
};

export type Inquiry = {
  id: string;
  created_at: string;
  full_name: string;
  email?: string | null;
  phone?: string | null;
  event_date?: string | null;
  sku_reference?: string | null;
  special_requests?: string | null;
  /** Present once supabase/setup.sql has been run. */
  status?: InquiryStatus;
};
