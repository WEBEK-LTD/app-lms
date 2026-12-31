import { beforeEach, describe, expect, it, vi } from "vitest";
import { planLimitLinesFor, planStoresLineFor } from "@/components/plan-cards";
import { LOCALIZED } from "@/content/localized";
import { dashboardTextFor } from "@/lib/dashboard-words";
import { MemoryStore } from "@/lib/data/memory";
import { initialFormState } from "@/lib/forms";
import { planFor } from "@/lib/marketing-lang";
import { HIGHLIGHT_LIMITS, linesNow, planHighlights, type HighlightLang } from "@/lib/plan-highlights";
import { DEFAULT_REGULAR_PLANS, PLAN_INFO, planSettingOf, plansWith, type Plan, type PlanInfo, type PlanLimits, type PlanSetting } from "@/lib/plans";
import { clearPlatformSettingsCache, getPlans, platformSetting } from "@/lib/settings/platform";
import { plansWithSwitches, switchKey } from "@/lib/switches";
import { cardLines } from "@/site/pricing-cards";

/**
 * 293.8, 293.10 What a card says of a plan is what the plan has, in a list the
 * team wrote too. Our standard lines in it ("Up to 1,000 app users") follow
 * the plan's numbers and features, in English, Arabic and Turkish, on a
 * regular plan, a copy of one and a Studio plan; the team's own lines stay
 * word for word. Before, Starter raised to 5,000 users went on saying "Up to
 * 1,000 app users" above "Up to 5,000 users", a copy kept its source's
 * Arabic and Turkish numbers whatever its English said, and one line of the
 * team's own kept a whole Studio list at its old numbers in English.
 */

const state: { store: MemoryStore } = { store: new MemoryStore() };
class Redirected extends Error {}

vi.mock("@/lib/data", () => ({ getStore: async () => state.store }));
vi.mock("@/lib/auth/session", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/auth/session")>()),
  requireAdmin: async () => ({ id: "u-team", email: "team@yallapp.test", name: "Team", adminRole: "owner" }),
}));
vi.mock("@/lib/license/refresh-soon", () => ({ refreshSitesSoon: () => undefined, refreshPlanSitesSoon: () => undefined }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn(), revalidateTag: vi.fn(), updateTag: vi.fn(), unstable_cache: (run: unknown) => run }));
vi.mock("next/navigation", () => ({
  redirect: (url: string) => {
    throw new Redirected(url);
  },
}));

const { savePlanAction, savePlanLimitsAction, saveStudioPlanAction } = await import("@/app/actions/admin-settings");
const { duplicatePlanAction } = await import("@/app/actions/admin-plans");

const LANGS = ["en", "ar", "tr"] as const satisfies readonly HighlightLang[];

const lines = (lang: HighlightLang, plan: PlanInfo) => cardLines(lang, planFor(lang, plan), plan.limits.studioPages === undefined ? "regular" : "studio").map((l) => l.text);
/** A plan as the team saved it, with some of it changed. */
const edited = (id: Plan, patch: Partial<Omit<PlanSetting, "limits">> & { limits?: Partial<PlanLimits> }, slot: Plan = id): PlanInfo => {
  const before = planSettingOf(PLAN_INFO[id]);
  return plansWith({ [slot]: { ...before, ...patch, limits: { ...before.limits!, ...patch.limits } } })[slot];
};

