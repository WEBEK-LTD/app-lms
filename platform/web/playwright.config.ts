import { defineConfig, devices } from "@playwright/test";

/**
 * End-to-end tests against a production build (`npm run build` first) in
 * memory mode: no database, files in a temporary folder, emails in the log.
 */
const PORT = Number(process.env.E2E_PORT ?? 3210);
export const E2E = {
  baseURL: `http://localhost:${PORT}`,
  /** 231 Our reverse proxy's shared secret (TRUSTED_PROXY_SECRET), for tests/e2e/community-proxy.spec.ts. */
  proxySecret: "e2e-trusted-proxy-secret-0123456789abcdef",
  /** 231 The port of that spec's stand-in for the Apache proxy in front of community.yallapp.com.tr. */
  communityProxyPort: 3298,
  adminEmail: "admin@yallapp.test",
  /** A second super admin, so the specs stay under the sign-in limit per email. */
  settingsAdminEmail: "settings-admin@yallapp.test",
  /** Super admin of tests/e2e/listings-hosted.spec.ts (10.7). */
  listingsAdminEmail: "listings-admin@yallapp.test",
  /** Super admin of tests/e2e/pages.spec.ts (10.4 and 11.9). */
  pagesAdminEmail: "pages-admin@yallapp.test",
  /** The owner in tests/e2e/admin-team.spec.ts (roadmap 11.7). */
  teamAdminEmail: "team-owner@yallapp.test",
  /** The super admin of tests/e2e/admin-content.spec.ts (11.3, 11.4, 11.6, 11.8). */
  contentAdminEmail: "content-admin@yallapp.test",
  /** The super admin of tests/e2e/several-apps.spec.ts (roadmap 12). */
  appsAdminEmail: "apps-admin@yallapp.test",
  /** The super admin of tests/e2e/publishing.spec.ts (roadmap 14). */
  publishingAdminEmail: "publishing-admin@yallapp.test",
  /** The super admin of tests/e2e/plans-limits.spec.ts (roadmap 13). */
  plansAdminEmail: "plans-admin@yallapp.test",
  /** The super admin of tests/e2e/demo-apps.spec.ts (roadmap 16). */
  demosAdminEmail: "demos-admin@yallapp.test",
  /** The super admin of tests/e2e/clinic-hosted.spec.ts (roadmap 21). */
  clinicAdminEmail: "clinic-admin@yallapp.test",
  /** The super admin of tests/e2e/news-hosted.spec.ts (roadmap 23). */
  newsAdminEmail: "news-admin@yallapp.test",
  /** The super admin of tests/e2e/restaurant-hosted.spec.ts (roadmap 26). */
  restaurantAdminEmail: "restaurant-admin@yallapp.test",
  /** The super admin of tests/e2e/fitness-hosted.spec.ts (roadmap 27). */
  fitnessAdminEmail: "fitness-admin@yallapp.test",
  /** The super admin of tests/e2e/events-hosted.spec.ts (roadmap 28). */
  eventsAdminEmail: "events-admin@yallapp.test",
  /** The super admin of tests/e2e/donations-hosted.spec.ts (roadmap 29). */
  charityAdminEmail: "charity-admin@yallapp.test",
  /** Bearer token of the daily job, POST /api/internal/daily (13.4). */
  internalJobSecret: "e2e-internal-job-secret-0123456789abcdef",
  /** Emails the server would send, as JSON files (YALLAPP_MAIL_DIR, memory mode only). */
  mailDir: ".data/e2e-mail",
  adminPassword: "admin-password-for-e2e",
  pipelineToken: "pipeline-token-for-e2e-0123456789",
  filesSigningSecret: "e2e-files-signing-secret-0123456789abcdef",
  /** The hosted API sends sign-in codes here; tests/e2e/hosted-api.spec.ts listens. */
  otpWebhookPort: Number(process.env.E2E_OTP_PORT ?? 3299),
  otpWebhookSecret: "e2e-otp-webhook-secret",
  /** A fake iyzico for the payment page; tests/e2e/catalog.spec.ts runs it. */
  iyzicoPort: Number(process.env.E2E_IYZICO_PORT ?? 3298),
  /** 37 Fake Kashier and Fawaterk APIs; tests/e2e/egypt-payments.spec.ts runs them. */
  kashierPort: Number(process.env.E2E_KASHIER_PORT ?? 3297),
  fawaterkPort: Number(process.env.E2E_FAWATERK_PORT ?? 3296),
  /** 96.1 Fake Stripe and PayPal APIs; tests/e2e/stripe-paypal.spec.ts runs them. */
  stripePort: Number(process.env.E2E_STRIPE_PORT ?? 3292),
  paypalPort: Number(process.env.E2E_PAYPAL_PORT ?? 3291),
  /** The super admin of tests/e2e/egypt-payments.spec.ts (roadmap 37). */
  paymentsAdminEmail: "payments-admin@yallapp.test",
  /** 34 A client's own API that checks Yallapp's tokens; tests/e2e/yallapp-sign-in.spec.ts runs it. */
  clientApiPort: Number(process.env.E2E_CLIENT_API_PORT ?? 3295),
  /** The super admin of tests/e2e/yallapp-sign-in.spec.ts (roadmap 34). */
  signInAdminEmail: "signin-admin@yallapp.test",
  /** The super admin of tests/e2e/translations.spec.ts (roadmap 43). */
  translationsAdminEmail: "translations-admin@yallapp.test",
  /** The super admin of tests/e2e/analytics.spec.ts (roadmap 44). */
  analyticsAdminEmail: "analytics-admin@yallapp.test",
  /** The super admin of tests/e2e/links-crashes.spec.ts (roadmap 46). */
  linksAdminEmail: "links-admin@yallapp.test",
  /** The super admin of tests/e2e/yallapp-prices.spec.ts (roadmap 52). */
  pricesAdminEmail: "prices-admin@yallapp.test",
  /** The super admin of tests/e2e/refunds.spec.ts (roadmap 47). */
  refundsAdminEmail: "refunds-admin@yallapp.test",
  /** 47 A fake WordPress site that every license refresh goes to (LICENSE_REFRESH_TEST_URL); tests/e2e/refunds.spec.ts runs it. */
  wpRefreshPort: Number(process.env.E2E_WP_REFRESH_PORT ?? 3294),
  /** The super admin of tests/e2e/media.spec.ts (roadmap 51). */
  mediaAdminEmail: "media-admin@yallapp.test",
  /** The super admin of tests/e2e/site-languages.spec.ts (roadmap 55). */
  languagesAdminEmail: "languages-admin@yallapp.test",
  /** The super admin of tests/e2e/dashboard-bell.spec.ts (roadmap 57). */
  bellAdminEmail: "bell-admin@yallapp.test",
  /** The super admin of tests/e2e/dashboard-languages.spec.ts (roadmap 56). */
  dashboardLanguagesAdminEmail: "dashboard-languages-admin@yallapp.test",
  /** The super admin of tests/e2e/owner-api.spec.ts (roadmap 58). */
  ownerApiAdminEmail: "owner-api-admin@yallapp.test",
  /** The super admin of tests/e2e/team-members.spec.ts (roadmap 60). */
  teamMembersAdminEmail: "team-members-admin@yallapp.test",
  /** The super admin of tests/e2e/account-deletion.spec.ts (roadmap 66). */
  accountDeletionAdminEmail: "account-deletion-admin@yallapp.test",
  /** The super admin of tests/e2e/two-step.spec.ts (roadmap 70). */
  twoStepAdminEmail: "two-step-admin@yallapp.test",
  /** The super admin of tests/e2e/phase73.spec.ts (roadmap 73). */
  phase73AdminEmail: "phase73-admin@yallapp.test",
  /** The super admin of tests/e2e/chat.spec.ts (roadmap 77). */
  chatAdminEmail: "chat-admin@yallapp.test",
  /** The super admin of tests/e2e/admin-product.spec.ts (roadmap 78.2). */
  productAdminEmail: "product-admin@yallapp.test",
  /** The super admin of tests/e2e/admin-watching.spec.ts (roadmap 78.3). */
  watchingAdminEmail: "watching-admin@yallapp.test",
  isolationAdminEmail: "isolation-admin@yallapp.test",
  /** The super admin of tests/e2e/integrations.spec.ts (roadmap 80.1). */
  integrationsAdminEmail: "integrations-admin@yallapp.test",
  /** The super admin of tests/e2e/site-start.spec.ts (roadmap 81.3). */
  siteStartAdminEmail: "site-start-admin@yallapp.test",
  /** The super admin of tests/e2e/import.spec.ts (roadmap 81.4). */
  importAdminEmail: "import-admin@yallapp.test",
  /** The super admin of tests/e2e/live-editor.spec.ts (roadmap 82.1). */
  liveEditorAdminEmail: "live-editor-admin@yallapp.test",
  /**
   * The super admin of tests/e2e/starter-flow.spec.ts. The suite's other
   * specs sign in as adminEmail too, and one email gets 8 sign-ins every 15
   * minutes (RATE_LIMITS.signInEmail).
   */
  starterAdminEmail: "starter-admin@yallapp.test",
  /** 95.2 Admin › Invoices. */
  invoicesAdminEmail: "invoices-admin@yallapp.test",
  /** 96.1 Stripe and PayPal. */
  gatewaysAdminEmail: "gateways-admin@yallapp.test",
  /** The super admin of tests/e2e/connected-pay.spec.ts (roadmap 134). */
  connectedPayAdminEmail: "connected-pay-admin@yallapp.test",
  // 96.2 Bank transfer and the owner's own method.
  manualPayAdminEmail: "manual-pay-admin@yallapp.test",
  /** 100.7 The super admin of tests/e2e/in-app-purchases-own-api.spec.ts. */
  inAppAdminEmail: "in-app-admin@yallapp.test",
  /** 104 The super admin of tests/e2e/delivery-hosted.spec.ts. */
  deliveryAdminEmail: "delivery-admin@yallapp.test",
  /** 105.1 The super admin of tests/e2e/food-hosted.spec.ts. */
  foodAdminEmail: "food-admin@yallapp.test",
  /** 105.2 The super admin of tests/e2e/rides-hosted.spec.ts. */
  ridesAdminEmail: "rides-admin@yallapp.test",
  /** 105.3 The super admin of tests/e2e/teachers-hosted.spec.ts. */
  teachersAdminEmail: "teachers-admin@yallapp.test",
  /** 105.4 The super admin of tests/e2e/school-hosted.spec.ts. */
  schoolAdminEmail: "school-admin@yallapp.test",
  /** 113.6 The super admin of tests/e2e/school-messages.spec.ts. */
  schoolMessagesAdminEmail: "school-messages-admin@yallapp.test",
  /** 113.9 The super admin of tests/e2e/university.spec.ts. */
  universityAdminEmail: "university-admin@yallapp.test",
  taxiAdminEmail: "taxi-admin@yallapp.test",
  /** 126 The super admin of tests/e2e/travel-hosted.spec.ts. */
  travelAdminEmail: "travel-admin@yallapp.test",
  /** 110.2 The super admin of tests/e2e/samples.spec.ts. */
  samplesAdminEmail: "samples-admin@yallapp.test",
  /** 111 The super admin of tests/e2e/studio-setup.spec.ts. */
  studioSetupAdminEmail: "studio-setup-admin@yallapp.test",
  // 114 Email campaigns.
  mailAdminEmail: "mail-admin@yallapp.test",
  /** 132.110–132.115 The super admin of tests/e2e/admin-app-moves.spec.ts. */
  appMovesAdminEmail: "app-moves-admin@yallapp.test",
  /** 106 The super admin of tests/e2e/studio-market.spec.ts (the review queue). */
  marketAdminEmail: "market-admin@yallapp.test",
  /** 106.11 The super admin of tests/e2e/studio-market-money.spec.ts (the designers' payouts). */
  marketMoneyAdminEmail: "market-money-admin@yallapp.test",
  /** 106.13 The super admin of tests/e2e/studio-market-public.spec.ts (the review queue). */
  marketPublicAdminEmail: "market-public-admin@yallapp.test",
  /** 106.14 The super admin of tests/e2e/studio-market-designer-page.spec.ts (the designers' photos and lines, ratings, locks). */
  designerPageAdminEmail: "designer-page-admin@yallapp.test",
  /** 218 The super admin of tests/e2e/studio-market-house-photo.spec.ts (Yallapp's own designer page). */
  housePhotoAdminEmail: "house-photo-admin@yallapp.test",
  /** 231 Super admins linked to a community member, who then runs the community (lib/community/staff.ts): one per spec, as a Yallapp account links to one member. */
  communityQaAdminEmail: "community-qa-admin@yallapp.test",
  communityJourneyAdminEmail: "community-journey-admin@yallapp.test",
  /** 231 The Yallapp admin whose linked community member runs Yallapp Community in tests/e2e/community-site.spec.ts. */
  communitySiteAdminEmail: "community-site-admin@yallapp.test",
  /** 231 Signs in to the admin, works in a client's account and opens the link page (community-link-account.spec.ts). */
  communityLinkAdminEmail: "community-link-admin@yallapp.test",
  communityStarterAdminEmail: "community-starter-admin@yallapp.test",
  /** 106.11 Days the payouts' clock runs ahead (STUDIO_MARKET_PAYOUT_TEST_DAYS): a sale paid during the run is before a 1st's cut-off. */
  payoutTestDays: 31,
  /** 133 The super admin of tests/e2e/plans-addons.spec.ts. */
  plansAddonsAdminEmail: "plans-addons-admin@yallapp.test",
  // 238 Yalla LMS & theme sold on their own.
  yallaSellAdminEmail: "yalla-sell-admin@yallapp.test",
  /** The super admin of tests/e2e/phase251-licences.spec.ts (roadmap 251). */
  licencesAdminEmail: "licences-admin@yallapp.test",
  /** The super admin of tests/e2e/phase252-contracts.spec.ts (roadmap 252). */
  contractsAdminEmail: "contracts-admin@yallapp.test",
  /** The super admin of tests/e2e/phase254-auto-contracts.spec.ts (roadmap 254). */
  contractsAutoAdminEmail: "contracts-auto-admin@yallapp.test",
  // 255 Admin › Custom apps
  customAppsAdminEmail: "custom-apps-admin@yallapp.test",
  customAppStudioAdminEmail: "custom-app-studio-admin@yallapp.test",
  /** 269 The super admin of tests/e2e/phase269-seo.spec.ts (Admin › SEO). */
  seoAdminEmail: "seo-admin@yallapp.test",
  /** The super admin of tests/e2e/phase281-site-editor.spec.ts (281). */
  siteEditorAdminEmail: "site-editor-admin@yallapp.test",
  /** 92 The super admin of tests/e2e/agencies.spec.ts (making an agency, its clients and ending it). */
  agenciesAdminEmail: "agencies-admin@yallapp.test",
  /** 290 The super admin of tests/e2e/phase290-cards.spec.ts (the business cards an NFC card opens). */
  cardsAdminEmail: "cards-admin@yallapp.test",
  /** 253 The super admin of tests/e2e/new-year.spec.ts (the New Year offer on Studio Business). */
  newYearAdminEmail: "new-year-admin@yallapp.test",
  /** The super admin of tests/e2e/admin-command-centre.spec.ts (Admin › Clients, the search palette, a client's and an app's pages). */
  commandCentreAdminEmail: "command-centre-admin@yallapp.test",
  /** 139 The super admin of tests/e2e/auto-screenshots.spec.ts. */
  autoShotsAdminEmail: "auto-shots-admin@yallapp.test",
  /** 172 The super admin of tests/e2e/legal-updates.spec.ts (a saved legal page and the default's changes). */
  legalUpdatesAdminEmail: "legal-updates-admin@yallapp.test",
  /** 152 The super admin of tests/e2e/bouquet-links.spec.ts. */
  bouquetAdminEmail: "bouquet-admin@yallapp.test",
  /** 135 The super admin of tests/e2e/world-currencies.spec.ts (Settings › Currencies). */
  currenciesAdminEmail: "currencies-admin@yallapp.test",
  /** 136 The super admin of tests/e2e/yallapp-firebase.spec.ts (Settings › Yallapp Firebase projects). */
  firebaseAdminEmail: "firebase-admin@yallapp.test",
  /** 146 The super admin of tests/e2e/pricing-studio.spec.ts (the app and Studio side by side). */
  pricingAdminEmail: "pricing-admin@yallapp.test",
  /** 157 The super admin of tests/e2e/app-categories.spec.ts (the template's categories in the app). */
  categoriesAdminEmail: "categories-admin@yallapp.test",
  /** 159 The super admin of tests/e2e/studio-auto-size.spec.ts (sizes automatic, by hand when asked). */
  autoSizeAdminEmail: "auto-size-admin@yallapp.test",
  /** 164 The super admin of tests/e2e/empty-lists.spec.ts. */
  emptyListsAdminEmail: "empty-lists-admin@yallapp.test",
  /** 165 The super admin of tests/e2e/dashboard-stories.spec.ts (Dashboard › Stories). */
  storiesAdminEmail: "stories-admin@yallapp.test",
  /** 168 The super admin of tests/e2e/gift-checkout.spec.ts (the gift checkout end to end). */
  giftCheckoutAdminEmail: "gift-checkout-admin@yallapp.test",
  /** 156 The super admin of tests/e2e/studio-publish.spec.ts. */
  studioPublishAdminEmail: "studio-publish-admin@yallapp.test",
  /** 170 The super admin of tests/e2e/pay-in-app.spec.ts (paying in the app in the phone's browser sheet). */
  payInAppAdminEmail: "pay-in-app-admin@yallapp.test",
  /** 174 The super admin of tests/e2e/studio-qa-174.spec.ts (Studio's QA on Leqaa's flower shop). */
  studioQaAdminEmail: "studio-qa-admin@yallapp.test",
  /** The super admin of tests/e2e/education-templates.spec.ts (roadmap 179). */
  educationAdminEmail: "education-admin@yallapp.test",
  /** 180 The super admin of tests/e2e/travel-bookings-qa.spec.ts (Safra from Studio, booked as a customer). */
  travelQaAdminEmail: "travel-qa-admin@yallapp.test",
  /** 115.23 The super admin of tests/e2e/market-dish-choices.spec.ts. */
  marketChoicesAdminEmail: "market-choices-admin@yallapp.test",
  /** 289.14 The super admin of tests/e2e/store-offers.spec.ts (Store › Offers and the cart). */
  offersAdminEmail: "offers-admin@yallapp.test",
  /** 289.17 The super admin of tests/e2e/store-lives.spec.ts (Store › Live and the app's live). */
  livesAdminEmail: "lives-admin@yallapp.test",
  /** 289.16 The super admin of tests/e2e/store-groups.spec.ts (Store › Group deals and the app's product). */
  groupsAdminEmail: "groups-admin@yallapp.test",
  /** 291.12 The super admin of tests/e2e/yallapp-renewals.spec.ts (Yallapp's own Stripe and PayPal). */
  renewalsAdminEmail: "renewals-admin@yallapp.test",
  /** 297.2 The super admin of tests/e2e/missing-pages.spec.ts (addresses that aren't there, in the admin too). */
  missingPagesAdminEmail: "missing-pages-admin@yallapp.test",
  /** The super admin of tests/e2e/admin-analytics.spec.ts (roadmap 300). */
  visitsAdminEmail: "visits-admin@yallapp.test",
  /** 136 A fake of Google's APIs for Yallapp's Firebase (GOOGLE_API_TEST_URL); tests/e2e/yallapp-firebase.spec.ts runs it. */
  googlePort: Number(process.env.E2E_GOOGLE_PORT ?? 3286),
  /** 136 Yallapp's Firebase, set up for the whole suite: with no project in the pool, no app is offered it or put in it. */
  wifProvider: "projects/123456789012/locations/global/workloadIdentityPools/yallapp-platform/providers/platform",
  pushAccount: "yallapp-push-sender@yallapp-firebase.iam.gserviceaccount.com",
  appsAccount: "yallapp-firebase-apps@yallapp-firebase.iam.gserviceaccount.com",
  /** 135.6 A fake source of the day's exchange rates (EXCHANGE_RATES_URL); tests/e2e/world-currencies.spec.ts runs it. */
  ratesPort: Number(process.env.E2E_RATES_PORT ?? 3288),
  /** 81.3 A fake website every site scan (and 81.4 every import link and picture) reads (SITE_SCAN_TEST_URL); tests/e2e/site-start.spec.ts and import.spec.ts run it. */
  siteScanPort: Number(process.env.E2E_SITE_SCAN_PORT ?? 3293),
  /** 97.1 A fake github.com/google/fonts the font files are copied from (GOOGLE_FONTS_TEST_URL); tests/e2e/pages.spec.ts runs it. */
  googleFontsPort: Number(process.env.E2E_GOOGLE_FONTS_PORT ?? 3290),
  /** 97.4 A fake Figma API, its rendered pictures on the same address (FIGMA_API_TEST_URL); tests/e2e/pages.spec.ts runs it. */
  figmaPort: Number(process.env.E2E_FIGMA_PORT ?? 3289),
  /** 58 Pushes to the owners' phones, as JSON files (YALLAPP_OWNER_PUSH_DIR, never on Netlify). */
  ownerPushDir: ".data/e2e-owner-push",
  /** SIGNING_SECRET below: the analytics spec makes the app's analytics key with it, as the build config would. */
  signingSecret: "e2e-signing-secret-0123456789abcdef0123456789",
};

