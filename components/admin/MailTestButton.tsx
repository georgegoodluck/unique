"use client";

import { useState } from "react";

export default function MailTestButton() {
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(
    null,
  );

  async function run() {
    if (busy) return;
    setBusy(true);
    setResult(null);

    try {
      const res = await fetch("/api/admin/mail/test", { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Test failed.");

      setResult({
        ok: true,
        text: `Sent via ${data.provider} to ${data.to}. Check the inbox and the spam folder.`,
      });
    } catch (err) {
      setResult({
        ok: false,
        text: err instanceof Error ? err.message : "Test failed.",
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-4">
      <button
        type="button"
        onClick={run}
        disabled={busy}
        className="btn-ghost !py-2.5 disabled:opacity-50"
      >
        {busy ? "Sending…" : "Send test email"}
      </button>
      {result && (
        <p
          role="status"
          className={`text-sm ${result.ok ? "text-muted" : "text-signal"}`}
        >
          {result.text}
        </p>
      )}
    </div>
  );
}
