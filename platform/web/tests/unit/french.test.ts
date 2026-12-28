import { readFileSync } from "node:fs";
import { join } from "node:path";
import { beforeEach, describe, expect, it } from "vitest";
import { startLayout } from "@/lib/studio/start";
import { newApp } from "@/lib/app/setup";
import type { App } from "@/lib/data/types";
import { offerLabel } from "@/lib/catalog/offers";
import { formatCents } from "@/lib/catalog/money";
import { payLangOf, payMessage, payWords } from "@/lib/catalog/pay-words";
import { demoStudioScreens } from "@/lib/demo/screens";
import { FLOWER_PRODUCTS, FLOWER_CATEGORIES, FLOWER_SIZES } from "@/lib/demo/flowers";
import { appCodeEmail, appWelcomeEmail } from "@/lib/email/app-user-emails";
import { appUrl } from "@/lib/env";
import { AUTO_TEXT } from "@/lib/hosted/auto-notifications";
import { APP_STRINGS } from "@/lib/i18n/app-strings";
import { builtInText, serverMessage } from "@/lib/i18n/builtin";
import { PAGE_TEXTS_FR, SERVER_MESSAGES_FR } from "@/lib/i18n/builtin/fr";
import { FLOWER_PRODUCTS_FR } from "@/lib/i18n/builtin/flowers-fr";
import { customerLang } from "@/lib/i18n/customer-lang";
import { checkTranslation } from "@/lib/i18n/icu";
import { languageList, stringPack } from "@/lib/i18n/packs";
import { interfaceRows, progress } from "@/lib/i18n/translations";
import { withBuiltInTexts } from "@/lib/pages/builtin";
import { BUILT_IN_APP_DEFAULTS, defaultLayout } from "@/lib/pages/defaults";
import { withFrenchScreens } from "@/lib/pages/french";
import { alsoByYallapp, ownStrings, withLanguageButton, withLanguageSwitch } from "@/lib/pages/language-switch";
import { withFreshTranslations } from "@/lib/pages/layout";
import { itemSourcesFor } from "@/lib/pages/sources";
import type { Layout, StudioNode } from "@/lib/pages/types";
import { clearPlatformSettingsCache } from "@/lib/settings/platform";
import { APP_WORDS, appWords } from "@/lib/studio/app-words";
import { screensConfig } from "@/lib/studio/screens";
import { TEMPLATES, type SectionContext } from "@/lib/studio/sections";
import { allNodes } from "@/lib/studio/tree";

/**
 * 304 French in the flower shop's apps (Leqaa's demo and the shops started
 * from its two looks, Kech Flora among them): the app's own strings in the
 * pack an installed app downloads, every word of the looks' pages, the
 * server's messages, the payment page, emails and pushes, and the language
 * button of the home and the sign-in screen.
 */

beforeEach(() => clearPlatformSettingsCache());

const NOW = new Date("2026-12-28T12:00:00Z");
const NNBSP = "\u202f";
const LANGS = ["en", "ar", "tr", "fr"];

function shop(design: string | null, name = "Fleurs du Jour"): App {
  return { ...newApp("client", null, NOW, "store", null), section: "studio", backend: "hosted", appName: name, primaryColor: "#8E2445", design } as App;
}

function look(which: "a" | "b", main: "en" | "ar" = "en", available = LANGS): { app: App; layout: Layout } {
  const app = shop(`flowers_signature_${which}`);
  let n = 0;
  const ctx: SectionContext = { brand: app.primaryColor, source: itemSourcesFor(app)[0] ?? null, app: app.appName!, lang: main, w: appWords(main, app.appName!), picture: (f) => `${appUrl()}/design-pictures/${f}`, newId: () => `f-${++n}`, kind: { type: app.appType, vertical: null } };
  const content = startLayout(app, TEMPLATES.find((t) => t.id === app.design)!, defaultLayout(app, BUILT_IN_APP_DEFAULTS, NOW), NOW, ctx);
  return { app, layout: { version: "v1", ...content, languages: { default: main, available: [main, ...available.filter((l) => l !== main)] } } };
}

