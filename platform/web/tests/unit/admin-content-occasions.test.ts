import { teamWith, textsOf, walk, type Team } from "./admin-content-kit";
import { randomUUID } from "node:crypto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { newApp } from "@/lib/app/setup";
import { registerClient } from "@/lib/auth/accounts";
import { occasionsOf } from "@/lib/occasions/store";
import { clearPlatformSettingsCache } from "@/lib/settings/platform";

/** 326 Admin › Occasions in Yallapp Business. */

let team: Team;
const NOW = new Date("2026-11-10T12:00:00Z");
const BLACK = "black_friday-2026";
const YEAR = "new_year-2026";
beforeEach(async () => {
  // Its actions ask the clock themselves whether an occasion is on.
  vi.useFakeTimers({ toFake: ["Date"], now: NOW });
  team = await teamWith("owner", NOW);
});
afterEach(() => void vi.useRealTimers());

const all = () => occasionsOf(team.store, { fresh: true });
const add = async (start: string, values: Record<string, unknown> = {}) => {
  const made = await team.save("occasions", { start, ...Object.fromEntries(Object.entries(values).map(([name, value]) => [`${name}@${start}`, value])) });
  expect(made.body, JSON.stringify(made.body)).toMatchObject({ id: expect.any(String), message: "Occasion created, with its coupon." });
  return made.body.id as string;
};

/** A client who paid with one of the occasion's codes. */
async function buyer(couponId: string, code: string) {
  const { client } = await registerClient(team.store, { name: "Ada", email: "ada@clients.test", whatsapp: "+905446731942", siteUrl: "", password: null }, NOW);
  await team.store.createApp(newApp(client.id, null, NOW, "store"));
  const paymentId = randomUUID();
  await team.store.createPlanPayment({ id: paymentId, clientId: client.id, appId: null, plan: "studio_3", months: 12, amountCents: 8000, currency: "USD", status: "paid", tokenHash: randomUUID(), paymentId: "in_1", createdAt: NOW, paidAt: NOW, paymentProvider: "stripe" });
  await team.store.createCouponRedemption({ id: randomUUID(), couponId, code, clientId: client.id, paymentId, plan: "studio_3", fullCents: 10_000, discountCents: 2000, currency: "USD", status: "redeemed", createdAt: NOW, redeemedAt: NOW });
  return paymentId;
}

