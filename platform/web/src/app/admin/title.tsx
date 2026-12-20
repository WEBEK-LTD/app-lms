"use client";

import Link from "@/app/admin/link";
import { usePathname } from "next/navigation";
import { createContext, useContext } from "react";
import { Icon } from "@/components/icon";
import { placeOf } from "./crumbs";
import type { AdminNavGroup } from "./nav";

const MenuContext = createContext<AdminNavGroup[]>([]);

/** The admin's menu, for the pages' titles to find their icon. */
export function AdminMenuProvider({ groups, children }: { groups: AdminNavGroup[]; children: React.ReactNode }) {
  return <MenuContext.Provider value={groups}>{children}</MenuContext.Provider>;
}

/** A page's one h1, with the icon of its place in the menu beside it: the same title on every admin page. */
export function AdminTitle({ children }: { children: React.ReactNode }) {
  const groups = useContext(MenuContext);
  const pathname = usePathname();
  const place = placeOf(groups, pathname);
  const icon = place ? groups.flatMap((g) => g.items).find((i) => i.href === place.href)?.icon : undefined;
  const heading = <h1 className="m-0 min-w-0 text-[26px] leading-tight font-extrabold tracking-[-0.5px] break-words sm:text-[30px]">{children}</h1>;
  if (!icon) return heading;
  // The icon sits beside the heading, not in it: the heading's text stays the page's name alone.
  return (
    <div className="flex min-w-0 items-center gap-3">
      <span aria-hidden="true" className="flex h-10 w-10 flex-none items-center justify-center rounded-xl border border-line bg-white text-ember shadow-[0_1px_2px_rgba(14,13,36,0.05)] sm:h-11 sm:w-11">
        <Icon name={icon} size={22} />
      </span>
      {heading}
    </div>
  );
}

/** The dashboard's PageHeader for admin pages: the same parts, with the admin's title. */
export function PageHeader({
  title,
  description,
  actions,
  eyebrow,
  back,
}: {
  title: React.ReactNode;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  eyebrow?: React.ReactNode;
  back?: { href: string; label: React.ReactNode };
}) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
      <div className="flex min-w-0 max-w-[880px] flex-[1_1_320px] flex-col gap-1.5">
        {back ? (
          <Link href={back.href} className="flex w-fit items-center gap-1 text-sm font-semibold text-muted no-underline hover:text-midnight">
            <Icon name="arrow_back" size={18} />
            {back.label}
          </Link>
        ) : null}
        {eyebrow ? <span className="text-sm font-semibold text-muted">{eyebrow}</span> : null}
        <AdminTitle>{title}</AdminTitle>
        {description ? <div className="m-0 text-[15px] leading-relaxed text-muted">{description}</div> : null}
      </div>
      {actions ? <div className="flex flex-wrap items-end gap-3">{actions}</div> : null}
    </header>
  );
}
