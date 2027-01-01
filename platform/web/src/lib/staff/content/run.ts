import { actAs } from "../../auth/acting";
import type { FormState } from "../../forms";
import { endOf, redirectedTo, type Ran } from "../../owner/content/run";
import type { Runs } from "../../owner/content/types";
import { notFound, OwnerError } from "../../owner/http";
import { roleRefuses, type StaffContext } from "../api/http";

/** 326 Runs one of the admin's server actions as the person on the phone, and says how it ended. */
export async function runAdminAction(staff: StaffContext, action: Runs<StaffContext>, data: FormData): Promise<Ran> {
  let state: FormState | void;
  try {
    state = await asStaff(staff, () => action(data, staff));
  } catch (error) {
    const to = redirectedTo(error);
    if (to === null) throw error;
    if (/[?&]denied=/.test(to)) throw roleRefuses();
    if (/\/admin\/account\?required=1/.test(to)) throw new OwnerError(403, "two_step_required", "The team signs in with two steps. Turn yours on first, in Your account.");
    if (to.startsWith("/sign-in")) throw notFound();
    const wrong = /[?&]error=([^&#]+)/.exec(to)?.[1];
    if (wrong) throw new OwnerError(409, "refused", decodeURIComponent(wrong.replace(/\+/g, " ")));
    return { to, message: null, state: undefined };
  }
  return endOf(state);
}

/** For what reads "who is signed in" itself (an export, a page's own reader). */
export const asStaff = <T>(staff: StaffContext, run: () => Promise<T>): Promise<T> => actAs({ kind: "admin", user: staff.user, role: staff.role }, run);
