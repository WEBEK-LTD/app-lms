"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { Icon } from "./icon";
import type { Lang } from "@/i18n/config";
import { localePath } from "@/i18n/paths";
import { CONSENT_COOKIE, CONSENT_MAX_AGE, consentOf, hasPixels, pixelsOnPath, SIGNED_UP_COOKIE, type Consent, type PublicPixels } from "@/lib/ads/pixels";

/**
 * 287 The website's cookie banner and ad pixels (Meta, Google through gtag, TikTok), in the root
 * layout. On Yallapp's public pages only (lib/ads/pixels.ts `pixelsOnPath`), and only once the team
 * set a pixel in admin Settings › Ads & pixels: then the banner asks, and nothing loads until the
 * visitor allows it. "Only necessary" is as easy as "Allow"; the footer's Cookie settings opens the
 * banner again, and taking the choice back clears the pixels' cookies and reloads the page.
 */

const WORDS: Record<Lang, { title: string; body: (names: string) => string; allow: string; necessary: string; privacy: string; settings: string; and: string; comma: string }> = {
  en: {
    title: "Cookies",
    body: (names) => `We'd like to use cookies from ${names} to see which of our ads bring people to Yallapp. They stay off unless you allow them, and the site works the same either way.`,
    allow: "Allow",
    necessary: "Only necessary",
    privacy: "Privacy policy",
    settings: "Cookie settings",
    and: " and ",
    comma: ", ",
  },
  ar: {
    title: "ملفات تعريف الارتباط",
    body: (names) => `نودّ استخدام ملفات تعريف الارتباط من ${names} لنعرف أيّ إعلاناتنا تجلب الزوار إلى Yallapp. تبقى متوقفة ما لم تسمح بها، ويعمل الموقع بالشكل نفسه في الحالتين.`,
    allow: "السماح",
    necessary: "الضرورية فقط",
    privacy: "سياسة الخصوصية",
    settings: "إعدادات ملفات تعريف الارتباط",
    and: " و",
    comma: "، ",
  },
  tr: {
    title: "Çerezler",
    body: (names) => `Reklamlarımızdan hangisinin ziyaretçileri Yallapp'e getirdiğini görmek için ${names} çerezlerini kullanmak istiyoruz. İzin vermediğiniz sürece kapalı kalırlar; site her iki durumda da aynı şekilde çalışır.`,
    allow: "İzin ver",
    necessary: "Yalnızca gerekli olanlar",
    privacy: "Gizlilik politikası",
    settings: "Çerez ayarları",
    and: " ve ",
    comma: ", ",
  },
};

function langOf(pathname: string): Lang {
  const first = pathname.split("/")[1];
  return first === "ar" || first === "tr" ? first : "en";
}

/** "Meta, Google and TikTok", only the networks set. */
function networks(pixels: PublicPixels, and: string, comma: string): string {
  const names = [pixels.meta ? "Meta" : null, pixels.google ? "Google" : null, pixels.tiktok ? "TikTok" : null].filter((n): n is string => n !== null);
  return names.length > 1 ? `${names.slice(0, -1).join(comma)}${and}${names[names.length - 1]}` : (names[0] ?? "");
}

// The IDs, read once a page load (cached five minutes by the CDN).
let asked: Promise<PublicPixels | null> | null = null;
function readPixels(): Promise<PublicPixels | null> {
  asked ??= fetch("/api/site-pixels")
    .then((r) => (r.ok ? (r.json() as Promise<PublicPixels>) : null))
    .catch(() => null);
  return asked;
}

const CHANGED = "yallapp-consent-change";
const OPEN = "yallapp-cookie-settings";

function readConsent(): Consent | null {
  return consentOf(document.cookie);
}
function onConsent(callback: () => void): () => void {
  window.addEventListener(CHANGED, callback);
  return () => window.removeEventListener(CHANGED, callback);
}

/** The pixels' own cookies on this site, cleared when the visitor takes the choice back. */
const PIXEL_COOKIES = /^(_fbp|_fbc|_gcl_\w+|_ga|_ga_\w+|_gid|_ttp|_tt_enable_cookie|ttcsid\w*)$/;
function clearPixelCookies() {
  const host = location.hostname;
  const parts = host.split(".");
  const domains = [""];
  for (let i = 0; i < parts.length - 1; i++) domains.push(`; domain=.${parts.slice(i).join(".")}`);
  for (const pair of document.cookie.split(";")) {
    const name = (pair.split("=")[0] ?? "").trim();
    if (!PIXEL_COOKIES.test(name)) continue;
    for (const domain of domains) document.cookie = `${name}=; max-age=0; path=/${domain}`;
  }
}

