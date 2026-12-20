import type { IconName } from "@/components/icon-names";

/** The settings' groups, in the menu's order. */
export const SETTINGS_GROUPS = ["Money", "Messages", "Apps", "System"] as const;

/** 95.1 The settings, one page each: the menu on every settings page and the cards on the first. */
export const SETTINGS_PAGES = [
  { href: "/admin/settings/payments", label: "Payments", group: "Money", icon: "credit_card", text: "The gateway for Yallapp's plans and its iyzico, Kashier and Fawaterk accounts." },
  { href: "/admin/settings/email", label: "Email", group: "Messages", icon: "mail", text: "The SMTP server every email goes out through." },
  { href: "/admin/settings/sign-in-codes", label: "Sign-in codes", group: "Messages", icon: "key", text: "How apps on the hosted API send their 6-digit codes (waabek, WhatsApp or a webhook)." },
  { href: "/admin/settings/contact", label: "Contact & publishing", group: "Messages", icon: "call", text: "How clients reach Yallapp, and the publishing team's email." },
  // 287
  { href: "/admin/settings/ads", label: "Ads & pixels", group: "Messages", icon: "campaign", text: "The Meta, Google and TikTok pixels on the website, behind its cookie banner." },
  // 290
  { href: "/admin/settings/cards", label: "Business cards", group: "Messages", icon: "badge", text: "What the NFC cards open: yallapp.com.tr/card and each person's or company's card." },
  // 138
  { href: "/admin/settings/publishing-accounts", label: "Publishing accounts", group: "Apps", icon: "publish", text: "The accounts clients invite as admin to Google Play and App Store Connect, each app on one, with each account's limit." },
  { href: "/admin/settings/invoices", label: "Invoices", group: "Money", icon: "receipt_long", text: "The company lines on Yallapp's receipts and invoices." },
  { href: "/admin/settings/store-platforms", label: "Store platforms", group: "Apps", icon: "storefront", text: "The Salla and Zid partner apps stores connect through." },
  { href: "/admin/settings/app-defaults", label: "New apps", group: "Apps", icon: "smartphone", text: "The look and languages a new app starts with." },
  { href: "/admin/settings/maps", label: "Maps", group: "Apps", icon: "map", text: "The map ride, delivery and food apps open on." },
  { href: "/admin/settings/currencies", label: "Currencies", group: "Money", icon: "currency_exchange", text: "The day's exchange rates customers see prices with, Refresh now, and the team's own rates." },
  { href: "/admin/settings/yallapp-courier", label: "Yallapp Courier", group: "Apps", icon: "local_shipping", text: "The stores' review account of Yallapp Courier, and its store links once published." },
  { href: "/admin/settings/firebase", label: "Yallapp Firebase projects", group: "Apps", icon: "local_fire_department", text: "The Firebase projects Yallapp registers its clients' apps in, how full they are, and Check." },
  { href: "/admin/settings/server", label: "Server", group: "System", icon: "hub", text: "What comes from the Netlify variables, and the media server check." },
] as const satisfies readonly { href: string; label: string; group: (typeof SETTINGS_GROUPS)[number]; icon: IconName; text: string }[];

export type SettingsPageHref = (typeof SETTINGS_PAGES)[number]["href"];

/** What is set on its own page of the admin, listed with the settings so none is missed. */
export const OTHER_SETTINGS = [
  { href: "/admin/plans", label: "Plans and prices", icon: "workspace_premium", text: "What each plan costs and includes, on the pricing page at once." },
  { href: "/admin/switches", label: "Switches", icon: "tune", text: "App types, websites and platforms, and features on or off for every client." },
  { href: "/admin/emails", label: "Email texts", icon: "mail", text: "What the platform sends to clients and to the team." },
  { href: "/admin/seo/settings", label: "SEO settings", icon: "travel_explore", text: "Search Console, the SEO bot, titles, indexing, the sitemap, robots, structured data, social sharing and verification." },
  { href: "/admin/live-activity", label: "Live activity", icon: "bolt", text: "The website's live activity card and what it shows." },
  { href: "/admin/team", label: "Team and roles", icon: "group", text: "Who can open the admin, and what they can change." },
  { href: "/admin/account", label: "Your account", icon: "shield", text: "Your two-step sign-in, and signing out of all devices." },
] as const satisfies readonly { href: string; label: string; icon: IconName; text: string }[];
