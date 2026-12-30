import type { Collection } from "../types";
import { SCHOOL_BEHAVIOUR, SCHOOL_CALENDAR, SCHOOL_CHECKIN, SCHOOL_FAMILIES, SCHOOL_NEWS } from "./school-life";
import { SCHOOL_FEES, SCHOOL_SALARIES } from "./school-money";
import { SCHOOL_PEOPLE, SCHOOL_PEOPLE_SETTINGS } from "./school-people";
import { SCHOOL_BUS, SCHOOL_LIBRARY, SCHOOL_LIBRARY_SETTINGS } from "./school-services";
import { SCHOOL_SETTINGS } from "./school-settings";
import { SCHOOL_STUDY } from "./school-study";
import { SCHOOL_TEACHING, SCHOOL_TEACHING_SETTINGS } from "./school-teaching";
import { SCHOOL_UNIVERSITY, SCHOOL_UNIVERSITY_SETTINGS } from "./school-university";

/** 315 A school (105.4, 113) in full: what a day needs first, then as the dashboard's menu has it. */
export const SCHOOL: readonly Collection[] = [
  ...SCHOOL_PEOPLE,
  ...SCHOOL_STUDY,
  ...SCHOOL_CALENDAR,
  ...SCHOOL_CHECKIN,
  ...SCHOOL_NEWS,
  ...SCHOOL_FEES,
  ...SCHOOL_BEHAVIOUR,
  ...SCHOOL_FAMILIES,
  ...SCHOOL_TEACHING,
  ...SCHOOL_BUS,
  ...SCHOOL_LIBRARY,
  ...SCHOOL_SALARIES,
  ...SCHOOL_UNIVERSITY,
  ...SCHOOL_SETTINGS,
  ...SCHOOL_PEOPLE_SETTINGS,
  ...SCHOOL_TEACHING_SETTINGS,
  ...SCHOOL_LIBRARY_SETTINGS,
  ...SCHOOL_UNIVERSITY_SETTINGS,
];
