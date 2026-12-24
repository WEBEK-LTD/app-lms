import { existsSync, readdirSync, readFileSync } from "node:fs";
import { mkdtemp, readdir, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import type { ReactNode } from "react";
import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";
import { accountCountry, countryOfNumber } from "@/lib/account/country";
import { registerClient } from "@/lib/auth/accounts";
import { MemoryStore } from "@/lib/data/memory";
import type { Client, DesignerPayout, PlanPayment, User } from "@/lib/data/types";
import { CACHED_PAGES } from "@/lib/geo-vary";
import { NOW } from "./helpers";

/**
 * 294.8-294.10 Whose WhatsApp number of ours is shown: a public page never
 * reads where the visitor is (Netlify keeps one copy of it for everyone, and
 * the browser picks), the signed-in pages go by the account's country, the
 * request's, then the account's own WhatsApp number, and a list of the three
 * starts with the account's own. And a new account's country, which is never
 * our reverse proxy's.
 */

class Redirected extends Error {
  constructor(readonly url: string) {
    super(`redirect ${url}`);
  }
}

const SECRET = "proxy-secret-0123456789-0123456789-abcd";
process.env.TRUSTED_PROXY_SECRET = SECRET;
process.env.YALLAPP_BLOBS_DIR = path.join(tmpdir(), "phase294-own-number");

const state: { store: MemoryStore; headers: Record<string, string>; cookies: Map<string, string> } = { store: new MemoryStore(), headers: {}, cookies: new Map() };

vi.mock("@/lib/data", () => ({ getStore: async () => state.store }));
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) => (state.cookies.has(name) ? { name, value: state.cookies.get(name)! } : undefined),
    set: (name: string, value: string) => void state.cookies.set(name, value),
    delete: (name: string) => void state.cookies.delete(name),
    has: (name: string) => state.cookies.has(name),
    getAll: () => [...state.cookies].map(([name, value]) => ({ name, value })),
  }),
  headers: async () => new Headers(state.headers),
}));
vi.mock("next/navigation", async (original) => ({
  ...(await original<object>()),
  redirect: (url: string) => {
    throw new Redirected(url);
  },
  useRouter: () => ({ refresh: () => undefined }),
  usePathname: () => "/",
  useParams: () => ({}),
  useSearchParams: () => new URLSearchParams(),
}));

const { signUpAction } = await import("@/app/actions/auth");
const { startSession } = await import("@/lib/auth/session");
const { getContact, getVisitorContact } = await import("@/lib/contact");
const { sendTemplate } = await import("@/lib/email/send");
const { planReceiptDocument } = await import("@/lib/receipts/service");
const { payoutReceipt } = await import("@/lib/studio-market/payout-receipt");
const { DEFAULT_CONTACT } = await import("@/lib/contact");
const { clearPlatformSettingsCache } = await import("@/lib/settings/platform");
const { HomePage } = await import("@/site/home");
const { PricingPage } = await import("@/site/pricing");
const { StudioPage, StudioDemoPage } = await import("@/site/studio");
const { StoryPage } = await import("@/site/story/page");
const { DemoPage } = await import("@/site/demo");
const { CourierPage } = await import("@/site/courier-page");
const { TemplatesPage } = await import("@/site/templates");
const { BlackFridayPage } = await import("@/site/occasions/black-friday");
const { NewYearPage } = await import("@/site/occasions/new-year");
const { LifetimePage } = await import("@/site/app-builder");
const { renderToReadableStream } = await import("react-dom/server");

const INTERNATIONAL = "+1 623 887 5265";
const TURKIYE = "+90 541 847 79 76";
const EGYPT = "+20 104 256 0010";

const geo = (code: string) => Buffer.from(JSON.stringify({ country: { code } })).toString("base64");
/** A request through our reverse proxy as it is today: it names the visitor's address and says nothing about the country; Netlify looked up the proxy itself. */
const PROXIED = { "x-yallapp-proxy-secret": SECRET, "x-yallapp-client-ip": "41.33.0.7", "x-forwarded-for": "95.217.96.219", "x-nf-geo": geo("FI") };

let n = 0;
async function account(whatsapp: string, country: string | null = null): Promise<{ user: User; client: Client }> {
  n += 1;
  return registerClient(state.store, { name: "Mona Hassan", email: `mona-${n}@cafe.test`, whatsapp, siteUrl: "", password: null, country }, NOW);
}

