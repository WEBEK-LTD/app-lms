import { addMembershipCreditsAction, cancelClassSessionAction, cancelMembershipAction, deleteClassTemplateAction, giveMembershipAction, saveClassTemplateAction, saveMembershipPlanAction, saveMembershipRulesAction } from "@/app/actions/classes";
import { freezeMembershipAction, memberCheckInAction, unfreezeMembershipAction } from "@/app/actions/members";
import { addDays } from "../../../analytics/days";
import { CLASS_WEEKS } from "../../../bookings/classes";
import { memberStatus, type MemberCheckInAnswer } from "../../../bookings/door";
import { freezeOf, gymDayOf } from "../../../bookings/freeze";
import { creditsText, MEMBERSHIP_PERIODS, PERIOD_LABELS } from "../../../bookings/memberships";
import { localToUtc, utcToLocal } from "../../../bookings/time";
import { centsToDecimal } from "../../../catalog/money";
import { orderNumber } from "../../../catalog/settings";
import type { ClassBooking, ClassSession, HostedUser, Membership } from "../../../data/types";
import type { OwnerContext } from "../../http";
import { count, day, fact, field, idOf, joined, person, price, saves } from "../build";
import type { Collection, Content, Runs, Tone } from "../types";
import { hasClasses, isGym } from "./book-services";
import { kind, plain, setupOf, WEEK, weekday, when, words } from "./book-shared";

/** 315 Group classes and memberships: the weekly timetable, the coming classes with who booked, plans and members, as Dashboard › Timetable, Membership plans and Members have them. */

const zoneOf = (c: Content) => setupOf(c).rules.timezone;

export const timetable: Collection = {
  id: "timetable",
  icon: "schedule",
  group: "content",
  permission: "bookings",
  has: hasClasses,
  label: (c) => c.t("bookings.timetable"),
  addLabel: (c) => c.t("bookings.addClass"),
  empty: (c) => c.t("phoneBook.noTimetable"),
  filters: (c) => [...WEEK.map((d) => ({ value: String(d), label: weekday(c, d) })), { value: "paused", label: c.t("bookings.paused") }],
  list: async (c) => {
    const setup = setupOf(c);
    const service = new Map(setup.services.map((s) => [s.id, s]));
    const coach = new Map(setup.staff.map((s) => [s.id, s.name]));
    return [...setup.classTemplates]
      .sort((a, b) => WEEK.indexOf(a.weekday) - WEEK.indexOf(b.weekday) || a.time.localeCompare(b.time))
      .map((x) => ({
        id: String(x.id),
        title: service.get(x.serviceId)?.name ?? c.t("bookings.removedClass"),
        subtitle: `${weekday(c, x.weekday)} ${x.time}`,
        image: c.asset(service.get(x.serviceId)?.imageAssetId),
        status: x.active ? null : { label: c.t("bookings.paused"), tone: "warn" as const },
        meta: [c.t("bookings.classLine", { coach: coach.get(x.staffId) ?? c.t("bookings.noCoach"), minutes: x.durationMinutes, spots: x.capacity })],
        filters: [String(x.weekday), ...(x.active ? [] : ["paused"])],
      }));
  },
  detail: async (c, id) => {
    const setup = setupOf(c);
    const x = setup.classTemplates.find((t) => t.id === idOf(id));
    if (!x) return null;
    const service = setup.services.find((s) => s.id === x.serviceId);
    const coming = (await c.store.listClassSessions({ appId: c.app.id, startFrom: c.now })).filter((s) => s.templateId === x.id);
    return {
      title: service?.name ?? c.t("bookings.removedClass"),
      subtitle: `${weekday(c, x.weekday)} ${x.time}`,
      images: [c.asset(service?.imageAssetId)],
      status: x.active ? { label: c.t("bookings.onTimetable"), tone: "good" } : { label: c.t("bookings.paused"), tone: "warn" },
      sections: [
        {
          title: null,
          facts: [
            fact(c.t("bookings.coach"), setup.staff.find((s) => s.id === x.staffId)?.name ?? c.t("bookings.noCoach")),
            fact(c.t("bookings.day"), weekday(c, x.weekday)),
            fact(c.t("bookings.startsAt"), x.time),
            fact(c.t("bookings.length"), count(c, x.durationMinutes)),
            fact(c.t("bookings.spots"), count(c, x.capacity)),
          ],
        },
        { title: c.t("phoneBook.coming"), lines: coming.map((s) => ({ title: when(c, s.startAt, zoneOf(c)), detail: s.staffName, amount: sessionStatus(c, s).label })) },
      ],
      deleteText: c.t("phoneBook.takeOffText"),
    };
  },
  form: async (c, id) => {
    const setup = setupOf(c);
    const x = id === null ? null : (setup.classTemplates.find((t) => t.id === idOf(id)) ?? undefined);
    if (x === undefined) return null;
    const first = setup.services[0];
    const coaches = setup.staff.filter((s) => s.active || s.id === x?.staffId);
    const ready = setup.services.length > 0 && coaches.length > 0;
    return {
      values: x
        ? { serviceId: String(x.serviceId), staffId: String(x.staffId), weekday: String(x.weekday), time: x.time, duration: String(x.durationMinutes), capacity: String(x.capacity), active: x.active ? "on" : "" }
        : { serviceId: first ? String(first.id) : "", staffId: "", weekday: "1", time: "18:00", duration: String(first?.durationMinutes ?? 60), capacity: "12", active: "on" },
      fields: [
        field.select("serviceId", c.t("bookings.class"), [{ value: "", label: c.t("bookings.chooseClass") }, ...setup.services.map((s) => ({ value: String(s.id), label: s.name }))], { required: true, ...(ready ? {} : { hint: words(c, "bookings.firstAdd", kind(c)) }) }),
        field.select("staffId", c.t("bookings.coach"), [{ value: "", label: c.t("bookings.chooseCoach") }, ...coaches.map((s) => ({ value: String(s.id), label: s.name }))], { required: true }),
        field.select("weekday", c.t("bookings.day"), WEEK.map((d) => ({ value: String(d), label: weekday(c, d) })), { required: true }),
        field.time("time", c.t("bookings.startsAt"), { required: true }),
        field.whole("duration", c.t("bookings.length"), { required: true }),
        field.whole("capacity", c.t("bookings.spots"), { required: true }),
        field.switch("active", c.t("bookings.onTimetable")),
      ],
    };
  },
  save: { action: saves(saveClassTemplateAction) },
  remove: { action: deleteClassTemplateAction },
};

