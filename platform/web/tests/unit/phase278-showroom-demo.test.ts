import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { ENGINES, KINDS, demoSlugOfKind } from "@/lib/app/kinds";
import { MemoryStore } from "@/lib/data/memory";
import { cleanDemoActivity } from "@/lib/demo/cleanup";
import { DEMO_SIGN_IN, DEMO_SLUGS, demoTypeOfSlug, isStudioDemo, SHOWROOM_DEMO, SHOWROOM_DEMO_TEMPLATE, STUDIO_DEMO_TYPES } from "@/lib/demo/constants";
import { DEMO_BRANDS, DEMO_GUIDES } from "@/lib/demo/content";
import { DEMO_DESIGN_TYPES } from "@/lib/demo/look";
import { demoItems, pickerSections, startLooks, studioDemoTemplate } from "@/lib/demo/picker";
import { DEMO_TAB_BARS, demoStudioScreens } from "@/lib/demo/screens";
import { setupDemoApps, type DemoSetupDeps } from "@/lib/demo/setup";
import { SHOWROOM_VISITOR } from "@/lib/demo/showroom";
import { makeFromDemo } from "@/lib/demo/start";
import { STUDIO_SOLUTIONS } from "@/lib/marketing";
import { solutionFor } from "@/lib/marketing-lang";
import { clearPlatformSettingsCache } from "@/lib/settings/platform";
import { SHOWROOM_SAMPLE_CARS } from "@/lib/showroom/samples";
import { systemLookFor } from "@/lib/studio/premium-chrome";
import { MAJD_PROJECT } from "@/lib/studio/showroom-premium";
import { signatureLooksOf } from "@/lib/studio/demo-designs";
import { STORIES } from "@/site/story/stories";
import { KEY } from "./helpers";

/**
 * 278 The owner: "Make the car showroom demo." Majd Motors is the car
 * showroom's Studio demo, the project its lead template Majd starts (as
 * the premium academy is its template's): Riyadh, the showroom's sample
 * cars (new, used and classic cars for sale, two for rent) with their CC0
 * photos, rentals paid in the app by a deposit with a security deposit,
 * test drives, questions and cars offered; the demo number has its own
 * day at the showroom, dated from today by the daily job. It shows where
 * the other Studio demos do: /demo/studio, /start, Admin › Demo apps, its
 * solution's page and its story.
 */

const BLOBS = mkdtempSync(join(tmpdir(), "showroom-demo-"));
process.env.YALLAPP_BLOBS_DIR = BLOBS;
afterAll(() => rmSync(BLOBS, { recursive: true, force: true }));

// A Sunday: the showroom is closed on Fridays.
const NOW = new Date("2026-12-13T09:00:00Z");
const HOUR = 3_600_000;

function deps(store: MemoryStore, now: Date = NOW): DemoSetupDeps {
  return { store, encryptionKey: KEY, putBlob: async () => {}, assetUrl: (id) => `https://yallapp.test/a/${id}`, platformUrl: "https://yallapp.test", contact: { whatsapp: "+90 544 673 19 42", email: "info@yallapp.test" }, actorEmail: "admin@yallapp.test", now };
}

beforeEach(() => clearPlatformSettingsCache());

