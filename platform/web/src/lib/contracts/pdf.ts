import PDFDocument from "pdfkit";
import { getDashT } from "@/i18n/dashboard";
import { Layout, readableLigatures, receiptFonts, type ReceiptFonts } from "../receipts/pdf";
import { contractBlocks } from "./template";
import { signaturePng } from "./signature";
import type { Contract, ContractSignature, ContractVersion } from "./types";

/**
 * 252 A contract version as a PDF: its title and number, both parties, the
 * words, then the signature (its image and method) and the audit record
 * (who, their confirmed email, when, IP and browser) with the SHA-256 of
 * the signed content. Laid out like the receipts (lib/receipts/pdf.ts):
 * the fonts are embedded and fontkit shapes Arabic, each line is cut into
 * runs in visual order first, and an Arabic contract reads right to left.
 * A version not signed yet has no signature block (the admin's preview).
 */

const INK = "#0E0D24";
const MUTED = "#5E5A73";
const LINE = "#E4DED3";
const SOFT = "#F4EFE6";
const PAGE_WIDTH = 595.28;
const PAGE_HEIGHT = 841.89;
const MARGIN = 50;
const CONTENT = PAGE_WIDTH - 2 * MARGIN;

/** A date, an address or a code inside a line: always left to right, also inside Arabic (a Unicode isolate). */
const ltr = (text: string) => `\u2066${text}\u2069`;

/** A time as written on the contract: UTC, the same in every language. */
export function contractTime(date: Date): string {
  return `${date.toISOString().slice(0, 16).replace("T", " ")} UTC`;
}

