import { beforeEach, describe, expect, it, vi } from "vitest";
import { AUDIT_ACTIONS } from "@/lib/admin/audit-actions";
import { can, type AdminRole } from "@/lib/admin/permissions";
import { MemoryStore } from "@/lib/data/memory";
import { builtInDocument, newSection } from "@/lib/site-editor/document";
import type { SiteDocument } from "@/lib/site-editor/types";

/**
 * 281 The site editor's saves: only with `site.edit`, never a document
 * that doesn't pass the checks, never over someone else's newer save,
 * each in the audit log (a save made by itself only at the start of a
 * sitting), and a publish refreshes the page on the site and in its cache.
 */

const state: { store: MemoryStore; role: AdminRole; email: string } = { store: new MemoryStore(), role: "admin", email: "sara@yallapp.test" };
type Entry = { action: string; target: { type: string; id: unknown }; summary: string };
const audit = vi.fn<(entry: Entry) => Promise<null>>(async () => null);
const blobs = new Map<string, { data: Buffer; contentType: string }>();
const revalidatePath = vi.fn();

class Redirected extends Error {
  constructor(readonly url: string) {
    super(`redirect ${url}`);
  }
}

vi.mock("@/lib/auth/session", () => ({
  requireAdmin: vi.fn(async (permission = "view") => {
    if (!can(state.role, permission)) throw new Redirected(`/admin?denied=${permission}`);
    return { id: "u-admin", email: state.email, name: "Sara", adminRole: state.role };
  }),
}));
vi.mock("@/lib/data", () => ({ getStore: async () => state.store }));
vi.mock("@/lib/admin/audit", () => ({ recordAudit: (entry: Entry) => audit(entry) }));
vi.mock("next/cache", () => ({ revalidatePath: (...args: unknown[]) => revalidatePath(...args), revalidateTag: vi.fn() }));
vi.mock("@/lib/blobs", () => ({
  getBlobStore: () => ({
    put: async (key: string, data: Buffer, contentType: string) => void blobs.set(key, { data, contentType }),
    get: async (key: string) => blobs.get(key) ?? null,
    delete: async (key: string) => void blobs.delete(key),
    list: async () => [...blobs.keys()],
  }),
}));

const { listSiteVersionsAction, publishSitePageAction, restoreSiteVersionAction, saveSiteDraftAction, uploadSiteImageAction } = await import("@/app/actions/site-editor");
const imageRoute = await import("@/app/api/site-images/[name]/route");

const withHeading = (text: string): SiteDocument => ({ version: 1, sections: [{ ...newSection("heading"), content: { en: { text } } }] });
const PNG = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.alloc(32)]);
const form = (data: Buffer, name = "a.png", type = "image/png") => {
  const f = new FormData();
  f.set("image", new File([new Uint8Array(data)], name, { type }));
  return f;
};

beforeEach(() => {
  state.store = new MemoryStore();
  state.role = "admin";
  state.email = "sara@yallapp.test";
  audit.mockClear();
  revalidatePath.mockClear();
  blobs.clear();
});

