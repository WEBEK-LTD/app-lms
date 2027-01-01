import { removeApnsKeyAction, saveApnsKeyAction } from "@/app/actions/apns";
import { checkLinksAction, saveAppLinksAction } from "@/app/actions/app-links";
import { removeStoreKeyAction, savePublishingAction } from "@/app/actions/dashboard";
import { removeMoreStoreKeyAction, saveGalaxyStoreAction, saveHuaweiAction, saveXiaomiAction } from "@/app/actions/more-stores";
import { connectPlayAction, saveDownloadPageAction } from "@/app/actions/publishing";
import type { DashKey } from "@/i18n/dashboard";
import { appBrand, publicBase } from "../../../agencies/brand";
import { hasStoreKeys } from "../../../app/setup";
import type { App, DownloadPageLang, LinksCheckSnapshot, MoreStore } from "../../../data/types";
import { badgeSvg, embedSnippet } from "../../../download-page/badge";
import { downloadUrls, HEADLINE_MAX, pageOpen, pageTexts, WORDS_MAX } from "../../../download-page/page";
import { qrSvgFile } from "../../../download-page/qr-files";
import { ensureDownloadSlug } from "../../../download-page/slug";
import { DOWNLOAD_LANGS } from "../../../download-page/words";
import { yallappFirebaseOffered } from "../../../firebase/env";
import { usesYallappFirebase } from "../../../firebase/mode";
import { firebaseSetupState } from "../../../firebase/register";
import type { FormState } from "../../../forms";
import { appLanguageName } from "../../../i18n/language-names";
import { isMoreLang, MORE_LANGS } from "../../../i18n/more/languages";
import { offeredMoreLangs } from "../../../i18n/offered";
import { apnsKeyApplies, savedApnsKey } from "../../../integrations/apns-key";
import { storeLinks } from "../../../links/fallback";
import { siteLinkBase, yallappLinkBase } from "../../../links/table";
import { hasFeature } from "../../../plans";
import { onGooglePlay, PLAY_CHECK_TEXT, playAutoState, playKeyWait } from "../../../publishing/play-auto";
import { XIAOMI_DEFAULT_RELEASE_NOTES, XIAOMI_RELEASE_NOTES_MAX } from "../../../publishing/more-stores";
import { appPublishingEmail } from "../../../publishing/service";
import { STORE_TITLE } from "../../../publishing/steps";
import { encodeQr } from "../../../qr";
import { qrPng } from "../../../qr-png";
import { dayTime, fact, field, joined, saves, section } from "../build";
import type { Action, Collection, Content, Field, Runs, Section } from "../types";
import { appName, line, linkTo, marked, note, ourPagesOf, pill, says, standingOf, steps, words } from "./your-parts";

/**
 * 326 The stores' accounts: the Google Play, App Store Connect and APNs keys
 * and who sets up the notifications (Setup's Publishing step), the other
 * Android stores, the links that open the app, and its download page.
 * A saved key is never sent back.
 */

const KEY_MB = 1;
const JSON_FILE = [".json"];

/** The Publishing step's form sends who publishes with every key, as the page has it chosen. */
const withMode = (c: Content, form: FormData) => form.set("publishingMode", c.app.publishingMode === "managed" ? "managed" : "self");
const saved = (action: Runs): Runs => says(action, (to, who) => ({ ok: true, message: who.t(/[?&]started=auto/.test(to) ? "builds.autoQueued" : /[?&]started=/.test(to) ? "builds.firstQueued" : "phonePublish.keySaved") }));

/** 283.7 A key Google still waits for something with is saved all the same: what is left is an answer, not a refusal. */
const connectPlay: Runs = async (data) => {
  const state = await connectPlayAction({}, data);
  return state.message && !state.errors && Object.values(PLAY_CHECK_TEXT).includes(state.message) && state.message !== PLAY_CHECK_TEXT.key_refused ? { ...state, ok: true } : state;
};

const AUTO = { on: "publishing.auto.textOn", waiting: "publishing.auto.textWaiting", team: "publishing.auto.textTeam", connect: "publishing.auto.textConnect", first: "publishing.auto.textFirst" } as const;
const PLAY_STEPS = ["setup.playStep1", "setup.playStep2", "setup.playStep3", "setup.playStep4", "publishing.auto.step5"] as const;

