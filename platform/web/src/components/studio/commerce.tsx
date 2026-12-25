"use client";

import { useEffect, useState } from "react";
import type { Pickable, PickableEntry } from "@/lib/hosted/pages/pickable";
import type { StudioNode } from "@/lib/pages/types";
import type { PageColours } from "@/lib/studio/page-colours";
import { appPalette } from "./app-screens";
import { besideInk, contrast, inkOn, luminance, mix, readableOn, visibleOn } from "./inks";
import { ONE_LINE } from "./leading";

/**
 * 131 Studio's canvas draws the commerce elements as the app does: the
 * flash sale (banner, carousel or grid: was and now prices, the share off,
 * the live countdown and the stock bar), the coupon's premium looks (ticket
 * and glass, the copy button) and the sale on the products' cards. Real
 * sales, products and coupons from the shop (`Pickable.commerce`), else a
 * sample so the look shows.
 */

export interface CommerceWords {
  flash: string;
  left: string;
  soldOut: string;
  endsIn: string;
  copy: string;
  off: string;
  days: string;
  hours: string;
  minutes: string;
  seconds: string;
  /** 174.6 The mark on a sample (no sale on, no coupon of the shop's), and what the app does there. */
  sample?: string;
  saleSample?: string;
  couponSample?: string;
}

export const COMMERCE_WORDS_EN: CommerceWords = {
  flash: "Flash sale",
  left: "{count} left",
  soldOut: "Sold out",
  endsIn: "Ends in",
  copy: "Copy",
  off: "off",
  days: "d",
  hours: "h",
  minutes: "m",
  seconds: "s",
  sample: "Sample",
  saleSample: "A sample: the app shows your own flash sale here, and nothing until one is on.",
  couponSample: "A sample: the app shows your own coupon here, and nothing until you add one.",
};

/**
 * 174.6 The mark on a sample the canvas draws in place of the shop's own
 * sale or coupon (which the app leaves out until there is one), so a demo's
 * code or a sample price is never taken for the shop's.
 */
function SampleMark({ words, dark, hint }: { words: CommerceWords; dark: boolean; hint: string | undefined }) {
  return (
    <span data-studio-sample="" title={hint} style={{ display: "inline-flex", alignItems: "center", gap: 3, alignSelf: "flex-start", padding: "2px 8px", borderRadius: 999, fontSize: 10, fontWeight: 800, letterSpacing: 0.4, textTransform: "uppercase", background: dark ? "rgba(244,239,230,0.9)" : "rgba(14,13,36,0.78)", color: dark ? "#0E0D24" : "#FFFFFF" }}>
      {words.sample ?? COMMERCE_WORDS_EN.sample}
    </span>
  );
}

/** Ticks once a second (never faster), whatever the motion settings: only the numbers change. */
function useNow(): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  return now;
}

/** [days, hours, minutes, seconds] until `endsAt`, or null once it has passed. */
export function countdownParts(endsAt: string | null | undefined, now: number): [number, number, number, number] | null {
  const end = endsAt ? Date.parse(endsAt) : NaN;
  if (!Number.isFinite(end) || end <= now) return null;
  let s = Math.floor((end - now) / 1000);
  const d = Math.floor(s / 86_400);
  s -= d * 86_400;
  const h = Math.floor(s / 3600);
  s -= h * 3600;
  const m = Math.floor(s / 60);
  return [d, h, m, s - m * 60];
}

const pad = (n: number) => String(n).padStart(2, "0");

function Timer({ endsAt, accent, words, onDark }: { endsAt: string | null; accent: string; words: CommerceWords; onDark: boolean }) {
  const now = useNow();
  const parts = countdownParts(endsAt, now);
  if (!parts) return null;
  const units = [words.days, words.hours, words.minutes, words.seconds];
  return (
    <span dir="ltr" data-studio-flash-timer="" style={{ display: "inline-flex", gap: 4, alignItems: "center" }}>
      {parts.map((v, i) =>
        i === 0 && v === 0 ? null : (
          // 132.58 The second can tick between the server's drawing and the browser's: not a mismatch to report.
          <span key={i} suppressHydrationWarning style={{ display: "inline-flex", alignItems: "baseline", gap: 1, padding: "3px 6px", borderRadius: 8, background: onDark ? "rgba(255,255,255,0.16)" : accent, color: onDark ? "#FFFFFF" : inkOn(accent), fontWeight: 800, fontSize: 13, fontVariantNumeric: "tabular-nums" }}>
            {pad(v)}
            <span style={{ fontSize: 9.5, fontWeight: 700 }}>{units[i]}</span>
          </span>
        ),
      )}
    </span>
  );
}

