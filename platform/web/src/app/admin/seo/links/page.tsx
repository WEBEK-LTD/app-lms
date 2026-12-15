import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/icon";
import { Card, EmptyState, formatDateTime } from "@/components/ui";
import { LANGS, type Lang } from "@/i18n/config";
import { localePath } from "@/i18n/paths";
import { requireAdmin } from "@/lib/auth/session";
import { getStore } from "@/lib/data";
import { siteUrl } from "@/lib/seo";
import { ORPHAN_MAX_INBOUND } from "@/lib/seo-bot/links";
import { langAddress, splitLang } from "@/lib/seo-bot/redirect-rules";
import { seoBotSetting } from "@/lib/seo-bot/settings";
import { CardHead, editHref, LangTag, PillNav, Stat } from "../kit";
import { figureGrid } from "../shared";

export const metadata: Metadata = { title: "SEO links" };
export const dynamic = "force-dynamic";

const MORE = 40;
const isLang = (v: unknown): v is Lang => typeof v === "string" && (LANGS as readonly string[]).includes(v);
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

/** A full address of ours as its path; another site's as it is. */
function pathOf(url: string, base: string): string {
  if (url === "Search Console") return url;
  return url.startsWith(base) ? url.slice(base.length) || "/" : url;
}

function statusText(status: number): string {
  return status === 0 ? "No answer" : String(status);
}

/**
 * 277 Admin › SEO › Links: what the bot's link check found on its last run:
 * links to addresses that answer an error, pages few of ours link to (with
 * pages that could, as they share its words), and pages that answered an
 * error themselves. A report: the bot changes no page's links.
 */
