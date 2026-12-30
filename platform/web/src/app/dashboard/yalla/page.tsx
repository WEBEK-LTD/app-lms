import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { Icon } from "@/components/icon";
import type { IconName } from "@/components/icon-names";
import { formatDate } from "@/components/ui";
import { KitCallout, KitHeader, KitList, KitPage, KitRow, KitSection, KitStatus, KitThumb, kit } from "@/components/studio-page";
import { requireClient } from "@/lib/auth/session";
import { priceView } from "@/lib/billing/display";
import { isLifetimeEnd } from "@/lib/billing/periods";
import { formatAmount } from "@/lib/billing/prices";
import { getStore } from "@/lib/data";
import { dashboardText } from "@/lib/dashboard-lang";
import { sumFor } from "@/lib/i18n/sums";
import { richText } from "@/i18n/rich";
import { licensePath } from "@/lib/studio/section";
import { effectivePlans } from "@/lib/entitlements";
import { encryptionKey } from "@/lib/env";
import { supportContact } from "@/lib/agencies/current";
import { appLabel } from "@/lib/app/label";
import { licenseState } from "@/lib/license/status";
import { needsBillingAddress, PROVIDER_NAME } from "@/lib/payments/provider";
import { yallappPlanAccount } from "@/lib/settings/platform";
import { paymentWhat } from "@/lib/billing/receipt";
import { accountYalla, licenseProducts, type YallaSource } from "@/lib/yalla/access";
import { yallaCatalog } from "@/lib/yalla/catalog";
import { maskYallaCode, releaseAllowance, sitesOfCode } from "@/lib/yalla/codes";
import { yallaOffer } from "@/lib/yalla/offer";
import { yallaItemOffer } from "@/lib/yalla/prices";
import { isYallaItem, productsOfItem, YALLA_PRODUCTS, type YallaBilling, type YallaCodeStatus, type YallaItem, type YallaProduct } from "@/lib/yalla/types";
import { releaseYallaSiteAction, setYallaRenewalAction } from "@/app/actions/yalla";
import { YallaBuyForm } from "./buy-form";
import { YallaCodeReveal } from "./code-reveal";
import { ConfirmSubmit } from "@/components/studio-market/confirm";

export async function generateMetadata(): Promise<Metadata> {
  await requireClient("billing");
  return { title: (await dashboardText()).t("yalla.title") };
}

const ITEM_ICON: Record<YallaItem, IconName> = { yalla_lms: "school", yalla_theme: "palette", yalla_exams: "quiz", bundle: "inventory_2" };
const ITEM_NAME = { yalla_lms: "yalla.lmsName", yalla_theme: "yalla.themeName", yalla_exams: "yalla.examsName", bundle: "yalla.bundleName" } as const;
const ITEM_TEXT = { yalla_lms: "yalla.lmsText", yalla_theme: "yalla.themeText", yalla_exams: "yalla.examsText", bundle: "yalla.bundleText" } as const;
const PERIOD = { year: "yalla.perYear", month: "yalla.perMonth", once: "yalla.once" } as const satisfies Record<YallaBilling, string>;
const BUY_TEXT = { year: "yalla.buyText", month: "yalla.buyTextMonth", once: "yalla.buyTextOnce" } as const satisfies Record<YallaBilling, string>;
const SOURCE = { plan: "yalla.sourcePlan", addon: "yalla.sourceAddon", purchase: "yalla.sourcePurchase" } as const satisfies Record<YallaSource, string>;

/**
 * 238 Dashboard › Yalla LMS & theme, 251 "Downloads and codes": our
 * WordPress plugins and theme, with or without a plan (an account without
 * an app or a plan opens it too). Each product with this account's price
 * (included in its plan, its plan's discount, or the list price) and its
 * period; the downloads of what the account has (a link signed for 5
 * minutes, for this account and file); its codes: its own (shown in full to
 * its owner only) with its sites and "Release site", and its apps' codes,
 * read from their licences; its receipts.
 */
