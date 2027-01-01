import { addBookingCategoryAction, changeIntakeFieldAction, deleteBookingCategoryAction, deleteBookingServiceAction, deleteBookingStaffAction, saveBookingRulesAction, saveBookingServiceAction, saveBookingStaffAction, saveIntakeFieldAction } from "@/app/actions/bookings";
import { INTAKE_TYPE_LABELS, INTAKE_TYPES } from "../../../bookings/intake";
import { bookingSetup } from "../../../bookings/setup";
import { centsToDecimal } from "../../../catalog/money";
import type { App, BookingService, BookingStaff } from "../../../data/types";
import { count, day, fact, field, idOf, joined, price, saves, section } from "../build";
import type { Collection, Content, Status } from "../types";
import { currencies, kind, kindOf, onlyIf, plain, sampleBadge, sampleFact, setupOf, webLink, weekday, zones } from "./book-shared";
import { samplesIn, samplesOut } from "./papers";

/** 315 Bookings without a website: services, the team, categories, the questions asked and the booking rules, as Dashboard › Services has them. */

export const hasBookings = (app: App) => app.connector?.kind === "bookings";
const DAYS = [0, 1, 2, 3, 4, 5, 6];

const money = (c: Content, cents: number) => (cents ? price(c, cents, setupOf(c).rules.currency)! : c.t("common.free"));
const minutes = (c: Content, n: number) => c.t("bookings.minutesN", { count: n });

/** Shown unless customers can book it. */
function serviceStatus(c: Content, s: BookingService): Status | null {
  if (s.active) return null;
  return setupOf(c).classTemplates.some((x) => x.serviceId === s.id) ? { label: c.t("bookings.timetableOnly"), tone: "info" } : { label: c.t("common.hidden"), tone: "neutral" };
}

export const services: Collection = {
  id: "services",
  icon: "calendar",
  group: "content",
  permission: "bookings",
  has: hasBookings,
  label: (c) => c.t("phoneBook.services", kind(c)),
  addLabel: (c) => c.t("phoneBook.addService", kind(c)),
  empty: (c) => c.t("phoneBook.noServices", kind(c)),
  head: (c) => samplesIn(c, "services"),
  filters: (c) => [...setupOf(c).categories.map((x) => ({ value: String(x.id), label: x.name })), { value: "hidden", label: c.t("common.hidden") }],
  list: async (c) => {
    const setup = setupOf(c);
    const category = new Map(setup.categories.map((x) => [x.id, x.name]));
    return setup.services.map((s) => ({
      id: String(s.id),
      title: s.name,
      subtitle: joined(c, [minutes(c, s.durationMinutes), money(c, s.priceCents)]),
      image: c.asset(s.imageAssetId),
      status: serviceStatus(c, s),
      meta: [s.categoryId !== null && category.get(s.categoryId), sampleBadge(c, s)],
      filters: [...(s.categoryId !== null ? [String(s.categoryId)] : []), ...(s.active ? [] : ["hidden"])],
      words: [s.description],
    }));
  },
  detail: async (c, id) => {
    const setup = setupOf(c);
    const s = setup.services.find((x) => x.id === idOf(id));
    if (!s) return null;
    const coach = new Map(setup.staff.map((x) => [x.id, x.name]));
    return {
      title: s.name,
      subtitle: joined(c, [minutes(c, s.durationMinutes), money(c, s.priceCents)]),
      images: [c.asset(s.imageAssetId)],
      status: serviceStatus(c, s) ?? { label: c.t("bookings.bookable"), tone: "good" },
      link: s.active ? webLink(c, "service", s.id) : null,
      sections: [
        {
          title: null,
          facts: [
            fact(c.t("events.category"), setup.categories.find((x) => x.id === s.categoryId)?.name ?? c.t("bookings.noCategory")),
            fact(plain(c.t("bookings.duration")), count(c, s.durationMinutes)),
            fact(c.t("common.price"), money(c, s.priceCents)),
            fact(c.t("bookings.colour"), s.color, "code"),
            fact(c.t("bookings.bookable"), c.t(s.active ? "common.yes" : "common.no")),
            sampleFact(c, s),
          ],
        },
        { title: c.t("common.description"), text: s.description },
        { title: c.t("bookings.team", kind(c)), lines: setup.staff.filter((x) => x.serviceIds.includes(s.id)).map((x) => ({ title: x.name, detail: x.title, image: c.asset(x.imageAssetId) })) },
        {
          title: c.t("bookings.weekly"),
          lines: setup.classTemplates
            .filter((x) => x.serviceId === s.id)
            .map((x) => ({ title: `${weekday(c, x.weekday)} ${x.time}`, detail: c.t("bookings.classLine", { coach: coach.get(x.staffId) ?? c.t("bookings.noCoach"), minutes: x.durationMinutes, spots: x.capacity }), amount: x.active ? null : c.t("bookings.paused") })),
        },
      ],
      deleteText: c.t("phoneBook.deleteServiceText", { name: s.name }),
    };
  },
  form: async (c, id) => {
    const setup = setupOf(c);
    const s = id === null ? null : (setup.services.find((x) => x.id === idOf(id)) ?? undefined);
    if (s === undefined) return null;
    return {
      values: {
        name: s?.name ?? "",
        duration: s ? String(s.durationMinutes) : "30",
        price: s?.priceCents ? centsToDecimal(s.priceCents) : "",
        categoryId: s?.categoryId ? String(s.categoryId) : "",
        description: s?.description ?? "",
        color: s?.color ?? "",
        active: !s || s.active ? "on" : "",
      },
      fields: [
        field.text("name", c.t("bookings.serviceName"), { required: true, max: 80 }),
        field.select("categoryId", c.t("events.category"), [{ value: "", label: c.t("bookings.noCategory") }, ...setup.categories.map((x) => ({ value: String(x.id), label: x.name }))]),
        field.whole("duration", c.t("bookings.duration"), { required: true }),
        field.money("price", c.t("common.price"), { unit: setup.rules.currency, hint: c.t("bookings.priceHint") }),
        field.long("description", c.t("common.description"), { max: 2000 }),
        field.colour("color", c.t("bookings.colour")),
        field.switch("active", c.t("bookings.bookable")),
      ],
    };
  },
  save: { action: saves(saveBookingServiceAction) },
  remove: { action: deleteBookingServiceAction },
  acts: samplesOut("services"),
};