export default async function SeoLinksPage({ searchParams }: PageProps<"/admin/seo/links">) {
  await requireAdmin();
  const params = await searchParams;
  const lang = isLang(one(params.lang)) ? (one(params.lang) as Lang) : null;
  const all = one(params.all) === "1";
  const store = await getStore();
  const [run, setting] = await Promise.all([store.latestSeoRunWith("links"), seoBotSetting(store)]);
  const links = run?.links ?? null;
  const base = siteUrl();

  if (!links) {
    return (
      <EmptyState icon="link" title="No link check yet">
        {setting.linkPages > 0
          ? "The bot reads the website's pages for their links after its changes, on its next run. Broken links and pages few others link to show here then."
          : "The link check is off: set how many pages it reads in Settings."}
      </EmptyState>
    );
  }

  const broken = links.broken.filter((b) => !lang || splitLang(b.target).lang === lang);
  const orphans = links.orphans.filter((o) => !lang || o.lang === lang);
  const failed = links.pagesFailed.filter((f) => !lang || f.lang === lang);
  const suggestionFor = new Map(links.redirects.map((s) => [langAddress(s.lang, s.fromPath), s]));
  const href = (patch: { lang?: Lang | null; all?: boolean }) => {
    const q = new URLSearchParams();
    const l = patch.lang === undefined ? lang : patch.lang;
    if (l) q.set("lang", l);
    if (patch.all ?? all) q.set("all", "1");
    const s = q.toString();
    return `/admin/seo/links${s ? `?${s}` : ""}`;
  };
  const shownOrphans = all ? orphans : orphans.slice(0, MORE);

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-sm text-muted">
          Checked {formatDateTime(new Date(links.at))} · {links.pagesRead} pages read
        </span>
        <PillNav
          label="Language"
          items={[{ href: href({ lang: null }), label: "All", on: !lang }, ...LANGS.map((l) => ({ href: href({ lang: l }), label: l.toUpperCase(), on: lang === l }))]}
        />
      </div>

      <div className={figureGrid}>
        <Stat icon="link_off" label="Broken links" value={broken.length} hint="Addresses our pages link to that answer an error" tone={broken.length ? "bad" : "good"} />
        <Stat icon="hub" label="Few links in" value={orphans.length} hint={`Pages ${ORPHAN_MAX_INBOUND} or fewer of ours link to`} tone={orphans.length ? null : "good"} />
        <Stat icon="error" label="Pages with errors" value={failed.length} hint="Sitemap pages that answered an error" tone={failed.length ? "bad" : "good"} />
        <Stat icon="route" label="Redirects suggested" value={links.redirects.length} hint="Old addresses with a close match" href="/admin/seo/redirects" />
      </div>

      <Card className="seo-rise overflow-hidden">
        <div className="border-b border-line-soft px-4 py-3.5 sm:px-5">
          <CardHead title="Broken links" hint="Fix the link on the page it's on, or add a redirect for an old address." />
        </div>
        {broken.length ? (
          <ul aria-label="Broken links" className="m-0 flex list-none flex-col p-0">
            {broken.map((b) => {
              const suggestion = suggestionFor.get(b.target);
              return (
                <li key={b.target} className="flex flex-wrap items-start gap-x-5 gap-y-2 border-t border-line-soft px-4 py-3 first:border-t-0 sm:px-5">
                  <span className="inline-flex h-6 min-w-12 items-center justify-center rounded-md bg-danger-bg px-1.5 text-xs font-bold text-danger tabular-nums">{statusText(b.status)}</span>
                  <span className="flex min-w-0 flex-[1_1_300px] flex-col gap-1">
                    <span className="text-sm font-semibold break-all" dir="ltr">
                      {b.target}
                    </span>
                    <span className="text-xs text-muted">
                      On {b.pages === 1 ? "1 page" : `${b.pages} pages`}
                      {b.from.length ? ": " : ""}
                      {b.from.map((f, i) => (
                        <span key={f} dir="ltr">
                          {i ? ", " : ""}
                          {pathOf(f, base)}
                        </span>
                      ))}
                    </span>
                  </span>
                  {suggestion ? (
                    <Link href="/admin/seo/redirects" className="inline-flex items-center gap-1 text-[13px] font-semibold">
                      Redirect to {localePath(suggestion.lang, suggestion.toPath)}
                      <Icon name="arrow_forward" size={16} className="rtl:rotate-180" />
                    </Link>
                  ) : null}
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="m-0 flex items-center gap-2 px-4 py-4 text-sm text-success sm:px-5">
            <Icon name="check_circle" size={18} /> No broken links.
          </p>
        )}
      </Card>

      <Card className="seo-rise overflow-hidden">
        <div className="border-b border-line-soft px-4 py-3.5 sm:px-5">
          <CardHead
            title="Pages few others link to"
            hint={
              links.pagesRead < (run?.facts?.length ?? 0)
                ? "The check read part of the site (see Settings), so this list is left out until it reads every page."
                : "Search engines find and value a page by the links to it. These pages could use a link from the pages suggested, which share their words."
            }
          />
        </div>
        {shownOrphans.length ? (
          <ul aria-label="Pages few others link to" className="m-0 flex list-none flex-col p-0">
            {shownOrphans.map((o) => (
              <li key={`${o.lang}:${o.path}`} className="grid gap-x-5 gap-y-2 border-t border-line-soft px-4 py-3 first:border-t-0 sm:px-5 md:grid-cols-[minmax(0,17rem)_minmax(0,1fr)]">
                <span className="flex min-w-0 flex-col gap-1">
                  <span className="flex items-center gap-2">
                    <LangTag lang={o.lang} />
                    <Link href={editHref(o.path, o.lang)} className="truncate text-sm font-semibold" dir="ltr">
                      {localePath(o.lang, o.path)}
                    </Link>
                  </span>
                  <span className={`text-xs ${o.inbound === 0 ? "font-semibold text-danger" : "text-muted"}`}>{o.inbound === 0 ? "No page links here" : o.inbound === 1 ? "1 page links here" : `${o.inbound} pages link here`}</span>
                </span>
                {o.suggestions.length ? (
                  <ul className="m-0 flex list-none flex-col gap-1 p-0">
                    {o.suggestions.map((s) => (
                      <li key={`${s.lang}:${s.path}`} className="flex flex-wrap items-baseline gap-x-2 text-[13px]">
                        <Icon name="north_east" size={14} className="self-center text-muted" />
                        <Link href={editHref(s.path, s.lang)} className="font-semibold break-all" dir="ltr">
                          {localePath(s.lang, s.path)}
                        </Link>
                        <span className="text-xs text-muted">could link here · shares {s.shared.join(", ")}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <span className="text-[13px] text-muted">No page shares enough of its words: link it from its section&apos;s page.</span>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <p className="m-0 flex items-center gap-2 px-4 py-4 text-sm text-success sm:px-5">
            <Icon name="check_circle" size={18} /> {links.pagesRead < (run?.facts?.length ?? 0) ? "Not checked this time." : "Every page has links to it."}
          </p>
        )}
        {!all && orphans.length > MORE ? (
          <div className="border-t border-line-soft px-4 py-3 sm:px-5">
            <Link href={href({ all: true })} className="text-sm font-semibold">
              Show all {orphans.length}
            </Link>
          </div>
        ) : null}
      </Card>

      {failed.length ? (
        <Card className="seo-rise overflow-hidden">
          <div className="border-b border-line-soft px-4 py-3.5 sm:px-5">
            <CardHead title="Sitemap pages that answered an error" hint="A page in the sitemap should answer 200. These didn't when the bot read them." />
          </div>
          <ul className="m-0 flex list-none flex-col p-0">
            {failed.map((f) => (
              <li key={`${f.lang}:${f.path}`} className="flex items-center gap-3 border-t border-line-soft px-4 py-2.5 first:border-t-0 sm:px-5">
                <span className="inline-flex h-6 min-w-12 items-center justify-center rounded-md bg-danger-bg px-1.5 text-xs font-bold text-danger tabular-nums">{statusText(f.status)}</span>
                <LangTag lang={f.lang} />
                <Link href={editHref(f.path, f.lang)} className="min-w-0 truncate text-sm font-semibold" dir="ltr">
                  {localePath(f.lang, f.path)}
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      ) : null}
    </>
  );
}
