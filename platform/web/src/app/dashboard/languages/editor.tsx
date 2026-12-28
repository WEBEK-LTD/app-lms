"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLayoutEffect, useMemo, useRef, useState, type ChangeEvent } from "react";
import { publishTranslationsAction, saveLanguagesAction, saveTranslationsAction, type TranslationsResult } from "@/app/actions/translations";
import { Icon } from "@/components/icon";
import { formatDateTime, ProgressBar } from "@/components/ui";
import { KitCallout, KitHeader, KitHero, KitMore, KitNext, KitSection, KitStat, KitStatus, kit } from "@/components/studio-page";
import { UpgradeHint } from "@/components/upgrade";
import { parseImport, toCsv, toJson, toXliff, type ExchangeFormat } from "@/lib/i18n/exchange";
import { checkTranslation } from "@/lib/i18n/icu";
import { MAX_LANGUAGES } from "@/lib/i18n/locales";
import type { TranslationRow } from "@/lib/i18n/translations";
import type { Plan } from "@/lib/plans";
import { LanguageList } from "./language-list";
import { useLeaveGuard } from "@/components/leave-guard";
import { useDashFormat, useDashLang, useDashT, useKnownText } from "@/components/dashboard-i18n";
import { appLanguageName } from "@/lib/i18n/language-names";
import type { DashT } from "@/i18n/dashboard";

/** 56 "Home › block 2 › heading": each part in the dashboard's language when its words are known (page names are the owner's). */
function whereIn(where: string, known: (english: string) => string): string {
  return where
    .split(" › ")
    .map((part) => {
      const entry = part.match(/^(Slide|Link|Quote|Question|Person|Number) (\d+) (.+)$/);
      return entry ? `${known(entry[1]!)} ${entry[2]} ${known(entry[3]!)}` : known(part);
    })
    .join(" › ");
}

/** 43 The Languages page: the app's languages, and every text in the one being translated. */

type Filter = "missing" | "all" | "mine";
type Group = "all" | "content" | "interface";

const PAGE_SIZE = 40;

interface LangInfo {
  code: string;
  name: string;
  rtl: boolean;
  /** Yallapp ships the app in it (English, Arabic, Turkish). */
  builtIn: boolean;
  isDefault: boolean;
}