async function playSections(c: Content): Promise<Section[]> {
  const { app } = c;
  const request = await c.store.getPublishingRequest(app.id);
  const state = playAutoState(app, request);
  const on = state === "on";
  const ours = app.publishingMode === "managed" || state === "team";
  const has = on || state === "waiting";
  const released = onGooglePlay(app, request);
  const wait = playKeyWait(app);
  const guide = (await ourPagesOf(c))("/docs/google-play#let-us-upload-every-update");
  const how: [DashKey, DashKey, boolean][] = [
    ["publishing.auto.how1", ours ? "publishing.auto.team1Text" : "publishing.auto.how1Text", state === "connect" || released],
    [ours ? "publishing.auto.team2" : "publishing.auto.how2", ours ? "publishing.auto.team2Text" : "publishing.auto.how2Text", false],
    ["publishing.auto.how3", "publishing.auto.how3Text", false],
  ];
  const actions: Action[] = ours
    ? []
    : [
        {
          id: "play-connect",
          label: c.t(has ? "publishing.auto.replace" : "publishing.auto.connect"),
          ...(has ? {} : { tone: "primary" as const }),
          fields: [field.file("googlePlayFile", c.t(has ? "publishing.auto.fileNew" : "publishing.auto.file"), { required: true, accept: JSON_FILE, max: KEY_MB, hint: c.t("publishing.auto.fileHint") })],
        },
        ...(has
          ? [
              { id: "play-check", label: c.t("publishing.auto.check"), ...(on ? {} : { tone: "primary" as const }) },
              { id: "play-remove", label: c.t("common.remove"), tone: "danger" as const, confirm: c.t("phonePublish.removeKeyAsk") },
            ]
          : []),
      ];
  return [
    {
      title: c.t("publishing.auto.title"),
      text: c.t(AUTO[state]),
      facts: [
        { label: "Google Play", value: c.t(on ? "publishing.auto.on" : state === "waiting" ? "publishing.auto.waiting" : state === "team" ? "publishing.auto.team" : "publishing.auto.off"), tone: on ? "good" : state === "connect" || state === "waiting" ? "warn" : "neutral" },
        has ? fact(c.t("publishing.auto.account"), app.googlePlayClientEmail, "code") : null,
      ],
      lines: has ? [] : how.map(([title, text, done], i) => line(`${i + 1}. ${c.t(title)}`, c.t(text), done ? { status: pill(c.t("publishing.done"), "success") } : {})),
      actions,
    },
    ...(wait && state === "waiting" ? [note(c.k(PLAY_CHECK_TEXT[wait]), "warn")] : []),
    ...(ours || on ? [] : [{ ...steps(c.t("setup.playStepsTitle"), PLAY_STEPS.map((key) => words(c, key))), text: c.t("setup.playStepsFirst"), facts: [linkTo(marked(c, "setup.playStepsGuide"), guide)] }]),
  ];
}

/** The App Store Connect key: empty boxes keep what is saved. */
function appleSection(c: Content, ios: boolean): Section {
  const { app } = c;
  if (!ios) return { title: c.t("setup.iosApp"), text: c.t("phonePublish.iosNotInPlan") };
  const on = hasStoreKeys(app).appStore;
  const optional = app.publishingMode === "managed";
  return {
    title: c.t("setup.ascKey"),
    text: optional ? c.t("setup.ascOptional") : c.t("setup.keysText"),
    facts: [{ label: c.t("setup.apiKey"), value: on ? joined(c, [c.t("phonePublish.connected"), c.t("setup.keyIdDetail", { id: app.ascKeyId ?? "" })]) : c.t("phonePublish.notConnected"), tone: on ? "good" : "neutral" }],
    actions: [
      {
        id: "apple-save",
        label: c.t("phonePublish.saveKey"),
        ...(on ? {} : { tone: "primary" as const }),
        fields: [
          field.text("ascIssuerId", c.t("setup.issuerId"), { max: 60, hint: app.ascIssuerId ?? "69a6de7e-…" }),
          field.text("ascKeyId", c.t("setup.keyId"), { max: 20, hint: app.ascKeyId ?? "2X9R4HXF34" }),
          field.file("ascPrivateKeyFile", c.t(on ? "setup.replaceP8" : "setup.p8"), { accept: [".p8"], max: KEY_MB, hint: c.t("setup.p8Hint") }),
        ],
      },
      on && { id: "apple-remove", label: c.t("common.remove"), tone: "danger", confirm: c.t("phonePublish.removeKeyAsk") },
    ],
  };
}

