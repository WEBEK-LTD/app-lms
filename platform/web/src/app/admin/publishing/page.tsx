import type { Metadata } from "next";
import Link from "@/app/admin/link";
import type { ReactNode } from "react";
import { CopyButton } from "@/components/copy-button";
import { Icon } from "@/components/icon";
import { Badge, btn, formatDate, formatDateTime } from "@/components/ui";
import { appLabel } from "@/lib/app/label";
import { appPlanActive } from "@/lib/license/status";
import { appTypeName } from "@/lib/app/kinds";
import { adminCan, requireAdmin } from "@/lib/auth/session";
import { getStore } from "@/lib/data";
import { smtpConfigured } from "@/lib/mail";
import { reviewNotesFor } from "@/lib/publishing/review-notes";
import { reviewSignIn } from "@/lib/publishing/review-account";
import { reviewSignInNotes } from "@/lib/publishing/review-mode";
import { reviewNotes } from "@/lib/delivery/review";
import { courierHubSetting, hubReviewCompany, hubReviewNotes, hubReviewWho } from "@/lib/courier-hub/review";
import { schoolReviewNotes } from "@/lib/school/review";
import { loadUniSettings } from "@/lib/university/settings";
import { hasCourierJobs } from "@/lib/delivery/courier-app";
import { deliverySettingsOf } from "@/lib/delivery/settings";
import { encryptionKey } from "@/lib/env";
import { REJECTION_GUIDELINE } from "@/lib/publishing/review";
import { REJECTION_REASONS, type CourierHubSetting, type PublishingStore, type App, type Client, type PublishingEvent, type PublishingRequest, type User } from "@/lib/data/types";
import { publishingTeamEmail } from "@/lib/publishing/service";
import { accountCounts, appAccountId, readAccounts } from "@/lib/publishing/accounts";
import { ACCOUNT_STEP_TEXT, accountSteps } from "@/lib/publishing/account-steps";
import type { Build, PublishingAccount } from "@/lib/data/types";
import { MoveAccountForm } from "../settings/publishing-accounts/forms";
import {
  checklistProgress,
  isLiveEverywhere,
  listingMissing,
  publishingEventLabel,
  PUBLISHING_STATUS_LABEL,
  PUBLISHING_STATUSES,
  requestStores,
  statusTone,
  stepDone,
  stepsFor,
  STORE_ICON,
  STORE_TITLE,
  trackOf,
} from "@/lib/publishing/steps";
import { SmtpMissingNotice } from "../smtp-notice";
import { PlayKeyForm, PlaySentForm, TeamNotesForm, TrackForm } from "./forms";
import { causeText } from "@/lib/builds/failures";
import { adminFileHref } from "@/lib/files";
import { onGooglePlay, PLAY_CHECK_TEXT, playKeyWait } from "@/lib/publishing/play-auto";
import { teamSendsPlay, versionsWaiting, type PlayWait } from "@/lib/publishing/play-uploads";
import { usesYallappFirebase } from "@/lib/firebase/mode";
import { AdminTitle } from "@/app/admin/title";
import { EmptyRow, tabClass, tabsBox } from "@/app/admin/kit";

export const metadata: Metadata = { title: "Publishing" };
export const dynamic = "force-dynamic";

/** Store names short enough for the table. */
const STORE_SHORT: Record<PublishingStore, string> = { android: "Play", ios: "App Store", galaxy: "Galaxy", huawei: "Huawei", xiaomi: "Xiaomi" };

const TABS = [
  { id: "open", label: "In progress" },
  { id: "live", label: "Live everywhere" },
  // 187 Asked while the app had no paid plan: not ours to start until it is paid.
  { id: "unpaid", label: "Waiting for a plan" },
  { id: "all", label: "All" },
] as const;

