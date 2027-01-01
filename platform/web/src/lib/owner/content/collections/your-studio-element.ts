import { MAP_COLORS } from "../../../studio/map-colors";
import { SPEC_KEYS, SPEC_NAMES } from "../../../selling/specs";
import { appZone } from "../../../analytics/zone";
import { localToUtc, utcToLocal } from "../../../bookings/time";
import type { ItemsQuery, StudioFont, StudioLearning, StudioMapDrawing, StudioMarket, StudioNode, StudioPage, StudioProductPart, StudioSides, StudioSurface, StudioTech, StudioTextStyle, StudioCorners, StudioCta, StudioMapRoute, StudioPlace, StudioScrim, StudioShowcase, StudioLiveStatus, StudioTracking, StudioOverlay, StudioMotion } from "../../../pages/types";
import * as P from "../../../pages/types";
import { storiesSourceOf, storyElementKind } from "../../../stories/elements";
import { automaticSize, byHand as sizeByHand, sizedByHand } from "../../../studio/auto-size";
import { holdsChildren } from "../../../studio/edit";
import { mainScreenButtons } from "../../../studio/main-screen";
import { SCRIM_DEFAULT } from "../../../studio/scrim";
import { storiesSlider } from "../../../studio/slides";
import { forTablet } from "../../../studio/tablet";
import { followStyle, textStylesOf } from "../../../studio/text-styles";
import { mapTree } from "../../../studio/tree";
import { field } from "../build";
import type { Option } from "../types";
import { controlsOf, inside, optional, put, titled, when, type Control } from "./your-studio-controls";
import { wrong } from "./your-studio-draft";
import { kindName } from "./your-studio-names";
import { mainScreenLabel, tapControl, type Kit } from "./your-studio-kit";

/**
 * 326 Everything the editor's inspector sets for an element, as the forms of
 * its page on the phone: what it shows, its size and place, colours, text,
 * shape, tap, motion and where it shows. Sizes, spacing and text go to
 * tablets when that is chosen above the page (lib/studio/tablet.ts).
 */

type Node = StudioNode;
type Controls = (Control<Node> | null | false)[];

/** The element, what holds it and its page. */
export interface Spot {
  page: StudioPage;
  /** As the page keeps it, and as the chosen screen shows it. */
  node: Node;
  shown: Node;
  parent: Node | null;
  index: number;
}

const TEXTUAL = ["text", "button", "ratings", "search", "bullets", "countdown", "market"];
export const textual = (n: Node) => TEXTUAL.includes(n.type);
const isRoot = (s: Spot) => s.node.id === s.page.body.id;
const words = (k: Kit, prefix: string, values: readonly string[]): Option[] => values.map((value) => ({ value, label: k.c.tk(`studio.${prefix}${value}`) }));
const on = (k: Kit) => controlsOf<Node>(k.c, k.place);

/** A control of this element alone. */
const own = (x: Control<Node>): Control<Node> => x;

// What it shows

export async function contentControls(k: Kit, s: Spot): Promise<Control<Node>[]> {
  const { c } = k;
  const { node, parent } = s;
  const f = on(k);
  const t = c.t;
  const type = node.type;
  const named = parent?.type === "accordion" || parent?.type === "tabs";
  const listTitled = type === "items" || type === "market";
  const out: Controls = [];
  const heading = (label: Parameters<typeof t>[0], max = 120, more = {}) => f.words("text", t(label), { max, ...more });

  if (named || listTitled) out.push(f.words("title", t(named ? "studio.itemTitle" : "studio.listTitleLabel"), { max: 120, hint: t(type === "market" ? "studio.marketTitleHint" : named ? "studio.itemTitleHint" : "studio.recentHint") }));
  if (type === "countdown") out.push(await endsControl(k));
  if (textual(node) && type !== "bullets" && type !== "countdown") out.push(f.words("text", t("studio.text"), { long: type === "text", max: 2000 }));
  if (type === "greeting") out.push(f.words("text", t("studio.greetingWords"), { max: 200, hint: t("studio.greetingWordsHint", { name: "{name}" }) }), f.words("title", t("studio.greetingAlone"), { max: 120, hint: t("studio.greetingAloneHint") }));
  if (type === "bullets") out.push(f.words("text", t("studio.bulletLines"), { long: true, max: 2000 }), f.icon("icon", t("studio.bulletIcon"), { start: "check_circle", optional: false }), iconSize(k, 20));
  if (type === "countdown") out.push(f.words("text", t("studio.endedText"), { long: true, max: 2000, hint: t("studio.endedTextHint") }));
  if (type === "image") out.push(f.photo("image_url", t("studio.picture"), { required: Boolean(node.image_url) }), f.choose("fit", t("studio.fit"), [{ value: "cover", label: t("studio.fitCover") }, { value: "contain", label: t("studio.fitContain") }], { start: "cover" }));
  if (type === "icon" || type === "button" || type === "live_status") out.push(f.icon("icon", t("studio.icon"), { optional: type !== "icon" }));
  if (type === "icon" || (type === "button" && node.icon)) out.push(iconSize(k, 24));
  if (type === "icon") out.push(f.flag("mirror", t("studio.iconMirror")), f.flag("cart_count", t("phoneStudio.cartCount")));
  if (type === "button" && node.icon) out.push(f.choose("icon_position", t("phoneStudio.iconPlace"), [{ value: "start", label: t("studio.iconStart") }, { value: "end", label: t("studio.iconEnd") }], { start: "end" }));
  if (type === "video") out.push(f.photo("video_url", t("studio.videoUrl"), { kind: "video" }), f.flag("autoplay", t("studio.autoplay")));
  if (type === "map")
    out.push(
      inside<Node, "map">(
        "map",
        [
          // The phone's own map, or the numbers.
          { fields: () => [field.place("at", t("studio.mapPlace"))], values: (m) => ({ "at.lat": String(m.lat), "at.lng": String(m.lng) }), apply: (m, v) => {
            const [lat, lng] = [Number(v.text("at.lat") || NaN), Number(v.text("at.lng") || NaN)];
            if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) throw wrong(v.name("at"), t("phoneStudio.needsPlace"));
            return lat === m.lat && lng === m.lng ? m : { ...m, lat, lng };
          } },
          controlsOf<NonNullable<Node["map"]>>(c, k.place).plain("label", t("studio.mapLabel"), { none: null }),
          controlsOf<NonNullable<Node["map"]>>(c, k.place).number("zoom", t("phoneStudio.zoom"), { min: 1, max: 19, whole: true }),
        ],
        { lat: 0, lng: 0 },
      ),
    );
  if (type === "ratings") out.push(f.number("rating", t("studio.stars"), { min: 0, max: 5, fallback: 5, unit: "★" }));
  if (type === "form") out.push(formControl(k));
  if (type === "slider") out.push(...sliderControls(k, node));
  if (type === "market") out.push(...marketControls(k));
  if (type === "learning") out.push(...learningControls(k, node));
  if (type === "live_status") out.push(...liveControls(k, node));
  if (type === "photo_hero") out.push(f.photo("image_url", t("studio.picture")), overlapControl(k));
  if (type === "map_header") out.push(...mapHeaderControls(k), overlapControl(k));
  if (type === "photo_hero" || type === "map_header") out.push(f.info("about", t("studio.coverHint")));
  if (type === "tracking") out.push(...trackingControls(k, node));
  const story = storyElementKind(node, parent);
  if (story) {
    const from = storiesSourceOf(node, parent);
    out.push(
      own({
        fields: () => [field.select("stories_source", t("stories.studioSource"), [{ value: "dashboard", label: t("stories.studioFromDashboard") }, { value: "studio", label: t("stories.studioFromDesign") }], { hint: from !== "dashboard" ? undefined : t(!k.pickable.storiesSaved ? "stories.studioUntilSaved" : story === "rings" ? "stories.studioRingsNote" : "stories.studioNote") })],
        values: () => ({ stories_source: from }),
        apply: (n, v) => (v.text("stories_source") === from ? n : { ...n, stories_source: v.text("stories_source") === "dashboard" ? "dashboard" : "studio" }),
      }),
    );
  }
  if (type === "stories")
    out.push(
      inside<Node, "stories">("stories", [controlsOf<NonNullable<Node["stories"]>>(c, k.place).number("size", t("studio.pmRingSize"), { min: P.STUDIO_PREMIUM_LIMITS.ringMin, max: P.STUDIO_PREMIUM_LIMITS.ringMax, fallback: 68, drop: true, unit: "px" })]),
      f.number("interval_ms", t("studio.pmStoryTime"), { min: 2, max: 15, fallback: 5000, scale: 1000, unit: t("studio.unitSeconds") }),
    );
  if (type === "marquee") out.push(...marqueeControls(k, node));
  if (type === "video_hero")
    out.push(f.photo("video_url", t("studio.pmVideo"), { kind: "video" }), f.photo("image_url", t("studio.pmPoster")), f.flag("autoplay", t("studio.pmVideoByItself"), { hint: t("studio.pmVideoHint") }));
  if (type === "parallax_banner")
    out.push(f.photo("image_url", t("studio.picture")), inside<Node, "parallax">("parallax", [controlsOf<NonNullable<Node["parallax"]>>(c, k.place).number("speed", t("studio.pmParallaxSpeed"), { min: 10, max: 90, scale: 0.01, fallback: 0.5, drop: true, unit: "%", hint: t("studio.pmParallaxHint") })]));
  if (type === "video_hero" || type === "parallax_banner") out.push(f.flag("glass", t("studio.pmGlass")));
  if (type === "gallery") out.push(...galleryControls(k));
  if (type === "before_after") out.push(inside<Node, "compare">("compare", [controlsOf<NonNullable<Node["compare"]>>(c, k.place).number("at", t("studio.pmDividerAt"), { min: 5, max: 95, fallback: 50, drop: true, unit: "%", hint: t("studio.pmCompareHint") })]));
  if (type === "segments") out.push(segmentsControl(k));
  if (["photo_hero", "image", "video_hero", "parallax_banner"].includes(type)) out.push(f.flag("ken_burns", t("studio.pmKenBurnsLoop")));
  if (type === "image") out.push(f.flag("cutout", t("studio.cutout")));
  if (["photo_hero", "image", "parallax_banner"].includes(type)) out.push(f.flag("tone", t("studio.toneMono"), { on: "mono" }));
  if (type === "school") out.push(inside<Node, "school">("school", [controlsOf<NonNullable<Node["school"]>>(c, k.place).choose("section", t("studio.schoolSection"), words(k, "school_", P.STUDIO_SCHOOL_SECTIONS), { start: "today", keepStart: true, hint: t("studio.schoolHint") })], { section: "today" }));
  out.push(...premiumControls(k, node));
  if (type === "flash_sale") out.push(flashControl(k));
  if (type === "coupon") out.push(f.plain("code", t("studio.couponCode"), { max: 40, clean: (x) => x.replace(/\s+/g, "").toUpperCase(), hint: t("studio.couponHint") }), couponControl(k));
  if (type === "boutiques") {
    const b = controlsOf<NonNullable<Node["boutiques"]>>(c, k.place);
    out.push(heading("studio.boutiquesTitle", 120, { hint: t("studio.boutiquesHint") }), inside<Node, "boutiques">("boutiques", [b.choose("style", t("studio.boutiquesStyle"), words(k, "boutiquesStyle_", P.STUDIO_BOUTIQUE_STYLES), { start: "rail", keepStart: true }), b.number("count", t("studio.howMany"), { ...P.STUDIO_BOUTIQUE_COUNT, fallback: P.STUDIO_BOUTIQUE_COUNT.default, whole: true, unit: t("studio.boutiquesUnit") })]));
  }
  if (type === "spin_wheel") out.push(heading("studio.spinWheelTitle", 120, { hint: t("studio.spinWheelHint") }));
  if (type === "live_shopping") out.push(heading("studio.liveShoppingTitle", 120, { hint: t("studio.liveShoppingHint") }));
  if (type === "gift_sentence") out.push(inside<Node, "gift_sentence">("gift_sentence", [controlsOf<NonNullable<Node["gift_sentence"]>>(c, k.place).choose("part", t("studio.giftPart"), words(k, "giftPart_", P.STUDIO_GIFT_SENTENCE_PARTS), { start: "sentence", keepStart: true, hint: t("studio.giftPartHint") })]));
  if (type === "delivery_slots") {
    const d = controlsOf<NonNullable<Node["delivery_slots"]>>(c, k.place);
    out.push(f.words("text", t("studio.pm_heading"), { max: 120 }), inside<Node, "delivery_slots">("delivery_slots", [d.number("days", t("phoneStudio.slotDays"), { min: 3, max: 10, fallback: 5, whole: true }), d.flag("assembly", t("phoneStudio.slotAssembly"))]));
  }
  if (type === "look_scene" && node.look_scene) out.push(...sceneControls(k, node));
  if ((P.STUDIO_TECH_TYPES as readonly string[]).includes(type)) out.push(...techControls(k, node));
  if ((P.STUDIO_PRODUCT_TYPES as readonly string[]).includes(type)) out.push(...productControls(k, s));
  out.push(...dataControls(k, node));
  return out.filter((x): x is Control<Node> => Boolean(x));
}

