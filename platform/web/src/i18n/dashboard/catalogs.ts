/**
 * The dashboard's words, every area (see ./index.ts). ./index.ts loads this module with
 * `await import()`, so the server function keeps it in one chunk of its own that every route
 * shares. Imported statically, it was copied into each group of route handlers (16 copies of
 * about 2.5 MB each).
 */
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
import * as homeServices from "./home-services";
import * as realty from "./realty";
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
// 92 An agency's panel.
import * as agency from "./agency";
// 289.14 A store's "Buy X, get Y" offers.
import * as offers from "./offers";
// 289.15 The shop's spin wheel.
import * as wheel from "./wheel";
// 289.16 A store's group deals.
import * as groups from "./groups";
// 289.17 The shop's live shopping.
import * as lives from "./lives";
// 290 Admin › Settings › Business cards, in the team member's language.
import * as cards from "./cards";
import * as phoneApp from "./phone-app";
import * as phoneShop from "./phone-shop";
import * as phoneLearn from "./phone-learn";
import * as phoneBook from "./phone-book";
import * as phoneMove from "./phone-move";
import * as phoneSchool from "./phone-school";
import * as phoneStay from "./phone-stay";
import * as phoneMore from "./phone-more";
import * as phoneLook from "./phone-look";
import * as phonePublish from "./phone-publish";
import * as phoneAccount from "./phone-account";
import * as phoneStudio from "./phone-studio";
// 320 The free trial of an account's first plan.
import * as trial from "./trial";

/** Every area. A new area is one import and one entry here. */
export const AREAS = { homeServices, common, nav, lib, forms, kinds, overview, license, setup, pages, media, languages, health, preview, analytics, notify, signin, builds, publishing, stores, courses, shop, orders, articles, events, bookings, donations, listings, checks, emails, owner, team, providers, community, door, freeze, account, security, apps, chat, integrations, imports, campaigns, inapp, studio, delivery, food, market, rides, teachers, school, taxi, samples, lms, reports, bus, library, salaries, schoolLife, learning, parents, university, bot, start, travel, selling, studioMarket, marketMoney, gateways, studioKit, studioPage, manage, working, addons, yalla, money, inAppPay, zones, apns, autoShots, stories, marketDiscounts, marketPage, shopTypes, tech, shopFeatures, appCommunity, contracts, customApps, customLook, showroom, downloadPage, boutiques, agency, offers, wheel, groups, lives, cards, phoneApp, phoneShop, phoneLearn, phoneBook, phoneMove, phoneSchool, phoneStay, phoneMore, phoneLook, phonePublish, phoneAccount, phoneStudio, realty, trial } as const;

// 92.14 The texts in other words for a white-labelled agency's client: here so they stay in the same chunk.
export { OTHER_WORDS, staysOurs } from "./white-label";
