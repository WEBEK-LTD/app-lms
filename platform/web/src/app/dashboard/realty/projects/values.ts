import type { DashT } from "@/i18n/dashboard";
import { priceField } from "@/lib/realty/pricing";
import type { RealtyBuilding, RealtyModel, RealtyProject, RealtySettings, RealtyUnit } from "@/lib/realty/types";
import type { WizardValues } from "./wizard";

/** 310 A project as its wizard opens it: a new one with one building of ten storeys and two homes on each, or a draft where it was left. */
export function wizardValues(t: DashT, settings: RealtySettings, had?: { project: RealtyProject; buildings: RealtyBuilding[]; models: RealtyModel[]; units: RealtyUnit[] }): WizardValues {
  const p = had?.project;
  const models = had?.models ?? [];
  const n = (value: number | null | undefined) => value?.toString() ?? "";
  // What is on a storey: read from the first building's lowest one.
  const first = had?.buildings[0];
  const floors = had?.units.flatMap((u) => (u.floor === null ? [] : [u.floor])) ?? [];
  const lowest = floors.length ? Math.min(...floors) : 1;
  const row = first ? had!.units.filter((u) => u.buildingId === first.id && u.floor === lowest) : [];
  const slots = row.map((u) => {
    const at = models.findIndex((m) => m.id === u.modelId);
    return at < 0 ? null : at;
  });
  return {
    name: p?.name ?? "",
    city: p?.city ?? "",
    address: p?.address ?? "",
    lat: n(p?.lat),
    lng: n(p?.lng),
    handover: p?.handover ?? "",
    description: p?.description ?? "",
    features: p?.features.join("\n") ?? "",
    video: p?.video ?? "",
    photos: p?.photos ?? [],
    view: p?.view ?? "picture",
    picture: p?.picture ?? null,
    bands: p?.bands ?? null,
    buildings: had?.buildings.length ? had.buildings.map((b) => ({ name: b.name, floors: b.floors })) : [{ name: t("realty.buildingLetter", { letter: "A" }), floors: 10 }],
    firstFloor: lowest === 0 ? 0 : 1,
    slots: slots.length ? slots : models.length ? [0, 0] : [null, null],
    models: models.map((m) => ({ id: m.id, name: m.name, area: n(m.area), bedrooms: n(m.bedrooms), bathrooms: n(m.bathrooms), description: m.description ?? "", photos: m.photos, floorPlan: m.floorPlan, rooms: m.rooms ?? [] })),
    perMetre: priceField(p?.price?.perMetreCents, settings.currency),
    floorPercent: n(p?.price?.floorPercent) || "1",
    instalments: p ? p.plan !== null || p.price === null : true,
    downPercent: n(p?.plan?.downPercent) || "10",
    years: n(p?.plan?.years) || "7",
    every: p?.plan?.every ?? 3,
  };
}
