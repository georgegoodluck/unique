"use client";

import { useId, useState } from "react";

type Status = "idle" | "loading" | "success" | "error";
type Tone = "light" | "dark";
type Result = { status: "pending" | "subscribed"; message: string };

export default function NewsletterForm({ tone = "light" }: { tone?: Tone }) {
  const id = useId();
  const dark = tone === "dark";
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const [result, setResult] = useState<Result | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "loading") return;

    const form = new FormData(e.currentTarget);
    setStatus("loading");
    setError("");

    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName: form.get("firstName"),
          email: form.get("email"),
          website: form.get("website"), // honeypot
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Something went wrong.");

      setResult(data as Result);
      setStatus("success");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setStatus("error");
    }
  }

  if (status === "success" && result) {
    return (
      <div role="status" className="flex animate-rise items-start gap-4">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-signal text-paper">
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden
          >
            <path d="M5 12.5l4.5 4.5L19 7.5" />
          </svg>
        </span>
        <div>
          <p className="font-display text-3xl">
            {result.status === "pending" ? "Check your inbox." : "You're in."}
          </p>
          <p className={`mt-1 text-sm ${dark ? "text-paper/70" : "text-muted"}`}>
            {result.message}
          </p>
          <button
            type="button"
            onClick={() => {
              setResult(null);
              setStatus("idle");
            }}
            className="link-underline mt-3 text-sm font-medium"
          >
            Use another email
          </button>
        </div>
      </div>
    );
  }

  const field = dark
    ? "field !border-paper/30 !text-paper placeholder:!text-paper/50 focus:!border-paper"
    : "field !border-ink/30 focus:!border-ink";

  return (
    <form onSubmit={onSubmit} noValidate className="w-full">
      {/* Honeypot: hidden from people, bots fill it in */}
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
        aria-hidden
      />

      <div className="grid gap-5 md:grid-cols-[1fr_1.5fr_auto] md:items-end">
        <div>
          <label htmlFor={`${id}-name`} className="sr-only">
            First name (optional)
          </label>
          <input
            id={`${id}-name`}
            name="firstName"
            autoComplete="given-name"
            placeholder="First name (optional)"
            className={field}
          />
        </div>
        <div>
          <label htmlFor={`${id}-email`} className="sr-only">
            Email address
          </label>
          <input
            id={`${id}-email`}
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder="Email address"
            className={field}
          />
        </div>
        <button
          type="submit"
          disabled={status === "loading"}
          className={`inline-flex min-h-12 items-center justify-center rounded-full px-8 text-sm font-semibold transition-colors disabled:opacity-60 ${
            dark
              ? "bg-signal text-paper hover:bg-paper hover:text-ink"
              : "bg-ink text-paper hover:bg-signal"
          }`}
        >
          {status === "loading" ? "Joining…" : "Subscribe"}
        </button>
      </div>

      {error && (
        <p role="alert" className="mt-4 text-sm text-signal">
          {error}
        </p>
      )}
    </form>
  );
}
