import { assignBusRidersAction, deleteBusRouteAction, deleteBusStopAction, moveBusStopAction, removeBusRiderAction, saveBusRouteAction, saveBusStopAction } from "@/app/actions/school-bus";
import { addCopiesAction, deleteBookAction, deleteCopyAction, importBooksAction, lendBookAction, returnBookAction, returnLoanAction, saveBookAction } from "@/app/actions/school-library";
import type { DashKey } from "@/i18n/dashboard";
import type { SchoolBookHold, SchoolBookLoan, SchoolBusMark, SchoolBusMarkStatus, SchoolBusRider, SchoolBusTrip } from "../../../data/types";
import { SCHOOL_BUS_TRIPS } from "../../../data/types";
import { mediaLink } from "../../../media/files";
import { BUS_LIMITS, busBoard, freshPosition, isCrewPerson, settleRun, stopMinute, tripStops } from "../../../school/bus";
import { routeFormValues, stopFormValues } from "../../../school/bus-forms";
import { bookShelf, holdLive, isOverdue, LIBRARY_LIMITS, librarySettingsOf } from "../../../school/library";
import { bookFormValues, BOOKS_CSV_EXAMPLE } from "../../../school/library-forms";
import { count, day, dayTime, fact, field, idOf, joined, pictures, saves } from "../build";
import type { Collection, Content, Line, Status, Tone } from "../types";
import { activeStudents, clock, importPage, minute, named, names, SCHOOL_PAGE, settingsOf, todayOf, withEmpty } from "./school-common";

/** 315 A school's buses (routes, their stops, the students on them and each trip) and its library (books, copies, loans and what is reserved). */

// ——— Buses ———

const TRIP: Record<SchoolBusTrip, DashKey> = { morning: "bus.morning", afternoon: "bus.afternoon" };
const RUNNING: Record<SchoolBusTrip, DashKey> = { morning: "bus.morningRunning", afternoon: "bus.afternoonRunning" };
const MARKS: Record<SchoolBusMarkStatus, DashKey> = { boarded: "bus.markBoarded", off: "bus.markOff", absent: "bus.markAbsent" };
const routeOf = async (c: Content, id: string | null) => (idOf(id) ? await c.store.getSchoolBusRoute(c.app.id, idOf(id)!) : null);
const stopTimes = (c: Content, s: { morningMinute: number | null; afternoonMinute: number | null }) => c.t("bus.stopTimes", { morning: minute(s.morningMinute) ?? "—", afternoon: minute(s.afternoonMinute) ?? "—" });
const ridersLine = (c: Content, riders: readonly SchoolBusRider[]) => c.t("bus.ridersLine2", { morning: riders.filter((r) => r.trip === "morning").length, afternoon: riders.filter((r) => r.trip === "afternoon").length });

