import { refreshVisitedDays } from "../analytics/aggregate";
import { dayOf } from "../analytics/days";
import type { DataStore } from "../data/store";

export interface NotificationNumbers {
  /** The phones each notification's push reached, by its ID. */
  pushed: Map<string, number>;
  /** The phones that opened it. */
  opens: Map<string, number>;
  /** The automatic ones of the last 30 days by kind: `sent:<kind>` people, `type:<kind>` opens. */
  auto: Map<string, number>;
}

/** What the app's notifications did (Dashboard › App notifications and Yallapp Business): the last 90 days, from Analytics' daily totals. */
export async function notificationNumbers(store: DataStore, appId: string, now: Date, zone: string, anySent: boolean): Promise<NotificationNumbers> {
  const auto = new Map<string, number>();
  const pushed = new Map<string, number>();
  const opens = new Map<string, number>();
  const add = (map: Map<string, number>, key: string, value: number) => map.set(key, (map.get(key) ?? 0) + value);
  const day = (ago: number) => dayOf(new Date(now.getTime() - ago * 86_400_000), zone);
  const wentOut = await store.listAnalyticsDaily(appId, day(90), day(0), ["push_sent", "auto_sent"]);
  for (const row of wentOut) {
    if (row.metric === "push_sent") add(pushed, row.key, row.value);
    else if (row.day >= day(30)) add(auto, `sent:${row.key}`, row.value);
  }
  if (anySent || wentOut.length) {
    // 92.15 The opens are counted from the app's visits: up to now, not up to last night's count.
    await refreshVisitedDays(store, appId, now, zone);
    for (const row of await store.listAnalyticsDaily(appId, day(90), day(0), ["push_open"])) {
      if (row.key.startsWith("id:")) add(opens, row.key.slice(3), row.value);
      else if (row.day >= day(30)) add(auto, row.key, row.value);
    }
  }
  return { pushed, opens, auto };
}
