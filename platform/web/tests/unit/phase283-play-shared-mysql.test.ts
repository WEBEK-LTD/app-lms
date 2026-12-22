import { randomUUID } from "node:crypto";
import { afterAll, describe, expect, it } from "vitest";
import { newApp } from "@/lib/app/setup";
import { registerClient } from "@/lib/auth/accounts";
import { createPool, MysqlStore } from "@/lib/data/mysql";
import { newPublishingRequest } from "@/lib/publishing/steps";

/**
 * 283.9 Yallapp's Google Play account on an app's publishing request, on
 * MySQL or MariaDB: kept in the stores' JSON (no migration), through a status
 * change, and gone once disconnected.
 * Runs only with YALLAPP_TEST_DATABASE_URL (a database with the migrations applied).
 */
const url = process.env.YALLAPP_TEST_DATABASE_URL;
const NOW = new Date("2026-12-22T09:00:00.000Z");

describe.skipIf(!url)("283.9 Yallapp's Google Play account on MySQL", () => {
  const pool = createPool({ url: url!, ssl: "disabled" });
  const store = new MysqlStore(pool);
  afterAll(async () => {
    await pool.end();
  });

  it("keeps the package it was checked for", async () => {
    const { client } = await registerClient(store, { name: "Rose", email: `rose-${randomUUID()}@mysql.test`, whatsapp: "+905446731942", siteUrl: "", password: null }, NOW);
    const app = newApp(client.id, null, NOW, "store");
    await store.createApp(app);
    const request = newPublishingRequest(app, "managed", NOW);
    await store.savePublishingRequest(request);
    expect((await store.getPublishingRequest(app.id))!.android.shared ?? null).toBeNull();

    const shared = { packageName: "com.rose.shop", account: "yallapp-play-publisher@yallapp-firebase.iam.gserviceaccount.com", at: NOW.toISOString() };
    await store.savePublishingRequest({ ...request, android: { ...request.android, shared } });
    const saved = (await store.getPublishingRequest(app.id))!;
    expect(saved.android.shared).toEqual(shared);
    expect(saved.ios.shared ?? null).toBeNull();

    await store.savePublishingRequest({ ...saved, android: { ...saved.android, status: "live", rejection: null } });
    expect((await store.getPublishingRequest(app.id))!.android).toMatchObject({ status: "live", shared });
    await store.savePublishingRequest({ ...saved, android: { ...saved.android, shared: null } });
    expect((await store.getPublishingRequest(app.id))!.android.shared ?? null).toBeNull();
  });
});
