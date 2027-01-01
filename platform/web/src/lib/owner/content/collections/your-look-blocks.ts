import type { DashKey } from "@/i18n/dashboard";
import { localeInfo } from "../../../i18n/locales";
import { BLOCK_DEFINITIONS, blockTextLimit, ENTRY_TEXT_LIMITS, type BlockText } from "../../../pages/blocks";
import { BLOCK_LABELS, NOTICE_TONE_LABELS, SOCIAL_LABELS, WEEKDAY_LABELS } from "../../../pages/labels";
import { emptyField } from "../../../pages/model";
import { SOURCE_NAMES, SOURCE_SORTS, sortFor } from "../../../pages/sources";
import {
  BLOCK_ALIGNS,
  BLOCK_BACKGROUNDS,
  BLOCK_CORNERS,
  BLOCK_SPACINGS,
  BLOCK_TEXT_SIZES,
  BUTTON_STYLES,
  CATEGORY_STYLES,
  DIVIDER_STYLES,
  FORM_FIELD_KINDS,
  FORM_SEND_TO,
  IMAGE_FITS,
  ITEMS_LAYOUTS,
  LAYOUT_LIMITS,
  NOTICE_TONES,
  QUICK_LINK_STYLES,
  SHOW_PLATFORMS,
  SLIDER_RATIOS,
  SLIDER_SECONDS,
  SOCIAL_NETWORKS,
  SPACER_SIZES,
  STUDIO_INDICATORS,
  VISIBILITIES,
  WEEKDAYS,
  type BlockLook,
  type BlockShow,
  type BlockType,
  type FormField,
  type ItemSource,
  type ItemsQuery,
  type LayoutBlock,
} from "../../../pages/types";
import { field } from "../build";
import type { Content, Field, Option } from "../types";
import { entries, icon, inSection, joinedParts, moment, number, ownIcon, picture, place, select, tap, toggle, words, type Env, type Item, type Part } from "./your-look-parts";

/**
 * 326 The form of every block of a regular app's pages, setting by setting
 * as the dashboard's editor has them (app/dashboard/pages/block-settings.tsx).
 * Names and limits come from the blocks' definitions (lib/pages/blocks.ts)
 * and choices from the layout's own lists (lib/pages/types.ts), so a choice
 * added there is here too; tests/unit/owner-content-your-look-blocks.test.ts
 * checks that every field a block can have is in its form.
 */

const keyed = <T extends string>(c: Content, values: readonly T[], keys: Record<T, DashKey>): Option[] => values.map((value) => ({ value, label: c.t(keys[value]) }));

const SORTS = { newest: "pages.newest", popular: "pages.popular", price_asc: "pages.priceAsc", price_desc: "pages.priceDesc" } as const;
const SIZES = { small: "pages.small", medium: "pages.medium", large: "pages.large" } as const;
const LAYOUTS = { carousel: "pages.carousel", grid: "pages.grid", list: "pages.list" } as const;
const SEEN = { everyone: "pages.everyone", signed_in: "pages.onlySignedIn", signed_out: "pages.onlySignedOut" } as const;
const LOOKS: { name: keyof BlockLook; label: DashKey; values: readonly string[]; usual: string; keys: Record<string, DashKey>; only?: readonly BlockType[] }[] = [
  { name: "background", label: "pages.background", values: BLOCK_BACKGROUNDS, usual: "none", keys: { none: "pages.bgNone", tint: "pages.bgTint", primary: "pages.bgPrimary", secondary: "pages.bgSecondary", surface: "pages.bgSurface" } },
  { name: "spacing", label: "pages.spacing", values: BLOCK_SPACINGS, usual: "medium", keys: { none: "pages.spaceNone", ...SIZES } },
  { name: "align", label: "pages.textPosition", values: BLOCK_ALIGNS, usual: "start", keys: { start: "pages.alignStart", center: "pages.alignCenter", end: "pages.alignEnd" } },
  { name: "text_size", label: "pages.textSize", values: BLOCK_TEXT_SIZES, usual: "medium", keys: SIZES },
  { name: "corners", label: "pages.corners", values: BLOCK_CORNERS, usual: "app", keys: { app: "pages.cornersApp", sharp: "pages.cornersSharp", round: "pages.cornersRound" } },
  // 99.3 Blocks with pictures, whose fit can change.
  { name: "image_fit", label: "pages.pictureFit", values: IMAGE_FITS, usual: "cover", keys: { cover: "pages.fitCover", contain: "pages.fitContain" }, only: ["banner", "image", "slider"] },
];

