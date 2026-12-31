import type { Metadata } from "next";
import { clientSeesPayment } from "@/lib/agencies/seen";
import Link from "next/link";
import { cancelScheduledPlanAction } from "@/app/actions/billing";
import { releaseSiteAction } from "@/app/actions/dashboard";
import { CopyButton } from "@/components/copy-button";
import { Icon } from "@/components/icon";
import { SubmitButton } from "@/components/form";
import { pagesText } from "@/components/pages-text";
import { btn, formatDate, formatDateTime } from "@/components/ui";
import { KitCallout, KitFact, KitFacts, KitHeader, KitHero, KitList, KitNext, KitPage, KitRow, KitSection, KitSettingRow, KitSettings, KitStatus, KitThumb, kit } from "@/components/studio-page";
import { messagesFor } from "@/i18n";
import { richText } from "@/i18n/rich";
import { revealLicenseKey } from "@/lib/admin/clients";
import { requireClient } from "@/lib/auth/session";
import { getStore } from "@/lib/data";
import { dashboardText, type DashboardText } from "@/lib/dashboard-lang";
import { encryptionKey } from "@/lib/env";
import { latestRelease, yallaLmsCode } from "@/lib/license/service";
import { ACCOUNT_STATE_LABEL, appState } from "@/lib/license/status";
import { cleanLimitDefs, comparePlans, hasFeature, isPlan, lifetimeNoteOf, lowestPlanWith, planFamily, planFeaturesFor, planFitsSection, planName, planOffered, planPrice, plansInOrder, plansOfFamily, STUDIO_ONLY_FEATURES, type Plan, type PlanInfo } from "@/lib/plans";
import { planFamilyFor } from "@/lib/regular-editor";
import { isLifetimeEnd, isPeriodKey, nextCharge, paymentMonthsOf, periodOfMonths, periodUnit, type PeriodKey } from "@/lib/billing/periods";
import { packOffers, renewablePacks } from "@/lib/media/packs";
import { cardPlanOptions } from "@/lib/billing/card-plans";
import { chooserPeriods, chooserPrices, chooserWay, planLines } from "@/lib/billing/plan-choices";
import { currentPlanId, lifetimeLocked, paidPeriods, planChangeFor, planPaymentRefusal, scheduledIsPaid, scheduledPlan, type PlanChange } from "@/lib/billing/plan-change";
import { appPlan, effectivePlans } from "@/lib/entitlements";
import { getSwitches } from "@/lib/switches";
import { PlanChooser, type ChooserPlan, type ChooserWay } from "@/components/plan-chooser";
import { chosenPlan } from "@/lib/billing/chosen-plan";
import { COUPON_CODE, normalizeCouponCode } from "@/lib/billing/coupons";
import { CurrencyNote } from "@/components/plan-cards";
import { addonsPath, licensePath } from "@/lib/studio/section";
import { getPlans, platformSetting, yallappPlanAccounts } from "@/lib/settings/platform";
import type { PaymentAccount } from "@/lib/payments/provider";
import { nextChargeOf, renewsBy } from "@/lib/billing/subscriptions";
import { appTrial, planTrial, trialDaysLeft, trialHolds, trialOffered } from "@/lib/billing/trial";
import { appRenewals } from "@/lib/billing/plan-standing";
import { planRunsUntil, renewalPayPath, type RenewalState } from "@/lib/billing/renewal-rows";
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
import { BringBack, PayRenewal, PlanSubscription, SubscriptionActions, type PlanTrialView } from "./subscription";
import { PROVIDER_NAME } from "@/lib/payments/provider";
import { ourPages, supportContact } from "@/lib/agencies/current";
import { appLabel, licensePageName, usesPlugin } from "@/lib/app/label";
import { siteMatch, siteRunsLine } from "@/lib/app/site-match";

export async function generateMetadata(): Promise<Metadata> {
  const { app } = await requireClient("billing");
  return { title: (await dashboardText()).k(licensePageName(app)) };
}