describe("278 Majd Motors: the car showroom's demo", () => {
  it("is a Studio demo of the car showroom kind, at /demo/studio#car-showroom, and the community still has none", () => {
    expect(isStudioDemo(SHOWROOM_DEMO)).toBe(true);
    expect(STUDIO_DEMO_TYPES).toContain("car_showroom");
    expect(pickerSections().studio).toContain("car_showroom");
    expect(pickerSections().editor).not.toContain("car_showroom");
    expect(DEMO_SLUGS.car_showroom).toBe("car-showroom");
    expect(demoTypeOfSlug("car-showroom")).toBe("car_showroom");
    expect(ENGINES.car_showroom.demo).toEqual({ slug: "car-showroom" });
    expect(demoSlugOfKind(KINDS.find((k) => k.engine === "community")!)).toBeNull();
    expect(DEMO_BRANDS.car_showroom).toMatchObject({ appName: "Majd Motors", languages: ["en", "ar", "tr"], primaryColor: MAJD_PROJECT.primary });
    // Its screens on /demo and /start are Majd's real ones.
    expect(DEMO_GUIDES.car_showroom.screens).toEqual(["showroom-majd-home", "showroom-majd-car", "showroom-majd-rent-cars"]);
    // Its design is its template Majd: no Signature looks, no page design of its own.
    expect(signatureLooksOf("car_showroom")).toEqual([]);
    expect(startLooks("car_showroom")).toEqual([]);
    expect(DEMO_DESIGN_TYPES).not.toContain("car_showroom");
    expect(studioDemoTemplate("car_showroom").id).toBe(SHOWROOM_DEMO_TEMPLATE);
    expect(demoItems("car_showroom")).toEqual({ list: "showroom_cars", noun: "cars", count: SHOWROOM_SAMPLE_CARS.length });
  });

  it("turns on its solution page's demo box and its story's Try the demo", () => {
    for (const lang of ["en", "ar", "tr"] as const) expect(solutionFor(lang, "car-showroom")).toMatchObject({ hasDemo: true, demoSlug: "car-showroom" });
    expect(STUDIO_SOLUTIONS.every((s) => s.hasDemo)).toBe(true);
    expect(STORIES["car-showroom"].demos).toEqual(["car_showroom"]);
  });

  it("opens on Majd's sign-in screen, account menu and floating bar, with premium system screens", () => {
    const screens = demoStudioScreens("car_showroom", "https://yallapp.test");
    expect(screens).toEqual(MAJD_PROJECT.screens("https://yallapp.test"));
    for (const screen of ["account", "settings", "sign_in", "code"] as const) expect(systemLookFor(screens.system, screen), screen).not.toBeNull();
    expect(DEMO_TAB_BARS.car_showroom).toEqual(MAJD_PROJECT.tab_bar);
  });

  it("is made with Majd's whole project, the showroom's settings, its cars and their photos, and refreshed without duplicates", { timeout: 60_000 }, async () => {
    const store = new MemoryStore();
    const result = await setupDemoApps(deps(store), ["car_showroom"]);
    const app = (await store.getAppById(result.apps[0]!.appId))!;
    expect(app).toMatchObject({ demo: true, section: "studio", backend: "hosted", appType: "car_showroom", appName: "Majd Motors", design: SHOWROOM_DEMO_TEMPLATE });
    const layout = (await store.getAppLayout(app.id))!.published!;
    expect(layout.tabs.map((t) => t.id)).toEqual(["home", "cars", "saved", "bookings", "account"]);
    expect(layout.tab_bar).toMatchObject({ design: "float" });
    expect(layout.appearance).toMatchObject({ theme_mode: "dark", user_can_change_mode: true });
    expect(layout.languages.available).toEqual(["en", "ar", "tr"]);
    // How to sign in to the demo, at the end of its home.
    expect(JSON.stringify(layout.pages.find((p) => p.slug === "home")!.studio)).toContain(DEMO_SIGN_IN.display);

    const settings = (await store.getShowroomSettings(app.id))!;
    expect(settings).toMatchObject({ name: "Majd Motors", city: "Riyadh", currency: "SAR", timeZone: "Asia/Riyadh", closedDays: [5], inquiries: true });
    expect(settings.testDrives.on).toBe(true);
    expect(settings.sellYourCar.on).toBe(true);
    // Rent paid in the app by a deposit, and a security deposit paid with the booking.
    expect(settings.rentals).toMatchObject({ on: true, paymentMode: "deposit", depositPercent: 20, securityMode: "online", securityCents: 150_000 });

    const cars = await store.listShowroomVehicles(app.id);
    expect(cars.map((c) => c.reference).sort()).toEqual(SHOWROOM_SAMPLE_CARS.map((s) => s.car.reference).sort());
    expect(cars.every((c) => c.active && c.photos.length > 0)).toBe(true);
    expect(new Set(cars.map((c) => c.listing))).toEqual(new Set(["sale", "rent"]));
    expect(cars.some((c) => c.condition === "new")).toBe(true);
    for (const id of cars.flatMap((c) => c.photos)) expect(await store.getAsset(id), id).not.toBeNull();

    // A car changed by hand is back as the demo has it; nothing is made twice.
    const porsche = cars.find((c) => c.reference === "D-1991")!;
    await store.updateShowroomVehicle(app.id, porsche.id, { active: false, model: "Changed" }, NOW);
    await setupDemoApps(deps(store, new Date(NOW.getTime() + HOUR)), ["car_showroom"]);
    const again = await store.listShowroomVehicles(app.id);
    expect(again).toHaveLength(cars.length);
    expect(again.find((c) => c.id === porsche.id)).toMatchObject({ active: true, model: porsche.model });
  });

  it("gives the demo number its day at the showroom, from today, and the daily job dates it again", { timeout: 60_000 }, async () => {
    const store = new MemoryStore();
    const result = await setupDemoApps(deps(store), ["car_showroom"]);
    const app = (await store.getAppById(result.apps[0]!.appId))!;
    const user = (await store.getHostedUserByPhone(app.id, DEMO_SIGN_IN.e164))!;
    const visit = async () => ({
      rentals: (await store.listShowroomRentals({ appId: app.id, userId: user.id, page: 1, perPage: 50 })).items,
      drives: (await store.listShowroomTestDrives({ appId: app.id, userId: user.id, page: 1, perPage: 50 })).items,
      asked: (await store.listShowroomInquiries({ appId: app.id, userId: user.id, page: 1, perPage: 50 })).items,
      offered: (await store.listShowroomSellRequests({ appId: app.id, userId: user.id, page: 1, perPage: 50 })).items,
      saved: await store.listShowroomSaved(app.id, user.id),
    });
    const first = await visit();
    expect(first.rentals).toHaveLength(1);
    expect(first.rentals[0]).toMatchObject({ sample: true, status: "confirmed", paymentStatus: "deposit_paid", securityStatus: "held", insurance: true });
    expect(first.rentals[0]!.paidCents).toBeGreaterThan(0);
    expect(first.rentals[0]!.pickupDate > "2026-12-13").toBe(true);
    expect(first.drives).toHaveLength(1);
    expect(first.drives[0]).toMatchObject({ status: "confirmed", reply: SHOWROOM_VISITOR.testDrive.reply });
    expect(first.drives[0]!.startsAt.getTime()).toBeGreaterThan(NOW.getTime());
    expect(first.asked).toHaveLength(1);
    expect(first.asked[0]).toMatchObject({ status: "answered", reply: SHOWROOM_VISITOR.inquiry.reply });
    expect(first.offered).toHaveLength(1);
    expect(first.offered[0]).toMatchObject({ status: "offer_made", make: "Toyota", offerCents: SHOWROOM_VISITOR.offered.offerSar * 100 });
    expect(first.saved).toHaveLength(2);

    // Made again (Admin › Demo apps): nothing twice.
    await setupDemoApps(deps(store, new Date(NOW.getTime() + HOUR)), ["car_showroom"]);
    const second = await visit();
    expect([second.rentals.length, second.drives.length, second.asked.length, second.offered.length, second.saved.length]).toEqual([1, 1, 1, 1, 2]);

    // A visitor's own test drive goes after a day; the demo number's day is dated from the new day.
    const car = (await store.listShowroomVehicles(app.id)).find((c) => c.reference === "D-2015")!;
    const own = await store.createShowroomTestDrive(
      { appId: app.id, vehicleId: car.id, userId: user.id, status: "requested", startsAt: new Date(NOW.getTime() + 30 * HOUR), minutes: 30, contact: { name: "Visitor", phone: DEMO_SIGN_IN.e164, email: null }, note: "Mine", vehicle: { make: car.make, model: car.model, year: car.year, photo: null }, reply: null, lang: "en", createdAt: NOW, updatedAt: NOW },
      () => null,
    );
    expect(own).not.toBeNull();
    const later = new Date(NOW.getTime() + 3 * 24 * HOUR);
    await cleanDemoActivity(store, later);
    const third = await visit();
    expect(third.drives.map((d) => d.note)).toEqual([SHOWROOM_VISITOR.testDrive.note]);
    expect(third.drives[0]!.startsAt.getTime()).toBeGreaterThan(later.getTime());
    expect(third.rentals).toHaveLength(1);
    expect(third.rentals[0]!.id).toBe(first.rentals[0]!.id);
    expect(third.rentals[0]!.pickupDate > first.rentals[0]!.pickupDate).toBe(true);
    expect([third.asked.length, third.offered.length, third.saved.length]).toEqual([1, 1, 2]);
  });

  it("starts an owner's project from /start as Majd, with the demo's cars as samples", { timeout: 60_000 }, async () => {
    const store = new MemoryStore();
    const { app } = await makeFromDemo(store, { clientId: "client-1", plan: null }, { demo: "car_showroom", name: "Selin Cars", colour: "#1F5C4A", logoAssetId: null, iconAssetId: null }, NOW);
    expect(app).toMatchObject({ section: "studio", appType: "car_showroom", appName: "Selin Cars", design: SHOWROOM_DEMO_TEMPLATE, primaryColor: "#1F5C4A" });
    const layout = (await store.getAppLayout(app.id))!.draft;
    expect(layout.tabs.map((t) => t.id)).toEqual(["home", "cars", "saved", "bookings", "account"]);
    expect(layout.tab_bar).toMatchObject({ design: "float" });
    expect(await store.listShowroomVehicles(app.id)).toHaveLength(SHOWROOM_SAMPLE_CARS.length);
  });
});
