import { describe, expect, it } from "vitest";
import { messagesFor } from "@/i18n";
import { DESCRIPTION_MAX, fitDescription, siteMetadata } from "@/lib/seo";
import { lineFor, planFor } from "@/lib/marketing-lang";
import { PLAN_INFO } from "@/lib/plans";
import { storyCopyFor } from "@/content/stories";
import { templatesText } from "@/site/templates-text";

describe("268 descriptions that fit a search result", () => {
  it("keeps a short one, folds spaces", () => {
    expect(fitDescription("  Plans   for  apps. ")).toBe("Plans for apps.");
  });

  it("ends a long one at its last full sentence, else a clause, else a word, never inside a word", () => {
    const sentences = `${"An app for your shop with your brand on it ".repeat(3).trim()}. ${"More words follow here ".repeat(8)}`;
    const cut = fitDescription(sentences);
    expect(cut.length).toBeLessThanOrEqual(DESCRIPTION_MAX);
    expect(cut.endsWith(".")).toBe(true);
    const words = "Yallapp builds branded apps for shops schools academies restaurants clinics couriers and taxis on Google Play the App Store Galaxy Store AppGallery and GetApps with push notifications";
    const fitted = fitDescription(words);
    expect(fitted.length).toBeLessThanOrEqual(DESCRIPTION_MAX);
    expect(fitted.endsWith("…")).toBe(true);
    expect(words.startsWith(fitted.slice(0, -1))).toBe(true);
    expect(words[fitted.length - 1]).toBe(" ");
  });

  it("Arabic clauses end at the Arabic comma", () => {
    const ar = `${"تطبيق بعلامتك التجارية للمتاجر والمدارس والأكاديميات والمطاعم، ".repeat(2)}${"وشركات التوصيل والتاكسي على كل المتاجر ".repeat(3)}`;
    const cut = fitDescription(ar);
    expect(cut.length).toBeLessThanOrEqual(DESCRIPTION_MAX);
    expect(cut).toMatch(/…$/);
    expect(cut).not.toMatch(/،…$/);
  });

  it("every page's metadata uses it", () => {
    const meta = siteMetadata("ar", { title: "x", description: "كلمة ".repeat(60), path: "/x" });
    expect(String(meta.description).length).toBeLessThanOrEqual(DESCRIPTION_MAX);
    expect(meta.openGraph?.description).toBe(meta.description);
  });
});

describe("268 titles", () => {
  it("the main pages say what they are, within 50 characters before ' · Yallapp'", () => {
    for (const lang of ["en", "ar", "tr"] as const) {
      const m = messagesFor(lang).meta;
      for (const title of [m.solutionsTitle, m.featuresTitle, m.integrationsTitle, m.howTitle, m.pricingTitle, m.demoTitle, m.contactTitle, m.faqTitle, m.developersTitle]) {
        expect(title.length, title).toBeGreaterThanOrEqual(15);
        expect(title.length, title).toBeLessThanOrEqual(60);
      }
    }
  });

  it("the templates page's own title fits too: it shows until the title the team saved is read", () => {
    for (const lang of ["en", "ar", "tr"] as const) expect(templatesText(lang).metaTitle.length, templatesText(lang).metaTitle).toBeLessThanOrEqual(50);
  });

  it("the stories' titles fit a search result", () => {
    for (const lang of ["en", "ar", "tr"] as const) {
      for (const story of Object.values(storyCopyFor(lang).stories)) expect(story.metaTitle.length, story.metaTitle).toBeLessThanOrEqual(50);
    }
  });
});

describe("268 plan lines the team wrote in English", () => {
  it("are shown in Arabic and Turkish when they're one of the default plans' lines", () => {
    expect(lineFor("en", "Up to 1,000 app users")).toBe("Up to 1,000 app users");
    expect(lineFor("ar", "Up to 1,000 app users")).not.toBe("Up to 1,000 app users");
    expect(lineFor("tr", "Full page editor")).not.toBe("Full page editor");
    expect(lineFor("ar", "Ready-made page templates")).toBe("قوالب صفحات جاهزة");
    expect(lineFor("ar", "A line nobody translated")).toBe("A line nobody translated");
  });

  it("a plan whose lines the team changed shows each known line in the language", () => {
    const edited = { ...PLAN_INFO.growth, highlights: ["Up to 1,000 app users", "Something new", "Automatic store updates", "We publish to Google Play & App Store"] };
    // 293.8 With the plan's own numbers and today's words (phase293-own-lines.test.ts).
    expect(planFor("ar", edited).highlights).toEqual(["حتى 10,000 مستخدم للتطبيق", "Something new", "تحديثات المتاجر تلقائيًا", "ننشر على Google Play وApp Store نيابةً عنك"]);
    expect(planFor("tr", edited).highlights).toEqual(["10.000 uygulama kullanıcısına kadar", "Something new", "Otomatik mağaza güncellemeleri", "Google Play ve App Store'da sizin için biz yayınlarız"]);
  });
});
