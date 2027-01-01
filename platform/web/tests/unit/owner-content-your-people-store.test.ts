import { phoneWith, world, type Phone } from "./owner-content-kit";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { handOf, openAll, type Hand } from "./owner-content-people-kit";
import { factOf, sectionOf } from "./owner-content-stay-checks";
import { activateClient } from "@/lib/admin/clients";
import { keyContext } from "@/lib/builds/signing";
import { encrypt } from "@/lib/crypto/encryption";
import { DEFAULT_HOSTED_SETTINGS, type App } from "@/lib/data/types";
import { days, KEY, NOW } from "./helpers";

/** 326 In-app purchases in Yallapp Business: selling the app's own courses and memberships through the stores (Dashboard › In-app purchases). */

vi.stubEnv("APP_URL", "https://yallapp.test");
vi.stubEnv("ENCRYPTION_KEY", KEY.toString("hex"));
vi.stubEnv("GOOGLE_PUBSUB_TOPIC", "projects/yallapp/topics/play");
vi.stubGlobal("fetch", async () => new Response("{}", { status: 500 }));

let phone: Phone;
let hand: Hand;
const start = async (app: Partial<App>) => {
  phone = await phoneWith({ appType: "lms", ...app });
  hand = handOf(phone);
};
const OWN = { backend: "custom_api", apiBaseUrl: "https://api.academy.test/v1", hostedSettings: { ...DEFAULT_HOSTED_SETTINGS, signInBy: "yallapp" } } as const;

describe("326 selling in the app", () => {
  beforeEach(() => start({ connector: { kind: "courses" }, appName: "Ada", androidPackage: "com.ada.app" }));

  it("turns it on and off, and checks the keys", async () => {
    const appId = phone.app.id;
    await world.store.saveStoreProduct({ id: "33333333-3333-4333-8333-333333333333", appId, productId: "course_77", kind: "course", courseId: 77, planId: null, title: "Geometry", period: null, courseIds: [77], currency: "TRY", sitePrice: "450.00", ownPrice: null, active: true, google: { status: "failed", storeState: null, price: null, error: "google_refused", at: days(1).toISOString() }, apple: null, createdAt: NOW, updatedAt: NOW });
    const page = await hand.page("store-billing");
    expect(page).toMatchObject({ title: "In-app purchases", status: { label: "Off" } });
    expect(sectionOf(page, "Google Play")!.text).toContain("No key yet.");
    expect(sectionOf(page, "Your store accounts")).not.toHaveProperty("actions");
    expect(page.children.map((x: { to: { collection: string } }) => x.to.collection)).toEqual(["store-products"]);

    expect((await hand.press("store-billing", "on", { item: "page" })).body.message).toBe("In-app purchases are on. The stores get your products within minutes.");
    expect((await hand.app()).storeBilling).toMatchObject({ enabled: true });
    await world.store.updateApp(appId, { googlePlayKeyEncrypted: encrypt("{}", KEY, keyContext.googlePlay(appId)), googlePlayClientEmail: "play@ada.test" }, NOW);
    const withKey = await hand.page("store-billing");
    expect(sectionOf(withKey, "Google Play")!.text).toContain("Key saved (play@ada.test)");
    const check = await hand.press("store-billing", "check", { item: "page" });
    expect(check).toMatchObject({ status: 409, body: { message: "It didn't work. The details are below." } });
    expect(sectionOf(await hand.page("store-billing"), "Google Play")).toMatchObject({ tone: "bad" });
    await openAll(phone, ["store-billing", "store-products"], { names: /^(Google Play|App Store|course_\d+)$/ });
    expect((await hand.press("store-billing", "off", { item: "page" })).body.message).toBe("In-app purchases are off.");
  });

  it("only says so when the plan doesn't have it: nothing is sold there", async () => {
    await activateClient(world.store, { clientId: phone.client.id, appId: phone.app.id, plan: "starter", activeUntil: days(365), paymentNote: "" }, KEY, NOW);
    const page = await hand.page("store-billing");
    expect(page.sections.map((s: { text: string }) => s.text).join(" ")).toContain("In-app purchases don't come with your plan.");
    expect(JSON.stringify(page)).not.toMatch(/upgrade|renew/i);
    expect(page.children).toEqual([]);
  });
});

