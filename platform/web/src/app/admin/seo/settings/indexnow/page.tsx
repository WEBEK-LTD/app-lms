import type { Metadata } from "next";
import { newIndexNowKeyAction, submitIndexNowAllAction } from "@/app/actions/admin-seo-site";
import { Icon } from "@/components/icon";
import { ReadOnly } from "@/components/read-only";
import { Badge, btn, formatDateTime, Notice, Section } from "@/components/ui";
import { getStore } from "@/lib/data";
import { siteUrl } from "@/lib/seo";
import { indexNowLog, indexNowReachable } from "@/lib/seo-bot/indexnow";
import { LastChange, SectionForm, sectionData, Switch } from "../form-kit";

export const metadata: Metadata = { title: "SEO settings: IndexNow" };
export const dynamic = "force-dynamic";

const FROM = "/admin/seo/settings/indexnow";

/** 280 Admin › SEO › Settings › IndexNow: on or off, its key file, and its last submits. */
export default async function SeoIndexNowSettingsPage() {
  const { edit, settings, rows } = await sectionData();
  const base = siteUrl();
  const log = await indexNowLog(await getStore()).catch(() => []);
  const s = settings.indexnow;
  const keyUrl = s.key ? `${base}/${s.key}.txt` : null;
  return (
    <ReadOnly when={!edit} what="change the SEO settings">
      <Section
        titleId="seo-indexnow"
        title="IndexNow"
        description="Bing, Yandex, Seznam, Naver and the other engines that read IndexNow hear at once when a page changes, instead of at their next visit. Google doesn't use it. Off unless switched on."
      >
        <LastChange section="indexnow" rows={rows} from={FROM} edit={edit} />
        {!indexNowReachable(base) ? (
          <Notice tone="neutral" icon="info">
            This server&apos;s address ({base}) isn&apos;t a public https one, so nothing is sent from here.
          </Notice>
        ) : null}
        <SectionForm section="indexnow" from={FROM} edit={edit}>
          <Switch
            name="s.enabled"
            on={s.enabled}
            title="Tell IndexNow when a page changes"
            hint="After the bot's changes and the team's (Pages, an undo), in the background once the change is saved: it never slows a page or the admin."
          />
        </SectionForm>
        {keyUrl ? (
          <div className="flex flex-col gap-2 text-sm">
            <span className="flex flex-wrap items-center gap-2 font-semibold">
              Key file {s.enabled ? <Badge tone="success">Served</Badge> : <Badge tone="neutral">Not served while off</Badge>}
            </span>
            <code className="break-all" dir="ltr" data-testid="indexnow-key-url">
              {keyUrl}
            </code>
            {edit ? (
              <div className="flex flex-wrap gap-2">
                <form action={newIndexNowKeyAction}>
                  <input type="hidden" name="from" value={FROM} />
                  <button type="submit" className={`${btn.pill} h-9`}>
                    <Icon name="key" size={16} />
                    Make a new key
                  </button>
                </form>
                {s.enabled ? (
                  <form action={submitIndexNowAllAction}>
                    <input type="hidden" name="from" value={FROM} />
                    <button type="submit" className={`${btn.pill} h-9`}>
                      <Icon name="bolt" size={16} />
                      Send every page of the sitemap now
                    </button>
                  </form>
                ) : null}
              </div>
            ) : null}
          </div>
        ) : null}
      </Section>

      <Section titleId="seo-indexnow-log" title="Last submits">
        {log.length ? (
          <ul className="m-0 flex list-none flex-col p-0">
            {log.map((entry) => (
              <li key={`${entry.at}:${entry.urls}`} className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-line-soft py-2 text-sm first:border-t-0">
                <span className="w-[150px] text-xs text-muted">{formatDateTime(new Date(entry.at))}</span>
                <span className="tabular-nums">
                  {entry.urls} address{entry.urls === 1 ? "" : "es"}
                </span>
                {entry.error ? <Badge tone="warn">{entry.error}</Badge> : <Badge tone="success">Taken ({entry.status})</Badge>}
                <span className="text-xs break-all text-muted">{entry.by}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="m-0 text-sm text-muted">Nothing sent yet.</p>
        )}
      </Section>
    </ReadOnly>
  );
}
