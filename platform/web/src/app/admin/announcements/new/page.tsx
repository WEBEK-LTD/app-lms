import { planNamesOf } from "@/lib/plans";
import type { Metadata } from "next";
import Link from "@/app/admin/link";
import { Icon } from "@/components/icon";
import { quietAgencyIds } from "@/lib/agencies/quiet";
import { announcementFormValues, audienceOptions } from "@/lib/announcements";
import { requireAdmin } from "@/lib/auth/session";
import { getStore } from "@/lib/data";
import { getPlans } from "@/lib/settings/platform";
import { AnnouncementForm } from "../forms";
import { AdminTitle } from "@/app/admin/title";

export const metadata: Metadata = { title: "New announcement" };
export const dynamic = "force-dynamic";

export default async function NewAnnouncementPage() {
  await requireAdmin("settings.edit");
  const store = await getStore();
  const [plans, quiet] = await Promise.all([getPlans(store), quietAgencyIds(store)]);
  return (
    <>
      <div className="flex flex-col gap-1.5">
        <Link href="/admin/announcements" className="flex items-center gap-1 self-start text-sm font-semibold no-underline">
          <Icon name="arrow_back" size={18} />
          Announcements
        </Link>
        <AdminTitle>New announcement</AdminTitle>
      </div>
      <section aria-label="Announcement" className="max-w-[900px] rounded-2xl border border-line bg-white p-5 sm:p-6">
        <AnnouncementForm announcement={announcementFormValues(null)} quietAgencies={quiet.size} {...audienceOptions(planNamesOf(plans))} />
      </section>
    </>
  );
}
