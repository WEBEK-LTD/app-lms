import { addCouponAction, deleteCouponAction, setCouponActiveAction, updateCouponAction } from "@/app/actions/catalog";
import { addCourseCategoryAction, deleteBundleAction, deleteCourseCategoryAction, deletePathAction, renameCourseCategoryAction, reorderCourseCategoriesAction, saveBundleAction, saveCourseCurrencyAction, saveGamificationAction, saveOfflineDownloadsAction, savePathAction } from "@/app/actions/courses";
import { bundleChoices, bundleSums } from "@/app/dashboard/courses/bundles/parts";
import { CATALOG_CURRENCIES, centsToDecimal } from "../../../catalog/money";
import { BUNDLE_MIN_COURSES, bundlesOf } from "../../../courses/bundles";
import { downloadsFormValue, offersDownloads } from "../../../courses/downloads";
import { BADGES, POINTS } from "../../../courses/gamification";
import { PATH_LIMITS } from "../../../courses/paths";
import type { CatalogCoupon } from "../../../data/types";
import { appPlan } from "../../../entitlements";
import { hasFeature } from "../../../plans";
import { OwnerError } from "../../http";
import { day, fact, field, idOf, joined, pictures, price, saves, section } from "../build";
import type { Collection, Content } from "../types";
import { coursePrice } from "./learn-courses";
import { boxes, hasCourses, onePicture, sampleMark, sendBoxes, setupOf, ticked, zoneDay, zoneOf } from "./learn-kit";

/** 315 An academy's course categories, bundles, learning paths and coupons, and its settings. */

// Categories

export const courseCategories: Collection = {
  id: "course-categories",
  icon: "category",
  group: "content",
  permission: "catalog",
  has: hasCourses,
  label: (c) => c.t("courses.categories"),
  addLabel: (c) => c.t("courses.newCategory"),
  empty: (c) => c.t("manage.noCategories"),
  list: async (c) => {
    const { categories, courses } = setupOf(c);
    return categories.map((x) => {
      const inIt = courses.filter((course) => course.categoryIds.includes(x.id));
      return { id: String(x.id), title: x.name, subtitle: c.t("courses.count", { count: inIt.length }), image: c.asset(inIt.find((course) => course.imageAssetId)?.imageAssetId), meta: [sampleMark(c, x)] };
    });
  },
  detail: async (c, id) => {
    const { categories, courses } = setupOf(c);
    const category = categories.find((x) => String(x.id) === id);
    if (!category) return null;
    const inIt = courses.filter((course) => course.categoryIds.includes(category.id));
    return {
      title: category.name,
      subtitle: c.t("courses.count", { count: inIt.length }),
      sections: [{ title: c.t("courses.title"), lines: inIt.map((course) => ({ title: course.title, amount: coursePrice(c, course), image: c.asset(course.imageAssetId) })) }],
      deleteText: c.t("manage.deleteCourseCategoryConfirm", { name: category.name }),
    };
  },
  form: async (c, id) => {
    const category = id === null ? null : setupOf(c).categories.find((x) => String(x.id) === id);
    if (id !== null && !category) return null;
    return { values: { name: category?.name ?? "" }, fields: [field.text("name", c.t("shop.categoryName"), { required: true, max: 60, hint: c.t("manage.courseCategoriesIntro") })] };
  },
  save: { action: (data) => (data.get("id") ? renameCourseCategoryAction({}, data) : addCourseCategoryAction({}, data)) },
  remove: { action: deleteCourseCategoryAction },
  move: {
    action: (data) => reorderCourseCategoriesAction(data.getAll("ids").map(Number)),
    data: (c, id, step, data) => {
      const ids = setupOf(c).categories.map((x) => x.id);
      const at = ids.indexOf(Number(id));
      const to = at + (step === "up" ? -1 : 1);
      if (at >= 0 && to >= 0 && to < ids.length) [ids[at], ids[to]] = [ids[to]!, ids[at]!];
      for (const x of ids) data.append("ids", String(x));
    },
  },
};

// Bundles

const bundleOf = (c: Content, id: string | null) => bundlesOf(setupOf(c)).find((b) => String(b.id) === id) ?? null;

