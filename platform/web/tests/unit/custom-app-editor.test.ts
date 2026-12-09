import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AUDIT_ACTIONS } from "@/lib/admin/audit-actions";
import { can, type AdminRole } from "@/lib/admin/permissions";
import { newApp } from "@/lib/app/setup";
import { KNOWN_CUSTOM_APPS } from "@/lib/custom-apps";
import { checkLook, editorDefaults, editorFields, editorOf, effectiveValues, linkProblem, lookForApp, needsPublish } from "@/lib/custom-apps/editor";
import { EDITORS } from "@/lib/custom-apps/editors.generated";
import { BEDO_PRO_SEED } from "@/lib/custom-apps/seed";
import { MemoryStore } from "@/lib/data/memory";
import type { App, Client, User } from "@/lib/data/types";
import { NOW, setupClient } from "./helpers";

/**
 * 257 Studio for an app built from a custom app: the fields its editor.json
 * declares, saved for the app and read by it live. Every custom app has an
 * editor and a Studio preview; nothing changed means the app as designed.
 */

const WEB = process.cwd();
const ROOT = path.resolve(WEB, "../..");
const SITE = "https://australiandentalacademy.com";

const state: { store: MemoryStore; role: AdminRole; context: { user: User; staff: null; client: Client; app: App | null } | null } = { store: new MemoryStore(), role: "admin", context: null };
type Entry = { action: string; target: { type: string; id: unknown }; summary: string; clientId?: string | null; after?: unknown };
const audit = vi.fn<(entry: Entry) => Promise<null>>(async () => null);
const blobs = new Map<string, { data: Buffer; contentType: string }>();

class Redirected extends Error {
  constructor(readonly url: string) {
    super(`redirect ${url}`);
  }
}

vi.mock("@/lib/auth/session", () => ({
  requireAdmin: vi.fn(async (permission = "view") => {
    if (!can(state.role, permission)) throw new Redirected(`/admin?denied=${permission}`);
    return { id: "u-admin", email: "team@yallapp.test" };
  }),
  clientFor: vi.fn(async () => state.context),
  mayUseDashboard: () => true,
}));
vi.mock("@/lib/data", () => ({ getStore: async () => state.store }));
vi.mock("@/lib/admin/audit", () => ({ recordAudit: (entry: Entry) => audit(entry) }));
vi.mock("@/lib/blobs", () => ({
  getBlobStore: () => ({
    put: async (key: string, data: Buffer, contentType: string) => void blobs.set(key, { data, contentType }),
    get: async (key: string) => blobs.get(key) ?? null,
    delete: async (key: string) => void blobs.delete(key),
  }),
}));
vi.mock("@/lib/dashboard-lang", async () => {
  const { getDashT } = await import("@/i18n/dashboard");
  return { dashboardText: async () => ({ t: getDashT("en"), lang: "en", dir: "ltr" }) };
});
vi.mock("next/cache", () => ({ revalidatePath: vi.fn(), revalidateTag: vi.fn() }));
vi.mock("next/navigation", () => ({
  redirect: (url: string) => {
    throw new Redirected(url);
  },
}));
vi.mock("@/lib/env", async (importOriginal) => ({ ...(await importOriginal<object>()), appUrl: () => "https://yallapp.com.tr" }));

const { saveCustomAppLookAction, uploadCustomAppLogoAction, resetCustomAppLookAction } = await import("@/app/actions/studio-custom-app");
const { GET: lookRoute } = await import("@/app/api/v1/custom-apps/[appId]/look/route");
const { GET: logoRoute } = await import("@/app/api/custom-apps/look/[name]/route");

const bedo = editorOf("bedo-pro");

function form(values: Record<string, string | Blob>): FormData {
  const data = new FormData();
  for (const [key, value] of Object.entries(values)) data.set(key, value);
  return data;
}