export default async function YallaPage({ searchParams }: PageProps<"/dashboard/yalla">) {
  const context = await requireClient("billing");
  const support = await supportContact();
  const { client, licenses } = context;
  const text = await dashboardText();
  const { t, lang } = text;
  const query = await searchParams;
  const store = await getStore();
  const now = new Date();
  const [account, catalog, gateway, view, payments, plans] = await Promise.all([
    accountYalla(store, client, now),
    yallaCatalog(store),
    yallappPlanAccount(store, encryptionKey(), context.user),
    priceView(store, client),
    store.listPlanPayments({ clientId: client.id, status: "paid", limit: 50 }),
    effectivePlans(store),
  ]);
  const offer = yallaOffer(account, catalog.prices, view.display, view.egpPerUsd, { items: catalog.items, billing: catalog.billing, bundle: catalog.bundle });
  const money = (cents: number | null) => (cents === null ? "—" : formatAmount(cents, offer.currency));
  const productsOf = (item: YallaItem) => productsOfItem(item, catalog.bundle);
  const productNames = (products: readonly YallaProduct[]) => products.map((p) => t(ITEM_NAME[p])).join(" · ");
  const forGood = (p: YallaProduct) => Boolean(account.owned[p] && isLifetimeEnd(account.owned[p]!.activeUntil));
  // The products this page is about: those on sale, and any the account has or had.
  const shownProducts = YALLA_PRODUCTS.filter((p) => catalog.items.includes(p) || account.included[p] || account.held.includes(p) || account.entitlements.some((e) => e.product === p));
  const includedAll = shownProducts.every((p) => account.included[p]);
  // 320 What the plan includes and its free trial holds isn't sold either: it opens with the plan's first payment.
  const waits = (item: YallaItem) => productsOf(item).some((p) => account.held.includes(p));
  const sellable = offer.items.filter((i) => !waits(i.item) && !productsOf(i.item).some((p) => account.included[p]));
  const ownsAny = YALLA_PRODUCTS.some((p) => account.owned[p] || account.entitlements.some((e) => e.product === p));
  // 92.6b A client under an active agency buys Yalla LMS from its agency, at its prices (its plan page), never from Yallapp.
  const viaAgency = client.agencyId ? await store.getAgency(client.agencyId).then((a) => (a?.status === "active" ? a : null)) : null;
  const buyHref = (item: YallaItem) => (viaAgency ? "/dashboard/license#agency-pay" : `/dashboard/yalla?buy=${item}#buy`);
  const buying = !viaAgency && typeof query.buy === "string" && isYallaItem(query.buy) ? (sellable.find((i) => i.item === query.buy && !productsOf(i.item).every(forGood)) ?? null) : null;
  const checkoutOffer = buying && gateway ? yallaItemOffer(catalog.prices[buying.item], buying.discountPercent, view.display, gateway.provider, view.egpPerUsd) : null;
  const renewingEnd = buying
    ? productsOf(buying.item)
        .map((p) => account.owned[p]?.activeUntil)
        .filter((d): d is Date => Boolean(d))
        .sort((a, b) => a.getTime() - b.getTime())[0]
    : undefined;
  const code = account.code;
  const allowance = code ? releaseAllowance(code, now) : null;
  const sites = code ? sitesOfCode(await store.listYallaCodeSites(code.id)) : [];
  const held = YALLA_PRODUCTS.filter((p) => account.owned[p] || account.included[p]);
  const maxSites = Math.max(1, ...held.map((p) => catalog.sites[p]));
  const yallaPayments = payments.filter((p) => p.purpose === "yalla");
  const owner = !context.member && !context.staff;
  const releaseUntil = typeof query.until === "string" && /^\d{4}-\d{2}-\d{2}$/.test(query.until) ? new Date(`${query.until}T00:00:00Z`) : null;
  // 251 The apps' codes (their licence keys by another name), read from the licences: what each has, where it works.
  const appCodes = await Promise.all(
    licenses.map(async (license) => {
      const [{ included: own, held: closed }, activation] = await Promise.all([licenseProducts(store, client, license, plans, now, catalog.setting), store.getActivation(license.id)]);
      const app = context.apps.find((a) => a.id === license.appId) ?? null;
      const products = YALLA_PRODUCTS.filter((p) => own[p] || account.owned[p]);
      const sources = [...new Set(products.map((p): YallaSource => own[p]?.source ?? "purchase"))];
      return { license, app, activation, products, sources, closed: closed.length > 0 && !products.length, state: licenseState(client, license, now) };
    }),
  );

  const priceLine = (i: (typeof offer.items)[number]) => (
    <span className="mt-1.5 flex flex-wrap items-center gap-2">
      {i.discountPercent > 0 && i.listCents !== i.finalCents ? (
        <s className="text-[13px] text-(--sp-muted)">
          <bdi dir="ltr">{money(i.listCents)}</bdi>
        </s>
      ) : null}
      <span className="rounded-lg bg-(--sp-soft) px-2 py-0.5 text-[12.5px] font-semibold text-(--sp-ink)">{t(PERIOD[i.billing], { price: `⁦${money(i.finalCents)}⁩` })}</span>
      {i.discountPercent > 0 ? <KitStatus tone="info">{t("yalla.discount", { percent: text.num(i.discountPercent) })}</KitStatus> : null}
    </span>
  );

  const productRow = (p: YallaProduct) => {
    const included = account.included[p];
    const ent = account.entitlements.find((e) => e.product === p) ?? null;
    if (!included && !ent) return null;
    const running = Boolean(included) || Boolean(ent && ent.activeUntil > now);
    const lifetime = Boolean(ent && isLifetimeEnd(ent.activeUntil));
    const meta = included
      ? t("yalla.included")
      : lifetime
        ? t("yalla.ownedForGood")
        : ent!.activeUntil <= now
          ? t("yalla.ended", { date: formatDate(ent!.activeUntil, lang) })
          : ent!.renew
            ? t("yalla.owned", { date: formatDate(ent!.activeUntil, lang) })
            : t("yalla.renewOff", { date: formatDate(ent!.activeUntil, lang) });
    const renewable = !included && ent !== null && !lifetime && catalog.items.includes(p);
    return (
      <KitRow
        key={p}
        data-yalla-owned={p}
        media={<KitThumb icon={ITEM_ICON[p]} />}
        title={t(ITEM_NAME[p])}
        meta={meta}
        aside={<KitStatus tone={running ? "success" : "neutral"}>{running ? t("addons.active") : t("addons.inactive")}</KitStatus>}
        actions={
          renewable ? (
            <span className="flex flex-wrap gap-2">
              <Link href={buyHref(p)} className={kit.row}>
                <Icon name="history" size={16} />
                {t("yalla.renew")}
              </Link>
              {ent.activeUntil > now ? (
                <form action={setYallaRenewalAction}>
                  <input type="hidden" name="product" value={p} />
                  <input type="hidden" name="renew" value={ent.renew ? "0" : "1"} />
                  <button type="submit" className={kit.row}>
                    {ent.renew ? t("yalla.cancel") : t("yalla.resume")}
                  </button>
                </form>
              ) : null}
            </span>
          ) : null
        }
      />
    );
  };
  const rows = shownProducts.map(productRow).filter(Boolean);

  const codeFacts = (facts: [string, ReactNode][]) => (
    <dl className="m-0 grid gap-x-6 gap-y-2 [grid-template-columns:repeat(auto-fit,minmax(min(150px,100%),1fr))]">
      {facts.map(([label, value]) => (
        <div key={label} className="flex min-w-0 flex-col gap-0.5">
          <dt className="text-[12.5px] font-semibold text-(--sp-muted)">{label}</dt>
          <dd className="m-0 text-[14px] font-semibold break-words text-(--sp-ink)">{value}</dd>
        </div>
      ))}
    </dl>
  );
  const ownUntil = (() => {
    const ends = held.map((p) => account.included[p]?.until ?? account.owned[p]!.activeUntil);
    if (!ends.length) return t("yalla.noProducts");
    const dated = ends.filter((d) => !isLifetimeEnd(d)).sort((a, b) => a.getTime() - b.getTime());
    return dated.length ? formatDate(dated[0]!, lang) : t("yalla.forGood");
  })();
  const ownSources = [...new Set(held.map((p): YallaSource => account.included[p]?.source ?? "purchase"))];
  const codeStatus = (status: YallaCodeStatus) => (
    <KitStatus tone={status === "active" ? "success" : "danger"}>{status === "active" ? t("yalla.statusActive") : status === "suspended" ? t("yalla.statusSuspended") : t("yalla.statusRevoked")}</KitStatus>
  );
  const shownOffers = offer.items.filter((i) => i.item !== "bundle" || sellable.some((s) => s.item === "bundle"));

  return (
    <KitPage>
      <KitHeader icon="download" title={t("yalla.title")} description={t("yalla.description")} help={t("yalla.help")} helpLabel={t("studioPage.help")} />
      {query.payment === "paid" ? (
        <KitCallout tone="success" icon="check_circle" role="status">
          {t("yalla.paid")}
        </KitCallout>
      ) : null}
      {query.payment === "failed" ? (
        <KitCallout tone="danger" icon="error" role="alert">
          {t("license.failed")}
        </KitCallout>
      ) : null}
      {query.payment === "pending" ? (
        <KitCallout icon="schedule" role="status">
          {t("license.pendingPayment")}
        </KitCallout>
      ) : null}
      {query.release === "done" ? (
        <KitCallout tone="success" icon="check_circle" role="status">
          {t("yalla.released")}
        </KitCallout>
      ) : null}
      {query.release === "limit" && releaseUntil ? (
        <KitCallout tone="warn" icon="event_busy" role="alert">
          {t("yalla.releaseLimit", { date: formatDate(releaseUntil, lang) })}
        </KitCallout>
      ) : null}
      {query.renewal === "off" ? (
        <KitCallout icon="check_circle" role="status">
          {t("yalla.cancelled")}
        </KitCallout>
      ) : null}
      {query.renewal === "on" ? (
        <KitCallout tone="success" icon="check_circle" role="status">
          {t("yalla.resumed")}
        </KitCallout>
      ) : null}
      {query.download === "expired" || query.download === "failed" || query.download === "limit" ? (
        <KitCallout tone="warn" icon="error" role="alert">
          {query.download === "expired" ? t("yalla.downloadExpired") : query.download === "limit" ? t("yalla.downloadLimit") : t("yalla.downloadFailed")}
        </KitCallout>
      ) : null}
      {/* 320 The plan includes them, and its free trial holds them. */}
      {account.held.length ? (
        <div data-trial-hold="yalla">
          <KitCallout icon="lock" role="status">
            {richText(t("trial.yalla", { products: productNames(account.held) }), { plan: (chunk) => <Link href={licensePath(context.app, "#subscription")}>{chunk}</Link> })}
          </KitCallout>
        </div>
      ) : null}
      {!account.activePlan && !includedAll && !ownsAny && !viaAgency ? <KitCallout icon="info">{t("yalla.planless")}</KitCallout> : null}
      {viaAgency && !includedAll ? (
        <KitCallout
          icon="storefront"
          role="status"
          action={
            <Link href="/dashboard/license#agency-pay" className={kit.quiet}>
              {t("agency.clientBuyThrough", { agency: viaAgency.name })}
            </Link>
          }
        >
          {t("agency.clientExtrasThrough", { agency: viaAgency.name })}
        </KitCallout>
      ) : null}

      {buying ? (
        <KitSection
          id="buy"
          titleId="h-buy"
          title={renewingEnd ? t("yalla.renewTitle", { item: t(ITEM_NAME[buying.item]) }) : t("yalla.buyTitle", { item: t(ITEM_NAME[buying.item]) })}
          description={renewingEnd && buying.billing !== "once" ? t("yalla.renewText", { date: formatDate(renewingEnd, lang) }) : t(BUY_TEXT[buying.billing])}
        >
          {checkoutOffer ? (
            <YallaBuyForm
              item={buying.item}
              price={formatAmount(checkoutOffer.shown.cents, checkoutOffer.shown.currency)}
              charge={checkoutOffer.line ? text.k(checkoutOffer.line) : null}
              provider={PROVIDER_NAME[gateway?.provider ?? "stripe"]}
              needsAddress={needsBillingAddress(gateway?.provider ?? "stripe")}
            />
          ) : (
            <p className="m-0 text-sm text-(--sp-muted)">
              {t("yalla.noPrice")}{" "}
              <a href={support.url} className="font-semibold underline">
                {support.by === "email" ? support.email : "WhatsApp"}
              </a>
            </p>
          )}
        </KitSection>
      ) : null}

      {includedAll ? (
        <KitCallout tone="success" icon="verified" title={t("yalla.includedAllTitle")}>
          {t("yalla.includedAllText")}
        </KitCallout>
      ) : shownOffers.length ? (
        <KitSection titleId="h-offers" title={t("yalla.offers")} description={t("yalla.offersText")} flush>
          <KitList>
            {shownOffers.map((i) => {
              const products = productsOf(i.item);
              const ownedAll = products.every((p) => account.owned[p]);
              const lifetime = products.every(forGood);
              return (
                <KitRow
                  key={i.item}
                  data-yalla-item={i.item}
                  media={<KitThumb icon={ITEM_ICON[i.item]} />}
                  title={t(ITEM_NAME[i.item])}
                  meta={
                    <>
                      <span className="block">{i.item === "bundle" ? t("yalla.bundleOf", { items: productNames(products) }) : t(ITEM_TEXT[i.item])}</span>
                      {i.included || lifetime || viaAgency || waits(i.item) ? null : priceLine(i)}
                    </>
                  }
                  aside={
                    i.included ? (
                      <KitStatus tone="success" icon="verified">
                        {t("yalla.included")}
                      </KitStatus>
                    ) : lifetime ? (
                      <KitStatus tone="success">{t("yalla.ownedForGood")}</KitStatus>
                    ) : waits(i.item) ? (
                      <KitStatus tone="info">{t("trial.opensLater")}</KitStatus>
                    ) : null
                  }
                  actions={
                    i.included || lifetime || waits(i.item) ? null : (
                      <Link href={buyHref(i.item)} className={kit.row}>
                        {ownedAll ? t("yalla.renew") : t("yalla.buy")}
                      </Link>
                    )
                  }
                />
              );
            })}
          </KitList>
        </KitSection>
      ) : null}

      {rows.length ? (
        <KitSection titleId="h-yours" title={t("yalla.yours")} flush>
          <KitList>{rows}</KitList>
        </KitSection>
      ) : null}

      <KitSection titleId="h-downloads" title={t("yalla.downloadsTitle")} description={t("yalla.downloadsText")} flush>
        {held.length ? (
          <KitList>
            {held.map((p) => {
              const release = catalog.latest[p];
              return (
                <KitRow
                  key={p}
                  data-yalla-download={p}
                  media={<KitThumb icon={ITEM_ICON[p]} />}
                  title={t(ITEM_NAME[p])}
                  meta={
                    release ? (
                      <>
                        <span className="block">{t("yalla.releasedOn", { version: release.version, date: formatDate(release.createdAt, lang) })}</span>
                        {release.changelog.trim() ? (
                          <details className="mt-1">
                            <summary className="cursor-pointer font-semibold">{t("yalla.changelog")}</summary>
                            <p dir="ltr" className="m-0 mt-1 text-[13px] whitespace-pre-wrap">
                              {release.changelog.slice(0, 2000)}
                            </p>
                          </details>
                        ) : null}
                      </>
                    ) : (
                      t("yalla.noRelease")
                    )
                  }
                  actions={
                    release ? (
                      <a href={`/api/dashboard/yalla/link?product=${p}`} className={kit.row} rel="nofollow">
                        <Icon name="download" size={16} />
                        {t("yalla.download", { version: release.version })}
                      </a>
                    ) : null
                  }
                />
              );
            })}
          </KitList>
        ) : (
          <p className="m-0 px-5 pb-5 text-sm text-(--sp-muted)">{t("yalla.noDownloads")}</p>
        )}
      </KitSection>

      <KitSection titleId="h-code" title={t("yalla.codeTitle")} description={t("yalla.codeText")}>
        {code ? (
          <div data-yalla-own-code="" className="flex flex-col gap-4">
            <h3 className="m-0 text-[14.5px] font-bold text-(--sp-ink)">{t("yalla.ownCode")}</h3>
            {code.status === "suspended" ? (
              <KitCallout tone="danger" icon="error" role="alert">
                {t("yalla.suspended")}
              </KitCallout>
            ) : null}
            <YallaCodeReveal masked={maskYallaCode(code.codeLast4)} canReveal={owner && code.status === "active"} />
            {owner ? null : <span className="text-[13px] text-(--sp-muted)">{t("yalla.ownerOnly")}</span>}
            {codeFacts([
              [t("yalla.products"), held.length ? productNames(held) : t("yalla.noProducts")],
              [t("yalla.until"), ownUntil],
              [t("yalla.source"), ownSources.length ? ownSources.map((s) => t(SOURCE[s])).join(" · ") : "—"],
              [t("yalla.status"), codeStatus(code.status)],
            ])}
            <div data-yalla-site="" className="flex flex-col gap-2 rounded-xl border border-(--sp-line) px-4 py-3">
              <span className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="text-[13px] font-semibold text-(--sp-muted)">{t("yalla.sites")}</span>
                <span className="text-[13px] text-(--sp-muted)">{t("yalla.sitesUsed", { used: text.num(sites.length), max: text.num(maxSites) })}</span>
              </span>
              {sites.length ? (
                <ul className="m-0 flex list-none flex-col gap-2 p-0">
                  {sites.map((s) => (
                    <li key={s.siteUrl} data-yalla-site-row={s.siteUrl} className="flex flex-wrap items-center justify-between gap-3 border-t border-(--sp-line) pt-2 first:border-t-0 first:pt-0">
                      <span className="flex min-w-0 flex-col gap-0.5">
                        <bdi dir="ltr" className="text-[15px] font-semibold break-all">
                          {s.siteUrl}
                        </bdi>
                        <span className="text-[13px] text-(--sp-muted)">{t("yalla.siteProducts", { products: productNames(s.products), date: formatDate(s.boundAt, lang) })}</span>
                      </span>
                      {allowance && allowance.left > 0 && code.status === "active" ? (
                        <form action={releaseYallaSiteAction}>
                          <input type="hidden" name="site" value={s.siteUrl} />
                          <ConfirmSubmit className={kit.row} confirm={t("yalla.releaseConfirm", { site: s.siteUrl })}>
                            <Icon name="link_off" size={16} />
                            {t("yalla.release")}
                          </ConfirmSubmit>
                        </form>
                      ) : null}
                    </li>
                  ))}
                </ul>
              ) : (
                <span className="text-[15px]">{t("yalla.siteNone")}</span>
              )}
              {allowance ? (
                <span className="text-[13px] text-(--sp-muted)">
                  {allowance.left > 0 ? t("yalla.releasesLeft", { left: text.num(allowance.left) }) : t("yalla.releaseNone", { date: formatDate(allowance.nextAt!, lang) })}
                </span>
              ) : null}
            </div>
          </div>
        ) : null}
        {appCodes.map(({ license, app, activation, products, sources, closed, state }) => {
          // A plan given before the account's first app: its licence's code, for the app to come.
          const name = app ? appLabel(app) : (plans[license.plan]?.name ?? license.plan);
          return (
            <div key={license.id} data-yalla-app-code-row={license.id} className="flex flex-col gap-3 border-t border-(--sp-line) pt-4 first:border-t-0 first:pt-0">
              <h3 className="m-0 text-[14.5px] font-bold text-(--sp-ink)">{app ? t("yalla.appCodeOf", { app: name }) : t("yalla.planCodeOf", { plan: name })}</h3>
              <YallaCodeReveal masked={maskYallaCode(license.keyLast4)} canReveal={owner && !closed} license={license.id} />
              {closed ? <span className="text-[13px] text-(--sp-muted)">{t("trial.opensLater")}</span> : null}
              {codeFacts([
                [t("yalla.products"), products.length ? productNames(products) : t("yalla.noProducts")],
                [t("yalla.until"), isLifetimeEnd(license.expiresAt) ? t("yalla.forGood") : formatDate(license.expiresAt, lang)],
                [t("yalla.source"), sources.length ? sources.map((s) => t(SOURCE[s])).join(" · ") : "—"],
                [
                  t("yalla.status"),
                  <KitStatus key="status" tone={state === "active" ? "success" : "neutral"}>
                    {state === "active" ? t("yalla.statusActive") : t("yalla.statusEnded")}
                  </KitStatus>,
                ],
              ])}
              <span className="text-[13px] text-(--sp-muted)">
                {!app ? t("yalla.planCodeSite") : activation ? t("yalla.appCodeSite", { app: name, site: activation.siteUrl }) : t("yalla.appCodeNoSite", { app: name })}{" "}
                <Link href="/dashboard/license" className="font-semibold underline">
                  {t("yalla.licensePage")}
                </Link>
              </span>
            </div>
          );
        })}
        {!code && !appCodes.length ? <p className="m-0 text-sm text-(--sp-muted)">{t("yalla.noCode")}</p> : null}
      </KitSection>

      {yallaPayments.length ? (
        <KitSection titleId="h-receipts" title={t("yalla.receipts")} flush>
          <KitList>
            {yallaPayments.map((p) => (
              <KitRow
                key={p.id}
                href={`/dashboard/license/receipts/${p.id}`}
                media={<KitThumb icon="receipt_long" />}
                title={paymentWhat(p, "")}
                meta={`${formatDate(p.paidAt ?? p.createdAt, lang)} · ${sumFor(lang, formatAmount(p.amountCents, p.currency))}`}
              />
            ))}
          </KitList>
        </KitSection>
      ) : null}
    </KitPage>
  );
}
