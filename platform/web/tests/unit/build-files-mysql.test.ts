import { randomUUID } from "node:crypto";
import { afterAll, describe, expect, it } from "vitest";
import { registerClient } from "@/lib/auth/accounts";
import { newApp } from "@/lib/app/setup";
import { MemoryStore } from "@/lib/data/memory";
import { createPool, MysqlStore } from "@/lib/data/mysql";
import type { DataStore } from "@/lib/data/store";
import type { Build } from "@/lib/data/types";

/**
 * 285.7 `listBuildFiles` (many builds' files in one read, for the demo pages)
 * gives the same on the in-memory store and on MySQL or MariaDB. The second
 * runs only with YALLAPP_TEST_DATABASE_URL (a database with the migrations
 * applied).
 */
const url = process.env.YALLAPP_TEST_DATABASE_URL;
const NOW = new Date("2026-12-23T09:00:00.000Z");

async function check(store: DataStore) {
  const { client } = await registerClient(store, { name: "Nour", email: `files-${randomUUID()}@mysql.test`, whatsapp: "+905446731942", siteUrl: "", password: null }, NOW);
  const apps = [0, 1, 2].map(() => newApp(client.id, null, NOW, "store"));
  for (const app of apps) await store.createApp(app);
  const [a, b, c] = apps as [(typeof apps)[0], (typeof apps)[0], (typeof apps)[0]];
  const build = (appId: string, input: Partial<Build> = {}) =>
    store.createBuild({
      id: randomUUID(),
      clientId: client.id,
      appId,
      versionName: "1.0.0",
      status: "ready",
      stages: { queued: "done", android: "done", ios: "skipped", upload_play: "skipped", upload_testflight: "skipped" },
      config: { big: "x".repeat(5_000) } as never,
      storeListing: { storeTitle: "", shortDescription: "", fullDescription: "", supportEmail: "", privacyUrl: "" },
      autoPublish: false,
      artifacts: [{ kind: "apk", url: "https://files.yallapp.test/app.apk" }],
      message: null,
      logUrl: null,
      createdAt: NOW,
      startedAt: NOW,
      finishedAt: NOW,
      updatedAt: NOW,
      ...input,
    });
  const first = await build(a.id);
  const courier = await build(a.id, { variant: "courier" });
  const failed = await build(a.id, { variant: "courier", status: "failed", artifacts: [] });
  const staff = await build(b.id, { variant: "staff" });
  const other = await build(c.id, { variant: "staff" });

  // By their IDs, in one read, without the configuration; an unknown one is left out.
  const byId = await store.listBuildFiles({ ids: [first.id, staff.id, randomUUID()] });
  expect(byId.map((x) => x.id).sort()).toEqual([first.id, staff.id].sort());
  expect(byId.find((x) => x.id === first.id)).toEqual({ id: first.id, appId: a.id, variant: "app", number: 1, status: "ready", artifacts: [{ kind: "apk", url: "https://files.yallapp.test/app.apk" }] });

  // Some apps' builds of some kinds, newest first.
  const couriers = await store.listBuildFiles({ appIds: [a.id, b.id], variants: ["courier"] });
  expect(couriers.map((x) => x.id)).toEqual([failed.id, courier.id]);
  expect(couriers[0]).toMatchObject({ status: "failed", artifacts: [], number: 3 });
  const both = await store.listBuildFiles({ appIds: [a.id, b.id], variants: ["courier", "staff"] });
  expect(both.map((x) => x.id).sort()).toEqual([courier.id, failed.id, staff.id].sort());
  expect(both.some((x) => x.id === other.id)).toBe(false);

  // Nothing asked for: nothing, and no broken query.
  expect(await store.listBuildFiles({ ids: [] })).toEqual([]);
  expect(await store.listBuildFiles({ appIds: [], variants: ["staff"] })).toEqual([]);
  expect(await store.listBuildFiles({ appIds: [a.id], variants: [] })).toEqual([]);
}

describe("285.7 many builds' files in one read", () => {
  it("on the in-memory store", () => check(new MemoryStore()));
});

describe.skipIf(!url)("285.7 many builds' files in one read, on MySQL", () => {
  const pool = createPool({ url: url!, ssl: "disabled" });
  afterAll(() => pool.end());
  it("gives the same", () => check(new MysqlStore(pool)));
});
