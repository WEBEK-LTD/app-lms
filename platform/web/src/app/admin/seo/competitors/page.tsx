import type { Metadata } from "next";
import { addCompetitorAction, removeCompetitorAction, resetCompetitorsAction } from "@/app/actions/admin-seo";
import { Icon } from "@/components/icon";
import { ReadOnly } from "@/components/read-only";
import { btn, EmptyState, Section } from "@/components/ui";
import { can } from "@/lib/admin/permissions";
import { requireAdmin } from "@/lib/auth/session";
import { getStore } from "@/lib/data";
import { USER_AGENT } from "@/lib/seo-bot/fetcher";
import { seoBotSetting } from "@/lib/seo-bot/settings";

export const metadata: Metadata = { title: "SEO competitors" };
export const dynamic = "force-dynamic";

const FROM = "/admin/seo/competitors";

/** 269 Admin › SEO › Competitors: whose public pages the bot reads for keywords; it starts with those the compare pages name. */
export default async function SeoCompetitorsPage() {
  const { adminRole } = await requireAdmin();
  const edit = can(adminRole, "seo.manage");
  const setting = await seoBotSetting(await getStore());
  return (
    <ReadOnly when={!edit} what="change the competitors">
      <p className="m-0 max-w-[860px] text-sm text-ink-4">
        The bot reads each page&apos;s title, description and headings, at most {setting.pageBudget} pages a run, only where the site&apos;s robots.txt allows it, one request at a
        time with a pause between, as <code className="text-[13px]">{USER_AGENT}</code>.
      </p>

      <Section titleId="seo-competitors" title={`Competitors (${setting.competitors.length})`}>
        {setting.competitors.length ? (
          <ul className="m-0 flex list-none flex-col p-0">
            {setting.competitors.map((c) => (
              <li key={c.name} className="flex flex-col gap-2 border-t border-line-soft py-3 first:border-t-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold">{c.name}</span>
                  <form action={removeCompetitorAction}>
                    <input type="hidden" name="from" value={FROM} />
                    <input type="hidden" name="name" value={c.name} />
                    <button type="submit" className={`${btn.pill} h-8`}>
                      <Icon name="delete" size={16} />
                      Remove<span className="sr-only"> {c.name}</span>
                    </button>
                  </form>
                </div>
                <ul className="m-0 flex list-none flex-col gap-1 p-0">
                  {c.urls.map((url) => (
                    <li key={url} className="flex flex-wrap items-center gap-2 text-sm">
                      <a href={url} target="_blank" rel="noopener noreferrer nofollow" className="break-all">
                        {url}
                      </a>
                      <form action={removeCompetitorAction}>
                        <input type="hidden" name="from" value={FROM} />
                        <input type="hidden" name="name" value={c.name} />
                        <input type="hidden" name="url" value={url} />
                        <button type="submit" className="cursor-pointer border-0 bg-transparent p-0 text-xs font-semibold text-danger underline">
                          Remove<span className="sr-only"> {url}</span>
                        </button>
                      </form>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState icon="travel_explore" title="No competitors">
            Add one below, or start again from the compare pages&apos; list.
          </EmptyState>
        )}
      </Section>

      <Section titleId="seo-add" title="Add a competitor's page" description="A public page: a home page, a features or pricing page. A name already listed gets the page added to it.">
        <form action={addCompetitorAction} className="flex flex-wrap items-end gap-3">
          <input type="hidden" name="from" value={FROM} />
          <label className="flex min-w-[180px] flex-1 flex-col gap-1 text-sm font-semibold">
            Name
            <input name="name" required maxLength={60} className="input font-normal" placeholder="Example Builder" />
          </label>
          <label className="flex min-w-[260px] flex-[2] flex-col gap-1 text-sm font-semibold">
            Address
            <input name="url" required maxLength={300} type="url" inputMode="url" className="input font-normal" placeholder="https://www.example.com/features" />
          </label>
          <button type="submit" className={`${btn.primary} h-11`}>
            <Icon name="add" size={20} />
            Add
          </button>
        </form>
        <form action={resetCompetitorsAction}>
          <input type="hidden" name="from" value={FROM} />
          <button type="submit" className={`${btn.ghost} h-10 px-0`}>
            <Icon name="sync" size={18} />
            Start again from the compare pages&apos; competitors
          </button>
        </form>
      </Section>
    </ReadOnly>
  );
}
