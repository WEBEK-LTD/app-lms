import { JsonLdScript } from "@/components/json-ld";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { breadcrumbLd, faqLd, siteUrl } from "@/lib/seo";
import * as BF from "@/site/occasions/black-friday";
import { BlackFridayMotion } from "@/site/occasions/client";
import * as NY from "@/site/occasions/new-year";
import { NewYearMotion } from "@/site/occasions/new-year-motion";
import type { OccasionPlanPrice } from "@/site/occasions/offer";
import { BLACK_FRIDAY_PATH } from "@/site/occasions/types";
import { NEW_YEAR_PATH } from "@/site/occasions/new-year-types";
import { FrameMain, FramePart, type FrameProps } from "./frame-parts";
import type { PageSection, PageSectionProps } from "./marketing-frame";

/**
 * 281 part 5: the occasions' pages (src/site/occasions: Black Friday's and
 * New Year's) in sections: the pages in code show them in their order, and
 * the site editor's widgets are these same sections
 * (lib/site-editor/templates.ts), one template for both. Each occasion's
 * words, dates, code and prices stay its own (Admin › Occasions and its
 * page in code); a section only one of them has shows on that one alone.
 */

/** The occasions the template draws, by their address. */
export const OCCASION_ITEMS = ["black-friday", "new-year"] as const;
export type OccasionItem = (typeof OCCASION_ITEMS)[number];

export const isOccasionItem = (item: unknown): item is OccasionItem => (OCCASION_ITEMS as readonly unknown[]).includes(item);

/** The canvas's `<main>` look, as each occasion's page has it. */
export const OCCASION_MAIN: Record<OccasionItem, string> = { "black-friday": "bf-main", "new-year": "ny-main" };

/** The section's occasion as of the page's time (the countdowns start from it), or none. */
function occasionOf({ lang, item, now = new Date() }: PageSectionProps) {
  if (item === "black-friday") return { bf: BF.blackFridayData(lang, now.getTime()), ny: null };
  if (item === "new-year") return { bf: null, ny: NY.newYearData(lang, now.getTime()) };
  return { bf: null, ny: null };
}

export async function OccasionHero(props: PageSectionProps) {
  const { bf, ny } = occasionOf(props);
  if (bf) {
    const d = await bf;
    return <BF.Hero lang={props.lang} t={d.t} view={d.view} fill={d.fill} serverNow={d.now} />;
  }
  if (ny) {
    const d = await ny;
    return <NY.Hero lang={props.lang} t={d.t} view={d.view} fill={d.fill} serverNow={d.now} planId={d.data.plan?.id ?? null} />;
  }
  return null;
}

/** Black Friday's plans at their price, or New Year's two choices. */
export async function OccasionOffer(props: PageSectionProps) {
  const { bf, ny } = occasionOf(props);
  if (bf) {
    const d = await bf;
    return <BF.Plans lang={props.lang} t={d.t} view={d.view} fill={d.fill} regular={d.regular} studio={d.studio} prices={d.prices} priceView={d.priceView} contact={d.contact} trial={d.trial} open={d.open} />;
  }
  if (ny) {
    const d = await ny;
    return <NY.Choices lang={props.lang} t={d.t} fill={d.fill} data={d.data} view={d.view} />;
  }
  return null;
}

export async function OccasionKinds(props: PageSectionProps) {
  const { bf } = occasionOf(props);
  if (!bf) return null;
  const d = await bf;
  return <BF.Kinds lang={props.lang} t={d.t} view={d.view} open={d.open} />;
}

export async function OccasionSavings(props: PageSectionProps) {
  const { ny } = occasionOf(props);
  if (!ny) return null;
  const d = await ny;
  return <NY.Savings lang={props.lang} t={d.t} data={d.data} view={d.view} />;
}

export async function OccasionBundle(props: PageSectionProps) {
  const { ny } = occasionOf(props);
  if (!ny) return null;
  const d = await ny;
  return <NY.Bundle lang={props.lang} t={d.t} fill={d.fill} plan={d.data.plan} />;
}

export async function OccasionWabek(props: PageSectionProps) {
  const { ny } = occasionOf(props);
  if (!ny) return null;
  const d = await ny;
  return <NY.Wabek t={d.t} />;
}

export async function OccasionWebsite(props: PageSectionProps) {
  const { ny } = occasionOf(props);
  if (!ny) return null;
  const d = await ny;
  return <NY.Website t={d.t} fill={d.fill} />;
}

export async function OccasionSteps(props: PageSectionProps) {
  const { bf, ny } = occasionOf(props);
  if (bf) {
    const d = await bf;
    return <BF.Steps lang={props.lang} t={d.t} view={d.view} fill={d.fill} />;
  }
  if (ny) return <NY.Steps t={(await ny).t} />;
  return null;
}

