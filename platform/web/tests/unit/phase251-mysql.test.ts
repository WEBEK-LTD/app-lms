import { readFileSync } from "node:fs";
import { afterAll, describe, expect, it } from "vitest";
import { registerClient } from "@/lib/auth/accounts";
import { newId, sha256Hex } from "@/lib/crypto/tokens";
import { createPool, MysqlStore } from "@/lib/data/mysql";
import type { YallaCode } from "@/lib/yalla/types";

/** 251 Licences without an app on MySQL or MariaDB (migration 0184): a code's sites, its backfill, downloads and grants. Runs only with YALLAPP_TEST_DATABASE_URL (a database with the migrations applied). */
const url = process.env.YALLAPP_TEST_DATABASE_URL;

describe.skipIf(!url)("251 licences without an app on MySQL", () => {
  const pool = createPool({ url: url!, ssl: "disabled" });
  const store = new MysqlStore(pool);
  afterAll(async () => {
    await pool.end();
  });
  const at = new Date("2026-12-04T10:00:00Z");

  async function account() {
    const { client } = await registerClient(store, { name: "Delta Academy", email: `delta-${newId()}@academy.test`, whatsapp: "+201000002510", siteUrl: "https://academy.test", password: null }, at);
    return client;
  }

  async function code(siteUrl: string | null = null): Promise<YallaCode> {
    const c: YallaCode = { id: newId(), clientId: (await account()).id, codeHash: sha256Hex(newId()), codeEncrypted: "v2.x.y.z.w", codeLast4: "4MNB", siteUrl, siteBoundAt: siteUrl ? at : null, releases: [], status: "active", createdAt: at, updatedAt: at };
    expect(await store.createYallaCode(c)).toBe(true);
    return c;
  }

  it("binds sites per product within the limits, keeps the code's first site, and releases one site for every product", async () => {
    const c = await code();
    const bind = (product: "yalla_lms" | "yalla_theme", siteUrl: string, maxSites = 2, maxProductSites = 2) => store.bindYallaCodeSite({ codeId: c.id, product, siteUrl, now: at, maxSites, maxProductSites });
    expect(await bind("yalla_lms", "a.test")).toBe("bound");
    expect(await bind("yalla_lms", "a.test")).toBe("already");
    expect(await bind("yalla_theme", "a.test", 2, 1)).toBe("bound");
    expect(await bind("yalla_lms", "b.test")).toBe("bound");
    expect(await bind("yalla_lms", "c.test")).toBe("no_site_room");
    expect(await bind("yalla_theme", "b.test", 2, 1)).toBe("no_product_room");
    expect((await store.getYallaCode(c.id))?.siteUrl).toBe("a.test");
    expect((await store.listYallaCodeSites(c.id)).map((s) => [s.product, s.siteUrl])).toEqual(
      expect.arrayContaining([
        ["yalla_lms", "a.test"],
        ["yalla_theme", "a.test"],
        ["yalla_lms", "b.test"],
      ]),
    );
    const releases = [new Date("2026-12-04T09:00:00Z")];
    expect(await store.releaseYallaCodeSite(c.id, "a.test", { releases, now: at })).toBe(true);
    expect(await store.releaseYallaCodeSite(c.id, "a.test", { releases, now: at })).toBe(false);
    const after = (await store.getYallaCode(c.id))!;
    expect(after.siteUrl).toBe("b.test");
    expect(after.releases.map((d) => d.toISOString())).toEqual(["2026-12-04T09:00:00.000Z"]);
    expect((await store.listYallaCodeSites(c.id)).map((s) => s.siteUrl)).toEqual(["b.test"]);
    // The team's release isn't counted.
    expect(await store.releaseYallaCodeSite(c.id, "b.test", { releases: null, now: at })).toBe(true);
    expect(await store.getYallaCode(c.id)).toMatchObject({ siteUrl: null, siteBoundAt: null });
    expect((await store.getYallaCode(c.id))!.releases).toHaveLength(1);
  });

  it("lets only as many of many binds at once as there is room (the code's row is locked)", async () => {
    const c = await code();
    const sites = ["1.test", "2.test", "3.test", "4.test", "5.test"];
    const answers = await Promise.all(sites.map((siteUrl) => store.bindYallaCodeSite({ codeId: c.id, product: "yalla_lms", siteUrl, now: at, maxSites: 2, maxProductSites: 2 })));
    expect(answers.filter((a) => a === "bound")).toHaveLength(2);
    expect(await store.listYallaCodeSites(c.id)).toHaveLength(2);
  });

  it("backfills a 238 code's site for every product, and running the backfill again changes nothing", async () => {
    const c = await code("old.test");
    const sql = readFileSync("drizzle/0184_yalla_licences.sql", "utf8")
      .split("--> statement-breakpoint")
      .map((s) => s.trim())
      .filter((s) => /INSERT IGNORE INTO `yalla_code_sites`/.test(s));
    expect(sql).toHaveLength(3);
    for (let round = 0; round < 2; round += 1) for (const statement of sql) await pool.query(statement);
    const rows = await store.listYallaCodeSites(c.id);
    expect(rows.map((r) => r.product).sort()).toEqual(["yalla_exams", "yalla_lms", "yalla_theme"]);
    expect(rows.every((r) => r.siteUrl === "old.test" && r.boundAt.toISOString() === at.toISOString())).toBe(true);
    // A code without a site gets nothing.
    const none = await code();
    expect(await store.listYallaCodeSites(none.id)).toEqual([]);
  });

  it("logs downloads and takes a grant once, before it expires", async () => {
    const client = await account();
    await store.recordYallaDownload({ id: newId(), clientId: client.id, userId: null, product: "yalla_lms", releaseId: newId(), version: "1.4.2", createdAt: at });
    await store.recordYallaDownload({ id: newId(), clientId: client.id, userId: "u1", product: "yalla_theme", releaseId: newId(), version: "1.5.3", createdAt: new Date(at.getTime() + 1000) });
    expect((await store.listYallaDownloads({ clientId: client.id })).map((d) => d.version)).toEqual(["1.5.3", "1.4.2"]);
    const token = sha256Hex(newId());
    await store.createYallaGrant({ id: newId(), tokenHash: token, clientId: client.id, product: "yalla_lms", siteUrl: "academy.test", expiresAt: new Date(at.getTime() + 600_000), usedAt: null, createdAt: at });
    const twice = await Promise.all([store.takeYallaGrant(token, at), store.takeYallaGrant(token, at)]);
    expect(twice.filter(Boolean)).toHaveLength(1);
    expect(twice.find(Boolean)).toMatchObject({ clientId: client.id, product: "yalla_lms", siteUrl: "academy.test" });
    const late = sha256Hex(newId());
    await store.createYallaGrant({ id: newId(), tokenHash: late, clientId: client.id, product: "yalla_exams", siteUrl: "academy.test", expiresAt: at, usedAt: null, createdAt: at });
    expect(await store.takeYallaGrant(late, at)).toBeNull();
  });
});
