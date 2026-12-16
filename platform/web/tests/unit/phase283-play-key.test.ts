import { createElement, type ComponentProps } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { PLAY_KEY_GUIDE, PLAY_KEY_STEPS, PlayKeySteps } from "@/app/dashboard/setup/play-key-steps";
import { DashboardI18n } from "@/components/dashboard-i18n";
import { LOCALIZED } from "@/content/localized";
import { docBySlug } from "@/content/docs";
import { dashboardMessages, getDashT, knownEnglish, knownTranslator } from "@/i18n/dashboard";
import { richTags } from "@/i18n/rich";
import { newApp } from "@/lib/app/setup";
import { applyPipelineStatus } from "@/lib/builds/pipeline";
import { NO_PLAY_KEY_MESSAGE, missesPlayKey, skippedForNoPlayKey, withNoPlayKeyMessage } from "@/lib/builds/play-key";
import { PREFLIGHT_TEXT, preflightChecks } from "@/lib/builds/preflight";
import { headingId, inlineText, parseMarkdown } from "@/lib/content/markdown";
import { MemoryStore } from "@/lib/data/memory";
import { DEFAULT_HOSTED_SETTINGS, type App, type Build } from "@/lib/data/types";
import { KEY, NOW } from "./helpers";

const LANGS = ["en", "ar", "tr"] as const;
const NO_IOS = "No iOS app in this build: add your App Store Connect key in App setup › Publishing, on a plan with the iOS app.";

function app(patch: Partial<App> = {}): App {
  return {
    ...newApp("client-1", null, NOW, "store"),
    androidPackage: "com.rose.shop",
    iconAssetId: "icon",
    hostedSettings: { ...DEFAULT_HOSTED_SETTINGS, reviewAccount: { username: "review@rose.shop", passwordEncrypted: "sealed", notes: null, savedAt: NOW.toISOString() } },
    publishingDoneAt: NOW,
    publishingMode: "self",
    ...patch,
  };
}

function build(appId: string, patch: Partial<Build> = {}): Build {
  return {
    id: `0f8e5a52-6c1b-4c39-9d7e-${appId.replace(/-/g, "").slice(0, 12).padEnd(12, "0")}`,
    clientId: "client-1",
    appId,
    number: 1,
    versionName: "1.0.0",
    versionCode: 1,
    status: "building",
    stages: { queued: "done", android: "running", ios: "skipped", upload_play: "pending", upload_testflight: "skipped" },
    config: {} as Build["config"],
    storeListing: { storeTitle: "", shortDescription: "", fullDescription: "", supportEmail: "", privacyUrl: "" },
    autoPublish: true,
    artifacts: [],
    message: null,
    logUrl: null,
    createdAt: NOW,
    startedAt: NOW,
    finishedAt: null,
    updatedAt: NOW,
    ...patch,
  };
}

/** The Android job's final report (android.sh, then report.py): built, Google Play skipped. */
async function finish(a: App, b: Partial<Build> = {}, report: { message?: string | null; upload_play?: "skipped" | "done" } = {}) {
  const store = new MemoryStore();
  await store.createApp(a);
  const created = build(a.id, b);
  await store.createBuild(created, { exclusive: false } as never).catch(() => undefined);
  const result = await applyPipelineStatus(store, created, { status: "ready", stages: { android: "done", upload_play: report.upload_play ?? "skipped" }, message: report.message ?? null }, NOW);
  if (!result.ok) throw new Error(result.message);
  return result.build;
}

