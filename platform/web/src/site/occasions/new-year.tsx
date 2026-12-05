import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { AccountLink } from "@/components/account-link";
import { PhoneFrame } from "@/components/device-frame";
import { Icon } from "@/components/icon";
import type { IconName } from "@/components/icon-names";
import { JsonLdScript } from "@/components/json-ld";
import { ContactBand } from "@/components/marketing";
import { planLimitLinesFor, planStoresLineFor } from "@/components/plan-cards";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { newYearCopyFor } from "@/content/occasions";
import { visitorPriceView } from "@/lib/billing/display";
import { formatMoney } from "@/lib/billing/prices";
import { getStore } from "@/lib/data";
import type { OccasionRecord } from "@/lib/data/types";
import { effectivePlans } from "@/lib/entitlements";
import { planFor, screenAltFor } from "@/lib/marketing-lang";
import { hasFeature, planOffered, type PlanInfo, type SupportLevel } from "@/lib/plans";
import { breadcrumbLd, faqLd, siteMetadata, siteUrl, type JsonLd } from "@/lib/seo";
import { yallappBilling } from "@/lib/settings/platform";
import { formatMessage, messagesFor, type Lang } from "@/i18n";
import { localePath } from "@/i18n/paths";
import { CopyCode, NewYearCountdown } from "./new-year-client";
import { newYearOccasion } from "./new-year-load";
import { bundleCheckoutPath, bundlePrices, bundleSaved, newYearValues, type BundlePrice } from "./new-year-offer";
import { NEW_YEAR_PATH, type NewYearText } from "./new-year-types";
import { occasionView, percentText, type OccasionView } from "./offer";
import { HERO_SCREENS } from "./shape";
import "./new-year.css";

/**
 * 253 New Year's page, /new-year in every language: one bundle on Yallapp
 * Studio's plan the team named Business (Admin › Occasions keeps which),
 * its yearly price with one code and its lifetime price with another, and
 * a website built for the buyer in partnership with webek.org. A calendar
 * page with the offer's last day and a countdown to its last second
 * (23:59:59 in Istanbul), the bundle's four parts, the two choices at the
 * prices the payment form charges (./new-year-offer.ts), the steps, the
 * terms and the questions. Before the team turns it on, or once it is over,
 * the page still explains the bundle, without prices, codes or countdown.
 * Flat colours of the site's design kit (globals.css), Material Symbols
 * Rounded and real screens of apps designed in Studio (public/screens).
 */

type Fill = (text: string, extra?: Record<string, string>) => string;

interface NewYearData {
  occasion: OccasionRecord;
  plan: PlanInfo | null;
  planName: string;
  prices: BundlePrice[];
}

function filler(lang: Lang, occasion: OccasionRecord, planName: string): Fill {
  const values = newYearValues(lang, occasion, planName);
  return (text, extra = {}) => formatMessage(lang, text, { ...values, ...extra });
}

/** The page's questions and answers (and its FAQPage data); once it's over, the ones naming a code are left out. */
export function newYearFaq(lang: Lang, occasion: OccasionRecord, planName: string, on = true): { q: string; a: string }[] {
  const t = newYearCopyFor(lang);
  const fill = filler(lang, occasion, planName);
  return t.faq.items.filter((item) => on || !/\{code(Yearly|Lifetime)\}/.test(`${item.q} ${item.a}`)).map((item) => ({ q: fill(item.q), a: fill(item.a) }));
}

export async function newYearMetadata(lang: Lang, now: Date = new Date()): Promise<Metadata> {
  const { occasion, planName } = await newYearOccasion(now);
  const view = occasionView(occasion, now);
  const t = newYearCopyFor(lang);
  const fill = filler(lang, occasion, planName);
  return siteMetadata(lang, {
    title: fill(view.on ? t.meta.title : t.meta.titleOver),
    description: fill(view.on ? t.meta.description : t.meta.descriptionOver),
    path: NEW_YEAR_PATH,
    image: `${NEW_YEAR_PATH}/opengraph-image`,
  });
}

