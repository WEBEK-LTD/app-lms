import { goBackToBuildAction, rebuildBuildAction, retryBuildAction, startBuildAction } from "@/app/actions/dashboard";
import { askForFileAction } from "@/app/actions/file-requests";
import type { DashKey } from "@/i18n/dashboard";
import { failedApiCheck } from "../../../app/api-check-notice";
import { firebaseListsCourierApp, firebaseListsStaffApp, firebaseListsVendorApp, hasStoreKeys, iosBuildAvailable, isSetupComplete, nextStep } from "../../../app/setup";
import { usesPlugin } from "../../../app/label";
import { clientSeesFailureLog, failureExplanation } from "../../../builds/failures";
import { buildHistory, PLATFORMS, resultFor } from "../../../builds/history";
import { FILE_NAME, NOTE_MAX, onRequest, shownRequests } from "../../../builds/file-requests";
import { requestedFileUrl } from "../../../builds/requested-file";
import { preflightChecks, renderCheck } from "../../../builds/preflight";
import { preflightDeps } from "../../../builds/preflight-env";
import { liveStoreLinks, storeLinkFor } from "../../../builds/retention";
import { blocksNext, BUILD_STATUS_LABEL, buildOnly, failureReason, fileDescription, fileUnavailableReason, formatDuration, iphoneOnlyAgain, isStalled, statusExplanation, suggestedVersion } from "../../../builds/view";
import type { ArtifactKind, Build, BuildStatus, BuildVariant, StageKey, StageStatus } from "../../../data/types";
import { courierAppNameOf, courierBundleIdOf, courierPackageOf, hasCourierJobs, secondAppRoleOf } from "../../../delivery/courier-app";
import { deliverySettingsOf } from "../../../delivery/settings";
import { twoAppsOf } from "../../../delivery/two-apps";
import { ARTIFACT_LABEL, fileLink } from "../../../files";
import { latestRelease } from "../../../license/service";
import { pluginDownloadUrl } from "../../../api";
import { hasVendorApp, vendorAppNameOf, vendorBundleIdOf, vendorPackageOf } from "../../../market/vendor-app";
import { hasFeature, planName } from "../../../plans";
import { APP_REVIEW_TEXT } from "../../../publishing/app-review-submit";
import { mayUseRegularEditor } from "../../../regular-editor";
import { samplesLeft } from "../../../samples/lists";
import { hasStaffApp, staffAppKindOf, staffAppNameOf, staffAppOnPlan, staffBundleIdOf, staffPackageOf } from "../../../school/staff-app";
import { iphoneRuleOf } from "../../../store-billing/access";
import { dayTime, fact, field, joined, saves } from "../build";
import type { Act, Action, Collection, Content, Fact, Line, Row, Runs, Section, Status } from "../types";
import { appName, inQuery, line, linkTo, note, ourPagesOf, pill, placeOf, SAMPLES_AT, says, standingOf, words, type Standing } from "./your-parts";

/**
 * 326 Builds & downloads (app/dashboard/builds): starting a build, every
 * build with what happened to it, trying again, going back, the files, and
 * the project's other apps (couriers, vendors, staff).
 */

const STORE_GUIDES = [
  ["google-play", "builds.guideGoogle"],
  ["app-store", "builds.guideApple"],
  ["galaxy-store", "builds.guideGalaxy"],
  ["huawei-appgallery", "builds.guideHuawei"],
  ["xiaomi-getapps", "builds.guideXiaomi"],
] as const;

const TONE = { ready: "success", failed: "danger", building: "warn", queued: "neutral" } as const satisfies Record<BuildStatus, string>;
const STAGES: [StageKey, DashKey][] = [
  ["queued", "overview.stageQueued"],
  ["android", "overview.stageAndroid"],
  ["ios", "overview.stageIos"],
  ["upload_play", "overview.stagePlay"],
  ["upload_testflight", "overview.stageTestflight"],
  ["app_review", "overview.stageAppReview"],
  ["upload_galaxy", "overview.stageGalaxy"],
  ["upload_appgallery", "overview.stageAppgallery"],
  ["upload_xiaomi", "overview.stageXiaomi"],
];
const STAGE_STATE = {
  done: ["overview.stageDone", "success"],
  running: ["overview.stageRunning", "warn"],
  failed: ["overview.stageFailed", "danger"],
  pending: ["overview.stageWaiting", "neutral"],
  skipped: ["overview.stageWaiting", "neutral"],
} as const satisfies Record<StageStatus, readonly [DashKey, string]>;

