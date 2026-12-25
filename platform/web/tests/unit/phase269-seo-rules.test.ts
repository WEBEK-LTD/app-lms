import { describe, expect, it } from "vitest";
import { auditIssues, duplicates, healthScore, runAudit } from "@/lib/seo-bot/audit";
import { cleanCompetitorUrl, defaultCompetitors, parseRobots, PoliteFetcher, robotsAllow, USER_AGENT } from "@/lib/seo-bot/fetcher";
import { bestPage, competitorPhrases, detectLang, mapKeywords, phrasesOf, readPage, saysKeyword, stem } from "@/lib/seo-bot/keywords";
import { markMissingLanguages } from "@/lib/seo-bot/languages";
import { blockKey, planChanges, withOverrides } from "@/lib/seo-bot/plan";
import {
  cleanEnd,
  containsPhrase,
  cutAtWord,
  descriptionFrom,
  descriptionWith,
  fitDescription,
  fitTitle,
  lengthenTitle,
  mentionsRegistration,
  shownTitle,
  textLength,
  titleWith,
  uniqueTitle,
} from "@/lib/seo-bot/text";
import type { SeoKeywordData, SeoOverride, SeoPageFacts } from "@/lib/seo-bot/types";
import { NOW } from "./helpers";
import { seoPage } from "./seo-bot-helpers";

const keywordData = (patch: Partial<SeoKeywordData> = {}): SeoKeywordData => ({
  at: NOW.toISOString(),
  gsc: [],
  competitors: [],
  gap: [],
  mapped: [],
  suggestions: [],
  pagesRead: 0,
  pagesSkipped: [],
  gscError: null,
  ...patch,
});

const plan = (facts: SeoPageFacts[], extra: { keywords?: SeoKeywordData; blocked?: string[]; overrides?: SeoOverride[]; maxChanges?: number } = {}) =>
  planChanges({
    facts,
    overrides: new Map((extra.overrides ?? []).map((o) => [`${o.lang}:${o.path}`, o])),
    keywords: extra.keywords ?? null,
    blocked: new Set(extra.blocked ?? []),
    maxChanges: extra.maxChanges ?? 30,
  });

