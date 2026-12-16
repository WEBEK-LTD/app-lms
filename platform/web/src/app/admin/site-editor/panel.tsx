"use client";

import { useState, type ReactNode } from "react";
import { uploadSiteImageAction } from "@/app/actions/site-editor";
import { Icon } from "@/components/icon";
import type { IconName } from "@/components/icon-names";
import { LANG_INFO, type Lang } from "@/i18n/config";
import { canAdd, setImage, setText, updateItems, updateSection } from "@/lib/site-editor/edit";
import { fieldProblem, MAX_SPACE, ownText, SAFE_TOKEN, shownText, untranslated } from "@/lib/site-editor/document";
import { DRAG_TYPE } from "@/lib/site-editor/protocol";
import {
  BACKGROUND_LABELS,
  BACKGROUND_SWATCHES,
  BACKGROUNDS,
  DEVICE_LABELS,
  DEVICES,
  LEVELS,
  MOTION_LABELS,
  MOTIONS,
  type Device,
  type PerDevice,
  type SectionAdvanced,
  type SectionStyle,
  type SiteDocument,
  type SiteSection,
} from "@/lib/site-editor/types";
import { ITEM_ICONS, newSectionId, widgetInfo, widgetsFor, type WidgetField, type WidgetInfo } from "@/lib/site-editor/widgets";

/**
 * 281 The site editor's side panel: the widgets (search, drag onto the page
 * or tap to add), the layers (drag to reorder, hide per device) and, for
 * the selected section, its Content, Style and Advanced settings.
 */

export type EditorDefaults = Record<string, Partial<Record<Lang, Record<string, string>>>>;

export const DEVICE_ICONS: Record<Device, IconName> = { desktop: "computer", tablet: "tablet", phone: "smartphone" };

export interface PanelApi {
  doc: SiteDocument;
  page: string;
  /** The page in words: "Pricing page", or a page template's "Solution page" (281 part 2: the header's and footer's "Header", "Footer"). */
  pageLabel: string;
  lang: Lang;
  device: Device;
  selected: SiteSection | null;
  edit: boolean;
  defaults: EditorDefaults;
  /** A change, kept for undo; changes with the same key a moment apart are one step. */
  change: (doc: SiteDocument, key?: string) => void;
  select: (id: string | null) => void;
  add: (type: string) => void;
  remove: (id: string) => void;
  dropAt: (payload: string, index: number) => void;
  toast: (message: string) => void;
  /** 281 The site's own page, the header or footer (shared by every page), or a page made from scratch. */
  kind?: "page" | "part" | "custom";
  /** 281 Asks to edit the header or the footer (from a page's Layers). */
  openPart?: (part: "header" | "footer") => void;
}

/** A section's name in lists: its widget and the start of its title or text. */
export function sectionLabel(section: SiteSection, lang: Lang, defaults: EditorDefaults): string {
  const info = widgetInfo(section.type);
  const fallback = defaults[section.type]?.[lang];
  const text = ["title", "text", "label", "caption"].map((f) => shownText(section.content, lang, f, fallback?.[f]).text).find(Boolean) ?? "";
  const name = info?.name ?? section.type;
  return text ? `${name} · ${text.replace(/\s+/g, " ").slice(0, 32)}` : name;
}

