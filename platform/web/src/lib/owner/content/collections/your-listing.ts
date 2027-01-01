import { makeScreenshotsAgainAction, removeAutoShotAction, replaceAutoShotAction, saveListingAction, uploadAssetAction, type AutoShotResult } from "@/app/actions/dashboard";
import type { DashKey } from "@/i18n/dashboard";
import { DEVICE_SIZES, parseShotKey, SCREENS, SHOT_DEVICES, shotKey } from "../../../app/auto-screenshots";
import { activeApp, shotLanguagesFor, shotsReady } from "../../../app/auto-screenshots-jobs";
import { wordsOf } from "../../../app/kinds";
import { listingLanguages, translationField } from "../../../app/listing-languages";
import type { App, AssetKind, ShotDevice, ShotScreen } from "../../../data/types";
import type { FormState } from "../../../forms";
import { appLanguageName } from "../../../i18n/language-names";
import { SCREENSHOT_LIMITS } from "../../../store-files";
import type { OwnerContext } from "../../http";
import { dayTime, field, joined, pictures, section } from "../build";
import type { Collection, Content, Field, Row, Section } from "../types";
import { inQuery, line, note, pill, says } from "./your-parts";

/**
 * 326 The stores' page of the app (Setup's Store listing step): its texts in
 * every language, its screenshots, and the set Yallapp makes from the app,
 * each one seen, replaced or left out.
 */

interface Shots {
  device: ShotDevice;
  kind: AssetKind;
  /** The dashboard form's own name for the kept ones. */
  ids: string;
  /** The saved ones on the phone, and the files added to them. */
  field: string;
  label: DashKey;
  hint: DashKey;
  saved: (app: App) => string[];
}

const SHOTS: readonly Shots[] = [
  { device: "phone", kind: "play_screenshot", ids: "playScreenshotIds", field: "playShots", label: "setup.playShots", hint: "setup.playShotsHint", saved: (app) => app.phoneScreenshotIds },
  { device: "iphone", kind: "ios_screenshot", ids: "iosScreenshotIds", field: "iphoneShots", label: "setup.iphoneShots", hint: "setup.iphoneShotsHint", saved: (app) => app.iphoneScreenshotIds },
  { device: "tablet", kind: "tablet_screenshot", ids: "tabletScreenshotIds", field: "tabletShots", label: "setup.tabletShots", hint: "setup.tabletShotsHint", saved: (app) => app.tabletScreenshotIds ?? [] },
  { device: "ipad", kind: "ipad_screenshot", ids: "ipadScreenshotIds", field: "ipadShots", label: "setup.ipadShots", hint: "setup.ipadShotsHint", saved: (app) => app.ipadScreenshotIds ?? [] },
];
/** Files chosen in one save for each device (the stores ask Google Play for two at least). */
const ADDED = [1, 2, 3] as const;
const IMAGES = [".png", ".jpg", ".jpeg"];
const MAX_MB = 5;

/** Uploads the files added, each checked for its store as the dashboard's upload does, then saves the listing with them. */
const saveListing = async (data: FormData): Promise<FormState> => {
  for (const s of SHOTS) {
    for (const n of ADDED) {
      const name = `${s.field}${n}`;
      const file = data.get(name);
      data.delete(name);
      if (!(file instanceof File) || !file.size) continue;
      const upload = new FormData();
      upload.set("kind", s.kind);
      upload.set("file", file);
      const result = await uploadAssetAction(upload);
      if (!result.ok || !result.id) return { errors: { [name]: result.error ?? "The upload failed. Try again." } };
      data.append(s.ids, result.id);
    }
  }
  const state = await saveListingAction({}, data);
  if (!state.errors) return state;
  // What is wrong with a list of screenshots shows beside the place to add one.
  const errors = Object.fromEntries(Object.entries(state.errors).map(([name, text]) => [SHOTS.find((s) => s.ids === name)?.field.concat("1") ?? name, text]));
  return { ...state, errors };
};