type Second = Exclude<BuildVariant, "app">;
const SECONDS: readonly Second[] = ["courier", "vendor", "staff"];

export const buildStatus = (c: Content, build: Pick<Build, "status">): Status => pill(c.k(BUILD_STATUS_LABEL[build.status]), TONE[build.status]);
const variantOf = (build: Pick<Build, "variant">): BuildVariant => build.variant ?? "app";

/** What every part of these pages asks first. */
interface Desk {
  s: Standing;
  setupDone: boolean;
  running: boolean;
  /** The app's plan doesn't let a build start. */
  licenseProblem: string | null;
  /** Why no build can start now; null when one can. */
  closed: string | null;
  autoPublish: boolean;
}

async function deskOf(c: Content): Promise<Desk> {
  const s = await standingOf(c);
  const setupDone = isSetupComplete(c.app, s.plan, s.plans);
  const running = blocksNext((await c.store.listBuildsByApp(c.app.id, 1, "all"))[0] ?? null, c.now);
  const licenseProblem =
    s.state === "pending" ? c.t("phonePublish.notActive") : s.state === "suspended" ? c.t("builds.licenseSuspended") : s.state === "expired" ? c.t("phonePublish.planEnded", { date: dayTime(c, s.license?.expiresAt)! }) : null;
  return { s, setupDone, running, licenseProblem, closed: licenseProblem ?? (!setupDone ? c.t("builds.finishSetup") : running ? c.t("builds.inProgress") : null), autoPublish: hasFeature(s.info, "auto_publish") && !s.held };
}

/** One of the project's other apps, as its part of the page shows it. */
interface SecondApp {
  variant: Second;
  name: string;
  title: string;
  text: string;
  onPlan: boolean;
  off: string;
  start: string;
  latest: string;
  none: string;
  files: string;
  firebase: { ok: boolean; text: string }[];
}

async function secondAppsOf(c: Content, desk: Desk): Promise<SecondApp[]> {
  const { app, store } = c;
  const ids = (android: (base: string) => string, ios: (base: string) => string) => ({ android: app.androidPackage ? android(app.androidPackage) : "—", ios: app.iosBundleId ? ios(app.iosBundleId) : "—" });
  const delivery = hasCourierJobs(app) ? deliverySettingsOf(await store.getDeliverySettings(app.id)) : null;
  const out: SecondApp[] = [];
  if (delivery && (await twoAppsOf(store, app, desk.s.info))) {
    const role = secondAppRoleOf(app);
    const k = (key: string) => `builds.${role}${key}` as DashKey;
    const at = ids((b) => courierPackageOf(b, role), (b) => courierBundleIdOf(b, role));
    const name = courierAppNameOf(app, delivery);
    const android = await firebaseListsCourierApp(app, preflightDeps(store));
    const ios = Boolean(delivery.courierFirebaseIosAssetId);
    out.push({
      variant: "courier",
      name,
      title: c.t(k("Title")),
      text: c.t(k("Text"), { name, ...at }),
      onPlan: hasFeature(desk.s.info, "courier_app"),
      off: c.t(k("Off")),
      start: c.t(k("Start")),
      latest: c.t(k("Latest")),
      none: c.t(k("None")),
      files: c.t(k("Files")),
      firebase: [
        { ok: android, text: android ? c.t(k("FirebaseAndroidOk")) : c.t(k("FirebaseAndroidMissing"), { android: at.android }) },
        { ok: ios, text: c.t(k(ios ? "FirebaseIosOk" : "FirebaseIosMissing")) },
      ],
    });
  }
  if (delivery && hasVendorApp(app, delivery)) {
    const at = ids(vendorPackageOf, vendorBundleIdOf);
    const name = vendorAppNameOf(app);
    const android = await firebaseListsVendorApp(app, preflightDeps(store));
    out.push({
      variant: "vendor",
      name,
      title: c.t("builds.vendorTitle"),
      text: c.t("builds.vendorText", { name, ...at }),
      onPlan: hasFeature(desk.s.info, "food"),
      off: c.t("builds.vendorOff"),
      start: c.t("builds.vendorStart"),
      latest: c.t("builds.vendorLatest"),
      none: c.t("builds.vendorNone"),
      files: c.t("builds.vendorFiles"),
      firebase: [
        { ok: android, text: android ? c.t("builds.vendorFirebaseAndroidOk") : c.t("builds.vendorFirebaseAndroidMissing", { android: at.android }) },
        { ok: false, text: c.t("builds.vendorIos") },
      ],
    });
  }
  if (hasStaffApp(app)) {
    const at = ids(staffPackageOf, staffBundleIdOf);
    const name = staffAppNameOf(app);
    const android = await firebaseListsStaffApp(app, preflightDeps(store));
    out.push({
      variant: "staff",
      name,
      title: c.t("builds.staffTitle"),
      text: c.t(staffAppKindOf(app) === "academy" ? "builds.staffTextAcademy" : "builds.staffText", { name, ...at }),
      onPlan: staffAppOnPlan(app, desk.s.info),
      off: c.t("builds.staffOff"),
      start: c.t("builds.staffStart"),
      latest: c.t("builds.staffLatest"),
      none: c.t("builds.staffNone"),
      files: c.t("builds.staffFiles"),
      firebase: [
        { ok: android, text: android ? c.t("builds.staffFirebaseAndroidOk") : c.t("builds.staffFirebaseAndroidMissing", { android: at.android }) },
        { ok: false, text: c.t("builds.staffIos") },
      ],
    });
  }
  return out;
}

