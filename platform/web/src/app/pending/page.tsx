import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AnnouncementBanner } from "@/components/announcements";
import { AuthShell } from "@/components/auth-shell";
import { DashboardI18n, DocumentLang } from "@/components/dashboard-i18n";
import { Icon } from "@/components/icon";
import { SignOutButton } from "@/components/sign-out";
import { btn } from "@/components/ui";
import { CurrencyNote } from "@/components/plan-cards";
import { PlanChooser } from "@/components/plan-chooser";
import { Notice } from "@/components/ui";
import { messagesFor } from "@/i18n";
import type { DashKey } from "@/i18n/dashboard";
import { switchBusinessAction } from "@/app/actions/team";
import { SubmitButton } from "@/components/form";
import { contextCan, getAdminRole, getClientContext, getCurrentUser, signInPath, teamOutsideClientPath } from "@/lib/auth/session";
import { cardPlanOptions } from "@/lib/billing/card-plans";
import { chooserPeriods, chooserPrices, chooserWay, planLines } from "@/lib/billing/plan-choices";
import { planTrial, trialOffered } from "@/lib/billing/trial";
import { getSwitches } from "@/lib/switches";
import { getStore } from "@/lib/data";
import { browserWords, dashboardText, pageHead } from "@/lib/dashboard-lang";
import { encryptionKey } from "@/lib/env";
import { effectivePlans } from "@/lib/entitlements";
import { plansIn } from "@/lib/marketing-lang";
import { cleanLimitDefs, lifetimeNoteOf, planOffered, planPrice, plansInOrder, plansOfFamily } from "@/lib/plans";
import { planFamilyFor } from "@/lib/regular-editor";
import { getPlans, platformSetting, yallappPlanAccounts } from "@/lib/settings/platform";
import { priceView } from "@/lib/billing/display";
import { currentBrand, ourPages, supportContact } from "@/lib/agencies/current";
import { askWith } from "@/lib/agencies/support";
import { appLabel } from "@/lib/app/label";
import { WhatsAppMark } from "@/components/brand-marks";
import { AccountDeletion } from "@/components/account-deletion";

export async function generateMetadata(): Promise<Metadata> {
  const text = await dashboardText();
  return { ...pageHead(text.t("overview.pendingTitle"), text), robots: { index: false } };
}

