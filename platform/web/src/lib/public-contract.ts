import { isMap, isPair, isScalar, parseDocument, visit, type Pair, type Scalar } from "yaml";
import { forDevelopers } from "./api-reference";

/**
 * 293.9 The contract developers download (public/developers/openapi.yaml),
 * made from docs/api/openapi.yaml: the same file, whose descriptions name no
 * phase of the team's plan and no file only the team has. Those notes stay in
 * docs/api/openapi.yaml, where they're useful. Only the texts change, in
 * their places: every path, field, value and example is as it was.
 *
 * Nothing in the app runs this (yaml is a development package): the copy is
 * written with the API reference, `UPDATE_API_REFERENCE=1 npx vitest run
 * tests/unit/api-reference.test.ts`, whose tests keep it up to date.
 */

/** The fields whose value is a text for people. */
const TEXTS = new Set(["description", "summary"]);
/** The fields whose value is data: an example's own "description" isn't ours to change. */
const DATA = new Set(["example", "examples", "default", "enum", "const"]);

/** Whether a pair is one of a schema's fields: one may be called "default" or "description". */
function isField(path: readonly unknown[]): boolean {
  const owner = path.at(-2);
  return isPair(owner) && isScalar(owner.key) && owner.key.value === "properties";
}

export function publicContract(source: string): string {
  const edits: { from: number; to: number; text: string }[] = [];
  const blocks: [number, number][] = [];
  visit(parseDocument(source), {
    Scalar(_, node) {
      if (node.range && (node.type === "BLOCK_LITERAL" || node.type === "BLOCK_FOLDED")) blocks.push([node.range[0], node.range[2]]);
    },
    Pair(_, pair, path) {
      const name = isScalar(pair.key) ? String(pair.key.value) : "";
      if (isField(path)) return;
      if (DATA.has(name)) return visit.SKIP;
      if (!TEXTS.has(name) || !isScalar(pair.value) || typeof pair.value.value !== "string") return;
      const [from, to] = pair.value.range!;
      const raw = source.slice(from, to);
      const text = textFor(raw, pair.value);
      if (text === null) edits.push(withoutLine(source, pair as Pair<Scalar, Scalar>, path));
      else if (text !== raw) edits.push({ from, to, text });
    },
  });
  // The sections' titles ("# 113.9 Universities").
  for (const title of source.matchAll(/^[ \t]*# (\d{2,3}(?:\.\d{1,2})? )(?=[A-Z])/gm)) {
    const to = title.index + title[0].length;
    if (!blocks.some(([a, b]) => a <= title.index && title.index < b)) edits.push({ from: to - title[1]!.length, to, text: "" });
  }
  let copy = source;
  for (const { from, to, text } of edits.sort((a, b) => b.from - a.from)) copy = copy.slice(0, from) + text + copy.slice(to);
  return copy;
}

/** A text as the file writes it, for developers; null when nothing is left of it. */
function textFor(raw: string, { type }: Scalar): string | null {
  // "|" or ">" and the indentation, a quote, or nothing.
  const open = type === "BLOCK_LITERAL" || type === "BLOCK_FOLDED" ? /^[|>][^\n]*\n\s*/.exec(raw)![0] : type === "QUOTE_DOUBLE" || type === "QUOTE_SINGLE" ? raw[0]! : "";
  const close = type === "QUOTE_DOUBLE" || type === "QUOTE_SINGLE" ? raw[0]! : "";
  const inside = raw.slice(open.length, raw.length - close.length);
  const text = forDevelopers(inside);
  if (!text.trim()) return null;
  // Without its number a plain text may start with a sign that means something to YAML ("131 `gift`: …").
  if (type === "PLAIN" && text !== inside && /^[-?:,[\]{}#&*!|>'"%@`]/.test(text)) return `"${text.replace(/[\\"]/g, "\\$&")}"`;
  return `${open}${text}${close}`;
}

/** A field left without its text goes, with its line. */
function withoutLine(source: string, pair: Pair<Scalar, Scalar>, path: readonly unknown[]): { from: number; to: number; text: string } {
  const key = pair.key.range![0];
  const from = source.lastIndexOf("\n", key) + 1;
  const to = source.indexOf("\n", pair.value!.range![1]) + 1;
  const map = path.at(-1);
  if (source.slice(from, key).trim() || !to || !isMap(map) || map.items.length < 2) throw new Error(`Nothing is left of the text at line ${source.slice(0, key).split("\n").length} of the contract: write what it is.`);
  return { from, to, text: "" };
}
