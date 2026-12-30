"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { rewriteRealtyContractAction, writeRealtyContractAction } from "@/app/actions/realty-deals";
import { useDashLang, useDashT } from "@/components/dashboard-i18n";
import { parsePrice } from "@/lib/catalog/money";
import type { CatalogCurrency } from "@/lib/data/types";
import { commissionOf } from "@/lib/realty/contracts";
import { realtyMoney, schedule } from "@/lib/realty/pricing";
import { REALTY_PLAN_MONTHS, type RealtyPlanMonths } from "@/lib/realty/types";
import { Choice, TextField, useRealtyAction } from "../fields";

export interface ContractForm {
  price: string;
  down: string;
  years: string;
  every: RealtyPlanMonths;
  startsOn: string;
  commissionPercent: string;
  terms: string;
}

/** 310 What was agreed: the price and how it is paid, worked out as it is written. */
export function ContractEditor({ initial, currency, contract, of }: { initial: ContractForm; currency: CatalogCurrency; contract: number | null; of?: { leadId: number; unitId: number } }) {
  const t = useDashT();
  const lang = useDashLang();
  const router = useRouter();
  const { run, pending, error, notice } = useRealtyAction();
  const [form, setForm] = useState(initial);
  const set = (key: keyof ContractForm) => (value: string) => setForm((f) => ({ ...f, [key]: value }));
  const price = parsePrice(form.price, currency) ?? 0;
  const years = Number(form.years) || 0;
  const down = years === 0 ? price : Math.min(parsePrice(form.down, currency) ?? 0, price);
  const percent = price ? (down / price) * 100 : 0;
  // The same sum the contract is written with.
  const plan = schedule(price - down, { downPercent: 0, years, every: form.every });
  const money = (cents: number) => realtyMoney(cents, currency, lang);
  const save = () =>
    contract === null
      ? run(() => writeRealtyContractAction(of!.leadId, of!.unitId, form), (r) => router.push(`/dashboard/realty/contracts/${r.id}`))
      : run(() => rewriteRealtyContractAction(contract, form), () => router.push(`/dashboard/realty/contracts/${contract}`));
  return (
    <form
      noValidate
      className="flex flex-col gap-6"
      onSubmit={(e) => {
        e.preventDefault();
        save();
      }}
    >
      {notice}
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label={t("realty.cPrice", { currency })} value={form.price} onChange={set("price")} error={error("price")} inputMode="decimal" />
        <TextField label={t("realty.cStarts")} type="date" value={form.startsOn} onChange={set("startsOn")} error={error("startsOn")} />
        <TextField label={t("realty.cYears")} value={form.years} onChange={set("years")} error={error("years")} inputMode="numeric" hint={t("realty.cYearsHint")} />
        {years > 0 ? <TextField label={t("realty.cDown", { currency })} value={form.down} onChange={set("down")} error={error("down")} inputMode="decimal" hint={price ? `${Math.round(percent * 10) / 10}%` : undefined} /> : null}
      </div>
      {years > 0 ? <Choice label={t("realty.cEvery")} value={String(form.every)} onChange={(v) => setForm((f) => ({ ...f, every: Number(v) as RealtyPlanMonths }))} options={REALTY_PLAN_MONTHS.map((n) => ({ value: String(n), label: t(`realty.every_${n}`) }))} /> : null}
      {price ? (
        <p aria-live="polite" className="m-0 rounded-[20px] bg-(--rl-ground) px-5 py-4 text-[16px] leading-relaxed">
          {years > 0 && plan.count > 0 ? t("realty.cSum", { down: money(down), count: plan.count, each: money(plan.eachCents) }) : t("realty.cSumWhole", { price: money(price) })}
        </p>
      ) : null}
      <TextField label={t("realty.commissionPercent")} value={form.commissionPercent} onChange={set("commissionPercent")} error={error("commissionPercent")} inputMode="decimal" hint={price && Number(form.commissionPercent) > 0 ? t("realty.cCommission", { amount: money(commissionOf(price, Number(form.commissionPercent))) }) : undefined} />
      <TextField label={t("realty.cTerms")} value={form.terms} onChange={set("terms")} error={error("terms")} rows={12} maxLength={20_000} />
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" className="rl-btn" disabled={pending}>
          {pending ? t("realty.saving") : t(contract === null ? "realty.cWrite" : "realty.save")}
        </button>
        <span className="text-[14px] text-(--sp-muted)">{t("realty.cNotSent")}</span>
      </div>
    </form>
  );
}
