import { decodeEntities, sanitizeHtml } from "../../../mailing/sanitize";

/**
 * 326 An email's text (bold, italic, underline, links and lists: what the
 * website's box writes as HTML) as a few plain marks the phone types, the
 * same the team knows from announcements: **bold**, *italic*, __underline__,
 * [words](https://…), a line starting with "- ", a blank line between
 * paragraphs. Text with more than that (a colour, a size) is shown and
 * typed as its HTML, so nothing of it is lost.
 */

const isHtml = (text: string) => /^\s*<[a-z]/i.test(text);
const guard = (text: string) => text.replace(/([\\*[\]])/g, "\\$1").replace(/__/g, "\\_\\_");

/** The marks of an email's text, or its HTML when it has more than they can say. */
export function marksOf(html: string): string {
  const clean = sanitizeHtml(html, "inline");
  let out = "";
  let list: { kind: "ul" | "ol"; n: number } | null = null;
  const links: string[] = [];
  for (const [token, close, name, attrs] of clean.matchAll(/<(\/?)([a-z0-9]+)((?:\s[^<>]*)?)>|[^<]+/gi)) {
    if (!name) {
      out += guard(decodeEntities(token.replace(/\s*\n\s*/g, " ")));
      continue;
    }
    const tag = name.toLowerCase();
    const plain = !attrs || /^\s*\/?$/.test(attrs);
    if (tag === "a") {
      if (close) out += `](${links.pop() ?? ""})`;
      else {
        const href = /^\s+href="([^"]*)"\s*$/.exec(attrs ?? "")?.[1];
        if (href === undefined || /[\s()]/.test(href)) return clean;
        links.push(decodeEntities(href));
        out += "[";
      }
      continue;
    }
    if (!plain) return clean;
    if (tag === "b" || tag === "strong") out += "**";
    else if (tag === "i" || tag === "em") out += "*";
    else if (tag === "u") out += "__";
    else if (tag === "br") out += "\n";
    else if (tag === "p") out += close ? "\n\n" : "";
    else if (tag === "ul" || tag === "ol") {
      if (!close && list) return clean;
      list = close ? null : { kind: tag, n: 0 };
      out += close ? "\n" : "\n\n";
    } else if (tag === "li") {
      if (!list) return clean;
      if (!close) out += list.kind === "ul" ? "- " : `${(list.n += 1)}. `;
      else out += "\n";
    } else return clean;
  }
  return out.replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
}

const escape = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function inline(text: string): string {
  let out = "";
  for (let i = 0; i < text.length; ) {
    if (text[i] === "\\" && /[\\*[\]_()-]/.test(text[i + 1] ?? "")) {
      out += escape(text[i + 1]!);
      i += 2;
      continue;
    }
    const link = text[i] === "[" ? /^\[((?:\\.|[^\]\\])*)\]\(([^()\s]+)\)/.exec(text.slice(i)) : null;
    if (link && /^(https?:|mailto:|tel:|\{\{)/i.test(link[2]!)) {
      out += `<a href="${escape(link[2]!).replace(/"/g, "&quot;")}">${inline(link[1]!)}</a>`;
      i += link[0].length;
      continue;
    }
    const mark = (["**", "__", "*"] as const).find((m) => text.startsWith(m, i));
    const end = mark ? closing(text, mark, i + mark.length) : -1;
    if (mark && end > i + mark.length) {
      const tag = { "**": "b", __: "u", "*": "i" }[mark];
      out += `<${tag}>${inline(text.slice(i + mark.length, end))}</${tag}>`;
      i = end + mark.length;
      continue;
    }
    out += escape(text[i]!);
    i += 1;
  }
  return out;
}

/** Where a mark ends: never inside a link or behind a "\". */
function closing(text: string, mark: string, from: number): number {
  for (let i = from; i < text.length; i += 1) {
    if (text[i] === "\\") i += 1;
    else if (text.startsWith(mark, i)) {
      if (mark === "*" && text[i + 1] === "*") i += 1;
      else return i;
    }
  }
  return -1;
}

/** What was typed, as the HTML the email keeps. `before`: its HTML until now, kept as it is when the text didn't change. */
export function htmlOfMarks(text: string, before = ""): string {
  const typed = text.replace(/\r\n?/g, "\n").trim();
  if (before && typed === marksOf(before)) return before;
  if (isHtml(typed)) return sanitizeHtml(typed, "inline");
  const html = typed
    .split(/\n\s*\n/)
    .filter((part) => part.trim())
    .map((part) => {
      const lines = part.split("\n").map((line) => line.trim()).filter(Boolean);
      if (lines.every((line) => /^- /.test(line))) return `<ul>${lines.map((line) => `<li>${inline(line.slice(2))}</li>`).join("")}</ul>`;
      if (lines.every((line) => /^\d+[.)] /.test(line))) return `<ol>${lines.map((line) => `<li>${inline(line.replace(/^\d+[.)] /, ""))}</li>`).join("")}</ol>`;
      return `<p>${lines.map(inline).join("<br>")}</p>`;
    })
    .join("");
  return sanitizeHtml(html, "inline");
}

/** Its first words, for a list. */
export const plainOf = (html: string | null | undefined): string => decodeEntities((html ?? "").replace(/<[^>]*>/g, " ")).replace(/\s+/g, " ").trim();
