import "server-only";
import type { DataStore } from "../data/store";
import type { Client, CouponRedemption, OccasionRecord, OccasionWebsiteStatus, PlanPayment } from "../data/types";
import { sendTemplate } from "../email/send";
import { appUrl, superAdminEmails } from "../env";
import { formatAmount } from "../billing/prices";
import { getPlans } from "../settings/platform";
import { isBundleOccasion, occasionCouponIds } from "./index";
import { occasionsOf } from "./store";

/**
 * 253 The websites New Year's buyers are owed. Each payment made with one
 * of a bundle occasion's codes (its coupons' redeemed uses: the server
 * records them when the payment is confirmed) owes the client a website
 * built with webek.org. The team sees them on the occasion's page in Admin ›
 * Occasions with where it is (to start, in progress, delivered), and each
 * new one is emailed to the team (the super admin emails).
 */

export interface OccasionWebsiteBuyer {
  paymentId: string;
  clientId: string;
  name: string;
  email: string;
  code: string;
  /** "Yearly" or "Lifetime": which of the two codes was used. */
  period: "Yearly" | "Lifetime";
  paid: string;
  redeemedAt: Date | null;
  status: OccasionWebsiteStatus;
}

/** The occasion's buyers who are owed a website, newest first. */
export async function occasionWebsiteBuyers(store: DataStore, occasion: OccasionRecord): Promise<OccasionWebsiteBuyer[]> {
  if (!isBundleOccasion(occasion)) return [];
  const uses: CouponRedemption[] = [];
  // 291.11 Also when our team deleted the payment from its lists: the website is still owed.
  for (const couponId of occasionCouponIds(occasion)) uses.push(...(await store.listCouponRedemptions({ couponId, deleted: "with" })));
  const redeemed = uses.filter((r) => r.status === "redeemed").sort((a, b) => (b.redeemedAt?.getTime() ?? 0) - (a.redeemedAt?.getTime() ?? 0));
  const rows: OccasionWebsiteBuyer[] = [];
  for (const r of redeemed) {
    const client = await store.getClientById(r.clientId);
    const user = client ? await store.getUserById(client.userId) : null;
    rows.push({
      paymentId: r.paymentId,
      clientId: r.clientId,
      name: user?.name ?? "(account deleted)",
      email: user?.email ?? "",
      code: r.code,
      period: r.couponId === occasion.lifetimeCouponId ? "Lifetime" : "Yearly",
      paid: formatAmount(r.fullCents - r.discountCents, r.currency),
      redeemedAt: r.redeemedAt,
      status: occasion.websites?.[r.paymentId] ?? "to_start",
    });
  }
  return rows;
}

/**
 * After a plan payment is confirmed (lib/billing/plan-mail.ts): when one of
 * a bundle occasion's codes was used on it, the team is emailed that the
 * client is owed a website. Never fails the payment.
 */
export async function notifyWebsiteOwed(store: DataStore, client: Pick<Client, "id" | "userId">, payment: Pick<PlanPayment, "id" | "plan" | "months">): Promise<boolean> {
  const use = (await store.listCouponRedemptions({ clientId: client.id, deleted: "with" })).find((r) => r.paymentId === payment.id && r.status === "redeemed");
  if (!use) return false;
  const occasion = (await occasionsOf(store, { fresh: true })).find((o) => isBundleOccasion(o) && occasionCouponIds(o).includes(use.couponId));
  if (!occasion) return false;
  const user = await store.getUserById(client.userId);
  const plans = await getPlans(store);
  const plan = payment.plan ? plans[payment.plan].name : use.plan;
  const values = {
    occasion: occasion.name,
    client_name: user?.name ?? client.id,
    client_email: user?.email ?? "",
    plan,
    period: use.couponId === occasion.lifetimeCouponId ? "lifetime" : "1 year",
    code: use.code,
    amount: formatAmount(use.fullCents - use.discountCents, use.currency),
    occasion_url: `${appUrl()}/admin/occasions/${occasion.id}#websites`,
    client_url: `${appUrl()}/admin/clients/${client.id}`,
  };
  await Promise.all(superAdminEmails().map((to) => sendTemplate("occasion_website_team", to, values).catch((error: unknown) => console.error("[mail] website owed email failed", error))));
  return true;
}
