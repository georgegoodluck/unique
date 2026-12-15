import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";

const roles = [
  "Nurse",
  "Changemaker",
  "Youth Advocate",
  "Communications Strategist",
];

// TODO: confirm this wording with Unique
const availability = "Open to collaborations";

const delay = (ms: number): CSSProperties => ({ animationDelay: `${ms}ms` });

export default function Hero() {
  return (
    <section className="container-x grid items-center gap-14 overflow-x-clip pb-20 pt-10 md:grid-cols-12 md:gap-8 md:pb-32 md:pt-16">
      <div className="md:col-span-7">
        <ul className="animate-rise mb-8 flex flex-wrap gap-2" aria-label="Roles">
          {roles.map((role) => (
            <li
              key={role}
              className="rounded-full border border-line px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted md:text-xs"
            >
              {role}
            </li>
          ))}
        </ul>

        <h1
          className="animate-rise text-[clamp(2.75rem,7.4vw,6.25rem)] leading-[0.96] tracking-[-0.035em]"
          style={delay(80)}
        >
          I build ideas, lead conversations, and create{" "}
          <em className="text-signal">impact</em>.
        </h1>

        <p
          className="animate-rise mt-8 max-w-xl text-xl text-muted md:text-2xl"
          style={delay(180)}
        >
          Where health, young people and social change meet.
        </p>

        <div
          className="animate-rise mt-10 flex flex-wrap gap-3"
          style={delay(280)}
        >
          <Link href="/work" className="btn-primary">
            See the work
          </Link>
          <Link href="/contact" className="btn-ghost">
            Work with me
          </Link>
        </div>
      </div>

      <div
        className="animate-rise relative mx-auto w-full max-w-sm md:col-span-5 md:max-w-none"
        style={delay(200)}
      >
        <div
          aria-hidden
          className="absolute -left-5 top-12 h-36 w-36 rounded-full bg-marigold md:-left-10 md:h-48 md:w-48"
        />
        <div
          aria-hidden
          className="absolute -right-3 bottom-24 h-24 w-24 rounded-full bg-sage md:-right-8"
        />

        <div className="relative aspect-[4/5] overflow-hidden rounded-t-[999px] rounded-b-[2rem] bg-cream">
          <Image
            src="/me.jpg"
            alt="Portrait of Unique Okewoye"
            fill
            priority
            sizes="(min-width: 768px) 40vw, 90vw"
            className="object-cover"
          />
        </div>

        <p className="absolute -bottom-4 left-4 flex items-center gap-2.5 rounded-full border border-line bg-paper px-4 py-2.5 text-sm font-semibold shadow-sm md:-right-4 md:left-auto">
          <span className="relative flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-signal opacity-70" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-signal" />
          </span>
          {availability}
        </p>
      </div>
    </section>
  );
}
