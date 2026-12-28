import type { Lang } from "@/i18n/config";
import { localePath } from "@/i18n/paths";
import { companyLines, ltrSpans } from "../../company";
import { regionOrder, type WhatsAppLines, type WhatsAppRegion } from "../../contact-lines";
import { KEEP_COLOURS } from "../../email/keep-colours";
import { escapeHtml, isRtl, oneLine } from "./text";

/**
 * 301.12 The look of an email the team writes in Yallapp Business (the owner's
 * choice, 28 December 2026): Yallapp's logo in the middle on Midnight, what was
 * written, the mailbox's signature with a WhatsApp button, and a footer with
 * the three numbers and the company. Only for Yallapp's own addresses: another
 * company's mailbox keeps the plain look. Tables and inline styles, as inboxes
 * need them; the text part of the email stays plain. 301.13 It looks the same
 * at night: Gmail is told to leave its colours (KEEP_COLOURS), and where a Gmail
 * turns them around all the same, the bands stay Midnight (GMAIL_NIGHT) and the
 * logo carries its own.
 */

export interface TeamMailLook {
  /** yallapp.com.tr (APP_URL): the logo's picture and the footer's links. */
  base: string;
  lines: WhatsAppLines;
}

export const isYallappAddress = (address: string) => /@(?:[a-z0-9-]+\.)*yallapp\.com\.tr$/i.test(address);

/** The language of the footer's words: the email's own letters say it. */
export function mailLang(text: string): Lang {
  if (isRtl(text)) return "ar";
  return /[ğışĞİŞ]/.test(text) ? "tr" : "en";
}

const WORDS: Record<Lang, { site: string; dashboard: string; help: string; whatsapp: string; regions: Record<WhatsAppRegion, string> }> = {
  en: { site: "Website", dashboard: "Dashboard", help: "Help", whatsapp: "WhatsApp", regions: { egypt: "In Egypt", turkiye: "In Türkiye", international: "International" } },
  ar: { site: "الموقع", dashboard: "لوحة التحكم", help: "المساعدة", whatsapp: "WhatsApp", regions: { egypt: "داخل مصر", turkiye: "داخل تركيا", international: "باقي الدول" } },
  tr: { site: "Web sitesi", dashboard: "Panel", help: "Yardım", whatsapp: "WhatsApp", regions: { egypt: "Mısır'da", turkiye: "Türkiye'de", international: "Diğer ülkeler" } },
};

const MIDNIGHT = "#0E0D24";
const IVORY = "#F4EFE6";
const EMBER = "#FF5A1F";
const INK = "#24223A";
const MUTED = "#A9A5BD";
const FONT = `-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Noto Sans Arabic",Tahoma,Arial,sans-serif`;

/** A colour as a picture, which no mail app turns around. */
const solid = (colour: string) => `linear-gradient(${colour},${colour})`;
/**
 * 301.13 Only for Gmail (it turns the page's `<body>` into a `<div>` after a
 * `<u>`): the footer keeps Midnight, and its words, turned around or not, come
 * out light on it (the difference with a black that was turned around with
 * them, then lit onto the band). An inbox that drops styles shows the footer as
 * it turned it: light, with dark words.
 */
const GMAIL_NIGHT =
  `u + .ym .ym-band{background-image:${solid(MIDNIGHT)} !important}` +
  `u + .ym .ym-lit{background:#000000;mix-blend-mode:screen}` +
  `u + .ym .ym-words{background:#000000;mix-blend-mode:difference}` +
  // The numbers' box, darker by what the band adds to it: the same colour as elsewhere.
  `u + .ym .ym-box{background:#0E0E14 !important}`;