export const courseBundles: Collection = {
  id: "course-bundles",
  icon: "bundle",
  group: "content",
  permission: "catalog",
  has: hasCourses,
  label: (c) => c.t("lms.bundlesTitle"),
  addLabel: (c) => c.t("lms.addBundle"),
  empty: (c) => c.t("lms.bundlesIntro"),
  list: async (c) => {
    const setup = setupOf(c);
    const money = (cents: number) => price(c, cents, setup.currency)!;
    return bundlesOf(setup).map((b) => {
      const { courses, compareCents } = bundleSums(setup, b);
      return {
        id: String(b.id),
        title: b.title,
        subtitle: c.t("lms.bundleLine", { courses: courses.length, price: money(b.priceCents), compare: money(compareCents) }),
        image: c.asset(b.imageAssetId),
        status: b.active ? { label: c.t("lms.bundleShownShort"), tone: "good" as const } : { label: c.t("common.hidden"), tone: "neutral" as const },
        meta: [compareCents > b.priceCents && c.t("lms.bundleSaves", { amount: money(compareCents - b.priceCents) }), b.active && courses.length < BUNDLE_MIN_COURSES && c.t("lms.bundleNotShown")],
        words: [b.description, ...courses.map((x) => x.title)],
      };
    });
  },
  detail: async (c, id) => {
    const setup = setupOf(c);
    const b = bundleOf(c, id);
    if (!b) return null;
    const { courses, compareCents } = bundleSums(setup, b);
    const money = (cents: number) => price(c, cents, setup.currency)!;
    const saving = compareCents - b.priceCents;
    const hidden = setup.courses.filter((x) => b.courseIds.includes(x.id) && !courses.some((y) => y.id === x.id));
    return {
      title: b.title,
      subtitle: saving > 0 ? c.t("lms.bundleCompare", { amount: money(compareCents), saving: money(saving) }) : c.t("lms.bundleCompareNone", { amount: money(compareCents) }),
      images: [c.asset(b.imageAssetId)],
      status: b.active ? { label: c.t("lms.bundleShownShort"), tone: "good" } : { label: c.t("common.hidden"), tone: "neutral" },
      sections: [
        { title: c.t("common.description"), text: b.description },
        {
          title: c.t("courses.details"),
          facts: [
            fact(c.t("lms.bundlePriceStat"), money(b.priceCents)),
            b.active && courses.length < BUNDLE_MIN_COURSES && fact(c.t("lms.bundleInApp"), c.t("lms.bundleNotShown")),
            fact(c.t("phoneLearn.madeOn"), zoneDay(c, b.createdAt, await zoneOf(c))),
          ],
        },
        {
          title: c.t("lms.bundleCourses"),
          lines: [...courses.map((x) => ({ title: x.title, amount: coursePrice(c, x), image: c.asset(x.imageAssetId) })), ...hidden.map((x) => ({ title: x.title, detail: c.t("common.hidden"), amount: coursePrice(c, x), image: c.asset(x.imageAssetId) }))],
        },
      ],
    };
  },
  form: async (c, id) => {
    const setup = setupOf(c);
    const b = id === null ? null : bundleOf(c, id);
    if (id !== null && !b) return null;
    const choices = bundleChoices(setup, c.t("common.free"), c.lang);
    return {
      values: { title: b?.title ?? "", description: b?.description ?? "", price: b ? centsToDecimal(b.priceCents) : "", active: !b || b.active ? "on" : "", ...ticked("courseIds", b?.courseIds) },
      pictures: { image: pictures(c, b?.imageAssetId ? [b.imageAssetId] : []) },
      fields: [
        ...section(c.t("lms.formBundle"), [
          field.text("title", c.t("common.title"), { required: true, max: 120 }),
          field.long("description", c.t("common.description"), { max: 5000 }),
          field.pictures("image", c.t("lms.bundlePicture"), 1, { hint: c.t("courses.imageHint") }),
        ]),
        ...section(c.t("lms.bundleCourses"), [
          field.checks("courseIds", c.t("lms.bundleCourses"), boxes("courseIds", choices.map((x) => ({ id: x.id, label: joined(c, [x.title, x.price, x.hidden && c.t("common.hidden")]) }))), {
            required: true,
            hint: c.t(choices.length < BUNDLE_MIN_COURSES ? "lms.noBundleCourses" : "lms.bundleCoursesHint"),
          }),
        ]),
        ...section(c.t("lms.formBundlePrice"), [field.money("price", c.t("lms.bundlePriceStat"), { required: true, unit: setup.currency, hint: c.t("lms.bundlePriceHint") }), field.switch("active", c.t("lms.bundleShow"))]),
      ],
    };
  },
  save: {
    action: saves(saveBundleAction),
    data: (c, sent, id, data) => {
      onePicture(sent, data, bundleOf(c, id)?.imageAssetId, "image", "removeImage");
      sendBoxes(sent, data, "courseIds");
    },
  },
  remove: { action: deleteBundleAction },
};

