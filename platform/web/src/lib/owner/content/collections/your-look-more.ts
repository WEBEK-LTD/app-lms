import { testIntegrationAction } from "@/app/actions/integrations";
import { deleteMediaAction, renameMediaAction, setMediaPublicAction } from "@/app/actions/media";
import { saveScreenProtectionAction, saveVideoBrandingAction } from "@/app/actions/screen-protection";
import type { DashKey } from "@/i18n/dashboard";
import { appZone } from "../../../analytics/zone";
import { choosesScreenProtection, offersContentScope, screenProtectionFormValue } from "../../../app/screen-protection";
import { choosesVideoBranding, hidesVideoBranding } from "../../../app/video-branding";
import type { IntegrationKey, MediaFile, MediaKind } from "../../../data/types";
import { effectivePlans } from "../../../entitlements";
import { appUrl } from "../../../env";
import { INTEGRATION_ERROR_DAYS, integrationsOf, type Integration, type IntegrationState } from "../../../integrations";
import { fileUrl, isMediaId, isPublic, MEDIA_KINDS, mediaLink } from "../../../media/files";
import { formatBytes } from "../../../media/quota";
import { formatStorage } from "../../../plans";
import { offerName } from "../../../media/packs";
import { getMediaStorage } from "../../../media/storage";
import { appStorage } from "../../../media/usage";
import { plansIn } from "../../../marketing-lang";
import { count, day, dayTime, fact, field, saves, wordsOnly } from "../build";
import type { Collection, Content, Field, Section, Status, To } from "../types";
import { lookPage } from "./your-look-kit";
import { appName, note, pill, placeOf, says, words } from "./your-parts";

/** 326 Screen protection, Integrations, and what the phone's own Media screen doesn't have (names, links, who may open a file). */

// ——— Screen protection ———

const PROTECTS = { off: ["health.off", "health.offHint"], content: ["health.content", "health.contentHint"], app: ["health.app", "health.appHint"], plugin: ["health.plugin", "health.pluginHint"] } as const;

const protection: Collection = {
  ...lookPage,
  id: "app-protection",
  icon: "lock",
  single: true,
  label: (c) => c.t("health.protection"),
  head: async (c) => {
    const academy = offersContentScope(c.app);
    const api = (key: DashKey) => c.t(key).replace("<code></code>", "/config").replace("<code2></code2>", key === "health.ownApi" ? "app.screen_protection" : "app.hide_video_branding").replace("<off></off>", "off").replace("<content></content>", "content").replace("<app></app>", "app");
    return [
      { title: null, text: c.t("health.protectionText", { app: appName(c) }) },
      ...(choosesScreenProtection(c.app) ? [] : [note(api("health.ownApi"), "info", c.t("health.screenshots"))]),
      ...(choosesVideoBranding(c.app) ? [] : [note(api("health.videoOwnApi"), "info", c.t("health.videoBranding"))]),
      note(c.t("health.previewNote")),
      { title: c.t("health.whatPeopleSee"), lines: [words(c, "health.android"), words(c, "health.iphone"), ...(academy ? [words(c, "health.attachments")] : []), `${c.t("health.filming")}${academy ? c.t("health.watermark") : ""}`].map((title) => ({ title })) },
    ];
  },
  form: async (c) => {
    const wordpress = c.app.backend === "wordpress" || c.app.backend === "setup_requested";
    const choices = (["off", "content", "app", "plugin"] as const).filter((v) => (v === "content" ? offersContentScope(c.app) : v === "plugin" ? wordpress : true));
    const fields: Field[] = [
      ...(choosesScreenProtection(c.app)
        ? [field.select("protection", c.t("health.block"), choices.map((value) => ({ value, label: c.t(PROTECTS[value][0]) })), { section: c.t("health.screenshots"), required: true }), ...choices.map((value) => field.info(`about_${value}`, c.t(PROTECTS[value][1]), { when: { field: "protection", is: [value] } }))]
        : []),
      ...(choosesVideoBranding(c.app) ? [field.info("branding", c.t("health.videoBrandingText"), { section: c.t("health.videoBranding") }), field.switch("hideVideoBranding", c.t("health.hideBranding"), { hint: c.t("health.hideBrandingText") })] : []),
    ];
    return { fields, values: { protection: screenProtectionFormValue(c.app), hideVideoBranding: hidesVideoBranding(c.app) ? "on" : "" } };
  },
  save: {
    data: (c, { values }, _id, data) => {
      // Each is a form of its own in the dashboard: only the one that changed is sent.
      if (choosesScreenProtection(c.app) && values.protection !== screenProtectionFormValue(c.app)) data.set("save_protection", "1");
      if (choosesVideoBranding(c.app) && (values.hideVideoBranding === "on") !== hidesVideoBranding(c.app)) data.set("save_branding", "1");
    },
    action: async (data, who) => {
      const first = data.get("save_protection") || !data.get("save_branding") ? await saves(saveScreenProtectionAction)(data) : null;
      if (first && !first.ok) return first;
      return data.get("save_branding") ? saves(saveVideoBrandingAction)(data) : (first ?? { ok: true, message: who.t("phoneLook.stepSaved") });
    },
  },
};

