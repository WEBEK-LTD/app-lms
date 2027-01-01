import { addSchoolFeeAction, cancelSchoolFeeAction, markSchoolFeePaidAction } from "@/app/actions/school";
import {
  addLineAction,
  advancePlanAction,
  answerLineAction,
  deleteAdvanceAction,
  deleteDraftAction,
  finalisePayslipAction,
  giveAdvanceAction,
  lockMonthAction,
  makeSheetsAction,
  recordPaymentAction,
  removePaymentAction,
  removeSalaryAction,
  reopenMonthAction,
  repayAdvanceAction,
  saveSalaryAction,
  savePayslipNoteAction,
} from "@/app/actions/school-salaries";
import type { DashKey } from "@/i18n/dashboard";
import type { SchoolFeeStatus, SchoolPayRecord, SchoolPayslip, SchoolPayslipLine, SchoolPerson, SchoolSalaryAdvance } from "../../../data/types";
import { CATALOG_CURRENCIES, priceInput } from "../../../catalog/money";
import type { FormState } from "../../../forms";
import { advanceBalance, allowancesOf, isMonth, isWorkerRole, leftToPay, monthBefore, monthOpenForSheets, monthTotals, paidState, payslipNumber, payslipsCsv, payslipTotals, SALARY_LIMITS } from "../../../school/salaries";
import { payslipPdfResponse } from "../../../school/salary-pdf";
import { salaryFormValues } from "../../../school/salary-forms";
import { feeReceiptUrl, feeReference } from "../../../school/service";
import { schoolCurrency } from "../../../school/settings";
import { count, day, dayTime, fact, field, idOf, joined, price, saves, section } from "../build";
import type { Action, Collection, Content, Field, Line, Sent, Status, Tone } from "../types";
import { activeStudents, isSchool, monthName, names, SCHOOL_PAGE, settingsOf, todayOf, withEmpty } from "./school-common";
import { csvFile, fileOf, paperFact, privateFile, sheetFact } from "./papers";

/** 315 A school's money: the fees asked of families, and salaries as they are written down by hand (only for those given them in the team). */

// ——— Fees ———

const FEE_KEYS: Record<SchoolFeeStatus, DashKey> = { due: "school.feeDue", paid: "school.feePaid", cancelled: "school.feeCancelled" };
const FEE_TONES: Record<SchoolFeeStatus, Tone> = { due: "warn", paid: "good", cancelled: "neutral" };

const fees: Collection = {
  ...SCHOOL_PAGE,
  id: "fees",
  icon: "payments",
  group: "content",
  label: (c) => c.t("school.fees"),
  addLabel: (c) => c.t("school.addFee"),
  empty: (c) => c.t("school.noFees"),
  filters: (c) => (Object.keys(FEE_KEYS) as SchoolFeeStatus[]).map((s) => ({ value: s, label: c.t(FEE_KEYS[s]) })),
  list: async (c) => {
    const [all, students, classes, settings, today] = await Promise.all([
      c.store.listSchoolFees(c.app.id, idOf(c.parent) ? { studentId: idOf(c.parent)! } : undefined),
      c.store.listSchoolPeople(c.app.id, { role: "student" }),
      c.store.listSchoolClasses(c.app.id),
      settingsOf(c),
      todayOf(c),
    ]);
    const currency = schoolCurrency(settings);
    const student = new Map(students.map((s) => [s.id, s]));
    const klass = names(classes);
    const order: SchoolFeeStatus[] = ["due", "paid", "cancelled"];
    return order.flatMap((status) => all.filter((f) => f.status === status)).map((f) => {
      const who = student.get(f.studentId);
      const late = f.status === "due" && f.dueOn !== null && f.dueOn < today;
      return {
        id: String(f.id),
        title: `${f.title} · ${price(c, f.amountCents, currency)}`,
        subtitle: joined(c, [who?.name ?? "—", who?.classId ? klass.get(who.classId) : null]),
        status: { label: c.t(FEE_KEYS[f.status]), tone: late ? ("bad" as const) : FEE_TONES[f.status] },
        meta: [feeReference(f), f.dueOn && c.t("school.dueOn", { date: day(c, f.dueOn)! }), f.paidAt && c.t(f.paidBy === "card" ? "school.paidByCard" : "school.paidAtSchool", { date: day(c, f.paidAt)! })],
        filters: [f.status],
      };
    });
  },
  detail: async (c, id) => {
    const f = idOf(id) ? await c.store.getSchoolFee(c.app.id, idOf(id)!) : null;
    if (!f) return null;
    const [who, classes, settings] = await Promise.all([c.store.getSchoolPerson(c.app.id, f.studentId), c.store.listSchoolClasses(c.app.id), settingsOf(c)]);
    const parents = (await c.store.listSchoolPeople(c.app.id, { ids: (await c.store.listSchoolFamily(c.app.id, { studentId: f.studentId })).map((l) => l.parentId) })).filter((p) => p.role === "parent");
    return {
      title: f.title,
      subtitle: price(c, f.amountCents, schoolCurrency(settings)),
      status: { label: c.t(FEE_KEYS[f.status]), tone: FEE_TONES[f.status] },
      link: f.status === "paid" && f.receiptCode ? feeReceiptUrl(c.owner.deps.baseUrl, f.receiptCode) : null,
      sections: [
        {
          title: null,
          facts: [
            fact(c.t("parents.student"), who?.name),
            fact(c.t("school.class"), who?.classId ? names(classes).get(who.classId) : null),
            fact(c.t("phoneSchool.sum"), price(c, f.amountCents, schoolCurrency(settings))),
            fact(c.t("phoneSchool.reference"), feeReference(f), "code"),
            fact(c.t("school.due"), day(c, f.dueOn)),
            fact(c.t("phoneSchool.addedOn"), dayTime(c, f.createdAt, settings.timezone)),
            f.paidAt && fact(c.t("school.feePaid"), c.t(f.paidBy === "card" ? "school.paidByCard" : "school.paidAtSchool", { date: dayTime(c, f.paidAt, settings.timezone)! })),
            f.receiptCode !== null && fact(c.t("school.receipt"), feeReceiptUrl(c.owner.deps.baseUrl, f.receiptCode), "link"),
          ],
        },
        { title: c.t("school.parents"), facts: parents.map((p) => (p.phone ? fact(p.name, p.phone, "phone") : fact(p.name, p.email, "email"))) },
      ],
      actions:
        f.status === "due"
          ? [
              { id: "paid", label: c.t("school.markPaid"), tone: "primary", confirm: c.t("school.confirmPaid", { title: f.title, name: who?.name ?? "" }) },
              { id: "cancel", label: c.t("phoneSchool.cancelFee"), tone: "danger", confirm: c.t("school.confirmCancelFee", { title: f.title }) },
            ]
          : [],
      canEdit: false,
    };
  },
  form: async (c, id) => {
    if (id !== null) return null;
    const [classes, students, settings] = await Promise.all([c.store.listSchoolClasses(c.app.id), activeStudents(c), settingsOf(c)]);
    const klass = names(classes);
    return {
      values: { to: idOf(c.parent) ? `student:${c.parent}` : "", title: "", amount: "", dueOn: "" },
      fields: [
        field.select("to", c.t("school.feeFor"), withEmpty(c.t("school.choose"), [...classes.map((k) => ({ value: `class:${k.id}`, label: c.t("school.wholeClass", { name: k.name }) })), ...students.map((s) => ({ value: `student:${s.id}`, label: joined(c, [s.name, s.classId ? klass.get(s.classId) : null]) }))]), { required: true, hint: c.t("school.addFeeIntro") }),
        field.text("title", c.t("school.feeTitle"), { required: true, max: 120, hint: c.t("school.feeTitleExample") }),
        field.money("amount", c.t("phoneSchool.sum"), { required: true, unit: schoolCurrency(settings) }),
        field.date("dueOn", c.t("school.dueOptional")),
      ],
    };
  },
  save: { action: saves(addSchoolFeeAction) },
  acts: { paid: { action: markSchoolFeePaidAction }, cancel: { action: cancelSchoolFeeAction } },
};

