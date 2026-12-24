"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef, type ReactNode } from "react";
import { agencyApplyAction } from "@/app/actions/agency-apply";
import { DefaultSelect } from "@/components/default-select";
import { SubmitButton } from "@/components/form";
import { Icon } from "@/components/icon";
import type { ApplyField, ApplyState } from "@/lib/agencies/apply";
import type { AgencyClientCount } from "@/lib/data/types";
import type { ResellersFormWords } from "./resellers-text";

/**
 * 92.11 The resellers page's form: an agency applies to resell Yallapp. The
 * server checks every field (lib/agencies/apply.ts) and answers with codes;
 * here they are words in the page's language, next to their fields. What
 * was typed stays after an error.
 */

const COUNTS: AgencyClientCount[] = ["0", "1-5", "6-20", "21-50", "51+"];

export function ResellersForm({
  lang,
  words: w,
  countries,
  privacyHref,
}: {
  lang: string;
  words: ResellersFormWords;
  countries: { code: string; name: string }[];
  privacyHref: string;
}) {
  const [state, action] = useActionState<ApplyState, FormData>(agencyApplyAction, {});
  const answer = useRef<HTMLDivElement>(null);
  const v = state.values ?? {};
  const errors = state.errors ?? {};

  // The answer (thanks, or what to fix) is where people look next.
  useEffect(() => {
    if (state.ok || state.error || state.errors) answer.current?.focus();
  }, [state]);

  if (state.ok) {
    return (
      <div ref={answer} tabIndex={-1} role="status" className="flex flex-col items-start gap-4 outline-none" data-resellers-done="">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-success-bg text-success">
          <Icon name="check_circle" size={28} />
        </span>
        <h3 className="m-0 text-2xl font-extrabold tracking-[-0.4px]">{w.successTitle}</h3>
        <p className="m-0 text-[17px] leading-relaxed text-ink-4">{w.successText}</p>
      </div>
    );
  }

  const fieldError = (field: ApplyField): string | undefined => {
    const code = errors[field];
    if (!code) return undefined;
    if (code === "long") return field === "message" ? w.messageLong : w.long;
    return (code === "required" ? w.required[field] : w.invalid[field]) ?? w.invalid[field] ?? w.required[field];
  };
  const problem = state.error === "rate_limited" ? w.rateLimited : state.error === "failed" ? w.failed : state.errors ? w.check : null;
  const described = (field: ApplyField, hint = false) => [hint ? `ra-${field}-hint` : null, errors[field] ? `ra-${field}-error` : null].filter(Boolean).join(" ") || undefined;
  const control = (field: ApplyField, hint = false) => ({
    id: `ra-${field}`,
    name: field,
    "aria-invalid": errors[field] ? true : undefined,
    "aria-describedby": described(field, hint),
  });

  return (
    // Drawn again at each answer, from what was typed: the lists keep their choice too (a form's reset would empty them).
    <form key={state.round ?? 0} action={action} noValidate className="flex flex-col gap-5" data-resellers-form="">
      <input type="hidden" name="lang" value={lang} />
      {/* Left empty by people (it can't be seen or reached); bots fill it in. */}
      <div aria-hidden="true" className="sr-only">
        <label>
          Fax
          <input type="text" name="fax" tabIndex={-1} autoComplete="off" defaultValue="" />
        </label>
      </div>

      {problem ? (
        <div ref={answer} tabIndex={-1} role="alert" className="flex gap-2.5 rounded-xl bg-danger-bg px-4 py-3 text-[15px] font-semibold text-danger outline-none" data-resellers-problem="">
          <Icon name="error" size={20} className="mt-0.5 flex-none" />
          <span>{problem}</span>
        </div>
      ) : null}

      <div className="grid gap-5 sm:grid-cols-2">
        <Row field="name" label={w.name} error={fieldError("name")}>
          <input {...control("name")} type="text" className="input" autoComplete="name" required maxLength={120} defaultValue={v.name} />
        </Row>
        <Row field="agencyName" label={w.agencyName} error={fieldError("agencyName")}>
          <input {...control("agencyName")} type="text" className="input" autoComplete="organization" required maxLength={120} defaultValue={v.agencyName} />
        </Row>
        <Row field="email" label={w.email} error={fieldError("email")}>
          <input {...control("email")} type="email" className="input" autoComplete="email" dir="ltr" required maxLength={191} defaultValue={v.email} />
        </Row>
        <Row field="phone" label={w.phone} error={fieldError("phone")} hint={w.phoneHint}>
          <input {...control("phone", true)} type="tel" className="input" autoComplete="tel" dir="ltr" required maxLength={32} defaultValue={v.phone} />
        </Row>
        <Row field="country" label={w.country} error={fieldError("country")}>
          <DefaultSelect {...control("country")} className="input" autoComplete="country" required defaultValue={v.country ?? ""}>
            <option value="" disabled>
              {w.countryPick}
            </option>
            {countries.map((c) => (
              <option key={c.code} value={c.code}>
                {c.name}
              </option>
            ))}
          </DefaultSelect>
        </Row>
        <Row field="website" label={w.website} error={fieldError("website")}>
          <input {...control("website")} type="text" inputMode="url" className="input" autoComplete="url" dir="ltr" maxLength={255} defaultValue={v.website} />
        </Row>
      </div>

      <Row field="clients" label={w.clients} error={fieldError("clients")}>
        <DefaultSelect {...control("clients")} className="input" required defaultValue={v.clients ?? ""}>
          <option value="" disabled>
            {w.clientsPick}
          </option>
          {COUNTS.map((count) => (
            <option key={count} value={count}>
              {w.counts[count]}
            </option>
          ))}
        </DefaultSelect>
      </Row>

      <Row field="message" label={w.message} error={fieldError("message")} hint={w.messageHint}>
        <textarea {...control("message", true)} className="input min-h-[140px] py-3" rows={5} required maxLength={2000} defaultValue={v.message} />
      </Row>

      <div className="flex flex-col gap-4 pt-1">
        <SubmitButton variant="main" className="h-12 self-start px-6" pendingText={w.sending}>
          {w.submit}
          <Icon name="arrow_forward" size={20} className="rtl:-scale-x-100" />
        </SubmitButton>
        <p className="m-0 text-[13px] leading-relaxed text-muted">
          {w.privacy}{" "}
          <Link href={privacyHref} className="font-semibold text-midnight underline underline-offset-2 hover:text-midnight">
            {w.privacyLink}
          </Link>
        </p>
      </div>
    </form>
  );
}

/** A field's label, its control, and its hint and error under it. */
function Row({ field, label, hint, error, children }: { field: ApplyField; label: string; hint?: string; error?: string; children: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label htmlFor={`ra-${field}`} className="text-sm font-semibold">
        {label}
      </label>
      {children}
      {hint ? (
        <span id={`ra-${field}-hint`} className="text-xs text-muted">
          {hint}
        </span>
      ) : null}
      {error ? (
        <span id={`ra-${field}-error`} className="text-[13px] font-semibold text-danger" data-resellers-error={field}>
          {error}
        </span>
      ) : null}
    </div>
  );
}
