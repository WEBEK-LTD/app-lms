"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { recordAudit } from "@/lib/admin/audit";
import { requireAdmin } from "@/lib/auth/session";
import { deletePayments, deleteSales, restorePayments, restoreSales, tickedPayments, tickedSales } from "@/lib/billing/deleted-payments";
import { formatAmount } from "@/lib/billing/prices";
import { receiptNumber } from "@/lib/billing/receipt";
import { formatCents } from "@/lib/catalog/money";
import { orderNumber } from "@/lib/catalog/settings";
import { getStore } from "@/lib/data";
import type { CatalogOrder, PlanPayment } from "@/lib/data/types";

// 291.11 Admin › Payments and Admin › Invoices: the ticked payments (or all of them) deleted, and deleted ones brought back.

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
  const done = await restorePayments(await getStore(), tickedPayments(formData.getAll("id")));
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
  const done = await restoreSales(await getStore(), tickedSales(formData.getAll("id")));
  await logSales(admin, done, "payments.restore");
  refreshMoney();
  redirect(`/admin/payments?show=deleted&restoredSales=${done.length}`);
}
