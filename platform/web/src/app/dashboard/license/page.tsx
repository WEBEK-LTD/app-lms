import type { Metadata } from "next";
import { clientSeesPayment } from "@/lib/agencies/seen";
import Link from "next/link";
import { cancelScheduledPlanAction, scheduleDowngradeAction } from "@/app/actions/billing";
import { changeCardAction, stopRenewingAction } from "@/app/actions/subscriptions";
import { releaseSiteAction } from "@/app/actions/dashboard";
import { CopyButton } from "@/components/copy-button";
import { Icon } from "@/components/icon";
import { SubmitButton } from "@/components/form";
import { btn, formatDate, formatDateTime } from "@/components/ui";
import { KitCallout, KitFact, KitFacts, KitHeader, KitHero, KitList, KitNext, KitPage, KitRow, KitSection, KitSettingRow, KitSettings, KitStatus, KitThumb, kit } from "@/components/studio-page";
import { localePath } from "@/i18n/paths";
import { richText } from "@/i18n/rich";
import { countryName } from "@/lib/account/country";
import { revealLicenseKey } from "@/lib/admin/clients";
import { requireClient } from "@/lib/auth/session";
import { getStore } from "@/lib/data";
import { dashboardText, type DashboardText } from "@/lib/dashboard-lang";
import { encryptionKey } from "@/lib/env";
import { latestRelease, yallaLmsCode } from "@/lib/license/service";
import { ACCOUNT_STATE_LABEL } from "@/lib/license/status";
import { comparePlans, formatStorage, hasFeature, isPlan, lowestPlanWith, planFeaturesFor, planName, planOffered, planPrice, plansInOrder, plansOfFamily, STUDIO_ONLY_FEATURES, lifetimeNoteOf, limitDefName, cleanLimitDefs, formatLimit, mainPeriodOf, type Plan, type PlanInfo, type PlanLimitDef } from "@/lib/plans";
import { isLifetimeEnd, isPeriodKey, paymentMonthsOf, PERIOD_KEYS, type PeriodKey } from "@/lib/billing/periods";
import { cardPeriods, startingPeriod } from "@/lib/billing/card-plans";
import { LifetimeOffer } from "@/components/lifetime-offer";
import { packOffers, renewablePacks, renewalLabel } from "@/lib/media/packs";
import { cardPlanOptions } from "@/lib/billing/card-plans";
import { currentPlanId, lifetimeLocked, paidPeriods, planChangeFor, planPaymentRefusal, scheduledIsPaid, scheduledPlan } from "@/lib/billing/plan-change";
import { appPlan, effectivePlans } from "@/lib/entitlements";
import { getSwitches } from "@/lib/switches";
import { PlanPaymentForm, type GatewayOption } from "@/components/plan-payment-form";
import { COUPON_CODE, normalizeCouponCode } from "@/lib/billing/coupons";
import { analyticsEventsKeepText, analyticsKeepText, CurrencyNote, planAmounts, Price, withPrice } from "@/components/plan-cards";
import { addonsPath, licensePath } from "@/lib/studio/section";
import { getPlans, platformSetting, yallappPlanAccounts } from "@/lib/settings/platform";
import type { PaymentAccount } from "@/lib/payments/provider";
import { renewsBy, shownSubscriptions } from "@/lib/billing/subscriptions";
import { planRunsUntil, renewalPayPath, renewalRows, type RenewalState } from "@/lib/billing/renewal-rows";
import { priceView } from "@/lib/billing/display";
import { formatAmount } from "@/lib/billing/prices";
import { paymentWhat } from "@/lib/billing/receipt";
import { planFor, plansIn } from "@/lib/marketing-lang";
import { planUsage } from "@/lib/billing/usage";
import { appStorage } from "@/lib/media/usage";
import { wordsOf } from "@/lib/app/kinds";
import { usesRestRoute } from "@/lib/app/rest-base";
import { UsageSection, type AccountAppRow } from "./usage";
import { AgencyPay } from "./agency-pay";
import { PROVIDER_NAME } from "@/lib/payments/provider";
import { getVisitorContact } from "@/lib/contact";
import { appLabel, licensePageName, usesPlugin } from "@/lib/app/label";
import { siteMatch, siteRunsLine } from "@/lib/app/site-match";

export async function generateMetadata(): Promise<Metadata> {
  const { app } = await requireClient("billing");
  return { title: (await dashboardText()).k(licensePageName(app)) };
}

const SUPPORT_KEY = {
  email: "license.supportEmail",
  whatsapp: "license.supportWhatsapp",
  priority: "license.supportPriority",
  dedicated: "license.supportDedicated",
} as const;

/** The few lines that tell the tiers apart, on a plan card; 133 with its page limit and the team's own limits. */
function planLines(plan: PlanInfo, { t, num, lang }: DashboardText, limitDefs: PlanLimitDef[] = []): string[] {
  const { appUsers, languages, storageGb, analyticsMonths } = plan.limits;
  const extra = limitDefs.filter((d) => plan.extraLimits && d.id in plan.extraLimits).map((d) => t("license.lineExtra", { name: limitDefName(d, lang), value: formatLimit(plan.extraLimits![d.id] ?? null, t("license.unlimited")) }));
  return [
    hasFeature(plan, "ios") ? t("license.lineAndroidIos") : t("license.lineAndroid"),
    appUsers === null ? t("license.lineUsersUnlimited") : t("license.lineUsers", { count: num(appUsers) }),
    languages === null ? t("license.lineLanguagesAll") : t("license.lineLanguages", { count: languages }),
    // 51
    storageGb === null ? t("license.lineStorageUnlimited") : t("license.lineStorage", { size: formatStorage(storageGb) }),
    // 72 How long the app's analytics are kept.
    analyticsMonths === null
      ? t("license.lineAnalyticsForever", { days: analyticsEventsKeepText(lang) })
      : t("license.lineAnalytics", { kept: analyticsKeepText(lang, analyticsMonths), days: analyticsEventsKeepText(lang) }),
    hasFeature(plan, "page_editor") ? t("license.lineEditor") : hasFeature(plan, "page_editor_basic") ? t("license.lineEditorBasic") : t("license.lineTemplates"),
    hasFeature(plan, "auto_publish") ? t("license.lineWePublish") : t("license.lineYouPublish"),
    // 77
    ...(hasFeature(plan, "chat") ? [t("license.lineChat")] : []),
    // 133
    ...(typeof plan.limits.pages === "number" ? [t("license.linePages", { count: plan.limits.pages })] : []),
    ...extra,
    t(SUPPORT_KEY[plan.limits.support]),
  ];
}

