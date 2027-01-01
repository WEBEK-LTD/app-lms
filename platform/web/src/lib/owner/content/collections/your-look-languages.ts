import { publishTranslationsAction, saveLanguagesAction, saveTranslationsAction, type TranslationsResult } from "@/app/actions/translations";
import { LANG_INFO } from "@/i18n/config";
import { appZone } from "../../../analytics/zone";
import { withMainLanguage } from "../../../app/start-language";
import type { FormState } from "../../../forms";
import { parseImport, toCsv, toJson, toXliff, type ExchangeFormat } from "../../../i18n/exchange";
import { checkTranslation } from "../../../i18n/icu";
import { appLanguageName } from "../../../i18n/language-names";
import { isBuiltInLanguage, isRtl, LOCALES, localeInfo, MAX_LANGUAGES } from "../../../i18n/locales";
import { contentRows, interfaceRows, progress, type TranslationRow } from "../../../i18n/translations";
import { hasUnpublishedChanges, loadLayout } from "../../../pages/layout";
import type { LayoutContent } from "../../../pages/types";
import { isStudioProject } from "../../../studio/section";
import { notFound } from "../../http";
import { count, dayTime, fact, field } from "../build";
import type { Act, Collection, Content, FileOut, Section } from "../types";
import { lookPage, runs, sends, send, type Change, type Ctx } from "./your-look-kit";
import { whereIn } from "./your-look-parts";
import { note, standingOf } from "./your-parts";

/** 326 Languages (Dashboard › Languages): the app's languages in their order, and every text of the app in each of them. */

const loaded = async (c: Ctx): Promise<LayoutContent> => (await loadLayout(c.store, c.app, c.now)).draft;
const rowsOf = (draft: LayoutContent, lang: string, ui: Content["lang"] = "en"): TranslationRow[] => [...contentRows(draft, lang), ...interfaceRows(draft, lang, ui)];

const answer = (c: Ctx, r: TranslationsResult, more?: string): FormState => (r.ok ? { ok: true, message: [c.k(r.message), more].filter(Boolean).join("\n") } : { ok: false, message: r.errors.map(c.k).join("\n") });

/** Keeps the list as `change` makes it. */
const changing = (change: (languages: { default: string; available: string[] }, x: Change) => { default: string; available: string[] }) =>
  runs(async (x) => answer(x.c, await saveLanguagesAction(change((await loaded(x.c)).languages, x))));

async function limits(c: Content, available: readonly string[]) {
  const { info } = await standingOf(c);
  const limit = info?.limits.languages ?? null;
  return { info, limit, full: (limit !== null && available.length >= limit) || available.length >= MAX_LANGUAGES };
}

const named = (c: Content, code: string) => appLanguageName(code, c.lang);

const FORMATS: [ExchangeFormat, string, string, string][] = [
  ["csv", "csv", "text/csv", "CSV"],
  ["json", "json", "application/json", "JSON"],
  ["xliff", "xlf", "application/xml", "XLIFF"],
];
const exported = (format: ExchangeFormat, ending: string, type: string) => async (c: Content, lang: string): Promise<FileOut | null> => {
  const draft = await loaded(c);
  if (!draft.languages.available.includes(lang)) return null;
  const list = rowsOf(draft, lang, c.lang).map((r) => ({ id: r.id, source: r.source, translation: r.value || (r.builtin ?? ""), where: r.where || undefined }));
  const body = format === "csv" ? toCsv(list) : format === "json" ? toJson(list, lang) : toXliff(list, "en", lang);
  return { name: `translations-${lang}.${ending}`, type, content: Buffer.from(body, "utf8") };
};

const publish: Act = { ...sends, action: runs(async ({ c }) => answer(c, await publishTranslationsAction())) };

