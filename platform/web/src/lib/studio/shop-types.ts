import type { IconName } from "../../components/icon-names";
import { mainLookOf } from "./demo-designs";
import { SIGNATURE_LOOKS, type SignatureLook } from "./demo-designs/signature";
import { BEAUTY_DEMO, CLOTHES_DEMO, CROCHET_DEMO, DECOR_DEMO, FURNITURE_DEMO, KIDS_DEMO, TOYS_DEMO, ELECTRONICS_DEMO, MOBILES_DEMO, COMPUTERS_DEMO, type StudioDemoId } from "../demo/constants";

/**
 * 208 Yallapp Studio's premium shop types (the owner's planning doc, 23
 * November 2026): Studio-only kinds of shop, each a store (the store engine,
 * no vertical) with two premium templates of its own (its Signature looks A
 * and B, 223 and its C (its main one) and D, lib/studio/demo-designs), grouped in sections on /start?for=studio
 * and on Studio's new project (section, then type, then template). ONE list:
 * a type is offered once its demo (its looks, products and photos) exists
 * (`demo`); until then it shows as coming soon, never selectable. A later
 * type plugs in by adding its demo (lib/demo/constants.ts SHOP_TYPE_DEMOS),
 * its two looks (lib/studio/demo-designs/<type>-signature.ts, registered in
 * ./demo-designs/index.ts) and its `demo` here.
 *
 * Each type has the liability notice the dashboard shows its owner once
 * (`liability`, lib/studio/liability.ts), and the types whose shops sell on
 * installments elsewhere (furniture, electronics, mobiles, computers) show
 * "Installments coming soon" only (`installmentsSoon`).
 */

export const SHOP_SECTIONS = ["fashion", "beauty", "home", "kids", "shopping"] as const;
export type ShopSection = (typeof SHOP_SECTIONS)[number];

export const SHOP_TYPE_IDS = ["clothes", "kids_clothes", "cosmetics", "furniture", "decor", "crochet", "toys", "electronics", "mobiles", "computers"] as const;
export type ShopTypeId = (typeof SHOP_TYPE_IDS)[number];

/** Which notice the owner reads and accepts (lib/studio/liability.ts): generic, because laws differ by country. */
export const LIABILITY_KINDS = ["general", "cosmetics", "kids", "warranty"] as const;
export type LiabilityKind = (typeof LIABILITY_KINDS)[number];

export interface ShopType {
  id: ShopTypeId;
  /** The sections it is listed in, the first its own (kids' clothes is in Fashion and in Kids & toys, the same type). */
  sections: readonly ShopSection[];
  icon: IconName;
  /** Its Studio demo (its looks, products and photos); missing: coming soon. */
  demo?: StudioDemoId;
  liability: LiabilityKind;
  /** "Installments coming soon" on its looks and its product pages; never active. */
  installmentsSoon?: boolean;
  /** 289 Its templates for the whole project besides its looks (lib/studio/maarad.ts Maarad, the clothes marketplace). */
  templates?: readonly string[];
}

export const SHOP_TYPES: readonly ShopType[] = [
  { id: "clothes", sections: ["fashion"], icon: "checkroom", demo: CLOTHES_DEMO, liability: "general", templates: ["clothes_maarad", "clothes_sabgha", "clothes_asli", "clothes_bayt", "clothes_dolab", "clothes_koshk", "clothes_malaab", "clothes_tarzi"] },
  { id: "kids_clothes", sections: ["fashion", "kids"], icon: "child_care", demo: KIDS_DEMO, liability: "kids" },
  { id: "cosmetics", sections: ["beauty"], icon: "spa", demo: BEAUTY_DEMO, liability: "cosmetics" },
  { id: "furniture", sections: ["home"], icon: "chair", demo: FURNITURE_DEMO, liability: "warranty", installmentsSoon: true },
  { id: "decor", sections: ["home"], icon: "living", demo: DECOR_DEMO, liability: "general" },
  { id: "crochet", sections: ["home"], icon: "palette", demo: CROCHET_DEMO, liability: "general" },
  // 209 Toys
  { id: "toys", sections: ["kids"], icon: "toys", demo: TOYS_DEMO, liability: "kids" },
  { id: "electronics", sections: ["shopping"], icon: "devices", demo: ELECTRONICS_DEMO, liability: "warranty", installmentsSoon: true },
  { id: "mobiles", sections: ["shopping"], icon: "smartphone", demo: MOBILES_DEMO, liability: "warranty", installmentsSoon: true },
  { id: "computers", sections: ["shopping"], icon: "computer", demo: COMPUTERS_DEMO, liability: "warranty", installmentsSoon: true },
];