export function WidgetsPane({ api }: { api: PanelApi }) {
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const all = widgetsFor(api.page).filter((w) => !q || w.name.toLowerCase().includes(q));
  const group = (title: string, list: WidgetInfo[]) =>
    list.length ? (
      <>
        <h3 className="yse-h">{title}</h3>
        <div className="yse-wgrid">
          {list.map((w) => {
            const free = api.edit && canAdd(api.doc, w.type);
            return (
              <button
                key={w.type}
                type="button"
                className="yse-w"
                draggable={free}
                disabled={!free}
                aria-label={`Add ${w.name}`}
                title={!api.edit ? "Your role can't change the website's pages" : free ? `Drag onto the page, or click to add ${w.name}` : "Already on the page"}
                onClick={() => api.add(w.type)}
                onDragStart={(event) => {
                  event.dataTransfer.setData(DRAG_TYPE, `new:${w.type}`);
                  event.dataTransfer.setData("text/plain", w.name);
                  event.dataTransfer.effectAllowed = "copy";
                }}
              >
                <Icon name={w.icon} size={22} />
                {w.name}
              </button>
            );
          })}
        </div>
      </>
    ) : null;
  return (
    <div className="yse-pane">
      <input className="yse-search" type="search" placeholder="Search widgets" aria-label="Search widgets" value={query} onChange={(e) => setQuery(e.target.value)} autoComplete="off" />
      {group("Basic", all.filter((w) => w.group === "basic"))}
      {group(`${api.pageLabel} sections`, all.filter((w) => w.group === "site" && w.pages?.[0] === api.page))}
      {group("From the home page", all.filter((w) => w.group === "site" && w.pages?.[0] === "home" && api.page !== "home"))}
      {/* 281 Part 4: part 3's sections that the product pages can use too. */}
      {group("From other pages", all.filter((w) => w.group === "site" && w.pages?.[0] !== api.page && w.pages?.[0] !== "home"))}
      {/* 281 Part 2: the site's sections for pages made from scratch, and the header's and footer's parts. */}
      {group("Site sections", all.filter((w) => w.group === "section"))}
      {group(`${api.pageLabel} parts`, all.filter((w) => w.group === "part"))}
      {all.length === 0 ? <p className="yse-hint">No widget has that name.</p> : null}
      {api.kind === "part" ? (
        <p className="yse-hint">Click a part to add it after the one you selected last, then put it in its place in Layers. The {api.pageLabel.toLowerCase()} is the same on every page.</p>
      ) : (
        <p className="yse-hint">Drag a widget onto the page, or click it to add it under the section you selected last. The page&apos;s own sections can be on it once; delete one to add it somewhere else.</p>
      )}
    </div>
  );
}

export function LayersPane({ api }: { api: PanelApi }) {
  const [over, setOver] = useState<number | null>(null);
  const drop = (event: React.DragEvent, index: number) => {
    const payload = event.dataTransfer.getData(DRAG_TYPE);
    setOver(null);
    if (!payload) return;
    event.preventDefault();
    api.dropAt(payload, index);
  };
  const dragOver = (event: React.DragEvent, index: number) => {
    if (!api.edit || !Array.from(event.dataTransfer.types).includes(DRAG_TYPE)) return;
    event.preventDefault();
    setOver(index);
  };
  // 281 The header and footer: shared by every page, edited on their own (a click opens them).
  const part = (label: string, key: "header" | "footer") =>
    api.kind === "part" ? null : (
      <div className="yse-layer yse-layer-part" title="Shared by every page: click to edit it on its own">
        <Icon name="lock" size={16} className="yse-faint" />
        <button type="button" className="yse-layer-name" onClick={() => api.openPart?.(key)}>
          <span>{label}</span>
        </button>
        <em>Every page</em>
      </div>
    );
  return (
    <div className="yse-pane">
      <h3 className="yse-h">{api.kind === "part" ? `The ${api.pageLabel.toLowerCase()}, in order` : `${api.pageLabel}, top to bottom`}</h3>
      {part("Header", "header")}
      <ol className="yse-layers" aria-label="Sections" onDragLeave={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setOver(null)}>
        {api.doc.sections.map((section, index) => {
          const info = widgetInfo(section.type);
          const hidden = !section.advanced.show[api.device];
          return (
            <li
              key={section.id}
              className={`yse-layer${api.selected?.id === section.id ? " is-on" : ""}${hidden ? " is-off" : ""}${over === index ? " is-over" : ""}`}
              draggable={api.edit}
              onDragStart={(event) => {
                event.dataTransfer.setData(DRAG_TYPE, `move:${section.id}`);
                event.dataTransfer.effectAllowed = "move";
              }}
              onDragOver={(event) => dragOver(event, index)}
              onDrop={(event) => drop(event, index)}
            >
              <Icon name="drag_indicator" size={16} className="yse-faint yse-grab" />
              <button type="button" className="yse-layer-name" onClick={() => api.select(section.id)} aria-current={api.selected?.id === section.id ? "true" : undefined}>
                <Icon name={info?.icon ?? "widgets"} size={18} />
                <span>{sectionLabel(section, api.lang, api.defaults)}</span>
              </button>
              <button
                type="button"
                className="yse-mini"
                disabled={!api.edit}
                aria-pressed={hidden}
                title={hidden ? `Show on ${DEVICE_LABELS[api.device].toLowerCase()}` : `Hide on ${DEVICE_LABELS[api.device].toLowerCase()}`}
                aria-label={hidden ? `Show ${info?.name ?? "section"} on ${DEVICE_LABELS[api.device].toLowerCase()}` : `Hide ${info?.name ?? "section"} on ${DEVICE_LABELS[api.device].toLowerCase()}`}
                onClick={() => api.change(updateSection(api.doc, section.id, (s) => ({ ...s, advanced: { ...s.advanced, show: { ...s.advanced.show, [api.device]: hidden } } })))}
              >
                <Icon name={hidden ? "visibility_off" : "visibility"} size={17} />
              </button>
            </li>
          );
        })}
        <li className={`yse-layer-end${over === api.doc.sections.length ? " is-over" : ""}`} onDragOver={(event) => dragOver(event, api.doc.sections.length)} onDrop={(event) => drop(event, api.doc.sections.length)} />
      </ol>
      {part("Footer", "footer")}
      <p className="yse-hint">
        {api.kind === "part"
          ? `Drag to reorder. The ${api.pageLabel.toLowerCase()} is the same on every page of the site.`
          : "Drag to reorder, or use the arrows on the page. The header and footer are shared by every page: click one to edit it."}
      </p>
    </div>
  );
}

