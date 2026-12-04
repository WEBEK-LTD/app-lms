import { describe, expect, it } from "vitest";
import { getDashT } from "@/i18n/dashboard";
import { formatList } from "@/i18n/format";
import { ar as pagesAr, en as pagesEn, tr as pagesTr } from "@/i18n/dashboard/pages";
import { ar, en, tr } from "@/i18n/dashboard/studio";
import { iconLabel, LABELLED_ICONS } from "@/lib/pages/icon-labels";
import { PAGE_ICONS } from "@/lib/pages/icons";
import { STUDIO_HEADER_TYPES, type StudioNode } from "@/lib/pages/types";
import { APP_WORDS } from "@/lib/studio/app-words";
import { designContext } from "@/lib/studio/design-language";
import { ELEMENTS, offeredToShop } from "@/lib/studio/elements";
import { carriesName, nameIn, parentName } from "@/lib/studio/layer-names";
import { PREMIUM_MAPS } from "@/lib/studio/premium-maps";
import type { SectionContext } from "@/lib/studio/sections";
import { ICON_NAMES } from "@/components/icon-names";

// 249 The Studio audit's lows: the designs' thumbnails in the app's language (#20), the inspector's "In:" (#26),
// icons by what they show (#27, #X2), Studio's names in the dashboard's language (#31), the header's layer (#X1),
// the ride maps and shade swatches where they belong (#37), and the Arabic and Turkish words (#12, #21, #28, #29).

const LATIN = /[A-Za-z]/;
const ARABIC = /[؀-ۿ]/;

describe("249 #20 the whole designs in the app's main language", () => {
  const ctx = { brand: "#000000", source: null, w: () => "", lang: "tr", app: "Nour" } as unknown as SectionContext;

  it("writes the design's words in the main language, not the dashboard's", () => {
    const made = designContext(ctx, "en", "Nour");
    expect(made.lang).toBe("en");
    expect(made.w("acStreakAndLive")).toBe(APP_WORDS.en.acStreakAndLive);
    const arabic = designContext(ctx, "ar", "Nour");
    expect(arabic.lang).toBe("ar");
    expect(arabic.w("acStreakAndLive")).toBe(APP_WORDS.ar.acStreakAndLive);
  });

  it("uses English for a main language Studio has no words in, and keeps the rest of the context", () => {
    const made = designContext(ctx, "fr", "Nour");
    expect(made.lang).toBe("en");
    expect(made.brand).toBe("#000000");
    expect(made.app).toBe("Nour");
  });
});

describe("249 #26 the inspector's In: names the parent, not the words its child shows", () => {
  const heading: StudioNode = { id: "h", type: "text", text: "Learn from the best, at your own pace", translations: { ar: { text: "اتعلم من الأحسن" } } };
  const hero: StudioNode = { id: "p", type: "column", name: "Learn from the best, at your own pace", children: [heading] };

  it("is the parent's kind when its name is the child's text, in any of its languages", () => {
    expect(carriesName(heading, "Learn from the best, at your own pace")).toBe(true);
    expect(carriesName(heading, "اتعلم من الأحسن")).toBe(true);
    expect(parentName(hero, heading, "Column", "en")).toBe("Column");
    expect(parentName({ ...hero, name: "اتعلم من الأحسن" }, heading, "Column", "en")).toBe("Column");
  });

  it("is the parent's own name otherwise, and its kind when it has none", () => {
    expect(parentName({ ...hero, name: "Top of the page" }, heading, "Column", "en")).toBe("Top of the page");
    expect(parentName({ ...hero, name: undefined }, heading, "Column", "en")).toBe("Column");
  });
});

describe("249 #31 the names Studio wrote, in the dashboard's language", () => {
  it("writes a design group's name and a page's in the dashboard's language", () => {
    expect(nameIn("ar", "Streak and live class")).toBe(APP_WORDS.ar.acStreakAndLive);
    expect(nameIn("tr", "The course they're taking")).toBe(APP_WORDS.tr.acContinue);
    expect(nameIn("en", APP_WORDS.ar.acStreakAndLive)).toBe(APP_WORDS.en.acStreakAndLive);
    const home = nameIn("ar", "Home");
    expect(home).not.toBe("Home");
    expect(home).toMatch(ARABIC);
  });

  it("keeps the owner's own names as written", () => {
    expect(nameIn("ar", "My summer page")).toBe("My summer page");
    expect(nameIn("tr", "عروض الصيف")).toBe("عروض الصيف");
  });
});

