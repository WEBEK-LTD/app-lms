/** 306 The gift cards' art, continued (art.mjs): the occasions, and the shops that don't sell flowers. */
import { GOLD, PALE_GOLD, box, flower, fourCorners, rect } from "./art.mjs";
import { H, W, at, branch, crescentPath, dot, fill, heartPath, leafPath, line, photo, ring, roundLeaf, seeded, starPath, svg } from "./draw.mjs";

/* ── Birthday ── */

const balloon = (x, y, r, c, shade, turn = 0) => at(x, y, turn, fill(`M0 ${r * 1.18}C${-r * 0.62} ${r * 0.98} ${-r} ${r * 0.38} ${-r} ${-r * 0.18}C${-r} ${-r * 0.8} ${-r * 0.54} ${-r * 1.18} 0 ${-r * 1.18}C${r * 0.54} ${-r * 1.18} ${r} ${-r * 0.8} ${r} ${-r * 0.18}C${r} ${r * 0.38} ${r * 0.62} ${r * 0.98} 0 ${r * 1.18}Z`, c) + fill(`M${r * 0.2} ${-r * 1.15}C${r * 0.66} ${-r * 1.04} ${r} ${-r * 0.7} ${r} ${-r * 0.18}C${r} ${r * 0.38} ${r * 0.62} ${r * 0.98} 0 ${r * 1.18}C${r * 0.5} ${r * 0.7} ${r * 0.74} ${-r * 0.4} ${r * 0.2} ${-r * 1.15}Z`, shade) + line(`M${-r * 0.62} ${-r * 0.36}C${-r * 0.6} ${-r * 0.66} ${-r * 0.42} ${-r * 0.84} ${-r * 0.24} ${-r * 0.92}`, "#FFFFFF", r * 0.085, 'opacity=".75"') + fill(`M0 ${r * 1.14}L${-r * 0.12} ${r * 1.32}H${r * 0.12}Z`, shade));
const balloons = () => {
  const all = [[196, 118, 64, "#F2B84B", "#DFA033", -4], [92, 196, 66, "#E5674F", "#CC4F39", -10], [298, 214, 62, "#3E7C8C", "#2F6573", 9], [200, 258, 68, "#EFA6A0", "#DE8C86", 0], [70, 336, 54, "#6D8F76", "#577760", -13], [318, 344, 50, "#E5674F", "#CC4F39", 13]];
  let strings = "";
  for (const [x, y, r, , , t] of all) strings += line(`M${x - Math.sin((t * Math.PI) / 180) * r * 1.3} ${y + r * 1.3}C${x + (198 - x) * 0.3} ${y + 150} ${198 + (x - 198) * 0.12} 470 198 560C196 590 204 606 198 634`, "#8E8896", 1.3);
  return { paper: "#FFFDF8", body: svg(strings + all.map((a) => balloon(...a)).join("") + at(198, 552, 0, fill("M0 0C-26 -20 -44 -12 -42 2C-40 16 -20 14 0 0C26 -20 44 -12 42 2C40 16 20 14 0 0Z", "#C9853B") + fill("M-2 2L-18 34L-8 31L0 6L10 32L20 32L4 0Z", "#C9853B") + dot(0, 1, 6, "#A96B27"))) };
};

const candles = () => {
  const colours = ["#E5674F", "#3E7C8C", "#F2B84B", "#6D8F76", "#EFA6A0", "#7B6BA8"];
  let body = "";
  for (let i = 0; i < 15; i++) {
    const x = 46 + i * 56;
    const tall = 116 + Math.sin(i * 1.7) * 34 + (i % 3) * 16;
    const c = colours[i % colours.length];
    const top = H - tall;
    body += rect(x - 9, top, 18, tall + 4, c);
    if (i % 3 === 0) for (let y = top + 14; y < H + 20; y += 24) body += fill(`M${x - 9} ${y}L${x + 9} ${y - 12}V${y - 2}L${x - 9} ${y + 10}Z`, "#FFFFFF", 'opacity=".55"');
    if (i % 3 === 1) for (let y = top + 16; y < H; y += 20) body += dot(x, y, 3.4, "#FFFFFF");
    body += line(`M${x} ${top}V${top - 10}`, "#4A4454", 2);
    body += at(x, top - 9, 0, fill("M0 2C-10 -4 -10 -16 0 -34C10 -16 10 -4 0 2Z", "#F6B73C") + fill("M0 1C-5 -3 -5 -9 0 -18C5 -9 5 -3 0 1Z", "#FFE9A8"));
  }
  return { paper: "#FFFDF8", body: svg(body) };
};

const pieces = (count, seed, colours, where, size = 1) => {
  const r = seeded(seed);
  let body = "";
  for (let i = 0; i < count; i++) {
    const [x, y] = where(r, i);
    const c = colours[Math.floor(r() * colours.length)];
    const k = Math.floor(r() * 5);
    const s = (0.75 + r() * 0.6) * size;
    const shape = [() => rect(-4 * s, -9 * s, 8 * s, 18 * s, c), () => dot(0, 0, 5.6 * s, c), () => fill(`M0 ${-8 * s}L${8 * s} ${6 * s}H${-8 * s}Z`, c), () => line(`M${-16 * s} 0C${-10 * s} ${-9 * s} ${-5 * s} ${-9 * s} 0 0C${5 * s} ${9 * s} ${10 * s} ${9 * s} ${16 * s} 0`, c, 3.4 * s), () => ring(0, 0, 5.4 * s, c, 2.8 * s)][k];
    body += at(x, y, r() * 360, shape());
  }
  return body;
};
const PARTY = ["#E5674F", "#3E7C8C", "#F2B84B", "#6D8F76", "#EFA6A0", "#7B6BA8"];
/** Spread evenly along the page's edge, thicker at the edge itself. */
const edges = (deep) => (r) => {
  const t = r() * 2 * (W + H);
  const d = -6 + deep * Math.pow(r(), 1.7);
  if (t < W) return [t, d];
  if (t < W + H) return [W - d, t - W];
  if (t < 2 * W + H) return [t - W - H, H - d];
  return [d, t - 2 * W - H];
};
const confetti = () => ({ paper: "#FFFFFF", body: svg(pieces(210, 12, PARTY, edges(104))) });

