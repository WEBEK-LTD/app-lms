import { removeApnsKeyAction, saveApnsKeyAction } from "@/app/actions/apns";
import { countAudienceAction, deleteCampaignAction, saveAutoNotificationsAction, saveCampaignAction, sendCampaignNowAction, stopCampaignAction } from "@/app/actions/campaigns";
import { deleteMediaAction, shareMediaAction } from "@/app/actions/media";
import { removeServiceAccountAction, saveServiceAccountAction } from "@/app/actions/notifications";
import { campaignChoices, campaignFormValues } from "@/app/dashboard/notifications/campaigns/choices";
import { refreshVisitedDays } from "../../../analytics/aggregate";
import { appZone } from "../../../analytics/zone";
import type { App, NotificationCampaign } from "../../../data/types";
import { appUrl } from "../../../env";
import { usesYallappFirebase } from "../../../firebase/mode";
import { autoKindsFor, autoOn } from "../../../hosted/auto-notifications";
import { CAMPAIGN_LIMITS, campaignStats, type CampaignStats } from "../../../hosted/campaigns";
import { notificationNumbers } from "../../../hosted/notification-numbers";
import { pushConfigured, serviceAccountOf } from "../../../hosted/notify";
import { LISTED_STATUSES } from "../../../hosted/scheduled-notifications";
import { PLAN_ENDED_MESSAGE } from "../../../hosted/send-notification";
import { apnsKeyApplies, savedApnsKey } from "../../../integrations/apns-key";
import { pushSetupOf } from "../../../license/push-setup";
import { appIsActive } from "../../../license/status";
import { mediaLink, parseMediaLink } from "../../../media/files";
import { pictureLibrary, SHAPE_NAMES } from "../../../pages/picture-library";
import { hasFeature } from "../../../plans";
import { formatNumber } from "@/i18n";
import { count, dayTime, fact, field, idOf, joined, saves, section } from "../build";
import type { Collection, Content, FormValues, Option, Runs, Section, Tile } from "../types";
import { weekdays } from "./shop-settings";
import { toMedia } from "./stay-stories";
import { inQuery, says } from "./your-parts";
import { filled, note, on, planOf, state } from "./your-people-kit";

/** 326 App notifications beside the phone's own Notify: how push reaches phones, what went out and was opened, the automatic ones and the campaigns (Dashboard › App notifications). */

const hosted = (app: App) => app.backend === "hosted";
/** Yallapp sends a WordPress site's notifications for it. */
const relayed = (app: App) => app.backend === "wordpress" && pushSetupOf(app) === "yallapp";

const openRate = (c: Content, opened: number, reached: number) => (reached > 0 ? c.t("notify.openRate", { percent: count(c, Math.round(Math.min(1, opened / reached) * 100)) }) : null);

// How push reaches the phones

function apnsSection(c: Content): Section | null {
  if (!apnsKeyApplies(c.app)) return null;
  const saved = savedApnsKey(c.app);
  const team = saved?.teamId ?? c.app.appleTeamId ?? "";
  return {
    title: c.t("apns.title"),
    tone: saved ? "good" : "neutral",
    text: [saved ? c.t("apns.direct") : c.t("apns.needed"), saved && filled(c.t("apns.saved", { keyId: saved.keyId, teamId: saved.teamId })), c.t("apns.text")].filter(Boolean).join("\n\n"),
    actions: [
      {
        id: "save_apns",
        label: c.t(saved ? "apns.replaceAction" : "apns.addAction"),
        tone: saved ? "plain" : "primary",
        fields: [
          field.file("apnsKeyFile", c.t(saved ? "apns.replaceKeyFile" : "apns.keyFile"), { required: true, accept: [".p8"], max: 1, hint: c.t("apns.keyFileHint") }),
          field.text("apnsKeyId", c.t("apns.keyId"), { max: 10, hint: c.t("apns.keyIdHint") }),
          field.text("apnsTeamId", c.t("apns.teamId"), { max: 10, hint: c.t(c.app.appleTeamId && team === c.app.appleTeamId ? "apns.teamIdFromBuild" : "apns.teamIdHint") }),
        ],
        values: { apnsKeyId: "", apnsTeamId: team },
      },
      saved ? { id: "remove_apns", label: c.t("common.remove"), tone: "danger", confirm: c.t("apns.needed") } : null,
    ],
  };
}