// ——— Integrations ———

const GROUPS: { id: "content" | "payments" | "messages" | "push" | "stores"; keys: IntegrationKey[] }[] = [
  { id: "content", keys: ["website"] },
  { id: "payments", keys: ["payments"] },
  { id: "messages", keys: ["whatsapp", "mail"] },
  { id: "push", keys: ["push", "huawei_push"] },
  { id: "stores", keys: ["google_play", "app_store", "galaxy", "appgallery", "xiaomi"] },
];
const STATE_TONE: Record<IntegrationState, Parameters<typeof pill>[1]> = { connected: "success", problem: "danger", not_set: "neutral", waiting: "neutral" };
const TRACKED: readonly IntegrationKey[] = ["website", "payments", "whatsapp", "mail", "push"];

async function connections(c: Content): Promise<{ rows: Integration[]; zone: string }> {
  const license = await c.store.getLicenseForApp(c.app.clientId, c.app.id);
  const [activation, errors, zone] = await Promise.all([license ? c.store.getActivation(license.id) : null, c.store.listAppErrors({ appId: c.app.id, since: new Date(c.now.getTime() - INTEGRATION_ERROR_DAYS * 86_400_000), limit: 100 }), appZone(c.store, c.app)]);
  return { rows: integrationsOf({ app: c.app, activation, errors }), zone };
}
const reason = (c: Content, row: Integration, zone: string) => c.t(`integrations.reasons.${row.reason}` as DashKey, { subject: row.subject ?? "", date: dayTime(c, row.at, zone) ?? "" });
const nameOf = (c: Content, row: Integration) => c.t(`integrations.names.${row.key}`);
/** Where each is set on the phone. */
const whereIs = (row: Integration): To | undefined => (row.key === "payments" ? { collection: "card-gateway" } : row.href.startsWith("/dashboard/notifications") ? { collection: "store-accounts" } : placeOf(row.href));

