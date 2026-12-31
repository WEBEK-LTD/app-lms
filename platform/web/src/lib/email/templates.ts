import { companyLine, ltrSpans } from "../company";
import { escapeHtml } from "../content/markdown";
import { arabicLines, keepSum } from "../i18n/sums";
import { LANG_INFO, type Lang } from "@/i18n/config";

/**
 * Every email the platform sends, with its default subject and body (the
 * text it always had) and the {{placeholders}} it can use. The team edits
 * them in the admin (Emails); an edit is kept in `email_templates` and
 * "Back to the default" removes it. Bodies are plain text: the HTML part of
 * the email is the same text with every value escaped.
 */

export interface Placeholder {
  name: string;
  description: string;
  /** Used for the admin's preview and test email. */
  sample: string;
}

export type EmailTemplateKey =
  | "password_reset"
  | "password_set"
  | "account_activated"
  | "app_activated"
  | "plan_renewed"
  | "build_ready"
  | "build_failed"
  | "build_failed_team"
  | "setup_request"
  | "wordpress_ready"
  | "new_order"
  | "new_order_awaiting_payment"
  | "new_appointment"
  | "new_inquiry"
  | "announcement"
  | "publishing_status"
  | "publishing_request"
  // 138 A publishing account's new app
  | "publishing_assigned"

  // 13 Plans, limits and owner notices
  | "app_users_80"
  | "app_users_100"
  | "plan_ends_in_7_days"
  | "plan_ends_tomorrow"
  | "plan_ends_today"

  // 18 Sign-in for every app
  | "sign_in_code"
  // 199 The welcome after signing up in a client's app
  | "app_welcome"
  // 262 The link from an app's download page
  | "download_link"

  // 19 Sign-in gaps
  | "own_whatsapp_failed"

  // 24 Your app's own email
  | "own_email_failed"

  // 29 Charity & donations
  | "donation_receipt"

  // 47 Refunds from the dashboard
  | "payment_refunded"
  // 71 Receipts as PDF
  | "order_receipt"
  | "order_awaiting_payment"
  | "order_shipped"
  // 51 Media and storage
  | "storage_pack_added"
  | "storage_pack_ended"
  | "chat_expiring"
  | "integration_failed"
  // 60 Team members for clients
  | "team_invitation"
  // 66 Deleting a Yallapp account
  | "account_deletion_request"
  | "account_deletion_received"
  | "account_deletion_done"
  // 316 The upload key or the iPhone file a client asked for
  | "file_request_approved"
  | "file_request_rejected"
  // 70 Two-step sign-in
  | "two_step_on"
  | "two_step_off"
  // 78.3 Watching
  | "team_alert"
  // 125 VIP: a client asked for a call with their account manager
  | "account_manager_call"
  // 291.6 A plan or add-on renewed by Stripe or PayPal whose renewal failed
  | "renewal_failed"
  // 291 A yearly (or longer) renewal by Stripe or PayPal, 7 days before it is charged
  | "renewal_soon"
  | "subscription_cancelled"
  // 320 A plan's free trial, and two days before its first charge
  | "trial_started"
  | "trial_ending"
  // 320.8 Its first charge was declined: the app stopped
  | "trial_unpaid"
  // 133 Add-ons
  | "addon_added"
  | "addon_ends_soon"
  // 238
  | "yalla_bought"
  | "yalla_ends_soon"
  | "addon_task"
  // 86.4 The weekly summary
  | "weekly_summary"
  // 106 Studio Market: the team's answer to a template sent for review
  | "market_template_published"
  | "market_template_changes"
  // 106.2 A buyer's paid template: the receipt, the reminders before its plan ends, the end
  | "market_template_receipt"
  | "market_template_reminder"
  | "market_template_ended"
  // 106.11 A designer's money: the team's answer to their payout checks, and each payout's receipt
  | "market_payout_details_approved"
  | "market_payout_details_changes"
  | "market_payout_sent"
  // 252 Contracts: the link to sign, the email code, the signed copy (to the client and to the team)
  | "contract_sent"
  | "contract_code"
  | "contract_signed"
  | "contract_signed_team"
  // 92 An agency ended: its clients are Yallapp's own now
  | "agency_ended"
  // 92.11 An agency applied on the resellers page (to the team)
  | "agency_application"
  // 253 New Year: a buyer is owed a website (to the team)
  | "occasion_website_team"
  // 277 The SEO bot's weekly report (to the team with Admin › SEO)
  | "seo_weekly_report";

export interface EmailTemplateDefinition {
  key: EmailTemplateKey;
  name: string;
  /** Who gets it, and when. */
  description: string;
  placeholders: Placeholder[];
  subject: string;
  body: string;
}

/** Values every email can use. */
export const GLOBAL_PLACEHOLDERS: Placeholder[] = [
  {
    name: "yallapp_whatsapp",
    description: "Yallapp's WhatsApp numbers with where each is for (Settings)",
    sample: "+1 623 887 5265 (International) · +90 541 847 79 76 (In Türkiye) · +20 104 256 0010 (In Egypt)",
  },
  { name: "yallapp_whatsapp_egypt", description: "Yallapp's WhatsApp number in Egypt (Settings)", sample: "+20 104 256 0010" },
  { name: "yallapp_whatsapp_turkiye", description: "Yallapp's WhatsApp number in Türkiye (Settings)", sample: "+90 541 847 79 76" },
  { name: "yallapp_whatsapp_international", description: "Yallapp's WhatsApp number in every other country (Settings)", sample: "+1 623 887 5265" },
  { name: "yallapp_email", description: "Yallapp's email address (Settings)", sample: "info@yallapp.com.tr" },
];

// 292 The company that runs Yallapp, its number and registered office (32: Yallapp's name and city before).
const SIGNATURE = `\n\nYallapp\nhttps://yallapp.com.tr · WhatsApp {{yallapp_whatsapp}}\n${companyLine("en")}`;

const NAME: Placeholder = { name: "name", description: "The client's name", sample: "Ada Lovelace" };
const APP_NAME: Placeholder = { name: "app_name", description: "The app's name (an account can have several apps)", sample: "Ada Academy" };
const PLAN: Placeholder = { name: "plan", description: "The app's plan", sample: "Growth" };
const USAGE_PLACEHOLDERS: Placeholder[] = [
  PLAN,
  { name: "app_users", description: "The app's users now", sample: "812" },
  { name: "app_user_limit", description: "The app users the plan includes", sample: "1,000" },
  { name: "upgrade_url", description: "The link to change the app's plan", sample: "https://yallapp.com.tr/dashboard/open?app=sample&to=change-plan" },
];
const RENEW_PLACEHOLDERS: Placeholder[] = [
  PLAN,
  { name: "end_date", description: "The last day of the plan", sample: "31 Mar 2027" },
  { name: "renew_url", description: "The link to renew the app's plan by card", sample: "https://yallapp.com.tr/dashboard/open?app=sample&to=renew" },
];

const STORAGE_PLACEHOLDERS: Placeholder[] = [
  { name: "used", description: "What the app's files take now", sample: "23.4 GB" },
  { name: "storage", description: "The app's storage now (the plan's, with the packs still running)", sample: "45 GB" },
  { name: "media_url", description: "The link to the app's Media page", sample: "https://yallapp.com.tr/dashboard/open?app=sample&to=media" },
];

