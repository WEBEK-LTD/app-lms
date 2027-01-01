import { LANG_INFO, type Lang } from "@/i18n/config";
import { escapeHtml } from "../../../content/markdown";
import { youTubeId } from "../../../site-editor/document";
import { BACKGROUND_SWATCHES, type Device, type SiteSection } from "../../../site-editor/types";
import { widgetInfo, type WidgetField } from "../../../site-editor/widgets";
import type { AdminContent } from "../types";
import { readText, say, type BuiltIn } from "./site-editor-kit";

/**
 * 326 A draft as it reads, for the phone: each section's words in their
 * order with its pictures, colours and sides. The website's own drawing
 * (plans, screens, the designers' lists) is said in its place, not drawn:
 * that is only on the page itself.
 */

const BUTTON = /^(primary|secondary|primaryCta|secondaryCta|label|button|start|join|download|signIn|getStarted|whatsapp|demo|link|more|open|guide|privacy|contact|app|plans|tryDemo|pricing|seeDemo)$/;
const p = (style: string, text: string, tag = "p") => `<${tag} style="margin:0 0 10px;white-space:pre-line;${style}">${escapeHtml(text)}</${tag}>`;

function fieldHtml(c: AdminContent, f: WidgetField, value: string, type: string, level: string): string {
  if (!value || f.kind === "link" || f.kind === "choice") return "";
  if (f.kind === "image") return `<img src="${escapeHtml(value.startsWith("/") ? c.link(value) : value)}" alt="" style="max-width:100%;border-radius:14px;margin:0 0 10px">`;
  if (f.kind === "video") {
    const id = youTubeId(value);
    return id ? `<img src="https://i.ytimg.com/vi/${id}/hqdefault.jpg" alt="" style="max-width:100%;border-radius:14px;margin:0 0 10px">` : p("opacity:.7;direction:ltr", value);
  }
  if (type === "heading") return p(`font-weight:800;font-size:${level === "h1" ? 30 : level === "h3" ? 20 : 25}px;line-height:1.2`, value, level);
  if (/^(title|headline)$/.test(f.name)) return p("font-weight:800;font-size:24px;line-height:1.2", value, "h2");
  if (/title$/i.test(f.name)) return p("font-weight:800;font-size:18px", value, "h3");
  if (/^(eyebrow|badge|heading)$/.test(f.name)) return p("font-weight:700;font-size:13px;opacity:.75", value);
  if (f.kind === "line" && type !== "text" && BUTTON.test(f.name)) return `<span style="display:inline-block;margin:0 0 10px;margin-inline-end:8px;padding:9px 16px;border-radius:12px;border:1.5px solid currentColor;font-weight:700">${escapeHtml(value)}</span>`;
  return p("", value);
}

export function sectionHtml(c: AdminContent, section: SiteSection, lang: Lang, device: Device, builtIn?: BuiltIn): string {
  const info = widgetInfo(section.type);
  if (!info) return "";
  const s = section.style;
  if (section.type === "spacer") return `<div style="height:${s.height[device]}px"></div>`;
  if (section.type === "divider") return `<hr style="border:0;border-top:1px solid #d8d2c6;margin:16px">`;
  const dark = s.background === "midnight";
  const ground = s.background === "default" ? "transparent" : BACKGROUND_SWATCHES[s.background];
  const texts = info.fields.map((f) => fieldHtml(c, f, readText(section.content, lang, f, builtIn), section.type, s.level)).join("");
  const items = section.items
    .map((item) => {
      const [name, ...rest] = (info.items?.fields ?? []).filter((f) => f.kind === "line" || f.kind === "text").map((f) => readText(item.content, lang, f)).filter(Boolean);
      return name ? `<div style="border:1px solid ${dark ? "#4a4870" : "#e7e2d8"};border-radius:12px;padding:10px 12px;margin:0 0 8px"><b>${escapeHtml(name)}</b>${rest.map((text) => `<div style="white-space:pre-line">${escapeHtml(text)}</div>`).join("")}</div>` : "";
    })
    .join("");
  const data = info.data ? `<div dir="${c.lang === "ar" ? "rtl" : "ltr"}" style="border:1px dashed ${dark ? "#8a87b5" : "#b9b2a3"};border-radius:12px;padding:10px 12px;font-size:13px;opacity:.8">${escapeHtml(say(c, info.data))}</div>` : "";
  return `<section style="background:${ground};color:${dark ? "#f4efe6" : "#0e0d24"};padding:${Math.max(16, s.paddingTop[device])}px 18px ${Math.max(16, s.paddingBottom[device])}px;text-align:${s.align === "center" ? "center" : "start"}">${texts}${items}${data}</section>`;
}

export const pageHtml = (lang: Lang, inside: string): string =>
  `<!doctype html><html lang="${lang}" dir="${LANG_INFO[lang].dir}"><head><meta name="viewport" content="width=device-width"></head><body style="margin:0;background:#f4efe6;color:#0e0d24;font:16px/1.55 sans-serif;overflow-wrap:anywhere">${inside}</body></html>`;
