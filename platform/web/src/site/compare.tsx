import type { Metadata } from "next";
import { Icon } from "@/components/icon";
import { MarketingPage, Section } from "@/components/marketing";
import { DUO_SLUG, COMPARE_TEXT, DUO_TABLE, DUO_TEXT, cellOf, competitor, leadOver, tablesFor, type Competitor, type CompetitorId } from "@/lib/compare";
import { formatNumber, type Lang } from "@/i18n";
import { seoPageMetadata } from "@/lib/seo-bot/overrides";
import { redirectOrNotFound } from "@/lib/seo-bot/redirects";
import { Ctas, fill, Hero, Mark, OthersNav, Sources, TableSection } from "./compare-sections";
import { ProductPageView } from "./product-frame";

/**
 * The comparison pages: /compare (every competitor, regular apps and
 * Studio), /compare/<competitor> and /compare/regular-vs-studio, from
 * lib/compare.ts, in every language.
 */

export { compareParams, DUO_SLUG } from "@/lib/compare";

export async function compareMetadata(lang: Lang): Promise<Metadata> {
  const m = COMPARE_TEXT[lang];
  return seoPageMetadata(lang, { title: m.metaTitle, description: m.metaDescription, path: "/compare" });
}

export async function compareOneMetadata(lang: Lang, name: string): Promise<Metadata> {
  if (name === DUO_SLUG) {
    const d = DUO_TEXT[lang];
    return seoPageMetadata(lang, { title: d.metaTitle, description: d.metaDescription, path: `/compare/${DUO_SLUG}` });
  }
  const c = competitor(name);
  // 277 An old address: its redirect (Admin › SEO › Redirects), else not found.
  if (!c) return redirectOrNotFound(lang, `/compare/${name}`, { kept: true });
  const m = COMPARE_TEXT[lang];
  return seoPageMetadata(lang, { title: fill(lang, m.vsMetaTitle, { name: c.name }), description: fill(lang, m.vsMetaDescription, { name: c.name }), path: `/compare/${c.id}` });
}

/**
 * /compare: every competitor, in the regular apps' table and Studio's. 281
 * Its sections are src/site/compare-sections.tsx's: once the team publishes
 * the page in the site editor (Admin › Site editor), they're the published
 * document's; until then (or while the database can't be read), the page as
 * it is in code. Its title and description stay the SEO system's.
 */
export async function ComparePage({ lang }: { lang: Lang }) {
  return <ProductPageView page="compare" lang={lang} />;
}

/** The rows a competitor's page leads with: what Yallapp has and their site doesn't list. */
function wins(c: Competitor): { label: Record<Lang, string>; id: string }[] {
  const out: { label: Record<Lang, string>; id: string }[] = [];
  for (const { categories } of tablesFor(c)) {
    for (const cat of categories) for (const row of cat.rows) if (row.yallapp.mark === "yes" && cellOf(row, c.id as CompetitorId).mark !== "yes") out.push({ id: `${cat.id}-${row.id}`, label: row.label });
  }
  return out;
}

/** /compare/<competitor> and /compare/regular-vs-studio. */
export async function CompareOnePage({ lang, name }: { lang: Lang; name: string }) {
  if (name === DUO_SLUG) return <DuoPage lang={lang} />;
  const c = competitor(name);
  if (!c) return redirectOrNotFound(lang, `/compare/${name}`, { kept: true });
  const m = COMPARE_TEXT[lang];
  const lead = leadOver(c);
  const list = wins(c);
  return (
    <MarketingPage
      current="pricing"
      trail={[
        { name: m.nav, path: "/compare" },
        { name: fill(lang, m.vsTitle, { name: c.name }), path: `/compare/${c.id}` },
      ]}
      eyebrow={m.eyebrow}
      title={fill(lang, m.vsTitle, { name: c.name })}
      intro={fill(lang, m.vsIntro, { name: c.name, what: c.what[lang] })}
      lang={lang}
    >
      <Hero lang={lang} />
      <Section>
        <div className="flex flex-col gap-6 rounded-[28px] border border-line bg-ivory p-6 sm:p-8" data-compare-leads="">
          <div className="flex flex-wrap items-center gap-4">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-midnight text-white">
              <Icon name="emoji_events" size={26} />
            </span>
            <div className="flex flex-col">
              <h2 className="m-0 text-[24px] font-extrabold tracking-[-0.4px]">{m.leadsTitle}</h2>
              <p className="m-0 text-[15px] text-ink-4">{fill(lang, m.leadCount, { ours: formatNumber(lang, lead.ours), total: formatNumber(lang, lead.total), name: c.name })}</p>
            </div>
          </div>
          <ul className="m-0 grid list-none gap-2.5 p-0 [grid-template-columns:repeat(auto-fit,minmax(min(280px,100%),1fr))]">
            {list.map((w) => (
              <li key={w.id} className="flex items-start gap-2.5 rounded-2xl border border-line bg-white p-3.5 text-[15px] font-semibold text-ink-2">
                <span className="mt-px flex h-6 w-6 flex-none items-center justify-center rounded-full bg-success-bg text-success">
                  <Icon name="check" size={16} />
                </span>
                {w.label[lang]}
              </li>
            ))}
          </ul>
        </div>
      </Section>
      {c.tables.map((table) => (
        <TableSection key={table} lang={lang} table={table} competitors={[c]} />
      ))}
      <Section>
        <div className="flex flex-col gap-8">
          <OthersNav lang={lang} current={c.id} />
          <Sources lang={lang} competitors={[c]} />
          <Ctas lang={lang} />
        </div>
      </Section>
    </MarketingPage>
  );
}