const sessionStatus = (c: Content, s: ClassSession): { label: string; tone: Tone } =>
  s.status === "cancelled" ? { label: c.t("events.cancelled"), tone: "neutral" } : { label: c.t("bookings.bookedOf", { booked: s.bookedCount, capacity: s.capacity }), tone: s.bookedCount >= s.capacity ? "warn" : "good" };

/** The start of each of the weeks the app shows, on the business's clock. */
const weekStart = (c: Content, week: number) => localToUtc(addDays(utcToLocal(c.now, zoneOf(c)).date, week * 7), "00:00", zoneOf(c));

export const comingClasses: Collection = {
  id: "classes",
  icon: "event",
  group: "requests",
  permission: "bookings",
  has: hasClasses,
  label: (c) => c.t("phoneBook.coming"),
  empty: (c) => c.t("phoneBook.noComing"),
  filters: (c) =>
    Array.from({ length: CLASS_WEEKS }, (_, i) => ({ value: `week${i}`, label: i === 0 ? c.t("bookings.coming7") : c.t("bookings.weekOf", { date: when(c, localToUtc(addDays(utcToLocal(c.now, zoneOf(c)).date, i * 7), "12:00", zoneOf(c)), zoneOf(c)).split(/[,،] (?=\d\d:)/)[0]! }) })),
  list: async (c) => {
    const zone = zoneOf(c);
    const image = new Map(setupOf(c).services.map((s) => [s.id, s.imageAssetId]));
    const starts = Array.from({ length: CLASS_WEEKS + 1 }, (_, i) => weekStart(c, i).getTime());
    const sessions = await c.store.listClassSessions({ appId: c.app.id, startFrom: c.now, startBefore: new Date(starts[CLASS_WEEKS]!) });
    return sessions.map((s) => ({
      id: String(s.id),
      title: s.serviceName,
      subtitle: when(c, s.startAt, zone),
      image: c.asset(image.get(s.serviceId)),
      status: sessionStatus(c, s),
      meta: [c.t("bookings.withCoach", { name: s.staffName })],
      filters: [`week${starts.findLastIndex((at) => at <= s.startAt.getTime())}`],
    }));
  },
  detail: async (c, id) => {
    const s = idOf(id) ? await c.store.getClassSession(c.app.id, idOf(id)!) : null;
    if (!s) return null;
    const zone = zoneOf(c);
    const people = await c.store.listClassBookings({ appId: c.app.id, sessionIds: [s.id], status: "booked" });
    return {
      title: s.serviceName,
      subtitle: when(c, s.startAt, zone),
      images: [c.asset(setupOf(c).services.find((x) => x.id === s.serviceId)?.imageAssetId)],
      status: sessionStatus(c, s),
      sections: [
        {
          title: null,
          facts: [
            fact(c.t("bookings.coach"), s.staffName),
            fact(c.t("events.starts"), when(c, s.startAt, zone)),
            fact(c.t("events.ends"), when(c, s.endAt, zone)),
            fact(c.t("bookings.spots"), count(c, s.capacity)),
            fact(c.t("bookings.statBooked"), count(c, s.bookedCount)),
          ],
        },
        people.length
          ? { title: words(c, "bookings.whosComing", { count: people.length, name: s.serviceName }), lines: people.map((b) => ({ title: b.customerName, detail: joined(c, [b.customerPhone, b.customerEmail]) })) }
          : { title: c.t("phoneBook.whoBooked"), text: c.t("phoneBook.nobodyBooked") },
      ],
      children: [{ collection: "class-bookings", label: c.t("phoneBook.whoBooked"), count: people.length }],
      actions: s.status !== "cancelled" && s.startAt > c.now ? [{ id: "cancel", label: words(c, "bookings.cancelClass", { name: s.serviceName, when: "" }), tone: "danger", confirm: c.t("phoneBook.cancelClassText") }] : [],
    };
  },
  acts: { cancel: { action: cancelClassSessionAction } },
};

