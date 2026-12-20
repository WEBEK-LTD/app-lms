import { isLifetimeEnd } from "@/lib/billing/periods";
import Link from "@/app/admin/link";
import { manageClientAction, regenerateKeyAction, releaseClientSiteAction, setHostedApiAction } from "@/app/actions/admin";
import { addStoragePackAction, deleteAppUserAction, removeStoragePackAction, rerunBuildAction, resendLicenseEmailAction, signOutAppUserAction } from "@/app/actions/admin-clients";
import { BuildBadge } from "@/components/build-status";
import { BuildCause } from "@/app/admin/builds/build-cause";
import { SubmitButton } from "@/components/form";
import { Icon } from "@/components/icon";
import { Notice, btn, formatDate, formatDateTime } from "@/components/ui";
import { shownLicenseKey } from "@/lib/admin/clients";
import { contentSource } from "@/lib/admin/labels";
import { appLabel, usesPlugin } from "@/lib/app/label";
import { SETUP_STEPS } from "@/lib/app/setup";
import { getStore } from "@/lib/data";
import type { App, Client, License } from "@/lib/data/types";
import { encryptionKey } from "@/lib/env";
import { adminFileHref, artifactLinks, FILES_NOT_CONFIGURED } from "@/lib/files";
import { NOTIFICATION_BODY_MAX, NOTIFICATION_TITLE_MAX } from "@/lib/hosted/notify";
import { signInCodesSentToday } from "@/lib/license/sign-in-codes";
import { appState } from "@/lib/license/status";
import { formatLimit, planName, planNamesOf, plansShown, type Plan, type PlanInfo } from "@/lib/plans";
import { currentPlanId, scheduledPlan } from "@/lib/billing/plan-change";
import { effectivePlans } from "@/lib/entitlements";
import { getSwitches, appTypeOn } from "@/lib/switches";
import { appTypeName, wordsOf, KINDS } from "@/lib/app/kinds";
import { BarList, KpiTiles, RetentionTiles } from "@/components/analytics-report";
import { loadReport, rangeFrom } from "@/lib/analytics/report";
import { appZone } from "@/lib/analytics/zone";
import { siteMatch } from "@/lib/app/site-match";
import { ActivateForm } from "../../forms";
import { AppSwitchesForm, ClientNotificationForm, ConnectionCheckForm, ReviewModeForm, WordpressReadyForm } from "./forms";
import { reviewCodeWho, reviewSignInKind } from "@/lib/publishing/review-account";
import {
  newestBuildFor,
  PLATFORM_LABEL,
  REVIEW_MODE_CHOICE_LABEL,
  REVIEW_MODE_CHOICES,
  REVIEW_MODE_DAYS,
  REVIEW_PLATFORMS,
  reviewModeAllowed,
  reviewModeChoice,
  reviewModeSide,
  reviewSignInNotes,
} from "@/lib/publishing/review-mode";
import { APP_SWITCHES, appSwitches, SWITCH_INFO } from "@/lib/app/switches";
import { connectorOfApp } from "@/lib/hosted/connectors/versions";
import { packOffers } from "@/lib/media/packs";
import { formatBytes } from "@/lib/media/quota";
import { appStorage } from "@/lib/media/usage";
import { platformSetting } from "@/lib/settings/platform";
import { CATALOG_CURRENCIES } from "@/lib/catalog/money";
import { travelSettingsOf } from "@/lib/travel/settings";
import { FLIGHT_SOURCES, HOTEL_SOURCES } from "@/lib/travel/sources";
import { LANGUAGE_NAMES } from "@/lib/pages/types";
import { TravelPartsForm } from "./travel-form";
import { type StartGroup, CreateAppForm } from "./app-forms";
import { moveWaiting } from "@/lib/apps/move";
import { DEMO_TYPES, STUDIO_DEMO_TYPES, demoKind } from "@/lib/demo/constants";
import { DEMO_BRANDS } from "@/lib/demo/content";
import { STUDIO_ONLY_KINDS } from "@/lib/studio/section";
import { Card, Facts, USERS_PER_PAGE, isoDate } from "./shared";

/**
 * The sections of one app of a client (Admin › Clients › a client › an
 * app): its plan and license, the app, builds, travel parts, analytics,
 * switches, media storage, app users and notifications. Each form carries
 * `from` (the page it goes back to: the app's own, or the client's).
 */

type From = "client" | "app";