// 113.7 Learning paths

export const learningPaths: Collection = {
  id: "learning-paths",
  icon: "route",
  group: "content",
  permission: "catalog",
  has: hasCourses,
  label: (c) => c.t("learning.paths"),
  addLabel: (c) => c.t("learning.addPath"),
  empty: (c) => c.t(setupOf(c).courses.length < 2 ? "learning.pathsNeedCourses" : "learning.noPaths"),
  filters: (c) => [
    { value: "shown", label: c.t("learning.pathShownChip") },
    { value: "hidden", label: c.t("common.hidden") },
  ],
  list: async (c) => {
    const setup = setupOf(c);
    const titles = new Map(setup.courses.map((x) => [x.id, x.title]));
    return (setup.paths ?? []).map((p) => ({
      id: String(p.id),
      title: p.title,
      subtitle: p.courseIds.flatMap((id) => titles.get(id) ?? []).join(c.lang === "ar" ? " ← " : " → "),
      status: p.active ? { label: c.t("learning.pathShownChip"), tone: "good" as const } : { label: c.t("common.hidden"), tone: "neutral" as const },
      meta: [p.inOrder && c.t("learning.inOrderBadge")],
      filters: [p.active ? "shown" : "hidden"],
      words: [p.description],
    }));
  },
  detail: async (c, id) => {
    const setup = setupOf(c);
    const p = setup.paths?.find((x) => String(x.id) === id);
    if (!p) return null;
    return {
      title: p.title,
      status: p.active ? { label: c.t("learning.pathShownChip"), tone: "good" } : { label: c.t("common.hidden"), tone: "neutral" },
      sections: [
        { title: c.t("common.description"), text: p.description },
        { title: c.t("courses.details"), facts: [fact(c.t("learning.inOrder"), c.t(p.inOrder ? "common.yes" : "common.no"))] },
        {
          title: c.t("learning.pathCourses"),
          lines: p.courseIds.flatMap((courseId) => setup.courses.find((x) => x.id === courseId) ?? []).map((x, i) => ({ title: `${i + 1}. ${x.title}`, amount: coursePrice(c, x), image: c.asset(x.imageAssetId) })),
        },
      ],
    };
  },
  form: async (c, id) => {
    const setup = setupOf(c);
    const p = id === null ? null : setup.paths?.find((x) => String(x.id) === id);
    if (id !== null && !p) return null;
    const there = new Set(setup.courses.map((x) => x.id));
    return {
      values: { title: p?.title ?? "", description: p?.description ?? "", inOrder: !p || p.inOrder ? "on" : "", active: !p || p.active ? "on" : "" },
      rows: { courseIds: (p?.courseIds ?? []).filter((x) => there.has(x)).map((x, i) => ({ course: String(x), place: String(i + 1) })) },
      fields: [
        field.text("title", c.t("learning.pathTitle"), { required: true, max: PATH_LIMITS.title }),
        field.long("description", c.t("common.description"), { max: PATH_LIMITS.description }),
        field.rows(
          "courseIds",
          c.t("learning.pathCourses"),
          [field.select("course", c.t("phoneLearn.course"), setup.courses.map((x) => ({ value: String(x.id), label: x.title })), { required: true }), field.whole("place", c.t("phoneLearn.place"), { hint: c.t("phoneLearn.placeHint") })],
          PATH_LIMITS.courses,
        ),
        field.switch("inOrder", c.t("learning.inOrder"), { hint: c.t("learning.inOrderHint") }),
        field.switch("active", c.t("learning.pathShown")),
      ],
    };
  },
  save: {
    action: saves(savePathAction),
    data: (_c, sent, _id, data) => {
      for (const row of sent.rows.courseIds ?? []) {
        if (!row.course || data.getAll("courseIds").includes(row.course)) continue;
        data.append("courseIds", row.course);
        data.set(`place-${row.course}`, row.place ?? "");
      }
    },
  },
  remove: { action: deletePathAction, data: (_c, id, data) => data.set("pathId", id) },
};

