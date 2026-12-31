"use client";

import { useId, useRef } from "react";
import { startPlanNowAction } from "@/app/actions/subscriptions";
import { useDashT } from "./dashboard-i18n";
import { SubmitButton } from "./form";
import { Icon } from "./icon";
import { kit } from "./studio-page/classes";

/**
 * 320 "Start the plan now", during its free trial: asks once, naming what is
 * charged today, then Stripe ends the trial and charges it. The amount shown
 * goes with it, and the server charges nothing when it isn't that any more.
 */
export function StartPlan({ id, amount, cents, className = `${kit.main} h-10 max-sm:basis-full` }: {
  /** Our subscription's ID. */
  id: string;
  /** What is charged now, as it's written: "$200". */
  amount: string;
  cents: number;
  className?: string;
}) {
  const t = useDashT();
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = `${useId()}-start`;
  return (
    <>
      <button type="button" aria-haspopup="dialog" className={className} onClick={() => dialog.current?.showModal()} data-start-plan={id}>
        <Icon name="play_arrow" size={18} />
        {t("trial.start")}
      </button>
      <dialog
        ref={dialog}
        aria-labelledby={titleId}
        className="m-auto w-[calc(100%-32px)] max-w-[460px] rounded-[20px] border border-(--sp-line) bg-(--sp-surface) p-0 text-(--sp-ink) shadow-[0_24px_60px_rgba(14,13,36,0.3)] backdrop:bg-[#0e0d24]/45"
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current?.close();
        }}
      >
        <form action={startPlanNowAction} className="flex flex-col gap-4 p-5 sm:p-6">
          <input type="hidden" name="subscription" value={id} />
          <input type="hidden" name="amount" value={cents} />
          <div className="flex items-start gap-3">
            <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-peach text-accent">
              <Icon name="credit_card" size={22} />
            </span>
            <div className="flex min-w-0 flex-col gap-1.5">
              <h2 id={titleId} className="m-0 text-lg leading-snug font-bold">
                {t("trial.startTitle")}
              </h2>
              <p className="m-0 text-sm leading-relaxed text-(--sp-ink-2)">{t("trial.startText", { amount })}</p>
            </div>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row-reverse">
            <SubmitButton variant="main" className="h-11 flex-1 justify-center px-4 text-sm" pendingText={t("trial.starting")}>
              {t("trial.startConfirm", { amount })}
            </SubmitButton>
            <button type="button" className={`${kit.quiet} h-11 flex-1`} onClick={() => dialog.current?.close()}>
              {t("trial.startKeep")}
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}
