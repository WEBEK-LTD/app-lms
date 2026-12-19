import { redirect } from "next/navigation";
import { agencyRunBy } from "@/lib/agencies/service";
import { agencyDiscountBp, loadAgencyTiers, percentOf, tierOf } from "@/lib/agencies/tiers";
import { requireClient, type ClientContext } from "@/lib/auth/session";
import { getStore } from "@/lib/data";
import type { Agency } from "@/lib/data/types";

/**
 * 92 The agency's panel is for the people who run an agency (its account's
 * owner and managers), from whichever account they are in, and for our team
 * working in the agency's own account. Anyone else goes to the dashboard.
 */
export async function loadAgencyPage(): Promise<{ context: ClientContext; agency: Agency; tierName: string; discount: string; mayAct: boolean }> {
  const context = await requireClient();
  const store = await getStore();
  const agency = context.staff ? await store.getAgencyByClient(context.client.id) : (await agencyRunBy(store, context.member ?? context.user))?.agency;
  if (!agency || agency.status === "ended") redirect("/dashboard");
  const tiers = await loadAgencyTiers(store);
  return {
    context,
    agency,
    tierName: tierOf(agency, tiers).name,
    discount: percentOf(agencyDiscountBp(agency, tiers)),
    // Our team looks from the agency's account; opening and adding are the agency's own, while it's active.
    mayAct: !context.staff && agency.status === "active",
  };
}
