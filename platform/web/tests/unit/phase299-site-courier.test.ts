import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryStore } from "@/lib/data/memory";
import { clearPublishedSitePages } from "@/lib/site-editor/published";
import { html } from "./phase281-template-harness";

/**
 * 299.15 Yallapp Courier's page: the app's own screens in the page's
 * language (one was a company's own app, and every one was in English), and
 * how a delivery company starts with its couriers, with the delivery app and
 * Studio's plans to go on to.
 */

const store = new MemoryStore();
vi.mock("@/lib/data", () => ({ getStore: async () => store }));
vi.mock("next/headers", () => ({
  cookies: async () => ({ get: () => undefined, set: () => undefined, delete: () => undefined, has: () => false, getAll: () => [] }),
  headers: async () => new Headers({ "x-country": "TR" }),
}));
vi.mock("next/navigation", async (original) => ({ ...(await original<object>()), useRouter: () => ({ refresh: () => undefined }), usePathname: () => "/", useParams: () => ({}), useSearchParams: () => new URLSearchParams() }));

const { CourierPage } = await import("@/site/courier-page");
const { WORDS, courierWords } = await import("@/site/courier-sections");

const LANGS = ["en", "ar", "tr"] as const;
type L = (typeof LANGS)[number];
const ending = (lang: L) => (lang === "en" ? "" : `-${lang}`);

beforeEach(() => clearPublishedSitePages());

describe("299.15 Yallapp Courier's page", () => {
  it("shows the app's own screens in the page's language", async () => {
    for (const lang of LANGS) {
      const page = await html(await CourierPage({ lang }));
      const shown = [...page.matchAll(/src="(\/screens\/[^"]+)"[^>]*alt="([^"]*)"|alt="([^"]*)"[^>]*src="(\/screens\/[^"]+)"/g)].map((m) => ({ src: m[1] ?? m[4]!, alt: m[2] ?? m[3]! }));
      // Two in the opening, four on their own; all of them this app's, in this language, each a file that is there.
      expect(shown.map((s) => s.src)).toEqual(["jobs", "take", "companies", "waiting", "take", "job"].map((shot) => `/screens/courier-${shot}${ending(lang)}.webp`));
      for (const s of shown) {
        expect(existsSync(resolve(process.cwd(), `public${s.src}`)), s.src).toBe(true);
        expect(s.alt).toContain("Yallapp Courier");
      }
      expect(page).not.toMatch(/sahm-courier|delivery-courier/);
    }
  });

  it("tells a company how to start, and leads on to the delivery app and Studio's plans", async () => {
    for (const lang of LANGS) {
      const page = await html(await CourierPage({ lang }));
      const company = /<section[^>]*data-courier-company=""[\s\S]*?<\/section>/.exec(page)?.[0] ?? "";
      expect(company.match(/<li /g)).toHaveLength(3);
      const at = lang === "en" ? "" : `/${lang}`;
      expect(company).toContain(`href="${at}/yallapp-studio/delivery"`);
      expect(company).toContain(`href="${at}/pricing#studio"`);
    }
  });

  it("has the same words in the three languages", async () => {
    const shape = async (lang: L) => Object.fromEntries(Object.entries(await courierWords(lang)).map(([section, words]) => [section, Object.keys(words)]));
    for (const lang of ["ar", "tr"] as const) {
      expect(await shape(lang)).toEqual(await shape("en"));
      expect(WORDS[lang].company).toHaveLength(WORDS.en.company.length);
    }
    expect(JSON.stringify(WORDS.tr)).not.toMatch(/’|yayımla/);
  });
});
