import type { CSSProperties, ReactNode } from "react";
import type { Pickable, PickableEntry } from "@/lib/hosted/pages/pickable";
import type { StudioNode } from "@/lib/pages/types";
import { APP_WORDS, type AppWordsLang } from "@/lib/studio/app-words";
import { specCounts } from "@/lib/studio/list-entries";
import { isSpecKey, specLabel, type SpecKey } from "@/lib/selling/specs";
import type { PageColours } from "@/lib/studio/page-colours";
import { appPalette } from "./app-screens";
import { besideInk, inkOn, readableOn } from "./inks";
import { SpecWords } from "./spec-words";

/**
 * 211 Studio's canvas for the electronics shops' elements, drawn as the app
 * draws them (mobile/lib/modules/shared/pages/studio_tech.dart): a
 * product's specs as a table, two or three products compared, a spec's
 * values as chips, the trade-in estimator and Build your PC. With the
 * shop's own products (and their specs) they show them; without, samples,
 * quieter, as the size chart does. 295.10 In the element's own colour, so
 * they read on a dark box too; the trade-in's and Build your PC's card only
 * where the element has no box of its own.
 */

type Spec = { key: string | null; label: string; value: string };
type Product = { id: string; title: string; imageUrl: string | null; price: string | null; specs: Spec[] };

const words = (lang: string) => APP_WORDS[(lang in APP_WORDS ? lang : "en") as AppWordsLang];

/** Samples, in the canvas's language: a phone and two others like it. */
function samples(lang: string): Product[] {
  const s = (key: SpecKey, value: string): Spec => ({ key, label: specLabel({ key, label: key }, lang), value });
  return [
    { id: "s1", title: "[1]", imageUrl: null, price: null, specs: [s("screen", '6.7" OLED · 120 Hz'), s("cpu", "8 cores · 3 nm"), s("ram", "12 GB"), s("storage", "256 GB"), s("camera", "50 MP × 3"), s("battery", "5,000 mAh")] },
    { id: "s2", title: "[2]", imageUrl: null, price: null, specs: [s("screen", '6.3" OLED · 120 Hz'), s("cpu", "8 cores · 4 nm"), s("ram", "8 GB"), s("storage", "128 GB"), s("camera", "48 MP × 2"), s("battery", "4,400 mAh")] },
    { id: "s3", title: "[3]", imageUrl: null, price: null, specs: [s("screen", '6.6" LCD · 90 Hz'), s("cpu", "6 cores"), s("ram", "8 GB"), s("storage", "128 GB"), s("camera", "64 MP"), s("battery", "4,800 mAh")] },
  ];
}

/** The shop's products with specs the element would show: those picked, else the first with specs. */
function shopProducts(node: StudioNode, pickable: Pickable, count: number): Product[] {
  const all = (pickable.items.products ?? []).filter((e): e is PickableEntry & { specs: Spec[] } => Array.isArray(e.specs) && e.specs.length > 0);
  const ids = node.tech?.ids ?? [];
  const picked = ids.map((id) => all.find((e) => e.id === id)).filter((e): e is PickableEntry & { specs: Spec[] } => Boolean(e));
  const chosen = (picked.length ? picked : all).slice(0, count);
  return chosen.map((e) => ({ id: e.id, title: e.title, imageUrl: e.imageUrl ?? null, price: e.price ?? null, specs: e.specs }));
}

interface TechProps {
  node: StudioNode;
  pickable: Pickable;
  dark: boolean;
  lang: string;
  title: string | null;
  /** The element's own colour, for its words. */
  color?: string;
  /** The app's main colour, the accent of an element without one. */
  brand: string;
  /** The template's own page and card colours; without them the app's. */
  pageColours?: PageColours;
}

const faded = (color: string, percent: number) => `color-mix(in srgb, ${color} ${percent}%, transparent)`;

/** The words' and lines' colours: the app's own, or made of the element's (`TechBox` in the app); `surface`, the app's cards. */
const palette = (props: TechProps, color?: string) => {
  const p = appPalette(props.dark, props.brand, null, props.pageColours);
  return {
    ink: color ?? p.text,
    muted: color ? faded(color, 70) : p.textSecondary,
    line: color ? faded(color, 16) : p.border,
    fill: color ? faded(color, 8) : p.muted,
    surface: p.surface,
  };
};

/** 295.10 Whether the element is a box already: the trade-in and Build your PC draw their own card only where it isn't (mobile studio_tech.dart `_boxed`). */
function boxed(node: StudioNode, dark: boolean): boolean {
  return Boolean((dark ? (node.dark_background ?? node.background) : node.background) || node.gradient || node.image_background_url || (node.border_color && node.border_width));
}