describe("269 SEO rules: lengths and clean cuts", () => {
  it("counts Arabic and Turkish by characters, not bytes", () => {
    expect(textLength("تطبيق")).toBe(5);
    expect(textLength("Uygulama oluşturucu")).toBe(19);
    expect(textLength("İstanbul")).toBe(8);
  });

  it("cuts at a whole word and never leaves a comma, an 'and' or an opening bracket hanging", () => {
    expect(cutAtWord("Apps for shops, academies and restaurants everywhere", 33, "en")).toBe("Apps for shops, academies");
    expect(cutAtWord("Apps for shops, academies and restaurants everywhere", 16, "en")).toBe("Apps for shops");
    expect(cleanEnd("Build apps (for", "en")).toBe("Build apps");
    expect(cleanEnd("Mağaza uygulaması ve", "tr")).toBe("Mağaza uygulaması");
    expect(cleanEnd("تطبيق للمتاجر و", "ar")).toBe("تطبيق للمتاجر");
    expect(cleanEnd("تطبيق للمتاجر،", "ar")).toBe("تطبيق للمتاجر");
    // One word longer than the room: no cut keeps whole words.
    expect(cutAtWord("Supercalifragilisticexpialidocious apps", 10, "en")).toBeNull();
  });

  it("never cuts a brand or product name in two", () => {
    expect(cutAtWord("Publish your app to Google Play and the App Store today", 25, "en")).toBe("Publish your app");
    expect(cutAtWord("Sell templates on Studio Market with Yallapp Studio", 46, "en")).toBe("Sell templates on Studio Market");
    // "Yallapp" alone at the end of a cut "Yallapp Studio" is half a name: never left.
    const cut = cutAtWord("Design templates with Yallapp Studio and sell them", 30, "en");
    expect(cut).toBe("Design templates");
  });

  it("fits a long title by dropping its section names first, keeping the brand", () => {
    expect(fitTitle("Connect your Shopify store · Integrations · Documentation · Yallapp", "en")).toBe("Connect your Shopify store · Integrations · Yallapp");
    expect(fitTitle("The complete mobile app builder for online shops, academies and restaurants · Yallapp", "en")).toBe(
      "The complete mobile app builder for online shops · Yallapp",
    );
  });

  it("fits Arabic and Turkish titles at a word, within 60 characters, without a hanging word", () => {
    expect(fitTitle("منشئ تطبيقات الجوال الكامل للمتاجر الإلكترونية والأكاديميات والمطاعم والعيادات · Yallapp", "ar")).toBe(
      "منشئ تطبيقات الجوال الكامل للمتاجر الإلكترونية · Yallapp",
    );
    // "… restoranlar için" would end on "için": cut before it.
    expect(fitTitle("Online mağazalar, akademiler ve restoranlar için eksiksiz mobil uygulama oluşturucu · Yallapp", "tr")).toBe(
      "Online mağazalar, akademiler ve restoranlar · Yallapp",
    );
  });

  it("cuts a long title at a clause break when that keeps most of it, and never ends on 'through' or 'ما قبل'", () => {
    expect(fitTitle("A car showroom app: cars for sale, rentals paid in the app and test drives · Yallapp", "en")).toBe("A car showroom app: cars for sale · Yallapp");
    // A clause break that would leave too little: cut at a word instead.
    expect(fitTitle("Studio Market: buying, applying and selling templates · Yallapp", "en")).toBe("Studio Market: buying, applying and selling · Yallapp");
    expect(fitTitle("In-app purchases: courses and memberships through Google Play and the App Store · Yallapp", "en")).toBe("In-app purchases: courses and memberships · Yallapp");
    expect(fitTitle("العيادات: الأطباء والزيارات واستمارة ما قبل الزيارة · Yallapp", "ar", 50)).toBe("العيادات: الأطباء والزيارات واستمارة · Yallapp");
  });

  it("cuts a long description at a sentence's end when that is long enough, else at a word with an ellipsis", () => {
    const sentences =
      "Build a mobile app for your store, academy or restaurant without writing any code. Publish it to Google Play and the App Store in days, with your own brand.";
    const long = `${sentences} Push notifications included.`;
    expect(textLength(long)).toBeGreaterThan(160);
    expect(fitDescription(long, "en")).toBe(sentences);
    const words = "Build a mobile app for your store without writing code, publish it to Google Play and the App Store in days, with push notifications, payments and your own brand name too";
    const fitted = fitDescription(words, "en")!;
    expect(fitted).toBe("Build a mobile app for your store without writing code, publish it to Google Play and the App Store in days, with push notifications, payments and your own…");
    expect(textLength(fitted)).toBeLessThanOrEqual(160);
  });

  it("fills a missing description from the page's own first paragraph, as plain text", () => {
    expect(descriptionFrom("**Yallapp Academy** lets you sell [courses](/docs/courses) in your own app. Students learn on their phones, and you keep every payment.", "en")).toBe(
      "Yallapp Academy lets you sell courses in your own app. Students learn on their phones, and you keep every payment.",
    );
    expect(descriptionFrom("Too short.", "en")).toBeNull();
    expect(descriptionFrom(null, "en")).toBeNull();
  });
});