export const EMAIL_TEMPLATES: EmailTemplateDefinition[] = [
  {
    key: "password_reset",
    name: "Password reset",
    description: "To a client who asked to reset their password on the sign-in page.",
    placeholders: [NAME, { name: "link", description: "The link to choose a new password (1 hour, once)", sample: "https://yallapp.com.tr/reset-password?token=sample" }],
    subject: "Reset your Yallapp password",
    body:
      "Hello {{name}},\n\nWe received a request to reset your Yallapp password. Use this link to choose a new one:\n\n{{link}}\n\n" +
      "The link works once and expires in 1 hour. If you didn't ask for this, you can ignore this email." +
      SIGNATURE,
  },
  {
    key: "password_set",
    name: "Set your password",
    description: "To a client whose account the team added, or who signs in for the first time without a password.",
    placeholders: [NAME, { name: "link", description: "The link to set a password (1 hour, once)", sample: "https://yallapp.com.tr/reset-password?token=sample" }],
    subject: "Set your Yallapp password",
    body:
      "Hello {{name}},\n\nUse this link to set the password for your Yallapp account:\n\n{{link}}\n\n" +
      "The link works once and expires in 1 hour. If you didn't ask for this, you can ignore this email." +
      SIGNATURE,
  },
  {
    key: "account_activated",
    name: "Account activated",
    description: "To a client when one of their apps is activated, by the team or a card payment.",
    placeholders: [
      NAME,
      APP_NAME,
      { name: "plan", description: "The plan's name", sample: "Pro" },
      { name: "active_until", description: "The last day of the plan", sample: "12 Oct 2027" },
      { name: "license_key", description: "The license key", sample: "YALL-AB12-CD34-EF56" },
      { name: "dashboard_url", description: "The client dashboard's address", sample: "https://yallapp.com.tr/dashboard" },
      { name: "payment_line", description: "52 The card payment and its receipt, and a blank line, after a card payment; empty when the team activated it", sample: "Paid: EGP 1,500 (about $30) by card through Kashier.\nReceipt: https://yallapp.com.tr/dashboard/license/receipts/0f8e\n\n" },
    ],
    subject: "Your Yallapp account is active",
    body:
      "Hello {{name}},\n\nYour Yallapp account is active.\n\nApp: {{app_name}}\nPlan: {{plan}}\nActive until: {{active_until}}\nLicense key: {{license_key}}\n\n{{payment_line}}" +
      "Next steps:\n1. Install the Yallapp plugin on your WordPress site and paste your license key.\n" +
      "2. Set up your app in your dashboard: {{dashboard_url}}\n\n" +
      "You can always find your license key on the License & plugin page." +
      SIGNATURE,
  },
  {
    // 75 The same email for an app that doesn't run on WordPress: no license key, no plugin.
    key: "app_activated",
    name: "App activated (no WordPress)",
    description: "To a client when one of their apps without a WordPress site (hosted, a store platform or their own API) is activated, by the team or a card payment.",
    placeholders: [
      NAME,
      APP_NAME,
      { name: "plan", description: "The plan's name", sample: "Pro" },
      { name: "active_until", description: "The last day of the plan", sample: "12 Oct 2027" },
      { name: "dashboard_url", description: "The client dashboard's address", sample: "https://yallapp.com.tr/dashboard" },
      { name: "payment_line", description: "52 The card payment and its receipt, and a blank line, after a card payment; empty when the team activated it", sample: "Paid: EGP 1,500 (about $30) by card through Kashier.\nReceipt: https://yallapp.com.tr/dashboard/license/receipts/0f8e\n\n" },
    ],
    subject: "Your Yallapp app is active",
    body:
      "Hello {{name}},\n\n{{app_name}} is active.\n\nPlan: {{plan}}\nActive until: {{active_until}}\n\n{{payment_line}}" +
      "Next step: set up your app and build it in your dashboard: {{dashboard_url}}\n\n" +
      "You can see your plan and payments on the Plan page." +
      SIGNATURE,
  },
  {
    key: "plan_renewed",
    name: "Plan renewed",
    description: "To a client when one of their apps' license is extended, by the team or a card payment.",
    placeholders: [
      NAME,
      APP_NAME,
      { name: "plan", description: "The plan's name", sample: "Pro" },
      { name: "active_until", description: "The new last day of the plan", sample: "12 Oct 2027" },
      { name: "dashboard_url", description: "The client dashboard's address", sample: "https://yallapp.com.tr/dashboard" },
      { name: "payment_line", description: "52 The card payment and its receipt, and a blank line, after a card payment; empty when the team activated it", sample: "Paid: EGP 1,500 (about $30) by card through Kashier.\nReceipt: https://yallapp.com.tr/dashboard/license/receipts/0f8e\n\n" },
    ],
    subject: "Your Yallapp plan has been renewed",
    body: "Hello {{name}},\n\nThe {{plan}} plan of {{app_name}} is now active until {{active_until}}.\n\n{{payment_line}}Dashboard: {{dashboard_url}}" + SIGNATURE,
  },
  {
    key: "build_ready",
    name: "Build ready",
    description: "To a client when a build of one of their apps finishes.",
    placeholders: [
      NAME,
      APP_NAME,
      { name: "build_number", description: "The build's number (per app)", sample: "7" },
      { name: "version", description: "The app version of the build", sample: "1.0.6" },
      { name: "note_line", description: "A note from the build and a blank line, when there is one; empty otherwise", sample: "Add your App Store Connect key in Publishing to get the iOS app as well.\n\n" },
      { name: "builds_url", description: "The app's Builds & downloads page", sample: "https://yallapp.com.tr/dashboard/open/0f8e?to=builds" },
    ],
    subject: "{{app_name}}: build #{{build_number}} is ready",
    body:
      "Hello {{name}},\n\nBuild #{{build_number}} of {{app_name}} (version {{version}}) is ready.\n\n{{note_line}}Download your files on the Builds & downloads page:\n{{builds_url}}" +
      SIGNATURE,
  },
  {
    key: "build_failed",
    name: "Build didn't finish",
    description: "To a client when a build of one of their apps fails. The team gets “Build didn't finish (team)” at the same time.",
    placeholders: [
      NAME,
      APP_NAME,
      { name: "build_number", description: "The build's number (per app)", sample: "7" },
      { name: "version", description: "The app version of the build", sample: "1.0.6" },
      { name: "reason", description: "Why it didn't finish, in plain words", sample: "The Android app couldn't be built." },
      { name: "builds_url", description: "The app's Builds & downloads page", sample: "https://yallapp.com.tr/dashboard/open/0f8e?to=builds" },
    ],
    subject: "{{app_name}}: build #{{build_number}} didn't finish",
    body:
      "Hello {{name}},\n\nBuild #{{build_number}} of {{app_name}} (version {{version}}) didn't finish, so nothing was published.\n\n{{reason}}\n\n" +
      "Our team has been told and will look into it. You can also start it again with Try again on the Builds & downloads page:\n{{builds_url}}" +
      SIGNATURE,
  },
  {
    key: "file_request_approved",
    name: "File request approved",
    description: "316 To a client who asked for their Android upload key or iPhone app's file, when the team approves it in Admin › File requests.",
    placeholders: [
      NAME,
      APP_NAME,
      { name: "file", description: "The file they asked for", sample: "Android upload key" },
      { name: "open_until", description: "The last day they can download it", sample: "6 Jan 2027" },
      { name: "answer_line", description: "What the team wrote and a blank line, when they did; empty otherwise", sample: "Keep it somewhere safe.\n\n" },
      { name: "builds_url", description: "The app's Builds & downloads page", sample: "https://yallapp.com.tr/dashboard/open/0f8e?to=builds" },
    ],
    subject: "{{app_name}}: your file is ready to download",
    body:
      "Hello {{name}},\n\nYour request for this file of {{app_name}} was approved: {{file}}.\n\n{{answer_line}}You can download it until {{open_until}} on the Builds & downloads page:\n{{builds_url}}\n\n" +
      "Keep it somewhere safe and don't share it: whoever has it can sign updates of your app." +
      SIGNATURE,
  },
  {
    key: "file_request_rejected",
    name: "File request not approved",
    description: "316 To a client who asked for their Android upload key or iPhone app's file, when the team rejects it in Admin › File requests.",
    placeholders: [
      NAME,
      APP_NAME,
      { name: "file", description: "The file they asked for", sample: "Android upload key" },
      { name: "answer_line", description: "What the team wrote and a blank line, when they did; empty otherwise", sample: "Renew your plan first, then ask again.\n\n" },
      { name: "builds_url", description: "The app's Builds & downloads page", sample: "https://yallapp.com.tr/dashboard/open/0f8e?to=builds" },
    ],
    subject: "{{app_name}}: about the file you asked for",
    body:
      "Hello {{name}},\n\nWe looked at your request for this file of {{app_name}} and couldn't approve it: {{file}}.\n\n{{answer_line}}Your app and its updates carry on as before. If you still need it, reply to us or ask again on the Builds & downloads page:\n{{builds_url}}" +
      SIGNATURE,
  },
  {
    key: "build_failed_team",
    name: "Build problem (team)",
    description: "To the team (the super admin emails) when a client's build fails, or its iOS app couldn't be built.",
    placeholders: [
      { name: "client_name", description: "The client's name", sample: "Ada Lovelace" },
      APP_NAME,
      { name: "build_number", description: "The build's number (per app)", sample: "7" },
      { name: "version", description: "The app version of the build", sample: "1.0.6" },
      { name: "status", description: "How the build ended", sample: "Didn't finish" },
      { name: "reason", description: "The pipeline's message", sample: "The Android app couldn't be built." },
      { name: "log_line", description: "“Build log: …” and a line break when there is a log; empty otherwise", sample: "Build log: https://github.com/WEBEK-LTD/app-lms/actions/runs/1\n" },
      { name: "admin_url", description: "The client's page in the admin", sample: "https://yallapp.com.tr/admin/clients/0f8e" },
    ],
    subject: "Build problem: {{app_name}} #{{build_number}}",
    body:
      "Build #{{build_number}} of {{app_name}} ({{client_name}}, version {{version}}) had a problem.\n\nStatus: {{status}}\nWhat happened: {{reason}}\n{{log_line}}\n" +
      "The client was emailed too. Their page: {{admin_url}}",
  },
  {
    key: "team_alert",
    name: "Something to look at (team)",
    description: "To the team (the super admin emails) when the platform's watch opens an alert: a build waiting or stopped, a scheduled job that didn't run, an app's crashes jumping, pushes failing. Once per alert; the rest is in Admin › Watching.",
    placeholders: [
      { name: "title", description: "What happened, in a line", sample: "Build Ada Academy #7 waits for the pipeline" },
      { name: "detail", description: "What it means and what to do", sample: "It was queued 45 minutes ago and the build pipeline hasn't taken it." },
      { name: "alert_url", description: "The admin page to open", sample: "https://yallapp.com.tr/admin/builds" },
    ],
    subject: "Yallapp: {{title}}",
    body: "{{title}}\n\n{{detail}}\n\nOpen: {{alert_url}}\n\nEvery alert is in Admin › Watching; it closes by itself when the problem goes.",
  },
  {
    key: "account_manager_call",
    name: "Call asked for (account manager)",
    description:
      "125 To a client's account manager (Yallapp's team) when someone of the client asks for a call at one of the manager's free times in Yallapp Business. Confirm or move it in Admin › Clients or Admin › Calls.",
    placeholders: [
      { name: "manager", description: "The account manager's name", sample: "Selin Aydın" },
      { name: "business", description: "The client's business", sample: "Moda Café" },
      { name: "requester", description: "Who asked", sample: "Leyla Kaya" },
      { name: "requester_email", description: "Their email", sample: "leyla@cafe.example" },
      { name: "date", description: "The day (YYYY-MM-DD)", sample: "2026-11-17" },
      { name: "time", description: "The time", sample: "14:30" },
      { name: "time_zone", description: "The manager's time zone", sample: "Europe/Istanbul" },
      { name: "note", description: "What they want to talk about", sample: "Our new menu" },
      { name: "link", description: "The client's admin page", sample: "https://yallapp.com.tr/admin/clients/sample" },
    ],
    subject: "Call asked for: {{business}}, {{date}} {{time}}",
    body:
      "Hello {{manager}},\n\n{{requester}} ({{requester_email}}) of {{business}} asked for a call with you on {{date}} at {{time}} ({{time_zone}}).\n\n" +
      "What about: {{note}}\n\nConfirm the call or move it here:\n{{link}}",
  },
  {
    key: "market_template_published",
    name: "Studio Market template published",
    description: "106 To a designer when the team approves the first publish of their template: it is on Studio Market now.",
    placeholders: [
      NAME,
      { name: "template_name", description: "The template's title", sample: "Rosé Atelier" },
      { name: "notes_line", description: "The team's notes and a blank line, when there are some; empty otherwise", sample: "Lovely work.\n\n" },
      { name: "templates_url", description: "The designer's templates", sample: "https://yallapp.com.tr/designer/templates" },
    ],
    subject: "{{template_name}} is on Studio Market",
    body:
      "Hello {{name}},\n\nOur team approved {{template_name}}: it is on Studio Market now, and buyers can apply it to their apps.\n\n{{notes_line}}" +
      "Your updates to it go live at once, without another review. Your templates:\n{{templates_url}}" +
      SIGNATURE,
  },
  {
    key: "market_template_changes",
    name: "Studio Market template: changes requested",
    description: "106 To a designer when the team sends their template back with notes before its first publish.",
    placeholders: [
      NAME,
      { name: "template_name", description: "The template's title", sample: "Rosé Atelier" },
      { name: "notes", description: "The team's notes", sample: "On the Tracking screen in dark mode, the street names on the map are hard to read." },
      { name: "templates_url", description: "The designer's templates", sample: "https://yallapp.com.tr/designer/templates" },
    ],
    subject: "{{template_name}}: a few changes before it's published",
    body:
      "Hello {{name}},\n\nOur team looked at {{template_name}}. A few things need a change before it goes on Studio Market:\n\n{{notes}}\n\n" +
      "Fix them in Studio, then send it again from your templates:\n{{templates_url}}" +
      SIGNATURE,
  },
  {
    key: "market_template_receipt",
    name: "Studio Market receipt",
    description: "106.2 To a buyer when their payment for a Studio Market template (a purchase or a renewal) is confirmed.",
    placeholders: [
      NAME,
      { name: "template_name", description: "The template's title", sample: "Rosé Atelier" },
      { name: "designer_name", description: "The template's designer", sample: "Atelier Kardelen" },
      { name: "plan", description: "The plan bought", sample: "3 months" },
      { name: "amount_line", description: "What was paid and how", sample: "EGP 1,200 (about $24) by card through Kashier" },
      { name: "ends_line", description: "Until when the plan runs, and that it doesn't renew by itself; or that it never ends", sample: "Your plan runs until 15 Feb 2027. It doesn't renew by itself: we remind you 14 days before." },
      { name: "app_line", description: "Where the template is now", sample: "It's on Tulip Flowers now." },
      { name: "order_id", description: "The payment's reference", sample: "5b0c6d1e-…" },
      { name: "templates_url", description: "The buyer's My templates page", sample: "https://yallapp.com.tr/studio/market/mine" },
    ],
    subject: "Receipt: {{template_name}} on Studio Market",
    body:
      "Hello {{name}},\n\nThank you. We received your payment for {{template_name}} by {{designer_name}}.\n\n" +
      "Plan: {{plan}}\nPaid: {{amount_line}}\nReference: {{order_id}}\n\n{{ends_line}}\n{{app_line}}\n\n" +
      "It is digital content, applied right away: as you agreed at checkout, it can't be refunded.\n\nYour templates:\n{{templates_url}}" +
      SIGNATURE,
  },
  {
    key: "market_template_reminder",
    name: "Studio Market plan ending",
    description: "106.2 To a buyer 14 days before their plan for a Studio Market template ends, and on its last day (the daily job).",
    placeholders: [
      NAME,
      { name: "template_name", description: "The template's title", sample: "Rosé Atelier" },
      { name: "end_date", description: "When the plan ends", sample: "15 Feb 2027" },
      { name: "intro_line", description: "When it ends, and on which app", sample: "Your plan for Rosé Atelier on Tulip Flowers ends in 14 days, on 15 Feb 2027." },
      { name: "after_line", description: "What happens if it isn't renewed (the template's choice)", sample: "If you don't renew, the design stays on your app as it is, without updates." },
      { name: "renew_url", description: "Where to renew it", sample: "https://yallapp.com.tr/studio/market/checkout/rose-atelier?renew=…" },
    ],
    subject: "{{template_name}}: your plan ends on {{end_date}}",
    body: "Hello {{name}},\n\n{{intro_line}} Templates don't renew by themselves.\n\n{{after_line}}\n\nRenew it here:\n{{renew_url}}" + SIGNATURE,
  },
  {
    key: "market_template_ended",
    name: "Studio Market plan ended",
    description: "106.2 To a buyer when their plan for a Studio Market template ended (the daily job): the design stays without updates, or the app went back to its previous design.",
    placeholders: [
      NAME,
      { name: "template_name", description: "The template's title", sample: "Rosé Atelier" },
      { name: "end_date", description: "When the plan ended", sample: "15 Feb 2027" },
      { name: "intro_line", description: "That the plan ended", sample: "Your plan for Rosé Atelier ended on 15 Feb 2027." },
      { name: "after_line", description: "What happened to the app", sample: "The design stays on Tulip Flowers as it is now, without updates." },
      { name: "renew_url", description: "Where to buy it again", sample: "https://yallapp.com.tr/studio/market/checkout/rose-atelier?renew=…" },
    ],
    subject: "{{template_name}}: your plan ended",
    body: "Hello {{name}},\n\n{{intro_line}}\n\n{{after_line}}\n\nYou can buy it again any time:\n{{renew_url}}" + SIGNATURE,
  },
  {
    key: "market_payout_details_approved",
    name: "Studio Market payout details approved",
    description: "106.11 To a designer when the team approves their ID and bank details, before their first payout.",
    placeholders: [NAME, { name: "money_url", description: "The designer's earnings", sample: "https://yallapp.com.tr/designer/money" }],
    subject: "Your payout details are approved",
    body:
      "Hello {{name}},\n\nOur team checked your ID and bank details for Studio Market: they're approved.\n\n" +
      "Your payouts go out every month by SWIFT once your balance reaches $250; below that, it carries over to the next month. Your earnings:\n{{money_url}}" +
      SIGNATURE,
  },
  {
    key: "market_payout_details_changes",
    name: "Studio Market payout details: a fix asked for",
    description: "106.11 To a designer when the team asks them to fix their ID or bank details, with the team's note.",
    placeholders: [
      NAME,
      { name: "notes", description: "What to fix, from the team", sample: "The name on the bank account doesn't match the name on your ID." },
      { name: "details_url", description: "Where the designer changes their details", sample: "https://yallapp.com.tr/designer/money/details" },
    ],
    subject: "Your payout details: something to fix",
    body:
      "Hello {{name}},\n\nOur team looked at your ID and bank details for Studio Market payouts. Please fix this:\n\n{{notes}}\n\n" +
      "Change them here; your payouts wait until they're approved:\n{{details_url}}" +
      SIGNATURE,
  },
  {
    key: "market_payout_sent",
    name: "Studio Market payout receipt",
    description: "106.11 To a designer when the team marks their monthly payout sent by SWIFT: the receipt, its PDF attached.",
    placeholders: [
      NAME,
      { name: "amount", description: "The payout, in US dollars", sample: "$300.00" },
      { name: "month", description: "The month it is for", sample: "December 2026" },
      { name: "sent_on", description: "The day the bank sent it", sample: "3 Dec 2026" },
      { name: "bank_name", description: "The designer's bank", sample: "Ziraat Bankası" },
      { name: "account_hint", description: "The account, masked", sample: "TR33 •••• 1326" },
      { name: "bank_reference", description: "The bank's reference for the transfer", sample: "SWIFT-20261203-0042" },
      { name: "payout_id", description: "The payout's reference", sample: "5b0c6d1e-…" },
      { name: "money_url", description: "The designer's earnings", sample: "https://yallapp.com.tr/designer/money" },
    ],
    subject: "Your Studio Market payout: {{amount}}",
    body:
      "Hello {{name}},\n\nWe sent your Studio Market payout for {{month}} by SWIFT on {{sent_on}}.\n\n" +
      "Amount: {{amount}}\nTo: {{bank_name}}, {{account_hint}}\nBank reference: {{bank_reference}}\nPayout: {{payout_id}}\n\n" +
      "It's exactly 75% of your sales: Yallapp's 25% covers taxes, the payment gateway's fees and the banks' fees, the intermediary banks' too. " +
      "It can take a few working days to reach your account. The receipt is attached, and in your designer area:\n{{money_url}}" +
      SIGNATURE,
  },
  {
    key: "seo_weekly_report",
    name: "SEO this week (team)",
    description:
      "277 Once a week to the team members who may manage Admin › SEO (and didn't switch it off in its Settings): what the SEO bot and the team changed, the health score, new issues, the keywords that moved, the slowest pages and the links.",
    placeholders: [
      { name: "week_from", description: "The week's first day", sample: "2026-12-07" },
      { name: "week_to", description: "The week's last day", sample: "2026-12-14" },
      { name: "score", description: "The health score, and how it moved", sample: "82 → 88" },
      { name: "summary", description: "The week's summary, a few lines", sample: "Health score: 82 → 88/100 (591 pages checked).\nChanges: 12 by the bot, 2 by the team." },
      { name: "report_url", description: "Admin › SEO", sample: "https://yallapp.com.tr/admin/seo" },
    ],
    subject: "SEO this week: {{score}}",
    body: "The website's SEO from {{week_from}} to {{week_to}}.\n\n{{summary}}\n\nThe whole report: {{report_url}}\n\nYou get this email because you can manage Admin › SEO. Switch it off in Admin › SEO › Settings.",
  },
  {
    key: "occasion_website_team",
    name: "A website is owed (team)",
    description:
      "To the team (the super admin emails) when a client pays with a New Year code (Admin › Occasions): the offer includes a website built with webek.org. The buyers and where each website is are on the occasion's page.",
    placeholders: [
      { name: "occasion", description: "The occasion's name", sample: "New Year 2027" },
      { name: "client_name", description: "The client's name", sample: "Ada Lovelace" },
      { name: "client_email", description: "The client's email", sample: "ada@example.com" },
      { name: "plan", description: "The plan paid for", sample: "Business" },
      { name: "period", description: "1 year or lifetime", sample: "1 year" },
      { name: "code", description: "The code used", sample: "NEWYEAR20" },
      { name: "amount", description: "What was paid with the code", sample: "EGP 9,600.00" },
      { name: "occasion_url", description: "The occasion's page in the admin, at its websites", sample: "https://yallapp.com.tr/admin/occasions/0f8e#websites" },
      { name: "client_url", description: "The client's page in the admin", sample: "https://yallapp.com.tr/admin/clients/0f8e" },
    ],
    subject: "Website owed: {{client_name}} ({{occasion}})",
    body:
      "{{client_name}} ({{client_email}}) paid {{plan}} for {{period}} with {{code}}: {{amount}}.\n\n" +
      "The {{occasion}} offer includes a website by webek.org (its Premium Design plan: up to 12 pages, a domain and 50 GB SSD hosting free for the first year, SSL, SEO, backups, firewall, CDN, several languages, priority support), so one is owed.\n\n" +
      "webek.org's team contacts the buyer, works out the details with them and delivers in 3 days to 1 week depending on the kind of business. " +
      "After the first year the domain and hosting renew at webek.org at 50% off while the client stays subscribed to Yallapp.\n\n" +
      "The offer also includes WABEK Business (waabek.com): its WhatsApp platform (campaigns, team inbox, chatbots and automation, and the app's sign-in codes), for as long as the client's Yallapp plan ({{period}}): set it up for them.\n\n" +
      "Set where it is (to start, in progress, delivered) on the occasion's page:\n{{occasion_url}}\n\nThe client: {{client_url}}",
  },
  {
    key: "setup_request",
    name: "WordPress set-up request",
    description: "To the team when a client asks us to set up WordPress for their app.",
    placeholders: [
      { name: "client_name", description: "The client's name", sample: "Ada Lovelace" },
      { name: "website", description: "The website they gave", sample: "https://academy.example" },
      { name: "whatsapp", description: "Their WhatsApp number", sample: "+905321234567" },
      { name: "email", description: "Their email", sample: "ada@academy.example" },
      { name: "app_type", description: "Their app type", sample: "Academy" },
      { name: "note_line", description: "“Note: …” and a line break when they wrote a note; empty otherwise", sample: "Note: We use Tutor LMS.\n" },
    ],
    subject: "WordPress set-up request",
    body:
      "{{client_name}} asked us to set up WordPress for their app.\nWebsite: {{website}}\nWhatsApp: {{whatsapp}}\nEmail: {{email}}\nApp type: {{app_type}}\n{{note_line}}\n" +
      "Requests are listed on the super admin Clients page.",
  },
  // 19 The answer to a set-up request.
  {
    key: "wordpress_ready",
    name: "WordPress site ready",
    description: "To a client when the WordPress site our team set up for their app is ready: the team marks it ready, or the plugin is activated on it.",
    placeholders: [
      NAME,
      APP_NAME,
      { name: "website", description: "The new WordPress site", sample: "https://academy.example" },
      { name: "setup_url", description: "The link to the app's setup", sample: "https://yallapp.com.tr/dashboard/open/sample?to=setup" },
    ],
    subject: "{{app_name}}: your WordPress site is ready",
    body:
      "Hello {{name}},\n\nYour WordPress site is ready: {{website}}\n\n{{app_name}} now gets its content from it, through the Yallapp plugin. " +
      "Finish the remaining setup steps and your first build starts:\n\n{{setup_url}}" +
      SIGNATURE,
  },
  {
    key: "new_order",
    name: "New order",
    description: "To a shop when a customer pays for an order (apps without a website).",
    placeholders: [
      { name: "app_name", description: "The app's name", sample: "Tulip Store" },
      { name: "order_number", description: "The order's number", sample: "#1024" },
      { name: "total", description: "The order's total", sample: "₺450.00" },
      { name: "order_lines", description: "One line per product with its options, shipping (a restaurant's delivery fee), and how a restaurant's order is collected", sample: "Tulip vase × 1: ₺400.00\nShipping: ₺50.00" },
      { name: "customer", description: "The customer's name, phone, email and address, then a blank line; empty without them", sample: "Elif Yılmaz\n+905321234567\nelif@example.com\nBağdat Caddesi 1, Istanbul\n\n" },
      { name: "orders_url", description: "The dashboard's Orders page", sample: "https://yallapp.com.tr/dashboard/orders" },
    ],
    subject: "New order {{order_number}} · {{total}}",
    body: "A customer paid for an order in {{app_name}}.\n\n{{order_lines}}\nTotal: {{total}}\n\n{{customer}}See your orders: {{orders_url}}",
  },
  {
    // 96.2 Bank transfer or the owner's own method: the order waits for the owner to mark it paid.
    key: "new_order_awaiting_payment",
    name: "New order waiting for payment",
    description: "To a shop when a customer places an order to pay by bank transfer or the shop's own method (apps without a website).",
    placeholders: [
      { name: "app_name", description: "The app's name", sample: "Tulip Store" },
      { name: "order_number", description: "The order's number", sample: "#1024" },
      { name: "total", description: "The order's total", sample: "₺450.00" },
      { name: "method", description: "How the customer will pay", sample: "Bank transfer" },
      { name: "order_lines", description: "One line per product with its options, and shipping", sample: "Tulip vase × 1: ₺400.00\nShipping: ₺50.00" },
      { name: "customer", description: "The customer's name, phone, email and address, then a blank line", sample: "Elif Yılmaz\n+905321234567\nelif@example.com\nBağdat Caddesi 1, Istanbul\n\n" },
      { name: "orders_url", description: "The dashboard's Orders page", sample: "https://yallapp.com.tr/dashboard/orders" },
    ],
    subject: "New order {{order_number}} · waiting for payment",
    body:
      "A customer placed an order in {{app_name}} and will pay {{total}} by {{method}}.\n\n{{order_lines}}\nTotal: {{total}}\n\n{{customer}}" +
      "When the money arrives, mark the order paid on your Orders page, and the customer gets their receipt: {{orders_url}}",
  },
  {
    key: "new_appointment",
    name: "New appointment",
    description: "To a business when a customer books an appointment (Bookings apps without a website).",
    placeholders: [
      { name: "app_name", description: "The app's name", sample: "Salon Lale" },
      { name: "customer_name", description: "The customer's name", sample: "Elif Yılmaz" },
      { name: "service", description: "The service", sample: "Haircut" },
      { name: "staff", description: "The staff member", sample: "Deniz" },
      { name: "date", description: "The day (business's time zone)", sample: "2026-10-20" },
      { name: "time", description: "The time (business's time zone)", sample: "14:30" },
      { name: "timezone", description: "The business's time zone", sample: "Europe/Istanbul" },
      { name: "price", description: "The price", sample: "₺600.00" },
      { name: "contact_label", description: "“Phone”, or “Email” when the customer signed in by email", sample: "Phone" },
      { name: "phone", description: "The customer's phone, or their email when they signed in by email", sample: "+905321234567" },
      { name: "note_line", description: "“Note: …” and a line break when the customer wrote one; empty otherwise", sample: "Note: First visit.\n" },
      {
        name: "intake_line",
        description: "A line saying the intake answers are on the dashboard, when the customer answered the intake questions; empty otherwise. The answers themselves are never emailed.",
        sample: "See the intake answers on your dashboard.\n",
      },
      { name: "approval_line", description: "A line saying it waits for approval, when it does; empty otherwise", sample: "\nIt waits for your approval.\n" },
      { name: "appointments_url", description: "The dashboard's Appointments page", sample: "https://yallapp.com.tr/dashboard/appointments" },
    ],
    subject: "New appointment: {{service}}, {{date}} {{time}}",
    body:
      "{{customer_name}} booked {{service}} with {{staff}} in {{app_name}}.\n\nWhen: {{date}} at {{time}} ({{timezone}})\nPrice: {{price}}\n{{contact_label}}: {{phone}}\n" +
      "{{note_line}}{{intake_line}}{{approval_line}}\nYour appointments: {{appointments_url}}",
  },
  {
    key: "new_inquiry",
    name: "New message to the office",
    description: "To a real estate office when someone messages it about a listing in the app.",
    placeholders: [
      { name: "app_name", description: "The app's name", sample: "Nile Homes" },
      { name: "customer_name", description: "The name of who wrote", sample: "Mona Adel" },
      { name: "listing", description: "The listing's title, with its reference when it has one", sample: "Garden villa (NH-7)" },
      { name: "listing_title", description: "The listing's title", sample: "Garden villa" },
      { name: "message", description: "What they wrote", sample: "Is it available?" },
      { name: "phone", description: "Their phone", sample: "+201001234567" },
      { name: "email_line", description: "“Email: …” and a line break when they gave one; empty otherwise", sample: "Email: mona@example.com\n" },
      { name: "conversation_url", description: "The conversation in the dashboard", sample: "https://yallapp.com.tr/dashboard/inquiries/3" },
    ],
    subject: "New message about {{listing_title}}",
    body: "{{customer_name}} wrote about {{listing}} in {{app_name}}:\n\n{{message}}\n\nPhone: {{phone}}\n{{email_line}}\nReply in your dashboard: {{conversation_url}}",
  },
  {
    key: "announcement",
    name: "Announcement",
    description: "To clients when the team sends an announcement by email.",
    placeholders: [
      NAME,
      { name: "title", description: "The announcement's title", sample: "New: Bookings apps" },
      { name: "message", description: "The announcement's text", sample: "Salons and clinics can now take bookings in their own app." },
      { name: "link_line", description: "The announcement's link and a blank line, when it has one; empty otherwise", sample: "More: https://yallapp.com.tr/features\n\n" },
      { name: "dashboard_url", description: "The client dashboard's address", sample: "https://yallapp.com.tr/dashboard" },
    ],
    subject: "{{title}}",
    body: "Hello {{name}},\n\n{{message}}\n\n{{link_line}}Your dashboard: {{dashboard_url}}" + SIGNATURE,
  },
  // 14.1 We publish for you
  {
    key: "publishing_status",
    name: "Publishing status changed",
    description: "To a client when the team moves their app's Google Play or App Store publishing to a new status.",
    placeholders: [
      NAME,
      APP_NAME,
      { name: "store", description: "Google Play or the App Store", sample: "Google Play" },
      { name: "status", description: "The new status", sample: "In review" },
      { name: "status_text", description: "What the status means for the client", sample: "Google is reviewing your app. This usually takes a few days." },
      { name: "note_line", description: "The team's note and a blank line, when there is one; empty otherwise", sample: "Note: The privacy policy page must mention the app.\n\n" },
      { name: "store_link_line", description: "“Your app: <link>” and a blank line once it's live; empty otherwise", sample: "Your app: https://play.google.com/store/apps/details?id=com.example.app\n\n" },
      { name: "publishing_url", description: "The app's Publishing page", sample: "https://yallapp.com.tr/dashboard/open/0f8e?to=publishing" },
    ],
    subject: "{{app_name}} on {{store}}: {{status}}",
    body:
      "Hello {{name}},\n\nPublishing {{app_name}} on {{store}}: {{status}}.\n{{status_text}}\n\n{{note_line}}{{store_link_line}}" +
      "Follow every step on your Publishing page:\n{{publishing_url}}" +
      SIGNATURE,
  },
  {
    key: "publishing_request",
    name: "Publishing request (team)",
    description: "To the publishing team email (Settings) when a client asks us to publish their app, and when they tick the last step of the checklist.",
    placeholders: [
      { name: "client_name", description: "The client's name", sample: "Ada Lovelace" },
      APP_NAME,
      { name: "event", description: "What happened", sample: "asked us to publish their app" },
      { name: "event_short", description: "What happened, short enough for a subject", sample: "asked us to publish their app" },
      { name: "email", description: "Their email", sample: "ada@academy.example" },
      { name: "whatsapp", description: "Their WhatsApp number", sample: "+905321234567" },
      { name: "admin_url", description: "The Publishing queue in the admin", sample: "https://yallapp.com.tr/admin/publishing" },
    ],
    subject: "Publishing: {{client_name}} {{event_short}}",
    body:
      "{{client_name}} {{event}} ({{app_name}}).\nEmail: {{email}}\nWhatsApp: {{whatsapp}}\n\nThe Publishing queue: {{admin_url}}",
  },
  {
    key: "publishing_assigned",
    name: "New app for a publishing account (team)",
    description: "138 To one of Yallapp's publishing accounts (Settings › Publishing accounts) when an app is given to it: the app, its client and the one-time steps the account does for it by hand.",
    placeholders: [
      { name: "client_name", description: "The client's name", sample: "Ada Lovelace" },
      APP_NAME,
      { name: "account_email", description: "The publishing account's email", sample: "publishing-1@yallapp.example" },
      { name: "steps", description: "The one-time steps for this app, one per line", sample: "- Send the app's first Google Play release by hand in Play Console." },
      { name: "admin_url", description: "The Publishing queue in the admin", sample: "https://yallapp.com.tr/admin/publishing" },
    ],
    subject: "Publishing: {{app_name}} is yours to publish",
    body:
      "{{app_name}} ({{client_name}}) was given to {{account_email}}. Its owner invites this email as admin to Google Play Console and App Store Connect.\n\n" +
      "The one-time steps for this app:\n{{steps}}\n\nEverything else is automatic: every build goes to Google Play's production and is sent to App Review.\n\nThe Publishing queue: {{admin_url}}",
  },
  // 13 Plans, limits and owner notices: each sent once per crossing or per license period.
  {
    key: "app_users_80",
    name: "App users at 80%",
    description: "To a client when an app on the hosted API reaches 80% of the app users its plan allows (once per crossing).",
    placeholders: [NAME, APP_NAME, ...USAGE_PLACEHOLDERS],
    subject: "{{app_name}} has used 80% of its app users",
    body:
      "Hello {{name}},\n\n{{app_name}} now has {{app_users}} of the {{app_user_limit}} app users its {{plan}} plan includes. " +
      "When it reaches {{app_user_limit}}, new people can't sign up in the app; everyone who already has an account keeps using it.\n\n" +
      "Upgrade for more app users: {{upgrade_url}}" +
      SIGNATURE,
  },
  {
    key: "app_users_100",
    name: "App users limit reached",
    description: "To a client when an app on the hosted API reaches the app users its plan allows (once per crossing).",
    placeholders: [NAME, APP_NAME, ...USAGE_PLACEHOLDERS],
    subject: "{{app_name}} reached its app users limit",
    body:
      "Hello {{name}},\n\n{{app_name}} has {{app_users}} app users, the most its {{plan}} plan includes. " +
      "New people can't sign up in the app right now; everyone who already has an account keeps using it.\n\n" +
      "Upgrade to take new members again: {{upgrade_url}}" +
      SIGNATURE,
  },
  {
    key: "plan_ends_in_7_days",
    name: "Plan ends in 7 days",
    description: "To a client 7 days before an app's plan ends (once per plan period).",
    placeholders: [NAME, APP_NAME, ...RENEW_PLACEHOLDERS],
    subject: "{{app_name}}: your plan ends on {{end_date}}",
    body:
      "Hello {{name}},\n\nThe {{plan}} plan of {{app_name}} ends on {{end_date}}. When it ends, the app pauses until the plan is renewed.\n\n" +
      "Renew by card: {{renew_url}}" +
      SIGNATURE,
  },
  {
    key: "plan_ends_tomorrow",
    name: "Plan ends tomorrow",
    description: "To a client 1 day before an app's plan ends (once per plan period).",
    placeholders: [NAME, APP_NAME, ...RENEW_PLACEHOLDERS],
    subject: "{{app_name}}: your plan ends tomorrow",
    body:
      "Hello {{name}},\n\nThe {{plan}} plan of {{app_name}} ends tomorrow, {{end_date}}. Renew it today so your app keeps running.\n\n" +
      "Renew by card: {{renew_url}}" +
      SIGNATURE,
  },
  {
    key: "plan_ends_today",
    name: "Plan ends today",
    description: "To a client on the day an app's plan ends (once per plan period).",
    placeholders: [NAME, APP_NAME, ...RENEW_PLACEHOLDERS],
    subject: "{{app_name}}: your plan ends today",
    body:
      "Hello {{name}},\n\nThe {{plan}} plan of {{app_name}} ends today, {{end_date}}. The app pauses when it ends and comes back as soon as you renew.\n\n" +
      "Renew by card: {{renew_url}}" +
      SIGNATURE,
  },
  // 18 To an app's users, in the app's name: no Yallapp signature.
  {
    key: "sign_in_code",
    name: "Sign-in code",
    description:
      "To someone signing in to a client's app by email, or setting a forgotten password again (apps on the hosted API, and WordPress sites with email codes). Sent in the app's name and look (its logo and colour, light and dark), from the app's own email server when its owner set one. The email itself is in the customer's language; an edit here changes its subject and its plain-text part.",
    placeholders: [
      { name: "app_name", description: "The app's name", sample: "Nour Academy" },
      { name: "code", description: "The 6-digit code", sample: "482913" },
      { name: "minutes", description: "How long the code works, in minutes", sample: "5" },
    ],
    subject: "{{code}} is your {{app_name}} code",
    body:
      "Your {{app_name}} sign-in code is {{code}}.\n\nIt expires in {{minutes}} minutes. Don't share it with anyone.\n\n" +
      "If you didn't try to sign in to {{app_name}}, you can ignore this email.",
  },
  // 199 To an app's users, in the app's name and look (lib/email/app-user-emails.ts): no Yallapp signature.
  {
    key: "app_welcome",
    name: "Welcome to the app",
    description:
      "To someone who just signed up in a client's app with an email address (apps on the hosted API), once. Sent in the app's name and look, from the app's own email server when its owner set one. The email itself is in the customer's language; an edit here changes its subject and its plain-text part.",
    placeholders: [
      { name: "app_name", description: "The app's name", sample: "Nour Academy" },
      { name: "name", description: "The new customer's name", sample: "Elif Yılmaz" },
    ],
    subject: "Welcome to {{app_name}}",
    body:
      "Hi {{name}},\n\nThank you for joining {{app_name}}. Your account is ready, and you're signed in on the app.\n\n" +
      "Open the app any time to pick up where you left off. If you have a question, reply to this email.",
  },
  // 262 To someone who asked for the app on its download page, in the app's name and look: no Yallapp signature.
  {
    key: "download_link",
    name: "Download link",
    description:
      "To someone who typed their email in “Send me the link” on an app's download page (yallapp.com.tr/get/…), once a day at most. Sent in the app's name and look, from the app's own email server when its owner set one. The address is used only to send it and isn't kept. The email itself is in the visitor's language; an edit here changes its subject and its plain-text part.",
    placeholders: [
      { name: "app_name", description: "The app's name", sample: "Nour Academy" },
      { name: "link", description: "The app's download page, which opens the phone's store", sample: "https://yallapp.com.tr/get/nour-academy" },
    ],
    subject: "Your link to download {{app_name}}",
    body:
      "Open this email on your phone and tap the link. It takes you to {{app_name}} on your phone's store.\n\n{{link}}\n\n" +
      "You asked for this link on {{app_name}}'s download page. Your address was used only to send it, and isn't kept.",
  },
  {
    // 29 No tax-deductibility claims: whether a gift is deductible depends on the charity and the donor.
    key: "donation_receipt",
    name: "Donation receipt",
    description:
      "To a donor when their donation to a charity's campaign is paid (Charity & donations apps). Sent in the charity's name, from the app's own email server when its owner set one.",
    placeholders: [
      { name: "org_name", description: "The charity's name (the app's name)", sample: "Harbour Food Bank" },
      { name: "donor_name", description: "The donor's name", sample: "Elif Yılmaz" },
      { name: "amount", description: "The amount given", sample: "₺250.00" },
      { name: "campaign", description: "The campaign", sample: "Winter food parcels" },
      { name: "date", description: "The day the payment went through", sample: "14 October 2026" },
      { name: "reference", description: "The donation's reference", sample: "D-1042" },
      { name: "receipt_url", description: "The receipt as a web page", sample: "https://yallapp.com.tr/receipts/sample" },
    ],
    subject: "Your donation to {{org_name}} · {{reference}}",
    body:
      "Dear {{donor_name}},\n\nThank you for your donation to {{org_name}}.\n\n" +
      "Amount: {{amount}}\nCampaign: {{campaign}}\nDate: {{date}}\nReference: {{reference}}\n\n" +
      "Your receipt: {{receipt_url}}\n\nKeep this email for your records. If you have a question about your donation, contact {{org_name}} and give the reference above.",
  },
  {
    // 71 Sent in the business's name, like the donation receipt, with the receipt's PDF attached.
    key: "order_receipt",
    name: "Order receipt",
    description:
      "To a customer when their order (products, a restaurant's order, tickets, a paid course or a membership) is paid (apps without a website), with the receipt as a PDF. Sent in the business's name, from the app's own email server when its owner set one. The email itself is in the business's look (its logo and colour, light and dark) and the customer's language; an edit here changes its subject and its plain-text part.",
    placeholders: [
      { name: "org_name", description: "The business's name (the app's name)", sample: "Harbour Books" },
      { name: "customer_name", description: "The customer's name", sample: "Elif Yılmaz" },
      { name: "order_number", description: "The order's number", sample: "1042" },
      { name: "total", description: "The order's total", sample: "₺450.00" },
      { name: "order_lines", description: "One line per item with its options, and shipping (a restaurant's delivery fee)", sample: "Tulip vase × 1: ₺400.00\nShipping: ₺50.00" },
      { name: "date", description: "The day the payment went through", sample: "14 October 2026" },
    ],
    subject: "Your receipt from {{org_name}} · order {{order_number}}",
    body:
      "Dear {{customer_name}},\n\nThank you for your order from {{org_name}}. We received your payment.\n\n" +
      "{{order_lines}}\nTotal: {{total}}\nDate: {{date}}\nOrder: {{order_number}}\n\n" +
      // 198 The PDF is the receipt: no link. Sent as the premium email in the business's look (lib/email/order-receipt-email.ts).
      "Your receipt is attached to this email as a PDF.\nKeep this email for your records. If you have a question about your order, contact {{org_name}} and give the order number above.",
  },
  {
    // 96.2 Sent in the business's name, like the receipt.
    key: "order_awaiting_payment",
    name: "How to pay an order",
    description:
      "To a customer who chose to pay an order by bank transfer or the business's own method (apps without a website): the business's payment details and the day to pay by. Sent in the business's name, from the app's own email server when its owner set one.",
    placeholders: [
      { name: "org_name", description: "The business's name (the app's name)", sample: "Harbour Books" },
      { name: "customer_name", description: "The customer's name", sample: "Elif Yılmaz" },
      { name: "order_number", description: "The order's number", sample: "1042" },
      { name: "total", description: "The order's total", sample: "₺450.00" },
      { name: "method", description: "The payment method", sample: "Bank transfer" },
      { name: "instructions", description: "The business's details for it, in its own words", sample: "Harbour Books Ltd\nIBAN TR00 0000 0000 0000 0000 0000 00" },
      { name: "due_date", description: "The day to pay by", sample: "17 October 2026" },
      { name: "order_lines", description: "One line per item with its options, and shipping", sample: "Tulip vase × 1: ₺400.00\nShipping: ₺50.00" },
    ],
    subject: "Your order {{order_number}} from {{org_name}}: how to pay",
    body:
      "Dear {{customer_name}},\n\nThank you for your order from {{org_name}}. You chose to pay by {{method}}.\n\n" +
      "{{order_lines}}\nTotal: {{total}}\nOrder: {{order_number}}\n\n" +
      "Please pay {{total}} by {{due_date}}:\n\n{{instructions}}\n\n" +
      "Give the order number {{order_number}} with your payment. {{org_name}} confirms your order once the payment arrives, and you get your receipt then.",
  },
  // 80.4 The shop marked the order shipped, or changed its tracking.
  {
    key: "order_shipped",
    name: "Order shipped",
    description:
      "To a customer when the shop marks their order shipped, or changes its tracking (apps without a website): the carrier, the tracking number or link, the waybill. Sent in the business's name, from the app's own email server when its owner set one.",
    placeholders: [
      { name: "org_name", description: "The business's name (the app's name)", sample: "Harbour Books" },
      { name: "customer_name", description: "The customer's name", sample: "Elif Yılmaz" },
      { name: "order_number", description: "The order's number", sample: "1042" },
      { name: "tracking_lines", description: "The carrier, the tracking number, the tracking link and the waybill, one per line (those the shop gave)", sample: "Carrier: Aras Kargo\nTracking number: 3815602243" },
    ],
    subject: "Your order {{order_number}} from {{org_name}} was shipped",
    body:
      "Dear {{customer_name}},\n\nYour order {{order_number}} from {{org_name}} is on its way.\n\n{{tracking_lines}}\n\n" +
      "You can follow it in the app too, under your orders. If you have a question about your order, contact {{org_name}} and give the order number above.",
  },
  {
    // 47 Sent in the business's name, like the donation receipt.
    key: "payment_refunded",
    name: "Payment refunded",
    description:
      "To a customer or donor when the business refunds their order, ticket, course or donation from the dashboard (apps without a website). Sent in the business's name, from the app's own email server when its owner set one.",
    placeholders: [
      { name: "org_name", description: "The business's name (the app's name)", sample: "Harbour Books" },
      { name: "customer_name", description: "The customer's or donor's name", sample: "Elif Yılmaz" },
      { name: "amount", description: "The amount refunded now", sample: "₺150.00" },
      { name: "what", description: "What was paid for", sample: "order 1042" },
      { name: "total_refunded", description: "Everything refunded of it so far, and of what", sample: "₺150.00 of ₺450.00" },
      { name: "date", description: "The day of the refund", sample: "14 October 2026" },
    ],
    subject: "{{org_name}} refunded {{amount}} of {{what}}",
    body:
      "Dear {{customer_name}},\n\n{{org_name}} refunded {{amount}} of your payment for {{what}}.\n\n" +
      "Refunded so far: {{total_refunded}}\nDate: {{date}}\n\n" +
      "The money goes back to the card you paid with. Banks usually show it within a few working days.\n\nIf you have a question about it, contact {{org_name}} and mention {{what}}.",
  },
  {
    key: "storage_pack_added",
    name: "Storage pack added",
    description: "To a client when a storage pack for an app's Media library is paid by card.",
    placeholders: [NAME, APP_NAME, { name: "pack", description: "The pack", sample: "+25 GB" }, { name: "end_date", description: "The last day of the pack (the plan's period)", sample: "31 Mar 2027" }, ...STORAGE_PLACEHOLDERS],
    subject: "{{app_name}}: {{pack}} of storage added",
    body:
      "Hello {{name}},\n\nThanks for your payment. {{app_name}} now has {{pack}} more storage for its videos, pictures and PDFs, until {{end_date}}. " +
      "Its files take {{used}} of {{storage}}.\n\nWhen you renew your plan by card, you can renew the pack with it.\n\nYour Media library: {{media_url}}" +
      SIGNATURE,
  },
  // 291.6 Renewed on their own
  {
    key: "renewal_failed",
    name: "Renewal failed",
    description: "To a client when Stripe or PayPal couldn't take the payment renewing a plan or add-on of one of their apps (once per failed renewal). The gateway tries again; the link pays it now.",
    placeholders: [
      NAME,
      APP_NAME,
      { name: "item", description: "What renews", sample: "The Pro plan" },
      { name: "amount", description: "What the renewal charges", sample: "$29" },
      { name: "pay_url", description: "Where to pay it: Stripe's page for the invoice, or the app's Plan page for one through PayPal", sample: "https://invoice.stripe.com/i/acct_1/test_0f8e" },
      { name: "plan_url", description: "The app's Plan page, where the renewal is changed or stopped", sample: "https://yallapp.com.tr/dashboard/license" },
    ],
    subject: "{{app_name}}: the renewal didn't go through",
    body:
      "Hello {{name}},\n\nWe couldn't take the payment of {{amount}} renewing {{item}} of {{app_name}}. Your card may have expired or been declined. " +
      "We'll try again over the next few days; to pay it now, or with another card, open:\n{{pay_url}}\n\nYour plan and its renewals: {{plan_url}}" +
      SIGNATURE,
  },
  {
    key: "renewal_soon",
    name: "Renewal in 7 days",
    description: "To a client 7 days before Stripe or PayPal renews a plan or add-on of one of their apps paid for 12, 24 or 36 months (once per renewal), or any one that started with a coupon, before its first renewal at the full price.",
    placeholders: [
      NAME,
      APP_NAME,
      { name: "item", description: "What renews", sample: "The Pro plan" },
      { name: "amount", description: "What the renewal charges, with its currency", sample: "$290" },
      { name: "renew_date", description: "The day it is charged", sample: "29 Dec 2026" },
      { name: "provider", description: "Who charges it: Stripe or PayPal", sample: "Stripe" },
      { name: "plan_url", description: "The app's Plan page, where the subscription is cancelled or the card changed", sample: "https://yallapp.com.tr/dashboard/license" },
    ],
    subject: "{{app_name}}: {{item}} renews on {{renew_date}}",
    body:
      "Hello {{name}},\n\n{{item}} of {{app_name}} renews on its own on {{renew_date}}: {{amount}} will be charged through {{provider}}. There's nothing to do to keep it.\n\n" +
      "To cancel it or change the card, before that day: {{plan_url}}" +
      SIGNATURE,
  },
  {
    key: "subscription_cancelled",
    name: "Subscription cancelled",
    description: "To a client when a plan or add-on that Stripe or PayPal renews is cancelled on the dashboard, by them or by our team in their account.",
    placeholders: [
      NAME,
      APP_NAME,
      { name: "item", description: "What was cancelled", sample: "The Pro plan" },
      { name: "provider", description: "Who charged it: Stripe or PayPal", sample: "Stripe" },
      { name: "until_line", description: "Until when it runs, and a blank line; empty when nothing of it is left", sample: "It runs until 31 Mar 2027.\n\n" },
      { name: "plan_url", description: "The app's Plan page, where it is brought back or paid again", sample: "https://yallapp.com.tr/dashboard/license" },
    ],
    subject: "{{app_name}}: the subscription is cancelled",
    body:
      "Hello {{name}},\n\n{{item}} of {{app_name}} won't renew again: nothing more is charged for it through {{provider}}.\n\n{{until_line}}" +
      "If you change your mind: {{plan_url}}" +
      SIGNATURE,
  },
  // 320 A plan's free trial
  {
    key: "trial_started",
    name: "Free trial started",
    description: "To a client when their first plan starts with its free trial: until when it's free, what Stripe charges then and where it's cancelled.",
    placeholders: [
      NAME,
      APP_NAME,
      { name: "plan", description: "The plan's name", sample: "Pro" },
      { name: "end_date", description: "The day the trial ends and the card is charged", sample: "6 Jan 2027" },
      { name: "amount", description: "What is charged then, with its currency", sample: "$290" },
      { name: "period", description: "How long that pays for", sample: "1 year" },
      { name: "plan_url", description: "The app's Plan page, where the trial is cancelled or the plan started now", sample: "https://yallapp.com.tr/dashboard/license" },
      { name: "hold_line", description: "What opens with the first payment only, and a blank line; empty when our team lets trials publish", sample: "Publishing to the stores opens with the first payment.\n\n" },
      { name: "key_line", description: "The license key for an app on WordPress, and a blank line; empty for others", sample: "License key: YLP-0000-0000-0000\n\n" },
      { name: "dashboard_url", description: "The client dashboard's address", sample: "https://yallapp.com.tr/dashboard" },
    ],
    subject: "{{app_name}}: your free trial has started",
    body:
      "Hello {{name}},\n\nThe {{plan}} plan of {{app_name}} is on, free until {{end_date}}. Nothing was charged today.\n\n" +
      "On {{end_date}}, {{amount}} for {{period}} will be charged through Stripe and the plan goes on. To pay nothing, cancel before that day: {{plan_url}}\n\nWhen the free trial is over, the app stops until the plan is paid.\n\n" +
      "{{hold_line}}{{key_line}}Set up your app and build it in your dashboard: {{dashboard_url}}" +
      SIGNATURE,
  },
  {
    key: "trial_ending",
    name: "Free trial ends in 2 days",
    description: "To a client 2 days before their free trial ends and Stripe charges the plan (once; never for a trial they cancelled).",
    placeholders: [
      NAME,
      APP_NAME,
      { name: "plan", description: "The plan's name", sample: "Pro" },
      { name: "end_date", description: "The day the trial ends and the card is charged", sample: "6 Jan 2027" },
      { name: "amount", description: "What is charged then, with its currency", sample: "$290" },
      { name: "period", description: "How long that pays for", sample: "1 year" },
      { name: "plan_url", description: "The app's Plan page, where the trial is cancelled or the card changed", sample: "https://yallapp.com.tr/dashboard/license" },
    ],
    subject: "{{app_name}}: your free trial ends on {{end_date}}",
    body:
      "Hello {{name}},\n\nThe free trial of the {{plan}} plan of {{app_name}} ends on {{end_date}}. {{amount}} for {{period}} will be charged through Stripe that day and the plan goes on. There's nothing to do to keep it.\n\n" +
      "To cancel and pay nothing, or to change the card, before that day: {{plan_url}}\n\nWhen the free trial is over, the app stops until the plan is paid." +
      SIGNATURE,
  },
  {
    key: "trial_unpaid",
    name: "Free trial over, card declined",
    description: "To a client when their free trial is over and Stripe couldn't take the plan's first payment (once per failed payment): the app has stopped, and the link pays it now.",
    placeholders: [
      NAME,
      APP_NAME,
      { name: "item", description: "What is paid for", sample: "The Pro plan" },
      { name: "amount", description: "What is charged, with its currency", sample: "$290" },
      { name: "pay_url", description: "Where to pay it: Stripe's page for the invoice, or the app's Plan page", sample: "https://invoice.stripe.com/i/acct_1/test_0f8e" },
      { name: "plan_url", description: "The app's Plan page, where the card or the plan is changed", sample: "https://yallapp.com.tr/dashboard/license" },
    ],
    subject: "{{app_name}} has stopped: the payment didn't go through",
    body:
      "Hello {{name}},\n\nThe free trial of {{app_name}} is over, and we couldn't take the payment of {{amount}} for {{item}}. Your card may have expired or been declined. The app has stopped until the plan is paid.\n\n" +
      "Pay it now, with this card or another, and the app is back at once:\n{{pay_url}}\n\nWe'll also try the card again over the next few days. Your plan: {{plan_url}}" +
      SIGNATURE,
  },
  // 133 Add-ons
  {
    key: "addon_added",
    name: "Add-on added",
    description: "To a client when an add-on for one of their apps is paid by card or covered by a coupon (bought or renewed).",
    placeholders: [
      NAME,
      APP_NAME,
      { name: "addon", description: "The add-on", sample: "+10 pages" },
      { name: "period", description: "How it's paid", sample: "6 months" },
      { name: "until_line", description: "Until when it runs, and a blank line; empty for a one-time add-on", sample: "It runs until 31 Mar 2027.\n\n" },
      { name: "payment_line", description: "The payment and its receipt, and a blank line", sample: "Paid: EGP 500 by card through Kashier.\nReceipt: https://yallapp.com.tr/dashboard/license/receipts/0f8e\n\n" },
      { name: "addons_url", description: "The app's Add-ons page", sample: "https://yallapp.com.tr/dashboard/addons" },
    ],
    subject: "{{app_name}}: {{addon}} added",
    body: "Hello {{name}},\n\nThanks for your payment. {{app_name}} now has {{addon}} ({{period}}).\n\n{{until_line}}{{payment_line}}Your add-ons: {{addons_url}}" + SIGNATURE,
  },
  {
    key: "addon_ends_soon",
    name: "Add-on ends soon",
    description: "To a client 7 days before an add-on of one of their apps ends (once per end date).",
    placeholders: [
      NAME,
      APP_NAME,
      { name: "addon", description: "The add-on", sample: "+10 pages" },
      { name: "end_date", description: "Its last day", sample: "31 Mar 2027" },
      { name: "addons_url", description: "The app's Add-ons page, where it is renewed", sample: "https://yallapp.com.tr/dashboard/addons" },
    ],
    subject: "{{app_name}}: {{addon}} ends on {{end_date}}",
    body: "Hello {{name}},\n\n{{addon}} of {{app_name}} ends on {{end_date}}. To keep it, renew it on your Add-ons page:\n{{addons_url}}" + SIGNATURE,
  },
  // 238 Yalla LMS & theme
  {
    key: "yalla_bought",
    name: "Yalla LMS & theme bought",
    description: "To a client when Yalla LMS, the Yalla theme or both are paid by card (bought or renewed). The code itself is never in the email: the dashboard shows it.",
    placeholders: [
      NAME,
      { name: "item", description: "What was bought", sample: "Yalla LMS and the Yalla theme" },
      { name: "until_line", description: "Until when it runs, and a blank line", sample: "It runs until 2 Dec 2027.\n\n" },
      { name: "payment_line", description: "The payment and its receipt, and a blank line", sample: "Paid: USD 400 by card through iyzico.\nReceipt: https://yallapp.com.tr/dashboard/license/receipts/0f8e\n\n" },
      { name: "page_url", description: "Dashboard › Yalla LMS & theme, where the code and the site are", sample: "https://yallapp.com.tr/dashboard/yalla" },
    ],
    subject: "{{item}}: thanks for your payment",
    body: "Hello {{name}},\n\nThanks for your payment. You now have {{item}} for a year.\n\n{{until_line}}{{payment_line}}Your code, the site it's on and your downloads: {{page_url}}" + SIGNATURE,
  },
  {
    key: "yalla_ends_soon",
    name: "Yalla LMS & theme ends soon",
    description: "To a client 7 days before Yalla LMS or the Yalla theme they bought ends, unless they cancelled the renewal.",
    placeholders: [
      NAME,
      { name: "item", description: "What ends", sample: "Yalla LMS" },
      { name: "end_date", description: "When it ends", sample: "2 Dec 2027" },
      { name: "page_url", description: "Dashboard › Yalla LMS & theme, to renew", sample: "https://yallapp.com.tr/dashboard/yalla" },
    ],
    subject: "{{item}} ends on {{end_date}}",
    body: "Hello {{name}},\n\n{{item}} ends on {{end_date}}. To keep its updates and licence, renew it for another year:\n{{page_url}}" + SIGNATURE,
  },
  {
    key: "addon_task",
    name: "Add-on service to do (team)",
    description: "To the team (Yallapp's contact email, or the publishing team's for publishing) when a client buys, or is given, an add-on the team does for them.",
    placeholders: [
      { name: "client_name", description: "The client's name", sample: "Ada Lovelace" },
      { name: "app_name", description: "The app", sample: "Ada Academy" },
      { name: "addon", description: "The add-on", sample: "We publish your app to the stores for you" },
      { name: "period", description: "How it's paid", sample: "1 year" },
      { name: "email", description: "The client's email", sample: "ada@example.com" },
      { name: "whatsapp", description: "The client's WhatsApp number", sample: "+90 555 111 22 33" },
      { name: "admin_url", description: "Admin › Add-ons › Tasks", sample: "https://yallapp.com.tr/admin/addons?tab=tasks" },
    ],
    subject: "Yallapp: {{addon}} for {{app_name}}",
    body: "{{client_name}} has {{addon}} ({{period}}) for {{app_name}}: a task for the team.\n\nEmail: {{email}}\nWhatsApp: {{whatsapp}}\n\nOpen the task: {{admin_url}}",
  },
  {
    key: "storage_pack_ended",
    name: "Storage pack ended, files over the storage",
    description: "To a client when a storage pack of an app ended and its files take more than the storage left (once per pack and end date). Nothing is deleted.",
    placeholders: [NAME, APP_NAME, { name: "pack", description: "The pack that ended", sample: "+25 GB" }, ...STORAGE_PLACEHOLDERS],
    subject: "{{app_name}}: your storage pack ended",
    body:
      "Hello {{name}},\n\nThe {{pack}} storage pack of {{app_name}} has ended. Its files take {{used}}, more than its {{storage}} of storage now.\n\n" +
      "Nothing has been deleted and your videos keep playing in the app, but new uploads are paused until you buy more storage or delete files you don't need.\n\n" +
      "Your Media library: {{media_url}}" +
      SIGNATURE,
  },
  {
    key: "chat_expiring",
    name: "Chat messages deleted soon",
    description: "To a client 30 days before chat messages sent over a year ago are deleted (once per day of the oldest message). The client can keep them for another year.",
    placeholders: [
      NAME,
      APP_NAME,
      { name: "date", description: "The day they are deleted", sample: "21 Nov 2026" },
      { name: "conversations", description: "How many conversations have such messages", sample: "4" },
      { name: "chat_url", description: "The link to the app's Chat page", sample: "https://yallapp.com.tr/dashboard/open?app=sample&to=chat" },
    ],
    subject: "{{app_name}}: chat messages will be deleted on {{date}}",
    body:
      "Hello {{name}},\n\nChat messages are kept for a year. In {{conversations}} conversations of {{app_name}}, messages sent over a year ago will be deleted on {{date}}, with their photos, videos, voice messages and files.\n\n" +
      "To keep them for another year, open Chat and choose Keep messages. You can also delete a whole conversation or single messages there whenever you like.\n\n" +
      "Chat: {{chat_url}}" +
      SIGNATURE,
  },
  // 80.2 A daily check found one of the app's connections broken.
  {
    key: "integration_failed",
    name: "Connection needs attention",
    description: "To a client when a daily check finds one of their app's connections broken (its website or platform, payment keys, a push key). Once until it works again.",
    placeholders: [
      NAME,
      APP_NAME,
      { name: "title", description: "What needs attention", sample: "Rose Shop: your payment keys need attention" },
      { name: "problem", description: "What the check found and what to do", sample: "iyzico didn't accept your payment keys, so your app can't take card payments. Check the keys in your iyzico panel." },
      { name: "details", description: "The check's details, one per line (may be empty)", sample: "HTTP 401" },
      { name: "integrations_url", description: "The link to the app's Integrations page", sample: "https://yallapp.com.tr/dashboard/open/sample?to=integrations" },
    ],
    subject: "{{title}}",
    body:
      "Hello {{name}},\n\nOur daily check of {{app_name}}'s connections found a problem.\n\n{{problem}}\n\n{{details}}\n\n" +
      "Integrations shows each connection and its last test. Test it again there once it's fixed:\n{{integrations_url}}" +
      SIGNATURE,
  },
  {
    // 86.4 Sent from the daily job once a week (Monday to Wednesday, in the app's time zone), for the week before.
    key: "weekly_summary",
    name: "Weekly summary",
    description: "To a client every Monday for each active app that was used or sold something the week before: its numbers beside the week before it. The owner turns it off on the app's Analytics page.",
    placeholders: [
      NAME,
      APP_NAME,
      { name: "week", description: "The week, in the app's time zone", sample: "19 – 25 October 2026" },
      { name: "summary", description: "The week's numbers, one per line, each beside the week before", sample: "Installs: 12 (8 the week before)\nDaily active users: 31 on average (27)\nPaid orders: 5, ₺1,250.00 (3)" },
      { name: "analytics_url", description: "The app's Analytics page for that week", sample: "https://yallapp.com.tr/dashboard/open/sample?to=analytics" },
    ],
    subject: "{{app_name}}: your week, {{week}}",
    body:
      "Hello {{name}},\n\nHere is how {{app_name}} did in the week of {{week}}, beside the week before:\n\n{{summary}}\n\n" +
      "Every number, day by day, is on your Analytics page:\n{{analytics_url}}\n\n" +
      "You get this every Monday. To stop it, turn off \"Weekly summary by email\" on the same page." +
      SIGNATURE,
  },
  {
    key: "own_whatsapp_failed",
    name: "Own WhatsApp number failed",
    description:
      "To a client when their own WhatsApp number (WABEK, on App sign-in) couldn't send an app's sign-in code. At most one a day per app; Yallapp's number sent the code instead.",
    placeholders: [
      NAME,
      APP_NAME,
      { name: "date", description: "The day it failed", sample: "14 Oct 2026" },
      { name: "sign_in_url", description: "The link to the app's App sign-in page", sample: "https://yallapp.com.tr/dashboard/open?app=sample&to=app-sign-in" },
    ],
    subject: "{{app_name}}: your WhatsApp number couldn't send sign-in codes",
    body:
      "Hello {{name}},\n\nOn {{date}}, your own WhatsApp number couldn't send a sign-in code for {{app_name}}. " +
      "So your customers still got their codes, we sent them from Yallapp's WhatsApp number, when it was available.\n\n" +
      "Check your number and your API key in your WABEK account, then send a test code on App sign-in:\n{{sign_in_url}}" +
      SIGNATURE,
  },
  {
    key: "own_email_failed",
    name: "Own email server failed",
    description:
      "To a client when their own email server (Your app's email, on App sign-in) couldn't send an email to one of their app's users. At most one a day per app; Yallapp's server sent the email instead.",
    placeholders: [
      NAME,
      APP_NAME,
      { name: "date", description: "The day it failed", sample: "14 Oct 2026" },
      { name: "reason", description: "Why, in plain words (never a password)", sample: "The email server refused the username or password." },
      { name: "sign_in_url", description: "The link to the app's App sign-in page", sample: "https://yallapp.com.tr/dashboard/open?app=sample&to=app-sign-in" },
    ],
    subject: "{{app_name}}: your email server couldn't send an email",
    body:
      "Hello {{name}},\n\nOn {{date}}, your own email server couldn't send an email to someone using {{app_name}}:\n{{reason}}\n\n" +
      "So they still got it, we sent it from Yallapp's email address instead, with your app's name.\n\n" +
      "Check your email server's settings, then send a test email on App sign-in:\n{{sign_in_url}}" +
      SIGNATURE,
  },
  {
    key: "team_invitation",
    name: "Team invitation",
    description:
      "60 To someone a client invited to their team (Dashboard › Team), in the invitee's dashboard language when they have an account, else the inviter's. The link works once, for 7 days.",
    placeholders: [
      { name: "name", description: "The invitee's name", sample: "Leyla Kaya" },
      { name: "inviter", description: "Who invited them", sample: "Ada Lovelace" },
      { name: "business", description: "The client's business (its app, or their name)", sample: "Ada Academy" },
      { name: "role", description: "Manager or Staff, in the email's language", sample: "Staff" },
      { name: "link", description: "The link to join (once, 7 days)", sample: "https://yallapp.com.tr/team/join?token=sample" },
      { name: "expires", description: "When the link stops working", sample: "27 Oct 2026" },
    ],
    subject: "{{inviter}} invited you to {{business}} on Yallapp",
    body:
      "Hello {{name}},\n\n{{inviter}} invited you to work with them on {{business}} on Yallapp, as {{role}}.\n\n" +
      "Open this link to join. You can set your password there, or sign in if you already use Yallapp:\n\n{{link}}\n\n" +
      "The link works once, until {{expires}}. If you weren't expecting this, you can ignore this email." +
      SIGNATURE,
  },
  // 66 Deleting a Yallapp account
  {
    key: "account_deletion_request",
    name: "Account deletion request (team)",
    description: "66 To Yallapp's contact email (Settings) when a client asks to delete their Yallapp account from the dashboard, and when they cancel the request.",
    placeholders: [
      { name: "client_name", description: "The client's name", sample: "Ada Lovelace" },
      { name: "event", description: "What happened", sample: "asked us to delete their Yallapp account" },
      { name: "email", description: "Their email", sample: "ada@academy.example" },
      { name: "whatsapp", description: "Their WhatsApp number", sample: "+905321234567" },
      { name: "apps", description: "Their apps' names", sample: "Ada Academy, Ada Shop" },
      { name: "plans_line", description: "“Plans still running: …” and a line break when an app's plan hasn't ended; empty otherwise", sample: "Plans still running: Ada Academy (growth, until 2027-03-31)\n" },
      { name: "reason_line", description: "“Reason: …” and a line break when they gave one; empty otherwise", sample: "Reason: We're closing the academy.\n" },
      { name: "admin_url", description: "The requests in the admin", sample: "https://yallapp.com.tr/admin/account-deletion" },
    ],
    subject: "Account deletion: {{client_name}} {{event}}",
    body:
      "{{client_name}} {{event}}.\nEmail: {{email}}\nWhatsApp: {{whatsapp}}\nApps: {{apps}}\n{{plans_line}}{{reason_line}}\n" +
      "The requests and what to delete: {{admin_url}}",
  },
  {
    key: "account_deletion_received",
    name: "Account deletion request received",
    description: "66 To a client who asked to delete their Yallapp account, in their dashboard language.",
    placeholders: [
      NAME,
      { name: "days", description: "The days within which the account is deleted", sample: "30" },
      { name: "dashboard_url", description: "The page where they can cancel the request", sample: "https://yallapp.com.tr/dashboard/account" },
    ],
    subject: "We received your request to delete your Yallapp account",
    body:
      "Hello {{name}},\n\nWe received your request to delete your Yallapp account. We'll delete it, with its apps and their data, within {{days}} days, and email you when it's done.\n\n" +
      "Until then you can cancel the request from your dashboard:\n{{dashboard_url}}\n\n" +
      "If you didn't ask for this, cancel the request, change your password and write to us at {{yallapp_email}}." +
      SIGNATURE,
  },
  {
    key: "account_deletion_done",
    name: "Account deleted",
    description: "66 To a client when our team marks their account deletion request done (Admin › Account deletion), in the language they asked in.",
    placeholders: [NAME],
    subject: "Your Yallapp account was deleted",
    body:
      "Hello {{name}},\n\nYour Yallapp account was deleted, with its apps and their data, as you asked. " +
      "We keep only the billing records that accounting and tax laws require, and a record of your request.\n\n" +
      "Apps you published under your own store accounts stay there until you remove them. Thank you for using Yallapp." +
      SIGNATURE,
  },
  // 70 Two-step sign-in
  {
    key: "two_step_on",
    name: "Two-step sign-in turned on",
    description: "70 To anyone (clients, their team members, our team) who turned on two-step sign-in, in their dashboard language.",
    placeholders: [
      NAME,
      { name: "date", description: "When it was turned on (UTC)", sample: "2026-10-21 09:30 UTC" },
      { name: "account_url", description: "Where it is managed: Your account in the dashboard (or the admin)", sample: "https://yallapp.com.tr/dashboard/account" },
    ],
    subject: "Two-step sign-in is on for your Yallapp account",
    body:
      "Hello {{name}},\n\nTwo-step sign-in was turned on for your Yallapp account on {{date}}. From now on, signing in to yallapp.com.tr and Yallapp Business asks for a code from your authenticator app after your password.\n\n" +
      "Keep your recovery codes somewhere safe: each one signs you in once if you lose your phone. You can manage it here:\n{{account_url}}\n\n" +
      "If you didn't do this, reset your password at once and write to us at {{yallapp_email}}." +
      SIGNATURE,
  },
  {
    key: "two_step_off",
    name: "Two-step sign-in turned off",
    description: "70 To anyone whose two-step sign-in was turned off (by them, or reset by our team in Admin › Team), in their dashboard language.",
    placeholders: [
      NAME,
      { name: "date", description: "When it was turned off (UTC)", sample: "2026-10-21 09:30 UTC" },
      { name: "account_url", description: "Where to turn it on again: Your account in the dashboard (or the admin)", sample: "https://yallapp.com.tr/dashboard/account" },
    ],
    subject: "Two-step sign-in is off for your Yallapp account",
    body:
      "Hello {{name}},\n\nTwo-step sign-in was turned off for your Yallapp account on {{date}}. Signing in now needs only your password.\n\n" +
      "You can turn it on again here:\n{{account_url}}\n\n" +
      "If you didn't do this or ask for it, reset your password at once, turn two-step sign-in on again and write to us at {{yallapp_email}}." +
      SIGNATURE,
  },  // 252 Contracts
  {
    key: "contract_sent",
    name: "Contract to sign",
    description: "252 To the client's email when the team sends a contract, a new version of it, or sends it again (Admin › Contracts), in the contract's language. The link works for this version until it is signed, replaced or cancelled.",
    placeholders: [
      { name: "company", description: "The client's company", sample: "Nile Academy" },
      { name: "title", description: "The contract's title", sample: "Service agreement" },
      { name: "number", description: "The contract's number", sample: "YC-7Q2K9D" },
      { name: "version", description: "The version to sign", sample: "1" },
      { name: "link", description: "The signing page", sample: "https://yallapp.com.tr/contracts/sign/abc" },
    ],
    subject: "Contract {{number}} from Yallapp to sign",
    body:
      "Hello {{company}},\n\nYallapp sent you a contract to read and sign: {{title}}, no. {{number}}, version {{version}}.\n\n" +
      "Read and sign it here:\n{{link}}\n\n" +
      "Before you sign, we email a 6-digit code to this address, to confirm it is yours. After signing, you get a copy of the signed PDF.\n\n" +
      "Questions? Write to us at {{yallapp_email}}." +
      SIGNATURE,
  },
  {
    key: "contract_code",
    name: "Contract email code",
    description: "252 The 6-digit code the signer enters on the signing page before signing: 10 minutes, used once. In the contract's language.",
    placeholders: [
      { name: "code", description: "The 6-digit code", sample: "482913" },
      { name: "number", description: "The contract's number", sample: "YC-7Q2K9D" },
    ],
    subject: "Your code for contract {{number}}: {{code}}",
    body:
      "Your code to sign contract {{number}}: {{code}}\n\n" +
      "It works for 10 minutes. If you didn't ask for it, you can ignore this email: nothing is signed without the code." +
      SIGNATURE,
  },
  {
    key: "contract_signed",
    name: "Contract signed (to the client)",
    description: "252 To the signer once they sign, with the signed PDF attached, in the contract's language.",
    placeholders: [
      { name: "company", description: "The client's company", sample: "Nile Academy" },
      { name: "signer", description: "Who signed", sample: "Mona Adel" },
      { name: "number", description: "The contract's number", sample: "YC-7Q2K9D" },
      { name: "version", description: "The version signed", sample: "1" },
      { name: "date", description: "When it was signed (UTC)", sample: "2026-12-05 10:30 UTC" },
      { name: "link", description: "The signing page, where the PDF can be downloaded again", sample: "https://yallapp.com.tr/contracts/sign/abc" },
    ],
    subject: "Signed: contract {{number}} with Yallapp",
    body:
      "Hello {{company}},\n\n{{signer}} signed contract {{number}}, version {{version}}, on {{date}}. The signed PDF is attached.\n\n" +
      "You can download it again here:\n{{link}}\n\n" +
      "Only Yallapp can change the contract, and every change is a new version that you sign again." +
      SIGNATURE,
  },
  {
    key: "contract_signed_team",
    name: "Contract signed (to the team)",
    description: "252 To Yallapp's contract email (Admin › Contracts › Yallapp's details, else the contact email in Settings) when a client signs, with the signed PDF attached. In English.",
    placeholders: [
      { name: "company", description: "The client's company", sample: "Nile Academy" },
      { name: "signer", description: "Who signed, with their title", sample: "Mona Adel, Owner" },
      { name: "signer_email", description: "The email confirmed with the code", sample: "mona@nile.example" },
      { name: "number", description: "The contract's number", sample: "YC-7Q2K9D" },
      { name: "version", description: "The version signed", sample: "1" },
      { name: "date", description: "When it was signed (UTC)", sample: "2026-12-05 10:30 UTC" },
      { name: "admin_url", description: "The contract in Admin › Contracts", sample: "https://yallapp.com.tr/admin/contracts/abc" },
    ],
    subject: "Signed: contract {{number}} with {{company}}",
    body: "{{signer}} ({{signer_email}}) signed contract {{number}}, version {{version}}, for {{company}} on {{date}}. The signed PDF is attached.\n\nThe contract:\n{{admin_url}}" + SIGNATURE,
  },
  {
    key: "agency_ended",
    name: "Your agency ended (to its clients)",
    description: "92 To each client of an agency the team ended: their account is Yallapp's own now, and they pay Yallapp from their next renewal.",
    placeholders: [
      NAME,
      { name: "agency", description: "The agency's name", sample: "Nile Digital" },
      { name: "dashboard_url", description: "The dashboard", sample: "https://yallapp.com.tr/dashboard" },
    ],
    subject: "Your apps are now with Yallapp directly",
    body:
      "Hello {{name}},\n\n{{agency}} no longer manages apps on Yallapp, so your account is now with Yallapp directly. Your apps keep working as they are until their plans end: nothing changes in them.\n\n" +
      "From your next renewal, you renew your plans with Yallapp from your dashboard:\n{{dashboard_url}}\n\n" +
      "If you have a question, reply to this email or write to us on WhatsApp." +
      SIGNATURE,
  },
  {
    key: "agency_application",
    name: "Agency application (team)",
    description: "92.11 To Yallapp's contact email (Settings) when an agency applies on the resellers page (/resellers, in any language). In English. Every application is in Admin › Agencies › Applications.",
    placeholders: [
      { name: "name", description: "Who applied", sample: "Nour Hassan" },
      { name: "agency", description: "Their agency", sample: "Nile Digital" },
      { name: "email", description: "Their email", sample: "nour@nile.example" },
      { name: "phone", description: "Their phone or WhatsApp number", sample: "+201001234567" },
      { name: "country", description: "Their country", sample: "Egypt (EG)" },
      { name: "website", description: "Their website, or “None given”", sample: "https://nile.example" },
      { name: "clients", description: "Roughly how many clients they have", sample: "6 to 20" },
      { name: "lang", description: "The language of the page they applied from", sample: "Arabic" },
      { name: "message", description: "Their message", sample: "We build websites for clinics and shops in Cairo." },
      { name: "admin_url", description: "The applications in the admin", sample: "https://yallapp.com.tr/admin/agencies/applications" },
    ],
    subject: "Agency application: {{agency}}",
    body:
      "{{name}} applied to resell Yallapp with {{agency}}.\n\nEmail: {{email}}\nPhone or WhatsApp: {{phone}}\nCountry: {{country}}\nWebsite: {{website}}\nClients: {{clients}}\nPage language: {{lang}}\n\n" +
      "Their message:\n{{message}}\n\nEvery application and its status: {{admin_url}}",
  },
];

