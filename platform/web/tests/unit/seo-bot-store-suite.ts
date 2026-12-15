import { randomUUID } from "node:crypto";
import { expect, it } from "vitest";
import type { DataStore } from "@/lib/data/store";
import type { SeoChange, SeoOverride, SeoRun } from "@/lib/seo-bot/types";
import { NOW } from "./helpers";

/** 269 Admin › SEO's storage, the same on every store (MemoryStore, and MySQL or MariaDB with migration 0192). */
export function seoBotStoreSuite(store: () => DataStore) {
  const unique = () => `/test-${randomUUID().slice(0, 8)}`;
  const override = (patch: Partial<SeoOverride> = {}): SeoOverride => ({
    path: unique(),
    lang: "ar",
    title: "تطبيق لمتجرك · Yallapp",
    description: null,
    ogTitle: null,
    ogDescription: null,
    source: "bot",
    updatedAt: NOW,
    updatedBy: "SEO bot",
    ogImage: null,
    locked: false,
    noindex: false,
    noSitemap: false,
    ...patch,
  });
  const change = (patch: Partial<Omit<SeoChange, "id">> = {}): Omit<SeoChange, "id"> => ({
    runId: randomUUID(),
    path: unique(),
    lang: "tr",
    field: "title",
    beforeValue: null,
    afterValue: "Mağazanız için uygulama · Yallapp",
    beforeText: "Uygulama · Yallapp",
    afterText: "Mağazanız için uygulama · Yallapp",
    reason: "title_short",
    keyword: "mağaza uygulaması",
    createdAt: NOW,
    createdBy: "SEO bot",
    undoneAt: null,
    undoneBy: null,
    ...patch,
  });
  const run = (patch: Partial<SeoRun> = {}): SeoRun => ({
    id: randomUUID(),
    trigger: "schedule",
    startedBy: "SEO bot",
    startedAt: NOW,
    finishedAt: null,
    status: "running",
    stage: "audit",
    summary: { pages: 0, issues: 0, scoreBefore: null, scoreAfter: null, changes: 0, competitorPages: 0, gscRows: 0, paused: false, notes: [] },
    facts: null,
    audit: null,
    keywords: null,
    links: null,
    progress: { factsDone: 3 },
    ...patch,
  });

  it("keeps a page's override per language, in Arabic and Turkish letters, and replaces and deletes it", async () => {
    const s = store();
    const ar = override();
    const tr = override({ path: ar.path, lang: "tr", title: "Mağaza uygulaması · Yallapp", description: "Şık, hızlı ve güvenli: İstanbul'daki mağazanız için uygulama." });
    await s.saveSeoOverride(ar);
    await s.saveSeoOverride(tr);
    expect(await s.getSeoOverride(ar.path, "ar")).toEqual(ar);
    expect(await s.getSeoOverride(ar.path, "tr")).toEqual(tr);
    expect(await s.getSeoOverride(ar.path, "en")).toBeNull();
    expect((await s.listSeoOverrides()).filter((o) => o.path === ar.path)).toEqual([ar, tr]);
    const later = new Date(NOW.getTime() + 60_000);
    await s.saveSeoOverride({ ...ar, description: "وصف جديد للصفحة", updatedAt: later });
    expect(await s.getSeoOverride(ar.path, "ar")).toMatchObject({ title: ar.title, description: "وصف جديد للصفحة", updatedAt: later });
    expect(await s.deleteSeoOverride(ar.path, "ar")).toBe(true);
    expect(await s.deleteSeoOverride(ar.path, "ar")).toBe(false);
    expect(await s.getSeoOverride(ar.path, "ar")).toBeNull();
    expect(await s.getSeoOverride(ar.path, "tr")).toEqual(tr);
  });

  it("logs changes newest first, by page, field and run, and marks one undone only once", async () => {
    const s = store();
    const path = unique();
    const runId = randomUUID();
    const first = await s.addSeoChange(change({ path, runId, createdAt: new Date(NOW.getTime() - 60_000) }));
    const second = await s.addSeoChange(change({ path, runId, field: "description", beforeValue: "قديم", afterValue: "جديد", beforeText: "قديم", afterText: "جديد", lang: "ar", reason: "desc_long", keyword: null }));
    expect(first.id).toBeGreaterThan(0);
    expect(second.id).not.toBe(first.id);
    expect(await s.getSeoChange(first.id)).toEqual(first);
    const byPath = await s.listSeoChanges({ path, offset: 0, limit: 10 });
    expect(byPath.total).toBe(2);
    expect(byPath.items.map((c) => c.id)).toEqual([second.id, first.id]);
    expect((await s.listSeoChanges({ path, lang: "tr", field: "title", offset: 0, limit: 10 })).items.map((c) => c.id)).toEqual([first.id]);
    expect((await s.listSeoChanges({ runId, offset: 1, limit: 10 })).items.map((c) => c.id)).toEqual([first.id]);
    const at = new Date(NOW.getTime() + 120_000);
    expect(await s.markSeoChangeUndone(first.id, "admin@yallapp.test", at)).toBe(true);
    expect(await s.markSeoChangeUndone(first.id, "other@yallapp.test", at)).toBe(false);
    expect(await s.getSeoChange(first.id)).toMatchObject({ undoneAt: at, undoneBy: "admin@yallapp.test" });
    expect(await s.markSeoChangeUndone(first.id + 1_000_000, "admin@yallapp.test", at)).toBe(false);
    expect(await s.getSeoChange(first.id + 1_000_000)).toBeNull();
  });

  it("keeps runs with their parts, lists them without, finds the latest with an audit, and clears old ones", async () => {
    const s = store();
    // A test database keeps runs from earlier test runs; start without them.
    await s.deleteSeoRunsBefore(new Date("2100-01-01T00:00:00Z"), 0);
    const base = new Date("2030-01-01T00:00:00Z").getTime();
    const old = run({ startedAt: new Date(base), status: "done", stage: "done", audit: { at: new Date(base).toISOString(), score: 71, pages: 3, issues: [{ type: "title_long", path: "/pricing", lang: "ar", detail: "72 characters" }], counts: { title_long: 1 } } });
    const newer = run({ startedAt: new Date(base + 3_600_000) });
    await s.saveSeoRun(old);
    await s.saveSeoRun(newer);
    expect(await s.getSeoRun(old.id)).toEqual(old);
    const listed = await s.listSeoRuns(2);
    expect(listed.map((r) => r.id)).toEqual([newer.id, old.id]);
    expect(listed[0]).not.toHaveProperty("facts");
    expect(listed[0]).not.toHaveProperty("audit");
    expect(listed[1]!.summary).toEqual(old.summary);
    expect((await s.latestSeoRunWith("any"))?.id).toBe(newer.id);
    expect((await s.latestSeoRunWith("audit"))?.id).toBe(old.id);
    expect((await s.latestSeoRunWith("audit"))?.audit?.issues[0]).toEqual({ type: "title_long", path: "/pricing", lang: "ar", detail: "72 characters" });
    const finished = { ...newer, status: "done" as const, stage: "done" as const, finishedAt: new Date(base + 3_700_000), progress: null, summary: { ...newer.summary, changes: 4, notes: ["Paused: nothing was changed."] } };
    await s.saveSeoRun(finished);
    expect(await s.getSeoRun(newer.id)).toEqual(finished);
    expect(await s.deleteSeoRunsBefore(new Date(base + 7_200_000), 1)).toBeGreaterThanOrEqual(1);
    expect(await s.getSeoRun(old.id)).toBeNull();
    expect(await s.getSeoRun(newer.id)).toEqual(finished);
  });
}