const routes: Collection = {
  ...SCHOOL_PAGE,
  id: "bus-routes",
  icon: "directions_bus",
  group: "content",
  label: (c) => c.t("bus.title"),
  addLabel: (c) => c.t("bus.addRoute"),
  empty: (c) => c.t("bus.noRoutes"),
  list: async (c) => {
    const [all, stops, riders, people, runs] = await Promise.all([
      c.store.listSchoolBusRoutes(c.app.id),
      c.store.listSchoolBusStops(c.app.id),
      c.store.listSchoolBusRiders(c.app.id),
      c.store.listSchoolPeople(c.app.id),
      c.store.listSchoolBusRuns(c.app.id, { date: await todayOf(c), status: "running" }),
    ]);
    const person = names(people);
    return all.map((r) => {
      const own = stops.filter((s) => s.routeId === r.id);
      const on = riders.filter((x) => x.routeId === r.id);
      const running = runs.find((x) => x.routeId === r.id);
      return {
        id: String(r.id),
        title: `${r.name} · ${r.plate}`,
        subtitle: joined(c, [
          own.length ? c.t("bus.stopCount", { count: own.length }) : c.t("bus.noStopsYet"),
          c.t("bus.ridersLine", { morning: on.filter((x) => x.trip === "morning").length, afternoon: on.filter((x) => x.trip === "afternoon").length, seats: r.capacity }),
        ]),
        status: running ? { label: c.t(RUNNING[running.trip]), tone: "info" as const } : r.active ? null : { label: c.t("bus.off"), tone: "neutral" as const },
        meta: [r.driverId ? c.t("bus.driverIs", { name: person.get(r.driverId) ?? "—" }) : c.t("bus.noDriver"), r.supervisorId ? c.t("bus.supervisorIs", { name: person.get(r.supervisorId) ?? "—" }) : null],
      };
    });
  },
  detail: async (c, id) => {
    const r = await routeOf(c, id);
    if (!r) return null;
    const [stops, riders, people, runs] = await Promise.all([
      c.store.listSchoolBusStops(c.app.id, { routeId: r.id }),
      c.store.listSchoolBusRiders(c.app.id, { routeId: r.id }),
      c.store.listSchoolPeople(c.app.id),
      c.store.listSchoolBusRuns(c.app.id, { routeId: r.id, limit: 2000 }),
    ]);
    const person = new Map(people.map((p) => [p.id, p]));
    const crew = (label: DashKey, who: number | null) => (who ? [fact(c.t(label), person.get(who)?.name ?? "—"), fact(c.k("Phone"), person.get(who)?.phone, "phone")] : [label === "bus.driver" && fact(c.t(label), c.t("bus.noDriver"))]);
    const running = runs.find((x) => x.status === "running");
    return {
      title: r.name,
      subtitle: r.plate,
      status: running ? { label: c.t(RUNNING[running.trip]), tone: "info" } : r.active ? { label: c.t("common.active"), tone: "good" } : { label: c.t("bus.off"), tone: "neutral" },
      sections: [
        { title: c.t("bus.theBus"), facts: [fact(c.t("bus.plate"), r.plate, "code"), fact(c.t("bus.capacity"), count(c, r.capacity)), ...crew("bus.driver", r.driverId), ...crew("bus.supervisor", r.supervisorId)] },
        { title: c.t("bus.stops"), lines: stops.map((s, i) => ({ title: `${i + 1}. ${s.name}`, detail: joined(c, [stopTimes(c, s), ...riders.filter((x) => x.stopId === s.id).map((x) => `${person.get(x.studentId)?.name ?? "—"} (${c.t(TRIP[x.trip])})`)]) })) },
      ],
      children: [
        { collection: "bus-stops", label: c.t("bus.stops"), count: stops.length },
        { collection: "bus-riders", label: c.t("bus.students"), count: new Set(riders.map((x) => x.studentId)).size },
        { collection: "bus-trips", label: c.t("bus.history"), count: runs.length },
      ],
      deleteText: c.t("bus.deleteRoute", { name: r.name }),
    };
  },
  form: async (c, id) => {
    const r = id === null ? null : await routeOf(c, id);
    if (id !== null && !r) return null;
    const crew = named((await c.store.listSchoolPeople(c.app.id)).filter(isCrewPerson));
    return {
      values: routeFormValues(r),
      fields: [
        field.text("name", c.t("bus.routeName"), { required: true, max: BUS_LIMITS.name, hint: c.t("bus.routeNameExample") }),
        field.text("plate", c.t("bus.plate"), { required: true, max: BUS_LIMITS.plate }),
        field.whole("capacity", c.t("bus.capacity"), { required: true }),
        field.select("driverId", c.t("bus.driver"), withEmpty(c.t("bus.none"), crew)),
        field.select("supervisorId", c.t("bus.supervisor"), withEmpty(c.t("bus.none"), crew)),
        field.switch("active", c.t("bus.active")),
      ],
    };
  },
  save: { action: saves(saveBusRouteAction) },
  remove: { action: deleteBusRouteAction },
};

const stopOf = async (c: Content, id: string | null) => (await c.store.listSchoolBusStops(c.app.id)).find((s) => s.id === idOf(id)) ?? null;

const stops: Collection = {
  ...SCHOOL_PAGE,
  id: "bus-stops",
  icon: "pin_drop",
  group: "content",
  parent: "bus-routes",
  label: (c) => c.t("bus.stops"),
  addLabel: (c) => c.t("bus.addStop"),
  empty: (c) => c.t("phoneSchool.stopsEmpty"),
  list: async (c) => {
    const route = await routeOf(c, c.parent);
    if (!route) return [];
    const [own, riders] = await Promise.all([c.store.listSchoolBusStops(c.app.id, { routeId: route.id }), c.store.listSchoolBusRiders(c.app.id, { routeId: route.id })]);
    return own.map((s, i) => ({ id: String(s.id), title: `${i + 1}. ${s.name}`, subtitle: stopTimes(c, s), meta: [`${c.t("bus.students")}: ${ridersLine(c, riders.filter((r) => r.stopId === s.id))}`] }));
  },
  detail: async (c, id) => {
    const s = await stopOf(c, id);
    if (!s) return null;
    const [route, riders, people] = await Promise.all([routeOf(c, String(s.routeId)), c.store.listSchoolBusRiders(c.app.id, { stopId: s.id }), c.store.listSchoolPeople(c.app.id, { role: "student" })]);
    const person = names(people);
    return {
      title: s.name,
      subtitle: route?.name ?? null,
      sections: [
        { title: null, facts: [fact(c.t("bus.morningTime"), minute(s.morningMinute)), fact(c.t("bus.afternoonTime"), minute(s.afternoonMinute)), fact(c.t("bus.stopPlace"), `${s.lat},${s.lng}`, "map")] },
        ...SCHOOL_BUS_TRIPS.map((trip) => ({ title: `${c.t("bus.students")} · ${c.t(TRIP[trip])}`, lines: riders.filter((r) => r.trip === trip).map((r) => ({ title: person.get(r.studentId) ?? "—" })) })),
      ],
      deleteText: c.t("bus.deleteStop", { name: s.name }),
    };
  },
  form: async (c, id) => {
    const s = id === null ? null : await stopOf(c, id);
    if (id === null ? !(await routeOf(c, c.parent)) : !s) return null;
    const { place, ...values } = stopFormValues(s);
    void place;
    return {
      values: { ...values, lat: s ? String(s.lat) : "", lng: s ? String(s.lng) : "" },
      fields: [
        field.text("name", c.t("bus.stopName"), { required: true, max: BUS_LIMITS.name, hint: c.t("bus.stopNameExample") }),
        field.place("", c.t("bus.stopPlace"), { required: true }),
        field.time("morning", c.t("bus.morningTime"), { hint: c.t("phoneSchool.stopTimeHint") }),
        field.time("afternoon", c.t("bus.afternoonTime")),
      ],
    };
  },
  save: {
    // The dashboard's one box for the place takes the coordinates; what is wrong with them is said by the phone's own field.
    action: async (data) => {
      const state = await saveBusStopAction({}, data);
      return state.errors?.place ? { ...state, errors: { ...state.errors, lat: state.errors.place } } : state;
    },
    data: async (c, sent, id, data) => {
      data.set("routeId", String((id ? await stopOf(c, id) : null)?.routeId ?? c.parent ?? ""));
      data.set("place", sent.values.lat && sent.values.lng ? `${sent.values.lat}, ${sent.values.lng}` : "");
    },
  },
  remove: { action: deleteBusStopAction },
  move: { action: moveBusStopAction, data: (_c, _id, step, data) => data.set("direction", step) },
};

