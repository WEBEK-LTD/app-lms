import { saveCheckinSettingsAction, saveSchoolMessagesAction, saveSchoolSettingsAction } from "@/app/actions/school";
import { saveBusSettingsAction } from "@/app/actions/school-bus";
import { saveBehaviourAlertsAction } from "@/app/actions/school-calendar";
import { saveLibrarySettingsAction } from "@/app/actions/school-library";
import { saveSalarySettingsAction } from "@/app/actions/school-salaries";
import { saveUniSettingsAction } from "@/app/actions/university";
import type { DashKey } from "@/i18n/dashboard";
import type { SchoolCheckinMethods } from "../../../data/types";
import { SCHOOL_BEHAVIOUR_ALERTS, SCHOOL_CHECKIN_METHODS } from "../../../data/types";
import { CATALOG_CURRENCIES } from "../../../catalog/money";
import { behaviourAlertsOf } from "../../../school/behaviour";
import { busSettingsOf } from "../../../school/bus";
import { checkinSettingsOf } from "../../../school/checkin";
import { checkinFormValues, schoolMessageFormValues, schoolSettingsFormValues } from "../../../school/forms";
import { librarySettingsOf } from "../../../school/library";
import { schoolMessagesOf } from "../../../school/messages";
import { salarySettingsOf } from "../../../school/salaries";
import { scaleText } from "../../../university/forms";
import { loadUniSettings } from "../../../university/settings";
import { field, saves, section } from "../build";
import type { Collection } from "../types";
import { dayBoxes, isSchool, SCHOOL_PAGE, settingsOf, withEmpty } from "./school-common";

/** 315 A school's settings, a page each as the dashboard has them: the school, messages, check-in, behaviour, the bus, the library, salaries and the university. */

const PAGE = { ...SCHOOL_PAGE, group: "settings", single: true } as const;
const on = (name: string) => ({ field: name, is: ["on"] });

const main: Collection = {
  ...PAGE,
  id: "school-settings",
  icon: "tune",
  label: (c) => c.t("school.settings"),
  form: async (c) => ({
    values: schoolSettingsFormValues(await settingsOf(c)),
    fields: [
      ...section(c.t("school.formPlace"), [field.text("timezone", c.t("school.timezone"), { required: true, hint: c.t("phoneSchool.timeZoneHint") }), field.select("currency", c.t("school.currency"), CATALOG_CURRENCIES.map((value) => ({ value, label: value })))]),
      ...section(c.t("school.term"), [field.text("termName", c.t("school.termName"), { max: 60, hint: c.t("school.termExample") }), field.date("termStarts", c.t("school.termStarts")), field.date("termEnds", c.t("school.termEnds"), { hint: c.t("school.termHint") })]),
      ...section(c.t("school.formFamilies"), [field.switch("absenceAlerts", c.t("school.absenceAlerts"), { hint: c.t("school.absenceAlertsHint") }), field.switch("feesByCard", c.t("school.feesByCard"), { hint: c.t("phoneSchool.feesByCardHint") })]),
    ],
  }),
  save: { action: saves(saveSchoolSettingsAction) },
};

const messages: Collection = {
  ...PAGE,
  id: "school-messages",
  icon: "forum",
  label: (c) => c.t("school.messages"),
  form: async (c) => {
    const [saved, settings, periods] = await Promise.all([c.store.getSchoolSettings(c.app.id), settingsOf(c), c.store.listSchoolPeriods(c.app.id)]);
    const hours = on("hoursOn");
    return {
      values: schoolMessageFormValues(schoolMessagesOf(settings), Boolean(saved?.messages), [...new Set(periods.map((p) => p.weekday))].sort()),
      fields: [
        field.select(
          "with",
          c.t("school.messagesWith"),
          [
            { value: "none", label: c.t("school.messagesWithNone") },
            { value: "parents", label: c.t("school.messagesWithParents") },
            { value: "parents_students", label: c.t("school.messagesWithBoth") },
          ],
          { hint: c.t("school.messagesIntro") },
        ),
        field.select("startedBy", c.t("school.messagesStart"), [
          { value: "teacher", label: c.t("school.messagesStartTeacher") },
          { value: "both", label: c.t("school.messagesStartBoth") },
        ]),
        ...section(c.t("school.messagesHours"), [
          field.switch("hoursOn", c.t("school.messagesHoursOn"), { hint: c.t("school.messagesHoursHint") }),
          field.time("hoursFrom", c.t("school.messagesFrom"), { when: hours }),
          field.time("hoursTo", c.t("school.messagesTo"), { when: hours }),
          { ...dayBoxes(c, "days", "day", c.t("school.messagesDays")), when: hours },
        ]),
        ...section(c.t("phoneSchool.whatTheySend"), [
          field.switch("classBroadcast", c.t("school.messagesClass"), { hint: c.t("school.messagesClassHint") }),
          field.switch("attachments", c.t("school.messagesFiles"), { hint: c.t("school.messagesFilesHint") }),
          field.switch("adminReads", c.t("school.messagesAdminReads"), { hint: c.t("school.messagesAdminReadsHint") }),
        ]),
      ],
    };
  },
  save: { action: saves(saveSchoolMessagesAction) },
};