const LISTED = { app: 50, courier: 20, vendor: 20, staff: 20 } as const satisfies Record<BuildVariant, number>;
const buildsOf = (c: Content, variant: BuildVariant) => (variant === "app" ? c.store.listBuildsByApp(c.app.id, LISTED.app) : c.store.listBuildsByApp(c.app.id, LISTED[variant], variant));

/** 142 Each file from the last ready build that made its app. */
const readyOf = (list: Build[], kind: ArtifactKind) => list.find((b) => b.status === "ready" && buildOnly(b) !== (kind === "ipa" ? "android" : "ios")) ?? null;

/** A file's link, signed now, or why it can't be had: the website offers the plan there, the phone only says what is missing. */
function fileOf(c: Content, desk: Desk, list: Build[], kind: ArtifactKind): { url: string | null; why: string | null } {
  const source = readyOf(list, kind);
  const url = source?.artifacts.find((a) => a.kind === kind)?.url;
  const link = url ? fileLink(url, c.now) : null;
  if (desk.s.state !== "active" && kind !== "keystore") return { url: null, why: c.t("phonePublish.filesNeedPlan") };
  const ios = desk.s.info ? hasFeature(desk.s.info, "ios") : true;
  if (kind === "ipa" && !ios && source && !url) return { url: null, why: c.t("phonePublish.iosNotInPlan") };
  const why = fileUnavailableReason({ kind, build: source, hasAppStoreKey: hasStoreKeys(c.app).appStore, iosOnPlan: ios, linkProblem: link?.disabledReason ?? null, planActive: desk.s.state === "active", held: desk.s.held, filesRemoved: Boolean(source?.release?.filesRemovedAt) });
  // Our team's approval opens it: each download is counted, but our own team's.
  if (why === null && onRequest(kind) && !c.owner.staff) return { url: requestedFileUrl(c.owner.deps.baseUrl, source!, kind, c.owner.deps.signingSecret, c.now), why: null };
  return why === null ? { url: link!.href, why: null } : { url: null, why: c.k(why) };
}

const fileFact = (c: Content, desk: Desk, list: Build[], kind: ArtifactKind): Fact => {
  const { url, why } = fileOf(c, desk, list, kind);
  const label = `${c.k(ARTIFACT_LABEL[kind])}: ${c.k(fileDescription(kind, desk.autoPublish))}`;
  return url ? { label, value: url, kind: "link", shown: c.t("common.download") } : { label, value: why! };
};

/** What can be asked of our team: the upload key, and the iPhone file of each app once it was built. */
async function askable(c: Content, desk: Desk, seconds: SecondApp[]) {
  const apps: { variant: BuildVariant; name: string | null }[] = [{ variant: "app", name: null }, ...seconds.map((x) => ({ variant: x.variant, name: x.name }))];
  const lists = new Map(await Promise.all(apps.map(async (a) => [a.variant, await buildsOf(c, a.variant)] as const)));
  const wanted = apps.flatMap(({ variant, name }) =>
    (variant === "app" ? (["keystore", "ipa"] as const) : (["ipa"] as const)).map((kind) => ({
      variant,
      kind,
      value: `${variant}:${kind}`,
      label: name ? `${c.k(FILE_NAME[kind])} · ${name}` : c.k(FILE_NAME[kind]),
      text: c.k(fileDescription(kind, desk.autoPublish)),
      url: fileOf(c, desk, lists.get(variant)!, kind).url,
    })),
  );
  const requests = shownRequests(await c.store.listAppFileRequests(c.app.id, 50), c.app, c.now);
  return { wanted, requests, open: wanted.filter((f) => f.url !== null && !requests.some((r) => r.status !== "rejected" && r.variant === f.variant && r.kind === f.kind)) };
}

