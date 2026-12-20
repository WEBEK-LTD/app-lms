import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/ui";
import { assetUrl } from "@/lib/assets";
import { requireClient } from "@/lib/auth/session";
import { formatCents } from "@/lib/catalog/money";
import { catalogSettings } from "@/lib/catalog/settings";
import { getStore } from "@/lib/data";
import { dashboardText } from "@/lib/dashboard-lang";
import { OffersPanel } from "../offers-panel";
import { CatalogTabs } from "../tabs";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await dashboardText()).t("offers.tab") };
}

/** 289.14 The shop's "Buy X, get Y" offers, beside its coupons (a restaurant's menu has none). */
export default async function CatalogOffersPage() {
  const { app } = await requireClient("catalog");
  if (!app || app.connector?.kind !== "catalog" || app.vertical === "restaurant") notFound();
  const { t, lang } = await dashboardText();
  const store = await getStore();
  const [offers, products, categories] = await Promise.all([store.listStoreOffers(app.id), store.listCatalogProducts(app.id), store.listCatalogCategories(app.id)]);
  const currency = catalogSettings(app).currency;
  // The products to choose from, with their pictures and prices (never a gift add-on).
  const choices = products
    .filter((p) => !p.addon)
    .map((p) => ({ id: p.id, name: p.name, image: p.imageAssetIds[0] ? assetUrl(p.imageAssetIds[0]) : null, price: formatCents(p.salePriceCents ?? p.priceCents, currency, lang) }));
  return (
    <div className="flex flex-col gap-5">
      <PageHeader title={t("offers.tab")} description={t("offers.intro")} />
      <CatalogTabs app={app} />
      <OffersPanel offers={offers} products={choices} categories={categories.map((c) => ({ id: c.id, name: c.name }))} now={new Date()} />
    </div>
  );
}
