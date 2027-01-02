"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { uploadHsPictureAction, type HsReply } from "@/app/actions/home-services";
import { useDashT } from "@/components/dashboard-i18n";
import { Icon } from "@/components/icon";
import type { DashKey } from "@/i18n/dashboard";
import type { HsErrors } from "@/lib/home-services/forms";
import type { HsPicture } from "@/lib/home-services/types";

/** 331 The home services pages' form parts. */

export { Choice, SelectField, TextField } from "../realty/fields";

/** Runs an action: what is wrong with each field, and the line that says why it was refused. */
export function useHsAction() {
  const t = useDashT();
  const router = useRouter();
  const [pending, start] = useTransition();
  const [errors, setErrors] = useState<HsErrors>({});
  const [refusal, setRefusal] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const run = <T extends object>(action: () => Promise<HsReply<T>>, then?: (reply: { ok: true } & T) => void) =>
    start(async () => {
      setErrors({});
      setRefusal(null);
      setSaved(false);
      try {
        const reply = await action();
        if (reply.ok) {
          setSaved(true);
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
  const error = (name: string) => (errors[name] ? t(`homeServices.e_${errors[name]}` as DashKey) : undefined);
  const notice = refusal ? (
    <p role="alert" className="m-0 rounded-2xl bg-danger-bg px-4 py-3 text-[14.5px] font-semibold text-danger">
      {t(`homeServices.why_${refusal}` as DashKey)}
    </p>
  ) : saved ? (
    <p role="status" className="m-0 text-[14.5px] font-semibold text-(--sp-muted)">
      {t("homeServices.saved")}
    </p>
  ) : null;
  return { run, pending, error, notice };
}

const LONGEST = 1600;
/** A photo as the app needs it, so one from a camera goes up quickly. */
async function smaller(file: File): Promise<Blob> {
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, LONGEST / Math.max(bitmap.width, bitmap.height));
    if (scale === 1 && file.size < 1_000_000 && /^image\/(png|jpeg|webp)$/.test(file.type)) return file;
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

export interface Shot {
  picture: HsPicture;
  url: string | null;
}

/** Photos added and taken away: one (a face, a service), or several. */
export function Shots({ label, shots, onChange, max = 1 }: { label: string; shots: Shot[]; onChange: (shots: Shot[]) => void; max?: number }) {
  const t = useDashT();
  const input = useRef<HTMLInputElement>(null);
  const [sending, setSending] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const add = async (files: File[]) => {
    setProblem(null);
    setSending(true);
    let next = max === 1 ? [] : shots;
    for (const file of files.slice(0, max === 1 ? 1 : max - shots.length)) {
      const form = new FormData();
      form.set("file", await smaller(file), "photo");
      const reply = await uploadHsPictureAction(form).catch(() => ({ ok: false as const, reason: "offline" }));
      if (reply.ok) {
        next = [...next, { picture: { asset: reply.id }, url: `/api/v1/assets/${reply.id}` }];
        onChange(next);
      } else setProblem(reply.reason);
    }
    setSending(false);
    if (input.current) input.current.value = "";
  };
  return (
    <div role="group" aria-label={label} className="flex flex-col gap-2">
      <span className="text-sm font-semibold text-(--sp-ink)">{label}</span>
      <div className="hs-shots">
        {shots.map((s, i) => (
          <div key={JSON.stringify(s.picture)} className="hs-shot">
            {/* eslint-disable-next-line @next/next/no-img-element -- an uploaded picture. */}
            {s.url ? <img src={s.url} alt={`${label} ${i + 1}`} /> : null}
            <button type="button" aria-label={t("homeServices.removePhoto")} onClick={() => onChange(shots.filter((x) => x !== s))}>
              <Icon name="close" size={20} />
            </button>
          </div>
        ))}
        {shots.length < max ? (
          <label className="hs-shot">
            <Icon name={sending ? "progress_activity" : "photo_camera"} size={28} className={sending ? "animate-spin" : ""} />
            <span className="sr-only">{t("homeServices.addPhoto")}</span>
            <input ref={input} type="file" accept="image/png,image/jpeg,image/webp" multiple={max > 1} disabled={sending} className="sr-only" onChange={(e) => void add([...(e.target.files ?? [])])} />
          </label>
        ) : null}
      </div>
      {problem ? (
        <span role="alert" className="text-[13px] font-semibold text-danger">
          {t(`homeServices.why_${problem}` as DashKey)}
        </span>
      ) : null}
    </div>
  );
}