async function askSection(c: Content, desk: Desk, seconds: SecondApp[]): Promise<Section[]> {
  const { wanted, requests, open } = await askable(c, desk, seconds);
  if (!requests.length && !open.length) return [];
  const of = (r: (typeof requests)[number]) => wanted.find((f) => f.variant === r.variant && f.kind === r.kind);
  return [
    {
      title: c.t("builds.askTitle"),
      text: c.t("builds.askText"),
      facts: requests.map((r) => (r.status === "approved" ? linkTo(of(r)?.label ?? c.k(FILE_NAME[r.kind]), of(r)?.url) : null)),
      lines: requests.map((r) =>
        line(
          of(r)?.label ?? c.k(FILE_NAME[r.kind]),
          joined(c, [
            r.status === "pending" ? c.t("builds.askWaiting", { date: dayTime(c, r.askedAt)! }) : r.status === "approved" ? c.t("builds.askApproved", { date: dayTime(c, r.openUntil)! }) : c.t("builds.askRejected", { date: dayTime(c, r.answeredAt)! }),
            r.answer && c.t("builds.askAnswer", { answer: r.answer }),
          ]),
          r.status === "approved" ? {} : { status: pill(c.t(r.status === "pending" ? "builds.askWaitingPill" : "builds.askRejectedPill"), r.status === "pending" ? "warn" : "neutral") },
        ),
      ),
      actions: [
        open.length > 0 && {
          id: "ask-file",
          label: c.t("builds.askOpen"),
          fields: [
            field.select("file", c.t("builds.askWhich"), open.map((f) => ({ value: f.value, label: `${f.label}: ${f.text}` })), { required: true }),
            field.long("note", c.t("builds.askNote"), { max: NOTE_MAX }),
          ],
          values: { file: open[0]!.value, note: "" },
        },
      ],
    },
  ];
}

/** When a build was queued, started and finished, and how long it took. */
function times(c: Content, build: Build): Section {
  const took = formatDuration(build.startedAt, build.finishedAt ?? (build.status === "building" ? c.now : null));
  const made = PLATFORMS.filter((p) => build.stages[p] !== undefined && build.stages[p] !== "skipped");
  return {
    title: c.t("phonePublish.times"),
    facts: [
      fact(c.t("builds.queued"), dayTime(c, build.createdAt)),
      fact(c.t("builds.started"), dayTime(c, build.startedAt) ?? c.t("builds.notYet")),
      fact(c.t("builds.finished"), dayTime(c, build.finishedAt)),
      took ? fact(c.t(build.finishedAt ? "builds.took" : "builds.runningFor"), c.k(took)) : null,
      fact(c.t("phonePublish.platforms"), made.map((p) => (p === "android" ? "Android" : "iOS")).join(", ")),
      fact(c.t("builds.appVersion"), build.versionName),
    ],
  };
}

/** 138 Where the iPhone version stands with App Review. */
function appReview(c: Content, build: Build): Section | null {
  const stage = build.stages.app_review;
  const state = build.release?.appReview ?? null;
  if (build.status !== "ready" || !stage || stage === "skipped" || build.stages.upload_testflight !== "done") return null;
  if (stage === "done" && state?.submittedAt) return note(c.t(build.release?.iosPhased ? "builds.appReviewSentPhased" : "builds.appReviewSent", { date: dayTime(c, state.submittedAt)! }), "good");
  if (stage !== "pending") return null;
  const blocked = state?.state === "blocked";
  return note([c.k(APP_REVIEW_TEXT[state?.reason ?? "processing"]), blocked && state?.detail ? c.t("builds.appReviewDetail", { detail: state.detail }) : ""].filter(Boolean).join(" "), blocked ? "warn" : "info");
}

