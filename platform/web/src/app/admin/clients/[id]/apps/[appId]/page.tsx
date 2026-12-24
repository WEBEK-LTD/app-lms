import type { Metadata } from "next";
import Link from "@/app/admin/link";
import { notFound } from "next/navigation";
import { manageClientAction } from "@/app/actions/admin";
import { Icon } from "@/components/icon";
import { Badge, Notice } from "@/components/ui";
import { can, type AdminPermission } from "@/lib/admin/permissions";
import { appLabel } from "@/lib/app/label";
import { appTypeName } from "@/lib/app/kinds";
import { SETUP_STEPS, stepStatus } from "@/lib/app/setup";
import { requireAdmin } from "@/lib/auth/session";
import { getStore } from "@/lib/data";
import { ACCOUNT_STATE_LABEL, appState } from "@/lib/license/status";
import { plansWith } from "@/lib/plans";
import { getPlans } from "@/lib/settings/platform";
import { getSwitches, websiteOf, websiteOn } from "@/lib/switches";
import { AnalyticsCard, AppCard, BuildsCard, HostedSection, PlanCard, ReviewModeCard, StorageCard, SwitchesCard, TravelCard } from "../../app-sections";
import { DONE, RERUN_FAILED, orElse, panel, stateTone } from "../../shared";
import { Tabs, type TabDef } from "../../tabs";

export const metadata: Metadata = { title: "App" };
export const dynamic = "force-dynamic";

/** The tab an action's `done` goes back to. */
const DONE_TAB: Record<string, string> = {
  rerun: "builds",
  "signed-out": "users",
  "user-deleted": "users",
  "storage-added": "storage",
  "storage-removed": "storage",
  "storage-removed-renews": "storage",
  "storage-refused": "storage",
};

/**
 * One app of a client (Admin › Clients › a client › an app): its plan and
 * license, the app, builds, 259 store review (reviewer sign-in), app switches, app users and notifications,
 * analytics, media storage and (travel projects) travel, as tabs.
 */
