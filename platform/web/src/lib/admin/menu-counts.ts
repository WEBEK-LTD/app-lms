import { cache } from "react";
import { getStore } from "../data";
import type { DataStore } from "../data/store";
import { openPublishingCount } from "../publishing/steps";
import { payoutsToDo } from "../studio-market/money";
import { payoutNow } from "../studio-market/payout-clock";

export interface AdminWaiting {
  /** 19 "Publish it for me" requests not live on both stores yet. */
  publishing: number;
  /** 66 Requests to delete an account that wait for us. */
  deletions: number;
  /** 125 Calls clients asked for with their account manager, not answered yet. */
  calls: number;
  /** 73 Apps their owners deleted, still restorable. */
  deletedApps: number;
  /** 78.3 Open alerts of the platform's watch. */
  alerts: number;
  /** 106 Studio Market templates waiting for their first review. */
  marketReviews: number;
  /** 106.11 Designers' payouts to prepare or send this month. */
  payouts: number;
  /** 106.11 Designers' payout checks to review. */
  payoutChecks: number;
  /** 106.14 Designers' photos and lines waiting for the team's first look. */
  designerProfiles: number;
  /** 133 Add-on services the team hasn't finished. */
  addonTasks: number;
  /** 252 Contracts sent and not signed yet (a new version included). */
  unsignedContracts: number;
  /** 316 Clients asking for their upload key or iPhone file. */
  fileRequests: number;
}

/**
 * What waits for the team, for the admin's menu and its Overview. Asked once a request (React's
 * cache): the layout and the Overview share the answer. The queries go out together; the function's
 * one database connection still answers them in turn.
 */
export const adminWaiting = cache(async (): Promise<AdminWaiting> => waitingIn(await getStore()));

/** The same counts from a given store (301: Yallapp Business asks for them too). */
export async function waitingIn(store: DataStore): Promise<AdminWaiting> {
  const [publishing, deletions, calls, appDeletions, alerts, marketInReview, payouts, checks, designers, addons, contracts, fileRequests] = await Promise.all([
    store.listManagedPublishingRequests(),
    store.listAccountDeletionRequests(["pending"], 200),
    store.listAccountManagerCalls({ statuses: ["requested"], fromDate: new Date().toISOString().slice(0, 10), limit: 200 }),
    store.listAppDeletions({ statuses: ["waiting"], limit: 200 }),
    store.countOpenTeamAlerts(),
    store.listMarketTemplates({ statuses: ["in_review"] }),
    payoutsToDo(store, payoutNow()),
    store.listDesignerPayoutDetails(["submitted"]),
    store.listTemplateDesigners(),
    store.listAppAddons({ taskStatus: ["new", "in_progress"], limit: 200 }),
    store.listContracts({ statuses: ["sent", "opened", "new_version"], limit: 500 }),
    store.countFileRequests("pending"),
  ]);
  return {
    publishing: openPublishingCount(publishing),
    deletions: deletions.length,
    calls: calls.length,
    deletedApps: appDeletions.length,
    alerts,
    marketReviews: marketInReview.length,
    payouts,
    payoutChecks: checks.length,
    designerProfiles: designers.filter((d) => d.profileReview === "pending").length,
    addonTasks: addons.length,
    unsignedContracts: contracts.length,
    fileRequests,
  };
}
