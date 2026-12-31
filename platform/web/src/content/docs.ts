import { MAIL_PRESETS } from "../lib/email/app-mail-presets";
import { DEVELOPER_GUIDE } from "./docs-developer";
import type { AppScreen, DashboardScreen } from "../lib/marketing";

/**
 * The documentation at yallapp.com.tr/docs: the user manual for clients, as
 * the team can edit it in the admin (Website content). Each body is Markdown
 * (lib/content/markdown.ts): the text before the first `##` heading is the
 * introduction, a "Before you start" section becomes the checklist box,
 * every other `##` section is a part of the page (numbered in step-by-step
 * articles), `>` lines are notes, ~~~ fences are code blocks, and text after
 * a closing `---` ends the article.
 *
 * Written for people who aren't technical. Never name the technology or the
 * services Yallapp runs on; the only ones to name are webek.org (hosting),
 * waabek.com (WhatsApp codes), the platforms clients connect, Firebase,
 * Google Play Console, App Store Connect, Galaxy Store Seller Portal,
 * AppGallery Connect (and Huawei Push Kit), the Xiaomi developer platform
 * (Xiaomi GetApps) and iyzico.
 */

export type DocSection =
  | "Getting started"
  | "Your content"
  | "Your app"
  | "Publishing"
  | "Selling and bookings"
  | "Account and billing"
  | "Troubleshooting"
  | "For developers";

export const DOC_SECTIONS: DocSection[] = [
  "Getting started",
  "Your content",
  "Your app",
  "Publishing",
  "Selling and bookings",
  "Account and billing",
  "Troubleshooting",
  "For developers",
];

export interface DocDefault {
  slug: string;
  /**
   * The key of its edits in the admin. Articles that were guides at /guides
   * keep their `guide-<old slug>` key, so edits made then still show.
   */
  key: string;
  section: DocSection;
  title: string;
  description: string;
  /** Step-by-step articles number their sections. */
  steps: boolean;
  body: string;
  /** 103R Real screenshots under the introduction (public/screens), in phone or browser frames. */
  figures?: (AppScreen | DashboardScreen)[];
}

/** The old guide addresses, /guides/<slug>, and the article each one moved to. */
export const GUIDE_REDIRECTS: Record<string, string> = {
  "install-plugin": "wordpress-plugin",
  "custom-api": "my-own-api",
  "activate-license": "wordpress-license",
  "push-notifications": "push-notifications",
  "google-play": "google-play",
  "app-store": "app-store",
  "release-update": "updates",
  "sign-in-codes": "sign-in-codes",
  videos: "videos",
  "store-rejection": "store-rejections",
};

const doc = (d: Omit<DocDefault, "key"> & { key?: string }): DocDefault => ({ key: `doc-${d.slug}`, ...d });

/** 24 The steps of each email service on App sign-in › Your app's email, as the dashboard shows them. */
export const MAIL_PRESET_STEPS = MAIL_PRESETS.map(
  (p) => `**${p.name}** (${p.hint}${p.host ? `: ${p.host}, ${p.ports.map((port) => port.label).join(" or ")}` : ""})\n\n${p.steps.map((step, i) => `${i + 1}. ${step}`).join("\n")}`,
).join("\n\n");

