"use client";

import { useState } from "react";
import { importRealtyLeadsAction, importRealtyUnitsAction, type ImportReport, type RealtyReply } from "@/app/actions/realty";
import { useDashT } from "@/components/dashboard-i18n";
import type { DashKey } from "@/i18n/dashboard";
import { Sheet, useRealtyAction } from "./fields";

/**
 * 310 The office's own Excel or CSV file: read first, so the person sees how
 * many are new and which lines can't be read, and only then saved.
 */
export function ImportSheet({ what, projectId }: { what: "units" | "leads"; projectId?: number }) {
  const t = useDashT();
  const { run, pending, notice, clear } = useRealtyAction();
  const [file, setFile] = useState<File | null>(null);
  const [report, setReport] = useState<ImportReport | null>(null);
  const [saved, setSaved] = useState(false);
  const form = () => {
    const data = new FormData();
    data.set("file", file!);
    return data;
  };
  const read = (save: boolean) => async (): Promise<RealtyReply<ImportReport>> => {
    if (what === "units") return importRealtyUnitsAction(projectId!, save, form());
    let from: number | null = 0;
    const sum: ImportReport = { created: 0, updated: 0, errors: [] };
    while (from !== null) {
      const reply: Awaited<ReturnType<typeof importRealtyLeadsAction>> = await importRealtyLeadsAction(save, from, form());
      if (!reply.ok) return reply;
      sum.created += reply.created;
      sum.updated += reply.updated;
      sum.errors = reply.errors;
      setReport({ ...sum });
      from = reply.next;
    }
    return { ok: true, ...sum };
  };
  const reset = () => {
    setReport(null);
    setSaved(false);
    clear();
  };
  return (
    <Sheet button={t("realty.importFile")} buttonClass="rl-quiet" title={t(`realty.import_${what}` as DashKey)}>
      {(close) => (
        <>
          <p className="m-0 text-[15px] leading-relaxed text-(--sp-muted)">{t(`realty.importHelp_${what}` as DashKey)}</p>
          <label className="rl-add-photo !aspect-auto min-h-[104px]">
            <span className="px-4 text-[15px] text-(--sp-ink)">
              <bdi>{file ? file.name : t("realty.importChoose")}</bdi>
            </span>
            <span>{t("realty.importKinds")}</span>
            <input
              type="file"
              accept=".xlsx,.csv,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
              className="sr-only"
              onChange={(e) => {
                reset();
                setFile(e.target.files?.[0] ?? null);
              }}
            />
          </label>
          {notice}
          {report ? (
            <div role="status" className="flex flex-col gap-3">
              <p className="m-0 text-[17px] font-bold">{t(saved ? "realty.importDone" : "realty.importFound", { created: report.created, updated: report.updated })}</p>
              {report.errors.length ? (
                <details open={!saved}>
                  <summary className="cursor-pointer text-[14.5px] font-semibold rl-late">{t("realty.importWrong", { count: report.errors.length })}</summary>
                  <ul className="m-0 mt-2 flex max-h-[220px] list-none flex-col gap-1.5 overflow-y-auto p-0 text-[14px]">
                    {report.errors.map((e) => (
                      <li key={e.line}>
                        {t("realty.importLine", { line: e.line })} {t(`realty.wrong_${e.problem}` as DashKey)} {e.value ? <bdi className="text-(--sp-muted)">({e.value})</bdi> : null}
                      </li>
                    ))}
                  </ul>
                </details>
              ) : null}
            </div>
          ) : null}
          <div className="flex flex-wrap gap-2">
            {saved ? (
              <button type="button" className="rl-btn" onClick={close}>
                {t("realty.done")}
              </button>
            ) : report ? (
              <button type="button" className="rl-btn" disabled={pending || report.created + report.updated === 0} onClick={() => run(read(true), (r) => (setReport(r), setSaved(true)))}>
                {pending ? t("realty.saving") : t("realty.importSave", { count: report.created + report.updated })}
              </button>
            ) : (
              <button type="button" className="rl-btn" disabled={!file || pending} onClick={() => run(read(false), setReport)}>
                {pending ? t("realty.importReading") : t("realty.importRead")}
              </button>
            )}
          </div>
        </>
      )}
    </Sheet>
  );
}
