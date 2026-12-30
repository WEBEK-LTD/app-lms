import { describe, expect, it } from "vitest";
import { PLAN_FEATURE_IDS, PLAN_INFO, planSettingOf, plansWith, STUDIO_ONLY_FEATURES, STUDIO_PLAN_CHOICES, hasFeature, lowestPlanWith, planPrice, planPriceOf, plansForNeeds, REALTY_PLAN, type PlanFeature } from "@/lib/plans";
import { MemoryStore } from "@/lib/data/memory";
import { clearPlatformSettingsCache, getPlans } from "@/lib/settings/platform";
import { planHighlights } from "@/lib/plan-highlights";
import { RealtyConnector, type RealtyConnectorDeps } from "@/lib/hosted/connectors/realty";
import { studioPlanLine } from "@/site/studio-plan-line";

/** 310.8 A real estate company is on a plan of its own: the other plans go on saying what they said. */
const withFeatures = (features: PlanFeature[]) => plansWith({ studio_3: { ...planSettingOf(PLAN_INFO.studio_3), features } }).studio_3;
const EVERY: PlanFeature[] = ["studio", "delivery", "food", "rides", "instructors", "school", "university", "travel", "car_showroom"];

describe("310.8 the real estate plan", () => {
  it("is a tick only Studio plans have, on no plan but its own", () => {
    expect(PLAN_FEATURE_IDS).toContain("realty");
    expect(STUDIO_ONLY_FEATURES).toContain("realty");
    expect(STUDIO_PLAN_CHOICES).toContain("realty");
    for (const plan of Object.values(PLAN_INFO)) expect(hasFeature(plan, "realty"), plan.id).toBe(plan.id === REALTY_PLAN);
    expect(lowestPlanWith(PLAN_INFO, (p) => hasFeature(p, "realty"), null, "studio")?.id).toBe(REALTY_PLAN);
    // An app of another kind isn't told of it.
    expect(plansForNeeds([PLAN_INFO.studio_3, PLAN_INFO[REALTY_PLAN]], ["school"]).map((p) => p.id)).toEqual(["studio_3"]);
    expect(plansForNeeds([PLAN_INFO.studio_3, PLAN_INFO[REALTY_PLAN]], ["realty"])).toHaveLength(2);
  });

  it("costs $3,999 a year, with its pounds at the team's rate, until the team saves its own", async () => {
    const store = new MemoryStore();
    const own = async () => { clearPlatformSettingsCache(); return (await getPlans(store))[REALTY_PLAN]; };
    expect(planPriceOf(await own())).toBeNull(); // No rate yet: said on request.
    await store.setPlatformSetting("billing", { planProvider: "kashier", egpPerUsd: 50, methods: ["stripe", "kashier"] } as never, "t@y.test", new Date());
    const plan = await own();
    expect(plan).toMatchObject({ name: "Studio App Real Estate", offered: true });
    expect(planPriceOf(plan)).toEqual({ egpCents: 199_950_00, usdCents: 3999_00 });
    expect(planPrice(plan, { display: "USD", egpPerUsd: 50 })).toEqual({ price: "$3,999", period: "year" });
    expect(plan.highlights.join()).toContain("real estate companies");
    // Moved or renamed in the admin, it keeps its price; one the team priced or put on request is the team's.
    const saved = async (edit: object) => { await store.setPlatformSetting("plans", { [REALTY_PLAN]: { ...planSettingOf(PLAN_INFO[REALTY_PLAN]), ...edit } } as never, "t@y.test", new Date()); return own(); };
    expect(planPriceOf(await saved({ name: "Nasma" }))?.usdCents).toBe(3999_00);
    expect(planPriceOf(await saved({ usdCents: 5000_00, priceCents: 1_00 }))).toEqual({ egpCents: 1_00, usdCents: 5000_00 });
    expect(planPriceOf(await saved({ onRequest: true }))).toBeNull();
    clearPlatformSettingsCache();
  });

  it("is said by the plan that has it, and changes no other plan's line", () => {
    const all = withFeatures(EVERY);
    expect(studioPlanLine("en", all, null)).toMatch(/^Every kind of app/);
    expect(studioPlanLine("en", all, null)).not.toContain("real estate");
    expect(planHighlights("en", all).join("\n")).not.toContain("real estate");
    const own = withFeatures(["studio", "realty"]);
    expect(studioPlanLine("en", own, null)).toContain("real estate companies");
    expect(studioPlanLine("ar", own, null)).toContain("شركات العقارات");
    expect(planHighlights("tr", own).join("\n")).toContain("gayrimenkul şirketleri");
  });

  it("answers the app only with the plan", async () => {
    const connector = new RealtyConnector({ on: false } as unknown as RealtyConnectorDeps);
    const ask = (path: string[]) => connector.handle({ method: "GET", path, query: new URLSearchParams() } as never);
    expect(await ask(["realty", "home"])).toMatchObject({ status: 403, body: { code: "feature_disabled" } });
    expect(await ask(["me", "realty"])).toMatchObject({ status: 403 });
    expect(await ask(["news"])).toBeNull();
  });
});
