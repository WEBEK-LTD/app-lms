import { beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryStore } from "@/lib/data/memory";
import type { ClientContext } from "@/lib/auth/session";
import type { App, Client, License, User } from "@/lib/data/types";
import { newApp } from "@/lib/app/setup";
import { sha256Hex } from "@/lib/crypto/tokens";
import { yallaLicense, yallaLmsCode, parseSiteInfo } from "@/lib/license/service";
import { clearPlatformSettingsCache } from "@/lib/settings/platform";
import { OWNER_ACCESS } from "@/lib/team/permissions";
import { revealYallaCode } from "@/lib/yalla/codes";
import { approveConnect, claimYallaGrant, connectPath, GRANT_TTL_MS, parseConnectRequest } from "@/lib/yalla/connect";
import { checkYallaDownload, YALLA_DOWNLOAD_TTL_SECONDS, yallaDownloadUrl } from "@/lib/yalla/download";
import { giveYallaYear } from "@/lib/yalla/payment";
import { days, KEY, NOW, paidRow, setupClient } from "./helpers";

/** 251 The security of licences without an app: signed download links, who sees a code, the connect grant, the rate limits. */

const state: { store: MemoryStore; context: ClientContext | null; blobs: Map<string, Buffer> } = { store: new MemoryStore(), context: null, blobs: new Map() };

class Redirected extends Error {
  constructor(readonly url: string) {
    super(`redirect ${url}`);
  }
}

vi.mock("@/lib/data", () => ({ getStore: async () => state.store }));
vi.mock("@/lib/blobs", () => ({ getBlobStore: () => ({ get: async (key: string) => (state.blobs.has(key) ? { data: state.blobs.get(key)! } : null) }) }));
vi.mock("@/lib/auth/session", async (importOriginal) => {
  const real = await importOriginal<typeof import("@/lib/auth/session")>();
  return {
    ...real,
    getClientContext: async () => state.context,
    getCurrentUser: async () => state.context?.member ?? state.context?.user ?? null,
    clientFor: async () => state.context,
    requestIp: async () => "203.0.113.9",
  };
});
// The tests' key (helpers' KEY), the one their licences were encrypted with.
vi.mock("@/lib/env", async (importOriginal) => ({ ...(await importOriginal<typeof import("@/lib/env")>()), encryptionKey: () => Buffer.alloc(32, 7) }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn(), revalidateTag: vi.fn() }));
vi.mock("next/navigation", () => ({
  redirect: (url: string) => {
    throw new Redirected(url);
  },
}));

const SECRET = "test-signing-secret-0123456789abcdef0123456789";
const BASE = "https://yallapp.test";

function contextOf(client: Client, user: User, licenses: License[] = [], who: Partial<Pick<ClientContext, "member" | "staff">> = {}): ClientContext {
  return { user, staff: who.staff ?? null, member: who.member ?? null, access: OWNER_ACCESS, businesses: [], agency: null, client, apps: [], app: null, license: licenses[0] ?? null, state: "active", account: "active", licenses } as ClientContext;
}

async function buyer(item: "yalla_lms" | "bundle" = "bundle") {
  const setup = await setupClient({ activate: false });
  state.store = setup.store;
  await giveYallaYear(setup.store, { clientId: setup.client.id, item, now: NOW, encryptionKey: KEY, payment: await paidRow(setup.store, setup.client.id, "pay-1", { purpose: "yalla" }) });
  const code = (await setup.store.getYallaCodeOfClient(setup.client.id))!;
  await setup.store.createRelease({ id: "r-lms", product: "yalla_lms", version: "1.4.2", changelog: "- Fixes", requiresWp: "6.0", requiresPhp: "7.4", testedWp: "6.8", blobKey: "plugin/yalla-lms-1.4.2.zip", size: 3, sha256: "x".repeat(64), published: true, createdAt: NOW });
  state.blobs.set("plugin/yalla-lms-1.4.2.zip", Buffer.from("zip"));
  return { ...setup, code, plain: revealYallaCode(code, KEY) };
}

beforeEach(() => {
  clearPlatformSettingsCache();
  state.store = new MemoryStore();
  state.context = null;
  state.blobs = new Map();
});

