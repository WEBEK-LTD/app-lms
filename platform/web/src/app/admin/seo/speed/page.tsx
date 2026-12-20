import type { Metadata } from "next";
import Link from "@/app/admin/link";
import { checkSpeedNowAction } from "@/app/actions/admin-seo-pages";
import { Icon } from "@/components/icon";
import { btn, Card, EmptyState, formatDate, Notice } from "@/components/ui";
import { localePath } from "@/i18n/paths";
import { can } from "@/lib/admin/permissions";
import { requireAdmin } from "@/lib/auth/session";
import { getStore } from "@/lib/data";
import { siteUrl } from "@/lib/seo";
import { seoBotSetting } from "@/lib/seo-bot/settings";
import { rate, shownVitals, speedCheckable } from "@/lib/seo-bot/speed";
import type { SeoSpeed, SeoSpeedStrategy } from "@/lib/seo-bot/types";
import { clsText, editHref, LangTag, msText, PillNav, RatedValue, ScoreChip, seconds, Stat } from "../kit";
import { figureGrid } from "../shared";

export const metadata: Metadata = { title: "SEO speed" };
export const dynamic = "force-dynamic";

const MORE = 50;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

/** The worst first: no score last, then the lowest score, then the slowest LCP. */
function worstFirst(a: SeoSpeed, b: SeoSpeed): number {
  if ((a.score === null) !== (b.score === null)) return a.score === null ? 1 : -1;
  return (a.score ?? 0) - (b.score ?? 0) || (shownVitals(b).lcpMs ?? 0) - (shownVitals(a).lcpMs ?? 0) || a.path.localeCompare(b.path);
}

const share = (rows: readonly SeoSpeed[], test: (row: SeoSpeed) => boolean) => rows.filter(test).length;

/**
 * 277 Admin › SEO › Speed: Core Web Vitals and Google's PageSpeed score of
 * each page checked (a few each run, on phones and computers, again after a
 * week), the slowest first. Real visits' figures when Chrome has them, else
 * the lab test's.
 */
