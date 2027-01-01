import { saveAppHealthAction } from "@/app/actions/app-links";
import { setGuideAction } from "@/app/actions/guide";
import { removeAllSamplesAction } from "@/app/actions/samples";
import type { DashKey } from "@/i18n/dashboard";
import { firstAppGuide, type GuideStep } from "../../../app/first-app";
import { usesPlugin } from "../../../app/label";
import type { Problem } from "../../../app/problems";
import { appProblems } from "../../../app/problems-load";
import { stepStatus, STEP_LABEL, type SetupStep } from "../../../app/setup";
import { siteMatch } from "../../../app/site-match";
import { isInProgress } from "../../../builds/view";
import { paymentsSetUp } from "../../../catalog/settings";
import { stabilityOf } from "../../../crashes/service";
import type { CrashIssue, PublishingStore } from "../../../data/types";
import { hasFeature } from "../../../plans";
import { readiness } from "../../../publishing/readiness";
import { isLiveSomewhere, STORE_TITLE } from "../../../publishing/steps";
import { samplesLeft } from "../../../samples/lists";
import { count, day, fact, field, saves } from "../build";
import type { Collection, Content, Section } from "../types";
import { appName, inQuery, line, note, pill, placeOf, SAMPLES_AT, says, standingOf, words } from "./your-parts";

/**
 * 326 The app's health: how often it crashes and its most frequent problems
 * (app/dashboard/stability), and what needs the owner now with the guide
 * through the first app (the dashboard's overview).
 */

const GOOD = 99;

const stability: Collection = {
  id: "app-stability",
  icon: "monitoring",
  group: "publishing",
  permission: "settings",
  modern: true,
  single: true,
  label: (c) => c.t("health.stability"),
  head: async (c) => {
    const s = await stabilityOf(c.store, c.app.id, c.now);
    const off = c.app.crashReports === false;
    const known = !off && s.crashFree !== null;
    const problems = { collection: "crash-reports" };
    return [
      { title: null, text: c.t("health.stabilityText", { app: appName(c) }) },
      {
        title: null,
        tiles: [
          {
            label: c.t("health.crashFree"),
            value: known ? c.t("health.percent", { percent: count(c, s.crashFree!) }) : "—",
            detail: off ? c.t("health.offTitle") : s.crashFree === null ? c.t("health.noDataTitle") : c.t(s.crashFree >= GOOD ? "health.good" : "health.couldBeBetter"),
            tone: known ? (s.crashFree! >= GOOD ? "good" : "warn") : "neutral",
          },
          { label: c.t("health.problems"), value: count(c, s.open), tone: s.open ? "warn" : "good", to: problems },
          { label: c.t("health.sessionsLabel"), value: count(c, s.sessions) },
        ],
      },
      off ? note(c.t("health.offText"), "warn") : s.crashFree === null ? note(c.t("health.noData")) : note([c.t("health.sessions", { count: s.sessions }), s.top.length ? c.t("health.teamFixes") : ""].filter(Boolean).join(" "), "good"),
      { title: null, lines: [line(c.t("health.frequent"), s.top.length ? null : c.t("health.noProblems"), { to: problems })] },
    ];
  },
  form: async (c) => ({
    values: { reviewPrompt: c.app.reviewPrompt !== false ? "on" : "", crashReports: c.app.crashReports !== false ? "on" : "" },
    fields: [field.switch("reviewPrompt", c.t("health.askRating"), { section: c.t("health.switches"), hint: c.t("health.askRatingText") }), field.switch("crashReports", c.t("health.crashReports"), { hint: c.t("health.crashReportsText") })],
  }),
  save: { action: saves(saveAppHealthAction) },
};

const issueLine = (c: Content, issue: CrashIssue) => c.t("health.issueLine", { count: issue.count, date: day(c, issue.lastSeenAt)!, version: issue.versions.at(-1) ?? "" });

