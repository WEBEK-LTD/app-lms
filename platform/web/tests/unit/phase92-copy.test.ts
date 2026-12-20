import { beforeEach, describe, expect, it } from "vitest";
import { agencyApp, agencyRunsAccount, agencyTemplates, copyAgencyApp, copyName } from "@/lib/agencies/copy";
import { addAgencyClient } from "@/lib/agencies/service";
import { newApp } from "@/lib/app/setup";
import { registerClient } from "@/lib/auth/accounts";
import { MemoryStore } from "@/lib/data/memory";
import type { Agency, App, Client } from "@/lib/data/types";
import { NOW } from "./helpers";

/** 92.7 An agency copies apps between the accounts it runs: client to client, into its templates, and from them. */

describe("92.7 copies and templates", () => {
  let store: MemoryStore;
  let agency: Agency;
  let own: Client;
  let cafe: Client;
  let bakery: Client;
  let stranger: Client;
  let app: App;
  let strangerApp: App;

  const deps = () => ({ store, now: NOW, copyBlob: null, media: null, agency });

  beforeEach(async () => {
    store = new MemoryStore();
    ({ client: own } = await registerClient(store, { name: "Nile Studio", email: "boss@studio.test", whatsapp: "+905446731942", siteUrl: "", password: null }, NOW));
    agency = (await store.createAgency({ clientId: own.id, name: "Nile Studio", status: "active", tier: "tier_1", discountBp: null, noContact: false }, NOW))!;
    ({ client: cafe } = await addAgencyClient(store, agency, { name: "Cairo Café", email: "cafe@cairo.test", whatsapp: "+201001234567", siteUrl: "" }, NOW));
    ({ client: bakery } = await addAgencyClient(store, agency, { name: "Alex Bakery", email: "bakery@alex.test", whatsapp: "+201001234568", siteUrl: "" }, NOW));
    ({ client: stranger } = await registerClient(store, { name: "Else", email: "x@else.test", whatsapp: "+201001234599", siteUrl: "", password: null }, NOW));
    app = { ...newApp(cafe.id, null, NOW, "store"), appName: "Cairo Café", primaryColor: "#123456" };
    await store.createApp(app);
    strangerApp = { ...newApp(stranger.id, null, NOW, "store"), appName: "Else" };
    await store.createApp(strangerApp);
  });

  it("knows the accounts and apps the agency runs", async () => {
    expect(await agencyRunsAccount(store, agency, own.id)).toBe(true);
    expect(await agencyRunsAccount(store, agency, cafe.id)).toBe(true);
    expect(await agencyRunsAccount(store, agency, stranger.id)).toBe(false);
    expect((await agencyApp(store, agency, app.id))?.id).toBe(app.id);
    expect(await agencyApp(store, agency, strangerApp.id)).toBeNull();
    expect(await agencyApp(store, agency, "")).toBeNull();
    expect(copyName("  Café   menu ")).toBe("Café menu");
    expect(copyName("")).toBeNull();
    expect(copyName("x".repeat(61))).toBeNull();
  });

  it("keeps a client's app as a template, then starts another client's app from it, without a plan", async () => {
    const kept = await copyAgencyApp(deps(), { appId: app.id, toClientId: own.id, name: "Café template" });
    expect(kept.ok).toBe(true);
    const template = kept.ok ? kept.result.app : null!;
    expect(template).toMatchObject({ clientId: own.id, appName: "Café template", primaryColor: "#123456" });
    expect((await agencyTemplates(store, agency)).map((a) => a.id)).toEqual([template.id]);

    const started = await copyAgencyApp(deps(), { appId: template.id, toClientId: bakery.id, name: "Alex Bakery" });
    const copy = started.ok ? started.result.app : null!;
    expect(copy).toMatchObject({ clientId: bakery.id, appName: "Alex Bakery", primaryColor: "#123456" });
    expect(await store.getLicenseForApp(bakery.id, copy.id)).toBeNull();
    // The original stays as it was.
    expect((await store.getAppById(app.id))?.clientId).toBe(cafe.id);
  });

  it("refuses an app or an account outside the agency, a bad name, a paused agency and a full account", async () => {
    expect(await copyAgencyApp(deps(), { appId: strangerApp.id, toClientId: bakery.id, name: "X" })).toEqual({ ok: false, refusal: "no_app" });
    expect(await copyAgencyApp(deps(), { appId: app.id, toClientId: stranger.id, name: "X" })).toEqual({ ok: false, refusal: "not_theirs" });
    expect(await copyAgencyApp(deps(), { appId: app.id, toClientId: bakery.id, name: " " })).toEqual({ ok: false, refusal: "name" });
    expect(await copyAgencyApp({ ...deps(), agency: { ...agency, status: "suspended" } }, { appId: app.id, toClientId: bakery.id, name: "X" })).toEqual({ ok: false, refusal: "paused" });
    for (let i = 0; i < 20; i++) await store.createApp({ ...newApp(bakery.id, null, NOW, "store"), appName: `B${i}` });
    expect(await copyAgencyApp(deps(), { appId: app.id, toClientId: bakery.id, name: "X" })).toEqual({ ok: false, refusal: "too_many" });
    expect(await store.listAppsByClient(stranger.id)).toHaveLength(1);
  });
});