async function assignedApp() {
  const setup = await setupClient();
  state.store = setup.store;
  const client = (await state.store.getClientById(setup.client.id))!;
  const app: App = { ...newApp(client.id, SITE, NOW), appName: "ADA" };
  await state.store.createApp(app);
  await state.store.createCustomAppAssignment({ id: "as-1", customAppId: BEDO_PRO_SEED.id, clientId: client.id, appId: app.id, createdAt: NOW, createdBy: "team@yallapp.test" });
  const user = (await state.store.getUserById(client.userId))!;
  state.context = { user, staff: null, client, app };
  return { client, app };
}

const lookOf = async (appId: string) => (await lookRoute(new Request(`https://yallapp.com.tr/api/v1/custom-apps/${appId}/look`), { params: Promise.resolve({ appId }) })) as Response;

beforeEach(() => {
  state.store = new MemoryStore();
  state.role = "admin";
  state.context = null;
  audit.mockClear();
  blobs.clear();
});

describe("257 every custom app appears in Studio", () => {
  const folders = readdirSync(path.join(ROOT, "custom-apps"), { withFileTypes: true })
    .filter((d) => d.isDirectory() && existsSync(path.join(ROOT, "custom-apps", d.name, "custom-app.json")))
    .map((d) => d.name);

  it("has an editor.json, copied as it is (scripts/custom-app-editors.mjs)", () => {
    expect(folders.length).toBeGreaterThan(0);
    for (const slug of folders) {
      const file = path.join(ROOT, "custom-apps", slug, "editor.json");
      expect(existsSync(file), `custom-apps/${slug}/editor.json`).toBe(true);
      expect(EDITORS[slug], `run node scripts/custom-app-editors.mjs (${slug})`).toEqual(JSON.parse(readFileSync(file, "utf8")));
    }
    expect(Object.keys(EDITORS).sort()).toEqual([...folders].sort());
  });

  it("has its live preview built into public/ (build/scripts/custom_app_preview.sh)", () => {
    for (const slug of [...folders, ...KNOWN_CUSTOM_APPS]) {
      for (const file of ["index.html", "main.dart.js", "flutter_bootstrap.js", "source.sha256", "canvaskit/canvaskit.wasm"]) {
        expect(existsSync(path.join(WEB, "public/custom-apps", slug, "preview", file)), `${slug}/preview/${file}`).toBe(true);
      }
    }
  });

  it("a custom app without fields still gets its editor: an empty one", () => {
    expect(editorOf("not-in-the-repository")).toEqual({ version: 1, groups: [] });
    expect(editorDefaults(editorOf("not-in-the-repository"))).toEqual({});
  });

  it("Bedo Pro's fields, each with a default", () => {
    expect(editorFields(bedo).map((f) => f.id)).toEqual(["navy", "red", "sky", "logo", "visionA", "visionB", "heroA", "heroB", "heroLine", "bannerOn", "banner", "bannerLink", "homeSections", "tabs", "links"]);
    const defaults = editorDefaults(bedo);
    expect(defaults.navy).toBe("#0A2A47");
    expect(defaults.links).toMatchObject({ mock: "/mock_exam/", deleteAccount: "/account/delete/" });
  });
});