describe("249 #27 #X2 icons by what they show, lists in the dashboard's language", () => {
  it("names every icon offered for tabs and buttons in English, Arabic and Turkish, in each one's own script", () => {
    for (const icon of PAGE_ICONS) expect(LABELLED_ICONS, icon).toContain(icon);
    const names = (x: unknown) => Object.keys(x as object).sort();
    expect(names(pagesEn.iconName)).toEqual([...LABELLED_ICONS].sort());
    expect(names(pagesAr.iconName)).toEqual(names(pagesEn.iconName));
    expect(names(pagesTr.iconName)).toEqual(names(pagesEn.iconName));
    for (const icon of LABELLED_ICONS) {
      expect(ICON_NAMES, icon).toContain(icon);
      expect(pagesAr.iconName[icon], icon).not.toMatch(LATIN);
      expect(pagesTr.iconName[icon], icon).not.toMatch(ARABIC);
      expect(pagesEn.iconName[icon], icon).not.toBe(icon.replaceAll("_", " "));
    }
  });

  it("shows the label, not the Material Symbols name", () => {
    expect(iconLabel("arrow_forward", (key) => getDashT("en")(key))).toBe("Arrow forward");
    expect(iconLabel("arrow_forward", (key) => getDashT("ar")(key))).toBe(pagesAr.iconName.arrow_forward);
    expect(iconLabel("explore", (key) => getDashT("tr")(key))).toBe("Keşfet");
    // An icon without a label keeps its name, with spaces.
    expect(iconLabel("blur_on", (key) => getDashT("en")(key))).toBe("blur on");
  });

  it("joins the header's icons as the dashboard's language joins a list, never with another script's comma", () => {
    expect(formatList("en", [en.btn_search, en.btn_notifications])).toBe("search and notifications");
    const arabic = formatList("ar", [ar.btn_search, ar.btn_notifications]);
    expect(arabic).toContain(ar.btn_search);
    expect(arabic).not.toMatch(LATIN);
    expect(formatList("tr", [tr.btn_search, tr.btn_notifications])).not.toContain("،");
  });
});

describe("249 #X1 the header's layer by its style's name", () => {
  it("names each header style in the three languages, and never a type's number", () => {
    for (const lang of [en, ar, tr]) {
      expect(lang.layerHeader).toContain("{style}");
      expect(lang.layerHeader).not.toContain("{n}");
      for (const type of STUDIO_HEADER_TYPES) expect(lang[`headerStyle_${type}`], type).toBeTruthy();
    }
    for (const type of STUDIO_HEADER_TYPES) expect(ar[`headerStyle_${type}`]).not.toMatch(LATIN);
    expect(getDashT("en")("studio.layerHeader", { style: en.headerStyle_transparent })).toBe("Header · Clear over the picture");
  });
});

describe("249 #37 ride maps and shade swatches only where they belong", () => {
  it("offers the ride maps to a delivery, rides or taxi project only", () => {
    for (const id of ["two_ink", "lens", "route"]) expect(PREMIUM_MAPS.find((m) => m.id === id)?.only, id).toBe("trips");
  });

  it("offers the shade swatches to a cosmetics shop and the general store only", () => {
    const swatches = ELEMENTS.find((e) => e.type === "swatches")!;
    expect(swatches.only).toBe("store");
    expect(offeredToShop(swatches, "cosmetics")).toBe(true);
    expect(offeredToShop(swatches, "any")).toBe(true);
    for (const shop of ["clothes", "kids_clothes", "furniture", "electronics"] as const) expect(offeredToShop(swatches, shop), shop).toBe(false);
    expect(offeredToShop(swatches, null)).toBe(false);
  });
});

describe("249 #12 #21 #28 #29 the editor's words", () => {
  it("links to Media from the empty pictures, in the three languages", () => {
    for (const lang of [en, ar, tr]) {
      expect(lang.picturesNone).not.toMatch(/Media|ميديا|Medya/);
      expect(lang.picturesUpload).toBeTruthy();
    }
  });

  it("writes the designs' note and Fill in Arabic and Turkish words", () => {
    expect(ar.designsNote).not.toMatch(LATIN);
    expect(ar.designsApplied).not.toMatch(LATIN);
    expect(ar.designsNote).toContain(ar.publish);
    expect(ar.designsNote).toContain(ar.undo);
    expect(tr.designsNote).toContain(tr.publish);
    expect(ar.fill).not.toMatch(LATIN);
    expect(tr.fill).not.toBe("Fill");
  });

  it("isolates every Latin key name in the Arabic keyboard help", () => {
    const outside = ar.keyboard.replace(/⁨[^⁩]*⁩/g, "");
    expect(outside).not.toMatch(LATIN);
    expect(outside).not.toContain("?");
    expect(ar.keyboard).toContain("⁨Ctrl+Z⁩");
  });
});
