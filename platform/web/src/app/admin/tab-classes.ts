/** The admin's tab box and its links, apart from kit.tsx so a "use client" file can take them without the rest. */

/** A row of filters (Queued, Building, All…): one white box with the chosen one in Midnight. */
// One row that scrolls sideways on a phone; it wraps from the small breakpoint up.
export const tabsBox = "flex w-fit max-w-full gap-1 overflow-x-auto rounded-xl border border-line bg-white p-1 [scrollbar-width:none] sm:flex-wrap";

export function tabClass(current: boolean): string {
  return `flex h-8 flex-none items-center gap-1.5 rounded-lg px-3 text-[13.5px] whitespace-nowrap no-underline transition-colors ${
    current ? "bg-midnight font-semibold text-ivory hover:text-ivory" : "text-ink-3 hover:bg-sand hover:text-midnight"
  }`;
}
