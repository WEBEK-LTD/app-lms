import type { Metadata } from "next";
import { addRedirectAction, deleteRedirectAction, saveRedirectAction, straightenRedirectAction } from "@/app/actions/admin-seo-redirects";
import { DefaultSelect } from "@/components/default-select";
import { Icon } from "@/components/icon";
import { btn, Card, EmptyState, formatDate, formatDateTime } from "@/components/ui";
import { LANG_INFO, LANGS } from "@/i18n/config";
import { localePath } from "@/i18n/paths";
import { can } from "@/lib/admin/permissions";
import { requireAdmin } from "@/lib/auth/session";
import { getStore } from "@/lib/data";
import { findRedirect, langAddress, redirectProblem } from "@/lib/seo-bot/redirect-rules";
import type { SeoRedirect } from "@/lib/seo-bot/types";
import { CardHead, LangTag } from "../kit";

export const metadata: Metadata = { title: "SEO redirects" };
export const dynamic = "force-dynamic";

const shown = langAddress;

function RedirectFields({ value }: { value?: SeoRedirect }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(170px,auto)_minmax(160px,auto)]">
      <label className="flex flex-col gap-1 text-sm font-semibold">
        From
        <input name="from" required defaultValue={value ? shown(value.lang, value.fromPath) : ""} placeholder="/old-page" dir="ltr" className="input font-normal" />
      </label>
      <label className="flex flex-col gap-1 text-sm font-semibold">
        To
        <input name="to" required defaultValue={value?.toPath ?? ""} placeholder="/pricing" dir="ltr" className="input font-normal" />
      </label>
      <label className="flex flex-col gap-1 text-sm font-semibold">
        Language
        <DefaultSelect name="lang" defaultValue={value?.lang ?? "all"} className="input font-normal">
          <option value="all">Every language</option>
          {LANGS.map((l) => (
            <option key={l} value={l}>
              {LANG_INFO[l].name}
            </option>
          ))}
        </DefaultSelect>
      </label>
      <label className="flex flex-col gap-1 text-sm font-semibold">
        Kind
        <DefaultSelect name="code" defaultValue={String(value?.code ?? 301)} className="input font-normal">
          <option value="301">301 · for good</option>
          <option value="302">302 · for now</option>
        </DefaultSelect>
      </label>
      <label className="flex flex-col gap-1 text-sm font-semibold sm:col-span-2 lg:col-span-4">
        Note <span className="font-normal text-muted">(optional, for the team)</span>
        <input name="note" maxLength={200} defaultValue={value?.note ?? ""} className="input font-normal" />
      </label>
    </div>
  );
}

/**
 * 277 Admin › SEO › Redirects: old or mistyped addresses sent to a page
 * (301 for good, 302 for now), in one language or every language, with
 * their hits; a chain shown with a fix, and the link check's suggestions
 * added with one click.
 */
