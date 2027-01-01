import { deleteBehaviourAction, deleteBehaviourCategoryAction, deleteSchoolEventAction, saveBehaviourCategoryAction, saveSchoolEventAction, writeBehaviourAction } from "@/app/actions/school-calendar";
import { correctCheckinAction, deleteSchoolNewsAction, newGateCodesAction, postSchoolNewsAction } from "@/app/actions/school";
import { answerExcuseAction, deleteSlipAction, saveSlipAction } from "@/app/actions/school-parent";
import { removeSamplesAction } from "@/app/actions/samples";
import type { DashKey } from "@/i18n/dashboard";
import type { SchoolAnnouncement, SchoolAttendanceStatus, SchoolBehaviourNote, SchoolCheckin, SchoolCheckinMethod, SchoolEvent, SchoolEventKind } from "../../../data/types";
import { SCHOOL_EVENT_KINDS } from "../../../data/types";
import { addDays, isDate, localToUtc } from "../../../bookings/time";
import { hmacSha256 } from "../../../crypto/tokens";
import { signingSecret } from "../../../env";
import { mediaLink } from "../../../media/files";
import { BEHAVIOUR_LIMITS, behaviourCategories, behaviourTotals } from "../../../school/behaviour";
import { CALENDAR_LIMITS, eventFormValues } from "../../../school/calendar-forms";
import { checkinBoard, checkinSettingsOf, GATE_SECONDS, gateCodes, gateSecret, isCheckinRole, monthCsv, monthReport, usesCode, type BoardRow, type CheckinState } from "../../../school/checkin";
import { SCHOOL_LIMITS } from "../../../school/forms";
import { PARENT_LIMITS, slipAudienceValue, slipCounts, slipFor, slipForName, slipOpen } from "../../../school/parent";
import { isoWeekday } from "../../../school/service";
import { daysBetween } from "../../../school/staff";
import { count, day, dayTime, fact, field, idOf, joined, saves } from "../build";
import type { Action, Collection, Content, Detail, Option, Row, Section, Status, Tone } from "../types";
import { activeStudents, audienceLabel, audienceOptions, byId, clock, fileFact, minute, monthName, monthsBack, named, names, SCHOOL_PAGE, settingsOf, todayOf, weekday, withEmpty } from "./school-common";
import { EXCUSE_KEYS, EXCUSE_TONES, STATE_KEYS, STATE_TONES } from "./school-people";
import { csvFile, samplesIn, samplesOut, sheetFact } from "./papers";

/** 315 A school's days: its calendar, who came in at the gate, behaviour, slips to sign, excuses and news. */

// ——— The calendar ———

const EVENT_KEYS: Record<SchoolEventKind, DashKey> = { event: "schoolLife.kindEvent", holiday: "schoolLife.kindHoliday", exam: "schoolLife.kindExam" };
const EVENT_TONES: Record<SchoolEventKind, Tone> = { event: "good", holiday: "warn", exam: "info" };
const eventDays = (c: Content, e: SchoolEvent) => (e.startsOn === e.endsOn ? day(c, e.startsOn)! : c.t("schoolLife.dayRange", { from: day(c, e.startsOn)!, to: day(c, e.endsOn)! }));
const eventHours = (c: Content, e: SchoolEvent) => (e.startMinute === null ? c.t("schoolLife.allDay") : e.endMinute !== null ? c.t("schoolLife.timeRange", { starts: minute(e.startMinute)!, ends: minute(e.endMinute)! }) : minute(e.startMinute)!);

const calendar: Collection = {
  ...SCHOOL_PAGE,
  id: "school-calendar",
  icon: "event",
  group: "content",
  label: (c) => c.t("schoolLife.calendar"),
  addLabel: (c) => c.t("schoolLife.addEvent"),
  empty: (c) => c.t("schoolLife.noEventsAhead"),
  filters: (c) => [{ value: "upcoming", label: c.t("schoolLife.comingUp") }, ...SCHOOL_EVENT_KINDS.map((k) => ({ value: k, label: c.t(EVENT_KEYS[k]) })), { value: "past", label: c.t("schoolLife.pastExams") }],
  list: async (c) => {
    const [all, classes, today] = await Promise.all([c.store.listSchoolEvents(c.app.id), c.store.listSchoolClasses(c.app.id), todayOf(c)]);
    return [...all.filter((e) => e.endsOn >= today), ...all.filter((e) => e.endsOn < today).reverse()].map((e) => ({
      id: String(e.id),
      title: e.title,
      subtitle: joined(c, [eventDays(c, e), eventHours(c, e)]),
      status: { label: c.t(EVENT_KEYS[e.kind]), tone: EVENT_TONES[e.kind] },
      meta: [e.place, audienceLabel(c, e, names(classes)), e.notes],
      filters: [e.kind, e.endsOn >= today ? "upcoming" : "past"],
    }));
  },
  detail: async (c, id) => {
    const e = idOf(id) ? await c.store.getSchoolEvent(c.app.id, idOf(id)!) : null;
    if (!e) return null;
    const classes = names(await c.store.listSchoolClasses(c.app.id));
    return {
      title: e.title,
      subtitle: joined(c, [eventDays(c, e), eventHours(c, e)]),
      status: { label: c.t(EVENT_KEYS[e.kind]), tone: EVENT_TONES[e.kind] },
      sections: [
        { title: null, facts: [fact(c.t("phoneSchool.days"), eventDays(c, e)), fact(c.t("phoneSchool.hours"), eventHours(c, e)), fact(c.t("phoneSchool.place"), e.place), fact(c.t("schoolLife.for"), audienceLabel(c, e, classes))] },
        { title: c.t("phoneSchool.notes"), text: e.notes },
      ],
      deleteText: c.t("schoolLife.deleteEvent", { title: e.title }),
    };
  },
  form: async (c, id) => {
    const e = id === null ? null : idOf(id) ? await c.store.getSchoolEvent(c.app.id, idOf(id)!) : null;
    if (id !== null && !e) return null;
    const classes = await c.store.listSchoolClasses(c.app.id);
    return {
      values: eventFormValues(e, await todayOf(c)),
      fields: [
        field.select("kind", c.t("schoolLife.kind"), SCHOOL_EVENT_KINDS.map((k) => ({ value: k, label: c.t(EVENT_KEYS[k]) }))),
        field.text("title", c.t("schoolLife.eventTitle"), { required: true, max: CALENDAR_LIMITS.title }),
        field.date("startsOn", c.t("schoolLife.startsOn"), { required: true }),
        field.date("endsOn", c.t("schoolLife.endsOn"), { hint: c.t("schoolLife.endsOnHint") }),
        field.time("starts", c.t("schoolLife.starts"), { hint: c.t("schoolLife.timesHint") }),
        field.time("ends", c.t("schoolLife.ends")),
        field.text("place", c.t("schoolLife.place"), { max: CALENDAR_LIMITS.place }),
        field.select("for", c.t("schoolLife.for"), audienceOptions(c, classes, ["school", "staff"])),
        field.long("notes", c.t("schoolLife.notes"), { max: CALENDAR_LIMITS.notes }),
      ],
    };
  },
  save: { action: saves(saveSchoolEventAction) },
  remove: { action: deleteSchoolEventAction },
};