beforeEach(() => {
  state.store = new MemoryStore();
  state.headers = {};
  state.cookies.clear();
  clearPlatformSettingsCache();
});
afterAll(() => {
  delete process.env.TRUSTED_PROXY_SECRET;
});

describe("294.8 a public page never reads where the visitor is", () => {
  const PAGES: Record<string, () => Promise<ReactNode> | ReactNode> = {
    home: () => HomePage({ lang: "en" }),
    pricing: () => PricingPage({ lang: "en" }),
    "Studio's page": () => StudioPage({ lang: "en" }),
    "a Studio story": () => StoryPage({ lang: "en", id: "school" }),
    "the demos": () => DemoPage({ lang: "en" }),
    "Studio's demos": () => StudioDemoPage({ lang: "en" }),
    "the courier's page": () => CourierPage({ lang: "en" }),
    "the templates": () => TemplatesPage({ lang: "en", params: {} }),
    "Black Friday": () => BlackFridayPage({ lang: "en" }),
    "New Year": () => NewYearPage({ lang: "en" }),
    "the lifetime page": () => LifetimePage({ lang: "en" }),
  };
  const VISITORS: Record<string, Record<string, string>> = {
    "from Egypt, straight to Netlify": { "x-nf-geo": geo("EG"), "accept-language": "ar-EG,ar;q=0.9" },
    "from Türkiye, straight to Netlify": { "x-nf-geo": geo("TR"), "accept-language": "tr-TR,tr;q=0.9" },
    "through our proxy": PROXIED,
    "through our proxy that knows the country": { ...PROXIED, "x-yallapp-client-country": "EG" },
    "with nothing": {},
  };

  async function html(node: ReactNode): Promise<string> {
    let failure: unknown = null;
    const stream = await renderToReadableStream(node, { onError: (e) => void (failure ??= e) });
    await stream.allReady;
    const text = await new Response(stream).text();
    if (failure) throw failure;
    return text;
  }

  it.each(Object.keys(PAGES))("%s is the same for everyone, its WhatsApp links the international one's until the browser says where it is", async (page) => {
    const made: Record<string, string> = {};
    for (const [visitor, headers] of Object.entries(VISITORS)) {
      state.headers = headers;
      // Everything a request may keep (React's cache is per request, the settings' for a minute).
      clearPlatformSettingsCache();
      made[visitor] = await html(await PAGES[page]!());
    }
    const first = made["with nothing"]!;
    for (const [visitor, out] of Object.entries(made)) expect(out === first, `${page} ${visitor}`).toBe(true);
    // Türkiye's and Egypt's numbers only where the three are listed; a page's own link is there too, in its header, buttons or footer.
    const links = (region: string) => first.split(`data-whatsapp="${region}"`).length - 1;
    expect(links("egypt"), page).toBe(links("turkiye"));
    expect(links("international"), page).toBeGreaterThan(links("egypt"));
  }, 120_000);

  it("nothing on the website asks for the visitor's country, but Yallapp's own card, which no cache keeps", () => {
    const asks = /\b(getVisitorContact|visitorCountry|countryFromHeaders)\b/;
    const files = ["src/site", "src/components"].flatMap((root) =>
      readdirSync(root, { recursive: true, withFileTypes: true })
        .filter((f) => f.isFile() && /\.tsx?$/.test(f.name))
        .map((f) => path.join(f.parentPath, f.name)),
    );
    const pages = CACHED_PAGES.map((p) => p.replace(/^\/(ar|tr)(?=\/|$)/, "/[lang]").replace(/:(\w+)/g, "[$1]")).map((p) => path.join("src/app", p, "page.tsx"));
    for (const page of pages) expect(existsSync(page), page).toBe(true);
    expect([...files, ...new Set(pages)].filter((file) => asks.test(readFileSync(file, "utf8")))).toEqual(["src/site/card/load.ts"]);
    expect(CACHED_PAGES.some((p) => p.includes("card"))).toBe(false);
  });

  it("the shared contact details give the international number whoever asks", async () => {
    state.headers = { "x-nf-geo": geo("EG") };
    expect(await getContact()).toMatchObject({ whatsappDisplay: INTERNATIONAL, email: "info@yallapp.com.tr" });
  });
});