const bunting = () => {
  const flags = (from, to, sag, count, start, size) => {
    let b = line(`M${from[0]} ${from[1]}Q${(from[0] + to[0]) / 2} ${(from[1] + to[1]) / 2 + sag * 2} ${to[0]} ${to[1]}`, "#5C5568", 2);
    for (let i = 0; i < count; i++) {
      const t = (i + 0.5) / count;
      const u = 1 - t;
      const cy = (from[1] + to[1]) / 2 + sag * 2;
      const cx = (from[0] + to[0]) / 2;
      const x = u * u * from[0] + 2 * u * t * cx + t * t * to[0];
      const y = u * u * from[1] + 2 * u * t * cy + t * t * to[1];
      const turn = (Math.atan2(2 * u * (cy - from[1]) + 2 * t * (to[1] - cy), 2 * u * (cx - from[0]) + 2 * t * (to[0] - cx)) * 180) / Math.PI;
      const c = PARTY[(i + start) % PARTY.length];
      const w = size * 0.42;
      let on = "";
      if (i % 3 === 1) on = [0.22, 0.44].map((k) => `<path d="M${-w * (1 - k)} ${size * k}H${w * (1 - k)}" stroke="#FFFFFF" stroke-width="${size * 0.07}" opacity=".7"/>`).join("");
      if (i % 3 === 2) on = dot(-w * 0.38, size * 0.2, size * 0.055, "#FFFFFF") + dot(w * 0.38, size * 0.2, size * 0.055, "#FFFFFF") + dot(0, size * 0.42, size * 0.055, "#FFFFFF");
      b += at(x, y, turn, fill(`M${-w} 0H${w}L0 ${size}Z`, c) + on);
    }
    return b;
  };
  return { paper: "#FFFBF2", body: svg(flags([-20, 18], [W + 20, 10], 62, 15, 0, 66) + flags([-20, 96], [330, -14], 52, 7, 2, 52) + flags([W - 330, -14], [W + 20, 92], 52, 7, 4, 52) + pieces(38, 31, PARTY, (r) => [r() * W, H - 6 - 58 * Math.pow(r(), 1.5)], 0.8)) };
};
const cake = (p) => ({ paper: "#FBF3EA", body: photo(p("dark-cake"), { x: 418, y: 40, w: 560, filter: "contrast(1.05) brightness(1.03)" }) });

/* ── Wedding ── */

const EUCALYPTUS = ["#8FA796", "#A9BDAE", "#7A9484", "#B9C9BB"];
const euca = (points, seed, leaves = 12, long = 40) => branch(points, { leaves, long, wide: long * 0.36, colours: EUCALYPTUS, stem: "#7F8F7E", stemWidth: 1.8, spread: 58, shape: roundLeaf, vein: "#FFFFFF66", jitter: 0.3, seed });
const rings = () => {
  const gold = "#C09A56";
  const dark = "#9C7838";
  const band = (x, y, r) => ring(x, y, r, gold, 9) + ring(x, y, r + 4.5, dark, 1.1) + ring(x, y, r - 4.5, dark, 1.1);
  // The first ring passes over the second above, and under it below.
  const cx = W / 2;
  const over = `<clipPath id="o"><rect x="${cx - 6}" y="60" width="60" height="62"/></clipPath>`;
  const gem = at(cx + 34, 128 - 60, 0, fill("M-15 -9L-8 -18H8L15 -9L0 9Z", "#FFFFFF", `stroke="${dark}" stroke-width="1.4" stroke-linejoin="round"`) + line("M-15 -9H15M-8 -18L-4 -9L0 9L4 -9L8 -18M-4 -9L0 -18L4 -9", dark, 0.9));
  return {
    paper: "#FCF8F0",
    body: svg(
      `<defs>${over}</defs>` + euca([[cx - 78, 138], [cx - 150, 118], [cx - 230, 122], [cx - 330, 78]], 3, 13, 38) + `<g transform="translate(${W} 0) scale(-1 1)">${euca([[cx - 78, 138], [cx - 150, 118], [cx - 230, 122], [cx - 330, 78]], 8, 13, 38)}</g>` + band(cx - 30, 128, 52) + band(cx + 34, 128, 52) + `<g clip-path="url(#o)">${band(cx - 30, 128, 52)}</g>` + gem +
        box(24, 24, W - 48, H - 48, "#C9AE78", 1.2),
    ),
  };
};
const eucalyptus = () => {
  // A wreath: short sprigs that follow one another round an oval.
  let body = "";
  const r = seeded(7);
  const spray = [];
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2;
    const [rx, ry] = [320, 236];
    const p = (t, k) => [W / 2 + Math.cos(a + t) * (rx + k), H / 2 + Math.sin(a + t) * (ry + k)];
    const out = i % 2 ? 26 : -20;
    spray.push(branch([p(0, 0), p(0.1, 4), p(0.2, out * 0.5), p(0.34, out)], { leaves: 7, long: 34 + r() * 10, wide: 12, colours: i % 3 ? EUCALYPTUS : ["#6E8A74", "#8AA28D"], stem: "#7F8F7E", stemWidth: 1.5, spread: 54, shape: i % 3 ? roundLeaf : leafPath, vein: "#FFFFFF55", jitter: 0.35, seed: i + 40 }));
    if (i % 2) spray.push([0.16, 0.24].map((t, k) => { const [x, y] = p(t, -22 - k * 14); const [x2, y2] = p(t - 0.05, 0); return line(`M${x2} ${y2}L${x} ${y}`, "#A9A08A", 1) + dot(x, y, 4.2, "#F4EFE3") + ring(x, y, 4.2, "#C9BFA6", 1); }).join(""));
  }
  body = spray.join("");
  return { paper: "#FFFFFF", body: svg(body) };
};
const whiteRoses = (p) => ({ paper: "#EFF2EB", body: photo(p("white-heart"), { x: -118, y: 34, w: 590, turn: -5 }) });

/* ── New baby ── */

