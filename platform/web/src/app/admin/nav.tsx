"use client";

import Link from "@/app/admin/link";
import { usePathname } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import { Icon } from "@/components/icon";
import type { IconName } from "@/components/icon-names";

export interface AdminNavItem {
  href: string;
  label: string;
  icon: IconName;
  exact?: boolean;
  /** Things waiting, with what they are for screen readers. */
  badge?: { count: number; label: string };
}

export interface AdminNavGroup {
  label: string | null;
  items: AdminNavItem[];
}

const FOLDED_KEY = "yallapp-admin-folded";
const FOLDED_EVENT = "yallapp-admin-folded";

function readFolded(): string {
  try {
    return window.localStorage.getItem(FOLDED_KEY) ?? "[]";
  } catch {
    return "[]";
  }
}

function onFoldedChange(change: () => void): () => void {
  window.addEventListener(FOLDED_EVENT, change);
  window.addEventListener("storage", change);
  return () => {
    window.removeEventListener(FOLDED_EVENT, change);
    window.removeEventListener("storage", change);
  };
}

function parseFolded(text: string): string[] {
  try {
    const value: unknown = JSON.parse(text);
    return Array.isArray(value) ? value.filter((v): v is string => typeof v === "string") : [];
  } catch {
    return [];
  }
}

/**
 * The super admin's menu: its groups with icons; on phones, opened from the top bar. A group can be
 * folded (kept on this browser); the group of the page open is never folded.
 */
export function AdminNav({ groups, footer }: { groups: AdminNavGroup[]; footer: React.ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  // The folded groups, kept on this browser (none on the server and in a private window).
  const saved = useSyncExternalStore(onFoldedChange, readFolded, () => "[]");
  const folded = parseFolded(saved);
  const toggle = (label: string) => {
    const next = folded.includes(label) ? folded.filter((l) => l !== label) : [...folded, label];
    try {
      window.localStorage.setItem(FOLDED_KEY, JSON.stringify(next));
    } catch {
      // Not kept: nothing to fold with.
    }
    window.dispatchEvent(new Event(FOLDED_EVENT));
  };
  const isCurrent = (item: AdminNavItem) => (item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(`${item.href}/`));
  const waiting = groups.flatMap((g) => g.items).reduce((n, i) => n + (i.badge?.count ?? 0), 0);
  return (
    <>
      <button
        type="button"
        aria-expanded={open}
        aria-controls="admin-menu"
        onClick={() => setOpen((v) => !v)}
        className="relative flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-night-line bg-transparent text-ivory md:hidden"
      >
        <Icon name={open ? "close" : "menu"} size={22} />
        <span className="sr-only">Menu</span>
        {waiting > 0 && !open ? <span aria-hidden="true" className="absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full bg-ember" /> : null}
      </button>
      <div id="admin-menu" className={`${open ? "flex" : "hidden"} absolute inset-x-0 top-full z-40 max-h-[calc(100vh-64px)] flex-col overflow-y-auto bg-midnight px-3 pb-4 shadow-xl md:static md:flex md:max-h-none md:flex-1 md:overflow-visible md:p-0 md:shadow-none`}>
        <div className="flex flex-col gap-3">
          {groups.map((group, gi) => {
            const here = group.items.some(isCurrent);
            const shut = group.label !== null && !here && folded.includes(group.label);
            const count = group.items.reduce((n, i) => n + (i.badge?.count ?? 0), 0);
            const listId = `admin-menu-${gi}`;
            return (
              <div key={group.label ?? gi} className="flex flex-col gap-0.5">
                {group.label ? (
                  <button
                    type="button"
                    aria-expanded={!shut}
                    aria-controls={listId}
                    onClick={() => toggle(group.label!)}
                    disabled={here}
                    className="group/fold flex h-7 cursor-pointer items-center gap-1.5 rounded-md border-0 bg-transparent px-3 text-start text-[11px] font-bold tracking-[0.08em] text-night-muted uppercase transition-colors hover:text-ivory disabled:cursor-default disabled:hover:text-night-muted"
                  >
                    <span className="min-w-0 flex-1 truncate">{group.label}</span>
                    {shut && count > 0 ? (
                      <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-ember" />
                    ) : null}
                    {here ? null : <Icon name="expand_more" size={16} className={`transition-transform duration-200 ${shut ? "-rotate-90" : ""}`} />}
                  </button>
                ) : null}
                <div id={listId} className={`${shut ? "hidden" : "flex"} flex-col gap-0.5`}>
                  {group.items.map((item) => {
                    const current = isCurrent(item);
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        // 279 Not loaded ahead: the menu's 60 links each asked the server for their page on
                        // every admin page opened, so a page opened with about 60 requests behind it.
                        prefetch={false}
                        aria-current={current ? "page" : undefined}
                        // A page opened from the menu closes it on phones.
                        onClick={() => setOpen(false)}
                        className={`group relative flex h-9 items-center gap-2.5 rounded-[10px] px-3 text-[14px] no-underline transition-colors duration-150 ${
                          current ? "bg-night-2 font-bold text-white hover:text-white" : "text-night-text hover:bg-night-2/70 hover:text-white"
                        }`}
                      >
                        {/* The page open: a short Ember bar on the item's start edge. */}
                        {current ? <span aria-hidden="true" className="absolute inset-y-2 start-0 w-[3px] rounded-full bg-ember" /> : null}
                        <Icon name={item.icon} size={19} filled={current} className={`transition-colors ${current ? "text-ember" : "text-night-muted group-hover:text-ivory"}`} />
                        <span className="min-w-0 flex-1 truncate">{item.label}</span>
                        {item.badge && item.badge.count > 0 ? (
                          <span data-nav-badge="" className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-ember px-1.5 text-[11px] font-bold text-white tabular-nums">
                            {item.badge.count}
                            <span className="sr-only"> {item.badge.label}</span>
                          </span>
                        ) : null}
                      </Link>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
        <div className="mt-5 border-t border-night-line pt-3 md:mt-auto">{footer}</div>
      </div>
    </>
  );
}
