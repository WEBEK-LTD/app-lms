import type { IconName } from "@/components/icon-names";
import type { PluginProduct } from "../data/types";

/**
 * 321 Dashboard › Plugins & themes: how each of our WordPress products is
 * shown, plugins and themes in their own groups, in this order. A new
 * product takes a row here (and its words in i18n/dashboard/yalla.ts); who
 * may download it is decided elsewhere (lib/yalla/download.ts, and
 * /api/dashboard/plugin for the plugin that connects the website).
 */
export interface ShelfProduct {
  product: PluginProduct;
  kind: "plugin" | "theme";
  icon: IconName;
  /** A theme's picture (public/), shown beside its card. */
  picture?: string;
  name: "yalla.connectorName" | "yalla.lmsName" | "yalla.examsName" | "yalla.seasonsName" | "yalla.editorName" | "yalla.storeName" | "yalla.themeName" | "yalla.agencyName" | "yalla.photoName" | "yalla.homeName" | "yalla.boardsName" | "yalla.fashionName" | "yalla.floraName" | "yalla.menswearName" | "yalla.mensNextName" | "yalla.lengName";
  text: "yalla.connectorCard" | "yalla.lmsCard" | "yalla.examsCard" | "yalla.seasonsCard" | "yalla.editorCard" | "yalla.storeCard" | "yalla.themeCard" | "yalla.agencyCard" | "yalla.photoCard" | "yalla.homeCard" | "yalla.boardsCard" | "yalla.fashionCard" | "yalla.floraCard" | "yalla.menswearCard" | "yalla.mensNextCard" | "yalla.lengCard";
  /** The third step: where its code goes in WordPress. */
  enterCode: "yalla.stepConnector" | "yalla.stepLms" | "yalla.stepExams" | "yalla.stepSeasons" | "yalla.stepEditor" | "yalla.stepStore" | "yalla.stepTheme" | "yalla.stepTemplate" | "yalla.stepWebsite" | "yalla.stepReady";
}

export const SHELF: readonly ShelfProduct[] = [
  { product: "yallapp", kind: "plugin", icon: "link", name: "yalla.connectorName", text: "yalla.connectorCard", enterCode: "yalla.stepConnector" },
  { product: "yalla_lms", kind: "plugin", icon: "school", name: "yalla.lmsName", text: "yalla.lmsCard", enterCode: "yalla.stepLms" },
  { product: "yalla_exams", kind: "plugin", icon: "quiz", name: "yalla.examsName", text: "yalla.examsCard", enterCode: "yalla.stepExams" },
  { product: "yalla_seasons", kind: "plugin", icon: "celebration", name: "yalla.seasonsName", text: "yalla.seasonsCard", enterCode: "yalla.stepSeasons" },
  { product: "yalla_editor", kind: "plugin", icon: "design_services", name: "yalla.editorName", text: "yalla.editorCard", enterCode: "yalla.stepEditor" },
  { product: "yalla_store", kind: "plugin", icon: "storefront", name: "yalla.storeName", text: "yalla.storeCard", enterCode: "yalla.stepStore" },
  { product: "yalla_theme", kind: "theme", icon: "palette", picture: "/brand/yalla-theme.webp", name: "yalla.themeName", text: "yalla.themeCard", enterCode: "yalla.stepTheme" },
  { product: "yalla_agency", kind: "theme", icon: "campaign", picture: "/brand/yalla-agency.webp", name: "yalla.agencyName", text: "yalla.agencyCard", enterCode: "yalla.stepTemplate" },
  { product: "yalla_photo", kind: "theme", icon: "photo_camera", picture: "/brand/yalla-photo.webp", name: "yalla.photoName", text: "yalla.photoCard", enterCode: "yalla.stepTemplate" },
  { product: "yalla_home", kind: "theme", icon: "chair", picture: "/brand/yalla-home.webp", name: "yalla.homeName", text: "yalla.homeCard", enterCode: "yalla.stepTemplate" },
  { product: "yalla_boards", kind: "theme", icon: "explore", picture: "/brand/yalla-boards.webp", name: "yalla.boardsName", text: "yalla.boardsCard", enterCode: "yalla.stepTemplate" },
  { product: "yalla_fashion", kind: "theme", icon: "checkroom", picture: "/brand/yalla-fashion.webp", name: "yalla.fashionName", text: "yalla.fashionCard", enterCode: "yalla.stepTemplate" },
  { product: "yalla_flora", kind: "theme", icon: "local_florist", picture: "/brand/yalla-flora.webp", name: "yalla.floraName", text: "yalla.floraCard", enterCode: "yalla.stepTemplate" },
  { product: "yalla_menswear", kind: "theme", icon: "apparel", picture: "/brand/yalla-menswear.webp", name: "yalla.menswearName", text: "yalla.menswearCard", enterCode: "yalla.stepTemplate" },
  { product: "yalla_mens_next", kind: "theme", icon: "web", picture: "/brand/yalla-menswear-next.webp", name: "yalla.mensNextName", text: "yalla.mensNextCard", enterCode: "yalla.stepWebsite" },
  { product: "leng", kind: "theme", icon: "checkroom", picture: "/brand/leng.webp", name: "yalla.lengName", text: "yalla.lengCard", enterCode: "yalla.stepReady" },
];

/** A zip's size in megabytes, to one decimal (never "0"). */
export function megabytes(bytes: number): string {
  return Math.max(0.1, bytes / (1024 * 1024)).toFixed(1);
}