const hoursOf = (s: BookingStaff, d: number) => (s.hours[d] ?? []).map((h) => `${h.start}–${h.end}`).join(", ");

export const staff: Collection = {
  id: "team",
  icon: "groups",
  group: "content",
  permission: "bookings",
  has: hasBookings,
  label: (c) => c.t("bookings.team", kind(c)),
  addLabel: (c) => c.t("bookings.addMember", kind(c)),
  empty: (c) => c.t("phoneBook.noTeam", kind(c)),
  head: (c) => samplesIn(c, "staff"),
  filters: (c) => [{ value: "hidden", label: c.t("bookings.notBookable") }],
  list: async (c) =>
    setupOf(c).staff.map((s) => ({
      id: String(s.id),
      title: s.name,
      subtitle: joined(c, [s.title, ...(s.specialties ?? [])]),
      image: c.asset(s.imageAssetId),
      status: s.active ? null : { label: c.t("bookings.notBookable"), tone: "neutral" as const },
      meta: [DAYS.filter((d) => hoursOf(s, d)).map((d) => `${weekday(c, d, "short")} ${hoursOf(s, d)}`).join(" · ") || c.t("bookings.noHours"), sampleBadge(c, s)],
      filters: s.active ? [] : ["hidden"],
      words: s.languages ?? [],
    })),
  detail: async (c, id) => {
    const setup = setupOf(c);
    const s = setup.staff.find((x) => x.id === idOf(id));
    if (!s) return null;
    const names = new Map(setup.services.map((x) => [x.id, x.name]));
    return {
      title: s.name,
      subtitle: s.title,
      images: [c.asset(s.imageAssetId)],
      status: s.active ? { label: c.t("bookings.bookableThem"), tone: "good" } : { label: c.t("bookings.notBookable"), tone: "neutral" },
      sections: [
        {
          title: null,
          facts: [
            fact(c.t("bookings.role"), s.title),
            fact(c.t("bookings.specialties"), s.specialties?.length ? joined(c, s.specialties) : null),
            fact(c.t("bookings.languages"), s.languages?.length ? joined(c, s.languages) : null),
            sampleFact(c, s),
          ],
        },
        { title: c.t("bookings.about"), text: s.bio },
        {
          title: c.t("bookings.providesServices"),
          lines: setup.services.filter((x) => s.serviceIds.includes(x.id)).map((x) => ({ title: x.name, detail: minutes(c, x.durationMinutes), amount: money(c, x.priceCents), image: c.asset(x.imageAssetId) })),
        },
        { title: c.t("bookings.workingHours"), facts: DAYS.map((d) => fact(weekday(c, d), hoursOf(s, d) || "—")) },
        { title: c.t("bookings.daysOff"), lines: s.daysOff.map((d) => ({ title: day(c, `${d}T12:00:00Z`)! })) },
        {
          title: c.t("bookings.weekly"),
          lines: setup.classTemplates
            .filter((x) => x.staffId === s.id)
            .map((x) => ({ title: `${weekday(c, x.weekday)} ${x.time}`, detail: joined(c, [names.get(x.serviceId) ?? c.t("bookings.removedClass"), minutes(c, x.durationMinutes)]), amount: x.active ? null : c.t("bookings.paused") })),
        },
      ],
      deleteText: c.t("phoneBook.removeMemberText", { name: s.name }),
    };
  },
  form: async (c, id) => {
    const setup = setupOf(c);
    const s = id === null ? null : (setup.staff.find((x) => x.id === idOf(id)) ?? undefined);
    if (s === undefined) return null;
    const values: Record<string, string> = {
      name: s?.name ?? "",
      title: s?.title ?? "",
      specialties: (s?.specialties ?? []).join(", "),
      languages: (s?.languages ?? []).join(", "),
      bio: s?.bio ?? "",
      active: !s || s.active ? "on" : "",
    };
    for (const x of setup.services) values[`service_${x.id}`] = s?.serviceIds.includes(x.id) ? "on" : "";
    for (const d of DAYS) {
      const range = s?.hours[d]?.[0];
      values[`open${d}`] = (s ? Boolean(range) : d >= 1 && d <= 5) ? "on" : "";
      values[`start${d}`] = range?.start ?? "09:00";
      values[`end${d}`] = range?.end ?? "17:00";
    }
    return {
      values,
      rows: { daysOff: (s?.daysOff ?? []).map((date) => ({ date })) },
      fields: [
        field.text("name", c.t("common.name"), { required: true, max: 80 }),
        field.text("title", c.t("bookings.role"), { max: 80 }),
        field.text("specialties", c.t("bookings.specialties"), { hint: c.t("bookings.commasHint") }),
        field.text("languages", c.t("bookings.languages"), { hint: c.t("bookings.commasHint") }),
        field.long("bio", c.t("bookings.about"), { max: 2000, hint: c.t("bookings.aboutHint") }),
        field.switch("active", c.t("bookings.bookableThem")),
        ...section(c.t("bookings.providesServices"), [
          field.checks("services", c.t("bookings.providesServices"), setup.services.map((x) => ({ value: `service_${x.id}`, label: x.name })), { required: true, ...(setup.services.length ? {} : { hint: c.t("bookings.serviceFirst") }) }),
        ]),
        ...section(c.t("bookings.workingHours"), [
          field.checks("hours", c.t("bookings.workingHours"), DAYS.map((d) => ({ value: `open${d}`, label: weekday(c, d) })), { required: true }),
          ...DAYS.flatMap((d) => [field.time(`start${d}`, c.t("bookings.dayFrom", { day: weekday(c, d) }), { when: onlyIf(`open${d}`, "on") }), field.time(`end${d}`, c.t("bookings.dayUntil", { day: weekday(c, d) }), { when: onlyIf(`open${d}`, "on") })]),
        ]),
        ...section(c.t("bookings.daysOff"), [field.rows("daysOff", c.t("bookings.daysOff"), [field.date("date", c.t("common.date"), { required: true })], 366)]),
      ],
    };
  },
  save: {
    action: saves(saveBookingStaffAction),
    data: (c, sent, _id, data) => {
      for (const s of setupOf(c).services) if (sent.values[`service_${s.id}`] === "on") data.append("serviceIds", String(s.id));
      data.set("daysOff", (sent.rows.daysOff ?? []).map((r) => r.date ?? "").join("\n"));
    },
  },
  remove: { action: deleteBookingStaffAction },
  acts: samplesOut("staff"),
};

