import type { Metadata } from "next";
import Link from "@/app/admin/link";
import { notFound, redirect } from "next/navigation";
import { manageClientAction, reinstateClientAction, suspendClientAction } from "@/app/actions/admin";
import { sendPasswordLinkAction } from "@/app/actions/admin-clients";
import { SubmitButton } from "@/components/form";
import { Icon } from "@/components/icon";
import type { IconName } from "@/components/icon-names";
import { Badge, Notice, formatDate, formatDateTime } from "@/components/ui";
import { auditActionLabel } from "@/lib/admin/audit-actions";
import { avatarTone, initials } from "@/lib/admin/command-centre";
import { can, type AdminPermission } from "@/lib/admin/permissions";
import { callRows } from "@/lib/admin/calls";
import { buildTimeline } from "@/lib/admin/timeline";
import { appLabel } from "@/lib/app/label";
import { appTypeName, kindOf } from "@/lib/app/kinds";
import { requireAdmin } from "@/lib/auth/session";
import { isLifetimeEnd } from "@/lib/billing/periods";
import { formatAmount } from "@/lib/billing/prices";
import { paymentWhat } from "@/lib/billing/receipt";
import { getStore } from "@/lib/data";
import type { App, Build, License } from "@/lib/data/types";
import { planOfLicense } from "@/lib/entitlements";
import { ACCOUNT_STATE_LABEL, appState, clientAccountState } from "@/lib/license/status";
import { isPrimeLicense } from "@/lib/owner/sales";
import { planName, plansWith } from "@/lib/plans";
import { getPlans } from "@/lib/settings/platform";
import { describeAccess } from "@/lib/team/service";
import { APP_ERROR_DAYS, APP_ERROR_SOURCE_LABEL } from "@/lib/watch/app-errors";
import { countryOptions } from "@/lib/account/country";
import { ClientDetailsForm } from "../../forms";
import { CallList, ManagerPicker } from "../../calls/parts";
import { PAYMENT_STATUS, PAYMENT_TONE, SUBSCRIPTION_TONE, subscriptionState } from "../../payments/labels";
import { AVATAR_TILE } from "../../search-palette";
import { ClientAddons } from "./addons";
import { ClientAppsCard, PlanCard } from "./app-sections";
import { PrimeGiftCard } from "./prime-gift";
import { Card, DONE, Facts, RERUN_FAILED, orElse, panel, settled, stateTone } from "./shared";
import { AppBrowser, Tabs, type AppTile } from "./tabs";
import { TeamNote } from "./team-note";

export const metadata: Metadata = { title: "Client" };
export const dynamic = "force-dynamic";

const TAB_IDS = ["overview", "apps", "payments", "activity", "errors", "team"] as const;

/** The tab a `done` or error of an action goes back to. */
function tabOf(query: Record<string, string | string[] | undefined>): string | null {
  const done = typeof query.done === "string" ? query.done : "";
  if (["manager", "call"].includes(done) || query.manager_error || query.call_error) return "team";
  if (["moved", "plan-moved", "copied", "copied-media", "storage-added", "storage-removed", "storage-refused", "rerun", "hosted", "unhosted", "wordpress-ready"].includes(done) || query.rerun) return "apps";
  if (query.addon) return "payments";
  return null;
}

const regionNames = new Intl.DisplayNames(["en"], { type: "region" });
function countryName(code: string | null | undefined): string {
  if (!code) return "Not set";
  try {
    return regionNames.of(code.toUpperCase()) ?? code;
  } catch {
    return code;
  }
}

/** Amounts by currency, never added together. */
function money(cents: Record<string, number>): string {
  const keys = Object.keys(cents).filter((c) => cents[c]! > 0);
  return keys.length ? keys.map((c) => formatAmount(cents[c]!, c)).join(" · ") : formatAmount(0, "USD");
}

/** A light tint of the app's colour for its tile (the icon stays dark on it). */
function tint(colour: string | null | undefined, share = 30): string {
  const c = colour && /^#[0-9a-f]{3,8}$/i.test(colour) ? colour : "#c9c6dc";
  return `color-mix(in srgb, ${c} ${share}%, #ffffff)`;
}

/** What an app's tile says: needs us, building, live, or not running. */
function appStatus(app: App, license: License | null, build: Build | null, clientStatus: Parameters<typeof appState>[0], now: Date): Pick<AppTile, "status" | "tone"> {
  const state = appState(clientStatus, license, now);
  if (state === "suspended") return { status: "Suspended", tone: "muted" };
  if (build?.status === "failed") return { status: "Needs you", tone: "bad" };
  if (state === "expired") return { status: "Expired", tone: "bad" };
  if (build?.status === "building" || build?.status === "queued") return { status: "Building", tone: "info" };
  if (state === "pending") return { status: app.movedAt ? "Moved" : "No plan yet", tone: "muted" };
  return { status: "Live", tone: "ok" };
}