/** The row of a build: its number and version, its apps, when, how it went. */
function rowOf(c: Content, build: Build, more: { ok?: boolean; platforms?: readonly string[]; name?: string } = {}): Row {
  const made = more.platforms ?? PLATFORMS.filter((p) => build.stages[p] !== undefined && build.stages[p] !== "skipped");
  return {
    id: build.id,
    title: c.t("builds.buildTitle", { number: build.number, version: build.versionName }),
    subtitle: joined(c, [more.name, made.map((p) => (p === "android" ? "Android" : "iOS")).join(", "), dayTime(c, build.createdAt)]),
    status: more.ok === false ? pill(c.k(BUILD_STATUS_LABEL.failed), "danger") : buildStatus(c, build),
    filters: [variantOf(build)],
  };
}

const startFields = (c: Content, latest: Build | null, split: boolean): Pick<Action, "fields" | "values"> => ({
  fields: [
    field.text("versionName", c.t("builds.appVersion"), { required: true, max: 20 }),
    ...(split
      ? [
          field.select("only", c.t("phonePublish.whichApps"), [
            { value: "", label: c.t("phonePublish.bothApps") },
            { value: "android", label: c.t("builds.onlyAndroid") },
            { value: "ios", label: c.t("builds.onlyIphone") },
          ]),
        ]
      : []),
  ],
  values: { versionName: suggestedVersion(latest), ...(split ? { only: "" } : {}) },
});

/** The page's own answers after a build was queued again (`?queued=`, `?back=`). */
const queuedAgain = (action: Runs): Runs =>
  says(action, async (to, who) => {
    const number = inQuery(to, "queued");
    if (!number) return null;
    const back = inQuery(to, "back");
    const studioOnly = back !== null && !(await mayUseRegularEditor(who.deps.store, who.client, who.apps));
    return {
      ok: true,
      message: [who.t("builds.buildQueued", { number }), back ? who.t(!inQuery(to, "pages") ? "builds.wentBack" : studioOnly ? "builds.wentBackPagesStudio" : "builds.wentBackPages", { number: back }) : ""].filter(Boolean).join(" "),
    };
  });

const ofBuild: Act["data"] = async (c, id, _values, form) => {
  form.set("buildId", id);
};
const again: Act["data"] = async (c, id, _values, form) => {
  const build = await c.store.getBuild(id);
  if (!build || build.appId !== c.app.id) return;
  form.set("versionName", build.versionName);
  const only = buildOnly(build);
  if (only) form.set("only", only);
  if (variantOf(build) !== "app") form.set("variant", variantOf(build));
};

