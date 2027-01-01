import { teamWith, textsOf, walk, type Team } from "./admin-content-kit";
import { randomUUID } from "node:crypto";
import { beforeEach, describe, expect, it } from "vitest";
import { newApp } from "@/lib/app/setup";
import { registerClient } from "@/lib/auth/accounts";
import type { AppAddon } from "@/lib/addons/types";
import { planTrial } from "@/lib/billing/trial";
import { clearPlatformSettingsCache, getPlans, platformSetting } from "@/lib/settings/platform";
import { regularEditorOpen } from "@/lib/regular-editor";
import type { Plan } from "@/lib/plans";
import { YALLA_ITEM_NAMES } from "@/lib/yalla/types";

/** 326 Admin › Plans, Add-ons and Yalla LMS & theme in Yallapp Business. */

let team: Team;
beforeEach(async () => {
  team = await teamWith();
  await rate();
});

const rate = async () => {
  await team.store.setPlatformSetting("billing", { planProvider: "kashier", egpPerUsd: 50, methods: ["kashier"] }, "boss@yallapp.test", new Date());
  clearPlatformSettingsCache();
};
const plan = async (id: Plan) => {
  clearPlatformSettingsCache();
  return (await getPlans(team.store))[id];
};
const setting = async <K extends Parameters<typeof platformSetting>[1]>(key: K) => (await platformSetting(team.store, key, { fresh: true }))?.value;
const ids = (list: { items: { id: string }[] }) => list.items.map((i) => i.id);
const buttons = (page: { sections: { actions?: { id: string }[] }[]; actions: { id: string }[] }) => [...page.actions, ...page.sections.flatMap((s) => s.actions ?? [])].map((a) => a.id);

async function account(name = "Ada") {
  const now = new Date();
  const { client } = await registerClient(team.store, { name, email: `${name.toLowerCase()}@clients.test`, whatsapp: "+905446731942", siteUrl: "", password: null }, now);
  const app = { ...newApp(client.id, null, now, "store"), appName: `${name} Store` };
  await team.store.createApp(app);
  return { client, app };
}

/** What stays in Latin letters: product names, gateways and technical names. */
const NAMES = [/^(Starter|Growth|Pro|Business|Shopify|IdeaSoft|ikas|Teachable|Thinkific|SimplyBook\.me|Ticimax|Wix|Salla|Zid|Yallapp Studio|IBAN)/, /^Studio /, /^Yalla /, /^[a-z0-9 ]+$/, /^Builds per month$/, ...Object.values(YALLA_ITEM_NAMES).map((name) => new RegExp(`^${name}$`))];

