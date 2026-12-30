import { unitSize } from "./pricing";
import type { RealtyModel, RealtyProject, RealtyUnit, RealtyWish } from "./types";

export interface Match {
  unit: RealtyUnit;
  project: RealtyProject | null;
  /** 0–100: how near it is to what the client asked for. */
  score: number;
  /** Over their budget, by up to a tenth. */
  over: boolean;
}

export const hasWish = (wish: RealtyWish) => wish.budgetMaxCents !== null || wish.budgetMinCents !== null || wish.bedrooms !== null || wish.areaMin !== null || !!wish.city || wish.projectIds.length > 0;

/**
 * 310 The free units nearest to what a client asked for. Never one of the
 * other purpose, one a tenth over the budget or more, or with fewer
 * bedrooms; of a project only its best few, so that one tower doesn't fill
 * the list.
 */
export function matchUnits(wish: RealtyWish, units: RealtyUnit[], projects: RealtyProject[], models: RealtyModel[], limit = 6, perProject = 3): Match[] {
  if (!hasWish(wish)) return [];
  const projectOf = new Map(projects.map((p) => [p.id, p]));
  const modelOf = new Map(models.map((m) => [m.id, m]));
  const city = wish.city?.trim().toLowerCase();
  const found: Match[] = [];
  for (const unit of units) {
    const project = unit.projectId === null ? null : (projectOf.get(unit.projectId) ?? null);
    if (unit.status !== "available" || !unit.active || (wish.purpose && unit.purpose !== wish.purpose) || project?.status === "archived") continue;
    const size = unitSize(unit, unit.modelId === null ? null : modelOf.get(unit.modelId));
    const price = unit.priceCents;
    if (wish.budgetMaxCents !== null && (price === null || price > wish.budgetMaxCents * 1.1)) continue;
    if (wish.bedrooms !== null && (size.bedrooms ?? 0) < wish.bedrooms) continue;
    const over = wish.budgetMaxCents !== null && price! > wish.budgetMaxCents;
    let score = 100;
    if (over) score -= 20;
    if (wish.budgetMinCents !== null && price !== null && price < wish.budgetMinCents) score -= 10;
    if (wish.bedrooms !== null) score -= Math.min(20, (size.bedrooms! - wish.bedrooms) * 8);
    if (wish.areaMin !== null && (size.area ?? 0) < wish.areaMin) score -= size.area ? Math.min(30, Math.round((1 - size.area / wish.areaMin) * 100)) : 30;
    if (city && !(unit.city ?? project?.city ?? "").toLowerCase().includes(city)) score -= 30;
    if (wish.projectIds.length > 0 && !(project && wish.projectIds.includes(project.id))) score -= 40;
    if (score >= 40) found.push({ unit, project, score, over });
  }
  found.sort((a, b) => b.score - a.score || (a.unit.priceCents ?? Infinity) - (b.unit.priceCents ?? Infinity) || a.unit.id - b.unit.id);
  const taken = new Map<number, number>();
  return found
    .filter(({ project }) => {
      if (!project) return true;
      const n = (taken.get(project.id) ?? 0) + 1;
      taken.set(project.id, n);
      return n <= perProject;
    })
    .slice(0, limit);
}
