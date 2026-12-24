import { audienceRecipients, type AnnouncementRecipient } from "../announcements";
import type { DataStore } from "../data/store";
import type { Agency, AgencyTier, Announcement, Client } from "../data/types";
import { clientBrandOf, whiteLabelOn } from "./brand";
import { loadAgencyTiers } from "./tiers";

/** The kinds that market Yallapp; an update or maintenance is service news. */
const markets = (a: Pick<Announcement, "kind">) => a.kind === "offer" || a.kind === "announcement";

/**
 * 92.13 Agencies whose clients get nothing that markets Yallapp: no email
 * campaign (their staff neither), and no Offer or Announcement, in their
 * dashboard, by email or on their phone. The team turned "Don't contact its
 * clients" on for the agency, or its clients see its own brand and never
 * Yallapp's (white label). Service news (an update, maintenance) still
 * reaches them.
 */
function quiet(agency: Agency, tiers: readonly AgencyTier[]): boolean {
  if (agency.status === "ended") return false;
  return agency.noContact || (whiteLabelOn(agency, tiers) && clientBrandOf(agency) !== null);
}

/** The ids of those agencies. */
export async function quietAgencyIds(store: DataStore): Promise<ReadonlySet<string>> {
  const agencies = await store.listAgencies();
  if (!agencies.length) return new Set();
  const tiers = await loadAgencyTiers(store);
  return new Set(agencies.filter((a) => quiet(a, tiers)).map((a) => a.id));
}

/** The announcements this client may see: the ones that market Yallapp left out for a client of such an agency. */
export async function announcementsReaching(store: DataStore, client: Pick<Client, "agencyId">, all: Announcement[]): Promise<Announcement[]> {
  if (!client.agencyId || !all.some(markets)) return all;
  const agency = await store.getAgency(client.agencyId);
  if (!agency || !quiet(agency, await loadAgencyTiers(store))) return all;
  return all.filter((a) => !markets(a));
}

/** The clients an announcement goes to, by email and on their phones, now. */
export async function announcementRecipients(store: DataStore, announcement: Pick<Announcement, "audience" | "kind">, now: Date): Promise<AnnouncementRecipient[]> {
  const recipients = await audienceRecipients(store, announcement.audience, now);
  if (!markets(announcement)) return recipients;
  const left = await quietAgencyIds(store);
  return left.size ? recipients.filter((r) => !r.agencyId || !left.has(r.agencyId)) : recipients;
}
