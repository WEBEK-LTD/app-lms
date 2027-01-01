import { saveStudioTemplateAction } from "@/app/actions/studio";
import { getBlobStore } from "../../../blobs";
import { hasFeature } from "../../../plans";
import type { LayoutContent, StudioNode, StudioPage } from "../../../pages/types";
import { isTemplateNewsTicker } from "../../../school/news-ticker";
import { forPaste, readCopied, readStyle, styleOf, stylePatch } from "../../../studio/clipboard";
import { automaticSize, backToAutomatic, byHand as sizeByHand, sizedByHand } from "../../../studio/auto-size";
import { duplicateNode, holdsChildren, insertNode, isInside, moveNode, placeOf, removeNode, updateNode, wrapNode } from "../../../studio/edit";
import { elementInfo, ELEMENTS, newNode, newNodeId, offeredToShop, type ElementInfo, type ElementPreset, type NewText } from "../../../studio/elements";
import { textColourFor, wordTranslations } from "../../../studio/new-text";
import { PREMIUM_MAPS } from "../../../studio/premium-maps";
import { sectionsFor } from "../../../studio/sections";
import { templateCategoryList } from "../../../studio/shop-categories";
import { shopElementsOf } from "../../../studio/shop-types";
import { forTablet, tabletPatch } from "../../../studio/tablet";
import { allNodes, findNode } from "../../../studio/tree";
import { inTemplateFaculty } from "../../../teachers/faculty";
import { appWord, type AppWord } from "../../../studio/app-words";
import { field } from "../build";
import type { Action, Act, Collection, Content, Option, Row, Section } from "../types";
import { Answers, applied, formOf, shownUrl, when, controlsOf, type Control } from "./your-studio-controls";
import { changes, doing, draftActs, draftOf, draftTools, gone, keep, moves, onPage, pageOf, planOf, Refused, removes, savesDraft, studioOnly, wrong, type Ask } from "./your-studio-draft";
import { byHand, colourControls, contentControls, firstByHand, fromStoriesPage, holderName, motionControls, placeControls, shapeControls, showControls, sizeControls, sizeOf, tapControls, textControls, type Spot } from "./your-studio-element";
import { designWords, devicePick, fitOf, kitOf, languagePick, opensName, premiumWords, type Kit } from "./your-studio-kit";
import { listsOf, partsParent } from "./your-studio-lists";
import { countOf, elementName, kindName, pictureOf, summaryOf, wordsOf } from "./your-studio-names";

/**
 * 326 The elements of a Studio page, level by level (a section, then what it
 * holds), each with everything the editor's inspector sets. `<page>` lists a
 * page's sections, `<page>:<element>` what an element holds.
 */

export const blocksParent = (slug: string, nodeId?: string) => (nodeId ? `${slug}:${nodeId}` : slug);

function whereIn(parent: string | null): { slug: string; holderId: string | null } {
  const [slug = "", holderId = null] = (parent ?? "").split(":");
  return { slug, holderId };
}

/** The page and what the list is of. */
async function opened(c: Content, layout?: LayoutContent): Promise<{ slug: string; page: StudioPage; holder: StudioNode } | null> {
  const { slug, holderId } = whereIn(c.parent);
  const page = pageOf(layout ?? (await draftOf(c)).layout, slug)?.studio;
  const holder = page ? (holderId ? findNode(page.body, holderId) : page.body) : null;
  return page && holder ? { slug, page, holder } : null;
}

function spotOf(k: Kit, page: StudioPage, id: string): Spot | null {
  const node = findNode(page.body, id);
  if (!node) return null;
  const place = placeOf(page.body, id);
  const parent = place?.parent ?? allNodes(page).find((n) => n.card?.id === id) ?? null;
  return { page, node, shown: k.tablet ? forTablet(node) : node, parent, index: place?.index ?? 0 };
}

const rowOf = (c: Content, node: StudioNode): Row => {
  const name = elementName(c, node);
  const kind = kindName(c, node.type, node.source);
  const inside = countOf(node);
  return {
    id: node.id,
    title: name,
    subtitle: summaryOf(node) || null,
    image: shownUrl(c, pictureOf(node)),
    icon: elementInfo(node.type).icon,
    status: node.hidden ? { label: c.t("studio.hiddenInApp"), tone: "neutral" } : null,
    meta: [name.startsWith(kind) ? null : kind, inside ? c.t("phoneStudio.insideCount", { count: inside }) : null],
    words: wordsOf(node, true),
  };
};