// ——— Checking in ———

const METHOD_KEYS: Record<SchoolCheckinMethod, DashKey> = { qr: "school.byQr", location: "school.byLocation", office: "school.byOffice" };
const REGISTER_KEYS: Record<SchoolAttendanceStatus, DashKey> = { present: "school.present", absent: "school.absent", late: "school.late", excused: "school.excused" };
const wasHere = (state: CheckinState) => state === "in" || state === "left";

/** "In 07:40 · gate code", "Out 14:05 · office". */
const inLine = (c: Content, row: SchoolCheckin | null, tz: string) => (row?.inAt ? joined(c, [c.t("school.inAt", { time: clock(row.inAt, tz)! }), row.inMethod && c.t(METHOD_KEYS[row.inMethod])]) : null);
const outLine = (c: Content, row: SchoolCheckin | null, tz: string) => (row?.outAt ? joined(c, [c.t("school.outAt", { time: clock(row.outAt, tz)! }), row.outMethod && c.t(METHOD_KEYS[row.outMethod])]) : null);
const lateLine = (c: Content, b: Pick<BoardRow, "row" | "state">) => [b.row?.late && wasHere(b.state) ? c.t("school.late") : null, b.row?.leftEarly && b.state === "left" ? c.t("school.leftEarly") : null];

const jobOf = (c: Content, b: Pick<BoardRow, "person" | "role">, classes: ReadonlyMap<number, string>) =>
  b.role === "student" ? (b.person.classId ? (classes.get(b.person.classId) ?? null) : null) : joined(c, [b.person.jobTitle, b.person.department]) || c.t(b.role === "teacher" ? "school.teacher" : "school.staff");
const pickupLine = (c: Content, b: BoardRow) => (b.pickup ? joined(c, [c.t("parents.picksUp", { who: joined(c, [b.pickup.name, b.pickup.relation, b.pickup.phone]) }), b.pickup.note]) : null);

/** What the office changed, kept in English on the record ("In 07:55 → 07:40, Marked excused"). */
const CHANGES: [RegExp, DashKey][] = [[/^In /, "school.cameIn"], [/^Out /, "school.leftAt"], [/^Marked present$/, "school.markPresent"], [/^Marked absent$/, "school.markAbsent"], [/^Marked excused$/, "school.markExcused"]];
const changeText = (c: Content, change: string) =>
  change
    .split(", ")
    .map((part) => {
      const found = CHANGES.find(([words]) => words.test(part));
      return found ? part.replace(found[0], `${c.t(found[1])} `).trim() : part;
    })
    .join(", ");

/** The day of a person at the gate, `<person>_<date>`, as the board and their own days show it. */
const dayId = (personId: number, date: string) => `${personId}_${date}`;

async function personDay(c: Content, id: string): Promise<Detail | null> {
  const [, personId, date] = /^(\d+)_(\d{4}-\d{2}-\d{2})$/.exec(id) ?? [];
  const today = await todayOf(c);
  const person = personId && date && isDate(date) && date <= today ? await c.store.getSchoolPerson(c.app.id, Number(personId)) : null;
  if (!person || !isCheckinRole(person.role)) return null;
  const [{ timezone: tz }, classes, board] = await Promise.all([settingsOf(c), c.store.listSchoolClasses(c.app.id), checkinBoard(c.store, c.app, date!, c.now)]);
  let b = board.find((x) => x.person.id === person.id);
  if (!b) {
    // Someone inactive now isn't on the board; their days are still in the month's report.
    const found = (await monthReport(c.store, c.app, date!.slice(0, 7), c.now, { personId: person.id })).days.get(person.id)?.find((x) => x.date === date);
    if (!found) return null;
    b = { person, role: person.role, row: found.row, state: found.state, times: null as never, register: null, excuse: null, pickup: null };
  }
  const row = b.row;
  const mark = row?.mark ?? (row?.inAt ? "present" : b.state === "absent" ? "absent" : "present");
  return {
    title: person.name,
    subtitle: joined(c, [jobOf(c, b, names(classes)), day(c, date!)]),
    status: { label: c.t(STATE_KEYS[b.state]), tone: STATE_TONES[b.state] },
    sections: [
      {
        title: null,
        facts: [
          fact(c.t("school.date"), day(c, date!)),
          fact(c.t("school.cameIn"), inLine(c, row, tz)),
          fact(c.t("school.leftAt"), outLine(c, row, tz)),
          ...lateLine(c, b).map((text) => fact(c.t("school.dayMark"), text)),
          b.register && fact(c.t("school.attendance"), c.t("school.register", { status: c.t(REGISTER_KEYS[b.register]) })),
          b.excuse && fact(c.t("parents.excuses"), c.t("parents.excusedFor", { reason: b.excuse.reason })),
          fact(c.t("parents.pickup"), pickupLine(c, b)),
          fact(c.k("Phone"), person.phone, "phone"),
        ],
      },
      { title: c.t("school.corrections"), lines: [...(row?.corrections ?? [])].reverse().map((x) => ({ title: changeText(c, x.change), detail: joined(c, [x.reason, x.by, dayTime(c, x.at, tz)]) })) },
    ],
    actions:
      b.state !== "off" || row
        ? [
            {
              id: "correct",
              label: c.t("school.correct"),
              fields: [
                field.select("mark", c.t("school.dayMark"), [
                  { value: "present", label: c.t("school.markPresent") },
                  { value: "absent", label: c.t("school.markAbsent") },
                  { value: "excused", label: c.t("school.markExcused") },
                ]),
                field.time("inTime", c.t("school.cameIn")),
                field.time("outTime", c.t("school.leftAt")),
                field.text("reason", c.t("school.reason"), { required: true, max: 300, hint: c.t("school.reasonHint") }),
              ],
              values: { mark, inTime: clock(row?.inAt, tz) ?? "", outTime: clock(row?.outAt, tz) ?? "", reason: "" },
            },
          ]
        : [],
  };
}