describe("294.8 the country of a phone number", () => {
  it("is its country code's, for a real number written with it", () => {
    for (const [phone, country] of [
      ["+20 104 256 0010", "EG"],
      ["+90 541 847 79 76", "TR"],
      ["905418477976", "TR"],
      ["201042560010", "EG"],
      ["+966 55 123 4567", "SA"],
      ["+965 5000 1234", "KW"],
      ["+44 7712 345678", "GB"],
      ["+1 623 887 5265", "US"],
      ["+1 416 555 0123", "CA"],
    ] as const) {
      expect(countryOfNumber(phone), phone).toBe(country);
    }
  });

  it("isn't guessed from a number that may be written as at home", () => {
    // Türkiye's 535 and 532 would be Cuba's +53, a German mobile a Texan number.
    for (const phone of ["5351234567", "535 123 45 67", "5321234567", "15123456789", "13812345678", "81234567890", "1042560010", "0535 123 45 67", "0104 256 0010", "+999 12345678", "+20 12", "+", "", "not a number", null, undefined]) {
      expect(countryOfNumber(phone), String(phone)).toBeNull();
    }
  });

  it("stands in for an account's country only when it has none", () => {
    expect(accountCountry({ country: "DE", whatsapp: "+201042560010" })).toBe("DE");
    expect(accountCountry({ country: null, whatsapp: "+201042560010" })).toBe("EG");
    expect(accountCountry({ country: "", whatsapp: "+905418477976" })).toBe("TR");
    expect(accountCountry({ country: null, whatsapp: "5351234567" })).toBeNull();
    expect(accountCountry(null)).toBeNull();
  });
});

describe("294.8 a new account's country", () => {
  async function signUp(whatsapp: string, headers: Record<string, string>): Promise<string | null | undefined> {
    n += 1;
    const email = `new-${n}@cafe.test`;
    state.headers = headers;
    const form = new FormData();
    for (const [name, value] of Object.entries({ name: "Mona Hassan", email, whatsapp, siteUrl: "", password: "a-long-password-1", terms: "on" })) form.set(name, value);
    await expect(signUpAction({}, form)).rejects.toMatchObject({ url: "/start" });
    const user = await state.store.getUserByEmail(email);
    return (await state.store.getClientByUserId(user!.id))!.country;
  }

  it("is never our proxy's: its own word, Netlify's about the visitor, else the WhatsApp number's", async () => {
    expect(await signUp("+20 104 256 0010", PROXIED)).toBe("EG");
    expect(await signUp("+90 541 847 79 76", PROXIED)).toBe("TR");
    // Netlify looked up the visitor's own address, and the proxy's own word comes before that.
    expect(await signUp("+20 104 256 0010", { ...PROXIED, "x-forwarded-for": "41.33.0.7, 95.217.96.219", "x-nf-geo": geo("DE") })).toBe("DE");
    expect(await signUp("+20 104 256 0010", { ...PROXIED, "x-yallapp-client-country": "SA" })).toBe("SA");
  });

  it("stays empty when neither says", async () => {
    expect(await signUp("5351234567", PROXIED)).toBeNull();
    expect(await signUp("5351234567", {})).toBeNull();
  });

  it("is the request's, as before, for someone who came straight to Netlify", async () => {
    expect(await signUp("+20 104 256 0010", { "x-nf-geo": geo("TR") })).toBe("TR");
    expect(await signUp("+20 104 256 0010", { "x-country": "SA" })).toBe("SA");
  });
});

describe("72, 294.8 the number on the signed-in pages", () => {
  /** What someone signed in to this account sees, on a request with these headers. */
  async function shown(who: { user: User } | null, headers: Record<string, string>): Promise<string> {
    state.cookies.clear();
    if (who) await startSession(who.user);
    state.headers = headers;
    return (await getVisitorContact()).whatsappDisplay;
  }

  it("is the account's country's, then the request's, then the account's own WhatsApp number's, else the international one", async () => {
    const turkish = await account("+20 100 123 4567", "TR");
    expect(await shown(turkish, { "x-nf-geo": geo("EG") })).toBe(TURKIYE);
    // An account with no country yet.
    const egyptian = await account("+20 100 123 4567");
    expect(await shown(egyptian, { "x-nf-geo": geo("TR") })).toBe(TURKIYE);
    expect(await shown(egyptian, PROXIED)).toBe(EGYPT);
    expect(await shown(await account("+44 7712 345678"), PROXIED)).toBe(INTERNATIONAL);
    expect(await shown(null, PROXIED)).toBe(INTERNATIONAL);
    expect(await shown(null, { "x-nf-geo": geo("EG") })).toBe(EGYPT);
  });
});

