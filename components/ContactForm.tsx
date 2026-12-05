"use client";

import { useState } from "react";

type Kind = "contact" | "speaking";
type Status = "idle" | "loading" | "success" | "error";

export default function ContactForm({ kind = "contact" }: { kind?: Kind }) {
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");
  const isSpeaking = kind === "speaking";

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "loading") return;

    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    setStatus("loading");

    try {
      const res = await fetch(`/api/${kind}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Something went wrong.");

      setStatus("success");
      setMessage(json.message ?? "Message sent. Thank you!");
      form.reset();
    } catch (err) {
      setStatus("error");
      setMessage(err instanceof Error ? err.message : "Something went wrong.");
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6" noValidate>
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
        aria-hidden
      />

      <div className="grid gap-6 md:grid-cols-2">
        <label className="block">
          <span className="eyebrow">Name *</span>
          <input name="name" required autoComplete="name" className="field" />
        </label>
        <label className="block">
          <span className="eyebrow">Email *</span>
          <input
            name="email"
            type="email"
            required
            autoComplete="email"
            className="field"
          />
        </label>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <label className="block">
          <span className="eyebrow">Organisation</span>
          <input name="organisation" autoComplete="organization" className="field" />
        </label>
        {isSpeaking ? (
          <label className="block">
            <span className="eyebrow">Event date</span>
            <input name="event_date" placeholder="e.g. March 2027" className="field" />
          </label>
        ) : (
          <label className="block">
            <span className="eyebrow">Subject</span>
            <input name="subject" className="field" />
          </label>
        )}
      </div>

      {isSpeaking && (
        <label className="block">
          <span className="eyebrow">Event or topic</span>
          <input name="subject" className="field" />
        </label>
      )}

      <label className="block">
        <span className="eyebrow">
          {isSpeaking ? "Tell me about the event *" : "Message *"}
        </span>
        <textarea name="message" required rows={5} className="field resize-none" />
      </label>

      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" disabled={status === "loading"} className="btn-primary disabled:opacity-50">
          {status === "loading" ? "Sending…" : isSpeaking ? "Send inquiry" : "Send message"}
        </button>
        {message && (
          <p
            role="status"
            className={`text-sm ${status === "error" ? "text-signal" : "text-muted"}`}
          >
            {message}
          </p>
        )}
      </div>
    </form>
  );
}