export async function OccasionIncluded(props: PageSectionProps) {
  const { bf } = occasionOf(props);
  if (!bf) return null;
  return <BF.Included lang={props.lang} t={(await bf).t} />;
}

export async function OccasionTerms(props: PageSectionProps) {
  const { bf, ny } = occasionOf(props);
  if (bf) {
    const d = await bf;
    return <BF.Terms lang={props.lang} t={d.t} view={d.view} fill={d.fill} />;
  }
  if (ny) {
    const d = await ny;
    return <NY.Terms t={d.t} fill={d.fill} />;
  }
  return null;
}

export async function OccasionFaq(props: PageSectionProps) {
  const { bf, ny } = occasionOf(props);
  if (bf) {
    const d = await bf;
    return <BF.Faq t={d.t} items={d.faq} />;
  }
  if (ny) {
    const d = await ny;
    return <NY.Faq t={d.t} items={d.faq} />;
  }
  return null;
}

export async function OccasionFinal(props: PageSectionProps) {
  const { bf, ny } = occasionOf(props);
  if (bf) {
    const d = await bf;
    return <BF.Final lang={props.lang} t={d.t} view={d.view} fill={d.fill} />;
  }
  if (ny) {
    const d = await ny;
    return <NY.Final lang={props.lang} t={d.t} view={d.view} fill={d.fill} planId={d.data.plan?.id ?? null} />;
  }
  return null;
}

/** An occasion's frame: its night, its structured data (the offer and its questions), its motion, the website's header and footer. */
export async function OccasionFrame({ lang, item, now = new Date(), canvas, children }: FrameProps) {
  const base = siteUrl();
  const inLang = lang === "en" ? undefined : lang;
  if (item === "black-friday") {
    const d = await BF.blackFridayData(lang, now.getTime());
    const offerLd = BF.blackFridayOfferLd(base, lang, d.view, [...d.prices.values()].filter((p): p is OccasionPlanPrice => p !== null));
    return (
      <div className="bf" data-occasion="black_friday" data-bf="">
        {canvas ? null : (
          <JsonLdScript
            data={[
              breadcrumbLd(base, [{ name: d.t.navName, path: BLACK_FRIDAY_PATH }], inLang),
              faqLd(
                d.faq.map((f) => ({ question: f.q, answer: f.a })),
                inLang,
              ),
              ...offerLd,
            ]}
          />
        )}
        {/* The motion stays out of the canvas: there every part is simply shown. */}
        {canvas ? null : <BlackFridayMotion />}
        <FramePart canvas={canvas} part="header">
          <SiteHeader current="black-friday" lang={lang} white={false} />
        </FramePart>
        <FrameMain canvas={canvas} className="bf-main">
          {children}
        </FrameMain>
        <FramePart canvas={canvas} part="footer">
          <SiteFooter full lang={lang} />
        </FramePart>
      </div>
    );
  }
  if (item === "new-year") {
    const d = await NY.newYearData(lang, now.getTime());
    return (
      <div className="ny" data-occasion="new_year" data-ny="">
        {canvas ? null : (
          <JsonLdScript
            data={[
              breadcrumbLd(base, [{ name: d.t.navName, path: NEW_YEAR_PATH }], inLang),
              faqLd(
                d.faq.map((f) => ({ question: f.q, answer: f.a })),
                inLang,
              ),
              ...NY.newYearOfferLd(base, lang, d.view, d.data.planName, d.data.prices),
            ]}
          />
        )}
        {canvas ? null : <NewYearMotion />}
        <FramePart canvas={canvas} part="header">
          <SiteHeader current="new-year" lang={lang} white={false} night />
        </FramePart>
        <FrameMain canvas={canvas} className="ny-main">
          {children}
        </FrameMain>
        <FramePart canvas={canvas} part="footer">
          <SiteFooter full lang={lang} />
        </FramePart>
      </div>
    );
  }
  return null;
}

/* ===== The editor's widgets ===== */

export const OCCASION_SECTION_COMPONENTS: Record<string, PageSection> = {
  occasionHero: OccasionHero,
  occasionOffer: OccasionOffer,
  occasionKinds: OccasionKinds,
  occasionSavings: OccasionSavings,
  occasionBundle: OccasionBundle,
  occasionWabek: OccasionWabek,
  occasionWebsite: OccasionWebsite,
  occasionSteps: OccasionSteps,
  occasionIncluded: OccasionIncluded,
  occasionTerms: OccasionTerms,
  occasionFaq: OccasionFaq,
  occasionFinal: OccasionFinal,
};

/** The occasions' sections have no texts of their own: every word is the occasion's. */
export async function occasionWords(): Promise<Record<string, Record<string, string>>> {
  return {};
}