/** 136 Who sets up the notifications, and the client's own Firebase files. */
async function pushSections(c: Content): Promise<Section[]> {
  const { app, store } = c;
  const offered = await yallappFirebaseOffered(store, app);
  const byYallapp = usesYallappFirebase(app);
  const ours = (await ourPagesOf(c))("/guides/push-notifications");
  const android = !byYallapp && Boolean(app.firebaseAndroidAssetId);
  const ios = !byYallapp && Boolean(app.firebaseIosAssetId);
  const state = byYallapp && offered ? await firebaseSetupState(store, app) : null;
  const files: Field[] = [
    field.file("firebaseAndroidFile", c.t(android ? "setup.replaceGoogleServices" : "setup.googleServices"), { accept: JSON_FILE, max: KEY_MB, hint: c.t("setup.googleServicesHint") }),
    field.file("firebaseIosFile", c.t(ios ? "setup.replacePlist" : "setup.plist"), { accept: [".plist"], max: KEY_MB, hint: c.t("setup.plistHint") }),
  ];
  return [
    {
      title: c.t("setup.push"),
      text: byYallapp ? null : words(c, "setup.pushText"),
      facts: [
        offered ? { label: c.t("phonePublish.pushWho"), value: c.t(byYallapp ? "setup.pushYallapp" : "setup.pushOwn") } : null,
        byYallapp ? null : { label: "google-services.json (Android)", value: c.t(android ? "phonePublish.firebaseOn" : "studioPage.notSet"), tone: android ? "good" : "neutral" },
        byYallapp ? null : { label: "GoogleService-Info.plist (iOS)", value: c.t(ios ? "phonePublish.firebaseOn" : "studioPage.notSet"), tone: ios ? "good" : "neutral" },
        byYallapp ? null : linkTo(marked(c, "setup.pushText"), ours),
      ],
      actions: [
        offered && {
          id: "push-who",
          label: c.t("phonePublish.changePush"),
          fields: [
            field.select("pushSetup", c.t("setup.pushWho"), [
              { value: "yallapp", label: c.t("setup.pushYallapp") },
              { value: "own", label: c.t("setup.pushOwn") },
            ]),
            field.info("pushYallappText", `${c.t("setup.pushYallappText")} ${c.t("setup.pushYallappIphone")} ${c.t("setup.pushYallappPrivacy")}`, { when: { field: "pushSetup", is: ["yallapp"] } }),
            field.info("pushOwnText", c.t("setup.pushOwnText"), { when: { field: "pushSetup", is: ["own"] } }),
            ...files.map((f) => ({ ...f, when: { field: "pushSetup", is: ["own"] } })),
          ],
          values: { pushSetup: byYallapp ? "yallapp" : "own" },
        },
        !offered && { id: "push-files", label: c.t("phonePublish.chooseFiles"), fields: files },
        android && { id: "push-android-remove", label: c.t("phonePublish.removeWhat", { what: "google-services.json" }), tone: "danger", confirm: c.t("phonePublish.removeKeyAsk") },
        ios && { id: "push-ios-remove", label: c.t("phonePublish.removeWhat", { what: "GoogleService-Info.plist" }), tone: "danger", confirm: c.t("phonePublish.removeKeyAsk") },
      ],
    },
    ...(state ? [note(words(c, state === "ready" ? "setup.pushYallappReady" : state === "setting_up" ? "setup.pushYallappSettingUp" : "setup.pushYallappWaiting"), state === "ready" ? "good" : "info"), { title: null, text: `${c.t("setup.pushYallappIphone")}\n\n${c.t("setup.pushYallappPrivacy")}` }] : []),
  ];
}

