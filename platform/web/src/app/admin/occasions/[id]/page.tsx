import type { Metadata } from "next";
import Link from "@/app/admin/link";
import { notFound } from "next/navigation";
import { Icon } from "@/components/icon";
import { ReadOnly } from "@/components/read-only";
import { Badge, Notice, formatDateTime } from "@/components/ui";
import { can } from "@/lib/admin/permissions";
import { requireAdmin } from "@/lib/auth/session";
import { couponStatus } from "@/lib/billing/coupons";
import { getStore } from "@/lib/data";
import { dayNextYear, isBundleOccasion, OCCASION_TEMPLATES, studioBusinessPlan, WEBSITE_STATUS_LABELS } from "@/lib/occasions";
import { occasionDaysText, occasionStateLabel } from "@/lib/occasions/admin";
import { occasionsOf } from "@/lib/occasions/store";
import { occasionWebsiteBuyers } from "@/lib/occasions/websites";
import { plansShown } from "@/lib/plans";
import { getPlans, platformSetting } from "@/lib/settings/platform";
import { WEBSITE_PAGES } from "@/site/occasions/new-year-offer";
import { DeleteOccasionForm, NextYearForm, OccasionForm, WebsiteStatusForm } from "../forms";

export const metadata: Metadata = { title: "Occasion" };
export const dynamic = "force-dynamic";

const NOTICES: Record<string, string> = {
  created: "Occasion created, with its coupon.",
  next_year: "Next year's occasion is ready, on the same days a year on. Its coupon moved to it; last year's stays here as a record.",
};

