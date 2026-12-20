import type { Metadata } from "next";
import { cookies } from "next/headers";
import { customerCurrencyAllowed, customerCurrencyRule } from "@/lib/money/display";
import { deliveryDayLabel } from "@/lib/selling/delivery";
import { taxLabel } from "@/lib/catalog/tax";
import { redirect } from "next/navigation";
import { formatCents } from "@/lib/catalog/money";
import { rateText } from "@/lib/money/rates";
import { fulfilmentOf } from "@/lib/catalog/fulfilment";
import { optionsText } from "@/lib/catalog/options";
import { offerLabel } from "@/lib/catalog/offers";
import { cityOptionalFor, scheduledText } from "@/lib/catalog/payment";
import { checkoutAccount, orderNumber, payLinkExpired } from "@/lib/catalog/settings";
import { manualChoices } from "@/lib/catalog/manual";
import { sha256Hex } from "@/lib/crypto/tokens";
import { getStore } from "@/lib/data";
import { encryptionKey } from "@/lib/env";
import { PROVIDER_NAME } from "@/lib/payments/provider";
import { demoPayAction } from "@/app/actions/pay";
import { withDemoChecked } from "@/lib/demo/apps";
import { Icon } from "@/components/icon";
import { RatesAttribution } from "@/components/rates-attribution";
import { PayForm } from "./form";
import { PayShell, textOn } from "./shell";
import { BackToApp } from "./back-to-app";
import { appReturnLink, fromAppSheet } from "@/lib/payments/app-return";
import { holdEnded } from "@/lib/events/holds";
import { fill, payLangOf, payWords } from "@/lib/catalog/pay-words";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };
export const dynamic = "force-dynamic";

