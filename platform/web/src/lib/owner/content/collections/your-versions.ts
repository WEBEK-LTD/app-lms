import { changeRolloutAction, saveStagedReleaseAction, saveVersionsAction } from "@/app/actions/dashboard";
import { LANG_INFO } from "@/i18n/config";
import { refreshVisitedDays } from "../../../analytics/aggregate";
import { dayOf } from "../../../analytics/days";
import { appZone } from "../../../analytics/zone";
import { versionsInUse } from "../../../builds/go-back";
import { hasFeature } from "../../../plans";
import { FIRST_SHARES, nextFraction } from "../../../publishing/rollout";
import { count, field, saves } from "../build";
import type { Act, Action, Collection, Content, Section } from "../types";
import { note, pill, standingOf } from "./your-parts";

/**
 * 326 The same page's "How updates reach people": who gets a new version
 * first, the release in progress on each store, and the versions people may
 * still use, with the ones in use.
 */

type Store = "android" | "ios";
type Step = "continue" | "stop" | "resume" | "complete";
const STEPS: readonly Step[] = ["continue", "stop", "resume", "complete"];
const percent = (fraction: number) => Math.round(fraction * 100);

/** The release in progress on a store, and what can be done with it. */
function rollout(c: Content, store: Store): Section | null {
  const android = c.app.rollout?.android;
  const ios = c.app.rollout?.ios;
  let text: string;
  let halted: boolean;
  if (store === "android") {
    if (!android || android.status === "completed") return null;
    halted = android.status === "halted";
    text = c.t(halted ? "builds.rolloutAndroidHalted" : "builds.rolloutAndroid", { version: android.versionName, percent: percent(android.fraction) });
  } else {
    if (!ios || ios.state === "COMPLETE") return null;
    halted = ios.state === "PAUSED";
    text = c.t(halted ? "builds.rolloutIosPaused" : "builds.rolloutIos", { version: ios.versionName });
  }
  const button = (step: Step, label: string, more: Partial<Action> = {}): Action => ({ id: `${store}-${step}`, label, ...more });
  const everyone = button("complete", c.t("builds.rolloutEveryone"), { confirm: c.t("phonePublish.askEveryone") });
  return {
    title: store === "android" ? "Google Play" : "App Store",
    text,
    actions: halted
      ? [button("resume", c.t("builds.rolloutResume"), { tone: "primary" }), everyone]
      : [
          store === "android" && android ? button("continue", c.t("builds.rolloutContinue", { percent: percent(nextFraction(android.fraction)) }), { tone: "primary" }) : null,
          button("stop", c.t(store === "android" ? "builds.rolloutStop" : "builds.rolloutPause"), { tone: "danger", confirm: c.t("phonePublish.askStop") }),
          everyone,
        ],
  };
}

const rolloutActs = (): Record<string, Act> =>
  Object.fromEntries(
    (["android", "ios"] as const).flatMap((store) =>
      STEPS.map((step): [string, Act] => [
        `${store}-${step}`,
        {
          action: saves(changeRolloutAction),
          data: (_c, _id, _values, form) => {
            form.set("store", store);
            form.set("action", step);
          },
        },
      ]),
    ),
  );

const versions: Collection = {
  id: "app-versions",
  icon: "upgrade",
  group: "publishing",
  permission: "settings",
  modern: true,
  page: true,
  label: (c) => c.t("phonePublish.versions"),
  detail: async (c) => {
    const s = await standingOf(c);
    const autoPublish = hasFeature(s.info, "auto_publish") && !s.held;
    const zone = await appZone(c.store, c.app);
    await refreshVisitedDays(c.store, c.app.id, c.now, zone);
    const inUse = await versionsInUse(c.store, c.app, dayOf(c.now, zone));
    const staged = c.app.stagedRelease;
    const first = staged?.androidInternal ? "internal" : staged?.androidPercent == null ? "" : String(staged.androidPercent);
    const shares = [
      { value: "", label: c.t("builds.stagedAndroidEveryone") },
      ...FIRST_SHARES.map((share) => ({ value: String(share), label: c.t("builds.stagedAndroidShare", { percent: share }) })),
      { value: "internal", label: c.t("builds.stagedAndroidInternal") },
    ];
    const notSet = c.t("studioPage.notSet");
    return {
      title: c.t("builds.settings"),
      sections: [
        ...(autoPublish
          ? [
              {
                title: c.t("builds.stagedTitle"),
                text: `${c.t("builds.stagedText")} ${c.t("builds.stagedDefault")}`,
                facts: [
                  { label: c.t("builds.stagedAndroid"), value: shares.find((x) => x.value === first)?.label ?? first },
                  { label: c.t("builds.stagedIos"), value: c.t(staged?.iosPhased ? "common.on" : "common.off") },
                ],
                actions: [
                  {
                    id: "staged",
                    label: c.t("phonePublish.changeStages"),
                    fields: [field.select("androidPercent", c.t("builds.stagedAndroid"), shares, { hint: c.t("builds.stagedAndroidHint") }), field.switch("iosPhased", c.t("builds.stagedIos"), { hint: c.t("builds.stagedIosHint") })],
                    values: { androidPercent: first, iosPhased: staged?.iosPhased ? "on" : "" },
                  },
                ],
              } satisfies Section,
              ...[rollout(c, "android"), rollout(c, "ios")].filter((x): x is Section => x !== null),
            ]
          : []),
        {
          title: c.t("builds.versionsTitle"),
          text: c.t("builds.versionsText"),
          facts: [
            { label: c.t("builds.minVersion"), value: c.app.minVersion ?? notSet },
            { label: c.t("builds.recommendedVersion"), value: c.app.recommendedVersion ?? notSet },
          ],
          actions: [
            {
              id: "versions",
              label: c.t("phonePublish.changeVersions"),
              fields: [field.text("minVersion", c.t("builds.minVersion"), { max: 20, hint: `${c.t("builds.minVersionHint")} (1.4.0)` }), field.text("recommendedVersion", c.t("builds.recommendedVersion"), { max: 20, hint: c.t("builds.recommendedVersionHint") })],
              values: { minVersion: c.app.minVersion ?? "", recommendedVersion: c.app.recommendedVersion ?? "" },
            },
          ],
        },
        inUse.length
          ? {
              title: c.t("builds.inUse"),
              chart: { kind: "bars", labels: inUse.map((v) => (v.version === "unknown" ? c.t("builds.inUseUnknown") : v.version)), series: [{ name: c.t("builds.inUsePhones"), values: inUse.map((v) => v.phones) }] },
              lines: inUse.map((v) => ({
                title: v.version === "unknown" ? c.t("builds.inUseUnknown") : v.version,
                detail: `${c.t("builds.inUsePhones")}: ${count(c, v.phones)}`,
                amount: v.share.toLocaleString(LANG_INFO[c.lang].intl, { style: "percent", maximumFractionDigits: 0 }),
                status: v.belowMinimum ? pill(c.t("builds.inUseBelow"), "danger") : null,
              })),
            }
          : note(c.t("builds.inUseNone"), "neutral", c.t("builds.inUse")),
      ],
    };
  },
  acts: { staged: { action: saves(saveStagedReleaseAction) }, versions: { action: saves(saveVersionsAction) }, ...rolloutActs() },
};

export const VERSIONS: Collection[] = [versions];
