import { cache, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { CurrencyNote, periodUnitFor, Price } from "@/components/plan-cards";
import { StoreName, WhatsAppMark } from "@/components/brand-marks";
import { PhoneFrame } from "@/components/device-frame";
import { Icon } from "@/components/icon";
import type { IconName } from "@/components/icon-names";
import { CheckList, ContactBand, MoreLink } from "@/components/marketing";
import { MarkdownBlocks } from "@/components/markdown";
import { getSiteContent } from "@/lib/content/get";
import { studioPlanChoices } from "@/components/studio-marketing";
import { cleanLimitDefs, lifetimeNoteOf, planPriceOf, plansForSale, type ComparisonRow, type ComparisonValue, type PlanInfo, type PriceView } from "@/lib/plans";
import type { Money } from "@/lib/billing/prices";
import { periodPrices, periodsAmong, startPeriod } from "@/lib/billing/period-prices";
import { isPeriodKey, periodUnit, type PeriodKey } from "@/lib/billing/periods";
import { platformSetting } from "@/lib/settings/platform";
import { getStore } from "@/lib/data";
import { effectivePlans } from "@/lib/entitlements";
import { sitePaypal, withPaypal } from "@/lib/site-payments";
import { siteTrial, trialQuestion } from "@/lib/site-trial";
import { getContact } from "@/lib/contact";
import { WhatsAppLink } from "@/components/whatsapp-link";
import { visitorPriceView } from "@/lib/billing/display";
import { faqAnswer, planFor, screenAltFor } from "@/lib/marketing-lang";
import { parseMarkdown } from "@/lib/content/markdown";
import { comparisonRowsFor } from "@/lib/plan-rows";
import { siteTexts, studioOnlyContent } from "@/lib/studio-only";
import { dashboardSrc, screenFor, screenSrc, type AppScreen } from "@/lib/marketing";
import { formatMessage, formatNumber, messagesFor, type Lang } from "@/i18n";
import { localePath } from "@/i18n/paths";
import { richText } from "@/i18n/rich";
import { COMPARE_TEXT } from "@/lib/compare";
import { TRIAL_WORDS } from "@/content/trial-words";
import { periodHint, RegularPlanCards, StudioPlanCards } from "./pricing-cards";
import { TrialNote } from "./trial";
import { kindChips, KINDS_SHOWN, type KindChip } from "./pricing-kinds";
import { studioRowsFor } from "./studio-plan-rows";
import type { PageSection, PageSectionProps } from "./marketing-frame";

/**
 * 281 The pricing page's sections (src/site/pricing.tsx), each on its own:
 * the page in code shows them in its order with their built-in texts, and
 * the site editor's widgets are these same sections, their texts changed
 * where the team changed them (lib/site-editor/marketing.ts). Plans,
 * prices, periods and the table of every feature stay Admin › Plans'.
 *
 * 323 While the regular editor is closed to new customers
 * (lib/studio-only.ts) the page is Yallapp Studio's alone: its card, its
 * plans, its details, and its plans side by side in place of how the two
 * products differ.
 */

function Cell({ value, plan, lang }: { value: ComparisonValue; plan: string; lang: Lang }) {
  const m = messagesFor(lang).pricing;
  if (value === true) {
    return (
      <span role="img" aria-label={formatMessage(lang, m.included, { plan })} className="pr-ct-yes">
        <Icon name="check" size={19} />
      </span>
    );
  }
  if (value === false) {
    return (
      <span role="img" aria-label={formatMessage(lang, m.notIncluded, { plan })} className="pr-ct-no">
        —
      </span>
    );
  }
  return <span className="pr-ct-value">{value}</span>;
}

/** 146 The two products: the regular app (from a website, a store or a platform) and Yallapp Studio. */
type Product = "regular" | "studio";

/**
 * 146 Each product's mark and real screens of apps made with it
 * (public/screens). 154 Day and night: two fanned phones at the top, the
 * app's three demos in its detail, and Studio's editor beside a school by
 * night in its.
 */
const PRODUCT: Record<Product, { icon: IconName; fan: [AppScreen, AppScreen]; detail: AppScreen[] }> = {
  regular: {
    icon: "apps",
    // An academy behind a shop.
    fan: ["academy-home", "store-home"],
    // A café's menu, an academy and a bookings app.
    detail: ["restaurant-menu", "academy-home", "bookings-services"],
  },
  studio: {
    icon: "dashboard_customize",
    // Lamha Taxi's live map behind Sofra Eats by night (Studio's Signature looks).
    fan: ["lamha-home", "food-delivery-sig-a-home-dark"],
    // Nakhla School by night, beside the Studio editor.
    detail: ["school-sig-b-home-dark"],
  },
};

/** A real screen of an app in the site's phone frame. */
function Phone({ screen, alt, className = "", priority = false }: { screen: AppScreen; alt: string; className?: string; priority?: boolean }) {
  return (
    <PhoneFrame className={className} data-screen={screen}>
      <Image src={screenSrc(screen)} alt={alt} fill sizes="160px" priority={priority} className="object-cover" />
    </PhoneFrame>
  );
}

/**
 * 146 A product's lowest price for the period the visitor chose, or for its
 * own starting period when none of its plans is sold for that one; null
 * when none of its plans has a price (on request).
 */
function fromPrice(plans: PlanInfo[], view: PriceView, period: PeriodKey | null): LowestPrice | null {
  const key = period && periodsAmong(plans, view).includes(period) ? period : startPeriod(plans, view, null);
  return key ? lowestFor(plans, view, key) : null;
}

/** 146 A lowest price: its period, as rendered, and (291.2) the amount with the team's pounds for the visitor's currency. */
interface LowestPrice {
  key: PeriodKey;
  price: string;
  money: Money;
  egp: number | null;
}

/** 146 The lowest price among the plans for exactly this period; null when none is sold for it. */
function lowestFor(plans: PlanInfo[], view: PriceView, key: PeriodKey): LowestPrice | null {
  const lowest = plans
    .flatMap((plan) => periodPrices(plan, view).filter((x) => x.key === key).map((x) => ({ ...x, plan })))
    .sort((a, b) => a.shown.cents - b.shown.cents)[0];
  return lowest ? { key, price: lowest.price, money: lowest.shown, egp: planPriceOf(lowest.plan, key)?.egpCents ?? null } : null;
}

/** "/ year", "/ 6 months", or "Pay once" for life, in a language. */
function perPeriodText(lang: Lang, key: PeriodKey): string {
  const w = messagesFor(lang).plans;
  return key === "lifetime" ? w.payOnce : formatMessage(lang, w.perPeriod, { period: periodUnitFor(lang, periodUnit(key)) });
}

/** 146 One of the two products at the top: who it's for, two real screens, its "from" price, and the way to its plans and its explanation. */
function ProductChoice({
  product,
  lang,
  name,
  who,
  tag,
  from,
  see,
  how,
}: {
  product: Product;
  lang: Lang;
  name: string;
  who: ReactNode;
  tag: ReactNode;
  from: LowestPrice | null;
  /** 281 The button to the plans and the link to the details, as the site editor has them. */
  see: ReactNode;
  how: ReactNode;
}) {
  const p = messagesFor(lang).pricing;
  const look = PRODUCT[product];
  const alt = screenAltFor(lang);
  const [back, front] = [screenFor(look.fan[0], lang), screenFor(look.fan[1], lang)];
  return (
    <article aria-labelledby={`product-${product}`} data-product={product} className={`pr-prod is-${product}`}>
      <div className="pr-prod-text">
        <div className="pr-prod-top">
          <span className="pr-mark">
            <Icon name={look.icon} size={21} />
          </span>
          <span className="pr-tag">{tag}</span>
        </div>
        <h2 id={`product-${product}`}>{name}</h2>
        <p className="pr-who">{who}</p>
        <p className="pr-from" data-from-price="">
          {from ? (
            <>
              <span className="pr-from-label">{p.from}</span>
              <span className="pr-from-amt">
                <Price money={from.money} lang={lang} />
              </span>
              <span className="pr-from-per">{perPeriodText(lang, from.key)}</span>
            </>
          ) : (
            <span className="pr-from-amt is-request">{messagesFor(lang).plans.onRequest}</span>
          )}
        </p>
        <div className="pr-prod-actions">
          <a href={`#${product}`} className="pr-btn">
            {see}
            <Icon name="arrow_downward" size={18} />
          </a>
          <a href={`#about-${product}`} className="pr-lnk">
            {how}
          </a>
        </div>
      </div>
      <div className="pr-fan">
        <Phone screen={back} alt={alt[back]} className="pr-p1" />
        <Phone screen={front} alt={alt[front]} className="pr-p2" priority />
      </div>
    </article>
  );
}

/** 154 The kinds of apps a product makes, the common ones first and the rest folded under "+N more" (no script: the fold opens them, pricing.css). */
function KindChips({ chips, lang, label }: { chips: KindChip[]; lang: Lang; label: string }) {
  const p = messagesFor(lang).pricing;
  const fold = chips.length > KINDS_SHOWN + 1;
  return (
    <ul className="pr-kinds" aria-label={label} data-kinds="">
      {chips.map((chip, at) => {
        const inner = (
          <>
            <Icon name={chip.icon} size={16} />
            {chip.label}
          </>
        );
        return (
          <li key={chip.id} data-kind={chip.id} data-kind-extra={fold && at >= KINDS_SHOWN ? "" : undefined}>
            {chip.href ? <Link href={chip.href}>{inner}</Link> : <span>{inner}</span>}
          </li>
        );
      })}
      {fold ? (
        <li className="pr-kinds-toggle">
          <details data-kinds-more="">
            <summary>
              <span className="pr-kinds-closed">{formatMessage(lang, p.kindsMore, { count: chips.length - KINDS_SHOWN })}</span>
              <span className="pr-kinds-open">{p.kindsFewer}</span>
            </summary>
          </details>
        </li>
      ) : null}
    </ul>
  );
}

/** 146 A product in detail: real screens, how it works, the kinds of apps it makes, what you get and who it suits (folded), and where to see more. */
function ProductDetail({
  product,
  lang,
  name,
  intro,
  get,
  steps,
  suits,
  chips,
  links,
}: {
  product: Product;
  lang: Lang;
  name: string;
  intro: ReactNode;
  get: ReactNode;
  steps: string[];
  suits: ReactNode;
  chips: KindChip[];
  links: ReactNode;
}) {
  const p = messagesFor(lang).pricing;
  const look = PRODUCT[product];
  const alt = screenAltFor(lang);
  return (
    <article id={`about-${product}`} aria-labelledby={`about-${product}-title`} data-product-detail={product} className={`pr-about-card ${product === "studio" ? "is-night" : ""}`}>
      <div className={`pr-media is-${product}`} data-product-samples="">
        {product === "studio" ? (
          <>
            {/* The real Studio editor. */}
            <div className="pr-editor">
              <Image src={dashboardSrc("studio-editor", lang)} alt={alt["studio-editor"]} width={1920} height={1200} sizes="(max-width: 1100px) 76vw, 420px" />
            </div>
            <Phone screen={look.detail[0]!} alt={alt[look.detail[0]!]} className="pr-media-phone" />
          </>
        ) : (
          look.detail.map((screen) => screenFor(screen, lang)).map((screen) => <Phone key={screen} screen={screen} alt={alt[screen]} />)
        )}
      </div>
      <div className="pr-about-body">
        <div className="pr-about-head">
          <span className="pr-mark">
            <Icon name={look.icon} size={21} />
          </span>
          <h3 id={`about-${product}-title`}>{name}</h3>
        </div>
        <p className="pr-about-intro">{intro}</p>
        <h4 className="sr-only">{p.howItWorks}</h4>
        <ol className="pr-steps">
          {steps.map((step, index) => (
            <li key={step}>
              <span className="pr-step-n">{formatNumber(lang, index + 1)}</span>
              {step}
            </li>
          ))}
        </ol>
        <KindChips chips={chips} lang={lang} label={messagesFor(lang).home.kindsLabel} />
        {/* What you get and who it suits, folded so the card stays short. */}
        <details className="pr-about-more" data-about-more="">
          <summary>
            <h4>{p.whatYouGet}</h4>
            <Icon name="expand_more" size={18} className="pr-chev" />
          </summary>
          <div className="pr-about-more-body">
            {get}
            <h4>{p.whoTitle}</h4>
            <p>{suits}</p>
          </div>
        </details>
        <div className="pr-about-links">{links}</div>
      </div>
    </article>
  );
}

/** 103R Regular apps next to Studio projects, topic by topic; 154 Studio's column by night, and on phones each topic over the two answers. */
function Versus({ lang }: { lang: Lang }) {
  const s = messagesFor(lang).studio;
  const rows = [
    { topic: s.rowPages, regular: s.rowPagesRegular, studio: s.rowPagesStudio },
    { topic: s.rowContent, regular: s.rowContentRegular, studio: s.rowContentStudio },
    { topic: s.rowKinds, regular: s.rowKindsRegular, studio: s.rowKindsStudio },
    { topic: s.rowPlans, regular: s.rowPlansRegular, studio: s.rowPlansStudio },
    { topic: s.rowAccount, regular: s.rowAccountRegular, studio: s.rowAccountStudio },
    { topic: s.rowPublish, regular: s.rowPublishBoth, studio: s.rowPublishBoth },
  ];
  return (
    <div role="table" aria-label={s.diffTitle} className="pr-vs" data-studio-differences="">
      <div role="row" className="pr-vs-row is-head">
        <span role="columnheader" className="pr-vs-k">
          {s.topic}
        </span>
        <span role="columnheader" className="pr-vs-h">
          <Icon name="apps" size={18} />
          {s.regular}
        </span>
        <span role="columnheader" className="pr-vs-h is-s">
          <Icon name="dashboard_customize" size={18} />
          {s.studio}
        </span>
      </div>
      {rows.map((row) => (
        <div role="row" key={row.topic} className="pr-vs-row">
          <span role="rowheader" className="pr-vs-k">
            {row.topic}
          </span>
          <span role="cell">{row.regular}</span>
          <span role="cell" className="is-s">
            {row.studio}
          </span>
        </div>
      ))}
    </div>
  );
}

/** 154 A note of the page used as a question's answer: its bold label ("Changing plans:") left out, the rest starting with a capital. */
function answerOf(lang: Lang, text: string, tags: Record<string, (chunk: string) => ReactNode>): ReactNode {
  const label = /^<b>[^<]*:<\/b>\s*/.exec(text);
  if (!label) return richText(text, tags);
  const rest = text.slice(label[0].length);
  return richText(rest.charAt(0).toLocaleUpperCase(lang) + rest.slice(1), tags);
}


/**
 * What the pricing page's sections read, once per render: the contact
 * details, the plans for sale with their prices in the visitor's currency
 * (52), the billing periods (133), the one the visitor chose (`?period=`)
 * and the free trial (320), while there is one. 323 `open`: whether the
 * regular plans are offered; closed, there are none here.
 */
export const pricingData = cache(async (lang: Lang, asked: string | null) => {
  const contact = await getContact();
  const store = await getStore();
  const [all, view, extras, trial, { open, m }] = await Promise.all([effectivePlans(store), visitorPriceView(store), platformSetting(store, "planExtras"), siteTrial(), siteTexts(lang)]);
  // 133 The regular plans for sale, in the team's order (an archived or hidden one isn't).
  const plans = open ? plansForSale(all, "regular").map((plan) => planFor(lang, plan)) : [];
  // 103R Yallapp Studio's own plans, apart: the ones the team offers, and only those (never a sample).
  const studioPlans = plansForSale(all, "studio").map((plan) => planFor(lang, plan));
  const limitDefs = cleanLimitDefs(extras?.value);
  const rows = open ? comparisonRowsFor(lang, all, plans, limitDefs) : studioRowsFor(lang, all, studioPlans, limitDefs);
  // 133 The billing periods the plans offer, and the one the visitor looks at; 146 one choice for both products.
  const both = [...plans, ...studioPlans];
  const periods = periodsAmong(both, view);
  const period = startPeriod(both, view, isPeriodKey(asked) ? (asked as PeriodKey) : null);
  const shownPeriod = periods.length > 1 ? period : null;
  const lifetime = periods.includes("lifetime");
  const from = { regular: fromPrice(plans, view, shownPeriod), studio: fromPrice(studioPlans, view, shownPeriod) };
  // 133 Lifetime on each product: its lowest price for life.
  const lifetimeFrom = { regular: lowestFor(plans, view, "lifetime"), studio: lowestFor(studioPlans, view, "lifetime") };
  const names: Record<Product, string> = { regular: m.pricing.appName, studio: m.studio.studio };
  return { open, contact, view, extras, trial, plans, studioPlans, rows, both, periods, period, shownPeriod, lifetime, from, lifetimeFrom, names };
});

/** The period the visitor chose (`?period=6`), from the page's address. */
const askedPeriod = (params: PageSectionProps["params"]) => params?.period ?? null;

/** 146 The night hero: the page's title, and the two products side by side and alike (the app by day, Studio by night). */
export async function PricingHero({ lang, w, v, params }: PageSectionProps) {
  const { open, from, names } = await pricingData(lang, askedPeriod(params));
  const m = messagesFor(lang).pricing;
  return (
    <section className="pr-night" data-pricing-hero="">
      <div className="pr-wrap pr-hero">
        <div>
          {v("eyebrow") ? <span className="pr-eyebrow">{w("eyebrow")}</span> : null}
          <h1>{w("title")}</h1>
        </div>
        <p className="pr-lead">{w("intro")}</p>
      </div>
      {/* 146 The two products, side by side and alike: the app by day, Studio by night. */}
      <div className={`pr-wrap pr-products${open ? "" : " is-one"}`} role={open ? "group" : undefined} aria-label={open ? m.productsLabel : undefined} data-products="">
        {/* Studio first: the owner's rule for every page with prices. */}
        <ProductChoice product="studio" lang={lang} name={names.studio} who={w("studioWho")} tag={w("studioTag")} from={from.studio} see={w("seePlans")} how={w("howItWorks")} />
        {open ? <ProductChoice product="regular" lang={lang} name={names.regular} who={w("appWho")} tag={w("appTag")} from={from.regular} see={w("seePlans")} how={w("howItWorks")} /> : null}
      </div>
    </section>
  );
}

/** The plans: how long to pay for (133), lifetime, Studio's plans on a night band and the app's by day (154), with their notes. */
export async function PricingPlans({ lang, w, params }: PageSectionProps) {
  const { open, contact, view, plans, studioPlans, both, periods, period, shownPeriod, lifetime, lifetimeFrom, names, extras, trial } = await pricingData(lang, askedPeriod(params));
  const texts = (await siteTexts(lang)).m;
  const pl = texts.plans;
  const periodName = (key: PeriodKey) => ({ "1": pl.period1, "6": pl.period6, "12": pl.period12, "24": pl.period24, "36": pl.period36, lifetime: pl.periodLifetime })[key];
  const m = texts.pricing;
  const s = texts.studio;
  const lp = (path: string) => localePath(lang, path);
  const wa = (chunk: string) => (
    <WhatsAppLink lines={contact.lines}>
      {chunk}
    </WhatsAppLink>
  );
  const refund = (chunk: string) => <Link href={lp("/refund")}>{chunk}</Link>;
  const notes = (
    <div className="pr-notes" data-pricing-notes="">
      <CurrencyNote lang={lang} />
      <p>{richText(m.eachApp, { link: wa })}</p>
      <p data-fees="">{richText(m.fees, { link: refund })}</p>
    </div>
  );
  return (
    <section id="plans" aria-label={pl.list} className="pr-plans">
      {/* 133 How long to pay for: each card shows that period's price, per month and the saving. 146 One choice for both products; 154 floating over the hero's edge, kept in sight on computers while the plans scroll by. */}
      {periods.length > 1 ? (
        <div className="pr-wrap pr-bar-wrap">
          <div className="pr-bar" data-period-bar="">
            <div className="pr-bar-label">
              <b>
                <Icon name="calendar_month" size={19} />
                {pl.periods}
              </b>
              <span>{w("periodHint")}</span>
            </div>
            <nav aria-label={pl.periods} className="pr-seg" data-period-tabs="">
              {periods.map((key) => {
                const hint = periodHint(lang, both, view, key);
                return (
                  <Link
                    key={key}
                    href={`${lp("/pricing")}?period=${key}#plans`}
                    scroll={false}
                    aria-current={key === period ? "true" : undefined}
                    data-period={key}
                    className={`pr-seg-btn ${key === period ? "is-on" : ""}`}
                  >
                    <span className="pr-seg-label" data-period-label="">
                      {key === "lifetime" ? <Icon name="diamond" size={16} filled className="pr-life-ico" /> : null}
                      {periodName(key)}
                    </span>
                    {hint ? (
                      <span className="pr-seg-hint" data-period-hint="">
                        {hint}
                      </span>
                    ) : (
                      <span className="pr-seg-hint is-empty" aria-hidden="true">
                        {" "}
                      </span>
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>
      ) : null}
      {/* 133 Lifetime, to link to (/pricing#lifetime); 146 a choice of the period above, on both products' plans; 154 a note under the picker, with what it covers once chosen. */}
      {lifetime ? (
        <div id="lifetime-offer" className="pr-wrap pr-life-wrap">
          <section id="lifetime" aria-labelledby="lifetime-title" data-lifetime-offer="" className={`pr-life-note ${period === "lifetime" ? "is-on" : ""}`}>
            <Icon name="diamond" size={22} filled className="pr-life-gem" />
            <div className="pr-life-body">
              <div className="pr-life-row">
                <div className="pr-life-text">
                  <div className="pr-life-title">
                    <span className="pr-life-eyebrow">{pl.lifetimeEyebrow}</span>
                    <h3 id="lifetime-title">{pl.lifetimeTitle}</h3>
                  </div>
                  <p>
                    {pl.lifetimeText} {m.lifetimeBoth}
                  </p>
                </div>
                <ul className="pr-life-from">
                  {(["studio", "regular"] as const).map((product) =>
                    lifetimeFrom[product] ? (
                      <li key={product} data-lifetime-from={product}>
                        <span className="pr-life-from-name">
                          <Icon name={PRODUCT[product].icon} size={15} />
                          {names[product]}
                        </span>
                        <span className="pr-life-from-price">
                          <span>{m.from}</span>
                          <b>
                            <Price money={lifetimeFrom[product]!.money} lang={lang} />
                          </b>
                        </span>
                      </li>
                    ) : null,
                  )}
                </ul>
                {period !== "lifetime" ? (
                  <Link href={`${lp("/pricing")}?period=lifetime#plans`} scroll={false} className="pr-life-see">
                    <Icon name="diamond" size={17} filled />
                    {m.lifetimeSee}
                  </Link>
                ) : null}
              </div>
              {period === "lifetime" ? (
                <div className="pr-life-covers" data-lifetime-note="">
                  <strong>{pl.lifetimeNoteTitle}</strong>
                  <span>{lifetimeNoteOf(extras?.value, lang) ?? pl.lifetimeNote}</span>
                </div>
              ) : null}
            </div>
          </section>
        </div>
      ) : null}

      {/* 103R Yallapp Studio's own plans; 146 for the same periods; 154 on a night band. */}
      <section id="studio" aria-labelledby="studio-title" className="pr-night-band" data-product-plans="studio">
        <div className="pr-wrap">
          <div className="pr-sec-head">
            <div>
              <span className="pr-kicker">
                {open ? <span className="pr-n">01</span> : null}
                {s.studio}
              </span>
              <h2 id="studio-title">{w("studioTitle")}</h2>
              <p>{w("studioText")}</p>
            </div>
            {open || !studioPlans.length ? (
              <Link href={lp("/yallapp-studio")} className="pr-lnk-u">
                {w("studioLink")}
              </Link>
            ) : (
              <a href="#compare" className="pr-lnk-u">
                {w("compareLink")}
              </a>
            )}
          </div>
          <StudioPlanCards plans={studioPlans} view={view} lang={lang} period={shownPeriod} contact={contact} label={s.plansTitle} trial={trial} />
          {/* 320 How the free trial works, near each product's plans that start with it. */}
          <TrialNote trial={trial} plans={studioPlans} view={view} lang={lang} period={shownPeriod} className="pr-notes pr-trial-note" />
          {/* 323 The notes on every plan, here while these are the page's only ones. */}
          {open ? null : notes}
        </div>
      </section>
      {/* 103R The regular apps' plans, by day. */}
      {open ? (
        <section id="regular" aria-labelledby="regular-title" className="pr-day" data-product-plans="regular">
          <div className="pr-wrap">
            <div className="pr-sec-head">
              <div>
                <span className="pr-kicker">
                  <span className="pr-n">02</span>
                  {m.appName}
                </span>
                <h2 id="regular-title">{w("regularTitle")}</h2>
                <p>{w("regularText")}</p>
              </div>
              <a href="#compare" className="pr-lnk-u">
                {w("compareLink")}
              </a>
            </div>
            <RegularPlanCards plans={plans} view={view} lang={lang} period={shownPeriod} trial={trial} />
            <TrialNote trial={trial} plans={plans} view={view} lang={lang} period={shownPeriod} className="pr-notes pr-trial-note" />
            <p className="pr-notes pr-studio-apart">
              <Icon name="dashboard_customize" size={18} />
              <span>{richText(s.pricingStudio, { link: (chunk) => <a href="#studio">{chunk}</a> })}</span>
            </p>
            {notes}
          </div>
        </section>
      ) : null}
    </section>
  );
}

/** 146 Each product in detail, with real screens of apps made with it; 154 Studio's with its real editor, and every kind of app each makes. */
export async function PricingAbout({ lang, w }: PageSectionProps) {
  const { open, m: texts } = await siteTexts(lang);
  const { studio: s, plans: pl, pricing: m, home: h } = texts;
  const lp = (path: string) => localePath(lang, path);
  const names: Record<Product, string> = { regular: m.appName, studio: s.studio };
  return (
    <section id="about" aria-labelledby="about-title" className="pr-wrap pr-about">
      <div className="pr-sec-title">
        <h2 id="about-title">{w("title")}</h2>
        <p>{w("text")}</p>
      </div>
      <div className={`pr-about-grid${open ? "" : " is-one"}`}>
        <ProductDetail
          product="studio"
          lang={lang}
          name={names.studio}
          intro={w("studioIntro")}
          get={
            <>
              <span className="pr-about-sub">{s.everyPlan}</span>
              <CheckList items={[s.base1, s.base2, s.base3, s.base4, s.base5, s.base6, s.base7, s.base8]} />
              <div className="pr-choices" data-studio-choices="">
                <h4>{s.byPlan}</h4>
                <ul>
                  {studioPlanChoices(lang).map((choice) => (
                    <li key={choice.label}>
                      <Icon name={choice.icon} size={17} />
                      {choice.label}
                    </li>
                  ))}
                </ul>
              </div>
            </>
          }
          steps={[m.studioStep1, m.studioStep2, m.studioStep3]}
          suits={w("studioSuits")}
          chips={kindChips(lang, "studio")}
          links={
            <>
              <MoreLink href={lp("/yallapp-studio")}>{s.homeLink}</MoreLink>
              <MoreLink href={lp("/demo/studio")}>{s.seeDemo}</MoreLink>
            </>
          }
        />
        {open ? (
          <ProductDetail
            product="regular"
            lang={lang}
            name={names.regular}
            intro={w("appIntro")}
            get={<CheckList items={[m.appGet1, m.appGet2, m.appGet3, m.appGet4, m.appGet5, pl.weePublishPlayApple]} />}
            steps={[m.appStep1, m.appStep2, m.appStep3]}
            suits={w("appSuits")}
            chips={kindChips(lang, "regular")}
            links={
              <>
                <MoreLink href={lp("/how-it-works")}>{h.howInDetail}</MoreLink>
                <MoreLink href={lp("/demo")}>{h.tryDemo}</MoreLink>
              </>
            }
          />
        ) : null}
      </div>
    </section>
  );
}

/** Every feature and limit of these plans, side by side. */
function PlansTable({ plans, rows, lang }: { plans: PlanInfo[]; rows: ComparisonRow[]; lang: Lang }) {
  const m = messagesFor(lang).pricing;
  return (
    <div className="pr-ct-wrap" data-pricing-table="">
      <table className="pr-ct">
        <caption className="sr-only">{m.caption}</caption>
        <thead>
          <tr>
            <th scope="col">{m.whatYouGet}</th>
            {plans.map((plan) => (
              <th key={plan.id} scope="col" className={plan.featured ? "is-feat" : undefined}>
                <bdi>{plan.name}</bdi>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.label}>
              <th scope="row">{row.store ? <StoreName id={row.store} /> : row.label}</th>
              {plans.map((plan) => (
                <td key={plan.id} className={plan.featured ? "is-feat" : undefined}>
                  <Cell value={row.values[plan.id] ?? false} plan={plan.name} lang={lang} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** 103R How the two differ; 146 then every feature of the app's plans, folded so the page stays short. */
export async function PricingDifferences({ lang, w, params }: PageSectionProps) {
  const { open, plans, studioPlans, rows } = await pricingData(lang, askedPeriod(params));
  const { studio: s, pricing: m } = (await siteTexts(lang)).m;
  const lp = (path: string) => localePath(lang, path);
  const strong = { b: (chunk: string) => <strong>{chunk}</strong> };
  const table = <PlansTable plans={open ? plans : studioPlans} rows={rows} lang={lang} />;
  const notes = (
    <div className="pr-ct-notes">
      <p>{richText(m.users, strong)}</p>
      <p>{richText(m.platforms, strong)}</p>
      <p>{richText(m.changing, strong)}</p>
      <p>{richText(m.stores, strong)}</p>
    </div>
  );
  const links = (
    <div className="pr-diff-links">
      <MoreLink href={lp("/yallapp-studio")}>{s.homeLink}</MoreLink>
      <MoreLink href={lp("/compare")}>{COMPARE_TEXT[lang].title}</MoreLink>
    </div>
  );
  // 323 One product: its plans side by side, open (with none offered yet there is nothing to compare).
  if (!open) {
    return studioPlans.length ? (
      <section id="differences" aria-labelledby="compare" className="pr-wrap pr-diff" data-compare-all="">
        <div className="pr-sec-title">
          <h2 id="compare">{w("compareTitle")}</h2>
          <p>{w("compareText")}</p>
        </div>
        {table}
        {notes}
        {links}
      </section>
    ) : null;
  }
  return (
    <section id="differences" aria-labelledby="differences-title" className="pr-wrap pr-diff">
      <div className="pr-sec-title">
        <h2 id="differences-title">{w("title")}</h2>
        <p>{w("text")}</p>
      </div>
      <Versus lang={lang} />
      <details id="compare" className="pr-fold" data-compare-all="">
        <summary>
          <Icon name="compare" size={24} className="pr-fold-ico" />
          <span className="pr-fold-t">
            <b>{w("compareTitle")}</b>
            <span>{w("compareText")}</span>
          </span>
          <Icon name="expand_more" size={22} className="pr-chev" />
        </summary>
        <div className="pr-fold-body">
          {table}
          {notes}
        </div>
      </details>
      {links}
    </section>
  );
}

/** 299.18 What people ask before they pay: the FAQ's own questions and answers, by their English question. */
const MONEY_QUESTIONS = [
  { id: "pay", field: "qPay", question: "How do I pay?" },
  { id: "ends", field: "qEnds", question: "What happens when my plan ends?" },
  { id: "cancel", field: "qCancel", question: "Can I cancel?" },
];

/**
 * 154 A few questions, answered with the page's own notes; lifetime's when a
 * plan is sold for life. 299.18 First how to pay, what happens when a plan
 * ends (it renews, or the app is paused) and how to cancel: nothing on the
 * page said it. 320 After paying, the free trial's, while there is one; and
 * PayPal named only while plans can be paid with it.
 */
export async function PricingFaq({ lang, w, params }: PageSectionProps) {
  const [{ open, contact, extras, lifetime, trial }, paypal] = await Promise.all([pricingData(lang, askedPeriod(params)), sitePaypal()]);
  const m = messagesFor(lang).pricing;
  const pl = messagesFor(lang).plans;
  const lp = (path: string) => localePath(lang, path);
  const strong = { b: (chunk: string) => <strong>{chunk}</strong> };
  const refund = (chunk: string) => <Link href={lp("/refund")}>{chunk}</Link>;
  const money = MONEY_QUESTIONS.flatMap(({ id, field, question }) => {
    const written = faqAnswer(lang, question);
    const answer = written === null || open ? written : studioOnlyContent("faq", lang, { answer: written }).answer!;
    return answer ? [{ id, q: w(field), a: <MarkdownBlocks blocks={parseMarkdown(withPaypal(lang, answer, paypal))} lang={lang} /> }] : [];
  });
  if (trial) {
    const answer = <MarkdownBlocks blocks={parseMarkdown(trialQuestion(lang, trial).a)} lang={lang} />;
    money.splice(money.findIndex((item) => item.id === "pay") + 1, 0, { id: "trial", q: w("qTrial"), a: answer });
  }
  const note = (chunk: ReactNode) => <p>{chunk}</p>;
  const faq: { id: string; q: ReactNode; a: ReactNode }[] = [
    ...money,
    ...(lifetime ? [{ id: "lifetime", q: w("qLifetime"), a: note(lifetimeNoteOf(extras?.value, lang) ?? pl.lifetimeNote) }] : []),
    { id: "change", q: w("qChange"), a: note(answerOf(lang, m.changing, strong)) },
    { id: "fees", q: w("qFees"), a: note(richText(m.fees, { link: refund })) },
    { id: "users", q: w("qUsers"), a: note(answerOf(lang, m.users, strong)) },
  ];
  return (
    <section aria-labelledby="pricing-faq-title" className="pr-wrap pr-faq" data-pricing-faq="">
      <div className="pr-faq-side">
        <span className="pr-eyebrow is-day">{w("eyebrow")}</span>
        <h2 id="pricing-faq-title">{w("title")}</h2>
        <WhatsAppLink lines={contact.lines} className="pr-faq-wa">
          <WhatsAppMark size={18} />
          {w("whatsapp")}
        </WhatsAppLink>
      </div>
      <div>
        {faq.map((item, at) => (
          <details key={item.id} className="pr-qa" data-faq={item.id} open={at === 0}>
            <summary>
              <span>{item.q}</span>
              <Icon name="expand_more" size={22} />
            </summary>
            {item.a}
          </details>
        ))}
      </div>
    </section>
  );
}

/** 154 The closing band in the night, centred, WhatsApp first. */
export function PricingContact({ lang, w }: PageSectionProps) {
  return <ContactBand lang={lang} look="glow" words={{ title: w("title"), text: w("text") }} />;
}

/** 281 The pricing page's sections by the editor's widget (lib/site-editor/marketing.ts), in the page's order. */
export const PRICING_SECTION_COMPONENTS: Record<string, PageSection> = {
  pricingHero: PricingHero,
  pricingPlans: PricingPlans,
  pricingAbout: PricingAbout,
  pricingDifferences: PricingDifferences,
  pricingFaq: PricingFaq,
  pricingContact: PricingContact,
};

/** The pricing page's built-in texts in a language, by widget and field: Admin › Website content's (with its translations) and the site's own words. */
export async function pricingWords(lang: Lang): Promise<Record<string, Record<string, string>>> {
  const [text, band, { m: all }] = await Promise.all([getSiteContent("pricing", lang), getSiteContent("contact-band", lang), siteTexts(lang)]);
  const m = all.pricing;
  const s = all.studio;
  return {
    pricingHero: {
      eyebrow: text.eyebrow ?? "",
      title: text.title ?? "",
      intro: text.intro ?? "",
      studioWho: m.studioWho,
      studioTag: m.studioTag,
      appWho: m.appWho,
      appTag: all.plans.androidIos,
      seePlans: m.seePlans,
      howItWorks: m.howItWorks,
    },
    pricingPlans: { periodHint: m.periodHint, studioTitle: s.plansTitle, studioText: s.plansText, studioLink: s.homeLink, regularTitle: s.pricingRegular, regularText: s.pricingRegularText, compareLink: m.compareTitle },
    pricingAbout: { title: m.aboutTitle, text: m.aboutText, studioIntro: s.intro, studioSuits: m.studioWhoText, appIntro: m.appIntro, appSuits: m.appWhoText },
    pricingDifferences: { title: s.diffTitle, text: s.diffText, compareTitle: m.compareTitle, compareText: m.compareAllText },
    pricingFaq: { eyebrow: all.nav.faq, title: all.nav.faqText, whatsapp: all.common.talkWhatsApp, qPay: m.faqPay, qTrial: TRIAL_WORDS[lang].question, qEnds: m.faqEnds, qCancel: m.faqCancel, qLifetime: m.faqLifetime, qChange: m.faqChange, qFees: m.faqFees, qUsers: m.faqUsers },
    pricingContact: { title: band.title ?? "", text: band.text ?? "" },
  };
}
