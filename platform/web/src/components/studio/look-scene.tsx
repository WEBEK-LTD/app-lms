import { STORE_LOOKS_SPEC } from "@/lib/studio/store-looks";
import type { LookScene, StudioNode } from "@/lib/pages/types";

/**
 * 311 Studio's canvas for a `look_scene`: its place, in the look's colours
 * and face, with its words in it. The scene itself is the app's own (its
 * water, its wardrobe, its film: mobile/lib/modules/shared/pages/looks) and
 * shows, alive, in the live preview and in the app.
 */

/** The scenes' own heights at 390 points wide, as the app gives them. */
const HEIGHTS: Record<LookScene, number> = { hero: 752, shop: 400, cart: 380, product: 560, products: 520, categories: 560 };

export function LookSceneCanvas({ node, title, dark, name }: { node: StudioNode; title: string | null; dark: boolean; name: string }) {
  const s = node.look_scene;
  if (!s) return null;
  const look = STORE_LOOKS_SPEC[s.look];
  const { ink: k } = look;
  const top = s.scene !== "products" && s.scene !== "categories";
  const ground = top ? (look.board || s.look === "asli" || s.look === "tarzi" ? (dark ? k.darkSurface : k.surface) : look.fill) : dark ? k.darkPage : k.page;
  const ink = ground === look.fill ? look.onFill : dark ? k.darkInk : k.ink;
  return (
    <span
      data-look-scene={`${s.look}/${s.scene}`}
      style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10, width: "100%", height: typeof node.height === "number" ? node.height : HEIGHTS[s.scene], padding: 24, background: ground, color: ink, textAlign: "center", overflow: "hidden" }}
    >
      <span style={{ fontFamily: `"${look.face}", sans-serif`, fontWeight: 700, fontSize: top ? 44 : 30, lineHeight: 1.25 }}>{title || name}</span>
      {title ? <span style={{ fontSize: 13, opacity: 0.75 }}>{name}</span> : null}
    </span>
  );
}
