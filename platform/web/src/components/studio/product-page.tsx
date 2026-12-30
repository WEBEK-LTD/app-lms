import type { Pickable, PickableEntry } from "@/lib/hosted/pages/pickable";
import type { ProductPage } from "@/lib/hosted/pages/product-page";
import { fillIn } from "@/lib/i18n/sums";
import { STUDIO_PRODUCT_LOOKS, type StudioNode, type StudioPage, type StudioProductType } from "@/lib/pages/types";
import { APP_WORDS, type AppWordsLang } from "@/lib/studio/app-words";
import { entriesOf } from "@/lib/studio/list-entries";
import type { PageColours } from "@/lib/studio/page-colours";
import { appPalette } from "./app-screens";
import { alpha, inkOn } from "./inks";
import { leadingFor, ONE_LINE } from "./leading";
import { SpecWords } from "./spec-words";

/**
 * 228 Studio's canvas for the product page's elements (lib/pages/types.ts
 * STUDIO_PRODUCT_TYPES), drawn as the app draws them on a product page
 * (mobile/lib/modules/shared/pages/studio_product.dart): the shop's first
 * product (its photo, name, price, sale and specs) stands for the product
 * the page opens on; without one, a sample product in the canvas's
 * language, quieter, as the tech elements' samples. 295.10 With what the
 * app's own page of it says (`Pickable.productPage`), its choices,
 * description and measures too, and the products that go with it.
 */

type Words = Record<keyof (typeof APP_WORDS)["en"], string>;
const wordsOf = (lang: string): Words => APP_WORDS[(lang in APP_WORDS ? lang : "en") as AppWordsLang];

interface RelatedProduct {
  title: string;
  price: string;
  imageUrl: string | null;
}

export interface CanvasProduct {
  own: boolean;
  /** 295.10 What the app's own page of it says; null where that isn't known. */
  page: ProductPage | null;
  title: string;
  photos: (string | null)[];
  price: string;
  /** For a price that says "From …": the lowest; null, when the page opens with a choice made. */
  from: string | null;
  was: string | null;
  percentOff: number | null;
  rating: number;
  ratingCount: number;
  specs: { label: string; value: string }[];
  related: RelatedProduct[];
  look: RelatedProduct[];
}

/** The product the canvas shows: the shop's first, with the others' photos after its own, else a sample; 295.10 or the one its page is known of. */
export function canvasProduct(pickable: Pickable, lang: string): CanvasProduct {
  const w = wordsOf(lang);
  const own = entriesOf(pickable, "products").filter((e) => e.title);
  const samples = pickable.samples?.[lang]?.products ?? pickable.samples?.en?.products ?? [];
  const list: PickableEntry[] = own.length ? own : samples;
  const opened = own.find((e) => e.id === pickable.productPage?.id);
  const page = opened ? pickable.productPage! : null;
  const first = opened ?? list[0];
  const card = (e: PickableEntry): RelatedProduct => ({ title: e.title, price: e.sale?.now ?? e.price ?? "", imageUrl: e.imageUrl ?? null });
  const named = (ids: readonly string[]) => ids.flatMap((id) => own.find((e) => e.id === id) ?? []).map(card);
  const next = list.slice(1, 7).map(card);
  const photos = page?.images.length ? page.images : list.flatMap((e) => e.imageUrl ?? []).slice(0, 4);
  const price = page?.price || (first?.sale?.now ?? first?.price ?? "1,250");
  return {
    own: own.length > 0,
    page,
    title: (own.length ? first?.title : null) ?? w.pSampleTitle,
    photos: photos.length ? photos : [null, null, null],
    price,
    from: page ? (page.from ?? null) : price,
    was: (page ? page.was : first?.sale?.was) ?? (own.length ? null : "1,490"),
    percentOff: first?.sale?.percentOff ?? (own.length ? null : 16),
    // A shop's own page shows its reviews once it has some; the canvas what they will look like.
    rating: first?.rating ?? 4.8,
    ratingCount: 126,
    specs: page?.details.length
      ? page.details
      : first?.specs?.length
        ? first.specs.map((s) => ({ label: s.label, value: s.value }))
        : [
            { label: w.pSampleMaterial, value: w.pSampleMaterialValue },
            { label: w.pSampleFit, value: w.pSampleFitValue },
            { label: w.pSampleCare, value: w.pSampleCareValue },
          ],
    related: page ? named(page.related) : next,
    look: page ? named(page.look) : next,
  };
}

