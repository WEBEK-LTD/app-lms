// 307 Writes the version of each language's words (src/lib/i18n/more/words)
// in src/lib/i18n/more/versions.json: a fingerprint of the file, so apps fetch
// the new texts without the server reading every language to know that one
// changed. Run it after editing a word there: node scripts/more-version.mjs
// (tests/unit/languages-more.test.ts fails until it is). The versions are in
// what the hosted API answers, so the Flutter tests' copies of its answers
// change too: write them again from platform/web with
//   PHASE157_FIXTURE=1 YALLAPP_WRITE_STUDIO_PUBLISH=1 YALLAPP_WRITE_MAARAD_SHOTS=1 \
//   npx vitest run phase157-app-categories phase156-studio-publish phase289-maarad
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const MORE = join(dirname(fileURLToPath(import.meta.url)), "../src/lib/i18n/more");
const LANGS = ["de", "es", "hi", "ur", "ru", "uk", "zh", "ko", "ja"];

/** The versions as they should be. */
export const versions = () => Object.fromEntries(LANGS.map((lang) => [lang, createHash("sha256").update(readFileSync(join(MORE, `words/${lang}.json`))).digest("hex").slice(0, 8)]));

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) writeFileSync(join(MORE, "versions.json"), `${JSON.stringify(versions(), null, 1)}\n`);
