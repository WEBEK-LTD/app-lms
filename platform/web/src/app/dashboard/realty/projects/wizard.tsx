"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { buildRealtyUnitsAction, saveRealtyModelsAction, saveRealtyProjectAction, setRealtyProjectStatusAction } from "@/app/actions/realty";
import { useDashLang, useDashT } from "@/components/dashboard-i18n";
import type { DashKey } from "@/i18n/dashboard";
import { latinDigits, parsePrice } from "@/lib/catalog/money";
import type { CatalogCurrency } from "@/lib/data/types";
import { realtyMoney, schedule, unitPrice } from "@/lib/realty/pricing";
import { REALTY_LIMITS, REALTY_PLAN_MONTHS, type RealtyBands, type RealtyPlanMonths, type RealtyProjectStatus, type RealtyView } from "@/lib/realty/types";
import { Choice, Photos, Rooms, SelectField, Stepper, TextField, useRealtyAction } from "../fields";
import { pictureUrl } from "../picture";
import { WIZARD_STEPS, type WizardStep } from "./wizard-steps";

export interface WizardModel {
  id: number | null;
  name: string;
  area: string;
  bedrooms: string;
  bathrooms: string;
  description: string;
  photos: string[];
  floorPlan: string | null;
  rooms: { name: string; picture: string }[];
}
export interface WizardValues {
  name: string;
  city: string;
  address: string;
  lat: string;
  lng: string;
  handover: string;
  description: string;
  features: string;
  video: string;
  photos: string[];
  view: RealtyView;
  picture: string | null;
  bands: RealtyBands | null;
  buildings: { name: string; floors: number }[];
  firstFloor: 0 | 1;
  /** What is on each storey: a model's place, or null. */
  slots: (number | null)[];
  models: WizardModel[];
  perMetre: string;
  floorPercent: string;
  instalments: boolean;
  downPercent: string;
  years: string;
  every: RealtyPlanMonths;
}

const DEFAULT_BANDS: RealtyBands = { top: 12, bottom: 82, left: 24, right: 76 };
const newModel = (name: string): WizardModel => ({ id: null, name, area: "", bedrooms: "", bathrooms: "", description: "", photos: [], floorPlan: null, rooms: [] });

/**
 * 310 A project, step by step: what it is, its buildings, its models, its
 * prices, how it is shown and publishing it. Every step is saved as it is
 * left, so a draft can be gone back to.
 */
