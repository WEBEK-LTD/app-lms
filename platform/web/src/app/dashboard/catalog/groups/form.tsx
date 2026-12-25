"use client";

import { useActionState, useState } from "react";
import { addGroupDealAction, updateGroupDealAction } from "@/app/actions/groups";
import { useDashLang, useDashT } from "@/components/dashboard-i18n";
import { DefaultSelect } from "@/components/default-select";
import { Field, FieldError, FormMessage, SubmitButton } from "@/components/form";
import { Icon } from "@/components/icon";
import { FormActions } from "@/components/page-kit";
import { formatCents, parsePrice } from "@/lib/catalog/money";
import type { CatalogCurrency } from "@/lib/data/types";
import { sumFor } from "@/lib/i18n/sums";
import { initialFormState } from "@/lib/forms";
import { keepChoice } from "@/lib/keep-choice";

/** A product (or one of its variants) a deal can be on: `value` is `<product id>` or `<product id>:<variant id>`. */
export interface GroupDealChoice {
  value: string;
  label: string;
  priceCents: number;
}

/**
 * 289.16 Adding or changing a group deal: its product (or one of its
 * variants), the group price, how many people complete a group, how long a
 * group stays open and its days. The group price shows next to the usual
 * one as the app will show it while the owner types.
 */
export function GroupDealForm({ deal, choices, currency }: { deal?: { id: number; values: Record<string, string> }; choices: GroupDealChoice[]; currency: CatalogCurrency }) {
  const t = useDashT();
  const lang = useDashLang();
  const [state, action] = useActionState(deal ? updateGroupDealAction : addGroupDealAction, initialFormState);
  const v: Record<string, string | undefined> = { size: "3", duration: "2", unit: "days", ...(deal?.values ?? {}), ...(state.values ?? {}) };
  const e = state.errors ?? {};
  const f = (name: string) => `f-group-${deal ? `${deal.id}-` : ""}${name}`;
  const [product, setProduct] = useState(v.product ?? "");
  const [price, setPrice] = useState(v.price ?? "");
  const chosen = choices.find((c) => c.value === product) ?? null;
  const cents = parsePrice(price, currency);
  // The pill as the app shows it, once the price reads as one below the product's.
  const shown = chosen && cents !== null && cents > 0 && cents < chosen.priceCents ? { price: formatCents(cents, currency, lang), regular: formatCents(chosen.priceCents, currency, lang), off: Math.round((1 - cents / chosen.priceCents) * 100) } : null;
  return (
    <form action={action} noValidate className="flex flex-col gap-4" key={!deal && state.ok ? state.message : "group-deal"} data-group-form="">
      <FormMessage message={state.message} ok={state.ok} />
      {deal ? <input type="hidden" name="id" value={deal.id} /> : null}
      <div className="flex flex-col gap-1.5">
        <label htmlFor={f("product")} className="text-sm font-semibold">
          {t("groups.product")}
        </label>
        {choices.length ? (
          <select
            id={f("product")}
            name="product"
            value={product}
            ref={keepChoice}
            onChange={(event) => setProduct(event.target.value)}
            className="input input-sm"
            aria-invalid={e.product ? true : undefined}
            aria-describedby={[`${f("product")}-hint`, e.product ? `${f("product")}-error` : null].filter(Boolean).join(" ")}
          >
            <option value="">{t("groups.productChoose")}</option>
            {choices.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label} · {sumFor(lang, formatCents(c.priceCents, currency, lang))}
              </option>
            ))}
          </select>
        ) : (
          <p className="m-0 text-sm text-muted">{t("groups.productNone")}</p>
        )}
        <span id={`${f("product")}-hint`} className="text-[13px] text-muted">
          {t("groups.productHint")}
        </span>
        <FieldError id={`${f("product")}-error`} error={e.product} />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label={t("groups.price")} id={f("price")} name="price" inputMode="decimal" dir="ltr" value={price} onChange={(event) => setPrice(event.target.value)} hint={t("groups.priceHint")} error={e.price} small />
        <Field label={t("groups.size")} id={f("size")} name="size" type="number" min={2} max={50} inputMode="numeric" defaultValue={v.size} hint={t("groups.sizeHint")} error={e.size} small />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label={t("groups.duration")} id={f("duration")} name="duration" type="number" min={1} max={336} inputMode="numeric" defaultValue={v.duration} hint={t("groups.durationHint")} error={e.duration} small />
        <div className="flex flex-col gap-1.5">
          <label htmlFor={f("unit")} className="text-sm font-semibold">
            {t("groups.unit")}
          </label>
          <DefaultSelect id={f("unit")} name="unit" defaultValue={v.unit === "hours" ? "hours" : "days"} className="input input-sm">
            <option value="days">{t("groups.unitDays")}</option>
            <option value="hours">{t("groups.unitHours")}</option>
          </DefaultSelect>
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label={t("groups.startsOn")} id={f("starts-on")} name="startsOn" type="date" defaultValue={v.startsOn} hint={t("groups.startsHint")} error={e.startsOn} small />
        <Field label={t("groups.endsOn")} id={f("ends-on")} name="endsOn" type="date" defaultValue={v.endsOn} hint={t("groups.optional")} error={e.endsOn} small />
      </div>

      {/* The group price on its product, as the app draws it. */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line px-3.5 py-3" aria-live="polite">
        <span className="flex min-w-0 flex-col">
          <span className="text-sm font-semibold">{t("groups.preview")}</span>
          <span className="text-[13px] text-muted">{t("groups.previewHint")}</span>
        </span>
        {shown ? (
          <span key={shown.price} className="kit-reveal inline-flex shrink-0 items-center gap-2" data-group-pill="">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-midnight px-3 py-1.5 text-[13px] font-semibold text-white">
              <Icon name="groups" size={16} />
              <bdi>{t("groups.pill", { price: shown.price })}</bdi>
            </span>
            <s className="text-[13px] text-muted">
              <bdi>{shown.regular}</bdi>
            </s>
            <span className="text-[13px] font-semibold text-success">−{shown.off}%</span>
          </span>
        ) : null}
      </div>

      <FormActions>
        <SubmitButton className="h-10">{deal ? t("groups.save") : t("groups.add")}</SubmitButton>
      </FormActions>
    </form>
  );
}
