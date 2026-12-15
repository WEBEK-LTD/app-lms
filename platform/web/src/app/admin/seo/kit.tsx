import Link from "next/link";
import type { ReactNode } from "react";
import { Icon } from "@/components/icon";
import type { IconName } from "@/components/icon-names";
import { LANG_INFO, type Lang } from "@/i18n/config";
import { rate, type Rating } from "@/lib/seo-bot/speed";

/** 277 Admin › SEO's newer pieces: language tags, score chips, filter pills, quiet stat rows and bars. */

/** A page's language, as a small tag. */
export function LangTag({ lang }: { lang: Lang }) {
  return (
    <span className="inline-flex h-5 items-center rounded-md border border-line px-1.5 text-[11px] font-bold tracking-wide text-muted uppercase" title={LANG_INFO[lang].name}>
      {lang}
    </span>
  );
}

const RATING_CLASS: Record<Rating, string> = {
  good: "bg-success-bg text-success",
  improve: "bg-warn-bg text-warn",
  poor: "bg-danger-bg text-danger",
};

/** A figure in Google's band colours (good, needs improvement, poor). */
export function RatedValue({ rating, children, title }: { rating: Rating | null; children: ReactNode; title?: string }) {
  return (
    <span title={title} className={`inline-flex h-6 min-w-9 items-center justify-center rounded-md px-1.5 text-xs font-bold tabular-nums ${rating ? RATING_CLASS[rating] : "bg-line-soft text-muted"}`}>
      {children}
    </span>
  );
}

/** A PageSpeed score as a chip; "—" when there's none. */
export function ScoreChip({ score, label }: { score: number | null | undefined; label?: string }) {
  const value = score ?? null;
  return (
    <RatedValue rating={rate("score", value)} title={label}>
      {value === null ? "—" : value}
    </RatedValue>
  );
}

export const seconds = (ms: number | null) => (ms === null ? "—" : `${(ms / 1000).toFixed(1)} s`);
export const clsText = (cls: number | null) => (cls === null ? "—" : cls.toFixed(2));
export const msText = (ms: number | null) => (ms === null ? "—" : `${ms} ms`);

/** A row of filter links as pills. */
export function PillNav({ label, items }: { label: string; items: { href: string; label: ReactNode; on: boolean; count?: number }[] }) {
  return (
    <nav aria-label={label} className="flex flex-wrap items-center gap-1.5">
      <span className="me-1 text-sm font-semibold text-ink-4">{label}</span>
      {items.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          aria-current={item.on ? "page" : undefined}
          className={`inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-[13px] no-underline transition-colors ${
            item.on ? "border-midnight bg-midnight font-bold text-white hover:text-white" : "border-line bg-white text-ink hover:border-midnight hover:text-midnight"
          }`}
        >
          {item.label}
          {item.count !== undefined ? <span className={`tabular-nums ${item.on ? "text-white/70" : "text-muted"}`}>{item.count}</span> : null}
        </Link>
      ))}
    </nav>
  );
}

/** A quiet figure: a label, a large value and a line under it. */
export function Stat({ label, value, hint, icon, href, tone }: { label: string; value: ReactNode; hint?: ReactNode; icon: IconName; href?: string; tone?: "good" | "bad" | null }) {
  const body = (
    <>
      <span className="flex items-center gap-2 text-[13px] font-semibold text-muted">
        <Icon name={icon} size={18} className="text-ink-4" />
        {label}
      </span>
      <span className={`text-[28px] leading-none font-extrabold tracking-[-0.5px] tabular-nums ${tone === "good" ? "text-success" : tone === "bad" ? "text-danger" : "text-midnight"}`}>{value}</span>
      {hint ? <span className="text-xs leading-relaxed text-muted">{hint}</span> : null}
    </>
  );
  const box = "seo-rise flex min-w-0 flex-col gap-2 rounded-2xl border border-line bg-white p-4 transition-colors";
  return href ? (
    <Link href={href} className={`${box} text-midnight no-underline hover:border-midnight hover:text-midnight`}>
      {body}
    </Link>
  ) : (
    <div className={box}>{body}</div>
  );
}

/** A horizontal bar for a share of a whole, growing into place. */
export function Bar({ value, max, tone = "ink" }: { value: number; max: number; tone?: "ink" | "ember" | "warn" | "danger" | "success" }) {
  const share = max <= 0 ? 0 : Math.min(1, Math.max(0, value / max));
  const fill = { ink: "bg-midnight", ember: "bg-ember", warn: "bg-warn", danger: "bg-danger", success: "bg-success" }[tone];
  return (
    <span aria-hidden="true" className="block h-1.5 w-full overflow-hidden rounded-full bg-ivory">
      <span className={`seo-grow block h-full rounded-full ${fill}`} style={{ width: `${Math.max(share * 100, value > 0 ? 2 : 0)}%` }} />
    </span>
  );
}

/** The admin's editor address of a page. */
export function editHref(path: string, lang: Lang): string {
  return `/admin/seo/pages/edit?${new URLSearchParams({ path, lang })}`;
}

/** A card's heading row: a title, a line under it and actions on the right. */
export function CardHead({ title, hint, actions, id }: { title: ReactNode; hint?: ReactNode; actions?: ReactNode; id?: string }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
      <div className="flex min-w-0 flex-[1_1_220px] flex-col gap-0.5">
        <h2 id={id} className="m-0 text-base font-bold">
          {title}
        </h2>
        {hint ? <p className="m-0 text-sm leading-relaxed text-muted">{hint}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  );
}