const NO_QUERY: ItemsQuery = { category_id: null, featured: false, sort: "newest", limit: 10, ids: [] };

/** What a list shows, and which of its entries: each source has its own categories, orders and entries. */
function listed(env: Env): Part {
  const { c, d, pickable } = env;
  const only = (source: ItemSource) => ({ when: { field: "source", is: [source] } });
  const has = { entries: (s: ItemSource) => Boolean(pickable.items[s]?.length), categories: (s: ItemSource) => pickable.categories[s] ?? [] };
  const fields: Field[] = [];
  for (const s of d.sources) {
    fields.push(
      has.categories(s).length
        ? field.select(`category_${s}`, c.t("pages.category"), [{ value: "", label: c.t("pages.anyCategory") }, ...has.categories(s).map((x) => ({ value: x.id, label: x.name }))], only(s))
        : field.text(`category_${s}`, c.t("pages.categoryId"), { hint: c.t("pages.anyCategoryHint"), max: 64, ...only(s) }),
    );
    // 31 Only the orders this kind of entry has: no prices for articles; events are always soonest first.
    if (SOURCE_SORTS[s].length > 1) fields.push(field.select(`sort_${s}`, c.t("pages.order"), keyed(c, SOURCE_SORTS[s], SORTS), only(s)));
  }
  fields.push(field.whole("limit", c.t("pages.howMany"), { required: true, hint: c.t("pages.howManyHint", { max: LAYOUT_LIMITS.maxItems }) }));
  if (d.sources.includes("products")) {
    fields.push(
      field.switch("featured", c.t("pages.featured"), only("products")),
      field.switch("on_sale", c.t("phoneLook.onSale"), only("products")),
      field.decimal("max_price", c.t("phoneLook.maxPrice"), { hint: c.t("phoneLook.maxPriceHint"), ...only("products") }),
    );
  }
  for (const s of d.sources) {
    fields.push(
      has.entries(s)
        ? field.many(`ids_${s}`, c.t("pages.handPicked"), [], { from: { collection: "design-entries", filter: s }, max: LAYOUT_LIMITS.maxHandPicked, hint: c.t("pages.handPickedText"), ...only(s) })
        : field.text(`ids_${s}`, c.t("pages.handPickedIds"), { hint: c.t("pages.idsHint"), ...only(s) }),
    );
  }
  const query = (x: Item) => (x.query as ItemsQuery | undefined) ?? NO_QUERY;
  const sourceOf = (x: Item) => (x.source as ItemSource | undefined) ?? d.sources[0] ?? "courses";
  return {
    fields: [field.select("source", c.t("pages.shows"), d.sources.map((s) => ({ value: s, label: c.k(SOURCE_NAMES[s]) }))), ...fields],
    values: (x) => {
      const q = query(x);
      const s = sourceOf(x);
      return {
        source: s,
        [`category_${s}`]: q.category_id ?? "",
        ...Object.fromEntries(d.sources.map((one) => [`sort_${one}`, one === s ? sortFor(s, q.sort) : "newest"])),
        limit: String(q.limit),
        featured: q.featured ? "on" : "",
        on_sale: q.on_sale ? "on" : "",
        max_price: q.max_price ? String(q.max_price) : "",
        [`ids_${s}`]: has.entries(s) ? JSON.stringify(q.ids.map((id) => `${s}:${id}`)) : q.ids.join(", "),
      };
    },
    read: ({ values, many }, x) => {
      const s = (values.source || sourceOf(x)) as ItemSource;
      // One the plan no longer lists: as it was.
      if (!d.sources.includes(s)) return { source: s, query: query(x) };
      const ids = has.entries(s) ? (many[`ids_${s}`] ?? []).map((id) => id.slice(s.length + 1)) : (values[`ids_${s}`] ?? "").split(",").map((id) => id.trim()).filter(Boolean);
      const most = values.max_price?.trim();
      return {
        source: s,
        query: {
          category_id: values[`category_${s}`]?.trim() || null,
          featured: s === "products" && values.featured === "on",
          sort: sortFor(s, (values[`sort_${s}`] || "newest") as ItemsQuery["sort"]),
          limit: values.limit?.trim() ? Number(values.limit) : 10,
          ids: ids.slice(0, LAYOUT_LIMITS.maxHandPicked),
          ...(s === "products" && values.on_sale === "on" ? { on_sale: true } : {}),
          ...(s === "products" && most ? { max_price: Number(most.replace(",", ".")) } : {}),
        },
      };
    },
  };
}

