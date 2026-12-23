"use client";

import { useActionState, useState } from "react";
import { saveWheelAction } from "@/app/actions/wheel";
import { Field, FieldError, FormMessage, SubmitButton } from "@/components/form";
import { useDashT } from "@/components/dashboard-i18n";
import { DefaultSelect } from "@/components/default-select";
import { Icon } from "@/components/icon";
import { FormActions, FormSection } from "@/components/page-kit";
import { btn } from "@/components/ui";
import { sliceChances, WHEEL_LIMITS } from "@/lib/catalog/wheel-limits";
import { initialFormState } from "@/lib/forms";
import { keepChoice } from "@/lib/keep-choice";

type Kind = "percent" | "amount" | "none";
interface SliceDraft {
  key: number;
  label: string;
  kind: Kind;
  value: string;
  minOrder: string;
  weight: string;
}

const KINDS: readonly Kind[] = ["percent", "amount", "none"];
const FREQUENCIES = ["once", "day", "week"] as const;

function slicesOf(values: Record<string, string>): SliceDraft[] {
  const count = Math.min(WHEEL_LIMITS.maxSlices, Math.max(0, Number(values.sliceCount) || 0));
  return Array.from({ length: count }, (_, n) => ({
    key: n,
    label: values[`slice${n}Label`] ?? "",
    kind: KINDS.find((k) => k === values[`slice${n}Kind`]) ?? "none",
    value: values[`slice${n}Value`] ?? "",
    minOrder: values[`slice${n}MinOrder`] ?? "",
    weight: values[`slice${n}Weight`] ?? "",
  }));
}