// Changing one element

/** The element's own fields after some controls, kept for tablets when that is what is changed. */
async function changed(k: Kit, s: Spot, controls: readonly Control<StudioNode>[], v: Answers, first: Partial<StudioNode> = {}): Promise<Partial<StudioNode>> {
  const start = { ...s.shown, ...first };
  const next = await applied<StudioNode>(start, controls, v);
  const patch: Record<string, unknown> = {};
  for (const key of new Set([...Object.keys(s.shown), ...Object.keys(next)]) as Set<keyof StudioNode>) {
    if (JSON.stringify(next[key]) !== JSON.stringify(s.shown[key])) patch[key] = next[key];
  }
  const done = patch as Partial<StudioNode>;
  return k.tablet ? { ...first, ...tabletPatch({ ...s.node, ...first }, Object.fromEntries(Object.entries(done).filter(([key]) => key !== "manual_size" && !(key in first && done[key as keyof StudioNode] === first[key as keyof StudioNode])))) } : done;
}

type Group = (k: Kit, s: Spot) => Control<StudioNode>[] | Promise<Control<StudioNode>[]>;

/** One of an element's forms. */
const formAct = (group: Group, first?: (k: Kit, s: Spot) => Partial<StudioNode>): Act =>
  changes(async (ask, layout) => {
    const { c, id, sent } = ask;
    const here = await opened(c, layout);
    const k = await kitOf(c);
    const s = here ? spotOf(k, here.page, id) : null;
    if (!here || !s) throw gone(c);
    const controls = await group(k, s);
    // A size sent back as it was shown stays automatic.
    if (first && Object.entries(formOf(s.shown, controls).values).every(([name, value]) => (sent.values[name] ?? "") === value)) return layout;
    const patch = await changed(k, s, controls, new Answers(c, sent), first?.(k, s));
    return onPage(layout, here.slug, c, (page) => (Object.keys(patch).length ? updateNode(page, id, patch) : page));
  });

/** A button that changes the page around the element. */
const pageAct = (run: (page: StudioPage, ask: Ask, k: Kit, s: Spot) => StudioPage | Promise<StudioPage>, message?: (c: Content) => string): Act =>
  changes(async (ask, layout) => {
    const { c, id } = ask;
    const here = await opened(c, layout);
    const k = await kitOf(c);
    const s = here ? spotOf(k, here.page, id) : null;
    if (!here || !s) throw gone(c);
    const next = await run(here.page, ask, k, s);
    return { layout: onPage(layout, here.slug, c, () => next), ...(message ? { message: message(c) } : {}) };
  });

// Copying: kept for the person, so it can be pasted on another page or in another project

interface Clip {
  node?: StudioNode;
  style?: unknown;
}
const clipKey = (c: Content) => `studio-copied/${c.owner.user.id}.json`;
export async function clipOf(c: Content): Promise<Clip> {
  try {
    const found = await getBlobStore().get(clipKey(c));
    return found ? (JSON.parse(Buffer.from(found.data).toString("utf8")) as Clip) : {};
  } catch {
    return {};
  }
}
const clip = async (c: Content, change: Clip) => getBlobStore().put(clipKey(c), Buffer.from(JSON.stringify({ ...(await clipOf(c)), ...change })), "application/json");

// What can be added

function offered(k: Kit, e: Pick<ElementInfo, "only" | "shops"> & { type?: string }): boolean {
  const { type, vertical } = k.kind;
  const mine = { marketplace: vertical === "marketplace", academy: type === "lms", orders: type === "food", trips: type === "delivery" || type === "rides", school: type === "school", store: k.source === "products" };
  // A list of categories the app doesn't have can never be filled in.
  return (!e.only || mine[e.only]) && offeredToShop(e, shopElementsOf(k.c.app)) && (e.type !== "categories" || k.categorySources.length > 0);
}

