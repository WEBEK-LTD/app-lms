import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryStore } from "@/lib/data/memory";
import { cleanDemoActivity } from "@/lib/demo/cleanup";
import { ALL_DEMO_TYPES, BUILDING_DEMO_TYPES, DEMO_SIGN_IN, DEMO_SLUGS, demoIdOf, demoTypeOfSlug, isStudioDemo, REALTY_DEMO, STUDIO_DEMO_TYPES } from "@/lib/demo/constants";
import { DEMO_BRANDS, DEMO_GUIDES } from "@/lib/demo/content";
import { pickerSections, studioDemoTemplate } from "@/lib/demo/picker";
import { demoStudioScreens } from "@/lib/demo/screens";
import { setupDemoApps, type DemoSetupDeps } from "@/lib/demo/setup";
import { screenSrc } from "@/lib/marketing";
import { REALTY_SAMPLE_PROJECTS } from "@/lib/realty/samples";
import { addLead } from "@/lib/realty/leads";
import { startingSettings } from "@/lib/realty/settings";
import type { RealtyStore } from "@/lib/realty/store";
import { MemoryRealtyStore } from "@/lib/realty/store/memory";
import { bookViewing } from "@/lib/realty/viewings";
import { signContract } from "@/lib/realty/contract-flow";
import { clearPlatformSettingsCache } from "@/lib/settings/platform";
import CONTENTS from "@/lib/studio-market/demo-contents/realty.json";
import { plainScreen } from "@/lib/studio/plain-screens";
import { existsSync } from "node:fs";
import { KEY } from "./helpers";

/** 310.7 Nasma, the real estate company's demo: ready and on none of our pages while the kind is being built; made whole, and put back every day. */

const state = vi.hoisted(() => ({}) as { realty: RealtyStore });
vi.mock("@/lib/realty/store/get", () => ({ getRealtyStore: async () => state.realty }));

const BLOBS = mkdtempSync(join(tmpdir(), "realty-demo-"));
process.env.YALLAPP_BLOBS_DIR = BLOBS;
afterAll(() => rmSync(BLOBS, { recursive: true, force: true }));

const NOW = new Date("2027-01-10T09:00:00Z");
const DAY = 86_400_000;
const deps = (store: MemoryStore, now = NOW): DemoSetupDeps => ({ store, encryptionKey: KEY, putBlob: async () => {}, assetUrl: (id) => `https://yallapp.test/a/${id}`, platformUrl: "https://yallapp.test", contact: { whatsapp: "+90 544 673 19 42", email: "info@yallapp.test" }, actorEmail: "admin@yallapp.test", now });