/** Everything about one client (roadmap 11.2): a column about them and tabs, the apps as cards with one app's panel. */
export default async function ClientPage({ params, searchParams }: PageProps<"/admin/clients/[id]">) {
  const { adminRole } = await requireAdmin();
  const may = (permission: AdminPermission) => can(adminRole, permission);
  const { id } = await params;
  const query = await searchParams;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  // The app users of one app (`?app=&users=&page=`) are on that app's own page now.
  if (typeof query.app === "string" && /^[0-9a-f-]{36}$/i.test(query.app)) {
    const next = new URLSearchParams({ tab: "users" });
    if (typeof query.users === "string") next.set("users", query.users.slice(0, 100));
    if (typeof query.page === "string") next.set("page", query.page.slice(0, 6));
    redirect(`/admin/clients/${id}/apps/${query.app}?${next}`);
  }
  const store = await getStore();
  const client = await store.getClientById(id);
  const user = client ? await store.getUserById(client.userId) : null;
  if (!client || !user) notFound();
  const now = new Date();
  // The account and its apps make the page; without them it can't be shown.
  const [apps, licenses] = await Promise.all([store.listAppsByClient(client.id), store.listLicensesByClient(client.id)]);
  // The team's plan settings, else the built-in ones: a setting that can't be read doesn't hide the client.
  const plans = await orElse("plans", client.id, () => getPlans(store), () => plansWith(null));
  const account = clientAccountState(client, licenses, now);
  // 92 The agency it's under, or the agency it is (either can't be read: shown without).
  const [underAgency, ownAgency] = await Promise.all([
    client.agencyId ? store.getAgency(client.agencyId).catch(() => null) : null,
    store.getAgencyByClient(client.id).catch(() => null),
  ]);
  const licenseOf = (appId: string | null) => licenses.find((l) => l.appId === appId) ?? null;
  const unassigned = licenseOf(null);
  const done = typeof query.done === "string" ? DONE[query.done] : undefined;
  const rerunFailed = typeof query.rerun === "string" ? RERUN_FAILED[query.rerun] : undefined;
  const appNames = new Map(apps.map((a) => [a.id, appLabel(a)]));
  const appHref = (appId: string, tab?: string) => `/admin/clients/${client.id}/apps/${appId}${tab ? `?tab=${tab}` : ""}`;

  // What the panels below read, asked for at once; each panel waits for its own, so one that fails says so and the others show.
  const buildsOf = new Map(apps.map((a) => [a.id, settled(store.listBuildsByApp(a.id, 20, "all"))]));
  const loads = {
    payments: settled(store.listPlanPayments({ clientId: client.id, limit: 500 })),
    // 291.6 What renews on its own through Stripe or PayPal.
    subscriptions: settled(store.listYallappSubscriptions({ clientId: client.id, limit: 50 })),
    audit: settled(store.listAuditEntries({ clientId: client.id, offset: 0, limit: 20 })),
    // 60 The people who work with the client, read-only.
    team: settled(store.listTeamMembers(client.id)),
    invitations: settled(store.listOpenTeamInvitations(client.id)),
    // 78.4 What went wrong for the client's apps, and everything in one timeline.
    errors: settled(store.listAppErrors({ clientId: client.id, limit: 50 })),
    notices: settled(store.listOwnerNotices({ clientId: client.id, limit: 50 })),
    milestones: settled(store.listClientMilestones(client.id)),
    publishing: settled(Promise.all(apps.map(async (a) => ({ appId: a.id, events: await store.listPublishingEvents(a.id) })))),
    users: settled(Promise.all(apps.map(async (a) => [a.id, a.backend === "hosted" ? await store.countHostedUsers(a.id) : null] as const)).then((list) => new Map(list))),
    manager: settled(client.accountManagerId ? store.getUserById(client.accountManagerId) : Promise.resolve(null)),
  };
  const loadTimeline = async () => {
    const [builds, errors, notices, payments, milestones, publishing, audit] = await Promise.all([
      Promise.all([...buildsOf.values()]).then((lists) => lists.flat()),
      loads.errors,
      loads.notices,
      loads.payments,
      loads.milestones,
      loads.publishing,
      loads.audit,
    ]);
    return buildTimeline({ appNames, builds, errors, notices, payments, milestones, publishing, audit: audit.items });
  };
  const safe = async <T,>(what: string, load: Promise<T>, fallback: T): Promise<T> => orElse(what, client.id, () => load, () => fallback);

  // The facts the column and the strip show; each one that can't be read shows as unknown.
  const [payments, errors, users, manager, latestBuilds] = await Promise.all([
    safe("payments", loads.payments, []),
    safe("errors", loads.errors, []),
    safe("app users", loads.users, new Map<string, number | null>()),
    safe("account manager", loads.manager, null),
    Promise.all(apps.map(async (a) => [a.id, ((await buildsOf.get(a.id)!.catch(() => [])) as Build[])[0] ?? null] as const)).then((l) => new Map(l)),
  ]);
  const paid = payments.filter((p) => p.status === "paid");
  const paidTotal: Record<string, number> = {};
  for (const p of paid) paidTotal[p.currency] = (paidTotal[p.currency] ?? 0) + p.amountCents;
  const firstPaid = paid.reduce<Date | null>((first, p) => {
    const at = p.paidAt ?? p.createdAt;
    return !first || at < first ? at : first;
  }, null);
  const liveApps = apps.filter((a) => !a.movedAt);
  const upcoming = licenses
    .filter((l) => l.expiresAt.getTime() > now.getTime() && !isLifetimeEnd(l.expiresAt))
    .sort((a, b) => a.expiresAt.getTime() - b.expiresAt.getTime())[0];
  const lastPaidFor = (appId: string | null) => paid.filter((p) => p.appId === appId && (!p.purpose || p.purpose === "plan")).sort((a, b) => (b.paidAt ?? b.createdAt).getTime() - (a.paidAt ?? a.createdAt).getTime())[0];
  const usersTotal = [...users.values()].reduce<number>((n, v) => n + (v ?? 0), 0);
  const hostedLive = [...users.values()].filter((v) => v !== null).length;
  const needs: string[] = [];
  for (const a of liveApps) {
    const build = latestBuilds.get(a.id);
    if (build?.status === "failed") needs.push(`${appLabel(a)} build failed`);
    const state = appState(client, licenseOf(a.id), now);
    if (state === "pending" && client.status !== "suspended") needs.push(`${appLabel(a)} waits for a plan`);
    if (state === "expired") needs.push(`${appLabel(a)} plan ended`);
    if (a.backend === "setup_requested") needs.push(`${appLabel(a)} waits for its WordPress site`);
  }
  if (errors.length) needs.push(`${errors.length} ${errors.length === 1 ? "error" : "errors"} in ${APP_ERROR_DAYS} days`);

  const since =
    account === "active"
      ? `paying since ${firstPaid ? firstPaid.toLocaleDateString("en-GB", { month: "short", year: "numeric", timeZone: "UTC" }) : formatDate(client.activatedAt ?? client.createdAt)}`
      : account === "pending"
        ? `waiting since ${formatDate(client.createdAt)}`
        : account === "expired"
          ? `since ${formatDate(licenses.reduce<Date | null>((d, l) => (!d || l.expiresAt > d ? l.expiresAt : d), null))}`
          : "paused by the team";
  const stateText = account === "active" ? "text-success" : account === "pending" ? "text-info" : account === "expired" ? "text-danger" : "text-muted";
  const stateDot = account === "active" ? "bg-success" : account === "pending" ? "bg-info" : account === "expired" ? "bg-danger" : "bg-faint";
  const whatsappDigits = client.whatsapp.replace(/\D/g, "");

  const tiles: AppTile[] = apps.map((a) => {
    const kind = kindOf(a);
    return {
      id: a.id,
      name: appLabel(a),
      type: appTypeName(a),
      icon: kind.icon,
      colour: tint(a.primaryColor),
      studio: a.section === "studio",
      ...appStatus(a, licenseOf(a.id), latestBuilds.get(a.id) ?? null, client, now),
    };
  });
  const countOf = (status: string) => tiles.filter((t) => t.status === status).length;
  const summary = [
    `${apps.length}`,
    countOf("Live") ? `${countOf("Live")} live` : null,
    countOf("Building") ? `${countOf("Building")} building` : null,
    countOf("Needs you") ? `${countOf("Needs you")} needs you` : null,
    countOf("No plan yet") ? `${countOf("No plan yet")} without a plan` : null,
    countOf("Expired") ? `${countOf("Expired")} expired` : null,
  ]
    .filter(Boolean)
    .join(" · ");
  const initialApp = typeof query.open === "string" && apps.some((a) => a.id === query.open) ? query.open : (tiles.find((t) => t.tone === "bad")?.id ?? tiles[0]?.id ?? null);

  const tabParam = typeof query.tab === "string" && (TAB_IDS as readonly string[]).includes(query.tab) ? query.tab : null;
  const initialTab = tabParam ?? tabOf(query) ?? (apps.length ? "apps" : "overview");

  const glance: { label: string; value: string; note: string; tone?: "ok" | "bad" }[] = [
    { label: "Paid in total", value: money(paidTotal), note: paid.length ? `${paid.length} ${paid.length === 1 ? "payment" : "payments"}` : "No payments yet", tone: paid.length ? "ok" : undefined },
    {
      label: "Next renewal",
      value: upcoming ? formatDate(upcoming.expiresAt) : "None",
      note: upcoming
        ? `${upcoming.appId ? (appNames.get(upcoming.appId) ?? "An app") : "The account"}${lastPaidFor(upcoming.appId) ? ` · ${formatAmount(lastPaidFor(upcoming.appId)!.amountCents, lastPaidFor(upcoming.appId)!.currency)} last time` : ""}`
        : licenses.some((l) => isLifetimeEnd(l.expiresAt))
          ? "Plans for life"
          : "No plan running",
    },
    { label: "App users", value: hostedLive ? usersTotal.toLocaleString("en-US") : "—", note: hostedLive ? `across ${hostedLive} hosted ${hostedLive === 1 ? "app" : "apps"}` : "Kept on their websites" },
    { label: "Needs you", value: String(needs.length), note: needs[0] ?? "Nothing waiting", tone: needs.length ? "bad" : "ok" },
  ];

  const contact: { icon: IconName; label: string; value: React.ReactNode }[] = [
    { icon: "mail", label: "Email", value: <a href={`mailto:${user.email}`}>{user.email}</a> },
    { icon: "call", label: "WhatsApp", value: <a href={`https://wa.me/${whatsappDigits}`}>{client.whatsapp}</a> },
    { icon: "language", label: "Website", value: client.siteUrl },
    { icon: "location_on", label: "Country", value: countryName(client.country) },
    { icon: "person", label: "Account manager", value: manager ? manager.name : "None chosen" },
  ];

  // ---- The tabs' panels ----

  const overview = (
    <>
      <section aria-label="At a glance" className="grid overflow-hidden rounded-[22px] border border-line bg-white [grid-template-columns:repeat(auto-fit,minmax(min(200px,100%),1fr))]">
        {glance.map((f, i) => (
          <div key={f.label} className={`px-6 py-5 ${i ? "border-t border-line sm:border-t-0 sm:border-s" : ""}`}>
            <div className="text-[11px] font-semibold tracking-[0.08em] text-muted uppercase">{f.label}</div>
            <div className="mt-2 text-[26px] font-extrabold tracking-[-0.02em] tabular-nums">{f.value}</div>
            <div className={`mt-1 text-[12.5px] ${f.tone === "bad" ? "font-semibold text-danger" : f.tone === "ok" ? "text-success" : "text-muted"}`}>{f.note}</div>
          </div>
        ))}
      </section>

      {/* Before the account's first app, or with no app at all: the plan and license of the account. */}
      {unassigned || apps.length === 0
        ? await panel(client.id, { id: "h-plan-account", title: "Plan and license" }, () =>
            PlanCard({ client, app: null, license: unassigned, cardKey: "account", now, plans, may: { license: may("clients.license"), email: may("clients.email") }, from: "client" }),
          )
        : null}

      <div className="grid items-start gap-5 [grid-template-columns:repeat(auto-fit,minmax(min(420px,100%),1fr))]">
        {await panel(client.id, { id: "h-profile", title: "Profile and contact" }, () => (
          <Card id="h-profile" title="Profile and contact">
            <Facts
              rows={[
                ["Email", <a key="e" href={`mailto:${user.email}`}>{user.email}</a>],
                ["WhatsApp", <a key="w" href={`https://wa.me/${whatsappDigits}`}>{client.whatsapp}</a>],
                ["Website", client.siteUrl],
                ["Country", countryName(client.country)],
                ["Signed up", formatDate(client.createdAt)],
                ["Last sign-in", formatDateTime(user.lastSignInAt)],
                ["Password", user.passwordHash ? "Set" : "Not set yet"],
              ]}
            />
            {may("clients.edit") ? (
              <details className="border-t border-line-soft pt-3.5">
                <summary className="cursor-pointer text-sm font-semibold">Edit details</summary>
                <div className="pt-3">
                  <ClientDetailsForm clientId={client.id} name={user.name} whatsapp={client.whatsapp} siteUrl={client.siteUrl} country={client.country ?? null} countries={countryOptions("en")} />
                </div>
              </details>
            ) : null}
            {may("clients.email") ? (
              <div className="flex flex-wrap gap-2 border-t border-line-soft pt-3.5">
                <form action={sendPasswordLinkAction}>
                  <input type="hidden" name="clientId" value={client.id} />
                  <SubmitButton variant="secondary" className="h-9 px-3 text-sm">
                    Email a password link
                  </SubmitButton>
                </form>
              </div>
            ) : null}
          </Card>
        ))}

        {await panel(client.id, { id: "h-account", title: "Account" }, () => (
          <Card id="h-account" title="Account">
            <Facts
              rows={[
                ["State", ACCOUNT_STATE_LABEL[account]],
                [
                  "Apps",
                  apps.length ? (
                    <ul key="a" className="m-0 flex list-none flex-col gap-1 p-0">
                      {apps.map((a) => {
                        const license = licenseOf(a.id);
                        const state = appState(client, license, now);
                        return (
                          <li key={a.id} className="flex flex-wrap items-center gap-2">
                            <Link href={appHref(a.id)} className="font-semibold">
                              {appLabel(a)}
                            </Link>
                            <Badge tone={stateTone(state)}>{ACCOUNT_STATE_LABEL[state]}</Badge>
                            <span className="text-muted">{license ? `${planName(license.plan, plans)} ${isLifetimeEnd(license.expiresAt) ? "for life" : `until ${formatDate(license.expiresAt)}`}` : "No plan yet"}</span>
                          </li>
                        );
                      })}
                    </ul>
                  ) : (
                    "None yet: the client hasn't chosen an app type."
                  ),
                ],
              ]}
            />
            {client.paymentNote ? (
              <div className="flex flex-col gap-1 border-t border-line-soft pt-3.5">
                <span className="text-sm font-semibold">Payment notes</span>
                <p className="m-0 text-[13px] leading-relaxed whitespace-pre-wrap text-ink-4">{client.paymentNote}</p>
              </div>
            ) : null}
            {account !== "pending" && may("clients.suspend") ? (
              <div className="flex flex-col gap-1.5 border-t border-line-soft pt-3.5">
                <form action={client.status === "suspended" ? reinstateClientAction : suspendClientAction}>
                  <input type="hidden" name="clientId" value={client.id} />
                  <input type="hidden" name="from" value="client" />
                  <SubmitButton variant={client.status === "suspended" ? "secondary" : "danger"} className="h-9 px-3 text-sm">
                    {client.status === "suspended" ? "Reinstate" : "Suspend"}
                  </SubmitButton>
                </form>
                <span className="text-xs text-muted">Suspending pauses every app of the account and its plugin connections.</span>
              </div>
            ) : null}
          </Card>
        ))}

        {/* 132 Prime as a gift, whatever the plan. */}
        {await panel(client.id, { id: "h-prime-gift", title: "Prime as a gift" }, async () => (
          <PrimeGiftCard
            clientId={client.id}
            apps={apps.filter((a) => !a.deletedAt)}
            gifts={await store.listPrimeGifts(client.id)}
            primeByPlan={new Set(apps.filter((a) => isPrimeLicense(licenseOf(a.id), now)).map((a) => a.id))}
            edit={may("prime.gift")}
            error={typeof query.gift_error === "string" ? query.gift_error : null}
            done={typeof query.done === "string" ? query.done : null}
            now={now}
          />
        ))}

        {await panel(client.id, { id: "h-setup-request", title: "Set-up requests" }, () => (
          <Card id="h-setup-request" title="Set-up requests">
            {apps.some((a) => a.setupRequestedAt) ? (
              <div className="flex flex-col gap-3">
                {apps
                  .filter((a) => a.setupRequestedAt)
                  .map((a) => (
                    <Facts
                      key={a.id}
                      rows={[
                        ...(apps.length > 1 ? ([["App", appLabel(a)]] as [string, React.ReactNode][]) : []),
                        ["Asked", formatDate(a.setupRequestedAt)],
                        ["Waiting", a.backend === "setup_requested" ? "Yes: the client waits for their WordPress site" : "No: they chose a website since"],
                        ["Note", a.setupNote || "None"],
                      ]}
                    />
                  ))}
              </div>
            ) : (
              <p className="m-0 text-sm text-muted">No WordPress set-up requests.</p>
            )}
          </Card>
        ))}
      </div>
    </>
  );

  const appPanels: Record<string, React.ReactNode> = {};
  for (const a of apps) {
    const license = licenseOf(a.id);
    const build = latestBuilds.get(a.id) ?? null;
    const count = users.get(a.id);
    const stats: [string, string, string][] = [
      ["Plan", license ? planName(license.plan, plans) : "No plan yet", license ? (isLifetimeEnd(license.expiresAt) ? "for life" : `${license.expiresAt.getTime() > now.getTime() ? "renews" : "ended"} ${formatDate(license.expiresAt)}`) : "—"],
      ["Users", count === null || count === undefined ? "—" : count.toLocaleString("en-US"), count === null || count === undefined ? "on their website" : "app users"],
      ["Latest build", build ? build.versionName : "None", build ? `${build.status === "ready" ? "ready" : build.status === "failed" ? "failed" : build.status} ${formatDate(build.finishedAt ?? build.createdAt)}` : "—"],
      ["Content from", a.backend === "hosted" ? "Yallapp" : a.backend === "custom_api" ? "Their API" : a.backend === "setup_requested" ? "Waiting" : "WordPress", a.siteUrl ? a.siteUrl.replace(/^https?:\/\//, "") : "—"],
    ];
    const more: { icon: IconName; label: string; tab: string; note?: string }[] = [
      { icon: "deployed_code", label: "Builds", tab: "builds", note: build ? `#${build.number}` : undefined },
      { icon: "tune", label: "App switches", tab: "switches" },
      { icon: "group", label: "App users", tab: "users", note: count ? count.toLocaleString("en-US") : undefined },
      { icon: "notifications", label: "Notifications", tab: "users" },
      { icon: "monitoring", label: "Analytics", tab: "analytics", note: "30 days" },
      { icon: "hard_drive", label: "Media storage", tab: "storage" },
      ...(a.connector?.kind === "travel" ? [{ icon: "flight" as IconName, label: "Travel", tab: "travel" }] : []),
      { icon: "key", label: "License & website", tab: "overview" },
    ];
    const state = appState(client, license, now);
    const planCard = await panel(client.id, { id: `h-plan-${a.id}`, title: "Plan and license", level: 3 }, () =>
      PlanCard({ client, app: a, license, cardKey: a.id, now, plans, may: { license: may("clients.license"), email: may("clients.email") }, from: "client" }),
    );
    appPanels[a.id] = (
      <section aria-labelledby={`h-panel-${a.id}`} className="grid overflow-hidden rounded-3xl border border-line bg-white md:grid-cols-[220px_minmax(0,1fr)]">
        <div className="flex items-center justify-center py-6" style={{ background: tint(a.primaryColor, 35) }}>
          <div aria-hidden="true" className="box-border h-[264px] w-[132px] rounded-[26px] bg-[#12131f] p-[7px]">
            <div className="box-border flex h-full w-full flex-col gap-2 rounded-[20px] bg-[#fbfaf7] px-2.5 py-4">
              <span className="h-[9px] w-[55%] rounded-[5px] bg-[#12131f]" />
              <span className="h-[70px] rounded-[10px]" style={{ background: tint(a.primaryColor, 80) }} />
              <span className="h-[7px] w-[85%] rounded bg-[#d9d5cc]" />
              <span className="h-[7px] w-[60%] rounded bg-[#d9d5cc]" />
              <span className="mt-auto h-[22px] rounded-lg bg-[#12131f]" />
            </div>
          </div>
        </div>
        <div className="flex min-w-0 flex-col gap-5 px-5 py-6 sm:px-7">
          <div className="flex flex-wrap items-start gap-3">
            <div className="min-w-0 flex-1">
              <div className="text-[11px] font-semibold tracking-[0.08em] text-muted uppercase">
                {appTypeName(a)}
                {a.section === "studio" ? " · Yallapp Studio" : ""}
              </div>
              <h3 id={`h-panel-${a.id}`} className="m-0 mt-1 text-[24px] font-extrabold tracking-[-0.02em]">
                <Link href={appHref(a.id)} className="text-midnight no-underline hover:underline">
                  {appLabel(a)}
                </Link>
              </h3>
              <div className="mt-1.5">
                <Badge tone={stateTone(state)}>{ACCOUNT_STATE_LABEL[state]}</Badge>
              </div>
            </div>
            <Link href={appHref(a.id)} className="inline-flex h-[42px] items-center gap-2 rounded-xl bg-midnight px-4 text-[13.5px] font-semibold text-ivory no-underline hover:text-ivory">
              <Icon name="tune" size={19} />
              Manage app<span className="sr-only">: {appLabel(a)}</span>
            </Link>
            {may("clients.edit") && !a.movedAt ? (
              <form action={manageClientAction}>
                <input type="hidden" name="clientId" value={client.id} />
                <input type="hidden" name="appId" value={a.id} />
                <button type="submit" className="inline-flex h-[42px] cursor-pointer items-center gap-2 rounded-xl border border-line bg-transparent px-3.5 text-[13.5px] font-semibold text-midnight hover:border-midnight">
                  <Icon name={a.section === "studio" ? "draw" : "edit"} size={19} />
                  {a.section === "studio" ? "Studio" : "Editor"}
                  <span className="sr-only">: open {appLabel(a)} as the client</span>
                </button>
              </form>
            ) : null}
            <Link href={appHref(a.id, "builds")} className="inline-flex h-[42px] items-center gap-2 rounded-xl border border-line px-3.5 text-[13.5px] font-semibold text-midnight no-underline hover:border-midnight hover:text-midnight">
              <Icon name="deployed_code" size={19} />
              Build<span className="sr-only">s of {appLabel(a)}</span>
            </Link>
          </div>
          <dl className="m-0 grid grid-cols-2 border-y border-line sm:grid-cols-4">
            {stats.map(([label, value, note]) => (
              <div key={label} className="flex flex-col-reverse py-3.5 pe-4">
                <dd className="m-0 mt-0.5 text-[12px] text-muted">{note}</dd>
                <dd className="m-0 mt-1 text-[16px] font-bold tabular-nums">{value}</dd>
                <dt className="text-[11px] font-semibold tracking-[0.08em] text-muted uppercase">{label}</dt>
              </div>
            ))}
          </dl>
          <ul className="m-0 grid list-none gap-2 p-0 [grid-template-columns:repeat(auto-fill,minmax(min(190px,100%),1fr))]">
            {more.map((m) => (
              <li key={m.label}>
                <Link href={appHref(a.id, m.tab)} className="flex items-center gap-2.5 rounded-[14px] bg-line-soft px-3.5 py-3 text-[13.5px] font-medium text-midnight no-underline hover:text-midnight hover:underline">
                  <Icon name={m.icon} size={20} className="text-muted" />
                  {m.label}
                  <span className="sr-only"> of {appLabel(a)}</span>
                  {m.note ? <span className="ms-auto text-[12px] text-muted tabular-nums">{m.note}</span> : null}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        {/* Activate, renew or change the app's plan without leaving the client. */}
        <div className="border-t border-line bg-sand/60 p-3 sm:p-4 md:col-span-2">{planCard}</div>
      </section>
    );
  }

  const appsTab = (
    <>
      <section aria-labelledby="h-apps" className="flex flex-col gap-3.5">
        <div className="flex flex-wrap items-baseline gap-3">
          <h2 id="h-apps" className="m-0 text-[22px] font-extrabold tracking-[-0.02em]">
            Apps
          </h2>
          <span className="text-[13.5px] text-muted tabular-nums">{apps.length ? summary : "No app yet"}</span>
          {may("clients.edit") ? (
            <a href="#h-client-apps" className="ms-auto inline-flex h-9 items-center gap-1.5 rounded-[11px] border border-line bg-white px-3.5 text-[13px] font-semibold text-midnight no-underline hover:border-midnight hover:text-midnight">
              <Icon name="add" size={18} />
              New app
            </a>
          ) : null}
        </div>
        {apps.length ? <AppBrowser apps={tiles} panels={appPanels} initial={initialApp} /> : <p className="m-0 text-sm text-muted">The client hasn&apos;t chosen an app type yet.</p>}
      </section>
      {/* 132.111–132.115 Make an app for the client, and move, copy or move the plan of one. */}
      {await panel(client.id, { id: "h-client-apps", title: "Apps: create, move, copy" }, () => ClientAppsCard({ client, apps, licenses, may: { edit: may("clients.edit"), transfer: may("apps.transfer"), copy: may("apps.copy") } }))}
    </>
  );

  const paymentsTab = (
    <div className="grid items-start gap-5 [grid-template-columns:repeat(auto-fit,minmax(min(420px,100%),1fr))]">
      {await panel(client.id, { id: "h-payments", title: "Payments" }, async () => {
        const list = await loads.payments;
        return (
          <Card id="h-payments" title="Payments" aside={<Link href={`/admin/invoices`} className="text-sm font-semibold">Invoices</Link>}>
            {list.length === 0 ? (
              <p className="m-0 text-sm text-muted">No payments.</p>
            ) : (
              <ul className="m-0 flex list-none flex-col gap-1.5 p-0 text-[13px]">
                {list.map((p) => (
                  <li key={p.id} className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <Badge tone={PAYMENT_TONE[p.status]}>{PAYMENT_STATUS[p.status]}</Badge>
                    <span>
                      {formatAmount(p.amountCents, p.currency)} · {paymentWhat(p, planName(p.plan, plans))} · {formatDateTime(p.paidAt ?? p.createdAt)}
                      {apps.length > 1 ? ` · ${p.appId ? (appNames.get(p.appId) ?? "Deleted app") : "Before the first app"}` : ""}
                      {/* 95.2 Recorded by the team. */}
                      {p.method === "bank_transfer" ? ` · Bank transfer${p.bankReference ? ` (${p.bankReference})` : ""}` : ""}
                      {/* 291.4 Charged on its own by the subscription the first payment started. */}
                      {p.renewalOf ? " · Renewed on its own" : ""}
                    </span>
                    {/* 71 The receipt the client got, as a PDF. */}
                    {p.status === "paid" ? (
                      <a href={`/admin/payments/${p.id}/pdf`} download className="inline-flex items-center gap-1 font-semibold">
                        <Icon name="download" size={16} />
                        Receipt PDF
                      </a>
                    ) : null}
                  </li>
                ))}
              </ul>
            )}
          </Card>
        );
      })}
      {/* 291.6 The subscriptions renewing plans and add-ons on their own: state, next charge, the last failure. */}
      {await panel(client.id, { id: "h-subscriptions", title: "Renewals" }, async () => {
        const list = await loads.subscriptions;
        return (
          <Card id="h-subscriptions" title="Renewals">
            {list.length === 0 ? (
              <p className="m-0 text-sm text-muted">Nothing renews on its own. Plans and add-ons paid by card through Stripe or PayPal for a month or a year renew until the client stops them.</p>
            ) : (
              <ul className="m-0 flex list-none flex-col gap-1.5 p-0 text-[13px]">
                {list.map((s) => (
                  <li key={s.id} className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <Badge tone={SUBSCRIPTION_TONE[subscriptionState(s)]}>{subscriptionState(s)}</Badge>
                    <span>
                      {s.purpose === "addon" ? "Add-on" : planName(s.plan, plans)} · {formatAmount(s.amountCents, s.currency)} every {s.months === 1 ? "month" : s.months === 12 ? "year" : `${s.months} months`} ·{" "}
                      {s.provider === "stripe" ? "Stripe" : "PayPal"} <code className="text-xs">{s.providerRef}</code>
                      {s.currentPeriodEnd ? ` · ${s.status === "canceled" || s.cancelAtPeriodEnd ? "Ends" : "Renews"} ${formatDateTime(s.currentPeriodEnd)}` : ""}
                      {apps.length > 1 ? ` · ${(s.appId ? appNames.get(s.appId) : null) ?? "Deleted app"}` : ""}
                      {s.failedAt ? ` · Last renewal failed ${formatDateTime(s.failedAt)}` : ""}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        );
      })}
      {/* 133 The apps' add-ons, and giving one by hand. Called here, not rendered later: a failure stays in its own panel. */}
      {await panel(client.id, { id: "h-client-addons", title: "Add-ons" }, () => ClientAddons({ store, clientId: client.id, apps, canGrant: may("clients.license"), notice: typeof query.addon === "string" ? query.addon : null }))}
    </div>
  );

  const activityTab = (
    <>
      {await panel(client.id, { id: "h-timeline", title: "Timeline" }, async () => {
        const timeline = await loadTimeline();
        return (
          <Card id="h-timeline" title="Timeline">
            {timeline.length === 0 ? (
              <p className="m-0 text-sm text-muted">Nothing yet.</p>
            ) : (
              <ol className="m-0 flex list-none flex-col gap-2 p-0 text-sm">
                {timeline.map((t, i) => (
                  <li key={`${t.kind}-${t.at.getTime()}-${i}`} className="flex flex-wrap gap-x-3 gap-y-0.5 border-t border-line-soft pt-2 first:border-t-0 first:pt-0">
                    <span className="text-muted tabular-nums">{formatDateTime(t.at)}</span>
                    <span className={`font-semibold ${t.tone === "bad" ? "text-danger" : t.tone === "good" ? "text-success" : ""}`}>{t.title}</span>
                    {t.app ? <span className="text-muted">{t.app}</span> : null}
                    {t.detail ? <span className="basis-full">{t.detail}</span> : null}
                  </li>
                ))}
              </ol>
            )}
          </Card>
        );
      })}
      {await panel(client.id, { id: "h-audit", title: "Changes by the team" }, async () => {
        const audit = await loads.audit;
        return (
          <Card
            id="h-audit"
            title="Changes by the team"
            aside={
              <Link href={`/admin/audit?client=${client.id}`} className="text-sm font-semibold">
                All of this client&apos;s changes
              </Link>
            }
          >
            {audit.items.length === 0 ? (
              <p className="m-0 text-sm text-muted">No changes logged yet.</p>
            ) : (
              <ul className="m-0 flex list-none flex-col gap-2 p-0 text-sm">
                {audit.items.map((e) => (
                  <li key={e.id} className="flex flex-wrap gap-x-3 gap-y-0.5 border-t border-line-soft pt-2 first:border-t-0 first:pt-0">
                    <span className="text-muted">{formatDateTime(e.at)}</span>
                    <span className="font-semibold">{auditActionLabel(e.action)}</span>
                    <span>{e.summary}</span>
                    <span className="text-muted">by {e.actorEmail}</span>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        );
      })}
    </>
  );

  const errorsTab = await panel(client.id, { id: "h-errors", title: "Errors" }, async () => {
    const list = await loads.errors;
    return (
      <Card id="h-errors" title={list.length ? `Errors (${list.length})` : "Errors"}>
        {list.length === 0 ? (
          <p className="m-0 text-sm text-muted">Nothing failed for this client&apos;s apps in the last {APP_ERROR_DAYS} days.</p>
        ) : (
          <div className="relative overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-sm">
              <caption className="sr-only">Errors of the client&apos;s apps</caption>
              <thead>
                <tr className="text-start text-muted">
                  <th scope="col" className="py-2 pe-3 text-start font-semibold">What</th>
                  <th scope="col" className="py-2 pe-3 text-start font-semibold">App</th>
                  <th scope="col" className="py-2 pe-3 text-end font-semibold">Times</th>
                  <th scope="col" className="py-2 text-start font-semibold">Last seen</th>
                </tr>
              </thead>
              <tbody>
                {list.map((e) => (
                  <tr key={e.id} className="border-t border-line-soft align-top">
                    <th scope="row" className="py-2 pe-3 text-start font-normal">
                      <span className="font-semibold">
                        {APP_ERROR_SOURCE_LABEL[e.source]}: {e.code}
                      </span>
                      <span className="block text-muted">{e.message}</span>
                    </th>
                    <td className="py-2 pe-3">{e.appId ? (appNames.has(e.appId) ? <Link href={appHref(e.appId)}>{appNames.get(e.appId)}</Link> : "A deleted app") : "The account"}</td>
                    <td className="py-2 pe-3 text-end tabular-nums">{e.count}</td>
                    <td className="py-2 tabular-nums">{formatDateTime(e.lastAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    );
  });

  const teamTab = (
    <div className="grid items-start gap-5 [grid-template-columns:repeat(auto-fit,minmax(min(420px,100%),1fr))]">
      {await panel(client.id, { id: "h-client-team", title: "The client's team" }, async () => {
        const [team, invitations] = await Promise.all([loads.team, loads.invitations]);
        return (
          <Card id="h-client-team" title="The client's team">
            {team.length === 0 && invitations.length === 0 ? (
              <p className="m-0 text-sm text-muted">Only the owner works on this account.</p>
            ) : (
              <ul className="m-0 flex list-none flex-col gap-2 p-0 text-sm" data-testid="client-team">
                {team.map(({ member, user: person }) => (
                  <li key={person.id} className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5 border-b border-line-soft pb-2 last:border-b-0">
                    <span className="font-semibold">{person.name}</span>
                    <span className="text-muted">{person.email}</span>
                    <span>{describeAccess(member, apps)}</span>
                    <span className="text-muted">
                      joined {formatDate(member.createdAt)} · {person.lastSignInAt ? `last signed in ${formatDate(person.lastSignInAt)}` : "hasn't signed in"}
                    </span>
                  </li>
                ))}
                {invitations.map((i) => (
                  <li key={i.id} className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5 border-b border-line-soft pb-2 last:border-b-0">
                    <span className="font-semibold">{i.name}</span>
                    <span className="text-muted">{i.email}</span>
                    <span>{describeAccess(i, apps)}</span>
                    <span className="text-muted">
                      invited {formatDate(i.sentAt)} · {i.expiresAt.getTime() <= now.getTime() ? "expired" : `link works until ${formatDate(i.expiresAt)}`}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        );
      })}

      {/* 125 VIP: the client's account manager, and the calls its people asked for. */}
      {await panel(client.id, { id: "h-manager", title: "Account manager" }, async () => {
        const [profiles, calls] = await Promise.all([store.listStaffProfiles(), store.listAccountManagerCalls({ clientId: client.id, limit: 50 })]);
        const managers = (await Promise.all(profiles.filter((p) => p.accountManager).map((p) => store.getUserById(p.userId)))).filter((u) => u !== null).map((u) => ({ id: u.id, name: u.name, email: u.email }));
        const vip = apps.some((a) => planOfLicense(plans, licenseOf(a.id), now)?.limits.accountManager === true);
        return (
          <Card id="h-manager" title="Account manager">
            <p className="m-0 text-sm text-muted">
              {vip
                ? "One of this client's plans comes with an account manager: they see the one chosen here in Yallapp Business, and ask for calls at their free times."
                : "None of this client's plans comes with an account manager. One chosen here shows once a plan with one is active."}
            </p>
            {typeof query.manager_error === "string" ? (
              <p role="alert" className="m-0 text-sm font-semibold text-danger">
                {query.manager_error.slice(0, 300)}
              </p>
            ) : null}
            <ManagerPicker clientId={client.id} current={client.accountManagerId ?? null} managers={managers} edit={may("clients.edit")} />
            <div className="flex flex-col gap-2 border-t border-line-soft pt-3.5">
              <h3 className="m-0 text-[15px] font-bold">Calls asked for</h3>
              {typeof query.call_error === "string" ? (
                <p role="alert" className="m-0 text-sm font-semibold text-danger">
                  {query.call_error.slice(0, 300)}
                </p>
              ) : null}
              <CallList rows={await callRows(store, [...calls].reverse().slice(0, 20).reverse())} back={`/admin/clients/${client.id}`} edit={may("clients.edit")} showClient={false} />
            </div>
          </Card>
        );
      })}
    </div>
  );

  const iconButton = "flex h-[42px] items-center justify-center rounded-xl border border-line bg-white text-midnight no-underline hover:border-midnight hover:text-midnight";

  return (
    <div className="flex flex-wrap items-start gap-6">
      <section aria-label="Client" className="box-border flex max-w-full flex-[1_1_300px] flex-col gap-6 rounded-[22px] border border-line bg-white px-5 py-7 sm:px-6 md:max-w-[340px]">
        <Link href="/admin/clients" className="flex items-center gap-1.5 text-[13px] font-medium text-muted no-underline hover:text-midnight">
          <Icon name="arrow_back" size={18} />
          All clients
        </Link>
        <div className="flex flex-col gap-3.5">
          <span aria-hidden="true" className={`flex h-[72px] w-[72px] items-center justify-center rounded-[22px] text-[26px] font-extrabold text-[#12131f] ${AVATAR_TILE[avatarTone(client.id)]}`}>
            {initials(user.name)}
          </span>
          <div>
            <h1 className="m-0 text-[28px] leading-[1.1] font-extrabold tracking-[-0.025em] break-words">{user.name}</h1>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <Badge tone={stateTone(account)}>{ACCOUNT_STATE_LABEL[account]}</Badge>
              <span className={`inline-flex items-center gap-1.5 text-[12.5px] font-semibold ${stateText}`}>
                <span aria-hidden="true" className={`h-2 w-2 rounded-full ${stateDot}`} />
                {since}
              </span>
            </div>
            <div className="mt-1.5 text-[13px] text-muted">{apps.length === 0 ? "No app yet" : apps.length === 1 ? "1 app" : `${apps.length} apps, each with its own plan and license`}</div>
            {underAgency ? (
              <div className="mt-1 text-[13px] text-muted" data-admin-client-agency="">
                Under the agency <Link href={`/admin/agencies/${underAgency.id}`}>{underAgency.name}</Link>
              </div>
            ) : null}
            {ownAgency ? (
              <div className="mt-1 text-[13px] text-muted" data-admin-client-is-agency="">
                {ownAgency.status === "ended" ? "Was the agency" : "This account is the agency"} <Link href={`/admin/agencies/${ownAgency.id}`}>{ownAgency.name}</Link>
              </div>
            ) : null}
          </div>
        </div>
        <div className="flex flex-col gap-2">
          {may("clients.edit") ? (
            <form action={manageClientAction}>
              <input type="hidden" name="clientId" value={client.id} />
              <button type="submit" className="flex h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-[14px] border-0 bg-midnight text-[14px] font-semibold text-ivory">
                <Icon name="login" size={20} />
                Open as the client
              </button>
            </form>
          ) : null}
          <div className="grid grid-cols-3 gap-2">
            <a href={`https://wa.me/${whatsappDigits}`} target="_blank" rel="noopener noreferrer" aria-label={`WhatsApp ${user.name}`} title="WhatsApp" className={iconButton}>
              <Icon name="chat" size={20} />
            </a>
            <a href={`mailto:${user.email}`} aria-label={`Email ${user.name}`} title="Email" className={iconButton}>
              <Icon name="mail" size={20} />
            </a>
            <a href={`tel:+${whatsappDigits}`} aria-label={`Call ${user.name}`} title="Call" className={iconButton}>
              <Icon name="call" size={20} />
            </a>
          </div>
        </div>
        <dl className="m-0 flex flex-col gap-3.5 text-[13.5px]">
          {contact.map((c) => (
            <div key={c.label} className="flex items-start gap-3">
              <Icon name={c.icon} size={19} className="text-muted" />
              <div className="min-w-0">
                <dt className="text-[11px] font-semibold tracking-[0.08em] text-muted uppercase">{c.label}</dt>
                <dd className="m-0 mt-0.5 break-words">{c.value}</dd>
              </div>
            </div>
          ))}
        </dl>
        <div>
          <TeamNote clientId={client.id} note={client.teamNote ?? null} edit={may("clients.edit")} />
        </div>
      </section>

      <div className="box-border flex min-w-0 flex-[999_1_640px] flex-col gap-5">
        {done ? (
          <Notice tone="success" icon="check_circle" role="status">
            {done}
          </Notice>
        ) : null}
        {rerunFailed ? (
          <Notice tone="danger" icon="error" role="alert">
            {rerunFailed}
          </Notice>
        ) : null}
        <Tabs
          label="Client sections"
          clientId={client.id}
          initial={initialTab}
          appPages={Object.fromEntries(apps.map((a) => [a.id, appHref(a.id)]))}
          tabs={[
            { id: "overview", label: "Overview" },
            { id: "apps", label: "Apps", count: apps.length },
            { id: "payments", label: "Payments" },
            { id: "activity", label: "Activity" },
            { id: "errors", label: "Errors", count: errors.length, bad: true },
            { id: "team", label: "Team" },
          ]}
          panels={{ overview, apps: appsTab, payments: paymentsTab, activity: activityTab, errors: errorsTab, team: teamTab }}
        />
      </div>
    </div>
  );
}
