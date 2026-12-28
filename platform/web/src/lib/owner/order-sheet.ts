import { readFile } from "node:fs/promises";
import path from "node:path";
import PDFDocument from "pdfkit";
import type { Lang } from "@/i18n/config";
import { encodeQr, qrSvgPath } from "../qr";
import { Layout, readableLigatures, receiptFonts, type Weight } from "../receipts/pdf";

/**
 * 306 An order on paper, as the owner asked ("not the screen: a look of its
 * own in print"): one A4 sheet the shop works from, in the shop's logo and
 * colour. Its number large, when it leaves in a band of its own, who takes it
 * with a QR that opens the place on the map, each product with its picture,
 * what was chosen, its code and its price, what the total is made of, and the
 * gift card's words in a frame. Drawn on white, so it costs a printer little.
 *
 * And the gift card alone (`renderGiftCard`), on an A6 page to print on card.
 *
 * PDFKit, as the receipts (lib/receipts/pdf.ts): Arabic joined and laid out
 * right to left. A card's words are in a serif of their own (Cormorant
 * Garamond, Amiri for Arabic), and emoji in one ink (Noto Emoji). The words
 * and the numbers come already said (lib/owner/order-print.ts).
 */

export interface SheetItem {
  name: string;
  /** What was chosen, a line each. */
  choices: string[];
  /** "Add-on", "Wrap": under the name. */
  kind: string | null;
  quantity: string;
  unit: string;
  total: string;
  picture: Buffer | null;
  details: { label: string; value: string }[];
  description: string | null;
  /** Under the item it goes with. */
  addon: boolean;
}

export interface OrderSheet {
  lang: Lang;
  shop: { name: string; accent: string; logo: Buffer | null };
  /** "Order", "#1034". */
  title: string;
  number: string;
  facts: [string, string][];
  when: { label: string; value: string } | null;
  people: { label: string; name: string; lines: string[] }[];
  /** What the QR beside the first person opens, and what it says under it. */
  map: { url: string; label: string } | null;
  notes: { label: string; text: string } | null;
  itemsLabel: string;
  items: SheetItem[];
  totals: { label: string; value: string; strong?: boolean }[];
  card: { label: string; message: string; signer: string | null; unsigned: string | null } | null;
  /** "Page {page} of {pages}". */
  page: (page: number, pages: number) => string;
}

const INK = "#0E0D24";
const MUTED = "#5E5A73";
const LINE = "#DDD6CA";
const SOFT = "#F6F2EA";
const A4 = { width: 595.28, height: 841.89 };
const A6 = { width: 419.53, height: 297.64 };
const MARGIN = 38;
/** Under it, the page's own foot. */
const FOOT = A4.height - 52;

const colour = (value: string) => (/^#[0-9a-fA-F]{6}$/.test(value) ? value : INK);

/** The shop's colour as ink on white paper: Midnight when it is too light to be seen there. */
function accentOf(value: string): string {
  const c = colour(value);
  const [r, g, b] = [1, 3, 5].map((i) => Number.parseInt(c.slice(i, i + 2), 16) / 255) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.72 ? INK : c;
}

let cardFonts: Promise<{ latin: Buffer; arabic: Buffer; emoji: Buffer }> | null = null;

function printFonts() {
  cardFonts ??= (async () => {
    const read = (file: string) => readFile(path.join(process.cwd(), "src/app/fonts/og", file));
    const [latin, arabic, emoji] = await Promise.all([read("CormorantGaramond-SemiBoldItalic.ttf"), read("Amiri-Regular.ttf"), read("NotoEmoji-Medium.ttf")]);
    return { latin, arabic, emoji };
  })().catch((e: unknown) => {
    cardFonts = null;
    throw e;
  });
  return cardFonts;
}

async function start(size: [number, number], lang: Lang, title: string, author: string) {
  const [files, extra] = await Promise.all([receiptFonts(), printFonts()]);
  const doc = new PDFDocument({
    size,
    margin: 0,
    bufferPages: true,
    font: null as unknown as string,
    lang,
    displayTitle: true,
    info: { Title: title, Author: author, Creator: author, Producer: author },
  });
  doc.registerFont("latin-regular", files.latin);
  doc.registerFont("latin-bold", files.latinBold);
  doc.registerFont("arabic-regular", files.arabic);
  doc.registerFont("arabic-bold", files.arabicBold);
  doc.registerFont("latin-card", extra.latin);
  doc.registerFont("arabic-card", extra.arabic);
  doc.registerFont("emoji", extra.emoji);
  const chunks: Buffer[] = [];
  doc.on("data", (chunk: Buffer) => chunks.push(chunk));
  const done = new Promise<Buffer>((resolve, reject) => {
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);
  });
  return { doc, done };
}

