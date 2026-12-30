import type { AdminNavGroup } from "@/app/admin/nav";
import type { adminWaiting } from "./menu-counts";

/** The admin's menu with what waits for the team: the sidebar shows it, 315 and Yallapp Business lists its pages (lib/in-app/pages.ts). */
export function adminMenu(waiting: Awaited<ReturnType<typeof adminWaiting>>): AdminNavGroup[] {
  const openPublishing = waiting.publishing;
  const openDeletions = waiting.deletions;
  const callsAsked = waiting.calls;
  const deletedApps = waiting.deletedApps;
  const openAlerts = waiting.alerts;
  const marketWaiting = waiting.marketReviews;
  const payoutsToSend = waiting.payouts;
  const checksWaiting = waiting.payoutChecks;
  const profilesWaiting = waiting.designerProfiles;
  const addonTasks = waiting.addonTasks;
  const unsigned = waiting.unsignedContracts;
  return [
    {
      label: null,
      items: [
        { href: "/admin", label: "Overview", icon: "space_dashboard", exact: true },
        { href: "/admin/analytics", label: "Analytics", icon: "trending_up" },
        { href: "/admin/product", label: "Product", icon: "rocket_launch" },
        { href: "/admin/watching", label: "Watching", icon: "monitoring", badge: { count: openAlerts, label: openAlerts === 1 ? "open alert" : "open alerts" } },
      ],
    },
    // 106 Studio Market: templates designers sent for their first publish.
    {
      label: "Studio Market",
      items: [
        { href: "/admin/market", label: "Review queue", icon: "fact_check", exact: true, badge: { count: marketWaiting, label: marketWaiting === 1 ? "template waiting" : "templates waiting" } },
        // 106.2 Template sales and the buyers' licences.
        // 106.14 Designers' public pages: their photos and lines, ratings, locks.
        { href: "/admin/market/designers", label: "Designers", icon: "palette", badge: { count: profilesWaiting, label: profilesWaiting === 1 ? "designer's photo and line to review" : "designers' photos and lines to review" } },
        { href: "/admin/market/sales", label: "Sales", icon: "payments" },
        // 106.11 The designers' monthly payouts by SWIFT, and the checks before the first one.
        { href: "/admin/market/payouts", label: "Payouts", icon: "send", exact: true, badge: { count: payoutsToSend, label: payoutsToSend === 1 ? "payout to prepare or send" : "payouts to prepare or send" } },
        { href: "/admin/market/payouts/checks", label: "Payout checks", icon: "verified_user", badge: { count: checksWaiting, label: checksWaiting === 1 ? "designer's checks to review" : "designers' checks to review" } },
      ],
    },
    {
      label: "Clients and apps",
      items: [
        { href: "/admin/clients", label: "Clients", icon: "groups" },
        // 252 Contracts with clients; the badge counts those waiting for a signature.
        { href: "/admin/contracts", label: "Contracts", icon: "signature", badge: { count: unsigned, label: unsigned === 1 ? "contract waiting for a signature" : "contracts waiting for a signature" } },
        // 125 VIP: calls with the account managers.
        { href: "/admin/calls", label: "Calls", icon: "call", badge: { count: callsAsked, label: callsAsked === 1 ? "call to confirm" : "calls to confirm" } },
        { href: "/admin/builds", label: "Build queue", icon: "build" },
        // 316 The upload key and the iPhone file, given only when the team says yes.
        { href: "/admin/file-requests", label: "File requests", icon: "key", badge: { count: waiting.fileRequests, label: waiting.fileRequests === 1 ? "request to answer" : "requests to answer" } },
        { href: "/admin/crashes", label: "Crashes", icon: "warning" },
        // 255 Apps of their own made for clients, and who is built from them.
        { href: "/admin/custom-apps", label: "Custom apps", icon: "design_services" },
        // 92 Agencies: resellers and their clients.
        { href: "/admin/agencies", label: "Agencies", icon: "business_center" },
        { href: "/admin/publishing", label: "Publishing", icon: "publish", badge: { count: openPublishing, label: openPublishing === 1 ? "open request" : "open requests" } },
        { href: "/admin/account-deletion", label: "Account deletion", icon: "delete_forever", badge: { count: openDeletions, label: openDeletions === 1 ? "open request" : "open requests" } },
        { href: "/admin/deleted-apps", label: "Deleted apps", icon: "restore_from_trash", badge: { count: deletedApps, label: deletedApps === 1 ? "app to restore or delete" : "apps to restore or delete" } },
      ],
    },
    {
      label: "Money",
      items: [
        { href: "/admin/plans", label: "Plans", icon: "workspace_premium" },
        // 133 What clients buy on top of their plan, and the services to do.
        { href: "/admin/addons", label: "Add-ons", icon: "widgets", badge: { count: addonTasks, label: addonTasks === 1 ? "service to do" : "services to do" } },
        // 238 Our WordPress plugin and theme, sold on their own.
        { href: "/admin/yalla", label: "Yalla LMS & theme", icon: "school" },
        { href: "/admin/payments", label: "Payments", icon: "payments" },
        { href: "/admin/invoices", label: "Invoices", icon: "receipt_long" },
        { href: "/admin/coupons", label: "Coupons", icon: "local_offer" },
        // 124 Offers for a season (Black Friday): their days, coupon and next year's.
        { href: "/admin/occasions", label: "Occasions", icon: "event" },
      ],
    },
    {
      label: "Content",
      items: [
        { href: "/admin/content", label: "Website content", icon: "web" },
        // 281 The public website's pages, edited on the page itself.
        { href: "/admin/site-editor", label: "Site editor", icon: "edit_square" },
        // 269 The website's titles and descriptions, kept right by the SEO bot.
        { href: "/admin/seo", label: "SEO", icon: "travel_explore" },
        // The website's live activity card: its settings and the customers added by hand.
        { href: "/admin/live-activity", label: "Live activity", icon: "bolt" },
        // Real customers' reviews on the home page.
        { href: "/admin/reviews", label: "Reviews", icon: "star" },
        { href: "/admin/emails", label: "Emails", icon: "mail" },
        // 114 Emails to the people on Yallapp.
        { href: "/admin/email-campaigns", label: "Email campaigns", icon: "send" },
        { href: "/admin/announcements", label: "Announcements", icon: "campaign" },
        { href: "/admin/demos", label: "Demo apps", icon: "smartphone" },
        { href: "/admin/designs", label: "Designs", icon: "palette" },
        // The app-builder bot's words, and what owners typed that it didn't understand.
        { href: "/admin/bot", label: "Bot dictionary", icon: "forum" },
        { href: "/admin/releases", label: "App & plugin versions", icon: "upgrade" },
      ],
    },
    {
      label: "Platform",
      items: [
        { href: "/admin/switches", label: "Switches", icon: "tune" },
        { href: "/admin/team", label: "Team", icon: "group" },
        // 301 The email the team reads and answers in Yallapp Business.
        { href: "/admin/mailboxes", label: "Mailboxes", icon: "inbox" },
        { href: "/admin/audit", label: "Audit log", icon: "list_alt" },
        { href: "/admin/settings", label: "Settings", icon: "settings" },
        { href: "/admin/account", label: "Your account", icon: "account_circle" },
      ],
    },
  ];
}