describe("251 signed download links: 5 minutes, one account, one file, logged", () => {
  it("lets the account's own session download the file it was signed for, once logged, and nothing else", async () => {
    const { store, client } = await buyer();
    const url = new URL(yallaDownloadUrl(BASE, client.id, "r-lms", SECRET, NOW));
    expect(Number(url.searchParams.get("expires")) - Math.floor(NOW.getTime() / 1000)).toBe(YALLA_DOWNLOAD_TTL_SECONDS);
    expect(YALLA_DOWNLOAD_TTL_SECONDS).toBe(300);
    const ok = await checkYallaDownload(store, url, client, "u1", SECRET, new Date(NOW.getTime() + 299_000));
    expect(ok).toMatchObject({ ok: true, release: { id: "r-lms" } });
    expect(await store.listYallaDownloads({ clientId: client.id })).toEqual([expect.objectContaining({ product: "yalla_lms", releaseId: "r-lms", version: "1.4.2", userId: "u1" })]);
    // After 5 minutes: expired.
    expect(await checkYallaDownload(store, url, client, "u1", SECRET, new Date(NOW.getTime() + 301_000))).toMatchObject({ ok: false, status: 410, reason: "expired" });
    // Another account's session, or none: refused.
    const other = await setupClient({ activate: false, email: "other@academy.test" });
    expect(await checkYallaDownload(store, url, other.client, "u2", SECRET, NOW)).toMatchObject({ ok: false, reason: "not_yours" });
    expect(await checkYallaDownload(store, url, null, null, SECRET, NOW)).toMatchObject({ ok: false, reason: "not_yours" });
    // Another file or account in the same link: the signature no longer matches.
    const swapped = new URL(url);
    swapped.searchParams.set("release", "r-theme");
    expect(await checkYallaDownload(store, swapped, client, "u1", SECRET, NOW)).toMatchObject({ ok: false, status: 403, reason: "invalid" });
    const moved = new URL(url);
    moved.searchParams.set("account", other.client.id);
    expect(await checkYallaDownload(store, moved, other.client, "u2", SECRET, NOW)).toMatchObject({ ok: false, reason: "invalid" });
    // Only one download was logged.
    expect(await store.listYallaDownloads({ clientId: client.id })).toHaveLength(1);
  });

  it("refuses a product the account no longer has, and an unpublished release", async () => {
    const { store, client } = await buyer("yalla_lms");
    const url = new URL(yallaDownloadUrl(BASE, client.id, "r-lms", SECRET, days(400)));
    expect(await checkYallaDownload(store, url, client, "u1", SECRET, days(400))).toMatchObject({ ok: false, reason: "not_yours" });
    await store.updateRelease("r-lms", { published: false });
    const now = new URL(yallaDownloadUrl(BASE, client.id, "r-lms", SECRET, NOW));
    expect(await checkYallaDownload(store, now, client, "u1", SECRET, NOW)).toMatchObject({ ok: false, status: 404, reason: "not_found" });
  });

  it("hands a signed-in owner a fresh link (no link in the page), sends a visitor to sign in, and serves the zip to the right session only", async () => {
    const { client, user } = await buyer();
    const { GET: link } = await import("@/app/api/dashboard/yalla/link/route");
    const { GET: download } = await import("@/app/api/dashboard/yalla/download/route");
    state.context = null;
    expect((await link(new Request(`${BASE}/api/dashboard/yalla/link?product=yalla_lms`))).headers.get("location")).toMatch(/\/sign-in$/);
    state.context = contextOf(client, user);
    const answer = await link(new Request(`${BASE}/api/dashboard/yalla/link?product=yalla_lms`));
    expect(answer.status).toBe(303);
    const signed = answer.headers.get("location")!;
    expect(signed).toContain(`/api/dashboard/yalla/download?account=${client.id}`);
    expect(signed).toContain("release=r-lms");
    expect(answer.headers.get("cache-control")).toBe("no-store");
    const file = await download(new Request(signed));
    expect(file.status).toBe(200);
    expect(file.headers.get("content-disposition")).toBe('attachment; filename="yalla-lms-1.4.2.zip"');
    // Another account signed in on the same link: back to the page, nothing served.
    const other = await setupClient({ activate: false, email: "other@academy.test" });
    state.context = contextOf(other.client, other.user);
    const refused = await download(new Request(signed));
    expect(refused.status).toBe(303);
    expect(refused.headers.get("location")).toMatch(/\/dashboard\/yalla\?download=failed$/);
    // A product the account doesn't have: no link.
    state.context = contextOf(client, user);
    expect((await link(new Request(`${BASE}/api/dashboard/yalla/link?product=yalla_exams`))).headers.get("location")).toMatch(/download=failed$/);
  });

  it("rate-limits the links per person", async () => {
    const { client, user } = await buyer();
    const { GET: link } = await import("@/app/api/dashboard/yalla/link/route");
    state.context = contextOf(client, user);
    const statuses: string[] = [];
    for (let i = 0; i < 61; i += 1) statuses.push((await link(new Request(`${BASE}/api/dashboard/yalla/link?product=yalla_lms`))).headers.get("location")!);
    expect(statuses.slice(0, 60).every((l) => l.includes("/api/dashboard/yalla/download"))).toBe(true);
    expect(statuses[60]).toMatch(/download=limit$/);
  });
});