const iconSize = (k: Kit, fallback: number) => on(k).number("icon_size", k.c.t("studio.iconSize"), { min: 8, max: 200, fallback, unit: "px" });
const overlapControl = (k: Kit) => on(k).number("overlap", k.c.t("studio.coverOverlap"), { min: 0, max: 400, fallback: 0, drop: true, whole: true, unit: "px" });

/** A countdown's end, in the business's own time. */
async function endsControl(k: Kit): Promise<Control<Node>> {
  const zone = await appZone(k.c.store, k.c.app);
  const shown = (n: Node) => {
    const at = n.ends_at ? new Date(n.ends_at) : null;
    if (!at || Number.isNaN(at.getTime())) return "";
    const { date, time } = utcToLocal(at, zone);
    return `${date}T${time}`;
  };
  return {
    fields: () => [field.datetime("ends_at", k.c.t("studio.endsAt"), { required: true })],
    values: (n) => ({ ends_at: shown(n) }),
    apply: (n, v) => {
      const m = /^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})/.exec(v.text("ends_at"));
      if (!m) throw wrong(v.name("ends_at"), k.c.t("phoneStudio.needsTime"));
      return v.text("ends_at").slice(0, 16) === shown(n) ? n : { ...n, ends_at: localToUtc(m[1]!, m[2]!, zone).toISOString() };
    },
  };
}

/** A form's answers and its words; its questions are a list of their own. */
function formControl(k: Kit): Control<Node> {
  const f = controlsOf<NonNullable<Node["form"]>>(k.c, k.place);
  const { t } = k.c;
  return inside<Node, "form">(
    "form",
    [
      f.choose("send_to", t("studio.sendTo"), [{ value: "email", label: t("studio.sendEmail") }, { value: "chat", label: t("studio.sendChat") }], { start: "email", keepStart: true }),
      ...(k.c.app.appType === "store" ? [f.flag("request", t("phoneStudio.customOrder"), { on: "custom_order", hint: t("phoneStudio.customOrderHint") })] : []),
      f.words("submit_label", t("studio.submitLabel"), { max: 60, none: null }),
      f.words("success_text", t("studio.successText"), { max: 300, none: null }),
    ],
    { send_to: "email", fields: [] },
  );
}

function sliderControls(k: Kit, node: Node): Controls {
  const f = on(k);
  const { c } = k;
  const { t } = c;
  const look = controlsOf<NonNullable<Node["indicator_look"]>>(c, k.place);
  const slides = node.children ?? [];
  const texts = (n: Node): Node[] => (n.type === "text" ? [n] : (n.children ?? []).flatMap(texts));
  const pictured = slides.filter((x) => x.image_background_url || x.overlay);
  const align = (n: Node) => texts(n.children?.[0] ?? n)[0]?.text_align ?? "start";
  const dark = (n: Node) => Math.round(((n.children ?? []).find((x) => x.image_background_url || x.overlay)?.overlay?.opacity ?? 0) * 100);
  const aligned = (n: Node, to: "start" | "center" | "end"): Node => {
    if (n.type === "text") return put(n, "text_align", to === "start" ? undefined : to);
    if (n.type !== "column" && n.type !== "row") return n;
    const held = { ...n, children: (n.children ?? []).map((x) => aligned(x, to)) };
    return n.type === "column" ? put(held, "cross", to === "start" ? undefined : to) : held;
  };
  return [
    f.number("per_view", t("studio.perView"), { min: 1, max: 4, fallback: 1 }),
    f.flag("autoplay", t("studio.autoplay")),
    ...when<Node>("autoplay", ["on"], [f.number("interval_ms", t("studio.interval"), { min: 1.5, max: 20, fallback: 4000, scale: 1000, unit: t("studio.unitSeconds") })]),
    f.flag("dots", t("studio.dots"), { on: undefined, off: false, start: true }),
    ...when<Node>("dots", ["on"], [f.choose("indicator", t("studio.indicator"), words(k, "indicator_", P.STUDIO_SLIDER_INDICATORS), { start: "dots" })]),
    f.flag("ken_burns", t("studio.kenBurns")),
    inside<Node, "indicator_look">("indicator_look", [
      look.choose("at", t("studio.pmIndicatorAt"), [{ value: "bottom", label: t("studio.pmAtFoot") }, { value: "top", label: t("studio.pmAtTop") }], { start: "bottom" }),
      look.number("inset", t("studio.pmIndicatorInset"), { min: 0, max: 400, fallback: 12, drop: true, unit: "px" }),
      look.colour("color", t("studio.pmIndicatorColor")),
      look.choose("count", t("studio.pmCount"), [{ value: "none", label: t("studio.pmCount_none") }, { value: "plain", label: "1/3" }, { value: "padded", label: "01/03" }], { start: "none" }),
    ]),
    slides.length > 0 &&
      own({
        fields: () => [field.select("slides.align", t("studio.slidesText"), alignOptions(k), { hint: t("studio.slidesHint") }), ...(pictured.length ? [field.whole("slides.dark", t("studio.slidesOverlay"), { unit: "%", hint: t("phoneStudio.range", { min: 0, max: 80 }) })] : [])],
        values: (n) => ({ "slides.align": align(n), "slides.dark": String(dark(n)) }),
        apply: (n, v) => {
          let next = n;
          const to = v.text("slides.align") as "start" | "center" | "end";
          if (to && to !== align(n)) next = { ...next, children: (next.children ?? []).map((x) => aligned(x, to)) };
          const share = pictured.length ? Number(v.text("slides.dark") || 0) : dark(n);
          if (share !== dark(n)) {
            if (!(share >= 0 && share <= 80)) throw wrong(v.name("slides.dark"), t("phoneStudio.range", { min: 0, max: 80 }));
            next = { ...next, children: (next.children ?? []).map((x) => (x.image_background_url || x.overlay ? put(x, "overlay", share ? { color: x.overlay?.color ?? "#000000", opacity: share / 100 } : undefined) : x)) };
          }
          return next;
        },
      }),
  ];
}
const alignOptions = (k: Kit): Option[] => [{ value: "start", label: k.c.t("studio.alignStart") }, { value: "center", label: k.c.t("studio.alignCenter") }, { value: "end", label: k.c.t("studio.alignEnd") }];

function marketControls(k: Kit): Controls {
  const f = controlsOf<StudioMarket>(k.c, k.place);
  const card = controlsOf<NonNullable<StudioMarket["card"]>>(k.c, k.place);
  const { t } = k.c;
  const places = ["vendors", "offers"];
  const styles = P.STUDIO_MARKET_STYLES;
  return [
    inside<Node, "market">(
      "market",
      [
        f.choose("section", t("studio.marketSection"), words(k, "market_", P.STUDIO_MARKET_SECTIONS), { start: "vendors", keepStart: true, hint: t("studio.marketHint") }),
        {
          // One name for both: the address is the greeting or a bar, the places have looks of their own.
          fields: () => [
            field.select("address", t("studio.marketStyle"), [{ value: "cards", label: t("studio.marketStyle_hero") }, { value: "bar", label: t("studio.marketStyle_bar") }], { when: { field: "section", is: ["address"] } }),
            field.select("style", t("studio.marketStyle"), words(k, "marketStyle_", styles.filter((x) => x !== "bar")), { when: { field: "section", is: places } }),
          ],
          values: (m) => ({ address: m.style === "bar" ? "bar" : "cards", style: m.style && m.style !== "bar" ? m.style : "cards" }),
          apply: (m, v) => {
            const style = v.text("section") === "address" ? (v.text("address") === "bar" ? "bar" : undefined) : places.includes(v.text("section")) ? (styles.find((x) => x === v.text("style") && x !== "cards") ?? undefined) : undefined;
            return style === (m.style === "cards" ? undefined : m.style) ? m : put(m, "style", style);
          },
        },
        ...when<StudioMarket>("section", places, [
          f.choose("kind", t("studio.marketKind"), words(k, "marketKind_", P.STUDIO_MARKET_KINDS), { start: "all" }),
          f.choose("sort", t("studio.marketSort"), words(k, "marketSort_", P.STUDIO_MARKET_SORTS), { start: "recommended" }),
          f.plain("tag", t("studio.marketTag"), { max: 60, hint: t("studio.marketTagHint") }),
          f.flag("free_delivery", t("studio.marketFree")),
          f.number("limit", t("studio.marketLimit"), { min: 1, max: 40, fallback: 10, drop: true, whole: true }),
          inside<StudioMarket, "card">("card", [
            card.number("radius", `${t("studio.marketCard")}: ${t("studio.corners")}`, { min: 0, max: 32, fallback: 24, drop: true, whole: true, unit: "px" }),
            { ...card.shows("hide", t("phoneStudio.cardShows"), words(k, "marketFact_", P.STUDIO_MARKET_CARD_FACTS)), apply: async (x, v) => {
              const next = await card.shows("hide", "", P.STUDIO_MARKET_CARD_FACTS.map((value) => ({ value, label: value }))).apply!(x, v);
              return next.hide?.length ? next : put(next, "hide", undefined);
            } },
          ]),
        ]),
      ],
      { section: "vendors" },
    ),
  ];
}

