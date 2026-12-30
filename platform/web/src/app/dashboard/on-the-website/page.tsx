import type { Metadata } from "next";
import { Icon } from "@/components/icon";
import { requireClient } from "@/lib/auth/session";
import { dashboardText } from "@/lib/dashboard-lang";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await dashboardText()).t("phoneApp.onWebsite") };
}

/** 315 Where a page of the plan goes inside Yallapp Business (proxy.ts, lib/in-app/paths.ts). */
export default async function OnTheWebsitePage() {
  await requireClient("dashboard");
  const { t } = await dashboardText();
  return (
    <div className="mx-auto flex max-w-[520px] flex-col items-center gap-3 py-16 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-midnight">
        <Icon name="web" size={28} />
      </span>
      <h1 className="text-2xl font-bold">{t("phoneApp.onWebsite")}</h1>
      <p className="text-[15px] leading-relaxed text-muted">{t("phoneApp.onWebsiteText")}</p>
    </div>
  );
}
