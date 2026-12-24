"use client";

import { isRtl } from "@/lib/i18n/locales";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type DragEvent, type MouseEvent, type ReactNode } from "react";
import Link from "next/link";
import { deleteStudioDesignAction, deleteStudioTemplateAction, loadStudioDesignAction, saveStudioDesignAction, saveStudioTemplateAction, uploadDesignPictureAction } from "@/app/actions/studio";
import { discardLayoutDraftAction, publishLayoutAction, restoreLayoutVersionAction, saveLayoutDraftAction, uploadOwnFontAction, type LayoutSaveResult } from "@/app/actions/pages";
import { shareMediaAction } from "@/app/actions/media";
import type { LayoutHistoryEntry } from "@/lib/pages/layout";
import { useDashLang, useDashT, useKnownText } from "@/components/dashboard-i18n";
import { useOurPages } from "@/components/our-pages";
import { StudioView, type ScreenPartInfo, type StudioEditing, type StudioLook } from "@/components/studio/view";
import { quickAddOn } from "@/components/studio/quick-add";
import { screenDrawing, screenLookSection } from "@/lib/studio/screen-drawing";
import { launchPictures, withLaunchPictures, type StudioScreens } from "@/lib/studio/screens";
import { fontsOfPage, useStudioFonts } from "@/components/studio/fonts";
import type { DashKey } from "@/i18n/dashboard";
import type { Pickable, PickableEntry } from "@/lib/hosted/pages/pickable";
import type { MarketCanvas } from "@/lib/studio/market-canvas";
import type { ScreenOption } from "@/lib/pages/sources";
import { uniqueSlug } from "@/lib/pages/model";
import { editedTranslations, placeholdersIn, type StoreFacts } from "@/lib/pages/template-translations";
import { appLanguageName } from "@/lib/i18n/language-names";
import { moreLabel } from "@/lib/pages/tab-bar";
import { STUDIO_HEADER_TYPES, type ItemSource, type LanguageCode, type LayoutContent, type LayoutPage, type LayoutTab, type StudioHeader, type StudioNode, type StudioPage } from "@/lib/pages/types";
import { duplicateNode, historyOf, holdsChildren, insertNode, isInside, moveNode, placeOf, pushHistory, redo, removeNode, undo, updateNode, wrapNode, type History } from "@/lib/studio/edit";
import { ELEMENTS, elementInfo, newNode, newNodeId, type NewText } from "@/lib/studio/elements";
import { ENTRANCE_EASING, entranceFrom } from "@/lib/studio/motion";
// 129.11–129.20 The premium elements' words.
import type { PremiumWords } from "@/components/studio/premium";
import { SECTIONS, sectionsFor, TEMPLATES, templatesFor, type ProjectKind, type SectionContext, type TemplateInfo } from "@/lib/studio/sections";
import { appWord, appWords, premiumAppWords } from "@/lib/studio/app-words";
import { PAGE_TEMPLATES } from "@/lib/studio/page-templates";
import { mainScreenOfApp } from "@/lib/app/kinds";
// 129.21–129.24 The Premium group's maps.
import { PREMIUM_MAPS, type PremiumMapWords } from "@/lib/studio/premium-maps";
import { CLIPBOARD_KEY, forPaste, readCopied, readStyle, STYLE_CLIPBOARD_KEY, styleOf, stylePatch } from "@/lib/studio/clipboard";
import { findNode, studioPageOpeners } from "@/lib/studio/tree";
import { formatList } from "@/i18n/format";
import { applyTextStyle, textStylesOf, textStyleUse } from "@/lib/studio/text-styles";
import { forTablet, tabletPatch } from "@/lib/studio/tablet";
import { automaticSize, backToAutomatic, byHand, sizedByHand } from "@/lib/studio/auto-size";
import { DESIGN_FILE_EXTENSION, LOOK_COLOURS, designPages, designSection, fontsIn, picturesIn, readDesignFile, withoutFonts, withPictures, writeDesignFile, type DesignFile, type DesignFileFont, type DesignFilePicture, type DesignKind } from "@/lib/studio/design-file";
import { applyWholeDesign, demoProjectLook, designName, designPageCount, designsFor, isNewDesign, makeDesign } from "@/lib/studio/designs";
import type { OwnDesignView } from "@/lib/studio/own-designs";
import { canvasWords, type CanvasWords } from "./canvas-words";
import { DesignsGallery, type GalleryDesign } from "./designs-gallery";
import { PublishHistory } from "./publish-history";
import { TextStylesPanel } from "./text-styles-panel";
import { download, fileName, fromBase64, readFont, readPicture, type OwnFontFiles } from "./design-io";
import { fontUpload, ImportDialog, type ImportChoice } from "./import-dialog";
import { Inspector, type InspectorTab } from "./inspector";
import { STORIES_HREF } from "./slider-slides";
import { LeftPanel, NewTag, elementLabel, type LeftTab, type MyTemplate } from "./left-panel";
import { HistoryPanel } from "./history-panel";
import { ByHandDialog } from "./by-hand-dialog";
import { describeStep } from "@/lib/studio/history-labels";
import { StudioMark } from "../mark";
import { DRAG_TYPE, Glyph, STUDIO_COLORS as C, type DragPayload } from "./shared";
import { seedSamplesAction } from "@/app/actions/samples";
import { applyDemoScreensAction, applyDesignLookAction } from "@/app/actions/studio-screens";
// 130.21 The system screens' look chosen here.
import { saveSystemLookAction } from "@/app/actions/studio-screens";
import { sourcesIn } from "@/lib/samples/lists";
import { appShows, type SaveStatus } from "./publish-state";
import { fitZoom, ZOOM_STEPS, zoomOf, type ZoomChoice } from "@/lib/studio/zoom";
import { textColourFor, wordTranslations } from "@/lib/studio/new-text";
import { nameIn, parentName } from "@/lib/studio/layer-names";
import { designContext } from "@/lib/studio/design-language";
import { canvasPage, pageColoursOf, withPageColour } from "@/lib/studio/page-colours";
import { atPageLimit, newPageTitle, pageTitles, PAGE_TITLE_MAX, renamedPage } from "@/lib/studio/page-titles";
import { LAYOUT_LIMITS } from "@/lib/pages/types";
import type { EditorRefused } from "@/lib/pages/editor-access";
import { REFUSED_EVENT, refusedAnswer } from "./refused";
import type { ShopTypeId } from "@/lib/studio/shop-types";
import type { StudioDemoId } from "@/lib/demo/constants";

/**
 * 103R.4 Yallapp Studio's editor, as the owner approved it: the dark bar on
 * top (pages, phone size, language, undo, saved, preview, publish), the
 * elements and layers on one side, the page in a phone on a dotted board in
 * the middle, and the selected element's design, motion and data on the
 * other side. Everything can be dragged anywhere; the draft saves itself.
 */

type Device = "small" | "phone" | "tablet";
type Status = SaveStatus;

const DEVICES: Record<Device, { width: number; height: number; radius: number; icon: string; iconSize: number }> = {
  small: { width: 330, height: 680, radius: 40, icon: "smartphone", iconSize: 18 },
  phone: { width: 360, height: 760, radius: 44, icon: "smartphone", iconSize: 20 },
  tablet: { width: 620, height: 860, radius: 32, icon: "tablet", iconSize: 20 },
};
const AUTOSAVE_MS = 1200;
/** Editor audit 3.1: a failed save is sent again after 4 s, then 8, 16, 32, and at most every minute. */
const RETRY_MS = 4000;
const RETRY_MAX_MS = 60_000;
/** Changes this close together (typing in a field) are one undo step. */
const JOIN_MS = 1000;

export interface StudioEditorProps {
  initial: {
    draft: LayoutContent;
    savedAt: string;
    published: { version: string; at: string } | null;
    /** App audit: the draft has changes the app doesn't show until it's published. */
    changes?: boolean;
    /** Editor audit 3.3: the kept publishes, newest first. */
    history?: LayoutHistoryEntry[];
  };
  app: { id: string; name: string; brand: string; logoUrl: string | null };
  sources: ItemSource[];
  categorySources: ItemSource[];
  screens: ScreenOption[];
  /** 120 The screens a page can be drawn around: the tabs' and those opened from them. */
  pageScreens: { value: string; label: string }[];
  pickable: Pickable;
  myTemplates: MyTemplate[];
  previewHref: string;
  /** 132.61 The QR code of the app's preview with the saved draft (drawn on the server), for the phone. */
  phoneQr?: ReactNode;
  /** 132.71 The same preview for 7 days, to send to the team. */
  shareUrl?: string;
  fontCount: number;
  startSlug: string | null;
  /** 174.5 The element to select when the editor opens (a jump from What's missing). */
  startSelect?: string | null;
  /** 174.5 The store's facts the template's placeholders stand for, as the app fills them. */
  placeholderFacts?: StoreFacts;
  studioOnPlan: boolean;
  /** 174.4 The plan leaves motion out of what the app gets: the plans that have it, and where plans are chosen. */
  motionOff?: { plans: string[]; href: string } | null;
  /** 103R.7 The project's type: its own templates and sections come first. */
  kind: ProjectKind;
  /** 258 The app's site: a client's own template (Bedo Pro) is offered on its site alone. */
  site?: string | null;
  /** 247 The shop types whose own elements are offered (lib/studio/shop-types.ts shopElementsOf); missing: none. */
  shopElements?: ShopTypeId | "any" | null;
  /** 247 The shop type's demo (or the flower shop's) its whole designs start with (lib/studio/shop-types.ts shopDemoOf); 250 #46 the premium academy's, for a project started as it (designs.ts projectDemoOf). */
  shopDemo?: StudioDemoId | null;
  /** Templates = demos: the tabs of the kind's Studio demo, set with its whole design; null without a demo. */
  demoTabs: LayoutTab[] | null;
  /** 108.2 The project's own fonts, with their files (exported with a design). */
  ownFonts: OwnFontFiles[];
  /** 108.7 The account's own whole designs, and the project type's name for the designs window. */
  ownDesigns: OwnDesignView[];
  kindName: string;
  /** 112.4 The platform's address, for Yallapp's pictures in ready sections. */
  pictureBase: string;
  /** 115.14 A marketplace's places, offers, cuisines and orders, drawn by its `market` elements; null for other projects. */
  market?: MarketCanvas | null;
  /** 124.8 The looks chosen in Studio › Screens, as the app gets them (`Config.screens`), for the screens the canvas draws; null: the app's own. */
  studioScreens?: StudioScreens | null;
  /** 124.8 Studio › Screens, where a screen's look is chosen; null when the project has none. */
  screensHref?: string | null;
  /** 128 The canvas's sample words in each of the project's languages Studio has words in. */
  canvasWords?: Partial<Record<LanguageCode, CanvasWords>>;
}

