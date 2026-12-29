"use client";

import { useState } from "react";
import { saveRealtySettingsAction } from "@/app/actions/realty";
import { CurrencyPicker } from "@/components/currency-picker";
import { useDashT } from "@/components/dashboard-i18n";
import { TimeZonePicker } from "@/components/time-zone-picker";
import { REALTY_ASSIGN, type RealtySettings } from "@/lib/realty/types";
import { Choice, TextField, useRealtyAction } from "../fields";

/** 309 The office: who new clients go to, its currency and how to reach it. */
export function OfficeForm({ initial, people }: { initial: RealtySettings; people: { id: string; name: string }[] }) {
  const t = useDashT();
  const { run, pending, error, notice } = useRealtyAction();
  const [form, setForm] = useState({ ...initial, name: initial.name ?? "", address: initial.address ?? "", city: initial.city ?? "", phone: initial.phone ?? "", whatsapp: initial.whatsapp ?? "", email: initial.email ?? "", leads: { ...initial.leads, lateMinutes: String(initial.leads.lateMinutes) } });
  const [saved, setSaved] = useState(false);
  const set =
    <K extends keyof typeof form>(key: K) =>
    (value: (typeof form)[K]) => {
      setSaved(false);
      setForm((f) => ({ ...f, [key]: value }));
    };
  const leads = (patch: Partial<typeof form.leads>) => set("leads")({ ...form.leads, ...patch });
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
