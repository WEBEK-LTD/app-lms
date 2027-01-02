import { removeHomeServicesSamples } from "../home-services/samples";
import { getHomeServicesStore } from "../home-services/store/get";
import { getRealtyStore } from "../realty/store/get";
import { syncClassSessions } from "../bookings/classes";
import { bookingSetup } from "../bookings/setup";
import { courseSetup } from "../courses/setup";
import type { DataStore } from "../data/store";
import type { App } from "../data/types";
import { deliverySettingsOf } from "../delivery/settings";
import { sampleListsOf, type SampleList } from "./lists";
import { removeMaaradSamples } from "./maarad";

/**
 * 110.2 "Remove all samples": a list's sample entries go, with the sample
 * categories nothing else uses and the pictures and files only they used
 * (what the owner kept or reused stays). Entries the owner edited are theirs
 * and stay.
 */

export interface RemoveDeps {
  store: DataStore;
  /** Deletes a saved file (Netlify Blobs, or a folder locally). */
  deleteBlob: (key: string) => Promise<void>;
  now: Date;
}

/** Removes the list's sample entries; returns how many went. */
export async function removeSamples(deps: RemoveDeps, appId: string, list: SampleList): Promise<number> {
  const app = await deps.store.getAppById(appId);
  if (!app) return 0;
  const { removed, assets } = await REMOVERS[list](deps, app);
  if (removed > 0) await deleteUnusedAssets(deps, app, assets);
  return removed;
}

/**
 * Templates = demos: "Remove all sample data", every list's samples at
 * once (an app started from a demo has them in many lists). Returns how
 * many went.
 */
export async function removeAllSamples(deps: RemoveDeps, appId: string): Promise<number> {
  const app = await deps.store.getAppById(appId);
  if (!app) return 0;
  let removed = 0;
  // The team before the services, the courses before their teachers: what points at a sample goes first.
  for (const list of [...sampleListsOf(app)].reverse()) removed += await removeSamples(deps, appId, list);
  return removed;
}

interface Removed {
  removed: number;
  /** The asset IDs the removed entries named. */
  assets: string[];
}

