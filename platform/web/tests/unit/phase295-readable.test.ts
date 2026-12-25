import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeAll, describe, expect, it } from "vitest";
import { ICON_NAMES } from "@/components/icon-names";
import { AppPage } from "@/components/studio-market/app-page";
import { MarketPhones } from "@/components/studio-market/phone";
import { contrast, inkOn, readableOn, visibleOn } from "@/components/studio/inks";
import { ARABIC_SCRIPT, leadingFor } from "@/components/studio/leading";
import { BadgeText } from "@/components/studio/premium/badge-text";
import { registerClient } from "@/lib/auth/accounts";
import { makeDaysLine } from "@/lib/catalog/product-details";
import { MemoryStore } from "@/lib/data/memory";
import { choiceWordsIn } from "@/lib/demo/choice-words";
import { pageViews } from "@/lib/studio-market/catalog";
import { ensureHouseTemplates, houseVersions } from "@/lib/studio-market/house";
import { phonesFor } from "@/lib/studio-market/phones";
import { publicTemplate } from "@/lib/studio-market/public";
import { allNodes } from "@/lib/studio/tree";

/**
 * 295.10 Every page of our templates, drawn as the market's phones draw
 * it, by day in English and by night in Arabic: its words read on the
 * colour they are written on, its icons are in the site's font, and its
 * buttons point onwards. The rule for the words over a fill is the app's
 * (`inkOn` in mobile/lib/core/theme/palette.dart, the same table there in
 * mobile/test/unit/phase295_inks_test.dart).
 */

const NOW = new Date("2026-12-25T10:00:00Z");
const pages: { at: string; dark: boolean; html: string }[] = [];

beforeAll(async () => {
  const store = new MemoryStore();
  const files = new Map<string, { data: Buffer; contentType: string }>();
  const blobs = {
    put: async (key: string, data: Buffer, contentType: string) => void files.set(key, { data, contentType }),
    get: async (key: string) => files.get(key) ?? null,
    delete: async (key: string) => void files.delete(key),
  };
  const { client } = await registerClient(store, { name: "d", email: "d@market-phones.test", whatsapp: "+905446731942", siteUrl: "", password: null }, NOW);
  await store.setPlatformSetting("demo", { clientId: client.id }, "t@yallapp.test", NOW);
  await ensureHouseTemplates({ store, blobs: blobs as never, now: NOW });
  for (const [lang, dark] of [["en", false], ["ar", true]] as const)
    for (const v of houseVersions()) {
      const { template, version } = (await publicTemplate(store, v.slug))!;
      const views = pageViews(template, version, v.file, lang);
      const phones = await phonesFor([{ views: views.map((x) => x.view), langs: version.languages }], NOW);
      for (const { slug, view } of views)
        pages.push({ at: `${v.slug} ${slug} ${lang}`, dark, html: renderToStaticMarkup(createElement(MarketPhones, { phones, children: createElement(AppPage, { view, dark, lang }) } as never)) });
    }
}, 120_000);

describe("295.10 the words over a fill", () => {
  it("are white where white reads, near black elsewhere", () => {
    for (const [fill, ink] of [
      ["#1D2B4F", "#FFFFFF"],
      ["#FF5A1F", "#FFFFFF"],
      ["#C77A12", "#FFFFFF"],
      ["#A4503F", "#FFFFFF"],
      ["#C6F24E", "#111111"],
      ["#E3B341", "#111111"],
      ["#8FDDB9", "#111111"],
      ["#FFFFFF", "#111111"],
    ] as const)
      expect(inkOn(fill), fill).toBe(ink);
  });

  it("a colour written as words goes darker on a light card and lighter on a dark one, only as far as it must", () => {
    expect(readableOn("#1D2B4F", "#FFFFFF").toUpperCase()).toBe("#1D2B4F");
    for (const [color, card] of [["#C6F24E", "#FFFFFF"], ["#E3B341", "#F4EFE6"], ["#173B2F", "#17162E"]] as const) expect(contrast(readableOn(color, card), card), color).toBeGreaterThanOrEqual(4.5);
    expect(contrast(visibleOn("#173B2F", "#17162E"), "#17162E")).toBeGreaterThanOrEqual(3);
  });
});

describe("295.16 the room of a line", () => {
  it("is as designed for Latin letters, and never under 1.5 of the size for Arabic", () => {
    expect(leadingFor(0.92, "Bali")).toBe(0.92);
    expect(leadingFor(0.92, "بالي")).toBe(1.5);
    expect(leadingFor(1.6, "بالي")).toBe(1.6);
    // A card of a fixed height.
    expect(leadingFor(1.05, "خصم حتى 40%", 1.35)).toBe(1.35);
    // Without a height of its own, the font's.
    expect(leadingFor(null, "بالي")).toBeUndefined();
  });

  it("keeps the tails of Arabic letters inside the gradient that paints them", () => {
    const words = (text: string) => renderToStaticMarkup(createElement(BadgeText, { node: { id: "a", type: "badge_text", text, badge: { style: "text" } }, lang: "ar", defaultLang: "ar", dark: false, brand: "#1D2B4F", accent: "#C99B4A" } as never));
    expect(words("مجموعة العيد")).toMatch(/padding-block:0\.05em 0\.28em/);
    expect(words("New in")).not.toContain("padding-block");
  });
});

