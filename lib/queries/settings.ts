import { useQuery, useQueryClient } from "@tanstack/react-query";
import { DEFAULT_CONTACT_SETTINGS, type ContactSettings } from "@/lib/contact-settings";

export const contactSettingsKey = ["settings", "contact"] as const;

async function fetchContactSettings(): Promise<ContactSettings> {
  const res = await fetch("/api/settings/contact");
  if (!res.ok) throw new Error("Could not load contact settings.");
  return res.json();
}

export function useContactSettings() {
  const { data, isLoading } = useQuery({ queryKey: contactSettingsKey, queryFn: fetchContactSettings });
  const settings = data ?? DEFAULT_CONTACT_SETTINGS;
  return {
    whatsappNumber: settings.whatsapp_number,
    phoneDisplay: settings.phone_display,
    email: settings.email,
    isDefault: settings.isDefault,
    isLoading,
  };
}

export function useInvalidateContactSettings() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: contactSettingsKey });
}
