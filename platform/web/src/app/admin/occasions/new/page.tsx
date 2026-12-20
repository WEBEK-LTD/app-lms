import type { Metadata } from "next";
import Link from "@/app/admin/link";
import { Icon } from "@/components/icon";
import { requireAdmin } from "@/lib/auth/session";
import { getStore } from "@/lib/data";
import { newOccasion, OCCASION_TEMPLATE_IDS, studioBusinessPlan } from "@/lib/occasions";
import { defaultOccasionYear } from "@/lib/occasions/admin";
import { plansShown } from "@/lib/plans";
import { getPlans, platformSetting } from "@/lib/settings/platform";
import { OccasionForm } from "../forms";
import { AdminTitle } from "@/app/admin/title";

export const metadata: Metadata = { title: "New occasion" };
export const dynamic = "force-dynamic";

export default async function NewOccasionPage() {
  const admin = await requireAdmin("plans.edit");
  const now = new Date();
  const template = OCCASION_TEMPLATE_IDS[0]!;
  const year = defaultOccasionYear(template, now);
  const thisYear = now.getUTCFullYear();
  const years = [thisYear, thisYear + 1, thisYear + 2];
  // 253 The Studio plans a New Year bundle can be for; the one named Business by default.
  const store = await getStore();
  const plans = await getPlans(store);
  const saved = (await platformSetting(store, "plans"))?.value ?? null;
  const studioPlans = plansShown("studio", saved).map((id) => ({ id, name: plans[id].name }));
  const business = studioBusinessPlan(plans);
  return (
    <>
      <div className="flex flex-col gap-1.5">
        <Link href="/admin/occasions" className="flex items-center gap-1 self-start text-sm font-semibold no-underline">
          <Icon name="arrow_back" size={18} />
          Occasions
        </Link>
        <AdminTitle>New occasion</AdminTitle>
        <span className="text-[15px] text-muted">Creating it creates its coupon, or takes over the coupon with its code when no other occasion has it.</span>
      </div>
      <section aria-label="Occasion" className="max-w-[760px] rounded-2xl border border-line bg-white p-5 sm:p-6">
        <OccasionForm
          occasion={newOccasion(template, year, "", admin.email, now, business)}
          templates={OCCASION_TEMPLATE_IDS}
          years={years}
          studioPlans={studioPlans}
          defaultStudioPlan={business}
        />
      </section>
    </>
  );
}
