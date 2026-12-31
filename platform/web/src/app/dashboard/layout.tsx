import type { Metadata } from "next";
import { PageHelp } from "@/components/page-help";
import { helpLinks } from "@/lib/docs/help";
import { appProblems } from "@/lib/app/problems-load";
import Link from "next/link";
import { AgencyMark } from "@/components/agency-mark";
import { Logo } from "@/components/brand";
import { Icon } from "@/components/icon";
import { DashboardSidebar } from "@/components/dashboard-nav";
import { DashboardI18n, DocumentLang } from "@/components/dashboard-i18n";
import { DashboardLanguage } from "@/components/dashboard-language";
import { ThemeSwitch } from "@/components/theme-switch";
import { SignOutButton } from "@/components/sign-out";
import { MovedAppNotice } from "@/components/moved-app";
import { OurPagesProvider } from "@/components/our-pages";
import { ShopPauseNotice } from "@/components/shop-pause";
import { WorkingInAccount } from "@/components/working-in-account";
import { WorkingAsAgency } from "@/components/working-as-agency";
import { AppSwitcher } from "@/components/app-switcher";
import { SectionSwitch } from "@/components/section-switch";
import { BusinessSwitcher } from "@/components/business-switcher";
import { UpdatesBell } from "@/components/updates-bell";
import { appLabel, MAX_APPS_PER_CLIENT } from "@/lib/app/label";
import { appTypeName, kindOf } from "@/lib/app/kinds";
import { contextCan, requireClient, sessionPhone } from "@/lib/auth/session";
import { currentBrand, supportContact } from "@/lib/agencies/current";
import { pathPermission } from "@/lib/team/permissions";
import type { DashKey } from "@/i18n/dashboard";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { studioAccountPathFor, studioPathFor } from "@/lib/studio/section";
import { bellWords, browserWords, dashboardText, frameHead } from "@/lib/dashboard-lang";
import { getStore } from "@/lib/data";
import { ShopSampleProvider } from "@/components/studio/shop-sample";
import { shopSampleOf } from "@/lib/studio/shop-sample";
import { dashboardNav } from "@/lib/dashboard/nav";
import { mayUseRegularEditor } from "@/lib/regular-editor";
import { currentRates } from "@/lib/money/rates";
import { ACCOUNT_STATE_LABEL, appState } from "@/lib/license/status";
import { loadUpdates } from "@/lib/updates";
import { siteShopApps } from "@/lib/site-orders/shops";
import { bellData, readerOf } from "@/lib/updates-view";

