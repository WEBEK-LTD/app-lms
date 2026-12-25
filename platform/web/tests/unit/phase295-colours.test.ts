import { createElement, type ComponentProps } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { appPalette } from "@/components/studio/app-screens";
import { alpha, contrast } from "@/components/studio/inks";
import { COMMERCE_WORDS_EN, FlashSaleCanvas } from "@/components/studio/commerce";
import { PREMIUM_WORDS_EN, PremiumElement } from "@/components/studio/premium";
import { ProductPartCanvas } from "@/components/studio/product-page";
import { SpecWords } from "@/components/studio/spec-words";
import type { Pickable } from "@/lib/hosted/pages/pickable";
import { STUDIO_PRODUCT_LOOKS, STUDIO_PRODUCT_TYPES, type StudioNode } from "@/lib/pages/types";
import { choiceWordsIn } from "@/lib/demo/choice-words";
import { factWordsIn } from "@/lib/demo/fact-words";
import { measureIn } from "@/lib/demo/measures";
import { houseVersions } from "@/lib/studio-market/house";
import { allNodes } from "@/lib/studio/tree";

/**
 * 295.10 The parts of a product's page and a flash sale's cards are drawn
 * on Studio's canvas and in the market's phones in the app's own colours
 * (mobile/lib/modules/shared/pages/studio_product.dart `_Inks`,
 * studio_flash_sale.dart), so a choice made, a price and the quieter words
 * read by day and by night, over a page's own background too; and a
 * detail of two scripts reads in its right order.
 */

const sale = (was: string, now: string, percentOff: number) => ({ was, now, percentOff, endsAt: null, remaining: null, total: null });
const shop: Pickable = {
  items: {
    products: [
      { id: "1", title: "Silk midi dress", price: "SAR 890", sale: sale("SAR 1,100", "SAR 890", 19), specs: [{ label: "Fabric", value: "Silk" }, { label: "Charging", value: "65 W سلكي، 25 W لاسلكي" }] },
      { id: "2", title: "Leather mules", price: "SAR 420", sale: sale("SAR 600", "SAR 420", 30) },
    ],
  },
  categories: {},
} as unknown as Pickable;
const part = (node: Partial<StudioNode>, props: Partial<ComponentProps<typeof ProductPartCanvas>> = {}) =>
  renderToStaticMarkup(createElement(ProductPartCanvas, { node: { id: "n", ...node } as StudioNode, pickable: shop, dark: false, lang: "en", brand: "#1D2B4F", title: "", second: "", ...props }));
const flash = (accent: string, dark: boolean, pickable = shop, look: "banner" | "carousel" | "grid" = "carousel") =>
  renderToStaticMarkup(createElement(FlashSaleCanvas, { node: { id: "f", type: "flash_sale", flash_sale: { look, accent } } as StudioNode, title: "", pickable, dark, brand: "#1D2B4F", words: COMMERCE_WORDS_EN }));

describe("295.10 the app's palette on a look's own page colours", () => {
  it("mixes the cards, the lines and the quiet fills from them, as the app does", () => {
    const night = appPalette(true, "#1D2B4F", null, { dark_background: "#10171C", dark_surface: "#1A242B" });
    expect(night).toMatchObject({ background: "#10171C", surface: "#1A242B", text: "#F4EFE6" });
    expect(night.border).not.toBe(appPalette(true, "#1D2B4F", null).border);
    expect(contrast(night.text, night.muted)).toBeGreaterThan(9);
    // A page without a card colour of its own: the page's, a little lighter by night, white by day.
    expect(appPalette(true, "#1D2B4F", null, { dark_background: "#000000" }).surface).toBe("#0f0f0f");
    const day = appPalette(false, "#1D2B4F", null, { light_background: "#EFE7DA" });
    expect(day).toMatchObject({ background: "#EFE7DA", surface: "#FFFFFF", text: "#1D2B4F" });
    // A light main colour doesn't write the page's words.
    expect(appPalette(false, "#C98BB9", null, { light_background: "#EFE7DA" }).text).toBe("#0E0D24");
    // Without page colours, or with the other half's alone: the app's own.
    expect(appPalette(false, "#1D2B4F", null, { dark_background: "#10171C" })).toEqual(appPalette(false, "#1D2B4F", null));
  });
});

