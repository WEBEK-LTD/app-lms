import { randomUUID } from "node:crypto";
import { expect, it } from "vitest";
import type { DataStore } from "@/lib/data/store";
import { builtInDocument, newSection } from "@/lib/site-editor/document";
import type { SiteDocument } from "@/lib/site-editor/types";

/**
 * 281 The site editor's pages in the store, the same on the memory store
 * and on MySQL or MariaDB (migration 0196): a draft saved only from the
 * version it started from, every publish kept as a version, the draft
 * cleared by a publish, and "back to the page in code" as a version too.
 */

const NOW = new Date("2031-06-01T09:00:00.000Z");
const MIN = 60_000;
const at = (minutes: number) => new Date(NOW.getTime() + minutes * MIN);

const withHeading = (text: string): SiteDocument => ({ version: 1, sections: [{ ...newSection("heading"), content: { en: { text } } }, ...builtInDocument("home").sections] });

export function siteEditorStoreSuite(store: () => DataStore) {
  const key = () => `t-${randomUUID().slice(0, 12)}`;

  it("saves a draft from the version it started from, and refuses one from an older version", async () => {
    const s = store();
    const page = key();
    expect(await s.getSitePage(page)).toBeNull();
    const first = await s.saveSitePageDraft({ key: page, document: withHeading("One"), rev: 0, by: "ada@site.test", now: NOW });
    expect(first.ok).toBe(true);
    if (!first.ok) return;
    expect(first.page).toMatchObject({ key: page, rev: 1, version: 0, published: null, draftBy: "ada@site.test" });
    expect(first.page.draftAt?.toISOString()).toBe(NOW.toISOString());
    expect(first.page.draft?.sections[0]?.content.en?.text).toBe("One");

    // Someone else opened the page before that save: refused, with the page as it is now.
    const stale = await s.saveSitePageDraft({ key: page, document: withHeading("Two"), rev: 0, by: "bob@site.test", now: at(1) });
    expect(stale.ok).toBe(false);
    expect(stale.page?.rev).toBe(1);
    expect(stale.page?.draft?.sections[0]?.content.en?.text).toBe("One");

    const second = await s.saveSitePageDraft({ key: page, document: withHeading("Three"), rev: 1, by: "bob@site.test", now: at(2) });
    expect(second.ok && second.page.rev).toBe(2);
    const read = await s.getSitePage(page);
    expect(read?.draft?.sections[0]?.content.en?.text).toBe("Three");
    expect(read?.draftBy).toBe("bob@site.test");
    expect(read?.updatedAt.toISOString()).toBe(at(2).toISOString());
  });

  it("lets only one of two saves from the same version through", async () => {
    const s = store();
    const page = key();
    const results = await Promise.all([
      s.saveSitePageDraft({ key: page, document: withHeading("A"), rev: 0, by: "a@site.test", now: NOW }),
      s.saveSitePageDraft({ key: page, document: withHeading("B"), rev: 0, by: "b@site.test", now: NOW }),
    ]);
    expect(results.filter((r) => r.ok)).toHaveLength(1);
    expect((await s.getSitePage(page))?.rev).toBe(1);
  });

  it("publishes as the next version, keeps every version and clears the draft", async () => {
    const s = store();
    const page = key();
    const draft = await s.saveSitePageDraft({ key: page, document: withHeading("Draft"), rev: 0, by: "ada@site.test", now: NOW });
    expect(draft.ok).toBe(true);
    const one = await s.publishSitePage({ key: page, document: withHeading("Live one"), rev: 1, by: "ada@site.test", note: "First", now: at(5) });
    expect(one.ok).toBe(true);
    if (!one.ok) return;
    expect(one.page).toMatchObject({ version: 1, rev: 2, draft: null, draftAt: null, publishedBy: "ada@site.test" });
    expect(one.page.publishedAt?.toISOString()).toBe(at(5).toISOString());
    expect(one.page.published?.sections[0]?.content.en?.text).toBe("Live one");

    // A publish from an older version is refused too.
    expect((await s.publishSitePage({ key: page, document: withHeading("Late"), rev: 1, by: "bob@site.test", note: "", now: at(6) })).ok).toBe(false);

    const two = await s.publishSitePage({ key: page, document: withHeading("Live two"), rev: 2, by: "bob@site.test", note: "", now: at(7) });
    expect(two.ok && two.page.version).toBe(2);
    const versions = await s.listSitePageVersions(page, 10);
    expect(versions.map((v) => [v.version, v.note, v.publishedBy])).toEqual([
      [2, "", "bob@site.test"],
      [1, "First", "ada@site.test"],
    ]);
    expect(versions[1]!.publishedAt.toISOString()).toBe(at(5).toISOString());
    expect((await s.listSitePageVersions(page, 1)).map((v) => v.version)).toEqual([2]);
    expect((await s.getSitePageVersion(page, 1))?.document?.sections[0]?.content.en?.text).toBe("Live one");
    expect(await s.getSitePageVersion(page, 9)).toBeNull();
    const published = await s.listPublishedSitePages();
    expect(published.find((p) => p.key === page)).toMatchObject({ version: 2 });
    expect(published.find((p) => p.key === page)?.document.sections[0]?.content.en?.text).toBe("Live two");
  });

  it("publishes the page in code again as a version of its own", async () => {
    const s = store();
    const page = key();
    const one = await s.publishSitePage({ key: page, document: withHeading("Live"), rev: 0, by: "ada@site.test", note: "", now: NOW });
    expect(one.ok).toBe(true);
    const back = await s.publishSitePage({ key: page, document: null, rev: 1, by: "ada@site.test", note: "Back to the page in code", now: at(1) });
    expect(back.ok && back.page.published).toBeNull();
    expect(back.ok && back.page.version).toBe(2);
    expect((await s.getSitePageVersion(page, 2))?.document).toBeNull();
    expect((await s.listPublishedSitePages()).some((p) => p.key === page)).toBe(false);
    // A restored version comes back as a draft; the page on the site stays as it is.
    const restored = (await s.getSitePageVersion(page, 1))!.document!;
    const draft = await s.saveSitePageDraft({ key: page, document: restored, rev: 2, by: "ada@site.test", now: at(2) });
    expect(draft.ok && draft.page.draft?.sections[0]?.content.en?.text).toBe("Live");
    expect(draft.ok && draft.page.published).toBeNull();
  });

  it("keeps Arabic and Turkish texts as they were typed", async () => {
    const s = store();
    const page = key();
    const doc: SiteDocument = { version: 1, sections: [{ ...newSection("heading"), content: { en: { text: "Hi" }, ar: { text: "أهلاً بيك 👋" }, tr: { text: "Merhaba, İstanbul" } } }] };
    await s.saveSitePageDraft({ key: page, document: doc, rev: 0, by: "ada@site.test", now: NOW });
    expect((await s.getSitePage(page))?.draft).toEqual(doc);
  });

  it("lists the pages, and deletes one only from the version it was opened at, keeping its versions", async () => {
    const s = store();
    const page = key();
    await s.saveSitePageDraft({ key: page, document: withHeading("Draft"), rev: 0, by: "ada@site.test", now: NOW });
    await s.publishSitePage({ key: page, document: withHeading("Live"), rev: 1, by: "ada@site.test", note: "", now: at(1) });
    const listed = await s.listSitePages();
    expect(listed.find((p) => p.key === page)).toMatchObject({ key: page, rev: 2, version: 1 });
    expect(listed.map((p) => p.key)).toEqual([...listed.map((p) => p.key)].sort());
    expect(await s.deleteSitePage(page, 1)).toBe(false);
    expect(await s.getSitePage(page)).not.toBeNull();
    expect(await s.deleteSitePage(page, 2)).toBe(true);
    expect(await s.getSitePage(page)).toBeNull();
    expect((await s.listSitePages()).some((p) => p.key === page)).toBe(false);
    expect((await s.listPublishedSitePages()).some((p) => p.key === page)).toBe(false);
    expect(await s.deleteSitePage(page, 2)).toBe(false);
    // Its published versions stay in the database.
    expect((await s.getSitePageVersion(page, 1))?.document?.sections[0]?.content.en?.text).toBe("Live");
  });
}
