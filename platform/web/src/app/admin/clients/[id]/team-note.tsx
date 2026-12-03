"use client";

import { useActionState, useState } from "react";
import { saveTeamNoteAction } from "@/app/actions/admin-team-note";
import { FormMessage, SubmitButton } from "@/components/form";
import { Icon } from "@/components/icon";
import { initialFormState } from "@/lib/forms";

/** The team's own note on a client (never shown to the client): read, and edited by those who may edit clients. */
export function TeamNote({ clientId, note, edit }: { clientId: string; note: string | null; edit: boolean }) {
  const [state, action] = useActionState(saveTeamNoteAction, initialFormState);
  const [editing, setEditing] = useState(false);
  const shown = state.ok ? (state.values?.note ?? "") : (note ?? "");
  return (
    <section aria-labelledby="h-team-note" className="flex flex-col gap-2.5 border-t border-line pt-[18px]">
      <h2 id="h-team-note" className="m-0 text-[11px] font-semibold tracking-[0.08em] text-muted uppercase">
        Note from the team
      </h2>
      {editing ? (
        <form
          action={async (formData) => {
            await action(formData);
            setEditing(false);
          }}
          className="flex flex-col gap-2"
        >
          <input type="hidden" name="clientId" value={clientId} />
          <label htmlFor="f-team-note" className="sr-only">
            Note from the team
          </label>
          <textarea id="f-team-note" name="note" rows={4} maxLength={1000} defaultValue={shown} className="input min-h-24 py-2.5 text-[13.5px]" placeholder="What the team should know: plans, preferences, the best time to call." />
          <div className="flex gap-2">
            <SubmitButton className="h-9 px-3 text-sm" pendingText="Saving…">
              Save note
            </SubmitButton>
            <button type="button" onClick={() => setEditing(false)} className="h-9 cursor-pointer rounded-[10px] border border-line bg-transparent px-3 text-sm font-semibold text-midnight">
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <>
          <p className="m-0 text-[13.5px] leading-relaxed whitespace-pre-wrap text-ink-3">{shown || "No note yet."}</p>
          <FormMessage message={state.message} ok={state.ok} />
          {edit ? (
            <button type="button" onClick={() => setEditing(true)} className="flex cursor-pointer items-center gap-1 self-start border-0 bg-transparent p-0 text-[12.5px] font-semibold text-muted hover:text-midnight">
              <Icon name="edit" size={16} />
              {shown ? "Edit note" : "Add a note"}
            </button>
          ) : null}
        </>
      )}
    </section>
  );
}