export function ProjectWizard({ id: given, initial, status, units, taken, currency, areaUnit, step: first }: { id: number | null; initial: WizardValues; status: RealtyProjectStatus; units: number; taken: boolean; currency: CatalogCurrency; areaUnit: string; step: WizardStep }) {
  const t = useDashT();
  const lang = useDashLang();
  const router = useRouter();
  const { run, pending, error, errors, notice, clear } = useRealtyAction();
  const [id, setId] = useState(given);
  const [form, setForm] = useState(initial);
  const [step, setStep] = useState<WizardStep>(first);
  const [made, setMade] = useState(units);
  const [remake, setRemake] = useState(units === 0);
  const top = useRef<HTMLOListElement>(null);
  const set =
    <K extends keyof WizardValues>(key: K) =>
    (value: WizardValues[K]) =>
      setForm((f) => ({ ...f, [key]: value }));
  const at = WIZARD_STEPS.indexOf(step);
  const go = (next: WizardStep) => {
    clear();
    setStep(next);
    top.current?.scrollIntoView({ block: "nearest" });
  };
  const floors = Math.max(...form.buildings.map((b) => b.floors));
  const total = form.buildings.reduce((n, b) => n + b.floors, 0) * form.slots.length;
  const metre = parsePrice(form.perMetre, currency) ?? 0;
  const percent = Number(latinDigits(form.floorPercent).replace(",", ".")) || 0;

  const project = () => ({
    name: form.name,
    city: form.city,
    address: form.address,
    lat: form.lat,
    lng: form.lng,
    handover: form.handover,
    description: form.description,
    features: form.features.split("\n"),
    photos: form.photos,
    video: form.video,
    view: form.view === "picture" && !form.picture ? ("photos" as const) : form.view,
    picture: form.picture,
    bands: form.view === "picture" && form.picture ? (form.bands ?? DEFAULT_BANDS) : form.bands,
    plan: form.instalments ? { downPercent: form.downPercent, years: form.years, every: form.every } : null,
    price: form.perMetre.trim() ? { perMetreCents: form.perMetre, floorPercent: form.floorPercent || "0" } : null,
  });
  const next = WIZARD_STEPS[at + 1];
  const forward = () => {
    if (step === "buildings") return go("models");
    if (step === "models") {
      return run(
        () => saveRealtyModelsAction(id!, form.models),
        (r) => {
          setForm((f) => ({ ...f, models: f.models.map((m, i) => ({ ...m, id: r.models[i]?.id ?? m.id })) }));
          go("prices");
        },
      );
    }
    return run(
      async () => {
        const saved = await saveRealtyProjectAction(id, project());
        if (!saved.ok || step !== "prices" || !remake) return { ...saved, count: made } as typeof saved & { count: number };
        const built = await buildRealtyUnitsAction(saved.id, { buildings: form.buildings, slots: form.slots, firstFloor: form.firstFloor, purpose: "sale" });
        return built.ok ? { ...saved, count: built.count } : built;
      },
      (r) => {
        setId(r.id);
        if (step === "prices" && remake) {
          setMade(r.count);
          setRemake(false);
        }
        if (next) go(next);
      },
    );
  };
  const area = t(areaUnit === "ft2" ? "realty.areaFt2" : "realty.areaM2");
  const money = (cents: number) => realtyMoney(cents, currency, lang);
  const sample = form.slots.map((m) => (m === null ? null : form.models[m])).find((m) => m && Number(latinDigits(m.area)) > 0);
  const sampleArea = sample ? Number(latinDigits(sample.area).replace(",", ".")) : 0;

  return (
    <div className="flex flex-col gap-6">
      <ol ref={top} className="rl-steps max-sm:!grid-flow-row max-sm:grid-cols-3">
        {WIZARD_STEPS.map((s, i) => (
          <li key={s}>
            <button type="button" data-done={i < at ? "" : undefined} aria-current={s === step ? "step" : undefined} disabled={id === null && i > 0} onClick={() => go(s)}>
              {t(`realty.step_${s}`)}
            </button>
          </li>
        ))}
      </ol>
      {notice}
      <section className="rl-card flex flex-col gap-6 p-5 sm:p-7" aria-label={t(`realty.step_${step}`)}>
        {step === "info" ? (
          <>
            <TextField label={t("realty.projectName")} value={form.name} onChange={set("name")} error={error("name")} maxLength={120} placeholder={t("realty.projectNameExample")} />
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField label={t("realty.city")} value={form.city} onChange={set("city")} error={error("city")} maxLength={80} />
              <TextField label={t("realty.address")} value={form.address} onChange={set("address")} error={error("address")} maxLength={200} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField label={t("realty.handover")} value={form.handover} onChange={set("handover")} error={error("handover")} type="month" hint={t("realty.handoverHint")} />
            </div>
            <TextField label={t("realty.description")} value={form.description} onChange={set("description")} error={error("description")} rows={4} maxLength={4000} />
            <TextField label={t("realty.features")} value={form.features} onChange={set("features")} error={error("features")} rows={4} hint={t("realty.featuresHint")} />
          </>
        ) : null}

        {step === "buildings" ? (
          made > 0 && !remake ? (
            <div className="flex flex-col items-start gap-3">
              <p className="m-0 text-[17px] font-bold">{t("realty.hasUnits", { count: made })}</p>
              <p className="m-0 text-[15px] leading-relaxed text-(--sp-muted)">{t(taken ? "realty.remakeTaken" : "realty.remakeText")}</p>
              {taken ? null : (
                <button type="button" className="rl-quiet" onClick={() => setRemake(true)}>
                  {t("realty.remake")}
                </button>
              )}
            </div>
          ) : (
            <>
              <div className="flex flex-col gap-3">
                {form.buildings.map((b, i) => (
                  <div key={i} className="grid items-end gap-3 rounded-[20px] bg-(--rl-ground) p-4 sm:grid-cols-[1fr_1fr_auto]">
                    <TextField label={t("realty.buildingName")} value={b.name} onChange={(name) => set("buildings")(form.buildings.map((x, j) => (j === i ? { ...x, name } : x)))} maxLength={60} error={error(`buildings.${i}.name`)} />
                    <Stepper label={t("realty.floors")} value={b.floors} max={REALTY_LIMITS.floors} onChange={(n) => set("buildings")(form.buildings.map((x, j) => (j === i ? { ...x, floors: n } : x)))} />
                    {form.buildings.length > 1 ? (
                      <button type="button" className="rl-quiet" onClick={() => set("buildings")(form.buildings.filter((_, j) => j !== i))}>
                        {t("common.remove")}
                      </button>
                    ) : null}
                  </div>
                ))}
                {form.buildings.length < REALTY_LIMITS.buildings ? (
                  <button type="button" className="rl-quiet self-start" onClick={() => set("buildings")([...form.buildings, { name: t("realty.buildingLetter", { letter: String.fromCharCode(65 + (form.buildings.length % 26)) }), floors: form.buildings.at(-1)?.floors ?? 5 }])}>
                    {t("realty.addBuilding")}
                  </button>
                ) : null}
              </div>
              <Stepper label={t("realty.perFloor")} value={form.slots.length} max={REALTY_LIMITS.perFloor} onChange={(n) => set("slots")(Array.from({ length: n }, (_, i) => form.slots[i] ?? (form.models.length ? 0 : null)))} />
              <Choice label={t("realty.groundIs")} value={String(form.firstFloor)} onChange={(v: string) => set("firstFloor")(v === "0" ? 0 : 1)} options={[{ value: "1", label: t("realty.groundNoHomes") }, { value: "0", label: t("realty.groundHomes") }]} />
              <p className={`m-0 text-[17px] font-bold ${total > REALTY_LIMITS.units ? "rl-late" : ""}`} role="status">
                {total > REALTY_LIMITS.units ? t("realty.tooManyUnits", { max: REALTY_LIMITS.units }) : t("realty.willBe", { count: total })}
              </p>
            </>
          )
        ) : null}

        {step === "models" ? (
          <>
            <p className="m-0 text-[15px] leading-relaxed text-(--sp-muted)">{t("realty.modelsText")}</p>
            {form.models.map((m, i) => {
              const edit = (patch: Partial<WizardModel>) => set("models")(form.models.map((x, j) => (j === i ? { ...x, ...patch } : x)));
              return (
                <div key={m.id ?? `new-${i}`} className="flex flex-col gap-4 rounded-[24px] bg-(--rl-ground) p-4 sm:p-5">
                  <div className="grid gap-3 sm:grid-cols-4">
                    <TextField label={t("realty.modelName")} value={m.name} onChange={(name) => edit({ name })} error={error(`${i}.name`)} maxLength={60} />
                    <TextField label={area} value={m.area} onChange={(v) => edit({ area: v })} error={error(`${i}.area`)} inputMode="decimal" />
                    <TextField label={t("realty.bedrooms")} value={m.bedrooms} onChange={(v) => edit({ bedrooms: v })} error={error(`${i}.bedrooms`)} inputMode="numeric" />
                    <TextField label={t("realty.bathrooms")} value={m.bathrooms} onChange={(v) => edit({ bathrooms: v })} error={error(`${i}.bathrooms`)} inputMode="numeric" />
                  </div>
                  <div className="grid gap-4 sm:grid-cols-[2fr_1fr]">
                    <Photos label={t("realty.photos")} ids={m.photos} onChange={(photos) => edit({ photos })} />
                    <Photos label={t("realty.floorPlan")} ids={m.floorPlan ? [m.floorPlan] : []} onChange={(ids) => edit({ floorPlan: ids[0] ?? null })} single />
                  </div>
                  <Rooms rooms={m.rooms} onChange={(rooms) => edit({ rooms })} />
                  <button
                    type="button"
                    className="rl-quiet self-start"
                    onClick={() => setForm((f) => ({ ...f, models: f.models.filter((_, j) => j !== i), slots: f.slots.map((s) => (s === i ? null : s !== null && s > i ? s - 1 : s)) }))}
                  >
                    {t("common.remove")}
                  </button>
                </div>
              );
            })}
            {form.models.length < REALTY_LIMITS.models ? (
              <button
                type="button"
                className="rl-quiet self-start"
                onClick={() => setForm((f) => ({ ...f, models: [...f.models, newModel(t("realty.modelLetter", { letter: String.fromCharCode(65 + (f.models.length % 26)) }))], slots: f.models.length === 0 ? f.slots.map(() => 0) : f.slots }))}
              >
                {t("realty.addModel")}
              </button>
            ) : null}
            {remake && form.models.length > 1 ? (
              <div className="flex flex-col gap-3">
                <h3 className="m-0 text-[17px] font-bold">{t("realty.onEachFloor")}</h3>
                <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-4">
                  {form.slots.map((s, i) => (
                    <SelectField
                      key={i}
                      label={t("realty.homeN", { n: String(i + 1).padStart(2, "0") })}
                      value={s === null ? "" : String(s)}
                      onChange={(v) => set("slots")(form.slots.map((x, j) => (j === i ? (v === "" ? null : Number(v)) : x)))}
                      options={[{ value: "", label: t("realty.noModel") }, ...form.models.map((m, j) => ({ value: String(j), label: m.name || String(j + 1) }))]}
                    />
                  ))}
                </div>
              </div>
            ) : null}
          </>
        ) : null}

        {step === "prices" ? (
          <>
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField label={t(areaUnit === "ft2" ? "realty.perFoot" : "realty.perMetre", { currency })} value={form.perMetre} onChange={set("perMetre")} error={error("price.perMetreCents")} inputMode="decimal" />
              <TextField label={t("realty.floorPercent")} value={form.floorPercent} onChange={set("floorPercent")} error={error("price.floorPercent")} inputMode="decimal" hint={t("realty.floorPercentHint")} />
            </div>
            {sample && metre ? (
              <p className="m-0 rounded-[20px] bg-(--rl-ground) p-4 text-[16px] leading-relaxed">
                {t("realty.priceSample", { model: sample.name, low: money(unitPrice(sampleArea, metre, percent, 1)), top: floors, high: money(unitPrice(sampleArea, metre, percent, floors)) })}
              </p>
            ) : null}
            {!remake && made > 0 ? <p className="m-0 text-[14.5px] text-(--sp-muted)">{t("realty.pricesKept")}</p> : null}
            <Choice label={t("realty.payment")} value={form.instalments ? "yes" : "no"} onChange={(v: string) => set("instalments")(v === "yes")} options={[{ value: "yes", label: t("realty.withInstalments") }, { value: "no", label: t("realty.cashOnly") }]} />
            {form.instalments ? (
              <>
                <div className="grid gap-4 sm:grid-cols-2">
                  <TextField label={t("realty.down")} value={form.downPercent} onChange={set("downPercent")} error={error("plan.downPercent")} inputMode="numeric" />
                  <TextField label={t("realty.years")} value={form.years} onChange={set("years")} error={error("plan.years")} inputMode="numeric" />
                </div>
                <Choice label={t("realty.every")} value={String(form.every)} onChange={(v: string) => set("every")(Number(v) as RealtyPlanMonths)} options={REALTY_PLAN_MONTHS.map((n) => ({ value: String(n), label: t(`realty.every_${n}` as DashKey) }))} />
                {sample && metre && Number(form.years) > 0 ? <PlanLine price={unitPrice(sampleArea, metre, percent, 1)} down={Number(latinDigits(form.downPercent)) || 0} years={Number(latinDigits(form.years))} every={form.every} money={money} /> : null}
              </>
            ) : null}
          </>
        ) : null}

        {step === "show" ? (
          <>
            <Photos label={t("realty.projectPhotos")} ids={form.photos} onChange={set("photos")} hint={t("realty.coverHint")} />
            <TextField label={t("realty.video")} value={form.video} onChange={set("video")} error={error("video")} dir="ltr" inputMode="url" placeholder="https://" />
            <div className="rl-options" role="group" aria-label={t("realty.howShown")}>
              {(["photos", "picture", "model"] as const).map((v) => (
                <button key={v} type="button" className="rl-option" aria-pressed={form.view === v} disabled={v === "model" && form.view !== "model"} onClick={() => set("view")(v)}>
                  <b className="text-[18px]">{t(`realty.view_${v}`)}</b>
                  <span className="text-[14.5px]">{t(`realty.viewText_${v}`)}</span>
                  <small>{t(`realty.viewNeeds_${v}`)}</small>
                </button>
              ))}
            </div>
            {form.view === "picture" ? (
              <div className="flex flex-wrap items-center gap-6">
                {form.picture ? (
                  <Marker picture={form.picture} bands={form.bands ?? DEFAULT_BANDS} floors={floors} first={form.firstFloor} onChange={set("bands")} />
                ) : null}
                <div className="flex min-w-0 flex-[1_1_260px] flex-col gap-3">
                  <Photos label={t("realty.buildingPicture")} ids={form.picture ? [form.picture] : []} onChange={(ids) => setForm((f) => ({ ...f, picture: ids[0] ?? null, bands: ids[0] ? (f.bands ?? DEFAULT_BANDS) : null }))} single hint={form.picture ? undefined : t("realty.buildingPictureHint")} />
                  {form.picture ? (
                    <>
                      <h3 className="m-0 text-[18px] font-bold">{t("realty.markFloors")}</h3>
                      <p className="m-0 text-[15px] leading-relaxed text-(--sp-muted)">{t("realty.markFloorsText", { count: floors })}</p>
                    </>
                  ) : null}
                  {errors.bands ? <p className="m-0 text-[13px] font-semibold text-danger">{t("realty.e_required")}</p> : null}
                </div>
              </div>
            ) : null}
          </>
        ) : null}

        {step === "publish" ? (
          <div className="flex flex-col gap-3">
            <h3 className="m-0 text-[26px] font-bold break-words">
              <bdi>{form.name}</bdi>
            </h3>
            <ul className="m-0 flex list-none flex-col gap-1.5 p-0 text-[16px]">
              <li>{t("realty.sumUnits", { count: made })}</li>
              <li>{t("realty.sumModels", { count: form.models.length })}</li>
              <li>{form.instalments ? t("realty.sumPlan", { down: form.downPercent, years: Number(latinDigits(form.years)) || 0 }) : t("realty.cashOnly")}</li>
              <li>{form.photos.length ? t("realty.sumPhotos", { count: form.photos.length }) : <span className="rl-late">{t("realty.sumNoPhotos")}</span>}</li>
            </ul>
            <p className="m-0 text-[15px] text-(--sp-muted)">{t(status === "published" ? "realty.alreadyShown" : "realty.publishText")}</p>
          </div>
        ) : null}
      </section>
      <div className="flex flex-wrap gap-2">
        {at > 0 ? (
          <button type="button" className="rl-quiet" onClick={() => go(WIZARD_STEPS[at - 1]!)}>
            {t("realty.previous")}
          </button>
        ) : null}
        {next ? (
          <button type="button" className="rl-btn" disabled={pending || (step === "buildings" && remake && (total > REALTY_LIMITS.units || form.buildings.some((b) => !b.name.trim())))} onClick={forward}>
            {pending ? t("realty.saving") : t("realty.next", { step: t(`realty.step_${next}`) })}
          </button>
        ) : (
          <>
            {status === "published" ? null : (
              <button type="button" className="rl-btn" disabled={pending} onClick={() => run(() => setRealtyProjectStatusAction(id!, "published"), () => router.push(`/dashboard/realty/projects/${id}`))}>
                {t("realty.publishProject")}
              </button>
            )}
            <button type="button" className="rl-quiet" onClick={() => router.push(`/dashboard/realty/projects/${id}`)}>
              {t(status === "published" ? "realty.done" : "realty.keepDraft")}
            </button>
          </>
        )}
      </div>
    </div>
  );
}