/** The app's plan and license (or the license given before the account's first app, `app` null). */
export async function PlanCard({
  client,
  app,
  license,
  cardKey,
  now,
  plans,
  may,
  from,
}: {
  client: Client;
  app: App | null;
  license: License | null;
  /** The card's anchor: the app's ID, or "account" for a license without an app. */
  cardKey: string;
  now: Date;
  plans: Record<Plan, PlanInfo>;
  may: { license: boolean; email: boolean };
  from: From;
}) {
  const store = await getStore();
  const state = appState(client, license, now);
  const appField = app ? <input type="hidden" name="appId" value={app.id} /> : null;
  const entry = { key: cardKey };
          const activation = license ? await store.getActivation(license.id) : null;
          // 13.2 App users against the plan's limit (hosted apps; WordPress sites keep their own users).
          const effective = await effectivePlans(store);
          const currentPlan = license ? effective[currentPlanId(license, now)] : null;
          const scheduled = scheduledPlan(license, now);
          const appUsers = app?.backend === "hosted" ? await store.countHostedUsers(app.id) : null;
          // 18 Sign-in codes the plugin had Yallapp send today: an aggregate count, nothing about who.
          const codesToday = license && activation ? await signInCodesSentToday(store, license.id, now) : null;
          // 30 What the site runs, when its plugin reports it, and whether the app's type fits it.
          const site = activation && app ? siteMatch(app, activation) : null;
          const userLimit = currentPlan?.limits.appUsers ?? null;
          const base = license && license.expiresAt > now ? license.expiresAt : now;
          const nextYear = new Date(base);
          nextYear.setUTCFullYear(nextYear.getUTCFullYear() + 1);
          const shownPlans = (await platformSetting(store, "plans"))?.value;
          return (
            <Card id={`h-plan-${entry.key}`} title="Plan and license" level={3}>
              <Facts
                rows={[
                  [
                    "Plan",
                    license
                      ? `${currentPlan?.name ?? planName(license.plan, plans)} ${isLifetimeEnd(license.expiresAt) ? "for life" : `until ${formatDate(license.expiresAt)}`}${scheduled ? `, then ${effective[scheduled.plan].name}` : ""}`
                      : "Not activated",
                  ],
                  [
                    "App users",
                    appUsers === null ? (
                      "On their website (no limit)"
                    ) : (
                      <span key="u" data-usage="" className={userLimit !== null && appUsers >= userLimit ? "font-bold text-danger" : undefined}>
                        {formatLimit(appUsers)}
                        {userLimit === null ? " (no limit)" : ` / ${formatLimit(userLimit)}`}
                      </span>
                    ),
                  ],
                  ...(codesToday === null ? [] : [["Sign-in codes sent today", `${codesToday} by Yallapp (UTC day)`] as [string, string]]),
                  // 84.4 To make a design from its draft (Admin › Designs).
                  ...(app ? [["App ID", <span key="i" className="font-mono text-[13px] break-all" data-app-id="">{app.id}</span>] as [string, React.ReactNode]] : []),
                  ["License", license ? <span key="k" className="font-mono text-[13px] break-all">{shownLicenseKey(license, encryptionKey()) ?? "Can't be shown: make a new license key to replace it."}</span> : "None yet"],
                  [
                    "Plugin",
                    activation
                      ? `${activation.siteUrl} · plugin ${activation.pluginVersion} · checked ${formatDateTime(activation.lastCheckedAt)}`
                      : "Not activated on a website",
                  ],
                  // 83.4 The hosted API's connector and its version.
                  ...(app && connectorOfApp(app)
                    ? [["Connector", `${connectorOfApp(app)!.name} · connector ${connectorOfApp(app)!.version} · ${connectorOfApp(app)!.api}`] as [string, string]]
                    : []),
                  // 30 What the site runs beside the plugin, when the plugin reports it.
                  ...(site?.reported
                    ? [
                        [
                          "Website runs",
                          `${site.runs.join(", ") || "No course, shop or booking plugin"}${site.warning && app ? ` · doesn't fit the app type (${appTypeName(app)})` : ""}${adapterVersions(app)}`,
                        ] as [string, string],
                      ]
                    : []),
                ]}
              />
              {state !== "suspended" && may.license ? (
                <div className="border-t border-line-soft pt-3.5">
                  <ActivateForm
                    clientId={client.id}
                    appId={app?.id ?? null}
                    plan={license?.plan ?? (app?.section === "studio" ? "studio_1" : "pro")}
                    activeUntil={isoDate(nextYear)}
                    pending={!license}
                    planNames={planNamesOf(plans)}
                    from={from}
                    family={app?.section === "studio" ? "studio" : "regular"}
                    shown={plansShown(app?.section === "studio" ? "studio" : "regular", shownPlans, license?.plan)}
                  />
                </div>
              ) : null}
              {(activation && may.license) || (license && (may.license || may.email)) ? (
                <div className="flex flex-wrap gap-2 border-t border-line-soft pt-3.5">
                  {activation && may.license ? (
                    <form action={releaseClientSiteAction}>
                      <input type="hidden" name="clientId" value={client.id} />
                      {appField}
                      <input type="hidden" name="from" value={from} />
                      <SubmitButton variant="secondary" className="h-9 px-3 text-sm">
                        Release website
                      </SubmitButton>
                    </form>
                  ) : null}
                  {license && may.license ? (
                    <form action={regenerateKeyAction}>
                      <input type="hidden" name="clientId" value={client.id} />
                      {appField}
                      <input type="hidden" name="from" value={from} />
                      <SubmitButton variant="secondary" className="h-9 px-3 text-sm">
                        New license key
                      </SubmitButton>
                    </form>
                  ) : null}
                  {license && may.email ? (
                    <form action={resendLicenseEmailAction}>
                      <input type="hidden" name="clientId" value={client.id} />
                      {appField}
                      <SubmitButton variant="secondary" className="h-9 px-3 text-sm">
                        {/* 75 An app without WordPress gets its activation email without the key. */}
                        {usesPlugin(app) ? "Email the license key again" : "Email the activation again"}
                      </SubmitButton>
                    </form>
                  ) : null}
                </div>
              ) : null}
            </Card>
          );
}