/** One schema.org Offer per choice while the offer is on, at its price with the code; none once it's over. */
export function newYearOfferLd(base: string, lang: Lang, view: OccasionView, planName: string, prices: BundlePrice[]): JsonLd[] {
  if (!view.on) return [];
  const t = newYearCopyFor(lang);
  const fill = filler(lang, view.occasion, planName);
  return prices.map((p) => ({
    "@context": "https://schema.org",
    "@type": "Offer",
    url: `${base}${localePath(lang, NEW_YEAR_PATH)}`,
    name: `Yallapp Studio ${planName}: ${p.key === "12" ? t.choices.yearly : t.choices.lifetime}`,
    description: fill(t.meta.description),
    category: "subscription",
    price: (p.offer.cents / 100).toFixed(2),
    priceCurrency: p.offer.currency,
    validFrom: view.start.toISOString(),
    validThrough: view.end.toISOString(),
    priceValidUntil: view.occasion.endsOn,
    availability: view.state === "live" ? "https://schema.org/InStock" : "https://schema.org/PreOrder",
    seller: { "@id": `${base}/#organization` },
    itemOffered: { "@type": "Service", name: `Yallapp Studio ${planName}`, serviceType: "Mobile app builder subscription" },
  }));
}

function Phone({ screen, alt, className = "", priority = false }: { screen: (typeof HERO_SCREENS)[number]; alt: string; className?: string; priority?: boolean }) {
  return (
    <div className={`ny-phone ${className}`}>
      <PhoneFrame className="w-full" data-screen={screen}>
        <Image src={`/screens/${screen}.png`} alt={alt} fill sizes="(max-width: 640px) 34vw, 200px" priority={priority} className="object-cover object-top" />
      </PhoneFrame>
    </div>
  );
}

/** The calendar's page for the offer's last day, in the page's language. */
function CalendarPage({ lang, t, endsOn }: { lang: Lang; t: NewYearText; endsOn: string }) {
  const day = new Date(`${endsOn}T12:00:00Z`);
  const locale = lang === "en" ? "en-GB" : lang === "ar" ? "ar-EG-u-nu-latn" : "tr-TR";
  const month = new Intl.DateTimeFormat(locale, { month: "long", timeZone: "UTC" }).format(day);
  const weekday = new Intl.DateTimeFormat(locale, { weekday: "long", timeZone: "UTC" }).format(day);
  return (
    <figure className="ny-calendar" aria-label={`${t.hero.lastDay}: ${day.getUTCDate()} ${month} ${day.getUTCFullYear()}`}>
      <span aria-hidden="true" className="ny-calendar-rings">
        <span />
        <span />
      </span>
      <span className="ny-calendar-top">{t.hero.lastDay}</span>
      <span className="ny-calendar-day" dir="ltr">
        {day.getUTCDate()}
      </span>
      <span className="ny-calendar-month">
        {month} <span dir="ltr">{day.getUTCFullYear()}</span>
      </span>
      <span className="ny-calendar-weekday">{weekday}</span>
      <figcaption className="ny-calendar-foot">
        <Icon name="schedule" size={18} />
        {t.hero.endsAt}
      </figcaption>
    </figure>
  );
}

