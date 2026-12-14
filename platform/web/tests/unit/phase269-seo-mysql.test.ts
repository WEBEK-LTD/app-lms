import { afterAll, describe } from "vitest";
import { createPool, MysqlStore } from "@/lib/data/mysql";
import { seoBotStoreSuite } from "./seo-bot-store-suite";

/** 269 Admin › SEO's storage on MySQL or MariaDB (migration 0192). Runs only with YALLAPP_TEST_DATABASE_URL (a database with the migrations applied). */
const url = process.env.YALLAPP_TEST_DATABASE_URL;

describe.skipIf(!url)("269 Admin › SEO storage on MySQL", () => {
  const pool = createPool({ url: url!, ssl: "disabled" });
  const store = new MysqlStore(pool);
  afterAll(async () => {
    await pool.end();
  });
  seoBotStoreSuite(() => store);
});