function StockBar({ remaining, total, accent, ink, words }: { remaining: number | null; total: number | null; accent: string; ink: string; words: CommerceWords }) {
  if (remaining === null || !total) return null;
  const sold = Math.max(0, Math.min(1, (total - remaining) / total));
  return (
    <span data-studio-flash-stock="" style={{ display: "flex", flexDirection: "column", gap: 3 }}>
      <span style={{ height: 6, borderRadius: 999, background: "rgba(127,127,127,0.22)", overflow: "hidden" }}>
        <span style={{ display: "block", height: "100%", width: `${Math.round(sold * 100)}%`, background: accent, borderRadius: 999 }} />
      </span>
      <span style={{ fontSize: 10, fontWeight: 700, color: ink }}>{remaining > 0 ? words.left.replace("{count}", String(remaining)) : words.soldOut}</span>
    </span>
  );
}

interface SaleEntry {
  id: string;
  title: string;
  imageUrl: string | null;
  was: string;
  now: string;
  percentOff: number;
}

/** The sale the element shows on the canvas, with its products: the shop's, else a sample. */
function saleOf(node: StudioNode, pickable: Pickable, now: number): { title: string | null; endsAt: string | null; remaining: number | null; total: number | null; entries: SaleEntry[]; sample: boolean } {
  const sales = pickable.commerce?.flashSales ?? [];
  const sale = (node.flash_sale?.sale_id ? sales.find((s) => s.id === node.flash_sale?.sale_id) : null) ?? sales[0];
  const products = pickable.items.products ?? [];
  const onSale = (p: PickableEntry): SaleEntry | null => (p.sale ? { id: p.id, title: p.title, imageUrl: p.imageUrl ?? null, was: p.sale.was, now: p.sale.now, percentOff: p.sale.percentOff } : null);
  const limit = node.flash_sale?.limit ?? 6;
  let entries = (sale ? products.filter((p) => sale.productIds.includes(Number(p.id))) : products).map(onSale).filter((e): e is SaleEntry => e !== null).slice(0, limit);
  const sample = !entries.length;
  if (sample) {
    // A sample, so the look shows before the shop has a sale on: 174.6 in the shop's own currency, and marked as one.
    const prices = pickable.commerce?.samplePrices ?? { was: "500", now: "400" };
    entries = Array.from({ length: Math.min(limit, 3) }, (_, i) => ({ id: `s${i}`, title: `[${i + 1}]`, imageUrl: null, was: prices.was, now: prices.now, percentOff: 20 }));
  }
  const endsAt = sale?.endsAt ?? new Date(now + 5 * 3_600_000 + 23 * 60_000).toISOString();
  return { title: sale?.title ?? null, endsAt, remaining: sale?.remaining ?? (sale ? null : 12), total: sale?.total ?? (sale ? null : 40), entries, sample };
}

/** 168 The sale's colour for a price where it reads on the card (4.5:1), else the same lighter by night and darker by day (`flashPriceColor` in the app). */
function priceColour(accent: string, card: string): string {
  return contrast(accent, card) >= 4.5 ? accent : luminance(card) < 0.5 ? visibleOn(accent, card, 4.5) : readableOn(accent, card);
}

/** A product on sale as the app's card: `single`, the sale's only one, its photo beside its name and prices. */
function ProductCard({ e, accent, p, width, single = false }: { e: SaleEntry; accent: string; p: ReturnType<typeof appPalette>; width?: number; single?: boolean }) {
  // 295.16 The chip at the page's own start; only the figure reads from the left.
  const chip = (
    <span style={{ background: accent, color: inkOn(accent), fontSize: 11, fontWeight: 800, padding: "3px 8px", borderRadius: 999, ...(single ? { alignSelf: "flex-start" } : { position: "absolute", top: 6, insetInlineStart: 6 }) }}>
      <bdi dir="ltr">−{e.percentOff}%</bdi>
    </span>
  );
  const photo = (
    <span style={{ position: "relative", display: "block", flex: "none", borderRadius: 12, overflow: "hidden", background: p.placeholders[0], ...(single ? { width: 116, height: 136 } : { aspectRatio: "1 / 1" }) }}>
      {e.imageUrl ? (
        // eslint-disable-next-line @next/next/no-img-element -- the product's own picture, as the app shows it
        <img src={e.imageUrl} alt="" loading="lazy" draggable={false} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
      ) : null}
      {single ? null : chip}
    </span>
  );
  const size = single ? 18 : 14;
  // The price before the sale goes under the new one where both don't fit.
  const prices = (
    <span style={{ display: "flex", flexWrap: "wrap", columnGap: 6, alignItems: "center" }}>
      <bdi style={{ fontSize: size, fontWeight: 800, color: priceColour(accent, p.surface) }}>{e.now}</bdi>
      <bdi style={{ fontSize: size - 3, color: p.textTertiary, textDecoration: "line-through" }}>{e.was}</bdi>
    </span>
  );
  const card = { display: "flex", minWidth: 0, boxSizing: "border-box", background: p.surface, color: p.text, borderRadius: 16 } as const;
  if (single)
    return (
      <span data-studio-flash-entry={e.id} style={{ ...card, alignItems: "center", gap: 14, padding: 8 }}>
        {photo}
        <span style={{ display: "flex", flexDirection: "column", gap: 6, minWidth: 0 }}>
          {chip}
          <span style={{ fontSize: 17, fontWeight: 800, lineHeight: 1.3 }}>{e.title}</span>
          {prices}
        </span>
      </span>
    );
  return (
    <span data-studio-flash-entry={e.id} style={{ ...card, flexDirection: "column", gap: 2, padding: 6, ...(width ? { flex: "none", width } : {}) }}>
      {photo}
      <span style={{ ...ONE_LINE, marginTop: 4, fontSize: 13, fontWeight: 700 }}>{e.title}</span>
      {prices}
    </span>
  );
}

