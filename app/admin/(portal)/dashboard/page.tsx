import Link from "next/link";
import Notice, { SetupNotice } from "@/components/admin/Notice";
import PageHeader from "@/components/admin/PageHeader";
import { getInquiries } from "@/lib/admin-data";
import { formatDate, todayIso } from "@/lib/format";
import { getSupabaseServerClient } from "@/lib/supabase-server";
import { STATUS_LABELS } from "@/lib/types";

export default async function AdminDashboard() {
  const supabase = await getSupabaseServerClient();
  const [{ inquiries, tracking, error }, catalog] = await Promise.all([
    getInquiries(),
    supabase.from("catalog_items").select("*", { count: "exact", head: true }),
  ]);

  const today = todayIso();
  const upcoming = inquiries
    .filter((i) => i.event_date && i.event_date >= today && i.status !== "completed" && i.status !== "archived")
    .sort((a, b) => a.event_date!.localeCompare(b.event_date!))
    .slice(0, 5);

  const stats = [
    tracking
      ? { label: "New inquiries", value: inquiries.filter((i) => i.status === "new").length, href: "/admin/inquiries" }
      : { label: "Inquiries", value: inquiries.length, href: "/admin/inquiries" },
    { label: "In production", value: tracking ? inquiries.filter((i) => i.status === "in_production").length : "–", href: "/admin/orders" },
    { label: "Catalog pieces", value: catalog.count ?? "–", href: "/admin/catalog" },
  ];

  const row = "flex items-center justify-between gap-4 py-4 group";

  return (
    <div>
      <PageHeader title="Dashboard" text="What needs your attention today." />
      {error ? <Notice title="Inquiries could not be loaded">{error}</Notice> : !tracking && <SetupNotice />}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 md:gap-6 mb-8 md:mb-10">
        {stats.map((s) => (
          <Link key={s.label} href={s.href} className="card p-6 group hover:border-mgr-primary/50 transition-colors flex sm:block items-center justify-between">
            <p className="font-body text-sm text-mgr-text-neutral">{s.label}</p>
            <p className="font-display text-4xl md:text-5xl sm:mt-3 text-mgr-foreground group-hover:text-mgr-primary transition-colors">{s.value}</p>
          </Link>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <section className="card p-6">
          <div className="flex items-center justify-between mb-2">
            <h2 className="font-display text-xl text-mgr-foreground">Latest inquiries</h2>
            <Link href="/admin/inquiries" className="font-body text-sm text-mgr-primary hover:underline py-2">View all</Link>
          </div>
          {inquiries.length === 0 ? (
            <p className="font-body text-sm text-mgr-text-neutral py-6">No inquiries yet.</p>
          ) : (
            <ul className="divide-y divide-mgr-primary/10">
              {inquiries.slice(0, 5).map((i) => (
                <li key={i.id}>
                  <Link href={`/admin/inquiries?id=${i.id}`} className={row}>
                    <span className="min-w-0">
                      <span className="block font-body text-base text-mgr-foreground group-hover:text-mgr-primary truncate">{i.full_name}</span>
                      <span className="block font-body text-sm text-mgr-text-neutral truncate">{i.sku_reference || "General consultation"}</span>
                    </span>
                    <span className="font-body text-sm text-mgr-text-neutral text-right shrink-0">
                      {i.status && <span className="block text-mgr-foreground">{STATUS_LABELS[i.status]}</span>}
                      {formatDate(i.created_at)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card p-6">
          <h2 className="font-display text-xl text-mgr-foreground mb-2 py-1">Upcoming event dates</h2>
          {upcoming.length === 0 ? (
            <p className="font-body text-sm text-mgr-text-neutral py-6">No upcoming dates from clients.</p>
          ) : (
            <ul className="divide-y divide-mgr-primary/10">
              {upcoming.map((i) => (
                <li key={i.id}>
                  <Link href={`/admin/inquiries?id=${i.id}`} className={row}>
                    <span className="font-body text-base text-mgr-foreground group-hover:text-mgr-primary truncate">{i.full_name}</span>
                    <span className="font-body text-sm text-mgr-primary shrink-0">{formatDate(i.event_date)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
