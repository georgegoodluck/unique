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
  const touchStartX = useRef<number | null>(null);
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

  function onTouchStart(e: React.TouchEvent) {
    touchStartX.current = e.touches[0].clientX;
  }

  function onTouchEnd(e: React.TouchEvent) {
    if (touchStartX.current === null || total < 2) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(dx) < 50) return;
    if (dx < 0) next();
    else prev();
  }

  if (!item) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Image viewer"
      className="fixed inset-0 z-[100] flex h-dvh flex-col bg-ink/95 text-paper"
      onClick={onClose}
    >
      {/* Top bar */}
      <div
        className="flex items-center justify-between px-5 py-3 md:px-8"
        onClick={(e) => e.stopPropagation()}
      >
        <p className="text-sm text-paper/60">
          {index + 1} / {total}
        </p>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          className="rounded-full border border-paper/30 px-5 py-2.5 text-sm transition-colors hover:bg-paper hover:text-ink"
        >
          Close
        </button>
      </div>

      {/* Image (swipe left/right on touch screens) */}
      <div
        className="relative min-h-0 flex-1 touch-pan-y"
        onClick={(e) => e.stopPropagation()}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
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
              className="absolute left-2 top-1/2 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-ink/60 text-xl backdrop-blur transition-colors hover:bg-signal sm:flex md:left-6"
            >
              ←
            </button>
            <button
              type="button"
              onClick={next}
              aria-label="Next photo"
              className="absolute right-2 top-1/2 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-ink/60 text-xl backdrop-blur transition-colors hover:bg-signal sm:flex md:right-6"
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
        {total > 1 && (
          <p className="mt-2 text-xs text-paper/40 sm:hidden">
            Swipe to browse
          </p>
        )}
      </div>
    </div>
  );
}