describe("269 SEO rules: keywords in titles and descriptions", () => {
  it("adds a keyword after the page's name in English, Turkish and Arabic", () => {
    expect(titleWith("Contact · Yallapp", "mobile app builder", "en")).toBe("Contact – Mobile app builder · Yallapp");
    expect(titleWith("İletişim · Yallapp", "mobil uygulama oluşturucu", "tr")).toBe("İletişim – Mobil uygulama oluşturucu · Yallapp");
    expect(titleWith("اتصل بنا · Yallapp", "منشئ تطبيقات", "ar")).toBe("اتصل بنا – منشئ تطبيقات · Yallapp");
    // Turkish capitals: "i" becomes "İ".
    expect(titleWith("Fiyatlar · Yallapp", "iş uygulaması", "tr")).toBe("Fiyatlar – İş uygulaması · Yallapp");
  });

  it("leaves a title that says the keyword already, whatever the case, accents or Arabic letter forms", () => {
    expect(titleWith("Mobil Uygulama OLUŞTURUCU · Yallapp", "mobil uygulama oluşturucu", "tr")).toBeNull();
    expect(titleWith("إنشاء تطبيقات · Yallapp", "انشاء تطبيقات", "ar")).toBeNull();
    expect(containsPhrase("Café apps", "cafe apps", "en")).toBe(true);
    expect(containsPhrase("Apps for cafés", "app", "en")).toBe(false);
  });

  it("drops the section name to fit a keyword within 60 characters, never the brand; else nothing", () => {
    expect(titleWith("Restaurant app template · Templates · Yallapp", "food ordering", "en")).toBe("Restaurant app template – Food ordering · Yallapp");
    expect(titleWith("A rather long page name for the restaurants · Yallapp", "online food ordering app", "en")).toBeNull();
  });

  it("makes a short title longer with the page's keyword, never shorter", () => {
    expect(lengthenTitle("Pricing · Yallapp", "app builder pricing", "en")).toBe("Pricing – App builder pricing · Yallapp");
    expect(lengthenTitle("Pricing · Yallapp", "pricing", "en")).toBeNull();
    expect(lengthenTitle("Pricing · Yallapp", null, "en")).toBeNull();
  });

  it("leads a description with a keyword, within 160 characters, in each language", () => {
    expect(descriptionWith("Build a mobile app for your store without code and publish it to Google Play.", "app builder", "en")).toBe(
      "App builder: Build a mobile app for your store without code and publish it to Google Play.",
    );
    expect(descriptionWith("Mağazanız için kod yazmadan mobil uygulama oluşturun ve Google Play'de yayınlayın.", "mağaza uygulaması", "tr")).toBe(
      "Mağaza uygulaması: Mağazanız için kod yazmadan mobil uygulama oluşturun ve Google Play'de yayınlayın.",
    );
    expect(descriptionWith("أنشئ تطبيق جوال لمتجرك بدون برمجة وانشره على Google Play و App Store بسهولة.", "منشئ تطبيقات", "ar")).toBe(
      "منشئ تطبيقات: أنشئ تطبيق جوال لمتجرك بدون برمجة وانشره على Google Play و App Store بسهولة.",
    );
  });

  it("makes a duplicated title the page's own, dropping a section name before cutting the page's name", () => {
    expect(uniqueTitle("Restaurant app template · Templates · Yallapp", "by Ayşe Demir", "en")).toBe("Restaurant app template – by Ayşe Demir · Yallapp");
    expect(uniqueTitle("قالب تطبيق مطعم · Yallapp", "العربية", "ar")).toBe("قالب تطبيق مطعم – العربية · Yallapp");
    expect(uniqueTitle("Restaurant app · Yallapp", "restaurant", "en")).toBeNull();
  });

  it("never writes company registration or tax details", () => {
    expect(mentionsRegistration("MERSIS 0123456789012345")).toBe(true);
    expect(mentionsRegistration("Vergi no: 1234")).toBe(true);
    expect(mentionsRegistration("السجل: سجل تجاري")).toBe(true);
    expect(mentionsRegistration("Build apps in 5 minutes for 2026")).toBe(false);
  });

  it("reads a title as the browser shows it", () => {
    expect(shownTitle("Pricing")).toBe("Pricing · Yallapp");
    expect(shownTitle({ absolute: "Yallapp – Apps" })).toBe("Yallapp – Apps");
    expect(shownTitle({ default: "Yallapp", template: "%s · Yallapp" })).toBe("Yallapp");
    expect(shownTitle(undefined)).toBe("");
  });
});

