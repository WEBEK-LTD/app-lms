"use client";

import { useActionState } from "react";
import { buyYallaAction } from "@/app/actions/yalla";
import { Field, FormMessage, SubmitButton } from "@/components/form";
import { useDashT } from "@/components/dashboard-i18n";
import { PaidTo } from "@/components/paid-to";
import { initialFormState } from "@/lib/forms";

/**
 * 238 Paying for Yalla LMS, the theme or both: one press to the provider's
 * page for the card (296 after the billing address, where the gateway asks
 * for it). The price shown is the page's; the action works it out again.
 */
export function YallaBuyForm({ item, price, charge, provider, needsAddress = false }: { item: string; price: string; charge: string | null; provider: string; needsAddress?: boolean }) {
  const t = useDashT();
  const [state, action] = useActionState(buyYallaAction, initialFormState);
  const v = state.values ?? {};
  return (
    <form action={action} noValidate className="flex flex-col gap-4" aria-label={t("yalla.title")}>
      <FormMessage message={state.message} />
      <input type="hidden" name="item" value={item} />
      <p className="m-0 flex items-baseline justify-between gap-3 rounded-xl bg-(--sp-soft) px-4 py-3 text-[15px]">
        <span className="font-semibold">{t("yalla.total")}</span>
        <bdi dir="ltr" className="text-[18px] font-extrabold">
          {price}
        </bdi>
      </p>
      {needsAddress ? (
        <div className="grid gap-4 sm:grid-cols-[180px_1fr]">
          <Field label={t("license.city")} name="city" autoComplete="address-level2" defaultValue={v.city} error={state.errors?.city} small />
          <Field label={t("license.address")} name="address" autoComplete="street-address" defaultValue={v.address} error={state.errors?.address} small />
        </div>
      ) : null}
      {charge ? (
        <p data-charge-line="" className="m-0 rounded-xl bg-ivory px-4 py-3 text-sm font-semibold text-ink-2">
          {charge}
        </p>
      ) : null}
      <SubmitButton className="h-11" pendingText={t("license.opening")}>
        {t("yalla.pay", { price })}
      </SubmitButton>
      <span className="text-xs leading-normal text-muted">
        {t("license.cardOn", { provider })}
        <PaidTo provider={provider} />
      </span>
    </form>
  );
}