/** Everything the editor's side panel offers: its elements, the premium maps and the ready sections, each under its group's name. */
export function kindsOf(k: Kit): Option[] {
  const { c } = k;
  const groups = { layout: c.t("studio.groupLayout"), content: c.t("studio.groupContent"), more: c.t("studio.groupMore"), premium: c.t("studio.groupPremium"), product: c.t("studio.groupProduct") };
  const elements = ELEMENTS.filter((e) => offered(k, e));
  return [
    ...(Object.keys(groups) as (keyof typeof groups)[]).flatMap((group) => elements.filter((e) => e.group === group).map((e) => ({ value: `new:${e.type}${e.preset ? `:${e.preset}` : ""}`, label: `${kindName(c, e.type, k.source, e.preset)} · ${groups[group]}` }))),
    ...PREMIUM_MAPS.filter((m) => offered(k, { only: m.only as ElementInfo["only"] })).map((m) => ({ value: `map:${m.id}`, label: `${c.tk(`studio.pmap_${m.id}`)} · ${c.t("studio.pmapGroup")}` })),
    ...sectionsFor(k.kind, { categories: k.categorySources.length > 0 }).map((x) => ({ value: `section:${x.id}`, label: `${c.tk(`studio.sec_${x.id}`)} · ${c.t("studio.sections")}` })),
  ];
}

const NEW_WORDS: Record<NewText, AppWord> = {
  text: "newText",
  button: "newButton",
  search: "newSearch",
  ratings: "newRatings",
  field: "newField",
  question: "newQuestion",
  answer: "newAnswer",
  tab: "newTab",
  ended: "newEnded",
  bullets: "newBullets",
  flash: "newFlash",
  sizeFinder: "newSizeFinder",
  sizeButton: "newSizeButton",
  swatches: "newSwatches",
  swatchButton: "newSwatchButton",
  quiz: "newQuiz",
  quizQuestion: "newQuizQuestion",
  quizAnswers: "newQuizAnswers",
  quizResult: "newQuizResult",
  quizResultText: "newQuizResultText",
  quizButton: "newQuizButton",
};

/** A new element as the editor makes it, its words in the app's main language. */
function made(k: Kit, kind: string): StudioNode | null {
  const { c } = k;
  const app = c.app.appName ?? "";
  const { main, languages } = k.draft;
  const [what, id, preset] = kind.split(":") as [string, string, ElementPreset | undefined];
  const premium = premiumWords(k);
  if (what === "section") return sectionsFor(k.kind, { categories: k.categorySources.length > 0 }).find((x) => x.id === id)?.make(designWords(k)) ?? null;
  if (what === "map") return PREMIUM_MAPS.find((m) => m.id === id)?.make({ newId: newNodeId, words: premium.map }) ?? null;
  const info = ELEMENTS.find((e) => e.type === id && e.preset === preset && offered(k, e));
  if (!info) return null;
  const node = newNode(info.type, { source: info.type === "categories" ? (k.categorySources[0] ?? null) : k.source, brand: c.app.primaryColor, text: (key) => appWord(main, NEW_WORDS[key], app), orders: k.kind.vertical === "marketplace" ? "market_order" : "food_order", preset: info.preset, premiumWords: premium.motion, premium: premium.content });
  // An entry of it that opens a screen this app doesn't have opens nothing yet.
  const screens = k.screens.map((x) => x.value);
  if (node.entries?.some((e) => e.action?.type === "screen" && !screens.includes(e.action.screen!))) return { ...node, entries: node.entries.map((e) => (e.action?.type === "screen" && !screens.includes(e.action.screen!) ? { ...e, action: null } : e)) };
  const translations = info.type === "text" ? wordTranslations("newText", main, languages, app) : undefined;
  return translations ? { ...node, translations } : node;
}

