import { parseInline } from "@/lib/inline";

function Inline({ text }: { text: string }) {
  return (
    <>
      {parseInline(text).map((part, i) => {
        if (part.kind === "link") {
          return (
            <a
              key={i}
              href={part.href}
              target={part.href.startsWith("mailto:") ? undefined : "_blank"}
              rel="noopener noreferrer"
              className="underline decoration-signal underline-offset-4 transition-colors hover:text-signal"
            >
              {part.text}
            </a>
          );
        }
        if (part.kind === "bold") return <strong key={i}>{part.text}</strong>;
        return <span key={i}>{part.text}</span>;
      })}
    </>
  );
}

/**
 * Small, safe format (raw HTML is never rendered):
 *   blank line  -> new paragraph
 *   "## text"   -> heading
 *   "> text"    -> pull quote
 *   **bold**, [link text](https://…)
 */
export default function Prose({ text }: { text: string }) {
  const blocks = text
    .split(/\n{2,}/)
    .map((b) => b.trim())
    .filter(Boolean);

  return (
    <div className="space-y-6 text-lg leading-relaxed">
      {blocks.map((block, i) => {
        if (block.startsWith("## ")) {
          return (
            <h2 key={i} className="pt-6 text-3xl">
              <Inline text={block.slice(3)} />
            </h2>
          );
        }
        if (block.startsWith("> ")) {
          return (
            <blockquote
              key={i}
              className="border-l-2 border-signal py-1 pl-6 font-display text-2xl leading-snug"
            >
              <Inline text={block.slice(2)} />
            </blockquote>
          );
        }
        return (
          <p key={i} className="whitespace-pre-line">
            <Inline text={block} />
          </p>
        );
      })}
    </div>
  );
}
