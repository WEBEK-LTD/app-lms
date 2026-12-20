import Link from "@/app/admin/link";
import type { ReactNode } from "react";
import { Icon } from "@/components/icon";
import type { IconName } from "@/components/icon-names";
import { btn } from "@/components/ui";
import { LANG_INFO, type Lang } from "@/i18n/config";
import { localePath } from "@/i18n/paths";
import { pauseSeoBotAction, runSeoBotAction } from "@/app/actions/admin-seo";

/** 269 Admin › SEO's shared pieces: figures, tables, the Run now and Pause buttons. */

export function Figure({ label, value, hint, icon, href }: { label: string; value: ReactNode; hint?: ReactNode; icon: IconName; href?: string }) {
  const body = (
    <>
      <span className="flex items-center justify-between gap-2">
        <span className="text-[13px] font-semibold text-muted">{label}</span>
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-sand text-midnight">
          <Icon name={icon} size={18} />
        </span>
      </span>
      <span className="text-[26px] leading-tight font-extrabold tabular-nums">{value}</span>
      {hint ? <span className="text-xs text-muted">{hint}</span> : null}
    </>
  );
  const box = "flex min-w-0 flex-col gap-1.5 rounded-2xl border border-line bg-white p-4";
  return href ? (
    <Link href={href} className={`${box} text-midnight no-underline hover:border-midnight hover:text-midnight`}>
      {body}
    </Link>
  ) : (
    <div className={box}>{body}</div>
  );
}

export const figureGrid = "grid gap-3 [grid-template-columns:repeat(auto-fit,minmax(min(180px,100%),1fr))]";

/** A table in a white card that scrolls sideways on phones. */
export function Table({ label, head, children, empty, minWidth = 720 }: { label: string; head: string[]; children: ReactNode; empty?: ReactNode; minWidth?: number }) {
  return (
    <section aria-label={label} className="relative overflow-x-auto rounded-2xl border border-line bg-white">
      {empty ? (
        <p className="m-0 p-5 text-[15px] text-muted">{empty}</p>
      ) : (
        <table className="w-full border-collapse text-sm" style={{ minWidth }}>
          <thead>
            <tr className="bg-sand text-left text-muted">
              {head.map((h) => (
                <th key={h} scope="col" className="px-4 py-3 font-semibold">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>{children}</tbody>
        </table>
      )}
    </section>
  );
}

export const cell = "px-4 py-3 align-top";

/** A page's address in its language, opening the live page. */
export function PageLink({ path, lang }: { path: string; lang: Lang }) {
  const href = localePath(lang, path);
  return (
    <span className="flex flex-col gap-0.5">
      <a href={href} target="_blank" rel="noopener noreferrer" className="font-semibold break-all">
        {href}
      </a>
      <span className="text-xs text-muted">{LANG_INFO[lang].name}</span>
    </span>
  );
}

/** Text in its own direction (Arabic right to left). */
export function Said({ text, lang }: { text: string; lang: Lang }) {
  return (
    <span dir={LANG_INFO[lang].dir} lang={lang} className="block break-words">
      {text || <span className="text-muted">(none)</span>}
    </span>
  );
}

export function RunNowButton({ from, edit }: { from: string; edit: boolean }) {
  if (!edit) return null;
  return (
    <form action={runSeoBotAction}>
      <input type="hidden" name="from" value={from} />
      <button type="submit" className={`${btn.main} h-11`}>
        <Icon name="play_arrow" size={20} />
        Run now
      </button>
    </form>
  );
}

export function PauseButton({ paused, from, edit }: { paused: boolean; from: string; edit: boolean }) {
  if (!edit) return null;
  return (
    <form action={pauseSeoBotAction}>
      <input type="hidden" name="from" value={from} />
      <input type="hidden" name="paused" value={paused ? "0" : "1"} />
      <button type="submit" className={`${btn.secondary} h-11`} aria-pressed={paused}>
        <Icon name={paused ? "play_arrow" : "pause"} size={20} />
        {paused ? "Resume the bot" : "Pause the bot"}
      </button>
    </form>
  );
}

export const TRIGGER_LABEL = { schedule: "Schedule", manual: "Run now" } as const;
export const STATUS_LABEL = { running: "Running", done: "Done", failed: "Failed" } as const;
export const STAGE_LABEL = {
  audit: "Checking pages",
  keywords: "Reading keywords",
  apply: "Changing texts",
  links: "Checking links",
  speed: "Checking speed",
  rankings: "Reading rankings",
  report: "Weekly report",
  done: "Finished",
} as const;
