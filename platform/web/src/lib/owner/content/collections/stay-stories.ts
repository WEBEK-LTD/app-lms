import { cancelMediaUploadAction, completeMediaUploadAction, deleteMediaAction, shareMediaAction, startMediaUploadAction } from "@/app/actions/media";
import { deleteStoryAction, reorderStoriesAction, saveStoryAction, setStoryEnabledAction, type StoriesResult } from "@/app/actions/stories";
import type { DashKey } from "@/i18n/dashboard";
import { appZone } from "../../../analytics/zone";
import { localToUtc, utcToLocal } from "../../../bookings/time";
import type { App, AppStory, AppStoryTexts } from "../../../data/types";
import { appUrl, encryptionKey } from "../../../env";
import type { FormState } from "../../../forms";
import { pickableContent } from "../../../hosted/pages/pickable";
import { appLanguageName } from "../../../i18n/language-names";
import { mediaLink } from "../../../media/files";
import { chunkOutcome, chunkUrl, offsetOf } from "../../../media/upload-client";
import { loadLayout } from "../../../pages/layout";
import { screenOptionsFor } from "../../../pages/sources";
import type { Action } from "../../../pages/types";
import { appLanguagesOf } from "../../../selling/store";
import { ensureStoriesSeeded, STORY_LIMITS, STORY_TEXT_PARTS, storyLanguages, storyLive } from "../../../stories";
import type { OwnerContext } from "../../http";
import { dayTime, fact, field, idOf, joined, section } from "../build";
import type { Collection, Content, Option, Sent, Status } from "../types";

/** 315 The stories every app type has (165), as Dashboard › Stories has them: their photo or video, their words in each language, the ring, the button and the dates. */

const LABELS: Record<keyof AppStoryTexts, { label: DashKey; hint?: DashKey }> = {
  kicker: { label: "stories.kicker", hint: "stories.kickerHint" },
  title: { label: "stories.storyTitle" },
  line: { label: "stories.line" },
  ring: { label: "stories.ringName", hint: "stories.ringHint" },
  button: { label: "stories.buttonText", hint: "stories.buttonHint" },
};

/** The app's languages, its main one first, then Arabic and Turkish. */
async function languagesOf(c: Content): Promise<string[]> {
  const { default: main, available } = await appLanguagesOf(c.store, c.app);
  return storyLanguages([main, ...available.filter((l) => l !== main)]);
}

const nameOf = (c: Content, s: AppStory, main: string) => s.texts[main]?.title || s.texts[main]?.ring || Object.values(s.texts).find((x) => x.title || x.ring)?.title || c.t("stories.untitled");

function whenOf(c: Content, s: AppStory, zone: string): string | null {
  const at = (d: Date) => dayTime(c, d, zone)!;
  if (s.endsAt && s.endsAt <= c.now) return c.t("stories.ended", { date: at(s.endsAt) });
  return joined(c, [s.startsAt && s.startsAt > c.now && c.t("stories.scheduled", { date: at(s.startsAt) }), s.endsAt && c.t("stories.until", { date: at(s.endsAt) })]) || null;
}

function statusOf(c: Content, s: AppStory): Status {
  if (!s.enabled) return { label: c.t("stories.off"), tone: "neutral" };
  return storyLive(s, c.now) ? { label: c.t("stories.shown"), tone: "good" } : { label: c.t("phoneStay.notNow"), tone: "info" };
}

/** What a button can open: the shop's categories and products, the Studio pages and the app's screens. */
async function choicesOf(c: Content): Promise<Record<"categories" | "products" | "pages" | "screens", Option[]>> {
  const [record, pickable, own] = await Promise.all([
    loadLayout(c.store, c.app, c.now),
    pickableContent(c.app, { store: c.store, key: encryptionKey(), assetUrl: (id) => c.asset(id) ?? "", platformUrl: appUrl() }, c.now).catch(() => null),
    c.app.connector?.kind === "catalog" ? c.store.listCatalogCategories(c.app.id) : [],
  ]);
  const categories = new Map([...own.map((x) => [String(x.id), x.name] as const), ...(pickable?.categories.products ?? []).map((x) => [x.id, x.name] as const)]);
  return {
    categories: [...categories].map(([value, label]) => ({ value, label })),
    products: (pickable?.items.products ?? []).map((p) => ({ value: p.id, label: p.title })),
    pages: record.draft.pages.map((p) => ({ value: p.slug, label: p.title || p.slug })),
    screens: screenOptionsFor(c.app)
      .filter((s) => !s.alias)
      .map((s) => ({ value: s.value, label: c.k(s.label) })),
  };
}