const push: Collection = {
  id: "push-setup",
  icon: "notifications",
  group: "people",
  permission: "notifications",
  modern: true,
  page: true,
  has: (app) => hosted(app) || relayed(app) || apnsKeyApplies(app),
  label: (c) => c.t("notify.pushFeature"),
  detail: async (c) => {
    const { app } = c;
    const apns = apnsSection(c);
    if (!hosted(app)) {
      return { title: c.t("notify.pushFeature"), sections: [note(c.t("notify.fromSite")), ...(relayed(app) ? [{ title: c.t("notify.relayTitle"), text: c.t("notify.relayText"), tone: "info" as const }] : []), ...(apns ? [apns] : [])] };
    }
    const license = c.owner.licenses.find((l) => l.appId === app.id) ?? null;
    const account = serviceAccountOf(app, c.owner.deps.encryptionKey);
    const inPlan = hasFeature((await planOf(c)) ?? { features: [] }, "push");
    const yallapp = usesYallappFirebase(app);
    const works = inPlan && pushConfigured(app) && account !== null;
    const text = yallapp
      ? [c.t(account ? "notify.yallappOn" : "notify.yallappSettingUp"), c.t("setup.pushYallappIphone"), c.t("setup.pushYallappPrivacy"), c.t("notify.yallappOwn")].map((x) => filled(x))
      : [account ? filled(c.t("notify.pushOn"), { project: account.project_id }) : c.t(inPlan ? "notify.addKey" : "notify.inboxOnly"), ...(account && !inPlan ? [c.t("notify.inboxOnly")] : [])];
    return {
      title: c.t("notify.pushFeature"),
      status: works ? state(c.t("notify.statPushOn"), "good") : state(c.t("notify.statPushOff"), "neutral"),
      sections: [
        ...(appIsActive(license, c.owner.client, c.now) ? [] : [note(license ? c.k(PLAN_ENDED_MESSAGE) : c.t("studioKit.notifyNotActive"), "warn")]),
        {
          title: c.t("notify.push"),
          text: text.join("\n\n"),
          actions: [
            !yallapp && !account ? { id: "save_key", label: c.t("notify.addKeyAction"), tone: "primary", fields: [field.file("serviceAccount", c.t("notify.keyLabel"), { required: true, accept: [".json"], max: 1, hint: c.t("notify.keyHint") })] } : null,
            !yallapp && account ? { id: "remove_key", label: c.t("notify.removeKey"), tone: "danger", confirm: c.t("notify.pushOffLine") } : null,
          ],
        },
        ...(apns ? [apns] : []),
      ],
    };
  },
  acts: {
    save_key: { permission: "settings", action: saves(saveServiceAccountAction) },
    remove_key: { permission: "settings", action: removeServiceAccountAction },
    save_apns: { permission: "settings", action: saves(saveApnsKeyAction) },
    remove_apns: { permission: "settings", action: removeApnsKeyAction },
  },
};

// What went out

const numbersOf = async (c: Content, any: boolean) => notificationNumbers(c.store, c.app.id, c.now, await appZone(c.store, c.app), any);

