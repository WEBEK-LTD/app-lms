import { readFileSync } from "node:fs";
import { join, matchesGlob } from "node:path";
import { describe, expect, it } from "vitest";
import { BUILT_IN_LANGUAGES } from "@/lib/i18n/locales";
import { APP_STRINGS, builtInString } from "@/lib/i18n/app-strings";
import { builtInText, serverMessage } from "@/lib/i18n/builtin";
import { PAGE_TEXTS_AR, SERVER_MESSAGES_AR } from "@/lib/i18n/builtin/ar";
import { PAGE_TEXTS_FR } from "@/lib/i18n/builtin/fr";
import { everyLang, moreText } from "@/lib/i18n/every-lang";
import { checkTranslation } from "@/lib/i18n/icu";
import { moreWords } from "@/lib/i18n/more";
import { moreDemoWords } from "@/lib/i18n/more/demo";
import { MORE_LANGS } from "@/lib/i18n/more/languages";
import { stringPack } from "@/lib/i18n/packs";
import { hasWords, yallappPageTexts } from "@/lib/i18n/yallapp-texts";
import { FRENCH_CATEGORIES, FRENCH_CHOICES, FRENCH_FACTS, FRENCH_PRODUCTS } from "@/lib/demo/french";
import { demoTranslations, TOYS_PRODUCT_NAMES } from "@/lib/demo/product-names";
import { measureIn } from "@/lib/demo/measures";
import { FLOWER_PRODUCTS } from "@/lib/demo/flowers";
import { formatCents } from "@/lib/catalog/money";
import { offerLabel } from "@/lib/catalog/offers";
import { payMessage, payWords } from "@/lib/catalog/pay-words";
import { appCodeEmail } from "@/lib/email/app-user-emails";
import { autoText } from "@/lib/hosted/auto-notifications";
import { deliveryDayLabel } from "@/lib/selling/delivery";
import nextConfig from "../../next.config";
import savedVersions from "@/lib/i18n/more/versions.json";
import { SENSES } from "@/lib/i18n/builtin/senses";
import { withServedScreens } from "@/lib/pages/served-words";
import { renderReceiptPdf } from "@/lib/receipts/pdf";
import { giftBeginningsIn, GIFT_OCCASIONS, GIFT_STARTERS } from "@/lib/selling/gift-starters";
import { APP_WORDS } from "@/lib/studio/app-words";
// @ts-expect-error A plain ES module script, without types.
import { versions } from "../../scripts/more-version.mjs";
// @ts-expect-error A plain ES module script, without types.
import { moreFile, moreStrings } from "../../scripts/app-strings.mjs";
import { writtenKeys } from "./written-words";

/** 307 The languages after French: every text has its translation in each, with its places, and what the code writes is filled in the language's own way. */

/** Text in letters of its own script; the Latin ones only differ from the English. */
const SCRIPT: Record<string, RegExp> = { hi: /[\u0900-\u097f]/, ur: /[\u0600-\u06ff]/, ru: /[\u0400-\u04ff]/, uk: /[\u0400-\u04ff]/, zh: /[\u4e00-\u9fff]/, ko: /[\uac00-\ud7a3]/, ja: /[\u3040-\u30ff\u4e00-\u9fff]/ };
const words = (text: string) => /\p{L}/u.test(text.replace(/\{\w+\}/g, ""));
const places = (text: string) => text.match(/\{\w+\}/g)?.sort() ?? [];

