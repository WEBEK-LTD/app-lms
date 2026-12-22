"use client";

import { useActionState } from "react";
import { connectPlayAction } from "@/app/actions/publishing";
import { PlayKeySteps } from "@/app/dashboard/setup/play-key-steps";
import { useDashT } from "@/components/dashboard-i18n";
import { FieldError, FormMessage, SubmitButton } from "@/components/form";
import { Icon } from "@/components/icon";
import { KitCallout, KitSection, KitStatus } from "@/components/studio-page";
import { initialFormState } from "@/lib/forms";
import type { PlayAutoState } from "@/lib/publishing/play-auto";

const TEXT = {
  on: "publishing.auto.textOn",
  shared: "publishing.auto.textShared",
  team: "publishing.auto.textTeam",
  connect: "publishing.auto.textConnect",
  first: "publishing.auto.textFirst",
} as const;

/**
 * 283.7 Google Play's automatic updates, on Publishing for every app: how it
 * works in three steps (the first release approved, connected once, every
 * change by itself), the numbered steps of the key, and the key itself.
 */
export function PlayAuto({ state, account, released = false }: { state: PlayAutoState; account: string | null; released?: boolean }) {
  const t = useDashT();
  const [result, action] = useActionState(connectPlayAction, initialFormState);
  const on = state === "on";
  // 283.11 Our team publishes it: with Yallapp's own account, so there is nothing for the client to make or upload.
  const ours = state === "team" || state === "shared";
  const how = [
    { title: t("publishing.auto.how1"), text: t(ours ? "publishing.auto.team1Text" : "publishing.auto.how1Text"), done: state === "connect" || released },
    { title: t(ours ? "publishing.auto.team2" : "publishing.auto.how2"), text: t(ours ? "publishing.auto.team2Text" : "publishing.auto.how2Text"), done: false },
    { title: t("publishing.auto.how3"), text: t("publishing.auto.how3Text"), done: false },
  ];
  const error = result.errors?.googlePlayFile;
  const header = {
    titleId: "h-play-auto",
    title: t("publishing.auto.title"),
    description: t(TEXT[state]),
    "data-play-auto": state,
    actions: (
      <KitStatus tone={on || state === "shared" ? "success" : state === "connect" ? "warn" : "neutral"}>
        {t(on || state === "shared" ? "publishing.auto.on" : state === "team" ? "publishing.auto.team" : "publishing.auto.off")}
      </KitStatus>
    ),
  };
  // Connected by our team: the header says it all.
  if (state === "shared") return <KitSection {...header} flush />;
  return (
    <KitSection {...header}>
      {on ? null : (
        <ol className="m-0 grid list-none gap-3 p-0 [grid-template-columns:repeat(auto-fit,minmax(min(210px,100%),1fr))]">
          {how.map((step, i) => (
            <li key={step.title} className="flex gap-3 rounded-2xl bg-(--sp-soft) p-4" data-done={step.done ? "" : undefined}>
              <span
                aria-hidden="true"
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold tabular-nums ${step.done ? "bg-success-bg text-success" : "bg-(--sp-tile) text-(--sp-ink)"}`}
              >
                {step.done ? <Icon name="check" size={18} /> : i + 1}
              </span>
              <span className="flex min-w-0 flex-col gap-0.5">
                <span className="text-[15px] font-bold">{step.title}</span>
                <span className="text-sm leading-relaxed text-(--sp-muted)">{step.text}</span>
              </span>
            </li>
          ))}
        </ol>
      )}
      {on && account ? (
        <KitCallout icon="check_circle" tone="success" title={t("publishing.auto.account")}>
          <bdi dir="ltr" className="break-all">
            {account}
          </bdi>
        </KitCallout>
      ) : null}
      {ours ? null : <PlayKeySteps open={state === "connect"} upload="publishing.auto.step5" />}
      {ours ? null : (
        <form action={action} className="flex flex-col gap-4">
          <FormMessage message={result.message} ok={result.ok} />
          <div className="flex flex-col gap-1.5">
            <label htmlFor="f-play-auto" className="text-sm font-semibold">
              {t(on ? "publishing.auto.fileNew" : "publishing.auto.file")}
            </label>
            <input
              id="f-play-auto"
              name="googlePlayFile"
              type="file"
              accept="application/json,.json"
              aria-invalid={error ? true : undefined}
              aria-describedby={`f-play-auto-hint${error ? " f-play-auto-error" : ""}`}
              className="block w-full min-w-0 rounded-[10px] border border-line-strong bg-white p-2 text-sm file:me-3 file:rounded-lg file:border-0 file:bg-ivory file:px-3 file:py-2 file:font-semibold file:text-midnight"
            />
            <span id="f-play-auto-hint" className="text-xs text-(--sp-muted)">
              {t("publishing.auto.fileHint")}
            </span>
            <FieldError id="f-play-auto-error" error={error} />
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <SubmitButton variant={on ? "secondary" : "main"} className="h-11" name="intent" value="save" pendingText={t("publishing.auto.checking")} pendingFor={{ name: "intent", value: "save" }}>
              {t(on ? "publishing.auto.replace" : "publishing.auto.connect")}
            </SubmitButton>
            {on ? (
              <>
                <SubmitButton variant="secondary" className="h-11" name="intent" value="check" pendingText={t("publishing.auto.checking")} pendingFor={{ name: "intent", value: "check" }}>
                  {t("publishing.auto.check")}
                </SubmitButton>
                <button type="submit" name="intent" value="remove" className="min-h-11 cursor-pointer border-0 bg-transparent px-2 text-sm font-semibold text-danger hover:underline">
                  {t("common.remove")}
                </button>
              </>
            ) : null}
          </div>
        </form>
      )}
    </KitSection>
  );
}
