import { teamCan } from "../../team/permissions";
import type { App } from "../../data/types";
import type { OwnerContext } from "../http";
import { COLLECTIONS } from "./collections";
import type { Collection } from "./types";

/** 315 The kinds of entry of an app that the person's role reaches, not those under another entry. */
export const collectionsOf = (ctx: OwnerContext, app: App): Collection[] => COLLECTIONS.filter((x) => !x.parent && x.listed !== false && (x.has?.(app) ?? true) && teamCan(ctx.access, x.permission, app.id));
