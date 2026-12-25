import type { Metadata } from "next";
import Link from "@/app/admin/link";
import { TrendChart } from "@/components/analytics-charts";
import { Icon } from "@/components/icon";
import { btn, Card, EmptyState } from "@/components/ui";
import { LANG_INFO, type Lang } from "@/i18n/config";
import { localePath } from "@/i18n/paths";
import { SERIES_COLORS } from "@/lib/analytics/chart-colors";
import { requireAdmin } from "@/lib/auth/session";
import { getStore } from "@/lib/data";
import { gscClient } from "@/lib/seo-bot/gsc";
import { addDays, dailySeries, latestDay, pagesForQueries, rankMoves, sumByQuery } from "@/lib/seo-bot/rankings";
import { gscSetting } from "@/lib/seo-bot/settings";
import type { SeoRankMove } from "@/lib/seo-bot/types";
import { CardHead, editHref, LangTag, PillNav, Stat } from "../kit";
import { figureGrid } from "../shared";

export const metadata: Metadata = { title: "SEO rankings" };
export const dynamic = "force-dynamic";

const RANGES = { "28": 28, "90": 90, "365": 365 } as const;
type Range = keyof typeof RANGES;
const PER_LIST = 40;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
const sum = (values: (number | null)[]) => values.reduce<number>((n, v) => n + (v ?? 0), 0);

function Moves({ title, moves, empty, up }: { title: string; moves: SeoRankMove[]; empty: string; up: boolean }) {
  return (
    <Card className="seo-rise p-4 sm:p-5">
      <div className="flex flex-col gap-3">
        <CardHead title={title} />
        {moves.length ? (
          <ol className="m-0 flex list-none flex-col p-0">
            {moves.map((m) => (
              <li key={`${m.lang}|${m.path}|${m.query}`} className="flex items-center gap-3 border-t border-line-soft py-2.5 first:border-t-0">
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <Link href={`/admin/seo/rankings?${new URLSearchParams({ q: m.query, lang: m.lang })}`} className="truncate text-sm font-semibold" dir={LANG_INFO[m.lang].dir} lang={m.lang}>
                    {m.query}
                  </Link>
                  <span className="truncate text-xs text-muted" dir="ltr">
                    {localePath(m.lang, m.path)}
                  </span>
                </span>
                <span className="flex shrink-0 items-center gap-1.5 text-sm tabular-nums">
                  <span className="text-muted">{m.before.toFixed(1)}</span>
                  <Icon name="arrow_forward" size={14} className="text-muted" />
                  <span className="font-bold">{m.after.toFixed(1)}</span>
                  <span className={`inline-flex h-6 min-w-12 items-center justify-center gap-0.5 rounded-md px-1.5 text-xs font-bold ${up ? "bg-success-bg text-success" : "bg-danger-bg text-danger"}`}>
                    <Icon name={up ? "arrow_upward" : "arrow_downward"} size={12} />
                    {Math.abs(m.before - m.after).toFixed(1)}
                  </span>
                </span>
              </li>
            ))}
          </ol>
        ) : (
          <p className="m-0 text-sm text-muted">{empty}</p>
        )}
      </div>
    </Card>
  );
}

/**
 * 277 Admin › SEO › Rankings: Search Console by day, kept by the bot: the
 * site's clicks, impressions and average position over time, the week's
 * winners and losers, which page ranks for which search, and one search's
 * trend. Needs Search Console connected (Settings).
 */
