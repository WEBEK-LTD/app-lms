"use server";

import { redirect } from "next/navigation";
import { agencyRunBy } from "@/lib/agencies/access";
import { chooseBusiness, getCurrentUser } from "@/lib/auth/session";
import { getStore } from "@/lib/data";

/**
 * 92 Back to the agency's own account and its panel, from the banner in a
 * client's dashboard. Apart from the panel's actions (agency.ts): the banner
 * is in the dashboard's layout, so this imports nothing heavy.
 */
export async function backToAgencyAction(): Promise<void> {
  const user = await getCurrentUser();
  if (!user) redirect("/sign-in");
  const run = await agencyRunBy(await getStore(), user);
  if (run) await chooseBusiness(run.business.client.id);
  redirect(run ? "/dashboard/agency" : "/dashboard");
}
