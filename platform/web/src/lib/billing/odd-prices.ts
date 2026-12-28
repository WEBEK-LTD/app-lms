/** A plan's period with its price: `months` 0 is lifetime. */
export interface PricedPeriod {
  name: string;
  months: number;
  cents: number;
}

/**
 * 299.12 The first thing that can't be right in a plan's prices, shortest
 * period first: a longer one that costs less than a shorter one, or more a
 * month than it. Both are what a wrong "Billed" leaves behind (a yearly price
 * saved as a monthly one), and the pricing page then shows them as they are.
 */
export function oddPrices(priced: readonly PricedPeriod[], money: (cents: number) => string): string | null {
  const renewing = priced.filter((p) => p.months > 0).sort((a, b) => a.months - b.months);
  const life = priced.find((p) => p.months === 0);
  const line = life ? [...renewing, life] : renewing;
  for (let i = 1; i < line.length; i++) {
    const [short, long] = [line[i - 1]!, line[i]!];
    if (long.cents < short.cents) return `${long.name} (${money(long.cents)}) costs less than ${short.name.toLowerCase()} (${money(short.cents)}).`;
    if (long.months && long.cents / long.months > (short.cents / short.months) * 1.005) {
      return `${long.name} (${money(long.cents)}) costs more a month than ${short.name.toLowerCase()} (${money(short.cents)}).`;
    }
  }
  return null;
}
