import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AUDIT_ACTIONS, AUDIT_TARGETS } from "@/lib/admin/audit-actions";
import { can, type AdminRole } from "@/lib/admin/permissions";
import { newApp, queueBuild } from "@/lib/app/setup";
import { buildSummary } from "@/lib/builds/pipeline";
import { customAppOf, KNOWN_CUSTOM_APPS, resolveCustomApp } from "@/lib/custom-apps";
import { BEDO_PRO_SEED } from "@/lib/custom-apps/seed";
import { MemoryStore } from "@/lib/data/memory";
import type { App, CustomApp, CustomAppAssignment } from "@/lib/data/types";
import { days, licenseOf, NOW, setupClient } from "./helpers";

/**
 * 255 Custom apps: apps of their own made for clients (custom-apps/<slug>/),
 * assigned by the team to accounts or apps. Only assigned apps are built
 * from one; every other app builds as before.
 */

const state: { store: MemoryStore; role: AdminRole } = { store: new MemoryStore(), role: "admin" };
type Entry = { action: string; target: { type: string; id: unknown }; summary: string; clientId?: string };
const audit = vi.fn<(entry: Entry) => Promise<null>>(async () => null);

class Redirected extends Error {
  constructor(readonly url: string) {
    super(`redirect ${url}`);
  }
}

vi.mock("@/lib/auth/session", () => ({
  requireAdmin: vi.fn(async (permission = "view") => {
    if (!can(state.role, permission)) throw new Redirected(`/admin?denied=${permission}`);
    return { id: "u-admin", email: "team@yallapp.test", name: "Team", adminRole: state.role };
  }),
}));
vi.mock("@/lib/data", () => ({ getStore: async () => state.store }));
vi.mock("@/lib/admin/audit", () => ({ recordAudit: (entry: Entry) => audit(entry) }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn(), revalidateTag: vi.fn() }));
vi.mock("next/navigation", () => ({
  redirect: (url: string) => {
    throw new Redirected(url);
  },
}));

const { assignCustomAppAction, removeCustomAppAssignmentAction, saveCustomAppAction } = await import("@/app/actions/admin-custom-apps");

const assetUrl = (id: string) => `https://yallapp.com.tr/api/v1/assets/${id}`;

function form(values: Record<string, string>): FormData {
  const data = new FormData();
  for (const [key, value] of Object.entries(values)) data.set(key, value);
  return data;
}

function completeApp(clientId: string, patch: Partial<App> = {}): App {
  return {
    ...newApp(clientId, "https://australiandentalacademy.com", NOW),
    websiteDoneAt: NOW,
    appName: "ADA",
    shortName: "ADA",
    iconAssetId: "7f1d2c4e-1111-4222-8333-944455556666",
    brandingDoneAt: NOW,
    androidPackage: "com.australiandentalacademy.app",
    iosBundleId: "com.australiandentalacademy.app",
    storeTitle: "ADA",
    shortDescription: "Courses for dentists.",
    fullDescription: "The academy's courses, lessons and exams for dentists preparing for the ADC exams.",
    supportEmail: "help@ada.test",
    privacyUrl: "https://ada.test/privacy",
    listingDoneAt: NOW,
    publishingDoneAt: NOW,
    googlePlayKeyEncrypted: "v1.play",
    ...patch,
  };
}

async function academy() {
  const setup = await setupClient({ plan: "growth", activeUntil: days(60) });
  const store = setup.store;
  const client = (await store.getClientById(setup.client.id))!;
  const app = completeApp(client.id);
  await store.createApp(app);
  const license = await licenseOf(store, client.id);
  return { store, client, app, license };
}

const assignment = (patch: Partial<CustomAppAssignment>): CustomAppAssignment => ({
  id: `a-${Math.random()}`,
  customAppId: BEDO_PRO_SEED.id,
  clientId: "c1",
  appId: null,
  createdAt: NOW,
  createdBy: "team@yallapp.test",
  ...patch,
});

beforeEach(() => {
  state.store = new MemoryStore();
  state.role = "admin";
  audit.mockClear();
});

