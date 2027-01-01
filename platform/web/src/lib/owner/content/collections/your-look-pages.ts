import { deleteSectionAction, saveSectionAction } from "@/app/actions/pages";
import { shareMediaAction } from "@/app/actions/media";
import { appUrl } from "../../../env";
import { parseMediaLink } from "../../../media/files";
import { newBlockId } from "../../../pages/defaults";
import { blockTexts } from "../../../pages/designs/texts";
import { BLOCK_GROUPS, BLOCK_HINTS, BLOCK_ICONS, BLOCK_LABELS, SOCIAL_LABELS } from "../../../pages/labels";
import { designSamples } from "../../../pages/layout";
import { duplicatePage, moveById, newBlock, pageLinks, renamePageLinks, samplePictures, uniqueSlug } from "../../../pages/model";
import { appVersionsInUse, devicesWithout } from "../../../pages/reach";
import { sectionBlocks } from "../../../pages/section-blocks";
import { SECTION_LIMITS } from "../../../pages/sections";
import { blockProblem, SOURCE_NAMES } from "../../../pages/sources";
import { LAYOUT_LIMITS, ownPageCount, PAGE_BACKGROUNDS, SOCIAL_NETWORKS, type BlockType, type LayoutBlock, type LayoutContent, type LayoutPage, type LayoutTab } from "../../../pages/types";
import { formatList } from "@/i18n/format";
import { notFound, OwnerError } from "../../http";
import { field, joined } from "../build";
import type { Action, Collection, Content, Field, Section } from "../types";
import { blockOf, blockPart, fieldFor } from "./your-look-blocks";
import { designOf, edits, entriesOf, isRegular, lookPage, runs, saveChanged, send, sends, type Change, type Design } from "./your-look-kit";
import { formWith, icon, joinedParts, ownIcon, read, tap, tapWords, textActs, textsIn, words, type Env, type Item, type Part } from "./your-look-parts";

/** 326 Pages & look › Pages and Tabs: the app's pages, the blocks of each, the saved blocks, the bottom tabs and the side menu. */

const common = { ...lookPage, has: isRegular } as const;

const pageOf = (draft: LayoutContent, slug: string | null): LayoutPage => {
  const page = draft.pages.find((p) => p.slug === slug);
  if (!page) throw notFound();
  return page;
};
const withPage = (draft: LayoutContent, slug: string, change: (p: LayoutPage) => LayoutPage): LayoutContent => {
  pageOf(draft, slug);
  return { ...draft, pages: draft.pages.map((p) => (p.slug === slug ? change(p) : p)) };
};
const withBlocks = (draft: LayoutContent, slug: string, change: (blocks: LayoutBlock[]) => LayoutBlock[]) => withPage(draft, slug, (p) => ({ ...p, blocks: change(p.blocks) }));
const refused = (text: string) => new OwnerError(409, "refused", text);

/** What a block says, as the editor's list does. */
const about = (block: LayoutBlock): string =>
  (block.heading || block.text || block.label || block.title || block.placeholder || (block.html ?? "").replace(/<[^>]*>/g, " ")).replace(/\s+/g, " ").trim().slice(0, 48);
const nameOf = (c: Content, block: LayoutBlock): string => [c.k(BLOCK_LABELS[block.type]), about(block)].filter(Boolean).join(": ");
const pictureOf = (block: LayoutBlock): string | null => block.image_url || block.poster_url || block.slides?.[0]?.image_url || block.cards?.[0]?.image_url || block.images?.[0]?.image_url || block.people?.[0]?.photo_url || null;

/** What a block is for; 31 a list by what it can show in this app: "Courses or blog posts". */
const hintOf = (c: Content, d: Design, type: BlockType): string => (type !== "items" ? c.k(BLOCK_HINTS[type]) : d.sources.length ? formatList(c.lang, d.sources.map((s) => c.k(SOURCE_NAMES[s])), "disjunction") : c.t("pages.entriesFrom"));

const openMenu = (draft: LayoutContent, slug: string) => (draft.menu ?? []).find((m) => m.target.type === "page" && m.target.page_slug === slug);