/** 289.15 Store › Spin wheel: on or off, its 4 to 8 slices with their chances, how often and how long, its days; the wheel as the app shows it beside. */
export function WheelForm({ values, currency }: { values: Record<string, string>; currency: string }) {
  const t = useDashT();
  const [state, action] = useActionState(saveWheelAction, initialFormState);
  const [slices, setSlices] = useState<SliceDraft[]>(() => slicesOf(values));
  const [nextKey, setNextKey] = useState<number>(WHEEL_LIMITS.maxSlices);
  const value = (key: string) => state.values?.[key] ?? values[key] ?? "";
  const enabled = state.values ? state.values.enabled === "on" : values.enabled === "on";
  const chances = sliceChances(slices.map((s) => ({ weight: Number(s.weight) || 0 })));
  const change = (key: number, patch: Partial<SliceDraft>) => setSlices((all) => all.map((s) => (s.key === key ? { ...s, ...patch } : s)));
  const add = () => {
    if (slices.length >= WHEEL_LIMITS.maxSlices) return;
    setSlices((all) => [...all, { key: nextKey, label: "", kind: "percent", value: "", minOrder: "", weight: "10" }]);
    setNextKey((k) => k + 1);
  };
  const remove = (key: number) => setSlices((all) => (all.length > WHEEL_LIMITS.minSlices ? all.filter((s) => s.key !== key) : all));
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-start">
      <form action={action} noValidate className="flex min-w-0 flex-col gap-5">
        <FormMessage message={state.message} ok={state.ok} />
        <input type="hidden" name="sliceCount" value={slices.length} />
        <FormSection id="f-wheel-show" title={t("wheel.formShow")}>
          <label className="flex cursor-pointer items-start gap-3">
            <input type="checkbox" name="enabled" defaultChecked={enabled} className="mt-1 h-4 w-4 accent-midnight" />
            <span className="flex flex-col gap-0.5">
              <span className="text-[15px] font-semibold">{t("wheel.enabled")}</span>
              <span className="text-[13px] text-muted">{t("wheel.enabledHint")}</span>
            </span>
          </label>
        </FormSection>
        <FormSection id="f-wheel-slices" title={t("wheel.formSlices")} description={t("wheel.formSlicesHint")}>
          <FieldError id="f-wheel-slices-error" error={state.errors?.slices} />
          <ol className="m-0 flex list-none flex-col gap-3 p-0">
            {slices.map((s, n) => (
              <li key={s.key} className="flex flex-col gap-3 rounded-xl border border-line p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[14px] font-extrabold text-midnight">{t("wheel.slice", { n: n + 1 })}</span>
                  <span className="flex items-center gap-3">
                    <span className="text-[13px] font-semibold text-muted tabular-nums">{t("wheel.chance", { percent: chances[n] ?? 0 })}</span>
                    {slices.length > WHEEL_LIMITS.minSlices ? (
                      <button type="button" onClick={() => remove(s.key)} aria-label={t("wheel.removeSliceLabel", { n: n + 1 })} className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[13px] font-semibold text-danger hover:bg-danger-bg">
                        <Icon name="delete" size={16} />
                        {t("wheel.removeSlice")}
                      </button>
                    ) : null}
                  </span>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <Field
                    id={`f-wheel-${s.key}-label`}
                    label={t("wheel.label")}
                    name={`slice${n}Label`}
                    value={s.label}
                    onChange={(e) => change(s.key, { label: e.target.value })}
                    maxLength={WHEEL_LIMITS.labelChars}
                    dir="auto"
                    hint={t("wheel.labelHint")}
                    error={state.errors?.[`slice${n}Label`]}
                    required
                  />
                  <div className="flex min-w-0 flex-col gap-1.5">
                    <label htmlFor={`f-wheel-${s.key}-kind`} className="text-sm font-semibold">
                      {t("wheel.kind")}
                    </label>
                    <select id={`f-wheel-${s.key}-kind`} name={`slice${n}Kind`} value={s.kind} ref={keepChoice} onChange={(e) => change(s.key, { kind: e.target.value as Kind })} className="input">
                      {KINDS.map((k) => (
                        <option key={k} value={k}>
                          {t(`wheel.kind_${k}`)}
                        </option>
                      ))}
                    </select>
                  </div>
                  {s.kind !== "none" ? (
                    <>
                      <Field
                        id={`f-wheel-${s.key}-value`}
                        label={s.kind === "percent" ? t("wheel.valuePercent") : t("wheel.valueAmount", { currency })}
                        name={`slice${n}Value`}
                        value={s.value}
                        onChange={(e) => change(s.key, { value: e.target.value })}
                        inputMode={s.kind === "percent" ? "numeric" : "decimal"}
                        dir="ltr"
                        error={state.errors?.[`slice${n}Value`]}
                        required
                      />
                      <Field
                        id={`f-wheel-${s.key}-min`}
                        label={t("wheel.minOrder", { currency })}
                        name={`slice${n}MinOrder`}
                        value={s.minOrder}
                        onChange={(e) => change(s.key, { minOrder: e.target.value })}
                        inputMode="decimal"
                        dir="ltr"
                        hint={t("wheel.minOrderHint")}
                        error={state.errors?.[`slice${n}MinOrder`]}
                      />
                    </>
                  ) : null}
                  <Field
                    id={`f-wheel-${s.key}-weight`}
                    label={t("wheel.weight")}
                    name={`slice${n}Weight`}
                    value={s.weight}
                    onChange={(e) => change(s.key, { weight: e.target.value })}
                    inputMode="numeric"
                    dir="ltr"
                    error={state.errors?.[`slice${n}Weight`]}
                    className="sm:max-w-[200px]"
                    required
                  />
                </div>
              </li>
            ))}
          </ol>
          {slices.length < WHEEL_LIMITS.maxSlices ? (
            <button type="button" onClick={add} className={`${btn.secondary} h-10 self-start`}>
              <Icon name="add" size={18} />
              {t("wheel.addSlice")}
            </button>
          ) : null}
        </FormSection>
        <FormSection id="f-wheel-rules" title={t("wheel.formRules")}>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex min-w-0 flex-col gap-1.5">
              <label htmlFor="f-wheel-frequency" className="text-sm font-semibold">
                {t("wheel.frequency")}
              </label>
              <DefaultSelect id="f-wheel-frequency" name="frequency" defaultValue={value("frequency")} className="input" aria-describedby="f-wheel-frequency-hint">
                {FREQUENCIES.map((f) => (
                  <option key={f} value={f}>
                    {t(`wheel.frequency_${f}`)}
                  </option>
                ))}
              </DefaultSelect>
              <span id="f-wheel-frequency-hint" className="text-xs text-muted">
                {t("wheel.frequencyHint")}
              </span>
              <FieldError id="f-wheel-frequency-error" error={state.errors?.frequency} />
            </div>
            <Field id="f-wheel-days" label={t("wheel.codeDays")} name="codeDays" type="number" min={WHEEL_LIMITS.minDays} max={WHEEL_LIMITS.maxDays} dir="ltr" defaultValue={value("codeDays")} hint={t("wheel.codeDaysHint")} error={state.errors?.codeDays} required />
          </div>
        </FormSection>
        <FormSection id="f-wheel-dates" title={t("wheel.formDays")} description={t("wheel.formDaysHint")}>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="f-wheel-starts" label={t("wheel.startsOn")} name="startsOn" type="date" dir="ltr" defaultValue={value("startsOn")} error={state.errors?.startsOn} />
            <Field id="f-wheel-ends" label={t("wheel.endsOn")} name="endsOn" type="date" dir="ltr" defaultValue={value("endsOn")} error={state.errors?.endsOn} />
          </div>
        </FormSection>
        <FormActions>
          <SubmitButton className="h-10" pendingText={t("common.saving")}>
            {t("wheel.save")}
          </SubmitButton>
        </FormActions>
      </form>
      <aside aria-labelledby="h-wheel-preview" className="flex flex-col gap-3 rounded-xl border border-line bg-sand p-4 lg:sticky lg:top-6">
        <div className="flex flex-col gap-0.5">
          <p id="h-wheel-preview" className="m-0 text-[15px] font-extrabold text-midnight">
            {t("wheel.preview")}
          </p>
          <p className="m-0 text-[13px] text-muted">{t("wheel.previewHint")}</p>
        </div>
        <WheelPreview labels={slices.map((s) => ({ text: s.label, prize: s.kind !== "none" }))} />
      </aside>
    </div>
  );
}

