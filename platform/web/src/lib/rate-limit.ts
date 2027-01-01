import type { DataStore } from "./data/store";

export interface RateLimitRule {
  /** Bucket name prefix, e.g. "sign-in:ip". */
  name: string;
  limit: number;
  windowSeconds: number;
}

export interface RateLimitResult {
  allowed: boolean;
  hits: number;
  limit: number;
  /** Seconds until the current window ends. */
  retryAfter: number;
}

function windowOf(rule: RateLimitRule, subject: string, now: Date): { bucket: string; windowStart: number; windowMs: number } {
  const windowMs = rule.windowSeconds * 1000;
  const windowStart = Math.floor(now.getTime() / windowMs) * windowMs;
  return { bucket: `${rule.name}:${rule.windowSeconds}:${subject}`.slice(0, 191), windowStart, windowMs };
}

/** Fixed-window counter stored in the data store, so it holds across function instances. */
export async function hitRateLimit(
  store: Pick<DataStore, "hitRateLimit">,
  rule: RateLimitRule,
  subject: string,
  now: Date = new Date(),
  /** 136.42 Hits to add at once (tokens in a batch); 1 by default. */
  by = 1,
): Promise<RateLimitResult> {
  const { bucket, windowStart, windowMs } = windowOf(rule, subject, now);
  const hits = by === 1 ? await store.hitRateLimit(bucket, windowStart, now) : await store.hitRateLimit(bucket, windowStart, now, by);
  return {
    allowed: hits <= rule.limit,
    hits,
    limit: rule.limit,
    retryAfter: Math.max(1, Math.ceil((windowStart + windowMs - now.getTime()) / 1000)),
  };
}

/** The hits so far in the current window, without adding one (counters shown to the team). */
export async function rateLimitHits(
  store: Pick<DataStore, "peekRateLimit">,
  rule: RateLimitRule,
  subject: string,
  now: Date = new Date(),
): Promise<number> {
  const { bucket, windowStart } = windowOf(rule, subject, now);
  return store.peekRateLimit(bucket, windowStart);
}

