import type { Metadata } from "next";
import Link from "@/app/admin/link";
import { Badge, EmptyState, formatDateTime } from "@/components/ui";
import { LANG_INFO, LANGS, type Lang } from "@/i18n/config";
import { requireAdmin } from "@/lib/auth/session";
import { getStore } from "@/lib/data";
import { FIXABLE, ISSUE_LABEL, ISSUE_WEIGHT } from "@/lib/seo-bot/audit";
import { withOverrides } from "@/lib/seo-bot/plan";
import { DESC_MAX, DESC_MIN, textLength, TITLE_MAX, TITLE_MIN } from "@/lib/seo-bot/text";
import type { SeoIssue, SeoIssueType } from "@/lib/seo-bot/types";
import { cell, PageLink, Said, Table } from "../shared";

export const metadata: Metadata = { title: "SEO audit" };
export const dynamic = "force-dynamic";

const TYPES = Object.keys(ISSUE_LABEL) as SeoIssueType[];
const isType = (v: unknown): v is SeoIssueType => typeof v === "string" && (TYPES as string[]).includes(v);
const isLang = (v: unknown): v is Lang => typeof v === "string" && (LANGS as readonly string[]).includes(v);

function href(params: { type?: string | null; lang?: string | null; view?: string | null }): string {
  const q = new URLSearchParams(Object.entries(params).filter((e): e is [string, string] => Boolean(e[1])));
  const s = q.toString();
  return `/admin/seo/audit${s ? `?${s}` : ""}`;
}