/** 99.3 The page in the side menu, or out of it. */
function inMenu(draft: LayoutContent, page: LayoutPage, on: boolean): LayoutContent {
  const menu = draft.menu ?? [];
  if (!on) return withMenu(draft, menu.filter((m) => !(m.target.type === "page" && m.target.page_slug === page.slug)));
  if (openMenu(draft, page.slug)) return draft;
  let id = `menu-${page.slug}`.slice(0, 40);
  for (let n = 2; menu.some((m) => m.id === id); n += 1) id = `menu-${page.slug}`.slice(0, 36) + `-${n}`;
  return { ...draft, menu: [...menu, { id, label: page.title.slice(0, 20), icon: "description", target: { type: "page", page_slug: page.slug } }] };
}
function withMenu(draft: LayoutContent, menu: LayoutTab[]): LayoutContent {
  const { menu: _old, ...rest } = draft;
  void _old;
  return menu.length ? { ...rest, menu } : rest;
}

// ——— Pages ———

function pagePart(env: Env, page: LayoutPage): Part {
  const { c, d } = env;
  const first = d.draft.pages[0]?.slug === page.slug;
  return joinedParts([
    words("title", c.t("pages.pageTitle"), { required: true, max: 60 }),
    { fields: [field.switch("show_title", c.t("pages.showTitle"))], values: (x) => ({ show_title: x.show_title === false ? "" : "on" }), read: ({ values }) => ({ show_title: values.show_title === "on" }) },
    {
      fields: [field.select("background", c.t("pages.pageBackground"), PAGE_BACKGROUNDS.map((value) => ({ value, label: c.t(value === "none" ? "pages.cornersApp" : value === "tint" ? "pages.bgTint" : "pages.bgSurface") })))],
      values: (x) => ({ background: String(x.background ?? "none") }),
      read: ({ values }) => ({ background: values.background && values.background !== "none" ? values.background : undefined }),
    },
    {
      fields: [field.url("header_image_url", c.t("pages.headerPicture")), field.find("header_image_url_media", c.t("media.chooseFrom"), { collection: "design-pictures" })],
      values: (x) => ({ header_image_url: String(x.header_image_url ?? ""), header_image_url_media: "" }),
      read: ({ values }) => ({ header_image_url: (values.header_image_url_media || values.header_image_url || "").trim() || null }),
    },
    !first && { fields: [field.switch("side_menu", c.t("pages.inSideMenu"))], values: () => ({ side_menu: openMenu(d.draft, page.slug) ? "on" : "" }), read: () => ({}) },
  ]);
}

const envOf = async (c: Content, d: Design): Promise<Env> => ({ c, d, pickable: await entriesOf(c) });
const plainEnv = (c: Content, d: Design): Env => ({ c, d, pickable: { items: {}, categories: {} } });
/** The content a form's parts are read with where the action runs. */
const asContent = (x: Change): Content => ({ ...x.c, tk: (key: string) => x.c.t(key as Parameters<Content["t"]>[0]), parent: x.parent, link: (path: string) => path, picked: {} });
const changeEnv = async (x: Change): Promise<Env> => {
  const c = asContent(x);
  return envOf(c, await designOf(c));
};