const sent: Collection = {
  id: "sent-notifications",
  icon: "send",
  group: "people",
  permission: "notifications",
  modern: true,
  has: hosted,
  label: (c) => `${c.t("notify.title")}: ${c.t("notify.sent")}`,
  empty: (c) => `${c.t("notify.nothingSent")} ${c.t("notify.nothingSentText")}`,
  head: async (c) => {
    const [all, customers, scheduled] = await Promise.all([c.store.listHostedBroadcasts(c.app.id, 50), c.store.countHostedUsers(c.app.id), c.store.listScheduledNotifications(c.app.id, [...LISTED_STATUSES])]);
    const { pushed, opens } = await numbersOf(c, all.length > 0);
    const month = c.now.getTime() - 30 * 86_400_000;
    const recent = all.filter((n) => n.createdAt.getTime() >= month);
    const sum = (map: Map<string, number>) => recent.reduce((total, n) => total + (map.get(String(n.id)) ?? 0), 0);
    const reached = sum(pushed);
    const opened = sum(opens);
    return [
      {
        title: c.t("notify.last30"),
        tiles: [
          { label: c.t("notify.sent"), value: count(c, recent.length), detail: reached ? c.t("notify.reachedPhones", { count: reached }) : null },
          { label: c.t("notify.opened"), value: count(c, opened), detail: openRate(c, opened, reached) },
          { label: c.t("notify.scheduled"), value: count(c, scheduled.length) },
          { label: c.t("notify.statCustomers"), value: count(c, customers) },
        ],
      },
    ];
  },
  list: async (c) => {
    const [all, zone] = await Promise.all([c.store.listHostedBroadcasts(c.app.id, 50), appZone(c.store, c.app)]);
    const { pushed, opens } = await numbersOf(c, all.length > 0);
    return all.map((n) => ({
      id: String(n.id),
      title: n.title,
      subtitle: n.body,
      image: n.imageUrl,
      meta: [dayTime(c, n.createdAt, zone), c.t("notify.reachedPhones", { count: pushed.get(String(n.id)) ?? 0 }), `${c.t("notify.opened")}: ${count(c, opens.get(String(n.id)) ?? 0)}`],
    }));
  },
  detail: async (c, id) => {
    const [all, zone] = await Promise.all([c.store.listHostedBroadcasts(c.app.id, 50), appZone(c.store, c.app)]);
    const n = all.find((x) => String(x.id) === id);
    if (!n) return null;
    const { pushed, opens } = await numbersOf(c, true);
    const phones = pushed.get(id) ?? 0;
    const opened = opens.get(id) ?? 0;
    return {
      title: n.title,
      subtitle: dayTime(c, n.createdAt, zone),
      images: [n.imageUrl ?? null],
      sections: [
        { title: c.t("notify.message"), text: n.body },
        {
          title: c.t("campaigns.numbers"),
          facts: [
            fact(c.t("notify.colSent"), dayTime(c, n.createdAt, zone)),
            { label: c.t("notify.to"), value: c.t(n.targeted ? "notify.toAudience" : "notify.toEveryone"), ...(n.targeted ? { to: { collection: "site-campaigns" } } : {}) },
            fact(c.t("notify.reached"), count(c, phones)),
            fact(c.t("notify.opened"), count(c, opened)),
            fact(c.t("notify.openRateLabel"), phones > 0 ? formatNumber(c.lang, Math.min(1, opened / phones), { style: "percent", maximumFractionDigits: 0 }) : "—"),
            fact(c.t("notify.opens"), n.link, "link"),
          ],
        },
      ],
    };
  },
};

// The ones the app sends on its own

const auto: Collection = {
  id: "auto-notifications",
  icon: "campaign",
  group: "people",
  permission: "notifications",
  modern: true,
  single: true,
  has: (app) => autoKindsFor(app).length > 0,
  label: (c) => c.t("campaigns.autoTitle"),
  head: async (c) => {
    const kinds = autoKindsFor(c.app);
    return [{ title: c.t("notify.onOf", { on: kinds.filter((k) => autoOn(c.app, k)).length, total: kinds.length }), text: c.t("campaigns.autoIntro") }];
  },
  form: async (c) => {
    const kinds = autoKindsFor(c.app);
    const { auto: numbers } = await numbersOf(c, false);
    return {
      values: Object.fromEntries(kinds.map((k) => [`auto_${k}`, on(autoOn(c.app, k))])),
      fields: kinds.map((k) => field.switch(`auto_${k}`, c.t(`campaigns.auto_${k}`), { hint: `${c.t(`campaigns.auto_${k}_text`)}\n${c.t("campaigns.autoNumbers", { people: numbers.get(`sent:${k}`) ?? 0, opened: numbers.get(`type:${k}`) ?? 0 })}` })),
    };
  },
  save: {
    action: saves(saveAutoNotificationsAction),
    data: (c, sentForm, _id, data) => {
      for (const k of autoKindsFor(c.app)) if (sentForm.values[`auto_${k}`] === "on") data.append("auto", k);
    },
  },
};

// Campaigns

const STATUS = {
  draft: ["campaigns.draft", "neutral"],
  sending: ["campaigns.sending", "warn"],
  sent: ["campaigns.sent", "good"],
  stopped: ["campaigns.stopped", "neutral"],
  failed: ["campaigns.failed", "bad"],
} as const;
const statusOf = (c: Content, x: NotificationCampaign) => {
  if (x.status === "scheduled") return state(c.t(x.repeat === "weekly" ? "campaigns.everyWeek" : "campaigns.waiting"), "info");
  const [key, tone] = STATUS[x.status];
  return state(c.t(key), tone);
};
const groupOf = (x: NotificationCampaign) => (x.status === "scheduled" || x.status === "sending" ? "waiting" : x.status === "failed" ? "stopped" : x.status);

