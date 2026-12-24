import { couponClaimLimits, CouponUsedUpError, redemptionOf, type CouponCheck } from "../billing/coupons";
import { recordedPayment } from "../billing/delivery";
import { giveRecordedPayment, type DeliveredPlanPayment, type DeliveryDeps } from "../billing/plan-payment";
import type { App, Client, License, PlanPayment } from "../data/types";
import { addonMonthsOf } from "./catalog";
import { paidAddonOf } from "./payment";
import type { AddonBilling, AddonDef, AppAddon } from "./types";

/**
 * 133 A coupon covered an add-on's whole price: a payment of 0 recorded with
 * the coupon's use, then the add-on starts as after a card payment. 291.12
 * Null when it was recorded and couldn't be given now: the frequent job goes
 * on with it (lib/billing/undelivered.ts).
 */
export async function addonWithFreeCoupon(
  deps: DeliveryDeps & {
    client: Client;
    app: Pick<App, "id">;
    license: Pick<License, "plan">;
    addon: AddonDef;
    billing: AddonBilling;
    renews: AppAddon | null;
    coupon: Extract<CouponCheck, { ok: true }>;
    currency: PlanPayment["currency"];
  },
): Promise<Extract<DeliveredPlanPayment, { kind: "addon_paid" }> | null> {
  const { store, coupon, now } = deps;
  if (coupon.amountCents !== 0) throw new Error("This coupon doesn't take the whole price");
  const payment: PlanPayment = {
    ...recordedPayment(deps.client.id, deps.app.id, now),
    plan: deps.license.plan,
    months: addonMonthsOf(deps.billing),
    amountCents: 0,
    currency: deps.currency,
    purpose: "addon",
    addon: paidAddonOf(deps.addon, deps.billing, deps.renews),
  };
  if (!(await store.claimCouponRedemption(redemptionOf(coupon, payment, "redeemed", now), couponClaimLimits(coupon.coupon, now), payment))) throw new CouponUsedUpError(false);
  const outcome = await giveRecordedPayment(deps, payment);
  return outcome?.kind === "addon_paid" ? outcome : null;
}
