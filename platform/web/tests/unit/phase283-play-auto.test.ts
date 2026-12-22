import { generateKeyPairSync } from "node:crypto";
import { createElement, type ComponentProps } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/app/actions/publishing", () => ({ connectPlayAction: async () => ({}) }));

import { PlayAuto } from "@/app/dashboard/publishing/play-auto";
import { DashboardI18n } from "@/components/dashboard-i18n";
import { dashboardMessages, getDashT, knownEnglish, knownTranslator } from "@/i18n/dashboard";
import { richTags } from "@/i18n/rich";
import { newApp } from "@/lib/app/setup";
import { applyPipelineStatus } from "@/lib/builds/pipeline";
import { CONNECT_PLAY_MESSAGE, NO_PLAY_KEY_MESSAGE } from "@/lib/builds/play-key";
import { PREFLIGHT_TEXT, preflightChecks } from "@/lib/builds/preflight";
import { MemoryStore } from "@/lib/data/memory";
import type { App, Build, PublishingRequest, PublishingStatus } from "@/lib/data/types";
import { checkPlayKey, PLAY_CHECK_TEXT, playAutoState, teamUploadsUpdates, type PlayAutoState } from "@/lib/publishing/play-auto";
import { choosePublishingMode } from "@/lib/publishing/service";
import { KEY, NOW } from "./helpers";

const LANGS = ["en", "ar", "tr"] as const;
const { privateKey } = generateKeyPairSync("rsa", { modulusLength: 2048, privateKeyEncoding: { type: "pkcs8", format: "pem" }, publicKeyEncoding: { type: "spki", format: "pem" } });
const account = (patch: Record<string, unknown> = {}) =>
  JSON.stringify({ type: "service_account", client_email: "up@shop.iam.gserviceaccount.com", private_key: privateKey, token_uri: "https://oauth2.googleapis.com/token", ...patch });

/** Google: the token, then what it answers when the edit is opened. */
function google(answer: { status: number; body?: unknown }, token = 200) {
  const calls: string[] = [];
  const fetcher = (async (input: string, init: RequestInit = {}) => {
    calls.push(`${init.method ?? "GET"} ${input}`);
    if (input.includes("oauth2")) return new Response(JSON.stringify(token === 200 ? { access_token: "t" } : { error: "invalid_grant" }), { status: token });
    if (init.method === "DELETE") return new Response(null, { status: 204 });
    return new Response(JSON.stringify(answer.body ?? {}), { status: answer.status });
  }) as unknown as typeof fetch;
  return { fetcher, calls };
}

const app = (patch: Partial<App> = {}): App => ({ ...newApp("client-1", null, NOW, "store"), androidPackage: "com.rose.shop", publishingDoneAt: NOW, publishingMode: "managed", ...patch });
const request = (status: PublishingStatus) => ({ android: { status } }) as unknown as PublishingRequest;

describe("283.7 the key is checked with Google when it's saved", () => {
  const check = (g: ReturnType<typeof google>, json = account()) => checkPlayKey(g.fetcher, json, "com.rose.shop", NOW);

  it("opens an edit on the app and throws it away: nothing changes on Google Play", async () => {
    const g = google({ status: 200, body: { id: "e1" } });
    expect(await check(g)).toBe("ok");
    const edits = "https://androidpublisher.googleapis.com/androidpublisher/v3/applications/com.rose.shop/edits";
    expect(g.calls).toEqual(["POST https://oauth2.googleapis.com/token", `POST ${edits}`, `DELETE ${edits}/e1`]);
  });

  it("says which step is missing", async () => {
    expect(await check(google({ status: 403, body: { error: { details: [{ reason: "SERVICE_DISABLED" }] } } }))).toBe("api_off");
    expect(await check(google({ status: 403, body: { error: { message: "The caller does not have permission" } } }))).toBe("no_access");
    expect(await check(google({ status: 404 }))).toBe("not_found");
    expect(await check(google({ status: 503 }))).toBe("unreachable");
    expect(await check(google({ status: 200 }, 400))).toBe("key_refused");
    expect(await checkPlayKey((async () => Promise.reject(new TypeError("fetch failed"))) as unknown as typeof fetch, account(), "com.rose.shop", NOW)).toBe("unreachable");
  });

  it("never sends anything to a server that isn't Google's, nor with an unreadable key", async () => {
    for (const json of [account({ token_uri: "https://evil.example/token" }), account({ token_uri: "http://oauth2.googleapis.com/token" }), account({ private_key: "nope" })]) {
      const g = google({ status: 200 });
      expect(await check(g, json)).toBe("key_refused");
      expect(g.calls).toEqual([]);
    }
  });
});