/** Every text a page can show, with its French. */
function texts(layout: Layout) {
  const out: { slug: string; field: string; text: string; en?: string; fr?: string }[] = [];
  const add = (slug: string, value: object | null | undefined) => {
    const v = value as Record<string, unknown> & { translations?: Record<string, Record<string, string>> };
    for (const field of Object.keys(v?.translations?.tr ?? {})) if (typeof v[field] === "string") out.push({ slug, field, text: v[field] as string, en: v.translations?.en?.[field], fr: v.translations?.fr?.[field] });
  };
  for (const page of layout.pages) {
    add(page.slug, page);
    if (!page.studio) continue;
    add(page.slug, page.studio.header);
    for (const node of allNodes(page.studio)) {
      add(page.slug, node);
      for (const list of ["entries", "slides"] as const) for (const e of (node as unknown as Record<string, object[] | undefined>)[list] ?? []) add(page.slug, e);
    }
  }
  for (const tab of layout.tabs) add("tab", tab);
  return out;
}

describe("304 the app's own strings in French", () => {
  const french = APP_STRINGS.filter((s) => s.fr);

  it("keep their placeholders and plurals, and French spacing", () => {
    expect(french.length).toBeGreaterThan(1300);
    for (const s of french) {
      expect(checkTranslation(s.en, s.fr!, s.placeholders ?? {}).errors, s.key).toEqual([]);
      expect(s.fr!, s.key).not.toMatch(/[^\s\u00a0\u202f?!(«][?!]|\.\.\.|’|marketplace/i);
    }
  });

  it("have every string of the cart, the checkout, the gift, the bouquet and signing in", () => {
    const missing = APP_STRINGS.filter((s) => /^(cart|checkout|gift|bouquet|signIn|order[A-Z]|settings|language|tab(Home|Shop|Cart|Account))/.test(s.key) && !s.fr && !/^(signInToTrack|cartReplace|checkoutButton)/.test(s.key)).map((s) => s.key);
    expect(missing).toEqual([]);
    const string = (key: string) => APP_STRINGS.find((s) => s.key === key)?.fr;
    expect(string("languageName")).toBe("Français");
    expect(string("tabCart")).toBe("Panier");
    expect(string("bouquetTitle")).toBe("Composez votre bouquet");
  });

  it("reach an app installed before French in its pack, under the owner's own", () => {
    const options = { platformUrl: "https://yallapp.test", appId: "a1" };
    const list = languageList({ available: ["en", "ar", "fr"] }, {}, options);
    // English and Arabic are in the app; French comes with its pack.
    expect(list.map((l) => Boolean(l.strings))).toEqual([false, false, true]);
    const pack = stringPack({}, "fr");
    expect(pack.version).toBe(list[2]!.strings!.version);
    expect(pack.strings.tabCart).toBe("Panier");
    const own = stringPack({ fr: { tabCart: "Mon panier" } }, "fr");
    expect(own.strings.tabCart).toBe("Mon panier");
    expect(own.strings.tabHome).toBe(pack.strings.tabHome);
    // Its version changes with the owner's words, and fits the app's address.
    expect(own.version).not.toBe(pack.version);
    expect(languageList({ available: ["fr"] }, { fr: { tabCart: "Mon panier" } }, options)[0]!.strings!.version).toBe(own.version);
  });
});

describe("304 the flower shop's pages in French", () => {
  it.each([["a", "en"], ["b", "en"], ["a", "ar"], ["b", "ar"]] as const)("says every word of look %s in French (main language %s)", (which, main) => {
    const { app, layout } = look(which, main);
    const served = withBuiltInTexts(withFreshTranslations(layout, app));
    const all = texts(served);
    expect(all.length).toBeGreaterThan(80);
    // Numbers, and a name on its own, are the same in every language.
    const missing = all.filter((t) => !t.fr && /\p{L}/u.test(t.text.replaceAll(app.appName!, "")) && builtInText(t.en ?? t.text, "fr") !== (t.en ?? t.text)).map((t) => `${t.slug} ${t.field}: ${t.text}`);
    expect([...new Set(missing)]).toEqual([]);
    expect(all.some((t) => t.fr === "Composez votre bouquet")).toBe(true);
  });

  it("fills the shop's own cut-off, leaves the owner's words alone, and saves nothing", () => {
    const { app, layout } = look("a");
    const before = JSON.stringify(layout);
    const settings = { delivery: { enabled: true, sameDay: true, cutoff: "14:00" } } as unknown as App["catalogSettings"];
    const served = withBuiltInTexts(withFreshTranslations(layout, { ...app, catalogSettings: settings }));
    expect(texts(served).find((t) => t.text.includes("14:00"))?.fr).toBe("Commandez avant 14:00 pour une livraison le jour même.");
    expect(JSON.stringify(layout)).toBe(before);
    // The owner's own headline has no French until they write it.
    const own = structuredClone(layout);
    const node = allNodes(own.pages.find((p) => p.slug === "home")!.studio!).find((n) => n.text === APP_WORDS.en.lqBuildTitle)!;
    node.text = "Our florists make it with you";
    expect(texts(withBuiltInTexts(withFreshTranslations(own, app))).find((t) => t.text === node.text)?.fr).toBeUndefined();
  });

  it("adds nothing to an app without French", () => {
    const { app, layout } = look("a", "en", ["en", "ar", "tr"]);
    expect(JSON.stringify(withBuiltInTexts(withFreshTranslations(layout, app)))).not.toContain('"fr"');
  });

  it("has the sign-in's words, the shop's categories, and each bouquet with its sizes", () => {
    const screens = withFrenchScreens(demoStudioScreens("flowers", "https://yallapp.test"), LANGS);
    expect(screens.sign_in?.title.fr).toBe("Des fleurs pour chaque instant");
    expect(screens.sign_in?.subtitle.fr).toContain("Connectez-vous");
    // Look B's words too.
    for (const l of ["a", "b"] as const) {
      const words = JSON.stringify(withFrenchScreens(TEMPLATES.find((t) => t.id === `flowers_signature_${l}`)!.project!.screens("https://yallapp.test"), LANGS));
      expect(words.match(/"tr":/g)?.length, l).toBe(words.match(/"fr":/g)?.length);
    }
    expect(withFrenchScreens(demoStudioScreens("flowers", "https://yallapp.test"), ["en"]).sign_in?.title.fr).toBeUndefined();
    for (const name of [...FLOWER_CATEGORIES, ...FLOWER_SIZES]) expect(builtInText(name, "fr"), name).not.toBeNull();
    expect(Object.keys(FLOWER_PRODUCTS_FR).sort()).toEqual(FLOWER_PRODUCTS.map((p) => p.sku).sort());
  });

  it("keeps the placeholders and the HTML of every page text and message", () => {
    for (const [english, french] of [...Object.entries(PAGE_TEXTS_FR), ...Object.entries(SERVER_MESSAGES_FR)]) {
      expect(french.match(/\{[a-z0-9]+\}/g)?.sort() ?? [], english).toEqual(english.match(/\{[a-z0-9]+\}/g)?.sort() ?? []);
      expect(french.match(/<\/?[a-z0-9]+>/g) ?? [], english).toEqual(english.match(/<\/?[a-z0-9]+>/g) ?? []);
      expect(french.startsWith("["), english).toBe(english.startsWith("["));
    }
  });
});

describe("304 the language button", () => {
  const button = (layout: Layout) => allNodes(layout.pages.find((p) => p.slug === "home")!.studio!).filter((n: StudioNode) => n.action?.type === "screen" && n.action.flow === "language");

  it("sits before the bag in look A's top row, and in look B's header", () => {
    const a = look("a");
    const served = withLanguageSwitch(a.layout, a.app);
    expect(button(served)).toHaveLength(1);
    // An app that doesn't know the flow opens Settings, where the languages are.
    expect(button(served)[0]!.action).toEqual({ type: "screen", screen: "settings", flow: "language" });
    const row = allNodes(served.pages.find((p) => p.slug === "home")!.studio!).find((n) => n.children?.includes(button(served)[0]!))!;
    expect(row.children!.map((c) => (c.action?.type === "screen" ? c.action.screen : c.type))).toEqual(["search", "text", "settings", "cart"]);
    expect(new Set(allNodes(served.pages.find((p) => p.slug === "home")!.studio!).map((n) => n.id)).size).toBe(allNodes(served.pages.find((p) => p.slug === "home")!.studio!).length);
    expect(served.version).not.toBe(a.layout.version);
    const b = look("b");
    expect(withLanguageSwitch(b.layout, b.app).pages.find((p) => p.slug === "home")!.studio!.header!.buttons).toEqual(["search", "language", "cart"]);
  });

  it("is in the flower shop's apps only, and only with two languages", () => {
    const { app, layout } = look("a");
    expect(withLanguageSwitch(layout, { ...app, design: "clothes_signature_a" })).toBe(layout);
    expect(withLanguageSwitch(layout, { ...app, design: null })).toBe(layout);
    expect(withLanguageSwitch({ ...layout, languages: { default: "en", available: ["en"] } }, app).version).toBe(layout.version);
    expect(withLanguageButton({}, app).screens?.language_switch).toBe(true);
    expect(withLanguageButton({}, { ...app, design: "clothes_signature_a" })).toEqual({});
    // The Languages page says who translates French: Yallapp for these, the owner elsewhere.
    expect(alsoByYallapp(app)).toEqual(["fr"]);
    expect(alsoByYallapp({ ...app, design: "clothes_signature_a" })).toEqual([]);
    // And counts what a shop shows: all of it, not the other kinds of apps' strings.
    const rows = ownStrings(app, "fr", interfaceRows({ strings: {} }, "fr"));
    expect(progress(rows)).toEqual({ done: rows.length, total: rows.length });
    expect(rows.length).toBeGreaterThan(1300);
    expect(ownStrings(app, "ar", interfaceRows({ strings: {} }, "ar"))).toHaveLength(APP_STRINGS.length);
    expect(ownStrings({ ...app, design: null }, "fr", interfaceRows({ strings: {} }, "fr"))).toHaveLength(APP_STRINGS.length);
    // Never in what a template or the market keeps of an app's screens.
    expect(JSON.stringify(screensConfig(app))).not.toContain("language_switch");
  });
});

describe("304 what the server says to a customer in French", () => {
  it("answers, takes the payment, emails and pushes in French", () => {
    expect(customerLang("fr-MA")).toBe("fr");
    expect(customerLang("de")).toBe("en");
    expect(serverMessage("Choose a delivery time.", "fr")).toBe("Choisissez une heure de livraison.");
    expect(payLangOf({ lang: "fr-MA" })).toBe("fr");
    expect(payWords("fr").thankYou).toBe(`Merci${NNBSP}!`);
    expect(payMessage("Enter your city.", "fr")).toBe("Saisissez votre ville.");
    const brand = { lang: "fr", appName: "Leqaa", logoUrl: null, brand: "#8E2445" } as const;
    expect(appCodeEmail(brand, { code: "123456", minutes: 10 }).subject).toBe("123456 est votre code Leqaa");
    expect(appWelcomeEmail(brand, { name: "Amina" }).subject).toBe("Bienvenue chez Leqaa");
    expect(AUTO_TEXT.order_update.fr!({ number: "12", status: "shipped" })).toEqual({ title: "Commande 12", body: "Votre commande est en route. Touchez pour la suivre." });
    // A kind of app without its French yet is told in English, never in another language.
    for (const kind of ["cart_left", "order_update", "back_in_stock"] as const) expect(AUTO_TEXT[kind].fr, kind).toBeDefined();
  });

  it("writes prices and offers the French way", () => {
    expect(formatCents(1_234_50, "MAD", "fr").replace(/[\u00a0\u202f]/g, " ")).toBe("1 234,50 MAD");
    expect(formatCents(450_00, "EUR", "fr").replace(/[\u00a0\u202f]/g, " ")).toBe("450 €");
    expect(offerLabel({ buy: 2, get: 1, percent: 100 }, "fr")).toBe("2 achetés = 1 offert");
  });

  it("is in the contract", () => {
    const yaml = readFileSync(join(__dirname, "../../../../docs/api/openapi.yaml"), "utf8");
    expect(yaml).toContain("language_switch: { type: boolean");
    expect(yaml).toContain("enum: [bouquet, trade_in, pc_builder, language]");
  });
});
