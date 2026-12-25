import { createElement, type ComponentProps } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeAll, describe, expect, it } from "vitest";
import { ICON_NAMES } from "@/components/icon-names";
import { AppPage } from "@/components/studio-market/app-page";
import { MarketPhones } from "@/components/studio-market/phone";
import { plainScreenWords } from "@/components/studio/plain-screen";
import { ScreenSampleDrawing } from "@/components/studio/screen-sample";
import { KINDS } from "@/lib/app/kinds";
import { registerClient } from "@/lib/auth/accounts";
import { MemoryStore } from "@/lib/data/memory";
import { appString, builtInString } from "@/lib/i18n/app-strings";
import { parseIcu, type IcuNode } from "@/lib/i18n/icu";
import { pageScreenOptionsFor } from "@/lib/pages/sources";
import type { StudioPage } from "@/lib/pages/types";
import { coverView, pageViews, type CoverView, type PageView } from "@/lib/studio-market/catalog";
import { ensureHouseTemplates, houseContent, houseVersions } from "@/lib/studio-market/house";
import { withOwnContent } from "@/lib/studio-market/phone-contents";
import { phonesFor, type PhonesData } from "@/lib/studio-market/phones";
import { publicTemplate } from "@/lib/studio-market/public";
import { OWN_SAMPLES, SAMPLED_SCREENS, SAMPLES, screenSamples } from "@/lib/studio-market/screen-samples";
import { appWord, sayIn, type Say } from "@/lib/studio-market/screen-samples/words";
import { TEMPLATE_LANGS } from "@/lib/studio-market/templates";
import { plainScreen } from "@/lib/studio/plain-screens";
import type { SampleBlock, ScreenSample } from "@/lib/studio/screen-sample";

/**
 * 295.13 The screens of an app that hold only the person's own (their
 * homework, a quiz, a boarding pass, a wallet) in the market's phones: a
 * sample of each, in the app's own words and the template's colours, where
 * 159 pages of Yallapp's templates said only that the app fills them.
 */

const NOW = new Date("2026-12-24T10:00:00Z");
type Lang = (typeof TEMPLATE_LANGS)[number];

const draw = (phones: PhonesData, view: CoverView, lang: string, dark = false) => renderToStaticMarkup(createElement(MarketPhones, { phones, own: null } as ComponentProps<typeof MarketPhones>, createElement(AppPage, { view, dark, lang })));
/** The screen a page is around, when it holds only the person's own and the canvas has no drawing of it. */
const ownScreen = (view: CoverView) => (view.screen?.plain?.look === "own" ? view.screen.plain.id! : null);
const placeholder = (html: string) => TEMPLATE_LANGS.some((lang) => html.includes(plainScreenWords(lang).own.replaceAll("'", "&#x27;")));

let store: MemoryStore;
const pagesOf = new Map<string, Record<Lang, PageView[]>>();
const phonesOf = new Map<string, PhonesData>();

beforeAll(async () => {
  store = new MemoryStore();
  const files = new Map<string, { data: Buffer; contentType: string }>();
  const blobs = { put: async (key: string, data: Buffer, contentType: string) => void files.set(key, { data, contentType }), get: async (key: string) => files.get(key) ?? null, delete: async (key: string) => void files.delete(key) };
  const { client } = await registerClient(store, { name: "Yallapp demos", email: "demos@screen-samples.test", whatsapp: "+905446731942", siteUrl: "", password: null }, NOW);
  await store.setPlatformSetting("demo", { clientId: client.id }, "team@yallapp.test", NOW);
  await ensureHouseTemplates({ store, blobs, now: NOW });
  for (const v of houseVersions()) {
    const { template, version } = (await publicTemplate(store, v.slug))!;
    pagesOf.set(v.id, Object.fromEntries(TEMPLATE_LANGS.map((lang) => [lang, pageViews(template, version, v.file, lang)])) as Record<Lang, PageView[]>);
    phonesOf.set(v.id, await phonesFor([{ views: pagesOf.get(v.id)!.en.map((p) => p.view), langs: version.languages }], NOW));
  }
}, 120_000);

