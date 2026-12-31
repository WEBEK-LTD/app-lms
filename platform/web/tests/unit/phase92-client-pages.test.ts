import { createElement, type ComponentProps, type ReactElement } from "react";
import { renderToReadableStream, renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { ProjectNav } from "@/app/studio/project/project-nav";
import { DashboardI18n } from "@/components/dashboard-i18n";
import { activateClient } from "@/lib/admin/clients";
import { agencyTabIcon } from "@/lib/agencies/head";
import { addAgencyClient } from "@/lib/agencies/service";
import type { DashBrand } from "@/lib/agencies/words";
import { newApp } from "@/lib/app/setup";
import { registerClient } from "@/lib/auth/accounts";
import { beginTwoStepSetup } from "@/lib/auth/two-step";
import { getVisitorContact } from "@/lib/contact";
import { MemoryStore } from "@/lib/data/memory";
import type { AgencyBrand, App, Client } from "@/lib/data/types";
import { browserWords, dashboardTextFor } from "@/lib/dashboard-words";
import { appState } from "@/lib/license/status";
import { clearPlatformSettingsCache } from "@/lib/settings/platform";
import { OWNER_ACCESS } from "@/lib/team/permissions";
import { days, KEY, NOW } from "./helpers";

/**
 * 92.14 A client's pages drawn whole, layout and all, as the server draws
 * them: under white label every "message us" and every "?" is its agency's
 * and none of our guides, prices or policies is linked; for the client of an
 * agency without white label, and for our own, each page has the links it
 * always had: our WhatsApp and our website's pages (`ours`).
 */

const BRAND: AgencyBrand = { name: "Nile Apps", logoAssetId: null, colour: "#0A7C66", supportWhatsapp: "201001112222", supportEmail: null };
const WHATSAPP = "https://wa.me/201001112222";
type Whose = "white label" | "agency" | "ours";
type Kind = "website" | "own_api" | "shop" | "studio" | "no app" | "pending" | "suspended";

const state: { store: MemoryStore; clientId: string; appId: string | null; path: string; agency: { id: string; name: string } | null } = { store: null as never, clientId: "", appId: null, path: "", agency: null };

/** The signed-in owner on their app, read from the store as the real session does. */
async function contextNow() {
  const client = (await state.store.getClientById(state.clientId))!;
  const user = (await state.store.getUserById(client.userId))!;
  const [apps, licenses] = await Promise.all([state.store.listAppsByClient(client.id), state.store.listLicensesByClient(client.id)]);
  const app = apps.find((a) => a.id === state.appId) ?? null;
  const license = licenses.find((l) => l.appId === (app?.id ?? null)) ?? null;
  const now = appState(client, license, new Date());
  return { user, client, app, apps, license, licenses, state: now, account: now, staff: null, member: null, access: OWNER_ACCESS, businesses: [], agency: state.agency };
}

vi.mock("@/lib/auth/session", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/auth/session")>()),
  clientFor: () => contextNow(),
  requireClient: () => contextNow(),
  getClientContext: () => contextNow(),
  getCurrentUser: async () => (await contextNow()).user,
  getAdminRole: async () => null,
}));
vi.mock("@/lib/data", () => ({ getStore: async () => state.store }));
vi.mock("@/lib/env", async (importOriginal) => ({ ...(await importOriginal<typeof import("@/lib/env")>()), encryptionKey: () => KEY }));
vi.mock("next/headers", () => ({ headers: async () => new Headers({ "x-yallapp-path": state.path }), cookies: async () => ({ get: () => undefined, has: () => false }) }));
vi.mock("next/font/local", () => ({ default: () => ({ className: "", variable: "", style: { fontFamily: "Cairo" } }) }));
vi.mock("next/navigation", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/navigation")>()),
  usePathname: () => state.path,
  useSearchParams: () => new URLSearchParams(),
  useRouter: () => ({ push: () => undefined, replace: () => undefined, refresh: () => undefined, prefetch: () => undefined, back: () => undefined }),
}));

