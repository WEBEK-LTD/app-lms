import { describe, expect, it } from "vitest";
import { ar, en, tr } from "@/i18n/dashboard/builds";
import { newApp } from "@/lib/app/setup";
import { MemoryStore } from "@/lib/data/memory";
import type { App } from "@/lib/data/types";
import { courierAppNameOf, courierListing, courierPackageOf, hasSecondApp, secondAppPeopleOf, secondAppRoleOf } from "@/lib/delivery/courier-app";
import { reviewNotes } from "@/lib/delivery/review";
import { deliverySettingsOf } from "@/lib/delivery/settings";
import { twoAppsOf } from "@/lib/delivery/two-apps";
import { hsReportOf } from "@/lib/home-services/report";
import { makeHomeServicesSamples } from "@/lib/home-services/samples";
import { DEFAULT_HS_SETTINGS } from "@/lib/home-services/settings";
import { MemoryHomeServicesStore } from "@/lib/home-services/store/memory";
import { HomeServicesConnector } from "@/lib/hosted/connectors/home-services";

/** 331.6 The professionals' own app in the stores, and the stores' reviewers on both sides of it. */
const NOW = new Date("2027-03-10T09:00:00Z");
const PHONE = "+447700900199";
/* eslint-disable @typescript-eslint/no-explicit-any -- answers read as the app reads them. */

async function company() {
  const store = new MemoryStore();
  const hs = new MemoryHomeServicesStore();
  const owner = await store.createUser({ email: "o@hs.test", name: "Hoda", passwordHash: null, now: NOW });
  const client = await store.createClient({ userId: owner.id, whatsapp: "+201012345678", siteUrl: "", now: NOW });
  const base = newApp(client.id, null, NOW, "home_services");
  const app: App = { ...base, section: "studio", backend: "hosted", connector: { kind: "home_services" }, appName: "Osta", androidPackage: "test.osta.app", iosBundleId: "test.osta.app", hostedSettings: { ...base.hostedSettings, reviewPhone: PHONE, reviewEmail: null, reviewCode: "123456" } as App["hostedSettings"] };
  await store.createApp(app);
  const settings = { ...DEFAULT_HS_SETTINGS, currency: "EGP" as const };
  await hs.saveSettings(app.id, settings);
  await makeHomeServicesSamples({ hs, app, now: NOW, lang: "en", sample: false });
  const user = async (phone: string, name: string) => (await store.createHostedUser({ appId: app.id, phone, name, email: null, city: null, now: NOW }))!;
  const connector = new HomeServicesConnector({ store, app, assetUrl: (id) => `/a/${id}`, platformUrl: "https://demo.test", services: async () => hs, settings: async () => settings });
  const call = async (method: string, path: string, who: any, body: any = null) => {
    const url = new URL(path, "http://x");
    return (await connector.handle({ method, path: url.pathname.slice(1).split("/"), query: url.searchParams, body, user: who, now: NOW, lang: "en" } as never)) as { status: number; body: any };
  };
  return { store, hs, app, user, call };
}