// ——— Salaries ———

const SALARY_PAGE = { permission: "salaries", has: isSchool, group: "content" } as const;
const dollars = (cents: number) => (cents / 100).toFixed(2);

const sheetStatus = (c: Content, p: Pick<SchoolPayslip, "status" | "netCents" | "paidCents">): Status => {
  if (p.status === "draft") return { label: c.t("salaries.draft"), tone: "neutral" };
  const state = paidState(p);
  return state === "paid" ? { label: c.t("salaries.paid"), tone: "good" } : state === "part_paid" ? { label: c.t("salaries.partPaid"), tone: "info" } : { label: c.t("salaries.finalUnpaid"), tone: "warn" };
};
const lineLabel = (c: Content, l: SchoolPayslipLine) => (l.source === "absence" ? c.t("salaries.lineAbsence", { count: l.count ?? 0 }) : l.source === "lateness" ? c.t("salaries.lineLateness", { count: l.count ?? 0 }) : l.source === "advance" ? c.t("salaries.lineAdvance") : l.label);
const jobLine = (c: Content, p: { jobTitle?: string | null; department?: string | null; role: string }) => joined(c, [p.jobTitle, p.department]) || c.t(p.role === "teacher" ? "salaries.teacher" : "salaries.staffMember");

/** Money handed over or paid back: the amount, how, the day, a note and a photo of the receipt. */
const payFields = (c: Content, currency: string): Field[] => [
  field.money("amount", c.t("salaries.amount"), { required: true, unit: currency }),
  field.date("paidOn", c.t("salaries.paidOn"), { required: true }),
  field.select("method", c.t("salaries.method"), [
    { value: "cash", label: c.t("salaries.cash") },
    { value: "bank", label: c.t("salaries.bank") },
  ]),
  field.text("note", c.t("salaries.noteOptional"), { max: SALARY_LIMITS.note }),
  field.pictures("receipt", c.t("salaries.receipt"), 1, { hint: c.t("phoneSchool.receiptHint") }),
];
const payValues = async (c: Content, cents: number | null) => ({ amount: cents === null ? "" : dollars(cents), paidOn: await todayOf(c), method: "cash", note: "" });
const receiptOf = (sent: Sent, data: FormData) => {
  const file = sent.pictures.receipt?.added[0];
  if (file) data.set("receipt", file);
};
/** What was paid, and how; its receipt opens with the collection's own file "receipt". */
const recordFacts = async (c: Content, r: SchoolPayRecord, currency: string, timeZone: string) => [
  fact(c.t("salaries.amount"), price(c, r.cents, currency)),
  fact(c.t("salaries.method"), c.t(r.method === "cash" ? "salaries.cash" : "salaries.bank")),
  fact(c.t("salaries.paidOn"), day(c, r.paidOn)),
  fact(c.t("school.note"), r.note),
  fact(c.t("phoneSchool.recordedBy"), joined(c, [r.by, dayTime(c, r.at, timeZone)])),
  await paperFact(c, c.t("school.receipt"), r.receiptAssetId, "receipt"),
];
/** The receipt of the money an entry is about, for those given the salaries. */
const receiptFile = (find: (c: Content, id: string) => Promise<SchoolPayRecord | null | undefined>): NonNullable<Collection["files"]> => ({ receipt: async (c, id) => privateFile(c, (await find(c, id))?.receiptAssetId, "salary_receipt", c.t("school.receipt")) });
const recordLine = (c: Content, r: SchoolPayRecord, currency: string): Line => ({
  title: joined(c, [day(c, r.paidOn), c.t(r.method === "cash" ? "salaries.cash" : "salaries.bank")]),
  detail: joined(c, [c.t("salaries.recordedBy", { by: r.by }), r.note, r.receiptAssetId && c.t("school.receipt")]),
  amount: price(c, r.cents, currency),
});

