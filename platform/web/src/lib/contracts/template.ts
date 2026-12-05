import { CONTRACT_FIELDS, type ContractFields, type ContractParties } from "./types";

/**
 * 252 A template's words: lines that are "## A heading", "- A point" or a
 * paragraph, with {{placeholders}}. Filling a template puts each field's
 * value in place; a value of several lines gives a line each (a point stays
 * a point), and a line left with nothing but its placeholder goes.
 */

/** The placeholders a template may use besides the fields. */
export const CONTRACT_PLACEHOLDERS = [...CONTRACT_FIELDS, "client_email", "yallapp_name", "contract_number"] as const;
export type ContractPlaceholder = (typeof CONTRACT_PLACEHOLDERS)[number];

const PLACEHOLDER = /\{\{\s*([a-z_]+)\s*\}\}/g;

/** Placeholders in a template that aren't known (a typo): the admin refuses to save it. */
export function unknownPlaceholders(text: string): string[] {
  const known = new Set<string>(CONTRACT_PLACEHOLDERS);
  return [...new Set([...text.matchAll(PLACEHOLDER)].map((m) => m[1]!).filter((name) => !known.has(name)))];
}

export function placeholderValues(fields: ContractFields, parties: ContractParties, number: string): Record<ContractPlaceholder, string> {
  return { ...fields, client_email: parties.client.email, yallapp_name: parties.yallapp.name, contract_number: number };
}

/** The template's words with the values in place (see above). */
export function fillContract(text: string, values: Record<string, string>): string {
  const out: string[] = [];
  for (const line of text.replace(/\r\n?/g, "\n").split("\n")) {
    const names = [...line.matchAll(PLACEHOLDER)].map((m) => m[1]!);
    if (!names.length) {
      out.push(line);
      continue;
    }
    const marker = /^(- |## )/.exec(line)?.[1] ?? "";
    // A line that is nothing but its placeholder (and its marker) goes when the value is empty.
    const bare = line.replace(PLACEHOLDER, "").replace(/^(- |## )/, "").trim() === "";
    const filled = line.replace(PLACEHOLDER, (_, name: string) => (values[name] ?? "").trim());
    if (bare && filled.replace(/^(- |## )/, "").trim() === "") continue;
    const [first, ...rest] = filled.split("\n");
    out.push(first!);
    for (const more of rest) if (more.trim()) out.push(`${marker === "## " ? "" : marker}${more.trim().replace(/^- /, "")}`);
  }
  return out.join("\n").replace(/\n{3,}/g, "\n\n").trim();
}

export type ContractBlock = { kind: "heading"; text: string } | { kind: "point"; text: string } | { kind: "paragraph"; text: string };

/** The filled words as headings, points and paragraphs (for the page and the PDF). */
export function contractBlocks(body: string): ContractBlock[] {
  const blocks: ContractBlock[] = [];
  for (const raw of body.split("\n")) {
    const line = raw.trim();
    if (!line) continue;
    if (line.startsWith("## ")) blocks.push({ kind: "heading", text: line.slice(3).trim() });
    else if (line.startsWith("- ")) blocks.push({ kind: "point", text: line.slice(2).trim() });
    else blocks.push({ kind: "paragraph", text: line });
  }
  return blocks;
}
