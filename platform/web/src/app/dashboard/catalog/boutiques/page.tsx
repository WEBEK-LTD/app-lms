import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { richText } from "@/i18n/rich";
import { Badge, EmptyState, Notice, PageHeader, Section } from "@/components/ui";
import { ItemRow, Stat, StatRow, Thumb } from "@/components/page-kit";
import { FilterList, Sheet, SheetButton } from "@/components/page-kit-client";
import { assetUrl } from "@/lib/assets";
import { requireClient } from "@/lib/auth/session";
import { boutiqueOpen, listBoutiques } from "@/lib/catalog/boutiques";
import { formatCents } from "@/lib/catalog/money";
import { catalogSettings } from "@/lib/catalog/settings";
import { getStore } from "@/lib/data";
import { dashboardText } from "@/lib/dashboard-lang";
import { appPlan } from "@/lib/entitlements";
import { boutiquesOn } from "@/lib/market/plan";
import { percentOf } from "../../restaurants/parts";
import { CatalogTabs } from "../tabs";
import { BoutiqueForm } from "./forms";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await dashboardText()).t("boutiques.tab") };
}

/** 289 Store › Boutiques: the shops selling in the store, their products and staff, your commission; a new one in a sheet. */
export default async function BoutiquesPage() {
  const { app, license } = await requireClient("catalog");
  if (!app || app.connector?.kind !== "catalog" || app.vertical === "restaurant") notFound();
  const { t, lang } = await dashboardText();
  const store = await getStore();
  const now = new Date();
  const [boutiques, products, staff, plan] = await Promise.all([listBoutiques(store, app.id), store.listCatalogProducts(app.id), store.listRestaurantStaff(app.id), appPlan(store, license, now)]);
  const on = boutiquesOn(app, plan);
  const currency = catalogSettings(app).currency;
  const has = boutiques.length > 0;
  const rows = boutiques.map((b) => ({
    b,
    products: products.filter((p) => p.vendorId === b.id).length,
    people: staff.filter((s) => s.restaurantId === b.id).length,
    group: !b.active ? "hidden" : b.paused ? "paused" : "open",
  }));
  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title={t("boutiques.tab")}
        description={t("boutiques.intro")}
        actions={
          has && on ? (
            <SheetButton target="new-boutique" icon="add">
              {t("boutiques.add")}
            </SheetButton>
          ) : null
        }
      />
      <CatalogTabs app={app} />
      {on ? null : (
        <Notice tone="warn" icon="workspace_premium">
          <span className="flex flex-col gap-1">
            <strong>{t("boutiques.planTitle")}</strong>
            <span>{richText(t("boutiques.planText"), { link: (chunk) => <Link href="/dashboard/license">{chunk}</Link> })}</span>
          </span>
        </Notice>
      )}
      {has ? (
        <StatRow label={t("boutiques.tab")}>
          <Stat icon="storefront" label={t("boutiques.tab")} value={boutiques.length} />
          <Stat icon="check_circle" tone="success" label={t("boutiques.statOpen")} value={boutiques.filter(boutiqueOpen).length} />
          <Stat icon="inventory_2" tone="accent" label={t("boutiques.statProducts")} value={rows.reduce((n, r) => n + r.products, 0)} />
          <Stat icon="groups" label={t("boutiques.statStaff")} value={rows.reduce((n, r) => n + r.people, 0)} />
        </StatRow>
      ) : null}
      {on ? (
        <Sheet id="new-boutique" inline={!has} title={t("boutiques.add")} description={t("boutiques.addHint")}>
          <BoutiqueForm currency={currency} boutique={{ id: null, name: "", description: "", phone: "", area: "", commission: "", commissionFixed: "", position: "", active: true, paused: false, logoUrl: null, coverUrl: null }} />
        </Sheet>
      ) : null}
      <Section titleId="h-boutiques" title={t("boutiques.count", { count: boutiques.length })} flush>
        {rows.length === 0 ? (
          <div className="p-5 sm:p-6">
            <EmptyState icon="storefront" title={t("boutiques.none")}>
              {t("boutiques.noneText")}
            </EmptyState>
          </div>
        ) : (
          <FilterList
            allLabel={t("common.all")}
            searchLabel={t("boutiques.search")}
            noMatch={t("boutiques.noMatch")}
            filters={[
              { value: "open", label: t("boutiques.open") },
              { value: "paused", label: t("boutiques.paused") },
              { value: "hidden", label: t("boutiques.hidden") },
            ]}
            items={rows.map(({ b, products: count, people, group }, i) => ({
              id: b.id,
              text: [b.name, b.area ?? "", b.description ?? ""].join(" "),
              group,
              node: (
                <ItemRow
                  href={`/dashboard/catalog/boutiques/${b.id}`}
                  media={<Thumb src={b.logoAssetId ? assetUrl(b.logoAssetId) : null} icon="storefront" shape="square" tint={i} />}
                  title={b.name}
                  meta={[
                    b.area ?? "",
                    t("boutiques.productCount", { count }),
                    t("boutiques.staffCount", { count: people }),
                    b.commissionFixed ? t("boutiques.shareFixedLine", { percent: percentOf(b.commissionBp), fixed: formatCents(b.commissionFixed, currency, lang) }) : t("boutiques.shareLine", { percent: percentOf(b.commissionBp) }),
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                  aside={<Badge tone={group === "open" ? "success" : "warn"}>{t(group === "open" ? "boutiques.open" : group === "paused" ? "boutiques.paused" : "boutiques.hidden")}</Badge>}
                />
              ),
            }))}
          />
        )}
      </Section>
    </div>
  );
}