/** The morning's before the afternoon's. */
const inOrder = (list: readonly SchoolBusRider[]) => SCHOOL_BUS_TRIPS.flatMap((trip) => list.filter((r) => r.trip === trip));

/** The students on a route, one row each; putting some on a stop together, by class, as the dashboard does. */
const riders: Collection = {
  ...SCHOOL_PAGE,
  id: "bus-riders",
  icon: "groups",
  group: "content",
  parent: "bus-routes",
  label: (c) => c.t("bus.students"),
  addLabel: (c) => c.t("phoneSchool.assignStudents"),
  empty: (c) => c.t("phoneSchool.ridersEmpty"),
  list: async (c) => {
    const route = await routeOf(c, c.parent);
    if (!route) return [];
    const [own, all, people, classes] = await Promise.all([c.store.listSchoolBusRiders(c.app.id, { routeId: route.id }), c.store.listSchoolBusStops(c.app.id, { routeId: route.id }), c.store.listSchoolPeople(c.app.id, { role: "student" }), c.store.listSchoolClasses(c.app.id)]);
    const [stop, klass] = [names(all), names(classes)];
    return people
      .filter((p) => own.some((r) => r.studentId === p.id))
      .map((p) => ({
        id: String(p.id),
        title: p.name,
        subtitle: p.classId ? klass.get(p.classId) : null,
        meta: inOrder(own.filter((r) => r.studentId === p.id)).map((r) => c.t(r.trip === "morning" ? "bus.onMorning" : "bus.onAfternoon", { stop: stop.get(r.stopId) ?? "—" })),
      }));
  },
  detail: async (c, id) => {
    const route = await routeOf(c, c.parent);
    const own = route && idOf(id) ? await c.store.listSchoolBusRiders(c.app.id, { routeId: route.id, studentId: idOf(id)! }) : [];
    const person = own.length ? await c.store.getSchoolPerson(c.app.id, idOf(id)!) : null;
    if (!route || !person) return null;
    const stop = names(await c.store.listSchoolBusStops(c.app.id, { routeId: route.id }));
    return {
      title: person.name,
      subtitle: route.name,
      sections: [{ title: null, facts: inOrder(own).map((r) => fact(c.t(TRIP[r.trip]), stop.get(r.stopId))) }],
      actions: inOrder(own).map((r) => ({ id: r.trip, label: c.t(r.trip === "morning" ? "phoneSchool.offMorning" : "phoneSchool.offAfternoon"), tone: "danger" as const, confirm: c.t("bus.takeOff", { name: person.name }) })),
      canEdit: false,
      canDelete: false,
    };
  },
  form: async (c, id) => {
    const route = await routeOf(c, c.parent);
    if (id !== null || !route) return null;
    const [all, on, students, classes] = await Promise.all([c.store.listSchoolBusStops(c.app.id, { routeId: route.id }), c.store.listSchoolBusRiders(c.app.id), activeStudents(c), c.store.listSchoolClasses(c.app.id)]);
    const stop = names(all);
    const note = (studentId: number) =>
      SCHOOL_BUS_TRIPS.map((trip) => {
        const r = on.find((x) => x.studentId === studentId && x.trip === trip);
        if (!r) return null;
        if (r.routeId === route.id) return c.t(trip === "morning" ? "bus.onMorning" : "bus.onAfternoon", { stop: stop.get(r.stopId) ?? "" });
        return c.t(trip === "morning" ? "bus.otherRouteMorning" : "bus.otherRouteAfternoon");
      });
    // One class's students at a time, those without a class last.
    const groups = [...classes.map((k) => ({ value: String(k.id), label: k.name })), { value: "none", label: c.t("school.noClass") }]
      .map((g) => ({ ...g, own: students.filter((s) => (g.value === "none" ? s.classId === null : String(s.classId) === g.value)) }))
      .filter((g) => g.own.length);
    return {
      values: { stopId: "", trips: "both", class: groups[0]?.value ?? "" },
      fields: [
        field.select("stopId", c.t("bus.toStop"), withEmpty(c.t("bus.choose"), [...all.map((s, i) => ({ value: String(s.id), label: `${i + 1}. ${s.name}` })), { value: "off", label: c.t("bus.offRoute") }]), { required: true, hint: all.length ? undefined : c.t("bus.stopsFirst") }),
        field.select("trips", c.t("bus.trips"), [
          { value: "both", label: c.t("bus.bothTrips") },
          { value: "morning", label: c.t("bus.morning") },
          { value: "afternoon", label: c.t("bus.afternoon") },
        ]),
        field.select("class", c.t("bus.chooseClass"), groups.map(({ value, label }) => ({ value, label }))),
        ...groups.map((g) => field.checks(`students-${g.value}`, `${c.t("bus.students")} · ${g.label}`, g.own.map((s) => ({ value: `student-${s.id}`, label: joined(c, [s.name, ...note(s.id)]) })), { when: { field: "class", is: [g.value] } })),
      ],
    };
  },
  save: { action: saves(assignBusRidersAction), data: (c, _sent, _id, data) => data.set("routeId", c.parent ?? "") },
  acts: Object.fromEntries(
    SCHOOL_BUS_TRIPS.map((trip) => [
      trip,
      {
        action: removeBusRiderAction,
        data: (_c: Content, id: string, _v: unknown, data: FormData) => {
          data.set("studentId", id);
          data.set("trip", trip);
        },
      },
    ]),
  ),
};

