import type { CSSProperties } from "react";

/** Sets the --i custom property that .reveal uses to stagger entrance order. */
export const stagger = (index: number): CSSProperties =>
  ({ "--i": index }) as CSSProperties;