describe("326 plans from the phone", () => {
  it("shows each family's plans with their prices and state", async () => {
    const regular = await team.list("plans");
    expect(ids(regular)).toEqual(["starter", "growth", "pro", "business"]);
    expect(regular.can_move).toBe(true);
    expect(regular.head[0].facts.map((f: { to: { collection: string } }) => f.to.collection)).toEqual(["plan-packs", "plan-limits", "plan-trial", "plan-payments"]);
    const studio = await team.list("plans", { "pick.family": "studio" });
    expect(ids(studio).slice(0, 3)).toEqual(["studio_1", "studio_2", "studio_3"]);
    expect(studio.items[0]).toMatchObject({ title: "Studio plan 1", status: { label: "Not offered" } });
    const page = await team.item("plans", "growth");
    expect(buttons(page)).toEqual(expect.arrayContaining(["lower", "higher", "duplicate", "archive", "limits", "offers"]));
    expect(page.sections.some((s: { table?: unknown }) => s.table) || textsOf(page.sections).includes("On request")).toBe(true);
  });

  it("saves a plan's name and prices, a suggested period following the prices typed", async () => {
    const saved = await team.save("plans", { name: "Growth", pricing: "price", usdPrice: "100", egpPrice: "", months: "12", featured: "on", badge: "Best", arName: "النمو", offered: "on" }, { item: "growth" });
    expect(saved).toMatchObject({ status: 200, body: { message: "Growth saved. The pricing page shows it now." } });
    const now = await plan("growth");
    expect(now).toMatchObject({ usdCents: 10_000, priceCents: 500_000, billingMonths: 12, featured: true, badge: "Best", offered: true, translations: { ar: { name: "النمو" } } });
    // 2 years: the year's price twice, less 15%.
    expect(now.periods?.["24"]).toMatchObject({ on: true, usdCents: 17_000 });
    // A period switched off stays off, one typed is the team's.
    await team.save("plans", { period_36_on: "", period_1_on: "on", period_1_usd: "12", period_1_egp: "" }, { item: "growth" });
    expect((await plan("growth")).periods).toMatchObject({ "36": { on: false }, "1": { on: true, usdCents: 1200, egpCents: 60_000 } });
    const page = await team.item("plans", "growth");
    expect(textsOf(page.sections)).toEqual(expect.arrayContaining(["$100", "1 year", "1 month"]));
    expect(textsOf(page.sections).join(" ")).toMatch(/a month · saves \d+% against 1 month/);
  });

  it("works the prices out before anything is saved", async () => {
    await team.save("plans", { pricing: "price", usdPrice: "100", egpPrice: "", months: "12" }, { item: "growth" });
    await team.save("plans", { period_24_on: "" }, { item: "growth" });
    const form = await team.form("plans", { item: "growth" });
    expect(form.tools.map((t: { id: string }) => t.id)).toEqual(["check-prices"]);
    expect((await team.list("plans")).tools.map((t: { id: string }) => t.id)).toEqual(["add"]);
    const checked = await team.act("plans", "check-prices", { of: "growth", values: { ...form.values, usdPrice: "5", period_1_usd: "10", period_1_egp: "" } });
    expect(checked.body.shows[0]).toMatchObject({ tone: "warn", text: expect.stringContaining("1 year ($5) costs less than") });
    expect(textsOf(checked.body.shows)).toEqual(expect.arrayContaining(["$10", "E£500 at the rate", "$5"]));
    expect((await plan("growth")).usdCents).toBe(10_000);
    const addon = await team.act("addons", "check-prices", { values: { price_1_on: "on", price_1_usd: "10", price_12_on: "on", price_12_usd: "96", price_6_on: "on" } });
    expect(textsOf(addon.body.shows)).toEqual(expect.arrayContaining(["$8 a month · saves 20% against 1 month", "No price yet: not offered"]));
  });

  it("says what is wrong beside its field, and prices that can't be right", async () => {
    const bad = await team.save("plans", { name: "", usdPrice: "abc" }, { item: "growth" });
    expect(bad).toMatchObject({ status: 400, body: { errors: { name: "Enter a name of up to 30 characters.", usdPrice: "Enter a price in US dollars, like 29." } } });
    team.speak("ar");
    expect((await team.save("plans", { usdPrice: "abc" }, { item: "growth" })).body.errors.usdPrice).toBe("اكتب السعر بالدولار، مثل 29.");
    const odd = await team.save("plans", { pricing: "price", usdPrice: "10", egpPrice: "", months: "12", period_1_on: "on", period_1_usd: "50", period_1_egp: "" }, { item: "growth" });
    expect(odd.status).toBe(200);
    expect(odd.body.message).toContain("راجع الأسعار");
    expect(odd.body.message).not.toContain("costs less");
    team.speak("en");
    expect((await team.item("plans", "growth")).sections[0]).toMatchObject({ tone: "warn", text: expect.stringContaining("costs less than") });
  });

  it("sets features, limits and what a plan offers", async () => {
    const limits = (await team.item("plans", "starter")).sections.flatMap((s: { actions?: { id: string; values: Record<string, string> }[] }) => s.actions ?? []).find((a: { id: string }) => a.id === "limits");
    const done = await team.act("plans", "limits", { id: "starter", values: { ...limits.values, feature_push: "on", feature_ios: "on", appUsers: "1500", storageGb: "0.5", support: "whatsapp", accountManager: "on" } });
    expect(done.body.message).toContain("features and limits saved");
    expect(await plan("starter")).toMatchObject({ features: expect.arrayContaining(["push", "ios", "auto_publish"]), limits: { appUsers: 1500, storageGb: 0.5, support: "whatsapp", accountManager: true } });
    expect((await team.act("plans", "limits", { id: "starter", values: { ...limits.values, appUsers: "many" } })).body.errors.appUsers).toMatch(/whole number/);

    const offers = (await team.item("plans", "starter")).sections.flatMap((s: { actions?: { id: string; values: Record<string, string> }[] }) => s.actions ?? []).find((a: { id: string }) => a.id === "offers");
    const on = (JSON.parse(offers.values.on_website) as string[]).filter((k) => k !== "website:shopify");
    expect((await team.act("plans", "offers", { id: "starter", values: { ...offers.values, on_website: JSON.stringify(on) } })).body.message).toBe("Saved what the Starter plan offers.");
    expect((await setting("switches"))?.offByPlan.starter).toEqual(["website:shopify"]);
    expect(textsOf((await team.item("plans", "starter")).sections)).toContain("Shopify");
    await team.act("plans", "reset", { id: "starter" });
    expect((await setting("plans"))?.starter).toBeUndefined();
  });

  it("adds, copies, orders, archives and removes plans", async () => {
    expect((await team.act("plans", "add", { values: { from: "pro" } })).body.message).toContain("Plan added");
    expect(ids(await team.list("plans"))).toEqual(["starter", "growth", "pro", "business", "regular_5"]);
    expect((await plan("regular_5")).name).toBe("Pro (new)");
    expect((await team.act("plans", "duplicate", { id: "growth" })).status).toBe(200);
    // Up in the list is lower in the order.
    expect((await team.call("POST", "content/plans/items/regular_5/move", { body: { step: "up" } })).status).toBe(204);
    expect(ids(await team.list("plans"))).toEqual(["starter", "growth", "pro", "regular_5", "business", "regular_6"]);
    await team.act("plans", "higher", { id: "regular_5" });
    await team.act("plans", "lower", { id: "growth" });
    expect(ids(await team.list("plans"))).toEqual(["growth", "starter", "pro", "business", "regular_5", "regular_6"]);

    expect((await team.act("plans", "archive", { id: "pro" })).body).toMatchObject({ message: expect.stringContaining("Archived"), item: { status: { label: "Archived" } } });
    expect((await plan("pro")).archived).toBe(true);
    await team.act("plans", "unarchive", { id: "pro" });
    expect((await plan("pro")).archived).toBeFalsy();

    expect((await team.item("plans", "growth")).can_delete).toBe(false);
    expect((await team.item("plans", "regular_6")).can_delete).toBe(true);
    expect((await team.remove("plans", "regular_6")).status).toBe(204);
    expect(ids(await team.list("plans"))).not.toContain("regular_6");
    // One a client paid for stays.
    const { client, app } = await account();
    const now = new Date();
    await team.store.createPlanPayment({ id: randomUUID(), clientId: client.id, appId: app.id, plan: "regular_5", months: 1, amountCents: 100, currency: "USD", status: "paid", tokenHash: randomUUID(), paymentId: "x", createdAt: now, paidAt: now });
    expect((await team.item("plans", "regular_5")).can_delete).toBe(false);
    const used = await team.remove("plans", "regular_5");
    expect(used).toMatchObject({ status: 409, body: { message: expect.stringContaining("can't be removed") } });
  });

  it("saves a Studio plan whole, and adds and removes one", async () => {
    const studio = { family: "studio" };
    expect((await team.act("plans", "add-studio", { picks: studio })).body.message).toContain("Plan added");
    expect(ids(await team.list("plans", { "pick.family": "studio" }))).toContain("studio_4");
    const refused = await team.save("plans", { offered: "on" }, { item: "studio_4" });
    expect(refused.body.errors.name).toBe("Give the plan its own name before offering it.");
    const on = JSON.parse((await team.form("plans", { item: "studio_4" })).values.on_app_type).filter((k: string) => k !== "app_type:news");
    const saved = await team.save("plans", { name: "Studio Max", pricing: "price", usdPrice: "200", egpPrice: "", months: "12", offered: "on", studioPages: "12", feature_ios: "on", feature_delivery: "on", on_app_type: JSON.stringify(on) }, { item: "studio_4" });
    expect(saved.body.message).toBe("Studio Max saved and offered. Studio projects can choose it now.");
    expect(await plan("studio_4")).toMatchObject({ name: "Studio Max", offered: true, limits: { studioPages: 12 }, features: expect.arrayContaining(["studio", "ios", "delivery"]) });
    expect((await setting("switches"))?.offByPlan.studio_4).toEqual(["app_type:news"]);
    expect((await team.item("plans", "studio_4")).can_delete).toBe(false);
    await team.save("plans", { offered: "" }, { item: "studio_4" });
    expect((await team.remove("plans", "studio_4")).status).toBe(204);
    expect((await setting("plans"))?.studio_4).toBeUndefined();
  });

  it("opens and closes the regular editor for new customers", async () => {
    const was = await regularEditorOpen(team.store, { fresh: true });
    await team.act("plans", "regular-editor", { values: { open: was ? "no" : "yes" } });
    expect(await regularEditorOpen(team.store, { fresh: true })).toBe(!was);
    expect((await team.act("plans", "regular-editor", { values: { open: "" } })).body.errors.open).toBe("Choose Open or Closed.");
  });

  it("saves the storage packs, the limits with the lifetime note, and the trial", async () => {
    expect((await team.save("plan-packs", { gb0: "30", usd0: "4", egp0: "" }, { single: true })).body.message).toBe("Storage packs saved.");
    expect((await setting("storagePacks"))?.offers).toEqual([{ id: "plus25", gb: 30, price: { usdCents: 400, egpCents: 20_000 } }, { id: "plus100", gb: 100, price: null }]);
    expect((await team.save("plan-packs", { gb0: "x" }, { single: true })).body.errors.gb0).toBe("Enter a whole number of gigabytes.");

    await team.save("plan-limits", { note_en: "For as long as we run." }, { single: true, rows: { limits: [{ name: "Builds per month", ar: "نسخ في الشهر", tr: "" }] } });
    expect(await setting("planExtras")).toEqual({ limits: [{ id: "builds_per_month", name: "Builds per month", ar: "نسخ في الشهر" }], lifetimeNote: { en: "For as long as we run." } });
    const twice = await team.save("plan-limits", {}, { single: true, rows: { limits: [{ id: "builds_per_month", name: "Builds per month" }, { name: "Builds per month" }] } });
    expect(twice.body.errors).toEqual({ "limits.1.name": "Another limit has this name." });
    const limits = (await team.item("plans", "growth")).sections.flatMap((s: { actions?: { id: string; values: Record<string, string> }[] }) => s.actions ?? []).find((a: { id: string }) => a.id === "limits");
    await team.act("plans", "limits", { id: "growth", values: { ...limits.values, extra_builds_per_month: "unlimited" } });
    expect((await plan("growth")).extraLimits).toEqual({ builds_per_month: null });
    expect(textsOf((await team.form("plan-limits")).head)).toContain("Growth");

    await team.save("plan-trial", { days: "10", publishing: "on" }, { single: true });
    expect(await planTrial(team.store, { fresh: true })).toEqual({ days: 10, publishing: true });
    expect((await team.save("plan-trial", { days: "99" }, { single: true })).body.errors.days).toMatch(/0 to 27/);
  });

  it("saves how plans are paid, and says what is left to do", async () => {
    const saved = await team.save("plan-payments", { methods: '["stripe","local"]', planProvider: "fawaterk", egpPerUsd: "48.5" }, { single: true });
    expect(saved.body.message).toContain("Plans are paid through Yallapp's Stripe and Fawaterk accounts.");
    expect(await setting("billing")).toEqual({ planProvider: "fawaterk", egpPerUsd: 48.5, methods: ["stripe", "fawaterk"] });
    team.speak("ar");
    const arabic = await team.save("plan-payments", {}, { single: true });
    expect(arabic.body.message).not.toMatch(/account|until/);
    expect((await team.save("plan-payments", { methods: "[]" }, { single: true })).body.errors.methods).toBe("اختر طريقة دفع واحدة على الأقل.");
  });
});