const markStatus = (c: Content, m: SchoolBusMark | undefined) => c.t(m ? MARKS[m.status] : "bus.markNone");

const trips: Collection = {
  ...SCHOOL_PAGE,
  id: "bus-trips",
  icon: "map",
  group: "content",
  label: (c) => c.t("phoneSchool.busTrips"),
  empty: (c) => c.t("bus.noTrips"),
  filters: async (c) => [{ value: "running", label: c.t("bus.runningNow") }, ...(c.parent ? [] : named(await c.store.listSchoolBusRoutes(c.app.id)))],
  // The buses on the way now first, then each route's latest trips.
  list: async (c) => {
    const settings = await settingsOf(c);
    const [all, people, board] = await Promise.all([c.store.listSchoolBusRoutes(c.app.id), c.store.listSchoolPeople(c.app.id), busBoard(c.store, c.app, settings, c.now)]);
    const person = names(people);
    const route = new Map(all.map((r) => [r.id, r]));
    const runs = (await Promise.all(all.filter((r) => !c.parent || r.id === idOf(c.parent)).map((r) => c.store.listSchoolBusRuns(c.app.id, { routeId: r.id, limit: 2000 })))).flat();
    const live = new Set(board.map((b) => b.run.id));
    return runs
      .sort((a, b) => Number(live.has(b.id)) - Number(live.has(a.id)) || b.startedAt.getTime() - a.startedAt.getTime())
      .map((r) => {
        const now = board.find((b) => b.run.id === r.id);
        return {
          id: String(r.id),
          title: `${route.get(r.routeId)?.name ?? "—"} · ${c.t(TRIP[r.trip])}`,
          subtitle: joined(c, [day(c, r.date), r.endedAt ? c.t("bus.fromTo", { from: clock(r.startedAt, settings.timezone)!, to: clock(r.endedAt, settings.timezone)! }) : c.t("bus.since", { time: clock(r.startedAt, settings.timezone)! })]),
          status: now ? { label: c.t("bus.runningNow"), tone: "info" as const } : null,
          meta: [r.startedBy ? person.get(r.startedBy) : null, now && c.t("bus.boardCounts", { boarded: now.boarded, off: now.off, absent: now.absent, riders: now.riders })],
          filters: [String(r.routeId), ...(now ? ["running"] : [])],
        };
      });
  },
  detail: async (c, id) => {
    const found = idOf(id) ? await c.store.getSchoolBusRun(c.app.id, idOf(id)!) : null;
    const route = found ? await routeOf(c, String(found.routeId)) : null;
    if (!found || !route) return null;
    const settings = await settingsOf(c);
    const run = await settleRun(c.store, c.app, found, await todayOf(c));
    const [all, on, marks, people] = await Promise.all([
      c.store.listSchoolBusStops(c.app.id, { routeId: route.id }),
      c.store.listSchoolBusRiders(c.app.id, { routeId: route.id, trip: run.trip }),
      c.store.listSchoolBusMarks(c.app.id, { runId: run.id }),
      c.store.listSchoolPeople(c.app.id),
    ]);
    const person = new Map(people.map((p) => [p.id, p]));
    const markOf = new Map(marks.map((m) => [m.studentId, m]));
    const at = (d: Date | null | undefined) => clock(d, settings.timezone) ?? "—";
    const riderLine = (studentId: number): Line => {
      const m = markOf.get(studentId);
      return { title: person.get(studentId)?.name ?? "—", detail: m && (m.boardedAt || m.offAt) ? c.t("bus.onOffTimes", { on: at(m.boardedAt), off: at(m.offAt) }) : null, amount: markStatus(c, m) };
    };
    const position = run.status === "running" ? freshPosition(run, c.now) : null;
    const unplaced = marks.filter((m) => !on.some((r) => r.studentId === m.studentId));
    const driver = run.startedBy ? person.get(run.startedBy) : undefined;
    return {
      title: `${route.name} · ${c.t(TRIP[run.trip])}`,
      subtitle: day(c, run.date),
      status: run.status === "running" ? { label: c.t("bus.runningNow"), tone: "info" } : null,
      sections: [
        {
          title: null,
          text: run.status === "running" && !position ? c.t("bus.noPosition") : null,
          facts: [
            fact(c.t("phoneSchool.hours"), run.endedAt ? c.t("bus.fromTo", { from: at(run.startedAt), to: at(run.endedAt) }) : c.t("bus.since", { time: at(run.startedAt) })),
            fact(c.t("bus.driver"), driver?.name),
            fact(c.k("Phone"), driver?.phone, "phone"),
            position && fact(c.t("phoneSchool.busNow"), `${position.lat},${position.lng}`, "map"),
            position && fact(c.t("phoneSchool.lastSeen"), dayTime(c, position.updated_at, settings.timezone)),
            ...(Object.keys(MARKS) as SchoolBusMarkStatus[]).map((s) => fact(c.t(MARKS[s]), count(c, marks.filter((m) => m.status === s).length))),
            fact(c.t("bus.statRiders"), count(c, on.length)),
          ],
        },
        ...tripStops(all, run.trip).map((s, i) => ({
          title: joined(c, [`${i + 1}. ${s.name}`, minute(stopMinute(s, run.trip)), run.passedStopIds.includes(s.id) && c.t("bus.reached")]),
          text: on.some((r) => r.stopId === s.id) ? null : c.t("phoneSchool.nobodyHere"),
          lines: on.filter((r) => r.stopId === s.id).map((r) => riderLine(r.studentId)),
        })),
        { title: c.t("phoneSchool.otherStudents"), lines: unplaced.map((m) => riderLine(m.studentId)) },
      ],
    };
  },
};

