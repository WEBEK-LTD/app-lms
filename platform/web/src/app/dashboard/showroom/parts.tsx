import Link from "next/link";
import type { ReactNode } from "react";
import { Badge, btn } from "@/components/ui";
import type { DashKey, DashT } from "@/i18n/dashboard";
import { richText } from "@/i18n/rich";
import { paymentsSetUp } from "@/lib/catalog/settings";
import type { App, ShowroomInquiryStatus, ShowroomPaymentStatus, ShowroomRentalStatus, ShowroomSecurityStatus, ShowroomSellStatus, ShowroomTestDriveStatus, ShowroomVehicleStatus } from "@/lib/data/types";
import { hasFeature, type PlanInfo } from "@/lib/plans";

/** 260 What the Cars, Rentals, Test drives, Cars offered, Inquiries and Showroom settings pages share. */

export const isShowroom = (app: App | null): app is App => app?.connector?.kind === "showroom";

export function NotShowroom({ title, t }: { title: string; t: DashT }) {
  return (
    <div className="flex max-w-[620px] flex-col gap-3">
      <h1 className="m-0 text-[26px] leading-tight font-extrabold tracking-[-0.5px] break-words sm:text-[30px]">{title}</h1>
      <p className="m-0 text-[15px] leading-relaxed text-ink-4">{t("showroom.notHere")}</p>
    </div>
  );
}

/** The showroom isn't in the plan yet: everything can be set up, the app shows the cars once it is. */
export function ShowroomPlanNotice({ app, plan, t }: { app: App; plan: PlanInfo | null; t: DashT }) {
  if (!plan || hasFeature(plan, "car_showroom") || app.demo) return null;
  return (
    <p role="note" className="m-0 rounded-xl bg-peach-soft px-4 py-3 text-[15px] leading-relaxed">
      {richText(t("showroom.notOnPlan"), { link: (chunk) => <Link href="/dashboard/license">{chunk}</Link> })}
    </p>
  );
}

/** Rentals are paid in the app: without the payment page the app doesn't offer them. */
export function PaymentsNotice({ app, t }: { app: App; t: DashT }) {
  if (paymentsSetUp(app)) return null;
  return (
    <p role="note" className="m-0 rounded-xl bg-sand px-4 py-3 text-[15px] leading-relaxed">
      {richText(t("showroom.paymentsMissing"), { link: (chunk) => <Link href="/dashboard/payments">{chunk}</Link> })}
    </p>
  );
}

export function Facts({ rows }: { rows: [string, ReactNode][] }) {
  return (
    <dl className="m-0 grid gap-x-6 gap-y-2 text-[15px] sm:grid-cols-[180px_1fr]">
      {rows.map(([k, v], i) => (
        <div key={`${k}-${i}`} className="contents">
          <dt className="font-semibold text-muted">{k}</dt>
          <dd className="m-0 break-words">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

/** The list pages' filter chips. */
export function Filters({ base, current, filters, t }: { base: string; current: string; filters: readonly { id: string; key: DashKey }[]; t: DashT }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {filters.map((f) => (
        <Link key={f.id} href={`${base}${f.id === "all" ? "" : `?filter=${f.id}`}`} aria-current={f.id === current ? "page" : undefined} className={`${btn.secondary} h-9 px-3.5 text-sm aria-[current=page]:border-midnight`}>
          {t(f.key)}
        </Link>
      ))}
    </div>
  );
}

/** Newer and older pages. */
export function Pager({ page, perPage, total, link, t }: { page: number; perPage: number; total: number; link: (page: number) => string; t: DashT }) {
  return (
    <div className="flex justify-between">
      {page > 1 ? (
        <Link href={link(page - 1)} className={`${btn.secondary} h-9 px-3.5 text-sm`}>
          {t("showroom.newer")}
        </Link>
      ) : (
        <span />
      )}
      {page * perPage < total ? (
        <Link href={link(page + 1)} className={`${btn.secondary} h-9 px-3.5 text-sm`}>
          {t("showroom.older")}
        </Link>
      ) : null}
    </div>
  );
}

type Tone = "neutral" | "info" | "success" | "danger" | "warn";

const VEHICLE_TONES: Record<ShowroomVehicleStatus, Tone> = { available: "success", reserved: "warn", sold: "neutral", rented: "info" };
const RENTAL_TONES: Record<ShowroomRentalStatus, Tone> = { awaiting_payment: "warn", confirmed: "success", picked_up: "info", returned: "neutral", cancelled: "neutral" };
const PAYMENT_TONES: Record<ShowroomPaymentStatus, Tone> = { unpaid: "neutral", deposit_paid: "info", paid: "success", refund_due: "danger", refunded: "neutral" };
const SECURITY_TONES: Record<ShowroomSecurityStatus, Tone> = { none: "neutral", due: "neutral", held: "info", return_due: "danger", returned: "neutral" };
const DRIVE_TONES: Record<ShowroomTestDriveStatus, Tone> = { requested: "warn", confirmed: "success", completed: "neutral", cancelled: "neutral" };
const SELL_TONES: Record<ShowroomSellStatus, Tone> = { new: "warn", contacted: "info", offer_made: "info", bought: "success", declined: "neutral" };
const INQUIRY_TONES: Record<ShowroomInquiryStatus, Tone> = { new: "warn", answered: "success", closed: "neutral" };

export const VehicleStatusBadge = ({ status, t }: { status: ShowroomVehicleStatus; t: DashT }) => <Badge tone={VEHICLE_TONES[status]}>{t(`showroom.status_${status}` as DashKey)}</Badge>;
export const RentalStatusBadge = ({ status, t }: { status: ShowroomRentalStatus; t: DashT }) => <Badge tone={RENTAL_TONES[status]}>{t(`showroom.rs_${status}` as DashKey)}</Badge>;
export const PaymentBadge = ({ status, t }: { status: ShowroomPaymentStatus; t: DashT }) => <Badge tone={PAYMENT_TONES[status]}>{t(`showroom.ps_${status}` as DashKey)}</Badge>;
export const SecurityBadge = ({ status, t }: { status: ShowroomSecurityStatus; t: DashT }) => (status === "none" ? null : <Badge tone={SECURITY_TONES[status]}>{t(`showroom.ss_${status}` as DashKey)}</Badge>);
export const TestDriveBadge = ({ status, t }: { status: ShowroomTestDriveStatus; t: DashT }) => <Badge tone={DRIVE_TONES[status]}>{t(`showroom.tds_${status}` as DashKey)}</Badge>;
export const SellBadge = ({ status, t }: { status: ShowroomSellStatus; t: DashT }) => <Badge tone={SELL_TONES[status]}>{t(`showroom.sls_${status}` as DashKey)}</Badge>;
export const InquiryBadge = ({ status, t }: { status: ShowroomInquiryStatus; t: DashT }) => <Badge tone={INQUIRY_TONES[status]}>{t(`showroom.is_${status}` as DashKey)}</Badge>;

/** "Toyota Land Cruiser 2024". */
export const carName = (v: { make: string; model: string; year: number }) => `${v.make} ${v.model} ${v.year}`;