function Hero({ lang, t, view, fill, serverNow }: { lang: Lang; t: NewYearText; view: OccasionView; fill: Fill; serverNow: Date }) {
  const live = view.state === "live";
  const title = live || view.state === "upcoming" ? fill(t.hero.title) : view.state === "ended" ? t.hero.overTitle : t.hero.offTitle;
  const lead = live || view.state === "upcoming" ? fill(t.hero.lead) : fill(view.state === "ended" ? t.hero.overText : t.hero.offText);
  return (
    <section className="ny-hero" aria-labelledby="ny-title" data-occasion-state={view.state}>
      <span aria-hidden="true" className="ny-hero-year" dir="ltr" data-bleed="">
        {view.occasion.endsOn.slice(0, 4)}
      </span>
      <div className="ny-wrap ny-hero-grid">
        <div className="ny-hero-copy">
          <span className="ny-pill">
            <Icon name="celebration" size={18} />
            {fill(t.hero.eyebrow)}
          </span>
          <h1 id="ny-title" className="ny-h1">
            {title}
          </h1>
          <p className="ny-lead">{lead}</p>
          <div className="ny-cta-row">
            {view.on ? (
              <a href="#choices" className="ny-btn ny-btn-ember">
                {t.hero.seeChoices}
                <Icon name="arrow_downward" size={20} />
              </a>
            ) : null}
            <Link href={`${localePath(lang, "/pricing")}#studio`} className={`ny-btn ${view.on ? "ny-btn-ghost" : "ny-btn-ember"}`}>
              {t.hero.seePricing}
              <Icon name="arrow_forward" size={20} />
            </Link>
          </div>
        </div>
        {view.on ? (
          <div className="ny-hero-side">
            <CalendarPage lang={lang} t={t} endsOn={view.occasion.endsOn} />
            {live ? (
              <NewYearCountdown
                lang={lang}
                to={new Date(view.end.getTime() + 1).toISOString()}
                serverNow={serverNow.toISOString()}
                words={{ heading: t.countdown.endsIn, days: t.countdown.days, hours: t.countdown.hours, minutes: t.countdown.minutes, seconds: t.countdown.seconds, label: t.countdown.label }}
              />
            ) : null}
          </div>
        ) : null}
      </div>
    </section>
  );
}

function SectionHead({ id, eyebrow, title, text }: { id: string; eyebrow?: string; title: string; text?: string }) {
  return (
    <div className="ny-head">
      {eyebrow ? <span className="ny-eyebrow">{eyebrow}</span> : null}
      <h2 id={id} className="ny-h2">
        {title}
      </h2>
      {text ? <p className="ny-sub">{text}</p> : null}
    </div>
  );
}

const SUPPORT_KEY: Record<SupportLevel, "supportEmail" | "supportWhatsapp" | "supportPriority" | "supportDedicated"> = {
  email: "supportEmail",
  whatsapp: "supportWhatsapp",
  priority: "supportPriority",
  dedicated: "supportDedicated",
};

function Part({ icon, title, text, items, className = "", badge, children }: { icon: IconName; title: string; text: string; items?: { icon: IconName; text: string }[]; className?: string; badge?: string; children?: React.ReactNode }) {
  return (
    <li className={`ny-part ${className}`}>
      <span className="ny-part-icon">
        <Icon name={icon} size={26} />
      </span>
      {badge ? <span className="ny-badge">{badge}</span> : null}
      <h3>{title}</h3>
      <p>{text}</p>
      {items?.length ? (
        <ul className="ny-part-items">
          {items.map((item) => (
            <li key={item.text}>
              <Icon name={item.icon} size={18} />
              {item.text}
            </li>
          ))}
        </ul>
      ) : null}
      {children}
    </li>
  );
}

