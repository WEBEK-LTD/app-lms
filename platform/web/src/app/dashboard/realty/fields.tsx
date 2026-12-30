"use client";

import { useRouter } from "next/navigation";
import { useId, useRef, useState, useTransition, type ReactNode } from "react";
import { uploadRealtyPhotoAction, type RealtyReply } from "@/app/actions/realty";
import { useDashT } from "@/components/dashboard-i18n";
import { Icon } from "@/components/icon";
import type { DashKey } from "@/i18n/dashboard";
import type { RealtyErrors } from "@/lib/realty/forms";
import { pictureUrl } from "./picture";

/** 310 The real estate pages' form parts. */

export { pictureUrl };

/** Runs an action: what is wrong with each field and the line that says why it was refused. */
export function useRealtyAction() {
  const t = useDashT();
  const router = useRouter();
  const [pending, start] = useTransition();
  const [errors, setErrors] = useState<RealtyErrors>({});
  const [refusal, setRefusal] = useState<string | null>(null);
  const run = <T extends object>(action: () => Promise<RealtyReply<T>>, then?: (reply: { ok: true } & T) => void) =>
    start(async () => {
      setErrors({});
      setRefusal(null);
      try {
        const reply = await action();
        if (reply.ok) {
          then?.(reply);
          router.refresh();
        } else {
          setErrors(reply.errors ?? {});
          setRefusal(reply.reason);
        }
      } catch {
        setRefusal("offline");
      }
    });
  const error = (name: string) => (errors[name] ? t(`realty.e_${errors[name]}` as DashKey) : undefined);
  const notice = refusal ? (
    <p role="alert" className="m-0 rounded-2xl bg-danger-bg px-4 py-3 text-[14.5px] font-semibold text-danger">
      {t(`realty.why_${refusal}` as DashKey)}
    </p>
  ) : null;
  return { run, pending, error, errors, notice, clear: () => (setErrors({}), setRefusal(null)) };
}

interface FieldProps {
  label: ReactNode;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  hint?: ReactNode;
  type?: string;
  inputMode?: "text" | "numeric" | "decimal" | "tel" | "email" | "url";
  rows?: number;
  dir?: "ltr" | "auto";
  maxLength?: number;
  list?: string[];
  placeholder?: string;
}

export function TextField({ label, value, onChange, error, hint, type = "text", inputMode, rows, dir, maxLength, list, placeholder }: FieldProps) {
  const id = useId();
  const described = [error ? `${id}-e` : null, hint ? `${id}-h` : null].filter(Boolean).join(" ") || undefined;
  const props = { id, value, dir, maxLength, placeholder, "aria-invalid": error ? true : undefined, "aria-describedby": described, className: "input" } as const;
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-semibold text-(--sp-ink)">
        {label}
      </label>
      {rows ? <textarea {...props} rows={rows} style={{ minHeight: rows * 26 }} onChange={(e) => onChange(e.target.value)} /> : <input {...props} type={type} inputMode={inputMode} list={list?.length ? `${id}-l` : undefined} onChange={(e) => onChange(e.target.value)} />}
      {list?.length ? (
        <datalist id={`${id}-l`}>
          {list.map((v) => (
            <option key={v} value={v} />
          ))}
        </datalist>
      ) : null}
      {hint ? (
        <span id={`${id}-h`} className="text-[13px] leading-relaxed text-(--sp-muted)">
          {hint}
        </span>
      ) : null}
      {error ? (
        <span id={`${id}-e`} className="text-[13px] font-semibold text-danger">
          {error}
        </span>
      ) : null}
    </div>
  );
}

export function SelectField({ label, value, onChange, options, error, hint }: { label: ReactNode; value: string; onChange: (value: string) => void; options: { value: string; label: string }[]; error?: string; hint?: ReactNode }) {
  const id = useId();
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-semibold text-(--sp-ink)">
        {label}
      </label>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className="input" aria-invalid={error ? true : undefined}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      {hint ? <span className="text-[13px] text-(--sp-muted)">{hint}</span> : null}
      {error ? <span className="text-[13px] font-semibold text-danger">{error}</span> : null}
    </div>
  );
}

