import type { Channel, Device } from "./types";

/** 300 What a browser says about itself and where it came from, in words the team reads. */

/** Programs that open pages by themselves: they aren't visitors. Our own SEO helper's reads are the first. */
const BOT =
  /bot\b|bot[/;_-]|crawl|spider|slurp|preview|headless|lighthouse|pagespeed|pingdom|uptime|monitor|scan|curl|wget|python|java\/|go-http|okhttp|node-fetch|axios|undici|libwww|httpclient|phantom|selenium|puppeteer|playwright|facebookexternalhit|embedly|whatsapp\/|telegrambot|google-read-aloud|mediapartners|adsbot|apis-google|feedfetcher|bingpreview|yandex(?:bot|images|metrika)|petalbot|semrush|ahrefs|gptbot|yallapp/i;

export function isBot(userAgent: string): boolean {
  return userAgent.length < 20 || !/mozilla\//i.test(userAgent) || BOT.test(userAgent);
}

/** `touch`: the screen takes fingers, as the page saw it. An iPad says it is a Mac; only this tells them apart. */
export function deviceOf(ua: string, touch: boolean): { device: Device; os: string; browser: string } {
  const ipad = /ipad/i.test(ua) || (/macintosh/i.test(ua) && touch);
  const os = ipad
    ? "iPadOS"
    : /iphone|ipod/i.test(ua)
      ? "iOS"
      : /harmonyos|openharmony/i.test(ua)
        ? "HarmonyOS"
        : /android/i.test(ua)
          ? "Android"
          : /windows/i.test(ua)
            ? "Windows"
            : /cros/i.test(ua)
              ? "ChromeOS"
              : /mac os x|macintosh/i.test(ua)
                ? "macOS"
                : /linux|x11/i.test(ua)
                  ? "Linux"
                  : "Other";
  const device: Device = ipad || /tablet|(?=.*android)(?!.*mobile)/i.test(ua) ? "tablet" : os === "iOS" || os === "Android" || os === "HarmonyOS" || /mobile/i.test(ua) ? "phone" : "computer";
  return { device, os, browser: browserOf(ua) };
}

