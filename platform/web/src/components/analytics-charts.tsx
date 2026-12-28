"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { SERIES_COLORS } from "@/lib/analytics/chart-colors";
import { compactIn } from "@/lib/analytics/format";
import { useDashLang, useOptionalDashT } from "@/components/dashboard-i18n";
import type { Lang } from "@/i18n/config";
import { formatDate } from "@/i18n/format";

/**
 * 44 The charts of Dashboard › Analytics, drawn as SVG: thin marks, one
 * axis, recessive grid, a crosshair with one tooltip for every series on
 * lines and a tooltip per column on columns, the same readout on keyboard
 * focus (arrow keys), and the values in a table beside each chart. 56 In the
 * dashboard's language; time runs left to right in Arabic too (the plot keeps
 * `dir="ltr"`, like the arrow keys), while legends and tooltips read in the
 * language. 295.16 In both themes: the words, the grid and the two lines take
 * the theme's own colours (globals.css; the pair checked on both cards with
 * the data-viz palette validator), and the drawing is as wide as its card, so
 * its words keep their size on a phone too.
 */
/** The width before the card is measured: a computer's. */
const WIDTH = 720;
const HEIGHT = 220;
/** Room for a day's name under each end ("25 ديسمبر"), and for its tails under the line. */
const PAD = { top: 12, right: 30, bottom: 28, left: 40 };

/** The card's own width, in the drawing's units: one is one pixel. */
function useWidth() {
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(WIDTH);
  useEffect(() => {
    if (!box.current || typeof ResizeObserver === "undefined") return;
    const watch = new ResizeObserver(([entry]) => setWidth(Math.max(200, Math.round(entry!.contentRect.width))));
    watch.observe(box.current);
    return () => watch.disconnect();
  }, []);
  return { box, width };
}

export interface TrendSeries {
  name: string;
  color: string;
  values: (number | null)[];
}

/** The scale's top: round, and one whose quarters are whole numbers too (300: "12.5 visitors" stood on the axis). */
function niceMax(value: number): number {
  for (const step of [4, 8, 12, 16, 20, 40, 60, 80]) if (step >= value) return step;
  const power = 10 ** Math.floor(Math.log10(value));
  for (const step of [1, 1.2, 1.6, 2, 3, 4, 5, 6, 8]) if (step * power >= value) return Math.round(step * power);
  return 10 * power;
}

function shortDay(day: string, lang: Lang): string {
  return formatDate(lang, new Date(`${day}T00:00:00Z`), { day: "numeric", month: "short", timeZone: "UTC" });
}

function ticksFor(max: number): number[] {
  return [0, max / 4, max / 2, (3 * max) / 4, max];
}

/** The days written under the plot: as many as have room beside each other, six at most. */
function xLabels(days: string[], room: number): number[] {
  if (days.length <= 1) return [0];
  const count = Math.max(2, Math.min(6, days.length, Math.floor(room / 72) + 1));
  return Array.from({ length: count }, (_, i) => Math.round((i * (days.length - 1)) / (count - 1)));
}

/** Which columns' own names are written (hours, weekdays): every one when they fit, else every second, third, fourth or sixth. */
function nameLabels(names: string[], room: number): number[] {
  const every = [1, 2, 3, 4, 6, 12].find((n) => Math.ceil(names.length / n) * (Math.max(...names.map((name) => name.length)) * 7 + 10) <= room) ?? Math.max(1, names.length - 1);
  return names.flatMap((_, i) => (i % every === 0 ? [i] : []));
}

/** The scale on the left and its grid, and the days under the plot. */
function Axes({ width, max, y, days, at, names, show }: { width: number; max: number; y: (v: number) => number; days: string[]; at: (i: number) => number; names?: string[]; show?: (n: number) => string }) {
  const lang = useDashLang();
  return (
    <>
      {ticksFor(max).map((tick) => (
        <g key={tick}>
          <line x1={PAD.left} x2={width - PAD.right} y1={y(tick)} y2={y(tick)} strokeWidth={1} className="stroke-line-soft" />
          <text x={PAD.left - 8} y={y(tick)} dy="0.32em" textAnchor="end" fontSize={11} className="fill-muted tabular-nums">
            {(show ?? ((n: number) => compactIn(lang, n)))(tick)}
          </text>
        </g>
      ))}
      {(names ? nameLabels(names, width - PAD.left - PAD.right) : xLabels(days, width - PAD.left - PAD.right)).map((i) => (
        <text key={i} x={at(i)} y={HEIGHT - 8} textAnchor="middle" fontSize={11} direction={lang === "ar" ? "rtl" : undefined} className="fill-muted">
          {names?.[i] ?? shortDay(days[i]!, lang)}
        </text>
      ))}
    </>
  );
}

