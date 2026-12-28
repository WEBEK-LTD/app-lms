import { describe, expect, it } from "vitest";
import { chosenOf, chosenPlan, signUpWithPlan } from "@/lib/billing/chosen-plan";
import { MemoryStore } from "@/lib/data/memory";
import { recordSignUp } from "@/lib/milestones/record";
import { signupSourceFrom } from "@/lib/milestones/source";
import { sourceLabel } from "@/lib/admin/product";
import { registerClient } from "@/lib/auth/accounts";

/**
 * 299.18 The plan a visitor pressed on the website goes with them: in the
 * sign-up page's address, checked, saved with the sign-up, and read back for
 * the Plan page and the start page.
 */
const NOW = new Date("2026-12-28T10:00:00Z");
const form = (fields: Record<string, string>) => {
  const data = new FormData();
  for (const [name, value] of Object.entries(fields)) data.set(`src_${name}`, value);
  return data;
};

describe("299.18 the plan chosen on the website", () => {
  it("is in the sign-up page's address, in the visitor's language", () => {
    expect(signUpWithPlan("en", { plan: "pro" })).toBe("/sign-up?plan=pro");
    expect(signUpWithPlan("ar", { plan: "studio_2", period: "12" })).toBe("/ar/sign-up?plan=studio_2&period=12");
    expect(signUpWithPlan("tr", { plan: "studio_3", period: "lifetime", coupon: "NEWYEAR" })).toBe("/tr/sign-up?plan=studio_3&period=lifetime&coupon=NEWYEAR");
  });

  it("is kept only when it's one of ours, with a period and a code that can be true", () => {
    const none = { utmSource: null, utmMedium: null, utmCampaign: null, referrer: null, from: null };
    expect(signupSourceFrom(form({ plan: "pro", period: "12" }))).toEqual({ ...none, plan: "pro", period: "12" });
    expect(signupSourceFrom(form({ plan: "studio_3", period: "lifetime", coupon: " newyear " }))).toEqual({ ...none, plan: "studio_3", period: "lifetime", coupon: "NEWYEAR" });
    // A period or a code nobody sells is left out; without a plan of ours there is nothing to keep.
    expect(signupSourceFrom(form({ plan: "pro", period: "5", coupon: "<b>" }))).toEqual({ ...none, plan: "pro" });
    expect(signupSourceFrom(form({ plan: "free-for-ever", period: "12", coupon: "NEWYEAR" }))).toBeNull();
    // The plan says nothing about where the person came from.
    expect(sourceLabel(signupSourceFrom(form({ plan: "pro" })))).toBe("Not known");
    expect(sourceLabel(signupSourceFrom(form({ plan: "pro", utm_source: "instagram" })))).toBe("instagram");
  });

  it("is saved with the sign-up and read back; an account without one has none", async () => {
    const store = new MemoryStore();
    const person = (n: number) => ({ name: "A", email: `a${n}@x.test`, whatsapp: `+90544000000${n}`, siteUrl: "", password: null });
    const { client } = await registerClient(store, person(1), NOW);
    await recordSignUp(store, client, signupSourceFrom(form({ plan: "growth", period: "24", from: "pricing" })));
    expect(await chosenPlan(store, client.id, NOW)).toEqual({ plan: "growth", period: "24", coupon: null });
    const { client: other } = await registerClient(store, person(2), NOW);
    await recordSignUp(store, other, null);
    expect(await chosenPlan(store, other.id, NOW)).toBeNull();
    expect(chosenOf({ utmSource: null, utmMedium: null, utmCampaign: null, referrer: null, from: null, plan: "gone", period: "12" })).toBeNull();
  });

  it("brings the offer's code only while it can be used", async () => {
    const store = new MemoryStore();
    const { client } = await registerClient(store, { name: "A", email: "a@x.test", whatsapp: "+905440000009", siteUrl: "", password: null }, NOW);
    await recordSignUp(store, client, signupSourceFrom(form({ plan: "studio_3", period: "lifetime", coupon: "NEWYEAR" })));
    const coupon = (patch: { active?: boolean; validUntil?: Date | null }) => ({ ...store, listClientMilestones: store.listClientMilestones.bind(store), getCouponByCode: async () => ({ active: true, validUntil: null, ...patch }) as never });
    const code = async (patch: Parameters<typeof coupon>[0]) => (await chosenPlan(coupon(patch), client.id, NOW))?.coupon;
    expect(await code({})).toBe("NEWYEAR");
    expect(await code({ validUntil: new Date("2027-01-01T00:00:00Z") })).toBe("NEWYEAR");
    expect(await code({ validUntil: new Date("2026-12-27T00:00:00Z") })).toBeNull();
    expect(await code({ active: false })).toBeNull();
    // The code isn't there any more; the plan and its period stay.
    expect(await chosenPlan(store, client.id, NOW)).toEqual({ plan: "studio_3", period: "lifetime", coupon: null });
  });
});
