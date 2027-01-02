import type { LayoutTab, StudioPage } from "../pages/types";
import type { TemplateProject } from "./academy";
import { translating } from "./demo-templates";
import { newNodeId } from "./elements";
import type { SectionContext, TemplateInfo } from "./sections";

/**
 * 331 The home services template, Osta (الأسطى), as its owner approved it:
 * white, black and one blue, large photos and very large words, few of them.
 * Its home is the app's own screen (mobile/lib/modules/home_services: who is
 * nearest in each trade, every service, and the map), with the owner's
 * elements over it as they add them; the requests follow.
 */

export const HOME_SERVICES_TEMPLATE_ID = "home_services_osta";

export const OSTA_INK = {
  page: "#FFFFFF",
  darkPage: "#000000",
  surface: "#F2F2F7",
  darkSurface: "#1C1C1E",
  ink: "#000000",
  darkInk: "#FFFFFF",
  muted: "#6C6C70",
  darkMuted: "#AEAEB2",
  accent: "#0071E3",
  darkAccent: "#0A84FF",
} as const;

const ICONS: Partial<Record<string, string>> = { home: "home", requests: "receipt_long" };

export const OSTA_PROJECT: TemplateProject = {
  primary: OSTA_INK.accent,
  tab_bar: { design: "glass", radius: 32, margin: 18, labels: "active", background: OSTA_INK.page, dark_background: OSTA_INK.darkSurface, active: OSTA_INK.accent, dark_active: OSTA_INK.darkAccent, inactive: OSTA_INK.muted, dark_inactive: OSTA_INK.darkMuted },
  page_header: { background: OSTA_INK.page, color: OSTA_INK.ink, dark_background: OSTA_INK.darkPage, dark_color: OSTA_INK.darkInk },
  // Its screens draw their own tops.
  bare_tab_pages: true,
  appearance: {
    template: "minimal",
    theme_mode: "system",
    secondary_color: OSTA_INK.accent,
    font: "DM Sans",
    font_family: "Inter",
    arabic_font: "Vazirmatn",
    corners: "round",
    cards: "flat",
    dark_background: OSTA_INK.darkPage,
    dark_surface: OSTA_INK.darkSurface,
    light_background: OSTA_INK.page,
    light_surface: OSTA_INK.surface,
    light_link: OSTA_INK.accent,
  },
  tabs: (tabs: readonly LayoutTab[]) => structuredClone([...tabs]).map((t) => (ICONS[t.id] ? { ...t, icon: ICONS[t.id]! } : t)),
  tab_page: (_slug: string, page: StudioPage) => ({ ...page, background: OSTA_INK.page, dark_background: OSTA_INK.darkPage }),
  screens: (platform) => {
    const base = platform.replace(/\/+$/, "");
    return {
      sign_in: {
        style: "photo",
        image_url: `${base}/home-services-photos/plumbing.webp`,
        title: { en: "What needs fixing?", ar: "ما الذي تعطّل؟", tr: "Ne bozuldu?" },
        subtitle: { en: "The nearest professionals send you their prices in minutes.", ar: "أقرب الفنيين إليك يرسلون أسعارهم خلال دقائق.", tr: "Size en yakın ustalar tekliflerini dakikalar içinde gönderir." },
        show_logo: true,
      },
      launch: {
        look: "signature",
        background: { type: "color", color: OSTA_INK.page, from: null, to: null, direction: "vertical", image_url: null, overlay: null, text_color: OSTA_INK.ink },
        background_dark: { type: "color", color: OSTA_INK.darkPage, from: null, to: null, direction: "vertical", image_url: null, overlay: null, text_color: OSTA_INK.darkInk },
        logo: "icon",
        logo_url: null,
        logo_size: "l",
        logo_shape: "rounded",
        title: {},
        subtitle: {},
        loader: "bar",
        theme: "system",
        main_color: OSTA_INK.ink,
        second_color: OSTA_INK.accent,
      },
      system: { look: "large" },
    };
  },
};

/** The home services template, for lib/studio/sections.ts TEMPLATES. */
export function homeServicesTemplates(): TemplateInfo[] {
  return [
    {
      id: HOME_SERVICES_TEMPLATE_ID,
      icon: "build",
      fits: { types: ["home_services"] },
      recommended: true,
      project: OSTA_PROJECT,
      make: (ctx: SectionContext) => {
        const { page } = translating(ctx);
        return page({ body: { id: (ctx.newId ?? newNodeId)(), type: "column", children: [] }, background: OSTA_INK.page, dark_background: OSTA_INK.darkPage, screen: "hs_home" });
      },
    },
  ];
}