function Tooltip({ x, width, title, rows }: { x: number; width: number; title: string; rows: { name: string; color: string; value: string }[] }) {
  const rtl = useDashLang() === "ar";
  // On a phone it stays inside the card at both ends.
  const edge = Math.min(50, (76 / width) * 100);
  const left = `${Math.min(Math.max((x / width) * 100, edge), 100 - edge)}%`;
  return (
    <div
      role="presentation"
      data-chart-tooltip=""
      dir={rtl ? "rtl" : undefined}
      className="pointer-events-none absolute top-1 z-10 min-w-[140px] -translate-x-1/2 rounded-lg border border-line bg-white px-3 py-2 text-[13px] shadow-[0_6px_20px_rgba(14,13,36,0.12)]"
      style={{ left }}
    >
      <p className="m-0 text-xs text-muted">{title}</p>
      {rows.map((row) => (
        <p key={row.name} className="m-0 flex items-center gap-2">
          <span aria-hidden="true" className="inline-block h-[2px] w-3 rounded-full" style={{ background: row.color }} />
          <strong className="text-[14px] text-midnight tabular-nums">{row.value}</strong>
          <span className="text-muted">{row.name}</span>
        </p>
      ))}
    </div>
  );
}

/** A line chart over days: up to two series (this period and the one before), one axis. */
/**
 * 277 `invert`: the smallest value at the top (a search position, where 1 is best). 300 `today`: when the last day is
 * today, the first series reaches it with dashes: the day isn't over, so its number isn't a fall.
 */
export function TrendChart({ label, days, series, format, invert = false, today }: { label: string; days: string[]; series: TrendSeries[]; format?: (n: number) => string; invert?: boolean; today?: string }) {
  const t = useOptionalDashT();
  const lang = useDashLang();
  const show = format ?? ((n: number) => compactIn(lang, n));
  const [active, setActive] = useState<number | null>(null);
  const svg = useRef<SVGSVGElement>(null);
  const { box, width } = useWidth();
  const titleId = useId();
  const max = niceMax(Math.max(1, ...series.flatMap((s) => s.values.filter((v): v is number => v !== null))));
  const innerW = width - PAD.left - PAD.right;
  const innerH = HEIGHT - PAD.top - PAD.bottom;
  const x = (i: number) => PAD.left + (days.length <= 1 ? innerW / 2 : (i * innerW) / (days.length - 1));
  const y = (v: number) => (invert ? PAD.top + (v / max) * innerH : PAD.top + innerH - (v / max) * innerH);

  const pick = (event: PointerEvent<SVGSVGElement>) => {
    const drawn = svg.current?.getBoundingClientRect();
    if (!drawn || days.length === 0) return;
    const px = ((event.clientX - drawn.left) / drawn.width) * width;
    const i = days.length <= 1 ? 0 : Math.round(((px - PAD.left) / innerW) * (days.length - 1));
    setActive(Math.min(days.length - 1, Math.max(0, i)));
  };
  const onKey = (event: KeyboardEvent<SVGSVGElement>) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const step = event.key === "ArrowRight" ? 1 : -1;
    setActive((i) => Math.min(days.length - 1, Math.max(0, (i ?? (step > 0 ? -1 : days.length)) + step)));
  };

  const unfinished = days.length > 1 && days.at(-1) === today;
  const path = (values: (number | null)[], from = 0, to = values.length - 1) => {
    let d = "";
    let pen = false;
    values.forEach((v, i) => {
      if (i < from || i > to) return;
      if (v === null) {
        pen = false;
        return;
      }
      d += `${pen ? "L" : "M"}${x(i).toFixed(1)},${y(v).toFixed(1)}`;
      pen = true;
    });
    return d;
  };

  return (
    <div ref={box} className="relative" dir="ltr">
      {series.length > 1 ? (
        <ul dir={lang === "ar" ? "rtl" : undefined} className="m-0 mb-2 flex list-none flex-wrap gap-4 p-0 text-[13px] text-ink-4">
          {series.map((s) => (
            <li key={s.name} className="flex items-center gap-2">
              <span aria-hidden="true" className="inline-block h-[2px] w-4 rounded-full" style={{ background: s.color }} />
              {s.name}
            </li>
          ))}
        </ul>
      ) : null}
      <svg
        ref={svg}
        viewBox={`0 0 ${width} ${HEIGHT}`}
        height={HEIGHT}
        className="block w-full touch-pan-y overflow-visible outline-none focus-visible:ring-2 focus-visible:ring-midnight"
        role="img"
        aria-labelledby={titleId}
        tabIndex={0}
        onPointerMove={pick}
        onPointerDown={pick}
        onPointerLeave={() => setActive(null)}
        onFocus={() => setActive((i) => i ?? days.length - 1)}
        onBlur={() => setActive(null)}
        onKeyDown={onKey}
      >
        {/* i18n-ok: outside the dashboard (the admin) the charts stay in English. */}
        <title id={titleId}>{t ? t("analytics.chartKeys", { label }) : `${label}. Use the left and right arrow keys to read each day; the values are also in the table.`}</title>
        <Axes width={width} max={max} y={y} days={days} at={x} />
        {[...series].reverse().map((s) => (
          <path key={s.name} d={path(s.values, 0, unfinished && s === series[0] ? days.length - 2 : undefined)} fill="none" style={{ stroke: s.color }} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
        ))}
        {unfinished && series[0] ? <path data-unfinished="" d={path(series[0].values, days.length - 2)} fill="none" style={{ stroke: series[0].color }} strokeWidth={2} strokeDasharray="2 5" strokeLinecap="round" /> : null}
        {active !== null ? (
          <g>
            <line x1={x(active)} x2={x(active)} y1={PAD.top} y2={PAD.top + innerH} strokeWidth={1} className="stroke-faint" />
            {series.map((s) =>
              s.values[active] === null || s.values[active] === undefined ? null : (
                <circle key={s.name} cx={x(active)} cy={y(s.values[active]!)} r={4} style={{ fill: s.color }} strokeWidth={2} className="stroke-white" />
              ),
            )}
          </g>
        ) : null}
      </svg>
      {active !== null ? (
        <Tooltip
          x={x(active)}
          width={width}
          title={shortDay(days[active]!, lang)}
          rows={series.map((s) => ({ name: s.name, color: s.color, value: s.values[active] === null || s.values[active] === undefined ? "–" : show(s.values[active]!) }))}
        />
      ) : null}
    </div>
  );
}