const workerOf = async (c: Content, id: string | null): Promise<SchoolPerson | null> => {
  const p = idOf(id) ? await c.store.getSchoolPerson(c.app.id, idOf(id)!) : null;
  return p && isWorkerRole(p.role) ? p : null;
};

const salaries: Collection = {
  ...SALARY_PAGE,
  id: "salaries",
  icon: "receipt_long",
  label: (c) => c.t("salaries.title"),
  empty: (c) => c.t("phoneSchool.workersEmpty"),
  filters: (c) => [
    { value: "none", label: c.t("salaries.noSalary") },
    { value: "teacher", label: c.t("school.teachers") },
    { value: "staff", label: c.t("school.staff") },
  ],
  list: async (c) => {
    const [people, all] = await Promise.all([c.store.listSchoolPeople(c.app.id), c.store.listSchoolSalaries(c.app.id)]);
    const salaryOf = new Map(all.map((s) => [s.personId, s]));
    return people
      .filter((p) => isWorkerRole(p.role))
      .sort((a, b) => Number(b.active) - Number(a.active) || a.name.localeCompare(b.name))
      .map((p) => {
        const s = salaryOf.get(p.id);
        const amount = s ? price(c, s.monthlyCents, s.currency)! : "";
        return {
          id: String(p.id),
          title: p.name,
          subtitle: s ? (s.allowances.length ? c.t("salaries.salaryWithAllowances", { amount, allowances: price(c, allowancesOf(s), s.currency)! }) : c.t("salaries.salaryLine", { amount })) : null,
          status: s ? null : { label: c.t("salaries.noSalary"), tone: "warn" as const },
          meta: [jobLine(c, p), !p.active && c.t("salaries.inactive")],
          filters: [p.role, ...(s ? [] : ["none"])],
        };
      });
  },
  detail: async (c, id) => {
    const p = await workerOf(c, id);
    if (!p) return null;
    const [s, advances, payslips] = await Promise.all([c.store.getSchoolSalary(c.app.id, p.id), c.store.listSchoolSalaryAdvances(c.app.id, { personId: p.id }), c.store.listSchoolPayslips(c.app.id, { personId: p.id })]);
    return {
      title: p.name,
      subtitle: jobLine(c, p),
      status: s ? null : { label: c.t("salaries.noSalary"), tone: "warn" },
      sections: [
        {
          title: c.t("salaries.salary"),
          facts: s ? [fact(c.t("salaries.monthly"), price(c, s.monthlyCents, s.currency)), ...s.allowances.map((a) => fact(a.name, price(c, a.cents, s.currency))), fact(c.t("school.note"), s.note)] : [],
          text: s ? c.t("salaries.changedBy", { by: s.updatedBy ?? "—", date: day(c, s.updatedAt)! }) : null,
        },
        { title: c.t("salaries.advances"), lines: advances.map((a) => ({ title: price(c, a.amountCents, a.currency)!, detail: advanceLine(c, a, payslips), amount: day(c, a.given.paidOn) })) },
        { title: c.t("salaries.payslips"), lines: payslips.map((x) => ({ title: monthName(c, x.month), detail: sheetStatus(c, x).label, amount: price(c, x.netCents, x.currency) })) },
      ],
      actions: s ? [{ id: "remove", label: c.t("salaries.removeSalary"), tone: "danger", confirm: c.t("salaries.removeSalaryHint") }] : [],
      children: [
        { collection: "salary-advances", label: c.t("salaries.advances"), count: advances.length },
        { collection: "payslips", label: c.t("salaries.payslips"), count: payslips.length },
      ],
    };
  },
  form: async (c, id) => {
    const p = id ? await workerOf(c, id) : null;
    if (!p) return null;
    const [s, settings] = await Promise.all([c.store.getSchoolSalary(c.app.id, p.id), settingsOf(c)]);
    const { monthly, currency, note } = salaryFormValues(s, schoolCurrency(settings));
    return {
      values: { monthly: monthly!, currency: currency!, note: note! },
      rows: { allowances: (s?.allowances ?? []).map((a) => ({ name: a.name, amount: priceInput(a.cents, s!.currency) })) },
      fields: [
        field.money("monthly", c.t("salaries.monthly"), { required: true, hint: c.t("salaries.salaryIntro") }),
        field.select("currency", c.t("salaries.currency"), CATALOG_CURRENCIES.map((value) => ({ value, label: value }))),
        field.rows("allowances", c.t("salaries.allowances"), [field.text("name", c.t("phoneSchool.allowance"), { required: true, max: SALARY_LIMITS.name, hint: c.t("salaries.allowanceExample") }), field.money("amount", c.t("salaries.amount"), { required: true })], SALARY_LIMITS.allowances),
        field.text("note", c.t("salaries.noteOptional"), { max: SALARY_LIMITS.note }),
      ],
    };
  },
  save: {
    action: saves(saveSalaryAction),
    data: (_c, sent, id, data) => {
      data.set("personId", id ?? "");
      (sent.rows.allowances ?? []).forEach((r, i) => {
        data.set(`allowanceName${i + 1}`, r.name ?? "");
        data.set(`allowanceAmount${i + 1}`, r.amount ?? "");
      });
    },
  },
  acts: { remove: { action: saves(removeSalaryAction), data: (_c, id, _v, data) => data.set("personId", id) } },
};

