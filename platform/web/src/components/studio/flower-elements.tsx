"use client";

import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import type { Pickable } from "@/lib/hosted/pages/pickable";
import type { StudioNode } from "@/lib/pages/types";
import { FLOWER_WORDS } from "@/lib/studio/flower-words";
import { inkOn } from "./inks";

/**
 * 313 Studio's canvas for the flower looks' elements, drawn as the app draws
 * them (mobile/lib/modules/shared/pages/studio_showcase.dart,
 * studio_gift_sentence.dart): a shop's products on a stage or as a flower to
 * turn, and the gift sentence, its card and its bar with a sample answer.
 * The app cuts a plain white backdrop out of a photo; the canvas blends it
 * into what is behind it, which looks the same on a light page.
 */

const wordsOf = (lang: string) => FLOWER_WORDS[lang === "ar" || lang === "tr" ? lang : "en"];

/** A photo standing without its white backdrop. */
export function CutPhoto({ url, style }: { url: string | null | undefined; style?: CSSProperties }) {
  // eslint-disable-next-line @next/next/no-img-element -- a product's own picture, as the app shows it
  return url ? <img src={url} alt="" draggable={false} data-studio-cutout="" style={{ width: "100%", height: "100%", objectFit: "contain", display: "block", mixBlendMode: "multiply", ...style }} /> : null;
}

interface Entry {
  id: string;
  title: string;
  imageUrl?: string | null;
}

const accentOf = (n: StudioNode, dark: boolean, brand: string) => (dark ? (n.showcase?.dark_accent ?? n.showcase?.accent) : n.showcase?.accent) ?? brand;

