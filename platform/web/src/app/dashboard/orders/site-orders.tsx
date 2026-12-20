import Link from "next/link";
import { Icon } from "@/components/icon";
import { formatDateTime } from "@/components/ui";
import { FilterList } from "@/components/page-kit-client";
import { KitDrawer, KitEmpty, KitHeader, KitPage, KitSection, KitStatus, KitThumb, kit } from "@/components/studio-page";
import { ORDER_STATUS_LABELS } from "@/lib/catalog/settings";
import { getStore } from "@/lib/data";
import type { App, SiteOrder, SiteOrderGroup } from "@/lib/data/types";
import { dashboardText } from "@/lib/dashboard-lang";
import { siteMoneyText } from "@/lib/site-orders/money";
import { shopZone } from "@/lib/selling/zone";

const PER_PAGE = 25;
const GROUPS: SiteOrderGroup[] = ["processing", "completed", "cancelled", "refunded"];
const TONES = { processing: "info", completed: "success", cancelled: "neutral", refunded: "neutral" } as const;

/**
 * 272 A WordPress app's Orders: its website's WooCommerce orders, as the
 * plugin sends them (lib/site-orders), read-only, each with a link to the
 * order in WordPress, where the shop handles it.
 */
export async function SiteOrdersView({ app, page }: { app: App; page: number }) {
  const { t, k, lang } = await dashboardText();
  const store = await getStore();
  const zone = shopZone(app);
  const { items, total } = await store.listSiteOrders({ appId: app.id, groups: GROUPS, offset: (page - 1) * PER_PAGE, limit: PER_PAGE });
  const pages = Math.max(1, Math.ceil(total / PER_PAGE));
  const closeLabel = t("common.close");
  const money = (order: SiteOrder, minor: number) => siteMoneyText(minor, order.currency, lang);
  return (
    <KitPage>
      <KitHeader icon="receipt_long" title={t("orders.title")} description={t("orders.siteLine")} help={t("orders.siteIntro")} helpLabel={t("studioPage.help")} />
      <KitSection titleId="h-site-orders" title={t("orders.siteLine")} flush>
        {items.length === 0 ? (
          <KitEmpty icon="receipt_long" title={t("orders.siteNoOrders")}>
            {t("orders.siteNoOrdersText")}
          </KitEmpty>
        ) : (
          <FilterList
            allLabel={t("common.all")}
            searchLabel={t("orders.search")}
            noMatch={t("orders.noMatch")}
            filters={GROUPS.map((value) => ({ value, label: k(ORDER_STATUS_LABELS[value]) }))}
            items={items.map((order) => {
              const group = order.group ?? "processing";
              const title = t("orders.siteOrderTitle", { number: order.number, total: money(order, order.totalMinor) });
              const placed = t("orders.sitePlacedOn", { date: formatDateTime(order.placedAt, lang, zone) });
              const count = order.lines.reduce((sum, l) => sum + l.quantity, 0);
              const c = order.customer;
              const s = order.shipping;
              return {
                id: order.id,
                text: [order.number, c?.name, c?.email, c?.phone, s?.city, ...order.lines.map((l) => l.name)].filter(Boolean).join(" "),
                group,
                node: (
                  <li className="flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-(--sp-line-soft) px-3 py-2.5 first:border-t-0 sm:px-5" data-site-order={order.id}>
                    <KitDrawer
                      closeLabel={closeLabel}
                      title={title}
                      description={placed}
                      trigger={
                        <>
                          <KitThumb icon="language" />
                          <span className="flex min-w-0 flex-1 flex-col gap-1">
                            <span className="text-[15px] font-semibold break-words">{title}</span>
                            <span className="text-[13px] text-(--sp-muted)">{[c?.name, t("studioPage.orderItems", { count }), placed].filter(Boolean).join(" · ")}</span>
                          </span>
                          <span className="flex shrink-0 flex-wrap items-center gap-1.5 max-sm:basis-full max-sm:ps-16">
                            <KitStatus tone="neutral" icon="language">
                              {t("orders.siteBadge")}
                            </KitStatus>
                            <KitStatus tone={TONES[group]}>{order.statusLabel ?? k(ORDER_STATUS_LABELS[group])}</KitStatus>
                          </span>
                        </>
                      }
                      triggerClassName="group -mx-2 flex min-w-0 flex-[1_1_300px] cursor-pointer flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl border-0 bg-transparent px-2 py-2 text-start text-(--sp-ink) transition-colors hover:bg-(--sp-soft) sm:flex-nowrap"
                    >
                      <ul aria-label={t("orders.orderAria", { number: order.number })} className="m-0 flex list-none flex-col gap-1.5 p-0 text-[15px]">
                        {order.lines.map((l, i) => (
                          <li key={i} className="flex justify-between gap-3">
                            <span className="font-semibold">
                              {l.name} × {l.quantity}
                            </span>
                            <span className="text-(--sp-muted)">{money(order, l.totalMinor)}</span>
                          </li>
                        ))}
                        {order.discountMinor ? <li className="text-sm text-(--sp-muted)">{t("orders.siteDiscount", { amount: money(order, order.discountMinor) })}</li> : null}
                        {order.shippingMinor ? <li className="text-sm text-(--sp-muted)">{t("orders.shipping", { amount: money(order, order.shippingMinor) })}</li> : null}
                        {order.taxMinor ? <li className="text-sm text-(--sp-muted)">{t("orders.siteTax", { amount: money(order, order.taxMinor) })}</li> : null}
                        {order.refundedMinor ? <li className="text-sm text-(--sp-muted)">{t("orders.siteRefunded", { amount: money(order, order.refundedMinor) })}</li> : null}
                      </ul>
                      {c || s ? (
                        <div className="flex flex-col gap-0.5 rounded-2xl bg-(--sp-soft) p-4 text-[15px]" data-site-order-customer="">
                          {c?.name ? <span className="font-semibold">{c.name}</span> : null}
                          {c?.phone || c?.email ? (
                            <span>
                              {c.phone ? (
                                <a href={`tel:${c.phone}`} dir="ltr">
                                  {c.phone}
                                </a>
                              ) : null}
                              {c.phone && c.email ? " · " : null}
                              {c.email ? <a href={`mailto:${c.email}`}>{c.email}</a> : null}
                            </span>
                          ) : null}
                          {s ? <span className="whitespace-pre-line text-(--sp-muted)">{[s.address, s.city].filter(Boolean).join(", ")}</span> : null}
                        </div>
                      ) : null}
                      <p className="m-0 flex flex-wrap gap-x-3 gap-y-1 text-[14px] text-(--sp-muted)">
                        {order.paymentMethod ? <span>{t("orders.sitePayment", { method: order.paymentMethod })}</span> : null}
                        {order.viaApp ? <span data-site-order-app="">{t("orders.siteInApp")}</span> : null}
                      </p>
                      {order.editUrl ? (
                        <div className="flex flex-wrap gap-2">
                          <a href={order.editUrl} target="_blank" rel="noopener noreferrer" className={kit.ghost} data-site-order-edit="">
                            <Icon name="open_in_new" size={18} />
                            {t("orders.siteOpen")}
                          </a>
                        </div>
                      ) : null}
                    </KitDrawer>
                  </li>
                ),
              };
            })}
          />
        )}
        {pages > 1 ? (
          <nav aria-label={t("orders.pages")} className="flex items-center justify-between gap-3 border-t border-(--sp-line-soft) px-5 py-4 text-sm sm:px-8">
            {page > 1 ? (
              <Link href={`/dashboard/orders?page=${page - 1}`} className={kit.quiet}>
                {t("orders.newer")}
              </Link>
            ) : (
              <span />
            )}
            <span className="text-(--sp-muted)">{t("common.page", { page, pages })}</span>
            {page < pages ? (
              <Link href={`/dashboard/orders?page=${page + 1}`} className={kit.quiet}>
                {t("orders.older")}
              </Link>
            ) : (
              <span />
            )}
          </nav>
        ) : null}
      </KitSection>
    </KitPage>
  );
}
