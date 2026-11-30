/** Ids that sort in the order they were made (the community points history, newest first, with tied times). */
import { expect, it } from "vitest";
import { orderedId } from "@/lib/crypto/tokens";
it("ordered ids sort in the order they were made, even in one millisecond", () => {
  const ids = Array.from({ length: 300 }, () => orderedId(1_800_000_000_000));
  expect([...ids].sort()).toEqual(ids);
  expect(ids[0]).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
});
