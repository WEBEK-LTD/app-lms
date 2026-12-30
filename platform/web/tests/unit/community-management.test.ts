import { randomUUID } from "node:crypto";
import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";
import { newApp } from "@/lib/app/setup";
import { registerClient } from "@/lib/auth/accounts";
import { COMMUNITY_ROUTES, handleCommunity } from "@/lib/community/api/service";
import type { CommunityDeps } from "@/lib/community/api/http";
import type { CommunityStore } from "@/lib/community/store";
import { memoryCommunityStore } from "@/lib/community/store/memory";
import { mysqlCommunityStore } from "@/lib/community/store/mysql";
import { getCommunityStore } from "@/lib/community/store/server";
import { settingsOf } from "@/lib/community/trust/settings";
import { YALLAPP_TENANT, type CommunityMember } from "@/lib/community/types";
import { createPool } from "@/lib/data/mysql";
import { MemoryStore } from "@/lib/data/memory";
import type { App } from "@/lib/data/types";
import { NOW, testCommunity } from "./community-support";

/**
 * 315 A client runs its app's own community from its dashboard: in-process
 * calls with `tenantAdmin` and no member's token act as the app itself, on
 * the staff's routes alone. No member is kept for it.
 */

const world: { platform: MemoryStore; app: App | null } = { platform: new MemoryStore(), app: null };
vi.mock("@/lib/data", async (real) => ({ ...(await real<object>()), getStore: async () => world.platform }));
vi.mock("next/headers", () => ({ headers: async () => new Headers(), cookies: async () => ({ get: () => undefined }) }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("@/lib/auth/session", async (real) => ({ ...(await real<object>()), requireClient: async () => ({ app: world.app }) }));

import { decideModerationAction, decideReportAction, memberStatusAction, settingsAction } from "@/app/dashboard/community/actions";
import { tenantMembers, tenantModeration, tenantReports, tenantSettings } from "@/app/dashboard/community/source";
import { serveCommunity } from "@/lib/community/api/route";

/* eslint-disable @typescript-eslint/no-explicit-any */

async function bakery(): Promise<App> {
  world.platform = new MemoryStore();
  const { client } = await registerClient(world.platform, { name: "Bakery", email: "owner@bakery.test", whatsapp: "+905446731948", siteUrl: "", password: null }, NOW);
  const app = { ...newApp(client.id, null, NOW, "community"), appName: "Bakers" } as App;
  await world.platform.createApp(app);
  return (world.app = app);
}

const memberOf = (store: CommunityStore, name: string): Promise<CommunityMember> => {
  const id = randomUUID();
  return store.base.createMember({ id, email: null, emailVerified: false, passwordHash: null, displayName: name, username: `m${id.replace(/-/g, "").slice(0, 16)}`, bio: "", skills: [], avatarUrl: null, headline: "", links: [], language: "en", theme: "system", role: "member", status: "active", points: 0, approvedPosts: 0, yallappUserId: null, linkedAt: null, yallappLinkVia: null, linkSuggestionDismissedAt: null, sessionVersion: 1, createdAt: NOW, updatedAt: NOW, lastActiveAt: NOW });
};
/** A post waiting for a look, and (`by`) a report on it. */
async function held(store: CommunityStore, author: CommunityMember, by?: CommunityMember) {
  const post = randomUUID();
  await store.qa.social.createPost({ id: post, tenant: store.tenant, authorId: author.id, groupId: null, body: "Bread for sale", mediaIds: [], link: null, status: "pending", likeCount: 0, commentCount: 0, createdAt: NOW, updatedAt: NOW });
  const item = await store.trust.addModeration({ targetType: "post", targetId: post, authorId: author.id, cause: "first_posts", note: "new_member", createdAt: NOW });
  const report = by ? await store.trust.addReport({ reporterId: by.id, targetType: "post", targetId: post, reason: "spam", note: "", createdAt: NOW }) : null;
  return { post, item: item.id, report: report?.id ?? "" };
}

type Call = (method: string, path: string, body?: unknown, over?: { token?: string | null; tenantAdmin?: boolean; deps?: Partial<CommunityDeps> }) => Promise<{ status: number; body: any }>;
async function communityOf(make: (tenant: string) => CommunityStore): Promise<{ app: App; store: CommunityStore; deps: CommunityDeps; call: Call }> {
  const app = await bakery();
  const c = await testCommunity({ tenant: app.id, store: make(app.id), providers: false });
  const deps = { ...c.deps, platform: world.platform };
  const call: Call = async (method, path, body, { token = null, tenantAdmin = true, deps: over } = {}) => {
    const url = new URL(path, "http://community.local");
    const r = await handleCommunity({ ...deps, ...over }, { method, path: url.pathname.split("/").filter(Boolean), query: url.searchParams, body, form: null, token, acceptLanguage: "en", ...(tenantAdmin ? { tenantAdmin: true } : {}) });
    return { status: r.status, body: r.body };
  };
  return { app, store: deps.store, deps, call };
}

function suite(name: string, make: (tenant: string) => CommunityStore) {
  describe(`315 the app runs its own community: ${name}`, () => {
    it("moderates, handles reports, suspends and restores, and saves the settings, in the app's name", async () => {
      const { app, store, call } = await communityOf(make);
      const [author, reporter] = [await memberOf(store, "Nour"), await memberOf(store, "Omar")];
      const one = await held(store, author);
      expect((await call("GET", "/admin/moderation")).body.items).toMatchObject([{ id: one.item, preview: "Bread for sale", author: { display_name: "Nour" } }]);
      expect(await call("POST", `/admin/moderation/${one.item}`, { decision: "approve", note: "Fine" })).toMatchObject({ status: 200, body: { status: "approved", note: "Fine" } });
      expect(await store.trust.getModeration(one.item)).toMatchObject({ status: "approved", handledBy: app.id });
      expect((await store.qa.social.getPost(one.post))!.status).toBe("published");

      const two = await held(store, author, reporter);
      expect((await call("GET", "/admin/reports")).body.items).toMatchObject([{ id: two.report, reporter: { display_name: "Omar" } }]);
      expect((await call("POST", `/admin/reports/${two.report}`, { status: "actioned" })).body.status).toBe("actioned");
      expect((await store.trust.getModeration(two.item))!.status).toBe("removed");

      expect((await call("PUT", `/admin/members/${author.id}/status`, { status: "suspended", reason: "Spam again" })).status).toBe(204);
      expect((await store.base.getMember(author.id))!.status).toBe("suspended");
      const names = async (status: string, q = "") => (await call("GET", `/admin/members?status=${status}&q=${q}`)).body.items.map((m: any) => m.display_name);
      expect([await names("active"), await names("suspended"), await names("suspended", "omar")]).toEqual([["Omar"], ["Nour"], []]);
      expect((await call("GET", "/admin/members?status=deleted")).status).toBe(400);
      expect((await call("PUT", `/admin/members/${author.id}/status`, { status: "active", reason: "They said sorry" })).status).toBe(204);
      expect(await names("suspended")).toEqual([]);

      expect((await call("PUT", "/admin/settings", { groups_create_policy: "badge_holders" })).status).toBe(200);
      expect(settingsOf(await store.trust.getSettingsDoc()).groups_create_policy).toBe("badge_holders");
      const log = (await call("GET", "/admin/audit-log")).body.items;
      expect(log.map((e: any) => e.action).sort()).toEqual(["member.restore", "member.suspend", "moderation.approve", "report.action", "settings.update"]);
      for (const e of log) expect(e.actor).toMatchObject({ id: app.id, display_name: "Bakers" });
      expect((await call("PUT", `/admin/moderators/${reporter.id}`, { reason: "Helps a lot" })).body.items[0]).toMatchObject({ member: { display_name: "Omar" }, granted_by: { display_name: "Bakers" } });
      expect((await call("POST", `/admin/members/${reporter.id}/badges`, { badge: "blue", reason: "Helps a lot" })).status).toBe(201);
      expect((await call("POST", "/admin/academy/courses", { title: "Sourdough", summary: "From flour to loaf", level: "beginner", language: "en", status: "draft", free: true })).status).toBe(201);
      expect((await call("GET", "/admin/points")).status).toBe(200);
    });

    it("keeps no member for the app: in no list or search, nobody's profile, nothing to sign in to", async () => {
      const { app, store, call } = await communityOf(make);
      await memberOf(store, "Bakers fan");
      await call("PUT", "/admin/settings", { groups_create_policy: "chosen" });
      expect(await store.base.getMember(app.id)).toBeNull();
      expect((await store.base.searchMembers("", 0, 50)).map((m) => m.displayName)).toEqual(["Bakers fan"]);
      expect((await store.base.searchMembers("", 0, 50, "suspended"))).toEqual([]);
      expect(await store.base.listSessions(app.id)).toEqual([]);
      expect((await call("GET", `/members/${app.id}`)).status).toBe(404);
      expect((await call("PUT", `/admin/members/${app.id}/status`, { status: "suspended", reason: "Myself" })).status).toBe(404);
    });
  });
}

suite("in memory", (tenant) => memoryCommunityStore(tenant));

const url = process.env.YALLAPP_TEST_DATABASE_URL;
describe.skipIf(!url)("on MySQL", () => {
  const pool = url ? createPool({ url, ssl: "disabled" }) : null;
  afterAll(async () => void (await pool?.end()));
  suite("on MySQL", (tenant) => mysqlCommunityStore(pool!, tenant));
});

describe("315 who may act as the app", () => {
  it("is on the staff's routes alone: any other answers as to someone signed out", async () => {
    const { call } = await communityOf((tenant) => memoryCommunityStore(tenant));
    const staff = COMMUNITY_ROUTES.filter((r) => r.auth === "admin" || r.auth === "moderator");
    expect(staff.map((r) => r.path)).toEqual(COMMUNITY_ROUTES.filter((r) => r.path.startsWith("/admin/") && !r.yallappOnly).map((r) => r.path));
    const others = COMMUNITY_ROUTES.filter((r) => !staff.includes(r) && r.auth !== "public" && !r.yallappOnly);
    expect(others.length).toBeGreaterThan(50);
    for (const r of others) expect((await call(r.method, r.path.replace(/:\w+/g, "x"), {})).status, `${r.method} ${r.path}`).toBe(401);
  });

  it("is never Yallapp Community, a wrong token, an app that is gone, or anyone without the flag", async () => {
    const { app, store, call } = await communityOf((tenant) => memoryCommunityStore(tenant));
    const someone = await memberOf(store, "Nour");
    for (const [method, path] of [["GET", "/admin/settings"], ["GET", "/admin/moderation"], ["PUT", `/admin/members/${someone.id}/status`]] as const) {
      const body = { status: "suspended", reason: "A reason" };
      expect((await call(method, path, body, { tenantAdmin: false })).status).toBe(401);
      expect((await call(method, path, body, { token: "not-a-token" })).status).toBe(401);
      expect((await call(method, path, body, { deps: { tenant: YALLAPP_TENANT, store: memoryCommunityStore(YALLAPP_TENANT) } })).status).toBe(401);
      const gone = randomUUID();
      expect((await call(method, path, body, { deps: { tenant: gone, store: memoryCommunityStore(gone) } })).status).toBe(401);
    }
    expect((await store.base.getMember(someone.id))!.status).toBe("active");
    // Nothing a request sends says it.
    for (const tenant of [app.id, YALLAPP_TENANT]) {
      const request = new Request("https://yallapp.test/x?tenantAdmin=true&tenant_admin=1", { method: "PUT", headers: { "content-type": "application/json", tenantadmin: "true", "x-tenant-admin": "1" }, body: JSON.stringify({ tenantAdmin: true, groups_create_policy: "chosen" }) });
      expect((await serveCommunity(request, ["admin", "settings"], tenant)).status).toBe(401);
    }
  });
});

describe("315 Dashboard › Community", () => {
  let store: CommunityStore;
  beforeEach(async () => {
    store = await getCommunityStore((await bakery()).id);
  });
  const form = (values: Record<string, string>) => {
    const data = new FormData();
    for (const [name, value] of Object.entries(values)) data.set(name, value);
    return data;
  };
  const wentTo = async (run: Promise<unknown>) => run.then(() => null, (e: { digest?: string }) => e.digest?.split(";").slice(2, -2).join(";") ?? e);

  it("shows what waits and decides it", async () => {
    const id = world.app!.id;
    const [author, reporter] = [await memberOf(store, "Nour"), await memberOf(store, "Omar")];
    const one = await held(store, author);
    expect((await tenantModeration(id)).items.map((m) => m.id)).toEqual([one.item]);
    expect(await wentTo(decideModerationAction(form({ id: one.item, decision: "approve" })))).toBe("/dashboard/community?view=moderation&saved=1");
    expect(await wentTo(decideModerationAction(form({ id: one.item, decision: "approve" })))).toBe("/dashboard/community?view=moderation&failed=1");
    const two = await held(store, author, reporter);
    expect((await tenantReports(id)).items.map((r) => r.id)).toEqual([two.report]);
    expect(await wentTo(decideReportAction(form({ id: two.report, status: "dismissed" })))).toBe("/dashboard/community?view=reports&saved=1");
    expect((await tenantReports(id)).items).toEqual([]);
  });

  it("asks for a reason beside its field, and finds the suspended ones to restore them", async () => {
    const id = world.app!.id;
    const m = await memberOf(store, "Nour");
    for (const reason of ["", "  ", "no"]) expect(await memberStatusAction({}, form({ id: m.id, status: "suspended", reason }))).toEqual({ errors: { reason: "Give a reason (3 to 1000 characters)." }, values: { reason: reason.trim() } });
    expect((await store.base.getMember(m.id))!.status).toBe("active");
    expect(await wentTo(memberStatusAction({}, form({ id: m.id, status: "suspended", reason: "Spam" })))).toBe("/dashboard/community?view=members&saved=1");
    expect((await tenantMembers(id)).items).toEqual([]);
    expect((await tenantMembers(id, "nour", "suspended")).items.map((x) => x.id)).toEqual([m.id]);
    expect(await wentTo(memberStatusAction({}, form({ id: m.id, status: "active", reason: "Sorry" })))).toBe("/dashboard/community?view=members&saved=1");
    expect((await tenantMembers(id)).items.map((x) => x.id)).toEqual([m.id]);
    expect(await memberStatusAction({}, form({ id: randomUUID(), status: "suspended", reason: "Spam" }))).toEqual({ message: "That didn't work. Please try again.", values: { reason: "Spam" } });
  });

  it("saves the settings", async () => {
    expect(await wentTo(settingsAction(form({ groups_create_policy: "badge_holders", spam_enabled: "1", blocked_words: "casino", blocked_domains: "", max_links: "2", hide_after_reports: "4" })))).toBe("/dashboard/community?view=settings&saved=1");
    expect(await tenantSettings(world.app!.id)).toMatchObject({ groups_create_policy: "badge_holders", spam_filter: { enabled: true, blocked_words: ["casino"], max_links: 2, hide_after_reports: 4 } });
  });
});
