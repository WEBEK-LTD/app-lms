import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Icon } from "@/components/icon";
import type { IconName } from "@/components/icon-names";
import { Notice, formatDateTime } from "@/components/ui";
import { auditActionLabel } from "@/lib/admin/audit-actions";
import { lastPlanPayments, renewalDays, sumCents } from "@/lib/admin/command-centre";
import { adminWaiting } from "@/lib/admin/menu-counts";
import {
  appsByState,
  appsByType,
  appsByWebsite,
  buildStats,
  buildsByDay,
  changePercent,
  clientsByState,
  hostedUsage,
  mainCurrency,
  revenue,
  revenueWindowStart,
  signUpsByWeek,
  signUpsSince,
  withoutDemo,
} from "@/lib/admin/overview";
import { demoClientId } from "@/lib/demo/apps";
import { requireAdmin } from "@/lib/auth/session";
import { formatCents } from "@/lib/catalog/money";
import { getStore } from "@/lib/data";
import type { CatalogCurrency, WatchedJob } from "@/lib/data/types";
import { ACCOUNT_STATE_LABEL } from "@/lib/license/status";
import { APP_TYPE_SWITCHES, switchGroups } from "@/lib/switches";
import { JOB_LABEL, jobStates } from "@/lib/watch/runs";
import { BarChart, Delta, KpiCard, Legend } from "./kit";

export const metadata: Metadata = { title: "Overview" };
export const dynamic = "force-dynamic";

/** Links from before the client list had its own page. */
const CLIENT_LIST_PARAMS = ["q", "client", "filter", "add", "done"];

const DAY_MS = 86_400_000;

