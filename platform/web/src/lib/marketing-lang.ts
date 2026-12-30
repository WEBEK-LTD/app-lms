import "server-only";
import { LOCALIZED } from "@/content/localized";
import type { MarketingTranslation } from "@/content/translation-types";
import type { Lang } from "@/i18n/config";
import { formatList, formatMessage, formatNumber } from "@/i18n/format";
import { KINDS, PUBLIC_KINDS, publicKindName } from "./app/kinds";
import { DEMO_GUIDES, type DemoGuide } from "./demo/content";
import type { DemoId } from "./demo/constants";
import { fillIn } from "./i18n/sums";
import {
  COMPARISON,
  FAQ,
  FEATURE_GROUPS,
  INTEGRATION_GROUPS,
  listText,
  numberWord,
  REQUIREMENTS,
  SCREEN_ALT,
  SOLUTIONS,
  ALL_SOLUTIONS,
  STEPS,
  STUDIO_ONLY_NAMES,
  type AppScreen,
  type DashboardScreen,
  type FaqGroup,
  type FeatureGroup,
  type Integration,
  type IntegrationGroup,
  type Solution,
  type Step,
} from "./marketing";
import { linesNow } from "./plan-highlights";
import { DEFAULT_REGULAR_PLANS, PLAN_INFO, planFamily, type DefaultRegularPlan, type PlanInfo } from "./plans";

/**
 * 55 The marketing pages' lists (lib/marketing.ts) in a language: the
 * English items with their texts from src/content/{ar,tr}/marketing.ts.
 * Icons, screens, addresses and brand names stay the English source's.
 */

function translation(lang: Lang): MarketingTranslation | null {
  return lang === "en" ? null : LOCALIZED[lang].marketing;
}

export interface LocalizedSolution extends Solution {
  /** "Academy apps". */
  appsTitle: string;
  /** "academy apps", "academy app", "academy demo", "academy demo app": inside sentences. */
  apps: string;
  app: string;
  demo: string;
  demoApp: string;
}

export function solutionsFor(lang: Lang): LocalizedSolution[] {
  return localizeSolutions(SOLUTIONS, lang);
}

/** SEO: every page under /solutions in a language, Studio's kinds included. */
export function allSolutionsFor(lang: Lang): LocalizedSolution[] {
  return localizeSolutions(ALL_SOLUTIONS, lang);
}

function localizeSolutions(list: Solution[], lang: Lang): LocalizedSolution[] {
  const t = translation(lang);
  return list.map((s) => {
    const lower = s.name.toLowerCase();
    const english = { ...s, appsTitle: `${s.name} apps`, apps: `${lower} apps`, app: `${lower} app`, demo: `${lower} demo`, demoApp: `${lower} demo app` };
    const x = t?.solutions[s.key];
    if (!x) return english;
    return {
      ...english,
      name: x.name,
      appsTitle: x.appsTitle,
      apps: x.apps,
      app: x.app,
      demo: x.demo,
      demoApp: x.demoApp,
      summary: x.summary,
      audience: x.audience,
      sources: x.sources,
      highlights: s.highlights.map((h, i) => ({ ...h, ...x.highlights[i] })),
      inTheApp: x.inTheApp,
      forYou: x.forYou,
      docs: s.docs.map((d, i) => ({ ...d, label: x.docs[i] ?? d.label })),
      ...(s.faq ? { faq: x.faq ?? s.faq } : {}),
    };
  });
}

export function solutionFor(lang: Lang, id: string): LocalizedSolution | undefined {
  return allSolutionsFor(lang).find((s) => s.id === id);
}

/** 293 The kinds public pages call by another name, by their own. */
const PUBLIC_KIND_NAMES = new Map(KINDS.map((kind) => [kind.name, publicKindName(kind)]));

/** A kind's name ("Academy", "News & blog") on public pages, in a language. */
export function kindNameFor(lang: Lang, english: string): string {
  const name = PUBLIC_KIND_NAMES.get(english) ?? english;
  return translation(lang)?.kindNames[name] ?? name;
}

/** 299.7 Names in a sentence, some with an "and" of their own: "a, b and c", "أ، وب، وج", "a, b ile c". */
function namesText(lang: Lang, names: string[]): string {
  if (lang === "ar") return names.join("، و");
  return lang === "en" || names.length < 2 ? listText(names) : `${names.slice(0, -1).join(", ")} ile ${names.at(-1)}`;
}