describe("283 the Google Play key's steps, next to its field", () => {
  it("are written in English, Arabic and Turkish, with Google's screen names kept as they are", () => {
    const en = dashboardMessages("en").setup;
    for (const lang of LANGS) {
      const setup = dashboardMessages(lang).setup;
      for (const key of ["playStepsTitle", "playStep1", "playStep2", "playStep3", "playStep4", "playStep5", "playStepsFirst", "playStepsGuide", "serviceAccountHint"] as const) {
        expect(setup[key].trim(), `${lang} ${key}`).not.toBe("");
        expect(richTags(setup[key]), `${lang} ${key}`).toEqual(richTags(en[key]));
        if (lang !== "en") expect(setup[key], `${lang} ${key}`).not.toBe(en[key]);
      }
      expect(setup.playStep1).toContain("Google Play Android Developer API");
      expect(setup.playStep1).toContain("APIs & Services › Library");
      expect(setup.playStep2).toContain("IAM & Admin › Service accounts");
      expect(setup.playStep3).toContain("Keys › Add key › Create new key");
      expect(setup.playStep4).toContain("Users and permissions");
      expect(setup.playStep4).toContain("Release apps to testing tracks");
      expect(setup.playStep4).toContain("Release to production, exclude devices, and use Play App Signing");
      expect(setup.playStep4).toContain("Manage store presence");
      // The submit button's own words, in the same language.
      expect(setup.playStep5).toContain(setup.saveFinish);
    }
    expect(PLAY_KEY_STEPS).toHaveLength(5);
  });

  it("show as a numbered list with the first-release note and the guide, open until a key is saved", () => {
    const render = (lang: (typeof LANGS)[number], open: boolean) => {
      const props: ComponentProps<typeof DashboardI18n> = { lang, messages: dashboardMessages(lang), knownEnglish: lang === "en" ? {} : knownEnglish(), children: createElement(PlayKeySteps, { open }) };
      return renderToStaticMarkup(createElement(DashboardI18n, props));
    };
    const html = render("en", true);
    expect(html).toMatch(/<details[^>]* open=""/);
    expect(html.match(/<li /g)).toHaveLength(5);
    expect(html).toContain("<b class=\"font-semibold text-midnight\">Google Play Android Developer API</b>");
    expect(html).toContain("Google wants your app&#x27;s very first release sent by hand in Play Console.");
    expect(html).toContain(`href="${PLAY_KEY_GUIDE}"`);
    expect(render("en", false)).not.toMatch(/<details[^>]* open=""/);
    expect(render("ar", true)).toContain('href="/ar/docs/google-play#let-us-upload-every-update"');
    expect(render("tr", true)).toContain('href="/tr/docs/google-play#let-us-upload-every-update"');
  });

  it("link to the guide's part on the key, with the same anchor in every language", () => {
    const bodies = { en: docBySlug("google-play")!.body, ar: LOCALIZED.ar.docs["google-play"]!.body!, tr: LOCALIZED.tr.docs["google-play"]!.body! };
    for (const [lang, body] of Object.entries(bodies)) {
      const ids = parseMarkdown(body).flatMap((b) => (b.t === "h" ? [b.id ?? headingId(inlineText(b.c))] : []));
      expect(ids, lang).toContain("let-us-upload-every-update");
      expect(body, lang).toContain("Google Play Android Developer API");
      expect(body, lang).toContain("Manage store presence");
    }
  });
});