/** Their card: the element's own box, in its colour, or the app's. */
function card(props: TechProps): { p: ReturnType<typeof palette>; style: CSSProperties } {
  if (boxed(props.node, props.dark)) return { p: palette(props, props.color), style: {} };
  const p = palette(props);
  return { p, style: { padding: 16, borderRadius: 22, background: p.surface, border: `1px solid ${p.line}` } };
}

function Photo({ url, size, dark }: { url: string | null; size: number; dark: boolean }) {
  return <span style={{ width: size, height: size, borderRadius: 14, flex: "none", background: url ? `center / cover no-repeat url("${url}")` : dark ? "#23262C" : "#E9ECF1" }} />;
}

const Icon = ({ name, size, color }: { name: string; size: number; color?: string }) => (
  <span className="material-symbols-rounded" style={{ fontSize: size, color, flex: "none" }}>
    {name}
  </span>
);

const Heading = ({ children, ink }: { children: string; ink: string }) => <span style={{ fontWeight: 800, fontSize: 17, color: ink, paddingBottom: 10 }}>{children}</span>;

const Button = ({ icon, accent, children, wide = false }: { icon: string; accent: string; children: ReactNode; wide?: boolean }) => (
  <span style={{ minHeight: 44, padding: "0 20px", borderRadius: 22, background: accent, color: inkOn(accent), display: "inline-flex", alignItems: "center", justifyContent: "center", alignSelf: wide ? "stretch" : "flex-start", gap: 8, fontSize: 14, fontWeight: 700 }}>
    <Icon name={icon} size={18} />
    {children}
  </span>
);

export function SpecTableCanvas(props: TechProps) {
  const { node, pickable, lang, title, color } = props;
  const [own] = shopProducts(node, pickable, 1);
  const product = own ?? samples(lang)[0]!;
  const p = palette(props, color);
  const rows = product.specs.slice(0, node.tech?.rows ?? product.specs.length);
  return (
    <span data-studio-tech="spec_table" style={{ display: "flex", flexDirection: "column", color: p.ink, opacity: own ? 1 : 0.6 }}>
      <Heading ink={p.ink}>{title || words(lang).techSpecs}</Heading>
      {rows.map((r, i) => (
        <span key={i} style={{ display: "flex", gap: 12, padding: "11px 0", borderTop: i ? `1px solid ${p.line}` : undefined }}>
          <span style={{ flex: 2, fontSize: 13, fontWeight: 500, color: p.muted }}>{r.label}</span>
          <span style={{ flex: 3, fontSize: 13.5, fontWeight: 700, lineHeight: 1.35 }}>
            <SpecWords text={r.value} />
          </span>
        </span>
      ))}
    </span>
  );
}