const ADDON = { id: "pages-10", kind: "quantity", limit: "pages", amount: "10", enName: "10 more pages", enDescription: "More pages.", icon: "web", price_12_on: "on", price_12_usd: "20", plans: '["growth"]', belowTop: "on", active: "on", order: "2", family: "regular" };

describe("326 add-ons from the phone", () => {
  it("adds, changes and removes one", async () => {
    const made = await team.save("addons", ADDON);
    expect(made).toMatchObject({ status: 201, body: { id: "pages-10", message: "10 more pages saved and offered to the clients its rules allow." } });
    expect((await setting("addons"))?.addons).toEqual([expect.objectContaining({ id: "pages-10", kind: "quantity", limit: "pages", amount: 10, prices: { "12": { on: true, usdCents: 2000, egpCents: 100_000 } }, rule: { family: "regular", belowTop: true, plans: ["growth"] }, active: true, order: 2 })]);
    expect((await team.list("addons")).items[0]).toMatchObject({ title: "10 more pages", status: { label: "Offered" }, meta: ["1 year: $20", "Regular apps, below the top plan, on Growth"] });
    expect(textsOf((await team.item("addons", "pages-10")).sections)).toContain("$20");

    await team.save("addons", { kind: "feature", feature: "chat", active: "" }, { item: "pages-10" });
    expect((await setting("addons"))?.addons[0]).toMatchObject({ id: "pages-10", kind: "feature", feature: "chat", active: false });
    const bad = await team.save("addons", { ...ADDON, amount: "" });
    expect(bad.body.errors).toMatchObject({ id: "Another add-on has this id.", amount: "Enter how much one adds, like 10." });

    const { client, app } = await account();
    await team.store.createAppAddon(given(client.id, app.id, { addonId: "pages-10", kind: "feature" }));
    expect(await team.remove("addons", "pages-10")).toMatchObject({ status: 409, body: { message: expect.stringContaining("Switch it off instead") } });
    await team.save("addons", { ...ADDON, id: "pages-20" });
    expect((await team.remove("addons", "pages-20")).status).toBe(204);
  });

  it("works on the services to do", async () => {
    const { client, app } = await account();
    const task = given(client.id, app.id, {});
    await team.store.createAppAddon(task);
    expect((await team.menu()).items.find((i) => i.id === "addons")).toMatchObject({ count: 1 });
    expect((await team.list("addon-tasks", { filter: "new" })).items).toMatchObject([{ title: "Logo design", subtitle: "Ada · Ada Store", waiting: true }]);
    const saved = await team.save("addon-tasks", { status: "in_progress", note: "Sent a draft" }, { item: task.id });
    expect(saved.body.message).toBe("Saved.");
    expect(await team.store.getAppAddon(task.id)).toMatchObject({ taskStatus: "in_progress", taskNote: "Sent a draft" });
    expect(textsOf((await team.item("addon-tasks", task.id)).sections)).toContain("Sent a draft");
  });

  it("chooses the top plans", async () => {
    expect((await team.save("addon-top", { regular: "pro" }, { single: true })).body.message).toBe("Top plans saved.");
    expect((await setting("addons"))?.top).toEqual({ regular: "pro" });
  });
});

