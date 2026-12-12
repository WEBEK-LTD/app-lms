"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Icon } from "@/components/icon";

/**
 * 262.7 The app's screens in a row that snaps, one phone at a time: swiped
 * on a phone, with Previous and Next on a computer (shown only when the row
 * is wider than the page). Right to left in Arabic, so Next goes left.
 */
export function ScreenGallery({ children, heading, label, previous, next }: { children: React.ReactNode; heading: React.ReactNode; label: string; previous: string; next: string }) {
  const row = useRef<HTMLUListElement>(null);
  const [state, setState] = useState({ overflow: false, start: true, end: false });

  const measure = useCallback(() => {
    const el = row.current;
    if (!el) return;
    const travelled = Math.abs(el.scrollLeft);
    const room = el.scrollWidth - el.clientWidth;
    setState({ overflow: room > 4, start: travelled <= 4, end: travelled >= room - 4 });
  }, []);

  useEffect(() => {
    const el = row.current;
    if (!el) return;
    measure();
    el.addEventListener("scroll", measure, { passive: true });
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => {
      el.removeEventListener("scroll", measure);
      observer.disconnect();
    };
  }, [measure]);

  const move = (direction: 1 | -1) => {
    const el = row.current;
    if (!el) return;
    const item = el.querySelector("li");
    const step = item ? item.getBoundingClientRect().width + 24 : el.clientWidth * 0.8;
    const rtl = getComputedStyle(el).direction === "rtl";
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: direction * step * (rtl ? -1 : 1) * Math.max(1, Math.floor(el.clientWidth / step) - 1), behavior: reduce ? "auto" : "smooth" });
  };

  const button =
    "flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border border-line-button bg-white text-midnight transition-colors hover:border-midnight disabled:cursor-default disabled:opacity-35 disabled:hover:border-line-button";
  return (
    <div className="flex flex-col gap-10 lg:gap-14">
      <div className="dl-gutter">{heading}</div>
      <ul ref={row} className="dl-shots dl-gutter m-0 flex list-none snap-x snap-mandatory gap-5 overflow-x-auto pt-1 pb-8 sm:gap-8" aria-label={label} data-gallery="">
        {children}
      </ul>
      <div className={`dl-gutter -mt-4 hidden justify-end gap-2.5 ${state.overflow ? "lg:flex" : ""}`}>
        <button type="button" className={button} onClick={() => move(-1)} disabled={state.start} aria-label={previous}>
          <Icon name="arrow_back" size={22} />
        </button>
        <button type="button" className={button} onClick={() => move(1)} disabled={state.end} aria-label={next}>
          <Icon name="arrow_forward" size={22} />
        </button>
      </div>
    </div>
  );
}
