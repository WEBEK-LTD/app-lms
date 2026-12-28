import type { Metadata } from "next";
import { EmptyRow } from "@/app/admin/kit";
import { count, percent } from "@/lib/site-analytics/period";
import { breakdown } from "@/lib/site-analytics/report";
import { CHANNEL_NAMES, type Channel } from "@/lib/site-analytics/types";
import { siteReport } from "../common";
import { Pair, Panel, RankTable, Tile, Tiles } from "../kit";
import { FULL_COLUMNS, groupCells, GroupTable, siteHref, SiteHead } from "../site";

export const metadata: Metadata = { title: "Sources and campaigns, Analytics" };
export const dynamic = "force-dynamic";

/** 300 What brought visitors: the channels, each site and app, campaigns down to the ad, and which of them make accounts. */
export default async function SourcesPage({ searchParams }: PageProps<"/admin/analytics/sources">) {
  const { store, period, filters, filter, since } = await siteReport(searchParams);
  const totals = await store.siteTotals(period, filter);
  const channels = await breakdown(store, period, "channel", filter);
  const sources = await store.siteGroups(period, ["source", "channel"], filter, { limit: 500 });
  const campaigns = (await store.siteGroups(period, ["campaign", "source"], filter, { limit: 500 })).filter((c) => c.key);
  const contents = (await store.siteGroups(period, ["content", "campaign"], filter, { limit: 300 })).filter((c) => c.key);
  const terms = (await store.siteGroups(period, ["term"], filter, { limit: 300 })).filter((c) => c.key);
  const media = (await store.siteGroups(period, ["medium"], filter, { limit: 100 })).filter((c) => c.key);
  const referrers = (await store.siteGroups(period, ["referrer"], filter, { limit: 500 })).filter((c) => c.key);
  const entries = await store.siteGroups(period, ["entryPath"], filter, { limit: 200 });
  const share = (channel: Channel) => channels.find((c) => c.key === channel)?.visitors ?? 0;
  const bestAccounts = [...sources].filter((s) => s.signUps).sort((a, b) => b.signUps - a.signUps)[0];
  const columns = FULL_COLUMNS.slice(0, -1);
  return (
    <>
      <SiteHead path="/sources" period={period} filters={filters} since={since} csv="sources" text="What brought visitors to the site, and which of it makes accounts." />
      <Tiles>
        <Tile label="From search" value={percent(share("search"), totals.visitors)} icon="search" hint={`${count(share("search"))} visitors`} />
        <Tile label="From social networks" value={percent(share("social"), totals.visitors)} icon="group" hint={`${count(share("social"))} visitors`} />
        <Tile label="From ads" value={percent(share("ads"), totals.visitors)} icon="campaign" hint={`${count(share("ads"))} visitors`} />
        <Tile label="Most accounts from" value={bestAccounts?.key ?? "–"} icon="person_add" hint={bestAccounts ? `${count(bestAccounts.signUps)} accounts` : "No account from a visit yet"} />
      </Tiles>
      <Panel id="h-channels" title="Channels">
        <GroupTable by="channel" rows={channels} path="/sources" period={period} filters={filters} caption="Visitors by channel" first="Came through" total={totals.visitors} />
      </Panel>
      <Panel id="h-sources" title="Sources" text="Each search engine, network, website and app by its name.">
        <RankTable
          caption="Visitors by source"
          first="Source"
          unit="Visitors"
          columns={columns}
          total={totals.visitors}
          limit={100}
          empty="No visits here yet."
          rows={sources.map((s) => ({ key: `${s.key}-${s.key2}`, name: s.key, note: CHANNEL_NAMES[s.key2 as Channel], value: s.visitors, cells: groupCells(s), href: siteHref("/sources", period, { ...filters, source: s.key ?? "-" }) }))}
        />
      </Panel>
      <Panel id="h-campaigns" title="Campaigns" text="From the names in an ad's or a link's address (utm_campaign, utm_source…). Name a link that way before you post it, and it shows here.">
        {campaigns.length ? (
          <RankTable
            caption="Visitors by campaign"
            first="Campaign"
            unit="Visitors"
            columns={columns}
            total={totals.visitors}
            limit={100}
            empty=""
            rows={campaigns.map((c) => ({ key: `${c.key}-${c.key2}`, name: c.key, note: c.key2, value: c.visitors, cells: groupCells(c), href: siteHref("/sources", period, { ...filters, campaign: c.key! }) }))}
          />
        ) : (
          <EmptyRow icon="campaign">No visit from a named campaign in this period. A link such as yallapp.com.tr/pricing?utm_source=facebook&utm_campaign=new-year would show here as &quot;new-year&quot;.</EmptyRow>
        )}
      </Panel>
      {contents.length || terms.length || media.length ? (
        <Pair>
          {contents.length ? (
            <Panel id="h-contents" title="Ads and links" text="utm_content: which ad of the campaign.">
              <RankTable caption="Visitors by ad" first="Ad or link" unit="Visitors" columns={["Accounts"]} total={totals.visitors} empty="" rows={contents.map((c) => ({ key: `${c.key}-${c.key2}`, name: c.key, note: c.key2, value: c.visitors, cells: [count(c.signUps)] }))} />
            </Panel>
          ) : null}
          {terms.length ? (
            <Panel id="h-terms" title="Search words of the ads" text="utm_term. Google doesn't say the words of its ordinary results: those are in Search Console.">
              <RankTable caption="Visitors by words" first="Words" unit="Visitors" columns={["Accounts"]} total={totals.visitors} empty="" rows={terms.map((c) => ({ key: c.key!, name: c.key, value: c.visitors, cells: [count(c.signUps)] }))} />
            </Panel>
          ) : null}
          {media.length ? (
            <Panel id="h-media" title="Kind of link" text="utm_medium.">
              <RankTable caption="Visitors by medium" first="Medium" unit="Visitors" columns={["Accounts"]} total={totals.visitors} empty="" rows={media.map((c) => ({ key: c.key!, name: c.key, value: c.visitors, cells: [count(c.signUps)] }))} />
            </Panel>
          ) : null}
        </Pair>
      ) : null}
      <Pair>
        <Panel id="h-referrers" title="Websites with a link to us">
          <RankTable caption="Visitors by website" first="Website" unit="Visitors" columns={["Accounts"]} total={totals.visitors} empty="No website sent anyone in this period." rows={referrers.map((c) => ({ key: c.key!, name: c.key, value: c.visitors, cells: [count(c.signUps)] }))} />
        </Panel>
        <Panel id="h-entries" title="The first page they saw">
          <RankTable caption="Visitors by first page" first="Page" unit="Visitors" columns={["One page", "Accounts"]} total={totals.visitors} empty="No visits here yet." rows={entries.map((c) => ({ key: c.key ?? "-", name: c.key, value: c.visitors, cells: [percent(c.bounces, c.visits), count(c.signUps)], href: siteHref("/sources", period, { ...filters, page: c.key! }) }))} />
        </Panel>
      </Pair>
    </>
  );
}
