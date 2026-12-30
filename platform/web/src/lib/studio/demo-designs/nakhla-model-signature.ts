import type { Action, StudioHeader, StudioNode, StudioPage } from "../../pages/types";
import type { SectionContext, SectionWord } from "../sections";
import { sigTexts } from "./food-signature-parts";
import { nakhlaScreens, nakhlaTabs } from "./nakhla-signature";
import { idOf } from "./parts";
import type { SignatureDesign } from "./signature";

/**
 * 312 Nakhla School's look D, "The model" (the owner, 30 December 2026: a
 * new look in real 3D, realistic and premium, beside the others): the
 * school as an architect's model on a wooden base, its name on a brass
 * plaque and the child's own bus on the road round it, where the bus really
 * is on its route; under it what the child is doing now, and the homework,
 * the fees and the news as a notebook, a card in its stand and a hand bell.
 * The pictures were rendered ahead of time (design/school-3d) and come with
 * the app; the notebook and the card take the app's main colour. Light warm
 * white with petrol and the bus's yellow, and a deep petrol night: no
 * black anywhere (the owner).
 */

/** D · The model: warm white by day, deep petrol by night. */
export const NAKHLA_D_INK = {
  page: "#F7F6F0",
  darkPage: "#0C2F38",
  surface: "#FFFFFF",
  darkSurface: "#143F4A",
  ink: "#0D4A57",
  darkInk: "#EDF6F6",
  muted: "#4B6D75",
  darkMuted: "#AFC9CE",
  line: "#E1E8E8",
  darkLine: "#235561",
} as const;
const K = NAKHLA_D_INK;

/** The look's main colour, the notebook's and the card's: petrol. */
export const NAKHLA_D_PETROL = "#0E7284";
/** Its second: the bus's yellow. */
export const NAKHLA_D_YELLOW = "#FFC107";

const SCHOOL: Action = { type: "screen", screen: "school" };
/** One of the school's own pages; the School tab for a home made alone, without them (`ownPages` false). */
const page = (ctx: SectionContext, slug: string): Action => (ctx.ownPages === false ? SCHOOL : { type: "page", page_slug: slug });

const rise = (delay = 0): Pick<StudioNode, "motion"> => ({ motion: { enter: "slide_up", duration_ms: 520, delay_ms: delay } });

function text(ctx: SectionContext, word: SectionWord, extra: Partial<StudioNode>): StudioNode {
  return { id: idOf(ctx)(), type: "text", text: ctx.w(word), ...extra };
}

/** A white card on the page, softly lifted. */
const CARD = {
  radius: 26,
  background: K.surface,
  dark_background: K.darkSurface,
  shadow: "light",
  color: K.ink,
  dark_color: K.darkInk,
} as const satisfies Partial<StudioNode>;

/** One of the family's things: the notebook, the card or the bell, over its name and what waits there. */
function thing(ctx: SectionContext, section: "homework" | "fees" | "news", slug: string, i: number): StudioNode {
  return {
    id: idOf(ctx)(),
    type: "school",
    school: { section },
    width: "fill",
    color: K.ink,
    dark_color: K.darkInk,
    action: page(ctx, slug),
    motion: { enter: "slide_up", duration_ms: 520, delay_ms: 80 * i, press: "shrink" },
  };
}

/** Signed out: what the app shows a family, to the School tab (its sign-in). */
function signedOut(ctx: SectionContext): StudioNode {
  const id = idOf(ctx);
  return {
    id: id(),
    type: "column",
    name: ctx.w("ndFollow"),
    visibility: "signed_out",
    gap: 6,
    padding: { top: 18, end: 18, bottom: 18, start: 18 },
    margin: { top: 0, end: 16, bottom: 0, start: 16 },
    ...CARD,
    ...rise(120),
    children: [
      text(ctx, "ndFollow", { color: K.ink, dark_color: K.darkInk, font: { size: 20, weight: 800, line_height: 1.35 } }),
      text(ctx, "ndFollowText", { color: K.muted, dark_color: K.darkMuted, font: { size: 14, line_height: 1.5 } }),
      { id: id(), type: "button", text: ctx.w("ndSignIn"), width: "fill", height: 48, radius: 16, background: NAKHLA_D_PETROL, color: "#FFFFFF", font: { size: 16, weight: 700 }, margin: { top: 8 }, action: SCHOOL },
    ],
  };
}

/** The school's latest news as it publishes it. */
function news(ctx: SectionContext): StudioNode {
  const id = idOf(ctx);
  return {
    id: id(),
    type: "items",
    name: ctx.w("ncNews"),
    source: "school_news",
    layout: "list",
    gap: 10,
    padding: { top: 0, end: 16, bottom: 0, start: 16 },
    query: { limit: 2, category_id: null, featured: false, sort: "newest", ids: [] },
    ...rise(0),
    card: {
      id: id(),
      type: "column",
      gap: 4,
      padding: { top: 16, end: 18, bottom: 16, start: 18 },
      ...CARD,
      radius: 22,
      children: [
        { id: id(), type: "text", bind: "title", max_lines: 2, color: K.ink, dark_color: K.darkInk, font: { size: 16, weight: 700, line_height: 1.4 } },
        { id: id(), type: "text", bind: "subtitle", max_lines: 2, color: K.muted, dark_color: K.darkMuted, font: { size: 13.5, line_height: 1.5 } },
      ],
    },
  };
}