/** /compare/regular-vs-studio: Yallapp's two kinds of project side by side. */
function DuoPage({ lang }: { lang: Lang }) {
  const m = COMPARE_TEXT[lang];
  const d = DUO_TEXT[lang];
  return (
    <MarketingPage
      current="studio"
      trail={[
        { name: m.nav, path: "/compare" },
        { name: d.metaTitle, path: `/compare/${DUO_SLUG}` },
      ]}
      eyebrow={m.eyebrow}
      title={d.title}
      intro={d.intro}
      lang={lang}
    >
      <Section>
        <div className="grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(min(320px,100%),1fr))]" data-compare-pick="">
          {[
            { title: d.regular, text: d.pickRegular, icon: "smartphone" as const, dark: false },
            { title: d.studio, text: d.pickStudio, icon: "dashboard_customize" as const, dark: true },
          ].map((p) => (
            <div key={p.title} className={`flex flex-col gap-3 rounded-[24px] p-6 ${p.dark ? "on-dark bg-night-2 text-white" : "border border-line bg-ivory"}`}>
              <span className={`flex h-11 w-11 items-center justify-center rounded-2xl ${p.dark ? "bg-ember text-white" : "bg-midnight text-white"}`}>
                <Icon name={p.icon} size={22} />
              </span>
              <h2 className="m-0 text-[22px] font-extrabold">{p.title}</h2>
              <p className={`m-0 text-[16px] leading-relaxed ${p.dark ? "text-night-text" : "text-ink-4"}`}>{p.text}</p>
            </div>
          ))}
        </div>
      </Section>
      <Section tinted>
        <div className="flex flex-col gap-6">
          <h2 className="m-0 text-[28px] font-extrabold tracking-[-0.6px]">{d.pick}</h2>
          {DUO_TABLE.map((category) => (
            <div key={category.id} className="flex flex-col gap-4 rounded-[24px] border border-line bg-white p-4 sm:p-6" data-compare-category={category.id}>
              <h3 className="m-0 text-[20px] font-extrabold tracking-[-0.3px]">{category.title[lang]}</h3>
              <div className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
                <table className="w-full min-w-[560px] border-separate border-spacing-0 text-start">
                  <caption className="sr-only">{category.title[lang]}</caption>
                  <thead>
                    <tr>
                      <th scope="col" className="w-[30%] border-b border-line-soft pb-3 text-start text-xs font-bold tracking-[0.6px] text-muted uppercase">
                        {m.feature}
                      </th>
                      <th scope="col" className="border-b border-line-soft px-3 pb-3 text-start text-[15px] font-extrabold text-midnight">
                        {d.regular}
                      </th>
                      <th scope="col" className="rounded-t-2xl border-b border-line-soft bg-midnight px-3 pt-3 pb-3 text-start text-[15px] font-extrabold text-white">
                        {d.studio}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {category.rows.map((row) => (
                      <tr key={row.id} data-compare-row={row.id}>
                        <th scope="row" className="border-b border-line-soft py-3.5 pe-3 text-start align-top text-[15px] font-semibold text-ink-2">
                          {row.label[lang]}
                        </th>
                        <td className="border-b border-line-soft px-3 py-3.5 align-top">
                          <Mark cell={row.regular} lang={lang} />
                        </td>
                        <td className="border-b border-line-soft bg-ivory px-3 py-3.5 align-top">
                          <Mark cell={row.studio} lang={lang} strong />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>
      </Section>
      <Section>
        <div className="flex flex-col gap-8">
          <OthersNav lang={lang} current={DUO_SLUG} />
          <Ctas lang={lang} />
        </div>
      </Section>
    </MarketingPage>
  );
}