const correct: NonNullable<Collection["acts"]> = {
  correct: {
    action: saves(correctCheckinAction),
    data: (_c, id, _v, data) => {
      const [person, date] = id.split("_");
      data.set("personId", person ?? "");
      data.set("date", date ?? "");
    },
  },
};

const dayRow = (c: Content, b: Pick<BoardRow, "person" | "row" | "state">, date: string, title: string, subtitle: string | null, tz: string): Row => ({
  id: dayId(b.person.id, date),
  title,
  subtitle,
  status: { label: c.t(STATE_KEYS[b.state]), tone: STATE_TONES[b.state] },
  meta: [inLine(c, b.row, tz), outLine(c, b.row, tz), ...lateLine(c, b)],
});

const checkin: Collection = {
  ...SCHOOL_PAGE,
  id: "checkin",
  icon: "qr_code_2",
  group: "content",
  label: (c) => (c.parent ? (day(c, c.parent) ?? c.t("school.checkin")) : c.t("school.checkin")),
  empty: (c) => c.t("school.noPeople"),
  filters: (c) => [
    { value: "student", label: c.t("school.students") },
    { value: "teacher", label: c.t("school.teachers") },
    { value: "staff", label: c.t("school.staff") },
    ...(Object.keys(STATE_KEYS) as CheckinState[]).map((s) => ({ value: s, label: c.t(STATE_KEYS[s]) })),
    { value: "late", label: c.t("school.late") },
    { value: "pickup", label: c.t("parents.todayPickup") },
  ],
  // Today, or the day it was opened from.
  list: async (c) => {
    const today = await todayOf(c);
    const date = c.parent && isDate(c.parent) && c.parent <= today ? c.parent : today;
    const [{ timezone: tz }, classes, board] = await Promise.all([settingsOf(c), c.store.listSchoolClasses(c.app.id), checkinBoard(c.store, c.app, date, c.now)]);
    const klass = names(classes);
    return board.map((b) => {
      const row = dayRow(c, b, date, b.person.name, jobOf(c, b, klass), tz);
      return {
        ...row,
        meta: [...row.meta!, b.register && c.t("school.register", { status: c.t(REGISTER_KEYS[b.register]) }), b.excuse && c.t("parents.excusedFor", { reason: b.excuse.reason }), pickupLine(c, b)],
        filters: [b.role, b.state, ...(b.row?.late && wasHere(b.state) ? ["late"] : []), ...(b.pickup ? ["pickup"] : [])],
      };
    });
  },
  detail: personDay,
  acts: correct,
};

const boardCounts = (c: Content, board: readonly BoardRow[]) => (Object.keys(STATE_KEYS) as CheckinState[]).map((s) => ({ s, n: board.filter((b) => b.state === s).length })).filter((x) => x.n > 0).map((x) => fact(c.t(STATE_KEYS[x.s]), count(c, x.n)));

const checkinDates: Collection = {
  ...SCHOOL_PAGE,
  id: "checkin-dates",
  icon: "calendar_month",
  group: "content",
  label: (c) => c.t("phoneSchool.checkinDates"),
  list: async (c) => {
    const today = await todayOf(c);
    return Array.from({ length: 367 }, (_, i) => addDays(today, -i)).map((date) => ({ id: date, title: day(c, date)!, subtitle: weekday(c, isoWeekday(date)), words: [date] }));
  },
  detail: async (c, id) => {
    const today = await todayOf(c);
    if (!isDate(id) || id > today || id < addDays(today, -366)) return null;
    const board = await checkinBoard(c.store, c.app, id, c.now);
    const late = board.filter((b) => b.row?.late && wasHere(b.state)).length;
    const early = board.filter((b) => b.row?.leftEarly && b.state === "left").length;
    const pickups = board.filter((b) => b.pickup);
    return {
      title: day(c, id)!,
      sections: [
        { title: null, facts: [...boardCounts(c, board), late ? fact(c.t("school.late"), count(c, late)) : null, early ? fact(c.t("school.leftEarly"), count(c, early)) : null] },
        { title: c.t("parents.pickupNotes"), lines: pickups.map((b) => ({ title: b.person.name, detail: pickupLine(c, b) })) },
      ],
      children: [{ collection: "checkin", label: c.t("phoneSchool.everyone"), count: board.length }],
    };
  },
};

const monthFilters = async (c: Content): Promise<Option[]> => monthsBack(await todayOf(c), 12).map((m) => ({ value: m, label: monthName(c, m) }));

/** One person's days of a month; from their page or from the month's report. */
const checkinDays: Collection = {
  ...SCHOOL_PAGE,
  id: "checkin-days",
  icon: "calendar_month",
  group: "content",
  parent: "school-people",
  label: (c) => c.t("phoneSchool.checkinDays"),
  empty: (c) => c.t("school.noDays"),
  filters: monthFilters,
  pages: async (c, q) => {
    const [personId, asked] = (c.parent ?? "").split("_");
    const month = q.filter ?? asked ?? (await todayOf(c)).slice(0, 7);
    if (!idOf(personId)) return { rows: [], total: 0 };
    const [{ timezone: tz }, report] = await Promise.all([settingsOf(c), monthReport(c.store, c.app, month, c.now, { personId: idOf(personId)! })]);
    const person = report.rows[0]?.person;
    const days = person ? [...(report.days.get(person.id) ?? [])].reverse() : [];
    return { total: days.length, rows: days.slice((q.page - 1) * q.perPage, q.page * q.perPage).map((d) => dayRow(c, { person: person!, row: d.row, state: d.state }, d.date, day(c, d.date)!, null, tz)) };
  },
  detail: personDay,
  acts: correct,
};

const MONTH_COLUMNS = [
  ["days", "school.colDays"],
  ["present", "school.colPresent"],
  ["late", "school.colLate"],
  ["leftEarly", "school.colLeftEarly"],
  ["absent", "school.colAbsent"],
  ["excused", "school.colExcused"],
  ["leave", "school.colLeave"],
] as const;