// 112.5 Coupons for the paid courses and bundles: the shop's own, with the academy's currency

const couponOf = async (c: Content, id: string | null) => (idOf(id) ? ((await c.store.listCatalogCoupons(c.app.id)).find((x) => x.id === idOf(id)) ?? null) : null);
const off = (c: Content, x: CatalogCoupon) => (x.kind === "percent" ? c.t("shop.couponPercentOff", { value: x.value }) : c.t("shop.couponAmountOff", { amount: price(c, x.value, setupOf(c).currency)! }));
const uses = (c: Content, x: CatalogCoupon) => (x.maxUses !== null ? c.t("shop.couponUsesOf", { used: x.usedCount, max: x.maxUses }) : c.t("shop.couponUses", { used: x.usedCount }));
const couponStatus = (c: Content, x: CatalogCoupon) => (x.active ? { label: c.t("common.active"), tone: "good" as const } : { label: c.t("shop.couponOff"), tone: "neutral" as const });
const inputDay = (d: Date | null | undefined) => (d ? d.toISOString().slice(0, 10) : "");

export const courseCoupons: Collection = {
  id: "course-coupons",
  icon: "sell",
  group: "content",
  permission: "catalog",
  has: hasCourses,
  label: (c) => c.t("shop.coupons"),
  addLabel: (c) => c.t("shop.addCoupon"),
  empty: (c) => c.t("shop.couponsNone"),
  list: async (c) =>
    (await c.store.listCatalogCoupons(c.app.id)).map((x) => ({
      id: String(x.id),
      title: x.code,
      subtitle: off(c, x),
      status: couponStatus(c, x),
      meta: [
        x.minOrderCents !== null && c.t("shop.couponFrom", { amount: price(c, x.minOrderCents, setupOf(c).currency)! }),
        x.startsAt && c.t("shop.couponFromDate", { date: day(c, x.startsAt)! }),
        x.endsAt && c.t("shop.couponUntil", { date: day(c, x.endsAt)! }),
        uses(c, x),
        x.active && x.public && c.t("shop.couponShown"),
      ],
    })),
  detail: async (c, id) => {
    const x = await couponOf(c, id);
    if (!x) return null;
    return {
      title: x.code,
      subtitle: off(c, x),
      status: couponStatus(c, x),
      sections: [
        {
          title: c.t("courses.details"),
          facts: [
            fact(c.t("shop.couponCode"), x.code, "code"),
            fact(c.t("shop.couponKind"), off(c, x)),
            fact(c.t("phoneLearn.minOrder"), price(c, x.minOrderCents, setupOf(c).currency)),
            fact(c.t("shop.couponStartsOn"), day(c, x.startsAt)),
            fact(c.t("shop.couponEndsOn"), day(c, x.endsAt)),
            fact(c.t("shop.couponMaxUses"), uses(c, x)),
            fact(c.t("shop.couponShowInApp"), c.t(x.public ? "common.yes" : "common.no")),
            fact(c.t("phoneLearn.madeOn"), day(c, x.createdAt)),
          ],
        },
      ],
      actions: [x.active ? { id: "off", label: c.t("shop.couponTurnOff") } : { id: "on", label: c.t("shop.couponTurnOn") }],
    };
  },
  form: async (c, id) => {
    const x = id === null ? null : await couponOf(c, id);
    if (id !== null && !x) return null;
    const { currency } = setupOf(c);
    return {
      values: {
        code: x?.code ?? "",
        kind: x?.kind ?? "percent",
        value: x ? (x.kind === "percent" ? String(x.value) : centsToDecimal(x.value)) : "",
        minOrder: x && x.minOrderCents !== null ? centsToDecimal(x.minOrderCents) : "",
        maxUses: x && x.maxUses !== null ? String(x.maxUses) : "",
        startsOn: inputDay(x?.startsAt),
        endsOn: inputDay(x?.endsAt),
        public: x?.public ? "on" : "",
      },
      fields: [
        field.text("code", c.t("shop.couponCode"), { required: true, max: 50, hint: c.t("lms.couponsIntro") }),
        field.select("kind", c.t("shop.couponKind"), [
          { value: "percent", label: c.t("shop.couponPercent") },
          { value: "amount", label: c.t("shop.couponAmount", { currency }) },
        ]),
        field.decimal("value", c.t("shop.couponValue"), { required: true }),
        field.money("minOrder", c.t("phoneLearn.minOrder"), { unit: currency, hint: c.t("shop.optional") }),
        field.whole("maxUses", c.t("shop.couponMaxUses"), { hint: c.t("shop.couponMaxUsesHint") }),
        field.date("startsOn", c.t("shop.couponStartsOn"), { hint: c.t("shop.couponStartsHint") }),
        field.date("endsOn", c.t("shop.couponEndsOn"), { hint: c.t("shop.optional") }),
        field.switch("public", c.t("shop.couponShowInApp"), { hint: c.t("shop.couponShowInAppHint") }),
      ],
    };
  },
  save: { action: (data) => (data.get("id") ? updateCouponAction({}, data) : addCouponAction({}, data)) },
  remove: { action: deleteCouponAction },
  acts: { on: { action: setCouponActiveAction, data: (_c, _id, _v, data) => data.set("active", "on") }, off: { action: setCouponActiveAction } },
};