describe("281 the site editor's saves", () => {
  it("are for owners and admins (site.edit); support and viewers can look but not change", async () => {
    expect((["owner", "admin", "support", "viewer"] as const).map((role) => can(role, "site.edit"))).toEqual([true, true, false, false]);
    for (const action of ["site.draft", "site.publish", "site.restore", "site.image"]) expect(Object.keys(AUDIT_ACTIONS)).toContain(action);
    for (const role of ["support", "viewer"] as const) {
      state.role = role;
      await expect(saveSiteDraftAction({ page: "home", doc: withHeading("x"), rev: 0 })).rejects.toThrow("redirect /admin?denied=site.edit");
      await expect(publishSitePageAction({ page: "home", doc: withHeading("x"), rev: 0 })).rejects.toThrow(Redirected);
      await expect(restoreSiteVersionAction({ page: "home", version: 0, rev: 0 })).rejects.toThrow(Redirected);
      await expect(uploadSiteImageAction(form(PNG))).rejects.toThrow(Redirected);
      expect(await listSiteVersionsAction("home")).toEqual([]);
    }
    expect(await state.store.getSitePage("home")).toBeNull();
  });

  it("never saves a document that doesn't pass the checks, or a page that can't be edited yet", async () => {
    expect(await saveSiteDraftAction({ page: "home", doc: withHeading("<script>x</script>"), rev: 0 })).toMatchObject({ ok: false, error: expect.stringMatching(/without HTML/) });
    expect(await saveSiteDraftAction({ page: "terms", doc: withHeading("x"), rev: 0 })).toMatchObject({ ok: false, error: "This page can't be edited yet." });
    expect(await publishSitePageAction({ page: "home", doc: { version: 1, sections: "x" }, rev: 0 })).toMatchObject({ ok: false });
    expect(await saveSiteDraftAction({ page: "home", doc: withHeading("x"), rev: -1 })).toMatchObject({ ok: false });
    expect(await state.store.getSitePage("home")).toBeNull();
    expect(audit).not.toHaveBeenCalled();
  });

  it("saves the draft, and refuses a save started before someone else's, saying who", async () => {
    const first = await saveSiteDraftAction({ page: "home", doc: withHeading("Mine"), rev: 0 });
    expect(first).toMatchObject({ ok: true, rev: 1, version: 0 });
    state.email = "omar@yallapp.test";
    const late = await saveSiteDraftAction({ page: "home", doc: withHeading("His"), rev: 0 });
    expect(late).toMatchObject({ ok: false, rev: 1, conflict: { by: "sara@yallapp.test", published: false } });
    expect(late.ok ? "" : late.error).toBe("sara@yallapp.test saved a draft of this page since you opened it, so your change wasn't saved.");
    expect((await state.store.getSitePage("home"))?.draft?.sections[0]?.content.en?.text).toBe("Mine");
    // "Keep my changes": saving again from the version that's there now.
    expect(await saveSiteDraftAction({ page: "home", doc: withHeading("His"), rev: 1 })).toMatchObject({ ok: true, rev: 2 });
  });

  it("logs a save made by itself only at the start of a sitting, and every save by hand", async () => {
    await saveSiteDraftAction({ page: "home", doc: withHeading("1"), rev: 0, auto: true });
    await saveSiteDraftAction({ page: "home", doc: withHeading("2"), rev: 1, auto: true });
    await saveSiteDraftAction({ page: "home", doc: withHeading("3"), rev: 2, auto: true });
    expect(audit).toHaveBeenCalledTimes(1);
    expect(audit.mock.calls[0]![0]).toMatchObject({ action: "site.draft", target: { type: "site_page", id: "home" } });
    await saveSiteDraftAction({ page: "home", doc: withHeading("4"), rev: 3 });
    expect(audit).toHaveBeenCalledTimes(2);
    state.email = "omar@yallapp.test";
    await saveSiteDraftAction({ page: "home", doc: withHeading("5"), rev: 4, auto: true });
    expect(audit).toHaveBeenCalledTimes(3);
  });

  it("publishes, keeps each version, refreshes the page in every language, and brings a version back as the draft", async () => {
    const one = await publishSitePageAction({ page: "home", doc: withHeading("Live"), rev: 0, note: "  New   heading " });
    expect(one).toMatchObject({ ok: true, version: 1, rev: 1 });
    expect(revalidatePath).toHaveBeenCalledWith("/");
    expect(revalidatePath).toHaveBeenCalledWith("/[lang]", "page");
    expect(audit.mock.calls.at(-1)![0]).toMatchObject({ action: "site.publish", summary: expect.stringContaining("version 1): New heading") });
    const stale = await publishSitePageAction({ page: "home", doc: withHeading("Late"), rev: 0 });
    expect(stale).toMatchObject({ ok: false, conflict: { published: true } });
    expect(stale.ok ? "" : stale.error).toMatch(/published this page since you opened it/);

    const versions = await listSiteVersionsAction("home");
    expect(versions).toMatchObject([{ version: 1, note: "New heading", by: "sara@yallapp.test", builtIn: false }]);
    const code = await restoreSiteVersionAction({ page: "home", version: 0, rev: 1 });
    expect(code.ok && code.doc).toEqual(builtInDocument("home"));
    expect(audit.mock.calls.at(-1)![0]).toMatchObject({ action: "site.restore" });
    const page = await state.store.getSitePage("home");
    // The site still shows version 1 until the draft is published.
    expect(page?.published?.sections[0]?.content.en?.text).toBe("Live");
    expect(page?.draft?.sections.map((s) => s.type)).toEqual(builtInDocument("home").sections.map((s) => s.type));
    const back = await restoreSiteVersionAction({ page: "home", version: 1, rev: code.ok ? code.rev : 0 });
    expect(back.ok && back.doc.sections[0]?.content.en?.text).toBe("Live");
    expect(await restoreSiteVersionAction({ page: "home", version: 9, rev: 3 })).toMatchObject({ ok: false, error: "That version isn't there any more." });
  });

  it("publishes the page as it is in code as no document, so the site shows the page from its code again", async () => {
    const one = await publishSitePageAction({ page: "home", doc: withHeading("Live"), rev: 0 });
    const code = await restoreSiteVersionAction({ page: "home", version: 0, rev: one.ok ? one.rev : 0 });
    const back = await publishSitePageAction({ page: "home", doc: code.ok ? code.doc : null, rev: code.ok ? code.rev : 0, note: "Back", inCode: true });
    expect(back).toMatchObject({ ok: true, version: 2 });
    expect((await state.store.getSitePage("home"))?.published).toBeNull();
    expect(audit.mock.calls.at(-1)![0]).toMatchObject({ action: "site.publish", summary: expect.stringContaining("back as it is in code (version 2): Back") });
    expect(await listSiteVersionsAction("home")).toMatchObject([{ version: 2, builtIn: true }, { version: 1, builtIn: false }]);
    // Still checked like any document: a broken one is refused even with inCode.
    expect(await publishSitePageAction({ page: "home", doc: { version: 1, sections: "x" }, rev: 3, inCode: true })).toMatchObject({ ok: false });
  });

  it("takes PNG, JPEG or WebP images up to 5 MB, by their bytes, and serves them from the site", async () => {
    const added = await uploadSiteImageAction(form(PNG));
    expect(added.ok).toBe(true);
    if (!added.ok) return;
    expect(added.src).toMatch(/^\/api\/site-images\/[0-9a-f-]{36}\.png$/);
    expect(audit.mock.calls.at(-1)![0]).toMatchObject({ action: "site.image" });
    const name = added.src.split("/").pop()!;
    const served = await imageRoute.GET(new Request(`https://app.yallapp.test${added.src}`), { params: Promise.resolve({ name }) });
    expect(served.status).toBe(200);
    expect(served.headers.get("content-type")).toBe("image/png");
    expect(served.headers.get("content-security-policy")).toContain("sandbox");
    expect(Buffer.from(await served.arrayBuffer()).equals(PNG)).toBe(true);
    expect((await imageRoute.GET(new Request("https://x"), { params: Promise.resolve({ name: "../secret.png" }) })).status).toBe(404);

    expect(await uploadSiteImageAction(form(Buffer.from("<svg onload=alert(1)></svg>".padEnd(40)), "a.png"))).toMatchObject({ ok: false, error: "Use a PNG, JPEG or WebP image." });
    expect(await uploadSiteImageAction(form(Buffer.concat([PNG, Buffer.alloc(5 * 1024 * 1024)])))).toMatchObject({ ok: false, error: expect.stringMatching(/over 5 MB/) });
    expect(await uploadSiteImageAction(new FormData())).toMatchObject({ ok: false, error: "Choose an image." });
    expect(blobs.size).toBe(1);
  });
});