describe("295.13 the pages around a person's own screens in Yallapp's templates", () => {
  it("each shows its screen's sample, in the three languages, by day and by night: none says only that the app fills it", () => {
    let pages = 0;
    const seen = new Set<string>();
    for (const v of houseVersions())
      for (const lang of TEMPLATE_LANGS)
        for (const { slug, view } of pagesOf.get(v.id)![lang]) {
          const own = ownScreen(view);
          for (const dark of own ? [false, true] : [false]) {
            const html = draw(phonesOf.get(v.id)!, view, lang, dark);
            expect(placeholder(html), `${v.slug}/${slug} ${lang}`).toBe(false);
            if (!own) continue;
            expect(html, `${v.slug}/${slug} ${lang}`).toContain(`data-studio-screen-sample="${own}"`);
            seen.add(own);
            if (lang === "en" && !dark) pages += 1;
          }
        }
    expect(pages).toBeGreaterThan(150);
    expect(seen.size).toBeGreaterThanOrEqual(51);
  }, 120_000);

  it("sends a page of phones the samples of its own screens and no other", async () => {
    for (const v of houseVersions()) {
      const mine = new Set(pagesOf.get(v.id)!.en.flatMap(({ view }) => ownScreen(view) ?? []));
      for (const lang of TEMPLATE_LANGS) expect(Object.keys(phonesOf.get(v.id)!.contents[houseContent(v)]![lang]!.screens ?? {}).sort(), `${v.slug} ${lang}`).toEqual([...mine].sort());
    }
    // A shop has none; and a phone in one language gets it in that one.
    expect(phonesOf.get("clothes_signature_a")!.contents.clothes!.en).not.toHaveProperty("screens");
    const { view } = pagesOf.get("school_signature_a")!.ar.find((p) => ownScreen(p.view) === "school_homework")!;
    const phones = await phonesFor([{ views: [view] }], NOW);
    expect(Object.keys(phones.contents.school!)).toEqual(["ar"]);
    expect(Object.keys(phones.contents.school!.ar!.screens!)).toEqual(["school_homework"]);
  });

  it("a boarding pass is under its flight's; a page without a header has the screen's name at its top, one with a header doesn't", () => {
    const page = (id: string, screen: string, lang: Lang) => draw(phonesOf.get(id)!, pagesOf.get(id)![lang].find((p) => ownScreen(p.view) === screen)!.view, lang);
    const fares = page("travel_signature_a", "flight_fares", "en");
    expect(fares).toContain("Choose your fare");
    expect(fares).toContain("$158");
    // What the fares are of: the content's own flight, before them.
    expect(fares.indexOf("06:30")).toBeGreaterThan(-1);
    expect(fares.indexOf("06:30")).toBeLessThan(fares.indexOf("$158"));
    expect(page("travel_signature_a", "boarding_pass", "ar")).toContain("arrow_back");
    const homework = page("school_signature_a", "school_homework", "ar");
    expect(homework).toContain("ورقة عمل: الخلية النباتية");
    expect(homework.slice(homework.indexOf("data-studio-screen-sample"))).not.toContain(">arrow_back<");
  });

  it("the messages of a hotel app are hotels', a showroom's its people's, any other app's its team's", () => {
    const messages = (content: string) => JSON.stringify(screenSamples(["messages"], content, "en", NOW)!.messages);
    expect(messages("travel")).toContain("Safra Bay Resort");
    expect(messages("car_showroom")).toContain("Khalid Al Harbi");
    expect(messages("clothes")).toContain("Support");
  });

  it("stay with the template when it is shown with the buyer's own entries", () => {
    const screens = { school_homework: [{ kind: "text", text: "x" }] as ScreenSample };
    expect(withOwnContent({ items: {}, categories: {}, screens }, { items: { school_news: [{ id: "1", title: "Mine" }] }, categories: {} }).screens).toBe(screens);
  });
});

describe("295.13 a designer's template", () => {
  it("around any screen of any kind of app: a sample wherever the screen is the person's own", async () => {
    const without = new Set<string>();
    for (const kind of KINDS)
      for (const { value: screen } of pageScreenOptionsFor({ appType: kind.engine, vertical: kind.vertical }))
        for (const lang of TEMPLATE_LANGS) {
          const page = { body: { id: "b", type: "column", children: [] }, screen } as unknown as StudioPage;
          const view = coverView({ id: "0b7c7d2e-3d0f-4a53-9a8f-0f4a2c0c1f11", slug: "a", texts: { en: { title: "Studio nine", short: "", description: "" } }, kinds: [kind.id] }, { cover: { page, lang: "en", font: "Cairo", brand: "#E4572E", accent: null, tabs: [] }, languages: [...TEMPLATE_LANGS] }, lang)!;
          if (!ownScreen(view)) continue;
          const html = draw(await phonesFor([{ views: [view] }], NOW), view, lang);
          if (placeholder(html)) without.add(screen);
        }
    expect([...without]).toEqual([]);
  }, 60_000);
});