/** A picture filling a square with round corners; false when PDFKit can't read it. */
function square(doc: PDFKit.PDFDocument, picture: Buffer, left: number, top: number, side: number): boolean {
  doc.save();
  doc.roundedRect(left, top, side, side, 6).clip();
  try {
    doc.image(picture, left, top, { cover: [side, side], align: "center", valign: "center" });
    return true;
  } catch {
    return false;
  } finally {
    doc.restore();
  }
}

/** The logo inside `width` × `height`, at the start of its box; false when it can't be read. */
function logoAt(doc: PDFKit.PDFDocument, logo: Buffer, left: number, top: number, width: number, height: number, align: "left" | "center" | "right"): boolean {
  try {
    // PDFKit's types leave "left" out: it is what no `align` does.
    doc.image(logo, left, top, { fit: [width, height], valign: "center", ...(align === "left" ? {} : { align }) });
    return true;
  } catch {
    return false;
  }
}

/** The lines of a text, at most `max` of them, the last one ended by "…". */
function firstLines(page: Layout, text: string, width: number, size: number, max: number): string[] {
  const lines = page.wrap(text.replace(/\n{2,}/g, "\n"), width, size, "regular");
  if (lines.length <= max) return lines;
  const kept = lines.slice(0, max);
  kept[max - 1] = `${kept[max - 1]!.replace(/[\s.,،]+$/, "")}…`;
  return kept;
}

/** A gift card's words, as large as they fit, centred in a box; its signature under them. */
function cardWords(page: Layout, card: { message: string; signer: string | null }, box: { left: number; top: number; width: number; height: number }, sizes: { most: number; least: number }) {
  const signer = card.signer;
  const signHeight = signer ? 30 : 0;
  let size = sizes.most;
  let lines = page.wrap(card.message, box.width, size, "card");
  while (size > sizes.least && lines.length * size * 1.35 + signHeight > box.height) {
    size -= 1;
    lines = page.wrap(card.message, box.width, size, "card");
  }
  const tall = lines.length * size * 1.35 + signHeight;
  let y = box.top + Math.max(0, (box.height - tall) / 2) + size;
  for (const line of lines) {
    page.centeredLine(line, box.left, box.width, y, size, "card", INK);
    y += size * 1.35;
  }
  if (signer) page.centeredLine(signer, box.left, box.width, y + 8, Math.min(13, size), "bold", INK);
  return tall;
}

