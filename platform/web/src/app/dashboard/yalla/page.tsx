import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/icon";
import type { IconName } from "@/components/icon-names";
import { formatDate } from "@/components/ui";
import { KitCallout, KitHeader, KitList, KitPage, KitRow, KitSection, KitStatus, KitThumb, kit } from "@/components/studio-page";
import { requireClient } from "@/lib/auth/session";
import { priceView } from "@/lib/billing/display";
import { formatAmount } from "@/lib/billing/prices";
import { getStore } from "@/lib/data";
import { dashboardText } from "@/lib/dashboard-lang";
import { encryptionKey } from "@/lib/env";
import { getVisitorContact } from "@/lib/contact";
import { PROVIDER_NAME } from "@/lib/payments/provider";
import { platformSetting, yallappPlanAccount } from "@/lib/settings/platform";
import { paymentWhat } from "@/lib/billing/receipt";
import { accountYalla } from "@/lib/yalla/access";
import { maskYallaCode, releaseAllowance } from "@/lib/yalla/codes";
import { yallaOffer } from "@/lib/yalla/offer";
import { yallaItemOffer, yallaPricesOf } from "@/lib/yalla/prices";
import { isYallaItem, productsOfItem, YALLA_PRODUCTS, type YallaItem, type YallaProduct } from "@/lib/yalla/types";
import { releaseYallaSiteAction, setYallaRenewalAction } from "@/app/actions/yalla";
import { YallaBuyForm } from "./buy-form";
import { YallaCodeReveal } from "./code-reveal";
import { ConfirmSubmit } from "@/components/studio-market/confirm";

export async function generateMetadata(): Promise<Metadata> {
  await requireClient("billing");
  return { title: (await dashboardText()).t("yalla.title") };
}

const ITEM_ICON: Record<YallaItem, IconName> = { yalla_lms: "school", yalla_theme: "palette", bundle: "inventory_2" };
const ITEM_NAME = { yalla_lms: "yalla.lmsName", yalla_theme: "yalla.themeName", bundle: "yalla.bundleName" } as const;
const ITEM_TEXT = { yalla_lms: "yalla.lmsText", yalla_theme: "yalla.themeText", bundle: "yalla.bundleText" } as const;

/**
 * 238 Dashboard › Yalla LMS & theme: our WordPress plugin, our theme, or
 * both, a year at a time, by card. Also for an account without a plan
 * (the only dashboard page it opens, with its receipts). The account's
 * code (shown to its owner only), the site it's on and "Release site";
 * what the account has, until when, and its renewal; the offers with the
 * plan's discount. A plan with both shows only that it includes them.
 */
