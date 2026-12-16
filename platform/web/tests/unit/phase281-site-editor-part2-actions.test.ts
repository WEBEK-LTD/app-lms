import { beforeEach, describe, expect, it, vi } from "vitest";
import { AUDIT_ACTIONS } from "@/lib/admin/audit-actions";
import { can, type AdminRole } from "@/lib/admin/permissions";
import { MemoryStore } from "@/lib/data/memory";
import { newSection } from "@/lib/site-editor/document";
import { builtInPart } from "@/lib/site-editor/parts";
import { publishedCustomPage } from "@/lib/site-editor/published";
import type { SiteDocument } from "@/lib/site-editor/types";

/**
 * 281 (part 2) The site editor's saves for the header, the footer and the
 * pages made from scratch: "+ New page" with its address checked (the
 * site's own, a redirect, another page), publish, take off the site,
 * delete (its versions kept), each in the audit log, only with `site.edit`.
 */

const state: { store: MemoryStore; role: AdminRole; email: string } = { store: new MemoryStore(), role: "admin", email: "sara@yallapp.test" };
type Entry = { action: string; target: { type: string; id: unknown }; summary: string };
const audit = vi.fn<(entry: Entry) => Promise<null>>(async () => null);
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

const { createSitePageAction, deleteSitePageAction, listSiteVersionsAction, publishSitePageAction, restoreSiteVersionAction, saveSiteDraftAction, unpublishSitePageAction } = await import("@/app/actions/site-editor");

const NOW = new Date("2026-12-16T09:00:00.000Z");

beforeEach(() => {
  state.store = new MemoryStore();
  state.role = "admin";
  state.email = "sara@yallapp.test";
  audit.mockClear();
  revalidatePath.mockClear();
});

async function made(title = "Summer offer", slug = "", layout = "landing") {
  const result = await createSitePageAction({ title, slug, layout });
  if (!result.ok) throw new Error(result.error);
  const page = (await state.store.getSitePage(result.key))!;
  return { key: result.key, doc: page.draft!, rev: page.rev };
}

