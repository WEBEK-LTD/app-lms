import type { Metadata } from "next";
import { count, percent } from "@/lib/site-analytics/period";
import { breakdown, countryName, languageName } from "@/lib/site-analytics/report";
import { siteReport } from "../common";
import { RankTable, Panel, Tile, Tiles } from "../kit";
import { FULL_COLUMNS, groupCells, GroupTable, siteHref, SiteHead } from "../site";

export const metadata: Metadata = { title: "Countries and cities, Analytics" };
export const dynamic = "force-dynamic";

/** 300 Where visitors are, and the language their browser asks for. */
export default async function PlacesPage({ searchParams }: PageProps<"/admin/analytics/places">) {
  const { store, period, filters, filter, since } = await siteReport(searchParams);
  const totals = await store.siteTotals(period, filter);
  const before = await store.siteTotals(period.before, filter);
  const countries = await breakdown(store, period, "country", filter, 300);
  const cities = await store.siteGroups(period, ["city", "country"], filter, { limit: 500 });
  const languages = await breakdown(store, period, "language", filter, 100);
  const known = countries.filter((c) => c.key);
  const top = known[0];
  const unknown = totals.visitors - known.reduce((n, c) => n + c.visitors, 0);
  const cityKnown = cities.filter((c) => c.key);
  return (
    <>
      <SiteHead path="/places" period={period} filters={filters} since={since} csv="places" text="Where visitors are and the language their browser asks for. Click one to see its visitors alone, on this page and on the others." />
      <Tiles>
        <Tile label="Countries" value={count(known.length)} icon="public" />
        <Tile label="First country" value={top ? countryName(top.key) : "–"} icon="flag" hint={top ? `${percent(top.visitors, totals.visitors)} of the visitors` : undefined} />
        <Tile label="Cities" value={count(new Set(cityKnown.map((c) => `${c.key2} ${c.key}`)).size)} icon="location_on" />
        <Tile label="Visitors" value={count(totals.visitors)} icon="group" now={totals.visitors} before={before.visits ? before.visitors : null} period={period} />
      </Tiles>
      <Panel id="h-countries" title="Countries" text={unknown > 0 ? `${count(unknown)} visitors' country isn't known.` : undefined}>
        <GroupTable by="country" rows={countries} path="/places" period={period} filters={filters} caption="Visitors by country" first="Country" total={totals.visitors} limit={100} />
      </Panel>
      <Panel id="h-cities" title="Cities" text="As the visitor's network says it: on a mobile network the city is often the operator's, not the person's.">
        <RankTable
          caption="Visitors by city"
          first="City"
          unit="Visitors"
          columns={FULL_COLUMNS.slice(0, -1)}
          total={totals.visitors}
          limit={100}
          empty="No city is known yet. Our server has to pass the visitor's address on to Netlify first: one line in its proxy file (README, “The visitor's country and city”)."
          rows={cityKnown.map((c) => ({ key: `${c.key2}-${c.key}`, name: c.key, note: countryName(c.key2), value: c.visitors, cells: groupCells(c), href: siteHref("/places", period, { ...filters, city: c.key!, ...(c.key2 ? { country: c.key2 } : {}) }) }))}
        />
      </Panel>
      <Panel id="h-languages" title="Browser's language" text="The language people have their phone in, whichever language they read the site in. A language high on this list that we don't write is one worth thinking about.">
        <GroupTable by="language" rows={languages} path="/places" period={period} filters={filters} caption="Visitors by language" first="Language" total={totals.visitors} limit={60} />
        {languages[0]?.key ? <p className="m-0 text-[13px] text-muted">{`Most: ${languageName(languages[0].key)}.`}</p> : null}
      </Panel>
    </>
  );
}
