import type { DataStore } from "../data/store";
import type { App, Build, BuildHead, BuildVariant, Client, License } from "../data/types";
import { currentPlanId } from "../billing/plan-change";
import { effectivePlans } from "../entitlements";
import { accountsOfApps } from "../jobs/accounts";
import { appIsActive } from "../license/status";
import { bumpPatch } from "../semver";
import type { PreflightDeps } from "./preflight";
import { buildOnly, isInProgress } from "./view";

/**
 * 138 Yallapp's own app updates reach every client's app by themselves.
 *
 * `CLIENT_APP_RELEASE` is the release of the client app's code (mobile/)
 * that clients' apps should be on. Bump it, in the same change, when a
 * change to mobile/ should reach the stores: once the platform runs with
 * the new number, the frequent job gives each active app whose last
 * successful build was made with an older release a new build, a few an
 * hour (`APP_RELEASE_BUILDS_PER_HOUR`: the iPhone builds use paid macOS
 * minutes). Each build goes to the stores as any other: Google Play's
 * production, and App Review on the App Store (lib/publishing/app-review-submit.ts).
 *
 * The release is kept on each build (`release.appRelease`), not in the
 * build config: the app's build config is checked key by key by mobile/'s
 * tool, and nothing in the app changes with the number itself.
 */