const cloud = (x, y, s, c) => at(x, y, 0, fill("M-70 20C-92 20 -96 -8 -74 -12C-74 -36 -40 -44 -28 -26C-16 -56 34 -52 36 -20C58 -32 82 -14 74 4C86 8 84 20 72 20Z", c), s);
const moon = (night, pale, tint, deep) => () => {
  const star = (x, y, r, c = deep, t = 0) => at(x, y, t, fill(starPath(5, r, r * 0.46), c, `stroke="${c}" stroke-width="${r * 0.22}" stroke-linejoin="round"`));
  const hang = (x, long, r, c) => line(`M${x} -4V${long - r}`, pale, 1.3) + star(x, long, r, c);
  return {
    paper: night,
    body: svg(
      hang(58, 128, 13, "#F0C46C") + hang(134, 70, 9, deep) + hang(286, 86, 11, "#F0C46C") + hang(344, 138, 8, deep) +
        at(196, 288, -24, fill(crescentPath(112, 0.82, 0.44), "#F4D48A") + line("M-52 -22C-46 -30 -34 -30 -28 -22", "#B98C3E", 3.2) + dot(-24, 4, 0, "#fff") + line("M-60 26C-54 34 -44 34 -38 28", "#B98C3E", 3) + `<circle cx="-66" cy="4" r="8" fill="#EDB777"/>`) +
        cloud(118, 424, 1.25, "#FFFFFF") + cloud(276, 470, 1.05, tint) + cloud(30, 512, 1.1, tint) + cloud(182, 560, 1.5, "#FFFFFF") + cloud(346, 584, 1.1, "#FFFFFF") + cloud(20, 616, 1.2, "#FFFFFF") + star(300, 388, 7, "#F0C46C", 12) + star(70, 330, 6, "#F0C46C", -10) + star(344, 270, 6, deep, 8) + star(56, 226, 5, deep) + dot(268, 160, 3, deep) + dot(110, 188, 3, "#F0C46C") + dot(352, 392, 3, deep) + dot(36, 392, 3, deep),
    ),
  };
};
const teddy = (p) => ({ paper: "#FBF4E9", body: photo(p("teddy"), { x: -64, y: 38, w: 566, filter: "brightness(1.04) contrast(1.06)" }) });

/* ── Thank you ── */

const tulip = (s, c, shade) => fill(`M0 0C${-34 * s} ${-2 * s} ${-38 * s} ${-40 * s} ${-27 * s} ${-68 * s}C${-18 * s} ${-60 * s} ${-13 * s} ${-54 * s} ${-9 * s} ${-46 * s}C${-6 * s} ${-60 * s} ${-3 * s} ${-68 * s} 0 ${-76 * s}C${3 * s} ${-68 * s} ${6 * s} ${-60 * s} ${9 * s} ${-46 * s}C${13 * s} ${-54 * s} ${18 * s} ${-60 * s} ${27 * s} ${-68 * s}C${38 * s} ${-40 * s} ${34 * s} ${-2 * s} 0 0Z`, c) + fill(`M0 0C${-20 * s} ${-14 * s} ${-18 * s} ${-52 * s} 0 ${-76 * s}C${18 * s} ${-52 * s} ${20 * s} ${-14 * s} 0 0Z`, shade);
const tulipRow = () => {
  const kinds = [["#E5674F", "#D2533C"], ["#F2B84B", "#E3A435"], ["#EFA6A0", "#E28F89"], ["#C9486A", "#B23659"], ["#F7D9C9", "#EEC4B0"]];
  let body = "";
  for (let i = 0; i < 12; i++) {
    const x = 42 + i * 72;
    const tall = 176 + Math.sin(i * 2.1) * 22 - (i > 3 && i < 8 ? 16 : 0);
    const [c, s] = kinds[i % kinds.length];
    const lean = Math.sin(i * 1.3) * 7;
    body += line(`M${x - lean} ${H + 6}Q${x - lean * 0.4} ${H - tall * 0.5} ${x + lean * 0.4} ${H - tall + 4}`, "#6D8F63", 5) + at(x - lean * 0.8, H + 6, -112, fill(`M0 0C40 -26 96 -24 142 4C96 16 40 14 0 0Z`, i % 2 ? "#7FA173" : "#6D8F63")) + at(x - lean * 0.6, H + 6, -66, fill(`M0 0C36 -14 84 -18 122 -2C84 16 36 20 0 0Z`, i % 2 ? "#6D8F63" : "#8CAD80")) + at(x + lean * 0.4, H - tall + 6, lean, tulip(0.98, c, s));
  }
  return { paper: "#FFFDF8", body: svg(body) };
};
const kraft = () => {
  const r = seeded(77);
  // Paper with its fibres, a sprig in white, and string round it.
  let fibres = "";
  for (let i = 0; i < 620; i++) {
    const [x, y, a, l] = [r() * W, r() * H, r() * 6.28, 3 + r() * 9];
    fibres += line(`M${x} ${y}l${Math.cos(a) * l} ${Math.sin(a) * l}`, r() > 0.5 ? "#B78F62" : "#D9B88D", 0.7);
  }
  const white = "#FFFAF0";
  const twine = (x) => line(`M${x} -6V${H + 6}`, "#F1E4CC", 5) + line(Array.from({ length: 64 }, (_, i) => `M${x - 2.4} ${i * 10 + 5}l4.8 -6`).join(""), "#C6A878", 1.3);
  const bow = line("M158 312C112 262 66 266 72 300C78 334 124 326 158 312C204 262 250 266 244 300C238 334 192 326 158 312", "#F1E4CC", 5) + line("M158 312C146 352 128 378 106 398M158 312C172 350 186 380 212 402", "#F1E4CC", 5) + dot(158, 312, 9, "#F1E4CC") + ring(158, 312, 9, "#C6A878", 1.2);
  const sprig = branch([[262, 606], [196, 470], [104, 230], [66, 34]], { leaves: 17, long: 56, wide: 13, outline: white, stem: white, stemWidth: 2.2, spread: 44, jitter: 0.25, seed: 4 });
  return { paper: "#C9A273", body: svg(fibres + sprig + twine(152) + twine(164) + bow) };
};
const blushLilies = (p) => ({ paper: "#FFFFFF", body: photo(p("blush-lilies"), { x: 424, y: 2, w: 560 }) });