/** 56 In the dashboard's language: the signed-in person's choice, else the language cookie, else English. */
export default async function PendingPage({ searchParams }: PageProps<"/pending">) {
  const user = await getCurrentUser();
  if (!user) redirect(await signInPath());
  // 132.110 Our team in a client's account sets it up from the dashboard, whatever its state; outside one, the admin says why.
  if (await getAdminRole()) redirect((await getClientContext()) ? "/dashboard" : await teamOutsideClientPath());
  const text = await dashboardText();
  const { t, k, lang, dir } = text;
  const signOut = t("nav.signOut");
  const context = await getClientContext();
  // 92.14 Our team, or the client's white-labelled agency.
  const support = await supportContact();
  if (!context) {
    // A user without a client profile (for example a former super admin): nowhere else to send them.
    return (
      <AuthShell footer={false} lang={lang}>
        <DocumentLang lang={lang} />
        <main lang={lang} dir={dir} className="flex flex-1 items-center justify-center px-4 pt-6 pb-14 sm:px-6">
          <section className="flex w-full max-w-[560px] flex-col gap-5 rounded-[20px] border border-line bg-white px-5 py-10 sm:px-9">
            <h1 className="m-0 text-[28px] font-extrabold tracking-[-0.5px]">{t("overview.noProfile")}</h1>
            <p className="m-0 text-base leading-relaxed text-ink-4">{t("overview.noProfileText")}</p>
            <div className="flex flex-wrap gap-3">
              <a href={support.url} className={`${btn.primary} h-[50px] flex-[1_1_220px]`}>
                <WhatsAppMark size={20} />
                {t("overview.messageWhatsapp")}
              </a>
              <SignOutButton className={`${btn.secondary} h-[50px] w-full cursor-pointer`}>{signOut}</SignOutButton>
            </div>
          </section>
        </main>
      </AuthShell>
    );
  }
  // 121 Active from the start: a new account chooses the editor or Yallapp Studio.
  if (context.client.status === "active") redirect(context.app ? "/dashboard" : "/start");

  const suspended = context.client.status === "suspended";
  const { payment, deletion, phones } = await searchParams;
  // 66 Deleting the account also works before activation and while suspended.
  const deletionDone = typeof deletion === "string" ? deletion : null;
  const store = await getStore();
  const deletionOpen = Boolean(await store.getOpenAccountDeletionRequest(context.client.id));
  // 291.3 The ways to pay the team turned on, the first the default; prices in the client's currency.
  // 60 Only the owner pays; someone on their team sees the state. 92.6 An active agency's client pays its agency, not us.
  const viaAgency = context.client.agencyId ? (await store.getAgency(context.client.agencyId))?.status === "active" : false;
  const accounts = suspended || viaAgency || !contextCan(context, "billing") ? [] : await yallappPlanAccounts(store, encryptionKey(), context.user);
  const [plans, view, switches] = await Promise.all([getPlans(store), priceView(store, context.client), getSwitches(store)]);
  // 323 Its app's plans; before the first one, Studio's for an account that makes Studio projects only.
  const family = await planFamilyFor(store, context);
  // 320 The free days its first plan starts with, by Stripe.
  const trial = accounts.some((a) => a.provider === "stripe") ? await trialOffered(store, context.client, "stripe") : 0;
  const trialClosed = trial > 0 && !(await planTrial(store)).publishing;
  const ways = accounts.map((a) => chooserWay(a.provider, cardPlanOptions(plans, switches, a.provider, view, family), text, { plans, view, now: new Date(), trial, trialClosed })).filter((w) => Object.keys(w.offers).length);
  const payable = ways.length > 0;
  const extras = payable ? ((await platformSetting(store, "planExtras"))?.value ?? null) : null;
  const effective = payable ? plansIn(lang, await effectivePlans(store)) : plans;
  const offered = plansInOrder(plansOfFamily(family), plans).filter((id) => planOffered(plans[id]));
  const { periods, start } = chooserPeriods(
    offered.map((id) => plans[id]),
    view,
    null,
  );
  const siteWords = messagesFor(lang).plans;
  const ours = await ourPages(lang);
  const ask = askWith(
    support,
    suspended ? t("overview.whatsappSuspended", { email: user.email }) : t("overview.whatsappConfirm", { email: user.email }),
    `${suspended ? t("overview.stateSuspended") : t("overview.pendingTitle")} · ${user.email}`,
  );

  return (
    <DashboardI18n {...browserWords(text)}>
      <DocumentLang lang={lang} />
      <AuthShell
        footer={false}
        lang={lang}
        brand={await currentBrand()}
        aside={
          <span lang={lang} dir={dir} className="flex flex-wrap items-center gap-1 text-sm text-muted">
            <span className="break-all" dir="ltr">
              {user.email}
            </span>{" "}
            ·
            <SignOutButton className="cursor-pointer border-0 bg-transparent p-0 font-semibold text-accent hover:text-accent-hover hover:underline">{signOut}</SignOutButton>
          </span>
        }
      >
        <main lang={lang} dir={dir} className="flex flex-1 flex-col items-center justify-center gap-6 px-4 pt-6 pb-14 sm:px-6">
          <section className="flex w-full max-w-[560px] flex-col gap-6 rounded-[20px] border border-line bg-white px-5 py-10 sm:px-9">
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-peach text-accent">
              <Icon name={suspended ? "block" : "hourglass_top"} size={32} />
            </span>
            <div className="flex flex-col gap-2">
              <h1 className="m-0 text-[28px] font-extrabold tracking-[-0.5px]">{suspended ? t("overview.suspendedTitle") : t("overview.waitingTitle")}</h1>
              <p className="m-0 text-base leading-relaxed text-ink-4">
                {suspended ? t("overview.suspendedText") : payable ? t("overview.waitingPayText") : t("overview.waitingText")}
              </p>
            </div>

            <AnnouncementBanner context={context} />

            {suspended ? null : (
              <ol className="m-0 flex list-none flex-col gap-3 p-0 text-[15px]">
                <li className="flex items-center gap-3">
                  <Icon name="check_circle" size={22} filled className="text-success" />
                  {t("overview.accountCreated")}
                </li>
                <li className="flex items-center gap-3 font-bold" aria-current="step">
                  <Icon name="pending" size={22} className="text-accent" />
                  {t("overview.planConfirmation")}
                </li>
                <li className="flex items-center gap-3 text-muted">
                  <Icon name="radio_button_unchecked" size={22} />
                  {t("overview.accountActivated")}
                </li>
              </ol>
            )}

            {payment === "failed" ? (
              <Notice tone="danger" icon="error" role="alert">
                {t("overview.paymentFailed")}
              </Notice>
            ) : null}
            {/* 320 A second trial of the same account: nothing was charged. */}
            {payment === "trial_used" ? (
              <Notice icon="info" role="status">
                {t("trial.used")}
              </Notice>
            ) : null}
            {payment === "pending" ? (
              <Notice icon="schedule" role="status">
                {t("overview.paymentPending")}
              </Notice>
            ) : null}
            <div className="flex flex-wrap gap-3">
              <a href={ask} className={`${btn.primary} h-[50px] flex-[1_1_220px] text-base`}>
                {support.by === "email" ? <Icon name="mail" size={20} /> : <WhatsAppMark size={20} />}
                {t("overview.messageWhatsapp")}
              </a>
              {/* The page is dynamic, so going to it again reads the account's state from the server. */}
              <Link href="/pending" className={`${btn.secondary} h-[50px] flex-[1_1_160px]`}>
                {t("overview.checkAgain")}
              </Link>
            </div>
            {suspended ? null : <p className="m-0 text-[13px] text-muted">{t("overview.emailWhenActive", { email: user.email })}</p>}
            {/* 60 Someone on several businesses opens another one. */}
            {context.businesses.length > 1 ? (
              <div className="flex flex-col gap-2 border-t border-line-soft pt-5">
                <h2 className="m-0 text-[17px] font-bold">{t("team.business.title")}</h2>
                <ul className="m-0 flex list-none flex-col gap-2 p-0">
                  {context.businesses
                    .filter((b) => !b.current)
                    .map((b) => (
                      <li key={b.clientId}>
                        <form action={switchBusinessAction}>
                          <input type="hidden" name="clientId" value={b.clientId} />
                          <SubmitButton variant="secondary" className="h-11 w-full justify-start px-4 text-sm">
                            {t("team.business.option", { name: b.name === "Untitled app" ? k(b.name) : b.name, role: t(`team.roles.${b.role}` as DashKey) })}
                          </SubmitButton>
                        </form>
                      </li>
                    ))}
                </ul>
              </div>
            ) : null}
            <details open={deletionDone !== null || deletionOpen} className="border-t border-line-soft pt-5">
              <summary className="cursor-pointer text-[15px] font-semibold text-ink-3">{t("account.pendingLink")}</summary>
              <div className="mt-4">
                <AccountDeletion context={context} from="pending" done={deletionDone} phones={Number(typeof phones === "string" ? phones : 0) || 0} />
              </div>
            </details>
          </section>

          {/* 296 The same plans as on the dashboard's plan page: a plan's button goes to the payment page. */}
          {payable ? (
            <div className="w-full max-w-[1120px]">
              <PlanChooser
                appId={context.app?.id ?? null}
                appName={!context.app ? t("license.yourApp") : appLabel(context.app) === "Untitled app" ? k("Untitled app") : appLabel(context.app)}
                heading={{ title: t("license.chooseTitle"), text: null }}
                plans={offered.map((id) => ({
                  id,
                  name: effective[id].name,
                  badge: effective[id].featured ? effective[id].badge || siteWords.mostPopular : null,
                  status: null,
                  lines: planLines(effective[id], text, cleanLimitDefs(extras)),
                  prices: chooserPrices(plans[id], view, k),
                  priceText: k(planPrice(plans[id], view).price),
                  label: t("license.choose", { plan: effective[id].name }),
                  lifetimeLabel: t("license.lifetimeChoose", { plan: effective[id].name }),
                  quiet: false,
                  action: "pay",
                }))}
                periods={periods}
                start={start}
                ways={ways}
                chosen={null}
                about={siteWords.currencyAbout}
                currency={<CurrencyNote lang={lang} />}
                lifetimeNote={lifetimeNoteOf(extras, lang) ?? t("license.lifetimeNote")}
                compareHref={family === "regular" ? ours("/pricing") : null}
                supportUrl={ask}
              />
            </div>
          ) : null}
        </main>
      </AuthShell>
    </DashboardI18n>
  );
}