/** The set made from the app, as the dashboard's listing step reads it. */
async function setOf(c: Content) {
  const auto = c.app.autoScreenshots;
  const making = auto?.state === "queued" || auto?.state === "running";
  const [languages, ready, active] = await Promise.all([shotLanguagesFor(c.store, c.app), shotsReady(c.store, c.app), activeApp(c.store, c.app, c.now)]);
  const text = making
    ? c.t("autoShots.making")
    : auto?.state === "failed"
      ? auto.message
        ? c.t("autoShots.failed", { message: c.k(auto.message) })
        : c.t("autoShots.failedPlain")
      : !ready
        ? c.t("autoShots.notReady")
        : !active
          ? c.t("autoShots.inactive")
          : auto?.madeAt
            ? c.t("autoShots.madeOn", { date: dayTime(c, auto.madeAt)! })
            : c.t("autoShots.soon");
  return { auto, languages, text, tone: auto?.state === "failed" ? ("warn" as const) : ("info" as const), again: Boolean(auto?.on) && !making && ready && active };
}

const DEVICE: Record<ShotDevice, DashKey> = { phone: "autoShots.devicePhone", tablet: "autoShots.deviceTablet", iphone: "autoShots.deviceIphone", ipad: "autoShots.deviceIpad" };
const SCREEN: Record<ShotScreen, DashKey> = { home: "autoShots.screenHome", list: "autoShots.screenList", item: "autoShots.screenItem", cart: "autoShots.screenCart", account: "autoShots.screenAccount" };
/** A place of the set in an address. */
const idOfKey = (key: string) => key.replaceAll(":", ".");
const keyOfId = (id: string) => id.replaceAll(".", ":");

const answered = (result: AutoShotResult, who: OwnerContext, done: string | null): FormState => (result.ok ? { ok: true, ...(done ? { message: done } : {}) } : { message: result.known ? result.error : who.t(`autoShots.${result.error}` as DashKey) });