/** One choice of a few, as chips. */
export function Choice<T extends string>({ label, value, onChange, options }: { label: string; value: T; onChange: (value: T) => void; options: { value: T; label: ReactNode }[] }) {
  return (
    <div role="group" aria-label={label} className="flex min-w-0 flex-col gap-2">
      <span aria-hidden="true" className="text-sm font-semibold text-(--sp-ink)">
        {label}
      </span>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <button key={o.value} type="button" className="rl-chip" aria-pressed={o.value === value} onClick={() => onChange(o.value)}>
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

/** A number with − and + at its sides. */
export function Stepper({ label, value, onChange, min = 1, max = 99 }: { label: string; value: number; onChange: (value: number) => void; min?: number; max?: number }) {
  const t = useDashT();
  const set = (n: number) => onChange(Math.min(max, Math.max(min, n)));
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-[15px] font-semibold text-(--sp-ink)">{label}</span>
      <span className="flex items-center gap-1">
        <button type="button" className="rl-chip w-11 justify-center !px-0 text-lg" aria-label={`${label}: ${t("realty.less")}`} disabled={value <= min} onClick={() => set(value - 1)}>
          −
        </button>
        <input aria-label={label} inputMode="numeric" value={String(value)} onChange={(e) => set(Number(e.target.value.replace(/\D/g, "")) || min)} className="h-11 w-14 border-0 bg-transparent text-center text-lg font-bold text-(--sp-ink) tabular-nums" />
        <button type="button" className="rl-chip w-11 justify-center !px-0 text-lg" aria-label={`${label}: ${t("realty.moreOne")}`} disabled={value >= max} onClick={() => set(value + 1)}>
          +
        </button>
      </span>
    </div>
  );
}

const LONGEST = 2400;
/** A 360° photo is stretched over a whole room: twice as wide as it is high, and larger. */
const LONGEST_ROUND = 4096;

/** A photo as the app needs it: at most 2,400 pixels a side, so one from a camera goes up quickly. */
async function smaller(file: File, longest = LONGEST): Promise<Blob> {
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, longest / Math.max(bitmap.width, bitmap.height));
    if (scale === 1 && file.size < 1_500_000 && /^image\/(png|jpeg)$/.test(file.type)) return file;
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    const context = canvas.getContext("2d");
    if (!context) return file;
    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    return (await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/jpeg", 0.86))) ?? file;
  } catch {
    return file;
  }
}

/** The photos of a project, a model or a property: added, put first, taken away. `single`: one picture. */
export function Photos({ label, ids, onChange, single = false, max = 24, hint }: { label: string; ids: string[]; onChange: (ids: string[]) => void; single?: boolean; max?: number; hint?: string }) {
  const t = useDashT();
  const input = useRef<HTMLInputElement>(null);
  const [sending, setSending] = useState(0);
  const [problem, setProblem] = useState<string | null>(null);
  const add = async (files: File[]) => {
    setProblem(null);
    const chosen = files.slice(0, single ? 1 : max - ids.length);
    setSending(chosen.length);
    let next = single ? [] : ids;
    for (const file of chosen) {
      const form = new FormData();
      form.set("file", await smaller(file), "photo");
      const reply = await uploadRealtyPhotoAction(form).catch(() => ({ ok: false as const, reason: "offline" }));
      if (reply.ok) {
        next = [...next, reply.id];
        onChange(next);
      } else setProblem(reply.reason);
      setSending((n) => n - 1);
    }
    if (input.current) input.current.value = "";
  };
  return (
    <div role="group" aria-label={label} className="flex flex-col gap-2">
      <span className="text-sm font-semibold text-(--sp-ink)">{label}</span>
      <div className="rl-photos">
        {ids.map((id, i) => (
          <div key={id} className="rl-photo">
            {/* eslint-disable-next-line @next/next/no-img-element -- an uploaded picture. */}
            <img src={pictureUrl(id)} alt={t("realty.photoN", { n: i + 1 })} />
            <div>
              {i > 0 ? (
                <button type="button" aria-label={t("realty.photoFirst", { n: i + 1 })} title={t("realty.photoFirst", { n: i + 1 })} onClick={() => onChange([id, ...ids.filter((x) => x !== id)])}>
                  <Icon name="star" size={18} />
                </button>
              ) : (
                <span />
              )}
              <button type="button" aria-label={t("realty.photoRemove", { n: i + 1 })} title={t("realty.photoRemove", { n: i + 1 })} onClick={() => onChange(ids.filter((x) => x !== id))}>
                <Icon name="close" size={18} />
              </button>
            </div>
          </div>
        ))}
        {(single ? ids.length === 0 : ids.length < max) ? (
          <label className="rl-add-photo">
            <Icon name={sending ? "progress_activity" : "upload"} size={24} className={sending ? "animate-spin" : ""} />
            {sending ? t("realty.photoSending", { count: sending }) : single ? t("realty.photoAddOne") : t("realty.photoAdd")}
            <input ref={input} type="file" accept="image/png,image/jpeg,image/webp" multiple={!single} disabled={sending > 0} className="sr-only" onChange={(e) => void add([...(e.target.files ?? [])])} />
          </label>
        ) : null}
      </div>
      {hint ? <span className="text-[13px] text-(--sp-muted)">{hint}</span> : null}
      {problem ? (
        <span role="alert" className="text-[13px] font-semibold text-danger">
          {t(`realty.why_${problem}` as DashKey)}
        </span>
      ) : null}
    </div>
  );
}

