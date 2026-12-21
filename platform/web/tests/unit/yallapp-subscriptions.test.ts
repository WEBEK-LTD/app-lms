import { describe } from "vitest";
import { MemoryStore } from "@/lib/data/memory";
import { yallappSubscriptionsStoreSuite } from "./yallapp-subscriptions-store-suite";

/** 291.4 Yallapp's subscriptions on the memory store. */
describe("291.4 Yallapp's subscriptions on the memory store", () => {
  const store = new MemoryStore();
  yallappSubscriptionsStoreSuite(() => store);
});
