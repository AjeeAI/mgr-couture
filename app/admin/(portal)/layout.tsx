import type { Metadata } from "next";
import { redirect } from "next/navigation";
import AdminShell from "@/components/admin/AdminShell";
import SignOutButton from "@/components/admin/SignOutButton";
import { getAdminAccess, getSupabaseServerClient } from "@/lib/supabase-server";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };

export default async function AdminPortalLayout({ children }: { children: React.ReactNode }) {
  const access = await getAdminAccess(await getSupabaseServerClient());
  if (access === "signed-out") redirect("/admin/login");
  if (access === "forbidden") {
    return (
      <main className="min-h-dvh flex flex-col items-center justify-center text-center px-6">
        <h1 className="font-display text-3xl text-mgr-foreground mb-4">No staff access</h1>
        <p className="font-body text-mgr-text-neutral mb-8 max-w-md">This account is not on the MGR Couture staff list. Sign in with a staff account to continue.</p>
        <SignOutButton />
      </main>
    );
  }
  return <AdminShell>{children}</AdminShell>;
}