describe("310.7 Nasma, the real estate company's demo", () => {
  beforeEach(() => {
    clearPlatformSettingsCache();
    state.realty = new MemoryRealtyStore();
  });

  it("is with Studio's demos, by its own address (310.8)", async () => {
    expect(BUILDING_DEMO_TYPES).toEqual([]);
    expect(isStudioDemo(REALTY_DEMO)).toBe(true);
    for (const list of [ALL_DEMO_TYPES, STUDIO_DEMO_TYPES, pickerSections().studio]) expect(list).toContain(REALTY_DEMO);
    expect(pickerSections().editor).not.toContain(REALTY_DEMO);
    expect(DEMO_SLUGS.realty).toBe("real-estate-company");
    expect(demoTypeOfSlug("real-estate-company")).toBe(REALTY_DEMO);
    expect(studioDemoTemplate(REALTY_DEMO).id).toBe("realty_nasma");
    for (const screen of DEMO_GUIDES.realty.screens) expect(existsSync(join(process.cwd(), "public", screenSrc(screen))), screen).toBe(true);
    // The home is the app's own screen, so how to sign in is on the sign-in screen.
    const { subtitle } = demoStudioScreens(REALTY_DEMO, "https://yallapp.test").sign_in!;
    for (const text of Object.values(subtitle)) expect(text).toContain(DEMO_SIGN_IN.code);
  });

  it("is made with its template's project, the homes and the demo number's own, and refreshed without duplicates", { timeout: 60_000 }, async () => {
    const store = new MemoryStore();
    const { realty } = state;
    const made = await setupDemoApps(deps(store), [REALTY_DEMO]);
    const app = (await store.getAppById(made.apps[0]!.appId))!;
    expect(app).toMatchObject({ demo: true, section: "studio", appType: "realty", appName: "Nasma", design: "realty_nasma", primaryColor: DEMO_BRANDS.realty.primaryColor });
    expect(demoIdOf(app)).toBe(REALTY_DEMO);
    const layout = (await store.getAppLayout(app.id))!.published!;
    expect(layout.tabs.map((t) => t.id)).toEqual(["home", "search", "saved", "mine", "account"]);
    expect(layout.languages.available).toEqual(["en", "ar", "tr"]);
    const user = (await store.getHostedUserByPhone(app.id, DEMO_SIGN_IN.e164))!;
    const look = async () => {
      const [leads, contracts, visits, saved, units] = await Promise.all([realty.listLeads({ appId: app.id }), realty.listContracts({ appId: app.id }), realty.listViewings({ appId: app.id, userId: user.id }), realty.listSaved(app.id, user.id), realty.listUnits({ appId: app.id })]);
      return { leads: leads.items.map((l) => [l.stage, l.userId === user.id]).sort(), contracts: contracts.map((c) => [c.unit, c.status, c.startsOn]).sort(), visits: visits.map((v) => [v.what, v.status, v.at.toISOString()]), saved: saved.length, sold: units.filter((u) => u.status === "sold").map((u) => u.code), reserved: units.filter((u) => u.status === "reserved").map((u) => u.code), units: units.length };
    };
    const first = await look();
    expect(first).toMatchObject({ leads: [["negotiation", true], ["won", true]], contracts: [["1002", "signed", "2026-09-13"], ["V3", "sent", "2027-01-24"]], visits: [["Rawda Tower", "confirmed", "2027-01-11T15:00:00.000Z"]], saved: 2, sold: ["1002"], reserved: ["V3"] });
    const paid = async () => (await realty.listInstalments({ appId: app.id, contractId: (await realty.listContracts({ appId: app.id, status: "signed" })).find((c) => c.unit === "1002")!.id })).filter((p) => p.paidAt).length;
    expect(await paid()).toBe(2);
    await setupDemoApps(deps(store), [REALTY_DEMO]);
    expect(await look()).toEqual(first);
    expect(await store.listAppsByClient(app.clientId)).toHaveLength(1);

    // A visitor asks, books and signs: the next day all of it is as it was, dated from then.
    const settings = (await realty.getSettings(app.id)) ?? startingSettings(app, "UTC");
    const at = { store: realty, now: NOW, by: null };
    const { lead } = await addLead(at, { appId: app.id, name: "Someone", phone: "+201000000001", source: "app" }, settings, new Set());
    await bookViewing(at, (await realty.listLeads({ appId: app.id, stages: ["negotiation"] })).items[0]!, { unitId: null, projectId: null, what: "The office", at: new Date(NOW.getTime() + 3 * DAY), userId: user.id }, settings);
    const sent = (await realty.listContracts({ appId: app.id, status: "sent" }))[0]!;
    expect(await signContract(at, sent, { by: "app", name: "Someone" })).toBe("ok");
    await cleanDemoActivity(store, new Date(NOW.getTime() + 2 * DAY));
    expect(await realty.getLead(app.id, lead.id)).toBeNull();
    const after = await look();
    expect(after).toEqual({ ...first, contracts: [["1002", "signed", "2026-09-15"], ["V3", "sent", "2027-01-26"]], visits: [["Rawda Tower", "confirmed", "2027-01-13T15:00:00.000Z"]] });
    expect(await paid()).toBe(2);
  });

  it("shows its projects large in the market's phones, named in the reader's language", () => {
    for (const lang of ["en", "ar", "tr"] as const) {
      const shown = CONTENTS[lang].items.realty_projects.map((p) => [p.title, p.subtitle]);
      expect(shown, lang).toEqual(REALTY_SAMPLE_PROJECTS.map((p) => [p.name[lang], p.city[lang]]));
    }
    for (const screen of ["realty_home", "realty_search", "realty_saved", "search", "favorites"]) expect(plainScreen(screen, "realty"), screen).toMatchObject({ look: "large", from: "realty_projects" });
    // The other kinds' stay as they were.
    expect([plainScreen("search", "car_showroom").look, plainScreen("favorites", "store").look, plainScreen("search", "food").look]).toEqual(["cards", "cards", "rows"]);
  });
});