function learningControls(k: Kit, node: Node): Controls {
  const f = controlsOf<StudioLearning>(k.c, k.place);
  const { t } = k.c;
  const panel = node.learning?.style === "panel";
  return [
    inside<Node, "learning">(
      "learning",
      [
        f.choose("section", t("studio.learningSection"), words(k, "learning_", P.STUDIO_LEARNING_SECTIONS), { start: "continue", keepStart: true, hint: t("studio.learningHint") }),
        f.choose("style", t("studio.learningStyle"), words(k, "learningStyle_", P.STUDIO_LEARNING_STYLES), { start: "card" }),
        ...when<StudioLearning>("section", ["streak"], [f.choose("days", t("studio.learningDays"), [{ value: "", label: t("studio.learningDays_none") }, ...words(k, "learningDays_", P.STUDIO_LEARNING_DAYS)])]),
        ...when<StudioLearning>("style", ["panel"], [f.colour("accent", t("studio.learningPanelAccent"), { hint: t("studio.learningPanelHint") }), f.colour("dark_accent", t("studio.learningPanelDarkAccent")), ...(node.learning?.section === "live" ? [f.colour("tint", t("studio.learningPanelTint")), f.colour("dark_tint", t("studio.learningPanelDarkTint")), f.colour("idle", t("studio.learningPanelIdle")), f.colour("dark_idle", t("studio.learningPanelDarkIdle"))] : [])]),
      ],
      { section: "continue" },
    ),
    panel && on(k).words("title", t("studio.learningPanelKicker"), { max: 120 }),
    panel && node.learning?.section === "continue" && on(k).words("text", t("studio.learningPanelButton"), { max: 60 }),
  ];
}

const LIVE = P.STUDIO_LIVE_LOOKS as readonly string[];
function liveControls(k: Kit, node: Node): Controls {
  const f = controlsOf<StudioLiveStatus>(k.c, k.place);
  const { t } = k.c;
  return [
    inside<Node, "live_status">(
      "live_status",
      [
        f.choose("source", t("studio.liveSource"), words(k, "live_", P.STUDIO_LIVE_SOURCES), { start: "food_order", keepStart: true, hint: t("studio.liveHint") }),
        f.choose("style", t("studio.liveLook"), words(k, "liveLook_", P.STUDIO_LIVE_STATUS_STYLES), { start: "card" }),
        ...when<StudioLiveStatus>("style", LIVE, [f.colour("accent", t("studio.liveLookAccent"), { hint: t("studio.liveLookHint") }), f.colour("dark_accent", t("studio.liveLookDarkAccent"))]),
      ],
      { source: "food_order" },
    ),
    (node.live_status?.style === "ring" || node.live_status?.style === "steps") && on(k).photo("image_url", t("studio.liveLookPhoto")),
  ];
}

function trackingControls(k: Kit, node: Node): Controls {
  const f = controlsOf<StudioTracking>(k.c, k.place);
  const { t } = k.c;
  const look = (x: StudioTracking) => x.style ?? P.STUDIO_TRACKING_DEFAULTS[x.kind];
  const now = look(node.tracking ?? { kind: "shipment" });
  return [
    inside<Node, "tracking">(
      "tracking",
      [
        f.choose("kind", t("studio.trackingKind"), words(k, "tracking_", P.STUDIO_TRACKING_KINDS), { start: "shipment", keepStart: true, hint: t("studio.trackingHint") }),
        {
          fields: () => [field.select("style", t("studio.trackingStyle"), words(k, "trackingStyle_", P.STUDIO_TRACKING_STYLES))],
          values: (x) => ({ style: look(x) }),
          // Each kind's own look is not kept.
          apply: (x, v) => {
            const style = P.STUDIO_TRACKING_STYLES.find((one) => one === v.text("style"));
            return style === look(x) ? x : put(x, "style", style === P.STUDIO_TRACKING_DEFAULTS[x.kind] ? undefined : style);
          },
        },
        ...when<StudioTracking>("style", LIVE, [f.colour("accent", t("studio.liveLookAccent"), { hint: t("studio.liveLookHint") }), f.colour("dark_accent", t("studio.liveLookDarkAccent"))]),
      ],
      { kind: "shipment" },
    ),
    (now === "driver" || now === "ring" || now === "steps") && on(k).photo("image_url", t(now === "driver" ? "studio.trackingPhoto" : "studio.liveLookPhoto")),
  ];
}

/** Spots for the markers, kept where they were. */
const SPOTS: StudioPlace[] = [
  { x: 15, y: 23 },
  { x: 85, y: 36 },
  { x: 34, y: 76 },
  { x: 71, y: 74 },
  { x: 58, y: 29 },
  { x: 24, y: 50 },
  { x: 88, y: 60 },
  { x: 46, y: 12 },
];

function mapHeaderControls(k: Kit): Controls {
  const { c } = k;
  const { t } = c;
  const f = controlsOf<StudioMapDrawing>(c, k.place);
  const r = controlsOf<StudioMapRoute>(c, k.place);
  const at = controlsOf<StudioPlace>(c, k.place);
  const label = P.STUDIO_MAP_LIMITS.label;
  const land = (key: "background" | "dark_background", name: "studio.mapLand" | "studio.mapLandDark", own_: string) => on(k).colour(key, t(name), { hint: t("phoneStudio.ownColour", { colour: own_ }) });
  return [
    inside<Node, "map_drawing">("map_drawing", [
      {
        fields: () => [field.whole("count", t("studio.mapMarkers"), { hint: t("phoneStudio.range", { min: 0, max: 8 }) })],
        values: (m) => ({ count: String(m.markers?.length ?? 0) }),
        apply: (m, v) => {
          const n = Number(v.text("count") || 0);
          if (n === (m.markers?.length ?? 0)) return m;
          if (!Number.isInteger(n) || n < 0 || n > 8) throw wrong(v.name("count"), t("phoneStudio.range", { min: 0, max: 8 }));
          return put(m, "markers", n ? Array.from({ length: n }, (_, i) => m.markers?.[i] ?? SPOTS[i]!) : undefined);
        },
      },
      f.icon("icon", t("studio.mapIcon"), { start: "local_taxi", optional: false }),
      f.colour("accent", t("studio.mapAccent"), { hint: t("phoneStudio.ownColour", { colour: "#F5B700" }) }),
      f.colour("chip", t("studio.mapChip"), { hint: t("phoneStudio.ownColour", { colour: "#1C2541" }) }),
      f.flag("me", t("studio.mapMe")),
      f.flag("live", t("studio.mapLive")),
      f.choose("style", t("studio.mapStyle"), [{ value: "plain", label: t("studio.mapStyle_plain") }, ...words(k, "mapStyle_", P.STUDIO_MAP_STYLES)], { start: "plain", hint: t("studio.mapLooksHint") }),
      f.choose("marker", t("studio.mapMarkerLook"), [{ value: "auto", label: t("studio.mapMarker_auto") }, ...words(k, "mapMarker_", P.STUDIO_MAP_MARKERS)], { start: "auto" }),
      f.plain("sign", t("studio.mapSign"), { max: P.STUDIO_MAP_LIMITS.sign }),
      ...when<StudioMapDrawing>("style", ["plain", "natural", "horizon", "two_ink"], [inside<StudioMapDrawing, "me_at">("me_at", [at.number("x", `${t("studio.mapMeAt")}: ${t("studio.mapAcross")}`, { min: 0, max: 100 }), at.number("y", `${t("studio.mapMeAt")}: ${t("studio.mapDown")}`, { min: 0, max: 100 })], { x: 50, y: 56 })]),
      ...optional<StudioMapDrawing, "route">("route", t("studio.mapRoute"), { points: [{ x: 76, y: 30 }, { x: 76, y: 62 }, { x: 40, y: 62 }] }, [
        r.number("at", t("studio.mapRouteAt"), { min: 0, max: 100, fallback: 0, drop: true, unit: "%" }),
        r.plain("from_label", t("studio.mapRouteFrom"), { max: label }),
        r.plain("to_label", t("studio.mapRouteTo"), { max: label }),
        r.plain("eta", t("studio.mapRouteEta"), { max: label }),
        r.icon("icon", t("studio.mapRouteIcon")),
        r.colour("color", t("studio.mapRouteColor")),
        r.colour("dark_color", t("studio.mapRouteColorDark")),
        r.flag("moving", t("studio.mapRouteMoving")),
        r.choose("live", t("studio.mapRouteLive"), [{ value: "none", label: t("studio.mapRouteLive_none") }, ...words(k, "mapRouteLive_", P.STUDIO_MAP_ROUTE_LIVE)], { start: "none" }),
      ]),
    ]),
    land("background", "studio.mapLand", MAP_COLORS.light.land),
    land("dark_background", "studio.mapLandDark", MAP_COLORS.dark.land),
  ];
}

function marqueeControls(k: Kit, node: Node): Controls {
  const f = controlsOf<NonNullable<Node["marquee"]>>(k.c, k.place);
  const L = P.STUDIO_PREMIUM_LIMITS;
  const { t } = k.c;
  return [
    on(k).words("text", t("studio.pmTickerWords"), { long: true, max: 2000 }),
    inside<Node, "marquee">("marquee", [
      f.number("speed", t("studio.pmTickerSpeed"), { min: L.speedMin, max: L.speedMax, fallback: 40, drop: true, unit: t("studio.pmUnitSpeed") }),
      f.choose("direction", t("studio.pmTickerDirection"), [{ value: "start", label: t("studio.pmTowardStart") }, { value: "end", label: t("studio.pmTowardEnd") }], { start: "start" }),
      f.flag("pause_on_press", t("studio.pmPauseOnPress"), { on: undefined, off: false, start: true }),
      f.number("tilt", t("studio.pmTilt"), { min: -8, max: 8, fallback: 0, drop: true, unit: "°" }),
      f.flag("dot", t("studio.pmDot")),
      f.flag("chips", t("studio.pmChips")),
      ...(node.images?.length ? [f.number("size", t("studio.pmPictureHeight"), { min: L.logoMin, max: L.logoMax, fallback: 36, drop: true, unit: "px" })] : []),
    ]),
    on(k).icon("icon", t("studio.pmTickerIcon")),
  ];
}

function galleryControls(k: Kit): Controls {
  const f = controlsOf<NonNullable<Node["gallery"]>>(k.c, k.place);
  const { t } = k.c;
  return [
    inside<Node, "gallery">(
      "gallery",
      [
        f.choose("layout", t("studio.pmGalleryLayout"), words(k, "pmGallery_", P.STUDIO_GALLERY_LAYOUTS), { start: "masonry", keepStart: true, hint: t("studio.pmGalleryHint") }),
        f.number("radius", t("studio.pmCorners"), { min: 0, max: 40, fallback: 16, drop: true, unit: "px" }),
        f.flag("captions", t("studio.pmShowCaptions")),
      ],
      { layout: "masonry" },
    ),
    ...when<Node>("gallery.layout", ["masonry"], [on(k).number("columns", t("studio.pmColumns"), { min: 2, max: 3, fallback: 2, drop: true, whole: true })]),
    ...when<Node>("gallery.captions", ["on"], [on(k).choose("caption_style", t("studio.pmCaptionStyle"), words(k, "pmCaption_", P.STUDIO_CAPTION_STYLES), { start: "shade" })]),
  ];
}

