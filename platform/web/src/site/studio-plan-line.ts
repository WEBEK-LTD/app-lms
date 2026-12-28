import { formatList } from "@/i18n/format";
import { formatMessage, messagesFor, type Lang } from "@/i18n";
import { hasFeature, type PlanFeature, type PlanInfo } from "@/lib/plans";

/** The kinds of app that only some Studio plans have, each with its tick in Admin › Plans. The live taxi map is told with rides. */
const KINDS_BY_PLAN = ["delivery", "food", "rides", "instructors", "school", "university", "travel", "car_showroom"] as const satisfies readonly PlanFeature[];

/**
 * 299.18 Which kinds of app a Studio plan is for, in one line under its name:
 * it stood only in the folded list, so nobody could tell that a school or a
 * delivery company needs the largest one. Read from the plan's own ticks, so
 * it stays true when the team changes them; `lower`: the plan before it on
 * the page, whose kinds aren't said again. The team's own line, when it wrote
 * one, is shown instead.
 */
export function studioPlanLine(lang: Lang, plan: PlanInfo, lower: PlanInfo | null): string {
  const m = messagesFor(lang).studio;
  const names: Record<(typeof KINDS_BY_PLAN)[number], string> = {
    delivery: m.forDelivery,
    food: m.forFood,
    rides: m.forRides,
    instructors: m.forInstructors,
    school: m.forSchool,
    university: m.forUniversity,
    travel: m.forTravel,
    car_showroom: m.forCarShowroom,
  };
  const has = KINDS_BY_PLAN.filter((kind) => hasFeature(plan, kind));
  if (has.length === 0) return hasFeature(plan, "market") ? m.forEveryday : m.forEverydayNoVendors;
  const added = has.filter((kind) => !lower || !hasFeature(lower, kind));
  const list = formatList(lang, (added.length ? added : has).map((kind) => names[kind]));
  return formatMessage(lang, has.length === KINDS_BY_PLAN.length ? m.forEvery : lower && added.length ? m.forAdds : m.forThese, { list });
}