// ——— The library ———

const books: Collection = {
  ...SCHOOL_PAGE,
  id: "library-books",
  icon: "menu_book",
  group: "content",
  label: (c) => c.t("library.title"),
  addLabel: (c) => c.t("library.addBook"),
  empty: (c) => c.t("phoneSchool.booksEmpty"),
  filters: async (c) => [...new Set((await c.store.listSchoolBooks(c.app.id)).map((b) => b.category).filter((x): x is string => Boolean(x)))].sort((a, b) => a.localeCompare(b)).map((x) => ({ value: x, label: x })),
  list: async (c) => {
    const [all, copies, out] = await Promise.all([c.store.listSchoolBooks(c.app.id), c.store.listSchoolBookCopies(c.app.id), c.store.listSchoolBookLoans(c.app.id, { open: true })]);
    return all.map((b) => ({
      id: String(b.id),
      title: b.title,
      subtitle: b.author,
      image: c.asset(b.coverAssetId),
      status: b.file ? { label: c.t("library.ebookBadge"), tone: "info" as const } : null,
      meta: [b.category, b.shelf && c.t("library.shelfIs", { shelf: b.shelf }), c.t("library.copiesLine", { copies: copies.filter((x) => x.bookId === b.id).length, out: out.filter((l) => l.bookId === b.id).length })],
      filters: b.category ? [b.category] : [],
      words: [b.isbn, b.language, ...copies.filter((x) => x.bookId === b.id).map((x) => x.code)],
    }));
  },
  detail: async (c, id) => {
    const b = idOf(id) ? await c.store.getSchoolBook(c.app.id, idOf(id)!) : null;
    if (!b) return null;
    const [shelf, loans, holds, people, today] = await Promise.all([
      bookShelf(c.store, c.app.id, b.id, c.now),
      c.store.listSchoolBookLoans(c.app.id, { bookId: b.id, limit: 200 }),
      c.store.listSchoolBookHolds(c.app.id, { bookId: b.id, statuses: ["waiting", "ready"] }),
      c.store.listSchoolPeople(c.app.id),
      todayOf(c),
    ]);
    const person = names(people);
    const code = new Map(shelf.copies.map((x) => [x.id, x.code]));
    return {
      title: b.title,
      subtitle: b.author,
      images: [c.asset(b.coverAssetId)],
      status: b.file ? { label: c.t("library.ebookBadge"), tone: "info" } : null,
      sections: [
        {
          title: null,
          facts: [
            fact(c.t("library.copies"), c.t("library.copiesLine", { copies: shelf.copies.length, out: shelf.onLoan.size })),
            fact("ISBN", b.isbn, "code"),
            fact(c.t("library.shelf"), b.shelf),
            fact(c.t("library.category"), b.category),
            fact(c.t("library.language"), b.language),
            b.file && fact(`${c.t("library.ebookBadge")}: ${b.file.name}`, mediaLink(c.owner.deps.baseUrl, b.file.fileId), "link"),
          ],
        },
        { title: c.t("common.description"), text: b.description },
        { title: c.t("library.holds"), lines: holds.filter((h) => holdLive(h, c.now)).map((h) => ({ title: person.get(h.personId) ?? "—", detail: holdLine(c, h, code) })) },
        { title: c.t("library.loansOfBook"), lines: loans.map((l) => ({ title: person.get(l.personId) ?? "—", detail: joined(c, [code.get(l.copyId), c.t("library.lentOn", { date: day(c, l.lentAt)! })]), amount: loanStatus(c, l, today).label })) },
      ],
      children: [
        { collection: "library-copies", label: c.t("library.copies"), count: shelf.copies.length },
        { collection: "library-book-loans", label: c.t("library.loansOfBook"), count: loans.length },
      ],
      deleteText: c.t("library.deleteBook", { title: b.title }),
    };
  },
  form: async (c, id) => {
    const b = id === null ? null : idOf(id) ? await c.store.getSchoolBook(c.app.id, idOf(id)!) : null;
    if (id !== null && !b) return null;
    // The e-book: a PDF of the Media library.
    const pdfs = (await c.store.listMediaFiles(c.app.id, { kind: "pdf", status: "ready", limit: 500 })).filter((f) => f.source !== "chat").map((f) => ({ value: f.id, label: f.name }));
    if (b?.file && !pdfs.some((f) => f.value === b.file!.fileId)) pdfs.unshift({ value: b.file.fileId, label: b.file.name });
    return {
      values: { ...bookFormValues(b, b?.file?.fileId ?? ""), ...(b ? {} : { codes: "", count: "1" }) },
      pictures: { cover: pictures(c, b?.coverAssetId ? [b.coverAssetId] : []) },
      fields: [
        field.pictures("cover", c.t("library.cover"), 1, { hint: c.t("library.coverHint") }),
        field.text("title", c.t("library.bookTitle"), { required: true, max: LIBRARY_LIMITS.title }),
        field.text("author", c.t("library.author"), { required: true, max: LIBRARY_LIMITS.author }),
        field.text("isbn", c.t("library.isbn"), { max: 20 }),
        field.text("shelf", c.t("library.shelf"), { max: LIBRARY_LIMITS.shelf, hint: c.t("library.shelfExample") }),
        field.text("category", c.t("library.category"), { max: LIBRARY_LIMITS.category, hint: c.t("library.categoryExample") }),
        field.text("language", c.t("library.language"), { max: LIBRARY_LIMITS.language, hint: c.t("library.languageExample") }),
        field.long("description", c.t("library.description"), { max: LIBRARY_LIMITS.description }),
        field.select("file", c.t("library.ebook"), withEmpty(c.t("school.none"), pdfs), { hint: c.t("library.ebookHint") }),
        ...(b ? [] : [field.long("codes", c.t("library.copyCodes"), { hint: c.t("library.copyCodesHint") }), field.whole("count", c.t("library.copyCount"), { hint: c.t("library.copyCountHint") })]),
      ],
    };
  },
  save: {
    action: saves(saveBookAction),
    data: (_c, sent, _id, data) => {
      const cover = sent.pictures.cover;
      if (cover?.added[0]) data.set("cover", cover.added[0]);
      else if (!cover?.kept.length) data.set("removeCover", "on");
    },
  },
  remove: { action: deleteBookAction },
};

