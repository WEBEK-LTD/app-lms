import { formatDate } from "@/i18n/format";
import type { App } from "../data/types";
import { ltrSpan } from "../arabic-shape";
import { assetLink } from "./catalog";
import { zoneOf } from "../analytics/zone";
import { CARD_DESIGNS, CARD_GROUPS, DEFAULT_CARD, cardArt, cardDesign, cardPreview } from "../cards/designs";
import { renderGiftCard } from "../cards/print";
import type { OwnerContext, OwnerResult } from "./http";
import { OwnerError, invalid, notFound } from "./http";
import { accentOf, renderOrderSheet, type OrderSheet, type SheetItem } from "./order-sheet";
import { printPicture } from "./print-pictures";

/**
 * 306 What an order's sheet says (lib/owner/order-sheet.ts draws it), from
 * the order as `GET /apps/{app_id}/orders/{order_id}` answers it, so paper
 * and phone say the same: the app's own orders and its website's. In the
 * person's language, its times in the shop's time zone.
 */

interface Sum {
  formatted: string;
}

/** What of an order's JSON the sheet reads (`Order`, docs/api/owner.yaml). */
export interface PrintableOrder {
  number: string;
  status: string;
  status_label: string;
  stage?: { label: string } | null;
  created_at: string;
  paid_at: string | null;
  kitchen: { type: string; scheduled_for: string | null } | null;
  lines: {
    product_id?: number;
    name: string;
    quantity: number;
    unit: Sum;
    total: Sum;
    options: string[];
    variant?: string | null;
    addon_of?: number;
    bouquet?: { message?: string | null } | null;
    product?: { sku: string | null; description: string | null; details: { label: string; value: string }[]; info: { title: string; text: string }[] } | null;
  }[];
  customer: { name: string; phone: string | null; email: string | null; city: string | null; address: string | null } | null;
  deliver_to: { person: string; name: string | null; phone: string | null; address: string | null; city: string | null; notes: string | null; lat: number | null; lng: number | null } | null;
  amounts: {
    subtotal: Sum;
    offers?: { label: string; amount: Sum }[];
    discount: { code: string | null; amount: Sum } | null;
    points: { amount: Sum } | null;
    shipping: Sum | null;
    tax: { label: string; included: boolean; amount: Sum } | null;
    total: Sum;
  };
  refunded: Sum | null;
  delivery: { date: string | null; slot: { start: string; end: string } | string | null; gift_message: string | null; anonymous: boolean; signed_by: string | null; zone: string | null } | null;
  pay_outside: { name: string } | null;
  website?: { payment_method: string | null };
}

const shopName = (app: App) => app.appName?.trim() || app.shortName?.trim() || "—";

const clean = (value: string | null | undefined): string | null => value?.trim() || null;

/** The card's words, and who signs it (no one for a gift sent anonymously). */
export function cardOf(order: PrintableOrder): { message: string; signer: string | null; anonymous: boolean } | null {
  const d = order.delivery;
  const message = clean(d?.gift_message);
  if (!d || !message) return null;
  return { message, signer: d.anonymous ? null : clean(d.signed_by), anonymous: d.anonymous };
}

