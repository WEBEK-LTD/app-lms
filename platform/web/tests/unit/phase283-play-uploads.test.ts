import { generateKeyPairSync } from "node:crypto";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/app/actions/admin-publishing", () => ({ connectPlayForAppAction: async () => ({}), markPlaySentAction: async () => ({}), savePublishingTeamNotesAction: async () => ({}), updatePublishingTrackAction: async () => ({}) }));

import { PlayKeyForm, PlaySentForm } from "@/app/admin/publishing/forms";
import { knownTranslator } from "@/i18n/dashboard";
import { newApp } from "@/lib/app/setup";
import { causeText, clientSeesFailureLog, failureExplanation } from "@/lib/builds/failures";
import { applyPipelineStatus, type PipelineStatusUpdate } from "@/lib/builds/pipeline";
import { uploadedToStore } from "@/lib/builds/retention";
import { keyContext } from "@/lib/builds/signing";
import { decrypt } from "@/lib/crypto/encryption";
import type { App, Build, BuildStages, PublishingRequest, PublishingStatus } from "@/lib/data/types";
import { PLAY_CHECK_TEXT, playKeyWait } from "@/lib/publishing/play-auto";
import { changePlayKey } from "@/lib/publishing/play-connect";
import { PLAY_NOTES, playWait, sentByHand, TEAM_NOTE, teamSendsPlay, toldTeam, versionsWaiting } from "@/lib/publishing/play-uploads";
import { notePlayUpload } from "@/lib/publishing/service";
import { newPublishingRequest } from "@/lib/publishing/steps";
import { KEY, NOW, setupClient } from "./helpers";

const { privateKey } = generateKeyPairSync("rsa", { modulusLength: 2048, privateKeyEncoding: { type: "pkcs8", format: "pem" }, publicKeyEncoding: { type: "spki", format: "pem" } });
const EMAIL = "up@rose-shop.iam.gserviceaccount.com";
const keyFile = (patch: Record<string, unknown> = {}) => JSON.stringify({ type: "service_account", client_email: EMAIL, private_key: privateKey, token_uri: "https://oauth2.googleapis.com/token", ...patch });

/** Google, answering the edit opened to check the key. */
const google = (status: number, token = 200) =>
  (async (input: string) => (String(input).includes("oauth2") ? new Response(JSON.stringify(token === 200 ? { access_token: "t" } : { error: "invalid_grant" }), { status: token }) : new Response("{}", { status }))) as unknown as typeof fetch;

function form(values: Record<string, string>, file?: string): FormData {
  const data = new FormData();
  for (const [key, value] of Object.entries(values)) data.set(key, value);
  if (file !== undefined) data.set("googlePlayFile", new File([file], "key.json", { type: "application/json" }));
  return data;
}

const aab = [{ kind: "aab" as const, url: "https://files.yallapp.com.tr/builds/x/app.aab" }];
let number = 0;
function build(patch: Partial<Build> & { stages?: BuildStages } = {}): Build {
  number += 1;
  return {
    id: `0f8e5a52-6c1b-4c39-9d7e-${String(number).padStart(12, "0")}`,
    clientId: "client-1",
    appId: "app-1",
    number,
    versionName: `1.0.${number}`,
    versionCode: number,
    status: "ready",
    stages: { queued: "done", android: "done", ios: "skipped", upload_play: "skipped", upload_testflight: "skipped" },
    config: {} as Build["config"],
    storeListing: { storeTitle: "", shortDescription: "", fullDescription: "", supportEmail: "", privacyUrl: "" },
    autoPublish: true,
    artifacts: aab,
    message: null,
    logUrl: null,
    createdAt: NOW,
    startedAt: NOW,
    finishedAt: NOW,
    updatedAt: NOW,
    ...patch,
  };
}
const upload = (status: BuildStages["upload_play"]): BuildStages => ({ queued: "done", android: "done", ios: "skipped", upload_play: status, upload_testflight: "skipped" });