/** 136.20 The APNs key, for iPhone notifications straight to Apple. */
function apnsSection(c: Content): Section | null {
  const { app } = c;
  if (!apnsKeyApplies(app)) return null;
  const key = savedApnsKey(app);
  const team = key?.teamId ?? app.appleTeamId ?? "";
  return {
    title: c.t("apns.title"),
    text: c.t("apns.text"),
    facts: [{ label: c.t("apns.keyFile"), value: key ? words(c, "apns.saved", key) : c.t("apns.statusOff"), tone: key ? "good" : "warn" }],
    actions: [
      {
        id: "apns-save",
        label: c.t("apns.save"),
        ...(key ? {} : { tone: "primary" as const }),
        fields: [
          field.file("apnsKeyFile", c.t(key ? "apns.replaceKeyFile" : "apns.keyFile"), { accept: [".p8"], max: KEY_MB, hint: c.t("apns.keyFileHint") }),
          field.text("apnsKeyId", c.t("apns.keyId"), { max: 10, hint: key?.keyId ?? c.t("apns.keyIdHint") }),
          field.text("apnsTeamId", c.t("apns.teamId"), { max: 10, hint: c.t(app.appleTeamId && team === app.appleTeamId ? "apns.teamIdFromBuild" : "apns.teamIdHint") }),
        ],
        values: { apnsKeyId: "", apnsTeamId: team },
      },
      key && { id: "apns-remove", label: c.t("common.remove"), tone: "danger", confirm: c.t("phonePublish.removeKeyAsk") },
    ],
  };
}

/** The Key ID in Apple's file name, filled in as the page does. */
const keyIdOfFile = (name: string) => /^AuthKey_([A-Z0-9]{10})\.p8$/i.exec(name)?.[1]?.toUpperCase() ?? null;

const removesKey = (store: string) => ({ action: saved(removeStoreKeyAction), data: (_c: Content, _id: string, _values: Record<string, string>, form: FormData) => form.set("store", store) });
const savesKey = { action: saved(saves(savePublishingAction)), data: (c: Content, _id: string, _values: Record<string, string>, form: FormData) => withMode(c, form) };
const playIntent = (intent: string) => ({ action: connectPlay, data: (_c: Content, _id: string, _values: Record<string, string>, form: FormData) => form.set("intent", intent) });

const accounts: Collection = {
  id: "store-accounts",
  icon: "key",
  group: "publishing",
  permission: "settings",
  modern: true,
  page: true,
  label: (c) => `${c.t("phonePublish.playKey")} · App Store`,
  detail: async (c) => {
    const s = await standingOf(c);
    const ios = hasFeature(s.info, "ios");
    const team = (await appPublishingEmail(c.store, c.app)).email;
    const managed = c.app.publishingMode === "managed";
    return {
      title: c.t("setup.publishing"),
      subtitle: c.t(managed ? "phonePublish.nowManaged" : c.app.publishingMode === "self" ? "phonePublish.nowSelf" : "phonePublish.notChosen"),
      sections: [
        { title: null, text: managed ? words(c, "setup.teamNotice") : c.t("setup.keysText"), lines: [line(c.t("phonePublish.whoPublishes"), null, { to: { collection: "store-checklist" } })], facts: managed ? [fact(c.t("publishing.invite.title"), team, "code")] : [] },
        ...(await playSections(c)),
        appleSection(c, ios),
        ...(await pushSections(c)),
        ...[ios ? apnsSection(c) : null].filter((x): x is Section => x !== null),
        { title: null, lines: [line(words(c, "setup.moreStores"), null, { to: { collection: "more-stores" } })] },
      ],
    };
  },
  acts: {
    "play-connect": playIntent("save"),
    "play-check": playIntent("check"),
    "play-remove": playIntent("remove"),
    "apple-save": savesKey,
    "apple-remove": removesKey("app-store"),
    "push-who": savesKey,
    "push-files": savesKey,
    "push-android-remove": removesKey("firebase-android"),
    "push-ios-remove": removesKey("firebase-ios"),
    "apns-save": {
      action: saves(saveApnsKeyAction),
      data: (_c, _id, values, form) => {
        const file = form.get("apnsKeyFile");
        const id = file instanceof File ? keyIdOfFile(file.name) : null;
        if (!values.apnsKeyId?.trim() && id) form.set("apnsKeyId", id);
      },
    },
    "apns-remove": { action: saved(removeApnsKeyAction), data: (_c, _id, _values, form) => form.set("back", "setup") },
  },
};

// The other Android stores