describe("283 a build that skipped Google Play for lack of a key says so", () => {
  it("in an app that publishes itself without a key", async () => {
    const done = await finish(app());
    expect(done.status).toBe("ready");
    expect(done.message).toBe(NO_PLAY_KEY_MESSAGE);
    // First, then what the iOS job said.
    expect((await finish(app(), {}, { message: NO_IOS })).message).toBe(`${NO_PLAY_KEY_MESSAGE} ${NO_IOS}`);
    // An app that has never chosen (saved before the choice) publishes itself too.
    expect((await finish(app({ publishingMode: null }))).message).toBe(NO_PLAY_KEY_MESSAGE);
  });

  it("not for “Publish it for me”, an app with a key, an upload that ran, or a build that doesn't upload", async () => {
    expect((await finish(app({ publishingMode: "managed" }))).message).toBeNull();
    expect((await finish(app({ googlePlayKeyEncrypted: "sealed" }))).message).toBeNull();
    expect((await finish(app(), {}, { upload_play: "done" })).message).toBeNull();
    expect((await finish(app(), { autoPublish: false })).message).toBeNull();
    // Started for the iPhone only: no Android app, nothing to say about Google Play.
    const store = new MemoryStore();
    const a = app();
    await store.createApp(a);
    const iosOnly = build(a.id);
    const result = await applyPipelineStatus(store, iosOnly, { status: "ready", stages: { android: "skipped", upload_play: "skipped", ios: "done" }, message: null }, NOW);
    expect(result.ok && result.build.message).toBeNull();
  });

  it("decides it from who publishes and the key, once", () => {
    expect(missesPlayKey({ googlePlayKeyEncrypted: null, publishingMode: "self" })).toBe(true);
    expect(missesPlayKey({ googlePlayKeyEncrypted: null, publishingMode: "managed" })).toBe(false);
    expect(missesPlayKey({ googlePlayKeyEncrypted: "sealed", publishingMode: "self" })).toBe(false);
    expect(skippedForNoPlayKey({ autoPublish: true }, { android: "done", upload_play: "failed" }, { googlePlayKeyEncrypted: null, publishingMode: "self" })).toBe(false);
    expect(withNoPlayKeyMessage(`${NO_PLAY_KEY_MESSAGE} ${NO_IOS}`)).toBe(`${NO_PLAY_KEY_MESSAGE} ${NO_IOS}`);
    expect(withNoPlayKeyMessage("  ")).toBe(NO_PLAY_KEY_MESSAGE);
  });

  it("in the client's language, also next to the iOS job's words", () => {
    for (const lang of ["ar", "tr"] as const) {
      const k = knownTranslator(lang);
      const one = k(NO_PLAY_KEY_MESSAGE);
      expect(one, lang).not.toBe(NO_PLAY_KEY_MESSAGE);
      expect(one).toBe(getDashT(lang)("builds.known.playNoKey"));
      const both = k(`${NO_PLAY_KEY_MESSAGE} ${NO_IOS}`);
      expect(both).toBe(`${one} ${k(NO_IOS)}`);
      expect(k(NO_IOS)).not.toBe(NO_IOS);
      // A text that isn't all known stays as it is.
      expect(k(`${NO_PLAY_KEY_MESSAGE} Something else.`)).toBe(`${NO_PLAY_KEY_MESSAGE} Something else.`);
    }
    expect(getDashT("en")("builds.known.playNoKey")).toBe(NO_PLAY_KEY_MESSAGE);
  });
});

describe("283 the checks before a build warn without a Google Play key", () => {
  const deps = { key: KEY, readAsset: async () => null };
  const playKey = async (a: App, autoPublish = true) => (await preflightChecks(deps, a, { ios: false, autoPublish })).find((c) => c.key === "play_key");

  it("for an app that publishes itself, with where to add it", async () => {
    const check = await playKey(app());
    expect(check).toMatchObject({ level: "warning", message: PREFLIGHT_TEXT.playKeyMissing, link: "/dashboard/setup?step=publishing#h-play-key" });
    expect(PREFLIGHT_TEXT.playKeyMissing).toContain("No Google Play key: builds won't reach Google Play.");
    for (const lang of ["ar", "tr"] as const) expect(knownTranslator(lang)(PREFLIGHT_TEXT.playKeyMissing)).not.toBe(PREFLIGHT_TEXT.playKeyMissing);
  });

  it("not for “Publish it for me”, a saved key, a plan that doesn't upload, or a Publishing step not saved yet", async () => {
    expect(await playKey(app({ publishingMode: "managed" }))).toBeUndefined();
    expect(await playKey(app({ googlePlayKeyEncrypted: "sealed" }))).toBeUndefined();
    expect(await playKey(app(), false)).toBeUndefined();
    expect(await playKey(app({ publishingDoneAt: null }))).toBeUndefined();
  });
});
