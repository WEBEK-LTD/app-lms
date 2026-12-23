import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { deleteBoutiqueAction, deleteBoutiqueStaffAction, setBoutiqueStaffActiveAction } from "@/app/actions/boutiques";
import { DefaultSelect } from "@/components/default-select";
import { SubmitButton } from "@/components/form";
import { Icon } from "@/components/icon";
import { Badge, btn, Notice, PageHeader, Section } from "@/components/ui";
import { Stat, StatRow, Thumb } from "@/components/page-kit";
import { assetUrl } from "@/lib/assets";
import { requireClient } from "@/lib/auth/session";
import { getBoutique, loadBoutiqueStatement, statementMonths } from "@/lib/catalog/boutiques";
import { centsToDecimal, formatCents } from "@/lib/catalog/money";
import { catalogSettings, orderNumber } from "@/lib/catalog/settings";
import { getStore } from "@/lib/data";
import { dashboardText } from "@/lib/dashboard-lang";
import { monthBounds } from "@/lib/market/panel-pages";
import { ConfirmButton } from "../../../chat/forms";
import { percentOf } from "../../../restaurants/parts";
import { CatalogTabs } from "../../tabs";
import { BoutiqueForm, BoutiqueStaffForm } from "../forms";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await dashboardText()).t("boutiques.tab") };
}