const listing: Collection = {
  id: "store-listing",
  icon: "article",
  group: "publishing",
  permission: "settings",
  modern: true,
  single: true,
  label: (c) => c.t("setup.listing"),
  head: async (c) => {
    if (!c.app.autoScreenshots?.on) return [];
    const set = await setOf(c);
    return [note(set.text, set.tone, c.t("phonePublish.shotsSet")), { title: null, lines: [line(c.t("phonePublish.shotsSet"), c.t("phonePublish.shotsSetText"), { to: { collection: "store-screenshots" } })] }];
  },
  form: async (c) => {
    const { app } = c;
    const langs = await listingLanguages(c.store, app);
    const all = [langs.main, ...langs.others];
    const name = (code: string) => appLanguageName(code, c.lang);
    const saved = new Map((app.listingTranslations ?? []).map((x) => [x.language, x]));
    const framed = { field: "frameScreenshots", is: ["on"] };
    const own = { field: "autoScreenshots", is: [""] };
    // The website's fields of the other languages follow the listing's own language.
    const translated = (code: string): Field[] => {
      const shown = { field: "listingLanguage", is: all.filter((x) => x !== code) };
      const of = (part: "storeTitle" | "shortDescription" | "fullDescription" | "captions") => translationField(code, part);
      return section(c.t("setup.translationIn", { language: name(code) }), [
        field.text(of("storeTitle"), c.t("setup.storeTitle"), { max: 30, when: shown }),
        field.text(of("shortDescription"), c.t("setup.shortDescription"), { max: 80, when: shown }),
        field.long(of("fullDescription"), c.t("setup.fullDescription"), { max: 4000, when: shown }),
        field.long(of("captions"), c.t("setup.captionsIn", { language: name(code) }), { hint: c.t("setup.captionsInHint"), when: framed }),
      ]);
    };
    return {
      values: {
        androidPackage: app.androidPackage ?? "",
        iosBundleId: app.iosBundleId ?? "",
        storeTitle: app.storeTitle ?? app.appName ?? "",
        shortDescription: app.shortDescription ?? "",
        fullDescription: app.fullDescription ?? "",
        supportEmail: app.supportEmail ?? "",
        privacyUrl: app.privacyUrl ?? "",
        listingLanguage: langs.main,
        autoScreenshots: app.autoScreenshots?.on ? "on" : "",
        frameScreenshots: app.screenshotFrame ? "on" : "",
        captions: (app.screenshotFrame?.captions ?? []).join("\n"),
        ...Object.fromEntries(
          all.flatMap((code) => {
            const x = saved.get(code);
            return [
              [translationField(code, "storeTitle"), x?.storeTitle ?? ""],
              [translationField(code, "shortDescription"), x?.shortDescription ?? ""],
              [translationField(code, "fullDescription"), x?.fullDescription ?? ""],
              [translationField(code, "captions"), (x?.captions ?? []).join("\n")],
            ];
          }),
        ),
      },
      pictures: Object.fromEntries(SHOTS.map((s) => [s.field, pictures(c, s.saved(app))])),
      fields: [
        ...section(c.t("setup.listing"), [
          field.text("androidPackage", c.t("setup.androidPackage"), { required: true, max: 150, hint: c.t("setup.androidPackageHint") }),
          field.text("iosBundleId", c.t("setup.bundleId"), { required: true, max: 155, hint: c.t("setup.bundleIdHint") }),
          field.text("storeTitle", c.t("setup.storeTitle"), { required: true, max: 30, hint: c.t("setup.storeTitleHint") }),
          field.text("shortDescription", c.t("setup.shortDescription"), { required: true, max: 80, hint: c.t("setup.shortDescriptionHint") }),
          field.long("fullDescription", c.t("setup.fullDescription"), { required: true, max: 4000, hint: c.t("setup.fullDescriptionHint", { hint: c.k(wordsOf(app).storeDescription) }) }),
          all.length > 1 ? field.select("listingLanguage", c.t("setup.listingLanguage"), all.map((value) => ({ value, label: name(value) })), { hint: c.t("setup.listingLanguageHint") }) : null,
          field.email("supportEmail", c.t("setup.supportEmail"), { required: true }),
          field.url("privacyUrl", c.t("setup.privacyUrl"), { required: true }),
        ]),
        ...section(c.t("setup.screenshots"), [
          field.info("shotsText", c.t("setup.screenshotsText")),
          field.switch("autoScreenshots", c.t("autoShots.toggle"), { hint: `${c.t("autoShots.toggleText")} ${c.t("autoShots.rules")}` }),
          ...SHOTS.flatMap((s) => {
            const there = s.saved(app).length;
            const label = c.t(s.label);
            const left = Math.max(0, SCREENSHOT_LIMITS[s.device].max - there);
            return [
              // Seen, put in order and removed here; added below as files, in the exact size the stores ask for.
              there ? field.pictures(s.field, c.t("phonePublish.shotsNow", { device: label }), there, { ordered: true, when: own }) : null,
              ...ADDED.slice(0, left).map((n) =>
                field.file(`${s.field}${n}`, c.t(n === 1 ? "phonePublish.addShot" : "phonePublish.addShotAgain", { device: label }), { accept: IMAGES, max: MAX_MB, when: own, ...(n === 1 ? { hint: c.t("phonePublish.addShotHint", { hint: c.t(s.hint) }) } : {}) }),
              ),
            ];
          }),
          field.switch("frameScreenshots", c.t("setup.frameShots"), { hint: c.t("setup.frameShotsText") }),
          field.long("captions", c.t("setup.captions"), { hint: c.t("setup.captionsHint"), when: framed }),
        ]),
        ...(all.length > 1 ? [field.info("translations", c.t("setup.translationsText"), { section: c.t("setup.translations") }), ...all.flatMap(translated)] : []),
      ],
    };
  },
  save: {
    action: says(saveListing, (to, who) => {
      const started = inQuery(to, "started");
      return { ok: true, message: started === "auto" ? who.t("builds.autoQueued") : started ? who.t("builds.firstQueued") : who.t("phonePublish.keySaved") };
    }),
    data: async (c, sent, _id, data) => {
      const langs = await listingLanguages(c.store, c.app);
      const main = sent.values.listingLanguage || langs.main;
      data.set("listingLanguage", main);
      // The set made for the app is on: the owner's own stay as they are, as in the dashboard's form.
      const auto = data.get("autoScreenshots") === "on";
      for (const s of SHOTS) {
        const there = s.saved(c.app);
        for (const id of auto || !there.length ? there : (sent.pictures[s.field]?.kept ?? [])) data.append(s.ids, id);
        if (auto) for (const n of ADDED) data.delete(`${s.field}${n}`);
      }
      const framed = data.get("frameScreenshots") === "on";
      if (!framed) data.delete("captions");
      for (const code of [langs.main, ...langs.others]) {
        const parts = code === main ? (["storeTitle", "shortDescription", "fullDescription", "captions"] as const) : framed ? [] : (["captions"] as const);
        for (const part of parts) data.delete(translationField(code, part));
      }
    },
  },
};

