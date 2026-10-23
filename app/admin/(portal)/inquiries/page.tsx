import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import InquiriesView from '@/components/admin/InquiriesView';
import type { Inquiry } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function InquiriesPage() {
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

  // Fetch the data directly from the 'inquiries' table
  const { data: inquiries, error } = await supabase
    .from('inquiries')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error("Error fetching inquiries:", error);
  }

  const leads = (inquiries as Inquiry[]) || [];

  return (
    <div>
      <header className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="font-display text-3xl md:text-4xl text-mgr-foreground mb-2">
            Inquiries & Leads
          </h1>
          <p className="font-body text-sm text-mgr-text-neutral">
            Review and manage incoming bespoke requests and client consultations. Click any inquiry to open the full dossier.
          </p>
        </div>
        
        {/* Total Count Badge */}
        <div className="bg-mgr-surface border border-mgr-primary/20 px-6 py-3 rounded-xl flex items-center gap-4 shadow-sm">
          <span className="font-body text-[10px] text-mgr-primary tracking-[0.2em] uppercase">Total Leads</span>
          <span className="font-display text-2xl text-mgr-foreground">{leads.length}</span>
        </div>
      </header>

      {/* Interactive Table with Slide-Over Drawer */}
      <InquiriesView inquiries={leads} />
    </div>
  );
}