const isShop = (app: App) => app.appType === "store";
type Opens = "shop" | "category" | "product" | "page" | "screen" | "url" | "same";
/** `same`: something this form has no choice for (a course, an entry of another kind), kept as it is. */
function opensOf(app: App, action: Action | null): Opens {
  if (!action) return "shop";
  if (action.type === "screen") return action.screen === "courses" && action.category_id ? (isShop(app) ? "category" : "same") : "screen";
  if (action.type === "item") return isShop(app) && action.item?.source === "products" ? "product" : "same";
  if (action.type === "page" || action.type === "url") return action.type;
  return "same";
}

/** The choices, with the one saved when it isn't among them any more. */
const withSaved = (options: Option[], saved: string | null | undefined): Option[] => (saved && !options.some((o) => o.value === saved) ? [{ value: saved, label: saved }, ...options] : options);
const labelIn = (options: Option[], value: string | null | undefined) => options.find((o) => o.value === value)?.label ?? value ?? "—";

function actionOf(values: Record<string, string>, before: Action | null): Action | null {
  switch (values.opens as Opens) {
    case "category":
      return { type: "screen", screen: "courses", category_id: values.category ?? "" };
    case "product":
      return { type: "item", item: { source: "products", id: values.product ?? "" } };
    case "page":
      return { type: "page", page_slug: values.page ?? "" };
    case "screen":
      return { type: "screen", screen: (values.screen ?? "") as Action["screen"] };
    case "url":
      return { type: "url", url: values.url ?? "", open_in: values.browser === "on" ? "browser" : "in_app" };
    case "same":
      return before;
    default:
      return null;
  }
}

const local = (at: Date | null, zone: string) => {
  if (!at) return "";
  const { date, time } = utcToLocal(at, zone);
  return `${date}T${time}`;
};
/** The instant of what was typed; a text that isn't a time goes on as it is, for the dashboard's own message. */
const instant = (typed: string | undefined, zone: string) => {
  const m = /^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})/.exec(typed ?? "");
  return m ? localToUtc(m[1]!, m[2]!, zone).toISOString() : typed || null;
};

// Saving

/** Which field each of the dashboard's messages is about. */
const FIELD: Partial<Record<DashKey, string>> = {
  "stories.errPhoto": "photo",
  "stories.errVideo": "videoUrl",
  "stories.errMediaLink": "imageUrl",
  "stories.errIcon": "icon",
  "stories.errAction": "opens",
  "stories.errCategory": "categoryId",
  "stories.errDates": "endsAt",
};

function answer(owner: OwnerContext, r: StoriesResult, main = "en"): FormState {
  if (r.ok) return { ok: true, message: owner.t("stories.saved") };
  const said = r.errors.map((key) => [key === "stories.errTitle" ? `text.${main}.title` : FIELD[key], owner.t(key, { max: STORY_LIMITS.stories })] as const);
  const errors = Object.fromEntries(said.filter((x): x is [string, string] => Boolean(x[0])));
  return { ...(Object.keys(errors).length ? { errors } : {}), message: said.map((x) => x[1]).join(" ") };
}

const NO_UPLOAD = "Uploads aren't available right now.";

/** A photo from the phone into the app's Media, the way the dashboard's uploader sends it there. */
export async function toMedia(appId: string, file: File, name: string): Promise<{ ok: true; id: string } | { ok: false; message: string }> {
  const started = await startMediaUploadAction({ appId, name, size: file.size, type: file.type });
  if (!started.ok) return started;
  // A photo of the phone (3 MB at most) is one chunk.
  const sent = await fetch(chunkUrl(started.uploadUrl, 0), { method: "POST", headers: { "content-type": "application/octet-stream", "upload-offset": "0" }, body: await file.arrayBuffer(), cache: "no-store", signal: AbortSignal.timeout(60_000) }).catch(() => null);
  const outcome = sent ? chunkOutcome(sent.status, offsetOf(sent.headers.get("upload-offset"), await sent.text().catch(() => null))) : null;
  const done = outcome?.kind === "moved" && outcome.offset === file.size ? await completeMediaUploadAction({ appId, id: started.id }) : { ok: false as const, message: NO_UPLOAD };
  if (done.ok) return { ok: true, id: started.id };
  await cancelMediaUploadAction({ appId, id: started.id });
  return done;
}

