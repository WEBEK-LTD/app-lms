"use client";

import { useActionState, useState } from "react";
import { replaceKitImageAction, saveKitTextsAction } from "@/app/actions/admin-custom-apps";
import { CopyButton } from "@/components/copy-button";
import { FieldError, FormMessage, SubmitButton } from "@/components/form";
import { Icon } from "@/components/icon";
import { btn } from "@/components/ui";
import { storedZip } from "@/lib/custom-apps/zip";
import { initialFormState } from "@/lib/forms";

/** One text of the kit: its label, its saved value (what Copy copies), how long it may be. */
export interface KitField {
  name: string;
  label: string;
  value: string;
  limit?: number;
  /** A plain line under the label, e.g. where the text goes by hand. */
  note?: string;
  long?: boolean;
  dir?: "ltr" | "rtl" | "auto";
}

export interface KitGroup {
  id: string;
  title: string;
  fields: KitField[];
}

/** Every text, link and draft of the kit, each with its own Copy button; one Save for all. */
export function KitTextsForm({ customAppId, groups, text }: { customAppId: string; groups: KitGroup[]; text: { save: string; copy: string; copied: string } }) {
  const [state, action] = useActionState(saveKitTextsAction, initialFormState);
  const e = state.errors ?? {};
  return (
    <form action={action} noValidate className="flex flex-col gap-5">
      <input type="hidden" name="customAppId" value={customAppId} />
      <FormMessage message={state.message} ok={state.ok} />
      {groups.map((group) => (
        <fieldset key={group.id} className="m-0 flex min-w-0 flex-col gap-4 rounded-2xl border border-line bg-white p-5 sm:p-6">
          <legend className="px-1 text-[17px] font-bold">{group.title}</legend>
          {group.fields.map((field) => (
            <KitTextField key={field.name} field={field} value={state.values?.[field.name] ?? field.value} error={e[field.name]} text={text} />
          ))}
        </fieldset>
      ))}
      <div>
        <SubmitButton className="h-11">{text.save}</SubmitButton>
      </div>
    </form>
  );
}

function KitTextField({ field, value, error, text }: { field: KitField; value: string; error?: string; text: { copy: string; copied: string } }) {
  const [length, setLength] = useState(value.length);
  const id = `kit-${field.name.replace(/\./g, "-")}`;
  const common = {
    id,
    name: field.name,
    defaultValue: value,
    dir: field.dir ?? "auto",
    className: `input ${field.long ? "min-h-[180px] py-2" : ""}`,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? `${id}-error` : undefined,
    onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setLength(event.target.value.length),
  };
  return (
    <div className="flex min-w-0 flex-col gap-1.5" data-kit-field={field.name}>
      <div className="flex items-end justify-between gap-2">
        <label htmlFor={id} className="text-sm font-semibold">
          {field.label}
          {field.limit ? <span className={`ms-2 text-xs font-normal ${length > field.limit ? "text-danger" : "text-muted"}`}>{`${length}/${field.limit}`}</span> : null}
        </label>
        <CopyButton value={field.value} label={text.copy} copiedLabel={text.copied} className={`${btn.pill} h-8`} />
      </div>
      {field.long ? <textarea rows={field.name.startsWith("draft.") ? 10 : 8} {...common} /> : <input {...common} />}
      {field.note ? (
        <p className="m-0 text-xs text-muted" data-kit-note>
          {field.note}
        </p>
      ) : null}
      <FieldError id={`${id}-error`} error={error} />
    </div>
  );
}

/** One image of the kit: download it, replace it, or put the repository's back. */
export function KitImage({
  customAppId,
  imageKey,
  url,
  label,
  fileName,
  replaced,
  text,
}: {
  customAppId: string;
  imageKey: string;
  url: string;
  label: string;
  fileName: string;
  replaced: boolean;
  text: { download: string; replace: string; replaced: string; backToOriginal: string };
}) {
  const [state, action] = useActionState(replaceKitImageAction, initialFormState);
  const id = `img-${imageKey.replace(/[^a-z0-9]/gi, "-")}`;
  return (
    <figure className="m-0 flex w-[180px] flex-none flex-col gap-2" data-kit-image={imageKey}>
      <a href={url} target="_blank" rel="noopener noreferrer" className="block">
        {/* eslint-disable-next-line @next/next/no-img-element -- store art at its own size */}
        <img src={url} alt={label} loading="lazy" className="max-h-[320px] w-full rounded-xl border border-line bg-ivory object-contain" />
      </a>
      <figcaption className="text-[13px] font-semibold">
        {label}
        {replaced ? <span className="ms-1.5 rounded-md bg-peach px-1.5 py-0.5 text-[11px]">{text.replaced}</span> : null}
      </figcaption>
      <a href={url} download={fileName} className={`${btn.pill} h-8`}>
        <Icon name="download" size={16} />
        {text.download}
      </a>
      <form action={action} className="flex flex-col gap-1.5">
        <input type="hidden" name="customAppId" value={customAppId} />
        <input type="hidden" name="key" value={imageKey} />
        <label htmlFor={id} className="sr-only">
          {`${text.replace}: ${label}`}
        </label>
        <input id={id} name="image" type="file" accept="image/png,image/jpeg" className="text-[12px]" />
        <div>
          <SubmitButton variant="pill" className="h-8">
            {text.replace}
          </SubmitButton>
        </div>
      </form>
      {replaced ? (
        <form action={action}>
          <input type="hidden" name="customAppId" value={customAppId} />
          <input type="hidden" name="key" value={imageKey} />
          <input type="hidden" name="reset" value="1" />
          <SubmitButton variant="pill" className="h-8">
            {text.backToOriginal}
          </SubmitButton>
        </form>
      ) : null}
      {state.message && !state.ok ? (
        <span role="alert" className="text-[12px] font-semibold text-danger">
          {state.message}
        </span>
      ) : null}
    </figure>
  );
}

/** Every image of the kit in one zip, made in the browser (folders by size and language). */
export function DownloadAll({ files, zipName, text }: { files: { url: string; name: string }[]; zipName: string; text: { downloadAll: string; zipping: string } }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  return (
    <span className="inline-flex items-center gap-2">
      <button
        type="button"
        disabled={busy}
        className={`${btn.primary} h-11`}
        onClick={async () => {
          setBusy(true);
          setError(null);
          try {
            const entries = await Promise.all(
              files.map(async (file) => {
                const response = await fetch(file.url);
                if (!response.ok) throw new Error(`${file.name}: ${response.status}`);
                return { name: file.name, data: new Uint8Array(await response.arrayBuffer()) };
              }),
            );
            const blob = new Blob([storedZip(entries) as BlobPart], { type: "application/zip" });
            const link = document.createElement("a");
            link.href = URL.createObjectURL(blob);
            link.download = zipName;
            link.click();
            setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
          } catch (e) {
            setError(e instanceof Error ? e.message : String(e));
          } finally {
            setBusy(false);
          }
        }}
      >
        <Icon name={busy ? "progress_activity" : "download"} size={20} className={busy ? "animate-spin" : undefined} />
        {busy ? text.zipping : text.downloadAll}
      </button>
      {error ? (
        <span role="alert" className="text-[13px] font-semibold text-danger">
          {error}
        </span>
      ) : null}
    </span>
  );
}
