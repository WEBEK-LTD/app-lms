import Link from "next/link";
import { btn, EmptyState } from "@/components/ui";
import type { DashKey } from "@/i18n/dashboard";
import { dashboardText, type DashboardText } from "@/lib/dashboard-lang";
import { Icon } from "./icon";

/** The first page of each area, with the words of the way back to it. */
const HOMES = {
  "/dashboard": "studioKit.notFoundBack",
  "/studio/project": "studioKit.notFoundBack",
  // Studio's projects, by their name in its menu.
  "/studio": "studio.yourProjects",
  "/agency": "studioKit.notFoundBack",
  "/admin": "studioKit.notFoundBack",
  "/start": "start.backTo",
} as const satisfies Record<string, DashKey>;

/**
 * 132.68 A page of the dashboard or of a Studio project that isn't there (a
 * deleted product, an old link): said in the dashboard's language, inside
 * its own menu, with the way back to the overview, instead of the website's
 * English "page not found". 297.2 In every area behind sign-in, and for any
 * address in it (its `[...missing]` page): the website's names Yallapp, which
 * a white-labelled agency's client never sees. `text` is the admin's, which
 * is in English; `href` the way back where the area's first page needs more
 * than its address.
 */
export async function DashboardNotFound({ home, href = home, text }: { home: keyof typeof HOMES; href?: string; text?: DashboardText }) {
  const { t } = text ?? (await dashboardText());
  return (
    <div className="flex flex-col gap-6" data-dashboard-not-found="">
      <h1 className="m-0 text-[28px] leading-tight font-extrabold tracking-[-0.5px]">{t("studioKit.notFoundTitle")}</h1>
      <EmptyState
        icon="link_off"
        title={t("studioKit.notFoundTitle")}
        action={
          // 279.3 The admin's pages are asked for when opened, never ahead.
          <Link href={href} prefetch={home === "/admin" ? false : undefined} className={`${btn.secondary} h-10`}>
            <Icon name="arrow_back" size={18} />
            {t(HOMES[home])}
          </Link>
        }
      >
        {/* Choosing an app has no menu. */}
        {t(home === "/start" ? "studioKit.notFoundStart" : "studioKit.notFoundText")}
      </EmptyState>
    </div>
  );
}