const bookOf = async (c: Content) => (idOf(c.parent) ? await c.store.getSchoolBook(c.app.id, idOf(c.parent)!) : null);

const copies: Collection = {
  ...SCHOOL_PAGE,
  id: "library-copies",
  icon: "qr_code_2",
  group: "content",
  parent: "library-books",
  label: (c) => c.t("library.copies"),
  addLabel: (c) => c.t("library.addCopies"),
  empty: (c) => c.t("library.noCopies"),
  list: async (c) => {
    const book = await bookOf(c);
    if (!book) return [];
    const [shelf, people, today] = await Promise.all([bookShelf(c.store, c.app.id, book.id, c.now), c.store.listSchoolPeople(c.app.id), todayOf(c)]);
    return shelf.copies.map((x) => ({ id: String(x.id), title: x.code, status: copyStatus(c, shelf.onLoan.get(x.id), shelf.heldFor.get(x.id), names(people), today), meta: [x.note] }));
  },
  detail: async (c, id) => {
    const book = await bookOf(c);
    const shelf = book ? await bookShelf(c.store, c.app.id, book.id, c.now) : null;
    const x = shelf?.copies.find((k) => k.id === idOf(id));
    if (!book || !shelf || !x) return null;
    const [people, loans, today] = await Promise.all([c.store.listSchoolPeople(c.app.id), c.store.listSchoolBookLoans(c.app.id, { copyId: x.id }), todayOf(c)]);
    const person = names(people);
    return {
      title: x.code,
      subtitle: book.title,
      status: copyStatus(c, shelf.onLoan.get(x.id), shelf.heldFor.get(x.id), person, today),
      sections: [
        { title: null, facts: [fact(c.t("library.copyCode"), x.code, "code"), fact(c.t("school.note"), x.note), fact(c.t("phoneSchool.addedOn"), day(c, x.createdAt))] },
        { title: c.t("library.loansOfBook"), lines: loans.map((l) => ({ title: person.get(l.personId) ?? "—", detail: c.t("library.lentOn", { date: day(c, l.lentAt)! }), amount: loanStatus(c, l, today).label })) },
      ],
      canEdit: false,
      // A copy that is out can't be removed, as in the dashboard.
      canDelete: !shelf.onLoan.has(x.id),
      deleteText: c.t("library.deleteCopy", { code: x.code }),
    };
  },
  form: async (c, id) =>
    id !== null || !(await bookOf(c))
      ? null
      : { values: { codes: "", count: "" }, fields: [field.long("codes", c.t("library.copyCodes"), { hint: c.t("library.copyCodesHint") }), field.whole("count", c.t("library.copyCount"), { hint: c.t("library.copyCountHint") })] },
  save: { action: saves(addCopiesAction), data: (c, _sent, _id, data) => data.set("bookId", c.parent ?? "") },
  remove: { action: deleteCopyAction, data: (c, _id, data) => data.set("bookId", c.parent ?? "") },
};

