"use client";

import { useRouter } from "next/navigation";
import { deleteRealtyProjectAction, setRealtyProjectStatusAction } from "@/app/actions/realty";
import { useDashT } from "@/components/dashboard-i18n";
import type { RealtyProjectStatus } from "@/lib/realty/types";
import { SureButton, useRealtyAction } from "../../fields";

/** 309 Showing a project in the app, taking it back, and deleting it. */
export function ProjectSteps({ id, name, status }: { id: number; name: string; status: RealtyProjectStatus }) {
  const t = useDashT();
  const router = useRouter();
  const { run, pending, notice } = useRealtyAction();
  const shown = status === "published";
  return (
    <>
      <button type="button" className={shown ? "rl-quiet" : "rl-btn"} disabled={pending} onClick={() => run(() => setRealtyProjectStatusAction(id, shown ? "archived" : "published"))}>
        {t(shown ? "realty.hideProject" : "realty.publishProject")}
      </button>
      {shown ? null : (
        <SureButton ask={t("realty.deleteProjectSure", { name })} disabled={pending} onSure={() => run(() => deleteRealtyProjectAction(id), () => router.push("/dashboard/realty/projects"))}>
          {t("realty.deleteProject")}
        </SureButton>
      )}
      {notice}
    </>
  );
}
