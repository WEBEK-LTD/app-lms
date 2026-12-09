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
type Entry = { action: string; target: { type: string; id: unknown }; summary: string; clientId?: string | null; after?: unknown; actor?: unknown };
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
    list: async (prefix: string) => [...blobs.keys()].filter((key) => key.startsWith(prefix)),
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

/** A PNG's signature and header (its IHDR chunk), `width` by `height`. */
function pngOf(width: number, height: number): Buffer {
  const head = Buffer.alloc(33);
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]).copy(head, 0);
  head.writeUInt32BE(13, 8);
  head.write("IHDR", 12, "ascii");
  head.writeUInt32BE(width, 16);
  head.writeUInt32BE(height, 20);
  head.writeUInt8(8, 24);
  head.writeUInt8(6, 25);
  return head;
}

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
    const png = pngOf(512, 512);
    const bad = await uploadCustomAppLogoAction({}, form({ image: new File([Buffer.from("<svg/>")], "x.svg", { type: "image/svg+xml" }) }));
    expect(bad.ok).toBeUndefined();
    const up = await uploadCustomAppLogoAction({}, form({ image: new File([new Uint8Array(png)], "logo.png", { type: "image/png" }) }));
    expect(up.ok).toBe(true);
    const url = up.values!.url!;
    expect(url).toMatch(new RegExp(`^/api/custom-apps/look/${app.id}_[0-9a-f-]{36}\\.png$`));
    const name = url.split("/").pop()!;
    const served = await logoRoute(new Request(`https://yallapp.com.tr${url}`), { params: Promise.resolve({ name }) });
    expect(served.status).toBe(200);
    expect(served.headers.get("content-type")).toBe("image/png");
    expect((await saveCustomAppLookAction({}, form({ values: JSON.stringify({ logo: url }) }))).message).toContain("Publish");
    expect(((await (await lookOf(app.id)).json()) as { values: { logo: string } }).values.logo).toBe(`https://yallapp.com.tr${url}`);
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
    // 258 Called by the Studio editor: an answer, never a redirect.
    expect(await saveCustomAppLookAction({}, form({ values: "{}" }))).toEqual({ message: "This app has no custom app any more. Reload the page." });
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

