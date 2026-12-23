"use client";

import { useEffect, useRef, useSyncExternalStore, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { Icon } from "@/components/icon";
import type { IconName } from "@/components/icon-names";
import { btn } from "@/components/ui";

/**
 * 291.11 Rows ticked for a form that deletes them or brings them back. A
 * row's tick is an ordinary checkbox tied to the form by its id, so it can
 * sit in a table whose rows have forms of their own. The form's bar shows
 * while something is ticked, and asks before it does anything.
 */

const rowsOf = (form: string) => [...document.querySelectorAll<HTMLInputElement>(`input[type="checkbox"][name="id"][form="${form}"]`)];

function onTick(changed: () => void) {
  document.addEventListener("change", changed);
  return () => document.removeEventListener("change", changed);
}

function useTicked(form: string): { ticked: number; shown: number } {
  // One string for both numbers: it differs only when one of them does.
  const state = useSyncExternalStore(
    onTick,
    () => {
      const rows = rowsOf(form);
      return `${rows.filter((r) => r.checked).length}/${rows.length}`;
    },
    () => "0/0",
  );
  const [ticked = 0, shown = 0] = state.split("/").map(Number);
  return { ticked, shown };
}

function tickAll(form: string, on: boolean) {
  for (const row of rowsOf(form)) row.checked = on;
  document.dispatchEvent(new Event("change"));
}

const box = "block h-4 w-4 cursor-pointer accent-midnight";

/** One row's tick. */
export function TickRow({ form, value, label }: { form: string; value: string | number; label: string }) {
  return <input type="checkbox" name="id" value={value} form={form} aria-label={label} className={box} />;
}

/** The header's: every row shown, or none. */
export function TickAll({ form, label }: { form: string; label: string }) {
  const { ticked, shown } = useTicked(form);
  const input = useRef<HTMLInputElement>(null);
  const some = ticked > 0 && ticked < shown;
  useEffect(() => {
    if (input.current) input.current.indeterminate = some;
  }, [some]);
  return <input ref={input} type="checkbox" checked={shown > 0 && ticked === shown} onChange={(e) => tickAll(form, e.target.checked)} aria-label={label} className={box} />;
}

type Doing = "delete" | "restore" | "give" | "stop" | "stopped";
const DOING: Record<Doing, { verb: string; icon: IconName; look: string }> = {
  delete: { verb: "Delete", icon: "delete", look: `${btn.danger} h-10` },
  restore: { verb: "Bring back", icon: "undo", look: `${btn.primary} h-10` },
  // 291.12 One row's own actions.
  give: { verb: "Given by hand", icon: "check", look: `${btn.pill} h-8` },
  stop: { verb: "Stop renewing", icon: "block", look: `${btn.pill} h-8` },
  stopped: { verb: "It's stopped", icon: "check", look: `${btn.pill} h-8` },
};

/** The ticked rows' form and its bar. `one` and `many` are what it asks first ("{n}": how many). */
export function TickBar({ form, action, doing, from, one, many }: { form: string; action: (data: FormData) => Promise<void>; doing: Doing; from?: "invoices"; one: string; many: string }) {
  const { ticked } = useTicked(form);
  return (
    <form
      id={form}
      action={action}
      className={ticked ? "sticky bottom-4 z-10 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl border border-line-strong bg-white px-5 py-3 shadow-[0_6px_20px_rgba(14,13,36,0.12)]" : "hidden"}
    >
      {from ? <input type="hidden" name="from" value={from} /> : null}
      <span role="status" className="text-sm font-semibold tabular-nums">
        {ticked} ticked
      </span>
      <button type="button" onClick={() => tickAll(form, false)} className="cursor-pointer border-0 bg-transparent p-0 text-sm font-semibold text-muted underline underline-offset-2 hover:text-midnight">
        Clear
      </button>
      <Asks doing={doing} ask={ticked === 1 ? one : many.replace("{n}", String(ticked))} className="ms-auto">
        {DOING[doing].verb} {ticked}
      </Asks>
    </form>
  );
}

/** Every one at once, those past the end of the list too: deleted, or (`doing` "restore") brought back. */
export function EveryOne({ action, doing, from, ask, children }: { action: (data: FormData) => Promise<void>; doing: "delete" | "restore"; from?: "invoices"; ask: string; children: ReactNode }) {
  return (
    <form action={action}>
      <input type="hidden" name="all" value="1" />
      {from ? <input type="hidden" name="from" value={from} /> : null}
      <Asks doing={doing} ask={ask}>
        {children}
      </Asks>
    </form>
  );
}

/** 291.12 One row's own action, which asks first: `id` is the row's. */
export function AskedAction({ action, id, doing, ask }: { action: (data: FormData) => Promise<void>; id: string; doing: "give" | "stop" | "stopped"; ask: string }) {
  return (
    <form action={action}>
      <input type="hidden" name="id" value={id} />
      <Asks doing={doing} ask={ask}>
        {DOING[doing].verb}
      </Asks>
    </form>
  );
}

function Asks({ doing, ask, className = "", children }: { doing: Doing; ask: string; className?: string; children: ReactNode }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      onClick={(event) => {
        if (!window.confirm(ask)) event.preventDefault();
      }}
      className={`${DOING[doing].look} cursor-pointer whitespace-nowrap ${className}`}
    >
      <Icon name={pending ? "progress_activity" : DOING[doing].icon} size={18} className={pending ? "animate-spin" : ""} />
      {children}
    </button>
  );
}
