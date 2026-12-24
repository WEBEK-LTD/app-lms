import { mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { newApp } from "@/lib/app/setup";
import { encryptPaymentKeys } from "@/lib/catalog/settings";
import { DEFAULT_CATALOG_SETTINGS, DEFAULT_HOSTED_SETTINGS, type App } from "@/lib/data/types";
import type { MemoryStore } from "@/lib/data/memory";
import { pageFontFamilies, servedAppearance } from "@/lib/fonts/look";
import { ShowroomConnector } from "@/lib/hosted/connectors/showroom";
import { LogSender } from "@/lib/hosted/otp-sender";
import { handleHosted, type HostedContext } from "@/lib/hosted/service";
import { BUILT_IN_APP_DEFAULTS, defaultLayout } from "@/lib/pages/defaults";
import { itemSourcesFor } from "@/lib/pages/sources";
import type { StudioNode } from "@/lib/pages/types";
import { showroomPageItems } from "@/lib/showroom/page-items";
import { makeShowroomSamples } from "@/lib/showroom/samples";
import { en as appEn } from "@/lib/studio/app-words";
import { TEMPLATES, type SectionContext, type SectionWord } from "@/lib/studio/sections";
import { SHOWROOM_PREMIUM_IDS, SHOWROOM_SHOWCASE_NAMES } from "@/lib/studio/showroom-premium";
import { SHOWROOM_TEMPLATE_IDS } from "@/lib/studio/showroom-templates";
import { startLayout } from "@/lib/studio/start";
import { STUDIO_SOLUTIONS, screenSrc, WEBP_SCREENS } from "@/lib/marketing";
import { solutionFor } from "@/lib/marketing-lang";
import { appTypeOn } from "@/lib/switches";
import { kindChips } from "@/site/pricing-kinds";
import { messagesFor } from "@/i18n";
import { localePath } from "@/i18n/paths";
import { expectContract } from "./contract";
import { KEY, setupClient } from "./helpers";

/**
 * 260.8 The car showroom as the website's pictures of it show it
 * (/solutions/car-showroom): a project started from each of its three
 * templates, Diwan, Mizan and Layan, as the platform starts it
 * (mobile/test/support/showroom/<template>.json, each list on its pages with
 * the cars the hosted API fills it with), and the sample cars, a car's page
 * and a rental's quote as the hosted API serves them
 * (mobile/test/support/showroom/api.json), read by
 * mobile/test/screenshots/showroom_screenshots_test.dart. The photos are the
 * platform's CC0 ones (public/showroom-photos) at the address the pictures
 * are drawn from. On a fixed day, so the files stay the same.
 * YALLAPP_WRITE_SHOWROOM_SHOTS=1 writes them again.
 */

const NOW = new Date("2027-03-01T08:00:00Z");
const BASE = "https://demo.yallapp.test";
const FOLDER = join(process.cwd(), "..", "..", "mobile", "test", "support", "showroom");
const photoUrl = (name: string) => `${BASE}/showroom-photos/${name}.jpg`;

function check(name: string, data: string): void {
  const file = join(FOLDER, name);
  if (process.env.YALLAPP_WRITE_SHOWROOM_SHOTS) {
    mkdirSync(FOLDER, { recursive: true });
    writeFileSync(file, data);
  }
  expect(readFileSync(file, "utf8"), `mobile/test/support/showroom/${name} is out of date`).toBe(data);
}

async function showroom(appName = "Diwan Motors"): Promise<{ store: MemoryStore; app: App }> {
  const { store } = await setupClient();
  const client = (await store.listClients({ filter: "all", now: NOW }))[0]!.client;
  const base = newApp(client.id, null, NOW, "car_showroom");
  const app: App = {
    ...base,
    section: "studio",
    backend: "hosted",
    appName,
    websiteDoneAt: NOW,
    connector: { kind: "showroom" },
    hostedSettings: { ...DEFAULT_HOSTED_SETTINGS, ...base.hostedSettings, defaultCountryCode: "+20" },
    catalogSettings: { ...DEFAULT_CATALOG_SETTINGS, payment: encryptPaymentKeys(base.id, "sandbox-api", "sandbox-secret", true, KEY) },
  };
  await store.createApp(app);
  // The photos' names as their assets: served at public/showroom-photos.
  await makeShowroomSamples({ store, app, now: NOW, lang: "en", sample: false, photo: async (name) => name });
  return { store, app };
}

/** Every element of a page, an items element's card too. */
function nodes(node: StudioNode, out: StudioNode[] = []): StudioNode[] {
  out.push(node);
  for (const c of node.children ?? []) nodes(c, out);
  if (node.card) nodes(node.card, out);
  return out;
}

describe("260.8 the car showroom's pictures for the website (mobile/test/support/showroom)", () => {
  it("are the sample cars, a car's page and a rental's quote as the hosted API serves them (api.json)", async () => {
    const { store, app } = await showroom();
    const sender = new LogSender();
    const call = async (method: string, route: string, options: { query?: Record<string, string>; params?: string[]; body?: unknown } = {}) => {
      let concrete = route;
      for (const param of options.params ?? []) concrete = concrete.replace(/\{[^}]+\}/, param);
      const context: HostedContext = {
        store,
        app,
        active: true,
        now: NOW,
        ip: "203.0.113.9",
        secret: "test-hosted-secret",
        sender,
        push: false,
        assetUrl: photoUrl,
        platformUrl: "https://yallapp.test",
        connector: new ShowroomConnector({ store, app, assetUrl: photoUrl, platformUrl: "https://yallapp.test", showroom: true, signingSecret: "test-signing" }),
      };
      const result = await handleHosted(context, { method, path: concrete.split("/").filter(Boolean), query: new URLSearchParams(options.query ?? {}), body: options.body, token: null });
      expectContract(method, route, result);
      expect(result.status, `${method} ${concrete}`).toBeLessThan(300);
      return result.body as Record<string, unknown>;
    };
    const out: Record<string, unknown> = {};
    out.config = (await call("GET", "/config", { query: { platform: "android", app_version: "1.0.0" } })).showroom;
    out.filters = await call("GET", "/showroom/filters");
    out.rent_filters = await call("GET", "/showroom/filters", { query: { listing: "rent" } });
    // Every car, in the showroom's order (the app's lists are these, filtered).
    const cars = await call("GET", "/showroom/vehicles", { query: { per_page: "30" } });
    out.cars = cars;
    const items = cars.items as { id: number; listing: string; title: string }[];
    expect(items.length).toBeGreaterThanOrEqual(10);
    const pages: Record<string, unknown> = {};
    for (const car of items) pages[car.id] = await call("GET", "/showroom/vehicles/{vehicle_id}", { params: [String(car.id)] });
    out.vehicles = pages;
    // The Audi for rent: its free days, and three days of it quoted with insurance (the 20% deposit now, the security deposit with it).
    const audi = items.find((c) => c.listing === "rent" && c.title.startsWith("Audi"))!;
    expect(audi).toBeDefined();
    out.rent_id = audi.id;
    out.availability = await call("GET", "/showroom/vehicles/{vehicle_id}/availability", { params: [String(audi.id)] });
    const quote = await call("POST", "/showroom/rentals/quote", { body: { vehicle_id: audi.id, pickup_date: "2027-03-03", return_date: "2027-03-06", pickup_time: "10:00", insurance: true } });
    expect(quote).toMatchObject({ available: true, days: 3 });
    out.quote = quote;
    check("api.json", `${JSON.stringify(out, null, 1)}\n`);
  });

  // 266 And the two premium templates, Majd and Raya (mobile/test/support/showroom/majd.json, raya.json),
  // each shown as its own showroom (its name in English, Arabic and Turkish, `app_name`), its lists in Arabic too (`lists_ar`).
  it.each([...SHOWROOM_TEMPLATE_IDS, ...SHOWROOM_PREMIUM_IDS])("%s: the project its template starts, its lists filled with the sample cars", async (id) => {
    const names = SHOWROOM_SHOWCASE_NAMES[id];
    const { store, app } = await showroom(names.en);
    const template = TEMPLATES.find((t) => t.id === id)!;
    // The same ids each time, so the file stays the same until the template changes.
    let n = 0;
    const ctx: SectionContext = {
      brand: app.primaryColor,
      source: itemSourcesFor(app)[0] ?? null,
      app: app.appName!,
      lang: "en",
      w: (word: SectionWord) => String(appEn[word]).replaceAll("{app}", app.appName!),
      picture: (f) => `${BASE}/design-pictures/${f}`,
      newId: () => `sr-${++n}`,
    };
    const layout = startLayout(app, template, defaultLayout(app, BUILT_IN_APP_DEFAULTS, NOW), NOW, ctx, null);
    const served = { ...layout, appearance: servedAppearance(layout.appearance, BASE, [], pageFontFamilies(layout.pages, layout.appearance)) };
    // Each list as the hosted API fills it, by the list's element.
    const lists: Record<string, unknown> = {};
    const listsAr: Record<string, unknown> = {};
    for (const page of layout.pages) {
      for (const node of page.studio ? nodes(page.studio.body) : []) {
        if (node.type !== "items" || !node.query) continue;
        lists[node.id] = await showroomPageItems(app.id, node.query, { store, lang: "en", now: NOW, assetUrl: photoUrl });
        listsAr[node.id] = await showroomPageItems(app.id, node.query, { store, lang: "ar", now: NOW, assetUrl: photoUrl });
      }
    }
    expect(Object.keys(lists).length, id).toBeGreaterThanOrEqual(2);
    const screens = template.project!.screens(BASE);
    expect(new Set(Object.values(SHOWROOM_SHOWCASE_NAMES).map((n) => n.en)).size).toBe(5);
    check(`${id.replace("showroom_", "")}.json`, `${JSON.stringify({ app_name: names, screens, layout: served, lists, lists_ar: listsAr }, null, 1)}\n`);
  });
});

