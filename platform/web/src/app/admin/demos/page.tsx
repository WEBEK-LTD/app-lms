import type { Metadata } from "next";
import Link from "@/app/admin/link";
import { buildDemoAction, setDemoDownloadAction } from "@/app/actions/admin-demos";
import { manageClientAction } from "@/app/actions/admin";
import { BuildBadge } from "@/components/build-status";
import { DefaultSelect } from "@/components/default-select";
import { SubmitButton } from "@/components/form";
import { Card, Notice, formatDateTime } from "@/components/ui";
import { adminCan, requireAdmin } from "@/lib/auth/session";
import { getStore } from "@/lib/data";
import { demoClient, demoSecondAppVariant, isDownloadableBuild, listDemoApps } from "@/lib/demo/apps";
import { ALL_DEMO_TYPES, DEMO_ACCOUNT, DEMO_RETENTION_HOURS, DEMO_SIGN_IN, DEMO_SLUGS, demoIdOf, demoKind, FLOWER_SHOP_DEMO, isStoreTemplateDemo, isStudioDemo, STORE_TEMPLATE_LABELS, PREMIUM_ACADEMY_DEMO } from "@/lib/demo/constants";
import { DEMO_BRANDS } from "@/lib/demo/content";
import { courierAppNameOf } from "@/lib/delivery/courier-app";
import { staffAppNameOf } from "@/lib/school/staff-app";
import { deliverySettingsOf } from "@/lib/delivery/settings";
import { appUrl } from "@/lib/env";
import { RefreshAllDemos, RefreshDemoButton } from "./refresh";
import { AdminTitle } from "@/app/admin/title";

export const metadata: Metadata = { title: "Demo apps" };
export const dynamic = "force-dynamic";

const DONE: Record<string, string> = {
  build: "The build is queued. It shows here, and on the build queue, as it runs.",
  download: "The /demo page now offers this build for download.",
  no_download: "The /demo page shows \"Coming soon\" for this app again.",
};

const ERROR: Record<string, string> = {
  unknown_type: "Choose one of the app types.",
  not_demo: "That isn't a demo app.",
  not_downloadable: "Only a ready build with an Android APK can be the download.",
  setup_incomplete: "The demo app's setup isn't complete. Refresh it first.",
  license_inactive: "The demo app's license isn't active. Refresh it first.",
  build_running: "A build of this app is already in progress.",
  version_too_low: "The version is lower than the last build's.",
  invalid_config: "The build config isn't valid. Refresh the demo app and try again.",
  courier_app_off: "This demo has no couriers' or drivers' app.",
  vendor_app_off: "This demo has no vendor app.",
  staff_app_off: "This demo has no staff app. Refresh it first.",
};

/**
 * Admin › Demo apps (roadmap 16): the apps on /demo (21 one per engine, and
 * the clinic; 26 the café; 27 the gym; 28 the events app), and apart from
 * them Yallapp Studio's on /demo/studio (105.2.7 delivery, food delivery,
 * rides; 110.5 a live taxi app, a school and an academy with many teachers).
 */