/** What a sample is made of, without its words. */
function shape(block: SampleBlock): unknown {
  const strip = (value: unknown): unknown => {
    if (Array.isArray(value)) return value.map(strip);
    if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, k === "kind" || k === "icon" || k === "tone" || k === "look" ? v : strip(v)]));
    return typeof value;
  };
  // A month begins on another weekday, and has other prices with it.
  return block.kind === "month" ? { kind: "month", marks: block.marks?.length, prices: block.prices?.length } : strip(block);
}

describe("295.13 the samples", () => {
  const every: [string, (typeof SAMPLES)[string]][] = [...Object.entries(SAMPLES), ...Object.entries(OWN_SAMPLES).flatMap(([app, of]) => Object.entries(of!).map(([k, v]) => [`${app}/${k}`, v] as [string, typeof v]))];

  it("are the same screen in the three languages, each in its own words", () => {
    for (const [screen, sample] of every) {
      const [en, ar, tr] = TEMPLATE_LANGS.map((lang) => sample(sayIn(lang, NOW)));
      expect(ar!.map(shape), screen).toEqual(en!.map(shape));
      expect(tr!.map(shape), screen).toEqual(en!.map(shape));
      expect(JSON.stringify(ar), screen).toMatch(/\p{Script=Arabic}/u);
      expect(JSON.stringify(ar), screen).not.toBe(JSON.stringify(en));
      expect(JSON.stringify(tr), screen).not.toBe(JSON.stringify(en));
    }
    for (const screen of SAMPLED_SCREENS) expect(plainScreen(screen), screen).toMatchObject({ look: "own", id: screen });
  });

  it("use words the app has, with all they are about filled in", () => {
    const names = (nodes: readonly IcuNode[]): string[] => nodes.flatMap((n) => (typeof n === "string" ? [] : [n.name, ...(n.kind === "arg" ? [] : Object.values(n.options).flatMap(names))]));
    let words = 0;
    for (const lang of TEMPLATE_LANGS) {
      const say = sayIn(lang, NOW);
      const checked: Say = {
        ...say,
        w: (key, about = {}) => {
          const entry = appString(key);
          expect(entry, key).toBeTruthy();
          const message = builtInString(entry!, lang);
          expect(message, `${key} ${lang}`).toBeTruthy();
          for (const name of names(parseIcu(message!))) expect(about, `${key} ${name}`).toHaveProperty(name);
          words += 1;
          const text = say.w(key, about);
          expect(text, key).not.toMatch(/[{}]|undefined/);
          return text;
        },
        t: (en, ar, tr) => {
          for (const text of [en, ar, tr]) expect(text.trim(), en).toBe(text);
          expect(ar, en).toMatch(/\p{Script=Arabic}|^[A-Z0-9 .-]+$/u);
          // Arabic is written with the site's digits, and never in the dialect of the dashboard.
          expect(ar, en).not.toMatch(/[٠-٩]|عشان|دلوقتي|بتاع|مش /);
          return say.t(en, ar, tr);
        },
      };
      for (const [, sample] of every) sample(checked);
    }
    expect(words).toBeGreaterThan(600);
  });

  it("draw icons the site's font has", () => {
    const icons = new Set<string>();
    const collect = (value: unknown): void => {
      if (Array.isArray(value)) value.forEach(collect);
      else if (value && typeof value === "object")
        for (const [k, v] of Object.entries(value)) {
          if (k === "icon" && typeof v === "string") icons.add(v);
          else if (k === "facts" && Array.isArray(v)) for (const f of v) if (Array.isArray(f) && f.length === 2 && /^[a-z0-9_]+$/.test(String(f[0]))) icons.add(String(f[0]));
          collect(v);
        }
    };
    for (const [, sample] of every) collect(sample(sayIn("en", NOW)));
    expect(icons.size).toBeGreaterThan(30);
    expect([...icons].filter((icon) => !(ICON_NAMES as readonly string[]).includes(icon))).toEqual([]);
  });

  it("the app's words are put together as the app does: one, two, few and many", () => {
    expect(appWord("leaveDays", { count: 1 }, "ar")).toBe("يوم واحد");
    expect(appWord("leaveDays", { count: 2 }, "ar")).toBe("يومان");
    expect(appWord("leaveDays", { count: 3 }, "ar")).toBe("3 أيام");
    expect(appWord("leaveDays", { count: 14 }, "ar")).toBe("14 يومًا");
    expect(appWord("leaveDays", { count: 3 }, "en")).toBe("3 days");
    expect(appWord("noSuchWord", {}, "en")).toBe("");
  });

  it("follow the day: a school's days are Sunday to Thursday, and the month is this one", () => {
    // 24 December 2026 is a Thursday: the next school day is Sunday the 27th, the one before, Wednesday.
    const say = sayIn("en", NOW);
    expect(say.schoolDate(0)).toContain("24\u00a0Dec");
    expect(say.schoolDate(1)).toContain("27\u00a0Dec");
    expect(say.schoolDate(-1)).toContain("23\u00a0Dec");
    // On a Friday, "today" is the next day the school is open.
    expect(sayIn("en", new Date("2026-12-25T10:00:00Z")).schoolDate(0)).toContain("27\u00a0Dec");
    // A day stays on one line.
    expect(say.date(0)).toBe("Thu\u00a024\u00a0Dec");
    expect(say.schoolWeek()).toEqual(["Sun", "Mon", "Tue", "Wed", "Thu"]);
    expect(sayIn("ar", NOW).schoolDay(1)).toEqual(["27", "الأحد"]);
    const month = say.month();
    expect(month).toMatchObject({ name: "December 2026", days: 31, on: 24, first: 2 });
    // Turkish weeks begin on Monday.
    expect(sayIn("tr", NOW).month()).toMatchObject({ name: "Aralık 2026", first: 1 });
    // February of a leap year, asked on its last day.
    expect(sayIn("en", new Date("2028-02-29T23:00:00Z")).month()).toMatchObject({ days: 29, on: 29 });
    // The cheapest day of the price calendar is the one marked.
    for (const lang of TEMPLATE_LANGS) {
      const block = SAMPLES.price_calendar!(sayIn(lang, NOW)).find((b) => b.kind === "month") as Extract<SampleBlock, { kind: "month" }>;
      const prices = block.prices!.map((p) => Number(p.slice(1)));
      expect(prices).toHaveLength(31);
      expect(prices[block.best! - 1]).toBe(Math.min(...prices));
    }
  });
});