/** Added and deleted, not renamed, as in the dashboard. */
export const categories: Collection = {
  id: "service-categories",
  icon: "category",
  group: "content",
  permission: "bookings",
  has: hasBookings,
  label: (c) => c.t("shop.categories"),
  addLabel: (c) => c.t("phoneBook.addCategory"),
  empty: (c) => c.t("phoneBook.noCategories"),
  list: async (c) => {
    const setup = setupOf(c);
    return setup.categories.map((x) => ({ id: String(x.id), title: x.name, subtitle: joined(c, setup.services.filter((s) => s.categoryId === x.id).map((s) => s.name)) }));
  },
  detail: async (c, id) => {
    const setup = setupOf(c);
    const found = setup.categories.find((x) => x.id === idOf(id));
    if (!found) return null;
    return {
      title: found.name,
      sections: [
        {
          title: c.t("phoneBook.services", kind(c)),
          lines: setup.services.filter((s) => s.categoryId === found.id).map((s) => ({ title: s.name, detail: minutes(c, s.durationMinutes), amount: money(c, s.priceCents), image: c.asset(s.imageAssetId) })),
        },
      ],
      canEdit: false,
      deleteText: c.t("phoneBook.deleteCategoryText", { name: found.name }),
    };
  },
  form: async (c, id) => (id === null ? { values: { name: "" }, fields: [field.text("name", c.t("shop.newCategory"), { required: true, max: 60, hint: c.t("bookings.categoriesText") })] } : null),
  save: { action: saves(addBookingCategoryAction) },
  remove: { action: deleteBookingCategoryAction },
};

