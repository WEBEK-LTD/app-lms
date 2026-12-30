import type { LookScene, StudioNode } from "@/lib/pages/types";

/**
 * 311 Studio's canvas for a `look_scene`: a still of the scene as the app
 * draws it (public/look-scenes/<look>-<scene>.webp, made by the app itself:
 * mobile/test/looks/look_shots.dart). In the app, and in the live preview
 * beside the canvas, the scene is alive and shows the shop's own products.
 */

/** The scenes' own heights at 390 points wide, as the app gives them. */
const HEIGHTS: Record<LookScene, number> = { hero: 836, shop: 406, cart: 394, product: 574, products: 520, categories: 700 };

export function LookSceneCanvas({ node, title }: { node: StudioNode; lang: string; title: string | null }) {
  const s = node.look_scene;
  if (!s) return null;
  const height = typeof node.height === "number" ? node.height : HEIGHTS[s.scene];
  return (
    <span data-look-scene={`${s.look}/${s.scene}`} style={{ display: "block", position: "relative", width: "100%", height, overflow: "hidden" }}>
      {/* eslint-disable-next-line @next/next/no-img-element -- a still of the app's own scene. */}
      <img src={`/look-scenes/${s.look}-${s.scene}.webp`} alt={title ?? ""} draggable={false} style={{ display: "block", width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 0" }} />
    </span>
  );
}
