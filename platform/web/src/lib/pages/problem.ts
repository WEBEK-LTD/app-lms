import type { DashT } from "@/i18n/dashboard";

/**
 * 56 A problem the layout's check found ("Page "Home", block 2 (Banner): The
 * heading can have at most 200 characters."): where it is and what it is.
 * The checker's own words have colons too, so the part after each is tried.
 */
export function splitProblem(text: string, known: (english: string) => string = (english) => english): { where: string; what: string } {
  let first: { where: string; what: string } | null = null;
  for (let at = text.indexOf(": "); at >= 0; at = text.indexOf(": ", at + 2)) {
    const part = { where: text.slice(0, at), what: text.slice(at + 2) };
    // A page's title may hold a colon: its closing quote comes after it.
    if ((part.where.split('"').length - 1) % 2) continue;
    first ??= part;
    if (known(part.what) !== part.what) return part;
  }
  return first ?? { where: "", what: text };
}

/** The same, each part in the dashboard's language when the words are known. */
export function layoutProblem(text: string, t: DashT, known: (english: string) => string): string {
  if (known(text) !== text) return known(text);
  const { where, what } = splitProblem(text, known);
  if (!where) return text;
  const place = where
    .replace(/Page "(.*?)"/g, (_, name: string) => t("pages.wherePage", { name }))
    .replace(/Page (\d+)/g, (_, n: string) => t("pages.wherePageN", { n }))
    .replace(/block (\d+)/g, (_, n: string) => t("pages.whereBlock", { n }))
    .replace(/Tab (\d+)/g, (_, n: string) => t("pages.whereTab", { n }))
    .replace(/Menu entry (\d+)/g, (_, n: string) => t("pages.menuN", { n }))
    .replace(/\(([^)]+)\)/g, (_, name: string) => `(${known(name)})`)
    .replace(/^(Look|Languages|Tabs|Side menu|Figma look)$/, (name) => known(name));
  return `${place}: ${known(what)}`;
}
