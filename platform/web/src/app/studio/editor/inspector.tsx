"use client";
// 130.20 130.21 Premium chrome: the header's premium style and the system screens' look.
import { HeaderStyleControls, SystemLookControl } from "./premium-chrome-controls";
import type { SystemLook } from "@/lib/studio/premium-chrome";
import { APP_PAGE, PAGE_COLOUR_KEYS, type PageColours } from "@/lib/studio/page-colours";

import Link from "next/link";
import { useId, useState, type CSSProperties, type ReactNode } from "react";
import { useDashLang, useDashT, useKnownText } from "@/components/dashboard-i18n";
import { FontPicker } from "@/components/font-picker";
import { MediaPicker } from "@/components/media-picker";
import type { DashKey } from "@/i18n/dashboard";
import { IconPicker, OwnIcon } from "@/app/dashboard/pages/controls";
import { newBlockId } from "@/lib/pages/defaults";
import type { ScreenOption } from "@/lib/pages/sources";
import type { Pickable } from "@/lib/hosted/pages/pickable";
import {
  ITEMS_SORTS,
  STUDIO_SLIDER_INDICATORS,
  STUDIO_ENTERS,
  STUDIO_MARKET_KINDS,
  STUDIO_MARKET_SECTIONS,
  STUDIO_LEARNING_SECTIONS,
  STUDIO_LIVE_SOURCES,
  // 130 The live cards' premium looks.
  STUDIO_LIVE_STATUS_STYLES,
  STUDIO_SCHOOL_SECTIONS,
  STUDIO_LEARNING_STYLES,
  STUDIO_LEARNING_DAYS,
  STUDIO_MARKET_SORTS,
  STUDIO_MARKET_STYLES,
  STUDIO_MARKET_CARD_FACTS,
  STUDIO_HEADER_BUTTONS,
  STUDIO_HEADER_TYPES,
  STUDIO_LOOPS,
  STUDIO_PRESSES,
  STUDIO_TEXT_STYLES,
  STUDIO_PILL_RADIUS,
  LAYOUT_LIMITS,
  TAB_LABELS,
  type Action,
  type ItemSource,
  type ItemsQuery,
  type LanguageCode,
  type LayoutTab,
  type StudioHeader,
  type StudioMarket,
  type StudioFont,
  type StudioForm,
  type StudioNode,
  type StudioPage,
  type StudioSize,
  type StudioTextStyle,
  type TabBarStyle,
  type TabBarDesign,
  TAB_BAR_DESIGNS,
  type WebPageLook,
  STUDIO_TECH_TYPES,
  STUDIO_PRODUCT_TYPES,
  // 289 A store's boutiques.
  // 311 The store looks' living scenes.
  LOOK_SCENE_COUNT,
  LOOK_SCENES,
  STORE_LOOKS,
  STUDIO_BOUTIQUE_COUNT,
  STUDIO_BOUTIQUE_STYLES,
  STUDIO_GIFT_SENTENCE_PARTS,
  STUDIO_SHOWCASES,
  STUDIO_SHOWCASE_BUTTONS,
} from "@/lib/pages/types";
// 174 The field is in the direction of the language being edited (Arabic right to left, whatever the dashboard's).
import { textIn as listTextIn, withText as withListText } from "@/lib/pages/model";
import { isRtl } from "@/lib/i18n/locales";
import { TextInApp } from "./text-in-app";
import { holdsChildren, placeOf } from "@/lib/studio/edit";
import { elementInfo, newNodeId } from "@/lib/studio/elements";
import { nodeNameIn } from "@/lib/studio/layer-names";
import { followStyle } from "@/lib/studio/text-styles";
import { SCRIM_DEFAULT } from "@/lib/studio/scrim";
import { automaticSize, sizedByHand } from "@/lib/studio/auto-size";
import { forTablet } from "@/lib/studio/tablet";
import { mapTree } from "@/lib/studio/tree";
import { mainScreenButtons } from "@/lib/studio/main-screen";
import { elementLabel } from "./left-panel";
import { RangeField, SidesField } from "./controls";
import { CoverControls, TrackingControls } from "./cover-controls";
// 130 The live cards' premium looks.
import { LiveLookControls } from "./live-look-controls";
// 129 Premium motion & media.
import { BannerControls, BeforeAfterControls, GalleryControls, IndicatorLookControls, SegmentsControls, MarqueeControls, StoriesControls, type PremiumControlsProps } from "./premium-motion-controls";
// 129.11–129.20 The premium elements' options and lists, and a layout's premium card style.
import { PremiumControls, SurfaceControls } from "./premium-controls";
import { TechControls } from "./tech-controls";
import { ProductControls } from "./product-controls";
import { CommerceControls } from "./commerce-controls";
import { CategoryListNote, TemplateDataNote } from "./category-list-note";
import { fromDashboard, isStoryElement, StoriesSourceControls } from "./stories-source-controls";
import { SliderSlides } from "./slider-slides";
import { Glyph } from "./shared";

/**
 * 103R The editor's right side, as in the approved design: the selected
 * element with copy and delete, and its Design, Motion and Data.
 */

export type InspectorTab = "design" | "motion" | "data";

interface Props {
  page: StudioPage;
  node: StudioNode | null;
  /** 181 The story of a stories row picked (its ring clicked on the canvas). */
  story?: number | null;
  /** 181 A story's fields used: its ring is picked on the canvas. */
  onStory?: (index: number) => void;
  headerSelected: boolean;
  /** 109 The bottom tabs selected: they and the bar's look are edited here. */
  tabsSelected: boolean;
  tabs: LayoutTab[];
  tabBar: TabBarStyle | undefined;
  onTabs: (tabs: LayoutTab[]) => void;
  onTabBar: (style: TabBarStyle | undefined) => void;
  parentLabel: string;
  tab: InspectorTab;
  onTab: (tab: InspectorTab) => void;
  onChange: (patch: Partial<StudioNode>) => void;
  /** 159 A change of the width or height of an element of automatic size: the editor asks first, then makes it. */
  onAskByHand: (patch: Partial<StudioNode>) => void;
  /** 159 The selected element back to its automatic size. */
  onBackToAuto: () => void;
  onHeader: (header: StudioHeader | null) => void;
  onPage: (patch: Partial<StudioPage>) => void;
  onCopy: () => void;
  onDelete: () => void;
  /** 189 Selecting another element (a slide of the slider, or what's on it, from the inspector's list of slides). */
  onSelect?: (id: string) => void;
  /** 107.1 Copying, pasting and moving the selected element. */
  tools: {
    onCopy: () => void;
    onCut: () => void;
    onPaste: () => void;
    onCopyStyle: () => void;
    onPasteStyle: () => void;
    onMove: (by: -1 | 1) => void;
    onSelectParent: () => void;
    canPaste: boolean;
    canPasteStyle: boolean;
  };
  onWrap: (type: "row" | "column" | "stack") => void;
  onPlayMotion: () => void;
  onSaveTemplate: (name: string) => Promise<string | null>;
  palette: string[];
  lang: LanguageCode;
  defaultLang: LanguageCode;
  /** 156 The app's languages, and its name (as templates wrote it), for what each language shows of a text. */
  languages?: readonly LanguageCode[];
  appName?: string;
  pages: { slug: string; title: string }[];
  sources: ItemSource[];
  categorySources: ItemSource[];
  screens: ScreenOption[];
  /** 183 The app's main screen (lib/app/kinds.ts `mainScreenOf`): what a page's button with nothing chosen opens. */
  mainScreen?: Action;
  /** 120 The screens a page can be drawn around. */
  pageScreens: { value: string; label: string }[];
  pickable: Pickable;
  fontLabels: { arabicOnly: string; none: string; sample: string; hint?: string };
  /** Editor audit 3.3: the project's text styles, filled in from the defaults. */
  textStyles: Record<StudioTextStyle, StudioFont>;
  /** Editor audit 3.3: editing while the canvas shows a tablet; `changed` when the element has tablet changes. */
  tablet?: { changed: boolean; onReset: () => void };
  /** 130.21 The system screens' look (Studio › Screens), where the project has Studio's screens. */
  system?: { look: SystemLook | null; onLook: (look: SystemLook | null) => void; busy: boolean };
  /** 174.4 The plan leaves motion out of what the app gets: the plans that have it (their names) and where plans are chosen. */
  motionOff?: { plans: string[]; href: string } | null;
  /** 174 The canvas shows dark mode: the dark colours are opened and the light ones said to be light. */
  dark?: boolean;
  /** 258 The project's page colours by day and by night (the look's), each cleared back to the app's own. */
  pageColours?: { value: PageColours; onChange: (key: keyof PageColours, value: string | null) => void };
}

export function Inspector(props: Props) {
  const t = useDashT();
  const { node } = props;
  const source = node?.source ?? null;
  const dashLang = useDashLang();
  // 249 #31 A name Studio wrote (a design's group) in the dashboard's language.
  const title = props.tabsSelected ? t("studio.tabBar") : props.headerSelected ? t("studio.header") : node ? (node.name ? nodeNameIn(dashLang, node, props.appName) : elementLabel(t, node.type, source)) : t("studio.pageBackground");
  // 249 #26 The element's own icon, as its layer has it (a Text's, a List's), not a button's for all.
  const icon = props.tabsSelected ? "tab" : props.headerSelected ? "web_asset" : node ? elementInfo(node.type).icon : "description";
  return (
    <aside aria-label={t("studio.design")} className="flex min-h-0 flex-col bg-white text-[13px]" style={{ flex: "1 1 300px", maxWidth: 330, minWidth: 260, borderInlineStart: "1px solid var(--sf-line)" }}>
      <div className="flex items-center gap-2 px-4 py-3.5" style={{ borderBottom: "1px solid var(--sf-line)" }}>
        <span style={{ color: "#3D63FF" }}>
          <Glyph name={icon} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="truncate text-[15px] font-extrabold">{node && (node.type === "button" || node.type === "text") && !node.name ? `${elementLabel(t, node.type, source)} «${node.text ?? ""}»` : title}</div>
          <div className="text-xs" style={{ color: "var(--sf-muted)" }}>
            {node ? t("studio.inside", { parent: props.parentLabel }) : null}
          </div>
        </div>
        {node && node.id !== props.page.body.id ? (
          <>
            <button type="button" aria-label={t("studio.duplicate")} title={t("studio.duplicate")} onClick={props.onCopy} className="h-8 w-8 rounded-lg border-0 bg-transparent">
              <Glyph name="content_copy" size={18} />
            </button>
            <button type="button" aria-label={t("studio.delete")} title={t("studio.delete")} onClick={props.onDelete} className="h-8 w-8 rounded-lg border-0 bg-transparent">
              <Glyph name="delete" size={18} />
            </button>
          </>
        ) : null}
      </div>
      {node && !props.headerSelected ? <Tools {...props} node={node} /> : null}
      {node && !props.headerSelected ? <CategoryListNote node={node} body={props.page.body} pickable={props.pickable} /> : null}
      {node && !props.headerSelected ? <TemplateDataNote node={node} body={props.page.body} /> : null}
      {/* 189 The slider, a slide of it or anything on a slide: its slides, as in the layers, each to select (the phone shows it). */}
      {node && !props.headerSelected && props.onSelect ? <SliderSlides node={node} body={props.page.body} pickable={props.pickable} onSelect={props.onSelect} /> : null}
      {props.tabsSelected ? (
        <TabsPanel {...props} />
      ) : props.headerSelected ? (
        <HeaderPanel {...props} />
      ) : !node ? (
        <PagePanel {...props} />
      ) : (
        <>
          <div role="tablist" aria-label={title} className="flex gap-1 px-3 pt-2">
            {(["design", "motion", "data"] as const).map((tab) => (
              <button
                key={tab}
                role="tab"
                type="button"
                aria-selected={props.tab === tab}
                onClick={() => props.onTab(tab)}
                className="h-[34px] flex-1 border-0 bg-transparent text-[13px]"
                style={{ borderBottom: `2px solid ${props.tab === tab ? "var(--sf-ink)" : "transparent"}`, fontWeight: props.tab === tab ? 700 : 400, color: props.tab === tab ? "var(--sf-ink)" : "var(--sf-muted)" }}
              >
                {t(`studio.${tab}` as DashKey)}
              </button>
            ))}
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto">
            <div className="flex flex-col gap-3.5 px-4 py-3.5">
              {props.tab === "design" ? <DesignTab {...props} node={node} /> : props.tab === "motion" ? <MotionTab {...props} node={node} /> : <DataTab {...props} node={node} />}
              <SaveTemplate onSave={props.onSaveTemplate} />
            </div>
          </div>
        </>
      )}
    </aside>
  );
}

/** 107.1 Under the element's name: copy, cut and paste it or its style, move it, and go to what holds it. */
function Tools(props: Props & { node: StudioNode }) {
  const t = useDashT();
  const { node, tools } = props;
  const root = node.id === props.page.body.id;
  const place = root ? null : placeOf(props.page.body, node.id);
  const siblings = place?.parent.children?.length ?? 0;
  const text = (label: string, onClick: () => void, disabled = false) => (
    <button type="button" onClick={onClick} disabled={disabled} className="rounded-md bg-white px-2 py-0.5 disabled:opacity-40" style={{ border: "1px solid var(--sf-line)" }}>
      {label}
    </button>
  );
  const glyph = (name: string, label: string, onClick: () => void, disabled = false) => (
    <button type="button" aria-label={label} title={label} onClick={onClick} disabled={disabled} className="flex h-7 w-7 items-center justify-center rounded-md bg-white disabled:opacity-40" style={{ border: "1px solid var(--sf-line)" }}>
      <Glyph name={name} size={16} flip={name === "subdirectory_arrow_left"} />
    </button>
  );
  return (
    <div role="toolbar" aria-label={t("studio.tools")} className="flex flex-wrap items-center gap-1.5 px-4 py-2 text-xs" style={{ borderBottom: "1px solid var(--sf-line)" }}>
      {root ? null : text(t("studio.copy"), tools.onCopy)}
      {root ? null : text(t("studio.cut"), tools.onCut)}
      {text(t("studio.paste"), tools.onPaste, !tools.canPaste)}
      {text(t("studio.copyStyle"), tools.onCopyStyle)}
      {text(t("studio.pasteStyle"), tools.onPasteStyle, !tools.canPasteStyle)}
      {root ? null : (
        <span className="flex gap-1">
          {glyph("arrow_upward", t("studio.moveUp"), () => tools.onMove(-1), (place?.index ?? 0) === 0)}
          {glyph("arrow_downward", t("studio.moveDown"), () => tools.onMove(1), (place?.index ?? 0) >= siblings - 1)}
          {glyph("subdirectory_arrow_left", t("studio.selectParent"), tools.onSelectParent)}
        </span>
      )}
    </div>
  );
}

// Controls ------------------------------------------------------------------

function Heading({ children }: { children: ReactNode }) {
  return (
    <div className="text-xs font-bold" style={{ color: "var(--sf-muted)" }}>
      {children}
    </div>
  );
}

function Rule() {
  return <div className="h-px" style={{ background: "var(--sf-line)" }} />;
}

function Box({ label, children }: { label: string; children: ReactNode }) {
  return (
    // 248 The field's name whole, on two lines if it needs them ("Lowest height"), never cut.
    <label className="flex min-h-[34px] min-w-0 items-center justify-between gap-1 rounded-lg px-2 py-1" style={{ border: "1px solid var(--sf-line)" }}>
      <span className="min-w-0 leading-tight [overflow-wrap:anywhere]" style={{ color: "var(--sf-muted)" }}>
        {label}
      </span>
      {children}
    </label>
  );
}

function NumberIn({ value, onChange, min = 0, max = 4000, label, step = 1, width = 56 }: { value: number | undefined; onChange: (n: number | undefined) => void; min?: number; max?: number; label: string; step?: number; width?: number }) {
  return (
    <input
      type="number"
      dir="ltr"
      aria-label={label}
      value={value ?? ""}
      min={min}
      max={max}
      step={step}
      onChange={(e) => {
        const n = e.target.value === "" ? undefined : Number(e.target.value);
        onChange(n === undefined || Number.isNaN(n) ? undefined : Math.min(max, Math.max(min, n)));
      }}
      className="flex-none border-0 bg-transparent p-0 text-end text-[13px] outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
      style={{ width }}
    />
  );
}