/** One client with one app, under an agency (Gold has white label, the first tier doesn't) or ours. */
async function world(kind: Kind, whose: Whose, brand: AgencyBrand = BRAND): Promise<void> {
  const store = (state.store = new MemoryStore());
  clearPlatformSettingsCache();
  state.agency = null;
  const { client: own } = await registerClient(store, { name: "Nile Studio", email: "boss@studio.test", whatsapp: "+905446731942", siteUrl: "", password: null }, NOW);
  const agency = (await store.createAgency({ clientId: own.id, name: "Nile Studio", status: "active", tier: whose === "white label" ? "tier_2" : "tier_1", discountBp: null, noContact: false }, NOW))!;
  await store.updateAgency(agency.id, { brand }, NOW);
  const who = { name: "Cairo Café", email: "cafe@cairo.test", whatsapp: "+201001234567", siteUrl: "https://cafe.test" };
  const client: Client = whose === "ours" ? (await registerClient(store, { ...who, password: null }, NOW)).client : (await addAgencyClient(store, agency, who, NOW)).client;
  state.clientId = client.id;
  state.appId = null;
  if (kind === "pending" || kind === "suspended") await store.updateClient(client.id, { status: kind }, NOW);
  if (kind === "pending" || kind === "suspended" || kind === "no app") return;
  const app: App = {
    ...newApp(client.id, null, NOW, kind === "website" ? "lms" : "store"),
    appName: "Nour",
    ...(kind === "website" ? { backend: "wordpress", siteUrl: "https://cafe.test" } : kind === "own_api" ? { backend: "own_api", apiBaseUrl: "https://api.cafe.test" } : { backend: "hosted", siteUrl: null, connector: { kind: "catalog" } }),
    ...(kind === "studio" ? { section: "studio" } : {}),
  } as App;
  await store.createApp(app);
  state.appId = app.id;
  await activateClient(store, { clientId: client.id, appId: app.id, plan: kind === "studio" ? "studio_2" : "pro", activeUntil: days(23, new Date()), paymentNote: "" }, KEY, NOW);
}

/** A page, the app it is drawn for, and the pages of our website it links to for everyone who isn't white-labelled. */
interface Page {
  path: string;
  kind: Kind;
  load: () => Promise<unknown>;
  ours: string[];
}
const PAGES: Page[] = [
  { path: "/dashboard", kind: "shop", load: () => import("@/app/dashboard/page"), ours: ["/docs/getting-started"] },
  { path: "/dashboard/builds", kind: "shop", load: () => import("@/app/dashboard/builds/page"), ours: ["/docs/app-store", "/docs/builds", "/docs/galaxy-store", "/docs/google-play", "/docs/huawei-appgallery", "/docs/xiaomi-getapps"] },
  { path: "/dashboard/media", kind: "shop", load: () => import("@/app/dashboard/media/page"), ours: ["/docs/media"] },
  { path: "/dashboard/yalla", kind: "website", load: () => import("@/app/dashboard/yalla/page"), ours: ["/docs/getting-started"] },
  { path: "/dashboard/publishing/more-stores", kind: "shop", load: () => import("@/app/dashboard/publishing/more-stores/page"), ours: ["/docs/galaxy-store", "/docs/huawei-appgallery", "/docs/xiaomi-getapps"] },
  { path: "/dashboard/preview", kind: "own_api", load: () => import("@/app/dashboard/preview/page"), ours: ["/docs/my-own-api#let-the-app-preview-reach-your-api", "/docs/preview-your-app"] },
  { path: "/dashboard/setup?step=website", kind: "website", load: () => import("@/app/dashboard/setup/page"), ours: ["/docs/setup-steps", "/guides/install-plugin", "/refund"] },
  { path: "/dashboard/setup?step=publishing", kind: "shop", load: () => import("@/app/dashboard/setup/page"), ours: ["/docs/google-play#let-us-upload-every-update", "/docs/setup-steps", "/guides/push-notifications", "/refund"] },
  { path: "/dashboard/account", kind: "shop", load: () => import("@/app/dashboard/account/page"), ours: ["/docs/account-security", "/privacy", "/refund"] },
  { path: "/studio/project", kind: "studio", load: () => import("@/app/studio/project/page"), ours: ["/docs/yallapp-studio"] },
  { path: "/studio/market", kind: "studio", load: () => import("@/app/studio/(account)/market/page"), ours: ["/designer", "/docs/yallapp-studio"] },
  { path: "/pending", kind: "pending", load: () => import("@/app/pending/page"), ours: ["/", "/privacy"] },
];

type Drawn = (props: { children: ReactElement }) => Promise<ReactElement>;
const FRAMES: [RegExp, () => Promise<unknown>][] = [
  [/^\/studio\/project/, () => import("@/app/studio/project/layout")],
  [/^\/studio\/(market|account)/, () => import("@/app/studio/(account)/layout")],
  [/^\/studio/, () => import("@/app/studio/layout")],
  [/^\/dashboard/, () => import("@/app/dashboard/layout")],
];

