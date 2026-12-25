import type { Metadata } from "next";
import { disconnectGscAction, saveSeoSettingsAction, weeklyReportEmailAction } from "@/app/actions/admin-seo";
import { Icon } from "@/components/icon";
import { ReadOnly } from "@/components/read-only";
import { Badge, btn, formatDateTime, Notice, Section } from "@/components/ui";
import { can } from "@/lib/admin/permissions";
import { requireAdmin } from "@/lib/auth/session";
import { getStore } from "@/lib/data";
import { appUrl } from "@/lib/env";
import { gscClient, gscRedirectUri } from "@/lib/seo-bot/gsc";
import { gscSetting, MAX_LINK_PAGES, MAX_PAGE_BUDGET, seoBotSetting } from "@/lib/seo-bot/settings";
import { MAX_SPEED_PAGES } from "@/lib/seo-bot/speed";
import { DESC_MAX, DESC_MIN, TITLE_MAX, TITLE_MIN } from "@/lib/seo-bot/text";

export const metadata: Metadata = { title: "SEO settings" };
export const dynamic = "force-dynamic";

const FROM = "/admin/seo/settings";

/** 269 Admin › SEO › Settings: Search Console's connection, how much the bot does a run, Google's suggestions, and its rules. */
export default async function SeoSettingsPage() {
  const { adminRole, email } = await requireAdmin();
  const edit = can(adminRole, "seo.manage");
  const store = await getStore();
  const [setting, gsc] = await Promise.all([seoBotSetting(store), gscSetting(store)]);
  const client = gscClient();
  const mine = !setting.reportOptOut.some((e) => e.toLowerCase() === email.toLowerCase());
  return (
    <ReadOnly when={!edit} what="change the SEO settings">
      <Section
        titleId="seo-gsc"
        title="Google Search Console"
        description="The words people search for that show our pages, with clicks, impressions and position. Read-only access, connected once with a Google sign-in; the token is stored encrypted."
      >
        {!client ? (
          <Notice tone="neutral" icon="info">
            Not set up on the server: it needs <code>SEARCH_CONSOLE_CLIENT_ID</code> and <code>SEARCH_CONSOLE_CLIENT_SECRET</code> (a Google OAuth client of type Web application,
            with <code className="break-all">{gscRedirectUri(appUrl())}</code> as a redirect address). The bot works without it, from the audit and the competitors.
          </Notice>
        ) : gsc ? (
          <div className="flex flex-col gap-3">
            <p className="m-0 flex flex-wrap items-center gap-2 text-sm">
              <Badge tone={gsc.property && !gsc.lastError ? "success" : "warn"}>{gsc.property ? "Connected" : "Connected, no property"}</Badge>
              {gsc.property ? <code className="break-all">{gsc.property}</code> : null}
              <span className="text-muted">
                by {gsc.connectedBy} on {formatDateTime(new Date(gsc.connectedAt))}
              </span>
            </p>
            {gsc.lastError ? (
              <Notice tone="warn" icon="error">
                {gsc.lastError}
              </Notice>
            ) : null}
            <div className="flex flex-wrap gap-2">
              {edit ? (
                // A route that sends the browser on to Google: a full page load, not a client-side link.
                // eslint-disable-next-line @next/next/no-html-link-for-pages
                <a href="/api/admin/seo/google" className={`${btn.secondary} h-10`}>
                  <Icon name="sync" size={18} />
                  Connect again
                </a>
              ) : null}
              {edit ? (
                <form action={disconnectGscAction}>
                  <input type="hidden" name="from" value={FROM} />
                  <button type="submit" className={`${btn.danger} h-10`}>
                    Disconnect
                  </button>
                </form>
              ) : null}
            </div>
          </div>
        ) : (
          <div>
            {edit ? (
              // A route that sends the browser on to Google: a full page load, not a client-side link.
              // eslint-disable-next-line @next/next/no-html-link-for-pages
              <a href="/api/admin/seo/google" className={`${btn.primary} h-11`}>
                <Icon name="travel_explore" size={20} />
                Connect Search Console
              </a>
            ) : (
              <span className="text-sm text-muted">Not connected.</span>
            )}
          </div>
        )}
      </Section>

      <Section titleId="seo-bot" title="The bot">
        <form action={saveSeoSettingsAction} className="flex flex-col gap-4">
          <input type="hidden" name="from" value={FROM} />
          <div className="flex flex-wrap gap-4">
            <label className="flex min-w-[220px] flex-1 flex-col gap-1 text-sm font-semibold">
              Changes a run, at most
              <input name="maxChanges" type="number" min={0} max={100} required defaultValue={setting.maxChanges} className="input font-normal" />
              <span className="font-normal text-muted">0: it checks and reads keywords, and changes nothing.</span>
            </label>
            <label className="flex min-w-[220px] flex-1 flex-col gap-1 text-sm font-semibold">
              Competitor pages read a run, at most
              <input name="pageBudget" type="number" min={0} max={MAX_PAGE_BUDGET} required defaultValue={setting.pageBudget} className="input font-normal" />
              <span className="font-normal text-muted">Up to {MAX_PAGE_BUDGET}.</span>
            </label>
          </div>
          <div className="flex flex-wrap gap-4">
            <label className="flex min-w-[220px] flex-1 flex-col gap-1 text-sm font-semibold">
              Our pages read for links, a run
              <input name="linkPages" type="number" min={0} max={MAX_LINK_PAGES} required defaultValue={setting.linkPages} className="input font-normal" />
              <span className="font-normal text-muted">The link check reads them as visitors get them, six at a time. Every page (the default) finds pages few others link to; 0 switches it off.</span>
            </label>
            <label className="flex min-w-[220px] flex-1 flex-col gap-1 text-sm font-semibold">
              Pages checked for speed, a run
              <input name="speedPages" type="number" min={0} max={MAX_SPEED_PAGES} required defaultValue={setting.speedPages} className="input font-normal" />
              <span className="font-normal text-muted">Up to {MAX_SPEED_PAGES}, on phones and computers, with Google PageSpeed Insights. 0 switches it off.</span>
            </label>
          </div>
          <label className="flex items-start gap-2.5 text-sm">
            <input type="checkbox" name="suggestions" value="1" defaultChecked={setting.suggestions} className="mt-1" />
            <span>
              <span className="block font-semibold">Use Google&apos;s search suggestions as keywords</span>
              <span className="block text-muted">Off unless switched on: a few requests a run to Google&apos;s suggestion service for our top words.</span>
            </span>
          </label>
          <input type="hidden" name="weeklyEmailShown" value="1" />
          <label className="flex items-start gap-2.5 text-sm">
            <input type="checkbox" name="weeklyEmail" value="1" defaultChecked={setting.weeklyEmail} className="mt-1" />
            <span>
              <span className="block font-semibold">Email the weekly report to the team</span>
              <span className="block text-muted">Once a week, to each team member who can manage SEO (each can switch it off for themselves below). The report is on the Overview either way.</span>
            </span>
          </label>
          <div>
            <button type="submit" className={`${btn.primary} h-11`}>
              Save
            </button>
          </div>
        </form>
      </Section>

      {edit ? (
        <Section titleId="seo-report" title="Your weekly report" description="What the bot changed, the health score, new issues, the keywords that moved most and the slowest pages, by email each week.">
          <form action={weeklyReportEmailAction} className="flex flex-wrap items-center gap-3">
            <input type="hidden" name="from" value={FROM} />
            <input type="hidden" name="on" value={mine ? "0" : "1"} />
            <span className="flex min-w-[220px] flex-1 items-center gap-2 text-sm">
              <Icon name="mail" size={20} className="text-muted" />
              {!setting.weeklyEmail ? "The weekly email is off for the whole team." : mine ? `It's emailed to you (${email}).` : "You don't get it by email."}
            </span>
            <button type="submit" className={`${btn.secondary} h-10`} aria-pressed={mine}>
              {mine ? "Stop emailing it to me" : "Email it to me"}
            </button>
          </form>
        </Section>
      ) : null}

      <Section titleId="seo-rules" title="The bot's rules">
        <ul className="m-0 flex flex-col gap-1.5 ps-5 text-sm leading-relaxed">
          <li>
            Titles of {TITLE_MIN} to {TITLE_MAX} characters, descriptions of {DESC_MIN} to {DESC_MAX}; Arabic is counted in characters too.
          </li>
          <li>A long text is cut at a word or the end of a sentence, never inside a word or a brand name, and never leaving a comma or an &quot;and&quot; at the end.</li>
          <li>A short title gets the page&apos;s keyword; a missing or short description is written from the page&apos;s own first paragraph.</li>
          <li>Two pages with the same title get what tells them apart (a template&apos;s designer or kind, a guide&apos;s section); the language&apos;s name only as the last resort.</li>
          <li>A keyword a page ranks for (Search Console) without saying it, or its focus keyword, goes into its title or description, when the lengths still hold.</li>
          <li>The competitors&apos; words stay a list for you on Keywords: the bot never writes one on its own.</li>
          <li>Before it changes anything, the bot takes back its own texts that are out of date: made from words the page no longer has, or holding a competitor&apos;s words.</li>
          <li>Never the dashboard, sign-in, payment or noindex pages; never company registration details; English, Arabic and Turkish each on their own.</li>
          <li>Every change is logged with an undo; a text the team undid is left alone from then on.</li>
          <li>A page the team locked, or whose texts the team set in Pages, is never changed by the bot.</li>
        </ul>
      </Section>
    </ReadOnly>
  );
}
