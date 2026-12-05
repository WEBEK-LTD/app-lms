"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/icon";
import type { Lang } from "@/i18n/config";
import { formatMessage, formatNumber } from "@/i18n/format";

/**
 * 252 The live parts of New Year's page: the countdown to the end of the
 * offer and the codes' copy buttons. Every word and number is in the
 * server's HTML first; with no script the page reads the same, still.
 */

const SECOND = 1000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

export function countdownParts(ms: number): { days: number; hours: number; minutes: number; seconds: number } {
  const left = Math.max(0, ms);
  return { days: Math.floor(left / DAY), hours: Math.floor((left % DAY) / HOUR), minutes: Math.floor((left % HOUR) / MINUTE), seconds: Math.floor((left % MINUTE) / SECOND) };
}

export interface NewYearCountdownWords {
  heading: string;
  days: string;
  hours: string;
  minutes: string;
  seconds: string;
  label: string;
}

/**
 * Days, hours, minutes and seconds to `to` (the first moment after the
 * offer), from the server's clock first so the HTML and the first render
 * agree. Screen readers get one label to the minute; with reduced motion
 * it ticks each 15 seconds. At zero the page is fetched again, now over.
 */
export function NewYearCountdown({ lang, to, serverNow, words }: { lang: Lang; to: string; serverNow: string; words: NewYearCountdownWords }) {
  const target = Date.parse(to);
  const [now, setNow] = useState(() => Date.parse(serverNow));
  const router = useRouter();
  const refreshed = useRef(false);

  useEffect(() => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const first = window.setTimeout(() => setNow(Date.now()), 0);
    const id = window.setInterval(() => setNow(Date.now()), still ? 15 * SECOND : SECOND);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(id);
    };
  }, []);

  const left = target - now;
  useEffect(() => {
    if (left > 0 || refreshed.current) return;
    refreshed.current = true;
    router.refresh();
  }, [left, router]);

  const p = countdownParts(left);
  const units: { key: keyof typeof p; word: string }[] = [
    { key: "days", word: words.days },
    { key: "hours", word: words.hours },
    { key: "minutes", word: words.minutes },
    { key: "seconds", word: words.seconds },
  ];
  return (
    <div role="timer" aria-label={`${words.heading} ${formatMessage(lang, words.label, { days: p.days, hours: p.hours, minutes: p.minutes })}`} className="ny-clock" data-countdown="" data-target={to}>
      <span aria-hidden="true" className="ny-clock-heading">
        {words.heading}
      </span>
      <ol aria-hidden="true" className="ny-clock-units" dir="ltr">
        {units.map((u) => (
          <li key={u.key} className="ny-clock-unit">
            <span className="ny-clock-digits" data-unit={u.key}>
              {formatNumber(lang, p[u.key], { minimumIntegerDigits: 2, useGrouping: false })}
            </span>
            <span className="ny-clock-word">{u.word}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

/** A code with a button that copies it; the code itself is text in the server's HTML. */
export function CopyCode({ code, label, copy, copied }: { code: string; label: string; copy: string; copied: string }) {
  const [done, setDone] = useState(false);
  const timer = useRef<number | null>(null);
  useEffect(() => () => void (timer.current && window.clearTimeout(timer.current)), []);
  const onCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      return;
    }
    setDone(true);
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setDone(false), 2200);
  };
  return (
    <div className="ny-code" data-coupon-code={code}>
      <span className="ny-code-label">{label}</span>
      <span dir="ltr" className="ny-code-value">
        {code}
      </span>
      <button type="button" className="ny-code-copy" onClick={onCopy}>
        <Icon name={done ? "check" : "content_copy"} size={18} />
        <span aria-live="polite">{done ? copied : copy}</span>
      </button>
    </div>
  );
}