export default async function YallaPage({ searchParams }: PageProps<"/dashboard/yalla">) {
  const contact = await getVisitorContact();
  const context = await requireClient("billing");
  const { client, licenses } = context;
  const text = await dashboardText();
  const { t, lang } = text;
  const query = await searchParams;
  const store = await getStore();
  const now = new Date();
  const [account, prices, gateway, view, payments] = await Promise.all([
    accountYalla(store, client, now),
    platformSetting(store, "yallaProducts"),
    yallappPlanAccount(store, encryptionKey()),
    priceView(store, client),
    store.listPlanPayments({ clientId: client.id, status: "paid", limit: 50 }),
  ]);
  const list = yallaPricesOf(prices?.value);
  const offer = yallaOffer(account, list, view.display, view.egpPerUsd);
  const money = (cents: number | null) => (cents === null ? "—" : formatAmount(cents, offer.currency));
  const includedAll = YALLA_PRODUCTS.every((p) => account.included[p]);
  const sellable = offer.items.filter((i) => !productsOfItem(i.item).some((p) => account.included[p]));
  // What the account has already is renewed from "What you have"; the offers are what it can add.
  const offered = sellable.filter((i) => !productsOfItem(i.item).every((p) => account.owned[p]));
  const ownsAny = YALLA_PRODUCTS.some((p) => account.owned[p] || account.entitlements.some((e) => e.product === p));
  const buying = typeof query.buy === "string" && isYallaItem(query.buy) ? (sellable.find((i) => i.item === query.buy) ?? null) : null;
  const checkoutOffer = buying && gateway ? yallaItemOffer(list[buying.item], buying.discountPercent, view.display, gateway.provider, view.egpPerUsd) : null;
  const renewingEnd = buying
    ? productsOfItem(buying.item)
        .map((p) => account.owned[p]?.activeUntil)
        .filter((d): d is Date => Boolean(d))
        .sort((a, b) => a.getTime() - b.getTime())[0]
    : undefined;
  const code = account.code;
  const appLicense = licenses.find((l) => l.appId) ?? licenses[0] ?? null;
  const allowance = code ? releaseAllowance(code, now) : null;
  const yallaPayments = payments.filter((p) => p.purpose === "yalla");
  const owner = !context.member && !context.staff;
  const releaseUntil = typeof query.until === "string" && /^\d{4}-\d{2}-\d{2}$/.test(query.until) ? new Date(`${query.until}T00:00:00Z`) : null;
  const productRow = (p: YallaProduct) => {
    const included = account.included[p];
    const ent = account.entitlements.find((e) => e.product === p) ?? null;
    if (!included && !ent) return null;
    const running = Boolean(included) || Boolean(ent && ent.activeUntil > now);
    const meta = included
      ? t("yalla.included")
      : ent!.activeUntil <= now
        ? t("yalla.ended", { date: formatDate(ent!.activeUntil, lang) })
        : ent!.renew
          ? t("yalla.owned", { date: formatDate(ent!.activeUntil, lang) })
          : t("yalla.renewOff", { date: formatDate(ent!.activeUntil, lang) });
    return (
      <KitRow
        key={p}
        data-yalla-owned={p}
        media={<KitThumb icon={ITEM_ICON[p]} />}
        title={t(ITEM_NAME[p])}
        meta={meta}
        aside={<KitStatus tone={running ? "success" : "neutral"}>{running ? t("addons.active") : t("addons.inactive")}</KitStatus>}
        actions={
          !included && ent ? (
            <span className="flex flex-wrap gap-2">
              <Link href={`/dashboard/yalla?buy=${p}#buy`} className={kit.row}>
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
  const rows = YALLA_PRODUCTS.map(productRow).filter(Boolean);

  return (
    <KitPage>
      <KitHeader icon="school" title={t("yalla.title")} description={t("yalla.description")} help={t("yalla.help")} helpLabel={t("studioPage.help")} />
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
      {!account.activePlan && !includedAll && !ownsAny ? <KitCallout icon="info">{t("yalla.planless")}</KitCallout> : null}

      {buying ? (
        <KitSection
          id="buy"
          titleId="h-buy"
          title={renewingEnd ? t("yalla.renewTitle", { item: t(ITEM_NAME[buying.item]) }) : t("yalla.buyTitle", { item: t(ITEM_NAME[buying.item]) })}
          description={renewingEnd ? t("yalla.renewText", { date: formatDate(renewingEnd, lang) }) : t("yalla.buyText")}
        >
          {checkoutOffer ? (
            <YallaBuyForm item={buying.item} price={formatAmount(checkoutOffer.shown.cents, checkoutOffer.shown.currency)} charge={checkoutOffer.line ? text.k(checkoutOffer.line) : null} provider={gateway ? PROVIDER_NAME[gateway.provider] : "Kashier"} />
          ) : (
            <p className="m-0 text-sm text-(--sp-muted)">
              {t("yalla.noPrice")}{" "}
              <a href={contact.whatsappUrl} className="font-semibold underline">
                WhatsApp
              </a>
            </p>
          )}
        </KitSection>
      ) : null}

      <KitSection titleId="h-code" title={t("yalla.codeTitle")} description={t("yalla.codeText")}>
        {code ? (
          <div className="flex flex-col gap-4">
            {code.status === "suspended" ? (
              <KitCallout tone="danger" icon="error" role="alert">
                {t("yalla.suspended")}
              </KitCallout>
            ) : null}
            <YallaCodeReveal masked={maskYallaCode(code.codeLast4)} canReveal={owner && code.status === "active"} />
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-(--sp-line) px-4 py-3">
              <span className="flex min-w-0 flex-col gap-0.5">
                <span className="text-[13px] font-semibold text-(--sp-muted)">{t("yalla.site")}</span>
                <span data-yalla-site="" className="text-[15px]">
                  {code.siteUrl ? t("yalla.siteOn", { site: code.siteUrl, date: formatDate(code.siteBoundAt ?? code.updatedAt, lang) }) : t("yalla.siteNone")}
                </span>
                {allowance ? (
                  <span className="text-[13px] text-(--sp-muted)">
                    {allowance.left > 0 ? t("yalla.releasesLeft", { left: text.num(allowance.left) }) : t("yalla.releaseNone", { date: formatDate(allowance.nextAt!, lang) })}
                  </span>
                ) : null}
              </span>
              {code.siteUrl && allowance && allowance.left > 0 ? (
                <form action={releaseYallaSiteAction}>
                  <input type="hidden" name="site" value={code.siteUrl} />
                  <ConfirmSubmit className={kit.row} confirm={t("yalla.releaseConfirm", { site: code.siteUrl })}>
                    <Icon name="link_off" size={16} />
                    {t("yalla.release")}
                  </ConfirmSubmit>
                </form>
              ) : null}
            </div>
          </div>
        ) : appLicense ? (
          <div className="flex flex-col gap-2">
            <code dir="ltr" className="w-fit rounded-lg bg-(--sp-soft) px-3 py-2 font-mono text-[15px] font-semibold text-(--sp-ink)">
              {maskYallaCode(appLicense.keyLast4)}
            </code>
            <span className="text-[14px] text-(--sp-muted)">
              {t("yalla.appCode")}{" "}
              <Link href="/dashboard/license" className="font-semibold underline">
                {t("yalla.licensePage")}
              </Link>
            </span>
          </div>
        ) : (
          <p className="m-0 text-sm text-(--sp-muted)">{t("yalla.noCode")}</p>
        )}
      </KitSection>

      {rows.length ? (
        <KitSection titleId="h-yours" title={t("yalla.yours")} flush>
          <KitList>{rows}</KitList>
        </KitSection>
      ) : null}

      {includedAll ? (
        <KitCallout tone="success" icon="verified" title={t("yalla.includedAllTitle")}>
          {t("yalla.includedAllText")}
        </KitCallout>
      ) : offered.length === 0 ? null : (
        <KitSection titleId="h-offers" title={t("yalla.offers")} description={t("yalla.offersText")} flush>
          <KitList>
            {offered.map((i) => {
              const ownedEnd = productsOfItem(i.item).every((p) => account.owned[p]);
              return (
                <KitRow
                  key={i.item}
                  data-yalla-item={i.item}
                  media={<KitThumb icon={ITEM_ICON[i.item]} />}
                  title={t(ITEM_NAME[i.item])}
                  meta={
                    <>
                      <span className="block">{t(ITEM_TEXT[i.item])}</span>
                      <span className="mt-1.5 flex flex-wrap items-center gap-2">
                        {i.discountPercent > 0 && i.listCents !== i.finalCents ? (
                          <s className="text-[13px] text-(--sp-muted)">
                            <bdi dir="ltr">{money(i.listCents)}</bdi>
                          </s>
                        ) : null}
                        <span className="rounded-lg bg-(--sp-soft) px-2 py-0.5 text-[12.5px] font-semibold text-(--sp-ink)">
                          {t("yalla.perYear", { price: `⁦${money(i.finalCents)}⁩` })}
                        </span>
                        {i.discountPercent > 0 ? <KitStatus tone="info">{t("yalla.discount", { percent: text.num(i.discountPercent) })}</KitStatus> : null}
                      </span>
                    </>
                  }
                  actions={
                    <Link href={`/dashboard/yalla?buy=${i.item}#buy`} className={kit.row}>
                      {ownedEnd ? t("yalla.renew") : t("yalla.buy")}
                    </Link>
                  }
                />
              );
            })}
          </KitList>
        </KitSection>
      )}

      {yallaPayments.length ? (
        <KitSection titleId="h-receipts" title={t("yalla.receipts")} flush>
          <KitList>
            {yallaPayments.map((p) => (
              <KitRow
                key={p.id}
                href={`/dashboard/license/receipts/${p.id}`}
                media={<KitThumb icon="receipt_long" />}
                title={paymentWhat(p, "")}
                meta={`${formatDate(p.paidAt ?? p.createdAt, lang)} · ${formatAmount(p.amountCents, p.currency)}`}
              />
            ))}
          </KitList>
        </KitSection>
      ) : null}
    </KitPage>
  );
}