describe("283.7 when the client is asked to connect", () => {
  it("once the app is on Google Play and has no key, whoever published it", () => {
    expect(playAutoState(app(), null)).toBe("first");
    expect(playAutoState(app(), request("in_review"))).toBe("first");
    expect(playAutoState(app(), request("live"))).toBe("connect");
    expect(playAutoState(app({ googlePlayKeyEncrypted: "sealed" }), request("live"))).toBe("on");
    expect(teamUploadsUpdates(app(), request("live"))).toBe(true);
    expect(teamUploadsUpdates(app({ publishingMode: "self" }), request("live"))).toBe(false);
    expect(teamUploadsUpdates(app({ googlePlayKeyEncrypted: "sealed" }), request("live"))).toBe(false);
  });

  async function finish(status: PublishingStatus | null, patch: Partial<App> = {}) {
    const store = new MemoryStore();
    const a = app(patch);
    await store.createApp(a);
    if (status) {
      await choosePublishingMode(store, { client: { id: a.clientId }, user: { id: "u" }, app: a } as never, "managed", NOW).catch(() => undefined);
      const saved = await store.getPublishingRequest(a.id);
      expect(saved).not.toBeNull();
      await store.savePublishingRequest({ ...saved!, android: { ...saved!.android, status } });
    }
    const build = {
      id: "0f8e5a52-6c1b-4c39-9d7e-000000000001", clientId: a.clientId, appId: a.id, number: 1, versionName: "1.0.1", versionCode: 2, status: "building",
      stages: { queued: "done", android: "running", ios: "skipped", upload_play: "pending", upload_testflight: "skipped" },
      config: {}, storeListing: {}, autoPublish: true, artifacts: [], message: null, logUrl: null, createdAt: NOW, startedAt: NOW, finishedAt: null, updatedAt: NOW,
    } as unknown as Build;
    await store.createBuild(build, { exclusive: false } as never).catch(() => undefined);
    const result = await applyPipelineStatus(store, build, { status: "ready", stages: { android: "done", upload_play: "skipped" }, message: null }, NOW);
    if (!result.ok) throw new Error(result.message);
    return result.build.message;
  }

  it("a build says so too, only for an app of ours that is on Google Play", async () => {
    expect(await finish("live")).toBe(CONNECT_PLAY_MESSAGE);
    expect(await finish("in_review")).toBeNull();
    expect(await finish(null)).toBeNull();
    expect(await finish(null, { publishingMode: "self" })).toBe(NO_PLAY_KEY_MESSAGE);
  });

  it("the checks before a build link to the steps", async () => {
    const deps = { readAsset: async () => null, key: KEY };
    const play = async (connectPlay: boolean) => (await preflightChecks(deps, app(), { ios: false, autoPublish: true, connectPlay })).find((c) => c.key === "play_key");
    expect(await play(true)).toMatchObject({ level: "warning", message: PREFLIGHT_TEXT.connectPlay, link: "/dashboard/publishing#h-play-auto" });
    expect(await play(false)).toBeUndefined();
  });
});

describe("283.7 the card on Publishing", () => {
  const render = (lang: (typeof LANGS)[number], state: PlayAutoState) => {
    const props: ComponentProps<typeof DashboardI18n> = {
      lang,
      messages: dashboardMessages(lang),
      knownEnglish: lang === "en" ? {} : knownEnglish(),
      children: createElement(PlayAuto, { state, account: state === "on" ? "up@shop.iam.gserviceaccount.com" : null }),
    };
    return renderToStaticMarkup(createElement(DashboardI18n, props));
  };

  it("explains it in three steps, with the key's numbered steps open once the app is on Google Play", () => {
    for (const lang of LANGS) {
      const auto = dashboardMessages(lang).publishing.auto;
      const html = render(lang, "connect");
      expect(html).toContain('id="h-play-auto"');
      expect(html).toMatch(/<details[^>]* open=""/);
      expect(html.match(/<li /g)).toHaveLength(8);
      expect(html).toContain("Users and permissions");
      // The last step names this page's own button, not Setup's.
      expect(auto.step5).toContain(auto.connect);
      expect(render(lang, "first")).not.toMatch(/<details[^>]* open=""/);
    }
    const on = render("en", "on");
    expect(on).toContain("up@shop.iam.gserviceaccount.com");
    expect(on).toContain("Check the connection");
    expect(on.match(/<li /g)).toHaveLength(5);
  });

  it("is worded in English, Arabic and Turkish, Google's answers and the notices included", () => {
    const en = dashboardMessages("en").publishing.auto;
    for (const lang of ["ar", "tr"] as const) {
      const auto = dashboardMessages(lang).publishing.auto;
      for (const key of Object.keys(en) as (keyof typeof en)[]) {
        expect(auto[key], `${lang} ${key}`).not.toBe(en[key]);
        expect(richTags(auto[key]), `${lang} ${key}`).toEqual(richTags(en[key]));
      }
      const k = knownTranslator(lang);
      for (const text of [...Object.values(PLAY_CHECK_TEXT), CONNECT_PLAY_MESSAGE, PREFLIGHT_TEXT.connectPlay]) expect(k(text), text).not.toBe(text);
      expect(getDashT(lang)("emails.connectPlay", { url: "https://x" })).toContain("https://x");
    }
  });
});