/** 299.7 The kinds only Studio makes, named in a sentence (the FAQ, the Solutions page). */
export function studioOnlyText(lang: Lang): string {
  return namesText(lang, STUDIO_ONLY_NAMES.map((name) => kindNameFor(lang, name)));
}

export interface LocalizedIntegration extends Integration {
  /** The name to show; `name` stays the brand's (or English) name for its mark. */
  label: string;
}

export function integrationGroupsFor(lang: Lang): (Omit<IntegrationGroup, "items"> & { items: LocalizedIntegration[] })[] {
  const t = translation(lang);
  return INTEGRATION_GROUPS.map((g) => {
    const x = t?.integrations[g.id];
    return {
      ...g,
      title: x?.title ?? g.title,
      text: x?.text ?? g.text,
      items: g.items.map((item) => {
        const y = x?.items[item.name];
        return { ...item, label: y?.name ?? item.name, text: y?.text ?? item.text, types: item.types.map((type) => kindNameFor(lang, type)) };
      }),
    };
  });
}

/** 299.7 `counts` fill the {blocks}, {languages}, {fonts} and {arabicFonts} of the texts (src/site/features-sections.tsx); the features the home page shows count nothing. */
export function featureGroupsFor(lang: Lang, counts: Record<string, number> = {}): FeatureGroup[] {
  const t = translation(lang);
  const say = (text: string) =>
    fillIn(text, (name, all) => {
      const n = counts[name];
      return n === undefined ? all : formatNumber(lang, n);
    });
  return FEATURE_GROUPS.map((g) => {
    const x = t?.features[g.id];
    return {
      ...g,
      title: say(x?.title ?? g.title),
      text: say(x?.text ?? g.text),
      features: g.features.map((f, i) => {
        const own = { ...f, ...x?.features[i] };
        return { ...own, title: say(own.title), text: say(own.text), details: own.details.map(say) };
      }),
    };
  });
}

export function comparisonFor(lang: Lang): typeof COMPARISON {
  const t = translation(lang);
  return COMPARISON.map((row, i) => ({ ...row, ...t?.comparison[i] }));
}

export function stepsFor(lang: Lang): Step[] {
  const t = translation(lang);
  if (!t) return STEPS;
  // 299.7 Step 2 names every kind of the registry, as in English.
  const kinds = formatList(lang, PUBLIC_KINDS.map((kind) => kindNameFor(lang, kind.name)), "disjunction");
  return STEPS.map((step, i) => {
    const own = { ...step, ...t.steps[i] };
    return { ...own, details: own.details.map((line) => fillIn(line, (name, all) => (name === "kinds" ? kinds : all))) };
  });
}

export function requirementsFor(lang: Lang): string[] {
  return translation(lang)?.requirements ?? REQUIREMENTS;
}

export function faqFor(lang: Lang): FaqGroup[] {
  const t = translation(lang);
  if (!t) return FAQ;
  // 299.7 The kinds counted and named from the registry, as in English.
  const own = solutionsFor(lang);
  const studio = allSolutionsFor(lang).filter((s) => !own.some((x) => x.id === s.id));
  const count = (n: number) => (lang === "ar" ? formatMessage(lang, "{n, plural, few{{n} أنواع} other{{n} نوعًا}}", { n }) : numberWordFor(lang, n));
  const values: Record<string, string> = {
    kindCount: count(own.length),
    kinds: namesText(lang, own.map((s) => s.name)),
    studioKindCount: count(studio.length),
    studioKinds: namesText(lang, studio.map((s) => s.name)),
    studioOnly: studioOnlyText(lang),
  };
  return t.faq.map((g) => ({ ...g, items: g.items.map((item) => ({ ...item, a: fillIn(item.a, (name, all) => values[name] ?? all) })) }));
}

/** 299.18 One of the FAQ's built-in answers (Markdown) in a language, by its English question; null when the question isn't there any more. */
export function faqAnswer(lang: Lang, question: string): string | null {
  for (const [at, group] of FAQ.entries()) {
    const n = group.items.findIndex((item) => item.q === question);
    if (n >= 0) return faqFor(lang)[at]?.items[n]?.a ?? null;
  }
  return null;
}

export function screenAltFor(lang: Lang): Record<AppScreen | DashboardScreen, string> {
  return translation(lang)?.screenAlt ?? SCREEN_ALT;
}

export function demoGuideFor(lang: Lang, id: DemoId): DemoGuide {
  const x = translation(lang)?.demos[id];
  return x ? { ...DEMO_GUIDES[id], ...x } : DEMO_GUIDES[id];
}

