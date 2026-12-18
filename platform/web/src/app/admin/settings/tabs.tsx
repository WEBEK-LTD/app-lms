"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Icon } from "@/components/icon";
import type { IconName } from "@/components/icon-names";
import { OTHER_SETTINGS, SETTINGS_GROUPS, SETTINGS_PAGES } from "./pages";

/**
 * 95.1 The settings pages: on wide screens a card beside the page, with a box to find a setting, the
 * pages in their groups (a dot on the ones to check) and what is set on other pages of the admin
 * under them; one scrolling row on phones.
 */
export function SettingsTabs({ attention = {} }: { attention?: Record<string, boolean> }) {
  const pathname = usePathname();
  const [find, setFind] = useState("");
  const words = find.trim().toLowerCase();
  const shown = (label: string, text: string) => !words || `${label} ${text}`.toLowerCase().includes(words);

  const item = (href: string, label: string, icon: IconName, check: boolean, own = false) => {
    const current = pathname === href;
    return (
      <Link
        key={href}
        href={href}
        prefetch={own ? false : undefined}
        aria-current={current ? "page" : undefined}
        className={`group relative flex h-9 flex-none items-center gap-2.5 rounded-full border px-3 text-[13.5px] whitespace-nowrap no-underline transition-colors lg:h-10 lg:rounded-xl lg:border-0 lg:px-2 ${
          current
            ? "border-midnight bg-white font-bold text-midnight hover:text-midnight lg:bg-sand"
            : "border-line bg-white text-ink-3 hover:border-midnight hover:text-midnight lg:hover:bg-sand"
        }`}
      >
        {current ? <span aria-hidden="true" className="absolute inset-y-2.5 start-0 hidden w-[3px] rounded-full bg-ember lg:block" /> : null}
        <span
          aria-hidden="true"
          className={`hidden h-7 w-7 flex-none items-center justify-center rounded-lg transition-colors lg:flex ${current ? "bg-white text-ember shadow-[0_1px_2px_rgba(14,13,36,0.08)]" : "bg-sand text-ink-3 group-hover:bg-white group-hover:text-midnight"}`}
        >
          <Icon name={icon} size={17} />
        </span>
        <Icon name={icon} size={17} className={`lg:hidden ${current ? "text-ember" : "text-muted"}`} />
        <span className="min-w-0 flex-1 truncate">{label}</span>
        {check ? (
          <span className="flex-none rounded-full bg-peach-soft px-1.5 py-0.5 text-[10.5px] font-bold text-ember">
            Check<span className="sr-only">: needs a look</span>
          </span>
        ) : null}
        {own ? <Icon name="arrow_forward" size={15} className="hidden flex-none text-faint transition-transform group-hover:translate-x-0.5 lg:block" /> : null}
      </Link>
    );
  };

  const groups = SETTINGS_GROUPS.map((group) => ({ group, pages: SETTINGS_PAGES.filter((p) => p.group === group && shown(p.label, p.text)) })).filter((g) => g.pages.length);
  const others = OTHER_SETTINGS.filter((p) => shown(p.label, p.text));

  return (
    <nav aria-label="Settings pages" className="lg:sticky lg:top-24">
      <div className="-mx-4 flex gap-1.5 overflow-x-auto px-4 pb-1 lg:mx-0 lg:max-h-[calc(100vh-8rem)] lg:flex-col lg:gap-0 lg:overflow-y-auto lg:rounded-2xl lg:border lg:border-line lg:bg-white lg:p-2">
        <label className="mb-2 hidden h-10 items-center gap-2 rounded-xl border border-line bg-sand px-3 text-muted transition-colors focus-within:border-midnight lg:flex">
          <Icon name="search" size={18} />
          <span className="sr-only">Find a setting</span>
          <input
            type="search"
            value={find}
            onChange={(e) => setFind(e.target.value)}
            placeholder="Find a setting"
            className="min-w-0 flex-1 border-0 bg-transparent p-0 text-[13.5px] text-midnight outline-none placeholder:text-muted"
          />
        </label>
        {!words ? item("/admin/settings", "All settings", "settings", false) : null}
        {groups.map(({ group, pages }) => (
          <div key={group} className="flex gap-1.5 lg:mt-1 lg:flex-col lg:gap-0.5 lg:border-t lg:border-line-soft lg:pt-2">
            <span className="hidden px-2 pt-0.5 pb-1 text-[11px] font-bold tracking-[0.08em] text-muted uppercase lg:block">{group}</span>
            {pages.map((p) => item(p.href, p.label, p.icon, Boolean(attention[p.href])))}
          </div>
        ))}
        {others.length ? (
          <div className="hidden flex-col gap-0.5 lg:mt-1 lg:flex lg:border-t lg:border-line-soft lg:pt-2">
            <span className="px-2 pt-0.5 pb-1 text-[11px] font-bold tracking-[0.08em] text-muted uppercase">On their own pages</span>
            {others.map((p) => item(p.href, p.label, p.icon, false, true))}
          </div>
        ) : null}
        {words && !groups.length && !others.length ? <p className="m-0 hidden px-2 py-3 text-[13px] text-muted lg:block">No setting matches.</p> : null}
      </div>
    </nav>
  );
}