const checkinReport: Collection = {
  ...SCHOOL_PAGE,
  id: "checkin-report",
  icon: "monitoring",
  group: "content",
  label: (c) => c.t("phoneSchool.checkinMonth"),
  head: async (c) => [{ title: null, facts: [{ label: c.t("school.downloadCsv"), value: c.t("phoneSchool.checkinMonth"), to: { collection: "checkin-sheet" } }] }],
  empty: (c) => c.t("school.noDays"),
  filters: monthFilters,
  searches: true,
  pages: async (c, q) => {
    const month = q.filter ?? (await todayOf(c)).slice(0, 7);
    const [report, classes] = await Promise.all([monthReport(c.store, c.app, month, c.now), c.store.listSchoolClasses(c.app.id)]);
    const rows = report.rows.filter((r) => !q.search || r.person.name.toLowerCase().includes(q.search.toLowerCase()));
    return {
      total: rows.length,
      rows: rows.slice((q.page - 1) * q.perPage, q.page * q.perPage).map((r) => ({ id: `${r.person.id}_${month}`, title: r.person.name, subtitle: jobOf(c, r, names(classes)), meta: [monthName(c, month), ...MONTH_COLUMNS.filter(([k]) => k === "days" || r[k] > 0).map(([k, label]) => `${c.t(label)} ${count(c, r[k])}`)] })),
    };
  },
  detail: async (c, id) => {
    const [, personId, month] = /^(\d+)_(\d{4}-(?:0[1-9]|1[0-2]))$/.exec(id) ?? [];
    if (!personId || !month) return null;
    const [{ timezone: tz }, report, classes] = await Promise.all([settingsOf(c), monthReport(c.store, c.app, month, c.now, { personId: Number(personId) }), c.store.listSchoolClasses(c.app.id)]);
    const r = report.rows[0];
    if (!r) return null;
    const days = [...(report.days.get(r.person.id) ?? [])].reverse();
    return {
      title: r.person.name,
      subtitle: joined(c, [jobOf(c, r, names(classes)), monthName(c, month)]),
      sections: [
        { title: null, facts: MONTH_COLUMNS.map(([k, label]) => fact(c.t(label), count(c, r[k]))) },
        { title: c.t("school.seeDays"), text: days.length ? null : c.t("school.noDays"), lines: days.map((d) => ({ title: day(c, d.date)!, detail: joined(c, [inLine(c, d.row, tz), outLine(c, d.row, tz), ...lateLine(c, d)]), amount: c.t(STATE_KEYS[d.state]) })) },
      ],
      children: [{ collection: "checkin-days", label: c.t("phoneSchool.checkinDays"), count: days.length }],
    };
  },
};

/** The month as a table, and as a spreadsheet: everyone, or the students, the teachers or the staff alone. */
async function checkinSheetOf(c: Content) {
  const { month = "", role = "" } = c.picked;
  const [report, classes] = await Promise.all([monthReport(c.store, c.app, month, c.now, isCheckinRole(role) ? { roles: [role] } : undefined), c.store.listSchoolClasses(c.app.id)]);
  return { month, role: isCheckinRole(role) ? role : null, rows: report.rows, classes: names(classes) };
}
const checkinSheet: Collection = {
  ...SCHOOL_PAGE,
  id: "checkin-sheet",
  icon: "monitoring",
  group: "content",
  modern: true,
  listed: false,
  page: true,
  label: (c) => c.t("phoneSchool.checkinMonth"),
  picks: async (c) => {
    const months = await monthFilters(c);
    return [
      { name: "month", label: c.t("boutiques.month"), options: months, value: months[0]!.value },
      { name: "role", label: c.t("phoneSchool.role"), options: [{ value: "all", label: c.t("phoneSchool.everyone") }, { value: "student", label: c.t("school.students") }, { value: "teacher", label: c.t("school.teachers") }, { value: "staff", label: c.t("school.staff") }], value: "all" },
    ];
  },
  detail: async (c) => {
    const { month, role, rows, classes } = await checkinSheetOf(c);
    return {
      title: c.t("phoneSchool.checkinMonth"),
      subtitle: monthName(c, month),
      sections: [
        {
          title: monthName(c, month),
          text: rows.length ? null : c.t("school.noDays"),
          facts: rows.length ? [sheetFact(c, checkinFile(month, role))] : [],
          table: { columns: [{ label: c.t("common.name") }, { label: c.t("phoneSchool.role") }, ...MONTH_COLUMNS.map(([, label]) => ({ label: c.t(label), number: true }))], rows: rows.map((r) => ({ cells: [r.person.name, jobOf(c, r, classes), ...MONTH_COLUMNS.map(([k]) => count(c, r[k]))], to: { collection: "checkin-report", item: `${r.person.id}_${month}` } })) },
        },
      ],
    };
  },
  files: {
    csv: async (c) => {
      const { month, role, rows, classes } = await checkinSheetOf(c);
      return csvFile(checkinFile(month, role), monthCsv(rows, (r) => (r.role === "student" ? (r.person.classId ? (classes.get(r.person.classId) ?? "") : "") : [r.person.jobTitle, r.person.department].filter(Boolean).join(" · ")), c.k));
    },
  },
};
const checkinFile = (month: string, role: string | null) => `check-ins-${month}${role ? `-${role}` : ""}.csv`;

/** The gate's six digits now and next; the moving QR code is for a screen that stays at the gate. */
const checkinGate: Collection = {
  ...SCHOOL_PAGE,
  id: "checkin-gate",
  icon: "tablet",
  group: "content",
  label: (c) => c.t("school.gate"),
  list: async (c) => {
    const settings = checkinSettingsOf(await settingsOf(c));
    return [{ id: "gate", title: c.t("school.gate"), subtitle: c.t(settings.on ? (usesCode(settings) ? "phoneSchool.gateOn" : "school.gateLocationOnly") : "phoneSchool.gateOff"), status: settings.on ? { label: c.t("common.on"), tone: "good" } : { label: c.t("common.off"), tone: "neutral" } }];
  },
  detail: async (c, id) => {
    if (id !== "gate") return null;
    const settings = await settingsOf(c);
    const checkins = checkinSettingsOf(settings);
    const codes = checkins.on && usesCode(checkins) ? gateCodes(gateSecret(hmacSha256(signingSecret(), "hosted-api"), c.app.id, checkins.gateKey), c.now, 20) : [];
    const seconds = (at: Date) => new Intl.DateTimeFormat("en-GB", { timeStyle: "medium", timeZone: settings.timezone }).format(at);
    return {
      title: c.t("school.gate"),
      status: checkins.on ? { label: c.t("common.on"), tone: "good" } : { label: c.t("common.off"), tone: "neutral" },
      sections: [
        { title: null, text: codes.length ? c.t("phoneSchool.gateCodes", { seconds: GATE_SECONDS }) : c.t(checkins.on ? "school.gateLocationOnly" : "phoneSchool.gateOff") },
        { title: c.t("school.gateCode"), lines: codes.map((g) => ({ title: `${g.code.slice(0, 3)} ${g.code.slice(3)}`, amount: `${seconds(g.startsAt)}–${seconds(g.endsAt)}` })) },
      ],
      actions: usesCode(checkins) ? [{ id: "newCodes", label: c.t("school.newCodes"), confirm: c.t("school.newCodesConfirm") }] : [],
    };
  },
  acts: { newCodes: { action: newGateCodesAction } },
};

