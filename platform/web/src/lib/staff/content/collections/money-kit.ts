import { redirectedTo } from "../../../owner/content/run";
import type { Runs, Section } from "../../../owner/content/types";
import type { FormState } from "../../../forms";
import type { PeriodKey } from "../../../billing/periods";
import { oddPrices } from "../../../billing/odd-prices";
import { poundsAtRate, poundsOnly } from "../../../billing/dollars-first";
import { usdCentsOf } from "../../../billing/prices";
import { parsePrice } from "../../../catalog/money";
import type { StaffContext } from "../../api/http";
import { money, word, type Words } from "../build";
import { sayer } from "../says";
import type { AdminContent, Says } from "../types";

/** 326 What the pages of money share on the phone: plans, add-ons, Yalla's prices, payments and invoices. */

/** An action that says how it went in the address it goes to: `read` gives its words (a refusal without `ok`), or null for any other address. */
export const noticed =
  (action: (data: FormData) => Promise<FormState | void>, read: (to: URL) => FormState | null): Runs<StaffContext> =>
  async (data) => {
    try {
      return await action(data);
    } catch (error) {
      const to = redirectedTo(error);
      const state = to === null ? null : read(new URL(to, "https://yallapp.invalid"));
      if (!state) throw error;
      return state;
    }
  };

/** An action that says nothing when it's done. */
export const thenSays =
  (action: (data: FormData) => Promise<void>, message: string): Runs<StaffContext> =>
  async (data) => {
    await action(data);
    return { ok: true, message };
  };

/** What an action says, in the person's language, for an answer put together from several. */
export const spoken = (staff: StaffContext, says: readonly Says[]): ((english: string) => string) => sayer(staff.lang, says, staff.k);

export const note = (text: string, tone: Section["tone"] = "info"): Section => ({ title: null, tone, text });

/** How long a payment pays for. */
export const PERIOD_WORDS: Words = {
  once: ["One-time", "مرة واحدة", "Tek seferlik"],
  "1": ["1 month", "شهر", "1 ay"],
  "6": ["6 months", "6 أشهر", "6 ay"],
  "12": ["1 year", "سنة", "1 yıl"],
  "24": ["2 years", "سنتان", "2 yıl"],
  "36": ["3 years", "3 سنوات", "3 yıl"],
  lifetime: ["Lifetime", "مدى الحياة", "Ömür boyu"],
  "0": ["Lifetime", "مدى الحياة", "Ömür boyu"],
};
export const periodWord = (c: AdminContent, key: string | number): string => (PERIOD_WORDS[String(key)] ? word(c, PERIOD_WORDS, String(key)) : c.w(`${key} months`, `${key} شهرًا`, `${key} ay`));

export const YES = (c: AdminContent) => c.w("Yes", "نعم", "Evet");

/** "1500" or "1,499.50" in cents; null when it isn't a price above zero. */
export const centsOf = (text: string): number | null => {
  const cents = text.trim() ? parsePrice(text) : null;
  return cents && cents > 0 ? cents : null;
};

/** Under a price's pounds: what empty pounds come to. */
export function poundsHint(c: AdminContent, usdCents: number | null, egpPerUsd: number | null): string {
  const at = usdCents ? poundsAtRate(usdCents, egpPerUsd) : null;
  if (at) {
    const shown = money(c, at, "EGP");
    return c.w(
      `For paying in pounds (Kashier, Fawaterk). Empty: ${shown}, the dollars at the rate.`,
      `للدفع بالجنيه (Kashier أو Fawaterk). لو تُرك فارغًا: ${shown}، أي سعر الدولار حسب سعر الصرف.`,
      `EGP ile ödeme için (Kashier, Fawaterk). Boşsa: ${shown}, doların kur karşılığı.`,
    );
  }
  return egpPerUsd
    ? c.w("For paying in pounds (Kashier, Fawaterk). Empty: the dollars at the rate.", "للدفع بالجنيه (Kashier أو Fawaterk). لو تُرك فارغًا: سعر الدولار حسب سعر الصرف.", "EGP ile ödeme için (Kashier, Fawaterk). Boşsa: doların kur karşılığı.")
    : c.w("For paying in pounds (Kashier, Fawaterk). No exchange rate is set (Settings › Payments): enter it here.", "للدفع بالجنيه (Kashier أو Fawaterk). لا يوجد سعر صرف محدد (الإعدادات › المدفوعات)، فاكتب السعر هنا.", "EGP ile ödeme için (Kashier, Fawaterk). Kur ayarlı değil (Ayarlar › Ödemeler): buraya girin.");
}