export const CLIENT_APP_RELEASE = 21;
/*
 * The releases:
 * 1  Builds before Phase 138.
 * 2  132.187 An order shipped in the dashboard shows as shipped in the app
 *    (#427), and 136 the iPhone's push token sent straight to Apple with
 *    the client's APNs key: the app sends its APNs token (#433).
 * 3  141 The keyboard opens only when asked: a screen, sheet or dialog
 *    opening over a text field, or another tab, closes it, so it doesn't
 *    open again by itself on the way back; a drag that scrolls closes it;
 *    and 143 the premium sign-in's buttons in the app's main colour (not
 *    the second colour's gold).
 * 4  145 The app audit: what the owner publishes shows when the app comes
 *    back on screen (not only after it's started again); a page around a
 *    tab's screen is the tab's (a shop's bouquets, not "Courses"); Studio's
 *    bag, buttons and lists as set; controls that did nothing do what they
 *    show; delivery days in the shop's time; and pictures faster.
 * 5  147 A search opens with its keyboard closed (Leqaa's and Kech Flora's
 *    Bouquets tab brought it up by itself): it comes up only on a tap.
 * 6  149 Prices in the customer's currency, per app: with
 *    the owner's switch off the app hides Settings › Currency and sends no
 *    `X-Currency`; with the owner's list, the picker shows only those and
 *    a region's currency outside it isn't sent.
 * 7  152 Our bouquet's chips and button open the product the owner links:
 *    a store's product link with no product chosen opens the shop, and so
 *    does one whose product the shop no longer has (in place of "not
 *    found").
 * 8  163 Studio pages on a Samsung's settings (larger text, display zoom,
 *    its navigation bar): Arabic text never under a 1.5 line, so its
 *    letters don't draw over the next card; a cover grows with what is on
 *    it; a row's last text that shows something gives way; a
 *    testimonial's quote mark isn't cut; the flash sale's title wraps; the
 *    folding header no longer redraws during layout.
 * 9  The urgent app fixes, in one release: 157 a template's rings, chips
 *    and tiles of the shop's categories open the shop filtered to the
 *    category they show (`Action.category_id`); 158 every page scrolls to
 *    its end, above a tab bar floating over it and the phone's own bar;
 *    159 a cover's top bar at its automatic size: across the cover, its
 *    wordmark between the buttons, unless sized by hand in Studio (Kech
 *    Flora's bag at the edge); a round button without words says what it
 *    opens to a screen reader; 160 sign-in as the owner's ways say (a code
 *    every time, or the password), and Forgot password for the way in use;
 *    161 the whole app in the customer's currency, and a story's Open opens
 *    its link or the shop, never nothing; 162 Build your bouquet (`flow:
 *    bouquet`): the flowers by the stem, the wrap and the card, one bouquet
 *    in the cart; 163.11–163.12 occasion ring names and Kech Flora's
 *    price-list names show whole at large text sizes; 164 a list's title
 *    hides with its list; 165 Dashboard › Stories: the story viewer shows
 *    each story's small line, title, line, button words and video, and a
 *    story's button opens the shop on its category (`Action.category_id`);
 *    older apps show the ring's name, Open and the photo, and open the
 *    shop; 167 Sign out always there for a signed-in person; 168 the gift
 *    checkout end to end: shipping kept while the day waits, the breakdown
 *    in the customer's language, no city asked twice, the owner's pin,
 *    sized products on a flash sale, the sale's own name, a step bar that
 *    keeps up and fits short screens, and a readable night price; 169 words
 *    that fit the app's kind (a shop's notifications, not lessons), Turkish
 *    capitals with their dotted İ, and the gift card's ready messages in
 *    the customer's language; 171 a tab of the orders, notifications,
 *    settings, chat or teachers shows its screen in its place, the bar
 *    under it, and a journey that follows the person's order shows nothing
 *    without one; and 173 an order's screen shows its delivery day and
 *    time, the recipient and address, the card message and sender, and
 *    lines that add up to the total (subtotal, coupon, delivery, time fee).
 * 10 170 paying in the app in the phone's browser sheet: Yallapp's payment
 *    page opens in SFSafariViewController on iPhone and Chrome Custom Tabs
 *    on Android, so Apple Pay and Google Pay show, and comes back to the
 *    app on its own address (`yallapp-<app id>://app/pay-return`), the
 *    order read from `/pay/<token>/status`; a shop's own website checkout,
 *    donations and the preview keep the web view; 174 a column left on
 *    Auto inside a row is drawn as on Studio's canvas, not dropping the
 *    whole row (Leqaa's "Collections" heading and its "Shop all"); and
 *    163.13 Build your bouquet checked at 130% and 150% text (a test; the
 *    app's fix is 163.2's).
 * 11 188 Stripe's PaymentSheet in the app: the payment page stays in the
 *    app's web view (186), and a Stripe payment there is taken by Stripe's
 *    native bottom sheet, with the card, Google Pay on Android and Apple
 *    Pay on iPhone (with the owner's Apple Pay merchant ID); the app reads
 *    `/pay/<token>/status` before it opens the order. 170's browser sheet
 *    is dormant. The preview keeps Stripe's form in the page.
 * 12 Held by the release 12 integration (wip-urgent-apps-3): the templates
 *    walked through by hand (176–181, 115.21–115.23).
 * 13 193 Add to cart under every product's card on Leqaa's looks (a store
 *    on the gift checkout, Kech Flora's too): the shop's grid, the home's
 *    rows, a product's "You may also like" and every Studio list of
 *    products; one with nothing to choose goes straight in the cart ("Added
 *    to cart", the way to it), one with sizes or options opens its page,
 *    out of stock the button is off.
 * 14 197 "Added to cart" goes away by itself, as any message: with its View
 *    cart it stayed on the screen until the customer closed it (a product's
 *    page, Add to cart under a card, and a class's "See plans").
 * 15 The templates walked through by hand (the release 12 integration),
 *    in one release: 115.21–115.23 a marketplace dish's choices picked
 *    before it goes in the basket and shown in the basket, the checkout
 *    and the order, and the marketplace's notifications opening their
 *    screens; 177 in a Zad
 *    project the Cart, Orders and Account tabs open their own screens, the
 *    vendor page's aisles, search, share and heart work, a line on sale
 *    shows its old price, the delivery address chosen on the map, one big
 *    word ("15%") shrinks at a larger text size, a slider of words grows
 *    with it (kept as it was while off the screen, 177.17), and the
 *    Material Symbols are rounded; 178 the drivers' app preview reads its
 *    role, My rides and the drivers' lists end above a floating bar, the
 *    glass bar fits at 1.3, Lamha's cream headers show their buttons, and
 *    the ride card and map follow a ride on its way; 179 the academy's and
 *    the school's tabs end above the floating tab bars, and a row of
 *    buttons wraps at a large text; 180 a stays booking without an old
 *    flight, Track on the flights found, the real estate office's pushes
 *    opening their screens, the bookings' states, property types and
 *    flight amenities in the app's words, Arabic digits in the price filter
 *    and donations, and the flights' arrows right to left; and 181 a quick
 *    fling ends at the page's end under a folding header, and Settings'
 *    plain choice sheet scrolls to its last choice (158.3, 158.8); with
 *    200.3, a forgotten password's email code asked for as one, so its
 *    email is worded for a new password. 176 has no app change.
 * 16 258 Bedo Pro's template, its new looks for every app: the student's
 *    cards on a plate (`learning` style `panel`, its kicker, button and
 *    colours the owner's) and the live class as a ticket; sign-in's `band`
 *    (fields as lines, the button in the second colour); the `ledger` tab
 *    bar (a short line in its own colour); the `masthead` header (the date
 *    over a greeting, folding into the logo and the name); the
 *    arrow_outward icon.
 * 17 258 B Bedo Pro's course screens, for every app: the `band` header (a
 *    title band); the catalog and My courses as a contact sheet; the course
 *    page's `sheet` hero; flat course buttons; course summaries and list
 *    entries with their categories, a short line and whether the student is
 *    enrolled (the `tag`, `enrolled` and `line` binds); a look's own day
 *    colours (`light_background`, `light_surface`, `light_link`).
 * 18 258 C The `band` system look (the account's, settings' and
 *    notifications' title band) and the `ledger` account top (the card with
 *    the initials, the academy's name, the email and a pencil, and the
 *    courses in progress and certificates under it); the account menu's
 *    groups (`section`) on tiles (`list: tiles`) and its new entries (Edit
 *    profile, the password, the devices, the language, the appearance);
 *    Settings as picture cards (`settings`); the notifications under New and
 *    Earlier (`looks.notifications`); the academy's search page with words
 *    to try (`search`); the lesson's picture with a large play button until
 *    it plays (`courses.lesson.start` `poster`), the ledger lesson's quieter
 *    headings.
 * 19 259 The store reviewers' button on the sign-in screen (`Sign in as
 *    reviewer`, `POST /auth/review`): shown only while Yallapp's team has
 *    reviewer sign-in on for the phone's platform and the build, one tap
 *    signs in the store review account with no number and no code; and
 *    Bedo Pro's leftovers (#595): an exam inside its lesson, the course
 *    sheet with its details only, and no currency picker for an academy
 *    that sells nothing in the app.
 * 20 271 A link opened inside the app shows only the close button above the
 *    page.
 * 21 309 An exam on another site, in a frame inside a lesson, scrolls to its
 *    end (it was cut after its second answer). With it, what was ready
 *    since 20: 263 no black screen when a protected lesson opens on an
 *    iPhone; 289 the shops' boutiques, offers, spin wheel, group buying and
 *    live shopping; 295 every template's pages readable on dark cards and
 *    the prices' signs on their own side in Arabic; 304 and 307 the app in
 *    French, German, Spanish, Hindi, Urdu, Russian, Ukrainian, Chinese,
 *    Korean and Japanese, for the owners who offer them, with the language
 *    button.
 */

