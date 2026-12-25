import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { LANG_INFO, LANGS, type Lang } from "@/i18n/config";
import { messagesFor } from "@/i18n";
import { localePath } from "@/i18n/paths";
import { registerClient } from "@/lib/auth/accounts";
import { dashboardTextFor } from "@/lib/dashboard-words";
import type { Client, User } from "@/lib/data/types";
import { MemoryStore } from "@/lib/data/memory";
import { clearPublishedSitePages } from "@/lib/site-editor/published";
import { HOME_STUDIO_KINDS } from "@/lib/studio/home-kinds";
import { NOW } from "./helpers";

/**
 * 299.8 The website's words and small behaviours: "Become a designer" in the
 * language of the page that led to it, a way to message us from "page not
 * found", the sign-up page's way home and its number's hint, and the home
 * page's Studio kinds in the website's own Arabic.
 */

const state = {
  store: new MemoryStore(),
  user: null as User | null,
  client: null as Client | null,
  /** The `yallapp_lang` cookie, and the /ar or /tr of the address. */
  cookie: undefined as string | undefined,
  at: "en" as Lang,
};

class Redirected extends Error {
  constructor(readonly url: string) {
    super(`redirect ${url}`);
  }
}

vi.mock("@/lib/data", () => ({ getStore: async () => state.store }));
vi.mock("@/lib/auth/session", async (original) => ({
  ...(await original<object>()),
  getCurrentUser: async () => state.user,
  getClientContext: async () => (state.client ? { client: state.client } : null),
  clientFor: async () => ({ client: state.client, apps: [] }),
  contextCan: () => true,
  mayUseDashboard: () => true,
}));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn(), revalidateTag: vi.fn(), unstable_cache: (fn: unknown) => fn, refresh: vi.fn() }));
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) => (name === "yallapp_lang" && state.cookie ? { name, value: state.cookie } : undefined),
    set: () => undefined,
    delete: () => undefined,
    has: () => false,
    getAll: () => [],
  }),
  headers: async () => new Headers({ "x-country": "TR" }),
}));
vi.mock("next/navigation", async (original) => ({
  ...(await original<object>()),
  useRouter: () => ({ refresh: () => undefined }),
  usePathname: () => "/",
  useParams: () => (state.at === "en" ? {} : { lang: state.at }),
  redirect: (url: string) => {
    throw new Redirected(url);
  },
}));
vi.mock("next/server", async (original) => ({ ...(await original<object>()), connection: async () => undefined, after: () => undefined }));

const join = await import("@/app/designer/join/page");
const { designerSignUpAction, joinDesignerAction } = await import("@/app/actions/designer");
const RootNotFound = (await import("@/app/not-found")).default;
const LangNotFound = (await import("@/app/[lang]/not-found")).default;
const { SignUpPage } = await import("@/site/auth");
const { HomePage } = await import("@/site/home");
const { renderToReadableStream } = await import("react-dom/server");

