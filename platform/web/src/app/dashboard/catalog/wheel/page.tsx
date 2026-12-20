import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Badge, EmptyState, Notice, PageHeader, Section, formatDate, formatDateTime } from "@/components/ui";
import { ItemList, ItemRow, Stat, StatRow, Thumb } from "@/components/page-kit";
import { requireClient } from "@/lib/auth/session";
import { catalogSettings } from "@/lib/catalog/settings";
import { defaultWheel, wheelClosed, wheelFormValues } from "@/lib/catalog/wheel";
import { getStore } from "@/lib/data";
import type { CatalogCoupon, HostedUser, StoreWheel, StoreWheelSpin } from "@/lib/data/types";
import { dashboardText } from "@/lib/dashboard-lang";
import { CatalogTabs } from "../tabs";
import { WheelForm } from "./form";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await dashboardText()).t("wheel.tab") };
}

const LATEST = 50;

/** 289.15 Store › Spin wheel: its setup with the wheel beside it, how many spins and wins, the latest spins and their codes. */
export default async function WheelPage() {
  const { app } = await requireClient("catalog");
  if (!app || app.connector?.kind !== "catalog") notFound();
  const { t, lang } = await dashboardText();
  const store = await getStore();
  const now = new Date();
  const currency = catalogSettings(app).currency;
  const [saved, counts, spins, wonIds, coupons] = await Promise.all([
    store.getStoreWheel(app.id),
    store.countStoreWheelSpins(app.id),
    store.listStoreWheelSpins(app.id, { limit: LATEST }),
    store.listStoreWheelCouponIds(app.id),
    store.listCatalogCoupons(app.id),
  ]);
  // Until the owner saves one: the wheel a shop starts from, its labels in the owner's language.
  const starting = defaultWheel(app.id, now);
  const wheel: StoreWheel = saved ?? { ...starting, slices: starting.slices.map((s) => ({ ...s, label: s.kind === "none" ? t("wheel.defaultNone") : t("wheel.defaultPercent", { percent: s.value }) })) };
  const closed = saved ? wheelClosed(saved, now) : "off";
  const status = closed === null ? { tone: "success" as const, text: t("wheel.statusOn") } : closed === "not_started" ? { tone: "info" as const, text: t("wheel.statusNotStarted") } : closed === "ended" ? { tone: "warn" as const, text: t("wheel.statusEnded") } : { tone: "neutral" as const, text: t("wheel.statusOff") };
  const couponOf = new Map(coupons.map((c) => [c.id, c]));
  const used = wonIds.filter((id) => (couponOf.get(id)?.usedCount ?? 0) > 0).length;
  const people = await Promise.all([...new Set(spins.map((s) => s.userId))].map((id) => store.getHostedUser(app.id, id)));
  const customers = new Map(people.filter((u): u is HostedUser => u !== null).map((u) => [u.id, u]));
  const codeState = (spin: StoreWheelSpin, coupon: CatalogCoupon | undefined) => {
    if (!coupon) return { tone: "neutral" as const, text: t("wheel.codeDeleted") };
    if (coupon.usedCount > 0) return { tone: "success" as const, text: t("wheel.codeUsed") };
    const ends = coupon.endsAt ?? spin.expiresAt;
    if (ends && ends.getTime() < now.getTime()) return { tone: "warn" as const, text: t("wheel.codeExpired") };
    return { tone: "info" as const, text: t("wheel.codeOpen") };
  };
  return (
    <div className="flex flex-col gap-5">
      <PageHeader title={t("wheel.tab")} description={t("wheel.intro")} actions={<Badge tone={status.tone}>{status.text}</Badge>} />
      <CatalogTabs app={app} />
      <StatRow label={t("wheel.tab")}>
        <Stat icon="donut_large" label={t("wheel.statSpins")} value={counts.spins} />
        <Stat icon="redeem" tone="accent" label={t("wheel.statWins")} value={counts.wins} />
        <Stat icon="check_circle" tone="success" label={t("wheel.statUsed")} value={used} />
      </StatRow>
      <Notice tone="info" icon="info">
        {t("wheel.studioHint")}
      </Notice>
      <Section titleId="h-wheel-setup" title={t("wheel.setup")}>
        <WheelForm values={wheelFormValues(wheel, currency)} currency={currency} />
      </Section>
      <Section titleId="h-wheel-spins" title={t("wheel.latest")} flush>
        {spins.length === 0 ? (
          <div className="p-5 sm:p-6">
            <EmptyState icon="donut_large" title={t("wheel.none")}>
              {t("wheel.noneText")}
            </EmptyState>
          </div>
        ) : (
          <ItemList>
            {spins.map((spin, i) => {
              const won = spin.code !== null;
              const state = won ? codeState(spin, spin.couponId !== null ? couponOf.get(spin.couponId) : undefined) : null;
              return (
                <ItemRow
                  key={spin.id}
                  media={<Thumb icon={won ? "redeem" : "donut_large"} shape="square" tint={i} />}
                  title={customers.get(spin.userId)?.name ?? t("wheel.customerGone")}
                  meta={[spin.prize.label, formatDateTime(spin.createdAt, lang)].join(" · ")}
                  extra={
                    won ? (
                      <>
                        <code dir="ltr" className="font-mono text-[13px] font-bold text-midnight">
                          {spin.code}
                        </code>
                        {spin.expiresAt ? <span>{t("wheel.validUntil", { date: formatDate(spin.expiresAt, lang) })}</span> : null}
                      </>
                    ) : null
                  }
                  aside={state ? <Badge tone={state.tone}>{state.text}</Badge> : <Badge tone="neutral">{t("wheel.noPrize")}</Badge>}
                />
              );
            })}
          </ItemList>
        )}
      </Section>
    </div>
  );
}
