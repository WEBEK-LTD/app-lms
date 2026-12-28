import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { StudioPlans } from "@/components/studio-marketing";
import { newYearCopyFor } from "@/content/occasions";
import { formatMessage, messagesFor } from "@/i18n";
import { KINDS, publicKindName } from "@/lib/app/kinds";
import { kindNameFor, planFor, stepsFor } from "@/lib/marketing-lang";
import { HIGHLIGHT_LIMITS, linesBeside, planHighlights, writtenByCode, type HighlightLang } from "@/lib/plan-highlights";
import { PLAN_INFO, planSettingOf, plansWith, POUNDS_VIEW, SUPPORT_LEVELS, type PlanFeature, type PlanInfo, type PlanSetting } from "@/lib/plans";
import { cardLines, missingChoices } from "@/site/pricing-cards";
import { FALLBACK_NEW_YEAR, newYearValues } from "@/site/occasions/new-year-offer";

/**
 * 293 What a Studio plan's card says is what the plan has. The lines the
 * code writes from a plan's numbers were kept with it, so once the numbers
 * (or the words) changed they went on saying the old ones: the pricing page
 * had "Up to 10 pages per project" under "20 Studio pages per project", a
 * plan without rides said "Projects: rides", and New Year's page sold an
 * unlimited plan with "Up to 20 pages". They're written each time the plan
 * is read now, and only the team's own lines are kept.
 */

const LANGS = ["en", "ar", "tr"] as const satisfies readonly HighlightLang[];
type StudioId = "studio_1" | "studio_2" | "studio_3";

/** The lines kept with the three plans, as the pricing page showed them on 24 December 2026. */
const KEPT: Record<HighlightLang, Record<StudioId, string[]>> = {
  en: {
    studio_1: [
      "Up to 4 pages per project",
      "5 GB of media storage",
      "Up to 1,000 app users",
      "1 app language",
      "Projects: rides",
      "Android and iOS apps",
      "Motion in the editor",
      "Pages saved as your own templates",
      "Email support",
    ],
    studio_2: [
      "Up to 10 pages per project",
      "20 GB of media storage",
      "Up to 10,000 app users",
      "3 app languages",
      "Projects: rides and academies",
      "Android and iOS apps",
      "Motion in the editor",
      "Pages saved as your own templates",
      "WhatsApp support",
    ],
    studio_3: [
      "Up to 20 pages per project",
      "50 GB of media storage",
      "Unlimited app users",
      "3 app languages",
      "Projects: delivery, food delivery, rides, academies and schools",
      "Android and iOS apps",
      "A second app for couriers",
      "We publish to the stores for you",
      "Motion in the editor",
      "Pages saved as your own templates",
    ],
  },
  ar: {
    studio_1: [
      "حتى 4 صفحات لكل مشروع",
      "5 جيجابايت لمساحة الوسائط",
      "حتى 1,000 مستخدم للتطبيق",
      "لغة واحدة للتطبيق",
      "المشاريع: الرحلات",
      "تطبيق أندرويد وiOS",
      "الحركة في المحرر",
      "حفظ الصفحات كقوالب خاصة بك",
      "دعم بالبريد الإلكتروني",
    ],
    studio_2: [
      "حتى 10 صفحات لكل مشروع",
      "20 جيجابايت لمساحة الوسائط",
      "حتى 10,000 مستخدم للتطبيق",
      "3 لغات للتطبيق",
      "المشاريع: الرحلات والأكاديميات",
      "تطبيق أندرويد وiOS",
      "الحركة في المحرر",
      "حفظ الصفحات كقوالب خاصة بك",
      "دعم عبر واتساب",
    ],
    studio_3: [
      "صفحات غير محدودة لكل مشروع",
      "50 جيجابايت لمساحة الوسائط",
      "مستخدمون بلا حد للتطبيق",
      "3 لغات للتطبيق",
      "المشاريع: التوصيل, توصيل الطعام, الرحلات, الأكاديميات والمدارس",
      "تطبيق أندرويد وiOS",
      "تطبيق ثانٍ للمندوبين",
      "ننشر التطبيق في المتاجر نيابةً عنك",
      "الحركة في المحرر",
      "حفظ الصفحات كقوالب خاصة بك",
    ],
  },
  tr: {
    studio_1: [
      "Proje başına 4 sayfaya kadar",
      "5 GB medya alanı",
      "1,000 uygulama kullanıcısına kadar",
      "1 uygulama dili",
      "Projeler: yolculuk",
      "Android ve iOS uygulaması",
      "Editörde hareket",
      "Sayfaları kendi şablonunuz olarak kaydetme",
      "E-posta desteği",
    ],
    studio_2: [
      "Proje başına 10 sayfaya kadar",
      "20 GB medya alanı",
      "10,000 uygulama kullanıcısına kadar",
      "3 uygulama dili",
      "Projeler: yolculuk ve akademiler",
      "Android ve iOS uygulaması",
      "Editörde hareket",
      "Sayfaları kendi şablonunuz olarak kaydetme",
      "WhatsApp desteği",
    ],
    studio_3: [
      "Proje başına 20 sayfaya kadar",
      "50 GB medya alanı",
      "Sınırsız uygulama kullanıcısı",
      "3 uygulama dili",
      "Projeler: teslimat, yemek teslimatı, yolculuk, akademiler ve okullar",
      "Android ve iOS uygulaması",
      "Kuryeler için ikinci bir uygulama",
      "Mağazalarda sizin için yayınlıyoruz",
      "Editörde hareket",
      "Sayfaları kendi şablonunuz olarak kaydetme",
    ],
  },
};