const METHODS: Record<SchoolCheckinMethods, DashKey> = { qr: "school.methodQr", location: "school.methodLocation", either: "school.methodEither", both: "school.methodBoth" };

const checkin: Collection = {
  ...PAGE,
  id: "checkin-settings",
  icon: "qr_code_2",
  label: (c) => c.t("school.checkinSettings"),
  form: async (c) => {
    const times = (prefix: string, title: DashKey, hint?: DashKey) =>
      section(c.t(title), [
        field.time(`${prefix}Start`, c.t("school.dayStarts"), { required: true, ...(hint ? { hint: c.t(hint) } : {}) }),
        field.time(`${prefix}Late`, c.t("school.lateFrom"), { required: true }),
        field.time(`${prefix}End`, c.t("school.dayEnds"), { required: true }),
        field.time(`${prefix}Early`, c.t("school.earlyBefore"), { required: true }),
      ]);
    return {
      values: checkinFormValues(checkinSettingsOf(await settingsOf(c))),
      fields: [
        field.switch("on", c.t("school.checkinOn"), { hint: c.t("school.checkinOnHint") }),
        field.select("methods", c.t("school.methods"), SCHOOL_CHECKIN_METHODS.map((value) => ({ value, label: c.t(METHODS[value]) })), { hint: c.t("school.methodsHint") }),
        ...section(c.t("school.place"), [field.place("", c.t("school.place"), { hint: c.t("school.placeHint") }), field.whole("radius", c.t("school.radius"))]),
        dayBoxes(c, "days", "day", c.t("school.schoolDays")),
        ...times("student", "school.studentTimes"),
        ...times("staff", "school.staffTimes", "school.staffTimesHint"),
        field.switch("parentAlerts", c.t("school.parentAlerts")),
      ],
    };
  },
  save: { action: saves(saveCheckinSettingsAction) },
};

const ALERTS: Record<(typeof SCHOOL_BEHAVIOUR_ALERTS)[number], DashKey> = { all: "schoolLife.alertsAll", negative: "schoolLife.alertsNegative", none: "schoolLife.alertsNone" };

const behaviour: Collection = {
  ...PAGE,
  id: "behaviour-settings",
  icon: "emoji_events",
  label: (c) => c.t("phoneSchool.behaviourSettings"),
  form: async (c) => ({ values: { behaviourAlerts: behaviourAlertsOf(await settingsOf(c)) }, fields: [field.select("behaviourAlerts", c.t("schoolLife.alerts"), SCHOOL_BEHAVIOUR_ALERTS.map((value) => ({ value, label: c.t(ALERTS[value]) })))] }),
  save: { action: saves(saveBehaviourAlertsAction) },
};