describe("255 the custom apps the build knows", () => {
  it("are exactly the folders custom-apps/<slug>/ with their custom-app.json", () => {
    const root = path.resolve(process.cwd(), "../../custom-apps");
    const folders = existsSync(root) ? readdirSync(root, { withFileTypes: true }).filter((d) => d.isDirectory() && existsSync(path.join(root, d.name, "custom-app.json"))) : [];
    const slugs = folders.map((d) => {
      const manifest = JSON.parse(readFileSync(path.join(root, d.name, "custom-app.json"), "utf8")) as { slug: string };
      expect(manifest.slug).toBe(d.name);
      return manifest.slug;
    });
    expect(slugs.sort()).toEqual([...KNOWN_CUSTOM_APPS].sort());
  });

  it("starts with Bedo Pro, the Australian Dental Academy's app, assigned to nobody", async () => {
    const store = new MemoryStore();
    expect(await store.listCustomApps()).toEqual([BEDO_PRO_SEED]);
    expect(await store.listCustomAppAssignments({})).toEqual([]);
    expect(BEDO_PRO_SEED).toMatchObject({ slug: "bedo-pro", name: "Bedo Pro", siteName: "Australian Dental Academy", siteUrl: "https://australiandentalacademy.com", status: "active" });
    const sql = readFileSync(path.resolve(process.cwd(), "drizzle/0188_custom_apps.sql"), "utf8");
    expect(sql).toContain(`'${BEDO_PRO_SEED.id}', 'bedo-pro', 'Bedo Pro', 'Australian Dental Academy', 'https://australiandentalacademy.com', 'active'`);
    expect(sql).not.toContain("INSERT IGNORE INTO `custom_app_assignments`");
  });
});

describe("255 which custom app an app is built from", () => {
  const other: CustomApp = { ...BEDO_PRO_SEED, id: "other", slug: "other-app", name: "Other" };
  const app = { id: "app-1", clientId: "c1" };

  it("is the one assigned to the app, else the one for the whole account, else none", () => {
    expect(resolveCustomApp(app, [], [BEDO_PRO_SEED])).toBeNull();
    expect(resolveCustomApp(app, [assignment({ appId: null })], [BEDO_PRO_SEED])?.slug).toBe("bedo-pro");
    expect(resolveCustomApp(app, [assignment({ appId: "app-1" })], [BEDO_PRO_SEED])?.slug).toBe("bedo-pro");
    const both = [assignment({ appId: null, customAppId: "other" }), assignment({ appId: "app-1" })];
    expect(resolveCustomApp(app, both, [BEDO_PRO_SEED, other])?.slug).toBe("bedo-pro");
    // Another app of the same account takes the account's.
    expect(resolveCustomApp({ id: "app-2", clientId: "c1" }, both, [BEDO_PRO_SEED, other])?.slug).toBe("other-app");
  });

  it("ignores drafts and retired ones, and other clients' assignments", () => {
    expect(resolveCustomApp(app, [assignment({ appId: "app-1" })], [{ ...BEDO_PRO_SEED, status: "retired" }])).toBeNull();
    expect(resolveCustomApp(app, [assignment({ appId: null })], [{ ...BEDO_PRO_SEED, status: "draft" }])).toBeNull();
    expect(resolveCustomApp(app, [assignment({ clientId: "c2", appId: null }), assignment({ clientId: "c2", appId: "app-1" })], [BEDO_PRO_SEED])).toBeNull();
  });
});

describe("255 builds carry their custom app to the pipeline", () => {
  it("leaves every other app's build as before: no custom app", async () => {
    const { store, client, app, license } = await academy();
    const queued = await queueBuild(store, { client, app, license, versionName: "1.0.0" }, NOW, assetUrl);
    if (!queued.ok) throw new Error(queued.reason);
    expect(queued.build).not.toHaveProperty("customApp");
    expect(buildSummary(queued.build).custom_app).toBeNull();
    expect(queued.build.config).not.toHaveProperty("custom_app");
  });

  it("builds an assigned app from its custom app, and from Yallapp's app again once unassigned", async () => {
    const { store, client, app, license } = await academy();
    await store.createCustomAppAssignment(assignment({ clientId: client.id, appId: app.id }));
    expect((await customAppOf(store, app))?.slug).toBe("bedo-pro");
    const first = await queueBuild(store, { client, app, license, versionName: "1.0.0" }, NOW, assetUrl);
    if (!first.ok) throw new Error(first.reason);
    expect(first.build.customApp).toBe("bedo-pro");
    expect(buildSummary(first.build)).toMatchObject({ custom_app: "bedo-pro" });
    // The build config is the same as any app's: identity, site and keys come from the dashboard.
    expect(first.build.config).not.toHaveProperty("custom_app");
    expect(first.build.config).toMatchObject({ android_package: "com.australiandentalacademy.app", ios_bundle_id: "com.australiandentalacademy.app", site_url: "https://australiandentalacademy.com" });

    await store.updateBuild(first.build.id, { status: "ready", finishedAt: NOW }, NOW);
    const [only] = await store.listCustomAppAssignments({ clientId: client.id });
    await store.deleteCustomAppAssignment(only!.id);
    const next = await queueBuild(store, { client, app, license, versionName: "1.0.1" }, new Date(NOW.getTime() + 60_000), assetUrl);
    if (!next.ok) throw new Error(next.reason);
    expect(buildSummary(next.build).custom_app).toBeNull();
  });
});