/** A price saved with pounds only, marked until the team enters its dollars; null for any other. */
export function poundsOnlyText(c: AdminContent, price: { egpCents: number | null; usdCents: number | null } | null | undefined, egpPerUsd: number | null): string | null {
  if (!price || !poundsOnly(price)) return null;
  const usd = usdCentsOf({ egpCents: price.egpCents!, usdCents: null }, egpPerUsd);
  if (usd === null) return c.w("Saved in pounds only: enter the dollar price.", "محفوظ بالجنيه فقط: اكتب السعر بالدولار.", "Yalnızca EGP olarak kayıtlı: dolar fiyatını girin.");
  const shown = money(c, usd, "USD");
  return c.w(
    `Saved in pounds only: ${shown} at the rate until you enter the dollar price.`,
    `محفوظ بالجنيه فقط: يُحسب ${shown} حسب سعر الصرف حتى تكتب السعر بالدولار.`,
    `Yalnızca EGP olarak kayıtlı: dolar fiyatını girene kadar kurla ${shown}.`,
  );
}

/** One way to pay with its price in one currency; `months` 0 for what is paid once. */
export interface Priced {
  key: PeriodKey | "once";
  months: number;
  cents: number;
}

/** What each price comes to a month, and what it saves against the shortest period. */
export function periodMaths(c: AdminContent, priced: Priced[], currency: "USD" | "EGP"): Map<string, string> {
  const reference = priced.filter((p) => p.months > 0).sort((a, b) => a.months - b.months)[0];
  const said = new Map<string, string>();
  for (const p of priced) {
    if (!p.months) {
      said.set(p.key, p.key === "once" ? c.w("Paid once.", "يُدفع مرة واحدة.", "Bir kez ödenir.") : c.w("Paid once, never renewed.", "يُدفع مرة واحدة ولا يُجدد.", "Bir kez ödenir, yenilenmez."));
      continue;
    }
    const month = money(c, Math.round(p.cents / p.months), currency);
    const full = reference && reference.key !== p.key ? (reference.cents * p.months) / reference.months : null;
    const saving = full && full > p.cents ? Math.floor(((full - p.cents) / full) * 100) : 0;
    const parts = [
      p.months > 1 ? c.w(`${month} a month`, `${month} في الشهر`, `ayda ${month}`) : null,
      saving >= 1 ? c.w(`saves ${saving}% against ${periodWord(c, reference!.key).toLowerCase()}`, `يوفر ${saving}% مقارنة بمدة ${periodWord(c, reference!.key)}`, `${periodWord(c, reference!.key)} fiyatına göre %${saving} tasarruf`) : null,
    ].filter(Boolean);
    if (parts.length) said.set(p.key, parts.join(" · "));
  }
  return said;
}

/** What can't be right among the prices (a yearly price saved as a monthly one), in words; null when nothing is. */
export function oddPriceText(c: AdminContent, priced: Priced[], currency: "USD" | "EGP"): string | null {
  const odd = oddPrices(priced.map((p) => ({ name: periodWord(c, p.key), months: p.months, cents: p.cents })), (cents) => money(c, cents, currency));
  return odd ? c.w(`Check the prices: ${odd} Is “Billed” right?`, `راجع الأسعار: ${c.k(odd)} هل اخترت مدة الدفع الصحيحة؟`, `Fiyatları kontrol edin: ${c.k(odd)} “Faturalama” doğru mu?`) : null;
}

export const priceColumns = (c: AdminContent) => [
  { label: c.w("Period", "المدة", "Dönem") },
  { label: c.w("USD", "بالدولار", "Dolar"), number: true },
  { label: c.w("EGP", "بالجنيه", "Mısır lirası"), number: true },
  { label: c.w("Per month and saving", "في الشهر والتوفير", "Aylık ve tasarruf") },
];

