import { inflateSync } from "node:zlib";
import { describe, expect, it, vi } from "vitest";
import { newApp } from "@/lib/app/setup";
import type { MemoryStore } from "@/lib/data/memory";
import type { App, Build, PublishingRequest } from "@/lib/data/types";
import { badgeName, badgeSize, badgeSvg, BADGE_HEIGHT, embedSnippet } from "@/lib/download-page/badge";
import {
  deviceOf,
  downloadUrls,
  lead,
  loadDownloadPage,
  pageOpen,
  contrast,
  headlineSize,
  highlightIcons,
  highlightsOf,
  sentencesOf,
  pageColors,
  pageTexts,
  parseDownloadTexts,
  SHORT_HEADLINE_MAX,
  splitHighlight,
  screenshotsFor,
  storeFor,
  wantsPage,
  SCREENSHOTS_MAX,
} from "@/lib/download-page/page";
import {
  HONEYPOT_FIELD,
  linkChannels,
  readRecipient,
  recipientKey,
  sendDownloadLink,
  whatsappText,
  YALLAPP_WHATSAPP_PER_APP_PER_DAY,
  type SendDeps,
} from "@/lib/download-page/send";
import { ensureDownloadSlug, latinSlug, numbered, slugBase, slugify, SLUG_PATTERN } from "@/lib/download-page/slug";
import { DOWNLOAD_WORDS } from "@/lib/download-page/words";
import { appDownloadEmail } from "@/lib/email/app-user-emails";
import { LogTextSender, textSenderFrom, waabekTextSender, type TextSender } from "@/lib/hosted/otp-sender";
import { storeLinks } from "@/lib/links/fallback";
import nextConfig from "../../next.config";
import { encodeQr } from "@/lib/qr";
import { qrPng } from "@/lib/qr-png";
import { newPublishingRequest } from "@/lib/publishing/steps";
import { NOW, setupClient } from "./helpers";

const PLAY = "https://play.google.com/store/apps/details?id=com.linden.shop";
const APPLE = "https://apps.apple.com/app/linden-shop/id6450000000";

async function shop(patch: Partial<App> = {}) {
  const { store, client } = await setupClient({ plan: "pro" });
  const app: App = {
    ...newApp(client.id, "https://linden.test", NOW, "store"),
    appName: "Linden Shop",
    storeTitle: "Linden Shop",
    shortDescription: "Fresh flowers, delivered today",
    fullDescription: "Order bouquets from the shop on the corner. We deliver across the city the same day.\n\nPay by card or at the door.",
    androidPackage: "com.linden.shop",
    iosBundleId: "com.linden.shop",
    primaryColor: "#1F6F5C",
    ...patch,
  };
  await store.createApp(app);
  return { store: store as MemoryStore, app };
}

async function live(store: MemoryStore, app: App, tracks: { android?: string; ios?: string }) {
  const request: PublishingRequest = newPublishingRequest(app, "managed", NOW);
  await store.savePublishingRequest({
    ...request,
    ...(tracks.android ? { android: { status: "live", note: null, storeUrl: tracks.android, updatedAt: NOW } } : {}),
    ...(tracks.ios ? { ios: { status: "live", note: null, storeUrl: tracks.ios, updatedAt: NOW } } : {}),
  });
}

