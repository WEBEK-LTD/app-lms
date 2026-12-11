export const dynamic = "force-dynamic";
import type { Metadata } from "next";
import { PageHeader, Section } from "@/components/ui";
import { requireClient } from "@/lib/auth/session";
import { formatCents, parsePrice } from "@/lib/catalog/money";
import { dashboardText } from "@/lib/dashboard-lang";
import { getStore } from "@/lib/data";
import { appPlan } from "@/lib/entitlements";
import { showroomSettingsFormValues } from "@/lib/showroom/forms";
import { rentalPrice } from "@/lib/showroom/pricing";
import { showroomSettingsOf } from "@/lib/showroom/settings";
import { ShowroomSettingsForm } from "../forms";
import { isShowroom, NotShowroom, PaymentsNotice, ShowroomPlanNotice } from "../parts";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await dashboardText()).t("showroom.settings") };
}

/** A 3-day rental at the showroom's own daily rate (its first car for rent's, else 100 of its currency), as the app would ask for it. */
const SAMPLE_DAYS = 3;

/** 260 The showroom's place and hours, test drives, cars offered, and how rentals are paid. */
export default async function ShowroomSettingsPage() {
  const { app, license } = await requireClient("settings");
  const { t, lang } = await dashboardText();
  if (!isShowroom(app)) return <NotShowroom title={t("showroom.settings")} t={t} />;
  const store = await getStore();
  const [saved, vehicles, plan] = await Promise.all([store.getShowroomSettings(app.id), store.listShowroomVehicles(app.id), appPlan(store, license, new Date())]);
  const settings = showroomSettingsOf(saved, app);
  const rent = vehicles.find((v) => v.listing === "rent" && v.dailyCents);
  const daily = rent?.dailyCents ?? parsePrice("100", settings.currency) ?? 10000;
  const example = rentalPrice(settings, { dailyCents: daily, weeklyCents: null }, { days: SAMPLE_DAYS, insurance: false, delivery: false });
  const money = (cents: number) => formatCents(cents, settings.currency, lang);
  const r = settings.rentals;
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={t("showroom.settings")} description={t("showroom.settingsIntro")} />
      <ShowroomPlanNotice app={app} plan={plan} t={t} />
      <PaymentsNotice app={app} t={t} />
      <Section titleId="h-summary" title={t("showroom.summaryTitle", { daily: money(daily) })}>
        {r.on ? (
          <div className="flex flex-col gap-1 text-[15px] leading-relaxed" data-showroom-summary>
            <p className="m-0">{example.atPickupCents > 0 ? t("showroom.summaryDeposit", { now: money(example.payNowCents), rest: money(example.atPickupCents) }) : t("showroom.summaryFull", { now: money(example.payNowCents) })}</p>
            {r.securityMode === "online" && r.securityCents > 0 ? <p className="m-0">{t("showroom.summarySecurityOnline", { amount: money(r.securityCents) })}</p> : null}
            {r.securityMode === "showroom" && r.securityCents > 0 ? <p className="m-0">{t("showroom.summarySecurityShowroom", { amount: money(r.securityCents) })}</p> : null}
          </div>
        ) : (
          <p className="m-0 text-[15px]">{t("showroom.summaryOff")}</p>
        )}
      </Section>
      <Section titleId="h-settings" title={t("showroom.settings")}>
        <ShowroomSettingsForm values={showroomSettingsFormValues(settings)} />
      </Section>
    </div>
  );
}
