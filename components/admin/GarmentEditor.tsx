"use client";

import { useEffect, useRef, useState } from "react";
import ActionModal, { type ActionModalState } from "@/components/ui/ActionModal";
import Drawer from "@/components/ui/Drawer";
import Field from "@/components/ui/Field";
import { CloseIcon } from "@/components/ui/icons";
import { errorMessage } from "@/lib/format";
import imageLoader from "@/lib/image-loader";
import { useInvalidateCatalog } from "@/lib/queries/catalog";
import { getSupabaseBrowserClient } from "@/lib/supabase";
import type { CatalogItem } from "@/lib/types";

type Photo = { id: string; url: string; file?: File };

const CATEGORIES = ["Gowns", "Suits", "Traditional"];
const SKU_PREFIX: Record<string, string> = { Gowns: "MGR-EVN", Suits: "MGR-MN", Traditional: "MGR-TRD" };
const MAX_FILE_MB = 10; // Cloudinary's free-plan limit per image

const newSku = (category: string) =>
  `${SKU_PREFIX[category] || "MGR-CST"}-${crypto.randomUUID().slice(0, 4).toUpperCase()}`;

async function uploadPhoto(file: File): Promise<string> {
  const cloud = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const preset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;
  if (!cloud || !preset) throw new Error("Photo uploads are not configured (Cloudinary settings are missing).");
  const body = new FormData();
  body.append("file", file);
  body.append("upload_preset", preset);
  const res = await fetch(`https://api.cloudinary.com/v1_1/${cloud}/image/upload`, { method: "POST", body });
  const data = await res.json();
  if (!res.ok) throw new Error(`${file.name}: ${data.error?.message || "upload failed"}`);
  return data.secure_url;
}

interface Props {
  item: CatalogItem | null;
  catalog: CatalogItem[];
  onClose: () => void;
  onSaved: (title: string) => void;
}

