import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { createElement, type ComponentProps } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ColumnChart, TrendChart } from "@/components/analytics-charts";
import { appPalette } from "@/components/studio/app-screens";
import { alpha, contrast, mix } from "@/components/studio/inks";
import { COMMERCE_WORDS_EN, FlashSaleCanvas } from "@/components/studio/commerce";
import { PREMIUM_WORDS_EN, PremiumElement } from "@/components/studio/premium";
import { PremiumHeader } from "@/components/studio/premium-chrome";
import { ProductPartCanvas } from "@/components/studio/product-page";
import { PlainScreenDrawing } from "@/components/studio/plain-screen";
import { SpecWords } from "@/components/studio/spec-words";
import { StudioView } from "@/components/studio/view";
import { SERIES_COLORS } from "@/lib/analytics/chart-colors";
import type { Pickable } from "@/lib/hosted/pages/pickable";
import { STUDIO_PRODUCT_LOOKS, STUDIO_PRODUCT_TYPES, type StudioNode } from "@/lib/pages/types";
import { choiceWordsIn } from "@/lib/demo/choice-words";
import { factWordsIn } from "@/lib/demo/fact-words";
import { measureIn } from "@/lib/demo/measures";
import { houseVersions } from "@/lib/studio-market/house";
import { plainScreen } from "@/lib/studio/plain-screens";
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

  it("a step not reached yet: the card's colour, or a quiet shade of a light colour of its own", () => {
    /** The round spots' fills, in the order of the steps. */
    const spots = (html: string) => [...html.matchAll(/width:26px;height:26px;[^"]*?background:([^;"]+)/g)].map((m) => m[1]);
    expect(spots(drawn(steps, "#FFFFFF"))).toEqual(["#1D2B4F", "#1D2B4F", alpha("#FFFFFF", 0.14)]);
    expect(spots(drawn(steps, "#1B4332"))).toEqual(["#1D2B4F", "#1D2B4F", day.surface]);
    expect(spots(drawn(steps, null))).toEqual(["#1D2B4F", "#1D2B4F", day.surface]);
  });

  it("a frosted badge: dark glass under light words of its own", () => {
    const badge = { type: "badge_text", text: "Live now", badge: { style: "glass" } } as Partial<StudioNode>;
    expect(drawn(badge, "#FFFFFF")).toContain("background:rgba(20,18,32,0.42)");
    expect(drawn(badge, "#1B4332")).toContain("background:rgba(255,255,255,0.55)");
    expect(drawn(badge, null)).toContain("background:rgba(255,255,255,0.55)");
  });
});

describe("295.10 a page's layers and cards, as the app draws them", () => {
  const words = { price: "Price", addPicture: "Add a picture", addVideo: "Add a video", send: "Send", search: "Search", days: "Days", hours: "Hours", minutes: "Minutes", seconds: "Seconds", copy: "Copy" };
  const page = (body: Partial<StudioNode>) =>
    renderToStaticMarkup(
      createElement(StudioView, { page: { body: { id: "root", ...body } as StudioNode, show_tabs: false }, lang: "en", defaultLang: "en", dark: false, look: { name: "Tooti", logoUrl: null, brand: "#1D2B4F", accent: "#E8B04B", font: "Cairo", tabs: [], activeTab: null }, pickable: shop, words }),
    );
  const styleOf = (html: string, id: string) => new RegExp(`style="([^"]*)" data-studio-node="${id}"`).exec(html)?.[1] ?? "";

  it("a layer put at a spot lies under those after it, over those before", () => {
    const cloud = { id: "cloud", type: "column", place: { x: 0, y: 100 }, width: 150, height: 150 };
    const hello = { id: "hello", type: "text", text: "Hi! I'm Tooti." };
    const bell = { id: "bell", type: "icon", icon: "notifications", place: { x: 100, y: 0 } };
    const html = page({ type: "stack", children: [cloud, hello, bell] as unknown as StudioNode[] });
    expect(styleOf(html, "cloud")).toContain("position:absolute");
    expect(styleOf(html, "cloud")).not.toContain("z-index");
    expect(styleOf(html, "bell")).toContain("z-index:1");
  });

  it("a card around a premium element keeps its round corners, and nothing is cut at them", () => {
    const html = page({ type: "column", children: [{ id: "steps", type: "timeline", background: "#161C27", radius: 22, entries: [{ title: "Placed" }] }] as unknown as StudioNode[] });
    expect(styleOf(html, "steps")).toContain("border-radius:22px");
    expect(styleOf(html, "steps")).not.toContain("overflow");
  });
});

describe("295.10 the cart's drawing", () => {
  it("has the price of the choice made, never from – to", () => {
    const pickable = { ...shop, items: { products: [{ id: "p", title: "ZENRA X1 Pro", price: "SAR 4,899 – SAR 6,399" }] } } as unknown as Pickable;
    const drawn = (screen: string) => renderToStaticMarkup(createElement(PlainScreenDrawing, { screen: plainScreen(screen, "store"), pickable, dark: false, background: "#FFFFFF", lang: "en", brand: "#1D2B4F", search: "Search", top: 0 }));
    expect(drawn("cart")).toContain(">SAR 4,899<");
    expect(drawn("cart")).not.toContain("6,399");
    expect(drawn("favorites")).toContain("SAR 4,899 – SAR 6,399");
  });
});

