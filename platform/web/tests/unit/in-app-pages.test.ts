import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const jar = new Map<string, string>();
const world = vi.hoisted(() => ({ store: null as never as import("@/lib/data/memory").MemoryStore, staff: null as never as import("@/lib/staff/store/memory").MemoryStaffStore }));
vi.mock("@/lib/data", async (real) => ({ ...(await real<object>()), getStore: async () => world.store }));
vi.mock("@/lib/staff/store/server", () => ({ getStaffStore: async () => world.staff }));
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) => (jar.has(name) ? { name, value: jar.get(name)! } : undefined),
    has: (name: string) => jar.has(name),
    set: (name: string, value: string) => void jar.set(name, value),
    delete: (name: string) => void jar.delete(name),
  }),
  headers: async () => new Headers(),
}));
vi.mock("react", async (real) => ({ ...(await real<object>()), cache: (run: unknown) => run }));
vi.mock("next/navigation", () => ({
  redirect: (to: string) => {
    throw new Error(`to ${to}`);
  },
}));

import { GET } from "@/app/api/in-app/open/route";
import { adminMenu } from "@/lib/admin/menu";
import { waitingIn } from "@/lib/admin/menu-counts";
import type { AdminRole } from "@/lib/admin/permissions";
import { activateClient } from "@/lib/admin/clients";
import { newApp } from "@/lib/app/setup";
import { registerClient } from "@/lib/auth/accounts";
import { hashPassword } from "@/lib/auth/password";
import { getAdminRole, getClientContext, getCurrentUser, requireAdmin, sessionPhone } from "@/lib/auth/session";
import { MemoryStore } from "@/lib/data/memory";
import type { App, User } from "@/lib/data/types";
import { boughtPath, IN_APP_COOKIE, inAppPath, NOT_HERE } from "@/lib/in-app/paths";
import { adminPageWord, hasAdminPageWord } from "@/lib/in-app/words";
import { handleOwner } from "@/lib/owner/service";
import { MemoryStaffStore } from "@/lib/staff/store/memory";
import { proxy } from "@/proxy";
import { NextRequest } from "next/server";
import { OTHER_SETTINGS, SETTINGS_PAGES } from "@/app/admin/settings/pages";
import { expectOwnerContract } from "./owner-contract";
import { KEY } from "./helpers";

/** 315 The website's pages inside Yallapp Business: who gets a ticket, that it opens once and for that phone alone, and what isn't there. */

const SECRET = "test-signing-secret-0123456789abcdef0123456789";
const PASSWORD = "a-long-owner-password";
let owner: User;
let app: App;
let now: Date;

const call = async (method: string, path: string, options: { body?: unknown; token?: string; route?: string; lang?: string } = {}) => {
  const result = await handleOwner(
    { store: world.store, staff: world.staff, now, ip: "198.51.100.7", signingSecret: SECRET, encryptionKey: KEY, baseUrl: "https://yallapp.test", paymentUrls: {}, media: null, mail: async () => undefined },
    { method, path: path.split("/"), query: new URLSearchParams(), body: options.body, token: options.token ?? null, acceptLanguage: options.lang ?? "en" },
  );
  if (options.route) expectOwnerContract(method.toLowerCase(), options.route, result);
  return result as { status: number; body: any }; // eslint-disable-line @typescript-eslint/no-explicit-any
};
const signIn = async (email: string) => (await call("POST", "auth/sign-in", { body: { email, password: PASSWORD, staff: true, device: { name: "Phone", platform: "ios" } } })).body;
const open = (ticket: string | null) => GET(new Request("https://yallapp.test/api/in-app/open", { headers: ticket ? { "x-yallapp-ticket": ticket } : {} }));
const ownerTicket = async (token: string, path = "/dashboard/languages") => (await call("POST", `apps/${app.id}/pages/open`, { token, body: { path }, route: "/apps/{app_id}/pages/open" })).body.ticket as string;

async function teamMember(email: string, role: AdminRole) {
  const user = await world.store.createUser({ email, name: "Team", passwordHash: await hashPassword(PASSWORD), now });
  await world.store.saveAdminMember({ userId: user.id, role, addedBy: null, addedAt: now } as never);
  return user;
}