function segmentsControl(k: Kit): Control<Node> {
  const f = controlsOf<NonNullable<Node["segments"]>>(k.c, k.place);
  const { t } = k.c;
  return inside<Node, "segments">("segments", [
    f.flag("source", t("studio.pmFromCourse"), { on: "course", hint: t("studio.pmSegmentsHint") }),
    f.number("count", t("studio.pmSegments"), { min: 2, max: 40, fallback: 5, whole: true }),
    { ...f.number("done", t("studio.pmSegmentsDone"), { min: 0, max: 40, fallback: 0, drop: true, whole: true }), apply: async (s, v) => {
      const next = await f.number("done", "", { min: 0, max: 40, fallback: 0, drop: true, whole: true }).apply!(s, v);
      return (next.done ?? 0) > (next.count ?? 5) ? { ...next, done: next.count ?? 5 } : next;
    } },
    f.number("part", t("studio.pmSegmentPart"), { min: 0, max: 100, scale: 0.01, fallback: 0, drop: true, unit: "%" }),
    f.number("height", t("studio.pmSegmentHeight"), { min: 2, max: 10, fallback: 3, drop: true, unit: "px", hint: t("studio.pmSegmentsOther") }),
  ]);
}

// 129.11–129.20 The premium elements' options; their lists are lists of their own (your-studio-lists.ts).
function premiumControls(k: Kit, node: Node): Controls {
  const { c } = k;
  const { t } = c;
  const f = on(k);
  switch (node.type) {
    case "testimonials": {
      const x = controlsOf<NonNullable<Node["testimonials"]>>(c, k.place);
      const list = P.STUDIO_REVIEW_SOURCES.flatMap((source) => (k.pickable.items[source] ?? []).map((e) => ({ value: `${source}:${e.id}`, label: `${t(`studio.pm_rev_${source}`)}: ${e.title}` })));
      const id = (o: NonNullable<Node["testimonials"]>) => (o.reviews ? `${o.reviews.source}:${o.reviews.id}` : "");
      return [
        inside<Node, "testimonials">("testimonials", [
          x.choose("style", t("studio.pm_layout"), words(k, "pm_tst_", P.STUDIO_TESTIMONIAL_STYLES), { start: "carousel" }),
          {
            fields: (o) => [field.select("reviews", t("studio.pm_realReviews"), [{ value: "", label: t("studio.none") }, ...(id(o) && !list.some((e) => e.value === id(o)) ? [{ value: id(o), label: id(o) }] : []), ...list], { hint: t("studio.pm_realReviewsHint") })],
            values: (o) => ({ reviews: id(o) }),
            apply: (o, v) => {
              if (v.text("reviews") === id(o)) return o;
              const source = P.STUDIO_REVIEW_SOURCES.find((s) => v.text("reviews").startsWith(`${s}:`));
              return put(o, "reviews", source ? { source, id: v.text("reviews").slice(source.length + 1) } : undefined);
            },
          },
        ]),
      ];
    }
    case "pricing": {
      const x = controlsOf<NonNullable<Node["pricing"]>>(c, k.place);
      return [inside<Node, "pricing">("pricing", [x.choose("currency", t("studio.pm_currency"), P.STUDIO_PRICING_CURRENCIES.map((value) => ({ value, label: value })), { start: "TRY" }), x.flag("yearly", t("studio.pm_yearlySwitch"))])];
    }
    case "stats": {
      const x = controlsOf<NonNullable<Node["stats"]>>(c, k.place);
      return [inside<Node, "stats">("stats", [x.choose("style", t("studio.pm_look"), words(k, "pm_stats_", P.STUDIO_STATS_STYLES), { start: "plain" }), x.flag("dividers", t("studio.pm_dividers")), x.flag("still", t("studio.pm_still")), x.flag("start", t("studio.pm_statsStart"), { hint: `${t("studio.pm_countHint")} ${t("studio.pm_statsFontHint")}` })])];
    }
    case "progress": {
      const x = controlsOf<NonNullable<Node["progress"]>>(c, k.place);
      type O = NonNullable<Node["progress"]>;
      return [
        inside<Node, "progress">("progress", [
          x.choose("style", t("studio.pm_look"), words(k, "pm_progress_", P.STUDIO_PROGRESS_STYLES), { start: "bars" }),
          ...when<O>("style", ["rings"], [x.number("size", t("studio.pm_ringSize"), { min: 40, max: 320, fallback: 76, drop: true, unit: "px" }), x.number("ticks", t("studio.pm_ticks"), { min: 0, max: 60, fallback: 0, drop: true, whole: true }), x.flag("knob", t("studio.pm_knob"))]),
          ...when<O>("style", ["segments"], [x.number("segments", t("studio.pm_segments"), { min: 2, max: 40, fallback: 4, drop: true, whole: true, hint: t("studio.pm_progressSegmentsHint") })]),
          x.number("stroke", t("studio.pm_stroke"), { min: 2, max: 24, fallback: node.progress?.style === "segments" ? 4 : node.progress?.style === "rings" ? 8 : 10, unit: "px" }),
        ]),
      ];
    }
    case "timeline": {
      const x = controlsOf<NonNullable<Node["timeline"]>>(c, k.place);
      type O = NonNullable<Node["timeline"]>;
      return [
        inside<Node, "timeline">("timeline", [
          x.choose("style", t("studio.pm_direction"), words(k, "pm_timeline_", P.STUDIO_TIMELINE_STYLES), { start: "vertical" }),
          ...when<O>("style", ["vertical"], [x.flag("times", t("studio.pm_times")), x.flag("card", t("studio.pm_activeCard"))]),
          x.flag("mono", t("studio.pm_mono")),
          x.flag("source", t("studio.pm_followsOrder"), { on: "latest_order", hint: t("studio.pm_followsOrderHint") }),
        ]),
      ];
    }
    case "bento": {
      const x = controlsOf<NonNullable<Node["bento"]>>(c, k.place);
      return [f.number("columns", t("studio.columns"), { min: 1, max: 4, fallback: 2, whole: true }), inside<Node, "bento">("bento", [x.number("row", t("studio.pm_rowHeight"), { min: 60, max: 240, fallback: 112, drop: true, unit: "px" }), x.choose("caption", t("studio.pm_caption"), words(k, "pm_caption_", P.STUDIO_BENTO_CAPTIONS), { start: "plain" })])];
    }
    case "profile_card": {
      const x = controlsOf<NonNullable<Node["profile"]>>(c, k.place);
      return [
        f.words("title", t("studio.pm_personName"), { max: 120, none: null }),
        f.words("text", t("studio.pm_personRole"), { max: 120, none: null, hint: t("studio.pm_profileHint") }),
        f.photo("image_url", t("studio.pm_photo")),
        inside<Node, "profile">("profile", [x.photo("cover_url", t("studio.pm_cover")), x.choose("shape", t("studio.pm_shape"), words(k, "pm_shape_", P.STUDIO_PROFILE_SHAPES), { start: "round" }), socialsControl(k)]),
      ];
    }
    case "size_finder":
      return [f.words("text", t("studio.pm_heading"), { max: 120, none: null }), f.words("title", t("studio.pm_buttonWords"), { max: 40, none: null, hint: t("studio.pm_sizeFinderHint") })];
    case "swatches": {
      const x = controlsOf<NonNullable<Node["swatches"]>>(c, k.place);
      return [f.words("text", t("studio.pm_heading"), { max: 120, none: null }), f.words("title", t("studio.pm_buttonWords"), { max: 40, none: null }), inside<Node, "swatches">("swatches", [x.choose("shape", t("studio.pm_shape"), words(k, "pm_swatch_", P.STUDIO_SWATCH_SHAPES), { start: "circle" }), x.number("size", t("studio.pm_swatchSize"), { min: 24, max: 64, fallback: 36, drop: true, unit: "px" })])];
    }
    case "quiz":
      return [f.words("text", t("studio.pm_heading"), { max: 120, none: null }), f.words("title", t("studio.pm_buttonWords"), { max: 40, none: null, hint: t("studio.pm_quizHint") })];
    case "badge_text": {
      const x = controlsOf<NonNullable<Node["badge"]>>(c, k.place);
      return [f.words("text", t("studio.pm_badgeWords"), { max: 200, none: null, hint: t("studio.pm_badgeHint") }), inside<Node, "badge">("badge", [x.choose("style", t("studio.pm_look"), words(k, "pm_badge_", P.STUDIO_BADGE_STYLES), { start: "pill", keepStart: true })], { style: "pill" }), f.icon("icon", t("studio.icon"))];
    }
    case "cta_bar": {
      const x = controlsOf<StudioCta>(c, k.place);
      const fab = node.cta?.style === "fab";
      return [
        inside<Node, "cta">("cta", [x.choose("style", t("studio.pm_look"), words(k, "pm_cta_", P.STUDIO_CTA_STYLES), { start: "bar", keepStart: true, hint: t("studio.pm_ctaHint") }), ...when<StudioCta>("style", ["bar", "card"], [x.icon("lead", t("studio.pm_ctaLead"))])], { style: "bar" }),
        ...when<Node>("cta.style", ["bar", "card"], [f.words("title", t("studio.pm_ctaLabel"), { long: true, max: 120, none: null, hint: t("studio.pm_ctaLabelHint") })]),
        f.words("text", t("studio.pm_buttonWords"), { max: 200, none: null }),
        f.icon("icon", t("studio.icon"), { optional: !fab }),
        f.flag("pin", t("studio.pm_ctaPinned"), { on: "bottom" }),
      ];
    }
    default:
      return [];
  }
}

/** A profile's links, each network once. */
function socialsControl(k: Kit): Control<NonNullable<Node["profile"]>> {
  const { t } = k.c;
  const networks = P.SOCIAL_NETWORKS;
  return {
    fields: () => [field.rows("socials", t("studio.pm_socials"), [field.select("network", t("studio.pm_network"), words(k, "pm_net_", networks), { required: true }), field.url("url", t("studio.pm_link"), { required: true })], 6)],
    rows: (p) => ({ socials: (p.socials ?? []).map((s) => ({ network: s.network, url: s.url })) }),
    apply: (p, v) => {
      const next = v.rows("socials").map((row, i) => {
        const network = networks.find((n) => n === row.network);
        if (!network) throw wrong(v.name(`socials.${i}.network`), t("phoneStudio.choose"));
        if (!row.url?.trim()) throw wrong(v.name(`socials.${i}.url`), t("phoneStudio.needsAddress"));
        return { network, url: row.url.trim() };
      });
      next.forEach((s, i) => {
        if (next.findIndex((o) => o.network === s.network) !== i) throw wrong(v.name(`socials.${i}.network`), t("phoneStudio.onceEach"));
      });
      return JSON.stringify(next) === JSON.stringify(p.socials ?? []) ? p : put(p, "socials", next.length ? next : undefined);
    },
  };
}

// 131 The commerce elements