function advanceLine(c: Content, a: SchoolSalaryAdvance, payslips: readonly SchoolPayslip[]): string {
  const b = advanceBalance(a, payslips);
  const money = (cents: number) => price(c, cents, a.currency)!;
  return b.left > 0 ? c.t("salaries.advanceLine", { instalment: money(a.instalmentCents), from: monthName(c, a.startsMonth), taken: money(b.fromPayslips + b.repaid), left: money(b.left) }) : c.t("salaries.advanceDone");
}

/** The first month it is taken back from: a year back to two years ahead, and the one saved. */
const planFields = async (c: Content, currency: string, saved?: string): Promise<Field[]> => {
  const last = monthBefore((await todayOf(c)).slice(0, 7), -24);
  const months = Array.from({ length: 37 }, (_, i) => monthBefore(last, 36 - i));
  if (saved && !months.includes(saved)) months.unshift(saved);
  return [
    field.money("instalment", c.t("salaries.instalment"), { required: true, unit: currency, hint: c.t("salaries.instalmentHint", { currency }) }),
    field.select("startsMonth", c.t("salaries.startsMonth"), months.map((value) => ({ value, label: monthName(c, value) })), { required: true }),
  ];
};

const advances: Collection = {
  ...SALARY_PAGE,
  id: "salary-advances",
  icon: "payments",
  parent: "salaries",
  label: (c) => c.t("salaries.advances"),
  addLabel: (c) => c.t("salaries.giveAdvance"),
  empty: (c) => c.t("salaries.noAdvances"),
  list: async (c) => {
    const p = await workerOf(c, c.parent);
    if (!p) return [];
    const [all, payslips] = await Promise.all([c.store.listSchoolSalaryAdvances(c.app.id, { personId: p.id }), c.store.listSchoolPayslips(c.app.id, { personId: p.id })]);
    return all.map((a) => ({
      id: String(a.id),
      title: price(c, a.amountCents, a.currency)!,
      subtitle: advanceLine(c, a, payslips),
      status: advanceBalance(a, payslips).left > 0 ? { label: price(c, advanceBalance(a, payslips).left, a.currency)!, tone: "warn" as const } : { label: c.t("salaries.paid"), tone: "good" as const },
      meta: [day(c, a.given.paidOn), c.t(a.given.method === "cash" ? "salaries.cash" : "salaries.bank")],
    }));
  },
  detail: async (c, id) => {
    const a = idOf(id) ? await c.store.getSchoolSalaryAdvance(c.app.id, idOf(id)!) : null;
    if (!a) return null;
    const [payslips, { timezone }] = await Promise.all([c.store.listSchoolPayslips(c.app.id, { personId: a.personId }), settingsOf(c)]);
    const b = advanceBalance(a, payslips);
    const money = (cents: number) => price(c, cents, a.currency);
    const used = a.repayments.length > 0 || b.fromPayslips > 0;
    return {
      title: money(a.amountCents)!,
      subtitle: a.personName,
      status: b.left > 0 ? { label: `${c.t("phoneSchool.left")} ${money(b.left)}`, tone: "warn" } : { label: c.t("salaries.paid"), tone: "good" },
      sections: [
        { title: c.t("phoneSchool.given"), facts: await recordFacts(c, a.given, a.currency, timezone) },
        { title: c.t("salaries.instalment"), facts: [fact(c.t("salaries.instalment"), money(a.instalmentCents)), fact(c.t("salaries.startsMonth"), monthName(c, a.startsMonth)), fact(c.t("salaries.advance"), money(b.fromPayslips)), fact(c.t("salaries.repay"), money(b.repaid)), fact(c.t("phoneSchool.left"), money(b.left))] },
        { title: c.t("salaries.repay"), lines: a.repayments.map((r) => recordLine(c, r, a.currency)) },
      ],
      children: [{ collection: "advance-repayments", label: c.t("salaries.repay"), count: a.repayments.length }],
      canEdit: b.left > 0,
      canDelete: !used,
      deleteText: c.t("salaries.removeAdvanceHint"),
    };
  },
  // A new one is written with how it was handed over; one there changes its monthly part.
  form: async (c, id) => {
    if (id !== null) {
      const a = idOf(id) ? await c.store.getSchoolSalaryAdvance(c.app.id, idOf(id)!) : null;
      return a && { values: { instalment: dollars(a.instalmentCents), startsMonth: a.startsMonth }, fields: await planFields(c, a.currency, a.startsMonth) };
    }
    const p = await workerOf(c, c.parent);
    const s = p ? await c.store.getSchoolSalary(c.app.id, p.id) : null;
    const currency = s?.currency ?? schoolCurrency(await settingsOf(c));
    return p && { values: { ...(await payValues(c, null)), instalment: "", startsMonth: (await todayOf(c)).slice(0, 7) }, fields: [...payFields(c, currency), ...section(c.t("phoneSchool.takenBack"), await planFields(c, currency))] };
  },
  save: {
    action: (data) => (data.get("id") ? advancePlanAction({}, data) : giveAdvanceAction({}, data)),
    data: (c, sent, _id, data) => {
      data.set("personId", c.parent ?? "");
      receiptOf(sent, data);
    },
  },
  files: receiptFile(async (c, id) => (idOf(id) ? await c.store.getSchoolSalaryAdvance(c.app.id, idOf(id)!) : null)?.given),
  remove: { action: saves(deleteAdvanceAction) },
};