const languages: Collection = {
  ...lookPage,
  id: "app-languages",
  icon: "translate",
  label: (c) => c.t("languages.title"),
  head: async (c) => {
    const [record, zone] = await Promise.all([loadLayout(c.store, c.app, c.now), appZone(c.store, c.app)]);
    const { draft } = record;
    const now = draft.languages;
    const all = now.available.map((code) => progress(rowsOf(draft, code)));
    const totals = all.reduce((sum, p) => ({ done: sum.done + p.done, total: sum.total + p.total }), { done: 0, total: 0 });
    const { info, limit } = await limits(c, now.available);
    const main = c.lang !== "en" && now.default !== c.lang ? withMainLanguage(now, c.lang, limit) : null;
    const changes = hasUnpublishedChanges(record);
    return [
      {
        title: null,
        text: [c.t("languages.listText"), c.t("languages.orderText"), now.available.length >= MAX_LANGUAGES ? c.t("languages.atMax", { max: MAX_LANGUAGES }) : null].filter(Boolean).join("\n"),
        tiles: [
          { label: c.t("languages.statTranslatedShare"), value: `${count(c, totals.total ? Math.floor((totals.done / totals.total) * 100) : 100)}%`, detail: c.t("languages.textsDone", { done: count(c, totals.done), total: count(c, totals.total) }) },
          { label: c.t("languages.inApp"), value: count(c, now.available.length), detail: limit ? `${info?.name}: ${count(c, limit)}` : null },
          { label: c.t("languages.statTranslated"), value: count(c, all.filter((p) => p.done >= p.total).length), tone: "good" },
          { label: c.t("languages.statToTranslate"), value: count(c, totals.total - totals.done), tone: totals.total > totals.done ? "warn" : "neutral" },
        ],
      },
      {
        title: c.t("languages.draftSection"),
        text: [changes ? c.t("languages.unpublished") : null, record.published ? c.t("languages.publishedVersion", { version: record.published.version }) : c.t("languages.notPublished"), c.t("languages.savedAt", { date: dayTime(c, record.draftUpdatedAt, zone)! })].filter(Boolean).join("\n"),
        actions: [{ id: "publish", label: c.t("languages.publish"), tone: "primary", confirm: c.t("phoneLook.publishAsk") }],
      },
      ...(main
        ? [
            {
              title: null,
              tone: "info" as const,
              text: main.dropped ? c.t("languages.mainSwap", { current: named(c, now.default), language: named(c, c.lang), dropped: named(c, main.dropped) }) : c.t("languages.mainKeep", { current: named(c, now.default), language: named(c, c.lang) }),
              actions: [{ id: "make-main", label: c.t("languages.makeMain", { language: named(c, c.lang) }) }],
            },
          ]
        : []),
      ...(limit !== null && now.available.length >= limit ? [note(c.t("pages.planLanguages", { plan: info?.name ?? "", count: limit }))] : []),
    ];
  },
  tools: async (c) => {
    const { available } = (await loaded(c)).languages;
    const { full } = await limits(c, available);
    const left = LOCALES.filter((l) => !available.includes(l.code))
      .map((l) => ({ value: l.code, name: named(c, l.code), native: l.nativeName }))
      .sort((a, b) => a.name.localeCompare(b.name, LANG_INFO[c.lang].intl));
    return full ? [] : [{ id: "add", label: c.t("languages.addLanguage"), tone: "primary", fields: [field.select("language", c.t("languages.chooseLanguage"), left.map((l) => ({ value: l.value, label: l.native === l.name ? l.name : `${l.name} (${l.native})` })), { required: true, hint: c.t("phoneLook.languageHint") })] }];
  },
  list: async (c) => {
    const draft = await loaded(c);
    return draft.languages.available.map((code) => {
      const p = progress(rowsOf(draft, code));
      const native = localeInfo(code)?.nativeName;
      return {
        id: code,
        title: named(c, code),
        subtitle: native && native !== named(c, code) ? native : null,
        status: code === draft.languages.default ? { label: c.t("languages.default"), tone: "info" } : p.done < p.total ? { label: c.t("languages.doneOf", { done: count(c, p.done), total: count(c, p.total) }), tone: "warn" } : { label: c.t("languages.statTranslated"), tone: "good" },
        meta: [c.t(isBuiltInLanguage(code) ? "languages.byYallapp" : "languages.youTranslate"), isRtl(code) && c.t("languages.rtl")],
      };
    });
  },
  detail: async (c, code) => {
    const draft = await loaded(c);
    const { available, default: main } = draft.languages;
    if (!available.includes(code)) return null;
    const rows = rowsOf(draft, code);
    const p = progress(rows);
    const language = named(c, code);
    const said =
      code === main
        ? c.t(isStudioProject(c.app) ? "languages.isDefaultStudio" : "languages.isDefault", { language })
        : isBuiltInLanguage(code)
          ? c.t("languages.builtIn", { language, default: named(c, main) })
          : main === "en"
            ? c.t("languages.fallbackEnglish")
            : c.t("languages.fallbackDefault", { default: named(c, main) });
    return {
      title: language,
      subtitle: localeInfo(code)?.nativeName,
      status: code === main ? { label: c.t("languages.default"), tone: "info" } : null,
      sections: [
        { title: null, text: said, facts: [fact(c.t("languages.translations"), c.t("languages.progress", { language, done: count(c, p.done), total: count(c, p.total), percent: p.total ? Math.floor((p.done / p.total) * 100) : 0 }))] },
        {
          title: c.t("languages.exportImport"),
          text: c.t("phoneLook.exportText"),
          facts: FORMATS.map(([format, ending, , name]) => ({ label: name, value: `translations-${code}.${ending}`, file: format })),
          actions: [{ id: "import", label: c.t("languages.importFile"), fields: [field.file("file", c.t("languages.importLabel"), { required: true, accept: [".csv", ".json", ".xlf", ".xliff", ".xml"], max: 3 })] }],
        },
      ],
      children: [{ collection: "app-texts", label: c.t("languages.textsIn", { language }), count: rows.length }],
      actions: code === main ? [] : [{ id: "default", label: c.t("languages.makeDefault") }],
      // Another language is made the default first.
      canDelete: code !== main,
      deleteText: c.t("phoneLook.removeLanguage", { language }),
    };
  },
  files: Object.fromEntries(FORMATS.map(([format, ending, type]) => [format, exported(format, ending, type)])),
  remove: { data: (c, _id, data) => send(c, data), action: changing((now, { id }) => ({ ...now, available: now.available.filter((code) => code !== id) })) },
  move: {
    data: (c, _id, step, data) => (send(c, data), data.set("by", step === "up" ? "-1" : "1")),
    action: changing((now, { id, data }) => {
      const from = now.available.indexOf(id);
      const to = from + Number(data.get("by"));
      if (from < 0 || to < 0 || to >= now.available.length) return now;
      const next = [...now.available];
      next.splice(to, 0, ...next.splice(from, 1));
      return { ...now, available: next };
    }),
  },
  acts: {
    publish,
    add: { ...sends, action: changing((now, { typed }) => ({ ...now, available: [...new Set([...now.available, typed.values.language ?? ""])] })) },
    default: { ...sends, action: changing((now, { id }) => ({ ...now, default: id })) },
    "make-main": {
      ...sends,
      action: runs(async (x) => {
        const c: Content = { ...x.c, tk: (key) => x.c.t(key as Parameters<Content["t"]>[0]), parent: null, link: (path) => path, picked: {} };
        const now = (await loaded(c)).languages;
        return answer(c, await saveLanguagesAction(withMainLanguage(now, c.lang, (await limits(c, now.available)).limit).languages));
      }),
    },
    import: {
      ...sends,
      action: runs(async ({ c, id, data }) => {
        const file = data.get("file");
        if (!(file instanceof File)) return { errors: { file: c.t("languages.importFile") } };
        if (file.size > 3_000_000) return { errors: { file: c.t("languages.fileLarge") } };
        const read = parseImport(file.name, await file.text());
        if (read.error) return { errors: { file: read.error } };
        const rows = new Map(rowsOf(await loaded(c), id).map((r) => [r.id, r]));
        const changes: Record<string, string> = {};
        const wrong: string[] = [];
        let unknown = 0;
        for (const [key, text] of Object.entries(read.translations)) {
          const row = rows.get(key);
          if (!row) unknown += 1;
          // Yallapp's own text, exported back unchanged, isn't the owner's.
          else if (text !== row.value && !(text === row.builtin && !row.value)) {
            const errors = row.kind === "interface" ? checkTranslation(row.source, text, row.placeholders ?? {}).errors : [];
            if (errors.length) wrong.push(`${row.source}: ${c.k(errors[0]!)}`);
            changes[key] = text;
          }
        }
        if (wrong.length) return { ok: false, message: [c.t("languages.fixBefore", { count: wrong.length }), ...wrong.slice(0, 5)].join("\n") };
        const used = Object.keys(changes).length;
        const said = [c.t("phoneLook.imported", { count: used }), unknown ? c.t("phoneLook.importedUnknown", { count: unknown }) : null, read.language && read.language !== id ? c.t("languages.otherLanguage", { file: read.language, language: appLanguageName(id, c.lang) }).trim() : null].filter(Boolean).join("\n");
        if (!used) return { ok: true, message: said };
        const r = await saveTranslationsAction(id, changes);
        return r.ok ? { ok: true, message: said } : answer(c, r);
      }),
    },
  },
};