/** 131 The flash sale element on the canvas. */
export function FlashSaleCanvas({ node, title, pickable, dark, brand, pageColours, words }: { node: StudioNode; title: string; pickable: Pickable; dark: boolean; brand: string; pageColours?: PageColours; words: CommerceWords }) {
  const now = useNow();
  const accent = node.flash_sale?.accent ?? brand;
  const sale = saleOf(node, pickable, now);
  const look = node.flash_sale?.look ?? "banner";
  const p = appPalette(dark, brand, null, pageColours);
  const header = (
    <span style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}>
      <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontWeight: 800, fontSize: 17 }}>
        <span className="material-symbols-rounded" aria-hidden="true" style={{ fontSize: 22, color: look === "banner" ? "#FFFFFF" : besideInk(accent, p.text, true) }}>
          bolt
        </span>
        {title || sale.title || words.flash}
      </span>
      {node.flash_sale?.countdown !== false ? (
        <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 12, opacity: 0.9 }}>
          {words.endsIn}
          <Timer endsAt={sale.endsAt} accent={accent} words={words} onDark={look === "banner"} />
        </span>
      ) : null}
    </span>
  );
  const bar = node.flash_sale?.stock_bar !== false ? <StockBar remaining={sale.remaining} total={sale.total} accent={look === "banner" ? "#FFFFFF" : accent} ink={look === "banner" ? "#FFFFFF" : readableOn(accent, dark ? p.surface : p.background)} words={words} /> : null;
  const mark = sale.sample ? <SampleMark words={words} dark={dark} hint={words.saleSample ?? COMMERCE_WORDS_EN.saleSample} /> : null;
  // 295.10 As in the app: a row to slide of cards of one width, two columns, or the only product as one card the width of the sale.
  const cards =
    sale.entries.length === 1 ? (
      <ProductCard e={sale.entries[0]!} accent={accent} p={p} single />
    ) : (
      <span style={look === "grid" ? { display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 10 } : { display: "flex", gap: 10, minHeight: 236, overflow: "hidden" }}>
        {sale.entries.map((e) => (
          <ProductCard key={e.id} e={e} accent={accent} p={p} width={look === "grid" ? undefined : look === "banner" ? 140 : 168} />
        ))}
      </span>
    );
  if (look === "banner") {
    return (
      <span data-studio-flash-sale="banner" style={{ display: "flex", flexDirection: "column", gap: 10, padding: 14, borderRadius: "inherit", color: "#FFFFFF", background: `linear-gradient(135deg, ${accent}, ${shade(accent)})` }}>
        {mark}
        {header}
        {bar}
        {cards}
      </span>
    );
  }
  return (
    <span data-studio-flash-sale={look} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      {mark}
      {header}
      {bar}
      {cards}
    </span>
  );
}

/** A deeper tone of the colour, for the banner's gradient. */
function shade(hex: string): string {
  const m = /^#([0-9a-f]{6})$/i.exec(hex);
  if (!m) return hex;
  const n = parseInt(m[1]!, 16);
  const ch = (v: number) => Math.max(0, Math.round(v * 0.62));
  return `#${[(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => ch(v).toString(16).padStart(2, "0")).join("")}`;
}

