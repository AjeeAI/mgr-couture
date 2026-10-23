import { useQuery, useQueryClient } from "@tanstack/react-query";

export const settingsKeys = {
  all: ["settings"] as const,
  contact: () => [...settingsKeys.all, "contact"] as const,
};

export type ContactSettings = {
  id: string;
  whatsapp_number: string;
  phone_display: string;
  email: string;
  isDefault?: boolean;
  tableMissing?: boolean;
};

export const DEFAULT_CONTACT_SETTINGS: ContactSettings = {
  id: "contact",
  whatsapp_number: "2349065440091",
  phone_display: "+234 906 544 0091",
  email: "contact@mgrcouture.com",
  isDefault: true,
  tableMissing: false,
};

export async function fetchContactSettings(): Promise<ContactSettings> {
  const res = await fetch("/api/settings/contact");
  if (!res.ok) {
    return DEFAULT_CONTACT_SETTINGS;
  }
  return res.json();
}

/**
 * Hook to retrieve and cache dynamic boutique concierge settings.
 * Default stale time: 5 minutes.
 */
export function useContactSettings() {
  const query = useQuery({
    queryKey: settingsKeys.contact(),
    queryFn: fetchContactSettings,
    staleTime: 5 * 60 * 1000,
    gcTime: 15 * 60 * 1000,
  });

  const settings = query.data || DEFAULT_CONTACT_SETTINGS;

  return {
    settings,
    whatsappNumber: settings.whatsapp_number || DEFAULT_CONTACT_SETTINGS.whatsapp_number,
    phoneDisplay: settings.phone_display || DEFAULT_CONTACT_SETTINGS.phone_display,
    email: settings.email || DEFAULT_CONTACT_SETTINGS.email,
    isDefault: settings.isDefault ?? false,
    tableMissing: settings.tableMissing ?? false,
    isLoading: query.isLoading,
    isError: query.isError,
    refetch: query.refetch,
  };
}

/**
 * Invalidate cached contact settings upon admin updates.
 */
export function useInvalidateContactSettings() {
  const queryClient = useQueryClient();
  return async () => {
    await queryClient.invalidateQueries({ queryKey: settingsKeys.contact() });
  };
}
