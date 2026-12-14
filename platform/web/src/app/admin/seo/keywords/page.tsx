import type { Metadata } from "next";
import Link from "next/link";
import { Badge, EmptyState, formatDateTime, Notice } from "@/components/ui";
import { LANG_INFO } from "@/i18n/config";
import { requireAdmin } from "@/lib/auth/session";
import { getStore } from "@/lib/data";
import { gscClient } from "@/lib/seo-bot/gsc";
import { gscSetting } from "@/lib/seo-bot/settings";
import { cell, PageLink, Said, Table } from "../shared";

export const metadata: Metadata = { title: "SEO keywords" };
export const dynamic = "force-dynamic";

const SOURCE_LABEL = { gsc: "Search Console", competitor: "Competitors", suggest: "Google suggestions" } as const;

/**
 * 269 Admin › SEO › Keywords: our queries from Search Console (clicks,
 * impressions, position), the competitors' phrases, the gap (theirs that
 * none of our pages targets) and the page each keyword belongs to.
 */
export default async function SeoKeywordsPage() {
  await requireAdmin();
  const store = await getStore();
  const [run, gsc] = await Promise.all([store.latestSeoRunWith("keywords"), gscSetting(store)]);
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
