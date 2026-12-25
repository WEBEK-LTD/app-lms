import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { dashboardMessages } from "@/i18n/dashboard";
import { LANGS, type Lang } from "@/i18n/config";
import appStrings from "@/lib/i18n/app-strings.json";

/**
 * 295.17 A step that says "press «X»" names a button that is really called X:
 * in Arabic "test the connection" was quoted by a name its button never had.
 */

/** Every text of a catalog, and each choice of a plural by itself. */
function texts(node: unknown, into: string[] = []): string[] {
  if (typeof node === "string") {
    into.push(node);
    for (const m of node.matchAll(/\{((?:[^{}]|\{\w+\})*)\}/g)) into.push(m[1]!);
  } else if (node && typeof node === "object") for (const one of Object.values(node)) texts(one, into);
  return into;
}
const plain = (text: string) =>
  text
    .replace(/<[^>]+>/g, "")
    .replace(/[\u064b-\u0652\u0640]/g, "")
    .replace(/[\s.:؟?!،…]+$/u, "")
    .trim()
    .toLocaleLowerCase();

/** What stands before a name the reader is told to press or choose; in Turkish, what stands after it. */
const STEP: Record<Lang, RegExp> = {
  en: /(?:select|choose|press|tap|click|turn on|turn off|tick|untick|open) [“"]([^”"{]{2,60})[”"]/gi,
  ar: /(?:اختر|اختار|دوس على|دوس|اضغط على|اضغط|انقر|شغّل|فعّل|علّم على|افتح) [«“"]([^»”"{]{2,60})[»”"]/g,
  tr: /[“"]([^”"{]{2,60})[”"](?:['’]?\p{L}{0,3})? (?:seçeneğini |düğmesine )?(?:seçin|basın|dokunun|tıklayın|işaretleyin|açın|kapatın)/gu,
};
/** The shops' platforms, whose name fills a button's own words. */
const PLATFORM = /salla|zid|ideasoft|shopify|woocommerce/;
/** Names on other companies' pages, and in the WordPress plugin's settings, which are English. */
const ELSEWHERE = [
  "All or some functionality in my app is restricted",
  "Sign-in required",
  "Sell only as an add-on in the app",
  "Outline text",
  "E-posta istemcileri",
];

describe("295.17 the names in the steps are the names on the buttons", () => {
  for (const lang of LANGS) {
    it(lang, () => {
      const said = texts(dashboardMessages(lang));
      const app = appStrings.strings.map((entry) => entry[lang]);
      const names = new Set([...said, ...app, ...ELSEWHERE].map(plain));
      // "Connect with {platform}" is "Connect with Salla" on the page.
      const known = (name: string) => {
        const open = name.replace(PLATFORM, "{platform}");
        return names.has(name) || names.has(open) || [...names].some((one) => one.startsWith(`${name} (`));
      };
      const lost: string[] = [];
      for (const text of said)
        for (const m of text.matchAll(STEP[lang])) {
          const name = m[1]!;
          // "Products › Categories": each step of the way by itself. "Sell only as an add-on" of "… (gift extra)" is its beginning.
          if (!name.split("›").every((part) => known(plain(part)))) lost.push(`«${name}» in: ${text.slice(0, 120)}`);
        }
      expect(lost).toEqual([]);
    });
  }
});

describe("295.17 a name reads in its own direction and stands on its row's side", () => {
  it("in the base styles, so a class of its own still decides; Chrome's word before the standard's", () => {
    const css = readFileSync(`${process.cwd()}/src/app/globals.css`, "utf8");
    const rule = css.indexOf(':is(span, b, strong, bdi, a, h1, h2, h3, h4):is([dir="auto"], [dir="ltr"], bdi) {');
    expect(rule).toBeGreaterThan(css.indexOf("@layer base {"));
    expect(rule).toBeLessThan(css.indexOf("\n}\n", css.indexOf("@layer base {")));
    expect(css.slice(rule, css.indexOf("}", rule))).toMatch(/text-align: -webkit-match-parent;\s+text-align: match-parent;/);
  });
});