export function emailTemplate(key: string): EmailTemplateDefinition | undefined {
  return EMAIL_TEMPLATES.find((t) => t.key === key);
}

/** The placeholders a template may use: its own and the global ones. */
export function allowedPlaceholders(template: EmailTemplateDefinition): Placeholder[] {
  return [...template.placeholders, ...GLOBAL_PLACEHOLDERS];
}

/** `{{ name }}` with anything between the braces, so a typo is found too. */
const PLACEHOLDER = /\{\{([^{}]*)\}\}/g;

/**
 * Problems with an edited subject or body: placeholders the template
 * doesn't have, and stray braces. Empty when it can be saved.
 */
export function placeholderErrors(text: string, template: EmailTemplateDefinition): string[] {
  const allowed = new Set(allowedPlaceholders(template).map((p) => p.name));
  const errors: string[] = [];
  for (const match of text.matchAll(PLACEHOLDER)) {
    const name = match[1]!;
    if (!allowed.has(name)) errors.push(`{{${name}}} isn't a placeholder of this email.`);
  }
  if (/\{\{|\}\}/.test(text.replace(PLACEHOLDER, ""))) errors.push("Every {{ needs a closing }}, around a placeholder name.");
  return [...new Set(errors)];
}

export interface TemplateText {
  subject: string;
  body: string;
}

