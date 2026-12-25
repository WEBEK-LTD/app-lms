import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

/**
 * 295.11 A `:has()` rule that ends in "any element" (`.mk-page > *` in the
 * dark theme, whose variant asks `:root:has([data-site-theme])`) makes the
 * browser work out every element's style again with each element added to the
 * page; and one that asks `main` for the sake of the footer sets it off on
 * every page. With 26 of the market's phones drawn, 135,000 elements were
 * worked out again, for the phones' own 9,900.
 */
const SRC = join(__dirname, "../../src");
const files = readdirSync(SRC, { recursive: true, encoding: "utf8" });

/** Every selector of a stylesheet, with what it is nested in. */
function rulesOf(css: string): { selector: string; inside: string[] }[] {
  const out: { selector: string; inside: string[] }[] = [];
  const open: string[] = [];
  let text = "";
  for (const ch of css.replace(/\/\*[\s\S]*?\*\//g, "")) {
    if (ch === "{") {
      out.push({ selector: text.trim(), inside: [...open] });
      open.push(text.trim());
      text = "";
    } else if (ch === "}") {
      open.pop();
      text = "";
    } else text = ch === ";" ? "" : text + ch;
  }
  return out;
}

/** The last part of each selector in a list: what the rule styles. */
const styled = (selector: string): string[] => {
  let flat = selector;
  while (/\([^()]*\)/.test(flat)) flat = flat.replace(/\([^()]*\)/g, "");
  return flat.split(",").map((one) => one.trim().split(/[\s>+~]+/).at(-1)!);
};

describe("295.11 what is added to a page restyles itself, not the page", () => {
  it("no rule with :has() ends in any element, nor asks every page's main for its footer", () => {
    const found: string[] = [];
    for (const file of files.filter((f) => f.endsWith(".css"))) {
      for (const { selector, inside } of rulesOf(readFileSync(join(SRC, file), "utf8"))) {
        if (selector.startsWith("@")) continue;
        const asks = [selector, ...inside].some((s) => s.includes(":has(") || /^@variant (in-dark|yallapp-dark)\b/.test(s));
        if (asks && styled(selector).some((last) => /^(\*|:(?!root))/.test(last))) found.push(`${file}: ${selector}`);
        if (/\b(main|body|html)\b[^,]*:has\(.*\)\s*[\s>+~]\s*[a-z]+$/.test(selector)) found.push(`${file}: ${selector}`);
      }
    }
    expect(found).toEqual([]);
  });

  it("nor does a class: `group-has-*` and `peer-has-*` are written so", () => {
    const found = files.filter((f) => /\.tsx?$/.test(f) && /\b(group|peer)-has-/.test(readFileSync(join(SRC, f), "utf8")));
    expect(found).toEqual([]);
  });

  it("finds one when there is one", () => {
    expect(styled('.mk-page > *, & > .a:is(.b > *), :lang(ar) .c')).toEqual(["*", ".a:is", ".c"]);
    expect(rulesOf('/* {} */ .a { @variant in-dark { color: red; & > * { top: 0; } } } main:has(> .b) + footer { top: 0; }')).toEqual([
      { selector: ".a", inside: [] },
      { selector: "@variant in-dark", inside: [".a"] },
      { selector: "& > *", inside: [".a", "@variant in-dark"] },
      { selector: "main:has(> .b) + footer", inside: [] },
    ]);
  });
});