const pages: Collection = {
  ...common,
  id: "design-pages",
  icon: "article",
  parent: "app-design",
  label: (c) => c.t("pages.panelPages"),
  empty: (c) => c.t("pages.addPageFirst"),
  head: async (c) => {
    const { plan } = await designOf(c);
    return plan.editor ? (plan.basic ? [{ title: null, tone: "info", text: c.t("phoneLook.basicEditor") }] : []) : [{ title: null, tone: "info", text: c.t("pages.readyMade", { plan: plan.info?.name ?? "" }) }];
  },
  tools: async (c) => {
    const { plan, draft } = await designOf(c);
    return plan.editor && !plan.basic && ownPageCount(draft.pages) < LAYOUT_LIMITS.maxPages ? [{ id: "add", label: c.t("pages.addPage"), tone: "primary", fields: [field.text("title", c.t("pages.newPage"), { required: true, max: 60 })] }] : [];
  },
  list: async (c) => {
    const d = await designOf(c);
    if (!d.plan.editor) return [];
    return d.draft.pages.map((p, i) => {
      const wrong = p.blocks.some((b) => blockProblem(b, d.screens, d.sources));
      return {
        id: p.slug,
        title: p.title || p.slug,
        subtitle: c.t("pages.pageInfo", { slug: p.slug, count: p.blocks.length }),
        image: p.header_image_url ?? null,
        status: wrong ? { label: c.t("pages.needsFix"), tone: "warn" } : i === 0 ? { label: c.t("phoneLook.firstPage"), tone: "info" } : null,
        meta: [openMenu(d.draft, p.slug) ? c.t("pages.inSideMenu") : null],
      };
    });
  },
  detail: async (c, slug) => {
    const d = await designOf(c);
    const page = d.plan.editor ? d.draft.pages.find((p) => p.slug === slug) : undefined;
    if (!page) return null;
    const links = pageLinks(d.draft, slug);
    const room = ownPageCount(d.draft.pages) < LAYOUT_LIMITS.maxPages;
    const sections = read(plainEnv(c, d), pagePart(plainEnv(c, d), page), page as unknown as Item);
    return {
      title: page.title || page.slug,
      subtitle: c.t("pages.pageInfo", { slug: page.slug, count: page.blocks.length }),
      images: [page.header_image_url ?? null],
      sections: [
        ...sections,
        { title: c.t("pages.pageAddress"), facts: [{ label: c.t("pages.pageAddress"), value: `/${page.slug}` }], actions: [{ id: "address", label: c.t("phoneLook.changeAddress"), fields: [field.text("slug", c.t("pages.pageAddress"), { required: true, max: 40, hint: c.t("pages.pageAddressHint") })], values: { slug: page.slug } }] },
      ],
      children: [{ collection: "design-blocks", label: c.t("pages.blocks"), count: page.blocks.length }],
      actions: [...textsIn(c, d.draft, (id) => id === `page|${slug}|title`, 1), ...(!d.plan.basic && room ? [{ id: "duplicate", label: c.t("pages.duplicate") }] : [])],
      canDelete: d.draft.pages.length > 1,
      // What opens it would open nothing.
      ...(links.length ? { deleteText: c.t("pages.cantDelete", { page: page.title, links: formatList(c.lang, links.map(c.k)) }) } : {}),
    };
  },
  form: async (c, slug) => {
    const d = await designOf(c);
    const page = d.draft.pages.find((p) => p.slug === slug);
    return page && d.plan.editor ? formWith(plainEnv(c, d), pagePart(plainEnv(c, d), page), page as unknown as Item) : null;
  },
  save: {
    data: (c, sent, _id, data) => send(c, data, sent),
    action: runs(async (x) => {
      const c = asContent(x);
      const env = plainEnv(c, await designOf(c));
      const part = pagePart(env, pageOf(env.d.draft, x.id));
      return saveChanged(
        x,
        (draft) => {
          const before = pageOf(draft, x.id);
          const next = withPage(draft, x.id, (p) => Object.fromEntries(Object.entries({ ...p, ...part.read(x.typed, p as unknown as Item) }).filter(([, v]) => v !== undefined)) as unknown as LayoutPage);
          return draft.pages[0]?.slug === x.id ? next : inMenu(next, { ...before, title: x.typed.values.title?.trim() || before.title }, x.typed.values.side_menu === "on");
        },
        fieldFor(part.fields, (where) => where === `Page "${x.typed.values.title?.trim() || env.d.draft.pages.findIndex((p) => p.slug === x.id) + 1}"` || where === `Page ${env.d.draft.pages.findIndex((p) => p.slug === x.id) + 1}`),
      );
    }),
  },
  remove: {
    data: (c, _id, data) => send(c, data),
    action: edits((draft, { c, id }) => {
      const page = pageOf(draft, id);
      const links = pageLinks(draft, id);
      if (links.length) throw refused(c.t("pages.cantDelete", { page: page.title, links: formatList(c.lang, links.map(c.k)) }));
      return { ...draft, pages: draft.pages.filter((p) => p.slug !== id) };
    }),
  },
  acts: {
    ...textActs,
    add: {
      ...sends,
      action: edits(
        (draft, { c, typed }) => {
          const title = (typed.values.title ?? "").trim();
          if (ownPageCount(draft.pages) >= LAYOUT_LIMITS.maxPages) throw refused(c.t("pages.maxPages", { max: LAYOUT_LIMITS.maxPages }));
          return { ...draft, pages: [...draft.pages, { slug: uniqueSlug(title, draft.pages.map((p) => p.slug)), title, show_title: true, updated_at: c.now.toISOString(), blocks: [] }] };
        },
        () => (where, what) => (/title/i.test(what) ? "title" : null),
      ),
    },
    duplicate: {
      ...sends,
      action: edits((draft, { c, id }) => {
        const at = draft.pages.findIndex((p) => p.slug === id);
        const copy = duplicatePage(pageOf(draft, id), draft.pages.map((p) => p.slug), c.now);
        return { ...draft, pages: [...draft.pages.slice(0, at + 1), copy, ...draft.pages.slice(at + 1)] };
      }),
    },
    address: {
      ...sends,
      action: edits(
        (draft, { id, typed }) => {
          const slug = (typed.values.slug ?? "").toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40);
          pageOf(draft, id);
          return slug === id ? draft : renamePageLinks(draft, id, slug);
        },
        () => (_where, what) => (/address/i.test(what) ? "slug" : null),
      ),
    },
  },
};