function Field({ field, value, placeholder, dir, onChange, edit }: { field: WidgetField; value: string; placeholder: string; dir: "ltr" | "rtl"; onChange: (v: string) => void; edit: boolean }) {
  const id = `yse-f-${field.name}`;
  const problem = fieldProblem(field, value);
  const common = { id, value, placeholder, maxLength: field.max, disabled: !edit, "aria-invalid": problem ? true : undefined, "aria-describedby": problem ? `${id}-p` : field.hint ? `${id}-h` : undefined };
  const url = field.kind === "link" || field.kind === "video" || field.kind === "image";
  return (
    <div className="yse-fld">
      <label htmlFor={id}>
        {field.label}
        {url ? <Icon name="link" size={15} className="yse-faint" /> : null}
      </label>
      {field.kind === "choice" ? (
        <select className="yse-f" id={id} value={value} disabled={!edit} onChange={(e) => onChange(e.target.value)}>
          {(field.options ?? []).map(([option, name]) => (
            <option key={option} value={option}>
              {name}
            </option>
          ))}
        </select>
      ) : field.kind === "text" ? (
        <textarea className="yse-f" rows={3} dir={dir} {...common} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <input className="yse-f" dir={url ? "ltr" : dir} inputMode={url ? "url" : undefined} autoComplete="off" {...common} onChange={(e) => onChange(e.target.value)} />
      )}
      {problem ? (
        <span className="yse-bad" id={`${id}-p`}>
          {problem}
        </span>
      ) : field.hint ? (
        <span className="yse-hint yse-hint-tight" id={`${id}-h`}>
          {field.hint}
        </span>
      ) : null}
    </div>
  );
}

export function ImageField({ value, onChange, edit, toast, label = "Image" }: { value: string; onChange: (v: string) => void; edit: boolean; toast: (m: string) => void; label?: string }) {
  const [busy, setBusy] = useState(false);
  return (
    <div className="yse-fld">
      <span className="yse-lbl">{label}</span>
      {value ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="yse-thumb" src={value} alt="" />
      ) : null}
      <label className="yse-add">
        <Icon name="upload" size={18} />
        {busy ? "Uploading…" : value ? "Choose another image" : "Choose an image"}
        <input
          type="file"
          accept="image/png,image/jpeg,image/webp"
          className="sr-only"
          disabled={!edit || busy}
          onChange={async (event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (!file) return;
            setBusy(true);
            const form = new FormData();
            form.set("image", file);
            const result = await uploadSiteImageAction(form).catch(() => ({ ok: false as const, error: "The image couldn't be uploaded. Try again." }));
            setBusy(false);
            if (result.ok) onChange(result.src);
            else toast(result.error);
          }}
        />
      </label>
      <input
        className="yse-f"
        dir="ltr"
        inputMode="url"
        autoComplete="off"
        aria-label="Image address"
        placeholder="Or an https:// address"
        maxLength={500}
        value={value}
        disabled={!edit}
        onChange={(e) => onChange(e.target.value.trim())}
      />
      {value && fieldProblem({ kind: "image", max: 500, label: "Image" }, value) ? <span className="yse-bad">{fieldProblem({ kind: "image", max: 500, label: "Image" }, value)}</span> : null}
      <span className="yse-hint yse-hint-tight">PNG, JPEG or WebP, up to 5 MB. Or drop an image file on it on the page.</span>
    </div>
  );
}

