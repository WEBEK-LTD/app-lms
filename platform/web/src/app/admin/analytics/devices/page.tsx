import type { Metadata } from "next";
import { count, percent } from "@/lib/site-analytics/period";
import { breakdown } from "@/lib/site-analytics/report";
import { siteReport } from "../common";
import { Pair, Panel, Tile, Tiles } from "../kit";
import { GroupTable, SiteHead } from "../site";

export const metadata: Metadata = { title: "Devices, Analytics" };
export const dynamic = "force-dynamic";

/** 300 What people visit with: phones or computers, systems, browsers and how wide their screen is. */
export default async function DevicesPage({ searchParams }: PageProps<"/admin/analytics/devices">) {
  const { store, period, filters, filter, since } = await siteReport(searchParams);
  const totals = await store.siteTotals(period, filter);
  const devices = await breakdown(store, period, "device", filter);
  const systems = await breakdown(store, period, "os", filter, 60);
  const browsers = await breakdown(store, period, "browser", filter, 80);
  const screens = await breakdown(store, period, "screen", filter, 40);
  const signedIn = await breakdown(store, period, "signedIn", filter);
  const of = (key: string) => devices.find((d) => d.key === key)?.visitors ?? 0;
  return (
    <>
      <SiteHead path="/devices" period={period} filters={filters} since={since} csv="devices" text="What people visit with. Browsers inside Facebook, Instagram and WhatsApp are named as such: people there see the site inside that app." />
      <Tiles>
        <Tile label="On phones" value={percent(of("phone"), totals.visitors)} icon="smartphone" hint={`${count(of("phone"))} visitors`} />
        <Tile label="On computers" value={percent(of("computer"), totals.visitors)} icon="computer" hint={`${count(of("computer"))} visitors`} />
        <Tile label="On tablets" value={percent(of("tablet"), totals.visitors)} icon="tablet" hint={`${count(of("tablet"))} visitors`} />
        <Tile label="Had an account already" value={percent(signedIn.find((s) => s.key === "1")?.visitors ?? 0, totals.visitors)} icon="person" hint="Signed in when the visit began" />
      </Tiles>
      <Panel id="h-devices" title="Devices">
        <GroupTable by="device" rows={devices} path="/devices" period={period} filters={filters} caption="Visitors by device" first="Device" total={totals.visitors} />
      </Panel>
      <Pair>
        <Panel id="h-systems" title="Systems">
          <GroupTable by="os" rows={systems} path="/devices" period={period} filters={filters} caption="Visitors by system" first="System" total={totals.visitors} brief />
        </Panel>
        <Panel id="h-browsers" title="Browsers">
          <GroupTable by="browser" rows={browsers} path="/devices" period={period} filters={filters} caption="Visitors by browser" first="Browser" total={totals.visitors} brief />
        </Panel>
        <Panel id="h-screens" title="Screen's width" text="What a page must fit in.">
          <GroupTable by="screen" rows={screens} path="/devices" period={period} filters={filters} caption="Visitors by screen" first="Width" total={totals.visitors} brief />
        </Panel>
        <Panel id="h-signed" title="With an account or without">
          <GroupTable by="signedIn" rows={signedIn} path="/devices" period={period} filters={filters} caption="Visitors with an account" first="Visitor" total={totals.visitors} brief />
        </Panel>
      </Pair>
    </>
  );
}
