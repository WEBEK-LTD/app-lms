import type { Collection } from "../types";
import { campaigns, donationSettings, donors } from "./book-campaigns";
import { classBookings, comingClasses, members, membershipRules, plans, timetable } from "./book-classes";
import { attendees, events, eventSettings, ticketTypes } from "./book-events";
import { bookPayments } from "./book-pay";
import { categories, intake, rules, services, staff } from "./book-services";
import { importOf } from "./imports";

/** 315 Bookings of every kind (clinics, gyms, salons…), events & tickets, and charities. */
export const BOOK: readonly Collection[] = [
  services,
  staff,
  importOf("services-import", "services", "bookings"),
  categories,
  intake,
  timetable,
  plans,
  comingClasses,
  classBookings,
  members,
  rules,
  membershipRules,
  events,
  ticketTypes,
  attendees,
  eventSettings,
  campaigns,
  donors,
  donationSettings,
  ...bookPayments,
];