/** What some elements can't be without: asked for as they are added (the editor keeps them unsaved until then). */
interface Needed {
  picture?: string;
  before?: string;
  after?: string;
  video?: string;
}
const NEEDS = { "new:image": ["picture"], "new:gallery": ["photos"], "new:before_after": ["before", "after"], "new:video": ["video"] } as const;
const PHOTOS_AT_ONCE = 10;
function neededBy(k: Kit): Control<Needed>[] {
  const { c } = k;
  const f = controlsOf<Needed>(c, k.place);
  return [
    ...when<Needed>("kind", ["new:image"], [f.photo("picture", c.t("studio.picture"))]),
    ...when<Needed>("kind", ["new:gallery"], [{ fields: () => [field.pictures("photos", c.t("studio.pmPhotos"), PHOTOS_AT_ONCE), field.many("photos.pick", c.t("phoneStudio.pickPicture"), [], { from: { collection: "studio-pictures", picks: { kind: "image" } }, hint: c.t("phoneStudio.pickPictureHint") })], values: () => ({ "photos.pick": "[]" }), pictures: () => ({ photos: [] }) }]),
    ...when<Needed>("kind", ["new:before_after"], [f.photo("before", c.t("studio.pmBefore")), f.photo("after", c.t("studio.pmAfter"))]),
    ...when<Needed>("kind", ["new:video"], [f.photo("video", c.t("studio.videoUrl"), { kind: "video" })]),
  ];
}

async function withNeeded(k: Kit, kind: string, node: StudioNode, v: Answers): Promise<StudioNode> {
  const { c } = k;
  const names = NEEDS[kind as keyof typeof NEEDS] as readonly string[] | undefined;
  if (!names) return node;
  if (kind === "new:gallery") {
    const photos: string[] = [];
    for (const file of v.picture("photos").added) photos.push(await keep.picture(c, file));
    for (const id of v.many("photos.pick").slice(0, PHOTOS_AT_ONCE)) {
      const url = await keep.chosen(id);
      if (url) photos.push(url);
    }
    if (!photos.length) throw wrong("photos", c.t("phoneStudio.needsPicture"));
    return { ...node, images: photos.map((image_url) => ({ image_url, caption: null })) };
  }
  const given = await applied<Needed>({}, neededBy(k), v);
  const missing = names.find((name) => !given[name as keyof Needed]);
  if (missing) throw wrong(missing, c.t(missing === "video" ? "phoneStudio.needsVideo" : "phoneStudio.needsPicture"));
  if (kind === "new:before_after") return { ...node, images: [given.before!, given.after!].map((image_url, i) => ({ caption: null, ...node.images?.[i], image_url })) };
  return kind === "new:video" ? { ...node, video_url: given.video } : { ...node, image_url: given.picture };
}

/** Where something goes in what the list is of. */
const places = (c: Content, holder: StudioNode): Option[] => [{ value: "end", label: c.t("phoneStudio.atEnd") }, { value: "start", label: c.t("phoneStudio.atStart") }, ...(holder.children ?? []).slice(0, -1).map((n) => ({ value: n.id, label: c.t("phoneStudio.after", { name: elementName(c, n) }) }))];
const indexFor = (holder: StudioNode, at: string) => (at === "start" ? 0 : at === "end" || !at ? undefined : (holder.children ?? []).findIndex((n) => n.id === at) + 1 || undefined);

/** Every layout of the page something can go in, by where it is. */
function holders(c: Content, page: StudioPage, except?: string): Option[] {
  const out: Option[] = [];
  const walk = (node: StudioNode, depth: number) => {
    if (node.id === except || !holdsChildren(node)) return;
    out.push({ value: node.id, label: depth === 0 ? c.t("phoneStudio.thePage") : `${"› ".repeat(depth)}${elementName(c, node)}` });
    node.children?.forEach((child) => walk(child, depth + 1));
  };
  walk(page.body, 0);
  return out;
}

// The page of one element

const GROUPS = {
  content: contentControls,
  size: (k, s) => sizeControls(k, s),
  place: (k, s) => placeControls(k, s),
  colours: (k, s) => colourControls(k, s),
  text: (k, s) => textControls(k, s),
  shape: (k, s) => shapeControls(k, s),
  tap: (k, s) => tapControls(k, s),
  motion: (k) => motionControls(k),
  shows: (k, s) => showControls(k, s),
} satisfies Record<string, Group>;

const sizeText = (c: Content, size: StudioNode["width"]) => (typeof size === "number" ? `${size} px` : c.t(size === "fill" ? "studio.fill" : size === "hug" ? "studio.hug" : "studio.auto"));