export default async function LicensePage({ searchParams }: PageProps<"/dashboard/license">) {
  const { license, state, app, apps, client, licenses, user, staff } = await requireClient("billing");
  const text = await dashboardText();
  const { t, k, lang } = text;
  // 92.14 Whom this client asks, and our own pages: a white-labelled agency's client has its agency, and none.
  const support = await supportContact();
  const ours = await ourPages(lang);
  const date = (d: Date | null | undefined) => formatDate(d, lang);
  const { released, payment, plan: linkPlan, plan_change: planChange, period: linkPeriod, coupon: linkCoupon, sale: saleParam, reason: saleReason, renewal } = await searchParams;
  const store = await getStore();
  const now = new Date();
  // 299.18 The plan pressed on the website before signing up, its period and its offer's code: chosen already, until the account has a plan or a link asks for another.
  const before = license || licenses.length || linkPlan || linkPeriod || linkCoupon ? null : await chosenPlan(store, client.id, now);
  // 103R A Studio project is on a Studio plan, a regular app on a regular one: each sees its own family's plans and features. 323 Before the
  // first app, the plan waiting for it says which; without one, Studio's for an account that makes Studio projects only.
  const family = !app && license ? planFamily(license.plan) : await planFamilyFor(store, { client, app, apps });
  const beforeFits = before && planFitsSection(before.plan, family) ? before : null;
  const wanted = beforeFits?.plan ?? linkPlan;
  const wantedPeriod = beforeFits?.period ?? linkPeriod;
  const wantedCoupon = beforeFits?.coupon ?? linkCoupon;
  // 253 A code from an occasion's link ("Get the offer"), applied on the payment form; the server checks it again on payment.
  const couponFromLink = typeof wantedCoupon === "string" && COUPON_CODE.test(normalizeCouponCode(wantedCoupon)) ? normalizeCouponCode(wantedCoupon) : null;
  // 133 The period the client looks at on the plan cards (and starts the payment form on).
  const askedPeriod: PeriodKey | null = isPeriodKey(wantedPeriod) ? wantedPeriod : null;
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
  // 291.6 What renews on its own for this app (Stripe and PayPal subscriptions), with what each renews: 291.12 this client's own, until
  // the plan's or the add-on's own end. 298 The plan's own is at the top of the page, with how it goes on.
  const { rows: renewals, standing, back: own } = await appRenewals(store, { clientId: client.id, app, state, license, plan: currentId, now });
  // A plan paid before the account's first regular app waits for that app, and a Studio project doesn't take it (103R.3): its Plan page
  // says so, with what renews it, so that it can be cancelled from there.
  const waiting = app ? (licenses.find((l) => l.appId === null) ?? null) : null;
  const waitingId = waiting && appState(client, waiting, now) === "active" ? currentPlanId(waiting, now) : null;
  const early = waiting ? await appRenewals(store, { clientId: client.id, app: null, state: appState(client, waiting, now), license: waiting, plan: waitingId, now }) : null;
  const back = new Set([...own, ...(early?.back ?? [])]);
  const subscriptionItem = new Map(
    await Promise.all(
      [...renewals, ...(early?.rows ?? [])].map(async ({ subscription: s }) => {
        if (s.purpose === "plan") return [s.id, t(app && !s.appId ? "license.subscriptionWaiting" : "license.subscriptionPlan", { plan: planName(s.plan, effective) })] as const;
        const first = (await store.listPlanPayments({ id: s.firstPaymentId, deleted: "with", limit: 1 }))[0];
        return [s.id, first?.addon?.name ?? t("addons.title")] as const;
      }),
    ),
  );
  const planRow = "row" in standing ? standing.row : null;
  const planSubscription = planRow?.subscription ?? null;
  // The plan the app is on renews by itself; one that ended all the same (a charge that never came) is the client's to pay again.
  const ownPlanRow = planSubscription?.plan === currentId;
  const planRenews = state === "active" && standing.kind === "renews";
  // 320 The free trial this plan is in: what is charged first, when, and what waits for it.
  const itsTrial = (state === "active" || state === "expired") && license ? await appTrial(store, { id: app?.id ?? null, clientId: client.id }) : null;
  const freeTrial = state === "active" ? itsTrial : null;
  const held = freeTrial !== null && (await trialHolds(store, { id: app?.id ?? null, clientId: client.id }));
  const trial: PlanTrialView | null =
    freeTrial && planSubscription && planSubscription.firstPaymentId === freeTrial.payment.id
      ? { days: trialDaysLeft(freeTrial, now), cents: await nextChargeOf(store, planSubscription), held }
      : null;
  // 320.8 Over and never paid: the app stopped, and with a card that was declined that charge is there to pay.
  const trialEnded = state === "expired" && itsTrial !== null;
  const unpaid =
    trialEnded && standing.kind === "failed" && planSubscription && planSubscription.firstPaymentId === itsTrial.payment.id
      ? formatAmount(await nextChargeOf(store, planSubscription), planSubscription.currency)
      : null;
  const firstCharge = trial && planSubscription ? formatAmount(trial.cents, planSubscription.currency) : null;
  // Not one that a newer subscription or payment replaced: nothing of it is left to charge, or to do.
  const otherRenewals = [...renewals, ...(early?.rows ?? [])].filter((r) => r !== planRow && !(r.state.kind === "stopped" && r.state.replaced));
  // 52 This app's card payments, with their receipts (before the first app exists, the account's).
  const paid = (await store.listPlanPayments({ clientId: client.id, limit: 50 })).filter((p) => p.status === "paid" && clientSeesPayment(p) && p.appId === (app?.id ?? null)).slice(0, 20);
  // 13.3 What paying for each plan does: an upgrade starts today with the old days credited, a downgrade waits for the end of the period.
  // 133 For each period the plan offers (a lifetime one is "for life"). 291.12 The same numbers as the payment gives: the days
  // left at the price they were paid, and what a renewal on its own adds.
  const history = state === "active" && gateways.length && !locked && !viaAgency ? await paidPeriods(store, client.id, app?.id ?? null) : [];
  const changeFor = (info: PlanInfo, months: number, renews: boolean) => planChangeFor(license, info, months, plans, now, { renews, history });
  const noteOf = (change: PlanChange, months: number) => {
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
  // 51 The app's storage packs renew with the plan, for each plan's months; 52 shown in the client's currency, charged with the plan.
  const packs = app && yallappAccount ? await store.listStoragePacks(app.id) : [];
  const offers = packs.length ? packOffers((await platformSetting(store, "storagePacks"))?.value) : [];
  // 133 Each period but lifetime: a pack runs month by month.
  const storageWith = (provider: PaymentAccount["provider"], period: PeriodKey) => {
    return packs.length && period !== "lifetime" ? renewablePacks(packs, offers, { provider, view, months: paymentMonthsOf(period), now }) : null;
  };
  // 298 A plan that renews on its own isn't moved to a shorter period while it's paid for longer than that: every charge of it would come
  // on top of time paid already. It's chosen once what's paid ends.
  const paidUntil = planRenews && ownPlanRow ? planRunsUntil(license, currentId, now) : null;
  const waitFor = (id: Plan, period: PeriodKey) => {
    const months = paymentMonthsOf(period);
    const shorter = id === currentId && planSubscription !== null && months > 0 && months < planSubscription.months;
    return paidUntil && shorter && nextCharge(months, paidUntil, now).ahead ? t("license.shorterLater", { date: date(paidUntil), unit: k(periodUnit(period)) }) : null;
  };
  // 320 The days the account's first plan by Stripe starts with, for free; 0 once it had a plan or its trial.
  const offeredDays = gateways.some((g) => g.provider === "stripe") ? await trialOffered(store, client, "stripe") : 0;
  const trialClosed = offeredDays > 0 && !(await planTrial(store)).publishing;
  // 291.3 Each way to pay, with what it does and charges for each plan's period (dollars with Stripe and PayPal, pounds with Kashier), 298 and its next charge.
  const ways: ChooserWay[] = gateways
    .map((account) =>
      chooserWay(account.provider, payableWith(account), text, {
        plans,
        view,
        now,
        trial: offeredDays,
        trialClosed,
        appOffer: (id, period) => {
          const months = paymentMonthsOf(period);
          const change = changeFor(plans[id], months, renewsBy(account.provider, months));
          return {
            note: noteOf(change, months),
            noteOnce: noteOf(changeFor(plans[id], months, false), months),
            until: change.activeUntil,
            storage: storageWith(account.provider, period),
            wait: waitFor(id, period),
          };
        },
      }),
    )
    .filter((w) => Object.keys(w.offers).length);
  // The plans some way can pay, for the page's other parts (the header's button, the plan cards).
  const payable = plansOfFamily(family).filter((id) => ways.some((w) => Object.keys(w.offers).some((key) => key.startsWith(`${id}:`))));
  // 133 The plan cards in the team's order, each with its periods; the period switcher offers each period one of them has.
  const shownIds = plansInOrder(plansOfFamily(family), plans).filter((id) => planOffered(plans[id]) || id === currentId);
  // 298 The app's plan, renewed by Stripe or PayPal: nothing to pay for its own period, or its cancelled subscription to bring back. The
  // cards open on that period.
  const ownPeriod = planSubscription && ownPlanRow ? periodOfMonths(planSubscription.months) : null;
  const ownCard: ChooserPlan["own"] =
    planSubscription && ownPeriod && (planRenews || (standing.kind === "stopped" && back.has(planSubscription.id) && !staff))
      ? {
          period: ownPeriod,
          way: planSubscription.provider,
          text:
            standing.kind === "stopped"
              ? t(trial ? "trial.bringBackText" : "license.bringBackText", { date: date(planSubscription.currentPeriodEnd), amount: firstCharge ?? formatAmount(planSubscription.amountCents, planSubscription.currency) })
              : planRow?.state.kind === "renews" && planRow.state.on
                ? firstCharge
                  ? t("trial.card", { date: date(planRow.state.on), amount: firstCharge })
                  : t("license.ownRenews", { date: date(planRow.state.on) })
                : t("license.ownRenewsEach"),
          back: standing.kind === "stopped" ? planSubscription.id : null,
        }
      : null;
  const { periods, start: cardsPeriod } = chooserPeriods(
    shownIds.map((id) => plans[id]),
    view,
    askedPeriod ?? ownCard?.period ?? null,
  );
  // A plan asked for by the link that opened the page ("Upgrade", an occasion's offer, a renewal that failed).
  const asked = isPlan(wanted) && shownIds.includes(wanted) ? wanted : null;
  const siteWords = messagesFor(lang).plans;
  const cards: ChooserPlan[] = shownIds.map((id) => {
    const plan = effective[id];
    const isNext = scheduled?.plan === id;
    const isCurrent = id === currentId;
    const direction = currentId ? comparePlans(currentId, id, plans) : 1;
    const canPay = payable.includes(id);
    return {
      id,
      name: plan.name,
      // 133 The team's highlighted plan, with its own badge or "Most popular".
      badge: plan.featured ? plan.badge || siteWords.mostPopular : null,
      status: isCurrent ? { tone: "success", text: t("license.currentPlan") } : isNext ? { tone: "warn", text: t("license.from", { date: date(scheduled.at) }) } : null,
      lines: planLines(plan, text, limitDefs),
      prices: chooserPrices(plans[id], view, k),
      priceText: k(planPrice(plans[id], view).price),
      // 298 Renewed by hand only when nothing renews it: more time on a running plan extends it.
      label: isCurrent
        ? t(state === "active" ? "license.extendPlan" : "license.renewPlan", { plan: plan.name })
        : isNext
          ? t("license.payPlan", { plan: plan.name })
          : currentId && direction > 0
            ? t("license.upgradeTo", { plan: plan.name })
            : t("license.choose", { plan: plan.name }),
      lifetimeLabel: t("license.lifetimeChoose", { plan: plan.name }),
      quiet: isCurrent && state === "active",
      own: isCurrent ? ownCard : null,
      action:
        isCurrent || isNext
          ? canPay
            ? "pay"
            : "none"
          : state === "active" && direction < 0 && !locked
            ? // 291.12 Nor another lower plan while the next one is paid.
              nextPaid
              ? "none"
              : "atEnd"
            : "pay",
    };
  });
  const activation = license ? await store.getActivation(license.id) : null;
  const release = latestRelease(await store.listReleases());
  // Apps on the hosted API or their own API have no plugin: no website activation or plugin download to show,
  // and (75) no license key: only an app on WordPress uses it.
  const plugin = usesPlugin(app);
  const key = license && plugin ? revealLicenseKey(license, encryptionKey()) : null;
  // 237 Yalla LMS's code, when the plan or an add-on has it: the same license, by another name.
  // 320 Not during the plan's free trial: it opens with the first payment.
  const lmsCode = key && !held && currentPlan && hasFeature(currentPlan, "yalla_lms") ? yallaLmsCode(key) : null;
  const active = state === "active";
  // 30 What the site runs, as its plugin reports it.
  const site = activation && app ? siteMatch(app, activation) : null;
  const name = appLabel(app) === "Untitled app" ? k("Untitled app") : appLabel(app);
  const tags = {
    b: (chunk: string) => <strong className="text-ink-2">{chunk}</strong>,
    whatsapp: (chunk: string) => <a href={support.url}>{chunk}</a>,
  };
  const pricing = ours("/pricing");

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
          // 298 The first plan, or one that ended: a running one says at the top of its card what there is to do, if anything.
          payable.length && (state === "pending" || state === "expired") ? (
            <a href="#renew" className={kit.main}>
              <Icon name={state === "pending" ? "workspace_premium" : "sync"} size={20} />
              {state === "pending" ? t("license.choosePlan") : t("license.renewNow")}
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
          {trial && firstCharge && planRow?.state.kind === "renews" && planRow.state.on ? t("trial.started", { amount: firstCharge, date: date(planRow.state.on) }) : paidText}
        </KitCallout>
      ) : null}
      {payment === "failed" ? (
        <KitCallout tone="danger" icon="error" role="alert">
          {t("license.failed")}
        </KitCallout>
      ) : null}
      {/* 320 A second trial of the same account (another tab, another app): nothing was charged. */}
      {payment === "trial_used" ? (
        <KitCallout tone="warn" icon="info" role="alert">
          {t("trial.used")}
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
        // Its renewal isn't started again by keeping the plan: 298 the client brings the subscription back.
        <KitCallout tone="success" icon="check_circle" role="status">
          {t(standing.kind !== "stopped" ? "license.kept" : back.has(standing.row.subscription.id) ? "license.keptBringBack" : "license.keptNoRenewal", {
            app: name,
            plan: planName(currentId, effective),
            date: date(license?.expiresAt),
          })}
        </KitCallout>
      ) : null}
      {renewal === "stopped" ? (
        <KitCallout tone="success" icon="check_circle" role="status">
          {t(trial ? "trial.stopped" : "license.renewalStopped")}
        </KitCallout>
      ) : null}
      {renewal === "resumed" ? (
        <KitCallout tone="success" icon="check_circle" role="status">
          {t(trial ? "trial.resumed" : "license.renewalResumed")}
        </KitCallout>
      ) : null}
      {/* 320 "Start the plan now", during the free trial. */}
      {renewal === "start_started" ? (
        <KitCallout tone="success" icon="check_circle" role="status">
          {t("trial.startDone")}
        </KitCallout>
      ) : null}
      {renewal === "start_pending" ? (
        <KitCallout icon="schedule" role="status">
          {t("trial.startPending")}
        </KitCallout>
      ) : null}
      {renewal === "start_declined" || renewal === "start_over" || renewal === "start_changed" || renewal === "start_busy" ? (
        <KitCallout tone={renewal === "start_declined" ? "danger" : "warn"} icon="warning" role="alert">
          {t(renewal === "start_declined" ? "trial.startDeclined" : renewal === "start_over" ? "trial.startOver" : renewal === "start_changed" ? "trial.startChanged" : "trial.startBusy")}
        </KitCallout>
      ) : null}
      {renewal === "over" || renewal === "busy" ? (
        <KitCallout tone="warn" icon="warning" role="alert">
          {t(renewal === "over" ? "license.renewalOver" : "license.renewalBusy")}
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
        status={freeTrial ? <KitStatus tone="info">{t("trial.pill")}</KitStatus> : <KitStatus tone={stateTone}>{k(ACCOUNT_STATE_LABEL[state])}</KitStatus>}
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
          ) : unpaid ? undefined : trialEnded && payable.length ? (
            <KitNext icon="warning" tone="warn">
              {richText(t("trial.over", { date: date(license?.expiresAt) }), tags)}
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
          {/* 133 A lifetime plan never ends. 298 One that renews says when, and for how much: it runs a few days past that day. */}
          {planRenews && ownPlanRow && planSubscription && planRow?.state.kind === "renews" && planRow.state.on ? (
            <KitFact stacked label={t(trial ? "trial.firstCharge" : "license.renewsOnDay")}>
              {date(planRow.state.on)}
              <span className="mt-1 block text-[13px] font-normal text-(--sp-muted)">
                <bdi>
                  {firstCharge ??
                    t("license.perPeriod", {
                      price: formatAmount(planSubscription.amountCents, planSubscription.currency),
                      period: k(periodUnit(periodOfMonths(planSubscription.months) ?? "1")),
                    })}
                </bdi>
              </span>
            </KitFact>
          ) : (
            <KitFact stacked label={t("license.activeUntil")}>
              {isLifetimeEnd(license?.expiresAt) ? t("license.forLife") : date(license?.expiresAt)}
            </KitFact>
          )}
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
        {/* 92.6 A client of an agency pays the agency: only what Yallapp's own account still renews is shown here. Nor is renewing asked
            for while the app moves to another plan. */}
        {standing.kind === "once" && (viaAgency || scheduled) ? null : (
          <PlanSubscription
            standing={standing}
            item={planSubscription ? (subscriptionItem.get(planSubscription.id) ?? "") : ""}
            until={trial && freeTrial ? freeTrial.ends : (planRow?.until ?? null)}
            own={ownPlanRow}
            again={Boolean(planSubscription && back.has(planSubscription.id))}
            payPath={planSubscription ? renewalPayPath(app, planSubscription, { plans: payable, viaAgency: Boolean(viaAgency) }) : null}
            renewPath={currentId && payable.includes(currentId) ? licensePath(app, `?plan=${currentId}${planSubscription && ownPeriod ? `&period=${ownPeriod}` : ""}#renew`) : null}
            staff={Boolean(staff)}
            trial={trial}
            unpaid={unpaid}
            supportUrl={support.url}
            t={t}
            date={date}
          />
        )}
      </KitHero>

      {waiting && waitingId && apps.every((a) => a.section === "studio") ? (
        <KitCallout icon="schedule" role="status">
          {richText(
            isLifetimeEnd(waiting.expiresAt)
              ? t("license.waitingLife", { plan: planName(waitingId, effective) })
              : t("license.waiting", { plan: planName(waitingId, effective), date: date(waiting.expiresAt) }),
            { start: (chunk) => <Link href="/start?new=1">{chunk}</Link> },
          )}
        </KitCallout>
      ) : null}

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

      {locked ? (
        <KitCallout icon="diamond" role="status">
          {richText(t("license.lifetimeLocked"), tags)}
        </KitCallout>
      ) : null}

      {/* 296 The plans and paying for one, in one place: a plan's button goes to the payment page. */}
      {viaAgency ? null : (
        <PlanChooser
          key={`${asked ?? ""}:${askedPeriod ?? ""}:${couponFromLink ?? ""}`}
          appId={app?.id ?? null}
          appName={name}
          heading={{
            title: active ? t(planRenews && ownPlanRow ? "license.changeOnlyTitle" : "license.changeTitle") : currentId ? t("license.renewTitle") : t("license.chooseTitle"),
            text: active && ways.length ? (trial ? t("trial.changeText") : planRenews && ownPlanRow ? t("license.payRenews") : payText) : null,
            help: active && !trial ? t("license.changeActive") : null,
          }}
          plans={cards}
          periods={periods}
          start={cardsPeriod}
          ways={ways}
          chosen={asked}
          subscribed={standing.kind === "renews" || standing.kind === "failed"}
          initialCoupon={couponFromLink}
          about={siteWords.currencyAbout}
          currency={<CurrencyNote lang={lang} />}
          notice={
            nextPaid && client.status !== "suspended" ? (
              // 291.12 Paid already: nothing to pay by that day, and no "Keep". The current plan paid again goes before it.
              <div className="flex flex-col gap-0.5 rounded-2xl border border-line bg-sand px-4 py-3" data-next-paid={nextPaid.plan}>
                <span className="text-[15px]">{richText(t("license.movingTo", { plan: effective[nextPaid.plan].name, date: date(nextPaid.at) }), tags)}</span>
                <span className="text-[13px] text-muted">
                  {lifeNow ? t("license.movingToPaidLife") : t("license.movingToPaid", { date: date(license?.expiresAt) })}
                  {payable.some((id) => id === currentId) ? (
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
              <form action={cancelScheduledPlanAction} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-sand px-4 py-3">
                <input type="hidden" name="appId" value={app?.id ?? ""} />
                <span className="flex min-w-0 flex-[1_1_260px] flex-col gap-0.5">
                  <span className="text-[15px]">{richText(t("license.movingTo", { plan: effective[scheduled.plan].name, date: date(scheduled.at) }), tags)}</span>
                  {/* 291.12 Nobody pays it by itself: the license ends that day. */}
                  <span className="text-[13px] text-muted">
                    {richText(t("license.movingToUnpaid", { plan: effective[scheduled.plan].name }), {
                      pay: (chunk) => (payable.includes(scheduled.plan) ? <Link href={licensePath(app, `?plan=${scheduled.plan}#renew`)}>{chunk}</Link> : chunk),
                    })}
                  </span>
                </span>
                <SubmitButton variant="secondary" className="h-9 px-3 text-sm">
                  {t("license.keep", { plan: planName(currentId, effective) })}
                </SubmitButton>
              </form>
            ) : null
          }
          lifetimeNote={lifetimeNoteOf(extras, lang) ?? t("license.lifetimeNote")}
          // 103R The pricing page shows the regular plans only.
          compareHref={family === "regular" ? pricing : null}
          supportUrl={support.url}
        />
      )}

      {/* 291.6 What else renews on its own (add-ons; 298 the plan's is in the hero): when and for how much, cancelling it, bringing it
          back, and the card it's charged to (Stripe's own page). 291.12 A failed one is paid on Stripe's page, or on our own form when
          the gateway has none (PayPal). */}
      {otherRenewals.length ? (
        <KitSection id="renewals" titleId="h-renewals" title={t("license.renewalsTitle")} help={t("license.renewalsHelp")} helpLabel={t("studioPage.helpSection")} flush>
          <KitList>
            {otherRenewals.map(({ subscription: s, state: renews, until }) => (
              <KitRow
                key={s.id}
                data-renewal={renews.kind}
                media={<KitThumb icon="sync" size={40} />}
                title={<bdi>{subscriptionItem.get(s.id)}</bdi>}
                meta={renewalLine(renews, { t, date, amount: formatAmount(s.amountCents, s.currency), provider: PROVIDER_NAME[s.provider] })}
                actions={
                  renews.kind === "stopping" ? null : renews.kind === "stopped" ? (
                    back.has(s.id) && !staff ? (
                      <BringBack id={s.id} t={t} />
                    ) : null
                  ) : (
                    <>
                      {renews.kind === "failed" ? <PayRenewal payUrl={renews.payUrl} path={renewalPayPath(app, s, { plans: payable, viaAgency: Boolean(viaAgency) })} supportUrl={support.url} t={t} /> : null}
                      <SubscriptionActions subscription={s} item={subscriptionItem.get(s.id) ?? ""} until={until} back={back.has(s.id)} staff={Boolean(staff)} t={t} date={date} />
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
        <KitSection titleId="h-plugin" title={t("license.plugin")} help={pagesText(t("license.pluginUpdates"), { install: ours("/docs/wordpress-plugin"), activate: ours("/docs/wordpress-license") })} helpLabel={t("studioPage.helpSection")}>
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
  if (!state.until) return t("license.stoppedNoDate");
  return isLifetimeEnd(state.until) ? t("license.stoppedForLife") : t("license.stoppedUntil", { date: date(state.until) });
}