describe("283.9 an app's own Google Play key, saved by the client or by our team", () => {
  async function shop() {
    const { store, client } = await setupClient();
    const app: App = { ...newApp(client.id, null, NOW, "store"), androidPackage: "com.rose.shop", publishingMode: "managed" };
    await store.createApp(app);
    const change = async (data: FormData, fetcher: typeof fetch = google(200)) => changePlayKey({ store, key: KEY, now: NOW, fetcher }, (await store.getAppById(app.id))!, data);
    return { store, app, change, saved: async () => (await store.getAppById(app.id))! };
  }

  it("is kept encrypted once Google opened the app with it, and the history names whose key it is, never the key", async () => {
    const { app, change, saved } = await shop();
    const { result, change: noted } = await change(form({ intent: "save" }, keyFile()));
    expect(result).toEqual({ ok: true, message: PLAY_CHECK_TEXT.ok });
    const now = await saved();
    expect(now.googlePlayClientEmail).toBe(EMAIL);
    expect(now.googlePlayKeyEncrypted).not.toContain("PRIVATE KEY");
    expect(JSON.parse(decrypt(now.googlePlayKeyEncrypted!, KEY, keyContext.googlePlay(app.id))).client_email).toBe(EMAIL);
    expect(noted).toEqual({ summary: "Connected Google Play for automatic updates", before: { serviceAccount: null }, after: { serviceAccount: EMAIL } });
    expect(JSON.stringify([result, noted])).not.toContain("PRIVATE KEY");
  });

  it("is kept when only a step is left, with the step; a refused key or another file isn't", async () => {
    const waiting = await shop();
    expect((await waiting.change(form({ intent: "save" }, keyFile()), google(403))).result).toEqual({ ok: false, message: PLAY_CHECK_TEXT.no_access });
    expect((await waiting.saved()).googlePlayClientEmail).toBe(EMAIL);
    expect(playKeyWait(await waiting.saved())).toBe("no_access");
    // Google not answering says nothing new about the key.
    expect(await waiting.change(form({ intent: "check" }), google(503))).toMatchObject({ result: { message: PLAY_CHECK_TEXT.unreachable }, answered: false });
    expect(playKeyWait(await waiting.saved())).toBe("no_access");
    // Asked again once the invitation is accepted.
    expect(await waiting.change(form({ intent: "check" }))).toEqual({ result: { ok: true, message: PLAY_CHECK_TEXT.ok }, change: null, answered: true });
    expect(playKeyWait(await waiting.saved())).toBeNull();
    // Taken out of Play Console later: it says so again.
    await waiting.change(form({ intent: "check" }), google(403));
    expect(playKeyWait(await waiting.saved())).toBe("no_access");

    const refused = await shop();
    expect((await refused.change(form({ intent: "save" }, keyFile()), google(200, 400))).result).toEqual({ errors: { googlePlayFile: PLAY_CHECK_TEXT.key_refused } });
    for (const [file, words] of [["not json", "valid JSON"], [JSON.stringify({ type: "authorized_user" }), "service account key"], ["x".repeat(20_001), "valid JSON"]] as const) {
      expect((await refused.change(form({ intent: "save" }, file))).result.errors!.googlePlayFile).toContain(words);
    }
    expect((await refused.change(form({ intent: "save" }))).result.errors!.googlePlayFile).toBe("Upload the .json key first.");
    expect((await refused.change(form({ intent: "check" }))).result.message).toBe("Upload the .json key first.");
    expect((await refused.saved()).googlePlayKeyEncrypted).toBeNull();
  });

  it("is removed when asked", async () => {
    const { change, saved } = await shop();
    await change(form({ intent: "save" }, keyFile()));
    expect((await change(form({ intent: "remove" }))).change).toEqual({ summary: "Removed the Google Play key", before: { serviceAccount: EMAIL }, after: { serviceAccount: null } });
    expect(await saved()).toMatchObject({ googlePlayKeyEncrypted: null, googlePlayClientEmail: null });
    // Nothing to remove: nothing to note.
    expect((await change(form({ intent: "remove" }))).change).toBeNull();
  });

  it("has its steps on the team's page, open once the app is on Google Play, and none once connected", () => {
    const show = (patch: Partial<Parameters<typeof PlayKeyForm>[0]> = {}) => renderToStaticMarkup(createElement(PlayKeyForm, { appId: "app-1", account: null, wait: null, packageName: "com.rose.shop", due: false, disabled: false, ...patch }));
    expect(show()).toContain('data-play-key="off"');
    expect(show().match(/<li>/g)).toHaveLength(5);
    expect(show()).not.toMatch(/<details[^>]* open=""/);
    expect(show({ due: true })).toMatch(/data-play-key="due"[\s\S]*<details open=""/);
    // Google's answers name the steps by number: 1 the API, 3 the key, 4 the invitation.
    const steps = show().split("<li>").slice(1);
    expect(steps[0]).toContain("Google Play Android Developer API");
    expect(steps[2]).toContain("JSON");
    expect(steps[3]).toContain("Users and permissions");
    expect(steps[3]).toContain("com.rose.shop");
    const on = show({ account: EMAIL });
    expect(on).toContain('data-play-key="on"');
    expect(on).toContain(EMAIL);
    expect(on).not.toContain("<li>");
    // Saved, but Google doesn't let it in yet: the step that's left, and not "connected".
    const waiting = show({ account: EMAIL, wait: PLAY_CHECK_TEXT.no_access });
    expect(waiting).toContain('data-play-key="waiting"');
    expect(waiting).toContain("one step left");
    expect(waiting).toContain(PLAY_CHECK_TEXT.no_access);
    expect(waiting).toContain("Check the connection");
    expect(waiting).toMatch(/<details open=""/);
    expect(waiting).not.toContain("· connected");
    // Without the right to manage publishing: read only.
    expect(show({ disabled: true })).not.toContain("<button");
  });
});

