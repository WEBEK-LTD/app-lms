import type { ReactNode } from "react";
import Link from "next/link";
import { brandCaps } from "@/components/brand-caps";
import { Icon } from "@/components/icon";
import type { IconName } from "@/components/icon-names";
import { Section } from "@/components/marketing";
import { APP_STORES } from "@/lib/stores";
import { CHECKED_ON, COMPARE_TEXT, COMPETITORS, DUO_SLUG, DUO_TEXT, REGULAR_TABLE, STUDIO_TABLE, cellOf, type Category, type Cell, type Competitor } from "@/lib/compare";
import { ALL_SOLUTIONS, INTEGRATION_COUNTS } from "@/lib/marketing";
import { formatMessage, formatNumber, LANGS, type Lang } from "@/i18n";
import { localePath } from "@/i18n/paths";
import { PageTitleBand, type PageSection, type PageSectionProps } from "./marketing-frame";

/**
 * The comparison pages' parts (src/site/compare.tsx: /compare,
 * /compare/<competitor> and /compare/regular-vs-studio), from
 * lib/compare.ts, in every language. 281 /compare's sections, each on its
 * own: the page in code shows them in their order with their built-in
 * texts, and the site editor's widgets are these same sections, their texts
 * changed where the team changed them (lib/site-editor/products.ts). The
 * tables, the app builders and the sources stay the comparison's data.
 */

export const fill = (lang: Lang, text: string, values: Record<string, string | number>) => formatMessage(lang, text, values);