describe("295.10 a product's page", () => {
  it("shows the choice made in the element's accent, the night's by night, with words that read over it", () => {
    const node: Partial<StudioNode> = { type: "product_buy", product_part: { look: "cart", accent: "#121212", dark_accent: "#F3F0EA" } };
    expect(part(node)).toContain("background:#121212;color:#FFFFFF");
    expect(part(node, { dark: true })).toContain("background:#F3F0EA;color:#111111");
    // Without one: the main colour, light enough for the night.
    const night = appPalette(true, "#1D2B4F", null).primary;
    expect(part({ type: "product_buy" }, { dark: true })).toContain(`background:${night};`);
    expect(contrast(night, "#17162E")).toBeGreaterThanOrEqual(3);
  });

  it("writes every part in the colour a page gives it: its rows, its lines and its quieter words from that colour", () => {
    const color = "#F2F5FA";
    const specs = part({ type: "product_specs", product_part: { look: "table" } }, { color });
    expect(specs).toContain(`background:${alpha(color, 0.06)}`);
    expect(specs).toContain(`color:${alpha(color, 0.7)}`);
    expect(part({ type: "product_description" }, { color })).toContain(`color:${alpha(color, 0.82)}`);
    // The app's own by day and by night otherwise.
    expect(part({ type: "product_specs" })).toContain(`color:${appPalette(false, "#1D2B4F", null).textSecondary}`);
    expect(part({ type: "product_specs" }, { dark: true })).toContain(`color:${appPalette(true, "#1D2B4F", null).textSecondary}`);
  });

  it("puts the quantity's number on a box of the app's own, whatever is behind the element", () => {
    const pill = part({ type: "product_quantity", product_part: { look: "pill" } }, { color: "#F2F5FA" });
    const p = appPalette(false, "#1D2B4F", null);
    expect(pill).toContain(`background:${p.muted}`);
    expect(pill).toContain(`color:${p.text}">1</span>`);
    expect(contrast(p.text, p.muted)).toBeGreaterThan(12);
    // Alone, over the page: in the element's colour.
    expect(part({ type: "product_quantity", product_part: { look: "stepper" } }, { color: "#F2F5FA" })).toContain('color:#F2F5FA">1</span>');
  });

  it("draws no card of its own in the delivery's look `card`: the element's background is the card, as in the app", () => {
    const html = part({ type: "product_delivery", product_part: { look: "card" } });
    expect(html).toContain("Delivery");
    expect(html).not.toContain("border-radius:16px");
    expect(html).not.toContain("background:");
  });

  it("in every look, by day and by night, no words in their background's colour", () => {
    for (const type of STUDIO_PRODUCT_TYPES)
      for (const look of STUDIO_PRODUCT_LOOKS[type])
        for (const dark of [false, true]) {
          const html = part({ type, product_part: { look } }, { dark });
          for (const [, background, color] of html.matchAll(/background:(#[0-9a-f]{6});color:(#[0-9a-f]{6})/gi)) expect(contrast(background!, color!), `${type} ${look} ${dark}`).toBeGreaterThanOrEqual(2.6);
        }
  });

  it("our designs give every accent of a product part its night's", () => {
    const parts = houseVersions().flatMap((v) => v.file.pages.flatMap((p) => (p.studio ? allNodes(p.studio).filter((n) => n.product_part?.accent) : [])));
    expect(parts.length).toBeGreaterThan(40);
    expect(parts.filter((n) => !n.product_part!.dark_accent)).toEqual([]);
  });
});

describe("295.10 a detail of two scripts", () => {
  const drawn = (text: string) => renderToStaticMarkup(createElement(SpecWords, { text }));
  it("reads from the right when it has Arabic words, each value of the line whole", () => {
    expect(drawn("65 W سلكي، 25 W لاسلكي")).toContain('<bdi dir="rtl">65 W سلكي، 25 W لاسلكي</bdi>');
    expect(drawn("90 Wh · حتى 9 ساعات")).toMatch(/<bdi>90 Wh<\/bdi>.* · <bdi dir="rtl">حتى 9 ساعات<\/bdi>/);
    // An Arabic comma between Latin values isn't a word.
    expect(drawn("Veyra V9، 3 nm")).toContain("<bdi>Veyra V9، 3 nm</bdi>");
    expect(part({ type: "product_specs" }, { lang: "ar" })).toContain('<bdi dir="rtl">65 W سلكي، 25 W لاسلكي</bdi>');
  });

  it("a size or a weight alone is written in the language's own units and marks", () => {
    expect(measureIn("80 × 80 cm", "ar")).toBe("80 × 80 سم");
    expect(measureIn("15 g", "ar")).toBe("15 جم");
    expect(measureIn("24–70 mm", "ar")).toBe("24–70 مم");
    expect(measureIn("2.3 kg", "ar")).toBe("2.3 كجم");
    expect(measureIn("2.3 kg", "tr")).toBe("2,3 kg");
    expect(measureIn("5,000 mAh", "tr")).toBe("5.000 mAh");
    // A computer's units, a size of clothes and a sentence stay as they are.
    for (const text of ["16 GB", "165 Hz", "M", "30M", "Up to 12 cm tall"]) expect(measureIn(text, "ar"), text).toBeNull();
    expect(measureIn("80 × 80 cm", "tr")).toBeNull();
    expect(choiceWordsIn(["Size", "120 × 80 cm"], "ar")).toEqual({ Size: "المقاس", "120 × 80 cm": "120 × 80 سم" });
    expect(factWordsIn(["Weight", "15 g"], "ar")).toMatchObject({ "15 g": "15 جم" });
  });
});

describe("295.10 a flash sale's cards", () => {
  it("write the price in the sale's colour where it reads on the card, else lighter by night and darker by day", () => {
    const price = (html: string) => /font-weight:800;color:(#[0-9a-f]{6})">SAR 890/i.exec(html)![1]!;
    expect(price(flash("#B3124D", false))).toBe("#B3124D");
    const night = price(flash("#3D6000", true));
    expect(night).not.toBe("#3D6000");
    expect(contrast(night, appPalette(true, "#1D2B4F", null).surface)).toBeGreaterThanOrEqual(4.5);
    const day = price(flash("#B8FF3C", false));
    expect(contrast(day, "#FFFFFF")).toBeGreaterThanOrEqual(4.5);
  });

  it("slide in a row of the app's width, the price before the sale under the new one where both don't fit", () => {
    expect(flash("#B3124D", false)).toContain("width:168px");
    const banner = flash("#B3124D", false, shop, "banner");
    expect(banner).toContain("width:140px");
    expect(banner).toContain("flex-wrap:wrap");
    expect(flash("#B3124D", false, shop, "grid")).not.toContain("width:168px");
  });

  it("the only product on sale is one card, its photo beside its name and prices", () => {
    const one = { ...shop, items: { products: shop.items.products!.slice(0, 1) } } as Pickable;
    const html = flash("#B3124D", false, one);
    expect(html).toContain("width:116px;height:136px");
    expect(html).not.toContain("width:168px");
  });
});

describe("295.10 a premium element in its own colour (the app's: mobile/test/widget/phase295_premium_inks_test.dart)", () => {
  const drawn = (node: Partial<StudioNode>, color: string | null, dark = false) =>
    renderToStaticMarkup(
      createElement(PremiumElement, { node: { id: "n", ...node } as StudioNode, dark, brand: "#1D2B4F", accent: "#B3261E", lang: "en", defaultLang: "en", words: PREMIUM_WORDS_EN, color: color ?? undefined, editing: false } as unknown as ComponentProps<typeof PremiumElement>),
    );
  /** The colour the words are in: their own, else the nearest around them. */
  const inkOf = (html: string, words: string) => {
    const before = html.slice(0, html.indexOf(`>${words}<`));
    expect(before.length, words).toBeLessThan(html.length - 1);
    const open: string[] = [];
    for (const m of `${before}>`.matchAll(/<(\/?)([a-z]+)([^>]*)>/g)) {
      if (m[1]) open.pop();
      else if (m[2] !== "img") open.push(m[3]!);
    }
    return open.reverse().map((tag) => /(?:^|[";])color:([^;"]+)/.exec(tag)?.[1]).find(Boolean);
  };
  const steps: Partial<StudioNode> = {
    type: "timeline",
    timeline: { card: true },
    entries: [{ title: "Placed" }, { title: "On its way", text: "Karim is close", highlight: true, value: 40 }, { title: "At the door" }],
  } as Partial<StudioNode>;
  const cards: [Partial<StudioNode>, string, string | null][] = [
    [steps, "On its way", "Karim is close"],
    [{ type: "stats", stats: { style: "cards" }, entries: [{ value: 7, title: "On the road" }] } as Partial<StudioNode>, "7", "On the road"],
    [{ type: "bento", entries: [{ title: "Track it", text: "Minute by minute", size: "wide" }] } as Partial<StudioNode>, "Track it", "Minute by minute"],
    [{ type: "pricing", entries: [{ title: "Weekly boxes", text: "Pause any week" }] } as Partial<StudioNode>, "Weekly boxes", null],
    [{ type: "cta_bar", title: "SAR 240\nFor two", text: "Book" } as Partial<StudioNode>, "SAR 240", "For two"],
  ];
  const day = appPalette(false, "#1D2B4F", "#B3261E");

  it("white: on the page behind it in it, on the app's white cards in the app's", () => {
    expect(inkOf(drawn(steps, "#FFFFFF"), "Placed")).toBe("#FFFFFF");
    const plain = drawn({ type: "stats", entries: [{ value: 12, title: "Orders today" }] } as Partial<StudioNode>, "#FFFFFF");
    expect(inkOf(plain, "12")).toBe("#FFFFFF");
    expect(inkOf(plain, "Orders today")).toBe(alpha("#FFFFFF", 0.7));
    expect(day.surface).toBe("#FFFFFF");
    for (const [node, title, text] of cards) {
      expect(inkOf(drawn(node, "#FFFFFF"), title), title).toBe(day.text);
      if (text) expect(inkOf(drawn(node, "#FFFFFF"), text), text).toBe(day.textSecondary);
    }
  });

  it("a colour that reads on the card stays on it, and without one the app's words", () => {
    for (const [node, title, text] of cards) {
      expect(inkOf(drawn(node, "#1B4332"), title), title).toBe("#1B4332");
      if (text) expect(inkOf(drawn(node, "#1B4332"), text), text).toBe(alpha("#1B4332", 0.7));
      expect(inkOf(drawn(node, null), title), title).toBe(day.text);
      // By night too: a dark colour is lost on the night's cards.
      expect(inkOf(drawn(node, "#1B4332", true), title), title).toBe(appPalette(true, "#1D2B4F", "#B3261E").text);
    }
  });
});
