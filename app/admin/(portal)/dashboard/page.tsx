import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

export default async function AdminDashboard() {
  const cookieStore = await cookies();
  
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
      },
    }
  );

  // Fetch total inquiries count
  const { count: inquiriesCount, error } = await supabase
    .from('inquiries')
    .select('*', { count: 'exact', head: true });

  if (error) {
    console.error("Error fetching dashboard metrics:", error);
  }

  // Fetch total archive pieces count dynamically from catalog_items
  const { count: catalogCount } = await supabase
    .from('catalog_items')
    .select('*', { count: 'exact', head: true });

  // Fetch the 5 most recent inquiries for a quick-glance feed
  const { data: recentInquiries } = await supabase
    .from('inquiries')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(5);

  return (
    <div>
      <header className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="font-display text-3xl md:text-4xl text-mgr-foreground mb-2">
            Command Center
          </h1>
          <p className="font-body text-sm text-mgr-text-neutral">
            Welcome back. Here is the real-time overview of MGR Couture&apos;s operations.
          </p>
        </div>

        <Link 
          href="/admin/inquiries"
          className="px-6 py-3 bg-mgr-primary/10 text-mgr-primary border border-mgr-primary/30 font-body text-xs uppercase tracking-widest hover:bg-mgr-primary hover:text-mgr-background transition-all text-center"
        >
          Manage All Inquiries &rarr;
        </Link>
      </header>

      {/* Live Metrics Grid — All Clickable & Openable */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
        
        {/* Inquiries Metric Card */}
        <Link
          href="/admin/inquiries"
          className="group bg-mgr-surface border border-mgr-primary/15 hover:border-mgr-primary/50 hover:bg-mgr-primary/5 p-8 flex flex-col justify-between rounded-2xl shadow-lg transition-all duration-300 relative overflow-hidden cursor-pointer"
        >
          <div className="flex items-center justify-between mb-4">
            <p className="font-body text-[10px] text-mgr-primary tracking-[0.2em] uppercase">
              Total Inquiries
            </p>
            <span className="font-body text-[10px] text-mgr-primary/60 group-hover:text-mgr-primary group-hover:translate-x-1 transition-all uppercase tracking-widest flex items-center gap-1">
              View All &rarr;
            </span>
          </div>
          <p className="font-display text-5xl text-mgr-foreground group-hover:text-mgr-primary transition-colors">
            {inquiriesCount ?? 0}
          </p>
          <div className="mt-4 pt-4 border-t border-mgr-primary/10 text-[11px] font-body text-mgr-text-neutral flex items-center justify-between">
            <span>Customer consultations & leads</span>
            <span className="text-mgr-primary font-semibold">Open Table</span>
          </div>
        </Link>

        {/* Active Orders Metric Card */}
        <Link
          href="/admin/orders"
          className="group bg-mgr-surface border border-mgr-primary/15 hover:border-mgr-primary/50 hover:bg-mgr-primary/5 p-8 flex flex-col justify-between rounded-2xl shadow-lg transition-all duration-300 relative overflow-hidden cursor-pointer"
        >
          <div className="flex items-center justify-between mb-4">
            <p className="font-body text-[10px] text-mgr-primary tracking-[0.2em] uppercase">
              Active Atelier Orders
            </p>
            <span className="font-body text-[10px] text-mgr-primary/60 group-hover:text-mgr-primary group-hover:translate-x-1 transition-all uppercase tracking-widest flex items-center gap-1">
              View Pipeline &rarr;
            </span>
          </div>
          <p className="font-display text-5xl text-mgr-foreground group-hover:text-mgr-primary transition-colors">
            0
          </p>
          <div className="mt-4 pt-4 border-t border-mgr-primary/10 text-[11px] font-body text-mgr-text-neutral flex items-center justify-between">
            <span>Bespoke orders in production</span>
            <span className="text-mgr-primary font-semibold">Open Orders</span>
          </div>
        </Link>

        {/* Catalog Pieces Metric Card */}
        <Link
          href="/admin/catalog"
          className="group bg-mgr-surface border border-mgr-primary/15 hover:border-mgr-primary/50 hover:bg-mgr-primary/5 p-8 flex flex-col justify-between rounded-2xl shadow-lg transition-all duration-300 relative overflow-hidden cursor-pointer"
        >
          <div className="flex items-center justify-between mb-4">
            <p className="font-body text-[10px] text-mgr-primary tracking-[0.2em] uppercase">
              Archive Pieces
            </p>
            <span className="font-body text-[10px] text-mgr-primary/60 group-hover:text-mgr-primary group-hover:translate-x-1 transition-all uppercase tracking-widest flex items-center gap-1">
              Manage Catalog &rarr;
            </span>
          </div>
          <p className="font-display text-5xl text-mgr-foreground group-hover:text-mgr-primary transition-colors">
            {catalogCount ?? 0}
          </p>
          <div className="mt-4 pt-4 border-t border-mgr-primary/10 text-[11px] font-body text-mgr-text-neutral flex items-center justify-between">
            <span>Curated lookbook garments</span>
            <span className="text-mgr-primary font-semibold">Open Archive</span>
          </div>
        </Link>

      </div>

      {/* Recent Leads Feed — Clickable Items */}
      <div className="bg-mgr-surface border border-mgr-primary/10 p-8 rounded-2xl shadow-lg">
        <div className="flex items-center justify-between mb-6 pb-4 border-b border-mgr-primary/10">
          <h2 className="font-display text-xl text-mgr-foreground">
            Recent Inquiries Feed
          </h2>
          <Link
            href="/admin/inquiries"
            className="font-body text-xs text-mgr-primary hover:underline uppercase tracking-widest"
          >
            See All Leads &rarr;
          </Link>
        </div>

        {!recentInquiries || recentInquiries.length === 0 ? (
          <p className="font-body text-xs text-mgr-text-neutral py-6 text-center">
            No leads captured yet. Your public site is ready for submissions.
          </p>
        ) : (
          <div className="space-y-4">
            {recentInquiries.map((lead) => (
              <div 
                key={lead.id} 
                className="group flex flex-col md:flex-row md:items-center justify-between p-5 bg-mgr-background/50 border border-mgr-primary/10 hover:border-mgr-primary/40 rounded-xl transition-all duration-300 gap-4"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-3">
                    <p className="font-display text-lg text-mgr-foreground group-hover:text-mgr-primary transition-colors">
                      {lead.full_name}
                    </p>
                    {lead.item_title && (
                      <span className="font-body text-[10px] text-mgr-primary/80 bg-mgr-primary/10 px-2 py-0.5 rounded border border-mgr-primary/20">
                        {lead.item_title}
                      </span>
                    )}
                  </div>
                  
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-body text-xs text-mgr-text-neutral mt-1">
                    {lead.email && (
                      <a 
                        href={`mailto:${lead.email}`} 
                        className="hover:text-mgr-primary transition-colors underline decoration-mgr-primary/30"
                      >
                        {lead.email}
                      </a>
                    )}
                    {lead.phone && (
                      <a 
                        href={`https://wa.me/${lead.phone.replace(/[^0-9]/g, '')}`} 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        className="text-emerald-400 hover:text-emerald-300 transition-colors flex items-center gap-1 font-mono text-[11px]"
                      >
                        <span>WhatsApp:</span> {lead.phone}
                      </a>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  {lead.sku_reference && (
                    <Link
                      href={`/collections?sku=${encodeURIComponent(lead.sku_reference)}`}
                      target="_blank"
                      className="font-body text-[10px] border border-mgr-primary/30 bg-black/60 px-3 py-1.5 text-mgr-primary uppercase tracking-wider rounded hover:bg-mgr-primary hover:text-mgr-background transition-all"
                      title="Open in Public Collection Archive"
                    >
                      {lead.sku_reference} ↗
                    </Link>
                  )}
                  <span className="font-body text-[10px] text-mgr-text-neutral">
                    {new Date(lead.created_at).toLocaleDateString()}
                  </span>
                  
                  <Link
                    href="/admin/inquiries"
                    className="px-3 py-1.5 bg-mgr-primary/10 text-mgr-primary border border-mgr-primary/30 rounded font-body text-[10px] uppercase tracking-wider hover:bg-mgr-primary hover:text-mgr-background transition-all whitespace-nowrap"
                  >
                    View Details &rarr;
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}