describe("294.10 the account's own number first where the three are listed", () => {
  const order = (text: string) => [INTERNATIONAL, TURKIYE, EGYPT].sort((a, b) => text.indexOf(a) - text.indexOf(b));
  /** The mark that keeps a number's digits in order in Arabic text. */
  const plain = (text: string) => text.replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, "");

  async function receipt(client: Client, lang: "en" | "ar" | "tr"): Promise<string> {
    const payment = { id: crypto.randomUUID(), clientId: client.id, appId: null, plan: "growth", months: 12, status: "paid", amountCents: 150_000, currency: "EGP", createdAt: NOW, paidAt: NOW } as unknown as PlanPayment;
    const document = await planReceiptDocument(state.store, payment, lang);
    return plain(document!.seller.lines.join("\n"));
  }

  it("on the plans' receipts: the payer's country, else its WhatsApp number's, else the language's order", async () => {
    const { client: turkish } = await account("+20 100 123 4567", "TR");
    expect(order(await receipt(turkish, "en"))).toEqual([TURKIYE, INTERNATIONAL, EGYPT]);
    expect(order(await receipt(turkish, "ar"))).toEqual([TURKIYE, EGYPT, INTERNATIONAL]);
    const { client: egyptian } = await account("+20 100 123 4567");
    expect(order(await receipt(egyptian, "en"))).toEqual([EGYPT, INTERNATIONAL, TURKIYE]);
    const { client: british } = await account("+90 541 847 79 76", "GB");
    expect(order(await receipt(british, "tr"))).toEqual([INTERNATIONAL, TURKIYE, EGYPT]);
    const { client: unknown } = await account("5351234567");
    expect(order(await receipt(unknown, "en"))).toEqual([INTERNATIONAL, TURKIYE, EGYPT]);
    expect(order(await receipt(unknown, "tr"))).toEqual([TURKIYE, EGYPT, INTERNATIONAL]);
  });

  it("on a designer's payout receipt", () => {
    const payout = { id: crypto.randomUUID(), designerId: "d1", period: "2026-11", amountCents: 30_000, status: "sent", payeeName: "Nur Demir", bankName: "Ziraat", accountHint: "TR33 •••• 1326", bankReference: "SWIFT-1", sentOn: "2026-12-03", createdAt: NOW } as unknown as DesignerPayout;
    const seller = (country?: string | null) => plain(payoutReceipt({ lang: "en", payout, designer: { name: "Studio Nur" }, contact: DEFAULT_CONTACT, invoiceLines: [], country }).seller.lines.join("\n"));
    expect(order(seller("EG"))).toEqual([EGYPT, INTERNATIONAL, TURKIYE]);
    expect(order(seller())).toEqual([INTERNATIONAL, TURKIYE, EGYPT]);
  });

  it("in the emails to an account's owner; anyone else's go by the language", async () => {
    const dir = await mkdtemp(path.join(tmpdir(), "yallapp-294-mail-"));
    process.env.YALLAPP_MAIL_DIR = dir;
    try {
      const { user: byCountry } = await account("+44 7712 345678", "TR");
      const { user: byNumber } = await account("+20 100 123 4567");
      const values = { name: "Mona", date: "24 Dec 2026", account_url: "https://yallapp.test/dashboard/account" };
      for (const to of [byCountry.email, byNumber.email, "someone@else.test"]) await sendTemplate("two_step_on", to, values);
      const mails = await Promise.all((await readdir(dir)).map(async (f) => JSON.parse(await readFile(path.join(dir, f), "utf8")) as { to: string; text: string; html: string }));
      const of = (to: string) => mails.find((m) => m.to === to)!;
      expect(mails).toHaveLength(3);
      for (const part of ["text", "html"] as const) {
        expect(order(plain(of(byCountry.email)[part])), part).toEqual([TURKIYE, INTERNATIONAL, EGYPT]);
        expect(order(plain(of(byNumber.email)[part])), part).toEqual([EGYPT, INTERNATIONAL, TURKIYE]);
        expect(order(plain(of("someone@else.test")[part])), part).toEqual([INTERNATIONAL, TURKIYE, EGYPT]);
      }
    } finally {
      delete process.env.YALLAPP_MAIL_DIR;
      await rm(dir, { recursive: true, force: true });
    }
  });
});