/* ── Congratulations ── */

const burst = (x, y, r, c, rays = 16, inner = 0.3, w = 2.4) => {
  let b = "";
  for (let i = 0; i < rays; i++) {
    const a = (i / rays) * Math.PI * 2;
    const far = i % 2 ? r * 0.74 : r;
    b += line(`M${Math.cos(a) * r * inner} ${Math.sin(a) * r * inner}L${Math.cos(a) * far} ${Math.sin(a) * far}`, c, w) + dot(Math.cos(a) * (far + 8), Math.sin(a) * (far + 8), w * 1.1, c);
  }
  return at(x, y, 6, b);
};
const fireworks = () => ({ paper: "#1B2340", body: svg(burst(130, 128, 84, "#E9C989", 20) + burst(300, 74, 48, "#E98A6E", 14, 0.34, 2) + burst(746, 122, 90, "#E9C989", 22) + burst(578, 70, 44, "#8FC1C4", 14, 0.34, 2) + burst(438, 128, 36, "#F6EBD2", 12, 0.36, 1.8) + burst(42, 292, 40, "#8FC1C4", 12, 0.34, 1.8) + burst(838, 300, 40, "#E98A6E", 12, 0.34, 1.8) + pieces(34, 3, ["#E9C989", "#E98A6E", "#8FC1C4"], (r) => [r() * W, H - 4 - 46 * Math.pow(r(), 1.4)], 0.62)) });
const goldRain = () => {
  const r = seeded(15);
  let b = "";
  const golds = ["#B8925A", "#D4B47A", "#E3CC9C", "#9C7738"];
  for (let i = 0; i < 330; i++) {
    const x = r() * W;
    const y = 214 * Math.pow(r(), 1.55) * (0.72 + 0.5 * Math.abs(x / W - 0.5) * 2) - 4;
    const s = 0.6 + r() * 0.8;
    const c = golds[Math.floor(r() * 4)];
    b += at(x, y, r() * 360, r() > 0.45 ? dot(0, 0, 4.6 * s, c) : r() > 0.4 ? rect(-3 * s, -7 * s, 6 * s, 14 * s, c) : fill(starPath(4, 9 * s, 2.6 * s), c));
  }
  return { paper: "#FFFCF5", body: svg(b) };
};
const shapes = () => {
  // A wall of tiles: quarter rounds, circles, leaves.
  const c = ["#E5674F", "#F2B84B", "#2F5D62", "#EFC9B5", "#1F2D4A", "#8FB5A5"];
  const s = 103.4;
  const tiles = [
    [0, 0, 1, 1], [1, 2, 3, 0], [2, 1, 4, 2], [3, 4, 1, 3], [4, 3, 0, 1], [0, 5, 2, 2], [5, 1, 4, 3], [2, 3, 0, 0], [1, 0, 3, 2], [3, 4, 5, 1], [4, 2, 1, 0], [0, 3, 1, 3], [5, 4, 0, 1], [2, 1, 3, 2], [1, 5, 4, 0], [3, 0, 2, 3], [4, 1, 5, 2], [0, 2, 3, 1],
  ];
  let b = "";
  tiles.forEach(([kind, back, front, turn], i) => {
    const x = (i % 3) * s;
    const y = Math.floor(i / 3) * s;
    const h = s / 2;
    const art = [
      () => fill(`M${-h} ${h}A${s} ${s} 0 0 1 ${h} ${-h}V${h}Z`, c[front]),
      () => dot(0, 0, h * 0.62, c[front]) + dot(0, 0, h * 0.26, c[back]),
      () => fill(`M${-h} ${-h}A${s} ${s} 0 0 1 ${h} ${h}A${s} ${s} 0 0 1 ${-h} ${-h}Z`, c[front]),
      () => fill(`M${-h} 0A${h} ${h} 0 0 1 ${h} 0Z`, c[front]) + fill(`M${-h} ${h}A${h} ${h} 0 0 1 ${h} ${h}Z`, c[front]),
      () => fill(`M${-h} ${-h}H${h}L${-h} ${h}Z`, c[front]),
      () => fill(starPath(8, h * 0.84, h * 0.36), c[front]),
    ][kind];
    b += rect(x, y, s + 0.4, s + 0.4, c[back]) + at(x + h, y + h, turn * 90, art());
  });
  return { paper: "#FFFDF9", body: svg(b) };
};

/* ── Graduation ── */

const cap = (s, top, under, edge, tassel) =>
  fill(`M${-62 * s} ${8 * s}V${44 * s}C${-40 * s} ${66 * s} ${40 * s} ${66 * s} ${62 * s} ${44 * s}V${8 * s}Z`, under) + fill(`M0 ${-46 * s}L${118 * s} ${-2 * s}L0 ${42 * s}L${-118 * s} ${-2 * s}Z`, top, edge ? `stroke="${edge}" stroke-width="${2 * s}" stroke-linejoin="round"` : "") + line(`M0 ${-2 * s}L${88 * s} ${12 * s}V${62 * s}`, tassel, 3.4 * s) + dot(0, -2 * s, 5.4 * s, tassel) + fill(`M${88 * s} ${60 * s}L${80 * s} ${66 * s}L${76 * s} ${104 * s}H${100 * s}L${96 * s} ${66 * s}Z`, tassel) + line(`M${82 * s} ${76 * s}V${102 * s}M${88 * s} ${74 * s}V${102 * s}M${94 * s} ${76 * s}V${102 * s}`, under, 1.2 * s);
