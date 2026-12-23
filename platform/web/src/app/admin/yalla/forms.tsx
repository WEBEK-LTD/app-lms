"use client";

import { useActionState, useState } from "react";
import { saveYallaCatalogAction, saveYallaPricesAction, saveYallaRulesAction } from "@/app/actions/admin-yalla";
import { DefaultSelect } from "@/components/default-select";
import { Field, FormMessage, SubmitButton } from "@/components/form";
import { initialFormState } from "@/lib/forms";

export interface YallaPriceValues {
  item: string;
  name: string;
  usd: string;
  egp: string;
  /** 251 The item's period: year, month or once. */
  billing: string;
  /** The pounds at the team's rate, shown when no pounds are set. */
  egpAtRate: string | null;
}

const PERIOD_LABEL: Record<string, string> = { year: "A year", month: "A month", once: "Once (for good)" };
const select = "h-10 w-full rounded-[10px] border border-line-strong bg-white px-2 text-sm";

/** 238 The list prices: dollars, and the pounds for paying in pounds (empty: the dollars at the team's rate); 251 and what each pays for. */
export function YallaPricesForm({ prices }: { prices: YallaPriceValues[] }) {
  const [state, action] = useActionState(saveYallaPricesAction, initialFormState);
  const v = state.values ?? {};
  return (
    // Remade after each answer, so React's reset after an action never shows other choices than the ones sent.
    <form key={JSON.stringify(v)} action={action} noValidate className="flex flex-col gap-4" aria-label="Yalla LMS & theme prices">
      <FormMessage message={state.message} ok={state.ok} />
      {prices.map((p) => (
        <div key={p.item} role="group" aria-labelledby={`yp-${p.item}`} className="grid gap-3 border-b border-line-soft pb-4 last:border-b-0 sm:grid-cols-[1fr_150px_200px_170px] sm:items-start">
          <span id={`yp-${p.item}`} className="pt-1 text-[15px] font-bold sm:pt-8">
            {p.name}
          </span>
          <Field label="Dollars" name={`${p.item}_usd`} inputMode="decimal" defaultValue={v[`${p.item}_usd`] ?? p.usd} error={state.errors?.[`${p.item}_usd`]} small />
          <Field
            label="Pounds (optional)"
            name={`${p.item}_egp`}
            inputMode="decimal"
            defaultValue={v[`${p.item}_egp`] ?? p.egp}
            error={state.errors?.[`${p.item}_egp`]}
            hint={p.egpAtRate ? `Empty: ${p.egpAtRate} at today's rate` : "Empty: the dollars at the team's rate"}
            small
          />
          <div className="flex min-w-0 flex-col gap-1.5">
            <label htmlFor={`f-${p.item}_billing`} className="text-sm font-semibold">
              Pays for
            </label>
            <DefaultSelect id={`f-${p.item}_billing`} name={`${p.item}_billing`} defaultValue={v[`${p.item}_billing`] ?? p.billing} className={select} aria-invalid={state.errors?.[`${p.item}_billing`] ? true : undefined}>
              {Object.entries(PERIOD_LABEL).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </DefaultSelect>
            {state.errors?.[`${p.item}_billing`] ? <span className="text-xs text-danger">{state.errors[`${p.item}_billing`]}</span> : null}
          </div>
        </div>
      ))}
      <SubmitButton className="h-10 w-fit px-5">Save prices</SubmitButton>
    </form>
  );
}

/** 251 What the bundle gives, and how many sites each product may be on per code. */
export function YallaCatalogForm({ products, bundle, sites }: { products: { id: string; name: string }[]; bundle: string[]; sites: Record<string, number> }) {
  const [state, action] = useActionState(saveYallaCatalogAction, initialFormState);
  const v = state.values ?? {};
  const ticked = v.bundle !== undefined ? v.bundle.split(",") : bundle;
  return (
    <form key={JSON.stringify(v)} action={action} noValidate className="flex flex-col gap-4" aria-label="Yalla bundle and sites">
      <FormMessage message={state.message} ok={state.ok} />
      <fieldset className="m-0 flex flex-col gap-2 border-0 p-0" aria-describedby={state.errors?.bundle ? "f-bundle-error" : undefined}>
        <legend className="mb-1 text-sm font-semibold">The bundle gives</legend>
        <div className="flex flex-wrap gap-4">
          {products.map((p) => (
            <label key={p.id} className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="bundle" value={p.id} defaultChecked={ticked.includes(p.id)} className="h-4 w-4" />
              {p.name}
            </label>
          ))}
        </div>
        {state.errors?.bundle ? (
          <span id="f-bundle-error" className="text-xs text-danger">
            {state.errors.bundle}
          </span>
        ) : null}
      </fieldset>
      <div className="grid gap-3 [grid-template-columns:repeat(auto-fit,minmax(min(170px,100%),1fr))]">
        {products.map((p) => (
          <Field key={p.id} label={`${p.name}: sites per code`} name={`${p.id}_sites`} inputMode="numeric" defaultValue={v[`${p.id}_sites`] ?? String(sites[p.id] ?? 1)} error={state.errors?.[`${p.id}_sites`]} small />
        ))}
      </div>
      <SubmitButton className="h-10 w-fit px-5">Save bundle and sites</SubmitButton>
    </form>
  );
}

export interface YallaRuleRow {
  plan: string;
  name: string;
  /** Whether the plan has its own rules saved (else 238's: its features and its discount). */
  saved: boolean;
  cells: { item: string; kind: "included" | "discount" | "none"; percent: number }[];
}

/** 251 One cell: included, a discount (with its percent) or none. */
function RuleCell({ plan, item, label, kind, percent, error, pctError }: { plan: string; item: string; label: string; kind: string; percent: string; error?: string; pctError?: string }) {
  const [chosen, setChosen] = useState(kind);
  const key = `${plan}__${item}`;
  return (
    <div className="flex min-w-[150px] flex-col gap-1.5">
      <label className="sr-only" htmlFor={`r-${key}`}>
        {label}
      </label>
      <DefaultSelect id={`r-${key}`} name={key} defaultValue={kind} onChange={(e) => setChosen(e.target.value)} className={select} aria-invalid={error ? true : undefined}>
        <option value="included">Included</option>
        <option value="discount">Discount</option>
        <option value="none">None (list price)</option>
      </DefaultSelect>
      {chosen === "discount" ? (
        <span className="flex items-center gap-1.5">
          <label className="sr-only" htmlFor={`p-${key}`}>
            {label}: percent off
          </label>
          <input id={`p-${key}`} name={`${key}__pct`} inputMode="numeric" defaultValue={percent} className="input input-sm w-[72px]" aria-invalid={pctError ? true : undefined} />
          <span className="text-sm text-muted">% off</span>
        </span>
      ) : (
        <input type="hidden" name={`${key}__pct`} value={percent} />
      )}
      {error || pctError ? <span className="text-xs text-danger">{error ?? pctError}</span> : null}
    </div>
  );
}

/** 251 The rule table: a row per plan, a column per item (each product and the bundle). */
export function YallaRulesForm({ items, rows }: { items: { id: string; name: string }[]; rows: YallaRuleRow[] }) {
  const [state, action] = useActionState(saveYallaRulesAction, initialFormState);
  const v = state.values ?? {};
  return (
    <form key={JSON.stringify(v)} action={action} noValidate className="flex flex-col gap-4" aria-label="Yalla rules per plan">
      <FormMessage message={state.message} ok={state.ok} />
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-line">
              <th scope="col" className="py-2 pe-3 font-semibold">
                Plan
              </th>
              {items.map((i) => (
                <th key={i.id} scope="col" className="px-2 py-2 font-semibold">
                  {i.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.plan} data-yalla-rule-row={row.plan} className="border-b border-line-soft align-top last:border-b-0">
                <th scope="row" className="py-3 pe-3 font-semibold">
                  <input type="hidden" name="plan" value={row.plan} />
                  <span className="block">{row.name}</span>
                  {row.saved ? null : <span className="block text-xs font-normal text-muted">From its features and discount</span>}
                </th>
                {row.cells.map((c) => {
                  const key = `${row.plan}__${c.item}`;
                  return (
                    <td key={c.item} className="px-2 py-3">
                      <RuleCell
                        plan={row.plan}
                        item={c.item}
                        label={`${row.name}, ${items.find((i) => i.id === c.item)?.name ?? c.item}`}
                        kind={v[key] ?? c.kind}
                        percent={v[`${key}__pct`] ?? (c.percent ? String(c.percent) : "")}
                        error={state.errors?.[key]}
                        pctError={state.errors?.[`${key}__pct`]}
                      />
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <SubmitButton className="h-10 w-fit px-5">Save the rules</SubmitButton>
    </form>
  );
}