export default async function ClientAppPage({ params, searchParams }: PageProps<"/admin/clients/[id]/apps/[appId]">) {
  const { adminRole } = await requireAdmin();
  const may = (permission: AdminPermission) => can(adminRole, permission);
  const { id, appId } = await params;
  const query = await searchParams;
  if (!/^[0-9a-f-]{36}$/i.test(id) || !/^[0-9a-f-]{36}$/i.test(appId)) notFound();
  const store = await getStore();
  const [client, app] = await Promise.all([store.getClientById(id), store.getAppById(appId)]);
  const user = client ? await store.getUserById(client.userId) : null;
  if (!client || !user || !app || app.clientId !== client.id) notFound();
  const now = new Date();
  const [apps, license] = await Promise.all([store.listAppsByClient(client.id), store.getLicenseForApp(client.id, app.id)]);
  const [plans, switches] = await Promise.all([
    orElse("plans", client.id, () => getPlans(store), () => plansWith(null)),
    orElse("switches", client.id, () => getSwitches(store), () => null),
  ]);
  const state = appState(client, license, now);
  const done = typeof query.done === "string" ? DONE[query.done] : undefined;
  const rerunFailed = typeof query.rerun === "string" ? RERUN_FAILED[query.rerun] : undefined;
  const base = `/admin/clients/${client.id}/apps/${app.id}`;
  const usersQuery = typeof query.users === "string" ? query.users.slice(0, 100) : "";
  const usersPage = Math.max(1, Number(query.page) || 1);

  const tabs: TabDef[] = [
    { id: "overview", label: "Plan & app" },
    { id: "builds", label: "Builds" },
    // 259 Reviewer sign-in for the store reviewers.
    { id: "review", label: "Store review" },
    ...(app.backend === "hosted" ? [{ id: "users", label: "App users" }] : []),
    { id: "switches", label: "App switches" },
    { id: "analytics", label: "Analytics" },
    { id: "storage", label: "Media storage" },
    ...(app.connector?.kind === "travel" ? [{ id: "travel", label: "Travel" }] : []),
  ];
  const asked = typeof query.tab === "string" ? query.tab : typeof query.done === "string" ? DONE_TAB[query.done] : query.rerun ? "builds" : undefined;
  const initial = tabs.some((t) => t.id === asked) ? asked! : "overview";

  const steps = stepStatus(app, license?.plan ?? null);
  const activation = license ? await store.getActivation(license.id).catch(() => null) : null;

  const panels: Record<string, React.ReactNode> = {
    overview: (
      <div className="grid items-start gap-5 [grid-template-columns:repeat(auto-fit,minmax(min(420px,100%),1fr))]">
        {await panel(client.id, { id: `h-plan-${app.id}`, title: "Plan and license" }, () =>
          PlanCard({ client, app, license, cardKey: app.id, now, plans, may: { license: may("clients.license"), email: may("clients.email") }, from: "app" }),
        )}
        {await panel(client.id, { id: `h-appinfo-${app.id}`, title: "App" }, () =>
          AppCard({
            clientId: client.id,
            app,
            cardId: `h-appinfo-${app.id}`,
            stepsDone: SETUP_STEPS.filter((s) => steps[s]).length,
            websiteSwitchedOff: !websiteOn(switches, websiteOf(app), license?.plan ?? null),
            activatedSite: activation?.siteUrl ?? null,
            several: apps.length > 1,
            may: { edit: may("clients.edit") },
            from: "app",
          }),
        )}
      </div>
    ),
    builds: await panel(client.id, { id: `h-builds-${app.id}`, title: "Builds" }, () => BuildsCard({ client, app, now, may: { builds: may("builds.manage") }, from: "app" })),
    review: await panel(client.id, { id: `h-review-mode-${app.id}`, title: "Reviewer sign-in" }, () => ReviewModeCard({ client, app, now, may: { edit: may("publishing.manage") && !app.movedAt } })),
    switches: await panel(client.id, { id: `h-switches-${app.id}`, title: "App switches" }, () => SwitchesCard({ client, app, may: { switches: may("switches.edit") } })),
    analytics: await panel(client.id, { id: `h-analytics-${app.id}`, title: "Analytics, last 30 days" }, () => AnalyticsCard({ app, now })),
    storage: await panel(client.id, { id: `h-storage-${app.id}`, title: "Media storage" }, () => StorageCard({ clientId: client.id, app, until: license?.expiresAt ?? null, now, may: { edit: may("clients.license") }, from: "app" })),
  };
  if (app.backend === "hosted") panels.users = await panel(client.id, { id: `h-app-users-${app.id}`, title: "App users and notifications" }, () => HostedSection({ clientId: client.id, app, q: usersQuery, page: usersPage, may: { edit: may("clients.edit") }, base }));
  if (app.connector?.kind === "travel") panels.travel = await panel(client.id, { id: `h-travel-${app.id}`, title: "Travel" }, () => TravelCard({ client, app }));

  return (
    <section id={`app-${app.id}`} aria-labelledby="h-app" className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <nav aria-label="Client and app" className="flex flex-wrap items-center gap-1 text-[13px] font-semibold text-muted">
          <Link href="/admin/clients" className="text-muted no-underline hover:text-midnight">
            Clients
          </Link>
          <Icon name="chevron_right" size={16} />
          <Link href={`/admin/clients/${client.id}?tab=apps&open=${app.id}`} className="text-muted no-underline hover:text-midnight">
            {user.name}
          </Link>
          <Icon name="chevron_right" size={16} />
          <span aria-current="page" className="text-midnight">
            {appLabel(app)}
          </span>
        </nav>
        <div className="flex flex-wrap items-center gap-3">
          <span aria-hidden="true" className="h-10 w-10 flex-none rounded-xl border border-line" style={{ background: /^#[0-9a-f]{3,8}$/i.test(app.primaryColor ?? "") ? app.primaryColor : undefined }} />
          <h1 id="h-app" className="m-0 text-[28px] font-extrabold tracking-[-0.02em]">
            {appLabel(app)}
          </h1>
          <Badge tone={stateTone(state)}>{ACCOUNT_STATE_LABEL[state]}</Badge>
          {/* 103R A Yallapp Studio project, on Studio's plans. */}
          {app.section === "studio" ? <span className="rounded-md bg-midnight px-2 py-0.5 text-[11px] font-bold tracking-wide text-ivory">YALLAPP STUDIO</span> : null}
          <span className="text-sm text-muted">{appTypeName(app)}</span>
          {may("clients.edit") && !app.movedAt ? (
            <form action={manageClientAction} className="ms-auto">
              <input type="hidden" name="clientId" value={client.id} />
              <input type="hidden" name="appId" value={app.id} />
              <button type="submit" className="inline-flex h-[42px] cursor-pointer items-center gap-2 rounded-xl border-0 bg-midnight px-4 text-[13.5px] font-semibold text-ivory">
                <Icon name="login" size={19} />
                {app.section === "studio" ? "Open in Studio as the client" : "Open as the client"}
              </button>
            </form>
          ) : null}
        </div>
        {app.movedAt ? <p className="m-0 text-sm text-muted">This app moved to another account: it&apos;s kept here to read.</p> : null}
      </div>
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
      <Tabs label="App sections" tabs={tabs} initial={initial} panels={panels} clientId={client.id} />
    </section>
  );
}
