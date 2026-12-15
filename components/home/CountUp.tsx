"use client";

import { useLayoutEffect, useRef } from "react";

const PATTERN = /^([^\d]*)(\d[\d,]*)(.*)$/;

/**
 * Renders the final value on the server (no layout shift, works without JS),
 * then counts up from 0 once scrolled into view. Non-numeric values such as
 * "TBD" are left untouched.
 */
export default function CountUp({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    const match = PATTERN.exec(value);
    if (!el || !match) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const [, prefix, digits, suffix] = match;
    if (/^[.,]\d/.test(suffix)) return; // e.g. "2.5M": show as written

    const target = Number(digits.replace(/,/g, ""));
    if (!Number.isFinite(target)) return;

    const useCommas = digits.includes(",");
    const render = (n: number) => {
      const shown = useCommas ? n.toLocaleString("en-US") : String(n);
      el.textContent = `${prefix}${shown}${suffix}`;
    };

    render(0);
    let frame = 0;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();

        const start = performance.now();
        const duration = 1400;
        const tick = (now: number) => {
          const t = Math.min(1, (now - start) / duration);
          render(Math.round(target * (1 - Math.pow(1 - t, 3))));
          if (t < 1) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
      },
      { threshold: 0.6 },
    );
    observer.observe(el);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      render(target);
    };
  }, [value]);

  return <span ref={ref}>{value}</span>;
}
