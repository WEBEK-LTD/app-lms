export const dynamic = "force-dynamic";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DetailLayout } from "@/components/page-kit";
import { btn, PageHeader, Section } from "@/components/ui";
import type { DashKey } from "@/i18n/dashboard";
import { requireClient } from "@/lib/auth/session";
import { formatCents, priceInput } from "@/lib/catalog/money";
import { dashboardText } from "@/lib/dashboard-lang";
import { getStore } from "@/lib/data";
import { appUrl } from "@/lib/env";
import { dots } from "@/lib/i18n/sums";
import { mediaLink } from "@/lib/media/files";
import { SellRequestForm } from "../../forms";
import { carName, Facts, isShowroom, NotShowroom, SellBadge } from "../../parts";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { app } = await requireClient("messages");
  const r = app ? await (await getStore()).getShowroomSellRequest(app.id, Number((await params).id)) : null;
  return { title: r ? carName(r) : (await dashboardText()).t("showroom.sellRequests") };
}

/** 260 A car offered: what it is, its photos, the customer, and the showroom's offer and reply. */
export default async function ShowroomSellRequestPage({ params }: { params: Promise<{ id: string }> }) {
  const { app } = await requireClient("messages");
  const { t, date, lang } = await dashboardText();
  if (!isShowroom(app)) return <NotShowroom title={t("showroom.sellRequests")} t={t} />;
  const id = Number((await params).id);
  const r = Number.isSafeInteger(id) ? await (await getStore()).getShowroomSellRequest(app.id, id) : null;
  if (!r) notFound();
  const money = (cents: number) => formatCents(cents, r.currency, lang);
  return (
    <div className="flex flex-col gap-6">
      <PageHeader back={{ href: "/dashboard/showroom/sell-requests", label: t("showroom.backToSell") }} title={carName(r)} description={date(r.createdAt)} />
      <DetailLayout
        main={
          <>
            <Section titleId="h-sell-car" title={t("showroom.sellCar")}>
              <Facts
                rows={[
                  [t("showroom.make"), [r.make, r.model, r.trim].filter(Boolean).join(" ")],
                  [t("showroom.year"), String(r.year)],
                  [t("showroom.mileage"), r.mileageKm.toLocaleString(lang)],
                  ...(r.fuel ? [[t("showroom.fuel"), t(`showroom.fuel_${r.fuel}` as DashKey)] as [string, string]] : []),
                  ...(r.transmission ? [[t("showroom.transmission"), t(`showroom.tr_${r.transmission}` as DashKey)] as [string, string]] : []),
                  ...(r.colour ? [[t("showroom.colour"), r.colour] as [string, string]] : []),
                  [t("showroom.asking"), r.askingCents !== null ? money(r.askingCents) : t("showroom.noAsking")],
                  ...(r.notes ? [[t("showroom.sellNotes"), r.notes] as [string, string]] : []),
                  [t("showroom.contact"), dots(lang, [r.contact.name, r.contact.phone, r.contact.email])],
                ]}
              />
            </Section>
            <Section titleId="h-sell-photos" title={t("showroom.photos")}>
              {r.photos.length ? (
                <div className="flex flex-wrap gap-3">
                  {r.photos.map((p) => (
                    <a key={p} href={mediaLink(appUrl(), p)} target="_blank" rel="noreferrer">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={mediaLink(appUrl(), p)} alt="" className="h-28 w-40 rounded-lg object-cover" />
                    </a>
                  ))}
                </div>
              ) : (
                <p className="m-0 text-[15px] text-muted">{t("showroom.noPhotos")}</p>
              )}
            </Section>
          </>
        }
        side={
          <Section titleId="h-sell-answer" title={t("showroom.status")}>
            <SellBadge status={r.status} t={t} />
            <SellRequestForm id={r.id} values={{ status: r.status, offer: r.offerCents !== null ? priceInput(r.offerCents, r.currency) : "", reply: r.reply ?? "" }} />
            <Link href="/dashboard/chat" className={`${btn.secondary} h-10 px-4 text-sm`}>
              {t("showroom.messageCustomer")}
            </Link>
          </Section>
        }
      />
    </div>
  );
}