describe("295.10 every page of our templates", () => {
  it("writes no word in the colour of what it is on", () => {
    expect(pages.length).toBeGreaterThan(2000);
    const unread: string[] = [];
    // An element with a plain fill and its own words' colour: a button, a chip, a badge.
    for (const { at, html } of pages)
      for (const [, style, text] of html.matchAll(/ style="([^"]*)"[^>]*>([^<]+)</g)) {
        const fill = /(?:^|;)background:(#[0-9a-f]{6})(?:;|$)/i.exec(style!)?.[1];
        const ink = /(?:^|;)color:(#[0-9a-f]{6})(?:;|$)/i.exec(style!)?.[1];
        if (fill && ink && contrast(fill, ink) < 2.6) unread.push(`${at}: ${ink} on ${fill} "${text}"`);
      }
    expect(unread).toEqual([]);
  });

  it("295.16 gives a line of Arabic letters its room", () => {
    // Under 1.25 of the size, the tails of ي ج ح ع م stand on what follows. A map's names and small words alone in a chip may sit tighter.
    const tight = new Map<string, string>();
    for (const { at, html } of pages) {
      if (!at.endsWith(" ar")) continue;
      const lines: [line: string, size: string][] = [["", "16"]];
      for (const [, end, tag, attrs, closed, text] of html.matchAll(/<(\/?)([a-z0-9]+)((?:\s[^\s=>]+(?:="[^"]*")?)*)\s*(\/?)>([^<]*)/gi)) {
        if (end) lines.pop();
        else if (!closed) lines.push([attrs!.includes("data-studio-map-label") ? "" : (/[";]line-height:([^;"]+)/.exec(attrs!)?.[1] ?? lines.at(-1)![0]), /[";]font-size:([\d.]+)px/.exec(attrs!)?.[1] ?? lines.at(-1)![1]]);
        const [line, size] = lines.at(-1)!;
        if (ARABIC_SCRIPT.test(text!) && line && Number(line) < 1.25 && Number(size) > 15) tight.set(text!.trim(), `${at} ${size}/${line} <${tag}>`);
      }
      expect(lines, at).toHaveLength(1);
    }
    expect([...tight]).toEqual([]);
  });

  it("295.16 places no icon and no figure by a side that its own direction turns round", () => {
    // An icon's name and a sum are left to right on an Arabic page too: a side of the page set on the
    // element itself is then the other one (the club card's motorbike stood on its button).
    const wrong: string[] = [];
    let seen = 0;
    for (const p of pages)
      for (const [tag] of p.html.matchAll(/<(?:span|bdi|b|i)\b[^>]*(?:material-symbols-rounded|dir="ltr")[^>]*>/g)) {
        seen++;
        if (/position:absolute/.test(tag) && /inset-inline-(?:start|end):/.test(tag)) wrong.push(`${p.at}: ${tag.slice(0, 160)}`);
      }
    expect(seen).toBeGreaterThan(5_000);
    expect(wrong).toEqual([]);
  });

  it("draws only icons the site's font has", () => {
    const known = new Set<string>(ICON_NAMES);
    const missing = new Set<string>();
    for (const { at, html } of pages) for (const [, name] of html.matchAll(/material-symbols-rounded[^>]*>([a-z0-9_]+)</g)) if (!known.has(name!)) missing.add(`${name} (${at})`);
    expect([...missing]).toEqual([]);
  });

  it("points a button's arrow onwards, turned by itself in Arabic", () => {
    const back = houseVersions().flatMap((v) => v.file.pages.flatMap((p) => (p.studio ? allNodes(p.studio).filter((n) => n.type === "button" && n.icon === "arrow_back").map((n) => `${v.slug} ${p.slug} ${n.name}`) : [])));
    expect(back).toEqual([]);
  });

  it("leaves the round button of a notched tab bar whole: only the bar's own layer is cut", () => {
    const notched = pages.filter((p) => p.html.includes("data-studio-tab-notch"));
    expect(notched.length).toBeGreaterThan(0);
    for (const { at, html } of notched) {
      const bar = html.slice(html.indexOf("data-studio-tabs"), html.indexOf("data-studio-tab-notch"));
      expect(bar.includes("mask-image"), at).toBe(false);
    }
  });
});

describe("295.10 words that follow the thing they name", () => {
  it("counts the days to make as Arabic does", () => {
    const line = (min: number, max: number) => makeDaysLine({ min, max }, "ar");
    expect(line(2, 2)).toBe("يُصنع في يومين");
    expect(line(1, 2)).toBe("يُصنع في يوم أو يومين");
    expect(line(3, 5)).toBe("يُصنع في 3–5 أيام");
    expect(line(10, 15)).toBe("يُصنع في 10–15 يومًا");
  });

  it("calls a dress's size a beden and a television's a boyut in Turkish", () => {
    expect(choiceWordsIn(["Size", "S", "M", "L"], "tr")!.Size).toBe("Beden");
    expect(choiceWordsIn(["Size", "2–3Y", "4–5Y"], "tr")!.Size).toBe("Beden");
    expect(choiceWordsIn(["Size", "55 in", "65 in"], "tr")!.Size).toBe("Boyut");
  });
});