describe("326 an own API's list", () => {
  beforeEach(() => start(OWN));

  it("adds courses and plans, changes, stops and sells them again, each with its product", async () => {
    const wrong = await phone.save("store-items", { kind: "course", item: "abc", title: "Algebra", price: "450", currency: "TRY" });
    expect(wrong).toMatchObject({ status: 409, body: { message: "A course's ID is the whole number your system gives it, like 12." } });
    const made = await phone.save("store-items", { kind: "course", item: "12", title: "Algebra", price: "450", currency: "TRY" });
    expect(made).toMatchObject({ status: 201, body: { id: "course-12", message: "Saved. The stores get it within minutes once selling in the app is on." } });
    expect((await phone.save("store-items", { kind: "membership", item: "gold.1", title: "Gold", price: "900", currency: "TRY", period: "year", courses: "12, 15" })).body.id).toBe("membership-gold.1");
    expect((await world.store.listStoreBillingItems(phone.app.id)).map((i) => [i.kind, i.itemId, i.price, i.period])).toEqual(expect.arrayContaining([["course", "12", "450.00", null], ["membership", "gold.1", "900.00", "year"]]));

    const plan = await hand.get("store-items/items/membership-gold.1");
    expect([factOf(plan, "Course IDs it opens"), factOf(plan, "ID")]).toEqual(["12, 15", "gold.1"]);
    const form = await hand.form("store-items", { item: "membership-gold.1" });
    expect(form.fields.map((f: { name: string }) => f.name)).toEqual(["title", "price", "currency", "courses", "fixed"]);
    expect((await phone.save("store-items", { price: "950" }, { item: "membership-gold.1" })).status).toBe(200);
    expect((await world.store.listStoreBillingItems(phone.app.id)).find((i) => i.itemId === "gold.1")).toMatchObject({ price: "950.00", period: "year", courseIds: [12, 15] });

    expect((await hand.press("store-items", "stop", { item: "course-12" })).body).toMatchObject({ message: "Stopped. The stores stop selling it within minutes; people who bought it keep it.", item: { status: { label: "Stopped" } } });
    expect((await hand.press("store-items", "sell", { item: "course-12" })).body.message).toBe("It's sold again.");

    const products = (await hand.get("store-products")).items;
    expect(products.map((p: { title: string }) => p.title).sort()).toEqual(["Algebra", "Gold"]);
    const id = products.find((p: { title: string }) => p.title === "Algebra").id;
    expect((await hand.press("store-products", "price", { item: id, values: { price: "abc" } })).body.message).toBe("Enter a price like 450 or 450.00.");
    expect((await hand.press("store-products", "price", { item: id, values: { price: "499" } })).body.message).toBe("Saved.");
    expect((await world.store.getStoreProduct(phone.app.id, id))!.ownPrice).toBe("499.00");
  });

  it("gives the developer what the API answers, and sends a lost notice again", async () => {
    await world.store.createApiWebhook({ id: "44444444-4444-4444-8444-444444444444", appId: phone.app.id, event: "purchase.completed", subject: "7", status: "failed", attempts: 9, nextAttemptAt: null, lastAttemptAt: NOW, lastStatus: 500, lastError: "Your API answered HTTP 500.", createdAt: days(-1), deliveredAt: null, data: { event: { product_id: "course_12" } } as never });
    const page = await hand.page("store-billing");
    expect(factOf(page, "What's ready in each store (public, no token):")).toContain("/billing/products?platform=android");
    expect(page.sections.some((s: { text: string; tone?: string }) => s.tone === "warn" && s.text.startsWith("1 purchase notice didn't reach your API."))).toBe(true);
    const [notice] = (await hand.get("purchase-notices")).items;
    expect(notice).toMatchObject({ title: "Bought or renewed: course_12", waiting: true });
    expect([200, 409]).toContain((await hand.press("purchase-notices", "again", { item: notice.id })).status);
    await phone.save("store-items", { kind: "course", item: "12", title: "الجبر", price: "450", currency: "TRY" });
    await openAll(phone, ["store-billing", "store-items", "store-products", "purchase-notices"], { names: /^(Google Play|App Store|[A-Z]{3}|.*API.*)$/ });
  });

  it("sends an own API that signs its people in itself to App sign-in", async () => {
    await start({ ...OWN, hostedSettings: null });
    const page = await hand.page("store-billing");
    expect(page.sections[1].facts[0].to).toMatchObject({ collection: "app-sign-in", as: "item" });
    await openAll(phone, ["store-billing"]);
  });
});
