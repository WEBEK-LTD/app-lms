import type { CSSProperties, ReactNode } from "react";
import type { Lang } from "@/i18n/config";
import { shownSomewhere, shownText, untranslated, withinDays } from "@/lib/site-editor/document";
import { DEVICES, type SiteDocument, type SiteSection } from "@/lib/site-editor/types";
import { widgetInfo, type WidgetField } from "@/lib/site-editor/widgets";
import { HOME_SECTION_COMPONENTS, homeWords } from "../home-sections";
import { BASIC_WIDGETS, type TextOf } from "./basic";
import { SECTION_WIDGETS, sectionWords } from "./sections";

/**
 * 281 A page made in the site editor, section by section: the same widgets
 * for visitors and in the editor's canvas (app/site-editor-canvas), so what
 * the team edits is what visitors get. For visitors, a section hidden on
 * every device or outside its days isn't sent at all; one hidden on some
 * devices is hidden there by CSS (globals.css, `.se-hide-*`). In the
 * canvas every section shows, marked for the editor, and texts are marked
 * for editing in place.
 */

export interface SiteSectionsProps {
  doc: SiteDocument;
  lang: Lang;
  page: string;
  /** In the editor's canvas. */
  editing?: boolean;
  now?: Date;
}

const px = (n: number) => `${n}px`;

function sectionStyle(section: SiteSection): CSSProperties {
  const { paddingTop: t, paddingBottom: b, height: h } = section.style;
  const vars: Record<string, string> = {};
  const set = (name: string, value: number) => {
    if (value) vars[name] = px(value);
  };
  set("--se-pt-d", t.desktop);
  set("--se-pt-t", t.tablet);
  set("--se-pt-p", t.phone);
  set("--se-pb-d", b.desktop);
  set("--se-pb-t", b.tablet);
  set("--se-pb-p", b.phone);
  if (section.type === "spacer") {
    vars["--se-h-d"] = px(h.desktop);
    vars["--se-h-t"] = px(h.tablet);
    vars["--se-h-p"] = px(h.phone);
  }
  return vars as CSSProperties;
}

function sectionClass(section: SiteSection, editing: boolean): string {
  const { style, advanced } = section;
  const basic = widgetInfo(section.type)?.group === "basic";
  return [
    "se-sec",
    style.background !== "default" ? `se-bg-${style.background}` : "",
    basic && style.align === "center" ? "se-center" : "",
    basic && style.width !== "normal" ? `se-${style.width}` : "",
    // In the canvas every section shows: the editor marks those hidden on the device it shows.
    ...(editing ? [] : DEVICES.filter((d) => !advanced.show[d]).map((d) => `se-hide-${d}`)),
    advanced.motion !== "none" ? `se-motion-${advanced.motion}` : "",
    advanced.className.trim(),
  ]
    .filter(Boolean)
    .join(" ");
}

/** A field's text in a section (or its item), marked in the canvas for editing in place. */
function textOf(content: SiteSection["content"], lang: Lang, editing: boolean, path: string, fields: readonly WidgetField[], defaults?: Record<string, string>): TextOf {
  const v = (field: string) => shownText(content, lang, field, defaults?.[field]).text;
  const w = (field: string): ReactNode => {
    const text = v(field);
    if (!editing) return text;
    const english = shownText(content, lang, field, defaults?.[field]).english;
    // Paragraphs keep their line breaks; one-line fields end with Enter.
    const multi = fields.find((f) => f.name === field)?.kind === "text";
    return (
      <span data-se-field={`${path}${field}`} data-se-multi={multi ? "" : undefined} data-se-english={english ? "" : undefined}>
        {text}
      </span>
    );
  };
  return { v, w };
}

export async function SiteSections({ doc, lang, page, editing = false, now = new Date() }: SiteSectionsProps) {
  const words = page === "home" ? await homeWords(lang) : {};
  // 281 The shared sections' texts in code where a page has none of its own (the contact band's).
  const shared = doc.sections.some((s) => widgetInfo(s.type)?.group === "section") ? await sectionWords(lang) : {};
  return doc.sections.map((section) => {
    const info = widgetInfo(section.type);
    if (!info) return null;
    const outside = !withinDays(section.advanced, now);
    if (!editing && (outside || !shownSomewhere(section))) return null;
    let body: ReactNode = null;
    const Site = HOME_SECTION_COMPONENTS[section.type];
    if (info.group === "site" && Site) {
      const { v, w } = textOf(section.content, lang, editing, "", info.fields, words[section.type]);
      body = <Site lang={lang} w={w} v={v} editing={editing} />;
    } else {
      const Basic = BASIC_WIDGETS[section.type] ?? SECTION_WIDGETS[section.type];
      if (!Basic) return null;
      body = (
        <Basic
          section={section}
          lang={lang}
          editing={editing}
          text={textOf(section.content, lang, editing, "", info.fields, shared[section.type])}
          item={(index) => textOf(section.items[index]?.content ?? {}, lang, editing, `items.${index}.`, info.items?.fields ?? [])}
        />
      );
    }
    const marks = editing
      ? {
          "data-se-id": section.id,
          "data-se-type": section.type,
          "data-se-hidden": DEVICES.filter((d) => !section.advanced.show[d]).join(" ") || undefined,
          "data-se-outside": outside ? "" : undefined,
          "data-se-untranslated": untranslated(section, lang) ? "" : undefined,
        }
      : {};
    return (
      <div key={section.id} id={section.advanced.anchor || undefined} className={sectionClass(section, editing)} style={sectionStyle(section)} {...marks}>
        {body}
      </div>
    );
  });
}