const bookingsOf = async (c: Content): Promise<ClassBooking[]> => (idOf(c.parent) ? c.store.listClassBookings({ appId: c.app.id, sessionIds: [idOf(c.parent)!], status: "booked" }) : []);

/** Who has a spot in a class, each with their phone and email to touch. */
export const classBookings: Collection = {
  id: "class-bookings",
  icon: "person",
  group: "requests",
  permission: "bookings",
  parent: "classes",
  has: hasClasses,
  label: (c) => c.t("phoneBook.whoBooked"),
  empty: (c) => c.t("phoneBook.nobodyBooked"),
  list: async (c) => (await bookingsOf(c)).map((b) => ({ id: String(b.id), title: b.customerName, subtitle: joined(c, [b.customerPhone, b.customerEmail]), meta: [when(c, b.createdAt, zoneOf(c))] })),
  detail: async (c, id) => {
    const b = (await bookingsOf(c)).find((x) => x.id === idOf(id));
    if (!b) return null;
    const [session, membership] = await Promise.all([c.store.getClassSession(c.app.id, b.sessionId), b.membershipId !== null ? c.store.getMembership(c.app.id, b.membershipId) : null]);
    return {
      title: b.customerName,
      subtitle: session && joined(c, [session.serviceName, when(c, session.startAt, zoneOf(c))]),
      sections: [
        { title: null, facts: [...person(c, { name: b.customerName, phone: b.customerPhone, email: b.customerEmail }, c.t("common.name")), fact(c.t("phoneBook.bookedOn"), when(c, b.createdAt, zoneOf(c))), fact(c.t("bookings.plan"), membership?.planName)] },
      ],
    };
  },
};

