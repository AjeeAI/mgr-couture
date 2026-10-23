export type CatalogItem = {
  id: string;
  sku: string;
  title: string;
  category: string;
  images: string[];
  description: string;
  price?: string;
  created_at?: string;
};

export type Inquiry = {
  id: string;
  created_at: string;
  full_name: string;
  email?: string | null;
  phone?: string | null;
  event_date?: string | null;
  sku_reference?: string | null;
  item_title?: string | null;
  special_requests?: string | null;
};