describe("293.8 a regular plan's card says its numbers from the plan", () => {
  it("in the three languages, in each line that repeats one", () => {
    const starter = edited("starter", { limits: { appUsers: 5000, languages: 2, sources: 3 } });
    expect(lines("en", starter)).toEqual([
      "Android app (APK & AAB)",
      "For Google Play, Galaxy Store, AppGallery and GetApps",
      "We publish to Google Play for you",
      "3 connected platforms",
      "Up to 5,000 app users",
      "2 app languages",
      "Push notifications",
      "Simple page editor",
      "Step-by-step publishing guides",
      "Email support",
    ]);
    expect(lines("ar", starter).slice(3, 6)).toEqual(["3 منصات متصلة", "حتى 5,000 مستخدم للتطبيق", "لغتان للتطبيق"]);
    expect(lines("tr", starter).slice(3, 6)).toEqual(["3 bağlı platform", "5.000 uygulama kullanıcısına kadar", "2 uygulama dili"]);
    // Without a limit.
    const open = edited("starter", { limits: { appUsers: null, languages: null, sources: null } });
    expect(LANGS.map((lang) => lines(lang, open).slice(3, 6))).toEqual([
      ["Unlimited connected platforms", "Unlimited app users", "All app languages"],
      ["عدد غير محدود من المنصات المتصلة", "عدد غير محدود من المستخدمين", "جميع لغات التطبيق"],
      ["Sınırsız bağlı platform", "Sınırsız uygulama kullanıcısı", "Tüm uygulama dilleri"],
    ]);
  });

  it("and what the plan has: its support, its people and its features", () => {
    const business = edited("business", { limits: { teamMembers: 1, support: "whatsapp", accountManager: false } });
    expect(LANGS.map((lang) => lines(lang, business))).toEqual([
      ["Everything in Pro", "Custom features on request", "WhatsApp support"],
      ["كل ما في Pro", "مزايا مخصّصة عند الطلب", "دعم عبر WhatsApp"],
      ["Pro'daki her şey", "Talep üzerine özel özellikler", "WhatsApp desteği"],
    ]);
    const growth = edited("growth", { features: PLAN_INFO.growth.features.filter((f) => !["ios", "card_payments", "offline_downloads", "auto_rebuild"].includes(f)) });
    expect(lines("en", growth)).toEqual(["Android app (APK & AAB)", "We publish to Google Play for you", "Up to 10,000 app users", "3 app languages", "Full page editor", "WhatsApp support"]);
  });

  it("leaves the team's own lines word for word, in their place, and says nothing of ours twice", () => {
    const own = ["For one shop", "Up to 1,000 app users and their families", "Up to 1,000 app users", "Every app language", "3 app languages", "Email support, the same day", "Email support"];
    const plan = edited("starter", { highlights: own, limits: { appUsers: 2500, languages: 4, support: "priority" } });
    expect(plan.highlights).toEqual(["For one shop", "Up to 1,000 app users and their families", "Up to 2,500 app users", "4 app languages", "Email support, the same day", "Priority support"]);
    // Without the team's Arabic, its lines stay in English, as on the four plans since 268.6.
    expect(planFor("ar", plan).highlights).toEqual(["For one shop", "Up to 1,000 app users and their families", "حتى 2,500 مستخدم للتطبيق", "4 لغات للتطبيق", "Email support, the same day", "دعم بأولوية"]);
    // With it, the same rule in Arabic.
    const arabic = edited("starter", { limits: { appUsers: 5 }, translations: { ar: { highlights: ["لمتجر واحد", "حتى 1,000 مستخدم للتطبيق"] } } });
    expect(planFor("ar", arabic).highlights).toEqual(["لمتجر واحد", "حتى 5 مستخدمين للتطبيق"]);
    expect(planFor("tr", arabic).highlights).toContain("5 uygulama kullanıcısına kadar");
  });

  it("knows our lines in the words they had before, and the four plans are as they were", () => {
    const live = ["Everything in Growth", "Unlimited app users", "All app languages", "We publish to Google Play & App Store", "Automatic store updates", "Priority support"];
    const pro = edited("pro", { highlights: live });
    expect(LANGS.map((lang) => planFor(lang, pro).highlights[3])).toEqual(["We publish to Google Play and the App Store for you", "ننشر على Google Play وApp Store نيابةً عنك", "Google Play ve App Store'da sizin için biz yayınlarız"]);
    // 299.7 The Turkish line as it was spelled until December 2026, in a list the team saved.
    expect(linesNow("tr", PLAN_INFO.pro, ["Google Play ve App Store'da sizin için biz yayımlarız"]).map((l) => l.text)).toEqual(["Google Play ve App Store'da sizin için biz yayınlarız"]);
    for (const id of DEFAULT_REGULAR_PLANS) {
      const plan = plansWith({ [id]: planSettingOf(PLAN_INFO[id]) })[id];
      expect(plan, id).not.toHaveProperty("savedLines");
      expect(plan.highlights, id).toEqual(PLAN_INFO[id].highlights);
      for (const lang of ["ar", "tr"] as const) {
        const built = LOCALIZED[lang].marketing.plans[id].highlights;
        expect(planFor(lang, plan).highlights, `${id} ${lang}`).toEqual(built);
        // The same words the plan's numbers are said in (lib/plan-highlights.ts and the content's own list).
        expect(linesNow(lang, plan, built).map((l) => l.text), `${id} ${lang}`).toEqual(built);
      }
    }
  });
});

