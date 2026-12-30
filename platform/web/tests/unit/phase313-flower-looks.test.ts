import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { backdropOf, CutPhoto, flowerColour, FlowerShop } from "@/components/studio/flower-elements";
import { newApp } from "@/lib/app/setup";
import type { App } from "@/lib/data/types";
import { startLooks } from "@/lib/demo/picker";
import type { StudioNode } from "@/lib/pages/types";
import { parseStudioPage } from "@/lib/pages/validate";
import { ar, en, tr } from "@/lib/studio/app-words";
import { plainScreen, shopScreen } from "@/lib/studio/plain-screens";
import { parseStudioScreens } from "@/lib/studio/screens";
import type { SectionContext } from "@/lib/studio/sections";
import { mainLookOf, signatureDesign, signatureLooksOf } from "@/lib/studio/demo-designs";
import { ELEMENTS, newNode } from "@/lib/studio/elements";
import { FLORA_WORDS } from "@/lib/studio/words/flora";
import { contrast } from "@/components/studio/inks";

/**
 * 313 The flower shop's looks C Ruban, D Majorelle, E Herbier and F Atelier
 * (lib/studio/demo-designs/flora-signature.ts) and what they are made with:
 * the gift sentence, a showcase of products (a stage, a flower to turn), a
 * photo without its backdrop, the round Add to cart and the add-ons on a
 * product's page.
 */

const NOW = new Date("2026-12-30T12:00:00Z");
const store: App = { ...newApp("a", null, NOW, "store", null), backend: "hosted", section: "studio" } as App;
const school: App = { ...newApp("b", null, NOW, "lms", null), backend: "hosted", section: "studio" } as App;
const parse = (node: Record<string, unknown>, app = store) => parseStudioPage({ body: { id: "root", type: "column", children: [{ id: "n", ...node }] } }, app, { default: "en", available: ["en"] });
const one = (node: Record<string, unknown>) => {
  const result = parse(node);
  if (!result.ok) throw new Error(result.errors.join("; "));
  return result.value.body.children![0]!;
};
const list = { type: "items", source: "products", layout: "carousel", query: { limit: 5, category_id: null, featured: false, sort: "popular", ids: [] } };
const nodesOf = (look: "c" | "d" | "e" | "f"): StudioNode[] => {
  const file = JSON.parse(readFileSync(`../../mobile/test/support/signatures/flowers_${look}.json`, "utf8")) as { layout: { pages: { slug: string; studio?: { body: StudioNode } }[] } };
  const all: StudioNode[] = [];
  const walk = (n: StudioNode) => {
    all.push(n);
    n.children?.forEach(walk);
    if (n.card) walk(n.card);
  };
  file.layout.pages.forEach((p) => p.studio && walk(p.studio.body));
  return all;
};

