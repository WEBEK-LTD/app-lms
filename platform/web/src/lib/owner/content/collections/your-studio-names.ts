import type { ItemSource, StudioNode } from "../../../pages/types";
import type { ElementPreset } from "../../../studio/elements";
import { nodeNameIn } from "../../../studio/layer-names";
import type { Content } from "../types";

/** 326 A Studio page's elements in words, as the editor's layers name them. */

/** The kind of an element: "Text", "Products"; a premium look of one has its own name. */
export function kindName(c: Content, type: StudioNode["type"], source?: ItemSource | null, preset?: ElementPreset): string {
  if (preset) return c.tk(`studio.el_${preset}`);
  return c.tk(type === "items" && source ? `studio.el_items_${source}` : `studio.el_${type}`);
}

const short = (text: string, max = 60) => {
  const line = text.replace(/\s+/g, " ").trim();
  return line.length > max ? `${line.slice(0, max - 1)}…` : line;
};

/** Its own name, else its kind with the words it shows. */
export function elementName(c: Content, node: StudioNode): string {
  if (node.name) return nodeNameIn(c.lang, node, c.app.appName ?? "");
  const kind = kindName(c, node.type, node.source);
  const words = node.title ?? ((node.type === "button" || node.type === "text") && node.text ? node.text : null);
  return words?.trim() ? `${kind} «${short(words, 32)}»` : kind;
}

/** Every word an element and what it holds show, in the page's order, in the main language and the others. */
export function wordsOf(node: StudioNode, all = false): string[] {
  const own = [node.title, node.text, node.code, node.form?.submit_label, ...(node.form?.fields ?? []).map((f) => f.label), ...(node.entries ?? []).flatMap((e) => [e.title, e.subtitle, e.text, e.label]), ...(node.slides ?? []).flatMap((s) => [s.heading, s.subheading]), ...(node.images ?? []).map((i) => i.caption), ...(node.quiz?.questions ?? []).map((q) => q.title)];
  const others = all ? [...Object.values(node.translations ?? {}), ...(node.entries ?? []).flatMap((e) => Object.values(e.translations ?? {}))].flatMap((t) => Object.values(t)) : [];
  return [...own, ...others, ...(node.children ?? []).flatMap((c) => wordsOf(c, all)), ...(node.card ? wordsOf(node.card, all) : [])].filter((w): w is string => typeof w === "string" && Boolean(w.trim()));
}

/** What an element says, short: how a person knows it in a list. */
export const summaryOf = (node: StudioNode): string => short([...new Set(wordsOf(node).map((w) => short(w, 40)))].slice(0, 4).join(" · "), 120);

/** The first picture an element shows. */
export function pictureOf(node: StudioNode): string | null {
  const own = node.image_url ?? node.image_background_url ?? node.slides?.find((s) => s.image_url)?.image_url ?? node.images?.[0]?.image_url ?? node.entries?.find((e) => e.image_url)?.image_url ?? node.profile?.cover_url;
  if (own) return own;
  for (const child of node.children ?? []) {
    const found = pictureOf(child);
    if (found) return found;
  }
  return null;
}

export function countOf(node: StudioNode): number {
  return (node.children ?? []).reduce((n, child) => n + 1 + countOf(child), 0);
}