function checkedDate(lang: Lang): string {
  return new Intl.DateTimeFormat(lang === "ar" ? "ar-EG-u-nu-latn" : lang, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${CHECKED_ON}T00:00:00Z`));
}

const MARK_LOOK: Record<Cell["mark"], { icon: IconName; tone: string }> = {
  yes: { icon: "check", tone: "bg-success-bg text-success" },
  part: { icon: "add", tone: "bg-warn-bg text-warn" },
  soon: { icon: "schedule", tone: "bg-peach-soft text-ember" },
  notListed: { icon: "horizontal_rule", tone: "bg-sand text-faint" },
  no: { icon: "close", tone: "bg-sand text-muted" },
};

function markWord(lang: Lang, mark: Cell["mark"]): string {
  const m = COMPARE_TEXT[lang];
  return { yes: m.yes, part: m.part, soon: DUO_TEXT[lang].soon, notListed: m.notListed, no: m.no }[mark];
}

export function Mark({ cell, lang, strong = false }: { cell: Cell; lang: Lang; strong?: boolean }) {
  const look = MARK_LOOK[cell.mark];
  return (
    <span className="flex items-start gap-2">
      <span className={`mt-px flex h-6 w-6 flex-none items-center justify-center rounded-full ${look.tone}`} aria-hidden="true">
        <Icon name={look.icon} size={16} />
      </span>
      <span className="flex flex-col">
        <span className={`text-[14px] ${strong ? "font-bold text-midnight" : cell.mark === "notListed" ? "text-muted" : "font-semibold text-ink-2"}`}>{markWord(lang, cell.mark)}</span>
        {cell.note ? <span className="text-[13px] leading-snug text-ink-4">{cell.note[lang]}</span> : null}
      </span>
    </span>
  );
}

/** One category as a table: the feature, Yallapp's column (marked), then each competitor's. */
function CategoryTable({ lang, category, columns }: { lang: Lang; category: Category; columns: Competitor[] }) {
  const m = COMPARE_TEXT[lang];
  return (
    <div className="flex flex-col gap-4 rounded-[24px] border border-line bg-white p-4 sm:p-6" data-compare-category={category.id}>
      <h3 className="m-0 text-[20px] font-extrabold tracking-[-0.3px]">{category.title[lang]}</h3>
      <div className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        <table className="w-full min-w-[640px] border-separate border-spacing-0 text-start">
          <caption className="sr-only">{category.title[lang]}</caption>
          <thead>
            <tr>
              <th scope="col" className="w-[34%] border-b border-line-soft pb-3 text-start text-xs font-bold tracking-[0.6px] text-muted uppercase">
                {m.feature}
              </th>
              <th scope="col" className="rounded-t-2xl border-b border-line-soft bg-midnight px-3 pt-3 pb-3 text-start text-[15px] font-extrabold text-white">
                Yallapp
              </th>
              {columns.map((c) => (
                <th key={c.id} scope="col" className="border-b border-line-soft px-3 pb-3 text-start text-[15px] font-bold text-ink-2">
                  {c.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {category.rows.map((row) => (
              <tr key={row.id} data-compare-row={row.id}>
                <th scope="row" className="border-b border-line-soft py-3.5 pe-3 text-start align-top text-[15px] font-semibold text-ink-2">
                  {row.label[lang]}
                </th>
                <td className="border-b border-line-soft bg-ivory px-3 py-3.5 align-top">
                  <Mark cell={row.yallapp} lang={lang} strong />
                </td>
                {columns.map((c) => (
                  <td key={c.id} className="border-b border-line-soft px-3 py-3.5 align-top" data-competitor={c.id}>
                    <Mark cell={cellOf(row, c.id)} lang={lang} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/** 281 `words`: the labels from the site editor; the site's own when left out. */
export function Hero({ lang, words }: { lang: Lang; words?: { stores: ReactNode; languages: ReactNode; kinds: ReactNode; sources: ReactNode } }) {
  const m = COMPARE_TEXT[lang];
  const t = words ?? { stores: m.statStores, languages: m.statLanguages, kinds: m.statKinds, sources: m.statSources };
  const stats = [
    { value: APP_STORES.length, label: t.stores, icon: "storefront" as const, key: "stores" },
    { value: LANGS.length, label: t.languages, icon: "translate" as const, key: "languages" },
    { value: ALL_SOLUTIONS.length, label: t.kinds, icon: "apps" as const, key: "kinds" },
    { value: INTEGRATION_COUNTS.plugins + INTEGRATION_COUNTS.platforms, label: t.sources, icon: "dashboard_customize" as const, key: "sources" },
  ];
  return (
    <section className="on-dark overflow-hidden bg-night-2 text-white" data-compare-stats="">
      <div className="mx-auto grid max-w-[1160px] gap-4 px-4 py-10 [grid-template-columns:repeat(auto-fit,minmax(min(220px,100%),1fr))] sm:px-6">
        {stats.map((s) => (
          <div key={s.key} className="flex items-center gap-4 rounded-[20px] border border-night-line bg-night-3 p-5">
            <span className="flex h-12 w-12 flex-none items-center justify-center rounded-2xl bg-ember text-white">
              <Icon name={s.icon} size={24} />
            </span>
            <span className="flex flex-col">
              <span className="text-[30px] leading-none font-extrabold tracking-[-1px]">{formatNumber(lang, s.value)}</span>
              <span className="text-sm text-night-text">{s.label}</span>
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}

/** 281 `title`: its heading from the site editor; the site's own when left out. */
export function OthersNav({ lang, current, title }: { lang: Lang; current?: string; title?: { text: string; shown: ReactNode } }) {
  const m = COMPARE_TEXT[lang];
  const links = [
    ...COMPETITORS.map((c) => ({ id: c.id, label: fill(lang, m.seeVs, { name: c.name }) })),
    { id: DUO_SLUG, label: DUO_TEXT[lang].metaTitle },
  ];
  return (
    <nav aria-label={title ? title.text : m.others} className="flex flex-col gap-3">
      <h2 className="m-0 text-xs font-bold tracking-[0.8px] text-muted uppercase">{title ? title.shown : m.others}</h2>
      <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
        {links.map((l) => (
          <li key={l.id}>
            <Link
              href={localePath(lang, `/compare/${l.id}`)}
              aria-current={current === l.id ? "page" : undefined}
              className={`flex h-10 items-center gap-1.5 rounded-full border px-4 text-sm font-bold no-underline transition-colors ${
                current === l.id ? "border-midnight bg-midnight text-white" : "border-line bg-white text-midnight hover:border-midnight"
              }`}
            >
              {l.label}
              <Icon name="arrow_forward" size={16} className="rtl:-scale-x-100" />
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** 281 `words`: its texts from the site editor; the site's own when left out. */
export function Sources({ lang, competitors, words }: { lang: Lang; competitors: Competitor[]; words?: { title: ReactNode; method: ReactNode; trademarks: ReactNode } }) {
  const m = COMPARE_TEXT[lang];
  const t = words ?? { title: m.sources, method: m.method, trademarks: m.trademarks };
  return (
    <div className="flex flex-col gap-4 rounded-[24px] border border-line bg-sand p-6" data-compare-sources="">
      <h2 className="m-0 text-[20px] font-extrabold">{t.title}</h2>
      <p className="m-0 text-[15px] text-ink-4">{fill(lang, m.checked, { date: checkedDate(lang) })}</p>
      <div className="grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(min(260px,100%),1fr))]">
        {competitors.map((c) => (
          <div key={c.id} className="flex flex-col gap-2">
            <span className="font-bold text-ink-2">{c.name}</span>
            <ul className="m-0 flex list-none flex-col gap-1 p-0 text-sm">
              {c.sources.map((s) => (
                <li key={s.url}>
                  <a href={s.url} rel="nofollow noopener noreferrer" target="_blank" className="inline-flex items-center gap-1 text-ink-3">
                    {s.label}
                    <Icon name="open_in_new" size={14} />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <p className="m-0 text-sm leading-relaxed text-ink-4">{t.method}</p>
      <p className="m-0 text-[13px] text-muted">{t.trademarks}</p>
    </div>
  );
}

/** 281 `words`: the buttons' words from the site editor; the site's own when left out. */
export function Ctas({ lang, words }: { lang: Lang; words?: { tryDemo: ReactNode; pricing: ReactNode } }) {
  const m = COMPARE_TEXT[lang];
  const t = words ?? { tryDemo: m.tryDemo, pricing: m.pricing };
  return (
    <div className="flex flex-wrap gap-3">
      <Link href={localePath(lang, "/demo")} className="flex h-[52px] items-center gap-2 rounded-xl bg-midnight px-6 font-bold text-white no-underline hover:bg-ink-3 hover:text-white">
        <Icon name="smartphone" size={20} />
        {t.tryDemo}
      </Link>
      <Link href={localePath(lang, "/pricing")} className="flex h-[52px] items-center gap-2 rounded-xl border border-midnight px-6 font-bold text-midnight no-underline hover:bg-midnight hover:text-white">
        {t.pricing}
        <Icon name="arrow_forward" size={18} className="rtl:-scale-x-100" />
      </Link>
    </div>
  );
}

/** 281 `words`: its texts from the site editor; the site's own when left out. */
export function TableSection({ lang, table, competitors, words }: { lang: Lang; table: "regular" | "studio"; competitors: Competitor[]; words?: { eyebrow: ReactNode; title: ReactNode; text: ReactNode } }) {
  const m = COMPARE_TEXT[lang];
  const t = words ?? { eyebrow: table === "studio" ? m.studio : m.regular, title: table === "studio" ? m.studio : m.regular, text: table === "studio" ? m.studioText : m.regularText };
  const categories = table === "regular" ? REGULAR_TABLE : STUDIO_TABLE;
  const columns = competitors.filter((c) => c.tables.includes(table));
  if (columns.length === 0) return null;
  return (
    <Section id={table} tinted={table === "studio"}>
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          <span className="flex items-center gap-1.5 text-xs font-bold tracking-[0.8px] text-accent uppercase">
            <Icon name={table === "studio" ? "dashboard_customize" : "smartphone"} size={16} />
            {brandCaps(lang, t.eyebrow)}
          </span>
          <h2 className="m-0 text-[28px] font-extrabold tracking-[-0.6px] sm:text-[34px]">{t.title}</h2>
          <p className="m-0 max-w-[720px] text-[17px] text-ink-4">{t.text}</p>
        </div>
        {categories.map((category) => (
          <CategoryTable key={category.id} lang={lang} category={category} columns={columns} />
        ))}
      </div>
    </Section>
  );
}

/* ===== /compare ===== */

export function CompareTitle({ w, v }: PageSectionProps) {
  return <PageTitleBand w={w} v={v} />;
}

export function CompareStats({ lang, w }: PageSectionProps) {
  return <Hero lang={lang} words={{ stores: w("stores"), languages: w("languages"), kinds: w("kinds"), sources: w("sources") }} />;
}

export function CompareOthers({ lang, w, v }: PageSectionProps) {
  return (
    <Section>
      <OthersNav lang={lang} title={{ text: v("title"), shown: w("title") }} />
    </Section>
  );
}

function table(which: "regular" | "studio"): PageSection {
  function CompareTableSection({ lang, w }: PageSectionProps) {
    return <TableSection lang={lang} table={which} competitors={COMPETITORS} words={{ eyebrow: w("eyebrow"), title: w("title"), text: w("text") }} />;
  }
  return CompareTableSection;
}

export function CompareSources({ lang, w }: PageSectionProps) {
  return (
    <Section>
      <div className="flex flex-col gap-8">
        <Sources lang={lang} competitors={COMPETITORS} words={{ title: w("title"), method: w("method"), trademarks: w("trademarks") }} />
        <Ctas lang={lang} words={{ tryDemo: w("tryDemo"), pricing: w("pricing") }} />
      </div>
    </Section>
  );
}

/* ===== The editor's widgets ===== */

/** 281 The page's sections by the editor's widget (lib/site-editor/products.ts). */
export const COMPARE_SECTION_COMPONENTS: Record<string, PageSection> = {
  compareTitle: CompareTitle,
  compareStats: CompareStats,
  compareOthers: CompareOthers,
  compareRegular: table("regular"),
  compareStudio: table("studio"),
  compareSources: CompareSources,
};

/** /compare's built-in texts in a language, by widget and field: the comparison's own words. */
export async function compareWords(lang: Lang): Promise<Record<string, Record<string, string>>> {
  const m = COMPARE_TEXT[lang];
  return {
    compareTitle: { eyebrow: m.eyebrow, title: m.title, intro: m.intro },
    compareStats: { stores: m.statStores, languages: m.statLanguages, kinds: m.statKinds, sources: m.statSources },
    compareOthers: { title: m.others },
    compareRegular: { eyebrow: m.regular, title: m.regular, text: m.regularText },
    compareStudio: { eyebrow: m.studio, title: m.studio, text: m.studioText },
    compareSources: { title: m.sources, method: m.method, trademarks: m.trademarks, tryDemo: m.tryDemo, pricing: m.pricing },
  };
}