/** The page's HTML inside its layouts, for the client in `state`. */
async function draw({ path, load, params = {} }: Pick<Page, "path" | "load"> & { params?: Record<string, string> }): Promise<string> {
  const url = new URL(path, "https://yallapp.test");
  state.path = url.pathname;
  const { default: page } = (await load()) as { default: (props: object) => Promise<ReactElement> };
  let element = await page({ searchParams: Promise.resolve(Object.fromEntries(url.searchParams)), params: Promise.resolve(params) });
  for (const [at, frame] of FRAMES) if (at.test(url.pathname)) element = await ((await frame()) as { default: Drawn }).default({ children: element });
  let failure: unknown = null;
  const stream = await renderToReadableStream(createElement("div", null, element), { onError: (error) => void (failure ??= error) });
  await stream.allReady;
  const html = await new Response(stream).text();
  if (failure) throw failure;
  return html;
}

const hrefs = (html: string) => [...new Set([...html.matchAll(/<a [^>]*href="([^"]+)"/g)].map((m) => m[1]!.replace(/&amp;/g, "&").replace(/&#x27;/g, "'")))].sort();
/** Pages of our website: none of the dashboard's own, the signed-in person's, or the app's files. */
const website = (html: string) => hrefs(html).filter((href) => /^\/(?!(?:dashboard|studio|start|pending|agency|get|preview-app|sign-in|forgot-password|api)\b)|yallapp\.com\.tr/.test(href));
const contacts = (html: string) => hrefs(html).filter((href) => /^(?:https:\/\/wa\.me|mailto:)/.test(href)).map((href) => href.split("?")[0]!);

describe("92.14 a client's pages, drawn whole", () => {
  it.each(PAGES)("$path leads a white-labelled agency's client to its agency, and everyone else where it always did", async (page) => {
    for (const whose of ["ours", "agency"] as const) {
      await world(page.kind, whose);
      const html = await draw(page);
      expect(website(html), whose).toEqual(page.ours);
      expect([...new Set(contacts(html))], whose).toEqual([(await getVisitorContact()).whatsappUrl]);
      expect(html, whose).not.toContain("Nile Apps");
    }
    await world(page.kind, "white label");
    const html = await draw(page);
    expect(website(html)).toEqual([]);
    expect([...new Set(contacts(html))]).toEqual([WHATSAPP]);
    if (page.path.startsWith("/dashboard")) expect(html).toMatch(/<a href="https:\/\/wa\.me\/201001112222"[^>]*data-page-help="agency"/);
  });

  it("the plan page sells the agency's plans to its clients, and sends only ours to our prices", async () => {
    const page = { path: "/dashboard/license", load: () => import("@/app/dashboard/license/page") };
    // 321 The plugin's guides went with its download, to Plugins & themes.
    const plugin = ["/docs/plans-and-billing"];
    await world("website", "ours");
    expect(website(await draw(page))).toEqual([...plugin, "/pricing"]);
    await world("website", "agency");
    expect(website(await draw(page))).toEqual(plugin);
    await world("website", "white label");
    const html = await draw(page);
    expect(website(html)).toEqual([]);
    expect([...new Set(contacts(html))]).toEqual([WHATSAPP]);
  });

  it("choosing the first app, the logo is the agency's and stays in the dashboard, and our demo app isn't offered", async () => {
    const start = { path: "/start", load: () => import("@/app/start/page") };
    const clothes = { path: "/start/clothes", params: { demo: "clothes" }, load: () => import("@/app/start/[demo]/page") };
    await world("no app", "agency");
    expect(website(await draw(start))).toEqual(["/"]);
    expect(await draw(clothes)).toContain("data-try-phone");
    await world("no app", "white label");
    expect(await draw(clothes)).not.toContain("data-try-phone");
    const html = await draw(start);
    expect(website(html)).toEqual([]);
    expect(html).toMatch(/<a [^>]*data-brand="agency"[^>]*href="\/dashboard"|<a [^>]*href="\/dashboard"[^>]*data-brand="agency"/);
  });

  it("an agency that gave only its email is written to, with the message from the waiting page", async () => {
    const byEmail = { ...BRAND, supportWhatsapp: null, supportEmail: "help@nile.test" };
    for (const page of PAGES.filter((p) => p.path !== "/pending")) {
      await world(page.kind, "white label", byEmail);
      expect([...new Set(contacts(await draw(page)))], page.path).toEqual(["mailto:help@nile.test"]);
    }
    for (const kind of ["pending", "suspended"] as const) {
      await world(kind, "white label", byEmail);
      const ask = new URL(hrefs(await draw({ path: "/pending", load: () => import("@/app/pending/page") })).find((href) => href.startsWith("mailto:help@nile.test?"))!);
      expect(ask.searchParams.get("body")).toContain("cafe@cairo.test");
      expect(ask.searchParams.get("subject")).toContain("cafe@cairo.test");
      await world(kind, "white label");
      const onWhatsapp = new URL(hrefs(await draw({ path: "/pending", load: () => import("@/app/pending/page") })).find((href) => href.startsWith(`${WHATSAPP}?`))!);
      expect(onWhatsapp.searchParams.get("text")).toContain("cafe@cairo.test");
    }
  });

  it("the authenticator app names the agency, and us for everyone else and for the agency's own people", async () => {
    const issuer = async (whose: Whose, agency = false) => {
      await world("shop", whose);
      if (agency) state.agency = { id: "agency-1", name: "Nile Studio" };
      const client = (await state.store.getClientById(state.clientId))!;
      await beginTwoStepSetup(state.store, { id: client.userId }, KEY, new Date());
      const qr = /data-qr="(otpauth:[^"]+)"/.exec(await draw({ path: "/dashboard/account?setup=1", load: () => import("@/app/dashboard/account/page") }))![1]!;
      return new URL(qr.replace(/&amp;/g, "&")).searchParams.get("issuer");
    };
    expect(await issuer("white label")).toBe("Nile Apps");
    expect(await issuer("white label", true)).toBe("Yallapp");
    expect(await issuer("agency")).toBe("Yallapp");
    expect(await issuer("ours")).toBe("Yallapp");
  });

  it("297.4 the preview opened on a phone or sent to the team is at the agency's address, and at ours for everyone else", async () => {
    vi.stubEnv("APP_URL", "https://yallapp.test");
    /** Where the Preview page's QR code and link lead. */
    const onPage = async () => {
      const html = await draw({ path: "/dashboard/preview", load: () => import("@/app/dashboard/preview/page") });
      return [/data-qr="([^"]+)"/.exec(html)![1]!, /data-preview-share[\s\S]*?<input[^>]* value="([^"]+)"/.exec(html)![1]!];
    };
    /** Where the two behind the phone button of Studio's editor lead. */
    const inEditor = async () => {
      state.path = "/studio/editor";
      const { default: page } = await import("@/app/studio/editor/page");
      const drawn = (await page({ searchParams: Promise.resolve({}), params: Promise.resolve({}) })) as ReactElement<{ children: ReactElement<{ shareUrl: string; phoneQr: ReactElement<{ value: string }> }>[] }>;
      const { shareUrl, phoneQr } = drawn.props.children[0]!.props;
      return [phoneQr.props.value, shareUrl];
    };
    try {
      for (const whose of ["ours", "agency", "white label"] as const) {
        for (const address of [null, "apps.nile.test"]) {
          for (const [kind, links] of [["shop", onPage], ["studio", inEditor]] as const) {
            await world(kind, whose);
            const agency = (await state.store.listAgencies())[0]!;
            if (address) await state.store.setAgencyAddress(agency.id, { domain: address }, NOW);
            if (address) await state.store.updateAgency(agency.id, { domainLive: true }, NOW);
            const base = whose === "white label" && address ? `https://${address}` : "https://yallapp.test";
            const found = await links();
            expect(found.map((link) => link.split("?")[0]), `${kind}, ${whose}, ${address}`).toEqual([`${base}/preview-app/index.html`, `${base}/preview-app/index.html`]);
          }
        }
      }
    } finally {
      vi.unstubAllEnvs();
    }
  });

  it("297.4 Studio's rail has the icon of the agency's tab for its clients, and ours for everyone else", () => {
    state.path = "/studio/project";
    /** The picture on top of the rail, drawn with the words of a client of `brand`. */
    const mark = (brand: DashBrand | null) => {
      const nav = createElement(ProjectNav, { label: "Project", menuLabel: "Menu", closeLabel: "Close", groups: [], more: [], appName: "Nour", home: { href: "/studio", label: "Your projects" } });
      const props: ComponentProps<typeof DashboardI18n> = { ...browserWords(dashboardTextFor("en", brand)), children: nav };
      return /class="sc-mark"[^>]*><img src="([^"]+)"/.exec(renderToStaticMarkup(createElement(DashboardI18n, props)))![1]!;
    };
    const nile: DashBrand = { name: "Nile Apps", supportWhatsapp: "201001112222", logoUrl: null, colour: "#0A7C66" };
    expect(mark(nile)).toBe(agencyTabIcon(nile));
    // Its logo is as wide as its words: the rail keeps the letter.
    expect(mark({ ...nile, logoUrl: "/api/v1/assets/logo" })).toBe(agencyTabIcon(nile));
    expect(mark(null)).toBe("/brand/yallapp-icon-dark-rounded.svg");
  });
});
