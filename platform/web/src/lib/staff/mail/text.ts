import sanitizeHtml from "sanitize-html";
import { sha256Hex } from "../../crypto/tokens";

/** 301 The words of an email: what we keep of them, and its HTML made safe to show. */

export const TEXT_MAX = 200_000;
export const HTML_MAX = 400_000;

/** One line without control characters. */
export function oneLine(text: string, max: number): string {
  return text.replace(/[\p{Cc}\p{Zl}\p{Zp}\u202A-\u202E\u2066-\u2069]+/gu, " ").replace(/\s+/g, " ").trim().slice(0, max);
}

/** The message IDs in a header, `<…@…>`, each once, the last 30. */
export function messageIds(header: string): string[] {
  return [...new Set(header.match(/<[^<>\s]{3,900}>/g) ?? [])].slice(-30);
}

export const messageHash = (messageId: string) => sha256Hex(messageId.trim());

/** An HTML email as text, for the list, the search and a reply's quote. */
export function plainOf(html: string): string {
  if (!html.trim()) return "";
  // Never past the next "<": an email of nothing but unclosed tags would keep the minute's job busy for half a minute.
  const lines = html.replace(/<(br|\/p|\/div|\/tr|\/li|\/h[1-6]|\/blockquote)\b[^<>]*>/gi, "$&\n");
  return entities(sanitizeHtml(lines, { allowedTags: [], allowedAttributes: {}, nonTextTags: ["style", "script", "head", "title", "textarea", "option", "noscript"] }))
    .replace(/[ \t\u00a0]+/g, " ")
    .replace(/ ?\n ?/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function entities(text: string): string {
  return text.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&");
}

/** The new part of a reply in one line: what is quoted under it left out. */
export function snippetOf(text: string): string {
  const own: string[] = [];
  for (const line of text.split(/\r?\n/)) {
    if (/^\s*>/.test(line) || /^-{2,}\s*(original|forwarded) message/i.test(line)) break;
    if (/^\s*(on .{5,200} wrote:|في .{5,200} كتب.{0,80}:|.{5,200} tarihinde .{0,200} yazdı:)\s*$/i.test(line)) break;
    own.push(line);
  }
  return oneLine(own.join(" ") || text, 300);
}

export function escapeHtml(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

const COLOUR = [/^#[0-9a-f]{3,8}$/i, /^rgba?\([\d\s.,%]+\)$/i, /^[a-z]{3,25}$/i];
const SIZE = [/^-?[\d.]+(px|em|rem|%|pt)?$/i, /^auto$/i];
const BOX = [/^(-?[\d.]+(px|em|rem|%|pt)?|auto)(\s+(-?[\d.]+(px|em|rem|%|pt)?|auto)){0,3}$/i];
const BORDER = [/^[\w\s.#(),%-]{1,60}$/];

export interface SafeMail {
  html: string;
  /** Remote pictures left out: loading them tells the sender the email was opened. */
  blockedImages: number;
}

/**
 * An email's HTML that is safe to show: only layout and text tags, no
 * scripts, forms, frames, styles that reach outside, or addresses other than
 * web, mail and phone links. Remote pictures are left out unless asked for.
 * The page around it (`mailDocument`) allows nothing else either.
 */
export function safeHtml(html: string, images: boolean): SafeMail {
  let blockedImages = 0;
  const clean = sanitizeHtml(html, {
    allowedTags: ["a", "abbr", "b", "bdi", "bdo", "blockquote", "br", "caption", "center", "code", "col", "colgroup", "dd", "del", "div", "dl", "dt", "em", "font", "h1", "h2", "h3", "h4", "h5", "h6", "hr", "i", "img", "ins", "li", "ol", "p", "pre", "s", "small", "span", "strike", "strong", "sub", "sup", "table", "tbody", "td", "tfoot", "th", "thead", "tr", "u", "ul"],
    allowedAttributes: {
      "*": ["align", "valign", "dir", "lang", "width", "height", "bgcolor", "style"],
      a: ["href", "title"],
      img: ["src", "alt"],
      font: ["color", "size", "face"],
      table: ["border", "cellpadding", "cellspacing"],
      td: ["colspan", "rowspan"],
      th: ["colspan", "rowspan"],
      ol: ["start", "type"],
    },
    allowedStyles: {
      "*": {
        color: COLOUR,
        "background-color": COLOUR,
        "font-size": SIZE,
        "font-weight": [/^(normal|bold|bolder|lighter|[1-9]00)$/i],
        "font-style": [/^(normal|italic)$/i],
        "font-family": [/^[\w\s"',-]{1,200}$/],
        "text-align": [/^(left|right|center|justify|start|end)$/i],
        "text-decoration": [/^(none|underline|line-through)$/i],
        "line-height": SIZE,
        "vertical-align": [/^(top|middle|bottom|baseline)$/i],
        direction: [/^(rtl|ltr)$/i],
        width: SIZE,
        "max-width": SIZE,
        height: SIZE,
        margin: BOX,
        "margin-top": SIZE,
        "margin-bottom": SIZE,
        "margin-left": SIZE,
        "margin-right": SIZE,
        padding: BOX,
        "padding-top": SIZE,
        "padding-bottom": SIZE,
        "padding-left": SIZE,
        "padding-right": SIZE,
        border: BORDER,
        "border-top": BORDER,
        "border-bottom": BORDER,
        "border-left": BORDER,
        "border-right": BORDER,
        "border-radius": SIZE,
        "border-collapse": [/^(collapse|separate)$/i],
        display: [/^(block|inline|inline-block|none|table|table-row|table-cell)$/i],
      },
    },
    allowedSchemes: ["https", "http", "mailto", "tel"],
    allowedSchemesByTag: { img: ["https"] },
    allowProtocolRelative: false,
    nonTextTags: ["style", "script", "head", "title", "textarea", "option", "noscript"],
    transformTags: {
      img: (tagName, attribs) => {
        const src = (attribs.src ?? "").trim();
        if (/^https?:/i.test(src) && !images) {
          blockedImages += 1;
          return { tagName: "span", attribs: {}, text: attribs.alt ? `[${attribs.alt}]` : "" };
        }
        return { tagName, attribs: { ...attribs, src: src.replace(/^http:/i, "https:") } };
      },
    },
    exclusiveFilter: (frame) => frame.tag === "img" && !/^https:/i.test(frame.attribs.src ?? ""),
  });
  return { html: clean, blockedImages };
}

/** The whole page a message is shown in: nothing runs, nothing loads but the pictures asked for. */
export function mailDocument(html: string, options: { images: boolean; rtl: boolean }): string {
  const csp = `default-src 'none'; style-src 'unsafe-inline'; img-src ${options.images ? "https:" : "'none'"}; form-action 'none'; base-uri 'none'`;
  return `<!DOCTYPE html><html dir="${options.rtl ? "rtl" : "ltr"}"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${csp}"><meta name="referrer" content="no-referrer"><meta name="viewport" content="width=device-width, initial-scale=1"><style>html{background:#fff;color:#1a1930}body{margin:0;padding:12px;font:15px/1.6 -apple-system,Roboto,"Segoe UI",sans-serif;overflow-wrap:anywhere}img{max-width:100%;height:auto}table{max-width:100%}blockquote{margin:0 0 0 8px;padding:0 12px;border-inline-start:3px solid #d9d6e4;color:#5b5870}pre{white-space:pre-wrap}</style></head><body>${html}</body></html>`;
}

/** Mostly Arabic, Hebrew or another right-to-left script, by its first letters. */
export function isRtl(text: string): boolean {
  const letters = text.slice(0, 2_000).match(/\p{L}/gu)?.slice(0, 200) ?? [];
  const rtl = letters.filter((l) => /[\u0590-\u08FF\uFB1D-\uFDFF\uFE70-\uFEFC]/.test(l)).length;
  return rtl > letters.length / 2;
}
