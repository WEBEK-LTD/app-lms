import { createHash } from "node:crypto";
import { z } from "zod";
import { dayOf } from "../analytics/days";
import { newId } from "../crypto/tokens";
import type { DataStore } from "../data/store";
import { arrivalOf, deviceOf, isBot, languageOf, type Arrival } from "./classify";
import { CLICK_NAMES } from "./clicks";
import { areaOf, isPagePath, pageName, splitLang } from "./paths";
import { hourOf, REPORT_ZONE } from "./period";
import { MAX_HITS, VISIT_GAP_MS, type SiteHit, type SiteVisit } from "./types";
import { countryOfZone } from "./zones";

/**
 * 300 One message of a page to POST /api/visit, checked and written down.
 * The browser says which page, for how long and where it came from; the
 * server says when, from where in the world and on what device. Nothing here
 * keeps an IP address, a full referrer or anything the visitor typed.
 */

const uuid = z.string().regex(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/);
const word = z.string().max(300).nullish();
const measure = z.number().finite().min(0).max(120_000).nullish();

const viewSchema = z.object({
  t: z.literal("view"),
  id: uuid,
  path: z.string().max(600),
  /** The page's own address says it doesn't exist. */
  missing: z.boolean().nullish(),
  /** Only with the first page of a tab: where it was opened from. */
  ref: z.string().max(2000).nullish(),
  utm: z.object({ source: word, medium: word, campaign: word, content: word, term: word }).nullish(),
  click: z.enum(["google", "meta", "tiktok", "bing"]).nullish(),
  from: word,
});
const endSchema = z.object({ t: z.literal("end"), id: uuid, seconds: z.number().finite().min(0).max(86_400), scroll: z.number().finite().min(0).max(100), lcp: measure, inp: measure, cls: z.number().finite().min(0).max(100).nullish(), ttfb: measure });
const clickSchema = z.object({ t: z.literal("click"), id: uuid, path: z.string().max(600), name: z.enum(Object.keys(CLICK_NAMES) as [string, ...string[]]), target: z.string().max(200).nullish() });

export const beaconSchema = z.object({
  events: z.array(z.discriminatedUnion("t", [viewSchema, endSchema, clickSchema])).min(1).max(20),
  /** The browser's time zone, the window's width and whether the screen takes fingers. */
  zone: z.string().max(64).nullish(),
  width: z.number().int().min(0).max(20_000).nullish(),
  touch: z.boolean().nullish(),
});
export type SiteBeacon = z.infer<typeof beaconSchema>;

export interface VisitorFacts {
  ip: string;
  /** `ip` is our proxy's own, the same for everyone (lib/http.ts `namesTheVisitor`): the browser's languages then help tell people apart. */
  sharedIp?: boolean;
  userAgent: string;
  acceptLanguage: string | null;
  country: string | null;
  region: string | null;
  city: string | null;
  community: boolean;
  /** An agency's own address: its clients' dashboard counts, its sign-in page isn't our website. */
  agency: boolean;
  signedIn: boolean;
}

/** Yallapp's own addresses: coming from one of them isn't coming from another website. */
export const OWN_HOSTS = /(^|\.)(?:yallapp\.com\.tr|yallapp\.netlify\.app|localhost)$|^127\.0\.0\.1$/;

/** One view counts at most this long: a page forgotten open isn't being read. */
const MAX_SECONDS = 3600;

/** Printable words of a link, short. */
function clean(value: string | null | undefined, max: number): string | null {
  const text = value?.replace(/[\u0000-\u001f\u007f<>]/g, "").trim().slice(0, max);
  return text || null;
}

const STEPS = [360, 390, 430, 768, 1024, 1440, 1920];
export function screenOf(width: number | null | undefined): string | null {
  if (!width) return null;
  const i = STEPS.findIndex((s) => width < s);
  if (i === 0) return "Under 360 px";
  if (i === -1) return "1920 px and up";
  return `${STEPS[i - 1]}–${STEPS[i]! - 1} px`;
}

// The day's salt, read once by each server.
let salt: { day: string; value: string } | null = null;

/** The visitor of a day: the same person has another one tomorrow, and once the day's salt is deleted nobody can work it out. */
export async function visitorOf(store: Pick<DataStore, "siteDaySalt">, facts: Pick<VisitorFacts, "ip" | "sharedIp" | "userAgent" | "acceptLanguage">, now: Date): Promise<string> {
  const day = dayOf(now, REPORT_ZONE);
  if (salt?.day !== day) salt = { day, value: await store.siteDaySalt(day, `${newId()}${newId()}`.replaceAll("-", "")) };
  return createHash("sha256").update(`${salt.value}|${facts.ip}|${facts.userAgent}${facts.sharedIp ? `|${facts.acceptLanguage ?? ""}` : ""}`).digest("base64url").slice(0, 22);
}

/** Tests start each with a store of its own. */
export function forgetSalt(): void {
  salt = null;
}

export type Recorded = "counted" | "bot" | "ignored";

