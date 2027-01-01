import { deleteCardAction, moveCardAction, resetYallappCardAction, saveCardAction, setCardPublishedAction, uploadCardImageAction, type CardActionResult } from "@/app/actions/admin-cards";
import { LANG_INFO, LANGS, type Lang } from "@/i18n/config";
import { dashboardMessages } from "@/i18n/dashboard";
import { slugFrom, YALLAPP_CARD_ID } from "../../../cards/rules";
import { savedCards, withBuiltIn } from "../../../cards/store";
import { CARD_LIMITS, SOCIAL_NAMES, SOCIAL_NETWORKS, type BusinessCard, type CardText, type CardWork } from "../../../cards/types";
import type { FormState } from "../../../forms";
import { fact, field, section } from "../../../owner/content/build";
import type { Field, Picture, Sent } from "../../../owner/content/types";
import { many, on } from "../build";
import type { AdminCollection, AdminContent, Says } from "../types";

/**
 * 326 Settings › Business cards: the cards an NFC card opens, in the words of
 * the website's page (i18n/dashboard/cards.ts). The page's editor is one
 * form; here a card's work is a list of its own under it, each piece with its
 * picture, and every change saves the whole card through the page's action.
 */

const MESSAGES = { en: dashboardMessages("en").cards, ar: dashboardMessages("ar").cards, tr: dashboardMessages("tr").cards };
const words = (c: AdminContent) => MESSAGES[c.lang];
const fill = (text: string, values: Record<string, string | number>) => text.replace(/\{(\w+)\}/g, (all, key: string) => (key in values ? String(values[key]) : all));

/** The page's errors are codes: answered in English, and told in the person's language as the rest (`says`). */
type ErrorCode = keyof typeof MESSAGES.en.errors;
const errorText = (code: ErrorCode): string => MESSAGES.en.errors[code];
export const cardSays: Says[] = [
  ...(Object.keys(MESSAGES.en.errors) as ErrorCode[]).map((code): Says => [MESSAGES.en.errors[code], MESSAGES.ar.errors[code], MESSAGES.tr.errors[code]]),
  [MESSAGES.en.saved, MESSAGES.ar.saved, MESSAGES.tr.saved],
];

const allCards = async () => {
  const saved = await savedCards({ fresh: true });
  return { cards: withBuiltIn(saved), savedYallapp: saved.some((card) => card.id === YALLAPP_CARD_ID) };
};
const cardOf = async (id: string | null) => (id ? ((await allCards()).cards.find((card) => card.id === id) ?? null) : null);

const urlOf = (c: AdminContent, src: string | null) => (!src ? null : src.startsWith("/") ? c.link(src) : src);
const pictureOf = (c: AdminContent, src: string | null): Picture[] => (src ? [{ id: src, url: urlOf(c, src) }] : []);

const answered = (result: CardActionResult, message?: string): FormState => (result.ok ? { ok: true, message } : { message: errorText(result.error) });

/* The texts come in three languages: `name.en`, `name.ar`, `name.tr`, as the card's own errors name them. */
const TEXTS = ["name", "title", "bio", "location"] as const;
const textValues = (path: string, text: CardText | undefined) => Object.fromEntries(LANGS.map((lang) => [`${path}.${lang}`, text?.[lang] ?? ""]));
const textOf = (data: FormData, path: string) => Object.fromEntries(LANGS.map((lang) => [lang, String(data.get(`${path}.${lang}`) ?? "")]));
const inLang = (label: string, lang: Lang) => `${label} · ${LANG_INFO[lang].nativeName}`;

/** The picture kept, or the new one sent first as the page's editor does. */
async function imageOf(data: FormData): Promise<{ ok: true; src: string } | { ok: false }> {
  const file = data.get("newImage");
  if (!(file instanceof File)) return { ok: true, src: String(data.get("image") ?? "") };
  const form = new FormData();
  form.append("image", file);
  return uploadCardImageAction(form);
}
function pictureData(sent: Sent, name: string, data: FormData): void {
  const p = sent.pictures[name];
  data.set("image", p?.kept[0] ?? "");
  if (p?.added[0]) data.set("newImage", p.added[0]);
}

/** A saved card as the editor sends it again. */
const inputOf = (card: BusinessCard) => ({ ...card, photo: card.photo ?? "", phone: card.phone ?? "", whatsapp: card.whatsapp ?? "", email: card.email ?? "", website: card.website ?? "", bookingUrl: card.bookingUrl ?? "" });