/** The order's sheet as PDF bytes. */
export async function renderOrderSheet(sheet: OrderSheet): Promise<Buffer> {
  const { doc, done } = await start([A4.width, A4.height], sheet.lang, `${sheet.shop.name} ${sheet.number}`, sheet.shop.name);
  const page = new Layout(doc, sheet.lang, { margin: MARGIN, bottom: FOOT, emoji: true, auto: true });
  const full = page.content;
  const accent = accentOf(sheet.shop.accent);
  /** The height a text would take. */
  const tall = (text: string, width: number, size: number, weight: Weight, leading: number) => page.wrap(text, width, size, weight).length * size * leading;
  const lead = sheet.lang === "ar" ? 1.5 : 1.35;

  // The shop at the start, the order's number at the end.
  page.y = MARGIN;
  const top = page.y;
  const drawn = sheet.shop.logo ? logoAt(doc, sheet.shop.logo, page.leftOf(0, 210), top, 210, 50, page.rtl ? "right" : "left") : false;
  if (!drawn) {
    page.y = top + 8;
    page.text(sheet.shop.name, { width: full * 0.55, size: 22, weight: "bold", leading: 1.15 });
  }
  const shopEnd = Math.max(page.y, top + 50);
  page.y = top - 2;
  page.text(sheet.title, { x: full / 2, width: full / 2, size: 10, color: MUTED, align: "end" });
  page.text(sheet.number, { x: full / 2, width: full / 2, size: 32, weight: "bold", align: "end", leading: 1.1 });
  page.y = Math.max(page.y, shopEnd) + 12;
  page.rule(INK, 1.6);
  page.y += 11;

  // Its facts, side by side.
  if (sheet.facts.length) {
    const each = full / sheet.facts.length;
    const from = page.y;
    let end = from;
    sheet.facts.forEach(([label, value], i) => {
      page.y = from;
      page.text(label, { x: i * each, width: each - 12, size: 8.5, color: MUTED });
      page.text(value, { x: i * each, width: each - 12, size: 10.5, weight: "bold", leading: 1.3 });
      end = Math.max(end, page.y);
    });
    page.y = end + 12;
  }

  // When it leaves: what whoever prepares it looks for first.
  if (sheet.when) {
    const height = 22 + tall(sheet.when.value, full - 36, 17, "bold", 1.25) + 12;
    page.box(0, full, height, SOFT, 8);
    page.box(0, 5, height, accent, 2);
    const from = page.y;
    page.y = from + 9;
    page.text(sheet.when.label, { x: 18, size: 8.5, color: MUTED });
    page.text(sheet.when.value, { x: 18, width: full - 36, size: 17, weight: "bold", leading: 1.25 });
    page.y = from + height + 12;
  }

  // Who takes it, with the place's QR, and who ordered.
  if (sheet.people.length) {
    const gap = 12;
    const widths = sheet.people.length === 1 ? [full] : [full * 0.58 - gap / 2, full * 0.42 - gap / 2];
    const qr = sheet.map ? 74 : 0;
    const heights = sheet.people.slice(0, 2).map((p, i) => {
      const w = widths[i]! - 28 - (i === 0 && qr ? qr + 12 : 0);
      return 12 + 8.5 * lead + tall(p.name, w, 14, "bold", 1.3) + p.lines.reduce((n, l) => n + tall(l, w, 10.5, "regular", lead), 0) + 14;
    });
    const height = Math.max(...heights, qr ? qr + 40 : 0);
    page.room(height);
    const from = page.y;
    sheet.people.slice(0, 2).forEach((p, i) => {
      const x = i === 0 ? 0 : widths[0]! + gap;
      const w = widths[i]! - 28 - (i === 0 && qr ? qr + 12 : 0);
      doc.roundedRect(page.leftOf(x, widths[i]!), from, widths[i]!, height, 8).lineWidth(0.8).strokeColor(LINE).stroke();
      page.y = from + 12;
      page.text(p.label, { x: x + 14, width: w, size: 8.5, color: MUTED });
      page.text(p.name, { x: x + 14, width: w, size: 14, weight: "bold", leading: 1.3 });
      for (const line of p.lines) page.text(line, { x: x + 14, width: w, size: 10.5 });
    });
    if (sheet.map) {
      const code = qrSvgPath(encodeQr(sheet.map.url), 0);
      const left = page.leftOf(widths[0]! - 14 - qr, qr);
      doc.save().translate(left, from + 14).scale(qr / code.side).path(code.path).fill(INK).restore();
      page.wrap(sheet.map.label, qr + 10, 6.5, "regular").slice(0, 2).forEach((line, i) => page.centeredLine(line, left - 5, qr + 10, from + 14 + qr + 10 + i * 8, 6.5, "regular", MUTED));
    }
    page.y = from + height + 12;
  }

  if (sheet.notes) {
    const height = 18 + 8.5 * lead + tall(sheet.notes.text, full - 28, 11, "bold", lead);
    page.room(height);
    const from = page.y;
    doc.roundedRect(page.leftOf(0, full), from, full, height, 8).lineWidth(1.2).dash(4, { space: 3 }).strokeColor(accent).stroke().undash();
    page.y = from + 9;
    page.text(sheet.notes.label, { x: 14, size: 8.5, color: MUTED });
    page.text(sheet.notes.text, { x: 14, width: full - 28, size: 11, weight: "bold", leading: lead });
    page.y = from + height + 12;
  }

  // The products.
  page.room(120);
  page.y += 4;
  page.text(sheet.itemsLabel, { size: 13, weight: "bold" });
  page.y += 6;
  page.rule(INK, 0.8);
  for (const item of sheet.items) {
    const indent = item.addon ? 22 : 0;
    const side = item.picture ? (item.addon ? 44 : 78) : 0;
    const x = indent + (side ? side + 14 : 0);
    const money = 96;
    const count = 42;
    const width = full - x - money - count - 16;
    const wide = full - x;
    const half = (wide - 16) / 2;
    const rows: { label: string; value: string }[][] = [];
    for (let i = 0; i < item.details.length; i += 2) rows.push(item.details.slice(i, i + 2));
    const rowHeight = (row: { label: string; value: string }[]) => Math.max(...row.map((d) => tall(d.value, half - 84, 9, "bold", lead))) + 2;
    const about = item.description ? firstLines(page, item.description, wide, 9, 4) : [];
    const nameSize = item.addon ? 11 : 13;
    // The details take the whole width, under the box with how many.
    const head = Math.max(tall(item.name, width, nameSize, "bold", 1.3) + (item.kind ? tall(item.kind, width, 10, "regular", lead) : 0) + item.choices.reduce((n, c) => n + tall(c, width, 10, "regular", lead), 0), rows.length ? 26 : 0);
    const height = 10 + Math.max(side, head + (rows.length ? 4 : 0) + rows.reduce((n, r) => n + rowHeight(r), 0) + (about.length ? 4 + about.length * 9 * lead : 0)) + 10;
    // A product stays on one page, unless it is longer than one.
    page.room(Math.min(height, FOOT - MARGIN));
    const from = page.y + 10;
    if (item.picture && side && !square(doc, item.picture, page.leftOf(indent, side), from, side)) page.box(indent, side, side, SOFT, 6);

    page.y = from;
    page.text(item.name, { x, width, size: nameSize, weight: "bold", leading: 1.3 });
    if (item.kind) page.text(item.kind, { x, width, size: 10, color: MUTED });
    for (const choice of item.choices) page.text(choice, { x, width, size: 10 });
    let y = rows.length ? Math.max(page.y, from + 26) + 4 : page.y;
    // How many, in a box of its own: what is counted when it is packed.
    const boxLeft = page.leftOf(full - money - count, count - 8);
    doc.roundedRect(boxLeft, from, count - 8, 24, 5).lineWidth(1.2).strokeColor(INK).stroke();
    page.centeredLine(item.quantity, boxLeft, count - 8, from + 17, 13, "bold", INK);
    page.y = from + 1;
    page.text(item.total, { x: full - money, width: money, size: 12, weight: "bold", align: "end" });
    if (item.unit !== item.total) page.text(item.unit, { x: full - money, width: money, size: 9, color: MUTED, align: "end" });

    for (const row of rows) {
      row.forEach((d, i) => {
        page.y = y;
        page.text(d.label, { x: x + i * (half + 16), width: 80, size: 9, color: MUTED, leading: lead }, true);
        page.text(d.value, { x: x + i * (half + 16) + 84, width: half - 84, size: 9, weight: "bold", leading: lead });
      });
      y += rowHeight(row);
    }
    page.y = y + (about.length ? 4 : 0);
    for (const line of about) page.text(line, { x, width: wide, size: 9, color: MUTED, leading: lead });
    page.y = Math.max(page.y, from + side) + 10;
    page.rule();
  }
  page.y += 12;

  // The card's words at the start and the money at the end, when both fit side by side.
  const totalsWidth = 236;
  const totalsHeight = sheet.totals.reduce((n, t) => n + (t.strong ? 38 : 20), 0);
  const cardWidth = full - totalsWidth - 24;
  const beside = sheet.card !== null && sheet.card.message.length <= 220;
  const cardHeight = sheet.card ? Math.max(132, Math.min(totalsHeight, 190)) : 0;
  page.room(Math.max(totalsHeight, beside ? cardHeight : 0));
  const from = page.y;
  for (const total of sheet.totals) {
    if (total.strong) {
      page.y += 5;
      page.box(full - totalsWidth, totalsWidth, 30, SOFT, 6);
      page.y += 6;
    }
    const size = total.strong ? 14 : 10.5;
    const weight: Weight = total.strong ? "bold" : "regular";
    const inset = total.strong ? 10 : 0;
    page.text(total.label, { x: full - totalsWidth + inset, width: totalsWidth / 2, size, weight, leading: 1.3 }, true);
    page.text(total.value, { x: full - totalsWidth / 2 - inset, width: totalsWidth / 2, size, weight, align: "end", leading: 1.3 });
    page.y += total.strong ? 9 : 6;
  }
  const moneyEnd = page.y;

  if (sheet.card) {
    const card = sheet.card;
    const width = beside ? cardWidth : full;
    const words = beside ? cardHeight : Math.min(300, 90 + tall(card.message, full - 60, 15, "card", 1.35) + 40);
    if (!beside) {
      page.y = moneyEnd + 14;
      page.room(words);
    } else page.y = from;
    const y = page.y;
    const left = page.leftOf(0, width);
    // Two thin frames, as a card has.
    doc.roundedRect(left, y, width, words, 8).lineWidth(1.4).strokeColor(accent).stroke();
    doc.roundedRect(left + 4, y + 4, width - 8, words - 8, 5).lineWidth(0.5).strokeColor(accent).stroke();
    page.centeredLine(card.label, left, width, y + 20, 8.5, "regular", MUTED);
    cardWords(page, card, { left: left + 18, top: y + 26, width: width - 36, height: words - 26 - (card.unsigned ? 26 : 12) }, { most: 19, least: 10 });
    if (card.unsigned) page.centeredLine(card.unsigned, left, width, y + words - 12, 8, "regular", MUTED);
    page.y = y + words;
  }

  // Every page's foot: whose order it is, and which page.
  const pages = doc.bufferedPageRange().count;
  for (let i = 0; i < pages; i++) {
    doc.switchToPage(i);
    page.y = A4.height - 38;
    page.rule();
    page.y += 7;
    page.text(`${sheet.shop.name} · ${sheet.number}`, { width: full * 0.7, size: 8.5, color: MUTED }, true);
    page.text(sheet.page(i + 1, pages), { x: full * 0.7, width: full * 0.3, size: 8.5, color: MUTED, align: "end" });
  }
  readableLigatures(doc);
  doc.end();
  return done;
}