export const intake: Collection = {
  id: "booking-questions",
  icon: "help",
  group: "content",
  permission: "bookings",
  has: hasBookings,
  label: (c) => c.t("bookings.intake", kind(c)),
  addLabel: (c) => c.t("bookings.addQuestion"),
  empty: (c) => c.t("phoneBook.noQuestions"),
  list: async (c) => setupOf(c).intakeFields.map((f) => ({ id: f.id, title: f.label, subtitle: c.k(INTAKE_TYPE_LABELS[f.type]), meta: [f.required && c.t("bookings.mustAnswer"), f.options.length > 0 && f.options.join(" · ")] })),
  detail: async (c, id) => {
    const f = setupOf(c).intakeFields.find((x) => x.id === id);
    if (!f) return null;
    return {
      title: f.label,
      subtitle: c.k(INTAKE_TYPE_LABELS[f.type]),
      sections: [
        { title: null, facts: [fact(c.t("bookings.answer"), c.k(INTAKE_TYPE_LABELS[f.type])), fact(c.t("bookings.mustAnswer"), c.t(f.required ? "common.yes" : "common.no"))] },
        { title: c.t("bookings.options"), lines: f.options.map((title) => ({ title })) },
      ],
      deleteText: c.t("phoneBook.deleteNamed", { name: f.label }),
    };
  },
  form: async (c, id) => {
    const fields = setupOf(c).intakeFields;
    const f = id === null ? null : (fields.find((x) => x.id === id) ?? undefined);
    if (f === undefined) return null;
    return {
      values: { label: f?.label ?? "", type: f?.type ?? "text", options: (f?.options ?? []).join("\n"), required: f?.required ? "on" : "" },
      fields: [
        field.text("label", c.t("bookings.question"), { required: true, max: 120 }),
        field.select("type", c.t("bookings.answer"), INTAKE_TYPES.map((value) => ({ value, label: c.k(INTAKE_TYPE_LABELS[value]) }))),
        field.long("options", c.t("bookings.options"), { hint: c.t("bookings.optionsHint"), when: onlyIf("type", "choice") }),
        field.switch("required", c.t("bookings.mustAnswer")),
      ],
    };
  },
  save: { action: saves(saveIntakeFieldAction) },
  remove: { action: changeIntakeFieldAction },
  move: {
    action: changeIntakeFieldAction,
    // The action only moves one up: down is the next one up.
    data: (c, id, step, data) => {
      const fields = setupOf(c).intakeFields;
      const at = fields.findIndex((f) => f.id === id);
      data.set("move", "up");
      data.set("id", (step === "up" ? fields[at] : at >= 0 ? fields[at + 1] : undefined)?.id ?? "");
    },
  },
};

export const rules: Collection = {
  id: "booking-rules",
  icon: "tune",
  group: "settings",
  permission: "bookings",
  has: hasBookings,
  single: true,
  label: (c) => c.t("bookings.rules"),
  form: async (c) => {
    const r = setupOf(c).rules;
    return {
      values: {
        timezone: r.timezone,
        currency: r.currency,
        slotStep: String(r.slotStepMinutes),
        minHoursAhead: String(Math.round(r.minMinutesAhead / 60)),
        maxDaysAhead: String(r.maxDaysAhead),
        cancelHours: r.cancelBeforeMinutes === null ? "" : String(Math.round(r.cancelBeforeMinutes / 60)),
        autoApprove: r.autoApprove ? "on" : "",
        notes: r.notes ? "on" : "",
      },
      fields: [
        field.select("timezone", c.t("shop.timeZone"), zones(c, r.timezone), { required: true }),
        field.select("currency", c.t("shop.currency"), currencies(c), { required: true }),
        field.select("slotStep", c.t("bookings.slotEvery"), ["10", "15", "20", "30", "45", "60"].map((value) => ({ value, label: c.t("bookings.minutesN", { count: value }) }))),
        field.whole("minHoursAhead", c.t("bookings.minHours")),
        field.whole("maxDaysAhead", c.t("bookings.maxDays")),
        field.whole("cancelHours", c.t("bookings.cancelHours"), { hint: c.t("bookings.cancelHint") }),
        field.switch("autoApprove", c.t("bookings.autoApprove")),
        field.switch("notes", c.t("bookings.notes")),
      ],
    };
  },
  save: { action: saves(saveBookingRulesAction) },
};

export const isGym = (app: App) => hasBookings(app) && kindOf(app) === "fitness";
/** A gym's pages, as its menu in the dashboard; any other business's once it has a timetable or plans. */
export const hasClasses = (app: App) => {
  if (!hasBookings(app)) return false;
  const setup = bookingSetup(app);
  return isGym(app) || setup.classTemplates.length > 0 || setup.membershipPlans.length > 0;
};
