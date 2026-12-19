"use client";

import { getSupabaseBrowserClient } from "@/lib/supabase";

export async function signOut() {
  await getSupabaseBrowserClient().auth.signOut();
  window.location.href = "/admin/login";
}

export default function SignOutButton() {
  return <button type="button" onClick={signOut} className="btn btn-outline">Sign out</button>;
}