function Bundle({ lang, t, fill, plan }: { lang: Lang; t: NewYearText; fill: Fill; plan: PlanInfo | null }) {
  const alt = screenAltFor(lang);
  const b = t.bundle;
  // What the plan really has, as the team set it (Admin › Plans): its highlights and limits, Yalla's products only when it includes them.
  const appItems: { icon: IconName; text: string }[] = plan
    ? [
        { icon: "smartphone", text: hasFeature(plan, "ios") ? b.app.ios : b.app.android },
        ...planLimitLinesFor(lang, plan).filter((l) => l.icon !== "smartphone"),
        ...plan.highlights.slice(0, 4).map((text) => ({ icon: "check" as IconName, text })),
      ]
    : [];
  const yallaItems: { icon: IconName; text: string }[] = plan
    ? [
        ...(hasFeature(plan, "yalla_lms") ? [{ icon: "school" as IconName, text: b.yalla.lms }] : []),
        ...(hasFeature(plan, "yalla_theme") ? [{ icon: "palette" as IconName, text: b.yalla.theme }] : []),
        ...(hasFeature(plan, "yalla_exams") ? [{ icon: "quiz" as IconName, text: b.yalla.exams }] : []),
      ]
    : [];
  const support = plan ? messagesFor(lang).pricing[SUPPORT_KEY[plan.limits.support]] : null;
  const careItems: { icon: IconName; text: string }[] = [
    { icon: "rocket_launch", text: b.care.publish },
    ...(plan ? [{ icon: "storefront" as IconName, text: planStoresLineFor(lang, plan) }] : []),
    ...(yallaItems.length ? [{ icon: "sync" as IconName, text: b.care.updates }] : []),
    ...(support ? [{ icon: "support_agent" as IconName, text: formatMessage(lang, b.care.support, { support }) }] : []),
  ];
  return (
    <section className="ny-section" aria-labelledby="ny-bundle" id="bundle">
      <div className="ny-wrap">
        <SectionHead id="ny-bundle" eyebrow={b.eyebrow} title={fill(b.title)} text={fill(b.text)} />
        <div className="ny-bundle-grid">
          <figure className="ny-phones" aria-label={t.hero.screensNote}>
            <Phone screen={HERO_SCREENS[1]} alt={alt[HERO_SCREENS[1]]} className="ny-phone-side" />
            <Phone screen={HERO_SCREENS[0]} alt={alt[HERO_SCREENS[0]]} className="ny-phone-main" priority />
            <Phone screen={HERO_SCREENS[2]} alt={alt[HERO_SCREENS[2]]} className="ny-phone-side" />
            <figcaption>{t.hero.screensNote}</figcaption>
          </figure>
          <ol className="ny-parts">
            <Part icon="dashboard_customize" title={b.app.title} text={fill(b.app.text)} items={appItems} />
            {yallaItems.length ? <Part icon="school" title={b.yalla.title} text={fill(b.yalla.text)} items={yallaItems} /> : null}
            <Part icon="verified" title={b.care.title} text={b.care.text} items={careItems} />
            <Part icon="web" title={b.website.title} text={b.website.text} badge={b.website.badge} className="ny-part-website">
              <a href="#website" className="ny-part-link">
                {b.website.more}
                <Icon name="arrow_downward" size={18} />
              </a>
            </Part>
          </ol>
        </div>
      </div>
    </section>
  );
}

