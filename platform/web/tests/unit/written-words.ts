import { asKeys, mapTexts, WRITTEN } from "@/lib/i18n/every-lang";

/**
 * 307 Every English text the code writes to customers (`everyLang`), as the
 * dictionary's keys: "{0} is on its way". A function is asked with samples of
 * what it is given: each text, an empty one where it checks for that, each
 * value it compares with, and 1, 2 and 7 for a number.
 */

/** Arguments that are numbers, by their names. */
const NUMBER = /^(count|n|m|h|total|minutes|hours|buy|get|percent|quantity|left|stock|days|people|seats)$/;
type Text = (...args: unknown[]) => unknown;

interface Leaf {
  arg: number;
  field: string | null;
  samples: unknown[];
}

function leavesOf(source: string): { leaves: Leaf[]; args: number } {
  const text = source.replace(/\s+/g, " ");
  const whole = /^\(?\{([^}]*)\}/.exec(text)?.[1];
  if (whole) return { args: 1, leaves: whole.split(",").map((k) => ({ arg: 0, field: k.trim(), samples: [`Val${k.trim()}`] })) };
  const names = (/^\(?([^)=]*)\)? ?=>/.exec(text)?.[1] ?? "").split(",").map((p) => p.trim()).filter(Boolean);
  const body = text.slice(text.indexOf("=>") + 2);
  const samplesOf = (name: string, expression: string, id: string): unknown[] => {
    if (NUMBER.test(name)) return name === "percent" ? [50, 100] : [1, 2, 7];
    const e = expression.replace(/[.$]/g, "\\$&");
    const compared = [...body.matchAll(new RegExp(`(?<![\\w.])${e} ?={2,3} ?"([^"]*)"`, "g"))].map((m) => m[1]!);
    const checked = new RegExp(`(?<![\\w.])${e} \\?(?!\\?)|!${e}\\b|${e} (\\|\\||&&|\\?\\?)`).test(body);
    const beside = new RegExp(`(?<![\\w.])${e} ?={2,3} ?[a-z]|={2,3} ?${e}\\b`).test(body);
    return [`Val${id}`, ...(checked ? [""] : []), ...compared, ...(beside ? ["Same"] : [])];
  };
  const leaves = names.flatMap((name, arg): Leaf[] => {
    const fields = [...new Set([...body.matchAll(new RegExp(`(?<![\\w.$])${name.replace("$", "\\$")}\\.(\\w+)(?!\\w*\\()`, "g"))].map((m) => m[1]!))];
    if (!fields.length) return [{ arg, field: null, samples: samplesOf(name, name, `${name}${arg}`) }];
    return fields.map((field) => ({ arg, field, samples: samplesOf(field, `${name}.${field}`, `${field}${arg}`) }));
  });
  return { leaves, args: names.length };
}

function keysOf(value: unknown, out: Set<string>): void {
  const keep = (text: string) => {
    if (/\p{L}/u.test(text.replace(/\{\w+\}/g, "")) && !/Val|undefined|NaN|\[object/.test(text)) out.add(text);
    return text;
  };
  if (typeof value === "function") {
    const { leaves, args } = leavesOf(value.toString());
    let sets: unknown[][] = [[]];
    for (const leaf of leaves) sets = sets.flatMap((set) => leaf.samples.map((sample) => [...set, sample])).slice(0, 3000);
    for (const set of sets) {
      const given = Array.from({ length: args }, (_, arg) => {
        const mine = leaves.flatMap((leaf, i) => (leaf.arg === arg ? [[leaf.field, set[i]] as const] : []));
        return mine[0]?.[0] === null ? mine[0][1] : Object.fromEntries(mine.map(([field, sample]) => [field!, sample]));
      });
      mapTexts(asKeys(value as Text, given).keys, keep);
    }
  } else if (Array.isArray(value)) value.forEach((item) => keysOf(item, out));
  else if (value && typeof value === "object") Object.values(value).forEach((item) => keysOf(item, out));
  else if (typeof value === "string") keep(value);
}

const SOURCES = import.meta.glob("../../src/**/*.{ts,tsx}", { query: "?raw", import: "default", eager: true }) as Record<string, string>;

/** The keys of every set of words in the code, its files loaded first. */
export async function writtenKeys(): Promise<string[]> {
  for (const [file, source] of Object.entries(SOURCES)) if (/everyLang(In)?(<[^>]*>)?\(/.test(source) && !file.endsWith("every-lang.ts")) await import(/* @vite-ignore */ file);
  const out = new Set<string>();
  for (const words of WRITTEN) keysOf(words.en, out);
  return [...out];
}
