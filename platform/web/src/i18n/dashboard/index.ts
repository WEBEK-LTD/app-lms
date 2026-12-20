import type { Lang } from "../config";
import { flattenMessages, formatMessage, lookup, translateFrom, type MessageValues } from "../format";
import { nestedValue } from "./nested";
import type { Leaves } from "..";
import type { Strings } from "../types";
import * as common from "./common";
import * as analytics from "./analytics";
import * as articles from "./articles";
import * as bookings from "./bookings";
import * as builds from "./builds";
import * as checks from "./checks";
import * as courses from "./courses";
import * as community from "./community";
import * as door from "./door";
import * as freeze from "./freeze";
import * as account from "./account";
import * as security from "./security";
import * as donations from "./donations";
import * as emails from "./emails";
import * as events from "./events";
import * as forms from "./forms";
import * as health from "./health";
import * as integrations from "./integrations";
import * as inapp from "./inapp";
import * as imports from "./imports";
import * as kinds from "./kinds";
import * as languages from "./languages";
import * as lib from "./lib";
import * as listings from "./listings";
import * as license from "./license";
import * as nav from "./nav";
import * as notify from "./notify";
import * as orders from "./orders";
import * as overview from "./overview";
import * as owner from "./owner";
import * as media from "./media";
import * as pages from "./pages";
import * as preview from "./preview";
import * as publishing from "./publishing";
import * as customApps from "./custom-apps";
import * as customLook from "./custom-look";
import * as setup from "./setup";
import * as shop from "./shop";
import * as signin from "./signin";
import * as stores from "./stores";
import * as team from "./team";
import * as providers from "./providers";
import * as apps from "./apps";
import * as chat from "./chat";
import * as campaigns from "./campaigns";
import * as studio from "./studio";
import * as delivery from "./delivery";
import * as food from "./food";
import * as market from "./market";
import * as rides from "./rides";
import * as travel from "./travel";
import * as showroom from "./showroom";
import * as downloadPage from "./download-page";
import * as shopTypes from "./shop-types";
import * as tech from "./tech";
import * as shopFeatures from "./shop-features";
import * as selling from "./selling";
import * as school from "./school";
import * as taxi from "./taxi";
import * as teachers from "./teachers";
import * as samples from "./samples";
import * as lms from "./lms";
import * as reports from "./reports";
// 113.10 The school bus; 113.11 the library.
import * as bus from "./bus";
import * as library from "./library";
// 113.12 Salaries.
import * as salaries from "./salaries";
import * as schoolLife from "./school-life";
import * as learning from "./learning";
// 113.4 The parent's area.
import * as parents from "./parents";
// 113.9
import * as university from "./university";
// The app-builder bot.
import * as bot from "./bot";
// 127 Choosing your app from our demos.
import * as start from "./start";
// 106 Studio Market.
import * as studioMarket from "./studio-market";
// 106.11 The designer's money.
import * as marketMoney from "./market-money";
import * as marketDiscounts from "./market-discounts";
import * as marketPage from "./market-page";
// 132.30 The owner's payment gateways: Stripe's setup, Test connection.
import * as gateways from "./gateways";
// 132.50–132.99 Studio's finishing touches.
import * as studioKit from "./studio-kit";
import * as studioPage from "./studio-page";
// 132.10 Products and Courses, each job on its own page.
import * as manage from "./manage";
// 132.110 Our team working in a client's account; moving apps and plans.
import * as working from "./working";
// 133 Add-ons on top of the plan.
import * as addons from "./addons";
// 238 Yalla LMS & theme, bought for the account.
import * as yalla from "./yalla";
// 252 Contracts with Yallapp.
import * as contracts from "./contracts";
import * as appCommunity from "./app-community";
// 135 Every currency: the currency picker, customers' currencies.
import * as money from "./money";
// 134 How a store's customers pay, and the payments made inside the app.
import * as inAppPay from "./in-app-pay";
// 136.20 iPhone notifications straight to Apple: the APNs key.
import * as apns from "./apns";
// 137 Every time zone: the time zone picker.
import * as zones from "./zones";
import * as autoShots from "./auto-shots";
import * as stories from "./stories";
// 289 A store's boutiques.
import * as boutiques from "./boutiques";
// 289.14 A store's "Buy X, get Y" offers.
import * as offers from "./offers";
// 289.15 The shop's spin wheel.
import * as wheel from "./wheel";
// 289.17 The shop's live shopping.
import * as lives from "./lives";
// 289.16 A store's group deals.
import * as groups from "./groups";

