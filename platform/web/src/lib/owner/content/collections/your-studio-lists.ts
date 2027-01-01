import { centsToDecimal, parsePrice } from "../../../catalog/money";
import * as P from "../../../pages/types";
import type { FormField, LayoutContent, StudioEntry, StudioMapLabel, StudioMapPin, StudioNode, StudioPage, StudioPhoto, StudioPlace, StudioStory } from "../../../pages/types";
import { storiesSourceOf } from "../../../stories/elements";
import { appWords, premiumAppWords, type AppWord } from "../../../studio/app-words";
import { placeOf, updateNode } from "../../../studio/edit";
import { newNodeId } from "../../../studio/elements";
import { findNode } from "../../../studio/tree";
import { field } from "../build";
import type { Collection, Content, Field, Option } from "../types";
import { Answers, applied, controlsOf, formOf, put, shownUrl, type Control } from "./your-studio-controls";
import { draftOf, gone, onPage, pageOf, studioOnly, wrong, type Ask } from "./your-studio-draft";
import { changes, moves, removes, savesDraft } from "./your-studio-draft";
import { kitOf, languagePick, opensName, tapControl, type Kit } from "./your-studio-kit";
import { elementName } from "./your-studio-names";

/**
 * 326 The lists an element holds (a quiz's questions, stories, photos, a
 * map's pins…), each one an entry of its own on the phone: added, changed,
 * moved and removed, in the language chosen above it.
 */

type Node = StudioNode;
type Words = (word: AppWord) => string;

interface List<T extends object> {
  /** Whether this element has it. */
  has: (node: Node, parent: Node | null, k: Kit) => boolean;
  label: (k: Kit, node: Node) => string;
  hint?: (k: Kit, node: Node) => string | null;
  get: (node: Node) => T[];
  set: (node: Node, list: T[]) => Partial<Node>;
  make: (k: Kit, node: Node, index: number) => T;
  controls: (k: Kit, node: Node, item: T, index: number) => (Control<T> | null | false)[];
  title: (k: Kit, item: T, index: number) => string;
  subtitle?: (k: Kit, item: T, node: Node) => string | null;
  image?: (item: T) => string | null | undefined;
  min?: number;
  max: number;
  /** Two that always stay (before and after). */
  fixed?: boolean;
  /** After one was changed: a rule of the whole list (one active step). */
  settle?: (node: Node, list: T[], index: number) => T[];
}

const list = <T extends object>(x: List<T>) => x as unknown as List<object>;

// The premium elements' entries

interface EntrySpec {
  texts: { field: "title" | "subtitle" | "text" | "label" | "prefix" | "suffix"; key: string; long?: boolean }[];
  value?: { key: string; min: number; max: number; unit?: string; unset?: number; whole?: boolean };
  picture?: string;
  icon?: boolean;
  highlight?: string;
  prices?: boolean;
  size?: boolean;
  gradient?: boolean;
  color?: boolean;
  action?: boolean;
}

/** The fields the inspector asks for each element's entries (premium-controls.tsx ENTRY_FIELDS). */
const ENTRIES: Record<string, EntrySpec> = {
  testimonials: { texts: [{ field: "text", key: "pm_quote", long: true }, { field: "title", key: "pm_personName" }, { field: "subtitle", key: "pm_personRole" }], value: { key: "pm_stars", min: 0, max: 5, unit: "★", unset: 5 }, picture: "pm_photo" },
  pricing: { texts: [{ field: "title", key: "pm_planName" }, { field: "text", key: "pm_features", long: true }, { field: "label", key: "pm_buttonWords" }], prices: true, highlight: "pm_popular", action: true },
  stats: { texts: [{ field: "title", key: "pm_label" }, { field: "prefix", key: "pm_prefix" }, { field: "suffix", key: "pm_suffix" }], value: { key: "pm_number", min: -1e9, max: 1e9 }, icon: true, highlight: "pm_accentNumber", color: true },
  progress: { texts: [{ field: "title", key: "pm_label" }, { field: "subtitle", key: "pm_ringChip" }], value: { key: "pm_share", min: 0, max: 100, unit: "%" }, picture: "pm_ringPhoto", icon: true, gradient: true, color: true },
  timeline: { texts: [{ field: "subtitle", key: "pm_date" }, { field: "title", key: "pm_stepTitle" }, { field: "text", key: "pm_stepText", long: true }, { field: "label", key: "pm_stepChip" }], value: { key: "pm_stepShare", min: 0, max: 100, unit: "%" }, icon: true, highlight: "pm_activeStep" },
  swatches: { texts: [{ field: "title", key: "pm_shadeName" }, { field: "subtitle", key: "pm_shadeCode" }, { field: "text", key: "pm_shadeLine", long: true }], color: true, highlight: "pm_shadeChosen" },
  quiz: { texts: [{ field: "title", key: "pm_resultName" }, { field: "text", key: "pm_resultText", long: true }, { field: "label", key: "pm_buttonWords" }], picture: "pm_tilePhoto", icon: true, action: true },
  quiz_questions: { texts: [{ field: "title", key: "pm_questionWords" }, { field: "text", key: "pm_answers", long: true }] },
  bento: { texts: [{ field: "title", key: "pm_tileTitle" }, { field: "text", key: "pm_tileText", long: true }, { field: "subtitle", key: "pm_tileChip" }, { field: "label", key: "pm_linkWords" }], picture: "pm_tilePhoto", icon: true, size: true, gradient: true, color: true, action: true },
};

