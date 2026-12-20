import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/brand";
import { DashboardI18n, DocumentLang } from "@/components/dashboard-i18n";
import { DashboardLanguage } from "@/components/dashboard-language";
import { DashboardSidebar, type DashboardNavGroup } from "@/components/dashboard-nav";
import { Icon } from "@/components/icon";
import { SignOutButton } from "@/components/sign-out";
import { ThemeSwitch } from "@/components/theme-switch";
import { WorkingInAccount } from "@/components/working-in-account";
import { dashboardMessages, knownEnglish } from "@/i18n/dashboard";
import { getVisitorContact } from "@/lib/contact";
import { dashboardText } from "@/lib/dashboard-lang";
import { loadAgencyPage } from "./load";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await dashboardText();
  return { title: { default: t("agency.frame"), template: "%s · Yallapp" }, robots: { index: false } };
}

/**
 * 92.3 The agency's own dashboard, apart from the app editors (the regular
 * dashboard and Studio): its clients, adding one, and soon its billing. A
 * client's app is worked on in that client's dashboard, opened from here;
 * "Your own apps" goes to the agency's own account.
 */
export default async function AgencyLayout({ children }: { children: React.ReactNode }) {
  const [{ context, agency, tierName }, contact, text] = await Promise.all([loadAgencyPage(), getVisitorContact(), dashboardText()]);
  const { t, lang, dir } = text;
  const me = context.staff ?? context.member ?? context.user;
  const groups: DashboardNavGroup[] = [
    {
      items: [
        { href: "/agency", label: t("agency.navOverview"), icon: "dashboard", exact: true },
        { href: "/agency/clients", label: t("agency.clients"), icon: "groups", exact: true },
        { href: "/agency/clients/new", label: t("agency.add"), icon: "person_add" },
        { href: "/agency/billing", label: t("agency.navBilling"), icon: "payments", exact: true },
        { href: "/agency/selling", label: t("agency.navSelling"), icon: "storefront", exact: true },
        { href: "/agency/templates", label: t("agency.navTemplates"), icon: "dashboard_customize", exact: true },
        { href: "/agency/brand", label: t("agency.navBrand"), icon: "palette", exact: true },
        { href: "/agency/address", label: t("agency.navAddress"), icon: "language", exact: true },
        { href: "/agency/messages", label: t("agency.navMessages"), icon: "mail", exact: true },
      ],
    },
    {
      label: t("agency.navAccount"),
      items: [
        // The agency's own account: its own apps, team and plan, in the regular dashboard.
        { href: "/agency/own", label: t("agency.ownApps"), icon: "apps" },
        { href: contact.whatsappUrl, label: t("nav.support"), icon: "support_agent", external: true },
      ],
    },
  ];
  return (
    <DashboardI18n lang={lang} messages={dashboardMessages(lang)} knownEnglish={lang === "en" ? {} : knownEnglish()}>
      <DocumentLang lang={lang} />
      <div lang={lang} dir={dir} data-site-theme="" data-agency-frame="" className="flex min-h-screen flex-col bg-ivory md:flex-row">
        <a
          href="#main"
          className="sr-only z-50 rounded-[10px] bg-midnight px-4 py-2.5 font-semibold text-white focus:not-sr-only focus:fixed focus:start-3 focus:top-3 focus:text-white"
        >
          {t("nav.skip")}
        </a>
        <DashboardSidebar
          logo={
            <Link href="/agency" className="flex rounded-md">
              <Logo height={28} adaptive alt={t("nav.logoAlt")} />
            </Link>
          }
          switcher={
            <div className="flex items-center gap-3 rounded-[14px] border border-line bg-white px-3 py-2.5" data-agency-card="">
              <span aria-hidden="true" className="flex h-9 w-9 flex-none items-center justify-center rounded-[10px] bg-midnight text-white">
                <Icon name="business_center" size={20} />
              </span>
              <span className="flex min-w-0 flex-col">
                <span className="truncate text-sm font-bold">{agency.name}</span>
                <span className="truncate text-xs text-muted">{t("agency.tier", { tier: tierName })}</span>
              </span>
            </div>
          }
          groups={groups}
          footer={
            <div className="flex flex-col gap-2.5">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 flex-none items-center justify-center rounded-full bg-ivory text-sm font-bold text-ink-3" aria-hidden="true">
                  {(me.name.trim()[0] ?? "?").toUpperCase()}
                </span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-sm font-semibold">{me.name}</span>
                  <span className="truncate text-xs text-muted" title={me.email} dir="ltr">
                    {me.email}
                  </span>
                </span>
              </div>
              <div className="flex items-center gap-2">
                <div className="min-w-0 flex-1">
                  <DashboardLanguage lang={lang} label={t("nav.languageList")} />
                </div>
                <ThemeSwitch label={t("nav.darkMode")} className="h-9 w-9" />
              </div>
              <SignOutButton className="inline-flex h-9 w-full cursor-pointer items-center justify-center gap-1.5 rounded-[10px] border border-line-strong bg-white px-3 text-sm font-semibold text-midnight hover:border-midnight">
                <Icon name="logout" size={18} />
                {t("nav.signOut")}
              </SignOutButton>
            </div>
          }
        />
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="flex items-center gap-2.5 bg-midnight px-4 py-3 text-white sm:px-8 lg:px-10" style={{ color: "#FFFFFF" }}>
            <Icon name="business_center" size={20} />
            <span className="text-sm font-semibold tracking-wide">{t("agency.frame")}</span>
          </header>
          <main id="main" tabIndex={-1} className="min-w-0 flex-1 px-4 pt-6 pb-16 outline-none sm:px-8 sm:pt-8 lg:px-10">
            <div className="mx-auto flex max-w-[1120px] flex-col gap-6">
              {/* Our team in the agency's account: whose it is, and the way back. */}
              <WorkingInAccount context={context} text={text} />
              {children}
            </div>
          </main>
        </div>
      </div>
    </DashboardI18n>
  );
}