/** A count in a sentence: "ten" in English, "on" in Turkish, digits in Arabic. */
export function numberWordFor(lang: Lang, n: number): string {
  if (lang === "en") return numberWord(n);
  if (lang === "tr") return ["sıfır", "bir", "iki", "üç", "dört", "beş", "altı", "yedi", "sekiz", "dokuz", "on", "on bir", "on iki", "on üç", "on dört", "on beş"][n] ?? String(n);
  return String(n);
}

/**
 * 268 A line the team wrote in English in Admin › Plans, in the language when
 * it's one of the default plans' lines (the four regular plans' built-in
 * translations, line by line) or one of the few lines written often; else
 * the English, until the team writes the language's own. 293.8 The lines
 * about what a plan has are said from the plan instead (`linesFor`).
 */
const EXTRA_LINES: Record<Exclude<Lang, "en">, Record<string, string>> = {
  ar: { "Ready-made page templates": "قوالب صفحات جاهزة" },
  tr: { "Ready-made page templates": "Hazır sayfa şablonları" },
};

const lineMaps = new Map<Lang, Map<string, string>>();

export function lineFor(lang: Lang, line: string): string {
  if (lang === "en") return line;
  let map = lineMaps.get(lang);
  if (!map) {
    map = new Map(Object.entries(EXTRA_LINES[lang]));
    const x = translation(lang);
    for (const id of DEFAULT_REGULAR_PLANS) {
      const english = PLAN_INFO[id].highlights;
      const own = x?.plans[id]?.highlights ?? [];
      if (own.length === english.length) english.forEach((line, i) => map!.set(line, own[i]!));
    }
    lineMaps.set(lang, map);
  }
  return map.get(line.trim()) ?? line;
}

/**
 * 293.8 A plan's lines in a language the team didn't write them in, each from
 * its English one: our standard lines say what the plan has, in the
 * language's words; one with a built-in translation has it (`lineFor`); the
 * team's own stays in English. 133 A copy with none of ours left shows the
 * lines of the plan it came from (`source`), as the copy is, never English.
 */
function linesFor(lang: Exclude<Lang, "en">, plan: PlanInfo, source?: readonly string[]): string[] {
  const lines = linesNow("en", plan, plan.highlights, { to: lang }).map((l) => (l.ours ? l : { text: lineFor(lang, l.text), ours: lineFor(lang, l.text) !== l.text }));
  const shown = source && lines.length && !lines.some((l) => l.ours) ? linesNow(lang, plan, source) : lines;
  return shown.map((l) => l.text);
}

/**
 * A plan's words in a language. 62 What the team wrote in that language in
 * Admin › Plans comes first (name, tagline, highlights, price text); else the
 * default tagline is translated (built in) and the highlights line by line
 * (293.8 `linesFor`); else the English the team wrote. Plan names stay as they
 * are unless the team names them in the language.
 */
export function planFor(lang: Lang, plan: PlanInfo): PlanInfo {
  if (lang === "en") return plan;
  const own = plan.translations?.[lang] ?? {};
  // The four regular plans' built-in translations; 133 a plan the team added or copied has those of the plan it was copied from.
  const isDefault = (id: string | undefined): id is DefaultRegularPlan => Boolean(id) && (DEFAULT_REGULAR_PLANS as readonly string[]).includes(id!);
  const source = isDefault(plan.id) ? plan.id : plan.copiedFrom && planFamily(plan.id) === "regular" && isDefault(plan.copiedFrom) ? plan.copiedFrom : undefined;
  const x = source ? translation(lang)?.plans[source] : undefined;
  const copied = source !== undefined && source !== plan.id;
  const base = PLAN_INFO[source ?? plan.id];
  return {
    ...plan,
    name: own.name ?? plan.name,
    // A copy without its own translation shows the translation of the plan it came from, never the English.
    tagline: own.tagline ?? (x && (copied || plan.tagline === base.tagline) ? x.tagline : plan.tagline),
    highlights: own.highlights?.length ? own.highlights : linesFor(lang, plan, copied ? x?.highlights : undefined),
    price: own.price ?? plan.price,
    // 133 The badge in the language, when the team wrote one.
    ...(own.badge ? { badge: own.badge } : {}),
  };
}

/** 62 Every plan's words in a language (planFor), for the dashboard's pages. */
export function plansIn<P extends string>(lang: Lang, plans: Record<P, PlanInfo>): Record<P, PlanInfo> {
  if (lang === "en") return plans;
  return Object.fromEntries(Object.entries<PlanInfo>(plans).map(([id, info]) => [id, planFor(lang, info)])) as Record<P, PlanInfo>;
}
