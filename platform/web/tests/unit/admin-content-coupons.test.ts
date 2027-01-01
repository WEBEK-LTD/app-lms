import { teamWith, textsOf, walk, type Team } from "./admin-content-kit";
import { beforeEach, describe, expect, it } from "vitest";

/** 326 Admin › Coupons in Yallapp Business. */

let team: Team;
beforeEach(async () => {
  team = await teamWith();
});

const add = async (values: Record<string, unknown> = {}) => {
  const made = await team.save("coupons", { code: "WELCOME20", kind: "percent", percent: "20", plans: '["pro"]', periods: '["1","12"]', ...values });
  expect(made.body).toMatchObject({ id: expect.any(String) });
  return made.body.id as string;
};

describe("326 coupons from the phone", () => {
  it("adds one, shows it in full, changes it and turns it off and on", async () => {
    const id = await add({ note: "For the fair" });
    expect(await team.store.getCoupon(id)).toMatchObject({ code: "WELCOME20", discount: { kind: "percent", percent: 20 }, plans: ["pro"], note: "For the fair", active: true });
    expect((await team.list("coupons")).items[0]).toMatchObject({ title: "WELCOME20", status: { label: "On", tone: "good" } });
    const page = await team.item("coupons", id);
    expect(textsOf(page.sections)).toEqual(expect.arrayContaining(["20%", "Monthly, Yearly", "For the fair"]));

    const saved = await team.save("coupons", { maxRedemptions: "5" }, { item: id });
    expect(saved.body.message).toBe("WELCOME20 saved.");
    expect(await team.store.getCoupon(id)).toMatchObject({ maxRedemptions: 5, plans: ["pro"], active: true });

    const off = await team.act("coupons", "off", { id });
    expect(off.body.item.status).toEqual({ label: "Off", tone: "neutral" });
    expect(off.body.item.actions.map((a: { id: string }) => a.id)).toEqual(["on"]);
    expect((await team.act("coupons", "on", { id })).body.item.status.label).toBe("On");
  });

  it("says what is wrong beside its field", async () => {
    const bad = await team.save("coupons", { code: "" });
    expect(bad).toMatchObject({ status: 400, body: { errors: { code: expect.any(String) } } });
    await add();
    team.speak("ar");
    expect((await team.save("coupons", { code: "welcome20", kind: "percent", percent: "5" })).body.errors.code).toBe("يوجد كوبون آخر بهذا الكود.");
  });

  it("is read by every role and changed by who may", async () => {
    team = await teamWith("viewer");
    expect((await team.menu()).items.find((i) => i.id === "coupons")).toMatchObject({ read_only: true, can_add: false });
    expect((await team.save("coupons", { code: "X1" })).status).toBe(403);
  });

  it("opens in three languages", async () => {
    await add();
    await walk(team, ["coupons"], { names: [/^(Starter|Growth|Pro|Business)$/, /^Studio /] });
  });
});