const studio = (features: PlanFeature[]): PlanFeature[] => [...PLAN_INFO.studio_1.features.filter((f) => f !== "courier_app"), ...features];
/** What those plans had that day, saved the way they were: every text the form showed, the written lines among them. */
const NOW: Record<StudioId, Pick<PlanInfo, "features" | "limits">> = {
  studio_1: { features: studio(["ios", "market", "studio_motion", "studio_templates"]), limits: { ...PLAN_INFO.studio_1.limits, studioPages: 4, storageGb: 5, appUsers: 1000, languages: 1, support: "email" } },
  studio_2: {
    features: studio(["ios", "market", "rides", "instructors", "studio_motion", "studio_templates"]),
    limits: { ...PLAN_INFO.studio_2.limits, studioPages: 20, storageGb: 20, appUsers: 10_000, languages: 3, support: "whatsapp" },
  },
  studio_3: {
    features: studio(["ios", "delivery", "courier_app", "food", "market", "rides", "instructors", "school", "university", "studio_motion", "studio_templates"]),
    limits: { ...PLAN_INFO.studio_3.limits, studioPages: null, storageGb: 50, appUsers: null, languages: 3, support: "dedicated" },
  },
};
function keptEdit(id: StudioId, patch: Partial<PlanSetting> = {}): PlanSetting {
  const before = planSettingOf(PLAN_INFO[id]);
  delete before.linesKnown;
  return { ...before, ...NOW[id], name: `Studio ${id.at(-1)}`, offered: true, highlights: KEPT.en[id], translations: { ar: { highlights: KEPT.ar[id] }, tr: { highlights: KEPT.tr[id] } }, ...patch };
}
const plans = plansWith({ studio_1: keptEdit("studio_1"), studio_2: keptEdit("studio_2"), studio_3: keptEdit("studio_3") });
const texts = (lang: HighlightLang, plan: PlanInfo) => cardLines(lang, planFor(lang, plan), "studio").map((l) => l.text);