describe("295.13 a premium header by night", () => {
  const header = (night: string | undefined, style: "search" | "large" = "search", dark = true) =>
    renderToStaticMarkup(createElement(PremiumHeader, { header: { type: "title", style, background: "#F3E9D8", ...(night ? { dark_background: night } : { background: undefined }), buttons: ["notifications"] }, title: "Your club", subtitle: null, logoUrl: null, dark, rtl: false, brand: "#2F6F5E", accent: null, back: true, searchWord: "Search" } as unknown as ComponentProps<typeof PremiumHeader>));

  it("has its round buttons and its search field in its own colour, a step lighter, as the app has them", () => {
    // The app's: mobile/test/widget/phase130_premium_chrome_test.dart.
    const field = mix("#0F3D2E", "#FFFFFF", 0.11);
    const html = header("#0F3D2E");
    expect(html).toContain(`background:${field};`);
    expect(html).toContain(`background:${alpha(field, 0.66)}`);
    expect(html).not.toContain(appPalette(true, "#2F6F5E", null).segment);
    expect(header("#0F3D2E", "large")).toContain(`background:${alpha(field, 0.66)}`);
    // Without a colour of its own, or on a light one: the app's darker card; by day, white.
    const { segment } = appPalette(true, "#2F6F5E", null);
    expect(header(undefined)).toContain(`background:${segment};`);
    expect(header("#F3E9D8")).toContain(`background:${segment};`);
    expect(header("#0F3D2E", "search", false)).toContain("background:#FFFFFF;");
  });
});

describe("295.16 the charts of the dashboard, by day and by night", () => {
  const days = Array.from({ length: 30 }, (_, i) => new Date(Date.UTC(2026, 10, 26 + i)).toISOString().slice(0, 10));
  const values = days.map((_, i) => i);

  it("take every colour from the theme: their words were dark on the dark card, and the grid white", () => {
    const line = renderToStaticMarkup(createElement(TrendChart, { label: "Active users", days, series: [{ name: "Now", color: SERIES_COLORS.current, values }, { name: "Before", color: SERIES_COLORS.previous, values }] }));
    const columns = renderToStaticMarkup(createElement(ColumnChart, { label: "Installs", days, values, unit: "installs" }));
    for (const html of [line, columns]) {
      expect(html).not.toMatch(/#[0-9a-f]{6}/i);
      expect(html.match(/<text[^>]*>/g)!.every((tag) => tag.includes("fill-muted"))).toBe(true);
      expect(html.match(/<line[^>]*>/g)!.every((tag) => tag.includes("stroke-line-soft"))).toBe(true);
    }
    expect(line).toContain('style="stroke:var(--chart-now)"');
    expect(line).toContain('style="stroke:var(--chart-before)"');
    expect(columns).toContain('style="fill:var(--chart-now)"');
  });

  it("no page on the server reads a plain value out of a client file, where it is nothing", () => {
    const src = join(process.cwd(), "src");
    const files = new Map((readdirSync(src, { recursive: true }) as string[]).filter((file) => /\.tsx?$/.test(file)).map((file) => [file, readFileSync(join(src, file), "utf8")]));
    const isClient = (text: string) => /^\s*(?:\/\*[\s\S]*?\*\/\s*)?["']use client["']/.test(text);
    // What a client file exports that is neither a component, a function nor a hook: an object, a list, a string.
    const plain = (text: string) => new Set([...text.matchAll(/^export const (\w+)\s*(?::[^=\n]+)?=\s*(?:[{["'`\d]|new )/gm)].map((m) => m[1]!));
    const at = (from: string, spec: string) => {
      const base = spec.startsWith("@/") ? spec.slice(2) : spec.startsWith(".") ? join(dirname(from), spec) : null;
      return base === null ? undefined : [`${base}.tsx`, `${base}.ts`, `${base}/index.tsx`, `${base}/index.ts`].find((file) => files.has(file));
    };
    const found: string[] = [];
    for (const [file, text] of files) {
      if (isClient(text)) continue;
      for (const m of text.matchAll(/^import \{([^}]*)\} from "([^"]+)"/gm)) {
        const from = at(file, m[2]!);
        if (!from || !isClient(files.get(from)!)) continue;
        const values = plain(files.get(from)!);
        for (const name of m[1]!.split(",").map((one) => one.trim().split(" as ")[0]!)) if (values.has(name)) found.push(`${file}: ${name} of ${from}`);
      }
    }
    expect(found).toEqual([]);
  });

  it("both lines read on both cards", () => {
    const css = readFileSync(`${process.cwd()}/src/app/globals.css`, "utf8");
    const all = (name: string) => [...css.matchAll(new RegExp(`${name}: (#[0-9a-f]{6});`, "g"))].map((m) => m[1]!);
    const [now, before] = [all("--chart-now"), all("--chart-before")];
    expect([now.length, before.length]).toEqual([2, 2]);
    for (const [i, card] of ["#ffffff", "#161530"].entries()) for (const color of [now[i]!, before[i]!]) expect(contrast(color, card), `${color} on ${card}`).toBeGreaterThan(3);
  });
});