export default async function SeoRankingsPage({ searchParams }: PageProps<"/admin/seo/rankings">) {
  await requireAdmin();
  const params = await searchParams;
  const range: Range = one(params.range) in RANGES ? (one(params.range) as Range) : "28";
  const q = one(params.q).trim().slice(0, 200);
  const qLang = one(params.lang);
  const all = one(params.all) === "1";
  const store = await getStore();
  const today = new Date().toISOString().slice(0, 10);
  const [connection, totalsAll] = await Promise.all([gscSetting(store), store.listSeoRankDays({ from: addDays(today, -RANGES["365"] - 7), to: today, totals: true, limit: 500 })]);
  const client = gscClient();

  if (!totalsAll.length) {
    if (!client) {
      return (
        <EmptyState icon="leaderboard" title="Rankings need Search Console">
          Search Console isn&apos;t set up on this server yet: set SEARCH_CONSOLE_CLIENT_ID and SEARCH_CONSOLE_CLIENT_SECRET on Netlify (Phase 269.7 in the roadmap says how), then connect it
          in Settings. The bot then keeps each day&apos;s positions, clicks and impressions for every search and page.
        </EmptyState>
      );
    }
    return (
      <EmptyState
        icon="leaderboard"
        title={connection?.property ? "No rankings yet" : "Connect Search Console"}
        action={
          connection?.property ? undefined : (
            <Link href="/admin/seo/settings" className={`${btn.primary} h-11`}>
              Settings
            </Link>
          )
        }
      >
        {connection?.property
          ? connection.lastError
            ? `Search Console answered with an error: ${connection.lastError}. Connect it again in Settings.`
            : "The bot reads Search Console by day on its next run: the last 90 days the first time, then the latest days each run."
          : "Connect the site's Search Console in Settings. The bot then keeps each day's positions, clicks and impressions for every search and page."}
      </EmptyState>
    );
  }

  const to = latestDay(totalsAll)!;
  const from = addDays(to, -(RANGES[range] - 1));
  const series = dailySeries(
    totalsAll.filter((r) => r.day >= from),
    from,
    to,
  );
  const before = dailySeries(
    totalsAll.filter((r) => r.day < from),
    addDays(from, -RANGES[range]),
    addDays(from, -1),
  );
  const clicks = sum(series.clicks);
  const impressions = sum(series.impressions);
  const clicksBefore = sum(before.clicks);
  const positions = series.position.filter((p): p is number => p !== null);
  const avgPosition = positions.length ? Math.round((positions.reduce((n, p) => n + p, 0) / positions.length) * 10) / 10 : null;
  const [queryRows, weekRows] = await Promise.all([
    store.listSeoRankDays({ from, to, limit: 60_000 }),
    store.listSeoRankDays({ from: addDays(to, -13), to, limit: 60_000 }),
  ]);
  const moves = rankMoves(weekRows, { max: 8 });
  const byQuery = pagesForQueries(queryRows);
  const shownQueries = all ? byQuery : byQuery.slice(0, PER_LIST);
  const focus = q ? sumByQuery(queryRows.filter((r) => r.query === q && (!qLang || r.lang === qLang))) : [];
  const focusDays = q
    ? (() => {
        const rows = queryRows.filter((r) => r.query === q && (!qLang || r.lang === qLang));
        const byDay = new Map<string, { weighted: number; weight: number }>();
        for (const r of rows) {
          const d = byDay.get(r.day) ?? { weighted: 0, weight: 0 };
          d.weighted += r.position * Math.max(1, r.impressions);
          d.weight += Math.max(1, r.impressions);
          byDay.set(r.day, d);
        }
        return series.days.map((day) => {
          const d = byDay.get(day);
          return d ? Math.round((d.weighted / d.weight) * 10) / 10 : null;
        });
      })()
    : null;
  const href = (patch: { range?: Range; all?: boolean; q?: string | null }) => {
    const p = new URLSearchParams();
    const r = patch.range ?? range;
    if (r !== "28") p.set("range", r);
    if (patch.all ?? all) p.set("all", "1");
    const query = patch.q === undefined ? q : patch.q;
    if (query) {
      p.set("q", query);
      if (qLang && patch.q === undefined) p.set("lang", qLang);
    }
    const s = p.toString();
    return `/admin/seo/rankings${s ? `?${s}` : ""}`;
  };
  const change = clicksBefore > 0 ? Math.round(((clicks - clicksBefore) / clicksBefore) * 100) : null;

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-sm text-muted">Search Console, up to {to} (it&apos;s about two days behind)</span>
        <PillNav
          label="Days"
          items={(Object.keys(RANGES) as Range[]).map((r) => ({ href: href({ range: r }), label: r === "365" ? "12 months" : `${r} days`, on: range === r }))}
        />
      </div>

      <div className={figureGrid}>
        <Stat icon="north_east" label="Clicks" value={clicks.toLocaleString("en")} hint={change === null ? "From Google's results" : `${change >= 0 ? "+" : ""}${change}% on the ${RANGES[range]} days before`} tone={change === null ? null : change >= 0 ? "good" : "bad"} />
        <Stat icon="visibility" label="Impressions" value={impressions.toLocaleString("en")} hint="Times a page showed in results" />
        <Stat icon="leaderboard" label="Average position" value={avgPosition ?? "—"} hint="Of the site's pages in results; 1 is the top" />
        <Stat icon="search" label="Searches" value={byQuery.length.toLocaleString("en")} hint="Different searches the site showed for" />
      </div>

      <Card className="seo-rise p-4 sm:p-5">
        <div className="flex flex-col gap-5">
          <CardHead title="Clicks and impressions" hint="Each day, the whole site." />
          <div className="grid gap-6 xl:grid-cols-2">
            <div className="flex flex-col gap-2">
              <span className="text-xs font-bold tracking-wide text-muted uppercase">Clicks</span>
              <TrendChart label="Clicks from Google each day" days={series.days} series={[{ name: "Clicks", color: SERIES_COLORS.current, values: series.clicks }]} />
            </div>
            <div className="flex flex-col gap-2">
              <span className="text-xs font-bold tracking-wide text-muted uppercase">Impressions</span>
              <TrendChart label="Impressions in Google each day" days={series.days} series={[{ name: "Impressions", color: SERIES_COLORS.previous, values: series.impressions }]} />
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <span className="text-xs font-bold tracking-wide text-muted uppercase">Average position (higher on the chart is better)</span>
            <TrendChart label="Average position each day, 1 is the top" days={series.days} series={[{ name: "Position", color: SERIES_COLORS.current, values: series.position }]} invert />
          </div>
        </div>
      </Card>

      {q ? (
        <Card className="seo-rise p-4 sm:p-5">
          <div className="flex flex-col gap-4">
            <CardHead
              title={
                <span dir="auto">
                  &ldquo;{q}&rdquo;{qLang && (qLang as Lang) in LANG_INFO ? <span className="ms-2 text-sm font-semibold text-muted">{LANG_INFO[qLang as Lang].name}</span> : null}
                </span>
              }
              hint="Its position each day (higher on the chart is better), and the pages that show for it."
              actions={
                <Link href={href({ q: null })} className="text-sm font-semibold">
                  Close
                </Link>
              }
            />
            {focusDays ? <TrendChart label={`Position for ${q} each day`} days={series.days} series={[{ name: "Position", color: SERIES_COLORS.current, values: focusDays }]} invert /> : null}
            <ul className="m-0 flex list-none flex-col p-0">
              {focus
                .sort((a, b) => b.impressions - a.impressions)
                .map((r) => (
                  <li key={`${r.lang}:${r.path}`} className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-line-soft py-2.5 text-sm first:border-t-0">
                    <LangTag lang={r.lang} />
                    <Link href={editHref(r.path, r.lang)} className="min-w-0 flex-1 truncate font-semibold" dir="ltr">
                      {localePath(r.lang, r.path)}
                    </Link>
                    <span className="text-muted tabular-nums">
                      {r.clicks} clicks · {r.impressions} shown · position <strong className="text-midnight">{r.position.toFixed(1)}</strong>
                    </span>
                  </li>
                ))}
            </ul>
          </div>
        </Card>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-2">
        <Moves title={`Up this week${moves.to ? ` (to ${moves.to})` : ""}`} moves={moves.winners} up empty="No search moved up by half a place or more this week." />
        <Moves title="Down this week" moves={moves.losers} up={false} empty="No search moved down by half a place or more this week." />
      </div>

      <Card className="seo-rise overflow-hidden">
        <div className="border-b border-line-soft px-4 py-3.5 sm:px-5">
          <CardHead title="Which page ranks for which search" hint="The page Google shows most for each search, and any other page of ours it shows too (they compete with each other)." />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse text-sm">
            <thead>
              <tr className="text-xs text-muted">
                <th className="px-4 py-2.5 text-start font-semibold sm:ps-5">Search</th>
                <th className="px-3 py-2.5 text-start font-semibold">Page</th>
                <th className="px-3 py-2.5 text-end font-semibold">Clicks</th>
                <th className="px-3 py-2.5 text-end font-semibold">Shown</th>
                <th className="px-4 py-2.5 text-end font-semibold sm:pe-5">Position</th>
              </tr>
            </thead>
            <tbody>
              {shownQueries.map((r) => (
                <tr key={`${r.lang}|${r.query}`} className="border-t border-line-soft align-top">
                  <td className="px-4 py-2.5 sm:ps-5">
                    <Link href={`/admin/seo/rankings?${new URLSearchParams({ ...(range !== "28" ? { range } : {}), q: r.query, lang: r.lang })}`} className="font-semibold" dir={LANG_INFO[r.lang].dir} lang={r.lang}>
                      {r.query}
                    </Link>
                  </td>
                  <td className="px-3 py-2.5">
                    <span className="flex flex-col gap-0.5">
                      <Link href={editHref(r.path, r.lang)} className="break-all text-ink-3" dir="ltr">
                        {localePath(r.lang, r.path)}
                      </Link>
                      {r.others.length ? (
                        <span className="text-xs text-warn">
                          also{" "}
                          {r.others.slice(0, 3).map((o, i) => (
                            <span key={o.path} dir="ltr">
                              {i ? ", " : ""}
                              {localePath(o.lang, o.path)}
                            </span>
                          ))}
                        </span>
                      ) : null}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 text-end tabular-nums">{r.clicks}</td>
                  <td className="px-3 py-2.5 text-end tabular-nums">{r.impressions}</td>
                  <td className="px-4 py-2.5 text-end font-semibold tabular-nums sm:pe-5">{r.position.toFixed(1)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!all && byQuery.length > PER_LIST ? (
          <div className="border-t border-line-soft px-4 py-3 sm:px-5">
            <Link href={href({ all: true })} className="text-sm font-semibold">
              Show all {byQuery.length}
            </Link>
          </div>
        ) : null}
      </Card>
    </>
  );
}