/** Builds made before 138 count as this release, so shipping 138 rebuilds nothing by itself. */
const BEFORE_RELEASES = 1;

/** How many apps get a build for a new Yallapp release each hour, at most. */
export const APP_RELEASE_BUILDS_PER_HOUR = 4;

/** A build that couldn't be queued (a check failed, sample entries) is tried again after this long. */
export const APP_RELEASE_RETRY_HOURS = 24;

const HOUR = 3_600_000;

/** The Yallapp app release a build was made with. */
export function appReleaseOf(build: Pick<Build, "release">): number {
  const release = build.release?.appRelease;
  return typeof release === "number" && Number.isFinite(release) ? release : BEFORE_RELEASES;
}

/** Whether a build was made with an older Yallapp app release than the current one. */
export function behindAppRelease(build: Pick<Build, "release">, current = CLIENT_APP_RELEASE): boolean {
  return appReleaseOf(build) < current;
}

export interface AppReleaseDeps {
  store: DataStore;
  now: Date;
  assetUrl: (id: string) => string;
  preflight?: PreflightDeps;
  /** Starts the pipeline once when something was queued. */
  start: () => Promise<unknown>;
  /** Tests: another release or rate. */
  release?: number;
  perHour?: number;
  /** The queueing itself (lib/app/setup.ts queueBuild with `cause: "app_release"`), passed in to keep this module light. */
  queue: (input: { client: Client; app: App; license: License; variant: BuildVariant; versionName: string; appRelease: number }) => Promise<{ ok: boolean }>;
}