describe("269 SEO audit", () => {
  it("finds missing, short and long texts, duplicates, missing canonical, hreflang, structured data, main heading and language versions", () => {
    const facts = [
      seoPage({ path: "/", priority: 1 }),
      seoPage({ path: "/a", title: "Short · Yallapp", description: "" }),
      seoPage({ path: "/b", title: "x".repeat(61), description: "y".repeat(161), canonical: false, hreflang: false, jsonLd: false, h1: null }),
      seoPage({ path: "/c", title: "", description: "Too short." }),
      seoPage({ path: "/d", priority: 0.9, title: "Same title for two pages here · Yallapp", description: "Same description for two of our pages, long enough to pass every check." }),
      seoPage({ path: "/e", priority: 0.3, title: "Same title for two pages here · Yallapp", description: "Same description for two of our pages, long enough to pass every check." }),
      seoPage({ path: "/e", lang: "tr", title: "Same title for two pages here · Yallapp", description: "Same description for two of our pages, long enough to pass every check.", langMissing: true }),
      seoPage({ path: "/f", h1: "A heading" }),
    ];
    const issues = auditIssues(facts);
    const of = (path: string, lang = "en") => issues.filter((i) => i.path === path && i.lang === lang).map((i) => i.type);
    expect(of("/")).toEqual([]);
    expect(of("/a")).toEqual(["title_short", "desc_missing"]);
    expect(of("/b")).toEqual(["title_long", "desc_long", "canonical_missing", "hreflang_missing", "jsonld_missing", "h1_missing"]);
    expect(of("/c")).toEqual(["title_missing", "desc_short"]);
    // The page of higher priority keeps the text; only the other one is a duplicate. Other languages don't count.
    expect(of("/d")).toEqual([]);
    expect(of("/e")).toEqual(["title_duplicate", "desc_duplicate"]);
    expect(issues.find((i) => i.path === "/e" && i.type === "title_duplicate")?.detail).toBe("Same as /d");
    expect(of("/e", "tr")).toEqual(["lang_missing"]);
    expect(of("/f")).toEqual([]);
    expect(duplicates(facts, "title").get(facts[5]!)).toBe(facts[4]);

    const audit = runAudit(facts, NOW);
    expect(audit.pages).toBe(8);
    expect(audit.counts.title_duplicate).toBe(1);
    expect(audit.counts.desc_missing).toBe(1);
    expect(audit.at).toBe(NOW.toISOString());
    expect(audit.score).toBe(healthScore(facts, issues));
    // Each page's 100 less its problems' weights, averaged: 100, 65, 42, 52, 100, 78, 90, 100.
    expect(audit.score).toBe(Math.round((100 + 65 + 42 + 52 + 100 + 78 + 90 + 100) / 8));
    expect(runAudit([seoPage({ path: "/" })], NOW).score).toBe(100);
  });

  it("marks an Arabic or Turkish page that shows the English texts as a missing language version", () => {
    const en = seoPage({ path: "/x" });
    const tr = seoPage({ path: "/x", lang: "tr" });
    const ar = seoPage({ path: "/x", lang: "ar", title: "تطبيقات · Yallapp", description: "وصف عربي للصفحة" });
    const marked = markMissingLanguages([en, tr, ar]);
    expect(marked.map((f) => f.langMissing)).toEqual([false, true, false]);
  });
});

