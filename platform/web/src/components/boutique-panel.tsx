import Link from "next/link";
import { DefaultSelect } from "@/components/default-select";
import { Icon } from "./icon";
import type { IconName } from "./icon-names";
import { Card, field, primary, quiet } from "./partner-pages";
import type { BoutiqueOrderFilter, BoutiqueTab } from "@/lib/catalog/boutique-panel";
import { comboKey, sizesAndColours } from "@/lib/catalog/boutique-panel";
import type { BoutiqueOrderView, BoutiqueStatement } from "@/lib/catalog/boutiques";
import { formatCents } from "@/lib/catalog/money";
import { orderNumber } from "@/lib/catalog/settings";
import { allCombinations, variantsOf } from "@/lib/catalog/variants";
import type { CatalogCategory, CatalogProduct, CatalogVendorPartStatus } from "@/lib/data/types";
import { fill, type PanelLang, type PanelWords } from "@/lib/market/panel-words";

/**
 * 289 A boutique's pages in the vendors' web panel, in its look: its orders
 * (its own lines and part), its products and their editor, its statement.
 */

const TAB_ICONS: Record<BoutiqueTab, IconName> = { orders: "notifications", products: "inventory_2", statement: "receipt_long", staff: "person" };

export function BoutiqueTabs({ tabs, current, base, lang, w }: { tabs: BoutiqueTab[]; current: BoutiqueTab; base: string; lang: PanelLang; w: PanelWords }) {
  const label: Record<BoutiqueTab, string> = { orders: w.tabOrders, products: w.bt_tabProducts, statement: w.bt_tabStatement, staff: w.tabStaff };
  return (
    <nav aria-label={w.title} className="-mx-1 flex gap-1 overflow-x-auto pb-1">
      {tabs.map((t) => (
        <Link
          key={t}
          href={`${base}?tab=${t}&lang=${lang}`}
          aria-current={t === current ? "page" : undefined}
          className={`inline-flex flex-none items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold no-underline transition-colors ${t === current ? "bg-white text-midnight shadow-[0_10px_24px_-14px_rgba(0,0,0,0.8)]" : "text-night-text hover:bg-white/10 hover:text-white"}`}
        >
          <Icon name={TAB_ICONS[t]} size={18} />
          {label[t]}
        </Link>
      ))}
    </nav>
  );
}

const TONES: Record<CatalogVendorPartStatus, string> = {
  new: "bg-peach text-accent",
  preparing: "bg-warn-bg text-warn",
  shipped: "bg-sand text-ink-2",
  delivered: "bg-success-bg text-success",
  cancelled: "bg-danger-bg text-danger",
};

const statusWord = (w: PanelWords, s: CatalogVendorPartStatus) => w[`bt_status_${s}`];
const moveWord = (w: PanelWords, s: CatalogVendorPartStatus) => (s === "new" ? w.bt_status_new : w[`bt_move_${s}`]);

function Notice({ tone, text }: { tone: "error" | "ok"; text: string }) {
  return <p className={`mb-4 rounded-xl px-4 py-3 text-sm font-semibold ${tone === "error" ? "bg-danger-bg text-danger" : "bg-success-bg text-success"}`}>{text}</p>;
}

// Orders