/** 295.10 Whether a page shows the product's measures as its headline: its delivery lines don't repeat them, as in the app. */
export function headsWithSize(page: StudioPage): boolean {
  const has = (n: StudioNode): boolean => (!n.hidden && n.type === "product_specs" && n.product_part?.look === "dimensions") || (n.children ?? []).some(has);
  return has(page.body);
}

/** What the app writes under a product about its delivery (mobile studio_product.dart `_deliveryLines`), then the element's own lines. */
function deliveryLines(page: ProductPage, own: readonly string[], sized: boolean, w: Words): { icon: string; text: string }[] {
  return [
    ...(page.returnDays ? [{ icon: "sync", text: w.pReturns.replace("{days}", String(page.returnDays)) }] : []),
    ...(page.size && !sized ? [{ icon: "straighten", text: `${w.pSizeTitle}: ${page.size}` }] : []),
    ...(page.made ? [{ icon: "schedule", text: `${w.pMadeToOrder}: ${page.made}` }] : []),
    ...(page.installmentsSoon ? [{ icon: "credit_card", text: w.installmentsSoon }] : []),
    ...own.map((text) => ({ icon: "check_circle", text })),
  ];
}

const linesOf = (text: string) => text.split("\n").map((l) => l.trim()).filter(Boolean);

/**
 * 295.10 Whether the app has something to show in a product page's element
 * for the product its page is open on, as `studioProductShows` there: no
 * sizes for a plant, no measures for a phone. Outside the editor an element
 * without it isn't drawn; in it, a sample is, to design with. Its reviews
 * always are: a demo's shop has none to show yet.
 */
export function productPartShows(node: StudioNode, pickable: Pickable, own: string, sized: boolean): boolean {
  const { page, related, look } = canvasProduct(pickable, "en");
  if (!page) return true;
  switch (node.type as StudioProductType) {
    case "product_variants":
      return page.choices.length > 0;
    case "product_description":
      return page.text.length > 0;
    case "product_specs":
      return node.product_part?.look === "dimensions" ? Boolean(page.size) : page.details.length > 0;
    case "product_related":
      if (node.product_part?.related === "addons") return false;
      return (node.product_part?.related === "complete_look" ? look : related).length > 0;
    case "product_delivery":
      return deliveryLines(page, linesOf(own), sized, wordsOf("en")).length > 0;
    default:
      return true;
  }
}

/** 295.10 The app's own colours for its words, lines and quiet fills, or those made of the colour the page gives the element (`_Inks` in the app). */
function inks(dark: boolean, brand: string, color?: string, colours?: PageColours) {
  const p = appPalette(dark, brand, null, colours);
  return {
    ink: color ?? p.text,
    body: color ? alpha(color, 0.82) : p.body,
    soft: color ? alpha(color, 0.7) : p.textSecondary,
    faint: color ? alpha(color, 0.6) : p.textTertiary,
    line: color ? alpha(color, 0.16) : p.border,
    fill: color ? alpha(color, 0.06) : p.muted,
    /** A box of the app's own over the page (the quantity's buttons and pill), whatever the element's colour. */
    box: { face: p.surface, line: p.border, ink: p.text, muted: p.muted },
    star: p.star,
    primary: p.primary,
  };
}

const PHOTO = { day: "#ECE7E0", night: "#2A2622" };


function Photo({ url, dark, radius = 0, style }: { url: string | null; dark: boolean; radius?: number; style?: React.CSSProperties }) {
  return <span style={{ display: "block", borderRadius: radius, background: url ? `center / cover no-repeat url("${url}")` : dark ? PHOTO.night : PHOTO.day, ...style }} />;
}

