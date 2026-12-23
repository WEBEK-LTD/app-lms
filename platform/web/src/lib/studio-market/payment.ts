import "server-only";
import { formatDate } from "@/components/ui";
import { appLabel } from "../app/label";
import { formatAmount } from "../billing/prices";
import { getBlobStore } from "../blobs";
import { sha256Hex } from "../crypto/tokens";
import { getStore } from "../data";
import type { DataStore } from "../data/store";
import type { PaymentProviderId, TemplateLicence, TemplateOrder } from "../data/types";
import { emailLangOf, sendTemplate } from "../email/send";
import { appPlan } from "../entitlements";
import { appUrl, encryptionKey, paymentApiUrls } from "../env";
import { PROVIDER_NAME } from "../payments/provider";
import type { Settled, Trigger } from "../payments/settle";
import { yallappAccountFor } from "../settings/platform";
import { completeTemplateOrder, deliverTemplateOrder, type DeliverDeps, type OrderOutcome } from "./checkout";
import { marketMailLines } from "./mail";
import { pictureCopying } from "./media-read";
import { formatUsd } from "./plans";
import { templateText } from "./templates";

/**
 * 106.2 A template's payment coming back from the gateway: its redirect
 * (GET) and its webhook (POST) to /api/pay/<gateway>/template/<token>, and
 * iyzico's callback (lib/payments/provider-route.ts). The order is found by
 * its link's token, the payment read back with Yallapp's account it started
 * with, and delivered once; then the buyer's receipt. 291.12 The same for a
 * buyer who closed the page: Yallapp's Stripe webhook names the order
 * (lib/payments/settle.ts settleOtherPurchase), and the pending-payments
 * check finds it (lib/payments/pending.ts).
 */

const MINE = "/studio/market/mine";

/** Paid this long ago and not delivered: the call that took it stopped on the way (two at once don't both deliver). */
const CUT_SHORT_MS = 2 * 60 * 1000;

export function deliverDeps(store: DataStore, now: Date): DeliverDeps {
  return {
    store,
    blobs: getBlobStore(),
    now,
    ...pictureCopying(),
    appsOf: (clientId) => store.listAppsByClient(clientId),
    planOf: async (clientId, appId) => appPlan(store, await store.getLicenseForApp(clientId, appId), now),
  };
}

function notice(outcome: OrderOutcome): string {
  if (outcome.kind === "pending") return `${MINE}?error=pending`;
  if (outcome.kind === "failed") return `${MINE}?error=failed`;
  const order = outcome.order;
  if (order.kind === "renew") return `${MINE}?done=renewed`;
  if (!order.appId) return `${MINE}?done=paidLater`;
  return `${MINE}?done=${order.appliedAt ? "paidApplied" : "paidNotApplied"}`;
}

export async function settleTemplatePayment(token: string, trigger: Trigger): Promise<Settled> {
  const store = await getStore();
  const order = await store.getTemplateOrderByToken(sha256Hex(token));
  if (!order) return { status: "not_found", path: MINE };
  const settled = await settleTemplateRecord(store, order, trigger);
  // A webhook (it has a signature to check) shows nobody anything.
  return settled.status === "already_paid" && !trigger.verify ? afterFirstTrigger(store, order.id) : settled;
}

/**
 * 291.12 The buyer comes back while another trigger (Stripe's webhook often
 * comes first) is giving the template: a moment is left to it, then the page
 * says how it went. One that stopped on the way is finished by the
 * pending-payments check, and the page says it's on its way.
 */
async function afterFirstTrigger(store: DataStore, id: string): Promise<Settled> {
  for (let i = 0; i < 10; i++) {
    const order = await store.getTemplateOrder(id);
    // Theirs, and on the app it was bought for: or it won't be any more (it stopped there), and they apply it themselves.
    const onApp = order?.kind === "renew" || !order?.appId || Boolean(order.appliedAt || order.applyError);
    if (order?.startsAt && (onApp || Date.now() - (order.paidAt ?? order.createdAt).getTime() > CUT_SHORT_MS)) return { status: "already_paid", path: notice({ kind: "already_paid", order }) };
    await new Promise((resolve) => setTimeout(resolve, 400));
  }
  return { status: "pending", path: notice({ kind: "pending" }) };
}

/** 80.3 An order found by the pending-payments check or by its reference, or by its link's token. 291.12 One paid already is given what is left of it, without its gateway too. */
export async function settleTemplateRecord(store: DataStore, order: TemplateOrder, trigger: Trigger): Promise<Settled> {
  const failed: Settled = { status: "failed", path: `${MINE}?error=failed` };
  if (order.paymentProvider !== trigger.provider) return failed;
  const account = await yallappAccountFor(store, trigger.provider, encryptionKey());
  if (!account && (order.status !== "paid" || trigger.verify)) return failed;
  if (account && trigger.verify && !trigger.verify(account)) return { status: "rejected", path: MINE };
  const now = new Date();
  try {
    let outcome: OrderOutcome = account
      ? await completeTemplateOrder({ ...deliverDeps(store, now), account, urls: paymentApiUrls() }, order, { providerRef: trigger.providerRef, iyzicoToken: trigger.iyzicoToken })
      : { kind: "already_paid", order };
    if (outcome.kind === "already_paid" && !outcome.order.startsAt && outcome.order.paidAt && now.getTime() - outcome.order.paidAt.getTime() > CUT_SHORT_MS) {
      outcome = await deliverTemplateOrder(deliverDeps(store, now), outcome.order);
    }
    if (outcome.kind === "paid") await sendTemplateReceipt(store, outcome.order, outcome.licence);
    return { status: outcome.kind, path: notice(outcome) };
  } catch (error) {
    // 291.12 Paid, and something failed while it was given: the rest follows at the next trigger or check.
    if ((await store.getTemplateOrder(order.id))?.status !== "paid") throw error;
    console.error("[studio-market] paid, not delivered yet", order.id, error instanceof Error ? error.message : String(error));
    return { status: "pending", path: notice({ kind: "pending" }) };
  }
}

/** The buyer's receipt, in their language. Never fails the payment. */
export async function sendTemplateReceipt(store: DataStore, order: TemplateOrder, licence: TemplateLicence): Promise<void> {
  try {
    const [client, template, designer] = await Promise.all([store.getClientById(order.clientId), store.getMarketTemplate(order.templateId), store.getTemplateDesigner(order.designerId)]);
    const user = client ? await store.getUserById(client.userId) : null;
    if (!user || !template) return;
    const lang = emailLangOf(user);
    const lines = marketMailLines(lang);
    const app = order.appId ? await store.getAppById(order.appId) : null;
    const amount = formatAmount(order.amountCents, order.currency);
    const usd = order.currency === "USD" ? null : formatUsd(order.grossCents);
    const outcome = order.kind === "renew" ? "renewed" : !order.appId ? "later" : order.appliedAt ? "applied" : "failed";
    await sendTemplate(
      "market_template_receipt",
      user.email,
      {
        name: user.name,
        template_name: templateText(template, lang).title,
        designer_name: designer?.name ?? "",
        plan: lines.plan(order.plan),
        amount_line: lines.paid(amount, PROVIDER_NAME[order.paymentProvider as PaymentProviderId] ?? order.paymentProvider, usd),
        ends_line: lines.ends(licence.endsAt ? formatDate(licence.endsAt, lang) : null),
        app_line: lines.app(outcome, app ? appLabel(app) : ""),
        order_id: order.id,
        templates_url: `${appUrl()}${MINE}`,
      },
      { lang },
    );
  } catch (error) {
    console.error("[mail] Studio Market receipt failed", error);
  }
}