export default async function SeoSpeedPage({ searchParams }: PageProps<"/admin/seo/speed">) {
  const { adminRole } = await requireAdmin();
  const edit = can(adminRole, "seo.manage");
  const params = await searchParams;
  const strategy: SeoSpeedStrategy = one(params.on) === "desktop" ? "desktop" : "mobile";
  const all = one(params.all) === "1";
  const store = await getStore();
  const [speed, setting] = await Promise.all([store.listSeoSpeed(), seoBotSetting(store)]);
  const base = siteUrl();
  const checkable = speedCheckable(base);
  const rows = speed.filter((s) => s.strategy === strategy).sort(worstFirst);
  const scored = rows.filter((r) => r.score !== null);
  const average = scored.length ? Math.round(scored.reduce((n, r) => n + r.score!, 0) / scored.length) : null;
  const poorLcp = share(scored, (r) => rate("lcp", shownVitals(r).lcpMs) === "poor");
  const poorCls = share(scored, (r) => rate("cls", shownVitals(r).cls) === "poor");
  const latest = rows.reduce<Date | null>((at, r) => (!at || r.checkedAt > at ? r.checkedAt : at), null);
  const shown = all ? rows : rows.slice(0, MORE);
  const href = (patch: { on?: SeoSpeedStrategy; all?: boolean }) => {
    const q = new URLSearchParams();
    if ((patch.on ?? strategy) === "desktop") q.set("on", "desktop");
    if (patch.all ?? all) q.set("all", "1");
    const s = q.toString();
    return `/admin/seo/speed${s ? `?${s}` : ""}`;
  };

  return (
    <>
      {!checkable ? (
        <Notice tone="neutral" icon="info">
          Google can only check a public https address. This server&apos;s address ({base}) isn&apos;t one, so the speed checks run on the live site only.
        </Notice>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <PillNav
          label="Measured on"
          items={[
            { href: href({ on: "mobile" }), label: "Phones", on: strategy === "mobile" },
            { href: href({ on: "desktop" }), label: "Computers", on: strategy === "desktop" },
          ]}
        />
        {edit && checkable ? (
          <form action={checkSpeedNowAction}>
            <input type="hidden" name="from" value="/admin/seo/speed" />
            <button type="submit" className={`${btn.secondary} h-10`}>
              <Icon name="timer" size={18} />
              Check the next pages now
            </button>
          </form>
        ) : null}
      </div>

      <div className={figureGrid}>
        <Stat icon="timer" label="Average score" value={average ?? "—"} hint={scored.length ? `Of ${scored.length} ${scored.length === 1 ? "page" : "pages"} checked; 90 and over is good` : "After the first checks; 90 and over is good"} tone={average === null ? null : average >= 90 ? "good" : average < 50 ? "bad" : null} />
        <Stat icon="hourglass_top" label="Slow to show" value={poorLcp} hint="LCP over 4 seconds" tone={poorLcp ? "bad" : scored.length ? "good" : null} />
        <Stat icon="devices" label="Jumpy layout" value={poorCls} hint="CLS over 0.25" tone={poorCls ? "bad" : scored.length ? "good" : null} />
        <Stat icon="schedule" label="Last check" value={latest ? formatDate(latest) : "—"} hint={`${setting.speedPages} pages a run, each again after a week`} />
      </div>

      {rows.length === 0 ? (
        <EmptyState icon="timer" title="No speed checks yet">
          {setting.speedPages > 0 ? "The bot checks a few pages with Google PageSpeed Insights on each run, the home pages first." : "Speed checks are off: set how many pages a run checks in Settings."}
        </EmptyState>
      ) : (
        <Card className="seo-rise overflow-hidden">
          <div className="hidden grid-cols-[minmax(0,1fr)_64px_84px_72px_84px_96px] gap-4 border-b border-line-soft px-5 py-2.5 text-xs font-semibold text-muted md:grid">
            <span>Page, the slowest first</span>
            <span className="text-center">Score</span>
            <span className="text-center" title="Largest Contentful Paint: when the main content shows">
              LCP
            </span>
            <span className="text-center" title="Cumulative Layout Shift: how much the page jumps while loading">
              CLS
            </span>
            <span className="text-center" title="Interaction to Next Paint: how fast it answers a tap (real visits only)">
              INP
            </span>
            <span className="text-end">Checked</span>
          </div>
          <ul aria-label="Pages by speed" className="m-0 flex list-none flex-col p-0">
            {shown.map((row) => {
              const v = shownVitals(row);
              return (
                <li key={`${row.lang}:${row.path}`} className="border-t border-line-soft first:border-t-0">
                  <Link
                    href={editHref(row.path, row.lang)}
                    className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 px-4 py-3 text-midnight no-underline transition-colors hover:bg-sand hover:text-midnight sm:px-5 md:grid-cols-[minmax(0,1fr)_64px_84px_72px_84px_96px]"
                  >
                    <span className="flex min-w-0 flex-col gap-0.5">
                      <span className="flex min-w-0 items-center gap-2">
                        <LangTag lang={row.lang} />
                        <span className="truncate text-sm font-semibold" dir="ltr">
                          {localePath(row.lang, row.path)}
                        </span>
                      </span>
                      {row.error ? (
                        <span className="text-xs text-danger">{row.error}</span>
                      ) : (
                        <span className="text-xs text-muted">{v.field ? `Real visits${row.fieldSource === "origin" ? " (the whole site's)" : ""}` : "Lab test"}</span>
                      )}
                    </span>
                    <span className="justify-self-end md:justify-self-center">
                      <ScoreChip score={row.error ? null : row.score} label="PageSpeed score" />
                    </span>
                    <span className="col-span-2 flex flex-wrap items-center gap-2 text-xs text-muted md:contents">
                      <span className="flex items-center gap-1 md:justify-self-center">
                        <span className="md:hidden">LCP</span>
                        <RatedValue rating={rate("lcp", v.lcpMs)}>{seconds(v.lcpMs)}</RatedValue>
                      </span>
                      <span className="flex items-center gap-1 md:justify-self-center">
                        <span className="md:hidden">CLS</span>
                        <RatedValue rating={rate("cls", v.cls)}>{clsText(v.cls)}</RatedValue>
                      </span>
                      <span className="flex items-center gap-1 md:justify-self-center">
                        <span className="md:hidden">INP</span>
                        <RatedValue rating={rate("inp", v.inpMs)}>{msText(v.inpMs)}</RatedValue>
                      </span>
                      <span className="ms-auto tabular-nums md:ms-0 md:justify-self-end">{formatDate(row.checkedAt)}</span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
          {!all && rows.length > MORE ? (
            <div className="border-t border-line-soft px-4 py-3 sm:px-5">
              <Link href={href({ all: true })} className="text-sm font-semibold">
                Show all {rows.length}
              </Link>
            </div>
          ) : null}
        </Card>
      )}

      <p className="m-0 max-w-[860px] text-xs leading-relaxed text-muted">
        From Google PageSpeed Insights, which works without a key. For a larger daily quota, set PAGESPEED_API_KEY on Netlify (optional). INP needs real visits, so a page without
        enough of them shows none.
      </p>
    </>
  );
}