/** 313 The flower frames' shapes: the picture's corners and its sides. */
const FLOWER_FRAMES: Record<string, { corners: string; sides: number } | undefined> = {
  petal: { corners: "170px 34px 170px 34px", sides: 20 },
  orbit: { corners: "26px", sides: 0 },
  glass: { corners: "30px", sides: 24 },
  arch: { corners: "190px 190px 10px 10px", sides: 38 },
};

/** 313 The first photo in a flower look's frame, without its white backdrop as the app cuts it (here only laid over the frame's colour). */
function FlowerFrame({ mark, look, frame, url, many, ratio, dark, accent, surface }: { mark: Record<string, string>; look: string; frame: { corners: string; sides: number }; url: string | null; many: boolean; ratio: number; dark: boolean; accent: string; surface: string }) {
  const fill = look === "petal" ? (dark ? surface : "linear-gradient(#E2D5F0, #F6DDE9)") : look === "arch" ? (dark ? surface : "#F1E4DA") : look === "glass" ? surface : `radial-gradient(circle closest-side, ${alpha(accent, 0.2)}, transparent)`;
  return (
    <span {...mark} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <span style={{ display: "block", boxSizing: "border-box", margin: `0 ${frame.sides}px`, aspectRatio: `${ratio}`, borderRadius: frame.corners, overflow: "hidden", background: fill, padding: look === "orbit" ? "34px 52px" : 26, border: look === "glass" ? `9px solid ${alpha(surface, 0.6)}` : undefined }}>
        <span style={{ display: "block", width: "100%", height: "100%", background: url ? `center / contain no-repeat url("${url}")` : undefined, mixBlendMode: dark ? undefined : "multiply" }} />
      </span>
      {many ? (
        <span style={{ display: "flex", justifyContent: "center", gap: 6 }}>
          {[0, 1, 2].map((i) => (
            <span key={i} style={{ width: i === 0 ? 18 : 6, height: 6, borderRadius: 3, background: i === 0 ? accent : alpha(accent, 0.25) }} />
          ))}
        </span>
      ) : null}
    </span>
  );
}

/** 313 A name whose last word is in the look's colour, when it has more than one. */
function LastWord({ text, color }: { text: string; color: string }) {
  const at = text.trim().lastIndexOf(" ");
  if (at < 0) return <>{text}</>;
  return (
    <>
      {text.trim().slice(0, at + 1)}
      <span style={{ color }}>{text.trim().slice(at + 1)}</span>
    </>
  );
}

function Stars({ rating, size, color }: { rating: number; size: number; color: string }) {
  return (
    <span aria-hidden style={{ display: "inline-flex", gap: 1, color }}>
      {[1, 2, 3, 4, 5].map((i) => (
        <span key={i} className="material-symbols-rounded" style={{ fontSize: size, fontVariationSettings: `'FILL' ${rating >= i - 0.25 ? 1 : 0}` }}>
          star
        </span>
      ))}
    </span>
  );
}

function Heading({ text, ink }: { text: string; ink: string }) {
  return <span style={{ fontWeight: 800, fontSize: 16, color: ink }}>{text}</span>;
}

export interface ProductPartProps {
  node: StudioNode;
  pickable: Pickable;
  dark: boolean;
  lang: string;
  brand: string;
  /** The look's own page and card colours. */
  pageColours?: PageColours;
  color?: string;
  /** Its own title (or Add to cart's words), in the canvas's language; empty, the app's. */
  title: string;
  /** Buy now's words, or the delivery element's own lines. */
  second: string;
  /** 295.10 Whether the page heads with the product's measures (`headsWithSize`). */
  sized?: boolean;
}

