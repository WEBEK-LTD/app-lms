import type { Lang } from "@/i18n/config";
import { accentOf, cardWords, logoAt, start } from "../owner/order-sheet";
import { Layout, readableLigatures, registerScripts } from "../receipts/pdf";
import { CARD_PAGE, type CardBox, type CardDesign } from "./designs";

/**
 * 306 A gift card alone, on an A6 page to print on card: the design's art, the
 * customer's words as large as they fit in its box, who signs, and the shop's
 * logo (its name on a dark card, where a logo made for white paper wouldn't be
 * seen, or when it has none).
 */

export interface GiftCard {
  lang: Lang;
  shop: { name: string; accent: string; logo: Buffer | null };
  number: string;
  card: { message: string; signer: string | null };
}

const at = ([left, top, width, height]: CardBox) => ({ left: left * CARD_PAGE.width, top: top * CARD_PAGE.height, width: width * CARD_PAGE.width, height: height * CARD_PAGE.height });

/** What is drawn next takes the paper's colour where it is white: a logo saved on white has no box round it. */
function onPaper(doc: PDFKit.PDFDocument, draw: () => boolean): boolean {
  const state = doc.ref({ Type: "ExtGState", BM: "Multiply" });
  // Its types ask for a last piece, which would make it a stream.
  (state as unknown as { end(): void }).end();
  // PDFKit has no blend modes of its own; its pages' states take this one as they take an opacity.
  (doc.page as unknown as { ext_gstates: Record<string, unknown> }).ext_gstates.Paper = state;
  doc.save();
  doc.addContent("/Paper gs");
  try {
    return draw();
  } finally {
    doc.restore();
  }
}

/** `art`: the design's picture; a design that has one is never drawn without it. */
export async function renderGiftCard(design: CardDesign, art: Buffer | null, { lang, shop, number, card }: GiftCard): Promise<Buffer> {
  if (!design.marks && !art) throw new Error(`the art of ${design.id} is missing`);
  const { doc, done } = await start([CARD_PAGE.width, CARD_PAGE.height], lang, `${shop.name} ${number}`, shop.name);
  await registerScripts(doc, JSON.stringify([shop, number, card]), lang);
  const page = new Layout(doc, lang, { margin: 24, width: CARD_PAGE.width, bottom: CARD_PAGE.height, emoji: true, auto: true });
  if (art) doc.image(art, 0, 0, { width: CARD_PAGE.width, height: CARD_PAGE.height });
  for (const { box, line } of design.marks ?? []) {
    const { left, top, width, height } = at(box);
    doc.rect(left, top, width, height);
    if (line) doc.lineWidth(line).strokeColor(accentOf(shop.accent)).stroke();
    else doc.fill(accentOf(shop.accent));
  }
  cardWords(page, card, at(design.words), { most: design.most ?? 26, least: 7 }, design.ink);
  const foot = at(design.foot);
  const { logo } = shop;
  const drawn = logo && !design.dark ? onPaper(doc, () => logoAt(doc, logo, foot.left, foot.top, foot.width, foot.height, "center")) : false;
  if (!drawn) page.centeredLine(shop.name, foot.left - 20, foot.width + 40, foot.top + foot.height / 2 + 4, 11, "bold", design.soft);
  readableLigatures(doc);
  doc.end();
  return done;
}