function PlanLine({ price, down, years, every, money }: { price: number; down: number; years: number; every: RealtyPlanMonths; money: (cents: number) => string }) {
  const t = useDashT();
  const plan = schedule(price, { downPercent: Math.min(100, down), years: Math.min(30, years), every });
  return (
    <p className="m-0 rounded-[20px] bg-(--rl-ground) p-4 text-[16px] leading-relaxed">
      {t("realty.planSample", { price: money(price), down: money(plan.downCents), count: plan.count, each: money(plan.eachCents) })}
    </p>
  );
}

/**
 * The building's picture with its storeys drawn over it: the two lines are
 * dragged to the top storey's head and the lowest one's foot (or moved with
 * the arrows), its sides the same way, and the storeys between are even.
 */
function Marker({ picture, bands, floors, first, onChange }: { picture: string; bands: RealtyBands; floors: number; first: 0 | 1; onChange: (bands: RealtyBands) => void }) {
  const t = useDashT();
  const box = useRef<HTMLDivElement>(null);
  const [tried, setTried] = useState<number | null>(null);
  const put = (side: keyof RealtyBands, value: number) => {
    const v = Math.round(Math.min(100, Math.max(0, value)) * 10) / 10;
    const next = { ...bands, [side]: v };
    if (next.bottom - next.top >= 4 && next.right - next.left >= 4) onChange(next);
  };
  const grip = (side: keyof RealtyBands) => {
    const upright = side === "top" || side === "bottom";
    const drag = (e: PointerEvent<HTMLButtonElement>) => {
      const r = box.current?.getBoundingClientRect();
      if (!r || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
      put(side, upright ? ((e.clientY - r.top) / r.height) * 100 : ((e.clientX - r.left) / r.width) * 100);
    };
    const keys = (e: KeyboardEvent) => {
      const by = { ArrowUp: -0.5, ArrowLeft: -0.5, ArrowDown: 0.5, ArrowRight: 0.5 }[e.key];
      if (!by) return;
      e.preventDefault();
      put(side, bands[side] + by);
    };
    const style = upright ? { top: `${bands[side]}%`, left: `${bands.right}%` } : { left: `${bands[side]}%`, top: `${(bands.top + bands.bottom) / 2}%` };
    return <button key={side} type="button" role="slider" aria-label={t(`realty.grip_${side}`)} aria-valuenow={bands[side]} aria-valuemin={0} aria-valuemax={100} className="rl-grip" style={style} onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)} onPointerMove={drag} onKeyDown={keys} />;
  };
  const height = (bands.bottom - bands.top) / floors;
  return (
    <div ref={box} className="rl-mark" dir="ltr">
      {/* eslint-disable-next-line @next/next/no-img-element -- an uploaded picture. */}
      <img src={pictureUrl(picture)} alt={t("realty.buildingPicture")} />
      {Array.from({ length: floors }, (_, i) => {
        const floor = first + floors - 1 - i;
        return (
          <button key={floor} type="button" className="rl-band" aria-pressed={tried === floor} aria-label={t("realty.floorN", { floor })} onClick={() => setTried(floor)} style={{ top: `${bands.top + i * height}%`, height: `${height}%`, left: `${bands.left}%`, width: `${bands.right - bands.left}%` }}>
            {height > 2.2 ? floor : null}
          </button>
        );
      })}
      {(["top", "bottom"] as const).map((side) => (
        <span key={side} className="rl-line" style={{ top: `${bands[side]}%`, left: `${bands.left}%`, width: `${bands.right - bands.left}%` }} />
      ))}
      {(["top", "bottom", "left", "right"] as const).map(grip)}
    </div>
  );
}
