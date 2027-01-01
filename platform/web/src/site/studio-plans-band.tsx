import type { ReactNode } from "react";
import Link from "next/link";
import { Icon } from "@/components/icon";
import type { IconName } from "@/components/icon-names";
import { CurrencyNote } from "@/components/plan-cards";
import type { Contact } from "@/lib/contact";
import type { PlanInfo, PriceView } from "@/lib/plans";
import type { SiteTrial } from "@/lib/site-trial";
import { messagesFor, type Lang } from "@/i18n";
import { localePath } from "@/i18n/paths";
import { StudioPlanCards, type PlanMark } from "./pricing-cards";
import { TrialNote } from "./trial";
import "./pricing.css";

/**
 * 205 The owner: the home page's Studio plans looked bad ("كل الي طلبته
 * تغيير الشكل"): long cards, every line listed, the button's words on two
 * lines. The pricing page's night band instead (154, chosen by the owner):
 * compact cards, the first lines and the rest folded under "See everything
 * (+N)", the featured plan marked, then what every Studio plan has beside
 * them. Each plan's own main price (the home page has no period picker).
 *
 * 217 The same band on Yallapp Studio's page and its stories (the owner: the
 * stories' plans "look bad"): `id` keeps each page's anchor (the story's
 * Hero links to `#plans`), `head` and `link` the page's own words and link.
 */
export function StudioPlansBand({
  lang,
  plans,
  view,
  contact,
  id = "studio-plans",
  head,
  link,
  notes,
  mark,
  label,
  trial = null,
}: {
  lang: Lang;
  plans: PlanInfo[];
  view: PriceView;
  contact: Contact;
  /** The section's anchor: `studio-plans` on the home page, `plans` on Studio's page and its stories. */
  id?: string;
  /** The heading's words; the home page's when left out. */
  head?: { title: ReactNode; text: ReactNode };
  /** The link beside the heading; to Yallapp Studio's page when left out. */
  link?: { href: string; label: ReactNode };
  /** 299.10 Lines over the cards (`BandNote`): on a story which plan its app needs, and that a plan is chosen when publishing. */
  notes?: ReactNode;
  /** 299.10 The plan a story's app needs, marked. */
  mark?: PlanMark;
  /** 323 What the list of plans is called, as the page says it now. */
  label?: string;
  /** 320 The free trial of an account's first plan, while there is one (lib/site-trial.ts). */
  trial?: SiteTrial | null;
}) {
  const s = messagesFor(lang).studio;
  const titleId = `${id}-title`;
  return (
    <section id={id} aria-labelledby={titleId} className="pr-night-band" data-studio-plans-band={id}>
      <div className="pr-wrap">
        <div className="pr-sec-head">
          <div>
            <span className="pr-kicker">{s.studio}</span>
            <h2 id={titleId}>{head?.title ?? s.plansTitle}</h2>
            <p>{head?.text ?? s.plansText}</p>
          </div>
          <Link href={link?.href ?? localePath(lang, "/yallapp-studio")} className="pr-lnk-u">
            {link?.label ?? s.homeLink}
          </Link>
        </div>
        {notes ? <div className="pr-band-notes">{notes}</div> : null}
        <StudioPlanCards plans={plans} view={view} lang={lang} period={null} contact={contact} mark={mark} label={label} trial={trial} />
        {plans.length ? (
          <div className="pr-notes" data-currency-note="">
            <TrialNote trial={trial} plans={plans} view={view} lang={lang} className="pr-trial-note" />
            <CurrencyNote lang={lang} />
          </div>
        ) : null}
      </div>
    </section>
  );
}

/** 299.10 A line over the plan cards; `strong`: the answer to which plan. */
export function BandNote({ icon, strong = false, children }: { icon: IconName; strong?: boolean; children: ReactNode }) {
  return (
    <p className={strong ? "is-strong" : undefined}>
      <Icon name={icon} size={strong ? 24 : 20} />
      <span>{children}</span>
    </p>
  );
}
