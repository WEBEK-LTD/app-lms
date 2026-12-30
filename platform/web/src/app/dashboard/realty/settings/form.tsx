"use client";

import { useState } from "react";
import { saveRealtySettingsAction } from "@/app/actions/realty";
import { CurrencyPicker } from "@/components/currency-picker";
import { useDashLang, useDashT } from "@/components/dashboard-i18n";
import { TimeZonePicker } from "@/components/time-zone-picker";
import { REALTY_ASSIGN, type RealtySettings } from "@/lib/realty/types";
import { Choice, TextField, useRealtyAction } from "../fields";

/** 310 The office: who new clients go to, its currency and how to reach it. */
export function OfficeForm({ initial, people }: { initial: RealtySettings; people: { id: string; name: string }[] }) {
  const t = useDashT();
  const lang = useDashLang();
  const { run, pending, error, notice } = useRealtyAction();
  const [form, setForm] = useState({ ...initial, name: initial.name ?? "", address: initial.address ?? "", city: initial.city ?? "", phone: initial.phone ?? "", whatsapp: initial.whatsapp ?? "", email: initial.email ?? "", leads: { ...initial.leads, lateMinutes: String(initial.leads.lateMinutes) },
    viewings: { ...initial.viewings, minutes: String(initial.viewings.minutes), atOnce: String(initial.viewings.atOnce), daysAhead: String(initial.viewings.daysAhead) },
    contracts: { terms: initial.contracts.terms ?? "", commissionPercent: String(initial.contracts.commissionPercent) },
  });
  const [saved, setSaved] = useState(false);
  const set =
    <K extends keyof typeof form>(key: K) =>
    (value: (typeof form)[K]) => {
      setSaved(false);
      setForm((f) => ({ ...f, [key]: value }));
    };
  const leads = (patch: Partial<typeof form.leads>) => set("leads")({ ...form.leads, ...patch });
  const visits = (patch: Partial<typeof form.viewings>) => set("viewings")({ ...form.viewings, ...patch });
  const days = Array.from({ length: 7 }, (_, i) => new Intl.DateTimeFormat(lang === "ar" ? "ar-EG-u-nu-latn" : lang, { weekday: "long", timeZone: "UTC" }).format(new Date(Date.UTC(2026, 0, 4 + i))));
  return (
    <form
      noValidate
      className="flex flex-col gap-5"
      onSubmit={(e) => {
        e.preventDefault();
        run(() => saveRealtySettingsAction(form), () => setSaved(true));
      }}
    >
      {notice}
      <section className="rl-card flex flex-col gap-5 p-5 sm:p-7">
        <h2 className="m-0 text-[19px] font-bold">{t("realty.newClientsGo")}</h2>
        <div className="rl-options" role="group" aria-label={t("realty.newClientsGo")}>
          {REALTY_ASSIGN.map((a) => (
            <button key={a} type="button" className="rl-option" aria-pressed={form.leads.assign === a} onClick={() => leads({ assign: a })}>
              <b className="text-[17px]">{t(`realty.assign_${a}`)}</b>
              <small>{t(`realty.assignText_${a}`)}</small>
            </button>
          ))}
        </div>
        {form.leads.assign === "manual" ? null : (
          <fieldset className="m-0 flex min-w-0 flex-wrap gap-2 border-0 p-0">
            <legend className="mb-2 p-0 text-sm font-semibold">{t("realty.whoGets")}</legend>
            {people.map((p) => (
              <label key={p.id} className="rl-chip">
                <input type="checkbox" className="sr-only" checked={form.leads.agents.includes(p.id)} onChange={(e) => leads({ agents: e.target.checked ? [...form.leads.agents, p.id] : form.leads.agents.filter((x) => x !== p.id) })} />
                <bdi>{p.name}</bdi>
              </label>
            ))}
            {error("leads.agents") ? <p className="m-0 basis-full text-[13px] font-semibold text-danger">{t("realty.chooseAgents")}</p> : null}
          </fieldset>
        )}
        <p className="m-0 text-[14px] leading-relaxed text-(--sp-muted)">{t("realty.whoSees")}</p>
        <div className="max-w-[320px]">
          <TextField label={t("realty.lateAfter")} value={form.leads.lateMinutes} onChange={(v) => leads({ lateMinutes: v })} error={error("leads.lateMinutes")} inputMode="numeric" hint={t("realty.lateAfterHint")} />
        </div>
      </section>
      <section className="rl-card flex flex-col gap-5 p-5 sm:p-7">
        <h2 className="m-0 text-[19px] font-bold">{t("realty.visits")}</h2>
        <div>
          <button type="button" className="rl-chip" aria-pressed={form.viewings.on} onClick={() => visits({ on: !form.viewings.on })}>
            {t("realty.visitsOn")}
          </button>
        </div>
        {form.viewings.on ? (
          <>
            <div className="grid gap-4 sm:grid-cols-3">
              <TextField label={t("realty.opens")} value={form.viewings.opens} onChange={(v) => visits({ opens: v })} error={error("viewings.opens")} type="time" />
              <TextField label={t("realty.closes")} value={form.viewings.closes} onChange={(v) => visits({ closes: v })} error={error("viewings.closes")} type="time" />
              <TextField label={t("realty.visitMinutes")} value={form.viewings.minutes} onChange={(v) => visits({ minutes: v })} error={error("viewings.minutes")} inputMode="numeric" />
              <TextField label={t("realty.visitsAtOnce")} value={form.viewings.atOnce} onChange={(v) => visits({ atOnce: v })} error={error("viewings.atOnce")} inputMode="numeric" />
              <TextField label={t("realty.daysAhead")} value={form.viewings.daysAhead} onChange={(v) => visits({ daysAhead: v })} error={error("viewings.daysAhead")} inputMode="numeric" />
            </div>
            <fieldset className="m-0 flex min-w-0 flex-wrap gap-2 border-0 p-0">
              <legend className="mb-2 p-0 text-sm font-semibold">{t("realty.closedDays")}</legend>
              {days.map((day, i) => (
                <label key={day} className="rl-chip">
                  <input type="checkbox" className="sr-only" checked={form.viewings.closedDays.includes(i)} onChange={(e) => visits({ closedDays: e.target.checked ? [...form.viewings.closedDays, i] : form.viewings.closedDays.filter((d) => d !== i) })} />
                  {day}
                </label>
              ))}
            </fieldset>
          </>
        ) : null}
      </section>
      <section className="rl-card flex flex-col gap-5 p-5 sm:p-7">
        <h2 className="m-0 text-[19px] font-bold">{t("realty.contracts")}</h2>
        <div className="max-w-[320px]">
          <TextField label={t("realty.commissionPercent")} value={form.contracts.commissionPercent} onChange={(v) => set("contracts")({ ...form.contracts, commissionPercent: v })} error={error("contracts.commissionPercent")} inputMode="decimal" />
        </div>
        <TextField label={t("realty.usualTerms")} value={form.contracts.terms} onChange={(v) => set("contracts")({ ...form.contracts, terms: v })} error={error("contracts.terms")} rows={8} maxLength={20000} hint={t("realty.usualTermsHint")} />
      </section>
      <section className="rl-card flex flex-col gap-5 p-5 sm:p-7">
        <h2 className="m-0 text-[19px] font-bold">{t("realty.office")}</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label={t("realty.officeName")} value={form.name} onChange={set("name")} error={error("name")} maxLength={120} />
          <TextField label={t("realty.city")} value={form.city} onChange={set("city")} error={error("city")} maxLength={80} />
          <TextField label={t("realty.phone")} value={form.phone} onChange={set("phone")} error={error("phone")} type="tel" inputMode="tel" dir="ltr" />
          <TextField label={t("realty.whatsapp")} value={form.whatsapp} onChange={set("whatsapp")} error={error("whatsapp")} type="tel" inputMode="tel" dir="ltr" />
          <TextField label={t("realty.email")} value={form.email} onChange={set("email")} error={error("email")} type="email" inputMode="email" dir="ltr" />
          <TextField label={t("realty.address")} value={form.address} onChange={set("address")} error={error("address")} maxLength={200} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <CurrencyPicker label={t("realty.currency")} value={form.currency} onChange={(v) => set("currency")(v as typeof form.currency)} error={error("currency")} />
          <TimeZonePicker label={t("realty.timeZone")} value={form.timeZone} onChange={set("timeZone")} error={error("timeZone")} />
        </div>
        <Choice label={t("realty.areaUnit")} value={form.areaUnit} onChange={set("areaUnit")} options={(["m2", "ft2"] as const).map((u) => ({ value: u, label: t(`realty.unitOf_${u}`) }))} />
      </section>
      <div className="flex items-center gap-3">
        <button type="submit" className="rl-btn" disabled={pending}>
          {pending ? t("realty.saving") : t("realty.save")}
        </button>
        {saved ? (
          <span role="status" className="text-[14.5px] font-semibold text-(--sp-muted)">
            {t("realty.saved")}
          </span>
        ) : null}
      </div>
    </form>
  );
}
