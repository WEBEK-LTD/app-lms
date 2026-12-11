import type { ShowroomInquiry, ShowroomRental, ShowroomSellRequest, ShowroomTestDrive, ShowroomVehicle } from "../data/types";

/**
 * 260 The showroom's rows as MariaDB keeps them: the columns that are looked
 * up, the rest of each row in its `data` (JSON). Dates inside `data` are
 * ISO strings already.
 */

const VEHICLE_COLUMNS = ["id", "appId", "listing", "status", "active", "featured", "position", "sample", "createdAt", "updatedAt"] as const;
const RENTAL_COLUMNS = ["id", "appId", "vehicleId", "userId", "reference", "status", "pickupDate", "returnDate", "holdUntil", "sample", "createdAt", "updatedAt"] as const;
const TEST_DRIVE_COLUMNS = ["id", "appId", "vehicleId", "userId", "status", "startsAt", "createdAt", "updatedAt"] as const;
const SELL_COLUMNS = ["id", "appId", "userId", "status", "createdAt", "updatedAt"] as const;
const INQUIRY_COLUMNS = ["id", "appId", "vehicleId", "userId", "status", "createdAt", "updatedAt"] as const;

export type ShowroomVehicleData = Omit<ShowroomVehicle, (typeof VEHICLE_COLUMNS)[number]>;
export type ShowroomRentalData = Omit<ShowroomRental, (typeof RENTAL_COLUMNS)[number]>;
export type ShowroomTestDriveData = Omit<ShowroomTestDrive, (typeof TEST_DRIVE_COLUMNS)[number]>;
export type ShowroomSellData = Omit<ShowroomSellRequest, (typeof SELL_COLUMNS)[number]>;
export type ShowroomInquiryData = Omit<ShowroomInquiry, (typeof INQUIRY_COLUMNS)[number]>;

function without<T extends object, K extends keyof T>(value: T, keys: readonly K[]): Omit<T, K> {
  const copy = { ...value };
  for (const key of keys) delete copy[key];
  return copy;
}

export const vehicleData = (v: Partial<ShowroomVehicle>) => without(v as ShowroomVehicle, VEHICLE_COLUMNS) as Partial<ShowroomVehicleData>;
export const rentalData = (r: Partial<ShowroomRental>) => without(r as ShowroomRental, RENTAL_COLUMNS) as Partial<ShowroomRentalData>;
export const testDriveData = (d: Partial<ShowroomTestDrive>) => without(d as ShowroomTestDrive, TEST_DRIVE_COLUMNS) as Partial<ShowroomTestDriveData>;
export const sellData = (r: Partial<ShowroomSellRequest>) => without(r as ShowroomSellRequest, SELL_COLUMNS) as Partial<ShowroomSellData>;
export const inquiryData = (i: Partial<ShowroomInquiry>) => without(i as ShowroomInquiry, INQUIRY_COLUMNS) as Partial<ShowroomInquiryData>;
