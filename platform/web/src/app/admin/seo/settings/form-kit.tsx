import type { ReactNode } from "react";
import { saveSeoSiteSectionAction, undoSeoSiteSectionAction } from "@/app/actions/admin-seo-site";
import { Icon } from "@/components/icon";
import { btn, formatDateTime } from "@/components/ui";
import { can } from "@/lib/admin/permissions";
import { requireAdmin } from "@/lib/auth/session";
import { getStore } from "@/lib/data";
import { readSeoSiteSettings } from "@/lib/seo-bot/site-cache";
import type { SeoSettingSection, SeoSiteSettings } from "@/lib/seo-bot/site-settings";
import type { SeoSettingRow } from "@/lib/seo-bot/types";

/** 280 Admin › SEO › Settings' sections: what each page reads, its form, its last change with an undo, and the fields. */

export interface SectionData {
  edit: boolean;
  settings: SeoSiteSettings;
  rows: SeoSettingRow[];
}

/** The signed-in admin's rights and the saved settings (read now, not from the website's cache). */
export async function sectionData(): Promise<SectionData> {
  const { adminRole } = await requireAdmin();
  const store = await getStore();
  const [settings, rows] = await Promise.all([readSeoSiteSettings(store), store.listSeoSettings()]);
  return { edit: can(adminRole, "seo.manage"), settings, rows };
}

/** A section's form: its fields, posted to the server (which checks them all again), and Save. */
export function SectionForm({ section, from, edit, children, label = "Save" }: { section: SeoSettingSection; from: string; edit: boolean; children: ReactNode; label?: string }) {
  return (
    <form action={saveSeoSiteSectionAction} className="flex flex-col gap-5">
      <input type="hidden" name="section" value={section} />
      <input type="hidden" name="from" value={from} />
      {children}
      {edit ? (
        <div>
          <button type="submit" className={`${btn.primary} h-11`}>
            <Icon name="check" size={18} />
            {label}
          </button>
        </div>
      ) : null}
    </form>
  );
}

/** Who changed the section last and when, with an undo of that change. */
export function LastChange({ section, rows, from, edit }: { section: SeoSettingSection; rows: SeoSettingRow[]; from: string; edit: boolean }) {
  const row = rows.find((r) => r.section === section);
  if (!row) return <p className="m-0 text-xs text-muted">Not changed yet: the website uses what it did before these settings.</p>;
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-sand px-3 py-2 text-xs text-muted">
      <span className="flex items-center gap-1.5">
        <Icon name="history" size={16} />
        Last changed by <span className="font-semibold break-all text-ink-3">{row.updatedBy}</span> on {formatDateTime(new Date(row.updatedAt))}
      </span>
      {edit && row.previous !== null && row.previous !== undefined ? (
        <form action={undoSeoSiteSectionAction}>
          <input type="hidden" name="section" value={section} />
          <input type="hidden" name="from" value={from} />
          <button type="submit" className={`${btn.pill} h-8`}>
            <Icon name="undo" size={16} />
            Undo the last change
          </button>
        </form>
      ) : null}
    </div>
  );
}

/** A labelled field with a line under it. */
export function Field({ label, hint, children, wide = false }: { label: ReactNode; hint?: ReactNode; children: ReactNode; wide?: boolean }) {
  return (
    <label className={`flex min-w-0 flex-col gap-1.5 text-sm font-semibold ${wide ? "basis-full" : "min-w-[220px] flex-1"}`}>
      {label}
      {children}
      {hint ? <span className="text-xs leading-relaxed font-normal text-muted">{hint}</span> : null}
    </label>
  );
}

/** A switch as a checkbox; the hidden "0" before it is what's sent when it isn't ticked. */
export function Switch({ name, on, title, hint }: { name: string; on: boolean; title: ReactNode; hint?: ReactNode }) {
  return (
    <label className="flex items-start gap-2.5 text-sm">
      <input type="hidden" name={name} value="0" />
      <input type="checkbox" name={name} value="1" defaultChecked={on} className="mt-1" />
      <span>
        <span className="block font-semibold">{title}</span>
        {hint ? <span className="block text-muted">{hint}</span> : null}
      </span>
    </label>
  );
}

export const input = "input w-full font-normal";
export const textarea = "input w-full min-h-[96px] resize-y py-2.5 font-normal leading-relaxed";