async function saveStory(data: FormData, owner: OwnerContext): Promise<FormState> {
  const appId = String(data.get("app"));
  const story = JSON.parse(String(data.get("story"))) as { media: { imageUrl: string | null }; texts: Record<string, AppStoryTexts> };
  const main = String(data.get("main"));
  const photo = data.get("photo");
  let uploaded: string | null = null;
  if (photo instanceof File) {
    const sent = await toMedia(appId, photo, `${story.texts[main]?.title || story.texts[main]?.ring || "Story"}.${photo.type === "image/png" ? "png" : "jpg"}`);
    if (!sent.ok) return { errors: { photo: sent.message } };
    uploaded = sent.id;
    story.media.imageUrl = mediaLink(appUrl(), sent.id);
  }
  const id = data.get("id");
  const result = await saveStoryAction(id ? Number(id) : null, story);
  if (!result.ok && uploaded) {
    // Not saved: its photo doesn't stay in Media.
    const gone = new FormData();
    gone.set("id", uploaded);
    await deleteMediaAction(gone);
  }
  // A video chosen from Media opens for everyone with the app, as the dashboard's picker makes it.
  const video = String(data.get("share") ?? "");
  if (result.ok && video) await shareMediaAction({ id: video });
  return answer(owner, result, main);
}

