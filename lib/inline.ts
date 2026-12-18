export type Inline =
  | { kind: "text"; text: string }
  | { kind: "link"; text: string; href: string }
  | { kind: "bold"; text: string };

// [label](https://…) or [label](mailto:…), and **bold**
const PATTERN =
  /\[([^\]]+)\]\((https?:\/\/[^\s)]+|mailto:[^\s)]+)\)|\*\*([^*]+)\*\*/g;

export function parseInline(input: string): Inline[] {
  const out: Inline[] = [];
  let last = 0;

  for (const match of input.matchAll(PATTERN)) {
    const index = match.index ?? 0;
    if (index > last) out.push({ kind: "text", text: input.slice(last, index) });

    if (match[1]) out.push({ kind: "link", text: match[1], href: match[2] });
    else out.push({ kind: "bold", text: match[3] });

    last = index + match[0].length;
  }

  if (last < input.length) out.push({ kind: "text", text: input.slice(last) });
  return out;
}
