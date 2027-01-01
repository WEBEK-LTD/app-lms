import { addArticleCategoryAction, changeArticleCategoryAction, deleteArticleAction, renameArticleCategoryAction, saveArticleAction, saveNewsSettingsAction, setArticleFeaturedAction, setArticleStatusAction } from "@/app/actions/articles";
import { sendsBreakingNews, writesArticles } from "../../../app/areas";
import type { App, Article } from "../../../data/types";
import { newsSettingsOf } from "../../../hosted/connectors/articles";
import { pushConfigured } from "../../../hosted/notify";
import { SITE_ARTICLE_PREFIX } from "../../../license/site-articles";
import { ARTICLE_AUTHOR_MAX, ARTICLE_BODY_MAX, ARTICLE_CATEGORY_NAME_MAX, ARTICLE_EXCERPT_MAX, ARTICLE_IMAGE_MAX_BYTES, ARTICLE_TITLE_MAX } from "../../../news/forms";
import { articleBody, plainText } from "../../../news/html";
import { fact, field, idOf, pictures, saves, section } from "../build";
import { redirectedTo } from "../run";
import type { Collection, Content, Field, Runs } from "../types";
import { boxes, onePicture, sampleMark, sendBoxes, ticked, webLink, zoneTime, zoneOf } from "./learn-kit";
import { samplesIn, samplesOut } from "./papers";

/** 315 The articles written in Yallapp (news apps, and beside the posts of a WordPress site), their sections and how they show. */

const has = (app: App) => writesArticles(app);
const statusOf = (c: Content, a: Article) => (a.status === "published" ? { label: c.t("articles.publishedFilter"), tone: "good" as const } : { label: c.t("articles.draft"), tone: "neutral" as const });
const articleOf = async (c: Content, id: string | null) => (idOf(id) ? c.store.getArticle(c.app.id, idOf(id)!) : null);