const crashes: Collection = {
  id: "crash-reports",
  icon: "bug_report",
  group: "publishing",
  permission: "settings",
  modern: true,
  listed: false,
  label: (c) => c.t("health.frequent"),
  empty: (c) => c.t("health.noProblems"),
  list: async (c) => (await stabilityOf(c.store, c.app.id, c.now)).top.map((issue) => ({ id: issue.id, title: issue.title, subtitle: issueLine(c, issue) })),
  detail: async (c, id) => {
    const issue = (await stabilityOf(c.store, c.app.id, c.now)).top.find((x) => x.id === id);
    if (!issue) return null;
    return {
      title: issue.title,
      subtitle: issueLine(c, issue),
      sections: [
        {
          title: c.t("health.colProblem"),
          facts: [
            fact(c.t("health.colTimes"), count(c, issue.count)),
            fact(c.t("health.firstSeen"), day(c, issue.firstSeenAt)),
            fact(c.t("health.lastSeen"), day(c, issue.lastSeenAt)),
            fact(c.t("health.versions"), issue.versions.join(", ")),
            fact(c.t("health.screen"), issue.screen),
            fact(c.t("health.lastPhone"), issue.lastOs),
          ],
        },
        note(c.t("health.teamFixes"), "good"),
      ],
    };
  },
};

/** 93.3 A problem in a sentence, as the overview words it. */
function sentence(c: Content, p: Problem): string {
  switch (p.kind) {
    case "integration":
      return c.t("overview.problemIntegration", { name: c.t(`integrations.names.${p.subject}` as DashKey) });
    case "build":
      return c.t("overview.problemBuild", { number: p.subject });
    case "build_stalled":
      return c.t("overview.problemBuildStalled", { number: p.subject });
    case "rejected":
      return c.t("overview.problemRejected", { store: STORE_TITLE[p.subject as PublishingStore] });
    case "store_checks":
      return c.t("overview.guideReadyMissing", { count: Number(p.subject) });
    case "crashes":
      return c.t("overview.problemCrashes", { percent: count(c, Number(p.subject)) });
  }
}

const GUIDE = { activate: "overview.guideActivate", build: "overview.guideBuild", ready: "overview.guideReady", live: "overview.guideLive" } as const;
const GUIDE_STATE = { done: ["overview.stepDone", "success"], next: ["overview.stepNext", "warn"], waiting: ["overview.guideWaiting", "info"], todo: ["overview.stepTodo", "neutral"] } as const;

/** What a step of the guide says under its name. */
function guideLine(c: Content, s: GuideStep): string {
  if (s.key === "activate") return c.t("overview.guideActivateText");
  if (s.key === "build") return c.t(s.state === "waiting" ? "overview.guideBuildWaiting" : "overview.guideBuildText");
  if (s.key === "ready") return s.missing === undefined ? c.t("overview.guideReadyChoose") : s.missing ? c.t("overview.guideReadyMissing", { count: s.missing }) : c.t("overview.guideReadyAll");
  if (s.key === "live") return c.t(s.state === "done" ? "overview.guideLiveDone" : s.state === "waiting" ? "overview.guideLiveManaged" : "overview.guideLiveSelf");
  return c.t("overview.guideStepText");
}

/** 93.1 From setup to the stores, one step at a time. */
async function guideOf(c: Content) {
  const { app, store } = c;
  const s = await standingOf(c);
  const [builds, request] = await Promise.all([store.listBuildsByApp(app.id, 10), app.publishingMode ? store.getPublishingRequest(app.id) : null]);
  return firstAppGuide({
    status: stepStatus(app, s.plan, s.plans),
    state: s.state,
    building: isInProgress(builds[0] ?? null, c.now),
    built: builds.some((b) => b.status === "ready"),
    ready: app.publishingMode
      ? readiness({ app, listing: app.publishingMode === "managed" ? (request?.listing ?? null) : null, ios: hasFeature(s.info, "ios"), plan: s.info, managed: app.publishingMode === "managed", platformUrl: c.owner.deps.baseUrl })
      : null,
    publishingMode: app.publishingMode,
    live: request !== null && isLiveSomewhere(request),
  });
}