describe("326 occasions from the phone", () => {
  it("starts a new one from its kind and year, with its coupon", async () => {
    const form = await team.form("occasions");
    expect(form.values.start).toBe(BLACK);
    expect(form.values).toMatchObject({ [`name@${BLACK}`]: "Black Friday 2026", [`startsOn@${BLACK}`]: "2026-11-01", [`percent@${BLACK}`]: "50", [`couponCode@${YEAR}`]: "NEWYEAR20", [`lifetimeCouponCode@${YEAR}`]: "NEWYEAR40", "startsOn@black_friday-2027": "2027-11-01" });
    const shown = form.fields.filter((f: { when: { is: string[] } | null }) => !f.when || f.when.is.includes(BLACK));
    expect(shown.map((f: { name: string }) => f.name.split("@")[0])).toEqual(["start", "name", "startsOn", "endsOn", "percent", "couponCode", "plans", "active"]);

    const id = await add(BLACK, { percent: "40" });
    const [saved] = await all();
    expect(saved).toMatchObject({ id, template: "black_friday", name: "Black Friday 2026", startsOn: "2026-11-01", endsOn: "2026-11-30", percent: 40, couponCode: "BLACKFRIDAY50", plans: "all", active: true });
    expect(await team.store.getCoupon(saved!.couponId!)).toMatchObject({ code: "BLACKFRIDAY50", discount: { kind: "percent", percent: 40 } });
    expect((await team.list("occasions")).items[0]).toMatchObject({ title: "Black Friday 2026", status: { label: "On now, 21 days left", tone: "good" }, meta: ["40% off", "BLACKFRIDAY50", "All plans", "/black-friday"] });
    const page = await team.item("occasions", id);
    expect(page.link).toBe("https://yallapp.test/black-friday");
    expect(textsOf(page.sections)).toEqual(expect.arrayContaining(["40% off with BLACKFRIDAY50", "BLACKFRIDAY50 · On · used 0 times"]));
  });

  it("says what is wrong beside the fields of the kind and year chosen", async () => {
    await add(BLACK);
    const start = "black_friday-2027";
    const bad = await team.save("occasions", { start, [`percent@${start}`]: "95", [`couponCode@${start}`]: "blackfriday50" });
    expect(bad.body.errors).toEqual({ [`percent@${start}`]: "Enter a whole percentage from 1 to 90.", [`couponCode@${start}`]: "BLACKFRIDAY50 is the coupon of Black Friday 2026. Choose another code." });
    team.speak("ar");
    expect((await team.save("occasions", { start, [`name@${start}`]: "" })).body.errors[`name@${start}`]).toBe("اكتب اسمًا للمناسبة لا يزيد عن 80 حرفًا.");
  });

  it("changes, runs again next year and deletes one", async () => {
    const id = await add(BLACK);
    const saved = await team.save("occasions", { endsOn: "2026-12-02", plans: "regular", active: "" }, { item: id });
    expect(saved.body.message).toBe("Black Friday 2026 saved. Its coupon BLACKFRIDAY50 is updated.");
    expect((await all())[0]).toMatchObject({ endsOn: "2026-12-02", plans: "regular", active: false });
    await team.save("occasions", { active: "on" }, { item: id });
    expect(await team.act("occasions", "next-year", { id })).toMatchObject({ status: 409, body: { message: expect.stringContaining("is on now") } });
    await team.save("occasions", { active: "" }, { item: id });
    expect((await team.act("occasions", "next-year", { id })).body.message).toContain("Next year's occasion is ready");
    const next = (await all()).find((o) => o.id !== id)!;
    expect(next).toMatchObject({ name: "Black Friday 2027", startsOn: "2027-11-01", active: true, couponCode: "BLACKFRIDAY50" });
    expect((await team.item("occasions", next.id)).delete_text).toContain("Delete Black Friday 2027?");
    expect((await team.remove("occasions", next.id)).status).toBe(204);
    expect((await all()).map((o) => o.id)).toEqual([id]);
    expect((await team.store.getCoupon(next.couponId!))?.active).toBe(false);
  });

  it("has New Year's bundle and the websites its buyers are owed", async () => {
    await team.store.setPlatformSetting("plans", {} as never, "boss@yallapp.test", NOW);
    clearPlatformSettingsCache();
    const id = await add(YEAR, { plan: "studio_3" });
    const [saved] = await all();
    expect(saved).toMatchObject({ template: "new_year", plans: "studio", plan: "studio_3", lifetimePercent: 40, lifetimeCouponCode: "NEWYEAR40" });
    const paymentId = await buyer(saved!.couponId!, "NEWYEAR20");
    const page = await team.item("occasions", id);
    expect(page.children).toMatchObject([{ collection: "occasion-websites", count: 1 }]);
    expect(page.sections[0]).toMatchObject({ tone: "warn", text: expect.stringContaining("lifetime period isn't switched on") });

    const list = await team.list("occasion-websites", { parent: id });
    expect(list.items).toMatchObject([{ id: paymentId, title: "Ada", subtitle: "Yearly · NEWYEAR20", status: { label: "To start" }, waiting: true }]);
    expect(list.head[0].text).toContain("up to 12 pages");
    const done = await team.save("occasion-websites", { status: "delivered" }, { item: paymentId, parent: id });
    expect(done.body.message).toBe("Saved.");
    expect((await all())[0]!.websites).toEqual({ [paymentId]: "delivered" });
    expect((await team.item("occasion-websites", paymentId, { parent: id })).status.label).toBe("Delivered");

    await team.save("occasions", { lifetimePercent: "30" }, { item: id });
    expect((await all())[0]).toMatchObject({ lifetimePercent: 30, plans: "studio", plan: "studio_3" });
    await walk(team, ["occasions", "occasion-websites"], { parent: { "occasion-websites": id }, names: [/^Studio /, /^Black Friday/] });
  });

  it("is read by every role and changed by who may, in three languages", async () => {
    await add(BLACK);
    await walk(team, ["occasions"], { names: [/^Studio /, /^Black Friday/] });
    const items = await all();
    team = await teamWith("viewer", NOW);
    await team.store.setPlatformSetting("occasions", { items }, "boss@yallapp.test", NOW);
    clearPlatformSettingsCache();
    expect((await team.menu()).items.find((i) => i.id === "occasions")).toMatchObject({ read_only: true, can_add: false });
    const page = await team.item("occasions", items[0]!.id);
    expect(page).toMatchObject({ can_edit: false, can_delete: false });
    expect(page.sections.some((s: { actions?: unknown }) => s.actions)).toBe(false);
    expect((await team.save("occasions", { start: BLACK })).status).toBe(403);
  });
});
