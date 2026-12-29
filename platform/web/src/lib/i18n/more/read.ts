import { readFileSync } from "node:fs";
import path from "node:path";
import type { MoreLang } from "./languages";

/**
 * 307 One of the dictionaries beside this file (words, app or demo), read
 * from disk the first time it is asked for. They are files and not modules
 * because the build copies a module into every part that uses it: 28 MB of
 * the server function for these, which holds at most 250, and as much code
 * to read before a page's first answer. next.config.ts keeps them in the
 * function (outputFileTracingIncludes), as it does the PDFs' fonts.
 */
export function readMore<T>(kind: "words" | "app" | "demo", lang: MoreLang): T {
  return JSON.parse(readFileSync(path.join(/* turbopackIgnore: true */ process.cwd(), "src/lib/i18n/more", kind, `${lang}.json`), "utf8")) as T;
}
