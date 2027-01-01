"use client";

import { useId, useRef } from "react";
import { stopRenewingAction } from "@/app/actions/subscriptions";
import { useDashT } from "./dashboard-i18n";
import { SubmitButton } from "./form";
import { Icon } from "./icon";
import { kit } from "./studio-page/classes";

/**
 * 298 "Cancel subscription" of a plan or add-on Stripe or PayPal renews: asks
 * once, saying what is kept and until when, whether it can be brought back,
 * and nothing else (no reasons to fill in, nobody to write to).
 */
export function CancelSubscription({ id, item, until, after, trial = false, className = `${kit.ghost} h-10` }: {
  /** Our subscription's ID. */
  id: string;
  /** What is cancelled: "The Pro plan", an add-on's name. */
  item: string;
  /** Until when it keeps working; null when nothing of it is left. */
  until: string | null;
  /** What comes after it: until when it can be brought back, or that it's paid for again to go on. */
  after: string;
  /** 320 It's in its free trial: nothing was charged, and nothing will be. */
  trial?: boolean;
  className?: string;
}) {
  const t = useDashT();
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = `${useId()}-cancel`;
  return (
    <>
      <button type="button" aria-haspopup="dialog" className={className} onClick={() => dialog.current?.showModal()} data-cancel-subscription={id}>
        <Icon name="cancel" size={18} />
        {t("license.cancelSubscription")}
      </button>
      <dialog
        ref={dialog}
        aria-labelledby={titleId}
        className="m-auto w-[calc(100%-32px)] max-w-[460px] rounded-[20px] border border-(--sp-line) bg-(--sp-surface) p-0 text-(--sp-ink) shadow-[0_24px_60px_rgba(14,13,36,0.3)] backdrop:bg-[#0e0d24]/45"
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current?.close();
        }}
      >
        <form action={stopRenewingAction} className="flex flex-col gap-4 p-5 sm:p-6">
          <input type="hidden" name="subscription" value={id} />
          <div className="flex items-start gap-3">
            <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-danger-bg text-danger">
              <Icon name="cancel" size={22} />
            </span>
            <div className="flex min-w-0 flex-col gap-1.5">
              <h2 id={titleId} className="m-0 text-lg leading-snug font-bold">
                {t(trial ? "trial.cancelTitle" : "license.cancelTitle")}
              </h2>
              <p className="m-0 text-sm leading-relaxed text-(--sp-ink-2)">{until ? t(trial ? "trial.cancelText" : "license.cancelText", { item, date: until }) : t("license.cancelTextNow", { item })}</p>
              <p className="m-0 text-sm leading-relaxed text-(--sp-muted)">{after}</p>
            </div>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row-reverse">
            <SubmitButton variant="danger" className="h-11 flex-1 justify-center px-4 text-sm" pendingText={t("license.cancelling")}>
              {t("license.cancelSubscription")}
            </SubmitButton>
            <button type="button" className={`${kit.quiet} h-11 flex-1`} onClick={() => dialog.current?.close()}>
              {t(trial ? "trial.startKeep" : "license.cancelKeep")}
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}
