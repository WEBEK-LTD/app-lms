"use client";

import { useActionState } from "react";
import { connectPlayAction } from "@/app/actions/publishing";
import { PlayKeySteps } from "@/app/dashboard/setup/play-key-steps";
import { useDashT, useKnownText } from "@/components/dashboard-i18n";
import { FieldError, FormMessage, SubmitButton } from "@/components/form";
import { Icon } from "@/components/icon";
import { KitCallout, KitSection, KitStatus } from "@/components/studio-page";
import { initialFormState } from "@/lib/forms";
import type { PlayAutoState } from "@/lib/publishing/play-auto";

const TEXT = {
  on: "publishing.auto.textOn",
  waiting: "publishing.auto.textWaiting",
  team: "publishing.auto.textTeam",
  connect: "publishing.auto.textConnect",
  first: "publishing.auto.textFirst",
} as const;

/**
 * 283.7 Google Play's automatic updates, on Publishing for every app: how it
 * works in three steps (the first release approved, connected once, every
 * change by itself), the numbered steps of the key, and the key itself.
 * `managed`: our team publishes the app and connects it (283.9), so there is
 * nothing for the client to make or upload. `wait`: what the saved key still
 * waits for, as Google last answered (a known text).
 */
export function PlayAuto({
  state,
  account,
  managed = false,
  released = false,
  wait = null,
}: {
  state: PlayAutoState;
  account: string | null;
  managed?: boolean;
  released?: boolean;
  wait?: string | null;
}) {
  const t = useDashT();
  const known = useKnownText();
  const [result, action] = useActionState(connectPlayAction, initialFormState);
  const on = state === "on";
  const saved = on || state === "waiting";
  const ours = managed || state === "team";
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
      <KitStatus tone={on ? "success" : state === "connect" || state === "waiting" ? "warn" : "neutral"}>
        {t(on ? "publishing.auto.on" : state === "waiting" ? "publishing.auto.waiting" : state === "team" ? "publishing.auto.team" : "publishing.auto.off")}
      </KitStatus>
    ),
  };
  // Connected by our team: the header says it all.
  if (ours && on) return <KitSection {...header} flush />;
  return (
    <KitSection {...header}>
      {saved ? null : (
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
      {/* Said once: not again under the answer the form just got. */}
      {wait && state === "waiting" && result.message !== wait ? (
        <KitCallout icon="error" tone="warn">
          {known(wait)}
        </KitCallout>
      ) : null}
      {saved && account ? (
        <KitCallout icon={on ? "check_circle" : "key"} tone={on ? "success" : "info"} title={t("publishing.auto.account")}>
          <bdi dir="ltr" className="break-all">
            {account}
          </bdi>
        </KitCallout>
      ) : null}
      {ours ? null : <PlayKeySteps open={state === "connect" || state === "waiting"} upload="publishing.auto.step5" />}
      {ours ? null : (
        <form action={action} className="flex flex-col gap-4">
          <FormMessage message={result.message} ok={result.ok} />
          <div className="flex flex-col gap-1.5">
            <label htmlFor="f-play-auto" className="text-sm font-semibold">
              {t(saved ? "publishing.auto.fileNew" : "publishing.auto.file")}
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
            <SubmitButton variant={saved ? "secondary" : "main"} className="h-11" name="intent" value="save" pendingText={t("publishing.auto.checking")} pendingFor={{ name: "intent", value: "save" }}>
              {t(saved ? "publishing.auto.replace" : "publishing.auto.connect")}
            </SubmitButton>
            {saved ? (
              <>
                <SubmitButton variant={on ? "secondary" : "main"} className="h-11" name="intent" value="check" pendingText={t("publishing.auto.checking")} pendingFor={{ name: "intent", value: "check" }}>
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
