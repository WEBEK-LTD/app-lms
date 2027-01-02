"use client";

import { useState } from "react";
import { recordHsMoneyAction } from "@/app/actions/home-services";
import { useDashT } from "@/components/dashboard-i18n";
import { Choice, TextField, useHsAction } from "../fields";

/** 331 Money that changed hands between the company and a professional: what they owed, unless another amount is written. */
export function MoneyForm({ proId, owed, small = false }: { proId: number; owed: number; small?: boolean }) {
  const t = useDashT();
  const { run, pending, error, notice } = useHsAction();
  const [open, setOpen] = useState(false);
  const [way, setWay] = useState<"gave" | "took">(owed < 0 ? "took" : "gave");
  const [amount, setAmount] = useState((Math.abs(owed) / 100).toFixed(2).replace(/\.00$/, ""));
  const [note, setNote] = useState("");
  if (!open)
    return (
      <div className="flex flex-col items-start gap-2">
        {notice}
        <button type="button" className={small ? "rl-quiet" : "rl-btn"} onClick={() => setOpen(true)}>
          {t(owed < 0 ? "homeServices.takeMoney" : "homeServices.giveMoney")}
        </button>
      </div>
    );
  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <Choice
        label={t("homeServices.way")}
        value={way}
        onChange={setWay}
        options={[
          { value: "took", label: t("homeServices.took") },
          { value: "gave", label: t("homeServices.gave") },
        ]}
      />
      <TextField label={t("homeServices.amount")} value={amount} onChange={setAmount} error={error("amount")} inputMode="decimal" dir="ltr" />
      <TextField label={t("homeServices.moneyNote")} value={note} onChange={setNote} error={error("note")} maxLength={200} />
      {notice}
      <div className="flex flex-wrap gap-2">
        <button type="button" className="rl-btn" disabled={pending || !amount.trim()} onClick={() => run(() => recordHsMoneyAction(proId, { way, amount, note }), () => setOpen(false))}>
          {t("homeServices.record")}
        </button>
        <button type="button" className="rl-quiet" disabled={pending} onClick={() => setOpen(false)}>
          {t("homeServices.back")}
        </button>
      </div>
    </div>
  );
}
