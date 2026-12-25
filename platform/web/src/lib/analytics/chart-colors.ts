/**
 * The two lines of a chart (components/analytics-charts.tsx): this period and
 * the one before it, in the theme's own colours (globals.css). 295.16 In a
 * file of their own: the pages that choose them are the server's, which can't
 * read a value out of a "use client" file, and the lines had no colour at all.
 */
export const SERIES_COLORS = { current: "var(--chart-now)", previous: "var(--chart-before)" } as const;
