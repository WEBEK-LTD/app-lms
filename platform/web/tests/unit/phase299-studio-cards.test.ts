import { createElement, type ComponentProps } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeAll, describe, expect, it } from "vitest";
import { AppPage } from "@/components/studio-market/app-page";
import { MarketPhones } from "@/components/studio-market/phone";
import { registerClient } from "@/lib/auth/accounts";
import { MemoryStore } from "@/lib/data/memory";
import { makeFromDemo } from "@/lib/demo/start";
import { effectivePlans } from "@/lib/entitlements";
import type { Pickable } from "@/lib/hosted/pages/pickable";
import { SHARED_CONTENT, type CoverView } from "@/lib/studio-market/catalog";
import { demoContent } from "@/lib/studio-market/demo-contents";
import { phonesFor } from "@/lib/studio-market/phones";
import type { StudioPage } from "@/lib/pages/types";
import { allNodes } from "@/lib/studio/tree";
import { studioProjectCard } from "@/lib/studio/projects";

/**
 * 299.20 A project's phone, on its card in Studio's home and on its
 * overview, is drawn as the market draws a template's: with entries of its
 * kind of app, for someone signed in. It said "[1] [2] [3]" under empty
 * circles, and Safra's two covers were drawn one over the other.
 */
const NOW = new Date("2026-12-28T10:00:00Z");
const DEMOS = ["furniture", "travel", "clothes", "food", "school", "rides", "electronics", "delivery", "car_showroom"] as const;
const store = new MemoryStore();
const drawn = new Map<string, { content: string; home: CoverView; page: StudioPage; html: string }>();

beforeAll(async () => {
  const { client } = await registerClient(store, { name: "Cards", email: "cards@studio-cards.test", whatsapp: "+201000000179", siteUrl: "", password: null }, NOW);
  const plans = await effectivePlans(store);
  for (const demo of DEMOS) {
    const { app } = await makeFromDemo(store, { clientId: client.id, plan: null, lang: "en" }, { demo, name: `Our ${demo}`, colour: "#9C2F52", logoAssetId: null, iconAssetId: null }, NOW);
    const { home } = await studioProjectCard(store, app, null, plans, NOW);
    const phones = await phonesFor([{ views: [home] }], NOW);
    drawn.set(demo, { content: home!.content, home: home!, page: home!.page, html: renderToStaticMarkup(createElement(MarketPhones, { phones } as ComponentProps<typeof MarketPhones>, createElement(AppPage, { view: home!, width: 108 }))) });
  }
}, 120_000);

describe("299.20 a project's phone", () => {
  it("shows the entries of the demo it was made from", async () => {
    for (const demo of DEMOS) {
      const { content, html } = drawn.get(demo)!;
      expect(content, demo).toBe(demo);
      expect(html.length, demo).toBeGreaterThan(2_000);
      expect(html, demo).not.toMatch(/>\[[^\]<]{1,20}\]</);
    }
    const rooms = (await demoContent("furniture", "en"))!.categories!.products!;
    expect(drawn.get("furniture")!.html).toContain(rooms[0]!.name);
  });

  it("is a signed-in person's: Safra shows their next trip, not the question for a new customer over it", () => {
    const { page, html } = drawn.get("travel")!;
    expect(html).toContain("Bali");
    const theirs = allNodes(page).filter((node) => node.visibility === "signed_out");
    expect(theirs.length).toBeGreaterThan(0);
    for (const node of theirs) expect(html, node.id).not.toContain(`data-studio-node="${node.id}"`);
    expect(html).toContain("data-studio-node=");
  });

  it("174.6 marks a code the owner's shop doesn't have as a sample, and shows the shop's own as it is", async () => {
    const page = { id: "p", slug: "home", title: {}, body: { id: "r", type: "column", children: [{ id: "c1", type: "coupon", code: "LEQAA10", coupon: { bind: "public" } }] } } as unknown as StudioPage;
    const view = { ...drawn.get("furniture")!.home, page };
    const phones = await phonesFor([{ views: [view] }], NOW);
    const coupon = { code: "OURS15", percentOff: 15, amountOff: null, minOrder: null, endsAt: null };
    const html = (own: Pickable, ownCoupons: boolean) => renderToStaticMarkup(createElement(MarketPhones, { phones, own, ownCoupons } as ComponentProps<typeof MarketPhones>, createElement(AppPage, { view })));
    const none = { items: {}, categories: {}, commerce: { flashSales: [], coupons: [], giftMessages: {} } } as unknown as Pickable;
    expect(html(none, true)).toContain("data-studio-coupon-sample");
    expect(html({ items: {}, categories: {} }, true)).toContain("data-studio-coupon-sample");
    const theirs = html({ ...none, commerce: { ...none.commerce, coupons: [coupon] } } as unknown as Pickable, true);
    expect(theirs).toContain("OURS15");
    expect(theirs).not.toContain("data-studio-coupon-sample");
  });

  it("has the shared samples where its kind has no demo of its own", async () => {
    const { client } = await registerClient(store, { name: "Blank", email: "blank@studio-cards.test", whatsapp: "+201000000178", siteUrl: "", password: null }, NOW);
    const { app } = await makeFromDemo(store, { clientId: client.id, plan: null, lang: "en" }, { demo: "furniture", name: "Blank", colour: "#9C2F52", logoAssetId: null, iconAssetId: null }, NOW);
    const card = await studioProjectCard(store, { ...app, design: null, hostedSettings: { ...app.hostedSettings, firstSteps: null } } as never, null, await effectivePlans(store), NOW);
    expect(card.home!.content).toBe(SHARED_CONTENT);
  });
});