const repayments: Collection = {
  ...SALARY_PAGE,
  id: "advance-repayments",
  icon: "payments",
  parent: "salary-advances",
  label: (c) => c.t("salaries.repay"),
  addLabel: (c) => c.t("salaries.recordRepay"),
  empty: (c) => c.t("salaries.noPayments"),
  list: async (c) => {
    const a = idOf(c.parent) ? await c.store.getSchoolSalaryAdvance(c.app.id, idOf(c.parent)!) : null;
    return (a?.repayments ?? []).map((r) => ({ id: r.id, title: price(c, r.cents, a!.currency)!, subtitle: recordLine(c, r, a!.currency).title, meta: [r.note, c.t("salaries.recordedBy", { by: r.by })] }));
  },
  detail: async (c, id) => {
    const a = idOf(c.parent) ? await c.store.getSchoolSalaryAdvance(c.app.id, idOf(c.parent)!) : null;
    const r = a?.repayments.find((x) => x.id === id);
    return a && r ? { title: price(c, r.cents, a.currency)!, subtitle: a.personName, sections: [{ title: null, facts: await recordFacts(c, r, a.currency, (await settingsOf(c)).timezone) }], canEdit: false } : null;
  },
  files: receiptFile(async (c, id) => (idOf(c.parent) ? await c.store.getSchoolSalaryAdvance(c.app.id, idOf(c.parent)!) : null)?.repayments.find((x) => x.id === id)),
  form: async (c, id) => {
    const a = id === null && idOf(c.parent) ? await c.store.getSchoolSalaryAdvance(c.app.id, idOf(c.parent)!) : null;
    if (!a) return null;
    const { left } = advanceBalance(a, await c.store.listSchoolPayslips(c.app.id, { personId: a.personId }));
    return { values: await payValues(c, left), fields: payFields(c, a.currency) };
  },
  save: {
    action: saves(repayAdvanceAction),
    data: (c, sent, _id, data) => {
      data.set("id", c.parent ?? "");
      receiptOf(sent, data);
    },
  },
};

/** The months sheets can be made for: this one and two years back. */
const openMonths = async (c: Content) => {
  const current = (await todayOf(c)).slice(0, 7);
  return Array.from({ length: SALARY_LIMITS.monthsBack + 1 }, (_, i) => monthBefore(current, i));
};