export default async function OccasionPage({ params, searchParams }: PageProps<"/admin/occasions/[id]">) {
  const { adminRole } = await requireAdmin();
  const store = await getStore();
  const { id } = await params;
  const occasions = await occasionsOf(store, { fresh: true });
  const occasion = occasions.find((o) => o.id === id);
  if (!occasion) notFound();
  const { done } = await searchParams;
  const notice = typeof done === "string" ? NOTICES[done] : undefined;
  const now = new Date();
  const status = occasionStateLabel(occasion, now);
  const template = OCCASION_TEMPLATES[occasion.template];
  const coupon = occasion.couponId ? await store.getCoupon(occasion.couponId) : null;
  const uses = coupon ? (await store.listCouponRedemptions({ couponId: coupon.id })).filter((r) => r.status === "redeemed").length : 0;
  // The occasion its coupon went to, when it was run again.
  const later = coupon ? null : occasions.find((o) => o.id !== occasion.id && o.template === occasion.template && o.couponCode === occasion.couponCode && o.couponId);
  const nextDays = occasionDaysText({ startsOn: dayNextYear(occasion.startsOn), endsOn: dayNextYear(occasion.endsOn) });
  // 253 New Year: its Studio plan, its lifetime code, and the buyers owed a website.
  const bundle = isBundleOccasion(occasion);
  const plans = bundle ? await getPlans(store) : null;
  const studioPlans = plans ? plansShown("studio", (await platformSetting(store, "plans"))?.value ?? null, occasion.plan ?? undefined).map((p) => ({ id: p, name: plans[p].name })) : [];
  const lifetimeCoupon = bundle && occasion.lifetimeCouponId ? await store.getCoupon(occasion.lifetimeCouponId) : null;
  const lifetimeUses = lifetimeCoupon ? (await store.listCouponRedemptions({ couponId: lifetimeCoupon.id })).filter((r) => r.status === "redeemed").length : 0;
  const buyers = bundle ? await occasionWebsiteBuyers(store, occasion) : [];
  const planInfo = plans && occasion.plan ? plans[occasion.plan] : null;
  const lifetimeOn = Boolean(planInfo && (planInfo.billingMonths === 0 || (planInfo.periods?.lifetime?.on && planInfo.periods.lifetime.egpCents)));
  return (
    <ReadOnly when={!can(adminRole, "plans.edit")} what="change occasions">
      <div className="flex flex-col gap-1.5">
        <Link href="/admin/occasions" className="flex items-center gap-1 self-start text-sm font-semibold no-underline">
          <Icon name="arrow_back" size={18} />
          Occasions
        </Link>
        <h1 className="m-0 flex flex-wrap items-center gap-3 text-[28px] font-extrabold">
          {occasion.name} <Badge tone={status.tone}>{status.label}</Badge>
        </h1>
        <span className="text-[15px] text-muted">
          {template.name} · {occasionDaysText(occasion)} · saved {formatDateTime(new Date(occasion.updatedAt))} by {occasion.updatedBy}
        </span>
      </div>
      {notice ? (
        <Notice tone="success" icon="check_circle" role="status">
          {notice}
        </Notice>
      ) : null}
      <div className="flex flex-wrap gap-x-6 gap-y-2 text-[15px]">
        <a href={`/${template.slug}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-semibold">
          Its page: /{template.slug}
          <Icon name="open_in_new" size={18} />
          <span className="sr-only">(opens in a new tab)</span>
        </a>
        {coupon ? (
          <Link href={`/admin/coupons/${coupon.id}`} className="inline-flex items-center gap-1 font-semibold">
            <Icon name="local_offer" size={18} />
            Its coupon {coupon.code} ({couponStatus(coupon, now).label}, used {uses} {uses === 1 ? "time" : "times"})
          </Link>
        ) : later ? (
          <Link href={`/admin/occasions/${later.id}`} className="inline-flex items-center gap-1 font-semibold">
            <Icon name="local_offer" size={18} />
            Its coupon {occasion.couponCode} went to {later.name}
          </Link>
        ) : (
          <span className="text-muted">No coupon yet: saving creates it.</span>
        )}
        {lifetimeCoupon ? (
          <Link href={`/admin/coupons/${lifetimeCoupon.id}`} className="inline-flex items-center gap-1 font-semibold">
            <Icon name="local_offer" size={18} />
            Its lifetime coupon {lifetimeCoupon.code} ({couponStatus(lifetimeCoupon, now).label}, used {lifetimeUses} {lifetimeUses === 1 ? "time" : "times"})
          </Link>
        ) : null}
      </div>
      {bundle && !occasion.plan ? (
        <Notice tone="warn" icon="warning">
          Choose its Yallapp Studio plan below: until then its codes work on no plan and its page shows no prices.
        </Notice>
      ) : null}
      {bundle && planInfo && !lifetimeOn ? (
        <Notice tone="warn" icon="warning">
          {planInfo.name}&apos;s lifetime period isn&apos;t switched on and priced in Admin › Plans › Yallapp Studio, so the page hides the lifetime choice.
        </Notice>
      ) : null}
      <section aria-label="Occasion" className="max-w-[760px] rounded-2xl border border-line bg-white p-5 sm:p-6">
        <OccasionForm key={String(done ?? "")} id={occasion.id} occasion={occasion} studioPlans={studioPlans} defaultStudioPlan={plans ? studioBusinessPlan(plans) : null} />
      </section>

      {bundle ? (
        <section aria-labelledby="websites" id="websites" className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-5 sm:p-6">
          <h2 id="websites" className="m-0 text-[20px] font-extrabold">
            Websites owed
          </h2>
          <p className="m-0 text-[15px] text-muted">
            Every payment made with {occasion.couponCode} or {occasion.lifetimeCouponCode} owes the client a website by webek.org (its Premium Design plan: up to{" "}
            {WEBSITE_PAGES} pages, a domain and 50 GB SSD hosting free for the first year, SSL, SEO, backups, firewall, CDN, several languages, priority support).
            webek.org&apos;s team contacts the buyer after the purchase, works out the details with them and delivers in 3 days to 1 week depending on the kind of
            business. After the first year the domain and hosting renew at webek.org at 50% off while the client stays subscribed to Yallapp. The team is emailed at
            each payment. Each buyer also gets WABEK Business (waabek.com), its WhatsApp platform with campaigns, team inbox, automation and their app&apos;s sign-in codes, for as long as their Yallapp plan (a
            year, or for life): set it up for them. Set where each website is.
          </p>
          {buyers.length ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] border-collapse text-left text-[15px]" data-websites="">
                <thead>
                  <tr className="border-b border-line text-sm text-muted">
                    <th className="py-2 pe-3 font-semibold">Client</th>
                    <th className="py-2 pe-3 font-semibold">Paid</th>
                    <th className="py-2 pe-3 font-semibold">Website</th>
                  </tr>
                </thead>
                <tbody>
                  {buyers.map((b) => (
                    <tr key={b.paymentId} className="border-b border-line-soft align-top" data-website-row={b.paymentId}>
                      <td className="py-3 pe-3">
                        <Link href={`/admin/clients/${b.clientId}`} className="font-semibold">
                          {b.name}
                        </Link>
                        <div className="text-sm text-muted">{b.email}</div>
                      </td>
                      <td className="py-3 pe-3">
                        {b.period} with <span dir="ltr">{b.code}</span>: {b.paid}
                        <div className="text-sm text-muted">{b.redeemedAt ? formatDateTime(b.redeemedAt) : ""}</div>
                      </td>
                      <td className="py-3 pe-3">
                        <Badge tone={b.status === "delivered" ? "success" : b.status === "in_progress" ? "warn" : "neutral"}>{WEBSITE_STATUS_LABELS[b.status]}</Badge>
                        <div className="mt-2">
                          <WebsiteStatusForm id={occasion.id} paymentId={b.paymentId} status={b.status} label={`Website for ${b.name}`} />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="m-0 text-[15px]">No payment with its codes yet.</p>
          )}
        </section>
      ) : null}

      <section aria-labelledby="next-year" className="flex max-w-[760px] flex-col gap-3 rounded-2xl border border-line bg-white p-5 sm:p-6">
        <h2 id="next-year" className="m-0 text-[20px] font-extrabold">
          Run it again next year
        </h2>
        <p className="m-0 text-[15px] text-muted">
          A new occasion copying this one, on {nextDays}, turned on, with a coupon {occasion.couponCode} of its own: an account that used the code this year
          can use it again. This one&apos;s coupon keeps its uses, off, as {occasion.couponCode.slice(0, 34)}-{occasion.startsOn.slice(0, 4)}. Do this once
          this one has ended; this one stays here as the record of its year.
        </p>
        <NextYearForm id={occasion.id} />
      </section>

      <section aria-labelledby="delete" className="flex max-w-[760px] flex-col gap-3 rounded-2xl border border-line bg-white p-5 sm:p-6">
        <h2 id="delete" className="m-0 text-[20px] font-extrabold">
          Delete
        </h2>
        <p className="m-0 text-[15px] text-muted">Its page stops showing it, and its coupon is turned off. The coupon itself stays in Coupons with its uses.</p>
        <DeleteOccasionForm id={occasion.id} name={occasion.name} code={occasion.couponCode} />
      </section>
    </ReadOnly>
  );
}
