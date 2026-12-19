import "server-only";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

/** Anonymous client for public data. Reads no cookies, so pages using it can stay static. */
export function getSupabasePublicClient() {
  return createClient(url, anonKey, { auth: { persistSession: false, autoRefreshToken: false } });
}

/** Client acting as the signed-in user, so Row Level Security applies to them. */
export async function getSupabaseServerClient() {
  const cookieStore = await cookies();
  return createServerClient(url, anonKey, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (toSet) => {
        try {
          toSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Server Components cannot write cookies; proxy.ts refreshes the session.
        }
      },
    },
  });
}

export type AdminAccess = "ok" | "signed-out" | "forbidden";

/**
 * Being signed in is not enough to be staff: anyone can create a Supabase
 * account with the public key while sign-ups are open. Once supabase/setup.sql
 * has been run, `is_admin()` decides. Before that the function does not exist,
 * and any signed-in user is let through as they always were.
 */
export async function getAdminAccess(supabase: Awaited<ReturnType<typeof getSupabaseServerClient>>): Promise<AdminAccess> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return "signed-out";
  const { data, error } = await supabase.rpc("is_admin");
  if (error) {
    const notInstalled = error.code === "PGRST202" || error.code === "42883";
    return notInstalled ? "ok" : "forbidden";
  }
  return data === true ? "ok" : "forbidden";
}
