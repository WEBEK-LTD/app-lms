/**
 * 295.10 The colours Studio's canvas works out, as the app works them out
 * (mobile/lib/core/theme/palette.dart): a colour's mixes and strengths, how
 * well two read on each other, and from those the words over a fill of any
 * colour (`inkOn`), a colour used as words (`readableOn`) and a dark colour
 * lifted until it shows by night (`visibleOn`).
 */

function hex(c: string): [number, number, number] {
  const m = /^#?([0-9a-f]{6})$/i.exec(c.trim());
  const n = m ? parseInt(m[1]!, 16) : 0;
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

const written = (channels: number[]): string => `#${channels.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("")}`;

/** `a` towards `b` by `t` (Color.lerp). */
export function mix(a: string, b: string, t: number): string {
  const x = hex(a);
  const y = hex(b);
  return written(x.map((v, i) => v + (y[i]! - v) * t));
}

/** A #RRGGBB colour at a strength. */
export function alpha(c: string, a: number): string {
  const [r, g, b] = hex(c);
  return `rgba(${r},${g},${b},${a})`;
}

export function luminance(c: string): number {
  const ch = hex(c).map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * ch[0]! + 0.7152 * ch[1]! + 0.0722 * ch[2]!;
}

export function contrast(a: string, b: string): number {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return (x! + 0.05) / (y! + 0.05);
}

/** The words over a fill: white, near black where white wouldn't read (`inkOn` in the app). */
export function inkOn(fill: string): string {
  return contrast("#FFFFFF", fill) >= 2.6 ? "#FFFFFF" : "#111111";
}

/** A colour's hue, saturation and lightness, and back (HSLColor). */
function hslOf(c: string): [number, number, number] {
  const [r, g, b] = hex(c).map((v) => v / 255) as [number, number, number];
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  const l = (max + min) / 2;
  const h = d === 0 ? 0 : max === r ? 60 * (((g - b) / d + 6) % 6) : max === g ? 60 * ((b - r) / d + 2) : 60 * ((r - g) / d + 4);
  return [h, l === 0 || l === 1 || d === 0 ? 0 : Math.min(1, d / (1 - Math.abs(2 * l - 1))), l];
}
function fromHsl(h: number, s: number, l: number): string {
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  const at = [[c, x, 0], [x, c, 0], [0, c, x], [0, x, c], [x, 0, c], [c, 0, x]][Math.floor(h / 60) % 6]!;
  return written(at.map((v) => (v + m) * 255));
}

/** 110 A colour as it is when it stands out on `on` (3:1), else a lighter shade of it: the same hue, lighter until it does. */
export function visibleOn(colour: string, on: string, ratio = 3): string {
  if (contrast(colour, on) >= ratio) return colour;
  const [h, s, l] = hslOf(colour);
  for (let to = l + 0.02; to <= 1; to += 0.02) {
    const lighter = fromHsl(h, s, to);
    if (contrast(lighter, on) >= ratio) return lighter;
  }
  return "#F4EFE6";
}

/** A colour as words on `on`: moved towards black or white until it reads there (4.5:1). */
export function readableOn(colour: string, on: string): string {
  const target = luminance(on) > 0.5 ? "#000000" : "#FFFFFF";
  let c = colour;
  for (let step = 1; contrast(c, on) < 4.5 && step <= 10; step++) c = mix(colour, target, step / 10);
  return c;
}

/** The dark theme's cards (`darkSurface` in the app). */
const DARK_SURFACE = "#17162E";

/** A colour beside words in `ink`, whatever is behind them both (`besideInk` in the app): a light ink is on something dark, a dark one on something light. Words at 4.5:1; an icon only goes lighter on the dark, at 3:1. */
export function besideInk(colour: string, ink: string, icon = false): string {
  const dark = luminance(ink) > 0.5;
  if (icon) return dark ? visibleOn(colour, DARK_SURFACE) : colour;
  return readableOn(colour, dark ? DARK_SURFACE : "#FFFFFF");
}