const shots: Collection = {
  id: "store-screenshots",
  icon: "photo_library",
  group: "publishing",
  permission: "settings",
  modern: true,
  listed: false,
  label: (c) => c.t("phonePublish.shotsSet"),
  empty: (c) => c.t("autoShots.none"),
  filters: (c) => SHOT_DEVICES.map((device) => ({ value: device, label: c.t(DEVICE[device]) })),
  head: async (c) => {
    const set = await setOf(c);
    return [note(c.app.autoScreenshots?.on ? set.text : c.t("autoShots.errorOff"), set.tone), { title: null, text: `${c.t("autoShots.makeAgainText")} ${c.t("autoShots.updates")}` }];
  },
  tools: async (c) => ((await setOf(c)).again ? [{ id: "again", label: c.t("autoShots.makeAgain"), tone: "primary" }] : []),
  list: async (c) => {
    const { auto, languages } = await setOf(c);
    const removed = new Set(auto?.removed ?? []);
    const made = new Map((auto?.shots ?? []).map((shot) => [shotKey(shot), shot]));
    return languages.flatMap((language) =>
      SHOT_DEVICES.flatMap((device) =>
        SCREENS[c.app.appType].flatMap(({ screen }): Row[] => {
          const key = shotKey({ device, language, screen });
          const shot = made.get(key);
          if (!shot && !removed.has(key)) return [];
          return [
            {
              id: idOfKey(key),
              title: c.t(SCREEN[screen]),
              subtitle: joined(c, [c.t(DEVICE[device]), appLanguageName(language, c.lang)]),
              image: removed.has(key) ? null : c.asset(shot?.assetId),
              status: removed.has(key) ? pill(c.t("autoShots.removed"), "neutral") : shot?.source === "uploaded" ? pill(c.t("autoShots.yours"), "info") : null,
              filters: [device],
            },
          ];
        }),
      ),
    );
  },
  detail: async (c, id) => {
    const key = keyOfId(id);
    const place = parseShotKey(key);
    const auto = c.app.autoScreenshots;
    const shot = auto?.shots.find((x) => shotKey(x) === key);
    const removed = Boolean(auto?.removed.includes(key));
    if (!place || (!shot && !removed)) return null;
    const size = DEVICE_SIZES[place.device];
    const facts: Section = {
      title: null,
      facts: [
        { label: c.t("autoShots.languageSet", { language: appLanguageName(place.language, c.lang) }), value: c.t(DEVICE[place.device]) },
        { label: c.t("setup.screenshots"), value: c.t("autoShots.size", { width: String(size.width), height: String(size.height) }) },
      ],
    };
    return {
      title: c.t(SCREEN[place.screen]),
      subtitle: c.t(DEVICE[place.device]),
      images: removed ? [] : [c.asset(shot?.assetId)],
      status: removed ? pill(c.t("autoShots.removed"), "neutral") : shot?.source === "uploaded" ? pill(c.t("autoShots.yours"), "info") : null,
      actions: removed
        ? []
        : [
            { id: "replace", label: c.t("autoShots.replace"), fields: [field.file("file", c.t("autoShots.replace"), { required: true, accept: IMAGES, max: MAX_MB, hint: c.t("autoShots.size", { width: String(size.width), height: String(size.height) }) })] },
            { id: "remove", label: c.t("autoShots.remove"), tone: "danger", confirm: c.t("autoShots.removedHint") },
          ],
      sections: [facts, ...(removed ? [note(c.t("autoShots.removedHint"))] : [])],
    };
  },
  acts: {
    again: { action: async (_data, who) => answered(await makeScreenshotsAgainAction(), who, who.t("autoShots.asked")) },
    replace: { action: async (data, who) => answered(await replaceAutoShotAction(data), who, null), data: (_c, id, _values, form) => form.set("key", keyOfId(id)) },
    remove: { action: async (data, who) => answered(await removeAutoShotAction(keyOfId(String(data.get("id") ?? ""))), who, null) },
  },
};

export const LISTING: Collection[] = [listing, shots];
