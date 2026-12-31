import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import { PAY_WORDS } from "@/content/paypal-words";
import { TRIAL_WORDS } from "@/content/trial-words";
import { LANGS } from "@/i18n/config";
import { messagesFor } from "@/i18n";
import { faqMarkdown } from "@/lib/content/site";
import { MemoryStore } from "@/lib/data/memory";
import { FAQ } from "@/lib/marketing";
import { clearPlatformSettingsCache } from "@/lib/settings/platform";
import { visitorsPayWith, withPaypal } from "@/lib/site-payments";

/**
 * 320 The website names PayPal for Yallapp's own plans only while a visitor
 * can pay with it: turned on, with its keys, and not test keys. Else plans
 * are paid by card through Stripe, or as arranged with our team.
 */

const state = vi.hoisted(() => ({ store: null as unknown }));
vi.mock("@/lib/data", () => ({
  getStore: async () => {
    if (!state.store) throw new Error("no database");
    return state.store;
  },
}));
vi.mock("next/headers", () => ({
  cookies: async () => ({ get: () => undefined, set: () => undefined, delete: () => undefined, has: () => false }),
  headers: async () => new Headers({ "x-country": "US" }),
}));
vi.mock("next/navigation", async (original) => ({ ...(await original<object>()), useRouter: () => ({ refresh: () => undefined, push: () => undefined }), usePathname: () => "/", useSearchParams: () => new URLSearchParams() }));

const { getSiteContent, getSiteContents } = await import("@/lib/content/get");
const { PricingPage } = await import("@/site/pricing");
const { renderToReadableStream } = await import("react-dom/server");

const NOW = new Date("2026-12-31T10:00:00Z");
const GUIDE = "doc-plans-and-billing";

async function setUp({ methods = ["stripe", "paypal"], paypal = "live" }: { methods?: ("stripe" | "paypal")[]; paypal?: "live" | "test" | null } = {}): Promise<MemoryStore> {
  const store = new MemoryStore();
  state.store = store;
  await store.setPlatformSetting("billing", { planProvider: "kashier", egpPerUsd: 50, methods }, "test", NOW);
  await store.setPlatformSetting("stripe", { secretKeyEncrypted: "sealed", webhookSecretEncrypted: "sealed", sandbox: false }, "test", NOW);
  if (paypal) await store.setPlatformSetting("paypal", { clientId: "id", secretEncrypted: "sealed", sandbox: paypal === "test", webhookId: null }, "test", NOW);
  clearPlatformSettingsCache();
  return store;
}

/** The pricing page's answers on paying and on a plan's end. */
async function pricingAnswers(lang: (typeof LANGS)[number]): Promise<string[]> {
  let failure: unknown = null;
  const page: ReactNode = await PricingPage({ lang });
  const stream = await renderToReadableStream(page, { onError: (error) => void (failure ??= error) });
  await stream.allReady;
  const html = await new Response(stream).text();
  if (failure) throw failure;
  return ["pay", "ends"].map((id) => new RegExp(`data-faq="${id}"[\\s\\S]*?</details>`).exec(html)![0].replace(/<[^>]+>/g, "").replace(/&#x27;/g, "'"));
}

/** Without it: no PayPal in the FAQ on paying, the guide or the pricing page, and Stripe and WhatsApp as before. */
async function saysCardOnly(): Promise<void> {
  for (const lang of LANGS) {
    const [faq, guide] = await getSiteContents(["faq", GUIDE], lang);
    for (const words of PAY_WORDS[lang]) {
      expect(`${faq!.entries}${guide!.body}`, lang).toContain(words.card);
      expect(`${faq!.entries}${guide!.body}`, lang).not.toContain(words.paypal);
    }
    expect(`${guide!.description}${guide!.body}`, lang).not.toContain("PayPal");
    expect((await getSiteContent("faq", lang)).entries, lang).toBe(faq!.entries);
    expect((await getSiteContent(GUIDE, lang)).body, lang).toBe(guide!.body);
    const [pay, ends] = await pricingAnswers(lang);
    expect(pay, lang).toMatch(/Stripe[\s\S]*WhatsApp/);
    expect(pay! + ends!, lang).not.toContain("PayPal");
  }
}

describe("320 PayPal on the website", () => {
  it("is named in the FAQ, the plans' guide and the pricing page while visitors can pay with it", async () => {
    const store = await setUp();
    expect(await visitorsPayWith(store, "paypal")).toBe(true);
    for (const lang of LANGS) {
      const [faq, guide] = await getSiteContents(["faq", GUIDE], lang);
      const [pay, ends, choose, renews] = PAY_WORDS[lang].map((words) => words.paypal);
      for (const said of [pay, ends]) expect(faq!.entries, lang).toContain(said);
      for (const said of [choose, renews]) expect(guide!.body, lang).toContain(said);
      expect((await getSiteContent("faq", lang)).entries, lang).toBe(faq!.entries);
      expect((await getSiteContent(GUIDE, lang)).body, lang).toBe(guide!.body);
      const said = await pricingAnswers(lang);
      expect(said[0], lang).toContain(pay);
      expect(said[1], lang).toContain(ends);
    }
  });

  it("isn't while it's off, without keys, or with test keys", async () => {
    for (const setting of [{ methods: ["stripe"] as "stripe"[] }, { paypal: null }, { paypal: "test" as const }]) {
      const store = await setUp(setting);
      expect(await visitorsPayWith(store, "paypal"), JSON.stringify(setting)).toBe(false);
      expect(await visitorsPayWith(store, "stripe"), JSON.stringify(setting)).toBe(true);
      await saysCardOnly();
    }
  });

  it("isn't when the database can't be read, as while the pages are built", async () => {
    state.store = null;
    clearPlatformSettingsCache();
    for (const lang of LANGS) {
      expect(`${(await getSiteContent(GUIDE, lang)).body}`, lang).not.toContain("PayPal");
      expect((await getSiteContents(["faq"], lang))[0]!.entries, lang).toContain(PAY_WORDS[lang][0]!.card);
    }
  });

  it("follows in a version the team saved with either words", async () => {
    const store = await setUp({ methods: ["stripe"] });
    await store.setSiteContent("faq", { entries: withPaypal("en", faqMarkdown(FAQ), true) }, "test", NOW);
    expect((await getSiteContent("faq")).entries).not.toContain(PAY_WORDS.en[0]!.paypal);
    expect((await getSiteContent("faq")).entries).toContain(PAY_WORDS.en[0]!.card);
  });

  it("has one place for each of its words, there and back", () => {
    for (const lang of LANGS) {
      const text = PAY_WORDS[lang].map((words) => words.card).join("\n");
      const said = PAY_WORDS[lang].map((words) => words.paypal).join("\n");
      expect(withPaypal(lang, text, true), lang).toBe(said);
      expect(withPaypal(lang, said, false), lang).toBe(text);
      expect(withPaypal(lang, said, true), lang).toBe(said);
      expect(withPaypal(lang, text, false), lang).toBe(text);
    }
  });

  it("isn't in the sentences that read right both ways: signing up, deleting an account, the trial's", async () => {
    await setUp();
    for (const lang of LANGS) {
      expect(messagesFor(lang).auth.next3Text, lang).not.toContain("PayPal");
      expect(JSON.stringify(TRIAL_WORDS[lang]), lang).not.toContain("PayPal");
      const [deleting] = await getSiteContents(["doc-account-security"], lang);
      expect(deleting!.body, lang).not.toContain("PayPal");
    }
  });
});
