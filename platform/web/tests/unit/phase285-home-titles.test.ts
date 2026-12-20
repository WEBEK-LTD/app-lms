import { describe, expect, it } from "vitest";
import { LANGS } from "@/i18n/config";
import { messagesFor } from "@/i18n";
import { DEFAULT_TITLE } from "@/lib/seo";
import { TITLE_MAX, textLength } from "@/lib/seo-bot/text";

describe("285 the home page's title fits in search results", () => {
  it("is at most 60 characters in every language", () => {
    expect(textLength(DEFAULT_TITLE)).toBeLessThanOrEqual(TITLE_MAX);
    for (const lang of LANGS) expect(textLength(messagesFor(lang).meta.defaultTitle), lang).toBeLessThanOrEqual(TITLE_MAX);
    expect(messagesFor("en").meta.defaultTitle).toBe(DEFAULT_TITLE);
  });
});
