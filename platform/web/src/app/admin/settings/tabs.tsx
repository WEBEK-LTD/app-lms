"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "@/components/icon";
import type { IconName } from "@/components/icon-names";
import { OTHER_SETTINGS, SETTINGS_GROUPS, SETTINGS_PAGES } from "./pages";

/**
 * 95.1 The settings pages: a menu beside the page on wide screens, grouped (Money, Messages, Apps,
 * System), with what is set on other pages of the admin under it; one scrolling row on phones.
 */
export function SettingsTabs() {
  const pathname = usePathname();
  const link = (href: string, label: string, icon: IconName) => {
    const current = pathname === href;
    return (
      <Link
        key={href}
        href={href}
        aria-current={current ? "page" : undefined}
        className={`group relative flex h-9 flex-none items-center gap-2.5 rounded-[10px] border px-3 text-[13.5px] whitespace-nowrap no-underline transition-colors lg:border-transparent ${
          current ? "border-midnight bg-midnight font-bold text-ivory hover:text-ivory lg:bg-white lg:text-midnight lg:shadow-[0_1px_2px_rgba(14,13,36,0.06)] lg:hover:text-midnight" : "border-line bg-white text-ink-3 hover:border-midnight hover:text-midnight lg:bg-transparent lg:hover:border-transparent lg:hover:bg-white"
        }`}
      >
        {current ? <span aria-hidden="true" className="absolute inset-y-2 start-0 hidden w-[3px] rounded-full bg-ember lg:block" /> : null}
        <Icon name={icon} size={18} className={current ? "text-ember" : "text-muted group-hover:text-midnight"} />
        <span className="min-w-0 truncate">{label}</span>
      </Link>
    );
  };
  return (
    <nav aria-label="Settings pages" className="-mx-4 flex gap-1.5 overflow-x-auto px-4 pb-1 lg:sticky lg:top-24 lg:mx-0 lg:flex-col lg:gap-4 lg:overflow-visible lg:px-0 lg:pb-0">
      <div className="flex gap-1.5 lg:flex-col lg:gap-0.5">{link("/admin/settings", "All settings", "settings")}</div>
      {SETTINGS_GROUPS.map((group) => (
        <div key={group} className="flex gap-1.5 lg:flex-col lg:gap-0.5">
          <span className="hidden px-3 pb-1 text-[11px] font-bold tracking-[0.08em] text-muted uppercase lg:block">{group}</span>
          {SETTINGS_PAGES.filter((p) => p.group === group).map((p) => link(p.href, p.label, p.icon))}
        </div>
      ))}
      <div className="hidden flex-col gap-0.5 border-t border-line pt-3 lg:flex">
        <span className="px-3 pb-1 text-[11px] font-bold tracking-[0.08em] text-muted uppercase">On their own pages</span>
        {OTHER_SETTINGS.map((p) => (
          <Link key={p.href} href={p.href} prefetch={false} className="group flex h-8 items-center gap-2.5 rounded-[10px] px-3 text-[13px] text-muted no-underline transition-colors hover:bg-white hover:text-midnight">
            <Icon name={p.icon} size={17} />
            <span className="min-w-0 flex-1 truncate">{p.label}</span>
            <Icon name="arrow_forward" size={15} className="opacity-0 transition-opacity group-hover:opacity-100" />
          </Link>
        ))}
      </div>
    </nav>
  );
}
