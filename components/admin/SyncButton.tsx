"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function SyncButton({ disabled }: { disabled: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function run() {
    if (busy) return;
    setBusy(true);
    setMessage("");

    try {
      const res = await fetch("/api/admin/newsletter/sync", { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Sync failed.");

      const parts = [`${data.synced} synced`];
      if (data.failed) parts.push(`${data.failed} failed`);
      if (data.remaining) parts.push(`${data.remaining} still waiting, run again`);
      setMessage(parts.join(", ") + ".");
      router.refresh();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Sync failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-4">
      <button
        type="button"
        onClick={run}
        disabled={disabled || busy}
        className="btn-primary disabled:opacity-40"
      >
        {busy ? "Syncing…" : "Sync pending to Sequenzy"}
      </button>
      {message && (
        <p role="status" className="text-sm text-muted">
          {message}
        </p>
      )}
    </div>
  );
}