/** The rooms seen all around: each a name and its 360° photo, in the order they are walked through. */
export function Rooms({ rooms, onChange }: { rooms: { name: string; picture: string }[]; onChange: (rooms: { name: string; picture: string }[]) => void }) {
  const t = useDashT();
  const [sending, setSending] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const add = async (file: File | undefined) => {
    if (!file) return;
    setProblem(null);
    setSending(true);
    try {
      const bitmap = await createImageBitmap(file);
      const round = Math.abs(bitmap.width / bitmap.height - 2) < 0.1;
      bitmap.close();
      if (!round) return setProblem("notRound");
      const form = new FormData();
      form.set("file", await smaller(file, LONGEST_ROUND), "room");
      const reply = await uploadRealtyPhotoAction(form);
      if (reply.ok) onChange([...rooms, { name: "", picture: reply.id }]);
      else setProblem(reply.reason);
    } catch {
      setProblem("photo");
    } finally {
      setSending(false);
    }
  };
  return (
    <div role="group" aria-label={t("realty.rooms")} className="flex flex-col gap-2">
      <span className="text-sm font-semibold text-(--sp-ink)">{t("realty.rooms")}</span>
      <span className="text-[13px] leading-relaxed text-(--sp-muted)">{t("realty.roomsHint")}</span>
      {rooms.map((room, i) => (
        <div key={room.picture} className="flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element -- an uploaded picture. */}
          <img src={pictureUrl(room.picture)} alt="" className="h-12 w-24 flex-none rounded-xl object-cover" />
          <input value={room.name} onChange={(e) => onChange(rooms.map((r, j) => (j === i ? { ...r, name: e.target.value } : r)))} aria-label={t("realty.roomName", { n: i + 1 })} placeholder={t("realty.roomExample")} maxLength={60} className="input !h-11 max-w-[260px]" />
          <button type="button" className="rl-chip w-10 justify-center !px-0" aria-label={t("realty.roomRemove", { n: i + 1 })} onClick={() => onChange(rooms.filter((_, j) => j !== i))}>
            <Icon name="close" size={18} />
          </button>
        </div>
      ))}
      {rooms.length < 20 ? (
        <label className="rl-quiet self-start focus-within:outline-2">
          {sending ? t("realty.photoSending", { count: 1 }) : t("realty.roomAdd")}
          <input type="file" accept="image/jpeg,image/png,image/webp" disabled={sending} className="sr-only" onChange={(e) => (void add(e.target.files?.[0]), (e.target.value = ""))} />
        </label>
      ) : null}
      {problem ? (
        <span role="alert" className="text-[13px] font-semibold text-danger">
          {t(`realty.why_${problem}` as DashKey)}
        </span>
      ) : null}
    </div>
  );
}

/** A dialog of these pages, opened by its button. */
export function Sheet({ button, buttonClass = "rl-btn", title, children }: { button: ReactNode; buttonClass?: string; title: string; children: (close: () => void) => ReactNode }) {
  const t = useDashT();
  const id = useId();
  const dialog = () => document.getElementById(id) as HTMLDialogElement | null;
  const [open, setOpen] = useState(false);
  const close = () => dialog()?.close();
  return (
    <>
      <button
        type="button"
        className={buttonClass}
        onClick={() => {
          setOpen(true);
          dialog()?.showModal();
        }}
      >
        {button}
      </button>
      <dialog
        id={id}
        aria-label={title}
        onClose={() => setOpen(false)}
        onClick={(e) => (e.target === e.currentTarget ? close() : undefined)}
        className="rl m-auto w-[min(620px,calc(100vw-24px))] max-h-[calc(100dvh-24px)] overflow-y-auto rounded-[28px] border-0 bg-(--sp-surface) p-0 text-(--sp-ink) backdrop:bg-[#0e1f1c73] [&:not([open])]:hidden"
      >
        {open ? (
          <div className="flex flex-col gap-5 p-6 sm:p-7">
            <div className="flex items-center justify-between gap-3">
              <h2 className="m-0 text-[22px] font-bold">{title}</h2>
              <button type="button" className="rl-chip w-10 justify-center !px-0" aria-label={t("common.close")} onClick={close}>
                <Icon name="close" size={20} />
              </button>
            </div>
            {children(close)}
          </div>
        ) : null}
      </dialog>
    </>
  );
}

/** A button that asks before it does something that can't be undone. */
export function SureButton({ ask, onSure, children, disabled }: { ask: string; onSure: () => void; children: ReactNode; disabled?: boolean }) {
  return (
    <button type="button" className="rl-quiet rl-danger" disabled={disabled} onClick={() => (window.confirm(ask) ? onSure() : undefined)}>
      {children}
    </button>
  );
}
