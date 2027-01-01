import { answerApplicationAction, deleteTeacherAction, saveApplicationsAction, saveTeacherAction, setTeacherStatusAction } from "@/app/actions/teachers";
import { utcToLocal } from "../../../bookings/time";
import { formatCents } from "../../../catalog/money";
import type { Teacher } from "../../../data/types";
import { hostedSignInMethods } from "../../../hosted/sign-in-methods";
import { dayRange, EARNINGS_PERIODS, paidOrders, periodDays, statements, type EarningsPeriod, type TeacherStatement } from "../../../teachers/earnings";
import { teacherFormValues } from "../../../teachers/forms";
import { BIO_MAX_LENGTH, coursesOf, courseStage, isTeachersApp, sharePercent, teacherRating } from "../../../teachers/service";
import { LANG_INFO } from "@/i18n/config";
import { count, day, fact, field, idOf, joined, person, pictures, price, saves, section } from "../build";
import type { Collection, Content, Detail, Line } from "../types";
import { onePicture, sampleMark, setupOf, usersOf, zoneDay, zoneOf } from "./learn-kit";
import { samplesIn, samplesOut } from "./papers";

/** 315 An academy with many teachers (105.3): its teachers, who applied to teach, and what each is owed. */

const emailOnly = (c: Content) => {
  const methods = hostedSignInMethods(c.app);
  return methods.length === 1 && methods[0] === "email";
};

const teacherOf = async (c: Content, id: string | null) => (idOf(id) ? c.store.getTeacher(c.app.id, idOf(id)!) : null);
const works = (t: Teacher) => t.status === "active" || t.status === "suspended";
const statusOf = (c: Content, t: Teacher) => (t.status === "active" ? { label: c.t("teachers.active"), tone: "good" as const } : { label: c.t("teachers.suspended"), tone: "warn" as const });
const stars = (n: number) => "★".repeat(n) + "☆".repeat(5 - n);