const MORE: readonly MoreStore[] = ["galaxy", "huawei", "xiaomi"];
const isMore = (id: string | null): id is MoreStore => MORE.includes(id as MoreStore);
const connectedTo = (app: App, which: MoreStore) => {
  const keys = hasStoreKeys(app);
  return which === "galaxy" ? keys.galaxy : which === "huawei" ? keys.appGallery : keys.xiaomi;
};
const MORE_TEXT = { galaxy: "stores.galaxyText", huawei: "stores.huaweiText", xiaomi: "stores.xiaomiText" } as const;
const MORE_PAGE = { galaxy: "https://seller.samsungapps.com/", huawei: "https://developer.huawei.com/consumer/en/", xiaomi: "https://dev.mi.com/" } as const;
const MORE_GUIDE = { galaxy: ["stores.galaxyGuide", "/docs/galaxy-store"], huawei: ["stores.howAppGallery", "/docs/huawei-appgallery"], xiaomi: ["stores.howXiaomi", "/docs/xiaomi-getapps"] } as const;
const MORE_SAVE = { galaxy: saveGalaxyStoreAction, huawei: saveHuaweiAction, xiaomi: saveXiaomiAction } as const;

const moreSteps = (c: Content, which: MoreStore): string[] => {
  const at = c.app.androidPackage ? { package: c.app.androidPackage } : undefined;
  if (which === "galaxy") return (["stores.galaxyStep1", "stores.galaxyStep2", "stores.galaxyStep3"] as const).map((key) => words(c, key));
  if (which === "huawei") return [words(c, "stores.huaweiStep1"), words(c, at ? "stores.huaweiStep2" : "stores.huaweiStep2NoPackage", at), words(c, "stores.huaweiStep3")];
  return [words(c, "stores.xiaomiStep1"), words(c, at ? "stores.xiaomiStep2" : "stores.xiaomiStep2NoPackage", at), words(c, "stores.xiaomiStep3")];
};

function moreFields(c: Content, which: MoreStore): Field[] {
  const { app } = c;
  const on = connectedTo(app, which);
  const keep = (hint: string, value: string | null | undefined) => (value ? `${hint} (${value})` : hint);
  if (which === "galaxy") {
    return [
      field.text("galaxyContentId", c.t("stores.contentId"), { max: 20, hint: keep(c.t("stores.contentIdHint"), app.galaxyContentId) }),
      field.text("galaxyServiceAccountId", c.t("stores.serviceAccountId"), { max: 100, hint: keep(c.t("stores.serviceAccountHint"), app.galaxyServiceAccountId) }),
      field.long("galaxyPrivateKey", c.t(on ? "stores.replacePrivateKey" : "stores.privateKey"), { hint: c.t("stores.privateKeyHint") }),
      field.file("galaxyPrivateKeyFile", c.t("stores.privateKeyFile"), { accept: [".pem", ".key", ".txt"], max: KEY_MB, hint: `${c.t("stores.privateKeyFileHint")} ${c.t("stores.keyEncrypted")}` }),
    ];
  }
  if (which === "huawei") {
    const push = Boolean(app.huaweiPushSecretEncrypted);
    return [
      field.text("huaweiAppId", c.t("stores.appId"), { max: 20, hint: keep(c.t("stores.appIdHint"), app.huaweiAppId) }),
      ...section(words(c, "stores.huaweiPush"), [
        field.info("huaweiPushText", c.t("stores.huaweiPushText")),
        field.file("huaweiAgconnectFile", app.huaweiAgconnectAssetId ? c.t("stores.replaceAgconnect") : "agconnect-services.json", { accept: JSON_FILE, max: KEY_MB, hint: c.t("stores.agconnectHint") }),
        field.secret("huaweiPushSecret", c.t(push ? "stores.replaceAppSecret" : "stores.appSecret"), { hint: c.t("stores.appSecretHint") }),
      ]),
      ...section(c.t("stores.uploadingBuilds"), [
        field.text("huaweiClientId", c.t("stores.clientId"), { max: 60, hint: keep(c.t("stores.clientIdHint"), on ? app.huaweiClientId : null) }),
        field.secret("huaweiClientSecret", c.t(on ? "stores.replaceKey" : "stores.key"), { hint: `${c.t("stores.keyHint")} ${c.t("stores.secretsEncrypted")}` }),
      ]),
    ];
  }
  return [
    field.email("xiaomiUserName", c.t("stores.xiaomiEmail"), { hint: keep(c.t("stores.xiaomiEmailHint"), app.xiaomiUserName) }),
    field.secret("xiaomiPassword", c.t(on ? "stores.replaceXiaomiApiKey" : "stores.xiaomiApiKey"), { hint: `${c.t("stores.xiaomiApiKeyHint")} ${c.t("stores.keyEncrypted")}` }),
    field.file("xiaomiCertificateFile", c.t(on ? "stores.replaceCertificate" : "stores.certificate"), { accept: [".cer", ".crt", ".pem"], max: KEY_MB, hint: c.t("stores.certificateHint") }),
    field.long("xiaomiReleaseNotes", words(c, "stores.whatsNew"), { max: XIAOMI_RELEASE_NOTES_MAX, hint: c.t("stores.whatsNewHint", { fallback: XIAOMI_DEFAULT_RELEASE_NOTES }) }),
  ];
}

