import { afterAll, describe } from "vitest";
import { createPool, MysqlStore } from "@/lib/data/mysql";
import { storeWheelStoreSuite } from "./store-wheel-store-suite";

/** 289.15 The shop's spin wheel on MySQL or MariaDB (migration 0206). Runs only with YALLAPP_TEST_DATABASE_URL (a database with the migrations applied). */
const url = process.env.YALLAPP_TEST_DATABASE_URL;

describe.skipIf(!url)("289.15 the spin wheel on MySQL", () => {
  const pool = createPool({ url: url!, ssl: "disabled" });
  const store = new MysqlStore(pool);
  afterAll(async () => {
    await pool.end();
  });
  storeWheelStoreSuite(() => store);
});