/**
 * Studio's shops already offered that sit in a section beside the new types
 * (Shopping & stores: the flower shop and the multi-vendor market), by their
 * demo; listed after the section's types.
 */
export const SECTION_DEMOS: Partial<Record<ShopSection, readonly StudioDemoId[]>> = {
  shopping: ["flowers", "marketplace"],
};

export function shopTypeById(id: string | null | undefined): ShopType | null {
  return SHOP_TYPES.find((t) => t.id === id) ?? null;
}

/** Whether the type can be chosen now (its demo is made). */
export function shopTypeReady(t: ShopType): boolean {
  return t.demo !== undefined;
}

/** A section's types, each once, the ready ones first (in the list's order). */
export function shopTypesIn(section: ShopSection): ShopType[] {
  const own = SHOP_TYPES.filter((t) => t.sections.includes(section));
  return [...own.filter(shopTypeReady), ...own.filter((t) => !shopTypeReady(t))];
}

/** The type a Studio demo is the demo of; null for the other demos. */
export function shopTypeOfDemo(demo: StudioDemoId | null | undefined): ShopType | null {
  return demo ? (SHOP_TYPES.find((t) => t.demo === demo) ?? null) : null;
}

/** The template a type's look starts from (`<demo>_signature_<look>`; missing, 223 its main look: C where it has one); null while it is coming soon. */
export function shopTypeTemplate(t: ShopType, look?: SignatureLook): string | null {
  return t.demo ? `${t.demo}_signature_${look ?? mainLookOf(t.demo)}` : null;
}

/**
 * The type a project is, by the template it started from (`App.design`, a
 * type's look) or its demo's; null for every other project.
 */
export function shopTypeOfDesign(design: string | null | undefined): ShopType | null {
  if (!design) return null;
  // 223 Any of its looks: C, D, A or B; 289 or one of its own templates (Maarad).
  return SHOP_TYPES.find((t) => (t.demo && SIGNATURE_LOOKS.some((look) => design === `${t.demo}_signature_${look}`)) || t.templates?.includes(design)) ?? null;
}

/**
 * 247 Which shop types' own elements a project is offered (lib/studio/elements.ts `shops`): its own type's
 * (`App.design` a shop type's look), every type's for the general store (the store engine, no kind, not a
 * demo's look), none for the others (a restaurant, a flower shop, a marketplace).
 */
export function shopElementsOf(app: { appType: string; vertical?: string | null; design?: string | null }): ShopTypeId | "any" | null {
  const own = shopTypeOfDesign(app.design);
  if (own) return own.id;
  if (app.appType !== "store" || app.vertical || (app.design && /_signature_/.test(app.design))) return null;
  return "any";
}

/**
 * 247 The Studio demo a shop project was started from: its shop type's (`App.design` one of the type's looks), or
 * a section's own shop (the flower shop, `SECTION_DEMOS`); null otherwise. Its whole designs are that demo's
 * looks first, as a kind with a demo of its own has them, never only the general store's.
 */
export function shopDemoOf(app: { design?: string | null }): StudioDemoId | null {
  const own = shopTypeOfDesign(app.design);
  if (own?.demo) return own.demo;
  if (!app.design) return null;
  for (const demo of Object.values(SECTION_DEMOS).flat()) {
    if (SIGNATURE_LOOKS.some((look) => app.design === `${demo}_signature_${look}`)) return demo;
  }
  return null;
}
