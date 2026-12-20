import { BoutiqueOrdersSection, BoutiqueProductEditor, BoutiqueProductsSection, BoutiqueStatementSection, BoutiqueTabs } from "@/components/boutique-panel";
import { PartnerFrame, StaffSection } from "@/components/partner-pages";
import { assetUrl } from "@/lib/assets";
import { boutiqueCategories, boutiquePanelOrders, boutiquePanelStatement, boutiqueProduct, boutiqueProductList, boutiqueTabsFor, type BoutiqueOrderFilter, type BoutiquePanel, type BoutiqueTab } from "@/lib/catalog/boutique-panel";
import { statementMonths } from "@/lib/catalog/boutiques";
import { monthBounds } from "@/lib/market/panel-pages";
import type { PanelLang, PanelWords } from "@/lib/market/panel-words";
import { addBoutiqueStaffAction, deleteBoutiqueProductAction, moveBoutiquePartAction, saveBoutiqueProductAction, toggleBoutiqueStaffAction } from "./boutique-actions";
import { signOutOfPanel } from "./actions";

/** 289 A boutique's panel in a store app: its orders, products, statement and (its owner) staff. */
export async function BoutiquePanelPage({ ctx, appId, lang, w, search }: { ctx: BoutiquePanel; appId: string; lang: PanelLang; w: PanelWords; search: Record<string, string | string[] | undefined> }) {
  const text = (v: unknown) => (typeof v === "string" ? v : "");
  const tabs = boutiqueTabsFor(ctx.staff.role);
  const asked = text(search.tab) as BoutiqueTab;
  const tab = tabs.includes(asked) ? asked : "orders";
  const base = `/partner/${encodeURIComponent(appId)}`;
  const nav = <BoutiqueTabs tabs={tabs} current={tab} base={base} lang={lang} w={w} />;
  const signOut = signOutOfPanel.bind(null, appId, lang);
  let body: React.ReactNode = null;
  if (tab === "orders") {
    const show: BoutiqueOrderFilter = text(search.show) === "done" ? "done" : text(search.show) === "all" ? "all" : "open";
    body = <BoutiqueOrdersSection w={w} lang={lang} base={base} show={show} orders={await boutiquePanelOrders(ctx, show)} error={text(search.error) || null} move={moveBoutiquePartAction.bind(null, appId, lang)} assetUrl={assetUrl} />;
  } else if (tab === "products") {
    const edit = text(search.edit);
    const product = edit && edit !== "new" ? await boutiqueProduct(ctx, Number(edit)) : null;
    if (edit === "new" || product) {
      body = (
        <BoutiqueProductEditor
          w={w}
          lang={lang}
          base={base}
          product={product}
          categories={await boutiqueCategories(ctx)}
          currency={ctx.currency}
          error={text(search.error).slice(0, 200) || null}
          saved={search.saved === "1"}
          save={saveBoutiqueProductAction.bind(null, appId, lang)}
          remove={deleteBoutiqueProductAction.bind(null, appId, lang)}
          assetUrl={assetUrl}
        />
      );
    } else {
      const q = text(search.q).slice(0, 80);
      const page = Math.max(1, Number(search.page) || 1);
      body = <BoutiqueProductsSection w={w} lang={lang} base={base} {...await boutiqueProductList(ctx, { q, page })} page={page} q={q} currency={ctx.currency} assetUrl={assetUrl} />;
    }
  } else if (tab === "statement") {
    const now = new Date();
    const { from, to, month } = monthBounds(text(search.month) || null, now);
    const csvHref = `/api/partner/${encodeURIComponent(appId)}/boutique-statement?month=${month}&lang=${lang}`;
    body = <BoutiqueStatementSection w={w} lang={lang} base={base} month={month} months={statementMonths(now)} statement={await boutiquePanelStatement(ctx, from, to)} currency={ctx.currency} csvHref={csvHref} />;
  } else if (tab === "staff") {
    const staff = (await ctx.store.listRestaurantStaff(ctx.app.id, ctx.vendor.id)).sort((a, b) => Number(b.active) - Number(a.active) || a.name.localeCompare(b.name));
    body = <StaffSection w={w} staff={staff} me={ctx.staff.id} error={text(search.error) || null} add={addBoutiqueStaffAction.bind(null, appId, lang)} toggle={toggleBoutiqueStaffAction.bind(null, appId, lang)} />;
  }
  return (
    <PartnerFrame name={ctx.vendor.name} kind="boutique" lang={lang} w={w} tabs={nav} signOut={signOut}>
      {body}
    </PartnerFrame>
  );
}