export interface AppReleaseReport {
  /** Builds queued for the new release now. */
  queued: number;
  /** Apps still behind, waiting for the next hours. */
  waiting: number;
  /** Builds that couldn't be queued (tried again in a day). */
  refused: number;
}

/** How many builds were queued for a Yallapp release in the last hour. */
async function queuedLastHour(store: DataStore, now: Date): Promise<number> {
  const recent = await store.listBuilds({ limit: 200, newestFirst: true });
  return recent.filter((b) => b.release?.cause === "app_release" && now.getTime() - b.createdAt.getTime() < HOUR).length;
}

const VARIANTS: readonly BuildVariant[] = ["app", "courier", "vendor", "staff"];

/** How many of each app's newest builds are looked at. */
const NEWEST_BUILDS = 20;

/**
 * The frequent job: a few apps a run, until every active app that built
 * successfully before is on the current release. Only apps whose client is
 * active, whose license runs and whose last successful build is older; never
 * while a build of the app is running; demo apps never.
 */
export async function runAppReleaseBuilds(deps: AppReleaseDeps): Promise<AppReleaseReport> {
  const { store, now } = deps;
  const current = deps.release ?? CLIENT_APP_RELEASE;
  const report: AppReleaseReport = { queued: 0, waiting: 0, refused: 0 };
  let room = (deps.perHour ?? APP_RELEASE_BUILDS_PER_HOUR) - (await queuedLastHour(store, now));
  const plans = await effectivePlans(store);
  // 274 Every app's account and license in two reads, 274.6 and their newest builds in one: five reads an app every five minutes.
  const apps = (await store.listApps()).filter((app) => !app.deletedAt && !app.demo);
  const accountOf = await accountsOfApps(store, apps);
  const active = apps.flatMap((app) => {
    const { client, license } = accountOf(app);
    return client && license && appIsActive(license, client, now) && plans[currentPlanId(license, now)] ? [{ app, client, license }] : [];
  });
  const buildsOf = new Map<string, BuildHead[]>();
  for (const build of await store.listNewestBuilds(active.map(({ app }) => app.id), NEWEST_BUILDS)) {
    const list = buildsOf.get(build.appId);
    if (list) list.push(build);
    else buildsOf.set(build.appId, [build]);
  }
  for (const { app, client, license } of active) {
    const all = buildsOf.get(app.id) ?? [];
    // One build at a time for the app, whichever of its apps.
    if (isInProgress(all[0] ?? null, now)) {
      report.waiting += 1;
      continue;
    }
    for (const variant of VARIANTS) {
      const builds = all.filter((b) => b.variant === variant);
      const newest = builds[0];
      // 142 The newest build of both apps decides: one started for a single platform left the other on its release.
      const both = builds.find((b) => !buildOnly(b)) ?? newest;
      // Only apps (and their second apps) that built successfully before, whose newest build is on an older release.
      if (!newest || !both || !builds.some((b) => b.status === "ready") || !behindAppRelease(both, current)) continue;
      const tried = newest.release?.appReleaseTried;
      if (tried && tried.release === current && now.getTime() - Date.parse(tried.at) < APP_RELEASE_RETRY_HOURS * HOUR) continue;
      // 274.6 Asked again just before: the owner may have started one since the read above.
      if (room <= 0 || isInProgress((await store.listBuildsByApp(app.id, 1, "all"))[0] ?? null, now)) {
        report.waiting += 1;
        break;
      }
      const result = await deps.queue({ client, app, license, variant, versionName: appReleaseVersion(newest), appRelease: current });
      if (result.ok) {
        report.queued += 1;
        room -= 1;
      } else {
        report.refused += 1;
        // Kept on the build it would have followed, so it isn't tried every five minutes.
        await store.updateBuild(newest.id, { release: { ...(newest.release ?? { androidRollout: null, iosPhased: false }), appReleaseTried: { release: current, at: now.toISOString() } } }, now);
      }
      // One build per app a run: the next of its apps waits for this one.
      break;
    }
  }
  if (report.queued > 0) await deps.start();
  return report;
}

/** The version a Yallapp-release build gets: the last one's patch up. */
export function appReleaseVersion(last: Pick<Build, "versionName">): string {
  return bumpPatch(last.versionName);
}
