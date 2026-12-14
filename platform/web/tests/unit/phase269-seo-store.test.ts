import { describe } from "vitest";
import { MemoryStore } from "@/lib/data/memory";
import { seoBotStoreSuite } from "./seo-bot-store-suite";

describe("269 Admin › SEO storage (memory)", () => {
  const store = new MemoryStore();
  seoBotStoreSuite(() => store);
});