function Segments<T extends string>({ value, options, onChange, label }: { value: T; options: { value: T; label: string }[]; onChange: (v: T) => void; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-1">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          onClick={() => onChange(o.value)}
          className="rounded-md bg-white px-2 py-0.5 text-[13px]"
          style={value === o.value ? { border: "2px solid #3D63FF", color: "var(--sf-select-ink)", fontWeight: 700 } : { border: "1px solid var(--sf-line)" }}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

interface ColorChoice {
  label: string;
  value: string | null | undefined;
  onChange: (hex: string | null) => void;
}

/**
 * Colours as in the design: each one on its line with its swatch and code,
 * and one row of the project's palette below for the line chosen (the
 * first at the start). The chosen swatch again takes the colour off; the
 * last circle opens any colour.
 */
function Colors({ rows, palette }: { rows: ColorChoice[]; palette: string[] }) {
  const t = useDashT();
  const pickId = useId();
  const [index, setIndex] = useState(0);
  const active = rows[Math.min(index, rows.length - 1)]!;
  return (
    <div className="flex flex-col gap-2">
      {rows.map((row, i) => (
        <button
          key={row.label}
          type="button"
          aria-pressed={rows.length > 1 ? row === active : undefined}
          onClick={() => setIndex(i)}
          className="-mx-1.5 flex items-center justify-between rounded-md border-0 bg-transparent px-1.5 py-0.5 text-start"
          style={rows.length > 1 && row === active ? { background: "var(--sf-soft)" } : undefined}
        >
          <span>{row.label}</span>
          <span className="flex items-center gap-2" dir="ltr">
            <span className="inline-block h-[22px] w-[22px] rounded-md" style={{ background: row.value ?? "transparent", border: "1px solid var(--sf-line)" }} />
            <span style={{ color: row.value ? undefined : "var(--sf-muted)" }}>{row.value ?? t("studio.none")}</span>
          </span>
        </button>
      ))}
      <div role="group" aria-label={active.label} className="flex flex-wrap gap-1.5">
        {palette.map((hex) => (
          <button
            key={hex}
            type="button"
            aria-label={hex}
            aria-pressed={active.value === hex}
            onClick={() => active.onChange(active.value === hex ? null : hex)}
            className="h-[26px] w-[26px] rounded-full"
            style={{ background: hex, border: "1px solid var(--sf-line)", outline: active.value === hex ? "2px solid #3D63FF" : undefined, outlineOffset: 2 }}
          />
        ))}
        <label htmlFor={pickId} title={t("studio.addColor")} className="relative flex h-[26px] w-[26px] cursor-pointer items-center justify-center rounded-full" style={{ border: "1px dashed var(--sf-muted)" }}>
          <Glyph name="add" size={16} />
          <input id={pickId} type="color" aria-label={`${active.label}: ${t("studio.addColor")}`} value={active.value ?? "#FFFFFF"} onChange={(e) => active.onChange(e.target.value.toUpperCase())} className="absolute inset-0 cursor-pointer opacity-0" />
        </label>
      </div>
    </div>
  );
}

function SizeControl({ label, value, onChange }: { label: string; value: StudioSize | undefined; onChange: (v: StudioSize | undefined) => void }) {
  const t = useDashT();
  const mode = typeof value === "number" ? "fixed" : (value ?? "auto");
  return (
    <Box label={label}>
      <span className="flex items-center gap-0.5" dir="ltr">
        {typeof value === "number" ? <NumberIn label={label} value={value} width={34} onChange={(n) => onChange(n ?? 0)} /> : null}
        <select
          aria-label={label}
          value={mode}
          onChange={(e) => onChange(e.target.value === "fixed" ? 100 : e.target.value === "auto" ? undefined : (e.target.value as "fill" | "hug"))}
          className="field-sizing-content cursor-pointer appearance-none border-0 bg-transparent p-0 text-end text-[13px] outline-none"
        >
          <option value="auto">{t("studio.auto")}</option>
          <option value="fill">{t("studio.fill")}</option>
          <option value="hug">{t("studio.hug")}</option>
          <option value="fixed">{typeof value === "number" ? "px" : t("studio.fixed")}</option>
        </select>
      </span>
    </Box>
  );
}

/** 159 Whether the element's size is automatic or set by hand, and the way back to automatic. */
function SizeMode({ byHand, onBackToAuto }: { byHand: boolean; onBackToAuto: () => void }) {
  const t = useDashT();
  return (
    <div role="note" className="flex flex-col gap-1.5 rounded-lg p-2.5 text-xs" style={{ background: byHand ? "var(--sf-soft)" : "var(--sf-select-fill)", color: "var(--sf-ink)" }} data-studio-size-mode={byHand ? "hand" : "auto"}>
      <span className="flex items-center gap-1.5 font-bold">
        <Glyph name={byHand ? "pan_tool" : "auto_awesome"} size={16} />
        {t(byHand ? "studio.sizeByHand" : "studio.sizeAuto")}
      </span>
      <span style={{ color: "var(--sf-muted)" }}>{t(byHand ? "studio.sizeByHandHint" : "studio.sizeAutoHint")}</span>
      {byHand ? (
        <button type="button" onClick={onBackToAuto} className="flex h-8 items-center justify-center gap-1.5 rounded-md text-[13px] font-semibold" style={{ border: "1px solid var(--sf-line)", background: "var(--sf-surface)", color: "var(--sf-ink)" }}>
          <Glyph name="auto_awesome" size={16} />
          {t("studio.backToAuto")}
        </button>
      ) : null}
    </div>
  );
}

function Check({ label, checked, onChange }: { label: string; checked: boolean; onChange: (on: boolean) => void }) {
  return (
    <label className="flex items-center gap-1">
      <input type="checkbox" aria-label={label} checked={checked} onChange={(e) => onChange(e.target.checked)} style={{ accentColor: "#1F8A4C" }} />
      {label}
    </label>
  );
}

function SaveTemplate({ onSave }: { onSave: (name: string) => Promise<string | null> }) {
  const t = useDashT();
  const [naming, setNaming] = useState(false);
  const [name, setName] = useState("");
  const [note, setNote] = useState<string | null>(null);
  return naming ? (
    <form
      className="flex flex-col gap-2"
      onSubmit={async (e) => {
        e.preventDefault();
        const problem = await onSave(name.trim());
        setNote(problem ?? t("studio.templateSaved"));
        if (!problem) {
          setNaming(false);
          setName("");
        }
      }}
    >
      <label className="flex flex-col gap-1 font-bold">
        {t("studio.templateName")}
        <input value={name} onChange={(e) => setName(e.target.value)} maxLength={60} required className="h-9 rounded-lg px-2.5 font-normal" style={{ border: "1px solid var(--sf-line)" }} />
      </label>
      <button type="submit" className="h-10 rounded-[10px] border-0 font-bold" style={{ background: "var(--sf-ink)", color: "var(--sf-surface)" }}>
        {t("studio.saveAsTemplate")}
      </button>
    </form>
  ) : (
    <>
      <button
        type="button"
        onClick={() => setNaming(true)}
        className="mt-1 flex h-[42px] items-center justify-center gap-1.5 rounded-[10px] text-[13px] font-bold"
        style={{ border: "1.5px dashed var(--sf-ink)", background: "var(--sf-soft)" }}
      >
        <Glyph name="bookmark_add" size={18} />
        {t("studio.saveAsTemplate")}
      </button>
      {note ? (
        <p role="status" className="m-0 text-xs" style={{ color: "var(--sf-muted)" }}>
          {note}
        </p>
      ) : null}
    </>
  );
}

/** The arrow of a one-line choice, at its end in either direction. */
function Chevron() {
  return (
    <span aria-hidden="true" className="pointer-events-none absolute end-2 top-1/2 flex -translate-y-1/2">
      <span className="material-symbols-rounded" style={{ fontSize: 16 }}>
        expand_more
      </span>
    </span>
  );
}

/**
 * What a tap opens, as in the design: one line ("Opens: Cart") listing the
 * app's screens and pages, a web address, an entry or a course; a second
 * field only for the address, the entry or the course. 152 A store's entry
 * is "A product", picked from the shop's own products: one not chosen, or
 * gone from the shop, opens the shop.
 */
/** 183 The main screen's name in Studio: the tab that opens it ("Shop", "Menu"), else the screen's. */
function mainScreenName(main: Action, tabs: readonly LayoutTab[], screens: readonly ScreenOption[], known: (text: string) => string): string {
  const tab = tabs.find((x) => x.target.type === main.type && x.target.screen === main.screen && x.target.page_slug === main.page_slug);
  if (tab) return known(tab.label);
  const screen = screens.find((x) => x.value === main.screen && !x.alias);
  return known(screen?.label ?? main.screen ?? main.page_slug ?? "");
}

export function TapAction({ id, action, onChange, pages, sources, screens, pickable, main }: { id: string; action: Action | null; onChange: (action: Action | null) => void; pages: { slug: string; title: string }[]; sources: ItemSource[]; screens: ScreenOption[]; pickable: Pickable; main?: { action: Action; tabs: readonly LayoutTab[] } | null }) {
  const t = useDashT();
  const known = useKnownText();
  // 183 A page's button with nothing chosen opens the app's main screen (lib/studio/main-screen.ts), named here.
  const mainScreen = main ? mainScreenName(main.action, main.tabs, screens, known) : null;
  const entrySources = sources.filter((s) => s !== "courses" && s !== "posts");
  // 152 A store's entries are its products.
  const onlyProducts = entrySources.length === 1 && entrySources[0] === "products";
  const product = action?.type === "item" && action.item?.source === "products";
  // 157 The shop opened at one of its categories (a tile's, a ring's, a chip's).
  const categories = sources.includes("products") ? (pickable.categories.products ?? []) : [];
  const atCategory = action?.type === "screen" && action.screen === "search" && action.category_id !== undefined && action.category_id !== null;
  // 162 Build your bouquet (a store's): its shop until the store sets it up.
  const value = !action ? "none" : action.type === "screen" && action.flow === "bouquet" ? "flow:bouquet" : atCategory ? "category" : action.type === "screen" ? `screen:${action.screen ?? ""}` : action.type === "page" ? `page:${action.page_slug ?? ""}` : action.type;
  const bouquet = pickable.commerce !== undefined && screens.some((s) => s.value === "search");
  const opens = (target: string) => t("studio.opens", { target });
  const icon = !action ? "touch_app" : value === "flow:bouquet" ? "local_florist" : action.type === "screen" ? "apps" : action.type === "page" ? "description" : action.type === "url" ? "link" : action.type === "course" ? "school" : action.type === "sign_out" ? "logout" : product ? "shopping_bag" : "category";
  const choose = (v: string) => {
    if (v === "none") onChange(null);
    else if (v === "flow:bouquet") onChange({ type: "screen", screen: "search", flow: "bouquet" });
    else if (v.startsWith("screen:")) onChange({ type: "screen", screen: v.slice(7) as Action["screen"] });
    else if (v.startsWith("page:")) onChange({ type: "page", page_slug: v.slice(5) });
    else if (v === "url") onChange({ type: "url", url: "", open_in: "in_app" });
    // 167 Sign out.
    else if (v === "sign_out") onChange({ type: "sign_out" });
    else if (v === "course") onChange({ type: "course", course_id: Number(pickable.items.courses?.[0]?.id ?? 0) || null });
    else if (v === "category") onChange({ type: "screen", screen: "search", category_id: categories[0]?.id ?? "" });
    else onChange({ type: "item", item: { source: entrySources[0] ?? "products", id: "" } });
  };
  const field = "h-[34px] w-full rounded-lg bg-white px-2.5 text-[13px]";
  const line = { border: "1px solid var(--sf-line)" };
  const entries = action?.type === "item" && action.item ? (pickable.items[action.item.source] ?? []) : [];
  // 152 A product linked before that the list no longer has (gone from the shop): kept, and named by its ID.
  const unlisted = action?.type === "item" && action.item?.id && entries.length > 0 && !entries.some((e) => e.id === action.item!.id) ? action.item.id : null;
  return (
    <div className="flex flex-col gap-2">
      <label className="relative flex items-center">
        <span className="sr-only">{t("studio.whenTapped")}</span>
        <span aria-hidden="true" className="pointer-events-none absolute start-2.5 flex">
          <Glyph name={icon} size={18} />
        </span>
        <select id={id} value={value} onChange={(e) => choose(e.target.value)} className={`${field} cursor-pointer appearance-none ps-9 pe-7`} style={line}>
          <option value="none">{opens(mainScreen ?? t("studio.opensNothing"))}</option>
          <optgroup label={t("studio.tapScreen")}>
            {screens
              .filter((s) => !s.alias || value === `screen:${s.value}`)
              .map((s) => (
                <option key={s.value} value={`screen:${s.value}`}>
                  {opens(known(s.label))}
                </option>
              ))}
            {bouquet || value === "flow:bouquet" ? <option value="flow:bouquet">{opens(t("studio.tapBouquet"))}</option> : null}
          </optgroup>
          {pages.length ? (
            <optgroup label={t("studio.tapPage")}>
              {pages.map((p) => (
                <option key={p.slug} value={`page:${p.slug}`}>
                  {opens(p.title)}
                </option>
              ))}
            </optgroup>
          ) : null}
          <option value="url">{opens(t("studio.tapLink"))}</option>
          {sources.includes("products") ? <option value="category">{opens(t("studio.tapCategory"))}</option> : null}
          {entrySources.length || action?.type === "item" ? <option value="item">{opens(t(onlyProducts || product ? "studio.tapProduct" : "studio.tapItem"))}</option> : null}
          {/* 258 A course to open only when the project has one; a button already opening one keeps it. */}
          {(sources.includes("courses") && (pickable.items.courses?.length ?? 0) > 0) || action?.type === "course" ? <option value="course">{opens(t("studio.tapCourse"))}</option> : null}
          {/* 167 Studio's Sign out element. */}
          <option value="sign_out">{t("studio.tapSignOut")}</option>
        </select>
        <Chevron />
      </label>
      {/* 183 Nothing chosen: the app's main screen, which the owner can change above. */}
      {!action && mainScreen ? (
        <p role="status" className="m-0 text-xs leading-relaxed" style={{ color: "var(--sf-muted)" }} data-main-screen-hint="">
          {t("studio.mainScreenHint")}
        </p>
      ) : null}
      {/* 162 Until the store sets Build your bouquet up, it opens the shop: where to set it up. */}
      {value === "flow:bouquet" && !pickable.commerce?.bouquet ? (
        <p role="status" className="m-0 text-xs leading-relaxed" style={{ color: "var(--sf-muted)" }} data-bouquet-hint="">
          {t("studio.bouquetNotSet")}{" "}
          <Link href="/studio/project/selling?tab=bouquet" className="font-semibold underline">
            {t("studio.bouquetSetUp")}
          </Link>
        </p>
      ) : null}
      {action?.type === "url" ? (
        <>
          <input dir="ltr" type="url" aria-label={t("studio.tapLink")} placeholder="https://" value={action.url ?? ""} onChange={(e) => onChange({ ...action, url: e.target.value })} className={field} style={line} />
          <Check label={t("studio.inBrowser")} checked={action.open_in === "browser"} onChange={(on) => onChange({ ...action, open_in: on ? "browser" : "in_app", ...(on ? { web: undefined } : {}) })} />
          {/* 122 A web page in the app: no address shown, the site's own header and footer hidden, its links kept in. */}
          {action.open_in !== "browser" ? <WebLookControls look={action.web} onChange={(web) => onChange({ ...action, web })} /> : null}
        </>
      ) : null}
      {action?.type === "item" && action.item ? (
        <div className="grid grid-cols-2 gap-2">
          {entrySources.length > 1 ? (
            <select aria-label={t("studio.dataFrom")} value={action.item.source} onChange={(e) => onChange({ type: "item", item: { source: e.target.value as ItemSource, id: "" } })} className={field} style={line}>
              {entrySources.map((s) => (
                <option key={s} value={s}>
                  {t(`studio.el_items_${s}` as DashKey)}
                </option>
              ))}
            </select>
          ) : null}
          {entries.length ? (
            <select aria-label={t(product ? "studio.tapProduct" : "studio.tapItem")} value={action.item.id} onChange={(e) => onChange({ type: "item", item: { ...action.item!, id: e.target.value } })} className={`${field} ${entrySources.length > 1 ? "" : "col-span-2"}`} style={line}>
              <option value="">{t("studio.chooseEntry")}</option>
              {unlisted ? <option value={unlisted}>{t("studio.productNotListed", { id: unlisted })}</option> : null}
              {entries.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.title}
                </option>
              ))}
            </select>
          ) : (
            <input dir="ltr" aria-label={t("studio.entryId")} placeholder={t("studio.entryId")} value={action.item.id} onChange={(e) => onChange({ type: "item", item: { ...action.item!, id: e.target.value.trim() } })} className={`${field} ${entrySources.length > 1 ? "" : "col-span-2"}`} style={line} />
          )}
        </div>
      ) : null}
      {atCategory ? (
        categories.length ? (
          <select aria-label={t("studio.tapCategory")} value={action.category_id ?? ""} onChange={(e) => onChange({ type: "screen", screen: "search", category_id: e.target.value })} className={field} style={line}>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        ) : (
          <span className="text-xs" style={{ color: "var(--sf-muted)" }}>
            {t("studio.noCategoriesYet")}
          </span>
        )
      ) : null}
      {product ? (
        <p data-product-link-hint className="m-0 flex items-start gap-1.5 text-xs" style={{ color: "var(--sf-muted)" }}>
          <Glyph name="storefront" size={16} />
          <span>{t("studio.productLinkHint")}</span>
        </p>
      ) : null}
      {action?.type === "course" ? (
        <select aria-label={t("studio.tapCourse")} value={String(action.course_id ?? "")} onChange={(e) => onChange({ type: "course", course_id: Number(e.target.value) || null })} className={field} style={line}>
          <option value="">{t("studio.chooseEntry")}</option>
          {(pickable.items.courses ?? []).map((c) => (
            <option key={c.id} value={c.id}>
              {c.title}
            </option>
          ))}
        </select>
      ) : null}
    </div>
  );
}

/** 122 How a web page shows in the app (`Action.web`): what to hide of the site, and whether every link stays in. */
function WebLookControls({ look, onChange }: { look: WebPageLook | undefined; onChange: (look: WebPageLook | undefined) => void }) {
  const t = useDashT();
  const set = (patch: Partial<WebPageLook>) => {
    const next: WebPageLook = { ...(look ?? {}), ...patch };
    for (const key of Object.keys(next) as (keyof WebPageLook)[]) if (next[key] === false || next[key] === "" || next[key] === undefined) delete next[key];
    onChange(Object.keys(next).length ? next : undefined);
  };
  return (
    <div className="flex flex-col gap-1.5 rounded-lg p-2.5" style={{ background: "var(--sf-tint, #F6F4FB)" }}>
      <span className="text-xs" style={{ color: "var(--sf-muted)" }}>
        {t("studio.webHint")}
      </span>
      <Check label={t("studio.webHideHeader")} checked={look?.hide_header === true} onChange={(on) => set({ hide_header: on })} />
      <Check label={t("studio.webHideFooter")} checked={look?.hide_footer === true} onChange={(on) => set({ hide_footer: on })} />
      <Check label={t("studio.webLinksInside")} checked={look?.links_inside === true} onChange={(on) => set({ links_inside: on })} />
      <label className="flex flex-col gap-1 text-xs font-bold">
        {t("studio.webHideMore")}
        <input dir="ltr" value={look?.hide ?? ""} maxLength={300} placeholder=".newsletter, #cookie-banner" onChange={(e) => set({ hide: e.target.value })} className="h-[34px] w-full rounded-lg bg-white px-2.5 text-[13px] font-normal" style={{ border: "1px solid var(--sf-line)" }} />
      </label>
    </div>
  );
}

// Tabs ---------------------------------------------------------------------

function textOf(node: StudioNode, lang: LanguageCode, def: LanguageCode): string {
  if (lang === def) return node.text ?? "";
  return (node.translations?.[lang]?.text as string | undefined) ?? "";
}

function withText(node: StudioNode, text: string, lang: LanguageCode, def: LanguageCode): Partial<StudioNode> {
  if (lang === def) return { text };
  const translations = { ...(node.translations ?? {}) };
  translations[lang] = { ...(translations[lang] ?? {}), text };
  return { translations };
}

