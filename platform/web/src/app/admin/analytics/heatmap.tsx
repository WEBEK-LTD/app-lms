import { count } from "@/lib/site-analytics/period";
import { hourName, WEEKDAYS, type HourCell } from "@/lib/site-analytics/report";

/** One hue, light to dark: the busier the hour, the darker. Five steps read better than a hundred. */
const STEPS = ["bg-sand", "bg-[#f6d3bf] in-dark:bg-[#4a2416]", "bg-[#eda27d] in-dark:bg-[#7d3a1e]", "bg-[#dd6c3b] in-dark:bg-[#b9502a]", "bg-[#c2410c] in-dark:bg-[#ff5a1f]"];

/** Where the hour's note stands over its cell: inside the card at both ends of the day. */
const noteAt = (h: number) => (h < 5 ? "left-0" : h > 18 ? "right-0" : "left-1/2 -translate-x-1/2");

/**
 * 300 The week's hours: when people come. The number shows on hover and to
 * screen readers; the darkest is the busiest hour. The columns are as wide as
 * each other (`table-fixed`): left to themselves, the hours without a name
 * above them have no width at all.
 */
export function HourMap({ cells }: { cells: HourCell[] }) {
  const most = Math.max(1, ...cells.map((c) => c.visitors));
  const at = new Map(cells.map((c) => [c.weekday * 24 + c.hour, c.visitors]));
  const step = (n: number) => (n === 0 ? 0 : Math.min(4, Math.ceil((n / most) * 4)));
  return (
    <div className="flex flex-col gap-3">
      <table className="w-full table-fixed border-separate border-spacing-px text-[11px] sm:border-spacing-[2px]">
        <caption className="sr-only">Visitors by weekday and hour</caption>
        <thead>
          <tr>
            <td className="w-9 sm:w-[84px]" />
            {Array.from({ length: 24 }, (_, h) => (
              <th key={h} scope="col" className="relative h-5 p-0 text-left font-normal text-muted">
                <span aria-hidden="true" className={`absolute top-0 left-0 whitespace-nowrap ${h % 6 ? "max-sm:hidden" : ""}`}>
                  {h % 3 === 0 ? hourName(h) : ""}
                </span>
                <span className="sr-only">{hourName(h)}</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {WEEKDAYS.map((name, d) => (
            <tr key={name}>
              <th scope="row" className="p-0 pr-2 text-left font-semibold text-ink-3">
                <span aria-hidden="true" className="sm:hidden">
                  {name.slice(0, 3)}
                </span>
                <span className="max-sm:sr-only">{name}</span>
              </th>
              {Array.from({ length: 24 }, (_, h) => {
                const n = at.get(d * 24 + h) ?? 0;
                return (
                  <td key={h} className={`group/cell relative h-7 rounded-[3px] p-0 sm:rounded-[4px] ${STEPS[step(n)]}`}>
                    <span aria-hidden="true" className={`pointer-events-none absolute bottom-full z-10 mb-1 hidden rounded-lg bg-midnight px-2 py-1 text-[11.5px] font-semibold whitespace-nowrap text-ivory group-hover/cell:block ${noteAt(h)}`}>{`${name}, ${hourName(h)}: ${count(n)}`}</span>
                    <span className="sr-only">{n}</span>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <p aria-hidden="true" className="m-0 flex items-center gap-1.5 text-[12px] text-muted">
        Quiet
        {STEPS.map((s) => (
          <span key={s} className={`h-3 w-5 rounded-[3px] ${s}`} />
        ))}
        {`Busiest (${count(most)})`}
      </p>
    </div>
  );
}
