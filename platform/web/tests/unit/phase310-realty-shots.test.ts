import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { newApp } from "@/lib/app/setup";
import { MemoryStore } from "@/lib/data/memory";
import type { App } from "@/lib/data/types";
import { pageFontFamilies, servedAppearance } from "@/lib/fonts/look";
import { RealtyConnector } from "@/lib/hosted/connectors/realty";
import { BUILT_IN_APP_DEFAULTS, defaultLayout } from "@/lib/pages/defaults";
import { itemSourcesFor } from "@/lib/pages/sources";
import { parseLayoutContent } from "@/lib/pages/validate";
import { sendContract, signContract, startingTerms, writeContract } from "@/lib/realty/contract-flow";
import { realtyPageItems } from "@/lib/realty/page-items";
import { makeRealtySamples, REALTY_PHOTOS } from "@/lib/realty/samples";
import { DEFAULT_REALTY_SETTINGS } from "@/lib/realty/settings";
import { MemoryRealtyStore } from "@/lib/realty/store/memory";
import { APP_WORDS } from "@/lib/studio/app-words";
import { NASMA_MARK, REALTY_TEMPLATE_ID } from "@/lib/studio/realty-template";
import { TEMPLATES, type SectionContext, type SectionWord } from "@/lib/studio/sections";
import { startLayout } from "@/lib/studio/start";

/**
 * 310 The real estate company as its pictures show it: a project started from
 * Nasma as the platform starts it (mobile/test/support/realty/nasma.json) and
 * its sample projects, homes, visit and contract as the hosted API answers
 * them, in Arabic and English (api.json), read by
 * mobile/test/widget/phase310_realty_test.dart and
 * mobile/test/screenshots/realty_screenshots_test.dart. On a fixed day, so
 * the files stay the same. YALLAPP_WRITE_REALTY_SHOTS=1 writes them again.
 */

const NOW = new Date("2027-03-01T08:00:00Z");
const BASE = "https://demo.yallapp.test";
const FOLDER = join(process.cwd(), "..", "..", "mobile", "test", "support", "realty");
const photoUrl = (name: string) => `${BASE}/realty-photos/${name}.jpg`;
type Body = Record<string, unknown>;

function check(name: string, data: string): void {
  const file = join(FOLDER, name);
  if (process.env.YALLAPP_WRITE_REALTY_SHOTS) {
    mkdirSync(FOLDER, { recursive: true });
    writeFileSync(file, data);
  }
  expect(readFileSync(file, "utf8"), `mobile/test/support/realty/${name} is out of date`).toBe(data);
}

async function company(lang: "en" | "ar" | "tr") {
  const store = new MemoryStore();
  const realty = new MemoryRealtyStore();
  const owner = await store.createUser({ email: "o@realty.test", name: "Hoda", passwordHash: null, now: NOW });
  const client = await store.createClient({ userId: owner.id, whatsapp: "+201012345678", siteUrl: "", now: NOW });
  const app: App = { ...newApp(client.id, null, NOW, "realty"), section: "studio", backend: "hosted", connector: { kind: "realty" }, appName: lang === "ar" ? "مساكن" : "Masaken" };
  await store.createApp(app);
  const settings = { ...DEFAULT_REALTY_SETTINGS, currency: "EGP" as const, name: app.appName, city: lang === "ar" ? "القاهرة" : "Cairo", phone: "+447700900100", whatsapp: "+447700900100", timeZone: "Africa/Cairo", leads: { ...DEFAULT_REALTY_SETTINGS.leads, agents: [owner.id] }, contracts: { terms: lang === "ar" ? "يستلم المشتري الوحدة في موعد التسليم المذكور أعلاه.\nيُسدَّد كل قسط في موعده، ويُمنح المشتري مهلة أسبوعين.\nتتحمل الشركة إصلاح عيوب البناء لمدة عشر سنوات." : "The buyer receives the home on the handover date above.\nEach instalment is paid when it is due, with two weeks of grace.\nThe company repairs building defects for ten years.", commissionPercent: 2.5 } };
  await realty.saveSettings(app.id, settings, NOW);
  const made = await makeRealtySamples({ realty, app, now: NOW, lang, sample: false, photo: async (name) => name });
  const connector = new RealtyConnector({ store, app, assetUrl: photoUrl, realty: async () => realty, settings: async () => settings, people: async () => new Set([owner.id]) });
  const user = (await store.createHostedUser({ appId: app.id, phone: "+447700900101", name: lang === "ar" ? "ليلى حسن" : "Layla Hassan", email: null, city: null, now: NOW }))!;
  const call = async (method: string, path: string, body: unknown = null, signedIn = false): Promise<Body> => {
    const url = new URL(path, "http://x");
    const answer = (await connector.handle({ method, path: url.pathname.slice(1).split("/"), query: url.searchParams, body, user: signedIn ? user : null, now: NOW, lang } as never)) as { status: number; body: Body };
    expect(answer.status, `${method} ${path}`).toBeLessThan(300);
    return answer.body;
  };
  return { store, realty, app, settings, connector, call, owner, made };
}