/** 14.1 We publish for you: the apps whose clients asked us to publish them, with each store's status. */
export default async function PublishingQueuePage({ searchParams }: PageProps<"/admin/publishing">) {
  await requireAdmin();
  const query = await searchParams;
  const tab = TABS.find((t) => t.id === query.show)?.id ?? "open";
  const store = await getStore();
  const [all, mayManage, teamEmail, smtp, courierHub, hubCompany, accounts, everyApp] = await Promise.all([
    store.listManagedPublishingRequests(),
    adminCan("publishing.manage"),
    publishingTeamEmail(store),
    smtpConfigured(store),
    courierHubSetting(store, { fresh: true }),
    hubReviewCompany(store),
    // 138 The publishing accounts, and how many apps each has.
    readAccounts(store, true),
    store.listApps(),
  ]);
  const appsPerAccount = accountCounts(everyApp);
  const accountOf = (app: App | null) => (app ? (accounts.find((a) => a.id === appAccountId(app)) ?? null) : null);
  // 187 Which requests' apps have a paid plan running now; the others wait for it, apart from the queue.
  const now = new Date();
  const paidApps = new Set((await Promise.all(all.map(async (r) => ((await appPlanActive(store, { id: r.appId, clientId: r.clientId }, now)) ? r.appId : null)))).filter((id): id is string => id !== null));
  const waiting = (r: PublishingRequest) => !paidApps.has(r.appId) && !isLiveEverywhere(r);
  const inProgress = (r: PublishingRequest) => !isLiveEverywhere(r) && !waiting(r);
  // 283.11 The versions that need the team's hands on Google Play, the longest waiting first.
  const appOf = new Map(everyApp.map((app) => [app.id, app]));
  const byHand: WaitingVersion[] = (
    await Promise.all(
      all.map(async (request) => {
        const app = appOf.get(request.appId);
        if (!app || !paidApps.has(app.id) || !teamSendsPlay(app, request)) return [];
        return versionsWaiting(await store.listBuildsByApp(app.id, 20, "all")).map(({ build, wait }) => ({ app, build, wait }));
      }),
    )
  )
    .flat()
    .sort((a, b) => (a.build.finishedAt ?? a.build.createdAt).getTime() - (b.build.finishedAt ?? b.build.createdAt).getTime());
  const requests = all.filter((r) => (tab === "all" ? true : tab === "live" ? isLiveEverywhere(r) : tab === "unpaid" ? waiting(r) : inProgress(r)));
  const rows = await Promise.all(
    requests.map(async (request) => {
      const [client, app, events] = await Promise.all([
        store.getClientById(request.clientId),
        store.getAppById(request.appId),
        store.listPublishingEvents(request.appId),
      ]);
      const user = client ? await store.getUserById(client.userId) : null;
      // 104.7 A delivery app's notes for the reviewers of both apps.
      const school = app?.connector?.kind === "school" ? schoolReviewNotes(app, { university: (await loadUniSettings(store, app.id)).enabled }) : null;
      // 105.4.7b A school's notes for the reviewers: one sign-in, each role.
      const deliveryNotes = app && hasCourierJobs(app) ? reviewNotes(app, deliverySettingsOf(await store.getDeliverySettings(app.id))) : school ? { customer: school, courier: null } : null;
      return { request, client, user, app, events, deliveryNotes, account: accountOf(app) };
    }),
  );
  const statuses = PUBLISHING_STATUSES.map((id) => ({ id, label: PUBLISHING_STATUS_LABEL[id] }));
  const selected = rows.find((r) => r.request.appId === query.app) ?? null;
  const href = (params: { show?: string; app?: string }) => {
    const search = new URLSearchParams();
    if (params.show && params.show !== "open") search.set("show", params.show);
    if (params.app) search.set("app", params.app);
    const text = search.toString();
    return text ? `/admin/publishing?${text}` : "/admin/publishing";
  };
  const counts = { open: all.filter(inProgress).length, live: all.filter(isLiveEverywhere).length, unpaid: all.filter(waiting).length, all: all.length };
  // Where the open requests' stores stand, at a glance.
  const tracks = all.filter(inProgress).flatMap((r) => requestStores(r).map((which) => trackOf(r, which).status));
  const glance = PUBLISHING_STATUSES.map((id) => ({ id, label: PUBLISHING_STATUS_LABEL[id], count: tracks.filter((t) => t === id).length }));

  return (
    <>
      <div className="flex flex-col gap-1.5">
        <AdminTitle>Publishing</AdminTitle>
        <span className="text-[15px] text-muted">
          Apps we publish for clients, oldest request first. Clients invite their app&apos;s publishing account (Settings › Publishing accounts; without one, {teamEmail}) to their store accounts; a new status emails them.
        </span>
      </div>
      {/* 19 Without SMTP, new requests reach nobody: the team checks this page instead. */}
      {smtp ? null : <SmtpMissingNotice what="New requests aren't emailed to the publishing team" />}

      <ul aria-label="Open requests by store status" className="m-0 grid list-none grid-cols-2 gap-2.5 p-0 sm:grid-cols-3 lg:grid-cols-6">
        {glance.map((g) => (
          <li key={g.id} className="flex flex-col gap-1 rounded-xl border border-line bg-white px-4 py-3">
            <span className="text-xs font-semibold text-muted">{g.label}</span>
            <span className={`text-[22px] font-extrabold ${g.count ? "" : "text-faint"}`}>{g.count}</span>
          </li>
        ))}
      </ul>

      {byHand.length ? <WaitingVersions versions={byHand} mayManage={mayManage} href={(app) => href({ show: "all", app })} /> : null}

      <nav aria-label="Show" className={tabsBox}>
        {TABS.map((t) => (
          <Link
            key={t.id}
            href={href({ show: t.id })}
            aria-current={tab === t.id ? "page" : undefined}
            className={tabClass(tab === t.id)}
          >
            {t.label} <span className="ml-1.5 opacity-70">{counts[t.id]}</span>
          </Link>
        ))}
      </nav>

      <section aria-label="Publishing requests" className="relative overflow-x-auto rounded-2xl border border-line bg-white">
        {rows.length === 0 ? (
          <EmptyRow>No apps here.</EmptyRow>
        ) : (
          <table className="w-full min-w-[760px] border-collapse text-sm">
            <thead>
              <tr className="bg-sand text-left text-muted">
                <th scope="col" className="px-4 py-3 font-semibold">App</th>
                <th scope="col" className="px-4 py-3 font-semibold">Stores</th>
                <th scope="col" className="px-4 py-3 font-semibold">Client&apos;s checklist</th>
                <th scope="col" className="px-4 py-3 font-semibold">Asked</th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map(({ request, user, app, account }) => {
                const progress = app ? checklistProgress(request, app) : { done: 0, total: 0, complete: false };
                const name = appLabel(app);
                const isSelected = selected?.request.appId === request.appId;
                return (
                  <tr key={request.appId} className={`border-t border-line-soft align-top ${isSelected ? "bg-peach-soft" : ""}`}>
                    <td className="px-4 py-3.5">
                      <div className="flex flex-col gap-0.5">
                        <span className="font-bold">{name}</span>
                        <span className="text-xs text-muted">
                          {user?.name ?? "Unknown client"}
                          {app ? ` · ${appTypeName(app)}` : ""}
                        </span>
                        {/* 138 */}
                        <span className="text-xs text-muted" data-app-account="">
                          Account: <bdi dir="ltr">{account?.email ?? teamEmail}</bdi>
                        </span>
                        {request.teamEmailFailedAt ? <Badge tone="danger">Email to the team failed</Badge> : null}
                        {waiting(request) ? <Badge tone="warn">No paid plan</Badge> : null}
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex flex-wrap gap-1.5">
                        {requestStores(request).map((which) => (
                          <span key={which} title={STORE_TITLE[which]}>
                            <Badge tone={statusTone(trackOf(request, which).status)}>
                              <span aria-hidden="true">{STORE_SHORT[which]}</span>
                              <span className="sr-only">{STORE_TITLE[which]}</span>: {PUBLISHING_STATUS_LABEL[trackOf(request, which).status]}
                            </Badge>
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      {request.readyAt ? (
                        <Badge tone="success">Ready</Badge>
                      ) : (
                        <div className="flex min-w-[120px] flex-col gap-1">
                          <span className="text-xs text-muted">
                            {progress.done} of {progress.total}
                          </span>
                          <span aria-hidden="true" className="block h-1.5 overflow-hidden rounded-full bg-sand">
                            <span className="block h-full rounded-full bg-midnight" style={{ width: `${progress.total ? Math.round((progress.done / progress.total) * 100) : 0}%` }} />
                          </span>
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap text-muted">{formatDate(request.requestedAt)}</td>
                    <td className="px-4 py-3.5 text-right">
                      <Link
                        href={href({ show: tab, app: isSelected ? undefined : request.appId })}
                        aria-label={`${isSelected ? "Close" : "Open"} ${name}`}
                        className={`inline-flex h-[34px] items-center rounded-lg px-3.5 text-[13px] no-underline ${
                          isSelected ? "border border-line-strong bg-white font-semibold text-midnight hover:border-midnight hover:text-midnight" : "bg-midnight font-bold text-white hover:text-white"
                        }`}
                      >
                        {isSelected ? "Close" : "Open"}
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </section>

      {selected ? (
        <RequestDetail
          row={selected}
          statuses={statuses}
          mayManage={mayManage}
          accounts={accounts.map((a) => ({ id: a.id, label: `${a.email} (${appsPerAccount.get(a.id) ?? 0} of ${a.limit}${a.active ? "" : ", no new apps"})` }))}
          teamEmail={teamEmail}
          builds={selected.app ? await store.listBuildsByApp(selected.app.id, 20, "all") : []}
        />
      ) : null}

      <YallappCourierListing setting={courierHub} company={hubCompany?.appName?.trim() || null} />
    </>
  );
}

interface WaitingVersion {
  app: App;
  build: Build;
  wait: PlayWait;
}

/** 283.11 The versions that need the team on Google Play: why, how the client wants it out, its file, and one press once it's sent. */
function WaitingVersions({ versions, mayManage, href }: { versions: WaitingVersion[]; mayManage: boolean; href: (appId: string) => string }) {
  const why = ({ app, build, wait }: WaitingVersion) =>
    wait === "draft"
      ? "On Google Play as a draft: send it to review in Play Console."
      : wait === "failed"
        ? `The upload failed. ${(build.failure?.stage === "upload_play" ? causeText(build.failure)?.text : null) ?? "Google Play didn't take it: the build's output says why."}`
        : app.googlePlayKeyEncrypted
          ? "Made before the app had its key: upload it, or start a new build."
          : "No Google Play key yet: upload it by hand.";
  const share = (build: Build) => {
    const rollout = build.release?.androidRollout;
    if (rollout === null) return "Internal testing only, as the client chose";
    return rollout !== undefined && rollout < 1 ? `To ${Math.round(rollout * 100)}% of users first, as the client chose` : null;
  };
  return (
    <section aria-labelledby="h-play-by-hand" className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-5 sm:p-6" data-play-by-hand="">
      <div className="flex flex-col gap-1">
        <h2 id="h-play-by-hand" className="m-0 text-[19px] font-bold">
          To send on Google Play <Badge tone="warn">{versions.length}</Badge>
        </h2>
        <p className="m-0 text-sm text-muted">
          New versions that didn&apos;t go by themselves. In the client&apos;s Play Console: Production › Create new release, upload the file, send it to review. Connect an app&apos;s key and its next versions go by themselves.
        </p>
      </div>
      <ul className="m-0 flex list-none flex-col p-0">
        {versions.map((v) => {
          const name = appLabel(v.app);
          const variant = v.build.variant ?? "app";
          const released = share(v.build);
          return (
            <li key={v.build.id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t border-line-soft py-3.5 text-sm" data-play-wait={v.wait}>
              <div className="flex min-w-0 flex-[1_1_320px] flex-col gap-0.5">
                <span className="font-bold">
                  <Link href={href(v.app.id)}>{name}</Link>
                  {variant === "app" ? null : ` (${variant} app)`} · {v.build.versionName} ({v.build.versionCode})
                </span>
                <span className="text-muted">{why(v)}</span>
                <span className="text-xs text-muted">
                  Ready since {formatDateTime(v.build.finishedAt ?? v.build.createdAt)}
                  {released ? ` · ${released}` : ""}
                </span>
              </div>
              <div className="flex flex-wrap items-start gap-2">
                {v.wait === "draft" ? null : (
                  <a href={adminFileHref(v.build.id, "aab")} className={`${btn.secondary} h-9 px-3.5 text-sm`}>
                    Download the file<span className="sr-only"> ({name}, {v.build.versionName})</span>
                  </a>
                )}
                {mayManage ? <PlaySentForm appId={v.app.id} buildId={v.build.id} name={name} version={v.build.versionName} /> : null}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/**
 * 104.8.3 Yallapp Courier's own listing, published from Yallapp's own store
 * accounts: the reviewers' sign-in and notes, in English, for both stores
 * (Admin › Settings › Yallapp Courier has the account).
 */
function YallappCourierListing({ setting, company }: { setting: CourierHubSetting; company: string | null }) {
  const notes = hubReviewNotes(setting, company);
  const who = hubReviewWho(setting);
  return (
    <section id="yallapp-courier" aria-labelledby="h-yallapp-courier" className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-5 sm:p-6">
      <div className="flex flex-col gap-1">
        <h2 id="h-yallapp-courier" className="m-0 text-[19px] font-bold">
          Yallapp Courier
        </h2>
        <p className="m-0 text-sm text-muted">
          Yallapp&apos;s own courier app, published from Yallapp&apos;s store accounts. For Google Play (App content › App access) and the App Store (App Review Information): the same sign-in and notes.
        </p>
      </div>
      {notes && who ? (
        <dl className="m-0 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-sm" data-courier-hub-notes="">
          <dt className="text-muted">User name</dt>
          <dd className="m-0 break-all">{who.phone ?? who.email}</dd>
          <dt className="text-muted">Fixed code</dt>
          <dd className="m-0">
            <details>
              <summary className="cursor-pointer font-semibold">Show</summary>
              <code>{setting.reviewCode}</code>
            </details>
          </dd>
          <dt className="text-muted">Notes</dt>
          <dd className="m-0 whitespace-pre-line">{notes}</dd>
        </dl>
      ) : (
        <p className="m-0 text-sm font-semibold text-danger">
          Store review account: missing. Set it in <Link href="/admin/settings/yallapp-courier">Settings › Yallapp Courier</Link>.
        </p>
      )}
    </section>
  );
}

type Row = {
  request: PublishingRequest;
  client: Client | null;
  user: User | null;
  app: App | null;
  events: PublishingEvent[];
  deliveryNotes: { customer: string; courier: string | null } | null;
  /** 138 */
  account: PublishingAccount | null;
};

/** One request: what the client did and gave, each store's status, the team's notes and the history; 138 its publishing account and that account's one-time steps. */
function RequestDetail({
  row,
  statuses,
  mayManage,
  accounts,
  teamEmail,
  builds,
}: {
  row: Row;
  statuses: { id: string; label: string }[];
  mayManage: boolean;
  accounts: { id: string; label: string }[];
  teamEmail: string;
  builds: Build[];
}) {
  const { request, client, user, app, events, deliveryNotes, account } = row;
  const oneTime = app ? accountSteps({ app, builds, request }) : [];
  const words = ACCOUNT_STEP_TEXT.en;
  const progress = app ? checklistProgress(request, app) : { done: 0, total: 0, complete: false };
  const missing = app ? listingMissing(app, request.listing) : [];
  const keyWait = app ? playKeyWait(app) : null;
  const name = appLabel(app);
  return (
    <section aria-label={`${name} (${user?.name ?? "Unknown client"})`} className="flex flex-col gap-5 rounded-2xl border border-line bg-white p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line-soft pb-4">
        <div className="flex min-w-0 flex-col gap-1">
          <h2 className="m-0 text-[21px] font-extrabold">{name}</h2>
          <span className="text-sm text-muted">
            <Link href={`/admin/clients/${request.clientId}/apps/${request.appId}`}>{user?.name ?? "Unknown client"}</Link>
            {user ? ` · ${user.email}` : ""}
            {client ? ` · ${client.whatsapp}` : ""}
            {app ? ` · ${appTypeName(app)}` : ""}
          </span>
          <span className="text-xs text-muted">
            Asked {formatDateTime(request.requestedAt)} · {request.readyAt ? `Client ready ${formatDateTime(request.readyAt)}` : `Checklist ${progress.done} of ${progress.total}`}
          </span>
        </div>
        {request.teamEmailFailedAt ? <Badge tone="danger">Email to the team failed · {formatDateTime(request.teamEmailFailedAt)}</Badge> : null}
      </div>

      {/* 138 The app's publishing account, and what it still does by hand for this app. */}
      <div className="flex flex-col gap-3 rounded-xl border border-line p-4" data-account-panel="">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="flex min-w-0 flex-col gap-0.5">
            <h3 className="m-0 text-xs font-bold tracking-wide text-muted uppercase">Publishing account</h3>
            <span dir="ltr" className="font-bold break-all">
              {account?.email ?? teamEmail}
            </span>
            {account ? null : <span className="text-xs text-muted">No account yet: the client sees the publishing team email.</span>}
          </div>
          {mayManage && app && accounts.length ? <MoveAccountForm appId={app.id} current={account?.id ?? null} accounts={accounts} /> : null}
        </div>
        <div className="flex flex-col gap-1.5">
          <h4 className="m-0 text-xs font-bold text-muted">One-time steps for this app</h4>
          <ul className="m-0 flex list-none flex-col gap-1.5 p-0 text-sm" aria-label="One-time steps for this app">
            {oneTime.map((step) => (
              <li key={step.id} className="flex items-start gap-2" data-account-step={step.id} data-state={step.state}>
                <Icon
                  name={step.state === "done" ? "check_circle" : "radio_button_unchecked"}
                  size={18}
                  filled={step.state === "done"}
                  className={step.state === "done" ? "text-success" : "text-faint"}
                />
                <span>
                  {words[step.id]} <span className="text-xs text-muted">({words[step.state]})</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <h3 className="m-0 text-xs font-bold tracking-wide text-muted uppercase">Client&apos;s steps</h3>
            <ul className="m-0 flex list-none flex-col gap-1.5 p-0 text-sm">
              {stepsFor(request).map((step) => {
                const yallapp = app ? usesYallappFirebase(app) : false;
                const done = stepDone(request, step.id, yallapp);
                return (
                  <li key={step.id} className="flex items-start gap-2">
                    <Icon name={done ? "check_circle" : "radio_button_unchecked"} size={18} filled={done} className={done ? "text-success" : "text-faint"} />
                    <span>
                      {step.id === "firebase" && yallapp ? "Firebase: Yallapp's, set up by the platform" : step.id === "firebase" && request.firebaseBy === "team" ? "Firebase project: we create it" : step.title}
                      <span className="sr-only">{done ? " (done)" : " (not yet)"}</span>
                    </span>
                  </li>
                );
              })}
              <li className="flex items-start gap-2">
                <Icon name={missing.length ? "radio_button_unchecked" : "check_circle"} size={18} filled={!missing.length} className={missing.length ? "text-faint" : "text-success"} />
                <span>{missing.length ? `Listing: missing ${missing.join(", ")}` : "Listing details complete"}</span>
              </li>
            </ul>
          </div>
          <div className="flex flex-col gap-2">
            <h3 className="m-0 text-xs font-bold tracking-wide text-muted uppercase">Listing</h3>
            <dl className="m-0 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-sm">
              <dt className="text-muted">Name</dt>
              <dd className="m-0">{app?.storeTitle ?? "Missing"}</dd>
              <dt className="text-muted">Package</dt>
              <dd className="m-0 break-all">{app?.androidPackage ?? "Missing"}</dd>
              <dt className="text-muted">Bundle ID</dt>
              <dd className="m-0 break-all">{app?.iosBundleId ?? "Missing"}</dd>
              <dt className="text-muted">Categories</dt>
              <dd className="m-0">
                {request.listing.playCategory ?? "Not chosen"} (Google Play) · {request.listing.appStoreCategory ?? "Not chosen"} (App Store)
              </dd>
              <dt className="text-muted">Screenshots</dt>
              <dd className="m-0">
                {app?.phoneScreenshotIds.length ?? 0} Google Play · {app?.iphoneScreenshotIds.length ?? 0} App Store
              </dd>
            </dl>
            <details className="text-sm">
              <summary className="cursor-pointer font-semibold">Content rating and notes for reviewers</summary>
              <dl className="mt-2 mb-0 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5">
                <dt className="text-muted">Content rating</dt>
                <dd className="m-0 whitespace-pre-line">{request.listing.contentRatingNotes ?? "Not given"}</dd>
                <dt className="text-muted">For reviewers</dt>
                <dd className="m-0 whitespace-pre-line">{(app && reviewNotesFor(app, request.listing.reviewNotes)) || "Nothing"}</dd>
              </dl>
            </details>
            {/* 102 The sign-in the team enters in Play Console (App access) and App Store Connect (App Review Information). */}
            <ReviewSignIn app={app} delivery={deliveryNotes} />
          </div>
          <TeamNotesForm appId={request.appId} current={request.teamNotes ?? ""} disabled={!mayManage} />
        </div>

        <div className="flex flex-col gap-3">
          <h3 className="m-0 text-xs font-bold tracking-wide text-muted uppercase">Stores</h3>
          <p className="m-0 text-xs text-muted">A note goes to the client on their Publishing page and in the status email.</p>
          {requestStores(request).map((which) => {
            const track = trackOf(request, which);
            return (
              <div key={which} className="flex flex-col gap-3 rounded-xl border border-line p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="flex items-center gap-2 text-[15px] font-bold">
                    <Icon name={STORE_ICON[which]} size={20} />
                    {STORE_TITLE[which]}
                  </span>
                  <span className="flex items-center gap-2">
                    {track.updatedAt ? <span className="text-xs text-muted">since {formatDateTime(track.updatedAt)}</span> : null}
                    <Badge tone={statusTone(track.status)}>{PUBLISHING_STATUS_LABEL[track.status]}</Badge>
                  </span>
                </div>
                <TrackForm
                  appId={request.appId}
                  store={which}
                  storeTitle={STORE_TITLE[which]}
                  statuses={statuses}
                  reasons={REJECTION_REASONS.map((id) => ({ id, label: REJECTION_GUIDELINE[id] }))}
                  disabled={!mayManage}
                  current={{ status: track.status, note: track.note ?? "", storeUrl: track.storeUrl ?? "", rejection: track.rejection ?? "" }}
                />
                {which === "android" && app ? (
                  <PlayKeyForm
                    appId={request.appId}
                    account={app.googlePlayKeyEncrypted ? (app.googlePlayClientEmail ?? "saved") : null}
                    wait={keyWait ? PLAY_CHECK_TEXT[keyWait] : null}
                    packageName={app.androidPackage}
                    due={onGooglePlay(app, request)}
                    disabled={!mayManage}
                  />
                ) : null}
                {track.checkedAt && track.storeState ? (
                  <p className="m-0 text-xs text-muted">
                    App Store Connect: {track.storeState} · read {formatDateTime(track.checkedAt)}
                  </p>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>

      {events.length ? (
        <details className="border-t border-line-soft pt-4">
          <summary className="cursor-pointer text-sm font-semibold">History ({events.length})</summary>
          <ol className="mt-3 flex list-none flex-col gap-2 border-l-2 border-line p-0 pl-4 text-sm">
            {events.map((event) => (
              <li key={event.id}>
                <span className="text-muted">{formatDateTime(event.at)}</span> · {publishingEventLabel(event, "team")} · {event.actorEmail}
                {event.note ? <span className="block text-ink-4">{event.note}</span> : null}
              </li>
            ))}
          </ol>
        </details>
      ) : null}
    </section>
  );
}

/** 102 The reviewers' sign-in, the password or code shown only when opened. 102.2 Each value with Copy, for Google Play's App access. */
function ReviewSignIn({ app, delivery }: { app: App | null; delivery: { customer: string; courier: string | null } | null }) {
  const signIn = app ? reviewSignIn(app, encryptionKey()) : null;
  if (!signIn) return <p className="m-0 text-sm font-semibold text-danger">Store review account: missing</p>;
  // 259 A code app's notes say how to sign in (the reviewer button while it's on for Android), as the App Store's do.
  const notes = signIn.kind === "code" && app ? reviewSignInNotes(app, "android", new Date()) : signIn.notes;
  const copied = (value: string, children: ReactNode) => (
    <dd className="m-0 flex flex-wrap items-start justify-between gap-2">
      <span className="min-w-0 flex-1 break-all whitespace-pre-line">{children}</span>
      <CopyButton value={value} />
    </dd>
  );
  return (
    <details className="text-sm" data-review-sign-in="">
      <summary className="cursor-pointer font-semibold">Store review account</summary>
      <p className="mt-2 mb-0 text-muted">The App Store gets it with every build we upload (App Review Information). Google Play has no API for it: copy it into Play Console › App content › App access.</p>
      <dl className="mt-2 mb-0 grid grid-cols-[auto_1fr] items-start gap-x-4 gap-y-1.5">
        <dt className="text-muted">User name</dt>
        {copied(signIn.who, signIn.who)}
        <dt className="text-muted">{signIn.kind === "code" ? "Fixed code" : "Password"}</dt>
        {copied(signIn.secret, <code>{signIn.secret}</code>)}
        {notes ? (
          <>
            <dt className="text-muted">Notes</dt>
            {copied(notes, notes)}
          </>
        ) : null}
        {delivery ? (
          <>
            <dt className="text-muted">Notes (customers&apos; app)</dt>
            {copied(delivery.customer, delivery.customer)}
          </>
        ) : null}
        {delivery?.courier ? (
          <>
            <dt className="text-muted">Notes (courier app)</dt>
            {copied(delivery.courier, delivery.courier)}
          </>
        ) : null}
      </dl>
    </details>
  );
}
