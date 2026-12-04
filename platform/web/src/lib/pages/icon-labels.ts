import { PAGE_ICONS } from "./icons";

/**
 * 249 #27 The icons the dashboard names by what they show ("Arrow forward",
 * «سهم لقدّام», "İleri ok"), in the dashboard's language
 * (i18n/dashboard/pages.ts `iconName`): the ones offered for tabs and
 * buttons, and the ones Studio's elements start with. Any other icon keeps
 * its Material Symbols name, written with spaces.
 */
export const LABELLED_ICONS = [
  ...PAGE_ICONS,
  "arrow_forward",
  "arrow_back",
  "check_circle",
  "check",
  "chevron_right",
  "add",
  "bolt",
  "verified",
  "auto_awesome",
  "send",
  "local_florist",
  "celebration",
  "work",
  "play_arrow",
] as const;

export type LabelledIcon = (typeof LABELLED_ICONS)[number];

const LABELLED = new Set<string>(LABELLED_ICONS);

/** The icon's name for people: its label in the dashboard's language where it has one. */
export function iconLabel(name: string, label: (key: `pages.iconName.${LabelledIcon}`) => string): string {
  return LABELLED.has(name) ? label(`pages.iconName.${name as LabelledIcon}`) : name.replaceAll("_", " ");
}