export const stories: Collection = {
  id: "stories",
  icon: "auto_stories",
  group: "content",
  permission: "settings",
  has: () => true,
  label: (c) => c.t("stories.title"),
  addLabel: (c) => c.t("stories.add"),
  empty: (c) => c.t("stories.emptyText"),
  filters: (c) => [
    { value: "shown", label: c.t("stories.shown") },
    { value: "off", label: c.t("stories.off") },
  ],
  list: async (c) => {
    // The first time, the stories the app's Studio design shows are copied here, as its page does.
    if (!c.app.movedAt) await ensureStoriesSeeded(c.store, c.app, c.now);
    const [all, languages, zone] = await Promise.all([c.store.listAppStories(c.app.id), languagesOf(c), appZone(c.store, c.app)]);
    return all.map((s) => ({
      id: String(s.id),
      title: nameOf(c, s, languages[0]!),
      subtitle: s.texts[languages[0]!]?.line,
      image: s.media.imageUrl,
      status: statusOf(c, s),
      meta: [s.media.kind === "video" ? c.t("stories.video") : c.t("stories.photo"), whenOf(c, s, zone)],
      filters: [s.enabled ? "shown" : "off"],
      words: Object.values(s.texts).flatMap((x) => Object.values(x)),
    }));
  },
  detail: async (c, id) => {
    const s = idOf(id) ? await c.store.getAppStory(c.app.id, idOf(id)!) : null;
    if (!s) return null;
    const [languages, zone, choices] = await Promise.all([languagesOf(c), appZone(c.store, c.app), choicesOf(c)]);
    const main = languages[0]!;
    const opens = opensOf(c.app, s.action);
    const a = s.action;
    const button = {
      shop: () => fact(c.t("stories.opens"), c.t("stories.opensShop")),
      category: () => fact(c.t("stories.opensCategory"), labelIn(choices.categories, a!.category_id)),
      product: () => fact(c.t("pages.opensEntry"), labelIn(choices.products, a!.item?.id)),
      page: () => fact(c.t("pages.opensPage"), labelIn(choices.pages, a!.page_slug)),
      screen: () => fact(c.t("pages.opensScreen"), labelIn(choices.screens, a!.screen)),
      url: () => fact(c.t("pages.opensUrl"), a!.url, "link"),
      same: () => fact(c.t("stories.opens"), c.t("phoneStay.opensOther")),
    }[opens]();
    return {
      title: nameOf(c, s, main),
      subtitle: whenOf(c, s, zone),
      images: [s.media.imageUrl],
      status: statusOf(c, s),
      sections: [
        { title: c.t("stories.media"), facts: [fact(c.t("stories.media"), c.t(s.media.kind === "video" ? "stories.video" : "stories.photo")), fact(c.t("stories.videoLink"), s.media.kind === "video" ? s.media.videoUrl : null, "link"), fact(c.t("stories.photoLink"), s.media.imageUrl, "link")] },
        ...Object.entries(s.texts).map(([lang, words]) => ({
          title: lang === main ? c.t("stories.mainLanguage", { language: appLanguageName(lang, c.lang) }) : appLanguageName(lang, c.lang),
          facts: STORY_TEXT_PARTS.map((part) => fact(c.t(LABELS[part].label), words[part])),
        })),
        { title: c.t("stories.button"), facts: [button, s.categoryId ? fact(c.t("stories.belongsTo"), labelIn(choices.categories, s.categoryId)) : null, fact(c.t("stories.ringIcon"), s.icon, "code")] },
        { title: c.t("stories.when"), facts: [fact(c.t("stories.startsAt"), dayTime(c, s.startsAt, zone)), fact(c.t("stories.endsAt"), dayTime(c, s.endsAt, zone)), fact(c.t("phoneStay.changedOn"), dayTime(c, s.updatedAt, zone))] },
      ],
      actions: [s.enabled ? { id: "hide", label: c.t("phoneStay.turnOff") } : { id: "show", label: c.t("stories.enabled"), tone: "primary" }],
      deleteText: c.t("stories.removeConfirm", { name: nameOf(c, s, main) }),
    };
  },
  form: async (c, id) => {
    const s = idOf(id) ? await c.store.getAppStory(c.app.id, idOf(id)!) : null;
    if (id !== null && !s) return null;
    const [languages, zone, choices, videos, photos] = await Promise.all([
      languagesOf(c),
      appZone(c.store, c.app),
      choicesOf(c),
      c.store.listMediaFiles(c.app.id, { kind: "video", status: "ready", limit: 300 }),
      c.store.listMediaFiles(c.app.id, { kind: "image", status: "ready", limit: 300 }),
    ]);
    const main = languages[0]!;
    const a = s?.action ?? null;
    const opens = opensOf(c.app, a);
    const shop = isShop(c.app);
    const chosen = (value: Opens) => ({ field: "opens", is: [value] });
    const video = { field: "kind", is: ["video"] };
    const fromMedia = (files: { id: string; name: string }[]): Option[] => [{ value: "", label: c.t("phoneStay.notFromMedia") }, ...files.map((f) => ({ value: f.id, label: f.name }))];
    // A list to choose from, or its ID typed when the shop gives none.
    const pick = (name: string, label: string, options: Option[], saved: string | null | undefined, more: Parameters<typeof field.text>[2]) => (options.length ? field.select(name, label, withSaved(options, saved), more) : field.text(name, label, more));
    return {
      values: {
        kind: s?.media.kind ?? "image",
        imageUrl: "",
        photoFile: "",
        videoUrl: s?.media.videoUrl ?? "",
        videoFile: "",
        ...Object.fromEntries(languages.flatMap((lang) => STORY_TEXT_PARTS.map((part) => [`text.${lang}.${part}`, s?.texts[lang]?.[part] ?? ""]))),
        icon: s?.icon ?? "",
        opens,
        category: (opens === "category" ? a?.category_id : null) ?? choices.categories[0]?.value ?? "",
        product: (opens === "product" ? a?.item?.id : null) ?? choices.products[0]?.value ?? "",
        page: (opens === "page" ? a?.page_slug : null) ?? choices.pages[0]?.value ?? "",
        screen: (opens === "screen" ? a?.screen : null) ?? choices.screens[0]?.value ?? "",
        url: a?.url ?? "",
        browser: a?.open_in === "browser" ? "on" : "",
        categoryId: s?.categoryId ?? "",
        enabled: s && !s.enabled ? "" : "on",
        startsAt: local(s?.startsAt ?? null, zone),
        endsAt: local(s?.endsAt ?? null, zone),
      },
      pictures: { photo: s?.media.imageUrl ? [{ id: s.media.imageUrl, url: s.media.imageUrl }] : [] },
      fields: [
        ...section(c.t("stories.media"), [
          field.select("kind", c.t("stories.media"), [
            { value: "image", label: c.t("stories.photo") },
            { value: "video", label: c.t("stories.video") },
          ]),
          field.pictures("photo", c.t("stories.photo"), 1, { hint: c.t("phoneStay.storyPhotoHint") }),
          photos.length > 0 && field.select("photoFile", c.t("stories.choosePhoto"), fromMedia(photos)),
          field.url("imageUrl", c.t("stories.photoLink"), { hint: c.t("phoneStay.photoLinkHint") }),
          videos.length > 0 && field.select("videoFile", c.t("stories.chooseVideo"), fromMedia(videos), { when: video }),
          field.url("videoUrl", c.t("stories.videoLink"), { when: video }),
        ]),
        ...languages.flatMap((lang) => {
          const name = appLanguageName(lang, c.lang);
          return section(lang === main ? `${c.t("stories.words")}: ${c.t("stories.mainLanguage", { language: name })}` : `${c.t("stories.words")}: ${name}`, STORY_TEXT_PARTS.map((part) => {
            const { label, hint } = LABELS[part];
            return (part === "line" ? field.long : field.text)(`text.${lang}.${part}`, c.t(label), { max: STORY_LIMITS[part], ...(hint && lang === main ? { hint: c.t(hint) } : {}), ...(part === "title" && lang === main ? { required: true } : {}) });
          }));
        }),
        ...section(c.t("stories.ring"), [field.text("icon", c.t("stories.ringIconName"), { max: 48, hint: c.t("stories.ringIconHint") })]),
        ...section(c.t("stories.button"), [
          field.select("opens", c.t("stories.opens"), [
            ...(opens === "same" ? [{ value: "same", label: c.t("phoneStay.opensOther") }] : []),
            { value: "shop", label: c.t("stories.opensShop") },
            ...(shop
              ? [
                  { value: "category", label: c.t("stories.opensCategory") },
                  { value: "product", label: c.t("pages.opensEntry") },
                ]
              : []),
            { value: "page", label: c.t("pages.opensPage") },
            { value: "screen", label: c.t("pages.opensScreen") },
            { value: "url", label: c.t("pages.opensUrl") },
          ]),
          shop && pick("category", c.t("stories.category"), choices.categories, a?.category_id, { when: chosen("category") }),
          shop && pick("product", c.t("phoneStay.product"), choices.products, a?.item?.id, { when: chosen("product") }),
          field.select("page", c.t("pages.page"), withSaved(choices.pages, a?.page_slug), { when: chosen("page") }),
          field.select("screen", c.t("pages.screen"), withSaved(choices.screens, opens === "screen" ? a?.screen : null), { when: chosen("screen") }),
          field.url("url", c.t("pages.webAddress"), { when: chosen("url") }),
          field.switch("browser", c.t("pages.browser"), { when: chosen("url") }),
          shop && field.select("categoryId", c.t("stories.belongsTo"), [{ value: "", label: c.t("stories.noneCategory") }, ...withSaved(choices.categories, s?.categoryId)], { hint: c.t(choices.categories.length ? "stories.belongsHint" : "stories.noCategories") }),
        ]),
        ...section(c.t("stories.when"), [
          field.switch("enabled", c.t("stories.enabled")),
          field.datetime("startsAt", c.t("stories.startsAt")),
          field.datetime("endsAt", c.t("stories.endsAt"), { hint: c.t("phoneStay.storyDatesHint", { zone: zone.replace(/_/g, " ") }) }),
        ]),
      ],
    };
  },
  save: {
    action: saveStory,
    data: async (c: Content, sent: Sent, id: string | null, data: FormData) => {
      const s = idOf(id) ? await c.store.getAppStory(c.app.id, idOf(id)!) : null;
      const [languages, zone] = await Promise.all([languagesOf(c), appZone(c.store, c.app)]);
      const v = sent.values;
      const { kept = [], added = [] } = sent.pictures.photo ?? {};
      const inMedia = (file: string | undefined) => (file ? mediaLink(appUrl(), file) : null);
      const video = v.kind === "video";
      const story = {
        enabled: v.enabled === "on",
        startsAt: instant(v.startsAt, zone),
        endsAt: instant(v.endsAt, zone),
        media: { kind: video ? "video" : "image", imageUrl: inMedia(v.photoFile) ?? (v.imageUrl?.trim() || (kept[0] ?? null)), videoUrl: video ? (inMedia(v.videoFile) ?? v.videoUrl ?? null) : null },
        texts: Object.fromEntries(languages.map((lang) => [lang, Object.fromEntries(STORY_TEXT_PARTS.map((part) => [part, v[`text.${lang}.${part}`] ?? ""]))])),
        icon: v.icon?.trim() || null,
        action: actionOf(v, s?.action ?? null),
        // Only a shop's form asks for it.
        categoryId: isShop(c.app) ? v.categoryId || null : (s?.categoryId ?? null),
      };
      data.set("story", JSON.stringify(story));
      data.set("app", c.app.id);
      data.set("main", languages[0]!);
      if (video && v.videoFile) data.set("share", v.videoFile);
      if (added[0]) data.set("photo", added[0]);
    },
  },
  remove: { action: async (data) => void (await deleteStoryAction(Number(data.get("id")))) },
  move: {
    action: async (data, owner) => {
      const ids = (await owner.deps.store.listAppStories(String(data.get("app")))).map((s) => s.id);
      const from = ids.indexOf(Number(data.get("id")));
      const to = from + (data.get("step") === "up" ? -1 : 1);
      if (from < 0 || to < 0 || to >= ids.length) return;
      ids.splice(to, 0, ids.splice(from, 1)[0]!);
      await reorderStoriesAction(ids);
    },
    data: (c, _id, _step, data) => data.set("app", c.app.id),
  },
  acts: {
    show: { action: async (data, owner) => answer(owner, await setStoryEnabledAction(Number(data.get("id")), true)) },
    hide: { action: async (data, owner) => answer(owner, await setStoryEnabledAction(Number(data.get("id")), false)) },
  },
};