export default async function DemoAppsPage({ searchParams }: PageProps<"/admin/demos">) {
  await requireAdmin();
  const query = await searchParams;
  const family = query.family === "studio" ? "studio" : "regular";
  const done = typeof query.done === "string" ? DONE[query.done] : undefined;
  const failed = typeof query.error === "string" ? (ERROR[query.error] ?? "That didn't work. Please try again.") : undefined;
  const store = await getStore();
  const [client, apps, may, mayEdit] = await Promise.all([demoClient(store, { fresh: true }), listDemoApps(store, { fresh: true }), adminCan("demos.manage"), adminCan("clients.edit")]);
  const rows = await Promise.all(
    ALL_DEMO_TYPES.filter((type) => isStudioDemo(type) === (family === "studio")).map(async (type) => {
      const app = apps.find((a) => demoIdOf(a) === type) ?? null;
      const builds = app ? await store.listBuildsByApp(app.id, 8) : [];
      // 112.3 A Studio demo's couriers' or drivers' own app, 116 or its staff app, offered on /demo/studio as soon as a build of it is ready.
      const variant = app ? demoSecondAppVariant(app) : null;
      const second =
        app && variant
          ? {
              variant,
              name: variant === "staff" ? staffAppNameOf(app) : courierAppNameOf(app, deliverySettingsOf(await store.getDeliverySettings(app.id))),
              builds: await store.listBuildsByApp(app.id, 4, variant),
            }
          : null;
      return { type, app, builds, second, download: app ? (builds.find((b) => b.id === app.demoBuildId) ?? (app.demoBuildId ? await store.getBuild(app.demoBuildId) : null)) : null };
    }),
  );

  return (
    <>
      <div className="flex flex-col gap-1.5">
        <AdminTitle>Demo apps</AdminTitle>
        <span className="max-w-[760px] text-[15px] text-muted">
          One app per type on the hosted API, for people to try before they pay. The regular apps&apos; are shown on <Link href="/demo">the public demo page</Link>,
          Yallapp Studio&apos;s on <Link href="/demo/studio">its own demo page</Link>. They belong to the account {DEMO_ACCOUNT.email} on the Business plan without an
          end date, and are left out of the overview&apos;s numbers.
        </span>
      </div>
      <div role="tablist" aria-label="Demo families" className="flex flex-wrap gap-1 border-b border-line">
        {(
          [
            ["regular", "Regular apps", "/admin/demos"],
            ["studio", "Yallapp Studio", "/admin/demos?family=studio"],
          ] as const
        ).map(([key, label, href]) => {
          const on = key === family;
          return (
            <Link
              key={key}
              href={href}
              role="tab"
              aria-selected={on}
              className={`flex h-10 items-center px-4 text-sm no-underline ${on ? "border-b-2 border-midnight font-bold text-ink" : "border-b-2 border-transparent text-muted"}`}
            >
              {label}
            </Link>
          );
        })}
      </div>

      {done ? (
        <Notice tone="success" icon="check_circle" role="status">
          {done}
        </Notice>
      ) : null}
      {failed ? (
        <Notice tone="danger" icon="error" role="alert">
          {failed}
        </Notice>
      ) : null}

      <Card className="flex flex-col gap-3 p-5">
        <h2 className="m-0 text-[19px] font-bold">How visitors sign in</h2>
        <p className="m-0 text-[15px] leading-relaxed text-ink-4">
          The number <b className="text-midnight">{DEMO_SIGN_IN.display}</b> with the code <b className="text-midnight">{DEMO_SIGN_IN.code}</b>, shown on the
          demo page. No message is sent. It works in the demo apps only, never in a client&apos;s app, and is limited per visitor and per app. Visitors share one
          account; what they add (orders, bookings, messages, favorites, progress) is deleted by the daily job after {DEMO_RETENTION_HOURS} hours. Checkout in a
          demo app never asks for a card.
        </p>
        {may ? (
          <RefreshAllDemos
            demos={rows.map((r) => ({ type: r.type, name: DEMO_BRANDS[r.type].appName }))}
            // 156 Apps already there lose what was changed on them in Studio: asked first.
            confirm={rows.some((r) => r.app)}
            label={
              family === "studio"
                ? rows.some((r) => r.app)
                  ? "Refresh all of Studio's demo apps"
                  : "Create Studio's demo apps"
                : rows.some((r) => r.app)
                  ? "Refresh all regular demo apps"
                  : "Create the regular demo apps"
            }
            doneText={family === "studio" ? "Yallapp Studio's demos are created and up to date." : "The regular apps' demos are created and up to date."}
          />
        ) : null}
      </Card>

      <ul className="m-0 grid list-none gap-4 p-0 [grid-template-columns:repeat(auto-fit,minmax(min(440px,100%),1fr))]">
        {rows.map(({ type, app, builds, second, download }) => {
          const ready = builds.filter((b) => app && isDownloadableBuild(app, b));
          const live = app && download && isDownloadableBuild(app, download) ? download : null;
          return (
            <li key={type}>
              <Card className="flex h-full flex-col gap-4 p-5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="flex flex-col gap-0.5">
                    <h2 className="m-0 text-[19px] font-bold">{DEMO_BRANDS[type].appName}</h2>
                    <span className="text-sm text-muted">{type === PREMIUM_ACADEMY_DEMO ? "Premium academy" : type === FLOWER_SHOP_DEMO ? "Flower shop" : isStoreTemplateDemo(type) ? STORE_TEMPLATE_LABELS[type] : demoKind(type).name} demo</span>
                  </div>
                  <span className="text-sm font-semibold">{app ? (live ? "Download live" : `Coming soon on ${family === "studio" ? "/demo/studio" : "/demo"}`) : "Not created yet"}</span>
                </div>

                {app ? (
                  <div className="flex flex-wrap gap-2.5">
                    {may ? <RefreshDemoButton demo={{ type, name: DEMO_BRANDS[type].appName }} /> : null}
                    {may ? (
                      <form action={buildDemoAction}>
                        <input type="hidden" name="family" value={family} />
                        <input type="hidden" name="appId" value={app.id} />
                        <SubmitButton variant="secondary" className="h-10 px-4 text-sm" pendingText="Queueing…">
                          Start a build<span className="sr-only"> of {DEMO_BRANDS[type].appName}</span>
                        </SubmitButton>
                      </form>
                    ) : null}
                    {mayEdit && client ? (
                      <form action={manageClientAction}>
                        <input type="hidden" name="clientId" value={client.id} />
                        <input type="hidden" name="appId" value={app.id} />
                        <SubmitButton variant="ghost" className="h-10 px-3 text-sm">
                          Open in the dashboard<span className="sr-only"> ({DEMO_BRANDS[type].appName})</span>
                        </SubmitButton>
                      </form>
                    ) : null}
                  </div>
                ) : may ? (
                  // 278 A demo not made yet (Majd Motors after its deploy) is made on its own: the others keep what was changed on them.
                  <div className="flex flex-wrap gap-2.5">
                    <RefreshDemoButton demo={{ type, name: DEMO_BRANDS[type].appName }} create />
                  </div>
                ) : null}

                {app ? (
                  <div className="flex flex-col gap-2">
                    <h3 className="m-0 text-[15px] font-bold">Builds</h3>
                    {builds.length === 0 ? (
                      <p className="m-0 text-sm text-muted">No builds yet. Start one once the build setup in build/README.md is done.</p>
                    ) : (
                      <ul className="m-0 flex list-none flex-col gap-1.5 p-0 text-sm">
                        {builds.map((b) => (
                          <li key={b.id} className="flex flex-wrap items-center gap-2">
                            <span className="font-semibold">
                              #{b.number} · {b.versionName}
                            </span>
                            <BuildBadge status={b.status} />
                            <span className="text-muted">{formatDateTime(b.createdAt)}</span>
                            {live?.id === b.id ? <span className="font-bold text-success">On {family === "studio" ? "/demo/studio" : "/demo"}</span> : null}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                ) : null}

                {app && second ? (
                  <div className="flex flex-col gap-2" data-second-app="">
                    <h3 className="m-0 text-[15px] font-bold">{second.name}</h3>
                    <span className="text-sm text-muted">
                      {second.variant === "staff"
                        ? "The teachers' and staff's own app: the main app built since 116 is for students and parents only, so offer both. The demo number signs in to both. Its newest ready build is offered next to the app, at "
                        : "The couriers' or drivers' own app: the customers' app built since 112.3 has no Courier or Driver mode, so offer both. Its newest ready build is offered next to the app, at "}
                      {appUrl()}/demo/download/{DEMO_SLUGS[type]}?app=second
                    </span>
                    {second.builds.length ? (
                      <ul className="m-0 flex list-none flex-col gap-1.5 p-0 text-sm">
                        {second.builds.map((b) => (
                          <li key={b.id} className="flex flex-wrap items-center gap-2">
                            <span className="font-semibold">
                              #{b.number} · {b.versionName}
                            </span>
                            <BuildBadge status={b.status} />
                            <span className="text-muted">{formatDateTime(b.createdAt)}</span>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                    {may ? (
                      <form action={buildDemoAction}>
                        <input type="hidden" name="family" value={family} />
                        <input type="hidden" name="appId" value={app.id} />
                        <input type="hidden" name="variant" value={second.variant} />
                        <SubmitButton variant="secondary" className="h-10 px-4 text-sm" pendingText="Queueing…">
                          Start a build of {second.name}
                        </SubmitButton>
                      </form>
                    ) : null}
                  </div>
                ) : null}

                {app && may ? (
                  <form action={setDemoDownloadAction} className="flex flex-col gap-2">
                    <input type="hidden" name="family" value={family} />
                    <input type="hidden" name="appId" value={app.id} />
                    <label htmlFor={`download-${type}`} className="text-[15px] font-bold">
                      Public download
                    </label>
                    <div className="flex flex-wrap gap-2.5">
                      <DefaultSelect id={`download-${type}`} name="buildId" defaultValue={live?.id ?? ""} className="input h-10 min-w-0 flex-1">
                        <option value="">None: show &quot;Coming soon&quot;</option>
                        {ready.map((b) => (
                          <option key={b.id} value={b.id}>
                            Build #{b.number} ({b.versionName}), {formatDateTime(b.finishedAt ?? b.createdAt)}
                          </option>
                        ))}
                      </DefaultSelect>
                      <SubmitButton className="h-10 px-4 text-sm">Save<span className="sr-only"> the download of {DEMO_BRANDS[type].appName}</span></SubmitButton>
                    </div>
                    <span className="text-sm text-muted">
                      Ready builds with an APK, offered on {family === "studio" ? "/demo/studio" : "/demo"}. Link for everyone: {appUrl()}/demo/download/{DEMO_SLUGS[type]}
                    </span>
                  </form>
                ) : null}
              </Card>
            </li>
          );
        })}
      </ul>
    </>
  );
}