/** A web address in what was written, without the mark that ends the sentence or closes the quotes after it. */
const ADDRESS = /(https?:\/\/[^\s<>"'«»“”،؛؟]*[^\s<>"'«»“”،؛؟.,;:!?)])/;
/** The words as HTML: escaped piece by piece, so an address keeps to itself and nothing of the escaping gets into it. */
const lines = (text: string) =>
  text
    .split(ADDRESS)
    .map((part, i) => (i % 2 ? `<a href="${escapeHtml(part)}" style="color:${MIDNIGHT};font-weight:600;text-decoration:underline;word-break:break-word">${escapeHtml(part)}</a>` : escapeHtml(part).replace(/\n/g, "<br>")))
    .join("");
const table = (style: string, rows: string, attributes = `width="100%"`) => `<table role="presentation" ${attributes} cellpadding="0" cellspacing="0" border="0" style="${style}">${rows}</table>`;

export function brandedMail(look: TeamMailLook, mail: { subject: string; text: string; signature: string | null; address: string; quoted: string; /** A new email opens with its subject; an answer goes straight to the words. */ heading: boolean }): string {
  const lang = mailLang(mail.text || mail.signature || "");
  const w = WORDS[lang];
  const dir = lang === "ar" ? "rtl" : "ltr";
  const [start, end] = dir === "rtl" ? ["right", "left"] : ["left", "right"];
  const base = look.base.replace(/\/+$/, "");
  const site = `${base}${localePath(lang, "/")}`;
  const paragraphs = mail.text
    .trim()
    .split(/\n{2,}/)
    .filter((p) => p.trim() !== "")
    .map((p) => `<p dir="${isRtl(p) ? "rtl" : "ltr"}" style="margin:0 0 16px;text-align:${isRtl(p) ? "right" : "left"}">${lines(p)}</p>`)
    .join("");

  const heading =
    mail.heading && mail.subject.trim()
      ? `<h1 dir="${isRtl(mail.subject) ? "rtl" : "ltr"}" style="margin:0 0 18px;font-size:24px;line-height:1.4;font-weight:800;color:${MIDNIGHT};text-align:${isRtl(mail.subject) ? "right" : "left"}">${escapeHtml(mail.subject)}</h1>`
      : "";

  const [name, ...more] = (mail.signature ?? "Yallapp").split("\n");
  const order = regionOrder(lang);
  // The button's number is the one for where this language is read; Arabic is read everywhere.
  const button = look.lines[lang === "tr" ? "turkiye" : "international"];
  const signature = table(
    `background:${IVORY};border-radius:14px`,
    `<tr><td dir="${dir}" style="padding:18px 20px;text-align:${start};font-size:14px;line-height:1.6;color:#5B5870">` +
      `<strong style="font-size:16px;color:${MIDNIGHT}">${escapeHtml(name!)}</strong><br>` +
      (more.length ? `${lines(more.join("\n"))}<br>` : "") +
      `<a href="mailto:${escapeHtml(mail.address)}" dir="ltr" style="color:#5B5870;text-decoration:none;word-break:break-all">${escapeHtml(mail.address)}</a></td>` +
      `<td align="${end}" style="padding:18px ${dir === "rtl" ? "0 18px 20px" : "20px 18px 0"};white-space:nowrap"><a href="${button.url}" style="display:inline-block;background:${MIDNIGHT};color:${IVORY};font-size:14px;font-weight:700;text-decoration:none;padding:12px 20px;border-radius:999px">${w.whatsapp}</a></td></tr>`,
  );

  const link = (href: string, words: string) => `<a href="${href}" style="color:${IVORY};font-size:14px;font-weight:600;text-decoration:none;padding:0 12px;display:inline-block">${words}</a>`;
  // One under the other: three side by side don't fit a phone, and inboxes drop the styles that would fold them.
  const numbers = order
    .map((region, i) => {
      const line = i ? "border-top:1px solid #2F2D4D;" : "";
      return (
        `<tr><td align="${start}" style="${line}padding:12px 0;font-size:13px;color:${MUTED}">${w.regions[region]}</td>` +
        `<td align="${end}" style="${line}padding:12px 0;font-size:14px"><a href="${look.lines[region].url}" dir="ltr" style="color:${IVORY};font-weight:600;text-decoration:none;white-space:nowrap">${escapeHtml(look.lines[region].display)}</a></td></tr>`
      );
    })
    .join("");
  const company = companyLines(lang).map((l) => ltrSpans(escapeHtml(l)));
  const footer =
    `<tr><td align="center" style="padding:28px 12px 20px">${link(site, w.site)}${link(`${base}/dashboard`, w.dashboard)}${link(`${base}${localePath(lang, "/docs")}`, w.help)}</td></tr>` +
    `<tr><td align="center" style="padding:0 20px 24px">${table("background:#1B1A35;border-radius:14px;max-width:380px", `<tr><td style="padding:4px 18px">${table("", numbers, `width="100%" dir="${dir}"`)}</td></tr>`, `class="ym-box" width="100%"`)}</td></tr>` +
    `<tr><td align="center" dir="${dir}" style="padding:0 24px 28px;font-size:11.5px;line-height:1.7;color:${MUTED}"><strong style="color:${IVORY};font-weight:600">${company[0]}</strong><br>${company.slice(1).join("<br>")}</td></tr>`;

  return (
    `<!DOCTYPE html><html lang="${lang}" dir="${dir}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="color-scheme" content="${KEEP_COLOURS}"><meta name="supported-color-schemes" content="${KEEP_COLOURS}"><title>${escapeHtml(mail.subject)}</title><style>:root{color-scheme:${KEEP_COLOURS}}</style><style>${GMAIL_NIGHT}</style></head>` +
    `<body class="ym" style="margin:0;padding:0;background:${IVORY}"><div style="display:none;max-height:0;overflow:hidden">${escapeHtml(oneLine(mail.text, 120))}</div>` +
    table(
      `background:${IVORY};font-family:${FONT.replace(/"/g, "'")}`,
      `<tr><td align="center" style="padding:24px 12px">` +
        table(
          "max-width:600px;background:#FFFFFF;border-radius:20px;overflow:hidden",
          `<tr><td align="center" bgcolor="${MIDNIGHT}" style="background-color:${MIDNIGHT};background-image:${solid(MIDNIGHT)};padding:19px 24px 26px;border-radius:20px 20px 0 0"><a href="${site}" style="text-decoration:none"><img src="${base}/email/yallapp-logo-midnight.png" width="180" height="70" alt="Yallapp" style="display:block;margin:0 auto;border:0;color:${IVORY};font-size:24px;font-weight:700"></a>` +
            `<div style="width:40px;height:4px;border-radius:4px;background-color:${EMBER};background-image:${solid(EMBER)};margin:5px auto 0;font-size:0;line-height:0">&nbsp;</div></td></tr>` +
            `<tr><td dir="${dir}" style="padding:34px 28px 12px;font-size:16px;line-height:1.75;color:${INK};text-align:${start}">${heading}${paragraphs}</td></tr>` +
            `<tr><td style="padding:4px 28px 32px">${signature}</td></tr>` +
            (mail.quoted ? `<tr><td style="padding:0 28px 32px;font-size:14px;line-height:1.6;color:#6E6A85">${mail.quoted}</td></tr>` : "") +
            `<tr><td class="ym-band" bgcolor="${MIDNIGHT}" style="background-color:${MIDNIGHT};border-radius:0 0 20px 20px"><div class="ym-lit"><div class="ym-words">${table("", footer)}</div></div></td></tr>`,
        ) +
        `</td></tr>`,
    ) +
    `</body></html>`
  );
}
