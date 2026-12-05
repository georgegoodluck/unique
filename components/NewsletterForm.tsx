"use client";

import { useState } from "react";

type Status = "idle" | "loading" | "success" | "error";

export default function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "loading") return;

    const form = new FormData(e.currentTarget);
    setStatus("loading");

    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          website: form.get("website"), // honeypot
        }),
      });
      const data = await res.json();

      if (!res.ok) throw new Error(data.error ?? "Something went wrong.");

      setStatus("success");
      setMessage(data.message ?? "You're in. Thank you!");
      setEmail("");
    } catch (err) {
      setStatus("error");
      setMessage(err instanceof Error ? err.message : "Something went wrong.");
    }
  }

  return (
    <form onSubmit={onSubmit} className="w-full max-w-md" noValidate>
      {/* Honeypot: hidden from humans, bots fill it in */}
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
        aria-hidden
      />

      <div className="flex items-center gap-3 border-b border-ink">
        <label htmlFor="newsletter-email" className="sr-only">
          Email address
        </label>
        <input
          id="newsletter-email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          className="w-full bg-transparent py-3 text-base outline-none placeholder:text-muted/60"
        />
        <button
          type="submit"
          disabled={status === "loading"}
          className="shrink-0 text-sm font-semibold transition-colors hover:text-signal disabled:opacity-50"
        >
          {status === "loading" ? "Joining…" : "Subscribe →"}
        </button>
      </div>

      {message && (
        <p
          role="status"
          className={`mt-3 text-sm ${
            status === "error" ? "text-signal" : "text-muted"
          }`}
        >
          {message}
        </p>
      )}
    </form>
  );
}
