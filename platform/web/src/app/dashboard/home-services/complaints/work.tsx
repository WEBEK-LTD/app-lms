"use client";

import { useState } from "react";
import { answerHsComplaintAction } from "@/app/actions/home-services";
import { useDashT } from "@/components/dashboard-i18n";
import { TextField, useHsAction } from "../fields";

/** 331 The company's answer to a complaint, sent to the customer's phone, and closing it. */
export function ComplaintAnswer({ id, reply, closed }: { id: number; reply: string | null; closed: boolean }) {
  const t = useDashT();
  const { run, pending, error, notice } = useHsAction();
  const [text, setText] = useState(reply ?? "");
  if (closed)
    return reply ? (
      <p className="m-0 rounded-3xl bg-(--rl-ground) px-4 py-3 text-[15px] leading-relaxed break-words">
        <bdi>{reply}</bdi>
      </p>
    ) : null;
  return (
    <div className="flex flex-col gap-3">
      <TextField label={t("homeServices.answer")} value={text} onChange={setText} error={error("reply")} rows={3} maxLength={2000} hint={t("homeServices.answerHint")} />
      {notice}
      <div className="flex flex-wrap gap-2">
        <button type="button" className="rl-btn" disabled={pending || !text.trim() || text.trim() === reply} onClick={() => run(() => answerHsComplaintAction(id, text, false))}>
          {t("homeServices.sendAnswer")}
        </button>
        <button type="button" className="rl-quiet" disabled={pending} onClick={() => run(() => answerHsComplaintAction(id, text, true))}>
          {t("homeServices.close")}
        </button>
      </div>
    </div>
  );
}
