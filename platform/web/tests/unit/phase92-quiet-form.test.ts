import { beforeEach, describe, expect, it, vi } from "vitest";
import { registerClient } from "@/lib/auth/accounts";
import { MemoryStore } from "@/lib/data/memory";
import type { AnnouncementKind } from "@/lib/data/types";
import { clearPlatformSettingsCache } from "@/lib/settings/platform";
import { NOW } from "./helpers";

/**
 * 92.13 Admin › Announcements, rendered as the server renders it: while there
 * are agencies whose clients we don't contact, the form says beside the kinds
 * that an announcement or an offer doesn't reach their clients, and for how
 * many agencies, so the team isn't surprised.
 */
const state = { store: new MemoryStore() };

vi.mock("@/lib/data", () => ({ getStore: async () => state.store }));
vi.mock("@/lib/auth/session", async (importOriginal) => {
  const real = await importOriginal<typeof import("@/lib/auth/session")>();
  return { ...real, requireAdmin: async () => ({ id: "staff", email: "owner@yallapp.test", name: "Owner", adminRole: "owner" }) };
});
vi.mock("next/navigation", async (importOriginal) => ({ ...(await importOriginal<typeof import("next/navigation")>()), usePathname: () => "/admin/announcements/new" }));

const { default: NewPage } = await import("@/app/admin/announcements/new/page");
const { default: AnnouncementPage } = await import("@/app/admin/announcements/[id]/page");
const { renderToReadableStream } = await import("react-dom/server");

const html = async (element: React.ReactNode) => {
  const stream = await renderToReadableStream(element);
  await stream.allReady;
  return new Response(stream).text();
};
/** The line about them, as it reads; null when the form has none. */
const line = (page: string) => /<span[^>]*data-quiet-agencies[^>]*>(.*?)<\/span>/s.exec(page)?.[1]?.replace(/<!-- -->/g, "").replace(/&#x27;/g, "'") ?? null;

describe("92.13 the announcement form while some agencies' clients aren't contacted", () => {
  beforeEach(() => {
    state.store = new MemoryStore();
    clearPlatformSettingsCache();
  });

  const agency = async (email: string, noContact: boolean) => {
    const { client } = await registerClient(state.store, { name: email, email, whatsapp: "+201001234567", siteUrl: "", password: null }, NOW);
    return (await state.store.createAgency({ clientId: client.id, name: email, status: "active", tier: "tier_1", discountBp: null, noContact }, NOW))!;
  };
  const published = (kind: AnnouncementKind) =>
    state.store.createAnnouncement({
      id: "a0000000-0000-4000-8000-000000009213",
      title: "News",
      body: "Text.",
      severity: "info",
      showAsBanner: false,
      titleAr: null,
      bodyAr: null,
      titleTr: null,
      bodyTr: null,
      linkUrl: null,
      linkLabel: null,
      audience: { kind: "all" },
      startsAt: NOW,
      endsAt: null,
      createdBy: "team@yallapp.test",
      createdAt: NOW,
      updatedAt: NOW,
      emailedAt: null,
      emailedCount: 0,
      kind,
    });
  const saved = () => AnnouncementPage({ params: Promise.resolve({ id: "a0000000-0000-4000-8000-000000009213" }), searchParams: Promise.resolve({}) } as never);

  it("says how many agencies' clients get only an update or maintenance, on a new one and on a saved one", async () => {
    await agency("nile@a.test", true);
    await agency("open@a.test", false);
    await published("announcement");
    const one = "Clients of 1 agency we don't contact get only an Update or Maintenance, not an Announcement or Offer.";
    expect(line(await html(await NewPage()))).toBe(one);
    expect(line(await html(await saved()))).toBe(one);
    await agency("delta@a.test", true);
    expect(line(await html(await NewPage()))).toBe("Clients of 2 agencies we don't contact get only an Update or Maintenance, not an Announcement or Offer.");
  });

  it("says nothing while every agency's clients are contacted", async () => {
    await agency("open@a.test", false);
    await published("announcement");
    for (const page of [await html(await NewPage()), await html(await saved())]) {
      expect(page).toContain("The label clients see on it in the dashboard");
      expect(line(page)).toBeNull();
    }
  });
});
