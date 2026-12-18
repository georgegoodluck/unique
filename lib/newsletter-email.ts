import { parseInline } from "@/lib/inline";
import { newsletterConfig } from "@/lib/site";

type EmailInput = {
  title: string;
  excerpt: string;
  body: string;
  coverUrl?: string | null;
  issueUrl?: string | null;
};

// Escapes HTML, plus braces so writer text is never read as {{variables}}
const esc = (s: string): string =>
  s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/\{/g, "&#123;")
    .replace(/\}/g, "&#125;");

function inline(text: string): string {
  return parseInline(text)
    .map((part) => {
      if (part.kind === "link") {
        return `<a href="${esc(part.href)}" style="color:#e8552d">${esc(part.text)}</a>`;
      }
      if (part.kind === "bold") return `<strong>${esc(part.text)}</strong>`;
      return esc(part.text).replace(/\n/g, "<br>");
    })
    .join("");
}

function blocks(body: string): string {
  return body
    .split(/\n{2,}/)
    .map((b) => b.trim())
    .filter(Boolean)
    .map((block) => {
      if (block.startsWith("## ")) {
        return `<h2 style="font-size:24px;line-height:1.2;margin:32px 0 12px">${inline(block.slice(3))}</h2>`;
      }
      if (block.startsWith("> ")) {
        return `<blockquote style="margin:24px 0;padding-left:16px;border-left:3px solid #e8552d;font-size:20px;line-height:1.4">${inline(block.slice(2))}</blockquote>`;
      }
      return `<p style="margin:0 0 18px;font-size:17px;line-height:1.65">${inline(block)}</p>`;
    })
    .join("\n");
}

/**
 * Email-safe HTML. {{UNSUBSCRIBE_URL}} is Sequenzy's own merge tag, so it is
 * deliberately NOT escaped. Marketing emails must always carry it.
 */
export function renderIssueEmail({
  title,
  excerpt,
  body,
  coverUrl,
  issueUrl,
}: EmailInput): string {
  return `
<div style="background:#f6f1e9;padding:32px 16px;color:#14110f;font-family:Georgia,'Times New Roman',serif">
  <div style="max-width:600px;margin:0 auto">
    <p style="margin:0 0 8px;font-family:Arial,sans-serif;font-size:12px;letter-spacing:.16em;text-transform:uppercase;color:#6b645b">${esc(newsletterConfig.name)}</p>
    <h1 style="margin:0 0 20px;font-size:34px;line-height:1.1">${esc(title)}</h1>
    ${excerpt ? `<p style="margin:0 0 24px;font-size:19px;line-height:1.5;color:#6b645b">${inline(excerpt)}</p>` : ""}
    ${coverUrl ? `<img src="${esc(coverUrl)}" alt="" width="600" style="width:100%;height:auto;border-radius:12px;margin:0 0 28px">` : ""}
    ${blocks(body)}
    ${issueUrl ? `<p style="margin:28px 0 0"><a href="${esc(issueUrl)}" style="display:inline-block;background:#14110f;color:#f6f1e9;padding:12px 24px;border-radius:999px;text-decoration:none;font-family:Arial,sans-serif;font-size:14px">Read on the website</a></p>` : ""}
    <hr style="border:0;border-top:1px solid #d9d0c2;margin:36px 0 18px">
    <p style="margin:0;font-family:Arial,sans-serif;font-size:12px;line-height:1.6;color:#6b645b">You're receiving this because you subscribed to ${esc(newsletterConfig.name)}. <a href="{{UNSUBSCRIBE_URL}}" style="color:#6b645b">Unsubscribe</a></p>
  </div>
</div>`.trim();
}
