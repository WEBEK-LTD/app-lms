"use client";

import { useState } from "react";
import { addRealtyVisitAction, setRealtyVisitAction } from "@/app/actions/realty-deals";
import { useDashT } from "@/components/dashboard-i18n";
import type { DashKey } from "@/i18n/dashboard";
import { SelectField, TextField, useRealtyAction } from "../fields";

type Answer = "confirmed" | "done" | "missed" | "cancelled";

/** 310 What can be said of a visit now: agree to it or not, and after its time, whether they came. */
export function VisitAnswers({ id, answers }: { id: number; answers: readonly Answer[] }) {
  const t = useDashT();
  const { run, pending, notice } = useRealtyAction();
  const [sure, setSure] = useState(false);
  return (
    <div className="flex flex-col items-end gap-2">
      <div className="flex flex-wrap gap-2">
        {answers.map((a) => (
          <button key={a} type="button" disabled={pending} className={a === "confirmed" || a === "done" ? "rl-btn" : a === "cancelled" ? "rl-quiet rl-danger" : "rl-quiet"} onClick={() => (a === "cancelled" && !sure ? setSure(true) : run(() => setRealtyVisitAction(id, a), () => setSure(false)))}>
            {t((a === "cancelled" && sure ? "realty.visitCancelSure" : `realty.visit_do_${a}`) as DashKey)}
          </button>
        ))}
      </div>
      {notice}
    </div>
  );
}

/** A visit the office writes for a client: agreed already, so they are told. */
export function AddVisit({ leadId, places }: { leadId: number; places: { value: string; label: string }[] }) {
  const t = useDashT();
  const { run, pending, error, notice } = useRealtyAction();
  const [open, setOpen] = useState(false);
  const [at, setAt] = useState("");
  const [place, setPlace] = useState(places[0]?.value ?? "");
  const [note, setNote] = useState("");
  if (!open)
    return (
      <button type="button" className="rl-quiet self-start" onClick={() => setOpen(true)}>
        {t("realty.visitAdd")}
      </button>
    );
  const [kind, id] = place.split(":");
  const save = () =>
    run(
      () => addRealtyVisitAction(leadId, { at: at ? new Date(at).toISOString() : "", unitId: kind === "unit" ? Number(id) : null, projectId: kind === "project" ? Number(id) : null, note }),
      () => {
        setOpen(false);
        setAt("");
        setNote("");
      },
    );
  return (
    <div className="flex flex-col gap-4">
      {notice}
      <TextField label={t("realty.visitAt")} type="datetime-local" value={at} onChange={setAt} error={error("at")} />
      <SelectField label={t("realty.visitWhere")} value={place} onChange={setPlace} options={places} />
      <TextField label={t("realty.visitNote")} value={note} onChange={setNote} maxLength={1000} />
      <div className="flex flex-wrap gap-2">
        <button type="button" className="rl-btn" disabled={pending} onClick={save}>
          {pending ? t("realty.saving") : t("realty.visitSave")}
        </button>
        <button type="button" className="rl-quiet" onClick={() => setOpen(false)}>
          {t("common.cancel")}
        </button>
      </div>
    </div>
  );
}
