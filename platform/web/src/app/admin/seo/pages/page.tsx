import type { Metadata } from "next";
import Link from "@/app/admin/link";
import { DefaultSelect } from "@/components/default-select";
import { Icon } from "@/components/icon";
import { btn, EmptyState } from "@/components/ui";
import { LANG_INFO, LANGS, type Lang } from "@/i18n/config";
import { localePath } from "@/i18n/paths";
import { requireAdmin } from "@/lib/auth/session";
import { getStore } from "@/lib/data";
import { FIXABLE, ISSUE_LABEL } from "@/lib/seo-bot/audit";
import { hasOwnText } from "@/lib/seo-bot/fields";
import { DESC_MAX, DESC_MIN, textLength, TITLE_MAX, TITLE_MIN } from "@/lib/seo-bot/text";
import { KIND_LABEL, pagesData, type PageRow } from "../data";
import { editHref, LangTag, ScoreChip } from "../kit";

export const metadata: Metadata = { title: "SEO pages" };
export const dynamic = "force-dynamic";

const PER_PAGE = 50;
const STATES = { edited: "Text set", team: "Team's text", locked: "Locked", hidden: "Hidden from search", unlisted: "Out of the sitemap" } as const;
type State = keyof typeof STATES;
const ISSUE_FILTERS = { any: "With issues", fixable: "The bot can fix", team: "For the team", none: "No issues" } as const;
type IssueFilter = keyof typeof ISSUE_FILTERS;

const isLang = (v: unknown): v is Lang => typeof v === "string" && (LANGS as readonly string[]).includes(v);
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

function matchesState(row: PageRow, state: State): boolean {
  const o = row.override;
  switch (state) {
    case "edited":
      return hasOwnText(o);
    case "team":
      return o?.source === "team" && hasOwnText(o);
    case "locked":
      return Boolean(o?.locked);
    case "hidden":
      return Boolean(o?.noindex);
    case "unlisted":
      return Boolean(o?.noSitemap);
  }
}

function matchesIssues(row: PageRow, filter: IssueFilter): boolean {
  if (filter === "none") return row.issues.length === 0;
  if (filter === "fixable") return row.issues.some((i) => FIXABLE.has(i.type));
  if (filter === "team") return row.issues.some((i) => !FIXABLE.has(i.type));
  return row.issues.length > 0;
}

function Length({ n, min, max }: { n: number; min: number; max: number }) {
  const off = n < min || n > max;
  return <span className={`shrink-0 text-[11px] tabular-nums ${off ? "font-bold text-danger" : "text-muted"}`}>{n}</span>;
}

/**
 * 277 Admin › SEO › Pages: every page of the sitemap in each language, to
 * search and filter by kind, language, issues and state, each opening its
 * editor (title, description, share image, preview, lock, indexing).
 */