// ——— The blocks of a page ———

/** What a new block needs at once, where there is no sample to start it with. */
const FIRST: Partial<Record<BlockType, (c: Content) => Field[]>> = {
  video: (c) => [field.url("new_video", c.t("pages.videoAddress"), { hint: c.t("pages.videoHint") }), field.find("new_video_media", c.t("media.chooseFrom"), { collection: "design-videos" })],
  contact: (c) => [field.phone("new_phone", c.t("pages.phone")), field.phone("new_whatsapp", c.t("pages.whatsapp")), field.email("new_email", c.t("pages.email"))],
  embed: (c) => [field.url("new_embed", c.t("pages.pageAddressField"), { required: true })],
  map: (c) => [field.place("new_map", c.t("phoneLook.onMap"), { required: true })],
  social: (c) => [field.select("new_network", c.t("pages.network"), SOCIAL_NETWORKS.map((value) => ({ value, label: c.k(SOCIAL_LABELS[value]) }))), field.url("new_profile", c.t("pages.profileAddress"), { required: true })],
};
/** Where what is wrong with it is said. */
const SAID_AT: Partial<Record<BlockType, string>> = { video: "new_video", contact: "new_phone", embed: "new_embed", map: "new_map.lat", social: "new_profile" };

async function made(x: Change, d: Design): Promise<LayoutBlock> {
  const v = x.typed.values;
  const type = v.type as BlockType;
  if (!d.blockTypes.includes(type)) throw notFound();
  const block = newBlock(type, type === "categories" ? d.categorySources : d.sources, d.screens, samplePictures(appUrl()));
  const coordinate = (text: string | undefined) => (text?.trim() ? Number(text.trim().replace(",", ".")) : null);
  if (type === "video") return { ...block, url: await sharedVideo(v.new_video_media || v.new_video || "") };
  if (type === "contact") return { ...block, phone: v.new_phone?.trim() || null, whatsapp: v.new_whatsapp?.trim() || null, email: v.new_email?.trim() || null };
  if (type === "embed") return { ...block, url: (v.new_embed ?? "").trim() };
  if (type === "map") return { ...block, latitude: coordinate(v["new_map.lat"]), longitude: coordinate(v["new_map.lng"]) };
  if (type === "social") return { ...block, profiles: [{ network: (v.new_network || "instagram") as (typeof SOCIAL_NETWORKS)[number], url: (v.new_profile ?? "").trim() }] };
  // The form's three questions read as the app writes them.
  if (type === "form" || type === "quick_links") return JSON.parse(JSON.stringify(block), (key, value: unknown) => (key === "label" && typeof value === "string" ? x.c.k(value) : value)) as LayoutBlock;
  return block;
}

/** A video of Media chosen for a page: anyone with the app may watch it, so its link opens for everyone. */
async function sharedVideo(url: string): Promise<string> {
  const id = parseMediaLink(url.trim(), appUrl());
  if (id) await shareMediaAction({ id });
  return url.trim();
}

const indexOf = (draft: LayoutContent, slug: string, id: string) => `block ${draft.pages.find((p) => p.slug === slug)!.blocks.findIndex((b) => b.id === id) + 1} (`;