function flashControl(k: Kit): Control<Node> {
  const { t } = k.c;
  const f = controlsOf<NonNullable<Node["flash_sale"]>>(k.c, k.place);
  const sales = (k.pickable.commerce?.flashSales ?? []).map((s) => ({ value: String(s.id), label: s.title }));
  return inside<Node, "flash_sale">("flash_sale", [
    f.choose("look", t("studio.flashLook"), words(k, "flashLook_", P.STUDIO_FLASH_LOOKS), { start: "banner", keepStart: true }),
    {
      fields: (o) => [field.select("sale_id", t("studio.flashWhich"), [{ value: "", label: t("studio.flashSoonest") }, ...(o.sale_id && !sales.some((s) => s.value === String(o.sale_id)) ? [{ value: String(o.sale_id), label: String(o.sale_id) }] : []), ...sales], { hint: t("studio.flashHint") })],
      values: (o) => ({ sale_id: o.sale_id ? String(o.sale_id) : "" }),
      apply: (o, v) => (v.text("sale_id") === (o.sale_id ? String(o.sale_id) : "") ? o : put(o, "sale_id", v.text("sale_id") ? Number(v.text("sale_id")) : null)),
    },
    f.number("limit", t("studio.howMany"), { min: 1, max: 12, fallback: 6, whole: true }),
    f.flag("countdown", t("studio.flashCountdown"), { on: undefined, off: false, start: true }),
    f.flag("stock_bar", t("studio.flashStock"), { on: undefined, off: false, start: true }),
    f.colour("accent", t("studio.flashAccent")),
  ]);
}

function couponControl(k: Kit): Control<Node> {
  const { t } = k.c;
  const f = controlsOf<NonNullable<Node["coupon"]>>(k.c, k.place);
  return inside<Node, "coupon">("coupon", [f.choose("look", t("studio.couponLook"), words(k, "couponLook_", P.STUDIO_COUPON_LOOKS), { start: "classic", keepStart: true }), f.flag("bind", t("studio.couponPublic"), { on: "public", hint: t("studio.couponPublicHint") })]);
}

function sceneControls(k: Kit, node: Node): Controls {
  const { t } = k.c;
  const f = controlsOf<NonNullable<Node["look_scene"]>>(k.c, k.place);
  const many = ["products", "categories"];
  const words_ = P.LOOK_SCENES.filter((s) => !many.includes(s));
  return [
    inside<Node, "look_scene">(
      "look_scene",
      [
        f.choose("look", t("studio.lookSceneLook"), words(k, "lookName_", P.STORE_LOOKS), { start: "sabgha", keepStart: true, hint: t("studio.lookSceneHint") }),
        f.choose("scene", t("studio.lookSceneScene"), words(k, "lookScene_", P.LOOK_SCENES), { start: "hero", keepStart: true }),
        ...when<NonNullable<Node["look_scene"]>>("scene", many, [f.number("count", t("studio.howMany"), { ...P.LOOK_SCENE_COUNT, fallback: 8, whole: true })]),
      ],
      node.look_scene!,
    ),
    ...when<Node>("look_scene.scene", words_, [on(k).words("text", t("studio.lookSceneWords"), { max: 120, hint: t("studio.lookSceneWordsHint") })]),
  ];
}

// 211 The electronics shops' elements
function techControls(k: Kit, node: Node): Controls {
  const { c } = k;
  const { t } = c;
  const f = controlsOf<StudioTech>(c, k.place);
  const products = (k.pickable.items.products ?? []).filter((p) => p.specs?.length).map((p) => ({ value: p.id, label: p.title }));
  const categories = (k.pickable.categories.products ?? []).map((x) => ({ value: x.id, label: x.name }));
  const most = node.type === "compare" ? 3 : 1;
  const listed = node.type === "compare" || node.type === "spec_filter" || node.type === "spec_table";
  const lang = c.lang === "ar" || c.lang === "tr" ? c.lang : "en";
  const off = (node.type === "trade_in" && !k.pickable.commerce?.tradeIn) || (node.type === "pc_builder" && !k.pickable.commerce?.pcBuilder);
  return [
    inside<Node, "tech">("tech", [
      ...(node.type === "spec_table" || node.type === "compare"
        ? [
            {
              fields: (o: StudioTech) => Array.from({ length: most }, (_, i) => field.select(`id${i}`, most > 1 ? t("studio.techCompareProduct", { n: i + 1 }) : t("studio.techProduct"), [{ value: "", label: t("studio.techProductAuto") }, ...(o.ids?.[i] && !products.some((p) => p.value === o.ids![i]) ? [{ value: o.ids[i]!, label: o.ids[i]! }] : []), ...products], i === 0 && !products.length ? { hint: t("studio.techNoSpecs") } : {})),
              values: (o: StudioTech) => Object.fromEntries(Array.from({ length: most }, (_, i) => [`id${i}`, o.ids?.[i] ?? ""])),
              apply: (o: StudioTech, v: Parameters<NonNullable<Control<StudioTech>["apply"]>>[1]) => {
                const ids = [...new Set(Array.from({ length: most }, (_, i) => v.text(`id${i}`)).filter(Boolean))];
                return ids.join() === (o.ids ?? []).join() ? o : put(o, "ids", ids.length ? ids : undefined);
              },
            } satisfies Control<StudioTech>,
          ]
        : []),
      ...(listed ? [f.choose("category_id", t("studio.techCategory"), [{ value: "", label: t("studio.techWholeShop") }, ...(node.tech?.category_id && !categories.some((x) => x.value === node.tech!.category_id) ? [{ value: node.tech.category_id, label: node.tech.category_id }] : []), ...categories]), f.number("rows", t("studio.techRows"), { min: 1, max: 40, whole: true, hint: t("studio.techAllRows") })] : []),
      ...(node.type === "spec_filter" ? [f.choose("spec", t("studio.techSpec"), SPEC_KEYS.map((key) => ({ value: key, label: SPEC_NAMES[key][lang] })), { start: "ram", keepStart: true })] : []),
      ...(node.type === "trade_in" ? [f.choose("look", t("studio.techTradeLook"), [{ value: "card", label: t("studio.techTradeCard") }, { value: "full", label: t("studio.techTradeFull") }], { start: "card", keepStart: true })] : []),
    ]),
    off && on(k).info("about", t(node.type === "trade_in" ? "studio.techTradeOff" : "studio.techBuildOff")),
  ];
}

// 228 The product page's elements
function productControls(k: Kit, s: Spot): Controls {
  const { t } = k.c;
  const type = s.node.type as P.StudioProductType;
  const f = controlsOf<StudioProductPart>(k.c, k.place);
  const looks = P.STUDIO_PRODUCT_LOOKS[type] as readonly string[];
  const titledPart = ["product_variants", "product_description", "product_specs", "product_reviews", "product_related", "product_delivery"].includes(type);
  const look = s.node.product_part?.look;
  return [
    s.page.screen !== "product" && on(k).info("about", t("studio.prodPageNote")),
    inside<Node, "product_part">("product_part", [
      ...(looks.length > 1 ? [f.choose("look", t("studio.prodLook"), looks.map((value) => ({ value, label: k.c.tk(`studio.prodLook_${type}_${value}`) })), { start: looks[0] })] : []),
      ...(type === "product_related" ? [f.choose("related", t("studio.prodRelated"), P.STUDIO_PRODUCT_RELATED.map((value) => ({ value, label: t(value === "related" ? "studio.prodRelatedRelated" : value === "addons" ? "studio.prodRelatedAddons" : "studio.prodRelatedLook") })), { start: "related" })] : []),
      ...(type === "product_specs" || type === "product_related" ? [f.number("rows", t("studio.prodRows"), { min: 1, max: 40, whole: true, hint: t("studio.prodAll") })] : []),
      ...(type === "product_gallery" ? [f.number("radius", t("studio.prodRadius"), { min: 0, max: 40, fallback: look === "card" || look === "thumbs" ? 20 : 0, unit: "px" })] : []),
      ...(type !== "product_gallery" && type !== "product_description" ? [f.colour("accent", t("studio.prodAccent")), f.colour("dark_accent", `${t("studio.prodAccent")} · ${t("studio.prodAccentDark")}`)] : []),
    ]),
    titledPart && on(k).words("text", t("studio.prodTitle"), { max: 120, hint: t("studio.prodTitleHint") }),
    type === "product_buy" && on(k).words("text", t("studio.prodButton"), { max: 40, hint: t("studio.prodTitleHint") }),
    ...(type === "product_buy" ? when<Node>("product_part.look", ["buy_now"], [on(k).words("title", t("studio.prodBuyNow"), { max: 40 })]) : []),
    type === "product_delivery" && on(k).words("title", t("studio.prodLines"), { long: true, max: 400, hint: t("studio.prodLinesHint") }),
  ];
}

// Its data: what a list shows, and what an element of a card takes from its entry

const LIST_SHOWS = ["featured", "category", "collection", "best", "newest"] as const;
type ListShows = (typeof LIST_SHOWS)[number];
const NO_QUERY: ItemsQuery = { limit: 4, category_id: null, featured: false, sort: "newest", ids: [] };
const listShows = (q: ItemsQuery): ListShows => (q.ids.length ? "collection" : q.featured ? "featured" : q.category_id ? "category" : q.sort === "popular" ? "best" : "newest");