async function html(node: ReactNode): Promise<string> {
  let failure: unknown = null;
  const stream = await renderToReadableStream(node, { onError: (e) => void (failure ??= e) });
  await stream.allReady;
  const text = await new Response(stream).text();
  if (failure) throw failure;
  return text;
}
const words = (page: string) =>
  page
    .replace(/<(script|style)[\s\S]*?<\/\1>/g, "")
    .replace(/<[^>]+>/g, "")
    .replace(/&#x27;/g, "'")
    .replace(/[\u2066\u2069]/g, "");
const form = (values: Record<string, string>) => {
  const data = new FormData();
  for (const [key, value] of Object.entries(values)) data.set(key, value);
  return data;
};
const goes = async (action: Promise<unknown>) => ((await action.catch((e: unknown) => e)) as Redirected).url;

const joinProps = (search: Record<string, string>) => ({ params: Promise.resolve({}), searchParams: Promise.resolve(search) });
const joinPage = async (search: Record<string, string> = {}) => html(await join.default(joinProps(search)));
const joinTitle = (lang: Lang) => dashboardTextFor(lang).t("studioMarket.joinTitle");
/** The language a join page is in: its frame's, with its title. */
const joinLang = (page: string) => {
  const lang = LANGS.find((l) => page.includes(`<div lang="${l}" dir="${LANG_INFO[l].dir}"`));
  expect(words(page)).toContain(joinTitle(lang!));
  return lang;
};

beforeEach(() => {
  Object.assign(state, { store: new MemoryStore(), user: null, client: null, cookie: undefined, at: "en" });
  clearPublishedSitePages();
});

async function signIn(language: string | null) {
  const { user, client } = await registerClient(state.store, { name: "Nur Kaya", email: "nur@studio.test", whatsapp: "+905321234567", siteUrl: "", password: null }, NOW);
  state.user = { ...user, language };
  state.client = client;
}

describe("299.8 becoming a designer in the language of the page that led there", () => {
  it("follows the link's language, ahead of the cookie's, for someone signed out", async () => {
    expect(joinLang(await joinPage())).toBe("en");
    state.cookie = "tr";
    expect(joinLang(await joinPage())).toBe("tr");
    for (const lang of LANGS) {
      const page = await joinPage({ lang });
      expect(joinLang(page)).toBe(lang);
      // To the sign-up page in it, and the logo to the website's Studio Market (Studio's own asks to sign in).
      expect(page).toContain(`<input type="hidden" name="lang" value="${lang}"/>`);
      expect(page).toMatch(new RegExp(`<header[^>]*><a class="[^"]*" href="${localePath(lang, "/templates")}">`));
      expect(page).not.toContain('href="/studio/market"');
      // Every language is a link to the page in it: nobody is signed in to save a choice.
      for (const to of LANGS) expect(page).toContain(`href="/designer/join?lang=${to}"`);
      expect(page).not.toContain("data-dashboard-languages");
    }
    expect(joinLang(await joinPage({ lang: "de" }))).toBe("tr");
  });

  it("keeps the language a person signed in chose, and the link's for one who chose none", async () => {
    await signIn("ar");
    const own = await joinPage({ lang: "tr" });
    expect(joinLang(own)).toBe("ar");
    expect(own).toContain("data-dashboard-languages");
    expect(own).toContain('href="/studio/market"');
    expect(own).not.toContain('type="hidden" name="lang"');
    state.user = { ...state.user!, language: null };
    const page = await joinPage({ lang: "tr" });
    expect(joinLang(page)).toBe("tr");
    expect(page).toContain('<input type="hidden" name="lang" value="tr"/>');
  });

  it("names the tab once: the site's template adds Yallapp", async () => {
    for (const lang of LANGS) expect((await join.generateMetadata(joinProps({ lang }))).title).toBe(joinTitle(lang));
  });

  it("goes on in the page's language: to sign up or in, and once joined", async () => {
    expect(await goes(designerSignUpAction(form({ to: "sign-up" })))).toBe("/sign-up");
    expect(await goes(designerSignUpAction(form({ to: "sign-up", lang: "ar" })))).toBe("/ar/sign-up");
    expect(await goes(designerSignUpAction(form({ to: "sign-in", lang: "tr" })))).toBe("/tr/sign-in");
    expect(await goes(designerSignUpAction(form({ to: "sign-in", lang: "//evil.test" })))).toBe("/sign-in");
    const profile = { name: "Studio Nur", slug: "studio-nur", country: "TR", bio: "", terms: "on" };
    await signIn(null);
    expect(await goes(joinDesignerAction({}, form({ ...profile, lang: "tr" })))).toBe("/designer/join?joined=1&lang=tr");
    state.store = new MemoryStore();
    await signIn(null);
    expect(await goes(joinDesignerAction({}, form(profile)))).toBe("/designer/join?joined=1");
  });
});

describe("299.8 page not found", () => {
  it("has the WhatsApp button its words speak of, in every language", async () => {
    const check = (page: string, lang: Lang) => {
      const main = /<main[\s\S]*<\/main>/.exec(page)![0];
      expect(words(main), lang).toContain(messagesFor(lang).notFound.text);
      expect(words(main), lang).toContain(messagesFor(lang).common.messageWhatsApp);
      expect(main, lang).toMatch(/<a href="https:\/\/wa\.me\/\d+" class="[^"]*" data-whatsapp="international">/);
    };
    check(await html(await RootNotFound()), "en");
    for (const lang of LANGS) {
      state.at = lang;
      check(await html(await LangNotFound()), lang);
    }
  });
});

describe("299.8 the sign-up page", () => {
  it("has the way home of the sign-in page, and says how to write the number", async () => {
    for (const lang of LANGS) {
      const page = await html(await SignUpPage({ lang }));
      const m = messagesFor(lang).auth;
      expect(words(/<header[\s\S]*?<\/header>/.exec(page)![0]), lang).toContain(m.backHome);
      expect(words(page), lang).toContain(m.whatsappHint);
      // The account works at once: nothing waits for the team (lib/auth/accounts.ts).
      expect(words(page), lang).not.toMatch(/activate|نُفعّل|نفعّل|etkinleştir/i);
    }
  });
});

describe("299.8 the home page's Studio kinds", () => {
  it("are in the website's own words, never the dashboard's Egyptian Arabic", () => {
    for (const lang of LANGS) {
      const cards: Record<string, { name: string; line: string }> = messagesFor(lang).home.studioCards;
      expect(Object.keys(cards), lang).toEqual(HOME_STUDIO_KINDS.map((k) => k.id));
    }
    const ar = Object.values(messagesFor("ar").home.studioCards).map((c) => `${c.name} ${c.line}`).join("\n");
    expect(ar).not.toMatch(/هدوم|لبس|كتير|سواقين|مشوار|بوكيه|لايف|كمان|دلوقتي|ابعت/);
  });

  it("fill the grid's last row with the way to all of them", async () => {
    for (const lang of LANGS) {
      const page = await html(await HomePage({ lang }));
      expect(page.match(/data-studio-kind=/g), lang).toHaveLength(11);
      const all = /<a [^>]*data-studio-all=""[^>]*>[\s\S]*?<\/a>/.exec(page)![0];
      expect(all, lang).toContain(`href="${localePath(lang, "/yallapp-studio")}"`);
      expect(words(all), lang).toContain(messagesFor(lang).home.seeAllStudio);
    }
  }, 180_000);
});