/**
 * 56 The client dashboard's texts in English (the source), Arabic and
 * Turkish, one file per area (`./common.ts`, `./courses.ts`, …), each with
 * `en` (`as const`), `ar` and `tr` side by side; ar and tr have the type
 * `Strings<typeof en>`, so a missing key fails the type check, and
 * tests/unit/dashboard-i18n.test.ts checks placeholders and marked words.
 *
 * - Server components: `const { t } = await dashboardText()` (lib/dashboard-lang.ts).
 * - Client components: `const t = useDashT()` (components/dashboard-i18n.tsx);
 *   the layout gives them the catalog of the person's language.
 * - `known` parts hold English texts that shared code produces (server
 *   actions' messages, lib labels, notices): `k(english)` on the server and
 *   `FormMessage`/`FieldError` in the browser translate them by their English
 *   text, with `{name}` parts filled from it.
 *
 * Keys are `area.key`, e.g. `t("nav.overview")`. The admin stays in English
 * and doesn't use these.
 */

/** Every area. A new area is one import and one entry here. */
const AREAS = { common, nav, lib, forms, kinds, overview, license, setup, pages, media, languages, health, preview, analytics, notify, signin, builds, publishing, stores, courses, shop, orders, articles, events, bookings, donations, listings, checks, emails, owner, team, providers, community, door, freeze, account, security, apps, chat, integrations, imports, campaigns, inapp, studio, delivery, food, market, rides, teachers, school, taxi, samples, lms, reports, bus, library, salaries, schoolLife, learning, parents, university, bot, start, travel, selling, studioMarket, marketMoney, gateways, studioKit, studioPage, manage, working, addons, yalla, money, inAppPay, zones, apns, autoShots, stories, marketDiscounts, marketPage, shopTypes, tech, shopFeatures, appCommunity, contracts, customApps, customLook, showroom, downloadPage, boutiques, offers, wheel, groups, lives } as const;

type Areas = typeof AREAS;
type English = { [K in keyof Areas]: Areas[K]["en"] };

export type DashboardMessages = Strings<English>;
export type DashKey = Leaves<English>;
export type DashT = (key: DashKey, values?: MessageValues) => string;

function catalog(lang: Lang): DashboardMessages {
  return Object.fromEntries(Object.entries(AREAS).map(([name, area]) => [name, area[lang]])) as DashboardMessages;
}

const CATALOGS: Record<Lang, DashboardMessages> = { en: catalog("en"), ar: catalog("ar"), tr: catalog("tr") };

export function dashboardMessages(lang: Lang): DashboardMessages {
  return CATALOGS[lang];
}

/** `t(key, values)` for a language. */
export function getDashT(lang: Lang): DashT {
  const messages = dashboardMessages(lang);
  return (key, values) => formatMessage(lang, lookup(messages, key), values);
}

/** Whether a dotted key is in a `known` part. */
export const isKnownKey = (key: string) => key.split(".").includes("known");

/** The `known` texts of a catalog by their dotted keys. */
export function knownMessages(messages: DashboardMessages): Map<string, string> {
  const out = new Map<string, string>();
  for (const [key, text] of flattenMessages(messages)) if (isKnownKey(key)) out.set(key, text);
  return out;
}

const knownCache = new Map<Lang, Map<string, string>>();
function known(lang: Lang): Map<string, string> {
  let map = knownCache.get(lang);
  if (!map) knownCache.set(lang, (map = knownMessages(CATALOGS[lang])));
  return map;
}

/** The English `known` texts, for the browser to translate server messages (components/dashboard-i18n.tsx). */
export function knownEnglish(): Record<string, string> {
  return Object.fromEntries(known("en"));
}

/**
 * An English text from shared code in a language, when the catalogs know it; else as it is.
 * 283 A text made of known texts one after the other (a build's message: the Android job's
 * words, then the iOS job's) is translated text by text, when every one of them is known.
 */
export function knownTranslator(lang: Lang): (english: string) => string {
  if (lang === "en") return (english) => english;
  const source = known("en");
  const target = known(lang);
  const one = (english: string) => translateFrom(lang, source, target, english, nestedValue(lang, source, target));
  const joined = (english: string, depth: number): string | null => {
    if (depth > 4) return null;
    let best: string | null = null;
    for (const [key, message] of source) {
      if (message.length < english.length && english.startsWith(`${message} `) && target.has(key) && (!best || message.length > best.length)) best = message;
    }
    if (!best) return null;
    const rest = english.slice(best.length + 1);
    const restOne = one(rest);
    const tail = restOne !== rest ? restOne : joined(rest, depth + 1);
    return tail === null ? null : `${one(best)} ${tail}`;
  };
  return (english) => {
    const out = one(english);
    return out !== english ? out : (joined(english, 0) ?? english);
  };
}