function Stat({ label, value, href, hint, icon, tone = "neutral" }: { label: string; value: string | number; href?: string; hint?: string; icon?: IconName; tone?: Tone }) {
  const body = (
    <>
      <span className="flex items-center justify-between gap-2">
        <span className="text-[13px] font-semibold text-muted">{label}</span>
        {icon ? (
          <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${TONES[tone]}`}>
            <Icon name={icon} size={18} />
          </span>
        ) : null}
      </span>
      <span className="text-[26px] leading-tight font-extrabold tabular-nums">{value}</span>
      {hint ? <span className="text-xs text-muted">{hint}</span> : null}
    </>
  );
  const box = "flex min-w-0 flex-col gap-1.5 rounded-2xl border border-line bg-white p-4 transition-[border-color,box-shadow] duration-200";
  return href ? (
    <Link href={href} className={`${box} text-midnight no-underline hover:border-line-strong hover:text-midnight hover:shadow-[0_6px_20px_rgba(14,13,36,0.06)]`}>
      {body}
    </Link>
  ) : (
    <div className={box}>{body}</div>
  );
}

/** A block of the page: a white card with its heading, a line about it and a link to its page. */
function Panel({ id, title, description, link, children, className = "" }: { id: string; title: string; description?: string; link?: { href: string; label: string }; children: React.ReactNode; className?: string }) {
  return (
    <section aria-labelledby={id} className={`flex min-w-0 flex-col gap-4 rounded-2xl border border-line bg-white p-5 sm:p-6 ${className}`}>
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
        <div className="flex min-w-0 flex-col gap-0.5">
          <h2 id={id} className="m-0 text-[17px] font-bold">
            {title}
          </h2>
          {description ? <span className="text-[13px] text-muted">{description}</span> : null}
        </div>
        {link ? (
          <Link href={link.href} className="inline-flex items-center gap-1 text-[13px] font-semibold text-ink-3 no-underline transition-colors hover:text-midnight">
            {link.label}
            <Icon name="arrow_forward" size={16} />
          </Link>
        ) : null}
      </div>
      {children}
    </section>
  );
}

/** A group of the page: a heading over its cards. */
function Group({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={id} className="flex flex-col gap-3">
      <h2 id={id} className="m-0 text-[19px] font-bold">
        {title}
      </h2>
      {children}
    </section>
  );
}

/** Rows that fill: so many cards a row on wide screens, fewer on narrow ones. */
const cols = { 3: "grid grid-cols-1 gap-3 sm:grid-cols-3", 4: "grid grid-cols-2 gap-3 lg:grid-cols-4", 5: "grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5", 6: "grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6" } as const;

type Tone = "neutral" | "warn" | "danger" | "success" | "info";
const TONES: Record<Tone, string> = {
  neutral: "bg-sand text-ink-3",
  warn: "bg-peach-soft text-ember",
  danger: "bg-danger-bg text-danger",
  success: "bg-success-bg text-success",
  info: "bg-sand text-midnight",
};

/** Everything waiting for the team: its count and where to handle it. */
function Waiting({ items }: { items: { label: string; count: number; href: string; icon: IconName }[] }) {
  const open = items.filter((i) => i.count > 0);
  const total = open.reduce((n, i) => n + i.count, 0);
  return (
    <section aria-labelledby="h-waiting" className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="h-waiting" className="m-0 flex items-center gap-2 text-[17px] font-bold">
          <Icon name="task_alt" size={20} />
          Needs attention
        </h2>
        {total > 0 ? <span className="rounded-full bg-peach-soft px-2.5 py-1 text-[12px] font-bold text-ember tabular-nums">{total} waiting</span> : null}
      </div>
      {open.length === 0 ? (
        <p className="m-0 flex items-center gap-2 text-[15px] text-success">
          <Icon name="check_circle" size={20} filled />
          Nothing is waiting for the team.
        </p>
      ) : (
        <ul className="m-0 grid list-none gap-2 p-0 [grid-template-columns:repeat(auto-fit,minmax(min(250px,100%),1fr))]">
          {open.map((i) => (
            <li key={i.href}>
              <Link href={i.href} className="group/wait flex items-center gap-3 rounded-xl border border-line px-3.5 py-2.5 text-ink no-underline transition-colors hover:border-midnight hover:text-midnight">
                <span className="flex h-9 w-9 flex-none items-center justify-center rounded-lg bg-peach-soft text-ember">
                  <Icon name={i.icon} size={19} />
                </span>
                <span className="min-w-0 flex-1 text-[14px] font-semibold">{i.label}</span>
                <span className="rounded-full bg-ember px-2 py-0.5 text-[12px] font-bold text-white tabular-nums">{i.count}</span>
                <Icon name="chevron_right" size={18} className="text-faint transition-transform group-hover/wait:translate-x-0.5" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function money(cents: number | undefined, currency: CatalogCurrency): string {
  return formatCents(cents ?? 0, currency);
}

function moneyIn(cents: Record<string, number>): string {
  return Object.entries(cents)
    .map(([c, v]) => formatCents(v, c as CatalogCurrency))
    .join(" · ");
}

/** "3 min ago", "5 h ago", "2 days ago". */
function ago(date: Date, now: Date): string {
  const s = Math.max(0, Math.round((now.getTime() - date.getTime()) / 1000));
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86_400) return `${Math.floor(s / 3600)} h ago`;
  const d = Math.floor(s / 86_400);
  return d === 1 ? "yesterday" : `${d} days ago`;
}

function greeting(now: Date): string {
  // The team works in Turkey and Egypt: about UTC+3.
  const hour = (now.getUTCHours() + 3) % 24;
  return hour < 5 ? "Good evening" : hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
}

const WATCHED: WatchedJob[] = ["daily", "frequent", "webhooks", "pipeline", "seo"];

/** The admin's first page (roadmap 11.1): what waits, the business's numbers with their trends, the platform's health and the latest changes. */
export default async function OverviewPage({ searchParams }: PageProps<"/admin">) {
  const admin = await requireAdmin();
  const params = await searchParams;
  if (CLIENT_LIST_PARAMS.some((name) => typeof params[name] === "string")) {
    const search = new URLSearchParams();
    for (const name of CLIENT_LIST_PARAMS) if (typeof params[name] === "string") search.set(name, params[name] as string);
    redirect(`/admin/clients?${search}`);
  }
  const denied = typeof params.denied === "string";

  const store = await getStore();
  const now = new Date();
  // 13 months of plan payments: a year's plan due in the next 14 days was paid about 12 months ago.
  const paidSince = new Date(revenueWindowStart(now).getTime() - 45 * DAY_MS);
  const [waiting, allRows, allApps, builds, payments, orders, usersByApp, demoId, audit, alertList, lastRuns] = await Promise.all([
    adminWaiting(),
    store.listClients({ filter: "all", now }),
    store.listApps(),
    store.listBuildsSince(new Date(now.getTime() - 14 * DAY_MS)),
    store.listPaidPlanPaymentsSince(paidSince),
    store.listMarketplaceOrdersSince(revenueWindowStart(now)),
    store.countHostedUsersByApp(),
    demoClientId(store),
    store.listAuditEntries({ offset: 0, limit: 8 }),
    store.listTeamAlerts({ open: true, limit: 5 }),
    store.lastGoodJobRuns(),
  ]);
  // 16 The demo apps (Admin › Demo apps) aren't clients' apps.
  const { rows, apps } = withoutDemo(allRows, allApps, demoId);
  const states = clientsByState(rows, now);
  // 12: an account can have several apps, each on its own plan.
  const appStates = appsByState(rows, now);
  const money12 = revenue(payments, orders, now);
  const main = mainCurrency(money12);
  const buildsWeek = buildStats(builds, now, 7);
  const buildsBefore = buildStats(builds, new Date(now.getTime() - 7 * DAY_MS), 7);
  const buildDays = buildsByDay(builds, now, 14);
  const weekly = signUpsByWeek(rows, now, 12);
  const new30 = signUpsSince(rows, now, 30);
  const newBefore = signUpsSince(rows, new Date(now.getTime() - 30 * DAY_MS), 30);
  const hosted = hostedUsage(apps, usersByApp);
  const typeNames = new Map(APP_TYPE_SWITCHES.map((t) => [t.id, t.label]));
  const websiteNames = new Map(switchGroups().find((g) => g.kind === "website")!.items.map((i) => [i.id, i.label]));
  websiteNames.set("hosted", "Hosted API, nothing connected");
  // 103R Regular apps and Yallapp Studio projects apart.
  const studio = apps.filter((a) => a.section === "studio").length;
  const monthTotal = (i: number, c: CatalogCurrency) => (money12.months[i]?.byCurrency[c]?.plans ?? 0) + (money12.months[i]?.byCurrency[c]?.commission ?? 0);
  const renewals = renewalDays(rows, now, lastPlanPayments(payments));
  const renewalsBusy = renewals.filter((d) => d.names.length);
  const dueSoon = sumCents(renewals.map((d) => d.cents));
  const jobs = jobStates(lastRuns, now, WATCHED);
  const firstName = (admin.name || "").split(/\s+/)[0];
  const dayName = (day: string) => new Date(`${day}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });

  return (
    <>
      <header className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div className="flex min-w-0 flex-col gap-1">
          <span className="text-[13px] font-semibold text-muted">
            {now.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })}
          </span>
          <h1 className="m-0 text-[30px] leading-tight font-extrabold tracking-[-0.5px]">Overview</h1>
          <span className="text-[15px] text-muted">
            {greeting(now)}
            {firstName ? `, ${firstName}` : ""}. Counted from the data now; amounts are per currency, nothing is converted.
          </span>
        </div>
        <nav aria-label="Shortcuts" className="flex flex-wrap gap-2">
          {(
            [
              ["/admin/clients", "Clients", "groups"],
              ["/admin/builds", "Build queue", "build"],
              ["/admin/payments", "Payments", "payments"],
              ["/admin/watching", "Watching", "monitoring"],
            ] as const
          ).map(([href, label, icon]) => (
            <Link key={href} href={href} className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-line bg-white px-3.5 text-[13.5px] font-semibold text-midnight no-underline transition-colors hover:border-midnight hover:text-midnight">
              <Icon name={icon} size={18} />
              {label}
            </Link>
          ))}
        </nav>
      </header>

      {denied ? (
        <Notice tone="warn" icon="lock" role="alert">
          Your role can&apos;t do that. Ask an owner of the team if you need it.
        </Notice>
      ) : null}

      <section aria-label="Headline numbers" className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label={main ? `Revenue this month, ${main}` : "Revenue this month"}
          value={main ? money(monthTotal(11, main), main) : "–"}
          icon="payments"
          href="/admin/payments"
          delta={main ? <Delta value={changePercent(monthTotal(11, main), monthTotal(10, main))} against="vs last month" /> : undefined}
          hint={main ? undefined : "No plan payments or commission in the last 12 months."}
          trend={main ? money12.months.map((_, i) => monthTotal(i, main)) : undefined}
        />
        <KpiCard
          label="Active clients"
          value={states.active}
          icon="groups"
          href="/admin/clients?filter=active"
          hint={`${rows.length} ${rows.length === 1 ? "account" : "accounts"} · ${states.pending} waiting · ${states.expired} ended`}
        />
        <KpiCard
          label="New clients, 30 days"
          value={new30}
          icon="person_add"
          href="/admin/clients"
          delta={<Delta value={changePercent(new30, newBefore)} against="vs the 30 days before" />}
          trend={weekly}
        />
        <KpiCard
          label="Build success, 7 days"
          value={buildsWeek.successRate === null ? "–" : `${buildsWeek.successRate}%`}
          icon="task_alt"
          href="/admin/builds"
          delta={buildsWeek.successRate !== null && buildsBefore.successRate !== null ? <Delta value={changePercent(buildsWeek.successRate, buildsBefore.successRate)} against="vs the week before" /> : undefined}
          hint={`${buildsWeek.total} ${buildsWeek.total === 1 ? "build" : "builds"} queued · ${buildsWeek.failed} failed`}
          trend={buildDays.map((d) => d.ready)}
        />
      </section>

      <Waiting
        items={[
          { label: "Clients waiting for activation", count: states.pending, href: "/admin/clients?filter=pending", icon: "pending" },
          { label: "Open alerts", count: waiting.alerts, href: "/admin/watching", icon: "monitoring" },
          { label: "Publishing requests", count: waiting.publishing, href: "/admin/publishing", icon: "publish" },
          { label: "Failed builds this week", count: buildsWeek.failed, href: "/admin/builds?status=failed", icon: "error" },
          { label: "Calls to confirm", count: waiting.calls, href: "/admin/calls", icon: "call" },
          { label: "Contracts waiting for a signature", count: waiting.unsignedContracts, href: "/admin/contracts", icon: "signature" },
          { label: "Add-on services to do", count: waiting.addonTasks, href: "/admin/addons", icon: "widgets" },
          { label: "Templates to review", count: waiting.marketReviews, href: "/admin/market", icon: "fact_check" },
          { label: "Designers' photos and lines to review", count: waiting.designerProfiles, href: "/admin/market/designers", icon: "palette" },
          { label: "Payouts to prepare or send", count: waiting.payouts, href: "/admin/market/payouts", icon: "send" },
          { label: "Payout checks to review", count: waiting.payoutChecks, href: "/admin/market/payouts/checks", icon: "verified_user" },
          { label: "Account deletion requests", count: waiting.deletions, href: "/admin/account-deletion", icon: "delete_forever" },
          { label: "Deleted apps to restore or delete", count: waiting.deletedApps, href: "/admin/deleted-apps", icon: "restore_from_trash" },
        ]}
      />

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <Panel id="h-revenue" title="Revenue" description={main ? `Plans and commission by month, in ${main}` : "Plans and commission by month"} link={{ href: "/admin/payments", label: "Payments" }}>
          {money12.currencies.length === 0 ? (
            <p className="m-0 text-[15px] text-muted">No plan payments or commission in the last 12 months.</p>
          ) : (
            <>
              <dl className="m-0 grid gap-3 [grid-template-columns:repeat(auto-fit,minmax(min(200px,100%),1fr))]">
                {money12.currencies.map((c) => (
                  <div key={c} className="flex flex-col gap-0.5 rounded-xl bg-sand px-4 py-3">
                    <dt className="text-[12px] font-semibold text-muted">Last 12 months, {c}</dt>
                    <dd className="m-0 text-[20px] font-extrabold tabular-nums">{money((money12.last12Months[c]?.plans ?? 0) + (money12.last12Months[c]?.commission ?? 0), c)}</dd>
                    <dd className="m-0 text-[12px] text-muted">
                      This month {money((money12.thisMonth[c]?.plans ?? 0) + (money12.thisMonth[c]?.commission ?? 0), c)} · plans {money(money12.thisMonth[c]?.plans, c)} · commission {money(money12.thisMonth[c]?.commission, c)}
                    </dd>
                  </div>
                ))}
              </dl>
              {main ? (
                <>
                  <BarChart
                    label={`Revenue by month in ${main}`}
                    height={150}
                    bars={money12.months.map((m) => {
                      const label = new Date(`${m.month}-01T00:00:00Z`).toLocaleDateString("en-GB", { month: "short", timeZone: "UTC" });
                      const amounts = m.byCurrency[main];
                      return {
                        key: m.month,
                        label,
                        title: `${label}: ${money((amounts?.plans ?? 0) + (amounts?.commission ?? 0), main)}`,
                        parts: [
                          { value: amounts?.plans ?? 0, tone: "main" as const },
                          { value: amounts?.commission ?? 0, tone: "soft" as const },
                        ],
                      };
                    })}
                  />
                  <Legend items={[{ label: "Plans", tone: "main" }, { label: "Commission on shop sales", tone: "soft" }]} />
                </>
              ) : null}
              <details className="group/table rounded-xl border border-line">
                <summary className="flex cursor-pointer list-none items-center gap-2 px-4 py-3 text-[13.5px] font-semibold">
                  <Icon name="chevron_right" size={18} className="text-muted transition-transform group-open/table:rotate-90" />
                  Every month, every currency
                </summary>
                <div className="relative overflow-x-auto border-t border-line">
                  <table className="w-full min-w-[560px] border-collapse text-sm">
                    <caption className="sr-only">Revenue per month</caption>
                    <thead>
                      <tr className="bg-sand text-left text-muted">
                        <th scope="col" className="px-4 py-3 font-semibold">Month</th>
                        {money12.currencies.map((c) => (
                          <th key={c} scope="col" className="px-4 py-3 text-right font-semibold">
                            Plans {c}
                          </th>
                        ))}
                        {money12.currencies.map((c) => (
                          <th key={`c-${c}`} scope="col" className="px-4 py-3 text-right font-semibold">
                            Commission {c}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {[...money12.months].reverse().map((m) => (
                        <tr key={m.month} className="border-t border-line-soft">
                          <th scope="row" className="px-4 py-2.5 text-left font-semibold">
                            {new Date(`${m.month}-01T00:00:00Z`).toLocaleDateString("en-GB", { month: "short", year: "numeric", timeZone: "UTC" })}
                          </th>
                          {money12.currencies.map((c) => (
                            <td key={c} className="px-4 py-2.5 text-right tabular-nums">
                              {money(m.byCurrency[c]?.plans, c)}
                            </td>
                          ))}
                          {money12.currencies.map((c) => (
                            <td key={`c-${c}`} className="px-4 py-2.5 text-right tabular-nums">
                              {money(m.byCurrency[c]?.commission, c)}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </details>
            </>
          )}
        </Panel>

        <Panel id="h-renewals" title="Renewals" description="Plans ending in the next 14 days" link={{ href: "/admin/clients", label: "Clients" }}>
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-[13px] text-muted">Paid last time</span>
            <span className="text-[15px] font-bold text-warn tabular-nums">{moneyIn(dueSoon) || "Nothing due"}</span>
          </div>
          <ol className="m-0 grid list-none grid-cols-7 gap-1.5 p-0">
            {renewals.map((d) => {
              const hot = d.names.length > 0;
              return (
                <li
                  key={d.date.toISOString()}
                  title={hot ? `${d.names.join(", ")}${moneyIn(d.cents) ? ` · ${moneyIn(d.cents)}` : ""}` : undefined}
                  className={`flex h-12 flex-col items-center justify-center rounded-[10px] border ${hot ? "border-warn/40 bg-warn-bg" : "border-line bg-sand"}`}
                >
                  <span className="text-[10px] text-muted">{d.weekday}</span>
                  <span className={`text-[13px] font-bold ${hot ? "text-warn" : "text-ink-3"}`}>
                    {d.day}
                    {hot ? <span className="sr-only">: {d.names.join(", ")}</span> : null}
                  </span>
                </li>
              );
            })}
          </ol>
          {renewalsBusy.length === 0 ? (
            <p className="m-0 text-[13px] text-muted">No plan ends in the next 14 days.</p>
          ) : (
            <ul className="m-0 flex list-none flex-col gap-1.5 p-0 text-[13px]">
              {renewalsBusy.slice(0, 5).map((d) => (
                <li key={d.date.toISOString()} className="flex items-baseline justify-between gap-3 border-t border-line-soft pt-1.5">
                  <span className="min-w-0">
                    <span className="font-semibold">
                      {d.weekday} {d.day}
                    </span>{" "}
                    <span className="text-muted">{d.names.join(", ")}</span>
                  </span>
                  <span className="flex-none font-semibold tabular-nums">{moneyIn(d.cents)}</span>
                </li>
              ))}
              {renewalsBusy.length > 5 ? <li className="text-muted">and {renewalsBusy.length - 5} more days</li> : null}
            </ul>
          )}
        </Panel>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel id="h-builds" title="Builds in the last 7 days" description="Ready and failed builds each day of the last 14" link={{ href: "/admin/builds", label: "Build queue" }}>
          <div className={cols[5]}>
            <Stat label="Queued" value={buildsWeek.queued} href="/admin/builds?status=queued" icon="schedule" />
            <Stat label="Building" value={buildsWeek.running} href="/admin/builds?status=building" icon="progress_activity" tone="info" />
            <Stat label="Failed" value={buildsWeek.failed} href="/admin/builds?status=failed" icon="error" tone={buildsWeek.failed ? "danger" : "neutral"} />
            <Stat label="Ready" value={buildsWeek.ready} href="/admin/builds?status=ready" icon="task_alt" tone="success" />
            <Stat
              label="Success rate"
              icon="monitoring"
              value={buildsWeek.successRate === null ? "–" : `${buildsWeek.successRate}%`}
              hint={`${buildsWeek.total} ${buildsWeek.total === 1 ? "build" : "builds"} queued`}
            />
          </div>
          <BarChart
            label="Builds by day"
            height={110}
            bars={buildDays.map((d) => ({
              key: d.day,
              label: dayName(d.day).split(" ")[0]!,
              title: `${dayName(d.day)}: ${d.ready} ready, ${d.failed} failed${d.open ? `, ${d.open} open` : ""}`,
              parts: [
                { value: d.ready, tone: "success" as const },
                { value: d.failed, tone: "danger" as const },
                { value: d.open, tone: "soft" as const },
              ],
            }))}
          />
          <Legend items={[{ label: "Ready", tone: "success" }, { label: "Failed", tone: "danger" }, { label: "Queued or building", tone: "soft" }]} />
        </Panel>

        <Panel id="h-clients" title="Clients" description="Sign-ups each week of the last 12" link={{ href: "/admin/clients", label: "Clients" }}>
          <div className={cols[6].replace("xl:grid-cols-6", "xl:grid-cols-3")}>
            <Stat label={ACCOUNT_STATE_LABEL.pending} value={states.pending} href="/admin/clients?filter=pending" icon="pending" tone={states.pending ? "warn" : "neutral"} />
            <Stat label={ACCOUNT_STATE_LABEL.active} value={states.active} href="/admin/clients?filter=active" icon="check_circle" tone="success" />
            <Stat label={ACCOUNT_STATE_LABEL.expired} value={states.expired} href="/admin/clients?filter=expired" icon="hourglass_top" />
            <Stat label={ACCOUNT_STATE_LABEL.suspended} value={states.suspended} icon="block" tone={states.suspended ? "danger" : "neutral"} />
            <Stat label="New in 7 days" value={signUpsSince(rows, now, 7)} icon="person" tone="info" />
            <Stat label="New in 30 days" value={new30} icon="groups" tone="info" />
          </div>
          <BarChart
            label="Sign-ups by week"
            height={90}
            highlightLast
            bars={weekly.map((n, i) => {
              const end = new Date(now.getTime() - (weekly.length - 1 - i) * 7 * DAY_MS);
              const label = end.toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
              return { key: String(i), label, title: `Week to ${label}: ${n} ${n === 1 ? "sign-up" : "sign-ups"}`, parts: [{ value: n, tone: "main" as const }] };
            })}
          />
        </Panel>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <Panel id="h-activity" title="Latest changes" description="What the team changed in the admin" link={{ href: "/admin/audit", label: "Audit log" }}>
          {audit.items.length === 0 ? (
            <p className="m-0 text-[14px] text-muted">No changes recorded yet.</p>
          ) : (
            <ol className="m-0 flex list-none flex-col p-0">
              {audit.items.map((e, i) => (
                <li key={e.id} className="relative flex gap-3 pb-3.5 last:pb-0">
                  {i < audit.items.length - 1 ? <span aria-hidden="true" className="absolute top-7 bottom-0 left-[13px] w-px bg-line" /> : null}
                  <span aria-hidden="true" className="flex h-7 w-7 flex-none items-center justify-center rounded-full border border-line bg-sand text-ink-3">
                    <Icon name="history" size={15} />
                  </span>
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <span className="text-[13.5px] leading-snug">
                      <strong className="font-semibold">{auditActionLabel(e.action)}</strong>
                      {e.summary ? <span className="text-ink-4"> · {e.summary}</span> : null}
                    </span>
                    <span className="text-[12px] text-muted">
                      {e.actorEmail} · <time dateTime={e.at.toISOString()} title={formatDateTime(e.at)}>{ago(e.at, now)}</time>
                    </span>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </Panel>

        <Panel id="h-health" title="Platform health" description="Open alerts and the scheduled jobs' last good runs" link={{ href: "/admin/watching", label: "Watching" }}>
          {alertList.length === 0 ? (
            <p className="m-0 flex items-center gap-2 text-[14px] text-success">
              <Icon name="check_circle" size={19} filled />
              No open alerts.
            </p>
          ) : (
            <ul className="m-0 flex list-none flex-col gap-2 p-0">
              {alertList.map((a) => (
                <li key={a.id}>
                  <Link href={a.link ?? "/admin/watching"} className="flex items-start gap-2.5 rounded-xl border border-danger/25 bg-danger-bg px-3 py-2.5 text-midnight no-underline transition-colors hover:border-danger hover:text-midnight">
                    <Icon name="error" size={18} className="mt-0.5 flex-none text-danger" />
                    <span className="flex min-w-0 flex-col">
                      <span className="text-[13.5px] font-semibold">{a.title}</span>
                      <span className="text-[12px] text-muted">
                        Since {ago(a.createdAt, now)}
                        {a.count > 1 ? ` · seen ${a.count} times` : ""}
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
          <ul className="m-0 flex list-none flex-col p-0">
            {jobs.map((j) => {
              const tone = j.last === null ? "text-muted" : j.late ? "text-danger" : "text-success";
              return (
                <li key={j.job} className="flex items-center gap-2.5 border-t border-line-soft py-2 text-[13px]">
                  <Icon name={j.last === null ? "schedule" : j.late ? "error" : "check_circle"} size={17} filled={j.last !== null && !j.late} className={`flex-none ${tone}`} />
                  <span className="min-w-0 flex-1 truncate">{JOB_LABEL[j.job]}</span>
                  <span className={`flex-none text-[12px] font-semibold ${tone}`}>{j.last === null ? "No run yet" : `${j.late ? "Late · " : ""}${ago(j.last, now)}`}</span>
                </li>
              );
            })}
          </ul>
        </Panel>
      </div>

      <Group id="h-apps" title="Apps">
        <div className={cols[3]}>
          <Stat label="Apps" value={apps.length} hint={`${rows.length} ${rows.length === 1 ? "account" : "accounts"}`} icon="apps" />
          <Stat label="Regular apps" value={apps.length - studio} icon="smartphone" />
          <Stat label="Yallapp Studio projects" value={studio} icon="draw" tone="info" />
        </div>
        <div className={cols[4]}>
          <Stat label="With an active plan" value={appStates.active} icon="check_circle" tone="success" />
          <Stat label="Waiting for activation" value={appStates.pending} icon="pending" tone={appStates.pending ? "warn" : "neutral"} />
          <Stat label="Plan ended" value={appStates.expired} icon="hourglass_top" />
          <Stat label="In suspended accounts" value={appStates.suspended} icon="block" />
        </div>
        <div className="grid gap-3.5 [grid-template-columns:repeat(auto-fit,minmax(min(300px,100%),1fr))]">
          <Breakdown title="By type" rows={appsByType(apps).map((r) => ({ label: typeNames.get(r.key) ?? r.key, count: r.count }))} />
          <Breakdown
            title="By website or platform"
            rows={appsByWebsite(apps).map((r) => ({ label: websiteNames.get(r.key) ?? r.key, count: r.count }))}
          />
          <div className="flex flex-col gap-3">
            <Stat label="Apps on the hosted API" value={hosted.apps} icon="hub" />
            <Stat label="Their app users" value={hosted.users} icon="group" />
          </div>
        </div>
      </Group>
    </>
  );
}

function Breakdown({ title, rows }: { title: string; rows: { label: string; count: number }[] }) {
  const most = Math.max(1, ...rows.map((r) => r.count));
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-5">
      <h3 className="m-0 text-[15px] font-bold">{title}</h3>
      {rows.length === 0 ? (
        <p className="m-0 text-sm text-muted">No apps yet.</p>
      ) : (
        <dl className="m-0 flex flex-col gap-2.5 text-sm">
          {rows.map((r) => (
            <div key={r.label} className="flex flex-col gap-1">
              <div className="flex items-baseline justify-between gap-3">
                <dt className="min-w-0">{r.label}</dt>
                <dd className="m-0 font-semibold tabular-nums">{r.count}</dd>
              </div>
              {/* The count against the largest one. */}
              <span aria-hidden="true" className="h-1.5 overflow-hidden rounded-full bg-sand">
                <span className="seo-grow block h-full rounded-full bg-midnight" style={{ width: `${(r.count / most) * 100}%` }} />
              </span>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}