/**
 * Columns over days, one series: each column has its own tooltip on hover and focus. 300 `names`: what each
 * column is called when it isn't a day (an hour, a weekday, a month); `days` are then only their keys.
 */
export function ColumnChart({ label, days, values, color = SERIES_COLORS.current, unit, names, format }: { label: string; days: string[]; values: number[]; color?: string; unit: string; names?: string[]; format?: (n: number) => string }) {
  const t = useOptionalDashT();
  const lang = useDashLang();
  const [active, setActive] = useState<number | null>(null);
  const { box, width } = useWidth();
  const titleId = useId();
  const max = niceMax(Math.max(1, ...values));
  const innerW = width - PAD.left - PAD.right;
  const innerH = HEIGHT - PAD.top - PAD.bottom;
  const band = innerW / Math.max(1, days.length);
  const barW = Math.max(2, Math.min(24, band - 2));
  const middle = (i: number) => PAD.left + band * i + band / 2;
  const y = (v: number) => PAD.top + innerH - (v / max) * innerH;
  const onKey = (event: KeyboardEvent<SVGSVGElement>) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const step = event.key === "ArrowRight" ? 1 : -1;
    setActive((i) => Math.min(days.length - 1, Math.max(0, (i ?? (step > 0 ? -1 : days.length)) + step)));
  };
  return (
    <div ref={box} className="relative" dir="ltr">
      <svg
        viewBox={`0 0 ${width} ${HEIGHT}`}
        height={HEIGHT}
        className="block w-full touch-pan-y overflow-visible outline-none focus-visible:ring-2 focus-visible:ring-midnight"
        role="img"
        aria-labelledby={titleId}
        tabIndex={0}
        onFocus={() => setActive((i) => i ?? days.length - 1)}
        onBlur={() => setActive(null)}
        onPointerLeave={() => setActive(null)}
        onKeyDown={onKey}
      >
        {/* i18n-ok: outside the dashboard (the admin) the charts stay in English. */}
        <title id={titleId}>{t ? t("analytics.chartKeys", { label }) : `${label}. Use the left and right arrow keys to read each day; the values are also in the table.`}</title>
        <Axes width={width} max={max} y={y} days={days} at={middle} names={names} show={format} />
        {values.map((v, i) => {
          const cx = middle(i);
          const h = Math.max(0, PAD.top + innerH - y(v));
          const r = Math.min(4, barW / 2, h);
          const top = PAD.top + innerH - h;
          // A 4px rounded end, square at the baseline.
          const d =
            h <= 0
              ? ""
              : `M${cx - barW / 2},${PAD.top + innerH}V${top + r}Q${cx - barW / 2},${top} ${cx - barW / 2 + r},${top}H${cx + barW / 2 - r}Q${cx + barW / 2},${top} ${cx + barW / 2},${top + r}V${PAD.top + innerH}Z`;
          return (
            <g key={days[i]} onPointerEnter={() => setActive(i)} onPointerDown={() => setActive(i)}>
              <rect x={cx - band / 2} y={PAD.top} width={band} height={innerH} fill="transparent" />
              {d ? <path d={d} style={{ fill: color }} opacity={active === null || active === i ? 1 : 0.55} /> : null}
            </g>
          );
        })}
      </svg>
      {active !== null ? (
        <Tooltip
          x={middle(active)}
          width={width}
          title={names?.[active] ?? shortDay(days[active]!, lang)}
          rows={[{ name: unit, color, value: (format ?? ((n: number) => compactIn(lang, n)))(values[active] ?? 0) }]}
        />
      ) : null}
    </div>
  );
}
