import { describe, expect, it } from "vitest";
import { appOpensScreen, screenOptionsFor } from "@/lib/pages/sources";
import { feedSiteProblem } from "@/lib/news/feed";

// 242 An app's blog is its own site's posts, read in the app's own articles screen; a feed must be on the app's site.

describe("the articles screen on every WordPress app", () => {
  it("is offered to WordPress academies, shops and bookings, once", () => {
    for (const appType of ["lms", "store", "booking", "news"] as const) {
      expect(appOpensScreen({ appType, vertical: null, backend: "wordpress" }, "articles")).toBe(true);
      expect(screenOptionsFor({ appType, vertical: null, backend: "wordpress" }).filter((o) => o.value === "articles")).toHaveLength(1);
    }
    expect(appOpensScreen({ appType: "lms", vertical: null, backend: "setup_requested" }, "articles")).toBe(true);
  });

  it("isn't offered where there is no WordPress site to read posts from", () => {
    expect(appOpensScreen({ appType: "lms", vertical: null, backend: "hosted" }, "articles")).toBe(false);
    expect(appOpensScreen({ appType: "store", vertical: null, backend: "custom_api" }, "articles")).toBe(false);
    expect(appOpensScreen({ appType: "booking", vertical: null, backend: "hosted" }, "articles")).toBe(false);
  });
});

describe("a feed on the app's own site", () => {
  it("takes the site's host, with or without www., and nothing else", () => {
    expect(feedSiteProblem("https://harbour.test/feed", "https://harbour.test")).toBeNull();
    expect(feedSiteProblem("https://www.harbour.test/feed", "harbour.test")).toBeNull();
    expect(feedSiteProblem("https://harbour.test/feed", "https://www.harbour.test/")).toBeNull();
    expect(feedSiteProblem("https://news.harbour.test/feed", "https://harbour.test")).toMatch(/own website/);
    expect(feedSiteProblem("https://medium.test/@harbour/feed", "https://harbour.test")).toMatch(/own website/);
    expect(feedSiteProblem("https://harbour.test/feed", null)).toMatch(/address first/);
  });
});
