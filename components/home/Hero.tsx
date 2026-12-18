import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";

const roles =
  "Nurse · Changemaker · Youth Advocate · Communications Strategist";

// TODO: confirm this wording with Unique
const availability = "Open to collaborations";

const delay = (ms: number): CSSProperties => ({ animationDelay: `${ms}ms` });

export default function Hero() {
  return (
    <section className="container-x grid items-center gap-14 overflow-x-clip pb-24 pt-10 md:grid-cols-12 md:gap-10 md:pb-36 md:pt-20">
      <div className="md:col-span-7">
        <p className="eyebrow animate-rise mb-8">{roles}</p>

        <h1
          className="animate-rise text-[clamp(2.6rem,6.2vw,5.5rem)] font-normal leading-[0.98] tracking-[-0.035em]"
          style={delay(80)}
        >
          I build ideas, lead conversations, and create{" "}
          <em className="text-signal">impact</em>.
        </h1>

        <p
          className="animate-rise mt-8 max-w-md text-lg text-muted md:text-xl"
          style={delay(180)}
        >
          Where health, young people and social change meet.
        </p>

        <div
          className="animate-rise mt-10 flex flex-wrap items-center gap-x-8 gap-y-4"
          style={delay(280)}
        >
          <Link href="/work" className="btn-primary">
            See the work
          </Link>
          <Link href="/contact" className="link-underline text-sm font-medium">
            Work with me →
          </Link>
        </div>
      </div>

      <div
        className="animate-rise relative mx-auto w-full max-w-sm md:col-span-5 md:max-w-none"
        style={delay(200)}
      >
        {/* Offset hairline frame behind the portrait */}
        <div
          aria-hidden
          className="absolute -right-3 top-3 h-full w-full rounded-t-[999px] rounded-b-lg border border-line md:-right-5 md:top-5"
        />
        <div className="relative aspect-[4/5] overflow-hidden rounded-t-[999px] rounded-b-lg bg-cream">
          <Image
            src="/me.jpg"
            alt="Portrait of Unique Okewoye"
            fill
            priority
            sizes="(min-width: 768px) 40vw, 90vw"
            className="object-cover"
          />
        </div>

        <p className="relative mt-6 flex items-center gap-2.5 text-xs text-muted">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-signal opacity-60" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-signal" />
          </span>
          {availability}
        </p>
      </div>
    </section>
  );
}