describe("293 the lines written from a Studio plan's numbers", () => {
  it("are written from its numbers as they are now, in each language, whatever was kept", () => {
    for (const id of ["studio_1", "studio_2", "studio_3"] as const) {
      const plan = plans[id];
      expect(plan.writtenIn, id).toEqual(["en", "ar", "tr"]);
      for (const lang of LANGS) expect(planFor(lang, plan).highlights, `${id} ${lang}`).toEqual(planHighlights(lang, NOW[id]));
    }
    expect(plans.studio_1.highlights).not.toContain("Projects: rides");
    expect(plans.studio_2.highlights[0]).toBe("Up to 20 pages per project");
    expect(plans.studio_3.highlights[0]).toBe("Unlimited pages per project");
    expect(planFor("ar", plans.studio_2).highlights[0]).toBe("حتى 20 صفحة لكل مشروع");
    expect(planFor("tr", plans.studio_2).highlights[2]).toBe("10.000 uygulama kullanıcısına kadar");
  });

  it("are known by their words, every list the code wrote or writes, and never the team's", () => {
    for (const lang of LANGS) {
      for (const [id, lines] of Object.entries(KEPT[lang])) expect(writtenByCode(lang, lines), `${lang} ${id}`).toBe(true);
      const kinds: PlanFeature[][] = [[], ["rides"], ["school"], ["instructors", "courier_app"], ["delivery", "food", "rides", "instructors", "school", "travel", "car_showroom", "courier_app"]];
      for (const some of kinds)
        for (const more of [[], ["ios"], ["auto_publish"], ["ios", "auto_publish", "studio_motion", "studio_templates"]] as PlanFeature[][])
          for (const n of [null, 1, 2, 5, 11, 1250])
            for (const support of SUPPORT_LEVELS) {
              const lines = planHighlights(lang, { features: [...some, ...more], limits: { ...PLAN_INFO.studio_1.limits, studioPages: n, storageGb: n, appUsers: n, languages: n, support, accountManager: support === "dedicated" } });
              expect(writtenByCode(lang, lines), `${lang} ${lines.join(" | ")}`).toBe(true);
            }
      const [pages, storage, users, languages, ...rest] = KEPT[lang].studio_2;
      const team: string[][] = [
        ["Pages designed freely", "The app in the stores"],
        // One of its own words, one of its lines taken out, one added, two the other way round.
        [`${pages}!`, storage!, users!, languages!, ...rest],
        [pages!, storage!, languages!, ...rest],
        [pages!, storage!, users!, languages!, ...rest, "24/7"],
        [storage!, pages!, users!, languages!, ...rest],
        [pages!],
      ];
      for (const lines of team) expect(writtenByCode(lang, lines), `${lang} ${lines.join(" | ")}`).toBe(false);
    }
  });

  it("aren't kept when the plan is saved, and the team's own are, as they are", () => {
    const saved = planSettingOf(plans.studio_2);
    expect([saved.highlights, saved.translations, saved.linesKnown]).toEqual([[], undefined, true]);
    // The numbers change: the lines follow.
    const next = plansWith({ studio_2: { ...saved, limits: { ...plans.studio_2.limits, studioPages: 12 } } }).studio_2;
    expect(next.highlights[0]).toBe("Up to 12 pages per project");
    expect(planFor("tr", next).highlights[0]).toBe("Proje başına 12 sayfaya kadar");
    // The team's lines in one language, with a name in another: kept, and the rest still written.
    const own = plansWith({ studio_2: { ...saved, highlights: ["Pages designed freely"], translations: { ar: { name: "الاحترافية" } } } }).studio_2;
    expect(own.writtenIn).toEqual(["ar", "tr"]);
    expect([own.highlights, planFor("ar", own).name]).toEqual([["Pages designed freely"], "الاحترافية"]);
    expect(planFor("ar", own).highlights).toEqual(planHighlights("ar", own));
    expect(planSettingOf(own)).toMatchObject({ highlights: ["Pages designed freely"], translations: { ar: { name: "الاحترافية" } }, linesKnown: true });
    expect(planSettingOf(own).translations!.ar).not.toHaveProperty("highlights");
    // A written list the team took a line out of is the team's from then on.
    const shorter = plans.studio_2.highlights.filter((l) => l !== "Motion in the editor");
    expect(plansWith({ studio_2: { ...saved, highlights: shorter } }).studio_2.highlights).toEqual(shorter);
    // A regular plan's list is never written from its numbers: it's kept as saved (293.8 what our lines in it say: phase293-own-lines.test.ts).
    expect(plansWith({ growth: planSettingOf(PLAN_INFO.growth) }).growth).not.toHaveProperty("writtenIn");
    expect(planSettingOf(PLAN_INFO.growth).highlights).toEqual(PLAN_INFO.growth.highlights);
  });

  it("fit the card: no line of any plan is cut", () => {
    const every: PlanFeature[] = [...PLAN_INFO.studio_1.features, "ios", "delivery", "food", "rides", "instructors", "school", "travel", "car_showroom", "studio_motion", "studio_templates"];
    for (const lang of LANGS)
      for (const ios of [true, false]) {
        const plan = { ...plans.studio_3, features: ios ? every : every.filter((f) => f !== "ios"), limits: { ...plans.studio_3.limits, accountManager: true } };
        for (const line of linesBeside(lang, plan, [])) expect(line.length, line).toBeLessThan(HIGHLIGHT_LIMITS.length);
      }
  });
});