const builds: Collection = {
  id: "app-builds",
  icon: "build",
  group: "publishing",
  permission: "settings",
  modern: true,
  label: (c) => c.t("builds.title"),
  empty: (c) => `${c.t("builds.noBuilds")} ${c.t("builds.noBuildsText")}`,
  waits: async (c) => ((await c.store.listBuildsByApp(c.app.id, 1))[0]?.status === "failed" ? 1 : 0),
  filters: async (c) => {
    const seconds = await secondAppsOf(c, await deskOf(c));
    return seconds.length ? [{ value: "app", label: appName(c) }, ...seconds.map((x) => ({ value: x.variant, label: x.title }))] : [];
  },
  head: async (c) => {
    const desk = await deskOf(c);
    const { s } = desk;
    const [list, samples, apiProblem, seconds, ours, release] = await Promise.all([buildsOf(c, "app"), samplesLeft(c.store, c.app), failedApiCheck(c.store, c.app), secondAppsOf(c, desk), ourPagesOf(c), c.store.listReleases().then((all) => latestRelease(all))]);
    const lastReady = list.find((b) => b.status === "ready") ?? null;
    const checks = s.info ? await preflightChecks(preflightDeps(c.store), c.app, { ios: hasFeature(s.info, "ios"), autoPublish: desk.autoPublish }) : [];
    const links = liveStoreLinks(await c.store.getPublishingRequest(c.app.id));
    const onPlay = storeLinkFor(readyOf(list, "apk"), "android", links);
    const onApple = storeLinkFor(readyOf(list, "ipa"), "ios", links);
    const two = hasCourierJobs(c.app) ? await twoAppsOf(c.store, c.app, s.info) : null;
    const ipa = fileOf(c, desk, list, "ipa");
    const rule = iphoneRuleOf(c.app, s.info);
    const guides = STORE_GUIDES.map(([article, label]) => linkTo(c.t(label), ours(`/docs/${article}`)));
    const samplesAt = samples[0] ? SAMPLES_AT[samples[0].list] : null;
    return [
      { title: null, text: c.t("builds.intro", { app: appName(c), plan: s.plan ? c.k(planName(s.plan, s.plans)) : c.t("overview.noPlan") }) },
      ...(samples.length
        ? [{ title: null, tone: "warn" as const, text: words(c, "samples.stores", { count: samples.reduce((sum, l) => sum + l.count, 0) }) }, ...(samplesAt ? [{ title: null, lines: [line(c.t("samples.seeThem"), null, { to: { collection: samplesAt } })] }] : [])]
        : []),
      ...(desk.closed ? [note(desk.closed, desk.running ? "info" : "warn")] : []),
      ...(!desk.setupDone && !desk.licenseProblem ? [{ title: null, lines: [line(c.t("builds.continueSetup"), null, { to: placeOf(`/dashboard/setup?step=${nextStep(c.app, s.plan, s.plans) ?? "website"}`) })] }] : []),
      ...(s.held ? [note(c.t("phonePublish.trialBuilds"))] : []),
      ...(c.app.autoBuildDueAt && c.app.autoBuildDueAt > c.now && !desk.running ? [note(c.t("builds.autoWaiting", { time: dayTime(c, c.app.autoBuildDueAt)! }))] : []),
      ...(apiProblem ? [note(c.t("phonePublish.apiProblem", { body: c.k(apiProblem.body) }), "warn")] : []),
      ...(checks.length
        ? [
            {
              title: c.t("builds.checksTitle"),
              text: c.t("builds.checksText"),
              lines: checks.map((check) => line(c.k(renderCheck(check)), null, { status: pill(c.t(check.level === "error" ? "builds.checksFix" : "builds.checksWarning"), check.level === "error" ? "danger" : "neutral"), to: placeOf(check.link) })),
            },
          ]
        : []),
      ...(two || seconds.length
        ? [
            {
              title: two ? c.t("builds.twoAppsTitle") : c.t("phonePublish.secondApps"),
              text: two ? c.t(two.role === "driver" ? "builds.twoAppsDriver" : "builds.twoAppsCourier") : null,
              lines: [
                ...(two
                  ? [
                      line(two.customers.name || appName(c), joined(c, [c.t(two.role === "driver" ? "builds.ridersApp" : "builds.customersApp"), c.t("builds.appIds", { android: two.customers.android, ios: two.customers.ios })]), {
                        status: two.customers.latest ? buildStatus(c, two.customers.latest) : null,
                        to: { collection: "store-listing" },
                      }),
                    ]
                  : []),
                ...seconds.map((x) => line(x.name, x.title, { to: { collection: "app-second-apps", item: x.variant }, status: x.onPlan ? null : pill(c.t("common.off"), "neutral") })),
                ...(two ? [line(c.t("builds.reviewNotesBoth"), null, { to: { collection: "store-review" } })] : []),
              ],
            },
            ...(two?.before ? [note(c.t(two.role === "driver" ? "rides.driverAppBefore" : "delivery.courierAppBefore", { name: two.second.name }))] : []),
          ]
        : []),
      {
        title: lastReady ? c.t("builds.filesFrom", { number: lastReady.number, version: lastReady.versionName }) : c.t("builds.filesLatest"),
        text: lastReady ? c.t("phonePublish.fileSteps") : c.t("builds.filesAppear"),
        facts: [
          ...(onPlay ? [linkTo(`Google Play: ${c.t("builds.onGooglePlay")}`, onPlay)] : lastReady ? [fileFact(c, desk, list, "apk"), fileFact(c, desk, list, "aab")] : []),
          ...(onApple ? [linkTo(`App Store: ${c.t("builds.onAppStore")}`, onApple)] : lastReady && ipa.why ? [fact(c.k(ARTIFACT_LABEL.ipa), ipa.why)] : []),
          usesPlugin(c.app)
            ? release && s.state === "active"
              ? linkTo(`${c.t("builds.plugin")}: ${c.t("yalla.version", { version: release.version })}`, pluginDownloadUrl(release, 10 * 60))
              : fact(c.t("builds.plugin"), release ? c.t("builds.pluginActive") : c.t("builds.noRelease"))
            : null,
          ...(onPlay || !lastReady ? [] : [fileFact(c, desk, list, "store_assets")]),
        ],
      },
      ...(lastReady ? await askSection(c, desk, seconds) : []),
      ...(s.info && !hasFeature(s.info, "auto_rebuild") && list.length ? [{ title: c.t("builds.autoRebuilds"), text: c.t("builds.autoRebuildsText") }] : []),
      ...(guides.some(Boolean) ? [{ title: c.t("builds.guides"), facts: guides }] : []),
      ...(rule ? [{ title: c.t("builds.iphoneRules"), text: c.k(rule) }] : []),
      ...(list.length ? [{ title: c.t("builds.history"), text: c.t("builds.historyText") }] : []),
    ];
  },
  tools: async (c) => {
    const desk = await deskOf(c);
    if (desk.closed) return [];
    const latest = (await buildsOf(c, "app"))[0] ?? null;
    return [{ id: "start", label: c.t("builds.startNew"), tone: "primary", ...startFields(c, latest, iosBuildAvailable(c.app, desk.s.info)) }];
  },
  list: async (c) => {
    const [list, seconds] = await Promise.all([buildsOf(c, "app"), deskOf(c).then((desk) => secondAppsOf(c, desk))]);
    const { rows, earlier } = buildHistory(list, c.now);
    // The latest first, then the last that worked and failed for each app, then the ones to go back to.
    const shown = [
      ...(list[0] ? [rowOf(c, list[0])] : []),
      ...rows.map((r) => rowOf(c, r.build, { ok: r.ok, platforms: r.platforms })),
      ...earlier.map((b) => rowOf(c, b, { platforms: PLATFORMS.filter((p) => resultFor(b, p) === "made") })),
      ...(await Promise.all(seconds.map(async (x) => (await buildsOf(c, x.variant)).slice(0, 1).map((b) => rowOf(c, b, { name: x.title }))))).flat(),
    ];
    return shown.filter((r, i) => shown.findIndex((other) => other.id === r.id) === i);
  },
  detail: async (c, id) => {
    const build = await c.store.getBuild(id);
    if (!build || build.appId !== c.app.id) return null;
    const desk = await deskOf(c);
    const variant = variantOf(build);
    const [list, second] = await Promise.all([buildsOf(c, variant), variant === "app" ? null : secondAppsOf(c, desk).then((all) => all.find((x) => x.variant === variant) ?? null)]);
    const latest = list[0]?.id === build.id;
    const stalled = isStalled(build, c.now);
    const onPlan = variant === "app" || Boolean(second?.onPlan);
    const why = failureExplanation(build);
    const fix = placeOf(why?.link);
    const remake = variant === "app" && build.status === "ready" && Boolean(build.sourceCommit) && !desk.licenseProblem && !desk.running;
    const partly = Object.values(build.stages).includes("failed");
    return {
      title: c.t("builds.buildTitle", { number: build.number, version: build.versionName }),
      subtitle: joined(c, [second?.title, c.t("builds.versionCode", { code: build.versionCode })]),
      status: buildStatus(c, build),
      actions: [
        ...(latest && (build.status === "failed" || stalled) && !desk.licenseProblem && desk.setupDone && onPlan ? [{ id: "retry", label: c.t("builds.tryAgain"), tone: "primary" as const, confirm: c.t("builds.retryLine") }] : []),
        ...(latest && variant === "app" && iphoneOnlyAgain(build, { canStart: !desk.closed, iosAvailable: iosBuildAvailable(c.app, desk.s.info) }) ? [{ id: "iphone", label: c.t("builds.onlyIphone"), tone: "primary" as const }] : []),
        ...(remake ? [{ id: "rebuild", label: c.t("builds.rebuild"), confirm: c.t("builds.rebuildLabel", { number: build.number }) }] : []),
        ...(remake && !latest ? [{ id: "go-back", label: c.t("builds.goBack"), confirm: c.t("builds.goBackLabel", { number: build.number }) }] : []),
      ],
      sections: [
        ...(build.status === "queued" || build.status === "building" ? [note(c.k(statusExplanation(build, c.now)), stalled ? "warn" : "info")] : []),
        ...(build.status === "failed" ? [note(latest && onPlan ? words(c, "builds.failedNotice", { reason: c.k(failureReason(build)) }) : c.k(failureReason(build)), "bad")] : []),
        ...(build.status === "ready" && build.message ? [note(c.k(build.message), partly ? "warn" : "info")] : []),
        ...(build.status === "ready" && why ? [note(c.k(why.text), "warn")] : []),
        ...(fix ? [{ title: null, lines: [line(c.t("builds.checksFix"), null, { to: fix })] }] : []),
        ...[appReview(c, build)].filter((x): x is Section => x !== null),
        { title: c.t("phonePublish.steps"), lines: STAGES.filter(([key]) => build.stages[key] !== undefined && build.stages[key] !== "skipped").map(([key, label]): Line => ({ title: c.t(label), status: pill(c.t(STAGE_STATE[build.stages[key]!][0]).replace(/[()]/g, "").trim(), STAGE_STATE[build.stages[key]!][1]) })) },
        times(c, build),
        ...(build.rebuildOf ? [{ title: null, text: c.t("builds.rebuildOf", { number: build.rebuildOf }) }] : []),
        ...(build.release?.filesRemovedAt ? [{ title: null, text: c.t("builds.filesRemoved", { date: dayTime(c, build.release.filesRemovedAt)! }) }] : []),
        ...(list.find((b) => b.status === "ready")?.id === build.id && variant === "app" ? [{ title: c.t("phonePublish.files"), text: c.t("phonePublish.fileSteps"), facts: (["apk", "aab"] as const).map((kind) => fileFact(c, desk, list, kind)) }] : []),
        ...(clientSeesFailureLog(build) && build.failure?.log ? [{ title: c.t("builds.failureLog"), text: `${c.t("builds.failureLogText")}\n\n${build.failure.log}` }] : []),
      ],
      children: second ? [{ collection: "app-second-apps", label: second.title, to: { collection: "app-second-apps", item: variant } }] : [],
    };
  },
  acts: {
    start: { action: saves(startBuildAction) },
    "ask-file": { action: says(saves(askForFileAction), (to, who) => (inQuery(to, "asked") === "1" ? { ok: true, message: who.t("builds.askSent") } : null)) },
    retry: { action: queuedAgain(saves(retryBuildAction)), data: again },
    iphone: {
      action: queuedAgain(saves(retryBuildAction)),
      data: async (c, id, values, form, more) => {
        await again(c, id, values, form, more);
        form.set("only", "ios");
      },
    },
    rebuild: { action: queuedAgain(saves(rebuildBuildAction)), data: ofBuild },
    "go-back": { action: queuedAgain(saves(goBackToBuildAction)), data: ofBuild },
  },
};

