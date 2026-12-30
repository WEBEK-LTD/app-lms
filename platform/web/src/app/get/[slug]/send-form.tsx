"use client";

import { useId, useState, type FormEvent } from "react";
import { Icon } from "@/components/icon";
import type { DownloadPageLang } from "@/lib/data/types";
import type { SendFormWords } from "@/lib/download-page/words";

type Status = { kind: "idle" } | { kind: "sending" } | { kind: "sent"; to: string } | { kind: "error"; message: string };

const ERRORS = ["invalid", "invalid_email", "unavailable", "rate_limited", "already_sent", "failed"] as const;

/**
 * 262 "Send me the link" on the download page: a WhatsApp number or an
 * email (an email only, when no WhatsApp sender can carry a link), sent to
 * /get/<slug>/send. The field people don't see is left empty by them and
 * filled by bots. What's typed is used once and not kept, as the form says.
 */
export function SendLinkForm({ slug, lang, whatsapp, words }: { slug: string; lang: DownloadPageLang; whatsapp: boolean; words: SendFormWords }) {
  const id = useId();
  const [value, setValue] = useState("");
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const to = value.trim();
    if (!to) return;
    setStatus({ kind: "sending" });
    try {
      const response = await fetch(`/get/${encodeURIComponent(slug)}/send`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ to, lang, website: String(form.get("website") ?? "") }),
      });
      const body = (await response.json().catch(() => null)) as { ok?: boolean; error?: string } | null;
      if (body?.ok) {
        setStatus({ kind: "sent", to });
        setValue("");
        return;
      }
      const error = ERRORS.find((e) => e === body?.error) ?? "failed";
      setStatus({ kind: "error", message: words.errors[error] });
    } catch {
      setStatus({ kind: "error", message: words.errors.failed });
    }
  }

  if (status.kind === "sent") {
    return (
      <div role="status" className="flex flex-col items-start gap-3" data-sent="">
        <p className="m-0 flex items-center gap-2 text-[17px] font-semibold">
          <Icon name="check_circle" size={22} className="text-[var(--brand-ink)]" filled />
          {words.sent}
        </p>
        <p className="m-0 text-[15px] leading-relaxed text-[#55526a]">
          {words.sentText.replace("{to}", () => status.to)}
        </p>
        <button type="button" onClick={() => setStatus({ kind: "idle" })} className="cursor-pointer border-0 bg-transparent p-0 text-[14px] font-semibold text-[var(--brand-ink)] underline underline-offset-4">
          {words.sendAnother}
        </button>
      </div>
    );
  }

  const error = status.kind === "error" ? status.message : null;
  return (
    <form onSubmit={submit} className="flex flex-col gap-3" noValidate data-send-link="">
      <p className="m-0 text-[15px] leading-relaxed text-[#55526a]">{whatsapp ? words.sendText : words.sendTextEmailOnly}</p>
      <label htmlFor={`${id}-to`} className="sr-only">
        {whatsapp ? words.field : words.fieldEmailOnly}
      </label>
      <div className="flex flex-wrap gap-2.5">
        <input
          id={`${id}-to`}
          name="to"
          type={whatsapp ? "text" : "email"}
          inputMode={whatsapp ? "text" : "email"}
          autoComplete={whatsapp ? "off" : "email"}
          dir="ltr"
          required
          maxLength={191}
          value={value}
          onChange={(event) => setValue(event.target.value)}
          placeholder={whatsapp ? words.placeholder : words.placeholderEmailOnly}
          aria-invalid={error ? true : undefined}
          aria-describedby={`${id}-note${error ? ` ${id}-error` : ""}`}
          className="h-[52px] min-w-0 flex-[1_1_240px] rounded-[14px] border border-black/[0.12] bg-white px-4 text-[16px] text-[#14121F] outline-none placeholder:text-[#a3a0b2] focus:border-[var(--brand)] focus:ring-2 focus:ring-[var(--tint-line)] rtl:text-right"
        />
        {/* Left empty by people (it can't be seen or reached); bots fill it in. */}
        <div aria-hidden="true" className="sr-only">
          <label>
            Website
            <input type="text" name="website" tabIndex={-1} autoComplete="off" defaultValue="" />
          </label>
        </div>
        <button
          type="submit"
          disabled={status.kind === "sending"}
          className="inline-flex h-[52px] cursor-pointer items-center justify-center gap-2 rounded-[14px] border-0 bg-[var(--brand)] px-6 text-[15px] font-semibold whitespace-nowrap text-[var(--on-brand)] transition-opacity hover:opacity-90 disabled:cursor-wait disabled:opacity-70"
        >
          <Icon name="send" size={20} className="icon-flip" />
          {status.kind === "sending" ? words.sending : words.send}
        </button>
      </div>
      {error ? (
        <p id={`${id}-error`} role="alert" className="m-0 text-[14px] font-medium text-[#b42318]">
          {error}
        </p>
      ) : null}
      <p id={`${id}-note`} className="m-0 flex items-center gap-1.5 text-[12.5px] text-[#8a8799]">
        <Icon name="lock" size={15} />
        {words.privacy}
      </p>
    </form>
  );
}
