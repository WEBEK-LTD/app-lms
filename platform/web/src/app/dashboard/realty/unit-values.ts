import { priceField } from "@/lib/realty/pricing";
import type { RealtySettings, RealtyUnit } from "@/lib/realty/types";
import type { UnitValues } from "./unit-form";

/** 310 A unit as its form shows it. */
export function unitValues(unit: RealtyUnit | null, settings: RealtySettings): UnitValues {
  const n = (value: number | null | undefined) => value?.toString() ?? "";
  return {
    code: unit?.code ?? "",
    title: unit?.title ?? "",
    type: unit?.type ?? "",
    purpose: unit?.purpose ?? "sale",
    price: priceField(unit?.priceCents, settings.currency),
    area: n(unit?.area),
    bedrooms: n(unit?.bedrooms),
    bathrooms: n(unit?.bathrooms),
    floor: n(unit?.floor),
    city: unit?.city ?? "",
    address: unit?.address ?? "",
    lat: n(unit?.lat),
    lng: n(unit?.lng),
    description: unit?.description ?? "",
    features: unit?.features ?? [],
    photos: unit?.photos ?? [],
    rooms: unit?.rooms ?? [],
    video: unit?.video ?? "",
    note: unit?.note ?? "",
    active: unit?.active ?? true,
    held: unit?.status === "held",
  };
}
