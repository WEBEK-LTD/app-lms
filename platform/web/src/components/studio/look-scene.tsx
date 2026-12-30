import { getImageProps } from "next/image";
import { LOOK_SCENE_HEIGHTS } from "@/lib/studio/look-scene-heights";
import { lookSceneWord, STORE_LOOKS_SPEC } from "@/lib/studio/store-looks";
import { STORE_LOOK_WORDS } from "@/lib/studio/words/store-looks";
import type { LookScene, StudioNode } from "@/lib/pages/types";

/**
 * 311 Studio's canvas for a `look_scene`: a picture of the scene as the app
 * draws it (public/looks-scenes, made by
 * mobile/test/looks/look_scene_pictures.dart), while its words are the
 * template's own, in the three languages it has pictures in. With other
 * words, or in another language, its place in the look's colours and face
 * with those words and a garment in it. Alive it shows in the live preview
 * and in the app.
 */

/** The scenes' own heights at 390 points wide, as the app gives them. */
const HEIGHTS: Record<LookScene, number> = { hero: 752, shop: 400, cart: 380, product: 560, products: 520, categories: 560 };

/** The garments a scene is about: one in front, or a row of them (public/looks-photos). */
const GARMENTS: Record<LookScene, readonly string[]> = {
  hero: ["polo-burgundy"],
  shop: [],
  cart: [],
  product: ["polo-burgundy"],
  products: ["polo-navy", "overshirt-camel"],
  categories: ["polo-forest", "tee-white", "trousers-sand"],
};

/** The scene's picture, when its words are the ones it was drawn with. */
function pictureOf(node: StudioNode, title: string | null, dark: boolean, lang: string): { src: string; height: number } | null {
  const s = node.look_scene;
  if (!s || node.images?.length || !(lang === "en" || lang === "ar" || lang === "tr")) return null;
  const words = STORE_LOOK_WORDS[lang] as Partial<Record<string, string>>;
  const word = lookSceneWord(s.look, s.scene);
  if ((word ? words[word] : null) !== (title || null)) return null;
  const night = dark && !STORE_LOOKS_SPEC[s.look].night;
  const file = `${s.look}-${s.scene}-${lang}${night ? "-night" : ""}`;
  const height = LOOK_SCENE_HEIGHTS[`${s.look}-${s.scene}-${lang}`];
  return height ? { src: `/looks-scenes/${file}.webp`, height } : null;
}

export function LookSceneCanvas({ node, title, dark, name, lang }: { node: StudioNode; title: string | null; dark: boolean; name: string | null; lang: string }) {
  const s = node.look_scene;
  if (!s) return null;
  const picture = pictureOf(node, title, dark, lang);
  if (picture) {
    return (
      <span data-look-scene={`${s.look}/${s.scene}`} style={{ display: "block", width: "100%", overflow: "hidden", ...(typeof node.height === "number" ? { height: node.height } : { aspectRatio: `390 / ${picture.height}` }) }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={getImageProps({ src: picture.src, alt: "", width: 320, height: 320 }).props.src} alt={title ?? name ?? ""} loading="lazy" style={{ display: "block", width: "100%", height: "100%", objectFit: "cover", objectPosition: "top" }} />
      </span>
    );
  }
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
      {GARMENTS[s.scene].length ? (
        <span aria-hidden="true" style={{ display: "flex", justifyContent: "center", gap: 12, width: "100%", minHeight: 0, flex: "0 1 auto" }}>
          {GARMENTS[s.scene].map((g) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={g} src={getImageProps({ src: `/looks-photos/${g}.webp`, alt: "", width: 180, height: 180 }).props.src} alt="" loading="lazy" style={{ width: `${Math.floor(92 / GARMENTS[s.scene].length)}%`, minWidth: 0, objectFit: "contain" }} />
          ))}
        </span>
      ) : null}
      {title && name ? <span style={{ fontSize: 13, opacity: 0.75 }}>{name}</span> : null}
    </span>
  );
}
