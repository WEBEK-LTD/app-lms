"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { assignRealtyLeadAction, chooseRealtyUnitAction, deleteRealtyLeadAction, logRealtyContactAction, moveRealtyLeadAction, saveRealtyLeadAction } from "@/app/actions/realty";
import { useDashT } from "@/components/dashboard-i18n";
import type { DashKey } from "@/i18n/dashboard";
import { REALTY_CALL_RESULTS, REALTY_SOURCES, REALTY_STAGES, type RealtyStage } from "@/lib/realty/types";
import { Choice, SelectField, SureButton, TextField, useRealtyAction } from "../../fields";

const STEPS = REALTY_STAGES.filter((s) => s !== "lost");

/** 309 Where the client stands: the stages in a row, and losing them with the reason. */
export function Stages({ id, stage }: { id: number; stage: RealtyStage }) {
  const t = useDashT();
  const { run, pending, notice } = useRealtyAction();
  const [losing, setLosing] = useState(false);
  const [reason, setReason] = useState("");
  const at = STEPS.indexOf(stage as (typeof STEPS)[number]);
  return (
    <div className="flex flex-col gap-3">
      <ol className="rl-steps max-sm:!grid-flow-row max-sm:grid-cols-3">
        {STEPS.map((s, i) => (
          <li key={s}>
            <button type="button" disabled={pending} data-done={i < at ? "" : undefined} aria-current={s === stage ? "step" : undefined} onClick={() => (s === stage ? undefined : run(() => moveRealtyLeadAction(id, s)))}>
              {t(`realty.stage_${s}` as DashKey)}
            </button>
          </li>
        ))}
      </ol>
      {notice}
      {stage === "lost" ? (
        <p className="m-0 text-[15px] rl-late">{t("realty.isLost")}</p>
      ) : losing ? (
        <div className="rl-card flex flex-col gap-3 p-5">
          <TextField label={t("realty.lostWhy")} value={reason} onChange={setReason} maxLength={500} placeholder={t("realty.lostExample")} />
          <div className="flex flex-wrap gap-2">
            <button type="button" className="rl-btn" disabled={pending} onClick={() => run(() => moveRealtyLeadAction(id, "lost", reason), () => setLosing(false))}>
              {t("realty.lostConfirm")}
            </button>
            <button type="button" className="rl-quiet" onClick={() => setLosing(false)}>
              {t("common.cancel")}
            </button>
          </div>
        </div>
      ) : (
        <button type="button" className="rl-quiet rl-danger self-start" onClick={() => setLosing(true)}>
          {t("realty.lostMark")}
        </button>
      )}
    </div>
  );
}

/** In an hour, or that many days from now at eleven, on this computer's clock. */
function soon(days: number): string {
  const at = new Date();
  if (days === 0) at.setHours(at.getHours() + 1);
  else {
    at.setDate(at.getDate() + days);
    at.setHours(11, 0, 0, 0);
  }
  return local(at);
}
const local = (at: Date) => new Date(at.getTime() - at.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);

/** What was said, how it went, and when to talk next. */
export function ContactForm({ id }: { id: number }) {
  const t = useDashT();
  const { run, pending, error, notice } = useRealtyAction();
  const [kind, setKind] = useState<"call" | "whatsapp" | "note">("call");
  const [result, setResult] = useState<string>("");
  const [text, setText] = useState("");
  const [next, setNext] = useState("");
  const save = () =>
    run(
      () => logRealtyContactAction(id, { kind, result: kind === "note" ? null : result || null, text, nextAt: next ? new Date(next).toISOString() : undefined }),
      () => {
        setText("");
        setResult("");
        setNext("");
      },
    );
  return (
    <div className="flex flex-col gap-5">
      {notice}
      <Choice label={t("realty.whatHappened")} value={kind} onChange={setKind} options={(["call", "whatsapp", "note"] as const).map((k) => ({ value: k, label: t(`realty.kind_${k}`) }))} />
      {kind === "note" ? null : <Choice label={t("realty.howWasIt")} value={result} onChange={(v) => setResult(v === result ? "" : v)} options={REALTY_CALL_RESULTS.map((r) => ({ value: r as string, label: t(`realty.result_${r}`) }))} />}
      <TextField label={t("realty.whatSaid")} value={text} onChange={setText} rows={3} maxLength={4000} error={error("text")} />
      <div className="flex flex-col gap-2">
        <Choice
          label={t("realty.nextWhen")}
          value=""
          onChange={(v: string) => setNext(soon(Number(v)))}
          options={[
            { value: "0", label: t("realty.inHour") },
            { value: "1", label: t("realty.tomorrow") },
            { value: "3", label: t("realty.inDays", { count: 3 }) },
            { value: "7", label: t("realty.inWeek") },
          ]}
        />
        <div className="flex flex-wrap items-center gap-2">
          <input type="datetime-local" aria-label={t("realty.nextWhen")} value={next} onChange={(e) => setNext(e.target.value)} className="input max-w-[260px]" />
          {next ? (
            <button type="button" className="rl-quiet" onClick={() => setNext("")}>
              {t("realty.noNext")}
            </button>
          ) : null}
        </div>
      </div>
      <button type="button" className="rl-btn self-start" disabled={pending} onClick={save}>
        {pending ? t("realty.saving") : t("realty.saveContact")}
      </button>
    </div>
  );
}