export default async function LicensePage({ searchParams }: PageProps<"/dashboard/license">) {
  const contact = await getVisitorContact();
  const { license, state, app, apps, client, licenses, user, staff } = await requireClient("billing");
  const text = await dashboardText();
  const { t, k, lang } = text;
  const date = (d: Date | null | undefined) => formatDate(d, lang);
  const { released, payment, plan: wanted, plan_change: planChange, period: wantedPeriod, coupon: linkCoupon, sale: saleParam, reason: saleReason, renewal } = await searchParams;
  // 253 A code from an occasion's link ("Get the offer"), applied on the payment form; the server checks it again on payment.
  const couponFromLink = typeof linkCoupon === "string" && COUPON_CODE.test(normalizeCouponCode(linkCoupon)) ? normalizeCouponCode(linkCoupon) : null;
  // 133 The period the client looks at on the plan cards (and starts the payment form on).
  const askedPeriod: PeriodKey | null = isPeriodKey(wantedPeriod) ? wantedPeriod : null;
  const store = await getStore();
  const now = new Date();
  // 56 The plans' default taglines in the dashboard's language (the website's translations).
  const plans = plansIn(lang, await getPlans(store));
  // 13.1 What each plan includes for apps (switches applied); prices from the admin.
  const effective = plansIn(lang, await effectivePlans(store));
  const currentId: Plan | null = license ? currentPlanId(license, now) : null;
  const scheduled = scheduledPlan(license, now);
  // 291.12 The next plan when it's paid already: it can't be cancelled, and no third plan is sold until it starts.
  const nextPaid = license && scheduled && scheduledIsPaid(license, scheduled) ? scheduled : null;
  // 94.1 What you pay for: the plan's limits, what this app uses, what it includes; the account's apps and their plans.
  // 133 With the app's add-ons: their limits are what the app may use.
  const currentPlan = currentId && license ? planFor(lang, (await appPlan(store, license, now)) ?? effective[currentId]) : null;
  const usage = app
    ? await (async () => {
        const hosted = app.backend === "hosted";
        const [users, layout, storage] = await Promise.all([hosted ? store.countHostedUsers(app.id) : 0, store.getAppLayout(app.id), appStorage(store, app, effective, now)]);
        const content = layout?.published ?? layout?.draft;
        const languages = content?.languages.available.length ?? 1;
        const studio = app.section === "studio";
        const pages = { used: content ? (studio ? content.pages.filter((p) => p.studio).length : content.pages.length) : 0, studio };
        return planUsage({ plan: currentPlan, hosted, appUsers: users, languages, storage, pages });
      })()
    : [];
  // 103R A Studio project is on a Studio plan, a regular app on a regular one: each sees its own family's plans and features.
  const family = app?.section === "studio" ? "studio" : "regular";
  const features = app ? planFeaturesFor(wordsOf(app).cardPayments).filter((f) => family === "studio" || !STUDIO_ONLY_FEATURES.includes(f.id)) : [];
  // 52 Paid into Yallapp's account with the gateway the team chose for plans (Kashier, in pounds); prices in the client's currency.
  // 291.3 The client chooses among the ways the team turned on: card (Stripe) and PayPal in dollars, or the local gateway; the first is the default.
  const gateways = await yallappPlanAccounts(store, encryptionKey(), user);
  const yallappAccount = gateways[0] ?? null;
  const view = await priceView(store, client);
  // 92.6 A client under an active agency pays its agency, at its prices: Yallapp's prices and card payment aren't offered here.
  const viaAgency = client.agencyId ? await store.getAgency(client.agencyId).then((a) => (a?.status === "active" ? a : null)) : null;
  const priceOf = (id: Plan) => {
    if (viaAgency) return t("agency.clientThrough", { agency: viaAgency.name });
    const shown = planPrice(plans[id], view);
    return shown.period ? `${shown.price} / ${k(shown.period)}` : shown.price;
  };
  const accountApps: AccountAppRow[] = apps.map((a) => {
    const l = licenses.find((x) => x.appId === a.id) ?? null;
    const id = l ? currentPlanId(l, now) : null;
    // 291.12 Until the plan's own end: another one may start before the license's.
    const end = l ? (planRunsUntil(l, id, now) ?? l.expiresAt) : null;
    return {
      id: a.id,
      name: appLabel(a) === "Untitled app" ? k("Untitled app") : appLabel(a),
      plan: id ? planName(id, effective) : null,
      until: end ? (isLifetimeEnd(end) ? t("license.forLife") : date(end)) : null,
      price: id ? priceOf(id) : null,
      current: a.id === app?.id,
    };
  });
  // 133 A lifetime plan is changed by the team: nothing to pay for here.
  const locked = lifetimeLocked(license);
  const switches = await getSwitches(store);
  const payableWith = (account: PaymentAccount | null) =>
    account && !locked && !viaAgency ? cardPlanOptions(plans, switches, account.provider, view, family, currentId).filter((p) => !planPaymentRefusal(license, p.id, plans, now)) : [];
  const extras = (await platformSetting(store, "planExtras"))?.value ?? null;
  const limitDefs = cleanLimitDefs(extras);
  // 291.6 What renews on its own for this app (Stripe and PayPal subscriptions), with what each renews. 291.12 This client's own: an app
  // that came from another account never shows the old owner's. Before the first app exists, the account's.
  const subscriptions = shownSubscriptions(
    (await store.listYallappSubscriptions({ clientId: client.id, ...(app ? { appId: app.id } : {}), limit: 50 })).filter((s) => s.appId === (app?.id ?? null)),
    now,
  );
  const subscriptionItem = new Map(
    await Promise.all(
      subscriptions.map(async (s) => {
        if (s.purpose === "plan") return [s.id, t("license.subscriptionPlan", { plan: planName(s.plan, effective) })] as const;
        const first = (await store.listPlanPayments({ id: s.firstPaymentId, deleted: "with", limit: 1 }))[0];
        return [s.id, first?.addon?.name ?? t("addons.title")] as const;
      }),
    ),
  );
  // 291.12 How each stands, until the plan's or the add-on's own end.
  const renewals = renewalRows(subscriptions, { license, addons: app && subscriptions.some((s) => s.purpose === "addon") ? await store.listAppAddons({ appId: app.id }) : [] }, now);
  const planRenewals = renewals.filter((r) => r.subscription.purpose === "plan");
  // One that ended all the same (a charge that never came) is the client's to pay again.
  const planRenews = state === "active" && planRenewals.some((r) => r.state.kind === "renews");
  // 52 This app's card payments, with their receipts (before the first app exists, the account's).
  const paid = (await store.listPlanPayments({ clientId: client.id, limit: 50 })).filter((p) => p.status === "paid" && clientSeesPayment(p) && p.appId === (app?.id ?? null)).slice(0, 20);
  // 13.3 What paying for each plan does: an upgrade starts today with the old days credited, a downgrade waits for the end of the period.
  // 133 For each period the plan offers (a lifetime one is "for life"). 291.12 The same numbers as the payment gives: the days
  // left at the price they were paid, and what a renewal on its own adds.
  const history = state === "active" && gateways.length && !locked && !viaAgency ? await paidPeriods(store, client.id, app?.id ?? null) : [];
  const noteFor = (info: PlanInfo, months: number, provider: PaymentAccount["provider"]) => {
    const change = planChangeFor(license, info, months, plans, now, { renews: renewsBy(provider, months), history });
    const forLife = isLifetimeEnd(change.activeUntil);
    const until = date(change.activeUntil);
    if (change.kind === "upgrade") {
      if (forLife) return t("license.noteUpgradeLife");
      if (!change.creditDays) return t("license.noteUpgrade", { date: until });
      return nextPaid
        ? t("license.noteUpgradeCreditBoth", { days: change.creditDays, plan: planName(currentId, effective), next: effective[nextPaid.plan].name, date: until })
        : t("license.noteUpgradeCredit", { days: change.creditDays, date: until });
    }
    if (change.kind === "downgrade") {
      const start = date(change.nextPlanAt);
      return forLife ? t("license.noteDowngradeLife", { start }) : t("license.noteDowngrade", { start, date: until });
    }
    if (change.kind !== "renew" || state !== "active") return null;
    if (forLife) return nextPaid ? t("license.noteLifeDropsNext", { next: effective[nextPaid.plan].name }) : t("license.noteLife");
    // The next plan, paid already, starts after it.
    if (change.nextPlan) return t("license.noteBeforeNext", { plan: planName(currentId, effective), start: date(change.nextPlanAt), next: effective[change.nextPlan].name, date: until });
    return months === 1 ? t("license.noteMonth", { date: until }) : months === 12 ? t("license.noteYear", { date: until }) : t("license.noteUntil", { date: until });
  };
  const notesOf = (list: ReturnType<typeof payableWith>, provider: PaymentAccount["provider"]) => list.map((p) => {
    const info = plans[p.id];
    return {
      ...p,
      period: p.period ? k(p.period) : null,
      charge: p.charge ? k(p.charge) : p.charge,
      note: noteFor(info, info.billingMonths, provider),
      periods: p.periods?.map((x) => ({ ...x, charge: x.charge ? k(x.charge) : x.charge, note: noteFor(info, paymentMonthsOf(x.key), provider) })),
    };
  });
  // 51 The app's storage packs renew with the plan, for each plan's months; 52 shown in the client's currency, charged with the plan.
  const packs = app && yallappAccount ? await store.listStoragePacks(app.id) : [];
  const offers = packs.length ? packOffers((await platformSetting(store, "storagePacks"))?.value) : [];
  const storageRenewalWith = (account: PaymentAccount, list: ReturnType<typeof payableWith>) => {
    const storageRenewal: Partial<Record<string, string>> = {};
    if (!packs.length) return storageRenewal;
    for (const p of list) {
      // 133 Each period but lifetime: a pack runs month by month.
      for (const x of p.periods ?? []) {
        if (x.key === "lifetime") continue;
        const renewal = renewablePacks(packs, offers, { provider: account.provider, view, months: paymentMonthsOf(x.key), now });
        if (renewal) storageRenewal[`${p.id}:${x.key}`] = k(renewalLabel(renewal));
      }
    }
    return storageRenewal;
  };
  // 291.3 Each way to pay with its own plans, prices and charges (dollars with Stripe and PayPal, pounds with Kashier), 291.4 and the periods it renews.
  const gatewayOptions: GatewayOption[] = gateways.map((account) => {
    const list = payableWith(account);
    return {
      id: account.provider,
      label: account.provider === "stripe" ? t("license.gatewayStripe") : account.provider === "paypal" ? t("license.gatewayPaypal") : account.provider === "iyzico" ? t("license.gatewayLocal", { provider: PROVIDER_NAME.iyzico }) : t("license.gatewayPounds"),
      hint:
        account.provider === "stripe"
          ? t("license.gatewayStripeHint")
          : account.provider === "paypal"
            ? t("license.gatewayPaypalHint")
            : account.provider === "iyzico"
              ? null
              : t("license.gatewayPoundsHint", { provider: PROVIDER_NAME[account.provider] }),
      provider: PROVIDER_NAME[account.provider],
      renews: PERIOD_KEYS.filter((key) => renewsBy(account.provider, paymentMonthsOf(key))),
      plans: notesOf(list, account.provider),
      storageRenewal: storageRenewalWith(account, list),
    };
  }).filter((g) => g.plans.length);
  // The plans some way can pay, for the page's other parts (the header's button, the plan cards).
  const payable = gatewayOptions.flatMap((g) => g.plans).filter((p, i, all) => all.findIndex((x) => x.id === p.id) === i);
  const notes = gatewayOptions[0]?.plans ?? [];
  const storageRenewal = gatewayOptions[0]?.storageRenewal ?? {};
  const selected = isPlan(wanted) ? wanted : (scheduled?.plan ?? currentId);
  // 133 The plan cards in the team's order, each with its periods; the period switcher offers each period one of them has.
  const shownIds = plansInOrder(plansOfFamily(family), plans).filter((id) => planOffered(plans[id]) || id === currentId);
  const cardPeriodsOf = new Map(shownIds.map((id) => [id, cardPeriods(plans[id], view)]));
  const periodsOffered = PERIOD_KEYS.filter((key) => shownIds.some((id) => cardPeriodsOf.get(id)!.some((p) => p.key === key)));
  const mainCounts = new Map<PeriodKey, number>();
  for (const id of shownIds) {
    const main = startingPeriod({ periods: cardPeriodsOf.get(id), period: planPrice(plans[id], view).period }, null);
    if (main) mainCounts.set(main, (mainCounts.get(main) ?? 0) + 1);
  }
  const cardsPeriod: PeriodKey | null =
    askedPeriod && periodsOffered.includes(askedPeriod) ? askedPeriod : ([...mainCounts.entries()].sort((a, b) => b[1] - a[1] || PERIOD_KEYS.indexOf(a[0]) - PERIOD_KEYS.indexOf(b[0]))[0]?.[0] ?? null);
  // 133 The plans sold for life, for the lifetime card.
  const lifetimePlans = shownIds.filter((id) => planOffered(plans[id]) && cardPeriodsOf.get(id)!.some((p) => p.key === "lifetime") && !planPaymentRefusal(license, id, plans, now));
  const periodWord = (key: PeriodKey) => t(`license.period${key === "lifetime" ? "Lifetime" : key}`);
  const activation = license ? await store.getActivation(license.id) : null;
  const release = latestRelease(await store.listReleases());
  // Apps on the hosted API or their own API have no plugin: no website activation or plugin download to show,
  // and (75) no license key: only an app on WordPress uses it.
  const plugin = usesPlugin(app);
  const key = license && plugin ? revealLicenseKey(license, encryptionKey()) : null;
  // 237 Yalla LMS's code, when the plan or an add-on has it: the same license, by another name.
  const lmsCode = key && currentPlan && hasFeature(currentPlan, "yalla_lms") ? yallaLmsCode(key) : null;
  const active = state === "active";
  // 30 What the site runs, as its plugin reports it.
  const site = activation && app ? siteMatch(app, activation) : null;
  const name = appLabel(app) === "Untitled app" ? k("Untitled app") : appLabel(app);
  const tags = {
    b: (chunk: string) => <strong className="text-ink-2">{chunk}</strong>,
    whatsapp: (chunk: string) => <a href={contact.whatsappUrl}>{chunk}</a>,
    install: (chunk: string) => <Link href={localePath(lang, "/docs/wordpress-plugin")}>{chunk}</Link>,
    activate: (chunk: string) => <Link href={localePath(lang, "/docs/wordpress-license")}>{chunk}</Link>,
  };

  const payTitle = state === "pending" ? t("license.payByCard") : state === "expired" ? t("license.renewByCard") : t("license.extend");
  const payText = nextPaid ? t("license.payBeforeNext", { current: planName(currentId, effective), plan: effective[nextPaid.plan].name }) : t("license.payActive");
  // 291.12 Until when the app has what: two plans in a row, or for life.
  const lifeNow = isLifetimeEnd(license?.expiresAt);
  const paidText = nextPaid
    ? t(lifeNow ? "license.paidThenLife" : "license.paidThen", { plan: planName(currentId, effective), start: date(nextPaid.at), next: effective[nextPaid.plan].name, date: date(license?.expiresAt) })
    : lifeNow
      ? t("license.paidLife")
      : t("license.paid", { date: date(license?.expiresAt) });
  const stateTone = state === "active" ? "success" : state === "expired" ? "danger" : "warn";
  // 132.134 The premium kit: the header with paying as its one main action, the plan in one hero card with its next step,
  // what it includes, changing it, paying, then the payments; every long explanation behind "?".
  return (
    <KitPage>
      <KitHeader
        icon="workspace_premium"
        title={k(licensePageName(app))}
        description={apps.length > 1 ? richText(t(plugin ? "license.manyApps" : "license.manyAppsPlan", { app: name }), tags) : plugin ? t("license.pluginText") : t("license.planText")}
        actions={
          // 291.12 Not for a plan that renews on its own: it would be paid by hand on top.
          payable.length && !planRenews ? (
            <a href="#renew" className={kit.main}>
              <Icon name="credit_card" size={20} />
              {state === "pending" ? t("license.payByCard") : t("license.renewByCard")}
            </a>
          ) : null
        }
      />

      {released ? (
        <KitCallout tone="success" icon="check_circle" role="status">
          {t("license.released")}
        </KitCallout>
      ) : null}
      {payment === "paid" ? (
        <KitCallout tone="success" icon="check_circle" role="status">
          {paidText}
        </KitCallout>
      ) : null}
      {payment === "failed" ? (
        <KitCallout tone="danger" icon="error" role="alert">
          {t("license.failed")}
        </KitCallout>
      ) : null}
      {payment === "pending" ? (
        <KitCallout icon="schedule" role="status">
          {t("license.pendingPayment")}
        </KitCallout>
      ) : null}
      {planChange === "scheduled" && scheduled ? (
        <KitCallout tone="success" icon="check_circle" role="status">
          {t("license.scheduledDone", { app: name, plan: effective[scheduled.plan].name, date: date(scheduled.at) })}
        </KitCallout>
      ) : null}
      {/* 291.12 It renewed on its own until now: the lower plan is the client's to pay. */}
      {planChange === "scheduled_stopped" && scheduled ? (
        <KitCallout tone="success" icon="check_circle" role="status">
          {t("license.scheduledStopped", { app: name, plan: effective[scheduled.plan].name, date: date(scheduled.at) })}
        </KitCallout>
      ) : null}
      {planChange === "kept" ? (
        // Its renewal isn't started again by keeping the plan.
        <KitCallout tone="success" icon="check_circle" role="status">
          {planRenewals.length && !planRenews
            ? t("license.keptNoRenewal", { app: name, plan: planName(currentId, effective), date: date(license?.expiresAt) })
            : t("license.kept", { app: name, plan: planName(currentId, effective) })}
        </KitCallout>
      ) : null}
      {renewal === "stopped" ? (
        <KitCallout tone="success" icon="check_circle" role="status">
          {t("license.renewalStopped")}
        </KitCallout>
      ) : null}
      {/* 291.12 The gateway didn't answer: the frequent job goes on asking. */}
      {renewal === "asked" ? (
        <KitCallout tone="warn" icon="schedule" role="status">
          {t("license.renewalAsked")}
        </KitCallout>
      ) : null}
      {renewal === "card" ? (
        <KitCallout tone="success" icon="check_circle" role="status">
          {t("license.cardChanged")}
        </KitCallout>
      ) : null}
      {renewal === "failed" ? (
        <KitCallout tone="warn" icon="warning" role="alert">
          {t("license.cardNotChanged")}
        </KitCallout>
      ) : null}
      {planChange === "refused" || planChange === "switched" || planChange === "changed" || planChange === "paid" ? (
        <KitCallout tone="warn" icon="warning" role="alert">
          {planChange === "switched"
            ? t("license.switched")
            : planChange === "changed"
              ? t("license.changedMeanwhile")
              : planChange === "paid" && nextPaid
                ? t("license.nextPaid", { plan: effective[nextPaid.plan].name, date: date(nextPaid.at) })
                : t("license.refused")}
        </KitCallout>
      ) : null}

      {/* The plan at a glance: its state, what it is and until when, and the one next step. */}
      <KitHero
        titleId="h-license"
        heading={plugin ? t("license.license") : t("license.plan")}
        status={<KitStatus tone={stateTone}>{k(ACCOUNT_STATE_LABEL[state])}</KitStatus>}
        description={app ? richText(t("license.app", { app: name }), { b: (chunk) => <span className="font-semibold text-(--sp-ink)">{chunk}</span> }) : undefined}
        next={
          viaAgency && (state === "pending" || state === "expired") ? (
            <KitNext icon="hourglass_top" tone="warn">
              <a href="#agency-pay">{t("agency.clientHeroNext", { agency: viaAgency.name })}</a>
            </KitNext>
          ) : state === "pending" ? (
            <KitNext icon="hourglass_top" tone="warn">
              {richText(t(plugin ? (payable.length ? "license.notActivatedPay" : "license.notActivated") : payable.length ? "license.notActivatedPayPlan" : "license.notActivatedPlan"), tags)}
            </KitNext>
          ) : state === "expired" ? (
            <KitNext icon="warning" tone="warn">
              {richText(
                t(plugin ? (payable.length ? "license.expiredPay" : "license.expired") : payable.length ? "license.expiredPayPlan" : "license.expiredPlan", { date: date(license?.expiresAt) }),
                tags,
              )}
            </KitNext>
          ) : activation ? (
            <form action={releaseSiteAction} className="flex min-w-0 flex-1 flex-wrap items-center gap-x-4 gap-y-2">
              <span className="min-w-0 flex-[1_1_260px] text-sm text-(--sp-muted)">{t("license.releaseText")}</span>
              <SubmitButton variant="secondary" className="h-10" pendingText={t("license.releasing")}>
                <Icon name="link_off" size={18} />
                {t("license.release")}
              </SubmitButton>
            </form>
          ) : undefined
        }
      >
        {key ? (
          <div className="flex flex-wrap items-center gap-3 rounded-2xl bg-(--sp-soft) px-4 py-3">
            <code dir="ltr" className="min-w-0 flex-1 font-mono text-lg font-bold tracking-wider break-all" aria-label={t("license.licenseKey")}>
              {key}
            </code>
            <CopyButton value={key} label={t("license.copyKey")} copiedLabel={t("common.copied")} />
          </div>
        ) : null}
        {lmsCode ? (
          <div className="flex flex-wrap items-center gap-3 rounded-2xl bg-(--sp-soft) px-4 py-3" data-yalla-lms-code="">
            <span className="w-full text-[13px] font-semibold text-(--sp-muted)">{t("license.yallaLmsCode")}</span>
            <code dir="ltr" className="min-w-0 flex-1 font-mono text-lg font-bold tracking-wider break-all" aria-label={t("license.yallaLmsCode")}>
              {lmsCode}
            </code>
            <CopyButton value={lmsCode} label={t("license.copyYallaLmsCode")} copiedLabel={t("common.copied")} />
          </div>
        ) : null}
        <KitFacts columns>
          <KitFact stacked label={t("license.plan")}>
            <span className="text-[24px] leading-tight tracking-[-0.3px] sm:text-[26px]">{currentId ? planName(currentId, effective) : t("overview.noPlan")}</span>
            {scheduled ? <span className="mt-1 block text-[13px] font-normal text-(--sp-muted)">{t("license.movesTo", { plan: effective[scheduled.plan].name, date: date(scheduled.at) })}</span> : null}
          </KitFact>
          {/* 133 A lifetime plan never ends. */}
          <KitFact stacked label={t("license.activeUntil")}>
            {isLifetimeEnd(license?.expiresAt) ? t("license.forLife") : date(license?.expiresAt)}
          </KitFact>
          {plugin || activation ? (
            <KitFact stacked label={t("license.activatedOn")}>
              {activation ? (
                <span className="flex flex-col gap-0.5">
                  <bdi dir="ltr" className="text-[15px]">
                    {activation.siteUrl}
                  </bdi>
                  <span className="text-[13px] font-normal text-(--sp-muted)">
                    {t("license.pluginCheck", { version: activation.pluginVersion ?? "", date: formatDateTime(activation.lastCheckedAt, lang) })}
                  </span>
                  {site?.reported ? <span className="text-[13px] font-normal text-(--sp-muted)">{k(siteRunsLine(site))}</span> : null}
                  {/* 241 The host doesn't serve /wp-json/: Yallapp and the app use ?rest_route= instead. */}
                  {app && usesRestRoute(app) ? <span className="text-[13px] font-normal text-(--sp-muted)">{t("license.restRouteHint")}</span> : null}
                </span>
              ) : (
                <span className="text-[15px] font-normal text-(--sp-muted)">{t("license.notActivatedSite")}</span>
              )}
            </KitFact>
          ) : null}
        </KitFacts>
      </KitHero>

      {app ? (
        <UsageSection
          text={text}
          intro={
            currentId
              ? t("license.usageIntro", { plan: planName(currentId, effective), app: appLabel(app) === "Untitled app" ? k("Untitled app") : appLabel(app), price: priceOf(currentId) })
              : t("license.usageNoPlan")
          }
          rows={usage}
          analyticsMonths={currentPlan ? currentPlan.limits.analyticsMonths : undefined}
          included={currentPlan ? features.filter((f) => hasFeature(currentPlan, f.id)).map((f) => k(f.label)) : []}
          more={features.flatMap((f) => {
            if (hasFeature(currentPlan, f.id)) return [];
            const to = lowestPlanWith(effective, (p) => hasFeature(p, f.id), currentId, family);
            return to ? [{ label: k(f.label), plan: to.name }] : [];
          })}
          apps={accountApps}
        />
      ) : null}

      {viaAgency ? <AgencyPay store={store} agency={viaAgency} client={client} app={app} license={license} text={text} sale={typeof saleParam === "string" ? saleParam : undefined} reason={typeof saleReason === "string" ? saleReason : undefined} /> : null}

      {viaAgency ? null : (
        <KitSection
          id="change-plan"
          titleId="h-change-plan"
          title={currentId ? t("license.changePlan") : t("license.plans")}
          description={
            // 73 The account's country decides the currency shown (52.9).
            <span data-country={client.country ?? ""}>
              {richText(client.country ? t("license.pricesFor", { country: countryName(client.country, lang) }) : t("license.pricesHere"), {
                account: (chunk) => <Link href="/dashboard/account#h-country">{chunk}</Link>,
              })}
            </span>
          }
          help={
            <>
              {active ? t("license.changeActive") : t("license.changeInactive")}{" "}
              {/* 103R The pricing page shows the regular plans only. */}
              {family === "regular" ? <Link href={localePath(lang, "/pricing")}>{t("license.compare")}</Link> : null}
            </>
          }
          helpLabel={t("studioPage.helpSection")}
        >
          {nextPaid && client.status !== "suspended" ? (
            // 291.12 Paid already: nothing to pay by that day, and no "Keep". The current plan paid again goes before it.
            <div className="flex flex-col gap-0.5 rounded-2xl bg-(--sp-soft) px-4 py-3" data-next-paid={nextPaid.plan}>
              <span className="text-[15px]">{richText(t("license.movingTo", { plan: effective[nextPaid.plan].name, date: date(nextPaid.at) }), tags)}</span>
              <span className="text-[13px] text-(--sp-muted)">
                {lifeNow ? t("license.movingToPaidLife") : t("license.movingToPaid", { date: date(license?.expiresAt) })}
                {payable.some((p) => p.id === currentId) ? (
                  <>
                    {" "}
                    {richText(t("license.movingToStay", { current: planName(currentId, effective), plan: effective[nextPaid.plan].name }), {
                      pay: (chunk) => <Link href={licensePath(app, `?plan=${currentId}#renew`)}>{chunk}</Link>,
                    })}
                  </>
                ) : null}
              </span>
            </div>
          ) : scheduled && client.status !== "suspended" ? (
            <form action={cancelScheduledPlanAction} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-(--sp-soft) px-4 py-3">
              <input type="hidden" name="appId" value={app?.id ?? ""} />
              <span className="flex min-w-0 flex-[1_1_260px] flex-col gap-0.5">
                <span className="text-[15px]">{richText(t("license.movingTo", { plan: effective[scheduled.plan].name, date: date(scheduled.at) }), tags)}</span>
                {/* 291.12 Nobody pays it by itself: the license ends that day. */}
                <span className="text-[13px] text-(--sp-muted)">
                  {richText(t("license.movingToUnpaid", { plan: effective[scheduled.plan].name }), {
                    pay: (chunk) => (payable.some((p) => p.id === scheduled.plan) ? <Link href={licensePath(app, `?plan=${scheduled.plan}#renew`)}>{chunk}</Link> : chunk),
                  })}
                </span>
              </span>
              <SubmitButton variant="secondary" className="h-9 px-3 text-sm">
                {t("license.keep", { plan: planName(currentId, effective) })}
              </SubmitButton>
            </form>
          ) : null}
          {/* 133 How long to pay for: the cards show the period's price, what it comes to per month and the saving. */}
          {periodsOffered.length > 1 ? (
            <nav aria-label={t("license.periodsLabel")} className="flex w-fit max-w-full flex-wrap gap-1 rounded-2xl bg-(--sp-soft) p-1" data-period-tabs="">
              {periodsOffered.map((key) => (
                <Link
                  key={key}
                  href={licensePath(app, `?period=${key}#change-plan`)}
                  scroll={false}
                  aria-current={key === cardsPeriod ? "true" : undefined}
                  data-period={key}
                  className={`flex h-9 items-center gap-1.5 rounded-xl px-3.5 text-sm font-semibold no-underline transition-colors ${
                    key === cardsPeriod
                      ? "bg-(--sp-surface) text-(--sp-ink) shadow-[0_1px_3px_rgba(14,13,36,0.12)] hover:text-(--sp-ink)"
                      : "text-(--sp-muted) hover:text-(--sp-ink)"
                  } ${key === "lifetime" && key === cardsPeriod ? "ring-1 ring-ember/60" : ""}`}
                >
                  {key === "lifetime" ? <Icon name="diamond" size={16} filled className="text-ember" /> : null}
                  {periodWord(key)}
                </Link>
              ))}
            </nav>
          ) : null}
          {/* 291.2 The client's currency for the prices below: dollars, or any other "about" at the day's rate. */}
          <div className="text-(--sp-muted)" data-currency-note="">
            <CurrencyNote lang={lang} />
          </div>
          <div className="grid gap-4 [grid-template-columns:repeat(auto-fill,minmax(min(250px,100%),1fr))]">
            {shownIds.map((id) => {
              const plan = effective[id];
              const periods = cardPeriodsOf.get(id)!;
              const shownPeriod = periods.find((p) => p.key === cardsPeriod) ?? null;
              const shown = shownPeriod ? { price: shownPeriod.price, period: shownPeriod.unit } : planPrice(plans[id], view);
              const amounts = shown.period ? planAmounts(plans[id], view, shownPeriod?.key ?? null) : null;
              const isCurrent = id === currentId;
              const direction = currentId ? comparePlans(currentId, id, plans) : 1;
              const canPay = payable.some((p) => p.id === id);
              // The period chosen on the cards, when it isn't the plan's main one (the form starts there anyway).
              const periodQuery = shownPeriod && shownPeriod.key !== mainPeriodOf(plans[id]) ? `&period=${shownPeriod.key}` : "";
              return (
                <div
                  key={id}
                  data-plan={id}
                  className={`flex flex-col gap-3 rounded-3xl p-5 ${isCurrent ? "bg-(--sp-soft) ring-1 ring-(--sp-line)" : "border border-(--sp-edge) bg-(--sp-surface)"}`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <bdi className="text-[17px] font-bold">{plan.name}</bdi>
                    {isCurrent ? (
                      <KitStatus tone="success">{t("license.currentPlan")}</KitStatus>
                    ) : scheduled?.plan === id ? (
                      <KitStatus tone="warn">{t("license.from", { date: date(scheduled.at) })}</KitStatus>
                    ) : null}
                  </div>
                  <span className="text-[22px] leading-tight font-bold tracking-[-0.3px]">
                    {amounts ? <Price money={amounts.price} lang={lang} /> : <bdi dir="ltr">{shown.price}</bdi>}
                    {shown.period ? <span className="text-sm font-normal tracking-normal text-(--sp-muted)"> / {k(shown.period)}</span> : null}
                  </span>
                  {shownPeriod?.perMonth || shownPeriod?.saving ? (
                    <span className="flex flex-wrap items-center gap-1.5 text-[12px] text-(--sp-muted)" data-per-month="">
                      {shownPeriod.perMonth ? <bdi>{amounts?.perMonth ? withPrice(t("license.perMonthIs", { price: "{price}" }), <Price money={amounts.perMonth.money} lang={lang} />) : t("license.perMonthIs", { price: shownPeriod.perMonth })}</bdi> : null}
                      {shownPeriod.saving ? <span className="rounded-full bg-success-bg px-2 py-0.5 font-bold text-success">{t("license.save", { percent: shownPeriod.saving })}</span> : null}
                    </span>
                  ) : null}
                  <ul className="m-0 flex list-none flex-col gap-1.5 border-t border-(--sp-line-soft) p-0 pt-3 text-[13px] text-(--sp-muted)">
                    {planLines(plan, text, limitDefs).map((line) => (
                      <li key={line} className="flex items-start gap-2">
                        <Icon name="check" size={16} className="mt-px text-success" />
                        {/* 133 A limit the team named in English keeps its order on an Arabic page. */}
                        <bdi className="min-w-0">{line}</bdi>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-auto pt-1">
                    {isCurrent ? null : active && direction < 0 && !locked ? (
                      // 291.12 Nor another lower plan while the next one is paid.
                      scheduled?.plan === id || nextPaid ? null : (
                        <form action={scheduleDowngradeAction}>
                          <input type="hidden" name="appId" value={app?.id ?? ""} />
                          <input type="hidden" name="plan" value={id} />
                          <SubmitButton variant="secondary" className="min-h-10 w-full px-3 py-1.5 text-sm leading-snug">
                            {t("license.switchAtEnd")}
                          </SubmitButton>
                        </form>
                      )
                    ) : canPay ? (
                      <Link href={licensePath(app, `?plan=${id}${periodQuery}#renew`)} className={`${direction > 0 ? btn.primary : btn.secondary} h-10 w-full px-3 text-sm`}>
                        {direction > 0 && currentId ? (
                          <>
                            <Icon name="upgrade" size={18} />
                            {t("license.upgradeTo", { plan: plan.name })}
                          </>
                        ) : (
                          t("license.choose", { plan: plan.name })
                        )}
                      </Link>
                    ) : (
                      <a href={contact.whatsappUrl} className={`${kit.quiet} w-full`}>
                        {t("license.askWhatsapp")}
                      </a>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </KitSection>
      )}

      {/* 133 Sold for life: its own card, dark with ember, to stand out. */}
      {lifetimePlans.length && !locked && !viaAgency ? (
        <LifetimeOffer
          eyebrow={t("license.lifetimeEyebrow")}
          title={t("license.lifetimeTitle")}
          text={t("license.lifetimeText")}
          noteTitle={t("license.lifetimeNoteTitle")}
          note={lifetimeNoteOf(extras, lang) ?? t("license.lifetimeNote")}
          headingLevel={2}
          plans={lifetimePlans.map((id) => ({
            id,
            name: effective[id].name,
            price: cardPeriodsOf.get(id)!.find((p) => p.key === "lifetime")!.price,
            once: t("license.payOnce"),
            includes: planLines(effective[id], text).slice(0, 6),
            cta: payable.some((p) => p.id === id)
              ? { href: licensePath(app, `?plan=${id}&period=lifetime#renew`), label: t("license.lifetimeChoose", { plan: effective[id].name }) }
              : { href: contact.whatsappUrl, label: t("license.askWhatsapp") },
          }))}
        />
      ) : null}

      {locked ? (
        <KitCallout icon="diamond" role="status">
          {richText(t("license.lifetimeLocked"), tags)}
        </KitCallout>
      ) : null}

      {payable.length ? (
        <KitSection
          id="renew"
          titleId="h-pay"
          title={payTitle}
          description={state === "pending" ? t("license.payPending", { app: name }) : planRenews ? `${t("license.payRenews")} ${payText}` : payText}
        >
          <PlanPaymentForm
            key={`${selected ?? "none"}:${askedPeriod ?? ""}:${couponFromLink ?? ""}`}
            plans={notes}
            current={selected}
            currentPeriod={askedPeriod}
            cta={state === "pending" ? t("license.payAndActivate") : t("license.payByCard")}
            appId={app?.id ?? null}
            provider={yallappAccount ? PROVIDER_NAME[yallappAccount.provider] : "iyzico"}
            storageRenewal={storageRenewal}
            gateways={gatewayOptions}
            initialCoupon={couponFromLink}
          />
        </KitSection>
      ) : null}

      {/* 291.6 What renews on its own: when and for how much, stopping it, and the card it's charged to (Stripe's own page).
          291.12 A failed one is paid on Stripe's page, or on our own form when the gateway has none (PayPal). */}
      {renewals.length ? (
        <KitSection id="renewals" titleId="h-renewals" title={t("license.renewalsTitle")} help={t("license.renewalsHelp")} helpLabel={t("studioPage.helpSection")} flush>
          <KitList>
            {renewals.map(({ subscription: s, state: renews }) => (
              <KitRow
                key={s.id}
                data-renewal={renews.kind}
                media={<KitThumb icon="sync" size={40} />}
                title={<bdi>{subscriptionItem.get(s.id)}</bdi>}
                meta={renewalLine(renews, { t, date, amount: formatAmount(s.amountCents, s.currency), provider: PROVIDER_NAME[s.provider] })}
                actions={
                  renews.kind === "stopped" || renews.kind === "stopping" ? null : (
                    <>
                      {renews.kind === "failed" ? <PayRenewal payUrl={renews.payUrl} path={renewalPayPath(app, s, { plans: payable.map((p) => p.id), viaAgency: Boolean(viaAgency) })} whatsappUrl={contact.whatsappUrl} t={t} /> : null}
                      {/* The client's own card: our team, in their account, never enters one. */}
                      {s.provider === "stripe" && s.customerRef && !staff ? (
                        <form action={changeCardAction}>
                          <input type="hidden" name="subscription" value={s.id} />
                          <SubmitButton variant="secondary" className="h-9 px-3 text-sm">
                            <Icon name="credit_card" size={18} />
                            {t("license.changeCard")}
                          </SubmitButton>
                        </form>
                      ) : null}
                      <form action={stopRenewingAction}>
                        <input type="hidden" name="subscription" value={s.id} />
                        <SubmitButton variant="secondary" className="h-9 px-3 text-sm">
                          <Icon name="cancel" size={18} />
                          {t("license.stopRenewing")}
                        </SubmitButton>
                      </form>
                    </>
                  )
                }
              />
            ))}
          </KitList>
        </KitSection>
      ) : null}

      {/* 133 Add-ons for the app, 71 the payments with their receipts, and the plugin: short rows. */}
      {app && license ? (
        <KitSettings>
          <KitSettingRow
            titleId="h-addons-link"
            icon="widgets"
            title={t("addons.title")}
            description={t("addons.planLink")}
            action={
              <Link href={addonsPath(app)} className={kit.quiet}>
                {t("addons.open")}
              </Link>
            }
          />
        </KitSettings>
      ) : null}

      {paid.length ? (
        <KitSection titleId="h-payments" title={t("license.payments")} flush>
          <KitList>
            {paid.map((p) => (
              <KitRow
                key={p.id}
                media={<KitThumb icon="receipt_long" size={40} />}
                title={
                  <>
                    {k(paymentWhat(p, planName(p.plan, effective)))} · <bdi dir="ltr">{formatAmount(p.amountCents, p.currency)}</bdi>
                  </>
                }
                meta={t("license.paidOn", { date: date(p.paidAt ?? p.createdAt) })}
                actions={
                  <>
                    <Link href={licensePath(app, `/receipts/${p.id}`)} className={kit.ghost}>
                      <Icon name="receipt_long" size={18} />
                      {t("license.receipt")}
                    </Link>
                    {/* 71 The receipt as a PDF. */}
                    <a href={`/dashboard/license/receipts/${p.id}/pdf`} download className={kit.ghost}>
                      <Icon name="download" size={18} />
                      {t("license.downloadPdf")}
                    </a>
                  </>
                }
              />
            ))}
          </KitList>
        </KitSection>
      ) : null}

      {plugin ? (
        <KitSection titleId="h-plugin" title={t("license.plugin")} help={richText(t("license.pluginUpdates"), tags)} helpLabel={t("studioPage.helpSection")}>
          {release ? (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-col gap-0.5">
                <span className="text-[15px] font-bold">{t("license.pluginVersion", { version: release.version })}</span>
                <span className="text-[13px] text-(--sp-muted)">{t("license.requires", { wp: release.requiresWp, php: release.requiresPhp, date: date(release.createdAt) })}</span>
              </div>
              {state === "active" ? (
                // A file download from an API route, not a page.
                // eslint-disable-next-line @next/next/no-html-link-for-pages
                <a href="/api/dashboard/plugin" className={`${btn.primary} h-11`}>
                  <Icon name="download" size={20} />
                  {t("license.downloadPlugin")}
                </a>
              ) : (
                <span className="text-sm text-(--sp-muted)">{t("license.needsActive")}</span>
              )}
            </div>
          ) : (
            <p className="m-0 text-[15px] text-(--sp-muted)">{t("license.pluginSoon")}</p>
          )}
        </KitSection>
      ) : null}
    </KitPage>
  );
}

/** 291.12 A renewal's line: when it is charged again, or until when the app keeps what it paid for. */
function renewalLine(state: RenewalState, { t, date, amount, provider }: { t: DashboardText["t"]; date: (d: Date) => string; amount: string; provider: string }): string {
  if (state.kind === "renews") return state.on ? t("license.renewsOn", { date: date(state.on), amount, provider }) : t("license.renewsEach", { amount, provider });
  if (state.kind === "failed") return state.payUrl ? t("license.pastDue", { provider }) : t("license.pastDueHere");
  if (state.kind === "stopping") return t("license.stopping", { provider });
  if (state.replaced) return t("license.stoppedReplaced");
  if (!state.until) return t("license.stoppedNoDate");
  return isLifetimeEnd(state.until) ? t("license.stoppedForLife") : t("license.stoppedUntil", { date: date(state.until) });
}

/** 291.12 Paying a renewal that failed: the gateway's own page, else our form for the same thing, else a message to us. */
function PayRenewal({ payUrl, path, whatsappUrl, t }: { payUrl: string | null; path: string | null; whatsappUrl: string; t: DashboardText["t"] }) {
  if (payUrl) {
    return (
      <a href={payUrl} className={kit.ghost} target="_blank" rel="noopener noreferrer">
        <Icon name="open_in_new" size={18} />
        {t("license.payNow")}
      </a>
    );
  }
  return path ? (
    <Link href={path} className={kit.ghost}>
      <Icon name="arrow_forward" size={18} />
      {t("license.payNow")}
    </Link>
  ) : (
    <a href={whatsappUrl} className={kit.ghost}>
      {t("license.askWhatsapp")}
    </a>
  );
}