/** The app: its type, name, look and where its content comes from; the connection check; the hosted API switch. */
export function AppCard({
  clientId,
  app,
  cardId,
  stepsDone,
  websiteSwitchedOff,
  activatedSite,
  several,
  may,
  from = "client",
}: {
  clientId: string;
  app: App | null;
  cardId: string;
  stepsDone: number;
  websiteSwitchedOff: boolean;
  /** Where the app's license is active (normalized, without https). */
  activatedSite: string | null;
  several: boolean;
  may: { edit: boolean };
  from?: From;
}) {  const manage = may.edit ? (
    <form action={manageClientAction}>
      <input type="hidden" name="clientId" value={clientId} />
      {app ? <input type="hidden" name="appId" value={app.id} /> : null}
      <SubmitButton className="h-10 px-4 text-sm">
        <Icon name="edit" size={18} />
        <span>
          Edit their app settings{several && app ? <span className="sr-only"> for {appLabel(app)}</span> : null}
        </span>
      </SubmitButton>
    </form>
  ) : null;
  if (!app) {
    return (
      <Card id={cardId} title="App" aside={manage} level={3}>
        <p className="m-0 text-sm text-muted">No app yet: the client hasn&apos;t chosen an app type.</p>
      </Card>
    );
  }
  const typeName = appTypeName(app);
  return (
    <Card id={cardId} title="App" aside={manage} level={3}>
      {websiteSwitchedOff ? (
        <Notice tone="warn" icon="warning">
          This app&apos;s website or platform is switched off for new apps. The app keeps working with it.
        </Notice>
      ) : null}
      <div className="grid gap-5 [grid-template-columns:repeat(auto-fit,minmax(min(300px,100%),1fr))]">
        <Facts
          rows={[
            ["Type", typeName],
            ["Name", app.appName ? `${app.appName}${app.shortName ? ` (${app.shortName})` : ""}` : "Not set"],
            ["Android package", app.androidPackage ?? "Not set"],
            ["iOS bundle ID", app.iosBundleId ?? "Not set"],
            ["Setup", `${stepsDone} of ${SETUP_STEPS.length} steps`],
            ["Added", formatDate(app.createdAt)],
          ]}
        />
        <Facts
          rows={[
            [
              "Look",
              <span key="l" className="flex flex-wrap items-center gap-2">
                <span className="inline-block h-4 w-4 rounded border border-line" style={{ background: app.primaryColor }} aria-hidden="true" />
                {app.primaryColor} · {app.template} template · {app.font}
              </span>,
            ],
            ["Content from", contentSource(app)],
            ["API address", app.backend === "custom_api" ? (app.apiBaseUrl ?? "Not set") : app.siteUrl ?? "None"],
          ]}
        />
      </div>
      <div className="flex flex-col gap-2 border-t border-line-soft pt-3.5">
        <span className="text-sm font-semibold">Connection</span>
        <ConnectionCheckForm clientId={clientId} appId={app.id} />
      </div>
      {app.backend === "setup_requested" && may.edit ? (
        <div className="flex flex-col gap-2 border-t border-line-soft pt-3.5">
          <span className="text-sm font-semibold">WordPress set-up</span>
          <WordpressReadyForm clientId={clientId} appId={app.id} siteUrl={activatedSite ? `https://${activatedSite}` : (app.siteUrl ?? "")} from={from} />
        </div>
      ) : null}
      {may.edit ? (
        <form action={setHostedApiAction} className="border-t border-line-soft pt-3.5">
          <input type="hidden" name="clientId" value={clientId} />
          <input type="hidden" name="appId" value={app.id} />
          <input type="hidden" name="hosted" value={app.backend === "hosted" ? "0" : "1"} />
          <input type="hidden" name="from" value={from} />
          <SubmitButton variant="secondary" className="h-9 px-3 text-sm">
            {app.backend === "hosted" ? "Stop the hosted API" : "Use the hosted API"}
          </SubmitButton>
        </form>
      ) : null}
    </Card>
  );
}

