import { actAs } from "../../auth/acting";
import type { ClientContext } from "../../auth/session";
import type { App } from "../../data/types";
import type { FormState } from "../../forms";
import { appStateOf } from "../account";
import { invalid, notAllowed, notFound, OwnerError, type OwnerContext } from "../http";
import type { Runs } from "./types";

/** 315 Runs one of the dashboard's server actions for the person on the phone, and says how it ended. */

/** The context a browser's session would give them on this app (lib/auth/session.ts `getClientContext`). */
export function clientContextOf(owner: OwnerContext, app: App): ClientContext {
  const business = owner.businesses.find((b) => b.client.id === owner.client.id)!;
  return {
    user: business.owner,
    staff: owner.staff ?? null,
    member: business.member ? owner.user : null,
    access: owner.access,
    businesses: [],
    agency: null,
    client: owner.client,
    apps: owner.apps,
    app,
    license: owner.licenses.find((l) => l.appId === app.id) ?? null,
    state: appStateOf(owner, app),
    account: owner.state,
    licenses: owner.licenses,
  };
}

/** Where a server action sent the browser; null when it was another error. */
export function redirectedTo(error: unknown): string | null {
  const digest = typeof error === "object" && error !== null && "digest" in error ? String((error as { digest: unknown }).digest) : "";
  if (!digest.startsWith("NEXT_REDIRECT;")) return null;
  // NEXT_REDIRECT;<type>;<url>;<status>;
  return digest.split(";").slice(2, -2).join(";");
}

export interface Ran {
  /** Where the dashboard would have gone (a new entry's page). */
  to: string | null;
  message: string | null;
  /** 326 What the action returned, for what is shown after it. */
  state: FormState | void;
}

export async function runAction(owner: OwnerContext, app: App, action: Runs, data: FormData): Promise<Ran> {
  let state: FormState | void;
  try {
    state = await actAs({ kind: "client", context: clientContextOf(owner, app) }, () => action(data, owner));
  } catch (error) {
    const to = redirectedTo(error);
    if (to === null) throw error;
    if (/[?&]denied=/.test(to)) throw notAllowed();
    // The app isn't of this kind, or the account may not work now: the dashboard's own way out.
    if (to === "/sign-in" || to === "/pending" || to === "/dashboard") throw notFound();
    if (/[?&]archived=1/.test(to)) throw new OwnerError(409, "app_moved", "This app moved to another account. It can be read here, not changed.");
    const refused = /[?&]refused=([a-z_]+)/.exec(to)?.[1];
    if (refused) throw new OwnerError(409, "refused", refused === "taken" ? "It isn't free on those days any more." : "It changed meanwhile. Look at it again.");
    // The marketplace's forms say what is wrong in their page's address.
    const wrong = /[?&]error=([^&#]+)/.exec(to)?.[1];
    if (wrong) throw new OwnerError(409, "refused", decodeURIComponent(wrong));
    // The community's page only says that it didn't work.
    if (/[?&]failed=1/.test(to)) throw new OwnerError(409, "refused", "That didn't work. Please try again.");
    return { to, message: null, state: undefined };
  }
  return endOf(state);
}

/** How an action's form state reads: its errors by field, a refusal, or what it says. */
export function endOf(state: FormState | void): Ran {
  if (!state) return { to: null, message: null, state: undefined };
  if (state.errors && Object.keys(state.errors).length) throw invalid(state.errors, state.message ?? Object.values(state.errors)[0]);
  if (state.message && state.ok !== true) throw new OwnerError(409, "refused", state.message);
  return { to: null, message: state.message ?? null, state };
}
