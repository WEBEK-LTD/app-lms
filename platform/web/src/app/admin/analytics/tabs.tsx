"use client";

import { usePathname, useSearchParams } from "next/navigation";
import Link from "@/app/admin/link";
import { tabClass, tabsBox } from "@/app/admin/tab-classes";
import { FILTER_PARAMS } from "@/lib/site-analytics/filters";

const GROUPS = [
  {
    label: "The website",
    items: [
      { path: "", label: "Overview" },
      { path: "/live", label: "Live" },
      { path: "/visitors", label: "Days and hours" },
      { path: "/places", label: "Countries and cities" },
      { path: "/sources", label: "Sources" },
      { path: "/pages", label: "Pages" },
      { path: "/devices", label: "Devices" },
      { path: "/speed", label: "Speed" },
    ],
  },
  {
    label: "The business",
    items: [
      { path: "/funnel", label: "From visit to payment" },
      { path: "/sales", label: "Sales" },
      { path: "/clients", label: "Clients" },
      { path: "/apps", label: "Apps and builds" },
      { path: "/app-users", label: "The apps' users" },
      { path: "/market", label: "Studio Market" },
      { path: "/emails", label: "Emails" },
    ],
  },
];

/** What stays in the address from one tab to the next: the period and what the page is narrowed to. */
const KEPT = ["p", "from", "to", ...FILTER_PARAMS];

/** 300 The tabs of Admin › Analytics, the period kept from one to the other. */
export function AnalyticsTabs() {
  const pathname = usePathname();
  const params = useSearchParams();
  const kept = new URLSearchParams();
  for (const name of KEPT) {
    const value = params.get(name);
    if (value) kept.set(name, value);
  }
  const query = kept.size ? `?${kept}` : "";
  return (
    <div className="flex flex-col gap-2">
      {GROUPS.map((g) => (
        <nav key={g.label} aria-label={g.label} className="flex min-w-0 flex-col gap-1.5 lg:flex-row lg:items-center lg:gap-3">
          <span className="w-[92px] flex-none text-[12px] font-semibold text-muted">{g.label}</span>
          <div className={`${tabsBox} min-w-0`}>
            {g.items.map((item) => {
              const href = `/admin/analytics${item.path}`;
              const current = pathname === href;
              return (
                <Link key={href} href={`${href}${query}`} aria-current={current ? "page" : undefined} className={tabClass(current)}>
                  {item.label}
                </Link>
              );
            })}
          </div>
        </nav>
      ))}
    </div>
  );
}
