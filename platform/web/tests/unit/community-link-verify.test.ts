import { randomBytes, randomUUID } from "node:crypto";
import { afterAll, describe, expect, it } from "vitest";
import { newApp } from "@/lib/app/setup";
import { registerClient } from "@/lib/auth/accounts";
import { confirmLink } from "@/lib/community/base/linking";
import { APP_SIGNIN_REDIRECT, approveYallappSignin, pkceChallenge } from "@/lib/community/base/yallapp-signin";
import { linkedApps } from "@/lib/community/yallapp";
import { createPool, MysqlStore } from "@/lib/data/mysql";
import { MemoryStore } from "@/lib/data/memory";
import type { DataStore } from "@/lib/data/store";
import { api, joinWithEmail, NOW, testCommunity, type TestCommunity } from "./community-support";

/**
 * 231 The Community ↔ Yallapp link end to end, for each way it is made
 * ("link", "signin", "suggested") and each kind of account that has apps:
 * the link is kept, Settings names the account, the profile lists its apps,
 * and unlinking then linking another account works. Yallapp's side runs on
 * memory, and on MySQL or MariaDB with YALLAPP_TEST_DATABASE_URL.
 */
type Json = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any

const url = process.env.YALLAPP_TEST_DATABASE_URL;
const pool = url ? createPool({ url, ssl: "disabled" }) : null;
afterAll(async () => {
  await pool?.end();
});

const platforms: [string, () => DataStore][] = [["memory", () => new MemoryStore()]];
if (pool) platforms.push(["MySQL", () => new MysqlStore(pool)]);

async function community(make: () => DataStore): Promise<TestCommunity> {
  const c = await testCommunity({ providers: false });
  c.deps.platform = make();
  return c;
}

const tag = () => randomUUID().slice(0, 8);

async function business(platform: DataStore, owner: string, apps: string[], email = `${owner.toLowerCase().replace(/\W+/g, ".")}.${tag()}@verify.test`) {
  const { user, client } = await registerClient(platform, { name: owner, email, whatsapp: "+905446731947", siteUrl: "", password: null }, NOW);
  const made = [];
  for (const name of apps) {
    const app = { ...newApp(client.id, null, NOW, "store"), appName: name };
    await platform.createApp(app);
    made.push(app);
  }
  return { user, client, apps: made };
}

async function account(platform: DataStore, name: string, extra: { admin?: "owner" | "admin" } = {}) {
  const user = await platform.createUser({ email: `${name.toLowerCase().replace(/\W+/g, ".")}.${tag()}@verify.test`, name, passwordHash: null, now: NOW });
  await platform.updateUser(user.id, { emailVerifiedAt: NOW }, NOW);
  if (extra.admin) await platform.saveAdminMember({ userId: user.id, role: extra.admin, addedBy: "owner@yallapp.test", addedAt: NOW, updatedAt: NOW });
  return (await platform.getUserById(user.id))!;
}

const names = (apps: { name: string }[]) => apps.map((a) => a.name).sort();

