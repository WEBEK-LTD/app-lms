"use client";

import Link from "@/app/admin/link";
import { usePathname } from "next/navigation";
import { Icon } from "@/components/icon";
import type { AdminNavGroup } from "./nav";

/** The menu's item a page belongs to: the longest address of the menu the page's address starts with. */
export function placeOf(groups: AdminNavGroup[], pathname: string): { group: string | null; label: string; href: string } | null {
  let best: { group: string | null; label: string; href: string } | null = null;
  for (const g of groups) {
    for (const item of g.items) {
      const inside = pathname === item.href || (item.href !== "/admin" && pathname.startsWith(`${item.href}/`));
      if (inside && (!best || item.href.length > best.href.length)) best = { group: g.label, label: item.label, href: item.href };
    }
  }
  return best;
}

/** Where a page is in the admin, at the top of every page: Admin, the menu's group, its item. */
export function AdminCrumbs({ groups }: { groups: AdminNavGroup[] }) {
  const pathname = usePathname();
  const place = placeOf(groups, pathname);
  const deeper = place !== null && pathname !== place.href;
  return (
    <nav aria-label="Breadcrumb" className="hidden min-w-0 items-center gap-1 text-[13px] font-semibold text-muted lg:flex">
      <Link href="/admin" className="text-muted no-underline transition-colors hover:text-midnight">
        Admin
      </Link>
      {place?.group ? (
        <>
          <Icon name="chevron_right" size={16} className="flex-none text-faint" />
          <span className="truncate">{place.group}</span>
        </>
      ) : null}
      {place && place.href !== "/admin" ? (
        <>
          <Icon name="chevron_right" size={16} className="flex-none text-faint" />
          {deeper ? (
            <Link href={place.href} className="truncate text-muted no-underline transition-colors hover:text-midnight">
              {place.label}
            </Link>
          ) : (
            <span aria-current="page" className="truncate text-midnight">
              {place.label}
            </span>
          )}
        </>
      ) : null}
    </nav>
  );
}
