// 212
import type { ClickGroup, DayRange, HitEnd, PageGroup, SiteArea, SiteHit, SiteVisit, SpeedRow, VisitFilter, VisitGroup, VisitKey, VisitTotals } from "../site-analytics/types";
import type { ProductReview, ProductReviewInput, ProductReviewPatch, ShopWishlistItem, StockAlert } from "./types";
// 106 Studio Market
import type {
  MarketRating,
  MarketRatingSummary,
  MarketTemplate,
  MarketTemplatePatch,
  MarketTemplateReview,
  MarketTemplateReviewInput,
  MarketTemplateStatus,
  MarketTemplateVersion,
  TemplateApplication,
  TemplateApplicationPatch,
  TemplateDesigner,
  TemplateDesignerPatch,
  TemplateLicence,
  TemplateLicencePatch,
  TemplateLicencePeriod,
  TemplateOrder,
  TemplateOrderPatch,
  TemplateOrderStatus,
  DesignerLedgerEntry,
  DesignerPayout,
  DesignerPayoutDetails,
  DesignerPayoutStatus,
  PayoutDetailsStatus,
} from "./types";
// 106.12 Studio Market discounts
import type { MarketDiscount, MarketDiscountKind } from "./types";
import type { Agency, AgencyAddressPatch, AgencyApplication, AgencyApplicationStatus, AgencyInput, AgencyLedgerEntry, AgencyPatch, AgencyPerson, AgencySale } from "./types";
import type { CatalogOrderLine } from "./types";
import type { StoreWheel, StoreWheelSpin } from "./types";
import type { StoreLive, StoreLiveReminder } from "./types";
import type { YallappSubscription } from "./types";
import type { StoreGroup, StoreGroupDeal, StoreGroupJoin, StoreGroupMember, StoreGroupMemberOutcome, StoreGroupPlace, StoreGroupStatus } from "./types";
import { cancelledVendors } from "./vendor-parts";
import { createHash } from "node:crypto";
import { and, asc, count, desc, eq, getTableColumns, getTableName, gt, gte, inArray, is, isNotNull, isNull, like, lt, lte, ne, not, notInArray, or, sql, type SQL } from "drizzle-orm";
import type { PeriodMonths } from "../billing/periods";
import { drizzle, type MySql2Database } from "drizzle-orm/mysql2";
import { alias, getTableConfig, MySqlTable as MySqlTableClass, type AnyMySqlColumn, type MySqlTable } from "drizzle-orm/mysql-core";
import { APP_TABLES, type AppTableRole } from "../apps/app-tables";
import mysql from "mysql2/promise";
import type { DatabaseConfig } from "../env";
import { newId } from "../crypto/tokens";
import { SAMPLE_RIDER_NAME } from "../rides/sample";
import { membershipToUse } from "../bookings/memberships";
import { clientAccountState, longestLicense } from "../license/status";
import type { BuildConfig } from "../build-config/types";
import * as homeServicesSchema from "../db/home-services-schema";
import * as realtySchema from "../db/realty-schema";
import * as schema from "../db/schema";
import { planFamily, STUDIO_PLANS } from "../plans";
import type { AnalyticsDailyRecord, AnalyticsDailyRow, AnalyticsEventRow, AnalyticsMetric } from "../analytics/types";
import { keptPaymentFact, paymentFact, type AppFact, type BuildFact, type ClientFact, type CommissionFact, type CrashRuns, type MailHour, type MailTotals, type NoticeMailHour, type PaymentFact, type ProductDayCounts, type PublishingFact, type UsageByApp, type UsageByDay, type UsageByKey, type UsageQuery } from "./business-types";
import { websiteOf } from "../app/website";
import type { AppAuthKey, AppLayoutRecord, AppLayoutVersion, AppLayoutVersionSummary, OwnFont, SavedSection, StudioTemplate, StudioDesign, StoreProduct, StorePurchaseRecord, StorePurchaseEvent, StoreBillingItem, BillingSession } from "./types";
import type {
  FoodOrder,
  FoodOrderInput,
  FoodOrderPatch,
  FoodOrderQuery,
  FoodOrderStatus,
  FoodStatementRow,
  Restaurant,
  RestaurantInput,
  RestaurantMenu,
  RestaurantPatch,
  RestaurantStaff,
  RestaurantStaffInput,
  MarketAisle,
  MarketComplaint,
  MarketComplaintInput,
  MarketComplaintPatch,
  MarketComplaintQuery,
  MarketOrder,
  MarketOrderInput,
  MarketOrderPatch,
  MarketOrderQuery,
  MarketOrderStatus,
  WalletEntry,
  MarketApplication,
  MarketApplicationForm,
  MarketApplicationFormInput,
  MarketApplicationFormPatch,
  MarketApplicationInput,
  MarketApplicationPatch,
  MarketApplicationStatus,
  MarketClubMember,
  MarketClubMemberInput,
  MarketClubPlan,
  MarketClubPlanInput,
  MarketClubPlanPatch,
  MarketCoupon,
  MarketCouponInput,
  MarketCouponPatch,
  MarketCouponUse,
  MarketCouponUseResult,
  VendorWebChallenge,
  VendorWebSession,
  MarketDepartment,
  MarketProduct,
  MarketProductInput,
  MarketProductQuery,
} from "./types";
import { dishNamesOf } from "../food/menu";
import type { Ride, RideInput, RidePatch, RideQuery, RideStatementRow, RideStatus, VehicleType, VehicleTypeInput } from "./types";
import type {
  TravelAlert,
  TravelAlertInput,
  TravelBooking,
  TravelBookingInput,
  TravelBookingPatch,
  TravelBookingQuery,
  TravelBookingStatus,
  TravelFlight,
  TravelFlightInput,
  TravelHotel,
  TravelHotelInput,
  TravelReview,
  TravelReviewInput,
  TravelRoom,
  TravelRoomInput,
  TravelSettings,
} from "./types";
import { holdsOf, holdsOn } from "../travel/holds";
import type {
  ShowroomInquiry,
  ShowroomInquiryInput,
  ShowroomInquiryStatus,
  ShowroomQuery,
  ShowroomRental,
  ShowroomRentalInput,
  ShowroomRentalPatch,
  ShowroomRentalStatus,
  ShowroomSellRequest,
  ShowroomSellRequestInput,
  ShowroomSellStatus,
  ShowroomSettings,
  ShowroomTestDrive,
  ShowroomTestDriveInput,
  ShowroomTestDriveStatus,
  ShowroomVehicle,
  ShowroomVehicleInput,
} from "./types";
import { rentalHoldsOn, testDriveWindow } from "../showroom/holds";
import { inquiryData, rentalData, sellData, testDriveData, vehicleData, type ShowroomInquiryData, type ShowroomRentalData, type ShowroomSellData, type ShowroomTestDriveData, type ShowroomVehicleData } from "../showroom/rows";
import { alertData, bookingColumns, bookingData, flightData, hotelData, reviewData, roomData, type TravelAlertData, type TravelBookingData, type TravelFlightData, type TravelHotelData, type TravelReviewData, type TravelRoomData } from "../travel/rows";
import type { AppDeletion, AppDeletionStatus, AppMoveRequest, AppMoveStatus, KeptBillingRecord } from "./types";
import type { AppStory, GiftOccasion, StoreDelivery, StoreFlashSale, StoreOffer, StorePlatformOrder, StorePlatformOrderStatus } from "./types";
import type { AppFirebaseApp, FirebaseAppPlatform, FirebaseAppVariant, FirebaseProject, PlatformKeyPurpose, PlatformSigningKey } from "./types";
import { firebaseAppOrder } from "../firebase/order";
import type { CourierAccount, CourierChallenge, CourierDevice, CourierDevicePatch } from "./types";
// 114 Email campaigns
import type { BotPhrase, BotUnmatched, BotUnmatchedStatus } from "../bot/types";
import type { SeoChange, SeoField, SeoOverride, SeoRankDay, SeoRedirect, SeoRun, SeoRunListItem, SeoSettingRow, SeoSpeed, SeoWeeklyReport } from "../seo-bot/types";
import type { SiteDocument, SitePageRecord, SitePageVersion, SitePageWrite } from "../site-editor/types";
import type { SiteOrder, SiteOrderGroup, SiteOrderInput } from "./site-order-types";
import type { Lang } from "../../i18n/config";
import type { DemoVisit, LiveActivityEntry } from "../live-activity/types";
import type { SiteReview } from "../reviews/types";
import type { MatchedStep } from "../bot/intents";
import type { MailCampaign, MailCampaignStatus, MailContact, MailEvent, MailEventStats, MailRecipient, MailRecipientStatus, MailRun, MailSegment, MailSuppression, MailTemplate } from "../mailing/types";
import type { ChatConversation, ChatConversationKind, ChatConversationPatch, ChatMember, ChatMemberSource, ChatMessage, ChatParticipant, ChatReport, ChatReportOutcome, ChatSession, ChatUploadInfo } from "./types";
import type { AppError, ClientMilestone, JobRun, MilestoneKind, ProductDay, RekeyCell, TeamAlert, TeamAlertKind, WatchedJob } from "./types";
import { candidatesIn, needsRekey } from "../crypto/rekey";
import { assetIdsIn } from "./asset-ids";
import { categoryOrder } from "../catalog/bulk";
import { storyOrder } from "../stories/order";
import type { PushAudience } from "./types";
import type { CourseAnswer, CourseAnswerInput, CourseQuestion, CourseQuestionInput, CourseQuestionStatus, CourseReview, CourseReviewPatch, MemberCheckIn } from "./types";
import type { MoreStore, MoreStoresRow, PublishingEvent, PublishingRequest, PublishingTrack, ReviewsRow } from "./types";
import type {
  AppPatch,
  BuildPatch,
  ClaimResult,
  ClientAppRow,
  ClientFilter,
  ClientPatch,
  ClientRow,
  DataStore,
  HostedDevicePatch,
  LicensePatch,
  LicenseRead,
  PackChange,
  TimeGiven,
  ReleasePatch,
  SetupRequestRow,
  SigningKeyColumn,
  SigningKeysPatch,
  SchoolRowKind,
  SchoolRows,
  UserPatch,
} from "./store";
import { BuildRunningError, DuplicateEmailError } from "./store";
import type { Teacher, TeacherInput, TeacherPatch, TeacherReview, TeacherStatus } from "./types";
// 105.4 Schools
import type {
  SchoolAnnouncement,
  SchoolAssessment,
  SchoolAttendance,
  SchoolCheckin,
  SchoolBehaviourCategory,
  SchoolBehaviourNote,
  SchoolClass,
  SchoolEvent,
  SchoolEventInput,
  SchoolExam,
  SchoolExamInput,
  SchoolFamilyLink,
  SchoolFee,
  SchoolReport,
  SchoolReportStatus,
  SchoolReportTemplate,
  SchoolSyllabusTopic,
  SchoolSyllabusUnit,
  SchoolTopicProgress,
  SchoolHomework,
  SchoolLeave,
  SchoolExcuse,
  StoreRequest,
  StoreRequestStatus,
  SchoolPickup,
  SchoolPickupNote,
  SchoolSlip,
  SchoolSlipAnswer,
  SchoolSlipInput,
  SchoolPeriod,
  SchoolPerson,
  SchoolPersonInput,
  SchoolPersonPatch,
  SchoolRole,
  SchoolScore,
  SchoolSettings,
  SchoolSubject,
  SchoolSubmission,
} from "./types";
// 113.10 The school bus; 113.11 the library
import type {
  SchoolBook,
  SchoolBookCopy,
  SchoolBookHold,
  SchoolBookHoldStatus,
  SchoolBookLoan,
  SchoolBusMark,
  SchoolBusRider,
  SchoolBusRoute,
  SchoolBusRun,
  SchoolBusRunStatus,
  SchoolBusStop,
  SchoolBusTrip,
} from "./types";
// 113.12 Salaries
import type { SchoolPayslip, SchoolPayslipStatus, SchoolSalary, SchoolSalaryAdvance, SchoolSalaryMonth } from "./types";
import type { Courier, CourierInput, CourierPatch, DeliveryService, DeliveryServiceInput, DeliverySettings, Shipment, ShipmentInput, ShipmentPatch, ShipmentQuery, ShipmentStatus } from "./types";
// 113.9 Universities
import type { UniAttendance, UniCourse, UniDepartment, UniEnrolment, UniEnrolmentStatus, UniFaculty, UniProgram, UniRegistration, UniRegistrationStatus, UniSection, UniSettings, UniStudent, UniTerm } from "./types";
// 51 Media and storage
import type { MediaFile, MediaFilePatch, MediaKind, MediaStatus, StoragePack, StoragePackPatch } from "./types";
import type { AddonTaskStatus, AppAddon, AppAddonPatch } from "../addons/types";
import type { YallaCode, YallaCodePatch, YallaCodeSite, YallaDownload, YallaEntitlement, YallaGrant, YallaProduct, YallaSiteBind } from "../yalla/types";
import type { Contract, ContractCode, ContractEvent, ContractFilter, ContractSignature, ContractStatus, ContractSync, ContractTemplate, ContractTemplateReview, ContractVersion, ContractVersionStatus } from "../contracts/types";
import type { OwnerNotice, OwnerNoticeKind, OwnerNoticePatch } from "./types";
import type { DemoPurgeCounts } from "./types";
// 46 Links and crash reports
import type { AppLinkTarget, CrashIssue, CrashIssueStatus, CrashReportInput } from "./types";
import type { ApiWebhook, ApiWebhookEvent, ApiWebhookPatch } from "./types";
import type { PaymentRefund, RefundKind } from "./types";
import type { OwnerDevice, OwnerDevicePatch, OwnerPushSounds, OwnerSessionRow } from "./types";
import type { TeamActivity, TeamInvitation, TeamInvitationPatch, TeamMember, TeamMemberRow } from "./types";
import type { AccountDeletionClose, AccountDeletionRequest, AccountDeletionStatus } from "./types";
import type { FileRequest, FileRequestAnswer, FileRequestStatus } from "./types";
import type { CouponClaimLimits, UserSession, UserTwoFactor } from "./types";
import type { BookingAppointmentMove, PaidTotals, ScheduledNotification, ScheduledNotificationPatch, ScheduledNotificationStatus } from "./types";
import type { CampaignSend, HostedCart, HostedOrderWatch, NotificationCampaign, NotificationCampaignPatch, NotificationCampaignStatus } from "./types";
import type { LoyaltyEntry, LoyaltyReason } from "./types";
import { mergeCrash } from "../crashes/report";
import type {
  Activation,
  App,
  Artifact,
  Asset,
  Build,
  BuildFiles,
  BuildHead,
  BuildVariant,
  BuildStatus,
  CatalogCategory,
  LangText,
  CatalogOrder,
  CatalogOrderPatch,
  CatalogOrderStatus,
  CatalogProduct,
  CatalogProductInput,
  PlatformSetting,
  PendingPayment,
  PlanPayment,
  PlanPaymentStatus,
  BookingAppointment,
  BookingAppointmentPatch,
  BookingStatus,
  BookClassInput,
  BookClassResult,
  ClassBooking,
  ClassBookingStatus,
  ClassSession,
  ClassSessionPatch,
  Membership,
  MembershipPatch,
  CourseEnrollment,
  LessonProgress,
  QuizAttempt,
  AssignmentSubmission,
  AssignmentSubmissionInput,
  LessonBookmark,
  LessonNote,
  CatalogCoupon,
  PlatformSettingKey,
  PlatformSettingValues,
  Client,
  HostedChallenge,
  HostedDevice,
  HostedNotification,
  HostedRefreshToken,
  HostedUser,
  HostedUserPatch,
  License,
  PluginProduct,
  PluginRelease,
  ResetToken,
  BuildStages,
  StoreListing,
  User,
  AdminMember,
  AccountManagerCall,
  AccountManagerCallInput,
  AccountManagerCallPatch,
  AccountManagerCallStatus,
  PrimeAlerts,
  PrimeGift,
  PrimeAlertSetting,
  StaffHours,
  StaffProfile,
  AdminMemberRow,
  AuditEntry,
  AuditQuery,
} from "./types";
import { ACTIVE_BOOKING_STATUSES } from "./types";
// 11.3, 11.4, 11.6 and 11.8
import type { Announcement, AnnouncementPatch, Coupon, CouponPatch, CouponRedemption, EmailTemplateRecord, SiteContentRecord } from "./types";
import type { CustomApp, CustomAppAssignment, CustomAppLook, CustomAppPatch } from "./types";

// 23 News & blog
import type { Article, ArticleCategory, ArticleInput, NewsSettings } from "./types";
// 28 Events & tickets
import type { CheckInResult, EventInput, EventRecord, EventSettings, EventTicket, TicketClaim, TicketClaimRefusal, TicketType, TicketTypeInput } from "./types";
// 29 Charity & donations
import type { Campaign, CampaignInput, Donation, DonationInput, DonationPatch, DonationSettings, DonationStatus } from "./types";
// 10.7 Listings
import type { Listing, ListingFavorite, ListingInput, ListingInquiry, ListingInquiryMessage, ListingInquiryRow, ListingInquiryStatus, ListingSettings } from "./types";
import type { TradeInRequest, TradeInStatus } from "./types";

type Db = MySql2Database<typeof schema>;
/** 126 A transaction, for the helpers that run inside one. */
type Tx = Parameters<Parameters<Db["transaction"]>[0]>[0];

/** Cancelled order lines' quantities back in stock (the product's and its variation's), and off their sales. */
async function restockLines(tx: Tx, appId: string, lines: CatalogOrderLine[]): Promise<void> {
  const p = schema.catalogProducts;
  for (const line of lines) {
    await tx
      .update(p)
      .set({
        salesCount: sql`greatest(${p.salesCount} - ${line.quantity}, 0)`,
        stock: sql`case when ${p.stock} is null then null else ${p.stock} + ${line.quantity} end`,
      })
      .where(and(eq(p.appId, appId), eq(p.id, line.productId)));
    // The variation's own stock, in the product's row (locked while it changes).
    if (line.variantId === undefined) continue;
    const [row] = await tx.select({ variants: p.variants }).from(p).where(and(eq(p.appId, appId), eq(p.id, line.productId))).for("update");
    const variant = row?.variants?.items.find((v) => v.id === line.variantId);
    if (row?.variants && variant && variant.stock !== null) {
      variant.stock += line.quantity;
      await tx.update(p).set({ variants: row.variants }).where(and(eq(p.appId, appId), eq(p.id, line.productId)));
    }
  }
}

/** 27 Rolls a class booking back when the class has no spot left. */
class ClassFullError extends Error {}

/**
 * Pool settings for Netlify functions talking to cPanel MySQL:
 * at most one connection per function instance and TLS with certificate
 * verification. 98.1 A warm instance keeps its connection for the next
 * request for up to 30 seconds (each new connection costs its TCP, TLS and
 * sign-in round trips, often more than the request's queries), with TCP
 * keep-alive; a connection the server or a frozen function dropped is
 * opened again (`run`'s retry). 284 A connect gives up after 4 seconds and
 * is tried again (up to three tries): a new function instance's first
 * connect sometimes hangs, and waiting 10 seconds twice held the page for 20. Up to 1000 queries wait for that connection (195)
 * (DATABASE_QUEUE_LIMIT changes it; the e2e suites on MariaDB, one `next
 * start` for every request, lift it).
 */
export function createPool(config: DatabaseConfig): mysql.Pool {
  return mysql.createPool({
    uri: config.url,
    connectionLimit: 1,
    maxIdle: 1,
    idleTimeout: 30_000,
    queueLimit: config.queueLimit ?? 50,
    connectTimeout: CONNECT_TIMEOUT_MS,
    enableKeepAlive: true,
    keepAliveInitialDelay: 10_000,
    timezone: "Z",
    dateStrings: false,
    charset: "utf8mb4_unicode_ci",
    ssl: config.ssl === "required" ? { rejectUnauthorized: true, minVersion: "TLSv1.2", ...(config.ca ? { ca: config.ca } : {}) } : undefined,
  });
}

/** 284 How long one try to connect to the database waits. */
export const CONNECT_TIMEOUT_MS = 4_000;
/** 284 Tries for a query whose connect failed (it never reached the database, so trying again is safe). */
export const CONNECT_TRIES = 3;

const RETRYABLE = new Set(["PROTOCOL_CONNECTION_LOST", "ECONNRESET", "EPIPE", "ETIMEDOUT", "ER_CON_COUNT_ERROR"]);

/**
 * 317 Tries for a query or a transaction the database gave up on because two
 * of them waited for each other (a deadlock: six servers confirming the same
 * donation at once). It undoes the whole transaction and asks for it to be
 * run again, so nothing is applied twice.
 */
export const DEADLOCK_TRIES = 5;

/**
 * Runs a query, trying it once more when its connection failed (as before),
 * and 284 up to CONNECT_TRIES in all when the connect itself failed: a
 * connect that timed out or a server with no connection free, where the
 * query was never sent. 317 A deadlock is tried again after a short wait, up
 * to DEADLOCK_TRIES in all.
 */
export async function withRetry<T>(call: () => Promise<T>): Promise<T> {
  for (let attempt = 1; ; attempt += 1) {
    try {
      return await call();
    } catch (error) {
      const code = errorCode(error);
      if (code === "ER_LOCK_DEADLOCK" && attempt < DEADLOCK_TRIES) {
        // Not all at the same moment again: each waits a little of its own.
        await new Promise((resolve) => setTimeout(resolve, attempt * 10 + Math.random() * 40));
        continue;
      }
      if (!code || !RETRYABLE.has(code)) throw error;
      if (attempt >= (connectFailed(error) ? CONNECT_TRIES : 2)) throw error;
    }
  }
}

/** 284 The connect failed: it timed out (mysql2's connectTimeout, syscall "connect") or the server had no connection free. */
function connectFailed(error: unknown): boolean {
  const code = errorCode(error);
  if (code === "ER_CON_COUNT_ERROR") return true;
  return code === "ETIMEDOUT" && errorField(error, "syscall") === "connect";
}

/**
 * 274 A pool whose queries are tried once more when the connection failed
 * (one the server or a frozen function dropped, or a connect that timed
 * out), as `MysqlStore.run` does for Yallapp's store. The Community's store
 * (lib/community/store) talks to drizzle on this: without it one failed
 * connect failed the page. Transactions (`getConnection`) are not retried.
 */
export function retryingPool(pool: mysql.Pool): mysql.Pool {
  const again = (name: "query" | "execute") => {
    const call = (pool[name] as (...args: unknown[]) => Promise<unknown>).bind(pool);
    return (...args: unknown[]) => withRetry(() => call(...args));
  };
  const query = again("query");
  const execute = again("execute");
  return new Proxy(pool, {
    get(target, prop) {
      if (prop === "query") return query;
      if (prop === "execute") return execute;
      const value: unknown = Reflect.get(target, prop, target);
      return typeof value === "function" ? (value as (...args: unknown[]) => unknown).bind(target) : value;
    },
  });
}

function errorCode(error: unknown): string | undefined {
  return errorField(error, "code");
}

/** 291.12 Undoes givePaymentTime's transaction: what the time was added to isn't as it was read any more. */
class ChangedMeanwhile extends Error {}

/** 291.12 New storage packs, and renewed ones' new ends, within a payment's transaction. */
async function writePacks(tx: Tx, packs: PackChange[]): Promise<void> {
  const t = schema.storagePacks;
  for (const pack of packs) {
    if ("create" in pack) await tx.insert(t).values(pack.create);
    else await tx.update(t).set(pack.patch).where(eq(t.id, pack.id));
  }
}

/** 291.12 The license, while its plan, end and waiting plan are as they were read. */
function licenseAsRead(read: LicenseRead) {
  const t = schema.licenses;
  return and(
    eq(t.id, read.id),
    eq(t.plan, read.plan),
    eq(t.expiresAt, read.expiresAt),
    read.nextPlan ? eq(t.nextPlan, read.nextPlan) : isNull(t.nextPlan),
    read.nextPlanAt ? eq(t.nextPlanAt, read.nextPlanAt) : isNull(t.nextPlanAt),
  );
}

/** A string field of the error or of its causes (drizzle wraps mysql2's error in `cause`). */
function errorField(error: unknown, field: "code" | "syscall"): string | undefined {
  let current: unknown = error;
  for (let depth = 0; current && depth < 4; depth += 1) {
    const value = (current as Record<string, unknown>)[field];
    if (typeof value === "string") return value;
    current = (current as { cause?: unknown }).cause;
  }
  return undefined;
}

/** The tables of DataStore.deleteSchoolRows. */
const SCHOOL_ROW_TABLES = {
  periods: schema.schoolPeriods,
  homework: schema.schoolHomework,
  assessments: schema.schoolAssessments,
  announcements: schema.schoolAnnouncements,
  fees: schema.schoolFees,
  behaviour: schema.schoolBehaviour,
  behaviourCategories: schema.schoolBehaviourCategories,
  events: schema.schoolEvents,
  exams: schema.schoolExams,
  syllabusUnits: schema.schoolSyllabusUnits,
  reports: schema.schoolReports,
  reportTemplates: schema.schoolReportTemplates,
  busRoutes: schema.schoolBusRoutes,
  books: schema.schoolBooks,
  slips: schema.schoolSlips,
} satisfies Record<SchoolRowKind, unknown>;

export class MysqlStore implements DataStore {
  private db: Db;

  /** `clientsARound`: the accounts `listClients` reads at once, each round with their apps, plans and latest builds. */
  constructor(
    pool: mysql.Pool,
    private readonly clientsARound = 500,
  ) {
    this.db = drizzle({ client: pool, schema, mode: "default" });
  }

  /** Retries once when a pooled connection was closed while the function was frozen, and 284 a failed connect up to CONNECT_TRIES. */
  private run<T>(operation: (db: Db) => Promise<T>): Promise<T> {
    return withRetry(() => operation(this.db));
  }

  /**
   * 274.7 One page of a list and how many there are in all, asking only what
   * isn't known yet (a function has one connection, so each query waits for
   * the one before): no rows for a count alone (`limit: 0`), and no count
   * when the page isn't full, since its rows say it.
   */
  private async page<T>(at: { offset: number; limit: number }, rows: (db: Db) => Promise<T[]>, counted: (db: Db) => Promise<{ n: number }[]>): Promise<{ items: T[]; total: number }> {
    const items = at.limit === 0 ? [] : await this.run(rows);
    if (at.limit > 0 && items.length < at.limit && (items.length > 0 || at.offset === 0)) return { items, total: at.offset + items.length };
    return { items, total: Number((await this.run(counted))[0]?.n ?? 0) };
  }

  async createUser(input: { email: string; name: string; passwordHash: string | null; now: Date }): Promise<User> {
    const user: User = {
      id: newId(),
      email: input.email.toLowerCase(),
      name: input.name,
      passwordHash: input.passwordHash,
      sessionVersion: 1,
      createdAt: input.now,
      updatedAt: input.now,
      lastSignInAt: null,
      language: null,
      emailVerifiedAt: null,
    };
    try {
      await this.run((db) => db.insert(schema.users).values(user));
    } catch (error) {
      if (errorCode(error) === "ER_DUP_ENTRY") throw new DuplicateEmailError();
      throw error;
    }
    return user;
  }

  async getUserById(id: string): Promise<User | null> {
    const rows = await this.run((db) => db.select().from(schema.users).where(eq(schema.users.id, id)).limit(1));
    return rows[0] ?? null;
  }

  async getUserByEmail(email: string): Promise<User | null> {
    const rows = await this.run((db) =>
      db.select().from(schema.users).where(eq(schema.users.email, email.toLowerCase())).limit(1),
    );
    return rows[0] ?? null;
  }

  async updateUser(id: string, patch: UserPatch, now: Date): Promise<void> {
    await this.run((db) => db.update(schema.users).set({ ...patch, updatedAt: now }).where(eq(schema.users.id, id)));
  }

  async createClient(input: { userId: string; whatsapp: string; siteUrl: string; country?: string | null; now: Date }): Promise<Client> {
    const client: Client = {
      id: newId(),
      userId: input.userId,
      whatsapp: input.whatsapp,
      siteUrl: input.siteUrl,
      status: "pending",
      paymentNote: null,
      activatedAt: null,
      country: input.country ?? null,
      createdAt: input.now,
      updatedAt: input.now,
    };
    await this.run((db) => db.insert(schema.clients).values(client));
    return client;
  }

  async getClientById(id: string): Promise<Client | null> {
    const rows = await this.run((db) => db.select().from(schema.clients).where(eq(schema.clients.id, id)).limit(1));
    return rows[0] ?? null;
  }
  async listClientsByIds(ids: string[]): Promise<Client[]> {
    const unique = [...new Set(ids)];
    if (unique.length === 0) return [];
    return this.run((db) => db.select().from(schema.clients).where(inArray(schema.clients.id, unique)));
  }


  async getClientByUserId(userId: string): Promise<Client | null> {
    const rows = await this.run((db) =>
      db.select().from(schema.clients).where(eq(schema.clients.userId, userId)).limit(1),
    );
    return rows[0] ?? null;
  }

  async updateClient(id: string, patch: ClientPatch, now: Date): Promise<void> {
    await this.run((db) => db.update(schema.clients).set({ ...patch, updatedAt: now }).where(eq(schema.clients.id, id)));
  }

  // 92 Agencies

  async createAgency(input: AgencyInput, now: Date): Promise<Agency | null> {
    const agency: Agency = { ...input, id: newId(), createdAt: now, updatedAt: now, endedAt: null, sales: null, brand: null, whiteLabelOn: false, domain: null, domainLive: false, subdomain: null, messaging: null };
    try {
      await this.run((db) => db.insert(schema.agencies).values(agency));
    } catch (error) {
      // One agency per account (agencies_client_unique).
      if (errorCode(error) === "ER_DUP_ENTRY") return null;
      throw error;
    }
    return agency;
  }

  async getAgency(id: string): Promise<Agency | null> {
    const rows = await this.run((db) => db.select().from(schema.agencies).where(eq(schema.agencies.id, id)).limit(1));
    return rows[0] ?? null;
  }

  async getAgencyByClient(clientId: string): Promise<Agency | null> {
    const rows = await this.run((db) => db.select().from(schema.agencies).where(eq(schema.agencies.clientId, clientId)).limit(1));
    return rows[0] ?? null;
  }

  async listAgencies(): Promise<Agency[]> {
    return this.run((db) => db.select().from(schema.agencies).orderBy(asc(schema.agencies.name), asc(schema.agencies.id)));
  }

  async updateAgency(id: string, patch: AgencyPatch, now: Date): Promise<void> {
    await this.run((db) => db.update(schema.agencies).set({ ...patch, updatedAt: now }).where(eq(schema.agencies.id, id)));
  }

  async setAgencyAddress(id: string, patch: AgencyAddressPatch, now: Date): Promise<boolean> {
    const current = await this.getAgency(id);
    if (!current) return false;
    // A new domain waits for our team again.
    const domainLive = patch.domain !== undefined && patch.domain !== current.domain ? { domainLive: false } : {};
    try {
      await this.run((db) => db.update(schema.agencies).set({ ...patch, ...domainLive, updatedAt: now }).where(eq(schema.agencies.id, id)));
    } catch (error) {
      // Another agency has it (agencies_domain_unique, agencies_subdomain_unique).
      if (errorCode(error) === "ER_DUP_ENTRY") return false;
      throw error;
    }
    return true;
  }

  async getAgencyByDomain(domain: string): Promise<Agency | null> {
    const rows = await this.run((db) => db.select().from(schema.agencies).where(eq(schema.agencies.domain, domain)).limit(1));
    return rows[0] ?? null;
  }

  async getAgencyBySubdomain(subdomain: string): Promise<Agency | null> {
    const rows = await this.run((db) => db.select().from(schema.agencies).where(eq(schema.agencies.subdomain, subdomain)).limit(1));
    return rows[0] ?? null;
  }

  async listAgencyClients(agencyId: string): Promise<Client[]> {
    return this.run((db) => db.select().from(schema.clients).where(eq(schema.clients.agencyId, agencyId)).orderBy(asc(schema.clients.createdAt), asc(schema.clients.id)));
  }

  async listAgencyPeople(agencyIds: string[]): Promise<AgencyPerson[]> {
    if (agencyIds.length === 0) return [];
    const c = schema.clients;
    const m = schema.teamMembers;
    const owner = alias(schema.users, "owner");
    const member = alias(schema.users, "member");
    const own = alias(schema.clients, "own");
    // A line per person on a team, and one for an account without a team; its owner is on each of its lines.
    const rows = await this.run((db) =>
      db
        .select({ clientId: c.id, owner: owner.email, member: member.email, ownId: own.id, ownAgencyId: own.agencyId })
        .from(c)
        .innerJoin(owner, eq(owner.id, c.userId))
        .leftJoin(m, eq(m.clientId, c.id))
        .leftJoin(member, eq(member.id, m.userId))
        .leftJoin(own, eq(own.userId, m.userId))
        .where(inArray(c.agencyId, agencyIds)),
    );
    const owners = new Map(rows.map((row) => [row.clientId, row.owner]));
    return [
      ...[...owners.values()].map((email) => ({ email, team: false, ownAccount: false })),
      ...rows.flatMap((row) => (row.member === null ? [] : [{ email: row.member, team: true, ownAccount: row.ownId !== null && !(row.ownAgencyId !== null && agencyIds.includes(row.ownAgencyId)) }])),
    ];
  }

  async listAgencyLedger(agencyId: string, limit: number): Promise<AgencyLedgerEntry[]> {
    const t = schema.agencyLedger;
    return this.run((db) => db.select().from(t).where(eq(t.agencyId, agencyId)).orderBy(desc(t.createdAt), desc(t.id)).limit(limit));
  }

  async agencyBalances(agencyId: string): Promise<Record<string, number>> {
    const t = schema.agencyLedger;
    const rows = await this.run((db) => db.select({ currency: t.currency, sum: sql<string>`sum(${t.amountCents})` }).from(t).where(eq(t.agencyId, agencyId)).groupBy(t.currency));
    return Object.fromEntries(rows.map((r) => [r.currency, Number(r.sum ?? 0)]));
  }

  async addAgencyLedgerEntry(entry: AgencyLedgerEntry): Promise<boolean> {
    try {
      await this.run((db) => db.insert(schema.agencyLedger).values(entry));
      return true;
    } catch (error) {
      // A card top-up confirmed twice: its payment has its line already.
      if (errorCode(error) === "ER_DUP_ENTRY" || errorCode(error) === "ER_NO_REFERENCED_ROW_2") return false;
      throw error;
    }
  }

  async payFromAgencyBalance(entry: AgencyLedgerEntry | null, payment: PlanPayment, saleId?: string): Promise<boolean> {
    const agencyId = entry?.agencyId ?? payment.agencyId;
    if (!agencyId || (entry && entry.amountCents >= 0)) return false;
    const t = schema.agencyLedger;
    const s = schema.agencySales;
    try {
      return await this.run((db) =>
        db.transaction(async (tx) => {
          // The agency's row is locked until the line is saved: two plans paid at once are counted one after the other.
          const [agency] = await tx.select({ id: schema.agencies.id }).from(schema.agencies).where(eq(schema.agencies.id, agencyId)).for("update");
          if (!agency) return false;
          if (entry) {
            const [row] = await tx
              .select({ sum: sql<string | null>`sum(${t.amountCents})` })
              .from(t)
              .where(and(eq(t.agencyId, agencyId), eq(t.currency, entry.currency)));
            if (Number(row?.sum ?? 0) + entry.amountCents < 0) return false;
          }
          await tx.insert(schema.planPayments).values(payment);
          if (saleId) {
            const [started] = await tx
              .update(s)
              .set({ planPaymentId: payment.id, startedAt: payment.createdAt })
              .where(and(eq(s.id, saleId), eq(s.status, "paid"), isNull(s.planPaymentId)));
            // Started a moment ago by another payment: this one is undone.
            if (started.affectedRows !== 1) throw new ChangedMeanwhile();
          }
          if (entry) await tx.insert(t).values({ ...entry, planPaymentId: payment.id });
          return true;
        }),
      );
    } catch (error) {
      if (error instanceof ChangedMeanwhile) return false;
      throw error;
    }
  }

  // 92.6 Clients' plans paid to their agency.

  async createAgencySale(sale: AgencySale): Promise<void> {
    await this.run((db) => db.insert(schema.agencySales).values(sale));
  }

  async getAgencySale(id: string): Promise<AgencySale | null> {
    const rows = await this.run((db) => db.select().from(schema.agencySales).where(eq(schema.agencySales.id, id)).limit(1));
    return rows[0] ?? null;
  }

  async getAgencySaleByToken(tokenHash: string): Promise<AgencySale | null> {
    const rows = await this.run((db) => db.select().from(schema.agencySales).where(eq(schema.agencySales.tokenHash, tokenHash)).limit(1));
    return rows[0] ?? null;
  }

  async listAgencySales(input: { agencyId?: string; clientId?: string; appId?: string; status?: AgencySale["status"]; startedAfter?: Date; startedBefore?: Date; limit: number }): Promise<AgencySale[]> {
    const t = schema.agencySales;
    return this.run((db) =>
      db
        .select()
        .from(t)
        .where(
          and(
            input.agencyId ? eq(t.agencyId, input.agencyId) : undefined,
            input.clientId ? eq(t.clientId, input.clientId) : undefined,
            input.appId ? eq(t.appId, input.appId) : undefined,
            input.status ? eq(t.status, input.status) : undefined,
            input.startedAfter ? gte(t.createdAt, input.startedAfter) : undefined,
            input.startedBefore ? lte(t.createdAt, input.startedBefore) : undefined,
          ),
        )
        .orderBy(desc(t.createdAt), desc(t.id))
        .limit(input.limit),
    );
  }

  async settleAgencySale(id: string, patch: { status: "paid" | "cancelled" | "failed"; paymentId?: string | null; confirmedBy?: string | null }, now: Date): Promise<boolean> {
    const t = schema.agencySales;
    const [result] = await this.run((db) =>
      db
        .update(t)
        .set({
          status: patch.status,
          ...(patch.paymentId != null ? { paymentId: patch.paymentId } : {}),
          ...(patch.confirmedBy != null ? { confirmedBy: patch.confirmedBy } : {}),
          ...(patch.status === "paid" ? { paidAt: now } : {}),
        })
        .where(and(eq(t.id, id), eq(t.status, "pending"))),
    );
    return result.affectedRows === 1;
  }

  async startAgencySale(id: string, planPaymentId: string, now: Date): Promise<boolean> {
    const t = schema.agencySales;
    try {
      const [result] = await this.run((db) =>
        db
          .update(t)
          .set({ planPaymentId, startedAt: now })
          .where(and(eq(t.id, id), eq(t.status, "paid"), isNull(t.planPaymentId))),
      );
      return result.affectedRows === 1;
    } catch (error) {
      // The payment started another sale's plan already (agency_sales_payment_unique).
      if (errorCode(error) === "ER_DUP_ENTRY") return false;
      throw error;
    }
  }

  // 92.11 Applications from the resellers page.

  async createAgencyApplication(application: AgencyApplication): Promise<void> {
    await this.run((db) => db.insert(schema.agencyApplications).values(application));
  }

  async getAgencyApplication(id: string): Promise<AgencyApplication | null> {
    const rows = await this.run((db) => db.select().from(schema.agencyApplications).where(eq(schema.agencyApplications.id, id)).limit(1));
    return rows[0] ?? null;
  }

  async listAgencyApplications(input: { status?: AgencyApplicationStatus; limit: number }): Promise<AgencyApplication[]> {
    const t = schema.agencyApplications;
    return this.run((db) =>
      db
        .select()
        .from(t)
        .where(input.status ? eq(t.status, input.status) : undefined)
        .orderBy(desc(t.createdAt), desc(t.id))
        .limit(input.limit),
    );
  }

  async countAgencyApplications(): Promise<Record<AgencyApplicationStatus, number>> {
    const t = schema.agencyApplications;
    const rows = await this.run((db) => db.select({ status: t.status, n: count() }).from(t).groupBy(t.status));
    const counts: Record<AgencyApplicationStatus, number> = { new: 0, contacted: 0, accepted: 0, declined: 0 };
    for (const row of rows) if (row.status in counts) counts[row.status] = Number(row.n);
    return counts;
  }

  async setAgencyApplicationStatus(id: string, patch: { status: AgencyApplicationStatus; by: string }, now: Date): Promise<boolean> {
    const t = schema.agencyApplications;
    const [result] = await this.run((db) => db.update(t).set({ status: patch.status, statusBy: patch.by, statusAt: now }).where(eq(t.id, id)));
    // Nothing changed is still a match when the application is there.
    return result.affectedRows > 0 || (await this.getAgencyApplication(id)) !== null;
  }

    async listSetupRequests(): Promise<SetupRequestRow[]> {
    const rows = await this.run((db) =>
      db
        .select({ client: schema.clients, user: schema.users, app: schema.apps })
        .from(schema.apps)
        .innerJoin(schema.clients, eq(schema.clients.id, schema.apps.clientId))
        .innerJoin(schema.users, eq(schema.users.id, schema.clients.userId))
        .where(and(eq(schema.apps.backend, "setup_requested"), liveApp()))
        .orderBy(asc(schema.apps.setupRequestedAt))
        .limit(200),
    );
    return rows;
  }

  async listClients(input: { filter: ClientFilter; query?: string; ids?: string[]; now: Date }): Promise<ClientRow[]> {
    if (input.ids?.length === 0) return [];
    const query = input.query?.trim();
    const pattern = query ? `%${query.replace(/[\\%_]/g, (c) => `\\${c}`)}%` : null;
    const { createdAt, id } = schema.clients;
    const rows: ClientRow[] = [];
    // 297.1 In rounds, until there are no more: an announcement, a campaign or a search has to reach the oldest account too.
    let last: { createdAt: Date; id: string } | null = null;
    for (;;) {
      const after: { createdAt: Date; id: string } | null = last;
      const base: { client: Client; user: User }[] = await this.run((db) =>
        db
          .select({ client: schema.clients, user: schema.users })
          .from(schema.clients)
          .innerJoin(schema.users, eq(schema.users.id, schema.clients.userId))
          .where(
            and(
              input.ids ? inArray(id, input.ids) : undefined,
              // 121 An account active from the start waits for activation too while it has no plan: the state is read below.
              input.filter === "pending" ? ne(schema.clients.status, "suspended") : undefined,
              input.filter === "active" || input.filter === "expired" ? eq(schema.clients.status, "active") : undefined,
              pattern
                ? or(
                    like(schema.users.name, pattern),
                    like(schema.users.email, pattern),
                    like(schema.clients.whatsapp, pattern),
                    like(schema.clients.siteUrl, pattern),
                  )
                : undefined,
              after ? or(lt(createdAt, after.createdAt), and(eq(createdAt, after.createdAt), lt(id, after.id))) : undefined,
            ),
          )
          .orderBy(desc(createdAt), desc(id))
          .limit(this.clientsARound),
      );
      rows.push(...(await this.clientRows(base, input)));
      if (base.length < this.clientsARound) return rows;
      last = base[base.length - 1]!.client;
    }
  }

  /** Accounts with their apps, each app's plan and latest build, in the order given; without those of another state than the filter's. */
  private async clientRows(base: { client: Client; user: User }[], input: { filter: ClientFilter; now: Date }): Promise<ClientRow[]> {
    if (base.length === 0) return [];
    const ids = base.map((row) => row.client.id);
    const [appRows, licenseRows] = await Promise.all([
      this.run((db) =>
        db.select().from(schema.apps).where(and(inArray(schema.apps.clientId, ids), liveApp())).orderBy(asc(schema.apps.createdAt), asc(schema.apps.id)),
      ),
      this.run((db) => db.select().from(schema.licenses).where(and(inArray(schema.licenses.clientId, ids), liveLicense()))),
    ]);
    const licenseIds = licenseRows.map((l) => l.id);
    const appIds = appRows.map((a) => a.id);
    const [activationRows, buildRows] = await Promise.all([
      licenseIds.length
        ? this.run((db) => db.select().from(schema.activations).where(inArray(schema.activations.licenseId, licenseIds)))
        : Promise.resolve([]),
      appIds.length
        ? this.run((db) =>
            db
              .select()
              .from(schema.builds)
              .where(
                and(
                  inArray(schema.builds.appId, appIds),
                  eq(schema.builds.number, sql`(select max(b2.number) from builds b2 where b2.app_id = ${schema.builds.appId})`),
                ),
              ),
          )
        : Promise.resolve([]),
    ]);
    const activationByLicense = new Map(activationRows.map((a) => [a.licenseId, a]));
    const buildByApp = new Map(buildRows.map((b) => [b.appId, toBuild(b)]));
    return base
      .map((row) => {
        const licenses = licenseRows.filter((l) => l.clientId === row.client.id);
        const entry = (app: App | null): ClientAppRow => {
          const license = licenses.find((l) => l.appId === (app?.id ?? null)) ?? null;
          return {
            app,
            license,
            activation: license ? (activationByLicense.get(license.id) ?? null) : null,
            latestBuild: app ? (buildByApp.get(app.id) ?? null) : null,
          };
        };
        const apps = appRows.filter((a) => a.clientId === row.client.id).map(entry);
        if (licenses.some((l) => l.appId === null)) apps.push(entry(null));
        return { client: row.client, user: row.user, license: longestLicense(licenses), apps };
      })
      .filter((row) => input.filter === "all" || clientAccountState(row.client, row.license ? [row.license] : [], input.now) === input.filter);
  }

  async countClients(now: Date): Promise<Record<ClientFilter, number>> {
    // One row per client, with the end of their longest license: it decides the account's state.
    const rows = await this.run((db) =>
      db
        .select({ status: schema.clients.status, expiresAt: sql<Date | null>`max(${schema.licenses.expiresAt})`.mapWith(schema.licenses.expiresAt) })
        .from(schema.clients)
        .leftJoin(schema.licenses, and(eq(schema.licenses.clientId, schema.clients.id), liveLicense()))
        .groupBy(schema.clients.id, schema.clients.status),
    );
    const counts: Record<ClientFilter, number> = { all: 0, pending: 0, active: 0, expired: 0 };
    for (const row of rows) {
      counts.all += 1;
      const state = clientAccountState({ status: row.status }, row.expiresAt ? [{ expiresAt: row.expiresAt }] : [], now);
      if (state !== "suspended") counts[state] += 1;
    }
    return counts;
  }

  async createLicense(license: License): Promise<void> {
    await this.run((db) => db.insert(schema.licenses).values(license));
  }

  async getLicenseById(id: string): Promise<License | null> {
    const rows = await this.run((db) => db.select().from(schema.licenses).where(eq(schema.licenses.id, id)).limit(1));
    return rows[0] ?? null;
  }

  async getLicenseForApp(clientId: string, appId: string | null): Promise<License | null> {
    const rows = await this.run((db) =>
      db
        .select()
        .from(schema.licenses)
        .where(and(eq(schema.licenses.clientId, clientId), appId === null ? isNull(schema.licenses.appId) : eq(schema.licenses.appId, appId), liveLicense()))
        .limit(1),
    );
    return rows[0] ?? null;
  }

  async listLicensesByClient(clientId: string): Promise<License[]> {
    return this.run((db) =>
      db.select().from(schema.licenses).where(and(eq(schema.licenses.clientId, clientId), liveLicense())).orderBy(asc(schema.licenses.createdAt)),
    );
  }

  async getLicenseByHash(keyHash: string): Promise<License | null> {
    const rows = await this.run((db) =>
      db.select().from(schema.licenses).where(and(eq(schema.licenses.keyHash, keyHash), liveLicense())).limit(1),
    );
    return rows[0] ?? null;
  }

  async updateLicense(id: string, patch: LicensePatch, now: Date): Promise<void> {
    await this.run((db) => db.update(schema.licenses).set({ ...patch, updatedAt: now }).where(eq(schema.licenses.id, id)));
  }

  async changeLicense(read: LicenseRead, patch: LicensePatch, now: Date): Promise<boolean> {
    const [result] = await this.run((db) =>
      db
        .update(schema.licenses)
        .set({ ...patch, updatedAt: now })
        .where(licenseAsRead(read)),
    );
    return result.affectedRows === 1;
  }

  async giveLicenseTime(paymentId: string, change: ({ create: License } | { read: LicenseRead; patch: LicensePatch }) & { packs?: PackChange[] }, now: Date): Promise<TimeGiven> {
    return this.givePaymentTime(paymentId, now, async (tx) => {
      const t = schema.licenses;
      await writePacks(tx, change.packs ?? []);
      if ("read" in change) {
        const [result] = await tx
          .update(t)
          .set({ ...change.patch, updatedAt: now })
          .where(licenseAsRead(change.read));
        return result.affectedRows === 1;
      }
      const { create } = change;
      if (create.appId === null) {
        // No unique index covers a license without an app: the account's row, locked, keeps two from being made at once, or one just after the first app (which takes it) was.
        const a = schema.apps;
        await tx.select({ id: schema.clients.id }).from(schema.clients).where(eq(schema.clients.id, create.clientId)).for("update");
        const [had] = await tx.select({ id: t.id }).from(t).where(and(eq(t.clientId, create.clientId), isNull(t.appId))).limit(1);
        const [app] = await tx
          .select({ id: a.id })
          .from(a)
          .where(and(eq(a.clientId, create.clientId), planFamily(create.plan) === "studio" ? eq(a.section, "studio") : ne(a.section, "studio"), liveApp()))
          .limit(1);
        if (had || app) return false;
      }
      await tx.insert(t).values(create);
      return true;
    });
  }

  /** 291.12 Marks the payment as added and writes what it's added to, both or neither. A row someone else made a moment ago (a unique index refuses the second) counts as changed. */
  private async givePaymentTime(paymentId: string, now: Date, write: (tx: Tx) => Promise<boolean>): Promise<TimeGiven> {
    const t = schema.planPayments;
    try {
      return await this.run((db) =>
        db.transaction(async (tx): Promise<TimeGiven> => {
          const [marked] = await tx
            .update(t)
            .set({ givenAt: now })
            .where(and(eq(t.id, paymentId), isNull(t.givenAt)));
          if (marked.affectedRows !== 1) return "before";
          if (!(await write(tx))) throw new ChangedMeanwhile();
          return "given";
        }),
      );
    } catch (error) {
      if (error instanceof ChangedMeanwhile || errorCode(error) === "ER_DUP_ENTRY") return "changed";
      throw error;
    }
  }

  async listLicensesEndedBetween(from: Date, to: Date): Promise<License[]> {
    const t = schema.licenses;
    return this.run((db) =>
      db
        .select()
        .from(t)
        .where(and(isNotNull(t.appId), gt(t.expiresAt, from), lte(t.expiresAt, to), liveLicense()))
        .orderBy(asc(t.expiresAt)),
    );
  }

  async claimLicenseEndRefresh(licenseId: string, expiresAt: Date, now: Date): Promise<boolean> {
    if (expiresAt.getTime() > now.getTime()) return false;
    const t = schema.licenses;
    const [result] = await this.run((db) =>
      db
        .update(t)
        .set({ endRefreshedFor: expiresAt })
        .where(and(eq(t.id, licenseId), eq(t.expiresAt, expiresAt), or(isNull(t.endRefreshedFor), not(eq(t.endRefreshedFor, expiresAt))))),
    );
    return result.affectedRows === 1;
  }

  async getActivation(licenseId: string): Promise<Activation | null> {
    const rows = await this.run((db) =>
      db.select().from(schema.activations).where(eq(schema.activations.licenseId, licenseId)).limit(1),
    );
    return rows[0] ?? null;
  }

  async claimActivation(activation: Activation): Promise<ClaimResult> {
    const [result] = await this.run((db) => db.insert(schema.activations).ignore().values(activation));
    if (result.affectedRows === 1) return { ok: true, activation };
    const existing = await this.getActivation(activation.licenseId);
    if (!existing) {
      // Released between the insert and the read: try once more.
      const [retry] = await this.run((db) => db.insert(schema.activations).ignore().values(activation));
      if (retry.affectedRows === 1) return { ok: true, activation };
      const current = await this.getActivation(activation.licenseId);
      if (!current) throw new Error("Could not record the activation");
      return current.siteUrl === activation.siteUrl ? { ok: true, activation: current } : { ok: false, existing: current };
    }
    if (existing.siteUrl !== activation.siteUrl) return { ok: false, existing };
    const patch = {
      siteUrlRaw: activation.siteUrlRaw,
      pluginVersion: activation.pluginVersion,
      wpVersion: activation.wpVersion,
      lms: activation.lms,
      store: activation.store,
      bookings: activation.bookings,
      lastCheckedAt: activation.lastCheckedAt,
    };
    await this.run((db) =>
      db.update(schema.activations).set(patch).where(eq(schema.activations.licenseId, activation.licenseId)),
    );
    return { ok: true, activation: { ...existing, ...patch } };
  }

  async touchActivation(
    licenseId: string,
    patch: Pick<Activation, "pluginVersion" | "wpVersion" | "lms" | "store" | "bookings" | "lastCheckedAt">,
  ): Promise<void> {
    await this.run((db) => db.update(schema.activations).set(patch).where(eq(schema.activations.licenseId, licenseId)));
  }

  async deleteActivation(licenseId: string): Promise<void> {
    await this.run((db) => db.delete(schema.activations).where(eq(schema.activations.licenseId, licenseId)));
  }

  async createApp(app: App): Promise<void> {
    await this.run((db) =>
      db.transaction(async (tx) => {
        // Locks the account's row, so two apps created at once can't both be "the first".
        await tx.select({ id: schema.clients.id }).from(schema.clients).where(eq(schema.clients.id, app.clientId)).for("update");
        // 103R.3 A Studio project is on Studio's own plans: the first regular app takes what came before it, 323 but a Studio plan is the first project's.
        // 291.12 An app being deleted (its row waits 7 days) isn't there any more: what is paid after it is for the next one.
        const studio = app.section === "studio";
        const [existing] = await tx
          .select({ n: count() })
          .from(schema.apps)
          .where(and(eq(schema.apps.clientId, app.clientId), studio ? eq(schema.apps.section, "studio") : ne(schema.apps.section, "studio"), liveApp()));
        await tx.insert(schema.apps).values(app);
        if (Number(existing?.n ?? 0) > 0) return;
        // The account's first app takes what was paid and given before it existed.
        const [taken] = await tx
          .update(schema.licenses)
          .set({ appId: app.id })
          .where(and(eq(schema.licenses.clientId, app.clientId), isNull(schema.licenses.appId), onItsPlans(schema.licenses.plan, app.section)));
        const p = schema.planPayments;
        await tx
          .update(p)
          .set({ appId: app.id })
          .where(
            and(
              eq(p.clientId, app.clientId),
              isNull(p.appId),
              onItsPlans(p.plan, app.section),
              // 323 With no Studio plan waiting, what is paid and given was a deleted project's: it stays without one.
              studio && taken.affectedRows === 0 ? or(eq(p.status, "pending"), isNotNull(p.undeliveredSince)) : undefined,
            ),
          );
        // 291.12 And what renews it: shown on the app's page, stopped with it.
        await tx
          .update(schema.yallappSubscriptions)
          .set({ appId: app.id })
          .where(and(eq(schema.yallappSubscriptions.clientId, app.clientId), isNull(schema.yallappSubscriptions.appId), onItsPlans(schema.yallappSubscriptions.plan, app.section)));
      }),
    );
  }

  async listAppsByClient(clientId: string): Promise<App[]> {
    return this.run((db) =>
      db.select().from(schema.apps).where(and(eq(schema.apps.clientId, clientId), liveApp())).orderBy(asc(schema.apps.createdAt), asc(schema.apps.id)),
    );
  }

  async getAppById(id: string): Promise<App | null> {
    const rows = await this.run((db) => db.select().from(schema.apps).where(and(eq(schema.apps.id, id), liveApp())).limit(1));
    return rows[0] ?? null;
  }

  async updateApp(id: string, patch: AppPatch, now: Date): Promise<void> {
    await this.run((db) => db.update(schema.apps).set({ ...patch, updatedAt: now }).where(and(eq(schema.apps.id, id), liveApp())));
  }

  async claimDownloadSlug(appId: string, slug: string, now: Date): Promise<"claimed" | "taken" | "has"> {
    try {
      // Only while it has none, in the same statement; the unique index refuses an address another app has.
      const [result] = await this.run((db) =>
        db
          .update(schema.apps)
          .set({ downloadSlug: slug, updatedAt: now })
          .where(and(eq(schema.apps.id, appId), isNull(schema.apps.downloadSlug), liveApp())),
      );
      return result.affectedRows === 1 ? "claimed" : "has";
    } catch (error) {
      if (errorCode(error) === "ER_DUP_ENTRY") return "taken";
      throw error;
    }
  }

  async getAppByDownloadSlug(slug: string): Promise<App | null> {
    const rows = await this.run((db) => db.select().from(schema.apps).where(and(eq(schema.apps.downloadSlug, slug), liveApp())).limit(1));
    return rows[0] ?? null;
  }

  async claimPublishingAccount(appId: string, accountId: string, now: Date): Promise<{ id: string | null; claimed: boolean }> {
    const rollout = schema.apps.rollout;
    // The app's `rollout` as an object (none yet: an empty one).
    const doc = sql`(CASE WHEN ${rollout} IS NULL OR JSON_VALID(${rollout}) = 0 OR JSON_TYPE(${rollout}) <> 'OBJECT' THEN JSON_OBJECT() ELSE ${rollout} END)`;
    // Set only while it has no account, in the same statement: two requests at once can't both give it one.
    const [result] = await this.run((db) =>
      db
        .update(schema.apps)
        // JSON_OBJECT, not CAST(… AS JSON): MariaDB has no JSON type to cast to.
        .set({ rollout: sql`JSON_SET(${doc}, '$.publishingAccount', JSON_OBJECT('id', ${accountId}, 'at', ${now.toISOString()}))` })
        .where(and(eq(schema.apps.id, appId), sql`JSON_EXTRACT(${doc}, '$.publishingAccount.id') IS NULL`)),
    );
    const [row] = await this.run((db) => db.select({ rollout: schema.apps.rollout }).from(schema.apps).where(eq(schema.apps.id, appId)).limit(1));
    return { id: row ? (row.rollout?.publishingAccount?.id ?? null) : null, claimed: result.affectedRows === 1 };
  }

  async saveSigningKeys(appId: string, keys: SigningKeysPatch, now: Date): Promise<boolean> {
    const columns = Object.keys(keys) as SigningKeyColumn[];
    if (columns.length === 0) return false;
    // `... is null` on every column in the same statement: a key that is already saved is never replaced.
    const [result] = await this.run((db) =>
      db
        .update(schema.apps)
        .set({ ...keys, updatedAt: now })
        .where(and(eq(schema.apps.id, appId), ...columns.map((column) => isNull(schema.apps[column])))),
    );
    return result.affectedRows === 1;
  }

  async createBuild(input: Omit<Build, "number" | "versionCode">, options: { exclusive?: boolean } = {}): Promise<Build> {
    return this.run((db) =>
      db.transaction(async (tx) => {
        if (options.exclusive) {
          // A locking read: a second "Start new build" for the same app waits here, then sees the first one.
          const running = await tx
            .select({ id: schema.builds.id })
            .from(schema.builds)
            .where(and(eq(schema.builds.appId, input.appId), inArray(schema.builds.status, ["queued", "building"])))
            .limit(1)
            .for("update");
          if (running.length > 0) throw new BuildRunningError();
        }
        const [previous] = await tx
          .select({
            number: sql<number | null>`max(${schema.builds.number})`,
            versionCode: sql<number | null>`max(${schema.builds.versionCode})`,
          })
          .from(schema.builds)
          .where(eq(schema.builds.appId, input.appId))
          .for("update");
        const number = Number(previous?.number ?? 0) + 1;
        const versionCode = Number(previous?.versionCode ?? 0) + 1;
        const build: Build = { ...input, number, versionCode, config: { ...input.config, version_code: versionCode } };
        await tx.insert(schema.builds).values({
          ...build,
          config: build.config as unknown as Record<string, unknown>,
          storeListing: build.storeListing as unknown as Record<string, string>,
        });
        return build;
      }),
    );
  }

  async getBuild(id: string): Promise<Build | null> {
    const rows = await this.run((db) => db.select().from(schema.builds).where(eq(schema.builds.id, id)).limit(1));
    return rows[0] ? toBuild(rows[0]) : null;
  }

  async listBuildsByApp(appId: string, limit: number, variant: BuildVariant | "all" = "app"): Promise<Build[]> {
    const rows = await this.run((db) =>
      db
        .select()
        .from(schema.builds)
        .where(and(eq(schema.builds.appId, appId), variant === "all" ? undefined : eq(schema.builds.variant, variant)))
        .orderBy(desc(schema.builds.number))
        .limit(limit),
    );
    return rows.map(toBuild);
  }

  async listBuildFiles(which: { ids: readonly string[] } | { appIds: readonly string[]; variants: readonly BuildVariant[] }): Promise<BuildFiles[]> {
    const b = schema.builds;
    const nothing = "ids" in which ? !which.ids.length : !which.appIds.length || !which.variants.length;
    if (nothing) return [];
    const rows = await this.run((db) =>
      db
        .select({ id: b.id, appId: b.appId, variant: b.variant, number: b.number, status: b.status, artifacts: b.artifacts })
        .from(b)
        .where("ids" in which ? inArray(b.id, [...which.ids]) : and(inArray(b.appId, [...which.appIds]), inArray(b.variant, [...which.variants])))
        .orderBy(desc(b.number)),
    );
    return rows.map((row) => ({ ...row, artifacts: row.artifacts as Artifact[] }));
  }

  async listNewestBuilds(appIds: readonly string[], limit: number): Promise<BuildHead[]> {
    if (!appIds.length) return [];
    const b = schema.builds;
    return this.run((db) => {
      const placed = db
        .select({ id: b.id, place: sql<number>`row_number() over (partition by ${b.appId}, ${b.variant} order by ${b.number} desc)`.as("place") })
        .from(b)
        .where(inArray(b.appId, [...appIds]))
        .as("placed");
      return db
        .select({ id: b.id, appId: b.appId, variant: b.variant, number: b.number, versionName: b.versionName, versionCode: b.versionCode, status: b.status, release: b.release, createdAt: b.createdAt, updatedAt: b.updatedAt, finishedAt: b.finishedAt })
        .from(b)
        .innerJoin(placed, eq(placed.id, b.id))
        .where(lte(placed.place, limit))
        .orderBy(desc(b.number));
    });
  }

  async listAppsWithoutMac(since: Date): Promise<string[]> {
    const b = schema.builds;
    const rows = await this.run((db) =>
      db
        .selectDistinct({ appId: b.appId })
        .from(b)
        .where(and(inArray(b.status, ["ready", "failed"]), gte(b.createdAt, since), sql`${b.failure} like ${'%"code":"ios_no_mac_runner"%'}`)),
    );
    return rows.map((row) => row.appId);
  }

  async listBuilds(input: { status?: BuildStatus; limit: number; newestFirst?: boolean }): Promise<Build[]> {
    const rows = await this.run((db) =>
      db
        .select()
        .from(schema.builds)
        .where(input.status ? eq(schema.builds.status, input.status) : undefined)
        .orderBy(input.newestFirst ? desc(schema.builds.createdAt) : asc(schema.builds.createdAt))
        .limit(input.limit),
    );
    return rows.map(toBuild);
  }

  async updateBuild(id: string, patch: BuildPatch, now: Date): Promise<void> {
    await this.run((db) => db.update(schema.builds).set({ ...patch, updatedAt: now }).where(eq(schema.builds.id, id)));
  }

  async createRelease(release: PluginRelease): Promise<void> {
    await this.run((db) => db.insert(schema.pluginReleases).values(release));
  }

  async getRelease(id: string): Promise<PluginRelease | null> {
    const rows = await this.run((db) => db.select().from(schema.pluginReleases).where(eq(schema.pluginReleases.id, id)).limit(1));
    return rows[0] ?? null;
  }

  async getReleaseByVersion(version: string, product: PluginProduct = "yallapp"): Promise<PluginRelease | null> {
    const rows = await this.run((db) =>
      db.select().from(schema.pluginReleases).where(and(eq(schema.pluginReleases.version, version), eq(schema.pluginReleases.product, product))).limit(1),
    );
    return (rows[0] as PluginRelease | undefined) ?? null;
  }

  async listReleases(): Promise<PluginRelease[]> {
    return this.run((db) => db.select().from(schema.pluginReleases).orderBy(desc(schema.pluginReleases.createdAt)));
  }

  async updateRelease(id: string, patch: ReleasePatch): Promise<void> {
    await this.run((db) => db.update(schema.pluginReleases).set(patch).where(eq(schema.pluginReleases.id, id)));
  }

  async deleteRelease(id: string): Promise<void> {
    await this.run((db) => db.delete(schema.pluginReleases).where(eq(schema.pluginReleases.id, id)));
  }

  async createAsset(asset: Asset): Promise<void> {
    await this.run((db) => db.insert(schema.assets).values(asset));
  }

  async getAsset(id: string): Promise<Asset | null> {
    const rows = await this.run((db) => db.select().from(schema.assets).where(eq(schema.assets.id, id)).limit(1));
    return rows[0] ?? null;
  }

  async listAssetsByClient(clientId: string): Promise<Asset[]> {
    return this.run((db) => db.select().from(schema.assets).where(eq(schema.assets.clientId, clientId)));
  }

  async deleteAsset(id: string): Promise<void> {
    await this.run((db) => db.delete(schema.assets).where(eq(schema.assets.id, id)));
  }

  async createResetToken(token: ResetToken): Promise<void> {
    await this.run((db) => db.insert(schema.resetTokens).values(token));
  }

  async getResetToken(tokenHash: string): Promise<ResetToken | null> {
    const rows = await this.run((db) =>
      db.select().from(schema.resetTokens).where(eq(schema.resetTokens.tokenHash, tokenHash)).limit(1),
    );
    return rows[0] ?? null;
  }

  async consumeResetToken(tokenHash: string, now: Date): Promise<boolean> {
    const [result] = await this.run((db) =>
      db
        .update(schema.resetTokens)
        .set({ usedAt: now })
        .where(and(eq(schema.resetTokens.tokenHash, tokenHash), isNull(schema.resetTokens.usedAt))),
    );
    return result.affectedRows === 1;
  }

  async createHostedUser(input: {
    appId: string;
    phone: string | null;
    name: string;
    email: string | null;
    city: string | null;
    username?: string | null;
    now: Date;
  }): Promise<HostedUser | null> {
    const row = {
      appId: input.appId,
      phone: input.phone,
      name: input.name,
      email: input.email,
      city: input.city,
      username: input.username ?? null,
      notificationsReadAt: null,
      createdAt: input.now,
      updatedAt: input.now,
    };
    // 18 An email account: one per address (no unique index, so emails typed at phone sign-up never clash).
    if (input.phone === null && (!input.email || (await this.getHostedEmailUser(input.appId, input.email)))) return null;
    try {
      const [result] = await this.run((db) => db.insert(schema.hostedUsers).values(row));
      return { id: Number(result.insertId), ...row };
    } catch (error) {
      if (errorCode(error) === "ER_DUP_ENTRY") return null;
      throw error;
    }
  }

  async getHostedUser(appId: string, id: number): Promise<HostedUser | null> {
    const rows = await this.run((db) =>
      db
        .select()
        .from(schema.hostedUsers)
        .where(and(eq(schema.hostedUsers.appId, appId), eq(schema.hostedUsers.id, id)))
        .limit(1),
    );
    return rows[0] ?? null;
  }

  async getHostedUserByPhone(appId: string, phone: string): Promise<HostedUser | null> {
    const rows = await this.run((db) =>
      db
        .select()
        .from(schema.hostedUsers)
        .where(and(eq(schema.hostedUsers.appId, appId), eq(schema.hostedUsers.phone, phone)))
        .limit(1),
    );
    return rows[0] ?? null;
  }

  async getHostedEmailUser(appId: string, email: string): Promise<HostedUser | null> {
    const t = schema.hostedUsers;
    const rows = await this.run((db) =>
      db.select().from(t).where(and(eq(t.appId, appId), isNull(t.phone), eq(t.email, email))).orderBy(asc(t.id)).limit(1),
    );
    return rows[0] ?? null;
  }

  async getHostedUserByUsername(appId: string, username: string): Promise<HostedUser | null> {
    const t = schema.hostedUsers;
    const rows = await this.run((db) => db.select().from(t).where(and(eq(t.appId, appId), eq(t.username, username))).limit(1));
    return rows[0] ?? null;
  }

  async getHostedUserPassword(appId: string, userId: number): Promise<string | null> {
    const t = schema.hostedUserPasswords;
    const rows = await this.run((db) =>
      db.select({ hash: t.passwordHash }).from(t).where(and(eq(t.appId, appId), eq(t.userId, userId))).limit(1),
    );
    return rows[0]?.hash ?? null;
  }

  async setHostedUserPassword(appId: string, userId: number, passwordHash: string, now: Date): Promise<void> {
    // Only for the app's own user: the password row hangs off the user's.
    if (!(await this.getHostedUser(appId, userId))) return;
    const t = schema.hostedUserPasswords;
    await this.run((db) =>
      db
        .insert(t)
        .values({ userId, appId, passwordHash, updatedAt: now })
        .onDuplicateKeyUpdate({ set: { passwordHash, updatedAt: now } }),
    );
  }

  async updateHostedUser(appId: string, id: number, patch: HostedUserPatch, now: Date): Promise<void> {
    await this.run((db) =>
      db
        .update(schema.hostedUsers)
        .set({ ...patch, updatedAt: now })
        .where(and(eq(schema.hostedUsers.appId, appId), eq(schema.hostedUsers.id, id))),
    );
  }

  async deleteHostedUser(appId: string, id: number): Promise<void> {
    // Devices, refresh tokens and the customer's own notifications cascade.
    await this.run((db) =>
      db.delete(schema.hostedUsers).where(and(eq(schema.hostedUsers.appId, appId), eq(schema.hostedUsers.id, id))),
    );
  }

  async createHostedDevice(device: HostedDevice): Promise<void> {
    await this.run((db) => db.insert(schema.hostedDevices).values(device));
  }

  async getHostedDevice(appId: string, id: string): Promise<HostedDevice | null> {
    const rows = await this.run((db) =>
      db
        .select()
        .from(schema.hostedDevices)
        .where(and(eq(schema.hostedDevices.appId, appId), eq(schema.hostedDevices.id, id)))
        .limit(1),
    );
    return rows[0] ?? null;
  }

  async findHostedDevice(appId: string, userId: number, deviceId: string): Promise<HostedDevice | null> {
    const rows = await this.run((db) =>
      db
        .select()
        .from(schema.hostedDevices)
        .where(
          and(
            eq(schema.hostedDevices.appId, appId),
            eq(schema.hostedDevices.userId, userId),
            eq(schema.hostedDevices.deviceId, deviceId),
          ),
        )
        .limit(1),
    );
    return rows[0] ?? null;
  }

  async listHostedDevices(appId: string, userId: number): Promise<HostedDevice[]> {
    return this.run((db) =>
      db
        .select()
        .from(schema.hostedDevices)
        .where(and(eq(schema.hostedDevices.appId, appId), eq(schema.hostedDevices.userId, userId)))
        .orderBy(desc(schema.hostedDevices.lastSeenAt)),
    );
  }

  async updateHostedDevice(appId: string, id: string, patch: HostedDevicePatch): Promise<void> {
    await this.run((db) =>
      db
        .update(schema.hostedDevices)
        .set(patch)
        .where(and(eq(schema.hostedDevices.appId, appId), eq(schema.hostedDevices.id, id))),
    );
  }

  async listAppHostedDevices(appId: string): Promise<HostedDevice[]> {
    return this.run((db) => db.select().from(schema.hostedDevices).where(eq(schema.hostedDevices.appId, appId)));
  }

  async listHostedUserIds(appId: string): Promise<{ id: number; createdAt: Date }[]> {
    return this.run((db) => db.select({ id: schema.hostedUsers.id, createdAt: schema.hostedUsers.createdAt }).from(schema.hostedUsers).where(eq(schema.hostedUsers.appId, appId)));
  }

  async listAudienceUserIds(input: { appId: string; who: "buyers" | "students" | "members"; courseId?: number | null; now: Date }): Promise<number[]> {
    const rows: { userId: number | null }[] = await this.run((db) => {
      if (input.who === "buyers") {
        return db
          .selectDistinct({ userId: schema.catalogOrders.userId })
          .from(schema.catalogOrders)
          .where(and(eq(schema.catalogOrders.appId, input.appId), isNotNull(schema.catalogOrders.userId), isNotNull(schema.catalogOrders.paidAt)));
      }
      if (input.who === "students") {
        return db
          .selectDistinct({ userId: schema.courseEnrollments.userId })
          .from(schema.courseEnrollments)
          .where(and(eq(schema.courseEnrollments.appId, input.appId), input.courseId == null ? undefined : eq(schema.courseEnrollments.courseId, input.courseId)));
      }
      return db
        .selectDistinct({ userId: schema.memberships.userId })
        .from(schema.memberships)
        .where(
          and(
            eq(schema.memberships.appId, input.appId),
            eq(schema.memberships.status, "active"),
            or(isNull(schema.memberships.endsAt), gt(schema.memberships.endsAt, input.now)),
          ),
        );
    });
    return rows.flatMap((r) => (r.userId === null ? [] : [Number(r.userId)])).sort((a, b) => a - b);
  }

  async deleteHostedDevice(appId: string, id: string): Promise<void> {
    // Its refresh tokens cascade.
    await this.run((db) =>
      db.delete(schema.hostedDevices).where(and(eq(schema.hostedDevices.appId, appId), eq(schema.hostedDevices.id, id))),
    );
  }

  async listHostedPushDevices(appId: string, userIds: number[] | null, audience: PushAudience = "customers"): Promise<HostedDevice[]> {
    if (userIds !== null && userIds.length === 0) return [];
    const role = schema.hostedDevices.appRole;
    return this.run((db) =>
      db
        .select()
        .from(schema.hostedDevices)
        .where(
          and(
            eq(schema.hostedDevices.appId, appId),
            isNotNull(schema.hostedDevices.pushToken),
            userIds === null ? undefined : inArray(schema.hostedDevices.userId, userIds),
            // 112.3 Each app's own pushes; devices of apps built before (no role) get both.
            audience === "second" ? or(isNull(role), ne(role, "customer")) : or(isNull(role), eq(role, "customer")),
          ),
        ),
    );
  }

  async clearHostedPushToken(appId: string, token: string): Promise<void> {
    await this.run((db) =>
      db
        .update(schema.hostedDevices)
        .set({ pushToken: null })
        .where(and(eq(schema.hostedDevices.appId, appId), eq(schema.hostedDevices.pushToken, token))),
    );
  }

  async createHostedRefreshToken(token: HostedRefreshToken): Promise<void> {
    await this.run((db) => db.insert(schema.hostedRefreshTokens).values(token));
  }

  async takeHostedRefreshToken(tokenHash: string): Promise<HostedRefreshToken | null> {
    const rows = await this.run((db) =>
      db.select().from(schema.hostedRefreshTokens).where(eq(schema.hostedRefreshTokens.tokenHash, tokenHash)).limit(1),
    );
    const token = rows[0];
    if (!token) return null;
    // Whoever deletes the row owns the token: a replay racing this one gets nothing.
    const [result] = await this.run((db) =>
      db.delete(schema.hostedRefreshTokens).where(eq(schema.hostedRefreshTokens.tokenHash, tokenHash)),
    );
    return result.affectedRows === 1 ? token : null;
  }

  async createHostedChallenge(challenge: HostedChallenge): Promise<void> {
    await this.run((db) => db.insert(schema.hostedChallenges).values(challenge));
  }

  async getHostedChallenge(tokenHash: string): Promise<HostedChallenge | null> {
    const rows = await this.run((db) =>
      db.select().from(schema.hostedChallenges).where(eq(schema.hostedChallenges.tokenHash, tokenHash)).limit(1),
    );
    return rows[0] ?? null;
  }

  async addHostedChallengeAttempt(tokenHash: string): Promise<number> {
    await this.run((db) =>
      db
        .update(schema.hostedChallenges)
        .set({ attempts: sql`${schema.hostedChallenges.attempts} + 1` })
        .where(eq(schema.hostedChallenges.tokenHash, tokenHash)),
    );
    const challenge = await this.getHostedChallenge(tokenHash);
    return challenge ? challenge.attempts : Number.MAX_SAFE_INTEGER;
  }

  async deleteHostedChallenge(tokenHash: string): Promise<void> {
    await this.run((db) => db.delete(schema.hostedChallenges).where(eq(schema.hostedChallenges.tokenHash, tokenHash)));
  }

  async purgeHostedExpired(now: Date): Promise<void> {
    await this.run((db) => db.delete(schema.hostedChallenges).where(lte(schema.hostedChallenges.expiresAt, now)));
    await this.run((db) => db.delete(schema.hostedRefreshTokens).where(lte(schema.hostedRefreshTokens.expiresAt, now)));
  }

  async createHostedNotification(input: Omit<HostedNotification, "id">): Promise<HostedNotification> {
    const [result] = await this.run((db) => db.insert(schema.hostedNotifications).values(input));
    return { id: Number(result.insertId), ...input };
  }

  private hostedInboxWhere(appId: string, userId: number) {
    const n = schema.hostedNotifications;
    const r = schema.hostedNotificationRecipients;
    return and(
      eq(n.appId, appId),
      or(
        eq(n.userId, userId),
        and(isNull(n.userId), eq(n.targeted, false)),
        // 85.2 A campaign to some people: theirs only.
        and(isNull(n.userId), eq(n.targeted, true), sql`exists (select 1 from ${r} where ${r.notificationId} = ${n.id} and ${r.userId} = ${userId})`),
      ),
    );
  }

  async listHostedNotifications(input: {
    appId: string;
    userId: number;
    since: Date;
    page: number;
    perPage: number;
  }): Promise<{ items: HostedNotification[]; total: number }> {
    const where = and(this.hostedInboxWhere(input.appId, input.userId), gte(schema.hostedNotifications.createdAt, input.since));
    const [items, totals] = await Promise.all([
      this.run((db) =>
        db
          .select()
          .from(schema.hostedNotifications)
          .where(where)
          .orderBy(desc(schema.hostedNotifications.createdAt), desc(schema.hostedNotifications.id))
          .limit(input.perPage)
          .offset((input.page - 1) * input.perPage),
      ),
      this.run((db) => db.select({ n: count() }).from(schema.hostedNotifications).where(where)),
    ]);
    return { items, total: totals[0]?.n ?? 0 };
  }

  async countHostedNotificationsAfter(input: { appId: string; userId: number; after: Date }): Promise<number> {
    const rows = await this.run((db) =>
      db
        .select({ n: count() })
        .from(schema.hostedNotifications)
        .where(and(this.hostedInboxWhere(input.appId, input.userId), gt(schema.hostedNotifications.createdAt, input.after))),
    );
    return rows[0]?.n ?? 0;
  }

  async listHostedBroadcasts(appId: string, limit: number): Promise<HostedNotification[]> {
    return this.run((db) =>
      db
        .select()
        .from(schema.hostedNotifications)
        .where(and(eq(schema.hostedNotifications.appId, appId), isNull(schema.hostedNotifications.userId), eq(schema.hostedNotifications.targeted, false)))
        .orderBy(desc(schema.hostedNotifications.createdAt), desc(schema.hostedNotifications.id))
        .limit(limit),
    );
  }

  async addHostedNotificationRecipients(appId: string, notificationId: number, userIds: number[]): Promise<void> {
    const ids = [...new Set(userIds)];
    for (let i = 0; i < ids.length; i += 1000) {
      const batch = ids.slice(i, i + 1000).map((userId) => ({ notificationId, appId, userId }));
      await this.run((db) => db.insert(schema.hostedNotificationRecipients).ignore().values(batch));
    }
  }

  async countHostedUsers(appId: string): Promise<number> {
    const rows = await this.run((db) =>
      db.select({ n: count() }).from(schema.hostedUsers).where(eq(schema.hostedUsers.appId, appId)),
    );
    return rows[0]?.n ?? 0;
  }

  async countHostedEmailOnlyUsers(appId: string): Promise<number> {
    const rows = await this.run((db) =>
      db
        .select({ n: count() })
        .from(schema.hostedUsers)
        .where(and(eq(schema.hostedUsers.appId, appId), isNull(schema.hostedUsers.phone))),
    );
    return rows[0]?.n ?? 0;
  }

  // 34 Keys that sign own API apps' access tokens

  async listAppAuthKeys(appId: string): Promise<AppAuthKey[]> {
    const rows = await this.run((db) =>
      db
        .select()
        .from(schema.appAuthKeys)
        .where(eq(schema.appAuthKeys.appId, appId))
        .orderBy(desc(schema.appAuthKeys.createdAt), desc(schema.appAuthKeys.kid)),
    );
    return rows.map((row) => ({ ...row, alg: "ES256" as const }));
  }

  async createAppAuthKey(key: AppAuthKey): Promise<void> {
    await this.run((db) => db.insert(schema.appAuthKeys).values(key));
  }

  async retireAppAuthKeys(appId: string, now: Date): Promise<void> {
    await this.run((db) =>
      db
        .update(schema.appAuthKeys)
        .set({ retiredAt: now, privateKeyEncrypted: null })
        .where(and(eq(schema.appAuthKeys.appId, appId), isNull(schema.appAuthKeys.retiredAt))),
    );
  }

  async deleteAppAuthKeysRetiredBefore(appId: string, before: Date): Promise<void> {
    await this.run((db) =>
      db.delete(schema.appAuthKeys).where(and(eq(schema.appAuthKeys.appId, appId), isNotNull(schema.appAuthKeys.retiredAt), lt(schema.appAuthKeys.retiredAt, before))),
    );
  }

  // 136 Yallapp sets up notifications

  async listPlatformSigningKeys(purpose: PlatformKeyPurpose): Promise<PlatformSigningKey[]> {
    const t = schema.platformSigningKeys;
    const rows = await this.run((db) => db.select().from(t).where(eq(t.purpose, purpose)).orderBy(desc(t.createdAt), desc(t.kid)));
    return rows.map((row) => ({ ...row, alg: "ES256" as const }));
  }

  async createPlatformSigningKey(key: PlatformSigningKey): Promise<void> {
    await this.run((db) => db.insert(schema.platformSigningKeys).values(key));
  }

  async retirePlatformSigningKeys(purpose: PlatformKeyPurpose, now: Date): Promise<void> {
    const t = schema.platformSigningKeys;
    await this.run((db) => db.update(t).set({ retiredAt: now, privateKeyEncrypted: null }).where(and(eq(t.purpose, purpose), isNull(t.retiredAt))));
  }

  async deletePlatformSigningKeysRetiredBefore(purpose: PlatformKeyPurpose, before: Date): Promise<void> {
    const t = schema.platformSigningKeys;
    await this.run((db) => db.delete(t).where(and(eq(t.purpose, purpose), isNotNull(t.retiredAt), lt(t.retiredAt, before))));
  }

  async listFirebaseProjects(): Promise<FirebaseProject[]> {
    const t = schema.firebaseProjects;
    return this.run((db) => db.select().from(t).orderBy(asc(t.createdAt), asc(t.projectId)));
  }

  async getFirebaseProject(projectId: string): Promise<FirebaseProject | null> {
    const t = schema.firebaseProjects;
    const [row] = await this.run((db) => db.select().from(t).where(eq(t.projectId, projectId)).limit(1));
    return row ?? null;
  }

  async saveFirebaseProject(project: FirebaseProject): Promise<void> {
    const { projectId: _id, createdAt: _created, ...rest } = project;
    void _id;
    void _created;
    await this.run((db) => db.insert(schema.firebaseProjects).values(project).onDuplicateKeyUpdate({ set: rest }));
  }

  async deleteFirebaseProject(projectId: string): Promise<void> {
    await this.run((db) => db.delete(schema.firebaseProjects).where(eq(schema.firebaseProjects.projectId, projectId)));
  }

  async countAppFirebaseAppsByProject(): Promise<Record<string, number>> {
    const t = schema.appFirebaseApps;
    const rows = await this.run((db) => db.select({ project: t.firebaseProjectId, n: count() }).from(t).groupBy(t.firebaseProjectId));
    return Object.fromEntries(rows.map((r) => [r.project, Number(r.n)]));
  }

  async listAppFirebaseApps(appId: string): Promise<AppFirebaseApp[]> {
    const t = schema.appFirebaseApps;
    const rows = await this.run((db) => db.select().from(t).where(eq(t.appId, appId)));
    return rows.sort(firebaseAppOrder);
  }

  async listFirebaseAppsOfApps(appIds: readonly string[]): Promise<AppFirebaseApp[]> {
    if (!appIds.length) return [];
    const t = schema.appFirebaseApps;
    const rows = await this.run((db) => db.select().from(t).where(inArray(t.appId, [...appIds])));
    return rows.sort(firebaseAppOrder);
  }

  async saveAppFirebaseApp(row: AppFirebaseApp): Promise<void> {
    const { appId: _app, variant: _variant, platform: _platform, createdAt: _created, ...rest } = row;
    void _app;
    void _variant;
    void _platform;
    void _created;
    await this.run((db) => db.insert(schema.appFirebaseApps).values(row).onDuplicateKeyUpdate({ set: rest }));
  }

  async deleteAppFirebaseApp(appId: string, variant: FirebaseAppVariant, platform: FirebaseAppPlatform): Promise<void> {
    const t = schema.appFirebaseApps;
    await this.run((db) => db.delete(t).where(and(eq(t.appId, appId), eq(t.variant, variant), eq(t.platform, platform))));
  }

  // Catalog

  async listCatalogCategories(appId: string): Promise<CatalogCategory[]> {
    return this.run((db) =>
      db
        .select()
        .from(schema.catalogCategories)
        .where(eq(schema.catalogCategories.appId, appId))
        .orderBy(asc(schema.catalogCategories.position), asc(schema.catalogCategories.id)),
    );
  }

  async createCatalogCategory(input: { appId: string; name: string; now: Date; sample?: boolean; names?: LangText | null; parentId?: number | null }): Promise<CatalogCategory> {
    const rows = await this.run((db) =>
      db
        .select({ next: sql<number | null>`max(${schema.catalogCategories.position}) + 1` })
        .from(schema.catalogCategories)
        .where(eq(schema.catalogCategories.appId, input.appId)),
    );
    const values = { appId: input.appId, name: input.name, position: Number(rows[0]?.next ?? 0), sample: input.sample === true, createdAt: input.now, names: input.names ?? null, parentId: input.parentId ?? null };
    const [result] = await this.run((db) => db.insert(schema.catalogCategories).values(values));
    return { id: Number(result.insertId), ...values };
  }

  async setCatalogCategoryNames(appId: string, id: number, names: LangText | null): Promise<void> {
    await this.run((db) =>
      db
        .update(schema.catalogCategories)
        .set({ names })
        .where(and(eq(schema.catalogCategories.appId, appId), eq(schema.catalogCategories.id, id))),
    );
  }

  async renameCatalogCategory(appId: string, id: number, name: string): Promise<void> {
    await this.run((db) =>
      db
        .update(schema.catalogCategories)
        // 157 Renamed in the dashboard, a demo's category is the owner's.
        .set({ name, sample: false })
        .where(and(eq(schema.catalogCategories.appId, appId), eq(schema.catalogCategories.id, id))),
    );
  }

  async setCatalogCategoryParent(appId: string, id: number, parentId: number | null): Promise<void> {
    await this.run((db) =>
      db
        .update(schema.catalogCategories)
        .set({ parentId })
        .where(and(eq(schema.catalogCategories.appId, appId), eq(schema.catalogCategories.id, id))),
    );
  }

  async reorderCatalogCategories(appId: string, ids: number[]): Promise<void> {
    const ordered = categoryOrder(await this.listCatalogCategories(appId), ids);
    for (const [position, id] of ordered.entries()) {
      await this.run((db) =>
        db
          .update(schema.catalogCategories)
          .set({ position })
          .where(and(eq(schema.catalogCategories.appId, appId), eq(schema.catalogCategories.id, id))),
      );
    }
  }

  async deleteCatalogCategory(appId: string, id: number, now: Date): Promise<void> {
    await this.run((db) =>
      db.delete(schema.catalogCategories).where(and(eq(schema.catalogCategories.appId, appId), eq(schema.catalogCategories.id, id))),
    );
    // 208 Its sub-categories become main categories.
    await this.run((db) =>
      db
        .update(schema.catalogCategories)
        .set({ parentId: null })
        .where(and(eq(schema.catalogCategories.appId, appId), eq(schema.catalogCategories.parentId, id))),
    );
    for (const product of await this.listCatalogProducts(appId)) {
      if (product.categoryIds.includes(id)) {
        await this.updateCatalogProduct(appId, product.id, { categoryIds: product.categoryIds.filter((c) => c !== id) }, now);
      }
    }
  }

  async listCatalogProducts(appId: string): Promise<CatalogProduct[]> {
    return this.run((db) =>
      db
        .select()
        .from(schema.catalogProducts)
        .where(eq(schema.catalogProducts.appId, appId))
        .orderBy(desc(schema.catalogProducts.createdAt), desc(schema.catalogProducts.id)),
    );
  }

  async getCatalogProduct(appId: string, id: number): Promise<CatalogProduct | null> {
    const rows = await this.run((db) =>
      db
        .select()
        .from(schema.catalogProducts)
        .where(and(eq(schema.catalogProducts.appId, appId), eq(schema.catalogProducts.id, id)))
        .limit(1),
    );
    return rows[0] ?? null;
  }

  async createCatalogProduct(input: CatalogProductInput, now: Date): Promise<CatalogProduct> {
    const values = { ...input, salesCount: 0, createdAt: now, updatedAt: now };
    const [result] = await this.run((db) => db.insert(schema.catalogProducts).values(values));
    return { id: Number(result.insertId), ...values };
  }

  async updateCatalogProduct(appId: string, id: number, input: Partial<CatalogProductInput>, now: Date): Promise<void> {
    const { appId: _ignored, ...patch } = input;
    void _ignored;
    await this.run((db) =>
      db
        .update(schema.catalogProducts)
        .set({ ...patch, updatedAt: now })
        .where(and(eq(schema.catalogProducts.appId, appId), eq(schema.catalogProducts.id, id))),
    );
  }

  async deleteCatalogProduct(appId: string, id: number): Promise<void> {
    await this.run((db) =>
      db.delete(schema.catalogProducts).where(and(eq(schema.catalogProducts.appId, appId), eq(schema.catalogProducts.id, id))),
    );
  }

  async listCatalogCoupons(appId: string): Promise<CatalogCoupon[]> {
    const t = schema.catalogCoupons;
    return this.run((db) => db.select().from(t).where(eq(t.appId, appId)).orderBy(desc(t.id)));
  }

  async getCatalogCouponByCode(appId: string, code: string): Promise<CatalogCoupon | null> {
    const t = schema.catalogCoupons;
    const [row] = await this.run((db) => db.select().from(t).where(and(eq(t.appId, appId), eq(t.code, code))).limit(1));
    return row ?? null;
  }

  async createCatalogCoupon(input: Omit<CatalogCoupon, "id" | "usedCount">): Promise<CatalogCoupon | null> {
    try {
      const [result] = await this.run((db) => db.insert(schema.catalogCoupons).values({ ...input, usedCount: 0 }));
      return { id: Number(result.insertId), ...input, usedCount: 0 };
    } catch (error) {
      if (errorCode(error) === "ER_DUP_ENTRY") return null;
      throw error;
    }
  }

  async setCatalogCouponActive(appId: string, id: number, active: boolean): Promise<void> {
    const t = schema.catalogCoupons;
    await this.run((db) => db.update(t).set({ active }).where(and(eq(t.appId, appId), eq(t.id, id))));
  }

  async deleteCatalogCoupon(appId: string, id: number): Promise<void> {
    const t = schema.catalogCoupons;
    await this.run((db) => db.delete(t).where(and(eq(t.appId, appId), eq(t.id, id))));
  }

  async useCatalogCoupon(appId: string, id: number): Promise<boolean> {
    const t = schema.catalogCoupons;
    // One statement, so two orders paid at once can't both take the last use.
    const [done] = await this.run((db) =>
      db
        .update(t)
        .set({ usedCount: sql`${t.usedCount} + 1` })
        .where(and(eq(t.appId, appId), eq(t.id, id), or(isNull(t.maxUses), lt(t.usedCount, t.maxUses)))),
    );
    return done.affectedRows > 0;
  }

  async updateCatalogCoupon(appId: string, id: number, patch: Partial<Omit<CatalogCoupon, "id" | "appId" | "usedCount" | "createdAt">>): Promise<boolean> {
    const t = schema.catalogCoupons;
    if (Object.keys(patch).length === 0) return true;
    try {
      await this.run((db) => db.update(t).set(patch).where(and(eq(t.appId, appId), eq(t.id, id))));
      return true;
    } catch (error) {
      if (errorCode(error) === "ER_DUP_ENTRY") return false;
      throw error;
    }
  }

  // 289.14 "Buy X, get Y" offers

  async listStoreOffers(appId: string): Promise<StoreOffer[]> {
    const t = schema.storeOffers;
    return this.run((db) => db.select().from(t).where(eq(t.appId, appId)).orderBy(desc(t.id)));
  }

  async getStoreOffer(appId: string, id: number): Promise<StoreOffer | null> {
    const t = schema.storeOffers;
    const [row] = await this.run((db) => db.select().from(t).where(and(eq(t.appId, appId), eq(t.id, id))).limit(1));
    return row ?? null;
  }

  async createStoreOffer(input: Omit<StoreOffer, "id">): Promise<StoreOffer> {
    const [result] = await this.run((db) => db.insert(schema.storeOffers).values(input));
    return { ...input, id: Number(result.insertId) };
  }

  async updateStoreOffer(appId: string, id: number, patch: Partial<Omit<StoreOffer, "id" | "appId" | "createdAt">>): Promise<boolean> {
    const t = schema.storeOffers;
    if (!(await this.getStoreOffer(appId, id))) return false;
    if (Object.keys(patch).length > 0) await this.run((db) => db.update(t).set(patch).where(and(eq(t.appId, appId), eq(t.id, id))));
    return true;
  }

  async deleteStoreOffer(appId: string, id: number): Promise<boolean> {
    const t = schema.storeOffers;
    const [result] = await this.run((db) => db.delete(t).where(and(eq(t.appId, appId), eq(t.id, id))));
    return result.affectedRows > 0;
  }

  // 131 The flower shop

  private flashSaleOf(row: typeof schema.storeFlashSales.$inferSelect): StoreFlashSale {
    const { data, unitLimit, ...rest } = row;
    return { ...rest, ...data, limit: unitLimit };
  }

  async listFlashSales(appId: string): Promise<StoreFlashSale[]> {
    const t = schema.storeFlashSales;
    const rows = await this.run((db) => db.select().from(t).where(eq(t.appId, appId)).orderBy(desc(t.id)));
    return rows.map((r) => this.flashSaleOf(r));
  }

  async getFlashSale(appId: string, id: number): Promise<StoreFlashSale | null> {
    const t = schema.storeFlashSales;
    const [row] = await this.run((db) => db.select().from(t).where(and(eq(t.appId, appId), eq(t.id, id))).limit(1));
    return row ? this.flashSaleOf(row) : null;
  }

  async createFlashSale(input: Omit<StoreFlashSale, "id" | "sold">): Promise<StoreFlashSale> {
    const { productIds, categoryId, discount, platformCode, titles, limit, ...rest } = input;
    const [result] = await this.run((db) =>
      db.insert(schema.storeFlashSales).values({ ...rest, unitLimit: limit, sold: 0, data: { productIds, categoryId, discount, platformCode, ...(titles ? { titles } : {}) } }),
    );
    return { ...input, id: Number(result.insertId), sold: 0 };
  }

  async updateFlashSale(appId: string, id: number, patch: Partial<Omit<StoreFlashSale, "id" | "appId" | "createdAt">>): Promise<void> {
    const current = await this.getFlashSale(appId, id);
    if (!current) return;
    const next = { ...current, ...patch };
    const t = schema.storeFlashSales;
    await this.run((db) =>
      db
        .update(t)
        .set({
          title: next.title,
          startsAt: next.startsAt,
          endsAt: next.endsAt,
          unitLimit: next.limit,
          active: next.active,
          updatedAt: next.updatedAt,
          data: { productIds: next.productIds, categoryId: next.categoryId, discount: next.discount, platformCode: next.platformCode, ...(next.titles ? { titles: next.titles } : {}) },
          ...(patch.sold !== undefined ? { sold: patch.sold } : {}),
        })
        .where(and(eq(t.appId, appId), eq(t.id, id))),
    );
  }

  async deleteFlashSale(appId: string, id: number): Promise<void> {
    const t = schema.storeFlashSales;
    await this.run((db) => db.delete(t).where(and(eq(t.appId, appId), eq(t.id, id))));
  }

  async addFlashSaleSold(appId: string, id: number, units: number): Promise<void> {
    const t = schema.storeFlashSales;
    await this.run((db) => db.update(t).set({ sold: sql`${t.sold} + ${units}` }).where(and(eq(t.appId, appId), eq(t.id, id))));
  }

  async countCatalogDeliveries(appId: string, date: string, pendingSince: Date): Promise<Record<string, number>> {
    const t = schema.catalogOrders;
    const rows = await this.run((db) =>
      db
        .select({ delivery: t.delivery, status: t.status, createdAt: t.createdAt, manual: isNotNull(t.manualPayment) })
        .from(t)
        .where(and(eq(t.appId, appId), eq(t.deliveryDate, date), inArray(t.status, ["pending", "processing", "completed"]))),
    );
    const counts: Record<string, number> = {};
    for (const o of rows) {
      if (o.status === "pending" && !o.manual && o.createdAt.getTime() <= pendingSince.getTime()) continue;
      const slot = o.delivery?.slot?.id ?? "";
      counts[slot] = (counts[slot] ?? 0) + 1;
    }
    return counts;
  }

  async createStoreDelivery(input: Omit<StoreDelivery, "id">): Promise<StoreDelivery> {
    const [result] = await this.run((db) =>
      db.insert(schema.storeDeliveries).values({
        appId: input.appId,
        userId: input.userId,
        deliveryDate: input.delivery.date,
        slotId: input.delivery.slot?.id ?? null,
        data: { delivery: input.delivery, lines: input.lines, buyer: input.buyer, passed: input.passed },
        createdAt: input.createdAt,
      }),
    );
    return { ...input, id: Number(result.insertId) };
  }

  async countStoreDeliveries(appId: string, date: string): Promise<Record<string, number>> {
    const t = schema.storeDeliveries;
    const rows = await this.run((db) =>
      db.select({ slot: t.slotId, n: count() }).from(t).where(and(eq(t.appId, appId), eq(t.deliveryDate, date))).groupBy(t.slotId),
    );
    const counts: Record<string, number> = {};
    for (const r of rows) counts[r.slot ?? ""] = Number(r.n);
    return counts;
  }

  async listStoreDeliveries(appId: string, limit: number): Promise<StoreDelivery[]> {
    const t = schema.storeDeliveries;
    const rows = await this.run((db) => db.select().from(t).where(eq(t.appId, appId)).orderBy(desc(t.createdAt), desc(t.id)).limit(limit));
    return rows.map((r) => ({ id: r.id, appId: r.appId, userId: r.userId, createdAt: r.createdAt, ...r.data }));
  }

  async deleteStoreDeliveriesBefore(before: Date): Promise<number> {
    const t = schema.storeDeliveries;
    const [done] = await this.run((db) => db.delete(t).where(lt(t.createdAt, before)));
    return done.affectedRows;
  }

  // 134 Connected stores' orders paid inside the app

  private storePlatformOrderOf(row: typeof schema.storePlatformOrders.$inferSelect): StorePlatformOrder {
    const { data, ...rest } = row;
    return { ...rest, ...data };
  }

  async createStorePlatformOrder(input: Omit<StorePlatformOrder, "id">): Promise<StorePlatformOrder> {
    const { appId, orderId, platform, status, platformOrderId, platformOrderNumber, attempts, createdAt, updatedAt, intent, quote, problem } = input;
    const [result] = await this.run((db) =>
      db.insert(schema.storePlatformOrders).values({ appId, orderId, platform, status, platformOrderId, platformOrderNumber, attempts, createdAt, updatedAt, data: { intent, quote, problem } }),
    );
    return { ...input, id: Number(result.insertId) };
  }

  async getStorePlatformOrder(appId: string, orderId: number): Promise<StorePlatformOrder | null> {
    const t = schema.storePlatformOrders;
    const [row] = await this.run((db) => db.select().from(t).where(and(eq(t.appId, appId), eq(t.orderId, orderId))).limit(1));
    return row ? this.storePlatformOrderOf(row) : null;
  }

  async updateStorePlatformOrder(appId: string, orderId: number, patch: Partial<Omit<StorePlatformOrder, "id" | "appId" | "orderId" | "createdAt">>, from?: StorePlatformOrderStatus[]): Promise<boolean> {
    const t = schema.storePlatformOrders;
    const { intent, quote, problem, ...columns } = patch;
    const set: Partial<typeof t.$inferInsert> = { ...columns };
    if (intent !== undefined || quote !== undefined || problem !== undefined) {
      const current = await this.getStorePlatformOrder(appId, orderId);
      if (!current) return false;
      set.data = { intent: intent ?? current.intent, quote: quote === undefined ? current.quote : quote, problem: problem === undefined ? current.problem : problem };
    }
    if (Object.keys(set).length === 0) return true;
    const where = and(eq(t.appId, appId), eq(t.orderId, orderId), ...(from ? [inArray(t.status, from)] : []));
    const [result] = await this.run((db) => db.update(t).set(set).where(where));
    return result.affectedRows === 1;
  }

  async listStorePlatformOrders(appId: string, limit: number): Promise<StorePlatformOrder[]> {
    const t = schema.storePlatformOrders;
    const rows = await this.run((db) => db.select().from(t).where(eq(t.appId, appId)).orderBy(desc(t.createdAt), desc(t.id)).limit(limit));
    return rows.map((r) => this.storePlatformOrderOf(r));
  }

  private giftOccasionOf(row: typeof schema.storeGiftOccasions.$inferSelect): GiftOccasion {
    const { data, occasionKey, ...rest } = row;
    return { ...rest, key: occasionKey, names: data.names, icon: data.icon, templates: data.templates };
  }

  async listGiftOccasions(appId: string): Promise<GiftOccasion[]> {
    const t = schema.storeGiftOccasions;
    const rows = await this.run((db) => db.select().from(t).where(eq(t.appId, appId)).orderBy(asc(t.position), asc(t.id)));
    return rows.map((r) => this.giftOccasionOf(r));
  }

  async createGiftOccasion(input: Omit<GiftOccasion, "id">): Promise<GiftOccasion> {
    const { key, names, icon, templates, ...rest } = input;
    const [result] = await this.run((db) => db.insert(schema.storeGiftOccasions).values({ ...rest, occasionKey: key, data: { names, icon, templates } }));
    return { ...input, id: Number(result.insertId) };
  }

  async updateGiftOccasion(appId: string, id: number, patch: Partial<Omit<GiftOccasion, "id" | "appId" | "createdAt">>): Promise<void> {
    const t = schema.storeGiftOccasions;
    const [row] = await this.run((db) => db.select().from(t).where(and(eq(t.appId, appId), eq(t.id, id))).limit(1));
    if (!row) return;
    const next = { ...this.giftOccasionOf(row), ...patch };
    await this.run((db) =>
      db
        .update(t)
        .set({ occasionKey: next.key, position: next.position, hidden: next.hidden, updatedAt: next.updatedAt, data: { names: next.names, icon: next.icon, templates: next.templates } })
        .where(and(eq(t.appId, appId), eq(t.id, id))),
    );
  }

  async deleteGiftOccasion(appId: string, id: number): Promise<void> {
    const t = schema.storeGiftOccasions;
    await this.run((db) => db.delete(t).where(and(eq(t.appId, appId), eq(t.id, id))));
  }

  // 289.15 The shop's spin wheel.

  async getStoreWheel(appId: string): Promise<StoreWheel | null> {
    const t = schema.storeWheels;
    const [row] = await this.run((db) => db.select().from(t).where(eq(t.appId, appId)).limit(1));
    return row ?? null;
  }

  async saveStoreWheel(wheel: StoreWheel): Promise<void> {
    const { appId: _appId, ...rest } = wheel;
    void _appId;
    await this.run((db) => db.insert(schema.storeWheels).values(wheel).onDuplicateKeyUpdate({ set: rest }));
  }

  async listStoreWheelSpins(appId: string, options: { userId?: number; limit: number }): Promise<StoreWheelSpin[]> {
    const t = schema.storeWheelSpins;
    const where = options.userId === undefined ? eq(t.appId, appId) : and(eq(t.appId, appId), eq(t.userId, options.userId));
    return this.run((db) => db.select().from(t).where(where).orderBy(desc(t.id)).limit(options.limit));
  }

  async addStoreWheelSpin(input: Omit<StoreWheelSpin, "id">): Promise<StoreWheelSpin | null> {
    try {
      const [result] = await this.run((db) => db.insert(schema.storeWheelSpins).values(input));
      return { ...input, id: Number(result.insertId) };
    } catch (error) {
      // The customer's turn was taken by another spin at the same moment.
      if (errorCode(error) === "ER_DUP_ENTRY") return null;
      throw error;
    }
  }

  async countStoreWheelSpins(appId: string): Promise<{ spins: number; wins: number }> {
    const t = schema.storeWheelSpins;
    const [row] = await this.run((db) => db.select({ spins: count(), wins: count(t.code) }).from(t).where(eq(t.appId, appId)));
    return { spins: Number(row?.spins ?? 0), wins: Number(row?.wins ?? 0) };
  }

  async listStoreWheelCouponIds(appId: string): Promise<number[]> {
    const t = schema.storeWheelSpins;
    const rows = await this.run((db) => db.select({ couponId: t.couponId }).from(t).where(and(eq(t.appId, appId), isNotNull(t.couponId))));
    return rows.map((r) => r.couponId!);
  }

  // 289.16 Group buying.

  async listStoreGroupDeals(appId: string): Promise<StoreGroupDeal[]> {
    const t = schema.storeGroupDeals;
    return this.run((db) => db.select().from(t).where(eq(t.appId, appId)).orderBy(desc(t.id)));
  }

  async getStoreGroupDeal(appId: string, id: number): Promise<StoreGroupDeal | null> {
    const t = schema.storeGroupDeals;
    const [row] = await this.run((db) => db.select().from(t).where(and(eq(t.appId, appId), eq(t.id, id))).limit(1));
    return row ?? null;
  }

  async createStoreGroupDeal(input: Omit<StoreGroupDeal, "id">): Promise<StoreGroupDeal> {
    const [result] = await this.run((db) => db.insert(schema.storeGroupDeals).values(input));
    return { ...input, id: Number(result.insertId) };
  }

  async updateStoreGroupDeal(appId: string, id: number, patch: Partial<Omit<StoreGroupDeal, "id" | "appId" | "createdAt">>): Promise<boolean> {
    const t = schema.storeGroupDeals;
    if (!(await this.getStoreGroupDeal(appId, id))) return false;
    if (Object.keys(patch).length > 0) await this.run((db) => db.update(t).set(patch).where(and(eq(t.appId, appId), eq(t.id, id))));
    return true;
  }

  /** Groups with how many members each has. */
  private async withMemberCounts(db: Db | Tx, rows: (typeof schema.storeGroups.$inferSelect)[]): Promise<StoreGroup[]> {
    if (rows.length === 0) return [];
    const m = schema.storeGroupMembers;
    const counts = await db
      .select({ groupId: m.groupId, n: count() })
      .from(m)
      .where(
        inArray(
          m.groupId,
          rows.map((r) => r.id),
        ),
      )
      .groupBy(m.groupId);
    const by = new Map(counts.map((c) => [c.groupId, Number(c.n)]));
    return rows.map((r) => ({ ...r, memberCount: by.get(r.id) ?? 0 }));
  }

  async getStoreGroup(appId: string, id: number): Promise<StoreGroup | null> {
    const t = schema.storeGroups;
    const [group] = await this.run(async (db) => this.withMemberCounts(db, await db.select().from(t).where(and(eq(t.appId, appId), eq(t.id, id))).limit(1)));
    return group ?? null;
  }

  async listStoreGroups(appId: string, filter: { dealIds?: number[]; statuses?: StoreGroupStatus[]; ids?: number[]; limit: number }): Promise<StoreGroup[]> {
    const t = schema.storeGroups;
    if ((filter.dealIds && filter.dealIds.length === 0) || (filter.statuses && filter.statuses.length === 0) || (filter.ids && filter.ids.length === 0)) return [];
    const where = and(
      eq(t.appId, appId),
      filter.dealIds ? inArray(t.dealId, filter.dealIds) : undefined,
      filter.statuses ? inArray(t.status, filter.statuses) : undefined,
      filter.ids ? inArray(t.id, filter.ids) : undefined,
    );
    return this.run(async (db) => this.withMemberCounts(db, await db.select().from(t).where(where).orderBy(desc(t.id)).limit(filter.limit)));
  }

  async listStoreGroupMembers(appId: string, groupIds: number[]): Promise<StoreGroupMember[]> {
    const t = schema.storeGroupMembers;
    if (groupIds.length === 0) return [];
    return this.run((db) => db.select().from(t).where(and(eq(t.appId, appId), inArray(t.groupId, groupIds))).orderBy(asc(t.id)));
  }

  async listStoreGroupMemberships(appId: string, userId: number, limit: number): Promise<StoreGroupMember[]> {
    const t = schema.storeGroupMembers;
    return this.run((db) => db.select().from(t).where(and(eq(t.appId, appId), eq(t.userId, userId))).orderBy(desc(t.id)).limit(limit));
  }

  async joinStoreGroup(input: {
    appId: string;
    dealId: number;
    userId: number;
    quantity: number;
    lang: string | null;
    now: Date;
    terms: Pick<StoreGroup, "productId" | "variantId" | "priceCents" | "size" | "endsAt">;
    place?: StoreGroupPlace | null;
  }): Promise<StoreGroupJoin> {
    const d = schema.storeGroupDeals;
    const g = schema.storeGroups;
    const m = schema.storeGroupMembers;
    return this.run((db) =>
      db.transaction(async (tx) => {
        // The deal held to the end: joins and leaves of it wait for each other, so a group can't overfill and two can't open.
        // Every read after it locks too, so each sees what was committed before it.
        const [deal] = await tx
          .select({ active: d.active })
          .from(d)
          .where(and(eq(d.appId, input.appId), eq(d.id, input.dealId)))
          .limit(1)
          .for("update");
        if (!deal || !deal.active) return { ok: false as const, reason: "no_deal" as const };
        let [open] = await tx
          .select()
          .from(g)
          .where(and(eq(g.dealId, input.dealId), eq(g.status, "open")))
          .orderBy(desc(g.id))
          .limit(1)
          .for("update");
        let expired: StoreGroup | null = null;
        if (open && open.endsAt.getTime() <= input.now.getTime()) {
          await tx.update(g).set({ status: "failed", closedAt: open.endsAt }).where(eq(g.id, open.id));
          expired = (await this.withMemberCounts(tx, [{ ...open, status: "failed", closedAt: open.endsAt }]))[0]!;
          open = undefined;
        }
        if (open) {
          const [mine] = await tx
            .select({ id: m.id })
            .from(m)
            .where(and(eq(m.groupId, open.id), eq(m.userId, input.userId)))
            .limit(1)
            .for("update");
          if (mine) {
            const [group] = await this.withMemberCounts(tx, [open]);
            return { ok: false as const, reason: "member" as const, group: group!, expired };
          }
        } else {
          const row = { appId: input.appId, dealId: input.dealId, ...input.terms, status: "open" as const, startedAt: input.now, closedAt: null, settledAt: null };
          const [made] = await tx.insert(g).values(row);
          open = { ...row, id: Number(made.insertId) };
        }
        const member = { appId: input.appId, groupId: open.id, userId: input.userId, quantity: input.quantity, lang: input.lang, joinedAt: input.now, outcome: null, orderId: null, place: input.place ?? null };
        const [added] = await tx.insert(m).values(member);
        const [counted] = await tx.select({ n: count() }).from(m).where(eq(m.groupId, open.id)).for("update");
        const members = Number(counted?.n ?? 0);
        const completed = members >= open.size;
        if (completed) {
          await tx.update(g).set({ status: "complete", closedAt: input.now }).where(eq(g.id, open.id));
          open = { ...open, status: "complete", closedAt: input.now };
        }
        return { ok: true as const, group: { ...open, memberCount: members }, member: { ...member, id: Number(added.insertId) }, completed, expired };
      }),
    );
  }

  async leaveStoreGroup(appId: string, groupId: number, userId: number, now: Date): Promise<"left" | "not_member" | "closed"> {
    const d = schema.storeGroupDeals;
    const g = schema.storeGroups;
    const m = schema.storeGroupMembers;
    const [found] = await this.run((db) => db.select({ dealId: g.dealId }).from(g).where(and(eq(g.appId, appId), eq(g.id, groupId))).limit(1));
    if (!found) return "not_member";
    return this.run((db) =>
      db.transaction(async (tx) => {
        // Held in the order a join holds them: the deal, then the group.
        await tx.select({ id: d.id }).from(d).where(eq(d.id, found.dealId)).limit(1).for("update");
        const [group] = await tx.select().from(g).where(eq(g.id, groupId)).limit(1).for("update");
        if (!group) return "not_member" as const;
        const [mine] = await tx
          .select({ id: m.id })
          .from(m)
          .where(and(eq(m.groupId, groupId), eq(m.userId, userId)))
          .limit(1)
          .for("update");
        if (!mine) return "not_member" as const;
        if (group.status !== "open" || group.endsAt.getTime() <= now.getTime()) return "closed" as const;
        await tx.delete(m).where(eq(m.id, mine.id));
        const [left] = await tx.select({ n: count() }).from(m).where(eq(m.groupId, groupId)).for("update");
        // A group left empty is gone: the next customer starts a new one.
        if (Number(left?.n ?? 0) === 0) await tx.delete(g).where(eq(g.id, groupId));
        return "left" as const;
      }),
    );
  }

  async failStoreGroup(appId: string, groupId: number, at: Date): Promise<boolean> {
    const g = schema.storeGroups;
    const [result] = await this.run((db) => db.update(g).set({ status: "failed", closedAt: at }).where(and(eq(g.appId, appId), eq(g.id, groupId), eq(g.status, "open"))));
    return result.affectedRows === 1;
  }

  /** A complete group whose settling stopped part way: taken before `staleBefore`, with a member left without an outcome. */
  private groupSettlingStale(staleBefore: Date): SQL {
    const g = schema.storeGroups;
    const m = schema.storeGroupMembers;
    return and(
      eq(g.status, "complete"),
      lt(g.settledAt, staleBefore),
      sql`exists (select 1 from ${m} where ${m.groupId} = ${g.id} and ${m.outcome} is null)`,
    )!;
  }

  async claimStoreGroupSettlement(appId: string, groupId: number, now: Date, staleBefore: Date): Promise<boolean> {
    const g = schema.storeGroups;
    const [result] = await this.run((db) =>
      db
        .update(g)
        .set({ settledAt: now })
        .where(and(eq(g.appId, appId), eq(g.id, groupId), ne(g.status, "open"), or(isNull(g.settledAt), this.groupSettlingStale(staleBefore)))),
    );
    return result.affectedRows === 1;
  }

  async setStoreGroupMemberOutcome(appId: string, memberId: number, outcome: StoreGroupMemberOutcome, orderId: number | null): Promise<void> {
    const m = schema.storeGroupMembers;
    await this.run((db) => db.update(m).set({ outcome, orderId }).where(and(eq(m.appId, appId), eq(m.id, memberId))));
  }

  async listStoreGroupsDue(now: Date, staleBefore: Date, limit: number): Promise<StoreGroup[]> {
    const g = schema.storeGroups;
    return this.run(async (db) =>
      this.withMemberCounts(
        db,
        await db
          .select()
          .from(g)
          .where(or(and(eq(g.status, "open"), lte(g.endsAt, now)), and(ne(g.status, "open"), isNull(g.settledAt)), this.groupSettlingStale(staleBefore)))
          .orderBy(asc(g.id))
          .limit(limit),
      ),
    );
  }

  async listUnpaidGroupOrders(before: Date, limit: number): Promise<CatalogOrder[]> {
    const t = schema.catalogOrders;
    return this.run((db) =>
      db
        .select()
        .from(t)
        .where(and(eq(t.status, "pending"), lte(t.createdAt, before), isNotNull(t.groupBuy), isNull(t.manualPayment)))
        .orderBy(asc(t.createdAt), asc(t.id))
        .limit(limit),
    );
  }

  async cancelUnpaidCatalogOrder(appId: string, id: number, now: Date): Promise<boolean> {
    const t = schema.catalogOrders;
    const [result] = await this.run((db) =>
      db
        .update(t)
        .set({ status: "cancelled", updatedAt: now })
        .where(and(eq(t.appId, appId), eq(t.id, id), eq(t.status, "pending"), isNull(t.manualPayment))),
    );
    return result.affectedRows === 1;
  }

  // 289.17 The shop's lives and the customers' reminders.

  async listStoreLives(appId: string): Promise<StoreLive[]> {
    const t = schema.storeLives;
    return this.run((db) => db.select().from(t).where(eq(t.appId, appId)).orderBy(desc(t.startsAt), desc(t.id)));
  }

  async getStoreLive(appId: string, id: number): Promise<StoreLive | null> {
    const t = schema.storeLives;
    const [row] = await this.run((db) => db.select().from(t).where(and(eq(t.appId, appId), eq(t.id, id))).limit(1));
    return row ?? null;
  }

  async createStoreLive(input: Omit<StoreLive, "id">): Promise<StoreLive> {
    const [result] = await this.run((db) => db.insert(schema.storeLives).values(input));
    return { ...input, id: Number(result.insertId) };
  }

  async updateStoreLive(appId: string, id: number, patch: Partial<Omit<StoreLive, "id" | "appId" | "createdAt">>): Promise<boolean> {
    const t = schema.storeLives;
    if (!(await this.getStoreLive(appId, id))) return false;
    if (Object.keys(patch).length > 0) await this.run((db) => db.update(t).set(patch).where(and(eq(t.appId, appId), eq(t.id, id))));
    return true;
  }

  async deleteStoreLive(appId: string, id: number): Promise<boolean> {
    const t = schema.storeLives;
    const [result] = await this.run((db) => db.delete(t).where(and(eq(t.appId, appId), eq(t.id, id))));
    return result.affectedRows > 0;
  }

  async listStoreLivesStarted(from: Date, to: Date, limit: number): Promise<StoreLive[]> {
    const t = schema.storeLives;
    return this.run((db) =>
      db
        .select()
        .from(t)
        .where(and(isNull(t.endedAt), gt(t.startedAt, from), lte(t.startedAt, to)))
        .orderBy(asc(t.startedAt), asc(t.id))
        .limit(limit),
    );
  }

  async listStoreLivesCancelled(from: Date, to: Date, limit: number): Promise<StoreLive[]> {
    const t = schema.storeLives;
    return this.run((db) =>
      db
        .select()
        .from(t)
        .where(and(gt(t.cancelledAt, from), lte(t.cancelledAt, to)))
        .orderBy(asc(t.cancelledAt), asc(t.id))
        .limit(limit),
    );
  }

  async listStoreLivesNeverStarted(from: Date, to: Date, limit: number): Promise<StoreLive[]> {
    const t = schema.storeLives;
    return this.run((db) =>
      db
        .select()
        .from(t)
        .where(and(isNull(t.startedAt), isNull(t.cancelledAt), isNull(t.endedAt), gt(t.startsAt, from), lte(t.startsAt, to)))
        .orderBy(asc(t.startsAt), asc(t.id))
        .limit(limit),
    );
  }

  async addStoreLiveReminder(input: Omit<StoreLiveReminder, "id" | "notifiedAt">): Promise<void> {
    try {
      await this.run((db) => db.insert(schema.storeLiveReminders).values({ ...input, notifiedAt: null }));
    } catch (error) {
      // Asked already: the first stays.
      if (errorCode(error) === "ER_DUP_ENTRY") return;
      throw error;
    }
  }

  async removeStoreLiveReminder(appId: string, liveId: number, userId: number): Promise<void> {
    const t = schema.storeLiveReminders;
    await this.run((db) => db.delete(t).where(and(eq(t.appId, appId), eq(t.liveId, liveId), eq(t.userId, userId))));
  }

  async listStoreLiveReminders(appId: string, liveId: number, options: { waiting?: boolean; limit: number }): Promise<StoreLiveReminder[]> {
    const t = schema.storeLiveReminders;
    const where = options.waiting ? and(eq(t.appId, appId), eq(t.liveId, liveId), isNull(t.notifiedAt)) : and(eq(t.appId, appId), eq(t.liveId, liveId));
    return this.run((db) => db.select().from(t).where(where).orderBy(asc(t.id)).limit(options.limit));
  }

  async listStoreLiveRemindedIds(appId: string, userId: number, liveIds: number[]): Promise<number[]> {
    if (liveIds.length === 0) return [];
    const t = schema.storeLiveReminders;
    const rows = await this.run((db) => db.select({ liveId: t.liveId }).from(t).where(and(eq(t.appId, appId), eq(t.userId, userId), inArray(t.liveId, liveIds))).orderBy(asc(t.liveId)));
    return [...new Set(rows.map((r) => r.liveId))];
  }

  async countStoreLiveReminders(appId: string, liveIds: number[]): Promise<Record<number, number>> {
    if (liveIds.length === 0) return {};
    const t = schema.storeLiveReminders;
    const rows = await this.run((db) => db.select({ liveId: t.liveId, n: count() }).from(t).where(and(eq(t.appId, appId), inArray(t.liveId, liveIds))).groupBy(t.liveId));
    return Object.fromEntries(rows.map((r) => [r.liveId, Number(r.n)]));
  }

  async claimStoreLiveReminder(appId: string, id: number, now: Date): Promise<boolean> {
    const t = schema.storeLiveReminders;
    const [result] = await this.run((db) => db.update(t).set({ notifiedAt: now }).where(and(eq(t.appId, appId), eq(t.id, id), isNull(t.notifiedAt))));
    return result.affectedRows === 1;
  }

  private appStoryOf(row: typeof schema.appStories.$inferSelect): AppStory {
    const { data, ...rest } = row;
    return { ...rest, media: data.media, texts: data.texts, icon: data.icon ?? null, action: data.action ?? null };
  }

  async listAppStories(appId: string): Promise<AppStory[]> {
    const t = schema.appStories;
    const rows = await this.run((db) => db.select().from(t).where(eq(t.appId, appId)).orderBy(asc(t.position), asc(t.id)));
    return rows.map((r) => this.appStoryOf(r));
  }

  async getAppStory(appId: string, id: number): Promise<AppStory | null> {
    const t = schema.appStories;
    const [row] = await this.run((db) => db.select().from(t).where(and(eq(t.appId, appId), eq(t.id, id))).limit(1));
    return row ? this.appStoryOf(row) : null;
  }

  async createAppStory(input: Omit<AppStory, "id">): Promise<AppStory | null> {
    const { media, texts, icon, action, ...rest } = input;
    try {
      const [result] = await this.run((db) => db.insert(schema.appStories).values({ ...rest, data: { media, texts, icon, action } }));
      if (input.importKey === null) await this.storiesSaved(input.appId, input.updatedAt);
      return { ...input, id: Number(result.insertId) };
    } catch (error) {
      // A story copied from Studio is copied once (app_stories_import_unique).
      if (errorCode(error) === "ER_DUP_ENTRY") return null;
      throw error;
    }
  }

  async updateAppStory(appId: string, id: number, patch: Partial<Omit<AppStory, "id" | "appId" | "createdAt" | "importKey">>): Promise<boolean> {
    const current = await this.getAppStory(appId, id);
    if (!current) return false;
    const next = { ...current, ...patch };
    const t = schema.appStories;
    await this.run((db) =>
      db
        .update(t)
        .set({
          position: next.position,
          enabled: next.enabled,
          startsAt: next.startsAt,
          endsAt: next.endsAt,
          categoryId: next.categoryId,
          updatedAt: next.updatedAt,
          data: { media: next.media, texts: next.texts, icon: next.icon, action: next.action },
        })
        .where(and(eq(t.appId, appId), eq(t.id, id))),
    );
    await this.storiesSaved(appId, patch.updatedAt ?? new Date());
    return true;
  }

  async deleteAppStory(appId: string, id: number): Promise<boolean> {
    const t = schema.appStories;
    const [result] = await this.run((db) => db.delete(t).where(and(eq(t.appId, appId), eq(t.id, id))));
    if (result.affectedRows === 0) return false;
    await this.storiesSaved(appId, new Date());
    return true;
  }

  /** 165 The owner saved the app's stories in Dashboard › Stories (`apps.stories_saved_at`); the app's own time stays as it was. */
  private async storiesSaved(appId: string, now: Date): Promise<void> {
    await this.run((db) => db.update(schema.apps).set({ storiesSavedAt: now }).where(eq(schema.apps.id, appId)));
  }

  async reorderAppStories(appId: string, ids: number[], now: Date): Promise<void> {
    const t = schema.appStories;
    const current = await this.listAppStories(appId);
    for (const [position, id] of storyOrder(current, ids).entries()) {
      if (current.find((s) => s.id === id)?.position === position) continue;
      await this.run((db) => db.update(t).set({ position, updatedAt: now }).where(and(eq(t.appId, appId), eq(t.id, id))));
    }
    await this.storiesSaved(appId, now);
  }

  async markStoriesSeeded(appId: string, now: Date): Promise<boolean> {
    const t = schema.apps;
    // Only while it isn't set, in the same statement; the app's own time stays as it was.
    const [result] = await this.run((db) => db.update(t).set({ storiesSeededAt: now }).where(and(eq(t.id, appId), isNull(t.storiesSeededAt))));
    return result.affectedRows === 1;
  }

  async createCatalogOrder(input: Omit<CatalogOrder, "id">): Promise<CatalogOrder> {
    const [result] = await this.run((db) => db.insert(schema.catalogOrders).values(input));
    return { id: Number(result.insertId), ...input };
  }

  async getCatalogOrder(appId: string, id: number): Promise<CatalogOrder | null> {
    const rows = await this.run((db) =>
      db
        .select()
        .from(schema.catalogOrders)
        .where(and(eq(schema.catalogOrders.appId, appId), eq(schema.catalogOrders.id, id)))
        .limit(1),
    );
    return rows[0] ?? null;
  }

  async getCatalogOrderByToken(tokenHash: string): Promise<CatalogOrder | null> {
    const rows = await this.run((db) =>
      db.select().from(schema.catalogOrders).where(eq(schema.catalogOrders.tokenHash, tokenHash)).limit(1),
    );
    return rows[0] ?? null;
  }

  async updateCatalogOrder(appId: string, id: number, patch: CatalogOrderPatch): Promise<void> {
    await this.run((db) =>
      db
        .update(schema.catalogOrders)
        .set(patch)
        .where(and(eq(schema.catalogOrders.appId, appId), eq(schema.catalogOrders.id, id))),
    );
  }

  async payCatalogOrder(appId: string, id: number, paymentId: string, now: Date): Promise<boolean> {
    return this.run((db) =>
      db.transaction(async (tx) => {
        const [result] = await tx
          .update(schema.catalogOrders)
          .set({ status: "processing", paymentId, paidAt: now, updatedAt: now })
          .where(
            and(eq(schema.catalogOrders.appId, appId), eq(schema.catalogOrders.id, id), eq(schema.catalogOrders.status, "pending")),
          );
        if (result.affectedRows !== 1) return false;
        const [order] = await tx.select().from(schema.catalogOrders).where(eq(schema.catalogOrders.id, id)).limit(1);
        for (const line of order?.lines ?? []) {
          await tx
            .update(schema.catalogProducts)
            .set({
              salesCount: sql`${schema.catalogProducts.salesCount} + ${line.quantity}`,
              stock: sql`case when ${schema.catalogProducts.stock} is null then null else greatest(${schema.catalogProducts.stock} - ${line.quantity}, 0) end`,
            })
            .where(and(eq(schema.catalogProducts.appId, appId), eq(schema.catalogProducts.id, line.productId)));
          // 91.5 The variation's own stock, in the product's row (locked while it changes).
          if (line.variantId !== undefined) {
            const [row] = await tx
              .select({ variants: schema.catalogProducts.variants })
              .from(schema.catalogProducts)
              .where(and(eq(schema.catalogProducts.appId, appId), eq(schema.catalogProducts.id, line.productId)))
              .for("update");
            const variant = row?.variants?.items.find((v) => v.id === line.variantId);
            if (row?.variants && variant && variant.stock !== null) {
              variant.stock = Math.max(0, variant.stock - line.quantity);
              await tx
                .update(schema.catalogProducts)
                .set({ variants: row.variants })
                .where(and(eq(schema.catalogProducts.appId, appId), eq(schema.catalogProducts.id, line.productId)));
            }
          }
        }
        return true;
      }),
    );
  }

  async cancelCatalogOrder(appId: string, id: number, now: Date): Promise<boolean> {
    return this.run((db) =>
      db.transaction(async (tx) => {
        const [result] = await tx
          .update(schema.catalogOrders)
          .set({ status: "cancelled", updatedAt: now })
          .where(and(eq(schema.catalogOrders.appId, appId), eq(schema.catalogOrders.id, id), eq(schema.catalogOrders.status, "processing")));
        if (result.affectedRows !== 1) return false;
        const [order] = await tx.select().from(schema.catalogOrders).where(eq(schema.catalogOrders.id, id)).limit(1);
        // 289.6 A boutique's part it cancelled already put its stock back then.
        const gone = cancelledVendors({ vendorParts: order?.vendorParts ?? null });
        await restockLines(tx, appId, (order?.lines ?? []).filter((l) => l.vendorId == null || !gone.has(l.vendorId)));
        return true;
      }),
    );
  }

  async cancelCatalogVendorPart(appId: string, orderId: number, vendorId: number, now: Date): Promise<CatalogOrder | null> {
    const t = schema.catalogOrders;
    const done = await this.run((db) =>
      db.transaction(async (tx) => {
        const [order] = await tx.select().from(t).where(and(eq(t.appId, appId), eq(t.id, orderId))).limit(1).for("update");
        if (!order || !order.paidAt || (order.status !== "processing" && order.status !== "completed")) return false;
        const part = order.vendorParts?.find((p) => p.vendorId === vendorId);
        if (!part || (part.status !== "new" && part.status !== "preparing")) return false;
        const vendorParts = order.vendorParts!.map((p) => (p.vendorId === vendorId ? { ...p, status: "cancelled" as const, updatedAt: now } : p));
        await tx.update(t).set({ vendorParts, updatedAt: now }).where(and(eq(t.appId, appId), eq(t.id, orderId)));
        await restockLines(tx, appId, order.lines.filter((l) => l.vendorId === vendorId));
        return true;
      }),
    );
    return done ? this.getCatalogOrder(appId, orderId) : null;
  }

  async listCatalogOrders(input: {
    appId: string;
    userId?: number;
    statuses?: CatalogOrderStatus[];
    manualOnly?: boolean;
    awaitingManual?: boolean;
    paidFrom?: Date;
    paidBefore?: Date;
    offset: number;
    limit: number;
  }): Promise<{ items: CatalogOrder[]; total: number }> {
    const t = schema.catalogOrders;
    const statuses = input.statuses ? inArray(t.status, input.statuses) : undefined;
    const where = and(
      eq(t.appId, input.appId),
      input.userId !== undefined ? eq(t.userId, input.userId) : undefined,
      statuses && input.awaitingManual ? or(statuses, and(eq(t.status, "pending"), isNotNull(t.manualPayment))) : statuses,
      input.manualOnly ? isNotNull(schema.catalogOrders.manualPayment) : undefined,
      input.paidFrom ? gte(t.paidAt, input.paidFrom) : undefined,
      input.paidBefore ? lt(t.paidAt, input.paidBefore) : undefined,
    );
    return this.page(
      input,
      (db) => db.select().from(t).where(where).orderBy(desc(t.createdAt), desc(t.id)).limit(input.limit).offset(input.offset),
      (db) => db.select({ n: count() }).from(t).where(where),
    );
  }

  // 47 Refunds

  async recordRefund(input: Omit<PaymentRefund, "id">): Promise<PaymentRefund | null> {
    if (input.amountCents <= 0) return null;
    const now = input.createdAt;
    return this.run((db) =>
      db.transaction(async (tx) => {
        if (input.kind === "order") {
          const o = schema.catalogOrders;
          // The total is checked in the same statement: two refunds at once never refund more than was paid.
          const [result] = await tx
            .update(o)
            .set({
              refundedCents: sql`${o.refundedCents} + ${input.amountCents}`,
              status: sql`case when ${o.refundedCents} + ${input.amountCents} = ${o.totalCents} and ${o.status} <> 'cancelled' then 'refunded' else ${o.status} end`,
              ...(input.commissionCents ? { commissionCents: sql`case when ${o.commissionCents} is null then null else greatest(cast(${o.commissionCents} as signed) - ${input.commissionCents}, 0) end` } : {}),
              updatedAt: now,
            })
            .where(and(eq(o.appId, input.appId), eq(o.id, input.targetId), sql`${o.refundedCents} + ${input.amountCents} <= ${o.totalCents}`));
          if (result.affectedRows !== 1) return null;
        } else {
          const d = schema.donations;
          const c = schema.campaigns;
          const [donation] = await tx
            .select()
            .from(d)
            .where(and(eq(d.appId, input.appId), eq(d.id, input.targetId)))
            .for("update");
          if (!donation || (donation.status !== "paid" && donation.status !== "refunded")) return null;
          const refunded = donation.refundedCents + input.amountCents;
          if (refunded > donation.amountCents) return null;
          const full = refunded === donation.amountCents;
          await tx
            .update(d)
            .set({ refundedCents: refunded, updatedAt: now, ...(full ? { status: "refunded" as const } : {}) })
            .where(eq(d.id, donation.id));
          if (donation.campaignId !== null) {
            const [another] =
              donation.donorEmail === null
                ? [{ n: 0 }]
                : await tx
                    .select({ n: count() })
                    .from(d)
                    .where(
                      and(
                        eq(d.appId, input.appId),
                        eq(d.campaignId, donation.campaignId),
                        eq(d.status, "paid"),
                        eq(d.donorEmail, donation.donorEmail),
                        not(eq(d.id, donation.id)),
                      ),
                    );
            await tx
              .update(c)
              .set({
                raisedCents: sql`greatest(cast(${c.raisedCents} as signed) - ${input.amountCents}, 0)`,
                ...(full && (another?.n ?? 0) === 0 ? { donorCount: sql`greatest(cast(${c.donorCount} as signed) - 1, 0)` } : {}),
              })
              .where(and(eq(c.appId, input.appId), eq(c.id, donation.campaignId)));
          }
        }
        const [result] = await tx.insert(schema.paymentRefunds).values(input);
        return { id: Number(result.insertId), ...input };
      }),
    );
  }

  async listRefunds(appId: string, kind: RefundKind, targetIds: number[]): Promise<PaymentRefund[]> {
    if (targetIds.length === 0) return [];
    const t = schema.paymentRefunds;
    return this.run((db) =>
      db
        .select()
        .from(t)
        .where(and(eq(t.appId, appId), eq(t.kind, kind), inArray(t.targetId, targetIds)))
        .orderBy(asc(t.createdAt), asc(t.id)),
    );
  }

  // Platform settings

  async createBookingAppointment(input: Omit<BookingAppointment, "id">): Promise<BookingAppointment | null> {
    return this.run((db) =>
      db.transaction(async (tx) => {
        // One booking at a time per app: the app's row is the lock.
        await tx.select({ id: schema.apps.id }).from(schema.apps).where(eq(schema.apps.id, input.appId)).for("update");
        const [clash] = await tx
          .select({ id: schema.bookingAppointments.id })
          .from(schema.bookingAppointments)
          .where(
            and(
              eq(schema.bookingAppointments.appId, input.appId),
              eq(schema.bookingAppointments.staffId, input.staffId),
              inArray(schema.bookingAppointments.status, ACTIVE_BOOKING_STATUSES),
              lt(schema.bookingAppointments.startAt, input.endAt),
              gt(schema.bookingAppointments.endAt, input.startAt),
            ),
          )
          .limit(1);
        if (clash) return null;
        const [result] = await tx.insert(schema.bookingAppointments).values(input);
        return { ...input, id: Number(result.insertId) };
      }),
    );
  }

  async getBookingAppointment(appId: string, id: number): Promise<BookingAppointment | null> {
    const [row] = await this.run((db) =>
      db
        .select()
        .from(schema.bookingAppointments)
        .where(and(eq(schema.bookingAppointments.appId, appId), eq(schema.bookingAppointments.id, id)))
        .limit(1),
    );
    return row ?? null;
  }

  async updateBookingAppointment(appId: string, id: number, patch: BookingAppointmentPatch): Promise<void> {
    await this.run((db) =>
      db
        .update(schema.bookingAppointments)
        .set(patch)
        .where(and(eq(schema.bookingAppointments.appId, appId), eq(schema.bookingAppointments.id, id))),
    );
  }

  async listBookingAppointments(input: {
    appId: string;
    userId?: number;
    scope?: { kind: "upcoming" | "past"; now: Date };
    statuses?: BookingStatus[];
    startFrom?: Date;
    startBefore?: Date;
    offset: number;
    limit: number;
  }): Promise<{ items: BookingAppointment[]; total: number }> {
    const t = schema.bookingAppointments;
    const upcoming = input.scope ? and(inArray(t.status, ACTIVE_BOOKING_STATUSES), gte(t.startAt, input.scope.now)) : undefined;
    const where = and(
      eq(t.appId, input.appId),
      input.userId !== undefined ? eq(t.userId, input.userId) : undefined,
      input.statuses ? inArray(t.status, input.statuses) : undefined,
      input.startFrom ? gte(t.startAt, input.startFrom) : undefined,
      input.startBefore ? lt(t.startAt, input.startBefore) : undefined,
      input.scope ? (input.scope.kind === "upcoming" ? upcoming : not(upcoming!)) : undefined,
    );
    const past = input.scope?.kind === "past";
    return this.page(
      input,
      (db) =>
        db
          .select()
          .from(t)
          .where(where)
          .orderBy(past ? desc(t.startAt) : asc(t.startAt), asc(t.id))
          .limit(input.limit)
          .offset(input.offset),
      (db) => db.select({ n: count() }).from(t).where(where),
    );
  }

  // 27 Classes and memberships

  async createClassSession(input: Omit<ClassSession, "id">): Promise<ClassSession | null> {
    // The unique key (app, timetable entry, start) makes a class once, also when two runs make the same weeks.
    const [result] = await this.run((db) => db.insert(schema.classSessions).ignore().values(input));
    return result.affectedRows === 1 ? { ...input, id: Number(result.insertId) } : null;
  }

  async getClassSession(appId: string, id: number): Promise<ClassSession | null> {
    const t = schema.classSessions;
    const [row] = await this.run((db) => db.select().from(t).where(and(eq(t.appId, appId), eq(t.id, id))).limit(1));
    return row ?? null;
  }

  async listClassSessions(input: { appId: string; startFrom?: Date; startBefore?: Date }): Promise<ClassSession[]> {
    const t = schema.classSessions;
    return this.run((db) =>
      db
        .select()
        .from(t)
        .where(
          and(eq(t.appId, input.appId), input.startFrom ? gte(t.startAt, input.startFrom) : undefined, input.startBefore ? lt(t.startAt, input.startBefore) : undefined),
        )
        .orderBy(asc(t.startAt), asc(t.id))
        .limit(5000),
    );
  }

  async updateClassSession(appId: string, id: number, patch: ClassSessionPatch): Promise<void> {
    const t = schema.classSessions;
    const { capacity, ...rest } = patch;
    await this.run((db) =>
      db
        .update(t)
        .set({ ...rest, ...(capacity !== undefined ? { capacity: sql`greatest(${capacity}, ${t.bookedCount})` } : {}) })
        .where(and(eq(t.appId, appId), eq(t.id, id))),
    );
  }

  async deleteClassSession(appId: string, id: number): Promise<boolean> {
    const t = schema.classSessions;
    const [result] = await this.run((db) => db.delete(t).where(and(eq(t.appId, appId), eq(t.id, id), eq(t.bookedCount, 0))));
    return result.affectedRows === 1;
  }

  async bookClass(input: BookClassInput): Promise<BookClassResult> {
    const s = schema.classSessions;
    const b = schema.classBookings;
    const m = schema.memberships;
    return this.run((db) =>
      db.transaction(async (tx) => {
        // The class's row is the lock: one booking of this class at a time.
        const [session] = await tx
          .select()
          .from(s)
          .where(and(eq(s.appId, input.appId), eq(s.id, input.sessionId)))
          .for("update");
        if (!session) return { ok: false, reason: "not_found" } as const;
        const [existing] = await tx
          .select()
          .from(b)
          .where(and(eq(b.sessionId, session.id), eq(b.userId, input.userId)))
          .limit(1);
        if (existing?.status === "booked") return { ok: true, booking: existing, session } as const;
        if (session.status !== "scheduled") return { ok: false, reason: "cancelled" } as const;
        if (session.startAt < input.bookableFrom) return { ok: false, reason: "too_late" } as const;
        if (session.bookedCount >= session.capacity) return { ok: false, reason: "full" } as const;
        let membershipId: number | null = null;
        if (input.membershipRequired) {
          // The customer's memberships are locked too, so two classes booked at once can't both use the last credit.
          const mine = await tx
            .select()
            .from(m)
            .where(and(eq(m.appId, input.appId), eq(m.userId, input.userId)))
            .for("update");
          // 64 Frozen or not on the class's own day.
          const pick = membershipToUse(mine, input.now, session.startAt);
          if (!pick.ok) return { ok: false, reason: pick.reason } as const;
          if (pick.membership.creditsLeft !== null) {
            const [used] = await tx
              .update(m)
              .set({ creditsLeft: sql`${m.creditsLeft} - 1`, updatedAt: input.now })
              .where(and(eq(m.id, pick.membership.id), gt(m.creditsLeft, 0)));
            if (used.affectedRows !== 1) return { ok: false, reason: "no_credits" } as const;
          }
          membershipId = pick.membership.id;
        }
        // Raised only while below the capacity, whatever happened since the read.
        const [taken] = await tx
          .update(s)
          .set({ bookedCount: sql`${s.bookedCount} + 1`, updatedAt: input.now })
          .where(and(eq(s.id, session.id), eq(s.status, "scheduled"), lt(s.bookedCount, s.capacity)));
        // Thrown to roll back the credit used above.
        if (taken.affectedRows !== 1) throw new ClassFullError();
        const fields = {
          membershipId,
          customerName: input.customerName,
          customerPhone: input.customerPhone,
          customerEmail: input.customerEmail,
          status: "booked" as const,
          updatedAt: input.now,
        };
        let booking: ClassBooking;
        if (existing) {
          await tx.update(b).set(fields).where(eq(b.id, existing.id));
          booking = { ...existing, ...fields };
        } else {
          const row = { appId: input.appId, sessionId: session.id, userId: input.userId, createdAt: input.now, ...fields };
          const [inserted] = await tx.insert(b).values(row);
          booking = { ...row, id: Number(inserted.insertId) };
        }
        return { ok: true, booking, session: { ...session, bookedCount: session.bookedCount + 1, updatedAt: input.now } } as const;
      }),
    ).catch((e: unknown) => {
      if (e instanceof ClassFullError) return { ok: false, reason: "full" } as const;
      throw e;
    });
  }

  /** In a transaction: frees a spot and gives its credit back. */
  private async releaseSpot(tx: Parameters<Parameters<Db["transaction"]>[0]>[0], booking: ClassBooking, now: Date): Promise<void> {
    const s = schema.classSessions;
    const m = schema.memberships;
    await tx.update(schema.classBookings).set({ status: "cancelled", updatedAt: now }).where(eq(schema.classBookings.id, booking.id));
    await tx
      .update(s)
      .set({ bookedCount: sql`greatest(${s.bookedCount} - 1, 0)`, updatedAt: now })
      .where(eq(s.id, booking.sessionId));
    if (booking.membershipId !== null) {
      await tx
        .update(m)
        .set({ creditsLeft: sql`${m.creditsLeft} + 1`, updatedAt: now })
        .where(and(eq(m.id, booking.membershipId), isNotNull(m.creditsLeft)));
    }
  }

  async cancelClassBooking(input: { appId: string; sessionId: number; userId: number; now: Date }): Promise<ClassBooking | null> {
    const b = schema.classBookings;
    return this.run((db) =>
      db.transaction(async (tx) => {
        await tx.select({ id: schema.classSessions.id }).from(schema.classSessions).where(eq(schema.classSessions.id, input.sessionId)).for("update");
        const [booking] = await tx
          .select()
          .from(b)
          .where(and(eq(b.appId, input.appId), eq(b.sessionId, input.sessionId), eq(b.userId, input.userId), eq(b.status, "booked")))
          .for("update");
        if (!booking) return null;
        await this.releaseSpot(tx, booking, input.now);
        return { ...booking, status: "cancelled" as const, updatedAt: input.now };
      }),
    );
  }

  async cancelClassSession(appId: string, id: number, now: Date): Promise<ClassBooking[]> {
    const s = schema.classSessions;
    const b = schema.classBookings;
    return this.run((db) =>
      db.transaction(async (tx) => {
        const [session] = await tx
          .select()
          .from(s)
          .where(and(eq(s.appId, appId), eq(s.id, id)))
          .for("update");
        if (!session || session.status === "cancelled") return [];
        await tx.update(s).set({ status: "cancelled", updatedAt: now }).where(eq(s.id, id));
        const booked = await tx
          .select()
          .from(b)
          .where(and(eq(b.sessionId, id), eq(b.status, "booked")))
          .for("update");
        for (const booking of booked) await this.releaseSpot(tx, booking, now);
        return booked;
      }),
    );
  }

  async listClassBookings(input: { appId: string; sessionIds?: number[]; userId?: number; status?: ClassBookingStatus }): Promise<ClassBooking[]> {
    if (input.sessionIds && input.sessionIds.length === 0) return [];
    const b = schema.classBookings;
    return this.run((db) =>
      db
        .select()
        .from(b)
        .where(
          and(
            eq(b.appId, input.appId),
            input.sessionIds ? inArray(b.sessionId, input.sessionIds) : undefined,
            input.userId !== undefined ? eq(b.userId, input.userId) : undefined,
            input.status ? eq(b.status, input.status) : undefined,
          ),
        )
        .orderBy(asc(b.createdAt), asc(b.id))
        .limit(10_000),
    );
  }

  async createMembership(input: Omit<Membership, "id">): Promise<Membership> {
    const [result] = await this.run((db) => db.insert(schema.memberships).values(input));
    return { ...input, id: Number(result.insertId) };
  }

  async getMembership(appId: string, id: number): Promise<Membership | null> {
    const m = schema.memberships;
    const [row] = await this.run((db) => db.select().from(m).where(and(eq(m.appId, appId), eq(m.id, id))).limit(1));
    return row ?? null;
  }

  async listMemberships(input: { appId: string; userId?: number; limit?: number }): Promise<Membership[]> {
    const m = schema.memberships;
    return this.run((db) =>
      db
        .select()
        .from(m)
        .where(and(eq(m.appId, input.appId), input.userId !== undefined ? eq(m.userId, input.userId) : undefined))
        .orderBy(desc(m.createdAt), desc(m.id))
        .limit(input.limit ?? 500),
    );
  }

  async updateMembership(appId: string, id: number, patch: MembershipPatch): Promise<void> {
    const m = schema.memberships;
    await this.run((db) => db.update(m).set(patch).where(and(eq(m.appId, appId), eq(m.id, id))));
  }

  async addMembershipCredits(appId: string, id: number, credits: number, now: Date): Promise<void> {
    const m = schema.memberships;
    await this.run((db) =>
      db
        .update(m)
        .set({ creditsLeft: sql`greatest(${m.creditsLeft} + ${credits}, 0)`, updatedAt: now })
        .where(and(eq(m.appId, appId), eq(m.id, id), isNotNull(m.creditsLeft))),
    );
  }

  // 63 Members at the door

  async checkInMember(input: Omit<MemberCheckIn, "id">): Promise<{ ok: true; checkIn: MemberCheckIn } | { ok: false; checkIn: MemberCheckIn }> {
    const c = schema.memberCheckIns;
    // The unique key (app, user, day) lets one of two scans at once in; the other reads the row that won.
    const [result] = await this.run((db) => db.insert(c).ignore().values(input));
    if (result.affectedRows === 1) return { ok: true, checkIn: { ...input, id: Number(result.insertId) } };
    const [row] = await this.run((db) =>
      db
        .select()
        .from(c)
        .where(and(eq(c.appId, input.appId), eq(c.userId, input.userId), eq(c.day, input.day)))
        .limit(1),
    );
    if (!row) throw new Error("The check-in was refused but isn't there.");
    return { ok: false, checkIn: row };
  }

  async listMemberCheckIns(appId: string, day: string): Promise<MemberCheckIn[]> {
    const c = schema.memberCheckIns;
    return this.run((db) =>
      db
        .select()
        .from(c)
        .where(and(eq(c.appId, appId), eq(c.day, day)))
        .orderBy(desc(c.at), desc(c.id))
        .limit(2000),
    );
  }

  async countMemberCheckInsOnDay(appId: string, day: string): Promise<number> {
    const c = schema.memberCheckIns;
    const [row] = await this.run((db) =>
      db
        .select({ n: count() })
        .from(c)
        .where(and(eq(c.appId, appId), eq(c.day, day))),
    );
    return Number(row?.n ?? 0);
  }

  async listMembershipsPage(input: { appId: string; userIds?: number[]; now: Date; offset: number; limit: number }): Promise<{ items: Membership[]; total: number }> {
    const m = schema.memberships;
    if (input.userIds && input.userIds.length === 0) return { items: [], total: 0 };
    const where = and(eq(m.appId, input.appId), input.userIds ? inArray(m.userId, input.userIds) : undefined);
    // The current ones first (lib/bookings/memberships.ts membershipActive: 64 frozen ones too, a freeze without an end holding the end).
    const held = sql`(${m.frozenFrom} <= ${input.now} and ${m.frozenUntil} is null)`;
    const usable = sql`case when ${m.status} = 'active' and ${m.startsAt} <= ${input.now} and (${m.endsAt} is null or ${m.endsAt} > ${input.now} or ${held}) then 0 else 1 end`;
    const [items, [total]] = await Promise.all([
      this.run((db) => db.select().from(m).where(where).orderBy(usable, desc(m.createdAt), desc(m.id)).limit(input.limit).offset(input.offset)),
      this.run((db) => db.select({ n: count() }).from(m).where(where)),
    ]);
    return { items, total: Number(total?.n ?? 0) };
  }

  async findMembershipByCodeHash(appId: string, codeHash: string): Promise<Membership | null> {
    const m = schema.memberships;
    const [row] = await this.run((db) => db.select().from(m).where(and(eq(m.appId, appId), eq(m.codeHash, codeHash))).limit(1));
    return row ?? null;
  }

  async listMembershipsWithoutCodeHash(appId: string, now: Date, limit: number): Promise<Membership[]> {
    const m = schema.memberships;
    return this.run((db) =>
      db
        .select()
        .from(m)
        // 64 With those frozen without an end, whose end waits (lib/bookings/memberships.ts membershipActive).
        .where(
          and(
            eq(m.appId, appId),
            isNull(m.codeHash),
            eq(m.status, "active"),
            lte(m.startsAt, now),
            or(isNull(m.endsAt), gt(m.endsAt, now), and(lte(m.frozenFrom, now), isNull(m.frozenUntil))),
          ),
        )
        .orderBy(desc(m.id))
        .limit(limit),
    );
  }

  async setMembershipCodeHash(appId: string, id: number, codeHash: string): Promise<void> {
    const m = schema.memberships;
    await this.run((db) => db.update(m).set({ codeHash }).where(and(eq(m.appId, appId), eq(m.id, id))));
  }

  async freezeMembership(appId: string, id: number, input: { from: Date; until: Date | null; endsAt: Date | null; previousEndsAt: Date | null; now: Date }): Promise<boolean> {
    const m = schema.memberships;
    // Only while active, with no freeze now or to come and the end that was read: of two at once, one moves the end.
    const [result] = await this.run((db) =>
      db
        .update(m)
        .set({ frozenFrom: input.from, frozenUntil: input.until, endsAt: input.endsAt, updatedAt: input.now })
        .where(
          and(
            eq(m.appId, appId),
            eq(m.id, id),
            eq(m.status, "active"),
            or(isNull(m.frozenFrom), lte(m.frozenUntil, input.now)),
            input.previousEndsAt ? eq(m.endsAt, input.previousEndsAt) : isNull(m.endsAt),
          ),
        ),
    );
    return result.affectedRows === 1;
  }

  async unfreezeMembership(appId: string, id: number, input: { from: Date; until: Date | null; endsAt: Date | null; previousEndsAt: Date | null; now: Date }): Promise<boolean> {
    const m = schema.memberships;
    // Only the freeze that was read (its first day and the day it's back), while it isn't over, on an
    // active membership with the end that was read: of two at once, one moves the end.
    const [result] = await this.run((db) =>
      db
        .update(m)
        .set({ frozenFrom: null, frozenUntil: null, endsAt: input.endsAt, updatedAt: input.now })
        .where(
          and(
            eq(m.appId, appId),
            eq(m.id, id),
            eq(m.status, "active"),
            eq(m.frozenFrom, input.from),
            input.until ? and(eq(m.frozenUntil, input.until), gt(m.frozenUntil, input.now)) : isNull(m.frozenUntil),
            input.previousEndsAt ? eq(m.endsAt, input.previousEndsAt) : isNull(m.endsAt),
          ),
        ),
    );
    return result.affectedRows === 1;
  }

  // 63 Course questions and reviews

  async saveCourseReview(input: { appId: string; courseId: number; userId: number; rating: number; text: string; now: Date }): Promise<CourseReview> {
    const r = schema.courseReviews;
    await this.run((db) =>
      db
        .insert(r)
        .values({ appId: input.appId, courseId: input.courseId, userId: input.userId, rating: input.rating, text: input.text, hidden: false, replyText: null, replyAt: null, createdAt: input.now, updatedAt: input.now })
        .onDuplicateKeyUpdate({ set: { rating: input.rating, text: input.text, updatedAt: input.now } }),
    );
    const saved = await this.getCourseReviewOf(input.appId, input.courseId, input.userId);
    if (!saved) throw new Error("The review wasn't saved.");
    return saved;
  }

  async getCourseReview(appId: string, id: number): Promise<CourseReview | null> {
    const r = schema.courseReviews;
    const [row] = await this.run((db) => db.select().from(r).where(and(eq(r.appId, appId), eq(r.id, id))).limit(1));
    return row ?? null;
  }

  async getCourseReviewOf(appId: string, courseId: number, userId: number): Promise<CourseReview | null> {
    const r = schema.courseReviews;
    const [row] = await this.run((db) =>
      db
        .select()
        .from(r)
        .where(and(eq(r.appId, appId), eq(r.courseId, courseId), eq(r.userId, userId)))
        .limit(1),
    );
    return row ?? null;
  }

  async listCourseReviews(input: { appId: string; courseIds?: number[]; hidden?: boolean; unreplied?: boolean; offset: number; limit: number }): Promise<{ items: CourseReview[]; total: number }> {
    const r = schema.courseReviews;
    if (input.courseIds && input.courseIds.length === 0) return { items: [], total: 0 };
    const where = and(
      eq(r.appId, input.appId),
      input.courseIds ? inArray(r.courseId, input.courseIds) : undefined,
      input.hidden !== undefined ? eq(r.hidden, input.hidden) : undefined,
      input.unreplied ? isNull(r.replyText) : undefined,
    );
    const [items, [total]] = await Promise.all([
      this.run((db) => db.select().from(r).where(where).orderBy(desc(r.createdAt), desc(r.id)).limit(input.limit).offset(input.offset)),
      this.run((db) => db.select({ n: count() }).from(r).where(where)),
    ]);
    return { items, total: Number(total?.n ?? 0) };
  }

  async countCourseRatings(appId: string): Promise<{ courseId: number; rating: number; count: number }[]> {
    const r = schema.courseReviews;
    const rows = await this.run((db) =>
      db
        .select({ courseId: r.courseId, rating: r.rating, n: count() })
        .from(r)
        .where(and(eq(r.appId, appId), eq(r.hidden, false)))
        .groupBy(r.courseId, r.rating),
    );
    return rows.map((row) => ({ courseId: row.courseId, rating: row.rating, count: Number(row.n) }));
  }

  async updateCourseReview(appId: string, id: number, patch: CourseReviewPatch): Promise<void> {
    if (Object.keys(patch).length === 0) return;
    const r = schema.courseReviews;
    await this.run((db) => db.update(r).set(patch).where(and(eq(r.appId, appId), eq(r.id, id))));
  }

  async createCourseQuestion(input: CourseQuestionInput): Promise<CourseQuestion> {
    const row = { ...input, lessonId: input.lessonId ?? null, pinned: false, hidden: false };
    const [result] = await this.run((db) => db.insert(schema.courseQuestions).values(row));
    return { ...row, id: Number(result.insertId), answerCount: 0 };
  }

  /** 63 A question's columns with its answers counted (a deleted student's answers go with their account; 64 hidden ones aren't counted). */
  private questionColumns() {
    const q = schema.courseQuestions;
    // Written out with the tables' names: inside the subquery an unqualified `id` would be the answer's.
    return {
      ...getTableColumns(q),
      answerCount: sql<number>`(select count(*) from \`course_answers\` where \`course_answers\`.\`question_id\` = \`course_questions\`.\`id\` and \`course_answers\`.\`hidden\` = false)`.mapWith(Number),
    };
  }

  async getCourseQuestion(appId: string, id: number): Promise<CourseQuestion | null> {
    const q = schema.courseQuestions;
    const [row] = await this.run((db) =>
      db
        .select(this.questionColumns())
        .from(q)
        .where(and(eq(q.appId, appId), eq(q.id, id)))
        .limit(1),
    );
    return row ?? null;
  }

  async listCourseQuestions(input: {
    appId: string;
    courseIds?: number[];
    status?: CourseQuestionStatus;
    hidden?: boolean;
    viewerId?: number;
    lessonId?: number | null;
    order: "created" | "updated";
    offset: number;
    limit: number;
  }): Promise<{ items: CourseQuestion[]; total: number }> {
    const q = schema.courseQuestions;
    if (input.courseIds && input.courseIds.length === 0) return { items: [], total: 0 };
    const where = and(
      eq(q.appId, input.appId),
      input.courseIds ? inArray(q.courseId, input.courseIds) : undefined,
      input.status ? eq(q.status, input.status) : undefined,
      input.hidden !== undefined ? eq(q.hidden, input.hidden) : undefined,
      // 64 A student sees the shown questions and their own.
      input.viewerId !== undefined ? or(eq(q.hidden, false), eq(q.userId, input.viewerId)) : undefined,
      // 113.7 A lesson's discussion, or the course's own questions.
      input.lessonId === undefined ? undefined : input.lessonId === null ? isNull(q.lessonId) : eq(q.lessonId, input.lessonId),
    );
    // 113.7 Pinned ones first in the app's lists.
    const order = input.order === "created" ? [desc(q.pinned), desc(q.createdAt), desc(q.id)] : [desc(q.updatedAt), desc(q.id)];
    return this.page(
      input,
      (db) =>
        db
          .select(this.questionColumns())
          .from(q)
          .where(where)
          .orderBy(...order)
          .limit(input.limit)
          .offset(input.offset),
      (db) => db.select({ n: count() }).from(q).where(where),
    );
  }

  async addCourseAnswer(input: CourseAnswerInput, status: CourseQuestionStatus): Promise<CourseAnswer> {
    const q = schema.courseQuestions;
    return this.run((db) =>
      db.transaction(async (tx) => {
        // The question's row first: inserting the answer would take a shared lock on it (its key), and
        // two answers at once would then deadlock wanting to update it.
        await tx
          .update(q)
          .set({ status, updatedAt: input.createdAt })
          .where(and(eq(q.appId, input.appId), eq(q.id, input.questionId)));
        const [result] = await tx.insert(schema.courseAnswers).values({ ...input, hidden: false });
        return { ...input, hidden: false, id: Number(result.insertId) };
      }),
    );
  }

  async setCourseQuestionHidden(appId: string, id: number, hidden: boolean): Promise<boolean> {
    const q = schema.courseQuestions;
    const [found] = await this.run((db) => db.select({ id: q.id }).from(q).where(and(eq(q.appId, appId), eq(q.id, id))).limit(1));
    if (!found) return false;
    await this.run((db) => db.update(q).set({ hidden }).where(and(eq(q.appId, appId), eq(q.id, id))));
    return true;
  }

  async setCourseQuestionPinned(appId: string, id: number, pinned: boolean): Promise<boolean> {
    const q = schema.courseQuestions;
    const [found] = await this.run((db) => db.select({ id: q.id }).from(q).where(and(eq(q.appId, appId), eq(q.id, id))).limit(1));
    if (!found) return false;
    await this.run((db) => db.update(q).set({ pinned }).where(and(eq(q.appId, appId), eq(q.id, id))));
    return true;
  }

  async deleteCourseQuestion(appId: string, id: number): Promise<boolean> {
    const q = schema.courseQuestions;
    // Its answers go with it (the foreign key).
    const [result] = await this.run((db) => db.delete(q).where(and(eq(q.appId, appId), eq(q.id, id))));
    return result.affectedRows > 0;
  }

  async deleteCourseAnswer(appId: string, questionId: number, id: number): Promise<boolean> {
    const a = schema.courseAnswers;
    const [result] = await this.run((db) => db.delete(a).where(and(eq(a.appId, appId), eq(a.questionId, questionId), eq(a.id, id))));
    return result.affectedRows > 0;
  }

  async setCourseAnswerHidden(appId: string, questionId: number, id: number, hidden: boolean): Promise<boolean> {
    const a = schema.courseAnswers;
    // A student's answer only: the business's own are never hidden.
    const where = and(eq(a.appId, appId), eq(a.questionId, questionId), eq(a.id, id), isNotNull(a.userId));
    const [found] = await this.run((db) => db.select({ id: a.id }).from(a).where(where).limit(1));
    if (!found) return false;
    await this.run((db) => db.update(a).set({ hidden }).where(where));
    return true;
  }

  async listCourseAnswers(appId: string, questionId: number): Promise<CourseAnswer[]> {
    const a = schema.courseAnswers;
    return this.run((db) =>
      db
        .select()
        .from(a)
        .where(and(eq(a.appId, appId), eq(a.questionId, questionId)))
        .orderBy(asc(a.createdAt), asc(a.id))
        .limit(500),
    );
  }

  async enrollInCourse(input: CourseEnrollment): Promise<boolean> {
    const [result] = await this.run((db) => db.insert(schema.courseEnrollments).ignore().values(input));
    return result.affectedRows === 1;
  }

  async setEnrollmentCohort(input: { appId: string; userId: number; courseId: number; cohortId: number | null }): Promise<boolean> {
    const t = schema.courseEnrollments;
    const [result] = await this.run((db) => db.update(t).set({ cohortId: input.cohortId }).where(and(eq(t.appId, input.appId), eq(t.userId, input.userId), eq(t.courseId, input.courseId))));
    return result.affectedRows > 0;
  }

  async leaveCourse(appId: string, userId: number, courseId: number): Promise<boolean> {
    const t = schema.courseEnrollments;
    const [result] = await this.run((db) => db.delete(t).where(and(eq(t.appId, appId), eq(t.userId, userId), eq(t.courseId, courseId))));
    return result.affectedRows === 1;
  }

  async addLearningSeconds(input: { appId: string; userId: number; day: string; courseId: number; seconds: number; max: number }): Promise<void> {
    const t = schema.learningTime;
    await this.run((db) =>
      db
        .insert(t)
        .values({ appId: input.appId, userId: input.userId, day: input.day, courseId: input.courseId, seconds: Math.min(input.seconds, input.max) })
        .onDuplicateKeyUpdate({ set: { seconds: sql`LEAST(${t.seconds} + ${input.seconds}, ${input.max})` } }),
    );
  }

  async learningSeconds(input: { appId: string; userId: number; from: string }): Promise<{ days: Record<string, number>; total: number }> {
    const t = schema.learningTime;
    const rows = await this.run((db) =>
      db
        .select({ day: t.day, seconds: sql<string>`SUM(${t.seconds})` })
        .from(t)
        .where(and(eq(t.appId, input.appId), eq(t.userId, input.userId)))
        .groupBy(t.day),
    );
    const days: Record<string, number> = {};
    let total = 0;
    for (const row of rows) {
      const seconds = Number(row.seconds);
      total += seconds;
      if (row.day >= input.from) days[row.day] = seconds;
    }
    return { days, total };
  }

  async listCourseEnrollments(input: { appId: string; userId?: number; courseId?: number }): Promise<CourseEnrollment[]> {
    const t = schema.courseEnrollments;
    return this.run((db) =>
      db
        .select()
        .from(t)
        .where(
          and(
            eq(t.appId, input.appId),
            input.userId !== undefined ? eq(t.userId, input.userId) : undefined,
            input.courseId !== undefined ? eq(t.courseId, input.courseId) : undefined,
          ),
        )
        .orderBy(desc(t.enrolledAt)),
    );
  }

  async saveLessonProgress(input: LessonProgress): Promise<void> {
    const t = schema.lessonProgress;
    await this.run((db) =>
      db
        .insert(t)
        .values(input)
        .onDuplicateKeyUpdate({
          set: {
            positionSeconds: input.positionSeconds,
            updatedAt: input.updatedAt,
            // A completed lesson stays completed.
            completedAt: sql`coalesce(${t.completedAt}, values(${t.completedAt}))`,
          },
        }),
    );
  }

  async listLessonProgress(input: { appId: string; userId?: number; courseId?: number }): Promise<LessonProgress[]> {
    const t = schema.lessonProgress;
    return this.run((db) =>
      db
        .select()
        .from(t)
        .where(and(eq(t.appId, input.appId), input.userId !== undefined ? eq(t.userId, input.userId) : undefined, input.courseId !== undefined ? eq(t.courseId, input.courseId) : undefined)),
    );
  }

  async createQuizAttempt(input: Omit<QuizAttempt, "id">): Promise<QuizAttempt> {
    const [result] = await this.run((db) => db.insert(schema.quizAttempts).values(input));
    return { id: Number(result.insertId), ...input };
  }

  async getQuizAttempt(appId: string, id: number): Promise<QuizAttempt | null> {
    const t = schema.quizAttempts;
    const [row] = await this.run((db) => db.select().from(t).where(and(eq(t.appId, appId), eq(t.id, id))).limit(1));
    return row ?? null;
  }

  async submitQuizAttempt(appId: string, id: number, result: Pick<QuizAttempt, "answers" | "scorePercent" | "passed" | "submittedAt">): Promise<boolean> {
    const t = schema.quizAttempts;
    // Only an attempt not yet submitted: a second submit changes nothing.
    const [done] = await this.run((db) => db.update(t).set(result).where(and(eq(t.appId, appId), eq(t.id, id), isNull(t.submittedAt))));
    return done.affectedRows > 0;
  }

  async listQuizAttempts(input: { appId: string; userId?: number; courseId?: number; quizId?: number }): Promise<QuizAttempt[]> {
    const t = schema.quizAttempts;
    return this.run((db) =>
      db
        .select()
        .from(t)
        .where(
          and(
            eq(t.appId, input.appId),
            input.userId !== undefined ? eq(t.userId, input.userId) : undefined,
            input.courseId !== undefined ? eq(t.courseId, input.courseId) : undefined,
            input.quizId !== undefined ? eq(t.quizId, input.quizId) : undefined,
          ),
        )
        .orderBy(desc(t.id)),
    );
  }

  async deleteQuizAttempts(input: { appId: string; userId: number; courseId: number }): Promise<number> {
    const t = schema.quizAttempts;
    const [result] = await this.run((db) => db.delete(t).where(and(eq(t.appId, input.appId), eq(t.userId, input.userId), eq(t.courseId, input.courseId))));
    return result.affectedRows;
  }

  async saveAssignmentSubmission(given: AssignmentSubmissionInput): Promise<AssignmentSubmission> {
    const t = schema.assignmentSubmissions;
    const input = { ...given, attempt: given.attempt ?? 1, rubric: given.rubric ?? null };
    // One row per student and assignment: handing in again keeps its ID.
    await this.run((db) =>
      db
        .insert(t)
        .values(input)
        .onDuplicateKeyUpdate({
          set: {
            text: input.text,
            file: input.file,
            status: input.status,
            score: input.score,
            feedback: input.feedback,
            submittedAt: input.submittedAt,
            gradedAt: input.gradedAt,
            gradedBy: input.gradedBy,
            // 113.7
            attempt: input.attempt,
            rubric: input.rubric,
          },
        }),
    );
    const [row] = await this.run((db) => db.select().from(t).where(and(eq(t.appId, input.appId), eq(t.assignmentId, input.assignmentId), eq(t.userId, input.userId))).limit(1));
    return row!;
  }

  async getAssignmentSubmission(appId: string, id: number): Promise<AssignmentSubmission | null> {
    const t = schema.assignmentSubmissions;
    const [row] = await this.run((db) => db.select().from(t).where(and(eq(t.appId, appId), eq(t.id, id))).limit(1));
    return row ?? null;
  }

  async listAssignmentSubmissions(input: { appId: string; userId?: number; courseId?: number; assignmentId?: number; status?: AssignmentSubmission["status"] }): Promise<AssignmentSubmission[]> {
    const t = schema.assignmentSubmissions;
    return this.run((db) =>
      db
        .select()
        .from(t)
        .where(
          and(
            eq(t.appId, input.appId),
            input.userId !== undefined ? eq(t.userId, input.userId) : undefined,
            input.courseId !== undefined ? eq(t.courseId, input.courseId) : undefined,
            input.assignmentId !== undefined ? eq(t.assignmentId, input.assignmentId) : undefined,
            input.status !== undefined ? eq(t.status, input.status) : undefined,
          ),
        )
        .orderBy(desc(t.submittedAt), desc(t.id)),
    );
  }

  async gradeAssignmentSubmission(appId: string, id: number, grade: Pick<AssignmentSubmission, "status" | "score" | "feedback" | "gradedAt" | "gradedBy"> & { rubric?: AssignmentSubmission["rubric"] }): Promise<boolean> {
    const t = schema.assignmentSubmissions;
    const [result] = await this.run((db) => db.update(t).set(grade).where(and(eq(t.appId, appId), eq(t.id, id))));
    return result.affectedRows > 0;
  }

  async deleteAssignmentSubmissions(input: { appId: string; userId: number; courseId: number }): Promise<number> {
    const t = schema.assignmentSubmissions;
    const [result] = await this.run((db) => db.delete(t).where(and(eq(t.appId, input.appId), eq(t.userId, input.userId), eq(t.courseId, input.courseId))));
    return result.affectedRows;
  }

  // 113.7 Notes and bookmarks

  async createLessonNote(input: Omit<LessonNote, "id">): Promise<LessonNote> {
    const [result] = await this.run((db) => db.insert(schema.lessonNotes).values(input));
    return { ...input, id: Number(result.insertId) };
  }

  async getLessonNote(appId: string, id: number): Promise<LessonNote | null> {
    const t = schema.lessonNotes;
    const [row] = await this.run((db) => db.select().from(t).where(and(eq(t.appId, appId), eq(t.id, id))).limit(1));
    return row ?? null;
  }

  async listLessonNotes(input: { appId: string; userId: number; courseId?: number; lessonId?: number }): Promise<LessonNote[]> {
    const t = schema.lessonNotes;
    return this.run((db) =>
      db
        .select()
        .from(t)
        .where(
          and(
            eq(t.appId, input.appId),
            eq(t.userId, input.userId),
            input.courseId !== undefined ? eq(t.courseId, input.courseId) : undefined,
            input.lessonId !== undefined ? eq(t.lessonId, input.lessonId) : undefined,
          ),
        )
        .orderBy(asc(t.createdAt), asc(t.id))
        .limit(2000),
    );
  }

  async updateLessonNote(appId: string, id: number, patch: Pick<LessonNote, "text" | "updatedAt">): Promise<boolean> {
    const t = schema.lessonNotes;
    const [result] = await this.run((db) => db.update(t).set(patch).where(and(eq(t.appId, appId), eq(t.id, id))));
    return result.affectedRows > 0;
  }

  async deleteLessonNote(appId: string, id: number): Promise<boolean> {
    const t = schema.lessonNotes;
    const [result] = await this.run((db) => db.delete(t).where(and(eq(t.appId, appId), eq(t.id, id))));
    return result.affectedRows > 0;
  }

  async setLessonBookmark(input: Omit<LessonBookmark, "createdAt"> & { on: boolean; now: Date }): Promise<void> {
    const t = schema.lessonBookmarks;
    if (input.on) {
      await this.run((db) => db.insert(t).ignore().values({ appId: input.appId, userId: input.userId, courseId: input.courseId, lessonId: input.lessonId, createdAt: input.now }));
      return;
    }
    await this.run((db) => db.delete(t).where(and(eq(t.appId, input.appId), eq(t.userId, input.userId), eq(t.lessonId, input.lessonId))));
  }

  async listLessonBookmarks(input: { appId: string; userId: number; courseId?: number }): Promise<LessonBookmark[]> {
    const t = schema.lessonBookmarks;
    return this.run((db) =>
      db
        .select()
        .from(t)
        .where(and(eq(t.appId, input.appId), eq(t.userId, input.userId), input.courseId !== undefined ? eq(t.courseId, input.courseId) : undefined))
        .orderBy(desc(t.createdAt)),
    );
  }

  async deleteLessonProgress(input: { appId: string; userId: number; courseId: number }): Promise<number> {
    const t = schema.lessonProgress;
    const [result] = await this.run((db) => db.delete(t).where(and(eq(t.appId, input.appId), eq(t.userId, input.userId), eq(t.courseId, input.courseId))));
    return result.affectedRows;
  }

  async listMarketplaceOrders(limit: number, options: { deleted?: boolean } = {}): Promise<CatalogOrder[]> {
    return this.run((db) =>
      db
        .select()
        .from(schema.catalogOrders)
        .where(marketplaceSales(options.deleted))
        .orderBy(desc(schema.catalogOrders.paidAt))
        .limit(limit),
    );
  }

  async countMarketplaceOrders(options: { deleted?: boolean } = {}): Promise<number> {
    const [row] = await this.run((db) => db.select({ n: count() }).from(schema.catalogOrders).where(marketplaceSales(options.deleted)));
    return row?.n ?? 0;
  }

  async setMarketplaceSalesDeleted(input: { ids?: number[]; at: Date | null }): Promise<CatalogOrder[]> {
    if (input.ids?.length === 0) return [];
    const t = schema.catalogOrders;
    const rows = await this.run((db) =>
      db
        .select()
        .from(t)
        .where(and(marketplaceSales(input.at === null), input.ids ? inArray(t.id, input.ids) : undefined)),
    );
    for (let i = 0; i < rows.length; i += 500) {
      const ids = rows.slice(i, i + 500).map((r) => r.id);
      await this.run((db) => db.update(t).set({ saleDeletedAt: input.at }).where(inArray(t.id, ids)));
    }
    return rows.map((r) => ({ ...r, saleDeletedAt: input.at }));
  }

  async createPlanPayment(payment: PlanPayment): Promise<void> {
    await this.run((db) => db.insert(schema.planPayments).values(payment));
  }

  async getPlanPaymentByToken(tokenHash: string): Promise<PlanPayment | null> {
    const [row] = await this.run((db) => db.select().from(schema.planPayments).where(eq(schema.planPayments.tokenHash, tokenHash)).limit(1));
    return (row as PlanPayment | undefined) ?? null;
  }

  async payPlanPayment(id: string, paymentId: string, now: Date): Promise<boolean> {
    const [result] = await this.run((db) =>
      db
        .update(schema.planPayments)
        // 291.11 One our team deleted while it was still being paid is back: the money is real. 291.12 What it paid for is to deliver now.
        .set({ status: "paid", paymentId, paidAt: now, deletedAt: null, deletedBy: null, undeliveredSince: now })
        .where(and(eq(schema.planPayments.id, id), eq(schema.planPayments.status, "pending"))),
    );
    return result.affectedRows === 1;
  }

  async startPlanTrial(id: string, paymentId: string, now: Date): Promise<"started" | "used" | "settled"> {
    const t = schema.planPayments;
    const c = schema.clients;
    const l = schema.licenses;
    return this.run(async (db) => {
      const [payment] = await db.select({ clientId: t.clientId, status: t.status }).from(t).where(eq(t.id, id)).limit(1);
      if (payment?.status !== "pending") return "settled";
      return db.transaction(async (tx) => {
        // 320 One for an account: a second trial finishing at the same moment waits here for the first, then reads what it wrote.
        await tx.select({ id: c.id }).from(c).where(eq(c.id, payment.clientId)).for("update");
        const [paid] = await tx
          .select({ id: t.id })
          .from(t)
          .where(and(eq(t.clientId, payment.clientId), eq(t.status, "paid"), ne(t.id, id), or(isNull(t.purpose), eq(t.purpose, "plan"))))
          .limit(1);
        const [license] = await tx.select({ id: l.id }).from(l).where(eq(l.clientId, payment.clientId)).limit(1);
        if (paid || license) return "used";
        const [result] = await tx
          .update(t)
          .set({ status: "paid", paymentId, paidAt: now, deletedAt: null, deletedBy: null, undeliveredSince: now })
          .where(and(eq(t.id, id), eq(t.status, "pending")));
        return result.affectedRows === 1 ? "started" : "settled";
      });
    });
  }

  async claimPlanDelivery(id: string, now: Date, startedBefore: Date): Promise<boolean> {
    const t = schema.planPayments;
    const [result] = await this.run((db) =>
      db
        .update(t)
        .set({ undeliveredSince: now })
        .where(and(eq(t.id, id), eq(t.status, "paid"), lt(t.undeliveredSince, startedBefore))),
    );
    return result.affectedRows === 1;
  }

  async finishPlanDelivery(id: string): Promise<void> {
    await this.run((db) => db.update(schema.planPayments).set({ undeliveredSince: null }).where(eq(schema.planPayments.id, id)));
  }

  async listUndeliveredPlanPayments(input: { paidAfter: Date; startedBefore: Date; limit: number }): Promise<PlanPayment[]> {
    const t = schema.planPayments;
    return (await this.run((db) =>
      db
        .select()
        .from(t)
        .where(and(eq(t.status, "paid"), lt(t.undeliveredSince, input.startedBefore), gt(t.paidAt, input.paidAfter)))
        .orderBy(asc(t.undeliveredSince))
        .limit(input.limit),
    )) as PlanPayment[];
  }

  async failPlanPayment(id: string): Promise<void> {
    await this.run((db) =>
      db
        .update(schema.planPayments)
        .set({ status: "failed" })
        .where(and(eq(schema.planPayments.id, id), eq(schema.planPayments.status, "pending"))),
    );
  }

  async createRenewalPayment(payment: PlanPayment): Promise<boolean> {
    try {
      await this.run((db) => db.insert(schema.planPayments).values(payment));
      return true;
    } catch (error) {
      // 291.4 The same period's renewal, recorded by another trigger a moment ago.
      if (errorCode(error) === "ER_DUP_ENTRY") return false;
      throw error;
    }
  }

  // 291.4 Yallapp's subscriptions

  async createYallappSubscription(subscription: YallappSubscription): Promise<boolean> {
    try {
      await this.run((db) => db.insert(schema.yallappSubscriptions).values(subscription));
      return true;
    } catch (error) {
      if (errorCode(error) === "ER_DUP_ENTRY") return false;
      throw error;
    }
  }

  async getYallappSubscription(id: string): Promise<YallappSubscription | null> {
    const [row] = await this.run((db) => db.select().from(schema.yallappSubscriptions).where(eq(schema.yallappSubscriptions.id, id)).limit(1));
    return (row as YallappSubscription | undefined) ?? null;
  }

  async getYallappSubscriptionByRef(provider: YallappSubscription["provider"], providerRef: string): Promise<YallappSubscription | null> {
    const [row] = await this.run((db) =>
      db
        .select()
        .from(schema.yallappSubscriptions)
        .where(and(eq(schema.yallappSubscriptions.provider, provider), eq(schema.yallappSubscriptions.providerRef, providerRef)))
        .limit(1),
    );
    return (row as YallappSubscription | undefined) ?? null;
  }

  async updateYallappSubscription(id: string, patch: Partial<Omit<YallappSubscription, "id" | "clientId" | "provider" | "providerRef" | "createdAt">>): Promise<void> {
    if (!Object.keys(patch).length) return;
    await this.run((db) => db.update(schema.yallappSubscriptions).set(patch).where(eq(schema.yallappSubscriptions.id, id)));
  }

  async listYallappSubscriptionsDue(input: { endedBefore: Date; checkedBefore: Date; limit: number }): Promise<YallappSubscription[]> {
    const t = schema.yallappSubscriptions;
    return (await this.run((db) =>
      db
        .select()
        .from(t)
        .where(and(inArray(t.status, ["active", "past_due"]), or(isNull(t.currentPeriodEnd), lt(t.currentPeriodEnd, input.endedBefore)), lt(t.updatedAt, input.checkedBefore)))
        .orderBy(asc(t.updatedAt))
        .limit(input.limit),
    )) as YallappSubscription[];
  }

  async listYallappSubscriptionsToStop(input: { askedBefore: Date; limit: number }): Promise<YallappSubscription[]> {
    const t = schema.yallappSubscriptions;
    const c = schema.clients;
    const a = schema.apps;
    const nobodyUses = or(eq(c.status, "suspended"), isNotNull(a.deletedAt), ne(a.clientId, t.clientId));
    return (await this.run((db) =>
      db
        .select(getTableColumns(t))
        .from(t)
        .innerJoin(c, eq(c.id, t.clientId))
        .leftJoin(a, eq(a.id, t.appId))
        .where(and(inArray(t.status, ["active", "past_due"]), eq(t.cancelAtPeriodEnd, false), or(lt(t.stopAskedAt, input.askedBefore), and(isNull(t.stopAskedAt), nobodyUses))))
        .orderBy(asc(t.stopAskedAt))
        .limit(input.limit),
    )) as YallappSubscription[];
  }

  async listYallappSubscriptionsRenewing(input: { from: Date; to: Date; months: number[]; raised?: boolean; trial?: boolean; limit: number }): Promise<YallappSubscription[]> {
    const t = schema.yallappSubscriptions;
    const first = schema.planPayments;
    const used = schema.couponRedemptions;
    const renewal = alias(schema.planPayments, "renewal");
    // 320 In its free trial: started with one, and nothing charged for it yet.
    const inTrial = sql`(EXISTS (SELECT 1 FROM ${first} WHERE ${first.id} = ${t.firstPaymentId} AND ${first.trialDays} IS NOT NULL) AND NOT EXISTS (SELECT 1 FROM ${schema.planPayments} AS renewal WHERE ${renewal.clientId} = ${t.clientId} AND ${renewal.renewalOf} = ${t.id}))`;
    // Its first period ends within its months (and a few days: a month has up to 31).
    const raised = input.raised
      ? and(
          sql`${t.currentPeriodEnd} <= DATE_ADD(${t.createdAt}, INTERVAL (${t.months} * 31 + 3 + COALESCE((SELECT ${first.trialDays} FROM ${first} WHERE ${first.id} = ${t.firstPaymentId}), 0)) DAY)`,
          sql`EXISTS (SELECT 1 FROM ${first} WHERE ${first.id} = ${t.firstPaymentId} AND ${first.amountCents} < ${t.amountCents} AND (${first.trialDays} IS NULL OR EXISTS (SELECT 1 FROM ${used} WHERE ${used.paymentId} = ${first.id})))`,
        )
      : undefined;
    return (await this.run((db) =>
      db
        .select()
        .from(t)
        .where(and(eq(t.status, "active"), eq(t.cancelAtPeriodEnd, false), inArray(t.months, input.months as PeriodMonths[]), gt(t.currentPeriodEnd, input.from), lte(t.currentPeriodEnd, input.to), raised, input.trial === undefined ? undefined : input.trial ? inTrial : not(inTrial)))
        .orderBy(asc(t.currentPeriodEnd))
        .limit(input.limit),
    )) as YallappSubscription[];
  }

  async listYallappSubscriptions(input: { clientId?: string; appId?: string; limit: number }): Promise<YallappSubscription[]> {
    return (await this.run((db) =>
      db
        .select()
        .from(schema.yallappSubscriptions)
        .where(
          and(
            input.clientId ? eq(schema.yallappSubscriptions.clientId, input.clientId) : undefined,
            input.appId ? eq(schema.yallappSubscriptions.appId, input.appId) : undefined,
          ),
        )
        .orderBy(desc(schema.yallappSubscriptions.createdAt))
        .limit(input.limit),
    )) as YallappSubscription[];
  }

  async countPlanPayments(input: { status?: PlanPaymentStatus; deleted?: boolean; trial?: boolean } = {}): Promise<number> {
    const t = schema.planPayments;
    const [row] = await this.run((db) =>
      db
        .select({ n: count() })
        .from(t)
        .where(and(input.deleted ? isNotNull(t.deletedAt) : isNull(t.deletedAt), input.status ? eq(t.status, input.status) : undefined, input.trial === undefined ? undefined : input.trial ? isNotNull(t.trialDays) : isNull(t.trialDays))),
    );
    return row?.n ?? 0;
  }

  async setPlanPaymentsDeleted(input: { ids?: string[]; status?: PlanPaymentStatus; trial?: boolean; deleted: { at: Date; by: string } | null }): Promise<PlanPayment[]> {
    if (input.ids?.length === 0) return [];
    const t = schema.planPayments;
    const mark = { deletedAt: input.deleted?.at ?? null, deletedBy: input.deleted?.by.slice(0, 191) ?? null };
    const rows = (await this.run((db) =>
      db
        .select()
        .from(t)
        .where(and(input.deleted ? isNull(t.deletedAt) : isNotNull(t.deletedAt), input.ids ? inArray(t.id, input.ids) : undefined, input.status ? eq(t.status, input.status) : undefined, input.trial === undefined ? undefined : input.trial ? isNotNull(t.trialDays) : isNull(t.trialDays))),
    )) as PlanPayment[];
    for (let i = 0; i < rows.length; i += 500) {
      const ids = rows.slice(i, i + 500).map((r) => r.id);
      await this.run((db) => db.update(t).set(mark).where(inArray(t.id, ids)));
    }
    return rows.map((r) => ({ ...r, ...mark }));
  }

  async listPlanPayments(input: { clientId?: string; appId?: string; id?: string; status?: PlanPaymentStatus; agencyId?: string; deleted?: "only" | "with"; trial?: boolean; limit: number }): Promise<PlanPayment[]> {
    return (await this.run((db) =>
      db
        .select()
        .from(schema.planPayments)
        .where(
          and(
            input.deleted === "with" ? undefined : input.deleted === "only" ? isNotNull(schema.planPayments.deletedAt) : isNull(schema.planPayments.deletedAt),
            input.agencyId ? eq(schema.planPayments.agencyId, input.agencyId) : undefined,
            input.clientId ? eq(schema.planPayments.clientId, input.clientId) : undefined,
            input.appId ? eq(schema.planPayments.appId, input.appId) : undefined,
            input.id ? eq(schema.planPayments.id, input.id) : undefined,
            input.status ? eq(schema.planPayments.status, input.status) : undefined,
            input.trial === undefined ? undefined : input.trial ? isNotNull(schema.planPayments.trialDays) : isNull(schema.planPayments.trialDays),
          ),
        )
        .orderBy(desc(schema.planPayments.createdAt))
        .limit(input.limit),
    )) as PlanPayment[];
  }

  async listPlatformSettings(): Promise<PlatformSetting[]> {
    return (await this.run((db) => db.select().from(schema.platformSettings))) as PlatformSetting[];
  }

  async setPlatformSetting<K extends PlatformSettingKey>(key: K, value: PlatformSettingValues[K] | null, updatedBy: string, now: Date): Promise<void> {
    if (value === null) {
      await this.run((db) => db.delete(schema.platformSettings).where(eq(schema.platformSettings.key, key)));
      return;
    }
    await this.run((db) =>
      db
        .insert(schema.platformSettings)
        .values({ key, value, updatedAt: now, updatedBy })
        .onDuplicateKeyUpdate({ set: { value, updatedAt: now, updatedBy } }),
    );
  }

  async hitRateLimit(bucket: string, windowStart: number, now: Date, by = 1): Promise<number> {
    // Assignments run left to right: `hits` must read the old window_start.
    await this.run((db) =>
      db.execute(
        sql`insert into rate_limits (bucket, window_start, hits, updated_at) values (${bucket}, ${windowStart}, ${by}, ${now})
            on duplicate key update hits = if(window_start = values(window_start), hits + values(hits), values(hits)),
            window_start = values(window_start), updated_at = values(updated_at)`,
      ),
    );
    if (Math.random() < 0.01) {
      // Occasionally drop windows older than a day.
      await this.run((db) =>
        db.delete(schema.rateLimits).where(sql`${schema.rateLimits.windowStart} < ${windowStart - 86_400_000}`),
      );
    }
    const rows = await this.run((db) =>
      db.select({ hits: schema.rateLimits.hits }).from(schema.rateLimits).where(eq(schema.rateLimits.bucket, bucket)).limit(1),
    );
    return rows[0]?.hits ?? by;
  }

  async peekRateLimit(bucket: string, windowStart: number): Promise<number> {
    const t = schema.rateLimits;
    const rows = await this.run((db) =>
      db.select({ hits: t.hits }).from(t).where(and(eq(t.bucket, bucket), eq(t.windowStart, windowStart))).limit(1),
    );
    return rows[0]?.hits ?? 0;
  }

  // 23 News & blog

  async listArticles(appId: string): Promise<Article[]> {
    const t = schema.articles;
    return this.run((db) => db.select().from(t).where(eq(t.appId, appId)).orderBy(desc(t.createdAt), desc(t.id)));
  }

  async getArticle(appId: string, id: number): Promise<Article | null> {
    const t = schema.articles;
    const [row] = await this.run((db) => db.select().from(t).where(and(eq(t.appId, appId), eq(t.id, id))).limit(1));
    return row ?? null;
  }

  async createArticle(input: ArticleInput, now: Date): Promise<Article> {
    const values = { ...input, createdAt: now, updatedAt: now };
    const [result] = await this.run((db) => db.insert(schema.articles).values(values));
    return { id: Number(result.insertId), ...values };
  }

  async updateArticle(appId: string, id: number, patch: Partial<ArticleInput>, now: Date): Promise<void> {
    const { appId: _ignored, ...rest } = patch;
    void _ignored;
    const t = schema.articles;
    await this.run((db) => db.update(t).set({ ...rest, updatedAt: now }).where(and(eq(t.appId, appId), eq(t.id, id))));
  }

  async deleteArticle(appId: string, id: number): Promise<void> {
    const t = schema.articles;
    await this.run((db) => db.delete(t).where(and(eq(t.appId, appId), eq(t.id, id))));
  }

  async listArticleCategories(appId: string): Promise<ArticleCategory[]> {
    const t = schema.articleCategories;
    return this.run((db) => db.select().from(t).where(eq(t.appId, appId)).orderBy(asc(t.position), asc(t.id)));
  }

  async createArticleCategory(input: Omit<ArticleCategory, "id">): Promise<ArticleCategory> {
    const [result] = await this.run((db) => db.insert(schema.articleCategories).values(input));
    return { id: Number(result.insertId), ...input };
  }

  async updateArticleCategory(appId: string, id: number, patch: Partial<Pick<ArticleCategory, "name" | "position">>): Promise<void> {
    const t = schema.articleCategories;
    if (Object.keys(patch).length === 0) return;
    await this.run((db) => db.update(t).set(patch).where(and(eq(t.appId, appId), eq(t.id, id))));
  }

  async deleteArticleCategory(appId: string, id: number): Promise<void> {
    const t = schema.articleCategories;
    await this.run((db) => db.delete(t).where(and(eq(t.appId, appId), eq(t.id, id))));
    // Categories are a JSON list on each article: the few that had it lose it.
    const a = schema.articles;
    const rows = await this.run((db) => db.select({ id: a.id, categoryIds: a.categoryIds }).from(a).where(eq(a.appId, appId)));
    for (const row of rows) {
      if (!row.categoryIds.includes(id)) continue;
      const categoryIds = row.categoryIds.filter((c) => c !== id);
      await this.run((db) => db.update(a).set({ categoryIds }).where(and(eq(a.appId, appId), eq(a.id, row.id))));
    }
  }

  async getNewsSettings(appId: string): Promise<NewsSettings | null> {
    const t = schema.newsSettings;
    const [row] = await this.run((db) => db.select().from(t).where(eq(t.appId, appId)).limit(1));
    return row?.settings ?? null;
  }

  async saveNewsSettings(appId: string, settings: NewsSettings, now: Date): Promise<void> {
    await this.run((db) =>
      db
        .insert(schema.newsSettings)
        .values({ appId, settings, updatedAt: now })
        .onDuplicateKeyUpdate({ set: { settings, updatedAt: now } }),
    );
  }

  // 28 Events & tickets

  async listEvents(appId: string): Promise<EventRecord[]> {
    const t = schema.events;
    return this.run((db) => db.select().from(t).where(eq(t.appId, appId)).orderBy(asc(t.startAt), asc(t.id)));
  }

  async getEvent(appId: string, id: number): Promise<EventRecord | null> {
    const t = schema.events;
    const [row] = await this.run((db) => db.select().from(t).where(and(eq(t.appId, appId), eq(t.id, id))).limit(1));
    return row ?? null;
  }

  async createEvent(input: EventInput, now: Date): Promise<EventRecord> {
    const values = { ...input, createdAt: now, updatedAt: now };
    const [result] = await this.run((db) => db.insert(schema.events).values(values));
    return { id: Number(result.insertId), ...values };
  }

  async updateEvent(appId: string, id: number, patch: Partial<EventInput>, now: Date): Promise<void> {
    const { appId: _ignored, ...rest } = patch;
    void _ignored;
    const t = schema.events;
    await this.run((db) => db.update(t).set({ ...rest, updatedAt: now }).where(and(eq(t.appId, appId), eq(t.id, id))));
  }

  async deleteEvent(appId: string, id: number): Promise<void> {
    // Its ticket types and tickets cascade.
    const t = schema.events;
    await this.run((db) => db.delete(t).where(and(eq(t.appId, appId), eq(t.id, id))));
  }

  async listTicketTypes(appId: string, eventId?: number): Promise<TicketType[]> {
    const t = schema.eventTicketTypes;
    return this.run((db) =>
      db
        .select()
        .from(t)
        .where(and(eq(t.appId, appId), eventId !== undefined ? eq(t.eventId, eventId) : undefined))
        .orderBy(asc(t.eventId), asc(t.position), asc(t.id)),
    );
  }

  async createTicketType(input: TicketTypeInput, now: Date): Promise<TicketType> {
    const values = { ...input, createdAt: now };
    const [result] = await this.run((db) => db.insert(schema.eventTicketTypes).values(values));
    return { id: Number(result.insertId), ...values };
  }

  async updateTicketType(appId: string, id: number, patch: Partial<Omit<TicketTypeInput, "appId" | "eventId">>): Promise<void> {
    if (Object.keys(patch).length === 0) return;
    const t = schema.eventTicketTypes;
    await this.run((db) => db.update(t).set(patch).where(and(eq(t.appId, appId), eq(t.id, id))));
  }

  async deleteTicketType(appId: string, id: number): Promise<void> {
    const t = schema.eventTicketTypes;
    await this.run((db) => db.delete(t).where(and(eq(t.appId, appId), eq(t.id, id))));
  }

  async claimTickets(claim: TicketClaim): Promise<{ ok: true; tickets: EventTicket[] } | { ok: false; reason: TicketClaimRefusal }> {
    const e = schema.events;
    const tt = schema.eventTicketTypes;
    const tk = schema.eventTickets;
    return this.run((db) =>
      db.transaction(async (tx) => {
        // One claim at a time per event: the event's row is the lock, so the
        // counts below already include the tickets of a claim that just ended.
        const [event] = await tx
          .select({ id: e.id, status: e.status, capacity: e.capacity })
          .from(e)
          .where(and(eq(e.appId, claim.appId), eq(e.id, claim.eventId)))
          .for("update");
        const [type] = await tx
          .select({ id: tt.id, capacity: tt.capacity })
          .from(tt)
          .where(and(eq(tt.appId, claim.appId), eq(tt.id, claim.ticketTypeId), eq(tt.eventId, claim.eventId)))
          .limit(1);
        if (!event || event.status !== "published" || !type) return { ok: false as const, reason: "not_on_sale" as const };
        const holdsPlace = or(inArray(tk.status, ["valid", "used"]), and(eq(tk.status, "pending"), gt(tk.holdUntil, claim.now)));
        const counts = await tx
          .select({ ticketTypeId: tk.ticketTypeId, n: count() })
          .from(tk)
          .where(and(eq(tk.eventId, claim.eventId), holdsPlace))
          .groupBy(tk.ticketTypeId);
        const total = counts.reduce((sum, c) => sum + Number(c.n), 0);
        const ofType = Number(counts.find((c) => c.ticketTypeId === type.id)?.n ?? 0);
        const wanted = claim.tickets.length;
        if (event.capacity !== null && total + wanted > event.capacity) return { ok: false as const, reason: "sold_out" as const };
        if (type.capacity !== null && ofType + wanted > type.capacity) return { ok: false as const, reason: "sold_out" as const };
        const rows = claim.tickets.map((t) => ({
          appId: claim.appId,
          eventId: claim.eventId,
          ticketTypeId: claim.ticketTypeId,
          userId: claim.userId,
          orderId: claim.orderId,
          code: t.code,
          holderName: t.holderName,
          priceCents: claim.priceCents,
          status: claim.status,
          holdUntil: claim.holdUntil,
          usedAt: null,
          cancelledAt: null,
          createdAt: claim.now,
        }));
        await tx.insert(tk).values(rows);
        const saved = await tx
          .select()
          .from(tk)
          .where(
            inArray(
              tk.code,
              rows.map((r) => r.code),
            ),
          )
          .orderBy(asc(tk.id));
        return { ok: true as const, tickets: saved };
      }),
    );
  }

  async countTicketPlaces(appId: string, now: Date): Promise<{ eventId: number; ticketTypeId: number; count: number }[]> {
    const t = schema.eventTickets;
    const rows = await this.run((db) =>
      db
        .select({ eventId: t.eventId, ticketTypeId: t.ticketTypeId, count: count() })
        .from(t)
        .where(and(eq(t.appId, appId), or(inArray(t.status, ["valid", "used"]), and(eq(t.status, "pending"), gt(t.holdUntil, now)))))
        .groupBy(t.eventId, t.ticketTypeId),
    );
    return rows.map((r) => ({ eventId: r.eventId, ticketTypeId: r.ticketTypeId, count: Number(r.count) }));
  }

  async listTickets(input: { appId: string; eventId?: number; userId?: number; orderId?: number }): Promise<EventTicket[]> {
    const t = schema.eventTickets;
    return this.run((db) =>
      db
        .select()
        .from(t)
        .where(
          and(
            eq(t.appId, input.appId),
            input.eventId !== undefined ? eq(t.eventId, input.eventId) : undefined,
            input.userId !== undefined ? eq(t.userId, input.userId) : undefined,
            input.orderId !== undefined ? eq(t.orderId, input.orderId) : undefined,
          ),
        )
        .orderBy(asc(t.createdAt), asc(t.id)),
    );
  }

  async getTicketByCode(appId: string, code: string): Promise<EventTicket | null> {
    const t = schema.eventTickets;
    const [row] = await this.run((db) => db.select().from(t).where(and(eq(t.appId, appId), eq(t.code, code))).limit(1));
    return row ?? null;
  }

  async issueOrderTickets(appId: string, orderId: number, now: Date): Promise<{ issued: number; released: number }> {
    const e = schema.events;
    const tt = schema.eventTicketTypes;
    const tk = schema.eventTickets;
    // The event first, outside the transaction: the transaction's first read is
    // the lock, so its counts see every claim that ended before it got it.
    const [first] = await this.run((db) =>
      db
        .select({ eventId: tk.eventId })
        .from(tk)
        .where(and(eq(tk.appId, appId), eq(tk.orderId, orderId), eq(tk.status, "pending")))
        .limit(1),
    );
    if (!first) return { issued: 0, released: 0 };
    return this.run((db) =>
      db.transaction(async (tx) => {
        // The event's row is the lock, as for a claim: no place is taken while this counts.
        const [event] = await tx
          .select({ id: e.id, status: e.status, capacity: e.capacity })
          .from(e)
          .where(and(eq(e.appId, appId), eq(e.id, first.eventId)))
          .for("update");
        const pending = await tx
          .select()
          .from(tk)
          .where(and(eq(tk.appId, appId), eq(tk.orderId, orderId), eq(tk.status, "pending")));
        const lapsed = pending.filter((t) => t.holdUntil === null || t.holdUntil.getTime() <= now.getTime());
        const held = pending.length - lapsed.length;
        if (held > 0) {
          await tx
            .update(tk)
            .set({ status: "valid", holdUntil: null })
            .where(and(eq(tk.appId, appId), eq(tk.orderId, orderId), eq(tk.status, "pending"), gt(tk.holdUntil, now)));
        }
        if (lapsed.length === 0) return { issued: held, released: 0 };
        // 49 Paid after the hold ended: only while the places are still free.
        const holdsPlace = or(inArray(tk.status, ["valid", "used"]), and(eq(tk.status, "pending"), gt(tk.holdUntil, now)));
        const counts = await tx
          .select({ ticketTypeId: tk.ticketTypeId, n: count() })
          .from(tk)
          .where(and(eq(tk.eventId, first.eventId), holdsPlace))
          .groupBy(tk.ticketTypeId);
        const total = counts.reduce((sum, c) => sum + Number(c.n), 0);
        let free = Boolean(event) && event!.status === "published" && (event!.capacity === null || total + lapsed.length <= event!.capacity);
        for (const typeId of new Set(lapsed.map((t) => t.ticketTypeId))) {
          const [type] = await tx.select({ capacity: tt.capacity }).from(tt).where(and(eq(tt.appId, appId), eq(tt.id, typeId))).limit(1);
          const wanted = lapsed.filter((t) => t.ticketTypeId === typeId).length;
          const taken = Number(counts.find((c) => c.ticketTypeId === typeId)?.n ?? 0);
          if (!type || (type.capacity !== null && taken + wanted > type.capacity)) free = false;
        }
        await tx
          .update(tk)
          .set(free ? { status: "valid", holdUntil: null } : { status: "cancelled", holdUntil: null, cancelledAt: now })
          .where(
            and(
              eq(tk.appId, appId),
              inArray(
                tk.id,
                lapsed.map((t) => t.id),
              ),
              eq(tk.status, "pending"),
            ),
          );
        return free ? { issued: pending.length, released: 0 } : { issued: held, released: lapsed.length };
      }),
    );
  }

  async holdOrderTickets(appId: string, orderId: number, until: Date, now: Date): Promise<number> {
    const t = schema.eventTickets;
    const [result] = await this.run((db) =>
      db
        .update(t)
        .set({ holdUntil: until })
        .where(and(eq(t.appId, appId), eq(t.orderId, orderId), eq(t.status, "pending"), gt(t.holdUntil, now))),
    );
    return result.affectedRows;
  }

  async checkInTicket(appId: string, code: string, now: Date): Promise<CheckInResult> {
    const t = schema.eventTickets;
    // Only a valid ticket changes: of two scans at once, one wins and the other sees it used.
    const [result] = await this.run((db) =>
      db
        .update(t)
        .set({ status: "used", usedAt: now })
        .where(and(eq(t.appId, appId), eq(t.code, code), eq(t.status, "valid"))),
    );
    const ticket = await this.getTicketByCode(appId, code);
    if (!ticket) return { ok: false, reason: "not_found" };
    if (result.affectedRows === 1) return { ok: true, ticket };
    return { ok: false, reason: ticket.status === "valid" ? "used" : ticket.status, ticket };
  }

  async cancelTickets(appId: string, input: { ids?: number[]; eventId?: number; refunded?: boolean }, now: Date): Promise<number> {
    if (input.ids === undefined && input.eventId === undefined) return 0;
    if (input.ids !== undefined && input.ids.length === 0) return 0;
    const t = schema.eventTickets;
    const [result] = await this.run((db) =>
      db
        .update(t)
        .set({ status: "cancelled", cancelledAt: now, ...(input.refunded ? { refundedAt: now } : {}) })
        .where(
          and(
            eq(t.appId, appId),
            eq(t.status, "valid"),
            input.ids !== undefined ? inArray(t.id, input.ids) : undefined,
            input.eventId !== undefined ? eq(t.eventId, input.eventId) : undefined,
          ),
        ),
    );
    return result.affectedRows;
  }

  async getEventSettings(appId: string): Promise<EventSettings | null> {
    const t = schema.eventSettings;
    const [row] = await this.run((db) => db.select().from(t).where(eq(t.appId, appId)).limit(1));
    return row?.settings ?? null;
  }

  async saveEventSettings(appId: string, settings: EventSettings, now: Date): Promise<void> {
    await this.run((db) =>
      db
        .insert(schema.eventSettings)
        .values({ appId, settings, updatedAt: now })
        .onDuplicateKeyUpdate({ set: { settings, updatedAt: now } }),
    );
  }

  // 29 Charity & donations

  async listCampaigns(appId: string): Promise<Campaign[]> {
    const t = schema.campaigns;
    return this.run((db) => db.select().from(t).where(eq(t.appId, appId)).orderBy(desc(t.createdAt), desc(t.id)));
  }

  async getCampaign(appId: string, id: number): Promise<Campaign | null> {
    const t = schema.campaigns;
    const [row] = await this.run((db) => db.select().from(t).where(and(eq(t.appId, appId), eq(t.id, id))).limit(1));
    return row ?? null;
  }

  async createCampaign(input: CampaignInput, now: Date): Promise<Campaign> {
    const values = { ...input, raisedCents: 0, donorCount: 0, createdAt: now, updatedAt: now };
    const [result] = await this.run((db) => db.insert(schema.campaigns).values(values));
    return { id: Number(result.insertId), ...values };
  }

  async updateCampaign(appId: string, id: number, patch: Partial<CampaignInput>, now: Date): Promise<void> {
    // Totals only change when a donation is paid (payDonation).
    const { appId: _ignored, ...rest } = patch as Partial<Campaign>;
    void _ignored;
    delete rest.raisedCents;
    delete rest.donorCount;
    const t = schema.campaigns;
    await this.run((db) => db.update(t).set({ ...rest, updatedAt: now }).where(and(eq(t.appId, appId), eq(t.id, id))));
  }

  async deleteCampaign(appId: string, id: number): Promise<void> {
    const t = schema.campaigns;
    // Donations keep their title; their campaign_id is set to null by the foreign key.
    await this.run((db) => db.delete(t).where(and(eq(t.appId, appId), eq(t.id, id))));
  }

  async setCampaignTotals(appId: string, id: number, totals: Pick<Campaign, "raisedCents" | "donorCount">): Promise<void> {
    const t = schema.campaigns;
    await this.run((db) =>
      db.update(t).set({ raisedCents: totals.raisedCents, donorCount: totals.donorCount }).where(and(eq(t.appId, appId), eq(t.id, id))),
    );
  }

  async createDonation(input: DonationInput): Promise<Donation> {
    const [result] = await this.run((db) => db.insert(schema.donations).values(input));
    return { id: Number(result.insertId), ...input };
  }

  async getDonation(appId: string, id: number): Promise<Donation | null> {
    const t = schema.donations;
    const [row] = await this.run((db) => db.select().from(t).where(and(eq(t.appId, appId), eq(t.id, id))).limit(1));
    return row ?? null;
  }

  async getDonationByToken(tokenHash: string): Promise<Donation | null> {
    const t = schema.donations;
    const [row] = await this.run((db) => db.select().from(t).where(eq(t.tokenHash, tokenHash)).limit(1));
    return row ?? null;
  }

  async getDonationByReceipt(receiptCode: string): Promise<Donation | null> {
    const t = schema.donations;
    const [row] = await this.run((db) => db.select().from(t).where(eq(t.receiptCode, receiptCode)).limit(1));
    return row ?? null;
  }

  async updateDonation(appId: string, id: number, patch: DonationPatch): Promise<void> {
    const t = schema.donations;
    if (Object.keys(patch).length === 0) return;
    await this.run((db) => db.update(t).set(patch).where(and(eq(t.appId, appId), eq(t.id, id))));
  }

  async payDonation(appId: string, id: number, paymentId: string, now: Date, options: { count?: boolean } = {}): Promise<boolean> {
    const d = schema.donations;
    const c = schema.campaigns;
    return this.run((db) =>
      db.transaction(async (tx) => {
        const [result] = await tx
          .update(d)
          .set({ status: "paid", paymentId, paidAt: now, updatedAt: now })
          .where(and(eq(d.appId, appId), eq(d.id, id), eq(d.status, "pending")));
        if (result.affectedRows !== 1) return false;
        const [donation] = await tx.select().from(d).where(eq(d.id, id)).limit(1);
        if (!donation || donation.campaignId === null || options.count === false) return true;
        // The donor counts once per campaign: unless an earlier paid donation has the same email.
        const [earlier] =
          donation.donorEmail === null
            ? [{ n: 0 }]
            : await tx
                .select({ n: count() })
                .from(d)
                .where(
                  and(
                    eq(d.appId, appId),
                    eq(d.campaignId, donation.campaignId),
                    eq(d.status, "paid"),
                    eq(d.donorEmail, donation.donorEmail),
                    not(eq(d.id, id)),
                  ),
                );
        await tx
          .update(c)
          .set({
            raisedCents: sql`${c.raisedCents} + ${donation.amountCents}`,
            ...((earlier?.n ?? 0) === 0 ? { donorCount: sql`${c.donorCount} + 1` } : {}),
          })
          .where(and(eq(c.appId, appId), eq(c.id, donation.campaignId)));
        return true;
      }),
    );
  }

  async listDonations(input: {
    appId: string;
    campaignId?: number;
    userId?: number;
    statuses?: DonationStatus[];
    paidFrom?: Date;
    paidBefore?: Date;
    offset: number;
    limit: number;
  }): Promise<{ items: Donation[]; total: number }> {
    const t = schema.donations;
    const where = and(
      eq(t.appId, input.appId),
      input.campaignId !== undefined ? eq(t.campaignId, input.campaignId) : undefined,
      input.userId !== undefined ? eq(t.userId, input.userId) : undefined,
      input.statuses ? inArray(t.status, input.statuses) : undefined,
      input.paidFrom ? gte(t.paidAt, input.paidFrom) : undefined,
      input.paidBefore ? lt(t.paidAt, input.paidBefore) : undefined,
    );
    return this.page(
      input,
      (db) =>
        db
          .select()
          .from(t)
          .where(where)
          .orderBy(desc(sql`coalesce(${t.paidAt}, ${t.createdAt})`), desc(t.id))
          .limit(input.limit)
          .offset(input.offset),
      (db) => db.select({ n: count() }).from(t).where(where),
    );
  }

  async listCampaignDonorUserIds(appId: string, campaignId: number): Promise<number[]> {
    const t = schema.donations;
    const rows = await this.run((db) =>
      db
        .selectDistinct({ userId: t.userId })
        .from(t)
        .where(and(eq(t.appId, appId), eq(t.campaignId, campaignId), eq(t.status, "paid"), isNotNull(t.userId)))
        .orderBy(asc(t.userId)),
    );
    return rows.map((r) => r.userId).filter((id): id is number => id !== null);
  }

  async getDonationSettings(appId: string): Promise<DonationSettings | null> {
    const t = schema.donationSettings;
    const [row] = await this.run((db) => db.select().from(t).where(eq(t.appId, appId)).limit(1));
    return row?.settings ?? null;
  }

  async saveDonationSettings(appId: string, settings: DonationSettings, now: Date): Promise<void> {
    await this.run((db) =>
      db
        .insert(schema.donationSettings)
        .values({ appId, settings, updatedAt: now })
        .onDuplicateKeyUpdate({ set: { settings, updatedAt: now } }),
    );
  }

  // 104 Delivery and courier companies

  async getDeliverySettings(appId: string): Promise<DeliverySettings | null> {
    const t = schema.deliverySettings;
    const [row] = await this.run((db) => db.select().from(t).where(eq(t.appId, appId)).limit(1));
    return row?.settings ?? null;
  }

  async listDeliverySettings(appIds: readonly string[]): Promise<Map<string, DeliverySettings>> {
    if (!appIds.length) return new Map();
    const t = schema.deliverySettings;
    const rows = await this.run((db) => db.select({ appId: t.appId, settings: t.settings }).from(t).where(inArray(t.appId, [...appIds])));
    return new Map(rows.map((row) => [row.appId, row.settings]));
  }

  async saveDeliverySettings(appId: string, settings: DeliverySettings, now: Date): Promise<void> {
    await this.run((db) =>
      db
        .insert(schema.deliverySettings)
        .values({ appId, settings, updatedAt: now })
        .onDuplicateKeyUpdate({ set: { settings, updatedAt: now } }),
    );
  }

  async listDeliveryServices(appId: string): Promise<DeliveryService[]> {
    const t = schema.deliveryServices;
    return this.run((db) => db.select().from(t).where(eq(t.appId, appId)).orderBy(asc(t.position), asc(t.id)));
  }

  async getDeliveryService(appId: string, id: number): Promise<DeliveryService | null> {
    const t = schema.deliveryServices;
    const [row] = await this.run((db) => db.select().from(t).where(and(eq(t.appId, appId), eq(t.id, id))).limit(1));
    return row ?? null;
  }

  async createDeliveryService(input: DeliveryServiceInput, now: Date): Promise<DeliveryService> {
    const values = { ...input, createdAt: now, updatedAt: now };
    const [result] = await this.run((db) => db.insert(schema.deliveryServices).values(values));
    return { id: Number(result.insertId), ...values };
  }

  async updateDeliveryService(appId: string, id: number, patch: Partial<DeliveryServiceInput>, now: Date): Promise<void> {
    const { appId: _ignored, ...rest } = patch;
    void _ignored;
    const t = schema.deliveryServices;
    await this.run((db) => db.update(t).set({ ...rest, updatedAt: now }).where(and(eq(t.appId, appId), eq(t.id, id))));
  }

  async deleteDeliveryService(appId: string, id: number): Promise<void> {
    const t = schema.deliveryServices;
    // Shipments keep its name; their service_id is set to null by the foreign key.
    await this.run((db) => db.delete(t).where(and(eq(t.appId, appId), eq(t.id, id))));
  }

  // 105.3 Academies with many teachers

  async listTeachers(appId: string, filter: { statuses?: TeacherStatus[] } = {}): Promise<Teacher[]> {
    const t = schema.teachers;
    if (filter.statuses && filter.statuses.length === 0) return [];
    return this.run((db) =>
      db
        .select()
        .from(t)
        .where(and(eq(t.appId, appId), filter.statuses ? inArray(t.status, filter.statuses) : undefined))
        .orderBy(desc(t.featured), asc(t.name), asc(t.id)),
    );
  }

  async getTeacher(appId: string, id: number): Promise<Teacher | null> {
    const t = schema.teachers;
    const [row] = await this.run((db) => db.select().from(t).where(and(eq(t.appId, appId), eq(t.id, id))).limit(1));
    return row ?? null;
  }

  async findTeacher(appId: string, who: { phone: string | null; email: string | null }): Promise<Teacher | null> {
    const t = schema.teachers;
    const match = who.phone ? eq(t.phone, who.phone) : who.email ? eq(t.email, who.email.toLowerCase()) : null;
    if (!match) return null;
    const [row] = await this.run((db) => db.select().from(t).where(and(eq(t.appId, appId), match)).limit(1));
    return row ?? null;
  }

  async findTeacherByUser(appId: string, userId: number): Promise<Teacher | null> {
    const t = schema.teachers;
    const [row] = await this.run((db) => db.select().from(t).where(and(eq(t.appId, appId), eq(t.userId, userId))).limit(1));
    return row ?? null;
  }

  async createTeacher(input: TeacherInput, now: Date): Promise<{ ok: true; teacher: Teacher } | { ok: false; reason: "duplicate" }> {
    const values = { ...input, note: null, createdAt: now, updatedAt: now };
    try {
      const [result] = await this.run((db) => db.insert(schema.teachers).values(values));
      return { ok: true, teacher: { id: Number(result.insertId), ...values } };
    } catch (error) {
      if (errorCode(error) === "ER_DUP_ENTRY") return { ok: false, reason: "duplicate" };
      throw error;
    }
  }

  async updateTeacher(appId: string, id: number, patch: TeacherPatch, now: Date): Promise<{ ok: boolean; reason?: "duplicate" }> {
    const t = schema.teachers;
    try {
      const [result] = await this.run((db) => db.update(t).set({ ...patch, updatedAt: now }).where(and(eq(t.appId, appId), eq(t.id, id))));
      return { ok: result.affectedRows === 1 };
    } catch (error) {
      if (errorCode(error) === "ER_DUP_ENTRY") return { ok: false, reason: "duplicate" };
      throw error;
    }
  }

  // 105.4 Schools

  async getSchoolSettings(appId: string): Promise<SchoolSettings | null> {
    const t = schema.schoolSettings;
    const [row] = await this.run((db) => db.select().from(t).where(eq(t.appId, appId)).limit(1));
    return row?.settings ?? null;
  }

  async saveSchoolSettings(appId: string, settings: SchoolSettings, now: Date): Promise<void> {
    await this.run((db) =>
      db
        .insert(schema.schoolSettings)
        .values({ appId, settings, updatedAt: now })
        .onDuplicateKeyUpdate({ set: { settings, updatedAt: now } }),
    );
  }

  async listSchoolClasses(appId: string): Promise<SchoolClass[]> {
    const t = schema.schoolClasses;
    return this.run((db) => db.select().from(t).where(eq(t.appId, appId)).orderBy(asc(t.position), asc(t.id)));
  }

  async saveSchoolClass(input: Pick<SchoolClass, "appId" | "name" | "grade" | "homeroomTeacherId"> & { id: number | null }, now: Date): Promise<SchoolClass | null> {
    const t = schema.schoolClasses;
    const fields = { name: input.name, grade: input.grade, homeroomTeacherId: input.homeroomTeacherId };
    if (input.id === null) {
      const [top] = await this.run((db) => db.select({ n: sql<number>`coalesce(max(${t.position}), 0)` }).from(t).where(eq(t.appId, input.appId)));
      const values = { appId: input.appId, ...fields, position: Number(top?.n ?? 0) + 1, createdAt: now, updatedAt: now };
      const [result] = await this.run((db) => db.insert(t).values(values));
      return { id: Number(result.insertId), ...values };
    }
    const id = input.id;
    const [result] = await this.run((db) => db.update(t).set({ ...fields, updatedAt: now }).where(and(eq(t.appId, input.appId), eq(t.id, id))));
    if (result.affectedRows !== 1) return null;
    const [row] = await this.run((db) => db.select().from(t).where(eq(t.id, id)).limit(1));
    return row ?? null;
  }

  async deleteSchoolClass(appId: string, id: number): Promise<void> {
    // Its timetable, homework and assessments go by the foreign keys; its students stay without a class.
    const t = schema.schoolClasses;
    await this.run((db) => db.delete(t).where(and(eq(t.appId, appId), eq(t.id, id))));
  }

  async listSchoolSubjects(appId: string): Promise<SchoolSubject[]> {
    const t = schema.schoolSubjects;
    return this.run((db) => db.select().from(t).where(eq(t.appId, appId)).orderBy(asc(t.name), asc(t.id)));
  }

  async saveSchoolSubject(input: { appId: string; id: number | null; name: string }, now: Date): Promise<{ ok: true; subject: SchoolSubject } | { ok: false; reason: "duplicate" | "not_found" }> {
    const t = schema.schoolSubjects;
    try {
      if (input.id === null) {
        const values = { appId: input.appId, name: input.name, createdAt: now };
        const [result] = await this.run((db) => db.insert(t).values(values));
        return { ok: true, subject: { id: Number(result.insertId), ...values } };
      }
      const id = input.id;
      const [result] = await this.run((db) => db.update(t).set({ name: input.name }).where(and(eq(t.appId, input.appId), eq(t.id, id))));
      if (result.affectedRows !== 1) {
        const [row] = await this.run((db) => db.select().from(t).where(and(eq(t.appId, input.appId), eq(t.id, id))).limit(1));
        return row ? { ok: true, subject: row } : { ok: false, reason: "not_found" };
      }
      const [row] = await this.run((db) => db.select().from(t).where(eq(t.id, id)).limit(1));
      return row ? { ok: true, subject: row } : { ok: false, reason: "not_found" };
    } catch (error) {
      if (errorCode(error) === "ER_DUP_ENTRY") return { ok: false, reason: "duplicate" };
      throw error;
    }
  }

  async deleteSchoolSubject(appId: string, id: number): Promise<void> {
    const t = schema.schoolSubjects;
    await this.run((db) => db.delete(t).where(and(eq(t.appId, appId), eq(t.id, id))));
  }

  async listSchoolPeople(appId: string, filter: { role?: SchoolRole; classId?: number; ids?: number[] } = {}): Promise<SchoolPerson[]> {
    const t = schema.schoolPeople;
    if (filter.ids && filter.ids.length === 0) return [];
    return this.run((db) =>
      db
        .select()
        .from(t)
        .where(
          and(
            eq(t.appId, appId),
            filter.role ? eq(t.role, filter.role) : undefined,
            filter.classId !== undefined ? eq(t.classId, filter.classId) : undefined,
            filter.ids ? inArray(t.id, filter.ids) : undefined,
          ),
        )
        .orderBy(asc(t.name), asc(t.id)),
    );
  }

  async getSchoolPerson(appId: string, id: number): Promise<SchoolPerson | null> {
    const t = schema.schoolPeople;
    const [row] = await this.run((db) => db.select().from(t).where(and(eq(t.appId, appId), eq(t.id, id))).limit(1));
    return row ?? null;
  }

  async findSchoolPeople(appId: string, who: { phone: string | null; email: string | null }): Promise<SchoolPerson[]> {
    const t = schema.schoolPeople;
    const match = who.phone ? eq(t.phone, who.phone) : who.email ? eq(t.email, who.email.toLowerCase()) : null;
    if (!match) return [];
    return this.run((db) => db.select().from(t).where(and(eq(t.appId, appId), match)).orderBy(asc(t.id)));
  }

  async createSchoolPerson(input: SchoolPersonInput, now: Date): Promise<{ ok: true; person: SchoolPerson } | { ok: false; reason: "duplicate" }> {
    const values = { ...input, userId: null, createdAt: now, updatedAt: now };
    try {
      const [result] = await this.run((db) => db.insert(schema.schoolPeople).values(values));
      return { ok: true, person: { id: Number(result.insertId), ...values } };
    } catch (error) {
      if (errorCode(error) === "ER_DUP_ENTRY") return { ok: false, reason: "duplicate" };
      throw error;
    }
  }

  async updateSchoolPerson(appId: string, id: number, patch: SchoolPersonPatch, now: Date): Promise<{ ok: boolean; reason?: "duplicate" }> {
    const t = schema.schoolPeople;
    try {
      const [result] = await this.run((db) => db.update(t).set({ ...patch, updatedAt: now }).where(and(eq(t.appId, appId), eq(t.id, id))));
      return { ok: result.affectedRows === 1 };
    } catch (error) {
      if (errorCode(error) === "ER_DUP_ENTRY") return { ok: false, reason: "duplicate" };
      throw error;
    }
  }

  async deleteSchoolPerson(appId: string, id: number): Promise<void> {
    // Their family links, marks, submissions, scores and fees go by the foreign keys.
    const t = schema.schoolPeople;
    await this.run((db) => db.delete(t).where(and(eq(t.appId, appId), eq(t.id, id))));
  }

  async listSchoolFamily(appId: string, filter: { parentId?: number; studentId?: number }): Promise<SchoolFamilyLink[]> {
    const t = schema.schoolFamily;
    return this.run((db) =>
      db
        .select()
        .from(t)
        .where(
          and(eq(t.appId, appId), filter.parentId !== undefined ? eq(t.parentId, filter.parentId) : undefined, filter.studentId !== undefined ? eq(t.studentId, filter.studentId) : undefined),
        ),
    );
  }

  async setSchoolChildren(appId: string, parentId: number, studentIds: number[]): Promise<void> {
    const t = schema.schoolFamily;
    const p = schema.schoolPeople;
    const ids = [...new Set(studentIds)];
    await this.run((db) =>
      db.transaction(async (tx) => {
        await tx.delete(t).where(and(eq(t.appId, appId), eq(t.parentId, parentId)));
        if (ids.length === 0) return;
        const students = await tx
          .select({ id: p.id })
          .from(p)
          .where(and(eq(p.appId, appId), eq(p.role, "student"), inArray(p.id, ids)));
        if (students.length > 0) await tx.insert(t).values(students.map((s) => ({ appId, parentId, studentId: s.id })));
      }),
    );
  }

  async listSchoolPeriods(appId: string, filter: { classId?: number; teacherId?: number } = {}): Promise<SchoolPeriod[]> {
    const t = schema.schoolPeriods;
    return this.run((db) =>
      db
        .select()
        .from(t)
        .where(and(eq(t.appId, appId), filter.classId !== undefined ? eq(t.classId, filter.classId) : undefined, filter.teacherId !== undefined ? eq(t.teacherId, filter.teacherId) : undefined))
        .orderBy(asc(t.weekday), asc(t.startMinute), asc(t.id)),
    );
  }

  async saveSchoolPeriod(input: Omit<SchoolPeriod, "id"> & { id: number | null }): Promise<SchoolPeriod | null> {
    const t = schema.schoolPeriods;
    const { id, ...values } = input;
    if (id === null) {
      const [result] = await this.run((db) => db.insert(t).values(values));
      return { id: Number(result.insertId), ...values };
    }
    const [found] = await this.run((db) => db.select({ id: t.id }).from(t).where(and(eq(t.appId, input.appId), eq(t.id, id))).limit(1));
    if (!found) return null;
    await this.run((db) => db.update(t).set(values).where(eq(t.id, id)));
    return { id, ...values };
  }

  async deleteSchoolPeriod(appId: string, id: number): Promise<void> {
    const t = schema.schoolPeriods;
    await this.run((db) => db.delete(t).where(and(eq(t.appId, appId), eq(t.id, id))));
  }

  async listSchoolAttendance(appId: string, filter: { classId?: number; studentId?: number; from?: string; to?: string }): Promise<SchoolAttendance[]> {
    const t = schema.schoolAttendance;
    return this.run((db) =>
      db
        .select()
        .from(t)
        .where(
          and(
            eq(t.appId, appId),
            filter.classId !== undefined ? eq(t.classId, filter.classId) : undefined,
            filter.studentId !== undefined ? eq(t.studentId, filter.studentId) : undefined,
            filter.from ? gte(t.date, filter.from) : undefined,
            filter.to ? lte(t.date, filter.to) : undefined,
          ),
        )
        .orderBy(desc(t.date), asc(t.studentId)),
    );
  }

  async saveSchoolAttendance(rows: SchoolAttendance[]): Promise<void> {
    if (rows.length === 0) return;
    const t = schema.schoolAttendance;
    await this.run((db) =>
      db
        .insert(t)
        .values(rows)
        .onDuplicateKeyUpdate({
          set: { classId: sql`values(${t.classId})`, status: sql`values(${t.status})`, note: sql`values(${t.note})`, takenBy: sql`values(${t.takenBy})`, updatedAt: sql`values(${t.updatedAt})` },
        }),
    );
  }

  async listSchoolHomework(appId: string, filter: { classId?: number; classIds?: number[]; teacherId?: number } = {}): Promise<SchoolHomework[]> {
    const t = schema.schoolHomework;
    if (filter.classIds && filter.classIds.length === 0) return [];
    return this.run((db) =>
      db
        .select()
        .from(t)
        .where(
          and(
            eq(t.appId, appId),
            filter.classId !== undefined ? eq(t.classId, filter.classId) : undefined,
            filter.classIds ? inArray(t.classId, filter.classIds) : undefined,
            filter.teacherId !== undefined ? eq(t.teacherId, filter.teacherId) : undefined,
          ),
        )
        .orderBy(desc(t.createdAt), desc(t.id)),
    );
  }

  async getSchoolHomework(appId: string, id: number): Promise<SchoolHomework | null> {
    const t = schema.schoolHomework;
    const [row] = await this.run((db) => db.select().from(t).where(and(eq(t.appId, appId), eq(t.id, id))).limit(1));
    return row ?? null;
  }

  async createSchoolHomework(input: Omit<SchoolHomework, "id">): Promise<SchoolHomework> {
    const [result] = await this.run((db) => db.insert(schema.schoolHomework).values(input));
    return { id: Number(result.insertId), ...input };
  }

  async deleteSchoolHomework(appId: string, id: number): Promise<void> {
    const t = schema.schoolHomework;
    await this.run((db) => db.delete(t).where(and(eq(t.appId, appId), eq(t.id, id))));
  }

  async listSchoolSubmissions(appId: string, filter: { homeworkId?: number; studentId?: number; homeworkIds?: number[] }): Promise<SchoolSubmission[]> {
    const t = schema.schoolSubmissions;
    if (filter.homeworkIds && filter.homeworkIds.length === 0) return [];
    return this.run((db) =>
      db
        .select()
        .from(t)
        .where(
          and(
            eq(t.appId, appId),
            filter.homeworkId !== undefined ? eq(t.homeworkId, filter.homeworkId) : undefined,
            filter.studentId !== undefined ? eq(t.studentId, filter.studentId) : undefined,
            filter.homeworkIds ? inArray(t.homeworkId, filter.homeworkIds) : undefined,
          ),
        ),
    );
  }

  async saveSchoolSubmission(submission: SchoolSubmission): Promise<void> {
    const t = schema.schoolSubmissions;
    const { appId: _appId, homeworkId: _homeworkId, studentId: _studentId, ...set } = submission;
    await this.run((db) => db.insert(t).values(submission).onDuplicateKeyUpdate({ set }));
  }

  async listSchoolAssessments(appId: string, filter: { classId?: number; classIds?: number[]; teacherId?: number } = {}): Promise<SchoolAssessment[]> {
    const t = schema.schoolAssessments;
    if (filter.classIds && filter.classIds.length === 0) return [];
    return this.run((db) =>
      db
        .select()
        .from(t)
        .where(
          and(
            eq(t.appId, appId),
            filter.classId !== undefined ? eq(t.classId, filter.classId) : undefined,
            filter.classIds ? inArray(t.classId, filter.classIds) : undefined,
            filter.teacherId !== undefined ? eq(t.teacherId, filter.teacherId) : undefined,
          ),
        )
        .orderBy(desc(t.date), desc(t.id)),
    );
  }

  async getSchoolAssessment(appId: string, id: number): Promise<SchoolAssessment | null> {
    const t = schema.schoolAssessments;
    const [row] = await this.run((db) => db.select().from(t).where(and(eq(t.appId, appId), eq(t.id, id))).limit(1));
    return row ?? null;
  }

  async createSchoolAssessment(input: Omit<SchoolAssessment, "id">): Promise<SchoolAssessment> {
    const [result] = await this.run((db) => db.insert(schema.schoolAssessments).values(input));
    return { id: Number(result.insertId), ...input };
  }

  async deleteSchoolAssessment(appId: string, id: number): Promise<void> {
    const t = schema.schoolAssessments;
    await this.run((db) => db.delete(t).where(and(eq(t.appId, appId), eq(t.id, id))));
  }

  async listSchoolScores(appId: string, filter: { assessmentId?: number; studentId?: number }): Promise<SchoolScore[]> {
    const t = schema.schoolScores;
    return this.run((db) =>
      db
        .select()
        .from(t)
        .where(
          and(eq(t.appId, appId), filter.assessmentId !== undefined ? eq(t.assessmentId, filter.assessmentId) : undefined, filter.studentId !== undefined ? eq(t.studentId, filter.studentId) : undefined),
        ),
    );
  }

  async saveSchoolScores(appId: string, assessmentId: number, rows: { studentId: number; score: number | null; note: string | null }[], now: Date): Promise<void> {
    const t = schema.schoolScores;
    const cleared = rows.filter((r) => r.score === null).map((r) => r.studentId);
    const kept = rows.filter((r) => r.score !== null).map((r) => ({ appId, assessmentId, studentId: r.studentId, score: r.score!, note: r.note, updatedAt: now }));
    if (cleared.length > 0) await this.run((db) => db.delete(t).where(and(eq(t.appId, appId), eq(t.assessmentId, assessmentId), inArray(t.studentId, cleared))));
    if (kept.length > 0) {
      await this.run((db) =>
        db
          .insert(t)
          .values(kept)
          .onDuplicateKeyUpdate({ set: { score: sql`values(${t.score})`, note: sql`values(${t.note})`, updatedAt: sql`values(${t.updatedAt})` } }),
      );
    }
  }

  async listSchoolAnnouncements(appId: string, filter: { offset?: number; limit?: number } = {}): Promise<SchoolAnnouncement[]> {
    const t = schema.schoolAnnouncements;
    return this.run((db) => {
      const query = db.select().from(t).where(eq(t.appId, appId)).orderBy(desc(t.createdAt), desc(t.id));
      return filter.limit === undefined ? query.offset(filter.offset ?? 0) : query.limit(filter.limit).offset(filter.offset ?? 0);
    });
  }

  async createSchoolAnnouncement(input: Omit<SchoolAnnouncement, "id">): Promise<SchoolAnnouncement> {
    const [result] = await this.run((db) => db.insert(schema.schoolAnnouncements).values(input));
    return { id: Number(result.insertId), ...input };
  }

  async deleteSchoolAnnouncement(appId: string, id: number): Promise<void> {
    const t = schema.schoolAnnouncements;
    await this.run((db) => db.delete(t).where(and(eq(t.appId, appId), eq(t.id, id))));
  }

  async listSchoolFees(appId: string, filter: { studentId?: number; status?: SchoolFee["status"] } = {}): Promise<SchoolFee[]> {
    const t = schema.schoolFees;
    return this.run((db) =>
      db
        .select()
        .from(t)
        .where(and(eq(t.appId, appId), filter.studentId !== undefined ? eq(t.studentId, filter.studentId) : undefined, filter.status ? eq(t.status, filter.status) : undefined))
        .orderBy(desc(t.createdAt), desc(t.id)),
    );
  }

  async getSchoolFee(appId: string, id: number): Promise<SchoolFee | null> {
    const t = schema.schoolFees;
    const [row] = await this.run((db) => db.select().from(t).where(and(eq(t.appId, appId), eq(t.id, id))).limit(1));
    return row ?? null;
  }

  async getSchoolFeeByReceipt(code: string): Promise<SchoolFee | null> {
    const t = schema.schoolFees;
    const [row] = await this.run((db) => db.select().from(t).where(eq(t.receiptCode, code)).limit(1));
    return row ?? null;
  }

  async createSchoolFee(input: Omit<SchoolFee, "id">): Promise<SchoolFee> {
    const [result] = await this.run((db) => db.insert(schema.schoolFees).values(input));
    return { id: Number(result.insertId), ...input };
  }

  async updateSchoolFee(
    appId: string,
    id: number,
    patch: Partial<Pick<SchoolFee, "title" | "amountCents" | "dueOn" | "status" | "paidAt" | "paidBy" | "orderId" | "receiptCode" | "updatedAt">>,
    expect: { statuses?: SchoolFee["status"][] } = {},
  ): Promise<boolean> {
    const t = schema.schoolFees;
    const [result] = await this.run((db) =>
      db
        .update(t)
        .set(patch)
        .where(and(eq(t.appId, appId), eq(t.id, id), expect.statuses ? inArray(t.status, expect.statuses) : undefined)),
    );
    return result.affectedRows === 1;
  }

  async deleteSchoolFee(appId: string, id: number): Promise<void> {
    const t = schema.schoolFees;
    await this.run((db) => db.delete(t).where(and(eq(t.appId, appId), eq(t.id, id))));
  }

  // 113.5 The syllabus, each class's progress, and the teachers' reports

  async listSchoolSyllabusUnits(appId: string, filter: { subjectId?: number; grade?: string } = {}): Promise<SchoolSyllabusUnit[]> {
    const t = schema.schoolSyllabusUnits;
    return this.run((db) =>
      db
        .select()
        .from(t)
        .where(and(eq(t.appId, appId), filter.subjectId !== undefined ? eq(t.subjectId, filter.subjectId) : undefined, filter.grade !== undefined ? eq(t.grade, filter.grade) : undefined))
        .orderBy(asc(t.position), asc(t.id)),
    );
  }

  async saveSchoolSyllabusUnit(input: Pick<SchoolSyllabusUnit, "appId" | "subjectId" | "grade" | "title"> & { id: number | null; position?: number }, now: Date): Promise<SchoolSyllabusUnit | null> {
    const t = schema.schoolSyllabusUnits;
    const subjects = schema.schoolSubjects;
    const [subject] = await this.run((db) => db.select({ id: subjects.id }).from(subjects).where(and(eq(subjects.appId, input.appId), eq(subjects.id, input.subjectId))).limit(1));
    if (!subject) return null;
    const fields = { subjectId: input.subjectId, grade: input.grade, title: input.title };
    if (input.id === null) {
      let position = input.position;
      if (position === undefined) {
        const [top] = await this.run((db) =>
          db
            .select({ n: sql<number>`coalesce(max(${t.position}), 0)` })
            .from(t)
            .where(and(eq(t.appId, input.appId), eq(t.subjectId, input.subjectId), eq(t.grade, input.grade))),
        );
        position = Number(top?.n ?? 0) + 1;
      }
      const values = { appId: input.appId, ...fields, position, createdAt: now, updatedAt: now };
      const [result] = await this.run((db) => db.insert(t).values(values));
      return { id: Number(result.insertId), ...values };
    }
    const id = input.id;
    const [found] = await this.run((db) => db.select().from(t).where(and(eq(t.appId, input.appId), eq(t.id, id))).limit(1));
    if (!found) return null;
    const next = { ...found, ...fields, position: input.position ?? found.position, updatedAt: now };
    await this.run((db) => db.update(t).set({ ...fields, position: next.position, updatedAt: now }).where(and(eq(t.appId, input.appId), eq(t.id, id))));
    return next;
  }

  async deleteSchoolSyllabusUnit(appId: string, id: number): Promise<void> {
    // Its topics and their progress go by the foreign keys.
    const t = schema.schoolSyllabusUnits;
    await this.run((db) => db.delete(t).where(and(eq(t.appId, appId), eq(t.id, id))));
  }

  async listSchoolSyllabusTopics(appId: string, filter: { unitIds?: number[]; ids?: number[] } = {}): Promise<SchoolSyllabusTopic[]> {
    const t = schema.schoolSyllabusTopics;
    if ((filter.unitIds && filter.unitIds.length === 0) || (filter.ids && filter.ids.length === 0)) return [];
    return this.run((db) =>
      db
        .select()
        .from(t)
        .where(and(eq(t.appId, appId), filter.unitIds ? inArray(t.unitId, filter.unitIds) : undefined, filter.ids ? inArray(t.id, filter.ids) : undefined))
        .orderBy(asc(t.unitId), asc(t.position), asc(t.id)),
    );
  }

  async saveSchoolSyllabusTopic(input: Pick<SchoolSyllabusTopic, "appId" | "unitId" | "title" | "startsOn" | "endsOn"> & { id: number | null; position?: number }, now: Date): Promise<SchoolSyllabusTopic | null> {
    const t = schema.schoolSyllabusTopics;
    const units = schema.schoolSyllabusUnits;
    const [unit] = await this.run((db) => db.select({ id: units.id }).from(units).where(and(eq(units.appId, input.appId), eq(units.id, input.unitId))).limit(1));
    if (!unit) return null;
    const fields = { unitId: input.unitId, title: input.title, startsOn: input.startsOn, endsOn: input.endsOn };
    if (input.id === null) {
      let position = input.position;
      if (position === undefined) {
        const [top] = await this.run((db) => db.select({ n: sql<number>`coalesce(max(${t.position}), 0)` }).from(t).where(eq(t.unitId, input.unitId)));
        position = Number(top?.n ?? 0) + 1;
      }
      const values = { appId: input.appId, ...fields, position, createdAt: now, updatedAt: now };
      const [result] = await this.run((db) => db.insert(t).values(values));
      return { id: Number(result.insertId), ...values };
    }
    const id = input.id;
    const [found] = await this.run((db) => db.select().from(t).where(and(eq(t.appId, input.appId), eq(t.id, id))).limit(1));
    if (!found) return null;
    const next = { ...found, ...fields, position: input.position ?? found.position, updatedAt: now };
    await this.run((db) => db.update(t).set({ ...fields, position: next.position, updatedAt: now }).where(and(eq(t.appId, input.appId), eq(t.id, id))));
    return next;
  }

  async deleteSchoolSyllabusTopic(appId: string, id: number): Promise<void> {
    const t = schema.schoolSyllabusTopics;
    await this.run((db) => db.delete(t).where(and(eq(t.appId, appId), eq(t.id, id))));
  }

  async listSchoolTopicProgress(appId: string, filter: { classId?: number; topicIds?: number[] } = {}): Promise<SchoolTopicProgress[]> {
    const t = schema.schoolTopicProgress;
    if (filter.topicIds && filter.topicIds.length === 0) return [];
    return this.run((db) =>
      db
        .select()
        .from(t)
        .where(and(eq(t.appId, appId), filter.classId !== undefined ? eq(t.classId, filter.classId) : undefined, filter.topicIds ? inArray(t.topicId, filter.topicIds) : undefined)),
    );
  }

  async saveSchoolTopicProgress(row: SchoolTopicProgress): Promise<void> {
    const t = schema.schoolTopicProgress;
    await this.run((db) => db.insert(t).values(row).onDuplicateKeyUpdate({ set: { coveredOn: row.coveredOn, note: row.note, teacherId: row.teacherId, updatedAt: row.updatedAt } }));
  }

  async deleteSchoolTopicProgress(appId: string, classId: number, topicId: number): Promise<void> {
    const t = schema.schoolTopicProgress;
    await this.run((db) => db.delete(t).where(and(eq(t.appId, appId), eq(t.classId, classId), eq(t.topicId, topicId))));
  }

  async listSchoolReportTemplates(appId: string): Promise<SchoolReportTemplate[]> {
    const t = schema.schoolReportTemplates;
    return this.run((db) => db.select().from(t).where(eq(t.appId, appId)).orderBy(asc(t.kind), asc(t.name), asc(t.id)));
  }

  async getSchoolReportTemplate(appId: string, id: number): Promise<SchoolReportTemplate | null> {
    const t = schema.schoolReportTemplates;
    const [row] = await this.run((db) => db.select().from(t).where(and(eq(t.appId, appId), eq(t.id, id))).limit(1));
    return row ?? null;
  }

  async saveSchoolReportTemplate(input: Pick<SchoolReportTemplate, "appId" | "kind" | "name" | "fields"> & { id: number | null }, now: Date): Promise<SchoolReportTemplate | null> {
    const t = schema.schoolReportTemplates;
    const fields = { kind: input.kind, name: input.name, fields: input.fields };
    if (input.id === null) {
      const values = { appId: input.appId, ...fields, createdAt: now, updatedAt: now };
      const [result] = await this.run((db) => db.insert(t).values(values));
      return { id: Number(result.insertId), ...values };
    }
    const id = input.id;
    const found = await this.getSchoolReportTemplate(input.appId, id);
    if (!found) return null;
    await this.run((db) => db.update(t).set({ ...fields, updatedAt: now }).where(and(eq(t.appId, input.appId), eq(t.id, id))));
    return { ...found, ...fields, updatedAt: now };
  }

  async deleteSchoolReportTemplate(appId: string, id: number): Promise<void> {
    // Its reports keep its name and fields; their template_id goes by the foreign key.
    const t = schema.schoolReportTemplates;
    await this.run((db) => db.delete(t).where(and(eq(t.appId, appId), eq(t.id, id))));
  }

  async listSchoolReports(appId: string, filter: { teacherId?: number; studentId?: number; classId?: number; statuses?: SchoolReportStatus[] } = {}): Promise<SchoolReport[]> {
    const t = schema.schoolReports;
    if (filter.statuses && filter.statuses.length === 0) return [];
    return this.run((db) =>
      db
        .select()
        .from(t)
        .where(
          and(
            eq(t.appId, appId),
            filter.teacherId !== undefined ? eq(t.teacherId, filter.teacherId) : undefined,
            filter.studentId !== undefined ? eq(t.studentId, filter.studentId) : undefined,
            filter.classId !== undefined ? eq(t.classId, filter.classId) : undefined,
            filter.statuses ? inArray(t.status, filter.statuses) : undefined,
          ),
        )
        .orderBy(desc(t.updatedAt), desc(t.id)),
    );
  }

  async getSchoolReport(appId: string, id: number): Promise<SchoolReport | null> {
    const t = schema.schoolReports;
    const [row] = await this.run((db) => db.select().from(t).where(and(eq(t.appId, appId), eq(t.id, id))).limit(1));
    return row ?? null;
  }

  async createSchoolReport(input: Omit<SchoolReport, "id">): Promise<SchoolReport> {
    const [result] = await this.run((db) => db.insert(schema.schoolReports).values(input));
    return { id: Number(result.insertId), ...input };
  }

  async updateSchoolReport(
    appId: string,
    id: number,
    patch: Partial<Pick<SchoolReport, "answers" | "subjectId" | "periodFrom" | "periodTo" | "status" | "comments" | "sentAt" | "readAt" | "reviewedAt" | "sharedAt" | "updatedAt">>,
    expect: { statuses?: SchoolReportStatus[] } = {},
  ): Promise<boolean> {
    const t = schema.schoolReports;
    const [result] = await this.run((db) =>
      db
        .update(t)
        .set(patch)
        .where(and(eq(t.appId, appId), eq(t.id, id), expect.statuses ? inArray(t.status, expect.statuses) : undefined)),
    );
    return result.affectedRows === 1;
  }

  async deleteSchoolReport(appId: string, id: number): Promise<void> {
    const t = schema.schoolReports;
    await this.run((db) => db.delete(t).where(and(eq(t.appId, appId), eq(t.id, id))));
  }

  async listSchoolCheckins(appId: string, filter: { personId?: number; personIds?: number[]; date?: string; from?: string; to?: string }): Promise<SchoolCheckin[]> {
    const t = schema.schoolCheckins;
    if (filter.personIds && filter.personIds.length === 0) return [];
    return this.run((db) =>
      db
        .select()
        .from(t)
        .where(
          and(
            eq(t.appId, appId),
            filter.personId !== undefined ? eq(t.personId, filter.personId) : undefined,
            filter.personIds ? inArray(t.personId, filter.personIds) : undefined,
            filter.date ? eq(t.date, filter.date) : undefined,
            filter.from ? gte(t.date, filter.from) : undefined,
            filter.to ? lte(t.date, filter.to) : undefined,
          ),
        )
        .orderBy(desc(t.date), asc(t.personId)),
    );
  }

  async getSchoolCheckin(appId: string, personId: number, date: string): Promise<SchoolCheckin | null> {
    const t = schema.schoolCheckins;
    const [row] = await this.run((db) => db.select().from(t).where(and(eq(t.appId, appId), eq(t.personId, personId), eq(t.date, date))).limit(1));
    return row ?? null;
  }

  async saveSchoolCheckin(row: SchoolCheckin): Promise<void> {
    const t = schema.schoolCheckins;
    const p = schema.schoolPeople;
    // Only for a person of the same school.
    const [person] = await this.run((db) => db.select({ id: p.id }).from(p).where(and(eq(p.appId, row.appId), eq(p.id, row.personId))).limit(1));
    if (!person) return;
    const { appId: _app, personId: _person, date: _date, ...set } = row;
    await this.run((db) => db.insert(t).values(row).onDuplicateKeyUpdate({ set }));
  }

  async listSchoolLeave(appId: string, filter: { personId?: number; statuses?: SchoolLeave["status"][]; from?: string; to?: string } = {}): Promise<SchoolLeave[]> {
    const t = schema.schoolLeave;
    if (filter.statuses && filter.statuses.length === 0) return [];
    return this.run((db) =>
      db
        .select()
        .from(t)
        .where(
          and(
            eq(t.appId, appId),
            filter.personId !== undefined ? eq(t.personId, filter.personId) : undefined,
            filter.statuses ? inArray(t.status, filter.statuses) : undefined,
            filter.from ? gte(t.endsOn, filter.from) : undefined,
            filter.to ? lte(t.startsOn, filter.to) : undefined,
          ),
        )
        .orderBy(desc(t.createdAt), desc(t.id)),
    );
  }

  async getSchoolLeave(appId: string, id: number): Promise<SchoolLeave | null> {
    const t = schema.schoolLeave;
    const [row] = await this.run((db) => db.select().from(t).where(and(eq(t.appId, appId), eq(t.id, id))).limit(1));
    return row ?? null;
  }

  async createSchoolLeave(input: Omit<SchoolLeave, "id">): Promise<SchoolLeave> {
    const [result] = await this.run((db) => db.insert(schema.schoolLeave).values(input));
    return { id: Number(result.insertId), ...input };
  }

  async updateSchoolLeave(appId: string, id: number, patch: Partial<Pick<SchoolLeave, "status" | "answer" | "answeredBy" | "answeredAt" | "updatedAt">>, statuses: SchoolLeave["status"][]): Promise<boolean> {
    const t = schema.schoolLeave;
    const [result] = await this.run((db) => db.update(t).set(patch).where(and(eq(t.appId, appId), eq(t.id, id), inArray(t.status, statuses))));
    return result.affectedRows === 1;
  }

  // 113.4 The parent's area: permission slips, absence excuses and pick-up

  async listSchoolSlips(appId: string, filter: { from?: string; to?: string } = {}): Promise<SchoolSlip[]> {
    const t = schema.schoolSlips;
    return this.run((db) =>
      db
        .select()
        .from(t)
        .where(and(eq(t.appId, appId), filter.from ? gte(t.dueOn, filter.from) : undefined, filter.to ? lte(t.dueOn, filter.to) : undefined))
        .orderBy(desc(t.dueOn), desc(t.id)),
    );
  }

  async getSchoolSlip(appId: string, id: number): Promise<SchoolSlip | null> {
    const t = schema.schoolSlips;
    const [row] = await this.run((db) => db.select().from(t).where(and(eq(t.appId, appId), eq(t.id, id))).limit(1));
    return row ?? null;
  }

  async saveSchoolSlip(input: SchoolSlipInput & { id: number | null }, now: Date): Promise<SchoolSlip | null> {
    const t = schema.schoolSlips;
    const { id, ...fields } = input;
    if (id === null) {
      const values = { ...fields, remindedAt: null, createdAt: now, updatedAt: now };
      const [result] = await this.run((db) => db.insert(t).values(values));
      return { id: Number(result.insertId), ...values };
    }
    const found = await this.getSchoolSlip(input.appId, id);
    if (!found) return null;
    // A new due date: its reminder goes again.
    const remindedAt = found.dueOn !== fields.dueOn ? null : found.remindedAt;
    await this.run((db) => db.update(t).set({ ...fields, remindedAt, updatedAt: now }).where(and(eq(t.appId, input.appId), eq(t.id, id))));
    return { ...found, ...fields, remindedAt, updatedAt: now };
  }

  async deleteSchoolSlip(appId: string, id: number): Promise<void> {
    const t = schema.schoolSlips;
    await this.run((db) => db.delete(t).where(and(eq(t.appId, appId), eq(t.id, id))));
  }

  async markSchoolSlipReminded(appId: string, id: number, now: Date): Promise<boolean> {
    const t = schema.schoolSlips;
    const [result] = await this.run((db) =>
      db
        .update(t)
        .set({ remindedAt: now })
        .where(and(eq(t.appId, appId), eq(t.id, id), isNull(t.remindedAt))),
    );
    return result.affectedRows === 1;
  }

  async listSchoolSlipAnswers(appId: string, filter: { slipId?: number; slipIds?: number[]; studentIds?: number[] }): Promise<SchoolSlipAnswer[]> {
    const t = schema.schoolSlipAnswers;
    if ((filter.slipIds && filter.slipIds.length === 0) || (filter.studentIds && filter.studentIds.length === 0)) return [];
    return this.run((db) =>
      db
        .select()
        .from(t)
        .where(
          and(
            eq(t.appId, appId),
            filter.slipId !== undefined ? eq(t.slipId, filter.slipId) : undefined,
            filter.slipIds ? inArray(t.slipId, filter.slipIds) : undefined,
            filter.studentIds ? inArray(t.studentId, filter.studentIds) : undefined,
          ),
        )
        .orderBy(asc(t.slipId), asc(t.studentId)),
    );
  }

  async saveSchoolSlipAnswer(row: SchoolSlipAnswer): Promise<void> {
    const t = schema.schoolSlipAnswers;
    const slips = schema.schoolSlips;
    const p = schema.schoolPeople;
    // Only for a slip and a student of the same school.
    const [slip] = await this.run((db) => db.select({ id: slips.id }).from(slips).where(and(eq(slips.appId, row.appId), eq(slips.id, row.slipId))).limit(1));
    const [student] = await this.run((db) => db.select({ id: p.id }).from(p).where(and(eq(p.appId, row.appId), eq(p.id, row.studentId))).limit(1));
    if (!slip || !student) return;
    const { appId: _app, slipId: _slip, studentId: _student, ...set } = row;
    await this.run((db) => db.insert(t).values(row).onDuplicateKeyUpdate({ set }));
  }

  async listSchoolExcuses(appId: string, filter: { studentId?: number; studentIds?: number[]; statuses?: SchoolExcuse["status"][]; from?: string; to?: string } = {}): Promise<SchoolExcuse[]> {
    const t = schema.schoolExcuses;
    if ((filter.statuses && filter.statuses.length === 0) || (filter.studentIds && filter.studentIds.length === 0)) return [];
    return this.run((db) =>
      db
        .select()
        .from(t)
        .where(
          and(
            eq(t.appId, appId),
            filter.studentId !== undefined ? eq(t.studentId, filter.studentId) : undefined,
            filter.studentIds ? inArray(t.studentId, filter.studentIds) : undefined,
            filter.statuses ? inArray(t.status, filter.statuses) : undefined,
            filter.from ? gte(t.endsOn, filter.from) : undefined,
            filter.to ? lte(t.startsOn, filter.to) : undefined,
          ),
        )
        .orderBy(desc(t.createdAt), desc(t.id)),
    );
  }

  async getSchoolExcuse(appId: string, id: number): Promise<SchoolExcuse | null> {
    const t = schema.schoolExcuses;
    const [row] = await this.run((db) => db.select().from(t).where(and(eq(t.appId, appId), eq(t.id, id))).limit(1));
    return row ?? null;
  }

  async listStoreRequests(appId: string, filter: { statuses?: StoreRequestStatus[] } = {}): Promise<StoreRequest[]> {
    const t = schema.storeRequests;
    if (filter.statuses && filter.statuses.length === 0) return [];
    return this.run((db) =>
      db
        .select()
        .from(t)
        .where(and(eq(t.appId, appId), filter.statuses ? inArray(t.status, filter.statuses) : undefined))
        .orderBy(desc(t.createdAt), desc(t.id))
        .limit(500),
    );
  }

  async getStoreRequest(appId: string, id: number): Promise<StoreRequest | null> {
    const t = schema.storeRequests;
    const [row] = await this.run((db) => db.select().from(t).where(and(eq(t.appId, appId), eq(t.id, id))).limit(1));
    return row ?? null;
  }

  async createStoreRequest(input: Omit<StoreRequest, "id">): Promise<StoreRequest> {
    const [result] = await this.run((db) => db.insert(schema.storeRequests).values(input));
    return { id: Number(result.insertId), ...input };
  }

  async updateStoreRequest(appId: string, id: number, patch: Partial<Pick<StoreRequest, "status" | "reply" | "quoteCents" | "updatedAt">>): Promise<boolean> {
    const t = schema.storeRequests;
    const [result] = await this.run((db) => db.update(t).set(patch).where(and(eq(t.appId, appId), eq(t.id, id))));
    return result.affectedRows === 1;
  }

  async createSchoolExcuse(input: Omit<SchoolExcuse, "id">): Promise<SchoolExcuse> {
    const [result] = await this.run((db) => db.insert(schema.schoolExcuses).values(input));
    return { id: Number(result.insertId), ...input };
  }

  async updateSchoolExcuse(appId: string, id: number, patch: Partial<Pick<SchoolExcuse, "status" | "answer" | "answeredBy" | "answeredAt" | "updatedAt">>, statuses: SchoolExcuse["status"][]): Promise<boolean> {
    const t = schema.schoolExcuses;
    const [result] = await this.run((db) => db.update(t).set(patch).where(and(eq(t.appId, appId), eq(t.id, id), inArray(t.status, statuses))));
    return result.affectedRows === 1;
  }

  async getSchoolPickup(appId: string, studentId: number): Promise<SchoolPickup | null> {
    const t = schema.schoolPickups;
    const [row] = await this.run((db) => db.select().from(t).where(and(eq(t.appId, appId), eq(t.studentId, studentId))).limit(1));
    return row ?? null;
  }

  async saveSchoolPickup(row: SchoolPickup): Promise<void> {
    const t = schema.schoolPickups;
    const p = schema.schoolPeople;
    const [student] = await this.run((db) => db.select({ id: p.id }).from(p).where(and(eq(p.appId, row.appId), eq(p.id, row.studentId))).limit(1));
    if (!student) return;
    const { appId: _app, studentId: _student, ...set } = row;
    await this.run((db) => db.insert(t).values(row).onDuplicateKeyUpdate({ set }));
  }

  async listSchoolPickupNotes(appId: string, filter: { studentId?: number; date?: string; from?: string }): Promise<SchoolPickupNote[]> {
    const t = schema.schoolPickupNotes;
    return this.run((db) =>
      db
        .select()
        .from(t)
        .where(
          and(
            eq(t.appId, appId),
            filter.studentId !== undefined ? eq(t.studentId, filter.studentId) : undefined,
            filter.date ? eq(t.date, filter.date) : undefined,
            filter.from ? gte(t.date, filter.from) : undefined,
          ),
        )
        .orderBy(asc(t.date), asc(t.studentId)),
    );
  }

  async saveSchoolPickupNote(row: SchoolPickupNote): Promise<void> {
    const t = schema.schoolPickupNotes;
    const p = schema.schoolPeople;
    const [student] = await this.run((db) => db.select({ id: p.id }).from(p).where(and(eq(p.appId, row.appId), eq(p.id, row.studentId))).limit(1));
    if (!student) return;
    const { appId: _app, studentId: _student, date: _date, ...set } = row;
    await this.run((db) => db.insert(t).values(row).onDuplicateKeyUpdate({ set }));
  }

  async deleteSchoolPickupNote(appId: string, studentId: number, date: string): Promise<void> {
    const t = schema.schoolPickupNotes;
    await this.run((db) => db.delete(t).where(and(eq(t.appId, appId), eq(t.studentId, studentId), eq(t.date, date))));
  }

  // 113.10 The school bus

  async listSchoolBusRoutes(appId: string): Promise<SchoolBusRoute[]> {
    const t = schema.schoolBusRoutes;
    return this.run((db) => db.select().from(t).where(eq(t.appId, appId)).orderBy(asc(t.position), asc(t.id)));
  }

  async getSchoolBusRoute(appId: string, id: number): Promise<SchoolBusRoute | null> {
    const t = schema.schoolBusRoutes;
    const [row] = await this.run((db) => db.select().from(t).where(and(eq(t.appId, appId), eq(t.id, id))).limit(1));
    return row ?? null;
  }

  async saveSchoolBusRoute(input: Pick<SchoolBusRoute, "appId" | "name" | "plate" | "capacity" | "driverId" | "supervisorId" | "active"> & { id: number | null }, now: Date): Promise<SchoolBusRoute | null> {
    const t = schema.schoolBusRoutes;
    const fields = { name: input.name, plate: input.plate, capacity: input.capacity, driverId: input.driverId, supervisorId: input.supervisorId, active: input.active };
    if (input.id === null) {
      const [top] = await this.run((db) => db.select({ n: sql<number>`coalesce(max(${t.position}), 0)` }).from(t).where(eq(t.appId, input.appId)));
      const values = { appId: input.appId, ...fields, position: Number(top?.n ?? 0) + 1, createdAt: now, updatedAt: now };
      const [result] = await this.run((db) => db.insert(t).values(values));
      return { id: Number(result.insertId), ...values };
    }
    const id = input.id;
    const [result] = await this.run((db) => db.update(t).set({ ...fields, updatedAt: now }).where(and(eq(t.appId, input.appId), eq(t.id, id))));
    if (result.affectedRows !== 1) return null;
    return this.getSchoolBusRoute(input.appId, id);
  }

  async deleteSchoolBusRoute(appId: string, id: number): Promise<void> {
    // Its stops, riders, trips and marks go by the foreign keys.
    const t = schema.schoolBusRoutes;
    await this.run((db) => db.delete(t).where(and(eq(t.appId, appId), eq(t.id, id))));
  }

  async listSchoolBusStops(appId: string, filter: { routeId?: number } = {}): Promise<SchoolBusStop[]> {
    const t = schema.schoolBusStops;
    return this.run((db) =>
      db
        .select()
        .from(t)
        .where(and(eq(t.appId, appId), filter.routeId !== undefined ? eq(t.routeId, filter.routeId) : undefined))
        .orderBy(asc(t.routeId), asc(t.position), asc(t.id)),
    );
  }

  async saveSchoolBusStop(input: Omit<SchoolBusStop, "id" | "position"> & { id: number | null }): Promise<SchoolBusStop | null> {
    const t = schema.schoolBusStops;
    if (!(await this.getSchoolBusRoute(input.appId, input.routeId))) return null;
    const fields = { name: input.name, lat: input.lat, lng: input.lng, morningMinute: input.morningMinute, afternoonMinute: input.afternoonMinute };
    if (input.id === null) {
      const [top] = await this.run((db) => db.select({ n: sql<number>`coalesce(max(${t.position}), 0)` }).from(t).where(eq(t.routeId, input.routeId)));
      const values = { appId: input.appId, routeId: input.routeId, ...fields, position: Number(top?.n ?? 0) + 1 };
      const [result] = await this.run((db) => db.insert(t).values(values));
      return { id: Number(result.insertId), ...values };
    }
    const id = input.id;
    const [result] = await this.run((db) => db.update(t).set(fields).where(and(eq(t.appId, input.appId), eq(t.routeId, input.routeId), eq(t.id, id))));
    if (result.affectedRows !== 1) {
      const [same] = await this.run((db) => db.select().from(t).where(and(eq(t.appId, input.appId), eq(t.routeId, input.routeId), eq(t.id, id))).limit(1));
      return same ?? null;
    }
    const [row] = await this.run((db) => db.select().from(t).where(eq(t.id, id)).limit(1));
    return row ?? null;
  }

  async deleteSchoolBusStop(appId: string, id: number): Promise<void> {
    // Its riders go by the foreign key.
    const t = schema.schoolBusStops;
    await this.run((db) => db.delete(t).where(and(eq(t.appId, appId), eq(t.id, id))));
  }

  async orderSchoolBusStops(appId: string, routeId: number, stopIds: number[]): Promise<void> {
    const t = schema.schoolBusStops;
    const stops = await this.listSchoolBusStops(appId, { routeId });
    const ordered = [...stopIds.map((id) => stops.find((x) => x.id === id)).filter((x) => x !== undefined), ...stops.filter((x) => !stopIds.includes(x.id))];
    await this.run((db) =>
      db.transaction(async (tx) => {
        for (const [i, stop] of ordered.entries()) if (stop.position !== i + 1) await tx.update(t).set({ position: i + 1 }).where(and(eq(t.appId, appId), eq(t.id, stop.id)));
      }),
    );
  }

  async listSchoolBusRiders(appId: string, filter: { routeId?: number; stopId?: number; studentId?: number; trip?: SchoolBusTrip } = {}): Promise<SchoolBusRider[]> {
    const t = schema.schoolBusRiders;
    return this.run((db) =>
      db
        .select()
        .from(t)
        .where(
          and(
            eq(t.appId, appId),
            filter.routeId !== undefined ? eq(t.routeId, filter.routeId) : undefined,
            filter.stopId !== undefined ? eq(t.stopId, filter.stopId) : undefined,
            filter.studentId !== undefined ? eq(t.studentId, filter.studentId) : undefined,
            filter.trip ? eq(t.trip, filter.trip) : undefined,
          ),
        )
        .orderBy(asc(t.studentId), asc(t.trip)),
    );
  }

  async setSchoolBusRiders(appId: string, rows: { studentId: number; trip: SchoolBusTrip; stop: Pick<SchoolBusStop, "id" | "routeId"> | null }[]): Promise<void> {
    if (rows.length === 0) return;
    const t = schema.schoolBusRiders;
    const people = new Set((await this.listSchoolPeople(appId, { ids: [...new Set(rows.map((r) => r.studentId))] })).map((p) => p.id));
    const stops = new Map((await this.listSchoolBusStops(appId)).map((x) => [x.id, x]));
    if (rows.every((row) => row.stop)) {
      // Everyone on a stop: in one query (a student's later row wins, as one by one).
      const values = rows.flatMap((row) => {
        const stop = stops.get(row.stop!.id);
        return people.has(row.studentId) && stop ? [{ appId, studentId: row.studentId, trip: row.trip, routeId: stop.routeId, stopId: stop.id }] : [];
      });
      return this.insertRows(t, values, ["routeId", "stopId"]);
    }
    await this.run((db) =>
      db.transaction(async (tx) => {
        for (const row of rows) {
          if (!people.has(row.studentId)) continue;
          if (!row.stop) {
            await tx.delete(t).where(and(eq(t.appId, appId), eq(t.studentId, row.studentId), eq(t.trip, row.trip)));
            continue;
          }
          const stop = stops.get(row.stop.id);
          if (!stop) continue;
          await tx
            .insert(t)
            .values({ appId, studentId: row.studentId, trip: row.trip, routeId: stop.routeId, stopId: stop.id })
            .onDuplicateKeyUpdate({ set: { routeId: stop.routeId, stopId: stop.id } });
        }
      }),
    );
  }

  async listSchoolBusRuns(appId: string, filter: { routeId?: number; routeIds?: number[]; status?: SchoolBusRunStatus; date?: string; limit?: number } = {}): Promise<SchoolBusRun[]> {
    const t = schema.schoolBusRuns;
    if (filter.routeIds && filter.routeIds.length === 0) return [];
    return this.run((db) =>
      db
        .select()
        .from(t)
        .where(
          and(
            eq(t.appId, appId),
            filter.routeId !== undefined ? eq(t.routeId, filter.routeId) : undefined,
            filter.routeIds ? inArray(t.routeId, filter.routeIds) : undefined,
            filter.status ? eq(t.status, filter.status) : undefined,
            filter.date ? eq(t.date, filter.date) : undefined,
          ),
        )
        .orderBy(desc(t.startedAt), desc(t.id))
        .limit(filter.limit ?? 10_000),
    );
  }

  async getSchoolBusRun(appId: string, id: number): Promise<SchoolBusRun | null> {
    const t = schema.schoolBusRuns;
    const [row] = await this.run((db) => db.select().from(t).where(and(eq(t.appId, appId), eq(t.id, id))).limit(1));
    return row ?? null;
  }

  async startSchoolBusRun(input: Omit<SchoolBusRun, "id">): Promise<{ run: SchoolBusRun; created: boolean }> {
    const t = schema.schoolBusRuns;
    try {
      const [result] = await this.run((db) => db.insert(t).values(input));
      return { run: { id: Number(result.insertId), ...input }, created: true };
    } catch (error) {
      if (errorCode(error) !== "ER_DUP_ENTRY") throw error;
      const [row] = await this.run((db) => db.select().from(t).where(and(eq(t.appId, input.appId), eq(t.routeId, input.routeId), eq(t.date, input.date), eq(t.trip, input.trip))).limit(1));
      if (!row) throw error;
      return { run: row, created: false };
    }
  }

  async updateSchoolBusRun(
    appId: string,
    id: number,
    patch: Partial<Pick<SchoolBusRun, "status" | "endedAt" | "startedAt" | "startedBy" | "lat" | "lng" | "locatedAt" | "passedStopIds" | "toldStopIds">>,
    expect: { status?: SchoolBusRunStatus } = {},
  ): Promise<boolean> {
    const t = schema.schoolBusRuns;
    const [result] = await this.run((db) =>
      db
        .update(t)
        .set(patch)
        .where(and(eq(t.appId, appId), eq(t.id, id), expect.status ? eq(t.status, expect.status) : undefined)),
    );
    return result.affectedRows === 1;
  }

  async listSchoolBusMarks(appId: string, filter: { runId?: number; runIds?: number[]; studentId?: number }): Promise<SchoolBusMark[]> {
    const t = schema.schoolBusMarks;
    if (filter.runIds && filter.runIds.length === 0) return [];
    return this.run((db) =>
      db
        .select()
        .from(t)
        .where(
          and(
            eq(t.appId, appId),
            filter.runId !== undefined ? eq(t.runId, filter.runId) : undefined,
            filter.runIds ? inArray(t.runId, filter.runIds) : undefined,
            filter.studentId !== undefined ? eq(t.studentId, filter.studentId) : undefined,
          ),
        )
        .orderBy(asc(t.runId), asc(t.studentId)),
    );
  }

  async saveSchoolBusMark(mark: SchoolBusMark): Promise<void> {
    if (!(await this.getSchoolBusRun(mark.appId, mark.runId))) return;
    const { status, boardedAt, offAt, markedBy, updatedAt } = mark;
    await this.run((db) =>
      db
        .insert(schema.schoolBusMarks)
        .values(mark)
        .onDuplicateKeyUpdate({ set: { status, boardedAt, offAt, markedBy, updatedAt } }),
    );
  }

  /**
   * Rows a few hundred to a query, in this order; with `update`, a row whose
   * key is there already has these columns saved over instead.
   */
  private async insertRows<T extends MySqlTable>(table: T, rows: T["$inferInsert"][], update?: (keyof T["$inferInsert"] & string)[]): Promise<void> {
    const columns = table as unknown as Record<string, AnyMySqlColumn>;
    const set = update ? Object.fromEntries(update.map((key) => [key, sql`values(${columns[key]})`])) : null;
    for (let start = 0; start < rows.length; start += 200) {
      const chunk = rows.slice(start, start + 200);
      await this.run((db) => {
        const insert = db.insert(table).values(chunk as never);
        return set ? insert.onDuplicateKeyUpdate({ set: set as never }) : insert;
      });
    }
  }

  /** Of these IDs, the ones `table` has for the school (where `extra` holds). */
  private async idsOfSchool(table: typeof schema.schoolPeople | typeof schema.schoolBusRuns | typeof schema.schoolSlips, appId: string, ids: number[], extra?: SQL): Promise<Set<number>> {
    const wanted = [...new Set(ids)];
    if (wanted.length === 0) return new Set();
    const rows = await this.run((db) => db.select({ id: table.id }).from(table).where(and(eq(table.appId, appId), inArray(table.id, wanted), extra)));
    return new Set(rows.map((r) => r.id));
  }

  async saveSchoolRows<K extends keyof SchoolRows>(kind: K, rows: SchoolRows[K][]): Promise<void> {
    if (rows.length === 0) return;
    // Only a person, a teacher or staff member, or a trip of the same school, as their own save checks.
    const ofSchool = async <R extends { appId: string }>(list: R[], table: typeof schema.schoolPeople | typeof schema.schoolBusRuns | typeof schema.schoolSlips, idOf: (row: R) => number, extra?: SQL) => {
      const kept: R[] = [];
      for (const appId of new Set(list.map((r) => r.appId))) {
        const mine = list.filter((r) => r.appId === appId);
        const ids = await this.idsOfSchool(table, appId, mine.map(idOf), extra);
        kept.push(...mine.filter((r) => ids.has(idOf(r))));
      }
      return list.filter((r) => kept.includes(r));
    };
    switch (kind) {
      case "people":
        return this.insertRows(schema.schoolPeople, rows as SchoolRows["people"][]);
      case "periods":
        return this.insertRows(schema.schoolPeriods, rows as SchoolRows["periods"][]);
      case "homework":
        return this.insertRows(schema.schoolHomework, rows as SchoolRows["homework"][]);
      case "assessments":
        return this.insertRows(schema.schoolAssessments, rows as SchoolRows["assessments"][]);
      case "announcements":
        return this.insertRows(schema.schoolAnnouncements, rows as SchoolRows["announcements"][]);
      case "fees":
        return this.insertRows(schema.schoolFees, rows as SchoolRows["fees"][]);
      case "behaviourCategories":
        return this.insertRows(schema.schoolBehaviourCategories, rows as SchoolRows["behaviourCategories"][]);
      case "behaviour":
        return this.insertRows(schema.schoolBehaviour, rows as SchoolRows["behaviour"][]);
      case "events":
        return this.insertRows(schema.schoolEvents, rows as SchoolRows["events"][]);
      case "exams":
        return this.insertRows(schema.schoolExams, rows as SchoolRows["exams"][]);
      case "syllabusUnits":
        return this.insertRows(schema.schoolSyllabusUnits, rows as SchoolRows["syllabusUnits"][]);
      case "syllabusTopics":
        return this.insertRows(schema.schoolSyllabusTopics, rows as SchoolRows["syllabusTopics"][]);
      case "reports":
        return this.insertRows(schema.schoolReports, rows as SchoolRows["reports"][]);
      case "books":
        return this.insertRows(schema.schoolBooks, rows as SchoolRows["books"][]);
      case "bookCopies":
        return this.insertRows(schema.schoolBookCopies, rows as SchoolRows["bookCopies"][]);
      case "busStops":
        return this.insertRows(schema.schoolBusStops, rows as SchoolRows["busStops"][]);
      case "busRuns":
        return this.insertRows(schema.schoolBusRuns, rows as SchoolRows["busRuns"][]);
      case "submissions":
        return this.insertRows(schema.schoolSubmissions, rows as SchoolRows["submissions"][], ["text", "file", "submittedAt", "late", "mark", "feedback", "markedAt"]);
      case "scores":
        return this.insertRows(schema.schoolScores, rows as SchoolRows["scores"][], ["score", "note", "updatedAt"]);
      case "topicProgress":
        return this.insertRows(schema.schoolTopicProgress, rows as SchoolRows["topicProgress"][], ["coveredOn", "note", "teacherId", "updatedAt"]);
      case "checkins": {
        const kept = await ofSchool(rows as SchoolRows["checkins"][], schema.schoolPeople, (r) => r.personId);
        return this.insertRows(schema.schoolCheckins, kept, ["role", "inAt", "inMethod", "outAt", "outMethod", "late", "leftEarly", "mark", "corrections", "updatedAt"]);
      }
      case "salaries": {
        const kept = await ofSchool(rows as SchoolRows["salaries"][], schema.schoolPeople, (r) => r.personId, inArray(schema.schoolPeople.role, ["teacher", "staff"]));
        return this.insertRows(schema.schoolSalaries, kept, ["monthlyCents", "currency", "allowances", "note", "updatedBy", "updatedAt"]);
      }
      case "busMarks": {
        const kept = await ofSchool(rows as SchoolRows["busMarks"][], schema.schoolBusRuns, (r) => r.runId);
        return this.insertRows(schema.schoolBusMarks, kept, ["status", "boardedAt", "offAt", "markedBy", "updatedAt"]);
      }
      case "slipAnswers": {
        const slips = await ofSchool(rows as SchoolRows["slipAnswers"][], schema.schoolSlips, (r) => r.slipId);
        const kept = await ofSchool(slips, schema.schoolPeople, (r) => r.studentId);
        return this.insertRows(schema.schoolSlipAnswers, kept, ["answer", "signedName", "parentId", "answeredAt"]);
      }
    }
  }

  async deleteSchoolRows(appId: string, kind: SchoolRowKind, ids: number[]): Promise<void> {
    // What goes with each goes by the foreign keys, as with their own delete.
    const t = SCHOOL_ROW_TABLES[kind];
    const wanted = [...new Set(ids)];
    for (let start = 0; start < wanted.length; start += 500) {
      const chunk = wanted.slice(start, start + 500);
      await this.run((db) => db.delete(t).where(and(eq(t.appId, appId), inArray(t.id, chunk))));
    }
  }

  // 113.11 The library

  async listSchoolBooks(appId: string, filter: { q?: string; category?: string; ids?: number[]; limit?: number } = {}): Promise<SchoolBook[]> {
    const t = schema.schoolBooks;
    if (filter.ids && filter.ids.length === 0) return [];
    const q = filter.q?.trim();
    const pattern = q ? `%${q.replace(/[\\%_]/g, (c) => `\\${c}`)}%` : null;
    return this.run((db) =>
      db
        .select()
        .from(t)
        .where(
          and(
            eq(t.appId, appId),
            pattern ? or(like(t.title, pattern), like(t.author, pattern), like(t.isbn, pattern)) : undefined,
            filter.category ? eq(t.category, filter.category) : undefined,
            filter.ids ? inArray(t.id, filter.ids) : undefined,
          ),
        )
        .orderBy(asc(t.title), asc(t.id))
        .limit(filter.limit ?? 100_000),
    );
  }

  async getSchoolBook(appId: string, id: number): Promise<SchoolBook | null> {
    const t = schema.schoolBooks;
    const [row] = await this.run((db) => db.select().from(t).where(and(eq(t.appId, appId), eq(t.id, id))).limit(1));
    return row ?? null;
  }

  async createSchoolBook(input: Omit<SchoolBook, "id">): Promise<SchoolBook> {
    const [result] = await this.run((db) => db.insert(schema.schoolBooks).values(input));
    return { id: Number(result.insertId), ...input };
  }

  async updateSchoolBook(appId: string, id: number, patch: Partial<Omit<SchoolBook, "id" | "appId" | "createdAt">>): Promise<boolean> {
    const t = schema.schoolBooks;
    const [result] = await this.run((db) => db.update(t).set(patch).where(and(eq(t.appId, appId), eq(t.id, id))));
    return result.affectedRows === 1;
  }

  async deleteSchoolBook(appId: string, id: number): Promise<void> {
    // Its copies, loans and holds go by the foreign keys.
    const t = schema.schoolBooks;
    await this.run((db) => db.delete(t).where(and(eq(t.appId, appId), eq(t.id, id))));
  }

  async listSchoolBookCopies(appId: string, filter: { bookId?: number; bookIds?: number[] } = {}): Promise<SchoolBookCopy[]> {
    const t = schema.schoolBookCopies;
    if (filter.bookIds && filter.bookIds.length === 0) return [];
    return this.run((db) =>
      db
        .select()
        .from(t)
        .where(and(eq(t.appId, appId), filter.bookId !== undefined ? eq(t.bookId, filter.bookId) : undefined, filter.bookIds ? inArray(t.bookId, filter.bookIds) : undefined))
        .orderBy(asc(t.bookId), asc(t.code), asc(t.id)),
    );
  }

  async getSchoolBookCopyByCode(appId: string, code: string): Promise<SchoolBookCopy | null> {
    const t = schema.schoolBookCopies;
    const [row] = await this.run((db) => db.select().from(t).where(and(eq(t.appId, appId), eq(t.code, code.trim()))).limit(1));
    return row ?? null;
  }

  async createSchoolBookCopy(input: Omit<SchoolBookCopy, "id">): Promise<{ ok: true; copy: SchoolBookCopy } | { ok: false; reason: "duplicate" }> {
    try {
      const [result] = await this.run((db) => db.insert(schema.schoolBookCopies).values(input));
      return { ok: true, copy: { id: Number(result.insertId), ...input } };
    } catch (error) {
      if (errorCode(error) === "ER_DUP_ENTRY") return { ok: false, reason: "duplicate" };
      throw error;
    }
  }

  async deleteSchoolBookCopy(appId: string, id: number): Promise<void> {
    // Its loans go by the foreign key; a hold on it waits again for another copy.
    const t = schema.schoolBookCopies;
    await this.run((db) => db.delete(t).where(and(eq(t.appId, appId), eq(t.id, id))));
  }

  async listSchoolBookLoans(appId: string, filter: { bookId?: number; copyId?: number; personId?: number; personIds?: number[]; open?: boolean; limit?: number } = {}): Promise<SchoolBookLoan[]> {
    const t = schema.schoolBookLoans;
    if (filter.personIds && filter.personIds.length === 0) return [];
    const { openCopyId: _open, ...columns } = getTableColumns(t);
    return this.run((db) =>
      db
        .select(columns)
        .from(t)
        .where(
          and(
            eq(t.appId, appId),
            filter.bookId !== undefined ? eq(t.bookId, filter.bookId) : undefined,
            filter.copyId !== undefined ? eq(t.copyId, filter.copyId) : undefined,
            filter.personId !== undefined ? eq(t.personId, filter.personId) : undefined,
            filter.personIds ? inArray(t.personId, filter.personIds) : undefined,
            filter.open === undefined ? undefined : filter.open ? isNull(t.returnedAt) : isNotNull(t.returnedAt),
          ),
        )
        .orderBy(desc(t.lentAt), desc(t.id))
        .limit(filter.limit ?? 10_000),
    );
  }

  async createSchoolBookLoan(input: Omit<SchoolBookLoan, "id">): Promise<{ ok: true; loan: SchoolBookLoan } | { ok: false; reason: "on_loan" }> {
    try {
      const [result] = await this.run((db) => db.insert(schema.schoolBookLoans).values({ ...input, openCopyId: input.returnedAt === null ? input.copyId : null }));
      return { ok: true, loan: { id: Number(result.insertId), ...input } };
    } catch (error) {
      if (errorCode(error) === "ER_DUP_ENTRY") return { ok: false, reason: "on_loan" };
      throw error;
    }
  }

  async updateSchoolBookLoan(appId: string, id: number, patch: Partial<Pick<SchoolBookLoan, "dueOn" | "returnedAt" | "dueToldOn" | "overdueToldOn">>, expect: { open?: boolean } = {}): Promise<boolean> {
    const t = schema.schoolBookLoans;
    const set = patch.returnedAt ? { ...patch, openCopyId: null } : patch;
    const [result] = await this.run((db) =>
      db
        .update(t)
        .set(set)
        .where(and(eq(t.appId, appId), eq(t.id, id), expect.open === undefined ? undefined : expect.open ? isNull(t.returnedAt) : isNotNull(t.returnedAt))),
    );
    return result.affectedRows === 1;
  }

  async listDueSchoolBookLoans(dueBy: string, limit: number): Promise<SchoolBookLoan[]> {
    const t = schema.schoolBookLoans;
    const { openCopyId: _open, ...columns } = getTableColumns(t);
    return this.run((db) =>
      db
        .select(columns)
        .from(t)
        .where(and(isNull(t.returnedAt), lte(t.dueOn, dueBy)))
        .orderBy(asc(t.dueOn), asc(t.id))
        .limit(limit),
    );
  }

  async listSchoolBookHolds(appId: string, filter: { bookId?: number; personId?: number; personIds?: number[]; statuses?: SchoolBookHoldStatus[] } = {}): Promise<SchoolBookHold[]> {
    const t = schema.schoolBookHolds;
    if ((filter.personIds && filter.personIds.length === 0) || (filter.statuses && filter.statuses.length === 0)) return [];
    return this.run((db) =>
      db
        .select()
        .from(t)
        .where(
          and(
            eq(t.appId, appId),
            filter.bookId !== undefined ? eq(t.bookId, filter.bookId) : undefined,
            filter.personId !== undefined ? eq(t.personId, filter.personId) : undefined,
            filter.personIds ? inArray(t.personId, filter.personIds) : undefined,
            filter.statuses ? inArray(t.status, filter.statuses) : undefined,
          ),
        )
        .orderBy(asc(t.createdAt), asc(t.id)),
    );
  }

  async createSchoolBookHold(input: Omit<SchoolBookHold, "id">): Promise<SchoolBookHold> {
    const [result] = await this.run((db) => db.insert(schema.schoolBookHolds).values(input));
    return { id: Number(result.insertId), ...input };
  }

  async updateSchoolBookHold(appId: string, id: number, patch: Partial<Pick<SchoolBookHold, "status" | "copyId" | "readyAt" | "expiresAt" | "updatedAt">>, expect: { statuses?: SchoolBookHoldStatus[] } = {}): Promise<boolean> {
    const t = schema.schoolBookHolds;
    const [result] = await this.run((db) =>
      db
        .update(t)
        .set(patch)
        .where(and(eq(t.appId, appId), eq(t.id, id), expect.statuses ? inArray(t.status, expect.statuses) : undefined)),
    );
    return result.affectedRows === 1;
  }

  // 113.12 Salaries, recorded by hand

  async listSchoolSalaries(appId: string): Promise<SchoolSalary[]> {
    const t = schema.schoolSalaries;
    return this.run((db) => db.select().from(t).where(eq(t.appId, appId)));
  }

  async getSchoolSalary(appId: string, personId: number): Promise<SchoolSalary | null> {
    const t = schema.schoolSalaries;
    const [row] = await this.run((db) => db.select().from(t).where(and(eq(t.appId, appId), eq(t.personId, personId))).limit(1));
    return row ?? null;
  }

  async saveSchoolSalary(salary: SchoolSalary): Promise<boolean> {
    const p = schema.schoolPeople;
    // Only for a teacher or staff member of the same school.
    const [person] = await this.run((db) =>
      db
        .select({ id: p.id })
        .from(p)
        .where(and(eq(p.appId, salary.appId), eq(p.id, salary.personId), inArray(p.role, ["teacher", "staff"])))
        .limit(1),
    );
    if (!person) return false;
    const { appId: _app, personId: _person, ...set } = salary;
    await this.run((db) => db.insert(schema.schoolSalaries).values(salary).onDuplicateKeyUpdate({ set }));
    return true;
  }

  async deleteSchoolSalary(appId: string, personId: number): Promise<void> {
    const t = schema.schoolSalaries;
    await this.run((db) => db.delete(t).where(and(eq(t.appId, appId), eq(t.personId, personId))));
  }

  async listSchoolPayslips(appId: string, filter: { month?: string; personId?: number; personIds?: number[]; statuses?: SchoolPayslipStatus[] } = {}): Promise<SchoolPayslip[]> {
    const t = schema.schoolPayslips;
    if ((filter.personIds && filter.personIds.length === 0) || (filter.statuses && filter.statuses.length === 0)) return [];
    return this.run((db) =>
      db
        .select()
        .from(t)
        .where(
          and(
            eq(t.appId, appId),
            filter.month !== undefined ? eq(t.month, filter.month) : undefined,
            filter.personId !== undefined ? eq(t.personId, filter.personId) : undefined,
            filter.personIds ? inArray(t.personId, filter.personIds) : undefined,
            filter.statuses ? inArray(t.status, filter.statuses) : undefined,
          ),
        )
        .orderBy(desc(t.month), asc(t.personName), asc(t.id)),
    );
  }

  async getSchoolPayslip(appId: string, id: number): Promise<SchoolPayslip | null> {
    const t = schema.schoolPayslips;
    const [row] = await this.run((db) => db.select().from(t).where(and(eq(t.appId, appId), eq(t.id, id))).limit(1));
    return row ?? null;
  }

  async createSchoolPayslip(input: Omit<SchoolPayslip, "id">): Promise<{ ok: true; payslip: SchoolPayslip } | { ok: false; reason: "duplicate" }> {
    try {
      const [result] = await this.run((db) => db.insert(schema.schoolPayslips).values(input));
      return { ok: true, payslip: { id: Number(result.insertId), ...input } };
    } catch (error) {
      if (errorCode(error) === "ER_DUP_ENTRY") return { ok: false, reason: "duplicate" };
      throw error;
    }
  }

  async updateSchoolPayslip(
    appId: string,
    id: number,
    patch: Partial<Omit<SchoolPayslip, "id" | "appId" | "personId" | "month" | "createdAt">>,
    expect: { statuses: SchoolPayslipStatus[]; updatedAt?: Date },
  ): Promise<boolean> {
    const t = schema.schoolPayslips;
    if (expect.statuses.length === 0) return false;
    const [result] = await this.run((db) =>
      db
        .update(t)
        .set(patch)
        .where(and(eq(t.appId, appId), eq(t.id, id), inArray(t.status, expect.statuses), expect.updatedAt ? eq(t.updatedAt, expect.updatedAt) : undefined)),
    );
    return result.affectedRows === 1;
  }

  async deleteSchoolPayslip(appId: string, id: number): Promise<boolean> {
    const t = schema.schoolPayslips;
    const [result] = await this.run((db) => db.delete(t).where(and(eq(t.appId, appId), eq(t.id, id), eq(t.status, "draft"))));
    return result.affectedRows === 1;
  }

  async getSchoolSalaryMonth(appId: string, month: string): Promise<SchoolSalaryMonth | null> {
    const t = schema.schoolSalaryMonths;
    const [row] = await this.run((db) => db.select().from(t).where(and(eq(t.appId, appId), eq(t.month, month))).limit(1));
    return row ?? null;
  }

  async saveSchoolSalaryMonth(row: SchoolSalaryMonth): Promise<void> {
    const { appId: _app, month: _month, ...set } = row;
    await this.run((db) => db.insert(schema.schoolSalaryMonths).values(row).onDuplicateKeyUpdate({ set }));
  }

  async listSchoolSalaryAdvances(appId: string, filter: { personId?: number; personIds?: number[] } = {}): Promise<SchoolSalaryAdvance[]> {
    const t = schema.schoolSalaryAdvances;
    if (filter.personIds && filter.personIds.length === 0) return [];
    return this.run((db) =>
      db
        .select()
        .from(t)
        .where(and(eq(t.appId, appId), filter.personId !== undefined ? eq(t.personId, filter.personId) : undefined, filter.personIds ? inArray(t.personId, filter.personIds) : undefined))
        .orderBy(desc(t.createdAt), desc(t.id)),
    );
  }

  async getSchoolSalaryAdvance(appId: string, id: number): Promise<SchoolSalaryAdvance | null> {
    const t = schema.schoolSalaryAdvances;
    const [row] = await this.run((db) => db.select().from(t).where(and(eq(t.appId, appId), eq(t.id, id))).limit(1));
    return row ?? null;
  }

  async createSchoolSalaryAdvance(input: Omit<SchoolSalaryAdvance, "id">): Promise<SchoolSalaryAdvance> {
    const [result] = await this.run((db) => db.insert(schema.schoolSalaryAdvances).values(input));
    return { id: Number(result.insertId), ...input };
  }

  async updateSchoolSalaryAdvance(appId: string, id: number, patch: Partial<Pick<SchoolSalaryAdvance, "instalmentCents" | "startsMonth" | "repayments" | "updatedAt">>, expectUpdatedAt: Date): Promise<boolean> {
    const t = schema.schoolSalaryAdvances;
    const [result] = await this.run((db) => db.update(t).set(patch).where(and(eq(t.appId, appId), eq(t.id, id), eq(t.updatedAt, expectUpdatedAt))));
    return result.affectedRows === 1;
  }

  async deleteSchoolSalaryAdvance(appId: string, id: number): Promise<void> {
    const t = schema.schoolSalaryAdvances;
    await this.run((db) => db.delete(t).where(and(eq(t.appId, appId), eq(t.id, id))));
  }

  // 113.8 The school's calendar, the exams' timetable and behaviour

  async listSchoolEvents(appId: string, filter: { from?: string; to?: string } = {}): Promise<SchoolEvent[]> {
    const t = schema.schoolEvents;
    return this.run((db) =>
      db
        .select()
        .from(t)
        .where(and(eq(t.appId, appId), filter.from ? gte(t.endsOn, filter.from) : undefined, filter.to ? lte(t.startsOn, filter.to) : undefined))
        .orderBy(asc(t.startsOn), sql`coalesce(${t.startMinute}, -1)`, asc(t.id)),
    );
  }

  async getSchoolEvent(appId: string, id: number): Promise<SchoolEvent | null> {
    const t = schema.schoolEvents;
    const [row] = await this.run((db) => db.select().from(t).where(and(eq(t.appId, appId), eq(t.id, id))).limit(1));
    return row ?? null;
  }

  async saveSchoolEvent(input: SchoolEventInput & { id: number | null }, now: Date): Promise<SchoolEvent | null> {
    const t = schema.schoolEvents;
    const { id, ...fields } = input;
    if (id === null) {
      const values = { ...fields, createdAt: now, updatedAt: now };
      const [result] = await this.run((db) => db.insert(t).values(values));
      return { id: Number(result.insertId), ...values };
    }
    const [result] = await this.run((db) => db.update(t).set({ ...fields, updatedAt: now }).where(and(eq(t.appId, input.appId), eq(t.id, id))));
    if (result.affectedRows !== 1) return null;
    return this.getSchoolEvent(input.appId, id);
  }

  async deleteSchoolEvent(appId: string, id: number): Promise<void> {
    const t = schema.schoolEvents;
    await this.run((db) => db.delete(t).where(and(eq(t.appId, appId), eq(t.id, id))));
  }

  async listSchoolExams(appId: string, filter: { from?: string; to?: string; published?: boolean } = {}): Promise<SchoolExam[]> {
    const t = schema.schoolExams;
    return this.run((db) =>
      db
        .select()
        .from(t)
        .where(
          and(
            eq(t.appId, appId),
            filter.from ? gte(t.date, filter.from) : undefined,
            filter.to ? lte(t.date, filter.to) : undefined,
            filter.published !== undefined ? eq(t.published, filter.published) : undefined,
          ),
        )
        .orderBy(asc(t.date), asc(t.startMinute), asc(t.id)),
    );
  }

  async getSchoolExam(appId: string, id: number): Promise<SchoolExam | null> {
    const t = schema.schoolExams;
    const [row] = await this.run((db) => db.select().from(t).where(and(eq(t.appId, appId), eq(t.id, id))).limit(1));
    return row ?? null;
  }

  async saveSchoolExam(input: SchoolExamInput & { id: number | null }, now: Date): Promise<SchoolExam | null> {
    const t = schema.schoolExams;
    const { id, ...fields } = input;
    if (id === null) {
      const values = { ...fields, published: false, publishedAt: null, remindedAt: null, createdAt: now, updatedAt: now };
      const [result] = await this.run((db) => db.insert(t).values(values));
      return { id: Number(result.insertId), ...values };
    }
    const found = await this.getSchoolExam(input.appId, id);
    if (!found) return null;
    // A new date or time: its reminder goes again.
    const moved = found.date !== fields.date || found.startMinute !== fields.startMinute;
    await this.run((db) =>
      db
        .update(t)
        .set({ ...fields, ...(moved ? { remindedAt: null } : {}), updatedAt: now })
        .where(and(eq(t.appId, input.appId), eq(t.id, id))),
    );
    return this.getSchoolExam(input.appId, id);
  }

  async publishSchoolExams(appId: string, ids: number[], now: Date): Promise<SchoolExam[]> {
    const t = schema.schoolExams;
    const wanted = [...new Set(ids)];
    if (wanted.length === 0) return [];
    const drafts = await this.run((db) =>
      db
        .select()
        .from(t)
        .where(and(eq(t.appId, appId), inArray(t.id, wanted), eq(t.published, false))),
    );
    const out: SchoolExam[] = [];
    for (const exam of drafts) {
      // Each draft is published by one run only.
      const [result] = await this.run((db) =>
        db
          .update(t)
          .set({ published: true, publishedAt: now, updatedAt: now })
          .where(and(eq(t.appId, appId), eq(t.id, exam.id), eq(t.published, false))),
      );
      if (result.affectedRows === 1) out.push({ ...exam, published: true, publishedAt: now, updatedAt: now });
    }
    return out.sort((a, b) => a.date.localeCompare(b.date) || a.startMinute - b.startMinute || a.id - b.id);
  }

  async markSchoolExamReminded(appId: string, id: number, now: Date): Promise<boolean> {
    const t = schema.schoolExams;
    const [result] = await this.run((db) =>
      db
        .update(t)
        .set({ remindedAt: now })
        .where(and(eq(t.appId, appId), eq(t.id, id), isNull(t.remindedAt))),
    );
    return result.affectedRows === 1;
  }

  async deleteSchoolExam(appId: string, id: number): Promise<void> {
    const t = schema.schoolExams;
    await this.run((db) => db.delete(t).where(and(eq(t.appId, appId), eq(t.id, id))));
  }

  async listSchoolBehaviourCategories(appId: string): Promise<SchoolBehaviourCategory[]> {
    const t = schema.schoolBehaviourCategories;
    return this.run((db) => db.select().from(t).where(eq(t.appId, appId)).orderBy(asc(t.position), asc(t.id)));
  }

  async saveSchoolBehaviourCategory(input: Pick<SchoolBehaviourCategory, "appId" | "name" | "kind" | "points" | "active"> & { id: number | null }, now: Date): Promise<SchoolBehaviourCategory | null> {
    const t = schema.schoolBehaviourCategories;
    const { id, ...fields } = input;
    if (id === null) {
      const [top] = await this.run((db) => db.select({ n: sql<number>`coalesce(max(${t.position}), 0)` }).from(t).where(eq(t.appId, input.appId)));
      const values = { ...fields, position: Number(top?.n ?? 0) + 1, createdAt: now };
      const [result] = await this.run((db) => db.insert(t).values(values));
      return { id: Number(result.insertId), ...values };
    }
    const [row] = await this.run((db) => db.select().from(t).where(and(eq(t.appId, input.appId), eq(t.id, id))).limit(1));
    if (!row) return null;
    await this.run((db) => db.update(t).set({ name: fields.name, kind: fields.kind, points: fields.points, active: fields.active }).where(and(eq(t.appId, input.appId), eq(t.id, id))));
    return { ...row, ...fields };
  }

  async deleteSchoolBehaviourCategory(appId: string, id: number): Promise<void> {
    // Its notes keep their name and points (the foreign key clears their category).
    const t = schema.schoolBehaviourCategories;
    await this.run((db) => db.delete(t).where(and(eq(t.appId, appId), eq(t.id, id))));
  }

  async listSchoolBehaviour(appId: string, filter: { studentId?: number; studentIds?: number[]; classId?: number; since?: Date; until?: Date } = {}): Promise<SchoolBehaviourNote[]> {
    const t = schema.schoolBehaviour;
    if (filter.studentIds && filter.studentIds.length === 0) return [];
    return this.run((db) =>
      db
        .select()
        .from(t)
        .where(
          and(
            eq(t.appId, appId),
            filter.studentId !== undefined ? eq(t.studentId, filter.studentId) : undefined,
            filter.studentIds ? inArray(t.studentId, filter.studentIds) : undefined,
            filter.classId !== undefined ? eq(t.classId, filter.classId) : undefined,
            filter.since ? gte(t.createdAt, filter.since) : undefined,
            filter.until ? lt(t.createdAt, filter.until) : undefined,
          ),
        )
        .orderBy(desc(t.createdAt), desc(t.id)),
    );
  }

  async getSchoolBehaviour(appId: string, id: number): Promise<SchoolBehaviourNote | null> {
    const t = schema.schoolBehaviour;
    const [row] = await this.run((db) => db.select().from(t).where(and(eq(t.appId, appId), eq(t.id, id))).limit(1));
    return row ?? null;
  }

  async createSchoolBehaviour(input: Omit<SchoolBehaviourNote, "id">): Promise<SchoolBehaviourNote> {
    const [result] = await this.run((db) => db.insert(schema.schoolBehaviour).values(input));
    return { id: Number(result.insertId), ...input };
  }

  async deleteSchoolBehaviour(appId: string, id: number): Promise<void> {
    const t = schema.schoolBehaviour;
    await this.run((db) => db.delete(t).where(and(eq(t.appId, appId), eq(t.id, id))));
  }

  async deleteTeacher(appId: string, id: number): Promise<void> {
    // Follows and reviews go by the foreign keys.
    const t = schema.teachers;
    await this.run((db) => db.delete(t).where(and(eq(t.appId, appId), eq(t.id, id))));
  }

  async setTeacherFollow(input: { appId: string; teacherId: number; userId: number; follow: boolean; now: Date }): Promise<void> {
    const f = schema.teacherFollows;
    if (!input.follow) {
      await this.run((db) => db.delete(f).where(and(eq(f.appId, input.appId), eq(f.teacherId, input.teacherId), eq(f.userId, input.userId))));
      return;
    }
    if (!(await this.getTeacher(input.appId, input.teacherId))) return;
    await this.run((db) =>
      db
        .insert(f)
        .values({ appId: input.appId, teacherId: input.teacherId, userId: input.userId, createdAt: input.now })
        .onDuplicateKeyUpdate({ set: { teacherId: input.teacherId } }),
    );
  }

  async isFollowingTeacher(appId: string, teacherId: number, userId: number): Promise<boolean> {
    const f = schema.teacherFollows;
    const [row] = await this.run((db) =>
      db
        .select({ userId: f.userId })
        .from(f)
        .where(and(eq(f.appId, appId), eq(f.teacherId, teacherId), eq(f.userId, userId)))
        .limit(1),
    );
    return Boolean(row);
  }

  async listTeacherFollowerIds(appId: string, teacherId: number): Promise<number[]> {
    const f = schema.teacherFollows;
    const rows = await this.run((db) => db.select({ userId: f.userId }).from(f).where(and(eq(f.appId, appId), eq(f.teacherId, teacherId))));
    return rows.map((r) => r.userId);
  }

  async countTeacherFollowers(appId: string): Promise<{ teacherId: number; count: number }[]> {
    const f = schema.teacherFollows;
    const rows = await this.run((db) => db.select({ teacherId: f.teacherId, n: count() }).from(f).where(eq(f.appId, appId)).groupBy(f.teacherId));
    return rows.map((r) => ({ teacherId: r.teacherId, count: Number(r.n) }));
  }

  async saveTeacherReview(input: { appId: string; teacherId: number; userId: number; rating: number; text: string; now: Date }): Promise<TeacherReview> {
    const r = schema.teacherReviews;
    await this.run((db) =>
      db
        .insert(r)
        .values({ appId: input.appId, teacherId: input.teacherId, userId: input.userId, rating: input.rating, text: input.text, hidden: false, createdAt: input.now, updatedAt: input.now })
        .onDuplicateKeyUpdate({ set: { rating: input.rating, text: input.text, updatedAt: input.now } }),
    );
    const saved = await this.getTeacherReviewOf(input.appId, input.teacherId, input.userId);
    if (!saved) throw new Error("The review wasn't saved.");
    return saved;
  }

  async getTeacherReview(appId: string, id: number): Promise<TeacherReview | null> {
    const r = schema.teacherReviews;
    const [row] = await this.run((db) => db.select().from(r).where(and(eq(r.appId, appId), eq(r.id, id))).limit(1));
    return row ?? null;
  }

  async getTeacherReviewOf(appId: string, teacherId: number, userId: number): Promise<TeacherReview | null> {
    const r = schema.teacherReviews;
    const [row] = await this.run((db) =>
      db
        .select()
        .from(r)
        .where(and(eq(r.appId, appId), eq(r.teacherId, teacherId), eq(r.userId, userId)))
        .limit(1),
    );
    return row ?? null;
  }

  async listTeacherReviews(input: { appId: string; teacherId?: number; hidden?: boolean; offset: number; limit: number }): Promise<{ items: TeacherReview[]; total: number }> {
    const r = schema.teacherReviews;
    const where = and(eq(r.appId, input.appId), input.teacherId !== undefined ? eq(r.teacherId, input.teacherId) : undefined, input.hidden !== undefined ? eq(r.hidden, input.hidden) : undefined);
    const [items, [total]] = await Promise.all([
      this.run((db) => db.select().from(r).where(where).orderBy(desc(r.createdAt), desc(r.id)).limit(input.limit).offset(input.offset)),
      this.run((db) => db.select({ n: count() }).from(r).where(where)),
    ]);
    return { items, total: Number(total?.n ?? 0) };
  }

  async countTeacherRatings(appId: string): Promise<{ teacherId: number; rating: number; count: number }[]> {
    const r = schema.teacherReviews;
    const rows = await this.run((db) =>
      db
        .select({ teacherId: r.teacherId, rating: r.rating, n: count() })
        .from(r)
        .where(and(eq(r.appId, appId), eq(r.hidden, false)))
        .groupBy(r.teacherId, r.rating),
    );
    return rows.map((row) => ({ teacherId: row.teacherId, rating: row.rating, count: Number(row.n) }));
  }

  async updateTeacherReview(appId: string, id: number, patch: { hidden: boolean; updatedAt: Date }): Promise<void> {
    const r = schema.teacherReviews;
    await this.run((db) => db.update(r).set(patch).where(and(eq(r.appId, appId), eq(r.id, id))));
  }

  async listCouriers(appId: string): Promise<Courier[]> {
    const t = schema.couriers;
    return this.run((db) => db.select().from(t).where(eq(t.appId, appId)).orderBy(asc(t.name), asc(t.id)));
  }

  async getCourier(appId: string, id: number): Promise<Courier | null> {
    const t = schema.couriers;
    const [row] = await this.run((db) => db.select().from(t).where(and(eq(t.appId, appId), eq(t.id, id))).limit(1));
    return row ?? null;
  }

  async findCourier(appId: string, who: { phone: string | null; email: string | null }): Promise<Courier | null> {
    const t = schema.couriers;
    const match = who.phone ? eq(t.phone, who.phone) : who.email ? eq(t.email, who.email.toLowerCase()) : null;
    if (!match) return null;
    const [row] = await this.run((db) => db.select().from(t).where(and(eq(t.appId, appId), match)).limit(1));
    return row ?? null;
  }

  async listCouriersByContact(who: { phone: string | null; email: string | null }): Promise<Courier[]> {
    const t = schema.couriers;
    const email = who.email?.toLowerCase() ?? null;
    const match = who.phone && email ? or(eq(t.phone, who.phone), eq(t.email, email)) : who.phone ? eq(t.phone, who.phone) : email ? eq(t.email, email) : null;
    if (!match) return [];
    return this.run((db) => db.select().from(t).where(match).limit(200));
  }

  async createCourier(input: CourierInput, now: Date): Promise<{ ok: true; courier: Courier } | { ok: false; reason: "duplicate" }> {
    const values = { ...input, driver: input.driver ?? null, onDuty: false, lat: null, lng: null, locatedAt: null, hubSignedInAt: null, createdAt: now, updatedAt: now };
    try {
      const [result] = await this.run((db) => db.insert(schema.couriers).values(values));
      return { ok: true, courier: { id: Number(result.insertId), ...values } };
    } catch (error) {
      if (errorCode(error) === "ER_DUP_ENTRY") return { ok: false, reason: "duplicate" };
      throw error;
    }
  }

  async updateCourier(appId: string, id: number, patch: CourierPatch, now: Date): Promise<{ ok: boolean; reason?: "duplicate" }> {
    const t = schema.couriers;
    try {
      const [result] = await this.run((db) => db.update(t).set({ ...patch, updatedAt: now }).where(and(eq(t.appId, appId), eq(t.id, id))));
      return { ok: result.affectedRows === 1 };
    } catch (error) {
      if (errorCode(error) === "ER_DUP_ENTRY") return { ok: false, reason: "duplicate" };
      throw error;
    }
  }

  async deleteCourier(appId: string, id: number, now: Date): Promise<void> {
    const s = schema.shipments;
    const t = schema.couriers;
    await this.run((db) =>
      db.transaction(async (tx) => {
        // Jobs they hadn't picked up yet wait for a courier again; the others keep the name.
        const waiting = await tx.select({ id: s.id, timeline: s.timeline }).from(s).where(and(eq(s.appId, appId), eq(s.courierId, id), eq(s.status, "assigned")));
        for (const row of waiting) {
          await tx
            .update(s)
            .set({ status: "pending", courierId: null, timeline: [...row.timeline, { status: "pending", at: now.toISOString(), by: "company" }], updatedAt: now })
            .where(and(eq(s.id, row.id), eq(s.status, "assigned")));
        }
        // 105.2 Rides they hadn't started look for another driver; the others keep the name (driver_id set to null by the foreign key).
        const r = schema.rides;
        await tx.update(r).set({ offeredTo: null, offerExpiresAt: null }).where(and(eq(r.appId, appId), eq(r.offeredTo, id)));
        const unstarted = await tx.select({ id: r.id, status: r.status, timeline: r.timeline }).from(r).where(and(eq(r.appId, appId), eq(r.driverId, id), inArray(r.status, ["accepted", "arrived"])));
        for (const row of unstarted) {
          await tx
            .update(r)
            .set({ status: "searching", driverId: null, driverName: null, searchingSince: now, timeline: [...row.timeline, { status: "searching", at: now.toISOString(), by: "company" }], updatedAt: now })
            .where(and(eq(r.id, row.id), eq(r.status, row.status)));
        }
        await tx.delete(t).where(and(eq(t.appId, appId), eq(t.id, id)));
      }),
    );
  }

  async createShipment(input: ShipmentInput): Promise<Shipment> {
    const [result] = await this.run((db) => db.insert(schema.shipments).values(input));
    return { id: Number(result.insertId), ...input };
  }

  async getShipment(appId: string, id: number): Promise<Shipment | null> {
    const t = schema.shipments;
    const [row] = await this.run((db) => db.select().from(t).where(and(eq(t.appId, appId), eq(t.id, id))).limit(1));
    return row ?? null;
  }

  async listShipments(query: ShipmentQuery): Promise<{ items: Shipment[]; total: number }> {
    const t = schema.shipments;
    const search = query.search?.trim() ?? "";
    const reference = /^s-?(\d{1,15})$/i.exec(search);
    const pattern = `%${search.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
    const where = and(
      eq(t.appId, query.appId),
      query.userId !== undefined ? eq(t.userId, query.userId) : undefined,
      query.notUserId !== undefined ? or(isNull(t.userId), ne(t.userId, query.notUserId)) : undefined,
      query.courierId !== undefined ? eq(t.courierId, query.courierId) : undefined,
      query.statuses ? inArray(t.status, query.statuses) : undefined,
      query.unassigned ? isNull(t.courierId) : undefined,
      query.since ? gte(t.createdAt, query.since) : undefined,
      query.updatedSince ? gte(t.updatedAt, query.updatedSince) : undefined,
      !search
        ? undefined
        : reference
          ? eq(t.id, Number(reference[1]))
          : or(like(t.senderName, pattern), like(t.senderPhone, pattern), like(t.recipientName, pattern), like(t.recipientPhone, pattern)),
    );
    const order = query.order === "newest" ? [desc(t.createdAt), desc(t.id)] : [asc(t.createdAt), asc(t.id)];
    return this.page(
      query,
      (db) =>
        db
          .select()
          .from(t)
          .where(where)
          .orderBy(...order)
          .limit(query.limit)
          .offset(query.offset),
      (db) => db.select({ n: count() }).from(t).where(where),
    );
  }

  async updateShipment(appId: string, id: number, patch: ShipmentPatch, expect: { statuses?: ShipmentStatus[]; courierId?: number | null } = {}): Promise<boolean> {
    const t = schema.shipments;
    if (Object.keys(patch).length === 0) return false;
    const [result] = await this.run((db) =>
      db
        .update(t)
        .set(patch)
        .where(
          and(
            eq(t.appId, appId),
            eq(t.id, id),
            expect.statuses ? inArray(t.status, expect.statuses) : undefined,
            expect.courierId === undefined ? undefined : expect.courierId === null ? isNull(t.courierId) : eq(t.courierId, expect.courierId),
          ),
        ),
    );
    return result.affectedRows === 1;
  }

  // 105.1 Food delivery from many restaurants

  /** A restaurant's columns without its menu (read on its own). */
  private restaurantColumns() {
    const { menu: _menu, dishNames: _dishNames, ...columns } = getTableColumns(schema.restaurants);
    void _menu;
    void _dishNames;
    return columns;
  }

  async listRestaurants(appId: string, filter: { q?: string } = {}): Promise<Restaurant[]> {
    const t = schema.restaurants;
    const q = filter.q?.trim().toLowerCase() ?? "";
    const pattern = `%${q.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
    return this.run((db) =>
      db
        .select(this.restaurantColumns())
        .from(t)
        .where(and(eq(t.appId, appId), q ? or(like(t.name, pattern), like(t.dishNames, pattern)) : undefined))
        .orderBy(asc(t.position), asc(t.id)),
    );
  }

  async getRestaurant(appId: string, id: number): Promise<Restaurant | null> {
    const t = schema.restaurants;
    const [row] = await this.run((db) => db.select(this.restaurantColumns()).from(t).where(and(eq(t.appId, appId), eq(t.id, id))).limit(1));
    return row ?? null;
  }

  async getRestaurantMenu(appId: string, id: number): Promise<RestaurantMenu | null> {
    const t = schema.restaurants;
    const [row] = await this.run((db) => db.select({ menu: t.menu }).from(t).where(and(eq(t.appId, appId), eq(t.id, id))).limit(1));
    return row?.menu ?? null;
  }

  async createRestaurant(input: RestaurantInput, menu: RestaurantMenu, now: Date): Promise<Restaurant> {
    const values = { ...vendorDefaults(input), busyUntil: null, ratingSum: 0, ratingCount: 0, createdAt: now, updatedAt: now };
    const [result] = await this.run((db) => db.insert(schema.restaurants).values({ ...values, menu, dishNames: dishNamesOf(menu) }));
    return { id: Number(result.insertId), ...values };
  }

  async updateRestaurant(appId: string, id: number, patch: RestaurantPatch, now: Date): Promise<void> {
    const t = schema.restaurants;
    const { appId: _ignored, ...rest } = patch as RestaurantPatch & { appId?: string };
    void _ignored;
    await this.run((db) => db.update(t).set({ ...rest, updatedAt: now }).where(and(eq(t.appId, appId), eq(t.id, id))));
  }

  async saveRestaurantMenu(appId: string, id: number, menu: RestaurantMenu, now: Date): Promise<void> {
    const t = schema.restaurants;
    await this.run((db) => db.update(t).set({ menu, dishNames: dishNamesOf(menu), updatedAt: now }).where(and(eq(t.appId, appId), eq(t.id, id))));
  }

  async deleteRestaurant(appId: string, id: number): Promise<void> {
    const t = schema.restaurants;
    // Its staff go with it (foreign key); its orders keep its name, their restaurant_id set to null.
    await this.run((db) => db.delete(t).where(and(eq(t.appId, appId), eq(t.id, id))));
  }

  async addRestaurantRating(appId: string, id: number, stars: number): Promise<void> {
    const t = schema.restaurants;
    await this.run((db) =>
      db
        .update(t)
        .set({ ratingSum: sql`${t.ratingSum} + ${stars}`, ratingCount: sql`${t.ratingCount} + 1` })
        .where(and(eq(t.appId, appId), eq(t.id, id))),
    );
  }

  async listRestaurantStaff(appId: string, restaurantId?: number): Promise<RestaurantStaff[]> {
    const t = schema.restaurantStaff;
    return this.run((db) =>
      db
        .select()
        .from(t)
        .where(and(eq(t.appId, appId), restaurantId === undefined ? undefined : eq(t.restaurantId, restaurantId)))
        .orderBy(asc(t.name), asc(t.id)),
    );
  }

  async findRestaurantStaff(appId: string, who: { phone: string | null; email: string | null }): Promise<RestaurantStaff | null> {
    const t = schema.restaurantStaff;
    const match = who.phone ? eq(t.phone, who.phone) : who.email ? eq(t.email, who.email.toLowerCase()) : null;
    if (!match) return null;
    const [row] = await this.run((db) => db.select().from(t).where(and(eq(t.appId, appId), match)).limit(1));
    return row ?? null;
  }

  async createRestaurantStaff(input: RestaurantStaffInput, now: Date): Promise<{ ok: true; staff: RestaurantStaff } | { ok: false; reason: "duplicate" }> {
    const values = { ...input, role: input.role ?? "manager", createdAt: now, updatedAt: now };
    try {
      const [result] = await this.run((db) => db.insert(schema.restaurantStaff).values(values));
      return { ok: true, staff: { id: Number(result.insertId), ...values } };
    } catch (error) {
      if (errorCode(error) === "ER_DUP_ENTRY") return { ok: false, reason: "duplicate" };
      throw error;
    }
  }

  async updateRestaurantStaff(appId: string, id: number, patch: Partial<Pick<RestaurantStaff, "name" | "phone" | "email" | "active">>, now: Date): Promise<{ ok: boolean; reason?: "duplicate" }> {
    const t = schema.restaurantStaff;
    try {
      const [result] = await this.run((db) => db.update(t).set({ ...patch, updatedAt: now }).where(and(eq(t.appId, appId), eq(t.id, id))));
      return { ok: result.affectedRows === 1 };
    } catch (error) {
      if (errorCode(error) === "ER_DUP_ENTRY") return { ok: false, reason: "duplicate" };
      throw error;
    }
  }

  async deleteRestaurantStaff(appId: string, id: number): Promise<void> {
    const t = schema.restaurantStaff;
    await this.run((db) => db.delete(t).where(and(eq(t.appId, appId), eq(t.id, id))));
  }

  // 115.3 The marketplace's catalogs

  private async ownsVendor(appId: string, vendorId: number): Promise<boolean> {
    const t = schema.restaurants;
    const [row] = await this.run((db) => db.select({ id: t.id }).from(t).where(and(eq(t.appId, appId), eq(t.id, vendorId))).limit(1));
    return row !== undefined;
  }

  async listMarketDepartments(appId: string, vendorId: number): Promise<MarketDepartment[]> {
    const t = schema.marketDepartments;
    return this.run((db) => db.select().from(t).where(and(eq(t.appId, appId), eq(t.vendorId, vendorId))).orderBy(asc(t.position), asc(t.id)));
  }

  async saveMarketDepartment(input: Omit<MarketDepartment, "id"> & { id: number | null }): Promise<MarketDepartment | null> {
    const t = schema.marketDepartments;
    if (!(await this.ownsVendor(input.appId, input.vendorId))) return null;
    const { id, ...values } = input;
    if (id === null) {
      const [result] = await this.run((db) => db.insert(t).values(values));
      return { id: Number(result.insertId), ...values };
    }
    const [result] = await this.run((db) => db.update(t).set({ name: values.name, imageAssetId: values.imageAssetId, position: values.position }).where(and(eq(t.appId, input.appId), eq(t.vendorId, input.vendorId), eq(t.id, id))));
    if (result.affectedRows !== 1) {
      const [row] = await this.run((db) => db.select({ id: t.id }).from(t).where(and(eq(t.appId, input.appId), eq(t.vendorId, input.vendorId), eq(t.id, id))).limit(1));
      if (!row) return null;
    }
    return { id, ...values };
  }

  async deleteMarketDepartment(appId: string, vendorId: number, id: number): Promise<void> {
    const t = schema.marketDepartments;
    // Its aisles go with it; its products' department and aisle are set to null (foreign keys).
    await this.run((db) => db.delete(t).where(and(eq(t.appId, appId), eq(t.vendorId, vendorId), eq(t.id, id))));
  }

  async listMarketAisles(appId: string, vendorId: number, departmentId?: number): Promise<MarketAisle[]> {
    const t = schema.marketAisles;
    return this.run((db) =>
      db
        .select()
        .from(t)
        .where(and(eq(t.appId, appId), eq(t.vendorId, vendorId), departmentId === undefined ? undefined : eq(t.departmentId, departmentId)))
        .orderBy(asc(t.position), asc(t.id)),
    );
  }

  async saveMarketAisle(input: Omit<MarketAisle, "id"> & { id: number | null }): Promise<MarketAisle | null> {
    const t = schema.marketAisles;
    const d = schema.marketDepartments;
    const [department] = await this.run((db) => db.select({ id: d.id }).from(d).where(and(eq(d.appId, input.appId), eq(d.vendorId, input.vendorId), eq(d.id, input.departmentId))).limit(1));
    if (!department) return null;
    const { id, ...values } = input;
    if (id === null) {
      const [result] = await this.run((db) => db.insert(t).values(values));
      return { id: Number(result.insertId), ...values };
    }
    const [row] = await this.run((db) => db.select({ id: t.id }).from(t).where(and(eq(t.appId, input.appId), eq(t.vendorId, input.vendorId), eq(t.id, id))).limit(1));
    if (!row) return null;
    await this.run((db) => db.update(t).set({ departmentId: values.departmentId, name: values.name, position: values.position }).where(and(eq(t.appId, input.appId), eq(t.id, id))));
    return { id, ...values };
  }

  async deleteMarketAisle(appId: string, vendorId: number, id: number): Promise<void> {
    const t = schema.marketAisles;
    await this.run((db) => db.delete(t).where(and(eq(t.appId, appId), eq(t.vendorId, vendorId), eq(t.id, id))));
  }

  async listMarketProducts(query: MarketProductQuery): Promise<{ items: MarketProduct[]; total: number }> {
    const t = schema.marketProducts;
    const q = query.q?.trim() ?? "";
    const code = query.code?.trim() ?? "";
    const pattern = `%${q.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
    const where = and(
      eq(t.appId, query.appId),
      eq(t.vendorId, query.vendorId),
      query.departmentId === undefined ? undefined : eq(t.departmentId, query.departmentId),
      query.aisleId === undefined ? undefined : eq(t.aisleId, query.aisleId),
      query.outOfStock === undefined ? undefined : eq(t.inStock, !query.outOfStock),
      query.withPhoto ? isNotNull(t.imageAssetId) : undefined,
      query.withoutPhoto ? isNull(t.imageAssetId) : undefined,
      code ? or(eq(t.barcode, code), eq(t.sku, code)) : undefined,
      q ? or(like(t.name, pattern), like(t.brand, pattern), like(t.description, pattern)) : undefined,
    );
    const [items, totals] = await Promise.all([
      this.run((db) =>
        db
          .select()
          .from(t)
          .where(where)
          .orderBy(desc(t.inStock), asc(t.position), asc(t.id))
          .limit(query.perPage)
          .offset((query.page - 1) * query.perPage),
      ),
      this.run((db) => db.select({ n: count() }).from(t).where(where)),
    ]);
    return { items, total: Number(totals[0]?.n ?? 0) };
  }

  async listMarketProductsAwaitingPhoto(limit: number, only?: { appId: string; vendorId: number }): Promise<MarketProduct[]> {
    const t = schema.marketProducts;
    return this.run((db) =>
      db
        .select()
        .from(t)
        .where(and(isNull(t.imageAssetId), isNull(t.photoError), isNotNull(t.imageUrl), only ? and(eq(t.appId, only.appId), eq(t.vendorId, only.vendorId)) : undefined))
        .orderBy(asc(t.id))
        .limit(limit),
    );
  }

  async getMarketProduct(appId: string, id: number): Promise<MarketProduct | null> {
    const t = schema.marketProducts;
    const [row] = await this.run((db) => db.select().from(t).where(and(eq(t.appId, appId), eq(t.id, id))).limit(1));
    return row ?? null;
  }

  async createMarketProduct(input: MarketProductInput, now: Date): Promise<{ ok: true; product: MarketProduct } | { ok: false; reason: "duplicate_sku" }> {
    const values = { ...input, createdAt: now, updatedAt: now };
    try {
      const [result] = await this.run((db) => db.insert(schema.marketProducts).values(values));
      return { ok: true, product: { id: Number(result.insertId), ...values } };
    } catch (error) {
      if (errorCode(error) === "ER_DUP_ENTRY") return { ok: false, reason: "duplicate_sku" };
      throw error;
    }
  }

  async updateMarketProduct(appId: string, id: number, patch: Partial<Omit<MarketProductInput, "appId" | "vendorId">>, now: Date): Promise<{ ok: boolean; reason?: "duplicate_sku" }> {
    const t = schema.marketProducts;
    const { appId: _a, vendorId: _v, ...rest } = patch as typeof patch & { appId?: string; vendorId?: number };
    void _a;
    void _v;
    try {
      const [result] = await this.run((db) => db.update(t).set({ ...rest, updatedAt: now }).where(and(eq(t.appId, appId), eq(t.id, id))));
      if (result.affectedRows === 1) return { ok: true };
      return { ok: (await this.getMarketProduct(appId, id)) !== null };
    } catch (error) {
      if (errorCode(error) === "ER_DUP_ENTRY") return { ok: false, reason: "duplicate_sku" };
      throw error;
    }
  }

  async deleteMarketProduct(appId: string, id: number): Promise<void> {
    const t = schema.marketProducts;
    await this.run((db) => db.delete(t).where(and(eq(t.appId, appId), eq(t.id, id))));
  }

  async upsertMarketProducts(appId: string, vendorId: number, rows: Omit<MarketProductInput, "appId" | "vendorId">[], now: Date): Promise<{ created: number; updated: number }> {
    const t = schema.marketProducts;
    if (rows.length === 0 || !(await this.ownsVendor(appId, vendorId))) return { created: 0, updated: 0 };
    let created = 0;
    let updated = 0;
    // A few hundred rows at a time: the vendor's matching products by SKU or barcode, then updates and inserts.
    for (let start = 0; start < rows.length; start += 500) {
      const chunk = rows.slice(start, start + 500);
      const skus = chunk.flatMap((r) => (r.sku !== null ? [r.sku] : []));
      const barcodes = chunk.flatMap((r) => (r.sku === null && r.barcode !== null ? [r.barcode] : []));
      const found =
        skus.length + barcodes.length === 0
          ? []
          : await this.run((db) =>
              db
                .select({ id: t.id, sku: t.sku, barcode: t.barcode })
                .from(t)
                .where(and(eq(t.appId, appId), eq(t.vendorId, vendorId), or(skus.length ? inArray(t.sku, skus) : undefined, barcodes.length ? inArray(t.barcode, barcodes) : undefined))),
            );
      const bySku = new Map(found.flatMap((f) => (f.sku !== null ? [[f.sku, f.id] as const] : [])));
      const byBarcode = new Map(found.flatMap((f) => (f.barcode !== null ? [[f.barcode, f.id] as const] : [])));
      const inserts: (typeof t.$inferInsert)[] = [];
      for (const row of chunk) {
        const id = (row.sku !== null ? bySku.get(row.sku) : undefined) ?? (row.sku === null && row.barcode !== null ? byBarcode.get(row.barcode) : undefined);
        if (id !== undefined) {
          await this.run((db) => db.update(t).set({ ...row, updatedAt: now }).where(and(eq(t.appId, appId), eq(t.id, id))));
          updated += 1;
        } else {
          inserts.push({ ...row, appId, vendorId, createdAt: now, updatedAt: now });
          if (row.sku !== null) bySku.set(row.sku, -1);
        }
      }
      if (inserts.length) {
        await this.run((db) => db.insert(t).values(inserts));
        created += inserts.length;
      }
    }
    return { created, updated };
  }

  // 115.3 The marketplace's orders, complaints and wallet

  async createMarketOrder(input: MarketOrderInput): Promise<MarketOrder> {
    const [result] = await this.run((db) => db.insert(schema.marketOrders).values({ ...input, total: input.money.total }));
    return { id: Number(result.insertId), ...input };
  }

  private marketOrderColumns() {
    const { total: _total, ...columns } = getTableColumns(schema.marketOrders);
    void _total;
    return columns;
  }

  async getMarketOrder(appId: string, id: number): Promise<MarketOrder | null> {
    const t = schema.marketOrders;
    const [row] = await this.run((db) => db.select(this.marketOrderColumns()).from(t).where(and(eq(t.appId, appId), eq(t.id, id))).limit(1));
    return row ?? null;
  }

  async listMarketOrders(query: MarketOrderQuery): Promise<{ items: MarketOrder[]; total: number }> {
    const t = schema.marketOrders;
    const where = and(
      eq(t.appId, query.appId),
      query.userId !== undefined ? eq(t.userId, query.userId) : undefined,
      query.vendorId !== undefined ? eq(t.vendorId, query.vendorId) : undefined,
      query.statuses ? inArray(t.status, query.statuses) : undefined,
      query.completedSince ? gte(t.completedAt, query.completedSince) : undefined,
      query.completedUntil ? lt(t.completedAt, query.completedUntil) : undefined,
      query.createdSince ? gte(t.createdAt, query.createdSince) : undefined,
    );
    const order = query.order === "oldest" ? [asc(t.createdAt), asc(t.id)] : [desc(t.createdAt), desc(t.id)];
    return this.page(
      query,
      (db) =>
        db
          .select(this.marketOrderColumns())
          .from(t)
          .where(where)
          .orderBy(...order)
          .limit(query.limit)
          .offset(query.offset),
      (db) => db.select({ n: count() }).from(t).where(where),
    );
  }

  async updateMarketOrder(appId: string, id: number, patch: MarketOrderPatch, expect: { statuses?: MarketOrderStatus[] } = {}): Promise<boolean> {
    const t = schema.marketOrders;
    if (Object.keys(patch).length === 0) return false;
    const values = patch.money ? { ...patch, total: patch.money.total } : patch;
    const [result] = await this.run((db) =>
      db
        .update(t)
        .set(values)
        .where(and(eq(t.appId, appId), eq(t.id, id), expect.statuses ? inArray(t.status, expect.statuses) : undefined)),
    );
    return result.affectedRows === 1;
  }

  async deleteMarketOrders(appId: string, ids: number[]): Promise<number> {
    if (ids.length === 0) return 0;
    const o = schema.marketOrders;
    const c = schema.marketComplaints;
    const u = schema.marketCouponUses;
    const w = schema.walletEntries;
    return this.run((db) =>
      db.transaction(async (tx) => {
        await tx.delete(c).where(and(eq(c.appId, appId), inArray(c.orderId, ids)));
        await tx.delete(u).where(and(eq(u.appId, appId), inArray(u.orderId, ids)));
        await tx.delete(w).where(and(eq(w.appId, appId), inArray(w.orderId, ids)));
        const [result] = await tx.delete(o).where(and(eq(o.appId, appId), inArray(o.id, ids)));
        return result.affectedRows;
      }),
    );
  }

  async createMarketComplaint(input: MarketComplaintInput): Promise<MarketComplaint> {
    const [result] = await this.run((db) => db.insert(schema.marketComplaints).values(input));
    return { id: Number(result.insertId), ...input };
  }

  async getMarketComplaint(appId: string, id: number): Promise<MarketComplaint | null> {
    const t = schema.marketComplaints;
    const [row] = await this.run((db) => db.select().from(t).where(and(eq(t.appId, appId), eq(t.id, id))).limit(1));
    return row ?? null;
  }

  async listMarketComplaints(query: MarketComplaintQuery): Promise<{ items: MarketComplaint[]; total: number }> {
    const t = schema.marketComplaints;
    const where = and(
      eq(t.appId, query.appId),
      query.userId !== undefined ? eq(t.userId, query.userId) : undefined,
      query.vendorId !== undefined ? eq(t.vendorId, query.vendorId) : undefined,
      query.orderId !== undefined ? eq(t.orderId, query.orderId) : undefined,
      query.statuses ? inArray(t.status, query.statuses) : undefined,
      query.assignee !== undefined ? eq(t.assignee, query.assignee) : undefined,
    );
    return this.page(
      query,
      (db) => db.select().from(t).where(where).orderBy(desc(t.createdAt), desc(t.id)).limit(query.limit).offset(query.offset),
      (db) => db.select({ n: count() }).from(t).where(where),
    );
  }

  async updateMarketComplaint(appId: string, id: number, patch: MarketComplaintPatch): Promise<boolean> {
    const t = schema.marketComplaints;
    if (Object.keys(patch).length === 0) return false;
    const [result] = await this.run((db) => db.update(t).set(patch).where(and(eq(t.appId, appId), eq(t.id, id))));
    if (result.affectedRows === 1) return true;
    return (await this.getMarketComplaint(appId, id)) !== null;
  }

  async addWalletEntry(entry: Omit<WalletEntry, "id">): Promise<{ ok: true; entry: WalletEntry } | { ok: false; reason: "duplicate" | "insufficient" }> {
    const t = schema.walletEntries;
    try {
      return await this.run((db) =>
        db.transaction(async (tx) => {
          if (entry.amount < 0) {
            // The person's entries are locked while the balance is read, so two payments can't both spend it.
            const rows = await tx.select({ amount: t.amount }).from(t).where(and(eq(t.appId, entry.appId), eq(t.userId, entry.userId))).for("update");
            if (rows.reduce((sum, r) => sum + r.amount, 0) + entry.amount < 0) return { ok: false as const, reason: "insufficient" as const };
          }
          const [result] = await tx.insert(t).values(entry);
          return { ok: true as const, entry: { id: Number(result.insertId), ...entry } };
        }),
      );
    } catch (error) {
      if (errorCode(error) === "ER_DUP_ENTRY") return { ok: false, reason: "duplicate" };
      throw error;
    }
  }

  async walletBalance(appId: string, userId: number): Promise<number> {
    const t = schema.walletEntries;
    const [row] = await this.run((db) => db.select({ sum: sql<string | null>`sum(${t.amount})` }).from(t).where(and(eq(t.appId, appId), eq(t.userId, userId))));
    return Number(row?.sum ?? 0);
  }

  async listWalletEntries(appId: string, userId: number, page: { limit: number; offset: number }): Promise<{ items: WalletEntry[]; total: number }> {
    const t = schema.walletEntries;
    const where = and(eq(t.appId, appId), eq(t.userId, userId));
    const [items, totals] = await Promise.all([
      this.run((db) => db.select().from(t).where(where).orderBy(desc(t.createdAt), desc(t.id)).limit(page.limit).offset(page.offset)),
      this.run((db) => db.select({ n: count() }).from(t).where(where)),
    ]);
    return { items, total: Number(totals[0]?.n ?? 0) };
  }

  // 115.3 (part 3) Coupons, the club, joining forms and the vendors' web sign-in

  async createMarketCoupon(input: MarketCouponInput): Promise<MarketCoupon | null> {
    // 115.18 The vendor's fields as the database keeps them when left out.
    const values = { productIds: null, createdByVendorId: null, ownerPaused: false, ...input, code: input.code === null ? null : input.code.toUpperCase() };
    try {
      const [result] = await this.run((db) => db.insert(schema.marketCoupons).values(values));
      return { id: Number(result.insertId), ...values };
    } catch (error) {
      if (errorCode(error) === "ER_DUP_ENTRY") return null;
      throw error;
    }
  }

  async getMarketCoupon(appId: string, id: number): Promise<MarketCoupon | null> {
    const t = schema.marketCoupons;
    const [row] = await this.run((db) => db.select().from(t).where(and(eq(t.appId, appId), eq(t.id, id))).limit(1));
    return row ?? null;
  }

  async findMarketCouponByCode(appId: string, code: string): Promise<MarketCoupon | null> {
    const t = schema.marketCoupons;
    const [row] = await this.run((db) => db.select().from(t).where(and(eq(t.appId, appId), eq(t.code, code.trim().toUpperCase()))).limit(1));
    return row ?? null;
  }

  async listMarketCoupons(appId: string, query: { active?: boolean; automatic?: boolean; createdByVendorId?: number } = {}): Promise<MarketCoupon[]> {
    const t = schema.marketCoupons;
    return this.run((db) =>
      db
        .select()
        .from(t)
        .where(
          and(
            eq(t.appId, appId),
            // 115.18 What the owner paused isn't active, whatever its own switch says.
            query.active === undefined ? undefined : query.active ? and(eq(t.active, true), eq(t.ownerPaused, false)) : or(eq(t.active, false), eq(t.ownerPaused, true)),
            query.automatic === undefined ? undefined : query.automatic ? isNull(t.code) : isNotNull(t.code),
            query.createdByVendorId === undefined ? undefined : eq(t.createdByVendorId, query.createdByVendorId),
          ),
        )
        .orderBy(desc(t.createdAt), desc(t.id)),
    );
  }

  async updateMarketCoupon(appId: string, id: number, patch: MarketCouponPatch): Promise<boolean> {
    const t = schema.marketCoupons;
    if (Object.keys(patch).length === 0) return false;
    const values = patch.code !== undefined && patch.code !== null ? { ...patch, code: patch.code.toUpperCase() } : patch;
    try {
      const [result] = await this.run((db) => db.update(t).set(values).where(and(eq(t.appId, appId), eq(t.id, id))));
      if (result.affectedRows === 1) return true;
      return (await this.getMarketCoupon(appId, id)) !== null;
    } catch (error) {
      if (errorCode(error) === "ER_DUP_ENTRY") return false;
      throw error;
    }
  }

  async deleteMarketCoupon(appId: string, id: number): Promise<boolean> {
    const t = schema.marketCoupons;
    const [result] = await this.run((db) => db.delete(t).where(and(eq(t.appId, appId), eq(t.id, id))));
    return result.affectedRows === 1;
  }

  async useMarketCoupon(use: Omit<MarketCouponUse, "id">, limits: { usesLimit: number | null; perUserLimit: number | null }): Promise<MarketCouponUseResult> {
    const c = schema.marketCoupons;
    const u = schema.marketCouponUses;
    try {
      return await this.run((db) =>
        db.transaction(async (tx) => {
          // The coupon's row is locked while its uses are counted, so two orders can't both take the last one.
          const [coupon] = await tx.select({ id: c.id }).from(c).where(and(eq(c.appId, use.appId), eq(c.id, use.couponId))).for("update");
          if (!coupon) return { ok: false as const, reason: "used_up" as const };
          const [already] = await tx.select({ n: count() }).from(u).where(and(eq(u.couponId, use.couponId), eq(u.orderId, use.orderId)));
          if (Number(already?.n ?? 0) > 0) return { ok: false as const, reason: "duplicate" as const };
          if (limits.usesLimit !== null) {
            const [all] = await tx.select({ n: count() }).from(u).where(eq(u.couponId, use.couponId));
            if (Number(all?.n ?? 0) >= limits.usesLimit) return { ok: false as const, reason: "used_up" as const };
          }
          if (limits.perUserLimit !== null && use.userId !== null) {
            const [mine] = await tx.select({ n: count() }).from(u).where(and(eq(u.couponId, use.couponId), eq(u.userId, use.userId)));
            if (Number(mine?.n ?? 0) >= limits.perUserLimit) return { ok: false as const, reason: "user_limit" as const };
          }
          const [result] = await tx.insert(u).values(use);
          return { ok: true as const, use: { id: Number(result.insertId), ...use } };
        }),
      );
    } catch (error) {
      if (errorCode(error) === "ER_DUP_ENTRY") return { ok: false, reason: "duplicate" };
      throw error;
    }
  }

  async releaseMarketCouponUse(appId: string, couponId: number, orderId: number): Promise<boolean> {
    const u = schema.marketCouponUses;
    const [result] = await this.run((db) => db.delete(u).where(and(eq(u.appId, appId), eq(u.couponId, couponId), eq(u.orderId, orderId))));
    return result.affectedRows > 0;
  }

  async countMarketCouponUses(appId: string, couponId: number, userId?: number): Promise<number> {
    const u = schema.marketCouponUses;
    const [row] = await this.run((db) =>
      db
        .select({ n: count() })
        .from(u)
        .where(and(eq(u.appId, appId), eq(u.couponId, couponId), userId !== undefined ? eq(u.userId, userId) : undefined)),
    );
    return Number(row?.n ?? 0);
  }

  async createMarketClubPlan(input: MarketClubPlanInput): Promise<MarketClubPlan> {
    const [result] = await this.run((db) => db.insert(schema.marketClubPlans).values(input));
    return { id: Number(result.insertId), ...input };
  }

  async getMarketClubPlan(appId: string, id: number): Promise<MarketClubPlan | null> {
    const t = schema.marketClubPlans;
    const [row] = await this.run((db) => db.select().from(t).where(and(eq(t.appId, appId), eq(t.id, id))).limit(1));
    return row ?? null;
  }

  async listMarketClubPlans(appId: string): Promise<MarketClubPlan[]> {
    const t = schema.marketClubPlans;
    return this.run((db) => db.select().from(t).where(eq(t.appId, appId)).orderBy(asc(t.position), asc(t.id)));
  }

  async updateMarketClubPlan(appId: string, id: number, patch: MarketClubPlanPatch): Promise<boolean> {
    const t = schema.marketClubPlans;
    if (Object.keys(patch).length === 0) return false;
    const [result] = await this.run((db) => db.update(t).set(patch).where(and(eq(t.appId, appId), eq(t.id, id))));
    if (result.affectedRows === 1) return true;
    return (await this.getMarketClubPlan(appId, id)) !== null;
  }

  async deleteMarketClubPlan(appId: string, id: number): Promise<boolean> {
    const t = schema.marketClubPlans;
    const [result] = await this.run((db) => db.delete(t).where(and(eq(t.appId, appId), eq(t.id, id))));
    return result.affectedRows === 1;
  }

  async getMarketClubMember(appId: string, userId: number): Promise<MarketClubMember | null> {
    const t = schema.marketClubMembers;
    const [row] = await this.run((db) => db.select().from(t).where(and(eq(t.appId, appId), eq(t.userId, userId))).limit(1));
    return row ?? null;
  }

  async saveMarketClubMember(member: MarketClubMemberInput, now: Date): Promise<MarketClubMember> {
    const t = schema.marketClubMembers;
    const { appId: _appId, userId: _userId, ...changes } = member;
    void _appId;
    void _userId;
    await this.run((db) =>
      db
        .insert(t)
        .values({ ...member, createdAt: now, updatedAt: now })
        .onDuplicateKeyUpdate({ set: { ...changes, updatedAt: now } }),
    );
    return (await this.getMarketClubMember(member.appId, member.userId))!;
  }

  async listMarketClubMembers(appId: string, query: { status?: MarketClubMember["status"]; planId?: number; limit: number; offset: number }): Promise<{ items: MarketClubMember[]; total: number }> {
    const t = schema.marketClubMembers;
    const where = and(eq(t.appId, appId), query.status !== undefined ? eq(t.status, query.status) : undefined, query.planId !== undefined ? eq(t.planId, query.planId) : undefined);
    const [items, totals] = await Promise.all([
      this.run((db) => db.select().from(t).where(where).orderBy(desc(t.createdAt), desc(t.id)).limit(query.limit).offset(query.offset)),
      this.run((db) => db.select({ n: count() }).from(t).where(where)),
    ]);
    return { items, total: Number(totals[0]?.n ?? 0) };
  }

  async addMarketClubSaving(appId: string, userId: number, amount: number, now: Date): Promise<void> {
    const t = schema.marketClubMembers;
    await this.run((db) =>
      db
        .update(t)
        .set({ saved: sql`${t.saved} + ${amount}`, updatedAt: now })
        .where(and(eq(t.appId, appId), eq(t.userId, userId))),
    );
  }

  async createMarketApplicationForm(input: MarketApplicationFormInput): Promise<MarketApplicationForm> {
    const [result] = await this.run((db) => db.insert(schema.marketApplicationForms).values(input));
    return { id: Number(result.insertId), ...input };
  }

  async getMarketApplicationForm(appId: string, id: number): Promise<MarketApplicationForm | null> {
    const t = schema.marketApplicationForms;
    const [row] = await this.run((db) => db.select().from(t).where(and(eq(t.appId, appId), eq(t.id, id))).limit(1));
    return row ?? null;
  }

  async findMarketApplicationFormByToken(token: string): Promise<MarketApplicationForm | null> {
    const t = schema.marketApplicationForms;
    const [row] = await this.run((db) => db.select().from(t).where(eq(t.token, token)).limit(1));
    return row ?? null;
  }

  async listMarketApplicationForms(appId: string): Promise<MarketApplicationForm[]> {
    const t = schema.marketApplicationForms;
    return this.run((db) => db.select().from(t).where(eq(t.appId, appId)).orderBy(asc(t.createdAt), asc(t.id)));
  }

  async updateMarketApplicationForm(appId: string, id: number, patch: MarketApplicationFormPatch): Promise<boolean> {
    const t = schema.marketApplicationForms;
    if (Object.keys(patch).length === 0) return false;
    const [result] = await this.run((db) => db.update(t).set(patch).where(and(eq(t.appId, appId), eq(t.id, id))));
    if (result.affectedRows === 1) return true;
    return (await this.getMarketApplicationForm(appId, id)) !== null;
  }

  async deleteMarketApplicationForm(appId: string, id: number): Promise<boolean> {
    const t = schema.marketApplicationForms;
    const [result] = await this.run((db) => db.delete(t).where(and(eq(t.appId, appId), eq(t.id, id))));
    return result.affectedRows === 1;
  }

  async createMarketApplication(input: MarketApplicationInput): Promise<MarketApplication> {
    const values = { ...input, email: input.email.toLowerCase() };
    const [result] = await this.run((db) => db.insert(schema.marketApplications).values(values));
    return { id: Number(result.insertId), ...values };
  }

  async getMarketApplication(appId: string, id: number): Promise<MarketApplication | null> {
    const t = schema.marketApplications;
    const [row] = await this.run((db) => db.select().from(t).where(and(eq(t.appId, appId), eq(t.id, id))).limit(1));
    return row ?? null;
  }

  async listMarketApplications(appId: string, query: { formId?: number; statuses?: MarketApplicationStatus[]; email?: string; limit: number; offset: number }): Promise<{ items: MarketApplication[]; total: number }> {
    const t = schema.marketApplications;
    const where = and(
      eq(t.appId, appId),
      query.formId !== undefined ? eq(t.formId, query.formId) : undefined,
      query.statuses ? inArray(t.status, query.statuses) : undefined,
      query.email !== undefined ? eq(t.email, query.email.toLowerCase()) : undefined,
    );
    const [items, totals] = await Promise.all([
      this.run((db) => db.select().from(t).where(where).orderBy(desc(t.createdAt), desc(t.id)).limit(query.limit).offset(query.offset)),
      this.run((db) => db.select({ n: count() }).from(t).where(where)),
    ]);
    return { items, total: Number(totals[0]?.n ?? 0) };
  }

  async updateMarketApplication(appId: string, id: number, patch: MarketApplicationPatch, expect?: { statuses: MarketApplicationStatus[] }): Promise<boolean> {
    const t = schema.marketApplications;
    if (Object.keys(patch).length === 0) return false;
    const [result] = await this.run((db) =>
      db
        .update(t)
        .set(patch)
        .where(and(eq(t.appId, appId), eq(t.id, id), expect ? inArray(t.status, expect.statuses) : undefined)),
    );
    if (result.affectedRows === 1) return true;
    if (expect) return false;
    return (await this.getMarketApplication(appId, id)) !== null;
  }

  async createVendorWebChallenge(challenge: VendorWebChallenge): Promise<void> {
    await this.run((db) => db.insert(schema.vendorWebChallenges).values(challenge));
  }

  async getVendorWebChallenge(tokenHash: string): Promise<VendorWebChallenge | null> {
    const c = schema.vendorWebChallenges;
    const [row] = await this.run((db) => db.select().from(c).where(eq(c.tokenHash, tokenHash)).limit(1));
    return row ?? null;
  }

  async addVendorWebChallengeAttempt(tokenHash: string): Promise<number> {
    const c = schema.vendorWebChallenges;
    await this.run((db) => db.update(c).set({ attempts: sql`${c.attempts} + 1` }).where(eq(c.tokenHash, tokenHash)));
    const challenge = await this.getVendorWebChallenge(tokenHash);
    return challenge ? challenge.attempts : Number.MAX_SAFE_INTEGER;
  }

  async deleteVendorWebChallenge(tokenHash: string): Promise<void> {
    await this.run((db) => db.delete(schema.vendorWebChallenges).where(eq(schema.vendorWebChallenges.tokenHash, tokenHash)));
  }

  async createVendorWebSession(session: VendorWebSession): Promise<void> {
    await this.run((db) => db.insert(schema.vendorWebSessions).values(session));
  }

  async getVendorWebSession(idHash: string): Promise<VendorWebSession | null> {
    const t = schema.vendorWebSessions;
    const [row] = await this.run((db) => db.select().from(t).where(eq(t.idHash, idHash)).limit(1));
    return row ?? null;
  }

  async touchVendorWebSession(idHash: string, lastSeenAt: Date): Promise<void> {
    const t = schema.vendorWebSessions;
    await this.run((db) => db.update(t).set({ lastSeenAt }).where(eq(t.idHash, idHash)));
  }

  async deleteVendorWebSession(idHash: string): Promise<void> {
    await this.run((db) => db.delete(schema.vendorWebSessions).where(eq(schema.vendorWebSessions.idHash, idHash)));
  }

  async deleteVendorWebSessionsOfStaff(appId: string, staffId: number): Promise<number> {
    const t = schema.vendorWebSessions;
    const [result] = await this.run((db) => db.delete(t).where(and(eq(t.appId, appId), eq(t.staffId, staffId))));
    return result.affectedRows;
  }

  async purgeVendorWeb(now: Date): Promise<void> {
    await this.run((db) => db.delete(schema.vendorWebChallenges).where(lte(schema.vendorWebChallenges.expiresAt, now)));
    await this.run((db) => db.delete(schema.vendorWebSessions).where(lte(schema.vendorWebSessions.expiresAt, now)));
  }

  async createFoodOrder(input: FoodOrderInput): Promise<FoodOrder> {
    const [result] = await this.run((db) => db.insert(schema.foodOrders).values(input));
    return { id: Number(result.insertId), ...input };
  }

  async getFoodOrder(appId: string, id: number): Promise<FoodOrder | null> {
    const t = schema.foodOrders;
    const [row] = await this.run((db) => db.select().from(t).where(and(eq(t.appId, appId), eq(t.id, id))).limit(1));
    return row ?? null;
  }

  async listFoodOrders(query: FoodOrderQuery): Promise<{ items: FoodOrder[]; total: number }> {
    const t = schema.foodOrders;
    const search = query.search?.trim() ?? "";
    const reference = /^f-?(\d{1,15})$/i.exec(search);
    const pattern = `%${search.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
    const where = and(
      eq(t.appId, query.appId),
      query.userId !== undefined ? eq(t.userId, query.userId) : undefined,
      query.notUserId !== undefined ? or(isNull(t.userId), ne(t.userId, query.notUserId)) : undefined,
      query.restaurantId !== undefined ? eq(t.restaurantId, query.restaurantId) : undefined,
      query.statuses ? inArray(t.status, query.statuses) : undefined,
      query.since ? gte(t.createdAt, query.since) : undefined,
      query.until ? lt(t.createdAt, query.until) : undefined,
      query.updatedSince ? gte(t.updatedAt, query.updatedSince) : undefined,
      !search ? undefined : reference ? eq(t.id, Number(reference[1])) : or(like(t.customerName, pattern), like(t.customerPhone, pattern), like(t.restaurantName, pattern)),
    );
    const order = query.order === "newest" ? [desc(t.createdAt), desc(t.id)] : [asc(t.createdAt), asc(t.id)];
    return this.page(
      query,
      (db) =>
        db
          .select()
          .from(t)
          .where(where)
          .orderBy(...order)
          .limit(query.limit)
          .offset(query.offset),
      (db) => db.select({ n: count() }).from(t).where(where),
    );
  }

  async updateFoodOrder(appId: string, id: number, patch: FoodOrderPatch, expect: { statuses?: FoodOrderStatus[] } = {}): Promise<boolean> {
    const t = schema.foodOrders;
    if (Object.keys(patch).length === 0) return false;
    const [result] = await this.run((db) =>
      db
        .update(t)
        .set(patch)
        .where(and(eq(t.appId, appId), eq(t.id, id), expect.statuses ? inArray(t.status, expect.statuses) : undefined)),
    );
    return result.affectedRows === 1;
  }

  async foodStatement(appId: string, since: Date, until: Date): Promise<FoodStatementRow[]> {
    const t = schema.foodOrders;
    const rows = await this.run((db) =>
      db
        .select({
          restaurantId: t.restaurantId,
          restaurantName: sql<string>`max(${t.restaurantName})`,
          orders: count(),
          subtotalCents: sql<string>`sum(${t.subtotalCents})`,
          deliveryFeeCents: sql<string>`sum(${t.deliveryFeeCents})`,
          commissionCents: sql<string>`sum(${t.commissionCents})`,
          cashSubtotalCents: sql<string>`sum(case when ${t.paymentMethod} = 'cash' then ${t.subtotalCents} else 0 end)`,
        })
        .from(t)
        .where(and(eq(t.appId, appId), eq(t.status, "delivered"), gte(t.createdAt, since), lt(t.createdAt, until)))
        .groupBy(t.restaurantId, sql`case when ${t.restaurantId} is null then ${t.restaurantName} else '' end`),
    );
    return rows
      .map((r) => {
        const subtotalCents = Number(r.subtotalCents ?? 0);
        const cashSubtotalCents = Number(r.cashSubtotalCents ?? 0);
        return {
          restaurantId: r.restaurantId,
          restaurantName: r.restaurantName,
          orders: r.orders,
          subtotalCents,
          deliveryFeeCents: Number(r.deliveryFeeCents ?? 0),
          commissionCents: Number(r.commissionCents ?? 0),
          cashSubtotalCents,
          cardSubtotalCents: subtotalCents - cashSubtotalCents,
        };
      })
      .sort((a, b) => b.subtotalCents - a.subtotalCents || a.restaurantName.localeCompare(b.restaurantName));
  }
  // 105.2 Ride hailing

  async listVehicleTypes(appId: string): Promise<VehicleType[]> {
    const t = schema.vehicleTypes;
    return this.run((db) => db.select().from(t).where(eq(t.appId, appId)).orderBy(asc(t.position), asc(t.id)));
  }

  async getVehicleType(appId: string, id: number): Promise<VehicleType | null> {
    const t = schema.vehicleTypes;
    const [row] = await this.run((db) => db.select().from(t).where(and(eq(t.appId, appId), eq(t.id, id))).limit(1));
    return row ?? null;
  }

  async createVehicleType(input: VehicleTypeInput, now: Date): Promise<VehicleType> {
    const values = { ...input, createdAt: now, updatedAt: now };
    const [result] = await this.run((db) => db.insert(schema.vehicleTypes).values(values));
    return { id: Number(result.insertId), ...values };
  }

  async updateVehicleType(appId: string, id: number, patch: Partial<VehicleTypeInput>, now: Date): Promise<void> {
    const { appId: _ignored, ...rest } = patch;
    void _ignored;
    const t = schema.vehicleTypes;
    await this.run((db) => db.update(t).set({ ...rest, updatedAt: now }).where(and(eq(t.appId, appId), eq(t.id, id))));
  }

  async deleteVehicleType(appId: string, id: number, now: Date): Promise<void> {
    const t = schema.vehicleTypes;
    const c = schema.couriers;
    await this.run((db) =>
      db.transaction(async (tx) => {
        // Rides keep its name (vehicle_type_id set to null by the foreign key); its drivers have none.
        const drivers = await tx.select({ id: c.id, driver: c.driver }).from(c).where(and(eq(c.appId, appId), isNotNull(c.driver)));
        for (const row of drivers) {
          if (row.driver?.vehicleTypeId === id) await tx.update(c).set({ driver: { ...row.driver, vehicleTypeId: null }, updatedAt: now }).where(eq(c.id, row.id));
        }
        await tx.delete(t).where(and(eq(t.appId, appId), eq(t.id, id)));
      }),
    );
  }

  async createRide(input: RideInput): Promise<Ride> {
    const [result] = await this.run((db) => db.insert(schema.rides).values(input));
    return { id: Number(result.insertId), ...input };
  }

  async getRide(appId: string, id: number): Promise<Ride | null> {
    const t = schema.rides;
    const [row] = await this.run((db) => db.select().from(t).where(and(eq(t.appId, appId), eq(t.id, id))).limit(1));
    return row ?? null;
  }

  async findRideByShareToken(token: string): Promise<Ride | null> {
    if (!token) return null;
    const t = schema.rides;
    const [row] = await this.run((db) => db.select().from(t).where(eq(t.shareToken, token)).limit(1));
    return row ?? null;
  }

  async listRides(query: RideQuery): Promise<{ items: Ride[]; total: number }> {
    const t = schema.rides;
    const search = query.search?.trim() ?? "";
    const reference = /^r-?(\d{1,15})$/i.exec(search);
    const pattern = `%${search.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
    const where = and(
      eq(t.appId, query.appId),
      query.userId !== undefined ? eq(t.userId, query.userId) : undefined,
      query.notUserId !== undefined ? or(isNull(t.userId), ne(t.userId, query.notUserId)) : undefined,
      query.notRiderName !== undefined ? ne(t.riderName, query.notRiderName) : undefined,
      query.driverId !== undefined ? eq(t.driverId, query.driverId) : undefined,
      query.offeredTo !== undefined ? eq(t.offeredTo, query.offeredTo) : undefined,
      query.statuses ? inArray(t.status, query.statuses) : undefined,
      query.promoCode !== undefined ? eq(t.promoCode, query.promoCode) : undefined,
      query.since ? gte(t.createdAt, query.since) : undefined,
      query.until ? lt(t.createdAt, query.until) : undefined,
      query.updatedSince ? gte(t.updatedAt, query.updatedSince) : undefined,
      !search ? undefined : reference ? eq(t.id, Number(reference[1])) : or(like(t.riderName, pattern), like(t.riderPhone, pattern), like(t.driverName, pattern)),
    );
    const order = query.order === "newest" ? [desc(t.createdAt), desc(t.id)] : [asc(t.createdAt), asc(t.id)];
    return this.page(
      query,
      (db) =>
        db
          .select()
          .from(t)
          .where(where)
          .orderBy(...order)
          .limit(query.limit)
          .offset(query.offset),
      (db) => db.select({ n: count() }).from(t).where(where),
    );
  }

  async updateRide(appId: string, id: number, patch: RidePatch, expect: { statuses?: RideStatus[]; offeredTo?: number | null; driverId?: number | null } = {}): Promise<boolean> {
    const t = schema.rides;
    if (Object.keys(patch).length === 0) return false;
    const [result] = await this.run((db) =>
      db
        .update(t)
        .set(patch)
        .where(
          and(
            eq(t.appId, appId),
            eq(t.id, id),
            expect.statuses ? inArray(t.status, expect.statuses) : undefined,
            expect.offeredTo === undefined ? undefined : expect.offeredTo === null ? isNull(t.offeredTo) : eq(t.offeredTo, expect.offeredTo),
            expect.driverId === undefined ? undefined : expect.driverId === null ? isNull(t.driverId) : eq(t.driverId, expect.driverId),
          ),
        ),
    );
    return result.affectedRows === 1;
  }

  async listDueRides(dueBy: Date, limit: number): Promise<Ride[]> {
    const t = schema.rides;
    return this.run((db) =>
      db
        .select()
        .from(t)
        .where(or(eq(t.status, "searching"), and(eq(t.status, "scheduled"), lte(t.scheduledAt, dueBy))))
        .orderBy(asc(t.updatedAt), asc(t.id))
        .limit(limit),
    );
  }

  async addDriverRating(appId: string, courierId: number, stars: number, now: Date): Promise<void> {
    const t = schema.couriers;
    await this.run((db) =>
      db
        .update(t)
        .set({
          driver: sql`json_set(${t.driver}, '$.ratingSum', json_extract(${t.driver}, '$.ratingSum') + ${stars}, '$.ratingCount', json_extract(${t.driver}, '$.ratingCount') + 1)`,
          updatedAt: now,
        })
        .where(and(eq(t.appId, appId), eq(t.id, courierId), isNotNull(t.driver))),
    );
  }

  async rideStatement(appId: string, since: Date, until: Date): Promise<RideStatementRow[]> {
    const t = schema.rides;
    const rows = await this.run((db) =>
      db
        .select({
          driverId: t.driverId,
          driverName: sql<string>`max(${t.driverName})`,
          rides: count(),
          totalCents: sql<string>`sum(${t.finalCents})`,
          feesCents: sql<string>`sum(${t.previousFeeCents})`,
          commissionCents: sql<string>`sum(${t.commissionCents})`,
          cashCents: sql<string>`sum(case when ${t.paymentMethod} = 'cash' then ${t.finalCents} else 0 end)`,
        })
        .from(t)
        // 220 Never the store review driver's sample rides.
        .where(and(eq(t.appId, appId), eq(t.status, "completed"), gte(t.createdAt, since), lt(t.createdAt, until), ne(t.riderName, SAMPLE_RIDER_NAME)))
        .groupBy(t.driverId, sql`case when ${t.driverId} is null then ${t.driverName} else '' end`),
    );
    return rows
      .map((r) => {
        const totalCents = Number(r.totalCents ?? 0);
        const feesCents = Number(r.feesCents ?? 0);
        const cashCents = Number(r.cashCents ?? 0);
        return {
          driverId: r.driverId,
          driverName: r.driverName ?? "",
          rides: r.rides,
          faresCents: totalCents - feesCents,
          cashCents,
          cardCents: totalCents - cashCents,
          commissionCents: Number(r.commissionCents ?? 0),
          feesCents,
        };
      })
      .sort((a, b) => b.faresCents - a.faresCents || a.driverName.localeCompare(b.driverName));
  }


  // 10.7 Listings

  async listListings(appId: string): Promise<Listing[]> {
    const t = schema.listings;
    return this.run((db) => db.select().from(t).where(eq(t.appId, appId)).orderBy(desc(t.createdAt), desc(t.id)));
  }

  async getListing(appId: string, id: number): Promise<Listing | null> {
    const t = schema.listings;
    const [row] = await this.run((db) => db.select().from(t).where(and(eq(t.appId, appId), eq(t.id, id))).limit(1));
    return row ?? null;
  }

  async createListing(input: ListingInput, now: Date): Promise<Listing> {
    const values = { ...input, createdAt: now, updatedAt: now };
    const [result] = await this.run((db) => db.insert(schema.listings).values(values));
    return { id: Number(result.insertId), ...values };
  }

  async updateListing(appId: string, id: number, patch: Partial<ListingInput>, now: Date): Promise<void> {
    const { appId: _ignored, ...rest } = patch;
    void _ignored;
    const t = schema.listings;
    await this.run((db) => db.update(t).set({ ...rest, updatedAt: now }).where(and(eq(t.appId, appId), eq(t.id, id))));
  }

  async deleteListing(appId: string, id: number): Promise<void> {
    // Its favorites and conversations go by the foreign keys.
    const t = schema.listings;
    await this.run((db) => db.delete(t).where(and(eq(t.appId, appId), eq(t.id, id))));
  }

  async getListingSettings(appId: string): Promise<ListingSettings | null> {
    const t = schema.listingSettings;
    const [row] = await this.run((db) => db.select().from(t).where(eq(t.appId, appId)).limit(1));
    return row?.settings ?? null;
  }

  async saveListingSettings(appId: string, settings: ListingSettings, now: Date): Promise<void> {
    await this.run((db) =>
      db
        .insert(schema.listingSettings)
        .values({ appId, settings, updatedAt: now })
        .onDuplicateKeyUpdate({ set: { settings, updatedAt: now } }),
    );
  }

  async addListingFavorite(favorite: ListingFavorite): Promise<void> {
    await this.run((db) => db.insert(schema.listingFavorites).ignore().values(favorite));
  }

  async removeListingFavorite(appId: string, userId: number, listingId: number): Promise<void> {
    const t = schema.listingFavorites;
    await this.run((db) => db.delete(t).where(and(eq(t.appId, appId), eq(t.userId, userId), eq(t.listingId, listingId))));
  }

  async listListingFavorites(appId: string, userId: number): Promise<ListingFavorite[]> {
    const t = schema.listingFavorites;
    return this.run((db) =>
      db
        .select()
        .from(t)
        .where(and(eq(t.appId, appId), eq(t.userId, userId)))
        .orderBy(desc(t.createdAt), desc(t.listingId)),
    );
  }

  // 211 Trade-in requests.
  async createTradeInRequest(input: Omit<TradeInRequest, "id">): Promise<TradeInRequest> {
    const [result] = await this.run((db) => db.insert(schema.tradeInRequests).values(input));
    return { id: Number(result.insertId), ...input };
  }

  async listTradeInRequests(input: { appId: string; status?: TradeInStatus; offset: number; limit: number }): Promise<{ items: TradeInRequest[]; total: number }> {
    const t = schema.tradeInRequests;
    const where = and(eq(t.appId, input.appId), input.status ? eq(t.status, input.status) : undefined);
    const [items, [counted]] = await Promise.all([
      this.run((db) => db.select().from(t).where(where).orderBy(desc(t.createdAt), desc(t.id)).limit(input.limit).offset(input.offset)),
      this.run((db) => db.select({ n: count() }).from(t).where(where)),
    ]);
    return { items, total: Number(counted?.n ?? 0) };
  }

  async updateTradeInRequest(appId: string, id: number, patch: Pick<TradeInRequest, "status" | "updatedAt">): Promise<void> {
    const t = schema.tradeInRequests;
    await this.run((db) => db.update(t).set(patch).where(and(eq(t.appId, appId), eq(t.id, id))));
  }

  async countNewTradeInRequests(appId: string): Promise<number> {
    const t = schema.tradeInRequests;
    const [row] = await this.run((db) => db.select({ n: count() }).from(t).where(and(eq(t.appId, appId), eq(t.status, "new"))));
    return Number(row?.n ?? 0);
  }

  async createListingInquiry(input: Omit<ListingInquiry, "id">): Promise<ListingInquiry> {
    const [result] = await this.run((db) => db.insert(schema.listingInquiries).values(input));
    return { id: Number(result.insertId), ...input };
  }

  async getListingInquiry(appId: string, id: number): Promise<ListingInquiry | null> {
    const t = schema.listingInquiries;
    const [row] = await this.run((db) => db.select().from(t).where(and(eq(t.appId, appId), eq(t.id, id))).limit(1));
    return row ?? null;
  }

  async findOpenListingInquiry(appId: string, userId: number, listingId: number): Promise<ListingInquiry | null> {
    const t = schema.listingInquiries;
    const [row] = await this.run((db) =>
      db
        .select()
        .from(t)
        .where(and(eq(t.appId, appId), eq(t.userId, userId), eq(t.listingId, listingId), eq(t.status, "open")))
        .orderBy(desc(t.id))
        .limit(1),
    );
    return row ?? null;
  }

  async updateListingInquiry(appId: string, id: number, patch: Partial<Pick<ListingInquiry, "status" | "updatedAt">>): Promise<void> {
    const t = schema.listingInquiries;
    await this.run((db) => db.update(t).set(patch).where(and(eq(t.appId, appId), eq(t.id, id))));
  }

  async addListingInquiryMessage(input: Omit<ListingInquiryMessage, "id" | "readAt">): Promise<ListingInquiryMessage> {
    const values = { ...input, readAt: null };
    const [result] = await this.run((db) => db.insert(schema.listingInquiryMessages).values(values));
    const t = schema.listingInquiries;
    await this.run((db) => db.update(t).set({ updatedAt: input.createdAt }).where(and(eq(t.appId, input.appId), eq(t.id, input.inquiryId))));
    return { id: Number(result.insertId), ...values };
  }

  async listListingInquiryMessages(appId: string, inquiryId: number): Promise<ListingInquiryMessage[]> {
    const t = schema.listingInquiryMessages;
    return this.run((db) =>
      db
        .select()
        .from(t)
        .where(and(eq(t.appId, appId), eq(t.inquiryId, inquiryId)))
        .orderBy(asc(t.createdAt), asc(t.id)),
    );
  }

  async markListingInquiryRead(appId: string, inquiryId: number, from: "user" | "office", now: Date): Promise<void> {
    const t = schema.listingInquiryMessages;
    await this.run((db) =>
      db
        .update(t)
        .set({ readAt: now })
        .where(and(eq(t.appId, appId), eq(t.inquiryId, inquiryId), eq(t.from, from), isNull(t.readAt))),
    );
  }

  async listListingInquiries(input: {
    appId: string;
    userId?: number;
    status?: ListingInquiryStatus;
    offset: number;
    limit: number;
  }): Promise<{ items: ListingInquiryRow[]; total: number }> {
    const t = schema.listingInquiries;
    const where = and(
      eq(t.appId, input.appId),
      input.userId !== undefined ? eq(t.userId, input.userId) : undefined,
      input.status ? eq(t.status, input.status) : undefined,
    );
    const [inquiries, totals] = await Promise.all([
      this.run((db) => db.select().from(t).where(where).orderBy(desc(t.updatedAt), desc(t.id)).limit(input.limit).offset(input.offset)),
      this.run((db) => db.select({ n: count() }).from(t).where(where)),
    ]);
    const m = schema.listingInquiryMessages;
    const ids = inquiries.map((i) => i.id);
    const messages = ids.length
      ? await this.run((db) => db.select().from(m).where(and(eq(m.appId, input.appId), inArray(m.inquiryId, ids))).orderBy(asc(m.createdAt), asc(m.id)))
      : [];
    const items = inquiries.map((inquiry): ListingInquiryRow => {
      const own = messages.filter((message) => message.inquiryId === inquiry.id);
      return {
        ...inquiry,
        lastMessage: own[own.length - 1] ?? null,
        unreadByUser: own.filter((message) => message.from === "office" && !message.readAt).length,
        unreadByOffice: own.filter((message) => message.from === "user" && !message.readAt).length,
      };
    });
    return { items, total: totals[0]?.n ?? 0 };
  }

  async countUnreadListingInquiries(appId: string): Promise<number> {
    const t = schema.listingInquiryMessages;
    const rows = await this.run((db) =>
      db
        .select({ n: sql<number>`count(distinct ${t.inquiryId})` })
        .from(t)
        .where(and(eq(t.appId, appId), eq(t.from, "user"), isNull(t.readAt))),
    );
    return Number(rows[0]?.n ?? 0);
  }

  // 10.4 Pages, looks and languages

  async getAppLayout(appId: string): Promise<AppLayoutRecord | null> {
    const rows = await this.run((db) => db.select().from(schema.appLayouts).where(eq(schema.appLayouts.appId, appId)).limit(1));
    return rows[0] ?? null;
  }

  async saveAppLayout(layout: AppLayoutRecord): Promise<void> {
    const { appId: _key, ...set } = layout;
    void _key;
    await this.run((db) => db.insert(schema.appLayouts).values(layout).onDuplicateKeyUpdate({ set }));
  }

  // 82.4 Publish history

  async addLayoutVersion(version: AppLayoutVersion, keep: number): Promise<void> {
    const t = schema.appLayoutVersions;
    await this.run((db) => db.insert(t).values(version).onDuplicateKeyUpdate({ set: { layout: version.layout, publishedAt: version.publishedAt, publishedBy: version.publishedBy } }));
    // Older than the last `keep`: gone.
    await this.run((db) => db.delete(t).where(and(eq(t.appId, version.appId), lte(t.number, version.number - keep))));
  }

  async listLayoutVersions(appId: string): Promise<AppLayoutVersionSummary[]> {
    const t = schema.appLayoutVersions;
    return this.run((db) =>
      db.select({ appId: t.appId, number: t.number, publishedAt: t.publishedAt, publishedBy: t.publishedBy }).from(t).where(eq(t.appId, appId)).orderBy(desc(t.number)),
    );
  }

  async getLayoutVersion(appId: string, number: number): Promise<AppLayoutVersion | null> {
    const t = schema.appLayoutVersions;
    const rows = await this.run((db) => db.select().from(t).where(and(eq(t.appId, appId), eq(t.number, number))).limit(1));
    return rows[0] ?? null;
  }

  // 84.3 Saved sections

  async listSavedSections(clientId: string): Promise<SavedSection[]> {
    const t = schema.savedSections;
    return this.run((db) => db.select().from(t).where(eq(t.clientId, clientId)).orderBy(desc(t.createdAt)));
  }

  async createSavedSection(section: SavedSection): Promise<void> {
    await this.run((db) => db.insert(schema.savedSections).values(section));
  }

  async listStudioTemplates(clientId: string): Promise<StudioTemplate[]> {
    const t = schema.studioTemplates;
    return this.run((db) => db.select().from(t).where(eq(t.clientId, clientId)).orderBy(desc(t.createdAt)));
  }

  async createStudioTemplate(template: StudioTemplate): Promise<void> {
    await this.run((db) => db.insert(schema.studioTemplates).values(template));
  }

  async deleteStudioTemplate(clientId: string, id: string): Promise<boolean> {
    const t = schema.studioTemplates;
    const [result] = await this.run((db) => db.delete(t).where(and(eq(t.clientId, clientId), eq(t.id, id))));
    return result.affectedRows > 0;
  }

  // 108.7 Own whole designs

  async listStudioDesigns(clientId: string): Promise<StudioDesign[]> {
    const t = schema.studioDesigns;
    const rows = await this.run((db) => db.select().from(t).where(eq(t.clientId, clientId)).orderBy(desc(t.createdAt)));
    return rows.map((r) => ({ ...r, source: r.source === "imported" ? "imported" : "saved" }));
  }

  async createStudioDesign(design: StudioDesign): Promise<void> {
    await this.run((db) => db.insert(schema.studioDesigns).values(design));
  }

  async getStudioDesign(clientId: string, id: string): Promise<StudioDesign | null> {
    const t = schema.studioDesigns;
    const [row] = await this.run((db) => db.select().from(t).where(and(eq(t.clientId, clientId), eq(t.id, id))).limit(1));
    return row ? { ...row, source: row.source === "imported" ? "imported" : "saved" } : null;
  }

  async deleteStudioDesign(clientId: string, id: string): Promise<boolean> {
    const t = schema.studioDesigns;
    const [result] = await this.run((db) => db.delete(t).where(and(eq(t.clientId, clientId), eq(t.id, id))));
    return result.affectedRows > 0;
  }

  // 97.2 Own fonts

  async listOwnFonts(appId: string): Promise<OwnFont[]> {
    const t = schema.ownFonts;
    return this.run((db) => db.select().from(t).where(eq(t.appId, appId)).orderBy(asc(t.family)));
  }

  async saveOwnFont(font: OwnFont): Promise<void> {
    const { id: _id, ...rest } = font;
    void _id;
    await this.run((db) => db.insert(schema.ownFonts).values(font).onDuplicateKeyUpdate({ set: rest }));
  }

  async deleteOwnFont(appId: string, id: string): Promise<boolean> {
    const t = schema.ownFonts;
    const [result] = await this.run((db) => db.delete(t).where(and(eq(t.appId, appId), eq(t.id, id))));
    return result.affectedRows > 0;
  }

  // 100.2 Store products

  async listStoreProducts(appId: string): Promise<StoreProduct[]> {
    const t = schema.storeProducts;
    return this.run((db) => db.select().from(t).where(eq(t.appId, appId)).orderBy(asc(t.kind), asc(t.title), asc(t.productId)));
  }

  async getStoreProduct(appId: string, productId: string): Promise<StoreProduct | null> {
    const t = schema.storeProducts;
    const [row] = await this.run((db) => db.select().from(t).where(and(eq(t.appId, appId), eq(t.productId, productId))).limit(1));
    return row ?? null;
  }

  async saveStoreProduct(product: StoreProduct): Promise<void> {
    // The unique (app, product ID) keeps the first id.
    const { id: _id, appId: _appId, productId: _productId, createdAt: _createdAt, ...rest } = product;
    void _id;
    void _appId;
    void _productId;
    void _createdAt;
    await this.run((db) => db.insert(schema.storeProducts).values(product).onDuplicateKeyUpdate({ set: rest }));
  }

  // 100.7 What the owner listed as sold in the app

  async listStoreBillingItems(appId: string): Promise<StoreBillingItem[]> {
    const t = schema.storeBillingItems;
    return this.run((db) => db.select().from(t).where(eq(t.appId, appId)).orderBy(asc(t.kind), asc(t.title), asc(t.itemId)));
  }

  async saveStoreBillingItem(item: StoreBillingItem): Promise<void> {
    // The unique (app, kind, item ID) keeps the first id and creation time.
    const { id: _id, appId: _appId, kind: _kind, itemId: _itemId, createdAt: _createdAt, ...rest } = item;
    void _id;
    void _appId;
    void _kind;
    void _itemId;
    void _createdAt;
    await this.run((db) => db.insert(schema.storeBillingItems).values(item).onDuplicateKeyUpdate({ set: rest }));
  }

  // 100.3 Store purchases and billing sessions

  async getStorePurchase(appId: string, platform: StorePurchaseRecord["platform"], storeKey: string): Promise<StorePurchaseRecord | null> {
    const t = schema.storePurchases;
    const [row] = await this.run((db) => db.select().from(t).where(and(eq(t.appId, appId), eq(t.platform, platform), eq(t.storeKey, storeKey))).limit(1));
    return row ?? null;
  }

  async createStorePurchase(purchase: StorePurchaseRecord): Promise<StorePurchaseRecord> {
    // The unique (app, platform, store key) keeps the first.
    await this.run((db) => db.insert(schema.storePurchases).ignore().values(purchase));
    return (await this.getStorePurchase(purchase.appId, purchase.platform, purchase.storeKey)) ?? purchase;
  }

  async saveStorePurchase(purchase: StorePurchaseRecord): Promise<void> {
    const { id, ...rest } = purchase;
    await this.run((db) => db.update(schema.storePurchases).set(rest).where(eq(schema.storePurchases.id, id)));
  }

  async listAccountStorePurchases(appId: string, accountSource: StorePurchaseRecord["accountSource"], accountId: string): Promise<StorePurchaseRecord[]> {
    const t = schema.storePurchases;
    return this.run((db) =>
      db
        .select()
        .from(t)
        .where(and(eq(t.appId, appId), eq(t.accountSource, accountSource), eq(t.accountId, accountId)))
        .orderBy(desc(t.createdAt)),
    );
  }

  async listUndeliveredStorePurchases(before: Date, limit: number): Promise<StorePurchaseRecord[]> {
    const t = schema.storePurchases;
    return this.run((db) => db.select().from(t).where(and(eq(t.delivered, false), lt(t.updatedAt, before))).orderBy(asc(t.updatedAt)).limit(limit));
  }

  async listEndingStorePurchases(before: Date, limit: number): Promise<StorePurchaseRecord[]> {
    const t = schema.storePurchases;
    return this.run((db) => db.select().from(t).where(and(eq(t.status, "active"), isNotNull(t.expiresAt), lt(t.expiresAt, before))).orderBy(asc(t.expiresAt)).limit(limit));
  }

  async addStorePurchaseEvent(event: StorePurchaseEvent): Promise<void> {
    await this.run((db) => db.insert(schema.storePurchaseEvents).values(event));
  }

  async listStorePurchaseEvents(appId: string, from: Date, to: Date): Promise<StorePurchaseEvent[]> {
    const t = schema.storePurchaseEvents;
    return this.run((db) =>
      db
        .select()
        .from(t)
        .where(and(eq(t.appId, appId), eq(t.test, false), gte(t.at, from), lt(t.at, to)))
        .orderBy(asc(t.at)),
    );
  }

  async createBillingSession(session: BillingSession): Promise<void> {
    await this.run((db) => db.insert(schema.billingSessions).values(session));
  }

  async getBillingSession(tokenHash: string): Promise<BillingSession | null> {
    const [row] = await this.run((db) => db.select().from(schema.billingSessions).where(eq(schema.billingSessions.tokenHash, tokenHash)).limit(1));
    return row ?? null;
  }

  async deleteSavedSection(clientId: string, id: string): Promise<boolean> {
    const t = schema.savedSections;
    const [result] = await this.run((db) => db.delete(t).where(and(eq(t.clientId, clientId), eq(t.id, id))));
    return result.affectedRows > 0;
  }

  // 11.7 Admin team and audit log

  async listAdminMembers(): Promise<AdminMemberRow[]> {
    return this.run((db) =>
      db
        .select({ member: schema.adminMembers, user: schema.users })
        .from(schema.adminMembers)
        .innerJoin(schema.users, eq(schema.users.id, schema.adminMembers.userId))
        .orderBy(asc(schema.adminMembers.addedAt)),
    );
  }

  async getAdminMember(userId: string): Promise<AdminMember | null> {
    const rows = await this.run((db) => db.select().from(schema.adminMembers).where(eq(schema.adminMembers.userId, userId)).limit(1));
    return rows[0] ?? null;
  }

  async saveAdminMember(member: AdminMember): Promise<void> {
    await this.run((db) =>
      db
        .insert(schema.adminMembers)
        .values(member)
        .onDuplicateKeyUpdate({ set: { role: member.role, addedBy: member.addedBy, updatedAt: member.updatedAt } }),
    );
  }

  async deleteAdminMember(userId: string): Promise<void> {
    await this.run((db) => db.delete(schema.adminMembers).where(eq(schema.adminMembers.userId, userId)));
  }

  async createAuditEntry(entry: Omit<AuditEntry, "id">): Promise<AuditEntry> {
    const [result] = await this.run((db) => db.insert(schema.adminAuditLog).values(entry));
    return { id: Number(result.insertId), ...entry };
  }

  async listAuditEntries(query: AuditQuery): Promise<{ items: AuditEntry[]; total: number }> {
    const t = schema.adminAuditLog;
    const actor = query.actor?.trim();
    const where = and(
      actor ? like(t.actorEmail, `%${actor.replace(/[\\%_]/g, (c) => `\\${c}`)}%`) : undefined,
      query.action ? eq(t.action, query.action) : undefined,
      query.targetType ? eq(t.targetType, query.targetType) : undefined,
      query.targetId ? eq(t.targetId, query.targetId) : undefined,
      query.clientId ? eq(t.clientId, query.clientId) : undefined,
      query.from ? gte(t.at, query.from) : undefined,
      query.to ? lt(t.at, query.to) : undefined,
    );
    const [items, totals] = await Promise.all([
      this.run((db) => db.select().from(t).where(where).orderBy(desc(t.at), desc(t.id)).limit(query.limit).offset(query.offset)),
      this.run((db) => db.select({ n: count() }).from(t).where(where)),
    ]);
    return { items, total: totals[0]?.n ?? 0 };
  }

  // 11.1 Overview

  async listApps(): Promise<App[]> {
    return this.run((db) => db.select().from(schema.apps).where(liveApp()).orderBy(asc(schema.apps.createdAt)));
  }

  async listPendingPayments(query: { startedAfter: Date; startedBefore: Date; checkedBefore: Date; limit: number }): Promise<PendingPayment[]> {
    const where = (t: typeof schema.catalogOrders | typeof schema.planPayments | typeof schema.donations) =>
      and(
        eq(t.status, "pending"),
        isNotNull(t.providerRef),
        gte(t.createdAt, query.startedAfter),
        lte(t.createdAt, query.startedBefore),
        or(isNull(t.providerCheckedAt), lte(t.providerCheckedAt, query.checkedBefore)),
      );
    // NULL sorts first in ascending order: payments never asked about come first.
    const order = (t: typeof schema.catalogOrders | typeof schema.planPayments | typeof schema.donations) => [asc(t.providerCheckedAt), asc(t.createdAt)];
    const [orders, plans, donations] = await Promise.all([
      this.run((db) => db.select().from(schema.catalogOrders).where(where(schema.catalogOrders)).orderBy(...order(schema.catalogOrders)).limit(query.limit)),
      this.run((db) => db.select().from(schema.planPayments).where(where(schema.planPayments)).orderBy(...order(schema.planPayments)).limit(query.limit)),
      this.run((db) => db.select().from(schema.donations).where(where(schema.donations)).orderBy(...order(schema.donations)).limit(query.limit)),
    ]);
    const all: PendingPayment[] = [
      ...orders.map((record) => ({ kind: "order" as const, record: record as CatalogOrder })),
      ...plans.map((record) => ({ kind: "plan" as const, record: record as PlanPayment })),
      ...donations.map((record) => ({ kind: "donation" as const, record: record as Donation })),
    ];
    const asked = (p: PendingPayment) => p.record.providerCheckedAt?.getTime() ?? 0;
    return all.sort((a, b) => asked(a) - asked(b) || a.record.createdAt.getTime() - b.record.createdAt.getTime()).slice(0, query.limit);
  }

  async markPaymentChecked(kind: PendingPayment["kind"], id: string | number, now: Date): Promise<void> {
    if (kind === "order") await this.run((db) => db.update(schema.catalogOrders).set({ providerCheckedAt: now }).where(eq(schema.catalogOrders.id, Number(id))));
    else if (kind === "plan") await this.run((db) => db.update(schema.planPayments).set({ providerCheckedAt: now }).where(eq(schema.planPayments.id, String(id))));
    else await this.run((db) => db.update(schema.donations).set({ providerCheckedAt: now }).where(eq(schema.donations.id, Number(id))));
  }

  async listAppsToCheck(before: Date, limit: number): Promise<App[]> {
    const checked = schema.apps.integrationsCheckedAt;
    // NULL sorts first in ascending order: apps never checked come first.
    return this.run((db) =>
      db
        .select()
        .from(schema.apps)
        .where(and(liveApp(), eq(schema.apps.demo, false), or(isNull(checked), lte(checked, before))))
        .orderBy(asc(checked), asc(schema.apps.createdAt))
        .limit(limit),
    );
  }

  async listStoreBillingApps(): Promise<App[]> {
    const rows = await this.run((db) =>
      db
        .select()
        .from(schema.apps)
        .where(and(liveApp(), eq(schema.apps.demo, false), isNotNull(schema.apps.storeBilling)))
        .orderBy(asc(schema.apps.createdAt)),
    );
    return rows.filter((app) => app.storeBilling?.enabled);
  }

  async listNewClients(since: Date): Promise<{ client: Client; user: User }[]> {
    const c = schema.clients;
    return this.run((db) => db.select({ client: c, user: schema.users }).from(c).innerJoin(schema.users, eq(schema.users.id, c.userId)).where(gte(c.createdAt, since)).orderBy(desc(c.createdAt)).limit(200));
  }

  async listBuildsSince(since: Date): Promise<Build[]> {
    const rows = await this.run((db) => db.select().from(schema.builds).where(gte(schema.builds.createdAt, since)).orderBy(desc(schema.builds.createdAt)));
    return rows.map(toBuild);
  }

  async listPaidPlanPaymentsSince(since: Date): Promise<PlanPayment[]> {
    return this.run((db) =>
      db
        .select()
        .from(schema.planPayments)
        .where(and(eq(schema.planPayments.status, "paid"), isNull(schema.planPayments.deletedAt), isNull(schema.planPayments.trialDays), gte(schema.planPayments.paidAt, since))),
    );
  }

  async listMarketplaceOrdersSince(since: Date): Promise<CatalogOrder[]> {
    return this.run((db) =>
      db
        .select()
        .from(schema.catalogOrders)
        .where(and(isNotNull(schema.catalogOrders.commissionCents), isNull(schema.catalogOrders.saleDeletedAt), gte(schema.catalogOrders.paidAt, since))),
    );
  }

  async countHostedUsersByApp(): Promise<Record<string, number>> {
    const rows = await this.run((db) =>
      db.select({ appId: schema.hostedUsers.appId, n: count() }).from(schema.hostedUsers).groupBy(schema.hostedUsers.appId),
    );
    return Object.fromEntries(rows.map((r) => [r.appId, r.n]));
  }

  // 11.2 Client page

  async listHostedUsers(input: { appId: string; query?: string; offset: number; limit: number }): Promise<{ items: HostedUser[]; total: number }> {
    const t = schema.hostedUsers;
    const q = input.query?.trim();
    const pattern = q ? `%${q.replace(/[\\%_]/g, (c) => `\\${c}`)}%` : null;
    const where = and(eq(t.appId, input.appId), pattern ? or(like(t.name, pattern), like(t.phone, pattern), like(t.email, pattern)) : undefined);
    const [items, totals] = await Promise.all([
      this.run((db) => db.select().from(t).where(where).orderBy(desc(t.createdAt), desc(t.id)).limit(input.limit).offset(input.offset)),
      this.run((db) => db.select({ n: count() }).from(t).where(where)),
    ]);
    return { items, total: totals[0]?.n ?? 0 };
  }


  // 11.3 Website content

  async listSiteContent(): Promise<SiteContentRecord[]> {
    return this.run((db) => db.select().from(schema.siteContent));
  }

  async getSiteContent(key: string): Promise<SiteContentRecord | null> {
    const rows = await this.run((db) => db.select().from(schema.siteContent).where(eq(schema.siteContent.key, key)).limit(1));
    return rows[0] ?? null;
  }

  async setSiteContent(key: string, fields: Record<string, string> | null, updatedBy: string, now: Date): Promise<void> {
    if (fields === null) {
      await this.run((db) => db.delete(schema.siteContent).where(eq(schema.siteContent.key, key)));
      return;
    }
    await this.run((db) =>
      db
        .insert(schema.siteContent)
        .values({ key, fields, updatedAt: now, updatedBy })
        .onDuplicateKeyUpdate({ set: { fields, updatedAt: now, updatedBy } }),
    );
  }

  // 11.4 Email templates

  async listEmailTemplates(): Promise<EmailTemplateRecord[]> {
    return this.run((db) => db.select().from(schema.emailTemplates));
  }

  async getEmailTemplate(key: string): Promise<EmailTemplateRecord | null> {
    const rows = await this.run((db) => db.select().from(schema.emailTemplates).where(eq(schema.emailTemplates.key, key)).limit(1));
    return rows[0] ?? null;
  }

  async setEmailTemplate(key: string, template: { subject: string; body: string } | null, updatedBy: string, now: Date): Promise<void> {
    if (template === null) {
      await this.run((db) => db.delete(schema.emailTemplates).where(eq(schema.emailTemplates.key, key)));
      return;
    }
    const set = { subject: template.subject, body: template.body, updatedAt: now, updatedBy };
    await this.run((db) => db.insert(schema.emailTemplates).values({ key, ...set }).onDuplicateKeyUpdate({ set }));
  }

  // 255 Custom apps

  async listCustomApps(): Promise<CustomApp[]> {
    return this.run((db) => db.select().from(schema.customApps).orderBy(asc(schema.customApps.name)));
  }

  async getCustomApp(id: string): Promise<CustomApp | null> {
    const rows = await this.run((db) => db.select().from(schema.customApps).where(eq(schema.customApps.id, id)).limit(1));
    return rows[0] ?? null;
  }

  async createCustomApp(customApp: CustomApp): Promise<boolean> {
    try {
      await this.run((db) => db.insert(schema.customApps).values(customApp));
      return true;
    } catch (error) {
      if (errorCode(error) === "ER_DUP_ENTRY") return false;
      throw error;
    }
  }

  async updateCustomApp(id: string, patch: CustomAppPatch, now: Date): Promise<boolean> {
    try {
      await this.run((db) => db.update(schema.customApps).set({ ...patch, updatedAt: now }).where(eq(schema.customApps.id, id)));
      return true;
    } catch (error) {
      if (errorCode(error) === "ER_DUP_ENTRY") return false;
      throw error;
    }
  }

  async listCustomAppAssignments(filter: { customAppId?: string; clientId?: string }): Promise<CustomAppAssignment[]> {
    const rows = await this.run((db) =>
      db
        .select()
        .from(schema.customAppAssignments)
        .where(
          and(
            filter.customAppId ? eq(schema.customAppAssignments.customAppId, filter.customAppId) : undefined,
            filter.clientId ? eq(schema.customAppAssignments.clientId, filter.clientId) : undefined,
          ),
        )
        .orderBy(desc(schema.customAppAssignments.createdAt)),
    );
    return rows.map(customAppAssignmentOf);
  }

  async createCustomAppAssignment(assignment: CustomAppAssignment): Promise<boolean> {
    try {
      await this.run((db) => db.insert(schema.customAppAssignments).values({ ...assignment, scope: assignment.appId ?? "*" }));
      return true;
    } catch (error) {
      if (errorCode(error) === "ER_DUP_ENTRY") return false;
      throw error;
    }
  }

  async deleteCustomAppAssignment(id: string): Promise<CustomAppAssignment | null> {
    const rows = await this.run((db) => db.select().from(schema.customAppAssignments).where(eq(schema.customAppAssignments.id, id)).limit(1));
    if (!rows[0]) return null;
    await this.run((db) => db.delete(schema.customAppAssignments).where(eq(schema.customAppAssignments.id, id)));
    return customAppAssignmentOf(rows[0]);
  }

  async getCustomAppLook(appId: string): Promise<CustomAppLook | null> {
    const rows = await this.run((db) => db.select().from(schema.customAppLooks).where(eq(schema.customAppLooks.appId, appId)).limit(1));
    return rows[0] ?? null;
  }

  async listCustomAppLooks(customAppId: string): Promise<CustomAppLook[]> {
    return this.run((db) => db.select().from(schema.customAppLooks).where(eq(schema.customAppLooks.customAppId, customAppId)).orderBy(desc(schema.customAppLooks.updatedAt)));
  }

  async saveCustomAppLook(look: CustomAppLook): Promise<void> {
    await this.run((db) =>
      db
        .insert(schema.customAppLooks)
        .values(look)
        .onDuplicateKeyUpdate({ set: { customAppId: look.customAppId, values: look.values, updatedAt: look.updatedAt, updatedBy: look.updatedBy } }),
    );
  }

  async deleteCustomAppLook(appId: string): Promise<CustomAppLook | null> {
    const before = await this.getCustomAppLook(appId);
    if (!before) return null;
    await this.run((db) => db.delete(schema.customAppLooks).where(eq(schema.customAppLooks.appId, appId)));
    return before;
  }

  // 11.6 Coupons

  async createCoupon(coupon: Coupon): Promise<boolean> {
    try {
      await this.run((db) => db.insert(schema.coupons).values(coupon));
      return true;
    } catch (error) {
      if (errorCode(error) === "ER_DUP_ENTRY") return false;
      throw error;
    }
  }

  async updateCoupon(id: string, patch: CouponPatch, now: Date): Promise<boolean> {
    try {
      await this.run((db) => db.update(schema.coupons).set({ ...patch, updatedAt: now }).where(eq(schema.coupons.id, id)));
      return true;
    } catch (error) {
      if (errorCode(error) === "ER_DUP_ENTRY") return false;
      throw error;
    }
  }

  async getCoupon(id: string): Promise<Coupon | null> {
    const rows = await this.run((db) => db.select().from(schema.coupons).where(eq(schema.coupons.id, id)).limit(1));
    return rows[0] ?? null;
  }

  async getCouponByCode(code: string): Promise<Coupon | null> {
    const rows = await this.run((db) => db.select().from(schema.coupons).where(eq(schema.coupons.code, code)).limit(1));
    return rows[0] ?? null;
  }

  async listCoupons(): Promise<Coupon[]> {
    return this.run((db) => db.select().from(schema.coupons).orderBy(desc(schema.coupons.createdAt)));
  }

  async createCouponRedemption(redemption: CouponRedemption): Promise<void> {
    await this.run((db) => db.insert(schema.couponRedemptions).values(redemption));
  }

  async claimCouponRedemption(redemption: CouponRedemption, limits: CouponClaimLimits, payment?: PlanPayment): Promise<boolean> {
    const t = schema.couponRedemptions;
    return this.run((db) =>
      db.transaction(async (tx) => {
        // 70 The coupon's row is locked until the use is saved: two payments at once count one after the other.
        // 253 With an offer's codes (`oneOfCoupons`), all their rows, always in the order of their ids (no deadlock).
        const group = [...new Set([redemption.couponId, ...(limits.oneOfCoupons ?? [])])].sort();
        const locked = await tx.select({ id: schema.coupons.id }).from(schema.coupons).where(inArray(schema.coupons.id, group)).orderBy(asc(schema.coupons.id)).for("update");
        if (!locked.some((row) => row.id === redemption.couponId)) return false;
        // 291.11 A use whose payment our team deleted is free again.
        const counted = and(paymentNotDeleted(), or(eq(t.status, "redeemed"), and(eq(t.status, "pending"), gt(t.createdAt, limits.pendingSince))));
        if (limits.oneOfCoupons?.length) {
          const [held] = await tx.select({ n: count() }).from(t).where(and(inArray(t.couponId, group), eq(t.clientId, redemption.clientId), counted));
          if (Number(held?.n ?? 0) > 0) return false;
        }
        if (limits.maxRedemptions !== null) {
          const [all] = await tx.select({ n: count() }).from(t).where(and(eq(t.couponId, redemption.couponId), counted));
          if (Number(all?.n ?? 0) >= limits.maxRedemptions) return false;
        }
        if (limits.maxPerClient !== null) {
          const [mine] = await tx.select({ n: count() }).from(t).where(and(eq(t.couponId, redemption.couponId), eq(t.clientId, redemption.clientId), counted));
          if (Number(mine?.n ?? 0) >= limits.maxPerClient) return false;
        }
        if (payment) await tx.insert(schema.planPayments).values(payment);
        await tx.insert(t).values(redemption);
        return true;
      }),
    );
  }

  async settleCouponRedemption(paymentId: string, status: "redeemed" | "failed", now: Date): Promise<void> {
    await this.run((db) =>
      db
        .update(schema.couponRedemptions)
        .set({ status, redeemedAt: status === "redeemed" ? now : null })
        .where(and(eq(schema.couponRedemptions.paymentId, paymentId), eq(schema.couponRedemptions.status, "pending"))),
    );
  }

  async listCouponRedemptions(input: { couponId?: string; clientId?: string; deleted?: "with" }): Promise<CouponRedemption[]> {
    return this.run((db) =>
      db
        .select()
        .from(schema.couponRedemptions)
        .where(
          and(
            input.deleted === "with" ? undefined : paymentNotDeleted(),
            input.couponId !== undefined ? eq(schema.couponRedemptions.couponId, input.couponId) : undefined,
            input.clientId !== undefined ? eq(schema.couponRedemptions.clientId, input.clientId) : undefined,
          ),
        )
        .orderBy(desc(schema.couponRedemptions.createdAt)),
    );
  }

  // 11.8 Announcements

  async createAnnouncement(announcement: Announcement): Promise<void> {
    await this.run((db) => db.insert(schema.announcements).values(announcement));
  }

  async updateAnnouncement(id: string, patch: AnnouncementPatch, now: Date): Promise<void> {
    await this.run((db) => db.update(schema.announcements).set({ ...patch, updatedAt: now }).where(eq(schema.announcements.id, id)));
  }

  async deleteAnnouncement(id: string): Promise<void> {
    // Dismissals go with it (foreign key on delete cascade); 57 its reads in the bell too.
    await this.run((db) => db.delete(schema.updateReads).where(eq(schema.updateReads.item, `announcement:${id}`)));
    await this.run((db) => db.delete(schema.announcements).where(eq(schema.announcements.id, id)));
  }

  async getAnnouncement(id: string): Promise<Announcement | null> {
    const rows = await this.run((db) => db.select().from(schema.announcements).where(eq(schema.announcements.id, id)).limit(1));
    return rows[0] ?? null;
  }

  async listAnnouncements(): Promise<Announcement[]> {
    return this.run((db) => db.select().from(schema.announcements).orderBy(desc(schema.announcements.startsAt)));
  }

  async dismissAnnouncement(input: { announcementId: string; clientId: string; now: Date }): Promise<void> {
    if (!(await this.getAnnouncement(input.announcementId))) return;
    await this.run((db) =>
      db
        .insert(schema.announcementDismissals)
        .values({ announcementId: input.announcementId, clientId: input.clientId, dismissedAt: input.now })
        .onDuplicateKeyUpdate({ set: { announcementId: input.announcementId } }),
    );
  }

  async listDismissedAnnouncementIds(clientId: string): Promise<string[]> {
    const rows = await this.run((db) =>
      db
        .select({ id: schema.announcementDismissals.announcementId })
        .from(schema.announcementDismissals)
        .where(eq(schema.announcementDismissals.clientId, clientId)),
    );
    return rows.map((r) => r.id);
  }

  // 57 The dashboard's bell

  async markUpdatesRead(input: { userId: string; items: string[]; now: Date }): Promise<void> {
    const items = [...new Set(input.items)];
    if (!items.length) return;
    await this.run((db) =>
      db
        .insert(schema.updateReads)
        .values(items.map((item) => ({ userId: input.userId, item, readAt: input.now })))
        // Read before: keeps its first time.
        .onDuplicateKeyUpdate({ set: { item: sql`${schema.updateReads.item}` } }),
    );
  }

  async listReadUpdates(userId: string, items: string[]): Promise<string[]> {
    const wanted = [...new Set(items)];
    if (!wanted.length) return [];
    const rows = await this.run((db) =>
      db
        .select({ item: schema.updateReads.item })
        .from(schema.updateReads)
        .where(and(eq(schema.updateReads.userId, userId), inArray(schema.updateReads.item, wanted))),
    );
    return rows.map((r) => r.item);
  }

  // 13 Plans, limits and owner notices

  async listLicenses(): Promise<License[]> {
    return this.run((db) => db.select().from(schema.licenses).where(liveLicense()));
  }

  async createOwnerNotice(notice: Omit<OwnerNotice, "id">): Promise<OwnerNotice | null> {
    try {
      const [result] = await this.run((db) => db.insert(schema.ownerNotices).values(notice));
      return { id: Number(result.insertId), ...notice };
    } catch (error) {
      if (errorCode(error) === "ER_DUP_ENTRY") return null;
      throw error;
    }
  }

  async listOwnerNotices(input: { clientId: string; appId?: string; open?: boolean; limit?: number }): Promise<OwnerNotice[]> {
    const n = schema.ownerNotices;
    return this.run((db) =>
      db
        .select()
        .from(n)
        .where(
          and(
            eq(n.clientId, input.clientId),
            input.appId === undefined ? undefined : eq(n.appId, input.appId),
            input.open ? and(isNull(n.dismissedAt), isNull(n.resolvedAt)) : undefined,
          ),
        )
        .orderBy(desc(n.createdAt), desc(n.id))
        .limit(input.limit ?? 100),
    );
  }

  async countOwnerNotices(appId: string, kind: OwnerNoticeKind): Promise<number> {
    const n = schema.ownerNotices;
    const [row] = await this.run((db) => db.select({ total: count() }).from(n).where(and(eq(n.appId, appId), eq(n.kind, kind))));
    return Number(row?.total ?? 0);
  }

  async updateOwnerNotice(clientId: string, id: number, patch: OwnerNoticePatch): Promise<void> {
    const n = schema.ownerNotices;
    await this.run((db) => db.update(n).set(patch).where(and(eq(n.id, id), eq(n.clientId, clientId))));
  }

  async resolveOwnerNotices(appId: string, kinds: OwnerNoticeKind[], now: Date): Promise<void> {
    if (!kinds.length) return;
    const n = schema.ownerNotices;
    await this.run((db) => db.update(n).set({ resolvedAt: now }).where(and(eq(n.appId, appId), inArray(n.kind, kinds), isNull(n.resolvedAt))));
  }

  // 46 Links that open the app and crash reports
  async listAppLinkTargets(): Promise<AppLinkTarget[]> {
    const a = schema.apps;
    return this.run((db) =>
      db
        .select({
          id: a.id,
          androidPackage: a.androidPackage,
          iosBundleId: a.iosBundleId,
          playSigningSha256: a.playSigningSha256,
          androidUploadSha256: a.androidUploadSha256,
          appleTeamId: a.appleTeamId,
        })
        .from(a)
        .where(and(or(isNotNull(a.androidPackage), isNotNull(a.iosBundleId)), liveApp()))
        .orderBy(asc(a.createdAt), asc(a.id)),
    );
  }

  async recordCrashReports(appId: string, reports: CrashReportInput[], runs: { day: string; sessions: number; crashed: number }): Promise<void> {
    const c = schema.crashIssues;
    await this.run((db) =>
      db.transaction(async (tx) => {
        // Locks the app's row, so two batches with the same new fingerprint can't both start a group.
        await tx.select({ id: schema.apps.id }).from(schema.apps).where(eq(schema.apps.id, appId)).for("update");
        for (const report of reports) {
          const [row] = await tx
            .select()
            .from(c)
            .where(and(eq(c.appId, appId), eq(c.fingerprint, report.fingerprint)))
            .limit(1);
          const merged = mergeCrash(row ?? null, appId, report);
          if (row) await tx.update(c).set(merged).where(eq(c.id, row.id));
          else await tx.insert(c).values(merged);
        }
        if (runs.sessions > 0 || runs.crashed > 0) {
          await tx.execute(
            sql`insert into crash_sessions (app_id, day, sessions, crashed) values (${appId}, ${runs.day}, ${runs.sessions}, ${runs.crashed})
                on duplicate key update sessions = sessions + values(sessions), crashed = crashed + values(crashed)`,
          );
        }
      }),
    );
  }

  async listCrashIssues(input: { appId?: string; status?: CrashIssueStatus; limit: number }): Promise<CrashIssue[]> {
    const c = schema.crashIssues;
    const where = and(input.appId === undefined ? undefined : eq(c.appId, input.appId), input.status === undefined ? undefined : eq(c.status, input.status));
    return this.run((db) => db.select().from(c).where(where).orderBy(desc(c.lastSeenAt), asc(c.id)).limit(input.limit));
  }

  async getCrashIssue(id: string): Promise<CrashIssue | null> {
    const rows = await this.run((db) => db.select().from(schema.crashIssues).where(eq(schema.crashIssues.id, id)).limit(1));
    return rows[0] ?? null;
  }

  async setCrashIssueStatus(id: string, status: CrashIssueStatus, now: Date): Promise<void> {
    await this.run((db) =>
      db
        .update(schema.crashIssues)
        .set({ status, resolvedAt: status === "resolved" ? now : null })
        .where(eq(schema.crashIssues.id, id)),
    );
  }

  // 49 Signed notices to an app's own API
  async createApiWebhook(webhook: ApiWebhook): Promise<void> {
    await this.run((db) => db.insert(schema.apiWebhooks).values(webhook));
  }

  async getApiWebhook(id: string): Promise<ApiWebhook | null> {
    const rows = await this.run((db) => db.select().from(schema.apiWebhooks).where(eq(schema.apiWebhooks.id, id)).limit(1));
    return rows[0] ?? null;
  }

  async listDueApiWebhooks(now: Date, limit: number): Promise<ApiWebhook[]> {
    const w = schema.apiWebhooks;
    return this.run((db) =>
      db
        .select()
        .from(w)
        .where(and(eq(w.status, "pending"), lte(w.nextAttemptAt, now)))
        .orderBy(asc(w.nextAttemptAt), asc(w.createdAt))
        .limit(limit),
    );
  }

  async claimApiWebhook(id: string, until: Date, now: Date): Promise<boolean> {
    const w = schema.apiWebhooks;
    const [result] = await this.run((db) =>
      db
        .update(w)
        .set({ nextAttemptAt: until })
        .where(and(eq(w.id, id), eq(w.status, "pending"), lte(w.nextAttemptAt, now))),
    );
    return result.affectedRows === 1;
  }

  async updateApiWebhook(id: string, patch: ApiWebhookPatch): Promise<void> {
    if (Object.keys(patch).length === 0) return;
    await this.run((db) => db.update(schema.apiWebhooks).set(patch).where(eq(schema.apiWebhooks.id, id)));
  }

  async listApiWebhooks(appId: string, limit: number, events?: ApiWebhookEvent[]): Promise<ApiWebhook[]> {
    const w = schema.apiWebhooks;
    if (events && events.length === 0) return [];
    return this.run((db) =>
      db
        .select()
        .from(w)
        .where(events ? and(eq(w.appId, appId), inArray(w.event, events)) : eq(w.appId, appId))
        .orderBy(desc(w.createdAt), asc(w.id))
        .limit(limit),
    );
  }

  async purgeApiWebhooks(before: Date): Promise<number> {
    const [result] = await this.run((db) => db.delete(schema.apiWebhooks).where(lt(schema.apiWebhooks.createdAt, before)));
    return result.affectedRows;
  }

  async crashSessionTotalsByApp(sinceDay: string): Promise<Map<string, { sessions: number; crashed: number }>> {
    const r = schema.crashSessions;
    const rows = await this.run((db) =>
      db
        .select({ appId: r.appId, sessions: sql<string | null>`sum(${r.sessions})`, crashed: sql<string | null>`sum(${r.crashed})` })
        .from(r)
        .where(gte(r.day, sinceDay))
        .groupBy(r.appId),
    );
    return new Map(rows.map((row) => [row.appId, { sessions: Number(row.sessions ?? 0), crashed: Number(row.crashed ?? 0) }]));
  }

  async crashSessionTotals(appId: string, sinceDay: string): Promise<{ sessions: number; crashed: number }> {
    const r = schema.crashSessions;
    const [row] = await this.run((db) =>
      db
        .select({ sessions: sql<string | null>`sum(${r.sessions})`, crashed: sql<string | null>`sum(${r.crashed})` })
        .from(r)
        .where(and(eq(r.appId, appId), gte(r.day, sinceDay))),
    );
    return { sessions: Number(row?.sessions ?? 0), crashed: Number(row?.crashed ?? 0) };
  }

  // 16 Demo apps
  async purgeDemoActivity(appId: string | readonly string[], before: Date): Promise<DemoPurgeCounts> {
    const s = schema;
    // Each statement is limited to these apps (all the demo apps at once: one query per table); messages and refresh tokens cascade.
    const ids = typeof appId === "string" ? [appId] : [...new Set(appId)];
    if (ids.length === 0) return { showroom: 0, travelBookings: 0, teacherFollows: 0, teacherReviews: 0, shipments: 0, foodOrders: 0, rides: 0, questions: 0, reviews: 0, donations: 0, orders: 0, appointments: 0, inquiries: 0, favorites: 0, enrollments: 0, progress: 0, devices: 0, notifications: 0, classBookings: 0, memberships: 0, tickets: 0 };
    // 28 Tickets first: a ticket of a deleted order goes with it.
    const [tickets] = await this.run((db) => db.delete(s.eventTickets).where(and(inArray(s.eventTickets.appId, ids), lt(s.eventTickets.createdAt, before))));
    const [orders] = await this.run((db) => db.delete(s.catalogOrders).where(and(inArray(s.catalogOrders.appId, ids), lt(s.catalogOrders.createdAt, before))));
    const [appointments] = await this.run((db) =>
      db.delete(s.bookingAppointments).where(and(inArray(s.bookingAppointments.appId, ids), lt(s.bookingAppointments.createdAt, before))),
    );
    const [inquiries] = await this.run((db) =>
      db.delete(s.listingInquiries).where(and(inArray(s.listingInquiries.appId, ids), lt(s.listingInquiries.createdAt, before))),
    );
    const [favorites] = await this.run((db) =>
      db.delete(s.listingFavorites).where(and(inArray(s.listingFavorites.appId, ids), lt(s.listingFavorites.createdAt, before))),
    );
    const [enrollments] = await this.run((db) =>
      db.delete(s.courseEnrollments).where(and(inArray(s.courseEnrollments.appId, ids), lt(s.courseEnrollments.enrolledAt, before))),
    );
    const [progress] = await this.run((db) =>
      db.delete(s.lessonProgress).where(and(inArray(s.lessonProgress.appId, ids), lt(s.lessonProgress.updatedAt, before))),
    );
    // 90.1 Quiz attempts count with the progress.
    const [attempts] = await this.run((db) => db.delete(s.quizAttempts).where(and(inArray(s.quizAttempts.appId, ids), lt(s.quizAttempts.startedAt, before))));
    const [notifications] = await this.run((db) =>
      db
        .delete(s.hostedNotifications)
        .where(and(inArray(s.hostedNotifications.appId, ids), isNotNull(s.hostedNotifications.userId), lt(s.hostedNotifications.createdAt, before))),
    );
    const [devices] = await this.run((db) =>
      db.delete(s.hostedDevices).where(and(inArray(s.hostedDevices.appId, ids), lt(s.hostedDevices.lastSeenAt, before))),
    );
    // 27 Spots taken more than a day ago are freed (the classes count what's left); memberships bought then are gone.
    const [classBookings] = await this.run((db) =>
      db.delete(s.classBookings).where(and(inArray(s.classBookings.appId, ids), lt(s.classBookings.updatedAt, before))),
    );
    if (classBookings.affectedRows > 0) {
      await this.run((db) =>
        db
          .update(s.classSessions)
          .set({
            bookedCount: sql`(select count(*) from ${s.classBookings} where ${s.classBookings.sessionId} = ${s.classSessions.id} and ${s.classBookings.status} = 'booked')`,
          })
          .where(inArray(s.classSessions.appId, ids)),
      );
    }
    const [memberships] = await this.run((db) => db.delete(s.memberships).where(and(inArray(s.memberships.appId, ids), lt(s.memberships.createdAt, before))));
    const [donations] = await this.run((db) => db.delete(s.donations).where(and(inArray(s.donations.appId, ids), lt(s.donations.createdAt, before))));
    // 63 Visitors' questions (their answers cascade) and reviews of demo academies.
    const [questions] = await this.run((db) => db.delete(s.courseQuestions).where(and(inArray(s.courseQuestions.appId, ids), lt(s.courseQuestions.createdAt, before))));
    const [reviews] = await this.run((db) => db.delete(s.courseReviews).where(and(inArray(s.courseReviews.appId, ids), lt(s.courseReviews.createdAt, before))));
    // 212 Visitors' product reviews, saved products and back-in-stock requests (counted with the reviews).
    const [productReviews] = await this.run((db) => db.delete(s.productReviews).where(and(inArray(s.productReviews.appId, ids), lt(s.productReviews.createdAt, before))));
    await this.run((db) => db.delete(s.shopWishlist).where(and(inArray(s.shopWishlist.appId, ids), lt(s.shopWishlist.createdAt, before))));
    await this.run((db) => db.delete(s.stockAlerts).where(and(inArray(s.stockAlerts.appId, ids), lt(s.stockAlerts.createdAt, before))));
    // Studio's demos: what visitors sent, ordered and rode.
    const [shipments] = await this.run((db) => db.delete(s.shipments).where(and(inArray(s.shipments.appId, ids), lt(s.shipments.createdAt, before))));
    const [foodOrders] = await this.run((db) => db.delete(s.foodOrders).where(and(inArray(s.foodOrders.appId, ids), lt(s.foodOrders.createdAt, before))));
    const [rides] = await this.run((db) => db.delete(s.rides).where(and(inArray(s.rides.appId, ids), lt(s.rides.createdAt, before))));
    // 110.5 Teachers visitors followed and rated.
    const [teacherFollows] = await this.run((db) => db.delete(s.teacherFollows).where(and(inArray(s.teacherFollows.appId, ids), lt(s.teacherFollows.createdAt, before))));
    const [teacherReviews] = await this.run((db) => db.delete(s.teacherReviews).where(and(inArray(s.teacherReviews.appId, ids), lt(s.teacherReviews.createdAt, before))));
    // 126 Visitors' travel bookings, saved hotels and alerts (the company's own sample bookings stay).
    const [travelBookings] = await this.run((db) =>
      db.delete(s.travelBookings).where(and(inArray(s.travelBookings.appId, ids), eq(s.travelBookings.sample, false), lt(s.travelBookings.createdAt, before))),
    );
    await this.run((db) => db.delete(s.travelSaved).where(and(inArray(s.travelSaved.appId, ids), lt(s.travelSaved.createdAt, before))));
    await this.run((db) => db.delete(s.travelAlerts).where(and(inArray(s.travelAlerts.appId, ids), lt(s.travelAlerts.createdAt, before))));
    // 210 Visitors' custom-order requests.
    await this.run((db) => db.delete(s.storeRequests).where(and(inArray(s.storeRequests.appId, ids), lt(s.storeRequests.createdAt, before))));
    // 278 The car showroom demo's: visitors' rentals (its own sample rental stays), test drives, cars offered, inquiries and saved cars.
    const [showroomRentals] = await this.run((db) =>
      db.delete(s.showroomRentals).where(and(inArray(s.showroomRentals.appId, ids), eq(s.showroomRentals.sample, false), lt(s.showroomRentals.createdAt, before))),
    );
    const [showroomDrives] = await this.run((db) => db.delete(s.showroomTestDrives).where(and(inArray(s.showroomTestDrives.appId, ids), lt(s.showroomTestDrives.createdAt, before))));
    const [showroomOffered] = await this.run((db) => db.delete(s.showroomSellRequests).where(and(inArray(s.showroomSellRequests.appId, ids), lt(s.showroomSellRequests.createdAt, before))));
    const [showroomInquiries] = await this.run((db) => db.delete(s.showroomInquiries).where(and(inArray(s.showroomInquiries.appId, ids), lt(s.showroomInquiries.createdAt, before))));
    await this.run((db) => db.delete(s.showroomSaved).where(and(inArray(s.showroomSaved.appId, ids), lt(s.showroomSaved.createdAt, before))));
    return {
      showroom: showroomRentals.affectedRows + showroomDrives.affectedRows + showroomOffered.affectedRows + showroomInquiries.affectedRows,
      travelBookings: travelBookings.affectedRows,
      teacherFollows: teacherFollows.affectedRows,
      teacherReviews: teacherReviews.affectedRows,
      shipments: shipments.affectedRows,
      foodOrders: foodOrders.affectedRows,
      rides: rides.affectedRows,
      questions: questions.affectedRows,
      reviews: reviews.affectedRows + productReviews.affectedRows,
      donations: donations.affectedRows,
      orders: orders.affectedRows,
      appointments: appointments.affectedRows,
      inquiries: inquiries.affectedRows,
      favorites: favorites.affectedRows,
      enrollments: enrollments.affectedRows,
      progress: progress.affectedRows + attempts.affectedRows,
      devices: devices.affectedRows,
      notifications: notifications.affectedRows,
      classBookings: classBookings.affectedRows,
      memberships: memberships.affectedRows,
      tickets: tickets.affectedRows,
    };
  }

  // 126 Travel: hotels and flights

  async getTravelSettings(appId: string): Promise<TravelSettings | null> {
    const t = schema.travelSettings;
    const [row] = await this.run((db) => db.select().from(t).where(eq(t.appId, appId)).limit(1));
    return row?.settings ?? null;
  }

  async saveTravelSettings(appId: string, settings: TravelSettings, now: Date): Promise<void> {
    const t = schema.travelSettings;
    await this.run((db) => db.insert(t).values({ appId, settings, updatedAt: now }).onDuplicateKeyUpdate({ set: { settings, updatedAt: now } }));
  }

  private travelHotelOf(row: typeof schema.travelHotels.$inferSelect): TravelHotel {
    return { ...row.data, id: row.id, appId: row.appId, position: row.position, active: row.active, sample: row.sample, createdAt: row.createdAt, updatedAt: row.updatedAt };
  }

  async listTravelHotels(appId: string): Promise<TravelHotel[]> {
    const t = schema.travelHotels;
    const rows = await this.run((db) => db.select().from(t).where(eq(t.appId, appId)).orderBy(asc(t.position), asc(t.id)));
    return rows.map((r) => this.travelHotelOf(r));
  }

  async getTravelHotel(appId: string, id: number): Promise<TravelHotel | null> {
    const t = schema.travelHotels;
    const [row] = await this.run((db) => db.select().from(t).where(and(eq(t.appId, appId), eq(t.id, id))).limit(1));
    return row ? this.travelHotelOf(row) : null;
  }

  async createTravelHotel(input: TravelHotelInput, now: Date): Promise<TravelHotel> {
    const [result] = await this.run((db) =>
      db.insert(schema.travelHotels).values({ appId: input.appId, position: input.position, active: input.active, sample: input.sample, data: hotelData(input) as TravelHotelData, createdAt: now, updatedAt: now }),
    );
    return { ...input, id: Number(result.insertId), createdAt: now, updatedAt: now };
  }

  async updateTravelHotel(appId: string, id: number, patch: Partial<TravelHotelInput>, now: Date): Promise<void> {
    const current = await this.getTravelHotel(appId, id);
    if (!current) return;
    const next = { ...current, ...patch, id, appId };
    const t = schema.travelHotels;
    await this.run((db) =>
      db
        .update(t)
        .set({ position: next.position, active: next.active, sample: next.sample, data: hotelData(next) as TravelHotelData, updatedAt: now })
        .where(and(eq(t.appId, appId), eq(t.id, id))),
    );
  }

  async deleteTravelHotel(appId: string, id: number): Promise<void> {
    // Its rooms, reviews and saves go with it (foreign keys).
    const t = schema.travelHotels;
    await this.run((db) => db.delete(t).where(and(eq(t.appId, appId), eq(t.id, id))));
  }

  private travelRoomOf(row: typeof schema.travelRooms.$inferSelect): TravelRoom {
    return { ...row.data, id: row.id, appId: row.appId, hotelId: row.hotelId, position: row.position, active: row.active, sample: row.sample, createdAt: row.createdAt, updatedAt: row.updatedAt };
  }

  async listTravelRooms(appId: string, hotelId?: number): Promise<TravelRoom[]> {
    const t = schema.travelRooms;
    const rows = await this.run((db) =>
      db
        .select()
        .from(t)
        .where(and(eq(t.appId, appId), hotelId === undefined ? undefined : eq(t.hotelId, hotelId)))
        .orderBy(asc(t.hotelId), asc(t.position), asc(t.id)),
    );
    return rows.map((r) => this.travelRoomOf(r));
  }

  async getTravelRoom(appId: string, id: number): Promise<TravelRoom | null> {
    const t = schema.travelRooms;
    const [row] = await this.run((db) => db.select().from(t).where(and(eq(t.appId, appId), eq(t.id, id))).limit(1));
    return row ? this.travelRoomOf(row) : null;
  }

  async createTravelRoom(input: TravelRoomInput, now: Date): Promise<TravelRoom> {
    const [result] = await this.run((db) =>
      db
        .insert(schema.travelRooms)
        .values({ appId: input.appId, hotelId: input.hotelId, position: input.position, active: input.active, sample: input.sample, data: roomData(input) as TravelRoomData, createdAt: now, updatedAt: now }),
    );
    return { ...input, id: Number(result.insertId), createdAt: now, updatedAt: now };
  }

  async updateTravelRoom(appId: string, id: number, patch: Partial<TravelRoomInput>, now: Date): Promise<void> {
    const current = await this.getTravelRoom(appId, id);
    if (!current) return;
    const next = { ...current, ...patch, id, appId, hotelId: current.hotelId };
    const t = schema.travelRooms;
    await this.run((db) =>
      db
        .update(t)
        .set({ position: next.position, active: next.active, sample: next.sample, data: roomData(next) as TravelRoomData, updatedAt: now })
        .where(and(eq(t.appId, appId), eq(t.id, id))),
    );
  }

  async deleteTravelRoom(appId: string, id: number): Promise<void> {
    const t = schema.travelRooms;
    await this.run((db) => db.delete(t).where(and(eq(t.appId, appId), eq(t.id, id))));
  }

  private travelFlightOf(row: typeof schema.travelFlights.$inferSelect): TravelFlight {
    return { ...row.data, id: row.id, appId: row.appId, departs: row.departs, active: row.active, sample: row.sample, createdAt: row.createdAt, updatedAt: row.updatedAt };
  }

  async listTravelFlights(appId: string): Promise<TravelFlight[]> {
    const t = schema.travelFlights;
    const rows = await this.run((db) => db.select().from(t).where(eq(t.appId, appId)).orderBy(asc(t.departs), asc(t.id)));
    return rows.map((r) => this.travelFlightOf(r));
  }

  async getTravelFlight(appId: string, id: number): Promise<TravelFlight | null> {
    const t = schema.travelFlights;
    const [row] = await this.run((db) => db.select().from(t).where(and(eq(t.appId, appId), eq(t.id, id))).limit(1));
    return row ? this.travelFlightOf(row) : null;
  }

  async createTravelFlight(input: TravelFlightInput, now: Date): Promise<TravelFlight> {
    const [result] = await this.run((db) =>
      db
        .insert(schema.travelFlights)
        .values({ appId: input.appId, departs: input.departs, active: input.active, sample: input.sample, data: flightData(input) as TravelFlightData, createdAt: now, updatedAt: now }),
    );
    return { ...input, id: Number(result.insertId), createdAt: now, updatedAt: now };
  }

  async updateTravelFlight(appId: string, id: number, patch: Partial<TravelFlightInput>, now: Date): Promise<void> {
    const current = await this.getTravelFlight(appId, id);
    if (!current) return;
    const next = { ...current, ...patch, id, appId };
    const t = schema.travelFlights;
    await this.run((db) =>
      db
        .update(t)
        .set({ departs: next.departs, active: next.active, sample: next.sample, data: flightData(next) as TravelFlightData, updatedAt: now })
        .where(and(eq(t.appId, appId), eq(t.id, id))),
    );
  }

  async deleteTravelFlight(appId: string, id: number): Promise<void> {
    const t = schema.travelFlights;
    await this.run((db) => db.delete(t).where(and(eq(t.appId, appId), eq(t.id, id))));
  }

  private travelBookingOf(row: typeof schema.travelBookings.$inferSelect): TravelBooking {
    return {
      ...row.data,
      id: row.id,
      appId: row.appId,
      userId: row.userId,
      reference: row.reference,
      status: row.status,
      holdUntil: row.holdUntil,
      sample: row.sample,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    };
  }

  private travelBookingValues(booking: Omit<TravelBooking, "id">) {
    return {
      appId: booking.appId,
      userId: booking.userId,
      reference: booking.reference,
      status: booking.status,
      ...bookingColumns(booking),
      holdUntil: booking.holdUntil,
      sample: booking.sample,
      data: bookingData(booking) as TravelBookingData,
      createdAt: booking.createdAt,
      updatedAt: booking.updatedAt,
    };
  }

  /** Locks the room's and the flights' rows, then reads the bookings holding them now (not `except`). */
  private async travelHoldsLocked(tx: Tx, appId: string, on: { roomId?: number; from?: string; to?: string; flightIds?: number[] }, now: Date, except?: number): Promise<TravelBooking[]> {
    const b = schema.travelBookings;
    const flightIds = on.flightIds ?? [];
    if (on.roomId !== undefined) {
      await tx.select({ id: schema.travelRooms.id }).from(schema.travelRooms).where(and(eq(schema.travelRooms.appId, appId), eq(schema.travelRooms.id, on.roomId))).for("update");
    }
    if (flightIds.length) {
      await tx.select({ id: schema.travelFlights.id }).from(schema.travelFlights).where(and(eq(schema.travelFlights.appId, appId), inArray(schema.travelFlights.id, flightIds))).for("update");
    }
    const which: SQL[] = [];
    if (on.roomId !== undefined) which.push(and(eq(b.roomId, on.roomId), lt(b.checkIn, on.to ?? "9999-12-31"), gt(b.checkOut, on.from ?? "0000-01-01"))!);
    if (flightIds.length) which.push(or(inArray(b.outFlightId, flightIds), inArray(b.inFlightId, flightIds))!);
    if (!which.length) return [];
    const rows = await tx
      .select()
      .from(b)
      .where(and(eq(b.appId, appId), inArray(b.status, ["awaiting_payment", "confirmed", "completed"]), or(...which), except === undefined ? undefined : ne(b.id, except)));
    return rows.map((r) => this.travelBookingOf(r)).filter((booking) => holdsOn(booking, on, now));
  }

  async createTravelBooking(input: TravelBookingInput, check: (others: TravelBooking[]) => string | null, now: Date): Promise<{ ok: true; booking: TravelBooking } | { ok: false; reason: string }> {
    return this.run((db) =>
      db.transaction(async (tx) => {
        const refused = check(await this.travelHoldsLocked(tx, input.appId, holdsOf(input), now));
        if (refused) return { ok: false as const, reason: refused };
        const [result] = await tx.insert(schema.travelBookings).values(this.travelBookingValues(input));
        return { ok: true as const, booking: { ...input, id: Number(result.insertId) } };
      }),
    );
  }

  async updateTravelBooking(
    appId: string,
    id: number,
    patch: TravelBookingPatch,
    expect: { statuses: TravelBookingStatus[]; check?: (others: TravelBooking[], next: TravelBooking) => string | null },
    now: Date,
  ): Promise<{ ok: true; booking: TravelBooking } | { ok: false; reason: string }> {
    const b = schema.travelBookings;
    return this.run((db) =>
      db.transaction(async (tx) => {
        const [row] = await tx
          .select()
          .from(b)
          .where(and(eq(b.appId, appId), eq(b.id, id)))
          .for("update");
        if (!row) return { ok: false as const, reason: "not_found" };
        const current = this.travelBookingOf(row);
        if (!expect.statuses.includes(current.status)) return { ok: false as const, reason: "invalid_status" };
        const next: TravelBooking = { ...current, ...patch, id, appId, createdAt: current.createdAt, updatedAt: now };
        if (expect.check) {
          const refused = expect.check(await this.travelHoldsLocked(tx, appId, holdsOf(next), now, id), next);
          if (refused) return { ok: false as const, reason: refused };
        }
        const { appId: _app, createdAt: _created, ...values } = this.travelBookingValues(next);
        void _app;
        void _created;
        await tx.update(b).set(values).where(and(eq(b.appId, appId), eq(b.id, id)));
        return { ok: true as const, booking: next };
      }),
    );
  }

  async getTravelBooking(appId: string, id: number): Promise<TravelBooking | null> {
    const b = schema.travelBookings;
    const [row] = await this.run((db) => db.select().from(b).where(and(eq(b.appId, appId), eq(b.id, id))).limit(1));
    return row ? this.travelBookingOf(row) : null;
  }

  async listTravelBookings(query: TravelBookingQuery): Promise<{ items: TravelBooking[]; total: number }> {
    const b = schema.travelBookings;
    const search = query.search?.trim() ?? "";
    const where = and(
      eq(b.appId, query.appId),
      query.userId === undefined ? undefined : eq(b.userId, query.userId),
      query.statuses ? inArray(b.status, query.statuses) : undefined,
      query.hotelId === undefined ? undefined : eq(b.hotelId, query.hotelId),
      query.flightId === undefined ? undefined : or(eq(b.outFlightId, query.flightId), eq(b.inFlightId, query.flightId)),
      search ? or(like(b.reference, `%${search.replace(/[%_\\]/g, "\\$&")}%`), like(b.data, `%${search.replace(/[%_\\"]/g, "\\$&")}%`)) : undefined,
    );
    const [rows, [total]] = await Promise.all([
      this.run((db) =>
        db
          .select()
          .from(b)
          .where(where)
          .orderBy(desc(b.createdAt), desc(b.id))
          .limit(query.perPage)
          .offset((query.page - 1) * query.perPage),
      ),
      this.run((db) => db.select({ n: count() }).from(b).where(where)),
    ]);
    return { items: rows.map((r) => this.travelBookingOf(r)), total: total?.n ?? 0 };
  }

  async listTravelHolds(appId: string, on: { roomId?: number; from?: string; to?: string; flightIds?: number[] }, now: Date): Promise<TravelBooking[]> {
    const b = schema.travelBookings;
    const flightIds = on.flightIds ?? [];
    const which: SQL[] = [];
    if (on.roomId !== undefined) which.push(and(eq(b.roomId, on.roomId), lt(b.checkIn, on.to ?? "9999-12-31"), gt(b.checkOut, on.from ?? "0000-01-01"))!);
    if (flightIds.length) which.push(or(inArray(b.outFlightId, flightIds), inArray(b.inFlightId, flightIds))!);
    if (!which.length) return [];
    const rows = await this.run((db) =>
      db
        .select()
        .from(b)
        .where(and(eq(b.appId, appId), inArray(b.status, ["awaiting_payment", "confirmed", "completed"]), or(...which))),
    );
    return rows.map((r) => this.travelBookingOf(r)).filter((booking) => holdsOn(booking, on, now));
  }

  private travelReviewOf(row: typeof schema.travelReviews.$inferSelect): TravelReview {
    return { ...row.data, id: row.id, appId: row.appId, hotelId: row.hotelId, bookingId: row.bookingId, userId: row.userId, hidden: row.hidden, createdAt: row.createdAt };
  }

  async addTravelReview(input: TravelReviewInput): Promise<TravelReview | null> {
    try {
      const [result] = await this.run((db) =>
        db.insert(schema.travelReviews).values({
          appId: input.appId,
          hotelId: input.hotelId,
          bookingId: input.bookingId,
          userId: input.userId,
          hidden: input.hidden,
          data: reviewData(input) as TravelReviewData,
          createdAt: input.createdAt,
        }),
      );
      return { ...input, id: Number(result.insertId) };
    } catch (error) {
      // The booking's review is already there (the unique key).
      if ((error as { errno?: number }).errno === 1062 || (error as { cause?: { errno?: number } }).cause?.errno === 1062) return null;
      throw error;
    }
  }

  async listTravelReviews(appId: string, hotelId?: number): Promise<TravelReview[]> {
    const t = schema.travelReviews;
    const rows = await this.run((db) =>
      db
        .select()
        .from(t)
        .where(and(eq(t.appId, appId), hotelId === undefined ? undefined : eq(t.hotelId, hotelId)))
        .orderBy(desc(t.createdAt), desc(t.id)),
    );
    return rows.map((r) => this.travelReviewOf(r));
  }

  async getTravelReviewOfBooking(appId: string, bookingId: number): Promise<TravelReview | null> {
    const t = schema.travelReviews;
    const [row] = await this.run((db) => db.select().from(t).where(and(eq(t.appId, appId), eq(t.bookingId, bookingId))).limit(1));
    return row ? this.travelReviewOf(row) : null;
  }

  async setTravelReviewHidden(appId: string, id: number, hidden: boolean): Promise<void> {
    const t = schema.travelReviews;
    await this.run((db) => db.update(t).set({ hidden }).where(and(eq(t.appId, appId), eq(t.id, id))));
  }

  async listTravelSaved(appId: string, userId: number): Promise<number[]> {
    const t = schema.travelSaved;
    const rows = await this.run((db) =>
      db
        .select({ hotelId: t.hotelId })
        .from(t)
        .where(and(eq(t.appId, appId), eq(t.userId, userId)))
        .orderBy(desc(t.createdAt)),
    );
    return rows.map((r) => r.hotelId);
  }

  async setTravelSaved(appId: string, userId: number, hotelId: number, saved: boolean, now: Date): Promise<void> {
    const t = schema.travelSaved;
    if (!saved) {
      await this.run((db) => db.delete(t).where(and(eq(t.appId, appId), eq(t.userId, userId), eq(t.hotelId, hotelId))));
      return;
    }
    await this.run((db) => db.insert(t).values({ appId, userId, hotelId, createdAt: now }).onDuplicateKeyUpdate({ set: { hotelId } }));
  }

  private travelAlertOf(row: typeof schema.travelAlerts.$inferSelect): TravelAlert {
    return { ...row.data, id: row.id, appId: row.appId, userId: row.userId, createdAt: row.createdAt, updatedAt: row.updatedAt };
  }

  async listTravelAlerts(appId: string, userId?: number): Promise<TravelAlert[]> {
    const t = schema.travelAlerts;
    const rows = await this.run((db) =>
      db
        .select()
        .from(t)
        .where(and(eq(t.appId, appId), userId === undefined ? undefined : eq(t.userId, userId)))
        .orderBy(desc(t.createdAt), desc(t.id)),
    );
    return rows.map((r) => this.travelAlertOf(r));
  }

  async createTravelAlert(input: TravelAlertInput): Promise<TravelAlert> {
    const [result] = await this.run((db) =>
      db.insert(schema.travelAlerts).values({ appId: input.appId, userId: input.userId, data: alertData(input) as TravelAlertData, createdAt: input.createdAt, updatedAt: input.updatedAt }),
    );
    return { ...input, id: Number(result.insertId) };
  }

  async updateTravelAlert(appId: string, id: number, patch: Partial<Pick<TravelAlert, "lastCents" | "updatedAt">>): Promise<void> {
    const t = schema.travelAlerts;
    const [row] = await this.run((db) => db.select().from(t).where(and(eq(t.appId, appId), eq(t.id, id))).limit(1));
    if (!row) return;
    const next = { ...this.travelAlertOf(row), ...patch };
    await this.run((db) => db.update(t).set({ data: alertData(next) as TravelAlertData, updatedAt: next.updatedAt }).where(and(eq(t.appId, appId), eq(t.id, id))));
  }

  async deleteTravelAlert(appId: string, userId: number, id: number): Promise<void> {
    const t = schema.travelAlerts;
    await this.run((db) => db.delete(t).where(and(eq(t.appId, appId), eq(t.userId, userId), eq(t.id, id))));
  }

  // 260 The car showroom

  async getShowroomSettings(appId: string): Promise<ShowroomSettings | null> {
    const t = schema.showroomSettings;
    const [row] = await this.run((db) => db.select().from(t).where(eq(t.appId, appId)).limit(1));
    return row?.settings ?? null;
  }

  async saveShowroomSettings(appId: string, settings: ShowroomSettings, now: Date): Promise<void> {
    const t = schema.showroomSettings;
    await this.run((db) => db.insert(t).values({ appId, settings, updatedAt: now }).onDuplicateKeyUpdate({ set: { settings, updatedAt: now } }));
  }

  private showroomVehicleOf(row: typeof schema.showroomVehicles.$inferSelect): ShowroomVehicle {
    return { ...row.data, id: row.id, appId: row.appId, listing: row.listing, status: row.status, active: row.active, featured: row.featured, position: row.position, sample: row.sample, createdAt: row.createdAt, updatedAt: row.updatedAt };
  }

  async listShowroomVehicles(appId: string): Promise<ShowroomVehicle[]> {
    const t = schema.showroomVehicles;
    const rows = await this.run((db) => db.select().from(t).where(eq(t.appId, appId)).orderBy(asc(t.position), asc(t.id)));
    return rows.map((r) => this.showroomVehicleOf(r));
  }

  async getShowroomVehicle(appId: string, id: number): Promise<ShowroomVehicle | null> {
    const t = schema.showroomVehicles;
    const [row] = await this.run((db) => db.select().from(t).where(and(eq(t.appId, appId), eq(t.id, id))).limit(1));
    return row ? this.showroomVehicleOf(row) : null;
  }

  async createShowroomVehicle(input: ShowroomVehicleInput, now: Date): Promise<ShowroomVehicle> {
    const [result] = await this.run((db) =>
      db.insert(schema.showroomVehicles).values({
        appId: input.appId,
        listing: input.listing,
        status: input.status,
        active: input.active,
        featured: input.featured,
        position: input.position,
        sample: input.sample,
        data: vehicleData(input) as ShowroomVehicleData,
        createdAt: now,
        updatedAt: now,
      }),
    );
    return { ...input, id: Number(result.insertId), createdAt: now, updatedAt: now };
  }

  async updateShowroomVehicle(appId: string, id: number, patch: Partial<ShowroomVehicleInput>, now: Date): Promise<void> {
    const current = await this.getShowroomVehicle(appId, id);
    if (!current) return;
    const next = { ...current, ...patch };
    const t = schema.showroomVehicles;
    await this.run((db) =>
      db
        .update(t)
        .set({ listing: next.listing, status: next.status, active: next.active, featured: next.featured, position: next.position, sample: next.sample, data: vehicleData(next) as ShowroomVehicleData, updatedAt: now })
        .where(and(eq(t.appId, appId), eq(t.id, id))),
    );
  }

  async deleteShowroomVehicle(appId: string, id: number): Promise<void> {
    const t = schema.showroomVehicles;
    // Its saved marks go with it (the foreign key); rentals, test drives and inquiries keep the car as booked.
    await this.run((db) => db.delete(t).where(and(eq(t.appId, appId), eq(t.id, id))));
  }

  private showroomRentalOf(row: typeof schema.showroomRentals.$inferSelect): ShowroomRental {
    return {
      ...row.data,
      id: row.id,
      appId: row.appId,
      vehicleId: row.vehicleId,
      userId: row.userId,
      reference: row.reference,
      status: row.status,
      pickupDate: row.pickupDate,
      returnDate: row.returnDate,
      holdUntil: row.holdUntil,
      sample: row.sample,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    };
  }

  private showroomRentalValues(rental: Omit<ShowroomRental, "id">) {
    return {
      appId: rental.appId,
      vehicleId: rental.vehicleId,
      userId: rental.userId,
      reference: rental.reference,
      status: rental.status,
      pickupDate: rental.pickupDate,
      returnDate: rental.returnDate,
      holdUntil: rental.holdUntil,
      sample: rental.sample,
      data: rentalData(rental) as ShowroomRentalData,
      createdAt: rental.createdAt,
      updatedAt: rental.updatedAt,
    };
  }

  /** Locks the car's row, then reads the rentals holding it on a day of [from, to) now (not `except`). */
  private async showroomHoldsLocked(tx: Tx, appId: string, vehicleId: number, from: string, to: string, now: Date, except?: number): Promise<ShowroomRental[]> {
    const v = schema.showroomVehicles;
    await tx.select({ id: v.id }).from(v).where(and(eq(v.appId, appId), eq(v.id, vehicleId))).for("update");
    const r = schema.showroomRentals;
    const rows = await tx
      .select()
      .from(r)
      .where(
        and(
          eq(r.appId, appId),
          eq(r.vehicleId, vehicleId),
          inArray(r.status, ["awaiting_payment", "confirmed", "picked_up"]),
          lt(r.pickupDate, to),
          gt(r.returnDate, from),
          except === undefined ? undefined : ne(r.id, except),
        ),
      );
    return rows.map((row) => this.showroomRentalOf(row)).filter((rental) => rentalHoldsOn(rental, vehicleId, from, to, now));
  }

  async createShowroomRental(input: ShowroomRentalInput, check: (others: ShowroomRental[]) => string | null, now: Date): Promise<{ ok: true; rental: ShowroomRental } | { ok: false; reason: string }> {
    return this.run((db) =>
      db.transaction(async (tx) => {
        const refused = check(await this.showroomHoldsLocked(tx, input.appId, input.vehicleId, input.pickupDate, input.returnDate, now));
        if (refused) return { ok: false as const, reason: refused };
        const [result] = await tx.insert(schema.showroomRentals).values(this.showroomRentalValues(input));
        return { ok: true as const, rental: { ...input, id: Number(result.insertId) } };
      }),
    );
  }

  async updateShowroomRental(
    appId: string,
    id: number,
    patch: ShowroomRentalPatch,
    expect: { statuses: ShowroomRentalStatus[]; check?: (others: ShowroomRental[], next: ShowroomRental) => string | null },
    now: Date,
  ): Promise<{ ok: true; rental: ShowroomRental } | { ok: false; reason: string }> {
    const r = schema.showroomRentals;
    return this.run((db) =>
      db.transaction(async (tx) => {
        const [row] = await tx
          .select()
          .from(r)
          .where(and(eq(r.appId, appId), eq(r.id, id)))
          .for("update");
        if (!row) return { ok: false as const, reason: "not_found" };
        const current = this.showroomRentalOf(row);
        if (!expect.statuses.includes(current.status)) return { ok: false as const, reason: "invalid_status" };
        const next: ShowroomRental = { ...current, ...patch, id, appId, createdAt: current.createdAt, updatedAt: now };
        if (expect.check) {
          const refused = expect.check(await this.showroomHoldsLocked(tx, appId, next.vehicleId, next.pickupDate, next.returnDate, now, id), next);
          if (refused) return { ok: false as const, reason: refused };
        }
        const { appId: _app, createdAt: _created, ...values } = this.showroomRentalValues(next);
        void _app;
        void _created;
        await tx.update(r).set(values).where(and(eq(r.appId, appId), eq(r.id, id)));
        return { ok: true as const, rental: next };
      }),
    );
  }

  async getShowroomRental(appId: string, id: number): Promise<ShowroomRental | null> {
    const r = schema.showroomRentals;
    const [row] = await this.run((db) => db.select().from(r).where(and(eq(r.appId, appId), eq(r.id, id))).limit(1));
    return row ? this.showroomRentalOf(row) : null;
  }

  /** A search in a showroom list: a column's text or anything in its data. */
  private showroomSearch(search: string | undefined, column: AnyMySqlColumn | null, data: AnyMySqlColumn): SQL | undefined {
    const text = search?.trim() ?? "";
    if (!text) return undefined;
    const escaped = text.replace(/[%_\\]/g, "\\$&");
    const inData = like(data, `%${text.replace(/[%_\\"]/g, "\\$&")}%`);
    return column ? or(like(column, `%${escaped}%`), inData) : inData;
  }

  async listShowroomRentals(query: ShowroomQuery<ShowroomRentalStatus>): Promise<{ items: ShowroomRental[]; total: number }> {
    const r = schema.showroomRentals;
    const where = and(
      eq(r.appId, query.appId),
      query.userId === undefined ? undefined : eq(r.userId, query.userId),
      query.vehicleId === undefined ? undefined : eq(r.vehicleId, query.vehicleId),
      query.statuses ? inArray(r.status, query.statuses) : undefined,
      this.showroomSearch(query.search, r.reference, r.data),
    );
    const [rows, [total]] = await Promise.all([
      this.run((db) =>
        db
          .select()
          .from(r)
          .where(where)
          .orderBy(desc(r.createdAt), desc(r.id))
          .limit(query.perPage)
          .offset((query.page - 1) * query.perPage),
      ),
      this.run((db) => db.select({ n: count() }).from(r).where(where)),
    ]);
    return { items: rows.map((row) => this.showroomRentalOf(row)), total: total?.n ?? 0 };
  }

  async listShowroomRentalHolds(appId: string, vehicleId: number, from: string, to: string, now: Date): Promise<ShowroomRental[]> {
    const r = schema.showroomRentals;
    const rows = await this.run((db) =>
      db
        .select()
        .from(r)
        .where(and(eq(r.appId, appId), eq(r.vehicleId, vehicleId), inArray(r.status, ["awaiting_payment", "confirmed", "picked_up"]), lt(r.pickupDate, to), gt(r.returnDate, from))),
    );
    return rows.map((row) => this.showroomRentalOf(row)).filter((rental) => rentalHoldsOn(rental, vehicleId, from, to, now));
  }

  private showroomTestDriveOf(row: typeof schema.showroomTestDrives.$inferSelect): ShowroomTestDrive {
    return { ...row.data, id: row.id, appId: row.appId, vehicleId: row.vehicleId, userId: row.userId, status: row.status, startsAt: row.startsAt, createdAt: row.createdAt, updatedAt: row.updatedAt };
  }

  async createShowroomTestDrive(input: ShowroomTestDriveInput, check: (others: ShowroomTestDrive[]) => string | null): Promise<{ ok: true; testDrive: ShowroomTestDrive } | { ok: false; reason: string }> {
    const d = schema.showroomTestDrives;
    const v = schema.showroomVehicles;
    const { from, to } = testDriveWindow(input.startsAt);
    return this.run((db) =>
      db.transaction(async (tx) => {
        await tx.select({ id: v.id }).from(v).where(and(eq(v.appId, input.appId), eq(v.id, input.vehicleId))).for("update");
        const rows = await tx
          .select()
          .from(d)
          .where(and(eq(d.appId, input.appId), eq(d.vehicleId, input.vehicleId), inArray(d.status, ["requested", "confirmed"]), gte(d.startsAt, from), lt(d.startsAt, to)));
        const refused = check(rows.map((row) => this.showroomTestDriveOf(row)));
        if (refused) return { ok: false as const, reason: refused };
        const [result] = await tx.insert(d).values({
          appId: input.appId,
          vehicleId: input.vehicleId,
          userId: input.userId,
          status: input.status,
          startsAt: input.startsAt,
          data: testDriveData(input) as ShowroomTestDriveData,
          createdAt: input.createdAt,
          updatedAt: input.updatedAt,
        });
        return { ok: true as const, testDrive: { ...input, id: Number(result.insertId) } };
      }),
    );
  }

  async updateShowroomTestDrive(appId: string, id: number, patch: Partial<Omit<ShowroomTestDrive, "id" | "appId" | "createdAt">>, now: Date): Promise<ShowroomTestDrive | null> {
    const current = await this.getShowroomTestDrive(appId, id);
    if (!current) return null;
    const next: ShowroomTestDrive = { ...current, ...patch, id, appId, createdAt: current.createdAt, updatedAt: now };
    const d = schema.showroomTestDrives;
    await this.run((db) =>
      db
        .update(d)
        .set({ vehicleId: next.vehicleId, userId: next.userId, status: next.status, startsAt: next.startsAt, data: testDriveData(next) as ShowroomTestDriveData, updatedAt: now })
        .where(and(eq(d.appId, appId), eq(d.id, id))),
    );
    return next;
  }

  async getShowroomTestDrive(appId: string, id: number): Promise<ShowroomTestDrive | null> {
    const d = schema.showroomTestDrives;
    const [row] = await this.run((db) => db.select().from(d).where(and(eq(d.appId, appId), eq(d.id, id))).limit(1));
    return row ? this.showroomTestDriveOf(row) : null;
  }

  async listShowroomTestDrives(query: ShowroomQuery<ShowroomTestDriveStatus> & { from?: Date; to?: Date }): Promise<{ items: ShowroomTestDrive[]; total: number }> {
    const d = schema.showroomTestDrives;
    const timed = Boolean(query.from || query.to);
    const where = and(
      eq(d.appId, query.appId),
      query.userId === undefined ? undefined : eq(d.userId, query.userId),
      query.vehicleId === undefined ? undefined : eq(d.vehicleId, query.vehicleId),
      query.statuses ? inArray(d.status, query.statuses) : undefined,
      query.from ? gte(d.startsAt, query.from) : undefined,
      query.to ? lt(d.startsAt, query.to) : undefined,
      this.showroomSearch(query.search, null, d.data),
    );
    const [rows, [total]] = await Promise.all([
      this.run((db) =>
        db
          .select()
          .from(d)
          .where(where)
          .orderBy(...(timed ? [asc(d.startsAt), asc(d.id)] : [desc(d.createdAt), desc(d.id)]))
          .limit(query.perPage)
          .offset((query.page - 1) * query.perPage),
      ),
      this.run((db) => db.select({ n: count() }).from(d).where(where)),
    ]);
    return { items: rows.map((row) => this.showroomTestDriveOf(row)), total: total?.n ?? 0 };
  }

  private showroomSellOf(row: typeof schema.showroomSellRequests.$inferSelect): ShowroomSellRequest {
    return { ...row.data, id: row.id, appId: row.appId, userId: row.userId, status: row.status, createdAt: row.createdAt, updatedAt: row.updatedAt };
  }

  async createShowroomSellRequest(input: ShowroomSellRequestInput): Promise<ShowroomSellRequest> {
    const [result] = await this.run((db) =>
      db.insert(schema.showroomSellRequests).values({ appId: input.appId, userId: input.userId, status: input.status, data: sellData(input) as ShowroomSellData, createdAt: input.createdAt, updatedAt: input.updatedAt }),
    );
    return { ...input, id: Number(result.insertId) };
  }

  async updateShowroomSellRequest(appId: string, id: number, patch: Partial<Omit<ShowroomSellRequest, "id" | "appId" | "createdAt">>, now: Date): Promise<ShowroomSellRequest | null> {
    const current = await this.getShowroomSellRequest(appId, id);
    if (!current) return null;
    const next: ShowroomSellRequest = { ...current, ...patch, id, appId, createdAt: current.createdAt, updatedAt: now };
    const t = schema.showroomSellRequests;
    await this.run((db) => db.update(t).set({ userId: next.userId, status: next.status, data: sellData(next) as ShowroomSellData, updatedAt: now }).where(and(eq(t.appId, appId), eq(t.id, id))));
    return next;
  }

  async getShowroomSellRequest(appId: string, id: number): Promise<ShowroomSellRequest | null> {
    const t = schema.showroomSellRequests;
    const [row] = await this.run((db) => db.select().from(t).where(and(eq(t.appId, appId), eq(t.id, id))).limit(1));
    return row ? this.showroomSellOf(row) : null;
  }

  async listShowroomSellRequests(query: ShowroomQuery<ShowroomSellStatus>): Promise<{ items: ShowroomSellRequest[]; total: number }> {
    const t = schema.showroomSellRequests;
    const where = and(
      eq(t.appId, query.appId),
      query.userId === undefined ? undefined : eq(t.userId, query.userId),
      query.statuses ? inArray(t.status, query.statuses) : undefined,
      this.showroomSearch(query.search, null, t.data),
    );
    const [rows, [total]] = await Promise.all([
      this.run((db) =>
        db
          .select()
          .from(t)
          .where(where)
          .orderBy(desc(t.createdAt), desc(t.id))
          .limit(query.perPage)
          .offset((query.page - 1) * query.perPage),
      ),
      this.run((db) => db.select({ n: count() }).from(t).where(where)),
    ]);
    return { items: rows.map((row) => this.showroomSellOf(row)), total: total?.n ?? 0 };
  }

  private showroomInquiryOf(row: typeof schema.showroomInquiries.$inferSelect): ShowroomInquiry {
    return { ...row.data, id: row.id, appId: row.appId, vehicleId: row.vehicleId, userId: row.userId, status: row.status, createdAt: row.createdAt, updatedAt: row.updatedAt };
  }

  async createShowroomInquiry(input: ShowroomInquiryInput): Promise<ShowroomInquiry> {
    const [result] = await this.run((db) =>
      db
        .insert(schema.showroomInquiries)
        .values({ appId: input.appId, vehicleId: input.vehicleId, userId: input.userId, status: input.status, data: inquiryData(input) as ShowroomInquiryData, createdAt: input.createdAt, updatedAt: input.updatedAt }),
    );
    return { ...input, id: Number(result.insertId) };
  }

  async updateShowroomInquiry(appId: string, id: number, patch: Partial<Omit<ShowroomInquiry, "id" | "appId" | "createdAt">>, now: Date): Promise<ShowroomInquiry | null> {
    const current = await this.getShowroomInquiry(appId, id);
    if (!current) return null;
    const next: ShowroomInquiry = { ...current, ...patch, id, appId, createdAt: current.createdAt, updatedAt: now };
    const t = schema.showroomInquiries;
    await this.run((db) =>
      db
        .update(t)
        .set({ vehicleId: next.vehicleId, userId: next.userId, status: next.status, data: inquiryData(next) as ShowroomInquiryData, updatedAt: now })
        .where(and(eq(t.appId, appId), eq(t.id, id))),
    );
    return next;
  }

  async getShowroomInquiry(appId: string, id: number): Promise<ShowroomInquiry | null> {
    const t = schema.showroomInquiries;
    const [row] = await this.run((db) => db.select().from(t).where(and(eq(t.appId, appId), eq(t.id, id))).limit(1));
    return row ? this.showroomInquiryOf(row) : null;
  }

  async listShowroomInquiries(query: ShowroomQuery<ShowroomInquiryStatus>): Promise<{ items: ShowroomInquiry[]; total: number }> {
    const t = schema.showroomInquiries;
    const where = and(
      eq(t.appId, query.appId),
      query.userId === undefined ? undefined : eq(t.userId, query.userId),
      query.vehicleId === undefined ? undefined : eq(t.vehicleId, query.vehicleId),
      query.statuses ? inArray(t.status, query.statuses) : undefined,
      this.showroomSearch(query.search, null, t.data),
    );
    const [rows, [total]] = await Promise.all([
      this.run((db) =>
        db
          .select()
          .from(t)
          .where(where)
          .orderBy(desc(t.createdAt), desc(t.id))
          .limit(query.perPage)
          .offset((query.page - 1) * query.perPage),
      ),
      this.run((db) => db.select({ n: count() }).from(t).where(where)),
    ]);
    return { items: rows.map((row) => this.showroomInquiryOf(row)), total: total?.n ?? 0 };
  }

  async listShowroomSaved(appId: string, userId: number): Promise<number[]> {
    const t = schema.showroomSaved;
    const rows = await this.run((db) =>
      db
        .select({ vehicleId: t.vehicleId })
        .from(t)
        .where(and(eq(t.appId, appId), eq(t.userId, userId)))
        .orderBy(desc(t.createdAt)),
    );
    return rows.map((r) => r.vehicleId);
  }

  async setShowroomSaved(appId: string, userId: number, vehicleId: number, saved: boolean, now: Date): Promise<void> {
    const t = schema.showroomSaved;
    if (!saved) {
      await this.run((db) => db.delete(t).where(and(eq(t.appId, appId), eq(t.userId, userId), eq(t.vehicleId, vehicleId))));
      return;
    }
    await this.run((db) => db.insert(t).values({ appId, userId, vehicleId, createdAt: now }).onDuplicateKeyUpdate({ set: { vehicleId } }));
  }

  // 14.1 We publish for you
  async getPublishingRequest(appId: string): Promise<PublishingRequest | null> {
    const t = schema.publishingRequests;
    const [row] = await this.run((db) => db.select().from(t).where(eq(t.appId, appId)).limit(1));
    return row ? toPublishingRequest(row) : null;
  }

  async savePublishingRequest(request: PublishingRequest): Promise<void> {
    const row = fromPublishingRequest(request);
    // Everything but the key and the creation time.
    const update: Partial<typeof row> = { ...row };
    delete update.appId;
    delete update.createdAt;
    await this.run((db) => db.insert(schema.publishingRequests).values(row).onDuplicateKeyUpdate({ set: update }));
  }

  async listManagedPublishingRequests(): Promise<PublishingRequest[]> {
    const t = schema.publishingRequests;
    const rows = await this.run((db) => db.select().from(t).where(eq(t.mode, "managed")).orderBy(asc(t.requestedAt), asc(t.appId)));
    return rows.map(toPublishingRequest);
  }

  async addPublishingEvent(event: Omit<PublishingEvent, "id">): Promise<PublishingEvent> {
    const [result] = await this.run((db) => db.insert(schema.publishingEvents).values(event));
    return { id: Number(result.insertId), ...event };
  }

  async listPublishingEvents(appId: string): Promise<PublishingEvent[]> {
    const t = schema.publishingEvents;
    return this.run((db) => db.select().from(t).where(eq(t.appId, appId)).orderBy(desc(t.at), desc(t.id)));
  }

  // 44 Analytics for app owners

  async insertAnalyticsEvents(events: AnalyticsEventRow[]): Promise<void> {
    if (events.length === 0) return;
    await this.run((db) => db.insert(schema.analyticsEvents).values(events));
  }

  async listAnalyticsEvents(appId: string, day: string): Promise<AnalyticsEventRow[]> {
    const t = schema.analyticsEvents;
    const rows = await this.run((db) => db.select().from(t).where(and(eq(t.appId, appId), eq(t.day, day))));
    return rows.map((row) => {
      const event: AnalyticsEventRow & { id?: number } = { ...row, firstOpen: Boolean(row.firstOpen) };
      delete event.id;
      return event;
    });
  }

  async countAppOpens(appId: string, day: string): Promise<number> {
    const t = schema.analyticsEvents;
    const [row] = await this.run((db) => db.select({ n: count() }).from(t).where(and(eq(t.appId, appId), eq(t.day, day), eq(t.type, "app_open"))));
    return Number(row?.n ?? 0);
  }

  async countAnalyticsActive(appId: string, fromDay: string, toDay: string): Promise<number> {
    const t = schema.analyticsEvents;
    const rows = await this.run((db) =>
      db
        .select({ n: sql<number>`count(distinct ${t.installId})` })
        .from(t)
        .where(and(eq(t.appId, appId), gte(t.day, fromDay), lte(t.day, toDay))),
    );
    return Number(rows[0]?.n ?? 0);
  }

  async countAnalyticsVersions(appId: string, fromDay: string): Promise<{ version: string; installs: number }[]> {
    // Each install's latest event (the newest first, one per install), then its version.
    const [rows] = (await this.run((db) =>
      db.execute(
        sql`select app_version as version, count(*) as n from (
              select app_version, row_number() over (partition by install_id order by at desc) as rn
              from analytics_events where app_id = ${appId} and day >= ${fromDay}
            ) latest where rn = 1 group by app_version order by n desc, app_version`,
      ),
    )) as unknown as [{ version: string; n: number | string }[]];
    return rows.map((r) => ({ version: String(r.version), installs: Number(r.n) }));
  }

  async countAnalyticsReturning(appId: string, cohortDay: string, day: string): Promise<number> {
    const [rows] = (await this.run((db) =>
      db.execute(
        sql`select count(distinct e.install_id) as n from analytics_events e
            where e.app_id = ${appId} and e.day = ${day} and e.install_id in (
              select f.install_id from analytics_events f
              where f.app_id = ${appId} and f.day = ${cohortDay} and f.type = 'app_open' and f.first_open = true)`,
      ),
    )) as unknown as [{ n: number | string }[]];
    return Number(rows[0]?.n ?? 0);
  }

  async saveAnalyticsDaily(appId: string, day: string, rows: AnalyticsDailyRow[]): Promise<void> {
    for (let i = 0; i < rows.length; i += 200) {
      const chunk = rows.slice(i, i + 200).map((row) => ({ appId, day, metric: row.metric, key: row.key, label: row.label, value: row.value }));
      await this.run((db) =>
        db
          .insert(schema.analyticsDaily)
          .values(chunk)
          .onDuplicateKeyUpdate({ set: { value: sql`values(${schema.analyticsDaily.value})`, label: sql`values(${schema.analyticsDaily.label})` } }),
      );
    }
  }

  async addAnalyticsDaily(appId: string, day: string, row: AnalyticsDailyRow): Promise<void> {
    const t = schema.analyticsDaily;
    await this.run((db) =>
      db
        .insert(t)
        .values({ appId, day, metric: row.metric, key: row.key, label: row.label, value: row.value })
        .onDuplicateKeyUpdate({ set: { value: sql`${t.value} + values(${t.value})`, label: sql`coalesce(values(${t.label}), ${t.label})` } }),
    );
  }

  async listAnalyticsDaily(appId: string, fromDay: string, toDay: string, metrics?: AnalyticsMetric[]): Promise<AnalyticsDailyRecord[]> {
    const t = schema.analyticsDaily;
    if (metrics && metrics.length === 0) return [];
    const rows = await this.run((db) =>
      db
        .select({ day: t.day, metric: t.metric, key: t.key, label: t.label, value: t.value })
        .from(t)
        .where(and(eq(t.appId, appId), gte(t.day, fromDay), lte(t.day, toDay), ...(metrics ? [inArray(t.metric, metrics)] : [])))
        .orderBy(asc(t.day)),
    );
    return rows.map((row) => ({ ...row, value: Number(row.value) }));
  }

  async listAnalyticsEventDays(appId: string, fromDay: string): Promise<string[]> {
    const t = schema.analyticsEvents;
    const rows = await this.run((db) =>
      db
        .selectDistinct({ day: t.day })
        .from(t)
        .where(and(eq(t.appId, appId), gte(t.day, fromDay)))
        .orderBy(asc(t.day)),
    );
    return rows.map((row) => row.day);
  }

  async listAnalyticsAppIds(fromDay: string): Promise<string[]> {
    const t = schema.analyticsEvents;
    const rows = await this.run((db) => db.selectDistinct({ appId: t.appId }).from(t).where(gte(t.day, fromDay)));
    return rows.map((row) => row.appId);
  }

  async purgeAnalyticsEvents(beforeDay: string, limit?: number): Promise<number> {
    const t = schema.analyticsEvents;
    // 72 In batches (the day index), so one delete never holds the table for long.
    const [result] = await this.run((db) => (limit === undefined ? db.delete(t).where(lt(t.day, beforeDay)) : db.delete(t).where(lt(t.day, beforeDay)).limit(limit)));
    return result.affectedRows;
  }

  async purgeAnalyticsDaily(appId: string, beforeDay: string, limit: number): Promise<number> {
    const t = schema.analyticsDaily;
    // 72 The primary key starts with (app_id, day): one app's oldest rows, a batch at a time.
    const [result] = await this.run((db) => db.delete(t).where(and(eq(t.appId, appId), lt(t.day, beforeDay))).limit(limit));
    return result.affectedRows;
  }

  // 51 Videos and pictures hosted by Yallapp
  async createMediaFile(file: MediaFile): Promise<void> {
    await this.run((db) => db.insert(schema.mediaFiles).values(file));
  }

  async getMediaFile(appId: string, id: string): Promise<MediaFile | null> {
    const m = schema.mediaFiles;
    const [row] = await this.run((db) => db.select().from(m).where(and(eq(m.appId, appId), eq(m.id, id))).limit(1));
    return row ?? null;
  }

  async getMediaFiles(appId: string, ids: readonly string[]): Promise<MediaFile[]> {
    if (!ids.length) return [];
    const m = schema.mediaFiles;
    return this.run((db) => db.select().from(m).where(and(eq(m.appId, appId), inArray(m.id, [...new Set(ids)]))));
  }

  async getMediaFileById(id: string): Promise<MediaFile | null> {
    const [row] = await this.run((db) => db.select().from(schema.mediaFiles).where(eq(schema.mediaFiles.id, id)).limit(1));
    return row ?? null;
  }

  async listMediaFiles(appId: string, input: { kind?: MediaKind; status?: MediaStatus; limit?: number } = {}): Promise<MediaFile[]> {
    const m = schema.mediaFiles;
    return this.run((db) =>
      db
        .select()
        .from(m)
        .where(and(eq(m.appId, appId), input.kind ? eq(m.kind, input.kind) : undefined, input.status ? eq(m.status, input.status) : undefined))
        .orderBy(desc(m.createdAt), asc(m.id))
        .limit(input.limit ?? 1000),
    );
  }

  async updateMediaFile(appId: string, id: string, patch: MediaFilePatch): Promise<void> {
    if (!Object.keys(patch).length) return;
    const m = schema.mediaFiles;
    await this.run((db) => db.update(m).set(patch).where(and(eq(m.appId, appId), eq(m.id, id))));
  }

  async deleteMediaFile(appId: string, id: string): Promise<void> {
    const m = schema.mediaFiles;
    await this.run((db) => db.delete(m).where(and(eq(m.appId, appId), eq(m.id, id))));
  }

  async mediaUsage(appId: string): Promise<number> {
    const m = schema.mediaFiles;
    const f = schema.ownFonts;
    const [[row], [fonts]] = await Promise.all([
      this.run((db) => db.select({ total: sql<string | null>`sum(${m.sizeBytes})` }).from(m).where(eq(m.appId, appId))),
      // 97.2 Own fonts count too.
      this.run((db) => db.select({ total: sql<string | null>`sum(${f.sizeBytes})` }).from(f).where(eq(f.appId, appId))),
    ]);
    return Number(row?.total ?? 0) + Number(fonts?.total ?? 0);
  }

  async listStaleMediaUploads(before: Date, limit: number): Promise<MediaFile[]> {
    const m = schema.mediaFiles;
    return this.run((db) =>
      db
        .select()
        .from(m)
        .where(and(eq(m.status, "uploading"), lt(m.updatedAt, before)))
        .orderBy(asc(m.updatedAt))
        .limit(limit),
    );
  }

  async createStoragePack(pack: StoragePack): Promise<void> {
    await this.run((db) => db.insert(schema.storagePacks).values(pack));
  }

  async listStoragePacks(appId: string): Promise<StoragePack[]> {
    const p = schema.storagePacks;
    return this.run((db) => db.select().from(p).where(eq(p.appId, appId)).orderBy(desc(p.activeUntil), asc(p.id)));
  }

  async updateStoragePack(id: string, patch: StoragePackPatch): Promise<void> {
    if (!Object.keys(patch).length) return;
    await this.run((db) => db.update(schema.storagePacks).set(patch).where(eq(schema.storagePacks.id, id)));
  }

  async giveStoragePacks(paymentId: string, packs: PackChange[], now: Date): Promise<boolean> {
    const given = await this.givePaymentTime(paymentId, now, async (tx) => {
      await writePacks(tx, packs);
      return true;
    });
    return given === "given";
  }

  async deleteStoragePack(appId: string, id: string): Promise<void> {
    const p = schema.storagePacks;
    await this.run((db) => db.delete(p).where(and(eq(p.appId, appId), eq(p.id, id))));
  }

  // 133 Add-ons each app has
  async createAppAddon(addon: AppAddon): Promise<void> {
    await this.run((db) => db.insert(schema.appAddons).values(addon));
  }

  async giveAddonTime(paymentId: string, change: { create: AppAddon } | { read: Pick<AppAddon, "id" | "activeUntil" | "status">; patch: AppAddonPatch }, now: Date): Promise<TimeGiven> {
    return this.givePaymentTime(paymentId, now, async (tx) => {
      const t = schema.appAddons;
      if ("create" in change) {
        await tx.insert(t).values(change.create);
        return true;
      }
      const { read } = change;
      const [result] = await tx
        .update(t)
        .set(change.patch)
        .where(and(eq(t.id, read.id), eq(t.status, read.status), read.activeUntil ? eq(t.activeUntil, read.activeUntil) : isNull(t.activeUntil)));
      return result.affectedRows === 1;
    });
  }

  async getAppAddon(id: string): Promise<AppAddon | null> {
    const a = schema.appAddons;
    const [row] = await this.run((db) => db.select().from(a).where(eq(a.id, id)).limit(1));
    return row ? appAddonOf(row) : null;
  }

  async listAppAddons(filter: { appId?: string; clientId?: string; addonId?: string; taskStatus?: AddonTaskStatus[]; endingBefore?: Date; limit?: number }): Promise<AppAddon[]> {
    const a = schema.appAddons;
    const where = and(
      filter.appId !== undefined ? eq(a.appId, filter.appId) : undefined,
      filter.clientId !== undefined ? eq(a.clientId, filter.clientId) : undefined,
      filter.addonId !== undefined ? eq(a.addonId, filter.addonId) : undefined,
      filter.taskStatus !== undefined ? (filter.taskStatus.length ? inArray(a.taskStatus, filter.taskStatus) : sql`false`) : undefined,
      filter.endingBefore !== undefined ? and(eq(a.status, "active"), isNotNull(a.activeUntil), lt(a.activeUntil, filter.endingBefore)) : undefined,
    );
    const rows = await this.run((db) => db.select().from(a).where(where).orderBy(desc(a.createdAt), desc(a.id)).limit(filter.limit ?? 200));
    return rows.map(appAddonOf);
  }

  async updateAppAddon(id: string, patch: AppAddonPatch): Promise<void> {
    if (!Object.keys(patch).length) return;
    await this.run((db) => db.update(schema.appAddons).set(patch).where(eq(schema.appAddons.id, id)));
  }

  // 238 Yalla LMS & theme bought for the account
  async createYallaCode(code: YallaCode): Promise<boolean> {
    try {
      await this.run((db) => db.insert(schema.yallaCodes).values(yallaCodeRow(code)));
      return true;
    } catch (error) {
      if (errorCode(error) === "ER_DUP_ENTRY") return false;
      throw error;
    }
  }

  async getYallaCode(id: string): Promise<YallaCode | null> {
    const c = schema.yallaCodes;
    const [row] = await this.run((db) => db.select().from(c).where(eq(c.id, id)).limit(1));
    return row ? yallaCodeOf(row) : null;
  }

  async getYallaCodeOfClient(clientId: string): Promise<YallaCode | null> {
    const c = schema.yallaCodes;
    const [row] = await this.run((db) => db.select().from(c).where(eq(c.clientId, clientId)).limit(1));
    return row ? yallaCodeOf(row) : null;
  }

  async getYallaCodeByHash(codeHash: string): Promise<YallaCode | null> {
    const c = schema.yallaCodes;
    const [row] = await this.run((db) => db.select().from(c).where(eq(c.codeHash, codeHash)).limit(1));
    return row ? yallaCodeOf(row) : null;
  }

  async updateYallaCode(id: string, patch: YallaCodePatch, ifSite?: string | null): Promise<boolean> {
    const c = schema.yallaCodes;
    const { releases, ...rest } = patch;
    const set = { ...rest, ...(releases !== undefined ? { releases: releases.map((d) => d.toISOString()) } : {}) };
    if (!Object.keys(set).length) return true;
    const where = and(eq(c.id, id), ifSite === undefined ? undefined : ifSite === null ? isNull(c.siteUrl) : eq(c.siteUrl, ifSite));
    const [result] = await this.run((db) => db.update(c).set(set).where(where));
    return result.affectedRows === 1;
  }

  async listYallaCodes(filter: { limit?: number } = {}): Promise<YallaCode[]> {
    const c = schema.yallaCodes;
    const rows = await this.run((db) => db.select().from(c).orderBy(desc(c.createdAt), desc(c.id)).limit(filter.limit ?? 200));
    return rows.map(yallaCodeOf);
  }

  async listYallaEntitlements(filter: { clientId?: string; endingBefore?: Date; limit?: number }): Promise<YallaEntitlement[]> {
    const e = schema.yallaEntitlements;
    const where = and(
      filter.clientId !== undefined ? eq(e.clientId, filter.clientId) : undefined,
      filter.endingBefore !== undefined ? and(eq(e.renew, true), lt(e.activeUntil, filter.endingBefore)) : undefined,
    );
    const rows = await this.run((db) => db.select().from(e).where(where).orderBy(asc(e.product), asc(e.activeUntil)).limit(filter.limit ?? 200));
    return rows.map((row) => ({ ...row, renew: Boolean(row.renew) }));
  }

  async saveYallaEntitlement(entitlement: YallaEntitlement): Promise<void> {
    const e = entitlement;
    const set = { activeUntil: e.activeUntil, boughtAs: e.boughtAs, source: e.source, renew: e.renew, lastPaymentId: e.lastPaymentId, grantedBy: e.grantedBy, remindedFor: e.remindedFor, updatedAt: e.updatedAt };
    await this.run((db) => db.insert(schema.yallaEntitlements).values(entitlement).onDuplicateKeyUpdate({ set }));
  }

  async giveYallaTime(paymentId: string, changes: { read: Pick<YallaEntitlement, "id" | "activeUntil"> | null; next: YallaEntitlement }[], now: Date): Promise<TimeGiven> {
    return this.givePaymentTime(paymentId, now, async (tx) => {
      const t = schema.yallaEntitlements;
      for (const { read, next } of changes) {
        if (!read) {
          await tx.insert(t).values(next);
          continue;
        }
        const [result] = await tx
          .update(t)
          .set({ activeUntil: next.activeUntil, boughtAs: next.boughtAs, source: next.source, renew: next.renew, lastPaymentId: next.lastPaymentId, grantedBy: next.grantedBy, remindedFor: next.remindedFor, updatedAt: next.updatedAt })
          .where(and(eq(t.id, read.id), eq(t.activeUntil, read.activeUntil)));
        if (result.affectedRows !== 1) return false;
      }
      return true;
    });
  }

  // 251 A code's sites, its downloads and the connect page's grants
  async listYallaCodeSites(codeId: string): Promise<YallaCodeSite[]> {
    const t = schema.yallaCodeSites;
    return this.run((db) => db.select().from(t).where(eq(t.codeId, codeId)).orderBy(asc(t.boundAt), asc(t.siteUrl), asc(t.product)));
  }

  async bindYallaCodeSite(input: { codeId: string; product: YallaProduct; siteUrl: string; now: Date; maxSites: number; maxProductSites: number }): Promise<YallaSiteBind> {
    const t = schema.yallaCodeSites;
    const c = schema.yallaCodes;
    return this.run((db) =>
      db.transaction(async (tx) => {
        // Locks the code's row: two binds at once take turns, so the last room is taken once.
        const [code] = await tx.select({ id: c.id, siteUrl: c.siteUrl }).from(c).where(eq(c.id, input.codeId)).for("update");
        if (!code) return "no_site_room" as const;
        const rows = await tx.select({ product: t.product, siteUrl: t.siteUrl }).from(t).where(eq(t.codeId, input.codeId));
        if (rows.some((r) => r.product === input.product && r.siteUrl === input.siteUrl)) return "already" as const;
        const sites = new Set(rows.map((r) => r.siteUrl));
        if (!sites.has(input.siteUrl) && sites.size >= input.maxSites) return "no_site_room" as const;
        if (rows.filter((r) => r.product === input.product).length >= input.maxProductSites) return "no_product_room" as const;
        await tx.insert(t).values({ codeId: input.codeId, product: input.product, siteUrl: input.siteUrl, boundAt: input.now });
        if (code.siteUrl === null) await tx.update(c).set({ siteUrl: input.siteUrl, siteBoundAt: input.now, updatedAt: input.now }).where(and(eq(c.id, input.codeId), isNull(c.siteUrl)));
        return "bound" as const;
      }),
    );
  }

  async releaseYallaCodeSite(codeId: string, siteUrl: string, input: { releases: Date[] | null; now: Date }): Promise<boolean> {
    const t = schema.yallaCodeSites;
    const c = schema.yallaCodes;
    return this.run((db) =>
      db.transaction(async (tx) => {
        const [code] = await tx.select({ id: c.id }).from(c).where(eq(c.id, codeId)).for("update");
        if (!code) return false;
        const [deleted] = await tx.delete(t).where(and(eq(t.codeId, codeId), eq(t.siteUrl, siteUrl)));
        if (deleted.affectedRows === 0) return false;
        const [next] = await tx.select({ siteUrl: t.siteUrl, boundAt: t.boundAt }).from(t).where(eq(t.codeId, codeId)).orderBy(asc(t.boundAt), asc(t.siteUrl)).limit(1);
        await tx
          .update(c)
          .set({ siteUrl: next?.siteUrl ?? null, siteBoundAt: next?.boundAt ?? null, ...(input.releases ? { releases: input.releases.map((d) => d.toISOString()) } : {}), updatedAt: input.now })
          .where(eq(c.id, codeId));
        return true;
      }),
    );
  }

  async recordYallaDownload(download: YallaDownload): Promise<void> {
    await this.run((db) => db.insert(schema.yallaDownloads).values(download));
  }

  async listYallaDownloads(filter: { clientId?: string; limit?: number }): Promise<YallaDownload[]> {
    const d = schema.yallaDownloads;
    return this.run((db) =>
      db
        .select()
        .from(d)
        .where(filter.clientId !== undefined ? eq(d.clientId, filter.clientId) : undefined)
        .orderBy(desc(d.createdAt), desc(d.id))
        .limit(filter.limit ?? 50),
    );
  }

  async createYallaGrant(grant: YallaGrant): Promise<void> {
    await this.run((db) => db.insert(schema.yallaGrants).values(grant));
  }

  async takeYallaGrant(tokenHash: string, now: Date): Promise<YallaGrant | null> {
    const g = schema.yallaGrants;
    // Taken once: of two claims at once, only one update finds it unused.
    const [result] = await this.run((db) => db.update(g).set({ usedAt: now }).where(and(eq(g.tokenHash, tokenHash), isNull(g.usedAt), gt(g.expiresAt, now))));
    if (result.affectedRows !== 1) return null;
    const [row] = await this.run((db) => db.select().from(g).where(eq(g.tokenHash, tokenHash)).limit(1));
    return row ?? null;
  }

  // 252 Contracts
  async listContractTemplates(): Promise<ContractTemplate[]> {
    const t = schema.contractTemplates;
    return this.run((db) => db.select().from(t).orderBy(asc(t.family), asc(t.lang), desc(t.version)));
  }

  async getContractTemplate(id: string): Promise<ContractTemplate | null> {
    const t = schema.contractTemplates;
    const [row] = await this.run((db) => db.select().from(t).where(eq(t.id, id)).limit(1));
    return row ?? null;
  }

  async createContractTemplate(template: ContractTemplate): Promise<boolean> {
    try {
      await this.run((db) => db.insert(schema.contractTemplates).values(template));
      return true;
    } catch (error) {
      if (errorCode(error) === "ER_DUP_ENTRY") return false;
      throw error;
    }
  }

  async setContractTemplateReview(id: string, review: ContractTemplateReview): Promise<void> {
    const t = schema.contractTemplates;
    await this.run((db) => db.update(t).set({ review }).where(eq(t.id, id)));
  }

  async createContract(contract: Contract, version: ContractVersion): Promise<void> {
    await this.run((db) =>
      db.transaction(async (tx) => {
        await tx.insert(schema.contracts).values(contract);
        await tx.insert(schema.contractVersions).values(version);
      }),
    );
  }

  async getContract(id: string): Promise<Contract | null> {
    const c = schema.contracts;
    const [row] = await this.run((db) => db.select().from(c).where(eq(c.id, id)).limit(1));
    return row ?? null;
  }

  async getAutoContract(clientId: string): Promise<Contract | null> {
    const c = schema.contracts;
    const [row] = await this.run((db) => db.select().from(c).where(eq(c.autoClientId, clientId)).limit(1));
    return row ?? null;
  }

  async getContractByNumber(number: string): Promise<Contract | null> {
    const c = schema.contracts;
    const [row] = await this.run((db) => db.select().from(c).where(eq(c.number, number)).limit(1));
    return row ?? null;
  }

  async listContracts(filter: ContractFilter): Promise<Contract[]> {
    const c = schema.contracts;
    const where = and(
      filter.clientId !== undefined ? eq(c.clientId, filter.clientId) : undefined,
      filter.email !== undefined ? eq(c.recipientEmail, filter.email.toLowerCase()) : undefined,
      filter.statuses ? (filter.statuses.length ? inArray(c.status, [...filter.statuses]) : sql`false`) : undefined,
      filter.auto === undefined ? undefined : filter.auto ? isNotNull(c.autoClientId) : isNull(c.autoClientId),
    );
    return this.run((db) =>
      db
        .select()
        .from(c)
        .where(where)
        .orderBy(desc(c.updatedAt), desc(c.id))
        .limit(filter.limit ?? 500),
    );
  }

  async updateContract(id: string, patch: Partial<Pick<Contract, "status" | "currentVersion" | "updatedAt" | "cancelledAt" | "clientId" | "companyName" | "recipientEmail" | "note" | "appShownAt" | "autoClientId">>): Promise<void> {
    if (!Object.keys(patch).length) return;
    const c = schema.contracts;
    await this.run((db) => db.update(c).set(patch).where(eq(c.id, id)));
  }

  async listContractVersions(contractId: string): Promise<ContractVersion[]> {
    const v = schema.contractVersions;
    return this.run((db) => db.select().from(v).where(eq(v.contractId, contractId)).orderBy(asc(v.version)));
  }

  async getContractVersion(id: string): Promise<ContractVersion | null> {
    const v = schema.contractVersions;
    const [row] = await this.run((db) => db.select().from(v).where(eq(v.id, id)).limit(1));
    return row ?? null;
  }

  async getContractVersionByToken(tokenHash: string): Promise<ContractVersion | null> {
    const v = schema.contractVersions;
    const [row] = await this.run((db) => db.select().from(v).where(eq(v.tokenHash, tokenHash)).limit(1));
    return row ?? null;
  }

  async createContractVersion(version: ContractVersion): Promise<boolean> {
    try {
      await this.run((db) => db.insert(schema.contractVersions).values(version));
      return true;
    } catch (error) {
      if (errorCode(error) === "ER_DUP_ENTRY") return false;
      throw error;
    }
  }

  async updateDraftContractVersion(id: string, words: Pick<ContractVersion, "title" | "body" | "fields" | "parties" | "contentHash">): Promise<boolean> {
    const v = schema.contractVersions;
    const [result] = await this.run((db) => db.update(v).set(words).where(and(eq(v.id, id), eq(v.status, "draft"))));
    return result.affectedRows === 1;
  }

  async moveContractVersion(id: string, from: readonly ContractVersionStatus[], patch: Partial<Pick<ContractVersion, "status" | "tokenHash" | "sentAt" | "openedAt">>): Promise<boolean> {
    if (!from.length) return false;
    const v = schema.contractVersions;
    const [result] = await this.run((db) => db.update(v).set(patch).where(and(eq(v.id, id), inArray(v.status, [...from]))));
    return result.affectedRows === 1;
  }

  async signContractVersion(signature: ContractSignature, contractStatus: ContractStatus): Promise<boolean> {
    const v = schema.contractVersions;
    return this.run((db) =>
      db.transaction(async (tx) => {
        // Only one of two submits at once finds it sent or opened.
        const [result] = await tx
          .update(v)
          .set({ status: "signed", signedAt: signature.signedAt })
          .where(and(eq(v.id, signature.versionId), inArray(v.status, ["sent", "opened"])));
        if (result.affectedRows !== 1) return false;
        await tx.insert(schema.contractSignatures).values(signature);
        await tx.update(schema.contracts).set({ status: contractStatus, updatedAt: signature.signedAt, appShownAt: null }).where(eq(schema.contracts.id, signature.contractId));
        return true;
      }),
    );
  }

  async getContractSignature(versionId: string): Promise<ContractSignature | null> {
    const s = schema.contractSignatures;
    const [row] = await this.run((db) => db.select().from(s).where(eq(s.versionId, versionId)).limit(1));
    return row ?? null;
  }

  async listContractSignatures(contractId: string): Promise<ContractSignature[]> {
    const s = schema.contractSignatures;
    return this.run((db) => db.select().from(s).where(eq(s.contractId, contractId)).orderBy(asc(s.signedAt)));
  }

  async createContractCode(code: ContractCode): Promise<void> {
    await this.run((db) => db.insert(schema.contractCodes).values(code));
  }

  async latestContractCode(versionId: string): Promise<ContractCode | null> {
    const k = schema.contractCodes;
    const [row] = await this.run((db) => db.select().from(k).where(eq(k.versionId, versionId)).orderBy(desc(k.createdAt), desc(k.id)).limit(1));
    return row ?? null;
  }

  async getContractCode(id: string): Promise<ContractCode | null> {
    const k = schema.contractCodes;
    const [row] = await this.run((db) => db.select().from(k).where(eq(k.id, id)).limit(1));
    return row ?? null;
  }

  async addContractCodeAttempt(id: string): Promise<number> {
    const k = schema.contractCodes;
    await this.run((db) => db.update(k).set({ attempts: sql`${k.attempts} + 1` }).where(eq(k.id, id)));
    const [row] = await this.run((db) => db.select({ attempts: k.attempts }).from(k).where(eq(k.id, id)).limit(1));
    return row?.attempts ?? 0;
  }

  async verifyContractCode(id: string, proofHash: string, now: Date): Promise<boolean> {
    const k = schema.contractCodes;
    const [result] = await this.run((db) => db.update(k).set({ verifiedAt: now, proofHash }).where(and(eq(k.id, id), isNull(k.verifiedAt), isNull(k.usedAt))));
    return result.affectedRows === 1;
  }

  async useContractCode(id: string, now: Date): Promise<boolean> {
    const k = schema.contractCodes;
    const [result] = await this.run((db) => db.update(k).set({ usedAt: now }).where(and(eq(k.id, id), isNotNull(k.verifiedAt), isNull(k.usedAt))));
    return result.affectedRows === 1;
  }

  async addContractEvent(event: ContractEvent): Promise<void> {
    await this.run((db) => db.insert(schema.contractEvents).values(event));
  }

  async markContractsAccountDeleted(clientId: string, now: Date): Promise<string[]> {
    const c = schema.contracts;
    const rows = await this.run((db) => db.select({ id: c.id }).from(c).where(and(eq(c.clientId, clientId), isNull(c.accountDeletedAt))));
    if (!rows.length) return [];
    await this.run((db) => db.update(c).set({ accountDeletedAt: now }).where(and(eq(c.clientId, clientId), isNull(c.accountDeletedAt))));
    return rows.map((r) => r.id);
  }

  async deleteContractsOfDeletedAccounts(before: Date): Promise<number> {
    const c = schema.contracts;
    // Versions, signatures, codes and events go with each contract (on delete cascade).
    const [result] = await this.run((db) => db.delete(c).where(and(isNotNull(c.accountDeletedAt), lt(c.accountDeletedAt, before))));
    return result.affectedRows;
  }

  async requestContractSync(clientId: string, dueAt: Date, now: Date): Promise<void> {
    const s = schema.contractSyncs;
    try {
      await this.run((db) =>
        db
          .insert(s)
          .values({ clientId, dueAt, attempts: 0, lastError: null, failedAt: null, createdAt: now, updatedAt: now })
          .onDuplicateKeyUpdate({ set: { dueAt: sql`LEAST(${s.dueAt}, VALUES(${s.dueAt}))`, updatedAt: now } }),
      );
    } catch (error) {
      // An account deleted a moment ago: nothing to bring up to date.
      if (errorCode(error) === "ER_NO_REFERENCED_ROW_2") return;
      throw error;
    }
  }

  async listDueContractSyncs(now: Date, limit: number): Promise<ContractSync[]> {
    const s = schema.contractSyncs;
    return this.run((db) => db.select().from(s).where(lte(s.dueAt, now)).orderBy(asc(s.dueAt), asc(s.clientId)).limit(limit));
  }

  async listContractSyncs(): Promise<ContractSync[]> {
    const s = schema.contractSyncs;
    return this.run((db) => db.select().from(s).orderBy(asc(s.dueAt)));
  }

  async getContractSync(clientId: string): Promise<ContractSync | null> {
    const s = schema.contractSyncs;
    const [row] = await this.run((db) => db.select().from(s).where(eq(s.clientId, clientId)).limit(1));
    return row ?? null;
  }

  async deleteContractSync(clientId: string): Promise<void> {
    const s = schema.contractSyncs;
    await this.run((db) => db.delete(s).where(eq(s.clientId, clientId)));
  }

  async failContractSync(clientId: string, error: string, nextDue: Date, now: Date): Promise<void> {
    const s = schema.contractSyncs;
    await this.run((db) => db.update(s).set({ attempts: sql`${s.attempts} + 1`, lastError: error.slice(0, 500), failedAt: now, dueAt: nextDue, updatedAt: now }).where(eq(s.clientId, clientId)));
  }

  async listContractEvents(contractId: string): Promise<ContractEvent[]> {
    const e = schema.contractEvents;
    return this.run((db) => db.select().from(e).where(eq(e.contractId, contractId)).orderBy(asc(e.createdAt), asc(e.id)));
  }

  async listEndedStoragePacks(now: Date, limit: number): Promise<StoragePack[]> {
    const p = schema.storagePacks;
    return this.run((db) =>
      db
        .select()
        .from(p)
        .where(and(lt(p.activeUntil, now), isNull(p.endedNoticeAt)))
        .orderBy(asc(p.activeUntil))
        .limit(limit),
    );
  }
  // 58 Yallapp Business: devices signed in with the dashboard's account
  async createOwnerDevice(device: OwnerDevice): Promise<void> {
    await this.run((db) => db.insert(schema.ownerDevices).values(device));
  }

  async getOwnerDevice(id: string): Promise<OwnerDevice | null> {
    const d = schema.ownerDevices;
    const [row] = await this.run((db) => db.select().from(d).where(eq(d.id, id)).limit(1));
    return row ?? null;
  }

  async getOwnerSession(by: { id: string } | { refreshHash: string }): Promise<OwnerSessionRow | null> {
    const d = schema.ownerDevices;
    const [row] = await this.run((db) =>
      db
        .select({ device: d, user: schema.users, own: schema.clients })
        .from(d)
        .innerJoin(schema.users, eq(schema.users.id, d.userId))
        .leftJoin(schema.clients, eq(schema.clients.userId, d.userId))
        .where("id" in by ? eq(d.id, by.id) : eq(d.refreshHash, by.refreshHash))
        .limit(1),
    );
    return row ?? null;
  }

  async findOwnerDeviceByRefresh(refreshHash: string): Promise<OwnerDevice | null> {
    const d = schema.ownerDevices;
    const [row] = await this.run((db) => db.select().from(d).where(eq(d.refreshHash, refreshHash)).limit(1));
    return row ?? null;
  }

  async rotateOwnerRefresh(id: string, oldHash: string, next: { refreshHash: string; refreshExpiresAt: Date; lastSeenAt: Date }): Promise<boolean> {
    const d = schema.ownerDevices;
    const [result] = await this.run((db) => db.update(d).set(next).where(and(eq(d.id, id), eq(d.refreshHash, oldHash))));
    return result.affectedRows === 1;
  }

  async updateOwnerDevice(id: string, patch: OwnerDevicePatch): Promise<void> {
    if (!Object.keys(patch).length) return;
    await this.run((db) => db.update(schema.ownerDevices).set(patch).where(eq(schema.ownerDevices.id, id)));
  }

  async listOwnerDevices(userId: string): Promise<OwnerDevice[]> {
    const d = schema.ownerDevices;
    return this.run((db) => db.select().from(d).where(eq(d.userId, userId)).orderBy(desc(d.lastSeenAt), asc(d.id)));
  }

  async deleteOwnerDevice(userId: string, id: string): Promise<boolean> {
    const d = schema.ownerDevices;
    const [result] = await this.run((db) => db.delete(d).where(and(eq(d.userId, userId), eq(d.id, id))));
    return result.affectedRows === 1;
  }

  async deleteOwnerDevices(userId: string): Promise<number> {
    const d = schema.ownerDevices;
    const [result] = await this.run((db) => db.delete(d).where(eq(d.userId, userId)));
    return result.affectedRows;
  }

  async clearOwnerPushToken(token: string, exceptId: string | null): Promise<void> {
    const d = schema.ownerDevices;
    await this.run((db) =>
      db
        .update(d)
        .set({ pushToken: null })
        .where(exceptId ? and(eq(d.pushToken, token), not(eq(d.id, exceptId))) : eq(d.pushToken, token)),
    );
  }

  async purgeOwnerDevices(now: Date): Promise<number> {
    const d = schema.ownerDevices;
    const [result] = await this.run((db) => db.delete(d).where(lte(d.refreshExpiresAt, now)));
    return result.affectedRows;
  }

  async deleteOwnerDevicesOfClient(userId: string, clientId: string): Promise<number> {
    const d = schema.ownerDevices;
    const [result] = await this.run((db) => db.delete(d).where(and(eq(d.userId, userId), eq(d.clientId, clientId))));
    return result.affectedRows;
  }

  async listOwnerDevicesOfClient(clientId: string): Promise<OwnerDevice[]> {
    const d = schema.ownerDevices;
    return this.run((db) => db.select().from(d).where(eq(d.clientId, clientId)));
  }

  async listPhoneSounds(now: Date): Promise<{ clientId: string; sounds: OwnerPushSounds }[]> {
    const d = schema.ownerDevices;
    const c = schema.clients;
    const m = schema.teamMembers;
    const reached = and(isNotNull(d.pushSounds), isNotNull(d.pushToken), gt(d.refreshExpiresAt, now));
    const [owned, joined] = await Promise.all([
      this.run((db) => db.select({ clientId: c.id, sounds: d.pushSounds }).from(d).innerJoin(c, eq(c.userId, d.userId)).where(reached)),
      this.run((db) => db.select({ clientId: m.clientId, sounds: d.pushSounds }).from(d).innerJoin(m, eq(m.userId, d.userId)).where(reached)),
    ]);
    return [...owned, ...joined].flatMap(({ clientId, sounds }) => (sounds ? [{ clientId, sounds }] : []));
  }

  // 104.8.2 Yallapp Courier: its accounts, devices and sign-in codes

  async getCourierAccount(id: string): Promise<CourierAccount | null> {
    const a = schema.courierAccounts;
    const [row] = await this.run((db) => db.select().from(a).where(eq(a.id, id)).limit(1));
    return row ?? null;
  }

  async findCourierAccount(who: { phone: string | null; email: string | null }): Promise<CourierAccount | null> {
    const a = schema.courierAccounts;
    const match = who.phone ? eq(a.phone, who.phone) : who.email ? eq(a.email, who.email.toLowerCase()) : null;
    if (!match) return null;
    const [row] = await this.run((db) => db.select().from(a).where(match).limit(1));
    return row ?? null;
  }

  async createCourierAccount(account: CourierAccount): Promise<CourierAccount> {
    try {
      await this.run((db) => db.insert(schema.courierAccounts).values(account));
      return account;
    } catch (error) {
      if (errorCode(error) !== "ER_DUP_ENTRY") throw error;
      const found = await this.findCourierAccount(account);
      if (!found) throw error;
      return found;
    }
  }

  async updateCourierAccount(id: string, patch: Partial<Pick<CourierAccount, "lastSignInAt">>): Promise<void> {
    if (!Object.keys(patch).length) return;
    await this.run((db) => db.update(schema.courierAccounts).set(patch).where(eq(schema.courierAccounts.id, id)));
  }

  async deleteCourierAccount(id: string): Promise<void> {
    // Its devices and their company sessions go by the foreign keys' cascade.
    await this.run((db) => db.delete(schema.courierAccounts).where(eq(schema.courierAccounts.id, id)));
  }

  async createCourierDevice(device: CourierDevice): Promise<void> {
    await this.run((db) => db.insert(schema.courierDevices).values(device));
  }

  async getCourierDevice(id: string): Promise<CourierDevice | null> {
    const d = schema.courierDevices;
    const [row] = await this.run((db) => db.select().from(d).where(eq(d.id, id)).limit(1));
    return row ?? null;
  }

  async findCourierDeviceByRefresh(refreshHash: string): Promise<CourierDevice | null> {
    const d = schema.courierDevices;
    const [row] = await this.run((db) => db.select().from(d).where(eq(d.refreshHash, refreshHash)).limit(1));
    return row ?? null;
  }

  async rotateCourierRefresh(id: string, oldHash: string, next: { refreshHash: string; refreshExpiresAt: Date; lastSeenAt: Date }): Promise<boolean> {
    const d = schema.courierDevices;
    const [result] = await this.run((db) => db.update(d).set(next).where(and(eq(d.id, id), eq(d.refreshHash, oldHash))));
    return result.affectedRows === 1;
  }

  async updateCourierDevice(id: string, patch: CourierDevicePatch): Promise<void> {
    if (!Object.keys(patch).length) return;
    await this.run((db) => db.update(schema.courierDevices).set(patch).where(eq(schema.courierDevices.id, id)));
  }

  async listCourierDevices(accountId: string): Promise<CourierDevice[]> {
    const d = schema.courierDevices;
    return this.run((db) => db.select().from(d).where(eq(d.accountId, accountId)).orderBy(desc(d.lastSeenAt), asc(d.id)));
  }

  async deleteCourierDevice(id: string): Promise<void> {
    // The company sessions it opened cascade (their hosted devices, then their refresh tokens).
    await this.run((db) => db.delete(schema.courierDevices).where(eq(schema.courierDevices.id, id)));
  }

  async clearCourierPushToken(token: string, exceptId: string | null): Promise<void> {
    const d = schema.courierDevices;
    await this.run((db) =>
      db
        .update(d)
        .set({ pushToken: null })
        .where(exceptId ? and(eq(d.pushToken, token), not(eq(d.id, exceptId))) : eq(d.pushToken, token)),
    );
  }

  async listHostedDevicesOfCourierDevice(courierDeviceId: string): Promise<HostedDevice[]> {
    const d = schema.hostedDevices;
    return this.run((db) => db.select().from(d).where(eq(d.courierDeviceId, courierDeviceId)));
  }

  async createCourierChallenge(challenge: CourierChallenge): Promise<void> {
    await this.run((db) => db.insert(schema.courierChallenges).values(challenge));
  }

  async getCourierChallenge(tokenHash: string): Promise<CourierChallenge | null> {
    const c = schema.courierChallenges;
    const [row] = await this.run((db) => db.select().from(c).where(eq(c.tokenHash, tokenHash)).limit(1));
    return row ?? null;
  }

  async addCourierChallengeAttempt(tokenHash: string): Promise<number> {
    const c = schema.courierChallenges;
    await this.run((db) => db.update(c).set({ attempts: sql`${c.attempts} + 1` }).where(eq(c.tokenHash, tokenHash)));
    const challenge = await this.getCourierChallenge(tokenHash);
    return challenge ? challenge.attempts : Number.MAX_SAFE_INTEGER;
  }

  async deleteCourierChallenge(tokenHash: string): Promise<void> {
    await this.run((db) => db.delete(schema.courierChallenges).where(eq(schema.courierChallenges.tokenHash, tokenHash)));
  }

  async purgeCourierChallenges(now: Date): Promise<void> {
    await this.run((db) => db.delete(schema.courierChallenges).where(lte(schema.courierChallenges.expiresAt, now)));
  }

  // 60 Team members for clients

  async listTeamMembers(clientId: string): Promise<TeamMemberRow[]> {
    const m = schema.teamMembers;
    return this.run((db) =>
      db.select({ member: m, user: schema.users }).from(m).innerJoin(schema.users, eq(schema.users.id, m.userId)).where(eq(m.clientId, clientId)).orderBy(asc(m.createdAt), asc(m.userId)),
    );
  }

  async getTeamMember(clientId: string, userId: string): Promise<TeamMember | null> {
    const m = schema.teamMembers;
    const [row] = await this.run((db) => db.select().from(m).where(and(eq(m.clientId, clientId), eq(m.userId, userId))).limit(1));
    return row ?? null;
  }

  async listMembershipsOfUser(userId: string): Promise<TeamMember[]> {
    const m = schema.teamMembers;
    return this.run((db) => db.select().from(m).where(eq(m.userId, userId)).orderBy(asc(m.createdAt), asc(m.clientId)));
  }

  async listTeamsOfUser(userId: string): Promise<{ member: TeamMember; client: Client; owner: User }[]> {
    const m = schema.teamMembers;
    return this.run((db) =>
      db
        .select({ member: m, client: schema.clients, owner: schema.users })
        .from(m)
        .innerJoin(schema.clients, eq(schema.clients.id, m.clientId))
        .innerJoin(schema.users, eq(schema.users.id, schema.clients.userId))
        .where(eq(m.userId, userId))
        .orderBy(asc(m.createdAt), asc(m.clientId)),
    );
  }

  async saveTeamMember(member: TeamMember): Promise<void> {
    // The key and when they joined stay; the rest is replaced.
    const set = { role: member.role, areas: member.areas, appIds: member.appIds, addedBy: member.addedBy, updatedAt: member.updatedAt };
    await this.run((db) => db.insert(schema.teamMembers).values(member).onDuplicateKeyUpdate({ set }));
  }

  async deleteTeamMember(clientId: string, userId: string): Promise<boolean> {
    const m = schema.teamMembers;
    const [result] = await this.run((db) => db.delete(m).where(and(eq(m.clientId, clientId), eq(m.userId, userId))));
    return result.affectedRows === 1;
  }

  async createTeamInvitation(invitation: TeamInvitation): Promise<void> {
    await this.run((db) => db.insert(schema.teamInvitations).values(invitation));
  }

  async getTeamInvitation(clientId: string, id: string): Promise<TeamInvitation | null> {
    const i = schema.teamInvitations;
    const [row] = await this.run((db) => db.select().from(i).where(and(eq(i.clientId, clientId), eq(i.id, id))).limit(1));
    return row ?? null;
  }

  async getTeamInvitationByToken(tokenHash: string): Promise<TeamInvitation | null> {
    const i = schema.teamInvitations;
    const [row] = await this.run((db) => db.select().from(i).where(eq(i.tokenHash, tokenHash)).limit(1));
    return row ?? null;
  }

  async listOpenTeamInvitations(clientId: string): Promise<TeamInvitation[]> {
    const i = schema.teamInvitations;
    return this.run((db) =>
      db
        .select()
        .from(i)
        .where(and(eq(i.clientId, clientId), isNull(i.acceptedAt), isNull(i.cancelledAt)))
        .orderBy(desc(i.createdAt), asc(i.id)),
    );
  }

  async updateTeamInvitation(clientId: string, id: string, patch: TeamInvitationPatch): Promise<void> {
    if (!Object.keys(patch).length) return;
    const i = schema.teamInvitations;
    await this.run((db) => db.update(i).set(patch).where(and(eq(i.clientId, clientId), eq(i.id, id))));
  }

  async acceptTeamInvitation(id: string, tokenHash: string, now: Date): Promise<boolean> {
    const i = schema.teamInvitations;
    const [result] = await this.run((db) =>
      db
        .update(i)
        .set({ acceptedAt: now })
        .where(and(eq(i.id, id), eq(i.tokenHash, tokenHash), isNull(i.acceptedAt), isNull(i.cancelledAt), gt(i.expiresAt, now))),
    );
    return result.affectedRows === 1;
  }

  async addTeamActivity(entry: Omit<TeamActivity, "id">): Promise<void> {
    await this.run((db) => db.insert(schema.teamActivity).values(entry));
  }

  async listTeamActivity(clientId: string, input: { limit: number; offset?: number; actorId?: string }): Promise<{ items: TeamActivity[]; total: number }> {
    const a = schema.teamActivity;
    const where = input.actorId ? and(eq(a.clientId, clientId), eq(a.actorId, input.actorId)) : eq(a.clientId, clientId);
    const [items, [counted]] = await Promise.all([
      this.run((db) =>
        db
          .select()
          .from(a)
          .where(where)
          .orderBy(desc(a.at), desc(a.id))
          .limit(input.limit)
          .offset(input.offset ?? 0),
      ),
      this.run((db) => db.select({ n: count() }).from(a).where(where)),
    ]);
    return { items, total: counted?.n ?? 0 };
  }

  // 61 Moving an appointment

  async moveBookingAppointment(appId: string, id: number, move: BookingAppointmentMove): Promise<boolean> {
    const t = schema.bookingAppointments;
    return this.run((db) =>
      db.transaction(async (tx) => {
        // One booking at a time per app, as createBookingAppointment: the app's row is the lock.
        await tx.select({ id: schema.apps.id }).from(schema.apps).where(eq(schema.apps.id, appId)).for("update");
        const [clash] = await tx
          .select({ id: t.id })
          .from(t)
          .where(and(eq(t.appId, appId), eq(t.staffId, move.staffId), not(eq(t.id, id)), inArray(t.status, ACTIVE_BOOKING_STATUSES), lt(t.startAt, move.endAt), gt(t.endAt, move.startAt)))
          .limit(1);
        if (clash) return false;
        const [result] = await tx
          .update(t)
          .set(move)
          .where(and(eq(t.appId, appId), eq(t.id, id), inArray(t.status, ACTIVE_BOOKING_STATUSES)));
        return result.affectedRows === 1;
      }),
    );
  }

  // 61 Today's numbers: sums and counts in the database

  private async paidTotals(
    table: typeof schema.catalogOrders | typeof schema.donations,
    amount: typeof schema.catalogOrders.totalCents | typeof schema.donations.amountCents,
    where: ReturnType<typeof and>,
  ): Promise<PaidTotals> {
    const rows = await this.run((db) =>
      db
        .select({ currency: table.currency, n: count(), cents: sql<string | null>`sum(${amount} - ${table.refundedCents})` })
        .from(table)
        .where(where)
        .groupBy(table.currency)
        .orderBy(asc(table.currency)),
    );
    return { count: rows.reduce((sum, r) => sum + Number(r.n), 0), totals: rows.map((r) => ({ currency: r.currency, cents: Number(r.cents ?? 0) })) };
  }

  async sumPaidCatalogOrders(appId: string, from: Date, to: Date): Promise<PaidTotals> {
    const t = schema.catalogOrders;
    return this.paidTotals(t, t.totalCents, and(eq(t.appId, appId), inArray(t.status, ["processing", "completed", "refunded"]), gte(t.paidAt, from), lt(t.paidAt, to)));
  }

  async sumPaidDonations(appId: string, from: Date, to: Date): Promise<PaidTotals> {
    const t = schema.donations;
    return this.paidTotals(t, t.amountCents, and(eq(t.appId, appId), inArray(t.status, ["paid", "refunded"]), gte(t.paidAt, from), lt(t.paidAt, to)));
  }

  async countHostedUsersCreated(appId: string, from: Date, to: Date): Promise<number> {
    const t = schema.hostedUsers;
    const [row] = await this.run((db) => db.select({ n: count() }).from(t).where(and(eq(t.appId, appId), gte(t.createdAt, from), lt(t.createdAt, to))));
    return row?.n ?? 0;
  }

  async sumRefunds(appId: string, from: Date, to: Date): Promise<PaidTotals> {
    const t = schema.paymentRefunds;
    const rows = await this.run((db) =>
      db
        .select({ currency: t.currency, n: count(), cents: sql<string | null>`sum(${t.amountCents})` })
        .from(t)
        .where(and(eq(t.appId, appId), gte(t.createdAt, from), lt(t.createdAt, to)))
        .groupBy(t.currency)
        .orderBy(asc(t.currency)),
    );
    return { count: rows.reduce((sum, r) => sum + Number(r.n), 0), totals: rows.map((r) => ({ currency: r.currency, cents: Number(r.cents ?? 0) })) };
  }

  async countEnrollmentsInWindow(appId: string, from: Date, to: Date): Promise<{ total: number; paid: number }> {
    const t = schema.courseEnrollments;
    const [row] = await this.run((db) =>
      db
        .select({ total: count(), paid: sql<string | null>`sum(case when ${t.source} = 'paid' then 1 else 0 end)` })
        .from(t)
        .where(and(eq(t.appId, appId), gte(t.enrolledAt, from), lt(t.enrolledAt, to))),
    );
    return { total: Number(row?.total ?? 0), paid: Number(row?.paid ?? 0) };
  }

  async countAppointmentsMade(appId: string, from: Date, to: Date): Promise<number> {
    const t = schema.bookingAppointments;
    const [row] = await this.run((db) => db.select({ n: count() }).from(t).where(and(eq(t.appId, appId), gte(t.createdAt, from), lt(t.createdAt, to))));
    return row?.n ?? 0;
  }

  async countTicketsInWindow(appId: string, from: Date, to: Date): Promise<{ issued: number; checkedIn: number }> {
    const t = schema.eventTickets;
    const [issued, checkedIn] = await Promise.all([
      this.run((db) => db.select({ n: count() }).from(t).where(and(eq(t.appId, appId), inArray(t.status, ["valid", "used"]), gte(t.createdAt, from), lt(t.createdAt, to)))),
      this.run((db) => db.select({ n: count() }).from(t).where(and(eq(t.appId, appId), gte(t.usedAt, from), lt(t.usedAt, to)))),
    ]);
    return { issued: issued[0]?.n ?? 0, checkedIn: checkedIn[0]?.n ?? 0 };
  }

  // 61 Notifications sent later

  async createScheduledNotification(input: Omit<ScheduledNotification, "id">): Promise<ScheduledNotification> {
    const [result] = await this.run((db) => db.insert(schema.scheduledNotifications).values(input));
    return { id: Number(result.insertId), ...input };
  }

  async getScheduledNotification(appId: string, id: number): Promise<ScheduledNotification | null> {
    const t = schema.scheduledNotifications;
    const [row] = await this.run((db) => db.select().from(t).where(and(eq(t.appId, appId), eq(t.id, id))).limit(1));
    return row ?? null;
  }

  async listScheduledNotifications(appId: string, statuses: ScheduledNotificationStatus[]): Promise<ScheduledNotification[]> {
    if (statuses.length === 0) return [];
    const t = schema.scheduledNotifications;
    return this.run((db) => db.select().from(t).where(and(eq(t.appId, appId), inArray(t.status, statuses))).orderBy(asc(t.sendAt), asc(t.id)).limit(500));
  }

  async listDueScheduledNotifications(now: Date, limit: number): Promise<ScheduledNotification[]> {
    const t = schema.scheduledNotifications;
    return this.run((db) => db.select().from(t).where(and(eq(t.status, "scheduled"), lte(t.sendAt, now))).orderBy(asc(t.sendAt), asc(t.id)).limit(limit));
  }

  async listStaleScheduledNotifications(before: Date): Promise<ScheduledNotification[]> {
    const t = schema.scheduledNotifications;
    return this.run((db) => db.select().from(t).where(and(eq(t.status, "sending"), lt(t.claimedAt, before))).limit(500));
  }

  async updateScheduledNotification(appId: string, id: number, expect: ScheduledNotificationStatus, patch: ScheduledNotificationPatch): Promise<boolean> {
    const t = schema.scheduledNotifications;
    const [result] = await this.run((db) => db.update(t).set(patch).where(and(eq(t.appId, appId), eq(t.id, id), eq(t.status, expect))));
    return result.affectedRows === 1;
  }

  // 85.3 Automatic notifications

  async claimAutoNotice(input: { appId: string; kind: string; ref: string; userId: number; now: Date }): Promise<boolean> {
    const [result] = await this.run((db) =>
      db.insert(schema.autoNotices).ignore().values({ appId: input.appId, kind: input.kind, ref: input.ref.slice(0, 64), userId: input.userId, sentAt: input.now }),
    );
    return result.affectedRows === 1;
  }

  async saveHostedCart(appId: string, userId: number, items: number, now: Date): Promise<void> {
    await this.run((db) =>
      db
        .insert(schema.hostedCarts)
        .values({ appId, userId, items, updatedAt: now, remindedAt: null })
        .onDuplicateKeyUpdate({ set: { items, updatedAt: now } }),
    );
  }

  async listLeftHostedCarts(after: Date, before: Date, limit: number): Promise<HostedCart[]> {
    const t = schema.hostedCarts;
    return this.run((db) =>
      db
        .select()
        .from(t)
        .where(and(gt(t.items, 0), gte(t.updatedAt, after), lt(t.updatedAt, before), or(isNull(t.remindedAt), lt(t.remindedAt, t.updatedAt))))
        .orderBy(asc(t.updatedAt))
        .limit(limit),
    );
  }

  async markHostedCartReminded(appId: string, userId: number, seenAt: Date, now: Date): Promise<boolean> {
    const t = schema.hostedCarts;
    const [result] = await this.run((db) => db.update(t).set({ remindedAt: now }).where(and(eq(t.appId, appId), eq(t.userId, userId), eq(t.updatedAt, seenAt))));
    return result.affectedRows === 1;
  }

  // 91.2 Order watches

  async watchHostedOrders(appId: string, userId: number, until: Date): Promise<void> {
    const t = schema.hostedOrderWatches;
    await this.run((db) =>
      db
        .insert(t)
        .values({ appId, userId, orders: {}, checkedAt: null, until })
        .onDuplicateKeyUpdate({ set: { until: sql`GREATEST(${t.until}, VALUES(${t.until}))` } }),
    );
  }

  async listDueOrderWatches(checkedBefore: Date, now: Date, limit: number): Promise<HostedOrderWatch[]> {
    const t = schema.hostedOrderWatches;
    return this.run((db) =>
      db
        .select()
        .from(t)
        .where(and(gt(t.until, now), or(isNull(t.checkedAt), lt(t.checkedAt, checkedBefore))))
        .orderBy(asc(t.checkedAt))
        .limit(limit),
    );
  }

  async saveOrderWatch(appId: string, userId: number, orders: Record<string, string>, checkedAt: Date): Promise<void> {
    const t = schema.hostedOrderWatches;
    await this.run((db) => db.update(t).set({ orders, checkedAt }).where(and(eq(t.appId, appId), eq(t.userId, userId))));
  }

  async deleteEndedOrderWatches(now: Date): Promise<number> {
    const t = schema.hostedOrderWatches;
    const [result] = await this.run((db) => db.delete(t).where(lte(t.until, now)));
    return result.affectedRows;
  }

  // 91.4 Loyalty points

  async getLoyaltyBalance(appId: string, userId: number): Promise<number> {
    const t = schema.loyaltyBalances;
    const [row] = await this.run((db) => db.select({ balance: t.balance }).from(t).where(and(eq(t.appId, appId), eq(t.userId, userId))).limit(1));
    return row?.balance ?? 0;
  }

  async changeLoyaltyPoints(input: { appId: string; userId: number; orderId: number | null; points: number; reason: LoyaltyReason; now: Date }): Promise<number> {
    const t = schema.loyaltyBalances;
    return this.run((db) =>
      db.transaction(async (tx) => {
        // The row is locked while it changes, so two orders at once can't both spend the same points.
        await tx.insert(t).values({ appId: input.appId, userId: input.userId, balance: 0, updatedAt: input.now }).onDuplicateKeyUpdate({ set: { appId: sql`${t.appId}` } });
        const [row] = await tx
          .select({ balance: t.balance })
          .from(t)
          .where(and(eq(t.appId, input.appId), eq(t.userId, input.userId)))
          .for("update");
        const balance = row?.balance ?? 0;
        const change = Math.max(input.points, -balance);
        if (change === 0) return 0;
        await tx
          .update(t)
          .set({ balance: balance + change, updatedAt: input.now })
          .where(and(eq(t.appId, input.appId), eq(t.userId, input.userId)));
        await tx.insert(schema.loyaltyEntries).values({ appId: input.appId, userId: input.userId, orderId: input.orderId, points: change, reason: input.reason, createdAt: input.now });
        return change;
      }),
    );
  }

  async listLoyaltyEntries(appId: string, userId: number, limit: number): Promise<LoyaltyEntry[]> {
    const t = schema.loyaltyEntries;
    return this.run((db) =>
      db
        .select()
        .from(t)
        .where(and(eq(t.appId, appId), eq(t.userId, userId)))
        .orderBy(desc(t.id))
        .limit(limit),
    );
  }

  // 85.2 Notification campaigns

  async createNotificationCampaign(input: Omit<NotificationCampaign, "id">): Promise<NotificationCampaign> {
    const [result] = await this.run((db) => db.insert(schema.notificationCampaigns).values(input));
    return { id: Number(result.insertId), ...input };
  }

  async getNotificationCampaign(appId: string, id: number): Promise<NotificationCampaign | null> {
    const t = schema.notificationCampaigns;
    const [row] = await this.run((db) => db.select().from(t).where(and(eq(t.appId, appId), eq(t.id, id))).limit(1));
    return row ?? null;
  }

  async listNotificationCampaigns(appId: string, limit: number): Promise<NotificationCampaign[]> {
    const t = schema.notificationCampaigns;
    return this.run((db) => db.select().from(t).where(eq(t.appId, appId)).orderBy(desc(t.createdAt), desc(t.id)).limit(limit));
  }

  async updateNotificationCampaign(appId: string, id: number, expect: NotificationCampaignStatus | null, patch: NotificationCampaignPatch): Promise<boolean> {
    const t = schema.notificationCampaigns;
    const [result] = await this.run((db) =>
      db
        .update(t)
        .set(patch)
        .where(and(eq(t.appId, appId), eq(t.id, id), expect === null ? undefined : eq(t.status, expect))),
    );
    return result.affectedRows === 1;
  }

  async deleteNotificationCampaign(appId: string, id: number): Promise<boolean> {
    const t = schema.notificationCampaigns;
    const [result] = await this.run((db) => db.delete(t).where(and(eq(t.appId, appId), eq(t.id, id))));
    return result.affectedRows === 1;
  }

  async listDueNotificationCampaigns(now: Date, limit: number): Promise<NotificationCampaign[]> {
    const t = schema.notificationCampaigns;
    return this.run((db) => db.select().from(t).where(and(eq(t.status, "scheduled"), lte(t.sendAt, now))).orderBy(asc(t.sendAt), asc(t.id)).limit(limit));
  }

  async listStaleNotificationCampaigns(before: Date): Promise<NotificationCampaign[]> {
    const t = schema.notificationCampaigns;
    return this.run((db) => db.select().from(t).where(and(eq(t.status, "sending"), lt(t.claimedAt, before))).limit(500));
  }

  async createCampaignSend(input: Omit<CampaignSend, "id">): Promise<CampaignSend> {
    const [result] = await this.run((db) => db.insert(schema.campaignSends).values(input));
    return { id: Number(result.insertId), ...input };
  }

  async updateCampaignSend(appId: string, id: number, patch: Partial<Pick<CampaignSend, "notificationId" | "recipients" | "reportedAt">>): Promise<void> {
    const t = schema.campaignSends;
    await this.run((db) => db.update(t).set(patch).where(and(eq(t.appId, appId), eq(t.id, id))));
  }

  async deleteCampaignSend(appId: string, id: number): Promise<void> {
    const t = schema.campaignSends;
    await this.run((db) => db.delete(t).where(and(eq(t.appId, appId), eq(t.id, id))));
  }

  async reportCampaignSend(appId: string, id: number, numbers: { pushed: number; failed: number }, now: Date): Promise<CampaignSend | null> {
    const t = schema.campaignSends;
    const [result] = await this.run((db) => db.update(t).set({ ...numbers, reportedAt: now }).where(and(eq(t.appId, appId), eq(t.id, id), isNull(t.reportedAt))));
    if (result.affectedRows !== 1) return null;
    const [row] = await this.run((db) => db.select().from(t).where(and(eq(t.appId, appId), eq(t.id, id))));
    return row ?? null;
  }

  async listCampaignSends(appId: string, campaignIds: number[]): Promise<CampaignSend[]> {
    if (campaignIds.length === 0) return [];
    const t = schema.campaignSends;
    return this.run((db) => db.select().from(t).where(and(eq(t.appId, appId), inArray(t.campaignId, campaignIds))).orderBy(desc(t.sentAt), desc(t.id)).limit(5000));
  }

  // 61 Announcements pushed when they start

  async claimAnnouncementPush(id: string, now: Date): Promise<boolean> {
    const t = schema.announcements;
    const [result] = await this.run((db) => db.update(t).set({ pushedAt: now }).where(and(eq(t.id, id), isNull(t.pushedAt))));
    return result.affectedRows === 1;
  }

  // 66 Requests to delete a Yallapp account

  async createAccountDeletionRequest(request: AccountDeletionRequest): Promise<boolean> {
    // `open_client_id` is unique: a second open request for the client is refused by the database.
    try {
      await this.run((db) => db.insert(schema.accountDeletionRequests).values({ ...request, openClientId: request.status === "pending" ? request.clientId : null }));
      return true;
    } catch (error) {
      if (errorCode(error) === "ER_DUP_ENTRY") return false;
      throw error;
    }
  }

  async getAccountDeletionRequest(id: string): Promise<AccountDeletionRequest | null> {
    const t = schema.accountDeletionRequests;
    const [row] = await this.run((db) => db.select().from(t).where(eq(t.id, id)).limit(1));
    return row ? toAccountDeletion(row) : null;
  }

  async getOpenAccountDeletionRequest(clientId: string): Promise<AccountDeletionRequest | null> {
    const t = schema.accountDeletionRequests;
    const [row] = await this.run((db) => db.select().from(t).where(eq(t.openClientId, clientId)).limit(1));
    return row ? toAccountDeletion(row) : null;
  }

  async listAccountDeletionRequests(statuses: AccountDeletionStatus[], limit: number): Promise<AccountDeletionRequest[]> {
    const t = schema.accountDeletionRequests;
    const rows = await this.run((db) =>
      db
        .select()
        .from(t)
        .where(statuses.length ? inArray(t.status, statuses) : undefined)
        .orderBy(desc(t.requestedAt), desc(t.id))
        .limit(limit),
    );
    return rows.map(toAccountDeletion);
  }

  async closeAccountDeletionRequest(id: string, close: AccountDeletionClose): Promise<boolean> {
    const t = schema.accountDeletionRequests;
    const [result] = await this.run((db) =>
      db
        .update(t)
        .set({ ...close, openClientId: null })
        .where(and(eq(t.id, id), eq(t.status, "pending"))),
    );
    return result.affectedRows === 1;
  }

  // 316 Requests for an app's upload key or iPhone file

  async createFileRequest(request: FileRequest): Promise<boolean> {
    // `open_key` is unique: a second waiting request for the same file is refused by the database.
    const openKey = request.status === "pending" ? `${request.appId}:${request.variant}:${request.kind}` : null;
    try {
      await this.run((db) => db.insert(schema.fileRequests).values({ ...request, openKey }));
      return true;
    } catch (error) {
      if (errorCode(error) === "ER_DUP_ENTRY") return false;
      throw error;
    }
  }

  async getFileRequest(id: string): Promise<FileRequest | null> {
    const t = schema.fileRequests;
    const [row] = await this.run((db) => db.select().from(t).where(eq(t.id, id)).limit(1));
    return row ? toFileRequest(row) : null;
  }

  async listAppFileRequests(appId: string, limit: number): Promise<FileRequest[]> {
    const t = schema.fileRequests;
    const rows = await this.run((db) => db.select().from(t).where(eq(t.appId, appId)).orderBy(desc(t.askedAt), desc(t.id)).limit(limit));
    return rows.map(toFileRequest);
  }

  async listFileRequests(statuses: FileRequestStatus[], limit: number): Promise<FileRequest[]> {
    const t = schema.fileRequests;
    const rows = await this.run((db) =>
      db
        .select()
        .from(t)
        .where(statuses.length ? inArray(t.status, statuses) : undefined)
        .orderBy(desc(t.askedAt), desc(t.id))
        .limit(limit),
    );
    return rows.map(toFileRequest);
  }

  async countFileRequests(status: FileRequestStatus): Promise<number> {
    const t = schema.fileRequests;
    const [row] = await this.run((db) => db.select({ n: count() }).from(t).where(eq(t.status, status)));
    return Number(row?.n ?? 0);
  }

  async answerFileRequest(id: string, answer: FileRequestAnswer): Promise<boolean> {
    const t = schema.fileRequests;
    const [result] = await this.run((db) =>
      db
        .update(t)
        .set({ ...answer, openKey: null })
        .where(and(eq(t.id, id), eq(t.status, "pending"))),
    );
    return result.affectedRows === 1;
  }

  async countFileRequestDownload(id: string, at: Date): Promise<void> {
    const t = schema.fileRequests;
    await this.run((db) => db.update(t).set({ downloadedAt: at, downloads: sql`${t.downloads} + 1` }).where(eq(t.id, id)));
  }

  // 70 Sessions kept on the server, and two-step sign-in

  async createUserSession(session: UserSession): Promise<void> {
    await this.run((db) => db.insert(schema.userSessions).values(session));
  }

  async getUserSession(idHash: string): Promise<UserSession | null> {
    const rows = await this.run((db) => db.select().from(schema.userSessions).where(eq(schema.userSessions.idHash, idHash)).limit(1));
    return rows[0] ?? null;
  }

  async deleteUserSession(idHash: string): Promise<void> {
    await this.run((db) => db.delete(schema.userSessions).where(eq(schema.userSessions.idHash, idHash)));
  }

  async deleteUserSessions(userId: string): Promise<number> {
    const [result] = await this.run((db) => db.delete(schema.userSessions).where(eq(schema.userSessions.userId, userId)));
    return result.affectedRows;
  }

  async deleteExpiredUserSessions(now: Date): Promise<number> {
    const [result] = await this.run((db) => db.delete(schema.userSessions).where(lte(schema.userSessions.expiresAt, now)));
    return result.affectedRows;
  }

  async getTwoFactor(userId: string): Promise<UserTwoFactor | null> {
    const rows = await this.run((db) => db.select().from(schema.userTwoFactor).where(eq(schema.userTwoFactor.userId, userId)).limit(1));
    return rows[0] ?? null;
  }

  async saveTwoFactorSetup(userId: string, secretEncrypted: string, now: Date): Promise<boolean> {
    const t = schema.userTwoFactor;
    // A waiting setup is replaced; one that is on never is.
    const [updated] = await this.run((db) => db.update(t).set({ secretEncrypted, lastStep: 0, updatedAt: now }).where(and(eq(t.userId, userId), isNull(t.enabledAt))));
    if (updated.affectedRows === 1) return true;
    try {
      await this.run((db) => db.insert(t).values({ userId, secretEncrypted, enabledAt: null, lastStep: 0, createdAt: now, updatedAt: now }));
      return true;
    } catch (error) {
      if (errorCode(error) === "ER_DUP_ENTRY") return false;
      throw error;
    }
  }

  async enableTwoFactor(userId: string, step: number, recoveryHashes: string[], now: Date): Promise<boolean> {
    const t = schema.userTwoFactor;
    return this.run((db) =>
      db.transaction(async (tx) => {
        const [result] = await tx.update(t).set({ enabledAt: now, lastStep: step, updatedAt: now }).where(and(eq(t.userId, userId), isNull(t.enabledAt)));
        if (result.affectedRows !== 1) return false;
        await tx.delete(schema.userRecoveryCodes).where(eq(schema.userRecoveryCodes.userId, userId));
        if (recoveryHashes.length) await tx.insert(schema.userRecoveryCodes).values(recoveryHashes.map((codeHash) => ({ userId, codeHash, usedAt: null, createdAt: now })));
        return true;
      }),
    );
  }

  async useTwoFactorStep(userId: string, step: number, now: Date): Promise<boolean> {
    const t = schema.userTwoFactor;
    const [result] = await this.run((db) => db.update(t).set({ lastStep: step, updatedAt: now }).where(and(eq(t.userId, userId), isNotNull(t.enabledAt), lt(t.lastStep, step))));
    return result.affectedRows === 1;
  }

  async useRecoveryCode(userId: string, codeHash: string, now: Date): Promise<boolean> {
    const t = schema.userRecoveryCodes;
    const [result] = await this.run((db) => db.update(t).set({ usedAt: now }).where(and(eq(t.userId, userId), eq(t.codeHash, codeHash), isNull(t.usedAt))));
    return result.affectedRows === 1;
  }

  async replaceRecoveryCodes(userId: string, codeHashes: string[], now: Date): Promise<void> {
    await this.run((db) =>
      db.transaction(async (tx) => {
        await tx.delete(schema.userRecoveryCodes).where(eq(schema.userRecoveryCodes.userId, userId));
        if (codeHashes.length) await tx.insert(schema.userRecoveryCodes).values(codeHashes.map((codeHash) => ({ userId, codeHash, usedAt: null, createdAt: now })));
      }),
    );
  }

  async countUnusedRecoveryCodes(userId: string): Promise<number> {
    const t = schema.userRecoveryCodes;
    const [row] = await this.run((db) => db.select({ n: count() }).from(t).where(and(eq(t.userId, userId), isNull(t.usedAt))));
    return Number(row?.n ?? 0);
  }

  async deleteTwoFactor(userId: string): Promise<boolean> {
    return this.run((db) =>
      db.transaction(async (tx) => {
        await tx.delete(schema.userRecoveryCodes).where(eq(schema.userRecoveryCodes.userId, userId));
        const [result] = await tx.delete(schema.userTwoFactor).where(eq(schema.userTwoFactor.userId, userId));
        return result.affectedRows === 1;
      }),
    );
  }

  // 73 Deleting an app

  async softDeleteApp(deletion: AppDeletion): Promise<boolean> {
    const a = schema.apps;
    return this.run((db) =>
      db.transaction(async (tx) => {
        // `deleted_at is null` in the same statement: of two deletions at once, one marks it.
        const [result] = await tx
          .update(a)
          .set({ deletedAt: deletion.deletedAt, deletedBy: deletion.deletedBy, updatedAt: deletion.deletedAt })
          .where(and(eq(a.id, deletion.appId), eq(a.clientId, deletion.clientId), isNull(a.deletedAt)));
        if (result.affectedRows !== 1) return false;
        await tx.insert(schema.appDeletions).values(toAppDeletionRow(deletion));
        return true;
      }),
    );
  }

  async restoreDeletedApp(deletionId: string, by: string, now: Date): Promise<boolean> {
    const d = schema.appDeletions;
    return this.run((db) =>
      db.transaction(async (tx) => {
        const rows = await tx.select().from(d).where(eq(d.id, deletionId)).for("update");
        const deletion = rows[0];
        if (!deletion || deletion.status !== "waiting") return false;
        const [result] = await tx.update(d).set({ status: "restored", openAppId: null, closedAt: now, closedBy: by }).where(and(eq(d.id, deletionId), eq(d.status, "waiting")));
        if (result.affectedRows !== 1) return false;
        await tx.update(schema.apps).set({ deletedAt: null, deletedBy: null, updatedAt: now }).where(eq(schema.apps.id, deletion.appId));
        return true;
      }),
    );
  }

  async getAppDeletion(id: string): Promise<AppDeletion | null> {
    const rows = await this.run((db) => db.select().from(schema.appDeletions).where(eq(schema.appDeletions.id, id)).limit(1));
    return rows[0] ? toAppDeletion(rows[0]) : null;
  }

  async listAppDeletions(input: { statuses: AppDeletionStatus[]; clientId?: string; limit: number }): Promise<AppDeletion[]> {
    const d = schema.appDeletions;
    const rows = await this.run((db) =>
      db
        .select()
        .from(d)
        .where(and(input.statuses.length ? inArray(d.status, input.statuses) : undefined, input.clientId ? eq(d.clientId, input.clientId) : undefined))
        .orderBy(desc(d.deletedAt), desc(d.id))
        .limit(input.limit),
    );
    return rows.map(toAppDeletion);
  }

  async listDueAppDeletions(now: Date, limit: number): Promise<AppDeletion[]> {
    const d = schema.appDeletions;
    const rows = await this.run((db) =>
      db
        .select()
        .from(d)
        .where(and(eq(d.status, "waiting"), lte(d.purgeAfter, now)))
        .orderBy(asc(d.purgeAfter))
        .limit(limit),
    );
    return rows.map(toAppDeletion);
  }

  async getAppIncludingDeleted(id: string): Promise<App | null> {
    const rows = await this.run((db) => db.select().from(schema.apps).where(eq(schema.apps.id, id)).limit(1));
    return rows[0] ?? null;
  }

  async listAppsByClientIncludingDeleted(clientId: string): Promise<App[]> {
    return this.run((db) => db.select().from(schema.apps).where(eq(schema.apps.clientId, clientId)).orderBy(asc(schema.apps.createdAt), asc(schema.apps.id)));
  }

  async purgeDeletedApp(deletionId: string, by: string, now: Date, pendingBuilds: string[]): Promise<boolean> {
    const d = schema.appDeletions;
    return this.run((db) =>
      db.transaction(async (tx) => {
        const rows = await tx.select().from(d).where(eq(d.id, deletionId)).for("update");
        const deletion = rows[0];
        if (!deletion || deletion.status !== "waiting") return false;
        await tx.update(d).set({ status: "purged", openAppId: null, closedAt: now, closedBy: by, pendingBuilds }).where(eq(d.id, deletionId));
        // Everything of the app goes with its row (on delete cascade); plan payments stay, without their app (set null).
        await tx.delete(schema.apps).where(and(eq(schema.apps.id, deletion.appId), isNotNull(schema.apps.deletedAt)));
        return true;
      }),
    );
  }

  async createAppDeletionRecord(deletion: AppDeletion): Promise<void> {
    await this.run((db) => db.insert(schema.appDeletions).values(toAppDeletionRow(deletion)));
  }

  async setAppDeletionPendingBuilds(id: string, builds: string[]): Promise<void> {
    await this.run((db) => db.update(schema.appDeletions).set({ pendingBuilds: builds }).where(eq(schema.appDeletions.id, id)));
  }

  async listAppDeletionsWithPendingBuilds(limit: number): Promise<AppDeletion[]> {
    const d = schema.appDeletions;
    const rows = await this.run((db) =>
      db
        .select()
        .from(d)
        .where(and(eq(d.status, "purged"), sql`${d.pendingBuilds} <> '[]'`))
        .orderBy(asc(d.deletedAt))
        .limit(limit),
    );
    return rows.map(toAppDeletion);
  }

  async listAppAssetReferences(appId: string): Promise<string[]> {
    const s = schema;
    const rows = await this.run((db) =>
      Promise.all([
        db.select().from(s.apps).where(eq(s.apps.id, appId)),
        db.select().from(s.appLayouts).where(eq(s.appLayouts.appId, appId)),
        db.select({ ids: s.catalogProducts.imageAssetIds }).from(s.catalogProducts).where(eq(s.catalogProducts.appId, appId)),
        db.select({ ids: s.listings.imageAssetIds }).from(s.listings).where(eq(s.listings.appId, appId)),
        db.select({ id: s.articles.imageAssetId }).from(s.articles).where(eq(s.articles.appId, appId)),
        db.select({ ids: s.events.imageAssetIds }).from(s.events).where(eq(s.events.appId, appId)),
        db.select({ ids: s.campaigns.imageAssetIds }).from(s.campaigns).where(eq(s.campaigns.appId, appId)),
        db.select().from(s.newsSettings).where(eq(s.newsSettings.appId, appId)),
        db.select().from(s.eventSettings).where(eq(s.eventSettings.appId, appId)),
        db.select().from(s.donationSettings).where(eq(s.donationSettings.appId, appId)),
        db.select().from(s.listingSettings).where(eq(s.listingSettings.appId, appId)),
        // 97.2 Own fonts' files.
        db.select({ files: s.ownFonts.files }).from(s.ownFonts).where(eq(s.ownFonts.appId, appId)),
        // 110.2 The pictures of delivery services, restaurants and their menus, teachers and vehicle types, as the memory store finds them.
        db.select({ id: s.deliveryServices.imageAssetId }).from(s.deliveryServices).where(eq(s.deliveryServices.appId, appId)),
        db.select({ logo: s.restaurants.logoAssetId, cover: s.restaurants.coverAssetId, menu: s.restaurants.menu }).from(s.restaurants).where(eq(s.restaurants.appId, appId)),
        db.select({ id: s.teachers.photoAssetId }).from(s.teachers).where(eq(s.teachers.appId, appId)),
        db.select({ id: s.vehicleTypes.imageAssetId }).from(s.vehicleTypes).where(eq(s.vehicleTypes.appId, appId)),
        // 310 A real estate company's projects, models and units.
        db.select({ data: realtySchema.realtyProjects.data }).from(realtySchema.realtyProjects).where(eq(realtySchema.realtyProjects.appId, appId)),
        db.select({ data: realtySchema.realtyModels.data }).from(realtySchema.realtyModels).where(eq(realtySchema.realtyModels.appId, appId)),
        db.select({ data: realtySchema.realtyUnits.data }).from(realtySchema.realtyUnits).where(eq(realtySchema.realtyUnits.appId, appId)),
        // 331 A home services company's services and professionals.
        db.select({ data: homeServicesSchema.hsServices.data }).from(homeServicesSchema.hsServices).where(eq(homeServicesSchema.hsServices.appId, appId)),
        db.select({ data: homeServicesSchema.hsPros.data }).from(homeServicesSchema.hsPros).where(eq(homeServicesSchema.hsPros.appId, appId)),
      ]),
    );
    return assetIdsIn(JSON.stringify(rows));
  }

  // 73 Deleting a Yallapp account

  // 132.112 Moving an app to another account

  async createAppMoveRequest(request: AppMoveRequest): Promise<boolean> {
    try {
      // `open_app_id` is unique: of two requests for one app at once, one is saved.
      await this.run((db) => db.insert(schema.appMoveRequests).values({ ...request, openAppId: request.status === "waiting" ? request.appId : null }));
      return true;
    } catch (error) {
      if (errorCode(error) === "ER_DUP_ENTRY") return false;
      throw error;
    }
  }

  async getAppMoveRequest(id: string): Promise<AppMoveRequest | null> {
    const rows = await this.run((db) => db.select().from(schema.appMoveRequests).where(eq(schema.appMoveRequests.id, id)).limit(1));
    return rows[0] ? toAppMove(rows[0]) : null;
  }

  async getOpenAppMoveRequest(appId: string): Promise<AppMoveRequest | null> {
    const rows = await this.run((db) => db.select().from(schema.appMoveRequests).where(eq(schema.appMoveRequests.openAppId, appId)).limit(1));
    return rows[0] ? toAppMove(rows[0]) : null;
  }

  async listAppMoveRequests(input: { clientId?: string; limit: number }): Promise<AppMoveRequest[]> {
    const m = schema.appMoveRequests;
    const rows = await this.run((db) =>
      db
        .select()
        .from(m)
        .where(input.clientId ? or(eq(m.fromClientId, input.clientId), eq(m.toClientId, input.clientId)) : undefined)
        .orderBy(desc(m.createdAt), desc(m.id))
        .limit(input.limit),
    );
    return rows.map(toAppMove);
  }

  async addAppMoveAttempt(id: string): Promise<number | null> {
    const m = schema.appMoveRequests;
    return this.run((db) =>
      db.transaction(async (tx) => {
        const [result] = await tx.update(m).set({ attempts: sql`${m.attempts} + 1` }).where(and(eq(m.id, id), eq(m.status, "waiting")));
        if (result.affectedRows !== 1) return null;
        const [row] = await tx.select({ attempts: m.attempts }).from(m).where(eq(m.id, id));
        return row?.attempts ?? null;
      }),
    );
  }

  async updateAppMoveRequest(id: string, from: AppMoveStatus, patch: Partial<Pick<AppMoveRequest, "status" | "closedAt" | "closedBy" | "resultAppId" | "note">>): Promise<boolean> {
    const m = schema.appMoveRequests;
    const open = patch.status === undefined ? {} : { openAppId: patch.status === "waiting" ? undefined : null };
    const [result] = await this.run((db) => db.update(m).set({ ...patch, ...open }).where(and(eq(m.id, id), eq(m.status, from))));
    return result.affectedRows === 1;
  }

  async moveAppToClient(appId: string, toClientId: string, now: Date): Promise<void> {
    const s = schema;
    await this.run((db) =>
      db.transaction(async (tx) => {
        await tx.update(s.apps).set({ clientId: toClientId, updatedAt: now }).where(eq(s.apps.id, appId));
        await tx.update(s.licenses).set({ clientId: toClientId, updatedAt: now }).where(eq(s.licenses.appId, appId));
        await tx.update(s.builds).set({ clientId: toClientId }).where(eq(s.builds.appId, appId));
        await tx.update(s.storagePacks).set({ clientId: toClientId }).where(eq(s.storagePacks.appId, appId));
        // 291.12 Its add-ons and its Prime gift too: left with the old account, they were deleted with it, and their reminders went to it.
        await tx.update(s.appAddons).set({ clientId: toClientId }).where(eq(s.appAddons.appId, appId));
        await tx.update(s.primeGifts).set({ clientId: toClientId, updatedAt: now }).where(eq(s.primeGifts.appId, appId));
        await tx.update(s.ownerNotices).set({ clientId: toClientId }).where(eq(s.ownerNotices.appId, appId));
        await tx.update(s.appErrors).set({ clientId: toClientId }).where(eq(s.appErrors.appId, appId));
        await tx.update(s.publishingRequests).set({ clientId: toClientId }).where(eq(s.publishingRequests.appId, appId));
      }),
    );
  }

  async repointAppRows(fromAppId: string, toAppId: string, group: "plan" | "payments" | "builds" | "data", now: Date): Promise<void> {
    const s = schema;
    await this.run((db) =>
      db.transaction(async (tx) => {
        const [to] = await tx.select({ clientId: s.apps.clientId }).from(s.apps).where(eq(s.apps.id, toAppId));
        if (!to) return;
        if (group === "plan") {
          await tx.update(s.licenses).set({ appId: toAppId, clientId: to.clientId, updatedAt: now }).where(eq(s.licenses.appId, fromAppId));
          await tx.update(s.storagePacks).set({ appId: toAppId, clientId: to.clientId }).where(eq(s.storagePacks.appId, fromAppId));
          // 132 Prime given as a gift, kept by its app.
          await tx.update(s.primeGifts).set({ appId: toAppId, clientId: to.clientId, updatedAt: now }).where(eq(s.primeGifts.appId, fromAppId));
          // 133 The app's add-ons go with its plan, like its storage packs.
          await tx.update(s.appAddons).set({ appId: toAppId, clientId: to.clientId }).where(eq(s.appAddons.appId, fromAppId));
          // 291.12 What renews them too, within the account whose card or PayPal pays it (another account's: stopped, lib/apps/move.ts).
          await tx
            .update(s.yallappSubscriptions)
            .set({ appId: toAppId })
            .where(and(eq(s.yallappSubscriptions.appId, fromAppId), eq(s.yallappSubscriptions.clientId, to.clientId)));
        } else if (group === "payments") {
          await tx.update(s.planPayments).set({ appId: toAppId }).where(eq(s.planPayments.appId, fromAppId));
        } else if (group === "data") {
          // Every table of the app's people, orders, messages and activity (lib/apps/app-tables.ts) that names its app.
          for (const table of appScopedTables(["customers", "orders", "messages", "activity"])) {
            await tx.execute(sql`update ${table} set ${sql.identifier("app_id")} = ${toAppId} where ${sql.identifier("app_id")} = ${fromAppId}`);
          }
        } else {
          await tx.update(s.builds).set({ appId: toAppId, clientId: to.clientId }).where(eq(s.builds.appId, fromAppId));
          await tx.update(s.publishingRequests).set({ appId: toAppId, clientId: to.clientId }).where(eq(s.publishingRequests.appId, fromAppId));
          await tx.update(s.publishingEvents).set({ appId: toAppId }).where(eq(s.publishingEvents.appId, fromAppId));
          await tx.update(s.storeProducts).set({ appId: toAppId }).where(eq(s.storeProducts.appId, fromAppId));
          await tx.update(s.storeBillingItems).set({ appId: toAppId }).where(eq(s.storeBillingItems.appId, fromAppId));
        }
      }),
    );
  }

  async replaceAssetIds(appId: string, ids: Record<string, string>): Promise<void> {
    const pairs = Object.entries(ids);
    if (!pairs.length) return;
    // The app's own row, then each text column of its content and listing tables (the asset IDs are UUIDs: nothing else matches).
    const swapped = (column: string) => pairs.reduce<SQL>((acc, [from, to]) => sql`replace(${acc}, ${from}, ${to})`, sql`${sql.identifier(column)}`);
    const anyOf = (column: string) => or(...pairs.map(([from]) => sql`${sql.identifier(column)} like ${`%${from}%`}`))!;
    await this.run((db) =>
      db.transaction(async (tx) => {
        for (const { table, columns, key } of assetTextColumns()) {
          for (const column of columns) {
            await tx.execute(sql`update ${table} set ${sql.identifier(column)} = ${swapped(column)} where ${sql.identifier(key)} = ${appId} and (${anyOf(column)})`);
          }
        }
      }),
    );
  }

  async reassignAssets(ids: string[], toClientId: string): Promise<void> {
    if (!ids.length) return;
    await this.run((db) => db.update(schema.assets).set({ clientId: toClientId }).where(inArray(schema.assets.id, ids)));
  }

  async keepBillingRecords(records: KeptBillingRecord[]): Promise<void> {
    if (!records.length) return;
    const t = schema.keptBillingRecords;
    await this.run((db) =>
      db
        .insert(t)
        .values(records)
        .onDuplicateKeyUpdate({ set: { details: sql`values(${t.details})`, receipt: sql`values(${t.receipt})`, keptAt: sql`values(${t.keptAt})` } }),
    );
  }

  async listKeptBillingRecords(input: { clientId?: string; limit: number }): Promise<KeptBillingRecord[]> {
    const t = schema.keptBillingRecords;
    return this.run((db) =>
      db
        .select()
        .from(t)
        .where(input.clientId ? eq(t.clientId, input.clientId) : undefined)
        .orderBy(desc(t.keptAt), desc(t.paidAt))
        .limit(input.limit),
    );
  }

  async getKeptBillingRecord(id: string): Promise<KeptBillingRecord | null> {
    const rows = await this.run((db) => db.select().from(schema.keptBillingRecords).where(eq(schema.keptBillingRecords.id, id)).limit(1));
    return rows[0] ?? null;
  }

  async deleteUserAccount(userId: string): Promise<boolean> {
    // The client, its apps (deleted ones too) and every row of theirs go with the user (on delete cascade).
    const [result] = await this.run((db) => db.delete(schema.users).where(eq(schema.users.id, userId)));
    return result.affectedRows === 1;
  }

  // 77 Chat

  async upsertChatMember(input: { appId: string; source: ChatMemberSource; externalId: string; name: string; imageUrl: string | null }, now: Date): Promise<ChatMember> {
    const c = schema.chatMembers;
    const row = { id: newId(), ...input, blockedAt: null, createdAt: now, updatedAt: now };
    await this.run((db) => db.insert(c).values(row).onDuplicateKeyUpdate({ set: { name: input.name, imageUrl: input.imageUrl, updatedAt: now } }));
    return (await this.findChatMember(input.appId, input.source, input.externalId))!;
  }

  async getChatMember(appId: string, id: string): Promise<ChatMember | null> {
    const c = schema.chatMembers;
    const [row] = await this.run((db) => db.select().from(c).where(and(eq(c.appId, appId), eq(c.id, id))).limit(1));
    return row ?? null;
  }

  async findChatMember(appId: string, source: ChatMemberSource, externalId: string): Promise<ChatMember | null> {
    const c = schema.chatMembers;
    const [row] = await this.run((db) => db.select().from(c).where(and(eq(c.appId, appId), eq(c.source, source), eq(c.externalId, externalId))).limit(1));
    return row ?? null;
  }

  async listChatMembersByIds(appId: string, ids: string[]): Promise<ChatMember[]> {
    if (ids.length === 0) return [];
    const c = schema.chatMembers;
    return this.run((db) => db.select().from(c).where(and(eq(c.appId, appId), inArray(c.id, ids))));
  }

  async setChatMemberBlocked(appId: string, id: string, blockedAt: Date | null, now: Date): Promise<boolean> {
    const c = schema.chatMembers;
    const [result] = await this.run((db) => db.update(c).set({ blockedAt, updatedAt: now }).where(and(eq(c.appId, appId), eq(c.id, id))));
    return result.affectedRows === 1;
  }

  async deleteChatMember(appId: string, id: string): Promise<void> {
    // Their direct conversation, messages, places, reports, blocks, sessions and uploads go with them (on delete cascade).
    const c = schema.chatMembers;
    await this.run((db) => db.delete(c).where(and(eq(c.appId, appId), eq(c.id, id))));
    await this.refreshLastMessages(appId);
  }

  /** Each conversation's last message, after messages were removed. */
  private async refreshLastMessages(appId: string, conversationId?: string): Promise<void> {
    const conv = schema.chatConversations;
    await this.run((db) =>
      db
        .update(conv)
        .set({
          lastMessageId: sql`(select max(m.id) from chat_messages m where m.conversation_id = ${conv.id})`,
          lastMessageAt: sql`(select max(m.created_at) from chat_messages m where m.conversation_id = ${conv.id})`,
        })
        .where(conversationId ? and(eq(conv.appId, appId), eq(conv.id, conversationId)) : eq(conv.appId, appId)),
    );
  }

  async ensureDirectConversation(appId: string, memberId: string, now: Date): Promise<ChatConversation> {
    const conv = schema.chatConversations;
    const find = async () => (await this.run((db) => db.select().from(conv).where(and(eq(conv.appId, appId), eq(conv.memberId, memberId))).limit(1)))[0];
    let conversation = await find();
    if (!conversation) {
      const row = { id: newId(), appId, kind: "direct" as const, memberId, courseKey: null, title: null, imageUrl: null, lastMessageId: null, lastMessageAt: null, businessReadId: null, keepUntil: null, noticeFor: null, createdAt: now, updatedAt: now };
      try {
        await this.run((db) => db.insert(conv).values(row));
      } catch (error) {
        // Two at once: the other one made it.
        if (errorCode(error) !== "ER_DUP_ENTRY") throw error;
      }
      conversation = (await find())!;
    }
    await this.addChatParticipant(conversation.id, memberId, now);
    return conversation;
  }

  async ensureGroupConversation(input: { appId: string; courseKey: string; title: string; imageUrl: string | null }, now: Date): Promise<ChatConversation> {
    const conv = schema.chatConversations;
    const row = { id: newId(), appId: input.appId, kind: "group" as const, memberId: null, courseKey: input.courseKey, title: input.title, imageUrl: input.imageUrl, lastMessageId: null, lastMessageAt: null, businessReadId: null, keepUntil: null, noticeFor: null, createdAt: now, updatedAt: now };
    await this.run((db) => db.insert(conv).values(row).onDuplicateKeyUpdate({ set: { title: input.title, imageUrl: input.imageUrl } }));
    const [found] = await this.run((db) => db.select().from(conv).where(and(eq(conv.appId, input.appId), eq(conv.courseKey, input.courseKey))).limit(1));
    return found!;
  }

  async ensureSchoolConversation(input: { appId: string; teacherId: number; personId: number }, now: Date): Promise<ChatConversation> {
    const conv = schema.chatConversations;
    const find = async () =>
      (await this.run((db) => db.select().from(conv).where(and(eq(conv.appId, input.appId), eq(conv.schoolTeacherId, input.teacherId), eq(conv.schoolPersonId, input.personId))).limit(1)))[0];
    const found = await find();
    if (found) return found;
    const row = {
      id: newId(),
      appId: input.appId,
      kind: "school" as const,
      memberId: null,
      courseKey: null,
      title: null,
      imageUrl: null,
      lastMessageId: null,
      lastMessageAt: null,
      businessReadId: null,
      keepUntil: null,
      noticeFor: null,
      schoolTeacherId: input.teacherId,
      schoolPersonId: input.personId,
      teacherWroteAt: null,
      closedAt: null,
      closedBy: null,
      createdAt: now,
      updatedAt: now,
    };
    try {
      await this.run((db) => db.insert(conv).values(row));
    } catch (error) {
      // Two at once: the other one made it.
      if (errorCode(error) !== "ER_DUP_ENTRY") throw error;
    }
    return (await find())!;
  }

  async listSchoolConversations(appId: string, input: { personIds?: number[]; limit: number }): Promise<ChatConversation[]> {
    const conv = schema.chatConversations;
    if (input.personIds && input.personIds.length === 0) return [];
    const who = input.personIds ? or(inArray(conv.schoolTeacherId, input.personIds), inArray(conv.schoolPersonId, input.personIds)) : isNotNull(conv.lastMessageId);
    return this.run((db) =>
      db
        .select()
        .from(conv)
        .where(and(eq(conv.appId, appId), eq(conv.kind, "school"), who))
        .orderBy(desc(conv.lastMessageId), desc(conv.createdAt))
        .limit(input.limit),
    );
  }

  async getChatConversation(appId: string, id: string): Promise<ChatConversation | null> {
    const conv = schema.chatConversations;
    const [row] = await this.run((db) => db.select().from(conv).where(and(eq(conv.appId, appId), eq(conv.id, id))).limit(1));
    return row ?? null;
  }

  async updateChatConversation(id: string, patch: ChatConversationPatch): Promise<void> {
    if (Object.keys(patch).length === 0) return;
    await this.run((db) => db.update(schema.chatConversations).set(patch).where(eq(schema.chatConversations.id, id)));
  }

  async listChatConversations(appId: string, input: { kind?: ChatConversationKind; limit: number }): Promise<ChatConversation[]> {
    const conv = schema.chatConversations;
    return this.run((db) =>
      db
        .select()
        .from(conv)
        .where(and(eq(conv.appId, appId), isNotNull(conv.lastMessageId), input.kind ? eq(conv.kind, input.kind) : undefined))
        .orderBy(desc(conv.lastMessageId))
        .limit(input.limit),
    );
  }

  async listMemberConversations(appId: string, memberId: string): Promise<{ conversation: ChatConversation; participant: ChatParticipant }[]> {
    const conv = schema.chatConversations;
    const p = schema.chatParticipants;
    const rows = await this.run((db) =>
      db
        .select({ conversation: conv, participant: p })
        .from(p)
        .innerJoin(conv, eq(conv.id, p.conversationId))
        .where(and(eq(p.memberId, memberId), eq(conv.appId, appId))),
    );
    return rows;
  }

  async setMemberGroups(appId: string, memberId: string, conversationIds: string[], now: Date): Promise<void> {
    const conv = schema.chatConversations;
    const p = schema.chatParticipants;
    const groups = await this.run((db) =>
      db
        .select({ id: p.conversationId })
        .from(p)
        .innerJoin(conv, eq(conv.id, p.conversationId))
        .where(and(eq(p.memberId, memberId), eq(conv.appId, appId), eq(conv.kind, "group"))),
    );
    const leave = groups.map((g) => g.id).filter((id) => !conversationIds.includes(id));
    if (leave.length > 0) await this.run((db) => db.delete(p).where(and(eq(p.memberId, memberId), inArray(p.conversationId, leave))));
    for (const id of conversationIds) await this.addChatParticipant(id, memberId, now);
  }

  async addChatParticipant(conversationId: string, memberId: string, now: Date): Promise<void> {
    await this.run((db) => db.insert(schema.chatParticipants).ignore().values({ conversationId, memberId, readId: null, joinedAt: now }));
  }

  async getChatParticipant(conversationId: string, memberId: string): Promise<ChatParticipant | null> {
    const p = schema.chatParticipants;
    const [row] = await this.run((db) => db.select().from(p).where(and(eq(p.conversationId, conversationId), eq(p.memberId, memberId))).limit(1));
    return row ?? null;
  }

  async listChatParticipants(conversationId: string): Promise<ChatParticipant[]> {
    const p = schema.chatParticipants;
    return this.run((db) => db.select().from(p).where(eq(p.conversationId, conversationId)));
  }

  async setChatRead(conversationId: string, memberId: string, messageId: number): Promise<void> {
    const p = schema.chatParticipants;
    await this.run((db) =>
      db
        .update(p)
        .set({ readId: messageId })
        .where(and(eq(p.conversationId, conversationId), eq(p.memberId, memberId), or(isNull(p.readId), lt(p.readId, messageId)))),
    );
  }

  async createChatMessage(input: Omit<ChatMessage, "id">): Promise<{ message: ChatMessage; created: boolean }> {
    const m = schema.chatMessages;
    const conv = schema.chatConversations;
    let id: number;
    try {
      const [result] = await this.run((db) => db.insert(m).values(input));
      id = Number(result.insertId);
    } catch (error) {
      if (errorCode(error) !== "ER_DUP_ENTRY" || !input.clientId) throw error;
      const [same] = await this.run((db) => db.select().from(m).where(and(eq(m.conversationId, input.conversationId), eq(m.clientId, input.clientId!))).limit(1));
      return { message: same!, created: false };
    }
    // Never back: of two messages at once, the conversation keeps the later one.
    await this.run((db) =>
      db
        .update(conv)
        .set({ lastMessageId: id, lastMessageAt: input.createdAt, updatedAt: input.createdAt })
        .where(and(eq(conv.id, input.conversationId), or(isNull(conv.lastMessageId), lt(conv.lastMessageId, id)))),
    );
    return { message: { id, ...input }, created: true };
  }

  async getChatMessage(appId: string, id: number): Promise<ChatMessage | null> {
    const m = schema.chatMessages;
    const [row] = await this.run((db) => db.select().from(m).where(and(eq(m.appId, appId), eq(m.id, id))).limit(1));
    return row ?? null;
  }

  async listChatMessages(conversationId: string, input: { after?: number; before?: number; limit: number; hideFrom?: string[] }): Promise<ChatMessage[]> {
    const m = schema.chatMessages;
    const hide = input.hideFrom && input.hideFrom.length > 0 ? or(isNull(m.memberId), not(inArray(m.memberId, input.hideFrom))) : undefined;
    if (input.after !== undefined) {
      return this.run((db) =>
        db
          .select()
          .from(m)
          .where(and(eq(m.conversationId, conversationId), gt(m.id, input.after!), hide))
          .orderBy(asc(m.id))
          .limit(input.limit),
      );
    }
    return this.run((db) =>
      db
        .select()
        .from(m)
        .where(and(eq(m.conversationId, conversationId), input.before !== undefined ? lt(m.id, input.before) : undefined, hide))
        .orderBy(desc(m.id))
        .limit(input.limit),
    );
  }

  async countChatUnread(conversationId: string, afterId: number | null, input: { notFromMember?: string; fromMembersOnly?: boolean; hideFrom?: string[] }): Promise<number> {
    const m = schema.chatMessages;
    const [row] = await this.run((db) =>
      db
        .select({ n: count() })
        .from(m)
        .where(
          and(
            eq(m.conversationId, conversationId),
            isNull(m.deletedAt),
            afterId !== null ? gt(m.id, afterId) : undefined,
            input.fromMembersOnly ? eq(m.senderKind, "member") : undefined,
            input.notFromMember ? or(isNull(m.memberId), not(eq(m.memberId, input.notFromMember))) : undefined,
            input.hideFrom && input.hideFrom.length > 0 ? or(isNull(m.memberId), not(inArray(m.memberId, input.hideFrom))) : undefined,
          ),
        ),
    );
    return Number(row?.n ?? 0);
  }

  async deleteChatMessage(appId: string, id: number, now: Date): Promise<boolean> {
    const m = schema.chatMessages;
    const [result] = await this.run((db) =>
      db
        .update(m)
        .set({ text: null, mediaId: null, durationSeconds: null, deletedAt: now })
        .where(and(eq(m.appId, appId), eq(m.id, id), isNull(m.deletedAt))),
    );
    return result.affectedRows === 1;
  }

  async clearChatConversation(appId: string, conversationId: string): Promise<string[]> {
    const m = schema.chatMessages;
    const where = and(eq(m.appId, appId), eq(m.conversationId, conversationId));
    const media = await this.run((db) => db.select({ id: m.mediaId }).from(m).where(and(where, isNotNull(m.mediaId))));
    await this.run((db) => db.delete(m).where(where));
    await this.run((db) =>
      db
        .update(schema.chatConversations)
        .set({ lastMessageId: null, lastMessageAt: null })
        .where(and(eq(schema.chatConversations.appId, appId), eq(schema.chatConversations.id, conversationId))),
    );
    return media.map((r) => r.id!);
  }

  async listChatMediaOfMember(appId: string, memberId: string): Promise<string[]> {
    const m = schema.chatMessages;
    const conv = schema.chatConversations;
    const sent = await this.run((db) =>
      db
        .select({ id: m.mediaId })
        .from(m)
        .leftJoin(conv, eq(conv.id, m.conversationId))
        .where(and(eq(m.appId, appId), isNotNull(m.mediaId), or(eq(m.memberId, memberId), eq(conv.memberId, memberId)))),
    );
    const u = schema.chatUploads;
    const uploads = await this.run((db) => db.select({ id: u.mediaId }).from(u).where(and(eq(u.appId, appId), eq(u.memberId, memberId))));
    return [...new Set([...sent.map((r) => r.id!), ...uploads.map((r) => r.id)])];
  }

  async deleteChatMessagesBefore(conversationId: string, before: Date): Promise<string[]> {
    const m = schema.chatMessages;
    const where = and(eq(m.conversationId, conversationId), lt(m.createdAt, before));
    const rows = await this.run((db) => db.select({ id: m.mediaId, appId: m.appId }).from(m).where(where));
    if (rows.length === 0) return [];
    await this.run((db) => db.delete(m).where(where));
    await this.refreshLastMessages(rows[0]!.appId, conversationId);
    return rows.map((r) => r.id).filter((id): id is string => Boolean(id));
  }

  async listChatConversationsWithMessagesBefore(
    olderThan: Date,
    limit: number,
    input: { appId?: string; notKeptAt?: Date } = {},
  ): Promise<{ conversation: ChatConversation; oldest: Date }[]> {
    const m = schema.chatMessages;
    const conv = schema.chatConversations;
    const where = and(
      input.appId ? eq(m.appId, input.appId) : undefined,
      input.notKeptAt ? or(isNull(conv.keepUntil), lte(conv.keepUntil, input.notKeptAt)) : undefined,
    );
    const oldest = await this.run((db) =>
      db
        .select({ conversationId: m.conversationId, oldest: sql<Date>`min(${m.createdAt})`.mapWith(m.createdAt) })
        .from(m)
        .innerJoin(conv, eq(conv.id, m.conversationId))
        .where(where)
        .groupBy(m.conversationId)
        .having(lt(sql`min(${m.createdAt})`, olderThan))
        .orderBy(asc(sql`min(${m.createdAt})`))
        .limit(limit),
    );
    if (oldest.length === 0) return [];
    const conversations = await this.run((db) =>
      db
        .select()
        .from(conv)
        .where(
          inArray(
            conv.id,
            oldest.map((o) => o.conversationId),
          ),
        ),
    );
    const byId = new Map(conversations.map((c) => [c.id, c]));
    return oldest.filter((o) => byId.has(o.conversationId)).map((o) => ({ conversation: byId.get(o.conversationId)!, oldest: o.oldest }));
  }

  async createChatReport(report: ChatReport): Promise<boolean> {
    try {
      await this.run((db) => db.insert(schema.chatReports).values(report));
      return true;
    } catch (error) {
      if (errorCode(error) === "ER_DUP_ENTRY") return false;
      throw error;
    }
  }

  async getChatReport(appId: string, id: string): Promise<ChatReport | null> {
    const r = schema.chatReports;
    const [row] = await this.run((db) => db.select().from(r).where(and(eq(r.appId, appId), eq(r.id, id))).limit(1));
    return row ?? null;
  }

  async listChatReports(appId: string, input: { status: "open" | "closed"; limit: number }): Promise<ChatReport[]> {
    const r = schema.chatReports;
    return this.run((db) =>
      db
        .select()
        .from(r)
        .where(and(eq(r.appId, appId), eq(r.status, input.status)))
        .orderBy(desc(r.createdAt))
        .limit(input.limit),
    );
  }

  async countOpenChatReports(appId: string): Promise<number> {
    const r = schema.chatReports;
    const [row] = await this.run((db) => db.select({ n: count() }).from(r).where(and(eq(r.appId, appId), eq(r.status, "open"))));
    return Number(row?.n ?? 0);
  }

  async closeChatReports(appId: string, messageId: number, outcome: ChatReportOutcome, by: string, now: Date): Promise<number> {
    const r = schema.chatReports;
    const [result] = await this.run((db) =>
      db
        .update(r)
        .set({ status: "closed", outcome, closedBy: by, closedAt: now })
        .where(and(eq(r.appId, appId), eq(r.messageId, messageId), eq(r.status, "open"))),
    );
    return result.affectedRows;
  }

  async listChatBlocks(memberId: string): Promise<string[]> {
    const b = schema.chatBlocks;
    const rows = await this.run((db) => db.select({ id: b.blockedId }).from(b).where(eq(b.memberId, memberId)));
    return rows.map((r) => r.id);
  }

  async setChatBlock(memberId: string, blockedId: string, blocked: boolean, now: Date): Promise<void> {
    const b = schema.chatBlocks;
    if (blocked) await this.run((db) => db.insert(b).ignore().values({ memberId, blockedId, createdAt: now }));
    else await this.run((db) => db.delete(b).where(and(eq(b.memberId, memberId), eq(b.blockedId, blockedId))));
  }

  async createChatSession(session: ChatSession): Promise<void> {
    await this.run((db) => db.insert(schema.chatSessions).values(session));
  }

  async getChatSession(tokenHash: string): Promise<ChatSession | null> {
    const t = schema.chatSessions;
    const [row] = await this.run((db) => db.select().from(t).where(eq(t.tokenHash, tokenHash)).limit(1));
    return row ?? null;
  }

  async deleteExpiredChatSessions(now: Date): Promise<number> {
    const t = schema.chatSessions;
    const [result] = await this.run((db) => db.delete(t).where(lte(t.expiresAt, now)));
    return result.affectedRows;
  }

  async createChatUpload(upload: ChatUploadInfo): Promise<void> {
    await this.run((db) => db.insert(schema.chatUploads).values(upload));
  }

  async getChatUpload(mediaId: string): Promise<ChatUploadInfo | null> {
    const u = schema.chatUploads;
    const [row] = await this.run((db) => db.select().from(u).where(eq(u.mediaId, mediaId)).limit(1));
    return row ?? null;
  }

  async listUnsentChatUploads(before: Date, limit: number): Promise<string[]> {
    const u = schema.chatUploads;
    const m = schema.chatMessages;
    const rows = await this.run((db) =>
      db
        .select({ id: u.mediaId })
        .from(u)
        .leftJoin(m, eq(m.mediaId, u.mediaId))
        .where(and(lt(u.createdAt, before), isNull(m.id)))
        .orderBy(asc(u.createdAt))
        .limit(limit),
    );
    return rows.map((r) => r.id);
  }
  // 78 Milestones

  async addClientMilestones(rows: ClientMilestone[]): Promise<number> {
    if (rows.length === 0) return 0;
    const [result] = await this.run((db) => db.insert(schema.clientMilestones).ignore().values(rows));
    return result.affectedRows;
  }

  async deleteClientMilestones(clientIds: string[], kinds: MilestoneKind[]): Promise<void> {
    if (clientIds.length === 0 || kinds.length === 0) return;
    const m = schema.clientMilestones;
    for (let i = 0; i < clientIds.length; i += 500) {
      const ids = clientIds.slice(i, i + 500);
      await this.run((db) => db.delete(m).where(and(inArray(m.clientId, ids), inArray(m.kind, kinds))));
    }
  }

  async listClientMilestones(clientId: string): Promise<ClientMilestone[]> {
    const m = schema.clientMilestones;
    return this.run((db) => db.select().from(m).where(eq(m.clientId, clientId)).orderBy(asc(m.at), asc(m.kind)));
  }

  async listMilestones(input: { since?: Date; kinds?: MilestoneKind[] }): Promise<ClientMilestone[]> {
    if (input.kinds?.length === 0) return [];
    const m = schema.clientMilestones;
    const where = and(input.since ? gte(m.at, input.since) : undefined, input.kinds ? inArray(m.kind, input.kinds) : undefined);
    return this.run((db) => db.select().from(m).where(where).orderBy(asc(m.at), asc(m.kind)));
  }
  async saveProductDay(day: ProductDay, now: Date): Promise<void> {
    const { day: key, ...snapshot } = day;
    await this.run((db) => db.insert(schema.productDays).values({ day: key, snapshot, updatedAt: now }).onDuplicateKeyUpdate({ set: { snapshot, updatedAt: now } }));
  }

  async listProductDays(since: string): Promise<ProductDay[]> {
    const p = schema.productDays;
    const rows = await this.run((db) => db.select().from(p).where(gte(p.day, since)).orderBy(asc(p.day)));
    return rows.map((r) => ({ day: r.day, ...r.snapshot }));
  }

  // 300 Admin › Analytics, the business
  async listPaymentFacts(input: { startedSince: Date }): Promise<PaymentFact[]> {
    const t = schema.planPayments;
    const k = schema.keptBillingRecords;
    const [rows, kept] = await Promise.all([
      this.run((db) =>
        db
          .select({
            id: t.id, clientId: t.clientId, appId: t.appId, agencyId: t.agencyId, purpose: t.purpose, plan: t.plan, months: t.months, amountCents: t.amountCents, currency: t.currency,
            status: t.status, createdAt: t.createdAt, paidAt: t.paidAt, paymentProvider: t.paymentProvider, method: t.method, renewalOf: t.renewalOf, addon: t.addon, trialDays: t.trialDays,
          })
          .from(t)
          .where(and(isNull(t.deletedAt), or(and(eq(t.status, "paid"), isNotNull(t.paidAt)), gte(t.createdAt, input.startedSince)))),
      ),
      this.run((db) =>
        db
          .select({ id: k.id, clientId: k.clientId, appId: k.appId, buyerCountry: k.buyerCountry, amountCents: k.amountCents, currency: k.currency, status: k.status, paidAt: k.paidAt, keptAt: k.keptAt, details: k.details })
          .from(k)
          .where(and(eq(k.status, "paid"), isNotNull(k.paidAt), sql`not exists (select 1 from ${t} where ${t.id} = ${k.id})`)),
      ),
    ]);
    return [...rows.map(paymentFact), ...kept.map(keptPaymentFact).filter((r): r is PaymentFact => r !== null)];
  }

  async listProductDayCounts(input: { from: string; to: string }): Promise<ProductDayCounts[]> {
    const p = schema.productDays;
    const rows = await this.run((db) =>
      db
        .select({ day: p.day, counts: sql<string>`json_remove(${p.snapshot}, '$.activeClientIds')` })
        .from(p)
        .where(and(gte(p.day, input.from), lte(p.day, input.to)))
        .orderBy(asc(p.day)),
    );
    // MariaDB answers with text; MySQL's own JSON type arrives read already.
    return rows.map((r) => ({ ...((typeof r.counts === "string" ? JSON.parse(r.counts) : r.counts) as Omit<ProductDayCounts, "day">), day: r.day }));
  }

  async listProductDaysOn(days: string[]): Promise<ProductDay[]> {
    if (days.length === 0) return [];
    const p = schema.productDays;
    const rows = await this.run((db) => db.select().from(p).where(inArray(p.day, days)).orderBy(asc(p.day)));
    return rows.map((r) => ({ day: r.day, ...r.snapshot }));
  }

  async listClientFacts(): Promise<ClientFact[]> {
    const c = schema.clients;
    const u = schema.users;
    return this.run((db) =>
      db
        .select({ id: c.id, name: u.name, country: c.country, status: c.status, agencyId: c.agencyId, createdAt: c.createdAt, language: u.language, lastSignInAt: u.lastSignInAt })
        .from(c)
        .innerJoin(u, eq(u.id, c.userId))
        .orderBy(asc(c.createdAt), asc(c.id)),
    );
  }

  async listAppFacts(): Promise<AppFact[]> {
    const a = schema.apps;
    // The connector's keys stay in the database: only its kind and platform are read.
    const rows = await this.run((db) =>
      db
        .select({
          id: a.id, clientId: a.clientId, name: a.appName, appType: a.appType, vertical: a.vertical, section: a.section, backend: a.backend, connector: jsonField(a.connector, "kind"), platform: jsonField(a.connector, "platform"),
          template: a.template, design: a.design, publishingMode: a.publishingMode, demo: a.demo, createdAt: a.createdAt,
        })
        .from(a)
        .where(liveApp())
        .orderBy(asc(a.createdAt), asc(a.id)),
    );
    return rows.map(({ backend, connector, platform, ...row }) => ({ ...row, name: row.name?.trim() ?? "", section: row.section ?? "regular", website: websiteOf({ backend, connector: connector ? { kind: connector, platform: platform ?? undefined } : null }) }));
  }

  async listBuildFacts(since: Date): Promise<BuildFact[]> {
    const b = schema.builds;
    // Neither the config, the listing nor the failure's output: a build's row is large with them.
    const rows = await this.run((db) =>
      db
        .select({
          id: b.id, clientId: b.clientId, appId: b.appId, variant: b.variant, status: b.status, stages: b.stages, autoPublish: b.autoPublish, cause: jsonField(b.release, "cause"), rebuildOf: b.rebuildOf, only: jsonField(b.release, "only"),
          code: jsonField(b.failure, "code"), stage: jsonField(b.failure, "stage"), createdAt: b.createdAt, startedAt: b.startedAt, finishedAt: b.finishedAt,
        })
        .from(b)
        .where(gte(b.createdAt, since))
        .orderBy(asc(b.createdAt), asc(b.id)),
    );
    return rows.map(({ cause, rebuildOf, only, code, stage, ...row }) => ({
      ...row,
      stages: row.stages as BuildFact["stages"],
      byRelease: cause === "app_release",
      rebuild: rebuildOf !== null,
      only: only === "android" || only === "ios" ? only : null,
      failure: code ? { code, stage } : null,
    }));
  }

  async listPublishingFacts(): Promise<PublishingFact[]> {
    const r = schema.publishingRequests;
    const a = schema.apps;
    const rows = await this.run((db) =>
      db
        .select({ appId: r.appId, clientId: r.clientId, mode: r.mode, requestedAt: r.requestedAt, android: r.androidStatus, androidAt: r.androidUpdatedAt, ios: r.iosStatus, iosAt: r.iosUpdatedAt, more: r.moreStores })
        .from(r)
        .innerJoin(a, eq(a.id, r.appId))
        .where(liveApp())
        .orderBy(asc(r.appId)),
    );
    return rows.map(({ android, androidAt, ios, iosAt, more, ...row }) => {
      const stores: PublishingFact["stores"] = { android: { status: android, updatedAt: androidAt }, ios: { status: ios, updatedAt: iosAt } };
      for (const [store, track] of Object.entries(moreStoresFromRow(more)) as [keyof MoreStoresRow, PublishingTrack | null][]) if (track) stores[store] = { status: track.status, updatedAt: track.updatedAt };
      return { ...row, stores };
    });
  }

  async listCommissionFacts(since: Date): Promise<CommissionFact[]> {
    const o = schema.catalogOrders;
    const rows = await this.run((db) =>
      db
        .select({ appId: o.appId, commissionCents: o.commissionCents, totalCents: o.totalCents, currency: o.currency, status: o.status, paidAt: o.paidAt })
        .from(o)
        .where(and(marketplaceSales(), gte(o.paidAt, since)))
        .orderBy(asc(o.paidAt)),
    );
    return rows.map((r) => ({ ...r, commissionCents: r.commissionCents ?? 0, paidAt: r.paidAt! }));
  }

  /** The daily totals of these apps in these days: the app comes first in the table's key, so each app's days are read and no others. */
  private usage(query: UsageQuery) {
    const t = schema.analyticsDaily;
    return and(inArray(t.appId, query.appIds), gte(t.day, query.from), lte(t.day, query.to), inArray(t.metric, query.metrics));
  }

  async sumUsageByDay(query: UsageQuery): Promise<UsageByDay[]> {
    if (query.appIds.length === 0 || query.metrics.length === 0) return [];
    const t = schema.analyticsDaily;
    const rows = await this.run((db) => db.select({ day: t.day, metric: t.metric, value: sql<string>`sum(${t.value})` }).from(t).where(this.usage(query)).groupBy(t.day, t.metric).orderBy(asc(t.day), asc(t.metric)));
    return rows.map((r) => ({ ...r, value: Number(r.value) }));
  }

  async sumUsageByKey(query: UsageQuery & { limit?: number }): Promise<UsageByKey[]> {
    if (query.appIds.length === 0 || query.metrics.length === 0) return [];
    const t = schema.analyticsDaily;
    const total = sql`sum(${t.value})`;
    const rows = await this.run((db) => {
      const sums = db
        .select({ metric: t.metric, key: t.key, label: sql<string | null>`max(${t.label})`, value: sql<string>`${total}`, apps: sql<string>`count(distinct ${t.appId})` })
        .from(t)
        .where(this.usage(query))
        .groupBy(t.metric, t.key)
        .orderBy(desc(total), asc(t.key));
      return query.limit ? sums.limit(query.limit) : sums;
    });
    return rows.map((r) => ({ ...r, value: Number(r.value), apps: Number(r.apps) }));
  }

  async sumUsageByApp(query: UsageQuery): Promise<UsageByApp[]> {
    if (query.appIds.length === 0 || query.metrics.length === 0) return [];
    const t = schema.analyticsDaily;
    const rows = await this.run((db) => db.select({ appId: t.appId, metric: t.metric, value: sql<string>`sum(${t.value})` }).from(t).where(this.usage(query)).groupBy(t.appId, t.metric).orderBy(asc(t.appId), asc(t.metric)));
    return rows.map((r) => ({ ...r, value: Number(r.value) }));
  }

  async latestUsageByApp({ metric, ...query }: Omit<UsageQuery, "metrics"> & { metric: AnalyticsMetric }): Promise<(UsageByApp & { day: string })[]> {
    if (query.appIds.length === 0) return [];
    const t = schema.analyticsDaily;
    const where = and(this.usage({ ...query, metrics: [metric] }), eq(t.key, ""));
    return this.run((db) => {
      const last = db.select({ appId: t.appId, day: sql<string>`max(${t.day})`.as("last_day") }).from(t).where(where).groupBy(t.appId).as("last");
      return db
        .select({ appId: t.appId, metric: t.metric, day: t.day, value: t.value })
        .from(t)
        .innerJoin(last, and(eq(last.appId, t.appId), eq(last.day, t.day)))
        .where(and(eq(t.metric, metric), eq(t.key, "")))
        .orderBy(asc(t.appId));
    });
  }

  async sumCrashRuns(input: { appIds: string[]; from: string; to: string; by: "day" | "app" }): Promise<CrashRuns[]> {
    if (input.appIds.length === 0) return [];
    const r = schema.crashSessions;
    const key = input.by === "day" ? r.day : r.appId;
    const rows = await this.run((db) =>
      db
        .select({ key, sessions: sql<string>`sum(${r.sessions})`, crashed: sql<string>`sum(${r.crashed})` })
        .from(r)
        .where(and(inArray(r.appId, input.appIds), gte(r.day, input.from), lte(r.day, input.to)))
        .groupBy(key)
        .orderBy(asc(key)),
    );
    return rows.map((row) => ({ key: row.key, sessions: Number(row.sessions), crashed: Number(row.crashed) }));
  }

  async countMailSentByHour(input: { campaignIds: string[]; from: Date; to: Date }): Promise<MailHour[]> {
    if (input.campaignIds.length === 0) return [];
    const t = schema.mailRecipients;
    const hour = hourStart(t.sentAt);
    const rows = await this.run((db) =>
      db
        .select({ campaignId: t.campaignId, hour, n: count() })
        .from(t)
        .where(and(inArray(t.campaignId, input.campaignIds), eq(t.status, "sent"), gte(t.sentAt, input.from), lt(t.sentAt, input.to)))
        .groupBy(t.campaignId, hour)
        .orderBy(asc(hour), asc(t.campaignId)),
    );
    return rows.map((r) => ({ campaignId: r.campaignId, at: new Date(`${r.hour}Z`), count: Number(r.n) }));
  }

  async mailTotals(campaignIds: string[]): Promise<MailTotals> {
    if (campaignIds.length === 0) return { recipients: [], events: [] };
    const r = schema.mailRecipients;
    const e = schema.mailEvents;
    const [recipients, events] = await Promise.all([
      this.run((db) => db.select({ campaignId: r.campaignId, status: r.status, count: count() }).from(r).where(inArray(r.campaignId, campaignIds)).groupBy(r.campaignId, r.status)),
      this.run((db) => db.select({ campaignId: e.campaignId, kind: e.kind, count: count(), people: sql<string>`count(distinct ${e.email})` }).from(e).where(inArray(e.campaignId, campaignIds)).groupBy(e.campaignId, e.kind)),
    ]);
    return { recipients: recipients.map((x) => ({ ...x, count: Number(x.count) })), events: events.map((x) => ({ ...x, count: Number(x.count), people: Number(x.people) })) };
  }

  async countNoticeMails(input: { from: Date; to: Date; exceptClientId: string | null }): Promise<NoticeMailHour[]> {
    const t = schema.ownerNotices;
    const hour = hourStart(t.emailedAt);
    const rows = await this.run((db) =>
      db
        .select({ kind: t.kind, hour, n: count() })
        .from(t)
        .where(and(gte(t.emailedAt, input.from), lt(t.emailedAt, input.to), input.exceptClientId ? ne(t.clientId, input.exceptClientId) : undefined))
        .groupBy(t.kind, hour)
        .orderBy(asc(hour), asc(t.kind)),
    );
    return rows.map((r) => ({ kind: r.kind, at: new Date(`${r.hour}Z`), count: Number(r.n) }));
  }
  // 78.3 Watching

  async startJobRun(job: WatchedJob, startedAt: Date): Promise<number> {
    const [result] = await this.run((db) => db.insert(schema.jobRuns).values({ job, startedAt }));
    return Number(result.insertId);
  }

  async finishJobRun(id: number, result: { finishedAt: Date; ok: boolean; summary: string | null; error: string | null }): Promise<void> {
    await this.run((db) => db.update(schema.jobRuns).set(result).where(eq(schema.jobRuns.id, id)));
  }

  async listJobRuns(input: { job?: WatchedJob; limit: number }): Promise<JobRun[]> {
    const r = schema.jobRuns;
    const rows = await this.run((db) =>
      db
        .select()
        .from(r)
        .where(input.job ? eq(r.job, input.job) : undefined)
        .orderBy(desc(r.startedAt), desc(r.id))
        .limit(input.limit),
    );
    return rows.map((row) => ({ ...row, ok: row.ok === null ? null : Boolean(row.ok) }));
  }

  async lastGoodJobRuns(): Promise<Partial<Record<WatchedJob, Date>>> {
    const r = schema.jobRuns;
    const rows = await this.run((db) =>
      db
        .select({ job: r.job, at: sql<Date>`max(${r.finishedAt})`.mapWith(r.finishedAt) })
        .from(r)
        .where(eq(r.ok, true))
        .groupBy(r.job),
    );
    return Object.fromEntries(rows.filter((row) => row.at).map((row) => [row.job, row.at]));
  }

  async deleteJobRunsBefore(before: Date): Promise<number> {
    const [result] = await this.run((db) => db.delete(schema.jobRuns).where(lt(schema.jobRuns.startedAt, before)));
    return result.affectedRows;
  }

  async raiseTeamAlert(input: Pick<TeamAlert, "kind" | "key" | "title" | "detail" | "link">, now: Date): Promise<{ alert: TeamAlert; created: boolean }> {
    const a = schema.teamAlerts;
    const [result] = await this.run((db) =>
      db
        .insert(a)
        .values({ id: newId(), ...input, count: 1, createdAt: now, lastSeenAt: now, resolvedAt: null, resolvedBy: null, emailedAt: null, openKey: input.key })
        .onDuplicateKeyUpdate({ set: { title: input.title, detail: input.detail, link: input.link, count: sql`${a.count} + 1`, lastSeenAt: now } }),
    );
    const [row] = await this.run((db) => db.select().from(a).where(eq(a.openKey, input.key)).limit(1));
    // One row inserted: 1; an open one updated: 2.
    return { alert: teamAlertOf(row!), created: result.affectedRows === 1 };
  }

  async markTeamAlertEmailed(id: string, at: Date): Promise<void> {
    await this.run((db) => db.update(schema.teamAlerts).set({ emailedAt: at }).where(eq(schema.teamAlerts.id, id)));
  }

  async listTeamAlerts(input: { open: boolean; limit: number }): Promise<TeamAlert[]> {
    const a = schema.teamAlerts;
    const rows = await this.run((db) =>
      db
        .select()
        .from(a)
        .where(input.open ? isNull(a.resolvedAt) : isNotNull(a.resolvedAt))
        .orderBy(input.open ? desc(a.lastSeenAt) : desc(a.resolvedAt))
        .limit(input.limit),
    );
    return rows.map(teamAlertOf);
  }

  async countOpenTeamAlerts(): Promise<number> {
    const a = schema.teamAlerts;
    const [row] = await this.run((db) => db.select({ n: count() }).from(a).where(isNull(a.resolvedAt)));
    return row?.n ?? 0;
  }

  async resolveTeamAlert(id: string, by: string, now: Date): Promise<boolean> {
    const a = schema.teamAlerts;
    const [result] = await this.run((db) => db.update(a).set({ resolvedAt: now, resolvedBy: by, openKey: null }).where(and(eq(a.id, id), isNull(a.resolvedAt))));
    return result.affectedRows === 1;
  }

  async resolveTeamAlertsExcept(kind: TeamAlertKind, keep: string[], by: string, now: Date): Promise<number> {
    const a = schema.teamAlerts;
    const [result] = await this.run((db) =>
      db
        .update(a)
        .set({ resolvedAt: now, resolvedBy: by, openKey: null })
        .where(and(eq(a.kind, kind), isNull(a.resolvedAt), keep.length ? not(inArray(a.key, keep)) : undefined)),
    );
    return result.affectedRows;
  }
  // 78.4 Errors per app

  async recordAppError(input: Pick<AppError, "clientId" | "appId" | "source" | "code" | "message">, now: Date): Promise<void> {
    const e = schema.appErrors;
    // An app or account gone (deleted meanwhile) fails its foreign key: ignored.
    await this.run((db) =>
      db
        .insert(e)
        .ignore()
        .values({ id: newId(), ...input, appKey: input.appId ?? "", count: 1, firstAt: now, lastAt: now })
        .onDuplicateKeyUpdate({ set: { message: input.message, count: sql`${e.count} + 1`, lastAt: now } }),
    );
  }

  async listAppErrors(input: { clientId?: string; appId?: string; since?: Date; limit: number }): Promise<AppError[]> {
    const e = schema.appErrors;
    const rows = await this.run((db) =>
      db
        .select()
        .from(e)
        .where(and(input.clientId ? eq(e.clientId, input.clientId) : undefined, input.appId ? eq(e.appId, input.appId) : undefined, input.since ? gte(e.lastAt, input.since) : undefined))
        .orderBy(desc(e.lastAt))
        .limit(input.limit),
    );
    return rows.map(({ appKey: _appKey, ...row }) => (void _appKey, row));
  }

  async deleteAppErrorsBefore(before: Date): Promise<number> {
    const [result] = await this.run((db) => db.delete(schema.appErrors).where(lt(schema.appErrors.lastAt, before)));
    return result.affectedRows;
  }

  // 79.2 Every text column of every table with a primary key, read in pages by key; MySQL's REGEXP picks the cells, JavaScript checks them.
  async listCellsToRekey(input: { currentKeyId: string; after: string | null; limit: number }): Promise<{ cells: RekeyCell[]; next: string | null }> {
    if (!/^[A-Za-z0-9_-]{8}$/.test(input.currentKeyId)) throw new Error("Invalid key ID");
    const columns = await this.rekeyColumns();
    const pattern = `(?-i)v1\\.[A-Za-z0-9_-]{16}\\.|v2\\.(?!${input.currentKeyId}\\.)[A-Za-z0-9_-]{8}\\.`;
    let at: { i: number; last: unknown[] | null } = input.after ? (JSON.parse(input.after) as { i: number; last: unknown[] | null }) : { i: 0, last: null };
    const cells: RekeyCell[] = [];
    let queries = 0;
    while (at.i < columns.length && cells.length < input.limit && queries < 25) {
      const c = columns[at.i]!;
      const pk = c.pk.map((k) => sql.identifier(k));
      const after = at.last
        ? sql` and (${sql.join(pk, sql`, `)}) > (${sql.join(
            at.last.map((v) => sql`${v}`),
            sql`, `,
          )})`
        : sql``;
      const want = input.limit - cells.length;
      const [rows] = (await this.run((db) =>
        db.execute(
          sql`select * from ${sql.identifier(c.table)} where ${sql.identifier(c.column)} regexp ${pattern}${after} order by ${sql.join(pk, sql`, `)} limit ${want}`,
        ),
      )) as unknown as [Record<string, unknown>[]];
      queries++;
      for (const row of rows) {
        const text = row[c.column];
        const key = c.pk.map((k) => (row[k] instanceof Date ? (row[k] as Date).toISOString() : row[k]));
        at = { i: at.i, last: c.pk.map((k) => row[k]) };
        if (typeof text !== "string" || !needsRekey(text, input.currentKeyId)) continue;
        cells.push({ table: c.table, column: c.column, key: JSON.stringify(key), text, candidates: candidatesIn(Object.values(row)) });
      }
      if (rows.length < want) at = { i: at.i + 1, last: null };
    }
    return { cells, next: at.i < columns.length ? JSON.stringify(at) : null };
  }

  async updateRekeyedCell(cell: RekeyCell, text: string): Promise<boolean> {
    const columns = await this.rekeyColumns();
    const c = columns.find((col) => col.table === cell.table && col.column === cell.column);
    if (!c) return false;
    const key = JSON.parse(cell.key) as unknown[];
    if (key.length !== c.pk.length) return false;
    const where = c.pk.map((k, i) => sql`${sql.identifier(k)} = ${key[i]}`);
    const [result] = (await this.run((db) =>
      db.execute(
        sql`update ${sql.identifier(c.table)} set ${sql.identifier(c.column)} = ${text} where ${sql.join(where, sql` and `)} and ${sql.identifier(c.column)} = ${cell.text}`,
      ),
    )) as unknown as [{ affectedRows: number }];
    return result.affectedRows === 1;
  }

  private rekeyColumnsCache: { at: number; columns: { table: string; column: string; pk: string[] }[] } | null = null;

  /** The text columns that can hold an encrypted value (long enough), with their table's primary key. */
  private async rekeyColumns(): Promise<{ table: string; column: string; pk: string[] }[]> {
    if (this.rekeyColumnsCache && Date.now() - this.rekeyColumnsCache.at < 60_000) return this.rekeyColumnsCache.columns;
    const [cols] = (await this.run((db) =>
      db.execute(
        sql`select table_name as t, column_name as c from information_schema.columns
            where table_schema = database() and data_type in ('varchar', 'text', 'mediumtext', 'longtext', 'json')
              and (character_maximum_length is null or character_maximum_length >= 60) and table_name <> '__drizzle_migrations'
            order by table_name, column_name`,
      ),
    )) as unknown as [{ t: string; c: string }[]];
    const [keys] = (await this.run((db) =>
      db.execute(
        sql`select table_name as t, column_name as c from information_schema.key_column_usage
            where table_schema = database() and constraint_name = 'PRIMARY' order by table_name, ordinal_position`,
      ),
    )) as unknown as [{ t: string; c: string }[]];
    const pks = new Map<string, string[]>();
    for (const k of keys) pks.set(k.t, [...(pks.get(k.t) ?? []), k.c]);
    const columns = cols.filter((c) => pks.has(c.t)).map((c) => ({ table: c.t, column: c.c, pk: pks.get(c.t)! }));
    this.rekeyColumnsCache = { at: Date.now(), columns };
    return columns;
  }

  // 113.9 Universities

  async getUniSettings(appId: string): Promise<UniSettings | null> {
    const t = schema.uniSettings;
    const [row] = await this.run((db) => db.select().from(t).where(eq(t.appId, appId)).limit(1));
    return row?.settings ?? null;
  }

  async saveUniSettings(appId: string, settings: UniSettings, now: Date): Promise<void> {
    await this.run((db) =>
      db
        .insert(schema.uniSettings)
        .values({ appId, settings, updatedAt: now })
        .onDuplicateKeyUpdate({ set: { settings, updatedAt: now } }),
    );
  }

  async listUniFaculties(appId: string): Promise<UniFaculty[]> {
    const t = schema.uniFaculties;
    return this.run((db) => db.select().from(t).where(eq(t.appId, appId)).orderBy(asc(t.name), asc(t.id)));
  }

  async saveUniFaculty(input: Pick<UniFaculty, "appId" | "name" | "code"> & { id: number | null }, now: Date): Promise<UniFaculty | null> {
    const t = schema.uniFaculties;
    if (input.id === null) {
      const values = { appId: input.appId, name: input.name, code: input.code, createdAt: now };
      const [result] = await this.run((db) => db.insert(t).values(values));
      return { id: Number(result.insertId), ...values };
    }
    const id = input.id;
    const [found] = await this.run((db) => db.select().from(t).where(and(eq(t.appId, input.appId), eq(t.id, id))).limit(1));
    if (!found) return null;
    await this.run((db) => db.update(t).set({ name: input.name, code: input.code }).where(eq(t.id, id)));
    return { ...found, name: input.name, code: input.code };
  }

  async deleteUniFaculty(appId: string, id: number): Promise<void> {
    // Its departments and their programs go by the foreign keys.
    const t = schema.uniFaculties;
    await this.run((db) => db.delete(t).where(and(eq(t.appId, appId), eq(t.id, id))));
  }

  async listUniDepartments(appId: string): Promise<UniDepartment[]> {
    const t = schema.uniDepartments;
    return this.run((db) => db.select().from(t).where(eq(t.appId, appId)).orderBy(asc(t.name), asc(t.id)));
  }

  async saveUniDepartment(input: Pick<UniDepartment, "appId" | "facultyId" | "name" | "code"> & { id: number | null }, now: Date): Promise<UniDepartment | null> {
    const t = schema.uniDepartments;
    const f = schema.uniFaculties;
    const [faculty] = await this.run((db) => db.select({ id: f.id }).from(f).where(and(eq(f.appId, input.appId), eq(f.id, input.facultyId))).limit(1));
    if (!faculty) return null;
    const fields = { facultyId: input.facultyId, name: input.name, code: input.code };
    if (input.id === null) {
      const values = { appId: input.appId, ...fields, createdAt: now };
      const [result] = await this.run((db) => db.insert(t).values(values));
      return { id: Number(result.insertId), ...values };
    }
    const id = input.id;
    const [found] = await this.run((db) => db.select().from(t).where(and(eq(t.appId, input.appId), eq(t.id, id))).limit(1));
    if (!found) return null;
    await this.run((db) => db.update(t).set(fields).where(eq(t.id, id)));
    return { ...found, ...fields };
  }

  async deleteUniDepartment(appId: string, id: number): Promise<void> {
    // Its programs go and its courses stay without a department, by the foreign keys.
    const t = schema.uniDepartments;
    await this.run((db) => db.delete(t).where(and(eq(t.appId, appId), eq(t.id, id))));
  }

  async listUniPrograms(appId: string): Promise<UniProgram[]> {
    const t = schema.uniPrograms;
    return this.run((db) => db.select().from(t).where(eq(t.appId, appId)).orderBy(asc(t.name), asc(t.id)));
  }

  async saveUniProgram(input: Omit<UniProgram, "id" | "createdAt" | "updatedAt"> & { id: number | null }, now: Date): Promise<UniProgram | null> {
    const t = schema.uniPrograms;
    const d = schema.uniDepartments;
    const [department] = await this.run((db) => db.select({ id: d.id }).from(d).where(and(eq(d.appId, input.appId), eq(d.id, input.departmentId))).limit(1));
    if (!department) return null;
    const { id, ...fields } = input;
    if (id === null) {
      const values = { ...fields, createdAt: now, updatedAt: now };
      const [result] = await this.run((db) => db.insert(t).values(values));
      return { id: Number(result.insertId), ...values };
    }
    const [found] = await this.run((db) => db.select().from(t).where(and(eq(t.appId, input.appId), eq(t.id, id))).limit(1));
    if (!found) return null;
    await this.run((db) => db.update(t).set({ ...fields, updatedAt: now }).where(eq(t.id, id)));
    return { ...found, ...fields, updatedAt: now };
  }

  async deleteUniProgram(appId: string, id: number): Promise<void> {
    const t = schema.uniPrograms;
    await this.run((db) => db.delete(t).where(and(eq(t.appId, appId), eq(t.id, id))));
  }

  async listUniCourses(appId: string): Promise<UniCourse[]> {
    const t = schema.uniCourses;
    return this.run((db) => db.select().from(t).where(eq(t.appId, appId)).orderBy(asc(t.code), asc(t.id)));
  }

  async saveUniCourse(
    input: Omit<UniCourse, "id" | "createdAt" | "updatedAt"> & { id: number | null },
    now: Date,
  ): Promise<{ ok: true; course: UniCourse } | { ok: false; reason: "duplicate" | "not_found" }> {
    const t = schema.uniCourses;
    const { id, ...fields } = input;
    try {
      if (id === null) {
        const values = { ...fields, createdAt: now, updatedAt: now };
        const [result] = await this.run((db) => db.insert(t).values(values));
        return { ok: true, course: { id: Number(result.insertId), ...values } };
      }
      const [found] = await this.run((db) => db.select().from(t).where(and(eq(t.appId, input.appId), eq(t.id, id))).limit(1));
      if (!found) return { ok: false, reason: "not_found" };
      await this.run((db) => db.update(t).set({ ...fields, updatedAt: now }).where(eq(t.id, id)));
      return { ok: true, course: { ...found, ...fields, updatedAt: now } };
    } catch (error) {
      if (errorCode(error) === "ER_DUP_ENTRY") return { ok: false, reason: "duplicate" };
      throw error;
    }
  }

  async deleteUniCourse(appId: string, id: number): Promise<void> {
    // Its sections and their students go by the foreign keys.
    const t = schema.uniCourses;
    await this.run((db) => db.delete(t).where(and(eq(t.appId, appId), eq(t.id, id))));
  }

  async listUniTerms(appId: string): Promise<UniTerm[]> {
    const t = schema.uniTerms;
    return this.run((db) => db.select().from(t).where(eq(t.appId, appId)).orderBy(desc(t.startsOn), desc(t.id)));
  }

  async saveUniTerm(input: Omit<UniTerm, "id" | "createdAt"> & { id: number | null }, now: Date): Promise<UniTerm | null> {
    const t = schema.uniTerms;
    const { id, ...fields } = input;
    if (id === null) {
      const values = { ...fields, createdAt: now };
      const [result] = await this.run((db) => db.insert(t).values(values));
      return { id: Number(result.insertId), ...values };
    }
    const [found] = await this.run((db) => db.select().from(t).where(and(eq(t.appId, input.appId), eq(t.id, id))).limit(1));
    if (!found) return null;
    await this.run((db) => db.update(t).set(fields).where(eq(t.id, id)));
    return { ...found, ...fields };
  }

  async deleteUniTerm(appId: string, id: number): Promise<void> {
    // Its sections, registrations and their students go by the foreign keys.
    const t = schema.uniTerms;
    await this.run((db) => db.delete(t).where(and(eq(t.appId, appId), eq(t.id, id))));
  }

  async listUniSections(appId: string, filter: { termId?: number; courseId?: number; lecturerId?: number; ids?: number[] } = {}): Promise<UniSection[]> {
    const t = schema.uniSections;
    if (filter.ids && filter.ids.length === 0) return [];
    return this.run((db) =>
      db
        .select()
        .from(t)
        .where(
          and(
            eq(t.appId, appId),
            filter.termId !== undefined ? eq(t.termId, filter.termId) : undefined,
            filter.courseId !== undefined ? eq(t.courseId, filter.courseId) : undefined,
            filter.lecturerId !== undefined ? eq(t.lecturerId, filter.lecturerId) : undefined,
            filter.ids ? inArray(t.id, filter.ids) : undefined,
          ),
        )
        .orderBy(asc(t.courseId), asc(t.code), asc(t.id)),
    );
  }

  async getUniSection(appId: string, id: number): Promise<UniSection | null> {
    const t = schema.uniSections;
    const [row] = await this.run((db) => db.select().from(t).where(and(eq(t.appId, appId), eq(t.id, id))).limit(1));
    return row ?? null;
  }

  async saveUniSection(input: Omit<UniSection, "id" | "createdAt" | "updatedAt"> & { id: number | null }, now: Date): Promise<UniSection | null> {
    const t = schema.uniSections;
    const [term] = await this.run((db) => db.select({ id: schema.uniTerms.id }).from(schema.uniTerms).where(and(eq(schema.uniTerms.appId, input.appId), eq(schema.uniTerms.id, input.termId))).limit(1));
    const [course] = await this.run((db) =>
      db.select({ id: schema.uniCourses.id }).from(schema.uniCourses).where(and(eq(schema.uniCourses.appId, input.appId), eq(schema.uniCourses.id, input.courseId))).limit(1),
    );
    if (!term || !course) return null;
    const { id, ...fields } = input;
    if (id === null) {
      const values = { ...fields, createdAt: now, updatedAt: now };
      const [result] = await this.run((db) => db.insert(t).values(values));
      return { id: Number(result.insertId), ...values };
    }
    const [found] = await this.run((db) => db.select().from(t).where(and(eq(t.appId, input.appId), eq(t.id, id))).limit(1));
    if (!found) return null;
    await this.run((db) => db.update(t).set({ ...fields, updatedAt: now }).where(eq(t.id, id)));
    return { ...found, ...fields, updatedAt: now };
  }

  async deleteUniSection(appId: string, id: number): Promise<void> {
    const t = schema.uniSections;
    await this.run((db) => db.delete(t).where(and(eq(t.appId, appId), eq(t.id, id))));
  }

  async listUniStudents(appId: string, filter: { studentIds?: number[]; advisorId?: number; programId?: number } = {}): Promise<UniStudent[]> {
    const t = schema.uniStudents;
    if (filter.studentIds && filter.studentIds.length === 0) return [];
    return this.run((db) =>
      db
        .select()
        .from(t)
        .where(
          and(
            eq(t.appId, appId),
            filter.studentIds ? inArray(t.studentId, filter.studentIds) : undefined,
            filter.advisorId !== undefined ? eq(t.advisorId, filter.advisorId) : undefined,
            filter.programId !== undefined ? eq(t.programId, filter.programId) : undefined,
          ),
        )
        .orderBy(asc(t.studentId)),
    );
  }

  async saveUniStudent(row: UniStudent): Promise<void> {
    const p = schema.schoolPeople;
    const [person] = await this.run((db) => db.select({ id: p.id }).from(p).where(and(eq(p.appId, row.appId), eq(p.id, row.studentId), eq(p.role, "student"))).limit(1));
    if (!person) return;
    const t = schema.uniStudents;
    await this.run((db) =>
      db
        .insert(t)
        .values(row)
        .onDuplicateKeyUpdate({ set: { programId: row.programId, advisorId: row.advisorId, startYear: row.startYear, updatedAt: row.updatedAt } }),
    );
  }

  async listUniRegistrations(appId: string, filter: { termId?: number; studentId?: number; studentIds?: number[]; status?: UniRegistrationStatus }): Promise<UniRegistration[]> {
    const t = schema.uniRegistrations;
    if (filter.studentIds && filter.studentIds.length === 0) return [];
    return this.run((db) =>
      db
        .select()
        .from(t)
        .where(
          and(
            eq(t.appId, appId),
            filter.termId !== undefined ? eq(t.termId, filter.termId) : undefined,
            filter.studentId !== undefined ? eq(t.studentId, filter.studentId) : undefined,
            filter.studentIds ? inArray(t.studentId, filter.studentIds) : undefined,
            filter.status !== undefined ? eq(t.status, filter.status) : undefined,
          ),
        )
        .orderBy(asc(t.submittedAt), asc(t.studentId)),
    );
  }

  async saveUniRegistration(row: UniRegistration): Promise<void> {
    const [term] = await this.run((db) => db.select({ id: schema.uniTerms.id }).from(schema.uniTerms).where(and(eq(schema.uniTerms.appId, row.appId), eq(schema.uniTerms.id, row.termId))).limit(1));
    const [person] = await this.run((db) =>
      db.select({ id: schema.schoolPeople.id }).from(schema.schoolPeople).where(and(eq(schema.schoolPeople.appId, row.appId), eq(schema.schoolPeople.id, row.studentId))).limit(1),
    );
    if (!term || !person) return;
    const t = schema.uniRegistrations;
    await this.run((db) =>
      db
        .insert(t)
        .values(row)
        .onDuplicateKeyUpdate({ set: { status: row.status, note: row.note, submittedAt: row.submittedAt, decidedAt: row.decidedAt, decidedBy: row.decidedBy, updatedAt: row.updatedAt } }),
    );
  }

  async listUniEnrolments(appId: string, filter: { termId?: number; sectionId?: number; sectionIds?: number[]; studentId?: number; statuses?: UniEnrolmentStatus[] }): Promise<UniEnrolment[]> {
    const t = schema.uniEnrolments;
    if ((filter.sectionIds && filter.sectionIds.length === 0) || (filter.statuses && filter.statuses.length === 0)) return [];
    return this.run((db) =>
      db
        .select()
        .from(t)
        .where(
          and(
            eq(t.appId, appId),
            filter.termId !== undefined ? eq(t.termId, filter.termId) : undefined,
            filter.sectionId !== undefined ? eq(t.sectionId, filter.sectionId) : undefined,
            filter.sectionIds ? inArray(t.sectionId, filter.sectionIds) : undefined,
            filter.studentId !== undefined ? eq(t.studentId, filter.studentId) : undefined,
            filter.statuses ? inArray(t.status, filter.statuses) : undefined,
          ),
        )
        .orderBy(asc(t.addedAt), asc(t.id)),
    );
  }

  async createUniEnrolment(input: Omit<UniEnrolment, "id">): Promise<UniEnrolment | null> {
    const section = await this.getUniSection(input.appId, input.sectionId);
    const [person] = await this.run((db) =>
      db.select({ id: schema.schoolPeople.id }).from(schema.schoolPeople).where(and(eq(schema.schoolPeople.appId, input.appId), eq(schema.schoolPeople.id, input.studentId))).limit(1),
    );
    if (!section || !person) return null;
    try {
      const [result] = await this.run((db) => db.insert(schema.uniEnrolments).values(input));
      return { id: Number(result.insertId), ...input };
    } catch (error) {
      if (errorCode(error) === "ER_DUP_ENTRY") return null;
      throw error;
    }
  }

  async updateUniEnrolment(
    appId: string,
    id: number,
    patch: Partial<Pick<UniEnrolment, "status" | "addedBy" | "addedAt" | "droppedAt" | "grade" | "mark" | "gradedAt">>,
    now: Date,
  ): Promise<boolean> {
    const t = schema.uniEnrolments;
    const [result] = await this.run((db) => db.update(t).set({ ...patch, updatedAt: now }).where(and(eq(t.appId, appId), eq(t.id, id))));
    return result.affectedRows === 1;
  }

  async listUniAttendance(appId: string, filter: { sectionId?: number; studentId?: number; from?: string; to?: string }): Promise<UniAttendance[]> {
    const t = schema.uniAttendance;
    return this.run((db) =>
      db
        .select()
        .from(t)
        .where(
          and(
            eq(t.appId, appId),
            filter.sectionId !== undefined ? eq(t.sectionId, filter.sectionId) : undefined,
            filter.studentId !== undefined ? eq(t.studentId, filter.studentId) : undefined,
            filter.from !== undefined ? gte(t.date, filter.from) : undefined,
            filter.to !== undefined ? lte(t.date, filter.to) : undefined,
          ),
        )
        .orderBy(asc(t.date), asc(t.studentId)),
    );
  }

  async saveUniAttendance(rows: UniAttendance[]): Promise<void> {
    if (rows.length === 0) return;
    const t = schema.uniAttendance;
    await this.run((db) =>
      db
        .insert(t)
        .values(rows)
        .onDuplicateKeyUpdate({ set: { status: sql`values(${t.status})`, note: sql`values(${t.note})`, takenBy: sql`values(${t.takenBy})`, updatedAt: sql`values(${t.updatedAt})` } }),
    );
  }

  // 114 Email campaigns

  async listMailCampaigns(filter: { archived?: boolean } = {}): Promise<MailCampaign[]> {
    const t = schema.mailCampaigns;
    const rows = await this.run((db) => db.select().from(t).where(eq(t.archived, Boolean(filter.archived))).orderBy(desc(t.createdAt)));
    return rows;
  }

  async getMailCampaign(id: string): Promise<MailCampaign | null> {
    const t = schema.mailCampaigns;
    const rows = await this.run((db) => db.select().from(t).where(eq(t.id, id)).limit(1));
    return rows[0] ?? null;
  }

  async saveMailCampaign(campaign: MailCampaign): Promise<void> {
    // Everything but the id changes on a save.
    const { id: _id, ...rest } = campaign;
    void _id;
    await this.run((db) => db.insert(schema.mailCampaigns).values(campaign).onDuplicateKeyUpdate({ set: rest }));
  }

  async setMailCampaignStatus(
    id: string,
    from: MailCampaignStatus[],
    patch: Partial<Pick<MailCampaign, "startedAt" | "finishedAt" | "recipients" | "scheduledAt" | "timeZone" | "updatedAt">> & { status: MailCampaignStatus },
  ): Promise<boolean> {
    if (from.length === 0) return false;
    const t = schema.mailCampaigns;
    const [result] = await this.run((db) => db.update(t).set(patch).where(and(eq(t.id, id), inArray(t.status, from))));
    return result.affectedRows === 1;
  }

  async deleteMailCampaign(id: string): Promise<void> {
    // Its recipients and events go with it (foreign keys).
    await this.run((db) => db.delete(schema.mailCampaigns).where(eq(schema.mailCampaigns.id, id)));
  }

  async listMailSegments(): Promise<MailSegment[]> {
    return this.run((db) => db.select().from(schema.mailSegments).orderBy(asc(schema.mailSegments.name)));
  }

  async saveMailSegment(segment: MailSegment): Promise<void> {
    const { id, ...rest } = segment;
    void id;
    await this.run((db) => db.insert(schema.mailSegments).values(segment).onDuplicateKeyUpdate({ set: rest }));
  }

  async deleteMailSegment(id: string): Promise<void> {
    await this.run((db) => db.delete(schema.mailSegments).where(eq(schema.mailSegments.id, id)));
  }

  async listMailTemplates(): Promise<MailTemplate[]> {
    return this.run((db) => db.select().from(schema.mailTemplates).orderBy(desc(schema.mailTemplates.updatedAt)));
  }

  async getMailTemplate(id: string): Promise<MailTemplate | null> {
    const rows = await this.run((db) => db.select().from(schema.mailTemplates).where(eq(schema.mailTemplates.id, id)).limit(1));
    return rows[0] ?? null;
  }

  async saveMailTemplate(template: MailTemplate): Promise<void> {
    const { id, ...rest } = template;
    void id;
    await this.run((db) => db.insert(schema.mailTemplates).values(template).onDuplicateKeyUpdate({ set: rest }));
  }

  async deleteMailTemplate(id: string): Promise<void> {
    await this.run((db) => db.delete(schema.mailTemplates).where(eq(schema.mailTemplates.id, id)));
  }

  async addMailRecipients(rows: Omit<MailRecipient, "id">[]): Promise<number> {
    let added = 0;
    for (let i = 0; i < rows.length; i += 500) {
      const batch = rows.slice(i, i + 500);
      // INSERT IGNORE: an address the campaign lists already stays as it is (the unique key).
      const [result] = await this.run((db) => db.insert(schema.mailRecipients).ignore().values(batch));
      added += result.affectedRows;
    }
    return added;
  }

  async getMailRecipient(id: number): Promise<MailRecipient | null> {
    const rows = await this.run((db) => db.select().from(schema.mailRecipients).where(eq(schema.mailRecipients.id, id)).limit(1));
    return rows[0] ?? null;
  }

  async listMailRecipients(campaignId: string, filter: { status?: MailRecipientStatus; query?: string; offset: number; limit: number }): Promise<{ items: MailRecipient[]; total: number }> {
    const t = schema.mailRecipients;
    const query = filter.query?.trim().toLowerCase();
    const pattern = query ? `%${query.replace(/[\\%_]/g, (c) => `\\${c}`)}%` : null;
    const where = and(eq(t.campaignId, campaignId), filter.status ? eq(t.status, filter.status) : undefined, pattern ? or(like(t.email, pattern), like(t.name, pattern)) : undefined);
    const [items, total] = await Promise.all([
      this.run((db) => db.select().from(t).where(where).orderBy(asc(t.id)).limit(filter.limit).offset(filter.offset)),
      this.run((db) => db.select({ n: count() }).from(t).where(where)),
    ]);
    return { items, total: total[0]?.n ?? 0 };
  }

  async countMailRecipients(campaignId: string): Promise<Record<MailRecipientStatus, number>> {
    const t = schema.mailRecipients;
    const rows = await this.run((db) => db.select({ status: t.status, n: count() }).from(t).where(eq(t.campaignId, campaignId)).groupBy(t.status));
    const counts: Record<MailRecipientStatus, number> = { queued: 0, sending: 0, sent: 0, failed: 0, skipped: 0 };
    for (const row of rows) if (row.status in counts) counts[row.status] = Number(row.n);
    return counts;
  }

  async claimMailRecipients(campaignId: string, claim: string, limit: number, now: Date, leaseUntil: Date): Promise<MailRecipient[]> {
    if (limit <= 0) return [];
    const t = schema.mailRecipients;
    const due = and(eq(t.campaignId, campaignId), eq(t.status, "queued"), or(isNull(t.nextAttemptAt), lte(t.nextAttemptAt, now)));
    const candidates = await this.run((db) => db.select({ id: t.id }).from(t).where(due).orderBy(asc(t.id)).limit(limit));
    if (candidates.length === 0) return [];
    // Only rows still queued are taken: a run at the same time takes the others.
    await this.run((db) =>
      db
        .update(t)
        .set({ status: "sending", claim, leaseUntil })
        .where(and(due, inArray(t.id, candidates.map((c) => c.id)))),
    );
    return this.run((db) => db.select().from(t).where(and(eq(t.campaignId, campaignId), eq(t.claim, claim), eq(t.status, "sending"))).orderBy(asc(t.id)));
  }

  async finishMailRecipient(id: number, claim: string, patch: Pick<MailRecipient, "status" | "error" | "nextAttemptAt" | "sentAt" | "attempts">): Promise<boolean> {
    const t = schema.mailRecipients;
    const [result] = await this.run((db) =>
      db
        .update(t)
        .set({ ...patch, error: patch.error?.slice(0, 300) ?? null, claim: null, leaseUntil: null })
        .where(and(eq(t.id, id), eq(t.status, "sending"), eq(t.claim, claim))),
    );
    return result.affectedRows === 1;
  }

  async expireMailRecipientClaims(campaignId: string, now: Date): Promise<number> {
    const t = schema.mailRecipients;
    const [result] = await this.run((db) =>
      db
        .update(t)
        .set({ status: "failed", error: "interrupted", claim: null, leaseUntil: null, nextAttemptAt: null })
        .where(and(eq(t.campaignId, campaignId), eq(t.status, "sending"), lte(t.leaseUntil, now))),
    );
    return result.affectedRows;
  }

  async countMailSentSince(campaignId: string, since: Date): Promise<number> {
    const t = schema.mailRecipients;
    const rows = await this.run((db) => db.select({ n: count() }).from(t).where(and(eq(t.campaignId, campaignId), gte(t.sentAt, since))));
    return Number(rows[0]?.n ?? 0);
  }

  async skipMailRecipients(campaignId: string, statuses: MailRecipientStatus[], reason: string): Promise<number> {
    if (statuses.length === 0) return 0;
    const t = schema.mailRecipients;
    const [result] = await this.run((db) =>
      db
        .update(t)
        .set({ status: "skipped", error: reason.slice(0, 300), claim: null, leaseUntil: null, nextAttemptAt: null })
        .where(and(eq(t.campaignId, campaignId), inArray(t.status, statuses))),
    );
    return result.affectedRows;
  }

  async addMailEvent(event: MailEvent): Promise<void> {
    try {
      await this.run((db) => db.insert(schema.mailEvents).values({ ...event, url: event.url?.slice(0, 1024) ?? null }));
    } catch (error) {
      // A campaign deleted meanwhile: nothing to count it on.
      if (errorCode(error) === "ER_NO_REFERENCED_ROW_2" || errorCode(error) === "ER_NO_REFERENCED_ROW") return;
      throw error;
    }
  }

  async mailEventStats(campaignId: string): Promise<MailEventStats> {
    const t = schema.mailEvents;
    const [kinds, links] = await Promise.all([
      this.run((db) =>
        db
          .select({ kind: t.kind, n: count(), people: sql<number>`count(distinct ${t.email})` })
          .from(t)
          .where(eq(t.campaignId, campaignId))
          .groupBy(t.kind),
      ),
      this.run((db) =>
        db
          .select({ url: t.url, n: count(), people: sql<number>`count(distinct ${t.email})` })
          .from(t)
          .where(and(eq(t.campaignId, campaignId), eq(t.kind, "click"), isNotNull(t.url)))
          .groupBy(t.url),
      ),
    ]);
    const of = (kind: string) => kinds.find((k) => k.kind === kind);
    return {
      opens: Number(of("open")?.n ?? 0),
      uniqueOpens: Number(of("open")?.people ?? 0),
      clicks: Number(of("click")?.n ?? 0),
      uniqueClicks: Number(of("click")?.people ?? 0),
      unsubscribes: Number(of("unsubscribe")?.people ?? 0),
      bounces: Number(of("bounce")?.people ?? 0),
      complaints: Number(of("complaint")?.people ?? 0),
      links: links
        .map((l) => ({ url: l.url ?? "", clicks: Number(l.n), unique: Number(l.people) }))
        .sort((a, b) => b.clicks - a.clicks || a.url.localeCompare(b.url)),
    };
  }

  async listMailSuppressed(emails: string[]): Promise<string[]> {
    const wanted = [...new Set(emails.map((e) => e.toLowerCase()))];
    const found: string[] = [];
    for (let i = 0; i < wanted.length; i += 1000) {
      const batch = wanted.slice(i, i + 1000);
      const rows = await this.run((db) => db.select({ email: schema.mailSuppressions.email }).from(schema.mailSuppressions).where(inArray(schema.mailSuppressions.email, batch)));
      found.push(...rows.map((r) => r.email.toLowerCase()));
    }
    return found;
  }

  async getMailSuppression(email: string): Promise<MailSuppression | null> {
    const rows = await this.run((db) => db.select().from(schema.mailSuppressions).where(eq(schema.mailSuppressions.email, email.toLowerCase())).limit(1));
    return rows[0] ?? null;
  }

  async suppressMail(suppression: MailSuppression): Promise<void> {
    await this.run((db) => db.insert(schema.mailSuppressions).ignore().values({ ...suppression, email: suppression.email.toLowerCase() }));
  }

  async unsuppressMail(email: string): Promise<void> {
    await this.run((db) => db.delete(schema.mailSuppressions).where(eq(schema.mailSuppressions.email, email.toLowerCase())));
  }

  async listMailSuppressions(filter: { query?: string; offset: number; limit: number }): Promise<{ items: MailSuppression[]; total: number }> {
    const t = schema.mailSuppressions;
    const query = filter.query?.trim().toLowerCase();
    const where = query ? like(t.email, `%${query.replace(/[\\%_]/g, (c) => `\\${c}`)}%`) : undefined;
    const [items, total] = await Promise.all([
      this.run((db) => db.select().from(t).where(where).orderBy(desc(t.createdAt)).limit(filter.limit).offset(filter.offset)),
      this.run((db) => db.select({ n: count() }).from(t).where(where)),
    ]);
    return { items, total: Number(total[0]?.n ?? 0) };
  }
  async addMailRun(run: Omit<MailRun, "id">): Promise<void> {
    try {
      await this.run((db) => db.insert(schema.mailRuns).values(run));
    } catch (error) {
      // A campaign deleted meanwhile.
      if (errorCode(error) === "ER_NO_REFERENCED_ROW_2" || errorCode(error) === "ER_NO_REFERENCED_ROW") return;
      throw error;
    }
  }

  async listMailRuns(campaignId: string, limit: number): Promise<MailRun[]> {
    const t = schema.mailRuns;
    return this.run((db) => db.select().from(t).where(eq(t.campaignId, campaignId)).orderBy(desc(t.startedAt), desc(t.id)).limit(limit));
  }

  async pruneMailHistory(before: Date): Promise<{ events: number; recipients: number; runs: number }> {
    const c = schema.mailCampaigns;
    const old = (await this.run((db) => db.select({ id: c.id }).from(c).where(lt(c.finishedAt, before)))).map((r) => r.id);
    const [events] = await this.run((db) => db.delete(schema.mailEvents).where(lt(schema.mailEvents.at, before)));
    let recipients = 0;
    let runs = 0;
    for (let i = 0; i < old.length; i += 200) {
      const batch = old.slice(i, i + 200);
      const [r] = await this.run((db) => db.delete(schema.mailRecipients).where(inArray(schema.mailRecipients.campaignId, batch)));
      const [u] = await this.run((db) => db.delete(schema.mailRuns).where(inArray(schema.mailRuns.campaignId, batch)));
      recipients += r.affectedRows;
      runs += u.affectedRows;
    }
    return { events: events.affectedRows, recipients, runs };
  }

  async listMailContacts(filter: { query?: string; tag?: string; offset: number; limit: number }): Promise<{ items: MailContact[]; total: number }> {
    const t = schema.mailContacts;
    const escape = (value: string) => value.replace(/[\\%_]/g, (c) => `\\${c}`);
    const query = filter.query?.trim().toLowerCase();
    const pattern = query ? `%${escape(query)}%` : null;
    // Tags are lower-case words without quotes, kept as a JSON list: '"tag"' matches the whole tag.
    const tag = filter.tag ? `%${escape(JSON.stringify(filter.tag))}%` : null;
    const where = and(pattern ? or(like(t.email, pattern), like(t.name, pattern), like(t.company, pattern)) : undefined, tag ? like(t.tags, tag) : undefined);
    const [items, total] = await Promise.all([
      this.run((db) => db.select().from(t).where(where).orderBy(desc(t.addedAt), asc(t.email)).limit(filter.limit).offset(filter.offset)),
      this.run((db) => db.select({ n: count() }).from(t).where(where)),
    ]);
    return { items, total: Number(total[0]?.n ?? 0) };
  }

  async allMailContacts(): Promise<MailContact[]> {
    const t = schema.mailContacts;
    return this.run((db) => db.select().from(t).orderBy(desc(t.addedAt), asc(t.email)));
  }

  async getMailContact(id: string): Promise<MailContact | null> {
    const rows = await this.run((db) => db.select().from(schema.mailContacts).where(eq(schema.mailContacts.id, id)).limit(1));
    return rows[0] ?? null;
  }

  async findMailContacts(emails: string[]): Promise<MailContact[]> {
    const t = schema.mailContacts;
    const wanted = [...new Set(emails.map((e) => e.toLowerCase()))];
    const found: MailContact[] = [];
    for (let i = 0; i < wanted.length; i += 1000) {
      const batch = wanted.slice(i, i + 1000);
      found.push(...(await this.run((db) => db.select().from(t).where(inArray(t.email, batch)))));
    }
    return found;
  }

  async addMailContacts(contacts: MailContact[]): Promise<number> {
    let added = 0;
    const rows = contacts.map((c) => ({ ...c, email: c.email.toLowerCase() }));
    for (let i = 0; i < rows.length; i += 500) {
      const batch = rows.slice(i, i + 500);
      // INSERT IGNORE: an address that's a contact already stays as it is (the unique key).
      const [result] = await this.run((db) => db.insert(schema.mailContacts).ignore().values(batch));
      added += result.affectedRows;
    }
    return added;
  }

  async updateMailContact(id: string, patch: Partial<Pick<MailContact, "email" | "name" | "company" | "lang" | "country" | "tags" | "source" | "sourceNote" | "updatedAt">>): Promise<"ok" | "missing" | "duplicate"> {
    const t = schema.mailContacts;
    const existing = await this.getMailContact(id);
    if (!existing) return "missing";
    if (Object.keys(patch).length === 0) return "ok";
    try {
      await this.run((db) => db.update(t).set(patch.email ? { ...patch, email: patch.email.toLowerCase() } : patch).where(eq(t.id, id)));
      return "ok";
    } catch (error) {
      if (errorCode(error) === "ER_DUP_ENTRY") return "duplicate";
      throw error;
    }
  }

  async deleteMailContact(id: string): Promise<boolean> {
    const [result] = await this.run((db) => db.delete(schema.mailContacts).where(eq(schema.mailContacts.id, id)));
    return result.affectedRows > 0;
  }

  async listMailContactTags(): Promise<{ tag: string; count: number }[]> {
    const rows = await this.run((db) => db.select({ tags: schema.mailContacts.tags }).from(schema.mailContacts));
    const counts = new Map<string, number>();
    for (const row of rows) for (const tag of row.tags) counts.set(tag, (counts.get(tag) ?? 0) + 1);
    return [...counts].map(([tag, n]) => ({ tag, count: n })).sort((a, b) => a.tag.localeCompare(b.tag));
  }

  async setMailContactUnsubscribed(email: string, at: Date | null): Promise<void> {
    const t = schema.mailContacts;
    await this.run((db) => db.update(t).set({ unsubscribedAt: at }).where(eq(t.email, email.toLowerCase())));
  }

  async listAccountEmails(emails: string[]): Promise<string[]> {
    const wanted = [...new Set(emails.map((e) => e.toLowerCase()))];
    const found: string[] = [];
    for (let i = 0; i < wanted.length; i += 1000) {
      const batch = wanted.slice(i, i + 1000);
      const rows = await this.run((db) => db.select({ email: schema.users.email }).from(schema.users).where(inArray(schema.users.email, batch)));
      found.push(...rows.map((r) => r.email.toLowerCase()));
    }
    return [...new Set(found)];
  }

  // The app-builder bot
  async listBotPhrases(): Promise<BotPhrase[]> {
    const t = schema.botPhrases;
    return this.run((db) => db.select().from(t).orderBy(asc(t.createdAt), asc(t.id)));
  }

  async saveBotPhrase(phrase: BotPhrase): Promise<void> {
    const { id, ...rest } = phrase;
    void id;
    await this.run((db) => db.insert(schema.botPhrases).values(phrase).onDuplicateKeyUpdate({ set: rest }));
  }

  async deleteBotPhrase(id: string): Promise<boolean> {
    const [result] = await this.run((db) => db.delete(schema.botPhrases).where(eq(schema.botPhrases.id, id)));
    return result.affectedRows > 0;
  }

  async addBotUnmatched(row: Omit<BotUnmatched, "id">): Promise<number> {
    const [result] = await this.run((db) => db.insert(schema.botUnmatched).values(row));
    return Number(result.insertId);
  }

  async getBotUnmatched(id: number): Promise<BotUnmatched | null> {
    const [row] = await this.run((db) => db.select().from(schema.botUnmatched).where(eq(schema.botUnmatched.id, id)).limit(1));
    return row ?? null;
  }

  async setBotUnmatchedChoice(id: number, intent: string): Promise<boolean> {
    const t = schema.botUnmatched;
    const [result] = await this.run((db) => db.update(t).set({ chosenIntent: intent }).where(and(eq(t.id, id), eq(t.status, "open"), isNull(t.chosenIntent))));
    return result.affectedRows === 1;
  }

  async listBotUnmatched(filter: { status?: BotUnmatchedStatus; step?: MatchedStep; offset: number; limit: number }): Promise<{ items: BotUnmatched[]; total: number }> {
    const t = schema.botUnmatched;
    const where = and(filter.status ? eq(t.status, filter.status) : undefined, filter.step ? eq(t.step, filter.step) : undefined);
    const [items, total] = await Promise.all([
      this.run((db) => db.select().from(t).where(where).orderBy(desc(t.createdAt), desc(t.id)).limit(filter.limit).offset(filter.offset)),
      this.run((db) => db.select({ n: count() }).from(t).where(where)),
    ]);
    return { items, total: Number(total[0]?.n ?? 0) };
  }

  async resolveBotUnmatched(input: { step: MatchedStep; normalized: string; status: Exclude<BotUnmatchedStatus, "open">; mappedIntent: string | null; resolvedBy: string; resolvedAt: Date }): Promise<number> {
    const t = schema.botUnmatched;
    const [result] = await this.run((db) =>
      db
        .update(t)
        .set({ status: input.status, mappedIntent: input.mappedIntent, resolvedBy: input.resolvedBy, resolvedAt: input.resolvedAt })
        .where(and(eq(t.status, "open"), eq(t.step, input.step), eq(t.normalized, input.normalized))),
    );
    return result.affectedRows;
  }

  async deleteBotUnmatchedBefore(before: Date): Promise<number> {
    const [result] = await this.run((db) => db.delete(schema.botUnmatched).where(lt(schema.botUnmatched.createdAt, before)));
    return result.affectedRows;
  }

  // The website's live activity card
  async listLiveActivityEntries(): Promise<LiveActivityEntry[]> {
    const t = schema.liveActivityEntries;
    return this.run((db) => db.select().from(t).orderBy(desc(t.agreedAt), desc(t.createdAt), asc(t.id)));
  }

  async getLiveActivityEntry(id: string): Promise<LiveActivityEntry | null> {
    const [row] = await this.run((db) => db.select().from(schema.liveActivityEntries).where(eq(schema.liveActivityEntries.id, id)).limit(1));
    return row ?? null;
  }

  async saveLiveActivityEntry(entry: LiveActivityEntry): Promise<void> {
    const { id, ...rest } = entry;
    void id;
    await this.run((db) => db.insert(schema.liveActivityEntries).values(entry).onDuplicateKeyUpdate({ set: rest }));
  }

  async deleteLiveActivityEntry(id: string): Promise<boolean> {
    const [result] = await this.run((db) => db.delete(schema.liveActivityEntries).where(eq(schema.liveActivityEntries.id, id)));
    return result.affectedRows > 0;
  }

  async addDemoVisit(visit: Omit<DemoVisit, "id">): Promise<number> {
    const [result] = await this.run((db) => db.insert(schema.demoVisits).values(visit));
    return Number(result.insertId);
  }

  async listDemoVisitsSince(since: Date, limit: number): Promise<DemoVisit[]> {
    const t = schema.demoVisits;
    return this.run((db) => db.select().from(t).where(gte(t.at, since)).orderBy(desc(t.at), desc(t.id)).limit(limit));
  }

  async deleteDemoVisitsBefore(before: Date): Promise<number> {
    const [result] = await this.run((db) => db.delete(schema.demoVisits).where(lt(schema.demoVisits.at, before)));
    return result.affectedRows;
  }

  // Customer reviews on the home page
  async listSiteReviews(): Promise<SiteReview[]> {
    const t = schema.siteReviews;
    return this.run((db) => db.select().from(t).orderBy(asc(t.position), asc(t.createdAt), asc(t.id)));
  }

  async getSiteReview(id: string): Promise<SiteReview | null> {
    const [row] = await this.run((db) => db.select().from(schema.siteReviews).where(eq(schema.siteReviews.id, id)).limit(1));
    return row ?? null;
  }

  async saveSiteReview(review: SiteReview): Promise<void> {
    const { id, ...rest } = review;
    void id;
    await this.run((db) => db.insert(schema.siteReviews).values(review).onDuplicateKeyUpdate({ set: rest }));
  }

  async deleteSiteReview(id: string): Promise<boolean> {
    const [result] = await this.run((db) => db.delete(schema.siteReviews).where(eq(schema.siteReviews.id, id)));
    return result.affectedRows > 0;
  }

  // 125 Prime's smart alerts, and VIP's account managers

  async getPrimeAlerts(userId: string, appId: string): Promise<PrimeAlerts | null> {
    const t = schema.primeAlerts;
    const [row] = await this.run((db) => db.select().from(t).where(and(eq(t.userId, userId), eq(t.appId, appId))).limit(1));
    return row ? { ...row, alerts: row.alerts as PrimeAlertSetting[] } : null;
  }

  async savePrimeAlerts(alerts: PrimeAlerts): Promise<void> {
    const { userId, appId, ...rest } = alerts;
    void userId;
    void appId;
    await this.run((db) => db.insert(schema.primeAlerts).values(alerts).onDuplicateKeyUpdate({ set: rest }));
  }

  async listPrimeAlerts(): Promise<PrimeAlerts[]> {
    const rows = await this.run((db) => db.select().from(schema.primeAlerts));
    return rows.map((row) => ({ ...row, alerts: row.alerts as PrimeAlertSetting[] })).filter((a) => a.briefOn || a.alerts.some((x) => x.on));
  }

  async getPrimeGift(appId: string): Promise<PrimeGift | null> {
    const [row] = await this.run((db) => db.select().from(schema.primeGifts).where(eq(schema.primeGifts.appId, appId)).limit(1));
    return row ?? null;
  }

  async listPrimeGifts(clientId: string): Promise<PrimeGift[]> {
    return this.run((db) => db.select().from(schema.primeGifts).where(eq(schema.primeGifts.clientId, clientId)));
  }

  async savePrimeGift(gift: PrimeGift): Promise<void> {
    const { appId, createdAt, ...rest } = gift;
    void appId;
    void createdAt;
    await this.run((db) => db.insert(schema.primeGifts).values(gift).onDuplicateKeyUpdate({ set: rest }));
  }

  async deletePrimeGift(appId: string): Promise<boolean> {
    const [result] = await this.run((db) => db.delete(schema.primeGifts).where(eq(schema.primeGifts.appId, appId)));
    return result.affectedRows > 0;
  }

  async claimPrimeSend(key: string, now: Date): Promise<boolean> {
    // The key is the primary key: of two runs at once, one inserts it.
    const [result] = await this.run((db) => db.insert(schema.primeSends).ignore().values({ key: key.slice(0, 191), sentAt: now }));
    return result.affectedRows === 1;
  }

  async deletePrimeSendsBefore(before: Date): Promise<number> {
    const [result] = await this.run((db) => db.delete(schema.primeSends).where(lt(schema.primeSends.sentAt, before)));
    return result.affectedRows;
  }

  async getStaffProfile(userId: string): Promise<StaffProfile | null> {
    const [row] = await this.run((db) => db.select().from(schema.staffProfiles).where(eq(schema.staffProfiles.userId, userId)).limit(1));
    return row ? { ...row, hours: (row.hours as StaffHours | null) ?? null } : null;
  }

  async listStaffProfiles(): Promise<StaffProfile[]> {
    const rows = await this.run((db) => db.select().from(schema.staffProfiles));
    return rows.map((row) => ({ ...row, hours: (row.hours as StaffHours | null) ?? null }));
  }

  async saveStaffProfile(profile: StaffProfile): Promise<void> {
    const { userId, ...rest } = profile;
    void userId;
    await this.run((db) => db.insert(schema.staffProfiles).values(profile).onDuplicateKeyUpdate({ set: rest }));
  }

  async createAccountManagerCall(input: AccountManagerCallInput): Promise<AccountManagerCall | null> {
    try {
      // `slot` is unique while the call holds its time: two people asking for the same time at once make one call.
      const [result] = await this.run((db) => db.insert(schema.accountManagerCalls).values({ ...input, slot: callSlot(input) }));
      return { ...input, id: Number(result.insertId) };
    } catch (error) {
      if (errorCode(error) === "ER_DUP_ENTRY") return null;
      throw error;
    }
  }

  async getAccountManagerCall(id: number): Promise<AccountManagerCall | null> {
    const [row] = await this.run((db) => db.select().from(schema.accountManagerCalls).where(eq(schema.accountManagerCalls.id, id)).limit(1));
    return row ? managerCallOf(row) : null;
  }

  async listAccountManagerCalls(filter: { clientId?: string; managerId?: string; statuses?: AccountManagerCallStatus[]; fromDate?: string; limit?: number }): Promise<AccountManagerCall[]> {
    const t = schema.accountManagerCalls;
    if (filter.statuses && filter.statuses.length === 0) return [];
    const rows = await this.run((db) =>
      db
        .select()
        .from(t)
        .where(
          and(
            filter.clientId ? eq(t.clientId, filter.clientId) : undefined,
            filter.managerId ? eq(t.managerId, filter.managerId) : undefined,
            filter.statuses ? inArray(t.status, filter.statuses) : undefined,
            filter.fromDate ? gte(t.date, filter.fromDate) : undefined,
          ),
        )
        .orderBy(asc(t.date), asc(t.time), asc(t.id))
        .limit(filter.limit ?? 500),
    );
    return rows.map(managerCallOf);
  }

  async updateAccountManagerCall(id: number, patch: AccountManagerCallPatch): Promise<boolean> {
    const current = await this.getAccountManagerCall(id);
    if (!current) return false;
    const next = { ...current, ...patch };
    try {
      const [result] = await this.run((db) => db.update(schema.accountManagerCalls).set({ ...patch, slot: callSlot(next) }).where(eq(schema.accountManagerCalls.id, id)));
      return result.affectedRows > 0;
    } catch (error) {
      if (errorCode(error) === "ER_DUP_ENTRY") return false;
      throw error;
    }
  }

  // ——— 106 Studio Market ———

  private designerRow(row: typeof schema.studioMarketDesigners.$inferSelect): TemplateDesigner {
    const review = row.profileReview;
    return { ...row, status: row.status === "suspended" ? "suspended" : "active", profileReview: review === "pending" || review === "approved" || review === "declined" ? review : "none", links: Array.isArray(row.links) ? row.links : [] };
  }

  // 106.14 Ratings

  async getMarketRating(id: string): Promise<MarketRating | null> {
    const t = schema.studioMarketRatings;
    const [row] = await this.run((db) => db.select().from(t).where(eq(t.id, id)).limit(1));
    return row ?? null;
  }

  async getMarketRatingByBuyer(templateId: string, clientId: string): Promise<MarketRating | null> {
    const t = schema.studioMarketRatings;
    const [row] = await this.run((db) => db.select().from(t).where(and(eq(t.templateId, templateId), eq(t.clientId, clientId))).limit(1));
    return row ?? null;
  }

  async saveMarketRating(rating: MarketRating): Promise<{ rating: MarketRating; created: boolean }> {
    const t = schema.studioMarketRatings;
    // The unique key (template, account) keeps one: a second one changes the first.
    await this.run((db) =>
      db
        .insert(t)
        .values(rating)
        .onDuplicateKeyUpdate({ set: { stars: rating.stars, comment: rating.comment, authorName: rating.authorName, updatedAt: rating.updatedAt } }),
    );
    const saved = (await this.getMarketRatingByBuyer(rating.templateId, rating.clientId))!;
    return { rating: saved, created: saved.id === rating.id };
  }

  async listMarketRatings(filter: { templateIds?: readonly string[]; designerId?: string; withHidden?: boolean; limit?: number }): Promise<MarketRating[]> {
    if (filter.templateIds && !filter.templateIds.length) return [];
    const t = schema.studioMarketRatings;
    const where = and(filter.templateIds ? inArray(t.templateId, [...filter.templateIds]) : undefined, filter.designerId ? eq(t.designerId, filter.designerId) : undefined, filter.withHidden ? undefined : isNull(t.hiddenAt));
    return this.run((db) => {
      const query = db.select().from(t).where(where).orderBy(desc(t.createdAt), desc(t.id));
      return filter.limit ? query.limit(filter.limit) : query;
    });
  }

  async replyToMarketRating(id: string, designerId: string, reply: string | null, now: Date): Promise<boolean> {
    const t = schema.studioMarketRatings;
    const [result] = await this.run((db) => db.update(t).set({ reply, repliedAt: reply === null ? null : now }).where(and(eq(t.id, id), eq(t.designerId, designerId))));
    return result.affectedRows > 0;
  }

  async hideMarketRating(id: string, hidden: { at: Date; by: string; reason: string | null } | null): Promise<boolean> {
    const t = schema.studioMarketRatings;
    const [result] = await this.run((db) => db.update(t).set({ hiddenAt: hidden?.at ?? null, hiddenBy: hidden?.by ?? null, hiddenReason: hidden?.reason ?? null }).where(eq(t.id, id)));
    return result.affectedRows > 0;
  }

  async marketRatingSummaries(templateIds?: readonly string[]): Promise<Record<string, MarketRatingSummary>> {
    if (templateIds && !templateIds.length) return {};
    const t = schema.studioMarketRatings;
    const rows = await this.run((db) =>
      db
        .select({ templateId: t.templateId, count: count(), sum: sql<string>`sum(${t.stars})` })
        .from(t)
        .where(and(isNull(t.hiddenAt), templateIds ? inArray(t.templateId, [...templateIds]) : undefined))
        .groupBy(t.templateId),
    );
    return Object.fromEntries(rows.map((r) => [r.templateId, { count: Number(r.count), sum: Number(r.sum) }]));
  }

  async countDesignerBuyers(designerId: string): Promise<number> {
    const l = schema.studioMarketLicences;
    const m = schema.studioMarketTemplates;
    const [row] = await this.run((db) =>
      db
        .select({ n: sql<string>`count(distinct ${l.clientId})` })
        .from(l)
        .innerJoin(m, eq(m.id, l.templateId))
        .where(eq(m.designerId, designerId)),
    );
    return Number(row?.n ?? 0);
  }

  async getTemplateDesignerByClient(clientId: string): Promise<TemplateDesigner | null> {
    const t = schema.studioMarketDesigners;
    const [row] = await this.run((db) => db.select().from(t).where(eq(t.clientId, clientId)).limit(1));
    return row ? this.designerRow(row) : null;
  }

  async getTemplateDesigner(id: string): Promise<TemplateDesigner | null> {
    const t = schema.studioMarketDesigners;
    const [row] = await this.run((db) => db.select().from(t).where(eq(t.id, id)).limit(1));
    return row ? this.designerRow(row) : null;
  }

  async getTemplateDesignerBySlug(slug: string): Promise<TemplateDesigner | null> {
    const t = schema.studioMarketDesigners;
    const [row] = await this.run((db) => db.select().from(t).where(eq(t.slug, slug.toLowerCase())).limit(1));
    return row ? this.designerRow(row) : null;
  }

  async createTemplateDesigner(designer: TemplateDesigner): Promise<TemplateDesigner | null> {
    try {
      await this.run((db) => db.insert(schema.studioMarketDesigners).values(designer));
      return designer;
    } catch (error) {
      if (errorCode(error) === "ER_DUP_ENTRY") return null;
      throw error;
    }
  }

  async updateTemplateDesigner(id: string, patch: TemplateDesignerPatch, now: Date): Promise<boolean> {
    const t = schema.studioMarketDesigners;
    try {
      const [result] = await this.run((db) => db.update(t).set({ ...patch, updatedAt: now }).where(eq(t.id, id)));
      return result.affectedRows > 0;
    } catch (error) {
      if (errorCode(error) === "ER_DUP_ENTRY") return false;
      throw error;
    }
  }

  async listTemplateDesigners(ids?: readonly string[]): Promise<TemplateDesigner[]> {
    if (ids && !ids.length) return [];
    const t = schema.studioMarketDesigners;
    const rows = await this.run((db) => db.select().from(t).where(ids ? inArray(t.id, [...ids]) : undefined).orderBy(asc(t.createdAt), asc(t.id)));
    return rows.map((r) => this.designerRow(r));
  }

  private templateRow(row: typeof schema.studioMarketTemplates.$inferSelect): MarketTemplate {
    return { ...row, status: row.status as MarketTemplate["status"], afterEnd: row.afterEnd === "restore" ? "restore" : "keep" };
  }

  async createMarketTemplate(template: MarketTemplate): Promise<MarketTemplate | null> {
    try {
      await this.run((db) => db.insert(schema.studioMarketTemplates).values(template));
      return template;
    } catch (error) {
      if (errorCode(error) === "ER_DUP_ENTRY") return null;
      throw error;
    }
  }

  async getMarketTemplate(id: string): Promise<MarketTemplate | null> {
    const t = schema.studioMarketTemplates;
    const [row] = await this.run((db) => db.select().from(t).where(eq(t.id, id)).limit(1));
    return row ? this.templateRow(row) : null;
  }

  async getMarketTemplateBySlug(slug: string): Promise<MarketTemplate | null> {
    const t = schema.studioMarketTemplates;
    const [row] = await this.run((db) => db.select().from(t).where(eq(t.slug, slug)).limit(1));
    return row ? this.templateRow(row) : null;
  }

  async updateMarketTemplate(id: string, patch: MarketTemplatePatch, now: Date): Promise<boolean> {
    const t = schema.studioMarketTemplates;
    try {
      const [result] = await this.run((db) => db.update(t).set({ ...patch, updatedAt: now }).where(eq(t.id, id)));
      return result.affectedRows > 0;
    } catch (error) {
      if (errorCode(error) === "ER_DUP_ENTRY") return false;
      throw error;
    }
  }

  async moveMarketTemplate(id: string, from: MarketTemplateStatus, patch: MarketTemplatePatch & { status: MarketTemplateStatus }, now: Date): Promise<boolean> {
    const t = schema.studioMarketTemplates;
    const [result] = await this.run((db) => db.update(t).set({ ...patch, updatedAt: now }).where(and(eq(t.id, id), eq(t.status, from))));
    return result.affectedRows > 0;
  }

  async listMarketTemplates(filter: { designerId?: string; statuses?: readonly MarketTemplateStatus[]; ids?: readonly string[] }): Promise<MarketTemplate[]> {
    if ((filter.statuses && !filter.statuses.length) || (filter.ids && !filter.ids.length)) return [];
    const t = schema.studioMarketTemplates;
    const where = and(
      filter.designerId ? eq(t.designerId, filter.designerId) : undefined,
      filter.statuses ? inArray(t.status, [...filter.statuses]) : undefined,
      filter.ids ? inArray(t.id, [...filter.ids]) : undefined,
    );
    const rows = await this.run((db) => db.select().from(t).where(where).orderBy(desc(t.updatedAt)));
    return rows.map((r) => this.templateRow(r));
  }

  async deleteMarketTemplate(id: string): Promise<boolean> {
    const t = schema.studioMarketTemplates;
    const [result] = await this.run((db) => db.delete(t).where(and(eq(t.id, id), isNull(t.currentVersionId), ne(t.status, "published"))));
    return result.affectedRows > 0;
  }

  async addMarketTemplateView(id: string): Promise<void> {
    const t = schema.studioMarketTemplates;
    await this.run((db) => db.update(t).set({ views: sql`${t.views} + 1` }).where(eq(t.id, id)));
  }

  async createMarketTemplateVersion(version: MarketTemplateVersion): Promise<void> {
    await this.run((db) => db.insert(schema.studioMarketVersions).values(version));
  }

  async getMarketTemplateVersion(id: string): Promise<MarketTemplateVersion | null> {
    const t = schema.studioMarketVersions;
    const [row] = await this.run((db) => db.select().from(t).where(eq(t.id, id)).limit(1));
    return row ?? null;
  }

  async listMarketTemplateVersions(ids: readonly string[]): Promise<MarketTemplateVersion[]> {
    if (!ids.length) return [];
    const t = schema.studioMarketVersions;
    const rows = await this.run((db) => db.select().from(t).where(inArray(t.id, [...ids])));
    const byId = new Map(rows.map((r) => [r.id, r]));
    return ids.flatMap((id) => (byId.has(id) ? [byId.get(id)!] : []));
  }

  async lastMarketTemplateVersion(templateId: string): Promise<number> {
    const t = schema.studioMarketVersions;
    const [row] = await this.run((db) => db.select({ number: sql<number | null>`max(${t.number})` }).from(t).where(eq(t.templateId, templateId)));
    return Number(row?.number ?? 0);
  }

  async createMarketTemplateReview(review: MarketTemplateReviewInput): Promise<MarketTemplateReview> {
    const [result] = await this.run((db) => db.insert(schema.studioMarketReviews).values(review));
    return { ...review, id: Number(result.insertId) };
  }

  async listMarketTemplateReviews(templateId: string): Promise<MarketTemplateReview[]> {
    const t = schema.studioMarketReviews;
    const rows = await this.run((db) => db.select().from(t).where(eq(t.templateId, templateId)).orderBy(desc(t.createdAt), desc(t.id)));
    return rows.map((r) => ({ ...r, decision: r.decision === "approved" ? "approved" : "changes_requested" }));
  }

  private licenceRow(row: typeof schema.studioMarketLicences.$inferSelect): TemplateLicence {
    return {
      ...row,
      plan: row.plan as TemplateLicence["plan"],
      status: row.status === "ended" ? "ended" : "active",
      afterEnd: row.afterEnd === "keep" || row.afterEnd === "restore" ? row.afterEnd : null,
    };
  }

  async createTemplateLicence(licence: TemplateLicence): Promise<void> {
    await this.run((db) => db.insert(schema.studioMarketLicences).values(licence));
  }

  async getTemplateLicence(id: string): Promise<TemplateLicence | null> {
    const t = schema.studioMarketLicences;
    const [row] = await this.run((db) => db.select().from(t).where(eq(t.id, id)).limit(1));
    return row ? this.licenceRow(row) : null;
  }

  async listTemplateLicences(filter: { clientId?: string; templateId?: string; appId?: string }): Promise<TemplateLicence[]> {
    const t = schema.studioMarketLicences;
    const where = and(filter.clientId ? eq(t.clientId, filter.clientId) : undefined, filter.templateId ? eq(t.templateId, filter.templateId) : undefined, filter.appId ? eq(t.appId, filter.appId) : undefined);
    const rows = await this.run((db) => db.select().from(t).where(where).orderBy(desc(t.createdAt)));
    return rows.map((r) => this.licenceRow(r));
  }

  async updateTemplateLicence(id: string, patch: TemplateLicencePatch, now: Date): Promise<boolean> {
    const t = schema.studioMarketLicences;
    const [result] = await this.run((db) => db.update(t).set({ ...patch, updatedAt: now }).where(eq(t.id, id)));
    return result.affectedRows > 0;
  }

  async moveTemplateLicence(id: string, from: string, to: string, notSince: Date, now: Date): Promise<boolean> {
    const t = schema.studioMarketLicences;
    const [result] = await this.run((db) =>
      db
        .update(t)
        .set({ appId: to, movedAt: now, updatedAt: now })
        .where(and(eq(t.id, id), eq(t.appId, from), or(isNull(t.movedAt), lte(t.movedAt, notSince)))),
    );
    return result.affectedRows > 0;
  }

  async countTemplateLicences(since?: Date): Promise<Record<string, number>> {
    const t = schema.studioMarketLicences;
    const rows = await this.run((db) =>
      db
        .select({ templateId: t.templateId, n: count() })
        .from(t)
        .where(since ? gte(t.createdAt, since) : undefined)
        .groupBy(t.templateId),
    );
    return Object.fromEntries(rows.map((r) => [r.templateId, Number(r.n)]));
  }

  async listTemplateLicencesEndingBy(before: Date): Promise<TemplateLicence[]> {
    const t = schema.studioMarketLicences;
    const rows = await this.run((db) =>
      db
        .select()
        .from(t)
        .where(and(eq(t.status, "active"), isNotNull(t.endsAt), lte(t.endsAt, before)))
        .orderBy(asc(t.endsAt), asc(t.id)),
    );
    return rows.map((r) => this.licenceRow(r));
  }

  async markTemplateLicenceReminder(id: string, which: "early" | "last", endsAt: Date, now: Date): Promise<boolean> {
    const t = schema.studioMarketLicences;
    const field = which === "early" ? t.remindedEarlyFor : t.remindedLastFor;
    const [result] = await this.run((db) =>
      db
        .update(t)
        .set({ ...(which === "early" ? { remindedEarlyFor: endsAt } : { remindedLastFor: endsAt }), updatedAt: now })
        .where(and(eq(t.id, id), eq(t.status, "active"), eq(t.endsAt, endsAt), or(isNull(field), ne(field, endsAt)))),
    );
    return result.affectedRows > 0;
  }

  async endTemplateLicence(id: string, endsAt: Date, now: Date): Promise<boolean> {
    const t = schema.studioMarketLicences;
    const [result] = await this.run((db) =>
      db
        .update(t)
        .set({ status: "ended", endedAt: now, updatedAt: now })
        .where(and(eq(t.id, id), eq(t.status, "active"), eq(t.endsAt, endsAt))),
    );
    return result.affectedRows > 0;
  }

  async extendTemplateLicence(id: string, from: Date | null, patch: Pick<TemplateLicence, "plan" | "endsAt" | "afterEnd">, now: Date): Promise<boolean> {
    const t = schema.studioMarketLicences;
    const [result] = await this.run((db) =>
      db
        .update(t)
        .set({ ...patch, status: "active", endedAt: null, updatedAt: now })
        .where(and(eq(t.id, id), from ? eq(t.endsAt, from) : isNull(t.endsAt))),
    );
    return result.affectedRows > 0;
  }

  async createTemplateLicencePeriod(period: TemplateLicencePeriod): Promise<void> {
    await this.run((db) => db.insert(schema.studioMarketLicencePeriods).values(period).onDuplicateKeyUpdate({ set: { id: sql`id` } }));
  }

  async listTemplateLicencePeriods(licenceId: string): Promise<TemplateLicencePeriod[]> {
    const t = schema.studioMarketLicencePeriods;
    const rows = await this.run((db) => db.select().from(t).where(eq(t.licenceId, licenceId)).orderBy(asc(t.startsAt), asc(t.createdAt)));
    return rows.map((r) => ({ ...r, plan: r.plan as TemplateLicencePeriod["plan"] }));
  }

  private orderRow(row: typeof schema.studioMarketOrders.$inferSelect): TemplateOrder {
    const { discountId, discountKind, discountCode, listCents, discountCents, ...rest } = row;
    return {
      ...rest,
      plan: row.plan as TemplateOrder["plan"],
      kind: row.kind === "renew" ? "renew" : "buy",
      status: row.status === "paid" ? "paid" : row.status === "failed" ? "failed" : "pending",
      // 106.12 The discount it was bought with.
      discount: discountId && discountKind ? { id: discountId, kind: discountKind, code: discountCode, listCents: listCents ?? row.grossCents, offCents: discountCents ?? 0 } : null,
    };
  }

  /** 106.12 An order's columns: its discount in its own. */
  private orderValues({ discount, ...order }: TemplateOrder): typeof schema.studioMarketOrders.$inferInsert {
    return {
      ...order,
      discountId: discount?.id ?? null,
      discountKind: discount?.kind ?? null,
      discountCode: discount?.code ?? null,
      listCents: discount?.listCents ?? null,
      discountCents: discount?.offCents ?? null,
    };
  }

  async createTemplateOrder(order: TemplateOrder): Promise<void> {
    await this.run((db) => db.insert(schema.studioMarketOrders).values(this.orderValues(order)));
  }

  async getTemplateOrder(id: string): Promise<TemplateOrder | null> {
    const t = schema.studioMarketOrders;
    const [row] = await this.run((db) => db.select().from(t).where(eq(t.id, id)).limit(1));
    return row ? this.orderRow(row) : null;
  }

  async getTemplateOrderByToken(tokenHash: string): Promise<TemplateOrder | null> {
    const t = schema.studioMarketOrders;
    const [row] = await this.run((db) => db.select().from(t).where(eq(t.tokenHash, tokenHash)).limit(1));
    return row ? this.orderRow(row) : null;
  }

  async listTemplateOrders(filter: { clientId?: string; designerId?: string; templateId?: string; licenceId?: string; status?: TemplateOrderStatus; undelivered?: boolean; startedAfter?: Date; startedBefore?: Date }): Promise<TemplateOrder[]> {
    const t = schema.studioMarketOrders;
    const where = and(
      filter.clientId ? eq(t.clientId, filter.clientId) : undefined,
      filter.designerId ? eq(t.designerId, filter.designerId) : undefined,
      filter.templateId ? eq(t.templateId, filter.templateId) : undefined,
      filter.licenceId ? eq(t.licenceId, filter.licenceId) : undefined,
      filter.status ? eq(t.status, filter.status) : undefined,
      filter.undelivered ? isNull(t.startsAt) : undefined,
      filter.startedAfter ? gte(t.createdAt, filter.startedAfter) : undefined,
      filter.startedBefore ? lte(t.createdAt, filter.startedBefore) : undefined,
    );
    const rows = await this.run((db) => db.select().from(t).where(where).orderBy(desc(t.createdAt), desc(t.id)));
    return rows.map((r) => this.orderRow(r));
  }

  async payTemplateOrder(id: string, paymentId: string | null, now: Date): Promise<boolean> {
    const t = schema.studioMarketOrders;
    const [result] = await this.run((db) => db.update(t).set({ status: "paid", paymentId: paymentId?.slice(0, 191) ?? null, paidAt: now }).where(and(eq(t.id, id), eq(t.status, "pending"))));
    return result.affectedRows > 0;
  }

  async failTemplateOrder(id: string): Promise<boolean> {
    const t = schema.studioMarketOrders;
    const [result] = await this.run((db) => db.update(t).set({ status: "failed" }).where(and(eq(t.id, id), eq(t.status, "pending"))));
    return result.affectedRows > 0;
  }

  async updateTemplateOrder(id: string, patch: TemplateOrderPatch): Promise<boolean> {
    const t = schema.studioMarketOrders;
    const [result] = await this.run((db) =>
      db
        .update(t)
        .set({ ...patch, ...(patch.applyError ? { applyError: patch.applyError.slice(0, 191) } : {}), ...(patch.providerRef ? { providerRef: patch.providerRef.slice(0, 191) } : {}) })
        .where(eq(t.id, id)),
    );
    return result.affectedRows > 0;
  }

  async markTemplateOrderDelivered(id: string, startsAt: Date, endsAt: Date | null): Promise<boolean> {
    const t = schema.studioMarketOrders;
    const [result] = await this.run((db) => db.update(t).set({ startsAt, endsAt }).where(and(eq(t.id, id), eq(t.status, "paid"), isNull(t.startsAt))));
    return result.affectedRows > 0;
  }

  private applicationRow(row: typeof schema.studioMarketApplications.$inferSelect): TemplateApplication {
    return { ...row, endReason: row.endReason as TemplateApplication["endReason"] };
  }

  async createTemplateApplication(application: TemplateApplication): Promise<void> {
    await this.run((db) => db.insert(schema.studioMarketApplications).values(application));
  }

  async getTemplateApplication(id: string): Promise<TemplateApplication | null> {
    const t = schema.studioMarketApplications;
    const [row] = await this.run((db) => db.select().from(t).where(eq(t.id, id)).limit(1));
    return row ? this.applicationRow(row) : null;
  }

  async listTemplateApplications(filter: { licenceId?: string; appId?: string; open?: boolean }): Promise<TemplateApplication[]> {
    const t = schema.studioMarketApplications;
    const where = and(
      filter.licenceId ? eq(t.licenceId, filter.licenceId) : undefined,
      filter.appId ? eq(t.appId, filter.appId) : undefined,
      filter.open === undefined ? undefined : filter.open ? isNull(t.endedAt) : isNotNull(t.endedAt),
    );
    const rows = await this.run((db) => db.select().from(t).where(where).orderBy(desc(t.appliedAt)));
    return rows.map((r) => this.applicationRow(r));
  }

  async updateTemplateApplication(id: string, patch: TemplateApplicationPatch): Promise<boolean> {
    const t = schema.studioMarketApplications;
    const [result] = await this.run((db) => db.update(t).set(patch).where(and(eq(t.id, id), isNull(t.endedAt))));
    return result.affectedRows > 0;
  }

  // ——— 106.12 Studio Market discounts ———

  private discountRow(row: typeof schema.studioMarketDiscounts.$inferSelect): MarketDiscount {
    return { ...row, kind: row.kind === "flash" ? "flash" : row.kind === "coupon" ? "coupon" : "drop", offType: row.offType === "amount" ? "amount" : "percent", plans: row.plans ?? null };
  }

  async createMarketDiscount(discount: MarketDiscount): Promise<MarketDiscount | null> {
    try {
      await this.run((db) => db.insert(schema.studioMarketDiscounts).values(discount));
      return discount;
    } catch (error) {
      if (errorCode(error) === "ER_DUP_ENTRY") return null;
      throw error;
    }
  }

  async getMarketDiscount(id: string): Promise<MarketDiscount | null> {
    const t = schema.studioMarketDiscounts;
    const [row] = await this.run((db) => db.select().from(t).where(eq(t.id, id)).limit(1));
    return row ? this.discountRow(row) : null;
  }

  async listMarketDiscounts(filter: { templateIds?: readonly string[]; designerId?: string; kinds?: readonly MarketDiscountKind[]; notEndedAt?: Date }): Promise<MarketDiscount[]> {
    if ((filter.templateIds && !filter.templateIds.length) || (filter.kinds && !filter.kinds.length)) return [];
    const t = schema.studioMarketDiscounts;
    const where = and(
      filter.templateIds ? inArray(t.templateId, [...filter.templateIds]) : undefined,
      filter.designerId ? eq(t.designerId, filter.designerId) : undefined,
      filter.kinds ? inArray(t.kind, [...filter.kinds]) : undefined,
      filter.notEndedAt ? or(isNull(t.endsAt), gt(t.endsAt, filter.notEndedAt)) : undefined,
    );
    const rows = await this.run((db) => db.select().from(t).where(where).orderBy(asc(t.createdAt), asc(t.id)));
    return rows.map((r) => this.discountRow(r));
  }

  async findMarketCoupon(templateId: string, code: string): Promise<MarketDiscount | null> {
    const t = schema.studioMarketDiscounts;
    const [row] = await this.run((db) =>
      db
        .select()
        .from(t)
        .where(and(eq(t.templateId, templateId), eq(t.kind, "coupon"), eq(t.code, code)))
        .limit(1),
    );
    // Codes are kept in upper case; the column's collation would also match other cases.
    return row && row.code === code ? this.discountRow(row) : null;
  }

  async endMarketDiscount(id: string, now: Date): Promise<boolean> {
    const t = schema.studioMarketDiscounts;
    const [result] = await this.run((db) =>
      db
        .update(t)
        // A start still to come moves to now, so it never ends before it starts.
        .set({ endsAt: now, startsAt: sql`CASE WHEN ${gt(t.startsAt, now)} THEN ${sql.param(now, t.startsAt)} ELSE ${t.startsAt} END`, updatedAt: now })
        .where(and(eq(t.id, id), or(isNull(t.endsAt), gt(t.endsAt, now)))),
    );
    return result.affectedRows > 0;
  }

  async deleteMarketDiscount(id: string): Promise<boolean> {
    const t = schema.studioMarketDiscounts;
    const [result] = await this.run((db) => db.delete(t).where(eq(t.id, id)));
    return result.affectedRows > 0;
  }

  async countMarketDiscountUses(ids: readonly string[]): Promise<Record<string, number>> {
    if (!ids.length) return {};
    const t = schema.studioMarketOrders;
    const rows = await this.run((db) =>
      db
        .select({ id: t.discountId, n: count() })
        .from(t)
        .where(and(inArray(t.discountId, [...ids]), eq(t.status, "paid")))
        .groupBy(t.discountId),
    );
    return Object.fromEntries(rows.flatMap((r) => (r.id ? [[r.id, Number(r.n)]] : [])));
  }

  async createTemplateOrderWithCoupon(order: TemplateOrder, limit: number, holdSince: Date): Promise<"ok" | "used_up" | "held" | "gone"> {
    const id = order.discount?.id;
    if (!id) return "gone";
    const o = schema.studioMarketOrders;
    const values = this.orderValues(order);
    return this.run((db) =>
      db.transaction(async (tx) => {
        // The coupon's row, locked: two buyers at once count its uses one after the other.
        const [coupon] = await tx.select({ id: schema.studioMarketDiscounts.id }).from(schema.studioMarketDiscounts).where(eq(schema.studioMarketDiscounts.id, id)).for("update");
        if (!coupon) return "gone" as const;
        const [uses] = await tx
          .select({
            paid: sql<number>`COALESCE(SUM(CASE WHEN ${eq(o.status, "paid")} THEN 1 ELSE 0 END), 0)`,
            held: sql<number>`COALESCE(SUM(CASE WHEN ${and(eq(o.status, "pending"), gte(o.createdAt, holdSince), ne(o.clientId, order.clientId))} THEN 1 ELSE 0 END), 0)`,
          })
          .from(o)
          .where(eq(o.discountId, id));
        const paid = Number(uses?.paid ?? 0);
        const held = Number(uses?.held ?? 0);
        if (paid >= limit) return "used_up" as const;
        if (paid + held >= limit) return "held" as const;
        await tx.insert(o).values(values);
        return "ok" as const;
      }),
    );
  }

  // ——— 106.11 The designer's money ———

  private ledgerRow(row: typeof schema.studioMarketLedger.$inferSelect): DesignerLedgerEntry {
    return { ...row, kind: row.kind === "renew" ? "renew" : "buy", plan: row.plan as DesignerLedgerEntry["plan"] };
  }

  async recordDesignerSale(entry: DesignerLedgerEntry): Promise<boolean> {
    try {
      await this.run((db) => db.insert(schema.studioMarketLedger).values(entry));
      return true;
    } catch (error) {
      if (errorCode(error) === "ER_DUP_ENTRY") return false;
      throw error;
    }
  }

  async listDesignerLedger(filter: { designerId?: string }): Promise<DesignerLedgerEntry[]> {
    const t = schema.studioMarketLedger;
    const rows = await this.run((db) =>
      db
        .select()
        .from(t)
        .where(filter.designerId ? eq(t.designerId, filter.designerId) : undefined)
        .orderBy(desc(t.earnedAt), desc(t.id)),
    );
    return rows.map((r) => this.ledgerRow(r));
  }

  async designerEarnings(before?: Date): Promise<Record<string, { cents: number; sales: number }>> {
    const t = schema.studioMarketLedger;
    // SUM of a bigint comes back as a DECIMAL (a string): read as a whole number of cents.
    const rows = await this.run((db) =>
      db
        .select({ designerId: t.designerId, cents: sql<string>`coalesce(sum(${t.designerCents}), 0)`, sales: count() })
        .from(t)
        .where(before ? lt(t.earnedAt, before) : undefined)
        .groupBy(t.designerId),
    );
    return Object.fromEntries(rows.map((r) => [r.designerId, { cents: Number(r.cents), sales: Number(r.sales) }]));
  }

  private payoutDetailsRow(row: typeof schema.studioMarketPayoutDetails.$inferSelect): DesignerPayoutDetails {
    return {
      ...row,
      idType: row.idType === "national_id" ? "national_id" : "passport",
      accountKind: row.accountKind === "number" ? "number" : "iban",
      status: row.status === "approved" ? "approved" : row.status === "changes_requested" ? "changes_requested" : "submitted",
    };
  }

  async getDesignerPayoutDetails(designerId: string): Promise<DesignerPayoutDetails | null> {
    const t = schema.studioMarketPayoutDetails;
    const [row] = await this.run((db) => db.select().from(t).where(eq(t.designerId, designerId)).limit(1));
    return row ? this.payoutDetailsRow(row) : null;
  }

  async saveDesignerPayoutDetails(details: DesignerPayoutDetails): Promise<void> {
    const { designerId: _designerId, createdAt: _createdAt, ...changes } = details;
    void _designerId;
    void _createdAt;
    await this.run((db) => db.insert(schema.studioMarketPayoutDetails).values(details).onDuplicateKeyUpdate({ set: changes }));
  }

  async reviewDesignerPayoutDetails(designerId: string, submittedAt: Date, patch: Pick<DesignerPayoutDetails, "status" | "reviewNote" | "reviewedAt" | "reviewedBy">): Promise<boolean> {
    const t = schema.studioMarketPayoutDetails;
    const [result] = await this.run((db) =>
      db
        .update(t)
        .set({ ...patch, reviewNote: patch.reviewNote?.slice(0, 1000) ?? null, ...(patch.reviewedAt ? { updatedAt: patch.reviewedAt } : {}) })
        .where(and(eq(t.designerId, designerId), eq(t.status, "submitted"), eq(t.submittedAt, submittedAt))),
    );
    return result.affectedRows > 0;
  }

  async listDesignerPayoutDetails(statuses?: readonly PayoutDetailsStatus[]): Promise<DesignerPayoutDetails[]> {
    if (statuses && !statuses.length) return [];
    const t = schema.studioMarketPayoutDetails;
    const rows = await this.run((db) =>
      db
        .select()
        .from(t)
        .where(statuses ? inArray(t.status, [...statuses]) : undefined)
        .orderBy(asc(t.submittedAt), asc(t.designerId)),
    );
    return rows.map((r) => this.payoutDetailsRow(r));
  }

  private payoutRow({ monthSlot: _slot, ...row }: typeof schema.studioMarketPayouts.$inferSelect): DesignerPayout {
    void _slot;
    return {
      ...row,
      status: row.status === "sent" ? "sent" : row.status === "cancelled" ? "cancelled" : "processing",
      currency: "USD",
      accountKind: row.accountKind === "number" ? "number" : "iban",
    };
  }

  async createDesignerPayout(payout: DesignerPayout, check: { before: Date; expectedCents: number }): Promise<"created" | "exists" | "changed"> {
    try {
      return await this.run((db) =>
        db.transaction(async (tx) => {
          // Locks the designer's row: two payouts (or a payout and a cancel) for one designer are made one after the other.
          await tx.select({ id: schema.studioMarketDesigners.id }).from(schema.studioMarketDesigners).where(eq(schema.studioMarketDesigners.id, payout.designerId)).for("update");
          const p = schema.studioMarketPayouts;
          const l = schema.studioMarketLedger;
          const [taken] = await tx
            .select({ n: count() })
            .from(p)
            .where(and(eq(p.designerId, payout.designerId), eq(p.period, payout.period), ne(p.status, "cancelled")));
          if (Number(taken?.n ?? 0) > 0) return "exists" as const;
          // The run's sales only: those paid before its cut-off.
          const [earned] = await tx
            .select({ cents: sql<string>`coalesce(sum(${l.designerCents}), 0)` })
            .from(l)
            .where(and(eq(l.designerId, payout.designerId), lt(l.earnedAt, check.before)));
          const [paid] = await tx
            .select({ cents: sql<string>`coalesce(sum(${p.amountCents}), 0)` })
            .from(p)
            .where(and(eq(p.designerId, payout.designerId), ne(p.status, "cancelled")));
          if (Number(earned?.cents ?? 0) - Number(paid?.cents ?? 0) !== check.expectedCents) return "changed" as const;
          await tx.insert(p).values({ ...payout, monthSlot: `${payout.designerId}|${payout.period}` });
          return "created" as const;
        }),
      );
    } catch (error) {
      if (errorCode(error) === "ER_DUP_ENTRY") return "exists";
      throw error;
    }
  }

  async getDesignerPayout(id: string): Promise<DesignerPayout | null> {
    const t = schema.studioMarketPayouts;
    const [row] = await this.run((db) => db.select().from(t).where(eq(t.id, id)).limit(1));
    return row ? this.payoutRow(row) : null;
  }

  async listDesignerPayouts(filter: { designerId?: string; period?: string; statuses?: readonly DesignerPayoutStatus[] }): Promise<DesignerPayout[]> {
    if (filter.statuses && !filter.statuses.length) return [];
    const t = schema.studioMarketPayouts;
    const where = and(
      filter.designerId ? eq(t.designerId, filter.designerId) : undefined,
      filter.period ? eq(t.period, filter.period) : undefined,
      filter.statuses ? inArray(t.status, [...filter.statuses]) : undefined,
    );
    const rows = await this.run((db) => db.select().from(t).where(where).orderBy(desc(t.preparedAt), desc(t.id)));
    return rows.map((r) => this.payoutRow(r));
  }

  async markDesignerPayoutSent(id: string, patch: Pick<DesignerPayout, "bankReference" | "sentOn" | "sentAt" | "sentBy">): Promise<boolean> {
    const t = schema.studioMarketPayouts;
    const [result] = await this.run((db) => db.update(t).set({ ...patch, status: "sent" }).where(and(eq(t.id, id), eq(t.status, "processing"))));
    return result.affectedRows > 0;
  }

  async cancelDesignerPayout(id: string, patch: Pick<DesignerPayout, "cancelledAt" | "cancelledBy" | "cancelNote">): Promise<boolean> {
    const t = schema.studioMarketPayouts;
    // The month is free again (`month_slot` null): a new payout can be prepared once the details are put right.
    const [result] = await this.run((db) => db.update(t).set({ ...patch, status: "cancelled", monthSlot: null }).where(and(eq(t.id, id), eq(t.status, "processing"))));
    return result.affectedRows > 0;
  }

  async markDesignerPayoutEmailed(id: string, at: Date): Promise<void> {
    const t = schema.studioMarketPayouts;
    await this.run((db) => db.update(t).set({ emailedAt: at }).where(eq(t.id, id)));
  }

  // 212 A store's wishlist, reviews with photos and back in stock

  async listShopWishlist(appId: string, userId: number): Promise<ShopWishlistItem[]> {
    const w = schema.shopWishlist;
    return this.run((db) => db.select().from(w).where(and(eq(w.appId, appId), eq(w.userId, userId))).orderBy(desc(w.createdAt), desc(w.productId)).limit(500));
  }

  async addShopWishlist(appId: string, userId: number, productId: number, now: Date): Promise<boolean> {
    const [result] = await this.run((db) => db.insert(schema.shopWishlist).ignore().values({ appId, userId, productId, createdAt: now }));
    return result.affectedRows > 0;
  }

  async removeShopWishlist(appId: string, userId: number, productId: number): Promise<void> {
    const w = schema.shopWishlist;
    await this.run((db) => db.delete(w).where(and(eq(w.appId, appId), eq(w.userId, userId), eq(w.productId, productId))));
  }

  async countShopWishlist(appId: string): Promise<{ productId: number; count: number }[]> {
    const w = schema.shopWishlist;
    const rows = await this.run((db) => db.select({ productId: w.productId, n: count() }).from(w).where(eq(w.appId, appId)).groupBy(w.productId).orderBy(desc(count())).limit(500));
    return rows.map((r) => ({ productId: r.productId, count: Number(r.n) }));
  }

  async saveProductReview(input: ProductReviewInput): Promise<ProductReview> {
    const r = schema.productReviews;
    const { now, ...fields } = input;
    await this.run((db) =>
      db
        .insert(r)
        .values({ ...fields, hidden: false, replyText: null, replyAt: null, createdAt: now, updatedAt: now })
        .onDuplicateKeyUpdate({ set: { rating: input.rating, text: input.text, photoIds: input.photoIds, authorName: input.authorName, updatedAt: now } }),
    );
    const saved = await this.getProductReviewOf(input.appId, input.productId, input.userId);
    if (!saved) throw new Error("The review wasn't saved.");
    return saved;
  }

  async getProductReview(appId: string, id: number): Promise<ProductReview | null> {
    const r = schema.productReviews;
    const [row] = await this.run((db) => db.select().from(r).where(and(eq(r.appId, appId), eq(r.id, id))).limit(1));
    return row ?? null;
  }

  async getProductReviewOf(appId: string, productId: number, userId: number): Promise<ProductReview | null> {
    const r = schema.productReviews;
    const [row] = await this.run((db) => db.select().from(r).where(and(eq(r.appId, appId), eq(r.productId, productId), eq(r.userId, userId))).limit(1));
    return row ?? null;
  }

  async listProductReviews(input: { appId: string; productIds?: number[]; hidden?: boolean; unreplied?: boolean; photos?: boolean; offset: number; limit: number }): Promise<{ items: ProductReview[]; total: number }> {
    const r = schema.productReviews;
    if (input.productIds && input.productIds.length === 0) return { items: [], total: 0 };
    const where = and(
      eq(r.appId, input.appId),
      input.productIds ? inArray(r.productId, input.productIds) : undefined,
      input.hidden !== undefined ? eq(r.hidden, input.hidden) : undefined,
      input.unreplied ? isNull(r.replyText) : undefined,
      input.photos ? sql`${r.photoIds} <> '[]'` : undefined,
    );
    const [items, [total]] = await Promise.all([
      this.run((db) => db.select().from(r).where(where).orderBy(desc(r.createdAt), desc(r.id)).limit(input.limit).offset(input.offset)),
      this.run((db) => db.select({ n: count() }).from(r).where(where)),
    ]);
    return { items, total: Number(total?.n ?? 0) };
  }

  async countProductRatings(appId: string, productIds?: number[]): Promise<{ productId: number; rating: number; count: number }[]> {
    const r = schema.productReviews;
    if (productIds && productIds.length === 0) return [];
    const rows = await this.run((db) =>
      db
        .select({ productId: r.productId, rating: r.rating, n: count() })
        .from(r)
        .where(and(eq(r.appId, appId), eq(r.hidden, false), productIds ? inArray(r.productId, productIds) : undefined))
        .groupBy(r.productId, r.rating),
    );
    return rows.map((row) => ({ productId: row.productId, rating: row.rating, count: Number(row.n) }));
  }

  async updateProductReview(appId: string, id: number, patch: ProductReviewPatch): Promise<void> {
    if (Object.keys(patch).length === 0) return;
    const r = schema.productReviews;
    await this.run((db) => db.update(r).set(patch).where(and(eq(r.appId, appId), eq(r.id, id))));
  }

  async deleteProductReview(appId: string, id: number): Promise<void> {
    const r = schema.productReviews;
    await this.run((db) => db.delete(r).where(and(eq(r.appId, appId), eq(r.id, id))));
  }

  async saveStockAlert(input: Omit<StockAlert, "id" | "notifiedAt">): Promise<StockAlert> {
    const a = schema.stockAlerts;
    await this.run((db) =>
      db
        .insert(a)
        .values({ ...input, notifiedAt: null })
        .onDuplicateKeyUpdate({ set: { productName: input.productName, createdAt: input.createdAt, notifiedAt: null } }),
    );
    const [row] = await this.run((db) =>
      db
        .select()
        .from(a)
        .where(and(eq(a.appId, input.appId), eq(a.productId, input.productId), eq(a.variationId, input.variationId), eq(a.userId, input.userId)))
        .limit(1),
    );
    if (!row) throw new Error("The alert wasn't saved.");
    return row;
  }

  async deleteStockAlert(appId: string, userId: number, productId: number, variationId: number): Promise<void> {
    const a = schema.stockAlerts;
    await this.run((db) => db.delete(a).where(and(eq(a.appId, appId), eq(a.userId, userId), eq(a.productId, productId), eq(a.variationId, variationId))));
  }

  async listStockAlerts(input: { appId: string; productId?: number; userId?: number; waiting?: boolean; limit?: number }): Promise<StockAlert[]> {
    const a = schema.stockAlerts;
    return this.run((db) =>
      db
        .select()
        .from(a)
        .where(
          and(
            eq(a.appId, input.appId),
            input.productId !== undefined ? eq(a.productId, input.productId) : undefined,
            input.userId !== undefined ? eq(a.userId, input.userId) : undefined,
            input.waiting ? isNull(a.notifiedAt) : undefined,
          ),
        )
        .orderBy(asc(a.createdAt), asc(a.id))
        .limit(input.limit ?? 5000),
    );
  }

  async listAppsWithStockAlerts(limit: number): Promise<string[]> {
    const a = schema.stockAlerts;
    const rows = await this.run((db) => db.selectDistinct({ appId: a.appId }).from(a).where(isNull(a.notifiedAt)).limit(limit));
    return rows.map((r) => r.appId);
  }

  async markStockAlertsNotified(appId: string, ids: number[], now: Date): Promise<void> {
    if (ids.length === 0) return;
    const a = schema.stockAlerts;
    await this.run((db) => db.update(a).set({ notifiedAt: now }).where(and(eq(a.appId, appId), inArray(a.id, ids))));
  }

  // 269 Admin › SEO

  async listSeoOverrides(): Promise<SeoOverride[]> {
    const t = schema.seoOverrides;
    return this.run((db) => db.select().from(t).orderBy(asc(t.path), asc(t.lang)));
  }

  async getSeoOverride(path: string, lang: Lang): Promise<SeoOverride | null> {
    const t = schema.seoOverrides;
    const [row] = await this.run((db) => db.select().from(t).where(and(eq(t.path, path), eq(t.lang, lang))).limit(1));
    return row ?? null;
  }

  async saveSeoOverride(override: SeoOverride): Promise<void> {
    const { path: _path, lang: _lang, ...rest } = override;
    void _path;
    void _lang;
    await this.run((db) => db.insert(schema.seoOverrides).values(override).onDuplicateKeyUpdate({ set: rest }));
  }

  async deleteSeoOverride(path: string, lang: Lang): Promise<boolean> {
    const t = schema.seoOverrides;
    const [result] = await this.run((db) => db.delete(t).where(and(eq(t.path, path), eq(t.lang, lang))));
    return result.affectedRows > 0;
  }

  async addSeoChange(change: Omit<SeoChange, "id">): Promise<SeoChange> {
    const [result] = await this.run((db) => db.insert(schema.seoChanges).values(change));
    return { ...change, id: Number(result.insertId) };
  }

  async getSeoChange(id: number): Promise<SeoChange | null> {
    const [row] = await this.run((db) => db.select().from(schema.seoChanges).where(eq(schema.seoChanges.id, id)).limit(1));
    return row ?? null;
  }

  async listSeoChanges(filter: { path?: string; lang?: Lang; field?: SeoField; runId?: string; offset: number; limit: number }): Promise<{ items: SeoChange[]; total: number }> {
    const t = schema.seoChanges;
    const where = and(
      filter.path !== undefined ? eq(t.path, filter.path) : undefined,
      filter.lang !== undefined ? eq(t.lang, filter.lang) : undefined,
      filter.field !== undefined ? eq(t.field, filter.field) : undefined,
      filter.runId !== undefined ? eq(t.runId, filter.runId) : undefined,
    );
    const [items, total] = await Promise.all([
      this.run((db) => db.select().from(t).where(where).orderBy(desc(t.createdAt), desc(t.id)).limit(filter.limit).offset(filter.offset)),
      this.run((db) => db.select({ n: count() }).from(t).where(where)),
    ]);
    return { items, total: Number(total[0]?.n ?? 0) };
  }

  async markSeoChangeUndone(id: number, by: string, at: Date): Promise<boolean> {
    const t = schema.seoChanges;
    const [result] = await this.run((db) => db.update(t).set({ undoneAt: at, undoneBy: by }).where(and(eq(t.id, id), isNull(t.undoneAt))));
    return result.affectedRows === 1;
  }

  async saveSeoRun(run: SeoRun): Promise<void> {
    const { id: _id, ...rest } = run;
    void _id;
    await this.run((db) => db.insert(schema.seoRuns).values(run).onDuplicateKeyUpdate({ set: rest }));
  }

  async getSeoRun(id: string): Promise<SeoRun | null> {
    const [row] = await this.run((db) => db.select().from(schema.seoRuns).where(eq(schema.seoRuns.id, id)).limit(1));
    return row ?? null;
  }

  async listSeoRuns(limit: number): Promise<SeoRunListItem[]> {
    const t = schema.seoRuns;
    return this.run((db) =>
      db
        .select({ id: t.id, trigger: t.trigger, startedBy: t.startedBy, startedAt: t.startedAt, finishedAt: t.finishedAt, status: t.status, stage: t.stage, summary: t.summary })
        .from(t)
        .orderBy(desc(t.startedAt), desc(t.id))
        .limit(limit),
    );
  }

  async latestSeoRunWith(part: "audit" | "keywords" | "links" | "any"): Promise<SeoRun | null> {
    const t = schema.seoRuns;
    const where = part === "audit" ? isNotNull(t.audit) : part === "keywords" ? isNotNull(t.keywords) : part === "links" ? isNotNull(t.links) : undefined;
    const [row] = await this.run((db) => db.select().from(t).where(where).orderBy(desc(t.startedAt), desc(t.id)).limit(1));
    return row ?? null;
  }

  async deleteSeoRunsBefore(before: Date, keep: number): Promise<number> {
    const t = schema.seoRuns;
    const kept = await this.run((db) => db.select({ id: t.id }).from(t).orderBy(desc(t.startedAt)).limit(keep));
    const ids = kept.map((r) => r.id);
    const [result] = await this.run((db) => db.delete(t).where(and(lt(t.startedAt, before), ids.length ? not(inArray(t.id, ids)) : undefined)));
    return result.affectedRows;
  }

  // 277 Admin › SEO: redirects, speed, Search Console by day, the weekly report

  async listSeoRedirects(): Promise<SeoRedirect[]> {
    const t = schema.seoRedirects;
    return this.run((db) => db.select().from(t).orderBy(asc(t.id)));
  }

  async getSeoRedirect(id: number): Promise<SeoRedirect | null> {
    const t = schema.seoRedirects;
    const [row] = await this.run((db) => db.select().from(t).where(eq(t.id, id)).limit(1));
    return row ?? null;
  }

  async saveSeoRedirect(redirect: SeoRedirect): Promise<SeoRedirect | null> {
    const t = schema.seoRedirects;
    const { id: _id, ...rest } = redirect;
    void _id;
    try {
      if (!redirect.id) {
        const [result] = await this.run((db) => db.insert(t).values(rest));
        return { ...redirect, id: Number(result.insertId) };
      }
      const [result] = await this.run((db) => db.update(t).set(rest).where(eq(t.id, redirect.id)));
      return result.affectedRows > 0 ? redirect : null;
    } catch (error) {
      // Another redirect is from the same address in the same language.
      if (errorCode(error) === "ER_DUP_ENTRY") return null;
      throw error;
    }
  }

  async deleteSeoRedirect(id: number): Promise<boolean> {
    const t = schema.seoRedirects;
    const [result] = await this.run((db) => db.delete(t).where(eq(t.id, id)));
    return result.affectedRows > 0;
  }

  async addSeoRedirectHits(id: number, hits: number, at: Date): Promise<void> {
    const t = schema.seoRedirects;
    await this.run((db) => db.update(t).set({ hits: sql`${t.hits} + ${hits}`, lastHitAt: at }).where(eq(t.id, id)));
  }

  async listSeoSpeed(): Promise<SeoSpeed[]> {
    const t = schema.seoSpeed;
    return this.run((db) => db.select().from(t).orderBy(asc(t.path), asc(t.lang), asc(t.strategy)));
  }

  async saveSeoSpeed(speed: SeoSpeed): Promise<void> {
    const { path: _path, lang: _lang, strategy: _strategy, ...rest } = speed;
    void _path;
    void _lang;
    void _strategy;
    await this.run((db) => db.insert(schema.seoSpeed).values(speed).onDuplicateKeyUpdate({ set: rest }));
  }

  async saveSeoRankDays(rows: readonly SeoRankDay[]): Promise<void> {
    const t = schema.seoRankDays;
    const values = rows.map((row) => ({ ...row, query: row.query.slice(0, 200), rowKey: createHash("sha1").update(`${row.lang}|${row.path}|${row.query.slice(0, 200)}`).digest("hex") }));
    // A few hundred rows a statement.
    for (let i = 0; i < values.length; i += 400) {
      const part = values.slice(i, i + 400);
      await this.run((db) =>
        db
          .insert(t)
          .values(part)
          .onDuplicateKeyUpdate({ set: { clicks: sql`values(${t.clicks})`, impressions: sql`values(${t.impressions})`, position: sql`values(${t.position})` } }),
      );
    }
  }

  async listSeoRankDays(filter: { from: string; to: string; totals?: boolean; query?: string; limit: number }): Promise<SeoRankDay[]> {
    const t = schema.seoRankDays;
    const where = and(
      gte(t.day, filter.from),
      lte(t.day, filter.to),
      filter.totals ? and(eq(t.query, ""), eq(t.path, "")) : ne(t.query, ""),
      !filter.totals && filter.query !== undefined ? eq(t.query, filter.query) : undefined,
    );
    return this.run((db) =>
      db
        .select({ day: t.day, query: t.query, path: t.path, lang: t.lang, clicks: t.clicks, impressions: t.impressions, position: t.position })
        .from(t)
        .where(where)
        .orderBy(desc(t.day), desc(t.impressions), asc(t.query), asc(t.path))
        .limit(filter.limit),
    );
  }

  async deleteSeoRankDaysBefore(day: string): Promise<number> {
    const t = schema.seoRankDays;
    const [result] = await this.run((db) => db.delete(t).where(lt(t.day, day)));
    return result.affectedRows;
  }

  async getSeoReport(week: string): Promise<SeoWeeklyReport | null> {
    const t = schema.seoReports;
    const [row] = await this.run((db) => db.select().from(t).where(eq(t.week, week)).limit(1));
    return row ?? null;
  }

  async listSeoReports(limit: number): Promise<SeoWeeklyReport[]> {
    const t = schema.seoReports;
    return this.run((db) => db.select().from(t).orderBy(desc(t.week)).limit(limit));
  }

  async saveSeoReport(report: SeoWeeklyReport): Promise<void> {
    const { week: _week, ...rest } = report;
    void _week;
    await this.run((db) => db.insert(schema.seoReports).values(report).onDuplicateKeyUpdate({ set: rest }));
  }

  // 280 Admin › SEO › Settings

  async listSeoSettings(): Promise<SeoSettingRow[]> {
    const t = schema.seoSettings;
    return this.run((db) => db.select().from(t).orderBy(asc(t.section)));
  }

  async saveSeoSetting(row: SeoSettingRow): Promise<void> {
    const { section: _section, ...rest } = row;
    void _section;
    await this.run((db) => db.insert(schema.seoSettings).values(row).onDuplicateKeyUpdate({ set: rest }));
  }

  // 281 The site editor

  async getSitePage(key: string): Promise<SitePageRecord | null> {
    const rows = await this.run((db) => db.select().from(schema.sitePages).where(eq(schema.sitePages.key, key)).limit(1));
    return rows[0] ?? null;
  }

  async listPublishedSitePages(): Promise<{ key: string; version: number; document: SiteDocument }[]> {
    const t = schema.sitePages;
    const rows = await this.run((db) => db.select({ key: t.key, version: t.version, document: t.published }).from(t).where(isNotNull(t.published)));
    return rows.flatMap((r) => (r.document ? [{ key: r.key, version: r.version, document: r.document }] : []));
  }

  /**
   * Writes the page in one statement that only matches while its `rev` is
   * still `rev` (an insert for the first save): two saves started from the
   * same `rev` can't both land.
   */
  private async writeSitePage(key: string, rev: number, set: Partial<typeof schema.sitePages.$inferInsert>, now: Date, tx?: Parameters<Parameters<Db["transaction"]>[0]>[0]): Promise<boolean> {
    const t = schema.sitePages;
    const db = tx ?? this.db;
    if (rev === 0) {
      const [result] = await db.insert(t).ignore().values({ key, version: 0, ...set, rev: 1, updatedAt: now });
      return result.affectedRows === 1;
    }
    const [result] = await db
      .update(t)
      .set({ ...set, rev: rev + 1, updatedAt: now })
      .where(and(eq(t.key, key), eq(t.rev, rev)));
    return result.affectedRows === 1;
  }

  async saveSitePageDraft(input: { key: string; document: SiteDocument | null; rev: number; by: string; now: Date }): Promise<SitePageWrite> {
    const set = { draft: input.document, draftAt: input.document ? input.now : null, draftBy: input.document ? input.by : null };
    const ok = await this.run(() => this.writeSitePage(input.key, input.rev, set, input.now));
    const page = await this.getSitePage(input.key);
    return ok && page ? { ok: true, page } : { ok: false, page };
  }

  async publishSitePage(input: { key: string; document: SiteDocument | null; rev: number; by: string; note: string; now: Date }): Promise<SitePageWrite> {
    const ok = await this.run((db) =>
      db.transaction(async (tx) => {
        const t = schema.sitePages;
        const [row] = await tx.select({ version: t.version, rev: t.rev }).from(t).where(eq(t.key, input.key)).for("update");
        if ((row?.rev ?? 0) !== input.rev) return false;
        const version = (row?.version ?? 0) + 1;
        const set = { draft: null, draftAt: null, draftBy: null, published: input.document, version, publishedAt: input.now, publishedBy: input.by };
        if (!(await this.writeSitePage(input.key, input.rev, set, input.now, tx))) return false;
        await tx.insert(schema.sitePageVersions).values({ key: input.key, version, document: input.document, note: input.note, publishedAt: input.now, publishedBy: input.by });
        return true;
      }),
    );
    const page = await this.getSitePage(input.key);
    return ok && page ? { ok: true, page } : { ok: false, page };
  }

  async listSitePageVersions(key: string, limit: number): Promise<SitePageVersion[]> {
    const t = schema.sitePageVersions;
    return this.run((db) => db.select().from(t).where(eq(t.key, key)).orderBy(desc(t.version)).limit(limit));
  }

  async getSitePageVersion(key: string, version: number): Promise<SitePageVersion | null> {
    const t = schema.sitePageVersions;
    const rows = await this.run((db) => db.select().from(t).where(and(eq(t.key, key), eq(t.version, version))).limit(1));
    return rows[0] ?? null;
  }

  async listSitePages(): Promise<SitePageRecord[]> {
    return this.run((db) => db.select().from(schema.sitePages).orderBy(schema.sitePages.key));
  }

  async deleteSitePage(key: string, rev: number): Promise<boolean> {
    const t = schema.sitePages;
    const [result] = await this.run((db) => db.delete(t).where(and(eq(t.key, key), eq(t.rev, rev))));
    return result.affectedRows === 1;
  }
  // 272 The website's WooCommerce orders

  async saveSiteOrder(input: SiteOrderInput, now: Date): Promise<{ order: SiteOrder; created: boolean; changed: boolean }> {
    const t = schema.siteOrders;
    const find = async () => (await this.run((db) => db.select().from(t).where(and(eq(t.appId, input.appId), eq(t.wooId, input.wooId))).limit(1)))[0];
    let found = await find();
    if (!found) {
      try {
        const [result] = await this.run((db) => db.insert(t).values(siteOrderRow(input, now)));
        return { order: { ...input, id: Number(result.insertId), createdAt: now, updatedAt: now, notifiedAt: null }, created: true, changed: true };
      } catch (error) {
        // Two deliveries of a new order at once: the other one added it.
        if (errorCode(error) !== "ER_DUP_ENTRY") throw error;
        found = await find();
        if (!found) throw error;
      }
    }
    if (found.siteUpdatedAt.getTime() > input.siteUpdatedAt.getTime()) return { order: siteOrderOf(found), created: false, changed: false };
    const { createdAt: _created, notifiedAt: _notified, ...set } = siteOrderRow(input, now);
    void _created;
    void _notified;
    const rowId = found.id;
    // Unless a newer change was saved meanwhile.
    const [result] = await this.run((db) => db.update(t).set(set).where(and(eq(t.id, rowId), lte(t.siteUpdatedAt, input.siteUpdatedAt))));
    const saved = await find();
    return { order: siteOrderOf(saved ?? found), created: false, changed: result.affectedRows > 0 };
  }

  async getSiteOrder(appId: string, id: number): Promise<SiteOrder | null> {
    const t = schema.siteOrders;
    const [row] = await this.run((db) => db.select().from(t).where(and(eq(t.appId, appId), eq(t.id, id))).limit(1));
    return row ? siteOrderOf(row) : null;
  }

  async listSiteOrders(filter: { appId: string; groups: SiteOrderGroup[]; placedFrom?: Date; placedBefore?: Date; offset: number; limit: number }): Promise<{ items: SiteOrder[]; total: number }> {
    if (filter.groups.length === 0) return { items: [], total: 0 };
    const t = schema.siteOrders;
    // 275 The widget's day and week: by when they were placed (site_orders_list_idx).
    const where = and(
      eq(t.appId, filter.appId),
      inArray(t.listGroup, filter.groups),
      filter.placedFrom ? gte(t.placedAt, filter.placedFrom) : undefined,
      filter.placedBefore ? lt(t.placedAt, filter.placedBefore) : undefined,
    );
    const [items, total] = await Promise.all([
      this.run((db) => db.select().from(t).where(where).orderBy(desc(t.placedAt), desc(t.id)).limit(filter.limit).offset(filter.offset)),
      this.run((db) => db.select({ n: count() }).from(t).where(where)),
    ]);
    return { items: items.map(siteOrderOf), total: Number(total[0]?.n ?? 0) };
  }

  async markSiteOrderNotified(appId: string, id: number, now: Date): Promise<boolean> {
    const t = schema.siteOrders;
    const [result] = await this.run((db) => db.update(t).set({ notifiedAt: now }).where(and(eq(t.appId, appId), eq(t.id, id), isNull(t.notifiedAt))));
    return result.affectedRows === 1;
  }


  // 300 The website's own statistics

  async siteDaySalt(day: string, fresh: string): Promise<string> {
    const t = schema.siteSalts;
    await this.run((db) => db.insert(t).ignore().values({ day, salt: fresh }));
    const [row] = await this.run((db) => db.select().from(t).where(eq(t.day, day)));
    return row?.salt ?? fresh;
  }

  async deleteSiteSaltsBefore(day: string): Promise<number> {
    const [result] = await this.run((db) => db.delete(schema.siteSalts).where(lt(schema.siteSalts.day, day)));
    return result.affectedRows;
  }

  async findSiteVisit(visitor: string, area: SiteArea, since: Date): Promise<SiteVisit | null> {
    const t = schema.siteVisits;
    const [row] = await this.run((db) =>
      db
        .select()
        .from(t)
        .where(and(eq(t.visitor, visitor), gte(t.lastAt, since), eq(t.area, area)))
        .orderBy(desc(t.lastAt))
        .limit(1),
    );
    return row ?? null;
  }

  async createSiteVisit(visit: SiteVisit): Promise<void> {
    await this.run((db) => db.insert(schema.siteVisits).values(visit));
  }

  async addSiteHits(visitId: string, sent: SiteHit[]): Promise<void> {
    if (sent.length === 0) return;
    const t = schema.siteVisits;
    const h = schema.siteHits;
    await this.run((db) =>
      db.transaction(async (tx) => {
        const there = new Set((await tx.select({ id: h.id }).from(h).where(inArray(h.id, sent.map((s) => s.id)))).map((r) => r.id));
        const hits = sent.filter((s) => !there.has(s.id));
        if (hits.length === 0) return;
        const views = hits.filter((s) => s.kind === "view");
        const last = hits[hits.length - 1]!;
        await tx.insert(h).ignore().values(hits);
        await tx
          .update(t)
          .set({
            views: sql`${t.views} + ${views.length}`,
            clicks: sql`${t.clicks} + ${hits.length - views.length}`,
            lastAt: last.at,
            ...(views.length ? { exitPath: views[views.length - 1]!.path } : {}),
          })
          .where(eq(t.id, visitId));
      }),
    );
  }

  async endSiteHit(id: string, end: HitEnd, now: Date): Promise<boolean> {
    const h = schema.siteHits;
    const v = schema.siteVisits;
    return this.run((db) =>
      db.transaction(async (tx) => {
        const [hit] = await tx.select().from(h).where(and(eq(h.id, id), eq(h.kind, "view"))).for("update");
        if (!hit) return false;
        const seconds = Math.max(hit.seconds, end.seconds);
        await tx
          .update(h)
          .set({ seconds, scroll: Math.max(hit.scroll, end.scroll), lcp: end.lcp ?? hit.lcp, inp: end.inp ?? hit.inp, cls: end.cls ?? hit.cls, ttfb: end.ttfb ?? hit.ttfb })
          .where(eq(h.id, id));
        await tx
          .update(v)
          .set({ seconds: sql`${v.seconds} + ${seconds - hit.seconds}`, lastAt: now })
          .where(eq(v.id, hit.visitId));
        return true;
      }),
    );
  }

  async markSiteSignUp(visitor: string, since: Date): Promise<boolean> {
    const visit = await this.findSiteVisit(visitor, "website", since);
    if (!visit) return false;
    await this.run((db) => db.update(schema.siteVisits).set({ signedUp: true }).where(eq(schema.siteVisits.id, visit.id)));
    return true;
  }

  async deleteSiteVisitsBefore(day: string, limit: number): Promise<number> {
    // Their pages go with them (the foreign key).
    const [result] = await this.run((db) => db.delete(schema.siteVisits).where(lt(schema.siteVisits.day, day)).limit(limit));
    return result.affectedRows;
  }

  /** The visits of these days that the filter keeps; "-" asks for those where the value isn't known. */
  private siteWhere(days: DayRange | null, filter: VisitFilter): SQL | undefined {
    const t = schema.siteVisits;
    const is = (column: AnyMySqlColumn, value: string | undefined) => (value === undefined ? undefined : value === "-" ? isNull(column) : eq(column, value));
    const h = schema.siteHits;
    return and(
      days ? and(gte(t.day, days.from), lte(t.day, days.to)) : undefined,
      is(t.area, filter.area),
      is(t.country, filter.country),
      is(t.city, filter.city),
      is(t.channel, filter.channel),
      is(t.source, filter.source),
      is(t.campaign, filter.campaign),
      is(t.device, filter.device),
      is(t.browser, filter.browser),
      is(t.os, filter.os),
      is(t.language, filter.language),
      filter.path === undefined ? undefined : sql`exists (select 1 from ${h} where ${h.visitId} = ${t.id} and ${h.kind} = 'view' and ${h.path} = ${filter.path})`,
    );
  }

  private siteSums() {
    const t = schema.siteVisits;
    return {
      visitors: sql<number>`count(distinct ${t.visitor})`.mapWith(Number),
      visits: sql<number>`count(*)`.mapWith(Number),
      views: sql<number>`coalesce(sum(${t.views}), 0)`.mapWith(Number),
      bounces: sql<number>`coalesce(sum(${t.views} <= 1 and ${t.clicks} = 0), 0)`.mapWith(Number),
      seconds: sql<number>`coalesce(sum(${t.seconds}), 0)`.mapWith(Number),
      signUps: sql<number>`coalesce(sum(${t.signedUp}), 0)`.mapWith(Number),
      clicks: sql<number>`coalesce(sum(${t.clicks}), 0)`.mapWith(Number),
    };
  }

  async siteTotals(days: DayRange, filter: VisitFilter): Promise<VisitTotals> {
    const [row] = await this.run((db) => db.select(this.siteSums()).from(schema.siteVisits).where(this.siteWhere(days, filter)));
    return row!;
  }

  async siteGroups(days: DayRange, by: [VisitKey] | [VisitKey, VisitKey], filter: VisitFilter, options: { order?: "visitors" | "key"; limit?: number } = {}): Promise<VisitGroup[]> {
    const t = schema.siteVisits;
    const [first, second] = [t[by[0]], by[1] ? t[by[1]] : null];
    const text = (column: AnyMySqlColumn) => sql<string | null>`cast(${column} as char)`;
    const rows = await this.run((db) =>
      db
        .select({ key: text(first), key2: second ? text(second) : sql<null>`null`, ...this.siteSums() })
        .from(t)
        .where(this.siteWhere(days, filter))
        .groupBy(first, ...(second ? [second] : []))
        .orderBy(...(options.order === "key" ? [asc(first), ...(second ? [asc(second)] : [])] : [desc(sql`count(distinct ${t.visitor})`), desc(sql`count(*)`), asc(first)]))
        .limit(options.limit ?? 20_000),
    );
    return rows;
  }

  async siteTopPages(days: DayRange, filter: VisitFilter, limit: number): Promise<PageGroup[]> {
    const h = schema.siteHits;
    const t = schema.siteVisits;
    return this.run((db) =>
      db
        .select({
          path: h.path,
          views: sql<number>`count(*)`.mapWith(Number),
          visitors: sql<number>`count(distinct ${t.visitor})`.mapWith(Number),
          seconds: sql<number>`coalesce(sum(${h.seconds}), 0)`.mapWith(Number),
          scroll: sql<number>`coalesce(round(avg(nullif(${h.scroll}, 0))), 0)`.mapWith(Number),
          missing: sql<number>`coalesce(sum(${h.missing}), 0)`.mapWith(Number),
        })
        .from(h)
        .innerJoin(t, eq(t.id, h.visitId))
        .where(and(eq(h.kind, "view"), gte(h.day, days.from), lte(h.day, days.to), this.siteWhere(null, filter)))
        .groupBy(h.path)
        .orderBy(desc(sql`count(*)`), asc(h.path))
        .limit(limit),
    );
  }

  async siteClicks(days: DayRange, filter: VisitFilter, by: "target" | "path"): Promise<ClickGroup[]> {
    const h = schema.siteHits;
    const t = schema.siteVisits;
    const column = by === "target" ? h.target : h.path;
    const rows = await this.run((db) =>
      db
        .select({ name: h.name, value: column, clicks: sql<number>`count(*)`.mapWith(Number), visitors: sql<number>`count(distinct ${t.visitor})`.mapWith(Number) })
        .from(h)
        .innerJoin(t, eq(t.id, h.visitId))
        .where(and(eq(h.kind, "click"), gte(h.day, days.from), lte(h.day, days.to), this.siteWhere(null, filter)))
        .groupBy(h.name, column)
        .orderBy(desc(sql`count(*)`), asc(h.name), asc(column))
        .limit(1000),
    );
    return rows.map((r) => ({ name: r.name ?? "", target: by === "target" ? r.value : null, path: by === "path" ? r.value : null, clicks: r.clicks, visitors: r.visitors }));
  }

  async siteSpeed(days: DayRange, filter: VisitFilter, limit: number): Promise<SpeedRow[]> {
    const h = schema.siteHits;
    const t = schema.siteVisits;
    return this.run((db) =>
      db
        .select({ path: h.path, device: t.device, lcp: h.lcp, inp: h.inp, cls: h.cls, ttfb: h.ttfb })
        .from(h)
        .innerJoin(t, eq(t.id, h.visitId))
        .where(and(eq(h.kind, "view"), gte(h.day, days.from), lte(h.day, days.to), or(isNotNull(h.lcp), isNotNull(h.ttfb)), this.siteWhere(null, filter)))
        .orderBy(desc(h.at))
        .limit(limit),
    );
  }

  async listSiteVisits(input: { days?: DayRange; since?: Date; filter: VisitFilter; limit: number; offset?: number }): Promise<SiteVisit[]> {
    const t = schema.siteVisits;
    return this.run((db) =>
      db
        .select()
        .from(t)
        .where(and(this.siteWhere(input.days ?? null, input.filter), input.since ? gte(t.lastAt, input.since) : undefined))
        .orderBy(desc(input.since ? t.lastAt : t.startedAt), asc(t.id))
        .limit(input.limit)
        .offset(input.offset ?? 0),
    );
  }

  async listSiteHits(visitIds: string[]): Promise<SiteHit[]> {
    if (visitIds.length === 0) return [];
    const h = schema.siteHits;
    return this.run((db) => db.select().from(h).where(inArray(h.visitId, visitIds)).orderBy(asc(h.at), asc(h.id)));
  }

  async firstSiteDay(): Promise<string | null> {
    const t = schema.siteVisits;
    const [row] = await this.run((db) => db.select({ day: t.day }).from(t).orderBy(asc(t.day)).limit(1));
    return row?.day ?? null;
  }
}

/** 125 The time a call holds while it isn't cancelled (unique in the table); null frees it. */
function callSlot(call: Pick<AccountManagerCall, "managerId" | "date" | "time" | "status">): string | null {
  return call.status === "cancelled" ? null : `${call.managerId}|${call.date}|${call.time}`;
}

function managerCallOf({ slot: _slot, ...row }: typeof schema.accountManagerCalls.$inferSelect): AccountManagerCall {
  void _slot;
  return row;
}

/** 323 Rows of the plans an app of this section is on; what isn't a plan's (its `plan` is null) goes with the regular ones. */
function onItsPlans(plan: AnyMySqlColumn, section: App["section"]): SQL | undefined {
  const studio = [...STUDIO_PLANS];
  return section === "studio" ? inArray(plan, studio) : or(isNull(plan), notInArray(plan, studio));
}

/** 73 Apps that aren't deleted. */
function liveApp() {
  return isNull(schema.apps.deletedAt);
}

/** 300 One text field of a JSON column, without reading the rest of it; null when it isn't there. */
function jsonField(column: AnyMySqlColumn, field: "kind" | "platform" | "cause" | "only" | "code" | "stage") {
  return sql<string | null>`json_unquote(json_extract(${column}, ${sql.raw(`'$.${field}'`)}))`;
}

/** 300 The hour (UTC, as times are saved) a moment fell in, as "2026-12-28T14:00:00". */
function hourStart(column: AnyMySqlColumn) {
  return sql<string>`date_format(${column}, '%Y-%m-%dT%H:00:00')`;
}

/** Paid orders sold through Yallapp's account; 291.11 but the ones our team took off the list, or (`deleted`) only those. */
function marketplaceSales(deleted = false) {
  const t = schema.catalogOrders;
  return and(isNotNull(t.commissionCents), isNotNull(t.paidAt), deleted ? isNotNull(t.saleDeletedAt) : isNull(t.saleDeletedAt));
}

/** 291.11 Coupon uses whose payment our team didn't delete. */
function paymentNotDeleted() {
  return sql`not exists (select 1 from ${schema.planPayments} where ${schema.planPayments.id} = ${schema.couponRedemptions.paymentId} and ${schema.planPayments.deletedAt} is not null)`;
}

/** 73 Licenses of apps that aren't deleted (and those given before the account's first app). */
function liveLicense() {
  const l = schema.licenses;
  const a = schema.apps;
  return sql`(${l.appId} is null or ${l.appId} not in (select ${a.id} from ${a} where ${a.deletedAt} is not null))`;
}

/** 132.112 The tables by their names. */
const TABLES_BY_NAME = new Map<string, MySqlTable>(
  ([...Object.values(schema), ...Object.values(realtySchema), ...Object.values(homeServicesSchema)] as unknown[])
    .filter((value): value is MySqlTable => is(value, MySqlTableClass))
    .map((table) => [getTableName(table), table]),
);

/** 132.112 The tables of these roles (lib/apps/app-tables.ts) that have an `app_id` column. */
function appScopedTables(roles: AppTableRole[]): MySqlTable[] {
  return Object.entries(APP_TABLES)
    .filter(([, role]) => roles.includes(role))
    .map(([name]) => TABLES_BY_NAME.get(name))
    .filter((table): table is MySqlTable => Boolean(table && getTableConfig(table).columns.some((c) => c.name === "app_id")));
}

/** 132.112 Where an app's rows can name an asset: its own row (by `id`), and the text columns of its content and listing tables (by `app_id`). */
function assetTextColumns(): { table: MySqlTable; key: string; columns: string[] }[] {
  const text = (table: MySqlTable) => getTableConfig(table).columns.filter((c) => /char|text|json/i.test(c.getSQLType())).map((c) => c.name);
  return [
    { table: schema.apps, key: "id", columns: text(schema.apps).filter((c) => c !== "id" && c !== "client_id") },
    ...appScopedTables(["content", "builds"]).map((table) => ({ table, key: "app_id", columns: text(table).filter((c) => c !== "app_id" && c !== "id") })),
  ];
}

function toAppMove({ openAppId: _open, ...row }: typeof schema.appMoveRequests.$inferSelect): AppMoveRequest {
  void _open;
  return row;
}

function toAppDeletionRow(deletion: AppDeletion): typeof schema.appDeletions.$inferInsert {
  return { ...deletion, openAppId: deletion.status === "waiting" ? deletion.appId : null };
}

function toAppDeletion(row: typeof schema.appDeletions.$inferSelect): AppDeletion {
  return {
    id: row.id,
    appId: row.appId,
    clientId: row.clientId,
    appName: row.appName,
    reason: row.reason,
    deletedBy: row.deletedBy,
    deletedAt: row.deletedAt,
    purgeAfter: row.purgeAfter,
    status: row.status,
    closedAt: row.closedAt,
    closedBy: row.closedBy,
    pendingBuilds: row.pendingBuilds ?? [],
  };
}

function toFileRequest({ openKey: _, ...row }: typeof schema.fileRequests.$inferSelect): FileRequest {
  return row;
}

function toAccountDeletion(row: typeof schema.accountDeletionRequests.$inferSelect): AccountDeletionRequest {
  return {
    id: row.id,
    clientId: row.clientId,
    userId: row.userId,
    email: row.email,
    name: row.name,
    lang: row.lang,
    reason: row.reason,
    status: row.status,
    requestedAt: row.requestedAt,
    closedAt: row.closedAt,
    closedBy: row.closedBy,
    teamNote: row.teamNote,
  };
}

/**
 * 19 When the last email to the publishing team failed: kept in the checklist
 * JSON under this key (not a step), so it needs no column of its own.
 */
const TEAM_EMAIL_FAILED = "_teamEmailFailedAt";

function toPublishingRequest(row: typeof schema.publishingRequests.$inferSelect): PublishingRequest {
  const { [TEAM_EMAIL_FAILED]: failed, ...checklist } = row.checklist ?? {};
  return {
    appId: row.appId,
    clientId: row.clientId,
    mode: row.mode,
    firebaseBy: row.firebaseBy,
    checklist,
    teamEmailFailedAt: failed ? new Date(failed) : null,
    listing: row.listing,
    android: { status: row.androidStatus, note: row.androidNote, storeUrl: row.androidStoreUrl, updatedAt: row.androidUpdatedAt, ...reviewFromRow(row.reviews?.android) },
    ios: { status: row.iosStatus, note: row.iosNote, storeUrl: row.iosStoreUrl, updatedAt: row.iosUpdatedAt, ...reviewFromRow(row.reviews?.ios) },
    ...moreStoresFromRow(row.moreStores),
    teamNotes: row.teamNotes,
    requestedAt: row.requestedAt,
    readyAt: row.readyAt,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

/** 88.3 What the store said about a Google Play or App Store version. */
function reviewFromRow(row: ReviewsRow["android"]): Pick<PublishingTrack, "rejection" | "storeState" | "checkedAt"> {
  return { rejection: row?.rejection ?? null, storeState: row?.storeState ?? null, checkedAt: row?.checkedAt ? new Date(row.checkedAt) : null };
}

function reviewsToRow(request: PublishingRequest): ReviewsRow | null {
  const one = (track: PublishingTrack) =>
    track.rejection || track.storeState || track.checkedAt ? { rejection: track.rejection ?? null, storeState: track.storeState ?? null, checkedAt: track.checkedAt?.toISOString() ?? null } : undefined;
  const row: ReviewsRow = { android: one(request.android), ios: one(request.ios) };
  return row.android || row.ios ? row : null;
}

/** 35, 36, 42 The Galaxy Store, AppGallery and Xiaomi GetApps tracks, kept as JSON (no migration for a new store). */
function moreStoresFromRow(row: MoreStoresRow | null): Pick<PublishingRequest, MoreStore> {
  const track = (value: MoreStoresRow[MoreStore]): PublishingTrack | null => {
    if (!value) return null;
    const { checkedAt, ...rest } = value;
    return { ...rest, updatedAt: value.updatedAt ? new Date(value.updatedAt) : null, ...(checkedAt ? { checkedAt: new Date(checkedAt) } : {}) };
  };
  return { galaxy: track(row?.galaxy), huawei: track(row?.huawei), xiaomi: track(row?.xiaomi) };
}

function moreStoresToRow(request: PublishingRequest): MoreStoresRow | null {
  const track = (value: PublishingTrack | null | undefined) => {
    if (!value) return null;
    const { checkedAt, ...rest } = value;
    return { ...rest, updatedAt: value.updatedAt?.toISOString() ?? null, ...(checkedAt ? { checkedAt: checkedAt.toISOString() } : {}) };
  };
  if (!request.galaxy && !request.huawei && !request.xiaomi) return null;
  return { galaxy: track(request.galaxy), huawei: track(request.huawei), xiaomi: track(request.xiaomi) };
}

function fromPublishingRequest(request: PublishingRequest): typeof schema.publishingRequests.$inferInsert {
  return {
    appId: request.appId,
    clientId: request.clientId,
    mode: request.mode,
    firebaseBy: request.firebaseBy,
    checklist: request.teamEmailFailedAt ? { ...request.checklist, [TEAM_EMAIL_FAILED]: request.teamEmailFailedAt.toISOString() } : request.checklist,
    listing: request.listing,
    androidStatus: request.android.status,
    androidNote: request.android.note,
    androidStoreUrl: request.android.storeUrl,
    androidUpdatedAt: request.android.updatedAt,
    iosStatus: request.ios.status,
    iosNote: request.ios.note,
    iosStoreUrl: request.ios.storeUrl,
    iosUpdatedAt: request.ios.updatedAt,
    moreStores: moreStoresToRow(request),
    reviews: reviewsToRow(request),
    teamNotes: request.teamNotes,
    requestedAt: request.requestedAt,
    readyAt: request.readyAt,
    createdAt: request.createdAt,
    updatedAt: request.updatedAt,
  };
}

function toBuild(row: typeof schema.builds.$inferSelect): Build {
  return {
    ...row,
    stages: row.stages as BuildStages,
    config: row.config as unknown as BuildConfig,
    storeListing: row.storeListing as unknown as StoreListing,
    artifacts: row.artifacts as Artifact[],
  };
}

/** 255 An assignment row without its scope (the app's id, or "*" for every app of the client). */
function customAppAssignmentOf({ scope: _scope, ...row }: typeof schema.customAppAssignments.$inferSelect): CustomAppAssignment {
  void _scope;
  return row;
}

/** 78.3 A team alert row without its open key. */
function teamAlertOf({ openKey: _openKey, ...row }: typeof schema.teamAlerts.$inferSelect): TeamAlert {
  void _openKey;
  return row;
}

/** 115.3 A vendor's marketplace fields, with their defaults for 105.1's restaurants. */
function vendorDefaults<T extends RestaurantInput>(input: T): T & Required<Pick<Restaurant, "kind" | "delivery" | "commissionFixed" | "taxRateBp" | "paused" | "area" | "deliveryAreas" | "delay" | "closedDates" | "vendorEdit">> {
  return {
    ...input,
    kind: input.kind ?? "restaurant",
    delivery: input.delivery ?? null,
    commissionFixed: input.commissionFixed ?? null,
    taxRateBp: input.taxRateBp ?? null,
    paused: input.paused ?? false,
    area: input.area ?? null,
    deliveryAreas: input.deliveryAreas ?? null,
    delay: input.delay ?? null,
    closedDates: input.closedDates ?? null,
    vendorEdit: input.vendorEdit ?? null,
  };
}

/** 133 An add-on row as the store returns it (the amount as a number). */
function yallaCodeRow(code: YallaCode): typeof schema.yallaCodes.$inferInsert {
  return { ...code, releases: code.releases.map((d) => d.toISOString()) };
}

function yallaCodeOf(row: typeof schema.yallaCodes.$inferSelect): YallaCode {
  const releases = Array.isArray(row.releases) ? row.releases.map((d) => new Date(d)).filter((d) => !Number.isNaN(d.getTime())) : [];
  return { ...row, releases };
}

function appAddonOf(row: typeof schema.appAddons.$inferSelect): AppAddon {
  return { ...row, amount: row.amount === null ? null : Number(row.amount) };
}

/** 272 A website order as its row. */
function siteOrderRow(input: SiteOrderInput, now: Date): typeof schema.siteOrders.$inferInsert {
  const { group, subtotalMinor, shippingMinor, discountMinor, taxMinor, refundedMinor, lines, customer, shipping, ...rest } = input;
  return { ...rest, listGroup: group, details: { subtotalMinor, shippingMinor, discountMinor, taxMinor, refundedMinor, lines, customer, shipping }, createdAt: now, updatedAt: now, notifiedAt: null };
}

/** 272 A website order's row as the order. */
function siteOrderOf(row: typeof schema.siteOrders.$inferSelect): SiteOrder {
  const { listGroup, details, ...rest } = row;
  return { ...rest, group: listGroup ?? null, ...details };
}