function Seg<T extends string>({ label, options, value, onChange, edit }: { label: string; options: readonly (readonly [T, ReactNode])[]; value: T; onChange: (v: T) => void; edit: boolean }) {
  return (
    <div className="yse-fld">
      <span className="yse-lbl">{label}</span>
      <div className="yse-seg" role="group" aria-label={label}>
        {options.map(([key, text]) => (
          <button key={key} type="button" aria-pressed={value === key} disabled={!edit} onClick={() => onChange(key)}>
            {text}
          </button>
        ))}
      </div>
    </div>
  );
}

function Space({ label, value, device, onChange, edit }: { label: string; value: PerDevice; device: Device; onChange: (v: PerDevice) => void; edit: boolean }) {
  const set = (n: number) => onChange({ ...value, [device]: Math.max(0, Math.min(MAX_SPACE, Math.round(n) || 0)) });
  return (
    <div className="yse-fld">
      <span className="yse-lbl">
        {label}
        <span className="yse-dv" title={`For ${DEVICE_LABELS[device].toLowerCase()}`}>
          <Icon name={DEVICE_ICONS[device]} size={15} />
        </span>
      </span>
      <div className="yse-row">
        <input type="range" min={0} max={MAX_SPACE} step={4} value={value[device]} disabled={!edit} aria-label={label} onChange={(e) => set(Number(e.target.value))} />
        <input className="yse-f yse-num" type="number" min={0} max={MAX_SPACE} value={value[device]} disabled={!edit} aria-label={`${label} in pixels`} onChange={(e) => set(Number(e.target.value))} />
      </div>
    </div>
  );
}

/** 281 A new item's texts: its first field's words ("New link"), and a choice's first option (kept in English). */
function newItemContent(info: WidgetInfo, lang: Lang): SiteSection["content"] {
  const fields = info.items!.fields;
  const first = fields.find((f) => f.kind === "line" || f.kind === "text") ?? fields[0]!;
  const content: SiteSection["content"] = { [lang]: { [first.name]: `New ${info.items!.noun}` } };
  for (const f of fields.filter((f) => f.kind === "choice")) {
    const option = f.options?.find(([v]) => v)?.[0];
    if (option) content.en = { ...(content.en ?? {}), [f.name]: option };
  }
  return content;
}

