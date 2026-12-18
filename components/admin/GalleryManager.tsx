"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { compressImage } from "@/lib/image";
import { createClient } from "@/lib/supabase/client";
import { refreshSite } from "@/lib/revalidate";
import type { GalleryItem } from "@/lib/types";

const SUGGESTED = [
  "Outreach",
  "Speaking",
  "Community",
  "Events",
  "Awards",
  "Professional",
];

export default function GalleryManager({ items }: { items: GalleryItem[] }) {
  const router = useRouter();
  const [category, setCategory] = useState("Community");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");

  const categories = Array.from(
    new Set([...SUGGESTED, ...items.map((i) => i.category)]),
  );

  async function onUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (files.length === 0 || busy) return;

    const supabase = createClient();
    setBusy(true);
    let done = 0;
    const failures: string[] = [];

    for (const file of files) {
      setStatus(`Uploading ${done + 1} of ${files.length}…`);
      try {
        const blob = await compressImage(file);
        const path = `gallery/${crypto.randomUUID()}.jpg`;

        const { error: uploadError } = await supabase.storage
          .from("media")
          .upload(path, blob, { contentType: "image/jpeg" });
        if (uploadError) throw uploadError;

        const { data } = supabase.storage.from("media").getPublicUrl(path);

        const { error: insertError } = await supabase
          .from("gallery_items")
          .insert({
            image_url: data.publicUrl,
            category: category.trim() || "Community",
            sort_order: 0,
          });
        if (insertError) throw insertError;

        done++;
      } catch (err) {
        console.error("[gallery upload]", err);
        failures.push(file.name);
      }
    }

    setBusy(false);
    setStatus(
      failures.length
        ? `${done} uploaded. Failed: ${failures.join(", ")} (HEIC files may need converting to JPG first).`
        : `${done} photo${done === 1 ? "" : "s"} uploaded.`,
    );
    void refreshSite();
    router.refresh();
  }

  async function update(id: string, patch: Partial<GalleryItem>) {
    const { error } = await createClient()
      .from("gallery_items")
      .update(patch)
      .eq("id", id);
    if (error) setStatus(`Couldn't save: ${error.message}`);
    void refreshSite();
    router.refresh();
  }

  async function remove(item: GalleryItem) {
    if (!confirm("Delete this photo permanently?")) return;

    const supabase = createClient();
    const marker = "/media/";
    const idx = item.image_url.indexOf(marker);
    if (idx !== -1) {
      await supabase.storage
        .from("media")
        .remove([item.image_url.slice(idx + marker.length)]);
    }
    const { error } = await supabase
      .from("gallery_items")
      .delete()
      .eq("id", item.id);
    if (error) setStatus(`Couldn't delete: ${error.message}`);
    void refreshSite();
    router.refresh();
  }

  return (
    <div>
      {/* Upload bar */}
      <div className="flex flex-wrap items-end gap-6 rounded-2xl bg-cream p-6">
        <label className="block">
          <span className="eyebrow">Category for new photos</span>
          <input
            list="gallery-categories"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="field min-w-[220px]"
          />
          <datalist id="gallery-categories">
            {categories.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
        </label>

        <label
          className={`btn-primary cursor-pointer ${busy ? "pointer-events-none opacity-50" : ""}`}
        >
          {busy ? "Uploading…" : "Choose photos"}
          <input
            type="file"
            accept="image/*"
            multiple
            onChange={onUpload}
            className="sr-only"
          />
        </label>

        {status && (
          <p role="status" className="text-sm text-muted">
            {status}
          </p>
        )}
      </div>

      {/* Existing photos */}
      {items.length === 0 ? (
        <p className="mt-10 text-muted">
          No photos yet. Upload your first batch above.
        </p>
      ) : (
        <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((item) => (
            <li key={item.id} className="rounded-2xl border border-line p-3">
              <div className="relative aspect-square overflow-hidden rounded-xl bg-cream">
                <Image
                  src={item.image_url}
                  alt={item.caption ?? "Gallery photo"}
                  fill
                  sizes="(min-width: 1024px) 25vw, 50vw"
                  className={`object-cover ${item.published ? "" : "opacity-40"}`}
                />
              </div>

              <input
                defaultValue={item.caption ?? ""}
                placeholder="Caption"
                aria-label="Caption"
                onBlur={(e) => {
                  const value = e.target.value.trim();
                  if (value !== (item.caption ?? "")) {
                    update(item.id, { caption: value || null });
                  }
                }}
                className="field mt-3 !py-2 text-sm"
              />
              <input
                defaultValue={item.category}
                aria-label="Category"
                onBlur={(e) => {
                  const value = e.target.value.trim();
                  if (value && value !== item.category) {
                    update(item.id, { category: value });
                  }
                }}
                className="field !py-2 text-sm"
              />

              <div className="mt-3 flex items-center justify-between text-sm">
                <button
                  type="button"
                  onClick={() =>
                    update(item.id, { published: !item.published })
                  }
                  className="link-underline"
                >
                  {item.published ? "Hide" : "Publish"}
                </button>
                <button
                  type="button"
                  onClick={() => remove(item)}
                  className="text-signal link-underline"
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