/** A new one's words are the templates' [placeholders]: the app leaves it out until it is written. */
function newEntry(kind: string, w: Words): StudioEntry {
  switch (kind) {
    case "testimonials":
      return { text: w("reviewText"), title: w("reviewName"), value: 5 };
    case "pricing":
      return { title: w("offerTitle"), price: null, price_yearly: null };
    case "stats":
      return { title: w("statsOne"), value: 0 };
    case "progress":
      return { title: w("pdGeStep1"), value: 50 };
    case "timeline":
      return { title: w("pdGeStep1") };
    case "swatches":
      return { title: "6N", color: "#8F5C40" };
    case "quiz":
      return { title: w("newQuizResult"), text: w("newQuizResultText") };
    case "quiz_questions":
      return { title: w("newQuizQuestion"), text: w("newQuizAnswers") };
    default:
      return { title: w("offerTitle") };
  }
}

function entryControls(k: Kit, kind: string, node: Node, entry: StudioEntry): (Control<StudioEntry> | false)[] {
  const spec = ENTRIES[kind]!;
  const { c } = k;
  const { t } = c;
  const f = controlsOf<StudioEntry>(c, k.place);
  const long = P.STUDIO_ENTRY_TEXTS;
  const price = (key: "price" | "price_yearly", label: string): Control<StudioEntry> => ({
    fields: () => [field.money(key, label, { unit: node.pricing?.currency ?? "TRY", hint: t("studio.pm_priceHint") })],
    values: (e) => ({ [key]: e[key] === null || e[key] === undefined ? "" : centsToDecimal(e[key]!) }),
    apply: (e, v) => {
      if (v.text(key) === (e[key] === null || e[key] === undefined ? "" : centsToDecimal(e[key]!))) return e;
      const cents = v.text(key) ? parsePrice(v.text(key)) : null;
      if (v.text(key) && cents === null) throw wrong(v.name(key), t("phoneStudio.needsPrice"));
      return { ...e, [key]: cents };
    },
  });
  return [
    ...spec.texts.map((x) => f.words(x.field, c.tk(`studio.${x.key}`), { max: long[x.field], long: x.long, none: null })),
    !!spec.value && f.number("value", c.tk(`studio.${spec.value.key}`), { min: spec.value.min, max: spec.value.max, fallback: spec.value.unset ?? (kind === "timeline" ? undefined : 0), unit: spec.value.unit }),
    !!spec.prices && price("price", t("studio.pm_priceMonth")),
    !!spec.prices && node.pricing?.yearly === true && price("price_yearly", t("studio.pm_priceYear")),
    !!spec.highlight && f.flag("highlight", c.tk(`studio.${spec.highlight}`)),
    !!spec.size && f.choose("size", t("studio.pm_tileSize"), P.STUDIO_ENTRY_SIZES.map((value) => ({ value, label: c.tk(`studio.pm_size_${value}`) })), { start: "small" }),
    !!spec.picture && f.photo("image_url", c.tk(`studio.${spec.picture}`)),
    !!spec.icon && f.icon("icon", t("studio.icon")),
    !!spec.gradient && {
      fields: () => [field.colour("gradient.from", t("studio.pm_gradientFrom")), field.colour("gradient.to", t("studio.pm_gradientTo"), { hint: t("phoneStudio.gradientHint") })],
      values: (e) => ({ "gradient.from": e.gradient?.from ?? "", "gradient.to": e.gradient?.to ?? "" }),
      apply: (e, v) => {
        const [from, to] = [v.text("gradient.from").toUpperCase(), v.text("gradient.to").toUpperCase()];
        if (from === (e.gradient?.from ?? "").toUpperCase() && to === (e.gradient?.to ?? "").toUpperCase()) return e;
        for (const [name, value] of [["gradient.from", from], ["gradient.to", to]] as const) if (value && !/^#[0-9A-F]{6}$/.test(value)) throw wrong(v.name(name), t("phoneStudio.colour"));
        return { ...e, gradient: from ? { from, to: to || from, angle: e.gradient?.angle ?? 135 } : null };
      },
    },
    !!spec.color && f.colour("color", t("studio.pm_entryColor")),
    !!spec.action && tapControl<"action", StudioEntry>(k, "action", t("studio.whenTapped")),
  ];
}

const words = (k: Kit) => appWords(k.draft.main, k.c.app.appName ?? "");
const inLang = (k: Kit, item: { translations?: P.Translations }, key: string): string => {
  const own = (item as Record<string, unknown>)[key];
  return item.translations?.[k.place.lang]?.[key] || (typeof own === "string" ? own : "");
};
const numbered = (k: Kit, name: string, index: number) => name.trim() || k.c.t("phoneStudio.numbered", { n: index + 1 });
const entryList = (kind: (node: Node) => string, over: Partial<List<StudioEntry>> & Pick<List<StudioEntry>, "has" | "get" | "set" | "label">) =>
  list<StudioEntry>({
    make: (k, node) => newEntry(kind(node), words(k)),
    controls: (k, node, entry) => entryControls(k, kind(node), node, entry),
    title: (k, e, i) => numbered(k, inLang(k, e, "title") || inLang(k, e, "text"), i),
    subtitle: (k, e, node) => (kind(node) === "stats" ? [e.prefix, e.value, e.suffix].filter((x) => x !== null && x !== undefined).join("") : inLang(k, e, "text") || inLang(k, e, "subtitle")) || null,
    image: (e) => e.image_url,
    min: 1,
    max: P.STUDIO_MAX_ENTRIES,
    // One most popular plan, one active step, one shade chosen first.
    settle: (node, all, index) => (["pricing", "timeline", "swatches"].includes(kind(node)) && all[index]?.highlight ? all.map((e, i) => (i === index ? e : put(e, "highlight", undefined))) : all),
    ...over,
  });

/** Spots for new pins, words and points of a map. */
const SPOTS: readonly StudioPlace[] = [
  { x: 24, y: 24 },
  { x: 70, y: 62 },
  { x: 40, y: 80 },
  { x: 76, y: 30 },
  { x: 16, y: 54 },
  { x: 58, y: 44 },
  { x: 30, y: 12 },
  { x: 84, y: 84 },
];
const spot = (k: Kit) => {
  const f = controlsOf<StudioPlace>(k.c, k.place);
  return [f.number("x", k.c.t("studio.mapAcross"), { min: 0, max: 100 }), f.number("y", k.c.t("studio.mapDown"), { min: 0, max: 100 })];
};
const at = (k: Kit, p: StudioPlace) => k.c.t("phoneStudio.spot", { x: p.x, y: p.y });
const drawing = (node: Node) => node.map_drawing ?? {};
const isMap = (node: Node) => node.type === "map_header";

export const LISTS = {
  entries: entryList((node) => node.type, {
    has: (node) => node.type !== "quiz_questions" && node.type in ENTRIES,
    label: (k, node) => k.c.tk(`studio.pm_entries_${node.type}`),
    get: (node) => node.entries ?? [],
    set: (_node, entries) => ({ entries }),
  }),
  questions: entryList(() => "quiz_questions", {
    has: (node) => node.type === "quiz",
    label: (k) => k.c.t("studio.pm_entries_quiz_questions"),
    get: (node) => node.quiz?.questions ?? [],
    set: (_node, questions) => ({ quiz: { questions } }),
    max: P.STUDIO_QUIZ_LIMITS.questions,
  }),
  stories: list<StudioStory>({
    // Once saved in the Stories page, the app shows those.
    has: (node, parent, k) => node.type === "stories" && (storiesSourceOf(node, parent) !== "dashboard" || !k.pickable.storiesSaved),
    label: (k) => k.c.t("studio.el_stories"),
    get: (node) => node.slides ?? [],
    set: (_node, slides) => ({ slides }),
    make: () => ({ image_url: null, heading: null, subheading: null, action: null }),
    controls: (k, _node, story) => {
      const { t } = k.c;
      const f = controlsOf<StudioStory>(k.c, k.place);
      const L = P.STUDIO_PREMIUM_LIMITS;
      return [
        f.photo("image_url", t("studio.picture")),
        f.words("heading", t("studio.pmStoryTitle"), { max: L.storyTitle, none: null }),
        f.words("subheading", t("studio.pmStoryLine"), { max: L.storyLine, none: null }),
        tapControl<"action", StudioStory>(k, "action", t("studio.pmStoryOpens"), k.sources.includes("products") ? { more: { hint: t("studio.pmStoryOpensShop") } } : {}),
        f.choose("ring", t("studio.pmRing"), P.STUDIO_STORY_RINGS.map((value) => ({ value, label: k.c.tk(`studio.pmRing_${value}`) })), { start: "auto" }),
        f.colour("ring_color", t("studio.pmRingColor")),
        f.colour("color", t("studio.pmStoryColor")),
        !story.image_url && f.words("label", t("studio.pmStoryLabel"), { max: 3 }),
        !story.image_url && f.icon("icon", t("studio.pmStoryIcon")),
      ];
    },
    title: (k, s, i) => numbered(k, inLang(k, s, "heading"), i),
    subtitle: (k, s) => inLang(k, s, "subheading") || null,
    image: (s) => s.image_url,
    min: 1,
    max: P.STUDIO_PREMIUM_LIMITS.stories,
  }),
  photos: list<StudioPhoto>({
    has: (node) => node.type === "marquee" || node.type === "gallery",
    label: (k, node) => k.c.t(node.type === "marquee" ? "studio.pmTickerPictures" : "studio.pmPhotos"),
    get: (node) => node.images ?? [],
    set: (_node, images) => ({ images: images.length ? images : undefined }),
    make: () => ({ image_url: "", caption: null }),
    controls: (k, node) => {
      const f = controlsOf<StudioPhoto>(k.c, k.place);
      const { t } = k.c;
      return [f.photo("image_url", t("studio.picture"), { required: true }), f.words("caption", t(node.type === "marquee" ? "studio.pmPictureName" : "studio.pmCaption"), { max: P.STUDIO_PREMIUM_LIMITS.caption, none: null }), node.type === "gallery" && tapControl<"action", StudioPhoto>(k, "action", t("phoneStudio.photoOpens"))];
    },
    title: (k, x, i) => numbered(k, inLang(k, x, "caption"), i),
    subtitle: (k, x) => (x.action ? k.c.t("studio.opens", { target: opensName(k, x.action) }) : null),
    image: (x) => x.image_url,
    min: 0,
    max: P.STUDIO_PREMIUM_LIMITS.images,
  }),
  sides: list<StudioPhoto>({
    has: (node) => node.type === "before_after",
    label: (k) => `${k.c.t("studio.pmBefore")} · ${k.c.t("studio.pmAfter")}`,
    get: (node) => [node.images?.[0] ?? { image_url: "", caption: null }, node.images?.[1] ?? { image_url: "", caption: null }],
    set: (_node, images) => ({ images: images.filter((x) => x.image_url) }),
    make: () => ({ image_url: "", caption: null }),
    controls: (k) => {
      const f = controlsOf<StudioPhoto>(k.c, k.place);
      return [f.photo("image_url", k.c.t("studio.picture"), { required: true }), f.words("caption", k.c.t("studio.pmLabel"), { max: P.STUDIO_PREMIUM_LIMITS.caption, none: null })];
    },
    title: (k, _x, i) => k.c.t(i === 0 ? "studio.pmBefore" : "studio.pmAfter"),
    subtitle: (k, x) => inLang(k, x, "caption") || null,
    image: (x) => x.image_url,
    fixed: true,
    max: 2,
  }),
  fields: list<FormField>({
    has: (node) => node.type === "form",
    label: (k) => k.c.t("studio.formQuestions"),
    get: (node) => node.form?.fields ?? [],
    set: (node, fields) => ({ form: { ...(node.form ?? { send_to: "email" }), fields } }),
    make: (k) => ({ id: newNodeId(), kind: "text", label: words(k)("newField"), required: false, options: null }),
    controls: (k) => {
      const f = controlsOf<FormField>(k.c, k.place);
      const { t } = k.c;
      return [
        f.words("label", t("studio.question"), { max: 120, required: k.place.lang === k.place.main }),
        f.choose("kind", t("phoneStudio.answer"), P.FORM_FIELD_KINDS.map((value) => ({ value, label: t(`phoneStudio.answer_${value}`) })), { start: "text", keepStart: true }),
        {
          // A choice's answers, one a line; each has its words in the other languages.
          fields: (x) => {
            const other = k.place.lang !== k.place.main;
            const field_ = { hint: t("phoneStudio.optionsHint"), when: { field: "kind", is: ["choice"] } };
            return [other ? field.long("options", t("phoneStudio.options"), { ...field_, hint: (x.options ?? []).join("\n") }) : field.long("options", t("phoneStudio.options"), field_)];
          },
          values: (x) => ({ options: (x.options ?? []).map((o) => (k.place.lang === k.place.main ? o : (x.option_translations?.[k.place.lang]?.[o] ?? ""))).join("\n") }),
          apply: (x, v) => {
            if (v.text("kind") !== "choice") return x.options ? { ...x, options: null } : x;
            const lines = v.text("options").split("\n").map((o) => o.trim());
            if (k.place.lang === k.place.main) {
              const options = [...new Set(lines.filter(Boolean))];
              if (options.length < 2 || options.length > 10) throw wrong(v.name("options"), t("phoneStudio.optionsHint"));
              return options.join("\n") === (x.options ?? []).join("\n") ? x : { ...x, options };
            }
            const said = Object.fromEntries((x.options ?? []).flatMap((o, i) => (lines[i] ? [[o, lines[i]]] : [])));
            return { ...x, option_translations: { ...x.option_translations, [k.place.lang]: said } };
          },
        },
        f.flag("required", t("studio.required"), { on: true, off: false }),
      ];
    },
    title: (k, x, i) => numbered(k, inLang(k, x, "label"), i),
    subtitle: (k, x) => [k.c.t(`phoneStudio.answer_${x.kind}`), x.required ? k.c.t("studio.required") : null].filter(Boolean).join(" · "),
    min: 1,
    max: P.STUDIO_LIMITS.maxFormFields,
  }),
  places: list<StudioMapPin>({
    has: isMap,
    label: (k) => k.c.t("studio.mapPlaces"),
    get: (node) => drawing(node).places ?? [],
    set: (node, places) => ({ map_drawing: put({ ...drawing(node) }, "places", places.length ? places : undefined) }),
    make: (k, _node, i) => ({ ...SPOTS[i % SPOTS.length]!, label: premiumAppWords(k.draft.main, "").map("home"), icon: "place" }),
    controls: (k) => {
      const f = controlsOf<StudioMapPin>(k.c, k.place);
      return [f.plain("label", k.c.t("studio.mapPlaceLabel"), { max: P.STUDIO_MAP_LIMITS.label, required: true }), f.icon("icon", k.c.t("studio.icon"), { start: "place", optional: false }), ...(spot(k) as unknown as Control<StudioMapPin>[])];
    },
    title: (k, x, i) => numbered(k, x.label, i),
    subtitle: at,
    max: P.STUDIO_MAP_LIMITS.places,
  }),
  labels: list<StudioMapLabel>({
    has: isMap,
    label: (k) => k.c.t("studio.mapLabels"),
    get: (node) => drawing(node).labels ?? [],
    set: (node, labels) => ({ map_drawing: put({ ...drawing(node) }, "labels", labels.length ? labels : undefined) }),
    make: (k, _node, i) => ({ ...SPOTS[(i + 3) % SPOTS.length]!, text: premiumAppWords(k.draft.main, "").map("downtown") }),
    controls: (k) => [controlsOf<StudioMapLabel>(k.c, k.place).plain("text", k.c.t("studio.mapLabelText"), { max: P.STUDIO_MAP_LIMITS.label, required: true }), ...(spot(k) as unknown as Control<StudioMapLabel>[])],
    title: (k, x, i) => numbered(k, x.text, i),
    subtitle: at,
    max: P.STUDIO_MAP_LIMITS.labels,
  }),
  points: list<StudioPlace>({
    has: (node) => isMap(node) && Boolean(node.map_drawing?.route),
    label: (k) => k.c.t("studio.mapRoutePoints"),
    get: (node) => drawing(node).route?.points ?? [],
    set: (node, points) => ({ map_drawing: { ...drawing(node), route: { ...drawing(node).route!, points } } }),
    make: (_k, _node, i) => ({ ...SPOTS[i % SPOTS.length]! }),
    controls: spot,
    title: (k, _x, i) => `${k.c.t("studio.mapRoutePoint")} ${i + 1}`,
    subtitle: at,
    min: 2,
    max: P.STUDIO_MAP_LIMITS.routePoints,
  }),
  markers: list<StudioPlace>({
    has: isMap,
    label: (k) => k.c.t("studio.mapMarkers"),
    get: (node) => drawing(node).markers ?? [],
    set: (node, markers) => ({ map_drawing: put({ ...drawing(node) }, "markers", markers.length ? markers : undefined) }),
    make: (_k, _node, i) => ({ ...SPOTS[i % SPOTS.length]! }),
    controls: spot,
    title: (k, _x, i) => k.c.t("phoneStudio.numbered", { n: i + 1 }),
    subtitle: at,
    max: 8,
  }),
} satisfies Record<string, List<object>>;
export type ListId = keyof typeof LISTS;
const LIST_IDS = Object.keys(LISTS) as ListId[];

/** The lists an element has, with how many are in each. */
export const listsOf = (k: Kit, node: Node, parent: Node | null) => LIST_IDS.filter((id) => LISTS[id].has(node, parent, k)).map((id) => ({ id, label: LISTS[id].label(k, node), count: LISTS[id].get(node).length }));

// The collection: `<page>:<element>:<list>`, and in it each one by its number

export const partsParent = (slug: string, nodeId: string, id: ListId) => `${slug}:${nodeId}:${id}`;

interface Place {
  slug: string;
  nodeId: string;
  spec: List<object>;
}
function placeIn(parent: string | null): Place | null {
  const [slug, nodeId, id] = (parent ?? "").split(":");
  return slug && nodeId && id && id in LISTS ? { slug, nodeId, spec: LISTS[id as ListId] } : null;
}

async function opened(c: Content, layout?: LayoutContent) {
  const place = placeIn(c.parent);
  const page = place && pageOf(layout ?? (await draftOf(c)).layout, place.slug)?.studio;
  const node = page ? findNode(page.body, place.nodeId) : null;
  if (!place || !page || !node) return null;
  const k = await kitOf(c);
  return { ...place, page, node, k, items: place.spec.get(node), parentNode: placeOf(page.body, place.nodeId)?.parent ?? null };
}
const indexOf = (id: string, items: readonly object[]) => {
  const i = Number(id) - 1;
  return Number.isInteger(i) && i >= 0 && i < items.length ? i : -1;
};

/** The element with its list changed. */
async function withList({ c, sent, id }: Ask, layout: LayoutContent, change: (x: NonNullable<Awaited<ReturnType<typeof opened>>>, i: number, v: Answers) => object[] | Promise<object[]>): Promise<LayoutContent> {
  const x = await opened(c, layout);
  const i = x ? indexOf(id, x.items) : -1;
  if (!x || (id && i < 0)) throw gone(c);
  const next = await change(x, i, new Answers(c, sent));
  return onPage(layout, x.slug, c, (page: StudioPage) => updateNode(page, x.nodeId, x.spec.set(x.node, next)));
}

const controlsFor = (x: NonNullable<Awaited<ReturnType<typeof opened>>>, item: object, i: number) => x.spec.controls(x.k, x.node, item, i).filter((one): one is Control<object> => Boolean(one));

/** One of a list's buttons: its form, in the language chosen above it. */
export const parts: Collection = {
  id: "studio-parts",
  icon: "list",
  group: "app",
  permission: "settings",
  listed: false,
  parent: "studio-blocks",
  modern: true,
  has: studioOnly,
  label: (c) => c.t("phoneStudio.parts"),
  addLabel: (c) => c.t("phoneStudio.addPart"),
  empty: (c) => c.t("phoneStudio.noParts"),
  picks: languagePick,
  head: async (c) => {
    const x = await opened(c);
    return x ? [{ title: null, facts: [{ label: x.spec.label(x.k, x.node), value: elementName(c, x.node), to: { collection: "studio-blocks", item: x.nodeId, parent: x.slug } }] }] : [];
  },
  list: async (c) => {
    const x = await opened(c);
    return x ? x.items.map((item, i) => ({ id: String(i + 1), title: x.spec.title(x.k, item, i), subtitle: x.spec.subtitle?.(x.k, item, x.node), image: shownUrl(c, x.spec.image?.(item)) })) : [];
  },
  detail: async (c, id) => {
    const x = await opened(c);
    const i = x ? indexOf(id, x.items) : -1;
    if (!x || i < 0) return null;
    const item = x.items[i]!;
    const shown = formOf(item, controlsFor(x, item, i));
    const label = (f: Field) => f.label;
    const valueOf = (f: Field): string => {
      const value = shown.values[f.name] ?? "";
      if (f.type === "switch") return value === "on" ? c.t("phoneStudio.yes") : "";
      return f.type === "select" ? (value ? ((f.options as Option[]).find((o) => o.value === value)?.label ?? value) : "") : value;
    };
    return {
      title: x.spec.title(x.k, item, i),
      subtitle: x.spec.label(x.k, x.node),
      images: [shownUrl(c, x.spec.image?.(item))],
      canEdit: false,
      canDelete: !x.spec.fixed && x.items.length > (x.spec.min ?? 0),
      sections: [
        {
          title: null,
          facts: shown.fields.filter((f) => f.type !== "info" && f.type !== "pictures" && f.type !== "find" && (!f.when || f.when.is.includes(shown.values[f.when.field] ?? ""))).map((f) => ({ label: label(f), value: valueOf(f) })),
          actions: [{ id: "change", label: c.t("phoneStudio.change"), tone: "primary", fields: shown.fields, values: shown.values, rows: shown.rows, pictures: shown.pictures }],
        },
      ],
    };
  },
  form: async (c, id) => {
    const x = await opened(c);
    if (!x || id || x.spec.fixed || x.items.length >= x.spec.max) return null;
    const item = x.spec.make(x.k, x.node, x.items.length);
    return formOf(item, controlsFor(x, item, x.items.length));
  },
  save: savesDraft((ask, layout) =>
    withList(ask, layout, async (x, _i, v) => {
      if (x.spec.fixed || x.items.length >= x.spec.max) throw wrong("list", ask.c.t("phoneStudio.fullList", { max: x.spec.max }));
      const start = x.spec.make(x.k, x.node, x.items.length);
      const made = [...x.items, await applied(start, controlsFor(x, start, x.items.length), v)];
      return x.spec.settle?.(x.node, made, made.length - 1) ?? made;
    }),
  ),
  remove: removes((ask, layout) =>
    withList(ask, layout, (x, i) => {
      if (x.spec.fixed || x.items.length <= (x.spec.min ?? 0)) throw wrong("list", ask.c.t("phoneStudio.fewestList", { min: x.spec.min ?? 0 }));
      return x.items.filter((_, j) => j !== i);
    }),
  ),
  move: moves((ask, layout) =>
    withList(ask, layout, (x, i) => {
      const to = i + (ask.step === "up" ? -1 : 1);
      if (to < 0 || to >= x.items.length || x.spec.fixed) return x.items;
      const next = [...x.items];
      [next[i], next[to]] = [next[to]!, next[i]!];
      return next;
    }),
  ),
  acts: {
    change: changes((ask, layout) =>
      withList(ask, layout, async (x, i, v) => {
        const item = x.items[i]!;
        const next = x.items.map((one, j) => (j === i ? item : one));
        next[i] = await applied(item, controlsFor(x, item, i), v);
        return x.spec.settle?.(x.node, next, i) ?? next;
      }),
    ),
  },
};

