import Link from "next/link";

export default function NotFound() {
  return (
    <section className="container-x py-32 md:py-40">
      <p className="eyebrow mb-4">404</p>
      <h1 className="max-w-3xl text-h1">
        This page wandered <em className="text-signal">off</em>.
      </h1>
      <p className="mt-6 max-w-md text-lg text-muted">
        The page you&apos;re looking for doesn&apos;t exist or has moved.
      </p>
      <Link href="/" className="btn-primary mt-10">
        Back home
      </Link>
    </section>
  );
}
