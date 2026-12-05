import Image from "next/image";
import Link from "next/link";

export default function Hero() {
  return (
    <section className="container-x grid items-center gap-12 pb-20 pt-12 md:grid-cols-12 md:pb-28 md:pt-20">
      <div className="animate-rise md:col-span-7">
        <p className="eyebrow mb-6">
          Nurse · Changemaker · Youth Advocate · Communications Strategist
        </p>

        <h1 className="text-h1">
          I build ideas, lead conversations, and create{" "}
          <em className="text-signal">impact</em> where health, young people and
          social change meet.
        </h1>

        <div className="mt-10 flex flex-wrap gap-3">
          <Link href="/work" className="btn-primary">
            See the work
          </Link>
          <Link href="/contact" className="btn-ghost">
            Work with me
          </Link>
        </div>
      </div>

      <div className="mx-auto w-full max-w-sm md:col-span-5 md:max-w-none">
        <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] bg-cream">
          <Image
            src="/me.jpg"
            alt="Portrait of Unique Okewoye"
            fill
            priority
            sizes="(min-width: 768px) 40vw, 100vw"
            className="object-cover"
          />
        </div>
      </div>
    </section>
  );
}