const integrations: Collection = {
  ...lookPage,
  id: "app-integrations",
  icon: "link",
  label: (c) => c.t("integrations.title"),
  waits: async (c) => (await connections(c)).rows.filter((r) => r.state === "problem").length,
  filters: (c) => GROUPS.map((g) => ({ value: g.id, label: c.t(`integrations.groups.${g.id}`) })),
  head: async (c) => {
    const { rows } = await connections(c);
    const of = (state: IntegrationState) => rows.filter((r) => r.state === state).length;
    return [
      {
        title: null,
        text: c.t("integrations.description", { app: appName(c) }),
        tiles: [
          { label: c.t("integrations.states.connected"), value: count(c, of("connected")), detail: c.t("integrations.ofAll", { count: rows.length }), tone: "good" },
          { label: c.t("integrations.states.problem"), value: count(c, of("problem")), tone: of("problem") ? "warn" : "neutral" },
          { label: c.t("integrations.states.not_set"), value: count(c, of("not_set")) },
        ],
      },
    ];
  },
  list: async (c) => {
    const { rows, zone } = await connections(c);
    return rows
      .map((row) => ({
        id: row.key as string,
        title: nameOf(c, row),
        subtitle: reason(c, row, zone),
        status: pill(c.t(`integrations.states.${row.state}`), STATE_TONE[row.state]),
        waiting: row.state === "problem",
        meta: [row.lastCheck ? c.t("integrations.lastTest", { date: dayTime(c, row.lastCheck.at, zone)! }) : row.testable && c.t("integrations.neverTested"), row.errors.length > 0 && c.t("integrations.errorCount", { count: row.errors.length })],
        filters: GROUPS.filter((g) => g.keys.includes(row.key)).map((g) => g.id as string),
      }))
      .sort((a, b) => Number(b.waiting) - Number(a.waiting));
  },
  detail: async (c, key) => {
    const { rows, zone } = await connections(c);
    const row = rows.find((r) => r.key === key);
    if (!row) return null;
    const check = row.lastCheck;
    const sections: Section[] = [{ title: null, text: reason(c, row, zone), facts: [{ label: c.t(row.state === "not_set" ? "integrations.setUp" : "integrations.change"), value: nameOf(c, row), to: whereIs(row) }] }];
    if (row.testable) {
      sections.push({
        title: check ? c.t("integrations.lastTest", { date: dayTime(c, check.at, zone)! }) : c.t("integrations.neverTested"),
        tone: check ? (check.ok ? "good" : "bad") : "neutral",
        text: [check ? c.t(`integrations.checks.${check.code}` as DashKey, { subject: check.subject ?? "" }) : null, c.t("integrations.testHint")].filter(Boolean).join("\n"),
        lines: (check?.problems ?? []).map((problem) => ({ title: c.k(problem) })),
        actions: [{ id: "test", label: c.t("integrations.test"), tone: "primary" }],
      });
    }
    if (TRACKED.includes(row.key)) {
      sections.push({ title: c.t("integrations.errorsTitle"), text: row.errors.length ? null : c.t("integrations.noErrors"), lines: row.errors.slice(0, 5).map((e) => ({ title: e.message, detail: c.t("integrations.errorLine", { count: count(c, e.count), date: day(c, e.lastAt)! }) })) });
    }
    return { title: nameOf(c, row), status: pill(c.t(`integrations.states.${row.state}`), STATE_TONE[row.state]), sections };
  },
  acts: {
    test: {
      data: (_c, id, _v, data) => data.set("key", id),
      action: async (data) => {
        const r = await testIntegrationAction({}, data);
        // A test that says the connection fails was still made: what it found is on the page.
        return r.message?.startsWith("It didn't work") ? { ok: true, message: r.message } : r;
      },
    },
  },
};

// ——— Media: names, links and who may open a file ———

const KIND_LABEL: Record<MediaKind, DashKey> = { video: "media.video", image: "media.picture", pdf: "media.pdf", audio: "media.voice", file: "media.document" };
const LIMIT_LABEL: Partial<Record<MediaKind, DashKey>> = { video: "media.limitVideos", image: "media.limitPictures", pdf: "media.limitPdfs" };
const MEDIA_GROUPS: [string, DashKey][] = [["video", "media.videos"], ["image", "media.pictures"], ["pdf", "media.pdfs"], ["chat", "media.fromChat"]];

const who = (c: Content, f: MediaFile): Status =>
  f.status === "uploading" ? { label: c.t("media.notFinished"), tone: "warn" } : f.source === "chat" ? { label: c.t("media.chatFile"), tone: "neutral" } : isPublic(f) ? { label: c.t("media.anyone"), tone: "neutral" } : { label: c.t("media.lessonsOnly"), tone: "info" };
const openUrl = (f: MediaFile, download = false): string | null => {
  const storage = getMediaStorage();
  return storage && f.status === "ready" ? fileUrl(storage, f, { ttlSeconds: 3600, ...(download ? { download } : {}) }).url : null;
};