const bus: Collection = {
  ...PAGE,
  id: "bus-settings",
  icon: "directions_bus",
  label: (c) => c.t("phoneSchool.busSettings"),
  form: async (c) => {
    const near = busSettingsOf(await settingsOf(c));
    return {
      values: { nearBy: near.nearBy, nearMinutes: String(near.nearMinutes), nearMeters: String(near.nearMeters) },
      // Both are always read, so both are always shown.
      fields: [
        field.select(
          "nearBy",
          c.t("bus.nearBy"),
          [
            { value: "minutes", label: c.t("bus.nearByMinutes") },
            { value: "distance", label: c.t("bus.nearByDistance") },
          ],
          { section: c.t("bus.nearTitle"), hint: c.t("bus.nearIntro") },
        ),
        field.whole("nearMinutes", c.t("bus.nearMinutes"), { required: true }),
        field.whole("nearMeters", c.t("bus.nearMeters"), { required: true }),
      ],
    };
  },
  save: { action: saves(saveBusSettingsAction) },
};

const library: Collection = {
  ...PAGE,
  id: "library-settings",
  icon: "bookmark",
  label: (c) => c.t("library.settings"),
  form: async (c) => {
    const l = librarySettingsOf(await settingsOf(c));
    return {
      values: { loanDays: String(l.loanDays), holdDays: String(l.holdDays), maxLoans: String(l.maxLoans), remindDays: String(l.remindDays) },
      fields: [
        field.whole("loanDays", c.t("library.loanDays"), { required: true, hint: c.t("library.settingsIntro") }),
        field.whole("holdDays", c.t("library.holdDays"), { required: true }),
        field.whole("maxLoans", c.t("library.maxLoans"), { required: true }),
        field.whole("remindDays", c.t("library.remindDays"), { required: true }),
      ],
    };
  },
  save: { action: saves(saveLibrarySettingsAction) },
};

const salaries: Collection = {
  permission: "salaries",
  has: isSchool,
  group: "settings",
  single: true,
  id: "salary-settings",
  icon: "receipt_long",
  label: (c) => c.t("salaries.rules"),
  form: async (c) => {
    const rules = salarySettingsOf(await settingsOf(c));
    const tick = (value: boolean) => (value ? "on" : "");
    return {
      values: { absenceOn: tick(rules.absence.on), absenceDays: String(rules.absence.days), lateOn: tick(rules.lateness.on), lateEvery: String(rules.lateness.every), lateDays: String(rules.lateness.days), countEarly: tick(rules.lateness.countEarly), withAllowances: tick(rules.dayPayWithAllowances) },
      fields: [
        field.switch("absenceOn", c.t("salaries.absenceOn"), { hint: `${c.t("salaries.rulesIntro")}\n${c.t("salaries.absenceHint")}` }),
        field.decimal("absenceDays", c.t("salaries.absenceDays"), { required: true }),
        field.switch("lateOn", c.t("salaries.lateOn")),
        field.whole("lateEvery", c.t("salaries.lateEvery"), { required: true }),
        field.decimal("lateDays", c.t("salaries.lateDays"), { required: true }),
        field.switch("countEarly", c.t("salaries.countEarly")),
        field.switch("withAllowances", c.t("salaries.withAllowances"), { hint: c.t("salaries.dayPayHint") }),
      ],
    };
  },
  save: { action: saves(saveSalarySettingsAction) },
};

const university: Collection = {
  ...PAGE,
  id: "university-settings",
  icon: "apartment",
  label: (c) => c.t("university.title"),
  form: async (c) => {
    const [settings, terms] = await Promise.all([loadUniSettings(c.store, c.app.id), c.store.listUniTerms(c.app.id)]);
    return {
      values: { enabled: settings.enabled ? "on" : "", waitlist: settings.waitlist ? "on" : "", currentTermId: settings.currentTermId ? String(settings.currentTermId) : "", scale: scaleText(settings.scale) },
      fields: [
        field.switch("enabled", c.t("university.enabled"), { hint: c.t("university.enabledHint") }),
        field.switch("waitlist", c.t("university.waitlist"), { hint: c.t("university.waitlistHint") }),
        field.select("currentTermId", c.t("university.currentTerm"), withEmpty(c.t("university.currentTermAuto"), terms.map((t) => ({ value: String(t.id), label: `${t.name} (${t.academicYear})` })))),
        field.long("scale", c.t("university.scale"), { required: true, hint: c.t("university.scaleHint") }),
      ],
    };
  },
  save: { action: saves(saveUniSettingsAction) },
};

export const SCHOOL_SETTINGS: readonly Collection[] = [main, messages, checkin, behaviour, bus, library, salaries, university];