/** Each kind's own settings, under its title; what every block has comes after (`common`). */
function own(env: Env, type: BlockType): (Part | false)[] {
  const { c, d } = env;
  const t = c.t;
  const optional = t("pages.optionalHint");
  const say = (name: BlockText, label: DashKey, more: { hint?: string; required?: boolean; long?: boolean } = {}) => words(name, t(label), { max: blockTextLimit(type, name), ...more });
  const list = (name: string, part: Part, made?: Parameters<typeof entries>[5]) => {
    const limits = (BLOCK_DEFINITIONS[type].lists as Record<string, { min: number; max: number }>)[name]!;
    return inSection(c.k(BLOCK_LABELS[type]), entries(name, c.k(BLOCK_LABELS[type]), t("phoneLook.entriesHint", { min: limits.min, max: limits.max }), limits.max, part, made));
  };
  const columns = (def: "2" | "3") => select("columns", t("pages.columns"), [{ value: "2", label: "2" }, { value: "3", label: "3" }], def, { out: Number });
  switch (type) {
    case "banner":
      return [picture(env, "image_url", t("pages.imageAddress"), { required: true }), say("heading", "pages.heading"), say("subheading", "pages.textUnder"), tap(env, "action", t("pages.onTap"))];
    case "slider":
      return [
        toggle("auto_advance", t("pages.autoAdvance"), true),
        {
          fields: [field.select("interval_ms", t("pages.slideSeconds"), Array.from({ length: SLIDER_SECONDS.max - SLIDER_SECONDS.min + 1 }, (_, n) => SLIDER_SECONDS.min + n).map((s) => ({ value: String(s), label: t("pages.seconds", { count: s }) })), { when: { field: "auto_advance", is: ["on"] } })],
          values: (x) => ({ interval_ms: String(Math.round(Number(x.interval_ms ?? SLIDER_SECONDS.default * 1000) / 1000)) }),
          read: ({ values }) => ({ interval_ms: Number(values.interval_ms || SLIDER_SECONDS.default) === SLIDER_SECONDS.default ? undefined : Number(values.interval_ms) * 1000 }),
        },
        select("aspect_ratio", t("pages.slideShape"), [{ value: "", label: t("pages.shapeDesign") }, ...SLIDER_RATIOS.map((ratio) => ({ value: String(ratio), label: t(ratio === 1.78 ? "pages.shapeWide" : ratio === 1.33 ? "pages.shapeStandard" : "pages.shapeSquare") }))], "", { out: (v) => (v ? Number(v) : null) }),
        select("indicator", t("pages.sliderIndicator"), keyed(c, STUDIO_INDICATORS, { dots: "pages.indicatorDots", progress: "pages.indicatorLines", count: "pages.indicatorCount" }), "dots", { out: (v) => (v === "dots" ? undefined : v) }),
        list("slides", joinedParts([
          picture(env, "image_url", t("pages.imageAddress"), { hint: t("pages.slideImageHint") }),
          words("heading", t("pages.heading"), { max: ENTRY_TEXT_LIMITS.slides.heading }),
          words("subheading", t("pages.textUnder"), { max: ENTRY_TEXT_LIMITS.slides.subheading }),
          tap(env, "action", t("pages.onTap")),
        ])),
      ];
    case "text":
      return [say("html", "pages.text", { long: true, required: true, hint: t("pages.htmlHint").replace("<code></code>", "<p>, <h2>, <h3>, <b>, <i>, <a href>, <ul>").replace("<code2></code2>", "<li>") })];
    case "image":
      return [picture(env, "image_url", t("pages.imageAddress"), { required: true }), number("aspect_ratio", t("pages.shape"), { hint: t("pages.shapeHint") }), tap(env, "action", t("pages.onTap"))];
    case "video":
      return [
        {
          fields: [field.url("url", t("pages.videoAddress"), { hint: t("pages.videoHint") }), field.find("url_media", t("media.chooseFrom"), { collection: "design-videos" })],
          values: (x) => ({ url: String(x.url ?? ""), url_media: "" }),
          read: ({ values }) => ({ url: (values.url_media || values.url || "").trim() }),
        },
        picture(env, "poster_url", t("pages.coverAddress"), { hint: optional }),
      ];
    case "button":
      return [
        say("label", "pages.buttonText", { required: true }),
        select("style", t("pages.style"), keyed(c, BUTTON_STYLES, { filled: "pages.filled", outlined: "pages.outlined", text: "pages.textOnly" }), "filled"),
        icon(env, true),
        tap(env, "action", t("pages.onTap"), false),
      ];
    case "items":
      return [listed(env), select("layout", t("pages.look"), keyed(c, ITEMS_LAYOUTS, LAYOUTS), "carousel"), tap(env, "see_all", t("pages.seeAllOpens"))];
    case "categories":
      return [
        select("source", t("pages.categoriesOf"), d.categorySources.map((s) => ({ value: s, label: c.k(SOURCE_NAMES[s]) })), d.categorySources[0] ?? "courses"),
        select("style", t("pages.style"), keyed(c, CATEGORY_STYLES, { chips: "pages.chips", tiles: "pages.tiles" }), "chips"),
      ];
    case "search":
      return [select("source", t("pages.searches"), d.sources.map((s) => ({ value: s, label: c.k(SOURCE_NAMES[s]) })), d.sources[0] ?? "courses"), say("placeholder", "pages.searchText", { required: true })];
    case "continue_learning":
      return [{ fields: [field.info("about", t("pages.continueText"))], values: () => ({}), read: () => ({}) }];
    case "embed":
      return [
        { fields: [field.url("url", t("pages.pageAddressField"), { required: true })], values: (x) => ({ url: String(x.url ?? "") }), read: ({ values }) => ({ url: (values.url ?? "").trim() }) },
        number("height", t("pages.height"), { whole: true, hint: t("pages.heightHint") }),
      ];
    case "spacer":
      return [select("size", t("pages.size"), keyed(c, SPACER_SIZES, SIZES), "medium")];
    case "quick_links":
      return [
        select("style", t("pages.look"), keyed(c, QUICK_LINK_STYLES, { grid: "pages.tilesRows", row: "pages.oneRow" }), "grid"),
        list("links", joinedParts([words("label", t("pages.label"), { max: ENTRY_TEXT_LIMITS.links.label, required: true }), icon(env), ownIcon(env), tap(env, "action", t("pages.opens"), false)])),
      ];
    case "testimonials":
      return [
        list("quotes", joinedParts([
          words("text", t("pages.whatSaid"), { max: ENTRY_TEXT_LIMITS.quotes.text, long: true, required: true }),
          words("name", t("pages.name"), { max: ENTRY_TEXT_LIMITS.quotes.name, required: true }),
          words("role", t("pages.role"), { max: ENTRY_TEXT_LIMITS.quotes.role, hint: t("pages.roleStudent") }),
          picture(env, "photo_url", t("pages.photoAddress"), { hint: optional }),
          select("rating", t("pages.stars0"), [{ value: "", label: t("pages.noStars") }, ...[5, 4, 3, 2, 1].map((n) => ({ value: String(n), label: t("pages.stars", { count: n }) }))], "", { out: (v) => (v ? Number(v) : null) }),
        ])),
      ];
    case "faq":
      return [list("questions", joinedParts([words("question", t("pages.questionField"), { max: ENTRY_TEXT_LIMITS.questions.question, required: true }), words("answer", t("pages.answer"), { max: ENTRY_TEXT_LIMITS.questions.answer, long: true, required: true })]))];
    case "countdown":
      return [
        say("heading", "pages.heading", { required: true, hint: t("pages.countdownHeadingHint") }),
        say("subheading", "pages.textUnder", { hint: optional }),
        moment(env, "ends_at", t("pages.endsAt"), { hint: t("phoneLook.zoneHint", { zone: d.zone }) }),
        say("ended_text", "pages.textAfter", { hint: t("pages.textAfterHint") }),
        say("label", "pages.buttonText", { hint: t("pages.buttonTextHint") }),
        tap(env, "action", t("pages.buttonOpens")),
      ];
    case "contact": {
      const way = (name: "phone" | "whatsapp" | "email" | "website", label: DashKey, kind: "phone" | "email" | "url"): Part => ({
        fields: [field[kind](name, t(label))],
        values: (x) => ({ [name]: String(x[name] ?? "") }),
        read: ({ values }) => ({ [name]: values[name]?.trim() || null }),
      });
      return [
        { fields: [field.info("about", t("pages.contactText"))], values: () => ({}), read: () => ({}) },
        way("phone", "pages.phone", "phone"),
        way("whatsapp", "pages.whatsapp", "phone"),
        way("email", "pages.email", "email"),
        way("website", "pages.website", "url"),
        say("address", "pages.address", { hint: t("pages.addressHint") }),
        place("map", t("phoneLook.onMap"), t("pages.latitudeHint")),
      ];
    }
    case "hours":
      return [
        list("hours", joinedParts([
          select("day", t("pages.day"), WEEKDAYS.map((value) => ({ value, label: c.k(WEEKDAY_LABELS[value]) })), "mon"),
          ...(["opens", "closes"] as const).map((name): Part => ({
            fields: [field.time(name, t(name === "opens" ? "pages.opensAt" : "pages.closes"), { required: true })],
            values: (x) => ({ [name]: String(x[name] ?? "") }),
            read: ({ values }) => ({ [name]: values[name] || (name === "opens" ? "09:00" : "17:00") }),
          })),
        ])),
        {
          fields: [field.text("closed_dates", t("pages.closedOn"), { hint: [t("pages.closedOnHint"), t("pages.hoursText")].join("\n") })],
          values: (x) => ({ closed_dates: ((x.closed_dates as string[] | undefined) ?? []).join(", ") }),
          read: ({ values }) => ({ closed_dates: (values.closed_dates ?? "").split(/[,،\n]/).map((day) => day.trim()).filter(Boolean) }),
        },
        say("note", "pages.note", { hint: t("pages.noteHint") }),
      ];
    case "social":
      return [
        list("profiles", joinedParts([
          select("network", t("pages.network"), SOCIAL_NETWORKS.map((value) => ({ value, label: c.k(SOCIAL_LABELS[value]) })), "instagram"),
          { fields: [field.url("url", t("pages.profileAddress"), { required: true })], values: (x) => ({ url: String(x.url ?? "") }), read: ({ values }) => ({ url: (values.url ?? "").trim() }) },
        ])),
      ];
    case "team":
      return [
        select("layout", t("pages.look"), keyed(c, ITEMS_LAYOUTS, LAYOUTS), "carousel"),
        list("people", joinedParts([
          words("name", t("pages.name"), { max: ENTRY_TEXT_LIMITS.people.name, required: true }),
          words("role", t("pages.role"), { max: ENTRY_TEXT_LIMITS.people.role, hint: t("pages.roleCoach") }),
          words("bio", t("pages.fewWords"), { max: ENTRY_TEXT_LIMITS.people.bio, long: true, hint: optional }),
          picture(env, "photo_url", t("pages.photoAddress"), { hint: t("pages.photoHint") }),
          tap(env, "action", t("pages.onTap")),
        ])),
      ];
    case "stats":
      return [list("stats", joinedParts([words("value", t("pages.numberField"), { max: ENTRY_TEXT_LIMITS.stats.value, required: true, hint: t("pages.numberHint") }), words("label", t("pages.label"), { max: ENTRY_TEXT_LIMITS.stats.label, required: true })]))];
    case "cards":
      return [
        columns("2"),
        list("cards", joinedParts([
          words("title", t("pages.entryTitle"), { max: ENTRY_TEXT_LIMITS.cards.title, required: true }),
          words("text", t("pages.text"), { max: ENTRY_TEXT_LIMITS.cards.text, long: true, hint: optional }),
          picture(env, "image_url", t("pages.imageAddress")),
          tap(env, "action", t("pages.onTap")),
        ])),
      ];
    case "gallery":
      return [columns("3"), list("images", joinedParts([picture(env, "image_url", t("pages.imageAddress"), { required: true }), words("caption", t("pages.caption"), { max: ENTRY_TEXT_LIMITS.images.caption, hint: optional })]))];
    case "map":
      return [say("name", "pages.placeName", { hint: optional }), say("address", "pages.address", { hint: optional }), place("map", t("phoneLook.onMap")), say("label", "pages.buttonText", { hint: t("pages.directionsHint") })];
    case "divider":
      return [select("style", t("pages.style"), keyed(c, DIVIDER_STYLES, { line: "pages.lineSolid", dashed: "pages.lineDashed", dots: "pages.lineDots" }), "line")];
    case "form":
      return [
        select("send_to", t("pages.sendTo"), keyed(c, FORM_SEND_TO, { email: "pages.sendEmail", chat: "pages.sendChat" }), "email"),
        list(
          "fields",
          joinedParts([
            words("label", t("pages.questionText"), { max: ENTRY_TEXT_LIMITS.fields.label, required: true }),
            {
              fields: [
                field.select("kind", t("pages.answerKind"), keyed(c, FORM_FIELD_KINDS, { text: "pages.kindText", long_text: "pages.kindLong", email: "pages.kindEmail", phone: "pages.kindPhone", number: "pages.kindNumber", choice: "pages.kindChoice" })),
                field.long("options", t("pages.choices"), { hint: t("pages.choicesHint"), when: { field: "kind", is: ["choice"] } }),
                field.switch("required", t("pages.requiredAnswer")),
              ],
              values: (x) => ({ kind: String(x.kind ?? "text"), options: ((x.options as string[] | null | undefined) ?? []).join("\n"), required: x.required === true ? "on" : "" }),
              read: ({ values }) => ({ kind: values.kind || "text", options: values.kind === "choice" ? (values.options ?? "").split("\n").map((o) => o.trim()).filter(Boolean) : null, required: values.required === "on" }),
            },
          ]),
          // A question keeps its ID: the answers sent before name it.
          (taken) => emptyField(taken.map((f) => String((f as unknown as FormField).id))) as unknown as Item,
        ),
        say("submit_label", "pages.buttonText", { hint: t("pages.sendHint") }),
        say("success_text", "pages.successText", { long: true, hint: t("pages.successHint") }),
      ];
    case "notice":
      return [
        select("tone", t("pages.color"), NOTICE_TONES.map((value) => ({ value, label: c.k(NOTICE_TONE_LABELS[value]) })), "info"),
        say("text", "pages.text", { long: true, required: true }),
        say("label", "pages.linkText", { hint: t("pages.buttonTextHint") }),
        tap(env, "action", t("pages.linkOpens")),
      ];
  }
}

