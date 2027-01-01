import type { AdminPermission, AdminRole } from "../../admin/permissions";
import type { Act, Base, Collection } from "../../owner/content/types";
import type { StaffContext } from "../api/http";

/**
 * 326 The admin inside Yallapp Business: every page of it described for the
 * phone, as the owner's content is (lib/owner/content). It reads through the
 * store as the admin's page does and changes only through the admin's own
 * server actions, as the person of the token, with their role.
 */
export interface AdminContent extends Base {
  staff: StaffContext;
  role: AdminRole;
  may: (permission: AdminPermission) => boolean;
  /** A text of the app in the person's language: English, Arabic, Turkish (the rest read English). */
  w: (english: string, arabic: string, turkish: string) => string;
}

export type AdminCollection = Collection<AdminContent, AdminPermission, StaffContext>;
export type AdminAct = Act<AdminContent, AdminPermission, StaffContext>;

/** What an action of the admin answers, in Arabic and Turkish; `{}` stands for what changes in it (a name, a number). */
export type Says = readonly [english: string, arabic: string, turkish: string];

/** One area of the admin (collections/<area>.ts). */
export interface AdminArea {
  collections: AdminCollection[];
  says?: readonly Says[];
  /**
   * The admin's pages it stands for: the page's folder under `app/admin`
   * ("" is the Overview) and where the phone has it. A test asks that no page is missing.
   */
  pages: Record<string, string>;
}
