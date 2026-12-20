"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { agencyRunBy } from "@/lib/agencies/access";
import { readAgencyDomain, readAgencySubdomain } from "@/lib/agencies/address";
import { whiteLabelOn } from "@/lib/agencies/brand";
import { loadAgencyTiers } from "@/lib/agencies/tiers";
import { getCurrentUser } from "@/lib/auth/session";
import { getStore } from "@/lib/data";
import { agencyAddressDomain } from "@/lib/env";
import { hitRateLimit, RATE_LIMITS } from "@/lib/rate-limit";
import { recordTeamActivity } from "@/lib/team/activity";

const PAGE = "/agency/address";

function back(query: Record<string, string>): never {
  redirect(`${PAGE}?${new URLSearchParams(query).toString()}`);
}

/**
 * 92.9 The agency's addresses for its clients: its ready address of ours
 * (a name under the agencies' domain) and its own domain, which waits for
 * our team to set it up on the proxy. Both need white label on.
 */
export async function saveAgencyAddressAction(formData: FormData): Promise<void> {
  const user = await getCurrentUser();
  if (!user) redirect("/sign-in");
  const store = await getStore();
  const run = await agencyRunBy(store, user);
  if (!run) redirect("/dashboard");
  const { agency } = run;
  if (agency.status !== "active") back({ error: "paused" });
  if (!whiteLabelOn(agency, await loadAgencyTiers(store))) back({ error: "off" });
  const now = new Date();
  if (!(await hitRateLimit(store, RATE_LIMITS.agencySettings, agency.clientId, now)).allowed) back({ error: "busy" });
  const base = agencyAddressDomain();
  const intent = String(formData.get("intent") ?? "");
  const value = String(formData.get(intent === "subdomain" ? "subdomain" : "domain") ?? "").slice(0, 300);

  let patch: { domain?: string | null; subdomain?: string | null };
  let summary: string;
  if (intent === "subdomain") {
    if (!base) back({ error: "noBase" });
    const read = readAgencySubdomain(value);
    if (!read.ok) back({ error: "subdomain", value });
    const { subdomain } = read as Extract<typeof read, { ok: true }>;
    patch = { subdomain };
    summary = `Chose the ready address ${subdomain}.${base}`;
  } else if (intent === "domain") {
    const read = readAgencyDomain(value, base);
    if (!read.ok) back({ error: read.error, value });
    const { domain } = read as Extract<typeof read, { ok: true }>;
    patch = { domain };
    summary = `Asked for the domain ${domain}`;
  } else if (intent === "removeDomain") {
    patch = { domain: null };
    summary = `Removed the domain ${agency.domain ?? ""}`.trim();
  } else {
    back({});
  }
  if (!(await store.setAgencyAddress(agency.id, patch!, now))) back({ error: "taken", value });
  await recordTeamActivity(store, { clientId: run.business.client.id, appId: null, actor: user, action: "agency.address_saved", target: { type: "agency", id: agency.id }, summary: summary! }, now);
  revalidatePath("/agency", "layout");
  back({ saved: intent });
}
