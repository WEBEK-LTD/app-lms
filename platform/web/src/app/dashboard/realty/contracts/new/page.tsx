export const dynamic = "force-dynamic";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { utcToLocal } from "@/lib/bookings/time";
import { dashboardText } from "@/lib/dashboard-lang";
import { maySee, realtyPage, settingsOf } from "@/lib/realty/access";
import { startingTerms } from "@/lib/realty/contract-flow";
import { priceField } from "@/lib/realty/pricing";
import { getRealtyStore } from "@/lib/realty/store/server";
import { Card, NotRealty, RealtyPage } from "../../parts";
import { ContractEditor } from "../form";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await dashboardText()).t("realty.contractNew") };
}

/** 310 A contract for the unit a client chose, starting from its price, its project's plan and the office's usual terms. */
export default async function NewRealtyContractPage({ searchParams }: { searchParams: Promise<{ client?: string }> }) {
  const desk = await realtyPage("messages");
  const { t } = await dashboardText();
  if (!desk) return <NotRealty title={t("realty.contractNew")} t={t} />;
  const id = Number((await searchParams).client);
  const store = await getRealtyStore();
  const app = desk.app.id;
  const lead = Number.isSafeInteger(id) && id > 0 ? await store.getLead(app, id) : null;
  const unit = lead && maySee(desk, lead) && lead.unitId !== null ? await store.getUnit(app, lead.unitId) : null;
  if (!lead || !unit) notFound();
  const [settings, project] = await Promise.all([settingsOf(desk.app), unit.projectId === null ? null : store.getProject(app, unit.projectId)]);
  const terms = startingTerms(unit, project, settings, utcToLocal(new Date(), settings.timeZone).date);
  return (
    <RealtyPage back={{ href: `/dashboard/realty/clients/${lead.id}`, label: lead.name }} title={t("realty.contractNew")} intro={[t("realty.unitN", { code: unit.title ?? unit.code }), project?.name].filter(Boolean).join(" · ")}>
      <Card>
        <ContractEditor
          contract={null}
          of={{ leadId: lead.id, unitId: unit.id }}
          currency={settings.currency}
          initial={{ price: priceField(terms.priceCents || null, settings.currency), down: priceField(terms.downCents || null, settings.currency), years: String(terms.years), every: terms.every, startsOn: terms.startsOn, commissionPercent: String(terms.commissionPercent), terms: terms.terms ?? "" }}
        />
      </Card>
    </RealtyPage>
  );
}