const given = (clientId: string, appId: string, patch: Partial<AppAddon>): AppAddon => ({
  id: randomUUID(), clientId, appId, addonId: "logo", kind: "service", name: "Logo design", limit: null, amount: null, feature: null, billing: "once", activeUntil: null, status: "active", paymentId: null, grantedBy: "boss@yallapp.test", taskStatus: "new", taskNote: null, remindedFor: null, createdAt: new Date(), updatedAt: new Date(), ...patch,
});

describe("326 Yalla LMS & theme from the phone", () => {
  it("issues a code, gives, suspends, releases a site and revokes it", async () => {
    const { client } = await account();
    const issued = await team.act("yalla", "issue", { values: { client: client.id, item: "yalla_lms" } });
    expect(issued.body.message).toContain("A code was issued.");
    const code = (await team.store.getYallaCodeOfClient(client.id))!;
    expect((await team.list("yalla", { q: "ada@clients.test" })).items).toMatchObject([{ id: code.id, title: "Ada", status: { label: "Active" } }]);
    expect((await team.list("yalla", { q: "nobody" })).items).toEqual([]);
    expect((await team.list("yalla", { q: code.codeLast4 })).total).toBe(1);

    await team.act("yalla", "give", { id: code.id, values: { item: "yalla_theme" } });
    expect((await team.store.listYallaEntitlements({ clientId: client.id })).map((e) => e.product).sort()).toEqual(expect.arrayContaining(["yalla_lms", "yalla_theme"]));
    expect((await team.act("yalla", "suspend", { id: code.id })).body.item.status.label).toBe("Suspended");
    expect((await team.act("yalla", "restore", { id: code.id })).body.item.status.label).toBe("Active");

    await team.store.bindYallaCodeSite({ codeId: code.id, product: "yalla_lms", siteUrl: "academy.example.com", now: new Date(), maxSites: 1, maxProductSites: 1 });
    expect(textsOf((await team.item("yalla", code.id)).sections)).toContain("academy.example.com");
    expect((await team.act("yalla", "release", { id: code.id, values: { site: "academy.example.com" } })).body.message).toContain("The site was released.");
    expect(await team.store.listYallaCodeSites(code.id)).toEqual([]);

    const revoked = await team.act("yalla", "revoke", { id: code.id });
    expect(revoked.body.item).toMatchObject({ status: { label: "Revoked" }, actions: [] });
    expect((await team.act("yalla", "issue", { values: { client: client.id, item: "" } }))).toMatchObject({ status: 409, body: { message: "This account's code is revoked. Nothing changed." } });
    expect((await team.act("yalla", "issue", { values: { client: randomUUID(), item: "" } })).status).toBe(409);
  });

  it("saves the prices, the bundle with the sites, and a plan's rules", async () => {
    expect((await team.save("yalla-prices", { yalla_lms_usd: "120", yalla_lms_billing: "month" }, { single: true })).body.message).toBe("Prices saved. New purchases pay them now.");
    expect(await setting("yallaProducts")).toMatchObject({ prices: { yalla_lms: { usdCents: 12_000 } }, billing: { yalla_lms: "month" } });
    expect((await team.save("yalla-prices", { yalla_lms_usd: "" }, { single: true })).body.errors.yalla_lms_usd).toMatch(/from 1 to/);

    await team.save("yalla-catalog", { bundle: '["yalla_lms","yalla_exams"]', yalla_lms_sites: "3" }, { single: true });
    expect(await setting("yallaProducts")).toMatchObject({ bundle: ["yalla_lms", "yalla_exams"], sites: { yalla_lms: 3 } });
    expect((await team.save("yalla-catalog", { bundle: '["yalla_lms"]' }, { single: true })).body.errors.bundle).toBe("Tick two products or more.");

    const saved = await team.save("yalla-rules", { growth__yalla_lms: "included", growth__yalla_theme: "discount", growth__yalla_theme__pct: "15" }, { item: "growth" });
    expect(saved.body.message).toBe("Rules saved. Clients on this plan see them now.");
    expect((await setting("yallaProducts"))?.rules?.growth).toMatchObject({ yalla_lms: { kind: "included" }, yalla_theme: { kind: "discount", percent: 15 } });
    expect((await plan("growth")).features).toContain("yalla_lms");
    expect((await team.save("yalla-rules", { growth__bundle: "discount", growth__bundle__pct: "90" }, { item: "growth" })).body.errors.growth__bundle__pct).toMatch(/1 to 40/);
    expect(textsOf((await team.item("plans", "growth")).sections)).toContain("15% off");
  });
});

