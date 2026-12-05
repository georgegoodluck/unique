"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import Lightbox from "@/components/gallery/Lightbox";
import type { GalleryItem } from "@/lib/types";

export default function GalleryGrid({ items }: { items: GalleryItem[] }) {
  const [active, setActive] = useState("All");
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(items.map((i) => i.category)))],
    [items],
  );

  const visible =
    active === "All" ? items : items.filter((i) => i.category === active);

  function selectCategory(category: string) {
    setActive(category);
    setOpenIndex(null);
  }

  if (items.length === 0) {
    return (
      <p className="text-muted">Photos are on their way. Check back soon.</p>
    );
  }

  return (
    <>
      {categories.length > 2 && (
        <div
          className="mb-12 flex flex-wrap gap-2"
          role="tablist"
          aria-label="Filter gallery"
        >
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              role="tab"
              aria-selected={active === c}
              onClick={() => selectCategory(c)}
              className={`rounded-full border px-5 py-2.5 text-sm font-medium transition-colors ${
                active === c
                  ? "border-ink bg-ink text-paper"
                  : "border-line hover:border-ink"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      )}

      {/* Masonry via CSS columns */}
      <div className="columns-2 gap-4 md:columns-3 lg:gap-5">
        {visible.map((item, i) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setOpenIndex(i)}
            aria-label={item.caption ?? "Open photo"}
            className="group relative mb-4 block w-full break-inside-avoid overflow-hidden rounded-2xl bg-cream lg:mb-5"
          >
            <Image
              src={item.image_url}
              alt={item.caption ?? "Gallery photo"}
              width={800}
              height={600}
              sizes="(min-width: 768px) 33vw, 50vw"
              className="h-auto w-full transition-transform duration-700 group-hover:scale-105"
            />
            {item.caption && (
              <span className="absolute inset-x-0 bottom-0 translate-y-full bg-gradient-to-t from-ink/80 to-transparent p-4 text-left text-sm text-paper transition-transform duration-300 group-hover:translate-y-0">
                {item.caption}
              </span>
            )}
          </button>
        ))}
      </div>

      {openIndex !== null && (
        <Lightbox
          items={visible}
          index={openIndex}
          onClose={() => setOpenIndex(null)}
          onChange={setOpenIndex}
        />
      )}
    </>
  );
}