describe("257 what Studio accepts", () => {
  it("the defaults sent back are no change at all", () => {
    expect(checkLook(bedo, editorDefaults(bedo), SITE)).toEqual({ changes: {}, errors: {} });
  });

  it("keeps only the changes", () => {
    const input = { ...editorDefaults(bedo), red: "#0a7a3b", heroB: { en: "skill.", ar: "بثقة." }, tabs: { courses: true, learning: false, exams: true } };
    expect(checkLook(bedo, input, SITE)).toEqual({ changes: { red: "#0A7A3B", heroB: { en: "skill." }, tabs: { learning: false } }, errors: {} });
  });

  it("links: only pages on the app's own site, never one to buy, pay or call", () => {
    expect(linkProblem("/part-2/", SITE)).toBeNull();
    expect(linkProblem("https://www.australiandentalacademy.com/about/", SITE)).toBeNull();
    expect(linkProblem("https://evil.example/", SITE)).toBe("site");
    expect(linkProblem("//evil.example/", SITE)).toBe("site");
    expect(linkProblem("http://australiandentalacademy.com/about/", SITE)).toBe("site");
    expect(linkProblem("tel:+61300000000", SITE)).toBe("site");
    expect(linkProblem("javascript:alert(1)", SITE)).toBe("site");
    for (const selling of ["/checkout/", "/cart", "/shop/part-2/", "/product/adc", "/pricing/", "/?add-to-cart=12&order=1", "/my-account/payment-methods/", "/call-us/", "/membership-plans/"]) {
      expect(linkProblem(selling, SITE), selling).toBe("selling");
    }
    const { errors } = checkLook(bedo, { bannerLink: "/checkout/", links: { mock: "https://evil.example/", terms: "/terms/" } }, SITE);
    expect(errors).toEqual({ bannerLink: "selling", "links.mock": "site" });
  });

  it("texts are capped, colours are colours, sections are the app's own", () => {
    const { errors } = checkLook(
      bedo,
      {
        heroA: { en: "x".repeat(61) },
        navy: "navy",
        homeSections: [{ id: "program" }, { id: "program" }, { id: "why" }, { id: "courses" }, { id: "champions" }, { id: "vision" }],
        logo: "https://evil.example/logo.png",
      },
      SITE,
    );
    expect(errors).toEqual({ "heroA.en": "tooLong", navy: "invalid", homeSections: "invalid", logo: "invalid" });
  });

  it("effective values: the defaults with the changes", () => {
    const values = effectiveValues(bedo, { links: { mock: "/practice/" }, bannerOn: true });
    expect(values.bannerOn).toBe(true);
    expect(values.links).toMatchObject({ mock: "/practice/", results: "/dashboard/my-past-results/" });
    expect(needsPublish(bedo, { logo: "/api/custom-apps/look/x.png" })).toBe(true);
    expect(needsPublish(bedo, { red: "#000000" })).toBe(false);
    expect(lookForApp({ logo: "/api/custom-apps/look/a.png", red: "#000000" }, "https://yallapp.com.tr/")).toEqual({ logo: "https://yallapp.com.tr/api/custom-apps/look/a.png", red: "#000000" });
  });
});

