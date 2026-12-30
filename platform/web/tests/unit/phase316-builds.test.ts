import { describe, expect, it } from "vitest";
import { answerFileRequest, askForFile, FILE_REQUEST_MESSAGES, filesWithoutAsking, mayHaveFile, shownRequests, type FileRequestDeps } from "@/lib/builds/file-requests";
import { buildHistory, EARLIER_MAX } from "@/lib/builds/history";
import { newId } from "@/lib/crypto/tokens";
import type { App, Build, BuildVariant } from "@/lib/data/types";
import { renderEmail } from "@/lib/email/send";
import { getDashT, knownTranslator } from "@/i18n/dashboard";
import { newApp } from "@/lib/app/setup";
import { days, NOW, setupClient } from "./helpers";

/**
 * 316 Builds & downloads (the owner, 30 December): the history shows the last
 * build that worked and the last that failed for each app; the Android upload
 * key and the iPhone app's file leave only on a request our team approves.
 */

const DAY = 86_400_000;
const later = (n: number) => new Date(NOW.getTime() + n * DAY);

async function academy() {
  const setup = await setupClient({ plan: "growth", activeUntil: days(60) });
  const { store, client, user } = setup;
  const app: App = { ...newApp(client.id, "https://academy.test", NOW), appName: "Morning Garden" };
  await store.createApp(app);
  const sent: { key: string; to: string; values: Record<string, string>; lang: string }[] = [];
  const team: string[] = [];
  const deps = (now: Date = NOW): FileRequestDeps => ({
    store,
    now,
    teamMail: async (alert) => void team.push(alert.title),
    mail: async (key, to, values, lang) => void sent.push({ key, to, values, lang }),
    buildsUrl: (id) => `https://yallapp.test/open/${id}`,
    known: knownTranslator,
    day: (date) => date.toISOString().slice(0, 10),
  });
  const ready = async (kinds: string[], variant?: BuildVariant): Promise<Build> => {
    const id = newId();
    const artifacts = kinds.map((kind) => ({ kind, url: `https://files.yallapp.test/${kind}` })) as Build["artifacts"];
    return store.createBuild({
      ...({ id, appId: app.id, clientId: client.id, versionName: "1.0.0", stages: { android: "done", ios: "done" }, error: null, release: null, sourceCommit: null } as unknown as Build),
      variant,
      status: "ready",
      artifacts,
      createdAt: NOW,
    });
  };
  return { ...setup, app, deps, sent, team, ready, asker: { client, app, person: user, lang: "ar" as const } };
}