export const teachers: Collection = {
  id: "teachers",
  icon: "people",
  group: "content",
  permission: "catalog",
  has: isTeachersApp,
  label: (c) => c.t("teachers.title"),
  addLabel: (c) => c.t("teachers.add"),
  empty: (c) => c.t("teachers.noneYet"),
  head: (c) => samplesIn(c, "teachers"),
  filters: (c) => [
    { value: "active", label: c.t("teachers.active") },
    { value: "suspended", label: c.t("teachers.suspended") },
  ],
  list: async (c) => {
    const [all, ratings] = await Promise.all([c.store.listTeachers(c.app.id), c.store.countTeacherRatings(c.app.id)]);
    return all.filter(works).map((t) => {
      const rated = teacherRating(ratings, t.id);
      return {
        id: String(t.id),
        title: t.name,
        subtitle: t.subjects.join(" · "),
        image: c.asset(t.photoAssetId),
        status: statusOf(c, t),
        meta: [
          t.phone ?? t.email,
          c.t("teachers.line", { share: String(sharePercent(t.shareBp)), courses: coursesOf(setupOf(c), t.id).length, rating: rated.rating === null ? c.t("teachers.noRating") : c.t("teachers.rating", { rating: String(rated.rating), count: rated.count }) }),
          t.featured && c.t("teachers.featuredBadge"),
          sampleMark(c, t),
        ],
        filters: [t.status],
        words: [t.phone, t.email, t.bio],
      };
    });
  },
  detail: async (c, id) => {
    const t = await teacherOf(c, id);
    if (!t || !works(t)) return null;
    const [ratings, reviews, zone] = await Promise.all([c.store.countTeacherRatings(c.app.id), c.store.listTeacherReviews({ appId: c.app.id, teacherId: t.id, offset: 0, limit: 200 }), zoneOf(c)]);
    const users = await usersOf(c, reviews.items.map((r) => r.userId));
    const rated = teacherRating(ratings, t.id);
    const setup = setupOf(c);
    return {
      title: t.name,
      subtitle: t.subjects.join(" · "),
      images: [c.asset(t.photoAssetId)],
      status: statusOf(c, t),
      sections: [
        { title: c.t("teachers.formWho"), facts: person(c, t, c.t("teachers.name")) },
        { title: c.t("teachers.bio"), text: t.bio },
        {
          title: c.t("teachers.formTeaching"),
          facts: [
            fact(c.t("teachers.subjects"), t.subjects.join(", ")),
            fact(c.t("teachers.share"), `${sharePercent(t.shareBp)}%`),
            fact(c.t("teachers.featured"), c.t(t.featured ? "common.yes" : "common.no")),
            fact(c.t("community.reviews"), rated.rating === null ? c.t("teachers.noRating") : c.t("teachers.rating", { rating: String(rated.rating), count: rated.count })),
            fact(c.t("phoneLearn.madeOn"), zoneDay(c, t.createdAt, zone)),
          ],
        },
        {
          title: c.t("teachers.courses"),
          lines: coursesOf(setup, t.id).map((x) => ({ title: x.title, detail: c.tk(`teachers.stage_${courseStage(x)}`), amount: x.priceCents ? price(c, x.priceCents, setup.currency) : c.t("common.free"), image: c.asset(x.imageAssetId) })),
        },
        {
          title: c.t("community.reviews"),
          lines: reviews.items.map((r): Line => ({ title: joined(c, [`${users.get(r.userId)?.name ?? c.t("community.student")} ${stars(r.rating)}`, zoneDay(c, r.createdAt, zone), r.hidden && c.t("community.hiddenBadge")]), detail: r.text })),
        },
      ],
      actions: [t.status === "active" ? { id: "suspend", label: c.t("teachers.suspend") } : { id: "allow", label: c.t("teachers.allow") }],
      deleteText: c.t("teachers.deleteConfirm"),
    };
  },
  form: async (c, id) => {
    const t = id === null ? null : await teacherOf(c, id);
    if (id !== null && (!t || !works(t))) return null;
    return {
      values: teacherFormValues(t),
      pictures: { photo: pictures(c, t?.photoAssetId ? [t.photoAssetId] : []) },
      fields: [
        ...section(c.t("teachers.formWho"), [
          field.text("name", c.t("teachers.name"), { required: true, max: 80 }),
          emailOnly(c) ? field.email("email", c.t("teachers.email"), { required: true, hint: c.t("teachers.emailHint") }) : field.phone("phone", c.t("teachers.phone"), { required: true, hint: c.t("teachers.phoneHint") }),
          field.long("bio", c.t("teachers.bio"), { max: BIO_MAX_LENGTH, hint: c.t("teachers.bioHint") }),
          field.pictures("photo", c.t("teachers.photo"), 1, { hint: c.t("teachers.photoHint") }),
        ]),
        ...section(c.t("teachers.formTeaching"), [
          field.text("subjects", c.t("teachers.subjects"), { max: 400, hint: c.t("teachers.subjectsHint") }),
          field.decimal("share", c.t("teachers.share"), { required: true, unit: "%", hint: c.t("teachers.shareHint") }),
          field.switch("featured", c.t("teachers.featured")),
        ]),
      ],
    };
  },
  save: {
    action: saves(saveTeacherAction),
    data: async (c, sent, id, data) => {
      const t = await teacherOf(c, id);
      onePicture(sent, data, t?.photoAssetId, "photo", "removePhoto");
      // The form has the one they sign in with; the other is kept.
      const other = emailOnly(c) ? "phone" : "email";
      if (t?.[other]) data.set(other, t[other]);
    },
  },
  remove: { action: deleteTeacherAction },
  acts: {
    ...samplesOut("teachers"),
    suspend: { action: setTeacherStatusAction, data: (_c, _id, _v, data) => data.set("active", "false") },
    allow: { action: setTeacherStatusAction, data: (_c, _id, _v, data) => data.set("active", "true") },
  },
};