const media: Collection = {
  id: "app-media",
  icon: "photo_library",
  group: "app",
  permission: "media",
  modern: true,
  label: (c) => c.t("phoneLook.mediaFiles"),
  empty: (c) => c.t("media.noFiles"),
  filters: (c) => MEDIA_GROUPS.map(([value, key]) => ({ value, label: c.t(key) })),
  head: async (c) => {
    const [usage, files] = await Promise.all([appStorage(c.store, c.app, plansIn(c.lang, await effectivePlans(c.store)), c.now), c.store.listMediaFiles(c.app.id, {})]);
    const limit = usage.limitBytes;
    const of = (kind: MediaKind) => files.filter((f) => f.kind === kind && f.source !== "chat").length;
    const plan = usage.plan ? c.t("media.planStorage", { plan: usage.plan.name, storage: usage.plan.limits.storageGb === null ? c.t("media.unlimited") : formatStorage(usage.plan.limits.storageGb) }) : c.t("media.noPlan");
    return [
      ...(usage.over ? [note(c.t("phoneLook.storageOver"), "warn")] : []),
      {
        title: c.t("media.storage"),
        text: [plan + usage.active.map((p) => c.t("media.packUntil", { pack: offerName(p), date: day(c, p.activeUntil)! })).join(""), limit === null ? c.t("media.noLimit") : null].filter(Boolean).join("\n"),
        tiles: [
          { label: c.t("media.storage"), value: formatBytes(usage.usedBytes), detail: limit === null ? null : wordsOnly(c.t("media.usedOf", { used: formatBytes(usage.usedBytes), limit: formatBytes(limit) })), tone: usage.over ? "bad" : usage.share >= 0.8 ? "warn" : "neutral" },
          { label: c.t("media.files"), value: count(c, files.length) },
          { label: c.t("media.videos"), value: count(c, of("video")) },
          { label: c.t("media.pictures"), value: count(c, of("image")) },
        ],
      },
      { title: null, text: [c.t("phoneLook.mediaText"), ...MEDIA_KINDS.map((m) => c.t(LIMIT_LABEL[m.kind]!, { size: formatBytes(m.maxBytes) }))].join("\n") },
    ];
  },
  list: async (c) =>
    (await c.store.listMediaFiles(c.app.id, {})).map((f) => ({ id: f.id, title: f.name, subtitle: c.t("media.fileLine", { kind: c.t(KIND_LABEL[f.kind]), size: formatBytes(f.sizeBytes), date: day(c, f.createdAt)! }), image: f.kind === "image" ? openUrl(f) : null, status: who(c, f), filters: [f.source === "chat" ? "chat" : f.kind] })),
  detail: async (c, id) => {
    const f = isMediaId(id) ? await c.store.getMediaFile(c.app.id, id) : null;
    if (!f) return null;
    const open = openUrl(f);
    const copyable = f.status === "ready" && f.source !== "chat";
    return {
      title: f.name,
      images: [f.kind === "image" ? open : null],
      status: who(c, f),
      link: copyable ? mediaLink(appUrl(), f.id) : null,
      sections: [
        ...(f.status === "uploading" ? [note(c.t("phoneLook.carryOn"), "warn")] : []),
        {
          title: null,
          facts: [
            fact(c.t("media.kind"), c.t(KIND_LABEL[f.kind])),
            fact(c.t("media.size"), formatBytes(f.sizeBytes)),
            fact(c.t("media.added"), day(c, f.createdAt)),
            fact(c.t("media.whoOpens"), who(c, f).label),
            copyable ? fact(c.t("media.fileLink"), mediaLink(appUrl(), f.id), "code") : null,
            fact(c.t("media.open"), open, "link"),
            f.kind !== "pdf" && f.kind !== "file" ? fact(c.t("common.download"), openUrl(f, true), "link") : null,
          ],
        },
      ],
      actions: [
        ...(f.status === "ready" ? [{ id: "rename", label: c.t("media.rename"), fields: [field.text("name", c.t("media.name"), { required: true, max: 200 })], values: { name: f.name } }] : []),
        ...(copyable && f.kind !== "image" ? [f.public ? { id: "private", label: c.t("media.lessonsOnly") } : { id: "public", label: c.t("media.share"), confirm: c.t("phoneLook.shareAsk") }] : []),
      ],
      deleteText: c.t(f.status === "uploading" ? "media.cancelUpload" : "phoneLook.deleteFile"),
    };
  },
  remove: { action: says(async (data) => deleteMediaAction(data), (to, w) => (/deleted=failed/.test(to) ? { ok: false, message: w.t("media.deleteFailed") } : null)) },
  acts: {
    rename: { action: saves(renameMediaAction) },
    public: { action: async (data) => setMediaPublicAction(data), data: (_c, _id, _v, data) => data.set("public", "on") },
    private: { action: async (data) => setMediaPublicAction(data) },
  },
};

export const MORE_COLLECTIONS: readonly Collection[] = [protection, integrations, media];
