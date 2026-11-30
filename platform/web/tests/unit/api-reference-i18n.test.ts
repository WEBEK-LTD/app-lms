import { describe, expect, it } from "vitest";
import reference from "@/content/api-reference.json";
import ar from "@/content/api-reference.i18n/ar.json";
import tr from "@/content/api-reference.i18n/tr.json";
import { apiSourceHash, localizeApiReference, type ApiReference, type ApiTranslation } from "@/lib/api-reference";

/**
 * 231 The API reference on /developers reads fully in Arabic and Turkish.
 * Every group and endpoint of the contract has its translation, made from
 * the English it has now (`source`): a new endpoint, or a changed English
 * summary or description, fails here until it is translated
 * (src/content/api-reference.i18n/{ar,tr}.json, keyed by operationId).
 * The code in the English (`…`) stays as it is.
 */
const REFERENCE = reference as ApiReference;
const LANGS: [string, ApiTranslation][] = [
  ["ar", ar as ApiTranslation],
  ["tr", tr as ApiTranslation],
];
const endpoints = REFERENCE.tags.flatMap((t) => t.endpoints);
const codeOf = (text: string | null) => [...(text ?? "").matchAll(/`[^`]+`/g)].map((m) => m[0]);

describe.each(LANGS)("231 the API reference in %s", (lang, translation) => {
  it("has every endpoint, by its operationId, translated from its English as it is now", () => {
    const missing: string[] = [];
    const stale: string[] = [];
    for (const e of endpoints) {
      expect(e.id, `${e.method} ${e.path} has no operationId`).toBeTruthy();
      const t = translation.endpoints[e.id];
      if (!t || !t.summary.trim() || (e.description !== null) !== Boolean(t.description?.trim())) missing.push(e.id);
      else if (t.source !== apiSourceHash(e.summary, e.description)) stale.push(e.id);
    }
    expect(missing, `${lang}: endpoints without a translation (add them to src/content/api-reference.i18n/${lang}.json)`).toEqual([]);
    expect(stale, `${lang}: endpoints whose English changed since they were translated`).toEqual([]);
    expect(Object.keys(translation.endpoints).filter((id) => !endpoints.some((e) => e.id === id)), `${lang}: translations of endpoints that are gone`).toEqual([]);
  });

  it("has every group's name and description", () => {
    for (const tag of REFERENCE.tags) {
      const t = translation.tags[tag.name];
      expect(t?.name.trim(), `${lang}: group ${tag.name}`).toBeTruthy();
      expect(Boolean(t!.description.trim()), `${lang}: group ${tag.name}'s description`).toBe(Boolean(tag.description));
      expect(t!.source, `${lang}: group ${tag.name}'s English changed since it was translated`).toBe(apiSourceHash(tag.name, tag.description));
    }
    expect(Object.keys(translation.tags).filter((name) => !REFERENCE.tags.some((t) => t.name === name))).toEqual([]);
  });

  it("keeps the code as it is in English", () => {
    const changed = endpoints.filter((e) => {
      const t = translation.endpoints[e.id];
      return t && [...codeOf(e.summary), ...codeOf(e.description)].some((code) => !`${t.summary} ${t.description ?? ""}`.includes(code));
    });
    expect(changed.map((e) => e.id), `${lang}: code in backticks must stay as in English`).toEqual([]);
  });

  it("is what the page shows: every summary in the language, the paths as they are", () => {
    const shown = localizeApiReference(REFERENCE, translation);
    const all = shown.tags.flatMap((t) => t.endpoints);
    expect(all.map((e) => `${e.method} ${e.path}`)).toEqual(endpoints.map((e) => `${e.method} ${e.path}`));
    expect(all.filter((e, i) => e.summary === endpoints[i]!.summary && /[a-z]{4}/i.test(e.summary)).length).toBeLessThan(endpoints.length / 20);
  });
});