export function CompareCanvas(props: TechProps) {
  const { node, pickable, dark, lang, title, color, brand } = props;
  const count = Math.min(Math.max(node.tech?.ids?.length ?? 2, 2), 3);
  const own = shopProducts(node, pickable, count);
  const products = own.length >= 2 ? own : samples(lang).slice(0, count);
  const p = palette(props, color);
  const accent = node.tech?.accent ?? brand;
  const labels: { key: string; label: string }[] = [];
  for (const prod of products) for (const s of prod.specs) if (!labels.some((l) => l.key === (s.key ?? s.label))) labels.push({ key: s.key ?? s.label, label: s.label });
  const shared = labels.filter((l) => products.every((x) => x.specs.some((s) => (s.key ?? s.label) === l.key)));
  const rows = [...shared, ...labels.filter((l) => !shared.includes(l))].slice(0, node.tech?.rows ?? labels.length);
  const cell = (i: number): CSSProperties => ({ flex: 1, minWidth: 0, padding: "10px 6px", background: i === 0 ? faded(accent, 8) : undefined, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center" });
  return (
    <span data-studio-tech="compare" style={{ display: "flex", flexDirection: "column", color: p.ink, opacity: own.length >= 2 ? 1 : 0.6 }}>
      {title ? <Heading ink={p.ink}>{title}</Heading> : null}
      <span style={{ display: "flex" }}>
        {products.map((prod, i) => (
          <span key={prod.id} style={{ ...cell(i), justifyContent: "flex-start" }}>
            <Photo url={prod.imageUrl} size={76} dark={dark} />
            <span style={{ marginTop: 8, fontSize: 13, fontWeight: 700, lineHeight: 1.25, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{prod.title}</span>
            {prod.price ? <span style={{ marginTop: 4, fontSize: 12.5, fontWeight: 800, color: besideInk(accent, p.ink) }}>{prod.price}</span> : null}
          </span>
        ))}
      </span>
      {rows.map((row) => (
        <span key={row.key} style={{ display: "flex", flexDirection: "column", borderBottom: `1px solid ${p.line}` }}>
          <span style={{ padding: "10px 0 2px", fontSize: 11.5, fontWeight: 600, letterSpacing: 0.2, textAlign: "center", color: p.muted }}>{row.label}</span>
          <span style={{ display: "flex" }}>
            {products.map((prod, i) => {
              const value = prod.specs.find((s) => (s.key ?? s.label) === row.key)?.value;
              return (
                <span key={prod.id} style={{ ...cell(i), fontSize: 13, lineHeight: 1.3, fontWeight: value ? 700 : 400, color: value ? p.ink : p.muted }}>
                  <SpecWords text={value ?? "—"} />
                </span>
              );
            })}
          </span>
        </span>
      ))}
    </span>
  );
}

export function SpecFilterCanvas(props: TechProps) {
  const { node, pickable, lang, title, color, brand } = props;
  const key = isSpecKey(node.tech?.spec) ? node.tech.spec : "ram";
  // 295.9 Counted already where the products here aren't all the shop's.
  const own = (pickable.commerce?.specCounts?.[key] ?? specCounts(pickable.items.products ?? [], key)).slice(0, node.tech?.rows ?? 8);
  const values = own.length ? own : ["[1]", "[2]", "[3]", "[4]"].map((v) => [v, 0] as [string, number]);
  const p = palette(props, color);
  // Each on the app's surface, whatever is behind the element.
  const chip = palette(props);
  const accent = node.tech?.accent ?? brand;
  return (
    <span data-studio-tech="spec_filter" style={{ display: "flex", flexDirection: "column", color: p.ink, opacity: own.length ? 1 : 0.6 }}>
      <Heading ink={p.ink}>{title || specLabel({ key, label: key }, lang)}</Heading>
      <span style={{ display: "flex", gap: 8, overflow: "hidden" }}>
        {values.map(([v, n]) => (
          <span key={v} style={{ flex: "none", display: "inline-flex", alignItems: "center", gap: 6, height: 36, padding: "0 14px", borderRadius: 18, fontSize: 14, fontWeight: 700, border: `1px solid ${chip.line}`, background: chip.surface, color: chip.ink }}>
            <bdi>{v}</bdi>
            {n ? <span style={{ fontSize: 12, fontWeight: 700, padding: "1px 6px", borderRadius: 8, background: faded(accent, 14), color: readableOn(accent, chip.surface) }}>{n}</span> : null}
          </span>
        ))}
      </span>
    </span>
  );
}

export function TradeInCanvas(props: TechProps) {
  const { node, pickable, lang, title, brand } = props;
  const w = words(lang);
  const { p, style } = card(props);
  const accent = node.tech?.accent ?? brand;
  const own = pickable.commerce?.tradeIn ?? null;
  const upTo = (amount: string | undefined) => w.techTradeUpTo.replace("{amount}", amount ?? "[…]");
  if (node.tech?.look !== "full")
    return (
      <span data-studio-tech="trade_in" style={{ display: "flex", gap: 14, alignItems: "flex-start", color: p.ink, opacity: own ? 1 : 0.6, ...style }}>
        <span style={{ width: 46, height: 46, borderRadius: 23, display: "grid", placeItems: "center", background: faded(accent, 12), flex: "none" }}>
          <Icon name="currency_exchange" size={24} color={besideInk(accent, p.ink, true)} />
        </span>
        <span style={{ display: "flex", flexDirection: "column", flex: 1, minWidth: 0 }}>
          <span style={{ fontWeight: 800, fontSize: 16.5, lineHeight: 1.3 }}>{title || w.techTradeTitle}</span>
          <span style={{ marginTop: 4, fontSize: 13, lineHeight: 1.4, color: p.muted }}>{w.techTradeLine}</span>
          <span style={{ margin: "8px 0 10px", fontSize: 15, fontWeight: 800 }}>{upTo(own?.top)}</span>
          <Button icon="currency_exchange" accent={accent}>
            {w.techTradeButton}
          </Button>
        </span>
      </span>
    );
  const label = (text: string) => <span style={{ padding: "14px 0 8px", fontSize: 13.5, fontWeight: 700, color: p.muted }}>{text}</span>;
  // The first of each is chosen, as the estimator opens.
  const chips = (of: string[]) => (
    <span style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
      {of.map((text, i) => (
        <span key={text} style={{ height: 34, padding: "0 14px", borderRadius: 17, display: "inline-flex", alignItems: "center", fontSize: 13.5, fontWeight: 700, background: i ? "transparent" : accent, color: i ? p.ink : inkOn(accent), border: `1px solid ${i ? p.line : accent}` }}>
          <bdi>{text}</bdi>
        </span>
      ))}
    </span>
  );
  return (
    <span data-studio-tech="trade_in" style={{ display: "flex", flexDirection: "column", color: p.ink, opacity: own ? 1 : 0.6 }}>
      {title ? <Heading ink={palette(props, props.color).ink}>{title}</Heading> : null}
      <span style={{ display: "flex", flexDirection: "column", ...style, ...(style.padding ? { padding: "6px 16px 16px" } : {}) }}>
        {label(w.techTradeDevice)}
        <span style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 14px", borderRadius: 16, background: p.fill, fontSize: 15 }}>
          <bdi>{own?.model ?? "[1]"}</bdi>
          <Icon name="expand_more" size={22} color={p.muted} />
        </span>
        {label(w.techTradeStorage)}
        {chips(own?.storages ?? ["[1]", "[2]"])}
        {label(w.techTradeCondition)}
        {chips([w.techGradeLikeNew, w.techGradeGood, w.techGradeFair, w.techGradeBroken])}
        <span style={{ height: 1, margin: "16px 0 14px", background: p.line }} />
        <span style={{ fontSize: 12.5, color: p.muted }}>{w.techTradeEstimate}</span>
        <span style={{ margin: "2px 0 12px", fontWeight: 800, fontSize: 22 }}>{upTo(own?.estimate)}</span>
        <Button icon="currency_exchange" accent={accent} wide>
          {w.techTradeStart}
        </Button>
        <span style={{ marginTop: 10, fontSize: 12, color: p.muted }}>{w.techTradeFinal}</span>
      </span>
    </span>
  );
}

const PART_ICONS: Record<string, string> = { cpu: "memory", board: "developer_board", ram: "memory_alt", gpu: "monitor", storage: "hard_drive", cooler: "mode_fan", psu: "power", case: "deployed_code" };
const PART_WORDS = { cpu: "techPartCpu", board: "techPartBoard", ram: "techPartRam", gpu: "techPartGpu", storage: "techPartStorage", cooler: "techPartCooler", psu: "techPartPsu", case: "techPartCase" } as const;

export function PcBuilderCanvas(props: TechProps) {
  const { node, pickable, lang, title, brand } = props;
  const w = words(lang);
  const { p, style } = card(props);
  const accent = node.tech?.accent ?? brand;
  const own = pickable.commerce?.pcBuilder ?? null;
  const parts = (own?.parts ?? ["cpu", "board", "ram", "gpu", "storage"]) as (keyof typeof PART_WORDS)[];
  return (
    <span data-studio-tech="pc_builder" style={{ display: "flex", flexDirection: "column", color: p.ink, opacity: own ? 1 : 0.6, ...style }}>
      <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <Icon name="construction" size={22} color={besideInk(accent, p.ink, true)} />
        <span style={{ fontWeight: 800, fontSize: 17 }}>{title || w.techBuildTitle}</span>
      </span>
      <span style={{ margin: "4px 0 14px", fontSize: 13, lineHeight: 1.4, color: p.muted }}>{w.techBuildLine}</span>
      {/* One row that slides, as in the app. */}
      <span style={{ display: "flex", overflow: "hidden" }}>
        {parts.map((part, i) => (
          <span key={part} style={{ display: "flex", flex: "none" }}>
            {i ? <span style={{ width: 14, height: 2, marginTop: 17, background: p.line }} /> : null}
            <span style={{ width: 58, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
              <span style={{ width: 36, height: 36, borderRadius: 18, display: "grid", placeItems: "center", background: i ? p.fill : accent }}>
                <Icon name={PART_ICONS[part]!} size={18} color={i ? p.ink : inkOn(accent)} />
              </span>
              <span style={{ maxWidth: 58, fontSize: 10.5, color: p.muted, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{w[PART_WORDS[part]]}</span>
            </span>
          </span>
        ))}
      </span>
      <span style={{ height: 14 }} />
      <Button icon="construction" accent={accent}>
        {w.techBuildStart}
      </Button>
    </span>
  );
}