export function SectionPane({ api, section, tab, setTab }: { api: PanelApi; section: SiteSection; tab: "content" | "style" | "advanced"; setTab: (t: "content" | "style" | "advanced") => void }) {
  const info = widgetInfo(section.type)!;
  const { lang, edit, device } = api;
  const dir = LANG_INFO[lang].dir;
  const builtIn = api.defaults[section.type];
  const site = info.group === "site";
  const style = (patch: Partial<SectionStyle>, key?: string) => api.change(updateSection(api.doc, section.id, (s) => ({ ...s, style: { ...s.style, ...patch } })), key);
  const advanced = (patch: Partial<SectionAdvanced>, key?: string) => api.change(updateSection(api.doc, section.id, (s) => ({ ...s, advanced: { ...s.advanced, ...patch } })), key);
  const text = (path: string, value: string) => api.change(setText(api.doc, section.id, path, lang, value), `text:${section.id}:${path}:${lang}`);
  /** 281 A choice is the same in every language: kept in English. */
  const choice = (path: string, value: string) => api.change(setText(api.doc, section.id, path, "en", value), `text:${section.id}:${path}:en`);
  /** What an empty field shows: the built-in text (the site's own sections, the contact band), else the English one. */
  const placeholder = (content: SiteSection["content"], field: string) => (site || builtIn ? (builtIn?.[lang]?.[field] ?? "") : lang === "en" ? "" : ownText(content, "en", field));
  const items = section.items;
  return (
    <>
      <div className="yse-ehead">
        <button type="button" className="yse-mini" onClick={() => api.select(null)} title="Back to the widgets" aria-label="Back to the widgets">
          <Icon name="arrow_back" size={18} />
        </button>
        <Icon name={info.icon} size={18} />
        <b>{info.name}</b>
        <button type="button" className="yse-mini" disabled={!edit} onClick={() => api.remove(section.id)} title="Delete" aria-label={`Delete ${info.name}`}>
          <Icon name="delete" size={18} />
        </button>
      </div>
      {info.plain ? null : (
      <div className="yse-etabs" role="tablist" aria-label="Settings">
        {(
          [
            ["content", "Content"],
            ["style", "Style"],
            ["advanced", "Advanced"],
          ] as const
        ).map(([key, label]) => (
          <button key={key} type="button" role="tab" aria-selected={tab === key} onClick={() => setTab(key)}>
            {label}
          </button>
        ))}
      </div>
      )}
      <div className="yse-pane" role="tabpanel">
        {tab === "content" || info.plain ? (
          <>
            {info.data ? (
              <div className="yse-lock">
                <Icon name="lock" size={17} />
                <span>{info.data}</span>
              </div>
            ) : null}
            {site && info.fields.length ? <p className="yse-hint yse-hint-top">An empty field shows the site&apos;s own text{info.fromContent || section.type === "homeHero" || section.type === "homeContact" ? " from Admin › Website content" : ""}, in {LANG_INFO[lang].name}.</p> : null}
            {untranslated(section, lang) ? (
              <div className="yse-tr">
                <Icon name="translate" size={17} />
                <span>Some texts aren&apos;t in {LANG_INFO[lang].name} yet, so the page shows the English ones. Type here to translate them.</span>
              </div>
            ) : null}
            {info.fields.map((field) =>
              field.kind === "choice" ? (
                <Field key={field.name} field={field} value={ownText(section.content, "en", field.name)} placeholder="" dir={dir} onChange={(v) => choice(field.name, v)} edit={edit} />
              ) : field.kind === "image" ? (
                <ImageField key={field.name} label={field.label} value={shownText(section.content, lang, field.name).text} onChange={(v) => api.change(setImage(api.doc, section.id, lang, v, field.name))} edit={edit} toast={api.toast} />
              ) : (
                <Field key={field.name} field={field} value={ownText(section.content, lang, field.name)} placeholder={placeholder(section.content, field.name)} dir={dir} onChange={(v) => text(field.name, v)} edit={edit} />
              ),
            )}
            {info.styles.level ? (
              <Seg
                label="Level"
                options={LEVELS.map((l) => [l, l.toUpperCase()] as const)}
                value={section.style.level}
                onChange={(level) => style({ level })}
                edit={edit}
              />
            ) : null}
            {info.items ? (
              <>
                <h3 className="yse-h">{info.items.noun[0]!.toUpperCase() + info.items.noun.slice(1)}s</h3>
                {items.map((item, index) => (
                  <details key={item.id} className="yse-item" open={index === 0}>
                    <summary>
                      <Icon name={(item.icon as IconName) ?? "drag_indicator"} size={16} />
                      <span>{shownText(item.content, lang, info.items!.fields[0]!.name).text || `${info.items!.noun} ${index + 1}`}</span>
                      <button
                        type="button"
                        className="yse-mini"
                        disabled={!edit || index === 0}
                        title="Move up"
                        aria-label="Move up"
                        onClick={(e) => {
                          e.preventDefault();
                          api.change(updateItems(api.doc, section.id, (list) => list.map((it, i) => (i === index - 1 ? list[index]! : i === index ? list[index - 1]! : it))));
                        }}
                      >
                        <Icon name="arrow_upward" size={16} />
                      </button>
                      <button
                        type="button"
                        className="yse-mini"
                        disabled={!edit || items.length >= info.items!.max}
                        title="Duplicate"
                        aria-label="Duplicate"
                        onClick={(e) => {
                          e.preventDefault();
                          api.change(updateItems(api.doc, section.id, (list) => [...list.slice(0, index + 1), { ...structuredClone(item), id: newSectionId() }, ...list.slice(index + 1)]));
                        }}
                      >
                        <Icon name="content_copy" size={16} />
                      </button>
                      <button
                        type="button"
                        className="yse-mini"
                        disabled={!edit}
                        title="Delete"
                        aria-label="Delete"
                        onClick={(e) => {
                          e.preventDefault();
                          api.change(updateItems(api.doc, section.id, (list) => list.filter((_, i) => i !== index)));
                        }}
                      >
                        <Icon name="delete" size={16} />
                      </button>
                    </summary>
                    <div className="yse-item-in">
                      {info.items!.icons ? (
                        <div className="yse-fld">
                          <span className="yse-lbl">Icon</span>
                          <div className="yse-icons" role="group" aria-label="Icon">
                            {(ITEM_ICONS.includes(item.icon as IconName) || !item.icon ? ITEM_ICONS : [item.icon as IconName, ...ITEM_ICONS]).map((name) => (
                              <button
                                key={name}
                                type="button"
                                disabled={!edit}
                                aria-pressed={item.icon === name}
                                title={name.replace(/_/g, " ")}
                                aria-label={name.replace(/_/g, " ")}
                                onClick={() => api.change(updateItems(api.doc, section.id, (list) => list.map((it, i) => (i === index ? { ...it, icon: name } : it))))}
                              >
                                <Icon name={name} size={18} />
                              </button>
                            ))}
                          </div>
                        </div>
                      ) : null}
                      {info.items!.fields.map((field) => (
                        <Field
                          key={field.name}
                          field={{ ...field, name: `${field.name}-${index}` }}
                          value={ownText(item.content, field.kind === "choice" ? "en" : lang, field.name)}
                          placeholder={lang === "en" || field.kind === "choice" ? "" : ownText(item.content, "en", field.name)}
                          dir={dir}
                          onChange={(v) => (field.kind === "choice" ? choice : text)(`items.${index}.${field.name}`, v)}
                          edit={edit}
                        />
                      ))}
                    </div>
                  </details>
                ))}
                <button
                  type="button"
                  className="yse-add"
                  disabled={!edit || items.length >= info.items.max}
                  onClick={() =>
                    api.change(
                      updateItems(api.doc, section.id, (list) => [
                        ...list,
                        { id: newSectionId(), ...(info.items!.icons ? { icon: "star" } : {}), content: newItemContent(info, lang) },
                      ]),
                    )
                  }
                >
                  <Icon name="add" size={18} />
                  Add a {info.items.noun}
                </button>
              </>
            ) : null}
            {!info.fields.length && !info.items ? <p className="yse-hint">Nothing to write here. Its size and look are under Style.</p> : null}
          </>
        ) : null}
        {tab === "style" ? (
          <>
            <div className="yse-fld">
              <span className="yse-lbl">Background</span>
              <div className="yse-sw" role="group" aria-label="Background">
                {BACKGROUNDS.map((bg) => (
                  <button
                    key={bg}
                    type="button"
                    disabled={!edit}
                    aria-pressed={section.style.background === bg}
                    title={BACKGROUND_LABELS[bg]}
                    aria-label={BACKGROUND_LABELS[bg]}
                    className={bg === "default" ? "yse-sw-default" : undefined}
                    style={bg === "default" ? undefined : { background: BACKGROUND_SWATCHES[bg] }}
                    onClick={() => style({ background: bg })}
                  />
                ))}
              </div>
              <span className="yse-hint yse-hint-tight">Only the site&apos;s own colours, so every page stays on brand. Dark mode shows each in its dark shade.</span>
            </div>
            {info.styles.height ? (
              <Space label="Height" value={section.style.height} device={device} onChange={(height) => style({ height }, `height:${section.id}`)} edit={edit} />
            ) : (
              <>
                <Space label={site ? "Extra space above" : "Space above"} value={section.style.paddingTop} device={device} onChange={(paddingTop) => style({ paddingTop }, `pt:${section.id}`)} edit={edit} />
                <Space label={site ? "Extra space below" : "Space below"} value={section.style.paddingBottom} device={device} onChange={(paddingBottom) => style({ paddingBottom }, `pb:${section.id}`)} edit={edit} />
              </>
            )}
            {info.styles.align ? (
              <Seg
                label="Alignment"
                options={[
                  ["start", "Start"],
                  ["center", "Centre"],
                ]}
                value={section.style.align}
                onChange={(align) => style({ align })}
                edit={edit}
              />
            ) : null}
            {info.styles.width ? (
              <Seg
                label="Width"
                options={[
                  ["narrow", "Narrow"],
                  ["normal", "Normal"],
                  ["full", "Full"],
                ]}
                value={section.style.width}
                onChange={(width) => style({ width })}
                edit={edit}
              />
            ) : null}
            <p className="yse-hint">Space is set per device: switch the device at the top to set it for tablets and phones.{site ? " The section keeps its own space; this adds to it." : ""}</p>
          </>
        ) : null}
        {tab === "advanced" ? (
          <>
            <div className="yse-fld">
              <span className="yse-lbl">Show on</span>
              {DEVICES.map((d) => (
                <label key={d} className="yse-chk">
                  <input type="checkbox" checked={section.advanced.show[d]} disabled={!edit} onChange={(e) => advanced({ show: { ...section.advanced.show, [d]: e.target.checked } })} />
                  <Icon name={DEVICE_ICONS[d]} size={17} />
                  {DEVICE_LABELS[d]}
                </label>
              ))}
            </div>
            <div className="yse-fld">
              <label htmlFor="yse-motion">Motion when it comes into view</label>
              <select id="yse-motion" className="yse-f" value={section.advanced.motion} disabled={!edit} onChange={(e) => advanced({ motion: e.target.value as SectionAdvanced["motion"] })}>
                {MOTIONS.map((m) => (
                  <option key={m} value={m}>
                    {MOTION_LABELS[m]}
                  </option>
                ))}
              </select>
              <span className="yse-hint yse-hint-tight">Never for visitors who ask their device for less motion.</span>
            </div>
            <div className="yse-fld">
              <label htmlFor="yse-anchor">Anchor (for links like /#offer)</label>
              <input
                id="yse-anchor"
                className="yse-f"
                dir="ltr"
                value={section.advanced.anchor}
                placeholder="offer"
                maxLength={40}
                disabled={!edit}
                autoComplete="off"
                onChange={(e) => advanced({ anchor: e.target.value.trim().toLowerCase() }, `anchor:${section.id}`)}
              />
              {section.advanced.anchor && !SAFE_TOKEN.test(section.advanced.anchor) ? <span className="yse-bad">Small letters, digits, - and _ only, starting with a letter.</span> : null}
            </div>
            <div className="yse-fld">
              <span className="yse-lbl">Show only between</span>
              <div className="yse-row">
                <input className="yse-f" type="date" aria-label="First day" value={section.advanced.from} max={section.advanced.to || undefined} disabled={!edit} onChange={(e) => advanced({ from: e.target.value })} />
                <input className="yse-f" type="date" aria-label="Last day" value={section.advanced.to} min={section.advanced.from || undefined} disabled={!edit} onChange={(e) => advanced({ to: e.target.value })} />
              </div>
              <span className="yse-hint yse-hint-tight">For offers: the section shows from the first day to the last, Istanbul time. The site shows the change within about five minutes of midnight.</span>
            </div>
            <div className="yse-fld">
              <label htmlFor="yse-class">CSS class</label>
              <input id="yse-class" className="yse-f" dir="ltr" value={section.advanced.className} maxLength={200} disabled={!edit} autoComplete="off" onChange={(e) => advanced({ className: e.target.value }, `class:${section.id}`)} />
              <span className="yse-hint yse-hint-tight">Up to 5 names of the site&apos;s own classes, separated by spaces.</span>
            </div>
          </>
        ) : null}
      </div>
    </>
  );
}
