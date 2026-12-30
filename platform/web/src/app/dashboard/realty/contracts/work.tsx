"use client";

import Link from "next/link";
import { useState } from "react";
import { cancelRealtyContractAction, payRealtyCommissionAction, payRealtyInstalmentAction, sendRealtyContractAction, signRealtyContractAction } from "@/app/actions/realty-deals";
import { useDashT } from "@/components/dashboard-i18n";
import { Icon } from "@/components/icon";
import type { RealtyContractStatus } from "@/lib/realty/types";
import { SureButton, TextField, useRealtyAction } from "../fields";

/** 310 What comes next for a contract: to the client's app, signed on paper, printed, changed or cancelled. */
export function ContractActions({ id, status, clientName, inApp, mayCancel }: { id: number; status: RealtyContractStatus; clientName: string; inApp: boolean; mayCancel: boolean }) {
  const t = useDashT();
  const { run, pending, notice } = useRealtyAction();
  const [paper, setPaper] = useState(false);
  const [name, setName] = useState(clientName);
  const open = status === "draft" || status === "sent";
  return (
    <div className="flex flex-col gap-4 print:hidden">
      {notice}
      {paper ? (
        <div className="flex flex-col gap-3">
          <TextField label={t("realty.cSignedBy")} value={name} onChange={setName} maxLength={120} />
          <div className="flex flex-wrap gap-2">
            <button type="button" className="rl-btn" disabled={pending} onClick={() => run(() => signRealtyContractAction(id, name), () => setPaper(false))}>
              {t("realty.cSignSure")}
            </button>
            <button type="button" className="rl-quiet" onClick={() => setPaper(false)}>
              {t("common.cancel")}
            </button>
          </div>
          <p className="m-0 text-[14px] text-(--sp-muted)">{t("realty.cSignHint")}</p>
        </div>
      ) : (
        <div className="flex flex-wrap gap-2">
          {status === "draft" && inApp ? (
            <button type="button" className="rl-btn" disabled={pending} onClick={() => run(() => sendRealtyContractAction(id))}>
              <Icon name="send" size={19} />
              {t("realty.cSend")}
            </button>
          ) : null}
          {open ? (
            <button type="button" className={status === "draft" && inApp ? "rl-quiet" : "rl-btn"} onClick={() => setPaper(true)}>
              {t("realty.cSignPaper")}
            </button>
          ) : null}
          {open ? (
            <Link href={`/dashboard/realty/contracts/${id}?edit=1`} className="rl-quiet">
              {t("realty.cEdit")}
            </Link>
          ) : null}
          <button type="button" className="rl-quiet" onClick={() => window.print()}>
            <Icon name="assignment" size={19} />
            {t("realty.cPrint")}
          </button>
          {mayCancel ? (
            <SureButton ask={t(status === "signed" ? "realty.cCancelSignedSure" : "realty.cCancelSure")} disabled={pending} onSure={() => run(() => cancelRealtyContractAction(id))}>
              {t("realty.cCancel")}
            </SureButton>
          ) : null}
        </div>
      )}
      {status === "draft" && !inApp && !paper ? <p className="m-0 text-[14.5px] leading-relaxed text-(--sp-muted)">{t("realty.cNoApp")}</p> : null}
    </div>
  );
}

/** A payment received, or taken back when it was marked by mistake. */
export function PaidButton({ contractId, id, paid }: { contractId: number; id: number; paid: boolean }) {
  const t = useDashT();
  const { run, pending, notice } = useRealtyAction();
  return (
    <span className="flex flex-col items-end gap-1 print:hidden">
      <button type="button" className="rl-quiet !min-h-9 !px-4" disabled={pending} onClick={() => run(() => payRealtyInstalmentAction(contractId, id, !paid))}>
        {t(paid ? "realty.payUndo" : "realty.payMark")}
      </button>
      {notice}
    </span>
  );
}

export function CommissionButton({ id, paid }: { id: number; paid: boolean }) {
  const t = useDashT();
  const { run, pending, notice } = useRealtyAction();
  return (
    <span className="flex flex-col items-end gap-1 print:hidden">
      <button type="button" className="rl-quiet !min-h-9 !px-4" disabled={pending} onClick={() => run(() => payRealtyCommissionAction(id, !paid))}>
        {t(paid ? "realty.commissionUndo" : "realty.commissionMark")}
      </button>
      {notice}
    </span>
  );
}