export const plans: Collection = {
  id: "membership-plans",
  icon: "card_membership",
  group: "content",
  permission: "bookings",
  has: hasClasses,
  label: (c) => c.t("bookings.plansTitle"),
  addLabel: (c) => c.t("bookings.addPlan"),
  empty: (c) => c.t("phoneBook.noPlans"),
  filters: (c) => [
    { value: "on", label: c.t("bookings.onSale") },
    { value: "off", label: c.t("bookings.notOnSale") },
  ],
  list: async (c) => {
    const setup = setupOf(c);
    return setup.membershipPlans.map((p) => ({
      id: String(p.id),
      title: p.name,
      subtitle: price(c, p.priceCents, setup.rules.currency),
      status: p.active ? { label: c.t("bookings.onSale"), tone: "good" as const } : { label: c.t("bookings.notOnSale"), tone: "warn" as const },
      meta: [c.k(PERIOD_LABELS[p.period]), c.k(creditsText(p.credits))],
      filters: [p.active ? "on" : "off"],
      words: [p.description],
    }));
  },
  // Taken off sale, never deleted, so memberships keep their plan.
  detail: async (c, id) => {
    const setup = setupOf(c);
    const p = setup.membershipPlans.find((x) => x.id === idOf(id));
    if (!p) return null;
    return {
      title: p.name,
      subtitle: price(c, p.priceCents, setup.rules.currency),
      status: p.active ? { label: c.t("bookings.onSale"), tone: "good" } : { label: c.t("bookings.notOnSale"), tone: "warn" },
      sections: [
        { title: null, facts: [fact(c.t("common.price"), price(c, p.priceCents, setup.rules.currency)), fact(c.t("bookings.lasts"), c.k(PERIOD_LABELS[p.period])), fact(c.t("bookings.classesIncluded"), c.k(creditsText(p.credits)))] },
        { title: c.t("common.description"), text: p.description },
      ],
    };
  },
  form: async (c, id) => {
    const setup = setupOf(c);
    const p = id === null ? null : (setup.membershipPlans.find((x) => x.id === idOf(id)) ?? undefined);
    if (p === undefined) return null;
    return {
      values: { name: p?.name ?? "", price: p ? centsToDecimal(p.priceCents) : "", period: p?.period ?? "month", credits: p?.credits ? String(p.credits) : "", description: p?.description ?? "", active: !p || p.active ? "on" : "" },
      fields: [
        field.text("name", c.t("bookings.planName"), { required: true, max: 80 }),
        field.money("price", c.t("common.price"), { unit: setup.rules.currency, required: true }),
        field.select("period", c.t("bookings.lasts"), MEMBERSHIP_PERIODS.map((value) => ({ value, label: c.k(PERIOD_LABELS[value]) }))),
        field.whole("credits", c.t("bookings.classesIncluded"), { hint: c.t("bookings.unlimitedHint") }),
        field.long("description", c.t("bookings.descriptionOptional"), { max: 500 }),
        field.switch("active", c.t("bookings.onSale"), { hint: c.t("bookings.plansText") }),
      ],
    };
  },
  save: { action: saves(saveMembershipPlanAction) },
};

const STATUSES = ["active", "frozen", "expired", "cancelled"] as const;
const LABELS = { active: "bookings.statusActive", frozen: "freeze.frozen", expired: "bookings.statusEnded", cancelled: "events.cancelled" } as const;
const TONES: Record<(typeof STATUSES)[number], Tone> = { active: "good", frozen: "info", expired: "neutral", cancelled: "bad" };
const current = (m: Membership, now: Date) => ["active", "frozen"].includes(memberStatus(m, now));

/** "Frozen until …", or that it will be, as the Members page says it. */
function freezeLine(c: Content, m: Membership): string | null {
  const freeze = freezeOf(m, c.now);
  if (!freeze) return null;
  const date = (at: Date) => localDay(c, at);
  if (freeze.now) return freeze.until ? c.t("freeze.frozenUntil", { date: date(freeze.until) }) : c.t("freeze.frozenSince", { date: date(freeze.from) });
  return joined(c, [c.t("freeze.freezesOn", { date: date(freeze.from) }), freeze.until && c.t("freeze.backOn", { date: date(freeze.until) })]);
}
/** A day on the business's calendar. */
const localDay = (c: Content, at: Date) => day(c, `${utcToLocal(at, zoneOf(c)).date}T12:00:00Z`)!;

/** What the Check-in page says for each answer of the door. */
function doorSays(owner: OwnerContext, timeZone: string, { outcome, member: m }: MemberCheckInAnswer): string {
  const c = { lang: owner.lang } as Content;
  const local = (at: Date) => utcToLocal(at, timeZone);
  const date = (at: Date) => day(c, `${local(at).date}T12:00:00Z`)!;
  switch (outcome) {
    case "admitted":
      return owner.t("door.admitted");
    case "already_in":
      return m?.checkedInAt ? owner.t("door.alreadyInAt", { time: local(m.checkedInAt).time }) : owner.t("door.alreadyIn");
    case "expired":
      return m?.endsAt ? owner.t("door.expiredOn", { date: date(m.endsAt) }) : owner.t("door.expired");
    case "frozen":
      return m?.frozenUntil ? owner.t("door.frozenUntil", { date: date(m.frozenUntil) }) : owner.t("door.frozen");
    default:
      return owner.t(({ cancelled: "door.cancelled", not_started: "door.notStarted", no_credits: "door.noCredits", forged: "door.forged", not_found: "door.notFound", not_a_code: "door.notACode" } as const)[outcome]);
  }
}