const SIZE = 240;
const R = 108;

/** A point on the wheel, `deg` clockwise from the top. */
function point(deg: number, radius: number): [number, number] {
  const rad = ((deg - 90) * Math.PI) / 180;
  return [radius * Math.cos(rad), radius * Math.sin(rad)];
}

/** The wheel as the app draws it: equal slices clockwise from the top, the pointer at the top; flat colours. */
export function WheelPreview({ labels }: { labels: { text: string; prize: boolean }[] }) {
  const n = Math.max(1, labels.length);
  const step = 360 / n;
  return (
    <svg viewBox={`${-SIZE / 2} ${-SIZE / 2} ${SIZE} ${SIZE}`} className="mx-auto block w-full max-w-[260px]" role="img" aria-label={labels.map((l) => l.text).join(", ")}>
      <circle r={R + 6} fill="var(--color-midnight)" />
      {labels.map((label, i) => {
        const [x1, y1] = point(i * step, R);
        const [x2, y2] = point((i + 1) * step, R);
        const dark = i % 2 === 0;
        const fill = !label.prize ? "var(--color-line-soft)" : dark ? "var(--color-midnight)" : "var(--color-peach)";
        const ink = !label.prize ? "var(--color-muted)" : dark ? "var(--color-ivory)" : "var(--color-midnight)";
        const mid = i * step + step / 2;
        // Read from the middle outwards; on the left half turned over, so no label is upside down.
        const turned = mid > 180;
        const text = [...label.text].length > 14 ? `${[...label.text].slice(0, 13).join("")}…` : label.text;
        return (
          <g key={i}>
            <path d={`M 0 0 L ${x1} ${y1} A ${R} ${R} 0 ${step > 180 ? 1 : 0} 1 ${x2} ${y2} Z`} fill={fill} stroke="var(--color-ivory)" strokeWidth={1.5} />
            <text transform={turned ? `rotate(${mid + 90}) translate(${-R * 0.58} 0)` : `rotate(${mid - 90}) translate(${R * 0.58} 0)`} textAnchor="middle" dominantBaseline="central" fontSize={10} fontWeight={700} fill={ink}>
              {text}
            </text>
          </g>
        );
      })}
      <circle r={16} fill="var(--color-ivory)" stroke="var(--color-midnight)" strokeWidth={3} />
      <path d={`M -9 ${-R - 10} L 9 ${-R - 10} L 0 ${-R + 8} Z`} fill="var(--color-accent)" stroke="var(--color-ivory)" strokeWidth={1.5} />
    </svg>
  );
}