// ——— Behaviour ———

const signed = (n: number) => (n > 0 ? `+${n}` : String(n));
const noteStatus = (c: Content, n: Pick<SchoolBehaviourNote, "kind" | "points">): Status => ({ label: signed(n.points), tone: n.kind === "positive" ? "good" : "bad" });

const behaviour: Collection = {
  ...SCHOOL_PAGE,
  id: "behaviour",
  icon: "emoji_events",
  group: "content",
  label: (c) => c.t("schoolLife.behaviour"),
  addLabel: (c) => c.t("schoolLife.write"),
  empty: (c) => c.t("phoneSchool.behaviourEmpty"),
  filters: async (c) => [{ value: "positive", label: c.t("schoolLife.positive") }, { value: "negative", label: c.t("schoolLife.negative") }, ...(c.parent ? [] : named(await c.store.listSchoolClasses(c.app.id)))],
  list: async (c) => {
    const [notes, people, classes] = await Promise.all([c.store.listSchoolBehaviour(c.app.id, idOf(c.parent) ? { studentId: idOf(c.parent)! } : undefined), c.store.listSchoolPeople(c.app.id), c.store.listSchoolClasses(c.app.id)]);
    const [person, klass] = [names(people), names(classes)];
    return notes.map((n) => ({
      id: String(n.id),
      title: person.get(n.studentId) ?? "—",
      subtitle: n.categoryName,
      status: noteStatus(c, n),
      meta: [n.teacherId ? person.get(n.teacherId) : c.t("schoolLife.fromSchool"), n.classId ? klass.get(n.classId) : null, day(c, n.createdAt), n.note],
      filters: [n.kind, ...(n.classId ? [String(n.classId)] : [])],
    }));
  },
  detail: async (c, id) => {
    const n = idOf(id) ? await c.store.getSchoolBehaviour(c.app.id, idOf(id)!) : null;
    if (!n) return null;
    const [people, classes, { timezone }, theirs] = await Promise.all([c.store.listSchoolPeople(c.app.id), c.store.listSchoolClasses(c.app.id), settingsOf(c), c.store.listSchoolBehaviour(c.app.id, { studentId: n.studentId })]);
    const person = names(people);
    const totals = behaviourTotals(theirs);
    return {
      title: person.get(n.studentId) ?? "—",
      subtitle: n.categoryName,
      status: noteStatus(c, n),
      sections: [
        {
          title: null,
          facts: [
            fact(c.t("schoolLife.category"), n.categoryName),
            fact(c.t("schoolLife.categoryKind"), c.t(n.kind === "positive" ? "schoolLife.positive" : "schoolLife.negative")),
            fact(c.t("schoolLife.points"), signed(n.points)),
            fact(c.t("school.class"), n.classId ? names(classes).get(n.classId) : null),
            fact(c.t("phoneSchool.writtenBy"), n.teacherId ? person.get(n.teacherId) : c.t("schoolLife.fromSchool")),
            fact(c.t("school.date"), dayTime(c, n.createdAt, timezone)),
          ],
        },
        { title: c.t("school.note"), text: n.note },
        { title: c.t("phoneSchool.studentTotals"), facts: [fact(c.t("schoolLife.points"), signed(totals.points)), fact(c.t("schoolLife.merits"), count(c, totals.positive)), fact(c.t("schoolLife.notesCount"), count(c, totals.negative))] },
      ],
      canEdit: false,
      deleteText: c.t("schoolLife.deleteNote"),
    };
  },
  form: async (c, id) => {
    if (id !== null) return null;
    const [students, categories, classes] = await Promise.all([activeStudents(c), behaviourCategories(c.store, c.app, c.now), c.store.listSchoolClasses(c.app.id)]);
    const klass = names(classes);
    return {
      values: { studentId: c.parent ?? "", categoryId: "", note: "" },
      fields: [
        field.select("studentId", c.t("schoolLife.student"), withEmpty(c.t("school.choose"), students.map((s) => ({ value: String(s.id), label: joined(c, [s.name, s.classId ? klass.get(s.classId) : null]) }))), { required: true }),
        field.select("categoryId", c.t("schoolLife.category"), withEmpty(c.t("school.choose"), categories.filter((x) => x.active).map((x) => ({ value: String(x.id), label: `${x.name} (${signed(x.points)})` }))), { required: true }),
        field.long("note", c.t("schoolLife.note"), { max: BEHAVIOUR_LIMITS.note }),
      ],
    };
  },
  save: { action: saves(writeBehaviourAction) },
  remove: { action: deleteBehaviourAction },
};

const behaviourKinds: Collection = {
  ...SCHOOL_PAGE,
  id: "behaviour-categories",
  icon: "category",
  group: "content",
  label: (c) => c.t("phoneSchool.behaviourCategories"),
  addLabel: (c) => c.t("schoolLife.addCategory"),
  empty: (c) => c.t("schoolLife.noCategories"),
  list: async (c) => (await behaviourCategories(c.store, c.app, c.now)).map((x) => ({ id: String(x.id), title: x.name, subtitle: c.t(x.kind === "positive" ? "schoolLife.positive" : "schoolLife.negative"), status: noteStatus(c, x), meta: [!x.active && c.t("school.inactive")] })),
  detail: async (c, id) => {
    const x = (await behaviourCategories(c.store, c.app, c.now)).find((k) => k.id === idOf(id));
    if (!x) return null;
    const used = (await c.store.listSchoolBehaviour(c.app.id)).filter((n) => n.categoryId === x.id).length;
    return {
      title: x.name,
      status: noteStatus(c, x),
      sections: [{ title: null, facts: [fact(c.t("schoolLife.categoryKind"), c.t(x.kind === "positive" ? "schoolLife.positive" : "schoolLife.negative")), fact(c.t("schoolLife.points"), signed(x.points)), fact(c.t("schoolLife.times"), count(c, used))] }],
      deleteText: c.t("schoolLife.deleteCategory", { name: x.name }),
    };
  },
  form: async (c, id) => {
    const x = id === null ? null : (await behaviourCategories(c.store, c.app, c.now)).find((k) => k.id === idOf(id));
    if (x === undefined) return null;
    return {
      values: { name: x?.name ?? "", kind: x?.kind ?? "positive", points: String(Math.abs(x?.points ?? 1)) },
      fields: [
        field.text("name", c.t("schoolLife.categoryName"), { required: true, max: BEHAVIOUR_LIMITS.name }),
        field.select("kind", c.t("schoolLife.categoryKind"), [
          { value: "positive", label: c.t("schoolLife.positive") },
          { value: "negative", label: c.t("schoolLife.negative") },
        ]),
        field.whole("points", c.t("schoolLife.points"), { required: true }),
      ],
    };
  },
  save: {
    action: saves(saveBehaviourCategoryAction),
    // One that isn't used any more stays so.
    data: async (c, _sent, id, data) => {
      if (id && (await c.store.listSchoolBehaviourCategories(c.app.id)).some((x) => x.id === idOf(id) && !x.active)) data.set("active", "off");
    },
  },
  remove: { action: deleteBehaviourCategoryAction },
};

