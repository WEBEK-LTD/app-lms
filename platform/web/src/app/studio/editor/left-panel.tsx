"use client";

import { useState, type DragEvent } from "react";
import { useDashLang, useDashT } from "@/components/dashboard-i18n";
import { formatList } from "@/i18n/format";
import type { DashKey } from "@/i18n/dashboard";
import type { ItemSource, StudioHeader, StudioNode, StudioPage } from "@/lib/pages/types";
import { ELEMENTS, offeredToShop, type ElementGroup, type ElementInfo, type ElementPreset } from "@/lib/studio/elements";
import type { ShopTypeId } from "@/lib/studio/shop-types";
import type { SectionInfo, TemplateInfo } from "@/lib/studio/sections";
import { holdsChildren } from "@/lib/studio/edit";
import { nodeNameIn } from "@/lib/studio/layer-names";
// 129.21–129.24 The Premium group's maps.
import { PREMIUM_MAPS, type PremiumMapId } from "@/lib/studio/premium-maps";
import { PicturesPanel } from "./pictures-panel";
import { Glyph, STUDIO_COLORS as C, type DragPayload } from "./shared";

/**
 * 103R The editor's left side, as in the approved design: Elements, Ready
 * sections and Templates (with search), and the page's layers as a tree.
 */

export type LeftTab = "elements" | "sections" | "templates" | "pictures";

export interface MyTemplate {
  id: string;
  name: string;
  page: StudioPage;
}

export function elementLabel(t: ReturnType<typeof useDashT>, type: StudioNode["type"], source: ItemSource | null | undefined, preset?: ElementPreset): string {
  // 129 A premium look of an element (a hero slider) has its own name.
  if (preset) return t(`studio.el_${preset}` as DashKey);
  if (type === "items" && source) return t(`studio.el_items_${source}` as DashKey);
  return t(`studio.el_${type}` as DashKey);
}

/**
 * An element's name in the layers (and the inspector's list of a slider's slides): its own name, else its kind, a text's and a button's words with it.
 * 249 #31 A name Studio wrote (a design's group) in the dashboard's language `lang`; the owner's own as written.
 */
export function layerLabel(t: ReturnType<typeof useDashT>, node: StudioNode, lang?: string): string {
  if (node.name && lang) return nodeNameIn(lang, node);
  return node.name ?? node.title ?? (node.type === "button" || node.type === "text" ? `${elementLabel(t, node.type, node.source)} «${(node.text ?? "").slice(0, 24)}»` : elementLabel(t, node.type, node.source));
}

/** Whether an element made for some projects only is offered in this one. */
function offered(e: Pick<ElementInfo, "only" | "shops">, props: { marketplace?: boolean; academy?: boolean; orders?: boolean; trips?: boolean; school?: boolean; store?: boolean; shop?: ShopTypeId | "any" | null }): boolean {
  if (e.only && props[e.only] !== true) return false;
  // 247 A shop type's own element only in its own shops and the general store.
  return offeredToShop(e, props.shop ?? null);
}