/** "Every Monday at 18:30", and when it goes out next. */
function whenOf(c: Content, x: NotificationCampaign, zone: string): string | null {
  if (x.status !== "scheduled" || !x.sendAt) return null;
  const weekly = x.repeat === "weekly" && x.weekday !== null && x.time ? c.t("campaigns.weeklyOn", { day: weekdays(c)[x.weekday]!, time: x.time }) : null;
  return joined(c, [weekly, dayTime(c, x.sendAt, zone)]);
}

const tilesOf = (c: Content, s: CampaignStats): Tile[] => [
  { label: c.t("campaigns.people"), value: count(c, s.recipients) },
  { label: c.t("campaigns.reached"), value: count(c, s.pushed) },
  { label: c.t("campaigns.missed"), value: count(c, s.failed) },
  { label: c.t("campaigns.opened"), value: count(c, s.opened) },
  ...(s.sends > 1 ? [{ label: c.t("campaigns.sends"), value: count(c, s.sends) }] : []),
];

const WHO = { everyone: "campaigns.everyone", buyers: "campaigns.buyers", students: "campaigns.students", members: "campaigns.members", inactive: "campaigns.inactive" } as const;

/** Whom it goes to, as the form asks. */
async function audienceFacts(c: Content, x: NotificationCampaign) {
  const choices = await campaignChoices(c.store, c.app, c.lang, c.now);
  if (choices.wordpress) return [fact(c.t("campaigns.who"), c.t("campaigns.wordpressAudience"))];
  const a = x.audience;
  const names = (codes: readonly string[], list: { code: string; name: string }[]) => codes.map((code) => list.find((l) => l.code === code)?.name ?? code).join(", ");
  return [
    fact(c.t("campaigns.who"), c.t(WHO[a.who])),
    a.who === "students" ? fact(c.t("campaigns.courseLabel"), choices.courses.find((k) => k.id === a.courseId)?.title ?? c.t("campaigns.anyCourse")) : null,
    a.who === "inactive" ? fact(c.t("campaigns.inactiveFor"), c.t("campaigns.days", { count: a.inactiveDays ?? 30 })) : null,
    fact(c.t("campaigns.platforms"), a.platforms.map((p) => c.t(p === "ios" ? "campaigns.ios" : "campaigns.android")).join(", ")),
    fact(c.t("campaigns.languages"), names(a.languages, choices.languages)),
    fact(c.t("campaigns.countries"), names(a.countries, choices.countries)),
  ];
}

/** The pictures the dashboard's picker offers: the app's Media, its products' photos, its Figma look's and Yallapp's own. */
async function pictureOptions(c: Content): Promise<Option[]> {
  const base = appUrl();
  const [files, layout, products] = await Promise.all([c.store.listMediaFiles(c.app.id, { kind: "image", status: "ready", limit: 300 }), c.store.getAppLayout(c.app.id), c.app.appType === "store" ? c.store.listCatalogProducts(c.app.id) : []]);
  const photos = products.flatMap((p) => p.imageAssetIds.map((id, i) => ({ value: `${base}/api/v1/assets/${id}`, label: `${c.t("studio.pickerProducts")}: ${p.imageAssetIds.length > 1 ? `${p.name} · ${i + 1}` : p.name}` }))).slice(0, 120);
  return [
    { value: "", label: c.t("phoneStay.notFromMedia") },
    ...files.filter((f) => f.source !== "chat").map((f) => ({ value: mediaLink(base, f.id), label: f.name })),
    ...photos,
    ...(layout?.draft.figma_look?.pictures ?? []).map((p) => ({ value: `${base}/api/v1/assets/${p.asset_id}`, label: `${c.t("media.figmaPictures")}: ${p.name}` })),
    ...pictureLibrary(base).map((p) => ({ value: p.url, label: `${c.t("media.library")}: ${c.k(p.palette)} · ${c.k(SHAPE_NAMES[p.shape])}` })),
  ];
}