describe("283.11 the versions that wait for our team on Google Play", () => {
  const request = (status: PublishingStatus, mode: PublishingRequest["mode"] = "managed"): PublishingRequest => {
    const made = newPublishingRequest({ id: "app-1", clientId: "client-1" }, mode, NOW);
    return { ...made, android: { ...made.android, status } };
  };

  it("only for an app our team publishes, once the client's Google Play account is open to us", () => {
    const managed = { publishingMode: "managed" as const };
    expect(teamSendsPlay(managed, request("accounts_ready"))).toBe(true);
    expect(teamSendsPlay(managed, request("live"))).toBe(true);
    expect(teamSendsPlay(managed, request("waiting_client"))).toBe(false);
    expect(teamSendsPlay(managed, null)).toBe(false);
    expect(teamSendsPlay({ publishingMode: "self" }, request("live", "self"))).toBe(false);
  });

  it("made without a key, not taken by Google, or left there as a draft", () => {
    expect(playWait(build())).toBe("skipped");
    expect(playWait(build({ stages: upload("failed") }))).toBe("failed");
    expect(playWait(build({ stages: upload("done"), release: { androidRollout: 1, iosPhased: false, play: { track: "production", status: "draft" } } }))).toBe("draft");
    expect(playWait(build({ stages: upload("done") }))).toBeNull();
    expect(playWait(build({ status: "failed" }))).toBeNull();
    expect(playWait(build({ status: "building", stages: { ...upload("running") } }))).toBeNull();
    // The iPhone app alone, or a build whose files are gone.
    expect(playWait(build({ stages: { ...upload("skipped"), android: "skipped" }, artifacts: [] }))).toBeNull();
    expect(playWait(build({ artifacts: [] }))).toBeNull();
  });

  it("lists the newest version of the app and of its courier app, not the ones a newer version replaced", () => {
    const old = build();
    const sent = build({ stages: upload("done") });
    expect(versionsWaiting([sent, old])).toEqual([]);
    const next = build();
    const courier = build({ variant: "courier" });
    const broken = build({ status: "failed", stages: { ...upload("skipped"), android: "failed" }, artifacts: [] });
    expect(versionsWaiting([broken, courier, next, sent, old]).map((v) => [v.build.id, v.wait])).toEqual([
      [courier.id, "skipped"],
      [next.id, "skipped"],
    ]);
  });

  it("marked as sent, the build reads as uploaded, without what the job said before", () => {
    const failed = build({ stages: upload("failed"), message: `${PLAY_NOTES[0]} No iOS app in this build.`, failure: { code: "play_permission", stage: "upload_play" } });
    const sent = { ...failed, ...sentByHand(failed) };
    expect(playWait(sent)).toBeNull();
    expect(uploadedToStore(sent, "android")).toBe(true);
    expect(sent).toMatchObject({ message: "No iOS app in this build.", failure: null, release: { play: { track: "production", status: "completed" } } });

    const draft = build({ stages: upload("done"), message: PLAY_NOTES[1]!, release: { androidRollout: 1, iosPhased: true, play: { track: "production", status: "draft" } } });
    const out = { ...draft, ...sentByHand(draft) };
    expect(playWait(out)).toBeNull();
    expect(out.message).toBeNull();
    expect(out.release).toEqual({ androidRollout: 1, iosPhased: true, play: { track: "production", status: "completed" } });
    // The owner keeps updates in internal testing; an iPhone problem of the same build stays.
    const internal = build({ release: { androidRollout: null, iosPhased: false }, failure: { code: "ios_signing", stage: "ios" } });
    expect(sentByHand(internal)).toMatchObject({ release: { play: { track: "internal" } }, failure: { code: "ios_signing" } });
    // Marked after the client was told that our team does it.
    const told = { ...failed, ...toldTeam(failed) };
    expect(sentByHand(told)).toMatchObject({ message: "No iOS app in this build.", failure: null });
    // The job's own sentences, word for word.
    const job = readFileSync(new URL("../../../../build/scripts/android.sh", import.meta.url), "utf8");
    for (const note of PLAY_NOTES) expect(job).toContain(`MESSAGE="${note}"`);
  });

  it("is emailed to the team when the build finishes, for a paid app our team publishes", async () => {
    const { store, client } = await setupClient();
    const app: App = { ...newApp(client.id, null, NOW, "store"), appName: "Rose", androidPackage: "com.rose.shop", publishingMode: "managed" };
    await store.createApp(app);
    const mine = (patch: Partial<Build> = {}) => build({ appId: app.id, clientId: client.id, ...patch });
    let after: Build | null = null;
    const told = async (made: Build, now = NOW, mail = true) => {
      const events: string[] = [];
      after = await notePlayUpload(store, made, now, (async (key: string, _to: string, values: Record<string, string>) => {
        if (!mail) throw new Error("no mail server");
        if (key === "publishing_request") events.push(values.event!);
      }) as never);
      return [...new Set(events)];
    };
    const asked = newPublishingRequest(app, "managed", NOW);
    // The client hasn't let us into their Google Play account yet: nothing to upload to.
    await store.savePublishingRequest(asked);
    expect(await told(mine())).toEqual([]);
    await store.savePublishingRequest({ ...asked, android: { ...asked.android, status: "live" } });
    // The license of this client with one app is this app's.
    const active = (await store.getLicenseForApp(client.id, app.id)) !== null;
    expect(active).toBe(true);
    const ready = mine();
    expect(await told(ready)).toEqual([`has a new version, ${ready.versionName}, that is ready for Google Play: upload it by hand, its file is in Admin › Publishing`]);
    // Its client reads that our team does it, in place of what to do about it.
    expect(after!.message).toBe(TEAM_NOTE);
    const failed = mine({ stages: upload("failed"), message: `${PLAY_NOTES[0]} No iOS app in this build.`, failure: { code: "play_permission", stage: "upload_play", log: "403" } });
    expect((await told(failed))[0]).toContain("didn't reach Google Play (the upload failed)");
    expect(after).toMatchObject({ message: `${TEAM_NOTE} No iOS app in this build.`, failure: { code: "play_permission", stage: "upload_play", team: true } });
    expect(failureExplanation(after!)).toBeNull();
    expect(clientSeesFailureLog(after!)).toBe(false);
    // Our team still sees why, and the version still waits for it.
    expect(causeText(after!.failure)!.text).toContain("Google Play refused the upload");
    expect(playWait(after!)).toBe("failed");
    // The email didn't go: the client isn't told that the team knows.
    const silent = mine();
    expect(await told(silent, NOW, false)).toEqual([]);
    expect(after).toBe(silent);
    // It went by itself, didn't finish, or the plan ended: nobody is told.
    expect(await told(mine({ stages: upload("done") }))).toEqual([]);
    expect(await told(mine({ status: "failed" }))).toEqual([]);
    expect(await told(mine(), new Date("2030-01-01T00:00:00Z"))).toEqual([]);
  });

  it("says it in the client's language", () => {
    for (const lang of ["ar", "tr"] as const) expect(knownTranslator(lang)(TEAM_NOTE)).not.toBe(TEAM_NOTE);
  });

  it("a build's upload tells whether the key works, for the pages to say", async () => {
    const { store, client } = await setupClient();
    const app: App = { ...newApp(client.id, null, NOW, "store"), androidPackage: "com.rose.shop", publishingMode: "self", googlePlayKeyEncrypted: "sealed", googlePlayClientEmail: EMAIL };
    await store.createApp(app);
    const run = async (upload: "done" | "failed", failure?: PipelineStatusUpdate["failure"]) => {
      const made = build({ appId: app.id, clientId: client.id, status: "building", release: { androidRollout: 1, iosPhased: false }, stages: { queued: "done", android: "done", ios: "skipped", upload_play: "running", upload_testflight: "skipped" } });
      await store.createBuild(made);
      expect((await applyPipelineStatus(store, made, { status: "ready", stages: { upload_play: upload }, ...(failure ? { failure } : {}) }, NOW)).ok).toBe(true);
      return (await store.getAppById(app.id))!;
    };
    expect(playKeyWait(await run("failed", { code: "play_permission", stage: "upload_play" }))).toBe("no_access");
    const worked = await run("done");
    expect(playKeyWait(worked)).toBeNull();
    // With the release this upload started.
    expect(worked.rollout?.android).toMatchObject({ status: "completed" });
  });

  it("asks before marking a version as sent", () => {
    const html = renderToStaticMarkup(createElement(PlaySentForm, { appId: "app-1", buildId: "b-1", name: "Rose", version: "1.0.3" }));
    expect(html).toContain('name="buildId" value="b-1"');
    expect(html).toContain("Sent to Google Play");
  });
});