/** `pictures`: a picture per line, in the lines' order. */
export function sheetOf(ctx: OwnerContext, app: App, order: PrintableOrder, logo: Buffer | null, pictures: (Buffer | null)[]): OrderSheet {
  const { t, lang } = ctx;
  const zone = zoneOf(app, ctx.client);
  const moment = (iso: string) => formatDate(lang, new Date(iso), { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: false, timeZone: zone });
  const ltr = (value: string | null | undefined) => (clean(value) ? ltrSpan(value!.trim()) : null);
  const spot = (...values: (string | null | undefined)[]) => {
    const parts = values.map(clean).filter((v): v is string => v !== null);
    return parts.join(parts.some((v) => /[\u0600-\u06FF]/.test(v)) ? "، " : ", ");
  };
  const lines = (...values: (string | null | undefined)[]) => values.map((v) => v?.trim() ?? "").filter(Boolean);

  const paidBy = clean(order.pay_outside?.name) ?? clean(order.website?.payment_method);
  const unpaid = !order.paid_at && order.status !== "completed" && order.status !== "refunded";
  const to = order.deliver_to;
  const c = order.customer;
  const forOther = to?.person === "recipient";
  const slot = order.delivery?.slot;
  const when = [
    order.delivery?.date ? formatDate(lang, new Date(`${order.delivery.date}T00:00:00Z`), { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }) : null,
    slot ? ltrSpan(typeof slot === "string" ? slot : `${slot.start}–${slot.end}`) : null,
  ].filter(Boolean);
  if (!when.length && order.kitchen?.scheduled_for) when.push(moment(order.kitchen.scheduled_for));

  const people: OrderSheet["people"] = [];
  const zoneName = clean(order.delivery?.zone);
  if (to)
    people.push({
      label: t(forOther ? "owner.printRecipient" : "owner.printDeliverTo"),
      name: clean(to.name) ?? clean(c?.name) ?? "—",
      lines: lines(ltr(to.phone), forOther ? null : ltr(c?.email), spot(to.address, to.city), zoneName && zoneName !== clean(to.city) ? t("owner.printZone", { zone: zoneName }) : null),
    });
  if (c && (!to || forOther))
    people.push({
      label: order.kitchen?.type === "pickup" ? t("owner.printPickup") : t(to ? "owner.printSender" : "owner.printCustomer"),
      name: clean(c.name) ?? "—",
      lines: lines(ltr(c.phone), ltr(c.email), spot(c.address, c.city)),
    });
  const place = to && to.lat !== null && to.lng !== null ? `${to.lat},${to.lng}` : to ? spot(to.address, to.city) : "";

  // What a person packing it has no use for: today's price and what is left.
  const unsaid = new Set([t("owner.productPriceNow"), t("owner.productPriceBefore"), t("owner.productStock")]);
  const items = order.lines.map((line, i): SheetItem => {
    const details = (line.product?.details ?? []).filter((d) => !unsaid.has(d.label));
    const said = new Set(details.map((d) => d.value));
    const variant = clean(line.variant);
    const shown = !variant || line.name.includes(variant) || variant.split(", ").every((part) => said.has(part));
    const main = line.addon_of ? order.lines.find((l) => l.product_id === line.addon_of && !l.addon_of) : undefined;
    return {
      name: line.name,
      choices: [...(shown ? [] : [variant!]), ...line.options, ...lines(line.bouquet?.message ? `“${line.bouquet.message.trim()}”` : null)],
      kind: main ? t("owner.printAddon", { name: main.name }) : null,
      quantity: ltrSpan(`×${line.quantity}`),
      unit: line.unit.formatted,
      total: line.total.formatted,
      picture: pictures[i] ?? null,
      details,
      description: clean([clean(line.product?.description), ...(line.product?.info ?? []).map((x) => `${x.title}: ${x.text.trim()}`)].filter(Boolean).join("\n")),
      addon: Boolean(line.addon_of),
    };
  });

  const a = order.amounts;
  const totals: OrderSheet["totals"] = [{ label: t("owner.printSubtotal"), value: a.subtotal.formatted }];
  for (const offer of a.offers ?? []) totals.push({ label: offer.label, value: `−${offer.amount.formatted}` });
  if (a.discount) totals.push({ label: a.discount.code ? t("owner.printCoupon", { code: a.discount.code }) : t("owner.printDiscount"), value: `−${a.discount.amount.formatted}` });
  if (a.points) totals.push({ label: t("owner.printPoints"), value: `−${a.points.amount.formatted}` });
  if (a.shipping) totals.push({ label: t("owner.printShipping"), value: a.shipping.formatted });
  if (a.tax) totals.push({ label: a.tax.included ? t("owner.printTaxIn", { tax: a.tax.label }) : a.tax.label, value: a.tax.amount.formatted });
  totals.push({ label: t("owner.printTotal"), value: a.total.formatted, strong: true });
  if (order.refunded) totals.push({ label: t("owner.printRefunded"), value: `−${order.refunded.formatted}` });

  const card = cardOf(order);
  return {
    lang,
    shop: { name: shopName(app), accent: app.primaryColor, logo },
    title: t("owner.printOrder"),
    number: ltrSpan(`#${order.number}`),
    facts: [
      [t("owner.printPlaced"), moment(order.created_at)],
      [t("owner.printPieces"), String(order.lines.reduce((n, l) => n + l.quantity, 0))],
      [t("owner.printStatus"), clean(order.stage?.label) ?? order.status_label],
      [t("owner.printPayment"), [unpaid ? t("owner.printNotPaid") : order.paid_at ? t("owner.printPaid") : null, paidBy].filter(Boolean).join(" · ") || "—"],
    ],
    when: when.length ? { label: t("owner.printWhen"), value: when.join(" · ") } : null,
    people,
    map: place ? { url: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place)}`, label: t("owner.printMap") } : null,
    notes: clean(to?.notes) ? { label: t("owner.printNotes"), text: to!.notes!.trim() } : null,
    itemsLabel: t("owner.printItems"),
    items,
    totals,
    card: card ? { label: t("owner.printCard"), message: card.message, signer: card.signer, unsigned: card.anonymous ? t("owner.printAnonymous") : null } : null,
    page: (page, pages) => t("owner.printPage", { page: String(page), pages: String(pages) }),
  };
}

/** The gift cards the shop chooses from, as the app shows them: each one's picture without words, and where they go on it. */
export function giftCards(ctx: OwnerContext, app: App): OwnerResult {
  const { t, deps } = ctx;
  return {
    status: 200,
    body: {
      groups: CARD_GROUPS.map((id) => ({ id, name: t(`owner.cardGroup_${id}`) })),
      designs: CARD_DESIGNS.map((d) => ({
        id: d.id,
        group: d.group,
        name: t(`owner.card_${d.id}` as Parameters<typeof t>[0]),
        preview_url: d.marks ? null : `${deps.baseUrl}${cardPreview(d.id)}`,
        marks: (d.marks ?? []).map((m) => ({ box: m.box, line: m.line ?? null })),
        words: d.words,
        foot: d.foot,
        ink: d.ink,
        soft: d.soft,
        largest: d.most ?? 26,
        logo: !d.dark,
      })),
      default: DEFAULT_CARD,
      shop: { name: shopName(app), color: accentOf(app.primaryColor), logo_url: assetLink(deps.baseUrl, app.logoAssetId ?? app.iconAssetId) },
    },
  };
}

/** The gift card's PDF, in the design asked for. */
async function printCard(ctx: OwnerContext, app: App, order: PrintableOrder, logo: Promise<Buffer | null>): Promise<OwnerResult> {
  const card = cardOf(order);
  if (!card) throw notFound();
  const asked = ctx.req.query.get("design");
  const design = cardDesign(asked ?? DEFAULT_CARD);
  if (!design) throw invalid({ design: "This card isn't there any more. Choose another." });
  const art = design.marks ? null : ((await ctx.deps.printPictures?.(cardArt(design.id), 1748, "jpg")) ?? null);
  // Never another card in its place without a word.
  if (!design.marks && !art) throw new OwnerError(503, "card_unavailable", "The card's picture didn't load. Try again in a moment.");
  const content = await renderGiftCard(design, art, { lang: ctx.lang, shop: { name: shopName(app), accent: app.primaryColor, logo: await logo }, number: `#${order.number}`, card });
  return { status: 200, file: { name: `card-${order.number}.pdf`, type: "application/pdf", content } };
}

/** The order's sheet, or its gift card alone (`?part=card`, `&design=…`), as a PDF. `linePictures`: each line's own picture, an asset's ID, or whatever `read` reads (a website's address of it). */
export async function printOrder(ctx: OwnerContext, app: App, order: PrintableOrder, linePictures: (string | null)[], read?: (picture: string) => Promise<Buffer | null>): Promise<OwnerResult> {
  const { store, printPictures } = ctx.deps;
  const logo = printPicture(store, printPictures, app.logoAssetId ?? app.iconAssetId, 640, "png");
  if (ctx.req.query.get("part") === "card") return printCard(ctx, app, order, logo);
  const seen = new Map<string, Promise<Buffer | null>>();
  const picture = (id: string | null) => {
    if (!id) return Promise.resolve(null);
    if (!seen.has(id)) seen.set(id, read ? read(id) : printPicture(store, printPictures, id, 420));
    return seen.get(id)!;
  };
  const [drawn, pictures] = await Promise.all([logo, Promise.all(linePictures.map(picture))]);
  const content = await renderOrderSheet(sheetOf(ctx, app, order, drawn, pictures));
  return { status: 200, file: { name: `order-${order.number}.pdf`, type: "application/pdf", content } };
}
