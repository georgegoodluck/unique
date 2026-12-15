import type { Metadata } from "next";
import Link from "next/link";
import LoginForm from "@/components/admin/LoginForm";

export const metadata: Metadata = {
  title: "Admin sign in",
  robots: { index: false, follow: false },
};

export default function AdminLoginPage() {
  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <aside className="relative hidden overflow-hidden bg-ink p-14 text-paper lg:flex lg:flex-col lg:justify-between">
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-32 -right-24 h-96 w-96 rounded-full bg-signal/30 blur-3xl"
        />
        <p className="relative font-display text-2xl">
          Unique<span className="text-signal">.</span>
        </p>
        <div className="relative">
          <p className="eyebrow mb-5 !text-paper/50">Admin</p>
          <p className="max-w-md font-display text-5xl leading-[1.05] tracking-tight">
            Everything on your site, in <em className="text-signal">one</em>{" "}
            place.
          </p>
        </div>
        <Link
          href="/"
          className="link-underline relative w-fit text-sm text-paper/70"
        >
          ← Back to the site
        </Link>
      </aside>

      <section className="flex items-center justify-center px-6 py-16">
        <div className="w-full max-w-sm">
          <p className="mb-10 font-display text-2xl lg:hidden">
            Unique<span className="text-signal">.</span>
          </p>
          <p className="eyebrow mb-3">Admin</p>
          <h1 className="mb-10 text-h2">Welcome back.</h1>
          <LoginForm />
        </div>
      </section>
    </div>
  );
}