const letIn: Runs = async (data, owner) => {
  const { answer } = await memberCheckInAction({}, data);
  return answer ? { ok: answer.outcome === "admitted", message: doorSays(owner, String(data.get("zone")), answer) } : undefined;
};

export const members: Collection = {
  id: "members",
  icon: "card_membership",
  group: "requests",
  permission: "bookings",
  has: hasClasses,
  label: (c) => c.t("bookings.members"),
  addLabel: (c) => c.t("bookings.addMembership"),
  empty: (c) => c.t("bookings.noMemberships"),
  filters: (c) => STATUSES.map((value) => ({ value, label: c.t(LABELS[value]) })),
  searches: true,
  pages: async (c, q) => {
    const all = await c.store.listMemberships({ appId: c.app.id, limit: 20_000 });
    const found = q.search ? new Set((await c.store.listHostedUsers({ appId: c.app.id, query: q.search, offset: 0, limit: 200 })).items.map((u) => u.id)) : null;
    const text = q.search?.toLowerCase() ?? "";
    // The ones that count now first, then the rest, newest first.
    const rows = all
      .filter((m) => (!q.filter || memberStatus(m, c.now) === q.filter) && (!found || found.has(m.userId) || m.planName.toLowerCase().includes(text)))
      .sort((a, b) => Number(!current(a, c.now)) - Number(!current(b, c.now)));
    const shown = rows.slice((q.page - 1) * q.perPage, q.page * q.perPage);
    const users = new Map<number, HostedUser | null>(await Promise.all([...new Set(shown.map((m) => m.userId))].map(async (id) => [id, await c.store.getHostedUser(c.app.id, id)] as const)));
    return {
      total: rows.length,
      rows: shown.map((m) => {
        const status = memberStatus(m, c.now);
        return {
          id: String(m.id),
          title: users.get(m.userId)?.name ?? c.t("bookings.deletedAccount"),
          subtitle: joined(c, [m.planName, users.get(m.userId)?.phone ?? users.get(m.userId)?.email]),
          status: { label: c.t(LABELS[status]), tone: TONES[status] },
          meta: [
            m.endsAt ? c.t("bookings.until", { date: localDay(c, m.endsAt) }) : c.t("bookings.noEnd"),
            m.creditsLeft === null ? c.t("bookings.unlimited") : c.t("bookings.classesLeft", { count: m.creditsLeft }),
            freezeLine(c, m),
          ],
        };
      }),
    };
  },
  // Only to find a membership just added.
  list: async (c) => (await c.store.listMemberships({ appId: c.app.id, limit: 50 })).map((m) => ({ id: String(m.id), title: m.planName })),
  detail: async (c, id) => {
    const m = idOf(id) ? await c.store.getMembership(c.app.id, idOf(id)!) : null;
    if (!m) return null;
    const [user, booked, visits] = await Promise.all([
      c.store.getHostedUser(c.app.id, m.userId),
      c.store.listClassBookings({ appId: c.app.id, userId: m.userId, status: "booked" }),
      isGym(c.app) ? c.store.listMemberCheckIns(c.app.id, gymDayOf(c.app, c.now)) : [],
    ]);
    const sessions = (await Promise.all([...booked].sort((a, b) => b.id - a.id).slice(0, 100).map((b) => c.store.getClassSession(c.app.id, b.sessionId))))
      .filter((s): s is ClassSession => s !== null)
      .sort((a, b) => b.startAt.getTime() - a.startAt.getTime());
    const visit = visits.find((v) => v.userId === m.userId);
    const status = memberStatus(m, c.now);
    const freeze = freezeOf(m, c.now);
    const name = user?.name ?? c.t("bookings.deletedAccount");
    const zone = zoneOf(c);
    return {
      title: name,
      subtitle: m.planName,
      status: { label: c.t(LABELS[status]), tone: TONES[status] },
      sections: [
        { title: null, facts: [...person(c, { name, phone: user?.phone, email: user?.email }, c.t("common.name"))] },
        {
          title: c.t("bookings.plan"),
          facts: [
            fact(c.t("bookings.plan"), m.planName),
            fact(c.t("bookings.lasts"), c.k(PERIOD_LABELS[m.period])),
            fact(c.t("phoneBook.classesLeft"), m.creditsLeft === null ? c.t("bookings.unlimited") : count(c, m.creditsLeft)),
            fact(c.t("phoneBook.startsOn"), localDay(c, m.startsAt)),
            fact(c.t("donations.endsOn"), m.endsAt ? localDay(c, m.endsAt) : c.t("bookings.noEnd")),
            fact(c.t("phoneBook.howGot"), joined(c, [c.t(m.orderId ? "bookings.boughtInApp" : "bookings.addedHere"), m.orderId !== null && c.t("events.orderN", { number: orderNumber({ id: m.orderId }) })])),
            fact(c.t("freeze.frozen"), freezeLine(c, m)),
            visit ? fact(c.t("phoneBook.doorToday"), joined(c, [c.t("door.inAt", { time: utcToLocal(visit.at, zone).time }), c.t("door.by", { name: visit.byName })])) : null,
          ],
        },
        { title: c.t("phoneBook.bookedClasses"), lines: sessions.map((s) => ({ title: s.serviceName, detail: when(c, s.startAt, zone), amount: s.staffName })) },
      ],
      canEdit: false,
      actions: [
        ...(isGym(c.app) && status !== "cancelled" ? [{ id: "check-in", label: words(c, "door.checkInNamed", { name }), tone: "primary" as const }] : []),
        ...(current(m, c.now)
          ? [
              ...(m.creditsLeft !== null ? [{ id: "credits", label: c.t("phoneBook.creditsAdd"), fields: [field.text("credits", c.t("phoneBook.creditsHow"), { required: true, max: 5, hint: c.t("phoneBook.creditsHint") })] }] : []),
              ...(!freeze && status === "active"
                ? [
                    {
                      id: "freeze",
                      label: plain(c.t("freeze.freeze", { name })),
                      fields: [field.date("from", c.t("freeze.from"), { required: true, hint: c.t("freeze.hint") }), field.date("until", c.t("freeze.until"))],
                      values: { from: gymDayOf(c.app, c.now), until: "" },
                    },
                  ]
                : []),
              ...(freeze ? [{ id: "unfreeze", label: words(c, freeze.now ? "freeze.unfreeze" : "freeze.removeFreeze", { name }) }] : []),
              { id: "end", label: words(c, "bookings.endMembership", { name }), tone: "danger" as const, confirm: c.t("phoneBook.endMembershipText", { name }) },
            ]
          : []),
      ],
    };
  },
  form: async (c, id) => {
    const { membershipPlans } = setupOf(c);
    if (id !== null) return null;
    return {
      values: { who: "", planId: String(membershipPlans[0]?.id ?? "") },
      fields: [
        field.text("who", c.t("bookings.whoField"), { required: true, hint: c.t("bookings.whoHint") }),
        field.select("planId", c.t("bookings.plan"), membershipPlans.map((p) => ({ value: String(p.id), label: p.name })), { required: true, hint: membershipPlans.length ? c.t("bookings.giveHint") : words(c, "bookings.plansFirst") }),
      ],
    };
  },
  save: { action: saves(giveMembershipAction) },
  acts: {
    "check-in": {
      action: letIn,
      data: (c, id, _v, data) => {
        data.set("membershipId", id);
        data.set("zone", zoneOf(c));
      },
    },
    credits: { action: saves(addMembershipCreditsAction) },
    freeze: { action: saves(freezeMembershipAction) },
    unfreeze: { action: unfreezeMembershipAction },
    end: { action: cancelMembershipAction },
  },
};

/** The rule's words are one text of the dashboard: its bold part, then what on and off mean. */
export const membershipRules: Collection = {
  id: "membership-rules",
  icon: "tune",
  group: "settings",
  permission: "bookings",
  has: hasClasses,
  single: true,
  label: (c) => c.t("phoneBook.membershipRules"),
  form: async (c) => {
    const [, label, hint] = /^<b>(.*?)[.]?<\/b>\s*([\s\S]*)$/.exec(c.t("bookings.requiredRule")) ?? [];
    return { values: { membershipRequired: setupOf(c).membershipRequired ? "on" : "" }, fields: [field.switch("membershipRequired", label ?? c.t("bookings.bookingClasses"), hint ? { hint } : {})] };
  },
  save: { action: saves(saveMembershipRulesAction) },
};
