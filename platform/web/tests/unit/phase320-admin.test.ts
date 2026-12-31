import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { revalidatePath } from "next/cache";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryStore } from "@/lib/data/memory";
import { clearPlatformSettingsCache } from "@/lib/settings/platform";
import { NOW } from "./helpers";
import { trialing } from "./phase320-helpers";

/**
 * 320 Admin › Plans › Free trial: the days and what is open during them, kept
 * with an audit entry and shown at once on the website; and how our team
 * reads a trial among the payments.
 */

const state: { store: MemoryStore; asked: string[] } = { store: new MemoryStore(), asked: [] };
vi.mock("@/lib/data", () => ({ getStore: async () => state.store }));
vi.mock("@/lib/auth/session", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/auth/session")>()),
  requireAdmin: async (permission: string) => {
    state.asked.push(permission);
    return { id: "u-team", email: "team@yallapp.test", name: "Team", adminRole: "owner" };
  },
}));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn(), revalidateTag: vi.fn(), updateTag: vi.fn(), unstable_cache: (run: unknown) => run }));

const { savePlanTrialAction } = await import("@/app/actions/admin-plans");
const { planTrial } = await import("@/lib/billing/trial");
const { PlanTrialForm } = await import("@/app/admin/plans/extras");
const { PaymentState } = await import("@/app/admin/payments/state");

const save = (values: Record<string, string>) => {
  const data = new FormData();
  for (const [key, value] of Object.entries(values)) data.set(key, value);
  return savePlanTrialAction({}, data);
};
const audits = async () => (await state.store.listAuditEntries({ action: "plan.trial", offset: 0, limit: 10 })).items;

beforeEach(() => {
  Object.assign(state, { store: new MemoryStore(), asked: [] });
  clearPlatformSettingsCache();
  vi.mocked(revalidatePath).mockClear();
});

describe("320 the free trial's setting", () => {
  it("is 7 days with the stores closed until the team changes it, which is kept, logged and shown on the website at once", async () => {
    expect(await planTrial(state.store, { fresh: true })).toEqual({ days: 7, publishing: false });
    expect(await save({ days: "14", publishing: "on" })).toMatchObject({ ok: true });
    expect(state.asked).toEqual(["plans.edit"]);
    // Read again without its cache's minute.
    expect(await planTrial(state.store)).toEqual({ days: 14, publishing: true });
    expect(await audits()).toMatchObject([{ actorEmail: "team@yallapp.test", summary: "Free trial: 14 days, publishing open during it" }]);
    const [{ changes }] = (await audits()) as unknown as [{ changes: unknown }];
    expect(JSON.stringify(changes)).toMatch(/7.*14/);
    expect(vi.mocked(revalidatePath).mock.calls).toContainEqual(["/", "layout"]);
  });

  it("0 turns it off; anything but whole days from 0 to 27 is refused and changes nothing", async () => {
    expect(await save({ days: "0" })).toMatchObject({ ok: true, message: "Saved. No plan starts with a free trial now; one already running keeps its days." });
    expect((await audits()).map((a) => a.summary)).toEqual(["Free trial turned off"]);
    for (const days of ["28", "-1", "7.5", "", "week"]) {
      const answer = await save({ days, publishing: "on" });
      expect(answer.ok, days).toBeFalsy();
      expect(answer.errors?.days, days).toBe("Enter whole days, from 0 to 27. 0 turns the trial off.");
    }
    expect(await planTrial(state.store, { fresh: true })).toEqual({ days: 0, publishing: false });
    expect(await audits()).toHaveLength(1);
    expect(await save({ days: "27" })).toMatchObject({ ok: true });
  });

  it("the form shows what is saved", () => {
    const form = (publishing: boolean) => renderToStaticMarkup(createElement(PlanTrialForm, { days: 9, publishing, most: 27 }));
    expect(form(false)).toContain('value="9"');
    expect(form(false)).not.toMatch(/name="publishing"[^>]*checked/);
    expect(form(true)).toMatch(/checked=""[^>]*name="publishing"|name="publishing"[^>]*checked=""/);
  });
});

describe("320 among the payments", () => {
  it("a trial says Trial, and what Stripe charges after it says Paid", async () => {
    const t = await trialing();
    const [payment] = await t.store.listPlanPayments({ clientId: t.client.id, limit: 1 });
    const said = (p: typeof payment) => renderToStaticMarkup(createElement(PaymentState, { payment: p!, now: NOW })).replace(/<[^>]+>/g, "");
    expect(said(payment)).toBe("Trial");
    expect(said({ ...payment!, trialDays: null })).toBe("Paid");
    // Left on Stripe's page: a payment not completed, as any.
    expect(said({ ...payment!, status: "pending", paidAt: null })).not.toBe("Trial");
  });
});
