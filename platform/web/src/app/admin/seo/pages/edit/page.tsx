import type { Metadata } from "next";
import Link from "@/app/admin/link";
import type { ReactNode } from "react";
import { undoSeoChangeAction } from "@/app/actions/admin-seo";
import { checkSpeedNowAction, pageLockAction, pageSwitchAction, releasePageAction } from "@/app/actions/admin-seo-pages";
import { Icon } from "@/components/icon";
import { btn, Card, EmptyState, formatDate, formatDateTime } from "@/components/ui";
import { LANG_INFO, LANGS, type Lang } from "@/i18n/config";
import { localePath } from "@/i18n/paths";
import { can } from "@/lib/admin/permissions";
import { requireAdmin } from "@/lib/auth/session";
import { getStore } from "@/lib/data";
import { siteUrl } from "@/lib/seo";
import { FIXABLE, ISSUE_LABEL } from "@/lib/seo-bot/audit";
import { drawsOwnShareImage, FIELD_LABEL, hasOwnText } from "@/lib/seo-bot/fields";
import { ORPHAN_MAX_INBOUND } from "@/lib/seo-bot/links";
import { MAX_DESCRIPTION, MAX_FOCUS, MAX_IMAGE, MAX_TITLE } from "@/lib/seo-bot/manual";
import { isBotPath, pageFacts, pageKind } from "@/lib/seo-bot/pages";
import { rate, shownVitals, speedCheckable } from "@/lib/seo-bot/speed";
import { DESC_MAX, DESC_MIN, TITLE_MAX, TITLE_MIN } from "@/lib/seo-bot/text";
import type { SeoSpeed } from "@/lib/seo-bot/types";
import { KIND_LABEL, pageKey } from "../../data";
import { CardHead, clsText, editHref, LangTag, msText, PillNav, RatedValue, ScoreChip, seconds } from "../../kit";
import { Said } from "../../shared";
import { PageEditor } from "./editor";

export const metadata: Metadata = { title: "SEO page" };
export const dynamic = "force-dynamic";

const isLang = (v: unknown): v is Lang => typeof v === "string" && (LANGS as readonly string[]).includes(v);
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

/** A switch as a form: its state, what it does and one button. */
function SwitchRow({ icon, title, on, onText, offText, children }: { icon: Parameters<typeof Icon>[0]["name"]; title: string; on: boolean; onText: string; offText: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col gap-3 border-t border-line-soft pt-4 first:border-t-0 first:pt-0">
      <div className="flex items-start gap-3">
        <span className={`flex size-9 shrink-0 items-center justify-center rounded-xl ${on ? "bg-midnight text-white" : "bg-ivory text-ink-3"}`}>
          <Icon name={icon} size={20} />
        </span>
        <span className="flex min-w-0 flex-col gap-0.5">
          <span className="text-sm font-bold">{title}</span>
          <span className="text-[13px] leading-relaxed text-muted">{on ? onText : offText}</span>
        </span>
      </div>
      {children}
    </div>
  );
}

function Hidden({ path, lang, from }: { path: string; lang: Lang; from: string }) {
  return (
    <>
      <input type="hidden" name="path" value={path} />
      <input type="hidden" name="lang" value={lang} />
      <input type="hidden" name="from" value={from} />
    </>
  );
}

function SpeedColumn({ label, icon, row }: { label: string; icon: "smartphone" | "computer"; row: SeoSpeed | null }) {
  const vitals = row && !row.error ? shownVitals(row) : null;
  return (
    <div className="flex min-w-0 flex-col gap-2.5 rounded-xl border border-line-soft p-3">
      <span className="flex items-center justify-between gap-2">
        <span className="flex items-center gap-1.5 text-[13px] font-bold">
          <Icon name={icon} size={16} className="text-muted" />
          {label}
        </span>
        <ScoreChip score={row?.error ? null : row?.score} label={`PageSpeed score, ${label.toLowerCase()}`} />
      </span>
      {vitals ? (
        <dl className="m-0 grid grid-cols-3 gap-2 text-xs">
          {(
            [
              ["LCP", seconds(vitals.lcpMs), rate("lcp", vitals.lcpMs), "Largest Contentful Paint: when the main content shows"],
              ["CLS", clsText(vitals.cls), rate("cls", vitals.cls), "Cumulative Layout Shift: how much the page jumps"],
              ["INP", msText(vitals.inpMs), rate("inp", vitals.inpMs), "Interaction to Next Paint: how fast it answers a tap (from real visits only)"],
            ] as const
          ).map(([name, value, rating, title]) => (
            <div key={name} className="flex flex-col gap-1">
              <dt className="font-semibold text-muted" title={title}>
                {name}
              </dt>
              <dd className="m-0">
                <RatedValue rating={rating}>{value}</RatedValue>
              </dd>
            </div>
          ))}
        </dl>
      ) : (
        <span className="text-xs text-muted">{row?.error ? row.error : "Not checked yet"}</span>
      )}
      {row ? (
        <span className="text-[11px] text-muted">
          {formatDate(row.checkedAt)}
          {vitals ? (vitals.field ? ` · real visits${row.fieldSource === "origin" ? " (whole site)" : ""}` : " · lab test") : null}
        </span>
      ) : null}
    </div>
  );
}

