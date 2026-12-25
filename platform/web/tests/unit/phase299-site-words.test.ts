import { createElement, Fragment } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { brandCaps } from "@/components/brand-caps";
import { PREFIXED_LANGS } from "@/i18n/config";
import { ALL_DEMO_TYPES, demoKind, FLOWER_SHOP_DEMO, isStoreTemplateDemo, PREMIUM_ACADEMY_DEMO, STORE_TEMPLATE_LABELS } from "@/lib/demo/constants";
import { kindNameFor } from "@/lib/marketing-lang";

/**
 * 299 Found on 25 December 2026 while the owner asked for a look over the
 * site's menus and every page in them.
 */

const markup = (node: ReturnType<typeof brandCaps>) => renderToStaticMarkup(createElement(Fragment, null, node));

describe("299.2 the demo pages name every kind in the page's language", () => {
  it("ten shops were in English on the Arabic and Turkish pages (CLOTHES SHOP)", () => {
    const names = ALL_DEMO_TYPES.map((type) =>
      type === PREMIUM_ACADEMY_DEMO ? "Premium academy" : type === FLOWER_SHOP_DEMO ? "Flower shop" : isStoreTemplateDemo(type) ? STORE_TEMPLATE_LABELS[type] : (demoKind(type).demo?.name ?? demoKind(type).name),
    );
    expect(names.length).toBeGreaterThan(20);
    for (const lang of PREFIXED_LANGS) {
      const shown = names.map((name) => kindNameFor(lang, name));
      expect(names.filter((name, i) => shown[i] === name), lang).toEqual([]);
      expect(new Set(shown).size, lang).toBe(new Set(names).size);
    }
    for (const name of names) expect(kindNameFor("ar", name)).toMatch(/^[؀-ۿ\s:]+$/);
  });
});

describe("299.4 our product's name in capitals on a Turkish page", () => {
  it("is marked as English, so the browser writes STUDIO and not STUDİO", () => {
    expect(markup(brandCaps("tr", "Yallapp Studio projeleri"))).toBe('<span lang="en">Yallapp Studio</span> projeleri');
    expect(markup(brandCaps("tr", "Studio"))).toBe('<span lang="en">Studio</span>');
    expect(markup(brandCaps("tr", "Studio Market tasarımcısı"))).toBe('<span lang="en">Studio Market</span> tasarımcısı');
  });

  it("changes nothing else: another language, a text without it, what the editor's canvas shows", () => {
    expect(brandCaps("ar", "ماركت Studio")).toBe("ماركت Studio");
    expect(brandCaps("en", "Studio Market")).toBe("Studio Market");
    expect(brandCaps("tr", "Özellik")).toBe("Özellik");
    const node = createElement("b", null, "Studio");
    expect(brandCaps("tr", node)).toBe(node);
  });
});
