import type { DataStore } from "../data/store";
import type { App, Build, Client } from "../data/types";
import { hasCourierJobs } from "../delivery/courier-app";
import { hasStaffApp } from "../school/staff-app";
import { platformSetting } from "../settings/platform";
import { ALL_DEMO_TYPES, BUILDING_DEMO_TYPES, demoIdOf, type DemoId } from "./constants";

/**
 * Finding the demo apps (roadmap 16). They belong to the account the admin's
 * Demo apps page made (platform setting `demo`), and are marked `demo`; an
 * app of any other account is never a demo app, whatever it says.
 */

/** The demo account, or null before the team created the demo apps. */
export async function demoClient(store: DataStore, options: { fresh?: boolean } = {}): Promise<Client | null> {
  const setting = await platformSetting(store, "demo", options);
  return setting ? store.getClientById(setting.value.clientId) : null;
}

/** The demo apps, one per demo (21 an engine, or a kind with its own demo; Studio's too) at most, in the registry's order. */
export async function listDemoApps(store: DataStore, options: { fresh?: boolean } = {}): Promise<App[]> {
  const client = await demoClient(store, options);
  if (!client) return [];
  const apps = (await store.listAppsByClient(client.id)).filter((app) => app.demo === true);
  return [...ALL_DEMO_TYPES, ...BUILDING_DEMO_TYPES].map((id) => apps.find((app) => demoIdOf(app) === id)).filter((app): app is App => app !== undefined);
}

export async function demoAppOfType(store: DataStore, id: DemoId): Promise<App | null> {
  return (await listDemoApps(store)).find((app) => demoIdOf(app) === id) ?? null;
}

/**
 * Whether the app really is a demo app: marked, and of the demo account. Read
 * from the database (not the 30-second settings cache), and only for apps
 * marked demo, so a new demo app works at once and other apps cost nothing.
 */
export async function isDemoApp(store: DataStore, app: Pick<App, "demo" | "clientId">): Promise<boolean> {
  return app.demo === true && (await demoClientId(store, { fresh: true })) === app.clientId;
}

/** The app as the hosted API and the payment page treat it: `demo` only when it really is one. */
export async function withDemoChecked<T extends Pick<App, "demo" | "clientId">>(store: DataStore, app: T): Promise<T> {
  if (!app.demo || (await isDemoApp(store, app))) return app;
  return { ...app, demo: false };
}

/** The demo account's ID, for leaving it out of the admin's numbers. */
export async function demoClientId(store: DataStore, options: { fresh?: boolean } = {}): Promise<string | null> {
  return (await platformSetting(store, "demo", options))?.value.clientId ?? null;
}

/** Whether a build can be the public download: ready, with an APK, of this demo app. */
export function isDownloadableBuild(app: Pick<App, "id">, build: Pick<Build, "appId" | "status" | "artifacts"> | null): boolean {
  return Boolean(build && build.appId === app.id && build.status === "ready" && build.artifacts.some((a) => a.kind === "apk"));
}

/** 112.3 Which builds are a Studio demo's second app: its couriers' or drivers' app, 116 its staff app; null for a demo without one. */
export function demoSecondAppVariant(app: Pick<App, "appType" | "vertical" | "staffApp">): "courier" | "staff" | null {
  if (hasCourierJobs(app)) return "courier";
  return hasStaffApp(app) ? "staff" : null;
}

/** How many of a second app's newest builds are looked at for one that can be downloaded. */
const SECOND_APP_BUILDS = 10;

/**
 * 112.3 The second app /demo/studio offers for a Studio demo whose couriers
 * or drivers have their own app (Sahm Express, Sofra Eats, Masar Rides,
 * Lamha Taxi), 116 or whose staff do (Nakhla School, Rawaq Academy): its
 * newest build that can be downloaded, made from Admin › Demo apps.
 */
export async function demoSecondAppBuild(store: DataStore, app: App): Promise<Build | null> {
  const variant = app.demo ? demoSecondAppVariant(app) : null;
  if (!variant) return null;
  return (await store.listBuildsByApp(app.id, SECOND_APP_BUILDS, variant)).find((b) => isDownloadableBuild(app, b)) ?? null;
}

/** The build /demo offers for an app, when it still can be downloaded. */
export async function demoDownloadBuild(store: DataStore, app: App): Promise<Build | null> {
  if (!app.demo || !app.demoBuildId) return null;
  const build = await store.getBuild(app.demoBuildId);
  return build && isDownloadableBuild(app, build) ? build : null;
}

/**
 * 285.7 Which of these demos can be downloaded now, for the pages that show
 * every demo: `demoDownloadBuild`'s rule, with their builds in one read of the
 * database. A read for each of the 31 demos, one after another, kept the demo
 * pages waiting for about 3 seconds.
 */
export async function downloadableDemos(store: DataStore, apps: readonly App[]): Promise<Partial<Record<DemoId, boolean>>> {
  const chosen = new Map(apps.flatMap((app) => (app.demo && app.demoBuildId ? [[app.id, app.demoBuildId] as const] : [])));
  const builds = new Map((await store.listBuildFiles({ ids: [...chosen.values()] })).map((b) => [b.id, b]));
  return Object.fromEntries(apps.map((app) => [demoIdOf(app), isDownloadableBuild(app, builds.get(chosen.get(app.id) ?? "") ?? null)]));
}

/** 285.7 Which of these demos' second apps can be downloaded now: `demoSecondAppBuild`'s rule, in one read too. */
export async function downloadableSecondApps(store: DataStore, apps: readonly App[]): Promise<Partial<Record<DemoId, boolean>>> {
  const variants = new Map(apps.flatMap((app) => (app.demo && demoSecondAppVariant(app) ? [[app.id, demoSecondAppVariant(app)!] as const] : [])));
  const builds = await store.listBuildFiles({ appIds: [...variants.keys()], variants: [...new Set(variants.values())] });
  return Object.fromEntries(
    apps.map((app) => {
      const newest = builds.filter((b) => b.appId === app.id && b.variant === variants.get(app.id)).slice(0, SECOND_APP_BUILDS);
      return [demoIdOf(app), newest.some((b) => isDownloadableBuild(app, b))];
    }),
  );
}
