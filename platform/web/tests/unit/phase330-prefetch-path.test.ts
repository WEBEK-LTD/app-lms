import { describe, expect, it } from "vitest";
import { studioPathFor } from "@/lib/studio/section";
import { config } from "@/proxy";

/**
 * 330 The dashboard's layout sends a Studio project's pages to Studio by the
 * address the proxy tells it. A page read ahead went past the proxy, so its
 * address was empty: taken for the overview, and redirected there.
 */
describe("pages read ahead are told their own address", () => {
  it("the proxy runs for the signed-in pages whatever headers the request has", () => {
    const pages = config.matcher.find((m) => typeof m === "object" && m.source.includes("dashboard|agency|studio"));
    expect(pages).toBeDefined();
    expect(pages).not.toHaveProperty("missing");
    expect(pages).not.toHaveProperty("has");
  });

  it("Plugins & themes stays where it is; no address would be the overview", () => {
    expect(studioPathFor("/dashboard/yalla")).toBeNull();
    expect(studioPathFor("")).toBe("/studio/project");
  });
});
