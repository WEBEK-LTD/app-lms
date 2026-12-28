import { randomUUID } from "node:crypto";
import { addDays, dayOf } from "@/lib/analytics/days";
import type { DataStore } from "@/lib/data/store";
import { hourOf, REPORT_ZONE } from "@/lib/site-analytics/period";
import type { Channel, Device, SiteHit, SiteVisit } from "@/lib/site-analytics/types";

/** 300 Made-up visits for the tests and the pictures of Admin › Analytics: the same ones each time, more in the evening, fewer at night. */

/** A small seeded generator: the same numbers on every run. */
function dice(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const PLACES: [number, string | null, string | null, string | null, string][] = [
  [34, "EG", "Cairo", "Cairo", "ar"],
  [12, "EG", "Alexandria", "Alexandria", "ar"],
  [16, "SA", "Riyadh Region", "Riyadh", "ar"],
  [9, "TR", "Istanbul", "Istanbul", "tr"],
  [5, "TR", "Ankara", "Ankara", "tr"],
  [7, "AE", "Dubai", "Dubai", "en"],
  [4, "KW", "Al Asimah", "Kuwait City", "ar"],
  [4, "DE", "Berlin", "Berlin", "de"],
  [3, "GB", "England", "London", "en"],
  [3, "MA", "Casablanca-Settat", "Casablanca", "fr"],
  [3, null, null, null, "en"],
];
const CAME: [number, Channel, string, string | null, string | null, string | null, string | null][] = [
  [30, "search", "Google", null, null, null, "google.com"],
  [22, "direct", "Direct", null, null, null, null],
  [14, "ads", "Facebook", "paid_social", "new-year", "video-1", "facebook.com"],
  [6, "ads", "Google", "cpc", "app-builder", null, "google.com"],
  [9, "social", "Instagram", null, null, null, "instagram.com"],
  [6, "message", "WhatsApp", null, null, null, null],
  [5, "assistant", "ChatGPT", null, null, null, "chatgpt.com"],
  [4, "referral", "wordpress.org", null, null, null, "wordpress.org"],
  [4, "email", "Yallapp", "email", "new-year-offer", null, null],
];
const MACHINES: [number, Device, string, string, string][] = [
  [38, "phone", "Android", "Chrome", "390–429 px"],
  [22, "phone", "iOS", "Safari", "390–429 px"],
  [7, "phone", "iOS", "Inside Instagram", "390–429 px"],
  [5, "phone", "Android", "Samsung Internet", "360–389 px"],
  [20, "computer", "Windows", "Chrome", "1440–1919 px"],
  [4, "computer", "macOS", "Safari", "1440–1919 px"],
  [4, "tablet", "iPadOS", "Safari", "768–1023 px"],
];
const PATHS = ["/", "/", "/pricing", "/features", "/studio", "/templates", "/demo", "/docs", "/courier", "/designers", "/contact", "/compare", "/pricing"];
/** By the hour in Cairo. */
const HOURS = [3, 2, 1, 1, 1, 1, 2, 4, 6, 9, 11, 12, 12, 11, 10, 10, 11, 12, 14, 16, 18, 19, 14, 7];

function pick<T extends [number, ...unknown[]]>(list: T[], at: number): T {
  let left = at * list.reduce((n, r) => n + r[0], 0);
  for (const row of list) if ((left -= row[0]) < 0) return row;
  return list[list.length - 1]!;
}

export async function addSampleVisits(store: Pick<DataStore, "createSiteVisit" | "addSiteHits" | "endSiteHit" | "markSiteSignUp">, input: { now: Date; days: number; aDay: number; seed?: number }): Promise<number> {
  const roll = dice(input.seed ?? 300);
  const today = dayOf(input.now, REPORT_ZONE);
  let made = 0;
  for (let back = input.days - 1; back >= 0; back--) {
    const day = addDays(today, -back);
    const weekend = [5, 6].includes(new Date(`${day}T00:00:00Z`).getUTCDay());
    // Growing slowly, quieter at the weekend.
    const visits = Math.round(input.aDay * (1 - back / (input.days * 2.2)) * (weekend ? 0.7 : 1) * (0.85 + roll() * 0.3));
    for (let i = 0; i < visits; i++) {
      const [, country, region, city, language] = pick(PLACES, roll());
      const [, channel, source, medium, campaign, content, referrer] = pick(CAME, roll());
      const [, device, os, browser, screen] = pick(MACHINES, roll());
      const hour = pick(HOURS.map((n, h): [number, number] => [n, h]), roll())[1];
      const at = new Date(Date.parse(`${day}T00:00:00Z`) + (hour - 2) * 3_600_000 + Math.floor(roll() * 3_500_000));
      if (at > input.now) continue;
      const many = roll() < 0.42 ? 1 : 2 + Math.floor(roll() * 5);
      const visit: SiteVisit = { id: randomUUID(), visitor: `sample-${made}`, area: "website", startedAt: at, lastAt: at, day: dayOf(at, REPORT_ZONE), hour: hourOf(at), country, region, city, channel, source, medium, campaign, content, term: null, referrer, device, os, browser, language, screen, entryPath: "/", exitPath: "/", views: 0, seconds: 0, clicks: 0, signedUp: false, signedIn: roll() < 0.06 };
      const lang = language === "ar" || language === "tr" ? language : "en";
      const signsUp = many > 2 && roll() < 0.12;
      const hits = Array.from({ length: many }, (_, n): SiteHit => {
        const path = signsUp && n === many - 1 ? "/sign-up" : n === 0 && roll() < 0.02 ? "/old-page" : PATHS[Math.floor(roll() * PATHS.length)]!;
        return { id: randomUUID(), visitId: visit.id, kind: "view", at: new Date(at.getTime() + n * 45_000), day: visit.day, hour: visit.hour, area: "website", path, lang, name: null, target: null, missing: path === "/old-page", seconds: 0, scroll: 0, lcp: null, inp: null, cls: null, ttfb: null };
      });
      visit.entryPath = hits[0]!.path;
      if (roll() < 0.16) hits.push({ ...hits[hits.length - 1]!, id: randomUUID(), kind: "click", at: new Date(at.getTime() + many * 45_000), missing: false, name: signsUp ? "sign-up" : roll() < 0.6 ? "whatsapp" : roll() < 0.5 ? "google-play" : "outbound", target: null });
      await store.createSiteVisit(visit);
      await store.addSiteHits(visit.id, hits);
      for (const [n, h] of hits.entries()) {
        if (h.kind !== "view") continue;
        const slow = device === "phone" ? 1.5 : 1;
        await store.endSiteHit(h.id, { seconds: 5 + Math.floor(roll() * 70), scroll: 20 + Math.floor(roll() * 80), lcp: n === 0 && os !== "iOS" ? Math.round((900 + roll() * 2200) * slow) : null, inp: n === 0 && os !== "iOS" ? Math.round(40 + roll() * 240) : null, cls: n === 0 ? Math.round(roll() * 90) : null, ttfb: n === 0 ? Math.round(80 + roll() * 700) : null }, h.at);
      }
      if (signsUp) await store.markSiteSignUp(visit.visitor, at);
      made += 1;
    }
  }
  return made;
}