/** The gift card alone, A6: its words, who signs it, and the shop's logo small at its foot. */
export async function renderGiftCard(sheet: Pick<OrderSheet, "lang" | "shop" | "number"> & { card: { message: string; signer: string | null } }): Promise<Buffer> {
  const { doc, done } = await start([A6.width, A6.height], sheet.lang, `${sheet.shop.name} ${sheet.number}`, sheet.shop.name);
  const page = new Layout(doc, sheet.lang, { margin: 24, width: A6.width, bottom: A6.height, emoji: true, auto: true });
  const accent = accentOf(sheet.shop.accent);
  doc.rect(14, 14, A6.width - 28, A6.height - 28).lineWidth(1.6).strokeColor(accent).stroke();
  doc.rect(19, 19, A6.width - 38, A6.height - 38).lineWidth(0.5).strokeColor(accent).stroke();
  cardWords(page, sheet.card, { left: 44, top: 34, width: A6.width - 88, height: A6.height - 34 - 74 }, { most: 27, least: 10 });
  const drawn = sheet.shop.logo ? logoAt(doc, sheet.shop.logo, A6.width / 2 - 60, A6.height - 62, 120, 28, "center") : false;
  if (!drawn) page.centeredLine(sheet.shop.name, 24, A6.width - 48, A6.height - 42, 11, "bold", MUTED);
  readableLigatures(doc);
  doc.end();
  return done;
}