describe("307 every text in every language", () => {
  it("offers them all", () => {
    expect(BUILT_IN_LANGUAGES).toEqual(["en", "ar", "tr", "fr", ...MORE_LANGS]);
  });

  it("the app's own strings, valid, and copied from its files", () => {
    for (const lang of MORE_LANGS) {
      const missing = APP_STRINGS.filter((s) => !builtInString(s, lang)?.trim()).map((s) => s.key);
      expect(missing, lang).toEqual([]);
      const wrong = APP_STRINGS.flatMap((s) => checkTranslation(s.en, builtInString(s, lang)!, s.placeholders ?? {}).errors.map((e) => `${s.key}: ${e}`));
      expect(wrong, lang).toEqual([]);
      expect(readFileSync(moreFile(lang), "utf8") === moreStrings(lang), `node scripts/app-strings.mjs (${lang})`).toBe(true);
      expect(stringPack(undefined, lang).strings.tabHome, lang).toBeTruthy();
    }
  });

  it("the pages' texts, Studio's words and the API's messages", () => {
    const texts = [...new Set([...yallappPageTexts(), ...Object.keys(PAGE_TEXTS_AR), ...Object.keys(PAGE_TEXTS_FR), ...Object.values(APP_WORDS.en)])].filter((t) => hasWords(t) && words(t));
    for (const lang of MORE_LANGS) {
      expect(texts.filter((t) => builtInText(t, lang) === null), lang).toEqual([]);
      expect(Object.keys(SERVER_MESSAGES_AR).filter((t) => serverMessage(t, lang) === null), lang).toEqual([]);
    }
  });

  it("what the code writes to customers (pushes, emails, receipts, the payment page)", async () => {
    const keys = [...(await writtenKeys()), ...giftBeginningsIn("en"), ...Object.values(GIFT_OCCASIONS).map((o) => o.name.en), ...Object.values(GIFT_STARTERS).flatMap((l) => l.map((w) => w.en))];
    expect(keys.length).toBeGreaterThan(500);
    for (const lang of MORE_LANGS) expect(keys.filter((k) => moreText(k, lang) === null), lang).toEqual([]);
  }, 60_000);

  it("the demo shops' products, choices, facts and categories", () => {
    for (const lang of MORE_LANGS) {
      const demo = moreDemoWords(lang);
      expect([...Object.keys(FRENCH_PRODUCTS), ...FLOWER_PRODUCTS.map((p) => p.sku)].filter((sku) => !demo.products[sku]?.name || !demo.products[sku]?.description), lang).toEqual([]);
      for (const [name, english] of Object.entries({ choices: FRENCH_CHOICES, facts: FRENCH_FACTS, categories: FRENCH_CATEGORIES })) {
        expect(Object.keys(english).filter((w) => words(w) && !demo[name as "facts"][w]), `${lang} ${name}`).toEqual([]);
      }
    }
  });

  it("keeps every place and tag, and is in the language's own letters", () => {
    for (const lang of MORE_LANGS) {
      const all = moreWords(lang)!;
      const wrong: string[] = [];
      for (const [english, text] of [...Object.entries(all.pages), ...Object.entries(all.messages), ...Object.entries(all.words)]) {
        const plural = text.includes(", plural,");
        if (!plural && JSON.stringify(places(text)) !== JSON.stringify(places(english))) wrong.push(`places: ${english}`);
        if (JSON.stringify(text.match(/<\/?[a-z0-9]+[^>]*>/g)) !== JSON.stringify(english.match(/<\/?[a-z0-9]+[^>]*>/g))) wrong.push(`tags: ${english}`);
        if (/^\[[^\]]*\]$/.test(english) && !/^\[[^\]]*\]$/.test(text)) wrong.push(`brackets: ${english}`);
        if (SCRIPT[lang] && (english.replace(/\{\w+\}|<[^>]*>/g, "").match(/\b[a-z]{4,}\b/g)?.length ?? 0) > 2 && !SCRIPT[lang]!.test(text)) wrong.push(`letters: ${english}`);
      }
      expect(wrong, lang).toEqual([]);
    }
    expect(savedVersions, "node scripts/more-version.mjs").toEqual(versions());
  });
});