function Filters({ label, items }: { label: string; items: { href: string; label: string; on: boolean }[] }) {
  return (
    <nav aria-label={label} className="flex flex-wrap items-center gap-1.5">
      <span className="me-1 text-sm font-semibold">{label}:</span>
      {items.map((item) => (
        <Link
          key={item.href + item.label}
          href={item.href}
          aria-current={item.on ? "page" : undefined}
          className={`rounded-full border px-3 py-1 text-[13px] no-underline ${item.on ? "border-midnight bg-midnight font-bold text-white hover:text-white" : "border-line text-ink hover:border-midnight"}`}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}

/**
 * 269 Admin › SEO › Audit: the latest audit's issues by type with counts, or
 * page by page with each page's title and description and their lengths,
 * for one language or all.
 */
export default async function SeoAuditPage({ searchParams }: PageProps<"/admin/seo/audit">) {
  await requireAdmin();
  const params = await searchParams;
  const type = isType(params.type) ? params.type : null;
  const lang = isLang(params.lang) ? params.lang : null;
  const view = params.view === "pages" ? "pages" : "issues";
  const store = await getStore();
  const run = await store.latestSeoRunWith("audit");
  const audit = run?.audit;
  if (!run || !audit) {
    return (
      <EmptyState icon="fact_check" title="No audit yet">
        Press Run now on the Overview, or wait for the bot&apos;s daily run.
      </EmptyState>
    );
  }
  const issues = audit.issues.filter((i) => (!type || i.type === type) && (!lang || i.lang === lang));
  const byType = new Map<SeoIssueType, SeoIssue[]>();
  for (const issue of issues) byType.set(issue.type, [...(byType.get(issue.type) ?? []), issue]);
  const overrides = new Map((await store.listSeoOverrides()).map((o) => [`${o.lang}:${o.path}`, o]));
  const pages = withOverrides(run.facts ?? [], overrides).filter((p) => !lang || p.lang === lang);
  const pageIssues = new Map<string, SeoIssue[]>();
  for (const issue of audit.issues) pageIssues.set(`${issue.lang}:${issue.path}`, [...(pageIssues.get(`${issue.lang}:${issue.path}`) ?? []), issue]);
  const shownPages = pages.filter((p) => !type || (pageIssues.get(`${p.lang}:${p.path}`) ?? []).some((i) => i.type === type));
  return (
    <>
      <p className="m-0 text-sm text-ink-4">
        Checked {formatDateTime(new Date(audit.at))}: {audit.pages} pages, health score <strong>{audit.score}/100</strong>. Titles {TITLE_MIN} to {TITLE_MAX} characters,
        descriptions {DESC_MIN} to {DESC_MAX}, each different from the other pages&apos; in its language; Arabic is counted in characters too.
      </p>
      <Filters label="Show" items={[{ href: href({ type, lang }), label: "Issues by type", on: view === "issues" }, { href: href({ type, lang, view: "pages" }), label: "Page by page", on: view === "pages" }]} />
      <Filters
        label="Language"
        items={[{ href: href({ type, view }), label: "All", on: !lang }, ...LANGS.map((l) => ({ href: href({ type, lang: l, view }), label: LANG_INFO[l].name, on: lang === l }))]}
      />
      <Filters
        label="Issue"
        items={[
          { href: href({ lang, view }), label: "All", on: !type },
          ...TYPES.filter((t) => audit.counts[t]).map((t) => ({ href: href({ type: t, lang, view }), label: `${ISSUE_LABEL[t]} (${audit.counts[t]})`, on: type === t })),
        ]}
      />
      {view === "issues" ? (
        byType.size === 0 ? (
          <EmptyState icon="check_circle" title="No issues here" />
        ) : (
          [...byType.entries()]
            .sort((a, b) => ISSUE_WEIGHT[b[0]] - ISSUE_WEIGHT[a[0]])
            .map(([t, list]) => (
              <div key={t} className="flex flex-col gap-2">
                <h2 className="m-0 flex flex-wrap items-center gap-2 text-lg font-bold">
                  {ISSUE_LABEL[t]} <span className="text-muted tabular-nums">({list.length})</span>
                  {FIXABLE.has(t) ? <Badge tone="info">Bot fixes</Badge> : <Badge tone="neutral">For the team</Badge>}
                </h2>
                <Table label={ISSUE_LABEL[t]} head={["Page", "Detail"]} minWidth={520}>
                  {list.slice(0, 100).map((issue) => (
                    <tr key={`${issue.lang}:${issue.path}`} className="border-t border-line-soft">
                      <td className={cell}>
                        <PageLink path={issue.path} lang={issue.lang} />
                      </td>
                      <td className={cell}>{issue.detail}</td>
                    </tr>
                  ))}
                </Table>
                {list.length > 100 ? <p className="m-0 text-sm text-muted">And {list.length - 100} more.</p> : null}
              </div>
            ))
        )
      ) : (
        <Table label="Pages" head={["Page", "Title", "Description", "Issues"]} minWidth={980} empty={shownPages.length ? undefined : "No pages here."}>
          {shownPages.slice(0, 300).map((page) => {
            const list = pageIssues.get(`${page.lang}:${page.path}`) ?? [];
            const tl = textLength(page.title);
            const dl = textLength(page.description);
            return (
              <tr key={`${page.lang}:${page.path}`} className="border-t border-line-soft">
                <td className={`${cell} w-[200px]`}>
                  <PageLink path={page.path} lang={page.lang} />
                  {overrides.has(`${page.lang}:${page.path}`) ? <span className="mt-1 block text-xs text-muted">Text set by the bot</span> : null}
                </td>
                <td className={cell}>
                  <Said text={page.title} lang={page.lang} />
                  <span className={`text-xs tabular-nums ${tl < TITLE_MIN || tl > TITLE_MAX ? "font-bold text-danger" : "text-muted"}`}>{tl} characters</span>
                </td>
                <td className={cell}>
                  <Said text={page.description} lang={page.lang} />
                  <span className={`text-xs tabular-nums ${dl < DESC_MIN || dl > DESC_MAX ? "font-bold text-danger" : "text-muted"}`}>{dl} characters</span>
                </td>
                <td className={`${cell} w-[220px]`}>
                  {list.length ? (
                    <span className="flex flex-wrap gap-1">
                      {list.map((i) => (
                        <Badge key={i.type} tone={FIXABLE.has(i.type) ? "warn" : "neutral"}>
                          {ISSUE_LABEL[i.type]}
                        </Badge>
                      ))}
                    </span>
                  ) : (
                    <Badge tone="success">Fine</Badge>
                  )}
                </td>
              </tr>
            );
          })}
        </Table>
      )}
    </>
  );
}
