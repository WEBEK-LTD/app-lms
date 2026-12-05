import PDFDocument from "pdfkit";
import { getDashT } from "@/i18n/dashboard";
import { encodeQr } from "../qr";
import { Layout, readableLigatures, receiptFonts, type ReceiptFonts, type Weight } from "../receipts/pdf";
import { LOGO } from "./logo";
import { contractBlocks } from "./template";
import { signaturePng } from "./signature";
import type { Contract, ContractSignature, ContractVersion } from "./types";

/**
 * 252 A contract version as a PDF, in Yallapp's brand (docs/BRAND.md): a
 * Midnight header with the logo and the contract's number, the title, both
 * parties on Ivory cards, the words (numbered headings with a small Ember
 * mark), then the client's signature and Yallapp's side with a QR code to
 * the public check page, the audit record (who, their confirmed email,
 * when, IP and browser) and the SHA-256 of the signed content. No
 * gradients or shadows. Laid out like the receipts (lib/receipts/pdf.ts):
 * the fonts are embedded and fontkit shapes Arabic, each line is cut into
 * runs in visual order first, and an Arabic contract reads right to left.
 * A version not signed yet has no signature block (the admin's preview).
 */

const INK = "#0E0D24";
const MUTED = "#5E5A73";
const IVORY = "#F4EFE6";
const NIGHT_MUTED = "#B9B3C7";
const EMBER = "#FF5A1F";
const EMBER_TEXT = "#C2410C";
const LINE = "#E4DED3";
const PAGE_WIDTH = 595.28;
const PAGE_HEIGHT = 841.89;
const MARGIN = 50;
const CONTENT = PAGE_WIDTH - 2 * MARGIN;
const HEADER = 112;

/** A date, an address or a code inside a line: always left to right, also inside Arabic (a Unicode isolate). */
const ltr = (text: string) => `⁦${text}⁩`;

/** A time as written on the contract: UTC, the same in every language. */
export function contractTime(date: Date): string {
  return `${date.toISOString().slice(0, 16).replace("T", " ")} UTC`;
}

/** The code the QR check page reads: the contract's number, the version and the start of its hash. */
export function verifyCode(contract: Pick<Contract, "number">, version: Pick<ContractVersion, "version" | "contentHash">): string {
  return `${contract.number}.${version.version}.${version.contentHash.slice(0, 20)}`;
}

export function verifyUrl(baseUrl: string, contract: Pick<Contract, "number">, version: Pick<ContractVersion, "version" | "contentHash">): string {
  return `${baseUrl.replace(/\/+$/, "")}/contracts/verify/${verifyCode(contract, version)}`;
}

