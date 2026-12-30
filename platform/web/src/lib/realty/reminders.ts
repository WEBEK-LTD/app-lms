import type { App } from "../data/types";
import type { DataStore } from "../data/store";
import { addDays } from "../bookings/time";
import { tellClient } from "./notify";
import { realtyMoney } from "./pricing";
import { startingSettings } from "./settings";
import type { RealtyStore } from "./store";

/** How many days before an instalment is due its client is told. */
export const REMIND_DAYS = 3;

/** 310 The daily job: everyone whose instalment is due in three days, once. */
export async function remindRealtyPayments(deps: { store: DataStore; realty: RealtyStore; now: Date; tell?: typeof tellClient }): Promise<number> {
  const day = addDays(deps.now.toISOString().slice(0, 10), REMIND_DAYS);
  const apps = new Map<string, { app: App; settings: Awaited<ReturnType<RealtyStore["getSettings"]>> } | null>();
  let told = 0;
  for (const due of await deps.realty.instalmentsDueOn(day)) {
    if (due.userId === null) continue;
    if (!apps.has(due.appId)) {
      const app = await deps.store.getAppById(due.appId);
      apps.set(due.appId, app && !app.demo ? { app, settings: await deps.realty.getSettings(app.id) } : null);
    }
    const of = apps.get(due.appId);
    if (!of) continue;
    const { currency } = of.settings ?? startingSettings(of.app, "UTC");
    const what = [due.project, due.unit].filter(Boolean).join(" · ");
    // The day as the contract has it, whatever the clock.
    await (deps.tell ?? tellClient)(deps.store, of.app, { userId: due.userId }, "payment_due", { what: (lang) => `${realtyMoney(due.amountCents, currency, lang)} · ${what}`, at: new Date(`${day}T12:00:00Z`), timeZone: "UTC", contractId: due.contractId }, deps.now);
    told += 1;
  }
  return told;
}
