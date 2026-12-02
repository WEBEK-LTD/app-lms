"use client";

import { useActionState } from "react";
import { saveYallaDiscountAction, saveYallaPricesAction } from "@/app/actions/admin-yalla";
import { Field, FormMessage, SubmitButton } from "@/components/form";
import { initialFormState } from "@/lib/forms";

/**
 * 238 A plan's discount on Yalla LMS & theme (Admin › Plans): a whole
 * percent, 0–40 (the server clamps it too). Its button isn't a "Save…": a
 * Studio plan's panel has one Save button for the plan itself.
 */
export function YallaDiscountForm({ plan, percent }: { plan: string; percent: number }) {
  const [state, action] = useActionState(saveYallaDiscountAction, initialFormState);
  return (
    <form action={action} noValidate className="flex flex-wrap items-end gap-3" aria-label="Yalla LMS & theme discount">
      <input type="hidden" name="plan" value={plan} />
      <div className="w-[160px]">
        <Field label="Discount (%)" name="percent" inputMode="numeric" defaultValue={state.values?.percent ?? String(percent)} error={state.errors?.percent} small />
      </div>
      <SubmitButton variant="secondary" className="h-10 px-4 text-sm">
        Set discount
      </SubmitButton>
      <div className="basis-full">
        <FormMessage message={state.message} ok={state.ok} />
      </div>
    </form>
  );
}

export interface YallaPriceValues {
  item: string;
  name: string;
  usd: string;
  egp: string;
  /** The pounds at the team's rate, shown when no pounds are set. */
  egpAtRate: string | null;
}

/** 238 The three yearly list prices: dollars, and the pounds charged (empty: the dollars at the team's rate). */
export function YallaPricesForm({ prices }: { prices: YallaPriceValues[] }) {
  const [state, action] = useActionState(saveYallaPricesAction, initialFormState);
  const v = state.values ?? {};
  return (
    <form action={action} noValidate className="flex flex-col gap-4" aria-label="Yalla LMS & theme prices">
      <FormMessage message={state.message} ok={state.ok} />
      {prices.map((p) => (
        <div key={p.item} role="group" aria-labelledby={`yp-${p.item}`} className="grid gap-3 border-b border-line-soft pb-4 last:border-b-0 sm:grid-cols-[1fr_160px_220px] sm:items-start">
          <span id={`yp-${p.item}`} className="pt-1 text-[15px] font-bold sm:pt-8">
            {p.name}
          </span>
          <Field label="Dollars a year" name={`${p.item}_usd`} inputMode="decimal" defaultValue={v[`${p.item}_usd`] ?? p.usd} error={state.errors?.[`${p.item}_usd`]} small />
          <Field
            label="Pounds a year (optional)"
            name={`${p.item}_egp`}
            inputMode="decimal"
            defaultValue={v[`${p.item}_egp`] ?? p.egp}
            error={state.errors?.[`${p.item}_egp`]}
            hint={p.egpAtRate ? `Empty: ${p.egpAtRate} at today's rate` : "Empty: the dollars at the team's rate"}
            small
          />
        </div>
      ))}
      <SubmitButton className="h-10 w-fit px-5">Save prices</SubmitButton>
    </form>
  );
}
