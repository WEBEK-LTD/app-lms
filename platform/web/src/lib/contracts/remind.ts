import type { DataStore } from "../data/store";
import { pushToOwner, type OwnerPushDeps } from "../owner/push";
import { asksToSign, contractDueAt, isWaiting } from "./in-app";

const DAY = 86_400_000;

/**
 * 315 The daily job: a push to the owner of an account whose contract waits
 * and whose week in Yallapp Business ends within two days, or ended today;
 * it opens the contract. The app itself reminds on Today all along.
 */
export async function remindContracts(deps: OwnerPushDeps & { store: DataStore }): Promise<number> {
  let told = 0;
  for (const c of await deps.store.listContracts({ statuses: ["sent", "opened", "new_version"], limit: 100_000 })) {
    const due = isWaiting(c) && c.clientId ? contractDueAt(c) : null;
    const left = due ? due.getTime() - deps.now.getTime() : null;
    if (left === null || left > 2 * DAY || left <= -DAY) continue;
    // 317.13 Nobody whose app never waits for it (an agency's client, a free or a test account).
    if (!(await asksToSign(deps.store, c.clientId!))) continue;
    // `billing` is the owner's alone, as signing is.
    await pushToOwner(deps, c.clientId!, "account_notices", (w) => ({ title: w.t("owner.push.contract"), body: w.t(left > 0 ? "owner.push.contractSoon" : "owner.push.contractLate") }), { open: "contract" }, "billing");
    told++;
  }
  return told;
}
