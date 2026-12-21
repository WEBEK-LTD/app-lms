"use client";

import { useId, useSyncExternalStore } from "react";
import { Icon } from "./icon";
import { RatesAttribution } from "./rates-attribution";
import { currencyName, ISO_CURRENCIES } from "@/lib/money/currencies";
import { BASE_CURRENCY, currencyChoices, firstCurrency, formatVisitorAmount, visitorAmount, VISITOR_CURRENCY_KEY, type VisitorRate } from "@/lib/billing/visitor-currency";

/**
 * 291.2 The visitor's currency on the pages that show Yallapp's prices.
 * The server renders dollars, so a cached page is one copy for everyone;
 * here, after the page loads, each price follows the currency the visitor
 * chose (remembered in the browser, first guessed from its region), at
 * the day's rate from /api/rates/<code>. One choice for the whole page:
 * every `VisitorPrice` and `CurrencyPicker` on it share it.
 */

interface State {
  currency: string;
  rate: VisitorRate | null;
}

const SERVER: State = { currency: BASE_CURRENCY, rate: null };
let state: State = SERVER;
let started = false;
const listeners = new Set<() => void>();
const rates = new Map<string, Promise<VisitorRate | null>>();

function emit(next: State) {
  state = next;
  for (const listener of listeners) listener();
}

function readSaved(): string | null {
  try {
    return localStorage.getItem(VISITOR_CURRENCY_KEY);
  } catch {
    return null;
  }
}

function save(currency: string) {
  try {
    localStorage.setItem(VISITOR_CURRENCY_KEY, currency);
  } catch {
    // Private windows and blocked storage: the choice lasts for this page only.
  }
}

/** The day's rate for a currency, read once per page; null when it has none. */
function rateFor(currency: string): Promise<VisitorRate | null> {
  let pending = rates.get(currency);
  if (!pending) {
    pending = fetch(`/api/rates/${currency}`, { headers: { accept: "application/json" } })
      .then((r) => (r.ok ? (r.json() as Promise<VisitorRate>) : null))
      .then((r) => (r && r.currency === currency && r.perDollar > 0 ? r : null))
      .catch(() => null);
    rates.set(currency, pending);
  }
  return pending;
}

function choose(currency: string) {
  emit({ currency, rate: state.rate?.currency === currency ? state.rate : null });
  if (currency === BASE_CURRENCY) return;
  void rateFor(currency).then((rate) => {
    if (state.currency === currency) emit({ currency, rate });
  });
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (!started) {
    started = true;
    choose(firstCurrency(readSaved(), typeof navigator === "undefined" ? [] : navigator.languages));
  }
  return () => {
    listeners.delete(listener);
  };
}

const noop = () => () => {};

function useVisitorCurrency(): State {
  return useSyncExternalStore(
    subscribe,
    () => state,
    () => SERVER,
  );
}

/**
 * A price: the dollars as rendered, then the visitor's currency ("about
 * €27"; pounds as the team set them when `egp` is given). `about` is the
 * word in the page's language.
 */
export function VisitorPrice({ usd, egp = null, about, className }: { usd: number; egp?: number | null; about: string; className?: string }) {
  const { currency, rate } = useVisitorCurrency();
  const shown = visitorAmount({ usd, egp }, currency, rate);
  return (
    <span className={className} data-visitor-price={shown.currency}>
      {shown.about ? <span className="me-1 text-[0.6em] font-semibold text-muted">{about}</span> : null}
      <span dir="ltr">{formatVisitorAmount(shown)}</span>
    </span>
  );
}

export interface CurrencyWords {
  /** "Currency". */
  label: string;
  /** "Charged in US dollars. Stripe shows the amount in your currency at checkout." */
  usd: string;
  /** "About, at today's rate. …": any other currency. */
  other: string;
  /** "Paid in Egyptian pounds where that's offered; …". */
  egp: string;
}

/**
 * The currency select and one line under it, in the colours of the text
 * around it (light and dark bands alike): the charge is in dollars and
 * Stripe shows the visitor's currency at checkout (pounds: paid in pounds
 * where offered). `lang`: the currencies' names in the page's language.
 */
export function CurrencyPicker({ lang, words, className = "" }: { lang: string; words: CurrencyWords; className?: string }) {
  const { currency, rate } = useVisitorCurrency();
  const id = useId();
  // The names are the browser's own (Intl), shown once the page is in the browser: the server's may differ.
  const named = useSyncExternalStore(noop, () => true, () => false);
  const choices = currencyChoices(ISO_CURRENCIES);
  const converted = currency !== BASE_CURRENCY && rate !== null;
  const line = currency === BASE_CURRENCY ? words.usd : currency === "EGP" ? words.egp : words.other;
  return (
    <div className={`flex flex-col gap-1.5 ${className}`} data-currency-picker="">
      <div className="flex flex-wrap items-center gap-2">
        <Icon name="currency_exchange" size={18} />
        <label htmlFor={id} className="text-[14px] font-semibold">
          {words.label}
        </label>
        <select
          id={id}
          value={currency}
          onChange={(e) => {
            save(e.target.value);
            choose(e.target.value);
          }}
          className="h-9 max-w-[16rem] rounded-lg border border-line bg-transparent px-2.5 text-[14px] text-inherit [&_option]:bg-white [&_option]:text-ink"
        >
          {choices.map((code) => (
            <option key={code} value={code}>
              {named ? `${code} · ${currencyName(code, lang)}` : code}
            </option>
          ))}
        </select>
      </div>
      <p className="m-0 text-[13px]">
        {line}
        {converted ? (
          <>
            {" "}
            <RatesAttribution />
          </>
        ) : null}
      </p>
    </div>
  );
}