/** The couriers', drivers', vendors' or staff's own app: what it is, its notifications, its builds and files. */
const seconds: Collection = {
  id: "app-second-apps",
  icon: "devices",
  group: "publishing",
  permission: "settings",
  modern: true,
  listed: false,
  has: (app) => hasCourierJobs(app) || hasStaffApp(app),
  label: (c) => c.t("phonePublish.secondApps"),
  list: async (c) => (await secondAppsOf(c, await deskOf(c))).map((x) => ({ id: x.variant, title: x.name, subtitle: x.title })),
  detail: async (c, id) => {
    const desk = await deskOf(c);
    const x = (await secondAppsOf(c, desk)).find((one) => one.variant === id);
    if (!x) return null;
    const list = await buildsOf(c, x.variant);
    const latest = list[0] ?? null;
    const closed = desk.closed ?? (x.onPlan ? null : x.off);
    return {
      title: x.name,
      subtitle: x.title,
      status: latest ? buildStatus(c, latest) : null,
      actions: closed ? [] : [{ id: "start", label: x.start, tone: "primary", ...startFields(c, latest, false) }],
      sections: [
        { title: null, text: x.text },
        ...(closed ? [note(closed, desk.running ? "info" : "warn")] : []),
        { title: null, lines: x.firebase.map((f) => line(f.text, null, { status: f.ok ? pill(c.t("publishing.ready.stateOk"), "success") : null })) },
        latest ? { title: x.latest, lines: [{ title: c.t("builds.buildTitle", { number: latest.number, version: latest.versionName }), detail: dayTime(c, latest.createdAt), status: buildStatus(c, latest), to: { collection: "app-builds", item: latest.id } }] } : { title: null, text: x.none },
        ...(list.some((b) => b.status === "ready") ? [{ title: x.files, text: c.t("phonePublish.fileSteps"), facts: (["apk", "aab"] as const).map((kind) => fileFact(c, desk, list, kind)) }] : []),
        ...(x.variant === "courier" ? [{ title: null, text: c.t(secondAppRoleOf(c.app) === "driver" ? "builds.secondListingDriver" : "builds.secondListingCourier") }] : []),
      ],
    };
  },
  acts: { start: { action: saves(startBuildAction), data: (_c, id, _values, form) => form.set("variant", SECONDS.includes(id as Second) ? id : "courier") } },
};

export const BUILDS: Collection[] = [builds, seconds];