describe("262.1 the page's address", () => {
  it("comes from the app's name: Latin, Turkish and Arabic names, no long numbers", () => {
    expect(latinSlug("Linden Shop")).toBe("linden-shop");
    expect(slugify("Çiçekçi Gül & Şakayık")).toBe("cicekci-gul-and-sakayik");
    expect(slugify("Café Noël")).toBe("cafe-noel");
    expect(slugify("مطعم الورد")).toMatch(SLUG_PATTERN);
    expect(slugify("مطعم الورد")).not.toBe("");
    // Four digits or more read as a sign-in code in a WhatsApp gateway.
    expect(slugify("Shop 2024 Plus")).not.toMatch(/\d{4}/);
    expect(slugBase({ appName: "مطعم الورد", storeTitle: "Rose Restaurant", shortName: null, listingTranslations: [], androidPackage: null } as never)).toBe("rose-restaurant");
    expect(slugBase({ appName: "", storeTitle: "", shortName: null, listingTranslations: [], androidPackage: "com.acme.bakery" } as never)).toBe("bakery");
    expect(numbered("linden-shop", 1)).toBe("linden-shop");
    expect(numbered("linden-shop", 2)).toBe("linden-shop-2");
    expect("x".repeat(60)).not.toMatch(SLUG_PATTERN);
  });

  it("is given once, unique, kept, and never to a demo app", async () => {
    const { store, app } = await shop();
    const slug = await ensureDownloadSlug(store, app, NOW);
    expect(slug).toBe("linden-shop");
    expect((await store.getAppById(app.id))?.downloadSlug).toBe("linden-shop");
    // Stable: a new name doesn't change it.
    const renamed = { ...(await store.getAppById(app.id))!, appName: "Linden Flowers" };
    expect(await ensureDownloadSlug(store, renamed, NOW)).toBe("linden-shop");
    // A second app with the same name gets the next one.
    const other: App = { ...newApp(app.clientId, "https://linden.test", NOW, "store"), appName: "Linden Shop" };
    await store.createApp(other);
    expect(await ensureDownloadSlug(store, other, NOW)).toBe("linden-shop-2");
    expect(await store.claimDownloadSlug(other.id, "something-else", NOW)).toBe("has");
    expect(await store.getAppByDownloadSlug("linden-shop-2")).toMatchObject({ id: other.id });

    const demo: App = { ...newApp(app.clientId, "https://linden.test", NOW, "store"), appName: "Demo", demo: true };
    await store.createApp(demo);
    expect(await ensureDownloadSlug(store, demo, NOW)).toBeNull();
  });
});

describe("262.2 only where the app is live", () => {
  it("links only to stores the app is live on", async () => {
    const { store, app } = await shop();
    expect(storeLinks(app, null)).toEqual({ googlePlay: null, appStore: null });
    // Submitted with a store link is not live.
    const request = newPublishingRequest(app, "managed", NOW);
    expect(storeLinks(app, { ...request, android: { status: "in_review", note: null, storeUrl: PLAY, updatedAt: NOW } })).toEqual({ googlePlay: null, appStore: null });
    await live(store, app, { ios: APPLE });
    expect(storeLinks(app, await store.getPublishingRequest(app.id))).toEqual({ googlePlay: null, appStore: APPLE });
    // An owner who publishes on Google Play themselves: a production release out through the API.
    const released = { ...app, rollout: { android: { versionName: "1.0.0", versionCode: 3, fraction: 1, status: "completed" as const, at: NOW.toISOString() } } };
    expect(storeLinks(released, null).googlePlay).toBe(PLAY);
  });

  it("opens the page only then, never for a demo app", async () => {
    const { store, app } = await shop();
    await ensureDownloadSlug(store, app, NOW);
    expect(await loadDownloadPage(store, "linden-shop")).toBeNull();
    await live(store, app, { android: PLAY });
    expect(await loadDownloadPage(store, "linden-shop")).toMatchObject({ slug: "linden-shop", links: { googlePlay: PLAY, appStore: null } });
    expect(await loadDownloadPage(store, "Linden Shop")).toBeNull();
    expect(await loadDownloadPage(store, "nobody")).toBeNull();
    expect(pageOpen({ demo: true, movedAt: null }, { googlePlay: PLAY, appStore: null })).toBe(false);
  });
});