function dataControls(k: Kit, node: Node): Controls {
  const { c } = k;
  const { t } = c;
  const f = on(k);
  const named = (s: string) => ({ value: s, label: c.tk(`studio.el_items_${s}`) });
  const sourceControl = (list: readonly P.ItemSource[]): Control<Node> => ({
    fields: (n) => [field.select("source", t("studio.dataFrom"), [...new Set([...(n.source ? [n.source] : []), ...list])].map(named))],
    values: (n) => ({ source: n.source ?? "" }),
    // Another list has other categories and entries.
    apply: (n, v) => (v.text("source") === (n.source ?? "") ? n : { ...n, source: v.text("source") as P.ItemSource, ...(n.type === "items" ? { query: { ...(n.query ?? NO_QUERY), category_id: null, ids: [] } } : {}) }),
  });
  if (node.type === "categories") {
    const menu = controlsOf<NonNullable<Node["category_menu"]>>(c, k.place);
    return [
      sourceControl(k.categorySources),
      {
        fields: () => [field.select("style", t("studio.categoriesLook"), [{ value: "chips", label: t("studio.catChips") }, { value: "tiles", label: t("studio.catTiles") }, { value: "pictures", label: t("studio.catPictures") }, { value: "circles", label: t("studio.catCircles") }, { value: "rows", label: t("studio.catRows") }])],
        values: (n) => ({ style: n.style ?? "chips" }),
        apply: (n, v) => {
          const style = P.STUDIO_CATEGORY_STYLES.find((x) => x === v.text("style")) ?? "chips";
          if (style === (n.style ?? "chips")) return n;
          let next = put(n, "style", style === "chips" ? undefined : style);
          next = put(next, "columns", style === "pictures" ? (n.columns ?? 2) : undefined);
          return put(next, "category_menu", style === "rows" ? (n.category_menu ?? { look: "lead" }) : undefined);
        },
      },
      ...when<Node>("style", ["pictures"], [{ ...f.number("columns", t("studio.columns"), { min: 1, max: 6, fallback: 2, whole: true }), apply: (n, v) => (v.text("style") === "pictures" ? f.number("columns", "", { min: 1, max: 6, fallback: 2, whole: true }).apply!(n, v) : n) }]),
      ...when<Node>("style", ["rows"], [
        {
          ...inside<Node, "category_menu">("category_menu", [
            menu.choose("look", t("studio.catMenuLook"), [{ value: "lead", label: t("studio.catMenuLead") }, { value: "label", label: t("studio.catMenuLabel") }], { start: "lead", keepStart: true }),
            menu.flag("numbers", t("studio.catMenuNumbers"), { on: undefined, off: false, start: true }),
            menu.number("radius", t("studio.corners"), { min: 0, max: 40, fallback: 18, unit: "px" }),
          ]),
        },
      ]),
    ];
  }
  if (node.bind !== undefined) {
    const binds = node.type === "image" ? ["image"] : P.STUDIO_BINDS.filter((b) => b !== "image");
    const key = { image: "bindImage", title: "bindTitle", subtitle: "bindSubtitle", price: "bindPrice", badge: "bindBadge", rating: "bindRating", sale: "bindSale", was_price: "bindWasPrice", tag: "bindTag", enrolled: "bindEnrolled", line: "bindLine", offer: "bindOffer", group_price: "bindGroupPrice" } as const;
    return [
      {
        fields: () => [field.select("bind", t("studio.bind"), [{ value: "", label: t("studio.bindNone") }, ...binds.map((value) => ({ value, label: c.tk(`studio.${key[value as keyof typeof key]}`) }))])],
        values: (n) => ({ bind: n.bind ?? "" }),
        apply: (n, v) => (v.text("bind") === (n.bind ?? "") ? n : { ...n, bind: P.STUDIO_BINDS.find((b) => b === v.text("bind")) ?? null }),
      },
    ];
  }
  if (node.type !== "items") return [];

  const products = node.source === "products";
  const query = controlsOf<ItemsQuery>(c, k.place);
  const categories = ((node.source ? k.pickable.categories[node.source] : undefined) ?? []).map((x) => ({ value: x.id, label: x.name }));
  const picks = (k.pickable.items.products ?? []).map((e) => ({ value: e.id, label: e.title }));
  const q = (n: Node) => n.query ?? NO_QUERY;
  const sorts = { newest: "sortNewest", popular: "sortPopular", price_asc: "sortPriceLow", price_desc: "sortPriceHigh" } as const;
  const sort = query.choose("sort", t("studio.sort"), P.ITEMS_SORTS.map((value) => ({ value, label: c.tk(`studio.${sorts[value]}`) })), { start: "newest", keepStart: true });
  const limit = query.number("limit", t("studio.howMany"), { min: 1, max: 30, fallback: 4, whole: true, unit: t("studio.unitItems") });
  const showcase = controlsOf<StudioShowcase>(c, k.place);
  const showcaseFields: Control<StudioShowcase>[] = [
    showcase.choose("button", t("studio.showcaseButton"), [{ value: "", label: t("studio.showcaseButton_none") }, ...words(k, "showcaseButton_", P.STUDIO_SHOWCASE_BUTTONS)]),
    showcase.flag("facts", t("studio.showcaseFacts")),
    showcase.flag("petals", t("studio.showcasePetals"), { on: undefined, off: false, start: true }),
  ];
  const badge = controlsOf<NonNullable<Node["sale_badge"]>>(c, k.place);
  const category = (is?: string[]): Control<Node> => ({
    fields: (n) => [field.select("query.category_id", t("studio.category"), [{ value: "", label: t("studio.anyCategory") }, ...(q(n).category_id && !categories.some((x) => x.value === q(n).category_id) ? [{ value: q(n).category_id!, label: q(n).category_id! }] : []), ...categories], is ? { when: { field: "query.shows", is } } : {})],
    values: (n) => ({ "query.category_id": q(n).category_id ?? "" }),
    apply: (n, v) => (is || v.text("query.category_id") === (q(n).category_id ?? "") ? n : { ...n, query: { ...q(n), category_id: v.text("query.category_id") || null } }),
  });
  /** What a list of products shows: the featured ones, a category, some picked by hand, the best sellers or the newest. */
  const shows: Control<Node> = {
    fields: (n) => [
      field.select("query.shows", t("studio.listShows"), LIST_SHOWS.filter((v) => (v !== "category" || categories.length || q(n).category_id) && (v !== "collection" || picks.length || q(n).ids.length)).map((v) => ({ value: v, label: c.tk(`studio.listShows_${v === "collection" && q(n).limit === 1 ? "product" : v}`) })), { hint: t(q(n).on_sale ? "studio.listShowsSaleHint" : "studio.listShowsHint") }),
      ...category(["category"]).fields(n),
      field.many("query.ids", t("phoneStudio.pickedProducts"), [...q(n).ids.filter((id) => !picks.some((p) => p.value === id)).map((id) => ({ value: id, label: t("studio.productNotListed", { id }) })), ...picks], { when: { field: "query.shows", is: ["collection"] }, hint: t("phoneStudio.pickedHint") }),
    ],
    values: (n) => ({ "query.shows": listShows(q(n)), ...category().values!(n), "query.ids": JSON.stringify(q(n).ids) }),
    apply: (n, v) => {
      const was = q(n);
      const show = LIST_SHOWS.find((x) => x === v.text("query.shows")) ?? listShows(was);
      const ids = v.many("query.ids").slice(0, 30);
      if (show === "category" && !v.text("query.category_id")) throw wrong(v.name("query.category_id"), t("phoneStudio.choose"));
      if (show === "collection" && !ids.length) throw wrong(v.name("query.ids"), t("phoneStudio.choose"));
      const next: ItemsQuery = { ...was, featured: show === "featured", category_id: show === "category" ? v.text("query.category_id") : null, ids: show === "collection" ? ids : [], sort: show === "best" ? "popular" : show === "newest" ? "newest" : was.sort };
      return JSON.stringify(next) === JSON.stringify(was) ? n : { ...n, query: next };
    },
  };
  const inQuery = (x: Control<ItemsQuery>) => inside<Node, "query">("query", [x], NO_QUERY);
  return [
    sourceControl(k.sources),
    f.choose("layout", t("studio.dataLayout"), [{ value: "grid", label: t("studio.layoutGrid") }, { value: "list", label: t("studio.layoutList") }, { value: "carousel", label: t("studio.layoutCarousel") }], { start: "grid", keepStart: true }),
    inQuery(limit),
    ...(products && !node.recent ? [shows, ...when<Node>("query.shows", ["featured", "category"], [{ ...inQuery(sort), apply: (n, v) => (["featured", "category"].includes(v.text("query.shows")) ? inQuery(sort).apply!(n, v) : n) }])] : [inQuery(sort), ...(categories.length ? [category()] : []), ...(products ? [] : [inQuery(query.flag("featured", t("studio.onlyFeatured"), { on: true, off: false }))])]),
    ...(products
      ? [
          inQuery(query.flag("on_sale", t("studio.onlyOnSale"))),
          inQuery(query.number("max_price", t("phoneStudio.maxPrice"), { min: 0, max: 1_000_000_000, hint: t("phoneStudio.maxPriceHint") })),
          inside<Node, "sale_badge">("sale_badge", [badge.choose("style", t("studio.saleBadge"), words(k, "saleBadge_", P.STUDIO_SALE_BADGES), { start: "chip" }), badge.flag("countdown", t("studio.saleCountdown")), badge.colour("color", t("studio.saleColour"))]),
          {
            // A badge keeps how it looks with the rest of it.
            fields: () => [],
            apply: (n) => (n.sale_badge && !n.sale_badge.style ? { ...n, sale_badge: { ...n.sale_badge, style: "chip" } } : n),
          } satisfies Control<Node>,
          {
            fields: (n) => [
              field.select("showcase.style", t("studio.showcase"), [{ value: "none", label: t("studio.showcase_none") }, ...words(k, "showcase_", P.STUDIO_SHOWCASES)]),
              ...showcaseFields.flatMap((x) => x.fields(n.showcase ?? { style: "stage" })).map((x) => ({ ...x, name: `showcase.${x.name}`, when: { field: "showcase.style", is: x.name === "petals" ? ["stage"] : [...P.STUDIO_SHOWCASES] } })),
            ],
            values: (n) => ({ "showcase.style": n.showcase?.style ?? "none", ...Object.fromEntries(showcaseFields.flatMap((x) => Object.entries(x.values!(n.showcase ?? { style: "stage" }))).map(([name, value]) => [`showcase.${name}`, value])) }),
            apply: async (n, v) => {
              const style = P.STUDIO_SHOWCASES.find((x) => x === v.text("showcase.style"));
              if (!style) return n.showcase ? put(n, "showcase", undefined) : n;
              let next: StudioShowcase = n.showcase?.style === style ? n.showcase : { ...n.showcase, style };
              for (const x of showcaseFields) next = await x.apply!(next, v.under("showcase"));
              return next === n.showcase ? n : { ...n, showcase: next };
            },
          } satisfies Control<Node>,
          f.choose("add_button", t("phoneStudio.addButton"), [{ value: "", label: t("phoneStudio.addButton_shop") }, ...P.STUDIO_ADD_BUTTONS.map((value) => ({ value, label: t(`phoneStudio.addButton_${value}`) }))]),
          f.flag("recent", t("studio.recentOnly"), { hint: t("studio.recentHint") }),
        ]
      : []),
    {
      fields: () => [field.select("card", t("studio.card"), [{ value: "app", label: t("studio.appCard") }, { value: "own", label: t("studio.ownCard") }], { hint: t("phoneStudio.cardHint") })],
      values: (n) => ({ card: n.card ? "own" : "app" }),
      apply: (n, v) => (v.text("card") === (n.card ? "own" : "app") ? n : v.text("card") === "own" ? { ...n, card: ownCard() } : put(n, "card", undefined)),
    },
  ];

  function ownCard(): Node {
    const id = () => `n${crypto.randomUUID().slice(0, 7)}`;
    return {
      id: id(),
      type: "column",
      gap: 6,
      padding: { top: 8, end: 8, bottom: 8, start: 8 },
      radius: 14,
      background: "#FFFFFF",
      dark_background: "#22203A",
      shadow: "light",
      children: [
        { id: id(), type: "image", bind: "image", height: 74, radius: 10 },
        { id: id(), type: "text", bind: "title", font: { size: 12, weight: 700 } },
        { id: id(), type: "text", bind: "price", font: { size: 11 }, opacity: 0.7 },
      ],
    };
  }
}

// Its size and place

const RATIOS = [
  { key: "1:1", value: 1 },
  { key: "4:3", value: 4 / 3 },
  { key: "3:4", value: 3 / 4 },
  { key: "16:9", value: 16 / 9 },
  { key: "9:16", value: 9 / 16 },
] as const;

const SIDES = { top: "studio.sideTop", bottom: "studio.sideBottom", start: "studio.sideStart", end: "studio.sideEnd" } as const;

/** Its width and height: automatic until the owner changes them by hand, as the editor asks. */
export const byHand = (s: Spot) => sizedByHand(s.node);
export function sizeOf(k: Kit, s: Spot): Pick<Node, "width" | "height"> {
  return byHand(s) ? { width: s.shown.width, height: s.shown.height } : automaticSize(k.tablet ? (mapTree(s.page.body, forTablet) ?? s.page.body) : s.page.body, s.node.id);
}

