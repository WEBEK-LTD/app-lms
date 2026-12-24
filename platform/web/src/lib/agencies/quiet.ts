import { audienceRecipients, type AnnouncementRecipient } from "../announcements";
import { changeLinks } from "../content/markdown";
import type { DataStore } from "../data/store";
import type { Agency, AgencyTier, Announcement, Client } from "../data/types";
import { appUrl } from "../env";
import { clientBrandOf, whiteLabelOn } from "./brand";
import { linkForClient } from "./support";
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
  return agency.noContact || whiteLabelled(agency, tiers);
}

const whiteLabelled = (agency: Agency, tiers: readonly AgencyTier[]): boolean => whiteLabelOn(agency, tiers) && clientBrandOf(agency) !== null;

/** The ids of those agencies. */
export async function quietAgencyIds(store: DataStore): Promise<ReadonlySet<string>> {
  const agencies = await store.listAgencies();
  if (!agencies.length) return new Set();
  const tiers = await loadAgencyTiers(store);
  return new Set(agencies.filter((a) => quiet(a, tiers)).map((a) => a.id));
}

/** 92.14 An announcement without its links to our website or to us (their words stay); the same one when it has none. */
function withoutOurLinks(a: Announcement): Announcement {
  const ours = appUrl();
  const words = <T extends string | null>(text: T) => (text === null ? text : changeLinks(text, (href) => linkForClient(href, ours)));
  const linkUrl = a.linkUrl && linkForClient(a.linkUrl, ours);
  const out = { ...a, linkUrl, linkLabel: linkUrl ? a.linkLabel : null, body: words(a.body) as string, bodyAr: words(a.bodyAr), bodyTr: words(a.bodyTr) };
  return out.linkUrl === a.linkUrl && out.body === a.body && out.bodyAr === a.bodyAr && out.bodyTr === a.bodyTr ? a : out;
}

/**
 * The announcements this client may see: the ones that market Yallapp left
 * out for a client of such an agency, and 92.14 under white label our service
 * news without its links to our own website.
 */
export async function announcementsReaching(store: DataStore, client: Pick<Client, "agencyId">, all: Announcement[]): Promise<Announcement[]> {
  if (!client.agencyId || !all.some((a) => markets(a) || withoutOurLinks(a) !== a)) return all;
  const agency = await store.getAgency(client.agencyId);
  if (!agency) return all;
  const tiers = await loadAgencyTiers(store);
  if (!quiet(agency, tiers)) return all;
  const news = all.filter((a) => !markets(a));
  return whiteLabelled(agency, tiers) ? news.map(withoutOurLinks) : news;
}

/** The clients an announcement goes to, by email and on their phones, now. */
export async function announcementRecipients(store: DataStore, announcement: Pick<Announcement, "audience" | "kind">, now: Date): Promise<AnnouncementRecipient[]> {
  const recipients = await audienceRecipients(store, announcement.audience, now);
  if (!markets(announcement)) return recipients;
  const left = await quietAgencyIds(store);
  return left.size ? recipients.filter((r) => !r.agencyId || !left.has(r.agencyId)) : recipients;
}