export default async function SeoPagesPage({ searchParams }: PageProps<"/admin/seo/pages">) {
  await requireAdmin();
  const params = await searchParams;
  const q = one(params.q).trim().toLowerCase().slice(0, 100);
  const lang = isLang(one(params.lang)) ? (one(params.lang) as Lang) : null;
  const kind = one(params.kind) in KIND_LABEL ? one(params.kind) : null;
  const issues = one(params.issues) in ISSUE_FILTERS ? (one(params.issues) as IssueFilter) : null;
  const state = one(params.state) in STATES ? (one(params.state) as State) : null;
  const page = Math.max(1, Math.min(200, Number(one(params.page)) || 1));
  const store = await getStore();
  const { rows, run } = await pagesData(store);
  const kinds = [...new Set(rows.map((r) => r.kind))].sort((a, b) => (KIND_LABEL[a] ?? a).localeCompare(KIND_LABEL[b] ?? b));
  const shown = rows
    .filter((r) => !lang || r.lang === lang)
    .filter((r) => !kind || r.kind === kind)
    .filter((r) => !issues || matchesIssues(r, issues))
    .filter((r) => !state || matchesState(r, state))
    .filter((r) => !q || r.path.toLowerCase().includes(q) || localePath(r.lang, r.path).toLowerCase().includes(q) || r.title.toLowerCase().includes(q) || r.description.toLowerCase().includes(q));
  const pages = Math.max(1, Math.ceil(shown.length / PER_PAGE));
  const at = Math.min(page, pages);
  const list = shown.slice((at - 1) * PER_PAGE, at * PER_PAGE);
  const query = (patch: Record<string, string | number | null>) => {
    const next = new URLSearchParams(Object.entries({ q, lang, kind, issues, state, page: null, ...patch }).filter((e): e is [string, string] => e[1] !== null && e[1] !== "" && e[1] !== undefined).map(([k, v]) => [k, String(v)]));
    const s = next.toString();
    return `/admin/seo/pages${s ? `?${s}` : ""}`;
  };

  return (
    <>
      <form method="get" action="/admin/seo/pages" role="search" aria-label="Find pages" className="seo-rise flex flex-wrap items-end gap-3 rounded-2xl border border-line bg-white p-4">
        <label className="flex min-w-[220px] flex-[2_1_260px] flex-col gap-1 text-sm font-semibold">
          Search
          <span className="relative block">
            <Icon name="search" size={18} className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-muted" />
            <input name="q" type="search" defaultValue={q} placeholder="An address, a title or words of a description" className="input w-full ps-9 font-normal" />
          </span>
        </label>
        <label className="flex min-w-[140px] flex-[1_1_140px] flex-col gap-1 text-sm font-semibold">
          Language
          <DefaultSelect name="lang" defaultValue={lang ?? ""} className="input font-normal">
            <option value="">All</option>
            {LANGS.map((l) => (
              <option key={l} value={l}>
                {LANG_INFO[l].name}
              </option>
            ))}
          </DefaultSelect>
        </label>
        <label className="flex min-w-[150px] flex-[1_1_150px] flex-col gap-1 text-sm font-semibold">
          Kind
          <DefaultSelect name="kind" defaultValue={kind ?? ""} className="input font-normal">
            <option value="">All</option>
            {kinds.map((k) => (
              <option key={k} value={k}>
                {KIND_LABEL[k] ?? k}
              </option>
            ))}
          </DefaultSelect>
        </label>
        <label className="flex min-w-[150px] flex-[1_1_150px] flex-col gap-1 text-sm font-semibold">
          Issues
          <DefaultSelect name="issues" defaultValue={issues ?? ""} className="input font-normal">
            <option value="">Any</option>
            {Object.entries(ISSUE_FILTERS).map(([k, label]) => (
              <option key={k} value={k}>
                {label}
              </option>
            ))}
          </DefaultSelect>
        </label>
        <label className="flex min-w-[150px] flex-[1_1_150px] flex-col gap-1 text-sm font-semibold">
          State
          <DefaultSelect name="state" defaultValue={state ?? ""} className="input font-normal">
            <option value="">Any</option>
            {Object.entries(STATES).map(([k, label]) => (
              <option key={k} value={k}>
                {label}
              </option>
            ))}
          </DefaultSelect>
        </label>
        <div className="flex gap-2">
          <button type="submit" className={`${btn.primary} h-11`}>
            Show
          </button>
          {q || lang || kind || issues || state ? (
            <Link href="/admin/seo/pages" className={`${btn.ghost} h-11`}>
              Clear
            </Link>
          ) : null}
        </div>
      </form>

      <p className="m-0 text-sm text-ink-4" aria-live="polite">
        {shown.length === rows.length ? `${rows.length} pages` : `${shown.length} of ${rows.length} pages`}
        {run?.audit ? null : " · no audit yet: titles and issues show after the bot's first run"}
      </p>

      {list.length === 0 ? (
        <EmptyState icon="search" title="No pages here">
          Try other filters, or clear them.
        </EmptyState>
      ) : (
        <ul aria-label="Pages" className="m-0 flex list-none flex-col overflow-hidden rounded-2xl border border-line bg-white p-0">
          {list.map((row) => {
            const o = row.override;
            const fixable = row.issues.filter((i) => FIXABLE.has(i.type)).length;
            return (
              <li key={`${row.lang}:${row.path}`} className="border-t border-line-soft first:border-t-0">
                <Link
                  href={editHref(row.path, row.lang)}
                  className="group grid gap-x-5 gap-y-2 px-4 py-3.5 text-midnight no-underline transition-colors hover:bg-sand hover:text-midnight sm:px-5 md:grid-cols-[minmax(0,15rem)_minmax(0,1fr)_auto]"
                >
                  <span className="flex min-w-0 flex-col gap-1">
                    <span className="flex items-center gap-2">
                      <LangTag lang={row.lang} />
                      <span className="min-w-0 truncate text-sm font-bold" dir="ltr">
                        {localePath(row.lang, row.path)}
                      </span>
                    </span>
                    <span className="flex flex-wrap items-center gap-1.5 text-xs text-muted">
                      {KIND_LABEL[row.kind] ?? row.kind}
                      {o?.locked ? (
                        <span className="inline-flex items-center gap-0.5 text-ink-3" title="Locked: the bot never changes it">
                          <Icon name="lock" size={14} /> Locked
                        </span>
                      ) : null}
                      {o?.noindex ? (
                        <span className="inline-flex items-center gap-0.5 text-danger" title="Hidden from search engines">
                          <Icon name="visibility_off" size={14} /> Hidden
                        </span>
                      ) : o?.noSitemap ? (
                        <span className="inline-flex items-center gap-0.5 text-warn">Out of the sitemap</span>
                      ) : null}
                      {hasOwnText(o) ? <span className="text-ink-3">{o?.source === "team" ? "Team's text" : "Bot's text"}</span> : null}
                    </span>
                  </span>
                  <span className="flex min-w-0 flex-col gap-0.5" dir={LANG_INFO[row.lang].dir} lang={row.lang}>
                    {row.known ? (
                      <>
                        <span className="flex min-w-0 items-baseline gap-2">
                          <span className="truncate text-sm font-semibold text-midnight">{row.title || "(no title)"}</span>
                          <Length n={textLength(row.title)} min={TITLE_MIN} max={TITLE_MAX} />
                        </span>
                        <span className="flex min-w-0 items-baseline gap-2">
                          <span className="truncate text-[13px] text-ink-4">{row.description || "(no description)"}</span>
                          <Length n={textLength(row.description)} min={DESC_MIN} max={DESC_MAX} />
                        </span>
                      </>
                    ) : (
                      <span className="text-sm text-muted">Read on the bot&apos;s first run</span>
                    )}
                  </span>
                  <span className="flex items-center gap-2 md:justify-end">
                    {row.issues.length ? (
                      <span
                        className={`inline-flex h-6 items-center gap-1 rounded-md px-2 text-xs font-bold ${fixable ? "bg-warn-bg text-warn" : "bg-line-soft text-ink-3"}`}
                        title={row.issues.map((i) => ISSUE_LABEL[i.type]).join(", ")}
                      >
                        {row.issues.length} {row.issues.length === 1 ? "issue" : "issues"}
                      </span>
                    ) : row.known ? (
                      <span className="inline-flex h-6 items-center gap-1 rounded-md bg-success-bg px-2 text-xs font-bold text-success">
                        <Icon name="check" size={14} /> Fine
                      </span>
                    ) : null}
                    <span className="inline-flex items-center gap-1" title="Speed on phones (PageSpeed score)">
                      <Icon name="smartphone" size={16} className="text-muted" />
                      <ScoreChip score={row.mobile?.score} label="Speed on phones" />
                    </span>
                    <Icon name="chevron_right" size={20} className="text-muted transition-transform group-hover:translate-x-0.5" />
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}

      {pages > 1 ? (
        <nav aria-label="Pages of the list" className="flex flex-wrap items-center gap-3 text-sm">
          {at > 1 ? <Link href={query({ page: at - 1 })}>Previous</Link> : null}
          <span className="text-muted">
            Page {at} of {pages}
          </span>
          {at < pages ? <Link href={query({ page: at + 1 })}>Next</Link> : null}
        </nav>
      ) : null}
    </>
  );
}
