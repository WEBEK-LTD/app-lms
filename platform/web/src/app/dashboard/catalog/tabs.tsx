import type { App } from "@/lib/data/types";
import { getStore } from "@/lib/data";
import { techOf } from "@/lib/selling/tech";
import { dashboardText } from "@/lib/dashboard-lang";
import { AnchorRedirect, SectionTabs } from "@/components/manage-kit-client";
import { getClientContext } from "@/lib/auth/session";
import { listBoutiques } from "@/lib/catalog/boutiques";
import { appPlan } from "@/lib/entitlements";
import { boutiquesOn } from "@/lib/market/plan";

/**
 * 132.10 Products (a restaurant's Menu), each job on its own page: the
 * products, their categories, coupons (289.14 a store's offers, 289.15 the spin wheel, 289.16 its group deals, 289.17 lives), a restaurant's pickup and delivery,
 * payments and the shop's settings. The tabs under each page's header.
 */
export async function CatalogTabs({ app }: { app: App }) {
  const { t } = await dashboardText();
  const restaurant = app.vertical === "restaurant";
  const kind = restaurant ? "restaurant" : "shop";
  const store = await getStore();
  const [products, categories, coupons, requests, tradeIns, offers, groupDeals] = await Promise.all([
    store.listCatalogProducts(app.id),
    store.listCatalogCategories(app.id),
    store.listCatalogCoupons(app.id),
    restaurant ? Promise.resolve([]) : store.listStoreRequests(app.id, { statuses: ["new"] }),
    restaurant ? 0 : store.countNewTradeInRequests(app.id),
    restaurant ? Promise.resolve([]) : store.listStoreOffers(app.id),
    // 289.16 A store's group deals (a restaurant's menu has none).
    restaurant || app.connector?.kind !== "catalog" ? Promise.resolve([]) : store.listStoreGroupDeals(app.id),
  ]);
  // 211 Trade-in requests from the app, while the shop takes trade-ins (or has requests to answer).
  const tradeIn = !restaurant && (techOf(app)?.tradeIn != null || tradeIns > 0);
  // 289 Boutiques: a store on a plan with marketplaces, or one that has some already.
  const boutiques = restaurant ? [] : await listBoutiques(store, app.id);
  const context = restaurant || boutiques.length ? null : await getClientContext();
  const boutiqueTab = !restaurant && (boutiques.length > 0 || boutiquesOn(app, await appPlan(store, context?.app?.id === app.id ? context.license : null, new Date())));
  return (
    <SectionTabs
      label={t("shop.page", { kind })}
      items={[
        { href: "/dashboard/catalog", label: t("shop.statItems", { kind }), icon: restaurant ? "restaurant_menu" : "inventory_2", count: products.length },
        { href: "/dashboard/catalog/categories", label: t("shop.categories"), icon: "category", count: categories.length },
        { href: "/dashboard/catalog/coupons", label: t("shop.coupons"), icon: "local_offer", count: coupons.length },
        // 289.14 "Buy X, get Y" offers, beside the coupons (a store's).
        ...(restaurant ? [] : [{ href: "/dashboard/catalog/offers", label: t("offers.tab"), icon: "redeem" as const, count: offers.length }]),
        // 289.15 The spin wheel, beside the coupons its prizes become.
        { href: "/dashboard/catalog/wheel", label: t("wheel.tab"), icon: "donut_large" },
        // 289.16 Group deals, beside the offers (a store's).
        ...(restaurant || app.connector?.kind !== "catalog" ? [] : [{ href: "/dashboard/catalog/groups", label: t("groups.tab"), icon: "groups" as const, count: groupDeals.length }]),
        // 289.17 Live shopping, its video on YouTube or Facebook.
        { href: "/dashboard/catalog/lives", label: t("lives.tab"), icon: "live_tv" },
        // 210 The custom-order requests, the new ones counted.
        ...(restaurant ? [] : [{ href: "/dashboard/catalog/requests", label: t("shop.requests"), icon: "edit_note" as const, count: requests.length }]),
        ...(restaurant ? [{ href: "/dashboard/catalog/delivery", label: t("shop.pickupDelivery"), icon: "delivery_dining" as const }] : []),
        ...(tradeIn ? [{ href: "/dashboard/catalog/trade-in", label: t("tech.requests"), icon: "currency_exchange" as const, count: tradeIns }] : []),
        ...(boutiqueTab ? [{ href: "/dashboard/catalog/boutiques", label: t("boutiques.tab"), icon: "storefront" as const, count: boutiques.length }] : []),
        // 132.120 The one Payments page, a tab away (it isn't a copy).
        { href: "/dashboard/payments", label: t("manage.payments"), icon: "payments" },
        { href: "/dashboard/catalog/settings", label: t("manage.settings"), icon: "settings" },
      ]}
    />
  );
}

/** 132.10 The old long page's parts, at their own pages now (`/dashboard/catalog#h-payments`). */
export const CATALOG_ANCHORS: Record<string, string> = {
  "h-categories": "/dashboard/catalog/categories",
  "h-coupons": "/dashboard/catalog/coupons",
  "new-coupon": "/dashboard/catalog/coupons",
  "h-payments": "/dashboard/payments",
  "h-other-payments": "/dashboard/payments",
  "h-shop": "/dashboard/catalog/settings",
  "h-loyalty": "/dashboard/catalog/settings",
  "h-fulfilment": "/dashboard/catalog/delivery",
};

export function CatalogAnchors() {
  return <AnchorRedirect map={CATALOG_ANCHORS} />;
}