describe("313 the flower shop's looks", () => {
  it("offers the four after the demo, which stays Leqaa's look A", () => {
    expect(signatureLooksOf("flowers")).toEqual(["a", "c", "d", "e", "f", "b"]);
    expect(mainLookOf("flowers")).toBe("a");
    expect(startLooks("flowers")).toEqual(signatureLooksOf("flowers"));
  });

  it("gives each its own element, face, bar and page of a product", () => {
    const has = (look: "c" | "d" | "e" | "f", test: (n: StudioNode) => boolean) => nodesOf(look).some(test);
    for (const part of ["sentence", "card", "bar", "clock", "note"]) expect(has("c", (node) => node.type === "gift_sentence" && node.gift_sentence?.part === part), part).toBe(true);
    expect(has("d", (n) => n.showcase?.style === "stage" && Boolean(n.title))).toBe(true);
    expect(has("e", (n) => n.showcase?.style === "bloom")).toBe(true);
    for (const look of ["c", "d", "e", "f"] as const) {
      expect(has(look, (node) => node.type === "product_related" && node.product_part?.related === "addons"), look).toBe(true);
      expect(has(look, (node) => node.type === "flash_sale"), look).toBe(true);
    }
    const looks = (["c", "d", "e", "f"] as const).map((l) => signatureDesign("flowers", l)!);
    // As the approved picture has them: their own tabs, Ruban's home with its bar alone.
    expect(looks[1]!.tabs!([]).map((t) => t.label)).toEqual(["Home", "Shop", "Search", "Saved", "Cart"]);
    expect(looks[2]!.tabs!([]).map((t) => t.label)).toEqual(["Greenhouse", "Index", "Send a gift", "Account"]);
    expect(looks[3]!.tabs!([]).map((t) => t.label)).toEqual(["Home", "Shop", "Send a gift", "Favorites", "Account"]);
    expect(new Set(looks.map((l) => l.project.primary)).size).toBe(4);
  });

  it("reads: words at 4.5:1 on the page and the cards, by day and by night", async () => {
    const { RUBAN_INK, MAJORELLE_INK, HERBIER_INK, ATELIER_INK } = await import("@/lib/studio/demo-designs/flora-signature");
    for (const [name, k] of Object.entries({ RUBAN_INK, MAJORELLE_INK, HERBIER_INK, ATELIER_INK })) {
      for (const [ink, page, surface] of [[k.ink, k.page, k.surface], [k.muted, k.page, k.surface], [k.accent, k.page, k.surface], [k.darkInk, k.darkPage, k.darkSurface], [k.darkMuted, k.darkPage, k.darkSurface], [k.darkAccent, k.darkPage, k.darkSurface]] as const)
        for (const under of [page, surface]) expect(contrast(ink, under), `${name} ${ink} on ${under}`).toBeGreaterThanOrEqual(4.5);
      expect(contrast(k.onFill, k.fill), name).toBeGreaterThanOrEqual(4.5);
      expect(contrast(k.darkOnFill, k.darkFill), name).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("says nothing of a real shop, and every word in English, Arabic and Turkish", () => {
    for (const look of ["c", "d", "e", "f"] as const) expect(JSON.stringify(nodesOf(look))).not.toMatch(/kech|flora\b|marrakech|lola/i);
    for (const key of Object.keys(FLORA_WORDS.en) as (keyof typeof FLORA_WORDS.en)[]) for (const words of [en, ar, tr]) expect(words[key], key).toBeTruthy();
  });
});

describe("313 their elements", () => {
  it("the gift sentence: a store's only, its parts", () => {
    expect(one({ type: "gift_sentence" }).gift_sentence).toEqual({ part: "sentence" });
    expect(one({ type: "gift_sentence", gift_sentence: { part: "bar", other: 1 } }).gift_sentence).toEqual({ part: "bar" });
    expect(parse({ type: "gift_sentence", gift_sentence: { part: "poem" } }).ok).toBe(false);
    expect(parse({ type: "gift_sentence" }, school).ok).toBe(false);
  });

  it("a showcase: a stage or a flower, of products only", () => {
    expect(one({ ...list, showcase: { style: "stage", height: 410.4, petals: false, button: "cart", facts: true, accent: "#d94a72", x: 1 } }).showcase).toEqual({ style: "stage", height: 410, button: "cart", facts: true, petals: false, accent: "#D94A72" });
    expect(one({ ...list, showcase: { style: "bloom" } }).showcase).toEqual({ style: "bloom" });
    expect(parse({ ...list, showcase: { style: "wheel" } }).ok).toBe(false);
    expect(parse({ ...list, showcase: { style: "stage", height: 90 } }).ok).toBe(false);
    expect(parse({ ...list, source: "courses", showcase: { style: "stage" } }, school).ok).toBe(false);
  });

  it("the round Add to cart, the photo without its backdrop, the add-ons to tick", () => {
    expect(one({ ...list, add_button: "compact" }).add_button).toBe("compact");
    expect(one({ ...list, add_button: "none" }).add_button).toBe("none");
    expect(parse({ ...list, add_button: "huge" }).ok).toBe(false);
    expect(one({ type: "icon", icon: "shopping_bag", cart_count: true }).cart_count).toBe(true);
    const image = { type: "image", image_url: "https://a.test/x.jpg" };
    expect(one({ ...image, cutout: true }).cutout).toBe(true);
    expect(one({ ...image, cutout: "yes" }).cutout).toBeUndefined();
    expect(one({ type: "product_related", product_part: { related: "addons" } }).product_part?.related).toBe("addons");
  });

  it("are in Studio's library, each a layout the platform takes", () => {
    const options = { source: "products" as const, brand: "#000000", text: () => "x" };
    expect(ELEMENTS.filter((e) => e.type === "gift_sentence" || e.preset === "stage" || e.preset === "bloom").every((e) => e.only === "store")).toBe(true);
    for (const node of [newNode("gift_sentence", options), newNode("items", { ...options, preset: "stage" }), newNode("items", { ...options, preset: "bloom" })]) expect(parse(node as unknown as Record<string, unknown>).ok, node.type).toBe(true);
    expect(newNode("items", { ...options, preset: "bloom" }).showcase).toEqual({ style: "bloom" });
    expect(newNode("items", options).showcase).toBeUndefined();
  });

  it("reads a bouquet's colour from its photo: the flowers', not the leaves' nor the backdrop's", () => {
    const px = (parts: [number, number[]][]) => new Uint8ClampedArray(parts.flatMap(([n, c]) => Array.from({ length: n }, () => [...c, 255]).flat()));
    expect(flowerColour(px([[600, [255, 255, 255]], [300, [40, 120, 50]], [200, [200, 30, 50]]]))).toBe("rgb(200 30 50)");
    expect(flowerColour(px([[900, [250, 248, 240]], [100, [40, 120, 50]]]))).toBe("#EFE9D8");
    expect(flowerColour(px([[100, [20, 20, 20]]]))).toBeNull();
  });
});

describe("313.11 the shop and a product's page in each look", () => {
  const looks = [
    ["c", "petal"],
    ["d", "tint"],
    ["e", "glass"],
    ["f", "arch"],
  ] as const;

  it("keeps the shop's look when the screens are saved, and nothing it doesn't know", () => {
    for (const [, look] of looks) expect(parseStudioScreens({ shop: { look } }).screens.shop).toEqual({ look });
    expect(parseStudioScreens({ shop: { look: "vase" } }).screens.shop).toBeUndefined();
    expect(parseStudioScreens({ shop: "petal" }).screens.shop).toBeUndefined();
  });

  it("gives each look its own card in the shop, its own frame on the product's page and one capsule to buy", () => {
    const frames = new Set<string>();
    let n = 0;
    for (const [look, card] of looks) {
      const d = signatureDesign("flowers", look)!;
      expect(d.project.screens("https://yallapp.test").shop, look).toEqual({ look: card });
      const made = d.pages!({ w: (word) => (en as Record<string, string>)[word] ?? word, newId: () => `id${++n}` } as SectionContext).find((p) => p.slug === "product")!.studio;
      const nodes: StudioNode[] = [];
      const walk = (node: StudioNode) => {
        nodes.push(node);
        (node.children ?? []).forEach(walk);
      };
      walk(made.body);
      frames.add(nodes.find((node) => node.type === "product_gallery")!.product_part!.look!);
      expect(nodes.find((node) => node.type === "product_buy")!.product_part!.look, look).toBe("bar");
      expect(nodes.some((node) => node.product_part?.related === "addons"), look).toBe(true);
    }
    expect(frames.size).toBe(4);
  });
});

describe("313.12 the looks drawn on the website and in Studio as the app draws them", () => {
  const picture = (inside: number[], edge: number[]) => new Uint8ClampedArray(Array.from({ length: 100 }, (_, i) => (i % 10 && i % 10 < 9 && i > 9 && i < 90 ? inside : edge)).flat());

  it("tells a photo's backdrop by its edges, and never cuts one taken anywhere", () => {
    expect(backdropOf(picture([200, 20, 40, 255], [255, 255, 255, 255]), 10, 10)).toBe("white");
    expect(backdropOf(picture([200, 20, 40, 255], [0, 0, 0, 0]), 10, 10)).toBe("clear");
    expect(backdropOf(picture([255, 255, 255, 255], [90, 60, 40, 255]), 10, 10)).toBe("photo");
    const garden = renderToStaticMarkup(createElement(CutPhoto, { url: "/flower-photos/blush-bouquet.jpg", inset: 10 }));
    expect(garden).toContain("object-fit:cover");
    expect(garden).not.toMatch(/multiply|padding:10px/);
    expect(renderToStaticMarkup(createElement(CutPhoto, { url: "/flower-photos/looks/fifty-red.webp", inset: 10 }))).toContain("object-fit:contain");
  });

  it("draws a flower look's shop in its own cards, every other shop as before", () => {
    expect(shopScreen("search", "store", { shop: { look: "arch" } })).toMatchObject({ look: "cards", from: "products", shop: "arch" });
    expect(shopScreen("search", "store", {})).toBeNull();
    expect(shopScreen("favorites", "store", { shop: { look: "arch" } })).toBeNull();
    expect(plainScreen("search", "store")).not.toHaveProperty("shop");
    for (const look of ["petal", "tint", "glass", "arch"] as const) {
      const html = renderToStaticMarkup(createElement(FlowerShop, { look, entries: [{ id: "1", title: "50 Red Roses", price: "E£1,290", imageUrl: "/flower-photos/looks/fifty-red.webp" }], filters: ["Roses"], dark: false, lang: "en", brand: "#C9472A", search: "Search", top: 0 }));
      expect(html).toContain(`data-studio-flower-card="${look}"`);
      expect(html).toContain("data-studio-flower-add");
      expect(html.includes("50 stems"), look).toBe(look === "tint");
    }
  });
});