// ——— The texts of one language ———

const GROUPS = ["all", "content", "interface"] as const;
const stateOf = (c: Content, row: TranslationRow) => (row.value.trim() ? { label: c.t("languages.yours"), tone: "good" as const } : row.builtin ? { label: c.t("languages.yallappsTranslation"), tone: "neutral" as const } : { label: c.t("languages.missingBadge"), tone: "warn" as const });
const placeOf = (c: Content, row: TranslationRow) => (row.kind === "content" ? whereIn(c, row.where) : row.where);

async function textOf(c: Content, id: string) {
  const draft = await loaded(c);
  const lang = c.parent ?? "";
  if (!draft.languages.available.includes(lang)) throw notFound();
  const row = rowsOf(draft, lang, c.lang).find((r) => r.id === id);
  return row ? { row, lang, from: named(c, row.kind === "content" ? draft.languages.default : "en") } : null;
}

const one = (text: (row: TranslationRow) => string): Act => ({
  ...sends,
  action: runs(async ({ c, id, parent }) => {
    const row = rowsOf(await loaded(c), parent).find((r) => r.id === id);
    if (!row) throw notFound();
    return answer(c, await saveTranslationsAction(parent, { [id]: text(row) }));
  }),
});

const texts: Collection = {
  ...lookPage,
  id: "app-texts",
  icon: "edit_note",
  parent: "app-languages",
  label: (c) => c.t("languages.translations"),
  empty: (c) => c.t("languages.noMatch"),
  picks: (c) => [{ name: "group", label: c.t("languages.texts"), value: "all", options: GROUPS.map((value) => ({ value, label: c.t(value === "all" ? "languages.allTexts" : value === "content" ? "phoneLook.yourTexts" : "phoneLook.appTexts") })) }],
  filters: (c) => [
    { value: "missing", label: c.t("languages.missing") },
    { value: "mine", label: c.t("languages.mine") },
  ],
  list: async (c) => {
    const draft = await loaded(c);
    const lang = c.parent ?? "";
    if (!draft.languages.available.includes(lang)) throw notFound();
    return rowsOf(draft, lang, c.lang)
      .filter((r) => c.picked.group === "all" || r.kind === c.picked.group)
      .map((r) => ({
        id: r.id,
        title: r.source.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim().slice(0, 140),
        subtitle: (r.value || r.builtin || "").replace(/<[^>]*>/g, " ").trim().slice(0, 140) || null,
        status: stateOf(c, r),
        meta: [placeOf(c, r)],
        words: [r.id],
        filters: [...(r.value.trim() || r.builtin ? [] : ["missing"]), ...(r.value.trim() ? ["mine"] : [])],
      }));
  },
  detail: async (c, id) => {
    const found = await textOf(c, id);
    if (!found) return null;
    const { row, lang, from } = found;
    const check = row.kind === "interface" && row.value ? checkTranslation(row.source, row.value, row.placeholders ?? {}) : null;
    return {
      title: named(c, lang),
      subtitle: placeOf(c, row),
      status: stateOf(c, row),
      sections: [
        { title: from, text: row.source },
        { title: named(c, lang), text: row.value || row.builtin || c.t("languages.showsUntil", { language: from }) },
        ...(check?.warnings.length ? ([{ title: null, tone: "warn", text: check.warnings.map(c.k).join("\n") }] satisfies Section[]) : []),
        ...(row.placeholders && Object.keys(row.placeholders).length ? [{ title: c.t("languages.placeholders"), facts: Object.entries(row.placeholders).map(([name, type]) => ({ label: `{${name}}`, value: c.t(type === "int" ? "phoneLook.theNumber" : "phoneLook.theValue") })) }] : []),
        ...(row.kind === "interface" ? [{ title: null, facts: [fact(c.t("phoneLook.key"), row.id, "code")] }] : []),
      ],
      actions: [
        { id: "copy", label: c.t("languages.copySource", { language: from }) },
        ...(row.value ? [{ id: "clear", label: c.t("languages.clear"), tone: "danger" as const }] : []),
      ],
    };
  },
  form: async (c, id) => {
    const found = id ? await textOf(c, id) : null;
    if (!found) return null;
    const { row, lang, from } = found;
    const names = Object.keys(row.placeholders ?? {});
    return {
      fields: [
        field.info("source", `${from}: ${row.source}`),
        field.long("text", named(c, lang), { hint: [c.t(row.builtin ? "phoneLook.emptyYallapps" : "languages.showsUntil", { language: from }), names.length ? `${c.t("languages.placeholders")}: ${names.map((n) => `{${n}}`).join(" ")}` : null].filter(Boolean).join("\n") }),
      ],
      // "Change Yallapp's": its text to start from. Sent back as it is, it isn't kept as the owner's.
      values: { text: row.value || (row.builtin ?? "") },
    };
  },
  save: {
    data: (c, sent, _id, data) => send(c, data, sent),
    action: runs(async ({ c, id, parent, typed }) => {
      const row = rowsOf(await loaded(c), parent).find((r) => r.id === id);
      if (!row) throw notFound();
      const text = (typed.values.text ?? "").trim();
      const check = row.kind === "interface" && text ? checkTranslation(row.source, text, row.placeholders ?? {}) : null;
      if (check?.errors.length) return { errors: { text: check.errors.map(c.k).join("\n") } };
      return answer(c, await saveTranslationsAction(parent, { [id]: text }), check?.warnings.map(c.k).join("\n"));
    }),
  },
  acts: {
    copy: one((row) => row.source),
    clear: one(() => ""),
  },
};

export const LANGUAGE_COLLECTIONS: readonly Collection[] = [languages, texts];
