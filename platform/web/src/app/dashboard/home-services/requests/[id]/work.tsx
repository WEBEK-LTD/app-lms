"use client";

import { useState } from "react";
import { cancelHsOrderAction, giveHsOrderAction } from "@/app/actions/home-services";
import { useDashT } from "@/components/dashboard-i18n";
import { SelectField, TextField, useHsAction } from "../../fields";

/** 331 Giving a waiting request to someone at a price agreed, and ending one. */
export function GiveOrder({ id, pros }: { id: number; pros: { value: string; label: string }[] }) {
  const t = useDashT();
  const { run, pending, error, notice } = useHsAction();
  const [pro, setPro] = useState(pros[0]?.value ?? "");
  const [price, setPrice] = useState("");
  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <SelectField label={t("homeServices.pro")} value={pro} onChange={setPro} options={pros} error={error("proId")} />
        <TextField label={t("homeServices.price")} value={price} onChange={setPrice} inputMode="decimal" dir="ltr" error={error("price")} />
      </div>
      {notice}
      <button type="button" className="rl-btn self-start" disabled={pending || !price.trim()} onClick={() => run(() => giveHsOrderAction(id, { proId: Number(pro), price }))}>
        {t("homeServices.giveIt")}
      </button>
    </div>
  );
}

export function OrderActions({ id }: { id: number }) {
  const t = useDashT();
  const { run, pending, notice } = useHsAction();
  const [sure, setSure] = useState(false);
  return (
    <div className="flex flex-col gap-3">
      {notice}
      {sure ? (
        <>
          <p className="m-0 text-[15px] font-semibold">{t("homeServices.cancelSure")}</p>
          <div className="flex flex-wrap gap-2">
            <button type="button" className="rl-btn" disabled={pending} onClick={() => run(() => cancelHsOrderAction(id), () => setSure(false))}>
              {t("homeServices.cancelIt")}
            </button>
            <button type="button" className="rl-quiet" disabled={pending} onClick={() => setSure(false)}>
              {t("homeServices.keepIt")}
            </button>
          </div>
        </>
      ) : (
        <button type="button" className="rl-quiet rl-danger self-start" onClick={() => setSure(true)}>
          {t("homeServices.cancelIt")}
        </button>
      )}
    </div>
  );
}