/** What the template shows in place of the element's own words (an app's categories, its news). */
function notes(k: Kit, s: Spot): string | null {
  const { c, pickable } = k;
  if (templateCategoryList(s.node) || (s.parent && templateCategoryList(s.parent))) return c.t(pickable.shopCategories?.own && pickable.shopCategories.list.length ? "studio.catListOwn" : "studio.catListTemplate");
  if (isTemplateNewsTicker(s.node)) return c.t("studio.schoolNewsNote");
  if (inTemplateFaculty(s.page.body, s.node.id)) return c.t("studio.facultyNote");
  if (fromStoriesPage(k, s)) return c.t("stories.slidesNoteText");
  return null;
}

async function detailOf(c: Content, id: string) {
  const here = await opened(c);
  const k = here && (await kitOf(c));
  const s = here && k ? spotOf(k, here.page, id) : null;
  if (!here || !k || !s) return null;
  const { slug } = here;
  const { node, shown } = s;
  const { t } = c;
  const root = node.id === s.page.body.id;
  const inList = Boolean(s.parent?.children?.some((n) => n.id === id));
  const action = async (group: keyof typeof GROUPS, label: string, more: Partial<Action> = {}): Promise<Action | null> => {
    const controls = await GROUPS[group](k, s);
    return controls.length ? { id: group, label, ...formOf<StudioNode>(shown, controls), ...more } : null;
  };
  const size = sizeOf(k, s);
  const hand = byHand(s);
  const plan = await planOf(c);
  const copied = await clipOf(c);
  const motionOff = plan !== null && !hasFeature(plan, "studio_motion") && !c.app.demo;
  const said = (key: "text" | "title") => (k.place.lang === k.place.main ? undefined : node.translations?.[k.place.lang]?.[key]) || node[key];
  const note = notes(k, s);
  const colours = [["studio.background", shown.background], ["studio.textColor", shown.color]] as const;
  const sections: Section[] = [
    ...(note ? [{ title: null, text: note, tone: "info" as const }] : []),
    {
      title: t("phoneStudio.whatItShows"),
      facts: [
        { label: t("phoneStudio.kind"), value: kindName(c, node.type, node.source) },
        said("title") ? { label: t("studio.itemTitle"), value: said("title")! } : null,
        said("text") ? { label: t("studio.text"), value: said("text")! } : null,
      ],
      actions: [await action("content", t("phoneStudio.changeContent"), { tone: "primary" })],
    },
    {
      title: t("studio.sizePlace"),
      text: [hand ? t("studio.sizeByHand") : t("studio.sizeAuto"), hand ? t("studio.sizeByHandHint") : t("studio.sizeAutoHint"), k.tablet ? t("studio.tabletHint") : null].filter(Boolean).join("\n"),
      facts: [
        { label: t("studio.width"), value: sizeText(c, size.width) },
        { label: t("studio.height"), value: sizeText(c, size.height) },
      ],
      actions: [
        await action("size", t("phoneStudio.changeSize"), hand ? {} : { confirm: `${t("studio.byHandTitle")}\n${t("studio.byHandText")}` }),
        hand ? { id: "auto", label: t("studio.backToAuto") } : null,
        await action("place", t("phoneStudio.changePlace")),
        k.tablet && node.tablet ? { id: "tablet_reset", label: t("studio.tabletReset") } : null,
      ],
    },
    {
      title: t("phoneStudio.looks"),
      facts: [...colours.map(([key, value]) => (value ? { label: t(key), value } : null)), shown.font?.family ? { label: t("studio.font"), value: shown.font.family } : null, shown.font?.size ? { label: t("studio.size"), value: `${shown.font.size} px` } : null],
      actions: [await action("colours", t("studio.colors")), await action("text", t("studio.font")), await action("shape", t("studio.shape"))],
    },
    { title: t("studio.whenTapped"), facts: [{ label: t("phoneStudio.opens"), value: opensName(k, node.action) }], actions: [await action("tap", t("phoneStudio.changeTap"))] },
    { title: t("studio.motion"), text: motionOff ? t("phoneStudio.motionOff") : null, actions: [await action("motion", t("phoneStudio.changeMotion"))] },
    { title: t("phoneStudio.whereShown"), facts: [{ label: t("studio.whoSees"), value: t(node.visibility === "signed_in" ? "studio.signedIn" : node.visibility === "signed_out" ? "studio.signedOut" : "studio.everyone") }, node.platforms ? { label: t("studio.showsOn"), value: node.platforms.map((p) => t(`studio.${p}`)).join(" · ") } : null], actions: [await action("shows", t("phoneStudio.changeShows"))] },
  ].filter((x) => !("facts" in x) || x.title !== t("studio.whenTapped") || x.actions?.some(Boolean));
  const actions: (Action | null | false)[] = [
    !root && { id: node.hidden ? "show" : "hide", label: t(node.hidden ? "studio.showInApp" : "studio.hideInApp") },
    inList && { id: "duplicate", label: t("studio.duplicate") },
    inList && { id: "move_to", label: t("phoneStudio.moveTo"), fields: [field.select("into", t("phoneStudio.into"), holders(c, s.page, id), { required: true }), field.select("at", t("phoneStudio.at"), [{ value: "end", label: t("phoneStudio.atEnd") }, { value: "start", label: t("phoneStudio.atStart") }])], values: { into: s.parent!.id, at: "end" } },
    inList && { id: "wrap", label: t("phoneStudio.wrap"), fields: [field.select("type", t("studio.wrapIn"), (["row", "column", "stack"] as const).map((value) => ({ value, label: kindName(c, value) })), { required: true })], values: { type: "column" } },
    !root && { id: "copy", label: t("studio.copy") },
    inList && { id: "cut", label: t("studio.cut") },
    { id: "copy_style", label: t("studio.copyStyle") },
    copied.style ? { id: "paste_style", label: t("studio.pasteStyle") } : null,
    { id: "save_template", label: t("studio.saveAsTemplate"), fields: [field.text("name", t("studio.templateName"), { required: true, max: 60 })], values: {} },
  ];
  return {
    title: elementName(c, node),
    subtitle: root ? t("phoneStudio.thePage") : t("studio.inside", { parent: !s.parent || s.parent.id === s.page.body.id ? t("studio.pageRoot") : holderName(k, s) }),
    images: [shownUrl(c, pictureOf(node))],
    status: node.hidden ? ({ label: t("studio.hiddenInApp"), tone: "neutral" } as const) : null,
    sections,
    actions: actions.filter((a): a is Action => Boolean(a)),
    children: [
      ...listsOf(k, node, s.parent).map((x) => ({ collection: "studio-parts", label: x.label, count: x.count, to: { collection: "studio-parts", parent: partsParent(slug, id, x.id), picks: { lang: k.place.lang } } })),
      ...(holdsChildren(node) ? [{ collection: "studio-blocks", label: t(node.type === "slider" ? "phoneStudio.slides" : "phoneStudio.elements"), count: node.children?.length ?? 0, to: { collection: "studio-blocks", parent: blocksParent(slug, id) } }] : []),
      ...(node.card ? [{ collection: "studio-blocks", label: t("studio.ownCard"), count: null, to: { collection: "studio-blocks", item: node.card.id, parent: slug } }] : []),
      ...(s.parent ? [{ collection: "studio-blocks", label: t("studio.selectParent"), count: null, detail: elementName(c, s.parent), to: { collection: "studio-blocks", item: s.parent.id, parent: slug } }] : []),
    ],
    canEdit: false,
    canDelete: inList,
    deleteText: t("phoneStudio.deleteElement"),
  };
}