/** What is saved of a store, each with the key the dashboard removes it by. */
function moreSaved(c: Content, which: MoreStore): { key: string; title: string; detail: string }[] {
  const { app } = c;
  const on = connectedTo(app, which);
  if (which === "galaxy") return on ? [{ key: "galaxy", title: c.t("stores.galaxyKeys"), detail: c.t("stores.contentIdDetail", { id: app.galaxyContentId ?? "" }) }] : [];
  if (which === "xiaomi") return on ? [{ key: "xiaomi", title: c.t("stores.xiaomiKeys"), detail: app.xiaomiUserName ?? "" }] : [];
  return [
    ...(app.huaweiAgconnectAssetId ? [{ key: "huawei-agconnect", title: "agconnect-services.json", detail: c.t("stores.huaweiPushNext") }] : []),
    ...(app.huaweiPushSecretEncrypted ? [{ key: "huawei-push", title: c.t("stores.appSecret"), detail: "Push Kit" }] : []),
    ...(on ? [{ key: "huawei-upload", title: c.t("stores.apiClient"), detail: c.t("stores.clientIdDetail", { id: app.huaweiClientId ?? "" }) }] : []),
  ];
}
const REMOVES = ["galaxy", "xiaomi", "huawei-agconnect", "huawei-push", "huawei-upload"] as const;

const more: Collection = {
  id: "more-stores",
  icon: "storefront",
  group: "publishing",
  permission: "settings",
  modern: true,
  label: (c) => c.t("stores.moreTitle"),
  head: async (c) => [
    { title: null, text: c.t("stores.moreIntro", { app: appName(c) }) },
    ...((await standingOf(c)).held ? [note(c.t("phonePublish.trialPublishing"))] : []),
    note(words(c, "stores.moreYours"), "good"),
  ],
  list: async (c) => MORE.map((which) => ({ id: which, title: STORE_TITLE[which], subtitle: c.t(MORE_TEXT[which]), status: pill(c.t(connectedTo(c.app, which) ? "phonePublish.connected" : "phonePublish.notConnected"), connectedTo(c.app, which) ? "success" : "neutral") })),
  detail: async (c, id) => {
    if (!isMore(id)) return null;
    const on = connectedTo(c.app, id);
    const [guide, path] = MORE_GUIDE[id];
    const kept = moreSaved(c, id);
    return {
      title: STORE_TITLE[id],
      subtitle: c.t(MORE_TEXT[id]),
      status: pill(c.t(on ? "phonePublish.connected" : "phonePublish.notConnected"), on ? "success" : "neutral"),
      sections: [
        ...kept.map((x): Section => ({ title: null, facts: [{ label: x.title, value: joined(c, [c.t("phonePublish.firebaseOn"), x.detail]), tone: "good" }], actions: [{ id: `remove-${x.key}`, label: c.t("phonePublish.removeWhat", { what: x.title }), tone: "danger", confirm: c.t("phonePublish.removeKeyAsk") }] })),
        { ...steps(c.t("phonePublish.steps3"), moreSteps(c, id)), facts: [linkTo(STORE_TITLE[id], MORE_PAGE[id]), linkTo(c.t(guide), (await ourPagesOf(c))(path))] },
        { title: null, lines: [line(c.t("builds.title"), null, { to: { collection: "app-builds" } })] },
        { title: null, text: c.t(id === "huawei" ? "stores.secretsEncrypted" : "stores.keyEncrypted") },
      ],
    };
  },
  form: async (c, id) => (isMore(id) ? { fields: moreFields(c, id), values: id === "xiaomi" ? { xiaomiReleaseNotes: c.app.xiaomiReleaseNotes ?? "" } : ({} as Record<string, string>) } : null),
  save: {
    action: async (data) => {
      const id = String(data.get("id"));
      return isMore(id) ? MORE_SAVE[id]({}, data) : { message: "Not found." };
    },
  },
  acts: Object.fromEntries(REMOVES.map((key) => [`remove-${key}`, { action: saved(removeMoreStoreKeyAction), data: (_c: Content, _id: string, _values: Record<string, string>, form: FormData) => form.set("key", key) }])),
};