describe("262.3 the page's texts and screenshots", () => {
  it("uses the listing, the owner's own words over it, in the visitor's language", async () => {
    const { app } = await shop({
      listingLanguage: "en",
      listingTranslations: [{ language: "tr", storeTitle: "Linden Çiçek", shortDescription: "Taze çiçekler, bugün kapınızda", fullDescription: "Köşedeki çiçekçiden buket sipariş edin." } as never],
    });
    expect(pageTexts(app, "en")).toMatchObject({ name: "Linden Shop", headline: "Fresh flowers, delivered today", words: "Order bouquets from the shop on the corner. We deliver across the city the same day." });
    expect(pageTexts(app, "en").highlights).toEqual([]);
    expect(pageTexts(app, "tr")).toMatchObject({ headline: "Taze çiçekler, bugün kapınızda", words: "Köşedeki çiçekçiden buket sipariş edin.", highlights: [] });
    const own = { ...app, downloadPage: { texts: { ar: { headline: "زهور طازجة كل يوم", words: "اطلب باقتك الآن." } } } };
    expect(pageTexts(own, "ar")).toMatchObject({ headline: "زهور طازجة كل يوم", words: "اطلب باقتك الآن." });
    expect(pageTexts(own, "en").headline).toBe("Fresh flowers, delivered today");
    expect(lead("One. ".repeat(100), 40).length).toBeLessThanOrEqual(41);
  });

  it("262.7 keeps the headline short: the owner's, a short description, else the app's name over the description", async () => {
    const long = "Your journey to ADC success starts here. Learn, train and excel with Bedo Pro.";
    const { app } = await shop({ appName: "Bedo Pro", shortDescription: long, fullDescription: "Bedo Pro is the dental academy for the ADC exams.\n\n• Video lessons from clinicians\n• Thousands of practice questions\n• Timed mock exams: like the real ADC\n• Track your progress\n\nStudy anywhere." });
    expect(long.length).toBeGreaterThan(SHORT_HEADLINE_MAX);
    expect(pageTexts(app, "en")).toMatchObject({ name: "Bedo Pro", headline: "Bedo Pro", words: long });
    // A short description up to 48 characters is the headline, the full description's opening under it.
    expect(pageTexts({ ...app, shortDescription: "x".repeat(SHORT_HEADLINE_MAX) }, "en")).toMatchObject({ headline: "x".repeat(SHORT_HEADLINE_MAX), words: "Bedo Pro is the dental academy for the ADC exams." });
    // The owner's headline wins, with the short description under it unless they wrote their own words.
    const own = (headline: string, words: string) => ({ ...app, downloadPage: { texts: { en: { headline, words } } } });
    expect(pageTexts(own("Pass the ADC", ""), "en")).toMatchObject({ headline: "Pass the ADC", words: long });
    expect(pageTexts(own("Pass the ADC", "Study with us."), "en")).toMatchObject({ headline: "Pass the ADC", words: "Study with us." });
    expect(pageTexts(own("", "Study with us."), "en")).toMatchObject({ headline: "Bedo Pro", words: "Study with us." });
    // Nothing but a name: no line under it.
    expect(pageTexts({ ...app, shortDescription: "", fullDescription: "" }, "en")).toMatchObject({ headline: "Bedo Pro", words: "", highlights: [] });
    // The headline's size follows its length.
    expect(headlineSize("Bedo Pro")).toContain("lg:text-[112px]");
    expect(headlineSize("x".repeat(SHORT_HEADLINE_MAX))).toContain("lg:text-[60px]");
    expect(headlineSize("x".repeat(90))).toContain("lg:text-[48px]");
  });

  it("262.7 takes three to six highlights from the full description, never what the hero says", async () => {
    const { app } = await shop({ appName: "Bedo Pro", shortDescription: "Your journey to ADC success starts here. Learn, train and excel with Bedo Pro." });
    const listed = "Bedo Pro is the dental academy.\n\n• Video lessons from clinicians\n- Thousands of practice questions\n✓ Timed mock exams: like the real ADC\n1. Track your progress\n• Live classes with reminders\n* Download lessons and study offline\n• Share with a friend";
    const texts = pageTexts({ ...app, fullDescription: listed }, "en");
    expect(texts.highlights).toEqual(["Video lessons from clinicians", "Thousands of practice questions", "Timed mock exams: like the real ADC", "Track your progress", "Live classes with reminders", "Download lessons and study offline"]);
    expect(splitHighlight("Timed mock exams: like the real ADC")).toEqual({ title: "Timed mock exams", text: "like the real ADC" });
    expect(splitHighlight("Track your progress")).toEqual({ title: "Track your progress", text: "" });
    expect(highlightIcons(texts.highlights)).toEqual(["play_circle", "quiz", "timer", "trending_up", "live_tv", "download_for_offline"]);
    expect(highlightIcons(["Something else entirely", "Rate every driver", "Fixed prices before you ride", "دروس فيديو من أطباء"])).toEqual(["check_circle", "star", "sell", "play_circle"]);
    // Sentences when there's no list, without the ones the hero shows; fewer than three: none.
    const sentences = "Order bread from the corner bakery. Pick it up on your way. Pay ahead and skip the queue. Collect points with every order. Get a free coffee on your tenth.";
    expect(highlightsOf(sentences, ["Fresh bread", "Order bread from the corner bakery. Pick it up on your way."])).toEqual(["Pay ahead and skip the queue", "Collect points with every order", "Get a free coffee on your tenth"]);
    expect(highlightsOf(sentences, ["Fresh bread", "Order bread from the corner bakery. Pick it up on your way. Pay ahead and skip the queue."])).toEqual([]);
    expect(highlightsOf("• One thing here\n• Another thing", [])).toEqual([]);
  });

  it("262.8 doesn't break a sentence after a title, and leaves slogans out of the highlights", () => {
    expect(sentencesOf("Led by Dr. Adam Bedo, e.g. for ADC. Learn more! A. Smith teaches.")).toEqual(["Led by Dr. Adam Bedo, e.g. for ADC.", "Learn more!", "A. Smith teaches."]);
    // Bedo Pro's own description: one sentence and a slogan, so no highlights section.
    const bedo =
      "Welcome to Bedo Pro – Your Gateway to Excellence in Dental Education. Our educational programs are led by Australian-registered dental professionals under the guidance of Dr. Adam Bedo, bringing extensive experience into ADC examination preparation. Your Dental Career. Your Success. Prepare with purpose. Achieve excellence.";
    expect(highlightsOf(bedo, ["Bedo Pro", "Your journey to ADC success starts here."])).toEqual([]);
    expect(highlightsOf(`${bedo} Watch video lessons from clinicians. Sit timed mock exams like the real one.`, ["Bedo Pro"])).toEqual([
      "Welcome to Bedo Pro – Your Gateway to Excellence in Dental Education",
      "Watch video lessons from clinicians",
      "Sit timed mock exams like the real one",
    ]);
  });

  it("262.7 picks words on the app's colour that read, and the app's colour on white only where it reads", () => {
    expect(pageColors("#13294b")).toMatchObject({ brand: "#13294B", onBrand: "#FFFFFF", brandInk: "#13294B" });
    expect(pageColors("#F5C542")).toMatchObject({ onBrand: "#14121F", brandInk: "#14121F" });
    // An orange the app's own pages write on in white reads better in ink (under 4.5:1 in white).
    expect(contrast("#F59E0B", "#FFFFFF")).toBeLessThan(4.5);
    expect(pageColors("#F59E0B").onBrand).toBe("#14121F");
    expect(pageColors("not a colour").brand).toBe("#0E0D24");
    for (const color of ["#13294B", "#F5C542", "#F59E0B", "#2F5FD0", "#0F5F57", "#FF5A1F", "#E11D48", "#FFFFFF"]) {
      const { brand, onBrand, brandInk } = pageColors(color);
      expect(contrast(brand, onBrand), color).toBeGreaterThanOrEqual(4.5);
      expect(contrast(brandInk, "#FFFFFF"), color).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("262.7 sends /get alone to Yallapp's home, for good", async () => {
    const redirects = await nextConfig.redirects!();
    expect(redirects).toContainEqual({ source: "/get", destination: "/", permanent: true });
  });

  it("262.7 makes the QR code with the app's icon at level H, and the plain one at level M as before", () => {
    const url = "https://yallapp.com.tr/get/bedo-pro/open";
    const plain = encodeQr(url);
    const strong = encodeQr(url, "H");
    expect(encodeQr(url, "M")).toEqual(plain);
    expect(strong.version).toBeGreaterThan(plain.version);
    // The level in the format bits (bits 14 and 13, left of the top-left finder, masked with 0x5412): M is 00, H is 10.
    const level = (code: typeof plain) => ((Number(code.modules[8]![0]) ^ 1) << 1) | Number(code.modules[8]![1]);
    expect(level(plain)).toBe(0b00);
    expect(level(strong)).toBe(0b10);
  });

  it("checks the owner's texts: trimmed, empty languages left out, not too long", () => {
    expect(parseDownloadTexts({ headline_en: "  Flowers  today ", words_en: "", headline_ar: "", words_ar: "" })).toEqual({ ok: true, value: { texts: { en: { headline: "Flowers today", words: "" } } } });
    const long = parseDownloadTexts({ headline_tr: "x".repeat(91), words_tr: "y".repeat(401) });
    expect(long).toEqual({ ok: false, errors: { headline_tr: "A headline can be up to 90 characters.", words_tr: "The words can be up to 400 characters." } });
  });

  it("shows the latest ready build's real screenshots, the phone's own set first", async () => {
    const { app } = await shop();
    const build = (number: number, status: Build["status"], listing: object) => ({ number, status, variant: "app", storeListing: listing }) as unknown as Build;
    const builds = [
      build(3, "failed", { phoneScreenshots: ["f.png"] }),
      build(2, "ready", { phoneScreenshots: ["p1.png", "p2.png"], iphoneScreenshots: ["i1.png"], translations: [{ language: "ar", phoneScreenshots: ["ar1.png"] }] }),
    ];
    expect(screenshotsFor(app, builds, "en", "android")).toEqual(["p1.png", "p2.png"]);
    expect(screenshotsFor(app, builds, "en", "ios")).toEqual(["i1.png"]);
    expect(screenshotsFor(app, builds, "ar", "other")).toEqual(["ar1.png"]);
    const many = [build(1, "ready", { phoneScreenshots: Array.from({ length: 12 }, (_, i) => `${i}.png`) })];
    expect(screenshotsFor(app, many, "en", "other")).toHaveLength(SCREENSHOTS_MAX);
    expect(screenshotsFor({ ...app, phoneScreenshotIds: [], iphoneScreenshotIds: [] }, [], "en", "other")).toEqual([]);
  });
});

describe("262.4 the smart link", () => {
  it("knows the phone, sends it to its store, else shows the page", () => {
    expect(deviceOf("Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)")).toBe("ios");
    expect(deviceOf("Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X)")).toBe("ios");
    expect(deviceOf("Mozilla/5.0 (Linux; Android 14; Pixel 8)")).toBe("android");
    expect(deviceOf("Mozilla/5.0 (Windows NT 10.0; Win64; x64)")).toBe("other");
    expect(deviceOf("WhatsApp/2.23 A")).toBe("other");
    expect(deviceOf(null)).toBe("other");
    const both = { googlePlay: PLAY, appStore: APPLE };
    expect(storeFor("ios", both)).toBe(APPLE);
    expect(storeFor("android", both)).toBe(PLAY);
    expect(storeFor("other", both)).toBeNull();
    expect(storeFor("ios", { googlePlay: PLAY, appStore: null })).toBeNull();
    expect(wantsPage("page")).toBe(true);
    expect(wantsPage(undefined)).toBe(false);
    expect(downloadUrls("https://yallapp.com.tr/", "linden-shop")).toEqual({
      page: "https://yallapp.com.tr/get/linden-shop",
      preview: "https://yallapp.com.tr/get/linden-shop?view=page",
      open: "https://yallapp.com.tr/get/linden-shop/open",
      badge: "https://yallapp.com.tr/get/linden-shop/badge.svg",
      qrSvg: "https://yallapp.com.tr/get/linden-shop/qr.svg",
      qrPng: "https://yallapp.com.tr/get/linden-shop/qr.png",
    });
  });

  it("draws the QR code as a PNG on the server", () => {
    const png = qrPng(encodeQr("https://yallapp.com.tr/get/linden-shop/open"), 512);
    expect(png.subarray(0, 8)).toEqual(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
    const width = png.readUInt32BE(16);
    expect(width).toBeGreaterThanOrEqual(400);
    const idat = png.indexOf("IDAT");
    const length = png.readUInt32BE(idat - 4);
    expect(inflateSync(png.subarray(idat + 4, idat + 4 + length)).length).toBe((width + 1) * png.readUInt32BE(20));
  });
});

describe("262.5 sending the link", () => {
  const yallapp = () => new LogTextSender();
  const deps = (store: MemoryStore, patch: Partial<SendDeps> = {}): SendDeps & { mailed: { to: string; url: string; lang: string }[] } => {
    const mailed: { to: string; url: string; lang: string }[] = [];
    return {
      store,
      now: NOW,
      ownWhatsapp: null,
      yallappWhatsapp: yallapp(),
      mailAvailable: true,
      mail: async (_app, input) => void mailed.push(input),
      secret: "test-secret",
      baseUrl: "https://yallapp.com.tr",
      mailed,
      ...patch,
    };
  };
  const input = (app: App, value: string, patch: Partial<Parameters<typeof sendDownloadLink>[1]> = {}) => ({ app, slug: "linden-shop", name: "Linden Shop", value, lang: "en" as const, ip: "203.0.113.5", country: "TR", honeypot: "", ...patch });

  it("reads a number or an email", () => {
    expect(readRecipient("0544 673 19 42", "TR")).toEqual({ channel: "whatsapp", to: "+905446731942" });
    expect(readRecipient("+44 7911 123456", null)).toEqual({ channel: "whatsapp", to: "+447911123456" });
    expect(readRecipient("Ada@Example.COM", null)).toEqual({ channel: "email", to: "ada@example.com" });
    expect(readRecipient("not a number", "TR")).toBeNull();
    expect(readRecipient("ada@", null)).toBeNull();
    expect(HONEYPOT_FIELD).toBe("website");
  });

  it("offers WhatsApp only with a sender that can carry a link", () => {
    expect(linkChannels({ ownWhatsapp: null, yallappWhatsapp: null, mailAvailable: true })).toEqual({ whatsapp: false, email: true });
    expect(linkChannels({ ownWhatsapp: new LogTextSender(), yallappWhatsapp: null, mailAvailable: false })).toEqual({ whatsapp: true, email: false });
    // Yallapp's sign-in codes through WhatsApp's authentication template or a code gateway can't carry a link.
    expect(textSenderFrom({ kind: "whatsapp", accessToken: "t", phoneNumberId: "1", templateName: "code", language: "en" } as never)).toBeNull();
    expect(textSenderFrom({ kind: "webhook", url: "https://hook.test", secret: "s" } as never)).toBeNull();
    expect(textSenderFrom({ kind: "waabek", apiKey: "k", baseUrl: "https://waabek.test", instanceId: null })).not.toBeNull();
  });

  it("sends through the app's own number first, else Yallapp's, with no long number in the text", async () => {
    const { store, app } = await shop();
    const own = new LogTextSender();
    const d = deps(store, { ownWhatsapp: own });
    expect(await sendDownloadLink(d, input(app, "05446731942"))).toEqual({ ok: true, channel: "whatsapp" });
    expect(own.sent.get("+905446731942")).toBe(DOWNLOAD_WORDS.en.message("Linden Shop", "https://yallapp.com.tr/get/linden-shop"));
    expect(whatsappText("Shop 2024", "https://yallapp.com.tr/get/shop", "en")).not.toMatch(/\d{4}/);
    expect(DOWNLOAD_WORDS.ar.message("Linden Shop", "https://x.test/get/a")).toContain("https://x.test/get/a");

    const failing: TextSender = { send: async () => Promise.reject(new Error("down")) };
    const fallback = new LogTextSender();
    const errors = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(await sendDownloadLink(deps(store, { ownWhatsapp: failing, yallappWhatsapp: fallback }), input(app, "05446731943"))).toEqual({ ok: true, channel: "whatsapp" });
    expect(fallback.sent.has("+905446731943")).toBe(true);
    // The log never has the number.
    expect(errors.mock.calls.flat().join(" ")).not.toContain("5446731943");
    errors.mockRestore();
  });

  it("emails the link in the visitor's language", async () => {
    const { store, app } = await shop();
    const d = deps(store);
    expect(await sendDownloadLink(d, input(app, "ada@example.com", { lang: "tr" }))).toEqual({ ok: true, channel: "email" });
    expect(d.mailed).toEqual([{ to: "ada@example.com", url: "https://yallapp.com.tr/get/linden-shop", lang: "tr" }]);
    const email = appDownloadEmail({ appName: "Linden Shop", brand: "#1F6F5C", lang: "ar", logoUrl: null }, { url: "https://yallapp.com.tr/get/linden-shop" });
    expect(JSON.stringify(email)).toContain("https://yallapp.com.tr/get/linden-shop");
  });

  it("stops bots, keeps to the limits, and keeps no number or email", async () => {
    const { store, app } = await shop();
    const d = deps(store);
    // The hidden field: told it worked, nothing sent.
    expect(await sendDownloadLink(d, input(app, "ada@example.com", { honeypot: "https://spam.test" }))).toEqual({ ok: true, channel: null });
    expect(d.mailed).toHaveLength(0);
    expect(await sendDownloadLink(d, input(app, "nonsense"))).toEqual({ ok: false, error: "invalid" });
    expect(await sendDownloadLink(deps(store, { yallappWhatsapp: null }), input(app, "05446731942"))).toEqual({ ok: false, error: "unavailable" });
    // Once a day per number or email, for this app.
    expect((await sendDownloadLink(d, input(app, "bo@example.com"))).ok).toBe(true);
    expect(await sendDownloadLink(d, input(app, "BO@example.com", { ip: "203.0.113.6" }))).toEqual({ ok: false, error: "already_sent" });
    // Per visitor's address.
    for (let i = 0; i < 9; i += 1) await sendDownloadLink(d, input(app, `p${i}@example.com`));
    const limited = await sendDownloadLink(d, input(app, "late@example.com"));
    expect(limited).toMatchObject({ ok: false, error: "rate_limited" });
    // What the limits keep: hashes, never the address.
    const buckets = [...(store as unknown as { rateLimits: Map<string, unknown> }).rateLimits.keys()].join(" ");
    expect(buckets).not.toMatch(/example\.com|5446731942/);
    // Past the app's ID (a random UUID can hold "ada" itself): no part of the address.
    expect(recipientKey("s", app.id, "ada@example.com").replace(app.id, "")).not.toMatch(/ada|example/);
  });

  it("caps Yallapp's own WhatsApp sender per app per day", async () => {
    const { store, app } = await shop();
    const d = deps(store);
    let sent = 0;
    for (let i = 0; i < YALLAPP_WHATSAPP_PER_APP_PER_DAY + 1; i += 1) {
      const result = await sendDownloadLink(d, input(app, `+90544600${String(i).padStart(4, "0")}`, { ip: `198.51.100.${i % 250}` }));
      if (result.ok) sent += 1;
      else expect(result).toEqual({ ok: false, error: "unavailable" });
    }
    expect(sent).toBe(YALLAPP_WHATSAPP_PER_APP_PER_DAY);
    // The app's own number has no such cap.
    const own = new LogTextSender();
    expect(await sendDownloadLink(deps(store, { ownWhatsapp: own }), input(app, "+905449999999", { ip: "198.51.100.251" }))).toEqual({ ok: true, channel: "whatsapp" });
  });

  it("sends WABEK plain text, not a code", async () => {
    const fetcher = vi.fn<(url: string, init?: RequestInit) => Promise<Response>>(async () => new Response(JSON.stringify({ success: true }), { status: 200 }));
    const sender = waabekTextSender({ kind: "waabek", apiKey: "key", baseUrl: "https://waabek.test", instanceId: "inst" }, fetcher as never);
    await sender.send({ phone: "+905446731942", text: "Get Linden Shop: https://yallapp.com.tr/get/linden-shop", key: "k1" });
    const [url, init] = fetcher.mock.calls[0]!;
    expect(url).toBe("https://waabek.test/api/v1/send");
    expect(JSON.parse(String(init?.body))).toEqual({ to: "905446731942", message: "Get Linden Shop: https://yallapp.com.tr/get/linden-shop", instance_id: "inst" });
    expect((init?.headers as Record<string, string>)["idempotency-key"]).toBe("k1");
    const refused = waabekTextSender({ kind: "waabek", apiKey: "key", baseUrl: "https://waabek.test", instanceId: null }, (async () => new Response(JSON.stringify({ success: false, code: "rate_limited" }), { status: 429 })) as never);
    await expect(refused.send({ phone: "+905446731942", text: "x", key: "k2" })).rejects.toThrow(/429/);
  });
});

describe("262.6 the badge and its HTML", () => {
  const links = { googlePlay: PLAY, appStore: APPLE };

  it("is an SVG in the app's colour with its name, in the language asked", () => {
    const svg = badgeSvg({ name: "Linden Shop", colour: "#1F6F5C", lang: "en", links });
    expect(svg).toMatch(/^<svg[^>]+xmlns="http:\/\/www.w3.org\/2000\/svg"/);
    expect(svg).toContain("#1F6F5C");
    expect(svg).toContain("Linden Shop");
    expect(svg).toContain("Get the app");
    expect(svg).not.toMatch(/<script|on\w+=/i);
    const ar = badgeSvg({ name: "Linden Shop", colour: "#1F6F5C", lang: "ar", links });
    expect(ar).toContain(DOWNLOAD_WORDS.ar.badgeLine);
    // A right-to-left line starts at its right, inside the badge: anchored by its end it ran out of it.
    expect(ar).toContain('text-anchor="start" direction="rtl"');
    expect(Number(/<text x="(\d+)"/.exec(ar)![1])).toBeLessThan(Number(/width="(\d+)"/.exec(ar)![1]));
    expect(badgeSvg({ name: "<b>&", colour: "#1F6F5C", lang: "en", links })).not.toContain("<b>");
    expect(badgeSize("Linden Shop", "en", links).height).toBe(BADGE_HEIGHT);
    expect(badgeName("A very long app name that goes on and on").length).toBeLessThanOrEqual(26);
  });

  it("gives a snippet that links the badge to the page", () => {
    const snippet = embedSnippet({ pageUrl: "https://yallapp.com.tr/get/linden-shop", badgeUrl: "https://yallapp.com.tr/get/linden-shop/badge.svg", name: "Linden Shop", lang: "tr", links });
    expect(snippet).toMatch(/^<a href="https:\/\/yallapp.com.tr\/get\/linden-shop\?lang=tr"[^>]*><img src="https:\/\/yallapp.com.tr\/get\/linden-shop\/badge.svg\?lang=tr" alt="[^"]+" width="\d+" height="56"/);
  });
});