describe("316 a file asked for", () => {
  it("stays closed until our team approves it, opens for 7 days, and closes by itself", async () => {
    const s = await academy();
    await s.ready(["apk", "keystore"]);
    const key = { kind: "keystore", variant: "app" as const };
    // The app's own files need no request.
    expect(await mayHaveFile(s.store, s.app, { kind: "apk" }, NOW)).toEqual({ ok: true, request: null });
    expect((await mayHaveFile(s.store, s.app, key, NOW)).ok).toBe(false);

    const asked = await askForFile(s.deps(), s.asker, { ...key, note: "  For our accountant.  " });
    if (!asked.ok) throw new Error(asked.message);
    expect(asked.request).toMatchObject({ status: "pending", note: "For our accountant.", appId: s.app.id, clientId: s.client.id, askedBy: s.user.email });
    expect((await mayHaveFile(s.store, s.app, key, NOW)).ok).toBe(false);
    const alerts = async () => (await s.store.listTeamAlerts({ open: true, limit: 10 })).filter((a) => a.kind === "file_request").map((a) => a.title);
    expect(await alerts()).toEqual(["Morning Garden asks for a file: Android upload key"]);
    // Asked twice: the same request waits, and the team isn't told again.
    expect(await askForFile(s.deps(), s.asker, { ...key, note: "" })).toEqual({ ok: false, field: "file", message: FILE_REQUEST_MESSAGES.waiting });
    expect(await s.store.countFileRequests("pending")).toBe(1);
    expect(s.team).toEqual(["Morning Garden asks for a file: Android upload key"]);

    const answered = await answerFileRequest(s.deps(), { id: asked.request.id, approve: true, by: "admin@yallapp.test", answer: "Keep it safe." });
    expect(answered).toMatchObject({ ok: true, request: { status: "approved", openUntil: later(7) } });
    expect(s.sent).toMatchObject([{ key: "file_request_approved", to: s.user.email, lang: "ar", values: { app_name: "Morning Garden", file: "مفتاح رفع Android", open_until: later(7).toISOString().slice(0, 10), answer_line: "Keep it safe.\n\n" } }]);
    // Answered once.
    expect(await answerFileRequest(s.deps(), { id: asked.request.id, approve: false, by: "admin@yallapp.test", answer: "" })).toEqual({ ok: false, message: FILE_REQUEST_MESSAGES.answered });
    expect(await alerts()).toEqual([]);

    const open = await mayHaveFile(s.store, s.app, key, later(6));
    expect(open).toMatchObject({ ok: true, request: { id: asked.request.id } });
    await s.store.countFileRequestDownload(asked.request.id, later(6));
    expect(await s.store.getFileRequest(asked.request.id)).toMatchObject({ downloads: 1, downloadedAt: later(6) });
    // Only that file of that app, and only for the account that asked.
    expect((await mayHaveFile(s.store, s.app, { kind: "ipa" }, NOW)).ok).toBe(false);
    expect((await mayHaveFile(s.store, s.app, { kind: "keystore", variant: "courier" }, NOW)).ok).toBe(false);
    expect((await mayHaveFile(s.store, { id: s.app.id, clientId: "someone-else" }, key, NOW)).ok).toBe(false);
    expect((await mayHaveFile(s.store, s.app, key, later(7))).ok).toBe(false);
    // Closed: asked for again.
    expect(await askForFile(s.deps(later(8)), s.asker, { ...key, note: "" })).toMatchObject({ ok: true });
  });

  it("a rejected request keeps the file closed, with our team's words on the client's page for a month", async () => {
    const s = await academy();
    await s.ready(["ipa"], "staff");
    const asked = await askForFile(s.deps(), s.asker, { kind: "ipa", variant: "staff", note: "" });
    if (!asked.ok) throw new Error(asked.message);
    await answerFileRequest(s.deps(), { id: asked.request.id, approve: false, by: "admin@yallapp.test", answer: "We upload it for you." });
    expect(s.sent[0]).toMatchObject({ key: "file_request_rejected", values: { answer_line: "We upload it for you.\n\n", open_until: "" } });
    expect((await mayHaveFile(s.store, s.app, { kind: "ipa", variant: "staff" }, NOW)).ok).toBe(false);
    const all = await s.store.listAppFileRequests(s.app.id, 50);
    expect(shownRequests(all, s.app, later(29)).map((r) => r.status)).toEqual(["rejected"]);
    expect(shownRequests(all, s.app, later(31))).toEqual([]);
  });

  it("an app that moved to another account: its old owner's waiting request doesn't stand in the new one's way", async () => {
    const s = await academy();
    await s.ready(["keystore"]);
    const key = { kind: "keystore", variant: "app" as const, note: "" };
    const old = await askForFile(s.deps(), s.asker, key);
    if (!old.ok) throw new Error(old.message);
    const buyer = { ...s.client, id: "another-account" };
    const moved = { ...s.app, clientId: buyer.id };
    expect(await askForFile(s.deps(), { ...s.asker, client: buyer, app: moved }, key)).toMatchObject({ ok: true, request: { clientId: buyer.id } });
    expect(await s.store.getFileRequest(old.request.id)).toMatchObject({ status: "rejected" });
    expect((await s.store.listTeamAlerts({ open: true, limit: 10 })).filter((a) => a.kind === "file_request")).toHaveLength(1);
    expect(s.sent).toEqual([]);
  });

  it("asks only for a file a build made, of a kind given on request, with a short reason", async () => {
    const s = await academy();
    expect(await askForFile(s.deps(), s.asker, { kind: "keystore", variant: "app", note: "" })).toEqual({ ok: false, field: "file", message: FILE_REQUEST_MESSAGES.missing });
    await s.ready(["apk", "keystore"]);
    expect(await askForFile(s.deps(), s.asker, { kind: "apk", variant: "app", note: "" })).toEqual({ ok: false, field: "file", message: FILE_REQUEST_MESSAGES.choose });
    expect(await askForFile(s.deps(), s.asker, { kind: "ipa", variant: "app", note: "" })).toEqual({ ok: false, field: "file", message: FILE_REQUEST_MESSAGES.missing });
    expect(await askForFile(s.deps(), s.asker, { kind: "keystore", variant: "app", note: "x".repeat(501) })).toEqual({ ok: false, field: "note", message: FILE_REQUEST_MESSAGES.note });
    expect(await s.store.countFileRequests("pending")).toBe(0);
  });

  it("the Business app's list of a build's files leaves them out until then", async () => {
    const s = await academy();
    const build = await s.ready(["apk", "aab", "ipa", "keystore", "store_assets"]);
    const kinds = async (now: Date) => filesWithoutAsking(build.artifacts, await s.store.listAppFileRequests(s.app.id, 50), s.app, undefined, now).map((a) => a.kind);
    expect(await kinds(NOW)).toEqual(["apk", "aab", "store_assets"]);
    const asked = await askForFile(s.deps(), s.asker, { kind: "ipa", variant: "app", note: "" });
    if (!asked.ok) throw new Error(asked.message);
    await answerFileRequest(s.deps(), { id: asked.request.id, approve: true, by: "a", answer: "" });
    expect(await kinds(NOW)).toEqual(["apk", "aab", "ipa", "store_assets"]);
    expect(await kinds(later(8))).toEqual(["apk", "aab", "store_assets"]);
  });

  it("the texts are there in each language", async () => {
    const { store } = await academy();
    for (const lang of ["en", "ar", "tr"] as const) {
      const known = knownTranslator(lang);
      for (const text of Object.values(FILE_REQUEST_MESSAGES)) {
        if (text === FILE_REQUEST_MESSAGES.answered || lang === "en") continue; // The admin's own, in English.
        expect(known(text), `${lang}: ${text}`).not.toBe(text);
      }
      expect(getDashT(lang)("builds.earlier", { count: 3 })).toContain(lang === "ar" ? "" : "3");
      for (const key of ["file_request_approved", "file_request_rejected"] as const) {
        const mail = await renderEmail(store, key, { name: "Ada", app_name: "Morning Garden", file: "KEY", open_until: "6 Jan 2027", answer_line: "Our words.\n\n", builds_url: "https://yallapp.test/b" }, undefined, lang);
        expect(mail.text).toContain("Our words.");
        expect(mail.text).toContain("https://yallapp.test/b");
        expect(mail.text).not.toMatch(/\{\{|undefined/);
      }
    }
  });
});

describe("316 the build history", () => {
  const base = { status: "ready", artifacts: [], error: null, release: null, sourceCommit: "a".repeat(40), createdAt: NOW, queuedAt: NOW, updatedAt: NOW, startedAt: NOW, failure: null } as unknown as Build;
  const build = (number: number, status: Build["status"], android: string, ios: string, more: Partial<Build> = {}): Build =>
    ({ ...base, id: `b${number}`, number, status, stages: { android, ios, upload_play: "skipped", app_review: "skipped" }, ...more }) as unknown as Build;
  const lines = (builds: Build[]) => buildHistory(builds, NOW).rows.map((r) => `#${r.build.number} ${r.platforms.join("+")} ${r.ok ? "ok" : "failed"}`);

  it("shows one line for the last build of both apps that worked, however many there were", () => {
    expect(lines([build(3, "ready", "done", "done"), build(2, "ready", "done", "done"), build(1, "ready", "done", "done")])).toEqual(["#3 android+ios ok"]);
  });

  it("shows the last that worked and the last that failed of each app, four lines at most", () => {
    const builds = [
      build(9, "failed", "skipped", "failed"),
      build(8, "failed", "failed", "skipped"),
      build(7, "ready", "skipped", "done"),
      build(6, "failed", "failed", "pending"),
      build(5, "ready", "done", "skipped"),
      ...[4, 3, 2, 1].map((n) => build(n, n % 2 ? "ready" : "failed", n % 2 ? "done" : "failed", n % 2 ? "done" : "pending")),
    ];
    expect(lines(builds)).toEqual(["#5 android ok", "#7 ios ok", "#8 android failed", "#9 ios failed"]);
  });

  it("a build whose iPhone app failed is a success of Android's and a failure of iPhone's", () => {
    expect(lines([build(2, "ready", "done", "failed"), build(1, "ready", "done", "done")])).toEqual(["#2 android ok", "#1 ios ok", "#2 ios failed"]);
  });

  it("an iPhone app that waits for a Mac isn't a failure (314)", () => {
    const waiting = build(2, "ready", "done", "failed", { failure: { code: "ios_no_mac_runner", stage: "ios", log: "" } } as unknown as Partial<Build>);
    expect(lines([waiting, build(1, "ready", "done", "done")]).filter((l) => l.endsWith("failed"))).toEqual([]);
  });

  it("keeps the earlier builds to go back to behind the closed line, without the failed ones", () => {
    const builds = [build(20, "failed", "failed", "failed"), ...Array.from({ length: 15 }, (_, i) => build(19 - i, "ready", "done", "done")), build(2, "ready", "done", "done", { sourceCommit: null }), build(1, "failed", "failed", "pending")];
    const { rows, earlier } = buildHistory(builds, NOW);
    expect(rows.map((r) => r.build.number)).toEqual([19, 20]);
    expect(earlier).toHaveLength(EARLIER_MAX);
    expect(earlier.map((b) => b.number)).toEqual([18, 17, 16, 15, 14, 13, 12, 11, 10, 9]);
  });

  it("an earlier build still going keeps its line; the newest one has the page's own card", () => {
    expect(lines([build(3, "queued", "pending", "pending"), build(2, "building", "pending", "pending"), build(1, "ready", "done", "done")])).toEqual(["#2 android+ios ok", "#1 android+ios ok"]);
    expect(lines([])).toEqual([]);
  });
});