describe("293.8 a copy of a plan, its English corrected", () => {
  const corrected = PLAN_INFO.starter.highlights.map((l) => l.replace("1,000", "5,000").replace("1 app language", "3 app languages").replace("1 connected platform", "2 connected platforms"));
  const limits = { appUsers: 5000, languages: 3, sources: 2 };
  const ar = ["منصتان متصلتان", "حتى 5,000 مستخدم للتطبيق", "3 لغات للتطبيق"];
  const tr = ["2 bağlı platform", "5.000 uygulama kullanıcısına kadar", "3 uygulama dili"];

  it("doesn't keep its source's Arabic and Turkish numbers, a copy made before either", () => {
    const copy = { name: "Starter Plus", offered: true, copiedFrom: "starter" as const, highlights: corrected, limits };
    // Copies made until now had the source's lines in each language saved as their own.
    const before = Object.fromEntries((["ar", "tr"] as const).map((lang) => [lang, { highlights: LOCALIZED[lang].marketing.plans.starter.highlights }]));
    for (const plan of [edited("starter", copy, "regular_5"), edited("starter", { ...copy, translations: before }, "regular_5")]) {
      expect(plan.highlights).toEqual(corrected);
      expect(planFor("ar", plan).highlights.slice(3, 6)).toEqual(ar);
      expect(planFor("tr", plan).highlights.slice(3, 6)).toEqual(tr);
    }
    // 133 None of ours left in the English and no Arabic yet: the source's lines, with the copy's numbers.
    const own = edited("starter", { ...copy, highlights: ["For one shop"] }, "regular_5");
    expect(planFor("ar", own).highlights.slice(3, 6)).toEqual(ar);
    expect(planFor("ar", own).highlights).not.toContain("For one shop");
  });
});

describe("293.8 a Studio plan's list with a line of the team's own", () => {
  const info = PLAN_INFO.studio_1;
  const ten = { ...info.limits, studioPages: 10, storageGb: 5, appUsers: 1000, languages: 2 };
  const old = planHighlights("en", { features: info.features, limits: ten });
  const list = [...old.slice(0, 2), "Our own words", ...old.slice(2)];

  it("follows the plan's numbers in English too, saved before or after its written lines stopped being kept", () => {
    const setting: PlanSetting = { ...planSettingOf(info), name: "Mine", offered: true, limits: { ...ten, studioPages: 20, storageGb: 50, appUsers: 5000, languages: 5 }, highlights: list };
    for (const linesKnown of [true, undefined] as const) {
      const plan = plansWith({ studio_1: { ...setting, linesKnown } }).studio_1;
      expect(plan.writtenIn).toEqual(["ar", "tr"]);
      expect(plan.highlights).toEqual([
        "Up to 20 pages per project",
        "50 GB of media storage",
        "Our own words",
        "Up to 5,000 app users",
        "5 app languages",
        "An Android app",
        "A second app for couriers",
        "We publish to Google Play for you",
        "Email support",
        "Automatic updates to Galaxy Store, GetApps and AppGallery with your account",
      ]);
      // 293.2 Its card says a thing once: no pages, storage, phones or stores beside its own, and the team's line is there.
      expect(lines("en", plan)).toEqual([
        "20 Studio pages per project",
        "Android",
        "A second app for couriers",
        "Our own words",
        "Up to 5,000 app users",
        "5 app languages",
        "Email support",
        "50 GB for videos and files",
      ]);
      expect(planFor("ar", plan).highlights.slice(0, 4)).toEqual(["حتى 20 صفحة لكل مشروع", "50 غيغابايت لمساحة الوسائط", "حتى 5,000 مستخدم للتطبيق", "5 لغات للتطبيق"]);
    }
  });

  it("in Arabic and Turkish as in English, whatever wording our lines had", () => {
    const plan = edited("studio_1", {
      limits: { studioPages: 4, storageGb: 20, appUsers: 11, support: "whatsapp" },
      translations: { ar: { highlights: ["كلماتنا", "20 جيجابايت لمساحة الوسائط", "حتى 1,000 مستخدم للتطبيق", "تطبيق أندرويد", "دعم عبر واتساب"] }, tr: { highlights: ["1,000 uygulama kullanıcısına kadar", "Bizim sözümüz"] } },
    });
    expect(planFor("ar", plan).highlights).toEqual(["كلماتنا", "20 غيغابايت لمساحة الوسائط", "حتى 11 مستخدمًا للتطبيق", "تطبيق Android", "دعم عبر WhatsApp"]);
    expect(planFor("tr", plan).highlights).toEqual(["11 uygulama kullanıcısına kadar", "Bizim sözümüz"]);
  });
});