export default defineConfig({
  testDir: "tests/e2e",
  globalSetup: "./tests/e2e/global-setup.ts",
  fullyParallel: false,
  workers: 1,
  forbidOnly: Boolean(process.env.CI),
  // The client journey is serial and the memory store keeps state, so a retry would start from a used state.
  retries: 0,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  timeout: 60_000,
  use: {
    baseURL: E2E.baseURL,
    trace: "retain-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    // Playwright's requests keep their connections open between calls; Node closes an idle one
    // after 5 s, and a call made just then ends in "socket hang up" or ECONNRESET. The test server
    // keeps them for 10 minutes instead.
    command: `npx next start -p ${PORT} --keepAliveTimeout 600000`,
    url: `${E2E.baseURL}/api/health`,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
    stdout: "ignore",
    stderr: "pipe",
    env: {
      NODE_ENV: "production",
      APP_URL: E2E.baseURL,
      // 323 The regular editor as its customers have it; the tests of the site closed to new ones turn it off themselves (Admin › Plans).
      REGULAR_EDITOR: "open",
      // E2E_DATABASE_URL runs the suite against a MySQL or MariaDB database (migrations applied first).
      ...(process.env.E2E_DATABASE_URL
        ? // One server answers every test's requests on one connection: no limit on the queries waiting for it.
          { YALLAPP_DATA: "mysql", DATABASE_URL: process.env.E2E_DATABASE_URL, DATABASE_SSL: "disabled", DATABASE_QUEUE_LIMIT: "0" }
        : { YALLAPP_DATA: "memory" }),
      YALLAPP_BLOBS: "fs",
      YALLAPP_BLOBS_DIR: ".data/e2e-blobs",
      // 51 The Media library's files, served by the platform's own /media gate.
      YALLAPP_MEDIA: "fs",
      YALLAPP_MEDIA_DIR: ".data/e2e-media",
      YALLAPP_MAIL_DIR: E2E.mailDir,
      // 231 The community's website as the e2e serves it (/community on this host): "Continue with Yallapp" comes back here.
      COMMUNITY_SITE_URL: `${E2E.baseURL}/community`,
      YALLAPP_OWNER_PUSH_DIR: E2E.ownerPushDir,
      SUPER_ADMIN_EMAILS: `${E2E.adminEmail},${E2E.settingsAdminEmail},${E2E.listingsAdminEmail},${E2E.pagesAdminEmail},${E2E.teamAdminEmail},${E2E.contentAdminEmail},${E2E.appsAdminEmail},${E2E.publishingAdminEmail},${E2E.plansAdminEmail},${E2E.demosAdminEmail},${E2E.clinicAdminEmail},${E2E.newsAdminEmail},${E2E.restaurantAdminEmail},${E2E.fitnessAdminEmail},${E2E.eventsAdminEmail},${E2E.charityAdminEmail},${E2E.paymentsAdminEmail},${E2E.signInAdminEmail},${E2E.translationsAdminEmail},${E2E.analyticsAdminEmail},${E2E.linksAdminEmail},${E2E.pricesAdminEmail},${E2E.refundsAdminEmail},${E2E.mediaAdminEmail},${E2E.languagesAdminEmail},${E2E.bellAdminEmail},${E2E.dashboardLanguagesAdminEmail},${E2E.ownerApiAdminEmail},${E2E.teamMembersAdminEmail},${E2E.accountDeletionAdminEmail},${E2E.twoStepAdminEmail},${E2E.phase73AdminEmail},${E2E.chatAdminEmail},${E2E.productAdminEmail},${E2E.watchingAdminEmail},${E2E.isolationAdminEmail},${E2E.integrationsAdminEmail},${E2E.siteStartAdminEmail},${E2E.importAdminEmail},${E2E.liveEditorAdminEmail},${E2E.starterAdminEmail},${E2E.invoicesAdminEmail},${E2E.gatewaysAdminEmail},${E2E.connectedPayAdminEmail},${E2E.manualPayAdminEmail},${E2E.inAppAdminEmail},${E2E.deliveryAdminEmail},${E2E.foodAdminEmail},${E2E.ridesAdminEmail},${E2E.teachersAdminEmail},${E2E.schoolAdminEmail},${E2E.universityAdminEmail},${E2E.schoolMessagesAdminEmail},${E2E.taxiAdminEmail},${E2E.travelAdminEmail},${E2E.samplesAdminEmail},${E2E.studioSetupAdminEmail},${E2E.mailAdminEmail},${E2E.marketAdminEmail},${E2E.marketMoneyAdminEmail},${E2E.appMovesAdminEmail},${E2E.plansAddonsAdminEmail},${E2E.currenciesAdminEmail},${E2E.firebaseAdminEmail},${E2E.autoShotsAdminEmail},${E2E.pricingAdminEmail},${E2E.bouquetAdminEmail},${E2E.categoriesAdminEmail},${E2E.autoSizeAdminEmail},${E2E.emptyListsAdminEmail},${E2E.storiesAdminEmail},${E2E.giftCheckoutAdminEmail},${E2E.legalUpdatesAdminEmail},${E2E.studioPublishAdminEmail},${E2E.payInAppAdminEmail},${E2E.studioQaAdminEmail},${E2E.marketPublicAdminEmail},${E2E.educationAdminEmail},${E2E.travelQaAdminEmail},${E2E.marketChoicesAdminEmail},${E2E.designerPageAdminEmail},${E2E.housePhotoAdminEmail},${E2E.communityQaAdminEmail},${E2E.communityJourneyAdminEmail},${E2E.communitySiteAdminEmail},${E2E.communityLinkAdminEmail},${E2E.communityStarterAdminEmail},${E2E.yallaSellAdminEmail},${E2E.commandCentreAdminEmail},${E2E.licencesAdminEmail},${E2E.contractsAdminEmail},${E2E.newYearAdminEmail},${E2E.contractsAutoAdminEmail},${E2E.customAppsAdminEmail},${E2E.customAppStudioAdminEmail},${E2E.seoAdminEmail},${E2E.siteEditorAdminEmail},${E2E.agenciesAdminEmail},${E2E.offersAdminEmail},${E2E.groupsAdminEmail},${E2E.livesAdminEmail},${E2E.cardsAdminEmail},${E2E.renewalsAdminEmail},${E2E.missingPagesAdminEmail},${E2E.visitsAdminEmail}`,
      YALLAPP_SEED_ADMIN_PASSWORD: E2E.adminPassword,
      SESSION_SECRET: "e2e-session-secret-0123456789abcdef0123456789",
      TRUSTED_PROXY_SECRET: E2E.proxySecret,
      // 92.9 The agencies' ready addresses (name.clients.e2e.test), reached in the e2e through the proxy's headers.
      AGENCY_ADDRESS_DOMAIN: "clients.e2e.test",
      SIGNING_SECRET: E2E.signingSecret,
      ENCRYPTION_KEY: "1".repeat(64),
      BUILD_PIPELINE_TOKEN: E2E.pipelineToken,
      INTERNAL_JOB_SECRET: E2E.internalJobSecret,
      FILES_SIGNING_SECRET: E2E.filesSigningSecret,
      OTP_SENDER: "webhook",
      OTP_WEBHOOK_URL: `http://localhost:${E2E.otpWebhookPort}/otp`,
      OTP_WEBHOOK_SECRET: E2E.otpWebhookSecret,
      IYZICO_API_URL: `http://localhost:${E2E.iyzicoPort}`,
      KASHIER_API_URL: `http://localhost:${E2E.kashierPort}`,
      FAWATERK_API_URL: `http://localhost:${E2E.fawaterkPort}`,
      STRIPE_API_URL: `http://localhost:${E2E.stripePort}`,
      // 144 The fake Stripe.js that mounts the embedded card form (tests/e2e/fake-stripe-paypal-servers.ts).
      STRIPE_JS_URL: `http://localhost:${E2E.stripePort}/v3/`,
      PAYPAL_API_URL: `http://localhost:${E2E.paypalPort}`,
      LICENSE_REFRESH_TEST_URL: `http://localhost:${E2E.wpRefreshPort}`,
      // 80.2 The tests' websites are made up: no daily checks of the apps' connections.
      INTEGRATION_CHECKS: "off",
      SITE_SCAN_TEST_URL: `http://localhost:${E2E.siteScanPort}`,
      GOOGLE_FONTS_TEST_URL: `http://localhost:${E2E.googleFontsPort}`,
      FIGMA_API_TEST_URL: `http://localhost:${E2E.figmaPort}`,
      // 135.6 The day's rates from a fake source, never the real one.
      EXCHANGE_RATES_URL: `http://localhost:${E2E.ratesPort}/v6/latest/USD`,
      // 136 Yallapp's Firebase: Google is a fake (tests/e2e/fake-google.ts), and the settings aren't secrets.
      GOOGLE_WIF_PROVIDER: E2E.wifProvider,
      GOOGLE_PUSH_SERVICE_ACCOUNT: E2E.pushAccount,
      GOOGLE_FIREBASE_APPS_SERVICE_ACCOUNT: E2E.appsAccount,
      GOOGLE_API_TEST_URL: `http://localhost:${E2E.googlePort}`,
      // 106.11 Studio Market's payouts on the 1st: their clock a month ahead, so a sale made in a test is due (refused on Netlify).
      STUDIO_MARKET_PAYOUT_TEST_DAYS: String(E2E.payoutTestDays),
      // 254 Automatic contracts at once after a payment (no wait for changes in a row).
      CONTRACT_SYNC_DEBOUNCE_MINUTES: "0",
    },
  },
});
