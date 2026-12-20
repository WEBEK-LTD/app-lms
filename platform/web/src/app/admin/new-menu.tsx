"use client";

import Link from "@/app/admin/link";
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/icon";
import type { IconName } from "@/components/icon-names";

export interface NewMenuItem {
  href: string;
  label: string;
  hint: string;
  icon: IconName;
}

/** "New" in the admin's top bar: the things a team member makes most, each one click away. */
export function NewMenu({ items }: { items: NewMenuItem[] }) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const away = (e: MouseEvent) => {
      if (box.current && !box.current.contains(e.target as Node)) setOpen(false);
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", away);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("mousedown", away);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);
  if (items.length === 0) return null;
  return (
    <div ref={box} className="relative flex-none">
      <button
        type="button"
        aria-expanded={open}
        aria-controls="admin-new-menu"
        onClick={() => setOpen((v) => !v)}
        className="flex h-11 cursor-pointer items-center gap-1.5 rounded-xl border-0 bg-midnight px-3.5 text-[14px] font-bold text-ivory transition-colors hover:bg-ink-3"
      >
        <Icon name="add" size={20} />
        <span className="hidden sm:inline">New</span>
        <span className="sr-only sm:hidden">New</span>
      </button>
      <div
        id="admin-new-menu"
        hidden={!open}
        className="admin-pop absolute end-0 top-[calc(100%+8px)] z-50 w-[300px] max-w-[calc(100vw-32px)] rounded-2xl border border-line bg-white p-1.5 shadow-[0_18px_40px_rgba(14,13,36,0.14)]"
      >
        <ul className="m-0 flex list-none flex-col p-0">
          {items.map((item) => (
            <li key={item.href}>
              <Link href={item.href} prefetch={false} onClick={() => setOpen(false)} className="flex items-center gap-3 rounded-xl px-2.5 py-2 text-midnight no-underline transition-colors hover:bg-sand hover:text-midnight">
                <span className="flex h-9 w-9 flex-none items-center justify-center rounded-lg bg-sand text-ink-3">
                  <Icon name={item.icon} size={19} />
                </span>
                <span className="flex min-w-0 flex-col">
                  <span className="text-[14px] font-semibold">{item.label}</span>
                  <span className="truncate text-[12px] text-muted">{item.hint}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
