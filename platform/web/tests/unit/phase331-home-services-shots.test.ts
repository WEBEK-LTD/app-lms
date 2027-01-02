import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { newApp } from "@/lib/app/setup";
import { MemoryStore } from "@/lib/data/memory";
import type { App } from "@/lib/data/types";
import { pageFontFamilies, servedAppearance } from "@/lib/fonts/look";
import { HS_SAMPLE_PROS, HS_SAMPLE_SERVICES, makeHomeServicesSamples } from "@/lib/home-services/samples";
import { DEFAULT_HS_SETTINGS } from "@/lib/home-services/settings";
import { MemoryHomeServicesStore } from "@/lib/home-services/store/memory";
import { HomeServicesConnector } from "@/lib/hosted/connectors/home-services";
import { BUILT_IN_APP_DEFAULTS, defaultLayout } from "@/lib/pages/defaults";
import { itemSourcesFor } from "@/lib/pages/sources";
import { parseLayoutContent } from "@/lib/pages/validate";
import { APP_WORDS } from "@/lib/studio/app-words";
import { HOME_SERVICES_TEMPLATE_ID } from "@/lib/studio/home-services-template";
import { TEMPLATES, type SectionContext, type SectionWord } from "@/lib/studio/sections";
import { startLayout } from "@/lib/studio/start";
import { expectContract } from "./contract";

/**
 * 331 A home services company as its app is tried: its samples and one
 * request at every step from its first price to its warranty, as the hosted
 * API answers them, in Arabic and English (mobile/test/support/home_services/
 * api.json), and a project started from Osta (osta.json); read by
 * mobile/test/support/home_services_fake.dart. On a fixed day, so the files
 * stay the same. YALLAPP_WRITE_HS_SHOTS=1 writes them again.
 */

const NOW = new Date("2027-03-01T08:00:00Z");
const BASE = "https://demo.yallapp.test";
const FOLDER = join(process.cwd(), "..", "..", "mobile", "test", "support", "home_services");
/** The middle of the town, and the customer's door in it. */
const TOWN = { lat: 60.1716, lng: 24.9443 };
const HOME = { lat: 60.17003, lng: 24.94674 };
/* eslint-disable @typescript-eslint/no-explicit-any -- the answers are read as the app reads them. */
type Body = Record<string, any>;

function check(name: string, data: string): void {
  const file = join(FOLDER, name);
  if (process.env.YALLAPP_WRITE_HS_SHOTS) {
    mkdirSync(FOLDER, { recursive: true });
    writeFileSync(file, data);
  }
  expect(readFileSync(file, "utf8"), `mobile/test/support/home_services/${name} is out of date`).toBe(data);
}

async function company(lang: "en" | "ar" | "tr") {
  const store = new MemoryStore();
  const hs = new MemoryHomeServicesStore();
  const owner = await store.createUser({ email: "o@hs.test", name: "Hoda", passwordHash: null, now: NOW });
  const client = await store.createClient({ userId: owner.id, whatsapp: "+201012345678", siteUrl: "", now: NOW });
  const app: App = { ...newApp(client.id, null, NOW, "home_services"), section: "studio", backend: "hosted", connector: { kind: "home_services" }, appName: lang === "ar" ? "الأسطى" : "Osta" };
  await store.createApp(app);
  const settings = { ...DEFAULT_HS_SETTINGS, currency: "EGP" as const, phone: "+447700900100", timeZone: "Africa/Cairo", joining: { on: true, documents: lang === "ar" ? ["بطاقة الهوية"] : ["Identity card"] } };
  await hs.saveSettings(app.id, settings);
  const made = await makeHomeServicesSamples({ hs, app, now: NOW, lang, sample: false, town: TOWN });
  const person = async (phone: string, name: string) => (await store.createHostedUser({ appId: app.id, phone, name, email: null, city: null, now: NOW }))!;
  const mona = await person("+447700900101", lang === "ar" ? "منى أحمد" : "Mona Ahmed");
  const connector = new HomeServicesConnector({ store, app, assetUrl: (id) => `${BASE}/a/${id}`, platformUrl: BASE, services: async () => hs, settings: async () => settings });
  let now = NOW;
  const call = async (method: string, path: string, user: typeof mona | null = null, body: unknown = null): Promise<Body> => {
    const url = new URL(path, "http://x");
    const answer = (await connector.handle({ method, path: url.pathname.slice(1).split("/"), query: url.searchParams, body, user, now, lang } as never)) as { status: number; body: Body };
    expect(answer.status, `${method} ${path}: ${JSON.stringify(answer.body)}`).toBeLessThan(300);
    expectContract(method, url.pathname.replace(/\/pros\/\d+/, "/pros/{pro_id}").replace(/\/orders\/\d+/, "/orders/{order_id}"), answer);
    return answer.body;
  };
  return { store, hs, app, settings, connector, call, mona, made, person, later: (minutes: number) => void (now = new Date(NOW.getTime() + minutes * 60_000)) };
}

