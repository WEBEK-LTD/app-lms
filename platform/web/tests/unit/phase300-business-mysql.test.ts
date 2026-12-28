import { afterAll, describe } from "vitest";
import { createPool, MysqlStore } from "@/lib/data/mysql";
import { businessStoreSuite } from "./phase300-business-store-suite";

/** 300 The business pages' reads on MySQL or MariaDB. Runs only with YALLAPP_TEST_DATABASE_URL (a database with the migrations applied). */
const url = process.env.YALLAPP_TEST_DATABASE_URL;

describe.skipIf(!url)("300 Admin › Analytics, the business on MySQL", () => {
  const pool = url ? createPool({ url, ssl: "disabled" }) : null;
  const store = pool ? new MysqlStore(pool) : null!;
  afterAll(async () => {
    await pool?.end();
  });
  businessStoreSuite(() => store);
});