describe("293 each card says a thing once", () => {
  it("on the pricing page: the pages, phones, choices, then users, languages, staff and support, then storage", () => {
    expect(texts("en", plans.studio_1)).toEqual([
      "4 Studio pages per project",
      "Android and iOS",
      "Multi-vendor apps: restaurants, supermarkets and stores",
      "Motion in the editor",
      "Pages saved as your own templates",
      "Up to 1,000 app users",
      "1 app language",
      "Email support",
      "5 GB for videos and files",
    ]);
    expect(texts("en", plans.studio_2)).toEqual([
      "20 Studio pages per project",
      "Android and iOS",
      "Multi-vendor apps: restaurants, supermarkets and stores",
      "Rides and taxis",
      "Academies with many teachers",
      "Motion in the editor",
      "Pages saved as your own templates",
      "Up to 10,000 app users",
      "3 app languages",
      "A staff app for academies",
      "WhatsApp support",
      "20 GB for videos and files",
    ]);
    // The largest plan's support was past the tenth line, so its card never said it.
    expect(texts("en", plans.studio_3)).toContain("Fastest support");
    for (const id of ["studio_1", "studio_2", "studio_3"] as const)
      for (const lang of LANGS) {
        const lines = texts(lang, plans[id]);
        expect(new Set(lines).size, `${id} ${lang}`).toBe(lines.length);
        // What the plan doesn't include is never among what it does.
        for (const missing of missingChoices(lang, plans[id])) expect(lines, `${id} ${lang}`).not.toContain(missing);
      }
    expect(missingChoices("en", plans.studio_1)).toContain("Rides and taxis");
    // Without the iOS app, the card says so.
    const android = plansWith({ studio_1: keptEdit("studio_1", { features: studio(["market"]) }) }).studio_1;
    expect(texts("en", android)[1]).toBe("Android");
    expect(missingChoices("en", android)[0]).toBe("The iOS app");
  });

  it("on Yallapp Studio's page too, and the team's own lines are all there", () => {
    const contact = { lines: [], country: null } as unknown as Parameters<typeof StudioPlans>[0]["contact"];
    const html = (plan: PlanInfo) => renderToStaticMarkup(createElement(StudioPlans, { lang: "en", plans: [plan], view: POUNDS_VIEW, contact, basics: false }));
    const card = html(plans.studio_2);
    expect(card).toContain("20 Studio pages per project");
    for (const gone of ["pages per project</li>", "GB of media storage", "Projects: ", "The iOS app", "Android and iOS apps"]) expect(card.replace("20 Studio pages per project</li>", ""), gone).not.toContain(gone);
    const lines = ["Projects: two of any kind", "20 GB of media storage, more when you need it"];
    const own = plansWith({ studio_2: { ...planSettingOf(plans.studio_2), highlights: [lines[0]!, "20 GB of media storage", lines[1]!] } }).studio_2;
    for (const line of lines) expect(html(own)).toContain(line);
    expect(texts("en", own)).toEqual(expect.arrayContaining(lines));
    // 293.8 Ours among them is said once, by the card.
    for (const said of [html(own).split("<"), texts("en", own)]) expect(said.join("\n")).not.toMatch(/20 GB of media storage$/m);
    expect(texts("en", own).filter((l) => l.includes("20 GB"))).toEqual([lines[1], "20 GB for videos and files"]);
  });

  it("names a kind of project the card has no choice for", () => {
    const plan = plansWith({ studio_1: keptEdit("studio_1", { features: studio(["ios", "travel", "car_showroom"]) }) }).studio_1;
    expect(texts("en", plan)).toContain("Projects: travel and car showrooms");
  });
});