export function BoutiqueOrdersSection({ w, lang, base, show, orders, error, move, assetUrl }: {
  w: PanelWords; lang: PanelLang; base: string; show: BoutiqueOrderFilter; orders: BoutiqueOrderView[]; error: string | null; move: (f: FormData) => Promise<void>; assetUrl: (id: string) => string;
}) {
  const filters: { key: BoutiqueOrderFilter; label: string }[] = [
    { key: "open", label: w.bt_open },
    { key: "done", label: w.bt_done },
    { key: "all", label: w.bt_all },
  ];
  const message = error === "not_found" ? w.bt_notFound : error === "not_allowed" ? w.bt_notAllowed : null;
  return (
    <Card
      title={w.bt_ordersTitle}
      text={w.bt_ordersHint}
      aside={
        <div className="flex gap-1 rounded-xl bg-sand p-1">
          {filters.map((f) => (
            <Link key={f.key} href={`${base}?tab=orders&lang=${lang}&show=${f.key}`} aria-current={f.key === show ? "page" : undefined} className={`rounded-lg px-3.5 py-2 text-sm font-bold no-underline ${f.key === show ? "bg-white text-midnight shadow-sm" : "text-muted hover:text-ink"}`}>
              {f.label}
            </Link>
          ))}
        </div>
      }
    >
      {message ? <Notice tone="error" text={message} /> : null}
      {orders.length === 0 ? (
        <p className="m-0 rounded-2xl bg-sand px-5 py-8 text-center text-[15px] text-muted">{w.bt_noOrders}</p>
      ) : (
        <ul className="m-0 flex list-none flex-col gap-4 p-0">
          {orders.map((o) => (
            <li key={o.id} className="rounded-[20px] border border-line p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="m-0 text-[17px] font-extrabold text-midnight">{fill(w.bt_orderNo, { number: o.number })}</p>
                  <p className="mt-1 mb-0 text-[13px] text-muted">
                    {[o.customer.firstName, o.customer.city].filter(Boolean).join(lang === "ar" ? "، " : ", ")} · <span dir="ltr">{o.paidAt.toISOString().slice(0, 16).replace("T", " ")}</span>
                  </p>
                </div>
                <span className={`rounded-full px-3 py-1 text-xs font-bold ${TONES[o.status]}`}>{statusWord(w, o.status)}</span>
              </div>
              <ul className="mt-4 mb-0 flex list-none flex-col gap-2 p-0">
                {o.lines.map((l, i) => (
                  <li key={`${l.productId}-${i}`} className="flex items-center gap-3">
                    {l.imageAssetId ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={assetUrl(l.imageAssetId)} alt="" className="h-11 w-11 flex-none rounded-xl object-cover" />
                    ) : (
                      <span className="flex h-11 w-11 flex-none items-center justify-center rounded-xl bg-sand text-faint">
                        <Icon name="inventory_2" size={18} />
                      </span>
                    )}
                    <span className="min-w-0 flex-1 truncate text-[15px] font-semibold text-ink">
                      {l.quantity} × {l.name}
                    </span>
                    <span className="text-sm font-bold text-ink-2" dir="ltr">
                      {formatCents(l.totalCents, o.currency, lang)}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line-soft pt-4">
                <p className="m-0 text-[13px] text-muted">
                  {w.bt_partTotal} <b className="text-ink" dir="ltr">{formatCents(o.part.subtotalCents, o.currency, lang)}</b> · {w.bt_commission} <b className="text-ink" dir="ltr">{formatCents(o.part.commissionCents, o.currency, lang)}</b> · {w.bt_net}{" "}
                  <b className="text-success" dir="ltr">{formatCents(o.part.subtotalCents - o.part.commissionCents, o.currency, lang)}</b>
                </p>
                {o.next.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {o.next.map((to) => (
                      <form key={to} action={move}>
                        <input type="hidden" name="order" value={o.id} />
                        <input type="hidden" name="to" value={to} />
                        <input type="hidden" name="show" value={show} />
                        <button className={to === "cancelled" ? `${quiet} text-danger` : primary} title={to === "cancelled" ? w.bt_cancelNote : undefined}>
                          {moveWord(w, to)}
                        </button>
                      </form>
                    ))}
                  </div>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

// Products

const stockText = (w: PanelWords, p: CatalogProduct): string => {
  const v = variantsOf(p);
  const total = v ? v.items.filter((i) => i.active).reduce<number | null>((n, i) => (n === null || i.stock === null ? null : n + i.stock), 0) : p.stock;
  if (total === null) return w.bt_notCounted;
  return total <= 0 ? w.bt_out : fill(w.bt_inStock, { n: total });
};

export function BoutiqueProductsSection({ w, lang, base, items, total, perPage, page, q, currency, assetUrl }: {
  w: PanelWords; lang: PanelLang; base: string; items: CatalogProduct[]; total: number; perPage: number; page: number; q: string; currency: string; assetUrl: (id: string) => string;
}) {
  const pages = Math.max(1, Math.ceil(total / perPage));
  const link = (p: number) => `${base}?tab=products&lang=${lang}&page=${p}${q ? `&q=${encodeURIComponent(q)}` : ""}`;
  return (
    <Card
      title={w.bt_productsTitle}
      text={w.bt_productsHint}
      aside={
        <Link href={`${base}?tab=products&lang=${lang}&edit=new`} className={`${primary} no-underline`}>
          <Icon name="add" size={18} />
          {w.bt_addProduct}
        </Link>
      }
    >
      <form action={base} className="mb-5 flex gap-2">
        <input type="hidden" name="tab" value="products" />
        <input type="hidden" name="lang" value={lang} />
        <input name="q" defaultValue={q} placeholder={w.bt_search} className={`${field} min-w-0 flex-1`} />
        <button className={quiet}>
          <Icon name="search" size={16} />
        </button>
      </form>
      {items.length === 0 ? (
        <p className="m-0 rounded-2xl bg-sand px-5 py-8 text-center text-[15px] text-muted">{q ? w.bt_noMatch : w.bt_noProducts}</p>
      ) : (
        <ul className="m-0 flex list-none flex-col divide-y divide-line-soft p-0">
          {items.map((p) => (
            <li key={p.id} className="flex items-center gap-4 py-3.5">
              {p.imageAssetIds[0] ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={assetUrl(p.imageAssetIds[0])} alt="" className="h-14 w-14 flex-none rounded-2xl object-cover" />
              ) : (
                <span className="flex h-14 w-14 flex-none items-center justify-center rounded-2xl bg-sand text-faint">
                  <Icon name="image" size={20} />
                </span>
              )}
              <div className="min-w-0 flex-1">
                <p className="m-0 truncate text-[15px] font-bold text-ink">
                  {p.name} {p.active ? null : <span className="ms-1 rounded-full bg-sand px-2 py-0.5 text-[11px] font-bold text-faint">{w.bt_hidden}</span>}
                </p>
                <p className="m-0 text-[13px] text-muted">
                  <span dir="ltr">{formatCents(p.salePriceCents ?? p.priceCents, currency, lang)}</span> · {stockText(w, p)}
                </p>
              </div>
              <Link href={`${base}?tab=products&lang=${lang}&edit=${p.id}`} className={`${quiet} no-underline`}>
                {w.bt_edit}
              </Link>
            </li>
          ))}
        </ul>
      )}
      {pages > 1 ? (
        <div className="mt-5 flex items-center justify-center gap-2">
          {page > 1 ? (
            <Link href={link(page - 1)} className={`${quiet} no-underline`}>
              <Icon name="chevron_left" size={18} />
            </Link>
          ) : null}
          <span className="text-sm font-bold text-muted" dir="ltr">
            {page} / {pages}
          </span>
          {page < pages ? (
            <Link href={link(page + 1)} className={`${quiet} no-underline`}>
              <Icon name="chevron_right" size={18} />
            </Link>
          ) : null}
        </div>
      ) : null}
    </Card>
  );
}

const amount = (cents: number | null | undefined) => (cents === null || cents === undefined ? "" : cents % 100 === 0 ? String(cents / 100) : (cents / 100).toFixed(2));

const Label = ({ text, hint, children }: { text: string; hint?: string; children: React.ReactNode }) => (
  <label className="flex flex-col gap-1.5">
    <span className="text-sm font-bold text-ink-2">{text}</span>
    {children}
    {hint ? <span className="text-[13px] text-faint">{hint}</span> : null}
  </label>
);

export function BoutiqueProductEditor({ w, lang, base, product, categories, currency, error, saved, save, remove, assetUrl }: {
  w: PanelWords; lang: PanelLang; base: string; product: CatalogProduct | null; categories: CatalogCategory[]; currency: string; error: string | null; saved: boolean;
  save: (f: FormData) => Promise<void>; remove: (f: FormData) => Promise<void>; assetUrl: (id: string) => string;
}) {
  const sc = sizesAndColours(product);
  const v = product ? variantsOf(product) : null;
  const combos = v ? (sc.editable ? allCombinations(v.attributes) : v.items.map((i) => i.values)) : [];
  const stockOf = new Map((v?.items ?? []).map((i) => [comboKey(i.values), i.stock]));
  const chosen = new Set(product?.categoryIds ?? []);
  return (
    <div className="flex flex-col gap-6">
      <Link href={`${base}?tab=products&lang=${lang}`} className="inline-flex items-center gap-1.5 self-start text-sm font-bold text-accent no-underline">
        <Icon name={lang === "ar" ? "chevron_right" : "chevron_left"} size={18} />
        {w.bt_back}
      </Link>
      <form action={save} className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <input type="hidden" name="id" value={product?.id ?? "new"} />
        <div className="flex flex-col gap-6">
          <Card title={product ? product.name : w.bt_newTitle}>
            {error ? <Notice tone="error" text={error} /> : null}
            {saved ? <Notice tone="ok" text={w.bt_saved} /> : null}
            <div className="flex flex-col gap-4">
              <Label text={w.bt_name}>
                <input name="name" required maxLength={120} defaultValue={product?.name ?? ""} className={field} />
              </Label>
              <Label text={w.bt_description}>
                <textarea name="description" rows={5} maxLength={5000} defaultValue={product?.description ?? ""} className={`${field} h-auto py-2.5`} />
              </Label>
              <div className="grid gap-4 sm:grid-cols-2">
                <Label text={fill(w.bt_price, { currency })}>
                  <input name="price" required inputMode="decimal" dir="ltr" defaultValue={amount(product?.priceCents)} className={field} />
                </Label>
                <Label text={fill(w.bt_salePrice, { currency })} hint={w.bt_salePriceHint}>
                  <input name="salePrice" inputMode="decimal" dir="ltr" defaultValue={amount(product?.salePriceCents)} className={field} />
                </Label>
              </div>
            </div>
          </Card>
          <Card title={`${w.bt_sizes} · ${w.bt_colours}`} text={sc.editable ? undefined : w.bt_ownerVariants}>
            <div className="flex flex-col gap-4">
              {sc.editable ? (
                <div className="grid gap-4 sm:grid-cols-2">
                  <Label text={w.bt_sizes} hint={w.bt_sizesHint}>
                    <input name="sizes" defaultValue={sc.sizes.join(", ")} className={field} />
                  </Label>
                  <Label text={w.bt_colours} hint={w.bt_coloursHint}>
                    <input name="colours" defaultValue={sc.colours.join(", ")} className={field} />
                  </Label>
                </div>
              ) : null}
              {combos.length > 0 ? (
                <div>
                  <p className="mt-0 mb-1 text-sm font-bold text-ink-2">{w.bt_comboStock}</p>
                  <p className="mt-0 mb-3 text-[13px] text-faint">{w.bt_comboStockHint}</p>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {combos.map((values) => {
                      const key = comboKey(values);
                      const current = stockOf.get(key);
                      return (
                        <label key={key} className="flex items-center gap-3 rounded-xl bg-sand px-3.5 py-2">
                          <span className="min-w-0 flex-1 truncate text-sm font-semibold text-ink">{values.join(" · ")}</span>
                          <input name={`stock:${key}`} inputMode="numeric" dir="ltr" defaultValue={current === undefined ? "0" : current === null ? "" : String(current)} className={`${field} h-9 w-24 text-center`} />
                        </label>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <Label text={w.bt_stock} hint={w.bt_stockHint}>
                  <input name="stock" inputMode="numeric" dir="ltr" defaultValue={product?.stock === null || product?.stock === undefined ? "" : String(product.stock)} className={`${field} sm:w-48`} />
                </Label>
              )}
            </div>
          </Card>
        </div>
        <div className="flex flex-col gap-6">
          <Card title={w.bt_photos} text={w.bt_photosHint}>
            {product?.imageAssetIds.length ? (
              <div className="mb-4 grid grid-cols-3 gap-3">
                {product.imageAssetIds.map((a) => (
                  <label key={a} className="flex flex-col items-center gap-1.5">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={assetUrl(a)} alt="" className="aspect-square w-full rounded-2xl object-cover" />
                    <span className="flex items-center gap-1.5 text-[13px] font-semibold text-muted">
                      <input type="checkbox" name="removePhoto" value={a} />
                      {w.bt_removePhoto}
                    </span>
                  </label>
                ))}
              </div>
            ) : null}
            <input type="file" name="photos" multiple accept="image/jpeg,image/png,image/webp" className="text-sm" />
          </Card>
          <Card title={w.bt_categories}>
            {categories.length === 0 ? (
              <p className="m-0 text-[15px] text-muted">{w.bt_noCategories}</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {categories.map((c) => (
                  <label key={c.id} className="flex items-center gap-2 rounded-xl border border-line px-3 py-2 text-sm font-semibold text-ink">
                    <input type="checkbox" name="categoryIds" value={c.id} defaultChecked={chosen.has(c.id)} />
                    {c.names?.[lang] || c.name}
                  </label>
                ))}
              </div>
            )}
          </Card>
          <Card title={w.bt_shown}>
            <label className="flex items-center gap-3 text-[15px] font-semibold text-ink">
              <input type="checkbox" name="active" value="1" defaultChecked={product?.active ?? true} />
              {w.bt_shown}
            </label>
          </Card>
          <button className={`${primary} h-12`}>{w.bt_save}</button>
        </div>
      </form>
      {product ? (
        <form action={remove} className="flex flex-wrap items-center gap-3">
          <input type="hidden" name="id" value={product.id} />
          <button className={`${quiet} text-danger`}>
            <Icon name="delete" size={16} />
            {w.bt_delete}
          </button>
          <span className="text-[13px] text-faint">{w.bt_deleteNote}</span>
        </form>
      ) : null}
    </div>
  );
}

// Statement

export function BoutiqueStatementSection({ w, lang, base, month, months, statement, currency, csvHref }: { w: PanelWords; lang: PanelLang; base: string; month: string; months: string[]; statement: BoutiqueStatement; currency: string; csvHref: string }) {
  const money = (cents: number) => formatCents(cents, currency, lang);
  const tiles = [
    { label: w.bt_orders, value: statement.orders.toLocaleString() },
    { label: w.bt_partTotal, value: money(statement.salesCents) },
    { label: w.bt_commission, value: money(statement.commissionCents) },
  ];
  return (
    <Card
      title={w.bt_statementTitle}
      text={w.bt_statementHint}
      aside={
        <div className="flex flex-wrap items-center gap-2">
          <form action={base} className="flex items-center gap-2">
            <input type="hidden" name="tab" value="statement" />
            <input type="hidden" name="lang" value={lang} />
            <DefaultSelect name="month" defaultValue={month} className={field}>
              {months.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </DefaultSelect>
            <button className={quiet}>{w.month}</button>
          </form>
          {/* 289.12 The month shown, as a CSV file (the same statement as below). */}
          <a href={csvHref} className={`${quiet} no-underline`} data-boutique-csv={month}>
            <Icon name="download" size={16} />
            {w.bt_downloadCsv}
          </a>
        </div>
      }
    >
      <div className="mb-6 flex items-center justify-between rounded-[20px] bg-success-bg px-6 py-5">
        <span className="text-sm font-bold text-success">{w.bt_net}</span>
        <span className="text-3xl font-extrabold text-success" dir="ltr">
          {money(statement.netCents)}
        </span>
      </div>
      <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {tiles.map((s) => (
          <div key={s.label} className="rounded-2xl bg-sand px-4 py-3.5">
            <p className="m-0 text-xs font-semibold text-muted">{s.label}</p>
            <p className="mt-1 mb-0 text-lg font-extrabold text-ink" dir="ltr">
              {s.value}
            </p>
          </div>
        ))}
      </div>
      {statement.rows.length === 0 ? (
        <p className="m-0 rounded-2xl bg-sand px-5 py-8 text-center text-[15px] text-muted">{w.bt_noStatement}</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-start text-sm">
            <thead>
              <tr className="text-xs text-muted">
                <th className="py-2 text-start font-semibold">{w.bt_order}</th>
                <th className="py-2 text-start font-semibold">{w.bt_date}</th>
                <th className="py-2 text-end font-semibold">{w.bt_partTotal}</th>
                <th className="py-2 text-end font-semibold">{w.bt_commission}</th>
                <th className="py-2 text-end font-semibold">{w.bt_net}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line-soft">
              {statement.rows.map((r) => (
                <tr key={r.orderId}>
                  <td className="py-2.5 font-bold text-ink">#{orderNumber({ id: r.orderId })}</td>
                  <td className="py-2.5 text-muted" dir="ltr">
                    {r.paidAt.toISOString().slice(0, 10)}
                  </td>
                  <td className="py-2.5 text-end" dir="ltr">
                    {money(r.salesCents)}
                  </td>
                  <td className="py-2.5 text-end" dir="ltr">
                    {money(r.commissionCents)}
                  </td>
                  <td className="py-2.5 text-end font-bold text-success" dir="ltr">
                    {money(r.netCents)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}
