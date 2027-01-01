import type { App, SchoolClass, SchoolFileRef, SchoolPerson, SchoolSettings } from "../../../data/types";
import { timeOf, utcToLocal } from "../../../bookings/time";
import type { FormState } from "../../../forms";
import { mediaLink } from "../../../media/files";
import { schoolToday } from "../../../school/service";
import { schoolSettingsOf } from "../../../school/settings";
import type { DashKey } from "@/i18n/dashboard";
import { formatDate } from "@/i18n/format";
import { fact, field } from "../build";
import type { Collection, Content, Fact, Option } from "../types";

/** 315 What the collections of a school share: its settings and its day, its classes and people, and a page that takes rows from a sheet. */

export const isSchool = (app: App) => app.connector?.kind === "school";
/** Most of a school's pages are its settings' (owners and managers), as in the dashboard. */
export const SCHOOL_PAGE = { permission: "settings", has: isSchool } as const;

export const settingsOf = async (c: Content): Promise<SchoolSettings> => schoolSettingsOf(await c.store.getSchoolSettings(c.app.id), c.app);
export const todayOf = async (c: Content): Promise<string> => schoolToday(await settingsOf(c), c.now);

export const WEEKDAYS: readonly DashKey[] = ["school.mon", "school.tue", "school.wed", "school.thu", "school.fri", "school.sat", "school.sun"];
export const weekday = (c: Content, day: number): string => c.t(WEEKDAYS[day - 1]!);
/** `<prefix>1` (Monday) to `<prefix>7` as boxes under one title. */
export const dayBoxes = (c: Content, name: string, prefix: string, label: string) =>
  field.checks(
    name,
    label,
    WEEKDAYS.map((key, i) => ({ value: `${prefix}${i + 1}`, label: c.t(key) })),
  );

export const named = <T extends { id: number; name: string }>(list: readonly T[]): Option[] => list.map((x) => ({ value: String(x.id), label: x.name }));
/** A choice that can be left empty. */
export const withEmpty = (label: string, options: Option[]): Option[] => [{ value: "", label }, ...options];
export const names = (list: readonly { id: number; name: string }[]): Map<number, string> => new Map(list.map((x) => [x.id, x.name]));
export const byId = <T extends { id: number }>(list: readonly T[]): Map<number, T> => new Map(list.map((x) => [x.id, x]));

export const activeStudents = async (c: Content, classId?: number): Promise<SchoolPerson[]> => (await c.store.listSchoolPeople(c.app.id, { role: "student", ...(classId === undefined ? {} : { classId }) })).filter((s) => s.active);

/** Whom something is for: a grade or a class, with the whole school and the staff when it can be. */
export function audienceOptions(c: Content, classes: readonly SchoolClass[], first: ("school" | "staff")[] = []): Option[] {
  const grades = [...new Set(classes.map((k) => k.grade).filter((g): g is string => g !== null))];
  return [
    ...first.map((value) => ({ value, label: c.t(value === "school" ? "schoolLife.forSchool" : "schoolLife.forStaff") })),
    ...grades.map((grade) => ({ value: `grade:${grade}`, label: c.t("schoolLife.forGrade", { grade }) })),
    ...classes.map((k) => ({ value: `class:${k.id}`, label: c.t("schoolLife.forClass", { name: k.name }) })),
  ];
}

export function audienceLabel(c: Content, item: { audience: string; grade: string | null; classId: number | null }, classes: ReadonlyMap<number, string>): string {
  if (item.audience === "school") return c.t("schoolLife.forSchool");
  if (item.audience === "staff") return c.t("schoolLife.forStaff");
  if (item.audience === "grade") return c.t("schoolLife.forGrade", { grade: item.grade ?? "—" });
  return c.t("schoolLife.forClass", { name: classes.get(item.classId ?? 0) ?? "—" });
}

/** A file of the school's Media library, to open. */
export const fileFact = (c: Content, label: string, file: SchoolFileRef | null | undefined): Fact | null => (file ? fact(`${label}: ${file.name}`, mediaLink(c.owner.deps.baseUrl, file.fileId), "link") : null);

export const clock = (at: Date | null | undefined, timeZone: string): string | null => (at ? utcToLocal(at, timeZone).time : null);
export const minute = (m: number | null | undefined): string | null => (m === null || m === undefined ? null : timeOf(m));
export const span = (from: number, to: number): string => `${timeOf(from)}–${timeOf(to)}`;

/** A student's report cards: the term's (or the year's so far) and each of the last twelve months. */
export const REPORT_PERIODS = 13;

/** The month a date is in and those before it, as "2026-11". */
export function monthsBack(today: string, count: number): string[] {
  const [y, m] = today.split("-").map(Number) as [number, number];
  return Array.from({ length: count }, (_, i) => new Date(Date.UTC(y, m - 1 - i, 1)).toISOString().slice(0, 7));
}

/** "November 2026" in the person's language. */
export const monthName = (c: Content, month: string): string => formatDate(c.lang, new Date(`${month}-01T00:00:00Z`), { month: "long", year: "numeric", timeZone: "UTC" });

/** Text in an ID: a grade's own name. */
export const packed = (text: string): string => Buffer.from(text, "utf8").toString("base64url");
export const unpacked = (text: string): string => Buffer.from(text, "base64url").toString("utf8");

/**
 * Entries from a sheet: its file, or the rows pasted on the phone, which go
 * to the dashboard's own import as the file it reads. Lines it couldn't take are said under
 * what was added, as the dashboard lists them.
 */
export function importPage(page: Pick<Collection, "id" | "icon"> & Partial<Pick<Collection, "shown">> & { label: DashKey; intro: DashKey; example: string; action: (previous: FormState, data: FormData) => Promise<FormState> }): Collection {
  const { label, intro, example, action, ...rest } = page;
  return {
    ...SCHOOL_PAGE,
    ...rest,
    group: "settings",
    single: true,
    label: (c) => c.t(label),
    form: async (c) => ({ values: { rows: "" }, fields: [field.file("file", c.t("school.csvFile"), { accept: [".csv"], max: 2, hint: `${c.t(intro)}\n\n${example}` }), field.long("rows", c.t("phoneSchool.rows"), { max: 200_000, ...(c.old ? { required: true, hint: `${c.t(intro)}\n\n${example}` } : {}) })] }),
    save: {
      action: async (data, owner) => {
        const chosen = data.get("file");
        const rows = String(data.get("rows") ?? "").trim();
        if (!(chosen instanceof File) && !rows) return { errors: { rows: "Paste the rows first, with the names of the columns above them." } };
        const sheet = new FormData();
        sheet.set("file", chosen instanceof File ? chosen : new File([rows], "rows.csv", { type: "text/csv" }));
        const state = await action({}, sheet);
        const problems = Object.entries(state.errors ?? {});
        if (state.ok && problems.length) return { ok: true, message: [state.message ?? "", ...problems.map(([, text]) => text)].map((text) => owner.k(text)).join("\n") };
        if (state.errors?.file) return { errors: { [chosen instanceof File ? "file" : "rows"]: state.errors.file } };
        return state.ok || !problems.length ? state : { errors: { [chosen instanceof File ? "file" : "rows"]: problems.map(([, text]) => owner.k(text)).join("\n") } };
      },
    },
  };
}