export async function recordBeacon(store: DataStore, beacon: SiteBeacon, facts: VisitorFacts, now: Date): Promise<Recorded> {
  if (isBot(facts.userAgent)) return "bot";
  // What was left first: the page it leaves came before the one it opens.
  for (const e of beacon.events) {
    if (e.t !== "end") continue;
    const ms = (n: number | null | undefined) => (typeof n === "number" ? Math.round(n) : null);
    await store.endSiteHit(e.id, { seconds: Math.min(MAX_SECONDS, Math.round(e.seconds)), scroll: Math.round(e.scroll), lcp: ms(e.lcp), inp: ms(e.inp), cls: typeof e.cls === "number" ? Math.round(e.cls * 1000) : null, ttfb: ms(e.ttfb) }, now);
  }
  const seen = beacon.events.flatMap((e) => {
    if (e.t === "end" || !isPagePath(e.path)) return [];
    const area = areaOf(e.path, facts.community);
    if (!area || (facts.agency && area !== "dashboard")) return [];
    const { lang, path } = splitLang(e.path);
    return [{ event: e, area, lang, path: pageName(path, area) }];
  });
  if (seen.length === 0) return beacon.events.some((e) => e.t === "end") ? "counted" : "ignored";
  const visitor = await visitorOf(store, facts, now);
  const day = dayOf(now, REPORT_ZONE);
  const hour = hourOf(now);
  for (const area of new Set(seen.map((s) => s.area))) {
    const here = seen.filter((s) => s.area === area);
    let visit = await store.findSiteVisit(visitor, area, new Date(now.getTime() - VISIT_GAP_MS));
    if (visit && visit.views + visit.clicks >= MAX_HITS) continue;
    if (!visit) {
      const first = here.find((s) => s.event.t === "view");
      // A click alone: its page was seen in a visit that is over.
      const opened = first?.event.t === "view" ? first.event : null;
      visit = newVisit({ visitor, area, day, hour, now, facts, beacon, opened, path: (first ?? here[0]!).path });
      await store.createSiteVisit(visit);
    }
    const hits = here.map(({ event, lang, path }, i): SiteHit => {
      const view = event.t === "view";
      return {
        id: event.id,
        visitId: visit.id,
        kind: view ? "view" : "click",
        // Several in one message keep their order.
        at: new Date(now.getTime() + i),
        day,
        hour,
        area,
        path,
        lang,
        name: view ? null : event.name,
        target: view ? null : clean(event.target, 100),
        missing: view ? event.missing === true : false,
        seconds: 0,
        scroll: 0,
        lcp: null,
        inp: null,
        cls: null,
        ttfb: null,
      };
    });
    await store.addSiteHits(visit.id, hits);
  }
  return "counted";
}

function newVisit(of: { visitor: string; area: SiteVisit["area"]; day: string; hour: number; now: Date; facts: VisitorFacts; beacon: SiteBeacon; opened: z.infer<typeof viewSchema> | null; path: string }): SiteVisit {
  const { facts, beacon, opened } = of;
  const machine = deviceOf(facts.userAgent, beacon.touch === true);
  const utm = opened?.utm;
  const arrival: Arrival = {
    referrer: opened?.ref ?? null,
    source: clean(utm?.source, 100),
    medium: clean(utm?.medium, 60),
    campaign: clean(utm?.campaign, 120),
    content: clean(utm?.content, 120),
    term: clean(utm?.term, 120),
    click: opened?.click ?? null,
    from: clean(opened?.from, 32),
  };
  const came = arrivalOf(arrival, OWN_HOSTS, machine.browser);
  // The request's own country; else the one of the browser's clock (our proxy sends none).
  const country = facts.country ?? countryOfZone(beacon.zone);
  return {
    id: newId(),
    visitor: of.visitor,
    area: of.area,
    startedAt: of.now,
    lastAt: of.now,
    day: of.day,
    hour: of.hour,
    country,
    region: facts.country ? facts.region : null,
    city: facts.country ? facts.city : null,
    channel: came.channel,
    source: came.source.slice(0, 120),
    medium: arrival.medium,
    campaign: arrival.campaign,
    content: arrival.content,
    term: arrival.term,
    referrer: came.referrer?.slice(0, 120) ?? null,
    device: machine.device,
    os: machine.os,
    browser: machine.browser,
    language: languageOf(facts.acceptLanguage),
    screen: screenOf(beacon.width),
    entryPath: of.path,
    exitPath: of.path,
    views: 0,
    seconds: 0,
    clicks: 0,
    signedUp: false,
    signedIn: facts.signedIn,
  };
}

/** The visit that ended in a new account: called by the sign-up, which has the same browser and address. Never stops it. */
export async function markSignUp(store: DataStore, facts: Pick<VisitorFacts, "ip" | "sharedIp" | "userAgent" | "acceptLanguage">, now: Date): Promise<void> {
  try {
    await store.markSiteSignUp(await visitorOf(store, facts, now), new Date(now.getTime() - 4 * 3_600_000));
  } catch (error) {
    console.error("[site-analytics] the sign-up's visit", error instanceof Error ? error.message : String(error));
  }
}