export const RATE_LIMITS = {
  apiCheck: { name: "api-check:client", limit: 10, windowSeconds: 10 * 60 },
  // 291.12 PayPal's webhook of Yallapp's own app: each post is checked with PayPal, a call of ours. PayPal sends one refused here again.
  paypalWebhook: { name: "paypal-webhook:ip", limit: 600, windowSeconds: 10 * 60 },
  // 106.14 A buyer's ratings and a designer's answers on Studio Market.
  marketRating: { name: "market-rating:client", limit: 30, windowSeconds: 60 * 60 },
  // 132.34 "Test connection" of the owner's payment gateway (each test makes a few calls to the gateway).
  gatewayTest: { name: "gateway-test:client", limit: 10, windowSeconds: 10 * 60 },
  // 81.3 Apps started from a website: each reads someone's site.
  siteScan: { name: "site-scan:client", limit: 10, windowSeconds: 60 * 60 },
  // The app-builder bot: what an owner types to it (each answer is matched and may be logged).
  botText: { name: "bot-text:client", limit: 120, windowSeconds: 60 * 60 },
  // 81.4 Imports: each check and each import reads a file or a link.
  importRead: { name: "import:client", limit: 30, windowSeconds: 60 * 60 },
  // 310.9 Photos of projects and homes sent from the phone.
  realtyPhotos: { name: "realty-photos:user", limit: 300, windowSeconds: 60 * 60 },
  // 97.4 Figma files read from a link, and their frames brought in.
  figmaRead: { name: "figma:client", limit: 30, windowSeconds: 60 * 60 },
  // 108.2 Pictures of designs brought into Studio (a design file holds up to 120).
  designPictures: { name: "design-pictures:client", limit: 400, windowSeconds: 60 * 60 },
  // 132.112 Approval codes for moving an app, per account the app leaves: each one is an email to its owner.
  appMoveCode: { name: "app-move-code:client", limit: 5, windowSeconds: 60 * 60 },
  signInIp: { name: "sign-in:ip", limit: 30, windowSeconds: 15 * 60 },
  signInEmail: { name: "sign-in:email", limit: 8, windowSeconds: 15 * 60 },
  // 70 Codes of two-step sign-in (the website, Yallapp Business, setting it up or off), per person, like passwords per email.
  twoStepUser: { name: "two-step:user", limit: 8, windowSeconds: 15 * 60 },
  signUpIp: { name: "sign-up:ip", limit: 10, windowSeconds: 60 * 60 },
  resetIp: { name: "reset:ip", limit: 10, windowSeconds: 60 * 60 },
  resetEmail: { name: "reset:email", limit: 3, windowSeconds: 60 * 60 },
  licenseIp: { name: "license:ip", limit: 30, windowSeconds: 60 },
  updateIp: { name: "update:ip", limit: 60, windowSeconds: 60 },
  // 238 The Yalla theme's update and download, and the offer with a code: codes can't be tried in bulk.
  yallaCodeIp: { name: "yalla-code:ip", limit: 20, windowSeconds: 60 },
  // 251 Activations of one Yalla code (its hash), across every IP: a code can't be tried on sites in bulk.
  yallaActivateCode: { name: "yalla-activate:code", limit: 30, windowSeconds: 60 * 60 },
  // 251 The connect page's approvals, per signed-in person, and the claims of its grants, per IP.
  yallaConnectUser: { name: "yalla-connect:user", limit: 20, windowSeconds: 60 * 60 },
  yallaClaimIp: { name: "yalla-claim:ip", limit: 20, windowSeconds: 60 },
  // 251 Download links from Dashboard › Plugins & themes, per signed-in person.
  yallaDownloadUser: { name: "yalla-download:user", limit: 60, windowSeconds: 60 * 60 },
  // 252 Contracts: email codes per version (each is an email to the signer) and per IP; codes tried and signatures sent per IP.
  contractCodeVersion: { name: "contract-code:version", limit: 5, windowSeconds: 60 * 60 },
  contractCodeIp: { name: "contract-code:ip", limit: 20, windowSeconds: 60 * 60 },
  contractTryIp: { name: "contract-try:ip", limit: 30, windowSeconds: 15 * 60 },
  pipelineIp: { name: "pipeline:ip", limit: 600, windowSeconds: 60 },
  hostedNotify: { name: "hosted-notify:app", limit: 10, windowSeconds: 60 * 60 },
  planPayment: { name: "plan-payment:client", limit: 10, windowSeconds: 60 * 60 },
  // 92.8 An agency's brand and addresses saved, per agency account.
  agencySettings: { name: "agency-settings:client", limit: 30, windowSeconds: 60 * 60 },
  // 92.10 Test emails and test codes from the agency's own server and number.
  agencyMailTest: { name: "agency-mail-test:agency", limit: 5, windowSeconds: 10 * 60 },
  agencyWhatsappTest: { name: "agency-whatsapp-test:agency", limit: 5, windowSeconds: 10 * 60 },
  otpTest: { name: "otp-test:admin", limit: 5, windowSeconds: 10 * 60 },
  // The admin's search palette (Ctrl K): searches as the team member types, per team member.
  adminSearch: { name: "admin-search:admin", limit: 240, windowSeconds: 60 },
  // 239 Release zips uploaded in parts, per team member: uploads opened, and parts sent (a 30 MB zip is 12 parts).
  releaseUploads: { name: "release-upload:admin", limit: 20, windowSeconds: 60 * 60 },
  releaseUploadParts: { name: "release-part:admin", limit: 400, windowSeconds: 60 * 60 },
  // 104 Maps links a delivery app's customer asks us to read, per person.
  mapLink: { name: "map-link:user", limit: 30, windowSeconds: 10 * 60 },
  // 17 The app preview reads its config once per load (and on "Reload after changes").
  previewIp: { name: "preview:ip", limit: 120, windowSeconds: 10 * 60 },
  // 18 Sign-in codes WordPress sites send through Yallapp (POST /api/v1/sign-in-codes/send).
  // Per license (its ID), and per phone number as a keyed hash, across every site.
  signInCodeIp: { name: "codes:ip", limit: 120, windowSeconds: 60 },
  signInCodeLicenseHour: { name: "codes:license", limit: 300, windowSeconds: 60 * 60 },
  signInCodeLicenseDay: { name: "codes:license-day", limit: 2000, windowSeconds: 24 * 60 * 60 },
  signInCodePhoneResend: { name: "codes:phone-resend", limit: 1, windowSeconds: 30 },
  signInCodePhoneHour: { name: "codes:phone", limit: 10, windowSeconds: 60 * 60 },
  // The owner's test of their own WhatsApp number (App sign-in), per app.
  appWhatsappTest: { name: "app-whatsapp-test:app", limit: 5, windowSeconds: 10 * 60 },
  // 19 The email telling an owner their own WhatsApp number failed: at most one per app a day (UTC).
  ownWhatsappFailedMail: { name: "own-whatsapp-failed:app", limit: 1, windowSeconds: 24 * 60 * 60 },
  // 24 Email codes WordPress sites send through Yallapp: per address as a keyed hash, across every site (the license limits above apply too).
  signInCodeEmailResend: { name: "codes:email-resend", limit: 1, windowSeconds: 30 },
  signInCodeEmailHour: { name: "codes:email", limit: 10, windowSeconds: 60 * 60 },
  // 24 The owner's test of their own email server (App sign-in), per app.
  appMailTest: { name: "app-mail-test:app", limit: 5, windowSeconds: 10 * 60 },
  // 24 The email telling an owner their own email server failed: at most one per app a day (UTC).
  ownMailFailedMail: { name: "own-mail-failed:app", limit: 1, windowSeconds: 24 * 60 * 60 },
  // 34 Test tokens for an own API (App sign-in, and the API check), and replacing the signing key, per app.
  appTestToken: { name: "app-test-token:app", limit: 20, windowSeconds: 10 * 60 },
  appSigningKey: { name: "app-signing-key:app", limit: 3, windowSeconds: 60 * 60 },
  // 44 Usage events the apps send (POST /api/v1/apps/{app_id}/events): per IP, per install and per app.
  analyticsIp: { name: "analytics:ip", limit: 60, windowSeconds: 60 },
  analyticsInstall: { name: "analytics:install", limit: 30, windowSeconds: 10 * 60 },
  analyticsApp: { name: "analytics:app", limit: 3000, windowSeconds: 60 },
  // 51 Signed media links WordPress sites ask for (POST /api/v1/license/media): per IP and per license.
  mediaLinksIp: { name: "media-links:ip", limit: 120, windowSeconds: 60 },
  mediaLinksLicense: { name: "media-links:license", limit: 3000, windowSeconds: 60 * 60 },
  // 242.9 The plugin asks for the app's dashboard articles (cached 5 minutes there): per IP and per license.
  siteArticlesIp: { name: "site-articles:ip", limit: 60, windowSeconds: 60 },
  siteArticlesLicense: { name: "site-articles:license", limit: 60, windowSeconds: 60 * 60 },
  // 77 The plugin asks for chat tokens (and forgets deleted people) for its signed-in people.
  chatSessionsIp: { name: "chat-sessions:ip", limit: 300, windowSeconds: 60 },
  // 100.2 The plugin sends its paid courses and plans (twice a day, and when one is saved).
  billingCatalogIp: { name: "billing-catalog:ip", limit: 60, windowSeconds: 60 },
  // 272 The plugin sends its WooCommerce orders as they are placed and change (batched by WP-Cron).
  siteOrdersIp: { name: "site-orders:ip", limit: 120, windowSeconds: 60 },
  // 100.3 Purchases and restores an app sends, per account; billing sessions the plugin asks for, per IP.
  billingPurchases: { name: "billing-purchases:account", limit: 30, windowSeconds: 10 * 60 },
  billingSessionsIp: { name: "billing-sessions:ip", limit: 300, windowSeconds: 60 },
  // 134 A WordPress store asks for the payment page of an order paid in the app.
  storePaymentsIp: { name: "store-payments:ip", limit: 120, windowSeconds: 60 },
  // 51 Uploads an owner starts in the Media library, per app.
  mediaUploads: { name: "media-uploads:app", limit: 200, windowSeconds: 60 * 60 },
  // 58 Yallapp Business renewing its tokens (POST /api/owner/v1/auth/refresh), per IP. Signing in counts with the website's (signInIp, signInEmail).
  // 315 An account's contract made as its owner opens Yallapp Business.
  contractInApp: { name: "contract-in-app:client", limit: 1, windowSeconds: 6 * 60 * 60 },
  // 315 The website's pages inside Yallapp Business: asked for, per person; a ticket, once; and tried, per IP.
  inAppPages: { name: "in-app-pages:user", limit: 200, windowSeconds: 60 * 60 },
  inAppTicket: { name: "in-app-ticket", limit: 1, windowSeconds: 10 * 60 },
  inAppOpenIp: { name: "in-app-open:ip", limit: 300, windowSeconds: 10 * 60 },
  /** 315 Photos sent from Yallapp Business for an entry. */
  // 326 A design file read on the server for the phone (the website reads it in the browser), per person.
  studioImports: { name: "studio-imports:user", limit: 30, windowSeconds: 60 * 60 },
  ownerPictures: { name: "owner-pictures:user", limit: 300, windowSeconds: 60 * 60 },
  ownerRefreshIp: { name: "owner-refresh:ip", limit: 60, windowSeconds: 10 * 60 },
  // 301 The team's mailboxes, per person: testing a connection signs in to a mail server, a refresh too, and what is sent.
  mailboxTest: { name: "mailbox-test:user", limit: 20, windowSeconds: 60 * 60 },
  mailboxCheck: { name: "mailbox-check:user", limit: 60, windowSeconds: 10 * 60 },
  mailboxSend: { name: "mailbox-send:user", limit: 100, windowSeconds: 60 * 60 },
  // 60 Team invitations: per client (new ones and resends) and per invited address, across every client.
  teamInviteClient: { name: "team-invite:client", limit: 20, windowSeconds: 60 * 60 },
  // 92 Clients an agency adds from its panel, per agency.
  agencyClientAdd: { name: "agency-client-add:agency", limit: 30, windowSeconds: 60 * 60 },
  // 92.11 Applications from the resellers page: per visitor's IP, and per email address a day.
  agencyApplyIp: { name: "agency-apply:ip", limit: 5, windowSeconds: 60 * 60 },
  agencyApplyEmail: { name: "agency-apply:email", limit: 3, windowSeconds: 24 * 60 * 60 },
  teamInviteEmail: { name: "team-invite:email", limit: 5, windowSeconds: 24 * 60 * 60 },
  // Joining with a link: per IP, like a sign-in.
  teamJoinIp: { name: "team-join:ip", limit: 30, windowSeconds: 15 * 60 },
  // 136.42 Pushes WordPress sites send through Yallapp (POST /api/v1/push/send): per IP, and per license
  // in requests a minute and tokens an hour.
  pushRelayIp: { name: "push-relay:ip", limit: 120, windowSeconds: 60 },
  pushRelayLicense: { name: "push-relay:license", limit: 60, windowSeconds: 60 },
  pushRelayTokens: { name: "push-relay:tokens", limit: 20_000, windowSeconds: 60 * 60 },
  // Not a limit: the pushes a license had delivered today (UTC), a count only.
  pushRelaySent: { name: "push-relay:sent", limit: Number.MAX_SAFE_INTEGER, windowSeconds: 24 * 60 * 60 },
  // Not a limit: the codes a license sent today (UTC), for the admin's client page.
  signInCodesSent: { name: "codes:sent", limit: Number.MAX_SAFE_INTEGER, windowSeconds: 24 * 60 * 60 },
  // 262 "Send me the link" on an app's download page: per visitor's IP, per app, and one message a day to
  // each number or email per app (its key holds a keyed hash of it, never the number or the email).
  downloadLinkIp: { name: "download-link:ip", limit: 10, windowSeconds: 60 * 60 },
  downloadLinkApp: { name: "download-link:app", limit: 500, windowSeconds: 24 * 60 * 60 },
  downloadLinkTo: { name: "download-link:to", limit: 1, windowSeconds: 24 * 60 * 60 },
} satisfies Record<string, RateLimitRule>;