const laurel = (c, long = 34) => {
  const side = branch([[0, 112], [-66, 96], [-128, 40], [-112, -66]], { leaves: 11, long, wide: long * 0.24, colours: [c], stem: c, stemWidth: 2.2, spread: 34, pairs: true });
  return side + `<g transform="scale(-1 1)">${side}</g>`;
};
const capNavy = () => ({ paper: "#152238", body: svg(at(206, 296, 0, laurel("#C8A76A", 38), 1.2) + at(206, 272, -6, cap(0.84, "#F6F0E2", "#D9CDB4", null, "#C8A76A")) + box(24, 24, W - 48, H - 48, "#C8A76A", 1.3) + at(206, 466, 0, fill(starPath(5, 13, 5.4), "#C8A76A")) + at(174, 460, -12, fill(starPath(5, 7, 3), "#C8A76A")) + at(238, 460, 12, fill(starPath(5, 7, 3), "#C8A76A"))) });
const capLight = () => ({ paper: "#FFFFFF", body: svg(pieces(70, 8, ["#C8A76A", "#2D4A73", "#9FB4CC", "#E3CC9C"], (r) => { const x = r() * W; return [x, 226 * Math.pow(r(), 0.9) * (0.5 + Math.abs(x / W - 0.5))]; }, 0.72) + at(262, 142, -16, cap(0.62, "#2D4A73", "#1F3556", null, "#C8A76A")) + at(438, 116, 5, cap(0.86, "#1F3556", "#152742", null, "#C8A76A")) + at(622, 150, 18, cap(0.6, "#2D4A73", "#1F3556", null, "#C8A76A"))) });

/* ── Eid and Ramadan ── */

const lantern = (s, c, light, back) => {
  const q = (v) => v * s;
  return ring(0, q(-92), q(9), c, q(3)) + fill(`M0 ${q(-84)}C${q(-6)} ${q(-72)} ${q(-30)} ${q(-66)} ${q(-32)} ${q(-46)}H${q(32)}C${q(30)} ${q(-66)} ${q(6)} ${q(-72)} 0 ${q(-84)}Z`, c) + rect(q(-37), q(-46), q(74), q(7), c) + fill(`M${q(-31)} ${q(-39)}H${q(31)}L${q(42)} ${q(4)}L${q(30)} ${q(50)}H${q(-30)}L${q(-42)} ${q(4)}Z`, light) + line(`M${q(-31)} ${q(-39)}L${q(-42)} ${q(4)}L${q(-30)} ${q(50)}M${q(31)} ${q(-39)}L${q(42)} ${q(4)}L${q(30)} ${q(50)}M${q(-10)} ${q(-39)}L${q(-14)} ${q(4)}L${q(-10)} ${q(50)}M${q(10)} ${q(-39)}L${q(14)} ${q(4)}L${q(10)} ${q(50)}M${q(-42)} ${q(4)}H${q(42)}`, c, q(3)) + at(0, q(4), 0, fill(starPath(8, q(15), q(8.6), -90), c) + dot(0, 0, q(4.4), back)) + rect(q(-36), q(50), q(72), q(7), c) + fill(`M${q(-28)} ${q(57)}H${q(28)}L${q(20)} ${q(72)}H${q(-20)}Z`, c) + dot(0, q(80), q(5), c);
};
const lanterns = () => {
  const c = PALE_GOLD;
  const back = "#17294A";
  const hang = (x, y, s) => line(`M${x} -4V${y - 101 * s}`, c, 1.6) + at(x, y, 0, lantern(s, c, "#F4DFA9", back));
  const star = (x, y, r) => at(x, y, 0, fill(starPath(4, r, r * 0.3), c));
  return { paper: back, body: svg(at(218, 308, -28, fill(crescentPath(150, 0.84, 0.36), c)) + hang(86, 190, 0.72) + hang(236, 292, 1.02) + hang(330, 148, 0.56) + star(66, 330, 11) + star(150, 100, 8) + star(300, 470, 10) + star(120, 520, 8) + star(392, 60, 9) + star(44, 440, 6) + star(376, 384, 6) + star(822, 70, 9) + star(778, 124, 5) + star(836, 540, 8) + star(770, 572, 5) + dot(280, 60, 2.6, c) + dot(180, 556, 2.6, c) + dot(420, 120, 2.6, c)) };
};
const eidStar = () => {
  // The eight-pointed star and the cross between, over the first third.
  const s = 86;
  const line1 = "#E7D3A1";
  let b = "";
  const eight = (r) => {
    let d = "";
    for (let i = 0; i < 16; i++) {
      const a = (i * Math.PI) / 8;
      const R = i % 2 ? r * 0.7654 : r;
      d += `${i ? "L" : "M"}${(Math.cos(a) * R).toFixed(2)} ${(Math.sin(a) * R).toFixed(2)}`;
    }
    return `${d}Z`;
  };
  for (let y = -1; y < 9; y++)
    for (let x = -1; x < 5; x++) {
      const cx = x * s;
      const cy = y * s;
      b += at(cx, cy, 0, fill(eight(s * 0.5), "#1F5D50", `stroke="${line1}" stroke-width="1.8" stroke-linejoin="round"`) + fill(eight(s * 0.35), "#17483E", `stroke="${line1}" stroke-width="1.2"`) + fill(starPath(8, s * 0.24, s * 0.12, -90), line1) + dot(0, 0, s * 0.055, "#17483E"));
      b += at(cx + s / 2, cy + s / 2, 0, fill(starPath(4, s * 0.21, s * 0.1, -90), "#C9A765") + dot(0, 0, s * 0.035, "#17483E"));
    }
  return { paper: "#FBF7EC", body: `<div style="position:absolute;left:0;top:0;width:258px;height:${H}px;overflow:hidden;background:#17483E">${svg(b)}</div>` + svg(rect(258, 0, 7, H, "#C9A765") + rect(271, 0, 2, H, "#C9A765")) };
};
const crescents = () => {
  const c = GOLD;
  const items = [[96, 128, "l", 0.62], [190, 92, "m", 34], [276, 146, "l", 0.7], [362, 84, "s", 17], [437, 122, "m", 50], [512, 84, "s", 17], [598, 146, "l", 0.7], [684, 92, "m", 34], [778, 128, "l", 0.62]];
  let b = "";
  for (const [x, y, k, s] of items) {
    if (k === "l") b += line(`M${x} -4V${y - 101 * s}`, c, 1.4) + at(x, y, 0, lantern(s, c, "#FFFCF4", "#FFFCF4"));
    if (k === "m") b += line(`M${x} -4V${y - s * 0.96}`, c, 1.4) + at(x, y, -28, fill(crescentPath(s, 0.82, 0.4), c)) + at(x + s * 0.34, y - s * 0.12, 0, fill(starPath(5, s * 0.26, s * 0.11), c));
    if (k === "s") b += line(`M${x} -4V${y - s}`, c, 1.4) + at(x, y, 0, fill(starPath(8, s, s * 0.55), c) + dot(0, 0, s * 0.26, "#FFFCF4"));
  }
  return { paper: "#FFFCF4", body: svg(b + box(24, 24, W - 48, H - 48, "#D9C49A", 0) + line(`M270 ${H - 34}H${W / 2 - 22}M${W / 2 + 22} ${H - 34}H${W - 270}`, c, 1.3) + at(W / 2, H - 34, 0, fill(starPath(8, 11, 6), c))) };
};
const domes = () => {
  const far = "#E9BE9B";
  const mid = "#D08F68";
  const near = "#A85F3F";
  const dome = (x, base, r, c, neck = 0.5) => fill(`M${x - r} ${base}C${x - r * 1.16} ${base - r * 0.62} ${x - r * 0.52} ${base - r * 0.98} ${x} ${base - r * 1.46}C${x + r * 0.52} ${base - r * 0.98} ${x + r * 1.16} ${base - r * 0.62} ${x + r} ${base}Z`, c) + rect(x - 1.6, base - r * 1.46 - 24 * neck, 3.2, 26 * neck, c) + at(x + 1, base - r * 1.46 - 24 * neck - 9 * neck, -58, fill(crescentPath(11 * neck, 0.8, 0.4), c));
  const minaret = (x, tall, w, c) => rect(x - w / 2, H - tall, w, tall, c) + rect(x - w * 0.85, H - tall + 34, w * 1.7, 7, c) + rect(x - w * 0.85, H - tall * 0.62, w * 1.7, 7, c) + fill(`M${x - w * 0.62} ${H - tall}C${x - w * 0.6} ${H - tall - w * 0.9} ${x - w * 0.1} ${H - tall - w * 1.3} ${x} ${H - tall - w * 2.2}C${x + w * 0.1} ${H - tall - w * 1.3} ${x + w * 0.6} ${H - tall - w * 0.9} ${x + w * 0.62} ${H - tall}Z`, c) + rect(x - 1.2, H - tall - w * 2.2 - 14, 2.4, 16, c);
  const arch = (x, base, w, h, c) => fill(`M${x - w / 2} ${base}V${base - h * 0.55}C${x - w / 2} ${base - h * 0.82} ${x - w * 0.12} ${base - h * 0.9} ${x} ${base - h}C${x + w * 0.12} ${base - h * 0.9} ${x + w / 2} ${base - h * 0.82} ${x + w / 2} ${base - h * 0.55}V${base}Z`, c);
  let b = "";
  for (const [x, r] of [[60, 40], [170, 54], [320, 38], [560, 40], [706, 54], [820, 40]]) b += dome(x, H - 108, r, far, 0.7) + rect(x - r - 12, H - 108, r * 2 + 24, 112, far);
  b += minaret(118, 236, 15, far) + minaret(756, 236, 15, far) + rect(0, H - 92, W, 96, far);
  for (const [x, r] of [[246, 44], [630, 44]]) b += dome(x, H - 92, r, mid, 0.8) + rect(x - r - 10, H - 92, r * 2 + 20, 96, mid);
  b += minaret(300, 214, 14, mid) + minaret(574, 214, 14, mid);
  b += rect(150, H - 62, W - 300, 66, mid) + dome(W / 2, H - 78, 62, near, 1) + rect(W / 2 - 78, H - 80, 156, 84, near) + rect(0, H - 34, W, 38, near);
  for (let i = 0; i < 5; i++) b += arch(W / 2 - 56 + i * 28, H - 34, 18, 34, "#F6E3CF");
  for (let i = 0; i < 23; i++) b += arch(19 + i * 38, H + 2, 22, 28, "#C17A56");
  return { paper: "#FBF1E4", body: svg(b) };
};