describe("269 SEO keywords: extraction, competitors and the gap", () => {
  it("makes 1 to 3 word phrases without stop words at their ends, numbers or brand names", () => {
    expect(phrasesOf("The mobile app builder for online stores", "en")).toEqual([
      "mobile",
      "mobile app",
      "mobile app builder",
      "app builder",
      "builder",
      "builder for online",
      "online",
      "online stores",
      "stores",
    ]);
    expect(phrasesOf("Yallapp: 2026 app builder", "en")).toEqual(["app builder", "builder"]);
    // As written: Turkish and Arabic letters kept (the bot may put a phrase in a title); a stop word may sit inside.
    expect(phrasesOf("Mağazanız için mobil uygulama", "tr")).toEqual(["mağazanız", "mağazanız için mobil", "mobil", "mobil uygulama", "uygulama"]);
    expect(phrasesOf("تطبيق جوال للمتاجر في السعودية", "ar")).toEqual(["تطبيق", "تطبيق جوال", "تطبيق جوال للمتاجر", "جوال", "جوال للمتاجر", "للمتاجر", "للمتاجر في السعودية", "السعودية"]);
  });

  it("knows a text's language and a word's stem", () => {
    expect(detectLang("منشئ تطبيقات الجوال")).toBe("ar");
    expect(detectLang("Mobil uygulama oluşturucu")).toBe("tr");
    expect(detectLang("Mobile app builder")).toBe("en");
    expect(stem("apps", "en")).toBe("app");
    expect(stem("academies", "en")).toBe("academy");
    expect(stem("التطبيقات", "ar")).toBe(stem("تطبيق", "ar"));
  });

  it("reads a public page's title, description and headings, without scripts or comments", () => {
    const html = `<!doctype html><html><head><title>Build &amp; sell apps | Rival</title>
      <meta content="No-code app builder for shops &#8211; fast" name="description">
      <script>document.write("<h1>Not this</h1>")</script><style>h1{}</style></head>
      <body><!-- <h2>Hidden</h2> --><h1 class="x">No-code <b>app builder</b></h1><h2>Push notifications</h2><h3>Pricing plans</h3><h4>Not read</h4></body></html>`;
    expect(readPage(html)).toEqual({
      title: "Build & sell apps | Rival",
      description: "No-code app builder for shops – fast",
      headings: [
        { level: 1, text: "No-code app builder" },
        { level: 2, text: "Push notifications" },
        { level: 3, text: "Pricing plans" },
      ],
    });
  });

  it("keeps the phrases two competitors share or one leads with, and finds the ones none of our pages targets", () => {
    const pages = [
      { site: "rival-one.test", url: "https://rival-one.test/", read: { title: "No-code app builder for restaurants", description: "Launch your restaurant app.", headings: [{ level: 2 as const, text: "Push notifications" }] } },
      { site: "rival-two.test", url: "https://rival-two.test/", read: { title: "Restaurant app builder", description: "Push notifications and loyalty points.", headings: [{ level: 3 as const, text: "Table booking" }] } },
    ];
    const phrases = competitorPhrases(pages);
    const by = (p: string) => phrases.find((x) => x.phrase === p);
    expect(by("push notifications")).toMatchObject({ sites: 2, lang: "en" });
    expect(by("app builder")).toMatchObject({ sites: 2 });
    // One site, but in its title.
    expect(by("code app builder")).toMatchObject({ sites: 1 });
    // One site, only in a small heading: not kept.
    expect(by("table booking")).toBeUndefined();
    // A single word needs two sites.
    expect(by("loyalty")).toBeUndefined();
    expect(phrases[0]!.sites).toBe(2);

    const ours = [
      seoPage({ path: "/solutions/restaurant", title: "Restaurant app builder · Yallapp", priority: 0.8 }),
      seoPage({ path: "/features/push-notifications", title: "Features · Yallapp", description: "Send messages to your customers' phones." }),
      seoPage({ path: "/solutions/restaurant", lang: "tr", title: "Restoran uygulaması · Yallapp" }),
    ];
    const { mapped, gap } = mapKeywords(
      [
        { keyword: "restaurant app builder", lang: "en", source: "competitor" },
        { keyword: "push notifications", lang: "en", source: "competitor" },
        { keyword: "Push Notifications", lang: "en", source: "gsc" },
        { keyword: "restoran uygulamaları", lang: "tr", source: "competitor" },
      ],
      ours,
    );
    expect(mapped.map((m) => [m.keyword, m.path, m.targeted])).toEqual([
      ["restaurant app builder", "/solutions/restaurant", true],
      ["push notifications", "/features/push-notifications", false],
      ["restoran uygulamaları", "/solutions/restaurant", true],
    ]);
    expect(gap.map((g) => g.keyword)).toEqual(["push notifications"]);
  });

  it("maps a keyword to the page sharing most of its words in its language, or none", () => {
    const ours = [
      seoPage({ path: "/solutions/academy", title: "Academy app · Yallapp", priority: 0.6 }),
      seoPage({ path: "/docs/courses", title: "Courses · Docs · Yallapp", summary: "Sell online courses in your academy app.", priority: 0.4 }),
      seoPage({ path: "/solutions/academy", lang: "ar", title: "تطبيق الأكاديمية · Yallapp" }),
    ];
    expect(bestPage("academy apps", "en", ours)).toBe("/solutions/academy");
    expect(bestPage("online courses", "en", ours)).toBe("/docs/courses");
    expect(bestPage("car rental", "en", ours)).toBeNull();
    expect(bestPage("تطبيقات الأكاديمية", "ar", ours)).toBe("/solutions/academy");
  });
});