const salaryMonths: Collection = {
  ...SALARY_PAGE,
  id: "salary-months",
  icon: "calendar_month",
  label: (c) => c.t("phoneSchool.salaryMonths"),
  list: async (c) => {
    const [months, all] = await Promise.all([openMonths(c), c.store.listSchoolPayslips(c.app.id)]);
    return Promise.all(
      months.map(async (month) => {
        const sheets = all.filter((p) => p.month === month);
        const row = await c.store.getSchoolSalaryMonth(c.app.id, month);
        const waiting = sheets.reduce((n, p) => n + p.lines.filter((l) => l.status === "suggested").length, 0);
        return {
          id: month,
          title: monthName(c, month),
          subtitle: sheets.length ? totalsLines(c, sheets).join("\n") : c.t("salaries.noSheets"),
          status: row?.lockedAt ? { label: c.t("phoneSchool.locked"), tone: "good" as const } : sheets.length ? { label: c.t("salaries.draft"), tone: "neutral" as const } : null,
          meta: [waiting && !row?.lockedAt ? c.t("salaries.toAnswer", { count: waiting }) : null],
          words: [month],
        };
      }),
    );
  },
  detail: async (c, id) => {
    if (!isMonth(id) || !monthOpenForSheets(id, (await todayOf(c)).slice(0, 7))) return null;
    const [sheets, row] = await Promise.all([c.store.listSchoolPayslips(c.app.id, { month: id }), c.store.getSchoolSalaryMonth(c.app.id, id)]);
    const locked = row?.lockedAt ?? null;
    return {
      title: c.t("salaries.monthSheets", { month: monthName(c, id) }),
      status: locked ? { label: c.t("phoneSchool.locked"), tone: "good" } : null,
      sections: [
        { title: null, text: locked ? c.t("salaries.lockedIntro", { by: row?.lockedBy ?? "—", date: day(c, locked)! }) : `${c.t("salaries.byHand")}\n\n${c.t(sheets.length ? "salaries.lockHint" : "salaries.sheetsIntro")}` },
        ...monthTotals(sheets).map((t) => {
          const money = (cents: number) => price(c, cents, t.currency);
          return { title: t.currency, facts: [fact(c.t("salaries.people"), count(c, t.people)), fact(c.t("salaries.gross"), money(t.gross)), fact(c.t("salaries.deductions"), money(t.deductions + t.advances)), fact(c.t("salaries.net"), money(t.net)), fact(c.t("salaries.colPaid"), money(t.paid)), fact(c.t("salaries.statLeft"), money(t.left))] };
        }),
        ...(sheets.length ? [{ title: null, facts: [sheetFact(c, `salaries-${id}.csv`)] }] : []),
        { title: c.t("salaries.payslips"), lines: sheets.map((p) => ({ title: p.personName, detail: joined(c, [jobLine(c, p), sheetStatus(c, p).label]), amount: price(c, p.netCents, p.currency) })) },
      ],
      actions: [
        ...(locked ? [] : [{ id: "make", label: c.t(sheets.length ? "salaries.makeAgain" : "salaries.make"), tone: "primary" as const }]),
        ...(locked ? [{ id: "reopen", label: c.t("salaries.reopen") }] : sheets.length ? [{ id: "lock", label: c.t("salaries.lock"), confirm: c.t("salaries.lockHint") }] : []),
      ],
      children: [{ collection: "payslips", label: c.t("salaries.payslips"), count: sheets.length }],
    };
  },
  files: { csv: async (c, id) => (isMonth(id) ? csvFile(`salaries-${id}.csv`, payslipsCsv(await c.store.listSchoolPayslips(c.app.id, { month: id }), c.k)) : null) },
  acts: Object.fromEntries(
    (
      [
        ["make", makeSheetsAction],
        ["lock", lockMonthAction],
        ["reopen", reopenMonthAction],
      ] as [string, (previous: FormState, data: FormData) => Promise<FormState>][]
    ).map(([name, action]) => [name, { action: saves(action), data: (_c: Content, id: string, _v: unknown, data: FormData) => data.set("month", id) }]),
  ),
};

const totalsLines = (c: Content, sheets: readonly SchoolPayslip[]) =>
  monthTotals(sheets).map((t) => {
    const money = (cents: number) => price(c, cents, t.currency)!;
    return c.t("salaries.totalsLine", { people: t.people, gross: money(t.gross), deductions: money(t.deductions + t.advances), net: money(t.net), paid: money(t.paid), left: money(t.left) });
  });

const payslipOf = async (c: Content, id: string | null) => (idOf(id) ? await c.store.getSchoolPayslip(c.app.id, idOf(id)!) : null);
const isLocked = async (c: Content, month: string) => Boolean((await c.store.getSchoolSalaryMonth(c.app.id, month))?.lockedAt);