/** 107.3 A question's or a tab's name, in the language being edited. */
function titleOf(node: StudioNode, lang: LanguageCode, def: LanguageCode): string {
  if (lang === def) return node.title ?? "";
  return (node.translations?.[lang]?.title as string | undefined) ?? "";
}

function withTitle(node: StudioNode, title: string, lang: LanguageCode, def: LanguageCode): Partial<StudioNode> {
  if (lang === def) return { title: title || undefined };
  const translations = { ...(node.translations ?? {}) };
  translations[lang] = { ...(translations[lang] ?? {}), title };
  return { translations };
}

/** 107.3 A moment as the date and time field shows it, in the browser's time zone. */
function localInput(iso: string | null | undefined): string {
  const d = iso ? new Date(iso) : null;
  if (!d || Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** 107.1 The shapes an element can keep, width over height. */
const RATIOS = [
  { key: "1:1", value: 1 },
  { key: "4:3", value: 4 / 3 },
  { key: "3:4", value: 3 / 4 },
  { key: "16:9", value: 16 / 9 },
  { key: "9:16", value: 9 / 16 },
] as const;

function DesignTab(props: Props & { node: StudioNode }) {
  const t = useDashT();
  const { node, onChange } = props;
  // Editor audit 3.3: changing the font by hand leaves the text style.
  const setFont = (patch: StudioFont) => onChange({ font: { ...(node.font ?? {}), ...patch }, text_style: undefined });
  const layout = holdsChildren(node);
  const textual = node.type === "text" || node.type === "button" || node.type === "ratings" || node.type === "search" || node.type === "bullets" || node.type === "countdown" || node.type === "market";
  const alignField = textual ? "text_align" : "self_align";
  const alignValue = textual ? (node.text_align ?? "start") : (node.self_align ?? null);
  // 107.3 A child of an accordion or tabs has a question or a tab name.
  const holder = node.id === props.page.body.id ? null : placeOf(props.page.body, node.id)?.parent;
  const titled = holder?.type === "accordion" || holder?.type === "tabs";
  // 112.4 A list of what was seen lately has its own title, hidden with it.
  const listTitled = (node.type === "items" && (node.recent || !!node.title)) || node.type === "market";
  // 159 Its size is automatic (as the canvas draws it) until the owner says to change it by hand.
  const byHand = sizedByHand(node);
  const sized = byHand ? { width: node.width, height: node.height } : automaticSize(props.tablet ? (mapTree(props.page.body, forTablet) ?? props.page.body) : props.page.body, node.id);
  const resize = (patch: Partial<StudioNode>) => (byHand ? onChange(patch) : props.onAskByHand(patch));
  return (
    <>
      {props.tablet ? (
        <div role="note" className="flex flex-col gap-1.5 rounded-lg p-2.5 text-xs" style={{ background: "var(--sf-select-fill)", color: "var(--sf-ink)" }}>
          <span className="flex items-center gap-1.5 font-bold">
            <Glyph name="tablet" size={16} />
            {t("studio.tabletEditing")}
          </span>
          <span style={{ color: "var(--sf-muted)" }}>{t("studio.tabletHint")}</span>
          {props.tablet.changed ? (
            <button type="button" onClick={props.tablet.onReset} className="h-7 self-start rounded-md bg-white px-2 font-semibold" style={{ border: "1px solid var(--sf-line)" }}>
              {t("studio.tabletReset")}
            </button>
          ) : null}
        </div>
      ) : null}
      {titled || listTitled ? (
        <label className="flex flex-col gap-1 font-bold">
          {t(listTitled && !titled ? "studio.listTitleLabel" : "studio.itemTitle")}
          <input value={titleOf(node, props.lang, props.defaultLang)} maxLength={120} onChange={(e) => onChange(withTitle(node, e.target.value, props.lang, props.defaultLang))} placeholder={props.lang === props.defaultLang ? undefined : (node.title ?? "")} className="h-9 rounded-lg px-2.5 font-normal" style={{ border: "1px solid var(--sf-line)" }} />
          <span className="text-xs font-normal" style={{ color: "var(--sf-muted)" }}>
            {t(node.type === "market" ? "studio.marketTitleHint" : listTitled && !titled ? "studio.recentHint" : "studio.itemTitleHint")}
          </span>
        </label>
      ) : null}
      {titled || listTitled ? <TextInApp value={node} field="title" lang={props.lang} defaultLang={props.defaultLang} languages={props.languages} appName={props.appName} /> : null}
      {node.type === "countdown" ? (
        <label className="flex flex-col gap-1 font-bold">
          {t("studio.endsAt")}
          <input type="datetime-local" dir="ltr" value={localInput(node.ends_at)} onChange={(e) => e.target.value && onChange({ ends_at: new Date(e.target.value).toISOString() })} className="h-9 rounded-lg px-2.5 font-normal" style={{ border: "1px solid var(--sf-line)" }} />
        </label>
      ) : null}
      {textual && node.type !== "bullets" && node.type !== "countdown" ? (
        <label className="flex flex-col gap-1 font-bold">
          {t("studio.text")}
          <textarea value={textOf(node, props.lang, props.defaultLang)} onChange={(e) => onChange(withText(node, e.target.value, props.lang, props.defaultLang))} rows={node.type === "text" ? 3 : 1} maxLength={2000} placeholder={node.type === "text" ? undefined : node.text ?? ""} dir={isRtl(props.lang) ? "rtl" : "ltr"} className="rounded-lg px-2.5 py-1.5 font-normal" style={{ border: "1px solid var(--sf-line)" }} data-studio-text="" />
        </label>
      ) : null}
      {/* 156 What the app's other languages show of these words (outside the label: the field keeps its name). */}
      {textual && node.type !== "bullets" && node.type !== "countdown" ? <TextInApp value={node} field="text" lang={props.lang} defaultLang={props.defaultLang} languages={props.languages} appName={props.appName} /> : null}
      {/* 130.11 A greeting's own words ({name} the person's first name) and its words without a name. */}
      {node.type === "greeting" ? (
        <div className="flex flex-col gap-2" data-greeting-words="">
          <label className="flex flex-col gap-1 font-bold">
            {t("studio.greetingWords")}
            <input value={textOf(node, props.lang, props.defaultLang)} maxLength={200} onChange={(e) => onChange(withText(node, e.target.value, props.lang, props.defaultLang))} className="h-9 rounded-lg px-2.5 font-normal" style={{ border: "1px solid var(--sf-line)" }} />
            <span className="text-xs font-normal" style={{ color: "var(--sf-muted)" }}>
              {t("studio.greetingWordsHint", { name: "{name}" })}
            </span>
          </label>
          <label className="flex flex-col gap-1 font-bold">
            {t("studio.greetingAlone")}
            <input value={titleOf(node, props.lang, props.defaultLang)} maxLength={120} onChange={(e) => onChange(withTitle(node, e.target.value, props.lang, props.defaultLang))} className="h-9 rounded-lg px-2.5 font-normal" style={{ border: "1px solid var(--sf-line)" }} />
            <span className="text-xs font-normal" style={{ color: "var(--sf-muted)" }}>
              {t("studio.greetingAloneHint")}
            </span>
          </label>
        </div>
      ) : null}
      {node.type === "bullets" || node.type === "countdown" ? (
        <label className="flex flex-col gap-1 font-bold">
          {t(node.type === "bullets" ? "studio.bulletLines" : "studio.endedText")}
          <textarea value={textOf(node, props.lang, props.defaultLang)} onChange={(e) => onChange(withText(node, e.target.value, props.lang, props.defaultLang))} rows={node.type === "bullets" ? 4 : 2} maxLength={2000} dir={isRtl(props.lang) ? "rtl" : "ltr"} className="rounded-lg px-2.5 py-1.5 font-normal" style={{ border: "1px solid var(--sf-line)" }} data-studio-text="" />
          {node.type === "countdown" ? (
            <span className="text-xs font-normal" style={{ color: "var(--sf-muted)" }}>
              {t("studio.endedTextHint")}
            </span>
          ) : null}
        </label>
      ) : null}
      {node.type === "bullets" ? (
        <div className="flex flex-col gap-2">
          <IconPicker id={`icon-${node.id}`} label={t("studio.bulletIcon")} value={node.icon ?? "check_circle"} onChange={(icon) => onChange({ icon: icon ?? undefined })} />
          <RangeField label={t("studio.iconSize")} value={node.icon_size ?? 20} min={12} max={96} step={2} unit="px" fallback={20} presets={[{ value: 16 }, { value: 24 }, { value: 32 }, { value: 48 }]} onChange={(icon_size) => onChange({ icon_size })} />
        </div>
      ) : null}
      {node.type === "image" ? (
        <div className="flex flex-col gap-2">
          <Heading>{t("studio.picture")}</Heading>
          <div className="flex items-center gap-2">
            {/* 258 An Image always has its picture: replaced here, or the element deleted. */}
            <MediaPicker kind="image" share library onPick={(url) => onChange({ image_url: url })} label={t("studio.choosePicture")} />
          </div>
          <Segments label={t("studio.fit")} value={node.fit ?? "cover"} onChange={(fit) => onChange({ fit })} options={[{ value: "cover", label: t("studio.fitCover") }, { value: "contain", label: t("studio.fitContain") }]} />
        </div>
      ) : null}
      {node.type === "icon" || node.type === "button" || node.type === "live_status" ? (
        <div className="flex flex-col gap-2">
          <IconPicker id={`icon-${node.id}`} label={t("studio.icon")} value={node.icon ?? null} optional={node.type !== "icon"} onChange={(icon) => onChange({ icon: icon ?? undefined })} />
          {node.icon && node.type !== "live_status" ? <RangeField label={t("studio.iconSize")} value={node.icon_size ?? 24} min={12} max={96} step={2} unit="px" fallback={24} presets={[{ value: 16 }, { value: 24 }, { value: 32 }, { value: 48 }]} onChange={(icon_size) => onChange({ icon_size })} /> : null}
          {/* 258 An arrow that points onwards, turned round right to left. */}
          {node.type === "icon" ? <Check label={t("studio.iconMirror")} checked={Boolean(node.mirror)} onChange={(on) => onChange({ mirror: on || undefined })} /> : null}
          {node.type === "button" && node.icon ? (
            <Segments label={t("studio.icon")} value={node.icon_position ?? "end"} onChange={(icon_position) => onChange({ icon_position })} options={[{ value: "start", label: t("studio.iconStart") }, { value: "end", label: t("studio.iconEnd") }]} />
          ) : null}
        </div>
      ) : null}
      {node.type === "video" ? (
        <label className="flex flex-col gap-1 font-bold">
          {t("studio.videoUrl")}
          <input dir="ltr" type="url" value={node.video_url ?? ""} onChange={(e) => onChange({ video_url: e.target.value || null })} className="h-9 rounded-lg px-2.5 font-normal" style={{ border: "1px solid var(--sf-line)" }} />
          <Check label={t("studio.autoplay")} checked={Boolean(node.autoplay)} onChange={(autoplay) => onChange({ autoplay: autoplay || undefined })} />
        </label>
      ) : null}
      {node.type === "map" ? (
        <div className="flex flex-col gap-2">
          <Heading>{t("studio.mapPlace")}</Heading>
          <div className="grid grid-cols-2 gap-2">
            <Box label={t("studio.lat")}>
              <NumberIn label={t("studio.lat")} value={node.map?.lat} min={-90} max={90} step={0.0001} onChange={(lat) => onChange({ map: { ...(node.map ?? { lat: 0, lng: 0 }), lat: lat ?? 0 } })} />
            </Box>
            <Box label={t("studio.lng")}>
              <NumberIn label={t("studio.lng")} value={node.map?.lng} min={-180} max={180} step={0.0001} onChange={(lng) => onChange({ map: { ...(node.map ?? { lat: 0, lng: 0 }), lng: lng ?? 0 } })} />
            </Box>
          </div>
          <input aria-label={t("studio.mapLabel")} placeholder={t("studio.mapLabel")} value={node.map?.label ?? ""} onChange={(e) => onChange({ map: { ...(node.map ?? { lat: 0, lng: 0 }), label: e.target.value || null } })} className="h-9 rounded-lg px-2.5" style={{ border: "1px solid var(--sf-line)" }} />
        </div>
      ) : null}
      {node.type === "ratings" ? <RangeField label={t("studio.stars")} value={node.rating ?? 5} min={0} max={5} step={0.5} unit="★" fallback={5} onChange={(rating) => onChange({ rating })} /> : null}
      {node.type === "form" ? <FormEditor node={node} onChange={onChange} lang={props.lang} defaultLang={props.defaultLang} /> : null}
      {node.type === "slider" ? (
        <div className="flex flex-col gap-2">
          <Segments
            label={t("studio.perView")}
            value={String(node.per_view ?? 1)}
            onChange={(v) => onChange({ per_view: Number(v) })}
            options={["1", "1.2", "2", "2.5", "3"].map((v) => ({ value: v, label: v }))}
          />
          <Check label={t("studio.autoplay")} checked={Boolean(node.autoplay)} onChange={(autoplay) => onChange({ autoplay: autoplay || undefined })} />
          {node.autoplay ? <RangeField label={t("studio.interval")} value={node.interval_ms ?? 4000} scale={1000} min={2} max={15} unit={t("studio.unitSeconds")} fallback={4000} onChange={(interval_ms) => onChange({ interval_ms })} /> : null}
          <Check label={t("studio.dots")} checked={node.dots !== false} onChange={(dots) => onChange({ dots: dots ? undefined : false })} />
          {node.dots !== false ? (
            <Segments
              label={t("studio.indicator")}
              value={node.indicator ?? "dots"}
              onChange={(indicator) => onChange({ indicator: indicator === "dots" ? undefined : indicator })}
              options={STUDIO_SLIDER_INDICATORS.map((v) => ({ value: v, label: t(`studio.indicator_${v}` as DashKey) }))}
            />
          ) : null}
          {/* 129.1 The open slide's photo zooming slowly; where the indicator sits, its colour and a count. */}
          <Check label={t("studio.kenBurns")} checked={Boolean(node.ken_burns)} onChange={(on) => onChange({ ken_burns: on || undefined })} />
          <IndicatorLookControls {...premiumProps(props, node)} />
          {node.children?.length ? <SlidesControl node={node} onChange={onChange} /> : null}
        </div>
      ) : null}
      {node.type === "market" ? <MarketControls node={node} onChange={onChange} /> : null}
      {node.type === "learning" ? <LearningControls node={node} onChange={onChange} lang={props.lang} defaultLang={props.defaultLang} /> : null}
      {node.type === "live_status" ? <LiveStatusControls node={node} onChange={onChange} /> : null}
      {node.type === "photo_hero" || node.type === "map_header" ? <CoverControls node={node} onChange={onChange} /> : null}
      {/* 128 The shade over a photo hero's photo, as over any picture. */}
      {node.type === "photo_hero" || node.type === "video_hero" || node.type === "parallax_banner" ? (
        <div className="flex flex-col gap-2">
          <ScrimFields node={node} onChange={onChange} palette={props.palette} />
        </div>
      ) : null}
      {node.type === "tracking" ? <TrackingControls node={node} onChange={onChange} /> : null}
      {/* 129 Premium motion & media. */}
      {/* 165 Where a story element's stories come from: Dashboard › Stories, or as designed here. */}
      {isStoryElement(node, props.page.body) ? <StoriesSourceControls node={node} body={props.page.body} pickable={props.pickable} onChange={onChange} /> : null}
      {/* 165 The rings' own stories while they follow this design: from Dashboard › Stories only once saved there. */}
      {node.type === "stories" && (!fromDashboard(node, props.page.body) || !props.pickable.storiesSaved) ? <StoriesControls {...premiumProps(props, node)} story={props.story ?? null} onStory={props.onStory} /> : null}
      {node.type === "marquee" ? <MarqueeControls {...premiumProps(props, node)} /> : null}
      {node.type === "video_hero" || node.type === "parallax_banner" ? <BannerControls {...premiumProps(props, node)} /> : null}
      {node.type === "gallery" ? <GalleryControls {...premiumProps(props, node)} /> : null}
      {node.type === "before_after" ? <BeforeAfterControls {...premiumProps(props, node)} /> : null}
      {node.type === "segments" ? <SegmentsControls {...premiumProps(props, node)} /> : null}
      {/* 129.1 A photo growing slowly, again and again. */}
      {node.type === "photo_hero" || node.type === "image" || node.type === "video_hero" || node.type === "parallax_banner" ? <Check label={t("studio.pmKenBurnsLoop")} checked={Boolean(node.ken_burns)} onChange={(on) => onChange({ ken_burns: on || undefined })} /> : null}
      {/* 130.61 The photo in black and white. */}
      {node.type === "image" ? <Check label={t("studio.cutout")} checked={Boolean(node.cutout)} onChange={(on) => onChange({ cutout: on || undefined })} /> : null}
      {node.type === "photo_hero" || node.type === "image" || node.type === "parallax_banner" ? <Check label={t("studio.toneMono")} checked={node.tone === "mono"} onChange={(on) => onChange({ tone: on ? "mono" : undefined })} /> : null}
      {node.type === "school" ? <SchoolControls node={node} onChange={onChange} /> : null}
      {/* 129.11–129.20 The premium elements, and (129.18) any layout's premium card style. */}
      <PremiumControls
        node={node}
        onChange={onChange}
        lang={props.lang}
        defaultLang={props.defaultLang}
        languages={props.languages}
        appName={props.appName}
        pickable={props.pickable}
        actionFor={(id, action, change) => <TapAction id={id} action={action} onChange={change} pages={props.pages} sources={props.sources} screens={props.screens} pickable={props.pickable} />}
      />
      {layout ? <SurfaceControls node={node} onChange={onChange} /> : null}
      {/* 131 The flash sale's, the coupon's and the sale badge's options. */}
      {node.type === "flash_sale" || node.type === "coupon" ? <CommerceControls node={node} onChange={onChange} pickable={props.pickable} /> : null}
      {/* 289 The store's boutiques: its title, how they show and how many. */}
      {node.type === "boutiques" ? (
        <div className="flex flex-col gap-2" data-boutiques-controls="">
          <label className="flex flex-col gap-1 font-bold">
            {t("studio.boutiquesTitle")}
            <input value={textOf(node, props.lang, props.defaultLang)} maxLength={120} onChange={(e) => onChange(withText(node, e.target.value, props.lang, props.defaultLang))} placeholder={props.lang === props.defaultLang ? t("studio.boutiquesTitleHint") : (node.text ?? "")} className="h-9 rounded-lg px-2.5 font-normal" style={{ border: "1px solid var(--sf-line)" }} />
          </label>
          <TextInApp value={node} field="text" lang={props.lang} defaultLang={props.defaultLang} languages={props.languages} appName={props.appName} />
          <label className="flex flex-col gap-1 font-bold">
            {t("studio.boutiquesStyle")}
            <select value={node.boutiques?.style ?? "rail"} onChange={(e) => onChange({ boutiques: { ...(node.boutiques ?? {}), style: e.target.value as (typeof STUDIO_BOUTIQUE_STYLES)[number] } })} className="h-9 rounded-lg px-1.5 font-normal" style={{ border: "1px solid var(--sf-line)" }}>
              {STUDIO_BOUTIQUE_STYLES.map((style) => (
                <option key={style} value={style}>
                  {t(`studio.boutiquesStyle_${style}`)}
                </option>
              ))}
            </select>
          </label>
          <RangeField label={t("studio.howMany")} value={node.boutiques?.count ?? STUDIO_BOUTIQUE_COUNT.default} min={STUDIO_BOUTIQUE_COUNT.min} max={STUDIO_BOUTIQUE_COUNT.max} unit={t("studio.boutiquesUnit")} onChange={(count) => onChange({ boutiques: { ...(node.boutiques ?? {}), count } })} />
          <span className="text-xs font-normal" style={{ color: "var(--sf-muted)" }}>
            {t("studio.boutiquesHint")}
          </span>
        </div>
      ) : null}
      {/* 289.15 The shop's spin wheel: its title; the wheel itself is set up in Store › Spin wheel. */}
      {node.type === "spin_wheel" ? (
        <div className="flex flex-col gap-2" data-spin-wheel-controls="">
          <label className="flex flex-col gap-1 font-bold">
            {t("studio.spinWheelTitle")}
            <input value={textOf(node, props.lang, props.defaultLang)} maxLength={120} onChange={(e) => onChange(withText(node, e.target.value, props.lang, props.defaultLang))} placeholder={props.lang === props.defaultLang ? t("studio.spinWheelTitleHint") : (node.text ?? "")} className="h-9 rounded-lg px-2.5 font-normal" style={{ border: "1px solid var(--sf-line)" }} />
          </label>
          <TextInApp value={node} field="text" lang={props.lang} defaultLang={props.defaultLang} languages={props.languages} appName={props.appName} />
          <span className="text-xs font-normal" style={{ color: "var(--sf-muted)" }}>
            {t("studio.spinWheelHint")}
          </span>
        </div>
      ) : null}
      {/* 289.17 The shop's live shopping: its title; the lives are planned in Store › Live. */}
      {node.type === "live_shopping" ? (
        <div className="flex flex-col gap-2" data-live-shopping-controls="">
          <label className="flex flex-col gap-1 font-bold">
            {t("studio.liveShoppingTitle")}
            <input value={textOf(node, props.lang, props.defaultLang)} maxLength={120} onChange={(e) => onChange(withText(node, e.target.value, props.lang, props.defaultLang))} placeholder={props.lang === props.defaultLang ? t("studio.liveShoppingTitleHint") : (node.text ?? "")} className="h-9 rounded-lg px-2.5 font-normal" style={{ border: "1px solid var(--sf-line)" }} />
          </label>
          <TextInApp value={node} field="text" lang={props.lang} defaultLang={props.defaultLang} languages={props.languages} appName={props.appName} />
          <span className="text-xs font-normal" style={{ color: "var(--sf-muted)" }}>
            {t("studio.liveShoppingHint")}
          </span>
        </div>
      ) : null}
      {/* 313 The gift sentence: which part of it; what it asks is set in Store › Delivery & offers. */}
      {node.type === "gift_sentence" ? (
        <div className="flex flex-col gap-2" data-gift-sentence-controls="">
          <Segments label={t("studio.giftPart")} value={node.gift_sentence?.part ?? "sentence"} onChange={(part) => onChange({ gift_sentence: { part } })} options={STUDIO_GIFT_SENTENCE_PARTS.map((value) => ({ value, label: t(`studio.giftPart_${value}`) }))} />
          <span className="text-xs font-normal" style={{ color: "var(--sf-muted)" }}>
            {t("studio.giftPartHint")}
          </span>
        </div>
      ) : null}
      {/* 311 A look's living scene: which one, its words, how many. */}
      {node.type === "look_scene" && node.look_scene ? (
        <div className="flex flex-col gap-2" data-look-scene-controls="">
          <label className="flex flex-col gap-1 font-bold">
            {t("studio.lookSceneLook")}
            <select value={node.look_scene.look} onChange={(e) => onChange({ look_scene: { ...node.look_scene!, look: e.target.value as (typeof STORE_LOOKS)[number] } })} className="h-9 rounded-lg px-1.5 font-normal" style={{ border: "1px solid var(--sf-line)" }}>
              {STORE_LOOKS.map((look) => (
                <option key={look} value={look}>
                  {t(`studio.lookName_${look}`)}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1 font-bold">
            {t("studio.lookSceneScene")}
            <select value={node.look_scene.scene} onChange={(e) => onChange({ look_scene: { ...node.look_scene!, scene: e.target.value as (typeof LOOK_SCENES)[number] } })} className="h-9 rounded-lg px-1.5 font-normal" style={{ border: "1px solid var(--sf-line)" }}>
              {LOOK_SCENES.map((scene) => (
                <option key={scene} value={scene}>
                  {t(`studio.lookScene_${scene}`)}
                </option>
              ))}
            </select>
          </label>
          {node.look_scene.scene === "products" || node.look_scene.scene === "categories" ? (
            <RangeField label={t("studio.howMany")} value={node.look_scene.count ?? 8} min={LOOK_SCENE_COUNT.min} max={LOOK_SCENE_COUNT.max} unit="" onChange={(count) => onChange({ look_scene: { ...node.look_scene!, count } })} />
          ) : (
            <>
              <label className="flex flex-col gap-1 font-bold">
                {t("studio.lookSceneWords")}
                <input value={textOf(node, props.lang, props.defaultLang)} maxLength={120} onChange={(e) => onChange(withText(node, e.target.value, props.lang, props.defaultLang))} placeholder={props.lang === props.defaultLang ? t("studio.lookSceneWordsHint") : (node.text ?? "")} className="h-9 rounded-lg px-2.5 font-normal" style={{ border: "1px solid var(--sf-line)" }} />
              </label>
              <TextInApp value={node} field="text" lang={props.lang} defaultLang={props.defaultLang} languages={props.languages} appName={props.appName} />
            </>
          )}
          <span className="text-xs font-normal" style={{ color: "var(--sf-muted)" }}>
            {t("studio.lookSceneHint")}
          </span>
        </div>
      ) : null}
      {/* 211 The electronics shops' elements: their products, category, spec and look. */}
      {(STUDIO_TECH_TYPES as readonly string[]).includes(node.type) ? <TechControls node={node} onChange={onChange} pickable={props.pickable} lang={props.lang} /> : null}
      {/* 228 The product page's elements: their look, options and words. */}
      {(STUDIO_PRODUCT_TYPES as readonly string[]).includes(node.type) ? <ProductControls node={node} onChange={onChange} lang={props.lang} defaultLang={props.defaultLang} onProductPage={props.page.screen === "product"} /> : null}
      {node.type === "coupon" ? (
        <label className="flex flex-col gap-1 font-bold">
          {t("studio.couponCode")}
          <input dir="ltr" value={node.code ?? ""} maxLength={40} onChange={(e) => onChange({ code: e.target.value.replace(/\s+/g, "").toUpperCase() })} className="h-9 rounded-lg px-2.5 font-normal" style={{ border: "1px solid var(--sf-line)" }} />
          <span className="text-xs font-normal" style={{ color: "var(--sf-muted)" }}>
            {t("studio.couponHint")}
          </span>
        </label>
      ) : null}
      {holder?.type === "stack" ? (
        <div className="flex flex-col gap-2">
          <Check label={t("studio.place")} checked={!!node.place} onChange={(on) => onChange({ place: on ? { x: 50, y: 50 } : undefined })} />
          {node.place ? (
            <>
              <RangeField label={t("studio.placeX")} value={node.place.x} min={0} max={100} unit="%" onChange={(x) => onChange({ place: { ...node.place!, x } })} />
              <RangeField label={t("studio.placeY")} value={node.place.y} min={0} max={100} unit="%" onChange={(y) => onChange({ place: { ...node.place!, y } })} />
              <span className="text-xs" style={{ color: "var(--sf-muted)" }}>
                {t("studio.placeHint")}
              </span>
            </>
          ) : null}
        </div>
      ) : null}
      {textual || node.type === "image" || node.type === "icon" || node.type === "video" || node.type === "map" || node.type === "form" || node.type === "slider" || node.type === "ratings" || node.type === "coupon" || holder?.type === "stack" ? <Rule /> : null}

      <Heading>{t("studio.sizePlace")}</Heading>
      <SizeMode byHand={byHand} onBackToAuto={props.onBackToAuto} />
      <div className="grid grid-cols-2 gap-2">
        <SizeControl label={t("studio.width")} value={sized.width} onChange={(width) => resize({ width })} />
        <SizeControl label={t("studio.height")} value={sized.height} onChange={(height) => resize({ height })} />
        <SidesField label={t("studio.paddingInside")} value={node.padding} onChange={(padding) => onChange({ padding })} />
        <SidesField label={t("studio.marginOutside")} value={node.margin} onChange={(margin) => onChange({ margin })} />
        {layout ? (
          <Box label={t("studio.gap")}>
            <NumberIn label={t("studio.gap")} value={node.gap ?? 0} max={200} onChange={(gap) => onChange({ gap: gap || undefined })} />
          </Box>
        ) : null}
        {node.type === "grid" || node.type === "items" ? (
          <Box label={t("studio.columns")}>
            <NumberIn label={t("studio.columns")} value={node.columns ?? 2} min={1} max={6} onChange={(columns) => onChange({ columns: columns ?? 2 })} />
          </Box>
        ) : null}
        <Box label={t("studio.minHeight")}>
          <NumberIn label={t("studio.minHeight")} value={node.min_height} max={4000} onChange={(min_height) => onChange({ min_height: min_height || undefined })} />
        </Box>
      </div>
      {node.type === "image" || node.type === "video" || node.type === "stack" || node.type === "map" || layout ? (
        <div className="flex flex-col gap-1">
          <span>{t("studio.ratio")}</span>
          <Segments
            label={t("studio.ratio")}
            value={RATIOS.find((r) => node.aspect_ratio !== undefined && node.aspect_ratio !== null && Math.abs(r.value - node.aspect_ratio) < 0.01)?.key ?? "free"}
            onChange={(key) => {
              const ratio = RATIOS.find((r) => r.key === key);
              onChange({ aspect_ratio: ratio ? Math.round(ratio.value * 100) / 100 : undefined, ...(ratio && typeof node.height === "number" ? { height: undefined } : {}) });
            }}
            options={[{ value: "free" as const, label: t("studio.ratioFree") }, ...RATIOS.map((r) => ({ value: r.key, label: r.key === "1:1" ? t("studio.ratioSquare") : r.key }))]}
          />
        </div>
      ) : null}
      <div className="flex gap-1.5">
        {(
          [
            // Mirrored in right to left, so the start's icon is on the start's side.
            ["start", "format_align_left", "studio.alignStart"],
            ["center", "format_align_center", "studio.alignCenter"],
            ["end", "format_align_right", "studio.alignEnd"],
          ] as const
        ).map(([value, icon, key]) => (
          <button
            key={value}
            type="button"
            aria-label={t(key)}
            title={t(key)}
            aria-pressed={alignValue === value}
            onClick={() => onChange({ [alignField]: alignValue === value && !textual ? undefined : value } as Partial<StudioNode>)}
            className="h-8 flex-1 rounded-lg"
            style={alignValue === value ? { background: "var(--sf-ink)", color: "var(--sf-surface)", border: "1px solid var(--sf-ink)" } : { background: "var(--sf-surface)", border: "1px solid var(--sf-line)" }}
          >
            <Glyph name={icon} size={18} flip />
          </button>
        ))}
        <button
          type="button"
          aria-label={t("studio.pin")}
          title={t("studio.pin")}
          aria-pressed={Boolean(node.pin && node.pin !== "none")}
          onClick={() => onChange({ pin: node.pin === "bottom" || node.pin === "top" ? undefined : "bottom" })}
          className="h-8 flex-1 rounded-lg"
          style={node.pin && node.pin !== "none" ? { background: "var(--sf-ink)", color: "var(--sf-surface)", border: "1px solid var(--sf-ink)" } : { background: "var(--sf-surface)", border: "1px solid var(--sf-line)" }}
        >
          <Glyph name="push_pin" size={18} />
        </button>
      </div>
      {node.type === "row" ? <Check label={t("studio.scrollSideways")} checked={Boolean(node.scroll)} onChange={(scroll) => onChange({ scroll: scroll || undefined })} /> : null}
      {layout && node.type !== "grid" && node.type !== "stack" ? (
        <div className="grid grid-cols-2 gap-2">
          <label className="flex flex-col gap-1">
            {t("studio.spread")}
            <select value={node.align ?? "start"} onChange={(e) => onChange({ align: e.target.value === "start" ? undefined : (e.target.value as StudioNode["align"]) })} className="h-8 rounded-lg px-1.5" style={{ border: "1px solid var(--sf-line)" }}>
              <option value="start">{t("studio.spreadStart")}</option>
              <option value="center">{t("studio.spreadCenter")}</option>
              <option value="end">{t("studio.spreadEnd")}</option>
              <option value="between">{t("studio.spreadBetween")}</option>
              <option value="around">{t("studio.spreadAround")}</option>
            </select>
          </label>
          <label className="flex flex-col gap-1">
            {t("studio.lineUp")}
            <select value={node.cross ?? "stretch"} onChange={(e) => onChange({ cross: e.target.value === "stretch" ? undefined : (e.target.value as StudioNode["cross"]) })} className="h-8 rounded-lg px-1.5" style={{ border: "1px solid var(--sf-line)" }}>
              <option value="stretch">{t("studio.stretch")}</option>
              <option value="start">{t("studio.spreadStart")}</option>
              <option value="center">{t("studio.spreadCenter")}</option>
              <option value="end">{t("studio.spreadEnd")}</option>
            </select>
          </label>
        </div>
      ) : null}
      {node.id !== props.page.body.id ? (
        <div className="flex flex-wrap items-center gap-1.5">
          <span style={{ color: "var(--sf-muted)" }}>{t("studio.wrapIn")}</span>
          {(["row", "column", "stack"] as const).map((type) => (
            <button key={type} type="button" onClick={() => props.onWrap(type)} className="rounded-md bg-white px-2 py-0.5" style={{ border: "1px solid var(--sf-line)" }}>
              {t(`studio.el_${type}` as DashKey)}
            </button>
          ))}
        </div>
      ) : null}

      <Rule />
      <Heading>{t("studio.colors")}</Heading>
      {/* 174 In the dark preview these rows still set the light colours (the canvas wouldn't change): said, and the dark ones open below. */}
      {props.dark ? (
        <p className="m-0 text-xs" style={{ color: "var(--sf-muted)" }} data-colors-light-note="">
          {t("studio.colorsLightNote")}
        </p>
      ) : null}
      <Colors
        palette={props.palette}
        rows={[
          { label: t("studio.background"), value: node.background, onChange: (background) => onChange({ background: background ?? undefined }) },
          { label: t("studio.textColor"), value: node.color, onChange: (color) => onChange({ color: color ?? undefined }) },
        ]}
      />
      <details key={props.dark ? "dark" : "light"} open={props.dark || undefined} data-colors-dark="">
        <summary className="cursor-pointer">{t("studio.inDark")}</summary>
        <div className="flex flex-col gap-2.5 pt-2">
          <Colors
            palette={props.palette}
            rows={[
              { label: t("studio.background"), value: node.dark_background, onChange: (dark_background) => onChange({ dark_background: dark_background ?? undefined }) },
              { label: t("studio.textColor"), value: node.dark_color, onChange: (dark_color) => onChange({ dark_color: dark_color ?? undefined }) },
              // 128.8 The border by night.
              ...(node.border_width ? [{ label: t("studio.border"), value: node.dark_border_color, onChange: (dark_border_color: string | null) => onChange({ dark_border_color: dark_border_color ?? undefined }) }] : []),
            ]}
          />
        </div>
      </details>
      <details>
        <summary className="cursor-pointer">{t("studio.gradient")}</summary>
        <div className="flex flex-col gap-2.5 pt-2">
          <Colors
            palette={props.palette}
            rows={[
              { label: "1", value: node.gradient?.from, onChange: (from) => onChange({ gradient: from ? { from, to: node.gradient?.to ?? from, angle: node.gradient?.angle } : undefined }) },
              { label: "2", value: node.gradient?.to, onChange: (to) => onChange({ gradient: to && node.gradient ? { ...node.gradient, to } : undefined }) },
            ]}
          />
          {node.gradient ? <RangeField label={t("studio.angle")} value={node.gradient.angle ?? 180} min={0} max={360} step={5} unit="°" fallback={180} presets={[{ value: 0, label: "↑" }, { value: 90, label: "→" }, { value: 180, label: "↓" }, { value: 270, label: "←" }, { value: 135, label: "↘" }]} onChange={(angle) => onChange({ gradient: { ...node.gradient!, angle } })} /> : null}
        </div>
      </details>
      {node.image_background_url || node.overlay || (node.type === "image" && (node.image_url || node.bind === "image")) ? (
        <div className="flex flex-col gap-2">
          <Colors palette={props.palette} rows={[{ label: t("studio.overlay"), value: node.overlay?.color, onChange: (color) => onChange({ overlay: color ? { color, opacity: node.overlay?.opacity ?? 0.4 } : undefined }) }]} />
          {node.overlay ? <RangeField label={t("studio.overlayStrength")} value={node.overlay.opacity} scale={0.01} min={5} max={95} unit="%" onChange={(opacity) => onChange({ overlay: { ...node.overlay!, opacity } })} /> : null}
          <ScrimFields node={node} onChange={onChange} palette={props.palette} />
        </div>
      ) : null}
      {layout || node.type === "button" ? (
        <div className="flex flex-col gap-1.5">
          <span>{t("studio.backgroundPicture")}</span>
          <div className="flex items-center gap-2">
            <MediaPicker kind="image" share library onPick={(url) => onChange({ image_background_url: url })} label={t("studio.choosePicture")} />
            {node.image_background_url ? (
              <button type="button" onClick={() => onChange({ image_background_url: undefined })} className="rounded-md bg-white px-2 py-0.5" style={{ border: "1px solid var(--sf-line)" }}>
                {t("studio.none")}
              </button>
            ) : null}
          </div>
        </div>
      ) : null}

      {textual || layout ? (
        <>
          <Rule />
          <Heading>{t("studio.font")}</Heading>
          <label className="flex flex-col gap-1">
            <span>{t("studio.textStyle")}</span>
            <span className="relative flex">
            <select
              value={node.text_style ?? ""}
              onChange={(e) => {
                const style = e.target.value as StudioTextStyle | "";
                onChange(style ? followStyle(style, props.textStyles) : { text_style: undefined });
              }}
              className="h-[34px] w-full cursor-pointer appearance-none rounded-lg bg-white ps-2.5 pe-7 text-[13px]"
              style={{ border: "1px solid var(--sf-line)" }}
            >
              <option value="">{t("studio.textStyleNone")}</option>
              {STUDIO_TEXT_STYLES.map((style) => (
                <option key={style} value={style}>
                  {t(`studio.ts_${style}` as DashKey)}
                </option>
              ))}
            </select>
            <Chevron />
            </span>
          </label>
          <div className="grid grid-cols-2 gap-2">
            <FontPicker key={node.id} id={`font-${node.id}`} label={t("studio.font")} value={node.font?.family ?? ""} labels={props.fontLabels} compact placeholder={t("studio.appFont")} onChange={(family) => setFont({ family: family || null })} />
            <label className="relative flex">
              <span className="sr-only">{t("studio.weight")}</span>
              <select value={node.font?.weight ?? ""} onChange={(e) => setFont({ weight: e.target.value ? (Number(e.target.value) as 400) : undefined })} className="h-[34px] w-full cursor-pointer appearance-none rounded-lg bg-white ps-2.5 pe-7 text-[13px]" style={{ border: "1px solid var(--sf-line)" }}>
                <option value="">{t("studio.weight")}</option>
                {[300, 400, 500, 600, 700, 800, 900].map((w) => (
                  <option key={w} value={w}>
                    {t(`studio.w${w}` as DashKey)}
                  </option>
                ))}
              </select>
              <Chevron />
            </label>
          </div>
          <RangeField label={t("studio.size")} value={node.font?.size ?? 16} min={10} max={64} unit="px" fallback={16} presets={[{ value: 12 }, { value: 14 }, { value: 16 }, { value: 20 }, { value: 24 }, { value: 32 }]} onChange={(size) => setFont({ size })} />
          <RangeField label={t("studio.lineHeight")} value={node.font?.line_height ?? 1.4} min={1} max={2.2} step={0.1} unit="×" fallback={1.4} onChange={(line_height) => setFont({ line_height })} />
          <RangeField label={t("studio.letterSpacing")} value={node.font?.letter_spacing ?? 0} min={-2} max={8} step={0.5} unit="px" fallback={0} onChange={(letter_spacing) => setFont({ letter_spacing: letter_spacing || undefined })} />
          <div className="flex gap-3">
            <Check label={t("studio.italic")} checked={Boolean(node.font?.italic)} onChange={(italic) => setFont({ italic: italic || undefined })} />
            <Check label={t("studio.underline")} checked={Boolean(node.font?.underline)} onChange={(underline) => setFont({ underline: underline || undefined })} />
          </div>
          <div className="flex gap-3">
            <Check label={t("studio.strike")} checked={Boolean(node.font?.strike)} onChange={(strike) => setFont({ strike: strike || undefined })} />
            <Check label={t("studio.uppercase")} checked={Boolean(node.font?.uppercase)} onChange={(uppercase) => setFont({ uppercase: uppercase || undefined })} />
          </div>
          {node.type === "text" ? (
            <Box label={t("studio.maxLines")}>
              <NumberIn label={t("studio.maxLines")} value={node.max_lines ?? undefined} min={1} max={50} onChange={(max_lines) => onChange({ max_lines: max_lines ?? undefined })} />
            </Box>
          ) : null}
        </>
      ) : null}

      <Rule />
      <Heading>{t("studio.shape")}</Heading>
      {node.corners ? (
        <div className="grid grid-cols-2 gap-2">
          {(["top_start", "top_end", "bottom_start", "bottom_end"] as const).map((corner) => (
            <Box key={corner} label={t(`studio.corner_${corner}` as DashKey)}>
              <NumberIn label={t(`studio.corner_${corner}` as DashKey)} value={node.corners?.[corner] ?? 0} max={500} onChange={(n) => onChange({ corners: { ...node.corners, [corner]: n || undefined } })} />
            </Box>
          ))}
        </div>
      ) : (
              <RangeField label={t("studio.corners")} value={Math.min(node.radius ?? 0, STUDIO_PILL_RADIUS)} min={0} max={40} unit="px" fallback={0} presets={[{ value: 0 }, { value: 8 }, { value: 16 }, { value: 24 }, { value: STUDIO_PILL_RADIUS, label: t("studio.pill") }]} onChange={(radius) => onChange({ radius: radius || undefined })} />
      )}
      <Check
        label={t("studio.eachCorner")}
        checked={Boolean(node.corners)}
        onChange={(on) => {
          const r = node.radius ?? 0;
          onChange(on ? { corners: { top_start: r, top_end: r, bottom_end: r, bottom_start: r } } : { corners: undefined });
        }}
      />
      <RangeField label={t("studio.rotation")} value={node.rotation ?? 0} min={-180} max={180} unit="°" fallback={0} presets={[{ value: -90 }, { value: 0 }, { value: 90 }, { value: 180 }]} onChange={(rotation) => onChange({ rotation: rotation || undefined })} />
      <div className="flex items-center justify-between gap-2">
        <span>{t("studio.shadow")}</span>
        <Segments
          label={t("studio.shadow")}
          value={node.shadow ?? "none"}
          onChange={(shadow) => onChange({ shadow: shadow === "none" ? undefined : shadow })}
          options={[
            { value: "none", label: t("studio.shadowNone") },
            { value: "light", label: t("studio.shadowLight") },
            { value: "medium", label: t("studio.shadowMedium") },
            { value: "strong", label: t("studio.shadowStrong") },
            { value: "soft", label: t("studio.shadowSoft") },
          ]}
        />
      </div>
      <RangeField label={t("studio.border")} value={node.border_width ?? 0} min={0} max={8} unit="px" fallback={0} onChange={(border_width) => onChange({ border_width: border_width || undefined, border_color: border_width ? (node.border_color ?? "#DDD8CC") : undefined })} />
      {node.border_width ? <Colors palette={props.palette} rows={[{ label: t("studio.border"), value: node.border_color, onChange: (border_color) => onChange({ border_color: border_color ?? undefined }) }]} /> : null}
      <RangeField label={t("studio.opacity")} value={node.opacity ?? 1} scale={0.01} min={10} max={100} unit="%" fallback={1} onChange={(o) => onChange({ opacity: o >= 1 ? undefined : o })} />

      {node.type !== "items" && node.type !== "categories" && node.type !== "form" && node.type !== "search" && node.bind === undefined ? (
        <>
          <Rule />
          <Heading>{t("studio.whenTapped")}</Heading>
          <TapAction id={`action-${node.id}`} action={node.action ?? null} onChange={(action) => onChange({ action: action ?? undefined })} pages={props.pages} sources={props.sources} screens={props.screens} pickable={props.pickable} main={props.mainScreen && mainScreenButtons(props.page.body).has(node.id) ? { action: props.mainScreen, tabs: props.tabs } : null} />
        </>
      ) : null}
      <div className="flex items-center justify-between">
        <span>{t("studio.showsOn")}</span>
        <span className="flex gap-2.5">
          {(["android", "ios"] as const).map((p) => {
            const on = !node.platforms || node.platforms.includes(p);
            return (
              <Check
                key={p}
                label={t(`studio.${p}`)}
                checked={on}
                onChange={(checked) => {
                  const now = new Set<"android" | "ios">(node.platforms ?? ["android", "ios"]);
                  if (checked) now.add(p);
                  else now.delete(p);
                  if (now.size === 0) return;
                  onChange({ platforms: now.size === 2 ? undefined : [...now] });
                }}
              />
            );
          })}
        </span>
      </div>
      {node.id !== props.page.body.id ? <Check label={t("studio.hideInApp")} checked={Boolean(node.hidden)} onChange={(hidden) => onChange({ hidden: hidden || undefined })} /> : null}
      <label className="flex items-center justify-between gap-2">
        {t("studio.whoSees")}
        <select value={node.visibility ?? "everyone"} onChange={(e) => onChange({ visibility: e.target.value === "everyone" ? undefined : (e.target.value as "signed_in") })} className="h-8 rounded-lg px-1.5" style={{ border: "1px solid var(--sf-line)" }}>
          <option value="everyone">{t("studio.everyone")}</option>
          <option value="signed_in">{t("studio.signedIn")}</option>
          <option value="signed_out">{t("studio.signedOut")}</option>
        </select>
      </label>
      <label className="flex flex-col gap-1">
        {t("studio.name")}
        <input value={node.name ?? ""} maxLength={80} onChange={(e) => onChange({ name: e.target.value || undefined })} className="h-9 rounded-lg px-2.5" style={{ border: "1px solid var(--sf-line)" }} />
      </label>
    </>
  );
}

function FormEditor({ node, onChange, lang, defaultLang }: { node: StudioNode; onChange: (patch: Partial<StudioNode>) => void; lang: LanguageCode; defaultLang: LanguageCode }) {
  const t = useDashT();
  const form: StudioForm = node.form ?? { send_to: "email" as const, fields: [] };
  const set = (patch: Partial<typeof form>) => onChange({ form: { ...form, ...patch } });
  // 318.5 In the language being edited, as every other text; the main language's shows until it has its own.
  const main = lang === defaultLang;
  const say = (field: "submit_label" | "success_text", text: string) => onChange({ form: main ? { ...form, [field]: text || null } : withListText(form, field, text, lang, defaultLang) });
  return (
    <div className="flex flex-col gap-2">
      <Heading>{t("studio.formQuestions")}</Heading>
      {form.fields.map((f, i) => (
        <div key={f.id} className="flex flex-col gap-1 rounded-lg p-2" style={{ border: "1px solid var(--sf-line)" }}>
          <input aria-label={t("studio.question")} value={listTextIn(f, "label", lang, defaultLang)} placeholder={main ? undefined : f.label} onChange={(e) => set({ fields: form.fields.map((x, j) => (j === i ? withListText(x, "label", e.target.value, lang, defaultLang) : x)) })} className="h-8 rounded-md px-2" style={{ border: "1px solid var(--sf-line)" }} />
          <div className="flex items-center justify-between gap-2">
            <select aria-label={t("studio.question")} value={f.kind} onChange={(e) => set({ fields: form.fields.map((x, j) => (j === i ? { ...x, kind: e.target.value as typeof f.kind } : x)) })} className="h-8 rounded-md px-1" style={{ border: "1px solid var(--sf-line)" }}>
              {(["text", "long_text", "email", "phone", "number"] as const).map((k) => (
                <option key={k} value={k}>
                  {k}
                </option>
              ))}
            </select>
            <Check label={t("studio.required")} checked={f.required} onChange={(required) => set({ fields: form.fields.map((x, j) => (j === i ? { ...x, required } : x)) })} />
            <button type="button" aria-label={t("studio.delete")} onClick={() => set({ fields: form.fields.filter((_, j) => j !== i) })} className="border-0 bg-transparent">
              <Glyph name="delete" size={18} />
            </button>
          </div>
        </div>
      ))}
      {form.fields.length < 10 ? (
        <button type="button" onClick={() => set({ fields: [...form.fields, { id: newNodeId(), kind: "text", label: t("studio.question"), required: false, options: null }] })} className="rounded-md bg-white px-2 py-1" style={{ border: "1px dashed var(--sf-muted)" }}>
          {t("studio.addQuestion")}
        </button>
      ) : null}
      <label className="flex items-center justify-between gap-2">
        {t("studio.sendTo")}
        <select value={form.send_to} onChange={(e) => set({ send_to: e.target.value as "email" | "chat" })} className="h-8 rounded-lg px-1.5" style={{ border: "1px solid var(--sf-line)" }}>
          <option value="email">{t("studio.sendEmail")}</option>
          <option value="chat">{t("studio.sendChat")}</option>
        </select>
      </label>
      <input aria-label={t("studio.submitLabel")} placeholder={(main ? null : form.submit_label) ?? t("studio.submitLabel")} value={listTextIn(form, "submit_label", lang, defaultLang)} onChange={(e) => say("submit_label", e.target.value)} className="h-8 rounded-md px-2" style={{ border: "1px solid var(--sf-line)" }} />
      <input aria-label={t("studio.successText")} placeholder={(main ? null : form.success_text) ?? t("studio.successText")} value={listTextIn(form, "success_text", lang, defaultLang)} onChange={(e) => say("success_text", e.target.value)} className="h-8 rounded-md px-2" style={{ border: "1px solid var(--sf-line)" }} />
    </div>
  );
}

/** 129 What the premium elements' controls get: the element, the language being edited and the inspector's link picker. */
function premiumProps(props: Props, node: StudioNode): PremiumControlsProps {
  return {
    node,
    onChange: props.onChange,
    lang: props.lang,
    defaultLang: props.defaultLang,
    link: (id, action, onChange) => <TapAction id={id} action={action} onChange={onChange} pages={props.pages} sources={props.sources} screens={props.screens} pickable={props.pickable} />,
    // 161 A shop's stories open the shop without a link.
    shop: props.sources.includes("products"),
  };
}

function MotionTab(props: Props & { node: StudioNode }) {
  const t = useDashT();
  const { node, onChange } = props;
  const m = node.motion ?? {};
  const set = (patch: Partial<NonNullable<StudioNode["motion"]>>) => {
    const next = { ...m, ...patch };
    const empty = (!next.enter || next.enter === "none") && (!next.press || next.press === "none") && (!next.loop || next.loop === "none");
    onChange({ motion: empty ? undefined : next });
  };
  const words = { none: "None", fade: "Fade", slide_up: "SlideUp", slide_down: "SlideDown", slide_start: "SlideStart", slide_end: "SlideEnd", zoom: "Zoom" } as const;
  return (
    <>
      {props.motionOff ? <MotionOffPlan {...props.motionOff} /> : null}
      <label className="flex flex-col gap-1 font-bold">
        {t("studio.enter")}
        <select value={m.enter ?? "none"} onChange={(e) => set({ enter: e.target.value as (typeof STUDIO_ENTERS)[number] })} className="h-9 rounded-lg px-1.5 font-normal" style={{ border: "1px solid var(--sf-line)" }}>
          {STUDIO_ENTERS.map((v) => (
            <option key={v} value={v}>
              {t(`studio.enter${words[v]}` as DashKey)}
            </option>
          ))}
        </select>
      </label>
      {m.enter && m.enter !== "none" ? (
        <>
          {/* 129.8 Played once when it first shows, in the app and on the canvas. */}
          <p className="m-0 text-xs" style={{ color: "var(--sf-muted)" }}>
            {t("studio.pmEnterHint")}
          </p>
          <RangeField label={t("studio.duration")} value={m.duration_ms ?? 400} scale={1000} min={0.1} max={3} step={0.1} unit={t("studio.unitSeconds")} fallback={400} onChange={(duration_ms) => set({ duration_ms: Math.round(duration_ms) })} />
          <RangeField label={t("studio.delay")} value={m.delay_ms ?? 0} scale={1000} min={0} max={5} step={0.1} unit={t("studio.unitSeconds")} fallback={0} onChange={(delay_ms) => set({ delay_ms: Math.round(delay_ms) })} />
        </>
      ) : null}
      <div className="flex flex-col gap-1 font-bold">
        {t("studio.press")}
        <Segments label={t("studio.press")} value={m.press ?? "none"} onChange={(press) => set({ press })} options={STUDIO_PRESSES.map((v) => ({ value: v, label: t(`studio.press${v === "none" ? "None" : v === "shrink" ? "Shrink" : "Bounce"}` as DashKey) }))} />
      </div>
      <div className="flex flex-col gap-1 font-bold">
        {t("studio.loop")}
        <Segments label={t("studio.loop")} value={m.loop ?? "none"} onChange={(loop) => set({ loop })} options={STUDIO_LOOPS.map((v) => ({ value: v, label: t(`studio.loop${v === "none" ? "None" : v[0]!.toUpperCase() + v.slice(1)}` as DashKey) }))} />
      </div>
      <button type="button" onClick={props.onPlayMotion} className="flex h-9 items-center justify-center gap-1.5 rounded-[10px] bg-white font-bold" style={{ border: "1px solid var(--sf-line)" }}>
        <Glyph name="play_arrow" size={18} />
        {t("studio.playMotion")}
      </button>
      <p className="m-0 text-xs" style={{ color: "var(--sf-muted)" }}>
        {t("studio.reduceMotion")}
      </p>
    </>
  );
}

/**
 * 174.4 The plan has no "Motion in the editor": the choices are saved (and
 * play on the canvas) but the served layout leaves every element's motion
 * out, the template's own entrances too (lib/pages/plan.ts). Said here,
 * with what a plan that has it turns on and where plans are chosen.
 */
function MotionOffPlan({ plans, href }: { plans: string[]; href: string }) {
  const t = useDashT();
  return (
    <div role="note" data-motion-off-plan="" className="flex flex-col gap-1.5 rounded-xl p-3 text-xs leading-relaxed" style={{ background: "var(--sf-soft)", border: "1px solid var(--sf-line)", color: "var(--sf-ink)" }}>
      <span className="flex items-center gap-1.5 text-[13px] font-bold">
        <span style={{ color: "var(--sf-accent)" }} className="flex">
          <Glyph name="workspace_premium" size={18} />
        </span>
        {t("studio.motionOffPlan")}
      </span>
      <span>{t("studio.motionOffPlanText")}</span>
      <span style={{ color: "var(--sf-muted)" }}>{t("studio.motionUpgrade")}</span>
      {plans.length ? <span style={{ color: "var(--sf-muted)" }}>{t("studio.motionUpgradePlans", { plans: plans.join(" · ") })}</span> : null}
      <a href={href} className="inline-flex items-center gap-1 self-start font-bold">
        {t("studio.motionSeePlans")}
        <Glyph name="arrow_forward" size={16} flip />
      </a>
    </div>
  );
}

/** 112.4 Every slide's words lined up, and the pictures under them darkened, at once. */
function SlidesControl({ node, onChange }: { node: StudioNode; onChange: (patch: Partial<StudioNode>) => void }) {
  const t = useDashT();
  const slides = node.children ?? [];
  const texts = (n: StudioNode): StudioNode[] => (n.type === "text" ? [n] : (n.children ?? []).flatMap(texts));
  const align = texts(slides[0]!)[0]?.text_align ?? "start";
  const pictured = slides.filter((s) => s.image_background_url || s.overlay);
  const dark = pictured[0]?.overlay?.opacity ?? 0;
  const aligned = (n: StudioNode, to: "start" | "center" | "end"): StudioNode => {
    if (n.type === "text") return { ...n, text_align: to === "start" ? undefined : to };
    if (n.type !== "column" && n.type !== "row") return n;
    return { ...n, ...(n.type === "column" ? { cross: to === "start" ? undefined : to } : {}), children: (n.children ?? []).map((c) => aligned(c, to)) };
  };
  return (
    <div className="flex flex-col gap-2">
      <Segments
        label={t("studio.slidesText")}
        value={align}
        onChange={(to) => onChange({ children: slides.map((c) => aligned(c, to)) })}
        options={[
          { value: "start" as const, label: t("studio.alignStart") },
          { value: "center" as const, label: t("studio.alignCenter") },
          { value: "end" as const, label: t("studio.alignEnd") },
        ]}
      />
      {pictured.length ? (
        <RangeField
          label={t("studio.slidesOverlay")}
          value={Math.round(dark * 100)}
          min={0}
          max={80}
          unit="%"
          fallback={0}
          onChange={(v) => onChange({ children: slides.map((c) => (c.image_background_url || c.overlay ? { ...c, overlay: v ? { color: c.overlay?.color ?? "#000000", opacity: v / 100 } : undefined } : c)) })}
        />
      ) : null}
      <span className="text-xs" style={{ color: "var(--sf-muted)" }}>
        {t("studio.slidesHint")}
      </span>
    </div>
  );
}

/** 164 What a list of products shows, read from its query. */
const LIST_SHOWS = ["featured", "category", "collection", "best", "newest"] as const;
type ListShows = (typeof LIST_SHOWS)[number];
function listShows(q: Pick<ItemsQuery, "featured" | "category_id" | "ids" | "sort">): ListShows {
  if (q.ids.length) return "collection";
  if (q.featured) return "featured";
  if (q.category_id) return "category";
  return q.sort === "popular" ? "best" : "newest";
}

function DataTab(props: Props & { node: StudioNode }) {
  const t = useDashT();
  const { node, onChange } = props;
  if (node.type === "items") {
    const q = node.query ?? { limit: 4, category_id: null, featured: false, sort: "newest" as const, ids: [] };
    const cats = (node.source ? props.pickable.categories[node.source] : undefined) ?? [];
    const sortKey: Record<string, string> = { newest: "sortNewest", popular: "sortPopular", price_asc: "sortPriceLow", price_desc: "sortPriceHigh", title: "sortTitle" };
    // 164 What a list of products shows: featured products, a category, a collection picked by hand, the best sellers or the newest.
    const products = node.source === "products" && !node.recent;
    const shows = listShows(q);
    const picks = props.pickable.items.products ?? [];
    const showAs = (v: ListShows) =>
      onChange({
        query: {
          ...q,
          featured: v === "featured",
          category_id: v === "category" ? (q.category_id ?? cats[0]?.id ?? null) : null,
          ids: v === "collection" ? (q.ids.length ? q.ids : picks.slice(0, Math.min(q.limit, 4)).map((e) => e.id)) : [],
          sort: v === "best" ? "popular" : v === "newest" ? "newest" : q.sort,
        },
      });
    return (
      <>
        <label className="flex flex-col gap-1 font-bold">
          {t("studio.dataFrom")}
          <select value={node.source ?? ""} onChange={(e) => onChange({ source: e.target.value as ItemSource, query: { ...q, category_id: null, ids: [] } })} className="h-9 rounded-lg px-1.5 font-normal" style={{ border: "1px solid var(--sf-line)" }}>
            {props.sources.map((s) => (
              <option key={s} value={s}>
                {t(`studio.el_items_${s}` as DashKey)}
              </option>
            ))}
          </select>
        </label>
        <Segments label={t("studio.dataLayout")} value={node.layout ?? "grid"} onChange={(layout) => onChange({ layout })} options={[{ value: "grid", label: t("studio.layoutGrid") }, { value: "list", label: t("studio.layoutList") }, { value: "carousel", label: t("studio.layoutCarousel") }]} />
        {/* 131 How the cards show a product's sale. */}
        <CommerceControls node={node} onChange={onChange} pickable={props.pickable} />
        {products ? (
          <label className="flex flex-col gap-1 font-bold">
            {t("studio.listShows")}
            <select value={shows} onChange={(e) => showAs(e.target.value as ListShows)} className="h-9 rounded-lg px-1.5 font-normal" style={{ border: "1px solid var(--sf-line)" }}>
              {LIST_SHOWS.map((v) => (
                <option key={v} value={v} disabled={(v === "category" && !cats.length) || (v === "collection" && !picks.length)}>
                  {t(v === "collection" && q.limit === 1 ? "studio.listShows_product" : (`studio.listShows_${v}` as DashKey))}
                </option>
              ))}
            </select>
          </label>
        ) : null}
        {products && shows === "collection" ? (
          <div className="flex flex-col gap-1">
            {picks.map((e) => (
              <Check key={e.id} label={e.title} checked={q.ids.includes(e.id)} onChange={(on) => onChange({ query: { ...q, ids: on ? (q.limit === 1 ? [e.id] : [...q.ids, e.id].slice(0, 30)) : q.ids.filter((i) => i !== e.id) } })} />
            ))}
          </div>
        ) : null}
        <RangeField label={t("studio.howMany")} value={q.limit} min={1} max={30} unit={t("studio.unitItems")} onChange={(limit) => onChange({ query: { ...q, limit } })} />
        {products && (shows === "best" || shows === "newest" || shows === "collection") ? null : (
        <label className="flex items-center justify-between gap-2">
          {t("studio.sort")}
          <select value={q.sort} onChange={(e) => onChange({ query: { ...q, sort: e.target.value as typeof q.sort } })} className="h-8 rounded-lg px-1.5" style={{ border: "1px solid var(--sf-line)" }}>
            {ITEMS_SORTS.map((s) => (
              <option key={s} value={s}>
                {sortKey[s] ? t(`studio.${sortKey[s]}` as DashKey) : s}
              </option>
            ))}
          </select>
        </label>
        )}
        {cats.length && (!products || shows === "category") ? (
          <label className="flex items-center justify-between gap-2">
            {t("studio.category")}
            <select value={q.category_id ?? ""} onChange={(e) => onChange({ query: { ...q, category_id: e.target.value || null } })} className="h-8 rounded-lg px-1.5" style={{ border: "1px solid var(--sf-line)" }}>
              <option value="">{t("studio.anyCategory")}</option>
              {cats.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
        ) : null}
        {products ? null : <Check label={t("studio.onlyFeatured")} checked={q.featured} onChange={(featured) => onChange({ query: { ...q, featured } })} />}
        {node.source === "products" ? (
          <>
            <Check label={t("studio.onlyOnSale")} checked={q.on_sale === true} onChange={(on) => onChange({ query: { ...q, on_sale: on || undefined } })} />
            {/* 313 One at a time on a stage, or each a petal of a flower to turn. */}
            <Segments
              label={t("studio.showcase")}
              value={node.showcase?.style ?? "none"}
              onChange={(style) => onChange({ showcase: style === "none" ? undefined : { ...node.showcase, style } })}
              options={(["none", ...STUDIO_SHOWCASES] as const).map((value) => ({ value, label: t(`studio.showcase_${value}`) }))}
            />
            {node.showcase ? <Segments label={t("studio.showcaseButton")} value={node.showcase.button ?? "none"} onChange={(b) => onChange({ showcase: { ...node.showcase!, button: b === "none" ? undefined : b } })} options={(["none", ...STUDIO_SHOWCASE_BUTTONS] as const).map((value) => ({ value, label: t(`studio.showcaseButton_${value}`) }))} /> : null}
            {node.showcase ? <Check label={t("studio.showcaseFacts")} checked={node.showcase.facts === true} onChange={(on) => onChange({ showcase: { ...node.showcase!, facts: on || undefined } })} /> : null}
            {node.showcase?.style === "stage" ? <Check label={t("studio.showcasePetals")} checked={node.showcase.petals !== false} onChange={(on) => onChange({ showcase: { ...node.showcase!, petals: on ? undefined : false } })} /> : null}
            <Check label={t("studio.recentOnly")} checked={node.recent === true} onChange={(recent) => onChange({ recent: recent || undefined })} />
            {node.recent ? (
              <span className="text-xs" style={{ color: "var(--sf-muted)" }}>
                {t("studio.recentHint")}
              </span>
            ) : (
              <span className="text-xs" style={{ color: "var(--sf-muted)" }}>
                {t(q.on_sale ? "studio.listShowsSaleHint" : "studio.listShowsHint")}
              </span>
            )}
          </>
        ) : null}
        <Rule />
        <Heading>{t("studio.card")}</Heading>
        <Segments
          label={t("studio.card")}
          value={node.card ? "own" : "app"}
          onChange={(v) =>
            onChange({
              card:
                v === "own"
                  ? {
                      id: newNodeId(),
                      type: "column",
                      gap: 6,
                      padding: { top: 8, end: 8, bottom: 8, start: 8 },
                      radius: 14,
                      background: "#FFFFFF",
                      dark_background: "#22203A",
                      shadow: "light",
                      children: [
                        { id: newNodeId(), type: "image", bind: "image", height: 74, radius: 10 },
                        { id: newNodeId(), type: "text", bind: "title", font: { size: 12, weight: 700 } },
                        { id: newNodeId(), type: "text", bind: "price", font: { size: 11 }, opacity: 0.7 },
                      ],
                    }
                  : undefined,
            })
          }
          options={[
            { value: "app", label: t("studio.appCard") },
            { value: "own", label: t("studio.ownCard") },
          ]}
        />
      </>
    );
  }
  if (node.type === "categories") {
    const look = node.style ?? "chips";
    return (
      <>
        <label className="flex flex-col gap-1 font-bold">
          {t("studio.dataFrom")}
          <select value={node.source ?? ""} onChange={(e) => onChange({ source: e.target.value as ItemSource })} className="h-9 rounded-lg px-1.5 font-normal" style={{ border: "1px solid var(--sf-line)" }}>
            {props.categorySources.map((s) => (
              <option key={s} value={s}>
                {t(`studio.el_items_${s}` as DashKey)}
              </option>
            ))}
          </select>
        </label>
        {/* 112.4 Chips, tiles, pictures in a grid or round pictures in a row. */}
        <Segments
          label={t("studio.categoriesLook")}
          value={look}
          onChange={(style) => onChange({ style: style === "chips" ? undefined : style, ...(style === "pictures" ? { columns: node.columns ?? 2 } : { columns: undefined }), ...(style === "rows" ? { category_menu: node.category_menu ?? { look: "lead" } } : { category_menu: undefined }) })}
          options={[
            { value: "chips" as const, label: t("studio.catChips") },
            { value: "tiles" as const, label: t("studio.catTiles") },
            { value: "pictures" as const, label: t("studio.catPictures") },
            { value: "circles" as const, label: t("studio.catCircles") },
            // 208 The category menu: each main category a row of cards with its sub-categories.
            { value: "rows" as const, label: t("studio.catRows") },
          ]}
        />
        {look === "pictures" ? <Segments label={t("studio.columns")} value={String(node.columns ?? 2)} onChange={(v) => onChange({ columns: Number(v) })} options={["1", "2", "3", "4"].map((v) => ({ value: v, label: v }))} /> : null}
        {look === "rows" ? (
          <>
            <Segments
              label={t("studio.catMenuLook")}
              value={node.category_menu?.look ?? "lead"}
              onChange={(v) => onChange({ category_menu: { ...(node.category_menu ?? {}), look: v } })}
              options={[
                { value: "lead" as const, label: t("studio.catMenuLead") },
                { value: "label" as const, label: t("studio.catMenuLabel") },
              ]}
            />
            <Check label={t("studio.catMenuNumbers")} checked={node.category_menu?.numbers !== false} onChange={(on) => onChange({ category_menu: { ...(node.category_menu ?? {}), numbers: on ? undefined : false } })} />
          </>
        ) : null}
      </>
    );
  }
  if (node.bind !== undefined) {
    return (
      <label className="flex flex-col gap-1 font-bold">
        {t("studio.bind")}
        <select value={node.bind ?? ""} onChange={(e) => onChange({ bind: (e.target.value || null) as StudioNode["bind"] })} className="h-9 rounded-lg px-1.5 font-normal" style={{ border: "1px solid var(--sf-line)" }}>
          <option value="">{t("studio.bindNone")}</option>
          {node.type === "image" ? (
            <option value="image">{t("studio.bindImage")}</option>
          ) : (
            <>
              <option value="title">{t("studio.bindTitle")}</option>
              <option value="subtitle">{t("studio.bindSubtitle")}</option>
              <option value="price">{t("studio.bindPrice")}</option>
              <option value="badge">{t("studio.bindBadge")}</option>
              <option value="rating">{t("studio.bindRating")}</option>
              {/* 131 A product's sale: the share off, and its price before it. */}
              <option value="sale">{t("studio.bindSale")}</option>
              <option value="was_price">{t("studio.bindWasPrice")}</option>
              {/* 258 B A course's category, and shown only when the student is enrolled. */}
              <option value="tag">{t("studio.bindTag")}</option>
              <option value="enrolled">{t("studio.bindEnrolled")}</option>
              <option value="line">{t("studio.bindLine")}</option>
              {/* 289.14 A product's "Buy X, get Y" offer. */}
              <option value="offer">{t("studio.bindOffer")}</option>
              {/* 289.16 A product's group price. */}
              <option value="group_price">{t("studio.bindGroupPrice")}</option>
            </>
          )}
        </select>
      </label>
    );
  }
  return (
    <p className="m-0" style={{ color: "var(--sf-muted)" }}>
      {t("studio.noData")}
    </p>
  );
}

function HeaderPanel(props: Props) {
  const t = useDashT();
  const header = props.page.header;
  if (!header) return null;
  const set = (patch: Partial<StudioHeader>) => props.onHeader({ ...header, ...patch });
  return (
    <div className="min-h-0 flex-1 overflow-y-auto">
      <div className="flex flex-col gap-3.5 px-4 py-3.5">
        <Heading>{t("studio.headerTypeLabel")}</Heading>
        <div className="flex flex-col gap-1.5">
          {STUDIO_HEADER_TYPES.map((type, i) => (
            <button key={type} type="button" aria-pressed={header.type === type} onClick={() => set({ type })} className="rounded-lg bg-white px-2.5 py-1.5 text-start" style={header.type === type ? { border: "2px solid #3D63FF", color: "var(--sf-select-ink)", fontWeight: 700 } : { border: "1px solid var(--sf-line)" }}>
              {t(`studio.header${i + 1}` as DashKey)}
            </button>
          ))}
          <button type="button" onClick={() => props.onHeader(null)} className="rounded-lg bg-white px-2.5 py-1.5 text-start" style={{ border: "1px solid var(--sf-line)" }}>
            {t("studio.noHeader")}
          </button>
        </div>
        {/* 130.20 The header's premium style. */}
        <Rule />
        <HeaderStyleControls header={header} onChange={set} lang={props.lang} defaultLang={props.defaultLang} />
        <Rule />
        <div className="flex flex-wrap gap-2.5">
          {STUDIO_HEADER_BUTTONS.map((b) => (
            <Check
              key={b}
              label={t(`studio.btn_${b}` as DashKey)}
              checked={(header.buttons ?? []).includes(b)}
              onChange={(on) => {
                const now = new Set(header.buttons ?? []);
                if (on) now.add(b);
                else now.delete(b);
                set({ buttons: [...now].slice(0, 4) });
              }}
            />
          ))}
        </div>
        {/* 208 The page the menu button opens (the category menu's), full screen; none: the side menu. */}
        {(header.buttons ?? []).includes("menu") ? (
          <label className="flex flex-col gap-1 font-bold">
            {t("studio.menuOpens")}
            <select value={header.menu_page ?? ""} onChange={(e) => set({ menu_page: e.target.value || undefined })} className="h-9 rounded-lg px-1.5 font-normal" style={{ border: "1px solid var(--sf-line)" }}>
              <option value="">{t("studio.menuOpensSide")}</option>
              {props.pages.map((pg) => (
                <option key={pg.slug} value={pg.slug}>
                  {pg.title}
                </option>
              ))}
            </select>
          </label>
        ) : null}
        <Rule />
        <Colors
          palette={props.palette}
          rows={[
            { label: t("studio.background"), value: header.background, onChange: (background) => set({ background: background ?? undefined }) },
            { label: t("studio.textColor"), value: header.color, onChange: (color) => set({ color: color ?? undefined }) },
          ]}
        />
        <details>
          <summary className="cursor-pointer">{t("studio.inDark")}</summary>
          <div className="flex flex-col gap-2.5 pt-2">
            <Colors
              palette={props.palette}
              rows={[
                { label: t("studio.background"), value: header.dark_background, onChange: (dark_background) => set({ dark_background: dark_background ?? undefined }) },
                { label: t("studio.textColor"), value: header.dark_color, onChange: (dark_color) => set({ dark_color: dark_color ?? undefined }) },
              ]}
            />
          </div>
        </details>
      </div>
    </div>
  );
}

/**
 * 109 The bottom tabs, as in the dashboard's editor and more: each tab's
 * name (in the language being edited), icon or own picture and what it
 * opens, in order; past five, the fifth on is in the More tab. Then how the
 * bar looks: its colours, corners, the space around it, the names' font and
 * when they show, and a round button in the middle.
 */
function TabsPanel(props: Props) {
  const t = useDashT();
  const { tabs } = props;
  const style = props.tabBar ?? {};
  const setStyle = (patch: Partial<TabBarStyle>) => {
    const next: Record<string, unknown> = { ...style, ...patch };
    for (const key of Object.keys(next)) if (next[key] === undefined || next[key] === null || next[key] === 0 || next[key] === "always") delete next[key];
    props.onTabBar(Object.keys(next).length ? (next as TabBarStyle) : undefined);
  };
  const setTab = (i: number, patch: Partial<LayoutTab>) => props.onTabs(tabs.map((x, j) => (j === i ? { ...x, ...patch } : x)));
  const move = (i: number, by: -1 | 1) => {
    const next = [...tabs];
    const [tab] = next.splice(i, 1);
    next.splice(i + by, 0, tab!);
    props.onTabs(next);
  };
  const other = props.lang !== props.defaultLang;
  const labelOf = (tab: LayoutTab) => (other ? ((tab.translations?.[props.lang]?.label as string | undefined) ?? "") : tab.label);
  const setLabel = (i: number, label: string) => {
    const tab = tabs[i]!;
    if (!other) setTab(i, { label });
    else setTab(i, { translations: { ...tab.translations, [props.lang]: { ...tab.translations?.[props.lang], label } } });
  };
  const add = () =>
    props.onTabs([...tabs, { id: newBlockId("t"), label: t("studio.tabN", { n: tabs.length + 1 }), icon: "star", target: props.pages[0] ? { type: "page", page_slug: props.pages[0].slug } : { type: "screen", screen: (props.screens[0]?.value ?? "account") as Action["screen"] } }]);
  // The middle of the bar: a tab only when three or five show and it isn't More.
  const shown = tabs.length > LAYOUT_LIMITS.shownTabs ? LAYOUT_LIMITS.shownTabs : tabs.length;
  const middle = shown % 2 === 1 && shown >= 3 ? tabs[(shown - 1) / 2] : undefined;
  const field = "h-[34px] w-full rounded-lg bg-white px-2.5 text-[13px]";
  const line = { border: "1px solid var(--sf-line)" };
  return (
    <div className="min-h-0 flex-1 overflow-y-auto">
      <div className="flex flex-col gap-3.5 px-4 py-3.5">
        <p className="m-0 text-xs" style={{ color: "var(--sf-muted)" }}>
          {t("studio.tabBarHint")}
        </p>
        <ol className="m-0 flex list-none flex-col gap-2.5 p-0">
          {tabs.map((tab, i) => (
            <li key={tab.id} data-studio-tab-edit={tab.id} className="flex flex-col gap-2 rounded-xl p-2.5" style={line}>
              <div className="flex items-center gap-1">
                <b className="flex-1">{t("studio.tabN", { n: i + 1 })}</b>
                {tabs.length > LAYOUT_LIMITS.shownTabs && i >= LAYOUT_LIMITS.shownTabs - 1 ? (
                  <span className="rounded-full px-2 py-px text-[11px]" style={{ background: "var(--sf-soft)" }}>
                    {t("studio.tabInMore")}
                  </span>
                ) : null}
                <button type="button" aria-label={t("studio.tabUp", { n: i + 1 })} title={t("studio.tabUp", { n: i + 1 })} disabled={i === 0} onClick={() => move(i, -1)} className="h-7 w-7 rounded-lg border-0 bg-transparent disabled:opacity-40">
                  <Glyph name="arrow_upward" size={16} />
                </button>
                <button type="button" aria-label={t("studio.tabDown", { n: i + 1 })} title={t("studio.tabDown", { n: i + 1 })} disabled={i === tabs.length - 1} onClick={() => move(i, 1)} className="h-7 w-7 rounded-lg border-0 bg-transparent disabled:opacity-40">
                  <Glyph name="arrow_downward" size={16} />
                </button>
                <button
                  type="button"
                  aria-label={t("studio.tabRemove", { n: i + 1 })}
                  title={t("studio.tabRemove", { n: i + 1 })}
                  disabled={tabs.length <= LAYOUT_LIMITS.minTabs}
                  onClick={() => props.onTabs(tabs.filter((x) => x.id !== tab.id))}
                  className="h-7 w-7 rounded-lg border-0 bg-transparent disabled:opacity-40"
                >
                  <Glyph name="delete" size={16} />
                </button>
              </div>
              <label className="flex flex-col gap-1">
                <span style={{ color: "var(--sf-muted)" }}>{t("studio.tabName")}</span>
                <input value={labelOf(tab)} placeholder={other ? tab.label : undefined} maxLength={20} onChange={(e) => setLabel(i, e.target.value)} className={field} style={line} dir={isRtl(props.lang) ? "rtl" : undefined} />
              </label>
              <IconPicker id={`tab-${tab.id}-icon`} label={t("studio.tabIcon")} value={tab.icon} onChange={(icon) => setTab(i, { icon: icon ?? tab.icon })} />
              <OwnIcon
                id={`tab-${tab.id}-own-icon`}
                value={tab.icon_url}
                onChange={(icon_url) => {
                  if (icon_url) setTab(i, { icon_url });
                  else props.onTabs(tabs.map((x, j) => (j === i ? (({ icon_url: _drop, ...rest }) => (void _drop, rest))(x) : x)));
                }}
              />
              <TapAction id={`tab-${tab.id}-target`} action={tab.target} onChange={(target) => target && setTab(i, { target })} pages={props.pages} sources={props.sources} screens={props.screens} pickable={props.pickable} />
            </li>
          ))}
        </ol>
        <button type="button" disabled={tabs.length >= LAYOUT_LIMITS.maxTabs} onClick={add} className="flex h-9 items-center justify-center gap-1.5 rounded-lg bg-white font-bold disabled:opacity-50" style={line}>
          <Glyph name="add" size={18} />
          {t("studio.addTab")}
        </button>
        <Rule />
        <Heading>{t("studio.tabBarLook")}</Heading>
        <div role="group" aria-label={t("studio.tabBarDesign")} className="flex flex-col gap-1.5">
          <span style={{ color: "var(--sf-muted)" }}>{t("studio.tabBarDesign")}</span>
          <div className="grid grid-cols-2 gap-1.5">
            {([undefined, ...TAB_BAR_DESIGNS] as const).map((design) => {
              const on = style.design === design;
              return (
                <button
                  key={design ?? "template"}
                  type="button"
                  aria-pressed={on}
                  data-tab-design={design ?? "template"}
                  onClick={() => setStyle({ design })}
                  className="flex flex-col items-stretch gap-1 rounded-lg bg-white p-1.5 text-start text-xs"
                  style={on ? { border: "2px solid #3D63FF", color: "var(--sf-select-ink)", fontWeight: 700 } : line}
                >
                  <TabDesignSample design={design} brand={style.active ?? props.palette[0] ?? "#3D63FF"} />
                  {t(`studio.tabDesign_${design ?? "template"}` as DashKey)}
                </button>
              );
            })}
          </div>
        </div>
        <Colors
          palette={props.palette}
          rows={[
            { label: t("studio.background"), value: style.background, onChange: (background) => setStyle({ background }) },
            { label: t("studio.tabActive"), value: style.active, onChange: (active) => setStyle({ active }) },
            { label: t("studio.tabInactive"), value: style.inactive, onChange: (inactive) => setStyle({ inactive }) },
            // 258 The ledger's line over the open tab.
            ...(style.design === "ledger" ? [{ label: t("studio.tabIndicator"), value: style.indicator, onChange: (indicator: string | null) => setStyle({ indicator }) }] : []),
          ]}
        />
        <details>
          <summary className="cursor-pointer">{t("studio.inDark")}</summary>
          <div className="flex flex-col gap-2.5 pt-2">
            <Colors
              palette={props.palette}
              rows={[
                { label: t("studio.background"), value: style.dark_background, onChange: (dark_background) => setStyle({ dark_background }) },
                { label: t("studio.tabActive"), value: style.dark_active, onChange: (dark_active) => setStyle({ dark_active }) },
                { label: t("studio.tabInactive"), value: style.dark_inactive, onChange: (dark_inactive) => setStyle({ dark_inactive }) },
                ...(style.design === "ledger" ? [{ label: t("studio.tabIndicator"), value: style.dark_indicator, onChange: (dark_indicator: string | null) => setStyle({ dark_indicator }) }] : []),
              ]}
            />
            <p className="m-0 text-xs" style={{ color: "var(--sf-muted)" }}>
              {t("studio.tabBarDarkHint")}
            </p>
          </div>
        </details>
        <RangeField label={t("studio.tabBarRadius")} value={style.radius ?? 0} min={0} max={32} unit="px" fallback={0} onChange={(radius) => setStyle({ radius })} />
        <RangeField label={t("studio.tabBarMargin")} value={style.margin ?? 0} min={0} max={24} unit="px" fallback={0} onChange={(margin) => setStyle({ margin })} />
        <FontPicker id="tab-bar-font" label={t("studio.tabBarFont")} value={style.font ?? ""} labels={props.fontLabels} compact placeholder={t("studio.appFont")} onChange={(family) => setStyle({ font: family || null })} />
        <div role="group" aria-label={t("studio.tabLabels")} className="flex flex-col gap-1.5">
          <span style={{ color: "var(--sf-muted)" }}>{t("studio.tabLabels")}</span>
          <div className="flex gap-1">
            {TAB_LABELS.map((when) => {
              const on = (style.labels ?? "always") === when;
              return (
                <button key={when} type="button" aria-pressed={on} onClick={() => setStyle({ labels: when })} className="h-8 flex-1 rounded-lg bg-white px-1.5 text-xs" style={on ? { border: "2px solid #3D63FF", color: "var(--sf-select-ink)", fontWeight: 700 } : line}>
                  {t(`studio.tabLabels_${when}` as DashKey)}
                </button>
              );
            })}
          </div>
        </div>
        {middle ? <Check label={t("studio.tabCenter")} checked={style.center === middle.id} onChange={(on) => setStyle({ center: on ? middle.id : null })} /> : null}
        <Check label={t("studio.tabAvatar")} checked={style.avatar === true} onChange={(on) => setStyle({ avatar: on || undefined })} />
        <p className="m-0 text-xs" style={{ color: "var(--sf-muted)" }}>
          {middle ? `${t("studio.tabCenterHint")} ` : ""}
          {t("studio.tabBarApp")}
        </p>
      </div>
    </div>
  );
}

/** 119 A tiny bar in one of the designs: three tabs, the middle one open. */
function TabDesignSample({ design, brand }: { design: TabBarDesign | undefined; brand: string }) {
  const grey = "#B8B4C9";
  const box = (open: boolean, size = 9) => <span style={{ width: size, height: size, borderRadius: 3, background: open ? brand : grey }} />;
  const name = (open: boolean, colour = open ? brand : "#D6D3E0") => <span style={{ width: 10, height: 2, borderRadius: 2, background: colour }} />;
  const col = (children: ReactNode, extra: CSSProperties = {}) => <span style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2, ...extra }}>{children}</span>;
  const tab = (open: boolean, key: number) => {
    switch (design) {
      case "pill":
      case "island":
      case "float":
        return open ? <span key={key} style={{ display: "flex", alignItems: "center", gap: 3, padding: "2px 6px", borderRadius: 8, background: brand }}><span style={{ width: 7, height: 7, borderRadius: 2, background: "#FFFFFF" }} /><span style={{ width: 12, height: 3, borderRadius: 2, background: "#FFFFFF" }} /></span> : <span key={key} style={{ width: 9, height: 9, borderRadius: 3, background: design === "island" ? "#6F7A75" : grey }} />;
      case "bubble":
      case "segment":
        return open ? <span key={key} style={{ display: "flex", alignItems: "center", gap: 3, padding: "2px 6px", borderRadius: 8, background: design === "segment" ? "#FFFFFF" : `${brand}26`, boxShadow: design === "segment" ? "0 1px 3px rgba(14,13,36,.18)" : undefined }}><span style={{ width: 7, height: 7, borderRadius: 2, background: brand }} /><span style={{ width: 12, height: 3, borderRadius: 2, background: brand }} /></span> : box(false);
      case "dot":
        return <span key={key}>{col(<>{box(open)}<span style={{ width: 3, height: 3, borderRadius: 2, background: open ? brand : "transparent" }} /></>)}</span>;
      case "line":
        return <span key={key}>{col(<>{box(open)}{name(open)}</>, { borderTop: `2px solid ${open ? brand : "transparent"}`, paddingTop: 2 })}</span>;
      // 259 The ledger: flat on a hairline, a short line over the open tab.
      case "ledger":
        return <span key={key}>{col(<><span style={{ width: 8, height: 2, borderRadius: 1, marginBottom: 1, background: open ? brand : "transparent" }} />{box(open, 8)}{name(open)}</>)}</span>;
      case "minimal":
        return <span key={key}>{col(<>{box(open, 7)}<span style={{ width: 8, height: 2, borderRadius: 2, background: open ? brand : "#D6D3E0" }} /></>)}</span>;
      case "glass":
        return <span key={key}>{col(<><span style={{ padding: "1px 4px", borderRadius: 6, background: open ? "rgba(255,255,255,.9)" : "transparent" }}>{box(open)}</span>{name(open)}</>)}</span>;
      case "notch":
        return open ? <span key={key} style={{ width: 14, height: 14, borderRadius: "50%", background: brand, marginTop: -10, boxShadow: "0 0 0 3px #F6F4FB" }} /> : <span key={key}>{col(<>{box(false)}{name(false)}</>)}</span>;
      case "lift":
        return open ? <span key={key}>{col(<><span style={{ width: 14, height: 14, borderRadius: "50%", background: brand, marginTop: -12, border: "2px solid #FFFFFF" }} />{name(true)}</>)}</span> : <span key={key}>{col(<>{box(false)}{name(false)}</>)}</span>;
      case "outline":
        return <span key={key}>{col(<><span style={{ padding: "1px 4px", borderRadius: 6, border: `1.5px solid ${open ? brand : "transparent"}` }}>{box(open, 7)}</span>{name(open)}</>)}</span>;
      case "square":
        return <span key={key}>{col(<><span style={{ padding: 2, borderRadius: 4, background: open ? brand : "transparent" }}><span style={{ display: "block", width: 7, height: 7, borderRadius: 2, background: open ? "#FFFFFF" : grey }} /></span>{name(open)}</>)}</span>;
      case "text":
        return <span key={key} style={{ width: 16, height: 3, borderRadius: 2, background: open ? brand : grey, boxShadow: open ? `0 3px 0 -1px ${brand}` : undefined }} />;
      case "folder":
        return open ? <span key={key} style={{ alignSelf: "flex-start", marginTop: -3, padding: "4px 6px 6px", borderRadius: "6px 6px 0 0", background: "#F6F4FB" }}>{box(true)}</span> : <span key={key} style={{ width: 9, height: 9, borderRadius: 3, background: "rgba(255,255,255,.75)" }} />;
      case "drop":
        return <span key={key} style={{ position: "relative" }}>{open ? <span style={{ position: "absolute", top: -9, left: -3, width: 15, height: 5, borderRadius: "0 0 6px 6px", background: brand }} /> : null}{col(<>{box(open)}{name(open)}</>)}</span>;
      case "glow":
        return <span key={key}>{col(<><span style={{ width: 9, height: 9, borderRadius: 3, background: open ? brand : grey, boxShadow: open ? `0 0 6px ${brand}` : undefined }} />{name(open)}</>)}</span>;
      // 129 The dock: icons only, the open one a filled circle.
      case "dock":
        return open ? <span key={key} style={{ width: 14, height: 14, borderRadius: "50%", background: brand }} /> : <span key={key} style={{ width: 8, height: 8, borderRadius: 3, background: grey }} />;
      // 131.22 The petal: the middle tab a raised bloom ringed in the bar's colour.
      case "petal":
        return open ? <span key={key} style={{ width: 16, height: 16, borderRadius: "50% 50% 50% 18%", transform: "rotate(-45deg)", marginTop: -12, background: `linear-gradient(135deg, ${brand}, #E8A486)`, boxShadow: "0 0 0 3px #FFF6F2, 0 3px 6px rgba(0,0,0,.2)" }} /> : <span key={key} style={{ width: 9, height: 9, borderRadius: "50% 50% 50% 20%", background: grey }} />;
      case "colours": {
        const c = ["#1F6F5C", "#B26A00", "#2F4FB5"][key] ?? brand;
        return <span key={key} style={{ width: 13, height: 13, borderRadius: "50%", background: `${c}26`, border: open ? `1.5px solid ${c}` : "1.5px solid transparent", display: "flex", alignItems: "center", justifyContent: "center" }}><span style={{ width: 5, height: 5, borderRadius: 2, background: c }} /></span>;
      }
      default:
        return <span key={key}>{col(<><span style={{ padding: "1px 4px", borderRadius: 6, background: open ? `${brand}22` : "transparent" }}>{box(open)}</span>{name(open)}</>)}</span>;
    }
  };
  const track: CSSProperties =
    design === "island"
      ? { margin: "0 14px", borderRadius: 999, background: "#121614" }
      : design === "dock"
        ? { margin: "0 22px", borderRadius: 999, background: "#FFFFFF", boxShadow: "0 3px 8px rgba(0,0,0,.18)" }
      : design === "petal"
        ? { margin: "0 6px", borderRadius: 12, background: "linear-gradient(180deg,#FFFFFF,#FBE9E4)", boxShadow: "0 3px 8px rgba(142,36,69,.18)" }
      : design === "float"
        ? { margin: "0 4px", borderRadius: 9, background: "#2A1810", boxShadow: "0 3px 8px rgba(0,0,0,.18)" }
      : design === "segment"
        ? { margin: "0 4px", borderRadius: 8, background: "#E3E7E5" }
        : design === "folder"
          ? { background: brand }
          : design === "glass"
            ? { margin: "0 4px", borderRadius: 10, background: "linear-gradient(120deg,#F2B544,#E2623A 45%,#1F6F5C)" }
            : design === "ledger"
              ? { borderRadius: 0, background: "#FFFFFF", borderTop: "1px solid #E4E1EC" }
              : { background: "#F6F4FB" };
  return (
    <span aria-hidden="true" style={{ display: "flex", justifyContent: "space-around", alignItems: "center", height: 26, borderRadius: 7, overflow: "visible", ...track }}>
      {[0, 1, 2].map((i) => tab(i === 1, i))}
    </span>
  );
}

function PagePanel(props: Props) {
  const t = useDashT();
  return (
    <div className="min-h-0 flex-1 overflow-y-auto">
      <div className="flex flex-col gap-3.5 px-4 py-3.5">
        <p className="m-0" style={{ color: "var(--sf-muted)" }}>
          {t("studio.nothingSelected")}
        </p>
        <Rule />
        <Colors
          palette={props.palette}
          rows={[
            { label: t("studio.pageBackground"), value: props.page.background, onChange: (background) => props.onPage({ background: background ?? undefined }) },
            { label: `${t("studio.pageBackground")} · ${t("studio.inDark")}`, value: props.page.dark_background, onChange: (dark_background) => props.onPage({ dark_background: dark_background ?? undefined }) },
          ]}
        />
        <Check label={t("studio.showTabs")} checked={props.page.show_tabs !== false} onChange={(on) => props.onPage({ show_tabs: on ? undefined : false })} />
        {props.pageColours ? <PageColoursControl {...props.pageColours} palette={props.palette} /> : null}
        {/* 120 The app's own screen under the page's elements. */}
        <label className="flex flex-col gap-1 font-bold">
          {t("studio.pageScreen")}
          <select
            value={props.page.screen ?? ""}
            onChange={(e) => {
              const screen = (e.target.value || undefined) as StudioPage["screen"];
              // The header lying over the page can't lie over a screen.
              // 228 The product page is the page alone: its photos can lie under that header.
              props.onPage({ screen, ...(screen && screen !== "product" && props.page.header?.type === "transparent" ? { header: { ...props.page.header, type: "title_search" } } : {}) });
            }}
            className="h-9 rounded-lg px-2 font-normal"
            style={{ border: "1px solid var(--sf-line)" }}
          >
            <option value="">{t("studio.pageScreenNone")}</option>
            {props.pageScreens.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
          </select>
          <span className="text-xs font-normal" style={{ color: "var(--sf-muted)" }}>
            {t("studio.pageScreenHint")}
          </span>
        </label>
        {/* 130.21 The look of the app's system screens, for the whole project. */}
        {props.system ? <SystemLookControl look={props.system.look} onLook={props.system.onLook} busy={props.system.busy} /> : null}
        <p className="m-0 text-xs" style={{ color: "var(--sf-muted)" }}>
          {t("studio.keyboard")}
        </p>
      </div>
    </div>
  );
}

/**
 * 258 Every page's colours by day and by night, for the whole project: the
 * background, the cards and bars and (by day) the links. One cleared is the
 * app's own colour again.
 */
function PageColoursControl({ value, onChange, palette }: { value: PageColours; onChange: (key: keyof PageColours, value: string | null) => void; palette: string[] }) {
  const t = useDashT();
  const row = (key: keyof PageColours) => ({ label: t(`studio.pageColour_${key}` as DashKey), value: value[key] ?? null, onChange: (v: string | null) => onChange(key, v) });
  return (
    <div className="flex flex-col gap-2" data-page-colours="">
      <span className="font-bold">{t("studio.pageColours")}</span>
      {/* The app's own page colours first (never another app's), then the editor's. */}
      <Colors palette={[...new Set([APP_PAGE.light, "#FFFFFF", APP_PAGE.dark, "#17162E", ...palette])]} rows={PAGE_COLOUR_KEYS.map(row)} />
      <span className="text-xs" style={{ color: "var(--sf-muted)" }}>
        {t("studio.pageColoursHint")}
      </span>
    </div>
  );
}

/** 115.14 A marketplace section: which one, and for the places, how many, which and in what order. */
/** 123 Which of the student's cards a `learning` element is. */
function LearningControls({ node, onChange, lang, defaultLang }: { node: StudioNode; onChange: (patch: Partial<StudioNode>) => void; lang: LanguageCode; defaultLang: LanguageCode }) {
  const t = useDashT();
  type Learning = NonNullable<StudioNode["learning"]>;
  const style = node.learning?.style ?? "card";
  // 258 The plate's kicker and button, in the language being edited; its colours.
  const panel = style === "panel" && (node.learning?.section === "continue" || node.learning?.section === "live");
  const setColour = (key: "accent" | "dark_accent" | "tint" | "dark_tint" | "idle" | "dark_idle", value: string | undefined) => {
    const next: Learning = { ...(node.learning ?? { section: "continue" }) };
    if (value) next[key] = value;
    else delete next[key];
    onChange({ learning: next });
  };
  const colour = (label: string, key: "accent" | "dark_accent" | "tint" | "dark_tint" | "idle" | "dark_idle") => (
    <label key={key} className="flex items-center justify-between gap-2">
      <span>{label}</span>
      <span className="flex items-center gap-1">
        <input type="color" value={node.learning?.[key] ?? "#D4202B"} onChange={(e) => setColour(key, e.target.value.toUpperCase())} className="h-7 w-10 cursor-pointer rounded-md bg-white p-0.5" style={{ border: "1px solid var(--sf-line)" }} />
        {node.learning?.[key] ? (
          <button type="button" onClick={() => setColour(key, undefined)} className="rounded-md bg-white px-2 py-0.5 text-xs" style={{ border: "1px solid var(--sf-line)" }}>
            {t("studio.liveLookAccentReset")}
          </button>
        ) : null}
      </span>
    </label>
  );
  const panelControls = panel ? (
    <div className="flex flex-col gap-2" data-learning-panel-controls="">
      <label className="flex flex-col gap-1 font-bold">
        {t("studio.learningPanelKicker")}
        <input value={titleOf(node, lang, defaultLang)} maxLength={120} onChange={(e) => onChange(withTitle(node, e.target.value, lang, defaultLang))} placeholder={lang === defaultLang ? undefined : (node.title ?? "")} className="h-9 rounded-lg px-2.5 font-normal" style={{ border: "1px solid var(--sf-line)" }} />
      </label>
      {node.learning?.section === "continue" ? (
        <label className="flex flex-col gap-1 font-bold">
          {t("studio.learningPanelButton")}
          <input value={textOf(node, lang, defaultLang)} maxLength={60} onChange={(e) => onChange(withText(node, e.target.value, lang, defaultLang))} placeholder={lang === defaultLang ? undefined : (node.text ?? "")} className="h-9 rounded-lg px-2.5 font-normal" style={{ border: "1px solid var(--sf-line)" }} />
        </label>
      ) : null}
      {colour(t("studio.learningPanelAccent"), "accent")}
      {colour(t("studio.learningPanelDarkAccent"), "dark_accent")}
      {node.learning?.section === "live" ? colour(t("studio.learningPanelTint"), "tint") : null}
      {node.learning?.section === "live" ? colour(t("studio.learningPanelDarkTint"), "dark_tint") : null}
      {node.learning?.section === "live" ? colour(t("studio.learningPanelIdle"), "idle") : null}
      {node.learning?.section === "live" ? colour(t("studio.learningPanelDarkIdle"), "dark_idle") : null}
      <span className="text-xs font-normal" style={{ color: "var(--sf-muted)" }}>
        {t("studio.learningPanelHint")}
      </span>
    </div>
  ) : null;
  return (
    <div className="flex flex-col gap-3">
      <label className="flex flex-col gap-1 font-bold">
        {t("studio.learningSection")}
        <select
          value={node.learning?.section ?? "continue"}
          onChange={(e) => onChange({ learning: { ...node.learning, section: e.target.value as Learning["section"], ...(style !== "card" ? { style } : {}) } })}
          className="h-9 rounded-lg px-2 font-normal"
          style={{ border: "1px solid var(--sf-line)" }}
        >
          {STUDIO_LEARNING_SECTIONS.map((s) => (
            <option key={s} value={s}>
              {t(`studio.learning_${s}` as DashKey)}
            </option>
          ))}
        </select>
        <span className="text-xs font-normal" style={{ color: "var(--sf-muted)" }}>
          {t("studio.learningHint")}
        </span>
      </label>
      {/* 128.8 On a photo, as the approved academy home draws them. */}
      <label className="flex flex-col gap-1 font-bold">
        {t("studio.learningStyle")}
        <select
          value={style}
          onChange={(e) => {
            const { style: _old, ...rest } = node.learning ?? { section: "continue" as const };
            void _old;
            onChange({ learning: { ...rest, ...(e.target.value !== "card" ? { style: e.target.value as Learning["style"] } : {}) } });
          }}
          className="h-9 rounded-lg px-2 font-normal"
          style={{ border: "1px solid var(--sf-line)" }}
        >
          {STUDIO_LEARNING_STYLES.map((s) => (
            <option key={s} value={s}>
              {t(`studio.learningStyle_${s}` as DashKey)}
            </option>
          ))}
        </select>
      </label>
      {/* 130.18 This week's days under a streak. */}
      {node.learning?.section === "streak" ? (
        <label className="flex flex-col gap-1 font-bold">
          {t("studio.learningDays")}
          <select
            value={node.learning.days ?? ""}
            onChange={(e) => {
              const { days: _old, ...rest } = node.learning!;
              void _old;
              onChange({ learning: { ...rest, ...(e.target.value ? { days: e.target.value as Learning["days"] } : {}) } });
            }}
            className="h-9 rounded-lg px-2 font-normal"
            style={{ border: "1px solid var(--sf-line)" }}
          >
            <option value="">{t("studio.learningDays_none")}</option>
            {STUDIO_LEARNING_DAYS.map((d) => (
              <option key={d} value={d}>
                {t(`studio.learningDays_${d}` as DashKey)}
              </option>
            ))}
          </select>
        </label>
      ) : null}
      {panelControls}
    </div>
  );
}

/** 128 A shade over the element's picture (an image, a background picture, a photo hero's photo), darker at its ends, so words on it read. */
function ScrimFields({ node, onChange, palette }: { node: StudioNode; onChange: (patch: Partial<StudioNode>) => void; palette: string[] }) {
  const t = useDashT();
  return (
    <>
      <Colors palette={palette} rows={[{ label: t("studio.scrim"), value: node.scrim?.color, onChange: (color) => onChange({ scrim: color ? { ...(node.scrim ?? SCRIM_DEFAULT), color } : undefined }) }]} />
      {node.scrim ? (
        <>
          <RangeField label={t("studio.scrimFrom")} value={node.scrim.from} scale={0.01} min={0} max={95} unit="%" onChange={(from) => onChange({ scrim: { ...node.scrim!, from } })} />
          <RangeField label={t("studio.scrimTo")} value={node.scrim.to} scale={0.01} min={0} max={95} unit="%" onChange={(to) => onChange({ scrim: { ...node.scrim!, to } })} />
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={node.scrim.angle === 90} onChange={(e) => onChange({ scrim: { ...node.scrim!, angle: e.target.checked ? 90 : undefined } })} />
            {t("studio.scrimAcross")}
          </label>
        </>
      ) : null}
    </>
  );
}

/** 128 Which part of the family's school day a `school` element is. */
function SchoolControls({ node, onChange }: { node: StudioNode; onChange: (patch: Partial<StudioNode>) => void }) {
  const t = useDashT();
  return (
    <label className="flex flex-col gap-1 font-bold">
      {t("studio.schoolSection")}
      <select value={node.school?.section ?? "today"} onChange={(e) => onChange({ school: { section: e.target.value as NonNullable<StudioNode["school"]>["section"] } })} className="h-9 rounded-lg px-2 font-normal" style={{ border: "1px solid var(--sf-line)" }}>
        {STUDIO_SCHOOL_SECTIONS.map((s) => (
          <option key={s} value={s}>
            {t(`studio.school_${s}` as DashKey)}
          </option>
        ))}
      </select>
      <span className="text-xs font-normal" style={{ color: "var(--sf-muted)" }}>
        {t("studio.schoolHint")}
      </span>
    </label>
  );
}

/** 128 Whose order a live order card follows. */
function LiveStatusControls({ node, onChange }: { node: StudioNode; onChange: (patch: Partial<StudioNode>) => void }) {
  const t = useDashT();
  const live = node.live_status ?? { source: "food_order" as const };
  return (
    <div className="flex flex-col gap-2">
      <label className="flex flex-col gap-1 font-bold">
        {t("studio.liveSource")}
        <select value={live.source} onChange={(e) => onChange({ live_status: { ...live, source: e.target.value as NonNullable<StudioNode["live_status"]>["source"] } })} className="h-9 rounded-lg px-2 font-normal" style={{ border: "1px solid var(--sf-line)" }}>
          {STUDIO_LIVE_SOURCES.map((s) => (
            <option key={s} value={s}>
              {t(`studio.live_${s}` as DashKey)}
            </option>
          ))}
        </select>
        <span className="text-xs font-normal" style={{ color: "var(--sf-muted)" }}>
          {t("studio.liveHint")}
        </span>
      </label>
      {/* 130 The live cards' premium looks. */}
      <label className="flex flex-col gap-1 font-bold">
        {t("studio.liveLook")}
        <select value={live.style ?? "card"} onChange={(e) => onChange({ live_status: { ...live, style: e.target.value === "card" ? undefined : (e.target.value as NonNullable<typeof live.style>) } })} className="h-9 rounded-lg px-2 font-normal" style={{ border: "1px solid var(--sf-line)" }}>
          {STUDIO_LIVE_STATUS_STYLES.map((s) => (
            <option key={s} value={s}>
              {t(`studio.liveLook_${s}` as DashKey)}
            </option>
          ))}
        </select>
      </label>
      <LiveLookControls node={node} onChange={onChange} />
    </div>
  );
}

function MarketControls({ node, onChange }: { node: StudioNode; onChange: (patch: Partial<StudioNode>) => void }) {
  const t = useDashT();
  const market: StudioMarket = node.market ?? { section: "vendors" };
  const set = (patch: Partial<StudioMarket>) => onChange({ market: { ...market, ...patch } });
  const setCard = (patch: Partial<NonNullable<StudioMarket["card"]>>) => {
    const card = { ...(market.card ?? {}), ...patch };
    if (card.radius === undefined) delete card.radius;
    if (!card.hide?.length) delete card.hide;
    set({ card: card.radius !== undefined || card.hide ? card : undefined });
  };
  const places = market.section === "vendors" || market.section === "offers";
  return (
    <div className="flex flex-col gap-2">
      <label className="flex flex-col gap-1 font-bold">
        {t("studio.marketSection")}
        <select value={market.section} onChange={(e) => onChange({ market: { section: e.target.value as StudioMarket["section"] } })} className="h-9 rounded-lg px-2 font-normal" style={{ border: "1px solid var(--sf-line)" }}>
          {STUDIO_MARKET_SECTIONS.map((s) => (
            <option key={s} value={s}>
              {t(`studio.market_${s}` as DashKey)}
            </option>
          ))}
        </select>
        <span className="text-xs font-normal" style={{ color: "var(--sf-muted)" }}>
          {t("studio.marketHint")}
        </span>
      </label>
      {market.section === "address" ? (
        // 128 The big greeting with the search, or a flat bar with the soonest delivery time.
        <Segments label={t("studio.marketStyle")} value={market.style === "bar" ? "bar" : "cards"} onChange={(style) => set({ style: style === "bar" ? "bar" : undefined })} options={(["cards", "bar"] as const).map((v) => ({ value: v, label: t(v === "bar" ? "studio.marketStyle_bar" : "studio.marketStyle_hero") }))} />
      ) : null}
      {places ? (
        <>
          <Segments label={t("studio.marketStyle")} value={market.style ?? "cards"} onChange={(style) => set({ style: style === "cards" ? undefined : style })} options={STUDIO_MARKET_STYLES.filter((v) => v !== "bar").map((v) => ({ value: v, label: t(`studio.marketStyle_${v}` as DashKey) }))} />
          <Segments label={t("studio.marketKind")} value={market.kind ?? "all"} onChange={(kind) => set({ kind: kind === "all" ? undefined : kind })} options={STUDIO_MARKET_KINDS.map((v) => ({ value: v, label: t(`studio.marketKind_${v}` as DashKey) }))} />
          <label className="flex flex-col gap-1 font-bold">
            {t("studio.marketSort")}
            <select value={market.sort ?? "recommended"} onChange={(e) => set({ sort: e.target.value === "recommended" ? undefined : (e.target.value as StudioMarket["sort"]) })} className="h-9 rounded-lg px-2 font-normal" style={{ border: "1px solid var(--sf-line)" }}>
              {STUDIO_MARKET_SORTS.map((s) => (
                <option key={s} value={s}>
                  {t(`studio.marketSort_${s}` as DashKey)}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1 font-bold">
            {t("studio.marketTag")}
            <input value={market.tag ?? ""} maxLength={60} onChange={(e) => set({ tag: e.target.value.trim() ? e.target.value : undefined })} className="h-9 rounded-lg px-2.5 font-normal" style={{ border: "1px solid var(--sf-line)" }} />
            <span className="text-xs font-normal" style={{ color: "var(--sf-muted)" }}>
              {t("studio.marketTagHint")}
            </span>
          </label>
          <Check label={t("studio.marketFree")} checked={market.free_delivery === true} onChange={(on) => set({ free_delivery: on ? true : undefined })} />
          <RangeField label={t("studio.marketLimit")} value={market.limit ?? 10} min={1} max={40} unit={t("studio.unitItems")} fallback={10} onChange={(limit) => set({ limit: limit === 10 ? undefined : limit })} />
          {/* Editor audit 3.4: each place's card, its corners and the facts it shows. */}
          <span className="mt-1 font-bold">{t("studio.marketCard")}</span>
          <RangeField
            label={t("studio.corners")}
            value={market.card?.radius ?? 24}
            min={0}
            max={32}
            unit="px"
            fallback={24}
            presets={[{ value: 0 }, { value: 12 }, { value: 24 }, { value: 32 }]}
            onChange={(radius) => setCard({ radius: radius === 24 ? undefined : radius })}
          />
          <div className="flex flex-wrap gap-x-3 gap-y-1">
            {STUDIO_MARKET_CARD_FACTS.map((fact) => (
              <Check
                key={fact}
                label={t(`studio.marketFact_${fact}` as DashKey)}
                checked={!(market.card?.hide ?? []).includes(fact)}
                onChange={(on) => {
                  const hide = (market.card?.hide ?? []).filter((f) => f !== fact);
                  setCard({ hide: on ? (hide.length ? hide : undefined) : [...hide, fact] });
                }}
              />
            ))}
          </div>
        </>
      ) : null}
    </div>
  );
}