describe("281 + New page", () => {
  it("is for owners and admins (site.edit), and each step has its line in the audit log", async () => {
    for (const action of ["site.create", "site.unpublish", "site.delete"]) expect(Object.keys(AUDIT_ACTIONS)).toContain(action);
    for (const role of ["support", "viewer"] as const) {
      state.role = role;
      await expect(createSitePageAction({ title: "Offer", slug: "offer", layout: "empty" })).rejects.toThrow("redirect /admin?denied=site.edit");
      await expect(unpublishSitePageAction({ page: "page-aaaaaaaaaaaa", doc: {}, rev: 1 })).rejects.toThrow(Redirected);
      await expect(deleteSitePageAction({ page: "page-aaaaaaaaaaaa", rev: 1 })).rejects.toThrow(Redirected);
    }
    expect(await state.store.listSitePages()).toEqual([]);
  });

  it("makes the page as a draft from its title, address and layout, not on the site yet", async () => {
    const result = await createSitePageAction({ title: "  Summer   offer ", slug: "", layout: "landing" });
    expect(result).toMatchObject({ ok: true, key: expect.stringMatching(/^page-[0-9a-f]{12}$/) });
    if (!result.ok) return;
    const page = await state.store.getSitePage(result.key);
    expect(page).toMatchObject({ rev: 1, version: 0, published: null, draftBy: "sara@yallapp.test" });
    expect(page?.draft?.meta).toEqual({ slug: "summer-offer", text: { en: { title: "Summer offer" } }, image: "" });
    expect(page?.draft?.sections.map((s) => s.type)).toEqual(["sectionHero", "sectionFeatures", "sectionNumbers", "sectionFaq", "sectionContact"]);
    expect(audit.mock.calls.at(-1)![0]).toMatchObject({ action: "site.create", target: { type: "site_page", id: result.key }, summary: expect.stringContaining("Summer offer (/summer-offer), not published yet") });
    expect(await publishedCustomPage("summer-offer")).toBeNull();
    // The address typed wins over the title's.
    const typed = await createSitePageAction({ title: "Ramadan", slug: "Ramadan 2027!", layout: "text" });
    expect(typed.ok && (await state.store.getSitePage(typed.key))?.draft?.meta?.slug).toBe("ramadan-2027");
  });

  it("refuses a missing title or layout, and an address that's the site's own, a redirect's or another page's", async () => {
    expect(await createSitePageAction({ title: "  ", slug: "x-page", layout: "empty" })).toMatchObject({ ok: false, field: "title", error: "Give the page a title." });
    expect(await createSitePageAction({ title: "Offer", slug: "offer", layout: "poster" })).toMatchObject({ ok: false, error: "Choose how the page starts." });
    expect(await createSitePageAction({ title: "Pricing", slug: "pricing", layout: "empty" })).toMatchObject({ ok: false, field: "slug", error: "/pricing is one of the site's own addresses. Choose another." });
    expect(await createSitePageAction({ title: "Sign in", slug: "sign-in", layout: "empty" })).toMatchObject({ ok: false, field: "slug" });
    expect(await createSitePageAction({ title: "Admin", slug: "admin", layout: "empty" })).toMatchObject({ ok: false, field: "slug" });
    expect(await createSitePageAction({ title: "A", slug: "a", layout: "empty" })).toMatchObject({ ok: false, field: "slug", error: expect.stringMatching(/^The address: 2 to 60 characters/) });

    await state.store.saveSeoRedirect({ id: 0, fromPath: "/old-offer", lang: "all", toPath: "/pricing", code: 301, hits: 0, lastHitAt: null, note: null, createdAt: NOW, createdBy: "sara@yallapp.test", updatedAt: NOW, updatedBy: "sara@yallapp.test" });
    expect(await createSitePageAction({ title: "Old offer", slug: "old-offer", layout: "empty" })).toMatchObject({ ok: false, field: "slug", error: expect.stringContaining("has a redirect in Admin › SEO › Redirects") });

    const first = await made("Summer offer");
    expect(await createSitePageAction({ title: "Summer offer", slug: "", layout: "empty" })).toMatchObject({ ok: false, field: "slug", error: "Another page made in the editor has the address /summer-offer." });
    // A later save can't move another page onto that address either.
    const second = await made("Winter offer");
    const moved: SiteDocument = { ...second.doc, meta: { ...second.doc.meta!, slug: "summer-offer" } };
    expect(await saveSiteDraftAction({ page: second.key, doc: moved, rev: second.rev })).toMatchObject({ ok: false, error: "Another page made in the editor has the address /summer-offer." });
    // Its own address is fine to save again.
    expect(await saveSiteDraftAction({ page: first.key, doc: first.doc, rev: first.rev })).toMatchObject({ ok: true });
    expect((await state.store.listSitePages()).length).toBe(2);
  });

  it("publishes like Home, refreshing its address in every language and the sitemap; takes it off the site with its draft kept", async () => {
    const { key, doc, rev } = await made();
    const live = await publishSitePageAction({ page: key, doc, rev, note: "First" });
    expect(live).toMatchObject({ ok: true, version: 1 });
    for (const path of ["/summer-offer", "/ar/summer-offer", "/tr/summer-offer", "/sitemap.xml"]) expect(revalidatePath).toHaveBeenCalledWith(path);
    expect((await publishedCustomPage("summer-offer"))?.key).toBe(key);

    // A page made from scratch has no page in code: inCode doesn't take it off the site.
    const again = await publishSitePageAction({ page: key, doc, rev: live.ok ? live.rev : 0, inCode: true });
    expect(again).toMatchObject({ ok: true, version: 2 });
    expect((await state.store.getSitePage(key))?.published?.meta?.slug).toBe("summer-offer");

    // A new address: the old one is refreshed too.
    revalidatePath.mockClear();
    const renamed: SiteDocument = { ...doc, meta: { ...doc.meta!, slug: "summer-2027" } };
    const third = await publishSitePageAction({ page: key, doc: renamed, rev: again.ok ? again.rev : 0 });
    expect(third.ok).toBe(true);
    for (const path of ["/summer-2027", "/summer-offer", "/tr/summer-offer"]) expect(revalidatePath).toHaveBeenCalledWith(path);
    expect(await publishedCustomPage("summer-offer")).toBeNull();
    expect((await publishedCustomPage("summer-2027"))?.key).toBe(key);

    revalidatePath.mockClear();
    const off = await unpublishSitePageAction({ page: key, doc: renamed, rev: third.ok ? third.rev : 0 });
    expect(off).toMatchObject({ ok: true, version: 4 });
    expect(await publishedCustomPage("summer-2027")).toBeNull();
    expect(revalidatePath).toHaveBeenCalledWith("/ar/summer-2027");
    const page = await state.store.getSitePage(key);
    expect(page?.published).toBeNull();
    expect(page?.draft?.meta?.slug).toBe("summer-2027");
    expect(audit.mock.calls.at(-1)![0]).toMatchObject({ action: "site.unpublish", target: { id: key }, summary: expect.stringContaining("/summer-2027") });
    expect(await unpublishSitePageAction({ page: key, doc: renamed, rev: page!.rev })).toMatchObject({ ok: false, error: "The page isn't on the site." });

    // Its versions: the one taken off the site can't come back as a draft; an earlier one can.
    const versions = await listSiteVersionsAction(key);
    expect(versions.map((v) => [v.version, v.builtIn])).toEqual([
      [4, true],
      [3, false],
      [2, false],
      [1, false],
    ]);
    expect(await restoreSiteVersionAction({ page: key, version: 4, rev: page!.rev })).toMatchObject({ ok: false, error: expect.stringContaining("taken off the site") });
    expect(await restoreSiteVersionAction({ page: key, version: 0, rev: page!.rev })).toMatchObject({ ok: false });
    const back = await restoreSiteVersionAction({ page: key, version: 1, rev: page!.rev });
    expect(back.ok && back.doc.meta?.slug).toBe("summer-offer");
  });

  it("deletes the page after a check of its version, keeping its versions in the database", async () => {
    const { key, doc, rev } = await made();
    const live = await publishSitePageAction({ page: key, doc, rev });
    const now = live.ok ? live.rev : 0;
    expect(await deleteSitePageAction({ page: key, rev: now - 1 })).toMatchObject({ ok: false, error: expect.stringContaining("the page wasn't deleted") });
    expect(await state.store.getSitePage(key)).not.toBeNull();
    revalidatePath.mockClear();
    expect(await deleteSitePageAction({ page: key, rev: now })).toEqual({ ok: true });
    expect(await state.store.getSitePage(key)).toBeNull();
    expect(await publishedCustomPage("summer-offer")).toBeNull();
    expect(revalidatePath).toHaveBeenCalledWith("/summer-offer");
    expect(audit.mock.calls.at(-1)![0]).toMatchObject({ action: "site.delete", target: { id: key }, summary: expect.stringContaining('answers "page not found" now') });
    expect((await state.store.getSitePageVersion(key, 1))?.document?.meta?.slug).toBe("summer-offer");
    // Gone from the editor: saves are refused, and its address is free again.
    expect(await saveSiteDraftAction({ page: key, doc, rev: 0 })).toMatchObject({ ok: false, error: "This page isn't there any more. It may have been deleted." });
    expect(await deleteSitePageAction({ page: key, rev: now })).toMatchObject({ ok: false, error: "Only a page made in the editor can be deleted." });
    expect((await createSitePageAction({ title: "Summer offer", slug: "", layout: "empty" })).ok).toBe(true);
  });

  it("can't take the site's own pages, the header or the footer off the site, or delete them", async () => {
    for (const page of ["home", "header", "footer"]) {
      expect(await unpublishSitePageAction({ page, doc: { version: 1, sections: [] }, rev: 0 })).toMatchObject({ ok: false, error: "Only a page made in the editor can be taken off the site." });
      expect(await deleteSitePageAction({ page, rev: 0 })).toMatchObject({ ok: false, error: "Only a page made in the editor can be deleted." });
    }
    expect(audit).not.toHaveBeenCalled();
  });
});

