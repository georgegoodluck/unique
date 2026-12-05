import GalleryManager from "@/components/admin/GalleryManager";
import { createClient } from "@/lib/supabase/server";
import type { GalleryItem } from "@/lib/types";

export default async function AdminGalleryPage() {
  const db = await createClient();
  const { data } = await db
    .from("gallery_items")
    .select("*")
    .order("created_at", { ascending: false });

  return (
    <div>
      <h1 className="mb-8 text-h2">Gallery</h1>
      <GalleryManager items={(data ?? []) as GalleryItem[]} />
    </div>
  );
}