describe("293.6 the kind public pages never call a marketplace", () => {
  it("is Multi-vendor among the templates' kinds and on How it works, in each language", () => {
    expect(LANGS.map((lang) => kindNameFor(lang, "Marketplace"))).toEqual(["Multi-vendor", "متعدد المتاجر", "Çok satıcılı"]);
    // The others by their own names.
    expect(KINDS.filter((k) => publicKindName(k) !== k.name).map((k) => k.id)).toEqual(["marketplace"]);
    expect(kindNameFor("ar", "School")).toBe("مدرسة");
    for (const lang of LANGS) expect(JSON.stringify(stepsFor(lang)), lang).not.toMatch(/marketplace/i);
    expect(JSON.stringify(stepsFor("en"))).toContain("Food delivery, Multi-vendor, Ride hailing");
  });
});

describe("293 the plans' other words", () => {
  it("shows Starter's tagline of today, in each language, where the one from before 138 was kept", () => {
    const kept = { ...planSettingOf(PLAN_INFO.starter), tagline: "An Android app, published by you with our guides" };
    const { starter, regular_5 } = plansWith({ starter: kept, regular_5: { ...kept, copiedFrom: "starter" } });
    for (const lang of LANGS) expect(planFor(lang, starter).tagline, lang).toBe(planFor(lang, PLAN_INFO.starter).tagline);
    expect(regular_5.tagline).toBe(PLAN_INFO.starter.tagline);
    // One the team wrote stays.
    expect(plansWith({ starter: { ...kept, tagline: "Small and simple" } }).starter.tagline).toBe("Small and simple");
  });

  it("299.7 shows Pro's tagline of today where the one from when only Pro was published for its clients was kept", () => {
    const { pro } = plansWith({ pro: { ...planSettingOf(PLAN_INFO.pro), tagline: "We publish your apps for you" } });
    for (const lang of LANGS) expect(planFor(lang, pro).tagline, lang).toBe(planFor(lang, PLAN_INFO.pro).tagline);
    expect(LANGS.map((lang) => planFor(lang, pro).tagline)).toEqual(["For busy apps, with no limit on users", "للتطبيقات النشطة، بلا حد للمستخدمين", "Yoğun uygulamalar için, kullanıcı sınırı olmadan"]);
  });

  it("has Starter's page templates in Arabic and Turkish", () => {
    const plan = plansWith({ starter: { ...planSettingOf(PLAN_INFO.starter), highlights: ["Ready-made page templates"] } }).starter;
    expect(LANGS.map((lang) => planFor(lang, plan).highlights[0])).toEqual(["Ready-made page templates", "قوالب صفحات جاهزة", "Hazır sayfa şablonları"]);
  });

  it("counts Studio pages the Arabic way", () => {
    const pages = (count: number) => formatMessage("ar", messagesFor("ar").studio.pages, { count });
    expect([1, 2, 4, 10, 11, 20].map(pages)).toEqual([
      "صفحة Studio واحدة لكل مشروع",
      "صفحتا Studio لكل مشروع",
      "4 صفحات Studio لكل مشروع",
      "10 صفحات Studio لكل مشروع",
      "11 صفحة Studio لكل مشروع",
      "20 صفحة Studio لكل مشروع",
    ]);
  });

  it("never says Studio twice on New Year's page, whatever the plan is called", () => {
    for (const lang of LANGS) {
      const copy = newYearCopyFor(lang);
      const say = (name: string, text: string) => formatMessage(lang, text, newYearValues(lang, FALLBACK_NEW_YEAR, name));
      for (const name of ["Studio App Business", "Yallapp Studio App Business"]) {
        expect(say(name, copy.bundle.title), lang).toContain("Yallapp Studio App Business");
        // The plan's own name, where the visitor looks for it on the Plan page.
        expect(say(name, copy.choices.signedOutNote), lang).toContain(name);
      }
      expect(say("Business", copy.bundle.title), lang).toContain("Yallapp Studio Business");
    }
  });
});