describe("255 Admin › Custom apps actions", () => {
  it("are for owners and admins only; support and viewers only see the page", async () => {
    expect((["owner", "admin", "support", "viewer"] as const).map((role) => can(role, "custom_apps.manage"))).toEqual([true, true, false, false]);
    for (const role of ["support", "viewer"] as const) {
      state.role = role;
      await expect(saveCustomAppAction({}, form({ name: "X", siteName: "X", siteUrl: "https://x.test", slug: "bedo-pro", status: "active" }))).rejects.toThrow("redirect /admin?denied=custom_apps.manage");
      await expect(assignCustomAppAction({}, form({ customAppId: BEDO_PRO_SEED.id, clientId: "c1" }))).rejects.toThrow(Redirected);
      await expect(removeCustomAppAssignmentAction(form({ assignmentId: "a1" }))).rejects.toThrow(Redirected);
    }
    expect(audit).not.toHaveBeenCalled();
    expect(AUDIT_ACTIONS).toHaveProperty(["custom_app.assign"]);
    expect(AUDIT_TARGETS).toHaveProperty(["custom_app"]);
  });

  it("edits a custom app, only with a slug the build knows and a real https address", async () => {
    const bad = await saveCustomAppAction({}, form({ id: BEDO_PRO_SEED.id, name: "", siteName: "ADA", siteUrl: "http://ada", slug: "not-built", status: "active", screenshots: "javascript:alert(1)" }));
    expect(Object.keys(bad.errors ?? {}).sort()).toEqual(["name", "screenshots", "siteUrl", "slug"]);
    const saved = await saveCustomAppAction(
      {},
      form({ id: BEDO_PRO_SEED.id, name: "Bedo Pro", siteName: "Australian Dental Academy", siteUrl: "https://australiandentalacademy.com/", slug: "bedo-pro", status: "draft", notes: "Waiting for the academy.", screenshots: "/custom-apps/bedo-pro/01-home.png\nhttps://cdn.test/2.png" }),
    );
    expect(saved).toMatchObject({ ok: true });
    expect(await state.store.getCustomApp(BEDO_PRO_SEED.id)).toMatchObject({ status: "draft", siteUrl: "https://australiandentalacademy.com", screenshots: ["/custom-apps/bedo-pro/01-home.png", "https://cdn.test/2.png"] });
    expect(audit).toHaveBeenCalledWith(expect.objectContaining({ action: "custom_app.edit", target: { type: "custom_app", id: BEDO_PRO_SEED.id } }));
    // A second custom app with the same code is refused.
    expect(await saveCustomAppAction({}, form({ name: "Copy", siteName: "Copy", siteUrl: "https://copy.test", slug: "bedo-pro", status: "draft" }))).toMatchObject({ errors: { slug: "Another custom app has this code." } });
  });

  it("assigns it to one app or a whole account, never twice, and removes it", async () => {
    const { client, app, store } = await academy();
    state.store = store;
    const one = await assignCustomAppAction({}, form({ customAppId: BEDO_PRO_SEED.id, clientId: client.id, appId: app.id }));
    expect(one).toMatchObject({ ok: true });
    expect(await assignCustomAppAction({}, form({ customAppId: BEDO_PRO_SEED.id, clientId: client.id, appId: app.id }))).toMatchObject({ message: expect.stringContaining("already has a custom app") });
    expect(await assignCustomAppAction({}, form({ customAppId: BEDO_PRO_SEED.id, clientId: client.id, appId: "not-their-app" }))).toMatchObject({ message: "That client or app isn't there any more." });
    const all = await assignCustomAppAction({}, form({ customAppId: BEDO_PRO_SEED.id, clientId: client.id, appId: "" }));
    expect(all).toMatchObject({ ok: true });
    const assignments = await store.listCustomAppAssignments({ customAppId: BEDO_PRO_SEED.id });
    expect(assignments.map((a) => a.appId).sort()).toEqual([app.id, null].sort());
    expect(audit).toHaveBeenCalledWith(expect.objectContaining({ action: "custom_app.assign", clientId: client.id }));

    const removed = await removeCustomAppAssignmentAction(form({ assignmentId: assignments.find((a) => a.appId === app.id)!.id }));
    expect(removed).toMatchObject({ ok: true, message: expect.stringContaining("goes back to the Yallapp app on its next build") });
    expect(await store.listCustomAppAssignments({ clientId: client.id })).toHaveLength(1);
    expect(await removeCustomAppAssignmentAction(form({ assignmentId: "gone" }))).toMatchObject({ message: "That client or app isn't there any more." });
  });
});