export function sizeControls(k: Kit, s: Spot): Control<Node>[] {
  const { t } = k.c;
  const now = sizeOf(k, s);
  const one = (key: "width" | "height", label: string): Control<Node> => {
    const mode = typeof now[key] === "number" ? "fixed" : (now[key] ?? "auto");
    return {
      fields: () => [
        field.select(key, label, [{ value: "auto", label: t("studio.auto") }, { value: "fill", label: t("studio.fill") }, { value: "hug", label: t("studio.hug") }, { value: "fixed", label: t("studio.fixed") }]),
        field.decimal(`${key}.px`, label, { unit: "px", when: { field: key, is: ["fixed"] }, hint: t("phoneStudio.range", { min: 0, max: P.STUDIO_LIMITS.maxSize }) }),
      ],
      values: () => ({ [key]: mode, [`${key}.px`]: typeof now[key] === "number" ? String(now[key]) : "" }),
      apply: (n, v) => {
        const next = v.text(key);
        if (next !== "fixed") return put(n, key, next === "fill" || next === "hug" ? next : undefined);
        const px = Number(v.text(`${key}.px`).replace(",", ".") || NaN);
        if (!(px >= 0 && px <= P.STUDIO_LIMITS.maxSize)) throw wrong(v.name(`${key}.px`), t("phoneStudio.range", { min: 0, max: P.STUDIO_LIMITS.maxSize }));
        return put(n, key, px);
      },
    };
  };
  return [one("width", t("studio.width")), one("height", t("studio.height"))];
}

/** The change of a size, from the automatic one when this is the first by hand. */
export const firstByHand = (k: Kit, s: Spot): Partial<Node> => (byHand(s) ? {} : sizeByHand(automaticSize(s.page.body, s.node.id)));

export function placeControls(k: Kit, s: Spot): Control<Node>[] {
  const { node, parent } = s;
  const { t } = k.c;
  const f = on(k);
  const layout = holdsChildren(node);
  const sides = controlsOf<StudioSides>(k.c, k.place);
  const space = (key: "padding" | "margin", label: string): Control<Node> => inside<Node, typeof key>(key, (Object.keys(SIDES) as (keyof typeof SIDES)[]).map((side) => sides.number(side, `${label} · ${t(SIDES[side])}`, { min: 0, max: P.STUDIO_LIMITS.maxSide, fallback: 0, drop: true, unit: "px" })));
  const ratioOf = (n: Node) => (n.aspect_ratio ? (RATIOS.find((r) => Math.abs(r.value - n.aspect_ratio!) < 0.01)?.key ?? "own") : "free");
  const textual_ = textual(node);
  const alignKey = textual_ ? "text_align" : "self_align";
  const place = controlsOf<StudioPlace>(k.c, k.place);
  return [
    ...titled<Node>(t("studio.paddingInside"), [space("padding", t("studio.paddingInside"))]),
    ...titled<Node>(t("studio.marginOutside"), [space("margin", t("studio.marginOutside"))]),
    ...titled<Node>(t("studio.sizePlace"), [
      (layout || node.type === "items" || node.type === "bullets") && f.number("gap", t("studio.gap"), { min: 0, max: P.STUDIO_LIMITS.maxGap, fallback: 0, drop: true, unit: "px" }),
      (node.type === "grid" || node.type === "items") && f.number("columns", t("studio.columns"), { min: 1, max: 6, fallback: 2, whole: true }),
      f.number("min_height", t("studio.minHeight"), { min: 0, max: P.STUDIO_LIMITS.maxSize, unit: "px" }),
      (["image", "video", "stack", "map"].includes(node.type) || layout) && {
        fields: (n: Node) => [field.select("ratio", t("studio.ratio"), [{ value: "free", label: t("studio.ratioFree") }, ...RATIOS.map((r) => ({ value: r.key as string, label: r.key === "1:1" ? t("studio.ratioSquare") : r.key })), ...(ratioOf(n) === "own" ? [{ value: "own", label: String(n.aspect_ratio) }] : [])])],
        values: (n: Node) => ({ ratio: ratioOf(n) }),
        apply: (n: Node, v) => {
          if (v.text("ratio") === ratioOf(n)) return n;
          const ratio = RATIOS.find((r) => r.key === v.text("ratio"));
          const next = put(n, "aspect_ratio", ratio ? Math.round(ratio.value * 100) / 100 : undefined);
          return ratio && typeof n.height === "number" ? put(next, "height", undefined) : next;
        },
      },
      f.choose(alignKey, t("phoneStudio.align"), [...(textual_ ? [] : [{ value: "", label: t("studio.auto") }]), ...alignOptions(k), ...(textual_ ? [] : [{ value: "stretch", label: t("studio.stretch") }])], textual_ ? { start: "start" } : {}),
      !isRoot(s) && f.choose("pin", t("studio.pin"), [{ value: "none", label: t("phoneStudio.pin_none") }, { value: "top", label: t("phoneStudio.pin_top") }, { value: "bottom", label: t("phoneStudio.pin_bottom") }], { start: "none" }),
      node.type === "row" && f.flag("scroll", t("studio.scrollSideways")),
      layout && node.type !== "grid" && node.type !== "stack" && f.choose("align", t("studio.spread"), [{ value: "start", label: t("studio.spreadStart") }, { value: "center", label: t("studio.spreadCenter") }, { value: "end", label: t("studio.spreadEnd") }, { value: "between", label: t("studio.spreadBetween") }, { value: "around", label: t("studio.spreadAround") }], { start: "start" }),
      layout && node.type !== "grid" && node.type !== "stack" && f.choose("cross", t("studio.lineUp"), [{ value: "stretch", label: t("studio.stretch") }, { value: "start", label: t("studio.spreadStart") }, { value: "center", label: t("studio.spreadCenter") }, { value: "end", label: t("studio.spreadEnd") }], { start: "stretch" }),
    ]),
    ...(parent?.type === "stack" ? optional<Node, "place">("place", t("studio.place"), { x: 50, y: 50 }, [place.number("x", t("studio.placeX"), { min: 0, max: 100, unit: "%" }), place.number("y", t("studio.placeY"), { min: 0, max: 100, unit: "%", hint: t("studio.placeHint") })]) : []),
  ];
}

// Its colours

export function colourControls(k: Kit, s: Spot): Control<Node>[] {
  const { node } = s;
  const { t } = k.c;
  const f = on(k);
  const layout = holdsChildren(node);
  const gradient = controlsOf<NonNullable<Node["gradient"]>>(k.c, k.place);
  const overlay = controlsOf<StudioOverlay>(k.c, k.place);
  const scrim = controlsOf<StudioScrim>(k.c, k.place);
  const shade = ["photo_hero", "video_hero", "parallax_banner"].includes(node.type) || Boolean(node.scrim);
  const pictured = Boolean(node.image_background_url || node.overlay || (node.type === "image" && (node.image_url || node.bind === "image")));
  const scrims = optional<Node, "scrim">("scrim", t("studio.scrim"), SCRIM_DEFAULT, [
    { ...scrim.colour("color", t("studio.scrim"), { required: true }) },
    scrim.number("from", t("studio.scrimFrom"), { min: 0, max: 100, scale: 0.01, unit: "%" }),
    scrim.number("middle", t("phoneStudio.scrimMiddle"), { min: 0, max: 100, scale: 0.01, unit: "%" }),
    scrim.number("at", t("phoneStudio.scrimAt"), { min: 1, max: 99, unit: "%" }),
    scrim.number("to", t("studio.scrimTo"), { min: 0, max: 100, scale: 0.01, unit: "%" }),
    scrim.number("angle", t("studio.angle"), { min: 0, max: 360, fallback: 180, drop: true, unit: "°", hint: t("phoneStudio.scrimAngle") }),
  ]);
  return [
    ...titled<Node>(t("studio.colors"), [f.colour("background", t("studio.background")), f.colour("color", t("studio.textColor"))]),
    ...titled<Node>(t("studio.inDark"), [f.colour("dark_background", t("studio.background")), f.colour("dark_color", t("studio.textColor"))]),
    ...titled<Node>(t("studio.gradient"), optional<Node, "gradient">("gradient", t("studio.gradient"), { from: k.c.app.primaryColor, to: "#FFFFFF" }, [gradient.colour("from", "1", { required: true }), gradient.colour("to", "2", { required: true }), gradient.number("angle", t("studio.angle"), { min: 0, max: 360, fallback: 180, drop: true, unit: "°" })])),
    ...(layout || node.type === "button" ? titled<Node>(t("studio.backgroundPicture"), [f.photo("image_background_url", t("studio.backgroundPicture"))]) : []),
    ...(pictured ? titled<Node>(t("studio.overlay"), optional<Node, "overlay">("overlay", t("studio.overlay"), { color: "#000000", opacity: 0.4 }, [overlay.colour("color", t("studio.overlay"), { required: true }), overlay.number("opacity", t("studio.overlayStrength"), { min: 0, max: 100, scale: 0.01, unit: "%" })])) : []),
    ...(pictured || shade ? titled<Node>(t("studio.scrim"), scrims) : []),
  ];
}

// Its text

export const fontControls = (k: Kit): Control<StudioFont>[] => {
  const { t } = k.c;
  const f = controlsOf<StudioFont>(k.c, k.place);
  return [
    f.font("family", t("studio.font")),
    f.choose("weight", t("studio.weight"), [{ value: "", label: t("studio.auto") }, ...words(k, "w", P.STUDIO_FONT_WEIGHTS.map(String))]),
    f.number("size", t("studio.size"), { min: P.STUDIO_LIMITS.minFont, max: P.STUDIO_LIMITS.maxFont, unit: "px" }),
    f.number("line_height", t("studio.lineHeight"), { min: 0.8, max: 3, unit: "×" }),
    f.number("letter_spacing", t("studio.letterSpacing"), { min: -5, max: 20, fallback: 0, drop: true, unit: "px" }),
  ];
};

/** A weight is a number, chosen from a list of them. */
export const fontFixed = (font: StudioFont): StudioFont => (font.weight === undefined ? font : { ...font, weight: Number(font.weight) as StudioFont["weight"] });

export function textControls(k: Kit, s: Spot): Control<Node>[] {
  const { node } = s;
  const { t } = k.c;
  if (!textual(node) && !holdsChildren(node) && node.type !== "stats" && node.type !== "greeting" && !(P.STUDIO_PRODUCT_TYPES as readonly string[]).includes(node.type) && node.type !== "gift_sentence" && !node.font) return [];
  const font = controlsOf<StudioFont>(k.c, k.place);
  const styles = textStylesOf(k.layout);
  const fonts = inside<Node, "font">("font", [...fontControls(k), font.flag("italic", t("studio.italic")), font.flag("underline", t("studio.underline")), font.flag("strike", t("studio.strike")), font.flag("uppercase", t("studio.uppercase"))]);
  return [
    {
      fields: (n) => [field.select("text_style", t("studio.textStyle"), [{ value: "", label: t("studio.textStyleNone") }, ...words(k, "ts_", P.STUDIO_TEXT_STYLES)], { hint: t("phoneStudio.textStyleHint") }), ...fonts.fields(n)],
      values: (n) => ({ text_style: n.text_style ?? "", ...fonts.values!(n) }),
      apply: async (n, v) => {
        const style = v.text("text_style") as StudioTextStyle | "";
        // A style chosen now is the whole font; a font changed by hand leaves its style.
        if (style && style !== n.text_style) return { ...n, ...followStyle(style, styles) };
        const next = await fonts.apply!(n, v);
        if (next === n) return style === (n.text_style ?? "") ? n : put(n, "text_style", undefined);
        return put(next.font ? { ...next, font: fontFixed(next.font) } : next, "text_style", undefined);
      },
    },
    ...(node.type === "text" ? [on(k).number("max_lines", t("studio.maxLines"), { min: 1, max: 50, whole: true })] : []),
  ];
}

// Its shape