/** Add or edit a catalog piece. */
export default function GarmentEditor({ item, catalog, onClose, onSaved }: Props) {
  const invalidateCatalog = useInvalidateCatalog();
  const [values, setValues] = useState(() => ({
    category: item?.category ?? "Traditional",
    sku: item?.sku ?? newSku("Traditional"),
    title: item?.title ?? "",
    price: item?.price ?? "",
    description: item?.description ?? "",
    fabric: item?.fabric ?? "",
    making_time: item?.making_time ?? "",
  }));
  // These columns arrive with supabase/setup.sql; saving them earlier would fail
  const hasDetails = catalog.some((i) => "fabric" in i && "making_time" in i);
  const [photos, setPhotos] = useState<Photo[]>(() => (item?.images ?? []).map((url) => ({ id: url, url })));
  const [url, setUrl] = useState("");
  const [errors, setErrors] = useState<{ sku?: string; title?: string; photos?: string }>({});
  const [progress, setProgress] = useState<string | null>(null);
  const [dirty, setDirty] = useState(false);
  const [modal, setModal] = useState<ActionModalState | null>(null);

  // Release preview memory when the editor closes
  const previews = useRef<string[]>([]);
  useEffect(() => {
    const urls = previews.current;
    return () => urls.forEach((u) => URL.revokeObjectURL(u));
  }, []);

  const set = (name: keyof typeof values, value: string) => {
    setDirty(true);
    setValues((v) => ({ ...v, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const updatePhotos = (next: Photo[]) => {
    setDirty(true);
    setPhotos(next);
  };

  const addFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = [...(e.target.files ?? [])];
    e.target.value = ""; // lets the same file be picked again after removal
    const tooBig = files.filter((f) => f.size > MAX_FILE_MB * 1024 * 1024);
    const added = files.filter((f) => !tooBig.includes(f)).map((file) => {
      const preview = URL.createObjectURL(file);
      previews.current.push(preview);
      return { id: preview, url: preview, file };
    });
    if (added.length) updatePhotos([...photos, ...added]);
    setErrors((prev) => ({ ...prev, photos: tooBig.length ? `Over ${MAX_FILE_MB} MB, not added: ${tooBig.map((f) => f.name).join(", ")}` : undefined }));
  };

  const addUrl = () => {
    const trimmed = url.trim();
    if (!/^https:\/\/\S+\.\S+/.test(trimmed)) {
      setErrors((prev) => ({ ...prev, photos: "Enter a full link starting with https://" }));
      return;
    }
    if (!photos.some((p) => p.url === trimmed)) updatePhotos([...photos, { id: trimmed, url: trimmed }]);
    setUrl("");
    setErrors((prev) => ({ ...prev, photos: undefined }));
  };

  const requestClose = () => {
    if (progress) return;
    if (!dirty) return onClose();
    setModal({ type: "confirm", title: "Discard changes?", message: "What you have entered will be lost.", confirmText: "Discard", onConfirm: onClose });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const sku = values.sku.trim().toUpperCase();
    const title = values.title.trim();
    const found: typeof errors = {};
    if (!sku) found.sku = "Enter a code.";
    else if (sku.includes(",")) found.sku = "Codes cannot contain commas.";
    else if (catalog.some((i) => i.id !== item?.id && i.sku.toUpperCase() === sku)) found.sku = "Another piece already uses this code.";
    if (!title) found.title = "Enter a title.";
    if (!photos.length) found.photos = "Add at least one photo.";
    setErrors(found);
    if (Object.keys(found).length) return;

    try {
      // Each finished upload is kept, so a retry does not send it twice
      const ready = [...photos];
      const pending = ready.filter((p) => p.file).length;
      let done = 0;
      for (let i = 0; i < ready.length; i++) {
        const file = ready[i].file;
        if (!file) continue;
        setProgress(`Uploading photo ${++done} of ${pending}...`);
        ready[i] = { id: ready[i].id, url: await uploadPhoto(file) };
        setPhotos([...ready]);
      }
      setProgress("Saving...");

      const row = {
        sku,
        title,
        category: values.category,
        price: values.price.trim() || null,
        description: values.description.trim(),
        images: ready.map((p) => p.url),
        ...(hasDetails && { fabric: values.fabric.trim() || null, making_time: values.making_time.trim() || null }),
      };
      const table = getSupabaseBrowserClient().from("catalog_items");
      const { data, error } = item ? await table.update(row).eq("id", item.id).select("id") : await table.insert(row).select("id");
      if (error) throw new Error(error.message);
      if (!data?.length) throw new Error("The change was not saved. Your account may not have staff access.");
      await invalidateCatalog();
      onSaved(title);
    } catch (err) {
      setProgress(null);
      setModal({ type: "error", title: "Not saved", message: errorMessage(err) });
    }
  };

  const categories = CATEGORIES.includes(values.category) ? CATEGORIES : [...CATEGORIES, values.category];

  return (
    <>
      <Drawer open onClose={requestClose} label={item ? "Edit piece" : "Add a piece"} eyebrow="Catalog" title={item ? "Edit piece" : "Add a piece"} className="max-w-2xl">
        <form onSubmit={handleSave} noValidate className="p-6 space-y-7">
          <Field label="Title" required value={values.title} error={errors.title} onChange={(e) => set("title", e.target.value)} placeholder="The Imperial Kaftan" />
          <div className="grid sm:grid-cols-3 gap-7">
            <Field
              as="select" label="Category" value={values.category}
              onChange={(e) => {
                const category = e.target.value;
                setDirty(true);
                setValues((v) => ({ ...v, category, sku: item ? v.sku : newSku(category) }));
              }}
            >
              {categories.map((c) => <option key={c}>{c}</option>)}
            </Field>
            <Field label="Code" required value={values.sku} error={errors.sku} onChange={(e) => set("sku", e.target.value)} />
            <Field label="Price" value={values.price} onChange={(e) => set("price", e.target.value)} placeholder="₦150,000" />
          </div>
          {hasDetails && (
            <div className="grid sm:grid-cols-2 gap-7">
              <Field label="Fabric" value={values.fabric} onChange={(e) => set("fabric", e.target.value)} placeholder="Cashmere wool with silk thread" />
              <Field label="Making time" value={values.making_time} onChange={(e) => set("making_time", e.target.value)} placeholder="2 to 3 weeks" />
            </div>
          )}
          <Field as="textarea" label="Description" rows={4} value={values.description} onChange={(e) => set("description", e.target.value)} />

          <fieldset>
            <legend className="label">Photos <span className="text-mgr-primary" aria-hidden="true">*</span></legend>
            <label className="btn btn-outline w-full cursor-pointer !border-dashed focus-within:outline-2 focus-within:outline-mgr-primary">
              Choose photos
              <input type="file" multiple accept="image/*,.heic,.heif" onChange={addFiles} className="sr-only" />
            </label>
            <div className="flex items-end gap-3 mt-4">
              <input
                type="url" value={url} onChange={(e) => setUrl(e.target.value)} aria-label="Photo link" placeholder="or paste a photo link"
                onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addUrl(); } }}
                className="field"
              />
              <button type="button" onClick={addUrl} disabled={!url.trim()} className="btn btn-outline shrink-0">Add link</button>
            </div>
            {errors.photos && <p role="alert" className="mt-3 text-rose-400 font-body text-sm">{errors.photos}</p>}

            {photos.length > 0 && (
              <ul className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-4">
                {photos.map((photo, i) => (
                  <li key={photo.id}>
                    <div className="relative aspect-[3/4] bg-mgr-background border border-mgr-primary/30 rounded-lg overflow-hidden">
                      {/* Plain img: previews are local blobs the image loader cannot handle */}
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={photo.file ? photo.url : imageLoader({ src: photo.url, width: 384 })} alt={`Photo ${i + 1}`} className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => updatePhotos(photos.filter((p) => p.id !== photo.id))}
                        aria-label={`Remove photo ${i + 1}`}
                        className="absolute top-1.5 right-1.5 w-9 h-9 bg-mgr-background/90 border border-red-500/50 text-red-400 rounded-full flex items-center justify-center"
                      >
                        <CloseIcon size={14} />
                      </button>
                    </div>
                    {i === 0 ? (
                      <p className="mt-2 font-body text-xs text-mgr-primary text-center min-h-8 leading-8">Cover photo</p>
                    ) : (
                      <button type="button" onClick={() => updatePhotos([photo, ...photos.filter((p) => p.id !== photo.id)])} className="mt-2 w-full min-h-8 font-body text-xs text-mgr-text-neutral hover:text-mgr-primary">
                        Make cover
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </fieldset>

          <div className="flex justify-end gap-3 pt-6 border-t border-mgr-primary/15">
            <button type="button" onClick={requestClose} disabled={!!progress} className="btn btn-outline">Cancel</button>
            <button type="submit" disabled={!!progress} className="btn btn-primary">{progress ?? (item ? "Save changes" : "Add to website")}</button>
          </div>
        </form>
      </Drawer>
      <ActionModal state={modal} onClose={() => setModal(null)} />
    </>
  );
}