/** The payment page an app opens at checkout (apps without a website). */
export default async function PayPage({
  params,
  searchParams,
}: {
  params: Promise<{ token: string }>;
  searchParams: Promise<{ payment?: string }>;
}) {
  const { token } = await params;
  const { payment } = await searchParams;
  const store = await getStore();
  const order = await store.getCatalogOrderByToken(sha256Hex(token));
  const found = order ? await store.getAppById(order.appId) : null;
  const app = found ? await withDemoChecked(store, found) : null;
  // 168 The customer's language: the app's when they checked out.
  const lang = payLangOf(order);
  const w = payWords(lang);
  // 170 The app opened this payment in the phone's browser sheet: its pages lead back to the app.
  const sheet = Boolean(order && app && fromAppSheet(await cookies()));
  const backToApp = (result: "failed" | "pending" | "closed") =>
    sheet && order && app ? <BackToApp label={w.backToApp} href={appReturnLink(app.id, order.id, result)} auto={false} quiet={result !== "closed"} color={app.primaryColor} textColor={textOn(app.primaryColor)} /> : null;
  const note = (title: string, text: string) => (
    <PayShell app={app} lang={lang}>
      <h1 className="m-0 text-[24px] font-extrabold">{title}</h1>
      <p className="m-0 text-[16px] leading-relaxed text-ink-4">{text}</p>
      {backToApp("closed")}
    </PayShell>
  );
  if (!order || !app) return note(w.linkInvalidTitle, w.linkInvalidText);
  // 134 A connected store's payment in the app: its platform's order, made once it's paid.
  const platformOrder = await store.getStorePlatformOrder(app.id, order.id);
  if (order.status === "processing" || order.status === "completed") {
    redirect(`/pay/${token}/order-received${platformOrder ? `?shop_order=${platformOrder.status === "placed" ? "placed" : "confirming"}` : ""}`);
  }
  if (order.status !== "pending") return note(w.orderClosedTitle, w.orderClosedText);
  // 96.2 Waiting for a bank transfer or the owner's own method: its details are on the order's page.
  if (order.manualPayment) redirect(`/pay/${token}/order-received`);
  if (payLinkExpired(order, new Date())) return note(w.linkExpiredTitle, w.linkExpiredText);
  // 49 Tickets: the places held for this order were released (the provider's page ended without a payment).
  if (app.connector?.kind === "events" && holdEnded(await store.listTickets({ appId: app.id, orderId: order.id }), new Date())) {
    return note(w.placesReleasedTitle, w.placesReleasedText);
  }
  // 16 A demo app never takes a payment: the order goes through with one tap.
  const checkout = app.demo ? null : await checkoutAccount(store, app, encryptionKey());
  // 96.2 Bank transfer and the owner's own method, besides the card or instead of it.
  const manual = app.demo || platformOrder ? [] : manualChoices(app.catalogSettings?.manualPayments);
  if (!app.demo && !checkout && manual.length === 0) return note(w.paymentsOffTitle, w.paymentsOffText);

  const money = (cents: number) => formatCents(cents, order.currency);
  // 149 The converted total only while the app still shows that currency (one charged in it is what the card pays).
  const saved = order.customerCurrency ?? null;
  const cc = saved && (saved.charged || customerCurrencyAllowed(customerCurrencyRule(app.catalogSettings), saved.currency)) ? saved : null;
  const color = app.primaryColor;
  return (
    <PayShell app={app} lang={lang}>
      <h1 className="m-0 text-[24px] font-extrabold">{w.checkout}</h1>
      {app.demo ? (
        <p role="note" className="m-0 flex gap-2.5 rounded-xl bg-peach-soft px-4 py-3 text-[15px] leading-relaxed">
          <Icon name="info" size={20} className="mt-0.5" />
          <span>
            <b>{w.demoBold}</b> {w.demoText}
          </span>
        </p>
      ) : null}
      {payment === "failed" ? (
        <p role="alert" className="m-0 rounded-xl bg-danger-bg px-4 py-3 text-[15px] font-semibold text-danger">
          {w.payFailed}
        </p>
      ) : null}
      {payment === "failed" ? backToApp("failed") : null}
      {payment === "pending" ? (
        <p role="status" className="m-0 rounded-xl bg-peach-soft px-4 py-3 text-[15px] font-semibold">
          {w.payPending}
        </p>
      ) : null}
      {payment === "pending" ? backToApp("pending") : null}
      <section aria-labelledby="h-order" className="flex flex-col gap-2 rounded-xl border border-line p-4">
        <h2 id="h-order" className="m-0 text-[15px] font-bold">
          {fill(w.order, { number: orderNumber(order) })}
        </h2>
        <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
          {order.lines.map((line, i) => (
            <li key={i} className="flex justify-between gap-3 text-[15px]">
              <span className="min-w-0">
                {line.name} <span className="text-muted">× {line.quantity}</span>
                {line.options?.length ? <span className="block text-[13px] text-muted">{optionsText(line)}</span> : null}
              </span>
              <span className="shrink-0">{money(line.unitCents * line.quantity)}</span>
            </li>
          ))}
          {/* 289.14 Each "Buy X, get Y" offer, before the coupon. */}
          {(order.offers ?? [])
            .filter((o) => o.cents > 0)
            .map((o) => (
              <li key={`offer-${o.offerId}`} className="flex justify-between gap-3 text-[15px]" data-pay-offer={o.offerId}>
                <span>{offerLabel(o, lang)}</span>
                <span>-{money(o.cents)}</span>
              </li>
            ))}
          {/* 91.1 The coupon applied. */}
          {order.discountCents ? (
            <li className="flex justify-between gap-3 text-[15px]">
              <span>{fill(w.coupon, { code: order.couponCode ?? "" })}</span>
              <span>-{money(order.discountCents)}</span>
            </li>
          ) : null}
          {/* 91.4 The loyalty points used. */}
          {order.points?.discountCents ? (
            <li className="flex justify-between gap-3 text-[15px]">
              <span>{fill(w.points, { count: order.points.used })}</span>
              <span>-{money(order.points.discountCents)}</span>
            </li>
          ) : null}
          {platformOrder ? (
            // 134 The platform's slot fee, then its shipping for the address once priced.
            <>
              {order.delivery?.feeCents ? (
                <li className="flex justify-between gap-3 text-[15px]">
                  <span>{w.deliveryTime}</span>
                  <span>{money(order.delivery.feeCents)}</span>
                </li>
              ) : null}
              {platformOrder.quote && order.shippingCents - (order.delivery?.feeCents ?? 0) > 0 ? (
                <li className="flex justify-between gap-3 text-[15px]">
                  <span>{w.shipping}</span>
                  <span>{money(order.shippingCents - (order.delivery?.feeCents ?? 0))}</span>
                </li>
              ) : null}
            </>
          ) : order.shippingCents > 0 ? (
            <li className="flex justify-between gap-3 text-[15px]">
              <span>{order.fulfilment ? w.deliveryFee : w.shipping}</span>
              <span>{money(order.shippingCents)}</span>
            </li>
          ) : null}
          {/* 91.5 An added tax. */}
          {order.tax && !order.tax.included ? (
            <li className="flex justify-between gap-3 text-[15px]">
              <span>{taxLabel(order.tax)}</span>
              <span>{money(order.tax.cents)}</span>
            </li>
          ) : null}
        </ul>
        <p className="m-0 flex justify-between border-t border-line-soft pt-2 text-[16px] font-bold">
          <span>{w.total}</span>
          <span>{money(order.totalCents)}</span>
        </p>
        {/* 134 The platform prices shipping and tax for the address before the payment. */}
        {platformOrder && !platformOrder.quote ? (
          <p className="m-0 text-[13px] text-ink-4" data-pay-quote="">
            {w.quoteNote}
          </p>
        ) : null}
        {/* 135.7 The customer's own currency: charged in it, or shown as approximate (the shop's currency charged). */}
        {cc ? (
          <p className="m-0 text-right text-[14px] text-ink-4" data-pay-customer-currency="">
            {cc.charged
              ? fill(w.chargedIn, { currency: cc.currency, amount: formatCents(cc.totalCents, cc.currency), rate: rateText(cc.rate, order.currency, cc.currency), date: cc.rateDate })
              : fill(w.approx, { amount: formatCents(cc.totalCents, cc.currency), total: money(order.totalCents) })}
          </p>
        ) : null}
        {/* 135.10 The rates' source, as its terms ask where the rates are used; its site opens in a new tab. */}
        {cc ? (
          <p className="m-0 text-right" data-pay-rates-source="">
            <RatesAttribution plain />
          </p>
        ) : null}
        {/* 91.5 A tax inside the prices. */}
        {order.tax?.included ? (
          <p className="m-0 text-right text-[13px] text-ink-4">
            {fill(w.includes, { amount: money(order.tax.cents), tax: taxLabel(order.tax) })}
          </p>
        ) : null}
        {order.fulfilment ? (
          <p className="m-0 border-t border-line-soft pt-2 text-[15px] text-ink-4">
            {order.fulfilment.type === "delivery" ? w.delivery : w.pickup}{" "}
            {order.fulfilment.scheduledFor ? scheduledText(order.fulfilment.scheduledFor, fulfilmentOf(app)?.timezone ?? "Europe/Istanbul") : w.asap}
            {order.fulfilment.address
              ? fill(w.toPlace, { place: [order.fulfilment.address.address, order.fulfilment.address.district].filter(Boolean).join(", ") })
              : fulfilmentOf(app)?.pickupAddress
                ? fill(w.atPlace, { place: fulfilmentOf(app)!.pickupAddress! })
                : ""}
          </p>
        ) : null}
        {/* 131 The delivery day and slot, and who receives it. */}
        {order.delivery && (order.delivery.date || order.delivery.recipient) ? (
          <p className="m-0 border-t border-line-soft pt-2 text-[15px] text-ink-4" data-pay-delivery="">
            {order.delivery.date ? `${fill(w.deliveryOn, { day: deliveryDayLabel(order.delivery.date, lang) })}${order.delivery.slot ? `${lang === "ar" ? "، " : ", "}${order.delivery.slot.start}–${order.delivery.slot.end}` : ""}` : w.delivery}
            {order.delivery.recipient ? fill(w.toName, { name: order.delivery.recipient.name }) : ""}
          </p>
        ) : null}
      </section>
      {app.demo ? (
        <form action={demoPayAction.bind(null, token)} className="flex flex-col gap-3">
          <button
            type="submit"
            className="h-12 w-full cursor-pointer rounded-xl border-0 text-[16px] font-bold"
            style={{ backgroundColor: color, color: textOn(color) }}
          >
            {w.placeDemo}
          </button>
        </form>
      ) : (
        <>
          <PayForm
            token={token}
            words={w}
            cityOptional={cityOptionalFor(order)}
            card={checkout ? PROVIDER_NAME[checkout.account.provider] : null}
            manual={manual}
            total={cc?.charged ? formatCents(cc.totalCents, cc.currency) : money(order.totalCents)}
            color={color}
            textColor={textOn(color)}
            defaults={
              order.customer ??
              // 134 What the connected store knows of the buyer.
              (platformOrder?.intent.buyer
                ? { name: platformOrder.intent.buyer.name, phone: platformOrder.intent.buyer.phone, email: platformOrder.intent.buyer.email, city: platformOrder.intent.buyer.city, address: platformOrder.intent.buyer.address }
                : undefined) ??
              (order.fulfilment?.address
                ? { address: order.fulfilment.address.address, city: order.fulfilment.address.district ?? "" }
                : // 131 The gift checkout's sender pays, and it goes to the recipient's address.
                  order.delivery?.sender
                  ? { name: order.delivery.sender.name, phone: order.delivery.sender.phone, email: order.delivery.sender.email, address: order.delivery.recipient?.address ?? "", city: order.delivery.place?.city ?? "" }
                  : undefined)
            }
          />
          {checkout ? <p className="m-0 text-center text-[13px] text-muted">{fill(w.securedBy, { provider: PROVIDER_NAME[checkout.account.provider] })}</p> : null}
        </>
      )}
    </PayShell>
  );
}
