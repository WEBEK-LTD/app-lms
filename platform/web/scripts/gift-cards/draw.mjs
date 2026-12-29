/**
 * 306 Small drawing tools for the gift cards' art (scripts/gift-cards/art.mjs):
 * SVG strings on a page 874 × 620 (A6, landscape). Flat colours only.
 */
export const W = 874;
export const H = 620;

/** The same "random" at every run, so a card is drawn the same twice. */
export function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const n = (v) => Math.round(v * 100) / 100;
export const at = (x, y, turn, body, size = 1) => `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(turn)})${size === 1 ? "" : ` scale(${n(size)})`}">${body}</g>`;
export const svg = (body, extra = "") => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" style="position:absolute;inset:0" ${extra}>${body}</svg>`;
export const line = (d, colour, width = 1.4, more = "") => `<path d="${d}" fill="none" stroke="${colour}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
export const fill = (d, colour, more = "") => `<path d="${d}" fill="${colour}" ${more}/>`;
export const dot = (x, y, r, colour) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${colour}"/>`;
export const ring = (x, y, r, colour, width = 1.4) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="none" stroke="${colour}" stroke-width="${width}"/>`;

/** A leaf from its stem, along x. */
export const leafPath = (long, wide) => `M0 0C${n(long * 0.28)} ${n(-wide)} ${n(long * 0.72)} ${n(-wide * 0.92)} ${n(long)} 0C${n(long * 0.72)} ${n(wide * 0.92)} ${n(long * 0.28)} ${n(wide)} 0 0Z`;
export const roundLeaf = (long, wide) => `M0 0C${n(long * 0.1)} ${n(-wide * 1.15)} ${n(long * 0.92)} ${n(-wide * 1.25)} ${n(long)} 0C${n(long * 0.92)} ${n(wide * 1.25)} ${n(long * 0.1)} ${n(wide * 1.15)} 0 0Z`;

/** A point of a cubic curve, and its direction in degrees. */
export function along([a, b, c, d], t) {
  const u = 1 - t;
  const p = (i) => u * u * u * a[i] + 3 * u * u * t * b[i] + 3 * u * t * t * c[i] + t * t * t * d[i];
  const v = (i) => 3 * u * u * (b[i] - a[i]) + 6 * u * t * (c[i] - b[i]) + 3 * t * t * (d[i] - c[i]);
  return { x: p(0), y: p(1), turn: (Math.atan2(v(1), v(0)) * 180) / Math.PI };
}
export const curve = ([a, b, c, d]) => `M${a[0]} ${a[1]}C${b[0]} ${b[1]} ${c[0]} ${c[1]} ${d[0]} ${d[1]}`;

/** A branch with its leaves, two by two or in turn, smaller to its end. */
export function branch(points, { leaves = 14, long = 40, wide = 11, stem = "#4d6350", stemWidth = 1.6, colours = ["#7d9478"], vein = null, spread = 42, from = 0.08, pairs = false, outline = null, shape = leafPath, tip = true, jitter = 0, seed = 1 }) {
  const r = seeded(seed);
  let body = line(curve(points), stem, stemWidth);
  const leaf = (t, side, i) => {
    const p = along(points, t);
    const size = (1 - t * 0.45) * (1 + (r() - 0.5) * jitter);
    const l = long * size;
    const w = wide * size;
    const c = colours[i % colours.length];
    const drawn = outline ? line(shape(l, w), outline, stemWidth * 0.8) + line(`M${n(l * 0.12)} 0L${n(l * 0.86)} 0`, outline, stemWidth * 0.55) : fill(shape(l, w), c) + (vein ? line(`M${n(l * 0.05)} 0L${n(l * 0.88)} 0`, vein, 0.8) : "");
    return at(p.x, p.y, p.turn + side * (spread + (r() - 0.5) * jitter * 30), drawn);
  };
  let i = 0;
  for (let k = 0; k < leaves; k++) {
    const t = from + ((1 - from) * k) / leaves;
    body += leaf(t, k % 2 ? 1 : -1, i++);
    if (pairs) body += leaf(t, k % 2 ? -1 : 1, i++);
  }
  if (tip) body += leaf(1, 0, i);
  return body;
}

/** A heart `size` wide, its middle at 0,0. */
export const heartPath = (size) => {
  const s = size / 100;
  const q = (x, y) => `${n(x * s)} ${n(y * s)}`;
  return `M${q(0, 45)}C${q(-14, 32)} ${q(-50, 10)} ${q(-50, -17)}C${q(-50, -36)} ${q(-36, -45)} ${q(-25, -45)}C${q(-12, -45)} ${q(-4, -37)} ${q(0, -27)}C${q(4, -37)} ${q(12, -45)} ${q(25, -45)}C${q(36, -45)} ${q(50, -36)} ${q(50, -17)}C${q(50, 10)} ${q(14, 32)} ${q(0, 45)}Z`;
};

/** A star of `points`, its middle at 0,0. */
export function starPath(points, outer, inner, turn = -90) {
  let d = "";
  for (let i = 0; i < points * 2; i++) {
    const a = ((turn + (i * 180) / points) * Math.PI) / 180;
    const r = i % 2 ? inner : outer;
    d += `${i ? "L" : "M"}${n(r * Math.cos(a))} ${n(r * Math.sin(a))}`;
  }
  return `${d}Z`;
}

/** A crescent, open to the right. */
export const crescentPath = (r, cut = 0.8, shift = 0.42) => {
  // Two circles: the moon, and the one that bites it.
  const R = r;
  const q = r * cut;
  const d = r * shift;
  const x = (d * d + R * R - q * q) / (2 * d);
  const y = Math.sqrt(Math.max(0, R * R - x * x));
  return `M${n(x)} ${n(-y)}A${n(R)} ${n(R)} 0 1 0 ${n(x)} ${n(y)}A${n(q)} ${n(q)} 0 1 1 ${n(x)} ${n(-y)}Z`;
};

/** A photo of ours: on white, printed on the paper's colour. */
export const photo = (src, { x, y, w, turn = 0, blend = "multiply", flip = false, filter = "", clip = "", origin = "50% 50%" }) =>
  `<img src="${src}" style="position:absolute;left:${x}px;top:${y}px;width:${w}px;transform:rotate(${turn}deg)${flip ? " scaleX(-1)" : ""};transform-origin:${origin};mix-blend-mode:${blend};${filter ? `filter:${filter};` : ""}${clip ? `clip-path:${clip};` : ""}">`;
