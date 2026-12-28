import { count } from "@/lib/site-analytics/period";
import { hourName, WEEKDAYS, type HourCell } from "@/lib/site-analytics/report";

/** One hue, light to dark: the busier the hour, the darker. Five steps read better than a hundred. */
const STEPS = ["bg-sand", "bg-[#f6d3bf] in-dark:bg-[#4a2416]", "bg-[#eda27d] in-dark:bg-[#7d3a1e]", "bg-[#dd6c3b] in-dark:bg-[#b9502a]", "bg-[#c2410c] in-dark:bg-[#ff5a1f]"];

/** 300 The week's hours: when people come. The number shows on hover and to screen readers; the darkest is the busiest hour. */
export function HourMap({ cells }: { cells: HourCell[] }) {
  const most = Math.max(1, ...cells.map((c) => c.visitors));
  const at = new Map(cells.map((c) => [c.weekday * 24 + c.hour, c.visitors]));
  const step = (n: number) => (n === 0 ? 0 : Math.min(4, Math.ceil((n / most) * 4)));
  return (
    <div className="flex flex-col gap-3">
      <div className="overflow-x-auto pt-8 pb-1">
        <table className="w-full min-w-[680px] border-separate border-spacing-[2px] text-[11px]">
          <caption className="sr-only">Visitors by weekday and hour</caption>
          <thead>
            <tr>
              <td />
              {Array.from({ length: 24 }, (_, h) => (
                <th key={h} scope="col" className="font-normal text-muted">
                  <span aria-hidden="true">{h % 3 === 0 ? hourName(h) : ""}</span>
                  <span className="sr-only">{hourName(h)}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {WEEKDAYS.map((name, d) => (
              <tr key={name}>
                <th scope="row" className="w-[72px] pr-2 text-left font-semibold text-ink-3">
                  {name}
                </th>
                {Array.from({ length: 24 }, (_, h) => {
                  const n = at.get(d * 24 + h) ?? 0;
                  return (
                    <td key={h} className={`group/cell relative h-7 rounded-[4px] ${STEPS[step(n)]}`}>
                      <span className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-1 hidden -translate-x-1/2 rounded-lg bg-midnight px-2 py-1 text-[11.5px] font-semibold whitespace-nowrap text-ivory group-hover/cell:block">{`${name}, ${hourName(h)}: ${count(n)}`}</span>
                      <span className="sr-only">{n}</span>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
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