export function AgentPicker({ id, agentId, people }: { id: number; agentId: string | null; people: { id: string; name: string }[] }) {
  const t = useDashT();
  const { run, notice } = useRealtyAction();
  return (
    <>
      {notice}
      <SelectField label={t("realty.agent")} value={agentId ?? ""} onChange={(v) => run(() => assignRealtyLeadAction(id, v || null))} options={[{ value: "", label: t("realty.nobody") }, ...people.map((p) => ({ value: p.id, label: p.name }))]} />
    </>
  );
}

export function TakeUnit({ id, unitId, children, quiet = false }: { id: number; unitId: number | null; children: React.ReactNode; quiet?: boolean }) {
  const { run, pending, notice } = useRealtyAction();
  return (
    <>
      <button type="button" className={quiet ? "rl-quiet" : "rl-btn"} disabled={pending} onClick={() => run(() => chooseRealtyUnitAction(id, unitId))}>
        {children}
      </button>
      {notice}
    </>
  );
}

export interface ClientForm {
  person: { name: string; phone: string; email: string; source: string };
  wish: { purpose: string; budgetMin: string; budgetMax: string; bedrooms: string; areaMin: string; city: string; projectIds: number[]; note: string };
}

/** Who they are and what they look for. */
export function ClientDetails({ id, initial, projects, currency, mayDelete }: { id: number; initial: ClientForm; projects: { id: number; name: string }[]; currency: string; mayDelete: boolean }) {
  const t = useDashT();
  const router = useRouter();
  const { run, pending, error, notice } = useRealtyAction();
  const [person, setPerson] = useState(initial.person);
  const [wish, setWish] = useState(initial.wish);
  const [saved, setSaved] = useState(false);
  const p = (key: keyof ClientForm["person"]) => (value: string) => (setSaved(false), setPerson((v) => ({ ...v, [key]: value })));
  const w = (key: keyof ClientForm["wish"]) => (value: string) => (setSaved(false), setWish((v) => ({ ...v, [key]: value })));
  return (
    <form
      noValidate
      className="flex flex-col gap-5"
      onSubmit={(e) => {
        e.preventDefault();
        run(() => saveRealtyLeadAction(id, person, wish), () => setSaved(true));
      }}
    >
      {notice}
      <Choice label={t("realty.wants")} value={wish.purpose} onChange={(v: string) => w("purpose")(v === wish.purpose ? "" : v)} options={(["sale", "rent"] as const).map((x) => ({ value: x as string, label: t(`realty.wants_${x}`) }))} />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label={t("realty.budgetFrom", { currency })} value={wish.budgetMin} onChange={w("budgetMin")} error={error("budgetMin")} inputMode="decimal" />
        <TextField label={t("realty.budgetTo", { currency })} value={wish.budgetMax} onChange={w("budgetMax")} error={error("budgetMax")} inputMode="decimal" />
        <TextField label={t("realty.bedroomsLeast")} value={wish.bedrooms} onChange={w("bedrooms")} error={error("bedrooms")} inputMode="numeric" />
        <TextField label={t("realty.areaLeast")} value={wish.areaMin} onChange={w("areaMin")} error={error("areaMin")} inputMode="numeric" />
      </div>
      <TextField label={t("realty.where")} value={wish.city} onChange={w("city")} error={error("city")} maxLength={80} />
      {projects.length ? (
        <fieldset className="m-0 flex min-w-0 flex-wrap gap-2 border-0 p-0">
          <legend className="mb-2 p-0 text-sm font-semibold">{t("realty.likesProjects")}</legend>
          {projects.map((x) => (
            <label key={x.id} className="rl-chip">
              <input type="checkbox" className="sr-only" checked={wish.projectIds.includes(x.id)} onChange={(e) => (setSaved(false), setWish((v) => ({ ...v, projectIds: e.target.checked ? [...v.projectIds, x.id] : v.projectIds.filter((n) => n !== x.id) })))} />
              <bdi>{x.name}</bdi>
            </label>
          ))}
        </fieldset>
      ) : null}
      <TextField label={t("realty.wishNote")} value={wish.note} onChange={w("note")} rows={2} maxLength={1000} />
      <hr className="m-0 w-full border-0 border-t border-(--sp-line)" />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label={t("realty.name")} value={person.name} onChange={p("name")} error={error("name")} maxLength={120} />
        <TextField label={t("realty.phone")} value={person.phone} onChange={p("phone")} error={error("phone")} type="tel" inputMode="tel" dir="ltr" />
        <TextField label={t("realty.email")} value={person.email} onChange={p("email")} error={error("email")} type="email" inputMode="email" dir="ltr" />
        <SelectField label={t("realty.source")} value={person.source} onChange={p("source")} options={REALTY_SOURCES.map((s) => ({ value: s, label: t(`realty.source_${s}`) }))} />
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" className="rl-btn" disabled={pending}>
          {pending ? t("realty.saving") : t("realty.save")}
        </button>
        {saved ? (
          <span role="status" className="text-[14.5px] font-semibold text-(--sp-muted)">
            {t("realty.saved")}
          </span>
        ) : null}
        {mayDelete ? (
          <span className="ms-auto">
            <SureButton ask={t("realty.deleteClientSure", { name: initial.person.name })} disabled={pending} onSure={() => run(() => deleteRealtyLeadAction(id), () => router.push("/dashboard/realty/clients"))}>
              {t("realty.deleteClient")}
            </SureButton>
          </span>
        ) : null}
      </div>
    </form>
  );
}
