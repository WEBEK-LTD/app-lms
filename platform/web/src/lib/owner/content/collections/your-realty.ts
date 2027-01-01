import { importRealtyLeadsAction, importRealtyUnitsAction, saveRealtySettingsAction, type ImportReport, type RealtyReply } from "@/app/actions/realty";
import type { DashKey, DashT } from "@/i18n/dashboard";
import { LANG_INFO } from "@/i18n/config";
import type { FormState } from "../../../forms";
import { isRealty, realtyPeople, settingsOf } from "../../../realty/access";
import { getRealtyStore } from "../../../realty/store/server";
import { REALTY_ASSIGN } from "../../../realty/types";
import type { OwnerContext } from "../../http";
import { field, options, section } from "../build";
import { clientContextOf } from "../run";
import type { Act, Collection, Content, Section } from "../types";
import { currencies, zones } from "./book-shared";
import { samplesIn, samplesOut } from "./papers";
import { may, note, on } from "./your-people-kit";

/** 326 What the phone's own real estate screens don't have (Dashboard › Real estate): the office's settings, and its units and clients from a file. */

const word = (data: FormData, name: string): string => {
  const value = data.get(name);
  return typeof value === "string" ? value : "";
};
const ticked = (data: FormData, name: string) => word(data, name) === "on";
const why = (t: DashT, reason: string) => t(`realty.why_${reason}` as DashKey);

// The office

const WEEK = [0, 1, 2, 3, 4, 5, 6];
const weekday = (c: Content, n: number) => new Intl.DateTimeFormat(LANG_INFO[c.lang].intl, { weekday: "long", timeZone: "UTC" }).format(new Date(Date.UTC(2026, 0, 4 + n)));
const PLAIN = ["name", "address", "city", "phone", "whatsapp", "email", "currency", "timeZone", "areaUnit"] as const;

/** The form as the settings' page sends it. */
async function keep(data: FormData, { t }: OwnerContext): Promise<FormState> {
  const reply = await saveRealtySettingsAction({
    ...Object.fromEntries(PLAIN.map((name) => [name, word(data, name)])),
    leads: { assign: word(data, "leads.assign"), agents: data.getAll("leads.agents").map(String), lateMinutes: word(data, "leads.lateMinutes") },
    viewings: { on: ticked(data, "viewings.on"), ...Object.fromEntries(["opens", "closes", "minutes", "atOnce", "daysAhead"].map((name) => [name, word(data, `viewings.${name}`)])), closedDays: WEEK.filter((n) => ticked(data, `closed_${n}`)) },
    contracts: { terms: word(data, "contracts.terms"), commissionPercent: word(data, "contracts.commissionPercent") },
  });
  if (reply.ok) return { ok: true, message: t("realty.saved") };
  return { message: why(t, reply.reason), errors: Object.fromEntries(Object.entries(reply.errors ?? {}).map(([name, wrong]) => [name, name === "leads.agents" ? t("realty.chooseAgents") : t(`realty.e_${wrong}` as DashKey)])) };
}

const settings: Collection = {
  id: "realty-settings",
  icon: "home_work",
  group: "content",
  permission: "settings",
  modern: true,
  has: isRealty,
  single: true,
  label: (c) => c.t("realty.settings"),
  head: (c) => samplesIn(c, "realty_projects"),
  form: async (c) => {
    if (!isRealty(c.app)) return null;
    const [s, people] = await Promise.all([settingsOf(c.app), realtyPeople({ ...clientContextOf(c.owner, c.app), app: c.app })]);
    const given = { field: "leads.assign", is: REALTY_ASSIGN.filter((a) => a !== "manual") };
    const visits = { field: "viewings.on", is: ["on"] };
    return {
      values: {
        ...Object.fromEntries(PLAIN.map((name) => [name, s[name] ?? ""])),
        "leads.assign": s.leads.assign,
        "leads.agents": JSON.stringify(s.leads.agents),
        "leads.lateMinutes": String(s.leads.lateMinutes),
        "viewings.on": on(s.viewings.on),
        "viewings.opens": s.viewings.opens,
        "viewings.closes": s.viewings.closes,
        "viewings.minutes": String(s.viewings.minutes),
        "viewings.atOnce": String(s.viewings.atOnce),
        "viewings.daysAhead": String(s.viewings.daysAhead),
        ...Object.fromEntries(WEEK.map((n) => [`closed_${n}`, on(s.viewings.closedDays.includes(n))])),
        "contracts.commissionPercent": String(s.contracts.commissionPercent),
        "contracts.terms": s.contracts.terms ?? "",
      },
      fields: [
        ...section(c.t("realty.newClientsGo"), [
          field.select("leads.assign", c.t("realty.newClientsGo"), options(c, "realty.assign_", REALTY_ASSIGN), { required: true, hint: REALTY_ASSIGN.map((a) => `${c.t(`realty.assign_${a}`)}: ${c.t(`realty.assignText_${a}`)}`).join("\n") }),
          field.many("leads.agents", c.t("realty.whoGets"), people.map((p) => ({ value: p.id, label: p.name })), { when: given }),
          field.whole("leads.lateMinutes", c.t("realty.lateAfter"), { required: true, hint: c.t("realty.lateAfterHint") }),
          field.info("whoSees", c.t("realty.whoSees")),
        ]),
        ...section(c.t("realty.visits"), [
          field.switch("viewings.on", c.t("realty.visitsOn")),
          field.time("viewings.opens", c.t("realty.opens"), { when: visits }),
          field.time("viewings.closes", c.t("realty.closes"), { when: visits }),
          field.whole("viewings.minutes", c.t("realty.visitMinutes"), { when: visits }),
          field.whole("viewings.atOnce", c.t("realty.visitsAtOnce"), { when: visits }),
          field.whole("viewings.daysAhead", c.t("realty.daysAhead"), { when: visits }),
          field.checks("closedDays", c.t("realty.closedDays"), WEEK.map((n) => ({ value: `closed_${n}`, label: weekday(c, n) })), { when: visits }),
        ]),
        ...section(c.t("realty.contracts"), [field.decimal("contracts.commissionPercent", c.t("realty.commissionPercent"), { unit: "%" }), field.long("contracts.terms", c.t("realty.usualTerms"), { max: 20_000, hint: c.t("realty.usualTermsHint") })]),
        ...section(c.t("realty.office"), [
          field.text("name", c.t("realty.officeName"), { max: 120 }),
          field.text("city", c.t("realty.city"), { max: 80 }),
          field.phone("phone", c.t("realty.phone")),
          field.phone("whatsapp", c.t("realty.whatsapp")),
          field.email("email", c.t("realty.email")),
          field.text("address", c.t("realty.address"), { max: 200 }),
          field.select("currency", c.t("realty.currency"), currencies(c), { required: true }),
          field.select("timeZone", c.t("realty.timeZone"), zones(c, s.timeZone), { required: true }),
          field.select("areaUnit", c.t("realty.areaUnit"), options(c, "realty.unitOf_", ["m2", "ft2"]), { required: true }),
        ]),
      ],
    };
  },
  save: { action: keep },
  acts: samplesOut("realty_projects"),
};