export default async function SeoRedirectsPage() {
  const { adminRole } = await requireAdmin();
  const edit = can(adminRole, "seo.manage");
  const store = await getStore();
  const [list, linksRun] = await Promise.all([store.listSeoRedirects(), store.latestSeoRunWith("links")]);
  const suggestions = (linksRun?.links?.redirects ?? []).filter((s) => !findRedirect(list, s.lang, s.fromPath));
  const sorted = [...list].sort((a, b) => b.hits - a.hits || a.fromPath.localeCompare(b.fromPath));
  const hits = list.reduce((n, r) => n + r.hits, 0);

  return (
    <>
      <p className="m-0 max-w-[860px] text-sm leading-relaxed text-muted">
        A redirect sends an old or mistyped address to a live page, where the site would otherwise show &quot;page not found&quot;. It works within a minute. Next.js answers 301 with 308
        and 302 with 307, which search engines read the same way. Visits to an old help article, solution or comparison are counted at most once every 5 minutes.
      </p>

      {edit ? (
        <Card className="seo-rise p-4 sm:p-5">
          <form action={addRedirectAction} className="flex flex-col gap-4">
            <CardHead title="Add a redirect" hint={'Type "/ar/old" for one language\'s address, or "/old" and choose the language. Visitors go to the page in their own language.'} />
            <RedirectFields />
            <div>
              <button type="submit" className={`${btn.primary} h-11`}>
                <Icon name="add" size={18} />
                Add
              </button>
            </div>
          </form>
        </Card>
      ) : null}

      {suggestions.length ? (
        <Card className="seo-rise p-4 sm:p-5">
          <div className="flex flex-col gap-3">
            <CardHead title="Suggested" hint="Addresses the link check found answering 404, with the page each most likely means. Nothing changes until you add one." />
            <ul className="m-0 flex list-none flex-col p-0">
              {suggestions.map((s) => (
                <li key={`${s.lang}:${s.fromPath}`} className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line-soft py-3 first:border-t-0">
                  <span className="flex min-w-0 flex-[1_1_320px] flex-col gap-0.5">
                    <span className="flex flex-wrap items-center gap-2 text-sm font-semibold" dir="ltr">
                      <LangTag lang={s.lang} />
                      <span className="break-all">{langAddress(s.lang, s.fromPath)}</span>
                      <Icon name="arrow_forward" size={16} className="text-muted" />
                      <span className="break-all">{localePath(s.lang, s.toPath)}</span>
                    </span>
                    <span className="text-xs text-muted">{s.why}</span>
                  </span>
                  {edit ? (
                    <form action={addRedirectAction}>
                      <input type="hidden" name="from" value={langAddress(s.lang, s.fromPath)} />
                      <input type="hidden" name="to" value={s.toPath} />
                      <input type="hidden" name="lang" value={s.lang} />
                      <input type="hidden" name="code" value="301" />
                      <input type="hidden" name="note" value="Suggested by the link check" />
                      <button type="submit" className={`${btn.pill} h-9`}>
                        <Icon name="add" size={16} />
                        Add redirect
                      </button>
                    </form>
                  ) : null}
                </li>
              ))}
            </ul>
          </div>
        </Card>
      ) : null}

      {sorted.length === 0 ? (
        <EmptyState icon="route" title="No redirects yet">
          Add one above, or from a suggestion when the link check finds an old address.
        </EmptyState>
      ) : (
        <Card className="seo-rise overflow-hidden">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-line-soft px-4 py-3 sm:px-5">
            <h2 className="m-0 text-base font-bold">Redirects</h2>
            <span className="text-sm text-muted tabular-nums">
              {sorted.length} {sorted.length === 1 ? "redirect" : "redirects"} · {hits} {hits === 1 ? "visit" : "visits"} sent on
            </span>
          </div>
          <ul aria-label="Redirects" className="m-0 flex list-none flex-col p-0">
            {sorted.map((r) => {
              const problem = redirectProblem(list, r);
              return (
                <li key={r.id} className="flex flex-col gap-3 border-t border-line-soft px-4 py-3.5 first:border-t-0 sm:px-5">
                  <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                    <span className="flex min-w-0 flex-[1_1_320px] flex-col gap-1">
                      <span className="flex flex-wrap items-center gap-2 text-sm font-semibold" dir="ltr">
                        {r.lang === "all" ? <span className="inline-flex h-5 items-center rounded-md border border-line px-1.5 text-[11px] font-bold text-muted uppercase">all</span> : <LangTag lang={r.lang} />}
                        <span className="break-all">{shown(r.lang, r.fromPath)}</span>
                        <Icon name="arrow_forward" size={16} className="text-muted" />
                        <span className="break-all">{shown(r.lang, r.toPath)}</span>
                      </span>
                      <span className="flex flex-wrap gap-x-3 text-xs text-muted">
                        <span className="font-semibold text-ink-3">{r.code === 301 ? "301 · for good" : "302 · for now"}</span>
                        <span>Added {formatDate(r.createdAt)} by {r.createdBy}</span>
                        {r.note ? <span>{r.note}</span> : null}
                      </span>
                    </span>
                    <span className="flex items-baseline gap-2 sm:flex-col sm:items-end sm:gap-0.5 sm:text-end">
                      <span className="text-lg leading-none font-extrabold tabular-nums">{r.hits}</span>
                      <span className="text-[11px] text-muted">{r.lastHitAt ? `last ${formatDateTime(r.lastHitAt)}` : "no visits yet"}</span>
                    </span>
                  </div>
                  {problem ? (
                    <div className={`flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl px-3 py-2.5 text-[13px] ${problem.kind === "chain" ? "bg-warn-bg" : "bg-danger-bg"}`}>
                      <Icon name={problem.kind === "chain" ? "warning" : "error"} size={18} className={problem.kind === "chain" ? "text-warn" : "text-danger"} />
                      <span className="min-w-0 flex-1" dir="ltr">
                        {problem.kind === "chain" ? "A chain: " : "Goes round in a circle: "}
                        {problem.path.steps.join(" → ")}
                      </span>
                      {edit && problem.kind === "chain" ? (
                        <form action={straightenRedirectAction}>
                          <input type="hidden" name="id" value={r.id} />
                          <button type="submit" className={`${btn.pill} h-8`}>
                            Go straight to {problem.path.end}
                          </button>
                        </form>
                      ) : null}
                    </div>
                  ) : null}
                  {edit ? (
                    <details className="group">
                      <summary className="inline-flex cursor-pointer list-none items-center gap-1 text-sm font-semibold text-ink-3 hover:text-midnight">
                        <Icon name="edit" size={16} />
                        Change
                        <Icon name="expand_more" size={18} className="transition-transform group-open:rotate-180" />
                      </summary>
                      <div className="mt-3 flex flex-col gap-3 rounded-xl border border-line-soft bg-sand p-3 sm:p-4">
                        <form action={saveRedirectAction} className="flex flex-col gap-3">
                          <input type="hidden" name="id" value={r.id} />
                          <RedirectFields value={r} />
                          <div>
                            <button type="submit" className={`${btn.primary} h-10`}>
                              Save
                            </button>
                          </div>
                        </form>
                        <form action={deleteRedirectAction} className="border-t border-line-soft pt-3">
                          <input type="hidden" name="id" value={r.id} />
                          <button type="submit" className={`${btn.danger} h-10`}>
                            <Icon name="delete" size={18} />
                            Remove<span className="sr-only"> the redirect from {shown(r.lang, r.fromPath)}</span>
                          </button>
                        </form>
                      </div>
                    </details>
                  ) : null}
                </li>
              );
            })}
          </ul>
        </Card>
      )}
    </>
  );
}
