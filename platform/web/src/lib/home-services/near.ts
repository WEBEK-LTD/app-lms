import { exactKm, minutesFor, ROAD_FACTOR, type Point } from "../rides/fares";
import type { HsPro } from "./types";

/**
 * 331 How far a professional is from where they are wanted: by road when the
 * app's map says so (its routing server), else the straight line taken a
 * third longer. The nearest come first.
 */
export interface Near {
  pro: HsPro;
  km: number;
  minutes: number;
  /** As the map's roads say, not estimated. */
  byRoad: boolean;
}

export type Roads = (to: Point, from: Point[]) => Promise<({ distanceKm: number; minutes: number } | null)[] | null>;

/** In town, with its lights and turns. */
const TOWN_KMH = 25;
/** As many as are asked of the routing server at once. */
export const ROADS_MAX = 20;

const rough = (pro: HsPro, to: Point): Near => {
  const km = exactKm(pro, to) * ROAD_FACTOR;
  return { pro, km, minutes: minutesFor(km, TOWN_KMH), byRoad: false };
};

/** Whether a place is one a professional goes to. */
export const reaches = (pro: Pick<HsPro, "lat" | "lng" | "radiusKm">, to: Point) => exactKm(pro, to) <= pro.radiusKm;

/** Who can take work now: checked by the company, and on. */
export const working = (pro: HsPro) => pro.status === "active" && pro.online;

/** The ones who go there, nearest first; the first of them by road when the map can. */
export async function nearest(pros: readonly HsPro[], to: Point, roads?: Roads, most = 50): Promise<Near[]> {
  const all = pros
    .filter((p) => reaches(p, to))
    .map((p) => rough(p, to))
    .sort((a, b) => a.km - b.km || a.pro.id - b.pro.id)
    .slice(0, most);
  const first = all.slice(0, ROADS_MAX);
  const known = roads && first.length > 0 ? await roads(to, first.map((n) => ({ lat: n.pro.lat, lng: n.pro.lng }))) : null;
  if (!known) return all;
  const exact = first.map((n, i) => (known[i] ? { ...n, km: known[i].distanceKm, minutes: known[i].minutes, byRoad: true } : n)).sort((a, b) => a.km - b.km || a.pro.id - b.pro.id);
  return [...exact, ...all.slice(ROADS_MAX)];
}

/** Of a list by distance, the nearest who does each service. */
export function nearestPerService(near: readonly Near[], services: readonly number[]): Map<number, Near> {
  const out = new Map<number, Near>();
  for (const id of services) {
    const first = near.find((n) => n.pro.services.includes(id));
    if (first) out.set(id, first);
  }
  return out;
}

/** Shown to everyone: the street, never the door, of someone who works from home. */
export const aroundPro = (pro: Pick<HsPro, "lat" | "lng">): Point => ({ lat: Math.round(pro.lat * 500) / 500, lng: Math.round(pro.lng * 500) / 500 });

/** A live position is shown for this long. */
export const LIVE_MINUTES = 3;
export function liveOf(pro: HsPro, now: Date): Point | null {
  return pro.liveAt && pro.liveLat !== null && pro.liveLng !== null && now.getTime() - pro.liveAt.getTime() <= LIVE_MINUTES * 60_000 ? { lat: pro.liveLat, lng: pro.liveLng } : null;
}