// Links to the app

const EXAMPLE: Record<string, string> = { lms: "course/12", store: "product/12", booking: "service/12", real_estate: "listing/12", news: "article/12", events: "event/12", donations: "campaign/12" };

/** What the last check found, line by line. */
function checkSections(c: Content, result: LinksCheckSnapshot | null): Section[] {
  if (!result) return [note(c.t("stores.notChecked"), "neutral", c.t("stores.linkStatus"))];
  return [
    note(`${c.t(result.ok ? "stores.linksOk" : "stores.linksNotOk")} ${c.t("stores.checked", { time: c.t("common.utc", { time: dayTime(c, result.at)! }) })}`, result.ok ? "good" : "warn", c.t("stores.linkStatus")),
    { title: null, lines: result.checks.map((x) => line(c.k(x.label), x.detail ? c.k(x.detail) : null, { status: pill(c.t(x.ok ? "stores.passed" : "stores.failed").replace(/[()]/g, "").trim(), x.ok ? "success" : "danger") })) },
  ];
}

const links: Collection = {
  id: "app-links",
  icon: "link",
  group: "publishing",
  permission: "settings",
  modern: true,
  single: true,
  label: (c) => c.t("stores.linksTitle"),
  head: async (c) => {
    const site = c.app.backend === "wordpress" ? siteLinkBase(c.app.siteUrl) : null;
    const example = EXAMPLE[c.app.appType] ?? "page/home";
    return [
      { title: null, text: c.t("stores.linksIntro", { app: appName(c) }) },
      ...checkSections(c, c.app.linksCheck ?? null),
      {
        title: c.t("stores.howLinks"),
        text: `${c.t(site ? "stores.howLinksSite" : "stores.howLinksYallapp")}\n\n${c.t(site ? "stores.filesSite" : "stores.filesYallapp")}`,
        facts: [site ? fact(c.t("phoneAccount.link"), `${site}/${example}`, "code") : null, fact(c.t("phoneAccount.link"), `${yallappLinkBase(c.owner.deps.baseUrl, c.app.id)}/${example}`, "code")],
      },
    ];
  },
  tools: (c) => [{ id: "check", label: c.t("stores.checkLinks") }],
  form: async (c) => {
    const ios = hasFeature((await standingOf(c)).info, "ios");
    return {
      values: { playSigningSha256: c.app.playSigningSha256 ?? "", ...(ios ? { appleTeamId: c.app.appleTeamId ?? "" } : {}) },
      fields: [
        ...section("Google Play", [field.text("playSigningSha256", c.t("stores.playFingerprint"), { max: 200, hint: words(c, "stores.playFingerprintHint") })]),
        ...(ios ? section("App Store", [field.text("appleTeamId", c.t("stores.teamId"), { max: 10, hint: c.t(c.app.appleTeamId ? "stores.teamIdReported" : "stores.teamIdHint") })]) : []),
      ],
    };
  },
  save: { action: saves(saveAppLinksAction) },
  acts: {
    check: {
      action: async (): Promise<FormState> => {
        const { error } = await checkLinksAction({ result: null });
        return error ? { message: error } : { ok: true };
      },
      shows: (c) => checkSections(c, c.app.linksCheck ?? null),
    },
  },
};

// The download page

async function downloadOf(c: Content) {
  const { app, store } = c;
  if (app.demo || app.movedAt) return null;
  const slug = await ensureDownloadSlug(store, app, c.now);
  if (!slug) return null;
  const stores = storeLinks(app, await store.getPublishingRequest(app.id));
  const lang: DownloadPageLang = (DOWNLOAD_LANGS as readonly string[]).includes(c.lang) ? (c.lang as DownloadPageLang) : "en";
  return { slug, stores, lang, open: pageOpen(app, stores), urls: downloadUrls(publicBase(await appBrand(store, app), c.owner.deps.baseUrl), slug) };
}
const publicName = (c: Content) => c.app.appName?.trim() || c.app.storeTitle?.trim() || "App";