/** Who sees it, its look within the brand and when it shows: the same for every block. */
function common(env: Env, type: BlockType): (Part | false)[] {
  const { c, d } = env;
  const t = c.t;
  const looks = LOOKS.filter((l) => !l.only || l.only.includes(type));
  const look: Part = {
    fields: looks.map((l) => field.select(`look_${l.name}`, t(l.label), l.values.map((value) => ({ value, label: t(l.keys[value]!) })))),
    values: (x) => Object.fromEntries(looks.map((l) => [`look_${l.name}`, ((x.look as BlockLook | null | undefined)?.[l.name] as string | undefined) ?? l.usual])),
    read: ({ values }) => {
      const now = Object.fromEntries(looks.map((l) => [l.name, values[`look_${l.name}`] || l.usual]));
      const unusual = looks.filter((l) => now[l.name] !== l.usual);
      // The usual look is stored as none, and so are its usual parts.
      return { look: unusual.length ? { background: now.background, spacing: now.spacing, ...Object.fromEntries(unusual.map((l) => [l.name, now[l.name]])) } : null };
    },
  };
  const languages = d.draft.languages.available;
  const show = (x: Item): Item | null => (x.show as Item | null | undefined) ?? null;
  const from = moment(env, "show_from", t("pages.showFrom"), { key: "from", of: show });
  const until = moment(env, "show_until", t("pages.showUntil"), { key: "until", of: show, hint: `${t("phoneLook.alwaysHint")}\n${t("phoneLook.zoneHint", { zone: d.zone })}` });
  const where = (name: "platforms" | "languages", label: DashKey, options: Option[]): Part => ({
    fields: [field.many(`show_${name}`, t(label), options)],
    values: (x) => ({ [`show_${name}`]: JSON.stringify((show(x)?.[name] as string[] | null | undefined)?.length ? show(x)![name] : options.map((o) => o.value)) }),
    // Every one of them (or none) is no rule.
    read: ({ many }) => {
      const chosen = options.map((o) => o.value).filter((v) => many[`show_${name}`]?.includes(v));
      return chosen.length && chosen.length < options.length ? { [name]: chosen } : {};
    },
  });
  const rules = joinedParts([
    from,
    until,
    where("platforms", "pages.showOn", keyed(c, SHOW_PLATFORMS, { android: "pages.onAndroid", ios: "pages.onIphone" })),
    languages.length > 1 && where("languages", "pages.showIn", languages.map((code) => ({ value: code, label: localeInfo(code)?.nativeName ?? code }))),
  ]);
  return [
    inSection(t("pages.whoSees"), select("visibility", t("pages.whoSees"), keyed(c, VISIBILITIES, SEEN), "everyone")),
    d.plan.basic ? { fields: [field.info("noStyle", t("phoneLook.basicNoStyle"))], values: () => ({}), read: () => ({}) } : inSection(t("pages.look"), look),
    inSection(t("pages.whenShows"), {
      ...rules,
      read: (typed, x) => {
        const now = Object.fromEntries(Object.entries(rules.read(typed, x)).filter(([, v]) => v !== null)) as BlockShow;
        return { show: Object.keys(now).length ? now : null };
      },
    }),
  ];
}

