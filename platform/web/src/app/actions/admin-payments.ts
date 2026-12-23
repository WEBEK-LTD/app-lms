"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { recordAudit } from "@/lib/admin/audit";
import { requireAdmin } from "@/lib/auth/session";
import { deletePayments, deleteSales, restorePayments, restoreSales, tickedPayments, tickedSales } from "@/lib/billing/deleted-payments";
import { takeUpDelivery } from "@/lib/billing/delivery";
import { formatAmount } from "@/lib/billing/prices";
import { receiptNumber } from "@/lib/billing/receipt";
import { closeStoppedRenewal, stillRenews, stopRenewals } from "@/lib/billing/subscriptions";
import { formatCents } from "@/lib/catalog/money";
import { orderNumber } from "@/lib/catalog/settings";
import { getStore } from "@/lib/data";
import type { CatalogOrder, PlanPayment, YallappSubscription } from "@/lib/data/types";
import { encryptionKey, paymentApiUrls } from "@/lib/env";
import { PROVIDER_NAME } from "@/lib/payments/provider";
import type { RenewalAnswer } from "../admin/payments/labels";

// 291.11 Admin › Payments and Admin › Invoices: the ticked payments (or all of them) deleted, and deleted ones brought back. 291.12 One given by hand, and a client's automatic renewal stopped.

/** The first ones by name, then how many more: the log's line stays one line. */
const named = <T>(list: T[], name: (item: T) => string) => `${list.slice(0, 10).map(name).join(", ")}${list.length > 10 ? ` and ${list.length - 10} more` : ""}`;
const paymentsSaid = (list: PlanPayment[]) => named(list, (p) => `${receiptNumber(p)} (${formatAmount(p.amountCents, p.currency)})`);
const salesSaid = (list: CatalogOrder[]) => named(list, (o) => `order ${orderNumber(o)} (${formatCents(o.totalCents, o.currency)})`);

/** The pages that count them: read again. */
function refreshMoney(): void {
  for (const path of ["/admin", "/admin/payments", "/admin/invoices", "/admin/coupons"]) revalidatePath(path);
}

type Admin = Awaited<ReturnType<typeof requireAdmin>>;

/** What was done, in the audit log: on the client's page too when they are one client's. */
async function logPayments(admin: Admin, done: PlanPayment[], action: "payments.delete" | "payments.restore"): Promise<void> {
  if (done.length === 0) return;
  const clients = new Set(done.map((p) => p.clientId));
  const count = `${done.length} payment${done.length === 1 ? "" : "s"}`;
  await recordAudit({
    actor: admin,
    action,
    target: { type: "payment", id: done.length === 1 ? done[0]!.id : null },
    clientId: clients.size === 1 ? done[0]!.clientId : null,
    summary: `${action === "payments.delete" ? "Deleted" : "Brought back"} ${count}: ${paymentsSaid(done)}`,
  });
}

async function logSales(admin: Admin, done: CatalogOrder[], action: "payments.delete" | "payments.restore"): Promise<void> {
  if (done.length === 0) return;
  const count = `${done.length} shop sale${done.length === 1 ? "" : "s"}`;
  await recordAudit({
    actor: admin,
    action,
    target: { type: "order", id: done.length === 1 ? `${done[0]!.appId}:${done[0]!.id}` : null },
    summary: `${action === "payments.delete" ? `Took ${count} off the list` : `Brought ${count} back`}: ${salesSaid(done)}`,
  });
}

/** The ticked payments, or with `all` every one (every invoice, asked on Invoices). */
export async function deletePaymentsAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin("payments.manage");
  const invoices = formData.get("from") === "invoices";
  const what = formData.get("all") === "1" ? { all: invoices ? ("invoices" as const) : ("payments" as const) } : { ids: tickedPayments(formData.getAll("id")) };
  const done = await deletePayments(await getStore(), what, admin.email, new Date());
  await logPayments(admin, done, "payments.delete");
  refreshMoney();
  redirect(`${invoices ? "/admin/invoices" : "/admin/payments"}?deleted=${done.length}`);
}

export async function restorePaymentsAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin("payments.manage");
  const done = await restorePayments(await getStore(), formData.get("all") === "1" ? { all: true } : { ids: tickedPayments(formData.getAll("id")) });
  await logPayments(admin, done, "payments.restore");
  refreshMoney();
  redirect(`/admin/payments?show=deleted&restored=${done.length}`);
}

/** Shop sales through Yallapp's account: off Yallapp's list and totals, the shops' orders as they are. */
export async function deleteSalesAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin("payments.manage");
  const done = await deleteSales(await getStore(), formData.get("all") === "1" ? { all: true } : { ids: tickedSales(formData.getAll("id")) }, new Date());
  await logSales(admin, done, "payments.delete");
  refreshMoney();
  redirect(`/admin/payments?deletedSales=${done.length}`);
}