/** 312 D · The model: the school and its bus, what the child is doing now, and the family's things. */
export function nakhlaModelHome(ctx: SectionContext): StudioPage {
  const id = idOf(ctx);
  return {
    header: { type: "transparent", buttons: ["notifications"], color: K.ink, dark_color: K.darkInk },
    background: K.page,
    dark_background: K.darkPage,
    body: {
      id: id(),
      type: "column",
      padding: { bottom: 28 },
      children: [
        {
          id: id(),
          type: "column",
          padding: { top: 6, end: 76, bottom: 0, start: 22 },
          children: [
            { id: id(), type: "greeting", color: K.ink, dark_color: K.darkInk, font: { size: 25, weight: 800, line_height: 1.4 } },
            { id: id(), type: "school", school: { section: "date" }, color: K.muted, dark_color: K.darkMuted },
          ],
        },
        { id: id(), type: "school", name: ctx.w("ncWordmark"), school: { section: "model" }, action: page(ctx, "school-bus") },
        { id: id(), type: "school", school: { section: "now" }, visibility: "signed_in", margin: { top: 0, end: 16, bottom: 0, start: 16 }, ...CARD, ...rise(120) },
        signedOut(ctx),
        {
          id: id(),
          type: "row",
          gap: 4,
          cross: "start",
          padding: { top: 14, end: 10, bottom: 0, start: 10 },
          children: [thing(ctx, "homework", "school-homework", 0), thing(ctx, "fees", "school-fees", 1), thing(ctx, "news", "school-news", 2)],
        },
        {
          id: id(),
          type: "row",
          name: ctx.w("ncNews"),
          cross: "end",
          padding: { top: 26, end: 20, bottom: 12, start: 20 },
          children: [
            text(ctx, "ncNews", { width: "fill", color: K.ink, dark_color: K.darkInk, font: { size: 20, weight: 800 } }),
            text(ctx, "ncAllNews", { color: NAKHLA_D_PETROL, dark_color: "#8AD0DC", font: { size: 14, weight: 700 }, action: page(ctx, "school-news") }),
          ],
        },
        news(ctx),
        {
          id: id(),
          type: "cta_bar",
          name: ctx.w("nkSignLines"),
          title: ctx.w("nkSignLines"),
          text: ctx.w("nkSign"),
          cta: { style: "card", lead: "signature" },
          visibility: "signed_in",
          color: K.ink,
          dark_color: K.darkInk,
          margin: { top: 14, end: 16, bottom: 0, start: 16 },
          action: SCHOOL,
          ...rise(0),
        },
      ],
    },
  };
}

/** The pages' header in the look's colours. */
const PAGE_HEADER = { background: K.page, color: K.ink, dark_background: K.darkPage, dark_color: K.darkInk };

/** The Parent tab has no header of its own: the look's large title. */
function nakhlaModelHeader(screen: string, ctx: SectionContext): Partial<StudioHeader> | null {
  return screen === "parent" ? { type: "title", ...sigTexts(ctx, { title: "tabParent" }), ...PAGE_HEADER, style: "large" } : null;
}

export const NAKHLA_D: SignatureDesign = {
  demo: "school",
  variant: "d",
  template: { id: "school_signature_d", icon: "location_city", fits: { types: ["school"] } },
  home: nakhlaModelHome,
  // Nothing over the screens: the header is their top.
  over: () => [],
  header: nakhlaModelHeader,
  look: { header: PAGE_HEADER, background: K.page, dark_background: K.darkPage, headed: true },
  // Flat across the bottom, every tab with its name, the open one under a petrol line.
  bar: { design: "ledger", labels: "always", background: K.surface, dark_background: K.darkSurface, active: NAKHLA_D_PETROL, dark_active: "#8AD0DC", inactive: K.muted, dark_inactive: K.darkMuted, indicator: NAKHLA_D_PETROL, dark_indicator: "#8AD0DC" },
  tabs: (tabs) => nakhlaTabs(tabs),
  isNew: true,
  project: {
    primary: NAKHLA_D_PETROL,
    appearance: { secondary_color: NAKHLA_D_YELLOW, font: "Plus Jakarta Sans", corners: "round", cards: "elevated", light_background: K.page, light_surface: K.surface, dark_background: K.darkPage, dark_surface: K.darkSurface },
    screens: nakhlaScreens("card", NAKHLA_D_YELLOW),
  },
  chrome: { header: "large", system: "large" },
};
