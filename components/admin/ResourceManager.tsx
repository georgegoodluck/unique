"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { resources, type AdminRow, type Field } from "@/lib/admin-config";
import { formatDate } from "@/lib/format";
import { compressImage } from "@/lib/image";
import { createClient } from "@/lib/supabase/client";
import { refreshSite } from "@/lib/revalidate";
import type { Outcome } from "@/lib/types";

type Values = Record<string, unknown>;
type Notice = { text: string; error: boolean };

const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

function toLocalInput(iso: unknown): string {
  if (typeof iso !== "string" || !iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
}

function storagePath(url: unknown, bucket: string): string | null {
  if (typeof url !== "string") return null;
  const marker = `/${bucket}/`;
  const i = url.indexOf(marker);
  return i === -1 ? null : url.slice(i + marker.length);
}

export default function ResourceManager({
  resource,
  rows,
}: {
  resource: string;
  rows: AdminRow[];
}) {
  const config = resources[resource];
  const router = useRouter();

  const [editing, setEditing] = useState<string | null>(null); // row id | "new" | null
  const [values, setValues] = useState<Values>({});
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState<string | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);

  const set = (name: string, value: unknown) =>
    setValues((prev) => ({ ...prev, [name]: value }));
  const say = (text: string, error = false) => setNotice({ text, error });

  function openNew() {
    setValues({ ...config.defaults });
    setEditing("new");
    setNotice(null);
  }

  function openEdit(row: AdminRow) {
    const next: Values = {};
    for (const f of config.fields) {
      const v = row[f.name];
      if (f.type === "datetime") next[f.name] = toLocalInput(v);
      else if (f.type === "checkbox") next[f.name] = Boolean(v);
      else if (f.type === "outcomes") next[f.name] = Array.isArray(v) ? v : [];
      else next[f.name] = v ?? "";
    }
    setValues(next);
    setEditing(row.id);
    setNotice(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function buildPayload():
    | { payload: Record<string, unknown> }
    | { error: string } {
    const payload: Record<string, unknown> = {};

    for (const f of config.fields) {
      const raw = values[f.name];

      if (f.type === "checkbox") {
        payload[f.name] = Boolean(raw);
        continue;
      }

      if (f.type === "outcomes") {
        const list = Array.isArray(raw) ? (raw as Outcome[]) : [];
        payload[f.name] = list
          .map((o) => ({ label: o.label.trim(), value: o.value.trim() }))
          .filter((o) => o.label && o.value);
        continue;
      }

      const text = raw == null ? "" : String(raw).trim();
      if (f.required && !text) return { error: `${f.label} is required.` };

      if (f.type === "number") {
        if (text === "") {
          payload[f.name] = f.nullable ? null : 0;
        } else if (Number.isNaN(Number(text))) {
          return { error: `${f.label} must be a number.` };
        } else {
          payload[f.name] = Number(text);
        }
        continue;
      }

      if (f.type === "datetime") {
        payload[f.name] = text ? new Date(text).toISOString() : null;
        continue;
      }

      payload[f.name] = text === "" ? (f.nullable ? null : "") : text;
    }

    if (config.slugFrom) {
      const slug = slugify(String(payload.slug || payload[config.slugFrom] || ""));
      if (!slug) return { error: "Add a title so a page link can be created." };
      payload.slug = slug;
    }

    return { payload };
  }

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy || !editing) return;

    const built = buildPayload();
    if ("error" in built) return say(built.error, true);

    setBusy(true);
    const db = createClient();
    const { error } =
      editing === "new"
        ? await db.from(config.table).insert(built.payload)
        : await db.from(config.table).update(built.payload).eq("id", editing);
    setBusy(false);

    if (error) {
      return say(
        error.code === "23505"
          ? "That page link is already used. Change it and try again."
          : error.message,
        true
      );
    }

    setEditing(null);
    say(`${config.singular} saved.`);
    void refreshSite();
    router.refresh();
  }

  async function togglePublished(row: AdminRow) {
    const { error } = await createClient()
      .from(config.table)
      .update({ published: !row.published })
      .eq("id", row.id);
    if (error) say(error.message, true);
    void refreshSite();
    router.refresh();
  }

  async function remove(row: AdminRow) {
    if (!confirm(`Delete this ${config.singular.toLowerCase()} permanently?`)) return;

    const supabase = createClient();
    const { error } = await supabase.from(config.table).delete().eq("id", row.id);
    if (error) return say(error.message, true);

    // Best-effort cleanup of uploaded files
    for (const f of config.fields) {
      if (f.type !== "image" && f.type !== "file") continue;
      const bucket = f.type === "image" ? "media" : "documents";
      const path = storagePath(row[f.name], bucket);
      if (path) await supabase.storage.from(bucket).remove([path]);
    }

    say(`${config.singular} deleted.`);
    void refreshSite();
    router.refresh();
  }

  async function upload(field: Field, file: File) {
    setUploading(field.name);
    try {
      const supabase = createClient();
      const isImage = field.type === "image";
      const bucket = isImage ? "media" : "documents";
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]+/g, "-");
      const body: Blob = isImage ? await compressImage(file) : file;
      const path = isImage
        ? `${resource}/${crypto.randomUUID()}.jpg`
        : `${crypto.randomUUID()}-${safeName}`;
      const contentType = isImage
        ? "image/jpeg"
        : file.type || "application/octet-stream";

      const { error } = await supabase.storage
        .from(bucket)
        .upload(path, body, { contentType });
      if (error) throw error;

      const { data } = supabase.storage.from(bucket).getPublicUrl(path);
      set(field.name, data.publicUrl);
    } catch (err) {
      say(
        err instanceof Error
          ? `Upload failed: ${err.message}`
          : "Upload failed. HEIC photos may need converting to JPG first.",
        true
      );
    } finally {
      setUploading(null);
    }
  }

  function metaText(row: AdminRow): string {
    return config.metaFields
      .map((name) => {
        const v = row[name];
        if (v == null || v === "") return "";
        const type = config.fields.find((f) => f.name === name)?.type;
        return type === "date" || type === "datetime"
          ? formatDate(String(v))
          : String(v);
      })
      .filter(Boolean)
      .join(" · ");
  }

  function renderField(f: Field) {
    const value = values[f.name];
    const text = value == null ? "" : String(value);
    const wide = ["textarea", "outcomes", "image", "file"].includes(f.type);

    let control: React.ReactNode;

    switch (f.type) {
      case "textarea":
        control = (
          <textarea
            rows={f.rows ?? 4}
            value={text}
            onChange={(e) => set(f.name, e.target.value)}
            className="field resize-y"
          />
        );
        break;

      case "select":
        control = (
          <select
            value={text}
            onChange={(e) => set(f.name, e.target.value)}
            className="field"
          >
            {f.options?.map((o) => (
              <option key={o} value={o}>
                {o}
              </option>
            ))}
          </select>
        );
        break;

      case "checkbox":
        return (
          <label key={f.name} className="flex items-center gap-3 text-sm">
            <input
              type="checkbox"
              checked={Boolean(value)}
              onChange={(e) => set(f.name, e.target.checked)}
              className="h-4 w-4 accent-[var(--signal)]"
            />
            {f.label}
          </label>
        );

      case "image":
        control = (
          <div>
            {text && (
              <div className="relative mb-3 h-40 w-64 overflow-hidden rounded-xl bg-cream">
                <Image src={text} alt="" fill sizes="256px" className="object-cover" />
              </div>
            )}
            <div className="flex items-center gap-4">
              <label className="btn-ghost cursor-pointer !py-2 text-sm">
                {uploading === f.name ? "Uploading…" : text ? "Replace" : "Choose image"}
                <input
                  type="file"
                  accept="image/*"
                  disabled={uploading !== null}
                  className="sr-only"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    e.target.value = "";
                    if (file) void upload(f, file);
                  }}
                />
              </label>
              {text && (
                <button
                  type="button"
                  onClick={() => set(f.name, "")}
                  className="link-underline text-sm"
                >
                  Remove
                </button>
              )}
            </div>
          </div>
        );
        break;

      case "file":
        control = (
          <div className="flex flex-wrap items-center gap-4">
            <label className="btn-ghost cursor-pointer !py-2 text-sm">
              {uploading === f.name ? "Uploading…" : text ? "Replace file" : "Choose file"}
              <input
                type="file"
                accept=".pdf,.doc,.docx"
                disabled={uploading !== null}
                className="sr-only"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  e.target.value = "";
                  if (file) void upload(f, file);
                }}
              />
            </label>
            {text && (
              <a
                href={text}
                target="_blank"
                rel="noopener noreferrer"
                className="link-underline text-sm"
              >
                View current file ↗
              </a>
            )}
          </div>
        );
        break;

      case "outcomes": {
        const list = Array.isArray(value) ? (value as Outcome[]) : [];
        const patch = (i: number, p: Partial<Outcome>) =>
          set(f.name, list.map((o, idx) => (idx === i ? { ...o, ...p } : o)));
        control = (
          <div className="space-y-3">
            {list.map((o, i) => (
              <div key={i} className="flex flex-wrap items-center gap-3">
                <input
                  value={o.value}
                  onChange={(e) => patch(i, { value: e.target.value })}
                  placeholder="Number, e.g. 1,200"
                  aria-label="Outcome number"
                  className="field !py-2 w-32 sm:w-40"
                />
                <input
                  value={o.label}
                  onChange={(e) => patch(i, { label: e.target.value })}
                  placeholder="What it measures, e.g. Girls reached"
                  aria-label="Outcome label"
                  className="field !py-2 min-w-0 flex-1 basis-40"
                />
                <button
                  type="button"
                  onClick={() => set(f.name, list.filter((_, idx) => idx !== i))}
                  aria-label="Remove outcome"
                  className="text-signal"
                >
                  ✕
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={() => set(f.name, [...list, { label: "", value: "" }])}
              className="link-underline text-sm font-medium"
            >
              + Add outcome
            </button>
          </div>
        );
        break;
      }

      default:
        control = (
          <input
            type={
              f.type === "number"
                ? "number"
                : f.type === "date"
                  ? "date"
                  : f.type === "datetime"
                    ? "datetime-local"
                    : "text"
            }
            value={text}
            placeholder={f.placeholder}
            onChange={(e) => set(f.name, e.target.value)}
            className="field"
          />
        );
    }

    return (
      <div key={f.name} className={wide ? "md:col-span-2" : ""}>
        <span className="eyebrow mb-1 block">
          {f.label}
          {f.required && " *"}
        </span>
        {control}
        {f.help && <p className="mt-1 text-xs text-muted">{f.help}</p>}
      </div>
    );
  }

  const checkboxFields = config.fields.filter((f) => f.type === "checkbox");
  const otherFields = config.fields.filter((f) => f.type !== "checkbox");

  return (
    <div>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-h2">{config.title}</h1>
        {!editing && (
          <button type="button" onClick={openNew} className="btn-primary">
            + Add {config.singular.toLowerCase()}
          </button>
        )}
      </div>

      {notice && (
        <p
          role="status"
          className={`mb-6 text-sm ${notice.error ? "text-signal" : "text-muted"}`}
        >
          {notice.text}
        </p>
      )}

      {editing && (
        <form
          onSubmit={save}
          noValidate
          className="mb-12 rounded-2xl bg-cream p-6 md:p-8"
        >
          <h2 className="mb-6 text-2xl">
            {editing === "new" ? `New ${config.singular.toLowerCase()}` : `Edit ${config.singular.toLowerCase()}`}
          </h2>

          <div className="grid gap-6 md:grid-cols-2">
            {otherFields.map(renderField)}
            <div className="flex flex-wrap gap-6 md:col-span-2">
              {checkboxFields.map(renderField)}
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <button
              type="submit"
              disabled={busy || uploading !== null}
              className="btn-primary disabled:opacity-50"
            >
              {busy ? "Saving…" : "Save"}
            </button>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="link-underline text-sm"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {rows.length === 0 ? (
        <p className="text-muted">Nothing here yet. Add the first one.</p>
      ) : (
        <ul className="border-t border-ink">
          {rows.map((row) => (
            <li
              key={row.id}
              className={`flex flex-wrap items-center justify-between gap-4 border-b border-line py-5 ${
                row.published === false ? "opacity-50" : ""
              }`}
            >
              <div className="min-w-0">
                <p className="truncate font-display text-xl">
                  {String(row[config.titleField] ?? "Untitled")}
                  {row.published === false && (
                    <span className="ml-3 rounded-full bg-cream px-2 py-0.5 align-middle font-sans text-xs uppercase tracking-wide">
                      Hidden
                    </span>
                  )}
                </p>
                <p className="mt-1 truncate text-sm text-muted">{metaText(row)}</p>
              </div>

              <div className="flex items-center gap-5 text-sm">
                <button type="button" onClick={() => openEdit(row)} className="link-underline">
                  Edit
                </button>
                <button type="button" onClick={() => togglePublished(row)} className="link-underline">
                  {row.published === false ? "Publish" : "Hide"}
                </button>
                <button type="button" onClick={() => remove(row)} className="link-underline text-signal">
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