beforeEach(async () => {
  vi.stubEnv("SESSION_SECRET", "session-secret-0123456789abcdef0123456789");
  vi.stubEnv("LICENSE_SIGNING_SECRET", SECRET);
  vi.stubEnv("SIGNING_SECRET", SECRET);
  vi.stubEnv("APP_URL", "https://yallapp.test");
  // The session's own clock is the real one.
  now = new Date();
  jar.clear();
  world.store = new MemoryStore();
  world.staff = new MemoryStaffStore();
  const made = await registerClient(world.store, { name: "Leyla Kaya", email: "leyla@shop.test", whatsapp: "+905446731942", siteUrl: "", password: null }, now);
  owner = made.user;
  await world.store.updateUser(owner.id, { passwordHash: await hashPassword(PASSWORD) }, now);
  app = { ...newApp(made.client.id, null, now, "store", null), backend: "hosted", websiteDoneAt: now, connector: { kind: "catalog" } } as App;
  await world.store.createApp(app);
  await activateClient(world.store, { clientId: made.client.id, appId: app.id, plan: "pro", activeUntil: new Date(now.getTime() + 90 * 86_400_000), paymentNote: "" }, KEY, now);
});
afterEach(() => vi.unstubAllEnvs());

describe("315 an owner's pages in the app", () => {
  it("lists the dashboard's pages, without the plan's and what is bought", async () => {
    const { access_token: token } = await signIn("leyla@shop.test");
    const { body } = await call("GET", `apps/${app.id}/pages`, { token, route: "/apps/{app_id}/pages", lang: "ar" });
    const paths = body.groups.flatMap((g: { items: { path: string }[] }) => g.items.map((i) => i.path)) as string[];
    expect(paths).toEqual(expect.arrayContaining(["/dashboard/setup", "/dashboard/languages", "/dashboard/payments", "/dashboard/selling", "/dashboard/catalog", "/dashboard/team", "/dashboard/publishing"]));
    expect(paths.filter((p) => /license|invoices|addons|yalla|contracts|^\/dashboard$/.test(p))).toEqual([]);
    for (const g of body.groups) for (const i of g.items) expect(i.label, i.path).toMatch(/[\u0600-\u06ff]/);
    await world.store.updateApp(app.id, { section: "studio" } as never, new Date());
    const studio = await call("GET", `apps/${app.id}/pages`, { token });
    expect(studio.body.groups.flatMap((g: { items: { path: string }[] }) => g.items.map((i) => i.path))).toEqual(expect.arrayContaining(["/studio/editor", "/studio/project/languages", "/studio/project/catalog"]));
  });

  it("opens one signed in, on the phone's app, once", async () => {
    const { access_token: token } = await signIn("leyla@shop.test");
    const ticket = await ownerTicket(token);
    const response = await open(ticket);
    expect(response.status).toBe(303);
    expect(response.headers.get("location")).toBe("https://yallapp.test/dashboard/languages");
    expect(response.headers.get("set-cookie")).toContain(`${IN_APP_COOKIE}=1`);
    expect((await getCurrentUser())?.id).toBe(owner.id);
    expect((await getClientContext())?.app?.id).toBe(app.id);
    expect(await sessionPhone()).toMatchObject({ side: "owner" });
    expect((await open(ticket)).status).toBe(401);
    expect((await open(null)).status).toBe(401);
    expect((await open(`${ticket.slice(0, -1)}x`)).status).toBe(401);
  });

  it("ends when the phone signs out", async () => {
    const { access_token: token } = await signIn("leyla@shop.test");
    const late = await ownerTicket(token);
    await open(await ownerTicket(token));
    expect(await getCurrentUser()).not.toBeNull();
    expect((await call("POST", "auth/sign-out", { token })).status).toBe(204);
    expect(await getCurrentUser()).toBeNull();
    expect((await open(late)).status).toBe(401);
  });

  it("opens only its own pages, for an app of theirs", async () => {
    const { access_token: token } = await signIn("leyla@shop.test");
    for (const path of ["/admin/settings", "https://evil.test/dashboard", "//evil.test", "/dashboard/../admin", "/dashboard/license", "/studio/project/addons", "/api/session/ended", "/dashboard\\@evil.test", 5]) {
      expect((await call("POST", `apps/${app.id}/pages/open`, { token, body: { path } })).status, String(path)).toBe(400);
    }
    expect((await call("POST", "apps/00000000-0000-4000-8000-000000000000/pages/open", { token, body: { path: "/dashboard/languages" } })).status).toBe(404);
    expect((await call("POST", `apps/${app.id}/pages/open`, { body: { path: "/dashboard/languages" } })).status).toBe(401);
  });

  it("sends the plan's pages to a page that says where they are, in the app only", async () => {
    const go = (path: string, cookie?: string) => proxy(new NextRequest(`https://yallapp.test${path}`, { headers: cookie ? { cookie } : {} }));
    expect((await go("/dashboard/license", `${IN_APP_COOKIE}=1`)).headers.get("location")).toBe(`https://yallapp.test${NOT_HERE}`);
    expect((await go("/ar/studio/project/addons", `${IN_APP_COOKIE}=1`)).status).toBe(307);
    expect((await go("/dashboard/license")).headers.get("location")).toBeNull();
    expect((await go("/dashboard/languages", `${IN_APP_COOKIE}=1`)).headers.get("location")).toBeNull();
    expect(boughtPath("/studio/market/mine")).toBe(true);
    expect(inAppPath("owner", "/dashboard/languages?tab=texts")).toBe("/dashboard/languages?tab=texts");
  });
});

