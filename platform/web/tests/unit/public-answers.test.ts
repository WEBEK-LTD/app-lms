import { globSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { varyByQuery } from "@/lib/geo-vary";
import { GET as fonts } from "@/app/api/v1/fonts/route";
import { GET as liveActivity } from "@/app/api/live-activity/route";

/**
 * 317.14 The site's hosting keeps an answer sent as `public` and gives it to
 * everyone who asks the same address, without looking at the query unless
 * the answer names its parts.
 */

/** Addresses that read their query and answer `public`, and still are the same for everyone: why. */
const SAME_FOR_ALL: Record<string, string> = {
  // `draft=1` counts only with the X-Yallapp-Preview header, which the answer varies on, and a draft is never kept.
  "src/app/api/app/[appId]/[...path]/route.ts": "vary: X-Yallapp-Preview",
};

describe("317.14 answers kept for everyone", () => {
  const routes = globSync("src/app/**/route.{ts,tsx}").map((f) => f.replaceAll("\\", "/"));

  it("name the query parts they read", () => {
    expect(routes.length).toBeGreaterThan(100);
    const silent = routes.filter((file) => {
      const code = readFileSync(file, "utf8");
      return /"cache-control":[^\n]*public/i.test(code) && /searchParams/.test(code) && !code.includes("varyByQuery(");
    });
    expect(silent.sort()).toEqual(Object.keys(SAME_FOR_ALL));
    for (const [file, reason] of Object.entries(SAME_FOR_ALL)) expect(readFileSync(file, "utf8")).toContain(reason.replace("vary: ", 'vary: "'));
  });

  it("the fonts' search and the live activity's language are part of the cache's key", async () => {
    expect(varyByQuery("lang")).toEqual({ "netlify-vary": "query=lang" });
    const found = fonts(new Request("https://yallapp.test/api/v1/fonts?q=Lalezar&limit=1"));
    expect(found.headers.get("netlify-vary")).toBe("query=q|arabic|category|limit");
    expect(((await found.json()) as { fonts: { family: string }[] }).fonts[0]!.family).toBe("Lalezar");
    const cards = await liveActivity(new Request("https://yallapp.test/api/live-activity?lang=tr"));
    expect(cards.headers.get("cache-control")).toContain("public");
    expect(cards.headers.get("netlify-vary")).toBe("query=lang");
  });
});