export async function renderContractPdf(input: { contract: Contract; version: ContractVersion; signature: ContractSignature | null }, fontFiles?: ReceiptFonts): Promise<Buffer> {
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
  /** The page's own left of a box `width` wide at `x` from the start. */
  const leftOf = (x: number, width: number) => (rtl ? MARGIN + CONTENT - x - width : MARGIN + x);

  doc.rect(0, 0, PAGE_WIDTH, 6).fill(INK);
  page.y = 44;
  page.text(version.title, { size: 20, weight: "bold" });
  page.text(t("contracts.number", { number: ltr(contract.number) }) + " · " + t("contracts.versionOf", { version: version.version }), { size: 10.5, color: MUTED });
  if (version.sentAt) page.text(t("contracts.pdf.yallappSigned", { date: ltr(contractTime(version.sentAt)) }), { size: 9.5, color: MUTED });
  const comma = lang === "ar" ? "، " : ", ";
  page.y += 12;
  page.rule();
  page.y += 14;

  // Both parties, side by side.
  const half = (CONTENT - 24) / 2;
  const top = page.y;
  const y = version.parties.yallapp;
  page.text(t("contracts.yallappSide"), { width: half, size: 9, color: MUTED });
  page.text(y.name || "—", { width: half, size: 11.5, weight: "bold" });
  if (y.registration) page.text(`${t("contracts.registration")}: ${y.registration}`, { width: half, size: 9.5 });
  if (y.address) page.text(`${t("contracts.address")}: ${y.address}`, { width: half, size: 9.5 });
  if (y.email) page.text(`${t("contracts.email")}: ${y.email}`, { width: half, size: 9.5 });
  const leftBottom = page.y;
  page.y = top;
  page.text(t("contracts.clientSide"), { x: half + 24, width: half, size: 9, color: MUTED });
  page.text(version.parties.client.company, { x: half + 24, width: half, size: 11.5, weight: "bold" });
  page.text(`${t("contracts.email")}: ${version.parties.client.email}`, { x: half + 24, width: half, size: 9.5 });
  page.y = Math.max(page.y, leftBottom) + 16;
  page.rule();
  page.y += 12;

  // The words.
  for (const block of contractBlocks(version.body)) {
    if (block.kind === "heading") {
      page.room(48);
      page.y += 8;
      page.text(block.text, { size: 12.5, weight: "bold" });
      page.y += 3;
    } else if (block.kind === "point") {
      const lines = page.wrap(block.text, CONTENT - 16, 10.5, "regular").length;
      page.room(Math.min(lines, 3) * 17);
      page.text("•", { width: 10, size: 10.5, color: MUTED }, true);
      page.text(block.text, { x: 16, width: CONTENT - 16, size: 10.5 });
      page.y += 2;
    } else {
      page.room(34);
      page.text(block.text, { size: 10.5 });
      page.y += 5;
    }
  }

  if (signature) {
    page.room(330);
    page.y += 14;
    page.rule();
    page.y += 12;
    page.text(t("contracts.pdf.signedTitle"), { size: 12.5, weight: "bold" });
    page.y += 6;
    page.text(t("contracts.pdf.signedBy"), { size: 9, color: MUTED });
    page.text(`${signature.signerName}${comma}${signature.signerTitle}`, { size: 11.5, weight: "bold" });
    page.text(t("contracts.pdf.for", { company: version.parties.client.company }), { size: 9.5, color: MUTED });
    page.y += 6;
    const png = signaturePng(signature.image);
    const boxWidth = 220;
    const boxHeight = 84;
    page.box(0, boxWidth, boxHeight, SOFT, 6);
    if (png) {
      try {
        doc.image(png, leftOf(0, boxWidth) + 8, page.y + 6, { fit: [boxWidth - 16, boxHeight - 12], align: "center", valign: "center" });
      } catch {
        // An image PDFKit can't read is left out; the audit record below still holds.
      }
    }
    page.y += boxHeight + 6;
    page.text(`${t("contracts.pdf.method")}: ${t(`contracts.pdf.methods.${signature.method}`)}`, { size: 9.5, color: MUTED });
    page.y += 12;

    // The audit record.
    page.room(200);
    page.text(t("contracts.pdf.audit"), { size: 11.5, weight: "bold" });
    page.y += 4;
    const rows: [string, string][] = [
      [t("contracts.pdf.auditSigner"), `${signature.signerName}${comma}${signature.signerTitle}`],
      [t("contracts.pdf.auditEmail", { date: ltr(contractTime(signature.emailVerifiedAt)) }), signature.signerEmail],
      [t("contracts.pdf.auditTime"), contractTime(signature.signedAt)],
      [t("contracts.pdf.auditIp"), signature.ip],
      [t("contracts.pdf.auditAgent"), signature.userAgent.slice(0, 200)],
      [t("contracts.pdf.hash"), signature.contentHash],
    ];
    const labelWidth = 170;
    for (const [i, [label, value]] of rows.entries()) {
      page.room(30);
      if (i === rows.length - 1) {
        // The hash on a line of its own, whole.
        page.y += 2;
        page.text(label, { size: 9, color: MUTED });
        page.text(ltr(value), { size: 9.5, weight: "bold" });
        continue;
      }
      const start = page.y;
      page.text(label, { width: labelWidth, size: 9, color: MUTED });
      const end = page.y;
      page.y = start;
      // A name stays in its own direction; a time, an address and a browser read left to right in every language.
      page.text(i === 0 ? value : ltr(value), { x: labelWidth + 10, width: CONTENT - labelWidth - 10, size: 9.5 });
      page.y = Math.max(page.y, end) + 3;
    }
    page.y += 4;
    page.text(t("contracts.pdf.hashNote"), { size: 8.5, color: MUTED });
  }

  // Each page's footer: the contract, its version and the page.
  const range = doc.bufferedPageRange();
  for (let i = range.start; i < range.start + range.count; i++) {
    doc.switchToPage(i);
    page.y = PAGE_HEIGHT - 44;
    doc
      .moveTo(MARGIN, page.y - 6)
      .lineTo(MARGIN + CONTENT, page.y - 6)
      .lineWidth(0.6)
      .strokeColor(LINE)
      .stroke();
    page.text(t("contracts.pdf.footer", { number: ltr(contract.number), version: version.version }), { width: CONTENT / 2, size: 8.5, color: MUTED }, true);
    page.text(t("contracts.pdf.page", { page: i - range.start + 1, pages: range.count }), { x: CONTENT / 2, width: CONTENT / 2, size: 8.5, color: MUTED, align: "end" }, true);
  }

  readableLigatures(doc);
  doc.end();
  return done;
}

export function contractPdfName(contract: Pick<Contract, "number">, version: Pick<ContractVersion, "version">): string {
  return `${contract.number}-v${version.version}.pdf`;
}
