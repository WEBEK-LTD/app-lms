import { phoneWith, type Phone } from "./owner-content-kit";
import { randomUUID } from "node:crypto";
import { beforeEach, describe, expect, it, vi } from "vitest";

/**
 * The dashboard's community actions call the engine with `tenantAdmin` and no
 * token, and the engine answers 401 to that today: Dashboard › Community can
 * change nothing (found with 315, reported). `signedIn` gives those calls a
 * member's token, so the buttons are tested as they work once that is mended;
 * without it, the last test, they say that it didn't work.
 */
const signedIn = { token: null as string | null };
vi.mock("next/headers", () => ({ headers: async () => new Headers(), cookies: async () => ({ get: () => undefined }) }));
vi.mock("@/lib/community/api/service", async (real) => {
  const engine = await real<typeof import("@/lib/community/api/service")>();
  return { ...engine, handleCommunity: (deps: Parameters<typeof engine.handleCommunity>[0], req: Parameters<typeof engine.handleCommunity>[1]) => engine.handleCommunity(deps, { ...req, token: req.token ?? signedIn.token }) };
});

import { openSession } from "@/lib/community/auth/sessions";
import type { CommunityStore } from "@/lib/community/store";
import { getCommunityStore } from "@/lib/community/store/server";
import { settingsOf } from "@/lib/community/trust/settings";
import type { CommunityMember } from "@/lib/community/types";
import { arabic, factOf, noKeys, saveSettings, sectionOf } from "./owner-content-stay-checks";
import { NOW } from "./helpers";

/** 315 A Community app in Yallapp Business: what waits for a look, the reports, the members and the settings. */

const COMMUNITY = { appType: "community", connector: { kind: "community" } } as unknown as Parameters<typeof phoneWith>[0];
let phone: Phone;
let at: string;
let store: CommunityStore;
async function start(language: "en" | "ar" = "en") {
  phone = await phoneWith(COMMUNITY, language);
  at = `apps/${phone.app.id}/content`;
  store = await getCommunityStore(phone.app.id);
  const staff = await member("Office", store);
  signedIn.token = (await openSession(store.base, staff, { name: "Dashboard", platform: "web" }, new Date())).accessToken;
}
beforeEach(() => start());
const get = async (path: string, query: Record<string, string> = {}) => (await phone.call("GET", path ? `${at}/${path}` : at, { query })).body;
const act = (path: string, action: string, values: Record<string, string> = {}) => phone.call("POST", `${at}/${path}/actions/${action}`, { body: { values } });

function member(name: string, where = store, extra: Partial<CommunityMember> = {}): Promise<CommunityMember> {
  const id = randomUUID();
  return where.base.createMember({ id, email: null, emailVerified: false, passwordHash: null, displayName: name, username: `${name.toLowerCase().replace(/[^a-z]/g, "")}${id.slice(0, 4)}`, bio: "", skills: [], avatarUrl: null, headline: "", links: [], language: "en", theme: "system", role: "member", status: "active", points: 0, approvedPosts: 0, yallappUserId: null, linkedAt: null, yallappLinkVia: null, linkSuggestionDismissedAt: null, sessionVersion: 1, createdAt: NOW, updatedAt: NOW, lastActiveAt: NOW, ...extra });
}

const LONG = `My first cake. ${"Butter, sugar and patience. ".repeat(12)}The end.`;
/** A post with a photo by a new member, waiting for a look. */
async function held(where = store, tenant = phone.app.id) {
  const author = await member("Nour Hadi", where);
  const post = randomUUID();
  const media = randomUUID();
  await where.qa.social.createMedia({ id: media, tenant, ownerId: author.id, kind: "image", url: "https://files.test/cake.jpg", posterUrl: null, contentType: "image/jpeg", size: 10, usedBy: null, createdAt: NOW });
  await where.qa.social.createPost({ id: post, tenant, authorId: author.id, groupId: null, body: LONG, mediaIds: [media], link: null, status: "pending", likeCount: 0, commentCount: 0, createdAt: NOW, updatedAt: NOW });
  const item = await where.trust.addModeration({ targetType: "post", targetId: post, authorId: author.id, cause: "first_posts", note: "new_member", createdAt: NOW });
  return { author, post, item };
}
async function reported(where = store) {
  const { author, post } = await held(where);
  const reporter = await member("Omar Said", where);
  const report = (await where.trust.addReport({ reporterId: reporter.id, targetType: "post", targetId: post, reason: "spam", note: "He sells followers", createdAt: NOW }))!;
  return { author, reporter, post, report };
}

