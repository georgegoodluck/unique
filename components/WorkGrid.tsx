"use client";

import { useMemo, useState } from "react";
import ProjectCard from "@/components/ProjectCard";
import type { Project } from "@/lib/types";

export default function WorkGrid({ projects }: { projects: Project[] }) {
  const [active, setActive] = useState("All");

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(projects.map((p) => p.category)))],
    [projects],
  );

  const visible =
    active === "All" ? projects : projects.filter((p) => p.category === active);

  return (
    <>
      {categories.length > 2 && (
        <div
          className="flex flex-wrap gap-2"
          role="tablist"
          aria-label="Filter work"
        >
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              role="tab"
              aria-selected={active === c}
              onClick={() => setActive(c)}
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

      <div className="mt-12 grid gap-x-8 gap-y-14 md:grid-cols-2 lg:grid-cols-3">
        {visible.map((p) => (
          <ProjectCard key={p.id} project={p} />
        ))}
      </div>

      {visible.length === 0 && (
        <p className="mt-12 text-muted">Nothing here yet. Check back soon.</p>
      )}
    </>
  );
}