export async function restoreSalesAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin("payments.manage");
  const done = await restoreSales(await getStore(), formData.get("all") === "1" ? { all: true } : { ids: tickedSales(formData.getAll("id")) });
  await logSales(admin, done, "payments.restore");
  refreshMoney();
  redirect(`/admin/payments?show=deleted&restoredSales=${done.length}`);
}

/**
 * 291.12 What a paid payment bought, given by our team itself on the
 * client's page: the payment counts as delivered, so the frequent job doesn't
 * give it a second time and its alert closes. Not while a try is running
 * (lib/billing/delivery.ts takeUpDelivery).
 */
export async function paymentGivenAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin("payments.manage");
  const store = await getStore();
  const [id] = tickedPayments([formData.get("id")]);
  const payment = id ? (await store.listPlanPayments({ id, status: "paid", deleted: "with", limit: 1 }))[0] : undefined;
  const given = payment ? await takeUpDelivery(store, payment, new Date()) : false;
  if (payment && given) {
    await store.finishPlanDelivery(payment.id);
    await recordAudit({
      actor: admin,
      action: "payments.given",
      target: { type: "payment", id: payment.id },
      clientId: payment.clientId,
      summary: `Gave what ${receiptNumber(payment)} (${formatAmount(payment.amountCents, payment.currency)}) paid for by hand`,
    });
  }
  refreshMoney();
  redirect(`/admin/payments?${payment?.deletedAt ? "show=deleted&" : ""}given=${given ? 1 : 0}`);
}

/** 291.12 The renewal a button of the client's page is about, and what asking its gateway needs. */
async function renewalFrom(formData: FormData) {
  const store = await getStore();
  const subscription = await store.getYallappSubscription(String(formData.get("id") ?? ""));
  if (!subscription) redirect("/admin/clients");
  return { subscription, deps: { store, now: new Date(), encryptionKey: encryptionKey(), urls: paymentApiUrls() } };
}

/** Back to the client's Renewals, which say what was done to this one. */
function backToRenewals(subscription: YallappSubscription, answer: RenewalAnswer): never {
  const page = `/admin/clients/${subscription.clientId}`;
  revalidatePath(page);
  redirect(`${page}?tab=payments&renewal=${answer}&of=${subscription.id}#h-subscriptions`);
}

/** "the renewal of $20 at Stripe (sub_1Qx)", for the audit log. */
const renewalSaid = (s: YallappSubscription) => `the renewal of ${formatAmount(s.amountCents, s.currency)} at ${PROVIDER_NAME[s.provider]} (${s.providerRef}${s.sandbox ? ", test keys" : ""})`;

async function logRenewal(admin: Admin, s: YallappSubscription, action: "renewals.stop" | "renewals.closed", summary: string): Promise<void> {
  await recordAudit({ actor: admin, action, target: { type: "renewal", id: s.id }, clientId: s.clientId, summary });
}

/**
 * 291.12 Our team stops a client's automatic renewal, on the client's page.
 * When the gateway doesn't stop it now, it stays asked to stop: the frequent
 * job asks again until it does, and the page says so.
 */
export async function stopRenewalAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin("payments.manage");
  const { subscription, deps } = await renewalFrom(formData);
  if (!stillRenews(subscription)) backToRenewals(subscription, "over");
  const { failed } = await stopRenewals(deps, [subscription], "by our team");
  await logRenewal(admin, subscription, "renewals.stop", failed.length ? `Asked to stop ${renewalSaid(subscription)}: not stopped there yet, asked again until it is` : `Stopped ${renewalSaid(subscription)}`);
  backToRenewals(subscription, failed.length ? "asked" : "stopped");
}

/**
 * 291.12 "It's stopped": our team stopped it in Stripe's or PayPal's own
 * dashboard. The gateway is asked once more; when the keys saved now don't
 * know it (another account's, or the other mode's), it's closed on our
 * team's word, or it would be asked about for ever.
 */
export async function renewalStoppedAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin("payments.manage");
  const { subscription, deps } = await renewalFrom(formData);
  if (!stillRenews(subscription)) backToRenewals(subscription, "over");
  const answer = await closeStoppedRenewal(deps, subscription);
  if (answer !== "unreachable") {
    await logRenewal(admin, subscription, "renewals.closed", answer === "closed" ? `Closed ${renewalSaid(subscription)} as stopped there, on our team's word: the keys saved now don't know it` : `Closed ${renewalSaid(subscription)}: it's stopped there`);
  }
  backToRenewals(subscription, answer);
}
