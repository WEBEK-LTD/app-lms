import { describe, expect, it } from "vitest";
import { newApp } from "@/lib/app/setup";
import type { App } from "@/lib/data/types";
import { appUrl } from "@/lib/env";
import { itemSourcesFor } from "@/lib/pages/sources";
import { BUILT_IN_APP_DEFAULTS, defaultLayout } from "@/lib/pages/defaults";
import { designLayout } from "@/lib/pages/layout";
import { demoDesign } from "@/lib/demo/look";
import { parseLayoutContent } from "@/lib/pages/validate";
import { appWords } from "@/lib/studio/app-words";
import { designsFor, makeDesign } from "@/lib/studio/designs";
import { ELEMENTS, offeredToShop } from "@/lib/studio/elements";
import type { SectionContext } from "@/lib/studio/sections";
import { SHOP_TYPES, shopDemoOf, shopElementsOf, shopTypeTemplate } from "@/lib/studio/shop-types";

// 247 The Studio audit's highs: a shop type's own elements only in its own shops (#36), and a shop type's
// project starting its whole designs with its own demo's looks, not the general store's only (#47).

const NOW = new Date("2026-12-03T12:00:00Z");
const LANGS = { default: "en" as const, available: ["en" as const, "ar" as const, "tr" as const] };
const words = { home: "Home", template: (id: string) => id, theme: (id: string) => id, demo: (name: string) => `${name} demo` };

function app(patch: Partial<App>): App {
  return { ...newApp("c1", null, NOW, "store", null), section: "studio", appName: "Nour Shop", ...patch };
}

function context(a: App): SectionContext {
  let n = 0;
  return { brand: "#1F4E5F", source: itemSourcesFor(a)[0] ?? null, app: a.appName!, lang: "en", w: appWords("en", a.appName!) as SectionContext["w"], picture: (f) => `${appUrl()}/design-pictures/${f}`, newId: () => `n${++n}`, kind: { type: a.appType, vertical: a.vertical ?? null } };
}

const offered = (shop: ReturnType<typeof shopElementsOf>) => ELEMENTS.filter((e) => e.only === "store" && offeredToShop(e, shop)).map((e) => e.preset ?? e.type);

describe("247 #36 a shop type's own elements", () => {
  it("are offered to its own shops and to the general store only", () => {
    const computers = shopTypeTemplate(SHOP_TYPES.find((t) => t.id === "computers")!)!;
    const flowers = app({ design: "flowers_signature_a" });
    expect(shopElementsOf(app({ design: computers }))).toBe("computers");
    expect(shopElementsOf(app({}))).toBe("any");
    expect(shopElementsOf(app({ vertical: "restaurant" }))).toBeNull();
    expect(shopElementsOf(flowers)).toBeNull();
    expect(shopElementsOf({ appType: "lms" })).toBeNull();
    // A computer shop builds a PC; a restaurant and a flower shop never get the shop types' own parts.
    expect(offered("computers")).toEqual(expect.arrayContaining(["pc_builder", "spec_table", "compare", "spec_filter"]));
    expect(offered("computers")).not.toContain("size_chart");
    for (const shop of [null, "toys" as const]) {
      for (const own of ["pc_builder", "trade_in", "spec_table", "compare", "spec_filter", "size_chart", "size_finder", "delivery_slots"]) {
        expect(offered(shop), `${shop}: ${own}`).not.toContain(own);
      }
    }
    expect(offered("kids_clothes")).toEqual(expect.arrayContaining(["size_chart", "size_finder"]));
    expect(offered("furniture")).toContain("delivery_slots");
    // Every shop keeps the shop's own common elements (the flash sale, the product page).
    for (const shop of [null, "toys" as const, "any" as const]) expect(offered(shop)).toEqual(expect.arrayContaining(["flash_sale", "product_buy"]));
    expect(offered("any")).toEqual(offered("any").length ? expect.arrayContaining(["pc_builder", "size_chart", "delivery_slots"]) : []);
  });
});

describe("247 #47 a shop type's whole designs", () => {
  it("start with its own demo's looks, each valid as the editor saves it", () => {
    for (const type of SHOP_TYPES.filter((t) => t.demo)) {
      const a = app({ design: shopTypeTemplate(type)! });
      expect(shopDemoOf(a), type.id).toBe(type.demo);
      const designs = designsFor({ type: "store", vertical: null }, shopDemoOf(a));
      expect(designs[0]?.demo, type.id).toBe(type.demo);
      // As the editor makes it: with the demo's tabs and their pages (app/studio/editor/page.tsx demoTabs).
      const ready = defaultLayout(a, BUILT_IN_APP_DEFAULTS, NOW);
      const tabs = designLayout(a, demoDesign(type.demo!), ready, NOW).tabs;
      const file = makeDesign(designs[0]!, context(a), words, LANGS, tabs);
      const layout = { ...ready, languages: LANGS, tabs: file.look?.tabs ?? tabs, pages: [...ready.pages.filter((p) => !file.pages.some((d) => d.slug === p.slug)), ...file.pages.map((p) => ({ slug: p.slug.replaceAll("_", "-"), title: p.title, show_title: false, updated_at: NOW.toISOString(), blocks: [], studio: p.studio }))] };
      const parsed = parseLayoutContent(layout, { app: a, now: NOW });
      expect(parsed.ok ? [] : parsed.errors, type.id).toEqual([]);
    }
    expect(shopDemoOf(app({ design: "flowers_signature_b" }))).toBe("flowers");
    // The general store keeps its own designs.
    expect(shopDemoOf(app({}))).toBeNull();
    expect(designsFor({ type: "store", vertical: null }, null)[0]?.demo).toBeUndefined();
  });
});
