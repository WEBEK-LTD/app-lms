import "./realty.css";
import Link from "next/link";
import type { ReactNode } from "react";
import { Icon } from "@/components/icon";
import type { DashKey, DashT } from "@/i18n/dashboard";
import { REALTY_UNIT_STATUSES, type RealtyUnitStatus } from "@/lib/realty/types";

/** 310 What the real estate company's pages share. */

export function RealtyPage({ title, intro, back, actions, children }: { title: ReactNode; intro?: ReactNode; back?: { href: string; label: string }; actions?: ReactNode; children: ReactNode }) {
  return (
    <div className="rl mx-auto w-full max-w-[1240px]">
      <header className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div className="min-w-0">
          {back ? (
            <Link href={back.href} className="mb-1 inline-flex min-h-8 print:hidden items-center gap-1 text-sm font-semibold text-(--sp-muted) no-underline hover:text-(--sp-ink)">
              <Icon name="arrow_back" size={18} />
              {back.label}
            </Link>
          ) : null}
          <h1 className="m-0 text-[28px] leading-tight font-bold break-words text-(--sp-ink) sm:text-[34px]">
            <bdi>{title}</bdi>
          </h1>
          {intro ? <p className="m-0 mt-1 max-w-[640px] text-[15px] leading-relaxed text-(--sp-muted)">{intro}</p> : null}
        </div>
        {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
      </header>
      {children}
    </div>
  );
}

export function NotRealty({ title, t }: { title: string; t: DashT }) {
  return (
    <RealtyPage title={title}>
      <p className="m-0 text-[15px] text-(--sp-muted)">{t("realty.notHere")}</p>
    </RealtyPage>
  );
}

export function Card({ title, aside, children, id }: { title?: ReactNode; aside?: ReactNode; children: ReactNode; id?: string }) {
  return (
    <section id={id} className="rl-card flex flex-col gap-4 p-5 sm:p-6">
      {title || aside ? (
        <div className="flex flex-wrap items-center justify-between gap-3">
          {title ? <h2 className="m-0 text-[19px] font-bold text-(--sp-ink)">{title}</h2> : <span />}
          {aside}
        </div>
      ) : null}
      {children}
    </section>
  );
}

export function Empty({ title, children, action }: { title: ReactNode; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="rl-card flex flex-col items-center gap-2 px-6 py-14 text-center">
      <p className="m-0 text-[20px] font-bold text-(--sp-ink)">{title}</p>
      {children ? <p className="m-0 max-w-[460px] text-[15px] leading-relaxed text-(--sp-muted)">{children}</p> : null}
      {action ? <div className="flex flex-wrap justify-center gap-2 pt-3">{action}</div> : null}
    </div>
  );
}

export type UnitCounts = Record<RealtyUnitStatus, number>;
export const NO_UNITS: UnitCounts = { available: 0, held: 0, reserved: 0, sold: 0 };

/** How many units are in each state: a bar, and the numbers under it. */
export function UnitsBar({ counts, t }: { counts: UnitCounts; t: DashT }) {
  const shown = REALTY_UNIT_STATUSES.filter((s) => counts[s] > 0 || s !== "held");
  return (
    <div className="flex flex-col gap-2">
      <div className="rl-bar" aria-hidden="true">
        {shown.map((s) => (counts[s] ? <i key={s} data-s={s} style={{ flexGrow: counts[s] }} /> : null))}
      </div>
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-(--sp-muted)">
        {shown.map((s) => (
          <span key={s} className="inline-flex items-center gap-1.5">
            <span className="rl-dot" data-s={s} />
            {t(`realty.unit_${s}` as DashKey)} <b className="font-semibold text-(--sp-ink) tabular-nums">{counts[s]}</b>
          </span>
        ))}
      </div>
    </div>
  );
}
