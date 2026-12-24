"use client";

import { LEGAL_COMPANY } from "@/lib/company";
import { useDashT } from "./dashboard-i18n";

/**
 * 292 Who a payment to Yallapp through Stripe or PayPal goes to, beside where
 * the card is entered: the company that runs Yallapp, the name a bank
 * statement shows. Nothing for another provider.
 */
export function PaidTo({ provider, say = "license.paidTo" }: { provider: string; say?: "license.paidTo" | "media.paidTo" }) {
  const t = useDashT();
  if (provider !== "Stripe" && provider !== "PayPal") return null;
  return <> {t(say, { company: LEGAL_COMPANY.name })}</>;
}
