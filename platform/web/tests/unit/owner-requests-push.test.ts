import { beforeEach, describe, expect, it, vi } from "vitest";
import type { OwnerPushMessage } from "@/lib/owner/push";

const sent: OwnerPushMessage[] = [];
vi.mock("@/lib/owner/push-env", () => ({
  pushOwnerSafely: async (push: (d: unknown) => Promise<unknown>, store: unknown) => {
    const { NOW } = await import("./helpers");
    await push({ store, now: NOW, account: null, capture: async (p: { message: OwnerPushMessage }) => void sent.push(p.message) });
  },
}));

import { pushRental, tellRequest } from "@/lib/owner/requests-push";
import { formatDate } from "@/i18n/format";
import { showroomSettingsOf } from "@/lib/showroom/settings";
import { NOW } from "./helpers";
import { phoneWith, world } from "./owner-content-kit";

/** 315 A push for what a customer sends, which opens the entry in Yallapp Business. */

const contact = { name: "Omar", phone: "+201001234567", email: null };
const vehicle = { make: "Kia", model: "Rio", year: 2024, photo: null };

beforeEach(() => void (sent.length = 0));

async function shop(language: "en" | "ar") {
  const phone = await phoneWith({ appType: "car_showroom", connector: { kind: "showroom" }, appName: "Nile Cars" }, language);
  await phone.call("PUT", "me/push-token", { body: { token: "phone-token-1" } });
  return phone;
}

describe("315 a push for a customer's request", () => {
  it("names what was asked and opens it", async () => {
    const phone = await shop("en");
    const d = (await world.store.createShowroomTestDrive({ appId: phone.app.id, vehicleId: 1, userId: null, status: "requested", startsAt: NOW, minutes: 30, contact, note: null, vehicle, reply: null, lang: "en", createdAt: NOW } as never, () => null)) as unknown as { testDrive: never };
    await tellRequest(world.store, phone.app, { testDrive: d.testDrive });
    expect(sent[0]).toMatchObject({ title: "Test drive asked for", data: { type: "owner", kind: "new_booking", app_id: phone.app.id, content_kind: "test-drives", content_id: "1" } });
    expect(sent[0]!.body).toContain("Nile Cars: Omar, Kia Rio 2024");
    // The address it opens is there.
    expect((await phone.call("GET", `apps/${phone.app.id}/content/test-drives/items/1`)).status).toBe(200);
    await tellRequest(world.store, phone.app, { showroomInquiry: { id: 4, contact, message: "Is it free?", vehicle: null } as never });
    await pushRental(world.store, phone.app, { id: 9, contact, vehicle, reference: "R-1" } as never);
    expect(sent.slice(1).map((m) => [m.data.content_kind, m.data.content_id, m.data.kind])).toEqual([["showroom-inquiries", "4", "new_message"], ["rentals", "9", "new_booking"]]);
  });

  it("says when in the shop's own time, and which class", async () => {
    const phone = await shop("en");
    const { timeZone } = showroomSettingsOf(null, phone.app);
    const startsAt = new Date("2026-03-04T20:30:00Z");
    expect(timeZone).not.toBe("UTC");
    await tellRequest(world.store, phone.app, { testDrive: { id: 1, contact, vehicle, startsAt } as never });
    expect(sent[0]!.body).toContain(formatDate("en", startsAt, { hour: "2-digit", minute: "2-digit", timeZone }));
    await tellRequest(world.store, phone.app, { session: { id: 3, serviceName: "Morning yoga", startAt: startsAt } as never, name: "Omar", timeZone: "Asia/Dubai" });
    expect(sent[1]!.body).toContain("Morning yoga");
    expect(sent[1]!.body).toContain(formatDate("en", startsAt, { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Dubai" }));
  });

  it("sends nothing for a demo app", async () => {
    const phone = await shop("ar");
    await tellRequest(world.store, { ...phone.app, demo: true }, { tradeIn: { id: 1, name: "Omar", model: "X", storage: "1" } as never });
    expect(sent).toEqual([]);
    await tellRequest(world.store, phone.app, { tradeIn: { id: 1, name: "Omar", model: "X", storage: "1" } as never });
    expect(sent[0]!.title).toMatch(/[\u0600-\u06ff]/);
  });
});