/** Checks the admin's form for a template; the subject and body to save, or an error per field. */
export function readTemplateForm(
  template: EmailTemplateDefinition,
  input: { subject: string; body: string },
): { ok: true; text: TemplateText } | { ok: false; errors: Record<string, string> } {
  const subject = input.subject.replace(/\s+/g, " ").trim();
  const body = input.body.replace(/\r\n?/g, "\n").replace(/\s+$/, "");
  const errors: Record<string, string> = {};
  if (!subject) errors.subject = "Enter the subject.";
  else if (subject.length > 200) errors.subject = "Use at most 200 characters.";
  else if (placeholderErrors(subject, template).length) errors.subject = placeholderErrors(subject, template)[0]!;
  if (!body.trim()) errors.body = "Enter the email's text.";
  else if (body.length > 10_000) errors.body = "Use at most 10,000 characters.";
  else if (placeholderErrors(body, template).length) errors.body = placeholderErrors(body, template).join(" ");
  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, text: { subject, body } };
}

/** A value for a placeholder: text (escaped in the HTML part), or text with HTML we made safe ourselves. */
export type TemplateValue = string | { text: string; html: string };

export interface RenderedEmail {
  subject: string;
  text: string;
  html: string;
}

/**
 * Fills a template's placeholders. The text part gets the values as they
 * are; the HTML part escapes the template's text and every value (a safe
 * HTML value is used as given). Missing values are empty.
 */
