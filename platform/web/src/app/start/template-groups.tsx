"use client";

import { useSearchParams } from "next/navigation";
import { useRef, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";

export interface TemplateGroup {
  id: string;
  name: string;
  /** How many templates it has, and the same in words ("9 templates"), read out when it is chosen. */
  count: number;
  counted: string;
}

export interface ShelfItem {
  id: string;
  groups: readonly string[];
  /** How many templates stand on it: its share of a row. */
  size: number;
  node: ReactNode;
}

/** The query that keeps the chosen group, so Back from a template's page comes back to it. */
const SHOW = "show";

/** The width a shelf of `size` templates starts from: 129 px each with 12 between them, and the card's edges; it grows to fill its row. */
const basis = (size: number) => size * 129 + (size - 1) * 12 + 36;

/**
 * 295 Yallapp Studio's templates on /start by what the business does: a
 * button for each group over every shelf. All are shown until one is
 * chosen, and without JavaScript. The buttons stay at the top while the
 * shelves scroll under them.
 */
export function TemplateGroups({ label, all, groups, shelves }: { label: string; all: TemplateGroup; groups: readonly TemplateGroup[]; shelves: readonly ShelfItem[] }) {
  const asked = useSearchParams().get(SHOW);
  // What was pressed here, else the address's.
  const [pressed, setPressed] = useState<string | null>(null);
  const wanted = pressed ?? asked;
  const chosen = groups.find((g) => g.id === wanted) ?? all;
  const top = useRef<HTMLDivElement>(null);

  function show(group: TemplateGroup) {
    if (group.id === chosen.id) return;
    const change = () => {
      flushSync(() => setPressed(group.id));
      // Deep in a long list: back to where the shelves start.
      if ((top.current?.getBoundingClientRect().top ?? 0) < 0) top.current?.scrollIntoView({ block: "start" });
    };
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // A screen turned or resized while it plays stops the motion, not the choice: nothing to report.
    if (!still && typeof document.startViewTransition === "function") document.startViewTransition(change).ready.catch(() => undefined);
    else change();
    const url = new URL(window.location.href);
    if (group.id === all.id) url.searchParams.delete(SHOW);
    else url.searchParams.set(SHOW, group.id);
    window.history.replaceState(null, "", url);
  }

  return (
    <div ref={top} className="flex flex-col gap-3" data-template-groups={chosen.id}>
      <div role="group" aria-label={label} className="sticky top-0 z-[5] -mx-4 flex gap-2 overflow-x-auto bg-[#0E0D24] px-4 py-3 [scrollbar-width:none] sm:-mx-7 sm:flex-wrap sm:px-7 [&::-webkit-scrollbar]:hidden">
        {[all, ...groups].map((group) => {
          const on = group.id === chosen.id;
          return (
            <button
              key={group.id}
              type="button"
              aria-pressed={on}
              data-show={group.id}
              onClick={(event) => {
                event.currentTarget.scrollIntoView({ block: "nearest", inline: "center" });
                show(group);
              }}
              className="flex h-10 shrink-0 cursor-pointer items-center gap-2 rounded-full px-4 font-[inherit] text-sm font-bold whitespace-nowrap motion-safe:transition-colors"
              style={on ? { background: "#E6C26E", border: "1px solid #E6C26E", color: "#0E0D24" } : { background: "#1B1A38", border: "1px solid #4A4060", color: "#F4EFE6" }}
            >
              {group.name}
              <span className="text-xs font-semibold tabular-nums" style={{ color: on ? "#3A3012" : "#B8B3C8" }}>
                {group.count}
              </span>
            </button>
          );
        })}
      </div>
      <p role="status" className="sr-only">
        {pressed ? `${chosen.name}: ${chosen.counted}` : ""}
      </p>
      <ul className="m-0 flex list-none flex-wrap gap-4 p-0">
        {shelves.map((shelf) => (
          <li key={shelf.id} hidden={chosen.id !== all.id && !shelf.groups.includes(chosen.id)} className="@container flex min-w-0" style={{ flex: `${shelf.size} 1 ${basis(shelf.size)}px` }}>
            {shelf.node}
          </li>
        ))}
      </ul>
    </div>
  );
}
