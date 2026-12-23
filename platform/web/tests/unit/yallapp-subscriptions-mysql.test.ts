import { afterAll, describe } from "vitest";
import { createPool, MysqlStore } from "@/lib/data/mysql";
import { yallappSubscriptionsStoreSuite } from "./yallapp-subscriptions-store-suite";

/** 291.4 Yallapp's subscriptions on MySQL or MariaDB (migrations 0209 and 0211). Runs only with YALLAPP_TEST_DATABASE_URL (a database with the migrations applied). */
const url = process.env.YALLAPP_TEST_DATABASE_URL;

describe.skipIf(!url)("291.4 Yallapp's subscriptions on MySQL", () => {
  const pool = createPool({ url: url!, ssl: "disabled" });
  const store = new MysqlStore(pool);
  afterAll(async () => {
    await pool.end();
  });
  yallappSubscriptionsStoreSuite(() => store, { atOnce: true });
});
