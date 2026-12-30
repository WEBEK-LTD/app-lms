import type { DataStore } from "../data/store";
import type { App } from "../data/types";
import type { Deps } from "./leads";
import { tellClient } from "./notify";
import type { RealtyLead, RealtySettings, RealtyViewing, RealtyViewingStatus } from "./types";
import { bookViewing, setViewing } from "./viewings";

/** 310 The visits the office writes and answers, from the dashboard or the agent's phone, with the client told in their app. */
export interface VisitDeps extends Deps {
  app: App;
  data: DataStore;
  settings: RealtySettings;
}

async function tellVisit({ app, data, settings }: VisitDeps, viewing: RealtyViewing, lead: RealtyLead) {
  if (viewing.status !== "confirmed" && viewing.status !== "cancelled") return;
  await tellClient(data, app, { userId: viewing.userId ?? lead.userId, lang: viewing.lang }, viewing.status === "confirmed" ? "viewing_confirmed" : "viewing_cancelled", { what: viewing.what, at: viewing.at, timeZone: settings.timeZone, viewingId: viewing.id });
}

const isId = (n: unknown): n is number => typeof n === "number" && Number.isSafeInteger(n) && n > 0;

/** A visit the office writes: agreed already. No unit: the project; neither: the office itself. */
export async function writeVisit(deps: VisitDeps, lead: RealtyLead, input: { at: string; unitId: number | null; projectId: number | null; note: string }): Promise<"ok" | "date" | "visitPast" | "gone" | "many"> {
  const { store, app, settings, now } = deps;
  const at = new Date(input.at);
  if (!input.at || Number.isNaN(at.getTime())) return "date";
  if (at.getTime() < now.getTime() - 3_600_000) return "visitPast";
  const unit = isId(input.unitId) ? await store.getUnit(app.id, input.unitId) : null;
  const projectId = unit ? unit.projectId : isId(input.projectId) ? input.projectId : null;
  const project = projectId === null ? null : await store.getProject(app.id, projectId);
  if ((input.unitId !== null && !unit) || (projectId !== null && !project)) return "gone";
  const what = [unit ? (unit.title ?? unit.code) : null, project?.name].filter(Boolean).join(" · ") || settings.name || app.appName || "—";
  const made = await bookViewing(deps, lead, { unitId: unit?.id ?? null, projectId: project?.id ?? null, what, at, note: input.note, status: "confirmed" }, settings);
  if (typeof made === "string") return "many";
  await tellVisit(deps, made, lead);
  return "ok";
}

export async function answerVisit(deps: VisitDeps, viewing: RealtyViewing, lead: RealtyLead, status: Exclude<RealtyViewingStatus, "requested">): Promise<"ok" | "gone" | "visitAhead"> {
  // What hasn't happened yet can't have been done.
  if ((status === "done" || status === "missed") && viewing.at > deps.now) return "visitAhead";
  const next = await setViewing(deps, viewing.appId, viewing.id, status);
  if (!next) return "gone";
  // Nobody is told of a visit whose time has passed.
  if (next.at > deps.now) await tellVisit(deps, next, lead);
  return "ok";
}