/** 51 The app's Media library: what it takes of its storage, and its storage packs (added here when paid another way). */
export async function StorageCard({ clientId, app, until, now, may, from = "client" }: { clientId: string; app: App; until: Date | null; now: Date; may: { edit: boolean }; from?: From }) {
  const store = await getStore();
  const [usage, setting] = await Promise.all([appStorage(store, app, await effectivePlans(store), now), platformSetting(store, "storagePacks")]);
  const offers = packOffers(setting?.value);
  return (
    <Card id={`h-storage-${app.id}`} title="Media storage" level={3}>
      <p className="m-0 text-sm" data-admin-storage="">
        {formatBytes(usage.usedBytes)} used of {usage.limitBytes === null ? "unlimited" : formatBytes(usage.limitBytes)}
        {usage.over ? " · over: uploads paused" : ""}
      </p>
      {usage.packs.length ? (
        <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
          {usage.packs.map((p) => (
            <li key={p.id} className="flex flex-wrap items-center justify-between gap-2 text-sm">
              <span>
                +{p.gb} GB until {formatDate(p.activeUntil)} {p.activeUntil.getTime() <= now.getTime() ? "(ended)" : ""} · {p.paymentId ? "paid by card" : "added by the team"}
              </span>
              {may.edit ? (
                <form action={removeStoragePackAction}>
                  <input type="hidden" name="clientId" value={clientId} />
                  <input type="hidden" name="appId" value={app.id} />
                  <input type="hidden" name="packId" value={p.id} />
                  <input type="hidden" name="from" value={from} />
                  <SubmitButton variant="secondary" className="h-8 px-3 text-sm">
                    Remove
                  </SubmitButton>
                </form>
              ) : null}
            </li>
          ))}
        </ul>
      ) : (
        <p className="m-0 text-sm text-muted">No storage packs.</p>
      )}
      {may.edit ? (
        <form action={addStoragePackAction} className="flex flex-wrap items-end gap-2">
          <input type="hidden" name="clientId" value={clientId} />
          <input type="hidden" name="from" value={from} />
          <input type="hidden" name="appId" value={app.id} />
          <label className="flex flex-col gap-1 text-sm font-semibold">
            Pack
            <select name="offer" className="input input-sm">
              {offers.map((o) => (
                <option key={o.id} value={o.id}>
                  +{o.gb} GB
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-sm font-semibold">
            Until
            <input type="date" name="until" defaultValue={until ? until.toISOString().slice(0, 10) : ""} className="input input-sm" />
          </label>
          <SubmitButton variant="secondary" className="h-10 px-3 text-sm">
            Add storage pack
          </SubmitButton>
        </form>
      ) : null}
    </Card>
  );
}

/** 44 The app's usage over the last 30 days, as its owner sees it on Analytics: totals only. */
export async function AnalyticsCard({ app, now }: { app: App; now: Date }) {
  const store = await getStore();
  // 47 In the owner's time zone, as they see it.
  const zone = await appZone(store, app);
  const report = await loadReport(store, app.id, rangeFrom({ range: "30" }, now, zone), now, zone);
  const items = wordsOf(app).items;
  return (
    <Card id={`h-analytics-${app.id}`} title="Analytics, last 30 days" level={3}>
      {report.hasData ? (
        <>
          <KpiTiles report={report} />
          <RetentionTiles report={report} />
          <div className="grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(min(260px,100%),1fr))]">
            <div className="flex flex-col gap-2">
              <h4 className="m-0 text-sm font-bold">Platforms</h4>
              <BarList items={report.platforms} label="Platforms" />
            </div>
            <div className="flex flex-col gap-2">
              <h4 className="m-0 text-sm font-bold">Top {items}</h4>
              {report.items.length === 0 ? (
                <p className="m-0 text-sm text-muted">None opened yet.</p>
              ) : (
                <ol className="m-0 flex flex-col gap-1 pl-5 text-sm">
                  {report.items.slice(0, 5).map((item) => (
                    <li key={`${item.kind}:${item.id}`}>
                      {item.title} <span className="text-muted">· {item.views} views</span>
                    </li>
                  ))}
                </ol>
              )}
            </div>
          </div>
        </>
      ) : (
        <p className="m-0 text-sm text-muted">No usage yet. The app sends it from its first build made after Analytics arrived, once people open it.</p>
      )}
    </Card>
  );
}

export async function HostedSection({ clientId, app, q, page, may, base }: { clientId: string; app: App; q: string; page: number; may: { edit: boolean }; /** The app's page, whose `users` and `page` pick the users shown. */ base: string }) {
  const store = await getStore();
  const [total, users, sent] = await Promise.all([
    store.countHostedUsers(app.id),
    store.listHostedUsers({ appId: app.id, query: q, offset: (page - 1) * USERS_PER_PAGE, limit: USERS_PER_PAGE }),
    store.listHostedBroadcasts(app.id, 10),
  ]);
  const pages = Math.max(1, Math.ceil(users.total / USERS_PER_PAGE));
  const anchor = `app-users-${app.id}`;
  const pageUrl = (n: number) => `${base}?${new URLSearchParams({ tab: "users", ...(q ? { users: q } : {}), page: String(n) })}#${anchor}`;
  return (
    <div className="grid items-start gap-4 [grid-template-columns:repeat(auto-fit,minmax(min(420px,100%),1fr))]">
      <section id={anchor} aria-labelledby={`h-${anchor}`} className="flex min-w-0 flex-col gap-3.5 rounded-2xl border border-line bg-white p-5 sm:p-6">
        <h3 id={`h-${anchor}`} className="m-0 text-[19px] font-bold">
          App users ({total})
        </h3>
        <form role="search" action={`${base}#${anchor}`} className="flex gap-2">
          <input type="hidden" name="tab" value="users" />
          <label className="flex-1">
            <span className="sr-only">Search app users</span>
            <input name="users" type="search" defaultValue={q} placeholder="Name, phone or email" className="input input-sm" />
          </label>
          <button type="submit" className={`${btn.secondary} h-11 px-3`} aria-label="Search app users">
            <Icon name="search" size={20} />
          </button>
        </form>
        {users.items.length === 0 ? (
          <p className="m-0 text-sm text-muted">{q ? `No app users match “${q}”.` : "No app users yet."}</p>
        ) : (
          <ul className="m-0 flex list-none flex-col p-0 text-sm">
            {users.items.map((u) => (
              <li key={u.id} className="flex flex-wrap items-center gap-x-3 gap-y-1.5 border-t border-line-soft py-2.5 first:border-t-0">
                <span className="flex min-w-0 flex-[1_1_200px] flex-col">
                  <span className="font-semibold">{u.name}</span>
                  <span className="text-xs text-muted">
                    {u.phone}
                    {u.email ? ` · ${u.email}` : ""} · joined {formatDate(u.createdAt)}
                  </span>
                </span>
                {may.edit ? (
                  <span className="flex gap-2">
                    <form action={signOutAppUserAction}>
                      <input type="hidden" name="clientId" value={clientId} />
                      <input type="hidden" name="appId" value={app.id} />
                      <input type="hidden" name="userId" value={u.id} />
                      <input type="hidden" name="from" value="app" />
                      <SubmitButton variant="secondary" className="h-8 px-3 text-[13px]">
                        <span>
                          Sign out<span className="sr-only"> {u.name}</span>
                        </span>
                      </SubmitButton>
                    </form>
                    <form action={deleteAppUserAction}>
                      <input type="hidden" name="clientId" value={clientId} />
                      <input type="hidden" name="appId" value={app.id} />
                      <input type="hidden" name="userId" value={u.id} />
                      <input type="hidden" name="from" value="app" />
                      <SubmitButton variant="danger" className="h-8 px-3 text-[13px]">
                        <span>
                          Delete<span className="sr-only"> {u.name}</span>
                        </span>
                      </SubmitButton>
                    </form>
                  </span>
                ) : null}
              </li>
            ))}
          </ul>
        )}
        {pages > 1 ? (
          <nav aria-label="App user pages" className="flex items-center gap-3 text-sm">
            {page > 1 ? <Link href={pageUrl(page - 1)}>Newer</Link> : null}
            <span className="text-muted">
              Page {page} of {pages}
            </span>
            {page < pages ? <Link href={pageUrl(page + 1)}>Older</Link> : null}
          </nav>
        ) : null}
      </section>

      <Card id={`h-notifications-${app.id}`} title="Notifications" level={3}>
        {sent.length === 0 ? (
          <p className="m-0 text-sm text-muted">None sent yet.</p>
        ) : (
          <ul className="m-0 flex list-none flex-col gap-2 p-0 text-sm">
            {sent.map((n) => (
              <li key={n.id} className="flex flex-col border-t border-line-soft pt-2 first:border-t-0 first:pt-0">
                <span className="font-semibold">{n.title}</span>
                <span className="text-ink-4">{n.body}</span>
                <span className="text-xs text-muted">{formatDateTime(n.createdAt)}</span>
              </li>
            ))}
          </ul>
        )}
        {may.edit ? (
          <div className="border-t border-line-soft pt-3.5">
            <ClientNotificationForm clientId={clientId} appId={app.id} titleMax={NOTIFICATION_TITLE_MAX} bodyMax={NOTIFICATION_BODY_MAX} />
          </div>
        ) : null}
      </Card>
    </div>
  );
}

/** 83.4 The versions of the plugin's adapters the site uses, as the plugin last reported them. */
export function adapterVersions(app: App | null): string {
  const adapters = app?.hostedSettings?.siteAdapters;
  if (!adapters) return "";
  const names = { lms: "courses", bookings: "bookings", store: "shop" } as const;
  const list = (Object.keys(names) as (keyof typeof names)[]).filter((k) => adapters[k]).map((k) => `${names[k]} adapter ${adapters[k]}`);
  return list.length ? ` · ${list.join(", ")}` : "";
}

/** 132.111 What a new app for the client starts from: our demos (both products), an empty app or an empty Studio project of a kind. */
export function startGroups(switches: Awaited<ReturnType<typeof getSwitches>> | null): StartGroup[] {
  const on = (engine: Parameters<typeof appTypeOn>[1]) => (switches ? appTypeOn(switches, engine, null) : true);
  return [
    { label: "App editor demos", options: DEMO_TYPES.filter((d) => on(demoKind(d).engine)).map((d) => ({ value: `demo:${d}`, label: `${DEMO_BRANDS[d].appName} (${demoKind(d).name})` })) },
    { label: "Yallapp Studio templates", options: STUDIO_DEMO_TYPES.filter((d) => on(demoKind(d).engine)).map((d) => ({ value: `demo:${d}`, label: `${DEMO_BRANDS[d].appName} (${demoKind(d).name})` })) },
    { label: "Empty app", options: KINDS.filter((k) => !STUDIO_ONLY_KINDS.has(k.id) && on(k.engine)).map((k) => ({ value: `kind:${k.id}`, label: k.name })) },
    { label: "Empty Studio project", options: KINDS.filter((k) => on(k.engine)).map((k) => ({ value: `studio:${k.id}`, label: k.name })) },
  ].filter((g) => g.options.length);
}

/** 132.111–132.115 The client's apps with what the team can do with each, and "Create an app for this client". */
export async function ClientAppsCard({ client, apps, licenses, may }: { client: Client; apps: App[]; licenses: License[]; may: { edit: boolean; transfer: boolean; copy: boolean } }) {
  const store = await getStore();
  const waiting = new Map((await Promise.all(apps.map(async (a) => [a.id, await store.getOpenAppMoveRequest(a.id)] as const))).filter(([, r]) => r && moveWaiting(r, new Date())));
  const switches = await getSwitches(store).catch(() => null);
  return (
    <Card id="h-client-apps" title="Apps: create, move, copy">
      {apps.length ? (
        <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
          {apps.map((a) => {
            const plan = licenses.some((l) => l.appId === a.id);
            const request = waiting.get(a.id);
            return (
              <li key={a.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line px-4 py-3" data-client-app={a.id}>
                <span className="flex min-w-0 flex-col">
                  <span className="font-semibold">
                    {appLabel(a)}
                    {a.movedAt ? <span className="ms-2 text-sm font-normal text-muted">Moved {formatDate(a.movedAt)}: kept to read</span> : null}
                  </span>
                  <span className="text-sm text-muted">
                    {appTypeName(a)}
                    {a.section === "studio" ? " · Yallapp Studio" : ""} · {plan ? "has a plan" : "no plan"}
                    {request ? ` · ${request.kind === "plan" ? "plan move" : "move"} waiting for the owner's approval` : ""}
                  </span>
                </span>
                {a.movedAt ? null : (
                  <span className="flex flex-wrap gap-2">
                    {may.edit ? (
                      <form action={manageClientAction}>
                        <input type="hidden" name="clientId" value={client.id} />
                        <input type="hidden" name="appId" value={a.id} />
                        <SubmitButton variant="secondary" className="h-9 px-3 text-sm">
                          Open as the client<span className="sr-only">: {appLabel(a)}</span>
                        </SubmitButton>
                      </form>
                    ) : null}
                    {may.transfer ? (
                      <Link href={`/admin/clients/${client.id}/move?app=${a.id}`} className={`${btn.secondary} h-9 px-3 text-sm`}>
                        Move to another account<span className="sr-only">: {appLabel(a)}</span>
                      </Link>
                    ) : null}
                    {may.copy ? (
                      <Link href={`/admin/clients/${client.id}/copy?app=${a.id}`} className={`${btn.secondary} h-9 px-3 text-sm`}>
                        Copy<span className="sr-only">: {appLabel(a)}</span>
                      </Link>
                    ) : null}
                    {may.transfer && plan ? (
                      <Link href={`/admin/clients/${client.id}/plan?app=${a.id}`} className={`${btn.secondary} h-9 px-3 text-sm`}>
                        Move this plan to another app<span className="sr-only">: {appLabel(a)}</span>
                      </Link>
                    ) : null}
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="m-0 text-sm text-muted">No app yet.</p>
      )}
      {may.edit ? (
        <details className="border-t border-line-soft pt-3.5" open={apps.length === 0}>
          <summary className="cursor-pointer text-sm font-semibold">Create an app for this client</summary>
          <div className="pt-3">
            <CreateAppForm clientId={client.id} groups={startGroups(switches)} />
          </div>
        </details>
      ) : null}
    </Card>
  );
}


/** The app's builds, newest first, with "Run again" on the latest one that finished. */
export async function BuildsCard({ client, app, now, may, from }: { client: Client; app: App; now: Date; may: { builds: boolean }; from: From }) {
  const store = await getStore();
  const entry = { key: app.id };
            const builds = await store.listBuildsByApp(app.id, 20, "all");
            return (
              <Card id={`h-builds-${entry.key}`} title="Builds" level={3}>
                {builds.length === 0 ? (
                  <p className="m-0 text-sm text-muted">No builds yet.</p>
                ) : (
                  <div className="relative overflow-x-auto">
                    <table className="w-full min-w-[640px] border-collapse text-sm">
                      <thead>
                        <tr className="bg-sand text-left text-muted">
                          <th scope="col" className="px-3 py-2.5 font-semibold">Build</th>
                          <th scope="col" className="px-3 py-2.5 font-semibold">Queued</th>
                          <th scope="col" className="px-3 py-2.5 font-semibold">Status</th>
                          <th scope="col" className="px-3 py-2.5 font-semibold">Files</th>
                          <th scope="col" className="px-3 py-2.5 font-semibold">
                            <span className="sr-only">Actions</span>
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {builds.map((build, i) => {
                          const links = artifactLinks(build.artifacts, now);
                          return (
                            <tr key={build.id} className="border-t border-line-soft">
                              <td className="px-3 py-2.5">
                                #{build.number} · {build.versionName} ({build.versionCode}){build.autoPublish ? " · auto-publish" : ""}
                              </td>
                              <td className="px-3 py-2.5">{formatDateTime(build.createdAt)}</td>
                              <td className="px-3 py-2.5">
                                <BuildBadge status={build.status} />
                                {build.message ? <span className="mt-1 block text-xs text-muted">{build.message}</span> : null}
                                <BuildCause build={build} />
                              </td>
                              <td className="px-3 py-2.5">
                                {links.length === 0 ? (
                                  <span className="text-muted">None</span>
                                ) : (
                                  <span className="flex flex-col gap-0.5">
                                    {links.map((link, n) =>
                                      link.href ? (
                                        <a key={`${link.kind}-${n}`} href={adminFileHref(build.id, link.kind)}>
                                          {link.label}
                                        </a>
                                      ) : (
                                        <span key={`${link.kind}-${n}`} className="text-muted" title={FILES_NOT_CONFIGURED}>
                                          {link.label}
                                        </span>
                                      ),
                                    )}
                                  </span>
                                )}
                                {build.logUrl ? (
                                  <a href={build.logUrl} className="block text-xs">
                                    Build log
                                  </a>
                                ) : null}
                              </td>
                              <td className="px-3 py-2.5">
                                {i === 0 && (build.status === "failed" || build.status === "ready") && may.builds ? (
                                  <form action={rerunBuildAction}>
                                    <input type="hidden" name="clientId" value={client.id} />
                                    <input type="hidden" name="appId" value={app.id} />
                                    <input type="hidden" name="buildId" value={build.id} />
                                    <input type="hidden" name="from" value={from} />
                                    <SubmitButton variant="secondary" className="h-8 px-3 text-[13px]" pendingText="Queuing…">
                                      Run again
                                    </SubmitButton>
                                  </form>
                                ) : null}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </Card>
            );
}

/** 126 A travel project's parts: hotels, flights or both, and where each comes from. */
export async function TravelCard({ client, app }: { client: Client; app: App }) {
  const store = await getStore();
            const travel = travelSettingsOf(await store.getTravelSettings(app.id));
            const layout = await store.getAppLayout(app.id);
            const languages = ((layout?.published ?? layout?.draft)?.languages.available ?? ["en"]).map((l) => LANGUAGE_NAMES[l] ?? l).join(" · ");
            return (
              <Card id={`h-travel-${app.id}`} title="Travel" level={3}>
                <TravelPartsForm
                  clientId={client.id}
                  appId={app.id}
                  hotels={travel.hotels}
                  flights={travel.flights}
                  hotelSource={travel.hotelSource}
                  flightSource={travel.flightSource}
                  hotelSources={HOTEL_SOURCES.map((s) => ({ ...s }))}
                  flightSources={FLIGHT_SOURCES.map((s) => ({ ...s }))}
                  currency={`Every currency (${CATALOG_CURRENCIES.length})`}
                  languages={languages}
                />
              </Card>
            );
}

/** Modules and new features for this app only. */
export function SwitchesCard({ client, app, may }: { client: Client; app: App; may: { switches: boolean } }) {
  const entry = { key: app.id };
  return (
<Card id={`h-switches-${entry.key}`} title="App switches" level={3}>
              <p className="m-0 text-sm text-muted">Modules and new features for this app only, without a new build. Everything is on unless switched off here.</p>
              {may.switches ? (
                <AppSwitchesForm
                  clientId={client.id}
                  appId={app.id}
                  switches={APP_SWITCHES.map((name) => ({ name, ...SWITCH_INFO[name], on: appSwitches(app)[name] }))}
                />
              ) : (
                <ul className="m-0 pl-5 text-sm">
                  {APP_SWITCHES.map((name) => (
                    <li key={name}>
                      {SWITCH_INFO[name].label}: {appSwitches(app)[name] ? "on" : "off"}
                    </li>
                  ))}
                </ul>
              )}
            </Card>
  );
}

/**
 * 259 Reviewer sign-in: the team's switch for "Sign in as reviewer" on the
 * app's sign-in screen, per platform, with the build each starts from and
 * when it ends; and what the reviewers read.
 */
export async function ReviewModeCard({ client, app, now, may }: { client: Client; app: App; now: Date; may: { edit: boolean } }) {
  const kind = reviewSignInKind(app);
  const allowed = reviewModeAllowed(app);
  const builds = allowed ? await (await getStore()).listBuildsByApp(app.id, 50, "app") : [];
  const mode = app.hostedSettings?.reviewMode ?? null;
  const rows: [string, React.ReactNode][] = REVIEW_PLATFORMS.map((platform) => {
    const side = mode?.[platform] ?? null;
    const on = reviewModeSide(app, platform, now);
    const value = on
      ? `On for build ${on.fromBuild} and later, until ${formatDateTime(new Date(on.until))} (turned on by ${on.by} on ${formatDateTime(new Date(on.since))})`
      : side
        ? `Off: it ended on ${formatDateTime(new Date(side.until))}`
        : "Off";
    return [PLATFORM_LABEL[platform], value];
  });
  const notes = reviewSignInNotes(app, "ios", now);
  return (
    <Card id={`h-review-mode-${app.id}`} title="Reviewer sign-in" level={3}>
      <p className="m-0 text-sm text-muted">
        While it&apos;s on for a platform, the app&apos;s sign-in screen shows “Sign in as reviewer”: one tap signs in the store review account, with no number and no code. Only builds
        numbered as the newest build Yallapp had made for the platform when you turned it on, or later, show it: older versions on the stores never do. It turns itself off after{" "}
        {REVIEW_MODE_DAYS} days, and the iPhone side as soon as App Store Connect says the version was approved (apps our team publishes; otherwise after the {REVIEW_MODE_DAYS} days).
        Turn it on once the build sent for review is made.
      </p>
      {app.demo ? (
        <p className="m-0 text-sm">Demo apps keep the public demo number: no reviewer sign-in.</p>
      ) : kind === "account" ? (
        <p className="m-0 text-sm">This app&apos;s reviewers sign in with an account of its own website or API: a button would give its password away, so it has no reviewer sign-in.</p>
      ) : !reviewCodeWho(app) ? (
        <p className="m-0 text-sm font-semibold text-danger">Store review number (or email) and code: missing. The owner sets them on App sign-in.</p>
      ) : (
        <>
          <Facts
            rows={[
              ...rows,
              ["Newest builds now", REVIEW_PLATFORMS.map((p) => `${PLATFORM_LABEL[p]} ${newestBuildFor(builds, p) || "none"}`).join(" · ")],
            ]}
          />
          {may.edit ? (
            <ReviewModeForm
              clientId={client.id}
              appId={app.id}
              current={reviewModeChoice(app, now)}
              choices={REVIEW_MODE_CHOICES.map((value) => ({ value, label: REVIEW_MODE_CHOICE_LABEL[value] }))}
            />
          ) : null}
        </>
      )}
      {allowed && notes ? (
        <details className="text-sm">
          <summary className="cursor-pointer font-semibold">What the App Store reviewers read</summary>
          <p className="mt-2 mb-0 whitespace-pre-line">{notes}</p>
        </details>
      ) : null}
    </Card>
  );
}