const blocks: Collection = {
  ...common,
  id: "design-blocks",
  icon: "layers",
  parent: "design-pages",
  label: (c) => c.t("pages.blocks"),
  addLabel: (c) => c.t("pages.addBlock"),
  empty: (c) => c.t("phoneLook.noBlocks"),
  list: async (c) => {
    const d = await designOf(c);
    const page = pageOf(d.draft, c.parent);
    const [versions, samples] = await Promise.all([appVersionsInUse(c.store, c.app.id, c.now), designSamples(c.store, c.app, c.now)]);
    return page.blocks.map((b) => {
      const problem = blockProblem(b, d.screens, d.sources);
      const behind = devicesWithout(b.type, versions);
      return {
        id: b.id,
        title: nameOf(c, b),
        image: pictureOf(b),
        icon: BLOCK_ICONS[b.type],
        status: problem ? { label: c.t("pages.needsFix"), tone: "warn" } : samples[`${page.slug}/${b.id}`] === blockTexts(b) ? { label: c.t("pages.sample"), tone: "neutral" } : null,
        meta: [b.visibility === "signed_in" ? c.t("pages.signedIn") : b.visibility === "signed_out" ? c.t("pages.signedOut") : null, b.show ? c.t("phoneLook.sometimes") : null, behind > 0 && c.t("pages.behind", { count: behind })],
      };
    });
  },
  bulk: (c) => [
    { id: "keep", label: c.t("pages.saveSection"), fields: [field.text("name", c.t("pages.sectionName"), { required: true, max: SECTION_LIMITS.nameChars, hint: c.t("phoneLook.keepHint") })] },
    { id: "copy-to", label: c.t("pages.copyToPage"), fields: [field.find("page", c.t("pages.page"), { collection: "design-pages" }, { required: true })] },
  ],
  detail: async (c, id) => {
    const d = await designOf(c);
    const page = pageOf(d.draft, c.parent);
    const block = page.blocks.find((b) => b.id === id);
    if (!block) return null;
    const env = await envOf(c, d);
    const [versions, samples] = await Promise.all([appVersionsInUse(c.store, c.app.id, c.now), designSamples(c.store, c.app, c.now)]);
    const problem = blockProblem(block, d.screens, d.sources);
    const behind = devicesWithout(block.type, versions);
    const others = d.draft.pages.filter((p) => p.slug !== page.slug);
    const notes: Section[] = [
      ...(problem ? [{ title: c.t("pages.needsFix"), tone: "warn" as const, text: c.k(problem) }] : []),
      ...(samples[`${page.slug}/${id}`] === blockTexts(block) ? [{ title: c.t("pages.sample"), tone: "info" as const, text: c.t("pages.sampleTitle") }] : []),
      ...(behind ? [{ title: c.t("pages.behind", { count: behind }), tone: "info" as const, text: c.t("pages.behindTitle") }] : []),
    ];
    return {
      title: nameOf(c, block),
      subtitle: hintOf(c, d, block.type),
      images: [pictureOf(block)],
      sections: [...notes, ...read(env, blockPart(env, block.type), block as unknown as Item)],
      actions: [
        ...textsIn(c, d.draft, (row) => row.startsWith(`block|${page.slug}|${id}|`) || row.startsWith(`entry|${page.slug}|${id}|`) || row.startsWith(`option|${page.slug}|${id}|`), 2),
        ...(others.length ? [{ id: "copy", label: c.t("pages.copyToPage"), fields: [field.select("page", c.t("pages.page"), others.map((p) => ({ value: p.slug, label: p.title || p.slug })), { required: true })], values: { page: others[0]!.slug } } satisfies Action] : []),
      ],
      deleteText: c.t("phoneLook.deleteBlock"),
    };
  },
  form: async (c, id) => {
    const d = await designOf(c);
    const page = pageOf(d.draft, c.parent);
    if (!d.plan.editor) return null;
    if (id) {
      const block = page.blocks.find((b) => b.id === id);
      if (!block) return null;
      const env = await envOf(c, d);
      return formWith(env, blockPart(env, block.type), block as unknown as Item);
    }
    const sections = await c.store.listSavedSections(c.app.clientId);
    const groups = BLOCK_GROUPS.flatMap((g) => g.types.filter((type) => d.blockTypes.includes(type)).map((type) => ({ value: type as string, label: joined(c, [c.k(BLOCK_LABELS[type]), c.k(g.name)]) })));
    const what: Field[] = [
      field.select("type", c.t("pages.addBlock"), groups, { required: true }),
      ...d.blockTypes.map((type) => field.info(`hint_${type}`, hintOf(c, d, type), { when: { field: "type", is: [type] } })),
      ...d.blockTypes.flatMap((type) => (FIRST[type]?.(c) ?? []).map((f) => ({ ...f, when: { field: "type", is: [type] } }))),
      ...(page.blocks.length ? [field.select("before", c.t("phoneLook.where"), [{ value: "", label: c.t("phoneLook.atEnd") }, ...page.blocks.map((b) => ({ value: b.id, label: c.t("phoneLook.before", { block: nameOf(c, b) }) }))])] : []),
    ];
    return { fields: [...what, ...(!d.plan.basic && sections.length ? [field.info("saved", c.t("phoneLook.savedElsewhere"))] : [])], values: { type: "", before: "", new_network: "instagram" } };
  },
  save: {
    data: (c, sent, _id, data) => send(c, data, sent),
    action: runs(async (x) => {
      const env = await changeEnv(x);
      const page = pageOf(env.d.draft, x.parent);
      if (!x.id) {
        if (page.blocks.length >= LAYOUT_LIMITS.maxBlocks) throw refused(x.c.t("pages.maxBlocks", { max: LAYOUT_LIMITS.maxBlocks }));
        const block = await made(x, env.d);
        const at = page.blocks.findIndex((b) => b.id === x.typed.values.before);
        return saveChanged(
          x,
          (draft) => withBlocks(draft, x.parent, (list) => (at < 0 ? [...list, block] : [...list.slice(0, at), block, ...list.slice(at)])),
          (where) => (new RegExp(`block ${at < 0 ? page.blocks.length + 1 : at + 1} \\(`).test(where) && where.startsWith(`Page "${page.title}"`) ? (SAID_AT[block.type] ?? "type") : null),
          "phoneLook.blockAdded",
        );
      }
      const block = page.blocks.find((b) => b.id === x.id);
      if (!block) throw notFound();
      const part = blockPart(env, block.type);
      const next = blockOf(block, part, x.typed);
      if (block.type === "video" && next.url) next.url = await sharedVideo(next.url);
      const mine = indexOf(env.d.draft, page.slug, block.id);
      return saveChanged(x, (draft) => withBlocks(draft, x.parent, (list) => list.map((b) => (b.id === x.id ? next : b))), fieldFor(part.fields, (where) => where.startsWith(`Page "${page.title}"`) && where.includes(mine)));
    }),
  },
  remove: { data: (c, _id, data) => send(c, data), action: edits((draft, { id, parent }) => withBlocks(draft, parent, (list) => list.filter((b) => b.id !== id))) },
  move: {
    data: (c, _id, step, data) => (send(c, data), data.set("by", step === "up" ? "-1" : "1")),
    action: edits((draft, { id, parent, data }) => withBlocks(draft, parent, (list) => moveById(list, id, Number(data.get("by"))))),
  },
  acts: {
    ...textActs,
    copy: { ...sends, action: runs((x) => copied(x, [x.id])) },
    "copy-to": { ...sends, action: runs((x) => copied(x, x.items)) },
    keep: {
      ...sends,
      action: runs(async (x) => {
        const c = asContent(x);
        const page = pageOf((await designOf(c)).draft, x.parent);
        const r = await saveSectionAction(x.typed.values.name ?? "", JSON.stringify(page.blocks.filter((b) => x.items.includes(b.id))));
        if (r.ok) return { ok: true, message: c.t("pages.sectionSaved") };
        if (r.error === "name") return { errors: { name: c.t("pages.sectionErrName") } };
        return { ok: false, message: r.error === "invalid" && r.detail ? c.k(r.detail) : c.t(SECTION_ERRORS[r.error]) };
      }),
    },
  },
};
const SECTION_ERRORS = { blocks: "pages.sectionErrBlocks", too_many_blocks: "pages.sectionErrTooMany", limit: "pages.sectionErrLimit", invalid: "pages.sectionErrInvalid" } as const;