describe("310 the real estate company's samples and template", () => {
  it("are believable projects and properties in each language, on pictures there are, none of them someone's", async () => {
    for (const lang of ["en", "ar", "tr"] as const) {
      const { realty, app, made } = await company(lang);
      expect(made).toBe(5);
      const projects = await realty.listProjects(app.id);
      const units = await realty.listUnits({ appId: app.id });
      expect(projects.map((p) => p.status)).toEqual(["published", "published"]);
      expect(units.filter((u) => u.projectId !== null)).toHaveLength(28);
      expect(units.every((u) => u.leadId === null && u.priceCents! > 0 && (u.status === "available" || u.status === "held"))).toBe(true);
      expect(new Set(units.map((u) => `${u.projectId}:${u.code}`)).size).toBe(units.length);
      if (lang === "ar") expect(projects.every((p) => /[؀-ۿ]/.test(p.name + p.description))).toBe(true);
      // Asked again, nothing is made twice.
      expect(await makeRealtySamples({ realty, app, now: NOW, lang, sample: true, photo: async (n) => n })).toBe(0);
    }
    for (const name of REALTY_PHOTOS) expect(existsSync(join(process.cwd(), "public/realty-photos", `${name}.jpg`)), name).toBe(true);
    expect(existsSync(join(process.cwd(), "public", NASMA_MARK))).toBe(true);
  });

  it("lists the projects in a Studio page's list, in its order or by price", async () => {
    const { realty, app } = await company("en");
    const query = { limit: 10, category_id: null, featured: false, sort: "newest" as const, ids: [] };
    const deps = { realty, app, lang: "en", assetUrl: photoUrl };
    const items = await realtyPageItems(app.id, query, deps);
    expect(items.map((i) => [i.title, i.badge])).toEqual([["Rawda Tower", null], ["Waha Villas", "Ready to move in"]]);
    expect(items[0]).toMatchObject({ source: "realty_projects", subtitle: "New Cairo", price_label: expect.stringMatching(/^From EGP\s[\d,]+$/), action: { type: "item", item: { source: "realty_projects" } } });
    expect((await realtyPageItems(app.id, { ...query, sort: "price_desc" }, deps))[0]!.title).toBe("Waha Villas");
    expect((await realtyPageItems(app.id, { ...query, ids: [items[1]!.id] }, { ...deps, lang: "ar" }))[0]!.badge).toBe("جاهز للسكن");
  });

  it("answers the app's screens as the hosted API does (api.json)", async () => {
    const out: Body = {};
    for (const lang of ["ar", "en"] as const) {
      const { realty, app, settings, connector, call, owner } = await company(lang);
      const home = (await call("GET", "/realty/home")) as { projects: { id: number }[]; properties: { id: number }[] };
      const projects: Body = {};
      for (const p of home.projects) projects[p.id] = await call("GET", `/realty/projects/${p.id}`);
      const tower = projects[home.projects[0]!.id] as { units: { id: number; code: string; model_id: number }[] };
      const villas = projects[home.projects[1]!.id] as { units: { id: number }[] };
      const unit = tower.units.find((u) => u.code === "701")!;
      const units: Body = {};
      for (const id of [unit.id, tower.units.find((u) => u.code === "702")!.id, villas.units[0]!.id, ...home.properties.map((p) => p.id)]) units[id] = await call("GET", `/realty/units/${id}`);
      const slots = await call("GET", "/realty/slots");
      // Kept, a visit asked for, and a contract signed with two payments made.
      for (const id of [unit.id, home.properties[0]!.id, villas.units[0]!.id]) await call("PUT", `/me/realty/saved/${id}`, null, true);
      const visit = await call("POST", "/me/realty/viewings", { unit_id: villas.units[0]!.id, date: "2027-03-04", time: "11:00", note: null }, true);
      const lead = (await realty.listLeads({ appId: app.id })).items[0]!;
      const desk = { store: realty, now: new Date("2026-10-01T08:00:00Z"), by: owner.id };
      const home701 = (await realty.getUnit(app.id, unit.id))!;
      const project = (await realty.getProject(app.id, home.projects[0]!.id))!;
      const contract = (await writeContract(desk, lead, home701, { project, area: 215 }, startingTerms(home701, project, settings, "2026-10-01")))!;
      await sendContract(desk, contract);
      const waiting = await call("GET", "/me/realty", null, true);
      expect(await signContract(desk, contract, { by: "app", name: lang === "ar" ? "ليلى حسن" : "Layla Hassan" })).toBe("ok");
      for (const pay of (await realty.listInstalments({ appId: app.id, contractId: contract.id })).slice(0, 2)) await realty.payInstalment(app.id, pay.id, desk.now);
      out[lang] = { app_name: app.appName, config: ((await connector.config()) as unknown as Body).realty, home, projects, units, search: await call("GET", "/realty/search?per_page=30"), slots, saved: await call("GET", "/me/realty/saved", null, true), visit, waiting, mine: await call("GET", "/me/realty", null, true) };
    }
    check("api.json", `${JSON.stringify(out, null, 1)}\n`);
  });

  it("starts a project from Nasma: the app's own screens in daylight, in Zain (nasma.json)", async () => {
    const { app } = await company("en");
    const template = TEMPLATES.find((t) => t.id === REALTY_TEMPLATE_ID)!;
    let n = 0;
    const ctx: SectionContext = { brand: app.primaryColor, source: itemSourcesFor(app)[0] ?? null, app: app.appName!, lang: "en", w: (word: SectionWord) => String(APP_WORDS.en[word]).replaceAll("{app}", app.appName!), picture: (f) => `${BASE}/design-pictures/${f}`, newId: () => `rn-${++n}` };
    const ready = { ...defaultLayout(app, BUILT_IN_APP_DEFAULTS, NOW), languages: { default: "ar" as const, available: ["ar" as const, "en" as const, "tr" as const] } };
    const layout = startLayout(app, template, ready, NOW, ctx, null);
    const parsed = parseLayoutContent(layout, { app, now: NOW });
    expect(parsed.ok ? [] : parsed.errors).toEqual([]);
    expect(layout.tabs.map((t) => t.icon)).toEqual(["apartment", "search", "favorite", "key", "person"]);
    expect(layout.pages.find((p) => p.slug === "home")!.studio).toMatchObject({ screen: "realty_home" });
    for (const tab of layout.tabs) expect(layout.pages.find((p) => p.slug === (tab.target as { page_slug: string }).page_slug)!.studio!.header, tab.id).toBeUndefined();
    expect(layout.appearance).toMatchObject({ theme_mode: "light", font_family: "Zain" });
    const served = { ...layout, appearance: servedAppearance(layout.appearance, BASE, [], pageFontFamilies(layout.pages, layout.appearance)) };
    check("nasma.json", `${JSON.stringify({ app_name: { en: "Masaken", ar: "مساكن", tr: "Masaken" }, screens: template.project!.screens(BASE), layout: served }, null, 1)}\n`);
  });
});