/** The payslips of a month or of a person, when opened from one. */
const payslips: Collection = {
  ...SALARY_PAGE,
  id: "payslips",
  icon: "receipt_long",
  label: (c) => c.t("salaries.payslips"),
  empty: (c) => c.t("salaries.noPayslips"),
  filters: async (c) => [
    { value: "answer", label: c.t("phoneSchool.toAnswer") },
    { value: "draft", label: c.t("salaries.draft") },
    { value: "unpaid", label: c.t("salaries.statLeft") },
    { value: "paid", label: c.t("salaries.paid") },
    ...(c.parent ? [] : (await openMonths(c)).slice(0, 12).map((m) => ({ value: m, label: monthName(c, m) }))),
  ],
  list: async (c) => {
    const all = await c.store.listSchoolPayslips(c.app.id, isMonth(c.parent) ? { month: c.parent } : idOf(c.parent) ? { personId: idOf(c.parent)! } : undefined);
    return [...all]
      .sort((a, b) => b.month.localeCompare(a.month) || a.personName.localeCompare(b.personName))
      .map((p) => {
        const waiting = p.status === "draft" ? p.lines.filter((l) => l.status === "suggested").length : 0;
        return {
          id: String(p.id),
          title: p.personName,
          subtitle: joined(c, [monthName(c, p.month), jobLine(c, p)]),
          status: sheetStatus(c, p),
          meta: [`${c.t("salaries.colNet")} ${price(c, p.netCents, p.currency)}`, `${c.t("salaries.colPaid")} ${price(c, p.paidCents, p.currency)}`, waiting ? c.t("salaries.toAnswer", { count: waiting }) : null],
          filters: [p.month, ...(p.status === "draft" ? ["draft"] : [paidState(p) === "paid" ? "paid" : "unpaid"]), ...(waiting ? ["answer"] : [])],
          words: [payslipNumber(p)],
        };
      });
  },
  detail: async (c, id) => {
    const p = await payslipOf(c, id);
    if (!p) return null;
    const [locked, { timezone }] = [await isLocked(c, p.month), await settingsOf(c)];
    const editable = p.status === "draft" && !locked;
    const totals = payslipTotals(p);
    const money = (cents: number) => price(c, cents, p.currency)!;
    const left = leftToPay(p);
    const a = p.attendance;
    const lines = [...p.lines.filter((l) => l.kind === "bonus"), ...p.lines.filter((l) => l.kind !== "bonus")];
    return {
      title: c.t("salaries.payslipOf", { name: p.personName, month: monthName(c, p.month) }),
      subtitle: joined(c, [payslipNumber(p), jobLine(c, p)]),
      status: sheetStatus(c, p),
      sections: [
        {
          title: null,
          text: [p.finalAt ? c.t("salaries.finalBy", { by: p.finalBy ?? "—", date: day(c, p.finalAt)! }) : null, p.status === "draft" ? c.t(locked ? "salaries.monthIsLocked" : "salaries.draftHint") : null, a ? c.t("salaries.daysLine", { working: a.workingDays, present: a.present, absent: a.absent, late: a.late, early: a.leftEarly, leave: a.leave, excused: a.excused }) : c.t("salaries.noDays")].filter(Boolean).join("\n"),
        },
        {
          title: c.t("salaries.sheet"),
          lines: [{ title: c.t("salaries.base"), amount: money(p.baseCents) }, ...p.allowances.map((x) => ({ title: x.name, detail: c.t("salaries.allowance"), amount: `+${money(x.cents)}` })), ...lines.map((l) => ({ title: lineLabel(c, l), detail: lineDetail(c, p, l), amount: `${l.kind === "bonus" ? "+" : "−"}${money(l.cents)}` }))],
        },
        { title: null, facts: [fact(c.t("salaries.gross"), money(totals.gross)), fact(c.t("salaries.deductions"), `−${money(totals.deductions + totals.advances)}`), fact(c.t("salaries.net"), money(p.netCents)), fact(c.t("salaries.colPaid"), money(p.paidCents)), fact(c.t("salaries.statLeft"), money(left))] },
        { title: c.t("school.note"), text: p.note },
        { title: c.t("salaries.payments"), text: p.payments.length ? null : c.t("salaries.noPayments"), lines: p.payments.map((r) => recordLine(c, r, p.currency)) },
        { title: null, facts: [fact(c.t("phoneSchool.madeOn"), dayTime(c, p.createdAt, timezone)), sheetFact(c, `${payslipNumber(p)}.pdf`, "pdf", c.t("salaries.payslips"))] },
      ],
      actions: editable
        ? [
            { id: "finalise", label: c.t("salaries.finalise"), tone: "primary", confirm: c.t("phoneSchool.finaliseConfirm") },
            { id: "note", label: c.t("salaries.payslipNote"), fields: [field.long("note", c.t("salaries.payslipNote"), { max: SALARY_LIMITS.note })], values: { note: p.note ?? "" } },
          ]
        : [],
      children: [
        { collection: "payslip-lines", label: c.t("phoneSchool.payslipLines"), count: p.lines.length },
        { collection: "payslip-payments", label: c.t("salaries.payments"), count: p.payments.length },
      ],
      // Only a draft goes.
      canDelete: editable,
      deleteText: c.t("salaries.deleteDraft"),
    };
  },
  files: {
    pdf: async (c, id) => {
      const p = await payslipOf(c, id);
      return p && fileOf(await payslipPdfResponse({ lang: c.lang, app: c.app, payslip: p }, "attachment"));
    },
  },
  remove: { action: saves(deleteDraftAction) },
  acts: { finalise: { action: saves(finalisePayslipAction) }, note: { action: saves(savePayslipNoteAction) } },
};

const LINE_KIND: Record<SchoolPayslipLine["kind"], DashKey> = { bonus: "salaries.bonus", deduction: "salaries.deduction", advance: "salaries.advance" };
const LINE_SOURCE: Record<SchoolPayslipLine["source"], DashKey | null> = { office: null, absence: "salaries.fromAbsences", lateness: "salaries.fromLateness", advance: "salaries.fromAdvance" };
const lineDetail = (c: Content, p: SchoolPayslip, l: SchoolPayslipLine) =>
  joined(c, [
    c.t(LINE_KIND[l.kind]),
    LINE_SOURCE[l.source] && c.t(LINE_SOURCE[l.source]!),
    l.suggestedCents !== null && l.suggestedCents !== l.cents && l.status === "accepted" && c.t("salaries.suggestedWas", { amount: price(c, l.suggestedCents, p.currency)! }),
    l.status === "suggested" ? c.t("salaries.suggested") : l.status === "dismissed" ? c.t("salaries.dismissed") : null,
  ]);
const lineStatus = (c: Content, l: SchoolPayslipLine): Status | null => (l.status === "suggested" ? { label: c.t("salaries.suggested"), tone: "warn" } : l.status === "dismissed" ? { label: c.t("salaries.dismissed"), tone: "neutral" } : null);