/** The report's periods: the term's (or the last 30 days) and each of the last twelve months. */
async function behaviourPeriod(c: Content, id: string): Promise<{ from: string; to: string } | null> {
  const [{ term }, today] = await Promise.all([settingsOf(c), todayOf(c)]);
  if (id === "term") return { from: term?.startsOn && term.startsOn <= today ? term.startsOn : addDays(today, -29), to: today };
  return /^\d{4}-(0[1-9]|1[0-2])$/.test(id) && id <= today.slice(0, 7) ? { from: `${id}-01`, to: addDays(addDays(`${id}-01`, 31).slice(0, 8) + "01", -1) } : null;
}
const notesIn = async (c: Content, p: { from: string; to: string }) => {
  const { timezone } = await settingsOf(c);
  return c.store.listSchoolBehaviour(c.app.id, { since: localToUtc(p.from, "00:00", timezone), until: localToUtc(addDays(p.to, 1), "00:00", timezone) });
};
const totalsLine = (c: Content, t: { positive: number; negative: number }) => `${c.t("schoolLife.merits")} ${count(c, t.positive)} · ${c.t("schoolLife.notesCount")} ${count(c, t.negative)}`;

const behaviourReport: Collection = {
  ...SCHOOL_PAGE,
  id: "behaviour-report",
  icon: "monitoring",
  group: "content",
  label: (c) => c.t("phoneSchool.behaviourReport"),
  list: async (c) => {
    const { term } = await settingsOf(c);
    return Promise.all(
      ["term", ...monthsBack(await todayOf(c), 12)].map(async (id) => {
        const p = (await behaviourPeriod(c, id))!;
        const totals = behaviourTotals(await notesIn(c, p));
        return { id, title: id === "term" ? (term && term.startsOn === p.from ? term.name : c.t("phoneSchool.last30")) : monthName(c, id), subtitle: c.t("schoolLife.dayRange", { from: day(c, p.from)!, to: day(c, p.to)! }), meta: [`${c.t("schoolLife.points")} ${signed(totals.points)}`, totalsLine(c, totals)] };
      }),
    );
  },
  detail: async (c, id) => {
    const p = await behaviourPeriod(c, id);
    if (!p) return null;
    const [notes, classes, people] = await Promise.all([notesIn(c, p), c.store.listSchoolClasses(c.app.id), c.store.listSchoolPeople(c.app.id)]);
    const [person, klass] = [byId(people), names(classes)];
    const totals = behaviourTotals(notes);
    const byClass = classes.map((k) => ({ k, t: behaviourTotals(notes.filter((n) => (n.classId ?? person.get(n.studentId)?.classId) === k.id)) })).filter((r) => r.t.positive + r.t.negative > 0);
    const byStudent = [...new Set(notes.map((n) => n.studentId))].map((s) => ({ s, t: behaviourTotals(notes.filter((n) => n.studentId === s)) })).sort((a, b) => b.t.points - a.t.points || b.t.positive - a.t.positive);
    const byCategory = [...new Set(notes.map((n) => n.categoryName))].map((name) => ({ name, own: notes.filter((n) => n.categoryName === name) })).sort((a, b) => b.own.length - a.own.length);
    return {
      title: c.t("phoneSchool.behaviourReport"),
      subtitle: c.t("schoolLife.dayRange", { from: day(c, p.from)!, to: day(c, p.to)! }),
      sections: [
        {
          title: null,
          text: notes.length ? null : c.t("schoolLife.noBehaviour"),
          facts: notes.length ? [fact(c.t("schoolLife.points"), signed(totals.points)), fact(c.t("schoolLife.merits"), count(c, totals.positive)), fact(c.t("schoolLife.notesCount"), count(c, totals.negative)), fact(c.t("schoolLife.statStudents"), count(c, byStudent.length))] : [],
        },
        { title: c.t("schoolLife.byClass"), lines: byClass.map((r) => ({ title: r.k.name, detail: totalsLine(c, r.t), amount: signed(r.t.points) })) },
        { title: c.t("schoolLife.topStudents"), lines: byStudent.map((r) => ({ title: person.get(r.s)?.name ?? "—", detail: joined(c, [klass.get(person.get(r.s)?.classId ?? 0), totalsLine(c, r.t)]), amount: signed(r.t.points) })) },
        { title: c.t("schoolLife.byCategory"), lines: byCategory.map((r) => ({ title: r.name, detail: `${c.t("schoolLife.times")} ${count(c, r.own.length)}`, amount: signed(r.own.reduce((sum, n) => sum + n.points, 0)) })) },
      ],
    };
  },
};

// ——— Permission slips ———

