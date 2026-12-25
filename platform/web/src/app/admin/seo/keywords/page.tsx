import type { Metadata } from "next";
import Link from "@/app/admin/link";
import { DefaultSelect } from "@/components/default-select";
import { Icon } from "@/components/icon";
import { Badge, btn, Card, EmptyState, formatDateTime, Notice } from "@/components/ui";
import { LANG_INFO, type Lang } from "@/i18n/config";
import { localePath } from "@/i18n/paths";
import { requireAdmin } from "@/lib/auth/session";
import { getStore } from "@/lib/data";
import { compareKeyword } from "@/lib/seo-bot/compare-keyword";
import { gscClient } from "@/lib/seo-bot/gsc";
import { gscSetting } from "@/lib/seo-bot/settings";
import type { SeoKeywordData, SeoPageFacts } from "@/lib/seo-bot/types";
import { CardHead, editHref, LangTag } from "../kit";
import { cell, PageLink, Said, Table } from "../shared";

export const metadata: Metadata = { title: "SEO keywords" };
export const dynamic = "force-dynamic";

const SOURCE_LABEL = { gsc: "Search Console", competitor: "Competitors", suggest: "Google suggestions" } as const;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

/** 277 One keyword: our page's title and description next to the competitor pages the bot read that say it, and the words they use that we don't. */
function UsAndThem({ data, facts, pick }: { data: SeoKeywordData; facts: readonly SeoPageFacts[]; pick: string }) {
  const seen = new Set<string>();
  const choices = data.mapped
    .filter((m) => m.path && m.source !== "suggest")
    .filter((m) => {
      const key = `${m.lang}|${m.keyword}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, 80);
  if (!choices.length) return null;
  const chosen = choices.find((c) => `${c.lang}|${c.keyword}` === pick) ?? choices[0]!;
  const lang: Lang = chosen.lang;
  const page = facts.find((f) => f.lang === lang && f.path === chosen.path) ?? null;
  const compared = compareKeyword(chosen.keyword, lang, page, data.pages ?? []);
  const dir = LANG_INFO[lang].dir;
  return (
    <Card className="seo-rise p-4 sm:p-5">
      <div className="flex flex-col gap-5">
        <CardHead
          id="us-and-them"
          title="Us and competitors, by keyword"
          hint="Our page's title and description next to the competitor pages the bot read that say the keyword, and the words they use that we don't."
        />
        <form method="get" action="/admin/seo/keywords#us-and-them" className="flex flex-wrap items-end gap-2">
          <label className="flex min-w-[240px] flex-1 flex-col gap-1 text-sm font-semibold">
            Keyword
            <DefaultSelect name="k" defaultValue={`${chosen.lang}|${chosen.keyword}`} className="input font-normal">
              {choices.map((c) => (
                <option key={`${c.lang}|${c.keyword}`} value={`${c.lang}|${c.keyword}`}>
                  {c.keyword} ({c.lang.toUpperCase()}, {SOURCE_LABEL[c.source]})
                </option>
              ))}
            </DefaultSelect>
          </label>
          <button type="submit" className={`${btn.secondary} h-11`}>
            Compare
          </button>
        </form>

        <div className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
          <div className="flex flex-col gap-2.5 rounded-xl border border-midnight/15 bg-sand p-4">
            <span className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold tracking-wide text-muted uppercase">Our page</span>
              <LangTag lang={lang} />
            </span>
            {page ? (
              <>
                <Link href={editHref(page.path, lang)} className="text-sm font-semibold break-all" dir="ltr">
                  {localePath(lang, page.path)}
                </Link>
                <span className="text-[15px] font-bold text-midnight" dir={dir} lang={lang}>
                  {page.title}
                </span>
                <span className="text-sm text-ink-4" dir={dir} lang={lang}>
                  {page.description}
                </span>
                <span className="flex flex-wrap gap-1.5">
                  <Badge tone={compared.oursSays.title ? "success" : "warn"}>{compared.oursSays.title ? "Title says it" : "Not in the title"}</Badge>
                  <Badge tone={compared.oursSays.description ? "success" : "warn"}>{compared.oursSays.description ? "Description says it" : "Not in the description"}</Badge>
                </span>
              </>
            ) : (
              <span className="text-sm text-muted">The page shows here after the next audit.</span>
            )}
          </div>
          <div className="flex flex-col gap-2">
            <span className="text-xs font-bold tracking-wide text-muted uppercase">Competitors that say it</span>
            {data.pages === undefined ? (
              <p className="m-0 text-sm text-muted">The competitor pages show here after the bot&apos;s next run.</p>
            ) : compared.theirs.length ? (
              <ul className="m-0 flex list-none flex-col gap-2 p-0">
                {compared.theirs.map((p) => (
                  <li key={p.url} className="flex flex-col gap-1 rounded-xl border border-line-soft p-3">
                    <span className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
                      <span className="font-bold text-ink-3">{p.site}</span>
                      <a href={p.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-0.5 break-all" dir="ltr">
                        {p.url.replace(/^https?:\/\//, "").slice(0, 60)}
                        <Icon name="open_in_new" size={12} />
                      </a>
                    </span>
                    <span className="text-sm font-semibold text-midnight" dir={dir} lang={lang}>
                      {p.title || "(no title)"}
                    </span>
                    {p.description ? (
                      <span className="text-[13px] text-ink-4" dir={dir} lang={lang}>
                        {p.description}
                      </span>
                    ) : null}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="m-0 text-sm text-muted">None of the competitor pages read says it.</p>
            )}
          </div>
        </div>

        {compared.gap.length ? (
          <div className="flex flex-col gap-2">
            <span className="text-xs font-bold tracking-wide text-muted uppercase">Words they use that our page doesn&apos;t</span>
            <p className="m-0 flex flex-wrap gap-1.5" dir={dir} lang={lang}>
              {compared.gap.map((g) => (
                <span key={g.word} className="inline-flex h-7 items-center gap-1.5 rounded-full border border-line bg-white px-3 text-[13px]">
                  {g.word}
                  <span className="text-xs text-muted tabular-nums">{g.pages}</span>
                </span>
              ))}
            </p>
          </div>
        ) : null}
      </div>
    </Card>
  );
}

/**
 * 269 Admin › SEO › Keywords: our queries from Search Console (clicks,
 * impressions, position), the competitors' phrases, the gap (theirs that
 * none of our pages targets) and the page each keyword belongs to.
 */
export default async function SeoKeywordsPage({ searchParams }: PageProps<"/admin/seo/keywords">) {
  await requireAdmin();
  const pick = one((await searchParams).k).slice(0, 220);
  const store = await getStore();
  const [run, gsc, auditRun] = await Promise.all([store.latestSeoRunWith("keywords"), gscSetting(store), store.latestSeoRunWith("audit")]);
  const data = run?.keywords ?? null;
  const gscOn = Boolean(gsc);
  return (
    <>
      {data ? (
        <p className="m-0 text-sm text-ink-4">
          Read {formatDateTime(new Date(data.at))}: {data.gsc.length} Search Console rows, {data.pagesRead} competitor pages ({data.pagesSkipped.length} skipped),{" "}
          {data.competitors.length} phrases, {data.gap.length} in the gap.
        </p>
      ) : null}

      {data ? <UsAndThem data={data} facts={auditRun?.facts ?? []} pick={pick} /> : null}

      <div className="flex flex-col gap-2">
        <h2 className="m-0 text-lg font-bold">Our searches (Search Console, last 28 days)</h2>
        {!gscOn ? (
          <Notice tone="neutral" icon="travel_explore">
            {gscClient() ? (
              <>
                Search Console isn&apos;t connected. <Link href="/admin/seo/settings">Connect it in Settings</Link> to see the words people search for that show our pages.
              </>
            ) : (
              <>Search Console isn&apos;t set up on the server yet (Settings says what it needs).</>
            )}
          </Notice>
        ) : data?.gscError ? (
          <Notice tone="warn" icon="error">
            Search Console didn&apos;t answer on the last run: {data.gscError}
          </Notice>
        ) : null}
        {gscOn ? (
          <Table label="Search Console queries" head={["Query", "Page", "Clicks", "Impressions", "CTR", "Position"]} empty={data?.gsc.length ? undefined : "No queries yet."}>
            {(data?.gsc ?? []).slice(0, 150).map((row) => (
              <tr key={`${row.query}|${row.lang}|${row.path}`} className="border-t border-line-soft">
                <td className={cell}>
                  <Said text={row.query} lang={row.lang} />
                </td>
                <td className={cell}>
                  <PageLink path={row.path} lang={row.lang} />
                </td>
                <td className={`${cell} tabular-nums`}>{row.clicks}</td>
                <td className={`${cell} tabular-nums`}>{row.impressions}</td>
                <td className={`${cell} tabular-nums`}>{(row.ctr * 100).toFixed(1)}%</td>
                <td className={`${cell} tabular-nums`}>{row.position.toFixed(1)}</td>
              </tr>
            ))}
          </Table>
        ) : null}
      </div>

      {!data ? (
        <EmptyState icon="travel_explore" title="No keywords yet">
          The bot reads them on its next run (Run now on the Overview).
        </EmptyState>
      ) : (
        <>
          <div className="flex flex-col gap-2">
            <h2 className="m-0 text-lg font-bold">The gap: competitors&apos; words none of our pages targets</h2>
            <p className="m-0 text-sm text-muted">Ideas for you: the bot never writes one on its own. To use one, open the page and set it as its focus keyword.</p>
            <Table label="Keyword gap" head={["Phrase", "Language", "Best page for it"]} minWidth={560} empty={data.gap.length ? undefined : "No gap: our pages say every phrase the competitors lean on."}>
              {data.gap.slice(0, 100).map((g) => (
                <tr key={`${g.lang}:${g.keyword}`} className="border-t border-line-soft">
                  <td className={cell}>
                    <Said text={g.keyword} lang={g.lang} />
                  </td>
                  <td className={cell}>{LANG_INFO[g.lang].name}</td>
                  <td className={cell}>{g.path ? <PageLink path={g.path} lang={g.lang} /> : <span className="text-muted">No page fits</span>}</td>
                </tr>
              ))}
            </Table>
          </div>

          <div className="flex flex-col gap-2">
            <h2 className="m-0 text-lg font-bold">Competitors&apos; phrases</h2>
            <Table label="Competitors' phrases" head={["Phrase", "Language", "Sites", "Weight", "Seen on"]} empty={data.competitors.length ? undefined : "No competitor pages were read on the last run."}>
              {data.competitors.slice(0, 120).map((p) => (
                <tr key={`${p.lang}:${p.phrase}`} className="border-t border-line-soft">
                  <td className={cell}>
                    <Said text={p.phrase} lang={p.lang} />
                  </td>
                  <td className={cell}>{LANG_INFO[p.lang].name}</td>
                  <td className={`${cell} tabular-nums`}>{p.sites}</td>
                  <td className={`${cell} tabular-nums`}>{p.weight}</td>
                  <td className={`${cell} text-xs break-all`}>
                    {p.sources.map((s) => (
                      <span key={s} className="block">
                        {s}
                      </span>
                    ))}
                  </td>
                </tr>
              ))}
            </Table>
          </div>

          <div className="flex flex-col gap-2">
            <h2 className="m-0 text-lg font-bold">Every keyword and its page</h2>
            <Table label="Keyword map" head={["Keyword", "From", "Page", "Targeted"]} minWidth={640} empty={data.mapped.length ? undefined : "No keywords."}>
              {data.mapped.slice(0, 200).map((m) => (
                <tr key={`${m.source}:${m.lang}:${m.keyword}`} className="border-t border-line-soft">
                  <td className={cell}>
                    <Said text={m.keyword} lang={m.lang} />
                  </td>
                  <td className={cell}>{SOURCE_LABEL[m.source]}</td>
                  <td className={cell}>{m.path ? <PageLink path={m.path} lang={m.lang} /> : <span className="text-muted">No page fits</span>}</td>
                  <td className={cell}>{m.targeted ? <Badge tone="success">Yes</Badge> : <Badge tone="warn">Not yet</Badge>}</td>
                </tr>
              ))}
            </Table>
          </div>

          {data.suggestions.length ? (
            <div className="flex flex-col gap-2">
              <h2 className="m-0 text-lg font-bold">Google suggestions</h2>
              <p className="m-0 flex flex-wrap gap-1.5">
                {data.suggestions.map((s) => (
                  <Badge key={s} tone="neutral">
                    {s}
                  </Badge>
                ))}
              </p>
            </div>
          ) : null}

          {data.pagesSkipped.length ? (
            <details className="rounded-2xl border border-line bg-white p-4 text-sm">
              <summary className="cursor-pointer font-semibold">Competitor pages skipped ({data.pagesSkipped.length})</summary>
              <ul className="m-0 mt-2 flex list-none flex-col gap-1 p-0">
                {data.pagesSkipped.map((s) => (
                  <li key={s.url} className="break-all">
                    {s.url}: <span className="text-muted">{s.why}</span>
                  </li>
                ))}
              </ul>
            </details>
          ) : null}
        </>
      )}
    </>
  );
}