describe("293.8 what the team saved is never lost", () => {
  beforeEach(() => {
    state.store = new MemoryStore();
    clearPlatformSettingsCache();
  });
  const saved = async (plan: Plan) => (await platformSetting(state.store, "plans", { fresh: true }))?.value?.[plan];
  const plan = async (id: Plan) => (await getPlans(state.store))[id];
  const form = (fields: Record<string, string | string[]>) => {
    const data = new FormData();
    for (const [key, value] of Object.entries(fields)) for (const one of [value].flat()) data.append(key, one);
    return data;
  };
  /** A plan's texts form, as Admin › Plans fills it. */
  const texts = (info: PlanInfo, patch: Record<string, string> = {}) => ({
    plan: info.id,
    name: info.name,
    tagline: info.tagline,
    highlights: info.highlights.join("\n"),
    price: info.price,
    pricing: "request",
    months: "12",
    arHighlights: (info.translations?.ar?.highlights ?? []).join("\n"),
    trHighlights: (info.translations?.tr?.highlights ?? []).join("\n"),
    ...patch,
  });
  const limits = (info: PlanInfo, features: readonly string[], patch: Partial<Record<keyof PlanLimits, string>> = {}) => ({
    plan: info.id,
    features: [...features],
    ...Object.fromEntries((["appUsers", "languages", "sources", "storageGb", "analyticsMonths", "teamMembers"] as const).map((key) => [key, info.limits[key] === null ? "" : String(info.limits[key])])),
    support: info.limits.support,
    ...(info.limits.accountManager ? { accountManager: "on" } : {}),
    ...(info.limits.customFeatures ? { customFeatures: "on" } : {}),
    ...patch,
  });

  it("a feature taken off takes its line off the card, and puts it back when it's on again, the plan saved in between", async () => {
    const chat = "Chat with your customers in the app";
    const features = PLAN_INFO.pro.features;
    expect(await savePlanLimitsAction(initialFormState, form(limits(PLAN_INFO.pro, features.filter((f) => f !== "chat"), { appUsers: "20000" })))).toMatchObject({ ok: true });
    let pro = await plan("pro");
    expect(pro.highlights).toEqual(PLAN_INFO.pro.highlights.filter((l) => l !== chat).map((l) => (l === "Unlimited app users" ? "Up to 20,000 app users" : l)));
    // The form shows what the card says; saved without a change to the lines, they're kept as they were.
    expect(await savePlanAction(initialFormState, form(texts(pro, { tagline: "For more than one app" })))).toMatchObject({ ok: true });
    expect((await saved("pro"))!.highlights).toEqual(PLAN_INFO.pro.highlights);
    expect(await savePlanLimitsAction(initialFormState, form(limits(PLAN_INFO.pro, features)))).toMatchObject({ ok: true });
    pro = await plan("pro");
    expect([pro.highlights, pro.tagline]).toEqual([PLAN_INFO.pro.highlights, "For more than one app"]);
    // Lines the team changes are saved as typed.
    expect(await savePlanAction(initialFormState, form(texts(pro, { highlights: `${pro.highlights[0]}\nMade for you` })))).toMatchObject({ ok: true });
    expect((await saved("pro"))!.highlights).toEqual([pro.highlights[0], "Made for you"]);
  });

  it("a list left with no line at all is saved again too", async () => {
    await state.store.setPlatformSetting("plans", { business: { ...planSettingOf(PLAN_INFO.business), highlights: ["A dedicated account manager"], limits: { ...PLAN_INFO.business.limits, accountManager: false } } }, "team@yallapp.test", new Date());
    const business = await plan("business");
    expect(LANGS.map((lang) => lines(lang, business))).toEqual([[], [], []]);
    expect(await savePlanAction(initialFormState, form(texts(business)))).toMatchObject({ ok: true });
    expect((await saved("business"))!.highlights).toEqual(["A dedicated account manager"]);
  });

  it("a copy says its own English in Arabic and Turkish, not its source's list, and keeps what the team wrote in them", async () => {
    await expect(duplicatePlanAction(form({ plan: "starter" }))).rejects.toThrow(Redirected);
    expect((await saved("regular_5"))!.translations!.ar).toEqual({ tagline: LOCALIZED.ar.marketing.plans.starter.tagline });
    const copy = await plan("regular_5");
    expect(planFor("ar", copy).highlights).toEqual(LOCALIZED.ar.marketing.plans.starter.highlights);
    await savePlanLimitsAction(initialFormState, form(limits(copy, copy.features, { appUsers: "300", languages: "5" })));
    await savePlanAction(initialFormState, form(texts(await plan("regular_5"), { highlights: "Up to 300 app users\n5 app languages\nPush notifications" })));
    const after = await plan("regular_5");
    expect(LANGS.map((lang) => lines(lang, after))).toEqual([
      ["Up to 300 app users", "5 app languages", "Push notifications"],
      ["حتى 300 مستخدم للتطبيق", "5 لغات للتطبيق", "الإشعارات الفورية"],
      ["300 uygulama kullanıcısına kadar", "5 uygulama dili", "Anlık bildirimler"],
    ]);
    // A copy of a plan with the team's own Arabic has it, as the team saved it.
    const own = ["لمتجر واحد", "حتى 1,000 مستخدم للتطبيق"];
    await state.store.setPlatformSetting("plans", { growth: { ...planSettingOf(PLAN_INFO.growth), translations: { ar: { highlights: own } } } }, "team@yallapp.test", new Date());
    clearPlatformSettingsCache();
    await expect(duplicatePlanAction(form({ plan: "growth" }))).rejects.toThrow(Redirected);
    expect((await saved("regular_5"))!.translations!.ar!.highlights).toEqual(own);
    expect(planFor("ar", await plan("regular_5")).highlights).toEqual(["لمتجر واحد", "حتى 10,000 مستخدم للتطبيق"]);
  });

  it("a Studio plan saved in one go: the numbers and the lines beside them", async () => {
    const start = planSettingOf(PLAN_INFO.studio_1);
    await state.store.setPlatformSetting("plans", { studio_1: { ...start, name: "Mine", limits: { ...start.limits!, studioPages: 10, appUsers: 1000 }, highlights: ["Up to 10 pages per project", "Our own words", "Up to 1,000 app users"] } }, "team@yallapp.test", new Date());
    const before = await plan("studio_1");
    const answer = await saveStudioPlanAction(initialFormState, form({ ...texts(before), ...limits(before, before.features, { appUsers: "2000" }), studioPages: "20" }));
    expect(answer.errors ?? {}).toEqual({});
    expect((await plan("studio_1")).highlights).toEqual(["Up to 20 pages per project", "Our own words", "Up to 2,000 app users"]);
  });

  it("323.7 Studio App Real Estate is saved under the name it came with; a slot still called \"Studio plan 2\" isn't offered", async () => {
    const realty = await plan("studio_9");
    const offered = { offered: "on", pricing: "price", studioPages: "" };
    const answer = await saveStudioPlanAction(initialFormState, form({ ...texts(realty), ...limits(realty, realty.features), ...offered, usdPrice: "3500", egpPrice: "175000" }));
    expect(answer.errors ?? {}).toEqual({});
    expect(await plan("studio_9")).toMatchObject({ name: "Studio App Real Estate", offered: true, usdCents: 3500_00 });
    const slot = await plan("studio_2");
    const refused = await saveStudioPlanAction(initialFormState, form({ ...texts(slot), ...limits(slot, slot.features), ...offered, tagline: "Ours", usdPrice: "100", egpPrice: "5000" }));
    expect(refused.errors?.name).toBe("Give the plan its own name before offering it.");
    expect(await saved("studio_2")).toBeUndefined();
  });
});