const slips: Collection = {
  ...SCHOOL_PAGE,
  id: "slips",
  icon: "draw",
  group: "content",
  label: (c) => c.t("parents.slips"),
  addLabel: (c) => c.t("parents.sendSlip"),
  empty: (c) => c.t("phoneSchool.slipsEmpty"),
  filters: (c) => [
    { value: "open", label: c.t("parents.open") },
    { value: "closed", label: c.t("parents.closed") },
  ],
  list: async (c) => {
    const [all, classes, students, today] = await Promise.all([c.store.listSchoolSlips(c.app.id), c.store.listSchoolClasses(c.app.id), activeStudents(c), todayOf(c)]);
    const answers = all.length ? await c.store.listSchoolSlipAnswers(c.app.id, { slipIds: all.map((s) => s.id) }) : [];
    const klass = byId(classes);
    return all.map((s) => {
      const open = slipOpen(s, today);
      return {
        id: String(s.id),
        title: s.title,
        subtitle: joined(c, [c.t("parents.dueLine", { date: day(c, s.dueOn)! }), slipForName(s, klass) ?? c.t("schoolLife.forSchool")]),
        status: { label: c.t(open ? "parents.open" : "parents.closed"), tone: open ? ("good" as const) : ("neutral" as const) },
        meta: [
          c.t(
            "parents.counts",
            slipCounts(
              students.filter((p) => slipFor(s, p, klass)),
              answers.filter((a) => a.slipId === s.id),
            ),
          ),
          s.feeNote && c.t("parents.feeIs", { note: s.feeNote }),
        ],
        filters: [open ? "open" : "closed"],
      };
    });
  },
  detail: async (c, id) => {
    const s = idOf(id) ? await c.store.getSchoolSlip(c.app.id, idOf(id)!) : null;
    if (!s) return null;
    const [classes, students, answers, today, { timezone }] = await Promise.all([c.store.listSchoolClasses(c.app.id), activeStudents(c), c.store.listSchoolSlipAnswers(c.app.id, { slipId: s.id }), todayOf(c), settingsOf(c)]);
    const klass = byId(classes);
    const forThem = students.filter((p) => slipFor(s, p, klass)).sort((a, b) => a.name.localeCompare(b.name));
    const answerOf = new Map(answers.map((a) => [a.studentId, a]));
    const counts = slipCounts(forThem, answers);
    const open = slipOpen(s, today);
    const part = (title: DashKey, own: typeof forThem): Section => ({
      title: `${c.t(title)} (${count(c, own.length)})`,
      lines: own.map((p) => {
        const a = answerOf.get(p.id);
        return { title: p.name, detail: joined(c, [p.classId ? klass.get(p.classId)?.name : null, a ? c.t("parents.signedBy", { name: a.signedName, date: dayTime(c, a.answeredAt, timezone)! }) : null]) };
      }),
    });
    return {
      title: s.title,
      subtitle: c.t("parents.counts", counts),
      status: { label: c.t(open ? "parents.open" : "parents.closed"), tone: open ? "good" : "neutral" },
      sections: [
        { title: null, facts: [fact(c.t("parents.dueOn"), day(c, s.dueOn)), fact(c.t("parents.slipFor"), slipForName(s, klass) ?? c.t("schoolLife.forSchool")), fact(c.t("phoneSchool.fee"), s.feeNote), fact(c.t("phoneSchool.sentAt"), dayTime(c, s.createdAt, timezone))] },
        { title: c.t("common.details"), text: s.details },
        ...(forThem.length ? [] : [{ title: null, text: c.t("parents.noStudents") }]),
        part(
          "parents.signedYes",
          forThem.filter((p) => answerOf.get(p.id)?.answer === "yes"),
        ),
        part(
          "parents.declined",
          forThem.filter((p) => answerOf.get(p.id)?.answer === "no"),
        ),
        part(
          "parents.notAnswered",
          forThem.filter((p) => !answerOf.has(p.id)),
        ),
      ],
      deleteText: c.t("parents.deleteSlip", { title: s.title }),
    };
  },
  form: async (c, id) => {
    const s = id === null ? null : idOf(id) ? await c.store.getSchoolSlip(c.app.id, idOf(id)!) : null;
    if (id !== null && !s) return null;
    const classes = await c.store.listSchoolClasses(c.app.id);
    return {
      values: { title: s?.title ?? "", details: s?.details ?? "", dueOn: s?.dueOn ?? "", audience: s ? slipAudienceValue(s) : "school", feeNote: s?.feeNote ?? "" },
      fields: [
        field.text("title", c.t("parents.slipTitle"), { required: true, max: PARENT_LIMITS.title, hint: c.t("parents.slipTitleExample") }),
        field.long("details", c.t("parents.details"), { max: PARENT_LIMITS.details }),
        field.date("dueOn", c.t("parents.dueOn"), { required: true }),
        field.select("audience", c.t("parents.slipFor"), audienceOptions(c, classes, ["school"])),
        field.text("feeNote", c.t("parents.feeNote"), { max: PARENT_LIMITS.feeNote, hint: c.t("parents.feeNoteHint") }),
      ],
    };
  },
  save: { action: saves(saveSlipAction) },
  remove: { action: deleteSlipAction },
};

// ——— Absence excuses ———

const excuses: Collection = {
  ...SCHOOL_PAGE,
  id: "excuses",
  icon: "event_busy",
  group: "requests",
  label: (c) => c.t("parents.excuses"),
  empty: (c) => c.t("parents.noExcuses"),
  filters: (c) => (["pending", "accepted", "declined", "cancelled"] as const).map((s) => ({ value: s, label: c.t(EXCUSE_KEYS[s]) })),
  list: async (c) => {
    const [all, people, classes] = await Promise.all([c.store.listSchoolExcuses(c.app.id, idOf(c.parent) ? { studentId: idOf(c.parent)! } : undefined), c.store.listSchoolPeople(c.app.id), c.store.listSchoolClasses(c.app.id)]);
    const [person, klass] = [byId(people), names(classes)];
    const waiting = all.filter((e) => e.status === "pending").sort((a, b) => a.startsOn.localeCompare(b.startsOn) || a.id - b.id);
    return [...waiting, ...all.filter((e) => e.status !== "pending")].map((e) => {
      const student = person.get(e.studentId);
      return {
        id: String(e.id),
        title: student?.name ?? "—",
        subtitle: joined(c, [student?.classId ? klass.get(student.classId) : null, c.t("parents.excuseLine", { from: day(c, e.startsOn)!, to: day(c, e.endsOn)!, days: daysBetween(e.startsOn, e.endsOn) })]),
        status: { label: c.t(EXCUSE_KEYS[e.status]), tone: EXCUSE_TONES[e.status] },
        meta: [e.reason, e.file && c.t("parents.document")],
        waiting: e.status === "pending",
        filters: [e.status],
      };
    });
  },
  detail: async (c, id) => {
    const e = idOf(id) ? await c.store.getSchoolExcuse(c.app.id, idOf(id)!) : null;
    if (!e) return null;
    const [student, parent, classes, { timezone }] = await Promise.all([c.store.getSchoolPerson(c.app.id, e.studentId), e.parentId !== null ? c.store.getSchoolPerson(c.app.id, e.parentId) : null, c.store.listSchoolClasses(c.app.id), settingsOf(c)]);
    return {
      title: student?.name ?? "—",
      subtitle: student?.classId ? names(classes).get(student.classId) : null,
      images: [e.file?.kind === "image" ? mediaLink(c.owner.deps.baseUrl, e.file.fileId) : null],
      status: { label: c.t(EXCUSE_KEYS[e.status]), tone: EXCUSE_TONES[e.status] },
      sections: [
        { title: c.t("school.reason"), text: e.reason },
        {
          title: null,
          facts: [
            fact(c.t("phoneSchool.days"), c.t("parents.excuseLine", { from: day(c, e.startsOn)!, to: day(c, e.endsOn)!, days: daysBetween(e.startsOn, e.endsOn) })),
            fileFact(c, c.t("parents.document"), e.file),
            fact(c.t("phoneSchool.parent"), parent?.name),
            fact(c.k("Phone"), parent?.phone, "phone"),
            fact(c.t("phoneSchool.sentAt"), dayTime(c, e.createdAt, timezone)),
          ],
        },
        { title: c.t("phoneSchool.answer"), facts: [fact(c.t(EXCUSE_KEYS[e.status]), e.answeredAt ? c.t("parents.answeredBy", { by: e.answeredBy ?? "—", date: dayTime(c, e.answeredAt, timezone)! }) : null)], text: e.answer },
      ],
      actions:
        e.status === "pending"
          ? [
              { id: "accept", label: c.t("parents.accept"), tone: "primary" as const, fields: [field.long("note", c.t("phoneSchool.noteToParents"), { max: PARENT_LIMITS.answer })] },
              { id: "decline", label: c.t("parents.decline"), tone: "danger" as const, fields: [field.long("note", c.t("phoneSchool.whyDeclined"), { required: true, max: PARENT_LIMITS.answer })] },
            ]
          : [],
    };
  },
  acts: {
    accept: { action: saves(answerExcuseAction), data: (_c, _id, _v, data) => data.set("answer", "accepted") },
    decline: { action: saves(answerExcuseAction), data: (_c, _id, _v, data) => data.set("answer", "declined") },
  },
};