function Choices({ lang, t, fill, data, view }: { lang: Lang; t: NewYearText; fill: Fill; data: NewYearData; view: OccasionView }) {
  const c = t.choices;
  if (!view.on) return null;
  return (
    <section className="ny-section ny-choices-band" aria-labelledby="ny-choices" id="choices">
      <div className="ny-wrap">
        <SectionHead id="ny-choices" eyebrow={c.eyebrow} title={c.title} text={fill(c.text)} />
        {data.prices.length && data.plan ? (
          <ul className="ny-choices" data-choices={data.prices.map((p) => p.key).join(" ")}>
            {data.prices.map((p) => {
              const lifetime = p.key === "lifetime";
              const per = lifetime ? c.once : c.perYear;
              return (
                <li key={p.key} className={`ny-choice ${lifetime ? "ny-choice-lifetime" : ""}`} data-choice={p.key} data-offer-price={p.offer.cents} data-full-price={p.full.cents}>
                  <div className="ny-choice-top">
                    <h3>{lifetime ? c.lifetime : c.yearly}</h3>
                    <span className="ny-choice-off" dir="ltr">
                      −{percentText(lang, p.percent)}
                    </span>
                  </div>
                  <p className="ny-choice-note">{fill(lifetime ? c.lifetimeNote : c.yearlyNote)}</p>
                  <div className="ny-choice-price">
                    <span className="ny-choice-was">
                      <span className="sr-only">{c.was}: </span>
                      <s dir="ltr">{formatMoney(p.full)}</s> {per}
                    </span>
                    <span className="ny-choice-now">
                      <span className="sr-only">{c.now}: </span>
                      <span dir="ltr" className="ny-choice-amount">
                        {formatMoney(p.offer)}
                      </span>
                      <span className="ny-choice-per">{per}</span>
                    </span>
                    <span className="ny-choice-save">{formatMessage(lang, c.save, { amount: bundleSaved(p) })}</span>
                  </div>
                  <CopyCode code={p.code} label={c.code} copy={c.copy} copied={c.copied} />
                  {view.state === "live" ? (
                    <AccountLink
                      href={localePath(lang, "/sign-up")}
                      signedInHref={bundleCheckoutPath(data.plan!.id, p.key, p.code)}
                      signedIn={
                        <>
                          {c.get}
                          <Icon name="arrow_forward" size={20} />
                        </>
                      }
                      className={`ny-btn ${lifetime ? "ny-btn-ember" : "ny-btn-ink"} ny-choice-cta`}
                    >
                      {c.signUp}
                      <Icon name="arrow_forward" size={20} />
                    </AccountLink>
                  ) : null}
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="ny-none" data-no-choices="">
            {fill(c.none)}{" "}
            <Link href={`${localePath(lang, "/pricing")}#studio`}>{c.noneLink}</Link>
          </p>
        )}
        <p className="ny-note">{fill(c.signedOutNote)}</p>
      </div>
    </section>
  );
}

/** 253 One icon per item of each group of the website (new-year-<lang>.ts `website.groups`). */
export const WEBSITE_ICONS: IconName[][] = [
  ["public", "devices", "lock", "bolt"],
  ["palette", "search", "translate"],
  ["history", "shield", "language"],
  ["support_agent"],
];
const WEBSITE_GROUP_ICONS: IconName[] = ["public", "palette", "shield", "support_agent"];

/** 253 The website by webek.org: what it includes, grouped, then delivery, who contacts the client and how it renews. */
function Website({ t, fill }: { t: NewYearText; fill: Fill }) {
  const w = t.website;
  return (
    <section className="ny-section ny-website-band" aria-labelledby="ny-website" id="website">
      <div className="ny-wrap">
        <SectionHead id="ny-website" eyebrow={w.eyebrow} title={w.title} text={w.text} />
        <ul className="ny-website-groups">
          {w.groups.map((g, i) => (
            <li key={g.title} className="ny-website-group" data-website-group={i}>
              <h3>
                <Icon name={WEBSITE_GROUP_ICONS[i] ?? "check"} size={22} />
                {g.title}
              </h3>
              <ul>
                {g.items.map((item, j) => (
                  <li key={item}>
                    <Icon name={WEBSITE_ICONS[i]?.[j] ?? "check"} size={20} />
                    {fill(item)}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
        <ul className="ny-website-facts">
          <li data-website-delivery="">
            <Icon name="schedule" size={22} />
            {w.delivery}
          </li>
          <li data-website-contact="">
            <Icon name="chat" size={22} />
            {w.contact}
          </li>
          <li data-website-renewal="">
            <Icon name="sell" size={22} />
            {w.renewal}
          </li>
        </ul>
      </div>
    </section>
  );
}

const STEP_ICONS: IconName[] = ["account_circle", "dashboard_customize", "payments", "web"];
const TERM_ICONS: IconName[] = ["verified", "confirmation_number", "event_busy", "account_circle", "web", "payments"];

function Steps({ t }: { t: NewYearText }) {
  return (
    <section className="ny-section" aria-labelledby="ny-steps">
      <div className="ny-wrap">
        <SectionHead id="ny-steps" title={t.steps.title} />
        <ol className="ny-steps">
          {t.steps.items.map((s, i) => (
            <li key={s.title} className="ny-step">
              <span className="ny-step-no" dir="ltr">
                {String(i + 1).padStart(2, "0")}
              </span>
              <Icon name={STEP_ICONS[i] ?? "check"} size={24} />
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Terms({ t, fill }: { t: NewYearText; fill: Fill }) {
  return (
    <section className="ny-section ny-terms-band" aria-labelledby="ny-terms" id="terms">
      <div className="ny-wrap ny-narrow">
        <SectionHead id="ny-terms" title={t.terms.title} />
        <ul className="ny-terms">
          {t.terms.items.map((item, i) => (
            <li key={item}>
              <Icon name={TERM_ICONS[i] ?? "check"} size={20} />
              <span>{fill(item)}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Faq({ t, items }: { t: NewYearText; items: { q: string; a: string }[] }) {
  return (
    <section className="ny-section" aria-labelledby="ny-faq" id="faq">
      <div className="ny-wrap ny-narrow">
        <SectionHead id="ny-faq" title={t.faq.title} />
        <div className="ny-faq">
          {items.map((item) => (
            <details key={item.q} className="ny-faq-item">
              <summary>
                <h3>{item.q}</h3>
                <Icon name="expand_more" size={24} />
              </summary>
              <p>{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

function Final({ lang, t, view, fill }: { lang: Lang; t: NewYearText; view: OccasionView; fill: Fill }) {
  return (
    <section className="ny-final" aria-labelledby="ny-final">
      <div className="ny-wrap ny-final-body">
        <h2 id="ny-final" className="ny-h2">
          {fill(view.on ? t.final.title : t.final.titleOver)}
        </h2>
        <p className="ny-sub">{fill(view.on ? t.final.text : t.final.textOver)}</p>
        <div className="ny-cta-row ny-cta-center">
          {view.on ? (
            <a href="#choices" className="ny-btn ny-btn-ember">
              {t.hero.seeChoices}
              <Icon name="arrow_upward" size={20} />
            </a>
          ) : null}
          <Link href={`${localePath(lang, "/pricing")}#studio`} className="ny-btn ny-btn-ghost">
            {t.hero.seePricing}
          </Link>
        </div>
      </div>
    </section>
  );
}

/** What the page needs from the store, read once per request. */
async function pageData(lang: Lang, now: Date) {
  const store = await getStore();
  const [{ occasion, plan: planId, planName }, all, priceView, billing] = await Promise.all([newYearOccasion(now), effectivePlans(store), visitorPriceView(store), yallappBilling(store)]);
  // The plan as the website shows it (the team's switches applied, in the page's language); only while it is for sale.
  const plan = planId && planOffered(all[planId]) ? planFor(lang, all[planId]) : null;
  const prices = bundlePrices(plan, occasion, priceView, billing.planProvider);
  return { occasion, plan, planName: plan?.name ?? planName, prices };
}

export async function NewYearPage({ lang, now = new Date() }: { lang: Lang; now?: Date }) {
  const data = await pageData(lang, now);
  const view = occasionView(data.occasion, now);
  const t = newYearCopyFor(lang);
  const fill = filler(lang, data.occasion, data.planName);
  const faq = newYearFaq(lang, data.occasion, data.planName, view.on);
  const base = siteUrl();
  const inLang = lang === "en" ? undefined : lang;
  return (
    <div className="ny" data-occasion="new_year" data-ny="">
      <JsonLdScript
        data={[
          breadcrumbLd(base, [{ name: t.navName, path: NEW_YEAR_PATH }], inLang),
          faqLd(
            faq.map((f) => ({ question: f.q, answer: f.a })),
            inLang,
          ),
          ...newYearOfferLd(base, lang, view, data.planName, data.prices),
        ]}
      />
      <SiteHeader current="new-year" lang={lang} white={false} night />
      <main className="ny-main">
        <Hero lang={lang} t={t} view={view} fill={fill} serverNow={now} />
        <Choices lang={lang} t={t} fill={fill} data={data} view={view} />
        <Bundle lang={lang} t={t} fill={fill} plan={data.plan} />
        <Website t={t} fill={fill} />
        <Steps t={t} />
        <Terms t={t} fill={fill} />
        <Faq t={t} items={faq} />
        <Final lang={lang} t={t} view={view} fill={fill} />
        <ContactBand lang={lang} />
      </main>
      <SiteFooter full lang={lang} />
    </div>
  );
}
