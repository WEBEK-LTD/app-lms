"use client";

import Link from "@/app/admin/link";
import { usePathname } from "next/navigation";
import { Icon } from "@/components/icon";
import type { IconName } from "@/components/icon-names";

/** 280 Admin › SEO › Settings' sections, as a list beside them (a row of pills on phones). */
export const SETTINGS_SECTIONS: readonly { href: string; label: string; icon: IconName }[] = [
  { href: "/admin/seo/settings", label: "Bot and Search Console", icon: "tune" },
  { href: "/admin/seo/settings/titles", label: "Titles and descriptions", icon: "title" },
  { href: "/admin/seo/settings/social", label: "Social sharing", icon: "share" },
  { href: "/admin/seo/settings/schema", label: "Structured data", icon: "code" },
  { href: "/admin/seo/settings/verification", label: "Verification", icon: "verified" },
  { href: "/admin/seo/settings/robots", label: "robots.txt", icon: "block" },
  { href: "/admin/seo/settings/sitemap", label: "Sitemap", icon: "map" },
  { href: "/admin/seo/settings/indexing", label: "Indexing", icon: "visibility_off" },
  { href: "/admin/seo/settings/indexnow", label: "IndexNow", icon: "bolt" },
  { href: "/admin/seo/settings/automation", label: "The bot's automation", icon: "settings" },
  { href: "/admin/seo/settings/transfer", label: "Export and import", icon: "download" },
];

export function SettingsNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="SEO settings sections" className="lg:sticky lg:top-4">
      <ul className="m-0 flex list-none flex-wrap gap-1.5 p-0 lg:flex-col lg:flex-nowrap lg:gap-0.5">
        {SETTINGS_SECTIONS.map((item) => {
          const current = pathname === item.href;
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={current ? "page" : undefined}
                className={`flex h-9 items-center gap-2 rounded-full border px-3 text-[13px] no-underline lg:h-10 lg:rounded-xl lg:border-transparent lg:px-3 lg:text-sm ${
                  current ? "border-midnight bg-midnight font-bold text-white hover:text-white" : "border-line bg-white text-ink-3 hover:border-midnight hover:text-midnight lg:bg-transparent lg:hover:bg-white"
                }`}
              >
                <Icon name={item.icon} size={18} className={current ? "text-white" : "text-muted"} />
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
