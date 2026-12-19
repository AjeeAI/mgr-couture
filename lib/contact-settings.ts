export type ContactSettings = {
  whatsapp_number: string;
  phone_display: string;
  email: string;
  isDefault: boolean;
};

export const DEFAULT_CONTACT_SETTINGS: ContactSettings = {
  whatsapp_number: "2348136929772",
  phone_display: "+234 813 692 9772",
  email: "bbankmgr@gmail.com",
  isDefault: true,
};

/** Value the table was first seeded with. The domain does not exist, so it must never be shown to clients. */
const PLACEHOLDER_EMAIL = "contact@mgrcouture.com";

type Row = { whatsapp_number?: string | null; phone_display?: string | null; email?: string | null };

export function toContactSettings(row: Row | null | undefined): ContactSettings {
  if (!row) return DEFAULT_CONTACT_SETTINGS;
  return {
    whatsapp_number: row.whatsapp_number || DEFAULT_CONTACT_SETTINGS.whatsapp_number,
    phone_display: row.phone_display || DEFAULT_CONTACT_SETTINGS.phone_display,
    email: row.email && row.email !== PLACEHOLDER_EMAIL ? row.email : DEFAULT_CONTACT_SETTINGS.email,
    isDefault: false,
  };
}