export async function generateMetadata(): Promise<Metadata> {
  const text = await dashboardText();
  return { ...frameHead(text.t("nav.title"), "Yallapp", text), robots: { index: false } };
}

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const context = await requireClient();
  const { user, member, app, client, licenses, state, businesses } = context;
  // 103R A Yallapp Studio project lives in Studio: its pages open there (the same page in Studio's frame).
  if (app?.section === "studio") {
    const path = (await headers()).get("x-yallapp-path") ?? "";
    // 132.50 The account and the team too, in Studio's own frame.
    const target = studioPathFor(path) ?? studioAccountPathFor(path);
    if (target) redirect(target);
  }
  // 92.8 White label: the agency's logo or name, and its help, instead of Yallapp's.
  const [brand, support] = await Promise.all([currentBrand(), supportContact()]);
  // 103R The regular apps only: Studio projects have their own home.
  const apps = context.apps.filter((a) => a.section !== "studio");
  // 60 The person signed in: a team member shows as themselves.
  const me = member ?? user;
  // 56 The signed-in person's language (our team member managing a dashboard sees it in their own).
  const text = await dashboardText();
  const { t, k, lang, dir } = text;
  const now = new Date();
  // 57 The bell: counted on each load of the dashboard, for whoever is reading (our team member managing it has their own).
  // 315 Inside Yallapp Business: the page alone, the phone has the menu.
  const inApp = (await sessionPhone()) !== null;
  const bell = bellData(await loadUpdates(await getStore(), readerOf(context, lang), now), bellWords(text));
  // Every app of the account, each on its own plan: the switcher shows which one the dashboard works on.
  const switcherApps = apps.map((a) => ({
    id: a.id,
    label: appLabel(a) === "Untitled app" ? k("Untitled app") : appLabel(a),
    // 132.112 An app that moved to another account stays here to read.
    detail: t("nav.switcherDetail", { type: k(appTypeName(a)), state: a.movedAt ? t("working.moved") : k(ACCOUNT_STATE_LABEL[appState(client, licenses.find((l) => l.appId === a.id) ?? null, now)]) }),
  }));
  const currentApp = app
    ? {
        label: switcherApps.find((a) => a.id === app.id)?.label ?? appLabel(app),
        typeName: k(kindOf(app).name),
        typeIcon: kindOf(app).icon,
        iconUrl: app.iconAssetId ? `/api/v1/assets/${app.iconAssetId}` : null,
        state,
        // An app whose plan ended is paused for its users.
        stateLabel: state === "expired" ? t("nav.paused") : k(ACCOUNT_STATE_LABEL[state]),
      }
    : null;

  // 272 A WordPress app whose website runs WooCommerce: its orders, read-only.
  const siteOrders = app?.backend === "wordpress" && contextCan(context, "orders") && (await siteShopApps(await getStore(), [app], licenses)).length > 0;
  const problems = app && contextCan(context, "settings") ? await appProblems(app) : [];
  // 92.3 The way to the agency's own dashboard (apart from the editors), for its owner and managers in the agency's own account (and our team working in it).
  const ownAgency = !context.agency && context.access.role !== "staff" ? await (await getStore()).getAgencyByClient(client.id) : null;
  const agencyNav = ownAgency && ownAgency.status !== "ended" ? [{ label: t("agency.nav"), items: [{ href: "/agency", label: t("agency.frame"), icon: "business_center" as const }] }] : [];
  // 323 The regular editor closed to this account: nothing here names it.
  const studioOnly = !(await mayUseRegularEditor(await getStore(), client, context.apps));
  const groups = dashboardNav({ app, text, can: (permission) => contextCan(context, permission), siteOrders, problems: problems.length, supportUrl: support.url, studioOnly });
  // 92.3 The agency's group right after the app's first one.
  groups.splice(1, 0, ...agencyNav);
  // 60 Only what the signed-in person may open (lib/team/permissions.ts); a group left empty goes.
  const allowed = groups
    .map((group) => ({ ...group, items: group.items.filter((item) => item.external || contextCan(context, pathPermission(item.href))) }))
    .filter((group) => group.items.length);

  return (
    <DashboardI18n {...browserWords(text)}>
      {/* 175 Studio's samples (the gift checkout's) in the shop's currency, places and today. */}
      <ShopSampleProvider value={shopSampleOf(context.app, context.client, await currentRates(await getStore()), now)}>
      <OurPagesProvider whiteLabel={brand !== null}>
      <DocumentLang lang={lang} />
      {/* 73 Light or dark like the website (globals.css). */}
      <div lang={lang} dir={dir} data-site-theme="" data-in-app={inApp ? "" : undefined} className="flex min-h-screen flex-col bg-ivory md:flex-row">
        <a
          href="#main"
          className="sr-only z-50 rounded-[10px] bg-midnight px-4 py-2.5 font-semibold text-white focus:not-sr-only focus:fixed focus:start-3 focus:top-3 focus:text-white"
        >
          {t("nav.skip")}
        </a>
        {inApp ? null : <DashboardSidebar
          logo={
            <Link href="/dashboard" className="flex rounded-md" data-brand={brand ? "agency" : "yallapp"}>
              {brand ? <AgencyMark brand={brand} /> : <Logo height={28} adaptive alt={t("nav.logoAlt")} />}
            </Link>
          }
          actions={<UpdatesBell initial={bell} />}
          switcher={
            apps.length || businesses.length ? (
              <div className="flex flex-col gap-2.5">
                {/* 60 Someone on several businesses picks which one. */}
                {businesses.length ? (
                  <BusinessSwitcher
                    current={client.id}
                    businesses={businesses.map((b) => ({ clientId: b.clientId, name: b.name === "Untitled app" ? k("Untitled app") : b.name, role: t(`team.roles.${b.role}` as DashKey) }))}
                  />
                ) : null}
                {apps.length ? (
                  <AppSwitcher apps={switcherApps} current={app?.id ?? null} currentApp={currentApp} canAdd={context.apps.length < MAX_APPS_PER_CLIENT && contextCan(context, "apps")} />
                ) : null}
              </div>
            ) : null
          }
          groups={allowed}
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
                  {member ? <span className="truncate text-xs text-muted">{t(`team.roles.${context.access.role}` as DashKey)}</span> : null}
                </span>
              </div>
              {/* 56 The dashboard's language, saved for whoever is signed in; 73 light or dark. */}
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
        />}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* 103R.3 The regular apps and Yallapp Studio, switched from a dark bar like Studio's own, in both themes; 106 and Studio Market. */}
          {inApp ? null : (
            <header className="on-dark flex items-center gap-3 bg-midnight px-4 py-2.5 sm:px-8 lg:px-10">
              <SectionSwitch label={t("studio.section")} words={{ regular: studioOnly ? null : t("studio.regularApps"), studio: t("studio.title") }} />
            </header>
          )}
          <main id="main" tabIndex={-1} className="min-w-0 flex-1 px-4 pt-6 pb-16 outline-none sm:px-8 sm:pt-8 lg:px-10">
            <div className="mx-auto flex max-w-[1120px] flex-col gap-6">
              {/* 93.2 Help with this page: our guide on it, 92.14 or the client's agency under white label. */}
              <PageHelp help={brand ? { ask: support.url } : { links: helpLinks(lang) }} label={t("nav.pageHelp")} />
              {/* 132.110 Our team in a client's account: whose it is, and the way back. */}
              <WorkingInAccount context={context} text={text} />
              {/* 92.3 An agency's person in a client's account: for whom, and the way back. */}
              <WorkingAsAgency context={context} text={text} />
              {/* 132.112 An app that moved to another account stays to read. */}
              <MovedAppNotice app={app} text={text} />
              {/* 214 Paused from Yallapp Business, with Reopen now. */}
              <ShopPauseNotice app={app} text={text} />
              {children}
            </div>
          </main>
        </div>
      </div>
      </OurPagesProvider>
      </ShopSampleProvider>
    </DashboardI18n>
  );
}