const WHEN = { draft: "campaigns.saveDraft", now: "campaigns.sendNow", later: "campaigns.later", weekly: "campaigns.weekly" } as const;

/** What the page an action went to says: the phone says it. */
const noticed = (action: Runs) =>
  says(action, (to) => {
    const said = inQuery(to, "notice");
    return said === null ? null : { ok: true, message: said };
  });

/** Saves it, its new picture first in the app's Media; one that wasn't saved leaves no picture there. */
async function saveWithPicture(data: FormData): Promise<Awaited<ReturnType<Runs>>> {
  const appId = String(data.get("app"));
  const photo = data.get("photo");
  let uploaded: string | null = null;
  if (photo instanceof File) {
    const sentPhoto = await toMedia(appId, photo, `${String(data.get("title") ?? "").trim() || "Campaign"}.${photo.type === "image/png" ? "png" : "jpg"}`);
    if (!sentPhoto.ok) return { errors: { picture: sentPhoto.message } };
    uploaded = sentPhoto.id;
    data.set("imageUrl", mediaLink(appUrl(), uploaded));
  } else {
    const chosen = parseMediaLink(String(data.get("imageUrl") ?? ""), appUrl());
    if (chosen && data.get("chosen") === "on") await shareMediaAction({ id: chosen });
  }
  const said = await saveCampaignAction({}, data);
  // A draft kept although it couldn't be sent keeps its picture too.
  if (uploaded && said.errors) {
    const gone = new FormData();
    gone.set("id", uploaded);
    await deleteMediaAction(gone);
  }
  if (!said.errors) return said;
  const at: Record<string, string> = { image: "picture", send_at: data.get("when") === "weekly" ? "weekday" : "date", audience: "who" };
  return { ...said, errors: Object.fromEntries(Object.entries(said.errors).map(([name, text]) => [at[name] ?? name, text])) };
}