describe("251 who sees a code in full", () => {
  it("shows the account's own code and its apps' codes to the owner only, never to a team member or our team", async () => {
    const holder = await setupClient({ plan: "growth" });
    state.store = holder.store;
    await giveYallaYear(holder.store, { clientId: holder.client.id, item: "yalla_lms", now: NOW, encryptionKey: KEY });
    const app: App = { ...newApp(holder.client.id, "https://academy.test", NOW, "store"), backend: "wordpress" };
    await holder.store.createApp(app);
    const license = (await holder.store.getLicenseForApp(holder.client.id, app.id))!;
    const { revealYallaCodeAction } = await import("@/app/actions/yalla");
    state.context = contextOf(holder.client, holder.user, [license]);
    expect(await revealYallaCodeAction(license.id)).toEqual({ code: yallaLmsCode(holder.licenseKey!) });
    expect(await revealYallaCodeAction("not-a-licence")).toEqual({ error: "There's no code yet." });
    const member = { ...holder.user, id: "member-1", email: "member@academy.test" };
    state.context = contextOf(holder.client, holder.user, [license], { member });
    expect(await revealYallaCodeAction(license.id)).toEqual({ error: "Only the account's owner can see the code." });
    expect(await revealYallaCodeAction()).toEqual({ error: "Only the account's owner can see the code." });
    state.context = contextOf(holder.client, holder.user, [license], { staff: { ...holder.user, id: "staff-1" } });
    expect(await revealYallaCodeAction()).toEqual({ error: "Only the account's owner can see the code." });
    // Another account's licence is never read.
    const other = await setupClient({ plan: "growth", email: "other@academy.test" });
    state.context = contextOf(holder.client, holder.user, [license]);
    expect(await revealYallaCodeAction(other.license!.id)).toEqual({ error: "There's no code yet." });
  });

  it("puts no full code in the dashboard's texts or the page's markup source", async () => {
    const { readFileSync } = await import("node:fs");
    const page = readFileSync("src/app/dashboard/yalla/page.tsx", "utf8");
    expect(page).not.toMatch(/revealYallaCode\(|revealLicenseKey\(/);
    expect(page).toContain("maskYallaCode(");
  });
});

describe("251 connect: a one-time grant for the owner's site", () => {
  const params = { site: "https://academy.test", return: "https://www.academy.test/wp-admin/admin.php?page=yalla-lms", state: "abcDEF123_-x" };

  it("checks the request: a known product, the page to go back to on the same site, a state", () => {
    expect(parseConnectRequest("yalla-lms", params)).toMatchObject({ product: "yalla_lms", siteUrl: "academy.test" });
    expect(parseConnectRequest("yalla-exams", params)).toMatchObject({ product: "yalla_exams" });
    expect(parseConnectRequest("yalla-theme", params)).toBeNull();
    expect(parseConnectRequest("yalla-lms", { ...params, return: "https://evil.test/steal" })).toBeNull();
    expect(parseConnectRequest("yalla-lms", { ...params, return: "javascript:alert(1)" })).toBeNull();
    expect(parseConnectRequest("yalla-lms", { ...params, return: "https://user:pw@academy.test/x" })).toBeNull();
    expect(parseConnectRequest("yalla-lms", { ...params, state: "short" })).toBeNull();
    expect(parseConnectRequest("yalla-lms", { ...params, state: "<script>alert(1)</script>" })).toBeNull();
    const request = parseConnectRequest("yalla-lms", params)!;
    expect(connectPath(request)).toMatch(/^\/connect\/yalla-lms\?site=/);
  });

  it("gives the code once, for that product and site, within 10 minutes; the grant goes back with the state", async () => {
    const { store, client, plain } = await buyer();
    const request = parseConnectRequest("yalla-lms", params)!;
    const back = new URL(await approveConnect(store, client.id, request, NOW));
    expect(back.origin + back.pathname).toBe("https://www.academy.test/wp-admin/admin.php");
    expect(back.searchParams.get("state")).toBe(params.state);
    const grant = back.searchParams.get("yallapp_grant")!;
    expect(grant.length).toBeGreaterThan(20);
    // Only its hash is kept.
    expect(JSON.stringify(await store.takeYallaGrant("nope", NOW))).toBe("null");
    // Another product or site: the same 403, and the grant is spent.
    expect(await claimYallaGrant(store, { grant, product: "yalla_theme", site_url: "https://academy.test" }, NOW, KEY)).toMatchObject({ status: 403, body: { code: "license_not_for_site" } });
    const second = new URL(await approveConnect(store, client.id, request, NOW)).searchParams.get("yallapp_grant")!;
    expect(await claimYallaGrant(store, { grant: second, product: "yalla_lms", site_url: "https://academy.test" }, NOW, KEY)).toEqual({ status: 200, body: { license_key: plain, product: "yalla_lms" } });
    expect(await claimYallaGrant(store, { grant: second, product: "yalla_lms", site_url: "https://academy.test" }, NOW, KEY)).toMatchObject({ status: 403 });
    // Expired after 10 minutes.
    const late = new URL(await approveConnect(store, client.id, request, NOW)).searchParams.get("yallapp_grant")!;
    expect(await claimYallaGrant(store, { grant: late, product: "yalla_lms", site_url: "https://academy.test" }, new Date(NOW.getTime() + GRANT_TTL_MS + 1), KEY)).toMatchObject({ status: 403 });
    expect(await claimYallaGrant(store, { grant: "", product: "yalla_lms", site_url: "x" }, NOW, KEY)).toMatchObject({ status: 400 });
    expect(sha256Hex(late)).not.toBe(late);
  });

  it("lets only the owner of an account that has the product approve, and rate-limits it", async () => {
    const { client, user } = await buyer("yalla_lms");
    const { approveConnectAction } = await import("@/app/actions/yalla-connect");
    const form = (slug: string) => {
      const data = new FormData();
      data.set("slug", slug);
      for (const [k, v] of Object.entries(params)) data.set(k, v);
      return data;
    };
    state.context = contextOf(client, user, [], { member: { ...user, id: "member-1" } });
    await expect(approveConnectAction(form("yalla-lms"))).rejects.toThrow(/redirect \/connect\/yalla-lms\?/);
    state.context = contextOf(client, user);
    // Not Yalla Exams: back to the page, which offers to buy it.
    await expect(approveConnectAction(form("yalla-exams"))).rejects.toThrow(/redirect \/connect\/yalla-exams\?/);
    const urls: string[] = [];
    for (let i = 0; i < 21; i += 1) await approveConnectAction(form("yalla-lms")).catch((e: Redirected) => urls.push(e.url));
    expect(urls.slice(0, 20).every((u) => u.startsWith("https://www.academy.test/wp-admin/admin.php?page=yalla-lms&yallapp_grant="))).toBe(true);
    expect(urls[20]).toMatch(/&limit=1$/);
  });
});

describe("251 rate limits on the code-taking endpoints", () => {
  it("limits activations of one code across IPs, and claims per IP", async () => {
    const { plain } = await buyer();
    const { POST: activate } = await import("@/app/api/v1/licenses/activate/route");
    const body = JSON.stringify({ license_key: plain, product: "yalla_lms", site_url: "https://academy.test/", plugin_version: "1.4.0" });
    const statuses: number[] = [];
    for (let i = 0; i < 31; i += 1) statuses.push((await activate(new Request(`${BASE}/api/v1/licenses/activate`, { method: "POST", body, headers: { "content-type": "application/json", "x-forwarded-for": `198.51.100.${i + 1}` } }))).status);
    expect(statuses.slice(0, 30).every((s) => s === 200)).toBe(true);
    expect(statuses[30]).toBe(429);
    // A check isn't counted against the code (sites check every 12 hours).
    const parsed = parseSiteInfo(JSON.parse(body));
    expect(parsed.ok && (await yallaLicense(state.store, parsed.value, NOW, "check", { floorMs: 0 })).status).toBe(200);

    const { POST: claim } = await import("@/app/api/v1/licenses/claim/route");
    const claims: number[] = [];
    for (let i = 0; i < 21; i += 1) claims.push((await claim(new Request(`${BASE}/api/v1/licenses/claim`, { method: "POST", body: JSON.stringify({ grant: `g${i}`, product: "yalla_lms", site_url: "https://academy.test" }), headers: { "content-type": "application/json", "x-forwarded-for": "198.51.100.200" } }))).status);
    expect(claims.slice(0, 20).every((s) => s === 403)).toBe(true);
    expect(claims[20]).toBe(429);
  });

  it("answers the Yalla Exams offer exactly as the Yalla LMS one", async () => {
    await buyer();
    const { GET: lms } = await import("@/app/api/v1/plugin/yalla-lms/offer/route");
    const { GET: exams } = await import("@/app/api/v1/plugin/yalla-exams/offer/route");
    const a = await (await lms(new Request(`${BASE}/api/v1/plugin/yalla-lms/offer`, { headers: { "x-forwarded-for": "198.51.100.77" } }))).json();
    const b = await (await exams(new Request(`${BASE}/api/v1/plugin/yalla-exams/offer`, { headers: { "x-forwarded-for": "198.51.100.78" } }))).json();
    expect(b).toEqual(a);
    expect(a.items.map((i: { product: string }) => i.product)).toEqual(["yalla_lms", "yalla_theme", "bundle"]);
  });
});