/** The open product's card with its button on it, as the owner chose; the facts over its name are the product's, in the app. */
function ShowcaseCard({ node, accent, dark, lang, children }: { node: StudioNode; accent: string; dark: boolean; lang: string; children: ReactNode }) {
  const button = node.showcase?.button;
  if (!button) return children;
  const fill = (dark ? (node.card?.dark_background ?? node.card?.background) : node.card?.background) ?? undefined;
  return (
    <span data-studio-showcase-button={button} style={{ position: "relative", display: "block", background: fill, borderRadius: node.card?.radius, paddingTop: 12, boxShadow: dark ? undefined : "0 10px 26px rgba(0,0,0,0.08)" }}>
      {children}
      {button === "open" ? (
        <span style={{ position: "absolute", insetInlineEnd: 14, top: "50%", transform: "translateY(-50%)", width: 48, height: 48, borderRadius: 99, background: accent, color: inkOn(accent), display: "flex", alignItems: "center", justifyContent: "center" }}>
          <span className="material-symbols-rounded" aria-hidden="true" style={{ fontSize: 22, transform: lang === "ar" ? "scaleX(-1)" : undefined }}>
            arrow_forward
          </span>
        </span>
      ) : (
        <span style={{ position: "absolute", insetInlineEnd: 14, bottom: 13, display: "flex", alignItems: "center", gap: 10, padding: 5, paddingInlineStart: 16, borderRadius: 99, background: `color-mix(in srgb, ${accent} 28%, #1A1020)`, color: "#FFFFFF", fontSize: 14, fontWeight: 600 }}>
          {wordsOf(lang).add}
          <span className="material-symbols-rounded" aria-hidden="true" style={{ width: 34, height: 34, borderRadius: 99, background: accent, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>
            add
          </span>
        </span>
      )}
    </span>
  );
}

/** One product at a time under the big word, the others as round photos, the open one's card. */
export function StageCanvas({ node, entries, word, dark, brand, lang, card }: { lang: string; node: StudioNode; entries: readonly Entry[]; word: string | null; dark: boolean; brand: string; card: (index: number) => ReactNode }) {
  const accent = accentOf(node, dark, brand);
  const height = node.showcase?.height ?? 400;
  const soft = `color-mix(in srgb, ${accent} ${dark ? 20 : 13}%, ${dark ? "#1A1216" : "#FFFFFF"})`;
  const open = entries[0];
  const petals = [
    [6, 34, 1],
    [93, 22, 0.8],
    [14, 72, 0.65],
    [88, 62, 1.05],
  ] as const;
  return (
    <span data-studio-stage="" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <span style={{ position: "relative", display: "block", height, overflow: "hidden" }}>
        <span aria-hidden="true" style={{ position: "absolute", insetInline: 28, bottom: 6, height: 54, borderRadius: "50%", background: soft }} />
        {word ? (
          <svg aria-hidden="true" viewBox="0 0 360 170" style={{ position: "absolute", insetInline: 14, top: 0, width: "calc(100% - 28px)", height: "42%" }}>
            <text x="180" y="124" textAnchor="middle" textLength={word.length > 5 ? 350 : undefined} lengthAdjust="spacingAndGlyphs" style={{ fontSize: 132 }} fill={accent} fillOpacity={dark ? 0.5 : 0.38}>
              {word}
            </text>
          </svg>
        ) : null}
        {node.showcase?.petals === false
          ? null
          : petals.map(([x, y, s], i) => (
              <svg key={i} aria-hidden="true" width="30" height="34" viewBox="-15 -17 30 34" style={{ position: "absolute", left: `${x}%`, top: `${y}%`, transform: `translate(-50%, -50%) rotate(${i * 63}deg) scale(${s})` }}>
                <path d="M0 -16C13 -8 15 8 0 16C-15 8 -13 -8 0 -16Z" fill={accent} fillOpacity={0.42} />
              </svg>
            ))}
        <span style={{ position: "absolute", insetInline: "11%", top: "20%", bottom: 18 }}>
          <CutPhoto url={open?.imageUrl} style={{ objectPosition: "bottom", ...(dark ? { mixBlendMode: "normal", borderRadius: "200px 200px 28px 28px", objectFit: "cover" } : {}) }} />
        </span>
      </span>
      {entries.length > 1 ? (
        <span style={{ display: "flex", justifyContent: "center", gap: 10 }}>
          {entries.slice(0, 5).map((e, i) => (
            <span key={e.id} style={{ width: 50, height: 50, borderRadius: 99, overflow: "hidden", padding: 4, background: dark ? "rgba(255,255,255,0.1)" : "#FFFFFF", border: `2px solid ${i === 0 ? accent : `color-mix(in srgb, ${accent} 12%, transparent)`}` }}>
              <CutPhoto url={e.imageUrl} style={{ borderRadius: 99, objectFit: "cover", ...(dark ? { mixBlendMode: "normal" } : {}) }} />
            </span>
          ))}
        </span>
      ) : null}
      <ShowcaseCard node={node} accent={accent} dark={dark} lang={lang}>
        {card(0)}
      </ShowcaseCard>
    </span>
  );
}

/** A photo's strongest colour that isn't a leaf's or its backdrop's; null while it loads, or when the browser may not read it. */
function useFlowerColours(entries: readonly Entry[]): Record<string, string> {
  const [colours, setColours] = useState<Record<string, string>>({});
  const key = entries.map((e) => e.imageUrl ?? "").join("|");
  useEffect(() => {
    let on = true;
    for (const e of entries) {
      if (!e.imageUrl) continue;
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        const canvas = document.createElement("canvas");
        canvas.width = canvas.height = 48;
        const ctx = canvas.getContext("2d");
        if (!ctx || !on) return;
        try {
          ctx.drawImage(img, 0, 0, 48, 48);
          const colour = flowerColour(ctx.getImageData(0, 0, 48, 48).data);
          if (colour) setColours((c) => ({ ...c, [e.id]: colour }));
        } catch {
          // Another site's picture the browser may show but not read: its petals stay plain.
        }
      };
      img.src = e.imageUrl;
    }
    return () => {
      on = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the photos, not the list's identity
  }, [key]);
  return colours;
}

/** The flowers' colour in RGBA pixels, greens left out; ivory when they are pale. */
export function flowerColour(px: Uint8ClampedArray): string | null {
  const bins = Array.from({ length: 24 }, () => [0, 0, 0, 0]);
  let pale = 0;
  for (let i = 0; i < px.length; i += 4) {
    if (px[i + 3]! < 200) continue;
    const [r, g, b] = [px[i]!, px[i + 1]!, px[i + 2]!];
    const high = Math.max(r, g, b);
    const span = high - Math.min(r, g, b);
    if (high > 190 && span < high * 0.16) pale++;
    if (!span || span < high * 0.25 || high < 64) continue;
    const hue = ((high === r ? ((g - b) / span + 6) % 6 : high === g ? (b - r) / span + 2 : (r - g) / span + 4) * 60) % 360;
    if (hue >= 68 && hue < 170) continue;
    const v = span / 255;
    const bin = bins[Math.min(23, Math.floor(hue / 15))]!;
    bin[0]! += v;
    bin[1]! += v * r;
    bin[2]! += v * g;
    bin[3]! += v * b;
  }
  const best = bins.reduce((a, b) => (b[0]! > a[0]! ? b : a));
  if (best[0]! > (px.length / 4) * 0.004) return `rgb(${[1, 2, 3].map((k) => Math.round(best[k]! / best[0]!)).join(" ")})`;
  return pale ? "#EFE9D8" : null;
}

/** The flower to turn: a group of petals for each product, the open one under the pointer and in the middle, its card. */
export function BloomCanvas({ node, entries, dark, brand, lang, card }: { lang: string; node: StudioNode; entries: readonly Entry[]; dark: boolean; brand: string; card: (index: number) => ReactNode }) {
  const accent = accentOf(node, dark, brand);
  const colours = useFlowerColours(entries);
  const n = Math.max(1, entries.length);
  const each = Math.max(1, Math.round(72 / n));
  const side = node.showcase?.height ?? 400;
  return (
    <span data-studio-bloom="" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <span style={{ position: "relative", display: "block", width: "100%", maxWidth: side, aspectRatio: "1", alignSelf: "center" }}>
        <svg aria-hidden="true" viewBox="-200 -200 400 400" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
          {entries.flatMap((e, i) =>
            Array.from({ length: each }, (_, k) => {
              const seed = ((i * 37 + k * 53) % 19) / 19;
              const length = 200 * (0.72 + seed * 0.17 + (i === 0 ? 0.05 : 0)) - 12;
              const a = ((i + (k - (each - 1) / 2) / each) * 360) / n;
              return <path key={`${e.id}-${k}`} transform={`rotate(${a.toFixed(2)})`} d={`M0 -88C7 -${(length * 0.72).toFixed(1)} 5 -${length.toFixed(1)} 0 -${length.toFixed(1)}C-5 -${length.toFixed(1)} -7 -${(length * 0.72).toFixed(1)} 0 -88Z`} fill={colours[e.id] ?? (dark ? "#3A4A40" : "#DCE4DA")} fillOpacity={(0.82 + seed * 0.18).toFixed(2)} />;
            }),
          )}
          <circle r="88" fill={dark ? "#16211B" : "#FCFDFA"} />
          <path d="M-9 -200L9 -200L0 -188Z" fill={accent} />
        </svg>
        <span style={{ position: "absolute", inset: "31%", borderRadius: 999, overflow: "hidden", padding: 4 }}>
          <CutPhoto url={entries[0]?.imageUrl} style={dark ? { mixBlendMode: "normal", objectFit: "cover", borderRadius: 999 } : {}} />
        </span>
      </span>
      <ShowcaseCard node={node} accent={accent} dark={dark} lang={lang}>
        {card(0)}
      </ShowcaseCard>
    </span>
  );
}

const ribbonEnds = "polygon(0 0, 100% 0, calc(100% - 0.4em) 50%, 100% 100%, 0 100%, 0.4em 50%)";

/** The gift sentence, its card or its bar, with a sample answer; the shop's own cities, days and card words in it where it has them. */
export function GiftSentenceCanvas({ node, pickable, dark, lang, brand, color }: { node: StudioNode; pickable: Pickable; dark: boolean; lang: string; brand: string; color?: string }) {
  const w = wordsOf(lang);
  const ink = color ?? (dark ? "#F3F0EA" : "#1F1A17");
  const accent = (dark ? (node.dark_border_color ?? node.border_color) : node.border_color) ?? brand;
  const surface = (dark ? (node.dark_background ?? node.background) : node.background) ?? null;
  const part = node.gift_sentence?.part ?? "sentence";
  if (part === "bar") {
    const fill = surface ?? ink;
    return (
      <span data-studio-gift-sentence="bar" style={{ display: "flex", alignItems: "center", gap: 10, padding: 7, paddingInlineStart: 22, borderRadius: 99, background: fill, color: inkOn(fill) }}>
        <span style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 1 }}>
          <span style={{ fontSize: 14.5, fontWeight: 700, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{[w.name, w.city, w.day].join(" · ")}</span>
          <span style={{ fontSize: 12, opacity: 0.8 }}>{w.show}</span>
        </span>
        <span style={{ width: 44, height: 44, borderRadius: 99, background: accent, color: inkOn(accent), display: "flex", alignItems: "center", justifyContent: "center" }}>
          <span className="material-symbols-rounded" aria-hidden="true" style={{ fontSize: 21, transform: lang === "ar" ? "scaleX(-1)" : undefined }}>
            arrow_forward
          </span>
        </span>
      </span>
    );
  }
  if (part === "clock") {
    return (
      <span data-studio-gift-sentence="clock" style={{ display: "inline-flex", alignItems: "center", gap: 8, color: ink, fontSize: node.font?.size ?? 13 }}>
        <span style={{ width: 8, height: 8, borderRadius: 99, background: accent }} />
        {w.clock}
      </span>
    );
  }
  if (part === "note") {
    return (
      <span data-studio-gift-sentence="note" style={{ display: "flex", flexDirection: "column", padding: "10px 14px 11px", borderRadius: 7, background: surface ?? "#FFFEFB", color: ink, boxShadow: `0 10px 22px color-mix(in srgb, ${ink} 14%, transparent)` }}>
        <span style={{ fontSize: 11.5, opacity: 0.72 }}>{w.cardFor}</span>
        <span style={{ fontSize: node.font?.size ?? 18, lineHeight: 1.4 }}>{w.cardText}</span>
      </span>
    );
  }
  if (part === "card") {
    const occasions = pickable.commerce?.giftMessages[lang]?.occasions ?? [];
    const own = occasions.find((o) => o.templates.length)?.templates[0]?.text;
    return (
      <span data-studio-gift-sentence="card" style={{ display: "block", padding: 9, borderRadius: 10, background: surface ?? "#FFFEFB", color: ink, boxShadow: `0 12px 26px color-mix(in srgb, ${ink} 10%, transparent)` }}>
        <span style={{ display: "flex", flexDirection: "column", gap: 6, padding: "14px 16px", borderRadius: 5, border: `1px solid color-mix(in srgb, ${ink} 10%, transparent)` }}>
          <span style={{ fontSize: 12.5, opacity: 0.72 }}>{w.cardFor}</span>
          <span style={{ fontSize: node.font?.size ?? 26, lineHeight: 1.45 }}>{own ?? w.cardText}</span>
          <span style={{ display: "flex", gap: 8, marginTop: 6 }}>
            <span style={{ padding: "12px 18px", borderRadius: 99, background: accent, color: inkOn(accent), fontSize: 13.5, fontWeight: 600 }}>{w.cardUse}</span>
            <span style={{ padding: "11px 17px", borderRadius: 99, border: `1px solid color-mix(in srgb, ${ink} 20%, transparent)`, fontSize: 13.5, fontWeight: 600 }}>{w.cardAnother}</span>
          </span>
        </span>
      </span>
    );
  }
  const size = node.font?.size ?? 34;
  return (
    <span data-studio-gift-sentence="sentence" style={{ display: "flex", flexDirection: "column", gap: 8, color: ink, fontSize: size, lineHeight: 1.25 }}>
      {w.sentence.map(([lead, answer, tail], i) => (
        <span key={i} style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
          {lead ? <span>{lead}</span> : null}
          <span style={{ clipPath: ribbonEnds, background: accent, color: inkOn(accent), padding: "2px 0.55em 0.16em" }}>{answer}</span>
          {tail ? <span>{tail}</span> : null}
        </span>
      ))}
    </span>
  );
}