describe("315 a community from the phone", () => {
  it("lists what it has, and says all of it in Arabic", async () => {
    expect((await get("")).items.map((i: { id: string }) => i.id)).toEqual(["community-moderation", "community-reports", "community-members", "community-settings", "stories"]);
    await start("ar");
    const { author, item } = await held();
    const { report } = await reported();
    for (const path of ["", "community-moderation", `community-moderation/items/${item.id}`, "community-reports", `community-reports/items/${report.id}`, "community-members", `community-members/items/${author.id}`, "community-settings/form"]) arabic(await get(path));
  });

  it("shows a held post in full with its photo, and lets it appear", async () => {
    const { item, post } = await held();
    expect((await get("community-moderation")).items[0]).toMatchObject({ id: item.id, title: "Nour Hadi", subtitle: LONG, image_url: "https://files.test/cake.jpg", status: { label: "First posts" }, waiting: true });
    const page = await get(`community-moderation/items/${item.id}`);
    noKeys(page);
    expect(sectionOf(page, "Post")!.text).toBe(LONG);
    expect(page.image_urls).toEqual(["https://files.test/cake.jpg"]);
    const done = await act(`community-moderation/items/${item.id}`, "approve", { note: "Welcome" });
    expect(done.status).toBe(200);
    expect(done.body.item).toMatchObject({ status: { label: "Approved" }, actions: [] });
    expect(await store.trust.getModeration(item.id)).toMatchObject({ status: "approved", note: "Welcome" });
    expect((await store.qa.social.getPost(post))!.status).toBe("published");
    expect((await get("community-moderation")).items).toEqual([]);
    expect((await act(`community-moderation/items/${item.id}`, "remove")).status).toBe(404);
  });

  it("removes a held post", async () => {
    const { item, post } = await held();
    expect((await act(`community-moderation/items/${item.id}`, "remove")).status).toBe(200);
    expect((await store.trust.getModeration(item.id))!.status).toBe("removed");
    expect((await store.qa.social.getPost(post))!.status).not.toBe("published");
  });

  it("shows a report with what it is about, and acts on it or dismisses it", async () => {
    const one = await reported();
    expect((await get("community-reports")).items[0]).toMatchObject({ title: "Post · Spam", subtitle: LONG, waiting: true });
    const page = await get(`community-reports/items/${one.report.id}`);
    noKeys(page);
    expect(sectionOf(page, "Why it is here")!.text).toBe("He sells followers");
    expect(sectionOf(page, "Who reported it")!.facts[0]!.value).toBe("Omar Said");
    expect(sectionOf(page, "Who wrote it")!.facts[0]!.value).toBe("Nour Hadi");
    expect((await act(`community-reports/items/${one.report.id}`, "remove")).status).toBe(200);
    expect((await store.trust.getReport(one.report.id))!.status).toBe("actioned");
    expect((await store.qa.social.getPost(one.post))!.status).toBe("removed");
    const two = await reported();
    expect((await act(`community-reports/items/${two.report.id}`, "dismiss")).status).toBe(200);
    expect((await store.trust.getReport(two.report.id))!.status).toBe("dismissed");
  });

  it("finds a member, suspends them with a reason, finds them among the suspended and restores them", async () => {
    const m = await member("Lina Aydin", store, { bio: "I bake.", skills: ["Bread"], links: [{ label: "Site", url: "https://lina.test" }], points: 40, headline: "Baker" });
    expect((await get("community-members", { q: "lina" })).items).toMatchObject([{ id: m.id, title: "Lina Aydin", status: { label: "Active" } }]);
    const page = await get(`community-members/items/${m.id}`);
    noKeys(page);
    expect(sectionOf(page, "About")).toMatchObject({ text: "I bake.", facts: [{ label: "Skills", value: "Bread" }, { label: "Site", value: "https://lina.test", kind: "link" }] });
    expect(factOf(page, "Points")).toBe("40");
    expect((await act(`community-members/items/${m.id}`, "suspend")).body.errors).toEqual({ reason: "Give a reason (3 to 1000 characters)." });
    const done = await act(`community-members/items/${m.id}`, "suspend", { reason: "Selling followers" });
    expect(done.body.item).toMatchObject({ status: { label: "Suspended", tone: "bad" }, actions: [{ id: "restore" }] });
    expect(sectionOf(done.body.item, "Suspensions")!.lines[0]!.detail).toContain("Selling followers");
    expect((await store.base.getMember(m.id))!.status).toBe("suspended");
    // The dashboard's list loses them there (it has the active ones only); here they are still found.
    expect((await get("community-members", { filter: "suspended" })).items).toMatchObject([{ id: m.id }]);
    expect((await act(`community-members/items/${m.id}`, "restore", { reason: "They said sorry" })).body.item.status.label).toBe("Active");
    expect((await store.base.getMember(m.id))!.status).toBe("active");
    expect((await get("community-members", { filter: "suspended" })).items).toEqual([]);
  });

  it("goes through more members than one page", async () => {
    for (let i = 0; i < 34; i++) await member(`Baker ${String.fromCharCode(97 + (i % 26))}`);
    const first = await get("community-members");
    expect(first).toMatchObject({ total_pages: 2 });
    expect(first.items).toHaveLength(30);
    expect(await get("community-members", { page: "2" })).toMatchObject({ total: 35, total_pages: 2 });
  });

  it("saves who may create groups and the spam filter, and keeps the settings it doesn't show", async () => {
    await store.trust.saveSettingsDoc({ first_posts_reviewed: 5 }, { at: NOW, by: null });
    expect((await saveSettings(phone, "community-settings", { groups_create_policy: "badge_holders", spam_enabled: "", blocked_words: "casino\nloan", blocked_domains: "bad.example", max_links: "1", hide_after_reports: "5" })).status).toBe(200);
    const saved = settingsOf(await store.trust.getSettingsDoc());
    expect(saved).toMatchObject({ groups_create_policy: "badge_holders", first_posts_reviewed: 5, spam_filter: { enabled: false, blocked_words: ["casino", "loan"], blocked_domains: ["bad.example"], max_links: 1, hide_after_reports: 5 } });
    expect((await saveSettings(phone, "community-settings", { spam_enabled: "on" })).status).toBe(200);
    expect(settingsOf(await store.trust.getSettingsDoc()).spam_filter).toMatchObject({ enabled: true, max_links: 1 });
  });

  it("says so when a change didn't work, and changes nothing", async () => {
    const wrong = await saveSettings(phone, "community-settings", { blocked_domains: "not a site" });
    expect(wrong).toMatchObject({ status: 409, body: { message: "That didn't work. Please try again." } });
    const { item } = await held();
    signedIn.token = null;
    expect((await act(`community-moderation/items/${item.id}`, "approve")).status).toBe(409);
    expect((await store.trust.getModeration(item.id))!.status).toBe("open");
  });

  it("never shows another app's community", async () => {
    const tenant = "00000000-0000-4000-8000-000000000001";
    const other = await getCommunityStore(tenant);
    const { author, item } = await held(other, tenant);
    expect((await phone.call("GET", `${at}/community-moderation/items/${item.id}`)).status).toBe(404);
    expect((await phone.call("GET", `${at}/community-members/items/${author.id}`)).status).toBe(404);
    expect((await get("community-moderation")).items).toEqual([]);
    // An app of another type has none of it.
    phone = await phoneWith({ appType: "travel", connector: { kind: "travel" } });
    expect((await phone.call("GET", `apps/${phone.app.id}/content/community-members`)).status).toBe(404);
  });
});