describe("281 the header and footer", () => {
  it("publish for every page (the whole site is refreshed), and go back to the code's like Home", async () => {
    const header = builtInPart("header");
    const changed: SiteDocument = { ...header, sections: header.sections.map((s, i) => (i === 0 ? { ...s, content: { ...s.content, en: { ...s.content.en, label: "Start" } } } : s)) };
    const one = await publishSitePageAction({ page: "header", doc: changed, rev: 0, note: "Menu" });
    expect(one).toMatchObject({ ok: true, version: 1 });
    expect(revalidatePath).toHaveBeenCalledWith("/", "layout");
    expect(audit.mock.calls.at(-1)![0]).toMatchObject({ action: "site.publish", target: { id: "header" } });
    const code = await restoreSiteVersionAction({ page: "header", version: 0, rev: one.ok ? one.rev : 0 });
    expect(code.ok && code.doc).toEqual(header);
    const back = await publishSitePageAction({ page: "header", doc: code.ok ? code.doc : null, rev: code.ok ? code.rev : 0, inCode: true });
    expect(back).toMatchObject({ ok: true, version: 2 });
    expect((await state.store.getSitePage("header"))?.published).toBeNull();
  });

  it("take only their own parts: a page's widget or another part's is refused", async () => {
    const heading: SiteDocument = { version: 1, sections: [newSection("heading")] };
    expect(await saveSiteDraftAction({ page: "header", doc: heading, rev: 0 })).toMatchObject({ ok: false });
    expect(await saveSiteDraftAction({ page: "footer", doc: builtInPart("header"), rev: 0 })).toMatchObject({ ok: false });
    expect(await saveSiteDraftAction({ page: "home", doc: builtInPart("footer"), rev: 0 })).toMatchObject({ ok: false });
    expect(await saveSiteDraftAction({ page: "footer", doc: builtInPart("footer"), rev: 0 })).toMatchObject({ ok: true });
  });
});
