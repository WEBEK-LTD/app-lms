export const dynamic = "force-dynamic";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DetailLayout } from "@/components/page-kit";
import { Badge, btn, PageHeader, Section } from "@/components/ui";
import type { DashKey } from "@/i18n/dashboard";
import { requireClient } from "@/lib/auth/session";
import { dashboardText } from "@/lib/dashboard-lang";
import { getStore } from "@/lib/data";
import { dots } from "@/lib/i18n/sums";
import { InquiryForm } from "../../forms";
import { carName, Facts, InquiryBadge, isShowroom, NotShowroom } from "../../parts";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { t } = await dashboardText();
  return { title: t("showroom.inquiry", { id: (await params).id }) };
}

/** 260 An inquiry: what the customer asked, about which car, and the showroom's answer. */
export default async function ShowroomInquiryPage({ params }: { params: Promise<{ id: string }> }) {
  const { app } = await requireClient("messages");
  const { t, date, lang } = await dashboardText();
  if (!isShowroom(app)) return <NotShowroom title={t("showroom.inquiries")} t={t} />;
  const id = Number((await params).id);
  const i = Number.isSafeInteger(id) ? await (await getStore()).getShowroomInquiry(app.id, id) : null;
  if (!i) notFound();
  return (
    <div className="flex flex-col gap-6">
      <PageHeader back={{ href: "/dashboard/showroom/inquiries", label: t("showroom.backToInquiries") }} title={t("showroom.inquiry", { id: i.id })} description={date(i.createdAt)} />
      <DetailLayout
        main={
          <Section titleId="h-inquiry" title={t(`showroom.iq_${i.kind}` as DashKey)}>
            <Facts
              rows={[
                [t("showroom.aboutCar"), i.vehicle ? i.vehicleId ? <Link href={`/dashboard/showroom/vehicles/${i.vehicleId}`}>{carName(i.vehicle)}</Link> : carName(i.vehicle) : t("showroom.aboutShowroom")],
                [t("showroom.contact"), dots(lang, [i.contact.name, i.contact.phone, i.contact.email])],
                [t("showroom.message"), i.message ? <span className="whitespace-pre-line">{i.message}</span> : t("showroom.noMessage")],
                ...(i.reply && i.repliedAt ? [[t("showroom.answeredOn", { date: date(new Date(i.repliedAt)) }), <span key="reply" className="whitespace-pre-line">{i.reply}</span>] as [string, React.ReactNode]] : []),
              ]}
            />
          </Section>
        }
        side={
          <Section titleId="h-answer" title={t("showroom.answer")}>
            <div className="flex flex-wrap gap-2">
              <Badge tone="neutral">{t(`showroom.iq_${i.kind}` as DashKey)}</Badge>
              <InquiryBadge status={i.status} t={t} />
            </div>
            <InquiryForm id={i.id} values={{ reply: i.reply ?? "" }} closed={i.status === "closed"} />
            <Link href="/dashboard/chat" className={`${btn.secondary} h-10 px-4 text-sm`}>
              {t("showroom.messageCustomer")}
            </Link>
          </Section>
        }
      />
    </div>
  );
}