/** The prices typed in a form, worked out as the website does while they are typed: per month, the saving, and the pounds at the rate. */
export function typedPrices(c: AdminContent, typed: { key: PeriodKey | "once"; months: number; usd: string; egp: string }[], currency: "USD" | "EGP", egpPerUsd: number | null, billed = false): Section[] {
  const rows = typed.map((t) => ({ ...t, usd: centsOf(t.usd), egp: centsOf(t.egp) }));
  const priced = rows.flatMap(({ key, months, usd, egp }): Priced[] => {
    const cents = currency === "USD" ? usd : egp;
    return cents ? [{ key, months, cents }] : [];
  });
  const maths = periodMaths(c, priced, currency);
  const odd = billed ? oddPriceText(c, priced, currency) : null;
  return [
    ...(odd ? [note(odd, "warn")] : []),
    {
      title: c.w("The prices as typed", "الأسعار كما كُتبت", "Yazılan fiyatlar"),
      text: rows.length ? null : c.w("Nothing is priced yet.", "لا توجد أسعار بعد.", "Henüz fiyat yok."),
      table: {
        columns: priceColumns(c),
        rows: rows.map((r) => {
          const atRate = !r.egp && r.usd ? poundsAtRate(r.usd, egpPerUsd) : null;
          return {
            cells: [
              periodWord(c, r.key),
              money(c, r.usd, "USD"),
              atRate ? c.w(`${money(c, atRate, "EGP")} at the rate`, `${money(c, atRate, "EGP")} حسب سعر الصرف`, `kurla ${money(c, atRate, "EGP")}`) : money(c, r.egp, "EGP"),
              r.usd || r.egp ? (maths.get(r.key) ?? "") : c.w("No price yet: not offered", "لا يوجد سعر بعد، فلا تُعرض", "Henüz fiyat yok: sunulmuyor"),
            ],
            ...(r.usd || r.egp ? {} : { tone: "warn" as const }),
          };
        }),
      },
    },
  ];
}

/** What the team's own wrong price is answered with (lib/billing/dollars-first.ts). */
export const PRICE_SAYS = [
  ["Enter a price in US dollars, like {}.", "اكتب السعر بالدولار، مثل {}.", "{} gibi bir ABD doları fiyatı girin."],
  ["Enter the price in US dollars, like {}.", "اكتب السعر بالدولار، مثل {}.", "Fiyatı ABD doları olarak girin, örneğin {}."],
  ["Enter a price in Egyptian pounds, like {}, or leave it empty for the dollars at the rate.", "اكتب السعر بالجنيه المصري، مثل {}، أو اتركه فارغًا ليُحسب من الدولار حسب سعر الصرف.", "{} gibi bir Mısır lirası fiyatı girin veya doların kur karşılığı için boş bırakın."],
  ["Enter the price in Egyptian pounds too, like {}: there's no exchange rate to work it out (Admin › Settings › Payments).", "اكتب السعر بالجنيه المصري أيضًا، مثل {}: لا يوجد سعر صرف لحسابه (الإعدادات › المدفوعات).", "Mısır lirası fiyatını da girin, örneğin {}: hesaplamak için kur yok (Ayarlar › Ödemeler)."],
  ["Check the fields marked below. Nothing was saved.", "راجع الخانات المحددة. لم يُحفظ شيء.", "İşaretli alanları kontrol edin. Hiçbir şey kaydedilmedi."],
  ["Check the prices marked below. Nothing was saved.", "راجع الأسعار المحددة. لم يُحفظ شيء.", "İşaretli fiyatları kontrol edin. Hiçbir şey kaydedilmedi."],
  ["Check the days. Nothing was saved.", "راجع عدد الأيام. لم يُحفظ شيء.", "Günleri kontrol edin. Hiçbir şey kaydedilmedi."],
  ["Nothing was saved.", "لم يُحفظ شيء.", "Hiçbir şey kaydedilmedi."],
  ["Unknown plan.", "هذه الباقة غير معروفة.", "Bilinmeyen plan."],
] as const;
