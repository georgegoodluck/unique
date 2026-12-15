/**
 * Tiny, safe format for issue bodies (no raw HTML is ever rendered):
 *   blank line   -> new paragraph
 *   "## text"    -> heading
 *   "> text"     -> pull quote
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
              {block.slice(3)}
            </h2>
          );
        }
        if (block.startsWith("> ")) {
          return (
            <blockquote
              key={i}
              className="border-l-2 border-signal py-1 pl-6 font-display text-2xl leading-snug"
            >
              {block.slice(2)}
            </blockquote>
          );
        }
        return (
          <p key={i} className="whitespace-pre-line">
            {block}
          </p>
        );
      })}
    </div>
  );
}