export function ProductPartCanvas({ node, pickable, dark, lang, brand, pageColours, color, title, second, sized = false }: ProductPartProps) {
  const type = node.type as StudioProductType;
  const w = wordsOf(lang);
  const product = canvasProduct(pickable, lang);
  const look = node.product_part?.look ?? STUDIO_PRODUCT_LOOKS[type][0];
  // 295.10 Its own accent, by day or by night, else the app's main colour.
  const own = (dark ? (node.product_part?.dark_accent ?? node.product_part?.accent) : node.product_part?.accent) ?? null;
  const p = inks(dark, brand, color, pageColours);
  const accent = own ?? p.primary;
  const quiet = product.own ? 1 : 0.7;
  const font = node.font ?? {};
  const mark = { "data-studio-product": type, "data-product-look": look } as const;
  switch (type) {
    case "product_gallery": {
      const radius = node.product_part?.radius ?? (look === "card" || look === "thumbs" ? 20 : 0);
      const ratio = node.aspect_ratio ?? (look === "pager" ? 1 : 4 / 5);
      if (look === "stacked")
        return (
          <span {...mark} style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            {product.photos.slice(0, 3).map((url, i) => (
              <Photo key={i} url={url} dark={dark} radius={radius} style={{ aspectRatio: `${ratio}` }} />
            ))}
          </span>
        );
      if (look === "thumbs")
        return (
          <span {...mark} style={{ display: "flex", flexDirection: "column", gap: 8, padding: "0 16px" }}>
            <Photo url={product.photos[0] ?? null} dark={dark} radius={radius} style={{ aspectRatio: `${ratio}` }} />
            {product.photos.length > 1 ? (
              <span style={{ display: "flex", gap: 8 }}>
                {product.photos.slice(0, 4).map((url, i) => (
                  <Photo key={i} url={url} dark={dark} radius={Math.min(radius, 12)} style={{ width: 56, height: 56, outline: i === 0 ? `2px solid ${accent}` : undefined, outlineOffset: 2 }} />
                ))}
              </span>
            ) : null}
          </span>
        );
      // 313 The flower looks' frames.
      const frame = FLOWER_FRAMES[look];
      if (frame) return <FlowerFrame mark={mark} look={look} frame={frame} url={product.photos[0] ?? null} many={product.photos.length > 1} ratio={node.aspect_ratio ?? 1} dark={dark} accent={accent} surface={p.box.face} />;
      const dots = (
        <span style={{ position: "absolute", insetInline: 0, bottom: 12, display: "flex", justifyContent: "center", gap: 6 }}>
          {product.photos.map((_, i) => (
            <span key={i} style={{ width: i === 0 ? 18 : 6, height: 6, borderRadius: 3, background: i === 0 ? "#FFFFFF" : "rgba(255,255,255,.55)" }} />
          ))}
        </span>
      );
      return (
        <span {...mark} style={{ display: "block", position: "relative", padding: look === "card" ? "8px 16px" : 0 }}>
          <span style={{ display: "block", position: "relative", borderRadius: radius, overflow: "hidden", boxShadow: look === "card" ? "0 10px 30px rgba(0,0,0,.12)" : undefined }}>
            <Photo url={product.photos[0] ?? null} dark={dark} style={{ aspectRatio: `${ratio}` }} />
            {product.photos.length > 1 ? dots : null}
          </span>
        </span>
      );
    }
    case "product_title":
      return (
        <span {...mark} style={{ display: "flex", flexDirection: "column", gap: 6, opacity: quiet }}>
          <span style={{ fontSize: font.size ?? 22, fontWeight: font.weight ?? 800, lineHeight: leadingFor(font.line_height ?? 1.3, product.title), color: p.ink }}>{look === "accent" ? <LastWord text={product.title} color={own ?? p.ink} /> : product.title}</span>
          {look !== "plain" ? (
            <span style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13, color: p.soft }}>
              <Stars rating={product.rating} size={16} color={own ?? p.star} />
              {product.rating.toFixed(1)} · {w.pReviewCount.replace("{count}", String(product.ratingCount))}
            </span>
          ) : null}
        </span>
      );
    case "product_price": {
      const size = font.size ?? 20;
      const price = look === "from" && product.from ? fillIn(w.pFrom, () => product.from!) : product.price;
      return (
        <span {...mark} style={{ display: "flex", alignItems: "baseline", flexWrap: "wrap", gap: 10, opacity: quiet }}>
          <span style={{ fontSize: size, fontWeight: font.weight ?? 800, color: own ?? p.ink }}>{price}</span>
          {look === "sale" && product.was ? (
            <>
              <span style={{ fontSize: size * 0.7, color: p.faint, textDecoration: "line-through" }}>{product.was}</span>
              {product.percentOff ? <span style={{ fontSize: 12, fontWeight: 800, padding: "3px 8px", borderRadius: 999, background: "#C62828", color: "#FFFFFF" }}>−{product.percentOff}%</span> : null}
            </>
          ) : null}
        </span>
      );
    }
    case "product_variants": {
      const line = `1.5px solid ${p.line}`;
      const gone = { opacity: 0.4, textDecoration: "line-through" } as const;
      const chip = (label: string, on: boolean, out = false) => (
        <span key={label} style={{ padding: "8px 14px", borderRadius: 999, fontSize: 13, fontWeight: 700, border: on ? `1.5px solid ${accent}` : line, background: on ? accent : "transparent", color: on ? inkOn(accent) : p.ink, ...(out ? gone : {}) }}>
          <bdi>{label}</bdi>
        </span>
      );
      const cell = (label: string, on: boolean, out = false) => (
        <span key={label} style={{ minHeight: 44, padding: "4px 2px", display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", lineHeight: 1.2, borderRadius: 10, fontSize: 13, fontWeight: 700, border: on ? `1.5px solid ${accent}` : line, background: on ? accent : "transparent", color: on ? inkOn(accent) : p.ink, ...(out ? gone : {}) }}>
          <bdi>{label}</bdi>
        </span>
      );
      const options = (of: { label: string; gone?: boolean }[], chosen: number | undefined) =>
        look === "grid" ? (
          <span style={{ display: "grid", gridTemplateColumns: "repeat(5, minmax(0, 1fr))", gap: 6 }}>{of.map((o, i) => cell(o.label, i === chosen, o.gone))}</span>
        ) : (
          <span style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>{of.map((o, i) => chip(o.label, i === chosen, o.gone))}</span>
        );
      const guide = (
        <span style={{ fontSize: 13, fontWeight: 700, color: p.ink, display: "inline-flex", alignItems: "center", gap: 4 }}>
          <span className="material-symbols-rounded" style={{ fontSize: 18 }}>
            straighten
          </span>
          {w.pSizeGuide}
        </span>
      );
      const heading = (text: string) => <span style={{ fontWeight: 700, fontSize: 15, color: p.ink }}>{text}</span>;
      // 295.10 The product's own choices, each under its name, as the app draws them: colours it has as swatches, the size guide where the shop's chart has these sizes.
      const choices = product.page?.choices ?? [];
      const sizes = new Set((pickable.commerce?.sizeChart?.rows ?? []).map((r) => (r[0] ?? "").trim().toLowerCase()));
      if (choices.length)
        return (
          <span {...mark} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {choices.map((c) => (
              <span key={c.name} style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                <span style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  {heading(choices.length === 1 && title ? title : c.name)}
                  {c.options.some((o) => sizes.has(o.label.trim().toLowerCase())) ? guide : null}
                </span>
                {c.options.some((o) => o.swatch) ? (
                  <span style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
                    {c.options.map((o, i) => (
                      <span key={o.label} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6, opacity: o.gone ? 0.4 : 1 }}>
                        <span style={{ width: 36, height: 36, borderRadius: 999, background: o.swatch ?? p.box.line, boxShadow: i === c.chosen ? `0 0 0 2.5px ${accent}` : `0 0 0 1px ${p.line}` }} />
                        <span style={{ fontSize: 11, fontWeight: i === c.chosen ? 800 : 500, color: i === c.chosen ? p.ink : p.soft }}>{o.label}</span>
                      </span>
                    ))}
                  </span>
                ) : (
                  options(c.options, c.chosen)
                )}
              </span>
            ))}
          </span>
        );
      const colours = ["#1E1B18", "#C9B79C", "#7A2E2E", "#3F5A4A"];
      return (
        <span {...mark} style={{ display: "flex", flexDirection: "column", gap: 12, opacity: product.page ? 0.6 : 1 }}>
          {look === "swatches" ? (
            <span style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {heading(title || w.pColour)}
              <span style={{ display: "flex", gap: 10 }}>
                {colours.map((c, i) => (
                  <span key={c} style={{ width: 34, height: 34, borderRadius: 999, background: c, boxShadow: i === 0 ? `0 0 0 2.5px ${accent}` : `0 0 0 1px ${p.line}` }} />
                ))}
              </span>
            </span>
          ) : null}
          <span style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <span style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              {heading(look === "swatches" ? w.pSize : title || w.pSize)}
              {guide}
            </span>
            {options(["XS", "S", "M", "L", "XL"].map((label) => ({ label, gone: label === "XL" })), 2)}
          </span>
        </span>
      );
    }
    case "product_quantity": {
      // − as a sign (the site's icon font has "add", not "remove").
      const pill = look === "pill";
      const size = pill ? 36 : 44;
      // At one there is no fewer: its button is faint, as in the app.
      const button = (glyph: "add" | "minus") => (
        <span className={glyph === "add" ? "material-symbols-rounded" : undefined} style={{ width: size, height: size, flex: "none", boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", borderRadius: 12, background: p.box.face, border: `1px solid ${p.box.line}`, fontSize: glyph === "add" ? 18 : 20, fontWeight: 600, color: glyph === "add" ? p.box.ink : alpha(p.box.ink, 0.35) }}>
          {glyph === "add" ? "add" : "−"}
        </span>
      );
      const control = (
        <span style={{ display: "inline-flex", alignItems: "center", padding: pill ? 4 : 0, borderRadius: 999, background: pill ? p.box.muted : undefined }}>
          {button("minus")}
          <span style={{ width: 40, textAlign: "center", fontSize: 16, fontWeight: 700, color: pill ? p.box.ink : p.ink }}>1</span>
          {button("add")}
        </span>
      );
      return (
        <span {...mark} style={{ display: "flex", alignItems: "center", justifyContent: look === "pill" ? "flex-start" : "space-between" }}>
          {look === "stepper" ? <span style={{ fontWeight: 700, fontSize: 15, color: p.ink }}>{w.pQuantity}</span> : null}
          {control}
        </span>
      );
    }
    case "product_buy": {
      const radius = node.radius ?? 14;
      if (look === "bar")
        return (
          <span {...mark} style={{ display: "flex", alignItems: "center", gap: 10, height: 58, borderRadius: 999, background: accent, color: inkOn(accent), paddingInline: "22px 7px", boxSizing: "border-box" }}>
            <span style={{ ...ONE_LINE, flex: 1, fontSize: 16, fontWeight: 700 }}>
              {title || w.pAddToCart} · <bdi>{product.price}</bdi>
            </span>
            <span className="material-symbols-rounded" style={{ width: 44, height: 44, flex: "none", borderRadius: 999, background: alpha(inkOn(accent), 0.2), display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22 }}>
              add
            </span>
          </span>
        );
      const filled = { flex: "1 1 0", height: 52, borderRadius: radius, background: accent, color: inkOn(accent), display: "flex", alignItems: "center", justifyContent: "center", gap: 8, fontWeight: 800, fontSize: 15 } as const;
      return (
        <span {...mark} style={{ display: "flex", alignItems: "center", gap: 10 }}>
          {look === "price" ? (
            <span style={{ display: "flex", flexDirection: "column", minWidth: 0, opacity: quiet }}>
              {product.was ? <span style={{ fontSize: 12, color: p.faint, textDecoration: "line-through" }}>{product.was}</span> : null}
              <span style={{ fontSize: 18, fontWeight: 800, color: p.ink }}>{product.price}</span>
            </span>
          ) : null}
          <span style={look === "buy_now" ? { ...filled, background: "transparent", color: p.ink, border: `1.5px solid ${p.ink}` } : filled}>
            <span className="material-symbols-rounded" style={{ fontSize: 20 }}>
              shopping_bag
            </span>
            {title || w.pAddToCart}
          </span>
          {look === "buy_now" ? <span style={filled}>{second || w.pBuyNow}</span> : null}
        </span>
      );
    }
    case "product_description": {
      const said = product.page?.text.length ? product.page.text : [w.pSampleText];
      const words = (
        <span style={{ display: "flex", flexDirection: "column", gap: 8, fontSize: 15, lineHeight: 1.7, color: p.body, opacity: product.page && !product.page.text.length ? 0.6 : 1 }}>
          {said.map((line, i) => (
            <span key={i}>{line}</span>
          ))}
        </span>
      );
      if (look === "accordion")
        return (
          <span {...mark} style={{ display: "flex", flexDirection: "column", borderTop: `1px solid ${p.line}`, borderBottom: `1px solid ${p.line}` }}>
            <span style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px 0" }}>
              <Heading text={title || w.pDescription} ink={p.ink} />
              <span className="material-symbols-rounded" style={{ color: p.ink }}>
                expand_less
              </span>
            </span>
            <span style={{ paddingBottom: 14 }}>{words}</span>
          </span>
        );
      return (
        <span {...mark} style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <Heading text={title || w.pDescription} ink={p.ink} />
          {words}
        </span>
      );
    }
    case "product_specs": {
      // 228.8 The product's size as the headline figure over a dimension rule.
      if (look === "dimensions") {
        const tick = <span style={{ width: 1.5, height: 10, background: accent }} />;
        return (
          <span {...mark} style={{ display: "flex", flexDirection: "column", gap: 6, opacity: quiet }}>
            <span style={{ fontSize: 11.5, fontWeight: 700, letterSpacing: 1.2, color: p.soft }}>{title || w.pSizeTitle}</span>
            <span style={{ fontSize: font.size ?? 26, fontWeight: font.weight ?? 800, lineHeight: leadingFor(1.2, product.page?.size ?? w.pSampleSize), color: p.ink }}>{product.page?.size ?? w.pSampleSize}</span>
            <span style={{ display: "flex", alignItems: "flex-end" }}>
              {tick}
              <span style={{ flex: 1, height: 1.5, background: accent }} />
              {tick}
            </span>
          </span>
        );
      }
      const rows = product.specs.slice(0, node.product_part?.rows ?? product.specs.length);
      return (
        <span {...mark} style={{ display: "flex", flexDirection: "column", gap: look === "list" ? 6 : 0, opacity: quiet }}>
          <span style={{ marginBottom: 6 }}>
            <Heading text={title || w.pDetails} ink={p.ink} />
          </span>
          {rows.map((r, i) =>
            look === "list" ? (
              <span key={i} style={{ fontSize: 14, lineHeight: 1.45, color: p.ink, display: "flex", gap: 8 }}>
                <span style={{ color: accent }}>•</span>
                <span>
                  <b>{r.label}:</b> <SpecWords text={r.value} />
                </span>
              </span>
            ) : (
              <span key={i} style={{ display: "flex", justifyContent: "space-between", gap: 12, padding: "10px 12px", fontSize: 13, background: i % 2 ? undefined : p.fill, borderRadius: 8 }}>
                <span style={{ color: p.soft }}>{r.label}</span>
                <SpecWords text={r.value} style={{ fontWeight: 700, color: p.ink, textAlign: "end" }} />
              </span>
            ),
          )}
        </span>
      );
    }
    case "product_reviews": {
      const shares = [72, 18, 6, 3, 1];
      return (
        <span {...mark} style={{ display: "flex", flexDirection: "column", gap: 10, opacity: quiet }}>
          <Heading text={title || w.pReviews} ink={p.ink} />
          <span style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <span style={{ fontSize: 34, fontWeight: 800, color: p.ink }}>{product.rating.toFixed(1)}</span>
            <span style={{ display: "flex", flexDirection: "column", gap: 3 }}>
              <Stars rating={product.rating} size={16} color={own ?? p.star} />
              <span style={{ fontSize: 12.5, color: p.soft }}>{w.pReviewCount.replace("{count}", String(product.ratingCount))}</span>
            </span>
          </span>
          {look === "bars"
            ? shares.map((share, i) => (
                <span key={i} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12, color: p.soft }}>
                  <span style={{ width: 10 }}>{5 - i}</span>
                  <span style={{ flex: 1, height: 6, borderRadius: 3, background: p.line, overflow: "hidden" }}>
                    <span style={{ display: "block", width: `${share}%`, height: "100%", background: own ?? p.star }} />
                  </span>
                </span>
              ))
            : null}
          <span style={{ fontSize: 13, fontWeight: 700, color: p.ink, textDecoration: "underline" }}>{w.pSeeReviews}</span>
        </span>
      );
    }
    case "product_related": {
      // 313 The gift add-ons offered with it (Store › Delivery & offers): the shop's own in the app, samples here.
      if (node.product_part?.related === "addons") {
        return (
          <span {...mark} data-studio-addons="" style={{ display: "flex", flexDirection: "column", gap: 10, opacity: 0.7 }}>
            <Heading text={title || w.pRelated} ink={p.ink} />
            <span style={{ display: "flex", gap: 10 }}>
              {["redeem", "edit_note", "local_florist"].map((icon) => (
                <span key={icon} style={{ flex: 1, height: 84, borderRadius: 14, border: `1px solid ${p.line}`, display: "flex", alignItems: "center", justifyContent: "center", color: own ?? p.ink }}>
                  <span className="material-symbols-rounded" aria-hidden="true" style={{ fontSize: 26 }}>
                    {icon}
                  </span>
                </span>
              ))}
            </span>
          </span>
        );
      }
      const goes = node.product_part?.related === "complete_look" ? product.look : product.related;
      const shown = goes.length ? goes : [1, 2, 3, 4].map(() => ({ title: w.pSampleTitle, price: "1,250", imageUrl: null }));
      const items = shown.slice(0, node.product_part?.rows ?? (look === "grid" ? 4 : 6));
      const card = (r: (typeof items)[number], i: number, width?: number) => (
        <span key={i} style={{ display: "flex", flexDirection: "column", gap: 6, width, flex: width ? "none" : undefined }}>
          <Photo url={r.imageUrl} dark={dark} radius={14} style={{ aspectRatio: "3 / 4" }} />
          <span style={{ ...ONE_LINE, fontSize: 13, fontWeight: 600, color: p.ink }}>{r.title}</span>
          <span style={{ fontSize: 13, fontWeight: 800, color: own ?? p.ink }}>{r.price}</span>
        </span>
      );
      return (
        <span {...mark} style={{ display: "flex", flexDirection: "column", gap: 10, opacity: goes.length ? 1 : 0.7 }}>
          <span style={{ padding: "0 16px" }}>
            <Heading text={title || (node.product_part?.related === "complete_look" ? w.pCompleteLook : w.pRelated)} ink={p.ink} />
          </span>
          {look === "grid" ? (
            <span style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 12, padding: "0 16px" }}>{items.map((r, i) => card(r, i))}</span>
          ) : (
            <span style={{ display: "flex", gap: 12, overflow: "hidden", padding: "0 16px" }}>{items.map((r, i) => card(r, i, 150))}</span>
          )}
        </span>
      );
    }
    case "product_delivery": {
      const added = linesOf(second);
      const known = product.page ? deliveryLines(product.page, added, sized, w) : [];
      const lines = known.length
        ? known
        : [{ icon: "local_shipping", text: w.pDeliveryDays }, { icon: "sync", text: w.pReturns.replace("{days}", "14") }, ...added.map((text) => ({ icon: "check_circle", text })), ...(added.length ? [] : [{ icon: "lock", text: w.pSecure }])];
      // 295.10 In the look `card` the element's own background is the card: the app draws none of its own.
      return (
        <span {...mark} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {title ? <Heading text={title} ink={p.ink} /> : look === "card" ? <Heading text={w.pDelivery} ink={p.ink} /> : null}
          {lines.map((l, i) => (
            <span key={i} style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 13.5, fontWeight: 600, color: p.ink }}>
              <span className="material-symbols-rounded" style={{ fontSize: 20, color: own ?? p.soft }}>
                {l.icon}
              </span>
              {l.text}
            </span>
          ))}
        </span>
      );
    }
  }
}
