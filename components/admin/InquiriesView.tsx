"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import ActionModal, { type ActionModalState } from "@/components/ui/ActionModal";
import Drawer from "@/components/ui/Drawer";
import { ChatIcon, MailIcon } from "@/components/ui/icons";
import { errorMessage, formatDate, whatsappLink } from "@/lib/format";
import { garmentPath } from "@/lib/garment";
import { matchPieces } from "@/lib/inquiry";
import { useCatalog } from "@/lib/queries/catalog";
import { getSupabaseBrowserClient } from "@/lib/supabase";
import { INQUIRY_STATUSES, STATUS_LABELS, type Inquiry, type InquiryStatus } from "@/lib/types";

const TONES: Record<InquiryStatus, string> = {
  new: "bg-sky-500/15 text-sky-300 border-sky-500/40",
  contacted: "bg-amber-500/15 text-amber-300 border-amber-500/40",
  in_production: "bg-violet-500/15 text-violet-300 border-violet-500/40",
  completed: "bg-emerald-500/15 text-emerald-300 border-emerald-500/40",
  archived: "bg-slate-500/15 text-slate-300 border-slate-500/40",
};

function StatusBadge({ status }: { status: InquiryStatus }) {
  return <span className={`inline-block px-2.5 py-1 rounded-full border font-body text-xs whitespace-nowrap ${TONES[status]}`}>{STATUS_LABELS[status]}</span>;
}

interface Props {
  inquiries: Inquiry[];
  /** Statuses offered as filters. Orders passes only the production stages. */
  statuses?: readonly InquiryStatus[];
  /** False until supabase/setup.sql has added the status column. */
  tracking: boolean;
  initialId?: string;
  emptyText: string;
}