/** People who applied to teach from the app. */
export const teacherApplications: Collection = {
  id: "teacher-applications",
  icon: "inbox",
  group: "requests",
  permission: "catalog",
  has: isTeachersApp,
  label: (c) => c.t("teachers.applications"),
  empty: (c) => c.t("teachers.noApplications"),
  list: async (c) =>
    (await c.store.listTeachers(c.app.id, { statuses: ["applied"] })).map((t) => ({
      id: String(t.id),
      title: t.name,
      subtitle: t.bio,
      image: c.asset(t.photoAssetId),
      meta: [t.phone ?? t.email, t.subjects.join(", "), c.t("teachers.applied", { date: day(c, t.createdAt)! })],
      waiting: true,
    })),
  detail: async (c, id) => {
    const t = await teacherOf(c, id);
    if (!t || t.status !== "applied") return null;
    return {
      title: t.name,
      subtitle: c.t("teachers.applied", { date: zoneDay(c, t.createdAt, await zoneOf(c))! }),
      images: [c.asset(t.photoAssetId)],
      sections: [
        { title: c.t("teachers.formWho"), facts: [...person(c, t, c.t("teachers.name")), fact(c.t("teachers.subjects"), t.subjects.join(", "))] },
        { title: c.t("teachers.bio"), text: t.bio },
      ],
      actions: [
        { id: "approve", label: c.t("teachers.approve"), tone: "primary", fields: [field.decimal("share", c.t("teachers.share"), { required: true, unit: "%", hint: c.t("teachers.shareHint") })] },
        { id: "decline", label: c.t("teachers.decline"), tone: "danger", fields: [field.long("note", c.t("teachers.declineNote"), { max: 500, hint: c.t("teachers.declineNotePlaceholder") })] },
      ],
    };
  },
  acts: {
    approve: { action: saves(answerApplicationAction), data: (_c, _id, _v, data) => data.set("decision", "approve") },
    decline: { action: saves(answerApplicationAction), data: (_c, _id, _v, data) => data.set("decision", "decline") },
  },
};

export const applicationsSetting: Collection = {
  id: "teacher-applications-on",
  icon: "settings",
  group: "settings",
  permission: "catalog",
  has: isTeachersApp,
  single: true,
  label: (c) => c.t("teachers.applications"),
  form: async (c) => ({ values: { on: setupOf(c).teachersApply === true ? "on" : "" }, fields: [field.switch("on", c.t("teachers.turnOn"), { hint: c.t("teachers.applicationsIntro") })] }),
  save: { action: saveApplicationsAction, data: (_c, sent, _id, data) => data.set("on", sent.values.on === "on" ? "true" : "false") },
};

// Statements: the dashboard's periods, and any of the last 24 months in place of its days from and to

const MONTH = /^\d{4}-\d{2}$/;
const isPeriod = (value: string): value is EarningsPeriod => (EARNINGS_PERIODS as readonly string[]).includes(value);

function monthsBack(c: Content, zone: string): { value: string; label: string }[] {
  const [y, m] = utcToLocal(c.now, zone).date.split("-").map(Number) as [number, number];
  return Array.from({ length: 24 }, (_, i) => {
    const at = new Date(Date.UTC(y, m - 3 - i, 1));
    return { value: at.toISOString().slice(0, 7), label: new Intl.DateTimeFormat(LANG_INFO[c.lang].intl, { month: "long", year: "numeric", timeZone: "UTC" }).format(at) };
  });
}

/** The first and last day of a period or a month. */
function daysOf(period: string, now: Date, zone: string): { from: string; to: string } {
  if (isPeriod(period)) return periodDays(period, now, zone);
  const [y, m] = period.split("-").map(Number) as [number, number];
  return { from: `${period}-01`, to: new Date(Date.UTC(y, m, 0)).toISOString().slice(0, 10) };
}

async function statementOf(c: Content, period: string) {
  const zone = await zoneOf(c);
  const days = daysOf(period, c.now, zone);
  const { start, end } = dayRange(days.from, days.to, zone);
  const all = (await c.store.listTeachers(c.app.id)).filter((t) => t.status !== "applied" && t.status !== "declined");
  const rows = statements(all, setupOf(c), await paidOrders(c.store, c.app, start, end));
  return { rows, teachers: new Map(all.map((t) => [t.id, t])), range: `${day(c, days.from)} – ${day(c, days.to)}` };
}

const exact = (c: Content, cents: number) => formatCents(cents, setupOf(c).currency, c.lang, { exact: true });

