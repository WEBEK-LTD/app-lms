import type { DashKey } from "@/i18n/dashboard";
import { plansIn } from "../../../marketing-lang";
import { clientBrand } from "../../../agencies/brand";
import { ourPagesFor, type OurPages } from "../../../agencies/support";
import { appLabel } from "../../../app/label";
import type { ClientContext } from "../../../auth/session";
import { currentPlanId } from "../../../billing/plan-change";
import { trialHolds } from "../../../billing/trial";
import type { License } from "../../../data/types";
import { appPlan, effectivePlans } from "../../../entitlements";
import type { FormState } from "../../../forms";
import { appState, type AccountState } from "../../../license/status";
import type { Plan, PlanInfo } from "../../../plans";
import type { SampleList } from "../../../samples/lists";
import { wordsOnly } from "../build";
import { clientContextOf, redirectedTo } from "../run";
import type { Content, Fact, Line, Runs, Section, Status, To, Tone } from "../types";

/** 326 What the pages of "Publishing" and "Your account" share in Yallapp Business. */

/** The dashboard's own tones (components/studio-page KitStatus) as the phone's. */
export const toneOf = (tone: "success" | "warn" | "danger" | "info" | "neutral" | "accent"): Tone => (tone === "success" ? "good" : tone === "danger" ? "bad" : tone === "accent" ? "info" : tone);
export const pill = (label: string, tone: Parameters<typeof toneOf>[0]): Status => ({ label, tone: toneOf(tone) });

/** A dictionary text whose page marks words in it, as plain words. */
export const words = (c: Content, key: DashKey, values?: Record<string, string | number>): string => wordsOnly(c.t(key, values));

/** The words the page's text makes a link of: the name of what the link opens. */
export const marked = (c: Content, key: DashKey): string => /<link>(.*?)<\/link>/.exec(c.t(key))?.[1] ?? words(c, key);

export const appName = (c: Content): string => (appLabel(c.app) === "Untitled app" ? c.k("Untitled app") : appLabel(c.app));

/** Something to know, in its colour. */
export const note = (text: string, tone: Tone = "info", title: string | null = null): Section => ({ title, text, tone });

/** Steps to follow, numbered. */
export const steps = (title: string | null, list: string[]): Section => ({ title, lines: list.map((text, i) => ({ title: `${i + 1}. ${text}` })) });

/** A public page or a store's own page: the address is what opens. */
export const linkTo = (label: string, href: string | null | undefined): Fact | null => (href ? { label, value: href, kind: "link" } : null);

export interface Standing {
  context: ClientContext;
  /** Read again: a button may have just changed it. */
  license: License | null;
  state: AccountState;
  plans: Record<Plan, PlanInfo>;
  plan: Plan | null;
  /** What the plan includes now. */
  info: PlanInfo | null;
  /** 320 The plan's free trial keeps the app from the stores. */
  held: boolean;
}

/** The app's plan as it is now, as the dashboard's pages read it. */
export async function standingOf(c: Content): Promise<Standing> {
  const license = await c.store.getLicenseForApp(c.app.clientId, c.app.id);
  const plans = plansIn(c.lang, await effectivePlans(c.store));
  const state = appState(c.owner.client, license, c.now);
  const plan = license ? currentPlanId(license, c.now) : null;
  return { context: { ...clientContextOf(c.owner, c.app), license, state }, license, state, plans, plan, info: plan ? plans[plan] : null, held: state === "active" && (await trialHolds(c.store, c.app)) };
}

/** What the app may use: its plan with its add-ons. */
export const planWithAddons = (c: Content, s: Standing): Promise<PlanInfo | null> => appPlan(c.store, s.license, c.now);

/** Our own website's public pages: none for a white-labelled agency's client. */
export const ourPagesOf = async (c: Content): Promise<OurPages> => {
  const pages = ourPagesFor(c.lang, (await clientBrand(c.store, c.owner.client)) !== null);
  return (path) => {
    const at = pages(path);
    return at ? c.link(at) : null;
  };
};

/** Where the phone has each page of the dashboard that these pages lead to. */
const PLACES: [RegExp, To][] = [
  [/^\/dashboard\/setup\?step=website/, { collection: "app-source" }],
  [/^\/dashboard\/setup\?step=branding/, { collection: "app-identity" }],
  [/^\/dashboard\/setup\?step=listing/, { collection: "store-listing" }],
  [/^\/dashboard\/setup\?step=publishing/, { collection: "store-accounts" }],
  [/^\/dashboard\/setup$/, { collection: "store-listing" }],
  [/^\/dashboard\/app-sign-in/, { collection: "app-sign-in" }],
  [/^\/dashboard\/integrations/, { collection: "app-integrations" }],
  [/^\/dashboard\/publishing#h-review/, { collection: "store-review" }],
  [/^\/dashboard\/publishing\/more-stores/, { collection: "more-stores" }],
  [/^\/dashboard\/publishing\/links/, { collection: "app-links" }],
  [/^\/dashboard\/publishing/, { collection: "store-checklist" }],
  [/^#h-listing/, { collection: "store-checklist" }],
  [/^\/dashboard\/builds/, { collection: "app-builds" }],
  [/^\/dashboard\/stability/, { collection: "app-stability" }],
  [/^\/dashboard\/(?:license)/, { collection: "your-plan" }],
  [/^\/dashboard\/yalla/, { collection: "your-yalla" }],
  [/^\/dashboard\/account/, { collection: "account-details" }],
];

/** The phone's page of a dashboard address; none when it has none of its own. */
export const placeOf = (href: string | null | undefined): To | undefined => (href ? PLACES.find(([at]) => at.test(href))?.[1] : undefined);

/** Where a list with sample entries is, on the phone. */
export const SAMPLES_AT: Record<SampleList, string | null> = {
  teachers: "teachers",
  courses: "courses",
  products: "products",
  services: "services",
  staff: "team",
  listings: "listings",
  articles: "articles",
  events: "events",
  campaigns: "campaigns",
  delivery_services: "delivery-services",
  restaurants: "restaurants",
  vehicle_types: "vehicle-types",
  school: "school-people",
  school_news: "school-news",
  hotels: "hotels",
  flights: "flights",
  showroom_cars: "vehicles",
  // The real estate office has screens of its own on the phone.
  realty_projects: null,
  // 331 As the home services company's.
  home_services: null,
};

/** A way out of the page, not an end of what was asked (run.ts answers those). */
const REFUSED = /[?&](?:denied|error|refused|failed)=|[?&]archived=1|^\/(?:sign-in|pending)$/;

/** A dashboard's action that ends by going to a page which says what was done: the phone says it instead. */
export const says =
  (action: Runs, said: (to: string, c: Parameters<Runs>[1]) => FormState | null | Promise<FormState | null>): Runs =>
  async (data, who) => {
    try {
      return await action(data, who);
    } catch (error) {
      const to = redirectedTo(error);
      const answer = to === null || REFUSED.test(to) ? null : await said(to, who);
      if (!answer) throw error;
      return answer;
    }
  };

/** A value of the page an action went to. */
export const inQuery = (to: string, name: string): string | null => new URL(to, "https://x.invalid").searchParams.get(name);

export const line = (title: string, detail?: string | null, more: Partial<Line> = {}): Line => ({ title, ...(detail ? { detail } : {}), ...more });