export function renderTemplate(text: TemplateText, values: Record<string, TemplateValue>, lang: Lang = "en"): RenderedEmail {
  // 295.15 In Arabic a sum keeps its own order.
  const kept = (value: string) => (lang === "ar" ? keepSum(value) : value);
  const plain = (v: TemplateValue | undefined) => (v === undefined ? "" : kept(typeof v === "string" ? v : v.text));
  const read = (filled: string) => (lang === "ar" ? arabicLines(filled) : filled);
  const subject = read(text.subject.replace(PLACEHOLDER, (_, name: string) => plain(values[name]).replace(/\s+/g, " ")).trim());
  const bodyText = read(text.body.replace(PLACEHOLDER, (_, name: string) => plain(values[name])));
  let html = "";
  let last = 0;
  for (const match of text.body.matchAll(PLACEHOLDER)) {
    html += ltrSpans(escapeHtml(text.body.slice(last, match.index))).replace(/\n/g, "<br>\n");
    const value = values[match[1]!];
    html += value === undefined ? "" : typeof value === "string" ? escapeHtml(kept(value)).replace(/\n/g, "<br>\n") : value.html;
    last = match.index + match[0].length;
  }
  html += ltrSpans(escapeHtml(text.body.slice(last))).replace(/\n/g, "<br>\n");
  return {
    subject,
    text: bodyText,
    // 56 An email in Arabic or Turkish says its language, and Arabic reads right to left.
    // 200 Marked plain: sendMail and sendAppMail dress it in the premium look before it goes (lib/email/premium-mail.ts).
    html: `<!doctype html><html${lang === "en" ? "" : ` lang="${lang}" dir="${LANG_INFO[lang].dir}"`}><body data-ylp-plain style="font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.6;color:#24223a">${html}</body></html>`,
  };
}

/** Sample values for the admin's preview and test email. */
export function sampleValues(template: EmailTemplateDefinition): Record<string, string> {
  return Object.fromEntries(allowedPlaceholders(template).map((p) => [p.name, p.sample]));
}
