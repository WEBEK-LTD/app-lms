import "server-only";
import { afterPaidForContract } from "../contracts/auto-env";
import { formatDate } from "@/components/ui";
import { paymentLine } from "../billing/plan-mail";
import type { DataStore } from "../data/store";
import type { Client, OwnerNotice, PlanPayment } from "../data/types";
import { emailLangOf, sendTemplate } from "../email/send";
import { appUrl } from "../env";
import { formatAmount } from "../billing/prices";
import type { NoticeDeps } from "../notices";
import { pushPlanPayment } from "../owner/push";
import { pushOwnerSafely } from "../owner/push-env";
import { planReceiptPdf, receiptAttachment } from "../receipts/service";
import { isLifetimeEnd } from "../billing/periods";
import { YALLA_ITEM_NAMES, yallaItemName, type YallaEntitlement } from "./types";

/** 238 Dashboard › Yalla LMS & theme (251 "Downloads and codes"). */
export const YALLA_PAGE = "/dashboard/yalla";

export function yallaPageUrl(base: string): string {
  return `${base.replace(/\/+$/, "")}${YALLA_PAGE}`;
}

/** After a Yalla LMS & theme payment: the client's email with the receipt (never the code), and the owner's phone. Never fails the payment. */
export async function afterYallaPaid(store: DataStore, client: Client, payment: PlanPayment, entitlements: YallaEntitlement[]): Promise<void> {
  await pushOwnerSafely((d) => pushPlanPayment(d, client.id, null, formatAmount(payment.amountCents, payment.currency), payment.id));
  const user = await store.getUserById(client.userId);
  if (!user || !payment.yalla) return;
  const lang = emailLangOf(user);
  const ending = entitlements.reduce<Date | null>((a, e) => (!a || e.activeUntil < a ? e.activeUntil : a), null);
  // 251 Bought for good: no end to name.
  const until = ending && !isLifetimeEnd(ending) ? ending : null;
  const attachments = payment.amountCents > 0 ? await receiptAttachment(() => planReceiptPdf(store, payment, lang)) : undefined;
  await sendTemplate(
    "yalla_bought",
    user.email,
    {
      name: user.name,
      item: yallaItemName(payment.yalla.item, payment.yalla.products),
      until_line: until ? `It runs until ${formatDate(until, lang)}.\n\n` : "",
      payment_line: paymentLine(payment, appUrl(), lang),
      page_url: yallaPageUrl(appUrl()),
    },
    { lang, ...(attachments ? { attachments } : {}) },
  ).catch((error: unknown) => console.error("[mail] Yalla LMS & theme email failed", error));
  // 254 The account's automatic contract follows its services (never fails the payment).
  await afterPaidForContract(store, client.id);
}

const DAY = 86_400_000;

/**
 * The daily job: an email 7 days before a bought product ends (once per
 * end), unless the owner cancelled its renewal. Returns no dashboard
 * notices: the email links to the page.
 */
export async function remindEndingYalla(deps: Pick<NoticeDeps, "store" | "now">): Promise<OwnerNotice[]> {
  const { store, now } = deps;
  const ending = await store.listYallaEntitlements({ endingBefore: new Date(now.getTime() + 7 * DAY), limit: 500 });
  for (const e of ending) {
    if (e.activeUntil.getTime() <= now.getTime() || isLifetimeEnd(e.activeUntil)) continue;
    if (e.remindedFor && e.remindedFor.getTime() === e.activeUntil.getTime()) continue;
    const client = await store.getClientById(e.clientId);
    const user = client ? await store.getUserById(client.userId) : null;
    await store.saveYallaEntitlement({ ...e, remindedFor: e.activeUntil, updatedAt: now });
    if (!user) continue;
    const lang = emailLangOf(user);
    await sendTemplate("yalla_ends_soon", user.email, { name: user.name, item: YALLA_ITEM_NAMES[e.product], end_date: formatDate(e.activeUntil, lang), page_url: yallaPageUrl(appUrl()) }, { lang }).catch((error: unknown) =>
      console.error("[mail] Yalla LMS & theme reminder failed", error),
    );
  }
  return [];
}
