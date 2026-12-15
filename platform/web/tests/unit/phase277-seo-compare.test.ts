import { describe, expect, it } from "vitest";
import { compareKeyword } from "@/lib/seo-bot/compare-keyword";
import type { SeoCompetitorPage } from "@/lib/seo-bot/types";

const page = (patch: Partial<SeoCompetitorPage>): SeoCompetitorPage => ({ site: "Rival One", url: "https://rival-one.test/", lang: "en", title: "", description: "", headings: [], ...patch });

describe("277 SEO keywords: us and competitors", () => {
  it("puts the competitor pages that say the keyword next to ours, with the words they use and we don't", () => {
    const pages = [
      page({ title: "Restaurant app builder for cafes", description: "Online ordering, loyalty points and table booking for your restaurant app.", headings: ["Online ordering app", "Loyalty points"] }),
      page({ site: "Rival Two", url: "https://rival-two.test/", title: "Build a restaurant app", description: "Menus, online ordering and delivery tracking.", headings: ["Delivery tracking"] }),
      page({ site: "Rival Three", url: "https://rival-three.test/", title: "Shop app builder", description: "Sell online with a store app." }),
      page({ site: "Rival Four", url: "https://rival-four.test/ar", lang: "ar", title: "تطبيق مطعم", description: "restaurant app" }),
    ];
    const ours = { title: "Restaurant app builder · Yallapp", description: "Build a mobile app for your restaurant with your menu and table booking." };
    const compared = compareKeyword("restaurant app", "en", ours, pages);
    expect(compared.theirs.map((p) => [p.site, p.inTitle])).toEqual([
      ["Rival One", true],
      ["Rival Two", true],
    ]);
    expect(compared.gap.map((g) => g.word)).toEqual(expect.arrayContaining(["online", "ordering"]));
    expect(compared.gap.find((g) => g.word === "ordering")?.pages).toBe(2);
    // Words we say already, the keyword's own words and their site names aren't in the gap.
    expect(compared.gap.map((g) => g.word)).not.toContain("booking");
    expect(compared.gap.map((g) => g.word)).not.toContain("restaurant");
    expect(compared.gap.map((g) => g.word)).not.toContain("rival");
    // Words only one of the two uses aren't a gap.
    expect(compared.gap.map((g) => g.word)).not.toContain("loyalty");
    expect(compared.oursSays).toEqual({ title: true, description: false });
  });

  it("works for a page in another language and without our page", () => {
    const pages = [page({ lang: "tr", title: "Restoran uygulaması yapın", description: "Online sipariş ve rezervasyon." })];
    const compared = compareKeyword("restoran uygulamaları", "tr", null, pages);
    expect(compared.theirs).toHaveLength(1);
    expect(compared.gap.map((g) => g.word)).toEqual(expect.arrayContaining(["sipariş", "rezervasyon"]));
    expect(compared.oursSays).toEqual({ title: false, description: false });
    expect(compareKeyword("restaurant app", "en", null, []).theirs).toEqual([]);
  });
});
