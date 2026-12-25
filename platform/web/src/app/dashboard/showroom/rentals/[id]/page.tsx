export const dynamic = "force-dynamic";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { showroomRentalAction } from "@/app/actions/showroom";
import { DetailLayout } from "@/components/page-kit";
import { btn, PageHeader, Section } from "@/components/ui";
import type { DashKey } from "@/i18n/dashboard";
import { requireClient } from "@/lib/auth/session";
import { formatCents } from "@/lib/catalog/money";
import { dashboardText } from "@/lib/dashboard-lang";
import { getStore } from "@/lib/data";
import { owedAtPickup } from "@/lib/showroom/pricing";
import { refreshRental, rentalSteps } from "@/lib/showroom/rentals";
import { showroomSettingsOf } from "@/lib/showroom/settings";
import { utcToLocal } from "@/lib/bookings/time";
import { dots } from "@/lib/i18n/sums";
import { ConfirmButton } from "../../../chat/forms";
import { carName, Facts, isShowroom, NotShowroom, PaymentBadge, RentalStatusBadge, SecurityBadge } from "../../parts";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { app } = await requireClient("orders");
  const rental = app ? await (await getStore()).getShowroomRental(app.id, Number((await params).id)) : null;
  return { title: rental?.reference ?? (await dashboardText()).t("showroom.rentals") };
}

/** 260 A rental: the car and days, the customer, the price and how it is paid, and the showroom's next step. */
export default async function ShowroomRentalPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ refused?: string }> }) {
  const { app } = await requireClient("orders");
  const { t, date, lang } = await dashboardText();
  if (!isShowroom(app)) return <NotShowroom title={t("showroom.rentals")} t={t} />;
  const store = await getStore();
  const id = Number((await params).id);
  const found = Number.isSafeInteger(id) ? await store.getShowroomRental(app.id, id) : null;
  if (!found) notFound();
  const now = new Date();
  const r = await refreshRental(store, found, now);
  const settings = showroomSettingsOf(await store.getShowroomSettings(app.id), app);
  const refused = (await searchParams).refused;
  const money = (cents: number) => formatCents(cents, r.currency, lang);
  const p = r.price;
  const owed = owedAtPickup(r);
  const step = (name: string, label: string, confirm?: string) => (
    <form key={name} action={showroomRentalAction} className="flex flex-col gap-2">
      <input type="hidden" name="id" value={r.id} />
      <input type="hidden" name="step" value={name} />
      {confirm ? (
        <>
          <label htmlFor="rental-reason" className="text-sm font-semibold">
            {t("showroom.cancelReason")}
          </label>
          <input id="rental-reason" name="reason" maxLength={300} className="input" />
          <ConfirmButton confirm={confirm} className={`${btn.danger} h-10 px-4 text-sm`}>
            {label}
          </ConfirmButton>
        </>
      ) : (
        <button type="submit" className={`${btn.secondary} h-10 px-4 text-sm`}>
          {label}
        </button>
      )}
    </form>
  );
  return (
    <div className="flex flex-col gap-6">
      <PageHeader back={{ href: "/dashboard/showroom/rentals", label: t("showroom.backToRentals") }} title={t("showroom.rental", { reference: r.reference })} description={date(r.createdAt)} />
      {refused ? (
        <p role="alert" className="m-0 rounded-xl bg-danger-bg px-4 py-3 text-[15px] font-semibold text-danger">
          {refused === "taken" ? t("showroom.refusedTaken") : t("showroom.refusedChanged")}
        </p>
      ) : null}
      <DetailLayout
        main={
          <>
            <Section titleId="h-rental" title={t("showroom.car")}>
              <Facts
                rows={[
                  [t("showroom.car"), r.vehicleId ? <Link href={`/dashboard/showroom/vehicles/${r.vehicleId}`}>{carName(r.vehicle)}</Link> : carName(r.vehicle)],
                  [t("showroom.dates"), `${r.pickupDate} → ${r.returnDate} · ${t("showroom.days", { count: p.days })}`],
                  [t("showroom.pickup"), `${r.pickupTime} · ${r.delivery ? t("showroom.deliveryTo", { address: r.delivery.address }) : t("showroom.pickupAtShowroom")}`],
                  ...(r.insurance ? [[t("showroom.insuranceLine"), t("showroom.insuranceIncluded")] as [string, string]] : []),
                  [t("showroom.contact"), dots(lang, [r.contact.name, r.contact.phone, r.contact.email])],
                  ...(r.note ? [[t("showroom.note"), r.note] as [string, string]] : []),
                  ...(r.cancellation ? [[t("showroom.rs_cancelled"), [t("showroom.cancelledBy", { by: t(`showroom.by_${r.cancellation.by}` as DashKey) }), r.cancellation.reason].filter(Boolean).join(" · ")] as [string, string]] : []),
                ]}
              />
            </Section>
            <Section titleId="h-price" title={t("showroom.priceSection")}>
              <Facts
                rows={[
                  [`${t("showroom.rentLine")} · ${t("showroom.days", { count: p.days })}`, money(p.rentCents)],
                  ...(p.insuranceCents ? [[t("showroom.insuranceLine"), money(p.insuranceCents)] as [string, string]] : []),
                  ...(p.deliveryCents ? [[t("showroom.deliveryLine"), money(p.deliveryCents)] as [string, string]] : []),
                  [t("showroom.total"), money(p.totalCents)],
                  [t("showroom.payNow"), money(p.payNowCents)],
                  ...(p.atPickupCents ? [[t("showroom.atPickup"), money(p.atPickupCents)] as [string, string]] : []),
                  ...(p.securityMode !== "none" && p.securityCents ? [[`${t("showroom.security")} · ${t(`showroom.sm_${p.securityMode}` as DashKey)}`, money(p.securityCents)] as [string, string]] : []),
                  [t("showroom.dueNow"), money(p.dueNowCents)],
                ]}
              />
            </Section>
            {r.changes.length ? (
              <Section titleId="h-history" title={t("showroom.history")}>
                <Facts rows={r.changes.map((c) => [date(new Date(c.at)), c.what] as [string, string])} />
              </Section>
            ) : null}
          </>
        }
        side={
          <Section titleId="h-payment" title={t("showroom.payment")}>
            <div className="flex flex-wrap gap-2">
              <RentalStatusBadge status={r.status} t={t} />
              <PaymentBadge status={r.paymentStatus} t={t} />
              <SecurityBadge status={r.securityStatus} t={t} />
            </div>
            <Facts
              rows={[
                [t("showroom.paid"), money(r.paidCents)],
                ...(owed > 0 && (r.status === "awaiting_payment" || r.status === "confirmed") ? [[t("showroom.owed"), money(owed)] as [string, string]] : []),
                ...(r.refundCents > 0 ? [[t("showroom.refundDue"), money(r.refundCents)] as [string, string]] : []),
                ...(r.status === "awaiting_payment" && r.holdUntil ? [[t("showroom.rs_awaiting_payment"), t("showroom.holdUntil", { time: utcToLocal(r.holdUntil, settings.timeZone).time })] as [string, string]] : []),
              ]}
            />
            <div className="flex flex-col gap-2">
              {rentalSteps(r).map((s) => step(s, t(`showroom.step_${s}` as DashKey), s === "cancel" ? t("showroom.cancelConfirm", { reference: r.reference }) : undefined))}
              <Link href="/dashboard/chat" className={`${btn.secondary} h-10 px-4 text-sm`}>
                {t("showroom.messageCustomer")}
              </Link>
            </div>
          </Section>
        }
      />
    </div>
  );
}
