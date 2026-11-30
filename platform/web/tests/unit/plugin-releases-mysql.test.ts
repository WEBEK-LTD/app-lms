import { afterAll, describe, expect, it } from "vitest";
import { createPool, MysqlStore } from "@/lib/data/mysql";
import type { PluginRelease } from "@/lib/data/types";
import { newId } from "@/lib/crypto/tokens";

/** 237 Releases per plugin on MySQL or MariaDB (migration 0181). Runs only with YALLAPP_TEST_DATABASE_URL (a database with the migrations applied). */
const url = process.env.YALLAPP_TEST_DATABASE_URL;

describe.skipIf(!url)("237 releases per plugin on MySQL", () => {
  const pool = createPool({ url: url!, ssl: "disabled" });
  const store = new MysqlStore(pool);
  afterAll(async () => {
    await pool.end();
  });

  const at = new Date("2026-11-30T10:00:00Z");
  const release = (product: PluginRelease["product"], version: string): PluginRelease => ({
    id: newId(),
    product,
    version,
    changelog: "- test",
    requiresWp: "6.0",
    requiresPhp: "7.4",
    testedWp: "6.8",
    blobKey: "plugin/test.zip",
    size: 1,
    sha256: "x".repeat(64),
    published: false,
    createdAt: at,
  });

  it("keeps one version per plugin, and finds each by its plugin", async () => {
    const version = `9.${Date.now() % 1000}.237`;
    const a = release("yallapp", version);
    const b = release("yalla_lms", version);
    await store.createRelease(a);
    await store.createRelease(b);
    try {
      expect(await store.getReleaseByVersion(version)).toMatchObject({ id: a.id, product: "yallapp" });
      expect(await store.getReleaseByVersion(version, "yalla_lms")).toMatchObject({ id: b.id, product: "yalla_lms" });
      await expect(store.createRelease(release("yalla_lms", version))).rejects.toThrow();
      expect((await store.getRelease(b.id))?.product).toBe("yalla_lms");
    } finally {
      await store.deleteRelease(a.id);
      await store.deleteRelease(b.id);
    }
  });
});
