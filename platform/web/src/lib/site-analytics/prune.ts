import { addDays, dayOf } from "../analytics/days";
import type { DataStore } from "../data/store";
import { REPORT_ZONE } from "./period";
import { KEPT_MONTHS } from "./types";

/** A day's old visits are a few hundred; a spike's are taken over several nights. */
const AT_ONCE = 5_000;

/** 300 The daily job's part: yesterday's salt is the oldest kept, and visits go after KEPT_MONTHS. */
export async function pruneSiteVisits(store: Pick<DataStore, "deleteSiteSaltsBefore" | "deleteSiteVisitsBefore">, now: Date): Promise<number> {
  const today = dayOf(now, REPORT_ZONE);
  await store.deleteSiteSaltsBefore(addDays(today, -1));
  const oldest = new Date(`${today}T00:00:00Z`);
  oldest.setUTCMonth(oldest.getUTCMonth() - KEPT_MONTHS);
  return store.deleteSiteVisitsBefore(dayOf(oldest), AT_ONCE);
}
