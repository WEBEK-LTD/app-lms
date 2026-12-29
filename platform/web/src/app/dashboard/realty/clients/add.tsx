"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { addRealtyLeadAction } from "@/app/actions/realty";
import { useDashT } from "@/components/dashboard-i18n";
import type { DashKey } from "@/i18n/dashboard";
import { REALTY_SOURCES } from "@/lib/realty/types";
import { Choice, Sheet, TextField, useRealtyAction } from "../fields";

/** The ways a person writes down by hand: not the app's own, nor a file's. */
const SOURCES = REALTY_SOURCES.filter((s) => s !== "app" && s !== "import");

/** 309 A client who called, wrote or walked in. */
export function AddClient() {
  const t = useDashT();
  return (
    <Sheet button={t("realty.addClient")} title={t("realty.addClient")}>
      {() => <AddForm />}
    </Sheet>
  );
}

function AddForm() {
  const t = useDashT();
  const router = useRouter();
  const { run, pending, error, notice } = useRealtyAction();
  const [form, setForm] = useState({ name: "", phone: "", email: "", source: "phone" as (typeof SOURCES)[number] });
  const [note, setNote] = useState("");
  const set = (key: keyof typeof form) => (value: string) => setForm((f) => ({ ...f, [key]: value }));
  return (
    <form
      className="flex flex-col gap-5"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        run(() => addRealtyLeadAction(form, note), (r) => router.push(`/dashboard/realty/clients/${r.id}${r.existed ? "?again=1" : ""}`));
      }}
    >
      {notice}
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label={t("realty.name")} value={form.name} onChange={set("name")} error={error("name")} maxLength={120} />
        <TextField label={t("realty.phone")} value={form.phone} onChange={set("phone")} error={error("phone")} type="tel" inputMode="tel" dir="ltr" />
      </div>
      <Choice label={t("realty.source")} value={form.source} onChange={set("source")} options={SOURCES.map((s) => ({ value: s, label: t(`realty.source_${s}` as DashKey) }))} />
      <TextField label={t("realty.asksFor")} value={note} onChange={setNote} rows={3} maxLength={2000} placeholder={t("realty.asksForExample")} />
      <button type="submit" className="rl-btn self-start" disabled={pending}>
        {pending ? t("realty.saving") : t("realty.addClient")}
      </button>
    </form>
  );
}