describe("326 plans, add-ons and Yalla for every role and language", () => {
  it("are read by every role and changed by who may", async () => {
    team = await teamWith("support");
    const menu = (await team.menu()).items;
    for (const id of ["plans", "addons"]) expect(menu.find((i) => i.id === id)).toMatchObject({ read_only: true, can_add: false });
    // Support works on the services and the codes, not on prices.
    expect((await team.form("addon-top")).can_save).toBe(false);
    expect((await team.save("addon-top", {}, { single: true })).status).toBe(403);
    expect((await team.act("plans", "add", { values: { from: "pro" } })).status).toBe(403);
    expect((await team.list("yalla")).tools.map((t: { id: string }) => t.id)).toEqual(["issue"]);
    team = await teamWith("viewer");
    expect((await team.list("yalla")).tools).toBeUndefined();
    expect((await team.item("plans", "growth")).actions).toEqual([]);
  });

  it("open in three languages", async () => {
    const { client, app } = await account();
    await team.save("plans", { pricing: "price", usdPrice: "100", egpPrice: "", months: "12" }, { item: "growth" });
    await team.save("plan-limits", {}, { single: true, rows: { limits: [{ name: "Builds per month", ar: "نسخ في الشهر", tr: "Aylık derleme" }] } });
    await team.save("addons", ADDON);
    await team.store.createAppAddon(given(client.id, app.id, {}));
    await team.act("yalla", "issue", { values: { client: client.id, item: "bundle" } });
    await walk(team, ["plans", "addons", "addon-tasks", "yalla", "yalla-rules"], { names: NAMES, items: { plans: ["growth", "studio_1", "starter"] } });
    for (const kind of ["plan-packs", "plan-limits", "plan-trial", "plan-payments", "addon-top", "yalla-prices", "yalla-catalog"]) {
      for (const lang of ["en", "tr", "ar"] as const) {
        team.speak(lang);
        const form = await team.form(kind);
        if (lang !== "ar") continue;
        const said = [form.title, ...form.head.flatMap((s: { title: string; text: string; facts: { label: string }[] }) => [s.title, s.text, ...s.facts.map((f) => f.label)]), ...form.fields.flatMap((f: { label: string; hint: string; section: string }) => [f.label, f.hint, f.section])].filter(Boolean) as string[];
        expect(said.filter((t) => !/[\u0600-\u06ff]/.test(t) && /[a-z]{3,}/i.test(t) && !NAMES.some((n) => n.test(t))), kind).toEqual([]);
      }
    }
  });
});