describe("307 words made from the English", () => {
  it("fills in what a function was given, by what it says and not by what it looks at", () => {
    const sent = everyLang({ en: (n: string, late: string) => (late === "1" ? `Your order ${n} is late` : "Your order was cancelled."), ar: () => "", tr: () => "", fr: () => "" });
    // Not in the dictionary: English, filled in.
    expect(sent.de("12", "1")).toBe("Your order 12 is late");
    expect(sent.de("12", "")).toBe(moreText("Your order was cancelled.", "de"));
    // A loop over the four written languages stays one.
    expect(Object.keys(sent)).toEqual(["en", "ar", "tr", "fr"]);
  });

  it("tells a customer in their language", () => {
    expect(autoText("order_update", "de", { number: "12", status: "shipped" }).title).toContain("12");
    const moved = autoText("order_update", "ru", { number: "12", status: "postponed", date: "2026-11-20", slot: "10:00–13:00", reason: "weather" });
    expect(moved.body).toContain(deliveryDayLabel("2026-11-20", "ru"));
    expect(moved.body).toMatch(/[\u0400-\u04ff]/);
    expect(moved.body).not.toMatch(/weather|Your/);
    expect(payWords("ja").thankYou).toMatch(/[\u3040-\u30ff]/);
    expect(payMessage("Enter your city.", "ko")).toMatch(/[\uac00-\ud7a3]/);
    expect(appCodeEmail({ lang: "uk", appName: "Leqaa", logoUrl: null, brand: "#8E2445" }, { code: "123456", minutes: 10 }).subject).toContain("123456");
    for (const lang of MORE_LANGS) {
      const offer = offerLabel({ buy: 2, get: 1, percent: 100 }, lang);
      expect(offer, lang).toContain("2");
      expect(offer, lang).not.toMatch(/Buy|\{/);
    }
  });

  it("writes sums and measures the language's way, with Latin digits", () => {
    expect(formatCents(1_234_50, "EUR", "de").replace(/\s/g, " ")).toBe("1.234,50 €");
    expect(formatCents(1_234_50, "EUR", "ru").replace(/\s/g, " ")).toBe("1 234,50 €");
    expect(formatCents(1_234_50, "USD", "ur")).toMatch(/1,234\.50/);
    expect(formatCents(1_234_50, "INR", "hi")).toBe("₹1,234.50");
    expect(measureIn("2.3 kg", "de")).toBe("2,3 kg");
    expect(measureIn("2.3 kg", "ru")).toBe("2,3 кг");
    expect(measureIn("80 × 80 cm", "ja")).toBeNull();
  });

  it("gives a demo's product every language, and an owner's shop started like it only the four", () => {
    const [sku] = Object.keys(TOYS_PRODUCT_NAMES);
    expect(Object.keys(demoTranslations(true, TOYS_PRODUCT_NAMES, sku!)!).sort()).toEqual(["ar", "tr", "fr", ...MORE_LANGS].sort());
    expect(Object.keys(demoTranslations(false, TOYS_PRODUCT_NAMES, sku!)!).sort()).toEqual(["ar", "fr", "tr"]);
  });

  it("says a word with two senses rightly in each, in French too", () => {
    const screens = { places: [{ en: "Home", ar: APP_WORDS.ar.rideHome, tr: "Ev" }, { en: "Home", ar: APP_WORDS.ar.tabHome, tr: "Ana sayfa" }] };
    const { places } = withServedScreens(screens, ["en", "fr", ...MORE_LANGS]) as { places: Record<string, string>[] };
    expect([places[0]!.fr, places[1]!.fr]).toEqual(["Domicile", "Accueil"]);
    for (const lang of MORE_LANGS) expect(places[0]![lang], lang).not.toBe(places[1]![lang]);
    for (const words of Object.values(SENSES)) expect(Object.keys(words)).toEqual(["fr", ...MORE_LANGS]);
  });

  it("draws a receipt in every script, with the fonts it needs alone", async () => {
    const paper = async (lang: (typeof MORE_LANGS)[number]) => {
      const name = payWords(lang).thankYou;
      const party = { label: name, name, lines: [name] };
      return renderReceiptPdf({ lang, title: name, numberLine: "#1", headerLines: [], seller: party, buyer: party, status: { label: name, tone: "paid" }, facts: [], columns: { item: name, quantity: "×", amount: name }, items: [{ name, amount: "₺485.00" }], totals: [{ label: name, value: "₺485.00" }], payment: { label: name, rows: [] }, notes: [], footer: name, accent: "#E8590C", meta: { title: name, author: name } });
    };
    const fonts = { hi: "NotoSansDevanagari", ru: "IBMPlexSans", uk: "IBMPlexSans", zh: "NotoSansSC", ko: "NotoSansKR", ja: "NotoSansJP", ur: "IBMPlexSansArabic", de: "BricolageGrotesque", es: "BricolageGrotesque" };
    for (const lang of MORE_LANGS) {
      const used = [...new Set((await paper(lang)).toString("latin1").match(/\/FontName \/[A-Z]+\+([A-Za-z]+)/g)?.map((f) => f.split("+")[1]!) ?? [])];
      expect(used.some((f) => f.startsWith(fonts[lang])), `${lang}: ${used}`).toBe(true);
      expect(used.length, `${lang}: ${used}`).toBeLessThan(4);
    }
  }, 30_000);

  it("keeps the dictionaries out of the browser", () => {
    const pkg = JSON.parse(readFileSync(join(__dirname, "../../package.json"), "utf8"));
    expect(pkg.imports["#more-words"].browser).toBe("./src/lib/i18n/more/none.ts");
  });

  it("keeps every dictionary in the server function, where it is read from disk", () => {
    const included = nextConfig.outputFileTracingIncludes!["/**"]!;
    for (const kind of ["words", "app", "demo"]) for (const lang of MORE_LANGS) expect(included.some((glob) => matchesGlob(`src/lib/i18n/more/${kind}/${lang}.json`, glob.replace("./", ""))), `${kind} ${lang}`).toBe(true);
  });
});
