import { planNamesOf, plansInList } from "@/lib/plans";
import { addonsOf } from "@/lib/addons/catalog";
import type { Metadata } from "next";
import Link from "@/app/admin/link";
import { Icon } from "@/components/icon";
import { requireAdmin } from "@/lib/auth/session";
import { getStore } from "@/lib/data";
import { getPlans, platformSetting } from "@/lib/settings/platform";
import { NEW_COUPON } from "@/lib/billing/coupons";
import { CouponForm } from "../forms";
import { AdminTitle } from "@/app/admin/title";

export const metadata: Metadata = { title: "New coupon" };
export const dynamic = "force-dynamic";

export default async function NewCouponPage() {
  await requireAdmin("plans.edit");
  const plans = await getPlans(await getStore());
  return (
    <>
      <div className="flex flex-col gap-1.5">
        <Link href="/admin/coupons" className="flex items-center gap-1 self-start text-sm font-semibold no-underline">
          <Icon name="arrow_back" size={18} />
          Coupons
        </Link>
        <AdminTitle>New coupon</AdminTitle>
      </div>
      <section aria-label="Coupon" className="max-w-[760px] rounded-2xl border border-line bg-white p-5 sm:p-6">
        <CouponForm coupon={NEW_COUPON} planNames={planNamesOf(plans)} shown={plansInList((await platformSetting(await getStore(), "plans"))?.value)} addons={addonsOf((await platformSetting(await getStore(), "addons"))?.value).map((a) => ({ id: a.id, name: a.en.name }))} />
      </section>
    </>
  );
}