/** The whole form of a block of this kind. */
export function blockPart(env: Env, type: BlockType): Part {
  const title = type === "spacer" ? null : words("title", env.c.t("pages.titleAbove"), { max: blockTextLimit(type, "title"), hint: env.c.t("pages.optionalHint") });
  return joinedParts([title, ...own(env, type), ...common(env, type)]);
}

/** The block as the form leaves it. */
export const blockOf = (before: LayoutBlock, part: Part, typed: Parameters<Part["read"]>[0]): LayoutBlock => ({ ...before, ...(part.read(typed, before as unknown as Item) as Partial<LayoutBlock>) });

// ——— Beside which field a problem goes ———

const ONE_OF: Record<string, string> = { slide: "slides", link: "links", quote: "quotes", question: "questions", person: "people", number: "stats", card: "cards", photo: "images", field: "fields", time: "hours", profile: "profiles" };
const TAP = "tap";
/** The checker's words (lib/pages/validate.ts) and the field each is about, the first that fits. */
const ABOUT: [RegExp, string[]][] = [
  [/icon's picture/i, ["icon_url"]],
  [/choose an icon/i, ["icon"]],
  [/choose a page that exists/i, [`${TAP}_page`]],
  [/choose a screen|has no ".*" screen/i, [`${TAP}_screen`]],
  [/course ID/i, [`${TAP}_course`]],
  [/entry's ID|kind of entry/i, [`${TAP}_entry`, `${TAP}_id`]],
  [/full web address starting/i, [`${TAP}_url`]],
  [/what happens on tap|what the button opens|has no courses/i, [`${TAP}_type`]],
  [/header picture/i, ["header_image_url"]],
  [/photo address/i, ["photo_url"]],
  [/cover image/i, ["poster_url"]],
  [/image address|image or a heading|picture's address/i, ["image_url"]],
  [/video address|web page address|profile's full address/i, ["url"]],
  [/text under the heading/i, ["subheading"]],
  [/heading/i, ["heading"]],
  [/when the countdown ends/i, ["ends_at"]],
  [/after the end/i, ["ended_text"]],
  [/button text|link text|add a label|a label can|a question(?: can)?\b/i, ["label", "submit_label"]],
  [/text after sending/i, ["success_text"]],
  [/text in the search box/i, ["placeholder"]],
  [/what they said|notice's text|add some text|the text can have/i, ["text", "html"]],
  [/the title|add a title|a title can/i, ["title"]],
  [/their name|a name|place's name/i, ["name"]],
  [/the role/i, ["role"]],
  [/the bio/i, ["bio"]],
  [/the caption/i, ["caption"]],
  [/the answer(?: can)?\b/i, ["answer"]],
  [/the question/i, ["question"]],
  [/the number/i, ["value"]],
  [/WhatsApp number/i, ["whatsapp"]],
  [/phone number/i, ["phone"]],
  [/email address/i, ["email"]],
  [/website's full address/i, ["website"]],
  [/the address/i, ["address", "slug"]],
  [/latitude|longitude/i, ["map.lat"]],
  [/isn't a date|closed days/i, ["closed_dates"]],
  [/choose the day/i, ["day"]],
  [/times must look|closing time/i, ["closes"]],
  [/the note/i, ["note"]],
  [/network/i, ["network"]],
  [/a choice|2 to 10 choices|each choice/i, ["options"]],
  [/the height/i, ["height"]],
  [/the shape must/i, ["aspect_ratio"]],
  [/show 1 to/i, ["limit"]],
  [/category ID/i, ["category"]],
  [/valid ID|at most \d+ entries/i, ["ids"]],
  [/highest price/i, ["max_price"]],
  [/end must come after|The end/i, ["show_until"]],
  [/The start/i, ["show_from"]],
];

/** Finds the field of a form a problem is about; `mine`: whether the problem is in this entry at all. */
export function fieldFor(fields: readonly Field[], mine: (where: string) => boolean) {
  return (where: string, what: string): string | null => {
    if (!mine(where)) return null;
    const entry = /, (\w+) (\d+)$/.exec(where);
    const list = entry ? ONE_OF[entry[1]!] : undefined;
    const rows = list ? fields.find((f) => f.name === list) : undefined;
    const inside = rows?.fields ?? fields;
    const names = ABOUT.find(([words]) => words.test(what))?.[1] ?? [];
    for (const name of names) {
      const tapOf = where.endsWith('"See all"') ? "see_all" : inside.some((f) => f.name.startsWith("target_")) ? "target" : "action";
      const wanted = name.startsWith(`${TAP}_`) ? name.replace(TAP, tapOf) : name;
      const found = inside.find((f) => f.name === wanted || (wanted === "category" || wanted === "ids" ? f.name.startsWith(`${wanted}_`) : false) || (wanted === "map.lat" && f.type === "place"));
      if (found) return rows ? `${rows.name}.${Number(entry![2]) - 1}.${found.name}` : found.type === "place" ? `${found.name}.lat` : found.name;
    }
    // About the list as a whole ("add at least 2 numbers").
    const whole = rows ?? fields.find((f) => f.type === "rows" && /^add a|^add at/i.test(what));
    return whole?.name ?? null;
  };
}
