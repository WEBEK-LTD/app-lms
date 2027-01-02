"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { deleteHsProAction, setHsProStatusAction } from "@/app/actions/home-services";
import { useDashT } from "@/components/dashboard-i18n";
import type { HsProStatus } from "@/lib/home-services/types";
import { TextField, useHsAction } from "../../fields";

/** 331 Welcoming someone who applied, or saying why not. */
export function ProDecision({ id }: { id: number }) {
  const t = useDashT();
  const { run, pending, error, notice } = useHsAction();
  const [why, setWhy] = useState<string | null>(null);
  return (
    <div className="flex flex-col gap-4">
      {why !== null ? <TextField label={t("homeServices.whyNot")} value={why} onChange={setWhy} error={error("reason")} rows={2} maxLength={300} hint={t("homeServices.whyNotHint")} /> : null}
      {notice}
      <div className="flex flex-wrap gap-2">
        {why === null ? (
          <>
            <button type="button" className="rl-btn" disabled={pending} onClick={() => run(() => setHsProStatusAction(id, "active"))}>
              {t("homeServices.approve")}
            </button>
            <button type="button" className="rl-quiet" disabled={pending} onClick={() => setWhy("")}>
              {t("homeServices.refuse")}
            </button>
          </>
        ) : (
          <>
            <button type="button" className="rl-btn" disabled={pending || !why.trim()} onClick={() => run(() => setHsProStatusAction(id, "refused", why))}>
              {t("homeServices.refuseSend")}
            </button>
            <button type="button" className="rl-quiet" disabled={pending} onClick={() => setWhy(null)}>
              {t("homeServices.back")}
            </button>
          </>
        )}
      </div>
    </div>
  );
}

export function ProStatus({ id, status, jobs }: { id: number; status: HsProStatus; jobs: number }) {
  const t = useDashT();
  const router = useRouter();
  const { run, pending, notice } = useHsAction();
  const [sure, setSure] = useState(false);
  return (
    <div className="flex flex-col gap-3">
      {notice}
      <div className="flex flex-wrap gap-2">
        {status === "active" ? (
          <button type="button" className="rl-quiet" disabled={pending} onClick={() => run(() => setHsProStatusAction(id, "paused"))}>
            {t("homeServices.pause")}
          </button>
        ) : (
          <button type="button" className="rl-btn" disabled={pending} onClick={() => run(() => setHsProStatusAction(id, "active"))}>
            {t(status === "refused" ? "homeServices.approve" : "homeServices.resume")}
          </button>
        )}
        {jobs === 0 ? (
          <button type="button" className="rl-quiet rl-danger" disabled={pending} onClick={() => (sure ? run(() => deleteHsProAction(id), () => router.push("/dashboard/home-services/professionals")) : setSure(true))}>
            {t(sure ? "homeServices.deleteSure" : "homeServices.delete")}
          </button>
        ) : null}
      </div>
    </div>
  );
}
