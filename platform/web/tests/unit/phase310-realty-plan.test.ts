import { describe, expect, it } from "vitest";
import { PLAN_FEATURE_IDS, PLAN_INFO, planSettingOf, plansWith, STUDIO_ONLY_FEATURES, STUDIO_PLAN_CHOICES, hasFeature, lowestPlanWith, type PlanFeature } from "@/lib/plans";
import { planHighlights } from "@/lib/plan-highlights";
import { RealtyConnector, type RealtyConnectorDeps } from "@/lib/hosted/connectors/realty";
import { studioPlanLine } from "@/site/studio-plan-line";

/** 310.8 A real estate company is on a plan of its own: none has it until the team ticks it, and the other plans go on saying what they said. */
const withFeatures = (features: PlanFeature[]) => plansWith({ studio_3: { ...planSettingOf(PLAN_INFO.studio_3), features } }).studio_3;
const EVERY: PlanFeature[] = ["studio", "delivery", "food", "rides", "instructors", "school", "university", "travel", "car_showroom"];

describe("310.8 the real estate plan", () => {
  it("is a tick only Studio plans have, on none until the team ticks it", () => {
    expect(PLAN_FEATURE_IDS).toContain("realty");
    expect(STUDIO_ONLY_FEATURES).toContain("realty");
    expect(STUDIO_PLAN_CHOICES).toContain("realty");
    for (const plan of Object.values(PLAN_INFO)) expect(hasFeature(plan, "realty"), plan.id).toBe(false);
    expect(lowestPlanWith(PLAN_INFO, (p) => hasFeature(p, "realty"), null, "studio")).toBeNull();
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
