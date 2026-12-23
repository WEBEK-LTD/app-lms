"use client";

import { useActionState, useState } from "react";
import { PLANS, type Plan } from "@/lib/plans";
import { createCouponAction, updateCouponAction } from "@/app/actions/admin-coupons";
import { Field, FieldError, FormMessage, SubmitButton } from "@/components/form";
import type { CouponFormValues } from "@/lib/billing/coupons";
import { initialFormState } from "@/lib/forms";
import { keepChoice } from "@/lib/keep-choice";

export function CouponForm({
  id,
  coupon,
  planNames,
  shown,
  addons = [],
}: {
  id?: string;
  coupon: CouponFormValues;
  planNames: Record<Plan, string>;
  /** 103R The plans to list (and any the coupon has). */ shown?: readonly Plan[];
  /** 133 The add-ons it can be for. */
  addons?: { id: string; name: string }[];
}) {
  const [state, action] = useActionState(id ? updateCouponAction : createCouponAction, initialFormState);
  const s = state.values;
  const v = (name: keyof CouponFormValues & string) => (s ? (s[name] ?? "") : String(coupon[name]));
  const checked = (name: "firstPaymentOnly" | "active") => (s ? s[name] === "on" : coupon[name]);
  const inList = (name: "plans" | "periods" | "addons", value: string) => (s ? (s[name] ?? "") : coupon[name]).split(",").includes(value);
  const [kind, setKind] = useState<string>(s?.kind ?? coupon.kind);
  const e = state.errors ?? {};
  return (
    <form action={action} noValidate className="flex flex-col gap-5">
      {id ? <input type="hidden" name="id" value={id} /> : null}
      <FormMessage message={state.message} ok={state.ok} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Code" name="code" maxLength={40} defaultValue={v("code")} hint="Clients can type it in any case." error={e.code} />
        <Field label="Note for the team" name="note" maxLength={200} defaultValue={v("note")} hint="Optional, never shown to clients." error={e.note} />
      </div>

      <fieldset className="m-0 flex flex-col gap-3 border-0 p-0">
        <legend className="mb-1 text-sm font-semibold">Discount</legend>
        <div className="flex flex-wrap gap-5">
          {[
            { id: "percent", label: "A percentage" },
            { id: "fixed", label: "A fixed amount" },
          ].map((option) => (
            <label key={option.id} className="flex cursor-pointer items-center gap-2 text-[15px]">
              <input type="radio" name="kind" value={option.id} checked={kind === option.id} ref={keepChoice} onChange={() => setKind(option.id)} className="h-4 w-4 accent-midnight" />
              {option.label}
            </label>
          ))}
        </div>
        <FieldError id="f-kind-error" error={e.kind} />
        {kind === "percent" ? (
          <Field label="Percent off" name="percent" inputMode="numeric" defaultValue={v("percent")} hint="100 makes the plan free: no card payment." error={e.percent} className="max-w-[220px]" />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {/* 291.13 Dollars first: what a card (Stripe) and PayPal charge. Without them the code is refused there. */}
            <Field
              label="Off in USD"
              name="amountUSD"
              inputMode="decimal"
              defaultValue={v("amountUSD")}
              error={e.amountUSD}
              hint="Off a payment by card (Stripe) or PayPal. Empty: the code is refused there."
            />
            <Field label="Off in EGP (optional)" name="amountEGP" inputMode="decimal" defaultValue={v("amountEGP")} error={e.amountEGP} hint="Off a payment in pounds (Kashier, Fawaterk). Empty: the code is refused there." />
          </div>
        )}
      </fieldset>

      <div className="grid gap-4 sm:grid-cols-2">
        <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
          <legend className="mb-1 text-sm font-semibold">Plans</legend>
          {PLANS.filter((plan) => !shown || shown.includes(plan) || inList("plans", plan)).map((plan) => (
            <label key={plan} className="flex cursor-pointer items-center gap-2 text-[15px]">
              <input type="checkbox" name="plans" value={plan} defaultChecked={inList("plans", plan)} className="h-4 w-4 accent-midnight" />
              {planNames[plan]}
            </label>
          ))}
          <FieldError id="f-plans-error" error={e.plans} />
        </fieldset>
        <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
          <legend className="mb-1 text-sm font-semibold">Billing periods</legend>
          {[
            { id: "1", label: "Monthly" },
            // 133 The other periods, and lifetime (an add-on's one-time payment too).
            { id: "6", label: "6 months" },
            { id: "12", label: "Yearly" },
            { id: "24", label: "2 years" },
            { id: "36", label: "3 years" },
            { id: "0", label: "Lifetime or one-time" },
          ].map((period) => (
            <label key={period.id} className="flex cursor-pointer items-center gap-2 text-[15px]">
              <input type="checkbox" name="periods" value={period.id} defaultChecked={inList("periods", period.id)} className="h-4 w-4 accent-midnight" />
              {period.label}
            </label>
          ))}
          <FieldError id="f-periods-error" error={e.periods} />
        </fieldset>
      </div>
      {/* 133 Add-ons the coupon is for too (none ticked: plans only). */}
      {addons.length ? (
        <fieldset className="m-0 flex flex-col gap-2 border-0 p-0" data-coupon-addons="">
          <legend className="mb-1 text-sm font-semibold">Add-ons</legend>
          <span className="text-[13px] text-muted">None ticked: the coupon is for plans only. With plans unticked, it&apos;s for these add-ons only.</span>
          {addons.map((a) => (
            <label key={a.id} className="flex cursor-pointer items-center gap-2 text-[15px]">
              <input type="checkbox" name="addons" value={a.id} defaultChecked={inList("addons", a.id)} className="h-4 w-4 accent-midnight" />
              {a.name}
            </label>
          ))}
        </fieldset>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Valid from" name="validFrom" type="date" defaultValue={v("validFrom")} hint="Optional. Days are in UTC." error={e.validFrom} />
        <Field label="Valid until" name="validUntil" type="date" defaultValue={v("validUntil")} hint="Optional. Works all of that day." error={e.validUntil} />
        <Field label="Uses in total" name="maxRedemptions" inputMode="numeric" defaultValue={v("maxRedemptions")} hint="Empty for no limit." error={e.maxRedemptions} />
        <Field label="Uses per client" name="maxPerClient" inputMode="numeric" defaultValue={v("maxPerClient")} hint="Empty for no limit." error={e.maxPerClient} />
      </div>

      <div className="flex flex-col gap-2">
        <label className="flex cursor-pointer items-center gap-2 text-[15px]">
          <input type="checkbox" name="firstPaymentOnly" defaultChecked={checked("firstPaymentOnly")} className="h-4 w-4 accent-midnight" />
          First payment only (an app that has never been activated)
        </label>
        <label className="flex cursor-pointer items-center gap-2 text-[15px]">
          <input type="checkbox" name="active" defaultChecked={checked("active")} className="h-4 w-4 accent-midnight" />
          Clients can use it
        </label>
      </div>

      <div className="flex justify-end">
        <SubmitButton className="h-10" pendingText="Saving…">
          {id ? "Save coupon" : "Create coupon"}
        </SubmitButton>
      </div>
    </form>
  );
}