const paste = (page: StudioPage, holder: StudioNode, node: StudioNode, at?: number): StudioPage => {
  if (!holdsChildren(holder)) return page;
  return insertNode(page, holder.id, node, at);
};

export const blocks: Collection = {
  id: "studio-blocks",
  icon: "layers",
  group: "app",
  permission: "settings",
  parent: "studio-pages",
  listed: false,
  modern: true,
  has: studioOnly,
  label: (c) => c.t("studio.layers"),
  addLabel: (c) => c.t("phoneStudio.addElement"),
  empty: (c) => c.t("studio.emptyPageTitle"),
  picks: async (c) => [...(await languagePick(c)), devicePick(c)],
  head: async (c) => {
    const here = await opened(c);
    if (!here) return [];
    const root = here.holder.id === here.page.body.id;
    const page = pageOf((await draftOf(c)).layout, here.slug)!;
    return [
      {
        title: null,
        facts: [
          { label: c.t("studio.pagePicker"), value: page.title || page.slug, to: { collection: "studio-pages", item: here.slug } },
          { label: c.t("phoneStudio.listOf"), value: root ? c.t("phoneStudio.thePage") : elementName(c, here.holder), to: { collection: "studio-blocks", item: here.holder.id, parent: here.slug } },
        ],
      },
    ];
  },
  tools: async (c) => {
    const here = await opened(c);
    const { node } = await clipOf(c);
    return [here && node && holdsChildren(here.holder) ? { id: "paste", label: c.t("studio.paste"), fields: [field.select("at", c.t("phoneStudio.at"), places(c, here.holder))], values: { at: "end" }, confirm: elementName(c, node) } : null, ...(await draftTools(c))];
  },
  bulk: (c) => [
    { id: "hide", label: c.t("studio.hideInApp") },
    { id: "show", label: c.t("studio.showInApp") },
    { id: "delete", label: c.t("studio.delete"), tone: "danger", confirm: c.t("phoneStudio.deleteElements") },
  ],
  list: async (c) => ((await opened(c))?.holder.children ?? []).map((node) => rowOf(c, node)),
  detail: detailOf,
  form: async (c, id) => {
    const here = await opened(c);
    if (!here || id || !holdsChildren(here.holder)) return null;
    const k = await kitOf(c);
    const shown = formOf<Needed>({}, neededBy(k));
    return { fields: [field.select("kind", c.t("phoneStudio.kind"), kindsOf(k), { required: true, hint: c.t("phoneStudio.kindHint") }), ...shown.fields, field.select("at", c.t("phoneStudio.at"), places(c, here.holder))], values: { kind: "new:text", at: "end", ...shown.values }, pictures: shown.pictures };
  },
  save: savesDraft(async ({ c, sent }, layout) => {
    const here = await opened(c, layout);
    if (!here) throw gone(c);
    const k = await kitOf(c);
    const v = new Answers(c, sent);
    let node = made(k, v.text("kind"));
    if (!node) throw wrong("kind", c.t("phoneStudio.choose"));
    node = await withNeeded(k, v.text("kind"), node, v);
    if (node.type === "text" && !node.color && v.text("kind") === "new:text") node = { ...node, ...textColourFor(here.page.body, here.holder.id) };
    return onPage(layout, here.slug, c, (page) => insertNode(page, here.holder.id, node, indexFor(here.holder, v.text("at"))));
  }),
  remove: removes(async ({ c, id }, layout) => {
    const here = await opened(c, layout);
    if (!here || !findNode(here.page.body, id)) throw gone(c);
    return onPage(layout, here.slug, c, (page) => removeNode(page, id));
  }),
  move: moves(async ({ c, id, step }, layout) => {
    const here = await opened(c, layout);
    const place = here ? placeOf(here.page.body, id) : null;
    if (!here || !place) throw gone(c);
    const to = place.index + (step === "up" ? -1 : 1);
    if (to < 0 || to >= place.parent.children!.length) return layout;
    return onPage(layout, here.slug, c, (page) => moveNode(page, id, place.parent.id, step === "up" ? to : to + 1));
  }),
  acts: {
    ...draftActs,
    content: formAct(GROUPS.content),
    size: formAct(GROUPS.size, firstByHand),
    place: formAct(GROUPS.place),
    colours: formAct(GROUPS.colours),
    text: formAct(GROUPS.text),
    shape: formAct(GROUPS.shape),
    tap: formAct(GROUPS.tap),
    motion: formAct(GROUPS.motion),
    shows: formAct(GROUPS.shows),
    auto: pageAct((page, { id }, _k, s) => updateNode(page, id, backToAutomatic(s.node)), (c) => c.t("studio.sizeAutoDone")),
    tablet_reset: pageAct((page, { id }) => updateNode(page, id, { tablet: undefined })),
    hide: changes((ask, layout) => hidden(ask, layout, true)),
    show: changes((ask, layout) => hidden(ask, layout, false)),
    delete: changes(async ({ c, items }, layout) => {
      const here = await opened(c, layout);
      if (!here) throw gone(c);
      return onPage(layout, here.slug, c, (page) => items.reduce((p, id) => removeNode(p, id), page));
    }),
    duplicate: pageAct((page, { c, id }) => {
      const done = duplicateNode(page, id, newNodeId);
      if (!done) throw gone(c);
      return done.page;
    }),
    move_to: pageAct((page, { c, id, sent }) => {
      const into = findNode(page.body, sent.values.into ?? "");
      if (!into || !holdsChildren(into) || isInside(page.body, into.id, id)) throw wrong("into", c.t("phoneStudio.choose"));
      return moveNode(page, id, into.id, sent.values.at === "start" ? 0 : (into.children?.length ?? 0));
    }),
    wrap: pageAct((page, { c, id, sent }) => {
      const type = (["row", "column", "stack"] as const).find((x) => x === sent.values.type);
      const done = type ? wrapNode(page, id, type, newNodeId) : null;
      if (!done) throw wrong("type", c.t("phoneStudio.choose"));
      return done.page;
    }),
    copy: doing(async ({ c, id }) => {
      const here = await opened(c);
      const node = here ? findNode(here.page.body, id) : null;
      if (!node) throw gone(c);
      await clip(c, { node });
      return { ok: true, message: c.t("studio.copied") };
    }),
    cut: pageAct(
      async (page, { c, id }, _k, s) => {
        await clip(c, { node: s.node });
        return removeNode(page, id);
      },
      (c) => c.t("studio.cutDone"),
    ),
    paste: changes(async ({ c, sent }, layout) => {
      const here = await opened(c, layout);
      const copied = readCopied(JSON.stringify((await clipOf(c)).node ?? null));
      if (!here) throw gone(c);
      if (!copied) throw new Refused(c.t("studio.nothingCopied"));
      const k = await kitOf(c);
      const node = forPaste(copied, fitOf(k, newNodeId));
      return { layout: onPage(layout, here.slug, c, (page) => paste(page, here.holder, node, indexFor(here.holder, sent.values.at ?? "end"))), message: c.t("studio.pasted") };
    }),
    copy_style: doing(async ({ c, id }) => {
      const here = await opened(c);
      const node = here ? findNode(here.page.body, id) : null;
      if (!node) throw gone(c);
      await clip(c, { style: styleOf(node) });
      return { ok: true, message: c.t("studio.styleCopied") };
    }),
    paste_style: pageAct(
      async (page, { c, id }, _k, s) => {
        const style = readStyle(JSON.stringify((await clipOf(c)).style ?? null));
        if (!style) throw new Refused(c.t("studio.nothingCopied"));
        const patch = stylePatch(style);
        // A size it didn't have before is a size by hand: "Back to automatic" puts its own back.
        const drawn = automaticSize(page.body, id);
        const same = (a: unknown, b: unknown) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
        const sized = !sizedByHand(s.node) && (!same(patch.width, drawn.width) || !same(patch.height, drawn.height));
        return updateNode(page, id, sized ? { ...patch, manual_size: sizeByHand(drawn).manual_size } : patch);
      },
      (c) => c.t("studio.stylePasted"),
    ),
    save_template: doing(async ({ c, sent }) => {
      const here = await opened(c);
      if (!here) throw gone(c);
      const r = await saveStudioTemplateAction(sent.values.name ?? "", JSON.stringify(here.page));
      if (r.ok) return { ok: true, message: c.t("studio.templateSaved") };
      const message = c.k("error" in r ? r.error : (r.errors[0] ?? ""));
      return { message, errors: { name: message } };
    }),
  },
};

/** One element, or the lines chosen, hidden in the app or shown again. */
async function hidden({ c, id, items }: Ask, layout: LayoutContent, hide: boolean): Promise<LayoutContent> {
  const here = await opened(c, layout);
  const ids = items.length ? items : [id];
  if (!here || ids.some((x) => !findNode(here.page.body, x))) throw gone(c);
  return onPage(layout, here.slug, c, (page) => ids.reduce((p, x) => updateNode(p, x, { hidden: hide || undefined }), page));
}

