import type { Metadata } from "next";
import Link from "@/app/admin/link";
import { Icon } from "@/components/icon";
import { Badge } from "@/components/ui";
import { requireAdmin } from "@/lib/auth/session";
import { getStore } from "@/lib/data";
import { smtpConfig } from "@/lib/env";
import { platformSettings } from "@/lib/settings/platform";
import { SmtpMissingNotice } from "../smtp-notice";
import { OTHER_SETTINGS, SETTINGS_GROUPS, SETTINGS_PAGES } from "./pages";
import { settingsSummary } from "./summary";
import { firebaseSummary } from "./firebase/summary";

export const metadata: Metadata = { title: "Settings" };
export const dynamic = "force-dynamic";

/**
 * Platform settings. Saved ones replace the matching Netlify variables
 * (secrets stay encrypted and are never shown); the server rows are
 * read-only. 95.1 Each kind has its own page; this one lists them with
 * what's set now.
 */
export default async function SettingsPage() {
  await requireAdmin();
  const store = await getStore();
  const settings = await platformSettings(store, { fresh: true });
  const summary = settingsSummary(settings, await firebaseSummary(store));
  return (
    <>
      {/* 19 Without SMTP, production drops every email with only a server log line. */}
      {settings.get("smtp") || smtpConfig() ? null : <SmtpMissingNotice what="Emails to the team (new publishing and set-up requests, build problems) aren't sent" />}
      {SETTINGS_GROUPS.map((group) => {
        const pages = SETTINGS_PAGES.filter((p) => p.group === group);
        const toCheck = pages.filter((p) => summary[p.href].attention).length;
        return (
          <section key={group} aria-labelledby={`settings-${group}`} className="flex flex-col gap-3">
            <div className="flex items-center gap-2.5">
              <h2 id={`settings-${group}`} className="m-0 text-[13px] font-bold tracking-[0.08em] text-muted uppercase">
                {group}
              </h2>
              {toCheck ? <Badge tone="warn">{toCheck === 1 ? "1 to check" : `${toCheck} to check`}</Badge> : null}
            </div>
            <ul className="m-0 grid list-none gap-3 p-0 md:grid-cols-2">
              {pages.map((page) => {
                const state = summary[page.href];
                return (
                  <li key={page.href} data-settings-card="" className="group/card relative flex gap-3.5 rounded-2xl border border-line bg-white p-5 transition-[border-color,box-shadow] duration-200 hover:border-line-strong hover:shadow-[0_6px_20px_rgba(14,13,36,0.06)]">
                    <span aria-hidden="true" className="flex h-10 w-10 flex-none items-center justify-center rounded-xl bg-sand text-ink-3 transition-colors group-hover/card:bg-midnight group-hover/card:text-ivory">
                      <Icon name={page.icon} size={20} />
                    </span>
                    <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="m-0 text-[16px] font-bold">
                          {/* The whole card opens the page. */}
                          <Link href={page.href} className="text-midnight no-underline after:absolute after:inset-0 after:rounded-2xl after:content-[''] hover:text-midnight">
                            {page.label}
                          </Link>
                        </h3>
                        {state.attention ? <Badge tone="warn">Check</Badge> : <Badge tone="success">OK</Badge>}
                      </div>
                      <p className="m-0 text-sm leading-relaxed text-ink-4">{page.text}</p>
                      <p className="m-0 text-[13px] text-muted">Now: {state.now}</p>
                    </div>
                    <Icon name="chevron_right" size={20} className="mt-2.5 flex-none text-faint transition-transform group-hover/card:translate-x-0.5" />
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
      <section aria-labelledby="settings-other" className="flex flex-col gap-3">
        <h2 id="settings-other" className="m-0 text-[13px] font-bold tracking-[0.08em] text-muted uppercase">
          On their own pages
        </h2>
        <ul className="m-0 grid list-none gap-3 p-0 md:grid-cols-2">
          {OTHER_SETTINGS.map((page) => (
            <li key={page.href} data-settings-link="" className="group/card relative flex items-center gap-3.5 rounded-2xl border border-line bg-white px-5 py-4 transition-[border-color,box-shadow] duration-200 hover:border-line-strong hover:shadow-[0_6px_20px_rgba(14,13,36,0.06)]">
              <span aria-hidden="true" className="flex h-10 w-10 flex-none items-center justify-center rounded-xl bg-sand text-ink-3 transition-colors group-hover/card:bg-midnight group-hover/card:text-ivory">
                <Icon name={page.icon} size={20} />
              </span>
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <h3 className="m-0 text-[15px] font-bold">
                  <Link href={page.href} prefetch={false} className="text-midnight no-underline after:absolute after:inset-0 after:rounded-2xl after:content-[''] hover:text-midnight">
                    {page.label}
                  </Link>
                </h3>
                <p className="m-0 text-[13px] leading-relaxed text-muted">{page.text}</p>
              </div>
              <Icon name="arrow_forward" size={18} className="flex-none text-faint transition-transform group-hover/card:translate-x-0.5" />
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