export async function renderContractPdf(
  input: { contract: Contract; version: ContractVersion; signature: ContractSignature | null; baseUrl: string },
  fontFiles?: ReceiptFonts,
): Promise<Buffer> {
  const { contract, version, signature } = input;
  const files = fontFiles ?? (await receiptFonts());
  const lang = contract.lang;
  const t = getDashT(lang);
  const doc = new PDFDocument({
    size: "A4",
    margin: MARGIN,
    font: null as unknown as string,
    lang,
    displayTitle: true,
    bufferPages: true,
    info: { Title: `${version.title} · ${contract.number}`, Author: version.parties.yallapp.name || "Yallapp", Creator: "Yallapp", Producer: "Yallapp" },
  });
  doc.registerFont("latin-regular", files.latin);
  doc.registerFont("latin-bold", files.latinBold);
  doc.registerFont("arabic-regular", files.arabic);
  doc.registerFont("arabic-bold", files.arabicBold);
  const chunks: Buffer[] = [];
  doc.on("data", (chunk: Buffer) => chunks.push(chunk));
  const done = new Promise<Buffer>((resolve, reject) => {
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);
  });

  const page = new Layout(doc, lang);
  const rtl = page.rtl;
  const comma = rtl ? "، " : ", ";
  /** The page's own left of a box `width` wide at `x` from the start. */
  const leftOf = (x: number, width: number) => (rtl ? MARGIN + CONTENT - x - width : MARGIN + x);
  /** The height a text takes, as Layout.text lays it out. */
  const height = (text: string, width: number, size: number, weight: Weight = "regular") => page.wrap(text, width, size, weight).length * size * (rtl || /[؀-ۿ]/.test(text) ? 1.55 : 1.35);
  const card = (x: number, width: number, h: number, fill = IVORY) => doc.roundedRect(leftOf(x, width), page.y, width, h, 10).fill(fill);

  // The header: Midnight, the logo at the start, the kind of document and its number at the end.
  doc.rect(0, 0, PAGE_WIDTH, HEADER).fill(INK);
  const logoHeight = 30;
  const scale = logoHeight / LOGO.height;
  const logoWidth = LOGO.width * scale;
  doc.save();
  doc.translate(leftOf(0, logoWidth), 40);
  doc.scale(scale);
  doc.translate(LOGO.translate[0], LOGO.translate[1]);
  doc.path(LOGO.word).fill(IVORY);
  doc.path(LOGO.dot).fill(EMBER);
  doc.restore();
  page.y = 34;
  const endX = CONTENT / 2;
  page.text(t("contracts.pdf.kind"), { x: endX, width: CONTENT / 2, size: 9, color: NIGHT_MUTED, align: "end" });
  page.text(ltr(contract.number), { x: endX, width: CONTENT / 2, size: 15, weight: "bold", color: IVORY, align: "end" });
  page.text(t("contracts.versionOf", { version: version.version }), { x: endX, width: CONTENT / 2, size: 9, color: NIGHT_MUTED, align: "end" });

  // The title.
  page.y = HEADER + 30;
  page.text(version.title, { size: 24, weight: "bold" });
  page.y += 4;
  doc.rect(leftOf(0, 36), page.y, 36, 3).fill(EMBER);
  page.y += 10;
  if (version.sentAt) page.text(t("contracts.pdf.yallappSigned", { date: ltr(contractTime(version.sentAt)) }), { size: 9.5, color: MUTED });
  page.y += 16;

  // Both parties on Ivory cards.
  const half = (CONTENT - 16) / 2;
  const pad = 14;
  const inner = half - 2 * pad;
  const y = version.parties.yallapp;
  const yallappLines = [y.registration && `${t("contracts.registration")}: ${y.registration}`, y.address && `${t("contracts.address")}: ${y.address}`, y.email && `${t("contracts.email")}: ${ltr(y.email)}`].filter(Boolean) as string[];
  const clientLines = [`${t("contracts.email")}: ${ltr(version.parties.client.email)}`];
  const partyHeight = (name: string, lines: string[]) => 2 * pad + height("X", inner, 8.5, "bold") + 2 + height(name, inner, 12.5, "bold") + 4 + lines.reduce((sum, l) => sum + height(l, inner, 9.5), 0);
  const cardHeight = Math.max(partyHeight(y.name || "Yallapp", yallappLines), partyHeight(version.parties.client.company, clientLines));
  const partiesTop = page.y;
  card(0, half, cardHeight);
  card(half + 16, half, cardHeight);
  const party = (x: number, label: string, name: string, lines: string[]) => {
    page.y = partiesTop + pad;
    page.text(label, { x: x + pad, width: inner, size: 8.5, weight: "bold", color: EMBER_TEXT });
    page.y += 2;
    page.text(name, { x: x + pad, width: inner, size: 12.5, weight: "bold" });
    page.y += 4;
    for (const line of lines) page.text(line, { x: x + pad, width: inner, size: 9.5, color: MUTED });
  };
  party(0, t("contracts.yallappSide"), y.name || "Yallapp", yallappLines);
  party(half + 16, t("contracts.clientSide"), version.parties.client.company, clientLines);
  page.y = partiesTop + cardHeight + 26;

  // The words.
  for (const block of contractBlocks(version.body)) {
    if (block.kind === "heading") {
      page.room(64);
      page.y += 10;
      doc.rect(leftOf(0, 3), page.y + 3, 3, 13).fill(EMBER);
      page.text(block.text, { x: 12, width: CONTENT - 12, size: 12.5, weight: "bold" });
      page.y += 5;
    } else if (block.kind === "point") {
      const lines = page.wrap(block.text, CONTENT - 30, 10.5, "regular").length;
      // A point stays whole on its page.
      page.room(lines * 16.3 + 4);
      doc.circle(leftOf(15, 0), page.y + 9.5, 1.8).fill(EMBER_TEXT);
      page.text(block.text, { x: 26, width: CONTENT - 26, size: 10.5 });
      page.y += 3;
    } else {
      page.room(34);
      page.text(block.text, { x: 12, width: CONTENT - 12, size: 10.5 });
      page.y += 6;
    }
  }

  if (signature) {
    page.room(420);
    page.y += 22;
    doc.rect(leftOf(0, 3), page.y + 4, 3, 16).fill(EMBER);
    page.text(t("contracts.pdf.signedTitle"), { x: 12, width: CONTENT - 12, size: 16, weight: "bold" });
    page.y += 12;

    // The client's signature at the start; Yallapp's side and the QR code at the end.
    const top = page.y;
    const boxHeight = 238;
    card(0, half, boxHeight);
    card(half + 16, half, boxHeight);
    page.y = top + pad;
    page.text(t("contracts.pdf.clientSignature"), { x: pad, width: inner, size: 8.5, weight: "bold", color: EMBER_TEXT });
    page.y += 6;
    const imageTop = page.y;
    doc.roundedRect(leftOf(pad, inner), imageTop, inner, 86, 8).fill("#FFFFFF");
    const png = signaturePng(signature.image);
    if (png) {
      try {
        doc.image(png, leftOf(pad, inner) + 10, imageTop + 8, { fit: [inner - 20, 70], align: "center", valign: "center" });
      } catch {
        // An image PDFKit can't read is left out; the audit record below still holds.
      }
    }
    page.y = imageTop + 86 + 10;
    page.text(`${signature.signerName}${comma}${signature.signerTitle}`, { x: pad, width: inner, size: 12, weight: "bold" });
    page.text(t("contracts.pdf.for", { company: version.parties.client.company }), { x: pad, width: inner, size: 9.5, color: MUTED });
    page.y += 4;
    page.text(`${t("contracts.pdf.auditTime")}: ${ltr(contractTime(signature.signedAt))}`, { x: pad, width: inner, size: 9.5 });
    page.text(`${t("contracts.pdf.method")}: ${t(`contracts.pdf.methods.${signature.method}`)}`, { x: pad, width: inner, size: 9.5 });

    const endPad = half + 16 + pad;
    page.y = top + pad;
    page.text(t("contracts.pdf.issuedBy"), { x: endPad, width: inner, size: 8.5, weight: "bold", color: EMBER_TEXT });
    page.y += 2;
    page.text(y.name || "Yallapp", { x: endPad, width: inner, size: 12, weight: "bold" });
    if (version.sentAt) page.text(t("contracts.pdf.yallappSigned", { date: ltr(contractTime(version.sentAt)) }), { x: endPad, width: inner, size: 9, color: MUTED });
    // The QR code: modules on a white square with its quiet zone.
    const qr = encodeQr(verifyUrl(input.baseUrl, contract, version));
    const qrSide = 92;
    const quiet = 4;
    const unit = qrSide / (qr.size + 2 * quiet);
    const qrTop = top + boxHeight - pad - qrSide;
    const qrLeft = leftOf(half + 16 + pad, qrSide);
    doc.roundedRect(qrLeft, qrTop, qrSide, qrSide, 6).fill("#FFFFFF");
    for (let row = 0; row < qr.size; row++) {
      for (let col = 0; col < qr.size; col++) if (qr.modules[row]![col]) doc.rect(qrLeft + (col + quiet) * unit, qrTop + (row + quiet) * unit, unit + 0.05, unit + 0.05);
    }
    doc.fill(INK);
    page.y = qrTop + 6;
    page.text(t("contracts.pdf.scan"), { x: half + 16 + pad + qrSide + 10, width: inner - qrSide - 10, size: 9.5, weight: "bold" });
    page.y += 2;
    page.text(t("contracts.pdf.scanNote"), { x: half + 16 + pad + qrSide + 10, width: inner - qrSide - 10, size: 8, color: MUTED });
    page.y = top + boxHeight + 22;

    // The audit record.
    page.room(210);
    page.text(t("contracts.pdf.audit"), { size: 12.5, weight: "bold" });
    page.y += 6;
    const rows: [string, string][] = [
      [t("contracts.pdf.auditSigner"), `${signature.signerName}${comma}${signature.signerTitle}`],
      [t("contracts.pdf.auditEmail", { date: ltr(contractTime(signature.emailVerifiedAt)) }), signature.signerEmail],
      [t("contracts.pdf.auditTime"), contractTime(signature.signedAt)],
      [t("contracts.pdf.auditIp"), signature.ip],
      [t("contracts.pdf.auditAgent"), signature.userAgent.slice(0, 200)],
    ];
    const labelWidth = 180;
    for (const [i, [label, value]] of rows.entries()) {
      page.room(30);
      const start = page.y;
      page.text(label, { width: labelWidth, size: 9, color: MUTED });
      const end = page.y;
      page.y = start;
      // A name stays in its own direction; a time, an address and a browser read left to right in every language.
      page.text(i === 0 ? value : ltr(value), { x: labelWidth + 10, width: CONTENT - labelWidth - 10, size: 9.5 });
      page.y = Math.max(page.y, end) + 5;
      page.rule(LINE, 0.5);
      page.y += 5;
    }
    // The hash, whole, on its own card.
    page.room(70);
    page.y += 6;
    const hashTop = page.y;
    card(0, CONTENT, 58);
    page.y = hashTop + 11;
    page.text(t("contracts.pdf.hash"), { x: pad, width: CONTENT - 2 * pad, size: 8.5, weight: "bold", color: EMBER_TEXT });
    page.y += 3;
    page.text(ltr(signature.contentHash), { x: pad, width: CONTENT - 2 * pad, size: 10, weight: "bold" });
    page.y = hashTop + 58 + 8;
    page.text(t("contracts.pdf.hashNote"), { size: 8.5, color: MUTED });
  }

  // Each page: after the first, a Midnight strip at the top; on every page, the footer.
  const range = doc.bufferedPageRange();
  for (let i = range.start; i < range.start + range.count; i++) {
    doc.switchToPage(i);
    if (i > range.start) doc.rect(0, 0, PAGE_WIDTH, 8).fill(INK);
    page.y = PAGE_HEIGHT - 44;
    doc
      .moveTo(MARGIN, page.y - 8)
      .lineTo(MARGIN + CONTENT, page.y - 8)
      .lineWidth(0.6)
      .strokeColor(LINE)
      .stroke();
    page.text(`Yallapp · ${t("contracts.pdf.footer", { number: ltr(contract.number), version: version.version })}`, { width: CONTENT * 0.7, size: 8.5, color: MUTED }, true);
    page.text(t("contracts.pdf.page", { page: i - range.start + 1, pages: range.count }), { x: CONTENT * 0.7, width: CONTENT * 0.3, size: 8.5, color: MUTED, align: "end" }, true);
  }

  readableLigatures(doc);
  doc.end();
  return done;
}

export function contractPdfName(contract: Pick<Contract, "number">, version: Pick<ContractVersion, "version">): string {
  return `${contract.number}-v${version.version}.pdf`;
}