/** 131 The coupon's looks on the canvas: classic (as before), a perforated ticket, or frosted glass; the shop's own coupon when bound. */
export function CouponCanvas({ node, pickable, dark, brand, color, words, pageColours }: { node: StudioNode; pickable: Pickable; dark: boolean; brand: string; color: string | null; words: CommerceWords; /** The template's own page and card colours; without them the app's. */ pageColours?: PageColours }) {
  const accent = color ?? brand;
  const bound = node.coupon?.bind === "public" ? ((node.code ? pickable.commerce?.coupons.find((c) => c.code === node.code) : null) ?? pickable.commerce?.coupons[0]) : undefined;
  const code = bound?.code ?? node.code ?? "SAVE10";
  // 174.6 Showing the shop's coupon, and the shop has none: the app leaves it out, so the code here (a demo's LEQAA10) is a sample.
  const sample = node.coupon?.bind === "public" && !bound;
  const offer = bound ? (bound.percentOff ? `${bound.percentOff}% ${words.off}` : bound.amountOff ? `${bound.amountOff} ${words.off}` : null) : null;
  const drawn = <CouponLook look={node.coupon?.look ?? "classic"} code={code} offer={offer} accent={accent} p={appPalette(dark, brand, null, pageColours)} words={words} faded={sample} />;
  if (!sample) return drawn;
  return (
    <span data-studio-coupon-sample="" style={{ display: "flex", flexDirection: "column", gap: 6, borderRadius: "inherit" }}>
      <span style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
        <SampleMark words={words} dark={dark} hint={words.couponSample ?? COMMERCE_WORDS_EN.couponSample} />
        <span style={{ fontSize: 10.5, lineHeight: 1.35, opacity: 0.75, flex: "1 1 140px" }}>{words.couponSample ?? COMMERCE_WORDS_EN.couponSample}</span>
      </span>
      {drawn}
    </span>
  );
}

function CouponLook({ look, code, offer, accent, p, words, faded }: { look: string; code: string; offer: string | null; accent: string; p: ReturnType<typeof appPalette>; words: CommerceWords; faded: boolean }) {
  const { dark } = p;
  // The ticket's paper: the card in a tenth of the coupon's colour.
  const paper = mix(p.surface, accent, 0.1);
  const codeInk = look === "glass" ? p.text : look === "ticket" ? readableOn(accent, paper) : besideInk(accent, p.text);
  const copy = (
    <span style={{ display: "flex", alignItems: "center", gap: 4, padding: "6px 12px", borderRadius: 8, background: accent, color: inkOn(accent), fontSize: 12, fontWeight: 700, flex: "none" }}>
      <span className="material-symbols-rounded" aria-hidden="true" style={{ fontSize: 16 }}>
        content_copy
      </span>
      {words.copy}
    </span>
  );
  const codeText = <span style={{ fontWeight: 800, fontSize: 16, letterSpacing: 2, fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace", color: codeInk, opacity: faded ? 0.55 : undefined }}>{code}</span>;
  if (look === "ticket") {
    return (
      <span dir="ltr" data-studio-coupon="ticket" style={{ textAlign: "left", position: "relative", display: "flex", alignItems: "stretch", borderRadius: "inherit", background: paper, border: `1px solid ${accent}33`, overflow: "hidden" }}>
        <span style={{ display: "flex", alignItems: "center", justifyContent: "center", padding: "10px 14px", background: accent, color: inkOn(accent), fontWeight: 800, fontSize: 14, minWidth: 64 }}>{offer ?? "%"}</span>
        <span style={{ borderInlineStart: `2px dashed ${accent}55`, margin: "6px 0" }} />
        <span style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 10px", flex: "1 1 auto", justifyContent: "space-between" }}>
          {codeText}
          {copy}
        </span>
        <span style={{ position: "absolute", top: -7, insetInlineStart: 57, width: 14, height: 14, borderRadius: 999, background: p.background }} />
        <span style={{ position: "absolute", bottom: -7, insetInlineStart: 57, width: 14, height: 14, borderRadius: 999, background: p.background }} />
      </span>
    );
  }
  if (look === "glass") {
    return (
      <span dir="ltr" data-studio-coupon="glass" style={{ textAlign: "left", display: "flex", alignItems: "center", gap: 8, padding: "10px 10px 10px 14px", borderRadius: "inherit", background: dark ? "rgba(255,255,255,0.08)" : "rgba(255,255,255,0.55)", backdropFilter: "blur(14px)", border: "1px solid rgba(255,255,255,0.45)", boxShadow: "0 8px 24px rgba(20,20,40,0.12)" }}>
        <span style={{ display: "flex", flexDirection: "column", flex: "1 1 auto", minWidth: 0 }}>
          {codeText}
          {offer ? <span style={{ fontSize: 12, color: p.textSecondary }}>{offer}</span> : null}
        </span>
        {copy}
      </span>
    );
  }
  return (
    <span dir="ltr" data-studio-coupon="" style={{ textAlign: "left", display: "flex", alignItems: "center", gap: 8, border: `1.5px dashed ${accent}`, borderRadius: "inherit", padding: "6px 6px 6px 14px", background: dark ? "rgba(255,255,255,0.06)" : "#FFFFFF" }}>
      <span style={{ flex: "1 1 auto" }}>{codeText}</span>
      {copy}
    </span>
  );
}
