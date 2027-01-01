import { importAction, type ImportPreview, type ImportState } from "@/app/actions/import";
import { importKindOf } from "../../../import/kinds";
import { IMPORT_MAX_BYTES } from "../../../import/table";
import type { FormState } from "../../../forms";
import type { TeamPermission } from "../../../team/permissions";
import type { OwnerContext } from "../../http";
import { count, field } from "../build";
import type { Collection, Content, Sent, Section } from "../types";
import { isRestaurant } from "./shop-common";

/** 81.4, 326 Import products, services or courses from a file, a link or a pasted table (Dashboard › Import): checked first, then brought in. */

type Kind = ImportPreview["kind"];
const TITLE = { products: "imports.titleProducts", services: "imports.titleServices", courses: "imports.titleCourses" } as const;
const COLUMNS = { products: "imports.columnsProducts", services: "imports.columnsServices", courses: "imports.columnsCourses" } as const;

/** The pasted table as the file the action reads, when no file was chosen. */
function source(sent: Sent, data: FormData): void {
  data.delete("table");
  const table = sent.values.table?.trim();
  if (table && !sent.files.file) data.set("file", new File([table], "table.csv", { type: "text/csv" }));
}

const run = (data: FormData, intent: "check" | "import"): Promise<ImportState> => {
  data.set("intent", intent);
  return importAction({ step: "start" }, data);
};

async function bring(data: FormData, { t, k }: OwnerContext): Promise<FormState> {
  // 1.0.10 chooses in the form itself; a newer app has a button of its own for the check.
  const done = await run(data, data.get("intent") === "check" ? "check" : "import");
  if (done.step === "start") return { message: done.error };
  if (done.step === "checked") return { ok: true, message: inWords(done.preview, t, k) };
  const { added, updated, skipped, pictures } = done.report;
  return {
    ok: true,
    message: [t("imports.done", { added, updated }), skipped ? t("imports.skipped", { count: skipped }) : null, pictures.missed ? t("imports.picturesMissed", { count: pictures.missed }) : null, pictures.missed && done.wix ? t("imports.picturesAgain") : null].filter(Boolean).join("\n"),
  };
}

/** The same in one text, as 1.0.10 shows it. */
function inWords({ ready, total, missing, problems, sample }: ImportPreview, t: OwnerContext["t"], k: OwnerContext["k"]): string {
  return [
    t("imports.ready", { ready, total }),
    missing.length ? t("imports.missing", { fields: missing.map((f) => t(`imports.fields.${f}`)).join(", ") }) : null,
    ...sample.map((r) => [r.name, r.price, r.category].filter(Boolean).join(" · ")),
    ...(problems.length ? [t("imports.problems"), ...problems.map((r) => `${t("imports.row", { row: r.row })} ${r.name}: ${r.errors.map(k).join(" ")}`)] : []),
  ]
    .filter(Boolean)
    .join("\n");
}

/** What the file holds, before anything is brought in. */
function previewed(c: Content, p: ImportPreview): Section[] {
  const { t } = c;
  const label = (words: string, number = false) => ({ label: words, number });
  return [
    { title: null, text: t(p.wix ? "imports.wixReady" : "imports.ready", { ready: p.ready, total: p.total }), tone: p.ready ? "good" : "warn" },
    ...(p.wix ? [{ title: null, text: t("imports.wixFound", { products: p.wix.products, variants: p.wix.variants, pictures: p.wix.pictures }), lines: p.wix.dropped.map((d) => ({ title: t(`imports.wixDropped.${d.what}`, { count: d.count, names: d.names.map((n) => `\u2068“${n}”\u2069`).join(", ") }) })) }] : []),
    ...(p.missing.length ? [{ title: null, text: t("imports.missing", { fields: p.missing.map((f) => t(`imports.fields.${f}`)).join(", ") }), tone: "warn" as const }] : []),
    { title: t("imports.columnsFound"), table: { columns: [label(t("imports.field")), label(t("imports.column"))], rows: p.columns.map((x) => ({ cells: [t(`imports.fields.${x.field}`), x.column] })) } },
    {
      title: t("imports.sample"),
      table: {
        columns: [label(t("imports.name")), label(t("imports.price"), true), label(t("imports.category")), ...(p.wix ? [label(t("imports.variants"), true), label(t("imports.pictures"), true)] : [label(t("imports.picture"))])],
        rows: p.sample.map((r) => ({ cells: [r.name, r.price ?? "—", r.category ?? "—", ...(p.wix ? [count(c, r.variants ?? 0), count(c, r.pictures ?? 0)] : [t(r.picture ? "imports.yes" : "imports.no")])] })),
      },
    },
    { title: t("imports.problems"), tone: "bad", lines: p.problems.map((r) => ({ title: [t("imports.row", { row: r.row }), r.name].filter(Boolean).join(" · "), detail: r.errors.map(c.k).join(" ") })) },
  ];
}

/** The import of one kind of entry: `id` is its page's. */
export const importOf = (id: string, kind: Kind, permission: TeamPermission): Collection => ({
  id,
  icon: "upload",
  group: "content",
  permission,
  // 1.0.10 had the products' alone.
  modern: kind !== "products",
  has: (app) => importKindOf(app) === kind,
  single: true,
  label: (c) => c.t(kind === "products" && isRestaurant(c.app) ? "imports.titleMenu" : TITLE[kind]),
  head: async (c) => [{ title: null, text: [c.t("imports.intro"), `${c.t(COLUMNS[kind])} ${c.t("imports.columnsLanguages")}`, kind === "products" ? c.t("imports.wixHelp") : null].filter(Boolean).join("\n\n") }],
  form: async (c) => ({
    values: { ...(c.old ? { intent: "check" } : {}), link: "", table: "" },
    fields: [
      ...(c.old ? [field.select("intent", c.t("phoneShop.importWhat"), [{ value: "check", label: c.t("imports.check") }, { value: "import", label: c.t("phoneShop.importNow") }], { hint: `${c.t(COLUMNS[kind])} ${c.t("imports.columnsLanguages")}` })] : []),
      field.file("file", c.t("imports.file"), { accept: [".csv", ".tsv", ".txt", ".xml"], max: IMPORT_MAX_BYTES / 1024 / 1024 }),
      field.url("link", c.t("imports.link")),
      field.long("table", c.t("phoneShop.importTable"), { hint: c.t("phoneShop.importTableHint") }),
    ],
  }),
  tools: (c) => [{ id: "check", label: c.t("imports.check"), tone: "primary", withForm: true }],
  save: { action: bring, data: (_c, sent, _id, data) => source(sent, data) },
  acts: {
    check: {
      action: async (data) => {
        const done = await run(data, "check");
        return done.step === "checked" ? { ok: true, values: { preview: JSON.stringify(done.preview) } } : { message: done.step === "start" ? done.error : undefined };
      },
      data: (_c, _id, _values, data, { sent }) => source(sent, data),
      shows: (c, done) => previewed(c, JSON.parse(done?.values?.preview ?? "null") as ImportPreview),
    },
  },
});
