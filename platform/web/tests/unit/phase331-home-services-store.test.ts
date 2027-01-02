import { randomUUID } from "node:crypto";
import { afterAll, describe } from "vitest";
import { newApp } from "@/lib/app/setup";
import { createPool, MysqlStore } from "@/lib/data/mysql";
import { MemoryHomeServicesStore } from "@/lib/home-services/store/memory";
import { MysqlHomeServicesStore } from "@/lib/home-services/store/mysql";
import { homeServicesStoreSuite } from "./home-services-store-suite";

/** 331 The home services store; on MySQL or MariaDB (migration 0223) too with YALLAPP_TEST_DATABASE_URL. */
let people = 0;
homeServicesStoreSuite("331 the home services store in memory", async () => ({ store: new MemoryHomeServicesStore(), app: "app-1", other: "app-2", user: async () => (people += 1) }));

const url = process.env.YALLAPP_TEST_DATABASE_URL;
describe.skipIf(!url)("331 on MySQL", () => {
  const pool = createPool({ url: url ?? "mysql://none@127.0.0.1/none", ssl: "disabled" });
  afterAll(() => pool.end());
  const store = new MysqlStore(pool);
  const now = new Date();
  homeServicesStoreSuite("the home services store", async () => {
    const owner = await store.createUser({ email: `${randomUUID()}@hs.test`, name: "Sara", passwordHash: null, now });
    const client = await store.createClient({ userId: owner.id, whatsapp: "+905321234567", siteUrl: "https://hs.test", now });
    const app = async () => {
      const row = newApp(client.id, null, now, "store");
      await store.createApp(row);
      return row.id;
    };
    const main = await app();
    return { store: new MysqlHomeServicesStore(pool), app: main, other: await app(), user: async () => (await store.createHostedUser({ appId: main, phone: `+2010${String(Math.floor(Math.random() * 1e8)).padStart(8, "0")}`, name: "Mona", email: null, city: null, now }))!.id };
  });
});
