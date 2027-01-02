import Link from "next/link";
import type { ReactNode } from "react";
import { richText } from "@/i18n/rich";
import { requireClient } from "@/lib/auth/session";
import { getStore } from "@/lib/data";
import { dashboardText } from "@/lib/dashboard-lang";
import { appPlan } from "@/lib/entitlements";
import { isHomeServices } from "@/lib/home-services/access";
import { hasFeature } from "@/lib/plans";

/** 331 Home services aren't in the plan yet: everything can be set up, the app shows it once they are. */
export default async function HomeServicesLayout({ children }: { children: ReactNode }) {
  const { app, license } = await requireClient();
  const plan = isHomeServices(app) && !app.demo ? await appPlan(await getStore(), license, new Date()) : null;
  if (!plan || hasFeature(plan, "home_services")) return children;
  const { t } = await dashboardText();
  return (
    <>
      <p role="note" className="mx-auto mt-0 mb-5 w-full max-w-[1240px] rounded-xl bg-peach-soft px-4 py-3 text-[15px] leading-relaxed print:hidden">
        {richText(t("homeServices.notOnPlan"), { link: (chunk) => <Link href="/dashboard/license">{chunk}</Link> })}
      </p>
      {children}
    </>
  );
}