describe("295.13 how a sample is drawn", () => {
  const drawing = (sample: ScreenSample, lang: string, more: { night?: boolean } = {}) => renderToStaticMarkup(createElement(ScreenSampleDrawing, { id: "x", sample, title: null, about: null, night: more.night ?? false, background: more.night ? "#14121F" : "#FFFFFF", brand: "#2F6F5E", lang, top: 0 }));

  it("an Arabic line keeps a code, a number and a sum where they belong", () => {
    const html = drawing(
      [
        { kind: "rows", rows: [{ title: "تراكيب البيانات", sub: "CS 201 · 4 ساعات", end: "−E£40" }] },
        { kind: "card", title: "Classic", facts: [["edit", "التغيير مقابل $40"], ["percent", "خصم 20% حتى الأحد"]] },
        { kind: "text", text: "تُمنح المقاعد عند تسجيل الوصول." },
      ],
      "ar",
    );
    expect(html).toContain('<bdi dir="ltr">CS 201</bdi> · <bdi dir="rtl">4 ساعات</bdi>');
    expect(html).toContain('<bdi dir="ltr">−E£40</bdi>');
    expect(html).toContain('التغيير مقابل <bdi dir="ltr">$40</bdi>');
    expect(html).toContain('خصم <bdi dir="ltr">20%</bdi> حتى الأحد');
    // Words alone need nothing, and neither does a language read from the left.
    expect(html).toContain("<span>تُمنح المقاعد عند تسجيل الوصول.</span>");
    expect(drawing([{ kind: "text", text: "Changes for $40 · CS 201" }], "en")).toContain("<span>Changes for $40 · CS 201</span>");
  });

  it("no Arabic sample leaves a sum's sign to go to its other side", () => {
    let sums = 0;
    for (const [screen, sample] of [...Object.entries(SAMPLES), ...Object.values(OWN_SAMPLES).flatMap((of) => Object.entries(of!))]) {
      // A price under a day of the month stands alone.
      const html = drawing(sample(sayIn("ar", NOW)).filter((b) => b.kind !== "month"), "ar");
      sums += html.match(/[$€£₺]\s?\d/g)?.length ?? 0;
      expect(html.replace(/<bdi dir="ltr">[^<]*<\/bdi>/g, ""), screen).not.toMatch(/[$€£₺]\s?\d|[−+]\d|\d\s?%(?![^<]*")/);
    }
    expect(sums).toBeGreaterThan(20);
  });

  it("the live class's frame is seen on the page behind it by night too", () => {
    const stage: ScreenSample = [{ kind: "stage" }];
    expect(drawing(stage, "en")).toContain("background:#14121F");
    expect(drawing(stage, "en", { night: true })).not.toContain("background:#14121F");
  });

  it("the settings say the theme the phone is in", () => {
    const settings = SAMPLES.settings!(sayIn("en", NOW));
    expect(drawing(settings, "en")).toContain("Light");
    expect(drawing(settings, "en", { night: true })).toContain("Dark");
    expect(drawing(settings, "en", { night: true })).not.toContain("Light");
  });
});