async function saveCard(id: string | null, card: unknown, place: (path: string) => string = (path) => path): Promise<FormState> {
  const result = await saveCardAction({ id, card });
  if (result.ok) return { ok: true, message: MESSAGES.en.saved };
  if (result.errors) return { errors: Object.fromEntries(Object.entries(result.errors).map(([path, code]) => [place(path), errorText(code)])) };
  return { message: errorText(result.error) };
}

const parsed = (text: unknown): Record<string, string>[] => JSON.parse(typeof text === "string" ? text : "[]") as Record<string, string>[];

const saveWhole = async (data: FormData): Promise<FormState> => {
  const id = data.has("id") ? String(data.get("id")) : null;
  const before = await cardOf(id);
  const image = await imageOf(data);
  if (!image.ok) return { errors: { photo: errorText("image") } };
  const name = textOf(data, "name");
  const value = (key: string) => String(data.get(key) ?? "").trim();
  return saveCard(id, {
    kind: value("kind"),
    // A new card's address follows its English name until one is typed.
    slug: value("slug").toLowerCase() || (id ? "" : slugFrom(name.en ?? "")),
    published: data.get("published") === "on",
    oldSlugs: data.getAll("oldSlugs").map(String),
    name,
    title: textOf(data, "title"),
    bio: textOf(data, "bio"),
    location: textOf(data, "location"),
    photo: image.src,
    phone: value("phone"),
    whatsapp: value("whatsapp"),
    email: value("email"),
    website: value("website"),
    bookingUrl: value("bookingUrl"),
    socials: parsed(data.get("socials")).map(({ network, url }) => ({ network, url })),
    // Kept as it is: it has its own list under the card.
    portfolio: before?.portfolio ?? [],
  });
};