describe("260.8 the car showroom's page (/solutions/car-showroom) and its launch", () => {
  const web = process.cwd();

  it("is a Studio kind's page in English, Arabic and Turkish, with its questions, and (278) its demo to try", () => {
    expect(STUDIO_SOLUTIONS.map((s) => s.id)).toContain("car-showroom");
    const en = solutionFor("en", "car-showroom")!;
    expect(en).toMatchObject({ kind: "car_showroom", key: "car_showroom", contentKey: "solution-car-showroom", hasDemo: true, demoSlug: "car-showroom", icon: "directions_car" });
    for (const lang of ["en", "ar", "tr"] as const) {
      const s = solutionFor(lang, "car-showroom")!;
      expect(s.highlights).toHaveLength(en.highlights.length);
      expect(s.inTheApp).toHaveLength(en.inTheApp.length);
      expect(s.forYou).toHaveLength(en.forYou.length);
      expect(s.faq).toHaveLength(en.faq!.length);
      const words = messagesFor(lang).solutions;
      const text = JSON.stringify([s.summary, s.audience, s.highlights, s.inTheApp, s.forYou, s.faq, words.showroomKindsText, words.showroomLooksText]);
      if (lang === "ar") expect(s.summary).toMatch(/[؀-ۿ]/);
      // Plain words: no "AI", and only what the app does (no payment in the app for a car for sale).
      expect(text, lang).not.toMatch(/\bAI\b|artificial|yapay zek|ذكاء اصطناعي|gradient/i);
      expect(localePath(lang, `/solutions/${s.id}`)).toBe(lang === "en" ? "/solutions/car-showroom" : `/${lang}/solutions/car-showroom`);
    }
    // 278 Every Studio kind has its demo now, the car showroom's Majd Motors too.
    expect(STUDIO_SOLUTIONS.every((s) => s.hasDemo)).toBe(true);
  });

  it("shows the real app's pictures, small WebP files, and the CC0 photos", () => {
    const en = solutionFor("en", "car-showroom")!;
    const shots = [...en.screens, "showroom-mizan-home", "showroom-layan-home", "showroom-majd-home", "showroom-raya-home"];
    let total = 0;
    for (const name of shots) {
      expect(WEBP_SCREENS.has(name), name).toBe(true);
      const file = join(web, "public", screenSrc(name));
      const data = readFileSync(file);
      expect(data.subarray(0, 4).toString(), name).toBe("RIFF");
      expect(data.subarray(8, 12).toString(), name).toBe("WEBP");
      expect(statSync(file).size, name).toBeLessThan(80_000);
      total += statSync(file).size;
    }
    expect(total).toBeLessThan(400_000);
    const credits = readFileSync(join(web, "public/showroom-photos/CREDITS.md"), "utf8");
    for (const photo of ["camaro", "porsche-964", "audi-allroad"]) expect(credits, photo).toContain(`**${photo}.jpg**`);
  });

  it("is on for customers: offered in Studio by default, and the pricing page's chip opens the page", () => {
    expect(appTypeOn(null, "car_showroom")).toBe(true);
    for (const lang of ["en", "ar", "tr"] as const) {
      const chip = kindChips(lang, "studio").find((c) => c.id === "car_showroom")!;
      expect(chip.href, lang).toBe(localePath(lang, "/solutions/car-showroom"));
      expect(chip.label, lang).toBe(solutionFor(lang, "car-showroom")!.name);
    }
  });
});