export default function InquiriesView({ inquiries, statuses = INQUIRY_STATUSES, tracking, initialId, emptyText }: Props) {
  const router = useRouter();
  const { data: catalog = [] } = useCatalog();
  const [openId, setOpenId] = useState<string | null>(initialId ?? null);
  const [lastId, setLastId] = useState(openId);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<InquiryStatus | "all">("all");
  const [saving, setSaving] = useState(false);
  const [modal, setModal] = useState<ActionModalState | null>(null);

  const open = (id: string) => {
    setOpenId(id);
    setLastId(id);
  };

  const pieceName = (inquiry: Inquiry) =>
    (inquiry.sku_reference && matchPieces(inquiry.sku_reference, catalog).map((p) => p.title).join(", ")) ||
    inquiry.sku_reference ||
    "General consultation";

  const term = search.trim().toLowerCase();
  const searched = inquiries.filter((i) =>
    !term || [i.full_name, i.email, i.phone, i.sku_reference, i.special_requests, pieceName(i)].some((v) => v?.toLowerCase().includes(term))
  );
  const visible = searched.filter((i) => filter === "all" || i.status === filter);
  // Kept after closing so the panel does not empty while it slides away
  const selected = inquiries.find((i) => i.id === lastId);

  const setStatus = async (inquiry: Inquiry, status: InquiryStatus) => {
    setSaving(true);
    try {
      const { data, error } = await getSupabaseBrowserClient().from("inquiries").update({ status }).eq("id", inquiry.id).select("id");
      if (error) throw new Error(error.message);
      // Access rules hide rows rather than raising an error
      if (!data?.length) throw new Error("The change was not saved. Your account may not have staff access.");
      router.refresh();
    } catch (err) {
      setModal({ type: "error", title: "Status not updated", message: errorMessage(err) });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      {inquiries.length > 0 && (
        <div className="mb-6 flex flex-col lg:flex-row lg:items-center gap-4">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search inquiries"
            placeholder="Search name, phone, piece..."
            className="w-full lg:max-w-xs min-h-11 px-4 rounded-lg bg-mgr-surface border border-mgr-primary/25 font-body text-base text-mgr-foreground placeholder:text-mgr-text-neutral/70"
          />
          {tracking && (
            <div role="group" aria-label="Filter by status" className="flex flex-wrap gap-2">
              {(["all", ...statuses] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setFilter(s)}
                  aria-pressed={filter === s}
                  className={`min-h-10 px-4 rounded-full border font-body text-sm ${
                    filter === s ? "bg-mgr-primary text-mgr-background border-mgr-primary font-semibold" : "border-mgr-primary/25 text-mgr-text-neutral hover:text-mgr-foreground"
                  }`}
                >
                  {s === "all" ? "All" : STATUS_LABELS[s]} {s === "all" ? searched.length : searched.filter((i) => i.status === s).length}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {visible.length === 0 ? (
        <p className="card px-6 py-16 text-center font-body text-sm text-mgr-text-neutral">
          {inquiries.length === 0 ? emptyText : "Nothing matches your search."}
        </p>
      ) : (
        <ul className="card divide-y divide-mgr-primary/10 overflow-hidden">
          {visible.map((inquiry) => (
            <li key={inquiry.id}>
              <button
                type="button"
                onClick={() => open(inquiry.id)}
                className="w-full text-left px-5 py-4 grid gap-x-6 gap-y-1 grid-cols-[1fr_auto] md:grid-cols-[1.2fr_1.6fr_8rem_7.5rem] md:items-center hover:bg-mgr-primary/5 focus-visible:-outline-offset-2 transition-colors"
              >
                <span className="font-display text-lg text-mgr-foreground break-words min-w-0">{inquiry.full_name}</span>
                <span className="col-span-2 md:col-span-1 order-3 md:order-none min-w-0 font-body text-sm text-mgr-text-neutral">
                  <span className="block truncate text-mgr-foreground">{pieceName(inquiry)}</span>
                  {inquiry.special_requests && <span className="block truncate">{inquiry.special_requests}</span>}
                </span>
                <span className="col-span-2 md:col-span-1 order-4 md:order-none font-body text-sm text-mgr-text-neutral">
                  {inquiry.event_date ? <><span className="md:hidden">Event </span><span className="hidden md:block text-xs">Event date</span>{formatDate(inquiry.event_date)}</> : null}
                </span>
                <span className="order-2 md:order-none text-right font-body text-xs text-mgr-text-neutral space-y-1.5">
                  {inquiry.status && <span className="block"><StatusBadge status={inquiry.status} /></span>}
                  <span className="block" suppressHydrationWarning>{formatDate(inquiry.created_at)}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}

      <Drawer open={!!openId && !!selected} onClose={() => setOpenId(null)} label="Inquiry details" eyebrow="Inquiry" title={selected?.full_name ?? "Inquiry"} className="max-w-[540px]">
        {selected && (
          <div className="p-6 space-y-6 font-body">
            <div className="grid sm:grid-cols-2 gap-3">
              {selected.phone && (
                <a
                  href={whatsappLink(selected.phone, `Hello ${selected.full_name}, this is MGR Couture. Thank you for your inquiry.`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-whatsapp"
                >
                  <ChatIcon size={16} /> WhatsApp
                </a>
              )}
              {selected.email && <a href={`mailto:${selected.email}`} className="btn btn-outline"><MailIcon size={16} /> Email</a>}
            </div>

            {tracking && selected.status && (
              <label className="block">
                <span className="label">Status</span>
                <select
                  className="field"
                  value={selected.status}
                  disabled={saving}
                  onChange={(e) => setStatus(selected, e.target.value as InquiryStatus)}
                >
                  {INQUIRY_STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
                </select>
              </label>
            )}

            <dl className="space-y-5 text-base text-mgr-foreground">
              <div><dt className="label">Phone</dt><dd>{selected.phone || "Not provided"}</dd></div>
              <div><dt className="label">Email</dt><dd className="break-all">{selected.email || "Not provided"}</dd></div>
              <div><dt className="label">Received</dt><dd>{formatDate(selected.created_at)}</dd></div>
              <div><dt className="label">Event date</dt><dd>{formatDate(selected.event_date)}</dd></div>
              <div>
                <dt className="label">Piece</dt>
                <dd>
                  {pieceName(selected)}
                  {selected.sku_reference && matchPieces(selected.sku_reference, catalog).map((p) => (
                    <Link key={p.id} href={garmentPath(p)} target="_blank" className="block mt-1 text-sm text-mgr-primary hover:underline">
                      View {p.sku} ↗
                    </Link>
                  ))}
                </dd>
              </div>
              <div><dt className="label">Notes</dt><dd className="whitespace-pre-line break-words leading-relaxed">{selected.special_requests || "None"}</dd></div>
            </dl>
          </div>
        )}
      </Drawer>
      <ActionModal state={modal} onClose={() => setModal(null)} />
    </div>
  );
}
