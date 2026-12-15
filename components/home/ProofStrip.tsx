import CountUp from "@/components/home/CountUp";
import { stagger } from "@/lib/style";
import type { Stat } from "@/lib/types";

const pillars = [
  { label: "Health", note: "Nursing-grounded perspective" },
  { label: "Youth", note: "Advocacy and engagement" },
  { label: "Communications", note: "Storytelling and strategy" },
  { label: "Social impact", note: "Ideas turned into action" },
];

const cell =
  "reveal border-b border-line py-8 pr-6 md:border-b-0 md:border-r md:px-8 md:first:pl-0 md:last:border-r-0";

export default function ProofStrip({ stats }: { stats: Stat[] }) {
  const hasStats = stats.length > 0;

  return (
    <section className="border-y border-line">
      <div className="container-x grid grid-cols-2 md:grid-cols-4">
        {hasStats
          ? stats.slice(0, 4).map((s, i) => (
              <div key={s.id} className={cell} style={stagger(i)}>
                <p className="font-display text-5xl md:text-6xl">
                  <CountUp value={s.value} />
                </p>
                <p className="mt-2 text-sm text-muted">{s.label}</p>
              </div>
            ))
          : pillars.map((p, i) => (
              <div key={p.label} className={cell} style={stagger(i)}>
                <p className="text-xs font-semibold text-signal">0{i + 1}</p>
                <p className="mt-2 font-display text-2xl">{p.label}</p>
                <p className="mt-1 text-sm text-muted">{p.note}</p>
              </div>
            ))}
      </div>
    </section>
  );
}
