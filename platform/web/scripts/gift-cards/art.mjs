/**
 * 306 The gift cards' art, one drawing a card (src/lib/cards/designs.ts says
 * where the words go over it). Each answers the paper's colour and what is on
 * it: photos of our own flowers and gifts (design/gift-cards/photos), and flat
 * drawings made here. No words: the customer's are written over it.
 */
import { H, W, along, at, branch, crescentPath, curve, dot, fill, heartPath, leafPath, line, photo, ring, roundLeaf, seeded, starPath, svg } from "./draw.mjs";

const GOLD = "#B8925A";
const PALE_GOLD = "#D9BE8B";
const rect = (x, y, w, h, colour, more = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${colour}" ${more}/>`;
const box = (x, y, w, h, colour, width = 1.4, r = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="none" stroke="${colour}" stroke-width="${width}"/>`;
const fourCorners = (body) => [body, `<g transform="translate(${W} 0) scale(-1 1)">${body}</g>`, `<g transform="translate(0 ${H}) scale(1 -1)">${body}</g>`, `<g transform="translate(${W} ${H}) scale(-1 -1)">${body}</g>`].join("");

/* ── Simple ── */

const olive = () => {
  const green = ["#7C8F6B", "#93A481", "#6B7F5D"];
  const twig = (points, seed) => branch(points, { leaves: 15, long: 46, wide: 8.5, colours: green, stem: "#6B7357", stemWidth: 1.7, spread: 36, jitter: 0.3, seed });
  const fruit = (x, y) => dot(x, y, 6.2, "#55604A");
  return {
    paper: "#FFFFFF",
    body: svg(
      twig([[-14, 214], [40, 150], [120, 74], [276, 34]], 4) + twig([[-12, 120], [30, 90], [70, 48], [150, -10]], 9) + fruit(86, 124) + fruit(152, 88) + fruit(62, 82) +
        at(W, H, 180, twig([[-14, 214], [40, 150], [120, 74], [276, 34]], 14) + twig([[-12, 120], [30, 90], [70, 48], [150, -10]], 19) + fruit(86, 124) + fruit(152, 88) + fruit(62, 82)),
    ),
  };
};

const cabana = () => {
  let stripes = "";
  const step = W / 23;
  for (let i = 0; i < 23; i += 2) stripes += rect(i * step, 0, step, H, "#8FA79A");
  return { paper: "#FBF8F1", body: svg(stripes + rect(76, 62, W - 152, H - 124, "#FFFEFB") + box(88, 74, W - 176, H - 148, "#8FA79A", 1.5)) };
};

/* ── Premium ── */

const deco = () => {
  // A fan of rays under arcs, in each corner.
  let fan = "";
  for (let i = 1; i < 12; i++) {
    const a = (i * 90) / 12;
    const r = (a * Math.PI) / 180;
    const [from, to] = i % 2 ? [58, 128] : [58, 158];
    fan += line(`M${Math.cos(r) * from} ${Math.sin(r) * from}L${Math.cos(r) * to} ${Math.sin(r) * to}`, PALE_GOLD, i % 2 ? 1 : 1.7);
    if (!(i % 2)) fan += dot(Math.cos(r) * 167, Math.sin(r) * 167, 2.6, PALE_GOLD);
  }
  for (const [r, w] of [[22, 1.2], [32, 1.2], [48, 2.2]]) fan += line(`M${r} 0A${r} ${r} 0 0 1 0 ${r}`, PALE_GOLD, w);
  const corner = `<g transform="translate(34 34)">${fan}${dot(0, 0, 8, PALE_GOLD)}</g>`;
  const mid = (y, s) => line(`M250 ${y}H${W / 2 - 34}M${W / 2 + 34} ${y}H${W - 250}`, PALE_GOLD, 1.4) + at(W / 2, y, 0, fill(`M0 ${-11 * s}L20 0L0 ${11 * s}L-20 0Z`, PALE_GOLD) + dot(-29, 0, 2.6, PALE_GOLD) + dot(29, 0, 2.6, PALE_GOLD));
  return { paper: "#14263D", body: svg(box(24, 24, W - 48, H - 48, PALE_GOLD, 1.2) + box(33, 33, W - 66, H - 66, PALE_GOLD, 2) + `<g>${fourCorners(rect(0, 0, 0, 0, "none") + corner)}</g>` + mid(58, 1) + mid(H - 58, 1)) };
};

const noir = () => {
  const notch = 26;
  const f = (i, w) => line(`M${i + notch} ${i}H${W - i - notch}A${notch} ${notch} 0 0 0 ${W - i} ${i + notch}V${H - i - notch}A${notch} ${notch} 0 0 0 ${W - i - notch} ${H - i}H${i + notch}A${notch} ${notch} 0 0 0 ${i} ${H - i - notch}V${i + notch}A${notch} ${notch} 0 0 0 ${i + notch} ${i}Z`, "#C8A76A", w);
  const star = (x, y, r) => at(x, y, 0, fill(`M0 ${-r}C${r * 0.12} ${-r * 0.12} ${r * 0.12} ${-r * 0.12} ${r} 0C${r * 0.12} ${r * 0.12} ${r * 0.12} ${r * 0.12} 0 ${r}C${-r * 0.12} ${r * 0.12} ${-r * 0.12} ${r * 0.12} ${-r} 0C${-r * 0.12} ${-r * 0.12} ${-r * 0.12} ${-r * 0.12} 0 ${-r}Z`, "#C8A76A"));
  return { paper: "#15130F", body: svg(f(34, 1.8) + f(43, 0.9) + star(W / 2, 84, 17) + star(W / 2 - 32, 84, 7) + star(W / 2 + 32, 84, 7) + [[34, 34], [W - 34, 34], [34, H - 34], [W - 34, H - 34]].map(([x, y]) => star(x, y, 10)).join("")) };
};

const ivoryGold = () => {
  // A corner of scrolls: one long stem that curls at both ends, and its leaves.
  const curl = (d, w = 2.2) => line(d, GOLD, w);
  const leaf = (x, y, turn, long, wide) => at(x, y, turn, fill(leafPath(long, wide), GOLD));
  const corner = `<g transform="translate(44 44)">${
    curl("M6 176C2 120 10 74 40 42C72 10 120 2 178 6C196 7 206 20 200 32C195 42 180 41 179 30") +
    curl("M6 176C7 196 20 206 32 200C42 195 41 180 30 179") +
    curl("M40 42C62 56 66 82 50 94C38 102 26 92 31 82C34 75 44 77 43 84", 1.7) +
    curl("M40 42C56 62 82 66 94 50C102 38 92 26 82 31C75 34 77 44 84 43", 1.7) +
    leaf(20, 86, -62, 34, 7) + leaf(12, 118, -78, 32, 6.5) + leaf(8, 148, 60, 24, 5) + leaf(86, 20, -28, 34, 7) + leaf(118, 12, -12, 32, 6.5) + leaf(148, 8, 30, 24, 5) + leaf(20, 86, 164, 22, 5) + leaf(86, 20, -74, 22, 5)
  }${dot(16, 16, 5, GOLD)}${dot(2, 30, 2.6, GOLD)}${dot(30, 2, 2.6, GOLD)}</g>`;
  return { paper: "#FBF6EA", body: svg(fourCorners(corner) + line(`M266 50H${W - 266}M266 ${H - 50}H${W - 266}M50 266V${H - 266}M${W - 50} 266V${H - 266}`, GOLD, 1.4)) };
};

const ginkgoLeaf = (size, colour, vein) => {
  const s = size / 100;
  const q = (x, y) => `${x * s} ${y * s}`;
  let veins = "";
  for (let i = -5; i <= 5; i++) if (i) veins += `M${q(0, -2)}Q${q(i * 5, -34)} ${q(i * 12.5, -72 + Math.abs(i) * 5)}`;
  return line(`M${q(0, 0)}C${q(2, 20)} ${q(8, 40)} ${q(20, 54)}`, colour, 2.4 * s) + fill(`M${q(0, 2)}C${q(-14, -18)} ${q(-46, -26)} ${q(-72, -34)}C${q(-70, -58)} ${q(-48, -82)} ${q(-12, -86)}C${q(-7, -78)} ${q(-3, -66)} ${q(0, -52)}C${q(4, -68)} ${q(9, -78)} ${q(15, -87)}C${q(50, -82)} ${q(71, -58)} ${q(73, -33)}C${q(46, -26)} ${q(14, -18)} ${q(0, 2)}Z`, colour) + line(veins, vein, 1 * s);
};
const ginkgo = () => ({
  paper: "#123C35",
  body: svg(
    at(118, 196, -26, ginkgoLeaf(150, "#C9A765", "#123C35")) + at(224, 388, 18, ginkgoLeaf(118, "#DDC28A", "#123C35")) + at(70, 452, -58, ginkgoLeaf(128, "#AF8C4C", "#123C35")) + at(196, 580, -8, ginkgoLeaf(96, "#C9A765", "#123C35")) + at(252, 132, 44, ginkgoLeaf(84, "#AF8C4C", "#123C35")) + at(-2, 300, 62, ginkgoLeaf(90, "#DDC28A", "#123C35")) + at(20, 88, 20, ginkgoLeaf(74, "#DDC28A", "#123C35")) + at(96, 630, 30, ginkgoLeaf(86, "#AF8C4C", "#123C35")),
  ),
});

const peony = (x, y, r, colour, width = 1.7) => {
  // Petals in outline, three rounds of them, each over the one behind.
  let body = "";
  const rounds = [[9, 1, 0.62], [7, 0.72, 0.52], [5, 0.44, 0.38]];
  for (const [k, [count, far, wide]] of rounds.entries())
    for (let i = 0; i < count; i++) {
      const a = (i * 360) / count + k * 17;
      const R = r * far;
      const w = r * wide;
      body += `<g transform="rotate(${a})"><path d="M0 0C${-w * 0.9} ${-R * 0.35} ${-w * 0.78} ${-R * 0.98} ${-w * 0.12} ${-R * 0.94}C${-w * 0.05} ${-R * 0.86} ${w * 0.05} ${-R * 0.86} ${w * 0.12} ${-R * 0.94}C${w * 0.78} ${-R * 0.98} ${w * 0.9} ${-R * 0.35} 0 0Z" fill="PAPER" stroke="${colour}" stroke-width="${width}" stroke-linejoin="round"/>${line(`M0 ${-R * 0.42}V${-R * 0.72}M${-w * 0.24} ${-R * 0.5}L${-w * 0.32} ${-R * 0.72}M${w * 0.24} ${-R * 0.5}L${w * 0.32} ${-R * 0.72}`, colour, width * 0.55)}</g>`;
    }
  for (let i = 0; i < 9; i++) body += dot(Math.cos(i * 2.4) * r * 0.085 * Math.sqrt(i), Math.sin(i * 2.4) * r * 0.085 * Math.sqrt(i), r * 0.032, colour);
  return at(x, y, 0, body);
};
const burgundy = () => {
  const c = "#D9B07E";
  const b = (points, seed, leaves = 9, long = 66) => branch(points, { leaves, long, wide: long * 0.24, outline: c, stem: c, stemWidth: 1.7, spread: 46, jitter: 0.2, seed });
  return {
    paper: "#55121F",
    body: svg(
      (b([[690, 330], [740, 210], [800, 120], [902, 40]], 3) + b([[690, 330], [640, 230], [628, 140], [664, 34]], 5, 7, 58) + b([[700, 360], [690, 460], [700, 560], [664, 654]], 6, 8, 60) + b([[720, 360], [800, 430], [850, 500], [890, 610]], 8, 8, 58) + peony(716, 300, 112, c) + peony(806, 452, 78, c) + peony(838, 176, 62, c)).replaceAll("PAPER", "#55121F"),
    ),
  };
};

/* ── Flowers ── */

const pinkRoses = (p) => ({ paper: "#FFFFFF", body: photo(p("pink-roses"), { x: -128, y: 22, w: 610, turn: -7 }) });
const whiteLilies = (p) => ({ paper: "#F6F4EC", body: photo(p("white-lilies"), { x: 466, y: 8, w: 520, turn: 5 }) });
const botanical = (p) => ({ paper: "#FBF5E8", body: photo(p("redoute-bouquet"), { x: -26, y: 10, w: 436 }) + svg(box(20, 20, W - 40, H - 40, "#B9A888", 1.1)) });
const garden = (p) => ({ paper: "#FFFFFF", body: photo(p("garden-mix"), { x: -136, y: 6, w: 640, filter: "brightness(1.07) contrast(1.04)" }) });
const fuchsia = (p) => ({ paper: "#FBF3F1", body: photo(p("fuchsia"), { x: 452, y: -46, w: 540, blend: "normal", turn: -4 }) });
const tulips = (p) => ({ paper: "#FFFFFF", body: `<div style="position:absolute;left:34px;top:34px;width:300px;height:${H - 68}px;overflow:hidden"><img src="${p("own:flower-photos/tulips.jpg")}" style="width:100%;height:100%;object-fit:cover;object-position:50% 62%"></div>` + svg(box(26, 26, 316, H - 52, "#D98B95", 1.3)) });

const flower = {
  poppy: (s, c, heart = "#2B2233") => fill(`M0 ${-4 * s}C${-30 * s} ${-8 * s} ${-40 * s} ${-44 * s} ${-16 * s} ${-54 * s}C${-8 * s} ${-58 * s} ${8 * s} ${-58 * s} ${16 * s} ${-54 * s}C${40 * s} ${-44 * s} ${30 * s} ${-8 * s} 0 ${-4 * s}Z`, c) + fill(`M0 ${-4 * s}C${-18 * s} ${-8 * s} ${-26 * s} ${-28 * s} ${-9 * s} ${-38 * s}C${-3 * s} ${-42 * s} ${3 * s} ${-42 * s} ${9 * s} ${-38 * s}C${26 * s} ${-28 * s} ${18 * s} ${-8 * s} 0 ${-4 * s}Z`, "#00000018") + dot(0, -16 * s, 6.5 * s, heart),
  daisy: (s, c = "#FFFFFF", heart = "#F0B23C", petals = 13, edge = "none") => {
    let b = "";
    for (let i = 0; i < petals; i++) b += `<path d="${roundLeaf(34 * s, 6.4 * s)}" fill="${c}" stroke="${edge}" stroke-width="1" transform="rotate(${(i * 360) / petals}) translate(${6 * s} 0)"/>`;
    return b + dot(0, 0, 11 * s, heart);
  },
  bell: (s, c) => fill(`M0 0C${-15 * s} ${4 * s} ${-13 * s} ${24 * s} ${-18 * s} ${34 * s}L${-9 * s} ${30 * s}L0 ${37 * s}L${9 * s} ${30 * s}L${18 * s} ${34 * s}C${13 * s} ${24 * s} ${15 * s} ${4 * s} 0 0Z`, c),
  lavender: (s, c) => {
    let b = "";
    for (let i = 0; i < 9; i++) for (const side of [-1, 1]) b += at(0, -i * 9.5 * s, side < 0 ? -152 : -28, fill(leafPath((15 - i * 0.7) * s, 4.6 * s), c));
    return b + at(0, -86 * s, -90, fill(leafPath(13 * s, 4.6 * s), c));
  },
};
const meadow = () => {
  const r = seeded(21);
  const greens = ["#5E7F5B", "#7E9A6D", "#4C6B4E", "#9DB08A"];
  let grass = "";
  for (let i = 0; i < 70; i++) {
    const x = -10 + (i * (W + 20)) / 69 + (r() - 0.5) * 14;
    const tall = 46 + r() * 86;
    const lean = (r() - 0.5) * 46;
    grass += fill(`M${x - 4} ${H + 4}Q${x + lean * 0.2} ${H - tall * 0.6} ${x + lean} ${H - tall}Q${x + lean * 0.4 + 4} ${H - tall * 0.5} ${x + 4} ${H + 4}Z`, greens[i % 4]);
  }
  const heads = [
    [40, 190, "lavender", 1, "#8C7DB8"], [82, 236, "poppy", 1.05, "#E2574C"], [128, 158, "daisy", 0.95], [172, 214, "lavender", 1.15, "#7A6BAA"], [214, 150, "poppy", 0.8, "#F0896B"], [258, 200, "daisy", 1.15], [306, 146, "lavender", 0.95, "#8C7DB8"], [346, 166, "poppy", 1.05, "#E2574C"], [396, 128, "daisy", 0.82], [436, 112, "lavender", 0.9, "#7A6BAA"], [480, 134, "poppy", 0.85, "#F0896B"],
    [526, 164, "daisy", 1.05], [572, 150, "lavender", 1, "#8C7DB8"], [612, 206, "poppy", 1.1, "#E2574C"], [660, 160, "daisy", 0.9], [700, 212, "lavender", 1.15, "#7A6BAA"], [742, 166, "poppy", 0.86, "#F0896B"], [784, 226, "daisy", 1.2], [828, 184, "lavender", 1.05, "#8C7DB8"], [856, 238, "poppy", 1, "#E2574C"],
  ];
  let stems = "";
  let tops = "";
  for (const [x, tall, kind, s, c] of heads) {
    const lean = (r() - 0.5) * 18;
    stems += line(`M${x - lean} ${H + 4}Q${x - lean * 0.4} ${H - tall * 0.5} ${x} ${H - tall}`, "#5E7F5B", 2.4);
    tops += at(x, H - tall, lean * 0.6, kind === "daisy" ? flower.daisy(s, "#FFFFFF", "#F0B23C", 13, "#D8D3C4") : flower[kind](s, c));
  }
  return { paper: "#FFFDF7", body: svg(stems + grass + tops) };
};

/* ── Love ── */

const roseHeart = (p) => ({ paper: "#FFFFFF", body: photo(p("rose-heart"), { x: 36, y: 112, w: 372, turn: -6 }) });
const redRoses = (p) => ({ paper: "#FBEFEC", body: photo(p("red-heart-green"), { x: 398, y: -26, w: 640, turn: 6 }) });
const heartLine = () => {
  // One line from edge to edge, that turns into a heart on its way.
  const c = "#C22F3D";
  const d = "M-10 470C70 474 150 540 232 536C330 530 404 566 437 556C300 470 176 356 184 218C190 112 284 62 356 92C404 112 428 150 437 186C446 150 470 112 518 92C590 62 684 112 690 218C698 356 574 470 437 556C520 590 560 516 640 520C730 524 800 470 886 452";
  return { paper: "#FFFFFF", body: svg(at(0, -46, 0, line(d, c, 3.4))) };
};
const paperHearts = () => {
  const reds = ["#C22F3D", "#E58A8F", "#8E1F2E", "#F1B9B6", "#D85A62"];
  const strings = [[70, 150, 56], [146, 96, 40], [214, 186, 64], [292, 116, 46], [364, 164, 54], [437, 92, 42], [510, 170, 60], [584, 110, 44], [656, 190, 62], [730, 102, 42], [806, 156, 56]];
  let body = "";
  strings.forEach(([x, long, size], i) => {
    const c = reds[i % reds.length];
    body += line(`M${x} -4V${long - size * 0.27}`, "#C9A9A4", 1.2);
    // Folded paper: the half to the right a shade darker.
    body += at(x, long, 0, fill(heartPath(size), c) + `<g style="mix-blend-mode:multiply"><path d="M0 ${-size * 0.27}V${size * 0.45}C${size * 0.14} ${size * 0.32} ${size * 0.5} ${size * 0.1} ${size * 0.5} ${-size * 0.17}C${size * 0.5} ${-size * 0.36} ${size * 0.36} ${-size * 0.45} ${size * 0.25} ${-size * 0.45}C${size * 0.12} ${-size * 0.45} ${size * 0.04} ${-size * 0.37} 0 ${-size * 0.27}Z" fill="#E4D3D3"/></g>`);
    if (i % 2 === 0) body += dot(x, long * 0.45, 3, c);
  });
  return { paper: "#FFFAF7", body: svg(body) };
};
const loveLetter = () => {
  // An airmail edge, and a wax seal.
  const red = "#B62A37";
  const blue = "#27466B";
  let edge = "";
  const step = 38;
  for (let i = -20; i < 40; i++) edge += fill(`M${i * step} 0h${step / 2}l-${H} ${H}h-${step / 2}Z`, i % 2 ? red : blue);
  const seal = at(746, 500, -8, fill((() => { const r = seeded(5); let d = ""; const N = 40; for (let i = 0; i < N; i++) { const a = (i * 2 * Math.PI) / N; const R = 57 + Math.sin(a * 3 + 1) * 3.4 + Math.sin(a * 7) * 2 + r() * 1.5; d += `${i ? "L" : "M"}${(Math.cos(a) * R).toFixed(1)} ${(Math.sin(a) * R).toFixed(1)}`; } return `${d}Z`; })(), "#A3202E", `stroke="#A3202E" stroke-width="6" stroke-linejoin="round"`) + ring(0, 0, 43, "#7F1622", 3) + ring(0, 0, 40.5, "#C4525C", 1.6) + at(0, 3, 0, fill(heartPath(44), "#7F1622")) + at(0, 1, 0, fill(heartPath(42), "#C4525C")) + at(0, 2, 0, fill(heartPath(38), "#A3202E")));
  return { paper: "#FFFFFF", body: svg(edge + rect(24, 24, W - 48, H - 48, "#FFFAF3") + seal) };
};

export const ART = { olive, cabana, deco, noir, "ivory-gold": ivoryGold, ginkgo, burgundy, "pink-roses": pinkRoses, "white-lilies": whiteLilies, botanical, garden, fuchsia, tulips, meadow, "rose-heart": roseHeart, "red-roses": redRoses, "heart-line": heartLine, "paper-hearts": paperHearts, "love-letter": loveLetter };
export { GOLD, PALE_GOLD, rect, box, fourCorners, flower, along, crescentPath, starPath, leafPath, roundLeaf, curve };