describe.each(platforms)("231 the link, on %s", (_, make) => {
  it("each kind of account lists the apps it works on, and only those", async () => {
    const c = await community(make);
    const p = c.deps.platform;
    // The owner of a business with several apps: a deleted one and one moved away aren't counted.
    const shop = await business(p, "Shop Owner", ["Leqaa", "Runway", "Bouquet", "Gone", "Moved"]);
    const gone = shop.apps[3]!;
    await p.softDeleteApp({ id: randomUUID(), appId: gone.id, clientId: shop.client.id, appName: "Gone", reason: "owner", deletedBy: "owner@verify.test", deletedAt: NOW, purgeAfter: NOW, status: "waiting", closedAt: null, closedBy: null, pendingBuilds: [] });
    await p.updateApp(shop.apps[4]!.id, { movedAt: NOW, movedToClientId: randomUUID() }, NOW);
    expect(names(await linkedApps(p, shop.user.id, NOW))).toEqual(["Bouquet", "Leqaa", "Runway"]);

    // A team manager: all of the business's apps.
    const manager = await account(p, "Manager");
    await p.saveTeamMember({ clientId: shop.client.id, userId: manager.id, role: "manager", areas: [], appIds: null, addedBy: "o@verify.test", createdAt: NOW, updatedAt: NOW });
    expect(names(await linkedApps(p, manager.id, NOW))).toEqual(["Bouquet", "Leqaa", "Runway"]);

    // Staff limited to some apps: only those.
    const staff = await account(p, "Staff");
    await p.saveTeamMember({ clientId: shop.client.id, userId: staff.id, role: "staff", areas: ["content"], appIds: [shop.apps[1]!.id], addedBy: "o@verify.test", createdAt: NOW, updatedAt: NOW });
    expect(names(await linkedApps(p, staff.id, NOW))).toEqual(["Runway"]);

    // Yallapp's admin who also has a business: that business's apps.
    const owning = await business(p, "Admin With Shop", ["Madar"]);
    await p.saveAdminMember({ userId: owning.user.id, role: "admin", addedBy: "owner@yallapp.test", addedAt: NOW, updatedAt: NOW });
    expect(names(await linkedApps(p, owning.user.id, NOW))).toEqual(["Madar"]);

    // Yallapp's admin with no business, who made apps for clients in Admin: those are the clients' apps, not theirs.
    const admin = await account(p, "Platform Admin", { admin: "owner" });
    const client = await business(p, "Client", []);
    await p.createApp({ ...newApp(client.client.id, null, NOW, "store"), appName: "Made for the client" });
    expect(await linkedApps(p, admin.id, NOW)).toEqual([]);
  });

  it("link, signin and suggested: kept, named in Settings, apps on the profile; unlink, then link another", async () => {
    const c = await community(make);
    const p = c.deps.platform;
    const first = await business(p, "First Shop", ["One", "Two"]);
    const second = await business(p, "Second Shop", ["Three"]);
    await p.updateUser(first.user.id, { emailVerifiedAt: NOW }, NOW);

    const check = async (token: string, memberId: string, who: { name: string; email: string }, apps: string[]) => {
      const link = await api<Json>(c, "GET", "/me/yallapp-link", { token });
      expect(link.body).toMatchObject({ linked: true, account_name: who.name, account_email: who.email });
      expect(link.body.apps.map((a: Json) => a.name).sort()).toEqual(apps);
      expect((await api<Json>(c, "GET", `/members/${memberId}/apps`, { token })).body.items.map((a: Json) => a.name).sort()).toEqual(apps);
      expect((await api<Json>(c, "GET", `/members/${memberId}`, { token })).body).toMatchObject({ yallapp_linked: true, counts: { apps: apps.length } });
    };
    const relink = async (token: string, memberId: string) => {
      expect((await api(c, "DELETE", "/me/yallapp-link", { token })).status).toBe(204);
      expect((await api<Json>(c, "GET", "/me/yallapp-link", { token })).body).toMatchObject({ linked: false, apps: [] });
      const start = await api<Json>(c, "POST", "/me/yallapp-link/start", { token, body: {} });
      const state = new URL(start.body.confirm_url).searchParams.get("state")!;
      expect((await confirmLink({ store: c.deps.store, platform: p, now: NOW }, state, second.user.id)).ok).toBe(true);
      await check(token, memberId, second.user, ["Three"]);
      expect(await c.deps.store.base.getMember(memberId)).toMatchObject({ yallappUserId: second.user.id, yallappLinkVia: "link" });
      // The first account is free again.
      expect((await api(c, "DELETE", "/me/yallapp-link", { token })).status).toBe(204);
    };

    // "link": the full flow.
    const linker = await joinWithEmail(c, "Full Linker");
    const start = await api<Json>(c, "POST", "/me/yallapp-link/start", { token: linker.token, body: {} });
    const state = new URL(start.body.confirm_url).searchParams.get("state")!;
    expect((await confirmLink({ store: c.deps.store, platform: p, now: NOW }, state, first.user.id)).ok).toBe(true);
    expect(await c.deps.store.base.getMember(linker.id)).toMatchObject({ yallappUserId: first.user.id, yallappLinkVia: "link" });
    await check(linker.token, linker.id, first.user, ["One", "Two"]);
    await relink(linker.token, linker.id);

    // "signin": Continue with Yallapp makes the member.
    const verifier = randomBytes(32).toString("base64url");
    const begun = await api<Json>(c, "POST", "/auth/yallapp/start", { body: { redirect_uri: APP_SIGNIN_REDIRECT, code_challenge: pkceChallenge(verifier), code_challenge_method: "S256", state: "state-1234" } });
    const back = new URL((await approveYallappSignin(c.deps, new URL(begun.body.authorize_url).searchParams.get("request")!, first.user.id))!);
    const made = await api<Json>(c, "POST", "/auth/yallapp", { body: { device: { platform: "ios", name: "iPhone" }, code: back.searchParams.get("code"), code_verifier: verifier, redirect_uri: APP_SIGNIN_REDIRECT } });
    expect(made.status, JSON.stringify(made.body)).toBe(201);
    const signedIn = { id: made.body.member.id as string, token: made.body.access_token as string };
    expect(await c.deps.store.base.getMember(signedIn.id)).toMatchObject({ yallappUserId: first.user.id, yallappLinkVia: "signin" });
    await check(signedIn.token, signedIn.id, first.user, ["One", "Two"]);
    // Not on the team: it can be confirmed, without the team's hint.
    expect((await api<Json>(c, "GET", "/me/yallapp-link", { token: signedIn.token })).body).toMatchObject({ via: "signin", team_on_confirm: false });
    await relink(signedIn.token, signedIn.id);

    // "suggested": the one-tap link to the account with the same verified email.
    // (Its own account: the one above is the signed-in member's, with its email.)
    const email = `one.tap.${tag()}@verify.test`;
    const mine = await business(p, "One Tap Shop", ["Four", "Five"], email);
    await p.updateUser(mine.user.id, { emailVerifiedAt: NOW }, NOW);
    const suggested = await joinWithEmail(c, "One Tap", { email });
    await c.deps.store.base.updateMember(suggested.id, { emailVerified: true });
    expect((await api(c, "POST", "/me/yallapp-link/suggested", { token: suggested.token })).status).toBe(200);
    expect(await c.deps.store.base.getMember(suggested.id)).toMatchObject({ yallappUserId: mine.user.id, yallappLinkVia: "suggested" });
    await check(suggested.token, suggested.id, mine.user, ["Five", "Four"]);
    await relink(suggested.token, suggested.id);
  });

  it("an admin who came in with Continue with Yallapp is on the team once they confirm the full link", async () => {
    const c = await community(make);
    const p = c.deps.platform;
    const admin = await account(p, "Team Admin", { admin: "admin" });
    const verifier = randomBytes(32).toString("base64url");
    const begun = await api<Json>(c, "POST", "/auth/yallapp/start", { body: { redirect_uri: APP_SIGNIN_REDIRECT, code_challenge: pkceChallenge(verifier), code_challenge_method: "S256", state: "state-1234" } });
    const back = new URL((await approveYallappSignin(c.deps, new URL(begun.body.authorize_url).searchParams.get("request")!, admin.id))!);
    const made = await api<Json>(c, "POST", "/auth/yallapp", { body: { device: { platform: "ios", name: "iPhone" }, code: back.searchParams.get("code"), code_verifier: verifier, redirect_uri: APP_SIGNIN_REDIRECT } });
    const token = made.body.access_token as string;
    const id = made.body.member.id as string;
    expect((await api<Json>(c, "GET", `/members/${id}`, { token })).body.team).toBe(false);
    // Settings offers to confirm it, and says why (only to the member).
    expect((await api<Json>(c, "GET", "/me/yallapp-link", { token })).body).toMatchObject({ via: "signin", team_on_confirm: true });
    // The full link to the same account, while linked by signin: allowed, and it counts.
    const start = await api<Json>(c, "POST", "/me/yallapp-link/start", { token, body: {} });
    const state = new URL(start.body.confirm_url).searchParams.get("state")!;
    expect((await confirmLink({ store: c.deps.store, platform: p, now: NOW }, state, admin.id)).ok).toBe(true);
    expect(await c.deps.store.base.getMember(id)).toMatchObject({ yallappLinkVia: "link" });
    expect((await api<Json>(c, "GET", `/members/${id}`, { token })).body.team).toBe(true);
    expect((await api<Json>(c, "GET", "/me/yallapp-link", { token })).body).toMatchObject({ via: "link", team_on_confirm: false });
  });
});
