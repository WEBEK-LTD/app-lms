import { describe, expect, it } from "vitest";
import nextConfig from "../../next.config";

describe("284.3 a cold server function loads only the route it answers", () => {
  it("doesn't load every route's code before the first answer", () => {
    expect(nextConfig.experimental?.preloadEntriesOnStart).toBe(false);
  });
});