const REMOVERS: Record<SampleList, (deps: RemoveDeps, app: App) => Promise<Removed>> = {
  async teachers({ store, now }, app) {
    const teachers = (await store.listTeachers(app.id)).filter((t) => t.sample);
    for (const t of teachers) await store.deleteTeacher(app.id, t.id);
    // Courses the owner kept lose the sample teacher: they're the academy's own.
    const gone = new Set(teachers.map((t) => t.id));
    const setup = courseSetup(app);
    if (setup.courses.some((c) => c.teacherId && gone.has(c.teacherId))) {
      await store.updateApp(app.id, { courseSetup: { ...setup, courses: setup.courses.map((c) => (c.teacherId && gone.has(c.teacherId) ? { ...c, teacherId: null } : c)) } }, now);
    }
    return { removed: teachers.length, assets: teachers.map((t) => t.photoAssetId).filter((id): id is string => !!id) };
  },

  async courses({ store, now }, app) {
    const setup = courseSetup(app);
    const samples = setup.courses.filter((c) => c.sample);
    if (!samples.length) return { removed: 0, assets: [] };
    const courses = setup.courses.filter((c) => !c.sample);
    const used = new Set(courses.flatMap((c) => c.categoryIds));
    const categories = setup.categories.filter((c) => !c.sample || used.has(c.id));
    await store.updateApp(app.id, { courseSetup: { ...setup, courses, categories } }, now);
    return { removed: samples.length, assets: samples.map((c) => c.imageAssetId).filter((id): id is string => !!id) };
  },

  async products({ store, now }, app) {
    const products = await store.listCatalogProducts(app.id);
    const samples = products.filter((p) => p.sample);
    for (const p of samples) await store.deleteCatalogProduct(app.id, p.id);
    const used = new Set(products.filter((p) => !p.sample).flatMap((p) => p.categoryIds));
    for (const c of await store.listCatalogCategories(app.id)) if (c.sample && !used.has(c.id)) await store.deleteCatalogCategory(app.id, c.id, now);
    // 289 And Maarad's sample boutiques, its sample flash sale and its unused code.
    const market = await removeMaaradSamples(store, app, new Set(samples.map((p) => p.id)));
    return { removed: samples.length + market.removed, assets: [...samples.flatMap((p) => p.imageAssetIds), ...market.assets] };
  },

  async services({ store, now }, app) {
    const setup = bookingSetup(app);
    const samples = setup.services.filter((s) => s.sample);
    if (!samples.length) return { removed: 0, assets: [] };
    const gone = new Set(samples.map((s) => s.id));
    const services = setup.services.filter((s) => !s.sample);
    const used = new Set(services.map((s) => s.categoryId));
    const next = {
      ...setup,
      services,
      categories: setup.categories.filter((c) => !c.sample || used.has(c.id)),
      staff: setup.staff.map((m) => ({ ...m, serviceIds: m.serviceIds.filter((id) => !gone.has(id)) })),
      classTemplates: setup.classTemplates.filter((t) => !gone.has(t.serviceId)),
    };
    await store.updateApp(app.id, { bookingSetup: next }, now);
    // 180.22 The sample timetable's classes go with it (empty ones; a booked one stays for the business to call off).
    await syncClassSessions(store, { id: app.id, bookingSetup: next }, now);
    return { removed: samples.length, assets: samples.map((s) => s.imageAssetId).filter((id): id is string => !!id) };
  },

  async staff({ store, now }, app) {
    const setup = bookingSetup(app);
    const samples = setup.staff.filter((m) => m.sample);
    if (!samples.length) return { removed: 0, assets: [] };
    const gone = new Set(samples.map((m) => m.id));
    const next = { ...setup, staff: setup.staff.filter((m) => !m.sample), classTemplates: setup.classTemplates.filter((t) => !gone.has(t.staffId)) };
    await store.updateApp(app.id, { bookingSetup: next }, now);
    await syncClassSessions(store, { id: app.id, bookingSetup: next }, now);
    return { removed: samples.length, assets: samples.map((m) => m.imageAssetId).filter((id): id is string => !!id) };
  },

  async listings({ store }, app) {
    const samples = (await store.listListings(app.id)).filter((l) => l.sample);
    for (const l of samples) await store.deleteListing(app.id, l.id);
    return { removed: samples.length, assets: samples.flatMap((l) => l.imageAssetIds) };
  },

  async articles({ store }, app) {
    const articles = await store.listArticles(app.id);
    const samples = articles.filter((a) => a.sample);
    for (const a of samples) await store.deleteArticle(app.id, a.id);
    const used = new Set(articles.filter((a) => !a.sample).flatMap((a) => a.categoryIds));
    for (const c of await store.listArticleCategories(app.id)) if (c.sample && !used.has(c.id)) await store.deleteArticleCategory(app.id, c.id);
    return { removed: samples.length, assets: samples.map((a) => a.imageAssetId).filter((id): id is string => !!id) };
  },

  async events({ store }, app) {
    // Their ticket types (and any test tickets) go with them.
    const samples = (await store.listEvents(app.id)).filter((e) => e.sample);
    for (const e of samples) await store.deleteEvent(app.id, e.id);
    return { removed: samples.length, assets: samples.flatMap((e) => e.imageAssetIds) };
  },

  async campaigns({ store }, app) {
    const samples = (await store.listCampaigns(app.id)).filter((c) => c.sample);
    for (const c of samples) await store.deleteCampaign(app.id, c.id);
    return { removed: samples.length, assets: samples.flatMap((c) => c.imageAssetIds) };
  },

  async delivery_services({ store }, app) {
    const samples = (await store.listDeliveryServices(app.id)).filter((s) => s.sample);
    for (const s of samples) await store.deleteDeliveryService(app.id, s.id);
    return { removed: samples.length, assets: samples.map((s) => s.imageAssetId).filter((id): id is string => !!id) };
  },

  async restaurants({ store, now }, app) {
    const restaurants = await store.listRestaurants(app.id);
    const samples = restaurants.filter((r) => r.sample);
    const assets: string[] = [];
    for (const r of samples) {
      const menu = await store.getRestaurantMenu(app.id, r.id);
      for (const dish of menu?.sections.flatMap((s) => s.dishes) ?? []) if (dish.imageAssetId) assets.push(dish.imageAssetId);
      if (r.logoAssetId) assets.push(r.logoAssetId);
      if (r.coverAssetId) assets.push(r.coverAssetId);
      // 115 A shop's departments' and products' pictures (Zad Market's drawings).
      for (const d of await store.listMarketDepartments(app.id, r.id)) if (d.imageAssetId) assets.push(d.imageAssetId);
      for (let page = 1; ; page++) {
        const found = await store.listMarketProducts({ appId: app.id, vendorId: r.id, page, perPage: 200 });
        for (const p of found.items) if (p.imageAssetId) assets.push(p.imageAssetId);
        if (found.items.length < 200) break;
      }
      await store.deleteRestaurant(app.id, r.id);
    }
    // The sample cuisines no restaurant left is filed under.
    const settings = deliverySettingsOf(await store.getDeliverySettings(app.id));
    const used = new Set(restaurants.filter((r) => !r.sample).flatMap((r) => r.cuisines));
    const cuisines = (settings.cuisines ?? []).filter((c) => !c.sample || used.has(c.id));
    if (cuisines.length !== (settings.cuisines ?? []).length) await store.saveDeliverySettings(app.id, { ...settings, cuisines }, now);
    return { removed: samples.length, assets };
  },

  async vehicle_types({ store, now }, app) {
    const samples = (await store.listVehicleTypes(app.id)).filter((t) => t.sample);
    for (const t of samples) await store.deleteVehicleType(app.id, t.id, now);
    return { removed: samples.length, assets: samples.map((t) => t.imageAssetId).filter((id): id is string => !!id) };
  },

  async school({ store, now }, app) {
    const settings = await store.getSchoolSettings(app.id);
    const made = settings?.sampleSchool;
    if (!settings || !made) return { removed: 0, assets: [] };
    const marked = new Set(made.personIds);
    const people = await store.listSchoolPeople(app.id);
    const samples = people.filter((p) => marked.has(p.id));
    for (const p of samples) await store.deleteSchoolPerson(app.id, p.id);
    // A sample class the owner put their own people in is theirs now, and so is a subject one of the classes left still has lessons of.
    const kept = new Set(people.filter((p) => !marked.has(p.id) && p.classId !== null).map((p) => p.classId));
    for (const id of made.classIds) if (!kept.has(id)) await store.deleteSchoolClass(app.id, id);
    const used = new Set((await store.listSchoolPeriods(app.id)).map((p) => p.subjectId));
    for (const id of made.subjectIds) if (!used.has(id)) await store.deleteSchoolSubject(app.id, id);
    const rest = { ...settings };
    delete rest.sampleSchool;
    await store.saveSchoolSettings(app.id, rest, now);
    return { removed: samples.length, assets: [] };
  },

  async school_news({ store }, app) {
    const samples = (await store.listSchoolAnnouncements(app.id)).filter((a) => a.sample);
    for (const a of samples) await store.deleteSchoolAnnouncement(app.id, a.id);
    return { removed: samples.length, assets: [] };
  },
  // 126 A sample hotel goes with its rooms and reviews; the photos with it.
  async hotels({ store }, app) {
    const samples = (await store.listTravelHotels(app.id)).filter((h) => h.sample);
    const rooms = (await store.listTravelRooms(app.id)).filter((r) => samples.some((h) => h.id === r.hotelId));
    for (const h of samples) await store.deleteTravelHotel(app.id, h.id);
    return { removed: samples.length, assets: [...samples.flatMap((h) => h.photos), ...rooms.flatMap((r) => r.photos)] };
  },
  async flights({ store, now }, app) {
    // A sample flight someone booked stays, the booking's.
    const samples = (await store.listTravelFlights(app.id)).filter((f) => f.sample);
    let removed = 0;
    for (const f of samples) {
      if ((await store.listTravelHolds(app.id, { flightIds: [f.id] }, now)).length) continue;
      await store.deleteTravelFlight(app.id, f.id);
      removed++;
    }
    return { removed, assets: [] };
  },
  // 260 B A sample car goes with its photos (its rentals, test drives and inquiries keep their own copy).
  async showroom_cars({ store }, app) {
    const samples = (await store.listShowroomVehicles(app.id)).filter((v) => v.sample);
    for (const v of samples) await store.deleteShowroomVehicle(app.id, v.id);
    return { removed: samples.length, assets: samples.flatMap((v) => v.photos) };
  },
  // 331 Sample services and professionals; the ones a request names stay.
  async home_services(_, app) {
    return { removed: await removeHomeServicesSamples(await getHomeServicesStore(), app.id), assets: [] };
  },
  // 310 A sample project goes with its buildings, models and homes, and a sample property; the ones a client took stay, theirs.
  async realty_projects(_, app) {
    const realty = await getRealtyStore();
    const [projects, units, models] = await Promise.all([realty.listProjects(app.id), realty.listUnits({ appId: app.id }), realty.listModels(app.id)]);
    const assets: string[] = [];
    let removed = 0;
    for (const p of projects.filter((p) => p.sample && !units.some((u) => u.projectId === p.id && u.leadId !== null))) {
      await realty.deleteProject(app.id, p.id);
      const own = models.filter((m) => m.projectId === p.id);
      assets.push(...p.photos, ...(p.picture ? [p.picture] : []), ...own.flatMap((m) => [...m.photos, ...(m.floorPlan ? [m.floorPlan] : []), ...(m.rooms ?? []).map((r) => r.picture)]));
      removed += 1;
    }
    for (const u of units.filter((u) => u.sample && u.projectId === null && u.leadId === null)) {
      if (!(await realty.deleteUnit(app.id, u.id))) continue;
      assets.push(...u.photos, ...(u.rooms ?? []).map((r) => r.picture));
      removed += 1;
    }
    return { removed, assets };
  },
};

/** The removed entries' files that nothing of the account names any more (its apps' rows and pages, deleted apps' too). */
async function deleteUnusedAssets(deps: RemoveDeps, app: App, candidates: string[]): Promise<void> {
  const ids = new Set(candidates.map((id) => id.toLowerCase()));
  if (!ids.size) return;
  const used = new Set<string>();
  for (const other of await deps.store.listAppsByClientIncludingDeleted(app.clientId)) {
    for (const id of await deps.store.listAppAssetReferences(other.id)) used.add(id.toLowerCase());
  }
  for (const asset of await deps.store.listAssetsByClient(app.clientId)) {
    const id = asset.id.toLowerCase();
    if (!ids.has(id) || used.has(id)) continue;
    await deps.deleteBlob(asset.blobKey);
    await deps.store.deleteAsset(asset.id);
  }
}