export function LanguagesEditor({
  languages,
  lang,
  defaultName,
  main,
  alsoByYallapp,
  rows,
  summaries,
  published,
  changes,
  savedAt,
  previewHref,
  previewDraft,
  stats,
  plan,
}: {
  languages: { default: string; available: string[] };
  lang: LangInfo;
  defaultName: string;
  /** 132.40 The dashboard's language as the app's main one, when it isn't: the languages that makes, and the one it replaces when the plan is full. */
  main: { code: string; name: string; languages: { default: string; available: string[] }; dropped: string | null } | null;
  /** 304 Languages Yallapp translates for this app besides its three. */
  alsoByYallapp: readonly string[];
  rows: TranslationRow[];
  summaries: { code: string; name: string; nativeName: string; done: number; total: number }[];
  published: string | null;
  changes: boolean;
  savedAt: string;
  previewHref: string;
  /** The preview shows the draft (hosted apps); otherwise only what's published. */
  previewDraft: boolean;
  /** 132.137 The hero's numbers: languages in the app, those fully translated, the texts left. */
  stats: { inApp: number; translated: number; toTranslate: number };
  plan: { name: string; languages: number | null; upgrade: { id: Plan; name: string } | null };
}) {
  const t = useDashT();
  const known = useKnownText();
  const { num } = useDashFormat();
  const router = useRouter();
  const [edits, setEdits] = useState<Record<string, string>>({});
  const [filter, setFilter] = useState<Filter>(lang.builtIn ? "all" : "missing");
  const [group, setGroup] = useState<Group>("all");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(0);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ text: string; ok: boolean } | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const [status, setStatus] = useState({ changes, savedAt, published });
  const fileInput = useRef<HTMLInputElement>(null);
  // Another language: its own filter, page and unsaved texts (the messages stay).
  const [forLang, setForLang] = useState(lang.code);
  if (forLang !== lang.code) {
    setForLang(lang.code);
    setEdits({});
    setFilter(lang.builtIn ? "all" : "missing");
    setPage(0);
    setQuery("");
  }

  const dashLang = useDashLang();
  const englishName = appLanguageName("en", dashLang);
  const full = plan.languages !== null && languages.available.length >= plan.languages;
  const pending = Object.keys(edits).length;
  // 132.67 Translations typed and not saved yet: leaving the page asks first.
  useLeaveGuard(pending > 0, t("common.leaveUnsaved"));
  const valueOf = (row: TranslationRow) => edits[row.id] ?? row.value;

  const problems = useMemo(() => {
    const out: Record<string, { errors: string[]; warnings: string[] }> = {};
    for (const row of rows) {
      const value = (edits[row.id] ?? row.value).trim();
      if (row.kind !== "interface" || !value) continue;
      const check = checkTranslation(row.source, value, row.placeholders ?? {});
      if (check.errors.length || check.warnings.length) out[row.id] = check;
    }
    return out;
  }, [rows, edits]);
  const blocking = Object.values(problems).filter((p) => p.errors.length).length;

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((row) => {
      if (group !== "all" && row.kind !== group) return false;
      const value = edits[row.id] ?? row.value;
      if (filter === "missing" && (value.trim() || row.builtin) && !(row.id in edits)) return false;
      if (filter === "mine" && !value.trim()) return false;
      if (!q) return true;
      return [row.id, row.where, row.source, value, row.builtin ?? ""].some((t) => t.toLowerCase().includes(q));
    });
  }, [rows, edits, filter, group, query]);
  const pages = Math.max(1, Math.ceil(shown.length / PAGE_SIZE));
  const at = Math.min(page, pages - 1);
  const visible = shown.slice(at * PAGE_SIZE, at * PAGE_SIZE + PAGE_SIZE);

  const summary = summaries.find((s) => s.code === lang.code);
  // 132.160 Every language's texts together: how much of the app is translated.
  const totals = summaries.reduce((sum, x) => ({ done: sum.done + Math.min(x.done, x.total), total: sum.total + x.total }), { done: 0, total: 0 });
  const share = totals.total ? Math.floor((totals.done / totals.total) * 100) : 100;
  const contentCount = rows.filter((r) => r.kind === "content").length;

  function edit(id: string, value: string) {
    setMessage(null);
    setEdits((current) => {
      const row = rows.find((r) => r.id === id);
      const next = { ...current };
      if (row && value === row.value) delete next[id];
      else next[id] = value;
      return next;
    });
  }

  function after(r: TranslationsResult, keepEdits = false) {
    if (r.ok) {
      setErrors([]);
      setMessage({ text: known(r.message), ok: true });
      setStatus({ changes: r.changes, savedAt: r.savedAt, published: r.published });
      if (!keepEdits) setEdits({});
      router.refresh();
    } else {
      setErrors(r.errors);
      setMessage({ text: t("languages.notSaved"), ok: false });
    }
  }

  async function save() {
    if (!pending || blocking) return;
    setBusy(true);
    try {
      after(await saveTranslationsAction(lang.code, edits));
    } catch {
      setMessage({ text: t("languages.cantSave"), ok: false });
    } finally {
      setBusy(false);
    }
  }

  async function publish() {
    if (pending && !window.confirm(t("languages.unsavedPublish"))) return;
    setBusy(true);
    try {
      after(await publishTranslationsAction(), true);
    } catch {
      setMessage({ text: t("languages.cantPublish"), ok: false });
    } finally {
      setBusy(false);
    }
  }

  async function changeLanguages(next: { default: string; available: string[] }) {
    setBusy(true);
    try {
      const r = await saveLanguagesAction({ default: next.default, available: next.available });
      after(r, true);
    } catch {
      setMessage({ text: t("languages.cantSaveLanguages"), ok: false });
    } finally {
      setBusy(false);
    }
  }

  function exportAs(format: ExchangeFormat) {
    const list = rows.map((r) => ({ id: r.id, source: r.source, translation: valueOf(r) || (r.builtin ?? ""), where: r.where || undefined }));
    const body = format === "csv" ? toCsv(list) : format === "json" ? toJson(list, lang.code) : toXliff(list, "en", lang.code);
    const type = format === "csv" ? "text/csv" : format === "json" ? "application/json" : "application/xml";
    const url = URL.createObjectURL(new Blob([body], { type: `${type};charset=utf-8` }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `translations-${lang.code}.${format === "xliff" ? "xlf" : format}`;
    document.body.append(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  async function importFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (file.size > 3_000_000) {
      setMessage({ text: t("languages.fileLarge"), ok: false });
      return;
    }
    const result = parseImport(file.name, await file.text());
    if (result.error) {
      setMessage({ text: known(result.error), ok: false });
      return;
    }
    const byId = new Map(rows.map((r) => [r.id, r]));
    const next = { ...edits };
    let used = 0;
    let unknown = 0;
    for (const [id, text] of Object.entries(result.translations)) {
      const row = byId.get(id);
      if (!row) {
        unknown += 1;
        continue;
      }
      // Yallapp's own text, exported back unchanged, isn't the owner's.
      if (text === row.value || (text === row.builtin && !row.value)) continue;
      next[id] = text;
      used += 1;
    }
    setEdits(next);
    const other = result.language && result.language !== lang.code ? t("languages.otherLanguage", { file: result.language, language: lang.name }) : "";
    setMessage({
      text: `${unknown ? t("languages.importedUnknown", { count: used, unknown }) : t("languages.imported", { count: used })}${other}`,
      ok: true,
    });
    setFilter("all");
  }

  const label = "text-[13px] font-semibold text-(--sp-muted)";

  // 132.137 The premium kit: the header with Publish, the draft and its numbers in one hero card (making the dashboard's language the main one as its next step), the languages, then the texts.
  return (
    <>
      <KitHeader
        icon="translate"
        title={t("languages.title")}
        description={t("languages.line")}
        help={t("languages.intro")}
        helpLabel={t("studioPage.help")}
        actions={
          <button type="button" className={kit.main} disabled={busy} onClick={() => void publish()}>
            <Icon name="publish" size={20} />
            {t("languages.publish")}
          </button>
        }
      />

      {/* 132.160 The console's look: how much is translated as the dark tile with its bar, the languages and what's left beside it; the draft's state on one line under them. */}
      <KitHero
        label={t("languages.title")}
        stats={
          <>
            <KitStat icon="translate" label={t("languages.statTranslatedShare")} value={`${num(share)}%`} hint={t("languages.textsDone", { done: num(totals.done), total: num(totals.total) })} progress={totals.total ? totals.done / totals.total : 0} />
            <KitStat icon="language" label={t("languages.inApp")} value={num(stats.inApp)} hint={plan.languages ? `${plan.name}: ${num(plan.languages)}` : undefined} />
            <KitStat icon="check_circle" tone="success" label={t("languages.statTranslated")} value={num(stats.translated)} />
            <KitStat icon="edit" tone={stats.toTranslate ? "warn" : "neutral"} label={t("languages.statToTranslate")} value={num(stats.toTranslate)} />
          </>
        }
        next={
          main ? (
            <span data-main-language={main.code} className="contents">
              <KitNext
                icon="language"
                action={
                  <button type="button" className={kit.quiet} disabled={busy} onClick={() => void changeLanguages(main.languages)}>
                    {t("languages.makeMain", { language: main.name })}
                  </button>
                }
              >
                {main.dropped
                  ? t("languages.mainSwap", { current: defaultName, language: main.name, dropped: main.dropped })
                  : t("languages.mainKeep", { current: defaultName, language: main.name })}
              </KitNext>
            </span>
          ) : undefined
        }
      />
      <section aria-labelledby="h-languages-draft" className={`${kit.card} flex flex-wrap items-center gap-x-4 gap-y-2.5 px-4 py-3`}>
        <span className="flex min-w-0 flex-[1_1_300px] flex-wrap items-center gap-x-2.5 gap-y-1">
          <h2 id="h-languages-draft" className="m-0 text-[13px] font-bold text-(--sp-muted)">
            {t("languages.draftSection")}
          </h2>
          {status.changes ? <KitStatus tone="warn">{t("languages.unpublished")}</KitStatus> : status.published ? <KitStatus tone="success">{t("languages.publishedVersion", { version: status.published })}</KitStatus> : <KitStatus tone="neutral">{t("languages.notPublished")}</KitStatus>}
          <span role="status" className="text-[14px] font-semibold text-(--sp-ink)">
            {busy ? t("languages.working") : pending ? t("languages.unsaved", { count: pending }) : t("languages.savedAt", { date: formatDateTime(new Date(status.savedAt), dashLang) })}
          </span>
          {status.changes && status.published ? <span className="text-[13px] text-(--sp-muted)">{t("languages.publishedVersion", { version: status.published })}</span> : null}
          {previewDraft ? null : <span className="basis-full text-[13px] text-(--sp-muted)">{t("languages.previewPublished")}</span>}
        </span>
        <span className="flex flex-wrap items-center gap-2">
          <a href={previewHref} target="_blank" rel="noopener" className={kit.ghost}>
            <Icon name="visibility" size={18} />
            {t("languages.previewIn", { language: lang.name })}
            <Icon name="open_in_new" size={16} />
            <span className="sr-only">{t("common.opensInNewTab")}</span>
          </a>
          <button type="button" className={kit.quiet} disabled={busy || !pending || blocking > 0} onClick={() => void save()}>
            {t("languages.saveTranslations")}
          </button>
        </span>
      </section>
      {errors.length ? (
        <div role="alert" className="rounded-2xl bg-danger-bg px-5 py-4 text-[15px] text-danger">
          <p className="m-0 font-semibold">{t("languages.fix")}</p>
          <ul className="m-0 mt-1 list-disc ps-5">
            {errors.map((e, i) => (
              <li key={i}>{known(e)}</li>
            ))}
          </ul>
        </div>
      ) : null}
      {message ? (
        <KitCallout tone={message.ok ? "success" : "danger"} icon={message.ok ? "check_circle" : "error"} role={message.ok ? "status" : "alert"}>
          <span className="font-semibold">{message.text}</span>
        </KitCallout>
      ) : null}

      <KitSection id="app-languages" titleId="h-app-languages" title={t("languages.yourLanguages")} description={t("languages.orderText")}>
        <LanguageList alsoByYallapp={alsoByYallapp} languages={languages} onChange={(next) => void changeLanguages(next)} full={full} max={MAX_LANGUAGES} look="kit" />
        {full && plan.languages !== null ? (
          <UpgradeHint title={t("pages.moreLanguages")} to={plan.upgrade} cta={plan.upgrade ? t("overview.upgradeTo", { plan: plan.upgrade.name }) : undefined}>
            {t("pages.planLanguages", { plan: plan.name, count: plan.languages })}
          </UpgradeHint>
        ) : null}
      </KitSection>

      <KitSection
        id="translations"
        titleId="h-translations"
        title={t("languages.translations")}
        description={t("languages.translationsText")}
        actions={
          <KitMore label={t("languages.exportImport")} look="row">
            <span className="px-3 pt-1.5 pb-1 text-xs font-semibold text-(--sp-muted)">{t("languages.export")}</span>
            {(["csv", "json", "xliff"] as const).map((f) => (
              <button key={f} type="button" className={kit.menuItem} onClick={() => exportAs(f)}>
                <Icon name="download" size={18} />
                {f === "xliff" ? "XLIFF" : f.toUpperCase()}
              </button>
            ))}
            <button type="button" className={kit.menuItem} onClick={() => fileInput.current?.click()}>
              <Icon name="upload" size={18} />
              {t("languages.importFile")}
            </button>
          </KitMore>
        }
      >
        <input
          ref={fileInput}
          type="file"
          accept=".csv,.json,.xlf,.xliff,.xml,text/csv,application/json"
          className="sr-only"
          aria-label={t("languages.importLabel")}
          onChange={(e) => void importFile(e)}
        />
        <nav aria-label={t("languages.toTranslate")} className="max-w-full min-w-0">
          <ul className="m-0 flex w-fit max-w-full list-none gap-0.5 overflow-x-auto rounded-[13px] bg-(--sp-seg-track) p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {summaries.map((s) => {
              const current = s.code === lang.code;
              return (
                <li key={s.code} className="shrink-0">
                  <Link
                    href={`/dashboard/languages?lang=${encodeURIComponent(s.code)}`}
                    aria-current={current ? "page" : undefined}
                    onClick={(e) => {
                      if (pending && !current && !window.confirm(t("common.leaveUnsaved"))) e.preventDefault();
                    }}
                    className={`flex h-[34px] items-center gap-[7px] rounded-[10px] px-3.5 text-[13.5px] font-semibold whitespace-nowrap no-underline transition-colors ${
                      current ? "bg-(--sp-seg-on) text-(--sp-ink) shadow-(--sp-shadow) hover:text-(--sp-ink)" : "text-(--sp-muted) hover:text-(--sp-ink)"
                    }`}
                  >
                    {s.name}
                    <span className="font-sans text-[11px] font-semibold text-(--sp-faint) tabular-nums">{t("languages.doneOf", { done: s.done, total: s.total })}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex flex-col gap-2">
          <p className="m-0 text-[15px] font-semibold" id="progress-label">
            {t("languages.progress", {
              language: lang.name,
              done: summary?.done ?? 0,
              total: summary?.total ?? rows.length,
              percent: summary && summary.total ? Math.floor((summary.done / summary.total) * 100) : 0,
            })}
          </p>
          <ProgressBar value={summary?.done ?? 0} max={summary?.total ?? rows.length} label={t("languages.progressLabel", { language: lang.name })} tone={summary && summary.done >= summary.total ? "success" : "accent"} />
          <p className="m-0 text-sm text-(--sp-muted)">
            {lang.isDefault
              ? t("languages.isDefault", { language: lang.name })
              : lang.builtIn
                ? t("languages.builtIn", { language: lang.name, default: defaultName })
                : languages.default === "en"
                  ? t("languages.fallbackEnglish")
                  : t("languages.fallbackDefault", { default: defaultName })}
          </p>
        </div>

        <div className="flex flex-wrap items-end gap-3">
          <div className="flex min-w-0 flex-[1_1_220px] flex-col gap-1.5">
            <label htmlFor="tr-search" className={label}>
              {t("languages.search")}
            </label>
            <input
              id="tr-search"
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(0);
              }}
              placeholder={t("languages.searchPlaceholder")}
              className="input input-sm"
            />
          </div>
          <div className="flex min-w-0 flex-[1_1_150px] flex-col gap-1.5">
            <label htmlFor="tr-group" className={label}>
              {t("languages.texts")}
            </label>
            <select
              id="tr-group"
              value={group}
              onChange={(e) => {
                setGroup(e.target.value as Group);
                setPage(0);
              }}
              className="input input-sm"
            >
              <option value="all">{t("languages.allTexts")}</option>
              <option value="content">{t("languages.yourTexts", { count: contentCount })}</option>
              <option value="interface">{t("languages.appTexts", { count: rows.length - contentCount })}</option>
            </select>
          </div>
          <div className="flex min-w-0 flex-[1_1_150px] flex-col gap-1.5">
            <label htmlFor="tr-filter" className={label}>
              {t("languages.show")}
            </label>
            <select
              id="tr-filter"
              value={filter}
              onChange={(e) => {
                setFilter(e.target.value as Filter);
                setPage(0);
              }}
              className="input input-sm"
            >
              <option value="missing">{t("languages.missing")}</option>
              <option value="all">{t("languages.all")}</option>
              <option value="mine">{t("languages.mine")}</option>
            </select>
          </div>
        </div>

        {visible.length === 0 ? (
          <p className="m-0 rounded-2xl bg-(--sp-soft) px-4 py-8 text-center text-[15px] text-(--sp-muted)">
            {filter === "missing" && !query ? t("languages.allDone", { language: lang.name }) : t("languages.noMatch")}
          </p>
        ) : (
          <ol className="m-0 flex list-none flex-col p-0" aria-label={t("languages.textsIn", { language: lang.name })}>
            {visible.map((row) => (
              <RowEditor
                key={row.id}
                row={row}
                value={valueOf(row)}
                edited={row.id in edits}
                lang={lang}
                defaultName={defaultName}
                englishName={englishName}
                problem={problems[row.id]}
                onChange={(v) => edit(row.id, v)}
                t={t}
                known={known}
              />
            ))}
          </ol>
        )}

        {pages > 1 ? (
          <nav aria-label={t("languages.pagesOf")} className="flex flex-wrap items-center justify-between gap-2">
            <button type="button" className={kit.quiet} disabled={at === 0} onClick={() => setPage(at - 1)}>
              {t("common.previous")}
            </button>
            <span className="text-sm text-(--sp-muted)">{t("languages.range", { from: at * PAGE_SIZE + 1, to: Math.min(shown.length, (at + 1) * PAGE_SIZE), total: shown.length })}</span>
            <button type="button" className={kit.quiet} disabled={at >= pages - 1} onClick={() => setPage(at + 1)}>
              {t("common.next")}
            </button>
          </nav>
        ) : null}

        <div className="sticky bottom-3 z-10 flex flex-wrap items-center justify-end gap-3">
          {blocking ? <span className="text-sm font-semibold text-danger">{t("languages.fixBefore", { count: blocking })}</span> : null}
          <button type="button" className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border-0 bg-(--sp-ink) px-5 text-[14.5px] font-bold text-(--sp-surface) shadow-(--sp-lift) transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-45" disabled={busy || !pending || blocking > 0} onClick={() => void save()}>
            {pending ? t("languages.saveCount", { count: num(pending) }) : t("languages.saveTranslations")}
          </button>
        </div>
      </KitSection>
    </>
  );
}

function RowEditor({
  row,
  value,
  edited,
  lang,
  defaultName,
  englishName,
  problem,
  onChange,
  t,
  known,
}: {
  row: TranslationRow;
  value: string;
  edited: boolean;
  lang: LangInfo;
  defaultName: string;
  /** "English" in the dashboard's language: the app's own texts come in it. */
  englishName: string;
  problem?: { errors: string[]; warnings: string[] };
  onChange: (value: string) => void;
  t: DashT;
  known: (english: string) => string;
}) {
  const field = useRef<HTMLTextAreaElement>(null);
  // Where the cursor goes after a placeholder is inserted: set as the new text is shown, not a frame later (when it could undo a selection made since).
  const caret = useRef<number | null>(null);
  useLayoutEffect(() => {
    const el = field.current;
    if (!el || caret.current === null) return;
    el.focus();
    el.setSelectionRange(caret.current, caret.current);
    caret.current = null;
  }, [value]);
  const id = `row-${row.id.replace(/[^A-Za-z0-9_-]/g, "_")}`;
  const sourceName = row.kind === "content" ? defaultName : englishName;
  const where = row.kind === "content" ? whereIn(row.where, known) : row.where;
  const placeholders = Object.keys(row.placeholders ?? {});

  function insert(name: string) {
    const el = field.current;
    const token = `{${name}}`;
    if (!el) return onChange(value + token);
    const start = el.selectionStart ?? value.length;
    const end = el.selectionEnd ?? value.length;
    caret.current = start + token.length;
    onChange(value.slice(0, start) + token + value.slice(end));
  }

  return (
    <li className="flex flex-col gap-2.5 border-t border-(--sp-line-soft) py-4 first:border-t-0" data-row-id={row.id}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="min-w-0 text-xs font-semibold text-(--sp-muted)">
          {row.kind === "content" ? where : <code className="font-mono">{row.id}</code>}
          {row.kind === "interface" && row.where ? (
            <span className="font-normal">
              {" "}
              · <bdi>{row.where}</bdi>
            </span>
          ) : null}
        </span>
        <span className="flex flex-wrap gap-1.5">
          {edited ? <KitStatus tone="info">{t("languages.notSavedBadge")}</KitStatus> : null}
          {value.trim() ? (
            <KitStatus tone="success">{t("languages.yours")}</KitStatus>
          ) : row.builtin ? (
            <KitStatus tone="neutral">{t("languages.yallappsTranslation")}</KitStatus>
          ) : (
            <KitStatus tone="warn">{t("languages.missingBadge")}</KitStatus>
          )}
        </span>
      </div>
      <p className="m-0 rounded-xl bg-(--sp-soft) px-3.5 py-2.5 text-[15px] break-words whitespace-pre-wrap text-(--sp-ink)" id={`${id}-source`} dir="auto">
        <span className="sr-only">{sourceName}: </span>
        {row.source}
      </p>
      <label htmlFor={id} className="sr-only">
        {t("languages.forRow", { language: lang.name, where: row.kind === "content" ? where : row.id })}
      </label>
      <textarea
        ref={field}
        id={id}
        value={value}
        dir={lang.rtl ? "rtl" : "ltr"}
        lang={lang.code}
        rows={row.source.length > 80 || row.html ? 3 : 1}
        placeholder={row.builtin ?? t("languages.showsUntil", { language: sourceName })}
        aria-describedby={`${id}-source${problem ? ` ${id}-problem` : ""}`}
        aria-invalid={problem?.errors.length ? true : undefined}
        onChange={(e) => onChange(e.target.value)}
        className="input min-h-[44px] py-2.5"
      />
      {problem ? (
        <div id={`${id}-problem`} className="flex flex-col gap-0.5 text-sm">
          {problem.errors.map((e) => (
            <span key={e} role="alert" className="font-semibold text-danger">
              {known(e)}
            </span>
          ))}
          {problem.warnings.map((w) => (
            <span key={w} className="text-(--sp-muted)">
              {known(w)}
            </span>
          ))}
        </div>
      ) : null}
      <div className="flex flex-wrap items-center gap-2">
        {placeholders.length ? (
          <span className="flex flex-wrap items-center gap-1.5" aria-label={t("languages.placeholders")}>
            {placeholders.map((p) => (
              <button
                key={p}
                type="button"
                className="cursor-pointer rounded-full border border-(--sp-line) bg-(--sp-tile) px-2.5 py-0.5 font-mono text-xs font-semibold text-(--sp-ink) hover:border-(--sp-muted)"
                onClick={() => insert(p)}
                title={row.placeholders?.[p] === "int" ? t("languages.insertNumber", { placeholder: `{${p}}` }) : t("languages.insertValue", { placeholder: `{${p}}` })}
              >
                {`{${p}}`}
              </button>
            ))}
          </span>
        ) : null}
        <button type="button" className="text-sm font-semibold text-accent underline-offset-2 hover:underline" onClick={() => onChange(row.source)}>
          <Icon name="content_copy" size={16} className="me-1 align-[-3px]" />
          {t("languages.copySource", { language: sourceName })}
        </button>
        {row.builtin && !value.trim() ? (
          <button type="button" className="text-sm font-semibold text-accent underline-offset-2 hover:underline" onClick={() => onChange(row.builtin!)}>
            {t("languages.changeYallapps")}
          </button>
        ) : null}
        {value ? (
          <button type="button" className="text-sm font-semibold text-(--sp-muted) underline-offset-2 hover:underline" onClick={() => onChange("")}>
            {t("languages.clear")}
          </button>
        ) : null}
      </div>
    </li>
  );
}