const needs: Collection = {
  id: "app-needs",
  icon: "checklist",
  group: "publishing",
  permission: "settings",
  modern: true,
  page: true,
  label: (c) => c.t("phonePublish.overview"),
  waits: async (c) => (await appProblems(c.app)).length,
  detail: async (c) => {
    const { app, store } = c;
    const [problems, guide, samples, license] = await Promise.all([appProblems(app), guideOf(c), samplesLeft(store, app), store.getLicenseForApp(app.clientId, app.id)]);
    const activation = license && usesPlugin(app) ? await store.getActivation(license.id) : null;
    const site = activation && app.backend === "wordpress" ? siteMatch(app, activation) : null;
    const samplesAt = samples[0] ? SAMPLES_AT[samples[0].list] : null;
    const hidden = Boolean(app.guideHiddenAt);
    return {
      title: appName(c),
      sections: [
        problems.length
          ? { title: c.t("overview.problemsTitle"), tone: "bad" as const, lines: problems.map((p) => line(sentence(c, p), null, { status: pill(c.t("overview.problemFix"), "danger"), to: placeOf(p.href) })) }
          : note(c.t("phonePublish.allGood"), "good"),
        ...(app.connector?.kind === "catalog" && !paymentsSetUp(app) ? [note(words(c, "overview.noPayments"), "warn"), { title: null, lines: [line(c.k("Payments"), null, { to: { collection: "ways-to-pay" } })] }] : []),
        ...(site?.warning ? [note([c.k(site.warning), site.suggestion ? c.k(site.suggestion) : ""].filter(Boolean).join(" "), "warn")] : []),
        ...(samples.length
          ? [
              {
                title: c.t("samples.allTitle", { count: samples.reduce((sum, l) => sum + l.count, 0) }),
                text: c.t("samples.allText"),
                lines: samplesAt ? [line(c.t("samples.seeThem"), null, { to: { collection: samplesAt } })] : [],
                actions: [{ id: "samples", label: c.t("samples.removeEverything"), tone: "danger", confirm: c.t("samples.askText") }],
              } satisfies Section,
            ]
          : []),
        ...(guide.complete
          ? []
          : hidden
            ? [{ title: c.t("overview.guideTitle"), actions: [{ id: "guide-show", label: c.t("overview.guideShow") }] }]
            : [
                {
                  title: c.t("overview.guideTitle"),
                  text: `${c.t("overview.guideIntro")} ${c.t("overview.guideDone", { done: guide.done, total: guide.total })}`,
                  lines: guide.steps.map((s, i) =>
                    line(`${i + 1}. ${s.key in GUIDE ? c.t(GUIDE[s.key as keyof typeof GUIDE]) : c.k(STEP_LABEL[s.key as SetupStep])}`, s.state === "done" && s.key !== "live" && s.key !== "ready" ? null : guideLine(c, s), {
                      status: pill(c.t(GUIDE_STATE[s.state][0]).replace(/[()]/g, "").trim(), GUIDE_STATE[s.state][1]),
                      to: s.state === "done" ? undefined : placeOf(s.href),
                    }),
                  ),
                  actions: [{ id: "guide-hide", label: c.t("overview.guideHide") }],
                } satisfies Section,
              ]),
      ],
    };
  },
  acts: {
    // Both go back to the overview, which the phone takes for a way out.
    "guide-hide": { action: says(setGuideAction, () => ({ ok: true })), data: (_c, _id, _values, form) => form.set("guide", "hide") },
    "guide-show": { action: says(setGuideAction, () => ({ ok: true })), data: (_c, _id, _values, form) => form.set("guide", "show") },
    samples: {
      action: says(removeAllSamplesAction, (to, who) => {
        const gone = Number(inQuery(to, "samplesRemoved")?.split(".")[1]);
        return { ok: true, ...(Number.isSafeInteger(gone) ? { message: who.t("samples.removed", { count: gone }) } : {}) };
      }),
      data: (_c, _id, _values, form) => form.set("back", "/dashboard"),
    },
  },
};

export const HEALTH: Collection[] = [needs, stability, crashes];