const download: Collection = {
  id: "download-page",
  icon: "download",
  group: "publishing",
  permission: "settings",
  modern: true,
  single: true,
  label: (c) => c.t("downloadPage.title"),
  head: async (c) => {
    if (c.app.demo || c.app.movedAt) return [note(c.t("downloadPage.demo"))];
    const d = await downloadOf(c);
    if (!d) return [note(c.t("downloadPage.noAddress"))];
    return [
      { title: null, text: c.t("downloadPage.intro", { app: appName(c) }) },
      ...(d.open ? [] : [note(c.t("downloadPage.notLive", { app: appName(c) }))]),
      { title: c.t("downloadPage.link"), text: d.open ? c.t("downloadPage.linkHint") : null, facts: [fact(c.t("downloadPage.link"), d.urls.page, "code"), d.open ? linkTo(c.t("downloadPage.open"), `${d.urls.page}?view=page`) : null] },
      { title: c.t("downloadPage.qr"), text: c.t("downloadPage.qrHint"), images: [d.urls.qrPng], facts: (["png", "svg"] as const).map((kind) => ({ label: c.t("downloadPage.qr"), value: `${d.slug}-qr.${kind}`, file: kind })) },
      {
        title: c.t("downloadPage.embedTitle"),
        text: c.t("downloadPage.embedIntro"),
        facts: [fact("HTML", embedSnippet({ pageUrl: d.urls.page, badgeUrl: d.urls.badge, name: appName(c), lang: d.lang, links: d.stores }), "code"), { label: c.t("downloadPage.embedPreview"), value: `${d.slug}-badge.svg`, file: "badge" }],
      },
    ];
  },
  files: {
    png: async (c) => {
      const d = await downloadOf(c);
      return d && { name: `${d.slug}-qr.png`, type: "image/png", content: qrPng(encodeQr(d.urls.open)) };
    },
    svg: async (c) => {
      const d = await downloadOf(c);
      return d && { name: `${d.slug}-qr.svg`, type: "image/svg+xml", content: Buffer.from(qrSvgFile(d.urls.open)) };
    },
    badge: async (c) => {
      const d = await downloadOf(c);
      return d && { name: `${d.slug}-badge.svg`, type: "image/svg+xml", content: Buffer.from(badgeSvg({ name: publicName(c), colour: c.app.primaryColor, lang: d.lang, links: d.stores })) };
    },
  },
  form: async (c) => {
    const { app } = c;
    if (!(await downloadOf(c))) return { fields: [], values: {} };
    const offered: readonly string[] = await offeredMoreLangs(c.store, app.id);
    const own = (lang: DownloadPageLang) => app.downloadPage?.texts?.[lang];
    const langs: DownloadPageLang[] = ["en", "ar", "tr", "fr", ...MORE_LANGS.filter((l) => offered.includes(l) || own(l)?.headline || own(l)?.words)];
    return {
      values: Object.fromEntries(langs.flatMap((l) => [[`headline_${l}`, own(l)?.headline ?? ""], [`words_${l}`, own(l)?.words ?? ""]])),
      fields: [
        field.info("texts", c.t("downloadPage.textsIntro"), { section: c.t("downloadPage.textsTitle") }),
        ...langs.flatMap((l) => {
          // What the listing says shows as what an empty box keeps.
          const listing = pageTexts({ ...app, downloadPage: null }, l);
          return section(isMoreLang(l) ? appLanguageName(l, c.lang) : c.t(`downloadPage.lang_${l}` as DashKey), [
            field.text(`headline_${l}`, c.t("downloadPage.headline"), { max: HEADLINE_MAX, ...(listing.headline ? { hint: listing.headline } : {}) }),
            field.long(`words_${l}`, c.t("downloadPage.words"), { max: WORDS_MAX, ...(listing.words ? { hint: listing.words } : {}) }),
          ]);
        }),
      ],
    };
  },
  save: { action: saves(saveDownloadPageAction) },
};

export const STORE_KEYS: Collection[] = [accounts, more, links, download];