// From a file

type What = "units" | "leads";

/** The whole file: the clients are saved a hundred at a time. */
async function read(what: What, save: boolean, data: FormData): Promise<RealtyReply<ImportReport>> {
  if (what === "units") return importRealtyUnitsAction(Number(word(data, "project")), save, data);
  const sum: ImportReport = { created: 0, updated: 0, errors: [] };
  for (let from: number | null = 0; from !== null; ) {
    const reply: Awaited<ReturnType<typeof importRealtyLeadsAction>> = await importRealtyLeadsAction(save, from, data);
    if (!reply.ok) return reply;
    sum.created += reply.created;
    sum.updated += reply.updated;
    sum.errors = reply.errors;
    from = reply.next;
  }
  return { ok: true, ...sum };
}
const check = (what: What): Act["action"] => async (data, { t }) => {
  const reply = await read(what, false, data);
  return reply.ok ? { ok: true, values: { report: JSON.stringify({ created: reply.created, updated: reply.updated, errors: reply.errors }) } } : { message: why(t, reply.reason) };
};
const bring = (what: What): Act["action"] => async (data, { t }) => {
  const reply = await read(what, true, data);
  if (!reply.ok) return { message: why(t, reply.reason) };
  return { ok: true, message: [t("realty.importDone", { created: reply.created, updated: reply.updated }), reply.errors.length ? t("realty.importWrong", { count: reply.errors.length }) : null].filter(Boolean).join("\n") };
};
/** What was read of it, with each line that can't be. */
const found = (c: Content, r: ImportReport): Section[] => [
  note(c.t("realty.importFound", { created: r.created, updated: r.updated }), r.created + r.updated ? "good" : "warn"),
  ...(r.errors.length
    ? [{ title: c.t("realty.importWrong", { count: r.errors.length }), tone: "bad" as const, lines: r.errors.map((e) => ({ title: `${c.t("realty.importLine", { line: e.line })} ${c.t(`realty.wrong_${e.problem}`)}`, detail: e.value || null })) }]
    : []),
];

const importOf = (what: What): Pick<Collection, "icon" | "group" | "modern" | "has" | "single" | "label" | "head" | "tools" | "save" | "acts"> => ({
  icon: "upload",
  group: "content",
  modern: true,
  has: isRealty,
  single: true,
  label: (c) => c.t(`realty.import_${what}`),
  head: async (c) => [note(c.t(`realty.importHelp_${what}`))],
  tools: (c) => [{ id: "check", label: c.t("realty.importRead"), tone: "primary", withForm: true }],
  save: { action: bring(what) },
  acts: { check: { action: check(what), shows: (c, done) => found(c, JSON.parse(done?.values?.report ?? '{"created":0,"updated":0,"errors":[]}') as ImportReport) } },
});
const file = (c: Content) => field.file("file", c.t("realty.importChoose"), { accept: [".xlsx", ".csv"], max: 5, required: true, hint: c.t("realty.importKinds") });
const projectsOf = async (c: Content) => (await getRealtyStore()).listProjects(c.app.id);

const unitsImport: Collection = {
  ...importOf("units"),
  id: "realty-units-import",
  permission: "catalog",
  shown: async (c) => isRealty(c.app) && (await projectsOf(c)).length > 0,
  form: async (c) => {
    const projects = await projectsOf(c);
    return projects.length ? { values: { project: String(projects[0]!.id) }, fields: [field.select("project", c.t("realty.project"), projects.map((p) => ({ value: String(p.id), label: p.name })), { required: true }), file(c)] } : null;
  },
};

/** For whoever sees every client, as the page has it. */
const leadsImport: Collection = {
  ...importOf("leads"),
  id: "realty-leads-import",
  permission: "messages",
  shown: async (c) => may(c, "settings"),
  form: async (c) => (may(c, "settings") ? { values: {}, fields: [file(c)] } : null),
};

export const REALTY: readonly Collection[] = [settings, unitsImport, leadsImport];
