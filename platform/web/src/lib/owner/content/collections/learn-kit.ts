import { appZone } from "../../../analytics/zone";
import { localParts } from "../../../courses/builder";
import { courseSetup } from "../../../courses/setup";
import type { App, Course, CourseSetup, CourseTopic, HostedUser } from "../../../data/types";
import { appUrl } from "../../../env";
import { linkFor, siteLinkBase, yallappLinkBase, type LinkKind } from "../../../links/table";
import { fileUrl, isPublic, mediaLink, parseMediaLink, PUBLIC_LINK_SECONDS } from "../../../media/files";
import { notFound } from "../../http";
import { day, dayTime, idOf } from "../build";
import type { Content, Option, Sent } from "../types";

/** 315 What the academies' and articles' collections (learn-*.ts) share. */

export const hasCourses = (app: App) => app.connector?.kind === "courses";

export const setupOf = (c: Content): CourseSetup => courseSetup(c.app);

/** The course of this ID in the app, or null. */
export const courseOf = (c: Content, id: string | null | undefined): Course | null => {
  const n = idOf(id);
  return n === null ? null : (setupOf(c).courses.find((x) => x.id === n) ?? null);
};

/** The course an entry's list or form was opened from. */
export function parentCourse(c: Content): Course {
  const course = courseOf(c, c.parent);
  if (!course) throw notFound();
  return course;
}

/** A section by its ID (one counter gives the academy all its IDs), with its course. */
export function topicOf(c: Content, id: string | null | undefined): { course: Course; topic: CourseTopic } | null {
  const n = idOf(id);
  for (const course of n === null ? [] : setupOf(c).courses) {
    const topic = course.topics.find((t) => t.id === n);
    if (topic) return { course, topic };
  }
  return null;
}

export const zoneOf = (c: Content): Promise<string> => appZone(c.store, c.app);

/** The day of an instant in the app's time zone. */
export const zoneDay = (c: Content, at: string | Date | null | undefined, zone: string): string | null => (at ? day(c, localParts(typeof at === "string" ? at : at.toISOString(), zone).date) : null);
export const zoneTime = (c: Content, at: string | Date | null | undefined, zone: string): string | null => dayTime(c, at, zone);

/** An entry's page, as the app's shared links are. */
export function webLink(c: Content, kind: LinkKind, id: string | number): string {
  const base = (c.app.backend === "wordpress" ? siteLinkBase(c.app.siteUrl) : null) ?? yallappLinkBase(c.owner.deps.baseUrl, c.app.id);
  return linkFor(base, kind, id);
}

/** One picture of the dashboard's forms: a new one under `name`, or `remove` ticked when it was taken away. */
export function onePicture(sent: Sent, data: FormData, before: string | null | undefined, name: string, remove: string): void {
  const p = sent.pictures[name] ?? { kept: [], added: [] };
  if (p.added[0]) data.set(name, p.added[0]);
  else if (before && !p.kept.includes(before)) data.set(remove, "on");
}

/** Boxes of entries: each option's own name is `<name>_<id>`; the dashboard's form sends the ticked IDs under `name`. */
export const boxes = (name: string, entries: readonly { id: number; label: string }[]): Option[] => entries.map((e) => ({ value: `${name}_${e.id}`, label: e.label }));
export const ticked = (name: string, ids: readonly number[] | undefined): Record<string, string> => Object.fromEntries((ids ?? []).map((id) => [`${name}_${id}`, "on"]));
export function sendBoxes(sent: Sent, data: FormData, name: string): void {
  for (const key of Object.keys(sent.values)) {
    const id = key.startsWith(`${name}_`) ? idOf(key.slice(name.length + 1)) : null;
    if (id !== null && sent.values[key] === "on") data.append(name, String(id));
  }
}

/** A link to a file of the Media library that opens for the business: signed for a few hours when it isn't public. */
export async function openLink(c: Content, url: string): Promise<string> {
  const id = parseMediaLink(url, appUrl());
  const storage = c.owner.deps.media;
  const file = id && storage ? await c.store.getMediaFile(c.app.id, id) : null;
  return file && storage && file.status === "ready" && !isPublic(file) ? fileUrl(storage, file, { ttlSeconds: PUBLIC_LINK_SECONDS }).url : url;
}
export const openFile = (c: Content, fileId: string): Promise<string> => openLink(c, mediaLink(appUrl(), fileId));

/** The Media library's files of these kinds, to choose one; each option's value is its link. */
export async function mediaOptions(c: Content, kinds: readonly ("video" | "image" | "pdf")[]): Promise<Option[]> {
  const files = await c.store.listMediaFiles(c.app.id, { status: "ready", limit: 200 });
  return files.filter((f) => f.source === "library" && (kinds as readonly string[]).includes(f.kind)).map((f) => ({ value: mediaLink(appUrl(), f.id), label: f.name }));
}

/** People of the app by their IDs. */
export async function usersOf(c: Content, ids: readonly (number | null)[]): Promise<Map<number, HostedUser>> {
  const wanted = [...new Set(ids.filter((id): id is number => id !== null))];
  const found = await Promise.all(wanted.map((id) => c.store.getHostedUser(c.app.id, id)));
  return new Map(found.filter((u): u is HostedUser => u !== null).map((u) => [u.id, u]));
}

/** 110.2 The mark of a sample entry. */
export const sampleMark = (c: Content, entry: { sample?: boolean }): string | false => entry.sample === true && c.t("samples.badge");
