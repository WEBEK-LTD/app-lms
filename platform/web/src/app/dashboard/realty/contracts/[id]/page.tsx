export const dynamic = "force-dynamic";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import type { DashKey } from "@/i18n/dashboard";
import { utcToLocal } from "@/lib/bookings/time";
import { dashboardText } from "@/lib/dashboard-lang";
import { maySee, realtyPage, realtyPeople, settingsOf } from "@/lib/realty/access";
import { paymentsState } from "@/lib/realty/contracts";
import { priceField, realtyMoney } from "@/lib/realty/pricing";
import { getRealtyStore } from "@/lib/realty/store/server";
import { Card, NotRealty, RealtyPage } from "../../parts";
import { ContractEditor } from "../form";
import { CommissionButton, ContractActions, PaidButton } from "../work";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await dashboardText()).t("realty.contract") };
}

/** 310 A contract: what was agreed, its payments, and what comes next. Printed, it is the paper to sign. */
export default async function RealtyContractPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ edit?: string }> }) {
  const desk = await realtyPage("messages");
  const { t, lang, date } = await dashboardText();
  if (!desk) return <NotRealty title={t("realty.contract")} t={t} />;
  const id = Number((await params).id);
  const store = await getRealtyStore();
  const app = desk.app.id;
  const contract = Number.isSafeInteger(id) && id > 0 ? await store.getContract(app, id) : null;
  if (!contract || !maySee(desk, contract)) notFound();
  const [settings, payments, lead, people] = await Promise.all([settingsOf(desk.app), store.listInstalments({ appId: app, contractId: id }), contract.leadId === null ? null : store.getLead(app, contract.leadId), realtyPeople(desk.context)]);
  const today = utcToLocal(new Date(), settings.timeZone).date;
  const state = paymentsState(payments, today);
  const money = (cents: number) => realtyMoney(cents, settings.currency, lang);
  const day = (iso: string) => date(new Date(`${iso}T12:00:00Z`), { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  const signed = contract.status === "signed";
  const back = { href: "/dashboard/realty/contracts", label: t("realty.contracts") };
  const title = t("realty.contractN", { number: contract.number });
  if ((await searchParams).edit && (contract.status === "draft" || contract.status === "sent"))
    return (
      <RealtyPage back={{ href: `/dashboard/realty/contracts/${id}`, label: title }} title={t("realty.cEdit")} intro={contract.status === "sent" ? t("realty.cEditSent") : undefined}>
        <Card>
          <ContractEditor contract={id} currency={settings.currency} initial={{ price: priceField(contract.priceCents, settings.currency), down: priceField(contract.downCents || null, settings.currency), years: String(contract.years), every: contract.every, startsOn: contract.startsOn, commissionPercent: String(contract.commissionPercent), terms: contract.terms ?? "" }} />
        </Card>
      </RealtyPage>
    );
  const line = (label: string, value: ReactNode) => (
    <div className="flex flex-wrap justify-between gap-x-6 gap-y-0.5 py-2.5 text-[15.5px]">
      <dt className="text-(--sp-muted)">{label}</dt>
      <dd className="m-0 font-semibold break-words">{value}</dd>
    </div>
  );
  return (
    <RealtyPage
      back={back}
      title={title}
      intro={
        <>
          {t(`realty.contract_${contract.status}` as DashKey)}
          {signed && contract.signedAt ? ` · ${t(contract.signed?.by === "app" ? "realty.signedInApp" : "realty.signedOnPaper", { name: contract.signed?.name ?? contract.clientName, day: date(contract.signedAt, { day: "numeric", month: "long", year: "numeric", timeZone: settings.timeZone }) })}` : null}
        </>
      }
    >
      <div className="rl-two rl-print">
        <div>
          <Card title={t("realty.agreed")}>
            <dl className="m-0 divide-y divide-(--sp-line)">
              {settings.name ? line(t("realty.cOffice"), <bdi>{settings.name}</bdi>) : null}
              {line(
                t("realty.client"),
                lead ? (
                  <Link href={`/dashboard/realty/clients/${lead.id}`} className="text-(--rl-ink)">
                    <bdi>{contract.clientName}</bdi>
                  </Link>
                ) : (
                  <bdi>{contract.clientName}</bdi>
                ),
              )}
              {contract.clientPhone ? line(t("realty.phone"), <bdi dir="ltr">{contract.clientPhone}</bdi>) : null}
              {line(t("realty.cUnit"), <bdi>{[contract.unit, contract.project].filter(Boolean).join(" · ")}</bdi>)}
              {contract.place ? line(t("realty.address"), <bdi>{contract.place}</bdi>) : null}
              {contract.area !== null ? line(t("realty.cArea"), t(`realty.area_${settings.areaUnit}`, { area: contract.area })) : null}
              {line(t("realty.cPriceOf"), money(contract.priceCents))}
            </dl>
          </Card>
          <Card title={t("realty.payments")}>
            <ol className="m-0 list-none divide-y divide-(--sp-line) p-0">
              {payments.map((p) => (
                <li key={p.id} className="flex min-h-[56px] flex-wrap items-center justify-between gap-x-5 gap-y-1 py-2.5">
                  <div className="min-w-0 flex-[1_1_160px]">
                    <p className="m-0 text-[15.5px] font-semibold">{p.seq === 0 ? t("realty.downPayment") : t("realty.instalmentN", { n: p.seq })}</p>
                    <p className={`m-0 text-[14px] ${signed && !p.paidAt && p.dueOn < today ? "rl-late" : "text-(--sp-muted)"}`}>{day(p.dueOn)}</p>
                  </div>
                  <span className="text-[16px] font-semibold tabular-nums">{money(p.amountCents)}</span>
                  {signed ? (
                    <span className="flex items-center gap-3">
                      {p.paidAt ? <span className="text-[14.5px] font-semibold text-(--rl-free)">{t("realty.paid")}</span> : null}
                      {desk.all ? <PaidButton contractId={id} id={p.id} paid={p.paidAt !== null} /> : null}
                    </span>
                  ) : null}
                </li>
              ))}
            </ol>
          </Card>
          {contract.terms ? (
            <Card title={t("realty.cTerms")}>
              <p className="m-0 text-[16px] leading-loose break-words whitespace-pre-line">{contract.terms}</p>
            </Card>
          ) : null}
          <div className="hidden grid-cols-2 gap-10 pt-10 text-[15px] print:grid">
            <p className="m-0 border-t border-black pt-2">{t("realty.signOffice")}</p>
            <p className="m-0 border-t border-black pt-2">{t("realty.signClient")}</p>
          </div>
        </div>
        <div className="print:!hidden">
          {contract.status === "cancelled" ? null : (
            <Card title={t("realty.whatNext")}>
              {contract.status === "sent" ? <p className="m-0 text-[15px] leading-relaxed">{t("realty.cWaiting")}</p> : null}
              <ContractActions id={id} status={contract.status} clientName={contract.clientName} inApp={lead?.userId != null} mayCancel={!signed || desk.all} />
            </Card>
          )}
          {signed ? (
            <Card title={t("realty.paidSoFar")}>
              <div className="rl-bar !h-3" role="img" aria-label={t("realty.paidOf", { paid: money(state.paidCents), price: money(contract.priceCents) })}>
                <i data-s="available" style={{ flexGrow: state.paidCents || 0.001 }} />
                <span style={{ flexGrow: state.leftCents }} />
              </div>
              <dl className="m-0 divide-y divide-(--sp-line)">
                {line(t("realty.paid"), money(state.paidCents))}
                {line(t("realty.left"), money(state.leftCents))}
                {state.late ? line(t("realty.lateMoney"), <span className="rl-late">{money(state.lateCents)}</span>) : null}
              </dl>
            </Card>
          ) : null}
          {contract.commissionCents > 0 && contract.status !== "cancelled" ? (
            <Card title={t("realty.commission")}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="m-0 text-[18px] font-bold">{money(contract.commissionCents)}</p>
                  <p className="m-0 text-[14.5px] text-(--sp-muted)">{[contract.agentId ? (people.find((p) => p.id === contract.agentId)?.name ?? t("realty.someone")) : null, contract.commissionPaidAt ? t("realty.commissionPaid") : t(signed ? "realty.commissionDue" : "realty.commissionAfter")].filter(Boolean).join(" · ")}</p>
                </div>
                {signed && desk.all ? <CommissionButton id={id} paid={contract.commissionPaidAt !== null} /> : null}
              </div>
            </Card>
          ) : null}
        </div>
      </div>
    </RealtyPage>
  );
}