export function StudioEditor(props: StudioEditorProps) {
  const t = useDashT();
  const fontLabels = { arabicOnly: t("common.fontsArabicOnly"), none: t("common.fontsNone"), sample: t("common.fontsSample"), hint: t("common.fontsHint", { count: props.fontCount }) };
  const known = useKnownText();
  const dashLang = useDashLang();
  const guide = useOurPages()("/docs/studio-elements");
  // 124.11 The main colour and the screens' looks a whole design brings are the app's: kept here once saved.
  const [brand, setBrand] = useState(props.app.brand);
  const [studioScreens, setStudioScreens] = useState<StudioScreens | null>(props.studioScreens ?? null);
  // 130.21 While the system screens' look is being saved.
  const [systemBusy, setSystemBusy] = useState(false);
  const app = { ...props.app, brand };

  const [history, setHistory] = useState<History<LayoutContent>>(() => historyOf(props.initial.draft));
  const layout = history.present;
  // Editor audit 3.3: the project's text styles and how many elements follow each.
  const textStyles = useMemo(() => textStylesOf(layout), [layout]);
  const textStyleCount = useMemo(() => textStyleUse(layout), [layout]);
  const [chosenSlug, setSlug] = useState(() => layout.pages.find((p) => p.slug === props.startSlug)?.slug ?? layout.pages.find((p) => p.studio)?.slug ?? layout.pages[0]?.slug ?? "");
  const [chosenId, setSelectedId] = useState<string | null>(() => props.startSelect ?? null);
  // 258 After undo, redo or a jump the page may be gone: the first page then, nothing selected on it.
  const pageGone = !layout.pages.some((p) => p.slug === chosenSlug);
  const slug = pageGone ? (layout.pages.find((p) => p.studio)?.slug ?? layout.pages[0]?.slug ?? "") : chosenSlug;
  const onPage = layout.pages.find((p) => p.slug === slug)?.studio;
  // And an element no longer there is no longer selected.
  const selectedId = pageGone || (chosenId && chosenId !== "header" && chosenId !== "tabs" && (!onPage || !findNode(onPage.body, chosenId))) ? null : chosenId;
  // 181 A story's ring picked on the canvas, or its fields in the inspector.
  const [storyPicked, setStoryPicked] = useState<{ id: string; index: number } | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [device, setDevice] = useState<Device>("phone");
  const [lang, setLang] = useState<LanguageCode>(layout.languages.default);
  const [dark, setDark] = useState(false);
  // 180.11 Signed out first: what a new customer sees.
  const [signedIn, setSignedIn] = useState(false);
  // 248 The phone fitted to the board's space at first (lib/studio/zoom.ts), 50 to 125 percent when chosen.
  const [zoomChoice, setZoomChoice] = useState<ZoomChoice>("fit");
  const [fit, setFit] = useState(100);
  const [zoomOpen, setZoomOpen] = useState(false);
  const [leftTab, setLeftTab] = useState<LeftTab>("elements");
  const [inspectorTab, setInspectorTab] = useState<InspectorTab>("design");
  const [drop, setDrop] = useState<{ parentId: string; index: number } | null>(null);
  const [status, setStatus] = useState<Status>("saved");
  const [savedAt, setSavedAt] = useState(props.initial.savedAt);
  // 258 The app's colour and screens a whole design's step wrote, to put back on Undo (and again on Redo).
  const appLooks = useRef(new WeakMap<LayoutContent, { back: () => void; again: () => void }>());
  // 258 The draft this editor last loaded or saved: a save over a newer one is refused.
  const savedAtRef = useRef(props.initial.savedAt);
  // App audit: the saved draft differs from what the app shows (its last publish).
  const [unpublished, setUnpublished] = useState(props.initial.changes ?? false);
  const [problem, setProblem] = useState<string | null>(null);
  // 258 The session ended: saves wait (the changes stay here) until the owner signs in again.
  const [signedOut, setSignedOut] = useState(false);
  // 258 The plan refused the last publish: said apart from the save state (the draft is saved).
  const [planProblem, setPlanProblem] = useState<string | null>(null);
  // 258 The open page renamed from the pages menu: its name in each language.
  const [renaming, setRenaming] = useState<Record<string, string> | null>(null);
  const [discarding, setDiscarding] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [publishing, setPublishing] = useState(false);
  const [publishes, setPublishes] = useState<LayoutHistoryEntry[]>(props.initial.history ?? []);
  const [restoring, setRestoring] = useState(false);
  const [myTemplates, setMyTemplates] = useState(props.myTemplates);
  const [pagesOpen, setPagesOpen] = useState(false);
  // 174.5 The template's [placeholders] still on a page: the app leaves them out until the owner writes them.
  const toWrite = useMemo(() => placeholdersIn(layout, props.placeholderFacts ?? {}, { appName: props.app.name }), [layout, props.placeholderFacts, props.app.name]);
  const goTo = (spot: { slug: string; id: string | null }) => {
    setSlug(spot.slug);
    setSelectedId(spot.id);
    setPagesOpen(false);
    if (spot.id) requestAnimationFrame(() => document.querySelector(`[data-studio-node="${CSS.escape(spot.id!)}"]`)?.scrollIntoView({ block: "center" }));
  };
  // A jump from What's missing: the element in sight once drawn.
  useEffect(() => {
    if (props.startSelect) requestAnimationFrame(() => document.querySelector(`[data-studio-node="${CSS.escape(props.startSelect!)}"]`)?.scrollIntoView({ block: "center" }));
  }, [props.startSelect]);
  const [newTitle, setNewTitle] = useState("");
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  // 132.74 A template seen before it replaces the page: its page, made once, is the one used.
  const [previewing, setPreviewing] = useState<{ title: string; page: StudioPage } | null>(null);
  // 132.61 "On my phone": the preview's QR code under its button.
  const [phoneOpen, setPhoneOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  // 159 An element of automatic size about to change by hand: Studio asks first; `change` is the inspector's, made once the owner says so.
  const [askHand, setAskHand] = useState<{ id: string; change: Partial<StudioNode> | null } | null>(null);
  const [ownFonts, setOwnFonts] = useState(props.ownFonts);
  const [designsOpen, setDesignsOpen] = useState(false);
  const [ownDesigns, setOwnDesigns] = useState(props.ownDesigns);
  // 107.1 Re-reads what was copied after copying here (other tabs tell through the storage event).
  const [, setCopies] = useState(0);
  const [now, setNow] = useState(() => Date.now());

  const dragging = useRef<DragPayload | null>(null);
  // 156 The app's name, as templates wrote it into words, for telling their translations from the owner's.
  const appNameRef = useRef(props.app.name);
  const dirty = useRef(false);
  const edits = useRef(0);
  const lastChange = useRef<{ at: number; key: string }>({ at: 0, key: "" });
  const board = useRef<HTMLDivElement>(null);
  // 248 The zoom that fits the phone in the board, under its tools, kept as the window or the phone's size changes.
  useLayoutEffect(() => {
    const el = board.current;
    if (!el) return;
    const measure = () => {
      const style = getComputedStyle(el);
      const tools = el.querySelector<HTMLElement>("[data-studio-canvas-tools]");
      const toolsHeight = tools ? tools.offsetHeight + parseFloat(getComputedStyle(tools).marginBottom || "0") : 0;
      const space = {
        width: el.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight),
        height: el.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom) - toolsHeight,
      };
      setFit(fitZoom(DEVICES[device], space));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [device]);
  // 108.2 The draft as it is now, for work that waits (an import saving its pictures).
  const latest = useRef(history.present);
  useEffect(() => {
    latest.current = history.present;
  }, [history.present]);

  const def = layout.languages.default;
  const editLang = layout.languages.available.includes(lang) ? lang : def;
  const page = layout.pages.find((p) => p.slug === slug) ?? layout.pages[0] ?? null;
  const studio = page?.studio ?? null;
  const source = props.sources[0] ?? null;
  const selected = studio && selectedId && selectedId !== "header" && selectedId !== "tabs" ? findNode(studio.body, selectedId) : null;
  const pageTitle = (p: LayoutPage) => (editLang !== def ? (p.translations?.[editLang]?.title as string | undefined) : undefined) || p.title || p.slug;
  // 249 #31 A page in the editor's own menus: in the language being edited when it isn't the main one, else in the dashboard's
  // language where the page has it (its translation, or the word Studio wrote, "Home"); the owner's own name as written.
  const pageLabel = (p: LayoutPage) => (editLang !== def ? pageTitle(p) : pageInDashboard(p, dashLang, def, props.app.name));

  const look: StudioLook = {
    name: app.name,
    logoUrl: app.logoUrl,
    brand: app.brand,
    font: layout.appearance.font_family ?? layout.appearance.font ?? "Cairo",
    tabs: layout.tabs,
    activeTab: layout.tabs.find((tab) => tab.target.type === "page" && tab.target.page_slug === page?.slug)?.id ?? null,
    // 109 The bar's look, and More in the language being edited.
    tabBar: layout.tab_bar,
    moreLabel: moreLabel(editLang),
    accent: layout.appearance.secondary_color,
    // 258 The look's page colours by day and by night.
    pageColours: pageColoursOf(layout.appearance),
  };
  // 258 The phone's page behind the elements: the look's by day or by night, else the app's own.
  const canvasBackground = canvasPage(dark, look.pageColours);
  // 124.6 The canvas in the fonts the app draws the page in (the look's and each element's), not the dashboard's.
  useStudioFonts(fontsOfPage(studio?.body, look.font), ownFonts);
  const palette = useMemo(() => [...new Set([brand, layout.appearance.secondary_color, "#FFFFFF", "#0E0D24", "#F4EFE6", "#FF5A1F"].filter((c): c is string => !!c))], [brand, layout.appearance.secondary_color]);
  // 123 The sample learning of the student's cards and the greeting header; 128 the live order card's and the school's sample family:
  // in the language being edited, as the app shows them (Studio's own language when the project's isn't one of Studio's).
  const sample = props.canvasWords?.[editLang] ?? canvasWords(t);
  const liveWords = sample.live;
  const learningWords = sample.learning;
  const greeting = sample.greeting;
  const schoolWords = sample.school;
  // 129.11–129.20 The premium elements' words on the canvas, and their first words when added.
  const premiumWords = Object.fromEntries((["setPrice", "monthly", "yearly", "perMonth", "perYear", "popular", "addLabel", "reviewsNote", "orderNote"] as const).map((k) => [k, t(`studio.pmw_${k}` as DashKey)])) as unknown as PremiumWords;
  // 128.11 A new premium element's and premium map's words are the app's (lib/studio/app-words.ts), in the dashboard's language.
  const premiumNew = premiumAppWords(dashLang, app.name);
  const premiumText = premiumNew.content;
  // 124.8 The app's screen under the page: drawn as the app draws it in the look chosen in Studio › Screens, else said so.
  const screenName = studio?.screen ? known(props.pageScreens.find((s) => s.value === studio.screen)?.label ?? studio.screen) : "";
  const looksAt = screenLookSection(studio?.screen, props.kind.type, studioScreens);
  const screenPart: ScreenPartInfo | undefined = studio?.screen
    ? {
        name: screenName,
        drawing: screenDrawing(studio.screen, props.kind.type, studioScreens),
        looksHref: props.screensHref && looksAt ? `${props.screensHref}#${looksAt}` : null,
        words: { drawnLook: t("studio.screenDrawnLook"), drawnOwn: t("studio.screenDrawnOwn"), open: t("studio.screenOpenLooks"), hint: t("studio.screenDrawnHint", { screen: screenName }) },
        // 127 The screen's real content where the project has it (else its samples), not grey rows.
        entries: screenEntries(studio.screen, props.pickable, editLang),
      }
    : undefined;
  const words = { price: t("studio.price"), addPicture: t("studio.addPicture"), addVideo: t("studio.addVideo"), send: t("studio.send"), search: t("studio.search"), days: t("studio.days"), hours: t("studio.hours"), minutes: t("studio.minutes"), seconds: t("studio.seconds"), copy: t("studio.copyCode") };
  const kindSections = useMemo(() => sectionsFor(props.kind, { categories: props.categorySources.length > 0 }), [props.kind, props.categorySources]);
  // Editor audit 3.3: the page templates (About, FAQ) come before the blank page, beside the rest.
  const kindTemplates = useMemo(() => {
    const list = templatesFor(props.kind, { site: props.site });
    return [...list.filter((x) => x.id !== "blank"), ...PAGE_TEMPLATES, ...list.filter((x) => x.id === "blank")];
  }, [props.kind, props.site]);
  const mainScreen = useMemo(() => mainScreenOfApp({ appType: props.kind.type, vertical: props.kind.vertical }), [props.kind]);
  const sectionContext: SectionContext = {
    brand: app.brand,
    source,
    // 130.62 The project's kind, for the landing templates' photos, words, screens and live card.
    kind: props.kind,
    // 183 What `brand`'s "Start now" opens: the project's main screen.
    main: mainScreen,
    w: appWords(dashLang, app.name),
    app: app.name,
    lang: dashLang,
    // 112.4 Yallapp's pictures, and the products a look's spots open.
    picture: (file: string) => `${props.pictureBase}/design-pictures/${file}`,
    entries: source === "products" ? (props.pickable.items.products ?? []).slice(0, 3) : undefined,
  };
  // 129.21–129.24 A premium map's sample words.
  const premiumMapWords: PremiumMapWords = premiumNew.map;
  // 193 Leqaa's looks: Add to cart under each product's card, as in the app.
  const quickAdd = quickAddOn(props.kind.type, studioScreens?.checkout);
  // 131 The flash sale's and the coupon's words on the canvas.
  const commerceWords = {
    flash: newFlashWord(),
    left: t("studio.canvasLeft"),
    soldOut: t("studio.canvasSoldOut"),
    endsIn: t("studio.canvasEndsIn"),
    copy: t("studio.copyCode"),
    off: t("studio.canvasOff"),
    days: t("studio.days"),
    hours: t("studio.hours"),
    minutes: t("studio.minutes"),
    seconds: t("studio.seconds"),
    sample: t("studio.canvasSample"),
    saleSample: t("studio.canvasSaleSample"),
    couponSample: t("studio.canvasCouponSample"),
  };
  function newFlashWord() {
    return appWord(dashLang, "newFlash", app.name);
  }
  // 128.11 A new element's words are the app's (lib/studio/app-words.ts), in the dashboard's language.
  const newText = (key: NewText) =>
    appWord(
      dashLang,
      (
        {
          text: "newText",
          button: "newButton",
          search: "newSearch",
          ratings: "newRatings",
          field: "newField",
          question: "newQuestion",
          answer: "newAnswer",
          tab: "newTab",
          ended: "newEnded",
          bullets: "newBullets",
          flash: "newFlash",
          sizeFinder: "newSizeFinder",
          sizeButton: "newSizeButton",
          swatches: "newSwatches",
          swatchButton: "newSwatchButton",
          quiz: "newQuiz",
          quizQuestion: "newQuizQuestion",
          quizAnswers: "newQuizAnswers",
          quizResult: "newQuizResult",
          quizResultText: "newQuizResultText",
          quizButton: "newQuizButton",
        } as const
      )[key],
      app.name,
    );

  // ——— Changes, undo and the draft saving itself ———

  /** One change to the whole draft; `key` joins quick changes to one field into one undo step. */
  // 174 A step that says what it was itself (a version brought back), where comparing the designs can't.
  const stepNames = useRef(new WeakMap<LayoutContent, string>());
  const nextStepName = useRef<string | null>(null);
  const change = useCallback((next: (current: LayoutContent) => LayoutContent, key = "") => {
    const name = nextStepName.current;
    nextStepName.current = null;
    const now = Date.now();
    const join = key !== "" && key === lastChange.current.key && now - lastChange.current.at <= JOIN_MS;
    lastChange.current = { at: now, key };
    setHistory((h) => {
      const made = next(h.present);
      if (made === h.present) return h;
      // 156 A translation the owner wrote is marked as theirs; the template's translations of a text they changed go.
      const value = editedTranslations(h.present, made, { appName: appNameRef.current });
      if (name) stepNames.current.set(value, name);
      return join ? { ...h, present: value } : pushHistory(h, value);
    });
    edits.current += 1;
    dirty.current = true;
    setStatus("unsaved");
    setNotice(null);
  }, []);

  const changePage = useCallback(
    (next: (page: StudioPage) => StudioPage, key = "") =>
      change((current) => {
        const target = current.pages.find((p) => p.slug === slug);
        if (!target?.studio) return current;
        const studio2 = next(target.studio);
        if (studio2 === target.studio) return current;
        return { ...current, pages: current.pages.map((p) => (p.slug === slug ? { ...p, studio: studio2, updated_at: new Date().toISOString() } : p)) };
      }, key),
    [change, slug],
  );

  // 132.73 Back (or forward) to one step of the history, as so many presses of Undo or Redo.
  function jumpTo(index: number) {
    lastChange.current = { at: 0, key: "" };
    setHistory((h) => {
      let x = h;
      while (x.past.length > index && x.past.length) x = undo(x);
      while (x.past.length < index && x.future.length) x = redo(x);
      return x;
    });
    setNotice(null);
    edits.current += 1;
    dirty.current = true;
    setStatus("unsaved");
  }

  function step(back: boolean) {
    lastChange.current = { at: 0, key: "" };
    // 258 A whole design's step: the app's colour and screens follow it back and forth.
    const leaving = back ? history.present : history.future[0];
    const looks = leaving ? appLooks.current.get(leaving) : undefined;
    if (looks) (back ? looks.back : looks.again)();
    setHistory((h) => (back ? undo(h) : redo(h)));
    setNotice(null);
    edits.current += 1;
    dirty.current = true;
    setStatus("unsaved");
  }

  const applied = useCallback(
    (r: LayoutSaveResult, sent: number) => {
      if (!r.ok && r.planRefused) {
        // 258 Saved, but the plan doesn't take it: the save state says saved, the bar says why it isn't published.
        savedAtRef.current = r.planRefused.savedAt;
        setSavedAt(r.planRefused.savedAt);
        setUnpublished(r.planRefused.changes);
        setNow(Date.now());
        setProblem(null);
        setSignedOut(false);
        setPlanProblem(known(r.errors[0] ?? ""));
        setNotice(t("studio.planRefusedNotice", { problem: known(r.errors[0] ?? "") }));
        if (edits.current === sent) {
          dirty.current = false;
          setStatus("saved");
        }
        return false;
      }
      if (!r.ok && r.signedOut) {
        // 258 Signed out: nothing saved and nothing lost; the changes wait here for the owner to sign in again.
        setStatus("unsaved");
        setSignedOut(true);
        setProblem(known(r.errors[0] ?? ""));
        return false;
      }
      if (!r.ok) {
        if (edits.current === sent) setStatus("invalid");
        setProblem(known(r.errors[0] ?? ""));
        // 258 Changed elsewhere since: offered to load it, never saved over.
        if (r.conflict && window.confirm(t("studio.draftConflict"))) {
          dirty.current = false;
          window.location.reload();
        }
        return false;
      }
      savedAtRef.current = r.savedAt;
      setSavedAt(r.savedAt);
      setUnpublished(r.changes);
      setNow(Date.now());
      setProblem(null);
      setSignedOut(false);
      if (edits.current === sent) {
        dirty.current = false;
        setStatus("saved");
      }
      return true;
    },
    [known, t],
  );

  // Editor audit 3.1: a save that didn't reach the server is sent again on
  // its own, sooner at first and then less often, until it goes through.
  const [retry, setRetry] = useState(0);
  const failures = useRef(0);
  const save = useCallback(
    async (draft: LayoutContent) => {
      const sent = edits.current;
      setStatus("saving");
      try {
        applied(await saveLayoutDraftAction(JSON.stringify(draft), { appId: props.app.id, savedAt: savedAtRef.current }), sent);
        failures.current = 0;
      } catch {
        setStatus("unsaved");
        setProblem(t("studio.saveRetrying"));
        failures.current += 1;
        const wait = Math.min(RETRY_MAX_MS, RETRY_MS * 2 ** Math.min(failures.current - 1, 4));
        setTimeout(() => setRetry((n) => n + 1), wait);
      }
    },
    [applied, t, props.app.id],
  );

  useEffect(() => {
    if (!dirty.current) return;
    const timer = setTimeout(() => void save(layout), AUTOSAVE_MS);
    return () => clearTimeout(timer);
  }, [layout, retry, save]);

  // "Saved 2 seconds ago" stays true as time passes.
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 15_000);
    return () => clearInterval(timer);
  }, []);

  // Leaving with changes that aren't saved yet asks first.
  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      if (dirty.current) e.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, []);

  // 258 Any of the editor's actions answering that the person can't now (./refused.ts): signed out shows Sign in again,
  // and nothing on the canvas is lost.
  useEffect(() => {
    const told = (e: Event) => {
      const r = (e as CustomEvent<EditorRefused>).detail;
      if (r.signedOut) setSignedOut(true);
      setNotice(known(r.errors[0] ?? ""));
    };
    window.addEventListener(REFUSED_EVENT, told);
    return () => window.removeEventListener(REFUSED_EVENT, told);
  }, [known]);

  async function publish() {
    setPublishing(true);
    setNotice(null);
    const sent = edits.current;
    try {
      const r = await publishLayoutAction(JSON.stringify(layout), { appId: props.app.id });
      if (r.ok) setPlanProblem(null);
      if (applied(r, sent) && r.ok) setNotice(!props.studioOnPlan ? t("studio.publishedOff") : toWrite.length ? `${t("studio.published")} ${t("studio.publishedToWrite", { count: toWrite.length })}` : t("studio.published"));
      if (r.ok && r.history) setPublishes(r.history);
    } catch {
      setProblem(t("pages.cantSave"));
      // 132.54 Said on the bar, whatever the draft's state: a publish that didn't go through never looks like nothing happened.
      setNotice(t("studioKit.publishFailed"));
    } finally {
      setPublishing(false);
    }
  }

  /**
   * Editor audit 3.3: an earlier publish back as the draft, as one change
   * (undo puts back what was there). What's published stays until the next publish.
   */
  async function restorePublish(entry: LayoutHistoryEntry) {
    const when = new Date(entry.at).toLocaleString(dashLang, { dateStyle: "medium", timeStyle: "short" });
    if (!window.confirm(t("studio.restoreConfirm", { date: when }))) return;
    setRestoring(true);
    try {
      const r = await restoreLayoutVersionAction(entry.number, { appId: props.app.id });
      if (!r.ok) {
        setNotice(known(r.errors[0] ?? ""));
        return;
      }
      nextStepName.current = t("studioKit.hist_restored", { date: when });
      change(() => r.draft, `restore:${entry.number}`);
      if (!r.draft.pages.some((p) => p.slug === slug && p.studio)) setSlug(r.draft.pages.find((p) => p.studio)?.slug ?? r.draft.pages[0]?.slug ?? "");
      setSelectedId(null);
      setNotice(t("studio.restored", { date: when }));
    } catch {
      setNotice(t("pages.cantSave"));
    } finally {
      setRestoring(false);
    }
  }

  // ——— Adding, moving and changing elements ———

  /** Where a new element goes when clicked: into the selected layout, after the selected element, or at the end. */
  function placeForNew(p: StudioPage): { parentId: string; index?: number } {
    if (selected && holdsChildren(selected) && selected.type !== "items") return { parentId: selected.id };
    if (selected) {
      const place = placeOf(p.body, selected.id);
      if (place) return { parentId: place.parent.id, index: place.index + 1 };
    }
    return { parentId: p.body.id };
  }

  function nodeFor(payload: DragPayload): StudioNode | null {
    if (payload.kind === "new")
      return newNode(payload.type, {
        source,
        brand: app.brand,
        text: newText,
        orders: props.kind.vertical === "marketplace" ? "market_order" : "food_order",
        // 129 A premium look, and the premium elements' sample words in the dashboard's language (lib/studio/app-words.ts):
        // the motion & media elements' (129.1–129.8, `motion…`) and the content & commerce elements' (129.11–129.20, `premium…`).
        preset: payload.preset,
        premiumWords: premiumNew.motion,
        premium: premiumText,
      });
    if (payload.kind === "section") return SECTIONS.find((s) => s.id === payload.id)?.make(sectionContext) ?? null;
    if (payload.kind === "picture") return { ...newNode("image", { source, brand: app.brand, text: newText }), image_url: payload.url };
    // 129.21–129.24 A premium map, its sample words in the editor's language.
    if (payload.kind === "premium_map") return PREMIUM_MAPS.find((m) => m.id === payload.id)?.make({ newId: newNodeId, words: premiumMapWords }) ?? null;
    return null;
  }

  function add(payload: DragPayload, at?: { parentId: string; index?: number }) {
    if (!studio) return;
    const made = nodeFor(payload);
    if (!made) return;
    const where = at ?? placeForNew(studio);
    // 248 A new Text: its words in the project's language (the others as translations) and the colour of the texts where it lands.
    const translations = wordTranslations("newText", def, layout.languages.available, app.name);
    const node: StudioNode =
      payload.kind === "new" && made.type === "text" && !payload.preset
        ? { ...made, text: appWord(def, "newText", app.name), ...(translations ? { translations } : {}), ...(made.color ? {} : textColourFor(studio.body, where.parentId)) }
        : made;
    // A project's own picture is made public as the media picker does, so the app can show it.
    if (payload.kind === "picture" && payload.share) void shareMediaAction({ id: payload.share }).then(refusedAnswer).catch(() => undefined);
    changePage((p) => insertNode(p, where.parentId, node, where.index));
    setSelectedId(node.id);
    setInspectorTab("design");
  }

  function startWith(make: () => StudioPage) {
    if (!page) return;
    const made = make();
    // 258 The page keeps the screen it is drawn around and whether it shows the tabs.
    const was = page.studio;
    const fresh: StudioPage = { ...made, ...(was?.screen ? { screen: was.screen } : {}), ...(was?.show_tabs !== undefined ? { show_tabs: was.show_tabs } : {}) };
    change((current) => ({ ...current, pages: current.pages.map((p) => (p.slug === page.slug ? { ...p, studio: fresh, updated_at: new Date().toISOString() } : p)) }));
    setSelectedId(null);
  }

  function applyTemplate(id: string) {
    const tpl = TEMPLATES.find((x) => x.id === id) ?? PAGE_TEMPLATES.find((x) => x.id === id);
    if (tpl) startWith(() => tpl.make(designContext(sectionContext, def, app.name)));
  }

  function deleteSelected() {
    if (!studio || !selectedId || selectedId === "tabs") return;
    if (selectedId === "header") {
      changePage((p) => ({ ...p, header: null }));
      setSelectedId(null);
      return;
    }
    if (selectedId === studio.body.id) return;
    const place = placeOf(studio.body, selectedId);
    changePage((p) => removeNode(p, selectedId));
    // 258 Next to it, else what held it; nothing when it had no place.
    const siblings = place?.parent.children ?? [];
    setSelectedId(place ? (siblings[place.index + 1]?.id ?? siblings[place.index - 1]?.id ?? place.parent.id) : null);
  }

  function copySelected() {
    if (!studio || !selectedId || selectedId === "header" || selectedId === "tabs") return;
    const done = duplicateNode(studio, selectedId, newNodeId);
    if (!done) return;
    changePage(() => done.page);
    setSelectedId(done.id);
  }

  // ——— 107.1 Copying and pasting, also to another page or project ———

  function stored(key: string): string | null {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  function store(key: string, value: string) {
    try {
      window.localStorage.setItem(key, value);
    } catch {
      // Private windows may refuse; copying then lasts only on this page.
    }
  }

  const memory = useRef<{ node: string | null; style: string | null }>({ node: null, style: null });

  const copiedRaw = useSyncExternalStore(onStorage, () => stored(CLIPBOARD_KEY) ?? memory.current.node ?? "", () => "");
  const styleRaw = useSyncExternalStore(onStorage, () => stored(STYLE_CLIPBOARD_KEY) ?? memory.current.style ?? "", () => "");
  const hasCopied = readCopied(copiedRaw) !== null;
  const hasStyle = readStyle(styleRaw) !== null;

  function copyToClipboard(cut: boolean) {
    if (!studio || !selected || selected.id === studio.body.id) return;
    const raw = JSON.stringify(selected);
    memory.current.node = raw;
    store(CLIPBOARD_KEY, raw);
    setCopies((n) => n + 1);
    if (cut) deleteSelected();
    setNotice(t(cut ? "studio.cutDone" : "studio.copied"));
  }

  function pasteFromClipboard() {
    if (!studio) return;
    const copied = readCopied(stored(CLIPBOARD_KEY) ?? memory.current.node);
    if (!copied) {
      setNotice(t("studio.nothingCopied"));
      return;
    }
    const node = forPaste(copied, {
      sources: props.sources,
      categorySources: props.categorySources,
      pageSlugs: layout.pages.map((p) => p.slug),
      screens: props.screens.map((s) => s.value),
      newId: newNodeId,
    });
    const where = placeForNew(studio);
    changePage((p) => insertNode(p, where.parentId, node, where.index));
    setSelectedId(node.id);
    setNotice(t("studio.pasted"));
  }

  function copyStyle() {
    if (!selected) return;
    const raw = JSON.stringify(styleOf(selected));
    memory.current.style = raw;
    store(STYLE_CLIPBOARD_KEY, raw);
    setCopies((n) => n + 1);
    setNotice(t("studio.styleCopied"));
  }

  function pasteStyle() {
    if (!selected) return;
    const style = readStyle(stored(STYLE_CLIPBOARD_KEY) ?? memory.current.style);
    if (!style) {
      setNotice(t("studio.nothingCopied"));
      return;
    }
    const id = selected.id;
    changePage((p) => {
      const patch = stylePatch(style);
      // 159 A size it didn't have before is a size by hand: "Back to automatic" puts its own back.
      const node = findNode(p.body, id);
      const drawn = automaticSize(p.body, id);
      const same = (a: unknown, b: unknown) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
      const sized = node && !sizedByHand(node) && (!same(patch.width, drawn.width) || !same(patch.height, drawn.height));
      return updateNode(p, id, sized ? { ...patch, manual_size: byHand(drawn).manual_size } : patch);
    });
    setNotice(t("studio.stylePasted"));
  }

  function selectParent() {
    if (!studio || !selected) return;
    const place = placeOf(studio.body, selected.id);
    if (place) setSelectedId(place.parent.id);
  }

  /** Arrows: the selected element moves before or after its neighbour. */
  function nudge(by: -1 | 1) {
    if (!studio || !selectedId) return;
    const place = placeOf(studio.body, selectedId);
    if (!place) return;
    const to = place.index + by;
    if (to < 0 || to >= (place.parent.children?.length ?? 0)) return;
    changePage((p) => moveNode(p, selectedId, place.parent.id, by > 0 ? to + 1 : to));
  }

  // Delete, Ctrl+Z / Ctrl+Y, Ctrl+D, copying and pasting, the arrows and Escape; never while typing in a field.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // 132.53 Ctrl+S (⌘S on a Mac) saves now, in a field too, instead of the browser saving the web page.
      if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === "s") {
        e.preventDefault();
        if (dirty.current) void save(layout);
        else setNotice(t("studioKit.allSaved"));
        return;
      }
      const el = e.target as HTMLElement | null;
      if (el && (el.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName))) return;
      const mod = e.ctrlKey || e.metaKey;
      const key = e.key.toLowerCase();
      // 107.1 Ctrl+Alt+C and Ctrl+Alt+V copy and paste the style; Ctrl+C, Ctrl+X and Ctrl+V the element.
      if (mod && e.altKey && (e.code === "KeyC" || e.code === "KeyV")) {
        e.preventDefault();
        if (e.code === "KeyC") copyStyle();
        else pasteStyle();
        return;
      }
      if (mod && (key === "c" || key === "x") && selected && !window.getSelection()?.toString()) {
        e.preventDefault();
        copyToClipboard(key === "x");
        return;
      }
      if (mod && key === "v") {
        e.preventDefault();
        pasteFromClipboard();
        return;
      }
      if (!mod && e.key === "?") {
        setShortcutsOpen((v) => !v);
        return;
      }
      if (mod && e.key.toLowerCase() === "z") {
        e.preventDefault();
        step(!e.shiftKey);
      } else if (mod && e.key.toLowerCase() === "y") {
        e.preventDefault();
        step(false);
      } else if (mod && e.key.toLowerCase() === "d") {
        e.preventDefault();
        copySelected();
      } else if (e.key === "Delete" || e.key === "Backspace") {
        if (selectedId) {
          e.preventDefault();
          deleteSelected();
        }
      } else if (e.key === "Escape") {
        setSelectedId(null);
        setPagesOpen(false);
        setZoomOpen(false);
        setShortcutsOpen(false);
        setPhoneOpen(false);
        setPreviewing(null);
      } else if (selectedId && (e.key === "ArrowUp" || e.key === "ArrowDown" || e.key === "ArrowLeft" || e.key === "ArrowRight")) {
        e.preventDefault();
        const rtl = isRtl(editLang);
        const back = e.key === "ArrowUp" || e.key === (rtl ? "ArrowRight" : "ArrowLeft");
        nudge(back ? -1 : 1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  // ——— Dragging ———

  function dragGhost(e: DragEvent, label: string, icon: string) {
    const ghost = document.createElement("div");
    ghost.dir = isRtl(dashLang) ? "rtl" : "ltr";
    // 132.70 Drawn on the page's body, outside the editor: a frame of its own, so it takes Studio's light or dark (`--sf-…`).
    ghost.setAttribute("data-studio-frame", "");
    ghost.setAttribute("style", `position:fixed;top:-200px;inset-inline-start:-200px;display:flex;align-items:center;gap:8px;background:${C.surface};border:1px solid ${C.accent};border-radius:12px;padding:8px 12px;font:700 13px Cairo,system-ui,sans-serif;color:${C.ink};box-shadow:0 10px 24px rgba(14,13,36,0.18);transform:rotate(-4deg)`);
    ghost.innerHTML = `<span class="material-symbols-rounded" style="color:${C.accent};font-size:20px">${icon}</span><span></span><span class="material-symbols-rounded" style="font-size:18px;color:${C.muted}">drag_indicator</span>`;
    (ghost.children[1] as HTMLElement).textContent = label;
    document.body.appendChild(ghost);
    e.dataTransfer.setDragImage(ghost, 20, 20);
    setTimeout(() => ghost.remove(), 0);
  }

  function startDrag(e: DragEvent, payload: DragPayload) {
    dragging.current = payload;
    e.dataTransfer.effectAllowed = payload.kind === "move" ? "move" : "copy";
    e.dataTransfer.setData(DRAG_TYPE, JSON.stringify(payload));
    e.dataTransfer.setData("text/plain", "");
    if (payload.kind === "new") dragGhost(e, elementLabel(t, payload.type, source, payload.preset), (ELEMENTS.find((x) => x.type === payload.type && x.preset === payload.preset) ?? elementInfo(payload.type)).icon);
    else if (payload.kind === "premium_map") dragGhost(e, t(`studio.pmap_${payload.id}` as DashKey), PREMIUM_MAPS.find((m) => m.id === payload.id)?.icon ?? "map");
    else if (payload.kind === "section") dragGhost(e, t(`studio.sec_${payload.id}` as DashKey), SECTIONS.find((s) => s.id === payload.id)?.icon ?? "dashboard");
    else if (payload.kind === "move" && studio) {
      const node = findNode(studio.body, payload.id);
      if (node) dragGhost(e, node.name || elementLabel(t, node.type, node.source ?? source), elementInfo(node.type).icon);
    }
  }

  /** Where the pointer is among a layout's children: the index to drop before. */
  function indexAmong(parent: StudioNode, x: number, y: number): number {
    const kids = parent.children ?? [];
    const rtl = isRtl(editLang);
    const across = parent.type === "row" || parent.type === "slider";
    for (let i = 0; i < kids.length; i++) {
      const el = board.current?.querySelector(`[data-studio-node="${kids[i]!.id}"]`);
      if (!el) continue;
      const r = el.getBoundingClientRect();
      if (parent.type === "grid") {
        if (y < r.top) return i;
        if (y <= r.bottom && (rtl ? x > r.left + r.width / 2 : x < r.left + r.width / 2)) return i;
      } else if (across) {
        if (rtl ? x > r.left + r.width / 2 : x < r.left + r.width / 2) return i;
      } else if (y < r.top + r.height / 2) return i;
    }
    return kids.length;
  }

  /** The place a dragged element would land, over this element. */
  function dropOver(e: DragEvent, node: StudioNode, layers: boolean) {
    if (!studio || !dragging.current) return;
    e.preventDefault();
    e.stopPropagation();
    e.dataTransfer.dropEffect = dragging.current.kind === "move" ? "move" : "copy";
    const moving = dragging.current.kind === "move" ? dragging.current.id : null;
    let target: { parentId: string; index: number } | null = null;
    if (holdsChildren(node) && !layers) target = { parentId: node.id, index: indexAmong(node, e.clientX, e.clientY) };
    else {
      const place = placeOf(studio.body, node.id);
      const box = (e.currentTarget as HTMLElement).getBoundingClientRect();
      if (layers && holdsChildren(node) && e.clientY > box.top + box.height * 0.3 && e.clientY < box.bottom - box.height * 0.3) target = { parentId: node.id, index: node.children?.length ?? 0 };
      else if (place) {
        const across = !layers && (place.parent.type === "row" || place.parent.type === "slider");
        const rtl = isRtl(editLang);
        const after = across ? (rtl ? e.clientX < box.left + box.width / 2 : e.clientX > box.left + box.width / 2) : e.clientY > box.top + box.height / 2;
        target = { parentId: place.parent.id, index: place.index + (after ? 1 : 0) };
      } else target = { parentId: studio.body.id, index: studio.body.children?.length ?? 0 };
    }
    if (target && moving && isInside(studio.body, target.parentId, moving)) target = null;
    // Cards inside a list take their elements from the list's design, not from drops.
    const parent = target ? findNode(studio.body, target.parentId) : null;
    if (parent?.type === "items") target = null;
    if (target?.parentId !== drop?.parentId || target?.index !== drop?.index) setDrop(target);
  }

  function dropHere(e: DragEvent) {
    e.preventDefault();
    e.stopPropagation();
    const payload = dragging.current ?? readPayload(e);
    const at = drop;
    dragging.current = null;
    setDrop(null);
    if (!payload || !at || !studio) return;
    if (payload.kind === "move") {
      changePage((p) => moveNode(p, payload.id, at.parentId, at.index));
      setSelectedId(payload.id);
    } else add(payload, at);
  }

  function endDrag() {
    dragging.current = null;
    setDrop(null);
  }

  // ——— Motion preview: plays the selected element's entrance once ———

  function playMotion() {
    if (!selected) return;
    const el = board.current?.querySelector<HTMLElement>(`[data-studio-node="${selected.id}"]`);
    const m = selected.motion;
    if (!el || !m) return;
    const rtl = isRtl(editLang);
    // 129.8 The entrance as the canvas plays it when the element first shows (lib/studio/motion.ts).
    const first = entranceFrom(m.enter, rtl);
    if (first) el.animate([first, { opacity: 1, transform: "none" }], { duration: m.duration_ms ?? 400, delay: m.delay_ms ?? 0, easing: ENTRANCE_EASING });
    const loops: Record<string, Keyframe[]> = {
      pulse: [{ transform: "scale(1)" }, { transform: "scale(1.05)" }, { transform: "scale(1)" }],
      float: [{ transform: "translateY(0)" }, { transform: "translateY(-6px)" }, { transform: "translateY(0)" }],
      shake: [{ transform: "translateX(0)" }, { transform: "translateX(-4px)" }, { transform: "translateX(4px)" }, { transform: "translateX(0)" }],
    };
    const loop = m.loop && m.loop !== "none" ? loops[m.loop] : null;
    if (loop) el.animate(loop, { duration: 1200, iterations: 2, delay: (m.delay_ms ?? 0) + (first ? (m.duration_ms ?? 400) : 0) });
  }

  // ——— Pages ———

  function addPage() {
    const title = newTitle.trim();
    if (!title || atPageLimit(layout.pages)) return;
    const pageSlug = uniqueSlug(title, layout.pages.map((p) => p.slug));
    // 258 Its name in the language being edited.
    const fresh: LayoutPage = { slug: pageSlug, ...newPageTitle(title, editLang, def), show_title: false, updated_at: new Date().toISOString(), blocks: [], studio: TEMPLATES.find((x) => x.id === "blank")!.make(sectionContext) };
    change((current) => ({ ...current, pages: [...current.pages, fresh] }));
    setSlug(pageSlug);
    setSelectedId(null);
    setNewTitle("");
    setPagesOpen(false);
  }

  /** 124 The open page deleted (never the home), unless a tab, the side menu or another page opens it. */
  function deletePage() {
    if (!page || page.slug === "home" || page === layout.pages[0]) return;
    const name = pageTitle(page);
    const openers = studioPageOpeners(layout, page.slug);
    if (openers.length) {
      const links = formatList(dashLang, openers.map((o) => t(o.kind === "tab" ? "studio.openerTab" : o.kind === "menu" ? "studio.openerMenu" : "studio.openerPage", { name: o.name })));
      setNotice(t("studio.cantDeletePage", { page: name, links }));
      setPagesOpen(false);
      return;
    }
    if (!window.confirm(t("studio.deletePageConfirm", { page: name }))) return;
    const gone = page.slug;
    change((current) => ({ ...current, pages: current.pages.filter((p) => p.slug !== gone) }));
    setSlug(layout.pages.find((p) => p.slug !== gone)?.slug ?? "home");
    setSelectedId(null);
    setPagesOpen(false);
  }

  /** 258 The open page's name in each language, from the pages menu (the main language's is needed). */
  function renamePage() {
    if (!page || !renaming) return;
    const named = renamedPage(page, renaming, layout.languages.available, def);
    if (!named) {
      setNotice(t("studio.renameNeedMain", { lang: appLanguageName(def, dashLang) }));
      return;
    }
    const target = page.slug;
    change((current) => ({ ...current, pages: current.pages.map((p) => (p.slug === target ? { ...named, updated_at: new Date().toISOString() } : p)) }));
    setRenaming(null);
    setPagesOpen(false);
  }

  /**
   * 258 The draft thrown away, back to what's published (or the starting
   * pages): asked first, as it can't be undone.
   */
  async function discardDraft() {
    setPagesOpen(false);
    if (!window.confirm(t(publishes.length ? "studio.discardDraftConfirm" : "studio.discardDraftConfirmNew"))) return;
    setDiscarding(true);
    edits.current += 1;
    const sent = edits.current;
    try {
      const r = await discardLayoutDraftAction({ appId: props.app.id });
      if (!r.ok) {
        applied(r, sent);
        setNotice(known(r.errors[0] ?? ""));
        return;
      }
      lastChange.current = { at: 0, key: "" };
      setHistory(historyOf(r.draft));
      if (!r.draft.pages.some((p) => p.slug === slug)) setSlug(r.draft.pages.find((p) => p.studio)?.slug ?? r.draft.pages[0]?.slug ?? "home");
      setSelectedId(null);
      applied(r, sent);
      setPlanProblem(null);
      setNotice(known(r.message ?? ""));
    } catch {
      setNotice(t("studio.discardDraftFailed"));
    } finally {
      setDiscarding(false);
    }
  }

  async function saveTemplate(name: string): Promise<string | null> {
    if (!studio) return null;
    const r = await saveStudioTemplateAction(name, JSON.stringify(studio));
    if (refusedAnswer(r)) return known(r.errors[0] ?? "");
    if (!r.ok) return known(r.error);
    setMyTemplates((list) => [r.template, ...list]);
    return null;
  }

  async function deleteTemplate(id: string) {
    // 132.55 A saved template can't be brought back: asked first, and said when it didn't go.
    const name = myTemplates.find((x) => x.id === id)?.name ?? "";
    if (!window.confirm(t("studioKit.deleteTemplateConfirm", { name }))) return;
    const r = await deleteStudioTemplateAction(id).catch(() => null);
    if (refusedAnswer(r)) return;
    if (r?.ok) setMyTemplates((list) => list.filter((x) => x.id !== id));
    // 258 Only the person who saved it, or the account owner, can delete it.
    else setNotice(t(r && !r.ok && r.error === "not_yours" ? "studio.deleteNotYours" : "studioKit.deleteTemplateFailed"));
  }

  // ——— 108.2 Designs taken out and brought in as files ———

  /** 124.11 What a project's file carries besides its pages: the look, the tabs and their bar, the main colour and the screens' looks. */
  function projectLook(): NonNullable<DesignFile["look"]> {
    return {
      font: layout.appearance.font_family ?? layout.appearance.font,
      ...(layout.appearance.arabic_font ? { arabic_font: layout.appearance.arabic_font } : {}),
      primary_color: app.brand,
      secondary_color: layout.appearance.secondary_color,
      tabs: layout.tabs,
      ...(layout.tab_bar ? { tab_bar: layout.tab_bar } : {}),
      ...(studioScreens ? { screens: studioScreens } : {}),
      // 258 Its page colours by day and by night.
      ...Object.fromEntries(LOOK_COLOURS.filter((key) => layout.appearance[key]).map((key) => [key, layout.appearance[key]])),
    };
  }

  async function exportDesign(kind: DesignKind) {
    setPagesOpen(false);
    const chosen = kind === "project" ? layout.pages.filter((p) => p.studio) : kind === "page" && page?.studio ? [page] : [];
    const section = kind === "section" && selected ? selected : undefined;
    if (!chosen.length && !section) return;
    setNotice(t("studio.exporting"));
    try {
      const urls = new Set([...chosen.flatMap((p) => picturesIn(p.studio!)), ...(section ? picturesIn(null, section) : [])]);
      // 124.11 The sign-in screen's photo goes with the project too.
      if (kind === "project" && studioScreens?.sign_in?.image_url) urls.add(studioScreens.sign_in.image_url);
      // 124.15 And the launch screen's photos and picture.
      if (kind === "project") for (const url of launchPictures(studioScreens?.launch)) urls.add(url);
      const pictures: Record<string, DesignFilePicture> = {};
      for (const url of urls) {
        const picture = await readPicture(url);
        if (picture) pictures[url] = picture;
      }
      const families = new Set([...chosen.flatMap((p) => fontsIn(p.studio!)), ...(section ? fontsIn(null, section) : [])]);
      if (kind === "project" && layout.appearance.font_family) families.add(layout.appearance.font_family);
      const fonts: DesignFileFont[] = [];
      for (const own of ownFonts.filter((f) => families.has(f.family))) {
        const font = await readFont(own);
        if (font) fonts.push(font);
      }
      const name = kind === "project" ? app.name : kind === "page" && page ? pageTitle(page) : section ? nodeLabel(section) : app.name;
      const text = writeDesignFile({
        kind,
        name,
        made_at: new Date().toISOString(),
        languages: layout.languages,
        pages: chosen.map((p) => ({ slug: p.slug, title: p.title, ...(p.translations ? { translations: p.translations } : {}), studio: p.studio! })),
        ...(section ? { section } : {}),
        ...(kind === "project"
          ? { look: projectLook() }
          : {}),
        pictures,
        fonts,
      });
      download(fileName(name, DESIGN_FILE_EXTENSION), text);
      setNotice(t("studio.exported"));
    } catch {
      setNotice(t("studio.exportFailed"));
    }
  }

  async function runImport(choice: ImportChoice) {
    setImportOpen(false);
    const section = choice.design.kind === "section";
    const design = { ...choice.design, pages: section ? [] : choice.pages.map((i) => choice.design.pages[i]!) };
    const urls = new Set([...design.pages.flatMap((p) => picturesIn(p.studio)), ...(design.section ? picturesIn(null, design.section) : [])]);
    const signInPhoto = design.look?.screens?.sign_in?.image_url;
    if (signInPhoto && (choice.place === "keep_mine" || choice.place === "whole_project")) urls.add(signInPhoto);
    if (choice.place === "keep_mine" || choice.place === "whole_project") for (const url of launchPictures(design.look?.screens?.launch)) urls.add(url);
    const moved = new Map<string, string>();
    const saving = [...urls].filter((url) => design.pictures[url]);
    let failed = 0;
    let busy = false;
    // Pictures already at an address (another site, or saved by the import from Figma) stay there; the page checker says which it takes.
    for (const url of urls) if (!design.pictures[url] && /^https?:\/\//.test(url)) moved.set(url, url);
    for (const [i, url] of saving.entries()) {
      setNotice(t("studio.importing", { done: i, total: saving.length }));
      const picture = design.pictures[url]!;
      const form = new FormData();
      form.set("file", new File([fromBase64(picture.data)], `picture.${picture.type.split("/")[1]}`, { type: picture.type }));
      const r = busy ? null : await uploadDesignPictureAction(form).catch(() => null);
      if (r?.ok) moved.set(url, r.url);
      else {
        failed += 1;
        // 258 Signed out (or not allowed): the rest aren't tried either.
        if (refusedAnswer(r) || (r && r.error === "busy")) busy = true;
      }
    }
    const appFont = new Set(choice.appFont);
    const fontFailed: string[] = [];
    for (const family of choice.addFonts) {
      const form = fontUpload(design, family);
      const r = form ? await uploadOwnFontAction(form).catch(() => null) : null;
      if (r?.ok) setOwnFonts((list) => (list.some((f) => f.family === family) ? list : [...list, { family, previewUrl: "", files: [] }]));
      else {
        appFont.add(family);
        fontFailed.push(`${t("studio.importFontFailed", { family })}${r && !refusedAnswer(r) ? ` ${t(`pages.ownFontErr_${r.error}` as DashKey, { file: r.file ?? "" })}` : ""}`);
      }
    }
    const file = withoutFonts(design, appFont);
    // 108.7 Kept as one of the account's own whole designs, its pictures at their saved addresses.
    // 124.11 Or the whole project taken from it at once.
    if (choice.place === "keep_mine" || choice.place === "whole_project") {
      const photo = file.look?.screens?.sign_in;
      const launch = file.look?.screens?.launch;
      const kept: DesignFile = {
        ...file,
        pages: file.pages.map((p) => ({ ...p, studio: { ...p.studio, ...(p.studio.header ? { header: { ...p.studio.header, logo_url: p.studio.header.logo_url ? (moved.get(p.studio.header.logo_url) ?? null) : p.studio.header.logo_url } } : {}), body: withPictures(p.studio.body, moved) } })),
        ...(file.look
          ? {
              look: {
                ...file.look,
                ...(file.look.screens && (photo?.image_url || launch)
                  ? {
                      screens: {
                        ...file.look.screens,
                        ...(photo?.image_url ? { sign_in: { ...photo, image_url: moved.get(photo.image_url) ?? (/^https:\/\//.test(photo.image_url) ? photo.image_url : null) } } : {}),
                        ...(launch ? { launch: withLaunchPictures(launch, moved) } : {}),
                      },
                    }
                  : {}),
              },
            }
          : {}),
        pictures: {},
        fonts: [],
      };
      if (choice.place === "whole_project") {
        applyDesign(kept, "project", 0, false);
        if (failed) setNotice([t("studio.designsApplied"), t(busy ? "studio.importBusy" : "studio.importPictureFailed", { count: failed }), ...fontFailed].join(" "));
        else if (fontFailed.length) setNotice([t("studio.designsApplied"), ...fontFailed].join(" "));
        return;
      }
      const r = await saveStudioDesignAction(file.name || app.name, "imported", writeDesignFile(kept)).catch(() => null);
      if (refusedAnswer(r)) return;
      if (r?.ok) setOwnDesigns((list) => [r.design, ...list]);
      setNotice(r?.ok ? t("studio.importKept") : t(r && r.error === "plan" ? "studio.designsErrPlan" : r && r.error === "limit" ? "studio.designsErrLimit" : "studio.designsCantKeep"));
      return;
    }
    const now = new Date().toISOString();
    const current = latest.current;
    const fit = { sources: props.sources, categorySources: props.categorySources, screens: props.screens.map((s) => s.value), newId: newNodeId, pages: current.pages, languages: current.languages, pictures: moved, now };
    let next = current;
    let opened: string | null = null;
    if (choice.place === "new_pages") {
      const added = designPages(file, fit);
      opened = added[0]?.slug ?? null;
      next = { ...current, pages: [...current.pages, ...added] };
    } else {
      const open = current.pages.find((p) => p.slug === slug);
      if (!open?.studio) return;
      let studio2: StudioPage;
      if (choice.place === "this_page" && !section) studio2 = designPages(file, fit)[0]!.studio!;
      else {
        const parts = section ? [designSection(file, fit)] : file.pages.map((p) => designSection({ ...file, pages: [p] }, fit));
        studio2 = parts.reduce((page2, node) => insertNode(page2, page2.body.id, node), open.studio);
      }
      next = { ...current, pages: current.pages.map((p) => (p.slug === slug ? { ...p, studio: studio2, updated_at: now } : p)) };
    }
    const look = choice.takeLook ? file.look : undefined;
    // 258 With its page colours by day and by night.
    if (look) next = { ...next, appearance: { ...next.appearance, ...(look.font ? { font_family: look.font } : {}), ...(look.secondary_color !== undefined ? { secondary_color: look.secondary_color } : {}), ...pageColoursOf(look) } };
    // One change: one undo step.
    change(() => next);
    if (opened) setSlug(opened);
    setSelectedId(null);
    setNotice(
      [t("studio.importDone"), failed ? t(busy ? "studio.importBusy" : "studio.importPictureFailed", { count: failed }) : "", ...fontFailed].filter(Boolean).join(" "),
    );
  }

  // ——— 108.7 Whole designs ———

  const designWords = { home: t("studio.designHome"), template: (id: string) => t(`studio.tpl_${id}` as DashKey), theme: (id: string) => t(`studio.design_${id}` as DashKey), demo: (name: string) => t("studio.design_demo", { name }) };
  const galleryDesigns: GalleryDesign[] = useMemo(
    () => [
      ...designsFor(props.kind, props.shopDemo ?? null).map((d) => ({
        id: d.id,
        name: designName(d, designWords),
        kind: "yallapp" as const,
        // 120 A demo's design: its home and a page for each of its tabs opening a screen.
        pages: designPageCount(d, d.demo ? props.demoTabs : null),
        // 250 #46 The premium academy's own design too.
        recommended: d.demo !== undefined || d.projectTemplate !== undefined,
        // 130.60 Monochrome luxe, marked new.
        isNew: isNewDesign(d),
        // 249 #20 Its words in the app's main language, as applying it puts them, the others as translations.
        file: designsOpen ? makeDesign(d, designContext(sectionContext, def, app.name), designWords, layout.languages, d.demo ? props.demoTabs : null) : null,
      })),
      ...ownDesigns.map((d) => ({ id: d.id, name: d.name, kind: d.source, pages: d.pages, file: null })),
    ],
    // Made when the window opens, for the project as it is then.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [designsOpen, ownDesigns, props.kind, props.shopDemo],
  );

  async function loadOwnDesign(id: string): Promise<DesignFile | null> {
    const r = await loadStudioDesignAction(id).catch(() => null);
    if (refusedAnswer(r) || !r?.ok) return null;
    const read = readDesignFile(r.text);
    return read.ok ? read.file : null;
  }

  function applyDesign(file: DesignFile, mode: "project" | "page", pageIndex: number, keep: boolean) {
    const current = latest.current;
    const before = { brand: app.brand, screens: studioScreens };
    const pictures = new Map<string, string>();
    for (const p of file.pages) for (const url of picturesIn(p.studio)) if (/^https?:\/\//.test(url)) pictures.set(url, url);
    const fitted = designPages(file, { sources: props.sources, categorySources: props.categorySources, screens: props.screens.map((s) => s.value), newId: newNodeId, pages: current.pages, languages: current.languages, pictures, now: new Date().toISOString() });
    // Templates = demos: the demo's whole design is the demo, its look and tabs too.
    const demo = mode === "project" && file.demo && props.demoTabs ? demoProjectLook(file.demo, props.demoTabs, designContext(sectionContext, def, app.name).lang, file.demo_look) : undefined;
    const next = applyWholeDesign(current, fitted, mode === "project" ? file.look : undefined, { mode, openSlug: slug, pageIndex, keep, now: new Date().toISOString(), demo, designSlugs: file.pages.map((p) => p.slug) });
    // 120 The demo's sign-in screen and account menu too.
    const failed = () => setNotice(t("studio.appLookFailed"));
    if (demo && file.demo)
      void applyDemoScreensAction(file.demo, file.demo_look)
        .then((r) => (r.ok || refusedAnswer(r) ? undefined : failed()))
        .catch(failed);
    // 124.11 A project's own file: its main colour and its screens' looks, which are the app's.
    else if (mode === "project" && file.look && (file.look.primary_color || file.look.screens)) {
      void applyDesignLookAction({ primary: file.look.primary_color ?? null, screens: file.look.screens ?? null })
        .then((r) => {
          if (refusedAnswer(r)) return;
          if (!r.ok) return failed();
          if (r.primary) setBrand(r.primary);
          if (r.screens) setStudioScreens(r.screens);
        })
        .catch(failed);
    }
    change(() => next);
    // 258 Undo puts back the app's colour and screens as they were; Redo takes the design's again.
    if (mode === "project") {
      appLooks.current.set(next, {
        back: () =>
          void applyDesignLookAction({ primary: before.brand, screens: before.screens ?? {}, replace: true })
            .then((r) => {
              if (refusedAnswer(r)) return;
              if (!r.ok) return failed();
              setBrand(before.brand);
              setStudioScreens(before.screens);
            })
            .catch(failed),
        again: () =>
          void applyDesignLookAction({ primary: file.look?.primary_color ?? null, screens: demo ? null : (file.look?.screens ?? null) })
            .then((r) => {
              if (refusedAnswer(r)) return;
              if (!r.ok) return failed();
              if (r.primary) setBrand(r.primary);
              if (r.screens) setStudioScreens(r.screens);
            })
            .catch(failed),
      });
    }
    // 110.2 The empty lists the design's pages show get sample entries; a demo's design, the demo's own (as "Start from demo" does).
    if (mode === "project") void seedSamplesAction([...sourcesIn(fitted)], file.demo ?? null).then(refusedAnswer).catch(failed);
    if (mode === "project" && !current.pages.some((p) => p.slug === slug && p.studio)) setSlug(next.pages.find((p) => p.studio)?.slug ?? slug);
    setSelectedId(null);
    setDesignsOpen(false);
    setNotice(t("studio.designsApplied"));
  }

  async function saveMine(): Promise<string | null> {
    const pages = layout.pages.filter((p) => p.studio);
    const file = writeDesignFile({
      kind: "project",
      name: app.name,
      made_at: new Date().toISOString(),
      languages: layout.languages,
      pages: pages.map((p) => ({ slug: p.slug, title: p.title, ...(p.translations ? { translations: p.translations } : {}), studio: p.studio! })),
      look: projectLook(),
      pictures: {},
      fonts: [],
    });
    const r = await saveStudioDesignAction(app.name, "saved", file).catch(() => null);
    if (r?.ok) {
      setOwnDesigns((list) => [r.design, ...list]);
      return null;
    }
    if (refusedAnswer(r)) return known(r.errors[0] ?? "");
    return t(r && r.error === "plan" ? "studio.designsErrPlan" : r && r.error === "limit" ? "studio.designsErrLimit" : "studio.designsCantKeep");
  }

  async function deleteDesign(id: string) {
    // 132.55 A design kept in the account can't be brought back: asked first, and said when it didn't go.
    const name = ownDesigns.find((d) => d.id === id)?.name ?? "";
    if (!window.confirm(t("studioKit.deleteDesignConfirm", { name }))) return;
    const r = await deleteStudioDesignAction(id).catch(() => null);
    if (refusedAnswer(r)) return;
    if (r?.ok) setOwnDesigns((list) => list.filter((d) => d.id !== id));
    // 258 Only the person who saved it, or the account owner, can delete it.
    else setNotice(t(r && !r.ok && r.error === "not_yours" ? "studio.deleteNotYours" : "studioKit.deleteTemplateFailed"));
  }

  // ——— Labels ———

  // 249 #31 A name Studio wrote in the dashboard's language.
  const nodeLabel = (node: StudioNode) => (node.name ? nameIn(dashLang, node.name, app.name) : elementLabel(t, node.type, node.source ?? source));
  // 132.73 The undo history in words: each step read from the draft before and after it.
  const stepLabel = (before: LayoutContent | null, after: LayoutContent): string => {
    if (!before) return t("studioKit.histStart");
    const named = stepNames.current.get(after);
    if (named) return named;
    const s2 = describeStep(before, after);
    switch (s2.kind) {
      case "added":
      case "deleted":
      case "moved":
      case "changed":
        return t(`studioKit.hist_${s2.kind}` as DashKey, { name: nodeLabel(s2.node) });
      case "header":
      case "page":
      case "replaced":
      case "page_added":
      case "page_deleted":
        return t(`studioKit.hist_${s2.kind}` as DashKey, { page: s2.page });
      default:
        return t(`studioKit.hist_${s2.kind}` as DashKey);
    }
  };
  const tagOf = (node: StudioNode) => (node.id === "tabs" ? t("studio.tabBar") : node.id === "header" && studio?.header ? t("studio.layerHeader", { style: t(`studio.headerStyle_${studio.header.type}` as DashKey) }) : nodeLabel(node));
  const parentLabel = (() => {
    if (!studio || !selected) return "";
    const place = placeOf(studio.body, selected.id);
    // 249 #26 By its name or its kind, never by words the selected element shows (a hero named after its heading).
    return place && place.parent.id !== studio.body.id ? parentName(place.parent, selected, elementLabel(t, place.parent.type, place.parent.source ?? source), dashLang, app.name) : t("studio.pageRoot");
  })();

  const editing: StudioEditing = {
    selectedId,
    hoveredId,
    drop,
    onSelect: (id) => {
      setSelectedId(id);
      setStoryPicked(null);
      setPagesOpen(false);
    },
    part: storyPicked && storyPicked.id === selectedId ? storyPicked : null,
    onSelectPart: (id, index) => {
      setSelectedId(id);
      setStoryPicked({ id, index });
      setPagesOpen(false);
    },
    onHover: setHoveredId,
    onDragOver: (e, node) => dropOver(e, node, false),
    onDrop: dropHere,
    onDragStartNode: (e, id) => startDrag(e, { kind: "move", id }),
    dropLabel: t("studio.dropHere"),
    tagOf,
    // 108.1 One drag of a corner is one undo step.
    onResize: (id, size, drag) => changePage((p) => updateNode(p, id, device === "tablet" ? tabletPatch(findNode(p.body, id) ?? { id, type: "column" }, size) : size), `resize:${id}:${device}:${drag}`),
    // 159 A corner of an element of automatic size asks first; a double click puts it back to automatic.
    onAskByHand: (id) => setAskHand({ id, change: null }),
    onAutoSize: (id) => toAutomatic(id),
    // 189 The slider's own buttons on the canvas.
    slides: {
      previous: t("stories.slidePrevious"),
      next: t("stories.slideNext"),
      of: t("stories.slideOf", { n: "{n}", count: "{count}" }),
      editStories: t("stories.slidesCanvasButton"),
      storiesHref: STORIES_HREF,
      // 165 Until saved there the app shows the slides designed here, edited here.
      storiesSaved: props.pickable.storiesSaved === true,
    },
  };

  /** 159 The owner said to change its size by hand: from its automatic size (kept for later), with the change asked for. */
  function goByHand(ask: { id: string; change: Partial<StudioNode> | null }) {
    setAskHand(null);
    changePage((p) => {
      let next = updateNode(p, ask.id, byHand(automaticSize(p.body, ask.id)));
      if (ask.change) next = updateNode(next, ask.id, device === "tablet" ? tabletPatch(findNode(next.body, ask.id) ?? { id: ask.id, type: "column" }, ask.change) : ask.change);
      return next;
    }, `byhand:${ask.id}:${Date.now()}`);
  }

  const cancelByHand = useCallback(() => setAskHand(null), []);

  /** 159 Back to its automatic size: its template's, else the layout's own. */
  function toAutomatic(id: string) {
    const node = studio ? findNode(studio.body, id) : null;
    if (!node || !sizedByHand(node)) return;
    changePage((p) => updateNode(p, id, backToAutomatic(findNode(p.body, id) ?? node)), `auto:${id}:${Date.now()}`);
    setNotice(t("studio.sizeAutoDone"));
  }

  const savedText = (() => {
    if (status === "saving") return t("studio.saving");
    if (status === "invalid") return t("studio.saveFailed", { problem: problem ?? "" });
    if (status === "unsaved") return problem ? t("studio.saveFailed", { problem }) : t("studio.unsaved");
    const seconds = Math.max(0, (now - new Date(savedAt).getTime()) / 1000);
    if (seconds < 60) return t("studio.savedJustNow");
    return t("studio.saved", { time: new Date(savedAt).toLocaleTimeString(dashLang, { hour: "numeric", minute: "2-digit" }) });
  })();

  const frame = DEVICES[device];
  const zoom = zoomOf(zoomChoice, fit);
  // 132.73 Every step kept: those undone, the one on screen, those that can be done again.
  const timeline = [...history.past, history.present, ...history.future];
  const languages = layout.languages.available;
  const pageLimit = atPageLimit(layout.pages);

  return (
    <div data-site-theme="" data-studio-frame="" className="studio flex min-h-dvh flex-col lg:h-[calc(100dvh-var(--team-bar,0px))] lg:overflow-hidden" style={{ fontFamily: "var(--font-studio), 'Cairo', system-ui, sans-serif", color: C.ink, background: C.board }} onDragEnd={endDrag}>
      {/* 132.52 One line at 1280px and wider: gaps a little tighter, Help and Preview as their icons below 1536px (132.73 the history beside Undo and Redo). */}
      {/* 247 The dark bar: an ivory focus ring (globals.css [data-studio-bar]). */}
      <header data-studio-bar="" className="flex flex-wrap items-center gap-2 px-4 py-2.5 min-[1366px]:gap-3 min-[1366px]:px-5" style={{ background: C.bar, color: C.barText }}>
        <Link href="/studio/project" className="flex items-center gap-2.5 no-underline" style={{ color: C.barText }} title={t("studio.back")}>
          <StudioMark />
        </Link>
        {/* 132.57 The screen's heading, for screen readers: the editor and the project. */}
        <h1 className="sr-only">{`${t("studio.editorPage")} · ${props.app.name}`}</h1>
        {/* 127 The product the project is made in, as on every step of choosing it. */}
        <span className="flex h-[26px] items-center rounded-[13px] px-2.5 text-xs font-extrabold" style={{ background: "#E6C26E", color: "#0E0D24" }} data-product="studio">
          {t("start.badgeStudio")}
        </span>

        <div className="relative">
          <button type="button" aria-expanded={pagesOpen} aria-haspopup="true" onClick={() => setPagesOpen((v) => !v)} className="flex items-center gap-1.5 rounded-[10px] border-0 px-3 py-1.5 text-sm" style={{ background: C.barSoft, color: C.barText }}>
            <Glyph name="description" size={18} />
            <span className="max-w-[200px] truncate">{t("studio.page", { page: page ? pageLabel(page) : "" })}</span>
            <Glyph name="expand_more" size={18} />
          </button>
          {pagesOpen ? (
            <div role="menu" className="absolute top-full z-30 mt-1.5 flex w-[260px] flex-col gap-1 rounded-xl bg-white p-2 text-sm shadow-[0_14px_30px_rgba(14,13,36,0.25)]" style={{ insetInlineStart: 0, color: C.ink, border: `1px solid ${C.line}` }}>
              {/* 120.4 The app's own pages, then those drawn around its screens, the list scrolling past a dozen. */}
              <div className="flex max-h-[min(60vh,440px)] flex-col gap-1 overflow-y-auto">
                {[false, true].map((around) => {
                  const group = layout.pages.filter((p) => Boolean(p.studio?.screen) === around);
                  if (!group.length) return null;
                  return (
                    <div key={String(around)} className="flex flex-col gap-1">
                      {layout.pages.some((p) => p.studio?.screen) ? (
                        <span className="px-2.5 pt-1 text-xs font-bold" style={{ color: C.muted }}>
                          {t(around ? "studio.pagesAroundScreens" : "studio.pagesOwn")}
                        </span>
                      ) : null}
                      {group.map((p) => (
                        <button
                          key={p.slug}
                          type="button"
                          role="menuitemradio"
                          aria-checked={p.slug === page?.slug}
                          onClick={() => {
                            setSlug(p.slug);
                            setSelectedId(null);
                            setPagesOpen(false);
                          }}
                          className="flex items-center gap-2 rounded-lg border-0 px-2.5 py-2 text-start"
                          style={{ background: p.slug === page?.slug ? C.ivory : "transparent", fontWeight: p.slug === page?.slug ? 700 : 400 }}
                        >
                          <Glyph name={p.studio?.screen ? "apps" : p.studio ? "dashboard_customize" : "description"} size={18} />
                          <span className="min-w-0 flex-1 truncate">{pageLabel(p)}</span>
                        </button>
                      ))}
                    </div>
                  );
                })}
              </div>
              {/* 108.2 Designs brought in and taken out as files. */}
              <div className="mt-1 flex flex-col gap-1 pt-2" style={{ borderTop: `1px solid ${C.line}` }}>
                {(
                  [
                    ["upload", t("studio.importDesign"), () => (setPagesOpen(false), setImportOpen(true)), true],
                    ["download", t("studio.exportPage"), () => void exportDesign("page"), !!studio],
                    ["download", t("studio.exportElement"), () => void exportDesign("section"), !!selected && selected.id !== studio?.body.id],
                    ["download", t("studio.exportProject"), () => void exportDesign("project"), layout.pages.some((p) => p.studio)],
                  ] as const
                )
                  .filter(([, , , shown]) => shown)
                  .map(([icon, label, onClick]) => (
                    <button key={label} type="button" role="menuitem" onClick={onClick} className="flex items-center gap-2 rounded-lg border-0 bg-transparent px-2.5 py-2 text-start">
                      <Glyph name={icon} size={18} />
                      <span className="min-w-0 flex-1 truncate">{label}</span>
                    </button>
                  ))}
                {/* 258 The open page renamed, a name per language. */}
                {page ? (
                  <button type="button" role="menuitem" aria-expanded={renaming !== null} onClick={() => setRenaming(renaming ? null : pageTitles(page, languages, def))} className="flex items-center gap-2 rounded-lg border-0 bg-transparent px-2.5 py-2 text-start">
                    <Glyph name="edit" size={18} />
                    <span className="min-w-0 flex-1 truncate">{t("studio.renamePage")}</span>
                  </button>
                ) : null}
                {renaming && page ? (
                  <form
                    className="flex flex-col gap-1.5 px-2.5 pb-1.5"
                    onSubmit={(e) => {
                      e.preventDefault();
                      renamePage();
                    }}
                    data-rename-page=""
                  >
                    {languages.map((code) => (
                      <label key={code} className="flex flex-col gap-0.5 text-xs font-bold" style={{ color: C.muted }}>
                        {code === def ? t("studio.renameMain", { lang: appLanguageName(code, dashLang) }) : t("studio.renameIn", { lang: appLanguageName(code, dashLang) })}
                        <input
                          lang={code}
                          dir={isRtl(code) ? "rtl" : "ltr"}
                          value={renaming[code] ?? ""}
                          maxLength={PAGE_TITLE_MAX}
                          required={code === def}
                          placeholder={code === def ? undefined : (renaming[def] ?? "")}
                          onChange={(e) => setRenaming({ ...renaming, [code]: e.target.value })}
                          className="h-9 min-w-0 rounded-lg px-2.5 text-sm font-normal"
                          style={{ border: `1px solid ${C.line}`, color: C.ink }}
                        />
                      </label>
                    ))}
                    <div className="flex gap-1.5">
                      <button type="submit" className="h-8 flex-1 rounded-lg border-0 px-3 text-[13px] font-semibold" style={{ background: C.ink, color: C.ivory }}>
                        {t("studio.renameSave")}
                      </button>
                      <button type="button" onClick={() => setRenaming(null)} className="h-8 rounded-lg px-3 text-[13px] font-semibold" style={{ border: `1px solid ${C.line}`, background: "transparent", color: C.ink }}>
                        {t("studio.renameCancel")}
                      </button>
                    </div>
                  </form>
                ) : null}
                {/* 258 The draft thrown away, back to what's published (asked first). */}
                <button type="button" role="menuitem" disabled={discarding} onClick={() => void discardDraft()} className="flex items-center gap-2 rounded-lg border-0 bg-transparent px-2.5 py-2 text-start disabled:opacity-60">
                  <Glyph name="restart_alt" size={18} />
                  <span className="min-w-0 flex-1 truncate">{t("studio.discardDraft")}</span>
                </button>
                {/* 124 The open page deleted, never the home. */}
                {page && page.slug !== "home" && page !== layout.pages[0] ? (
                  <button type="button" role="menuitem" onClick={() => deletePage()} className="flex items-center gap-2 rounded-lg border-0 bg-transparent px-2.5 py-2 text-start" style={{ color: "var(--color-danger)" }}>
                    <Glyph name="delete" size={18} />
                    <span className="min-w-0 flex-1 truncate">{t("studio.deletePage")}</span>
                  </button>
                ) : null}
              </div>
              <form
                className="mt-1 flex gap-1.5 pt-2"
                style={{ borderTop: `1px solid ${C.line}` }}
                onSubmit={(e) => {
                  e.preventDefault();
                  addPage();
                }}
              >
                <input aria-label={t("studio.newPageName")} placeholder={t("studio.newPage")} value={newTitle} maxLength={PAGE_TITLE_MAX} disabled={pageLimit} aria-describedby={pageLimit ? "studio-page-limit" : undefined} onChange={(e) => setNewTitle(e.target.value)} className="h-9 min-w-0 flex-1 rounded-lg px-2.5 text-sm disabled:opacity-60" style={{ border: `1px solid ${C.line}` }} />
                <button type="submit" disabled={pageLimit} aria-label={t("studio.addPage")} title={pageLimit ? t("studio.pageLimit", { count: LAYOUT_LIMITS.maxPages }) : t("studio.addPage")} className="flex size-9 items-center justify-center rounded-lg border-0 disabled:opacity-60" style={{ background: C.ink, color: C.ivory }}>
                  <Glyph name="add" size={20} />
                </button>
              </form>
              {/* 258 As many of its own pages as an app can have: why Add is off. */}
              {pageLimit ? (
                <p id="studio-page-limit" role="note" className="m-0 px-1 pt-1.5 text-xs leading-snug" style={{ color: C.muted }} data-page-limit="">
                  {t("studio.pageLimit", { count: LAYOUT_LIMITS.maxPages })}
                </p>
              ) : null}
            </div>
          ) : null}
        </div>

        <div role="group" aria-label={t("studio.phone")} className="flex items-center gap-1 rounded-[10px] p-1" style={{ background: C.barSoft }}>
          {(Object.keys(DEVICES) as Device[]).map((d) => (
            <button
              key={d}
              type="button"
              aria-label={t(d === "small" ? "studio.smallPhone" : d === "phone" ? "studio.phone" : "studio.tablet")}
              title={t(d === "small" ? "studio.smallPhone" : d === "phone" ? "studio.phone" : "studio.tablet")}
              aria-pressed={device === d}
              onClick={() => setDevice(d)}
              className="flex h-8 w-9 items-center justify-center rounded-lg border-0"
              style={{ background: device === d ? C.barText : "transparent", color: device === d ? C.bar : C.barMuted }}
            >
              <Glyph name={DEVICES[d].icon} size={DEVICES[d].iconSize} />
            </button>
          ))}
        </div>

        <div role="group" aria-label={t("studio.language")} className="flex items-center gap-1 rounded-[10px] p-1" style={{ background: C.barSoft }}>
          {languages.map((code) => (
            <button
              key={code}
              type="button"
              lang={code}
              aria-pressed={editLang === code}
              title={code === def ? t("studio.mainLanguage", { lang: appLanguageName(code, dashLang) }) : t("studio.translationOf", { lang: appLanguageName(code, dashLang), main: appLanguageName(def, dashLang) })}
              onClick={() => setLang(code)}
              className="h-8 rounded-lg border-0 px-2.5 text-[13px]"
              style={{ background: editLang === code ? C.barText : "transparent", color: editLang === code ? C.bar : C.barMuted, fontWeight: editLang === code ? 700 : 400 }}
            >
              {code === "ar" ? "عربي" : code.toUpperCase()}
            </button>
          ))}
        </div>
        {/* 156 Which language is the main one: an edit in another is a translation of its texts.
            247 Written out from 1536px; below, it's each language button's title and read out, so the bar stays on one line. */}
        {languages.length > 1 ? (
          <span className="text-[12px] leading-tight max-2xl:sr-only" style={{ color: C.barMuted, maxWidth: 190 }} data-main-language={def}>
            {editLang === def ? t("studio.mainLanguage", { lang: appLanguageName(def, dashLang) }) : t("studio.translationOf", { lang: appLanguageName(editLang, dashLang), main: appLanguageName(def, dashLang) })}
          </span>
        ) : null}

        <div style={{ flex: "1 1 20px" }} />

        <button type="button" aria-label={t("studio.undo")} title={t("studio.undo")} disabled={!history.past.length} onClick={() => step(true)} className="flex size-9 items-center justify-center rounded-lg border-0 bg-transparent" style={{ color: history.past.length ? C.barText : C.barMuted }}>
          <Glyph name="undo" />
        </button>
        <button type="button" aria-label={t("studio.redo")} title={t("studio.redo")} disabled={!history.future.length} onClick={() => step(false)} className="flex size-9 items-center justify-center rounded-lg border-0 bg-transparent" style={{ color: history.future.length ? C.barText : C.barMuted }}>
          <Glyph name="redo" />
        </button>
        <HistoryPanel count={timeline.length} current={history.past.length} labelOf={(i) => stepLabel(i ? timeline[i - 1]! : null, timeline[i]!)} onJump={jumpTo} />
        <TextStylesPanel styles={textStyles} use={textStyleCount} fontLabels={fontLabels} onChange={(style, font) => change((l) => applyTextStyle(l, style, font), `text_style:${style}`)} />
        <PublishHistory entries={publishes} busy={restoring} onRestore={(entry) => void restorePublish(entry)} />
        {/* 174.1 A long problem stays on one line (the whole of it on hover), so Publish never moves to a second row. */}
        <div role="status" aria-live="polite" title={notice ?? savedText} className="relative flex min-w-0 max-w-[320px] shrink items-center gap-1.5 whitespace-nowrap text-[13px]" style={{ color: status === "invalid" ? "#FFB49A" : C.barMuted }}>
          <Glyph name={status === "saved" ? "cloud_done" : status === "saving" ? "cloud_sync" : status === "invalid" ? "error" : "cloud_upload"} size={16} />
          {/* 247 Below 1366px the save state is its icon alone (its words in the title and read out), whatever the state, so the bar
              never changes its width as it saves and Publish stays on the first line; a problem keeps its words. */}
          <span className={`min-w-0 truncate${status !== "invalid" ? " max-[1365px]:sr-only" : ""}`} suppressHydrationWarning>
            {savedText}
          </span>
          {/* 248 A notice ("Published. The app shows it…") under the bar, over the board, at every width: never in the bar's
              line, so nothing in the bar moves under the pointer after a click. */}
          {notice ? (
            <span className="pointer-events-none absolute end-0 top-full z-30 mt-2.5 w-max max-w-[min(360px,calc(100vw-32px))] rounded-[10px] px-3 py-2 text-[13px] leading-snug whitespace-normal shadow-[0_10px_24px_rgba(14,13,36,0.25)]" style={{ background: C.bar, color: C.barText }} data-studio-notice="" suppressHydrationWarning>
              {notice}
            </span>
          ) : null}
        </div>
        {status === "unsaved" && problem ? (
          <button type="button" onClick={() => void save(layout)} className="flex h-[30px] items-center gap-1 rounded-lg px-2.5 text-[13px] font-semibold" style={{ border: `1px solid ${C.barLine}`, background: "transparent", color: C.barText }}>
            <Glyph name="cloud_upload" size={16} />
            {t("studio.saveNow")}
          </button>
        ) : null}
        {/* 258 Signed out: signing in again in a new tab keeps the changes here, then Save now saves them. */}
        {signedOut ? (
          <a href="/sign-in" target="_blank" rel="noopener" className="flex h-[30px] items-center gap-1 rounded-lg px-2.5 text-[13px] font-semibold no-underline" style={{ border: `1px solid ${C.barLine}`, color: C.barText }} data-studio-signed-out="">
            <Glyph name="login" size={16} />
            {t("studio.signInAgain")}
            <span className="sr-only">{t("common.opensInNewTab")}</span>
          </a>
        ) : null}
        {/* 129.30 The editor's help: every element and its settings, in the dashboard's language. */}
        {guide ? (
          <a href={guide} target="_blank" rel="noopener" title={t("studio.help")} className="flex h-[38px] items-center gap-1.5 rounded-[10px] px-2.5 text-sm font-semibold no-underline" style={{ color: C.barMuted }}>
            <Glyph name="help" size={18} />
            <span className="max-2xl:sr-only">{t("studio.help")}</span>
            <span className="sr-only">{t("common.opensInNewTab")}</span>
          </a>
        ) : null}
        {props.phoneQr ? (
          <div className="relative">
            <button
              type="button"
              aria-expanded={phoneOpen}
              aria-haspopup="dialog"
              aria-label={t("studioKit.phoneButton")}
              title={t("studioKit.phoneButton")}
              onClick={() => setPhoneOpen((v) => !v)}
              className="flex size-9 items-center justify-center rounded-lg border-0"
              style={{ background: phoneOpen ? C.barText : "transparent", color: phoneOpen ? C.bar : C.barText }}
              data-studio-phone-qr=""
            >
              <Glyph name="qr_code_2" />
            </button>
            {phoneOpen ? (
              <div
                role="dialog"
                aria-label={t("studioKit.phoneButton")}
                className="absolute top-full z-30 mt-1.5 flex w-[260px] flex-col items-center gap-2.5 rounded-xl bg-white p-4 text-center text-[13px] shadow-[0_14px_30px_rgba(14,13,36,0.25)]"
                style={{ insetInlineEnd: 0, color: C.ink, border: `1px solid ${C.line}` }}
              >
                <b className="text-[15px]">{t("studioKit.phoneTitle")}</b>
                {props.phoneQr}
                <span style={{ color: C.muted }}>{t("studioKit.phoneText")}</span>
                {props.shareUrl ? <ShareLink url={props.shareUrl} label={t("studioKit.shareTeam", { days: 7 })} done={t("common.copied")} /> : null}
                <button type="button" onClick={() => setPhoneOpen(false)} className="h-8 rounded-lg px-3 text-[13px] font-semibold" style={{ border: `1px solid ${C.line}`, background: "transparent", color: C.ink }}>
                  {t("studio.close")}
                </button>
              </div>
            ) : null}
          </div>
        ) : null}
        <a href={props.previewHref} target="_blank" rel="noopener" title={t("studio.previewOnPhone")} className="flex h-[38px] items-center gap-1.5 rounded-[10px] px-3.5 text-sm font-semibold no-underline max-2xl:px-2.5" style={{ border: `1px solid ${C.barLine}`, color: C.barText }}>
          <Glyph name="play_arrow" size={18} />
          <span className="max-2xl:sr-only">{t("studio.previewOnPhone")}</span>
          <span className="sr-only">{t("common.opensInNewTab")}</span>
        </a>
        {/* App audit: the owner sees whether the app shows what's on the canvas, or still needs Publish. */}
        {appShows(status, unpublished, props.studioOnPlan) === "pending" ? (
          <span role="note" title={t("studio.notInAppHint")} className="flex h-[30px] items-center gap-1.5 rounded-full px-2.5 text-[13px] font-semibold" style={{ background: C.barSoft, color: "#FFD27A" }} data-studio-not-in-app="">
            <span aria-hidden="true" className="size-2 flex-none rounded-full" style={{ background: "#FFB020" }} />
            <span className="max-2xl:sr-only">{t("studio.notInApp")}</span>
            <span className="sr-only">{t("studio.notInAppHint")}</span>
          </span>
        ) : appShows(status, unpublished, props.studioOnPlan) === "live" ? (
          <span role="note" title={t("studio.inAppHint")} className="flex h-[30px] items-center gap-1 rounded-full px-2.5 text-[13px] font-semibold" style={{ color: C.barMuted }} data-studio-in-app="">
            <Glyph name="check_circle" size={16} />
            <span className="max-2xl:sr-only">{t("studio.inApp")}</span>
          </span>
        ) : null}
        {/* 174.5 Texts still the template's [placeholders]: said before Publish, a tap goes to the first. */}
        {toWrite.length ? (
          <button type="button" onClick={() => goTo(toWrite[0]!)} title={t("studio.toWriteHint", { count: toWrite.length })} className="flex h-[30px] items-center gap-1.5 rounded-full border-0 px-2.5 text-[13px] font-semibold" style={{ background: C.barSoft, color: "#FFD27A" }} data-studio-to-write={toWrite.length}>
            <Glyph name="edit_note" size={16} />
            <span className="max-2xl:sr-only">{t("studio.toWrite", { count: toWrite.length })}</span>
            <span className="sr-only">{t("studio.toWriteHint", { count: toWrite.length })}</span>
          </button>
        ) : null}
        {/* 258 The plan refused the publish: said here, apart from the save state (the draft is saved, Publish stays on). */}
        {planProblem ? (
          <span role="note" title={planProblem} className="flex h-[30px] min-w-0 max-w-[220px] items-center gap-1.5 rounded-full px-2.5 text-[13px] font-semibold" style={{ background: C.barSoft, color: "#FFD27A" }} data-studio-plan-refused="">
            <Glyph name="workspace_premium" size={16} />
            <span className="truncate max-2xl:sr-only">{t("studio.planRefused")}</span>
            <span className="sr-only">{planProblem}</span>
          </span>
        ) : null}
        <button type="button" onClick={() => void publish()} disabled={publishing || status === "invalid"} className="flex h-[38px] items-center gap-1.5 rounded-[10px] border-0 px-[18px] text-sm font-extrabold disabled:opacity-60" style={{ background: C.accent, color: C.onAccent }}>
          <Glyph name="rocket_launch" size={18} />
          {publishing ? t("studio.publishing") : t("studio.publish")}
        </button>
      </header>

      {previewing ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(14,13,36,0.55)] p-4" onClick={() => setPreviewing(null)} data-template-preview="">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="template-preview-title"
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-full w-[min(400px,100%)] flex-col gap-3 overflow-hidden rounded-2xl p-4 shadow-[0_30px_70px_rgba(14,13,36,0.35)]"
            style={{ background: C.surface, color: C.ink, border: `1px solid ${C.line}` }}
          >
            <h2 id="template-preview-title" className="m-0 text-lg font-extrabold">
              {t("studioKit.tplPreviewTitle", { name: previewing.title })}
            </h2>
            <div className="mx-auto min-h-0 flex-none rounded-[34px] p-2" style={{ background: C.bar }} dir="ltr">
              <div className="overflow-x-hidden overflow-y-auto rounded-[26px]" style={{ width: 288, height: "min(560px, calc(100dvh - 260px))", background: canvasBackground }}>
                {/* Drawn at the phone's 360 pixels, then zoomed to fit: it scrolls as tall as it is. */}
                <div style={{ width: 360, zoom: 0.8, pointerEvents: "none" }}>
                  <StudioView page={previewing.page} lang={editLang} defaultLang={layout.languages.default} dark={dark} signedIn={signedIn} look={look} pickable={props.pickable} market={props.market} words={words} learningWords={learningWords} liveWords={liveWords} schoolWords={{ ...schoolWords, date: greeting.date }} greeting={greeting} premiumWords={premiumWords} commerceWords={commerceWords} quickAdd={quickAdd} />
                </div>
              </div>
            </div>
            <p className="m-0 text-[13px]" style={{ color: C.muted }}>
              {t("studio.templatesIntro")}
            </p>
            <div className="flex flex-wrap justify-end gap-2">
              <button type="button" onClick={() => setPreviewing(null)} className="h-10 rounded-[10px] px-4 text-sm font-semibold" style={{ border: `1px solid ${C.line}`, background: "transparent", color: C.ink }}>
                {t("common.cancel")}
              </button>
              <button
                type="button"
                autoFocus
                onClick={() => {
                  const chosen = previewing.page;
                  setPreviewing(null);
                  startWith(() => chosen);
                }}
                className="h-10 rounded-[10px] border-0 px-4 text-sm font-extrabold"
                style={{ background: C.accent, color: C.onAccent }}
              >
                {t("studioKit.tplUse")}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      <div className="flex min-h-0 flex-auto flex-wrap items-stretch lg:flex-nowrap">
        <LeftPanel
          tab={leftTab}
          onTab={setLeftTab}
          source={source}
          marketplace={props.kind.vertical === "marketplace"}
          academy={props.kind.type === "lms"}
          orders={props.kind.type === "food"}
          trips={props.kind.type === "delivery" || props.kind.type === "rides"}
          school={props.kind.type === "school"}
          store={source === "products"}
          shop={props.shopElements ?? null}
          page={studio}
          selectedId={selectedId}
          onSelect={(id) => setSelectedId(id)}
          onAddElement={(type, preset) => add({ kind: "new", type, ...(preset ? { preset } : {}) })}
          onAddPremiumMap={(id) => add({ kind: "premium_map", id })}
          onAddSection={(id) => add({ kind: "section", id })}
          onUseTemplate={(id) => {
            // 132.74 Seen first, full size, then used or not.
            const tpl = TEMPLATES.find((x) => x.id === id) ?? PAGE_TEMPLATES.find((x) => x.id === id);
            if (tpl) setPreviewing({ title: t(`studio.tpl_${id}` as DashKey), page: tpl.make(designContext(sectionContext, def, app.name)) });
          }}
          onAddPicture={(payload) => add(payload)}
          onLayerChange={(id, patch) => changePage((p) => updateNode(p, id, patch))}
          // 258 Made to fit this project, as a paste is (a template saved in another kind of project).
          onUseMyTemplate={(tpl) =>
            setPreviewing({
              title: tpl.name,
              page: { ...structuredClone(tpl.page), body: forPaste(tpl.page.body, { sources: props.sources, categorySources: props.categorySources, pageSlugs: layout.pages.map((p) => p.slug), screens: props.screens.map((s) => s.value), newId: newNodeId }) },
            })
          }
          onDeleteMyTemplate={(id) => void deleteTemplate(id)}
          myTemplates={myTemplates}
          sections={kindSections}
          templates={kindTemplates}
          onDragStart={startDrag}
          onLayerDragOver={(e, node) => dropOver(e, node, true)}
          onLayerDrop={dropHere}
          drop={drop}
          onOpenDesigns={() => setDesignsOpen(true)}
          designsCount={designsFor(props.kind, props.shopDemo ?? null).length + ownDesigns.length}
        />

        <main
          ref={board}
          aria-label={t("studio.canvasLabel")}
          className="flex min-h-0 min-w-0 flex-col items-center overflow-auto px-4 pt-5 pb-7"
          // 249 #6 In dark mode the board around the phone is dark too (Studio's dark board).
          style={{ flex: "999 1 560px", backgroundColor: dark ? "#0B0A1D" : C.board, backgroundImage: `radial-gradient(${dark ? "#2E2C4A" : C.dot} 1px, transparent 1px)`, backgroundSize: "18px 18px" }}
          data-canvas-dark={dark ? "" : undefined}
          onClick={() => setSelectedId(null)}
          onMouseLeave={() => setHoveredId(null)}
          onDragOver={(e) => {
            if (studio && dragging.current) dropOver(e, studio.body, false);
          }}
          onDrop={dropHere}
        >
          {/* 249 #6 On one line at 1440: the mode the phone shows on its chip, the shortcuts as their icon (their name read out and on hover). */}
          <div className="mb-3.5 flex flex-wrap items-center justify-center gap-2 text-[13px]" data-studio-canvas-tools="">
            <Chip icon="pan_tool">{t("studio.dragHint")}</Chip>
            <div className="relative">
              <Chip icon="zoom_in" onClick={(e) => {
                  e.stopPropagation();
                  setZoomOpen((v) => !v);
                }} label={t("studio.zoom")} expanded={zoomOpen}>
                <span dir="ltr">{zoom}%</span>
              </Chip>
              {zoomOpen ? (
                <div role="menu" className="absolute top-full z-20 mt-1 flex flex-col rounded-xl bg-white p-1 shadow-[0_10px_24px_rgba(14,13,36,0.18)]" style={{ insetInlineStart: 0, border: `1px solid ${C.line}` }}>
                  {(["fit", ...ZOOM_STEPS] as const).map((z) => (
                    <button
                      key={z}
                      type="button"
                      role="menuitemradio"
                      aria-checked={zoomChoice === z}
                      dir={z === "fit" ? undefined : "ltr"}
                      onClick={(e) => {
                        e.stopPropagation();
                        setZoomChoice(z);
                        setZoomOpen(false);
                      }}
                      className="rounded-lg border-0 px-4 py-1.5 text-start text-[13px] whitespace-nowrap"
                      style={{ background: zoomChoice === z ? C.ivory : "transparent", fontWeight: zoomChoice === z ? 700 : 400 }}
                      data-studio-zoom={z}
                    >
                      {z === "fit" ? (
                        <>
                          {t("studio.zoomFit")} · <span dir="ltr">{fit}%</span>
                        </>
                      ) : (
                        `${z}%`
                      )}
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
            <Chip icon={dark ? "light_mode" : "dark_mode"} onClick={(e) => {
                e.stopPropagation();
                setDark((v) => !v);
              }} label={t("studio.lightDark")}>
              <span data-canvas-mode={dark ? "dark" : "light"}>{dark ? t("studio.dark") : t("studio.light")}</span>
            </Chip>
            <Chip icon={signedIn ? "account_circle" : "no_accounts"} onClick={(e) => {
                e.stopPropagation();
                setSignedIn((v) => !v);
              }} pressed={signedIn} label={t("studio.canvasSignedHint")}>
              <span data-canvas-signed={signedIn ? "in" : "out"}>{t(signedIn ? "studio.canvasSignedIn" : "studio.canvasSignedOut")}</span>
            </Chip>
            <div className="relative">
              <Chip icon="keyboard" onClick={(e) => {
                  e.stopPropagation();
                  setShortcutsOpen((v) => !v);
                }} label={t("studio.shortcuts")} named expanded={shortcutsOpen}>
                {null}
              </Chip>
              {shortcutsOpen ? <Shortcuts onClose={() => setShortcutsOpen(false)} /> : null}
            </div>
          </div>

          <div style={{ width: frame.width * (zoom / 100), height: frame.height * (zoom / 100), flex: "none" }}>
            <div data-studio-phone-frame="" style={{ position: "relative", width: frame.width, height: frame.height, transform: `scale(${zoom / 100})`, transformOrigin: "top left", borderRadius: frame.radius, background: C.bar, padding: 10, boxSizing: "border-box", boxShadow: "0 30px 60px rgba(14,13,36,0.25)" }} dir="ltr">
              <div className="studio-screen" style={{ width: "100%", height: "100%", borderRadius: frame.radius - 9, overflow: "hidden auto", position: "relative", background: canvasBackground }}>
                {studio ? (
                  <StudioView page={studio} lang={editLang} defaultLang={def} dark={dark} signedIn={signedIn} look={look} pickable={props.pickable} market={props.market} editing={editing} words={words} learningWords={learningWords} liveWords={liveWords} schoolWords={{ ...schoolWords, date: greeting.date }} greeting={greeting} tablet={device === "tablet"} screenPart={screenPart} premiumWords={premiumWords} commerceWords={commerceWords} quickAdd={quickAdd} />
                ) : page ? (
                  <StartPage title={pageTitle(page)} regular={page.blocks.length > 0} onPick={applyTemplate} templates={kindTemplates} dark={dark} />
                ) : null}
                {/* 248 A page with nothing on it yet says how to fill it; drops go through it to the page. */}
                {studio && !studio.body.children?.length ? (
                  <div className="pointer-events-none absolute inset-x-6 top-[38%] flex flex-col items-center gap-2 rounded-2xl px-5 py-5 text-center" style={{ border: `1.5px dashed ${dark ? "#4A4766" : "#C9C2B2"}`, background: dark ? "rgba(30,28,46,0.92)" : "rgba(255,255,255,0.88)", color: dark ? "#ECE8F4" : C.ink, fontFamily: "var(--font-studio), 'Cairo', system-ui, sans-serif" }} dir={isRtl(dashLang) ? "rtl" : "ltr"} data-studio-empty-page="">
                    <Glyph name="pan_tool" size={26} />
                    <b className="text-[15px]">{t("studio.emptyPageTitle")}</b>
                    <span className="text-[13px] leading-snug" style={{ color: dark ? "#B8B3C8" : C.muted }}>
                      {t("studio.emptyPageHint")}
                    </span>
                  </div>
                ) : null}
              </div>
              {/* 174.2 The selection's corners and size, over the screen and its frame so nothing inside clips them. */}
              <div data-studio-handles="" aria-hidden="true" style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 4 }} onClick={(e) => e.stopPropagation()} />
            </div>
          </div>

          {studio ? (
            <div className="mt-[18px] flex flex-wrap justify-center gap-2.5" onClick={(e) => e.stopPropagation()}>
              <div role="group" aria-label={t("studio.headerTypeLabel")} className="flex flex-wrap items-center gap-2 rounded-xl bg-white px-2.5 py-2 text-xs" style={{ border: `1px solid ${C.line}` }}>
                <span className="font-bold">{t("studio.headerTypeLabel")}</span>
                {STUDIO_HEADER_TYPES.map((type, i) => {
                  const on = studio.header?.type === type;
                  return (
                    <button
                      key={type}
                      type="button"
                      aria-pressed={on}
                      onClick={() => {
                        changePage((p) => ({ ...p, header: p.header ? { ...p.header, type } : { type, buttons: ["menu", "notifications", "cart", "account"].filter((b) => b !== "cart" || source === "products") as StudioHeader["buttons"] } }));
                        setSelectedId("header");
                      }}
                      className="rounded-lg bg-white"
                      style={on ? { border: `2px solid ${C.select}`, padding: "2px 7px", color: C.selectInk, fontWeight: 700 } : { border: `1px solid ${C.line}`, padding: "3px 8px" }}
                    >
                      {t(`studio.header${i + 1}` as DashKey)}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}
        </main>

        {studio ? (
          <Inspector
            motionOff={props.motionOff ?? null}
            dark={dark}
            // 258 The project's page colours by day and by night.
            pageColours={{ value: pageColoursOf(layout.appearance), onChange: (key, value) => change((l) => ({ ...l, appearance: withPageColour(l.appearance, key, value) }), `page_colour:${key}`) }}
            // 130.21 The system screens' look, saved with Studio › Screens and drawn on the canvas at once.
            system={
              props.screensHref
                ? {
                    look: studioScreens?.system?.look ?? null,
                    busy: systemBusy,
                    onLook: (look) => {
                      setSystemBusy(true);
                      void saveSystemLookAction({ look })
                        .then((r) => {
                          if (refusedAnswer(r)) return;
                          if (r.ok) setStudioScreens(r.screens ?? null);
                          else setNotice(t("studio.appLookFailed"));
                        })
                        .catch(() => setNotice(t("studio.appLookFailed")))
                        .finally(() => setSystemBusy(false));
                    },
                  }
                : undefined
            }
            page={studio}
            node={selected && device === "tablet" ? forTablet(selected) : selected}
            // 181 The story whose ring was picked on the canvas; a story's fields used pick its ring there.
            story={storyPicked && selected && storyPicked.id === selected.id ? storyPicked.index : null}
            onStory={(index) => selected && setStoryPicked({ id: selected.id, index })}
            tablet={device === "tablet" && selected ? { changed: Boolean(selected.tablet), onReset: () => changePage((p) => updateNode(p, selected.id, { tablet: undefined })) } : undefined}
            headerSelected={selectedId === "header"}
            tabsSelected={selectedId === "tabs"}
            onSelect={editing.onSelect}
            tabs={layout.tabs}
            tabBar={layout.tab_bar}
            onTabs={(tabs) =>
              change((l) => {
                // A round button in the middle only for a tab that's still there.
                const center = l.tab_bar?.center;
                if (!center || tabs.some((x) => x.id === center)) return { ...l, tabs };
                const { center: _gone, ...style } = l.tab_bar!;
                void _gone;
                const { tab_bar: _old, ...rest } = l;
                void _old;
                return Object.keys(style).length ? { ...rest, tabs, tab_bar: style } : { ...rest, tabs };
              }, "tabs")
            }
            onTabBar={(style) =>
              change((l) => {
                const { tab_bar: _old, ...rest } = l;
                void _old;
                return style ? { ...rest, tab_bar: style } : rest;
              }, "tab_bar")
            }
            parentLabel={parentLabel}
            tab={inspectorTab}
            onTab={setInspectorTab}
            onChange={(patch) => selected && changePage((p) => updateNode(p, selected.id, device === "tablet" ? tabletPatch(findNode(p.body, selected.id) ?? selected, patch) : patch), `${selected.id}:${device}:${Object.keys(patch).join(",")}`)}
            onAskByHand={(patch) => selected && setAskHand({ id: selected.id, change: patch })}
            onBackToAuto={() => selected && toAutomatic(selected.id)}
            onHeader={(header) => {
              changePage((p) => ({ ...p, header }), header ? "header" : "");
              if (!header) setSelectedId(null);
            }}
            onPage={(patch) => changePage((p) => ({ ...p, ...patch }), `page:${Object.keys(patch).join(",")}`)}
            onCopy={copySelected}
            onDelete={deleteSelected}
            tools={{
              onCopy: () => copyToClipboard(false),
              onCut: () => copyToClipboard(true),
              onPaste: pasteFromClipboard,
              onCopyStyle: copyStyle,
              onPasteStyle: pasteStyle,
              onMove: nudge,
              onSelectParent: selectParent,
              canPaste: hasCopied,
              canPasteStyle: hasStyle,
            }}
            onWrap={(type) => {
              if (!selected) return;
              const done = wrapNode(studio, selected.id, type, newNodeId);
              if (!done) return;
              changePage(() => done.page);
              setSelectedId(done.id);
            }}
            onPlayMotion={playMotion}
            onSaveTemplate={saveTemplate}
            palette={palette}
            lang={editLang}
            defaultLang={def}
            languages={layout.languages.available}
            appName={props.app.name}
            pages={layout.pages.map((p) => ({ slug: p.slug, title: pageTitle(p) }))}
            sources={props.sources}
            categorySources={props.categorySources}
            screens={props.screens}
            mainScreen={mainScreen}
            pageScreens={props.pageScreens}
            pickable={props.pickable}
            fontLabels={fontLabels}
            textStyles={textStyles}
          />
        ) : null}
      </div>
      {designsOpen ? (
        <DesignsGallery
          kindName={props.kindName}
          designs={galleryDesigns}
          preview={(p) => <StudioView page={p} lang={editLang} defaultLang={def} dark={false} look={look} pickable={props.pickable} market={props.market} words={words} learningWords={learningWords} liveWords={liveWords} schoolWords={{ ...schoolWords, date: greeting.date }} greeting={greeting} />}
          load={loadOwnDesign}
          onApply={applyDesign}
          onImport={() => {
            setDesignsOpen(false);
            setImportOpen(true);
          }}
          onSaveMine={saveMine}
          onDelete={(id) => void deleteDesign(id)}
          onClose={() => setDesignsOpen(false)}
          hasOpenPage={!!studio}
        />
      ) : null}
      {importOpen ? (
        <ImportDialog
          onClose={() => setImportOpen(false)}
          onImport={(choice) => void runImport(choice)}
          preview={(p) => <StudioView page={p} lang={editLang} defaultLang={def} dark={false} look={look} pickable={props.pickable} market={props.market} words={words} learningWords={learningWords} liveWords={liveWords} schoolWords={{ ...schoolWords, date: greeting.date }} greeting={greeting} />}
          ownFonts={ownFonts}
          onFontsAdded={(families) => setOwnFonts((list) => [...list, ...families.filter((f) => !list.some((x) => x.family === f)).map((family) => ({ family, previewUrl: "", files: [] }))])}
          hasOpenPage={!!studio}
          languages={layout.languages}
        />
      ) : null}
      {askHand ? <ByHandDialog onConfirm={() => goByHand(askHand)} onCancel={cancelByHand} /> : null}
    </div>
  );
}

/** 107.1 Copying in another tab of the editor shows here too. */
function onStorage(changed: () => void): () => void {
  window.addEventListener("storage", changed);
  return () => window.removeEventListener("storage", changed);
}

/** 249 #31 A page's name in the dashboard's language: its translation there, else the word Studio wrote ("Home"), else as written. */
function pageInDashboard(p: LayoutPage, dashLang: string, def: string, app: string): string {
  const own = dashLang !== def ? (p.translations?.[dashLang as LanguageCode]?.title as string | undefined) : undefined;
  return own || nameIn(dashLang, p.title || p.slug, app);
}

/** 107.1 The editor's keyboard shortcuts, listed. */
function Shortcuts({ onClose }: { onClose: () => void }) {
  const t = useDashT();
  const rows: [string, string][] = [
    ["Ctrl C", t("studio.copy")],
    ["Ctrl X", t("studio.cut")],
    ["Ctrl V", t("studio.paste")],
    ["Ctrl D", t("studio.duplicate")],
    ["Ctrl Alt C", t("studio.copyStyle")],
    ["Ctrl Alt V", t("studio.pasteStyle")],
    ["Ctrl S", t("studio.saveNow")],
    ["Ctrl Z", t("studio.undo")],
    ["Ctrl Y", t("studio.redo")],
    ["Delete", t("studio.delete")],
    ["↑ ↓", t("studio.moveArrows")],
    ["Esc", t("studio.unselect")],
    // 249 #7 A corner as its icon, not a text glyph.
    ["corner", t("studio.resizeCorner")],
    ["Shift corner", t("studio.resizeShift")],
    ["2× corner", t("studio.resizeReset")],
    ["?", t("studio.showShortcuts")],
  ];
  return (
    <div role="dialog" aria-label={t("studio.shortcuts")} onClick={(e) => e.stopPropagation()} className="absolute top-full z-20 mt-1 w-[290px] rounded-xl bg-white p-3 text-[13px] shadow-[0_10px_24px_rgba(14,13,36,0.18)]" style={{ insetInlineEnd: 0, border: `1px solid ${C.line}` }}>
      <div className="mb-2 flex items-center justify-between">
        <span className="font-bold">{t("studio.shortcuts")}</span>
        <button type="button" aria-label={t("studio.close")} onClick={onClose} className="flex size-7 items-center justify-center rounded-lg border-0 bg-transparent">
          <Glyph name="close" size={18} />
        </button>
      </div>
      <dl className="m-0 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5">
        {rows.map(([keys, what]) => (
          <div key={keys} className="contents">
            {/* 249 #7 Each key box on one line, as tall as the others, at the top of its row. */}
            <dt dir="ltr" className="m-0 flex h-[22px] items-center gap-1 self-start justify-self-start rounded-md px-1.5 font-mono text-xs leading-5 whitespace-nowrap" style={{ background: C.ivory, border: `1px solid ${C.line}` }}>
              {keys.endsWith("corner") ? (
                <>
                  {keys.replace(/ ?corner$/, "")}
                  <Glyph name="crop_free" size={14} />
                </>
              ) : (
                keys
              )}
            </dt>
            <dd className="m-0">{what}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-2 mb-0 text-xs" style={{ color: C.muted }}>
        {t("studio.macCmd")}
      </p>
    </div>
  );
}

function readPayload(e: DragEvent): DragPayload | null {
  try {
    const raw = e.dataTransfer.getData(DRAG_TYPE);
    return raw ? (JSON.parse(raw) as DragPayload) : null;
  } catch {
    return null;
  }
}

/** The white pills above the phone. 249 #6 `named`: the icon alone, `label` its name (read out and on hover). */
function Chip(props: { icon: string; children: ReactNode; onClick?: (e: MouseEvent) => void; label?: string; pressed?: boolean; expanded?: boolean; named?: boolean }) {
  const style = { background: C.surface, border: `1px solid ${C.line}`, color: C.ink };
  const inner = (
    <>
      <Glyph name={props.icon} size={16} />
      {props.children}
    </>
  );
  if (!props.onClick) {
    return (
      <div className="flex items-center gap-1.5 rounded-full px-3 py-1.5" style={style}>
        {inner}
      </div>
    );
  }
  return (
    <button type="button" onClick={props.onClick} title={props.label} aria-label={props.named ? props.label : undefined} aria-pressed={props.pressed} aria-expanded={props.expanded} className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px]" style={style}>
      {inner}
    </button>
  );
}

/** 132.71 Copies the shared preview's link, and says so. */
function ShareLink({ url, label, done }: { url: string; label: string; done: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      data-studio-share={url}
      onClick={() => {
        void navigator.clipboard?.writeText(url).then(
          () => setCopied(true),
          () => setCopied(false),
        );
      }}
      className="flex h-8 items-center gap-1.5 rounded-lg px-3 text-[13px] font-semibold"
      style={{ border: `1px solid ${C.line}`, background: "transparent", color: C.ink }}
    >
      <Glyph name={copied ? "check" : "content_copy"} size={16} />
      {copied ? done : label}
    </button>
  );
}

/** A page that isn't designed in Studio yet: how it starts. */
function StartPage({ title, regular, onPick, templates, dark }: { title: string; regular: boolean; onPick: (id: string) => void; templates: readonly TemplateInfo[]; dark: boolean }) {
  const t = useDashT();
  const rtl = useDashLang() === "ar";
  // 132.70 It is drawn on the phone's screen: in the screen's light or dark (the canvas switch), never Studio's own theme.
  const ink = dark ? "#F4EFE6" : "#0E0D24";
  const muted = dark ? "#B4AFC4" : "#5E5B70";
  const card = dark ? "#1F1D2E" : "#FFFFFF";
  const line = dark ? "#34314A" : "#DDD8CC";
  return (
    <div className="flex flex-col gap-3 px-4 pt-10 pb-6" dir={rtl ? "rtl" : "ltr"} style={{ color: ink }}>
      <h2 className="m-0 text-lg font-extrabold">{t("studio.startTitle", { page: title })}</h2>
      <p className="m-0 text-[13px]" style={{ color: muted }}>
        {t("studio.startIntro")}
      </p>
      {regular ? (
        <p className="m-0 rounded-xl px-3 py-2 text-xs" style={{ background: dark ? "#26233A" : "#F4EFE6", color: muted }}>
          {t("studio.regularPage", { page: title })}
        </p>
      ) : null}
      <div className="grid grid-cols-2 gap-2">
        {templates.map((tpl) => (
          <button key={tpl.id} type="button" onClick={() => onPick(tpl.id)} className="flex flex-col items-center gap-1.5 rounded-xl px-2 py-3 text-[13px] font-bold" style={{ border: `1px solid ${line}`, background: card, color: ink }}>
            <Glyph name={tpl.icon} size={26} className="text-[#FF5A1F]" />
            {t(`studio.tpl_${tpl.id}` as DashKey)}
            {tpl.isNew ? <NewTag label={t("studio.designsTagNew")} /> : null}
          </button>
        ))}
      </div>
    </div>
  );
}

/** 127 The list an app's own screen shows: its item source's entries. */
const SCREEN_SOURCES: Partial<Record<string, ItemSource>> = {
  courses: "courses",
  services: "services",
  classes: "services",
  articles: "articles",
  events: "events",
  campaigns: "campaigns",
  send_parcel: "delivery_services",
  restaurants: "restaurants",
  ride: "vehicle_types",
};

/** The entries the app's screen lists: the project's, else the samples in the language edited; none for a screen that lists none. */
function screenEntries(screen: string, pickable: Pickable, lang: string): PickableEntry[] {
  const source = SCREEN_SOURCES[screen];
  if (!source) return [];
  const own = pickable.items[source] ?? [];
  return own.length ? own : ((pickable.samples?.[lang] ?? pickable.samples?.en)?.[source] ?? []);
}
