"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { applySeoImportAction, previewSeoImportAction, type ImportPreview } from "@/app/actions/admin-seo-site";
import { Icon } from "@/components/icon";
import { btn, Notice } from "@/components/ui";

/**
 * 280 Import: an export pasted or chosen as a file, checked on the server,
 * and what it would change shown setting by setting before anything is saved.
 */
export function ImportSettings({ edit }: { edit: boolean }) {
  const router = useRouter();
  const [text, setText] = useState("");
  const [preview, setPreview] = useState<ImportPreview | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [confirm, setConfirm] = useState(false);
  const [pending, start] = useTransition();

  const check = () =>
    start(async () => {
      setDone(null);
      setPreview(await previewSeoImportAction(text));
    });
  const save = () =>
    start(async () => {
      const result = await applySeoImportAction(text, confirm);
      if (!result.ok) {
        setPreview(result);
        return;
      }
      setPreview(null);
      setText("");
      setDone(result.saved ? `Imported: ${result.changes.length} setting${result.changes.length === 1 ? "" : "s"} changed.` : "Nothing to change: the settings are the same.");
      router.refresh();
    });

  return (
    <div className="flex flex-col gap-4">
      <label className="flex flex-col gap-1.5 text-sm font-semibold">
        An export
        <textarea
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setPreview(null);
          }}
          rows={8}
          dir="ltr"
          spellCheck={false}
          placeholder='{ "format": "yallapp-seo-settings", … }'
          disabled={!edit}
          className="input min-h-[160px] w-full resize-y py-2.5 font-mono text-xs leading-relaxed font-normal"
        />
      </label>
      <div className="flex flex-wrap items-center gap-2">
        <label className={`${btn.pill} h-9 cursor-pointer`}>
          <Icon name="upload" size={16} />
          Choose a file
          <input
            type="file"
            accept="application/json,.json"
            className="sr-only"
            disabled={!edit}
            onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              setText(file.size > 500_000 ? "" : await file.text());
              setPreview(null);
            }}
          />
        </label>
        <button type="button" onClick={check} disabled={!edit || !text.trim() || pending} className={`${btn.secondary} h-9`}>
          <Icon name="fact_check" size={16} />
          Check what it changes
        </button>
      </div>

      {done ? (
        <Notice tone="success" icon="check_circle" role="status">
          {done}
        </Notice>
      ) : null}

      {preview && !preview.ok ? (
        <Notice tone="warn" icon="warning" role="alert">
          <span className="block font-semibold">Nothing was saved:</span>
          <ul className="m-0 mt-1 ps-5 text-sm">
            {preview.errors.map((e) => (
              <li key={e}>{e}</li>
            ))}
          </ul>
        </Notice>
      ) : null}

      {preview?.ok ? (
        <div className="flex flex-col gap-3" data-testid="import-preview">
          {preview.changes.length ? (
            <>
              <p className="m-0 text-sm font-semibold">
                {preview.changes.length} setting{preview.changes.length === 1 ? "" : "s"} would change:
              </p>
              <div className="overflow-x-auto rounded-xl border border-line">
                <table className="w-full min-w-[560px] border-collapse text-sm">
                  <thead>
                    <tr className="text-xs text-muted">
                      <th className="px-3 py-2 text-start font-semibold">Setting</th>
                      <th className="px-3 py-2 text-start font-semibold">Now</th>
                      <th className="px-3 py-2 text-start font-semibold">After the import</th>
                    </tr>
                  </thead>
                  <tbody>
                    {preview.changes.map((c) => (
                      <tr key={`${c.section}.${c.key}`} className="border-t border-line-soft align-top">
                        <td className="px-3 py-2 font-semibold break-all" dir="ltr">
                          {c.section}.{c.key}
                        </td>
                        <td className="px-3 py-2 break-all text-muted">{c.before || "—"}</td>
                        <td className="px-3 py-2 break-all">{c.after || "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <label className="flex items-start gap-2 text-[13px] leading-relaxed">
                <input type="checkbox" checked={confirm} onChange={(e) => setConfirm(e.target.checked)} className="mt-0.5" />
                <span>Needed when the import keeps every crawler out of the site or hides main pages from search engines.</span>
              </label>
              <div>
                <button type="button" onClick={save} disabled={pending} className={`${btn.primary} h-11`}>
                  <Icon name={pending ? "hourglass_top" : "check"} size={18} />
                  {pending ? "Saving…" : "Save these changes"}
                </button>
              </div>
            </>
          ) : (
            <Notice tone="info" icon="info">
              The export matches the settings now: nothing would change.
            </Notice>
          )}
        </div>
      ) : null}
    </div>
  );
}