const payslipLines: Collection = {
  ...SALARY_PAGE,
  id: "payslip-lines",
  icon: "list_alt",
  parent: "payslips",
  label: (c) => c.t("phoneSchool.payslipLines"),
  addLabel: (c) => c.t("salaries.addLine"),
  list: async (c) => {
    const p = await payslipOf(c, c.parent);
    return (p?.lines ?? []).map((l) => ({ id: l.id, title: lineLabel(c, l), subtitle: `${l.kind === "bonus" ? "+" : "−"}${price(c, l.cents, p!.currency)}`, status: lineStatus(c, l), meta: [lineDetail(c, p!, l)], waiting: p!.status === "draft" && l.status === "suggested" }));
  },
  detail: async (c, id) => {
    const p = await payslipOf(c, c.parent);
    const l = p?.lines.find((x) => x.id === id);
    if (!p || !l) return null;
    const editable = p.status === "draft" && l.status !== "dismissed" && !(await isLocked(c, p.month));
    const actions: Action[] = editable
      ? [
          { id: "accept", label: c.t(l.status === "suggested" ? "salaries.accept" : "salaries.change"), tone: "primary", fields: [field.money("amount", c.t("salaries.amount"), { required: true, unit: p.currency })], values: { amount: dollars(l.cents) } },
          { id: "dismiss", label: c.t(l.source === "office" ? "salaries.removeLine" : "salaries.dismiss"), tone: "danger" },
        ]
      : [];
    return {
      title: lineLabel(c, l),
      subtitle: `${l.kind === "bonus" ? "+" : "−"}${price(c, l.cents, p.currency)}`,
      status: lineStatus(c, l),
      sections: [{ title: null, facts: [fact(c.t("salaries.lineKind"), c.t(LINE_KIND[l.kind])), fact(c.t("salaries.amount"), price(c, l.cents, p.currency)), fact(c.t("phoneSchool.why"), LINE_SOURCE[l.source] ? c.t(LINE_SOURCE[l.source]!) : null), fact(c.t("salaries.suggested"), price(c, l.suggestedCents, p.currency))] }],
      actions,
      canEdit: false,
    };
  },
  form: async (c, id) => {
    const p = id === null ? await payslipOf(c, c.parent) : null;
    if (!p) return null;
    return {
      values: { kind: "bonus", label: "", amount: "" },
      fields: [
        field.select("kind", c.t("salaries.lineKind"), [
          { value: "bonus", label: c.t("salaries.bonus") },
          { value: "deduction", label: c.t("salaries.deduction") },
        ]),
        field.text("label", c.t("salaries.lineFor"), { required: true, max: SALARY_LIMITS.label, hint: c.t("salaries.lineExample") }),
        field.money("amount", c.t("salaries.amount"), { required: true, unit: p.currency }),
      ],
    };
  },
  save: { action: saves(addLineAction), data: (c, _sent, _id, data) => data.set("id", c.parent ?? "") },
  acts: Object.fromEntries(
    (["accept", "dismiss"] as const).map((answer) => [
      answer,
      {
        action: saves(answerLineAction),
        data: (c: Content, id: string, _v: unknown, data: FormData) => {
          data.set("id", c.parent ?? "");
          data.set("line", id);
          data.set("answer", answer);
        },
      },
    ]),
  ),
};

const payslipPayments: Collection = {
  ...SALARY_PAGE,
  id: "payslip-payments",
  icon: "payments",
  parent: "payslips",
  label: (c) => c.t("salaries.payments"),
  addLabel: (c) => c.t("salaries.recordPayment"),
  empty: (c) => c.t("salaries.noPayments"),
  list: async (c) => {
    const p = await payslipOf(c, c.parent);
    return (p?.payments ?? []).map((r) => ({ id: r.id, title: price(c, r.cents, p!.currency)!, subtitle: recordLine(c, r, p!.currency).title, meta: [r.note, c.t("salaries.recordedBy", { by: r.by })] }));
  },
  detail: async (c, id) => {
    const p = await payslipOf(c, c.parent);
    const r = p?.payments.find((x) => x.id === id);
    return p && r ? { title: price(c, r.cents, p.currency)!, subtitle: joined(c, [p.personName, monthName(c, p.month)]), sections: [{ title: null, facts: await recordFacts(c, r, p.currency, (await settingsOf(c)).timezone) }], canEdit: false, deleteText: c.t("phoneSchool.removePayment") } : null;
  },
  files: receiptFile(async (c, id) => (await payslipOf(c, c.parent))?.payments.find((x) => x.id === id)),
  form: async (c, id) => {
    const p = id === null ? await payslipOf(c, c.parent) : null;
    if (!p) return null;
    const fields = payFields(c, p.currency);
    return { values: await payValues(c, leftToPay(p)), fields: p.status === "draft" ? [{ ...fields[0]!, hint: c.t("salaries.payFinalises") }, ...fields.slice(1)] : fields };
  },
  save: {
    action: saves(recordPaymentAction),
    data: (c, sent, _id, data) => {
      data.set("id", c.parent ?? "");
      receiptOf(sent, data);
    },
  },
  remove: {
    action: saves(removePaymentAction),
    data: (c, id, data) => {
      data.set("id", c.parent ?? "");
      data.set("payment", id);
    },
  },
};

export const SCHOOL_FEES: readonly Collection[] = [fees];
export const SCHOOL_SALARIES: readonly Collection[] = [salaries, advances, repayments, salaryMonths, payslips, payslipLines, payslipPayments];