/* ── Mother's day ── */

const softPink = (p) => ({ paper: "#FFFFFF", body: photo(p("soft-pink"), { x: -146, y: 0, w: 610, filter: "brightness(1.03) contrast(1.03)" }) });
const carnation = (r, c, shade, seed) => {
  const rnd = seeded(seed);
  let b = "";
  for (const [k, [R, count, colour]] of [[r, 15, shade], [r * 0.8, 13, c], [r * 0.58, 11, shade], [r * 0.38, 8, c]].entries()) {
    for (let i = 0; i < count; i++) {
      const a = (i / count) * 360 + k * 14 + rnd() * 9;
      const w = (R * 1.5 * Math.PI) / count / 1.5;
      let edge = "";
      const teeth = 5;
      for (let t = 0; t <= teeth; t++) edge += `L${(-w + (2 * w * t) / teeth).toFixed(1)} ${(-R + (t % 2 ? 0 : R * 0.1) + rnd() * R * 0.03).toFixed(1)}`;
      b += `<path d="M0 0${edge}Z" fill="${colour}" stroke="#FFFFFF" stroke-opacity=".2" stroke-width="1" transform="rotate(${a.toFixed(1)})"/>`;
    }
  }
  return b;
};
const carnations = () => {
  const stem = (x1, y1, x2, y2) => line(`M${x1} ${y1}Q${x1 + 6} ${(y1 + y2) / 2} ${x2} ${y2}`, "#7E9A78", 4);
  const leaf = (x, y, t, l) => at(x, y, t, fill(leafPath(l, l * 0.075), "#8FAA88"));
  return {
    paper: "#FFF8F6",
    body: svg(
      stem(728, 210, 742, H + 6) + stem(812, 330, 766, H + 6) + stem(650, 366, 716, H + 6) + leaf(738, 420, -40, 120) + leaf(738, 440, -146, 116) + leaf(746, 516, -30, 104) + leaf(736, 530, -156, 110) + leaf(694, 500, -118, 84) + leaf(788, 470, -64, 86) +
        at(728, 172, 0, carnation(92, "#EDA0AA", "#E38895", 3)) + at(818, 316, 20, carnation(72, "#F6C6C8", "#EFB1B6", 6)) + at(642, 346, -14, carnation(66, "#D2687B", "#BF5469", 9)),
    ),
  };
};