describe("269 SEO bot's plan", () => {
  it("shortens a long title, fills a missing description and lengthens a short title with the page's keyword", () => {
    const facts = [
      seoPage({ path: "/a", title: "Connect your Shopify store · Integrations · Documentation · Yallapp" }),
      seoPage({ path: "/b", description: "", summary: "Yallapp Courier tracks every delivery on a map. Drivers get their routes on their phones, and customers see where their order is." }),
      seoPage({ path: "/c", title: "Pricing · Yallapp", primaryKeyword: "app builder pricing" }),
    ];
    expect(plan(facts)).toEqual([
      { path: "/b", lang: "en", field: "description", value: "Yallapp Courier tracks every delivery on a map. Drivers get their routes on their phones, and customers see where their order is.", before: "", reason: "desc_missing", keyword: null },
      { path: "/a", lang: "en", field: "title", value: "Connect your Shopify store · Integrations · Yallapp", before: facts[0]!.title, reason: "title_long", keyword: null },
      { path: "/c", lang: "en", field: "title", value: "Pricing – App builder pricing · Yallapp", before: "Pricing · Yallapp", reason: "title_short", keyword: "app builder pricing" },
    ]);
  });

  it("gives a duplicated title what tells the page apart, and its language's name only as the last resort", () => {
    const facts = [
      seoPage({ path: "/templates/burger", priority: 0.6, title: "Restaurant app template · Templates · Yallapp", description: "One." + " A restaurant template with a menu, orders and table booking, ready to publish." }),
      seoPage({ path: "/templates/pizza", priority: 0.4, title: "Restaurant app template · Templates · Yallapp", distinguish: ["by Ayşe Demir"], description: "Two. A restaurant template with a menu, orders and table booking, ready to publish." }),
      seoPage({ path: "/solutions/restoran-uygulamasi", lang: "tr", priority: 0.8, title: "Restoran uygulaması oluştur · Yallapp", description: "Bir. Restoranınız için menü, sipariş ve rezervasyon içeren mobil uygulama oluşturun." }),
      seoPage({ path: "/templates/restoran-uygulamasi", lang: "tr", priority: 0.3, title: "Restoran uygulaması oluştur · Yallapp", description: "İki. Restoranınız için menü, sipariş ve rezervasyon içeren mobil uygulama oluşturun." }),
    ];
    const changes = plan(facts);
    expect(changes).toEqual([
      expect.objectContaining({ path: "/templates/pizza", lang: "en", field: "title", value: "Restaurant app template – by Ayşe Demir · Yallapp", reason: "title_duplicate" }),
      expect.objectContaining({ path: "/templates/restoran-uygulamasi", lang: "tr", field: "title", value: "Restoran uygulaması oluştur – Türkçe · Yallapp", reason: "title_duplicate" }),
    ]);
  });

  it("never tells an Arabic or Turkish page apart with the English words of its address", () => {
    const facts = [
      seoPage({ path: "/docs/news", lang: "ar", priority: 0.6, title: "تطبيقات الأخبار · Yallapp", description: "أول. وصف طويل بما يكفي لصفحة التوثيق عن تطبيقات الأخبار والمدونات وكيف تعمل." }),
      seoPage({ path: "/docs/blog-posts", lang: "ar", priority: 0.4, title: "تطبيقات الأخبار · Yallapp", description: "ثاني. وصف طويل بما يكفي لصفحة التوثيق عن تطبيقات الأخبار والمدونات وكيف تعمل." }),
    ];
    expect(plan(facts)).toEqual([expect.objectContaining({ path: "/docs/blog-posts", value: "تطبيقات الأخبار – العربية · Yallapp", reason: "title_duplicate" })]);
  });

  it("doesn't bring in a keyword the page says already with another ending", () => {
    expect(saysKeyword("Restoran uygulaması · Yallapp", "restoran uygulamaları", "tr")).toBe(true);
    expect(saysKeyword("Academy apps · Yallapp", "academy app", "en")).toBe(true);
    expect(saysKeyword("Academy apps · Yallapp", "school app", "en")).toBe(false);
    const facts = [seoPage({ path: "/solutions/restaurant", lang: "tr", title: "Restoran uygulaması oluşturun · Yallapp" })];
    const keywords = keywordData({ gap: [{ keyword: "restoran uygulamaları", lang: "tr", source: "competitor", path: "/solutions/restaurant", targeted: false }] });
    expect(plan(facts, { keywords })).toEqual([]);
  });

  it("brings in a Search Console query the page ranks for, one keyword a page; 299.1 never a competitors' phrase from the gap", () => {
    const facts = [
      seoPage({ path: "/solutions/restaurant", title: "Restaurant app builder · Yallapp" }),
      seoPage({ path: "/features", title: "Features of the mobile app builder · Yallapp" }),
    ];
    const keywords = keywordData({
      gsc: [
        { query: "food ordering app", path: "/solutions/restaurant", lang: "en", clicks: 3, impressions: 140, ctr: 0.02, position: 9 },
        { query: "restaurant menu app", path: "/solutions/restaurant", lang: "en", clicks: 1, impressions: 60, ctr: 0.02, position: 12 },
        { query: "too few people", path: "/features", lang: "en", clicks: 0, impressions: 5, ctr: 0, position: 8 },
        { query: "ranks first already", path: "/features", lang: "en", clicks: 40, impressions: 400, ctr: 0.1, position: 1.5 },
      ],
      gap: [
        { keyword: "push notifications", lang: "en", source: "competitor", path: "/features", targeted: false },
        { keyword: "loyalty points", lang: "en", source: "competitor", path: "/solutions/restaurant", targeted: false },
        { keyword: "no page", lang: "en", source: "competitor", path: null, targeted: false },
      ],
    });
    expect(plan(facts, { keywords })).toEqual([
      { path: "/solutions/restaurant", lang: "en", field: "title", value: "Restaurant app builder – Food ordering app · Yallapp", before: "Restaurant app builder · Yallapp", reason: "keyword_gsc", keyword: "food ordering app" },
    ]);
  });

  it("leads the description with a searched phrase when the title has no room for it", () => {
    const facts = [seoPage({ path: "/features", title: "Features of the mobile app builder · Yallapp" })];
    const keywords = keywordData({ gsc: [{ query: "push notifications", path: "/features", lang: "en", clicks: 2, impressions: 90, ctr: 0.02, position: 11 }] });
    expect(plan(facts, { keywords })).toEqual([
      { path: "/features", lang: "en", field: "description", value: `Push notifications: ${facts[0]!.description}`, before: facts[0]!.description, reason: "keyword_gsc", keyword: "push notifications" },
    ]);
  });

  it("leaves fields the team undid or set by hand, never writes registration details, and keeps to the most changes a run", () => {
    const long = "Connect your Shopify store · Integrations · Documentation · Yallapp";
    const facts = [
      seoPage({ path: "/a", title: long }),
      seoPage({ path: "/b", title: long.replace("Shopify", "WooCommerce") }),
      seoPage({ path: "/c", description: "", summary: "Webek Ltd, MERSIS 0123456789012345, builds mobile apps for every kind of business in Türkiye." }),
      seoPage({ path: "/d", title: long.replace("Shopify", "Ticimax") }),
      seoPage({ path: "/e", title: long.replace("Shopify", "Ikas") }),
    ];
    const team: SeoOverride = { path: "/b", lang: "en", title: long, description: null, ogTitle: null, ogDescription: null, source: "team", updatedAt: NOW, updatedBy: "owner@yallapp.test", ogImage: null, locked: false, noindex: false, noSitemap: false };
    const changes = plan(facts, { blocked: [blockKey("en", "/a", "title")], overrides: [team], maxChanges: 1 });
    expect(changes).toEqual([expect.objectContaining({ path: "/d", field: "title", reason: "title_long" })]);
    expect(plan(facts, { blocked: [blockKey("en", "/a", "title")], overrides: [team] }).map((c) => c.path)).toEqual(["/d", "/e"]);
  });

  it("sees the pages as their overrides show them", () => {
    const fact = seoPage({ path: "/a", title: "Old · Yallapp", builtInTitle: "Built in title of the page · Yallapp" });
    const override: Pick<SeoOverride, "title" | "description"> = { title: "Override title · Yallapp", description: null };
    expect(withOverrides([fact], new Map([["en:/a", override]]))[0]).toMatchObject({ title: "Override title · Yallapp", description: fact.builtInDescription });
    expect(withOverrides([fact], new Map())[0]!.title).toBe("Built in title of the page · Yallapp");
  });
});

