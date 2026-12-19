"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import GarmentEditor from "@/components/admin/GarmentEditor";
import PageHeader from "@/components/admin/PageHeader";
import ActionModal, { type ActionModalState } from "@/components/ui/ActionModal";
import { errorMessage } from "@/lib/format";
import { garmentPath } from "@/lib/garment";
import { useCatalog, useInvalidateCatalog } from "@/lib/queries/catalog";
import { IMAGES } from "@/lib/site";
import { getSupabaseBrowserClient } from "@/lib/supabase";
import type { CatalogItem } from "@/lib/types";

export default function AdminCatalogPage() {
  const { data: items = [], isLoading, isError, refetch } = useCatalog();
  const invalidateCatalog = useInvalidateCatalog();
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<{ item: CatalogItem | null } | null>(null);
  const [modal, setModal] = useState<ActionModalState | null>(null);

  const term = search.trim().toLowerCase();
  const visible = items.filter((i) => !term || [i.title, i.sku, i.category].some((v) => v.toLowerCase().includes(term)));

  const remove = async (item: CatalogItem) => {
    setModal({ type: "loading", title: "Deleting", message: `Removing ${item.title}...` });
    try {
      const { data, error } = await getSupabaseBrowserClient().from("catalog_items").delete().eq("id", item.id).select("id");
      if (error) throw new Error(error.message);
      if (!data?.length) throw new Error("Nothing was deleted. Your account may not have staff access.");
      await invalidateCatalog();
      setModal({ type: "success", title: "Piece deleted", message: `${item.title} is no longer on the website.` });
    } catch (err) {
      setModal({ type: "error", title: "Not deleted", message: errorMessage(err) });
    }
  };

  return (
    <div>
      <PageHeader title="Catalog" text="The pieces shown on your website.">
        <button type="button" onClick={() => setEditing({ item: null })} className="btn btn-primary shrink-0">Add a piece</button>
      </PageHeader>

      {items.length > 0 && (
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label="Search catalog"
          placeholder="Search title, code or category..."
          className="w-full sm:max-w-sm mb-6 min-h-11 px-4 rounded-lg bg-mgr-surface border border-mgr-primary/25 font-body text-base text-mgr-foreground placeholder:text-mgr-text-neutral/70"
        />
      )}

      {isLoading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6" aria-busy="true">
          {[0, 1, 2, 3].map((i) => <div key={i} className="card aspect-[3/4] animate-pulse" />)}
        </div>
      ) : isError ? (
        <div className="card py-16 px-6 text-center">
          <p className="font-body text-sm text-mgr-text-neutral mb-5">The catalog could not be loaded.</p>
          <button type="button" onClick={() => refetch()} className="btn btn-outline">Try again</button>
        </div>
      ) : visible.length === 0 ? (
        <p className="card py-16 px-6 text-center font-body text-sm text-mgr-text-neutral">
          {items.length ? "Nothing matches your search." : "Your catalog is empty. Add your first piece."}
        </p>
      ) : (
        <ul className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          {visible.map((item) => (
            <li key={item.id} className="card overflow-hidden flex flex-col">
              <div className="relative aspect-[3/4] bg-mgr-background">
                <Image src={item.images?.[0] || IMAGES.garmentFallback} alt="" fill sizes="(max-width: 1023px) 50vw, 280px" className="object-cover" />
              </div>
              <div className="p-4 flex-1">
                <h2 className="font-display text-base md:text-lg text-mgr-foreground break-words">{item.title}</h2>
                <p className="font-body text-sm text-mgr-text-neutral mt-1">{item.category}{item.price ? ` · ${item.price}` : ""}</p>
                <p className="font-body text-xs text-mgr-text-neutral mt-1">{item.sku} · {item.images?.length || 0} {item.images?.length === 1 ? "photo" : "photos"}</p>
              </div>
              <div className="flex border-t border-mgr-primary/15 font-body text-sm">
                <button type="button" onClick={() => setEditing({ item })} aria-label={`Edit ${item.title}`} className="flex-1 min-h-11 text-mgr-primary hover:bg-mgr-primary/10">Edit</button>
                <Link
                  href={garmentPath(item)}
                  target="_blank"
                  prefetch={false}
                  aria-label={`View ${item.title} on the website`}
                  className="flex-1 min-h-11 flex items-center justify-center text-mgr-text-neutral hover:bg-mgr-primary/10 border-l border-mgr-primary/15"
                >
                  View
                </Link>
                <button
                  type="button"
                  aria-label={`Delete ${item.title}`}
                  onClick={() => setModal({
                    type: "confirm",
                    title: "Delete this piece?",
                    message: `“${item.title}” will be removed from the website. This cannot be undone.`,
                    confirmText: "Delete",
                    onConfirm: () => remove(item),
                  })}
                  className="flex-1 min-h-11 text-red-400 hover:bg-red-500/10 border-l border-mgr-primary/15"
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {editing && (
        <GarmentEditor
          item={editing.item}
          catalog={items}
          onClose={() => setEditing(null)}
          onSaved={(title) => {
            setEditing(null);
            setModal({ type: "success", title: "Saved", message: `${title} is live on the website.` });
          }}
        />
      )}
      <ActionModal state={modal} onClose={() => setModal(null)} />
    </div>
  );
}
