import { readFileSync } from "node:fs";

/** The icons the phone has for the site's names (business/lib/features/content/content_icons.dart). */
const known = new Set([...readFileSync("../../business/lib/features/content/content_icons.dart", "utf8").matchAll(/^ {2}'([\w-]+)': Symbols/gm)].map((m) => m[1]!));
export const knowsContentIcon = (name: string) => known.has(name);