/** 99.3 Copies of blocks (with new IDs) at the end of another page. */
async function copied(x: Change, ids: string[]) {
  const d = await designOf(asContent(x));
  const to = pageOf(d.draft, x.typed.values.page ?? null);
  const list = pageOf(d.draft, x.parent).blocks.filter((b) => ids.includes(b.id));
  if (to.blocks.length + list.length > LAYOUT_LIMITS.maxBlocks) throw refused(x.c.t("pages.copyNoRoom", { page: to.title, max: LAYOUT_LIMITS.maxBlocks }));
  const state = await saveChanged(x, (draft) => withBlocks(draft, to.slug, (now) => [...now, ...list.map((b) => ({ ...structuredClone(b), id: newBlockId() }))]));
  return state.ok ? { ...state, message: x.c.t("pages.copied", { page: to.title }) } : state;
}

// ——— Saved blocks ———

const savedBlocks: Collection = {
  ...common,
  id: "design-sections",
  icon: "bookmark",
  parent: "app-design",
  label: (c) => c.t("pages.yourSections"),
  empty: (c) => c.t("phoneLook.noSaved"),
  head: async (c) => [{ title: null, text: c.t("phoneLook.savedText") }],
  list: async (c) => (await c.store.listSavedSections(c.app.clientId)).map((s) => ({ id: s.id, title: s.name, subtitle: c.t("pages.sectionCount", { count: s.blocks.length }), image: s.blocks.map(pictureOf).find(Boolean) ?? null })),
  detail: async (c, id) => {
    const saved = (await c.store.listSavedSections(c.app.clientId)).find((s) => s.id === id);
    if (!saved) return null;
    const { draft } = await designOf(c);
    return {
      title: saved.name,
      subtitle: c.t("pages.sectionCount", { count: saved.blocks.length }),
      sections: [{ title: c.t("pages.blocks"), lines: saved.blocks.map((b) => ({ title: nameOf(c, b), image: pictureOf(b) })) }],
      actions: [{ id: "add", label: c.t("phoneLook.addToPage"), tone: "primary", fields: [field.select("page", c.t("pages.page"), draft.pages.map((p) => ({ value: p.slug, label: p.title || p.slug })), { required: true })], values: { page: draft.pages[0]?.slug ?? "" } }],
      deleteText: c.t("pages.deleteSectionConfirm", { name: saved.name }),
    };
  },
  remove: { data: (c, _id, data) => send(c, data), action: runs(async (x) => ((await deleteSectionAction(x.id)).ok ? { ok: true } : { ok: false, message: x.c.t("pages.cantSave") })) },
  acts: {
    add: {
      ...sends,
      action: runs(async (x) => {
        const d = await designOf(asContent(x));
        const saved = (await x.c.store.listSavedSections(x.app.clientId)).find((s) => s.id === x.id);
        if (!saved) throw notFound();
        const page = pageOf(d.draft, x.typed.values.page ?? null);
        const { blocks: added, left } = sectionBlocks(saved, d.blockTypes);
        if (page.blocks.length + added.length > LAYOUT_LIMITS.maxBlocks) throw refused(x.c.t("pages.maxBlocks", { max: LAYOUT_LIMITS.maxBlocks }));
        return saveChanged(x, (draft) => withBlocks(draft, page.slug, (list) => [...list, ...added]), undefined, left ? "pages.sectionPartly" : "pages.sectionAdded");
      }),
    },
  },
};

