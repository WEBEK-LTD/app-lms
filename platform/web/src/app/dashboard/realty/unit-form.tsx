"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { deleteRealtyUnitAction, saveRealtyUnitAction } from "@/app/actions/realty";
import { useDashT } from "@/components/dashboard-i18n";
import type { RealtyUnitStatus } from "@/lib/realty/types";
import { Choice, Photos, Rooms, SureButton, TextField, useRealtyAction } from "./fields";

export interface UnitValues {
  code: string;
  title: string;
  type: string;
  purpose: "sale" | "rent";
  price: string;
  area: string;
  bedrooms: string;
  bathrooms: string;
  floor: string;
  city: string;
  address: string;
  lat: string;
  lng: string;
  description: string;
  features: string[];
  photos: string[];
  rooms: { name: string; picture: string }[];
  video: string;
  note: string;
  active: boolean;
  held: boolean;
}

/** 310 A project's unit, or a property by itself (`projectId` null), which also has a title and a place. */
export function UnitForm({ id, projectId, initial, status, currency, areaUnit, modelArea, back }: { id: number | null; projectId: number | null; initial: UnitValues; status: RealtyUnitStatus; currency: string; areaUnit: string; modelArea?: string | null; back: string }) {
  const t = useDashT();
  const router = useRouter();
  const { run, pending, error, notice } = useRealtyAction();
  const [form, setForm] = useState(initial);
  const [features, setFeatures] = useState(initial.features.join("\n"));
  const set =
    <K extends keyof UnitValues>(key: K) =>
    (value: UnitValues[K]) =>
      setForm((f) => ({ ...f, [key]: value }));
  const alone = projectId === null;
  const taken = status === "reserved" || status === "sold";
  return (
    <form
      noValidate
      className="flex flex-col gap-6"
      onSubmit={(e) => {
        e.preventDefault();
        run(
          () => saveRealtyUnitAction({ id, projectId }, { ...form, features: features.split("\n") }),
          () => router.push(back),
        );
      }}
    >
      {notice}
      {alone ? <TextField label={t("realty.propertyTitle")} value={form.title} onChange={set("title")} error={error("title")} maxLength={120} placeholder={t("realty.propertyTitleExample")} /> : null}
      <div className="grid gap-4 sm:grid-cols-3">
        <TextField label={t(alone ? "realty.reference" : "realty.unitCode")} value={form.code} onChange={set("code")} error={error("code")} maxLength={40} />
        <TextField label={t("realty.price", { currency })} value={form.price} onChange={set("price")} error={error("price")} inputMode="decimal" hint={t("realty.priceHint")} />
        <TextField label={t("realty.floor")} value={form.floor} onChange={set("floor")} error={error("floor")} inputMode="numeric" />
        <TextField label={t(areaUnit === "ft2" ? "realty.areaFt2" : "realty.areaM2")} value={form.area} onChange={set("area")} error={error("area")} inputMode="decimal" placeholder={modelArea ?? undefined} />
        <TextField label={t("realty.bedrooms")} value={form.bedrooms} onChange={set("bedrooms")} error={error("bedrooms")} inputMode="numeric" />
        <TextField label={t("realty.bathrooms")} value={form.bathrooms} onChange={set("bathrooms")} error={error("bathrooms")} inputMode="numeric" />
      </div>
      {modelArea ? <p className="m-0 -mt-3 text-[13.5px] text-(--sp-muted)">{t("realty.fromModel")}</p> : null}
      <Choice label={t("realty.purpose")} value={form.purpose} onChange={set("purpose")} options={(["sale", "rent"] as const).map((p) => ({ value: p, label: t(`realty.purpose_${p}`) }))} />
      {alone ? (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <TextField label={t("realty.type")} value={form.type} onChange={set("type")} error={error("type")} maxLength={40} list={t("realty.types").split("/")} />
            <TextField label={t("realty.city")} value={form.city} onChange={set("city")} error={error("city")} maxLength={80} />
            <TextField label={t("realty.address")} value={form.address} onChange={set("address")} error={error("address")} maxLength={200} />
          </div>
          <TextField label={t("realty.features")} value={features} onChange={setFeatures} rows={4} error={error("features")} hint={t("realty.featuresHint")} />
        </>
      ) : null}
      <TextField label={t("realty.description")} value={form.description} onChange={set("description")} rows={4} error={error("description")} maxLength={4000} />
      <Photos label={t("realty.photos")} ids={form.photos} onChange={set("photos")} />
      <Rooms rooms={form.rooms} onChange={set("rooms")} />
      <TextField label={t("realty.video")} value={form.video} onChange={set("video")} error={error("video")} dir="ltr" inputMode="url" placeholder="https://" />
      <TextField label={t("realty.officeNote")} value={form.note} onChange={set("note")} rows={2} error={error("note")} maxLength={1000} hint={t("realty.officeNoteHint")} />
      <div className="flex flex-wrap gap-2">
        <button type="button" className="rl-chip" aria-pressed={form.active} onClick={() => set("active")(!form.active)}>
          {t("realty.inApp")}
        </button>
        {taken ? null : (
          <button type="button" className="rl-chip" aria-pressed={form.held} onClick={() => set("held")(!form.held)}>
            {t("realty.holdUnit")}
          </button>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <button type="submit" className="rl-btn" disabled={pending}>
          {pending ? t("realty.saving") : t("realty.save")}
        </button>
        {id !== null && !taken ? (
          <span className="ms-auto">
            <SureButton ask={t("realty.deleteUnitSure", { code: initial.code })} disabled={pending} onSure={() => run(() => deleteRealtyUnitAction(id), () => router.push(back))}>
              {t(alone ? "realty.deleteProperty" : "realty.deleteUnit")}
            </SureButton>
          </span>
        ) : null}
      </div>
    </form>
  );
}
