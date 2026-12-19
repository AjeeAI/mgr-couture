export default function Notice({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div role="status" className="mb-8 p-5 rounded-2xl bg-amber-950/30 border border-amber-500/40 font-body text-sm text-amber-100">
      <p className="font-semibold text-amber-300 mb-1">{title}</p>
      <p className="leading-relaxed">{children}</p>
    </div>
  );
}

export function SetupNotice() {
  return (
    <Notice title="Database setup needed">
      Order tracking and staff-only access switch on once <code>supabase/setup.sql</code> has been run in the Supabase SQL Editor.
    </Notice>
  );
}
