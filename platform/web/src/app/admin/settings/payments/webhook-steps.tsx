import type { ReactNode } from "react";
import { CopyButton } from "@/components/copy-button";
import { Icon } from "@/components/icon";
import { btn } from "@/components/ui";

export interface WebhookStep {
  text: ReactNode;
  /** What to paste or search for in the gateway's dashboard, each with its copy button. */
  values?: readonly string[];
}

/**
 * 291.15 The webhook, one step after the other as the gateway's dashboard
 * asks for it, with every address and event ready to copy. Open until it's
 * saved here.
 */
export function WebhookSteps({ title, open, steps }: { title: string; open: boolean; steps: WebhookStep[] }) {
  return (
    <details open={open} className="group rounded-xl border border-line px-4 py-3">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-[15px] font-bold [&::-webkit-details-marker]:hidden">
        {title}
        <Icon name="expand_more" size={20} className="text-muted transition-transform group-open:rotate-180" />
      </summary>
      <ol className="m-0 mt-4 flex list-none flex-col gap-4 p-0">
        {steps.map((step, i) => (
          <li key={i} className="flex gap-3">
            <span className="flex size-7 shrink-0 items-center justify-center rounded-full border border-line-strong text-[13px] font-bold">{i + 1}</span>
            <div className="flex min-w-0 flex-1 flex-col gap-2 pt-0.5">
              <p className="m-0 text-[15px] leading-relaxed text-ink-4">{step.text}</p>
              {step.values?.length ? (
                <ul className="m-0 flex list-none flex-col gap-2 p-0">
                  {step.values.map((value) => (
                    <li key={value} className="flex items-center justify-between gap-3 rounded-lg border border-line-soft px-3 py-1.5">
                      <code className="min-w-0 text-[13px] font-semibold break-all">{value}</code>
                      <CopyButton value={value} className={`${btn.pill} h-9 shrink-0`} />
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          </li>
        ))}
      </ol>
    </details>
  );
}
