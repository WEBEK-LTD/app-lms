import type { StudioNode, Translations } from "@/lib/pages/types";
import { APP_WORDS, appWord, type AppWord } from "./app-words";

/**
 * 248 A Text element added to the page: its first words in the project's
 * languages and a colour that reads where it lands. Dropped on the hero's
 * photo it was "Your text here" in the page's dark ink on the dark picture,
 * and in English in the Arabic and Turkish previews.
 */

/**
 * The word in the project's other languages, as a template writes them
 * (lib/pages/template-translations.ts keeps them while the text is still the
 * word and lets them go once the owner changes it). Only the languages Studio
 * has words in; none for a project in one language.
 */
export function wordTranslations(word: AppWord, main: string, languages: readonly string[], app: string): Translations | undefined {
  const out: Translations = {};
  for (const lang of languages) {
    if (lang === main || !(lang in APP_WORDS)) continue;
    out[lang] = { text: appWord(lang, word, app) };
  }
  return Object.keys(out).length ? out : undefined;
}

/** The elements from the page's body down to `id`, the body first; empty when it isn't on the page. */
function pathTo(root: StudioNode, id: string): StudioNode[] {
  if (root.id === id) return [root];
  for (const child of root.children ?? []) {
    const path = pathTo(child, id);
    if (path.length) return [root, ...path];
  }
  return [];
}

/** The first text with its own colour inside `node`, nearest first, on `node`'s own background (not inside a card with its own). */
function colouredText(node: StudioNode): StudioNode | null {
  const queue = [...(node.children ?? [])];
  while (queue.length) {
    const n = queue.shift()!;
    if (n.type === "text" && n.color) return n;
    if (n.background || n.image_background_url) continue;
    queue.push(...(n.children ?? []));
  }
  return null;
}

/**
 * The colour of a text added inside `parentId`: the colour of the texts
 * already around it (the nearest container up from where it lands that has
 * one), white over a container's photo with none, else none (the page's ink,
 * right on the page itself).
 */
export function textColourFor(body: StudioNode, parentId: string): Pick<StudioNode, "color" | "dark_color"> | null {
  const path = pathTo(body, parentId);
  for (let i = path.length - 1; i >= 1; i -= 1) {
    const node = path[i]!;
    const text = colouredText(node);
    if (text) return { color: text.color, ...(text.dark_color ? { dark_color: text.dark_color } : {}) };
    if (node.image_background_url) return { color: "#FFFFFF" };
    // A container with its own colour: white on a dark one; either way the containers further up are behind it.
    if (node.background) return isDark(node.background) ? { color: "#FFFFFF" } : null;
  }
  return null;
}

/** Whether a #rgb or #rrggbb colour is dark (a colour written otherwise counts as light). */
function isDark(colour: string): boolean {
  const hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(colour.trim())?.[1];
  if (!hex) return false;
  const full = hex.length === 3 ? [...hex].map((c) => c + c).join("") : hex;
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16) / 255);
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b! < 0.5;
}