/** The body to read on the phone: its paragraphs and lists as lines, its pictures and videos beside it. Editing keeps the text as it was written. */
export function readable(body: string): { text: string; images: string[]; videos: string[] } {
  const { html, embeds } = articleBody(body);
  const clean = html ?? "";
  const text = clean
    .replace(/<li[^>]*>/gi, "• ")
    .split(/(<br\s*\/?>|<\/li>|<\/(?:p|h[1-6]|ul|ol|blockquote|figure|div|table|tr|section|article)>)/i)
    .map((part) => (/^<br|^<\/li/i.test(part) ? "\n" : /^<\//.test(part) ? "\n\n" : plainText(part)))
    .join("")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
  const images = [...clean.matchAll(/<img\b[^>]*?\bsrc="(https:[^"]+)"/gi)].map((m) => m[1]!.replace(/&amp;/g, "&"));
  return { text, images, videos: embeds.map((e) => e.src) };
}

/** Where the news went, said in the dashboard by its next page's address. */
export function breakingMessage(status: string): string {
  const phones = /^sent to (\d+) phones?$/.exec(status)?.[1];
  if (phones) return `Published. The breaking news was sent to phones: ${phones}.`;
  return status.startsWith("not sent") ? "Published. The breaking news wasn't sent: you've sent many notifications in a short time. Try again in an hour." : "Published. The breaking news was sent to your readers' inboxes.";
}

const saysBreaking =
  (action: Runs): Runs =>
  async (data, owner) => {
    try {
      return await action(data, owner);
    } catch (error) {
      const status = new URLSearchParams(redirectedTo(error)?.split("?")[1] ?? "").get("breaking");
      if (!status) throw error;
      return { ok: true, message: breakingMessage(status) };
    }
  };

const breakingField = (c: Content, more: Partial<Field> = {}) => field.switch("breaking", c.t("articles.breakingCheck"), { hint: c.t(pushConfigured(c.app) ? "articles.breakingPush" : "articles.breakingInbox"), ...more });

export const articles: Collection = {
  id: "articles",
  icon: "article",
  group: "content",
  permission: "catalog",
  has,
  label: (c) => c.t("articles.title"),
  addLabel: (c) => c.t("articles.write"),
  empty: (c) => c.t("phoneLearn.noArticles"),
  head: (c) => samplesIn(c, "articles"),
  filters: (c) => [
    { value: "published", label: c.t("articles.publishedFilter") },
    { value: "draft", label: c.t("articles.drafts") },
    { value: "featured", label: c.t("articles.statFeatured") },
  ],
  list: async (c) => {
    const [all, categories, zone] = await Promise.all([c.store.listArticles(c.app.id), c.store.listArticleCategories(c.app.id), zoneOf(c)]);
    const names = new Map(categories.map((x) => [x.id, x.name]));
    return [...all]
      .sort((a, b) => (b.publishedAt ?? b.createdAt).getTime() - (a.publishedAt ?? a.createdAt).getTime() || b.id - a.id)
      .map((a) => ({
        id: String(a.id),
        title: a.title,
        subtitle: a.excerpt,
        image: c.asset(a.imageAssetId),
        status: statusOf(c, a),
        meta: [
          a.publishedAt ? zoneTime(c, a.publishedAt, zone) : c.t("articles.started", { date: zoneTime(c, a.createdAt, zone)! }),
          a.author,
          a.categoryIds.flatMap((id) => names.get(id) ?? []).join(", "),
          a.featured && c.t("articles.topStory"),
          sampleMark(c, a),
        ],
        filters: [a.status, ...(a.featured ? ["featured"] : [])],
      }));
  },
  detail: async (c, id) => {
    const a = await articleOf(c, id);
    if (!a) return null;
    const [categories, zone] = await Promise.all([c.store.listArticleCategories(c.app.id), zoneOf(c)]);
    const names = new Map(categories.map((x) => [x.id, x.name]));
    const body = readable(a.body);
    const site = c.app.connector?.kind !== "articles";
    return {
      title: a.title,
      subtitle: a.author,
      images: [c.asset(a.imageAssetId), ...body.images],
      status: statusOf(c, a),
      link: a.status === "published" ? webLink(c, "article", site ? `${SITE_ARTICLE_PREFIX}${a.id}` : a.id) : null,
      sections: [
        { title: c.t("articles.summary"), text: a.excerpt },
        { title: c.t("articles.text"), text: body.text, facts: body.videos.map((src) => fact(c.t("courses.video"), src, "link")) },
        {
          title: c.t("courses.details"),
          facts: [
            fact(c.t("articles.author"), a.author),
            fact(c.t("articles.sections"), a.categoryIds.flatMap((x) => names.get(x) ?? []).join(", ")),
            fact(c.t("articles.status"), c.t(a.status === "published" ? (a.featured ? "articles.isPublishedTop" : "articles.isPublished") : a.featured ? "articles.isDraftTop" : "articles.isDraft")),
            fact(c.t("phoneLearn.publishedOn"), zoneTime(c, a.publishedAt, zone)),
            fact(c.t("phoneLearn.madeOn"), zoneTime(c, a.createdAt, zone)),
            fact(c.t("phoneLearn.changedOn"), zoneTime(c, a.updatedAt, zone)),
          ],
        },
      ],
      actions: [
        a.status === "published" ? { id: "unpublish", label: c.t("articles.unpublish") } : { id: "publish", label: c.t("articles.publish"), tone: "primary", fields: sendsBreakingNews(c.app) ? [breakingField(c)] : [] },
        a.featured ? { id: "untop", label: c.t("articles.removeTop") } : { id: "top", label: c.t("articles.makeTop") },
      ],
    };
  },
  form: async (c, id) => {
    const a = id === null ? null : await articleOf(c, id);
    if (id !== null && !a) return null;
    const categories = await c.store.listArticleCategories(c.app.id);
    const draft = a?.status !== "published";
    return {
      values: { title: a?.title ?? "", body: a?.body ?? "", excerpt: a?.excerpt ?? "", author: a?.author ?? "", ...ticked("categories", a?.categoryIds), ...(draft ? { intent: "draft", breaking: "" } : {}) },
      pictures: { image: pictures(c, a?.imageAssetId ? [a.imageAssetId] : []) },
      fields: [
        ...section(c.t("articles.article"), [
          field.text("title", c.t("common.title"), { required: true, max: ARTICLE_TITLE_MAX }),
          field.long("body", c.t("articles.text"), { required: true, max: ARTICLE_BODY_MAX, hint: c.t("articles.textHint") }),
          field.long("excerpt", c.t("articles.summary"), { max: ARTICLE_EXCERPT_MAX, hint: c.t("articles.summaryHint") }),
          field.text("author", c.t("articles.author"), { max: ARTICLE_AUTHOR_MAX, hint: c.t("articles.authorHint") }),
        ]),
        ...section(c.t("articles.picture"), [field.pictures("image", c.t("articles.picture"), 1, { hint: c.t("articles.pictureHint", { size: ARTICLE_IMAGE_MAX_BYTES / 1024 / 1024 }) })]),
        ...(categories.length ? section(c.t("articles.sections"), [field.checks("categories", c.t("articles.sections"), boxes("categories", categories.map((x) => ({ id: x.id, label: x.name }))))]) : []),
        ...(draft
          ? section(c.t("articles.publish"), [
              field.select("intent", c.t("articles.status"), [
                { value: "draft", label: c.t("articles.saveDraft") },
                { value: "publish", label: c.t("articles.publish") },
              ]),
              sendsBreakingNews(c.app) && breakingField(c, { when: { field: "intent", is: ["publish"] } }),
            ])
          : []),
      ],
    };
  },
  save: {
    action: saysBreaking(saves(saveArticleAction)),
    data: async (c, sent, id, data) => {
      onePicture(sent, data, (await articleOf(c, id))?.imageAssetId, "image", "removeImage");
      sendBoxes(sent, data, "categories");
    },
  },
  remove: { action: deleteArticleAction },
  acts: {
    ...samplesOut("articles"),
    publish: { action: saysBreaking(setArticleStatusAction), data: (_c, _id, _v, data) => data.set("status", "published") },
    unpublish: { action: setArticleStatusAction, data: (_c, _id, _v, data) => data.set("status", "draft") },
    top: { action: setArticleFeaturedAction, data: (_c, _id, _v, data) => data.set("featured", "on") },
    untop: { action: setArticleFeaturedAction, data: (_c, _id, _v, data) => data.set("featured", "off") },
  },
};

export const articleSections: Collection = {
  id: "article-sections",
  icon: "category",
  group: "content",
  permission: "catalog",
  has,
  label: (c) => c.t("articles.sections"),
  addLabel: (c) => c.t("articles.newSection"),
  empty: (c) => c.t("articles.sectionsText"),
  list: async (c) => {
    const [categories, all] = await Promise.all([c.store.listArticleCategories(c.app.id), c.store.listArticles(c.app.id)]);
    return categories.map((x) => ({ id: String(x.id), title: x.name, subtitle: c.t("articles.count", { count: all.filter((a) => a.categoryIds.includes(x.id)).length }), meta: [sampleMark(c, x)] }));
  },
  detail: async (c, id) => {
    const category = (await c.store.listArticleCategories(c.app.id)).find((x) => String(x.id) === id);
    if (!category) return null;
    const inIt = (await c.store.listArticles(c.app.id)).filter((a) => a.categoryIds.includes(category.id));
    return {
      title: category.name,
      subtitle: c.t("articles.count", { count: inIt.length }),
      sections: [{ title: c.t("articles.title"), lines: inIt.map((a) => ({ title: a.title, detail: statusOf(c, a).label, image: c.asset(a.imageAssetId) })) }],
      deleteText: c.t("phoneLearn.deleteSection"),
    };
  },
  form: async (c, id) => {
    const category = id === null ? null : (await c.store.listArticleCategories(c.app.id)).find((x) => String(x.id) === id);
    if (id !== null && !category) return null;
    return { values: { name: category?.name ?? "" }, fields: [field.text("name", c.t("common.name"), { required: true, max: ARTICLE_CATEGORY_NAME_MAX, hint: c.t("articles.sectionsText") })] };
  },
  save: { action: (data) => (data.get("id") ? renameArticleCategoryAction({}, data) : addArticleCategoryAction({}, data)) },
  remove: { action: changeArticleCategoryAction, data: (_c, _id, data) => data.set("op", "delete") },
  move: { action: changeArticleCategoryAction, data: (_c, _id, step, data) => data.set("op", step) },
};

export const articleSettings: Collection = {
  id: "article-settings",
  icon: "settings",
  group: "settings",
  permission: "catalog",
  has,
  single: true,
  label: (c) => c.t("phoneLearn.articlesInApp"),
  form: async (c) => {
    const s = await newsSettingsOf(c.store, c.app.id);
    return {
      values: { showAuthor: s.showAuthor ? "on" : "", showDates: s.showDates ? "on" : "" },
      fields: [field.switch("showAuthor", c.t("articles.showAuthor"), { hint: c.t("articles.inAppText") }), field.switch("showDates", c.t("articles.showDates"))],
    };
  },
  save: { action: saves(saveNewsSettingsAction) },
};