export const settingsCards: AdminCollection = {
  id: "settings-cards",
  icon: "badge",
  group: "settings",
  permission: "view",
  change: "settings.edit",
  modern: true,
  label: (c) => words(c).title,
  addLabel: (c) => words(c).add,
  head: async (c) => {
    const m = words(c);
    const hub = c.link("/card");
    return [{ title: null, text: m.intro.replace("{link}", hub.replace(/^https?:\/\//, "")), facts: [fact(m.openHub, hub, "link"), fact(m.link, hub, "code")] }];
  },
  list: async (c) => {
    const m = words(c);
    const { cards, savedYallapp } = await allCards();
    return cards.map((card) => ({
      id: card.id,
      title: card.name.en,
      subtitle: `/card/${card.slug}`,
      image: urlOf(c, card.photo),
      status: card.published ? { label: m.published, tone: "good" as const } : { label: m.hidden, tone: "neutral" as const },
      meta: [card.kind === "company" ? m.company : m.person, card.id === YALLAPP_CARD_ID && !savedYallapp && m.builtIn],
      words: [card.name.ar, card.name.tr, card.title.en, ...card.oldSlugs],
    }));
  },
  detail: async (c, id) => {
    const m = words(c);
    const { cards, savedYallapp } = await allCards();
    const card = cards.find((one) => one.id === id);
    if (!card) return null;
    const yallapp = card.id === YALLAPP_CARD_ID;
    const builtIn = yallapp && !savedYallapp;
    const name = card.name.en;
    const three = (text: CardText) => LANGS.map((lang) => fact(LANG_INFO[lang].nativeName, text[lang]));
    return {
      title: name,
      subtitle: card.kind === "company" ? m.company : m.person,
      images: [urlOf(c, card.photo)],
      status: card.published ? { label: m.published, tone: "good" } : { label: m.hidden, tone: "neutral" },
      // A hidden card's page opens for the team's browser only; what it says is here.
      link: card.published ? c.link(`/card/${card.slug}`) : null,
      canDelete: !yallapp,
      deleteText: fill(m.deleteConfirm, { name }),
      actions: [
        card.published ? { id: "hide", label: m.hide } : { id: "publish", label: m.publish, tone: "primary" },
        ...(yallapp && savedYallapp ? [{ id: "built-in", label: m.backToBuiltIn, tone: "danger" as const, confirm: m.backConfirm }] : []),
      ],
      children: [{ collection: "settings-card-work", label: m.work, count: card.portfolio.length }],
      sections: [
        ...(builtIn ? [{ title: m.builtIn, text: m.builtInHint, tone: "info" as const }] : []),
        { title: m.address, facts: [fact(m.address, c.link(`/card/${card.slug}`), "code"), ...card.oldSlugs.map((slug) => fact(m.oldAddresses, `/card/${slug}`, "code"))], text: card.oldSlugs.length ? m.oldAddressesHint : null },
        { title: m.name, facts: three(card.name) },
        { title: m.jobTitle, facts: three(card.title) },
        { title: m.bio, facts: three(card.bio) },
        { title: m.location, facts: three(card.location) },
        {
          title: m.contact,
          text: yallapp ? m.yallappContactHint : null,
          facts: [fact(m.whatsapp, card.whatsapp, "phone"), fact(m.phone, card.phone, "phone"), fact(m.email, card.email, "email"), fact(m.website, card.website, "link"), fact(m.booking, card.bookingUrl, "link")],
        },
        { title: m.socials, facts: card.socials.map((s) => fact(SOCIAL_NAMES[s.network], s.url, "link")) },
      ],
    };
  },
  form: async (c, id) => {
    const m = words(c);
    const card = await cardOf(id);
    if (id && !card) return null;
    const texts = LANGS.flatMap((lang): Field[] =>
      section(`${m.textsIn} ${LANG_INFO[lang].nativeName}`, [
        field.text(`name.${lang}`, inLang(m.name, lang), { max: CARD_LIMITS.name, required: lang === "en", hint: lang === "en" ? undefined : m.textsHint }),
        field.text(`title.${lang}`, inLang(m.jobTitle, lang), { max: CARD_LIMITS.title, hint: m.jobTitleHint }),
        field.long(`bio.${lang}`, inLang(m.bio, lang), { max: CARD_LIMITS.bio }),
        field.text(`location.${lang}`, inLang(m.location, lang), { max: CARD_LIMITS.location, hint: m.locationHint }),
      ]),
    );
    const yallapp = id === YALLAPP_CARD_ID;
    return {
      fields: [
        field.select("kind", m.kind, [
          { value: "person", label: m.kindPerson },
          { value: "company", label: m.kindCompany },
        ], { required: true }),
        field.text("slug", `${m.address}: /card/…`, { max: CARD_LIMITS.slugMax, required: Boolean(id), hint: [m.addressHint, id ? null : c.w("Empty: made from the English name.", "إذا تُرك فارغًا يُنشأ من الاسم بالإنجليزية.", "Boşsa İngilizce addan oluşturulur.")].filter(Boolean).join(" ") }),
        field.switch("published", m.publishedField),
        ...texts,
        ...section(`${m.photo} / ${m.logo}`, [field.pictures("photo", `${m.photo} / ${m.logo}`, 1, { hint: m.photoHint })]),
        ...section(m.contact, [
          field.phone("whatsapp", m.whatsapp, { hint: [m.phoneHint, yallapp ? m.yallappContactHint : null].filter(Boolean).join(" ") }),
          field.phone("phone", m.phone, { hint: m.phoneHint }),
          field.email("email", m.email, { max: CARD_LIMITS.email }),
          field.url("website", m.website, { max: CARD_LIMITS.url }),
          field.url("bookingUrl", m.booking, { max: CARD_LIMITS.url, hint: m.bookingHint }),
        ]),
        ...section(m.socials, [
          field.rows("socials", m.socials, [field.select("network", m.network, SOCIAL_NETWORKS.map((value) => ({ value, label: SOCIAL_NAMES[value] })), { required: true }), field.url("url", m.link, { required: true, max: CARD_LIMITS.url, hint: "https://" })], CARD_LIMITS.socials),
        ]),
        ...(card?.oldSlugs.length ? section(m.oldAddresses, [field.many("oldSlugs", m.oldAddresses, card.oldSlugs.map((value) => ({ value, label: `/card/${value}` })), { hint: m.oldAddressesHint })]) : []),
      ],
      values: {
        kind: card?.kind ?? "person",
        slug: card?.slug ?? "",
        published: on(card?.published ?? true),
        ...Object.assign({}, ...TEXTS.map((key) => textValues(key, card?.[key]))),
        phone: card?.phone ?? "",
        whatsapp: card?.whatsapp ?? "",
        email: card?.email ?? "",
        website: card?.website ?? "",
        bookingUrl: card?.bookingUrl ?? "",
        oldSlugs: many(card?.oldSlugs),
      },
      rows: { socials: (card?.socials ?? []).map(({ network, url }) => ({ network, url })) },
      pictures: { photo: pictureOf(c, card?.photo ?? null) },
    };
  },
  save: {
    action: saveWhole,
    data: (_c, sent, _id, data) => {
      pictureData(sent, "photo", data);
      data.set("socials", JSON.stringify(sent.rows.socials ?? []));
    },
  },
  remove: { action: async (data) => answered(await deleteCardAction({ id: String(data.get("id")) })) },
  move: { action: async (data) => answered(await moveCardAction({ id: String(data.get("id")), direction: data.get("step") === "up" ? "up" : "down" })) },
  acts: {
    publish: { action: async (data) => answered(await setCardPublishedAction({ id: String(data.get("id")), published: true })) },
    hide: { action: async (data) => answered(await setCardPublishedAction({ id: String(data.get("id")), published: false })) },
    "built-in": { action: async () => answered(await resetYallappCardAction()) },
  },
};

/* ------------------------------------------------------------ a card's work */

/** Saves the card with its work changed; its errors are named `portfolio.2.title.en`, the form's fields `title.en`. */
async function saveWork(cardId: string, change: (work: readonly CardWork[]) => { work: unknown[]; at: number } | null): Promise<FormState> {
  const card = await cardOf(cardId);
  const changed = card && change(card.portfolio);
  if (!card || !changed) return { message: errorText("gone") };
  const own = `portfolio.${changed.at}.`;
  return saveCard(card.id, { ...inputOf(card), portfolio: changed.work }, (path) => (path.startsWith(own) ? path.slice(own.length) : path === "portfolio" ? "image" : path));
}

export const settingsCardWork: AdminCollection = {
  id: "settings-card-work",
  icon: "photo_library",
  group: "settings",
  permission: "view",
  change: "settings.edit",
  parent: "settings-cards",
  modern: true,
  label: (c) => words(c).work,
  addLabel: (c) => words(c).addWork,
  empty: (c) => fill(words(c).workHint, { count: CARD_LIMITS.portfolio }),
  head: async (c) => [{ title: null, text: fill(words(c).workHint, { count: CARD_LIMITS.portfolio }) }],
  list: async (c) => ((await cardOf(c.parent))?.portfolio ?? []).map((w) => ({ id: w.id, title: w.title.en, subtitle: w.line.en, image: urlOf(c, w.image), words: [w.title.ar, w.title.tr] })),
  detail: async (c, id) => {
    const m = words(c);
    const w = (await cardOf(c.parent))?.portfolio.find((one) => one.id === id);
    if (!w) return null;
    const three = (text: CardText) => LANGS.map((lang) => fact(LANG_INFO[lang].nativeName, text[lang]));
    return {
      title: w.title.en,
      images: [urlOf(c, w.image)],
      sections: [
        { title: m.workTitle, facts: three(w.title) },
        { title: m.workLine, facts: three(w.line) },
        { title: m.link, facts: [fact(m.link, w.url, "link")] },
      ],
    };
  },
  form: async (c, id) => {
    const m = words(c);
    const card = await cardOf(c.parent);
    const w = card?.portfolio.find((one) => one.id === id) ?? null;
    if (!card || (id && !w)) return null;
    return {
      fields: [
        field.pictures("image", m.workImage, 1, { required: true, hint: m.photoHint }),
        ...LANGS.flatMap((lang) => [
          field.text(`title.${lang}`, inLang(m.workTitle, lang), { max: CARD_LIMITS.workTitle, required: lang === "en" }),
          field.text(`line.${lang}`, inLang(m.workLine, lang), { max: CARD_LIMITS.workLine }),
        ]),
        field.url("url", m.workLink, { max: CARD_LIMITS.url, hint: "https://" }),
      ],
      values: { ...textValues("title", w?.title), ...textValues("line", w?.line), url: w?.url ?? "" },
      pictures: { image: pictureOf(c, w?.image ?? null) },
    };
  },
  save: {
    action: async (data) => {
      const image = await imageOf(data);
      if (!image.ok) return { errors: { image: errorText("image") } };
      const id = String(data.get("id") ?? "");
      const piece = { id, title: textOf(data, "title"), line: textOf(data, "line"), image: image.src, url: String(data.get("url") ?? "").trim() };
      return saveWork(String(data.get("parent")), (work) => {
        const at = id ? work.findIndex((w) => w.id === id) : work.length;
        return at < 0 ? null : { at, work: id ? work.map((w, i) => (i === at ? piece : w)) : [...work, piece] };
      });
    },
    data: (_c, sent, _id, data) => pictureData(sent, "image", data),
  },
  remove: {
    action: (data) => saveWork(String(data.get("parent")), (work) => ({ at: -1, work: work.filter((w) => w.id !== data.get("id")) })),
  },
  move: {
    action: (data) =>
      saveWork(String(data.get("parent")), (work) => {
        const at = work.findIndex((w) => w.id === data.get("id"));
        const to = data.get("step") === "up" ? at - 1 : at + 1;
        const list = [...work];
        if (at < 0) return null;
        if (to >= 0 && to < list.length) [list[at], list[to]] = [list[to]!, list[at]!];
        return { at: to, work: list };
      }),
  },
};