describe("custom-app logos and the audit log (the Studio review's leftovers)", () => {
  const upload = async (data: Buffer) => uploadCustomAppLogoAction({}, form({ image: new File([new Uint8Array(data)], "logo.png", { type: "image/png" }) }));

  it("a logo is tied to its app: kept in its folder, and another app's can't be saved", async () => {
    const { app } = await assignedApp();
    const up = await upload(pngOf(256, 256));
    const name = up.values!.url!.split("/").pop()!;
    expect([...blobs.keys()]).toEqual([`custom-app-look/${app.id}/${name.slice(app.id.length + 1)}`]);
    // Another app's logo (or a made-up name) is refused.
    const other = `/api/custom-apps/look/00000000-0000-4000-8000-000000000000_${"1".repeat(8)}-1111-4111-8111-${"1".repeat(12)}.png`;
    const refused = await saveCustomAppLookAction({}, form({ values: JSON.stringify({ logo: other }) }));
    expect(refused.errors?.logo).toBeTruthy();
    // A logo from before (no app in its name) only when it is the one the app already shows.
    const legacy = `/api/custom-apps/look/${"2".repeat(8)}-2222-4222-8222-${"2".repeat(12)}.png`;
    expect((await saveCustomAppLookAction({}, form({ values: JSON.stringify({ logo: legacy }) }))).errors?.logo).toBeTruthy();
    await state.store.saveCustomAppLook({ appId: app.id, customAppId: BEDO_PRO_SEED.id, values: { logo: legacy }, updatedAt: NOW, updatedBy: "x@y.test" });
    expect((await saveCustomAppLookAction({}, form({ values: JSON.stringify({ logo: legacy, red: "#000000" }) }))).ok).toBe(true);
  });

  it("over 1 MB or 4096 pixels a side, or not a readable image: refused", async () => {
    await assignedApp();
    expect((await upload(pngOf(4097, 100))).message).toMatch(/4096/);
    expect((await upload(Buffer.concat([pngOf(100, 100), Buffer.alloc(1024 * 1024)]))).message).toMatch(/1 MB/);
    expect((await upload(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]))).ok).toBeUndefined();
    expect(blobs.size).toBe(0);
  });

  it("a replaced or removed logo's file goes, and so do uploads never saved", async () => {
    const { app } = await assignedApp();
    const first = (await upload(pngOf(64, 64))).values!.url!;
    const unsaved = (await upload(pngOf(64, 64))).values!.url!;
    await saveCustomAppLookAction({}, form({ values: JSON.stringify({ logo: first }) }));
    expect(blobs.size).toBe(1);
    const second = (await upload(pngOf(64, 64))).values!.url!;
    await saveCustomAppLookAction({}, form({ values: JSON.stringify({ logo: second }) }));
    const keys = [...blobs.keys()];
    expect(keys).toHaveLength(1);
    expect(keys[0]).toContain(second.split("_").pop()!);
    expect(keys.some((k) => k.includes(unsaved.split("_").pop()!))).toBe(false);
    // Back to the designed logo: no file left.
    await saveCustomAppLookAction({}, form({ values: JSON.stringify({ logo: null }) }));
    expect(blobs.size).toBe(0);
    // Admin's back to defaults removes its files too.
    const third = (await upload(pngOf(64, 64))).values!.url!;
    await saveCustomAppLookAction({}, form({ values: JSON.stringify({ logo: third }) }));
    await resetCustomAppLookAction(form({ appId: app.id }));
    expect(blobs.size).toBe(0);
  });

  it("the same values saved again: no audit entry; a real change: one, by whoever saved it", async () => {
    const { app } = await assignedApp();
    await saveCustomAppLookAction({}, form({ values: JSON.stringify({ red: "#000000" }) }));
    expect(audit).toHaveBeenCalledTimes(1);
    audit.mockClear();
    // Sent again (defaults and all): nothing changed, nothing recorded.
    expect((await saveCustomAppLookAction({}, form({ values: JSON.stringify({ ...editorDefaults(bedo), red: "#000000" }) }))).ok).toBe(true);
    expect(audit).not.toHaveBeenCalled();
    // Nothing changed on an app as designed: nothing either.
    await saveCustomAppLookAction({}, form({ values: JSON.stringify(editorDefaults(bedo)) }));
    audit.mockClear();
    await saveCustomAppLookAction({}, form({ values: JSON.stringify(editorDefaults(bedo)) }));
    expect(audit).not.toHaveBeenCalled();
    // A staff member in the client's dashboard: the look and the log name them, not the client.
    const staff = { ...state.context!.user, id: "u-staff", email: "staff@yallapp.test" };
    state.context = { ...state.context!, staff } as unknown as typeof state.context;
    await saveCustomAppLookAction({}, form({ values: JSON.stringify({ red: "#111111" }) }));
    expect((await state.store.getCustomAppLook(app.id))?.updatedBy).toBe("staff@yallapp.test");
    expect(audit).toHaveBeenCalledTimes(1);
    expect(audit.mock.calls[0]![0]).toMatchObject({ actor: expect.objectContaining({ email: "staff@yallapp.test" }) });
  });

  it("the look is cached briefly: a change is in the app within about a minute and a half", async () => {
    const { app } = await assignedApp();
    const cache = (await lookOf(app.id)).headers.get("cache-control")!;
    const seconds = (name: string) => Number(new RegExp(`${name}=(\\d+)`).exec(cache)?.[1] ?? NaN);
    expect(seconds("max-age")).toBeLessThanOrEqual(30);
    expect(seconds("s-maxage")).toBeLessThanOrEqual(30);
    expect(seconds("stale-while-revalidate")).toBeLessThanOrEqual(60);
  });
});