describe("331 the home services company's samples and template", () => {
  it("are believable trades and people in each language, on pictures there are, none of them someone's", async () => {
    for (const lang of ["en", "ar", "tr"] as const) {
      const { hs, app, made } = await company(lang);
      expect(made).toBe(HS_SAMPLE_SERVICES.length + HS_SAMPLE_PROS.length);
      const pros = await hs.listPros(app.id);
      expect(pros.every((p) => p.userId === null && p.phone === null && p.documents.length === 0)).toBe(true);
      if (lang === "ar") expect(pros.every((p) => /[؀-ۿ]/.test(p.name))).toBe(true);
      const pictures = [...(await hs.listServices(app.id)).map((s) => s.image), ...pros.flatMap((p) => [p.photo, ...p.works])];
      for (const p of pictures) expect(p && "path" in p && existsSync(join(process.cwd(), "public", p.path)), JSON.stringify(p)).toBe(true);
      // Asked again, nothing is made twice.
      expect(await makeHomeServicesSamples({ hs, app, now: NOW, lang, sample: true, town: TOWN })).toBe(0);
    }
  });

  it("answers the app's screens as the hosted API does (api.json)", async () => {
    const out: Body = {};
    for (const lang of ["ar", "en"] as const) {
      const { hs, app, connector, call, mona, person, later } = await company(lang);
      const at = `lat=${HOME.lat}&lng=${HOME.lng}`;
      const home = await call("GET", `/home-services/home?${at}`);
      const people = (await hs.listPros(app.id)).sort((a, b) => a.id - b.id);
      const hassan = people[1]!;
      const others = people.filter((p) => p.services.includes(home.services[0].id)).slice(0, 3);
      // What people said, each after a job of theirs.
      const said = lang === "ar" ? [["هدى سالم", "شرح لي العطل قبل أن يبدأ، والسعر لم يتغيّر."], ["ياسين عمر", "وصل قبل موعده، ونظّف المكان بعد العمل."]] : [["Huda Salem", "He explained the fault before starting, and the price stayed the same."], ["Yaseen Omar", "He came early and cleaned up after the work."]];
      const pros: Body = {};
      for (const [i, p] of people.entries()) {
        const [name, review] = said[i % 2]!;
        if (p.starsCount > 0) await hs.createOrder({ appId: app.id, userId: null, serviceId: p.services[0]!, status: "done", proId: p.id, at: null, ...HOME, expiresAt: NOW, cents: 200_00, payment: "cash", paidAt: NOW, doneAt: NOW, warrantyUntil: null, warrantyOf: null, stars: 5, sample: false, problem: "", note: null, photos: [], address: "", details: null, customerName: name!, customerPhone: null, wantedProId: null, passed: [], steps: [], warrantyDays: 0, commissionCents: 0, review: review!, cancelledBy: null, lang: null }, NOW);
        pros[p.id] = await call("GET", `/home-services/pros/${p.id}?${at}`);
      }
      // One request, looked at after every step.
      const steps: Body = {};
      const worker = await person("+447700900102", hassan.name);
      await hs.updatePro(app.id, hassan.id, { userId: worker.id, phone: worker.phone }, NOW);
      const asked = await call("POST", "/me/home-services/orders", mona, { service_id: home.services[0].id, problem: home.services[0].problems[0], place: { address: lang === "ar" ? "شارع النصر" : "Al Nasr Street", details: lang === "ar" ? "الدور الثالث" : "Third floor", ...HOME } });
      // And as the professional sees it, beside two others near him.
      const pro: Body = { jobs: {} };
      const near = [
        { service: 0, problem: 1, lat: 0.0019, lng: -0.0052, name: lang === "ar" ? "سلمى كريم" : "Salma Karim" },
        { service: 3, problem: 1, lat: -0.0031, lng: -0.0014, name: lang === "ar" ? "آدم حسين" : "Adam Hussein" },
      ];
      for (const [i, n] of near.entries()) {
        const who = await person(`+44770090011${i}`, n.name);
        await call("POST", "/me/home-services/orders", who, { service_id: home.services[n.service].id, problem: home.services[n.service].problems[n.problem], place: { address: lang === "ar" ? "حي الزهور" : "Al Zohour", lat: HOME.lat + n.lat, lng: HOME.lng + n.lng } });
      }
      pro.me = await call("GET", "/me/home-services/pro", worker);
      pro.near = (await call("GET", "/me/home-services/pro/orders", worker)).near;
      const look = async (name: string) => {
        steps[name] = await call("GET", `/me/home-services/orders/${asked.id}`, mona);
        pro.jobs[name] = await call("GET", `/me/home-services/pro/orders/${asked.id}`, worker);
      };
      await look("open");
      const terms: Record<number, [cents: number, minutes: number, days: number]> = { 0: [220_00, 14, 14], 1: [250_00, 30, 30], 2: [190_00, 45, 30] };
      for (const [i, p] of others.entries()) await hs.saveOffer({ appId: app.id, orderId: asked.id, proId: p.id, cents: terms[i]![0], minutes: terms[i]![1], warrantyDays: terms[i]![2], note: null }, 5, NOW);
      await look("priced");
      await call("POST", `/me/home-services/orders/${asked.id}/choose`, mona, { offer_id: steps.priced.offers.find((o: Body) => o.pro.id === hassan.id).id });
      await look("chosen");
      for (const [i, status] of ["on_the_way", "arrived", "working", "done"].entries()) {
        later(i * 15 + 1);
        await call("POST", `/me/home-services/pro/orders/${asked.id}/status`, worker, { status });
        if (status === "on_the_way") await call("PUT", "/me/home-services/pro/position", worker, { lat: HOME.lat + 0.004, lng: HOME.lng + 0.002 });
        await look(status);
      }
      pro.earnings = await call("GET", "/me/home-services/pro/earnings", worker);
      out[lang] = { app_name: app.appName, config: ((await connector.config()) as unknown as Body).home_services, home, pros, steps, pro };
    }
    check("api.json", `${JSON.stringify(out, null, 1)}\n`);
  });

  it("starts a project from Osta: the app's own screens under its elements (osta.json)", async () => {
    const { app } = await company("en");
    const template = TEMPLATES.find((t) => t.id === HOME_SERVICES_TEMPLATE_ID)!;
    let n = 0;
    const ctx: SectionContext = { brand: app.primaryColor, source: itemSourcesFor(app)[0] ?? null, app: app.appName!, lang: "en", w: (word: SectionWord) => String(APP_WORDS.en[word]).replaceAll("{app}", app.appName!), picture: (f) => `${BASE}/design-pictures/${f}`, newId: () => `hn-${++n}` };
    const ready = { ...defaultLayout(app, BUILT_IN_APP_DEFAULTS, NOW), languages: { default: "ar" as const, available: ["ar" as const, "en" as const, "tr" as const] } };
    const layout = startLayout(app, template, ready, NOW, ctx, null);
    const parsed = parseLayoutContent(layout, { app, now: NOW });
    expect(parsed.ok ? [] : parsed.errors).toEqual([]);
    expect(layout.tabs.map((t) => t.icon)).toEqual(["home", "receipt_long", "person"]);
    expect(layout.pages.find((p) => p.slug === "home")!.studio).toMatchObject({ screen: "hs_home" });
    const served = { ...layout, appearance: servedAppearance(layout.appearance, BASE, [], pageFontFamilies(layout.pages, layout.appearance)) };
    check("osta.json", `${JSON.stringify({ app_name: { en: "Osta", ar: "الأسطى", tr: "Osta" }, screens: template.project!.screens(BASE), layout: served }, null, 1)}\n`);
  });
});
