import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { registerClient } from "@/lib/auth/accounts";
import { companyNotice, LEGAL_COMPANY, legalLine } from "@/lib/company";
import { MemoryStore } from "@/lib/data/memory";
import { LANGS, type Lang } from "@/i18n/config";
import { agencyHostRedirect } from "@/proxy";
import { NOW } from "./helpers";

/**
 * 292.11 The sign-in, code, sign-up and password pages have the site's small
 * footer: it names the company that runs Yallapp, with its number, in each
 * language. At a white-labelled agency's address the same pages have the
 * agency's brand and nothing of Yallapp's: no footer, no company.
 */

const SECRET = "a-proxy-secret-of-at-least-32-characters";
const DOMAIN = "apps.nile.test";
const state = { store: new MemoryStore(), headers: new Headers() };

vi.mock("@/lib/data", () => ({ getStore: async () => state.store }));
vi.mock("next/headers", () => ({
  cookies: async () => ({ get: () => undefined, set: () => undefined, delete: () => undefined, has: () => false, getAll: () => [] }),
  headers: async () => state.headers,
}));
vi.mock("next/navigation", async (original) => ({ ...(await original<object>()), useRouter: () => ({ refresh: () => undefined }), usePathname: () => "/sign-in", useParams: () => ({}) }));

const { ForgotPasswordPage, ResetPasswordPage, SignInPage, SignUpPage, TwoStepPage } = await import("@/site/auth");
const { renderToReadableStream } = await import("react-dom/server");

async function html(node: ReactNode): Promise<string> {
  let failure: unknown = null;
  const stream = await renderToReadableStream(node, { onError: (e) => void (failure ??= e) });
  await stream.allReady;
  const text = await new Response(stream).text();
  if (failure) throw failure;
  return text;
}
/** The words a page shows: without its tags, scripts and the invisible marks around Latin words. */
const words = (page: string) =>
  page
    .replace(/<(script|style)[\s\S]*?<\/\1>/g, "")
    .replace(/<[^>]+>/g, "")
    .replace(/&#x27;/g, "'")
    .replace(/[\u2066\u2069]/g, "");
const footerOf = (page: string) => /<footer[\s\S]*<\/footer>/.exec(page)?.[0] ?? "";

/** The pages an agency's clients open at its address too, and the one only we serve. */
const SIGN_IN_PAGES: Record<string, (lang: Lang) => Promise<ReactNode>> = {
  "sign-in": (lang) => SignInPage({ lang }),
  "sign-in/code": (lang) => TwoStepPage({ lang }),
  "forgot-password": (lang) => ForgotPasswordPage({ lang }),
  "reset-password": (lang) => ResetPasswordPage({ lang, token: undefined }),
};
const PAGES = { ...SIGN_IN_PAGES, "sign-up": (lang: Lang) => SignUpPage({ lang }) };

beforeEach(() => {
  state.store = new MemoryStore();
  state.headers = new Headers({ host: "yallapp.netlify.app" });
  vi.stubEnv("TRUSTED_PROXY_SECRET", SECRET);
});
afterEach(() => vi.unstubAllEnvs());

/** A request to an agency's own domain, live and with its brand set, through our proxy. */
async function atAgency() {
  const { client } = await registerClient(state.store, { name: "Nile Studio", email: "boss@studio.test", whatsapp: "+905446731942", siteUrl: "", password: null }, NOW);
  const agency = (await state.store.createAgency({ clientId: client.id, name: "Nile Studio", status: "active", tier: "tier_2", discountBp: null, noContact: false }, NOW))!;
  await state.store.setAgencyAddress(agency.id, { domain: DOMAIN }, NOW);
  await state.store.updateAgency(agency.id, { domainLive: true, brand: { name: "Nile Apps", logoAssetId: null, colour: "#0A7C66", supportWhatsapp: "201001112222", supportEmail: null } }, NOW);
  state.headers = new Headers({ host: "yallapp.netlify.app", "x-yallapp-host": DOMAIN, "x-yallapp-proxy-secret": SECRET });
}

describe("292.11 the small footer of the sign-in, sign-up and password pages", () => {
  it.each(Object.keys(PAGES))("names the company and its number on /%s, in every language", async (path) => {
    for (const lang of LANGS) {
      const footer = words(footerOf(await html(await PAGES[path as keyof typeof PAGES](lang))));
      expect(footer, lang).toContain(legalLine());
      expect(footer, lang).toContain(LEGAL_COMPANY.name);
      expect(footer, lang).toContain(LEGAL_COMPANY.number);
      // The website's own words, short: its registered office is on the main footer and the legal pages.
      expect(companyNotice(lang).startsWith(companyNotice(lang, { office: false })), lang).toBe(true);
      expect(footer, lang).toContain(words(companyNotice(lang, { office: false })));
      expect(footer, lang).not.toContain(LEGAL_COMPANY.office);
    }
  });

  it.each(Object.keys(SIGN_IN_PAGES))("shows nothing of Yallapp's on /%s at an agency's address", async (path) => {
    await atAgency();
    for (const lang of LANGS) {
      const page = await html(await SIGN_IN_PAGES[path]!(lang));
      expect(page, lang).toContain('data-brand="agency"');
      expect(words(page), lang).toContain("Nile Apps");
      expect(footerOf(page), lang).toBe("");
      expect(words(page), lang).not.toMatch(/yallapp/i);
      expect(page, lang).not.toContain(LEGAL_COMPANY.number);
    }
    // The same header without our proxy's secret is only a visitor's: our own page, with the company.
    state.headers.delete("x-yallapp-proxy-secret");
    const ours = await html(await SIGN_IN_PAGES[path]!("en"));
    expect(ours).not.toContain('data-brand="agency"');
    expect(words(footerOf(ours))).toContain(LEGAL_COMPANY.name);
  });

  it("never serves the pages that always have it at an agency's address: signing up, becoming a designer", () => {
    for (const path of ["/sign-up", "/designer/join"]) expect(agencyHostRedirect(path), path).toBe("/sign-in");
    expect(agencyHostRedirect("/ar/sign-up")).toBe("/ar/sign-in");
    expect(agencyHostRedirect("/tr/sign-up")).toBe("/tr/sign-in");
  });
});