export function shapeControls(k: Kit, s: Spot): Control<Node>[] {
  const { node } = s;
  const { t } = k.c;
  const f = on(k);
  const corner = controlsOf<StudioCorners>(k.c, k.place);
  const each = ["top_start", "top_end", "bottom_start", "bottom_end"] as const;
  const radius = Math.min(node.radius ?? 0, P.STUDIO_PILL_RADIUS);
  return [
    ...titled<Node>(t("studio.shape"), [
      f.number("radius", t("studio.corners"), { min: 0, max: P.STUDIO_LIMITS.maxRadius, fallback: 0, drop: true, unit: "px", hint: t("phoneStudio.pillHint", { radius: P.STUDIO_PILL_RADIUS }) }),
      ...optional<Node, "corners">("corners", t("studio.eachCorner"), { top_start: radius, top_end: radius, bottom_end: radius, bottom_start: radius }, each.map((key) => corner.number(key, t(`studio.corner_${key}`), { min: 0, max: P.STUDIO_LIMITS.maxRadius, fallback: 0, unit: "px" }))),
      f.number("rotation", t("studio.rotation"), { min: -180, max: 180, fallback: 0, drop: true, unit: "°" }),
      f.choose("shadow", t("studio.shadow"), [{ value: "none", label: t("studio.shadowNone") }, { value: "light", label: t("studio.shadowLight") }, { value: "medium", label: t("studio.shadowMedium") }, { value: "strong", label: t("studio.shadowStrong") }, { value: "soft", label: t("studio.shadowSoft") }], { start: "none" }),
      f.number("opacity", t("studio.opacity"), { min: 0, max: 100, scale: 0.01, fallback: 1, drop: true, unit: "%" }),
    ]),
    ...titled<Node>(t("studio.border"), [
      {
        fields: (n) => [...f.number("border_width", t("phoneStudio.borderWidth"), { min: 0, max: P.STUDIO_LIMITS.maxBorder, fallback: 0, drop: true, unit: "px" }).fields(n), ...f.colour("border_color", t("phoneStudio.borderColour")).fields(n), ...f.colour("dark_border_color", `${t("phoneStudio.borderColour")} · ${t("studio.inDark")}`).fields(n)],
        values: (n) => ({ border_width: String(n.border_width ?? 0), border_color: n.border_color ?? "", dark_border_color: n.dark_border_color ?? "" }),
        // A border has a colour; without a width there is none.
        apply: async (n, v) => {
          let next = await f.number("border_width", "", { min: 0, max: P.STUDIO_LIMITS.maxBorder, fallback: 0, drop: true }).apply!(n, v);
          next = await f.colour("border_color", "").apply!(next, v);
          next = await f.colour("dark_border_color", "").apply!(next, v);
          if (next === n) return n;
          return next.border_width ? { ...next, border_color: next.border_color ?? "#DDD8CC" } : put(next, "border_color", undefined);
        },
      },
    ]),
    ...(holdsChildren(node) ? titled<Node>(t("studio.pm_cardStyle"), surfaceControls(k)) : []),
  ];
}

/** 129.18 Frosted glass, a border in two colours, a glow, soft shadows, a ticket's edge and a texture. */
function surfaceControls(k: Kit): Control<Node>[] {
  const { t } = k.c;
  const f = controlsOf<StudioSurface>(k.c, k.place);
  const border = controlsOf<NonNullable<StudioSurface["border"]>>(k.c, k.place);
  const ticket = controlsOf<NonNullable<StudioSurface["ticket"]>>(k.c, k.place);
  return [
    inside<Node, "surface">("surface", [
      {
        fields: () => [field.switch("glassy", t("studio.pm_glass"), { hint: t("studio.pm_cardStyleHint") })],
        values: (x) => ({ glassy: x.glass !== undefined ? "on" : "" }),
        apply: (x, v) => (v.on("glassy") === (x.glass !== undefined) ? x : v.on("glassy") ? { ...x, glass: 18 } : put(put(x, "glass", undefined), "tint", undefined)),
      },
      ...when<StudioSurface>("glassy", ["on"], [
        { ...f.number("glass", t("studio.pm_blur"), { min: 4, max: 40, fallback: 18, unit: "px" }), apply: (x, v) => (v.on("glassy") ? f.number("glass", "", { min: 4, max: 40, fallback: 18 }).apply!(x, v) : x) },
        { ...f.number("tint", t("studio.pm_tint"), { min: 5, max: 90, scale: 0.01, fallback: 0.18, drop: true, unit: "%" }), apply: (x, v) => (v.on("glassy") ? f.number("tint", "", { min: 5, max: 90, scale: 0.01, fallback: 0.18, drop: true }).apply!(x, v) : x) },
      ]),
      ...optional<StudioSurface, "border">("border", t("studio.pm_gradientBorder"), { from: "#FFFFFF", to: "#E8B04B" }, [border.colour("from", t("studio.pm_gradientFrom"), { required: true }), border.colour("to", t("studio.pm_gradientTo"), { required: true }), border.number("width", t("studio.border"), { min: 1, max: 6, fallback: 1.5, drop: true, unit: "px" })]),
      f.colour("glow", t("studio.pm_glow")),
      {
        fields: () => [field.select("soft", t("studio.pm_soft"), ["0", "1", "2", "3"].map((value) => ({ value, label: value === "0" ? t("studio.none") : `${t("studio.pm_level")} ${value}` })))],
        values: (x) => ({ soft: String(x.soft ?? 0) }),
        apply: (x, v) => (v.text("soft") === String(x.soft ?? 0) ? x : put(x, "soft", ([1, 2, 3] as const).find((n) => String(n) === v.text("soft")))),
      },
      ...optional<StudioSurface, "ticket">("ticket", t("studio.pm_ticket"), { at: 60 }, [ticket.number("at", t("studio.pm_ticketAt"), { min: 5, max: 95, unit: "%" }), ticket.number("notch", t("studio.pm_notch"), { min: 4, max: 24, fallback: 10, drop: true, unit: "px" }), ticket.flag("axis", t("studio.pm_ticketDown"), { on: "vertical" })]),
      {
        fields: () => [field.select("pattern", t("studio.pm_pattern"), words(k, "pm_pattern_", ["none", ...P.STUDIO_PATTERNS]))],
        values: (x) => ({ pattern: x.pattern ?? "none" }),
        apply: (x, v) => {
          if (v.text("pattern") === (x.pattern ?? "none")) return x;
          const pattern = P.STUDIO_PATTERNS.find((p) => p === v.text("pattern"));
          const next = put(x, "pattern", pattern);
          return pattern ? next : put(next, "pattern_strength", undefined);
        },
      },
      ...when<StudioSurface>("pattern", P.STUDIO_PATTERNS, [f.number("pattern_strength", t("studio.pm_patternStrength"), { min: 2, max: 40, scale: 0.01, fallback: 0.08, drop: true, unit: "%" })]),
    ]),
  ];
}

// What a tap opens, its motion, and where it shows

export const tappable = (s: Spot) => !["items", "categories", "form", "search"].includes(s.node.type) && s.node.bind === undefined;

export function tapControls(k: Kit, s: Spot): Control<Node>[] {
  if (!tappable(s)) return [];
  const main = mainScreenButtons(s.page.body).has(s.node.id) ? mainScreenLabel(k) : undefined;
  return [tapControl<"action", Node>(k, "action", k.c.t("studio.whenTapped"), { nothing: main })];
}

export function motionControls(k: Kit): Control<Node>[] {
  const { t } = k.c;
  const f = controlsOf<StudioMotion>(k.c, k.place);
  const enter = { none: "enterNone", fade: "enterFade", slide_up: "enterSlideUp", slide_down: "enterSlideDown", slide_start: "enterSlideStart", slide_end: "enterSlideEnd", zoom: "enterZoom" } as const;
  const inner = inside<Node, "motion">("motion", [
    f.choose("enter", t("studio.enter"), P.STUDIO_ENTERS.map((value) => ({ value, label: k.c.tk(`studio.${enter[value]}`) })), { start: "none", hint: t("studio.pmEnterHint") }),
    ...when<StudioMotion>("enter", P.STUDIO_ENTERS.filter((x) => x !== "none"), [f.number("duration_ms", t("studio.duration"), { min: 0.1, max: 3, scale: 1000, fallback: 400, unit: t("studio.unitSeconds") }), f.number("delay_ms", t("studio.delay"), { min: 0, max: 5, scale: 1000, fallback: 0, unit: t("studio.unitSeconds") })]),
    f.choose("press", t("studio.press"), P.STUDIO_PRESSES.map((value) => ({ value, label: t(({ none: "studio.pressNone", shrink: "studio.pressShrink", bounce: "studio.pressBounce" } as const)[value]) })), { start: "none" }),
    f.choose("loop", t("studio.loop"), P.STUDIO_LOOPS.map((value) => ({ value, label: t(({ none: "studio.loopNone", pulse: "studio.loopPulse", float: "studio.loopFloat", shake: "studio.loopShake" } as const)[value]) })), { start: "none", hint: t("studio.reduceMotion") }),
  ]);
  return [
    {
      ...inner,
      // No motion at all: nothing of it is kept.
      apply: async (n, v) => {
        const next = await inner.apply!(n, v);
        const m = next.motion;
        return next === n || m?.enter || m?.press || m?.loop ? next : put(next, "motion", undefined);
      },
    },
  ];
}

export function showControls(k: Kit, s: Spot): Control<Node>[] {
  const { t } = k.c;
  const f = on(k);
  const platform = (p: P.StudioNode["platforms"] extends (infer X)[] | undefined ? X : never, n: Node) => !n.platforms || n.platforms.includes(p);
  return [
    f.plain("name", t("studio.name"), { max: P.STUDIO_LIMITS.nameChars }),
    f.choose("visibility", t("studio.whoSees"), [{ value: "everyone", label: t("studio.everyone") }, { value: "signed_in", label: t("studio.signedIn") }, { value: "signed_out", label: t("studio.signedOut") }], { start: "everyone" }),
    {
      fields: () => [field.checks("platforms", t("studio.showsOn"), [{ value: "android", label: t("studio.android") }, { value: "ios", label: t("studio.ios") }])],
      values: (n) => ({ android: platform("android", n) ? "on" : "", ios: platform("ios", n) ? "on" : "" }),
      apply: (n, v) => {
        const now = P.STUDIO_PLATFORMS.filter((p) => v.on(p));
        if (!now.length) throw wrong(v.name("platforms"), t("phoneStudio.onePlatform"));
        return P.STUDIO_PLATFORMS.every((p) => now.includes(p) === platform(p, n)) ? n : put(n, "platforms", now.length === 2 ? undefined : [...now]);
      },
    },
    ...(isRoot(s) ? [] : [f.flag("hidden", t("studio.hideInApp")), f.flag("locked", t("studio.lockLayer"), { hint: t("phoneStudio.lockHint") })]),
  ];
}

/** Notes the inspector says over an element: whose content it shows in the app. */
export const fromStoriesPage = (k: Kit, s: Spot) => storiesSlider(s.node, s.parent) && k.pickable.storiesSaved === true;

/** A kind's name for where an element sits. */
export const holderName = (k: Kit, s: Spot) => (s.parent ? kindName(k.c, s.parent.type, s.parent.source) : k.c.t("studio.pageRoot"));
