"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { saveHsProAction } from "@/app/actions/home-services";
import { useDashT } from "@/components/dashboard-i18n";
import { Shots, TextField, useHsAction, type Shot } from "../fields";
import { HsMap, type HsTiles } from "../map-view";
import { Card } from "../../realty/parts";

export interface ProValues {
  name: string;
  phone: string;
  services: number[];
  lat: number;
  lng: number;
  address: string;
  radiusKm: string;
  commissionPercent: string;
  bio: string;
  photo: Shot[];
  works: Shot[];
}

/** 331 A professional: who they are, what they do, where they work from on the map and how far they go, and their earlier work. */
export function ProForm({ id, initial, services, tiles, share }: { id: number | null; initial: ProValues; services: { id: number; name: string }[]; tiles: HsTiles; share: number }) {
  const t = useDashT();
  const router = useRouter();
  const [v, setV] = useState(initial);
  const { run, pending, error, notice } = useHsAction();
  const set = (patch: Partial<ProValues>) => setV((now) => ({ ...now, ...patch }));
  const km = Number(v.radiusKm.replace(",", ".")) || 1;
  const save = () =>
    run(
      () => saveHsProAction(id, { ...v, photo: v.photo[0]?.picture ?? null, works: v.works.map((w) => w.picture) }),
      (reply) => {
        if (id === null) router.push(`/dashboard/home-services/professionals/${reply.id}`);
      },
    );
  return (
    <div className="hs-two">
      <div className="flex min-w-0 flex-col gap-5">
        <Card>
          <div className="grid gap-5 sm:grid-cols-[120px_minmax(0,1fr)]">
            <Shots label={t("homeServices.photo")} shots={v.photo} onChange={(photo) => set({ photo })} />
            <div className="flex flex-col gap-4">
              <TextField label={t("homeServices.name")} value={v.name} onChange={(name) => set({ name })} error={error("name")} maxLength={120} />
              <TextField label={t("homeServices.phone")} value={v.phone} onChange={(phone) => set({ phone })} error={error("phone")} type="tel" inputMode="tel" dir="ltr" hint={t("homeServices.phoneHint")} placeholder="+201000000000" />
            </div>
          </div>
          <div role="group" aria-label={t("homeServices.does")} className="flex flex-col gap-2">
            <span aria-hidden="true" className="text-sm font-semibold">
              {t("homeServices.does")}
            </span>
            <div className="flex flex-wrap gap-2">
              {services.map((s) => (
                <button key={s.id} type="button" className="rl-chip" aria-pressed={v.services.includes(s.id)} onClick={() => set({ services: v.services.includes(s.id) ? v.services.filter((x) => x !== s.id) : [...v.services, s.id] })}>
                  {s.name}
                </button>
              ))}
            </div>
            {error("services") ? <span className="text-[13px] font-semibold text-danger">{t("homeServices.chooseService")}</span> : null}
          </div>
          <TextField label={t("homeServices.bio")} value={v.bio} onChange={(bio) => set({ bio })} error={error("bio")} rows={3} maxLength={600} />
          <Shots label={t("homeServices.works")} shots={v.works} onChange={(works) => set({ works })} max={12} />
        </Card>
      </div>
      <div className="flex min-w-0 flex-col gap-5">
        <Card title={t("homeServices.where")}>
          <p className="m-0 text-[14.5px] leading-relaxed text-(--sp-muted)">{t("homeServices.whereText")}</p>
          <HsMap small tiles={tiles} rings={[{ lat: v.lat, lng: v.lng, km }]} choose={{ lat: v.lat, lng: v.lng, url: v.photo[0]?.url, onChange: (at) => set({ ...at, address: "" }) }} />
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField label={t("homeServices.radius")} value={v.radiusKm} onChange={(radiusKm) => set({ radiusKm })} error={error("radiusKm")} inputMode="decimal" dir="ltr" />
            <TextField label={t("homeServices.theirShare")} value={v.commissionPercent} onChange={(commissionPercent) => set({ commissionPercent })} error={error("commissionPercent")} inputMode="decimal" dir="ltr" placeholder={String(share)} hint={t("homeServices.theirShareHint", { percent: share })} />
          </div>
          <TextField label={t("homeServices.address")} value={v.address} onChange={(address) => set({ address })} error={error("address")} maxLength={300} />
        </Card>
        {notice}
        <button type="button" className="rl-btn self-start" disabled={pending} onClick={save}>
          {pending ? t("homeServices.saving") : id === null ? t("homeServices.addPro") : t("homeServices.save")}
        </button>
      </div>
    </div>
  );
}