describe("315 the admin's pages in the app", () => {
  it("has every page of the admin's menu and settings, by role, in the person's language", async () => {
    await teamMember("sara@yallapp.test", "support");
    const token = (await signIn("sara@yallapp.test")).staff.access_token;
    const { body } = await call("GET", "staff/pages", { token, route: "/staff/pages" });
    const items = body.groups.flatMap((g: { items: { path: string; read_only: boolean }[] }) => g.items) as { path: string; read_only: boolean }[];
    const menu = adminMenu(await waitingIn(world.store));
    for (const href of [...menu.flatMap((g) => g.items.map((i) => i.href)), ...SETTINGS_PAGES.map((s) => s.href), ...OTHER_SETTINGS.map((s) => s.href)]) expect(items.map((i) => i.path)).toContain(href);
    const at = (path: string) => items.find((i) => i.path === path)!.read_only;
    expect([at("/admin/clients"), at("/admin/publishing"), at("/admin/plans"), at("/admin/settings/payments"), at("/admin/analytics"), at("/admin/account")]).toEqual([false, false, true, true, false, false]);
    for (const label of [...menu.flatMap((g) => [g.label ?? "Overview", ...g.items.map((i) => i.label)]), ...SETTINGS_PAGES.map((s) => s.label), ...OTHER_SETTINGS.map((s) => s.label)]) {
      expect(hasAdminPageWord(label), label).toBe(true);
      expect(adminPageWord("ar", label)).toBeTruthy();
    }
  });

  it("opens one with the person's own role", async () => {
    await teamMember("vera@yallapp.test", "viewer");
    const token = (await signIn("vera@yallapp.test")).staff.access_token;
    const { body } = await call("POST", "staff/pages/open", { token, body: { path: "/admin/settings/email" }, route: "/staff/pages/open" });
    expect((await open(body.ticket)).headers.get("location")).toBe("https://yallapp.test/admin/settings/email");
    expect(await getAdminRole()).toBe("viewer");
    await expect(requireAdmin("settings.edit")).rejects.toThrow("to /admin?denied=settings.edit");
    expect((await call("POST", "staff/pages/open", { token, body: { path: "/dashboard/languages" } })).status).toBe(404);
    expect((await call("GET", "staff/pages", {})).status).toBe(401);
    // Taken off the team: out at the next page.
    await world.store.deleteAdminMember((await getCurrentUser())!.id);
    expect(await getAdminRole()).toBeNull();
  });

  it("never opens the admin from the business's side of the same person", async () => {
    const both = await signIn("leyla@shop.test");
    await world.store.saveAdminMember({ userId: owner.id, role: "owner", addedBy: null, addedAt: now } as never);
    await open(await ownerTicket(both.access_token));
    expect(await getAdminRole()).toBeNull();
    await expect(requireAdmin()).rejects.toThrow("to /dashboard");
  });
});
