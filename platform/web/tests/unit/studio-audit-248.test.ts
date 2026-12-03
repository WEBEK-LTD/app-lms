import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { designMeta } from "@/app/studio/editor/designs-gallery";
import { ar, en, tr } from "@/i18n/dashboard/studio";
import type { StudioNode } from "@/lib/pages/types";
import { translationState } from "@/lib/pages/template-translations";
import { textColourFor, wordTranslations } from "@/lib/studio/new-text";
import { FIT_MIN, fitZoom, ZOOM_STEPS, zoomOf } from "@/lib/studio/zoom";

// 248 The Studio audit's mediums: the zoom that fits the phone (#22), a new Text's words and colour (#23),
// the chosen design's line (#15) and the editor's new words in the three languages (#8, #22, #24).

const ROOT = path.resolve(__dirname, "../..");
const PHONE = { width: 360, height: 760 };

describe("248 #22 the zoom that fits the phone in the window", () => {
  it("is 100 when the phone fits, else as much as fits, rounded down", () => {
    expect(fitZoom(PHONE, { width: 900, height: 900 })).toBe(100);
    // 1280×720: about 500 pixels of board under the tools.
    expect(fitZoom(PHONE, { width: 680, height: 494 })).toBe(65);
    // 1440×900.
    expect(fitZoom(PHONE, { width: 860, height: 674 })).toBe(88);
    // The width can be what limits it (a tablet on a narrow board).
    expect(fitZoom({ width: 620, height: 860 }, { width: 310, height: 2000 })).toBe(50);
  });

  it("never goes under its least, and is 100 when nothing is measured yet", () => {
    expect(fitZoom(PHONE, { width: 100, height: 100 })).toBe(FIT_MIN);
    expect(fitZoom(PHONE, { width: 0, height: 0 })).toBe(100);
  });

  it("keeps 50, 75, 100 and 125, with fit beside them", () => {
    expect(ZOOM_STEPS).toEqual([50, 75, 100, 125]);
    expect(zoomOf("fit", 65)).toBe(65);
    expect(zoomOf(125, 65)).toBe(125);
  });
});

describe("248 #23 a new Text in the project's languages, in the colour of the texts where it lands", () => {
  it("writes the word in the project's other languages, for those Studio has words in", () => {
    expect(wordTranslations("newText", "en", ["en", "ar", "tr"], "Ufuq")).toEqual({ ar: { text: "اكتب نصك" }, tr: { text: "Metniniz burada" } });
    expect(wordTranslations("newText", "ar", ["ar", "en"], "Ufuq")).toEqual({ en: { text: "Your text here" } });
    expect(wordTranslations("newText", "en", ["en"], "Ufuq")).toBeUndefined();
    expect(wordTranslations("newText", "en", ["en", "fr"], "Ufuq")).toBeUndefined();
  });

  it("keeps the translations while the text is the word, and lets them go once the owner writes their own", () => {
    const translations = wordTranslations("newText", "en", ["en", "ar"], "Ufuq");
    const node = (text: string): StudioNode => ({ id: "t", type: "text", text, translations });
    expect(translationState(node("Your text here"), "text", "ar")).toBe("template");
    expect(translationState(node("Welcome to Ufuq"), "text", "ar")).toBe("stale");
  });

  const page: StudioNode = {
    id: "body",
    type: "column",
    children: [
      {
        id: "hero",
        type: "stack",
        children: [
          { id: "photo", type: "image", image_url: "/hero.jpg" },
          { id: "hero-texts", type: "column", children: [{ id: "title", type: "text", text: "Learn from the best", color: "#FFFFFF", dark_color: "#F4EFE6" }] },
        ],
      },
      { id: "cover", type: "column", image_background_url: "/cover.jpg", children: [{ id: "cover-inner", type: "column", children: [] }] },
      { id: "dark-card", type: "column", background: "#14121F", children: [] },
      { id: "light-card", type: "column", background: "#FFFFFF", children: [] },
      { id: "plain", type: "column", children: [{ id: "card", type: "column", background: "#000000", children: [{ id: "on-card", type: "text", text: "On the card", color: "#FFFFFF" }] }] },
    ],
  };

  it("takes the colour of the texts around it (the hero's white title over its photo)", () => {
    expect(textColourFor(page, "hero-texts")).toEqual({ color: "#FFFFFF", dark_color: "#F4EFE6" });
    expect(textColourFor(page, "hero")).toEqual({ color: "#FFFFFF", dark_color: "#F4EFE6" });
  });

  it("is white over a photo or a dark colour with no texts yet, the page's ink elsewhere", () => {
    expect(textColourFor(page, "cover-inner")).toEqual({ color: "#FFFFFF" });
    expect(textColourFor(page, "dark-card")).toEqual({ color: "#FFFFFF" });
    expect(textColourFor(page, "light-card")).toBeNull();
    expect(textColourFor(page, "body")).toBeNull();
    // Not the colour of a text inside a card of its own beside it.
    expect(textColourFor(page, "plain")).toBeNull();
  });
});

describe("248 #15 the chosen design's line names its parts", () => {
  const t = (key: "studio.designsMeta" | "studio.designsPages", vars: { count: number; font?: string }) =>
    (key === "studio.designsMeta" ? en.designsMeta : en.designsPages).replace("{count}", String(vars.count)).replace("{font}", vars.font ?? "");

  it("says the pages and the font, never a header type's number nor a dash", () => {
    expect(designMeta(t, { pages: [{}, {}, {}, {}] as never, look: { font: "Cairo" } as never })).toBe("4 pages · Font: Cairo");
    expect(designMeta(t, { pages: new Array(13).fill({}) as never, look: undefined })).toBe("13 pages");
    for (const lang of [en, ar, tr]) {
      expect(lang.designsMeta).not.toContain("{header}");
      expect(lang.designsMeta).toContain("{font}");
    }
  });
});

describe("248 the editor's new words, in English, Arabic and Turkish", () => {
  it("has each of them in the three languages", () => {
    for (const key of ["sectionsTab", "zoomFit", "emptyPageTitle", "emptyPageHint"] as const) {
      for (const lang of [en, ar, tr]) expect(lang[key].trim().length).toBeGreaterThan(0);
      expect(ar[key]).not.toBe(en[key]);
      expect(tr[key]).not.toBe(en[key]);
    }
  });

  it("the tab's short word is shorter than its name read out", () => {
    for (const lang of [en, ar, tr]) expect(lang.sectionsTab.length).toBeLessThan(lang.sections.length);
  });

  it("a layer's name in Latin letters is cut at its own end in Arabic (#30)", () => {
    expect(readFileSync(path.join(ROOT, "src/app/studio/editor/left-panel.tsx"), "utf8")).toMatch(/<span dir="auto" className="truncate"/);
  });
});