function copyStatus(c: Content, loan: SchoolBookLoan | undefined, held: SchoolBookHold | undefined, person: ReadonlyMap<number, string>, today: string): Status {
  if (loan) return { label: c.t("library.outTo", { name: person.get(loan.personId) ?? "—", date: day(c, loan.dueOn)! }), tone: isOverdue(loan, today) ? "bad" : "warn" };
  if (held) return { label: c.t("library.heldFor", { name: person.get(held.personId) ?? "—" }), tone: "info" };
  return { label: c.t("library.onShelf"), tone: "good" };
}

function loanStatus(c: Content, l: SchoolBookLoan, today: string): { label: string; tone: Tone } {
  if (l.returnedAt) return { label: c.t("library.returnedOn", { date: day(c, l.returnedAt)! }), tone: "neutral" };
  return isOverdue(l, today) ? { label: c.t("library.overdue"), tone: "bad" } : { label: c.t("library.dueOnDate", { date: day(c, l.dueOn)! }), tone: "warn" };
}

const holdLine = (c: Content, h: SchoolBookHold, code: ReadonlyMap<number, string>) =>
  h.status === "ready" && h.expiresAt ? c.t("library.readyUntil", { code: h.copyId ? (code.get(h.copyId) ?? "") : "", date: day(c, h.expiresAt)! }) : c.t("library.waitingSince", { date: day(c, h.createdAt)! });

/** Every loan that is out, and those before it, the latest first. */
const everyLoan = async (c: Content, of: { personId?: number; bookId?: number } = {}): Promise<SchoolBookLoan[]> => (await Promise.all([c.store.listSchoolBookLoans(c.app.id, { ...of, open: true }), c.store.listSchoolBookLoans(c.app.id, { ...of, open: false })])).flat();

/** The desk: what is out, the overdue first; lending adds one, "Returned" takes it back. The person's own when opened from theirs. */
const loansOf = (whose: "personId" | "bookId"): Omit<Collection, "id"> => ({
  ...SCHOOL_PAGE,
  icon: "bookmark",
  group: "content",
  label: (c) => c.t("library.desk"),
  addLabel: (c) => c.t("library.lend"),
  empty: (c) => c.t("library.noneOut"),
  filters: (c) => [
    { value: "overdue", label: c.t("library.overdueTitle") },
    { value: "out", label: c.t("library.outNow") },
    { value: "returned", label: c.t("library.history") },
  ],
  list: async (c) => {
    const [own, books, copies, people, today] = await Promise.all([everyLoan(c, idOf(c.parent) ? { [whose]: idOf(c.parent)! } : {}), c.store.listSchoolBooks(c.app.id), c.store.listSchoolBookCopies(c.app.id), c.store.listSchoolPeople(c.app.id), todayOf(c)]);
    const [title, code, person] = [new Map(books.map((b) => [b.id, b.title])), new Map(copies.map((x) => [x.id, x.code])), new Map(people.map((p) => [p.id, p]))];
    const out = own.filter((l) => l.returnedAt === null).sort((a, b) => a.dueOn.localeCompare(b.dueOn));
    return [...out, ...own.filter((l) => l.returnedAt !== null)].map((l) => ({
      id: String(l.id),
      title: title.get(l.bookId) ?? "—",
      subtitle: joined(c, [person.get(l.personId)?.name ?? "—", person.get(l.personId)?.code]),
      status: loanStatus(c, l, today),
      meta: [code.get(l.copyId), c.t("library.lentOn", { date: day(c, l.lentAt)! }), l.returnedAt && l.returnedAt.toISOString().slice(0, 10) > l.dueOn && c.t("library.returnedLate")],
      filters: l.returnedAt ? ["returned"] : isOverdue(l, today) ? ["out", "overdue"] : ["out"],
    }));
  },
  detail: async (c, id) => {
    const l = (await everyLoan(c)).find((x) => x.id === idOf(id));
    if (!l) return null;
    const [book, copies, person, today, { timezone }] = await Promise.all([c.store.getSchoolBook(c.app.id, l.bookId), c.store.listSchoolBookCopies(c.app.id, { bookId: l.bookId }), c.store.getSchoolPerson(c.app.id, l.personId), todayOf(c), settingsOf(c)]);
    return {
      title: book?.title ?? "—",
      subtitle: person?.name ?? "—",
      images: [c.asset(book?.coverAssetId)],
      status: loanStatus(c, l, today),
      sections: [
        {
          title: null,
          facts: [
            fact(c.t("library.copyCode"), copies.find((x) => x.id === l.copyId)?.code, "code"),
            fact(c.t("phoneSchool.borrower"), joined(c, [person?.name, person?.code])),
            fact(c.k("Phone"), person?.phone, "phone"),
            fact(c.t("phoneSchool.lentAt"), dayTime(c, l.lentAt, timezone)),
            fact(c.t("school.due"), day(c, l.dueOn)),
            fact(c.t("library.markReturned"), dayTime(c, l.returnedAt, timezone)),
          ],
        },
      ],
      actions: l.returnedAt === null ? [{ id: "returned", label: c.t("library.markReturned"), tone: "primary" }] : [],
      canEdit: false,
    };
  },
  form: async (c, id) => {
    if (id !== null) return null;
    const [library, person] = [librarySettingsOf(await settingsOf(c)), whose === "personId" && idOf(c.parent) ? await c.store.getSchoolPerson(c.app.id, idOf(c.parent)!) : null];
    return {
      values: { who: person ? (person.code ?? person.name) : "", copy: "" },
      fields: [
        field.text("who", c.t("library.who"), { required: true, hint: c.t("library.whoHint") }),
        field.text("copy", c.t("library.copyCode"), { required: true, hint: c.t("phoneSchool.lendHint", { days: library.loanDays, max: library.maxLoans }) }),
      ],
    };
  },
  save: { action: saves(lendBookAction) },
  // A copy brought back to the desk, by its own code.
  tools: (c) => (c.parent ? [] : [{ id: "return", label: c.t("library.return"), fields: [field.text("copy", c.t("library.copyCode"), { required: true })] }]),
  acts: { returned: { action: returnLoanAction }, return: { action: saves(returnBookAction) } },
});
const loans: Collection = { ...loansOf("personId"), id: "library-loans" };
const bookLoans: Collection = { ...loansOf("bookId"), id: "library-book-loans", parent: "library-books", label: (c) => c.t("library.loansOfBook"), empty: (c) => c.t("library.noLoans") };

