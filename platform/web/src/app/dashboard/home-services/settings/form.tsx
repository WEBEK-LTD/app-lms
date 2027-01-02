"use client";

import Link from "next/link";
import { useState } from "react";
import { saveHsSettingsAction } from "@/app/actions/home-services";
import { useDashT } from "@/components/dashboard-i18n";
import type { HsSettings } from "@/lib/home-services/types";
import { SelectField, TextField, useHsAction } from "../fields";
import { HsMap, type HsTiles } from "../map-view";
import { Card } from "../../realty/parts";

/** 331 The company: where it works, how long a request waits for prices, its share, its warranty, how customers pay, and who may apply to work with it. */
export function SettingsForm({ initial, currencies, cards, tiles, start }: { initial: HsSettings; currencies: string[]; cards: boolean; tiles: HsTiles; start: { lat: number; lng: number } }) {
  const t = useDashT();
  const { run, pending, error, notice } = useHsAction();
  const [v, setV] = useState({
    currency: initial.currency as string,
    phone: initial.phone ?? "",
    minutes: String(initial.offers.minutes),
    most: String(initial.offers.most),
    share: String(initial.commissionPercent),
    warranty: String(initial.warrantyDays),
    cash: initial.payment.cash,
    card: initial.payment.card,
    joining: initial.joining.on,
    documents: initial.joining.documents.join("\n"),
  });
  const [areas, setAreas] = useState(initial.areas);
  const [open, setOpen] = useState<string | null>(null);
  const set = (patch: Partial<typeof v>) => setV((now) => ({ ...now, ...patch }));
  const area = areas.find((a) => a.id === open) ?? null;
  const change = (id: string, patch: Partial<HsSettings["areas"][number]>) => setAreas((all) => all.map((a) => (a.id === id ? { ...a, ...patch } : a)));
  const save = () =>
    run(() =>
      saveHsSettingsAction({
        currency: v.currency,
        timeZone: initial.timeZone,
        phone: v.phone,
        areas,
        offers: { minutes: v.minutes, most: v.most },
        commissionPercent: v.share,
        warrantyDays: v.warranty,
        payment: { cash: v.cash, card: v.card },
        joining: { on: v.joining, documents: v.documents.split("\n") },
      }),
    );
  const check = (on: boolean, label: string, onChange: (on: boolean) => void, off = false) => (
    <label className="rl-chip">
      <input type="checkbox" checked={on} disabled={off} onChange={(e) => onChange(e.target.checked)} className="sr-only" />
      {label}
    </label>
  );
  return (
    <div className="hs-two">
      <div className="flex min-w-0 flex-col gap-5">
        <Card title={t("homeServices.setMoney")}>
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField label={t("homeServices.setShare")} value={v.share} onChange={(share) => set({ share })} error={error("commissionPercent")} inputMode="decimal" dir="ltr" hint={t("homeServices.setShareHint")} />
            <SelectField label={t("homeServices.setCurrency")} value={v.currency} onChange={(currency) => set({ currency })} options={currencies.map((c) => ({ value: c, label: c }))} error={error("currency")} />
          </div>
          <div role="group" aria-label={t("homeServices.setPay")} className="flex flex-col gap-2">
            <span aria-hidden="true" className="text-sm font-semibold">
              {t("homeServices.setPay")}
            </span>
            <div className="flex flex-wrap gap-2">
              {check(v.cash, t("homeServices.pay_cash"), (cash) => set({ cash }))}
              {check(v.card, t("homeServices.pay_card"), (card) => set({ card }), !cards && !v.card)}
            </div>
            {cards ? null : (
              <span className="text-[13.5px] text-(--sp-muted)">
                {t("homeServices.noCardsYet")}{" "}
                <Link href="/dashboard/payments" className="font-semibold text-(--rl-ink)">
                  {t("homeServices.setUpCards")}
                </Link>
              </span>
            )}
            {error("payment") ? <span className="text-[13px] font-semibold text-danger">{t("homeServices.onePay")}</span> : null}
          </div>
        </Card>
        <Card title={t("homeServices.setRequests")}>
          <div className="grid gap-4 sm:grid-cols-3">
            <TextField label={t("homeServices.setMinutes")} value={v.minutes} onChange={(minutes) => set({ minutes })} error={error("offers.minutes")} inputMode="numeric" dir="ltr" />
            <TextField label={t("homeServices.setMost")} value={v.most} onChange={(most) => set({ most })} error={error("offers.most")} inputMode="numeric" dir="ltr" />
            <TextField label={t("homeServices.setWarranty")} value={v.warranty} onChange={(warranty) => set({ warranty })} error={error("warrantyDays")} inputMode="numeric" dir="ltr" />
          </div>
          <TextField label={t("homeServices.setPhone")} value={v.phone} onChange={(phone) => set({ phone })} error={error("phone")} type="tel" inputMode="tel" dir="ltr" hint={t("homeServices.setPhoneHint")} />
        </Card>
        <Card title={t("homeServices.setJoining")}>
          <div className="flex flex-wrap gap-2">{check(v.joining, t("homeServices.setJoiningOn"), (joining) => set({ joining }))}</div>
          {v.joining ? <TextField label={t("homeServices.setPapers")} value={v.documents} onChange={(documents) => set({ documents })} error={error("joining.documents")} rows={4} hint={t("homeServices.setPapersHint")} /> : null}
        </Card>
      </div>
      <div className="flex min-w-0 flex-col gap-5">
        <Card title={t("homeServices.setAreas")}>
          <p className="m-0 text-[14.5px] leading-relaxed text-(--sp-muted)">{t("homeServices.setAreasText")}</p>
          <div className="flex flex-wrap gap-2">
            {areas.map((a) => (
              <button key={a.id} type="button" className="rl-chip" aria-pressed={a.id === open} onClick={() => setOpen(a.id === open ? null : a.id)}>
                <bdi>{a.name.text || t("homeServices.newArea")}</bdi>
              </button>
            ))}
            <button
              type="button"
              className="rl-chip"
              onClick={() => {
                const id = `a${Date.now().toString(36)}`;
                setAreas((all) => [...all, { id, name: { text: "" }, ...start, radiusKm: 15 }]);
                setOpen(id);
              }}
            >
              + {t("homeServices.addArea")}
            </button>
          </div>
          {area ? (
            <div className="flex flex-col gap-4">
              <HsMap key={area.id} small tiles={tiles} rings={[{ lat: area.lat, lng: area.lng, km: Number(area.radiusKm) || 1 }]} choose={{ lat: area.lat, lng: area.lng, onChange: (at) => change(area.id, at) }} />
              <div className="grid gap-4 sm:grid-cols-2">
                <TextField label={t("homeServices.areaName")} value={area.name.text} onChange={(text) => change(area.id, { name: { ...area.name, text } })} error={error(`areas.${areas.indexOf(area)}.name.text`)} maxLength={60} dir="auto" />
                <TextField label={t("homeServices.radius")} value={String(area.radiusKm)} onChange={(km) => change(area.id, { radiusKm: km as unknown as number })} error={error(`areas.${areas.indexOf(area)}.radiusKm`)} inputMode="decimal" dir="ltr" />
              </div>
              <button
                type="button"
                className="rl-quiet rl-danger self-start"
                onClick={() => {
                  setAreas((all) => all.filter((a) => a.id !== area.id));
                  setOpen(null);
                }}
              >
                {t("homeServices.removeArea")}
              </button>
            </div>
          ) : null}
        </Card>
        {notice}
        <button type="button" className="rl-btn self-start" disabled={pending} onClick={save}>
          {pending ? t("homeServices.saving") : t("homeServices.save")}
        </button>
      </div>
    </div>
  );
}