/* ── New year ── */

const pineTwig = (points, seed, size = 34) => {
  const r = seeded(seed);
  const [a, b, c, d] = points;
  let out = "";
  const at3 = (t) => { const u = 1 - t; return [0, 1].map((i) => u ** 3 * a[i] + 3 * u * u * t * b[i] + 3 * u * t * t * c[i] + t ** 3 * d[i]); };
  for (let i = 0; i < 64; i++) {
    const t = i / 63;
    const [x, y] = at3(t);
    const [x2, y2] = at3(Math.min(1, t + 0.01));
    const turn = Math.atan2(y2 - y, x2 - x) || Math.atan2(d[1] - c[1], d[0] - c[0]);
    for (const side of [-1, 1]) {
      const an = turn + side * (0.62 + r() * 0.24);
      const l = size * (1 - t * 0.35) * (0.85 + r() * 0.3);
      out += line(`M${x} ${y}l${Math.cos(an) * l} ${Math.sin(an) * l}`, ["#3F6152", "#557A67", "#2F4D41"][i % 3], 2);
    }
  }
  return out + line(`M${a[0]} ${a[1]}C${b[0]} ${b[1]} ${c[0]} ${c[1]} ${d[0]} ${d[1]}`, "#6B5441", 2.6);
};
const pine = () => {
  const berry = (x, y) => dot(x, y, 8, "#B7313B") + dot(x - 2.4, y - 2.6, 2, "#E58A8F");
  const star = (x, y, r) => at(x, y, 0, fill(starPath(5, r, r * 0.44), GOLD));
  const corner = pineTwig([[-10, 60], [80, 62], [180, 40], [290, 58]], 2) + pineTwig([[-6, 30], [60, 100], [90, 160], [86, 250]], 5) + pineTwig([[10, 10], [70, 60], [130, 100], [190, 136]], 8, 30) + berry(62, 60) + berry(82, 72) + berry(66, 82) + star(208, 96, 12) + star(118, 176, 9) + star(300, 26, 8);
  return { paper: "#FFFFFF", body: svg(corner + at(W, H, 180, corner)) };
};
const midnight = () => {
  const c = PALE_GOLD;
  const r = seeded(44);
  let b = "";
  // A city's roofs under the stars, its windows lit.
  let x = -10;
  let i = 0;
  while (x < W + 10) {
    const w = 34 + r() * 46;
    const tall = 56 + r() * 98;
    b += rect(x, H - tall, w + 0.6, tall + 4, i % 2 ? "#0F1A33" : "#132140");
    if (i % 4 === 1) b += rect(x + w / 2 - 1.2, H - tall - 26, 2.4, 28, "#132140");
    for (let wy = H - tall + 13; wy < H - 8; wy += 17) for (let wx = x + 9; wx < x + w - 10; wx += 13) if (r() > 0.52) b += rect(wx, wy, 5, 7.4, r() > 0.4 ? "#E9C989" : "#8C7A55");
    x += w;
    i++;
  }
  for (let k = 0; k < 150; k++) {
    const [sx, sy] = [r() * W, r() * 430];
    const drawn = dot(sx, sy, 0.8 + r() * 1.5, r() > 0.5 ? c : "#8E9CC0");
    // None behind the words.
    if (sx < 160 || sx > W - 160 || sy < 110) b += drawn;
  }
  b = burst(96, 96, 62, c, 18, 0.32, 2) + burst(778, 96, 66, c, 18, 0.32, 2) + burst(196, 56, 30, "#E98A6E", 12, 0.34, 1.6) + burst(682, 52, 30, "#8FC1C4", 12, 0.34, 1.6) + burst(60, 262, 32, "#8FC1C4", 12, 0.34, 1.6) + burst(818, 258, 34, "#E98A6E", 12, 0.34, 1.6) + b;
  return { paper: "#1B2B52", body: svg(b) };
};

/* ── Gifts, for every shop ── */