describe("331.6 the professionals' own app", () => {
  it("is built with the driver role under its own name, package and listing", async () => {
    const { store, app } = await company();
    expect([secondAppRoleOf(app), secondAppPeopleOf(app), secondAppPeopleOf({ appType: "rides" }), secondAppPeopleOf({ appType: "food" })]).toEqual(["driver", "pro", "driver", "courier"]);
    const settings = deliverySettingsOf(null);
    expect(hasSecondApp(app, settings)).toBe(true);
    expect(courierAppNameOf(app, settings)).toBe("Osta Pro");
    expect(courierAppNameOf(app, { courierAppName: "Osta for the trade" })).toBe("Osta for the trade");
    const listing = courierListing({ storeTitle: "Osta", shortDescription: "", fullDescription: "", supportEmail: "a@b.test", privacyUrl: "https://b.test", phoneScreenshots: [], iphoneScreenshots: [] } as never, app, settings);
    expect(listing.shortDescription.length).toBeLessThanOrEqual(80);
    expect(`${listing.shortDescription} ${listing.fullDescription}`).not.toMatch(/driver|ride/i);
    expect(await twoAppsOf(store, app, null)).toMatchObject({ role: "pro", before: false, onPlan: false, settingsPath: "/dashboard/home-services/settings", second: { name: "Osta Pro", android: courierPackageOf("test.osta.app", "driver") } });
    const parts = ["Title", "Text", "Start", "Latest", "None", "FirebaseAndroidOk", "FirebaseAndroidMissing", "FirebaseIosOk", "FirebaseIosMissing", "Files", "Off"];
    for (const words of [en, ar, tr] as unknown as Record<string, string>[]) expect(parts.filter((p) => !words[`pro${p}`])).toEqual([]);
  });

  it("is tried by the stores' reviewers without anyone else seeing it", async () => {
    const { hs, app, user, call } = await company();
    const notes = reviewNotes(app, deliverySettingsOf(null))!;
    expect(notes.customer).toContain(PHONE);
    expect(notes.courier).toContain("Osta Pro");
    const reviewer = await user(PHONE, "Reviewer");
    // In the professionals' app: who they are, and a job they can finish.
    expect((await call("GET", "/me/home-services/pro", reviewer)).body.pro).toMatchObject({ status: "active", name: "App Review" });
    const work = (await call("GET", "/me/home-services/pro/orders", reviewer)).body;
    expect(work.jobs).toHaveLength(1);
    for (const status of ["on_the_way", "arrived", "working", "done"]) expect((await call("POST", `/me/home-services/pro/orders/${work.jobs[0].id}/status`, reviewer, { status })).status, status).toBe(200);
    expect((await call("GET", "/me/home-services/pro/orders", reviewer)).body.jobs).toHaveLength(1);
    // As a customer: a price at once, and the job to its end.
    const home = (await call("GET", "/home-services/home?lat=25.2&lng=55.27", null)).body;
    const asked = (await call("POST", "/me/home-services/orders", reviewer, { service_id: home.services[0].id, problem: "A leak", place: { address: "1 Example Street", lat: 25.2, lng: 55.27 } })).body;
    expect(asked.offers).toHaveLength(1);
    expect((await call("POST", `/me/home-services/orders/${asked.id}/choose`, reviewer, { offer_id: asked.offers[0].id })).status).toBe(200);
    // Nobody else meets them: not the customers, nor the company's own professionals, nor its figures.
    expect(JSON.stringify(home)).not.toContain("App Review");
    const someone = await user("+447700900150", "Mona");
    const hers = (await call("POST", "/me/home-services/orders", someone, { service_id: home.services[0].id, problem: "A leak", place: { address: "Al Nasr Street", lat: 25.2, lng: 55.27 } })).body;
    expect(hers.offers).toEqual([]);
    expect((await call("GET", "/me/home-services/pro/orders", reviewer)).body.near).toEqual([]);
    const again = (await call("POST", "/me/home-services/orders", reviewer, { service_id: home.services[0].id, problem: "Another", place: { address: "1 Example Street", lat: 25.2, lng: 55.27 } })).body;
    const real = (await hs.listPros(app.id)).find((p) => p.name !== "App Review" && p.services.includes(home.services[0].id))!;
    const worker = await user("+447700900151", real.name);
    await hs.updatePro(app.id, real.id, { userId: worker.id, phone: worker.phone });
    const near = (await call("GET", "/me/home-services/pro/orders", worker)).body.near.map((o: any) => o.id);
    expect(near).toContain(hers.id);
    expect(near).not.toContain(again.id);
    const all = (await hs.listOrders({ appId: app.id, limit: 50 })).items;
    expect(hsReportOf(all, new Date(0), new Date("2028-01-01"), NOW, "UTC")).toMatchObject({ requests: 1, done: 0, salesCents: 0 });
    expect([...(await hs.balances(app.id)).values()].every((c) => c === 0)).toBe(true);
  });
});