// ——— Bottom tabs and the side menu ———

/** The tabs and the side menu's entries are shaped alike: a label, an icon and what each opens. */
function bar(kind: "tabs" | "menu"): Collection {
  const tabs = kind === "tabs";
  const at = tabs ? "tab" : "menu";
  const listOf = (draft: LayoutContent): LayoutTab[] => (tabs ? draft.tabs : (draft.menu ?? []));
  const put = (draft: LayoutContent, list: LayoutTab[]): LayoutContent => (tabs ? { ...draft, tabs: list } : withMenu(draft, list));
  const part = (env: Env) => joinedParts([words("label", env.c.t("pages.label"), { required: true, max: 20 }), icon(env), ownIcon(env), tap(env, "target", env.c.t("pages.opens"), false)]);
  const clean = (tab: LayoutTab): LayoutTab => Object.fromEntries(Object.entries(tab).filter(([, v]) => v !== undefined)) as unknown as LayoutTab;
  const limits = tabs ? { min: LAYOUT_LIMITS.minTabs, max: LAYOUT_LIMITS.maxTabs } : { min: 0, max: LAYOUT_LIMITS.maxMenu };
  return {
    ...common,
    id: tabs ? "design-tabs" : "design-menu",
    icon: tabs ? "space_dashboard" : "list",
    parent: "app-design",
    label: (c) => c.t(tabs ? "pages.bottomTabs" : "pages.sideMenu"),
    addLabel: (c) => c.t(tabs ? "pages.addTab" : "pages.addMenuEntry"),
    empty: (c) => c.t("pages.sideMenuText", { max: limits.max }),
    head: async (c) => [{ title: null, text: c.t(tabs ? "pages.tabsText" : "pages.sideMenuText", limits) }],
    list: async (c) => {
      const d = await designOf(c);
      return listOf(d.draft).map((entry) => {
        const opens = tapWords(c, d, entry.target);
        return { id: entry.id, title: entry.label, subtitle: opens?.text, image: entry.icon_url ?? null, icon: entry.icon, status: opens?.problem ? { label: c.t("pages.needsFix"), tone: "warn" } : null };
      });
    },
    detail: async (c, id) => {
      const d = await designOf(c);
      const entry = listOf(d.draft).find((x) => x.id === id);
      if (!entry) return null;
      const env = await envOf(c, d);
      const problem = tapWords(c, d, entry.target, env.pickable)?.problem;
      return {
        title: entry.label,
        images: [entry.icon_url ?? null],
        sections: [...(problem ? [{ title: c.t("pages.needsFix"), tone: "warn" as const, text: problem }] : []), ...read(env, part(env), entry as unknown as Item)],
        actions: textsIn(c, d.draft, (row) => row === `${at}|${id}|label`, 0),
        canDelete: listOf(d.draft).length > limits.min,
      };
    },
    form: async (c, id) => {
      const d = await designOf(c);
      const entry = id ? listOf(d.draft).find((x) => x.id === id) : ({ label: "", icon: tabs ? "star" : "info", target: { type: "page", page_slug: d.draft.pages[0]?.slug ?? "" } } satisfies Omit<LayoutTab, "id">);
      if (!entry) return null;
      const env = await envOf(c, d);
      return formWith(env, part(env), entry as unknown as Item);
    },
    save: {
      data: (c, sent, _id, data) => send(c, data, sent),
      action: runs(async (x) => {
        const env = await changeEnv(x);
        const p = part(env);
        const before = listOf(env.d.draft);
        if (!x.id && before.length >= limits.max) throw refused(x.c.t(tabs ? "phoneLook.maxTabs" : "phoneLook.maxMenu", { max: limits.max }));
        const old = x.id ? before.find((t) => t.id === x.id) : ({ id: newBlockId(tabs ? "t" : "m"), label: "", icon: "star", target: { type: "screen", screen: "account" } } satisfies LayoutTab);
        if (!old) throw notFound();
        const next = clean({ ...old, ...(p.read(x.typed, old as unknown as Item) as Partial<LayoutTab>) });
        const place = `${tabs ? "Tab" : "Menu entry"} ${x.id ? before.indexOf(old) + 1 : before.length + 1}`;
        return saveChanged(x, (draft) => put(draft, x.id ? listOf(draft).map((t) => (t.id === x.id ? next : t)) : [...listOf(draft), next]), fieldFor(p.fields, (where) => where === place));
      }),
    },
    remove: { data: (c, _id, data) => send(c, data), action: edits((draft, { id }) => put(draft, listOf(draft).filter((t) => t.id !== id))) },
    move: {
      data: (c, _id, step, data) => (send(c, data), data.set("by", step === "up" ? "-1" : "1")),
      action: edits((draft, { id, data }) => put(draft, moveById(listOf(draft), id, Number(data.get("by"))))),
    },
    acts: textActs,
  };
}

export const PAGES_COLLECTIONS: readonly Collection[] = [pages, blocks, savedBlocks, bar("tabs"), bar("menu")];
