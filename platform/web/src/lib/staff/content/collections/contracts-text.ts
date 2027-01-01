import { contractBlocks } from "../../../contracts/template";
import type { Section } from "../../../owner/content/types";

/** The words as the page shows them: each heading starts a part. */
export function contractSections(body: string): Section[] {
  const parts: Section[] = [];
  let open: { title: string | null; lines: string[] } = { title: null, lines: [] };
  const close = () => void ((open.title || open.lines.length) && parts.push({ title: open.title, text: open.lines.join("\n\n").replace(/\n\n(?=• )/g, "\n") }));
  for (const block of contractBlocks(body)) {
    if (block.kind === "heading") {
      close();
      open = { title: block.text, lines: [] };
    } else open.lines.push(block.kind === "point" ? `• ${block.text}` : block.text);
  }
  close();
  return parts;
}