describe("269 SEO bot reading competitors politely", () => {
  it("follows robots.txt: its own group first, the longest rule, Allow on a tie, wildcards and the end anchor", () => {
    const groups = parseRobots(`# robots
User-agent: *
Disallow: /private
Allow: /private/open
Disallow: /*.pdf$
Crawl-delay: 2

User-agent: YallappSEOBot
User-agent: other
Disallow: /pricing
Allow: /pricing
Disallow: /blog/`);
    expect(robotsAllow(groups, "/pricing")).toEqual({ allowed: true, delay: null });
    expect(robotsAllow(groups, "/blog/post")).toEqual({ allowed: false, delay: null });
    expect(robotsAllow(groups, "/private")).toEqual({ allowed: true, delay: null });
    // Another bot gets the * group.
    expect(robotsAllow(groups, "/private/x", "SomeBot")).toEqual({ allowed: false, delay: 2 });
    expect(robotsAllow(groups, "/private/open/x", "SomeBot").allowed).toBe(true);
    expect(robotsAllow(groups, "/file.pdf", "SomeBot").allowed).toBe(false);
    expect(robotsAllow(groups, "/file.pdf?x=1", "SomeBot").allowed).toBe(true);
    expect(robotsAllow(parseRobots(""), "/anything")).toEqual({ allowed: true, delay: null });
  });

  it("reads robots.txt once a site, names itself, skips what it may not read and waits between requests to a site", async () => {
    const calls: { url: string; agent: string | null }[] = [];
    const slept: number[] = [];
    let clock = 0;
    const responses: Record<string, () => Response> = {
      "https://rival.test/robots.txt": () => new Response("User-agent: *\nDisallow: /secret\n", { status: 200 }),
      "https://rival.test/": () => new Response("<title>Rival</title>", { status: 200, headers: { "content-type": "text/html; charset=utf-8" } }),
      "https://rival.test/file": () => new Response("%PDF", { status: 200, headers: { "content-type": "application/pdf" } }),
      "https://down.test/robots.txt": () => new Response("", { status: 503 }),
      "https://norobots.test/robots.txt": () => new Response("", { status: 404 }),
      "https://norobots.test/page": () => new Response("<h1>Hi</h1>", { status: 200, headers: { "content-type": "text/html" } }),
    };
    const fetcher = new PoliteFetcher({
      fetcher: async (url, init) => {
        calls.push({ url, agent: new Headers(init?.headers).get("user-agent") });
        return (responses[url] ?? (() => new Response("", { status: 404 })))();
      },
      now: () => clock,
      sleep: async (ms) => {
        slept.push(ms);
        clock += ms;
      },
    });
    expect(await fetcher.page("https://rival.test/")).toEqual({ ok: true, html: "<title>Rival</title>" });
    expect(await fetcher.page("https://rival.test/secret/plan")).toEqual({ ok: false, why: "robots.txt doesn't allow it" });
    expect(await fetcher.page("https://rival.test/file")).toEqual({ ok: false, why: "Not a web page" });
    expect(await fetcher.page("https://down.test/x")).toEqual({ ok: false, why: "robots.txt couldn't be read" });
    expect(await fetcher.page("https://norobots.test/page")).toEqual({ ok: true, html: "<h1>Hi</h1>" });
    expect(await fetcher.page("https://norobots.test/gone")).toEqual({ ok: false, why: "HTTP 404" });
    expect(await fetcher.page("not a url")).toEqual({ ok: false, why: "Not an address" });
    expect(calls.filter((c) => c.url === "https://rival.test/robots.txt")).toHaveLength(1);
    expect(calls.some((c) => c.url.includes("/secret"))).toBe(false);
    expect(calls.every((c) => c.agent === USER_AGENT)).toBe(true);
    expect(USER_AGENT).toContain("YallappSEOBot");
    // A gap of 1.5 seconds between requests to one site.
    expect(slept.length).toBeGreaterThan(0);
    expect(slept.every((ms) => ms <= 1500)).toBe(true);
  });

  it("accepts only plain public web addresses as competitor pages, and starts from the /compare competitors", () => {
    expect(cleanCompetitorUrl("rival.test/pricing#plans")).toBe("https://rival.test/pricing");
    expect(cleanCompetitorUrl("http://rival.test")).toBe("http://rival.test/");
    expect(cleanCompetitorUrl("ftp://rival.test")).toBeNull();
    expect(cleanCompetitorUrl("https://user:pass@rival.test")).toBeNull();
    expect(cleanCompetitorUrl("https://127.0.0.1/")).toBeNull();
    expect(cleanCompetitorUrl("https://localhost/")).toBeNull();
    expect(cleanCompetitorUrl("https://rival.test:8080/")).toBeNull();
    const seeded = defaultCompetitors();
    expect(seeded.length).toBeGreaterThan(0);
    expect(seeded.every((c) => c.urls.length > 0 && c.urls.length <= 4 && c.urls.every((u) => u.startsWith("https://")))).toBe(true);
  });
});
