import { unitPrice } from "./pricing";
import { REALTY_LIMITS, type RealtyModel, type RealtyPurpose, type RealtyUnitData, type RealtyUnitInput } from "./types";

export type NewBuilding = { name: string; floors: number; position: number };
export type NewUnit = Omit<RealtyUnitInput, "appId" | "projectId" | "buildingId"> & { building: number | null };

export const EMPTY_UNIT: RealtyUnitData = {
  area: null,
  bedrooms: null,
  bathrooms: null,
  title: null,
  type: null,
  city: null,
  address: null,
  lat: null,
  lng: null,
  description: null,
  features: [],
  photos: [],
  rooms: [],
  video: null,
  note: null,
};

export interface UnitPlan {
  buildings: { name: string; floors: number }[];
  /** What is on each storey, in order: a model, or null for a unit without one. */
  slots: (Pick<RealtyModel, "id" | "area"> | null)[];
  /** The lowest storey: 1, or 0 with homes on the ground. */
  firstFloor: 0 | 1;
  perMetreCents: number;
  floorPercent: number;
  purpose: RealtyPurpose;
}

/** What goes before a unit's number when the project has several buildings: the name's last word ("Building A" → "A"), or its place when two share it. */
export function buildingMarks(names: string[]): string[] {
  const short = names.map((name) => name.trim().split(/\s+/).pop()?.slice(0, 12) ?? "");
  const unique = short.every(Boolean) && new Set(short.map((s) => s.toLowerCase())).size === short.length;
  return unique ? short : names.map((_, i) => String(i + 1));
}

/** Every unit of a project from its buildings, what is on a storey and the metre's price. Null when it is more than a project may have. */
export function planUnits(plan: UnitPlan): { buildings: NewBuilding[]; units: NewUnit[] } | null {
  const total = plan.buildings.reduce((n, b) => n + b.floors, 0) * plan.slots.length;
  if (total > REALTY_LIMITS.units) return null;
  const marks = buildingMarks(plan.buildings.map((b) => b.name));
  const units: NewUnit[] = [];
  plan.buildings.forEach((building, at) => {
    for (let i = 0; i < building.floors; i += 1) {
      const floor = plan.firstFloor + i;
      plan.slots.forEach((model, slot) => {
        const number = `${floor}${String(slot + 1).padStart(2, "0")}`;
        units.push({
          ...EMPTY_UNIT,
          building: at,
          modelId: model?.id ?? null,
          code: plan.buildings.length > 1 ? `${marks[at]}-${number}` : number,
          floor,
          purpose: plan.purpose,
          status: "available",
          priceCents: model && plan.perMetreCents > 0 ? unitPrice(model.area, plan.perMetreCents, plan.floorPercent, floor) : null,
          leadId: null,
          active: true,
          position: slot,
          sample: false,
        });
      });
    }
  });
  return { buildings: plan.buildings.map((b, position) => ({ ...b, position })), units };
}