// Settings: a page each, as each has its own action

export const courseCurrency: Collection = {
  id: "course-currency",
  icon: "payments",
  group: "settings",
  permission: "catalog",
  has: hasCourses,
  single: true,
  label: (c) => c.t("phoneLearn.currency"),
  form: async (c) => ({ values: { currency: setupOf(c).currency }, fields: [field.select("currency", c.t("courses.currency"), CATALOG_CURRENCIES.map((v) => ({ value: v, label: v })))] }),
  save: { action: saves(saveCourseCurrencyAction) },
};

export const coursePoints: Collection = {
  id: "course-points",
  icon: "trophy",
  group: "settings",
  permission: "catalog",
  has: hasCourses,
  single: true,
  label: (c) => c.t("learning.gamification"),
  form: async (c) => ({
    values: { gamification: setupOf(c).gamification === true ? "on" : "" },
    fields: [
      field.switch("gamification", c.t("learning.gamificationOn"), {
        hint: `${c.t("learning.gamificationIntro", { lesson: POINTS.lesson, quiz: POINTS.quiz, assignment: POINTS.assignment, day: POINTS.streakDay })}\n${BADGES.map((b) => c.t(`learning.badge_${b.id}`)).join(" · ")}`,
      }),
    ],
  }),
  save: { action: saves(saveGamificationAction) },
};

const NOT_IN_PLAN = "Offline mode isn't in this app's plan.";


/** 45 Lessons saved for offline: an academy's here, or on a WordPress site. */
export const courseDownloads: Collection = {
  id: "course-downloads",
  icon: "download",
  group: "settings",
  permission: "settings",
  has: offersDownloads,
  single: true,
  label: (c) => c.t("courses.offline"),
  form: async (c) => {
    const wordpress = c.app.connector?.kind !== "courses";
    const included = await downloadsIncluded(c);
    return {
      values: { downloads: downloadsFormValue(c.app) },
      fields: [
        field.select(
          "downloads",
          c.t("courses.offline"),
          [
            { value: "on", label: c.t("common.on") },
            { value: "off", label: c.t("common.off") },
            ...(wordpress ? [{ value: "plugin", label: c.t("courses.offlinePlugin") }] : []),
          ],
          { hint: c.t(included ? "courses.offlineText" : "courses.offlineUpgrade") },
        ),
      ],
    };
  },
  save: {
    action: saves(saveOfflineDownloadsAction),
    data: async (c) => {
      // The dashboard's form is closed then.
      if (!(await downloadsIncluded(c))) throw new OwnerError(409, "refused", NOT_IN_PLAN);
    },
  },
};

const downloadsIncluded = async (c: Content) => hasFeature(await appPlan(c.store, c.owner.licenses.find((l) => l.appId === c.app.id) ?? null, c.now), "offline_downloads");
