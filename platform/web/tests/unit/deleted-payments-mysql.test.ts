import { afterAll, describe } from "vitest";
import { createPool, MysqlStore } from "@/lib/data/mysql";
import { deletedPaymentsStoreSuite } from "./deleted-payments-store-suite";

/** 291.11 Deleted payments on MySQL or MariaDB (migration 0210). Runs only with YALLAPP_TEST_DATABASE_URL (a database with the migrations applied). */
const url = process.env.YALLAPP_TEST_DATABASE_URL;

describe.skipIf(!url)("291.11 deleted payments on MySQL", () => {
  const pool = createPool({ url: url!, ssl: "disabled" });
  const store = new MysqlStore(pool);
  afterAll(async () => {
    await pool.end();
  });
  deletedPaymentsStoreSuite(() => store);
});