describe("257 saving in Studio and the app reading it live", () => {
  it("saves only the changes for the app, with an audit entry, and the endpoint serves them", async () => {
    const { client, app } = await assignedApp();
    const before = await lookOf(app.id);
    expect(before.status).toBe(200);
    expect(await before.json()).toEqual({ custom_app: "bedo-pro", updated_at: null, values: {} });
    expect(before.headers.get("cache-control")).toContain("public");

    const values = { ...editorDefaults(bedo), bannerOn: true, banner: { en: "Part 2 opens Monday", ar: "" } };
    const result = await saveCustomAppLookAction({}, form({ values: JSON.stringify(values) }));
    expect(result.ok).toBe(true);
    expect((await state.store.getCustomAppLook(app.id))?.values).toEqual({ bannerOn: true, banner: { en: "Part 2 opens Monday" } });
    expect(audit).toHaveBeenCalledWith(expect.objectContaining({ action: "custom_app.look", clientId: client.id, after: { bannerOn: true, banner: { en: "Part 2 opens Monday" } } }));
    expect(AUDIT_ACTIONS["custom_app.look"]).toBeTruthy();

    const live = (await (await lookOf(app.id)).json()) as { values: Record<string, unknown> };
    expect(live.values).toEqual({ bannerOn: true, banner: { en: "Part 2 opens Monday" } });

    // Back to the defaults by hand: nothing kept.
    expect((await saveCustomAppLookAction({}, form({ values: JSON.stringify(editorDefaults(bedo)) }))).ok).toBe(true);
    expect(await state.store.getCustomAppLook(app.id)).toBeNull();
  });

  it("refuses a link off the site or to a selling page, and saves nothing", async () => {
    const { app } = await assignedApp();
    const result = await saveCustomAppLookAction({}, form({ values: JSON.stringify({ links: { privacy: "/checkout/" } }) }));
    expect(result.ok).toBeUndefined();
    expect(result.errors?.["links.privacy"]).toBeTruthy();
    expect(await state.store.getCustomAppLook(app.id)).toBeNull();
    expect(audit).not.toHaveBeenCalled();
  });

  it("a logo: PNG or JPEG only, served at its own address, and the app gets its full address", async () => {
    const { app } = await assignedApp();
    const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);
    const bad = await uploadCustomAppLogoAction({}, form({ image: new File([Buffer.from("<svg/>")], "x.svg", { type: "image/svg+xml" }) }));
    expect(bad.ok).toBeUndefined();
    const up = await uploadCustomAppLogoAction({}, form({ image: new File([png], "logo.png", { type: "image/png" }) }));
    expect(up.ok).toBe(true);
    const url = up.values!.url!;
    // 258 Named after its app.
    expect(url).toMatch(new RegExp(`^/api/custom-apps/look/${app.id}_[0-9a-f-]{36}\\.png$`));
    const name = url.split("/").pop()!;
    const served = await logoRoute(new Request(`https://yallapp.com.tr${url}`), { params: Promise.resolve({ name }) });
    expect(served.status).toBe(200);
    expect(served.headers.get("content-type")).toBe("image/png");
    expect((await saveCustomAppLookAction({}, form({ values: JSON.stringify({ logo: url }) }))).message).toContain("Publish");
    expect(((await (await lookOf(app.id)).json()) as { values: { logo: string } }).values.logo).toBe(`https://yallapp.com.tr${url}`);
    // 258 Saved again unchanged: nothing written. Another app's logo is refused; the old one goes once replaced.
    const audits = audit.mock.calls.length;
    await saveCustomAppLookAction({}, form({ values: JSON.stringify({ logo: url }) }));
    expect(audit.mock.calls.length).toBe(audits);
    const foreign = `/api/custom-apps/look/00000000-0000-0000-0000-000000000000_${"1".repeat(8)}-1111-1111-1111-${"1".repeat(12)}.png`;
    expect((await saveCustomAppLookAction({}, form({ values: JSON.stringify({ logo: foreign }) }))).ok).toBeUndefined();
    const next = (await uploadCustomAppLogoAction({}, form({ image: new File([png], "logo.png", { type: "image/png" }) }))).values!.url!;
    await saveCustomAppLookAction({}, form({ values: JSON.stringify({ logo: next }) }));
    expect((await logoRoute(new Request(`https://yallapp.com.tr${url}`), { params: Promise.resolve({ name }) })).status).toBe(404);
  });

  it("an app without a custom app has no look and no Studio editor of this kind", async () => {
    const setup = await setupClient();
    state.store = setup.store;
    const app: App = { ...newApp(setup.client.id, SITE, NOW), appName: "Other" };
    await state.store.createApp(app);
    expect((await lookOf(app.id)).status).toBe(404);
    expect((await lookOf("not-an-id")).status).toBe(404);
    const user = (await state.store.getUserById(setup.client.userId))!;
    state.context = { user, staff: null, client: setup.client, app };
    await expect(saveCustomAppLookAction({}, form({ values: "{}" }))).rejects.toThrow("redirect /studio");
  });

  it("unassigned, the app goes back to the Yallapp app: its look is no longer served", async () => {
    const { app } = await assignedApp();
    await saveCustomAppLookAction({}, form({ values: JSON.stringify({ red: "#000000" }) }));
    await state.store.deleteCustomAppAssignment("as-1");
    expect((await lookOf(app.id)).status).toBe(404);
  });

  it("Admin › Custom apps: back to defaults, for owners and admins only, in the audit log", async () => {
    const { app } = await assignedApp();
    await saveCustomAppLookAction({}, form({ values: JSON.stringify({ red: "#000000" }) }));
    audit.mockClear();
    state.role = "support";
    await expect(resetCustomAppLookAction(form({ appId: app.id }))).rejects.toThrow("denied=custom_apps.manage");
    expect(await state.store.getCustomAppLook(app.id)).not.toBeNull();
    state.role = "admin";
    await resetCustomAppLookAction(form({ appId: app.id }));
    expect(await state.store.getCustomAppLook(app.id)).toBeNull();
    expect(audit).toHaveBeenCalledWith(expect.objectContaining({ action: "custom_app.look_reset" }));
    expect(((await (await lookOf(app.id)).json()) as { values: object }).values).toEqual({});
  });
});