const campaigns: Collection = {
  id: "site-campaigns",
  icon: "campaign",
  group: "people",
  permission: "notifications",
  modern: true,
  has: (app) => hosted(app) || app.backend === "wordpress",
  label: (c) => (c.app.connector?.kind === "campaigns" ? `${c.t("notify.title")}: ${c.t("campaigns.title")}` : c.t("campaigns.title")),
  addLabel: (c) => c.t("campaigns.newCampaign"),
  empty: (c) => `${c.t("campaigns.none")} ${c.t("campaigns.noneText")}`,
  head: async (c) => {
    const all = await c.store.listNotificationCampaigns(c.app.id, CAMPAIGN_LIMITS.kept);
    const of = (group: string) => count(c, all.filter((x) => groupOf(x) === group).length);
    return [
      note([c.t("campaigns.intro"), all.some((x) => x.lastSentAt) && c.t("campaigns.opensNote")].filter(Boolean).join(" ")),
      ...(all.length
        ? [
            {
              title: null,
              tiles: [
                { label: c.t("campaigns.title"), value: count(c, all.length) },
                { label: c.t("campaigns.waiting"), value: of("waiting") },
                { label: c.t("campaigns.sent"), value: of("sent") },
                { label: c.t("campaigns.draft"), value: of("draft") },
              ],
            },
          ]
        : []),
    ];
  },
  filters: (c) => [
    { value: "waiting", label: c.t("campaigns.waiting") },
    { value: "sent", label: c.t("campaigns.sent") },
    { value: "draft", label: c.t("campaigns.draft") },
    { value: "stopped", label: c.t("campaigns.stopped") },
  ],
  list: async (c) => {
    const [all, zone] = await Promise.all([c.store.listNotificationCampaigns(c.app.id, CAMPAIGN_LIMITS.kept), appZone(c.store, c.app)]);
    if (all.some((x) => x.lastSentAt)) await refreshVisitedDays(c.store, c.app.id, c.now, zone);
    const stats = await campaignStats(c.store, c.app, all, c.now);
    return all.map((x) => {
      const s = stats.get(x.id);
      return {
        id: String(x.id),
        title: x.title,
        subtitle: x.body,
        image: x.imageUrl,
        status: statusOf(c, x),
        meta: [whenOf(c, x, zone), ...(x.status !== "scheduled" && s?.sends ? [...tilesOf(c, s).map((t) => `${t.label}: ${t.value}`), s.waiting > 0 && c.t("campaigns.siteWaiting")] : [])],
        filters: [groupOf(x)],
      };
    });
  },
  detail: async (c, id) => {
    const x = idOf(id) ? await c.store.getNotificationCampaign(c.app.id, idOf(id)!) : null;
    if (!x) return null;
    const zone = await appZone(c.store, c.app);
    if (x.lastSentAt) await refreshVisitedDays(c.store, c.app.id, c.now, zone);
    const [sends, stats, audience] = await Promise.all([c.store.listCampaignSends(c.app.id, [x.id]), campaignStats(c.store, c.app, [x], c.now), audienceFacts(c, x)]);
    const s = stats.get(x.id);
    return {
      title: x.title,
      status: statusOf(c, x),
      images: [x.imageUrl],
      sections: [
        ...(x.result && x.status === "failed" ? [{ title: c.t("campaigns.lastResult"), text: c.k(x.result), tone: "bad" as const }] : []),
        ...(s && s.sends > 0 ? [{ title: c.t("campaigns.numbers"), tiles: tilesOf(c, s), text: [c.t("campaigns.opensNote"), s.waiting > 0 && c.t("campaigns.siteWaiting")].filter(Boolean).join(" ") }] : []),
        { title: c.t("campaigns.message"), text: x.body },
        { title: null, facts: [fact(c.t("campaigns.when"), whenOf(c, x, zone)), ...audience, x.link ? fact(c.t("campaigns.opens"), x.link, "link") : fact(c.t("campaigns.opens"), c.t("campaigns.openApp"))] },
        {
          title: c.t("campaigns.history"),
          lines: sends.slice(0, 30).map((one) => ({
            title: dayTime(c, one.sentAt, zone)!,
            detail: joined(c, [`${c.t("campaigns.people")} ${count(c, one.recipients)}`, `${c.t("campaigns.reached")} ${count(c, one.pushed)}`, `${c.t("campaigns.missed")} ${count(c, one.failed)}`]),
          })),
        },
      ],
      actions: [
        ...(x.status === "draft" ? [{ id: "send", label: c.t("campaigns.sendNow"), tone: "primary" as const, confirm: `${c.t("campaigns.who")}: ${c.t(WHO[x.audience.who])}` }] : []),
        ...(x.status === "scheduled" ? [{ id: "stop", label: c.t(x.repeat === "weekly" ? "campaigns.stop" : "campaigns.backToDraft") }] : []),
      ],
      canEdit: x.status === "draft" || x.status === "scheduled",
      canDelete: x.status !== "sending",
      deleteText: filled(c.t("campaigns.delete", { title: x.title })),
    };
  },
  tools: (c) => (c.app.backend === "wordpress" ? [] : [{ id: "count", label: c.t("campaigns.who"), withForm: true }]),
  form: async (c, id) => {
    const x = id && idOf(id) ? await c.store.getNotificationCampaign(c.app.id, idOf(id)!) : null;
    if (id && (!x || (x.status !== "draft" && x.status !== "scheduled"))) return null;
    const [choices, zone, pictures] = await Promise.all([campaignChoices(c.store, c.app, c.lang, c.now), appZone(c.store, c.app), pictureOptions(c)]);
    const v = campaignFormValues(c.app, x, zone, appUrl());
    const days = weekdays(c);
    const who = (is: string[]) => ({ field: "who", is });
    const timed = { field: "when", is: ["later", "weekly"] };
    const values: FormValues = {
      values: {
        title: v.title,
        body: v.body,
        imageUrl: "",
        open: v.open,
        page: v.page || (choices.pages[0]?.slug ?? ""),
        url: v.url,
        who: v.who,
        courseId: v.courseId,
        inactiveDays: v.inactiveDays || "30",
        platforms: JSON.stringify(v.platforms),
        languages: JSON.stringify(v.languages),
        countries: JSON.stringify(v.countries),
        // A new one waits as a draft until something else is chosen.
        when: x ? v.when : "draft",
        date: v.date || choices.today,
        time: v.time,
        weekday: v.weekday || "1",
      },
      pictures: { picture: v.imageUrl ? [{ id: v.imageUrl, url: v.imageUrl }] : [] },
    };
    return {
      ...values,
      fields: [
        field.text("title", c.t("notify.titleLabel"), { required: true, max: choices.titleMax }),
        field.long("body", c.t("notify.message"), { required: true, max: choices.bodyMax }),
        ...section(c.t("campaigns.picture"), [field.pictures("picture", c.t("campaigns.picture"), 1, { hint: c.t("campaigns.pictureHint") }), field.select("imageUrl", c.t("campaigns.choosePicture"), pictures)]),
        ...section(c.t("campaigns.opens"), [
          field.select("open", c.t("campaigns.opens"), [{ value: "none", label: c.t("campaigns.openApp") }, ...(choices.pages.length ? [{ value: "page", label: c.t("campaigns.openPage") }] : []), { value: "link", label: c.t("campaigns.openLink") }]),
          choices.pages.length > 0 && field.select("page", c.t("campaigns.pageLabel"), choices.pages.map((p) => ({ value: p.slug, label: p.title })), { when: { field: "open", is: ["page"] } }),
          field.url("url", c.t("campaigns.urlLabel"), { required: true, when: { field: "open", is: ["link"] } }),
        ]),
        ...(choices.wordpress
          ? section(c.t("campaigns.who"), [field.info("everyone", c.t("campaigns.wordpressAudience"))])
          : section(c.t("campaigns.who"), [
              field.select("who", c.t("campaigns.who"), choices.kinds.map((k) => ({ value: k, label: c.t(WHO[k as keyof typeof WHO]) }))),
              choices.courses.length > 0 && field.select("courseId", c.t("campaigns.courseLabel"), [{ value: "", label: c.t("campaigns.anyCourse") }, ...choices.courses.map((k) => ({ value: String(k.id), label: k.title }))], { when: who(["students"]) }),
              field.select("inactiveDays", c.t("campaigns.inactiveFor"), choices.inactiveDays.map((d) => ({ value: String(d), label: c.t("campaigns.days", { count: d }) })), { when: who(["inactive"]) }),
              field.many("platforms", c.t("campaigns.platforms"), [{ value: "android", label: c.t("campaigns.android") }, { value: "ios", label: c.t("campaigns.ios") }], { hint: `${c.t("campaigns.narrow")}. ${c.t("campaigns.narrowHint")}` }),
              choices.languages.length > 0 && field.many("languages", c.t("campaigns.languages"), choices.languages.map((l) => ({ value: l.code, label: l.name }))),
              field.many("countries", c.t("campaigns.countries"), choices.countries.map((k) => ({ value: k.code, label: k.name }))),
            ])),
        ...section(c.t("campaigns.when"), [
          field.select("when", c.t("campaigns.when"), (["draft", "now", "later", "weekly"] as const).map((w) => ({ value: w, label: c.t(WHEN[w]) }))),
          field.date("date", c.t("notify.date"), { required: true, when: { field: "when", is: ["later"] } }),
          field.select("weekday", c.t("campaigns.day"), days.map((name, i) => ({ value: String(i), label: name })), { when: { field: "when", is: ["weekly"] } }),
          field.time("time", c.t("notify.time"), { required: true, when: timed, hint: c.t("notify.zoneHint", { zone: choices.zone }) }),
        ]),
      ],
    };
  },
  save: {
    action: noticed(saveWithPicture),
    data: (c, form, _id, data) => {
      const { kept = [], added = [] } = form.pictures.picture ?? {};
      data.set("app", c.app.id);
      if (form.values.imageUrl) data.set("chosen", "on");
      else data.set("imageUrl", kept[0] ?? "");
      if (added[0]) data.set("photo", added[0]);
      if (c.app.backend === "wordpress") data.set("who", "everyone");
    },
  },
  remove: { action: deleteCampaignAction },
  acts: {
    send: { action: noticed(sendCampaignNowAction) },
    stop: { action: noticed(stopCampaignAction) },
    count: {
      action: async (data, owner) => {
        const { count: people } = await countAudienceAction({
          who: String(data.get("who") || "everyone"),
          courseId: String(data.get("courseId") ?? ""),
          inactiveDays: String(data.get("inactiveDays") || "30"),
          languages: data.getAll("languages").map(String),
          platforms: data.getAll("platforms").map(String),
          countries: data.getAll("countries").map(String),
        });
        return people === null ? { message: "Choose who gets it." } : { ok: true, message: owner.t("campaigns.count", { count: people }) };
      },
    },
  },
};

export const NOTIFY: readonly Collection[] = [push, auto, sent, campaigns];