describe("293.8 a feature the team switched off", () => {
  it("isn't said by any plan's card", () => {
    const off = (feature: string) => ({ off: [switchKey("feature", feature)], offByPlan: {} });
    const pro = plansWithSwitches(plansWith(null), off("chat")).pro;
    expect(pro.highlights).toEqual(PLAN_INFO.pro.highlights.filter((l) => l !== "Chat with your customers in the app"));
    expect(planFor("ar", pro).highlights).not.toContain("الدردشة مع عملائك داخل التطبيق");
    // A Studio plan's written lines too, and nothing changes for the plans without the feature.
    const studio = plansWith({ studio_1: { ...planSettingOf(PLAN_INFO.studio_1), features: [...PLAN_INFO.studio_1.features, "ios", "studio_motion"] } });
    expect(studio.studio_1.highlights).toContain("Motion in the editor");
    const switched = plansWithSwitches(studio, off("studio_motion"));
    expect(switched.studio_1.highlights).toEqual(studio.studio_1.highlights.filter((l) => l !== "Motion in the editor"));
    expect(switched.growth).toEqual(PLAN_INFO.growth);
  });
});

describe("293.10 Arabic counts on the plan cards", () => {
  const users = (n: number) => ({ ...PLAN_INFO.starter, limits: { ...PLAN_INFO.starter.limits, appUsers: n } });
  const COUNTS: [number, string][] = [
    [1, "مستخدم واحد"],
    [2, "حتى مستخدمَين"],
    [3, "حتى 3 مستخدمين"],
    [10, "حتى 10 مستخدمين"],
    [11, "حتى 11 مستخدمًا"],
    [99, "حتى 99 مستخدمًا"],
    [100, "حتى 100 مستخدم"],
    [250, "حتى 250 مستخدمًا"],
    [1000, "حتى 1,000 مستخدم"],
    [1005, "حتى 1,005 مستخدمين"],
    [10_000, "حتى 10,000 مستخدم"],
  ];

  it("have the plural from 3 to 10, in the limits and in the lines", () => {
    for (const [n, text] of COUNTS) {
      expect(planLimitLinesFor("ar", users(n))[0]!.text).toBe(text);
      expect(linesNow("ar", users(n), ["حتى 1,000 مستخدم للتطبيق"]), String(n)).toEqual([{ text: `${text} للتطبيق`, ours: true }]);
    }
    expect(planLimitLinesFor("tr", users(10_000))[0]!.text).toBe("10.000 kullanıcıya kadar");
    expect(planLimitLinesFor("en", users(3))[0]!.text).toBe("Up to 3 users");
    // Connected platforms, languages, Studio's pages and the stores count the same way.
    const plan = (n: number) => ({ ...PLAN_INFO.starter, limits: { ...PLAN_INFO.starter.limits, sources: n, languages: n } });
    expect([3, 11].map((n) => linesNow("ar", plan(n), ["منصة متصلة واحدة", "لغة واحدة للتطبيق"]).map((l) => l.text))).toEqual([["3 منصات متصلة", "3 لغات للتطبيق"], ["11 منصة متصلة", "11 لغة للتطبيق"]]);
    expect([PLAN_INFO.starter, PLAN_INFO.pro].map((p) => planStoresLineFor("ar", p).split(" · ")[0])).toEqual(["4 متاجر", "5 متاجر"]);
  });

  // The dashboard speaks everyday Arabic: "11 مستخدم", as its other counts.
  it("on the dashboard's plan cards too", () => {
    const { t } = dashboardTextFor("ar");
    expect([1, 2, 3, 10, 11, 1000, 10_000].map((count) => t("license.lineUsers", { count }))).toEqual([
      "مستخدم واحد للتطبيق",
      "مستخدمَين للتطبيق",
      "3 مستخدمين للتطبيق",
      "10 مستخدمين للتطبيق",
      "11 مستخدم للتطبيق",
      "1,000 مستخدم للتطبيق",
      "10,000 مستخدم للتطبيق",
    ]);
    expect(dashboardTextFor("tr").t("license.lineUsers", { count: 10_000 })).toBe("10.000 uygulama kullanıcısı");
    expect(dashboardTextFor("en").t("license.lineUsers", { count: 10_000 })).toBe("10,000 app users");
  });

  it("fit the card with any number", () => {
    for (const lang of LANGS)
      for (const n of [null, 1, 2, 5, 11, 100, 10_000_000]) {
        const plan = { ...users(1), limits: { ...PLAN_INFO.starter.limits, appUsers: n, languages: n, sources: n, storageGb: n } };
        for (const { text } of linesNow("en", plan, ["1 connected platform", "1 app language", "Up to 5 app users", "5 GB of media storage"], { to: lang })) expect(text.length, text).toBeLessThan(HIGHLIGHT_LIMITS.length);
      }
  });
});