export const DOCS: DocDefault[] = [
  // -------------------------------------------------------------------------
  doc({
    slug: "getting-started",
    section: "Getting started",
    title: "Welcome to Yallapp",
    description: "What Yallapp does, what you need, and the path from sign-up to your apps in the stores.",
    steps: false,
    body: `Yallapp builds your own branded Android and iOS apps. Your app can be an **academy**, a **store**, a **bookings** app, a **real estate** app or [another kind](/docs/app-types), and it gets its content from the website you already run, from an online platform you use, from your own API, or from the Yallapp dashboard if you have no website. This documentation takes you through every step, in plain words.

## How Yallapp works

- **You set up your app in the dashboard**: its type, where its content comes from, its name, icon, colors and pages.
- **Your content stays where it is.** With a website or an online platform, the app reads it live. Without one, you add your products, courses, services or listings in the dashboard.
- **We build your apps.** You get the files for Google Play, the App Store, Samsung Galaxy Store, Huawei AppGallery and Xiaomi GetApps, and your store assets. We keep your signing key safe for every update.
- **We publish them for you under your own name**, on every plan: on Google Play, and on the App Store when your plan includes the iPhone app. On Samsung Galaxy Store, Huawei AppGallery and Xiaomi GetApps you publish yourself with our guides, or connect your account once and every new version goes there by itself.
- **You change your app without a new version.** Pages, look, languages and content change from the dashboard and show the next time the app opens.

## What you need

- Your content: a website on a [supported platform](/integrations), your own API, or nothing at all
- A Google Play developer account, and an Apple Developer Program membership for iPhones (see [Developer accounts](/docs/developer-accounts)); free Samsung, Huawei and Xiaomi accounts if you want your app in their stores too
- Your app icon (a square PNG, 1024 × 1024 pixels) and your logo
- A free Firebase project, only if you want to send push notifications through your own: Yallapp can set them up for you instead (see [Push notifications with Firebase](/docs/push-notifications))

## Your path to the stores

1. [Create your account](/docs/create-account). It's active at once.
2. Choose what to make: a [Yallapp Studio](/docs/yallapp-studio) project, or [an app type](/docs/app-types) under **Other app types**.
3. [Choose where your content comes from](/docs/content-sources) and connect it.
4. Complete [the setup steps](/docs/setup-steps): branding, store listing and publishing.
5. Build your [pages and look](/docs/pages-and-look) and turn on [languages](/docs/languages).
6. Build your apps on [Builds & downloads](/docs/builds). We publish them for you on [Google Play](/docs/google-play) and the [App Store](/docs/app-store), or you do it yourself with our guides. If you like, add [Samsung Galaxy Store](/docs/galaxy-store), [Huawei AppGallery](/docs/huawei-appgallery) and [Xiaomi GetApps](/docs/xiaomi-getapps).

## Getting help

Every page of your dashboard has a **Support** link that opens WhatsApp with our team. You can also email us. Send us a screenshot of what you see, and we'll answer you directly.
`,
  }),
  doc({
    slug: "create-account",
    section: "Getting started",
    title: "Create your account",
    description: "Sign up, start at once, choose a plan for each app, and sign in to your dashboard.",
    steps: true,
    body: `Your Yallapp account is where you set up, build and manage your apps. It takes a minute to create.

## Before you start

- Your email address and your WhatsApp number, with its country code
- Your website's address, if you have one (you can add it later)

## Sign up

Open [Create an account](/sign-up) and enter your full name, email, WhatsApp number and a password of at least 10 characters. Your website is optional: apps can also come from Shopify and other platforms, or from no website at all. Confirm that you agree to the terms and that you're signing up for your business, then select **Create account**.

## Your account is active at once

There is nothing to wait for: right after **Create account** you choose what to make on **What does your business do?**: Yallapp Studio's kinds of apps, from our real demos, come first, and the app editor's types are under **Other app types**. You can design and try your app before you choose a plan.

## Choose a plan for each app

Each app has its own plan, which it needs to be built and to run. Pay it by card on the app's **Plan** page (**License & plugin** for apps on a WordPress site), or message us on WhatsApp to arrange it with our team. See [Plans, billing and coupons](/docs/plans-and-billing).

## Sign in to your dashboard

[Sign in](/sign-in) with your email and password. Without an app yet, you come back to **What does your business do?**: Yallapp Studio's kinds of apps come first, and the app editor's types are under **Other app types** below them. With an app, your dashboard opens. Forgot your password? Choose **Forgot password?** on the sign-in page and we'll email you a link to choose a new one.
`,
  }),
  doc({
    slug: "app-types",
    section: "Getting started",
    title: "Choose your app type",
    description: "Academy, Store, Restaurant & café, Bookings, Clinic, Gym & fitness, Services & companies, Real estate, News & blog, Events & tickets or Charity & donations: what each app type does and where its content can come from.",
    steps: false,
    body: `The app type decides your app's screens and its bottom tabs. You choose it once, on the first page of **App setup**, and you can change it later. On a new account's first page, Yallapp Studio's kinds of apps come first, and these types are under **Other app types** below them.

## Academy

Courses, lessons, quizzes, progress and certificates. Students browse courses, continue learning where they stopped, watch protected videos and mark lessons complete. Content from a WordPress LMS (Tutor LMS, LearnPress, LifterLMS, MasterStudy LMS, Sensei LMS, Masteriyo or LearnDash), Teachable, Thinkific, your own API, or courses you add in the dashboard. See [the Academy solution](/solutions/academy).

## Store

Products, a cart, checkout and orders, with delivery dates and gift messages for flower and gift shops. Content from WooCommerce, Shopify, ikas, Ticimax, IdeaSoft, Wix, Salla, Zid, your own API, or products you add in the dashboard. See [the Store solution](/solutions/store).

Every store app can also have same-day delivery and delivery times, a gift checkout, card messages by occasion, flash sales and gift add-ons: see [Delivery days, gifts and flash sales](/docs/delivery-and-offers).

## Restaurant & café

A store for food: your menu with its categories as tabs, dishes with options (a size, a side, extras), pickup or delivery, now or for later, and order tracking with a notification at each step. Customers pay by card in the app, on Android and iPhone. Options, opening hours, pickup, delivery and the kitchen are for restaurants without a website for now; with WooCommerce, dishes use product variations. See [Restaurants and cafés](/docs/restaurants) and [the Restaurant & café solution](/solutions/restaurant).

## Bookings

Services, staff, free times and appointments. Customers book a time and see or cancel their appointments; payment happens at your business. Content from Amelia, BookingPress or LatePoint on WordPress, SimplyBook.me, your own API, or services you add in the dashboard. See [the Bookings solution](/solutions/bookings).

## Clinic

Bookings for doctors, dentists, therapists and other clinics, in the words patients expect: doctors, patients and visits. Patients read each doctor's profile, book a visit and answer your intake questions. The intake form is for clinics without a website for now; with Amelia, BookingPress or LatePoint, patients book without it. See [Clinics: doctors, visits and the intake form](/docs/clinics) and [the Clinic solution](/solutions/clinic).

## Gym & fitness

Class timetables, booking a spot, and memberships for gyms, studios and coaches. Members see the week's classes with the spots left, book a spot and buy a membership or a class pack by card. Classes and memberships are for gyms without a website for now; personal sessions can also come from Amelia, BookingPress or LatePoint. See [Gyms and studios: timetable, classes and memberships](/docs/fitness) and [the Gym & fitness solution](/solutions/fitness).

## Services & companies

Bookings for cleaning and repair companies, home and beauty services, consultancies and agencies: your services, your team and your offers, booked in the app. The ready-made designs come with an About us page and an Offers page. Content from Amelia, BookingPress or LatePoint on WordPress, SimplyBook.me, your own API, or services you add in the dashboard. Payment happens at your business. See [Services, team and appointments](/docs/bookings) and [the Services & companies solution](/solutions/services).

## Real estate

Property listings with search and filters, favorites and messages to your office. Listings are always managed in the Yallapp dashboard, so you don't need a website. See [the Real estate solution](/solutions/real-estate).

## News & blog

Articles, sections and breaking-news alerts for news sites, blogs and magazines. Readers browse the latest stories and sections, search, save articles to read later and share them. Content from your WordPress posts, any website's RSS or Atom feed, your own API, or articles you write in the dashboard. Reading is free: there's no paid content in the app. See [the News & blog solution](/solutions/news) and [News and blog apps](/docs/news).

## Events & tickets

Event listings with a calendar, free sign-ups and paid tickets with QR codes checked at the door. People keep their tickets in the app, also offline, and hear when an event changes. Events are managed in the Yallapp dashboard, so you don't need a website. See [the Events & tickets solution](/solutions/events) and [Events and tickets](/docs/events).

## Charity & donations

Campaigns with their story, a goal and a progress bar, for charities, food banks, foundations and community groups. Supporters choose an amount and donate on your secure donation page, into your own iyzico, Kashier, Fawaterk, Stripe or PayPal account, and get a receipt by email. Campaigns are managed in the Yallapp dashboard, so you don't need a website. On iPhone, the donation page opens in the browser, as Apple requires. See [Charity and donation apps](/docs/donations) and [the Charity & donations solution](/solutions/charity).

## Changing the app type later

Open **App setup** and choose another type. Your next build includes the new type's screens. Content made for the old type, such as a shop or a bookings setup, doesn't carry over: go through the **Website** step again to choose the new type's content.
`,
  }),

  // -------------------------------------------------------------------------
  doc({
    // 103R Yallapp Studio, apart from the regular apps.
    slug: "yallapp-studio",
    section: "Getting started",
    title: "Yallapp Studio: design your app freely",
    description: "What Yallapp Studio is, how its projects differ from regular apps, making a project or starting from a demo, the Studio editor, delivery companies, rides and taxis, academies with many teachers, schools and universities, travel companies, and Studio's own plans.",
    steps: false,
    // 130.49 The editor, a Studio demo in its Signature look A by day and by night, and Sahm Express's courier job.
    figures: ["studio-editor", "sofra-home", "food-delivery-sig-a-home-dark", "sahm-job"],
    body: `Yallapp Studio is a space of its own in your account for projects you design element by element: rows, columns, layers, pictures, buttons and lists in cards you design, with colours for light and dark mode and motion. What you design is drawn natively in your Android and iOS app, not shown as a web page. Studio also makes project types only it offers, like a delivery company's app with its couriers.

Open it from **Yallapp Studio** in your dashboard's menu. Its first page, **Your projects in Studio**, lists your Studio projects, apart from your regular apps.

## Regular apps and Studio projects

- **Pages**: regular apps use the page editor, with its blocks and ready-made designs. Studio projects use the Studio editor, where any element goes anywhere.
- **Kinds of apps**: Studio makes every kind of app Yallapp makes, and the project types only Studio offers, like delivery companies. Its shop types make a shop for clothes, kids' clothes, cosmetics, toys, home decor, crochet and handmade, furniture, electronics, mobiles, or computers and gaming, each with four looks (see [Studio's demos](/docs/studio-templates)).
- **Plans**: they're separate. A regular app is paid on a regular plan (Starter, Growth, Pro or Business), and a Studio project on one of Studio's own plans.
- **In your account**: your regular apps stay in the dashboard; your Studio projects are in Studio, each with its own dashboard.

Building, the setup steps and publishing on the app stores work the same way for both. Not sure which one to pick? See [Yallapp regular apps or Yallapp Studio](/compare/regular-vs-studio).

## Making a project

Choose **New project**. It takes three steps:

1. **Project type**: what your project is. **Studio projects only** come first, then every kind of app.
2. **Content source**: where its content comes from, as for a regular app of the same kind. Delivery companies have no website: their shipments, couriers and prices are set in the project's dashboard.
3. **The start**: a template made for your kind of project, like the two Signature looks of its demo, or a blank page, and your project's name.

The project's dashboard opens, with the same pages as a regular app of its kind. You can design and try before you choose a plan. Publishing needs one of Studio's plans.

You can also start from any of Studio's templates for a whole app, with all its pages, photos and entries, and try Studio's 21 demos live first: see [Ready sections, templates and Studio's demos](/docs/studio-templates).

A shop can start from Leqaa, Studio's flower shop, with its gift checkout, delivery days and times, card messages and flash sales, which every store app can use: see [Delivery days, gifts and flash sales](/docs/delivery-and-offers). Its story, **Flower shop app**, is among the stories on [Yallapp Studio](/yallapp-studio).

## The Studio editor

Choose **Open the editor**. The page sits in the phone in the middle; **Elements**, **Ready sections**, **Templates** and **Page layers** are on one side, and the chosen element's settings on the other.

- **Elements**: Row, Column, Layers, Grid, Slider and Space to lay the page out; Text, Picture, Button, Icon and Divider; a List of your products, courses, services or other entries, in a card you design; Categories, Video, Form, Map, Ratings and Search; and the **Premium** group: sliders, stories, tickers, video and parallax banners, galleries, quotes, plans, numbers, progress, timelines, bento grids, glass cards and the drawn maps' looks. Drag any element and drop it anywhere.
- **Size and place**: each element can **Fill** the space, **Hug** its content or take a **Fixed** size, with space inside, space outside and space between.
- **Colours**: a background, a gradient or a picture behind it, and a text colour, each with its own colour **In dark mode**. Fonts, corners, shadows and borders too.
- **Motion**: what happens **When it shows** (fade in, slide or grow), as people scroll to it, **While tapped** (shrink or bounce) and **Again and again** (pulse, float or shake). Phones set to reduce motion show it still.
- **When the customer taps**: open a screen of the app, a page, a web address or one entry.
- **Shows on** Android, iOS or both, and **Who sees it**: everyone, people signed in, or people not signed in.

Check the page on a small phone, a large phone and a tablet, in light and dark. **Undo** and **Redo** go back and forward, and the page is saved as you go. **Preview on the phone** lets you try it on your phone; **Publish** sends it to your app, which shows it the next time it opens. **Save the page as my own template** keeps it in **My templates** for your other pages.

Every element and its settings are on [The Studio editor: every element](/docs/studio-elements), and the premium ones Studio's demos are made of, with the premium headers and the app's own screens in a premium look, on [Premium elements in Studio](/docs/studio-premium-elements). An academy's course screens (the course card, the course page, the lesson and My courses) have premium looks too, on the same page.

## Delivery companies

A delivery company's project is made in Studio only. Customers send a parcel with its pickup and drop-off, see the price as they type, pay in cash or by card through your own payment account, and follow it stage by stage or on a live map. Your couriers work in their own app in your name, with their jobs, or in Yallapp Courier, Yallapp's own app for couriers: you choose which on **Delivery settings**, under **Where your couriers work**. Your customers' app never shows the courier's screens. The same goes for ride and taxi companies' drivers. With an app of their own, **Builds & downloads** and the setup show both apps, each with its own builds, store listing and notes for the reviewers. See [Yallapp Courier for your couriers](/docs/yallapp-courier).

In the project's dashboard, set your prices and how customers pay on **Delivery settings**, add your couriers on **Couriers**, and follow every shipment on **Shipments**.

## Rides and taxis

Riders choose where to go from their position, a maps link or the map, now or for later, pick a vehicle type with its fare and follow the driver coming to them, with the car and a code; they can share the ride and have an emergency button. A live taxi project shows the taxis around on a full-screen map. Drivers go online in their own app in your name, take one offer at a time, follow each ride's stages, collect the cash and see their earnings. In the dashboard, set the vehicle types, fares and areas, approve drivers and their documents, and follow the rides and your statements.

## Academies with many teachers

An academy whose courses come from several teachers. Teachers have their own tab in the app for their profile, courses and lessons; a course they send is published once you've reviewed it, or returned with your note. Students find the teachers, follow and rate them, and can apply to teach. You set each teacher's share and see the statements for any period. Several courses can be sold together as a bundle.

## Schools and universities

A school's app for students, parents, teachers and staff, each seeing their own part: the timetable, homework, grades, attendance, exams, the calendar and announcements. Parents have a Parent tab for each of their children, with the fees. Students, teachers and staff check in at the gate with a code on the school's screen; teachers and staff ask for leave; the school runs its bus routes and its library in the app, and allows messages between teachers and families if it wants to. Salaries are recorded by hand, as paid in cash or by bank transfer, with a payslip for each person each month. A school project in university mode adds faculties, departments, programs, course registration each term, and results with the GPA.

## Travel companies

A travel company's app sells its hotels, its flights with fixed seats, or both as one trip. You add the hotels with their rooms, rates and prices, and the flights with their fares and seat maps; travellers book, pay on your own payment page or at the hotel, and keep their trip and boarding passes in the app. See [Travel: hotels and flights](/docs/travel).

## Studio's plans

Every Studio plan has the Studio editor, push notifications, card payments through your own payment account, offline downloads, automatic rebuilds, chat, loyalty points, and courses and memberships sold through the app stores. On every Studio plan we publish your app for you. The iOS app, the project types only Studio offers (such as delivery, rides, schools, travel and car showrooms), a second app for couriers, motion, templates and the number of Studio pages in a project are chosen plan by plan.

See Studio's plans on the [pricing page](/pricing) and on [Yallapp Studio](/yallapp-studio). When they say **On request**, message us on WhatsApp and we'll suggest the plan that fits your project.

> The [Studio demo](/demo/studio) shows screens from real Studio projects, drawn by the app itself.
`,
  }),
  doc({
    slug: "content-sources",
    section: "Your content",
    title: "Where your app's content comes from",
    description: "Every choice on the Website step, which app types each one fits, and how people sign in with each.",
    steps: false,
    body: `On the **Website** step of App setup you choose where your app gets its courses, products, services or listings. The choices depend on your app type.

## The choices

- **My WordPress site**: install the Yallapp plugin on your site. Works with Tutor LMS, LearnPress, LifterLMS, MasterStudy LMS, Sensei LMS, Masteriyo, LearnDash, WooCommerce, Amelia, BookingPress and LatePoint. See [Install the WordPress plugin](/docs/wordpress-plugin).
- **My Shopify store** (Store apps): see [Connect Shopify](/docs/shopify).
- **Another store platform** (Store apps): ikas, Ticimax, IdeaSoft, Wix, Salla or Zid. See [Connect ikas](/docs/ikas), [Connect Ticimax](/docs/ticimax), [Connect IdeaSoft](/docs/ideasoft), [Connect your Wix store](/docs/wix), [Connect your Salla store](/docs/salla) and [Connect your Zid store](/docs/zid).
- **My Teachable or Thinkific school** (Academy apps): see [Connect Teachable](/docs/teachable) and [Connect Thinkific](/docs/thinkific).
- **My SimplyBook.me account** (Bookings apps): see [Connect SimplyBook.me](/docs/simplybook).
- **My site's RSS feed** (News & blog apps): the articles of any website's RSS or Atom feed. See [News and blog apps](/docs/news).
- **I don't have a website**: add your content in the dashboard. See [No website](/docs/no-website).
- **My own API** (Academy, Store, Bookings and News & blog apps): for developers. See [Connect your own API](/docs/my-own-api).
- **Set up WordPress for me**: our team sets up a WordPress site for you and moves your content over.

Real estate apps have one choice, **Listings managed in Yallapp**, and Charity & donations apps one too, **Campaigns managed in Yallapp**.

## How people sign in to your app

- **WordPress**: with a one-time code we send on WhatsApp, through waabek.com, with your app's name. People use the same accounts as on your website, also the ones made with Digits. If you prefer, Digits can send the codes through your own gateway: see [Install the WordPress plugin](/docs/wordpress-plugin#sign-in-codes).
- **My own API**: your API sends the code, by SMS or WhatsApp, from your own system.
- **Every other choice**: with a one-time code we send on WhatsApp, through waabek.com. You set the sign-in rules on the dashboard's **App sign-in** page. See [App users and sign-in](/docs/app-users).

## Your keys are safe

Platform keys and tokens are checked with the platform before they're saved, stored encrypted, and never shown again. To change one, paste a new one over it.

## We set up WordPress for you

No website yet, but you'd like one? Choose **Set up WordPress for me**, enter your current website (if any) and tell us about your content: your platform, how many products or courses you have, and where they are today. Our team messages you on WhatsApp with the price and the next steps. When your new WordPress site is ready, come back and choose **My WordPress site**.

## Changing your choice later

Open the Website step again and choose another source. Your next build uses it. Content you added in the dashboard stays there if you come back to it.
`,
  }),
  doc({
    slug: "wordpress-plugin",
    key: "guide-install-plugin",
    section: "Your content",
    title: "Connect your WordPress site to your app: install the plugin",
    description: "Install the Yallapp plugin that connects your WordPress website to your app, and choose its settings.",
    steps: true,
    body: `The Yallapp plugin connects your WordPress website to your app. It finds your course, shop or booking plugin and serves its content to your app, live. You install it once, and it updates like any other plugin.

## Before you start

- WordPress 6.0 or later, with PHP 7.4 or later, on https
- One of the supported plugins: Tutor LMS, LearnPress, LifterLMS, MasterStudy LMS, Sensei LMS, Masteriyo or LearnDash for courses; WooCommerce for a shop; Amelia, BookingPress or LatePoint for bookings
- Nothing for sign-in: we send the one-time codes on WhatsApp. Digits is optional (see [Sign-in codes](#sign-in-codes) below)
- An active Yallapp account, with access to [License & plugin](/dashboard/license)

## Download the plugin

In your dashboard, open **License & plugin** and choose **Download plugin**. You get a .zip file. Don’t unzip it.

## Upload it to WordPress

In WordPress admin, go to **Plugins › Add New Plugin › Upload Plugin**, choose the .zip file, then select **Install Now** and **Activate**.

## Activate your license

A **Yallapp** item appears in the WordPress admin menu. Paste your license key there and select **Activate**. See [Activate your license](/docs/wordpress-license).

## Check what the plugin found

The **Compatibility status** card shows which course, shop and booking plugins it found, with their versions, who sends the sign-in codes, and whether Digits is active. If something you use shows **Not found**, check that it's installed and active.

## Sign-in codes

People sign in to your app with their phone number and a 6-digit code. In the plugin's **Sign-in** settings, choose who sends it:

- **Sent by Yallapp (WhatsApp)**, the default: we send each code on WhatsApp, through waabek.com, with your app's name. Nothing to set up; it needs your active license. The code is made on your website and kept there only as a hash, for 5 minutes and 5 attempts. We pass the phone number and the code on to WhatsApp and keep neither.
- **Digits**: the codes go out through the SMS or WhatsApp gateway set up in Digits. This needs Digits' **REST API** add-on; without it, the choice shows as not available.

Do you use Digits without its REST API add-on, for example with only the Additional SMS Gateways add-on? Then we send the codes, and nothing changes for your members: the app finds each account by the phone number saved by Digits, so people sign in with the same number and keep their accounts, progress and orders. Your website's own Digits sign-in keeps working as before.

If the choice you saved can't send codes (Digits without its REST API add-on, or no active license), the plugin uses the other one and the settings page says so, in plain words.

## Choose your settings

The plugin's settings decide how your app behaves. The most important ones:

- **Sign-in**: who sends the sign-in codes (see above), whether new accounts can sign up from the app, what they're asked, how long people stay signed in, what happens at the device limit, and **Store review access** (a test number and fixed code for Apple and Google reviewers)
- **Purchases**: the **Enroll now** button on Android, free enrollment, and whether checkout opens inside the app or in the phone's browser
- **Video & content protection**: blocking screenshots and screen recording, the video watermark, how long video links last, and a required watch time
- **Lesson content (HTML & code)**: how lessons are shown, the height of embedded tools, code highlighting
- **Store app**: the banner, delivery dates and gift messages; with plugin 0.4.44, same-day orders until a time, delivery times and the gift checkout (see [Delivery days, gifts and flash sales](/docs/delivery-and-offers))
- **Flash sale**: a flash sale through WooCommerce's own sale price, with a countdown in the app (plugin 0.4.44). The app runs one at a time on WordPress, as plugin 0.4.45's settings say: changing it for the next starts its units sold again from zero
- **Notifications (Firebase)**: see [Push notifications with Firebase](/docs/push-notifications)
- **Updates & maintenance**: a minimum app version, and maintenance mode with a message

Changes apply in the app the next time it opens, without a new build.

## Choose My WordPress site on the Website step

In your Yallapp dashboard, open **App setup › Website**, choose **My WordPress site**, enter your website's https address and select **Save & continue**. The step shows whether the plugin is connected.

## Apps designed in Yallapp Studio

A WordPress academy can be a [Yallapp Studio](/docs/yallapp-studio) project. What you design in Studio reaches the app through the plugin, filled with your own courses: the pages and tabs, the sign-in screen, the account menu, the launch screen and the looks of the premium academy's screens. Plugin 0.4.39 adds the new academy home: the student's cards (the course they're taking, their next live class and their streak) on a photo, each course card's rating from your course reviews, and a card's border colour in dark mode. Plugin 0.4.40 adds Studio's premium library: stories, the ticker, the video and parallax banners, the gallery, before and after, progress segments and the slider's new looks; quotes, plans, numbers, progress, the timeline, the profile card, the bento grid, badges, the action bar and the glass, ticket and texture card styles; and the drawn map's premium looks with their pins, words and live route. Plugin 0.4.41 adds the Signature looks and premium screens: a header's premium style with its line, photo and folding, the look of the app's own screens, the live cards' new looks, the next trip as a boarding pass or a big countdown, a greeting in your own words, and the course in progress in a gold ring with this week's days. Plugin 0.4.42 adds the course screens in one premium look (the course card, the course page, the lesson and My courses, each with its options), and 0.4.43 the Monochrome luxe design and the landing pages, with their photos in black and white. See [Premium elements in Studio](/docs/studio-premium-elements).

A WooCommerce shop can be a Studio project too, like Leqaa, Studio's flower shop. Plugin 0.4.44 serves its look from your site: the petal header, the petal bottom bar, the petal account and system screens, the gift checkout's look in five steps with the card's live preview, a variable product's default choice chosen when its page opens, and a look's own night colours on every screen.

Keep the plugin up to date in **Plugins**, then select **Publish** in Studio: the app shows it the next time it opens, without a new build.

## Memberships and subscriptions

The app follows the memberships your website gives access with:

- **Paid Memberships Pro**: a course set to **Require membership** says in the app which plans open it. Students without one can't join it from the app; members join it in one tap, and its lessons close when their membership ends, as on your website. Set such courses as free in your LMS.
- **WooCommerce Subscriptions** and **LearnDash groups**: your LMS gives access as it does on your website.

Students see their memberships, subscriptions and groups under **Account › My memberships**, with when they renew or end. They're sold and managed on your website, unless you sell them in the app with [In-app purchases](/docs/in-app-purchases): on Android the course page can open your website's memberships, and the iPhone app never links to them, as Apple's rules require.

## Shop orders

With WooCommerce, customers see their orders in the app and are told when one changes:

- **Tracking**: add it with **WooCommerce Shipment Tracking** or **Advanced Shipment Tracking**, as you do now. The customer gets a notification, and the order in the app shows the carrier, the tracking number and a **Track shipment** button. Changing the tracking tells them again.
- **Completed, cancelled or refunded**: the customer gets a notification when you change the order's status.
- **Delivery and gifts** (plugin 0.4.44): the delivery day and time, the sender, the recipient and the card are on the order in **WooCommerce › Orders**; in the gift checkout the sender is the order's billing and the recipient its shipping.

- **Returns**: in the plugin's **Settings › Store app**, set **Returns in the app** to the number of days after an order is completed that customers may ask to return it (0 for none). They choose a reason and can add a note on the order in the app. You get an email and see the request on the order in **WooCommerce › Orders**, where you approve or decline it with a reply; the customer is told in the app. Refund it in WooCommerce when you get it back. Yallapp plugin 0.4.17 or later.

Customers can turn order updates off in the app's settings. Yallapp plugin 0.4.16 or later.

> Your pages, look and languages are built in the Yallapp dashboard, and the plugin fills them with your own courses, products and posts. The plugin's **App pages and look** card shows whether they're published and lets you refresh them at once.
`,
  }),
  doc({
    slug: "wordpress-license",
    key: "guide-activate-license",
    section: "Your content",
    title: "Activate your license",
    description: "Connect the WordPress plugin to your Yallapp plan with your license key, and move it to a new domain.",
    steps: true,
    body: `Your license key connects the WordPress plugin to your Yallapp plan. One license works on one website at a time.

## Copy your license key

Open [License & plugin](/dashboard/license) in your dashboard and copy your key. It looks like **YALL-XXXX-XXXX-XXXX**. We also sent it to you by email when your app's plan started.

## Paste it in the plugin

In WordPress admin, open **Yallapp**, paste the key into the license field and select **Activate**.

## Check the status

The plugin shows **Active** with your plan and renewal date, and your dashboard shows the connected website. The plugin checks the license every 12 hours, and within a minute of a change in your dashboard (your app type, how people sign in, your plan or your published pages) when your website can be reached. If it can’t reach us for a while, your app keeps working for 72 hours.

> Moving to a new domain? Deactivate the license in the plugin on the old site, or release it from **License & plugin** in your dashboard. Then activate it on the new site. A website at a different folder of the same domain counts as a different site.
`,
  }),
  doc({
    slug: "shopify",
    section: "Your content",
    title: "Connect Shopify",
    description: "Connect your Shopify store to a Store app with a Storefront API token, and an optional Admin API token for order history.",
    steps: true,
    body: `Your Store app can take its products, collections, prices and checkout from your Shopify store. Customers pay on Shopify's own checkout, inside the app.

## Before you start

- A Shopify store, and permission to develop apps for it (the store owner has it)
- Your Yallapp app type set to **Store**

## Create an app in Shopify

In your Shopify admin, open **Settings › Apps and sales channels › Develop apps**. If Shopify asks, allow custom app development. Select **Create an app** and give it a name, for example "Mobile app".

## Turn on the Storefront API

In the app's configuration, turn on **Storefront API** access with the permissions to read products and collections and to create checkouts. Save, then select **Install app**. On the **API credentials** tab, copy the **Storefront API access token**.

## Optional: order history

To show customers their orders in the app, turn on **Admin API** access in the same app with the **read_orders** and **read_customers** permissions, then copy the **Admin API access token**. Orders are matched to the phone number customers sign in with, so they must use the same number in your shop. Customers also get a notification when you fulfill an order with a tracking number, complete it, cancel it or refund it (within 15 minutes, for 30 days after they check out from the app), and follow the parcel from the order.

## Enter them on the Website step

In your Yallapp dashboard, open **App setup › Website** and choose **My Shopify store**. Enter your shop's **myshopify.com** address (also when your shop uses its own domain), your website address, the Storefront API token and, if you have it, the Admin API token. Select **Save & continue**. We check the token with your shop before saving.

> Collections become your app's categories, and the **Home page** collection becomes its featured products. On iPhones, carts with digital products (no shipping) can't be checked out, as Apple's rules require. Product reviews are off for Shopify apps.
`,
  }),
  doc({
    slug: "ikas",
    section: "Your content",
    title: "Connect ikas",
    description: "Connect your ikas store to a Store app with a private app's Client ID and secret.",
    steps: true,
    body: `Your Store app can take its products, prices and stock from your ikas store. Customers finish their order on your ikas checkout.

## Before you start

- An ikas store, and access to its dashboard
- Your Yallapp app type set to **Store**

## Create a private app in ikas

In your ikas dashboard, open **Apps › My Apps** and create a private app with the **read_products**, **read_orders**, **read_customers** and **read_inventories** permissions. Save it. Its **Client ID** and **Client secret** are shown.

## Enter them on the Website step

In your Yallapp dashboard, open **App setup › Website**, choose **Another store platform** and then **ikas**. Enter:

- **Store name**: the first part of your ikas address. For your-store.myikas.com, enter your-store.
- **Client ID** and **Client secret** from the private app.
- **Store address** (optional): the address your customers visit, such as www.your-store.com. Leave it empty to use the main address set in ikas.

Select **Save & continue**. We check the keys with ikas before saving.
`,
  }),
  doc({
    slug: "ticimax",
    section: "Your content",
    title: "Connect Ticimax",
    description: "Connect your Ticimax shop to a Store app with a web service key.",
    steps: true,
    body: `Your Store app can take its products, prices and stock from your Ticimax shop. Customers finish their order on your shop's website.

## Before you start

- A Ticimax shop, and access to its admin panel
- Your Yallapp app type set to **Store**

## Create a web service key in Ticimax

In your Ticimax admin panel, open **Ayarlar › WS Yetki Kodu Yönetimi** and select **Yeni Ekle**. Give it a name and select **Yetki Kodu Oluştur**. Turn on reading products, categories, members and orders, plus the cart permissions, and save.

## Enter it on the Website step

In your Yallapp dashboard, open **App setup › Website**, choose **Another store platform** and then **Ticimax**. Enter your **Shop address** as customers type it (for example www.your-shop.com) and paste the **Web service key**. Select **Save & continue**. We check the key with your shop before saving.
`,
  }),
  doc({
    slug: "ideasoft",
    section: "Your content",
    title: "Connect IdeaSoft",
    description: "Connect your IdeaSoft store to a Store app with an API client and a refresh token.",
    steps: true,
    body: `Your Store app can take its products, prices, stock and orders from your IdeaSoft store. Customers pay on your store's checkout.

## Before you start

- An IdeaSoft store, and its main admin account (only the main admin can add API clients)
- Your Yallapp app type set to **Store**

## Add an API client in IdeaSoft

In your IdeaSoft panel, open **Entegrasyonlar › API** and add an API client. Enter any name and set the **Redirect URI** to https://yallapp.com.tr/oauth/ideasoft. Give it read access to products, categories, currencies, orders and members, and write access to quick buy links (**Hızlı Satın Al**). Copy its **Client ID** and **Client Secret**.

## Get a refresh token

Open [yallapp.com.tr/oauth/ideasoft](/oauth/ideasoft), enter your store's myideasoft.com address, the Client ID and the Client Secret, and select **Continue to IdeaSoft**. Approve the access in IdeaSoft. You come back to a page that shows a **refresh token**: copy it.

> If that page shows a short code instead, paste it on the Website step and save within 30 seconds, or start again to get a token that lasts.

## Enter them on the Website step

In your Yallapp dashboard, open **App setup › Website**, choose **Another store platform** and then **IdeaSoft**. Enter your **Store address** (your-store.myideasoft.com), the **Client ID**, the **Client Secret** and the **Refresh token**. Select **Save & continue**. We check them with IdeaSoft before saving and keep the access renewed for you.
`,
  }),
  doc({
    slug: "wix",
    section: "Your content",
    title: "Connect your Wix store",
    description: "Connect your Wix store to a Store app with a Headless client ID, and an optional API key for order history.",
    steps: true,
    body: `Your Store app can take its products, categories, prices and stock from your Wix store. Customers pay on Wix's own checkout page, inside the app.

## Before you start

- A Wix site with **Wix Stores**, and access to its dashboard
- Your Yallapp app type set to **Store**

## Create an OAuth app in Wix

In your Wix site's dashboard, open **Settings** and then **Headless Settings**. Under **OAuth apps**, create a new OAuth app and give it a name, for example "Mobile app". Copy its **Client ID**.

The client ID only lets the app see your store as a visitor of your website does: your products, and a checkout for each cart. It can't change anything.

## Optional: order history

To show customers their orders in the app, create an API key:

1. In Wix, open your account's **API Keys** page (from the account menu) and select **Generate API Key**.
2. Give it a name and the permission to read **Wix Stores** and **eCommerce** orders. To find more of each customer's orders, also allow reading **Contacts**.
3. Copy the API key. Wix shows it only once.
4. Copy your **site ID**: it's in your site dashboard's address, after /dashboard/.

Orders are matched exactly to the phone number customers sign in with, so they must use the same number in your store.

## Enter them on the Website step

In your Yallapp dashboard, open **App setup › Website**, choose **Another store platform** and then **Wix**. Enter:

- **Client ID** from the OAuth app.
- **API key** and **Site ID** (optional, together), for order history. You can paste your whole site dashboard address as the site ID.
- **Store address** (optional): the address your customers visit, such as www.your-store.com. Shoppers come back to it after checkout.

Select **Save & continue**. We check the client ID and the key with Wix before saving.

> Your Wix categories become your app's categories. On iPhones, carts with digital products can't be checked out, as Apple's rules require. Product reviews are off for Wix apps. Wix stores still on Wix's older product catalog can't be connected yet.
`,
  }),
  doc({
    slug: "salla",
    section: "Your content",
    title: "Connect your Salla store",
    description: "Connect your Salla store to a Store app in a few clicks: approve Yallapp's access in Salla, with no keys to copy.",
    steps: true,
    body: `Your Store app can take its products, categories, prices and stock from your Salla store, and show customers their orders. Customers finish each order on your Salla store.

## Before you start

- A Salla store, and the account that manages it
- Your Yallapp app type set to **Store**

## Connect with Salla

1. In your Yallapp dashboard, open **App setup › Website**, choose **Another store platform** and then **Salla**.
2. Select **Connect with Salla**.
3. Sign in to Salla if it asks, check the store, and approve Yallapp's access to your products, orders and customers.
4. Salla brings you back to the Website step, which shows **Connected to** and your store's name. Select **Save & continue**.

There are no keys to copy: we keep the access renewed for you. To connect another store, select **Connect another Salla store**. To stop, select **Disconnect**, and remove the Yallapp app from your Salla dashboard too.

## How orders work

Salla doesn't let other apps fill a shopper's cart, so checkout happens on your store: in the app, **Checkout** opens the product's page on your Salla store in the browser, where the customer picks their options and pays. The app sends one product at a time to your store.

Customers see their orders in the app when they sign in with the same mobile number (with its country code) as their account on your store.

> If **Salla** shows "Not available yet", connecting Salla stores is still being set up. Message us on WhatsApp. Your Salla categories become your app's categories. On iPhones, digital products can't be bought in the app, as Apple's rules require. Product reviews are off for Salla apps.
`,
  }),
  doc({
    slug: "zid",
    section: "Your content",
    title: "Connect your Zid store",
    description: "Connect your Zid store to a Store app in a few clicks: approve Yallapp's access in Zid, with no keys to copy.",
    steps: true,
    body: `Your Store app can take its products, categories, prices and stock from your Zid store, and show customers their orders. Customers finish each order on your Zid store.

## Before you start

- A Zid store, and the account that manages it
- Your Yallapp app type set to **Store**

## Connect with Zid

1. In your Yallapp dashboard, open **App setup › Website**, choose **Another store platform** and then **Zid**.
2. Select **Connect with Zid**.
3. Sign in to Zid if it asks, and approve Yallapp's access to your products, orders and customers.
4. Zid brings you back to the Website step, which shows **Connected to** and your store's name. Select **Save & continue**.

There are no keys to copy: we keep the access renewed for you. To connect another store, select **Connect another Zid store**. To stop, select **Disconnect**, and remove the Yallapp app from your Zid dashboard too.

## How orders work

Checkout happens on your store: in the app, **Checkout** opens the product's page on your Zid store in the browser, where the customer picks their options and pays. The app sends one product at a time to your store.

Customers see their orders in the app when they sign in with the same mobile number (with its country code) as their account on your store.

> If **Zid** shows "Not available yet", connecting Zid stores is still being set up. Message us on WhatsApp. Your Zid categories become your app's categories. On iPhones, digital products can't be bought in the app, as Apple's rules require. Product reviews are off for Zid apps.
`,
  }),
  doc({
    slug: "teachable",
    section: "Your content",
    title: "Connect Teachable",
    description: "Connect your Teachable school to an Academy app with an API key.",
    steps: true,
    body: `Your Academy app can take its courses, lessons and students' progress from your Teachable school.

## Before you start

- A Teachable school on the **Growth** plan or higher (the API needs it)
- The school owner's account (only the owner sees the API page)
- Your Yallapp app type set to **Academy**

## Create an API key in Teachable

In your Teachable school admin, open **Settings › API** and select **Create API Key**. Copy the key.

## Enter it on the Website step

In your Yallapp dashboard, open **App setup › Website** and choose **My Teachable or Thinkific school**, then **Teachable**. Enter your **School address** (for example your-school.teachable.com, or your school's own domain) and paste the **API key**. Select **Save & continue**. We check the key with Teachable before saving.

> Students sign in to the app with a code we send on WhatsApp, to the phone number they use. Paid courses are bought on your school's website; to sell them in the app, turn on [In-app purchases](/docs/in-app-purchases).
`,
  }),
  doc({
    slug: "thinkific",
    section: "Your content",
    title: "Connect Thinkific",
    description: "Connect your Thinkific school to an Academy app with an API access token.",
    steps: true,
    body: `Your Academy app can take its courses, lessons and progress from your Thinkific school, with free enrollment in the app.

## Before you start

- A Thinkific school on the **Grow** plan or higher (API access needs it)
- Your Yallapp app type set to **Academy**

## Create an API access token in Thinkific

In your Thinkific admin, go to **Settings › Code & analytics › API**, add an API access token and copy it. Thinkific shows it only once.

> On Thinkific Plus, a **single sign-on signing secret** is shown once next to the token. Copy it too: with it, students open lessons already signed in to your school.

## Enter it on the Website step

In your Yallapp dashboard, open **App setup › Website** and choose **My Teachable or Thinkific school**, then **Thinkific**. Enter your **School subdomain** (for your-school.thinkific.com, enter your-school), paste the **Access token** and, if you have it, the **SSO signing secret**. Select **Save & continue**. We check the token with Thinkific before saving.
`,
  }),
  doc({
    slug: "simplybook",
    section: "Your content",
    title: "Connect SimplyBook.me",
    description: "Connect your SimplyBook.me account to a Bookings app with its API key and an API user.",
    steps: true,
    body: `Your Bookings app can take its services, team and free times from SimplyBook.me. Customers book, see and cancel their appointments in the app.

## Before you start

- A SimplyBook.me account with the **API** custom feature (a paid feature)
- Your Yallapp app type set to **Bookings**

## Turn on the API in SimplyBook.me

In SimplyBook.me, open **Custom Features** and turn on **API**. Then open its settings (**Settings › Integrations › API** in the new admin) and copy the **API key**.

## Create an API user key

In the API feature's settings, under **API user keys**, create a key for an admin user of your company (or a user you add for the app). Bookings from the app are made with this user's access. The user's password works too, but a key is better.

## Enter them on the Website step

In your Yallapp dashboard, open **App setup › Website** and choose **My SimplyBook.me account**. Enter:

- **Company login**: the login you sign in to SimplyBook.me with, also the first part of your booking site's address (mycompany in mycompany.simplybook.me)
- **API key**
- **API user login** and **API user key or password**
- **API host**: leave it empty unless your account is on another SimplyBook domain than simplybook.me

Select **Save & continue**. We check them with SimplyBook.me before saving.
`,
  }),
  doc({
    slug: "no-website",
    section: "Your content",
    title: "No website: manage everything in Yallapp",
    description: "Run a store, restaurant, academy, bookings, real estate, news, events or charity app without a website, with your content in the Yallapp dashboard.",
    steps: false,
    body: `You don't need a website to have an app. Choose **I don't have a website** on the Website step (for Real estate apps, **Listings managed in Yallapp**; for Events & tickets apps, **Events managed in Yallapp**), and new pages appear in your dashboard's menu for your content.

## What you manage, by app type

- **Store**: products, categories, stock and shipping on the **Products** page, and orders on the **Orders** page. Customers pay by card through iyzico, Kashier, Fawaterk, Stripe or PayPal. See [Products, orders and shipping](/docs/store-orders) and [Card payments](/docs/card-payments).
- **Restaurant & café**: dishes, their options, opening hours, pickup and delivery on the **Menu** page, and orders on the **Kitchen** page. See [Restaurants and cafés](/docs/restaurants).
- **Academy**: courses, sections and lessons on the **Courses** page, and orders for paid courses. See [Courses without a website](/docs/courses).
- **Bookings** and **Services & companies**: services, your team, working hours and booking rules on the **Services & team** page, and appointments on the **Appointments** page. See [Services, team and appointments](/docs/bookings).
- **Clinic**: services, your doctors and your intake form on the **Doctors & services** page, and visits on the **Visits** page. See [Clinics: doctors, visits and the intake form](/docs/clinics).
- **Gym & fitness**: classes and coaches on the **Classes & coaches** page, your weekly classes on **Timetable**, plans on **Membership plans** and who has one on **Members**. See [Gyms and studios: timetable, classes and memberships](/docs/fitness).
- **Real estate**: properties on the **Listings** page and messages on the **Inquiries** page. See [Listings and inquiries](/docs/real-estate).
- **News & blog**: articles and sections on the **Articles** page, with breaking news sent to your readers' phones. See [News and blog apps](/docs/news).
- **Events & tickets**: events, ticket types, sales and attendees on the **Events** page, and tickets checked at the door on the **Check-in** page. See [Events and tickets](/docs/events).
- **Charity & donations**: campaigns on the **Campaigns** page, and donations and donors on the **Donations** page. See [Charity and donation apps](/docs/donations).

## Sign-in, notifications and settings

Your customers sign in with a code we send on WhatsApp. Two more pages appear in your menu: **App sign-in** for the sign-in rules (see [App users and sign-in](/docs/app-users)) and **App notifications** to send push notifications (see [Push notifications with Firebase](/docs/push-notifications)).

## Where your data is kept

Your content and your customers' accounts, orders and appointments are kept by Yallapp, on servers hosted by webek.org. Payment keys are encrypted.

## Changes show right away

What you add or change shows in the app right away, without a new build.
`,
  }),

  // -------------------------------------------------------------------------
  doc({
    slug: "setup-steps",
    section: "Your app",
    title: "The setup steps",
    description: "App setup one step at a time: app type, website, branding, store listing and publishing.",
    steps: true,
    body: `**App setup** in your dashboard takes you through five steps. Each one is saved when you select **Save & continue**, and you can come back to any of them later. Your first build starts when the last step is done.

## Your first app

On the **Overview**, **Your first app** lists every step from here to the stores: the five setup steps, then your plan activated, a first build, **Ready for the stores** (what Google Play and the App Store check, and how much is still missing) and **On the stores**. The next step has a button that takes you there. Select **Hide the guide** if you don't need it, and **Show the guide to your first app** under **App setup** brings it back. It goes away by itself once a store shows your app.

## App type

Choose **Academy**, **Store**, **Bookings**, **Real estate** or another kind. See [Choose your app type](/docs/app-types).

## Website

Choose where your app's content comes from and connect it. The choices depend on your app type: see [Where your app's content comes from](/docs/content-sources). For your own API, the step has a live check: see [Connect your own API](/docs/my-own-api).

## Branding

- **App name**: up to 30 characters, shown in the app and the stores.
- **Name under the app icon**: up to 12 characters, shown on the phone's home screen.
- **App icon**: a PNG, 1024 × 1024 pixels, without transparency.
- **Logo**: a PNG or SVG, shown on the sign-in screen.
- **Primary color** and **Splash screen background**: the color of buttons and highlights, and of the screen shown while the app opens.
- **Template**: Classic, Bold or Minimal, and the **Font**.

The live preview shows your choices as you go. Your pages, the secondary color, corners and cards are set later in [Pages and look](/docs/pages-and-look).

## Store listing

- **Android package name** and **iOS bundle ID**: your app's permanent identifiers, like com.yourbrand.app. Use lowercase words separated by dots. The package name can't be changed once your app is on Google Play, and the bundle ID must match the one in App Store Connect.
- **Store title** (up to 30 characters), **Short description** (up to 80 characters, shown under the title on Google Play) and **Full description**.
- **Support email** and **Privacy policy URL**: both stores require them.
- **Screenshots**: 2 to 8 Google Play phone screenshots, and up to 10 iPhone screenshots at 1320 × 2868, 1290 × 2796 or 1260 × 2736 pixels. PNG or JPEG, without transparency. Don't show prices or buy buttons in iPhone screenshots.
- **Tablets and iPads** (optional): up to 8 Google Play tablet screenshots, at least 1080 pixels on the short side (shown for 7-inch and 10-inch tablets), and up to 10 iPad screenshots at 2064 × 2752 or 2048 × 2732 pixels. The App Store asks for iPad screenshots when your iPhone app runs on iPad.
- **Frame the screenshots** (optional): each one is sent in a thin phone frame on your app's main color with a caption above it. Write the captions one per line, in the order of your screenshots.
- **Language of these texts**, and **the listing in your app's other languages**: when your app has more than one language, write the title, descriptions and captions in each. Google Play and the App Store show people the texts in their language; a language you leave empty shows the main texts. When we publish for you, each new version sends the listing in every language with its screenshots.

## Publishing

- **App Store Connect API key**: the Issuer ID, Key ID and private key (.p8) from **App Store Connect › Users and Access › Integrations › App Store Connect API**, with the App Manager role. It's needed to sign your iOS app; without it you get the Android app only.
- **Push notifications** (optional): choose **Yallapp sets up notifications (recommended)**, or upload the google-services.json and GoogleService-Info.plist files of your own Firebase. See [Push notifications with Firebase](/docs/push-notifications).
- **Every plan**: also a **Google Play service account key** (JSON), so we can upload to Google Play for you, unless you asked our team to publish the app (**Publishing** page). See [Publish on Google Play](/docs/google-play).

Keys are encrypted, never shown again, and used only for the builds you start. You can remove them at any time.

---

When you finish, your first build is queued. Follow it on [Builds & downloads](/docs/builds).
`,
  }),
  doc({
    slug: "pages-and-look",
    section: "Your app",
    title: "Pages and look",
    description: "Build your app's pages with blocks, set the bottom tabs, choose the look and publish without a new build.",
    steps: false,
    body: `The **Pages & look** editor in your dashboard is where you build your app's screens, like a site builder. When you publish, your app shows the new pages the next time it opens, without a new build or a store update.

## Start from a design

Every kind of app has three or four ready-made designs, such as Classic academy, Online courses, Coaching and Kids academy for an academy, or Fashion, Grocery and Electronics for a shop. A design is a whole starting point: the bottom tabs, a home page of blocks with your own lists in them, and a look (template, corners, cards, font and a secondary color).

- In the **Branding** step, choose a design under **Design**, or **Keep my pages**.
- In **Pages & look**, open **Start from a design** and select **Use this design**.

A design replaces your draft, never what your app shows: your published pages stay until you publish. Its blocks come with sample texts, marked **Sample text** in the editor until you change them. Write your own before you publish. A Contact block gets the website, email and WhatsApp number you gave us, and is left out when there are none.

## Pages and blocks

A page is a stack of blocks. Add a block from **Add a block**, then drag it up or down to change the order. The blocks, in the groups the editor shows them:

**Content**
- **Banner**: a wide image with a heading
- **Slider**: banners people swipe through, moving on their own if you like, with dots. A slide without an image shows your colors behind its text
- **Text**: paragraphs, headings and links
- **Image** and **Video**
- **Button**: opens a page, a screen, a course or product, or a web address
- **Notice**: a colored bar for news, good news or a warning, with an optional link

**Lists**
- **List**: your own courses, products, services, posts or listings, as cards
- **Categories** and **Search box**
- **Continue learning**: the student's current course (Academy apps)
- **Quick links**: tiles with an icon and a label, in rows or in one row to swipe
- **Team**: people with a photo (or their initials), a role and a few words: teachers, doctors, coaches or staff
- **Numbers**: two to four big numbers with a label

**Engage**
- **Testimonials**: what customers say, with their name, role, photo and stars
- **Questions**: questions whose answers open on tap
- **Countdown**: the days, hours, minutes and seconds left until a date. After the end it shows the text you wrote for it, or hides itself

**Contact**
- **Contact**: buttons to call, chat on WhatsApp, email, get directions (to your address or exact map position) and open your website. Fill in only the ones you want
- **Opening hours**: your hours for each day, with **Open now** or **Closed now** in the phone's time. Add a day twice for a break, list your holidays and add a note
- **Social links**: buttons to your Instagram, Facebook, X, TikTok, YouTube, LinkedIn, Snapchat, Telegram or WhatsApp channel, each with its name

**Layout**
- **Web page**: a page of a website, inside the app
- **Space**: room between blocks

Each block can show to everyone, only to people who are signed in, or only to people who aren't. Texts in blocks, also each slide's, quote's, question's and person's, can be written in every language your app has.

## Bottom tabs

Choose the tabs at the bottom of your app, their labels and icons, and what each one opens: one of your pages or a built-in screen such as courses, search, favorites, cart, orders, appointments, messages or the account.

## The look

- **Template**: Classic, Bold or Minimal
- **Light, dark or the phone's setting**, and whether people can switch in the app's settings
- **Font**, a **secondary color** for progress and highlights, **corners** (sharp, soft or round) and **cards** (flat, outlined or elevated)

Your main color and logo come from the Branding step.

## Drafts and publishing

Everything you change is saved as a draft while you work, and the editor shows **Unpublished changes**. Select **Publish** when you're ready. To start over, discard the draft and go back to the published pages. Until you publish for the first time, your app shows starting pages made for its type.

> On WordPress, the Yallapp plugin fetches your published pages and fills them with your own content. To see a change at once, use **App pages and look** in the plugin's settings.

## Built-in screens

Course pages, lessons, quizzes, product pages, the cart, booking a time, listing details, search with filters and the account are built-in screens, not blocks. Tabs, buttons and cards open them.
`,
  }),
  doc({
    slug: "preview-your-app",
    section: "Your app",
    title: "Preview your app",
    description: "Try your real app in your browser or on your phone before you build it, with your current setup, content and pages.",
    steps: false,
    body: `**Preview your app** in your dashboard runs your real app in your browser, with your current setup and content, before you start a build. Use it to check that the app type, the content, the branding, the template and font, the pages, the bottom tabs and the languages are right. Nothing in the preview is published or sent to the people who use your app.

## Open the preview

1. In your dashboard, select **Preview your app** in the menu. The overview, every setup step and **Pages & look** have the same button.
2. Your app opens in a phone frame. Use **Light** and **Dark** to see both looks, and **Language** to switch between your app's languages.
3. After you change something, select **Reload after changes**.

## Open it on your phone

Scan the QR code next to the preview with your phone's camera. The link works for an hour: open the preview again in the dashboard for a new one. On an iPhone the preview follows the iPhone rules, so paid courses show no purchase button.

## Before your setup is complete

The preview works from the moment you choose your app type. Until a step is done, it uses placeholders, such as "Your app" for the name, and the page lists what's still missing. Until you choose where your content comes from on the **Website** step, the preview shows only that.

## Published pages and drafts

- Apps whose content is managed in Yallapp or comes from a connected platform can show the draft from **Pages & look**: select **Draft from Pages & look** above the phone.
- WordPress sites and your own API get pages only once you publish them, so their preview shows the published pages.

## Signing in

The preview never sends sign-in codes. To try the screens people see once they're signed in, sign in with your **store review number** and its fixed code:

- Content managed in Yallapp or a connected platform: set them on **App sign-in**.
- WordPress: set them in the Yallapp plugin's settings, under store review access. If the preview says signing in works only in the installed app, update the Yallapp plugin.
- Your own API: see [Connect your own API](/docs/my-own-api#let-the-app-preview-reach-your-api).

## What works only in the installed app

- Push notifications
- Pages from the web inside the app, such as lessons shown as web pages, embedded videos, checkout and payment pages. The preview shows a short note there and can open the page in a new tab.
- Checkout and payments: the preview never takes a payment
- Protected videos and screen capture protection

Your app's name under the icon, its icon and its store listing come with a build.

## If the preview can't reach your content

- **WordPress:** a security plugin or your host may block requests from other addresses. Allow https://yallapp.com.tr, or ask your host to.
- **Your own API:** allow requests from https://yallapp.com.tr, as [Connect your own API](/docs/my-own-api#let-the-app-preview-reach-your-api) shows.
- **A WordPress app that isn't active yet:** your site answers the preview once the Yallapp plugin is connected and the app's plan is active. Apps without a website can be previewed at any time.
`,
  }),

  // 129.30 Yallapp Studio's editor, element by element; its premium elements; its ready sections, templates and demos.
  doc({
    slug: "studio-elements",
    section: "Your app",
    title: "The Studio editor: every element",
    description: "Every element of Yallapp Studio's editor, what it does and its settings: layout, content, lists and cards, the page's header and bottom tabs, motion, taps, tablets and working faster.",
    steps: false,
    figures: ["studio-editor"],
    body: `In [Yallapp Studio](/docs/yallapp-studio) a page is made of elements: drag one from **Elements** and drop it anywhere on the phone, or search for it with **Search for an element**. Select an element on the page or in **Page layers**, and its settings open beside the phone in three tabs: **Design**, **Motion** and **Data**. This page lists every element and every setting.

The photo-first elements Studio's demos are made of, like the photo hero and the live order card, are on [Premium elements in Studio](/docs/studio-premium-elements). Ready-made sections and whole pages are on [Ready sections, templates and Studio's demos](/docs/studio-templates).

## Layout elements

They hold other elements and place them.

- **Row**: side by side. **Space between** sets the gap, **Spread** how they share the row (**Start**, **Middle**, **End**, **Spread out** or **Even**) and **Line up** how they sit across it (start, middle, end or **Stretch**). **Scrolls sideways** makes a row wider than the screen that people swipe.
- **Column**: one under the other, with the same settings.
- **Layers**: one over the other, like words over a picture. Each element inside can have its **Place on the picture**, across and down in percent, for a spot people tap on a photo, or line up as in a column.
- **Grid**: tiles in **Columns**, with **Space between**.
- **Slider**: slides people swipe. **Shown at a time**, **Seconds per slide** (2 to 10), **Plays by itself**, **Shows where it is** (**Dots**, **Lines that fill** or a **Number**) and **Proportions** (16:9, 4:3 or square). **Slides' words** and **Darken the slides' pictures** change every slide at once; each slide can still be changed on its own.
- **Space**: empty space, as high as you set it.
- **Questions**: questions that open to show their answer. Each one's question is in **Its question or tab name**; its answer is what it holds.
- **Tabs**: parts people switch between. Each tab's name is in **Its question or tab name**.
- **Photo hero** and **Map header**: covers with elements over them; and in the **Premium** group, the **Hero slider**, **Card carousel**, **Video banner**, **Parallax banner**, **Glass card** and **Profile card**. All of them are on [Premium elements in Studio](/docs/studio-premium-elements).

**Put in a** Row, Column or Layers wraps the selected element in a new one.

## Content elements

- **Text**: your words, with the **Font**, **Weight**, **Size**, **Line height**, **Letter spacing**, **Italic**, **Underline**, **Struck through** (an old price), **Capitals**, where the text lines up and **Lines at most**. **Text style** makes it follow one of the project's styles (**Heading**, **Subheading**, **Body text** or **Button**).
- **Picture**: from your Media or from Yallapp's pictures. **Fit** is **Fill the space** or **Show it whole**; **Proportions** keeps its shape; **Colour over the picture**, with its **Strength**, and **Shade for the words** keep words on it easy to read. **Photo in black and white** shows it in black and white.
- **Button**: its words, an **Icon** first or last with its **Icon size**, and what it opens under **When the customer taps**.
- **Icon**: one icon, at the size you choose.
- **List**: your entries, in a card. It is named after what it shows: products, courses, services, articles, posts, listings, events, campaigns, delivery services, restaurants, vehicle types, school news or course bundles. See the next part.
- **Categories**: your categories, as **Chips**, **Tiles**, **Pictures** or **Round pictures**.
- **Video**: a YouTube, Vimeo or MP4 address, which **Plays by itself** if you like.
- **Form**: your **Questions** (a short or long answer, an email, a phone number, a number or a choice), each **Required** or not. **Answers go to** your email or the chat; set the **Button text** and the **Text after sending**.
- **Map**: **The place**, by latitude and longitude, with a place name.
- **Ratings**: stars, from 0 to 5 by halves, and the words beside them.
- **Search**: a search box, with the words shown in it.
- **Divider**: a line between parts.
- **Countdown**: the days, hours, minutes and seconds until **Ends at**. **Once the time is up** shows your words, or nothing when it's empty.
- A **List** with an icon on each line: **One line each**, and the **Icon of each line**.
- **Coupon code**: **The code** (letters, numbers, - and _), which people copy with one tap. Its **Look** is **Classic**, **Ticket** or **Glass**, and **One of your shop's coupons** shows one of your shop's codes instead, left out while none is valid.
- **Flash sale**, in the **Premium** group of a project that sells products: your flash sale with its countdown, on [Premium elements in Studio](/docs/studio-premium-elements).
- **Greeting**, **Live order**, **Live card**, **School day** and the **Student's card**: drawn from the person signed in, on [Premium elements in Studio](/docs/studio-premium-elements).
- In the **Premium** group: **Stories**, **Ticker**, **Gallery**, **Before and after**, **Progress segments**, **Testimonials**, **Pricing**, **Numbers**, **Progress**, **Timeline**, **Bento grid**, **Badge**, **Action bar**, and under **Maps** the drawn maps in their premium looks, on the same page.
- In a multi-vendor app, **the multi-vendor section**: the address and search, the kinds of places, the offers, the cuisines and departments, the club, the places or order again, filled from your places. For places, choose the look, which places (all, restaurants or groceries), the order, a tag, free delivery only, how many (up to 40) and what each place's card leaves out (the offer, rating, delivery time, delivery fee or smallest order).

## Lists and their cards

On the **Data** tab, a list has:

- **Shows**: which entries, and **As**: a **Grid**, a **List** or a **Carousel**.
- **How many**, and **Order**: newest, most popular, lowest or highest price.
- **Featured only**, one **Category**, **On sale only**, and for products **What this person opened lately**, kept on their phone and hidden until they open a product.
- **Card**: **The app's card**, or **My own card**. **Design the card** opens one entry's card: lay it out with any elements, and set each one's **Shows from the entry** to **The title**, **The line under it**, **The picture**, **The price**, **The badge** or **The rating**. Every entry is drawn with your card.
- For products, **Sale on the cards**: **A chip with the share off**, **A ribbon across the corner** or **The prices only**, with **A small countdown when the sale ends soon** and its **Sale colour**. In your own card, an element can show **The share off (sale)** or **The price before the sale**.

Studio's page shows your own entries, or sample ones until you add yours, so you see the real card.

## Settings every element has

- **Size and place**: **Width** and **Height** each **Fill** the space, **Hug** the content or are **Fixed**; **Lowest height** and **Proportions**; **Space inside** and **Space outside**, the same on opposite sides or each side on its own; **Fixed on the screen**, at the top or the bottom.
- **Colours**: **Background**, **Text colour**, a **Gradient** of two colours at an **Angle**, and a **Picture behind it**. **In dark mode** gives the background, the text and the border their own colours by night.
- **Shape**: **Corners**, or **Each corner on its own**; **Shadow** (none, light, medium or strong); **Border**; **Opacity**; **Turn**.
- **Motion**: **When it shows** (fade in, slide up, down, from the start or the end, or grow) with its **Time (ms)** and **Wait before (ms)**, played once when the element first comes onto the screen as people scroll to it; **While tapped** (shrink or bounce); **Again and again** (pulse, float or shake). **Play it** shows it on the phone. Phones set to reduce motion show it still.
- **When the customer taps**: **A screen of the app**, **A page**, **A web address**, **One entry** or **A course**.
- **Shows on** Android, iOS or both, and **Who sees it**: everyone, people signed in, or people not signed in.
- **Hide in the app (kept here)**, **Lock on the canvas**, and its **Name in the layers**.

## Phones and tablets

Check each page on a **Small phone**, a **Large phone** and a **Tablet**, in light and dark. On the tablet, what you change is **Changing it for tablets**: widths, heights, spacing, columns, slides shown at a time and text. Phones keep theirs, and **Same as on phones** takes it back.

## The page, its header and its tabs

- **Header**: **No header**, or one of six: **1 Logo in the middle**, **2 Title + search**, **3 Logo + cart + account**, **4 Clear over the picture**, **5 The page's title and buttons** and **6 Greeting with the person's name**. Choose its buttons (menu, search, cart, notifications, chat, account) and its colours, in dark mode too. A clear header lies over the page's first element, from the very top. A **Premium style** (a large title, frosted glass, a photo cover, your brand in the middle, or a title with search; and **Petal**) is drawn in place of the type: see [Premium elements in Studio](/docs/studio-premium-elements).
- **Page background**, **Bottom tabs under this page**, and **The app's screen under this page**: the app draws one of its own screens (its lists, forms or map) under your elements, and your header becomes its title.
- **Bottom tabs**: up to ten. Up to five show in the bar; with more, the fifth becomes More and holds the rest. Each tab has its name and icon. Under **How the bar looks**, choose the **Design** (Classic, Pill, Minimal, Dot, Line, Bubble, Glass, Notch, Lift, Outline, Square, Names only, Island, Segment, Folder tab, Drop, Glow, Colours, **Floating pill** or **Small dock**; and **Petal with a raised bloom**), the **Open tab** and **Other tabs** colours, **Corners**, **Space around it (floating)**, the names' font, **Names** (always, open tab only or icons only), a **Round button in the middle** and **The account tab shows the person's photo**.
- **System screens' look**, with nothing selected: the look of the app's own screens (the account, settings, notifications, sign-in and more) for the whole project.

## Working faster

- **Copy**, **Cut** and **Paste**, also onto another page or into another project; **Duplicate**; **Copy style** and **Paste style**; **Move up** and **Move down**; **Select what holds it**.
- Arrows move an element among its neighbours, Delete deletes it, Ctrl+Z undoes, Ctrl+D duplicates, and Ctrl+C and Ctrl+V copy and paste (⌘ on a Mac). Press ? for every shortcut.
- Drag an element's corner to make it bigger or smaller; hold Shift to keep its shape, and double click the corner for its own size again.
- **Text styles**: change a style once and every text using it changes, on every page.
- **Pictures**: drag one of **Your pictures** or **Yallapp's pictures** onto the phone.
- **Import a design…**: SVG files from your design tool, a Figma link, or a .yallapp file. **Export this page as a file**, the selected element, or **Export the whole project as a file** moves designs between projects and accounts.
- **Published versions**: **Bring back** an earlier publish as your draft; what's live stays until you publish again.

**Undo** and **Redo** go back and forward, and the page is saved as you go. **Publish** sends it to your app, which shows it the next time it opens.
`,
  }),
  doc({
    slug: "studio-premium-elements",
    section: "Your app",
    title: "Premium elements in Studio",
    description: "Studio's premium library for every project: sliders, stories, tickers, video and parallax banners, galleries, quotes, plans, numbers, progress, timelines, bento grids, glass cards, the maps' looks and live routes, the live cards, premium headers and the app's own screens in a premium look.",
    steps: false,
    figures: ["food-delivery-sig-b-home", "rides-sig-b-home", "taxi-sig-b-home", "premium-academy-sig-b-home"],
    body: `Studio's demos and their Signature looks are made of these elements, and every project can use them: find them under **Elements** in the [Studio editor](/docs/studio-elements), most of them in the **Premium** group, its maps under **Maps**. Each one is made of settings you change, like any element. Studio's page draws them as the app does, in light and dark, right to left in Arabic, and phones set to reduce motion show them still. The ones drawn from the person signed in show a sample in Studio and nothing in the app for someone signed out or with nothing to show.

## Photo hero

A photo with a shade and elements over it: a big welcome, a photo tile with its caption, or an offer banner. Choose the **Picture**, the height and the **Corners**, and add any elements over it: words, a search box, buttons. **Last element over the foot** makes the last one hang over the photo's edge, like a search card or a route card. **Slow zoom on the photo** makes it grow slowly, again and again. A page without a header that starts with a cover shows it under the phone's status bar, and a clear header lies over it.

## Shade for the words

A shade over a picture so the words on it read: on a photo hero, a **Picture**, or any element with a **Picture behind it**. Choose its colour, how dark it is **At the start** and **At the end**, and **Across, from the start** to darken it from one side instead of top to bottom.

## Photos in black and white

A **Picture**, a **Photo hero** or a **Parallax banner** can show its photo in black and white: turn on **Photo in black and white**. A picture in a list's own card, bound to the entry, can too. Under the element's shade it reads as two tones. Monochrome luxe shows every photo this way; pages saved before keep their photos in colour.

## Hero slider and card carousel

Two looks of the **Slider**. The **Hero slider** shows full-width photos under a shade, each with a small line, a big headline and a button, a line for each slide filling while it waits, and **Slow zoom on the photos**. The **Card carousel** shows rounded photo cards, the next one peeking, that move one at a time, with its dots in a **Frosted pill** over their foot. **Indicator sits at** the top or **The foot**, as far **From the edge** as you set and in **Its colour**, with a **Count beside it** like "1/3" or "01/03". A slider stops moving on by itself while it's off the screen.

**Progress segments** is a bar of short segments, like 18 lessons with 11 done. With **The student's course in progress**, the app shows the student's own lessons, and leaves the bar out when they have no course in progress.

## Stories

A row of round photos in rings, with their titles under them. A ring is lit in your colours until the person has seen the story on their phone, then turns quiet; its **Ring** can also be **Always lit (an offer)**, **Quiet** or **Dashed (all of them)**, in its own **Ring colour**. A tap opens the stories full screen one after another, a line for each filling at the top while it shows (**Each story shows for** 2 to 15 seconds): a tap on one side moves on or goes back, holding pauses and swiping down closes them. Each story has its photo, its **Title under the ring**, its **Line over the photo** and a link its Open button opens: a page, a screen of the app, an entry or a web address. Without a photo, a story shows initials or an icon on its colour.

## Ticker

An endless band of **Words, a line each**, or of **Logos or photos**, with an icon **Between them**. Set its **Speed**, whether it **Runs** **Toward the start** or **Toward the end**, and whether it **Stops while pressed**. It can be **Turned** a little, reaching past the screen's sides, with **A dot between the words**, or **Each in an outlined pill**. Screen readers read it once, and it stands still while it's off the screen.

## Video banner and parallax banner

The **Video banner** plays a muted, looping video from your Media over its **Poster, shown first**, under a shade, with your words and buttons over it and a round button to play and pause it. With **Plays by itself, muted and looping**, it plays only while it's on the screen, and waits on its poster on phones that reduce motion or save data.

The **Parallax banner** is a photo banner whose photo moves slower than the page as it scrolls: **Photo moves at** 10 to 90% of the page's speed. Both banners can show their **Words in a frosted panel**, and under a clear header both are covers, like a photo hero.

## Gallery

1 to 30 photos, each with its caption, as a **Masonry** of 2 or 3 **Columns**, a **Bento of photos**, or a **Filmstrip** that scrolls sideways. Choose the **Photos' corners** and the **Captions over the photos**, on a shade or **In a frosted pill**. A tap opens the photos full screen: swipe through them, pinch to zoom, each with its caption. A photo can open a link instead, like a cuisine's restaurants.

## Before and after

Two photos one over the other, with a divider people drag with a finger or move with a tap; the photo before is on the start side. Each photo has its **Label on the photo**, and **Divider starts at** sets where the divider starts.

## Motion as people scroll

On the **Motion** tab, **When it shows** plays once, when the element first comes onto the screen: in the app as people scroll to it, and on Studio's page when it comes into view. Phones and computers set to reduce motion show it still.

## Testimonials

Quote cards with the person's photo (else their initial), name, role or city, stars and quote, **Side by side, to swipe** or **Under each other**. Write up to 12 quotes, in each of your app's languages, or **Show real reviews from the app**: a course's or a product's approved reviews of 4 stars and up with words. Your quotes show while there are none.

## Pricing

Plan cards with their name, their price "/ month" or "/ year" in the **Currency** you choose, what each one includes with a check, a button, and the **Most popular (highlighted)** one in your two brand colours. A **Monthly / yearly switch** can sit over them. No price is filled in for you: until you write one, Studio shows **Set a price** where it goes, and the app shows none.

## Numbers

Big numbers with their labels, words before and after them ("+", "%", " min") and an icon, counting up once when they show. Show them **In cards** or with **Lines between them**, and one of them **In the second colour**. **Show the values without counting up** keeps them still.

## Progress

Bars with their label and share, **Rings** with the share inside, or **Segmented bars**, filling once when they show. A ring has its **Ring size** and **Thickness**, and can have **Tick marks**, **A knob at the end**, and a **Photo inside the ring** with a **Chip over the photo**.

## Timeline

Steps with a dot each on a line, with a date, a title and a text; the steps up to **The step it is at now** are done in your colour. Lay it **Down the page**, **Across**, or **Across, a bar over each**. For a school day or a trip, use **Times in a column at the start**, **The current step as a card** and **Dates in a monospaced font**.

## Profile card

A person's or a place's card: its cover photo, a round photo or a rounded square (**Photo shape**), the name and role, two badges and two buttons you change like any element, and up to 6 **Social links**.

## Bento grid

Tiles of mixed sizes (**One cell**, **Wide**, **Tall**, **Large** or **Across all**) in 1 to 4 columns, each on its photo under a shade, on a gradient or on a soft card, with its icon, title, text and link. Its **Tiles' words** can sit **On frosted glass**, with a **Chip at its top**.

## Glass cards, tickets and textures

A **Row**, **Column**, **Layers**, **Grid** or **Profile card** can take a **Premium card style**: **Frosted glass** that blurs what's behind it (its **Blur** and **How white**), a **Border in two colours**, a **Glow inside** and a **Soft shadow**, together as you like. **Ticket, perforated** cuts round notches into both edges with a dashed line between them, across or **Perforated down instead of across**, like a boarding pass or a school pass. **Texture** adds grain, a dot grid, a grid or stripes. **Glass card** in the Premium group is a column of frosted glass with a border in two colours.

## Badge

A badge or chip with its words and icon: **Pill**, **Outline**, **Gradient**, **Glass**, or **Gradient words**, a heading in your two brand colours without a chip. Put it in a row beside a heading.

## Action bar

**A bar with a button** at the page's foot, with its label, like a price you write yourself, that **Stays at the foot while the page scrolls**, above the tabs; **A floating round button**; or **A floating card** with an icon at its start.

## Map header

A drawn map at the top of a page, with its **Markers**, the **Markers' icon**, **Markers' colour** and **Markers' tile**, and **The person's dot in the middle**. **In the app, the free taxis near the person** shows the real taxis, live, in place of the markers. With **Last element over the foot**, the last element becomes a sheet over the map's foot.

## The maps' premium looks

A map header can take a **Map look**: **Living map** (a curved river with its island, streets, avenues and parks), **Horizon** (the city tilted towards a foggy horizon, with room for a headline over the fog), **Two inks** (printed in the markers' two colours, the markers as roof signs, with a checker band at its foot) or **Radar lens** (a round radar with 1, 3 and 5 minute rings and a slow sweep, the taxis around with their trails). The app draws each one, by day and by night, without map tiles, and turns it for Arabic.

Every look can have **Labelled pins** (Home, Office), **Words on the map**, **Where the person's dot is** and **How the markers look**: a tile with the icon, a car from above, a roof sign or a token with a trail. Under **Maps** in the Premium group, they're ready as **Living map**, **Horizon map**, **Two-ink map**, **Radar lens** and **Live route map**.

## Live route

**A route** on any map look is drawn through its points, solid up to where the vehicle is and dashed after it, the vehicle pulsing, with a chip at each end and a bubble by the vehicle, like "3 min". With **In the app, the route follows** set to **The person's ride on its way** or **The person's shipment on its way**, the app draws their own ride or shipment from its real places, and nothing when there is none.

## Greeting

Good morning or good evening with the person's first name, in the app's language. **Its words** can be your own instead, with {name} where their first name goes, and **Without a name** is what people who aren't signed in see: "Where to, Omar?" and "Where to?". The header **6 Greeting with the person's name** puts the greeting and today's date at the top of the page, with its buttons beside it.

## Live order

For food delivery and multi-vendor apps: the person's order on its way, with what it is, how far along it is and the minutes left. Choose **Whose order** and its icon, and its **Look**: a **Card**, **Big minutes, stages as bars**, **Photo in a progress ring**, **Slim pill with Track** or **Named stages on a line**, with its **Accent** and **Accent at night**.

## Live card

For delivery, ride, taxi and travel apps. **What it follows**: **Their shipment on its way**, **Their ride**, **The taxis near them** or **Their next trip** (their soonest booking: its city, the days to it, the stay and its legs). **How it looks**: **A card with the stages**, **The driver and the car** (their photo, car, rating and plate, with a call button), **One line**, the same premium looks as the live order, **A ticket** (the trip's first flight as a boarding pass, with the airports' codes, the times, the seats and a button for the boarding pass) or **The number, large** (the minutes to the pickup with the driver and the car, or how many free taxis are around). **Photo while the driver has none** fills in until the driver adds theirs.

## School day

For schools: one part of a family's school day, from the parent's own children. **Which part**: **The greeting with today's date**, **The children to switch between**, or **Today: check-in, class and bus** for the chosen child: in at the gate, the class now and the next, and the bus home. The school in 3D has its own parts: **The school as a model, with the bus** (your school's name on its brass plaque, and the child's bus on the road, as far as the stops it has passed), **What the child is doing now** (with the minutes while the bus comes and a button to it on the map), **Today's date**, and **Homework: the notebook**, **Fees: the card** and **News: the bell**, each over what waits there. The notebook and the card take your app's main colour. Apps published before these parts leave them out until they are updated.

## The student's cards on a photo

For academies, the **Student's card** shows **The course they're taking**, their **Learning streak**, their **Next live class** or **This week's learning time**. Its **How it looks** can be **A card**, **On a photo** or **In a gold ring**. On a photo: the course over its picture under a dark shade, the lesson and the minutes left on one chip, how far they are in gold and a round play button; the live class's time in gold over its name; the streak as one figure. In a gold ring: the course's photo in a round frame with a gold ring filled to how far they are, the lesson on a chip and a button to resume it. Under a streak, **This week's days** shows the days they learned in gold and today ringed, as **Round letters** or **Short pills**.

## Ratings on a card

In a list's own card, set an element's **Shows from the entry** to **The rating**: the entry's rating with a star, after the element's own words, like "Omar Farouk · 4.8/5". Nothing shows for an entry without one.

## Borders by night

Once an element has a **Border**, **In dark mode** gives it its own border colour by night.

## Floating bars

Under **Bottom tabs**, two designs float over the page in their own colours, and the page goes on under them. **Floating pill**: the open tab a filled pill with its name, the others icons only. **Small dock**: a capsule in the middle as wide as its icons, the open tab a filled circle.

**Petal with a raised bloom**, Leqaa's bar, floats too: a bar on a soft wash of the open tab's colour toward its foot, the open tab on a petal-shaped leaf of its colour with its name, and the middle tab (of three or five) a raised bloom, a petal-shaped button in its colour ringed in the page's colour, with its name under it. Leqaa's middle tab is Send, its cart.

## Places as chips, a deck and the address bar

In a multi-vendor app, the places can show as **Chips** (each place's photo beside its name, rating and time), or as a **Deck of cards**: the open place in front with its club benefit or offer, the next two peeking behind it, and a swipe bringing the next one. The address and search can show as a **Bar** with the soonest time an open place delivers in.

## Flash sale

In a project that sells products, the **Flash sale** element in the **Premium** group shows one of your flash sales from **Delivery & offers**: its products with the price before and after, the share off, a live countdown and, when the sale has a number of units, a stock bar. Choose its **Look** (**Banner**, **Carousel** or **Grid**), **Which sale** (**The one ending soonest**, or one of yours by its name), **How many** products (1 to 12), the **Live countdown**, the **Stock bar (when the sale has a number of units)** and its **Colour**. Without a flash sale, it shows the products on sale now. It's left out of the app while nothing is on sale, and hides once the sale is over. The countdown ticks every second; on phones set to reduce motion, only the numbers change. A sale on one product shows as one wide card: its photo beside its name, its prices and the share off. Your flash sales are set on [Delivery days, gifts and flash sales](/docs/delivery-and-offers).

## Sales on the cards

A product's sale shows wherever the product does. On a list of products, **Sale on the cards** sets how: **A chip with the share off**, **A ribbon across the corner** or **The prices only**, with **A small countdown when the sale ends soon** and its **Sale colour**. In a card you design, set an element's **Shows from the entry** to **The share off (sale)** or **The price before the sale**. The app's own product cards and product page show the sale price, the price before it, the countdown and the stock bar.

## Coupons in a premium look

The **Coupon code** element's **Look** can be **Ticket** or **Glass**, besides **Classic**, each with a button to copy the code. With **One of your shop's coupons**, it shows the coupon with the code you write, or your first one with **Show in the app**, and it's left out while none is valid.

## Premium headers

Select the page's **Header** and choose a **Premium style**, drawn in place of the header's type: **Large title**, a big title with a **Line under the title**; **Frosted glass**, a bar the page scrolls under; **Photo cover**, a photo under a shade with the title over its foot (**Choose the photo**, or your main and second colours); **Brand in the middle**, your logo on your main colour; or **Title + search**, the title over a search pill that stays. The large title, the photo and the search fold into a small bar as the page scrolls, unless you turn off **Folds into a small bar on scroll**. Their buttons are round and glassy: the bell has a dot while the person has unread notifications, the account shows their photo, and a page opened over the tabs has a round back button. **None (the type above)** keeps the header's type.

**Petal**, Leqaa's header, is a soft wash of your main and second colours, or **Choose the photo** under a soft shade, with your title or logo as a wordmark in the middle between round glass buttons, its line under it, a fine floral line (a hairline, a small flower, a hairline) and a curved petal edge at its foot. It folds into a small bar with the title in the middle as the page scrolls too, unless you turn off **Folds into a small bar on scroll**.

## The app's own screens in a premium look

With nothing selected, the page's settings have the **System screens' look**, for the whole project. It's also under **System screens** on **Sign-in and account** in your project's menu, where you design the sign-in screen and the account menu. Choose **The app's own** (every screen as it is today), **Large title**, **Frosted glass**, **Photo hero** (a photo under a shade at the top: choose one, or the sign-in's photo shows) or **Brand hero** (your main colour across the top with your logo). **Petal**, Leqaa's, puts the person in the middle in a double ring over a soft arch of your two colours with a petal edge, with their name and number, the floral line and Edit; the quick numbers hang over the arch's foot, the rows sit in soft cards with petal-shaped icon tiles on a blush wash of your main colour, the screens' header is the petal one, and sign-in and the code screen show the photo under a soft rose shade.

The look is for the account (the person on a card, a few numbers from their own data and your entries grouped, with Sign out last), settings, notifications, the language, editing the profile, help, about and the legal pages, the lists of orders, bookings and trips, sign-in and the code screen, and the empty and loading states, which load as a shimmer in your colours. **Another look for one screen** gives one screen a look of its own. The app shows it the next time it opens, with no new build. Existing projects keep their screens until you choose a look; projects made from a demo, one of its looks or a whole design start with theirs.

## The team's screens in the look

The screens your team opens in the app, over the tabs and with no Studio page around them, take the look of the app's own screens too: its large, glass, photo or brand header with a round glass back button, folding as the page scrolls, its background and its cards, in the look's fonts and colours, light and dark, right to left in Arabic. They are the school staff's and teachers' screens (a payslip and the payslips, leave and asking for it, the staff's news, checking in, the bus crew's duty and runs, a class, attendance, homework, scores, the gradebook, a class's behaviour, the calendar and exams, the syllabus and reports, and a university lecturer's section, its attendance and the advisees), an academy teacher's course, a courier's job, a driver's ride, a restaurant desk's order, and a vendor's orders, picking, statements, complaints and hours. Without a look, or under a Studio page's header, they keep the classic bar; the students' and families' screens are as they were.

## Course screens

In an academy's project, **Sign-in and account** has **Course screens**: the course card, the course page, the lesson and My courses in one premium look, each with its own options. Choose **As before** (the card, the course page and the looks below it, as they are) or one of four looks:

- **Night cinema**: posters under a deep shade, a full-width cover, the lesson on black with gold segments.
- **Gold ring**: compact rows, a framed cover, a floating enrol card and gold rings for progress.
- **Faculty index**: tickets with a perforation, an editorial cover with the facts in columns, hairlines and numbers.
- **On air**: frosted labels over photos, live red badges, a cinema cover and rings in a grid.

Its **Accent** colours the stars, the progress and the buttons; until you choose one, it's the project's second colour (**Use the project's second colour** takes it back). Then change each screen, or keep the look's own:

- **Course card**: the **Card** (**Poster**, **Ticket**, **Frosted glass** or **Compact row**), the **Photo** (**Wide (16:9)**, **Tall (4:3)** or **Square**), the **Shade over the photo** (0 to 90%), the **Corners** (0 to 32), and what it **Shows**: the teacher, the rating as stars, the lessons, the price (the old one struck through on a sale) and, for an enrolled student, their progress in its place.
- **Course page**: the **Top of the page** (**Cinema cover**, **Framed photo** or **Editorial**), the **Enrol bar** (**Frosted**, **Solid** or **Floating card**), whether it shows the teacher's profile, what you'll learn, the curriculum as a timeline, the reviews and the description, and **The enrol button's words** in each language, up to 24 characters (empty: the app's own, Join now).
- **Lesson**: the **Player** (**Full width on black** or **Framed on the page**), the **Progress through the course** (**Bar**, **A segment per lesson** or **Ring**), and whether it shows that progress, the notes, the resources and what's up next.
- **My courses**: the **Courses** in a **Grid** or a **List**, their **Progress** as **Rings** or **Bars**, whether it shows continue learning, the completed courses and this week's learning, and **A line under My courses** in each language, up to 60 characters.

Everything they show is the course's own (its photo, teacher, rating, lessons, price, curriculum and reviews) and the student's own progress, and a part with nothing to show is left out. Studio draws the course screens in the look on the pages around them; the app shows them the next time it opens, light and dark, right to left in Arabic. Ufuq Academy's two looks use **Night cinema** and **Gold ring**, and Rawaq Academy's **Faculty index** and **On air**.

## The gift checkout's look

In a store project, **Sign-in and account** has **Checkout**: how your store's checkout looks. **As before** keeps the cart and the checkout as they are. **Gift checkout, step by step** turns on the gift checkout and lays it out in five steps on one screen, with a bar at the top that follows the order: who it's from, who it's for, when (the day and time, required), the card's message, then the payment. Beside them, the gift card's live preview shows the first item's photo, who it's for, the words as they're typed, who it's from and a wax seal, and the summary always shows the day, the time and the delivery fee. Choose the **Steps' colour**, or **Use the project's main colour**. **The titles in your words** sets the add-ons', the card's and the delivery's titles in each of the project's languages, over those on **Delivery & offers**. Studio draws it with a sample order; the app shows it on the real cart, with your rules, places, times and card messages, by day and by night. Leqaa's two looks start with it. See [Delivery days, gifts and flash sales](/docs/delivery-and-offers).
`,
  }),
  doc({
    slug: "studio-templates",
    section: "Your app",
    title: "Ready sections, templates and Studio's demos",
    description: "Add ready-made sections and whole pages in Yallapp Studio, keep your own templates and designs, use the seven premium whole designs, and start from any of Studio's templates for a whole app, trying its 21 demos live before you choose.",
    steps: false,
    figures: ["safra-explore", "travel-sig-b-home", "rawaq-home", "teachers-sig-b-home"],
    body: `You don't have to build every page from single elements. In the [Studio editor](/docs/studio-elements), **Ready sections** adds a whole part of a page, **Templates** a whole page, and **Whole designs** every page at once. And a new project can start from any of Studio's templates for a whole app, a demo in any of its looks or a template of its own, with all its pages, photos and entries.

## Ready sections

Drag a section onto the page, or click it to add it at the end. Each one is made of ordinary elements you change one by one.

- **For every project**: Welcome, Offer banner, Categories, List, Button, Features, Numbers, A review, Find us, Contact form, Search bar, How it works, Questions and Offer countdown; and the photo-first sections **Photo with words**, **Photo tiles** and **People in circles**; and the landing pages' openings, each marked **New**: **Cinematic cover and stories**, **Split opening and ticker**, **Stories and full cover**, **Live card and bento**, **Magazine masthead**, **One hero product** and **Petal arch cover**.
- **For shops**: Big slider, Cards slider, Picture and words slider, Offers slider, Flash sale, Categories in pictures, Round categories, New arrivals, Best sellers, On sale, Deal of the day, Shop the look, Brands, Why buy here, Coupon and Recently viewed; and Leqaa's, marked **New**: **Occasions as full-screen stories**, **Occasion rings**, **Send today with the cut-off**, **Send today as a ticket**, **Flash sale with a countdown**, **Collections as a bento**, **Collections as arches**, **Loved most, tall cards**, **The edit, numbered cards**, **Build your bouquet**, **The bouquet's three steps**, **From the atelier, filmstrip**, **The price list**, **Kind words in brackets**, **Occasions ticker** and **Sticky Send flowers**.
- **For each kind of project**: Send a parcel, Food delivery, Rides, Teachers, School and University; and, in a multi-vendor app, the address and search, the kinds of places, offers, cuisines, supermarket departments, the club, places near you, best rated, fastest, groceries, free delivery and order again.

## Templates

**Templates** starts the open page from a whole page; its elements are replaced, and **Undo** brings them back. Your kind of project's templates come first: its demo, marked **Recommended** (like **Our demo: Sofra Eats**), then the demo's Signature looks, each the whole app in that look, then the kind's other templates, like **Food, photo first**, **Market, photo tiles**, **Courier in the city**, **Ride at night**, **Taxi map**, **Today at school**, **Real teachers** or **Premium academy**. An academy starts with Ufuq Academy's two looks, **Night cinema** and **Gold ring**. A shop, other than a restaurant or café, starts with Leqaa's two looks, **Rose hour** and **Botanical press**, marked **New**. **Brand**, **Contact** and **Blank page** fit every project.

Seven landing pages, each marked **New**, fit every project too: home pages in your project's own main colour with a night made for each, made for your kind of project (its photos, words, screens and list). The live card shows only the person's own course, child, order, parcel or ride, when they're signed in. Nothing is made up: the numbers, quotes and promises are yours to write, in [brackets].

- **Cinematic home**: your kind's photo full screen under a clear header, with a glass kicker and a large headline; stories, a story slider with a line for each slide and "01/03", your numbers, the live card, the list and quotes.
- **Split editorial home**: the words beside your kind's photo in an arch, a ticker of your kind's places as chips, the list as an index and a bento gallery.
- **Stories-first home**: large story rings under your brand's bar, then the first story full width, a filmstrip, tall cards and a ticker.
- **Bento dashboard home**: the greeting at the top, the person's live card first, your kind's places as bento tiles, "What's new" on glass over a photo, the list and how it works.
- **Magazine cover home**: the masthead with your app's name, the edition in [brackets] and rules, the cover on a parallax banner, a ticker, the list as an index and a masonry gallery.
- **Minimal luxe home**: "Our pick", your list's first featured entry large with its name and price as the app has them, a few quiet words, your promises, a quote and a button pinned to the foot.
- **Petal home**: your words in the middle over your kind's photo cut as a tall arch, the floral line, the main button, your kind's stories, the person's live card, a bento, your kind's list, kind words in [brackets] and a sticky action bar, under the petal header.

The Signature looks are also offered on the **Branding** step of App setup, each with its picture, and when you make a new project.

**Save the page as my own template** keeps a page in **My templates**, for your other pages.

## Whole designs

**Whole designs** changes every page, the header and the look at once. A kind of project with a Studio demo has the demo first (**Like our demo: …**) and its second look by its own name. Then come seven premium designs, each made for your kind of project, whatever it is:

- **Golden hour**: your kind's photo as the header's cover, stories, the live card, a gradient card with the headline, the list in photo cards, a bento of photos and quotes.
- **Garden**: a large title, photo cards to swipe, your kind's chips, the live card, the list in a grid, how it works as a timeline and quotes.
- **After dark**: a glass bar over a hero slider with its slow zoom, a turned gold ticker, the live card, tall cards, a filmstrip and quotes.
- **Clear water**: the title with its search, a parallax photo with its words on glass, stories, the live card, the list in soft rows, how it works on a glass card and a bento.
- **Editorial**: a large title, the headline in gold gradient words, a photo story, a ticker of outlined words, the live card, the list as an index, the place's card and quotes.
- **Bloom**: your brand's bar with the name in the middle, stories, a gradient badge over the headline with two buttons, the live card, a masonry of photos, rounded cards and quotes.
- **Monochrome luxe**, marked **New**: ink and bone with one electric citron, a bold type set huge with a monospaced type for figures and small print, corners nearly square and every photo in black and white. Its home: your kind's photo full width and slowly zooming under an ink shade, the kicker on a citron tag, a large headline with a citron button and an outlined one; a ticker of your kind's lines in capitals on an ink band; the live card; an index of your kind's four places in oversized type, numbered 01 to 04, each opening its screen; the list as black-and-white posters; two photo panels side by side; a parallax banner with its words on glass; quotes; and your own statement set large on ink.

Each one's home comes first, then your kind's own pages, an about page and contact, every page with a premium header, in the design's colours by day and a night made for it. Applied to the whole project, it also sets its floating bar (a pill for Golden hour and Bloom, the small dock for After dark and Editorial, glass for Garden and Clear water, and an ink dock with the open tab in citron for Monochrome luxe), its second colour, its font and the look of the app's own screens. Its photos are free photos for your kind of project, in black and white in Monochrome luxe, which also gives an academy its course card and page: each course a full photo with its name over it, and a course's page a tall photo with the purchase on glass. Nothing is made up: no number, price or rating; the quotes and promises are yours to write, in [brackets], and the live cards show only the person's own order, ride, parcel, course or child. A project that applied one of these designs before keeps what it saved; applying it again gives the new one.

**Replace the whole project's design**, or use it **For the open page only**, and **Keep the texts and pictures I changed** if you like. **Save this project as a design** keeps it under **Mine**. What's published in the app doesn't change until you select **Publish**, and **Undo** brings the old design back.

## The words in your app

The words a template, a ready section, a whole design or a look puts into your app (its headlines, buttons, section titles, tabs and sign-in lines) are your app's own, in English, Arabic and Turkish: written in your dashboard's language, with the others as translations. In Arabic they're in Modern Standard Arabic, like the rest of your app; Studio's editor itself speaks your dashboard's language.

## Studio's demos

Each demo is a real app made in Studio, in English, Arabic and Turkish, light and dark, with real photos, and each one is its look A. Starting from one gives you all of it: its pages, tabs, bar, look, sign-in screen, account menu, entries, premium headers and the look of the app's own screens.

- **Ufuq Academy**, a premium academy: the course the student is taking full screen, with its lessons as gold segments, the greeting and a play button; their streak with this week's days beside their next live class; and courses picked for them; with its Blog tab and a floating navy bar.
- **Rawaq Academy**, an academy with many teachers: the library's photo with "Real teachers. Real skills.", the teachers as an index with the one teaching live marked, and the month's popular courses as photo cards; Home, Teachers, My courses and Account.
- **Sofra Eats**, food delivery from many restaurants: tonight's dishes in a hero slider, the person's order on its way over its foot, the restaurants open near you as photo tiles, and a few dishes from the menus with the delivery fee.
- **Zad**, a multi-vendor app with restaurants and a supermarket: the address with the soonest delivery time and the search, this week's offers as green posters with their codes, the departments as arch photos and the places near you; Home, Shops, Cart, Orders and Account.
- **Sahm Express**, a delivery company: "Across the city, today." set large, the send form as a waybill with the services, their times and prices, and the person's shipment with its stages named on a line.
- **Masar Rides**, rides: a living map of the city with the person's ride drawn on it, the driver on the way, the car classes with their fares and "Where to?".
- **Lamha Taxi**, a live taxi app: the free taxis around the person on a map in two inks, the nearest one's minutes, where to, the classes and the airport's set price.
- **Nakhla School**, a school: the school gate's photo with the children to switch between and the family's greeting, the school's news running, today at school for the chosen child and the forms to sign.
- **Safra**, a travel company: the resort's photo with Explore, Trips, Flights and Saved, the person's next trip as a boarding pass, the company's hotels with their price a night and its flights.
- **Leqaa**, a flower shop in Cairo: the five occasions as full-screen stories with their rings on a frosted card over their foot, Send today with the shop's cut-off and the delivery days, the flash sale, the collections as a bento, what's loved most, Build your bouquet and kind words; Home, Bouquets, Send, Orders and Account on the petal bar, every page under the petal header, with the petal account and the gift checkout. Its shop runs on the real settings: the gift checkout, same-day delivery until a cut-off, delivery times, Greater Cairo priced by the distance, card messages by occasion, a flash sale and a code shown in the app.
- **Majd Motors**, a car showroom: a car in the rain edge to edge with New, Used and For rent over its foot, the collection as tall photo cards, the makes running by, what just arrived, the cars by the day, selling your car and the showroom by appointment; it opens at night. It has no looks: it is one of the showroom's five templates, below.

Each demo's earlier home is also a template for its kind of project, so any project can start a page like it.

## The looks of each demo

Each of these demos has two Signature looks, and Nakhla School three. Look A is the demo itself; every other look is another whole app, with its own home, pages, tabs, bar, colours, font, sign-in screen and account menu. All of them are real templates: any of them starts a real project.

- **Sofra Eats**: **Editorial menu**, and **Bento table** (the order in a gold ring, the cuisines as a photo bento, a turned band of dishes and a dark floating pill).
- **Zad**: **Market arches**, and **Night aisle** (the aisle's photo with the order as a slim pill and the minutes to the door, the departments as stories and the places as a deck).
- **Sahm Express**: **Waybill**, and **Live route** (the shipment drawn on a living map, a sheet with its minutes and stages, sending a parcel and the services as photos).
- **Masar Rides**: **Living map**, and **Horizon** (the city tilted to the horizon, "Where to?" large with the person's name, the driver's minutes and the fares).
- **Lamha Taxi**: **Two-ink cab**, and **Glance radar** (the free taxis' count large, a radar of the taxis around, the classes and a dock).
- **Safra**: **Cover story**, and **Bento atlas** (the next trip's days over its legs, the stays as a bento, a stay and a flight at one price, and the departures).
- **Nakhla School**: **Morning edition**, **Family passes** (the chosen child's day as a pass, the school bus, the forms to sign and the news), and **The crest** (the school's building under a palm-green shade with the greeting, the chosen child's day, the school bus live, the family's shortcuts, the news and the forms to sign, in green and brass).
- **Rawaq Academy**: **Faculty index**, and **On air** (the teachers in a full-screen slider, the teachers in rings and the popular courses in a grid).
- **Ufuq Academy**: **Night cinema**, and **Gold ring** (the course in a gold ring, the streak with this week's days, the live class and the picked courses in a list, with a dock).
- **Leqaa**: **Rose hour**, in blush and plum, and **Botanical press** (the petal header over the page, "Who are the flowers for?" with the occasions as chips, the edit as numbered cards, Send today as a ticket, the flash sale on forest green, the collections as arches, a filmstrip from the atelier, the price list and the bouquet's three steps, in sage and forest with peach, the petal bar as a forest capsule).

## The shop types

Studio also has a demo for ten kinds of shop. Each one is a real shop app in English, Arabic and Turkish, light and dark, with four whole looks, A to D; look C is its main look, the one the home page shows. Starting from one gives you its pages, tabs and look.

- **Lujain**: clothes
- **Toota**: kids' clothes
- **Velours**: cosmetics
- **Toot**: toys
- **Sakan**: home decor
- **Ghurza**: crochet and handmade
- **Rukn**: furniture
- **Madar**: electronics
- **Nova**: mobiles
- **Nawah**: computers and gaming

## Templates of their own

Some templates aren't a look of a demo. Each is a whole app too, light and dark, and a project starts from it in the same way.

- **The car showroom** has five: **Majd**, Majd Motors itself, a night gallery in bone and champagne; **Diwan**, a gazette in ink and claret on white, with ruled lines and square corners; **Mizan**, a spec sheet in graphite and one red with its sections numbered, which opens at night; **Layan**, soft sand cards and a floating bar; and **Raya**, bold and by day, with covers that turn by themselves and one orange.
- **Maarad** is a clothes shop for many boutiques: their stories, cards and logos on its home, a page for each of them, and a product page of its own.

Every look and every one of these is also on [Studio Market](/templates) as Yallapp's own free template, to apply to a Studio app you already have.

## Starting from a demo

1. Open [Choose your app](/start), or select **New project** in Studio. **Studio** at the top, dark with gold, shows every template it has, each with its home's picture and its name, on a card for each kind of app; the App editor's demos are apart, below. The buttons over the templates, like **Fashion** or **Cars**, show only the templates for one kind of business, and **All** brings the rest back.
2. Choose a template to see its page: its screens, its pages, what comes with it (its courses, dishes, places, car types, classes or hotels), its languages, and every template of that kind of app: **Two looks to start from**, or more, each home with its name. The one you came with is marked **Chosen**; **Choose this look** takes another.
3. Select **Start with this app**, then **Make it yours**: your app's name, your logo, and your colour, taken from the logo. The phone beside it shows your app as you go, in the look you chose ("In the look: Look B · Horizon"). Select **Create my app**.

Your project opens in Studio's editor, made from that look: its pages, tabs, bar, sign-in screen, account menu, premium headers and the look of the app's own screens. **Your first steps** shows what's left: put in your own entries, your photos on the home page, and the stores. **Tap anything in the app to change it**. The demo's entries are marked **From** the demo in your lists, and **Remove the demo's things** takes them all away when yours are in.

## Trying a demo live

On a demo's page the middle phone runs the real demo app, as a guest on its home, in your dashboard's language when the demo has it, light or dark as the page. On a computer it starts by itself; on a phone, select **Try it live**. **Open the live app full size** opens it on its own. **Try it on your phone** gives the demo's download, with a number and code to sign in.

On the choosing page, one template of each kind plays a short silent loop while you see it: its home, one other tab, and back. Phones set to reduce motion show the picture only.
`,
  }),
  // 106.13 Studio Market, for owners and designers.
  doc({
    slug: "studio-market",
    section: "Your app",
    title: "Studio Market: buying, applying and selling templates",
    description: "Find a whole app design on Studio Market, try it, buy it or take it free, apply it to your Studio app, renew it and move it; and, as a designer, publish your own templates, set their prices and discounts and get paid.",
    steps: false,
    body: `Studio Market has whole app designs made in Yallapp Studio, by our team and by designers who sell theirs there. Owners apply them to their Studio apps; designers publish their own and are paid for each sale. Browse it on the website at [Studio Market](/templates), or in your dashboard under **Studio Market**.

## Choosing a template

Each template's page shows its pages drawn in phones as your app draws them, in each of its languages, light and dark, and **Try the demo** opens every page. It says what's included, which kinds of app it fits, who designed it, each plan's price now and what happens when a plan ends. Our team reviewed every template before it was first published.

Prices are in US dollars. A card shows **Free**, **From $X/mo** (the lowest price per month among the plans for a time) or **$X once** (lifetime only). During a price drop or a flash sale the old price is struck through, with a **Sale** or **Flash sale** pill, and a flash sale shows its countdown.

## Buying and applying

Choose a plan: 1, 3 or 6 months, 1 or 2 years, or lifetime, as the designer offers them. On the website, you make a free Yallapp account first (or sign in) and come back to the checkout. At checkout, choose the app it goes on (one of your Studio apps of a kind it fits) or apply it later, enter a designer's code if you have one, and tick the box that there are no refunds. You pay by card through Stripe, in US dollars: your card details stay with Stripe. The template is put on your app and the receipt is emailed to you.

**Preview it on my app first** shows the template with your app's name, logo and entries before you take it. A free template is applied from its page in one step.

Your app's design before the template is kept: go back to it any time from **My templates**. When your app is live, the template's design is published at once.

## Renewing, moving and when a plan ends

- **No automatic renewal.** We remind you 14 days before the end and on the last day; renew by paying again from **My templates**. A renewal extends from the end date, or from today once the plan has ended.
- **When a plan ends**, the design stays in your app without updates, or your app goes back to the design it had before, as the designer chose for that template. The template's page says which before you buy. Free and lifetime never end.
- **Moving.** Switch a template to another of your apps of the same kind once every 30 days; it keeps its end date.
- **Updates.** On an active plan, a free template or lifetime, you get the designer's updates: take a newer version from **My templates**.
- **No refunds.** Templates are digital content applied at once, so what you buy on Studio Market can't be refunded.

## Becoming a designer

Studio is free for designers, and you don't need an app or a plan of your own to design templates (publishing an app of your own still needs a plan). Select **Become a designer** on [Studio Market](/templates) or in your dashboard: your name as buyers see it, your address, the country you're paid in, and the Studio Market designer terms, including Yallapp's 25% share.

## Publishing and the review

In your designer area, **Publish a template** has seven steps on one page: the Studio project, the title and description in each language, the pictures (your pages drawn as the app draws them), up to three app kinds and tags, the plans, what happens after a plan ends, and sending it for review with a note to the team. Use only photos, fonts and icons you own or have the rights to, no other brand's names or logos, and no contact details or outside links in the screens.

Our team reviews a template the first time it's published: it goes from **In review** to **Published**, or back to you as **Changes requested** with the team's notes. Later updates go live without another review.

## Prices and discounts

Set a price in US dollars for each plan you offer, from $1 to $10,000, or make the template free; a price change reaches only the next purchases. Under **Discounts** in your designer area, add price drops, flash sales (up to 14 days, with a countdown in the market's flash strip) and coupon codes you give out, each an amount or a percentage off some or all plans. Nothing stacks: a buyer gets the better of the automatic price or their code, and a discounted price is never below $1.

## Your earnings and payouts

Yallapp takes 25% of each sale. The 25% includes taxes, the card payment fees and the SWIFT payout fees, the intermediary banks' fees too: you always get exactly 75%. Your earnings are paid out on the 1st of every month for the sales paid up to the end of the month before, once your balance is USD 250 or more and the review of your details is complete; otherwise the balance carries over to the next month.

Before your first payout, **Earnings** in your designer area asks for your name as it is on your ID, your country, your ID's type and number and a copy of it, and your bank details. We use these details only to verify your identity and to pay out your earnings, as the [privacy policy](/privacy) says. You can publish before that.
`,
  }),
  doc({
    slug: "languages",
    section: "Your app",
    title: "Languages and translations",
    description: "Offer your app in any language: Yallapp translates it into 13 languages for you, and you translate any other language yourself.",
    steps: false,
    body: `Every Yallapp app is in English. Yallapp also translates it into **Arabic**, **Turkish**, **French**, **German**, **Spanish**, **Hindi**, **Urdu**, **Russian**, **Ukrainian**, **Chinese**, **Korean** and **Japanese**: the app's own buttons and messages, and the tab names, page titles and sample texts Yallapp writes for you. You can add **any other language** the app can show, such as Italian, Persian, Dutch or Indonesian, and translate it yourself. People pick their language in the app's settings, where each language shows its own name.

## Add languages

Open **Languages** in your dashboard (or **Pages & look › Languages**). Choose a language in **Add a language** and select **Add**. Then:

- **Make default** sets the language your app opens in when the phone's language isn't one of yours. Your page texts move with it, so nothing is lost.
- The arrows set the order of the language picker in the app.
- The bin removes a language. Its translations are kept, in case you add it again.

Changes are saved to your draft. Select **Publish** to send them to your app. How many languages your app can have depends on your plan, whoever translates them.

## Translate your texts

The **Translations** part of the Languages page lists every text your app shows in the language you choose, with how much is translated:

- **Your pages and tabs**: tab names, page titles, and the texts of your blocks, slides, questions and people.
- **The app's own texts**: its buttons, screens and messages.

Write each text in the box under it. **Show: Missing** lists what still needs a translation, and **Search** finds a word, a text or a key. **Copy English** fills in the English, for brand names you keep as they are. Select **Save translations**, then **Publish**. **Preview in** opens your app in that language before you publish (apps without a website; others show what's published).

A text you haven't translated shows Yallapp's translation in those languages, else the default language for your pages and English for the app's own texts. Your translation always wins, also over Yallapp's: in those languages, select **Change Yallapp's** to start from its text. If you change a text Yallapp wrote, such as a tab name, it's yours to translate.

## Placeholders and numbers

Some app texts have **placeholders** in braces, such as **{name}** or **{count}**: the app puts a name or a number there. Select a placeholder under the box to insert it, and keep only the ones shown. Texts with numbers can have a form per number, written as **{count, plural, =1{1 lesson} other{{count} lessons}}**; use the forms your language needs (**one**, **few**, **many**, **other**). A text with a placeholder the app doesn't have can't be saved, so a mistake never reaches your app.

## Work in a spreadsheet

**Export** a language as **CSV**, **JSON** or **XLIFF**, fill in the translation column (or send the file to a translator), and **Import a file** back. Rows are matched by their ID; check the imported texts, then save.

## Right to left

Arabic, Persian, Hebrew, Urdu, Pashto and Uyghur are written right to left: when someone picks one, the whole app turns around, menus, lists, icons and text.

> Texts that come from your website or platform, such as course or product names, show as they are written there. Property listings show as your office wrote them.
`,
  }),
  doc({
    slug: "push-notifications",
    key: "guide-push-notifications",
    section: "Your app",
    title: "Push notifications with Firebase",
    description: "Create a Firebase project, add your apps, connect Apple push notifications and send your first notification.",
    steps: true,
    body: `Push notifications go out through Firebase, a Google service that is free for this use. Yallapp can set them up for you, or you use a Firebase project of your own.

**Set up by Yallapp**, for apps on Yallapp's hosted API (content managed in Yallapp, or a connected store) and on WordPress with plugin 0.4.49 or later: on the **Publishing** step, choose **Yallapp sets up notifications (recommended)**, and Yallapp adds your apps to its own Firebase and puts their files in your builds. For iPhones, also add your APNs key from Apple under **iPhone notifications**; making one is step 1 of [Connect Apple push notifications](#connect-apple-push-notifications).

**With your own Firebase**, your customers' devices are registered under your account, not ours. Choose **Use my own Firebase** on the same step and follow the steps below, once; it takes about 20 minutes. Apps on your own API always use your own Firebase.

## Before you start

- A Google account for the Firebase console
- Your Android package name and iOS bundle ID, from the **Store listing** step
- An Apple Developer account, for iPhone notifications

## Create a Firebase project

Open the Firebase console (console.firebase.google.com), choose **Create a project** and give it your brand's name. Google Analytics is optional.

## Add your Android app

In the project, choose **Add app › Android**. Enter your **Android package name** exactly as on the Store listing step, register the app and download **google-services.json**. You can skip the other steps Firebase shows.

## Add your iOS app

Choose **Add app › Apple (iOS)**. Enter your **iOS bundle ID** exactly as on the Store listing step, register the app and download **GoogleService-Info.plist**.

## Connect Apple push notifications

iPhones only receive notifications through Apple, so Firebase needs a key from Apple:

1. In your Apple Developer account, open **Certificates, Identifiers & Profiles › Keys** and add a key with **Apple Push Notifications service (APNs)** turned on. Download the .p8 file (Apple lets you download it once) and note its **Key ID** and your **Team ID**.
2. In Firebase, open **Project settings › Cloud Messaging**, find your iOS app under **Apple app configuration** and upload the key with its Key ID and Team ID.

## Upload the two files to Yallapp

In your dashboard, open **App setup › Publishing** and upload google-services.json and GoogleService-Info.plist under **Push notifications**. We check that each file matches your package name or bundle ID. Notifications work from your next build.

## Create a service account key, to send messages

In Firebase, open **Project settings › Service accounts** and choose **Generate new private key**. A .json file downloads. Keep it private: it lets its holder send notifications to your app.

- **Apps connected to a platform, or without a website**: upload it on the dashboard's **App notifications** page. It's stored encrypted.
- **Your own API**: use it in your own system to send notifications to the push tokens the app registers.
- **WordPress**: in WordPress admin, open **Yallapp** and upload it under **Notifications (Firebase)**. It's stored encrypted on your website.

## Send your first notification

- **Apps connected to a platform, or without a website**: on **App notifications**, write a title and a message and select **Send to everyone**. Everyone gets it in the app's inbox; phones that allow notifications also get a push.
- **WordPress**: choose which events send a notification automatically (a new lesson, an announcement, a confirmed enrollment, an answer to a question), or write one under **Send a manual notification** in the plugin's settings.


## Campaigns: to the people you choose

On **App notifications › Campaigns** (apps connected to a platform, or without a website), a campaign goes to everyone or to some of your customers: people who bought something, a course's students, members with an active membership, or people who haven't opened the app for a while. You can narrow it to the language the app shows on their phone, iPhones or Android phones, and the country they sign in from. Add a picture from your Media and choose what it opens: the app, one of its pages or a web page. Send it now, at a date and time, or every week on a day and time; save it as a draft to send later. Each campaign shows how many people it went to, the phones the push reached and missed, and how many opened it. Campaigns come with every plan and count with your other notifications, up to 10 an hour. Apps on WordPress have campaigns too, under **Campaigns** in the dashboard's menu: they go to everyone, and your website puts them in the app's inbox, pushes them and sends back how many phones they reached (Yallapp plugin 0.4.12 or later).

## Automatic notifications

Apps connected to a platform, or without a website, also send notifications on their own, in each person's language: a new lesson to a course's students, an appointment confirmed and a reminder the day before, a class two hours before it starts, an event the day before, a membership three days before it ends, a cart left for three hours, and the daily study reminder students turn on in the app. Each goes once to each person. On **App notifications › Automatic notifications** you see how many people each one reached and opened in the last 30 days, and turn off the ones you don't want.

---

People choose which notifications they get in the app's settings. If notifications don't reach iPhones, check the APNs key in Firebase's Cloud Messaging settings first.
`,
  }),
  doc({
    slug: "app-users",
    section: "Your app",
    title: "App users and sign-in",
    description: "How people sign in to your app: by phone, by email or both, the WhatsApp number and the email address that send their codes, and the sign-in rules you set.",
    steps: false,
    body: `People sign in to your app with their phone number and a one-time code, with their email address, or either: you choose on the dashboard's **App sign-in** page.

## Phone, email or both

On **App sign-in**, under **How people sign in**, choose:

- **Phone number**: a 6-digit code on WhatsApp. The default.
- **Email address**: with no website or with content in the dashboard, a 6-digit code by email, sent in your app's name. New people sign up with their email address. On WordPress, you choose how email works (see below).
- **Phone number or email address**: the app shows a **Phone / Email** switch.

Apps connected to Shopify, ikas, Ticimax, IdeaSoft or SimplyBook.me sign in by phone: those platforms find each customer's orders and bookings by their phone number. Apps connected to Teachable or Thinkific can also sign in by email: someone who signs in by email sees the courses of their school account with that address, including courses bought on your website.

On WordPress, choose how email sign-in works:

- **With a code by email: anyone can sign up.** People get a 6-digit code by email. Someone without an account on your website gets one, with the details you ask for, when the plugin's **Allow new accounts to sign up from the app** is on. Accounts that can edit your website (staff) never sign in by code: they sign in on the website. Needs version 0.3.5 or later of the Yallapp plugin.
- **With their password: existing accounts only.** The email address and password of their account on your website; WordPress checks the password, and "Forgot your password?" opens your website's reset page. New people sign up by phone or on your website.

Your website gets your choices within a minute when it can be reached, otherwise at its next check (twice a day). **Check now** in the Yallapp plugin gets them at once. They override the plugin's own **Sign-in** settings; until you choose here, those apply.

Your store review number always signs in, also when the app signs in by email only. When it signs in by email only, the app shows no phone field, so also set a store review email address (see below).

If you change where your app's content comes from to Shopify or another connected platform, the app signs in by phone only. The **Website** step warns you first when customers signed up with their email address: they can't sign in after the change.

## The WhatsApp number that sends codes

Codes go out from Yallapp's WhatsApp number, with your app's name. To send them from your own WhatsApp number instead, open a WABEK account at waabek.com, connect your number there, then on **App sign-in** paste your WABEK **API key** and the **Instance ID** of that number, and select **Send a test code**. The key is stored encrypted and never shown again. **Use Yallapp's number again** goes back to ours.

On WordPress, this applies when the plugin's **Sign-in codes are sent by** setting is **Sent by Yallapp (WhatsApp)**.

If your number can't send a code (WABEK doesn't answer, or the number is disconnected), that code goes out from Yallapp's number instead, so your customers still get it. We email you, at most once a day, and **App sign-in** shows the day it happened until you save a new key or a test code goes out.

## Send your app's emails from your own address

Emails to the people using your app, like email sign-in codes, go out from Yallapp's address with your app's name. To send them from your own address, like hello@your-site.com, open **App sign-in**, go to **Your app's email**, choose **My own email server** and pick your email service. The server settings are filled in for you; follow the steps shown for your service:

${MAIL_PRESET_STEPS}

Then type the username and password, the **From name** people see (usually your app's name) and the **From address**, and save. The password is stored encrypted and never shown again; leave it blank later to keep it. Use the mailbox's own address as the From address: many services refuse other addresses, and the page warns you when it differs from the username. A **Reply-to address** is optional.

Select **Send a test email** and check that it arrives (look in the spam folder too). If it doesn't, the page says why in plain words: the username or password was refused, the server couldn't be found or didn't answer, or the secure connection failed.

If your server can't send an email later, that email goes out from Yallapp's address instead, so nobody misses a code. We email you, at most once a day, and **Your app's email** shows the day and the reason until you save the settings again or a test email goes out. Emails to you and your team always come from Yallapp. On WordPress, this is for the codes Yallapp emails for your website; your website's own emails still come from WordPress. With your own API, your API sends its own emails.

## How a phone sign-in works

1. They enter their phone number, with the country code.
2. We send a 6-digit code. It's valid for 5 minutes, a new one can be asked for after a minute, and a code allows a few attempts.
3. They type the code. A new number can create an account with the details you ask for.

How the code is sent depends on where your content comes from:

- **Shopify, ikas, Ticimax, IdeaSoft, Teachable, Thinkific, SimplyBook.me or no website**: we send it **on WhatsApp, through waabek.com**.
- **WordPress**: we send it on WhatsApp too (or Digits does, through your own gateway, if you choose it in the plugin), and people use the same accounts as on your website.
- **Your own API**: your API sends it, from your own system.

## The sign-in rules

For apps without a website, or connected to another platform, the rules are on the dashboard's **App sign-in** page:

- **New customers can sign up in the app**, and whether to ask for their email or city
- **Country code** shown first on the sign-in screen, like 90 for Turkey
- **Devices per customer**: a customer at the limit signs out on another device first; 0 means no limit
- **Support WhatsApp** shown in the app, and your **Terms page**
- **App store review**: a review phone number, a review email address and a fixed review code for Apple and Google (see below)

Changes apply right away, without a new build. On WordPress, the same rules are in the Yallapp plugin's **Sign-in** settings.

## Access for store reviewers

Apple and Google reviewers must be able to sign in, and they can't receive your codes. Set a review phone number and a fixed code, and give both to the stores: under **App access** in Google Play Console, and under **App Review Information** in App Store Connect. Without it, your app may be rejected. When your app signs in by email only, set a review email address too and give the stores that address with the code: the app shows them no phone field. No email or message is sent to either. Add them to **For the store reviewers** on **Publishing** when our team publishes for you.

On WordPress, the same is in the plugin's **Store review access** settings: a test number, a test email address and a fixed code. With email sign-in, reviewers type the test email address and the fixed code as the password. Use an address that isn't one of your staff's accounts.

## Deleting an account

People can delete their account from the app's settings, as Apple and Google require. Their sign-in and devices are removed.
`,
  }),

  // 77 The app's chat
  doc({
    slug: "chat",
    section: "Your app",
    title: "Chat in your app",
    description: "The people using your app write to you, and an academy's students talk in each course's group: answering, files, reports, stopping someone, and how long messages are kept.",
    steps: false,
    body: `On the **Pro** and **Business** plans, and on every Yallapp Studio plan, your app has a **Chat** tab. The people using your app write to you there, and you answer from **Chat** on the dashboard or from the **Chat** tab in Yallapp Business. People never write to each other in private: each person has one conversation with you, and in academies each course can have a group.

## Who can chat

Apps without a website, apps connected to a platform, WordPress apps (plugin 0.4.9 or later) and apps on your own API with Yallapp sign-in have chat. It appears with your app's next build. People sign in to write; the Chat tab asks them to.

On **Chat settings** you turn chat off or on, and in an academy you turn on **Course groups**: each course gets a group where its students, and you, talk. A student joins the groups of the courses they're enrolled in.

## Answering

Open a conversation and write your answer. It shows as your business, with your app's name and logo: your customers never see which person on your team wrote it (your team does). You can add a file from your [Media library](/docs/media). New messages come in by themselves every few seconds while a conversation is open, and Yallapp Business tells your phone about new messages (**Chat messages** in its notification settings).

People send text, photos, videos (up to 200 MB), voice messages and documents (PDF, Word, Excel, PowerPoint and text, up to 50 MB). Their files show in your Media library under **From the chat** and count in your app's storage.

## Reports and stopping someone

People can report a message, and in a group stop seeing someone's messages. Reports wait under **Reports** on the Chat page: keep the message, delete it, or delete it and stop its sender from sending. You can also delete any message, or stop someone from sending, from the conversation itself; they can still read. You are responsible for your app's chat and what is said in it, as our [terms](/terms) say.

## How long messages are kept

Messages and files are deleted a year after they're sent. 30 days before a conversation's oldest messages go, we tell you (on the dashboard, by email and on your phone), and **Keep another year** keeps them, one conversation or all of them. You can delete a message or a whole conversation at any time. When someone deletes their account, their chat goes with it.
`,
  }),

  // 44 Analytics for app owners
  doc({
    slug: "analytics",
    section: "Your app",
    title: "Analytics",
    description: "How many people install and use your app, what they look at and buy, and exactly what the app sends to count it.",
    steps: false,
    body: `Open **Analytics** in your dashboard to see how people use your app: installs, daily, weekly and monthly active users, sessions, how many come back, the phones and app versions they use, their countries and languages, the screens, courses, products, services and other items they open, how many go on to buy, enroll, book or give, how many open your notifications, and what they search for. Choose the last 7, 30 or 90 days or your own dates; each number is compared with the period before. **Export CSV** downloads the same numbers for a spreadsheet.

## The weekly summary

Every Monday we email you each app's numbers for the week before (Monday to Sunday, in your time zone), beside the week before it: installs, active users, sessions, sales, the item viewed most and your notifications. Weeks nobody used the app and sold nothing are skipped. Turn it off or on again for each app under **Weekly summary by email** at the top of the Analytics page.

## Where the numbers come from

Your app counts them itself and sends them to Yallapp, whatever your content comes from (WordPress, a connected platform, the dashboard or your own API). No other company's analytics tools are in your app, and nothing is used for advertising.

- **Installs** are counted when the app is first opened. Google Play, the App Store and the other stores don't share their download numbers with us, so your store consoles may show more.
- **Active users** are installs that opened the app that day, in the last 7 days (weekly) or the last 30 days (monthly).
- **Sessions** are app opens: a start, or coming back after 30 minutes or more in the background.
- **Retention** is the share of people who first opened the app in your range and came back 1, 7 or 30 days later.
- **Sales** are what came in over the same days, beside the period before: paid orders and their revenue (less what was refunded), refunds made, enrolments, appointments booked, tickets issued and donations, each only if your app has it. They come from your app's own orders, bookings, courses, tickets and donations in Yallapp; on WordPress, from your shop's (WooCommerce's) paid orders and refunds, which the Yallapp plugin (0.4.13 or later) sends twice a day as totals only. **Conversion** there is paid orders over the views of your items in the app.
- **Conversions** count views of your courses, products, services, events or campaigns, the next step (added to cart, enrolled, booked, got tickets or chose to give) and the checkout page opening. The payment itself happens on the checkout page; your orders and donations pages have the payments.
- **Notifications**: for each notification you send from the dashboard, how many phones it went to and how many opened the app from it. Campaigns count the same way, also the ones your WordPress site sends for you. Automatic notifications (a new lesson, an appointment reminder…) show by kind: how many people they went to, how many phones, and how many opened the app from them. Notifications your website sends on its own are counted by kind.
- **Searches** show what people searched for, never who. A search shows once it was made at least twice.
- **Where people come from**: the store each install came from (Google Play, the App Store, Galaxy Store, AppGallery), and how the app was opened: from a notification, from one of its links, from a QR code, or on its own. Under **Your app's link and QR code** you get a link to your app and a QR code for posters, menus and receipts; give each place a campaign name (for example \`spring-menu\`) and the opens it brings show under **Campaigns**.

Numbers appear a minute or so after someone uses the app. Days run from midnight to midnight in your time zone: the one of your account's country until you pick another under **Time zone** at the top of the page (days already counted keep the zone they were counted in). The app preview in your dashboard isn't counted.

## What the app sends

Every 30 seconds while it's open, and when it goes to the background, the app sends what happened since:

- that it was opened, and whether for the first time;
- the kind of screen opened (Home, a course, the cart…), never its address;
- the courses, products and other items opened, with their name and number, and the actions above with the amount when there is one;
- what was searched for, and the notification a person opened;
- the store it was installed from (with the first open), and when one of its links or QR codes opened it, the link's campaign name and source (its \`utm_campaign\` and \`utm_source\`), never the rest of the link;
- a random install number made by the app, the platform (Android or iOS), the app's and the system's versions, and the app's language.

We work out the country from the connection when the numbers arrive, and never keep the IP address. The app sends no name, phone number, email address, account or advertising ID, and the install number isn't the person's account: it changes when they turn sharing off and on again.

## Turning it off

People can turn off **Share usage statistics** in the app's **Settings**. The app then stops sending and forgets what it hadn't sent yet. It's on by default, with a short note saying what it does.

## How long it's kept

What the app sends (each app open, screen or search) is kept for 90 days on every plan. The daily totals made from it are kept as long as your plan says: 3 months on Starter, 1 year on Growth, 2 years on Pro and 3 years on Business (your plan's details on **License & plugin** and the [pricing page](/pricing) say how long), and the Analytics page goes back no further. Everything is deleted when your app is deleted. Your app's privacy policy should say you use first-party usage statistics: see the store answers in [Publish on Google Play](/docs/google-play) and [Publish on the App Store](/docs/app-store).

---

Analytics comes with every plan. It counts from your first build made after it arrived: build and publish a new version to start.
`,
  }),
  // 93.2
  doc({
    slug: "integrations",
    section: "Your app",
    title: "Integrations: everything your app is connected to",
    description: "See whether your website, payments, sign-in codes, notifications and store keys work, test them, and what happens when a daily check finds a problem.",
    steps: false,
    body: `**Integrations**, in your dashboard menu, shows everything your app is connected to in one place: whether each connection works, when it was last tested and what failed lately. Each connection has a link to the page where you set it up: **Set up** when nothing is saved yet, otherwise **Change**.

## What you see

The connections are grouped like this. You only see the ones your app uses.

- **Website and content**: **Website or platform** is your WordPress site and its Yallapp plugin, your Shopify shop or other platform, or your own API. If your app has no website, it says your content is managed in the dashboard and there is nothing to connect.
- **Card payments**: **Payment provider**, for apps that take card payments. It shows which account of yours it's connected to (iyzico, Kashier, Fawaterk, Stripe or PayPal), and whether your keys are live or test keys. See [Card payments](/docs/card-payments).
- **Sign-in codes**: **WhatsApp codes** and **Email codes**, when Yallapp sends your app's sign-in codes. They show whether codes go out from Yallapp's number and email address, or from your own WhatsApp number and email server. See [App users and sign-in](/docs/app-users).
- **Notifications**: **Firebase notifications**, set up by Yallapp or with your own Firebase key (see [Push notifications with Firebase](/docs/push-notifications)), and **Huawei notifications** once you've added Huawei Push Kit.
- **Stores**: **Google Play** and **App Store**, and **Samsung Galaxy Store**, **Huawei AppGallery** and **Xiaomi GetApps** once you've saved their keys.

## What each state means

- **Connected**: it's set up, and its last test, if it had one, worked. The card says what it's connected to, for example when the Yallapp plugin on your site last checked in.
- **Needs attention**: its last test failed, or your own WhatsApp number or email server couldn't send a code. When your own number or server fails, Yallapp sends the codes instead, and the card says when it happened.
- **Not set up**: nothing is saved yet. Without payment keys, or a bank transfer or a method of your own, your app shows prices without a Pay button. Without your own Firebase key, or notifications set up by Yallapp, your app's users get no notifications. Without a store key you upload the app yourself, or we do it for you.
- **Waiting**: our team is still setting up WordPress for you, or your site is saved but the Yallapp plugin isn't active there yet.

## Test a connection

Your website or platform, your own payment keys, your Firebase key and Huawei Push Kit have a **Test** button. It asks the other side now, and nothing is sent to anyone. The card then shows **Last tested** with the date and the result, and the details when it failed. After a failed test the connection stays at **Needs attention** until a test works again. If you test many times in a row, wait a few minutes before the next one.

Some connections can't be tested here:

- **WhatsApp codes** and **Email codes** have **Send a test** instead. It opens **App sign-in**, where you send a test code or a test email to yourself. When it arrives, the warning goes away.
- Store keys are checked when a build uploads with them. If a store refuses a key, **Builds & downloads** says so: see [When a build or a connection fails](/docs/builds-and-connections).

## The daily checks

Once a day we check your website or platform, your own payment keys, your Firebase key and Huawei Push Kit, while your app's plan is active. A website that doesn't answer is tried a second time before it counts, so a slow moment isn't reported. On WordPress, the Yallapp plugin checks in twice a day: a site whose plugin hasn't checked in for three days needs attention too. If a payment provider can't be reached at all, nobody is told and it's checked again the next day.

## When a check fails

When a connection that worked, or was never tested, fails its daily check, we tell you once:

- a notice on your **Overview**, for example "your payment keys need attention", with **Open Integrations**;
- a notification on your phone in Yallapp Business;
- an email, in the language you use on the dashboard, with what the check found and a link to Integrations.

Our team is told too. While the connection keeps failing, you aren't told again every day. The notice says what to do:

- Your app couldn't load its content from your site: open Integrations, see what failed and test it again.
- The Yallapp plugin hasn't checked in: make sure the plugin is active and your site is up.
- The payment provider didn't accept your keys: your app can't take card payments until you check the keys in your provider's panel.
- Google didn't accept your Firebase key: add a new key from Firebase.
- Huawei didn't accept your Push Kit app ID and secret: notifications can't reach Huawei phones until you fix them.
- Saved keys can't be read: save them again.

## When it works again

Fix the connection on the page its card links to, then choose **Test** on Integrations. When the test works, or the next daily check does, the notice on your Overview closes by itself. It also closes if your app no longer uses that connection.

## Recent errors

**Website or platform**, **Payment provider**, **WhatsApp codes**, **Email codes** and **Firebase notifications** show **Recent errors**: problems your app ran into with that connection over the last 30 days, the latest first. Each one shows how many times it happened and when it last did. When there were none, the card says "No errors in the last 30 days." If codes don't reach people, see [Sign-in codes don't arrive](/docs/sign-in-codes).
`,
  }),
  // 93.2
  doc({
    slug: "protection",
    section: "Your app",
    title: "Screen protection",
    description: "Block screenshots and screen recordings of course content or of the whole app, what people see on Android and iPhone, and how videos from YouTube and other sites play.",
    steps: false,
    body: `**Screen protection** in your dashboard keeps what people see in your app from being captured with screenshots or screen recordings, for example to keep paid courses private. You and your managers change it; Staff on your [team](/docs/team) can't open it.

## Blocking screenshots and screen recording

Under **Block screenshots and screen recording**, choose one:

- **Off**: people can take screenshots and record the screen anywhere in the app. This is where every app starts.
- **Course content only** (academies only): lessons, quizzes, their attachments and lesson videos, full screen too, are protected. The rest of the app isn't.
- **The whole app**: every screen of the app is protected.
- **As set in the Yallapp plugin** (WordPress only): follows "Block screenshots & screen recording" in the plugin's settings on your website. WordPress apps start here until you choose something else (see [the WordPress plugin](/docs/wordpress-plugin)).

Select **Save**. The app follows your choice the next time it opens. On WordPress, your website gets it within a minute when it can be reached, otherwise at its next check, twice a day.

## What people see

- **Android**: screenshots and screen recordings of protected screens come out black, and the app is hidden in the list of recent apps.
- **iPhone and iPad**: Apple doesn't let apps block screenshots. While the screen is recorded or shared, protected screens are covered. Screenshots of them come out blank where iOS allows it, and the app shows a short notice after one. The app is blurred in the app switcher.
- **Attachments** (academies): while protection is on, course files open only in the app's own viewer, without sharing, saving to the phone or printing. Saved lessons always stay encrypted inside the app.

No app can stop someone from filming the screen with another phone. In academies, the watermark on lesson videos shows whose account it was, and **Screenshots taken** on the [Analytics](/docs/analytics) page counts the screenshots people took of protected lessons, per lesson. Only iPhones tell the app about a screenshot; Android blocks them, so none are counted there.

Protection works in the installed app. The preview in your browser can't block screenshots, so it looks the same with protection on or off (see [Preview your app](/docs/preview-your-app)).

## Videos from YouTube and other video sites

Lesson videos and video blocks from YouTube, Vimeo, Bunny Stream, Wistia, Dailymotion and Loom play in each site's own player, with its controls, logo and links, as the sites ask.

With **Hide the video site's branding (at your own risk)** ticked, the app plays these videos behind its own controls and keeps the site's title, logo, buttons and end screens out of sight. It's off unless you turn it on. YouTube's terms don't allow apps to hide or cover its player or branding: YouTube can block your videos from playing in the app, or act against your app. Videos you upload to Media, or host on Bunny Stream or a paid Vimeo plan, don't carry this risk. If YouTube videos stop playing, see [Videos don't play](/docs/videos).

## Apps on your own API

An app on your own API gets both settings from that API: its \`/config\` sends \`app.screen_protection\` (\`off\`, \`content\` or \`app\`) and \`app.hide_video_branding\` (true or false). The page shows this instead of the choices. See [Connect your own API](/docs/my-own-api).
`,
  }),
  // 93.2
  doc({
    slug: "stability",
    section: "Your app",
    title: "Crashes and stability",
    description: "How well your app runs on people's phones: crash-free sessions, the most frequent problems, and your switches for the store's rating prompt and crash reports.",
    steps: false,
    body: `Open **Stability** under **Publish** in your dashboard's menu to see how well your app runs on people's phones over the last 30 days. You also choose there whether the app asks for a rating and sends crash reports. There's nothing to set up: it works for every app, wherever its content comes from.

## Crash-free sessions

**Crash-free sessions** is the share of app sessions in the last 30 days that ended without a crash. A session is one run of the app, from when it's opened. The number of sessions counted shows below it. Above 99% is good.

The figures come from the app itself. They appear once people use a version of your app built after Stability arrived: build and publish a new version to start ([Release an update](/docs/updates)). Until then the page says there's no data yet.

## Most frequent problems

**Most frequent problems** lists up to three problems reported most often in the last 30 days, with how many times each happened, the last day it did and the app version. They're written the way the app reports them, so they read like technical notes.

Our team gets these reports and fixes what comes from the app in a new version; you don't need to do anything. A problem leaves the list once our team has fixed it, and comes back if it's reported again.

## Ask for a rating

Under **Ratings and crash reports**, **Ask for a rating** lets the app show the store's own rating box after a good moment: a finished lesson, an order, a booking, tickets or a donation, or the third time someone opens the app. The app never asks before someone has opened it three times over at least two days, and asks at most once every four months. Google Play and the App Store decide whether the box appears, and show it only a few times a year. Everyone gets the same box: the app never asks first who is happy, which the stores don't allow. Ratings go to your app's page in the store.

Turn it off or on and select **Save**. The app follows it the next time it opens. It's on until you turn it off.

## Crash reports

With **Send crash reports** on, when something goes wrong in the app it sends us what happened, the app version, the kind of phone and its system version, and the screen it happened on. It never sends names, phone numbers, emails or what people typed: the app removes anything like them before sending, and we remove it again when reports arrive.

Turn it off and select **Save**: the app stops sending the next time it opens, reports that still arrive aren't kept, and Stability shows no figures. People using your app can also turn off **Send crash reports** in the app's **Settings**. Both switches are on by default. Crash reports are separate from [Analytics](/docs/analytics): turning one off doesn't turn off the other.
`,
  }),
  // 93.2
  doc({
    slug: "yallapp-business",
    section: "Your app",
    title: "Yallapp Business, the app for you",
    description: "Run your app from your phone with Yallapp Business: signing in, what it shows, the tools of apps made in Yallapp Studio, Prime and VIP, the notifications it sends you, and signing a phone out on Your phones.",
    steps: false,
    body: `Yallapp Business is Yallapp's own app for the people who run an app on Yallapp: your dashboard on your phone, for Android phones and iPhones. It works on the same account and the same data as the dashboard, so what you do in one shows in the other. Nothing is bought or paid in it: your plan and storage are shown as they are, and **Manage on yallapp.com.tr** opens the website.

## Signing in

Sign in with the email and password of your dashboard. If you turned on two-step sign-in on **Your account**, the app also asks for the 6-digit code from your authenticator app, or a recovery code. **Forgot password?** opens the website's page to choose a new one.

Under **More** you can turn on **Unlock with fingerprint or face**: the app then asks for your fingerprint, face or phone lock when it opens, and after 5 minutes away. The app uses your dashboard's language (English, Arabic or Turkish); changing it in the app changes it for the dashboard too.

The people on your team sign in with their own email and password, and see only the screens and apps their role allows.

## What it shows

- **Today**: today's numbers, as your app has them (sales, orders, appointments, tickets, check-ins, donations, new users and app opens), and **Needs you now**: orders in progress, appointments to confirm, conversations waiting for your reply, course questions to answer, and notices about your account, such as a plan about to end or a connection that failed its daily check on **Integrations**.
- Orders to accept, move on and refund, with **Kitchen mode** for restaurants; appointments to confirm or move; events, with a scanner for tickets at the door; members' check-in for gyms; donations.
- Quick edits: the price, stock and availability of products and menu items, publishing courses and adding lessons, articles and listings. You upload pictures and videos to your Media library from the phone.
- **Chat** and **Inbox**: answer people in your app's chat ([Chat in your app](/docs/chat)), messages about listings, and students' course questions and reviews.
- Your app's users, **Stats** for the last 7, 30 or 90 days or your own dates ([Analytics](/docs/analytics)), **Send a notification** to everyone who uses your app ([Push notifications with Firebase](/docs/push-notifications)), a preview of your app, and your builds and their store status, with downloads.
- The bell with Updates from Yallapp. What you've read there shows as read on the dashboard too.

Each screen shows only when your app has it and your role allows it. If you have several apps, choose one at the top.

## Apps made in Yallapp Studio

From version 1.0.2, apps made in [Yallapp Studio](/docs/yallapp-studio) have their own tools, in the same words as their dashboard:

- **Food delivery** (Today, Orders, Shipments, Chat and More): food orders as **New**, **Active**, **Done** and **Problems**. Accept one with the minutes it takes (**Ready in**), turn it down with a reason, mark it ready or cancel it: the customer is told and the courier's job is made. Your restaurants show as open, busy or late; end a delay or open a busy one again.
- **Shipments**: who is on duty, on the way and waiting. Give a waiting shipment to a courier, the closest on duty first, and see each courier as free, busy, off or paused.
- **Rides and taxis** (Today, Rides, Chat, Stats and More): rides now, scheduled, done and with problems. Give a ride that's looking for a driver to a free one, nearest first, or cancel it without a fee.
- **Multi-vendor apps** (Today, Market, Shipments, Chat and More): the orders of every place (each place moves its own), the complaints waiting on you or on the customer, with a refund suggested for missing, wrong or damaged items, your reply and your decision; and your places, open or not, with today's orders.
- **Schools** (Today, School, Notify, Stats and More): the day at the gate (students in, late, not yet, absent or excused, and the teachers and staff), the buses running and late, today's pick-up notes, permission slips and fees due. Accept or decline parents' absence excuses (a note is needed to decline), comment on, return or approve teachers' reports, and approve or refuse leave.

**Today** counts these apps' own orders and sales, and **Needs you now** what waits: new food orders, shipments without a courier, rides looking for a driver, complaints, excuses, reports and leave.

## Prime

**Prime** comes with every app on one of Studio's plans: there's nothing to buy and nothing to switch on. An app on a regular plan sees what Prime is, with a link to the website.

- **Today** compares today so far with the same day last week.
- **Insights**: this week or this month against the one before: sales, orders, each day, the peak hours by weekday, the customers who came back, the average order and the five best sellers.
- **Smart alerts**: a notification on your phone when something waits too long: an order waiting to be accepted, a shipment without a courier, sales low by a time you choose, a message without an answer, a low rating or a ride without a driver. Only the ones your app has show, all off until you turn them on, and each person on your team sets their own.
- **Morning brief**: yesterday in one notification, every day at your time.
- **Prime looks**: Classic, Midnight gold, Ember and Sage, light and dark, kept on this phone. The look changes nothing in your customers' app.

## VIP: your account manager

When one of your apps has a plan that comes with an account manager (the Business plan, and Studio's Business plan when it includes one), Yallapp Business shows your **account manager** at Yallapp: their photo, WhatsApp, phone and the days and hours they take calls, with your messages answered first. **Book a call** offers their free times over the next five working days, in half hours. Your manager confirms the call, and can move it if needed.

## Notifications on your phone

After you sign in, the app asks to send you notifications. Under **More › Notifications** you choose which ones this phone gets: **New orders**, **New bookings**, **New messages**, **Chat messages**, **New reviews**, **Payments**, **Builds**, **Updates from Yallapp** and **Account notices**; and in apps made in Studio, **New food orders**, **Shipments without a courier**, complaints, **Smart alerts** and the **Morning brief**. Account notices tell you about your plan ending, your storage, your app's users nearing your plan's limit, and your website or a connection needing attention: when your website, payment keys or notification keys fail their daily check, the notice comes to your phone, to your dashboard's **Overview** and by email. Tap a notification to open its screen.

If you work on several businesses, notifications from another business start with its name, and tapping one switches to it.

## Your phones

On the dashboard, **Your phones** under **Account** lists the phones signed in to Yallapp Business with your account: each phone's name, Android or iPhone, the app's version, when it signed in, when it was last used, and **Notifications on** when it gets them. People on your team see their own phones there.

Select **Sign out** next to a phone you no longer use or don't recognise; it stops getting your notifications. **Sign out every phone** signs them all out. The app lists the same phones under **More › Signed-in devices**. Changing your password also signs out every phone, and **Sign out everywhere** on **Your account** signs you out of the website and of every phone. Removing someone from your team signs them out at once. See [Your account and support](/docs/account-and-support).
`,
  }),

  // 104.8 Yallapp Courier: Yallapp's own app for delivery companies' couriers.
  doc({
    slug: "yallapp-courier",
    section: "Your app",
    title: "Yallapp Courier for your couriers",
    description: "How a delivery company's couriers work in Yallapp Courier: choosing it, adding your couriers, and what a courier does to sign in and deliver.",
    steps: false,
    body: `Yallapp Courier is Yallapp's own app for couriers, for every delivery company made in [Yallapp Studio](/docs/yallapp-studio) that chooses it. Your couriers sign in to it once, choose your company and work on your jobs, with your name and logo. You build and publish nothing for them. It is on Google Play, and it is coming to the App Store.

## Choosing Yallapp Courier

In your delivery project's dashboard, open **Delivery settings** and, under **Where your couriers work**, choose **In Yallapp Courier**. The other choice is your couriers' own app in your name, built and published next to your customers' app.

## Adding your couriers

On **Couriers**, add each courier with their name, the mobile number or email they'll sign in with, and their vehicle. **Couriers** shows when each one last signed in to Yallapp Courier. A courier you pause or delete there is signed out of your company at once.

## What a courier does

1. Download Yallapp Courier.
2. Sign in with the mobile number or email you added, and the code they get.
3. Choose your company.

They go on and off duty, see the jobs waiting and their own, and follow each job's steps: picked up, on the way, delivered, or couldn't deliver with a reason. Each job shows the cash to collect, and they can call the sender or the receiver and get directions in their maps app. While a parcel is on the way and its job is open on their screen, the customer sees where it is. New jobs reach them as notifications.

Someone who delivers for several companies on Yallapp Courier signs in once and switches between them from **Account**. Signing out ends every company's session on that phone.

## Deleting a courier's account

A courier deletes their Yallapp Courier account in the app, from **Account**. Your list of couriers and your shipments' records stay as they are. See [Deleting your Yallapp account](/delete-account).
`,
  }),

  // -------------------------------------------------------------------------
  doc({
    // 115.13 Public pages never call it a marketplace (phase 72).
    slug: "multi-vendor",
    section: "Your app",
    title: "Run your multi-vendor app",
    description: "Set up one delivery app for many restaurants, supermarkets and shops: joining, each place's panel, delivery, payments, offers, complaints and statements.",
    steps: true,
    body: `A multi-vendor app puts many restaurants, supermarkets and shops in one delivery app under your name. Customers order from each place, every place takes its own orders in its own panel, and your couriers or the place's own deliver them. It is a [Yallapp Studio](/docs/yallapp-studio) project, on Studio's own plans.

## Creating the project

1. In Yallapp Studio, create a project and choose the multi-vendor kind. A food delivery project can also become one from its settings, and keeps its restaurants and orders.
2. Pick one of the ready-made designs for the home, then change its sections, colours and texts in the Studio editor as you like.
3. Open the project's settings and choose how customers pay and the delivery options you offer: pick-up, orders for later, the wallet and the club.

## Payments

Customers pay in cash to the courier, by card on your payment provider's page, or with Apple Pay or Google Pay when your provider offers them there. The money goes to your own payment account: Yallapp never takes it. How you settle with each place is between you and the place, and the statements work out each one's share.

## Adding places

- **By your joining form**: build a form with the fields you want, the logo included, and send its link. Each place fills it in, and you approve or decline it. Approving adds the place.
- **Yourself**: add a place with its details, hours, delivery and staff.

For each place you set its commission, as a percentage or a fixed amount, and its tax rate.

## Each place's panel

A place's staff sign in to their panel on the web with a code sent to their email. There they:

- take new orders, which arrive with a sound: accept with a time, turn down, prepare and mark ready;
- set the place busy for a while, or pause orders;
- keep the menu or catalog and the stock up to date, and add each product's photo;
- import a catalog from Excel, CSV, TSV, JSON or a Google Sheets export, up to 5 MB a file;
- pick supermarket orders line by line: picked with its weight, replaced with another product the customer allowed, or missing;
- add their own coupons, paid by the place, if you allow it;
- see their statements and the complaints you share with them.

Each staff member has a role: the owner and managers see everything, and order takers and pickers see only what they need. Places never see customers' phone numbers or emails.

## Delivery

Each place chooses who delivers:

- **Your couriers**: you set what a delivery costs, fixed, as a percentage or by the kilometre, and the customer follows the courier on the map.
- **Its own delivery**: the place sets its own fee, fixed or by the kilometre, its smallest order, and the fewest and most items in an order. The customer follows the order by its steps.

Customers can also pick their order up, or order for later.

## Offers, the wallet and the club

- **Coupons and automatic offers**: a percentage, an amount or free delivery, with a smallest order, limits, dates, and the places or products they apply to. Each says who pays for the discount, you or the place.
- **The wallet**: credit customers spend on their next orders, for example from a refund.
- **The delivery club**: plans with free or cheaper delivery, at the prices you set, paid on your payment page.

## Complaints and support

Customers talk to your support in the app. They can complain about an order from the moment it's placed until 48 hours after it arrives, with the reason, the items and photos. Your team picks each complaint up in the complaints queue and decides: a full or partial refund to the card, to the wallet or as a coupon, compensation, or a reply that declines it. The customer sees the decision and its reason.

## Statements

For every place and every period: sales before and after discounts, who paid each discount, the place's commission and tax, delivery, refunds and compensation, and what is owed each way. Export them as Excel, CSV or PDF.

## Product photos

By default a product without a photo isn't shown to customers. Places add photos one by one, as a ZIP of pictures named after each product's SKU or barcode, or as picture links in their import. You can turn this off in the project's settings.
`,
  }),

  // -------------------------------------------------------------------------
  doc({
    slug: "developer-accounts",
    section: "Publishing",
    title: "Developer accounts",
    description: "Open your Google Play and Apple developer accounts, and get a D-U-N-S number for a company account.",
    steps: true,
    body: `Your apps are published under your own name, so the store accounts are yours. Open them early: checks by Google and Apple can take from a day to a few weeks.

## Before you start

- An email address for each store that you'll keep using
- A payment card for the fees, paid directly to Google and Apple
- For a company: its legal name, address, website and a D-U-N-S number

## Get a D-U-N-S number (companies)

A D-U-N-S number is a free 9-digit ID for companies, issued by Dun & Bradstreet. Apple requires one for organisation accounts, and Google asks for it too. Look up your company on Apple's D-U-N-S lookup page, and request a number there if it has none. It can take a few days to arrive.

## Open a Google Play developer account

Sign up in **Google Play Console** with a Google account, choose a personal or organisation account, pay the one-time registration fee and verify your identity. On a personal account made after 13 November 2023, Google first asks for a closed test with at least 12 people, for 14 days in a row; a company account doesn't need it (see [Publish on Google Play](/docs/google-play)).

## Join the Apple Developer Program

Enroll at developer.apple.com with an Apple Account that has two-factor authentication. Choose **Individual** or **Organization** (with your D-U-N-S number), and pay the yearly fee. Then sign in to **App Store Connect** with the same Apple Account.

## Give us access, on every plan

On every plan we publish your app for you on Google Play, and on the App Store when your plan includes the iPhone app: invite our publishing email as admin to Play Console and App Store Connect (the **Publishing** page shows the email and the steps), or add the Google Play service account key and the App Store Connect API key on the **Publishing** step: see [The setup steps](/docs/setup-steps). Samsung Galaxy Store, Huawei AppGallery and Xiaomi GetApps are yours to publish on: connect them on **Publishing › More Android stores** and every new version goes there by itself.

## Samsung, Huawei and Xiaomi

Your Android app can also be on Samsung Galaxy Store, Huawei AppGallery and Xiaomi GetApps, on every plan. Their developer accounts are free. See [Publish on Samsung Galaxy Store](/docs/galaxy-store) and [Publish on Huawei AppGallery](/docs/huawei-appgallery).
`,
  }),
  doc({
    slug: "google-play",
    key: "guide-google-play",
    section: "Publishing",
    title: "Publish on Google Play",
    description: "Use the files from your dashboard to publish your app under your own Google Play developer account.",
    steps: true,
    body: `Use the files from your dashboard to publish your app under your own Google Play developer account. On every plan, we upload each new version for you, to production for everyone unless you choose otherwise on Builds.

## Before you start

- A Google Play developer account (see [Developer accounts](/docs/developer-accounts))
- Your Android App Bundle (.aab) from [Builds & downloads](/dashboard/builds)
- Your store assets: icon, feature graphic and screenshots
- A privacy policy page on your website, or anywhere public

## Create the app in Play Console

Open Google Play Console, choose **Create app**, enter your app name and default language, and select **App** and **Free**.

## Fill in the store listing

Add the short and full description, then upload the icon (512 × 512), feature graphic (1024 × 500) and phone screenshots from your store assets.

## Complete the app content section

Add your privacy policy link, content rating, target audience and data safety answers. In data safety, declare that your app collects phone numbers for sign-in, and anything else your app asks for (name, email, city, orders).

Your app also sends usage statistics to Yallapp (see [Analytics](/docs/analytics)). In the data safety form, declare under **App activity**: **App interactions**, **In-app search history** and **Other actions**; under **Device or other IDs**, the random install ID. For each: **Collected**, not shared (Yallapp processes it for you), **processed ephemerally: no**, **optional** (people can turn it off in the app's Settings), and the purpose **Analytics**. Data is encrypted in transit, and people can ask for deletion through you.

For notifications, apps on Yallapp's hosted API keep each signed-in phone's push token, the language the app shows on it and the country it signs in from (worked out from the connection, the IP itself isn't kept), so you can send a campaign to the people who read a language or live in a country. Shops also get how many items each signed-in person has in their cart (not what), for the reminder of a cart left. Declare under **Location**: **Approximate location**, and under **Device or other IDs**: the push token. For each: **Collected**, not shared, required, for **App functionality**.

Data safety also asks how people delete their account. They do it in the app (**Account › Settings › Delete account**); for the web link Google asks for, give your app's own page, where they can ask without the app: the **Ready to submit?** section on [Publishing](/dashboard/publishing) shows its address (\`/a/<app ID>/delete-account\` on yallapp.com.tr), and checks the rest of what the stores ask before you send the app.

> Under **App access**, give reviewers your review phone number and fixed code: from the dashboard's **App sign-in** page, or, for apps on WordPress or their own API, the **Store review account** on **Publishing** (required before a build). Without it, reviewers can’t sign in and the app may be rejected.

## Run a closed test

If your Google Play account is a personal one made after 13 November 2023, Google asks for a closed test before you can publish to production: at least 12 people who stay in the test for 14 days in a row. A company account doesn't need it. Create a closed testing release, upload your .aab file and invite your testers. Play Console shows the current requirement.

## Release to production

Create a production release with the same .aab, add release notes and send it for review. Every future update must be signed with the same key: we keep yours and sign each build with it.

## Let us upload every update

Google wants an app's first release sent by hand. After that, every new build can be uploaded and sent to Google's review by itself.

**If you chose "Publish it for me"**, add our email once as admin in Play Console (**Publishing** in your dashboard shows it, with a Copy button). The rest is on us: our team sends the first release, then connects Google Play once, with a key made for your app only. Until it's connected, our team uploads your updates.

**If you publish the app yourself**, send the first release in Play Console, then connect Google Play once with a key: the JSON key of a Google Cloud service account that can release your app. Without it, your builds are still made, but don't reach Google Play by themselves, and **Builds & downloads** says so.

1. In the **Google Cloud console**, choose your project at the top, or create one. Open **APIs & Services › Library**, search for **Google Play Android Developer API** and choose **Enable**.
2. Open **IAM & Admin › Service accounts** and choose **Create service account**. Any name works, and it needs no roles: choose **Done**.
3. Open the new service account, then **Keys › Add key › Create new key**. Choose **JSON**, then **Create**: a .json file downloads to your computer.
4. In **Play Console**, open **Users and permissions** and choose **Invite new users**. Paste the service account's email (it ends in .iam.gserviceaccount.com). Under **App permissions**, add your app and give it **Release to production, exclude devices, and use Play App Signing**, **Release apps to testing tracks** and **Manage store presence**. Then choose **Invite user**.
5. On the **Publishing** page, under **Automatic updates on Google Play**, upload the .json file and choose **Connect Google Play**. We check it with Google right away and say which step is missing, if any. The same steps are shown there.

Each build then goes to production for everyone, unless you choose a first share or internal testing on **Builds & downloads**. Google wants an app's very first release sent by hand in Play Console: until it is, each build waits there as a draft, and our team is told.
`,
  }),
  doc({
    slug: "app-store",
    key: "guide-app-store",
    section: "Publishing",
    title: "Publish on the App Store",
    description: "Publish your iOS app under your own Apple Developer account.",
    steps: true,
    body: `Publish your iOS app under your own Apple Developer account. The iOS app comes with the Growth plan and up, and we upload each build to TestFlight and send it to App Review for you.

## Before you start

- An Apple Developer Program membership (see [Developer accounts](/docs/developer-accounts))
- Your App Store Connect API key on the **Publishing** step: we need it to sign your iOS build
- The TestFlight upload we make for you, or your iOS build (.ipa), which you [ask us for](/docs/builds)
- Your store assets and iPhone screenshots, and a privacy policy page

## Create the app in App Store Connect

In App Store Connect, open **Apps**, choose **+ › New App**, select iOS, and enter your app name, primary language, bundle ID and an SKU. The bundle ID must match the one on your Store listing step.

## Upload the build

With your App Store Connect key, we upload the build to TestFlight for you. To upload it yourself, ask us for the .ipa file on **Builds & downloads** and send it with Apple’s **Transporter** app on a Mac. The build appears in App Store Connect after Apple processes it.

## Fill in the App Store listing

Add the subtitle, description, keywords, support URL and iPhone screenshots from your store assets.

## Complete App Privacy and review information

Answer the App Privacy questions (your app collects phone numbers for sign-in, plus anything else you ask for) and add your privacy policy link.

App Store Connect also asks whether you are a trader under EU law. A trader's address, phone number and email are shown on the app's App Store page in the EU.

Your app also sends usage statistics to Yallapp (see [Analytics](/docs/analytics)). In App Privacy, add **Usage Data › Product Interaction** and **Search History**, and **Identifiers › Device ID** for the random install ID. For each choose the purpose **Analytics**, answer **No** to "linked to the user's identity" and **No** to "used for tracking". The app doesn't ask for tracking permission and needs no App Tracking Transparency prompt: it uses no advertising ID and shares nothing with data brokers.

> Under **App Review Information**, add your review phone number and fixed code, so reviewers can sign in: from the dashboard's **App sign-in** page, or, for apps on WordPress or their own API, the **Store review account** on **Publishing** (required before a build).

## Submit for review

With your App Store Connect key we do this for you: once Apple has processed the build, its version goes to App Review by itself and is released once approved (over seven days, if you chose Apple's phased release on **Builds & downloads**). **Builds & downloads** says when it was sent, or what App Store Connect still needs, such as the App Privacy answers of the app's first version, which Apple's API can't fill in. When you publish yourself, choose the build, select **Add for Review** and submit. Your iOS app shows no purchase buttons for digital products, nor for paid courses unless you turn on [In-app purchases](/docs/in-app-purchases), as Apple's rules require, so don't mention prices or buying them in the iOS description.

## While it's in review

When our team publishes for you, the **Publishing** page reads the App Store's review status from App Store Connect with your key: sent, in review, live or turned down, checked every half hour and emailed to you when it changes. When Apple or Google turns the app down, the page says why in plain words, what to do and where to fix it (for example **App sign-in** when the reviewers couldn't sign in), with our team's note.
`,
  }),
  // 35 Samsung Galaxy Store
  doc({
    slug: "galaxy-store",
    section: "Publishing",
    title: "Publish on Samsung Galaxy Store",
    description: "Put your Android app on Galaxy Store, the app store on every Samsung phone, under your own seller account.",
    steps: true,
    body: `Put your Android app on Galaxy Store, the app store on every Samsung Galaxy phone and tablet, under your own seller account. It's the same Android app as on Google Play. You upload the first version yourself; after that, on every plan, connect your account and every new version goes there by itself.

## Before you start

- A Samsung account, and a seller account in Galaxy Store Seller Portal
- Your Android app (.apk) from [Builds & downloads](/dashboard/builds)
- Your store assets: icon, screenshots and the listing texts
- A privacy policy page on your website, or anywhere public

## Create your seller account

Sign in to Galaxy Store Seller Portal (seller.samsungapps.com) with your Samsung account and complete your profile. Samsung charges no registration fee, but even a free app needs commercial seller status, as a company: apply for it in Seller Portal with your D-U-N-S number, or with your company documents if you have none. Checking the number alone can take up to 10 business days, so apply early.

## Add your app and upload the first version

In Seller Portal, choose **Add New Application**, select **Android**, and enter your app's default language and name. Under **Binary**, upload the .apk file from Builds & downloads. Samsung doesn't let any tool register a new app, so this first upload is always done by hand.

> Upload the .apk, not the App Bundle. The .apk is signed with your app's upload key, the same key every later version uses.

## Fill in the listing and submit

Add the description, icon (512 × 512) and screenshots from your store assets, your privacy policy link and the age rating. Under **Country/Region**, choose where to sell it. Then select **Submit**. Samsung reviews the app, usually within a few days.

> Give the reviewers your review phone number and fixed code in the notes for the review: from the dashboard's **App sign-in** page, or, for apps on WordPress or their own API, the **Store review account** on **Publishing** (required before a build).

## Every update by itself, on every plan

Once your app is on sale, open **Assistance › API Service** in Seller Portal and choose **Create Service Account**, with the **Publishing** scope. Copy the service account ID and its private key. Then open **Publishing › More Android stores** in your dashboard and enter them with your app's **content ID** (the number Seller Portal shows for your app). From then on, every build you start is uploaded to Galaxy Store and sent for review.
`,
  }),
  // 36 Huawei AppGallery
  doc({
    slug: "huawei-appgallery",
    section: "Publishing",
    title: "Publish on Huawei AppGallery",
    description: "Put your Android app on AppGallery for Huawei phones, with push notifications through Huawei Push Kit.",
    steps: true,
    body: `Huawei phones sold in recent years come without Google Play, so their owners install apps from AppGallery. Publish your Android app there under your own developer account, and add Huawei Push Kit so those phones get your notifications too. You submit the first version yourself; after that, on every plan, connect your account and every new version goes there by itself.

## Before you start

- A HUAWEI ID, and a verified developer account on HUAWEI Developers
- Your Android app (.apk) from [Builds & downloads](/dashboard/builds)
- Your store assets and a privacy policy page

## Create your developer account

Register on HUAWEI Developers with your HUAWEI ID and complete the identity verification, as a company or as an individual. Huawei charges no registration fee; the check can take a few days.

## Add your app in AppGallery Connect

In AppGallery Connect, open **My projects**, create a project, and add an Android app with your app's package name (from your Store listing step). The package name can't be changed later.

## Turn on push for Huawei phones

In the project, open **Grow › Push Kit** and turn it on. Then open **Project settings › App information**: download **agconnect-services.json** and copy the **App secret**. In your dashboard, open **Publishing › More Android stores** and add both under Huawei AppGallery. Your next build includes Huawei push: on Huawei phones without Google Play, the app registers with Huawei Push Kit, and your notifications reach them like any other phone.

> Phones with Google Play keep using Firebase, as before. Huawei push only adds the phones that can't.

## Upload the first version and submit

In AppGallery Connect, open **My apps**, choose your app and **Version information**. Upload the .apk file from Builds & downloads, fill in the description, icon, screenshots, privacy policy link and age rating, and select **Submit**. Huawei reviews the app, usually within a few days.

> Add your review phone number and fixed code in the notes for the review, so the reviewers can sign in.

## Every update by itself, on every plan

In AppGallery Connect, open **Users and permissions › API key › Connect API** and create an API client with the **App administrator** role. Copy its client ID and key into **Publishing › More Android stores**. From then on, every build you start is uploaded to AppGallery and submitted for review.
`,
  }),
  // 42 Xiaomi GetApps
  doc({
    slug: "xiaomi-getapps",
    section: "Publishing",
    title: "Publish on Xiaomi GetApps",
    description: "Put your Android app on GetApps, the app store on Xiaomi, Redmi and POCO phones, under your own developer account.",
    steps: true,
    body: `Xiaomi, Redmi and POCO phones come with GetApps, Xiaomi's own app store. Publish your Android app there under your own developer account: it's the same Android app as on Google Play. You submit the first version yourself; after that, on every plan, connect your account and every new version goes there by itself.

## Before you start

- A Xiaomi account, and a developer account on the Xiaomi developer platform
- Your Android app (.apk) from [Builds & downloads](/dashboard/builds)
- Your store assets: icon (512 × 512), screenshots and the listing texts
- A privacy policy page on your website, or anywhere public

## Create your developer account

Register as a developer on the Xiaomi developer platform (dev.mi.com) with your Xiaomi account, as a company or as an individual, and complete Xiaomi's identity check. Xiaomi also has an international developer site for GetApps (global.developer.mi.com).

## Add your app and submit the first version

Create your app with your app's package name (from your Store listing step) and upload the .apk file from Builds & downloads. Xiaomi may ask you to show that the app is yours: follow the steps it gives, and contact us if it asks for a file signed with your app's key.

> Upload the .apk, not the App Bundle. The .apk is signed with your app's upload key, the same key every later version uses.

## Fill in the listing and submit

Add the description, icon, screenshots, your privacy policy link and the age rating, then submit. Xiaomi reviews the app, usually within a few working days.

> Give the reviewers your review phone number and fixed code in the notes for the review: from the dashboard's **App sign-in** page, or, for apps on WordPress or their own API, the **Store review account** on **Publishing** (required before a build).

## Every update by itself, on every plan

Once your app is on GetApps, open the automatic publishing API page from the developer platform's app management. Copy the **private key** it shows and download Xiaomi's **public certificate**. Then open **Publishing › More Android stores** in your dashboard and enter them with the email you sign in with. You can also write what's new; Xiaomi shows it with the update. From then on, every build you start is uploaded to Xiaomi GetApps and sent for review.

> Xiaomi sends each upload straight to review, with your app's icon. Resetting the private key in Xiaomi's console stops the old one working: enter the new one in your dashboard.

If your developer account has no automatic publishing page, uploads stay by hand: download the .apk from Builds & downloads and submit it as a new version.
`,
  }),
  doc({
    slug: "builds",
    section: "Publishing",
    title: "Builds and downloads",
    description: "Follow your builds and download your APK, App Bundle and store assets; ask us for your upload key or iPhone file.",
    steps: false,
    body: `The **Builds & downloads** page in your dashboard lists every build of your app, with its version and status, and the files to download.

## When builds start

Your first build starts when you finish the setup steps. After that, start a new one with **Start new build** whenever you need a new version (see [Release an update](/docs/updates)). The page shows each step while a build runs. When your app has both the Android and the iPhone app, **Android only** and **iPhone only** under the button build one of them alone, with the same version; **Start new build** always makes both.


## Before a build starts

Before a build starts we check what it will use: your icon, your Firebase files against your app's package name and bundle ID, your App Store Connect key and your signing keys. Anything that would make it fail shows under **Before your next build** with what to do and a link to fix it; the build waits until it's fixed. Things that won't stop it (no Firebase files yet, for example) show as good to know.

## When a build doesn't finish

The page says why in plain words and what to do, for example a Firebase file for another package name, an Apple agreement waiting to be accepted, or a version the store already has. **What the build printed** shows the end of the build's output, without your keys and passwords. If it was our build machine, start the build again.

## Rebuild a build as it was

**Rebuild as it was**, next to a ready build, makes it again from the same app code, settings and store listing, with a new version number. Use it when the newest build has a problem and you want the earlier app back in the stores.

## Release in stages

When we publish for you, **Release in stages** sends a new version to some people first. On Google Play, choose who gets it first (1% to 50% of Android users): the version goes to production for that share, and the page shows **Continue**, **Stop** and **Release to everyone** until it reaches everyone. On the App Store, **phased release** lets Apple send it to more iPhone users each day over seven days; you can **Pause**, **Resume** or **Release to everyone**. Your Google Play service account needs the right to release to production.

## Versions people can use

Under **Versions people can use**, set a **minimum version**: older versions of your app stop at an **Update required** screen with a button to the store they came from (Google Play, Galaxy Store, AppGallery, or your page on the App Store). A **recommended version** asks older versions to update once; people can carry on with **Not now**. Every copy of your app asks when it opens, whatever its content comes from. Leave a box empty to allow every version.

## Go back to an earlier build

**Go back to this build**, next to an earlier ready build, puts back what that build had: your app's name, colors, template, font, icon and logo, and its store listing. The pages you had published then come back as your draft on **Pages & look**, to check and publish. The build is then made again from the same app code, with a new version number for the stores. Under **Versions people can use**, **Versions in use** shows which versions people opened over the last 7 days, and which are below your minimum.

## Automatic builds

On plans with automatic builds, a save that changes the app itself (its name, icon, colors, Firebase files, links), its store listing when we publish for you, or the stores it goes to starts a new build ten minutes after your last save, so several changes go into one build. Pages, texts, prices and settings reach the app without a build. The page says when the waiting build starts; **Start new build** starts it now.

## Your files

- **APK**: install it directly on an Android phone to test.
- **App Bundle (.aab)**: the file you upload to Google Play.
- **Store assets**: store icons, the feature graphic, your screenshots and your listing text.
- **WordPress plugin** (.zip), on WordPress sites.

Download links are made fresh each time the page opens and expire after a few minutes. Reload the page for new ones.

The iPhone app comes with the Growth plan and up, and needs the App Store Connect API key on the Publishing step. We upload it to TestFlight and send it to App Review for you.

## Ask for your upload key or iPhone file

Two files are given on request, to protect your app: the **Android upload key** (the keystore and its passwords) and the **iOS build (.ipa)**. On **Builds & downloads**, open **Request a file**, choose the file, say what you need it for and send. Our team checks each request and answers you there and by email. Once it's approved, **Download** stays open for 7 days; after that, ask again. Keep the file somewhere safe: whoever has it can sign updates of your app.

## The build history

**Build history** shows the last build that worked and the last that didn't, for Android and for the iPhone. Older versions you can go back to are under **Earlier versions you can go back to**.

## Your signing key is kept safe

Your Android signing key is created with your first build, stored encrypted, and never replaced, so you can always update your app on Google Play.

## Test before you publish

Install the APK on an Android phone (allow installs from your browser or files app when the phone asks). Test the iOS build with TestFlight.
`,
  }),
  doc({
    slug: "updates",
    key: "guide-release-update",
    section: "Publishing",
    title: "Release an update",
    description: "What changes without a new version, and how to build and publish one when you need it.",
    steps: true,
    body: `Most changes don’t need a new app version: content, prices, pages, look, languages and sign-in settings come from your website or your dashboard and show in the app the next time it opens. Build a new version when you change your app name, icon or logo, or when we release new app features.

## Start a new build

Open [Builds & downloads](/dashboard/builds), choose **Start new build** and enter the new app version, for example 1.0.1. Each build gets a higher version code automatically.

## Publish the new version

When you publish yourself, download the new .aab (and ask us for the .ipa), then create a new release in Google Play Console (and a new version in App Store Connect). On every plan we upload the new version for you, to Google Play's production and, for the iPhone app, to App Review, and you can follow each step on the Builds & downloads page. When Yallapp's own app gets better, your app gets a new build by itself too. From Growth up, a new build starts by itself when you change your app's settings.

> Always use the same Android signing key. Google Play rejects updates signed with a different key.

## Ask people to update

To make people update to the new version, set a minimum app version: in the Yallapp plugin's **Updates & maintenance** settings on WordPress. The app then asks older versions to update.
`,
  }),
  doc({
    slug: "store-rejections",
    key: "guide-store-rejection",
    section: "Publishing",
    title: "If the store rejects your app",
    description: "The most common reasons Google and Apple reject an app, and how to fix each one.",
    steps: true,
    body: `Apple and Google explain each rejection in their message. These are the most common reasons, and how to fix them.

## Reviewers couldn't sign in

Set a review phone number and fixed code (on the dashboard's **App sign-in** page, or **Store review access** in the WordPress plugin) and give both to the reviewers: under **App access** in Google Play Console, and under **App Review Information** in App Store Connect.

## Missing privacy information

Add a privacy policy page, link it in both stores and on the Store listing step, and complete the data safety (Google) and App Privacy (Apple) answers.

## Not enough content

Make sure the review account can see real content: courses with lessons, products, services or listings. An empty app can be rejected for limited functionality.

## Purchases on iOS

Your iOS app doesn't sell digital products, and it sells paid courses only through the App Store, with [In-app purchases](/docs/in-app-purchases). Remove prices and links to buy them elsewhere from your App Store description and screenshots.

## Account deletion

Apple requires that people can delete their account in the app. Yallapp apps have it in the account settings; point the reviewer to it if they ask.

## Content that looks like a website

Apple can reject apps that look like a web page in a frame. Build your home page with blocks in [Pages and look](/docs/pages-and-look), and use native lists of your content rather than a single web page.

---

Still stuck? Send us the rejection message on WhatsApp and we’ll help you reply.
`,
  }),
  // 93.2
  doc({
    slug: "ready-to-submit",
    section: "Publishing",
    title: "Ready to submit: what the stores check",
    description: "The Publishing page's list of what Google Play and the App Store check before they accept your app, and how to fix each item.",
    steps: false,
    body: `Before Google Play and the App Store accept an app, their reviewers check a few things. **Ready to submit?** on the **Publishing** page checks them for you, each with a link to where you fix it.

## Where to find it

It shows on the **Publishing** page once you've chosen who publishes your app: **I'll publish it myself** or **Publish it for me**. The **Your first app** guide on your **Overview** shows the same as **Ready for the stores**: how many things the stores check are missing, or that everything is in place. Before you choose, the guide asks you to choose who publishes the app.

## How to read it

At the top, it says "Nothing here stops the review." or how many things stop it. Each item has a mark:

- **Ready**: nothing to do.
- **Needed**: this stops the review. **Fix it** opens the page where you fix it.
- **To know**: it doesn't stop the review by itself, but there's something for you to do or know. **Open** shows where.

## Sign-in for the reviewers

Apple and Google turn down apps they can't sign in to, and their reviewers can't receive a code.

- **When Yallapp signs people in to your app**: set a **Review phone number** or a **Review email address** and a **Review code** on **App sign-in**. Until you do, this item is **Needed**. Then reviewers sign in with them and the fixed code, and no message is sent. See [App users and sign-in](/docs/app-users).
- **On WordPress**: turn on review access in the Yallapp plugin's settings on your website, with a test number or email and a fixed code, and write it in the notes for the reviewers.
- **On your own API**: give the reviewers an account they can sign in with, in the notes for the reviewers.

When we publish for you, write these notes in **For the store reviewers (optional)** in your store listing details on the Publishing page. Once they're written, the item is **Ready**.

## Privacy policy

Both stores ask for a privacy policy on a public web page. Add its address on the **Store listing** step of **App setup**. The address must start with https:// and the page must be public. Until then, this item is **Needed**.

## Account deletion

This item is always **Ready**. People delete their account in the app, under **Account › Settings › Delete account**. Google Play's Data safety form also asks for a web page where people can ask to delete their account without the app. Yallapp gives your app one: its address is under this item and ends in /delete-account. Copy it into the Data safety form.

## Buying on iPhone

This item shows when your plan includes the iPhone app, and it's always **Ready**: the iPhone app is made to follow Apple's rule for your kind of app. In an academy, the iPhone app sells paid courses only with [In-app purchases](/docs/in-app-purchases); without them it shows no buy buttons, and your Android app opens your checkout as usual. Free enrolment works on both phones. Shops, events and donations follow their own rule, which the item spells out. Keep prices and buy links out of your App Store description and screenshots too.

## Store listing

The stores need your app's name on the stores, a short description, a full description and a support email. You add them on the **Store listing** step of **App setup**. When we publish for you, they also need a Google Play category, an App Store category and content rating notes, in your store listing details on the Publishing page. Anything missing is listed under "Still missing", and the item is **Needed**.

## Screenshots

Google Play needs at least 2 phone screenshots. When your plan includes the iPhone app, the App Store needs at least 1 iPhone screenshot too. Add them on the **Store listing** step. When you publish yourself, too few screenshots is **Needed**. When we publish for you, it's **To know**: we take the rest from your app, and you can add your own if you prefer.

## When everything is ready

When you publish yourself, follow [Publish on Google Play](/docs/google-play) and [Publish on the App Store](/docs/app-store). When we publish for you, our team takes it from there. If a store turns your app down anyway, see [If the store rejects your app](/docs/store-rejections). If a build fails on the way, see [When a build or a connection fails](/docs/builds-and-connections).
`,
  }),
  // 93.2
  doc({
    slug: "app-links",
    section: "Publishing",
    title: "Links that open your app",
    description: "Links shared from your app open the right screen in the app when it's installed: the Google Play fingerprint and Apple Team ID the link files need, and Check links.",
    steps: false,
    body: `Links people share from your app open in the app when it's installed, and on the web when it isn't. Open **Publishing** and select **Links to your app** to see what your app's links look like, add what the link files need, and check that everything is in place.

## How links work

The Share buttons in your app share links to a course, product, service, listing, article, event, campaign or page. On a phone with your app, a link opens the right screen in the app. Notification links work the same way. **How links work** shows example links of your app:

- Every app has links on Yallapp's address: yallapp.com.tr/a/ followed by your app's ID. Without the app, they open a page with your app's name, picture and store links.
- WordPress apps also have links on your website, like yoursite.com/a/…. Without the app, they open the same page on your website.

The next build of your app knows these addresses ([Builds and downloads](/docs/builds)).

## What the files need

Phones open a link in your app only when the address says it trusts your app, with two small files the address serves: one for Android and one for iPhone. Yallapp's are always ready, made from what your dashboard knows about your app. Under **What the files need** you add the two things only you can give:

- **App signing key certificate: SHA-256 fingerprint** (Google Play). In Play Console, open your app, then **Test and release › App integrity › App signing**, and copy the **SHA-256 certificate fingerprint** under **App signing key certificate**. Google signs the app people download with that key, so without it the app from Google Play opens links in the browser. Paste it as Play Console shows it (pairs with colons); the SHA-1 fingerprint just above it isn't the one. Your upload key's fingerprint is added by our builds. See [Publish on Google Play](/docs/google-play).
- **Apple Team ID**, when your plan includes the iPhone app. In your Apple Developer account, it's under **Membership details › Team ID**: 10 letters and digits. Your iOS builds fill it in, so it's usually there already; change it only if your app moved to another Apple developer account. See [Publish on the App Store](/docs/app-store).

Select **Save**. Emptying a field removes what was saved. Phones read the change within a day.

## Links on your website

On a WordPress app, your website serves its own two files through the Yallapp plugin ([Install the WordPress plugin](/docs/wordpress-plugin)); keep the plugin up to date. For links on your website to open the app:

- your website's address starts with https;
- WordPress is at the root of its domain, not in a folder (yoursite.com, not yoursite.com/shop). Otherwise, links on Yallapp's address still work;
- your server passes the /.well-known folder to WordPress, without redirecting it.

After you save, we ask your website to pick up the change. If **Check links** says a fingerprint is missing, use **Check now** in the plugin's settings.

## Check links

Under **Link status**, select **Check links**. It checks, line by line:

- **Google Play's signing key fingerprint**: the one you save above.
- **Your upload key's fingerprint**: added with your next build.
- **Apple Team ID**, when your plan includes the iPhone app. It also needs your iOS bundle ID in **App setup › Store listing**.
- On a WordPress app, **Your website's address** and whether **Your website is at the root of its domain**, then your website's two files, fetched the way phones fetch them: over https, with no redirect, served as JSON, answering within 8 seconds, under 256 kB, and naming your app and its fingerprints.

Each line passes or fails, and says what to do when it fails. At the top you see **Links open your app.** or **Some links don't open your app yet.**, with when it was checked (in UTC). **App setup** shows the last result too, with its own **Check links**. If you check many times in a row, wait a few minutes before trying again.
`,
  }),

  // -------------------------------------------------------------------------
  doc({
    slug: "store-orders",
    section: "Selling and bookings",
    title: "Products, orders and shipping",
    description: "Sell without a website: add products and categories, set shipping, and handle orders in the dashboard.",
    steps: false,
    body: `Store apps without a website sell the products you add on the dashboard's **Products** page. Changes show in the app right away.

## Products

Select **New product** and fill in:

- Name, description and photos
- **Price** and an optional **Sale price**, shown with the regular price crossed out
- **Stock**: leave it empty if you don't count stock; at 0 the product shows as out of stock
- **Categories**, and an optional product code
- **Digital product**: nothing to ship, like a gift card. No shipping is charged, and the iPhone app doesn't sell it (Apple's rules)
- **Featured**: shown first on the app's home screen
- **Show in the app**: turn it off to hide a product without deleting it
- **Weight (kg)**: for shipping priced by weight. Each option can add its own weight
- **Sell only as an add-on (gift extra)**: a gift extra like chocolates, a card or a vase, never listed or bought on its own; choose what it's offered with under **Offer with**

Every product also has its own web page to share.

## Variations

For a product in sizes, colours and the like, add up to three **Variations** under the product, like *Size* with S, M, L and *Colour* with Red, Blue, then **Add the missing combinations**. Each combination can have its own **Price** and **Sale price** (leave them empty for the product's), stock and product code; untick **On sale** to stop selling one. In the app the customer chooses a value of each, and the price, stock and photo follow; the product's list price shows the range. Each order line names the combination, and paying for it takes down its own stock. Restaurants use **Options** instead (see [Restaurants and cafés](/docs/restaurants)).

## Categories

Group your products, like "Bouquets" or "Gifts". Customers browse them in the app.

## Shipping

Set a **Shipping fee** for orders with physical products (leave it empty for free shipping) and, optionally, **Free shipping from** an order amount.

Delivery days and times, where you deliver, prices by city, distance or weight, and a minimum fee are on **Delivery & offers**: see [Delivery days, gifts and flash sales](/docs/delivery-and-offers).

## Tax

If you charge VAT, KDV or a similar tax, set its **Tax rate (%)** and **Tax name** under **Shop settings** on the **Products** page. With **My prices include the tax** ticked (the usual way in Türkiye), the totals stay as they are and the cart, the receipt and your order email show how much of the total is tax. Untick it to add the tax on top, to the products after a coupon or points and to the shipping: the cart shows the tax as its own line and the payment charges the total with it. Leave the rate empty for no tax.

## Coupons

Under **Coupons** on the **Products** page, add codes your customers type in the app's cart, like SPRING10: a **Percentage off** or an **Amount off** the products (shipping stays as it is), with an optional **Minimum order**, **Last day** and number of **Uses**. The cart shows what the coupon takes off and the total, or why it doesn't apply, and the payment page charges the total less the discount. Each paid order counts one use. **Turn off** stops a coupon for now; orders show the coupon they used.

A coupon can also have a day it **Starts on** (empty: from today), and **Show in the app** shows it on the coupon element of your pages while it's valid. **Edit** changes a coupon you made.

Apps on WooCommerce work the same way with your WooCommerce coupons: the cart checks the code, and your checkout applies it (Yallapp plugin 0.4.15 or later). Apps on Shopify send the code with the order to your shop's checkout; on other connected platforms the cart reminds customers to enter it at checkout.

## Payments

Customers pay by card on a secure page of your provider (iyzico, Kashier, Fawaterk, Stripe or PayPal). Add your own keys: see [Card payments](/docs/card-payments).

## Orders

Paid orders appear on the **Orders** page, and you get an email for each one. Mark an order **completed** when it's delivered, or **cancelled** when needed, and refund it, in full or in part, with **Refund** under it (see [Card payments](/docs/card-payments)). Customers see their orders, their status and what was refunded in the app. They get a notification when you mark an order completed or cancelled (you can turn these off under **App notifications › Automatic notifications**, "Order updates") and when you add its tracking; they can turn order updates off in the app's settings.

## Returns

To take returns in the app, set **Returns in the app (days)** under **Shop settings** on the **Products** page: the number of days after you mark an order completed that customers may ask to return it. Leave it empty for no returns in the app. Customers choose a reason and can add a note; orders with only downloads can't be returned. You get a notification in Yallapp Business, and the request shows under the order on the **Orders** page, where you **Approve return** or **Decline** it with an optional reply. The customer is told in the app, even with order updates off. Refund the order with **Refund** when you get it back.

## Loyalty points

On every plan but Starter, give your customers points: under **Loyalty points** on the **Products** page, turn on **Give loyalty points** and set the **Spend for one point** (10 means an order of 450 earns 45 points), what **One point is worth** (0.10 means 100 points take 10 off) and the **Fewest points used at once**.

- Customers earn points on what they paid for the products (after a coupon, without shipping) when you mark the order **completed**.
- In the app's cart, signed-in customers turn on **Use points**, and the total goes down by what they're worth. The points are spent when the order is paid.
- A paid order you cancel, or refund in full, gives back the points it used. A full refund, or a return you approve, takes back the points it earned.
- Customers see their balance and history under **Account › My points**, and each order shows the points it used and earned, here and in the app.

Turning points off hides them in the app; customers keep their points for when you turn them on again.
`,
  }),
  // 131.54 Delivery & offers for every store app (Phase 131): delivery days and times, where the shop delivers and what it costs, gifts and card messages, gift add-ons, flash sales and the codes shown in the app.
  doc({
    slug: "delivery-and-offers",
    section: "Selling and bookings",
    title: "Delivery days, gifts and flash sales",
    description: "Set delivery days and times, where you deliver and what it costs, the gift checkout, card messages by occasion, gift add-ons, flash sales and the discount codes shown in the app, for every store app, and what each way of connecting your shop supports.",
    steps: false,
    figures: ["leqaa-product", "leqaa-checkout"],
    body: `Every store app has a **Delivery & offers** page in the dashboard's menu, beside **Products** and **Orders** when your products are in Yallapp; a Yallapp Studio project has it in its menu too, with **Card messages**. It's made for flower and gift shops, and works for any shop: when and where you deliver and what it costs, gifts and their card, gift add-ons, flash sales and the discount codes shown in the app.

Each part of the page shows only where it works with your shop's source, and says how. A restaurant's or café's orders keep their kitchen's times: delivery days and the gift checkout aren't for them (see [Restaurants and cafés](/docs/restaurants)).

## What works with your shop's source

- **Products in Yallapp** (no website): everything on this page. Yallapp's checkout charges the delivery time's extra fee, the delivery price and the flash sale's price.
- **WordPress with WooCommerce**: the delivery days and times, the gift checkout, gifts and the flash sale are in the Yallapp plugin's settings in WordPress (plugin 0.4.44, see On WordPress below). WooCommerce's own shipping zones price shipping. The card messages and the titles in the app come from this page, and gift add-ons are set on WooCommerce's products.
- **Shopify, Wix, ikas, Ticimax, IdeaSoft, Salla and Zid**: the app asks for the delivery day and time, the gift details and where it goes, and its checkout opens on your platform, which charges its own prices, shipping and fees. Shopify keeps the day, the time, the people and the card on its order (the cart's attributes and note), and Wix in the buyer's note to the shop. The other platforms' orders can't take them: you see them on this page, under **Deliveries from the app**.
- **Your own API**: your API serves all of this, each part optional, as the API reference describes it, the card messages too (\`GET /store/gift-messages\`), and your app reads them from there: what you set on this page and in **Card messages** doesn't reach your app. See [the Store endpoints](/developers#store) and [Connect your own API](/docs/my-own-api).

## The checkout

Under **Checkout**, choose how the app's checkout asks for the order:

- **Standard checkout**: the cart, the delivery day if you turn it on, and the payment.
- **Gift checkout**: for gifts and flowers. The customer gives their own name, phone and email, the recipient's name, phone and address, the delivery day and time (both required) and the card.

In a Yallapp Studio project, a look with the gift checkout (like Leqaa's) turns it on too, and the page says so. Its look is on [Premium elements in Studio](/docs/studio-premium-elements).

## Delivery days and times

Under **Delivery days and times**, turn on **Customers choose the delivery day**, and choose whether **A day (and a time) must be chosen**. Then set:

- **Same-day delivery**, with **Orders for today until** a time like 14:00. Empty: all day.
- **Next-day delivery**. With same-day delivery off, tomorrow is the first day; with both off, the day after.
- **Days ahead**: the last day customers can choose, counted from today, up to 60.
- **Days you don't deliver**, like Fridays. At least one day stays open.
- **Time zone**: the cut-off and the days are counted in it.
- **Delivery times**: up to 8, each **From** and **To**, with how many **Orders** it takes and an **Extra fee**, both optional.

Select **Save delivery times**. The app shows only what can still be chosen: today until the cut-off, a time of today until it starts, and a full time as full. Yallapp checks the day and the time again when the order is placed, whatever the app sends. The gift checkout always asks for the day and the time.

With a connected platform, a time's orders are counted from the checkouts started in the app, and its extra fee isn't charged: the platform's checkout charges its own fees.

## Where you deliver and what it costs

Under **Where you deliver and what it costs**, choose up to four countries, then all their cities or some, one city a line. The page suggests the largest cities of Turkey, Egypt, Saudi Arabia, the United Arab Emirates, Kuwait, Qatar, Bahrain and Oman, and you can write any city's name. Then choose the **Shipping price**:

- **One price everywhere**: your **Shipping fee** in **Shop settings** on the **Products** page, free over the amount set there.
- **A price per city**: each city's price, and one for your **Other cities**. Leave that one empty to deliver only to the cities with a price.
- **By distance**: a **Base fee** and a price **Per km** from your shop's latitude and longitude to where the order goes, in a straight line, **Up to (km)** a distance you choose.

In any of them:

- **Cities with their own price**: one city a line, with its price after a colon. A city's own price replaces the whole computed fee.
- **Add a price per kg**: the weight of the products and their options, over the **First kg included**. Set each product's **Weight (kg)** on its page in **Products**, and each option's weight with the options; the page says how many products have none.
- **Minimum fee**: the least a computed fee comes to.
- Free delivery over the amount set in **Shop settings**, as before.

Select **Save where you deliver**. The cart shows the delivery fee line by line: the base, the distance, the weight, the delivery time's extra fee, or free over your amount.

In the app, both checkouts ask where the order goes when you deliver to some places only or price by city or distance: the standard checkout in its **Where it goes** part, the gift checkout with the recipient and their address. The customer chooses the country (when you deliver to more than one) and the city, from your list when you chose cities, else typed. Priced by distance, they also pin the place on a map: **Pin the delivery place on the map** opens a full-screen map with a pin that stays in the middle while the map moves under it, a search by address where the map offers it, and **My location** as one choice; **Use this place** keeps it. Yallapp measures the distance from your shop to the pin. Where no map is available, the app takes the phone's position instead. A shop without delivery areas or prices by place keeps its checkout as it was.

With a connected platform, its checkout charges its own shipping: here you choose where the app takes addresses. On WordPress, WooCommerce's shipping zones price shipping.

## Gifts

Under **Gifts**, choose what customers can say about a gift at checkout, all of it optional for them:

- **A card message**, up to the **Longest message (characters)** you set, from 20 to 500.
- **Beginnings to tap**: up to 6, one a line, like "Happy birthday!". Your app's other languages each have their own field ("Beginnings in AR", "Beginnings in TR"): customers using the app in that language see those, and the ones above when it's left empty.
- **The recipient's name and phone**: in the standard checkout, the customer turns on **Send it to someone else**.
- **“Send anonymously”**: the card doesn't show the sender's name.

The gift checkout always offers the card, the recipient and "Send anonymously".

## Card messages by occasion

**Manage card messages** opens **Card messages**: ready messages by occasion, in each of your app's languages. The first time you open it, it fills with Yallapp's starting set in English, Arabic and Turkish: two or three messages for each of 11 occasions (love, birthday, anniversary, congratulations, new baby, get well, thank you, sorry, sympathy, Eid and Ramadan, and Mother's Day). They're yours from then on: **Edit**, **Move up**, **Move down**, **Hide** or **Delete** each occasion and each message, **Add an occasion** of your own, and **Add a message** to any of them. You can have up to 30 occasions, each with up to 12 messages of up to 500 characters; a language left empty shows the app's main one.

In the checkout, customers pick an occasion, tap a message to fill the card and change it as they like, or write their own. Card messages work with products in Yallapp, WordPress (with the site's next license check) and the connected platforms; an app on its own API reads them from its own API instead, and the page says so.

## Gift add-ons

Chocolates, a card, a vase: a gift add-on is sold only with another product. It's never in the app's lists, search, home sections, related products or a flash sale, and never bought alone. The app offers it as **Add a little more** on a product's page and in the cart, up to 12 at a time, and the cart shows it under the item it goes with ("With …"); removing the item removes its add-ons.

- **Products in Yallapp**: on a product's page in **Products**, turn on **Sell only as an add-on (gift extra)**, then choose **Offer with**: **Every product**, **The products of some categories** or **Some products**. Products and the order's lines mark it **Add-on**.
- **WooCommerce**: on the WooCommerce product's page, in the Yallapp box, tick **Sell only as an add-on in the app** and choose **Offer it with**. Your website's own shop keeps showing it unless you hide it there (Catalog visibility).
- **Shopify**: under **Gift add-ons** on this page, give your add-ons' Shopify product numbers, all the products of a Shopify category (that category is hidden from the app), or the products with a Shopify tag, like yallapp-addon (up to 50 products); then choose what they're offered with.
- **Wix, ikas, Ticimax, IdeaSoft, Salla and Zid**: the same, by product numbers or a category, without tags.

On a connected platform, the add-ons stay ordinary products there, and the platform's own checkout sells the cart as it is.

## Titles in the app

Under **Titles in the app**, word three titles your own way, in each of the app's languages, up to 40 characters each: **The add-ons (“Add a little more”)**, **The card message** and **The delivery day and time**. Left empty, the app uses its own words. In a Studio project, the checkout's look can have its own titles, which come first.

## Flash sales

Under **Flash sales**, select **Add a flash sale**: this price instead of that one, between two times, with a countdown in the app.

- **Name**, shown in the app, like "Mother's Day roses", and its name in each of the app's other languages.
- **Products**, or **Or a whole category**. With a connected platform, write its **Product numbers**.
- **Discount**: **A share off (%)**, from 1 to 90, or **A sale price**.
- **Starts** and **Ends**, in your time zone.
- **Units on sale**: a number for "only 12 left", or empty for as many as sell.

Each sale shows as **On now**, **Starts** with its date, **Ended** or **Sold out**, with how many have sold. **Edit** changes it; **Turn off**, **Turn on** and **Delete** do as they say.

In the app, a product on sale shows the sale price with the price before it struck through, and the cards show the sale's countdown. A product's page has the flash sale's own box: the share off, the price, the countdown in hours, minutes and seconds, and the units left with a stock bar, gone once the sale ends. In Studio, the **Flash sale** element and the cards' sale badges show your sales on any page (see [Premium elements in Studio](/docs/studio-premium-elements)).

- **Products in Yallapp**: the checkout charges the flash price while units are left, and an order counts its units once it's paid.
- **A connected platform**: the app shows the sale, but the platform's checkout charges its own price. Make the same discount on your platform as a code and write it in the sale's discount code field, so customers pay the sale price: a Shopify shop's checkout opens with the code already on it, and on the other platforms the cart asks customers to enter it at checkout. Without a code, customers see the sale in the app but pay the platform's price, and the dashboard says so. The units left aren't counted from the platform's orders. A product's own compare-at price on the platform shows as its sale too.
- **WordPress**: the flash sale uses WooCommerce's own sale price and schedule, in the plugin's settings, one at a time: changing it for the next starts its units sold again from zero.

## Discount codes in the app

A discount code can show in the app on Studio's coupon element, with a button to copy it:

- **Products in Yallapp**: your codes are under **Coupons** on the **Products** page (see [Products, orders and shipping](/docs/store-orders)). Turn on **Show in the app** to show one.
- **A connected platform**: your platform's checkout applies its own codes. The app sends the code the customer types to a Shopify shop's checkout; on the other platforms the cart asks the customer to enter it there. Under **Discount codes**, add the codes to show in the app, with the same terms as on your platform.
- **WooCommerce**: tick **Show in the app** on a coupon in WooCommerce.

A code shows while it's on, has started, hasn't ended and isn't used up.

## Deliveries from the app

With a connected platform, **Deliveries from the app** lists each checkout started in the app with a delivery day or gift details, kept 60 days: the recipient, the day and time, the sender, the address, the card, whether it's sent anonymously, and the items. Each one shows whether it's on the platform's order or **Only here**. Match them to your platform's orders.

## Orders

With products in Yallapp, an order's delivery shows on **Orders**: the day and time, the zone and the fee, the sender with their phone and email, the recipient with their phone and address, and the card, with "Sent anonymously" when asked. A gift add-on shows under the item it went with. The payment page is filled from the sender, with the recipient's address.

## On WordPress

Plugin 0.4.44 adds these to the plugin's **Store app** settings in WordPress, beside **Ask for a delivery date in the cart** and the earliest and latest days:

- **Same-day orders until**, with the earliest delivery at 0 days.
- **Delivery times, one a line**, like "10:00-13:00 | 20": the time, then how many orders it takes and its extra fee, both optional. Full times show as full in the app, counted from the site's orders, and the fee is added on the checkout.
- **Checkout in the app**: **Standard**, or the gift checkout. The sender's details are the WooCommerce order's billing details and the recipient's its shipping details, both kept on the order too.
- **Gift message beginnings, one a line (up to 6)**, **Ask for the recipient's name and phone** and **Let customers send it anonymously**.

And a **Flash sale** card, for one flash sale at a time (plugin 0.4.45's settings say so; changing it for the next starts its units sold again from zero): **Run a flash sale**, its name in the app and in the app's other languages, its **Products** or **Or a whole category**, **A share off (%)** or **One sale price**, when it **Starts** (the site's time zone) and **Ends**, and the **Units on sale**. While it's on, its products cost the sale price everywhere, in the shop, the cart and the checkout, as WooCommerce's own sale price. WooCommerce's scheduled sale prices show their end in the app too.

See [Install the WordPress plugin](/docs/wordpress-plugin).

## In the app

- **Where it goes**: the country, the city and, priced by distance, the place pinned on the map.
- **When should it arrive?**: **Today**, **Tomorrow** or **Pick a date**, with the cut-off ("Order by 14:00 for delivery today", or "Orders for today have closed.") and the day's times as chips with their extra fee, the full ones greyed out.
- The gift checkout: who it's from, who it's for, when, the card, then the payment, with the delivery fee line by line. With Studio's gift checkout look, in five steps on one screen (**From**, **For**, **When**, **Message** and **Pay**), with the card's live preview.
- The card: the occasions, their ready messages, and **Send anonymously**.
- **Add a little more** on a product's page and in the cart.
- Flash sales with their countdown, and the codes you show.

In English, Arabic and Turkish, light and dark, right to left in Arabic. An app built before these features keeps its delivery date and card message as they were until its next build.
`,
  }),
  doc({
    slug: "restaurants",
    section: "Selling and bookings",
    title: "Restaurants and cafés: menu, delivery, kitchen",
    description: "Run a Restaurant & café app without a website: dishes with options, opening hours, pickup and delivery, and the Kitchen page.",
    steps: false,
    body: `A Restaurant & café app is a store for food, in the words your customers expect: your dashboard shows **Menu** and **Kitchen**, and the app shows your **Menu**. Choose **Restaurant & café** on the first page of **App setup**, then **I don't have a website** on the Website step.

## Dishes and categories

On the **Menu** page, select **Add dish** and fill in its name, description, price and photos, as for any product (see [Products, orders and shipping](/docs/store-orders)). Categories, like *Breakfast*, *Mains* and *Drinks*, become the tabs at the top of your menu in the app.

## Options

Under **Options**, select **Add an option group** for each choice a customer makes, for example:

- **Size**: Small, or Large for 20 more. Customers choose **at least 1** and **at most 1**.
- **Extras**: Cheese for 15 more, Bacon for 25 more. Customers choose **at least 0** (optional) and **at most 3**.

Each option can cost more than the dish, or nothing extra. The app asks for the groups that must be chosen and shows the price as it changes. Prices are always worked out by our server, never by the phone, so the price you set is the price paid.

## Pickup and delivery

Under **Pickup and delivery**:

- **Pickup**, with the address where customers collect their order, and **Delivery**, with a **delivery fee**, a **minimum order** for delivery and the **districts or postcodes** you deliver to (one per line; customers pick one). A short note like *Within 3 km of Moda* tells customers where you deliver.
- **Opening hours** for each weekday and your **time zone**. Closed days are left unticked.
- **Preparation time**: how long an order takes. Customers can't choose a time sooner than this.
- **As soon as possible** orders while you're open, and **orders for later**, every 15 minutes for example, up to a few days ahead.

When you're closed, the app says **Closed now** and when you open. Orders as soon as possible wait until you open; orders for later still work when you allow them.

## The Kitchen page

Paid orders appear on **Kitchen** with what was chosen, pickup or delivery, the time and the address. You also get an email for each one. Move each order on with one button: **Preparing**, **Ready**, **Out for delivery** (deliveries only) and **Completed**, or **Cancel order**. An order only moves forward. Each step reaches the customer as a notification, and their order in the app shows where it is. The page refreshes by itself every 30 seconds.

> Cancelled orders aren't refunded automatically: refund them with **Refund** under the order in **Finished orders**.

## Payments

Customers sign in, then pay by card on a secure page of your provider (iyzico, Kashier, Fawaterk, Stripe or PayPal), on Android and iPhone: food is a physical product, so Apple's rules allow it. Add your own keys: see [Card payments](/docs/card-payments).

## With WooCommerce

Restaurants that sell with WooCommerce get the menu wording, and their product variations work as options. In the app, an order's step follows its WooCommerce status: processing is **Preparing**, completed and cancelled are themselves. Option groups with extra prices, opening hours, pickup and delivery are in the Yallapp dashboard only for now.
`,
  }),
  doc({
    slug: "card-payments",
    section: "Selling and bookings",
    title: "Card payments with iyzico, Kashier, Fawaterk, Stripe or PayPal",
    description: "Take card payments in apps without a website, into your own iyzico, Kashier, Fawaterk, Stripe or PayPal account.",
    steps: false,
    body: `Apps without a website take card payments through **iyzico** (Türkiye), **Kashier** or **Fawaterk** (Egypt), **Stripe** or **PayPal**: shops for their orders, restaurants and cafés, event organisers for tickets, gyms for memberships, academies for paid courses, and charities for donations. Card payments come with every plan but Starter. Customers enter their card on the provider's secure page; Yallapp never sees it. An order is marked paid only after the provider confirms the payment for that exact amount and currency: we ask the provider ourselves, so a payment can't be faked by opening a link.

## Use your own payment account

On the **Products** page (or the page where you set your prices: **Courses**, **Menu**, **Events**, **Membership plans**, **Campaigns**), under **Card payments**, open **Use your own payment account**, choose your provider and paste your keys. Payments go straight into your account.

- **iyzico**: your **API key** and **Secret key**, from the iyzico merchant panel under Settings. Prices in TRY, USD or EUR.
- **Kashier**: your **Merchant ID** (MID-…), **Payment API key** and **Secret key**, from the Kashier dashboard under Integrate now. Prices in EGP, USD or EUR.
- **Fawaterk**: your **API key**, from the Fawaterk dashboard under Integrations. Prices in EGP, USD, SAR, AED or EUR.
- **Stripe**: your **Publishable key** and **Secret key** (or a restricted key, rk_…), from the Stripe Dashboard under Developers › API keys: both test keys (pk_test_…, sk_test_…) for test payments, or both live keys (pk_live_…, sk_live_…) for real ones. Then, under Developers › Webhooks, add an endpoint with the address the page shows and the events it lists (if Stripe asks for a payload style, choose **Snapshot**, not Thin), and paste its **Webhook signing secret** (whsec_…): Stripe tells Yallapp the moment a payment goes through. Prices in TRY, USD, EUR, EGP, SAR or AED.
- **PayPal**: the **Client ID** and **Secret** of a REST app you create in the PayPal Developer Dashboard under Apps & Credentials. Prices in USD or EUR. Customers pay with their PayPal account or a card on PayPal's page.

Set your prices in a currency your provider takes: the **Card payments** box warns you when they don't match.

> To try it first, turn on the test switch (**Sandbox keys**, **Test mode keys**, **Staging key** or **Sandbox credentials**; Stripe's test keys say so themselves) and paste the provider's test keys, then pay with its test cards. Turn it off when you paste your live keys: test and live keys are different. **Test connection** checks the keys with your provider, line by line (the keys, the mode, the currency, the webhook), without saving or charging anything.

## Yallapp never takes your customers' payments

Every business takes its customers' payments in its own payment provider account: Yallapp never collects money for your sales and isn't a party to them, and there's no commission. Until your keys are saved (or a bank transfer or your own method is on, below), customers see your products, courses or tickets in the app but can't pay. Selling through Yallapp's account, offered before, has ended: if you used it, add your own account above; orders paid before are settled as before.

## Bank transfer and your own method

Customers can also pay you directly, outside the app: by **bank transfer**, or your own way, like cash on delivery or a mobile wallet. On the same page, under **Bank transfer and your own method**, write your **Bank details** (the bank, the account holder and the IBAN, as customers should see them), and if you like **Your own method's name** with **What the customer does**, and the **Days to pay** (3 by default). Leave a box empty to turn its method off. A business can offer these with card payments or instead of them, on the same plans.

- On the payment page, the customer chooses how to pay. With a bank transfer or your own method, they see your details, place the order and get them by email too, with the total and the day to pay by. They give the order number with their payment.
- The order waits under **Waiting for payment** on the **Orders** page (you get an email). When the money arrives, select **Mark as paid**: the order then goes ahead like a card payment (a course opens, tickets are issued, a membership starts, a restaurant's order reaches the kitchen) and the customer gets their receipt. If they don't pay, select **Cancel order**: a ticket order's places go back on sale. Ticket places are held for the days to pay.
- Yallapp never sees or checks this money: only you know when it arrived. To refund an order paid this way, pay the customer back yourself, then record it with **Refund**.
- Donations are paid by card only.

## Refunds

Refund a paid order, ticket, course or donation with **Refund** under it on the **Orders** or **Donations** page: all of it or part of it, with a reason.

- **iyzico**, **Kashier**, **Stripe** and **PayPal**: Yallapp makes the refund through your provider with your keys. iyzico cancels a payment made the same day (nothing shows on the customer's statement) and refunds it otherwise, item by item. Your Kashier secret key needs the refund permission.
- **Fawaterk**: make the refund in Fawaterk's panel, then record it with **Refund** (and Fawaterk's reference, if you like).
- What follows: the order or donation says **Refunded** (or how much was refunded), the customer gets an email and sees it in the app. Refunding all of an order takes back what it paid for: tickets are cancelled and their places go back on sale, a course is no longer open to the student, a membership ends; with a refund in part you tick what to take back. A refunded donation no longer counts in the campaign's total.
- An order sold through Yallapp's account before that ended: the refund comes out of Yallapp's account and Yallapp gives its commission back in proportion. If your share was already transferred (Kashier or Fawaterk), Yallapp takes your share of the refund from your next transfer. A Fawaterk payment in Yallapp's account is refunded by our team: message us on WhatsApp.

## Receipts

When an order is paid (by card, or marked paid after a bank transfer or your own method), the customer gets a receipt by email with its PDF. They also find it in the app under **My orders**: products and a restaurant's orders, tickets, a gym's memberships and, on Android, paid courses. The receipt is in the language they use the app in, when your app has it. Donors find theirs under **My donations**.

## Paid courses

Academy apps without a website sell paid courses the same way, on Android only: the student pays on the payment page and is enrolled when the payment is confirmed. The iPhone app shows no purchase buttons for paid courses, as Apple's rules require, unless you turn on [In-app purchases](/docs/in-app-purchases): courses are then bought through Google Play and the App Store on both phones.

## Donations

Charity & donations apps take donations with their own iyzico, Kashier, Fawaterk, Stripe or PayPal account, like every app. Add your keys on the **Campaigns** page. See [Charity and donation apps](/docs/donations).
`,
  }),
  doc({
    slug: "bookings",
    section: "Selling and bookings",
    title: "Services, team and appointments",
    description: "Run a Bookings app without a website: services, your team's hours, booking rules and appointments.",
    steps: false,
    body: `Bookings apps without a website get their services, team and rules from the dashboard's **Services & team** page. Customers book in the app, and you see their appointments on the **Appointments** page.

## Services and categories

Select **Add a service** and give it a name, a duration in minutes, a price and a colour, and put it in a category. The price is paid at the appointment; leave it empty for a free service. Turn off **Customers can book it** to hide a service without deleting it.

## Your team

Select **Add a team member** for each person who takes appointments, with their role, the **services they provide**, their **working hours** for each weekday and their days off (one date per line, like 2026-12-31). Free times are each person's hours minus their appointments, so two bookings never overlap.

## Booking rules

- Your **time zone** and **currency**
- **Times start every**: how often a free time starts, for example every 30 minutes
- **Book at least** so many hours ahead, and **book up to** so many days ahead
- **Cancel up to** so many hours before; leave it empty if customers can't cancel in the app
- **Customers can leave a note**
- **Approve new appointments at once**, or approve each one yourself

## Appointments

Each new booking appears on **Appointments** and you get an email. **Approve** or **reject** bookings that need approval, **cancel** one, and mark it **done** or **no-show** afterwards. Customers see the status in the app.

> Payment happens at your business. The app never takes payment for an appointment.
`,
  }),
  doc({
    slug: "clinics",
    section: "Selling and bookings",
    title: "Clinics: doctors, visits and the intake form",
    description: "Run a Clinic app without a website: your doctors' profiles, the intake form patients fill in when they book, and their visits.",
    steps: false,
    body: `A Clinic app works like a Bookings app, in the words your patients expect: your dashboard shows **Doctors & services** and **Visits**, and the app talks about doctors and visits. Choose **Clinic** on the first page of **App setup**, then **I don't have a website** on the Website step.

Services, working hours, days off and booking rules work as described in [Services, team and appointments](/docs/bookings).

## Your doctors

Select **Add a doctor** for each doctor or therapist who sees patients. Besides their role, services and working hours, you can add:

- **Specialties**, separated by commas, for example *Orthodontics, Children's dentistry*
- **Languages** they speak with patients
- **About them**: a few lines shown on their profile in the app

## The intake form

Under **Intake form**, select **Add a question** for each thing you'd like to know before a visit. A question's answer can be:

- **Short answer**: up to 200 characters
- **Long answer**: up to 2,000 characters
- **Date**, for example a date of birth
- **One of a list**: write the options one per line

Turn on **Must be answered** for questions patients can't skip. Use **Move up** to change the order, and **Delete question** to remove one; answers already given keep the question as it was asked. Patients answer in the app when they book a visit, and see their answers with the visit.

## Visits

Each new visit appears on **Visits** with the patient's name and how to reach them. Open **Intake answers** to read their answers. You get an email for each new visit; it says the answers are on your dashboard, but never includes them.

## Privacy

Intake answers are visible only to the patient, in their visits in the app, and to your clinic, on your dashboard. They're never put in emails, push notifications or text messages. They're kept with the visit by Yallapp, on servers hosted by webek.org. Ask only what you need before a visit.

## With a WordPress booking plugin

Clinics that book through Amelia, BookingPress or LatePoint get the doctor, patient and visit wording, but no intake form in the app for now: patients book the way they do in a Bookings app.

> Payment happens at your clinic. The app never takes payment for a visit.
`,
  }),
  doc({
    slug: "fitness",
    section: "Selling and bookings",
    title: "Gyms and studios: timetable, classes and memberships",
    description: "Run a Gym & fitness app without a website: your weekly classes, spots in each class, membership plans and your members.",
    steps: false,
    body: `A Gym & fitness app is a Bookings app with group classes and memberships. Choose **Gym & fitness** on the first page of **App setup**, then **I don't have a website** on the Website step. Your dashboard's menu then shows **Classes & coaches**, **Timetable**, **Membership plans**, **Members**, **Personal sessions** and **Orders**.

## Classes and coaches

On **Classes & coaches**, add each class you run (for example *Yoga flow*, 60 minutes) and each coach. A class that is only on the timetable, and never booked one to one, has **Customers can book it** turned off. Services that customers do book one to one, like personal training, work as described in [Services, team and appointments](/docs/bookings): each coach's working hours decide the free times, and a coach is never free for a personal session while teaching a class.

## The timetable

On **Timetable**, select **Add a class to the timetable** for each weekly class: the class, the coach, the day, when it starts, how long it is and how many **Spots** it has. The app shows the classes of the next 8 weeks, and new weeks are added every day.

Changing an entry changes its coming classes; a class someone has already booked keeps its time. Taking an entry off the timetable removes its coming classes nobody has booked.

Under **Coming 7 days**, open **Who's coming** to see who booked each class. **Cancel class** calls one off: everyone who booked it gets a notification in the app, and their spot and any class credit it used come back.

## Booking a spot

Members pick a day, see each class with its coach and the spots left, and book a spot in a tap. A spot is booked only while one is left, even when many members book at the same moment. Members can give their spot back up to the time set under **Cancel up to (hours before)** in your booking rules on **Classes & coaches**.

## Membership plans

On **Membership plans**, add each plan with its price and how long it lasts: **Monthly**, **Every 3 months**, **Yearly**, or a **Class pack** with no end date. Fill in **Classes included** for a plan with a number of classes, or leave it empty for unlimited classes (a class pack always has a number). Turn off **On sale in the app** to stop selling a plan; memberships already bought keep running.

Turn on **Classes need a membership** so that only members can book a class. Each booking then uses one class of a plan with classes, and cancelling in time gives it back. Off, anyone signed in can book a class and pays at your place.

Members buy a plan in the app and pay by card on your payment page; the membership starts at once. Set up card payments at the bottom of **Membership plans**: see [Card payments](/docs/card-payments). Paid memberships also show on **Orders**.

## Members

**Members** lists who has which membership, when it ends and how many classes are left. Use **Add classes** to add classes to a membership (or a negative number to take some away), **End membership** to stop one, and **Add a membership** for someone who paid at your desk, by the mobile number or email address they sign in with.

## iPhone and the App Store

A membership is for classes at your place, used in person, so Apple allows paying for it outside the app (App Store Review Guideline 3.1.3(e)). The iPhone app opens the same payment page as Android. When you publish, add this to **For the store reviewers** on **Publishing**: the page suggests the words.
`,
  }),
  // 129.30 Travel (Phase 126): hotels and flights in Yallapp Studio.
  doc({
    slug: "travel",
    section: "Selling and bookings",
    title: "Travel: hotels and flights",
    description: "Run a travel company's app made in Yallapp Studio: your hotels, rooms and rates, your flights, fares and seat maps, a stay and a flight as one trip, bookings, payments, changes, cancellations and refunds.",
    steps: false,
    body: `A travel project is a [Yallapp Studio](/docs/yallapp-studio) app for a travel company: your hotels, your flights with fixed seats (charters, Umrah, packages), or both, booked as one trip and followed in the app. You add everything in the project's dashboard, under **Hotels**, **Flights**, **Bookings** and **Travel settings**. Travel is chosen plan by plan on Studio's plans; you can set everything up before, and the app takes bookings once it is on your plan.

## What your app does

Your app sells hotels, flights or both. Yallapp sets this for your project, and **Travel settings** shows it with the app's tabs:

- **Hotels and flights**: Explore, Stays, Flights, Trips and Account. The home offers a stay and a flight together, at one price.
- **Hotels only**: Explore, Saved, Bookings, Messages and Account. With one hotel only, the app opens on its page.
- **Flights only**: Search, Alerts, Trips, Help and Account.

The screens of a part that is off never show in the app. To change it, message us on WhatsApp.

## Hotels

On **Hotels**, select **Add a hotel**: its name, kind (hotel, resort, boutique hotel, apartments, villa, hostel or guesthouse), stars, the city as people search it, the country, area, what it's near, the address and its place on the map. Add what it's about, its **Amenities**, the **Kinds of stay** people filter with (like Beach or Spa), check-in and check-out times, **Taxes and fees (%)**, whether it **Can be paid at the hotel**, its rules, phone and a word for its card. Add its photos (PNG or JPEG, up to 3 MB each); the first one is the cover.

**Featured on Explore** puts it on the home; **Shown in the app** hides it without deleting it. **Move up** and **Move down** set the order the app lists them in. A deleted hotel keeps its name on its bookings.

## Rooms and rates

On a hotel's page, **Add a room** for each kind of room: its name, size, beds, how many it sleeps, how many **Rooms of this kind** you have, what it has, **A night**'s price and the **Fewest nights**. Set when it's **Open from** and **Open until**, its **Closed days** (one a line), and **Other nights' prices** for single nights or ranges, like 2026-12-20 to 2026-12-31 = 220.

**Rates** are what people choose from for the room: room only, breakfast, breakfast and dinner, all meals or all inclusive, each with **Free cancellation** up to a number of days before, its price on top of the night, whether it's paid **At the hotel**, and one marked **Most chosen**.

A room is held for one booking at a time: the last one goes to one person only, however many book at once. **Reviews** shows what guests wrote after their stay; **Hide** keeps a review out of every score.

## Flights and fares

On **Flights**, select **Add a flight**: the flight number, the airline or charter with its short code and colour, the airports it leaves from and lands at (their 3-letter codes, terminals and cities), when it **Leaves** and **Lands** in local time with the time difference, its stops, the aircraft and what's on board. **Repeat weekly** adds the same flight for up to 52 weeks at once.

Each flight sells up to three **Fares**, **Light**, **Standard** and **Flex**: their price for one person, the seats sold at that fare, the cabin bag, the checked bags and their weight, whether changes and refunds are allowed and their fees, and which seats come with it. A flight with bookings is never deleted: it stops being sold instead.

## Seat maps

Turn on **Let people choose their seats** and draw the plane: the **Seats across** (letters, with a space for each aisle, like ABC DEF), the **First row** and how many **Rows**, the **Extra legroom rows** and their price, the price of a seat on a light fare, and the **Seats not sold**. People pick their seats on the map in the app, and a seat goes to one booking only.

## Status, gate and boarding

**Status, gate and time** keeps a flight up to date: scheduled, on time, delayed with its new time, boarding, departed, landed or cancelled, with the **Gate**, when it **Boards at** and a **Note to travellers**. Everyone booked on it is told on their phone.

Boarding passes show in the app 48 hours before the flight leaves, or as soon as you turn on **Check-in open**. They stay on the traveller's phone.

## A stay and a flight as one trip

With hotels and flights, people book a stay and a flight together as one trip, at one price, with the **Stay + flight saving** you set taken off the stay, and an **Airport transfer** if you offer one. They're offered together only when the flight lands in the hotel's city on the check-in day or the day before, and comes back on the check-out day or the day after. People can add extra bags and meals at the prices you set.

## Bookings and payment

**Bookings** lists every stay, flight and trip, newest first: **All**, **Confirmed**, **Waiting for payment**, **Cancelled**, **Done** and **To refund**, and a search by reference, name or phone. A booking shows its stay, flights and seats, the travellers and their requests, the price line by line, the payment, and what happened.

People pay on your own payment page, into your own account: Yallapp takes no commission. A stay alone can also be paid at the hotel, if you allow it. A booking not paid yet holds its rooms and seats for 30 minutes, then gives them back. If someone pays less than the booking now costs (because its dates or seats changed while the payment page was open), it waits for the rest. **Mark as paid** confirms a booking whose hold has ended only while its rooms and seats are still free. **Member price** gives people signed in a lower price.

## Changes, cancellations and refunds

Travellers change their dates, their flight or their seats, and cancel, in the app; the app shows what a cancellation refunds before they confirm, by the rate's free cancellation and the fare's rules. What's owed back is always what was paid over the new total.

In **Bookings**, **Cancel the booking** cancels it for the traveller, with everything paid to refund, and tells them. Refund it through your payment account, then select **Mark as refunded**; a later full cancellation refunds only the rest.

## Travel settings

- **Currency**, and the ways to pay: in the app, at the hotel, or both.
- **Member price** and **Stay + flight saving**, in percent.
- The **Airport transfer**'s price and note, and the prices of an extra bag and a meal.
- **Titles' font**, a free font for the app's travel titles.
- **Time zone**: today, the sale and cancellation deadlines, check-in for boarding passes and the flights' times are counted in it. Until you choose one, it's your app's, else Istanbul's.
- **Help**: the phone, email and WhatsApp the app shows travellers.

## In the app

Travellers search stays by place, dates and guests, see hotels on a list or a map, open a hotel's rooms for their dates, and see flights with the best, cheapest and fastest and a calendar of the month's prices. They choose a fare, their seats, bags and meals, check out, and keep each trip in **Trips** with its boarding passes. After their stay they can review it. They save hotels and set price alerts, checked every day and told on their phone when a price drops. In English, Arabic and Turkish, light and dark.

In Studio, the travel template and its three designs, Explore, Escape and Calm journeys, come with Packages, About us, Contact and Questions pages, and the hotels can be a list on any page. [Studio's demo](/demo/studio) Safra shows a travel app with its hotels and flights, and a travel project can start from either of its two looks, **Cover story** (the next trip as a boarding pass) or **Bento atlas** (the next trip's days over its legs): see [Ready sections, templates and Studio's demos](/docs/studio-templates).

## Hotels' and flights' own systems

Hotels and flights are set in your dashboard. Linking a hotel's own booking system, a hotel supplier or a live flight provider is **Coming soon**: message us if you need one.
`,
  }),
  doc({
    slug: "media",
    section: "Your content",
    title: "Media and storage",
    description: "Upload your videos, pictures and PDFs to Yallapp, use them in lessons and pages, and add storage when you need it.",
    steps: false,
    body: `The dashboard's **Media** page keeps your app's videos, pictures and PDFs on Yallapp's servers. A lesson video from Media plays in your app's own player, with your watermark and without anything showing where it's hosted, and only for the people who may watch the lesson.

## Upload

Drop files on **Media**, or select **Choose files**. You can upload:

- **Videos**: MP4, MOV or WebM, up to 5 GB each. MP4 (H.264) plays on every phone; record or export in it when you can.
- **Pictures**: JPEG, PNG, WebP or GIF, up to 20 MB each.
- **PDFs**: up to 200 MB each.

Big videos upload in parts. If the connection drops, the upload tries again by itself; if you close the page, choose the same file again and it carries on from where it stopped. Uploads not finished within two days are cancelled and their space comes back.

## Use your files

- **In a lesson** (courses without a website): open the course, then **Choose from Media** next to **Video address**.
- **In a WordPress lesson** (Tutor LMS, LearnPress and the others): select **Copy link** on Media and paste the link as the lesson's video address (an external or embedded video), or in the **Yallapp video** box the Yallapp plugin adds to every lesson. The app plays it in its own player; the plugin checks that the student may open the lesson first. On your website, the shortcode \`[yallapp_video link="…"]\` shows the video to the people who can see the lesson.
- **In pages, products and listings**: **Choose from Media** next to an image or video address. A video you put on a page plays for everyone who opens the app.

A picture's link works for anyone. A video's or PDF's link plays only in lessons, unless you select **Share the link**. Each file can be renamed; deleting it frees its space at once, and lessons that used it lose their video.

Downloads for offline viewing work with videos from Media when your plan has offline mode.

## Storage

Each plan includes storage; the [pricing page](/pricing) says how much. The top of **Media** shows how much your files take. A file counts as soon as its upload starts.

## More storage

Select **Buy more storage** on Media and choose a pack: each one shows its size and price. You pay by card a month's price for each month left in your plan's period, and the pack runs until the plan's period ends. When you renew your plan by card, the payment page offers to renew your packs with it, and a plan that renews on its own then renews those packs with it each period. A pack bought while your plan renews on its own isn't part of that renewal: it ends with the current period, and you buy it again then. Paying another way? Message us on WhatsApp and we add the pack.

If a pack ends while your files take more than your storage, nothing is deleted and everything keeps playing, but new uploads wait until you delete files or add storage. We tell you by email and on your dashboard.
`,
  }),
  doc({
    slug: "in-app-purchases",
    section: "Selling and bookings",
    title: "In-app purchases: courses and memberships through Google Play and the App Store",
    description: "Sell paid courses and memberships in your app through Google Play and the App Store: connect your store accounts, prices, testing, refunds and your sales.",
    steps: false,
    body: `Google Play and the App Store ask apps to sell digital content, such as courses and memberships that open courses, through their own payment. With **In-app purchases**, your app does exactly that: people buy with Google Play or the App Store, and Yallapp gives them the course, or the membership until it ends. It comes with every plan but Starter, for academies whose courses are in your dashboard, on your WordPress site, on Teachable or Thinkific, or on your own API.

Google and Apple pay you directly, into your own developer accounts, and keep their fee (15% to 30%, depending on your program with each store). Physical things and services, such as shop products, restaurant orders, appointments and tickets, keep your card payment page.

## Turn it on

1. Open **In-app purchases** in your dashboard menu.
2. Under **Selling in the app**, choose **Sell my courses and memberships in the app** and select **Save**.
3. Under **Your store accounts**, select **Check**. Yallapp uses the keys you saved on the [Publishing step](/docs/developer-accounts).

Yallapp then makes a product for each paid course, and a monthly or yearly subscription for each membership plan, in your own store accounts. Your app shows the buy buttons from its next version.

## Google Play

- Your service account needs the rights **View financial data**, **Manage orders and subscriptions** and **Manage store presence** (Play Console › **Users and permissions**).
- Your Play Console needs a payments profile to sell, and your app must be uploaded once with in-app purchases before Google accepts its products: send your next build to Google Play (internal testing is enough).
- Optional: in Play Console › **Monetization setup**, enter the topic shown on the In-app purchases page under **Real-time notifications**. Refunds then reach your app within seconds; without it they arrive within the hour.

## App Store

- Your App Store Connect key needs the **App Manager** role.
- Your **Paid Applications** agreement, tax and banking must be active in App Store Connect (**Business**).
- Apple reviews new in-app purchases with the next version of your app you send for review. Add a review screenshot to each in-app purchase in App Store Connect before you send it.
- Yallapp sets your app's App Store Server Notifications address for you.

## Teachable and Thinkific

Your school's paid courses are sold at their one-time price, read from your school. On **In-app purchases**, under **What the app sells**, select **Change** to set a course's price for the app, or **Stop selling** to leave one out. Add the courses your school sells only by subscription or payment plan, and your membership plans with the IDs of the courses they open.

A buyer is enrolled in your school as the student the app shows courses to. When a refund or the end of a membership takes the access back, Yallapp unenrolls them only from what the app gave, never from a course they bought on your website. On Thinkific, a membership's enrolments end a day after its paid period unless it renews.

## Your own API

Your app needs Yallapp to sign people in (**App sign-in**). On **In-app purchases**, under **What the app sells**, add each paid course with its ID in your API, its title and price, and each membership plan with its ID, price, monthly or yearly, and the IDs of the courses it opens. **Stop selling** leaves one out; the people who bought it keep it.

Your developer adds what the app needs to your API, and takes Yallapp's signed notice of each purchase, renewal and refund: see [Sell in the app](/docs/my-own-api#sell-in-the-app). Until your API confirms a purchase, the buyer doesn't get the course. **For your developer** lists the notices of the last 30 days, with **Send again** for a failed one.

## Prices

Each product starts at the store price nearest your site's price: Google Play keeps your price exactly in your own currency, and the App Store uses its nearest price point. The stores show each person the price in their own currency. To charge something else in the app, enter **Your price** next to a product and select **Save**; leave it empty for the site's price. When a membership's price changes, the people already subscribed keep their price.

## Testing

Add yourself as a **license tester** in Play Console (**Settings** › **License testing**) and as a **Sandbox tester** in App Store Connect (**Users and Access** › **Sandbox**). Test purchases cost nothing and never count in your sales.

## Refunds and renewals

When Google or Apple refunds a purchase, or a membership isn't renewed, Yallapp takes the access back on its own. Renewals extend the membership. A person who reinstalls the app, or signs in on a new phone, selects **Restore purchases** to get their purchases back. A purchase belongs to the account that made it: it can't move to another account of your app.

## Your sales

**Analytics** › **Sales** shows **In-app purchases** (bought and renewed, before the stores' fee), **In-app refunds** and **Membership renewals**, beside the period before. Yallapp Business shows today's in-app sales too. Your payouts and the stores' reports are in Play Console and App Store Connect.
`,
  }),
  doc({
    slug: "courses",
    section: "Selling and bookings",
    title: "Courses without a website",
    description: "Run an Academy app without a website: courses, sections, lessons, free and paid courses, and students.",
    steps: false,
    body: `Academy apps without a website get their courses from the dashboard's **Courses** page. Changes show in the app right away.

## Courses

Select **Add course** and give it a title, a description, a cover image (PNG or JPEG, up to 2 MB, ideally 1280 × 720), a price (empty for a free course), an instructor, a level and categories. Turn off **Students can see it** while you're still working on it.

## Sections and lessons

Open a course to add sections, and lessons inside them. A lesson has a **video address** (a video from your [Media library](/docs/media), YouTube, Vimeo or a video file's https address), **text** shown under the video or as the whole lesson, and its length in minutes. Turn on **Free preview for everyone** to let anyone open a lesson before enrolling.

## Free and paid courses

- **Free courses**: students enroll from the app on Android and iOS.
- **Paid courses**: bought on Android through the card payment page (see [Card payments](/docs/card-payments)). The iPhone app shows no purchase buttons, as Apple's rules require; students who bought elsewhere learn on iPhone too. With [In-app purchases](/docs/in-app-purchases), which come with every plan but Starter, courses are bought through Google Play and the App Store on both phones.

Paid orders appear on the **Orders** page.

## Adding a student yourself

Sold a course another way? Open the course and use **Add a student by phone** with the number they sign in with. They must have signed in to the app once.

## Progress

Students' progress is saved as they complete lessons, and they continue where they stopped on any device.

## Files with lessons, and lessons that open later

Under **Files**, add up to 10 files a lesson comes with, one per line, as \`Name | address\`: a file's link from your [Media library](/docs/media) (worksheets, slides, PDFs) or an https address. Students open them from the lesson.

Fill in **Opens after (days)** to open a lesson some days after the student enrolls: 7 opens it a week later. Until then the app shows it locked, with the day it opens.

## Quizzes

Open a section to add a quiz after its lessons. Give it a title, a **pass mark** (70% by default), the number of **attempts** (empty for no limit) and a **time limit** in minutes (empty for none). Write its questions as text:

\`\`\`
Q: Which planet is the largest?
- Mars
* Jupiter

Q: Pick the vowels
* a
- b
* e
\`\`\`

Start each question with \`Q:\` and put each answer on its own line, with \`*\` before a right answer and \`-\` before a wrong one. A question with several right answers asks students to choose all that apply; one with only True and False is a true or false question. A question counts when exactly its right answers are chosen. Students see their score as soon as they send their answers; the right answers never reach the app.

## Certificates

Turn on **Give a certificate to students who finish** in the course's details. Students who complete every lesson and pass every quiz get a certificate in the app, with their name, the course, the date and your app's logo and colour, ready to print or save as a PDF. Each certificate has its own code, so anyone with the link can see it's real; it shows the student's name only.

## Access that ends

Fill in **Access for (days)** to close the course for each student that many days after they enroll, for courses sold for a term. The app shows students when their access ends. Leave it empty for access that doesn't end.

## Students' progress

On a course's page, under **Students**, select **Progress and quiz results**. You see each student's progress, the lessons they completed, their best score in each quiz, when they last learned, when they finished and when their access ends. Below, each quiz shows how many students took it, how many passed and their average best score. Select **Download CSV** for the same list as a spreadsheet, with a column for each quiz.

> The wishlist is available with a WordPress LMS, not with courses managed in Yallapp.
`,
  }),
  doc({
    slug: "real-estate",
    section: "Selling and bookings",
    title: "Listings and inquiries",
    description: "Run a Real estate app: add properties, set up your office and answer messages.",
    steps: false,
    body: `Real estate apps show the properties you add on the dashboard's **Listings** page. People search them in the app, save favorites and message your office.

## Your office

Set your **office name**, **phone**, **WhatsApp** and **office email**, your **default currency** and **area unit**, and whether **people can message the office in the app**. With messages off, the app shows only your phone and WhatsApp.

## Listings

Select **New listing** and fill in:

- **Basics**: a title, the **purpose** (for sale or for rent, with rent per month or per year), the **property type**, a description and your own reference
- **Price**, and whether it's **negotiable**
- **Location**: city, district, address, and the latitude and longitude for the map
- **Details**: area, bedrooms, bathrooms, floor, furnished, year built and features
- **Photos** in the order you choose, and an optional video (a YouTube or Vimeo link, or an MP4 file)

Save it as a **draft** while you work, **publish** it to show it in the app, mark it **featured** to show it first, and **archive** it when it's sold or rented. Only published listings show in the app.

## Search in the app

People filter by purpose, type, price, rooms, area and place, sort the results, and open a listing with its photos, features, map and similar listings.

## Inquiries

When someone messages you about a listing, it appears on the **Inquiries** page and you get an email. Your reply lands in their app's notifications inbox and is pushed to their phone.
`,
  }),

  doc({
    slug: "news",
    section: "Your content",
    title: "News and blog apps",
    description: "Run a News & blog app from your WordPress posts, your site's RSS feed or articles you write in the dashboard, and send breaking news.",
    steps: false,
    body: `News & blog apps show your articles: the top stories, the latest ones and a row per section on the home screen, every article in its own screen, search, and a **Saved** tab where readers keep articles to read later on their phone. Readers can share any article. Reading is free for everyone: there's no paid content in the app.

## From your WordPress site

Install the Yallapp plugin (see [Install the WordPress plugin](/docs/wordpress-plugin)). The app shows your **published posts** with their featured image, categories and author. Private and password-protected posts never show. Sticky posts are the top stories. Articles look like they do on your site: pictures, YouTube and Vimeo videos and embeds are sized for the phone.

To tell readers about new posts, turn on **Notify app users about new posts** in the plugin's settings (**Yallapp › Settings › Notifications**). Each new post is then pushed to people signed in to the app, unless you tick **Don't notify app users about this post** in the post's **In the app** box. Push works once notifications are set up (see [Push notifications with Firebase](/docs/push-notifications)).

## From your site's RSS feed

Any website with an RSS or Atom feed works: WordPress (at /feed), Ghost, Blogger, Substack, Medium and most news systems. Choose **My site's RSS feed** on the Website step and paste your feed's address; we read it to check it before saving. New articles show in the app a few minutes after they're in your feed. The feed must be on https, and its address must be the final one (we don't follow redirects).

Feeds can't tell us when an article is new, so breaking news isn't sent automatically. Send an alert yourself from **App notifications** when you need to.

## Articles written in Yallapp

Choose **I don't have a website** on the Website step, then write on the **Articles** page:

- a **title**, an optional **summary** (made from the article when you leave it empty) and the **author** shown in the app
- the **article** itself: paragraphs, headings, lists, quotes, links and pictures from https addresses; YouTube and Vimeo videos show as players
- a **picture** (PNG or JPEG, up to 5 MB) and its **sections**

Save a **draft** while you work, **publish** it to show it in the app, and **unpublish** it to take it out again. Mark the important ones as **top stories**. When you publish, tick **Send as breaking news** to push the article to your readers' phones; it also lands in their notifications inbox and opens the article.

On the same page you set your **sections** and whether articles show their **author** and **date**.

## Your pages

The home page starts with a search box, the top stories, the sections and the latest articles. Change it on **Pages & look**: list blocks can show the latest articles, a section's, the top stories or articles you pick.
`,
  }),

  doc({
    slug: "events",
    section: "Your content",
    title: "Events and tickets",
    description: "Run an Events & tickets app: publish events, give free tickets or sell paid ones, and check QR codes at the door.",
    steps: false,
    body: `Events & tickets apps show your programme: upcoming events in a list and on a calendar, filters by category, each event with its pictures, date and time, venue or online link, and its tickets. People get free tickets in a tap or buy paid ones, and keep every ticket with its QR code under **My tickets**, also without a connection.

Choose **Events & tickets** on **App type**, then **Events managed in Yallapp** on the Website step. Your events are managed here in the dashboard.

## Your events

On the **Events** page, add an event:

- a **title**, a **category** (like Concerts, Film or Workshops) and a **description**: paragraphs, headings, lists, links and pictures from https addresses; YouTube and Vimeo videos show as players
- up to six **pictures**, the first one is the cover
- when it **starts** and **ends**, in your time zone
- the **venue** (name, address and, for the map link, its latitude and longitude) and/or an **online link**. The online link is shown only to people holding a ticket
- the **organiser** shown in the app, and the **places** in total if the room has a limit

Save it as a **draft** while you work and **publish** it to show it in the app. Then add its **ticket types**: a name, a price (0 for free tickets), how many there are, when sales end and how many one person can take at a time. Sales always end when the event starts.

## Free and paid tickets

Free tickets are taken in the app. Paid tickets are paid by card on a secure payment page: set up **Card payments** on the Events page with your own iyzico, Kashier, Fawaterk, Stripe or PayPal account. The places are held while the buyer pays, and the tickets are issued only once the provider confirms the payment. Places are counted as they're taken, so the last ticket can't be sold twice.

**On iPhones**, Apple lets apps sell tickets to events that happen at a place, but not to online-only events, which count as digital content. So in the iPhone app, paid tickets to an event without a venue show no buy button; free tickets work everywhere. On Android, everything can be bought in the app.

In **Event settings** on the same page you choose your currency and time zone, whether events show **Open in maps**, and until how many hours before an event people can **cancel free tickets** in the app (their place goes back on sale). Paid tickets are refunded by you, with **Refund** under the order on the **Orders** page: the ticket is cancelled and its place goes back on sale.

## Sales and attendees

Each event's page lists its tickets: who holds them, their type, their code and whether they were used. **Download the attendee list** gives you the same as a CSV file for a spreadsheet.

If you change an event's time, venue or online link, or **cancel** the event, everyone holding a ticket gets a notification. Cancelling an event cancels its tickets.

## Check-in at the door

Open **Check-in** on a phone at the door. Tap **Scan with the camera** and point it at a ticket's QR code (this works in browsers that can read QR codes, like Chrome on Android); you can always type the ticket's code instead. A valid ticket is marked used and shows the holder's name. Each ticket gets in once: scanning it again shows **Already used** with the time. The QR codes are signed for your app, so a made-up QR code is refused.

## Your pages

The home page starts with a search box and the events coming up. Change it on **Pages & look**: list blocks can show your next events or events you pick.
`,
  }),

  doc({
    slug: "donations",
    section: "Selling and bookings",
    title: "Charity and donation apps",
    description: "Run a Charity & donations app: campaigns with a goal, donations into your own iyzico, Kashier, Fawaterk, Stripe or PayPal account, receipts, donors, and why iPhone donations open in the browser.",
    steps: false,
    body: `Charity & donations apps show your campaigns: what you're raising money for, its story and pictures, and how close it is to its goal. Supporters pick an amount, can give anonymously and leave a message, and donate on your secure donation page. Every donor gets a receipt, and finds their donations under **My donations** in the app.

## Before your first donation

1. Choose **Charity & donations** on **App type**, then **Campaigns managed in Yallapp** on the Website step.
2. On the **Campaigns** page, under **Card payments**, choose your provider (iyzico, Kashier, Fawaterk, Stripe or PayPal) and paste your keys (see [Card payments](/docs/card-payments)). Donations go straight into your own merchant account. Until your keys are saved, campaigns show in the app but nobody can donate.
3. Under **Donations in the app**, choose your currency. It can't change after the first donation.

## Campaigns

Select **Add a campaign** and write:

- a **title**, the **story** (paragraphs, headings, lists, links, pictures and YouTube or Vimeo videos) and an optional **summary** for its card
- a **goal** (or none: the app then shows what was raised, without a bar)
- the **suggested amounts** the app shows as buttons, the **smallest donation**, and whether people can type their own amount
- an optional **end date**, after which the campaign takes no donations
- up to 5 **pictures**; the first is the cover

Save a **draft**, **publish** it when it's ready, **close** it when it's done (it stays in the app as ended) and **feature** the ones that matter most: featured campaigns come first. A campaign with donations can't be deleted, so its donors keep their receipts.

The amount raised and the number of donors count **confirmed payments only**: a donation is added when the payment provider confirms it, never when someone just opens the donation page.

## Why iPhone donations open in the browser

Apple's App Store rules (guideline 3.2.2) let an iPhone app collect donations itself only when the charity is approved by Apple as a nonprofit and takes the money with Apple Pay. For every other charity, donations must happen outside the app.

So on iPhone the donate button reads **Donate on our website** and opens your donation page in Safari. The donor pays there and comes back to the app; the donation still shows under **My donations**. If you'd rather not show a donate button on iPhone at all, choose **No donations in the iPhone app** under **Donations in the app**.

On Android the donation page opens inside the app. Google Play's billing rules don't cover donations to charities, so this is allowed today; Google's policy can change, and we follow it.

## Receipts

When a donation is confirmed, the donor gets an email in your app's name with the amount, the date, the campaign and a reference like D-1042, and a link to the receipt page. The receipt says what was given and to whom. It makes no claim about tax: if gifts to you can be deducted from tax, tell your donors in your campaign story or your own letters.

## Donations and donors

The **Donations** page lists every paid donation, newest first, by campaign. **Export CSV** downloads them as a spreadsheet, with the donor's name, email, phone and message. Donors who chose to give anonymously are listed too: only the app hides their name. The **Donors** page groups donations by email address, the most generous first. Refund a donation, in full or in part, with **Refund** under it: the donor gets an email, the receipt and the app show it, and it no longer counts in the campaign's total (see [Card payments](/docs/card-payments)).

## Updates to donors

On a campaign's page, **Send an update to donors** sends a short message to everyone who gave to it while signed in to the app. It lands in their notifications inbox and opens the campaign; it's pushed to their phone only if they turned on **Campaign updates** in the app's settings. Push works once notifications are set up (see [Push notifications with Firebase](/docs/push-notifications)).

## Monthly donations

The app takes one-off donations. Monthly donations need a card saved for a subscription, which isn't available yet; we'll add them to the app when it is.
`,
  }),

  // -------------------------------------------------------------------------
  doc({
    slug: "plans-and-billing",
    section: "Account and billing",
    title: "Plans, billing and coupons",
    description: "The Starter, Growth, Pro and Business plans, changing plans, how to pay, coupons, renewals and refunds.",
    steps: false,
    body: `Each app has its own plan. Every plan includes your Android app, push notifications, your own branding and the documentation.

**What you pay for**, on your app's **Plan** page, shows the app's plan and price, what this app uses of the plan's limits (app users, languages, Media storage), how long analytics are kept, what the plan includes and which plan has the rest. With several apps, it lists each with its plan, its price and when it ends.

## The four plans

- **Starter**: the Android app for Google Play, Samsung Galaxy Store, Huawei AppGallery and Xiaomi GetApps, with one content source.
- **Growth**: adds the iOS app for the App Store, more app users and languages, card payments in the app, offline mode and automatic rebuilds.
- **Pro**: adds unlimited app users, every language and chat, with priority support.
- **Business**: everything in Pro, with a dedicated account manager and custom features on request.

"We publish for you" is in every plan: we publish your app and every update on Google Play, and on the App Store from Growth up. Samsung Galaxy Store, Huawei AppGallery and Xiaomi GetApps take every update by themselves once you connect your account there.

App users limits count the people signed in to apps on our hosting. Apps on your WordPress site keep their users on your site, with no limit. See the [pricing page](/pricing) for each plan's numbers (app users, languages, media storage), the current prices and the full comparison.

## Yallapp Studio's plans

These four plans are for regular apps. Projects made in Yallapp Studio are paid on Studio's own plans, apart from these: a Studio project can't be on Starter, Growth, Pro or Business, and a regular app can't be on a Studio plan. See [Yallapp Studio](/docs/yallapp-studio).

## Changing plans

On **License & plugin** (called **Plan** for apps without a WordPress site), choose another plan for the current app. A higher plan starts at once, paid by card, and the days left on your current plan are credited. A lower plan starts when your paid period ends, and you can still keep your current plan until you pay for the lower one. Once it's paid, it starts on its day: to stay on your current plan longer, pay for that plan again, and the lower one starts after it with all its time. If your current plan renews on its own, choosing a lower one stops that renewal: pay for the lower plan by the day it starts, or the app pauses until you do.

## Reminders

We email you, and show a notice on your dashboard, 7 days and 1 day before an app's plan ends and on the day it ends, with a link to renew by card. When an app nears or reaches its app users limit, you hear from us too.

## How to pay

You pay on your app's **License & plugin** page (or **Plan**), for its first period and to renew. Choose the period, then press your plan: its button opens Stripe's secure page, where you pay by card in US dollars. You get an email when the payment is confirmed, and a receipt for each payment under **Payments** on the same page. You can also arrange your payment with our team on WhatsApp.

Prices are in US dollars. To see an approximate price in another currency at today's rate, choose it on the pricing page or in your dashboard: the charge is still in US dollars, and Stripe can show the amount in your currency at checkout. The receipt shows the amount charged.

## Coupons

Have a coupon code? Open **Have a coupon code?** under the plans, enter it and select **Apply**. The plans show their new price before you pay. A coupon can be limited to some plans, dates or a first payment. A coupon lowers the first payment. If the plan renews on its own, it renews at its full price: the plan shows that price and its day before you pay.

## Renewals

A plan paid by card renews on its own at the end of each period (1, 6, 12, 24 or 36 months) until you cancel it. A lifetime plan is paid once and doesn't renew. At the top of **License & plugin** (or **Plan**), you see when your plan renews and for how much, with **Cancel subscription** and, for a card, **Change the card**. The add-ons that renew are further down the page, under **Renewing on their own**. A plan or add-on of 12, 24 or 36 months: we email you 7 days before it renews. We do the same before the first renewal at the full price after a coupon. If a renewal doesn't go through, we email you a link to pay it.

## Cancelling

Press **Cancel subscription** at the top of **License & plugin** (or **Plan**). Nothing more is charged, and the plan runs to the end of what you paid for. If you change your mind before that day, press **Bring the subscription back**: nothing is charged then, and the plan renews as before. If that button isn't there, press **Subscribe again** instead: the new period starts when the current one ends.

## Paying early

A payment adds its period to the end of your current plan, so no days are lost when you renew early. If that plan renews on its own, your payment takes the place of its renewal, so nothing is charged twice. The next charge comes one period after the day you pay, even if the plan still had time left: the plan shows you its day and amount before you pay. If the plan isn't renewed, your app is paused: people who open it see that it's paused and how to reach you, and new builds stop. It comes back when you renew.

## Refunds

You can cancel within 3 days of your first plan charge for a full refund. Depending on your bank, refunds take 5 to 14 business days. See the [Refund policy](/refund).

> Fees for the Google Play and Apple developer accounts are paid to Google and Apple, not to us.
`,
  }),
  doc({
    slug: "several-apps",
    section: "Account and billing",
    title: "Several apps in one account",
    description: "Run more than one app from the same account, each with its own plan and price.",
    steps: false,
    body: `One Yallapp account can hold several apps, for example an academy and a store, or one app for each of your brands. You manage them all from the same dashboard.

## Each app is separate

Each app has its own app type, content source, branding, pages, store listing, builds and settings. Its customers, orders and notifications are its own.

## Each app has its own plan

Each app has its own plan and its own price, and is renewed on its own. You can have one app on Starter and another on Pro.

## Adding an app

Open the app menu at the top of your dashboard (it shows your current app) and choose **Add an app**. Pick its app type, and the new app goes through the same [setup steps](/docs/setup-steps). It starts once its plan is paid by card on the **License** page or activated by our team. An account can hold up to 20 apps.

## Switching between apps

The same menu lists all your apps with their state. Choose one, and every page of the dashboard (setup, pages, products, builds, license) works on that app.

> Each app is published under the store accounts you choose. One Google Play and one Apple developer account can hold all your apps.
`,
  }),
  doc({
    slug: "account-and-support",
    section: "Account and billing",
    title: "Your account and support",
    description: "Sign-in, passwords, your contact details, announcements from our team, and how to get help.",
    steps: false,
    body: `## Signing in

Sign in with your email and password. Forgot your password? Choose **Forgot password?** on the [sign-in page](/sign-in) and we'll email you a link. Choosing a new password signs you out on your other devices.

## Your details

Your name, WhatsApp number and website are on your account. To change your email or details, message us on WhatsApp.

## Working with your team

Never share your dashboard sign-in: invite the people who work with you on **Team**, each with only what they need. See [Your team](/docs/team). Our team can open your dashboard to help you when you ask; you'll see a bar at the top while they do, and changes apply to your app.

## Announcements

The bell at the top of your dashboard shows what our team sends you (updates, announcements, planned maintenance and offers) and what happened on your account: a plan about to end, a finished build, a payment received. A number on it says how many you haven't seen; opening it marks them as seen, for you only. **See all**, or **Updates from Yallapp** in the menu, lists everything. Some announcements also show above your overview until you close them, and some come by email too.

## Getting help

- **WhatsApp**: the **Support** link in your dashboard, the fastest way to reach us. We have three numbers, one for customers in Egypt, one for customers in Türkiye and one for everywhere else: the dashboard opens the one for your account's country, and the [Contact](/contact) page shows them all
- **Email**: for anything you'd rather put in writing
- This documentation, for step-by-step answers
- **Yallapp Community**: ask other app makers and share what you built, at [community.yallapp.com.tr](https://community.yallapp.com.tr)

Send us a screenshot and the step you're on, and we'll answer you directly.
`,
  }),
  // 93.2
  doc({
    slug: "team",
    section: "Account and billing",
    title: "Your team",
    description: "Invite the people who work with you, choose what each one can see and do and on which apps, see who did what, and remove someone.",
    steps: false,
    body: `Invite the people who work with you to your dashboard. Each one signs in with their own email and password, on the website and in Yallapp Business, and sees only what their role allows. Open **Team** under **Account** in the sidebar. Only you, the owner, see this page.

## Roles

- **Owner**: you. Everything, with **License & plugin** (called **Plan** for apps without a WordPress site), payments and the team.
- **Manager**: everything except **License & plugin**, payments, the team, and changing an app's type or where its content comes from. Managers also can't add or delete apps, buy storage packs, or change the payment keys your shop or charity is paid through.
- **Staff**: only what you tick. Never the app's settings: **App setup**, **Pages & look**, **Languages**, **Screen protection**, **App sign-in**, **Builds & downloads**, **Publishing** and the other settings pages stay closed to them.

Everyone on the team sees the **Overview**, **Preview your app**, **Updates from Yallapp**, **Your phones** and **Your account**. The sidebar shows only the pages each person may open. If they open another page's address, they're sent to the overview with "Your role here doesn't include that page."

## What Staff can work on

When you choose **Staff**, tick at least one area under **What Staff can work on**:

- **Orders & kitchen**: orders, their refunds and the kitchen.
- **Bookings & appointments**: services, appointments, the timetable, memberships and members.
- **Events & check-in**: events and checking tickets at the door.
- **Donations**: campaigns and donations.
- **Catalog & content**: products, courses, articles, listings and course reviews.
- **Media**: your Media library.
- **Messages**: enquiries about listings and students' questions in courses.
- **Chat**: the **Chat** page: reading and answering conversations, reports, deleting messages and stopping someone from sending. Turning chat on or off and course groups are under **Chat settings**, which only you and managers can change. See [Chat in your app](/docs/chat).
- **App users**: the people who sign in to your app.
- **Analytics**: the **Analytics** page.
- **Notifications to app users**: sending notifications to the people using your app.

An area only matters when the app has it: a store has no appointments, for example. Yallapp Business shows each person the same areas, and sends them the alerts of their areas: a new order to those with **Orders & kitchen**, a new chat message to those with **Chat**, and so on. Finished builds and notices about the app go to you and your managers, and payments to Yallapp to you only.

## Which apps

If your account has [several apps](/docs/several-apps), choose under **Apps**: **All apps**, or **Only these apps** and tick them. Someone limited to some apps doesn't see the others anywhere: not in the app menu, the bell or Yallapp Business. **All apps** includes the apps you add later. You always have all of them. With one app, this choice doesn't show.

## Inviting someone

Under **Invite someone**, enter their **Name** and **Email**, choose a **Role** (for Staff, what they work on), choose the apps, and select **Send invitation**. We email them a link to join. It works once, for 7 days. The email is in their dashboard language if they already use Yallapp, and in yours otherwise.

Invitations nobody has used yet are under **Invitations waiting**, with the date the link stops working. **Send again** emails a new link for another 7 days, and the old link stops working. **Cancel** stops the link at once.

You can't invite your own email, someone who is on the team already, or an address that has an invitation waiting: send that one again instead. You can send up to 20 invitations an hour. You can also manage your team from Yallapp Business.

## Joining the team

The link opens a page to join your business. Someone new to Yallapp enters their name and chooses a password. Someone who already uses Yallapp enters their own password; if their account has no password yet, they set one with **Forgot your password?** first. Then they select **Join the team**. If they use two-step sign-in, they also enter a code from their phone (see [Two-step sign-in](/docs/account-security)).

## Changing access and removing someone

Under **People on the team**, each person shows with their role, what they work on, their apps, when they joined and when they last signed in.

- **Change access** changes their role, areas and apps. Select **Save**: it applies at once.
- **Remove**, then **Yes, remove**, takes them off the team. They're signed out at once, on the website and on every phone. Their sign-in itself isn't deleted: if they also work on another business, they sign in again to open it.

## Activity

**Activity** shows who did what, newest first: order steps, refunds, appointments, notifications sent to your app's users, and changes to the team. To see one person's, choose them under **Who** and select **Show**.

## Several businesses

Someone can be on more than one business's team, or run their own business as well. They switch between them with the **Business** menu in the dashboard, or in Yallapp Business. Each business keeps its own role and apps for them.
`,
  }),
  // 93.2
  doc({
    slug: "account-security",
    section: "Account and billing",
    title: "Two-step sign-in and deleting an app",
    description: "Protect your sign-in with a code from your phone, sign out of every device, and delete an app or your whole Yallapp account.",
    steps: false,
    body: `Your sign-in settings are on **Your account**, under **Account** in the sidebar. Everyone on your [team](/docs/team) has their own and sets it up for themselves.

## Two-step sign-in

With two-step sign-in, Yallapp asks for a 6-digit code after your password. The code comes from an authenticator app on your phone, such as Google Authenticator, Microsoft Authenticator or 1Password. Someone who learns your password still can't sign in. Until you turn it on, your overview suggests it.

## Turning it on

On **Your account**, select **Set up two-step sign-in**. Scan the QR code with your authenticator app, or add an account in the app by hand with the key shown beside it. Enter the 6-digit code the app shows for Yallapp and select **Turn on**. **Cancel** leaves the setup before it's on.

You then get 10 recovery codes. If you lose your phone, each one signs you in once instead of a code from the app. They're shown only this once: save them somewhere safe, like your password manager, then select **I've saved them**. We email you whenever two-step sign-in is turned on or off.

## Signing in with it

After your password, the **Enter your code** page asks for the code from your app. Enter it and select **Verify and sign in**. Lost your phone? Enter one of your recovery codes instead. Each code works once.

Choosing a new password after **Forgot password?**, joining a team and signing in to Yallapp Business ask for the code too. Keep Yallapp Business up to date: older versions can't sign in with two-step sign-in.

If a code isn't accepted, check that your phone's time is set automatically. After several wrong codes, wait a few minutes and try again. If the code page waits too long, enter your email and password again.

## Recovery codes and turning it off

**Your account** shows how many recovery codes you have left. Under **New recovery codes**, enter a code from your app and select **Make new codes**: you get 10 new codes, and the old ones stop working.

Under **Turn off two-step sign-in**, enter your password and a code from your app (or a recovery code), and select **Turn off**. If you've lost both your phone and your recovery codes, message us (see [Your account and support](/docs/account-and-support)).

## Signing out of all devices

Under **Sign out of all devices**, **Sign out everywhere** signs you out of the dashboard in every browser, this one too, and out of Yallapp Business on every phone. Use it after signing in on a computer that isn't yours, or if you lost a phone. Choosing a new password after **Forgot password?** also signs you out everywhere.

## Deleting an app

Only the owner can delete an app. Open the app in the dashboard, go to **App setup** and open **Delete this app** at the end of the page. Type the app's name and **Your password**, and select **Delete this app**. Your other apps and your Yallapp account stay as they are.

- The app stops at once for the people who use it: its content, sign-in and notifications stop, and the Yallapp plugin on a WordPress site loses its license.
- Its settings, pages, content, customers with their orders, bookings and messages, its Media files, builds and statistics are deleted.
- Its plan ends with it: if it renews on its own, it stops renewing (with its add-ons), and nothing more is charged. Payments already made are refunded only as the [Refund policy](/refund) says, and we keep their records for billing.
- Its listings on Google Play, the App Store and the other stores stay, under your own developer accounts: remove or unpublish them there.

If you'll ever update the app on Google Play again, ask us for the Android upload key on **Builds & downloads** first, and download it once it's approved (see [Builds and downloads](/docs/builds)). Changed your mind? Write to us within 7 days and we can restore the app as it was. After that, it's gone for good with its files.

## Deleting your Yallapp account

**Delete your Yallapp account**, on **Your account**, deletes your account with all its apps and their data. Type your email address and your password, say why you're leaving if you like, and select **Delete my account**. Every phone signed in to Yallapp Business with your account is signed out at once.

Plans and add-ons that renew on their own stop renewing as soon as you ask, so nothing more is charged. Your account is deleted 7 days after you ask, and we email you when it's done. Until then, **Cancel the request** on the same page keeps it as it is (renew your plans on **License & plugin** when they end, as they no longer renew on their own). Your team loses access. Your apps stay in the stores until you remove them there, and we keep only the billing records the law requires and a record of your request.

Only the owner can delete the account. Someone on your team asks you to remove them from the team; to delete their own sign-in as well, they follow [Delete your account](/delete-account).
`,
  }),

  // -------------------------------------------------------------------------
  doc({
    slug: "sign-in-codes",
    key: "guide-sign-in-codes",
    section: "Troubleshooting",
    title: "Sign-in codes don't arrive",
    description: "What to check when people don't receive their sign-in code.",
    steps: true,
    body: `Most problems with sign-in codes come from the phone number or the way codes are sent. Check these in order.

## Check the phone number

People must enter their number with the right country code. Compare it with the number on their account (on WordPress, in their WordPress account).

## Codes sent by Yallapp: check WhatsApp

Codes are sent on WhatsApp, through waabek.com. The number must have WhatsApp, and the phone must be online. Ask the person to look in their WhatsApp chats, including archived ones.

## WordPress: check who sends the codes

In WordPress, open **Yallapp** and look at **Sign-in codes** in the **Compatibility status** card.

- **Sent by Yallapp (WhatsApp)**: codes go out on WhatsApp, like for apps without a website, so the number must have WhatsApp. Your license must be active: if a code couldn't be sent, the **Sign-in** settings show why.
- **Digits**: use the same phone number to sign in on your website. If the code doesn’t arrive there either, the problem is in Digits or your SMS or WhatsApp gateway: check its balance, your sender name or approved message template, and its delivery logs. Or choose **Sent by Yallapp (WhatsApp)** instead.

## Wait a few minutes

Codes are limited per phone number and per network to stop abuse. After several attempts, people have to wait before asking for a new code. A code is valid for a few minutes only.

---

Still not working? Message us on WhatsApp with the phone number and the time of the attempt.
`,
  }),
  doc({
    slug: "videos",
    key: "guide-videos",
    section: "Troubleshooting",
    title: "Videos don't play",
    description: "What to check when a lesson video doesn't play in the app.",
    steps: true,
    body: `The app plays the same video sources your courses use: uploaded videos, videos from your [Media library](/docs/media), YouTube, Vimeo and embedded players.

## Play the lesson on your website or platform

Open the lesson while signed in as a student. If it doesn’t play there, fix the lesson first.

## Allow embedding

For YouTube and Vimeo, the video’s privacy settings must allow embedding. For Vimeo videos limited to certain domains, add your website’s domain.

## The video site's own player

Videos from YouTube, Vimeo and other video sites play in the site's own player, with its controls and logo. On **Screen protection** you can choose **Hide the video site's branding (at your own risk)**: the app then plays them behind its own controls. YouTube's terms don't allow apps to hide its branding, and YouTube can block such videos from playing in the app: if YouTube videos stop playing, turn it off.

## Reopen the lesson

Uploaded videos play from temporary links. If a lesson stayed open for a long time, or the phone’s date and time are wrong, close it and open it again.
`,
  }),
  // 93.2
  doc({
    slug: "builds-and-connections",
    section: "Troubleshooting",
    title: "When a build or a connection fails",
    description: "What each build problem means and where to fix it, what to do with a build that stopped, and where to look when a connection or a store review fails.",
    steps: false,
    body: `Most problems show on your dashboard with what happened and a link to fix it: your **Overview** lists everything that needs your attention under **Needs your attention**, each with **Fix it**, and the menu shows how many there are next to **Overview**. This article explains each one and where to go. For how builds work, see [Builds and downloads](/docs/builds).

## Before your next build

Before a build starts, we check what it will use. Anything that would make it fail shows on **Builds & downloads** under **Before your next build**, and **Fix it** opens the right step of **App setup**. A problem stops the build until it's fixed. Lines marked **Good to know** don't stop it.

- **Your icon**: there's no icon, it can't be read, or it isn't a 1024 × 1024 PNG without transparency. Upload a new one on the **Branding** step.
- **Your Firebase files**: the file for Android or iPhone doesn't match your app's package name or bundle ID. Upload the right google-services.json or GoogleService-Info.plist on the **Publishing** step.
- **Your App Store Connect key**: the key ID, the issuer ID or the key file is wrong (it must be the .p8 file App Store Connect gives). Add it again on the **Publishing** step.
- **Your signing keys**: your iPhone distribution certificate (.p12) or your Android upload key (keystore) can't be read. Upload it again on the **Publishing** step.
- **Good to know**: without Firebase files, notifications won't reach phones. Without an App Store Connect key, the iPhone app can't be sent to App Store Connect.

## When a build doesn't finish

The build shows **Didn't finish**, and nothing from it is published. You get an email and a notification in Yallapp Business, and our team is told. The page says why in plain words, with **Fix it** when there's a page to fix it on. **What the build printed** shows the end of the build's output, without your keys and passwords.

Once you've fixed the cause, choose **Try again**. It starts the build again with the same app version, since nothing was published. When the page has no explanation, it says which part failed, for example "The Android app couldn't be built.", and our team looks into it.

## What each explanation means

- **The build couldn't use your app's icon**: upload a 1024 × 1024 PNG without transparency on the **Branding** step.
- **Your google-services.json is for another Android package name**: download it again from Firebase for your app's package name and upload it on the **Publishing** step.
- **Your GoogleService-Info.plist is for another bundle ID**: download it again from Firebase for your app's bundle ID and upload it on the **Publishing** step.
- **The Android upload key couldn't be opened**: its password doesn't match. Upload the keystore with its passwords again on the **Publishing** step.
- **The iPhone app couldn't be signed**: check that the bundle ID exists in your Apple Developer account and that your App Store Connect key has the App Manager role.
- **Apple didn't accept your App Store Connect key**: create a new key with the App Manager role in App Store Connect › Users and Access › Integrations, and add it on the **Publishing** step.
- **Apple is waiting for you to accept an updated agreement**: accept it in App Store Connect › Business, or on developer.apple.com › Account.
- **The store already has this version**: start the build again with a higher app version.
- **Google Play refused the upload**: your service account can't release this app. In Play Console › Users and permissions, give it the Release apps permission for your app.
- **Google Play doesn't have your app yet**: create it in Play Console with your app's package name and upload the first version by hand (the App Bundle on Builds & downloads). After that, uploads are automatic.
- **Our build machine had a problem**: it wasn't your app. Start the build again; if it happens again, our team will look.

A store problem can also show on a build that is **Ready**: your files were made, but the upload to a store didn't work. Fix the cause, then start a new build.

## A build that stopped

A build usually takes 15 to 45 minutes. If it waits to start for more than a day, or reports nothing for three hours while building, the page says it's taking much longer than usual and has probably stopped. Our team is told. Choose **Try again** to start it again: the stopped build is closed, and nothing from it is published.

## When a connection fails

Your website or platform, your payment keys and your notification keys are checked every day. When one fails, you see a notice on your **Overview**, a notification in Yallapp Business and an email. Open **Integrations**, see what failed, fix it and choose **Test**. See [Integrations](/docs/integrations). If your app uses your own API and it failed its last check, **Builds & downloads** also says so, with a link to check it. If people don't get their sign-in codes, see [Sign-in codes don't arrive](/docs/sign-in-codes).

## When a store turns your app down

Before you send your app for review, look at **Ready to submit?** on the **Publishing** page: see [Ready to submit](/docs/ready-to-submit). If a store turns your app down anyway, see [If the store rejects your app](/docs/store-rejections).

---

Still stuck? Message us on WhatsApp with your app's name and the build number, and we'll look.
`,
  }),

  // -------------------------------------------------------------------------
  doc({
    slug: "my-own-api",
    key: "guide-custom-api",
    section: "For developers",
    title: "Connect your own API",
    description: "For developers: serve the Yallapp API from your own website, endpoint by endpoint, with examples and a checklist.",
    steps: false,
    body: DEVELOPER_GUIDE,
  }),
];

export function docBySlug(slug: string): DocDefault | undefined {
  return DOCS.find((d) => d.slug === slug);
}