const bow = (s, c, shade, light) => fill(`M${-8 * s} ${6 * s}C${-26 * s} ${46 * s} ${-44 * s} ${84 * s} ${-70 * s} ${120 * s}L${-46 * s} ${118 * s}L${-36 * s} ${138 * s}C${-18 * s} ${98 * s} ${-2 * s} ${54 * s} ${8 * s} ${8 * s}Z`, shade) + fill(`M${8 * s} ${6 * s}C${26 * s} ${46 * s} ${44 * s} ${84 * s} ${70 * s} ${120 * s}L${46 * s} ${118 * s}L${36 * s} ${138 * s}C${18 * s} ${98 * s} ${2 * s} ${54 * s} ${-8 * s} ${8 * s}Z`, c) + [1, -1].map((m) => `<g transform="scale(${m} 1)">${fill(`M0 0C${34 * s} ${-58 * s} ${104 * s} ${-74 * s} ${116 * s} ${-34 * s}C${126 * s} ${4 * s} ${98 * s} ${44 * s} 0 0Z`, m > 0 ? c : light)}${fill(`M0 0C${40 * s} ${-26 * s} ${84 * s} ${-40 * s} ${94 * s} ${-20 * s}C${100 * s} ${-2 * s} ${66 * s} ${16 * s} 0 0Z`, shade)}</g>`).join("") + `<rect x="${-15 * s}" y="${-17 * s}" width="${30 * s}" height="${34 * s}" rx="${9 * s}" fill="${c}"/>` + line(`M${-5 * s} ${-11 * s}V${11 * s}M${5 * s} ${-11 * s}V${11 * s}`, shade, 1.8 * s);
const ribbon = () => {
  const c = "#B9323F";
  const shade = "#8F2230";
  return { paper: "#FFFDF9", body: svg(rect(132, -4, 56, H + 8, c) + rect(140, -4, 2, H + 8, "#D9636B") + rect(178, -4, 2, H + 8, "#D9636B") + rect(-4, 208, 326, 56, c, 'opacity="0"') + at(160, 236, 0, bow(1.18, c, shade, "#C94350"))) };
};
const giftBoxes = () => {
  const gift = (x, w, h, c, band, dots = null) => {
    const y = H - h;
    let on = "";
    if (dots === "dots") for (let i = 0; i < 40; i++) { const dx = 14 + (i % 8) * 22 + (Math.floor(i / 8) % 2) * 11; const dy = 40 + Math.floor(i / 8) * 22; if (dx < w - 8 && dy < h - 4) on += dot(x + dx, y + dy, 3.2, "#FFFFFF"); }
    if (dots === "lines") for (let i = 12; i < w; i += 20) on += rect(x + i, y + 26, 5, h - 26, "#FFFFFF", 'opacity=".45"');
    return rect(x, y + 20, w, h, c) + on + rect(x - 7, y, w + 14, 30, c) + rect(x - 7, y + 26, w + 14, 4, "#00000022") + rect(x + w / 2 - 10, y, 20, h + 4, band) + at(x + w / 2, y - 1, 0, bow(0.36, band, "#00000033", band).replace(/<path[^>]*M-?[0-9.]+ 2\.16[^>]*\/>/g, ""));
  };
  return {
    paper: "#FFFDF8",
    body: svg(gift(26, 118, 128, "#3E7C8C", "#F2D9A8", "dots") + gift(160, 88, 82, "#E5674F", "#FFF1DC") + gift(264, 134, 158, "#F2B84B", "#B9323F", "lines") + gift(414, 96, 96, "#6D8F76", "#FFF1DC", "dots") + gift(526, 110, 142, "#C9486A", "#F7D9C9") + gift(652, 92, 88, "#EFC9B5", "#B9323F", "lines") + gift(760, 96, 146, "#2D4A73", "#F2B84B", "dots") + pieces(26, 9, PARTY, (r) => [r() * W, H - 176 - r() * 40], 0.6)),
  };
};
const terrazzo = () => {
  const r = seeded(99);
  const c = ["#E5674F", "#2F5D62", "#F2B84B", "#EFC9B5", "#8FB5A5", "#1F2D4A", "#D9A08A"];
  let b = "";
  const put = [];
  for (let k = 0; k < 2600 && put.length < 230; k++) {
    const s = 7 + r() * r() * 24;
    const [x, y] = [r() * W, r() * H];
    if (put.some(([a, q, z]) => Math.hypot(a - x, q - y) < z + s + 3)) continue;
    put.push([x, y, s]);
    const sides = 5 + Math.floor(r() * 3);
    let d = "";
    for (let i = 0; i < sides; i++) { const a = (i / sides) * 6.283 + r() * 0.5; const R = s * (0.68 + r() * 0.36); d += `${i ? "L" : "M"}${(Math.cos(a) * R).toFixed(1)} ${(Math.sin(a) * R).toFixed(1)}`; }
    b += at(x, y, 0, fill(`${d}Z`, c[Math.floor(r() * c.length)], `stroke-linejoin="round"`));
  }
  return { paper: "#FBF7F0", body: svg(b + rect(84, 74, W - 168, H - 148, "#FFFEFB")) };
};

/* ── Get well ── */

const daisies = () => {
  const stem = (x1, y1, cx, x2) => line(`M${x1} ${y1}Q${cx} ${(y1 + H) / 2} ${x2} ${H + 6}`, "#6D8F63", 5);
  const leaf = (x, y, t, l) => at(x, y, t, fill(roundLeaf(l, l * 0.26), "#7FA173") + line(`M4 0H${l * 0.86}`, "#6D8F63", 1.6));
  return { paper: "#FFF6DD", body: svg(stem(148, 190, 140, 170) + stem(270, 320, 250, 196) + stem(74, 372, 90, 150) + leaf(160, 440, -34, 84) + leaf(158, 470, -150, 80) + leaf(178, 540, -22, 78) + leaf(152, 560, -158, 70) + at(148, 178, 8, flower.daisy(2.9, "#FFFFFF", "#F0A93C", 16, "#EFE2BF")) + at(276, 312, 20, flower.daisy(2.15, "#FFFFFF", "#F0A93C", 15, "#EFE2BF")) + at(68, 362, 0, flower.daisy(1.95, "#FFFFFF", "#F0A93C", 14, "#EFE2BF"))) };
};
const fruit = (p) => ({ paper: "#FFFFFF", body: photo(p("fruit"), { x: 446, y: 0, w: 520, filter: "brightness(1.05) contrast(1.03)" }) });

/* ── Sympathy ── */

const stillLilies = (p) => ({ paper: "#F2F2EF", body: photo(p("grey-lilies"), { x: 446, y: 6, w: 470, blend: "normal", filter: "saturate(.35) brightness(1.12)" }) });
const oneBranch = () => ({ paper: "#FFFFFF", body: svg(box(24, 24, W - 48, H - 48, "#C9CBCD", 1.1) + branch([[W / 2 - 128, 78], [W / 2 - 60, 92], [W / 2 + 40, 92], [W / 2 + 118, 66]], { leaves: 15, long: 40, wide: 7.6, colours: ["#9BA3A0", "#B4BAB7", "#868F8B"], stem: "#868F8B", stemWidth: 1.6, spread: 34, jitter: 0.2, seed: 6 })) });

export const ART = {
  balloons, candles, confetti, bunting, cake, rings, eucalyptus, "white-roses": whiteRoses, "moon-blue": moon("#E9F1F7", "#A9BFD0", "#D3E3EF", "#7FA3BF"), "moon-pink": moon("#FCEEF0", "#DDB6BF", "#F7DDE2", "#DB97A6"), teddy, "tulip-row": tulipRow, kraft, "blush-lilies": blushLilies, fireworks, "gold-rain": goldRain, shapes,
  "cap-navy": capNavy, "cap-light": capLight, lanterns, "eid-star": eidStar, crescents, domes, "soft-pink": softPink, carnations, pine, midnight, ribbon, "gift-boxes": giftBoxes, terrazzo, daisies, fruit, "still-lilies": stillLilies, "one-branch": oneBranch,
};
void [fourCorners, heartPath];
