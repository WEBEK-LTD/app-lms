import { generateKeyPairSync } from "node:crypto";
import { createElement, type ComponentProps } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/app/actions/publishing", () => ({ connectPlayAction: async () => ({}) }));

import { PlayAuto } from "@/app/dashboard/publishing/play-auto";
import { DashboardI18n } from "@/components/dashboard-i18n";
import { dashboardMessages, knownEnglish, knownTranslator } from "@/i18n/dashboard";
import { richTags } from "@/i18n/rich";
import { newApp } from "@/lib/app/setup";
import type { App, PublishingRequest, PublishingStatus } from "@/lib/data/types";
import { checkPlayKey, PLAY_CHECK_TEXT, playAutoState, type PlayAutoState } from "@/lib/publishing/play-auto";
import { NOW } from "./helpers";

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

describe("283.7 where it stands", () => {
  it("asks a client who publishes the app to connect once it is on Google Play, and never one whose app our team publishes", () => {
    const self = app({ publishingMode: "self" });
    expect(playAutoState(self, null, null)).toBe("first");
    expect(playAutoState(self, request("in_review"), null)).toBe("first");
    expect(playAutoState(self, request("live"), null)).toBe("connect");
    expect(playAutoState({ ...self, googlePlayKeyEncrypted: "sealed" }, request("live"), null)).toBe("on");
    expect(playAutoState(app(), null, null)).toBe("team");
    expect(playAutoState(app(), request("live"), null)).toBe("team");
  });
});

describe("283.7 the card on Publishing", () => {
  const render = (lang: (typeof LANGS)[number], state: PlayAutoState) => {
    const props: ComponentProps<typeof DashboardI18n> = {
      lang,
      messages: dashboardMessages(lang),
      knownEnglish: lang === "en" ? {} : knownEnglish(),
      children: createElement(PlayAuto, { state, released: state !== "first", account: state === "on" ? "up@shop.iam.gserviceaccount.com" : null }),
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

  it("asks a client whose app our team publishes for nothing: no key, no file, no button", () => {
    for (const lang of LANGS) {
      const auto = dashboardMessages(lang).publishing.auto;
      for (const state of ["team", "shared"] as const) {
        const html = render(lang, state);
        expect(html).not.toContain("<form");
        expect(html).not.toContain("<details");
        expect(html.match(/<li /g) ?? []).toHaveLength(state === "team" ? 3 : 0);
      }
      expect(render(lang, "team")).toContain(auto.team);
      expect(render(lang, "shared")).toContain(auto.on);
    }
  });

  it("is worded in English, Arabic and Turkish, Google's answers included", () => {
    const en = dashboardMessages("en").publishing.auto;
    for (const lang of ["ar", "tr"] as const) {
      const auto = dashboardMessages(lang).publishing.auto;
      for (const key of Object.keys(en) as (keyof typeof en)[]) {
        expect(auto[key], `${lang} ${key}`).not.toBe(en[key]);
        expect(richTags(auto[key]), `${lang} ${key}`).toEqual(richTags(en[key]));
      }
      const k = knownTranslator(lang);
      for (const text of Object.values(PLAY_CHECK_TEXT)) expect(k(text), text).not.toBe(text);
    }
  });
});
