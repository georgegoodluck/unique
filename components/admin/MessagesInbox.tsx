"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { AdminMessage } from "@/lib/types";

type Row = AdminMessage & { dateLabel: string };
type Filter = "all" | "unread" | "speaking";

export default function MessagesInbox({ messages }: { messages: Row[] }) {
  const router = useRouter();
  const [filter, setFilter] = useState<Filter>("all");
  const [openId, setOpenId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const unreadCount = messages.filter((m) => !m.read).length;
  const speakingCount = messages.filter((m) => m.kind === "speaking").length;

  const visible = messages.filter((m) =>
    filter === "unread" ? !m.read : filter === "speaking" ? m.kind === "speaking" : true,
  );

  async function setRead(id: string, read: boolean) {
    setError("");
    const { error } = await createClient()
      .from("messages")
      .update({ read })
      .eq("id", id);
    if (error) setError(`Couldn't update: ${error.message}`);
    router.refresh();
  }

  async function remove(id: string) {
    if (!confirm("Delete this message permanently?")) return;
    setError("");
    const { error } = await createClient().from("messages").delete().eq("id", id);
    if (error) setError(`Couldn't delete: ${error.message}`);
    setOpenId(null);
    router.refresh();
  }

  function toggle(m: Row) {
    const next = openId === m.id ? null : m.id;
    setOpenId(next);
    if (next && !m.read) void setRead(m.id, true);
  }

  const tabs: { key: Filter; label: string; count: number }[] = [
    { key: "all", label: "All", count: messages.length },
    { key: "unread", label: "Unread", count: unreadCount },
    { key: "speaking", label: "Speaking", count: speakingCount },
  ];

  return (
    <div>
      <div className="mb-8 flex flex-wrap gap-2" role="tablist" aria-label="Filter messages">
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            role="tab"
            aria-selected={filter === t.key}
            onClick={() => setFilter(t.key)}
            className={`rounded-full border px-5 py-2.5 text-sm font-medium transition-colors ${
              filter === t.key
                ? "border-ink bg-ink text-paper"
                : "border-line hover:border-ink"
            }`}
          >
            {t.label} <span className="opacity-60">{t.count}</span>
          </button>
        ))}
      </div>

      {error && (
        <p role="alert" className="mb-6 text-sm text-signal">
          {error}
        </p>
      )}

      {visible.length === 0 ? (
        <p className="border-t border-ink pt-6 text-muted">
          {filter === "unread" ? "You're all caught up." : "No messages here."}
        </p>
      ) : (
        <ul className="border-t border-ink">
          {visible.map((m) => {
            const open = openId === m.id;
            const replySubject = encodeURIComponent(
              `Re: ${m.subject || "your message"}`,
            );

            return (
              <li key={m.id} className="border-b border-line">
                <button
                  type="button"
                  onClick={() => toggle(m)}
                  aria-expanded={open}
                  className="flex w-full items-start gap-3 py-5 text-left"
                >
                  <span
                    aria-label={m.read ? "Read" : "Unread"}
                    className={`mt-2 h-2 w-2 shrink-0 rounded-full ${
                      m.read ? "bg-line" : "bg-signal"
                    }`}
                  />
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                      <span className={m.read ? "font-medium" : "font-semibold"}>
                        {m.name}
                        {m.kind === "speaking" && (
                          <span className="ml-2 rounded-full bg-sage px-2 py-0.5 align-middle text-[10px] font-semibold uppercase tracking-wide">
                            Speaking
                          </span>
                        )}
                      </span>
                      <span className="text-xs text-muted">{m.dateLabel}</span>
                    </span>
                    {!open && (
                      <span className="mt-1 block truncate text-sm text-muted">
                        {m.subject ? `${m.subject} · ` : ""}
                        {m.message}
                      </span>
                    )}
                  </span>
                </button>

                {open && (
                  <div className="pb-6 pl-5 md:pl-8">
                    {m.subject && <p className="mb-3 font-display text-2xl">{m.subject}</p>}
                    <p className="whitespace-pre-wrap leading-relaxed">{m.message}</p>

                    <dl className="mt-5 grid gap-x-8 gap-y-2 text-sm sm:grid-cols-2">
                      <div>
                        <dt className="eyebrow">Email</dt>
                        <dd>
                          <a href={`mailto:${m.email}`} className="link-underline">
                            {m.email}
                          </a>
                        </dd>
                      </div>
                      {m.organisation && (
                        <div>
                          <dt className="eyebrow">Organisation</dt>
                          <dd>{m.organisation}</dd>
                        </div>
                      )}
                      {m.event_date && (
                        <div>
                          <dt className="eyebrow">Event date</dt>
                          <dd>{m.event_date}</dd>
                        </div>
                      )}
                    </dl>

                    <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm">
                      <a
                        href={`mailto:${m.email}?subject=${replySubject}`}
                        className="btn-primary !py-2.5"
                      >
                        Reply by email
                      </a>
                      <button
                        type="button"
                        onClick={() => setRead(m.id, false)}
                        className="link-underline"
                      >
                        Mark unread
                      </button>
                      <button
                        type="button"
                        onClick={() => remove(m.id)}
                        className="link-underline text-signal"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
