import type { LayoutTab, StudioPage } from "../pages/types";
import type { TemplateProject } from "./academy";
import { translating } from "./demo-templates";
import { newNodeId } from "./elements";
import type { SectionContext, TemplateInfo } from "./sections";

/**
 * 310 The real estate company's template, Nasma (نسمة), as its owner approved
 * it: daylight and calm. Photos to the edges, frosted glass over them, large
 * soft corners, one quiet green and Zain throughout. Its home is the app's
 * own explore screen (mobile/lib/modules/realty: the projects, whose storeys
 * are tapped, and the properties by themselves), with the owner's elements
 * over it as they add them; the search, the homes kept and the person's own
 * contract follow. Always by day: the photos are.
 */

export const REALTY_TEMPLATE_ID = "realty_nasma";

export const NASMA_INK = {
  page: "#F3F6F5",
  darkPage: "#1C2625",
  surface: "#FFFFFF",
  darkSurface: "#263230",
  ink: "#2A3735",
  darkInk: "#EDF2F0",
  muted: "#6B7B78",
  darkMuted: "#A3B2AE",
  accent: "#35504B",
  darkAccent: "#A9C4BC",
} as const;

/** Its launch screen's mark until the app has its own icon (public/realty-photos/mark-nasma.png). */
export const NASMA_MARK = "/realty-photos/mark-nasma.png";

const ICONS: Partial<Record<string, string>> = { home: "apartment", search: "search", saved: "favorite", mine: "key" };

export const NASMA_PROJECT: TemplateProject = {
  primary: NASMA_INK.accent,
  // Frosted glass afloat over the photos, the open tab with its name.
  tab_bar: { design: "glass", radius: 30, margin: 14, labels: "active", background: NASMA_INK.surface, dark_background: NASMA_INK.darkSurface, active: NASMA_INK.accent, dark_active: NASMA_INK.darkAccent, inactive: NASMA_INK.muted, dark_inactive: NASMA_INK.darkMuted },
  page_header: { background: NASMA_INK.page, color: NASMA_INK.ink, dark_background: NASMA_INK.darkPage, dark_color: NASMA_INK.darkInk },
  // Its screens draw their own large titles.
  bare_tab_pages: true,
  appearance: {
    template: "minimal",
    theme_mode: "light",
    secondary_color: NASMA_INK.accent,
    font: "DM Sans",
    font_family: "Zain",
    arabic_font: "Zain",
    corners: "round",
    cards: "flat",
    dark_background: NASMA_INK.darkPage,
    dark_surface: NASMA_INK.darkSurface,
    light_background: NASMA_INK.page,
    light_surface: NASMA_INK.surface,
    light_link: NASMA_INK.accent,
  },
  tabs: (tabs: readonly LayoutTab[]) => structuredClone([...tabs]).map((t) => (ICONS[t.id] ? { ...t, icon: ICONS[t.id]! } : t)),
  tab_page: (_slug: string, page: StudioPage) => ({ ...page, background: NASMA_INK.page, dark_background: NASMA_INK.darkPage }),
  screens: (platform) => {
    const base = platform.replace(/\/+$/, "");
    const subtitle = { en: "Your saved homes, visits and contract in one place.", ar: "وحداتك المحفوظة ومعايناتك وعقدك في مكان واحد.", tr: "Kaydettiğin evler, ziyaretlerin ve sözleşmen tek yerde." };
    return {
      sign_in: { style: "photo", image_url: `${base}/realty-photos/balcony.jpg`, title: { en: "Welcome home.", ar: "أهلاً بك في بيتك.", tr: "Evine hoş geldin." }, subtitle, show_logo: true },
      launch: {
        look: "signature",
        background: { type: "color", color: NASMA_INK.page, from: null, to: null, direction: "vertical", image_url: null, overlay: null, text_color: NASMA_INK.ink },
        background_dark: null,
        // The app's icon; until it has one, the template's mark.
        logo: "icon",
        logo_url: `${base}${NASMA_MARK}`,
        logo_size: "l",
        logo_shape: "rounded",
        title: {},
        subtitle: { en: "Find the home that suits you.", ar: "اعثر على البيت الذي يناسبك.", tr: "Sana uyan evi bul." },
        loader: "bar",
        theme: "light",
        main_color: NASMA_INK.ink,
        second_color: NASMA_INK.accent,
      },
      system: { look: "glass" },
    };
  },
};

/** The real estate company's template, for lib/studio/sections.ts TEMPLATES. */
export function realtyTemplates(): TemplateInfo[] {
  return [
    {
      id: REALTY_TEMPLATE_ID,
      icon: "apartment",
      fits: { types: ["realty"] },
      recommended: true,
      project: NASMA_PROJECT,
      make: (ctx: SectionContext) => {
        const { page } = translating(ctx);
        return page({ body: { id: (ctx.newId ?? newNodeId)(), type: "column", children: [] }, background: NASMA_INK.page, dark_background: NASMA_INK.darkPage, screen: "realty_home" });
      },
    },
  ];
}
