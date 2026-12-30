import { randomUUID } from "node:crypto";
import { afterAll, describe } from "vitest";
import { newApp } from "@/lib/app/setup";
import { createPool, MysqlStore } from "@/lib/data/mysql";
import { MysqlRealtyStore } from "@/lib/realty/store/mysql";
import { realtyStoreSuite } from "./realty-store-suite";

/** 310 The same suite on MySQL or MariaDB (migration 0220). Runs only with YALLAPP_TEST_DATABASE_URL. */
const url = process.env.YALLAPP_TEST_DATABASE_URL;

describe.skipIf(!url)("310 on MySQL", () => {
  const pool = createPool({ url: url ?? "mysql://none@127.0.0.1/none", ssl: "disabled" });
  afterAll(() => pool.end());
  const store = new MysqlStore(pool);
  const now = new Date();
  const person = () => store.createUser({ email: `${randomUUID()}@realty.test`, name: "Sara", passwordHash: null, now });
  realtyStoreSuite("the real estate store", async () => {
    const [a, b] = [await person(), await person()];
    const client = await store.createClient({ userId: a.id, whatsapp: "+905321234567", siteUrl: "https://realty.test", now });
    const app = async () => {
      const row = newApp(client.id, null, now, "store");
      await store.createApp(row);
      return row.id;
    };
    const main = await app();
    return { store: new MysqlRealtyStore(pool), app: main, other: await app(), agents: [a.id, b.id], user: async () => (await store.createHostedUser({ appId: main, phone: `+2010${String(Math.floor(Math.random() * 1e8)).padStart(8, "0")}`, name: "Mona", email: null, city: null, now }))!.id };
  });
});