/** The browsers inside other apps first: they carry Chrome's or Safari's name too. */
const BROWSERS: [RegExp, string][] = [
  [/instagram/i, "Inside Instagram"],
  [/fban|fbav|fb_iab/i, "Inside Facebook"],
  [/musical_ly|bytedance|tiktok|trill/i, "Inside TikTok"],
  [/snapchat/i, "Inside Snapchat"],
  [/linkedinapp/i, "Inside LinkedIn"],
  [/twitter/i, "Inside X"],
  [/pinterest/i, "Inside Pinterest"],
  [/\bgsa\//i, "Google app"],
  [/samsungbrowser/i, "Samsung Internet"],
  [/huaweibrowser/i, "Huawei Browser"],
  [/miuibrowser/i, "Mi Browser"],
  [/yabrowser/i, "Yandex"],
  [/opr\/|opera|opios|opt\//i, "Opera"],
  [/edg(?:e|a|ios)?\//i, "Edge"],
  [/ucbrowser/i, "UC Browser"],
  [/duckduckgo/i, "DuckDuckGo"],
  [/vivaldi/i, "Vivaldi"],
  [/firefox|fxios/i, "Firefox"],
  [/crios|chrome|chromium/i, "Chrome"],
  [/safari/i, "Safari"],
];

function browserOf(ua: string): string {
  return BROWSERS.find(([test]) => test.test(ua))?.[1] ?? "Other";
}

/** Known websites that send people: by the end of their host. */
const SITES: [RegExp, string, Channel][] = [
  [/(^|\.)mail\.google\.com$|(^|\.)gmail\.com$/, "Gmail", "email"],
  [/(^|\.)outlook\.(?:live|office|office365)\.com$|(^|\.)mail\.live\.com$/, "Outlook", "email"],
  [/(^|\.)mail\.yahoo\.com$/, "Yahoo Mail", "email"],
  [/(^|\.)(?:gemini|bard)\.google\.com$/, "Gemini", "assistant"],
  [/(^|\.)(?:chatgpt|chat\.openai|openai)\.com$/, "ChatGPT", "assistant"],
  [/(^|\.)perplexity\.ai$/, "Perplexity", "assistant"],
  [/(^|\.)copilot\.microsoft\.com$/, "Copilot", "assistant"],
  [/(^|\.)(?:deepseek|grok|x\.ai)\.com$|(^|\.)grok\.com$/, "Other assistants", "assistant"],
  [/(^|\.)play\.google\.com$/, "Google Play", "referral"],
  [/(^|\.)apps\.apple\.com$/, "App Store", "referral"],
  [/(^|\.)google\.[a-z.]{2,6}$/, "Google", "search"],
  [/(^|\.)bing\.com$/, "Bing", "search"],
  [/(^|\.)(?:yandex\.[a-z.]{2,6}|ya\.ru)$/, "Yandex", "search"],
  [/(^|\.)(?:search\.)?yahoo\.(?:com|co\.[a-z]{2})$/, "Yahoo", "search"],
  [/(^|\.)duckduckgo\.com$/, "DuckDuckGo", "search"],
  [/(^|\.)ecosia\.org$/, "Ecosia", "search"],
  [/(^|\.)baidu\.com$/, "Baidu", "search"],
  [/(^|\.)search\.brave\.com$/, "Brave Search", "search"],
  [/(^|\.)(?:facebook|fb)\.com$|(^|\.)fb\.me$/, "Facebook", "social"],
  [/(^|\.)messenger\.com$|(^|\.)m\.me$/, "Messenger", "message"],
  [/(^|\.)instagram\.com$/, "Instagram", "social"],
  [/(^|\.)(?:t\.co|twitter\.com|x\.com)$/, "X", "social"],
  [/(^|\.)(?:linkedin\.com|lnkd\.in)$/, "LinkedIn", "social"],
  [/(^|\.)tiktok\.com$/, "TikTok", "social"],
  [/(^|\.)(?:youtube\.com|youtu\.be)$/, "YouTube", "social"],
  [/(^|\.)snapchat\.com$/, "Snapchat", "social"],
  [/(^|\.)pinterest\.[a-z.]{2,6}$/, "Pinterest", "social"],
  [/(^|\.)reddit\.com$/, "Reddit", "social"],
  [/(^|\.)threads\.(?:net|com)$/, "Threads", "social"],
  [/(^|\.)(?:whatsapp\.com|wa\.me)$/, "WhatsApp", "message"],
  [/(^|\.)(?:telegram\.(?:org|me)|t\.me)$/, "Telegram", "message"],
];

/** The Android apps that name themselves as the referrer (android-app://…). */
const ANDROID_APPS: [RegExp, string, Channel][] = [
  [/^com\.google\.android\.gm/, "Gmail", "email"],
  [/^com\.google\.android\.(?:googlequicksearchbox|apps\.searchlite)/, "Google", "search"],
  [/^com\.facebook\.(?:katana|lite)/, "Facebook", "social"],
  [/^com\.facebook\.orca/, "Messenger", "message"],
  [/^com\.instagram/, "Instagram", "social"],
  [/^com\.linkedin/, "LinkedIn", "social"],
  [/^com\.twitter/, "X", "social"],
  [/^(?:com\.zhiliaoapp|com\.ss\.android)/, "TikTok", "social"],
  [/^com\.whatsapp/, "WhatsApp", "message"],
  [/^org\.telegram/, "Telegram", "message"],
  [/^tr\.com\.yallapp/, "Our apps", "app"],
];

/** Pages a visitor passes through and comes back from: signing in with Google, paying. They didn't send anyone. */
const PASSED = /(^|\.)(?:accounts\.google\.com|appleid\.apple\.com|stripe\.com|paypal\.com|kashier\.io|fawaterk\.com|iyzipay\.com|iyzico\.com)$/;

/** The names people write in utm_source, as the websites' own names. */
const TAGS: Record<string, string> = { fb: "Facebook", facebook: "Facebook", ig: "Instagram", instagram: "Instagram", google: "Google", tiktok: "TikTok", tt: "TikTok", youtube: "YouTube", yt: "YouTube", x: "X", twitter: "X", linkedin: "LinkedIn", snapchat: "Snapchat", whatsapp: "WhatsApp", wa: "WhatsApp", telegram: "Telegram", bing: "Bing", chatgpt: "ChatGPT", "chatgpt.com": "ChatGPT", perplexity: "Perplexity" };

export interface Arrival {
  /** document.referrer, whole. */
  referrer: string | null;
  source: string | null;
  medium: string | null;
  campaign: string | null;
  content: string | null;
  term: string | null;
  /** The ad network whose click ID is in the address. */
  click: "google" | "meta" | "tiktok" | "bing" | null;
  /** `from=` on our own links ("app", "card"…). */
  from: string | null;
}

const NETWORKS = { google: "Google", meta: "Facebook", tiktok: "TikTok", bing: "Bing" } as const;

function referrerSite(referrer: string | null, ownHosts: RegExp): { name: string; channel: Channel; host: string } | null {
  if (!referrer) return null;
  const app = /^android-app:\/\/([\w.]+)/i.exec(referrer)?.[1]?.toLowerCase();
  if (app) {
    const known = ANDROID_APPS.find(([test]) => test.test(app));
    return known ? { name: known[1], channel: known[2], host: app } : { name: app, channel: "referral", host: app };
  }
  let host: string;
  try {
    host = new URL(referrer).hostname.toLowerCase().replace(/^www\./, "");
  } catch {
    return null;
  }
  if (!host || !/^[a-z0-9.-]{3,120}$/.test(host) || PASSED.test(host)) return null;
  if (ownHosts.test(host)) return null;
  const known = SITES.find(([test]) => test.test(host));
  return known ? { name: known[1], channel: known[2], host } : { name: host, channel: "referral", host };
}

const PAID = /^(?:cpc|ppc|cpm|cpv|paid.*|ads?|.*ads|display|retargeting|sponsored|boost.*)$/i;

/** Where a visit came from: its campaign's words first, then the website it came from, then the app it is shown in. */
export function arrivalOf(a: Arrival, ownHosts: RegExp, browser = ""): { channel: Channel; source: string; referrer: string | null } {
  const site = referrerSite(a.referrer, ownHosts);
  const inside = /^Inside (.+)$/.exec(browser)?.[1] ?? null;
  const tag = a.source?.trim() || null;
  const source = (tag ? (TAGS[tag.toLowerCase()] ?? tag) : null) ?? (a.click ? NETWORKS[a.click] : null) ?? site?.name ?? inside;
  const referrer = site?.host ?? null;
  const medium = a.medium?.trim().toLowerCase() ?? "";
  if (!source && !a.medium && !a.campaign && !a.from) return { channel: "direct", source: "Direct", referrer };
  const named = source ?? a.from ?? a.campaign ?? "Not named";
  // Meta adds its click ID to every link opened from Facebook and Instagram, so it alone doesn't mean an ad.
  if (PAID.test(medium) || (a.click && a.click !== "meta")) return { channel: "ads", source: named, referrer };
  if (/^(?:e-?mail|newsletter|mail)$/.test(medium)) return { channel: "email", source: named, referrer };
  if (medium === "app" || a.from === "app") return { channel: "app", source: named, referrer };
  const byName = SITES.find((s) => s[1] === source)?.[2];
  if (byName && byName !== "referral") return { channel: byName, source: named, referrer };
  if (/social/.test(medium)) return { channel: "social", source: named, referrer };
  if (a.click === "meta") return { channel: "social", source: named, referrer };
  if (inside && !tag && !site) return { channel: "social", source: named, referrer };
  return { channel: site?.channel ?? "referral", source: named, referrer };
}

/** "ar-EG,ar;q=0.9" is Arabic. */
export function languageOf(header: string | null): string | null {
  const first = /^\s*([a-z]{2,3})(?:[-;,\s]|$)/i.exec(header ?? "")?.[1];
  return first ? first.toLowerCase() : null;
}
