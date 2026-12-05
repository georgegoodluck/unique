"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef } from "react";
import type { GalleryItem } from "@/lib/types";

type LightboxProps = {
  items: GalleryItem[];
  index: number;
  onClose: () => void;
  onChange: (index: number) => void;
};

export default function Lightbox({
  items,
  index,
  onClose,
  onChange,
}: LightboxProps) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const item = items[index];
  const total = items.length;

  const prev = useCallback(
    () => onChange((index - 1 + total) % total),
    [index, total, onChange],
  );
  const next = useCallback(
    () => onChange((index + 1) % total),
    [index, total, onChange],
  );

  // Keyboard controls
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, prev, next]);

  // Lock page scroll and focus the close button while open
  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  if (!item) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Image viewer"
      className="fixed inset-0 z-[100] flex flex-col bg-ink/95 text-paper"
      onClick={onClose}
    >
      {/* Top bar */}
      <div
        className="flex items-center justify-between px-5 py-4 md:px-8"
        onClick={(e) => e.stopPropagation()}
      >
        <p className="text-sm text-paper/60">
          {index + 1} / {total}
        </p>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          className="rounded-full border border-paper/30 px-4 py-1.5 text-sm transition-colors hover:bg-paper hover:text-ink"
        >
          Close
        </button>
      </div>

      {/* Image */}
      <div className="relative flex-1" onClick={(e) => e.stopPropagation()}>
        <Image
          key={item.id}
          src={item.image_url}
          alt={item.caption ?? "Gallery photo"}
          fill
          sizes="100vw"
          className="object-contain"
          priority
        />

        {total > 1 && (
          <>
            <button
              type="button"
              onClick={prev}
              aria-label="Previous photo"
              className="absolute left-3 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-ink/60 text-xl backdrop-blur transition-colors hover:bg-signal md:left-6"
            >
              ←
            </button>
            <button
              type="button"
              onClick={next}
              aria-label="Next photo"
              className="absolute right-3 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-ink/60 text-xl backdrop-blur transition-colors hover:bg-signal md:right-6"
            >
              →
            </button>
          </>
        )}
      </div>

      {/* Caption */}
      <div
        className="min-h-[64px] px-5 py-4 text-center md:px-8"
        onClick={(e) => e.stopPropagation()}
      >
        {item.caption && <p className="text-paper/80">{item.caption}</p>}
        <p className="eyebrow mt-1 !text-paper/40">{item.category}</p>
      </div>
    </div>
  );
}