/** 289 One boutique: its details and your commission, its staff (who sign in to the partner panel) and its monthly statement. */
export default async function BoutiquePage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ added?: string; month?: string }> }) {
  const { app } = await requireClient("catalog");
  if (!app || app.connector?.kind !== "catalog") notFound();
  const { id } = await params;
  const query = await searchParams;
  const store = await getStore();
  const boutique = await getBoutique(store, app.id, Number(id));
  if (!boutique) notFound();
  const { t, lang, num } = await dashboardText();
  const currency = catalogSettings(app).currency;
  const now = new Date();
  const { from, to, month } = monthBounds(query.month ?? null, now);
  const [staff, statement] = await Promise.all([store.listRestaurantStaff(app.id, boutique.id), loadBoutiqueStatement(store, app.id, boutique.id, from, to)]);
  const money = (cents: number) => formatCents(cents, currency, lang);
  const roleKey = (r: string | undefined) => (r === "owner" ? "boutiques.role_owner" : r === "orders" ? "boutiques.role_orders" : "boutiques.role_manager") as "boutiques.role_owner";
  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        back={{ href: "/dashboard/catalog/boutiques", label: t("boutiques.back") }}
        title={boutique.name}
        description={[boutique.area ?? "", t("boutiques.shareLine", { percent: percentOf(boutique.commissionBp) })].filter(Boolean).join(" · ")}
        actions={
          <a href={`/partner/${encodeURIComponent(app.id)}?lang=${lang}`} target="_blank" rel="noreferrer" className={`${btn.secondary} h-11`}>
            <Icon name="open_in_new" size={20} />
            {t("boutiques.panelLink")}
          </a>
        }
      />
      <CatalogTabs app={app} />
      {query.added ? (
        <Notice tone="success" icon="check_circle">
          {t("boutiques.added")}
        </Notice>
      ) : null}

      <Section titleId="h-boutique-details" title={t("boutiques.formAbout")}>
        <BoutiqueForm
          currency={currency}
          boutique={{
            id: boutique.id,
            name: boutique.name,
            description: boutique.description ?? "",
            phone: boutique.phone ?? "",
            area: boutique.area ?? "",
            commission: percentOf(boutique.commissionBp),
            commissionFixed: boutique.commissionFixed ? centsToDecimal(boutique.commissionFixed, currency) : "",
            position: String(boutique.position),
            active: boutique.active,
            paused: boutique.paused === true,
            logoUrl: boutique.logoAssetId ? assetUrl(boutique.logoAssetId) : null,
            coverUrl: boutique.coverAssetId ? assetUrl(boutique.coverAssetId) : null,
          }}
        />
      </Section>

      <Section titleId="h-boutique-staff" title={t("boutiques.staffTitle")} description={t("boutiques.staffHint")}>
        {staff.length === 0 ? <p className="m-0 text-[15px] text-muted">{t("boutiques.noStaff")}</p> : null}
        <ul className="m-0 flex list-none flex-col p-0">
          {staff.map((person, pi) => (
            <li key={person.id} className="flex flex-wrap items-center gap-3 border-t border-line-soft py-3 first:border-t-0 first:pt-0" data-boutique-staff={person.id}>
              <Thumb icon="person" shape="round" tint={pi} />
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="text-[15px] font-bold">{person.name}</span>
                <span className="text-[13px] text-muted" dir="ltr">
                  {person.email ?? person.phone}
                </span>
              </span>
              <Badge tone="neutral">{t(roleKey(person.role))}</Badge>
              {person.active ? null : <Badge tone="warn">{t("boutiques.staffOff")}</Badge>}
              <form action={setBoutiqueStaffActiveAction}>
                <input type="hidden" name="id" value={person.id} />
                <input type="hidden" name="active" value={person.active ? "false" : "true"} />
                <SubmitButton variant="secondary" className="h-9">
                  {t(person.active ? "boutiques.turnOff" : "boutiques.turnOn")}
                </SubmitButton>
              </form>
              <form action={deleteBoutiqueStaffAction}>
                <input type="hidden" name="id" value={person.id} />
                <ConfirmButton confirm={t("boutiques.removeStaffConfirm", { name: person.name })} className={`${btn.danger} h-9 px-3.5 text-sm`}>
                  {t("boutiques.removeStaff")}
                </ConfirmButton>
              </form>
            </li>
          ))}
        </ul>
        <div className="border-t border-line-soft pt-4">
          <BoutiqueStaffForm boutique={boutique.id} />
        </div>
      </Section>

      <Section titleId="h-boutique-statement" title={t("boutiques.statementTitle")} description={t("boutiques.statementHint")}>
        <form className="flex flex-wrap items-end gap-2">
          <label className="flex flex-col gap-1.5 text-sm font-semibold">
            {t("boutiques.month")}
            <DefaultSelect name="month" defaultValue={month} className="input" dir="ltr">
              {statementMonths(now).map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </DefaultSelect>
          </label>
          <button type="submit" className={`${btn.secondary} h-11`}>
            {t("boutiques.show")}
          </button>
          {/* 289.12 The month shown, as a CSV file (the same statement as below). */}
          <a href={`/api/dashboard/boutiques/${boutique.id}/statement?month=${month}`} className={`${btn.secondary} ms-auto h-11`} data-boutique-csv={month}>
            <Icon name="download" size={20} />
            {t("boutiques.downloadCsv")}
          </a>
        </form>
        <StatRow label={t("boutiques.statementTitle")}>
          <Stat icon="receipt_long" label={t("boutiques.orders")} value={num(statement.orders)} />
          <Stat icon="payments" tone="accent" label={t("boutiques.sales")} value={money(statement.salesCents)} />
          <Stat icon="percent" label={t("boutiques.yourCommission")} value={money(statement.commissionCents)} />
          <Stat icon="check_circle" tone="success" label={t("boutiques.net")} value={money(statement.netCents)} />
        </StatRow>
        {statement.rows.length === 0 ? (
          <p className="m-0 text-[15px] text-muted">{t("boutiques.noOrders")}</p>
        ) : (
          <ul className="m-0 flex list-none flex-col p-0 text-[15px]" data-boutique-statement={month}>
            {statement.rows.map((r) => (
              <li key={r.orderId} className="flex flex-wrap items-center justify-between gap-2 border-t border-line-soft py-2.5 first:border-t-0">
                <span className="font-semibold">{t("boutiques.orderNumber", { number: orderNumber({ id: r.orderId }) })}</span>
                <span className="text-muted" dir="ltr">
                  {money(r.salesCents)} − {money(r.commissionCents)} = {money(r.netCents)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Section>

      <form action={deleteBoutiqueAction} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-white p-5">
        <input type="hidden" name="boutique" value={boutique.id} />
        <span className="flex min-w-0 flex-[1_1_260px] flex-col gap-0.5">
          <span className="text-[15px] font-bold">{t("boutiques.deleteTitle")}</span>
          <span className="text-sm leading-relaxed text-ink-4">{t("boutiques.deleteNote")}</span>
        </span>
        <ConfirmButton confirm={t("boutiques.deleteConfirm", { name: boutique.name })} className={`${btn.danger} h-10 px-4`}>
          <Icon name="delete" size={18} />
          {t("boutiques.delete")}
        </ConfirmButton>
      </form>
    </div>
  );
}