const holds: Collection = {
  ...SCHOOL_PAGE,
  id: "library-holds",
  icon: "bookmark",
  group: "content",
  label: (c) => c.t("phoneSchool.reserved"),
  empty: (c) => c.t("library.noHolds"),
  filters: (c) => [
    { value: "ready", label: c.t("library.toCollect") },
    { value: "waiting", label: c.t("phoneSchool.waitingCopy") },
  ],
  list: async (c) => {
    const [all, books, copies, people] = await Promise.all([c.store.listSchoolBookHolds(c.app.id, { statuses: ["waiting", "ready"] }), c.store.listSchoolBooks(c.app.id), c.store.listSchoolBookCopies(c.app.id), c.store.listSchoolPeople(c.app.id)]);
    const [title, code, person] = [new Map(books.map((b) => [b.id, b.title])), new Map(copies.map((x) => [x.id, x.code])), names(people)];
    const live = all.filter((h) => holdLive(h, c.now));
    return [...live.filter((h) => h.status === "ready"), ...live.filter((h) => h.status === "waiting")].map((h) => ({
      id: String(h.id),
      title: title.get(h.bookId) ?? "—",
      subtitle: person.get(h.personId) ?? "—",
      status: h.status === "ready" ? { label: c.t("library.toCollect"), tone: "good" as const } : { label: c.t("phoneSchool.waitingCopy"), tone: "neutral" as const },
      meta: [holdLine(c, h, code)],
      filters: [h.status],
    }));
  },
  detail: async (c, id) => {
    const h = (await c.store.listSchoolBookHolds(c.app.id, { statuses: ["waiting", "ready"] })).find((x) => x.id === idOf(id));
    if (!h) return null;
    const [book, copies, person, { timezone }] = await Promise.all([c.store.getSchoolBook(c.app.id, h.bookId), c.store.listSchoolBookCopies(c.app.id, { bookId: h.bookId }), c.store.getSchoolPerson(c.app.id, h.personId), settingsOf(c)]);
    return {
      title: book?.title ?? "—",
      subtitle: person?.name ?? "—",
      images: [c.asset(book?.coverAssetId)],
      status: h.status === "ready" ? { label: c.t("library.toCollect"), tone: "good" } : { label: c.t("phoneSchool.waitingCopy"), tone: "neutral" },
      sections: [
        {
          title: null,
          facts: [
            fact(c.t("library.copyCode"), copies.find((x) => x.id === h.copyId)?.code, "code"),
            fact(c.t("phoneSchool.reservedAt"), dayTime(c, h.createdAt, timezone)),
            fact(c.t("phoneSchool.heldUntil"), dayTime(c, h.expiresAt, timezone)),
            fact(c.k("Phone"), person?.phone, "phone"),
          ],
        },
      ],
    };
  },
};

export const SCHOOL_BUS: readonly Collection[] = [routes, stops, riders, trips];
export const SCHOOL_LIBRARY: readonly Collection[] = [books, copies, bookLoans, loans, holds];
export const SCHOOL_LIBRARY_SETTINGS: readonly Collection[] = [
  { ...importPage({ id: "library-import", icon: "upload", label: "library.importTitle", intro: "library.importIntro", example: BOOKS_CSV_EXAMPLE, action: importBooksAction }), label: (c) => c.t("phoneSchool.importBooks") },
];
