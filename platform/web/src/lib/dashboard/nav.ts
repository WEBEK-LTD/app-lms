import type { DashboardNavGroup } from "@/components/dashboard-nav";
import { licensePageName } from "../app/label";
import { contentNavOf, usersLabelOf } from "../app/kinds";
import { chatSessionKind } from "../chat/access";
import type { App } from "../data/types";
import type { DashboardText } from "../dashboard-words";
import { needsYallappSignIn, storeBillingSource } from "../store-billing/access";
import type { TeamPermission } from "../team/permissions";

/**
 * The dashboard's menu for the current app and person: the sidebar shows it
 * (app/dashboard/layout.tsx), 315 and Yallapp Business lists its pages
 * (lib/in-app/pages.ts). The caller leaves out what the person may not open.
 * 323 An account that makes Studio projects only (`studioOnly`) has no
 * regular app these pages are about: Studio, a new project and the account's
 * own pages.
 */
export function dashboardNav({
  app,
  text: { t, k },
  can,
  siteOrders,
  problems,
  supportUrl,
  studioOnly = false,
}: {
  app: App | null;
  text: Pick<DashboardText, "t" | "k">;
  can: (permission: TeamPermission) => boolean;
  /** 272 A WordPress app whose website runs WooCommerce. */
  siteOrders: boolean;
  /** 93.3 How many problems the app has, for whoever may fix them. */
  problems: number;
  supportUrl: string;
  studioOnly?: boolean;
}): DashboardNavGroup[] {
  // Only what the current app uses: its content pages, and the app users pages on the hosted API (21 in the kind's words).
  const nav = app ? contentNavOf(app) : null;
  // 272 Its website's orders, read-only.
  const content = nav && siteOrders ? { ...nav, items: [...nav.items, { href: "/dashboard/orders", label: t("orders.title"), icon: "receipt_long" as const }] } : nav;
  // 134 A store's Payments: how its customers pay, and the owner's gateway.
  const storePayments = app?.appType === "store" && can("settings") ? [{ href: "/dashboard/payments", label: t("gateways.page"), icon: "payments" as const }] : [];
  const appGroups: DashboardNavGroup[] = [
    {
      items: [
        {
          href: "/dashboard",
          label: t("nav.overview"),
          icon: "dashboard",
          exact: true,
          // 93.3 The app's problems, for whoever may fix them.
          ...(problems ? { badge: { count: problems, label: t("nav.problems", { count: problems }) } } : {}),
        },
        { href: "/dashboard/setup", label: t("nav.setup"), icon: "tune", prefix: "/dashboard/app-type" },
        { href: "/dashboard/pages", label: t("nav.pages"), icon: "palette" },
        // 165 The app's stories: the full-screen stories and story rings of its home.
        ...(app ? [{ href: "/dashboard/stories", label: t("stories.nav"), icon: "auto_stories" as const }] : []),
        // 51 The app's videos, pictures and PDFs, kept by Yallapp.
        ...(app ? [{ href: "/dashboard/media", label: t("nav.media"), icon: "photo_library" as const }] : []),
        // 235 A Community app's own community: its moderation, reports, members and settings.
        ...(app && (app.appType as string) === "community" ? [{ href: "/dashboard/community", label: t("appCommunity.nav"), icon: "forum" as const }] : []),
        // 77 The people using the app write to the business (apps whose people Yallapp knows).
        ...(app && chatSessionKind(app) ? [{ href: "/dashboard/chat", label: t("chat.nav"), icon: "forum" as const }] : []),
        // 43 The app's languages and every text in them.
        { href: "/dashboard/languages", label: t("nav.languages"), icon: "language" },
        // 53 Screenshots and screen recording in the app.
        { href: "/dashboard/protection", label: t("nav.protection"), icon: "lock" },
        { href: "/dashboard/preview", label: t("nav.preview"), icon: "visibility" },
        // 44 How people use the app.
        { href: "/dashboard/analytics", label: t("nav.analytics"), icon: "monitoring" },
        // 80.1 Everything the app is connected to, with its state and a test.
        ...(app ? [{ href: "/dashboard/integrations", label: t("integrations.title"), icon: "link" as const }] : []),
        // 100.2 Courses and memberships sold through Google Play and the App Store (academies on the dashboard's courses or WordPress;
        // 100.7 also Teachable, Thinkific and their own API, which first needs Yallapp's sign-in).
        ...(app && (storeBillingSource(app) || needsYallappSignIn(app)) && can("settings") ? [{ href: "/dashboard/in-app-purchases", label: t("inapp.nav"), icon: "shopping_bag" as const }] : []),
      ],
    },
    // 131 Every store app, whatever its source: delivery, gifts, card messages, flash sales and discount codes.
    ...(content
      ? [{ label: k(content.label), items: [...content.items.map((item) => ({ ...item, label: k(item.label) })), ...(app?.appType === "store" ? [{ href: "/dashboard/selling", label: t("selling.nav"), icon: "local_shipping" as const }, ...storePayments] : [])] }]
      : app?.appType === "store"
        ? [{ label: t("selling.nav"), items: [{ href: "/dashboard/selling", label: t("selling.nav"), icon: "local_shipping" as const }, ...storePayments] }]
        : []),
    ...(app?.backend === "hosted"
      ? [
          {
            label: k(usersLabelOf(app)),
            items: [
              { href: "/dashboard/notifications", label: t("nav.appNotifications"), icon: "notifications" as const },
              { href: "/dashboard/app-sign-in", label: t("nav.appSignIn"), icon: "login" as const },
            ],
          },
        ]
      : app?.backend === "wordpress" || app?.backend === "setup_requested" || app?.backend === "custom_api"
        ? // 18 WordPress apps choose how people sign in, and the WhatsApp number that sends their codes (19: also while our team sets up the site).
          // 19 Own API apps see how their API signs people in.
          // 85.4 WordPress apps send campaigns through their site.
          [
            {
              label: k(usersLabelOf(app)),
              items: [
                ...(app.backend === "wordpress" ? [{ href: "/dashboard/notifications/campaigns", label: t("campaigns.title"), icon: "campaign" as const }] : []),
                { href: "/dashboard/app-sign-in", label: t("nav.appSignIn"), icon: "login" as const },
              ],
            },
          ]
        : []),
    // 191 Studio Market lives in Studio (/studio/market): its templates are Studio designs, so the regular apps' menu has none of it.
    {
      label: t("nav.publish"),
      items: [
        { href: "/dashboard/builds", label: t("nav.builds"), icon: "build" },
        { href: "/dashboard/publishing", label: t("nav.publishing"), icon: "publish" },
        // 46 Crash-free sessions, the rating prompt and crash reports.
        { href: "/dashboard/stability", label: t("nav.stability"), icon: "monitoring" },
      ],
    },
  ];
  const studioGroup: DashboardNavGroup = {
    items: [
      { href: "/studio", label: t("studio.title"), icon: "draw" },
      ...(can("apps") ? [{ href: "/start?new=1", label: t("studio.newProject"), icon: "add" as const }] : []),
    ],
  };
  return [
    ...(studioOnly ? [studioGroup] : appGroups),
    {
      label: t("nav.account"),
      items: [
        { href: "/dashboard/license", label: k(licensePageName(app)), icon: "workspace_premium" },
        // 133 Services, more of a limit, a feature, on top of the plan.
        { href: "/dashboard/addons", label: t("addons.title"), icon: "widgets" },
        // 238, 251 "Downloads and codes": Yalla LMS, Yalla Exams and the theme, their downloads and codes.
        { href: "/dashboard/yalla", label: t("yalla.title"), icon: "download" },
        // 252 Contracts with Yallapp: read, sign and download.
        { href: "/dashboard/contracts", label: t("contracts.nav"), icon: "signature" },
        // 60 The people who work with the owner.
        { href: "/dashboard/team", label: t("team.nav"), icon: "groups" },
        // 57 The full list behind the bell (the address stays).
        { href: "/dashboard/announcements", label: t("nav.updates"), icon: "campaign" },
        // 58 Phones signed in to Yallapp Business with this account.
        { href: "/dashboard/phones", label: t("owner.nav"), icon: "smartphone" },
        // 66 Who is signed in, and deleting the Yallapp account.
        { href: "/dashboard/account", label: t("account.nav"), icon: "account_circle" },
        { href: supportUrl, label: t("nav.support"), icon: "support_agent", external: true },
      ],
    },
  ];
}