export const teacherStatements: Collection = {
  id: "teacher-statements",
  icon: "receipt",
  group: "content",
  permission: "catalog",
  has: isTeachersApp,
  label: (c) => c.t("teachers.statement"),
  empty: (c) => c.t("teachers.noSales"),
  filters: (c) => [...EARNINGS_PERIODS.map((p) => ({ value: p as string, label: c.t(`teachers.period_${p}`) })), ...monthsBack(c, "UTC")],
  pages: async (c, q) => {
    const period = q.filter ?? "month";
    const { rows, teachers: all, range } = await statementOf(c, period);
    const sold = rows.filter((r) => r.sales > 0);
    const total = {
      id: `${period}.total`,
      title: c.t("teachers.total"),
      subtitle: range,
      meta: [`${c.t("teachers.salesAmount")}: ${exact(c, sum(sold, "salesCents"))}`, `${c.t("teachers.owed")}: ${exact(c, sum(sold, "earnedCents"))}`, `${c.t("teachers.academy")}: ${exact(c, sum(sold, "academyCents"))}`],
    };
    const lines = sold.map((r) => ({
      id: `${period}.${r.teacherId}`,
      title: all.get(r.teacherId)!.name,
      subtitle: r.courses.map((x) => `${x.title} (${x.sales})`).join(" · "),
      image: c.asset(all.get(r.teacherId)!.photoAssetId),
      meta: [`${c.t("teachers.salesAmount")}: ${exact(c, r.salesCents)}`, `${c.t("teachers.owed")}: ${exact(c, r.earnedCents)}`],
    }));
    const shown = lines.length ? [total, ...lines] : [];
    return { total: shown.length, rows: shown.slice((q.page - 1) * q.perPage, q.page * q.perPage) };
  },
  detail: async (c, id): Promise<Detail | null> => {
    const [period = "", who = ""] = id.split(".");
    if (!isPeriod(period) && !(MONTH.test(period) && Number(period.slice(5)) >= 1 && Number(period.slice(5)) <= 12)) return null;
    const { rows, teachers: all, range } = await statementOf(c, period);
    if (who === "total") {
      const sold = rows.filter((r) => r.sales > 0);
      return {
        title: c.t("teachers.total"),
        subtitle: range,
        sections: [
          { title: c.t("teachers.statement"), facts: [fact(c.t("teachers.sales"), count(c, sum(sold, "sales"))), ...sums(c, { salesCents: sum(sold, "salesCents"), refundsCents: sum(sold, "refundsCents"), earnedCents: sum(sold, "earnedCents"), academyCents: sum(sold, "academyCents") })] },
          { title: c.t("teachers.title"), lines: sold.map((r) => ({ title: all.get(r.teacherId)!.name, detail: `${c.t("teachers.shareCol")}: ${sharePercent(r.shareBp)}%`, amount: exact(c, r.earnedCents) })) },
        ],
      };
    }
    const r = rows.find((x) => String(x.teacherId) === who);
    if (!r) return null;
    const t = all.get(r.teacherId)!;
    return {
      title: t.name,
      subtitle: range,
      images: [c.asset(t.photoAssetId)],
      sections: [
        { title: c.t("teachers.statement"), facts: [fact(c.t("teachers.sales"), count(c, r.sales)), fact(c.t("teachers.shareCol"), `${sharePercent(r.shareBp)}%`), ...sums(c, r)] },
        {
          title: c.t("teachers.courses"),
          lines: r.courses.map((x) => ({ title: x.title, detail: joined(c, [`${c.t("teachers.sales")}: ${count(c, x.sales)}`, x.refundsCents > 0 && `${c.t("teachers.refunds")}: ${exact(c, x.refundsCents)}`]), amount: exact(c, x.salesCents) })),
        },
        { title: c.t("teachers.formWho"), facts: person(c, t, c.t("teachers.name")) },
      ],
    };
  },
};

const sum = (rows: readonly TeacherStatement[], key: "sales" | "salesCents" | "refundsCents" | "earnedCents" | "academyCents") => rows.reduce((n, r) => n + r[key], 0);
const sums = (c: Content, r: Pick<TeacherStatement, "salesCents" | "refundsCents" | "earnedCents" | "academyCents">) => [
  fact(c.t("teachers.salesAmount"), exact(c, r.salesCents)),
  fact(c.t("teachers.refunds"), exact(c, r.refundsCents)),
  fact(c.t("teachers.owed"), exact(c, r.earnedCents)),
  fact(c.t("teachers.academy"), exact(c, r.academyCents)),
];