export function LeftPanel(props: {
  tab: LeftTab;
  onTab: (tab: LeftTab) => void;
  source: ItemSource | null;
  /** 115.14 A marketplace project: its own sections are offered too. */
  marketplace?: boolean;
  /** 123 An academy: the student's own cards are offered too. */
  academy?: boolean;
  /** 128 A food delivery project or a marketplace: the live order card is offered too. */
  orders?: boolean;
  /** 131 An app that sells products: the flash sale is offered too. */
  store?: boolean;
  /** 247 The shop types whose own elements are offered (lib/studio/shop-types.ts shopElementsOf). */
  shop?: ShopTypeId | "any" | null;
  /** 128 A delivery or ride app: the live card of the person's shipment or ride is offered too. */
  trips?: boolean;
  /** 128 A school: the family's school day (greeting, children, today) is offered too. */
  school?: boolean;
  page: StudioPage | null;
  selectedId: string | null;
  onSelect: (id: string) => void;
  /** 129 With a ready look (a hero slider, a card carousel, a glass card: ElementInfo.preset). */
  onAddElement: (type: StudioNode["type"], preset?: ElementPreset) => void;
  /** 129.21–129.24 A premium map (a map header in one of its premium looks), in the Premium group under Maps. */
  onAddPremiumMap?: (id: PremiumMapId) => void;
  onAddSection: (id: string) => void;
  onUseTemplate: (id: string) => void;
  /** Editor audit 3.3: a picture from the pictures tab, added after what's selected. */
  onAddPicture: (payload: DragPayload) => void;
  /** Editor audit 3.3: hide an element in the app, or lock it on the canvas, from its layer. */
  onLayerChange: (id: string, patch: Partial<StudioNode>) => void;
  onUseMyTemplate: (template: MyTemplate) => void;
  onDeleteMyTemplate: (id: string) => void;
  myTemplates: MyTemplate[];
  /** 103R.7 The project type's own first. */
  sections: readonly SectionInfo[];
  templates: readonly TemplateInfo[];
  onDragStart: (e: DragEvent, payload: DragPayload) => void;
  onLayerDragOver: (e: DragEvent, node: StudioNode) => void;
  onLayerDrop: (e: DragEvent) => void;
  drop: { parentId: string; index: number } | null;
  /** 108.7 The whole designs window, and how many designs it offers. */
  onOpenDesigns: () => void;
  designsCount: number;
}) {
  const t = useDashT();
  const [query, setQuery] = useState("");
  const [folded, setFolded] = useState<Set<string>>(new Set());
  const q = query.trim().toLowerCase();
  // 248 Each tab's word short enough for the four to stay on one line; "Ready sections" is still its name read out.
  const tabs: { id: LeftTab; label: string; name?: string }[] = [
    { id: "elements", label: t("studio.elements") },
    { id: "sections", label: t("studio.sectionsTab"), name: t("studio.sections") },
    { id: "templates", label: t("studio.templates") },
    { id: "pictures", label: t("studio.pictures") },
  ];
  const matches = (label: string, keywords: string) => !q || label.toLowerCase().includes(q) || keywords.includes(q);
  const groups: { id: ElementGroup; label: string }[] = [
    { id: "layout", label: t("studio.groupLayout") },
    { id: "content", label: t("studio.groupContent") },
    { id: "more", label: t("studio.groupMore") },
    // 129 The premium library: one group for the motion & media and the content & commerce elements.
    { id: "premium", label: t("studio.groupPremium") },
    // 228 The product page's elements, bound to the product it is opened on.
    { id: "product", label: t("studio.groupProduct") },
  ];
  // 129.21–129.24 The premium maps the search leaves (none without a way to add them).
  // 249 #37 The ride maps only in a delivery, rides or taxi project (`trips`).
  const premiumMaps = props.onAddPremiumMap ? PREMIUM_MAPS.filter((m) => (!m.only || props[m.only] === true) && matches(t(`studio.pmap_${m.id}` as DashKey), m.keywords)) : [];
  const sections = props.sections.filter((s) => matches(t(`studio.sec_${s.id}` as DashKey), s.id));
  const templates = props.templates.filter((tpl) => matches(t(`studio.tpl_${tpl.id}` as DashKey), tpl.id));

  // 132.56 The search says what it looks through on each tab.
  const searchLabel = t(
    props.tab === "sections" ? "studioKit.searchSections" : props.tab === "templates" ? "studioKit.searchTemplates" : props.tab === "pictures" ? "studioKit.searchPictures" : "studio.searchElements",
  );
  const noResults = (
    <p className="m-0 text-[13px]" style={{ color: "var(--sf-muted)" }} data-studio-no-results="">
      {t("studio.noResults", { query })}
    </p>
  );

  return (
    <aside aria-label={t("studio.elements")} className="studio-left flex min-h-0 flex-col border-line bg-white" style={{ flex: "1 1 260px", maxWidth: 300, minWidth: 240, borderInlineEnd: "1px solid var(--sf-line)" }}>
      <div role="tablist" aria-label={t("studio.elements")} className="flex gap-1 px-3 pt-2.5">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            role="tab"
            type="button"
            aria-selected={props.tab === tab.id}
            aria-label={tab.name}
            title={tab.name}
            onClick={() => props.onTab(tab.id)}
            className="h-[38px] min-w-0 flex-auto border-0 bg-transparent px-1 text-[13px] whitespace-nowrap"
            style={{ borderBottom: `2px solid ${props.tab === tab.id ? "var(--sf-ink)" : "transparent"}`, fontWeight: props.tab === tab.id ? 700 : 400, color: props.tab === tab.id ? "var(--sf-ink)" : "var(--sf-muted)" }}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div className="p-3">
        <label className="flex h-[38px] items-center gap-2 rounded-[10px] px-2.5 text-[13px]" style={{ border: "1px solid var(--sf-line)", color: "var(--sf-muted)" }}>
          <Glyph name="search" size={18} />
          <span className="sr-only">{searchLabel}</span>
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={searchLabel} className="min-w-0 flex-1 border-0 bg-transparent text-[13px] outline-none" />
        </label>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto" data-studio-left-list="">
        {props.tab === "elements"
          ? groups.map((group) => {
              const items = ELEMENTS.filter((e) => offered(e, props) && e.group === group.id && matches(elementLabel(t, e.type, props.source, e.preset), e.keywords));
              // 129.21–129.24 The Premium group also holds the maps in their premium looks, under Maps.
              const maps = group.id === "premium" ? premiumMaps : [];
              if (!items.length && !maps.length) return null;
              return (
                <div key={group.id}>
                  <div className="px-3 text-xs font-bold" style={{ color: "var(--sf-muted)" }}>
                    {group.label}
                  </div>
                  <div className="grid grid-cols-3 gap-2 px-3 pt-2 pb-3">
                    {items.map((e) => (
                      <button
                        key={e.preset ?? e.type}
                        type="button"
                        draggable
                        onDragStart={(ev) => props.onDragStart(ev, { kind: "new", type: e.type, ...(e.preset ? { preset: e.preset } : {}) })}
                        onClick={() => props.onAddElement(e.type, e.preset)}
                        className="studio-tile flex flex-col items-center rounded-[10px] bg-white px-1 py-2.5 text-center text-xs"
                        style={{ border: "1px solid var(--sf-line)", cursor: "grab" }}
                        data-studio-element={e.preset ?? e.type}
                      >
                        <Glyph name={e.icon} size={20} />
                        <span className="mt-1">{elementLabel(t, e.type, props.source, e.preset)}</span>
                      </button>
                    ))}
                  </div>
                  {maps.length ? (
                    <div data-studio-premium-maps="">
                      <div className="px-3 text-[11px] font-bold" style={{ color: "var(--sf-muted)" }}>
                        {t("studio.pmapGroup")}
                      </div>
                      <div className="grid grid-cols-3 gap-2 px-3 pt-2 pb-3">
                        {maps.map((m) => (
                          <button
                            key={m.id}
                            type="button"
                            draggable
                            onDragStart={(ev) => props.onDragStart(ev, { kind: "premium_map", id: m.id })}
                            onClick={() => props.onAddPremiumMap?.(m.id)}
                            className="studio-tile flex flex-col items-center rounded-[10px] bg-white px-1 py-2.5 text-center text-xs"
                            style={{ border: "1px solid var(--sf-line)", cursor: "grab" }}
                            data-studio-premium-map={m.id}
                          >
                            <Glyph name={m.icon} size={20} />
                            <span className="mt-1">{t(`studio.pmap_${m.id}` as DashKey)}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : null}
                </div>
              );
            })
          : null}
        {props.tab === "elements" && q && !ELEMENTS.some((e) => offered(e, props) && matches(elementLabel(t, e.type, props.source, e.preset), e.keywords)) && !premiumMaps.length ? (
          <p className="m-0 px-3 pb-3 text-[13px]" style={{ color: "var(--sf-muted)" }}>
            {t("studio.noResults", { query })}
          </p>
        ) : null}

        {props.tab === "pictures" ? <PicturesPanel query={query} onAdd={props.onAddPicture} onDragStart={props.onDragStart} /> : null}

        {props.tab === "sections" ? (
          <div className="flex flex-col gap-2 px-3 pb-3">
            <p className="m-0 text-[13px]" style={{ color: "var(--sf-muted)" }}>
              {t("studio.sectionsIntro")}
            </p>
            {q && !sections.length ? noResults : null}
            {sections.map((s) => (
              <button
                key={s.id}
                type="button"
                draggable
                onDragStart={(ev) => props.onDragStart(ev, { kind: "section", id: s.id })}
                onClick={() => props.onAddSection(s.id)}
                className="studio-tile flex items-center gap-2.5 rounded-[10px] bg-white px-3 py-2.5 text-start text-[13px] font-semibold"
                style={{ border: "1px solid var(--sf-line)", cursor: "grab" }}
                data-studio-section={s.id}
              >
                <Glyph name={s.icon} size={20} />
                {t(`studio.sec_${s.id}` as DashKey)}
                {s.isNew ? <NewTag label={t("studio.designsTagNew")} /> : null}
              </button>
            ))}
          </div>
        ) : null}

        {props.tab === "templates" ? (
          <div className="flex flex-col gap-2 px-3 pb-3">
            {/* 108.7 Whole designs: every page at once. */}
            <div className="mb-1 flex flex-col gap-1.5 rounded-xl p-2.5" style={{ background: C.ivory, border: "1px solid var(--sf-line)" }}>
              <b className="text-[15px]">{t("studio.designsWhole")}</b>
              <span className="text-xs" style={{ color: "var(--sf-muted)" }}>
                {t("studio.designsWholeHint")}
              </span>
              <button type="button" onClick={props.onOpenDesigns} className="studio-tile flex items-center gap-2 rounded-[10px] bg-white px-3 py-2 text-start text-[13px] font-bold" style={{ border: "1px solid var(--sf-line)" }}>
                <Glyph name="dashboard_customize" size={18} />
                {t("studio.designsSeeAll", { count: props.designsCount })}
              </button>
            </div>
            <p className="m-0 text-[13px]" style={{ color: "var(--sf-muted)" }}>
              {t("studio.templatesIntro")}
            </p>
            {q && !templates.length ? noResults : null}
            {templates.map((tpl) => (
              <button key={tpl.id} type="button" onClick={() => props.onUseTemplate(tpl.id)} className="studio-tile flex items-center gap-2.5 rounded-[10px] bg-white px-3 py-2.5 text-start text-[13px] font-semibold" style={{ border: "1px solid var(--sf-line)" }} data-studio-template={tpl.id}>
                <Glyph name={tpl.icon} size={20} />
                {t(`studio.tpl_${tpl.id}` as DashKey)}
                {tpl.isNew ? <NewTag label={t("studio.designsTagNew")} /> : null}
              </button>
            ))}
            <div className="pt-2 text-xs font-bold" style={{ color: "var(--sf-muted)" }}>
              {t("studio.myTemplates")}
            </div>
            {props.myTemplates.length === 0 ? (
              <p className="m-0 text-[13px]" style={{ color: "var(--sf-muted)" }}>
                {t("studio.noMyTemplates")}
              </p>
            ) : (
              props.myTemplates
                .filter((m) => matches(m.name, ""))
                .map((m) => (
                  <div key={m.id} className="flex items-stretch gap-1.5">
                    <button type="button" onClick={() => props.onUseMyTemplate(m)} className="studio-tile flex min-w-0 flex-1 items-center gap-2.5 rounded-[10px] bg-white px-3 py-2.5 text-start text-[13px] font-semibold" style={{ border: "1px solid var(--sf-line)" }}>
                      <Glyph name="bookmark" size={20} />
                      <span className="truncate">{m.name}</span>
                    </button>
                    <button type="button" aria-label={`${t("studio.delete")}: ${m.name}`} title={t("studio.delete")} onClick={() => props.onDeleteMyTemplate(m.id)} className="flex w-9 flex-none items-center justify-center rounded-[10px] bg-white" style={{ border: "1px solid var(--sf-line)", color: "var(--sf-muted)" }}>
                      <Glyph name="delete" size={18} />
                    </button>
                  </div>
                ))
            )}
          </div>
        ) : null}

      </div>

      {/* The page's layers. 248 Docked under the list, at most about a third of the panel (with its own scroll), so the
          elements, sections or templates above keep most of it on a 720-pixel window. */}
      <div className="flex max-h-[36%] min-h-[96px] flex-none flex-col" data-studio-layers-dock="">
        <div className="flex justify-between px-3 pt-3 pb-1.5 text-xs font-bold" style={{ borderTop: "1px solid var(--sf-line)", color: "var(--sf-muted)" }}>
          <span id="studio-layers">{t("studio.layers")}</span>
          <button
            type="button"
            aria-label={folded.size ? t("studio.expandAll") : t("studio.collapseAll")}
            title={folded.size ? t("studio.expandAll") : t("studio.collapseAll")}
            onClick={() => {
              if (folded.size) setFolded(new Set());
              else if (props.page) {
                const all = new Set<string>();
                const walk = (n: StudioNode) => {
                  if (holdsChildren(n) && n.children?.length) all.add(n.id);
                  n.children?.forEach(walk);
                };
                walk(props.page.body);
                all.add("header");
                setFolded(all);
              }
            }}
            className="border-0 bg-transparent"
            style={{ color: "var(--sf-muted)" }}
          >
            <Glyph name={folded.size ? "unfold_more" : "unfold_less"} size={18} />
          </button>
        </div>
        {props.page ? (
          <ul role="tree" aria-labelledby="studio-layers" className="m-0 flex min-h-0 list-none flex-col gap-0.5 overflow-y-auto px-2 pb-4 text-[13px]" data-studio-layers-list="">
            {props.page.header ? <HeaderLayer header={props.page.header} selected={props.selectedId === "header"} folded={folded.has("header")} onFold={() => toggle("header")} onSelect={() => props.onSelect("header")} /> : null}
            {(props.page.body.children ?? []).map((child) => (
              <Layer key={child.id} node={child} depth={0} {...props} folded={folded} onFold={toggle} />
            ))}
            <li role="treeitem" aria-selected={false} className="flex items-center gap-1.5 rounded-lg px-2 py-1.5">
              <Glyph name="tab" size={16} />
              {t("studio.bottomTabs")}
            </li>
          </ul>
        ) : null}
      </div>
    </aside>
  );

  function toggle(id: string) {
    setFolded((f) => {
      const next = new Set(f);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }
}

function HeaderLayer({ header, selected, folded, onFold, onSelect }: { header: StudioHeader; selected: boolean; folded: boolean; onFold: () => void; onSelect: () => void }) {
  const t = useDashT();
  const lang = useDashLang();
  const buttons = (header.buttons ?? []).filter((b) => b !== "menu");
  return (
    <>
      <li role="treeitem" aria-selected={selected} aria-expanded={!folded} className="flex items-center gap-1.5 rounded-lg px-2 py-1.5" style={selected ? { background: "var(--sf-select-fill)", color: "var(--sf-select-ink)", fontWeight: 700 } : undefined}>
        <button type="button" onClick={onFold} aria-label={folded ? t("studio.expandAll") : t("studio.collapseAll")} className="border-0 bg-transparent p-0" style={{ color: "inherit" }}>
          <Glyph name={folded ? "chevron_left" : "expand_more"} size={16} flip />
        </button>
        <button type="button" onClick={onSelect} className="flex flex-1 items-center gap-1.5 border-0 bg-transparent p-0 text-start" style={{ color: "inherit", fontWeight: "inherit" }}>
          <Glyph name="web_asset" size={16} />
          {/* 249 #X1 By its style's name, never a number. */}
          {t("studio.layerHeader", { style: t(`studio.headerStyle_${header.type}` as DashKey) })}
        </button>
      </li>
      {folded ? null : (
        <>
          <li className="flex items-center gap-1.5 rounded-lg px-2 py-1.5" style={{ marginInlineStart: 22, color: "var(--sf-muted)" }}>
            <Glyph name="image" size={16} />
            {t("studio.layerLogo")}
          </li>
          {buttons.length ? (
            <li className="flex items-center gap-1.5 rounded-lg px-2 py-1.5" style={{ marginInlineStart: 22, color: "var(--sf-muted)" }}>
              <Glyph name="widgets" size={16} />
              {/* 249 #X2 Joined as the dashboard's language joins a list. */}
              {t("studio.layerIcons", { list: formatList(lang, buttons.map((b) => t(`studio.btn_${b}` as DashKey))) })}
            </li>
          ) : null}
        </>
      )}
    </>
  );
}

function Layer(props: {
  node: StudioNode;
  depth: number;
  selectedId: string | null;
  onSelect: (id: string) => void;
  folded: Set<string>;
  onFold: (id: string) => void;
  source: ItemSource | null;
  onDragStart: (e: DragEvent, payload: DragPayload) => void;
  onLayerDragOver: (e: DragEvent, node: StudioNode) => void;
  onLayerDrop: (e: DragEvent) => void;
  drop: { parentId: string; index: number } | null;
  onLayerChange: (id: string, patch: Partial<StudioNode>) => void;
}) {
  const t = useDashT();
  const lang = useDashLang();
  const { node } = props;
  const element = ELEMENTS.find((e) => e.type === node.type);
  const kids = holdsChildren(node) ? (node.children ?? []) : [];
  const folded = props.folded.has(node.id);
  const selected = props.selectedId === node.id;
  const label = layerLabel(t, node, lang);
  return (
    <>
      <li
        role="treeitem"
        aria-selected={selected}
        aria-expanded={kids.length ? !folded : undefined}
        draggable
        onDragStart={(e) => props.onDragStart(e, { kind: "move", id: node.id })}
        onDragOver={(e) => props.onLayerDragOver(e, node)}
        onDrop={props.onLayerDrop}
        data-studio-layer={node.id}
        className="flex items-center gap-1.5 rounded-lg px-2 py-1.5"
        style={{ marginInlineStart: props.depth * 22, ...(selected ? { background: "var(--sf-select-fill)", color: "var(--sf-select-ink)", fontWeight: 700 } : {}) }}
      >
        {kids.length ? (
          <button type="button" onClick={() => props.onFold(node.id)} aria-label={folded ? t("studio.expandAll") : t("studio.collapseAll")} className="border-0 bg-transparent p-0" style={{ color: "inherit" }}>
            <Glyph name={folded ? "chevron_left" : "expand_more"} size={16} flip />
          </button>
        ) : null}
        <button type="button" onClick={() => props.onSelect(node.id)} className="flex min-w-0 flex-1 items-center gap-1.5 border-0 bg-transparent p-0 text-start" style={{ color: "inherit", fontWeight: "inherit" }}>
          <Glyph name={element?.icon ?? "crop_square"} size={16} />
          {/* 248 dir="auto": a name in Latin letters is cut at its end in Arabic too. */}
          <span dir="auto" className="truncate" style={node.hidden ? { opacity: 0.55 } : undefined}>
            {label}
          </span>
        </button>
        {/* Editor audit 3.3: hide it in the app, or lock it on the canvas, right from its layer. */}
        <span className="flex flex-none items-center" data-studio-layer-tools="">
          <button
            type="button"
            aria-pressed={node.locked === true}
            aria-label={`${node.locked ? t("studio.unlockLayer") : t("studio.lockLayer")}: ${label}`}
            title={node.locked ? t("studio.unlockLayer") : t("studio.lockLayer")}
            onClick={() => props.onLayerChange(node.id, { locked: node.locked ? undefined : true })}
            className="flex size-6 items-center justify-center rounded-md border-0 bg-transparent p-0"
            style={{ color: node.locked ? "inherit" : "var(--sf-muted)" }}
          >
            <Glyph name="lock" size={15} />
          </button>
          <button
            type="button"
            aria-pressed={node.hidden === true}
            aria-label={`${node.hidden ? t("studio.showInApp") : t("studio.hideInApp")}: ${label}`}
            title={node.hidden ? t("studio.hiddenInApp") : t("studio.hideInApp")}
            onClick={() => props.onLayerChange(node.id, { hidden: node.hidden ? undefined : true })}
            className="flex size-6 items-center justify-center rounded-md border-0 bg-transparent p-0"
            style={{ color: node.hidden ? "inherit" : "var(--sf-muted)" }}
          >
            <Glyph name={node.hidden ? "visibility_off" : "visibility"} size={15} />
          </button>
        </span>
      </li>
      {folded ? null : kids.map((child) => <Layer key={child.id} {...props} node={child} depth={props.depth + 1} />)}
    </>
  );
}

/** 130.62 "New" beside a template or section added lately, at the row's end. */
export function NewTag({ label }: { label: string }) {
  return (
    <span className="ms-auto flex-none rounded-full px-2 py-px text-[11px] font-bold" style={{ background: "#111111", color: "#E2FF3D" }} data-studio-new="">
      {label}
    </span>
  );
}
