"use client";

import { usePathname } from "next/navigation";
import { useReportWebVitals } from "next/web-vitals";
import { useEffect } from "react";
import { clickOf } from "@/lib/site-analytics/clicks";
import { areaOf } from "@/lib/site-analytics/paths";

/**
 * 300 Counts the visit for Admin › Analytics: in the root layout, on the
 * public pages, the community and the signed-in dashboard (lib/site-analytics/
 * paths.ts says which). The public pages are copies kept by the CDN, so only
 * the browser knows one was opened. No cookie and nothing kept on the device:
 * what is known lives in this tab's memory. Each page sends one message when
 * it opens (with how long the one before was read) and one when the tab is
 * hidden or closed.
 */

interface Shown {
  id: string;
  /** Seconds in front of the visitor so far, and since when it is again. */
  seconds: number;
  since: number | null;
  scroll: number;
  lcp?: number;
  inp?: number;
  cls?: number;
  ttfb?: number;
  /** What was said last: nothing is sent twice. */
  said: string;
}

let shown: Shown | null = null;
/** Only a tab's first page says where the visitor came from. */
let arrived = false;

const community = () => window.location.hostname.startsWith("community.");

/** Which of our sites the page is; null when it isn't counted, or is shown inside another page (an editor's preview). */
function areaHere(pathname: string) {
  return window.self === window.top ? areaOf(pathname, community()) : null;
}

function send(events: object[]): void {
  if (events.length === 0) return;
  let zone: string | null = null;
  try {
    zone = Intl.DateTimeFormat().resolvedOptions().timeZone ?? null;
  } catch {
    // An old browser: the country is then what the request says.
  }
  const body = JSON.stringify({ events, zone, width: Math.round(window.innerWidth), touch: navigator.maxTouchPoints > 1 });
  // sendBeacon leaves with the page; fetch is for the browsers that refuse it.
  if (navigator.sendBeacon?.("/api/visit", body)) return;
  fetch("/api/visit", { method: "POST", body, keepalive: true }).catch(() => {});
}

function readSoFar(page: Shown): number {
  return page.seconds + (page.since === null ? 0 : (performance.now() - page.since) / 1000);
}

/** How the page shown was read, when there is something new to say. */
function ending(): object[] {
  if (!shown) return [];
  const { id, scroll, lcp, inp, cls, ttfb } = shown;
  const end = { t: "end", id, seconds: Math.round(readSoFar(shown)), scroll, lcp, inp, cls, ttfb };
  const said = JSON.stringify(end);
  if (said === shown.said) return [];
  shown.said = said;
  return [end];
}

function readScroll(): number {
  const height = document.documentElement.scrollHeight;
  return height <= 0 ? 0 : Math.min(100, Math.round(((window.scrollY + window.innerHeight) / height) * 100));
}

function newId(): string {
  if (crypto.randomUUID) return crypto.randomUUID();
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6]! & 0x0f) | 0x40;
  b[8] = (b[8]! & 0x3f) | 0x80;
  const hex = [...b].map((n) => n.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

/** Where the tab was opened from: the website before, the campaign's words and the ad's click. */
function arrival(): object {
  const params = new URLSearchParams(window.location.search);
  const get = (name: string) => params.get(name)?.slice(0, 200) || undefined;
  const has = (...names: string[]) => names.some((n) => params.has(n));
  const utm = { source: get("utm_source"), medium: get("utm_medium"), campaign: get("utm_campaign"), content: get("utm_content"), term: get("utm_term") };
  return {
    ref: document.referrer ? document.referrer.split(/[?#]/)[0]!.slice(0, 500) : undefined,
    utm: Object.values(utm).some(Boolean) ? utm : undefined,
    click: has("gclid", "gbraid", "wbraid") ? "google" : has("ttclid") ? "tiktok" : has("msclkid") ? "bing" : has("fbclid") ? "meta" : undefined,
    from: get("from"),
  };
}

export function SiteVisits() {
  const pathname = usePathname() ?? "";

  useReportWebVitals((metric) => {
    // They belong to the page the tab was opened on; later pages don't load, they are swapped in.
    if (!shown) return;
    const value = metric.name === "CLS" ? metric.value : Math.round(metric.value);
    if (metric.name === "LCP") shown.lcp = value;
    else if (metric.name === "INP") shown.inp = value;
    else if (metric.name === "CLS") shown.cls = value;
    else if (metric.name === "TTFB") shown.ttfb = value;
  });

  useEffect(() => {
    if (!pathname) return;
    const before = ending();
    shown = null;
    if (!areaHere(pathname)) {
      arrived = true;
      send(before);
      return;
    }
    // A page made ahead by the browser counts when it is really shown.
    const open = () => {
      const view = { t: "view", id: newId(), path: pathname, missing: document.querySelector("[data-page-missing]") ? true : undefined, ...(arrived ? {} : arrival()) };
      arrived = true;
      shown = { id: view.id, seconds: 0, since: document.visibilityState === "visible" ? performance.now() : null, scroll: readScroll(), said: "" };
      send([...before, view]);
    };
    const doc = document as Document & { prerendering?: boolean };
    if (doc.prerendering) {
      document.addEventListener("prerenderingchange", open, { once: true });
      return () => document.removeEventListener("prerenderingchange", open);
    }
    open();
  }, [pathname]);

  useEffect(() => {
    const visibility = () => {
      if (!shown) return;
      if (document.visibilityState === "visible") shown.since ??= performance.now();
      else {
        shown.seconds = readSoFar(shown);
        shown.since = null;
        // After the page's own measures, which are reported at the same moment.
        setTimeout(() => send(ending()), 0);
      }
    };
    const leave = () => send(ending());
    const scroll = () => {
      if (shown) shown.scroll = Math.max(shown.scroll, readScroll());
    };
    const click = (event: MouseEvent) => {
      const area = shown ? areaHere(window.location.pathname) : null;
      if (!area || area === "dashboard") return;
      const link = event.target instanceof Element ? event.target.closest("a[href]") : null;
      const what = link ? clickOf(link.getAttribute("href") ?? "", { host: window.location.host, protocol: window.location.protocol }) : null;
      if (what) send([{ t: "click", id: newId(), path: window.location.pathname, ...what }]);
    };
    document.addEventListener("visibilitychange", visibility);
    window.addEventListener("pagehide", leave);
    window.addEventListener("scroll", scroll, { passive: true });
    document.addEventListener("click", click, { capture: true });
    return () => {
      document.removeEventListener("visibilitychange", visibility);
      window.removeEventListener("pagehide", leave);
      window.removeEventListener("scroll", scroll);
      document.removeEventListener("click", click, { capture: true });
    };
  }, []);

  return null;
}