// ——— News ———

const newsFor = (c: Content, a: SchoolAnnouncement, classes: ReadonlyMap<number, string>, people: ReadonlyMap<number, string>) =>
  a.audience === "school" ? c.t("school.everyone") : a.audience === "staff" ? c.t("school.staffOnly") : a.audience === "class" ? c.t("school.wholeClass", { name: classes.get(a.classId ?? 0) ?? "—" }) : c.t("school.familyOf", { name: people.get(a.studentId ?? 0) ?? "—" });
const sampleAction = (c: Content): Action => ({ id: "removeSamples", label: c.t("samples.removeAll"), tone: "danger", confirm: c.t("samples.askTitle") });

const news: Collection = {
  ...SCHOOL_PAGE,
  id: "school-news",
  icon: "campaign",
  group: "content",
  label: (c) => c.t("school.news"),
  addLabel: (c) => c.t("school.postNews"),
  empty: (c) => c.t("school.noNews"),
  head: (c) => samplesIn(c, "school_news"),
  filters: (c) => [
    { value: "school", label: c.t("school.everyone") },
    { value: "class", label: c.t("school.statForClasses") },
    { value: "staff", label: c.t("school.staffOnly") },
  ],
  list: async (c) => {
    const [all, classes, people] = await Promise.all([c.store.listSchoolAnnouncements(c.app.id), c.store.listSchoolClasses(c.app.id), c.store.listSchoolPeople(c.app.id)]);
    const [klass, person] = [names(classes), names(people)];
    return all.map((a) => ({
      id: String(a.id),
      title: a.title,
      subtitle: a.body,
      status: a.sample ? { label: c.t("samples.badge"), tone: "neutral" as const } : null,
      meta: [newsFor(c, a, klass, person), a.teacherId ? person.get(a.teacherId) : c.t("school.fromSchool"), day(c, a.createdAt)],
      filters: [a.audience === "student" ? "class" : a.audience],
    }));
  },
  detail: async (c, id) => {
    const a = (await c.store.listSchoolAnnouncements(c.app.id)).find((x) => x.id === idOf(id));
    if (!a) return null;
    const [classes, people, { timezone }] = await Promise.all([c.store.listSchoolClasses(c.app.id), c.store.listSchoolPeople(c.app.id), settingsOf(c)]);
    return {
      title: a.title,
      subtitle: newsFor(c, a, names(classes), names(people)),
      status: a.sample ? { label: c.t("samples.badge"), tone: "neutral" } : null,
      sections: [
        { title: null, text: a.body },
        { title: null, facts: [fact(c.t("school.newsFor"), newsFor(c, a, names(classes), names(people))), fact(c.t("phoneSchool.writtenBy"), a.teacherId ? names(people).get(a.teacherId) : c.t("school.fromSchool")), fact(c.t("school.posted"), dayTime(c, a.createdAt, timezone))] },
      ],
      actions: a.sample ? [sampleAction(c)] : [],
      canEdit: false,
      deleteText: c.t("school.deleteNews", { title: a.title }),
    };
  },
  form: async (c, id) => {
    if (id !== null) return null;
    const [classes, students] = await Promise.all([c.store.listSchoolClasses(c.app.id), activeStudents(c)]);
    return {
      values: { to: "school", title: "", body: "" },
      fields: [
        field.select("to", c.t("school.newsFor"), [
          { value: "school", label: c.t("school.everyone") },
          { value: "staff", label: c.t("school.staffOnly") },
          ...classes.map((k) => ({ value: `class:${k.id}`, label: c.t("school.wholeClass", { name: k.name }) })),
          ...students.map((s) => ({ value: `student:${s.id}`, label: c.t("school.familyOf", { name: s.name }) })),
        ]),
        field.text("title", c.t("school.title"), { required: true, max: SCHOOL_LIMITS.title }),
        field.long("body", c.t("school.message"), { required: true, max: SCHOOL_LIMITS.body }),
      ],
    };
  },
  save: { action: saves(postSchoolNewsAction) },
  remove: { action: deleteSchoolNewsAction },
  acts: { ...samplesOut("school_news"), removeSamples: { action: removeSamplesAction, data: (_c, _id, _v, data) => data.set("list", "school_news") } },
};

export const SCHOOL_CALENDAR: readonly Collection[] = [calendar];
export const SCHOOL_CHECKIN: readonly Collection[] = [checkin, checkinDates, checkinDays, checkinReport, checkinSheet, checkinGate];
export const SCHOOL_BEHAVIOUR: readonly Collection[] = [behaviour, behaviourKinds, behaviourReport];
export const SCHOOL_FAMILIES: readonly Collection[] = [slips, excuses];
export const SCHOOL_NEWS: readonly Collection[] = [news];
