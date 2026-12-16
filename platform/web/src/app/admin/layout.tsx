import type { Metadata } from "next";
import { Logo } from "@/components/brand";
import Link from "next/link";
import { Icon } from "@/components/icon";
import { SignOutButton } from "@/components/sign-out";
import { ThemeSwitch } from "@/components/theme-switch";
import { can, ROLE_LABELS } from "@/lib/admin/permissions";
import { requireAdmin } from "@/lib/auth/session";
import { getStore } from "@/lib/data";
import { openPublishingCount } from "@/lib/publishing/steps";
import { payoutsToDo } from "@/lib/studio-market/money";
import { payoutNow } from "@/lib/studio-market/payout-clock";
import { AdminNav } from "./nav";
import { SearchPalette } from "./search-palette";

export const metadata: Metadata = { title: { default: "Super admin", template: "%s · Yallapp admin" }, robots: { index: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  // 70 The layout lets Your account through when two-step sign-in is required; every page checks it (requireAdmin).
  const user = await requireAdmin("view", { twoStepSetup: true });
  // 19 "Publish it for me" requests not live on both stores yet.
  const store = await getStore();
  const openPublishing = openPublishingCount(await store.listManagedPublishingRequests());
  // 66 Requests to delete an account that wait for us.
  const openDeletions = (await store.listAccountDeletionRequests(["pending"], 200)).length;
  // 125 Calls clients asked for with their account manager, not answered yet.
  const callsAsked = (await store.listAccountManagerCalls({ statuses: ["requested"], fromDate: new Date().toISOString().slice(0, 10), limit: 200 })).length;
  // 73 Apps their owners deleted, still restorable.
  const deletedApps = (await store.listAppDeletions({ statuses: ["waiting"], limit: 200 })).length;
  // 78.3 The bell: open alerts of the platform's watch.
  const openAlerts = await store.countOpenTeamAlerts();
  // 106 Studio Market templates waiting for their first review.
  const marketWaiting = (await store.listMarketTemplates({ statuses: ["in_review"] })).length;
  // 106.11 Designers' payouts to prepare or send this month, and their checks to review.
  const payoutsToSend = await payoutsToDo(store, payoutNow());
  const checksWaiting = (await store.listDesignerPayoutDetails(["submitted"])).length;
  // 106.14 Designers' photos and lines waiting for the team's first look.
  const profilesWaiting = (await store.listTemplateDesigners()).filter((d) => d.profileReview === "pending").length;
  // 133 Add-on services the team hasn't finished.
  const addonTasks = (await store.listAppAddons({ taskStatus: ["new", "in_progress"], limit: 200 })).length;
  // 252 Contracts sent and not signed yet (a new version included).
  const unsigned = (await store.listContracts({ statuses: ["sent", "opened", "new_version"], limit: 500 })).length;
  return (
    // 73 Light or dark like the website (globals.css); the menu stays dark.
    <div data-site-theme="" className="flex min-h-screen flex-col bg-ivory md:flex-row">
      <nav
        aria-label="Super admin"
        className="on-dark relative flex w-full items-center justify-between gap-3 bg-midnight px-4 py-3 md:sticky md:top-0 md:h-screen md:w-[248px] md:flex-none md:flex-col md:items-stretch md:justify-start md:gap-5 md:overflow-y-auto md:px-3 md:py-5"
      >
        <Link href="/admin" className="flex items-center gap-2.5 px-2 no-underline">
          <Logo height={24} reversed />
          <span className="rounded-md bg-night-2 px-1.5 py-0.5 text-[11px] font-bold tracking-wide text-night-text">ADMIN</span>
        </Link>
        <AdminNav
          groups={[
            {
              label: null,
              items: [
                { href: "/admin", label: "Overview", icon: "space_dashboard", exact: true },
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
                { href: "/admin/crashes", label: "Crashes", icon: "warning" },
                // 255 Apps of their own made for clients, and who is built from them.
                { href: "/admin/custom-apps", label: "Custom apps", icon: "design_services" },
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
                { href: "/admin/audit", label: "Audit log", icon: "list_alt" },
                { href: "/admin/settings", label: "Settings", icon: "settings" },
                { href: "/admin/account", label: "Your account", icon: "account_circle" },
              ],
            },
          ]}
          footer={
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 px-2 text-[13px] text-night-muted">
              <span className="min-w-0 break-all">
                {user.email} · {ROLE_LABELS[user.adminRole]}
              </span>
              <SignOutButton className="cursor-pointer border-0 bg-transparent p-0 font-semibold text-ivory hover:underline" />
            </div>
          }
        />
      </nav>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center gap-2.5 border-b border-line bg-ivory/90 px-4 py-2.5 backdrop-blur sm:px-9">
          {/* The search palette (Ctrl K or "/" from every admin page). */}
          <SearchPalette canOpenAsClient={can(user.adminRole, "clients.edit")} />
          <Link
            href="/admin/watching"
            className="relative ms-auto flex h-11 w-11 flex-none items-center justify-center rounded-xl border border-line bg-white text-midnight no-underline hover:border-midnight hover:text-midnight"
          >
            <Icon name="notifications" size={21} />
            <span className="sr-only">{openAlerts === 1 ? "1 open alert" : `${openAlerts} open alerts`}</span>
            {openAlerts > 0 ? <span aria-hidden="true" className="absolute -top-1.5 -right-1.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-ember px-1 text-[11px] font-bold text-white">{openAlerts}</span> : null}
          </Link>
          {/* Light or dark for the whole admin, kept for this team member on this computer (cookie and browser). */}
          <ThemeSwitch label="Dark mode" icon="sun-moon" look="bare" className="flex h-11 w-11 flex-none cursor-pointer items-center justify-center rounded-xl border border-line bg-white text-midnight hover:border-midnight" />
          <a href="/" target="_blank" rel="noopener noreferrer" className="hidden h-11 items-center gap-1.5 rounded-xl border border-line bg-white px-3 text-[14px] font-semibold text-ink no-underline hover:border-midnight hover:text-midnight sm:flex">
            <Icon name="open_in_new" size={18} />
            The website
          </a>
        </header>
        <main className="min-w-0 flex-1 px-4 pt-7 pb-12 sm:px-9 sm:pt-8">
          <div className="mx-auto flex max-w-[1320px] flex-col gap-5">{children}</div>
        </main>
      </div>
    </div>
  );
}
