"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Icon } from "@/components/icon";

/**
 * 299.9 A table wider than the screen: it scrolls to the side in its own box,
 * with a short hint over it while there is more to see. The hint is in the
 * page from the start on small screens, and leaves its place empty at the
 * end, so nothing moves.
 */
export function SwipeBox({ hint, label, children }: { hint: string; label: string; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const [state, setState] = useState({ scrolls: false, more: true });

  useEffect(() => {
    const el = box.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const read = () => {
      const past = el.scrollWidth - el.clientWidth;
      // From right to left, scrollLeft counts down from 0.
      const next = { scrolls: past > 1, more: past - Math.abs(el.scrollLeft) > 8 };
      setState((was) => (was.scrolls === next.scrolls && was.more === next.more ? was : next));
    };
    // It also reads once as it starts to watch.
    const sizes = new ResizeObserver(read);
    sizes.observe(el);
    el.addEventListener("scroll", read, { passive: true });
    return () => {
      sizes.disconnect();
      el.removeEventListener("scroll", read);
    };
  }, []);

  return (
    <div className="flex flex-col gap-2">
      <span aria-hidden="true" data-swipe-hint="" className={`flex items-center gap-1 text-[13px] font-semibold text-accent md:hidden ${state.more ? "" : "invisible"}`}>
        {hint}
        <Icon name="arrow_forward" size={15} />
      </span>
      <div ref={box} className="-mx-4 overflow-x-auto sm:mx-0" {...(state.scrolls ? { role: "region", "aria-label": label, tabIndex: 0 } : {})}>
        {children}
      </div>
    </div>
  );
}