/**
 * 277 Admin › SEO › Pages › a page in one language: its texts with a live
 * preview, its lock, whether search engines see it and the sitemap lists it,
 * its issues, speed, links, searches and every change to it with an undo.
 */
export default async function SeoPageEditor({ searchParams }: PageProps<"/admin/seo/pages/edit">) {
  const { adminRole } = await requireAdmin();
  const edit = can(adminRole, "seo.manage");
  const params = await searchParams;
  const path = one(params.path).slice(0, 255);
  const lang = one(params.lang);
  if (!isLang(lang) || !isBotPath(path)) {
    return (
      <EmptyState
        icon="search"
        title="No such page"
        action={
          <Link href="/admin/seo/pages" className={`${btn.secondary} h-11`}>
            All pages
          </Link>
        }
      >
        The bot looks after the public website&apos;s pages only.
      </EmptyState>
    );
  }
  const store = await getStore();
  const base = siteUrl();
  const href = localePath(lang, path);
  const url = `${base}${href === "/" ? "" : href}`;
  const now = new Date();
  const from = editHref(path, lang);
  const key = pageKey(lang, path);
  const [override, built, auditRun, keywordRun, linksRun, speed, history] = await Promise.all([
    store.getSeoOverride(path, lang),
    pageFacts(store, { path, lang, url, priority: 0.5 }, now).catch(() => null),
    store.latestSeoRunWith("audit"),
    store.latestSeoRunWith("keywords"),
    store.latestSeoRunWith("links"),
    store.listSeoSpeed(),
    store.listSeoChanges({ path, lang, offset: 0, limit: 30 }),
  ]);
  const issues = (auditRun?.audit?.issues ?? []).filter((i) => i.path === path && i.lang === lang);
  const mobile = speed.find((s) => s.path === path && s.lang === lang && s.strategy === "mobile") ?? null;
  const desktop = speed.find((s) => s.path === path && s.lang === lang && s.strategy === "desktop") ?? null;
  const links = linksRun?.links ?? null;
  const inbound = links ? (links.inbound[key] ?? 0) : null;
  const orphan = links?.orphans.find((o) => o.path === path && o.lang === lang) ?? null;
  const brokenHere = links?.broken.filter((b) => b.from.includes(url)) ?? [];
  const searches = (keywordRun?.keywords?.gsc ?? [])
    .filter((r) => r.path === path && r.lang === lang)
    .sort((a, b) => b.clicks - a.clicks || b.impressions - a.impressions)
    .slice(0, 8);
  const team = override?.source === "team" && hasOwnText(override);
  const locked = Boolean(override?.locked);
  const isHome = path === "/";
  const dir = LANG_INFO[lang].dir;
  const missing = !built;

  return (
    <>
      <div className="seo-rise flex flex-col gap-4">
        <Link href="/admin/seo/pages" className="inline-flex w-fit items-center gap-1 text-sm font-semibold text-ink-3 no-underline hover:text-midnight">
          <Icon name="arrow_back" size={18} />
          All pages
        </Link>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex min-w-0 flex-col gap-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <LangTag lang={lang} />
              <h2 className="m-0 text-xl font-extrabold break-all" dir="ltr">
                {href}
              </h2>
            </div>
            <span className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">
              {KIND_LABEL[pageKind(path)] ?? pageKind(path)}
              {locked ? (
                <span className="inline-flex items-center gap-1 font-semibold text-ink-3">
                  <Icon name="lock" size={16} /> Locked
                </span>
              ) : null}
              {override?.noindex ? (
                <span className="inline-flex items-center gap-1 font-semibold text-danger">
                  <Icon name="visibility_off" size={16} /> Hidden from search
                </span>
              ) : null}
              {override?.noSitemap ? <span className="font-semibold text-warn">Out of the sitemap</span> : null}
              {team ? <span className="font-semibold text-ink-3">Team&apos;s texts</span> : override && hasOwnText(override) ? <span>Bot&apos;s texts</span> : null}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <PillNav label="Language" items={LANGS.map((l) => ({ href: editHref(path, l), label: LANG_INFO[l].name, on: l === lang }))} />
            <a href={href} target="_blank" rel="noopener noreferrer" className={`${btn.pill} h-9`}>
              <Icon name="open_in_new" size={16} />
              Open the page
            </a>
          </div>
        </div>
      </div>

      {missing ? (
        <Card className="p-4 text-sm text-muted">This page doesn&apos;t answer right now (it may have been removed), so its own texts can&apos;t be read. What&apos;s set for it still shows below.</Card>
      ) : null}

      <Card className="seo-rise p-4 sm:p-5">
        <div className="flex flex-col gap-5">
          <CardHead
            title="Title, description, share image and focus keyword"
            hint={locked ? "The page is locked: the bot never changes it. The team still can." : team ? "These are the team's texts: the bot leaves them as they are." : "The bot may improve these on its runs, unless they're saved here or the page is locked."}
          />
          <PageEditor
            path={path}
            lang={lang}
            dir={dir}
            url={url}
            from={from}
            edit={edit}
            title={override?.title ?? ""}
            description={override?.description ?? ""}
            image={override?.ogImage ?? ""}
            builtInTitle={built?.builtInTitle ?? ""}
            builtInDescription={built?.builtInDescription ?? ""}
            ownImage={drawsOwnShareImage(path)}
            focus={override?.focusKeyword ?? ""}
            {...(built && built.h1 !== undefined ? { h1: built.h1 } : {})}
            {...(built ? { summary: built.summary } : {})}
            limits={{ titleMin: TITLE_MIN, titleMax: TITLE_MAX, descMin: DESC_MIN, descMax: DESC_MAX, maxTitle: MAX_TITLE, maxDescription: MAX_DESCRIPTION, maxImage: MAX_IMAGE, maxFocus: MAX_FOCUS }}
          />
        </div>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="seo-rise p-4 sm:p-5">
          <div className="flex flex-col gap-4">
            <CardHead title="The bot and search engines" />
            <SwitchRow icon={locked ? "lock" : "lock_open"} title="Lock" on={locked} onText="Locked: the bot never changes this page, whatever it finds." offText="The bot may fix this page's texts on its runs.">
              {edit ? (
                <form action={pageLockAction}>
                  <Hidden path={path} lang={lang} from={from} />
                  <input type="hidden" name="locked" value={locked ? "0" : "1"} />
                  <button type="submit" className={`${btn.pill} h-9`} aria-pressed={locked}>
                    <Icon name={locked ? "lock_open" : "lock"} size={16} />
                    {locked ? "Unlock" : "Lock the page"}
                  </button>
                </form>
              ) : null}
            </SwitchRow>
            {team ? (
              <SwitchRow icon="edit" title="Team's texts" on offText="" onText="The bot leaves these texts as they are. Give them back and it may improve them again (they stay until it does).">
                {edit ? (
                  <form action={releasePageAction}>
                    <Hidden path={path} lang={lang} from={from} />
                    <button type="submit" className={`${btn.pill} h-9`}>
                      <Icon name="undo" size={16} />
                      Give back to the bot
                    </button>
                  </form>
                ) : null}
              </SwitchRow>
            ) : null}
            <SwitchRow
              icon={override?.noindex ? "visibility_off" : "visibility"}
              title="Search engines"
              on={Boolean(override?.noindex)}
              onText="Hidden: the page tells search engines not to list it (noindex). It's out of the sitemap too."
              offText="Search engines may list this page."
            >
              {edit ? (
                <form action={pageSwitchAction} className="flex flex-col gap-2.5">
                  <Hidden path={path} lang={lang} from={from} />
                  <input type="hidden" name="field" value="noindex" />
                  <input type="hidden" name="on" value={override?.noindex ? "0" : "1"} />
                  {isHome && !override?.noindex ? (
                    <label className="flex items-start gap-2 rounded-xl bg-danger-bg px-3 py-2.5 text-[13px] leading-relaxed">
                      <input type="checkbox" name="confirm" value="home" required className="mt-0.5" />
                      <span>
                        <strong>This is the home page.</strong> Hiding it takes the site&apos;s main page out of Google. Tick to confirm.
                      </span>
                    </label>
                  ) : null}
                  <button type="submit" className={`${override?.noindex ? btn.pill : `${btn.pill} border-danger text-danger hover:border-danger hover:text-danger`} h-9 w-fit`}>
                    <Icon name={override?.noindex ? "visibility" : "visibility_off"} size={16} />
                    {override?.noindex ? "Show in search again" : "Hide from search"}
                  </button>
                </form>
              ) : null}
            </SwitchRow>
            <SwitchRow
              icon="map"
              title="Sitemap"
              on={Boolean(override?.noSitemap || override?.noindex)}
              onText={override?.noindex ? "Left out, as the page is hidden from search." : "Left out of the sitemap. Search engines may still find the page through links."}
              offText="Listed in the sitemap search engines read."
            >
              {edit && !override?.noindex ? (
                <form action={pageSwitchAction}>
                  <Hidden path={path} lang={lang} from={from} />
                  <input type="hidden" name="field" value="sitemap" />
                  <input type="hidden" name="on" value={override?.noSitemap ? "0" : "1"} />
                  <button type="submit" className={`${btn.pill} h-9`}>
                    <Icon name={override?.noSitemap ? "add" : "block"} size={16} />
                    {override?.noSitemap ? "Put back in the sitemap" : "Remove from the sitemap"}
                  </button>
                </form>
              ) : null}
            </SwitchRow>
          </div>
        </Card>

        <Card className="seo-rise p-4 sm:p-5">
          <div className="flex flex-col gap-4">
            <CardHead
              title="Issues"
              hint={auditRun?.audit ? `From the audit of ${formatDateTime(new Date(auditRun.audit.at))}.` : "Show after the bot's first run."}
              actions={
                <Link href="/admin/seo/audit" className="text-sm font-semibold">
                  The audit
                </Link>
              }
            />
            {issues.length ? (
              <ul className="m-0 flex list-none flex-col gap-2 p-0">
                {issues.map((issue) => (
                  <li key={`${issue.type}:${issue.detail}`} className="flex items-start gap-2.5 rounded-xl border border-line-soft px-3 py-2.5">
                    <Icon name={FIXABLE.has(issue.type) ? "warning" : "error"} size={18} className={FIXABLE.has(issue.type) ? "mt-px text-warn" : "mt-px text-danger"} />
                    <span className="flex min-w-0 flex-col gap-0.5">
                      <span className="text-sm font-semibold">{ISSUE_LABEL[issue.type]}</span>
                      <span className="text-xs text-muted">
                        {issue.detail}
                        {FIXABLE.has(issue.type) ? (locked || team ? " · yours to fix (the bot leaves this page)" : " · the bot can fix it") : " · for the team"}
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            ) : auditRun?.audit ? (
              <p className="m-0 flex items-center gap-2 text-sm text-success">
                <Icon name="check_circle" size={18} /> No issues on the last audit.
              </p>
            ) : null}
          </div>
        </Card>

        <Card className="seo-rise p-4 sm:p-5">
          <div className="flex flex-col gap-4">
            <CardHead
              title="Speed"
              hint="Core Web Vitals from Google's PageSpeed Insights. Real visits when Google has them, else a lab test."
              actions={
                edit && speedCheckable(base) ? (
                  <form action={checkSpeedNowAction}>
                    <Hidden path={path} lang={lang} from={from} />
                    <button type="submit" className={`${btn.pill} h-9`}>
                      <Icon name="timer" size={16} />
                      Check now
                    </button>
                  </form>
                ) : null
              }
            />
            <div className="grid gap-3 sm:grid-cols-2">
              <SpeedColumn label="Phone" icon="smartphone" row={mobile} />
              <SpeedColumn label="Computer" icon="computer" row={desktop} />
            </div>
          </div>
        </Card>

        <Card className="seo-rise p-4 sm:p-5">
          <div className="flex flex-col gap-4">
            <CardHead
              title="Links"
              hint={links ? `From the link check of ${formatDateTime(new Date(links.at))}.` : "Show after the bot's first link check."}
              actions={
                <Link href="/admin/seo/links" className="text-sm font-semibold">
                  All links
                </Link>
              }
            />
            {inbound !== null ? (
              <p className="m-0 flex items-center gap-2 text-sm">
                <Icon name="link" size={18} className="text-muted" />
                <span>
                  <strong className="tabular-nums">{inbound}</strong> of our pages link here
                  {inbound <= ORPHAN_MAX_INBOUND ? <span className="text-warn"> · few: search engines may miss it</span> : null}
                </span>
              </p>
            ) : null}
            {orphan?.suggestions.length ? (
              <div className="flex flex-col gap-2">
                <span className="text-xs font-bold tracking-wide text-muted uppercase">Pages that could link here</span>
                <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
                  {orphan.suggestions.map((s) => (
                    <li key={`${s.lang}:${s.path}`} className="flex flex-wrap items-baseline gap-x-2 text-sm">
                      <Link href={editHref(s.path, s.lang)} className="font-semibold break-all" dir="ltr">
                        {localePath(s.lang, s.path)}
                      </Link>
                      <span className="text-xs text-muted">shares {s.shared.join(", ")}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
            {brokenHere.length ? (
              <div className="flex flex-col gap-2">
                <span className="text-xs font-bold tracking-wide text-muted uppercase">Broken links on this page</span>
                <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
                  {brokenHere.map((b) => (
                    <li key={b.target} className="flex items-center gap-2 text-sm">
                      <Icon name="link_off" size={16} className="text-danger" />
                      <span className="break-all" dir="ltr">
                        {b.target}
                      </span>
                      <span className="text-xs font-bold text-danger tabular-nums">{b.status || "no answer"}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : links ? (
              <p className="m-0 flex items-center gap-2 text-sm text-success">
                <Icon name="check_circle" size={18} /> No broken links on this page.
              </p>
            ) : null}
          </div>
        </Card>
      </div>

      {searches.length ? (
        <Card className="seo-rise p-4 sm:p-5">
          <div className="flex flex-col gap-3">
            <CardHead
              title="What people search to find it"
              hint="Search Console, the last 28 days."
              actions={
                <Link href="/admin/seo/rankings" className="text-sm font-semibold">
                  Rankings
                </Link>
              }
            />
            <div className="overflow-x-auto">
              <table className="w-full min-w-[480px] border-collapse text-sm">
                <thead>
                  <tr className="text-start text-xs text-muted">
                    <th className="py-2 pe-3 text-start font-semibold">Search</th>
                    <th className="px-3 py-2 text-end font-semibold">Clicks</th>
                    <th className="px-3 py-2 text-end font-semibold">Shown</th>
                    <th className="ps-3 py-2 text-end font-semibold">Position</th>
                  </tr>
                </thead>
                <tbody>
                  {searches.map((r) => (
                    <tr key={r.query} className="border-t border-line-soft">
                      <td className="py-2 pe-3" dir={dir} lang={lang}>
                        {r.query}
                      </td>
                      <td className="px-3 py-2 text-end tabular-nums">{r.clicks}</td>
                      <td className="px-3 py-2 text-end tabular-nums">{r.impressions}</td>
                      <td className="ps-3 py-2 text-end font-semibold tabular-nums">{r.position.toFixed(1)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </Card>
      ) : null}

      <Card className="seo-rise p-4 sm:p-5">
        <div className="flex flex-col gap-3">
          <CardHead title="History" hint="Every change to this page, by the bot and the team, newest first." />
          {history.items.length ? (
            <ol className="m-0 flex list-none flex-col p-0">
              {history.items.map((change) => (
                <li key={change.id} className={`flex flex-wrap items-start gap-x-4 gap-y-2 border-t border-line-soft py-3 first:border-t-0 ${change.undoneAt ? "opacity-60" : ""}`}>
                  <span className="flex w-[150px] shrink-0 flex-col text-xs text-muted">
                    <span className="font-semibold text-ink-3">{formatDateTime(change.createdAt)}</span>
                    <span className="break-all">{change.runId ? "The bot" : change.createdBy}</span>
                  </span>
                  <span className="flex min-w-0 flex-[1_1_260px] flex-col gap-1 text-sm">
                    <span className="text-xs font-bold tracking-wide text-muted uppercase">{FIELD_LABEL[change.field]}</span>
                    <span className="text-[13px] text-muted line-through">
                      <Said text={change.beforeText} lang={change.lang} />
                    </span>
                    <Said text={change.afterText} lang={change.lang} />
                  </span>
                  <span className="shrink-0">
                    {change.undoneAt ? (
                      <span className="text-xs text-muted">Undone {formatDate(change.undoneAt)}</span>
                    ) : edit ? (
                      <form action={undoSeoChangeAction}>
                        <input type="hidden" name="id" value={change.id} />
                        <input type="hidden" name="from" value={from} />
                        <button type="submit" className={`${btn.pill} h-9`}>
                          <Icon name="undo" size={16} />
                          Undo<span className="sr-only"> this change</span>
                        </button>
                      </form>
                    ) : null}
                  </span>
                </li>
              ))}
            </ol>
          ) : (
            <p className="m-0 text-sm text-muted">No changes to this page yet.</p>
          )}
        </div>
      </Card>
    </>
  );
}