describe("281 part 3: the marketing pages' saves", () => {
  it("publishes each marketing page and refreshes it in every language, and refuses another page's sections on it", async () => {
    const pages = { pricing: "/pricing", features: "/features", "how-it-works": "/how-it-works", integrations: "/integrations", contact: "/contact", faq: "/faq" };
    for (const [page, path] of Object.entries(pages)) {
      revalidatePath.mockClear();
      const done = await publishSitePageAction({ page, doc: builtInDocument(page), rev: 0, note: "From the editor" });
      expect(done, page).toMatchObject({ ok: true, version: 1 });
      expect(revalidatePath).toHaveBeenCalledWith(path);
      expect(revalidatePath).toHaveBeenCalledWith(`/[lang]${path}`, "page");
      expect(audit.mock.calls.at(-1)![0]).toMatchObject({ action: "site.publish", target: { type: "site_page", id: page } });
    }
    expect(await saveSiteDraftAction({ page: "faq", doc: { version: 1, sections: [newSection("pricingPlans")] }, rev: 1 })).toMatchObject({ ok: false, error: expect.stringMatching(/can't be used on this page/) });
    const code = await restoreSiteVersionAction({ page: "contact", version: 0, rev: 1 });
    expect(code.ok && code.doc).toEqual(builtInDocument("contact"));
  });
});

describe("281 part 4: the product pages' saves", () => {
  it("publishes each product page and refreshes it in every language (every designer's page at once), and refuses another page's sections on it", async () => {
    const pages = { "yallapp-studio": "/yallapp-studio", "yallapp-courier": "/yallapp-courier", "yallapp-community": "/yallapp-community", demo: "/demo", "demo-studio": "/demo/studio", developers: "/developers", compare: "/compare" };
    for (const [page, path] of Object.entries(pages)) {
      revalidatePath.mockClear();
      const done = await publishSitePageAction({ page, doc: builtInDocument(page), rev: 0, note: "From the editor" });
      expect(done, page).toMatchObject({ ok: true, version: 1 });
      expect(revalidatePath).toHaveBeenCalledWith(path);
      expect(revalidatePath).toHaveBeenCalledWith(`/[lang]${path}`, "page");
      expect(audit.mock.calls.at(-1)![0]).toMatchObject({ action: "site.publish", target: { type: "site_page", id: page } });
    }
    revalidatePath.mockClear();
    expect(await publishSitePageAction({ page: "designers", doc: builtInDocument("designers"), rev: 0 })).toMatchObject({ ok: true, version: 1 });
    expect(revalidatePath).toHaveBeenCalledWith("/designers/[slug]", "page");
    expect(revalidatePath).toHaveBeenCalledWith("/[lang]/designers/[slug]", "page");
    expect(await saveSiteDraftAction({ page: "demo", doc: { version: 1, sections: [newSection("studioKinds")] }, rev: 1 })).toMatchObject({ ok: false, error: expect.stringMatching(/can't be used on this page/) });
    const code = await restoreSiteVersionAction({ page: "compare", version: 0, rev: 1 });
    expect(code.ok && code.doc).toEqual(builtInDocument("compare"));
  });
});
