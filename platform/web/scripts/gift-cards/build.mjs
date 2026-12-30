/**
 * 306 Draws the gift cards' art (art.mjs) into public/gift-cards/: each card
 * at 300 dots an inch as a JPEG to print, and small as a WebP for a phone.
 *
 *   node scripts/gift-cards/build.mjs [id …]            draws them
 *   node scripts/gift-cards/build.mjs --look <folder>   also a sheet with sample words, to look at
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { CARD_DESIGNS } from "../../src/lib/cards/designs.ts";
import { ART } from "./art.mjs";
import { ART as MORE } from "./occasions.mjs";
import { H, W } from "./draw.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const require = createRequire(path.join(process.env.PLAYWRIGHT_FROM ?? root, "package.json"));
const { chromium } = require("playwright");
const sharp = require("sharp");

const args = process.argv.slice(2);
const look = args[0] === "--look" ? args.splice(0, 2)[1] : null;
const art = { ...ART, ...MORE };
const chosen = CARD_DESIGNS.filter((d) => art[d.id] && (!args.length || args.includes(d.id)));
const missing = CARD_DESIGNS.filter((d) => !d.marks && !art[d.id]).map((d) => d.id);
if (missing.length) console.log("no art yet:", missing.join(" "));

const data = (name) => {
  const own = name.startsWith("own:");
  const file = own ? path.join(root, "public", name.slice(4)) : path.join(root, "design/gift-cards/photos", `${name}.webp`);
  return `data:image/${own ? "jpeg" : "webp"};base64,${readFileSync(file).toString("base64")}`;
};
const out = path.join(root, "public/gift-cards");
mkdirSync(path.join(out, "small"), { recursive: true });
const font = (f) => readFileSync(path.join(root, "src/app/fonts/og", f)).toString("base64");
const fonts = look ? `@font-face{font-family:C;src:url(data:font/ttf;base64,${font("CormorantGaramond-SemiBoldItalic.ttf")})}@font-face{font-family:A;src:url(data:font/ttf;base64,${font("Amiri-Regular.ttf")})}` : "";
const samples = ["Happy birthday, Mum. Thank you for everything, today and every day.<br><b>Sara</b>", "كل سنة وأنتِ طيبة يا أمي، وشكراً على كل حاجة. ربنا يخليكِ لينا.<br><b>سارة</b>", "For the one who makes every ordinary day feel like a celebration: I hope this year brings you calm mornings, long walks, good books and everything you have been quietly wishing for. With all our love, today and always.<br><b>The whole family</b>"];

const browser = await chromium.launch(existsSync("/opt/pw-browsers/chromium") ? { executablePath: "/opt/pw-browsers/chromium" } : {});
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 2 });
const shots = [];
for (const [i, d] of chosen.entries()) {
  const { paper, body } = art[d.id](data);
  const html = (over) => `<style>${fonts}body{margin:0}main{position:relative;width:${W}px;height:${H}px;background:${paper};overflow:hidden;isolation:isolate}</style><main>${body}${over}</main>`;
  await page.setContent(html(""), { waitUntil: "load" });
  await page.evaluate(() => Promise.all([...document.images].map((x) => x.decode())));
  const shot = await page.screenshot({ type: "png" });
  await sharp(shot).jpeg({ quality: 86, mozjpeg: true, chromaSubsampling: "4:4:4" }).withMetadata({ density: 300 }).toFile(path.join(out, `${d.id}.jpg`));
  await sharp(shot).resize(720).webp({ quality: 84 }).toFile(path.join(out, "small", `${d.id}.webp`));
  if (look) {
    const [x, y, w, h] = d.words;
    const [fx, fy, fw, fh] = d.foot;
    await page.setContent(html(`<div style="position:absolute;left:${x * W}px;top:${y * H}px;width:${w * W}px;height:${h * H}px;display:flex;align-items:center;justify-content:center;text-align:center;color:${d.ink};font:${i % 3 === 2 ? 27 : 38}px/1.35 C,A" dir="auto"><p style="margin:0">${samples[i % 3]}</p></div><div style="position:absolute;left:${fx * W}px;top:${fy * H}px;width:${fw * W}px;height:${fh * H}px;display:flex;align-items:center;justify-content:center;color:${d.soft};font:600 20px sans-serif">Rosewater</div>`), { waitUntil: "load" });
    await page.evaluate(() => Promise.all([...document.images].map((im) => im.decode()).concat(document.fonts.ready)));
    shots.push(await sharp(await page.screenshot({ type: "png" })).resize(640).png().toBuffer());
  }
}
await browser.close();
if (look) {
  mkdirSync(look, { recursive: true });
  const each = 12;
  for (let s = 0; s * each < shots.length; s++) {
    const part = shots.slice(s * each, (s + 1) * each);
    const rows = Math.ceil(part.length / 3);
    writeFileSync(path.join(look, `sheet-${s + 1}.png`), await sharp({ create: { width: 640 * 3 + 40, height: rows * 464 + 10, channels: 3, background: "#8b8b8b" } }).composite(part.map((input, i) => ({ input, left: 10 + (i % 3) * 650, top: 10 + Math.floor(i / 3) * 464 }))).png().toBuffer());
  }
}
console.log(chosen.length, "cards drawn");