function choose(consent: Consent) {
  const before = readConsent();
  document.cookie = `${CONSENT_COOKIE}=${consent}; max-age=${CONSENT_MAX_AGE}; path=/; samesite=lax${location.protocol === "https:" ? "; secure" : ""}`;
  if (before === "all" && consent === "necessary" && loaded) {
    // The pixels already run on this page: clear their cookies and start again without them.
    clearPixelCookies();
    location.reload();
    return;
  }
  window.dispatchEvent(new Event(CHANGED));
}

type Queue = ((...args: unknown[]) => void) & { push?: unknown; queue?: unknown[]; loaded?: boolean; version?: string; callMethod?: (...args: unknown[]) => void };
type Win = Window & { fbq?: Queue; _fbq?: Queue; dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void; ttq?: unknown[] & Record<string, unknown>; TiktokAnalyticsObject?: string };

function script(src: string) {
  const el = document.createElement("script");
  el.async = true;
  el.src = src;
  document.head.appendChild(el);
}

let loaded: PublicPixels | null = null;

/** Starts each pixel set, as its network's own snippet does, and reports the first page. */
function load(pixels: PublicPixels) {
  if (loaded) return;
  loaded = pixels;
  const w = window as Win;
  if (pixels.meta) {
    const fbq = function (...args: unknown[]) {
      if (fbq.callMethod) fbq.callMethod(...args);
      else fbq.queue!.push(args);
    } as Queue;
    fbq.push = fbq;
    fbq.loaded = true;
    fbq.version = "2.0";
    fbq.queue = [];
    w.fbq = w._fbq = fbq;
    script("https://connect.facebook.net/en_US/fbevents.js");
    fbq("init", pixels.meta);
    fbq("track", "PageView");
  }
  if (pixels.google) {
    w.dataLayer = w.dataLayer || [];
    // gtag reads the arguments object itself, as Google's snippet passes it.
    w.gtag = function () {
      // eslint-disable-next-line prefer-rest-params
      w.dataLayer!.push(arguments);
    };
    w.gtag("consent", "default", { ad_storage: "granted", ad_user_data: "granted", ad_personalization: "granted", analytics_storage: "granted" });
    w.gtag("js", new Date());
    w.gtag("config", pixels.google);
    script(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(pixels.google)}`);
  }
  if (pixels.tiktok) {
    w.TiktokAnalyticsObject = "ttq";
    const ttq = (w.ttq = w.ttq || ([] as unknown as unknown[] & Record<string, unknown>));
    const methods = ["page", "track", "identify", "instances", "debug", "on", "off", "once", "ready", "alias", "group", "enableCookie", "disableCookie", "holdConsent", "revokeConsent", "grantConsent"];
    const defer = (target: unknown[] & Record<string, unknown>, m: string) => {
      target[m] = (...args: unknown[]) => target.push([m, ...args]);
    };
    ttq.methods = methods;
    ttq.setAndDefer = defer;
    for (const m of methods) defer(ttq, m);
    ttq.instance = (id: string) => {
      const one = ((ttq._i as Record<string, unknown[] & Record<string, unknown>> | undefined)?.[id] ?? []) as unknown[] & Record<string, unknown>;
      for (const m of methods) defer(one, m);
      return one;
    };
    const sdk = "https://analytics.tiktok.com/i18n/pixel/events.js";
    ttq._i = { [pixels.tiktok]: Object.assign([], { _u: sdk }) };
    ttq._t = { [pixels.tiktok]: Date.now() };
    ttq._o = { [pixels.tiktok]: {} };
    script(`${sdk}?sdkid=${encodeURIComponent(pixels.tiktok)}&lib=ttq`);
    (ttq.page as () => void)();
  }
}

/** A page after the first, reached without a reload. */
function trackPage() {
  const w = window as Win;
  if (!loaded) return;
  if (loaded.meta) w.fbq?.("track", "PageView");
  // Google Analytics counts these itself (enhanced measurement); Google Ads needs them for its audiences.
  if (loaded.google?.startsWith("AW-")) w.gtag?.("event", "page_view", { page_location: location.href, page_title: document.title });
  if (loaded.tiktok) (w.ttq?.page as (() => void) | undefined)?.();
}

/** The sign-up just made (the cookie the sign-up sets), reported once. */
function trackSignUp() {
  const w = window as Win;
  if (!loaded) return;
  if (loaded.meta) w.fbq?.("track", "CompleteRegistration");
  if (loaded.google) {
    w.gtag?.("event", "sign_up", { method: "email" });
    if (loaded.googleSignUp) w.gtag?.("event", "conversion", { send_to: loaded.googleSignUp });
  }
  if (loaded.tiktok) (w.ttq?.track as ((event: string) => void) | undefined)?.("CompleteRegistration");
}

function dropSignedUp() {
  document.cookie = `${SIGNED_UP_COOKIE}=; max-age=0; path=/`;
}

function usePixels(on: boolean): PublicPixels | null {
  const [pixels, setPixels] = useState<PublicPixels | null>(null);
  useEffect(() => {
    if (!on) return;
    let live = true;
    readPixels().then((p) => {
      if (live) setPixels(p);
    });
    return () => {
      live = false;
    };
  }, [on]);
  return on ? pixels : null;
}

/** In the root layout: the banner when the visitor hasn't chosen, and the pixels once allowed. */
export function SitePixels() {
  // Null outside the app's router (a page drawn on its own): then nothing runs.
  const pathname = usePathname() ?? "";
  const on = pathname !== "" && pixelsOnPath(pathname);
  const pixels = usePixels(on);
  const consent = useSyncExternalStore(onConsent, readConsent, () => "necessary" as Consent);
  const [reopened, setReopened] = useState(false);
  const any = pixels !== null && hasPixels(pixels);
  const open = on && any && (consent === null || reopened);

  useEffect(() => {
    const reopen = () => setReopened(true);
    window.addEventListener(OPEN, reopen);
    return () => window.removeEventListener(OPEN, reopen);
  }, []);

  // The live activity card steps aside while the banner shows (globals.css).
  useEffect(() => {
    document.documentElement.toggleAttribute("data-consent-open", open);
    return () => document.documentElement.removeAttribute("data-consent-open");
  }, [open]);

  useEffect(() => {
    if (!on || !any || consent !== "all") return;
    const first = !loaded;
    load(pixels);
    if (!first) trackPage();
    if (document.cookie.includes(`${SIGNED_UP_COOKIE}=`)) {
      trackSignUp();
      dropSignedUp();
    }
  }, [on, any, consent, pixels, pathname]);

  useEffect(() => {
    if (consent === "necessary" && document.cookie.includes(`${SIGNED_UP_COOKIE}=`)) dropSignedUp();
  }, [consent]);

  if (!open || !pixels) return null;
  const lang = langOf(pathname);
  const t = WORDS[lang];
  const pick = (c: Consent) => {
    setReopened(false);
    choose(c);
  };
  return (
    <section
      aria-labelledby="consent-title"
      data-consent-banner=""
      dir={lang === "ar" ? "rtl" : "ltr"}
      lang={lang}
      className="fixed inset-x-4 bottom-[calc(16px+env(safe-area-inset-bottom,0px))] z-50 mx-auto flex max-w-[620px] flex-col gap-4 rounded-2xl border border-line bg-white p-5 text-midnight shadow-[0_24px_48px_-24px_rgba(14,13,36,0.45),0_2px_6px_rgba(14,13,36,0.06)] motion-safe:animate-[kit-fade-in_0.4s_cubic-bezier(0.22,1,0.36,1)] sm:bottom-6 sm:flex-row sm:items-end sm:gap-5"
    >
      <div className="flex min-w-0 flex-1 gap-3">
        <span aria-hidden="true" className="flex h-10 w-10 flex-none items-center justify-center rounded-xl bg-sand text-midnight">
          <Icon name="shield" size={20} />
        </span>
        <div className="flex min-w-0 flex-col gap-1">
          <h2 id="consent-title" className="m-0 text-[16px] font-bold">
            {t.title}
          </h2>
          <p className="m-0 text-[14px] leading-relaxed text-ink-3">
            {t.body(networks(pixels, t.and, t.comma))}{" "}
            <Link href={localePath(lang, "/privacy")} className="font-semibold text-midnight underline underline-offset-2 hover:text-midnight">
              {t.privacy}
            </Link>
          </p>
        </div>
      </div>
      <div className="flex flex-none gap-2 sm:flex-col">
        <button type="button" onClick={() => pick("all")} className="h-10 flex-1 rounded-xl bg-midnight sm:flex-none px-5 text-[14px] font-bold whitespace-nowrap text-ivory hover:opacity-90">
          {t.allow}
        </button>
        <button type="button" onClick={() => pick("necessary")} className="h-10 flex-1 rounded-xl border border-line-strong sm:flex-none bg-white px-5 text-[14px] font-bold whitespace-nowrap text-midnight hover:border-midnight">
          {t.necessary}
        </button>
      </div>
    </section>
  );
}

/** The footer's "Cookie settings": opens the banner again; shown only while a pixel is set. */
export function CookieSettingsButton({ lang, className = "" }: { lang: Lang; className?: string }) {
  const pathname = usePathname() ?? "";
  const pixels = usePixels(pathname !== "" && pixelsOnPath(pathname));
  if (!pixels || !hasPixels(pixels)) return null;
  return (
    <button type="button" onClick={() => window.dispatchEvent(new Event(OPEN))} className={`cursor-pointer border-0 bg-transparent p-0 text-start ${className}`}>
      {WORDS[lang].settings}
    </button>
  );
}
