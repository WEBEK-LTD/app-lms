/**
 * The WEBEK team's roles in the super admin pages (roadmap 11.7) and what
 * each one may do. Everyone in SUPER_ADMIN_EMAILS is an owner; the rest of
 * the team is kept in the database (admin_members).
 */

export const ADMIN_ROLES = ["owner", "admin", "support", "viewer"] as const;
export type AdminRole = (typeof ADMIN_ROLES)[number];

export const ADMIN_PERMISSIONS = [
  /** Every admin page, read only. */
  "view",
  /** Invite people, change their roles, remove them. */
  "team.manage",
  /** Activate, extend or change a client's plan, a new license key, release a website. */
  "clients.license",
  /** Suspend and reinstate clients. */
  "clients.suspend",
  /** Add clients, edit their details and their app's settings (their dashboard), app users and notifications. */
  "clients.edit",
  /** Send a client's emails again: the license key, a password link. */
  "clients.email",
  /** Run a client's build again, or close one that stopped. */
  "builds.manage",
  /** Publish clients' apps for them (roadmap 14.1): the Publishing queue, its statuses and notes. */
  "publishing.manage",
  /** Plans, prices and what each plan offers. */
  "plans.edit",
  /** 133 Add-ons: what they are, their prices, who may buy them, the top plans. */
  "addons.edit",
  /** 133 Add-on services: their tasks for the team (new, in progress, done). */
  "addons.tasks",
  /** Yallapp's payment accounts (iyzico, Kashier, Fawaterk), the marketplace commission and payouts. */
  "payments.manage",
  /** Platform settings: sign-in codes, email, contact details. */
  "settings.edit",
  /** Plugin releases. */
  "releases.manage",
  /** App types, websites and features switched on or off. */
  "switches.edit",
  /** The demo apps on /demo (roadmap 16): create or refresh them, build them, pick the public download. */
  "demos.manage",
  /** 114 Email campaigns: write them, their templates and audiences, and send tests. */
  "marketing.edit",
  /** 114 Send or schedule a campaign to the people registered on Yallapp, pause, resume or cancel it, and change who never gets one. */
  "marketing.send",
  /** The app-builder bot's dictionary: add, remove or switch off phrases, and map or ignore what owners typed that it didn't understand. */
  "bot.edit",
  /** 106 Studio Market: review templates sent for their first publish (approve and publish them, or send them back with notes). */
  "market.review",
  /**
   * 106.11 Studio Market's payouts: see designers' ID numbers and bank accounts in full and their ID documents,
   * approve their checks or ask for a fix, prepare the month's bank file and download it, mark payouts sent or cancel them.
   */
  "market.payouts",
  /** 132 Give Prime to a client's apps as a gift (never charged, the plan and invoices unchanged), and take it back. */
  "prime.gift",
  /** 132.112 Move a client's app, or 132.115 its plan, to another account or app, with the owner's approval code. */
  "apps.transfer",
  /** 132.114 Copy a client's app into another account or the same one. */
  "apps.copy",
  /** 252 Contracts with clients: templates, Yallapp's details, create, change (a new version), send, resend and cancel. */
  "contracts.manage",
  /** 255 Custom apps: add and edit them, and choose which clients' apps are built from them. */
  "custom_apps.manage",
  /** 269 Admin › SEO: run the SEO bot, pause it, undo its changes, its competitors and settings, and connect Search Console. */
  "seo.manage",
  /** 281 The site editor: change the public website's pages, save drafts, publish them and restore an earlier version. */
  "site.edit",
  /** 92 Agencies: make an account an agency, its tier, discount and status, its clients, end it, and the tiers. */
  "agencies.manage",
  /** 301 The team's mailboxes: connect them, their passwords, and who of the team uses each. */
  "mailboxes.manage",
  /** 301 Answer email from the team mailboxes someone was given. */
  "mail.reply",
] as const;
export type AdminPermission = (typeof ADMIN_PERMISSIONS)[number];

const SUPPORT: readonly AdminPermission[] = ["view", "clients.license", "clients.edit", "clients.email", "builds.manage", "publishing.manage", "bot.edit", "market.review", "addons.tasks", "mail.reply"];

export const ROLE_PERMISSIONS: Record<AdminRole, readonly AdminPermission[]> = {
  owner: ADMIN_PERMISSIONS,
  admin: ADMIN_PERMISSIONS.filter((p) => p !== "team.manage" && p !== "mailboxes.manage"),
  support: SUPPORT,
  viewer: ["view"],
};

export const ROLE_LABELS: Record<AdminRole, string> = { owner: "Owner", admin: "Admin", support: "Support", viewer: "Viewer" };

export const ROLE_DESCRIPTIONS: Record<AdminRole, string> = {
  owner: "Everything, and manages the team and its mailboxes.",
  admin: "Everything except the team and its mailboxes, including moving and copying clients' apps and Studio Market's payouts to designers.",
  support: "Sees everything; activates and extends licenses, changes clients' apps, publishes them for clients, works on add-on services, sends their emails, answers the mailboxes they were given, teaches the app-builder bot and reviews Studio Market templates. No prices, plans, payments, settings, releases, demo apps, custom apps, email campaigns, the SEO bot or the site editor.",
  viewer: "Sees everything, changes nothing; reads the mailboxes they were given.",
};

export function isAdminRole(value: unknown): value is AdminRole {
  return typeof value === "string" && (ADMIN_ROLES as readonly string[]).includes(value);
}

/** Whether a role may do something; no role may do nothing. */
export function can(role: AdminRole | null | undefined, permission: AdminPermission): boolean {
  return role ? ROLE_PERMISSIONS[role].includes(permission) : false;
}
