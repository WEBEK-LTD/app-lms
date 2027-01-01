// 106 Studio Market
import type { ClickGroup, DayRange, HitEnd, PageGroup, SiteArea, SiteHit, SiteVisit, SpeedRow, VisitFilter, VisitGroup, VisitKey, VisitTotals } from "../site-analytics/types";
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
import type { CatalogOrderLine } from "./types";
import { planFitsSection, type Plan } from "../plans";
import { cancelledVendors } from "./vendor-parts";
import type { ProductReview, ProductReviewInput, ProductReviewPatch, ShopWishlistItem, StockAlert } from "./types";
import type { Agency, AgencyAddressPatch, AgencyApplication, AgencyApplicationStatus, AgencyInput, AgencyLedgerEntry, AgencyPatch, AgencyPerson, AgencySale, Client as AgencyClient } from "./types";
import type { MarketDiscount, MarketDiscountKind } from "./types";
import type { YallaCode, YallaCodePatch, YallaCodeSite, YallaDownload, YallaEntitlement, YallaGrant, YallaProduct, YallaSiteBind } from "../yalla/types";
import type { Contract, ContractCode, ContractEvent, ContractFilter, ContractSignature, ContractStatus, ContractSync, ContractTemplate, ContractTemplateReview, ContractVersion, ContractVersionStatus } from "../contracts/types";
import { clientAccountState, longestLicense } from "../license/status";
import { newId } from "../crypto/tokens";
import { SAMPLE_RIDER_NAME } from "../rides/sample";
import { membershipActive, membershipFreezeSet, membershipToUse } from "../bookings/memberships";
import type { AnalyticsDailyRecord, AnalyticsDailyRow, AnalyticsEventRow, AnalyticsMetric } from "../analytics/types";
import { keptPaymentFact, paymentFact, type AppFact, type BuildFact, type ClientFact, type CommissionFact, type CrashRuns, type MailHour, type MailTotals, type NoticeMailHour, type PaymentFact, type ProductDayCounts, type PublishingFact, type UsageByApp, type UsageByDay, type UsageByKey, type UsageQuery } from "./business-types";
import { websiteOf } from "../app/website";
import type { AppAuthKey, AppLayoutRecord, AppLayoutVersion, AppLayoutVersionSummary, OwnFont, PendingPayment, SavedSection, StudioTemplate, StudioDesign, StoreProduct, StorePurchaseRecord, StorePurchaseEvent, StoreBillingItem, BillingSession } from "./types";
import type { CampaignSend, HostedCart, HostedOrderWatch, NotificationCampaign, NotificationCampaignPatch, NotificationCampaignStatus } from "./types";
import type { LoyaltyEntry, LoyaltyReason } from "./types";
import type { AppStory, GiftOccasion, StoreDelivery, StoreFlashSale, StoreOffer, StorePlatformOrder, StorePlatformOrderStatus } from "./types";
import type { StoreWheel, StoreWheelSpin } from "./types";
import type { StoreLive, StoreLiveReminder } from "./types";
import type { YallappSubscription } from "./types";
import type { StoreGroup, StoreGroupDeal, StoreGroupJoin, StoreGroupMember, StoreGroupMemberOutcome, StoreGroupPlace, StoreGroupStatus } from "./types";
import type { AppFirebaseApp, FirebaseAppPlatform, FirebaseAppVariant, FirebaseProject, PlatformKeyPurpose, PlatformSigningKey } from "./types";
import { firebaseAppOrder } from "../firebase/order";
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
import { ACTIVE_BOOKING_STATUSES, pushAudienceHas, type PushAudience } from "./types";
import type {
  Activation,
  App,
  Asset,
  Build,
  BuildFiles,
  BuildHead,
  BuildVariant,
  BuildStatus,
  Client,
  HostedChallenge,
  HostedDevice,
  HostedNotification,
  CatalogCategory,
  LangText,
  CatalogOrder,
  CatalogOrderPatch,
  CatalogOrderStatus,
  CatalogProduct,
  CatalogProductInput,
  PlatformSetting,
  PlatformSettingKey,
  PlatformSettingValues,
  HostedRefreshToken,
  HostedUser,
  HostedUserPatch,
  License,
  OwnerNotice,
  OwnerNoticeKind,
  OwnerNoticePatch,
  PluginProduct,
  PluginRelease,
  ResetToken,
  User,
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
  AdminMember,
  AccountManagerCall,
  AccountManagerCallInput,
  AccountManagerCallPatch,
  AccountManagerCallStatus,
  PrimeAlerts,
  PrimeGift,
  StaffProfile,
  AdminMemberRow,
  AuditEntry,
  AuditQuery,
} from "./types";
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
// 11.3, 11.4, 11.6 and 11.8
import type { Announcement, AnnouncementPatch, Coupon, CouponPatch, CouponRedemption, EmailTemplateRecord, SiteContentRecord } from "./types";
import type { CustomApp, CustomAppAssignment, CustomAppLook, CustomAppPatch } from "./types";
import { BEDO_PRO_SEED } from "../custom-apps/seed";

// 23 News & blog
import type { Article, ArticleCategory, ArticleInput, NewsSettings } from "./types";
// 28 Events & tickets
import type { CheckInResult, EventInput, EventRecord, EventSettings, EventTicket, TicketClaim, TicketClaimRefusal, TicketType, TicketTypeInput } from "./types";
// 29 Charity & donations
import type { Campaign, CampaignInput, Donation, DonationInput, DonationPatch, DonationSettings, DonationStatus } from "./types";
import type { Courier, CourierInput, CourierPatch, DeliveryService, DeliveryServiceInput, DeliverySettings, Shipment, ShipmentInput, ShipmentPatch, ShipmentQuery, ShipmentStatus } from "./types";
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
// 113.9 Universities
import type { UniAttendance, UniCourse, UniDepartment, UniEnrolment, UniEnrolmentStatus, UniFaculty, UniProgram, UniRegistration, UniRegistrationStatus, UniSection, UniSettings, UniStudent, UniTerm } from "./types";
import type { Ride, RideInput, RidePatch, RideQuery, RideStatementRow, RideStatus, VehicleType, VehicleTypeInput } from "./types";
// 10.7 Listings
import type { Listing, ListingFavorite, ListingInput, ListingInquiry, ListingInquiryMessage, ListingInquiryRow, ListingInquiryStatus, ListingSettings } from "./types";
import type { TradeInRequest, TradeInStatus } from "./types";
import type { PublishingEvent, PublishingRequest } from "./types";
import type { ChatConversation, ChatConversationKind, ChatConversationPatch, ChatMember, ChatMemberSource, ChatMessage, ChatParticipant, ChatReport, ChatReportOutcome, ChatSession, ChatUploadInfo } from "./types";
import type { AppError, ClientMilestone, JobRun, MilestoneKind, ProductDay, RekeyCell, TeamAlert, TeamAlertKind, WatchedJob } from "./types";
import { candidatesIn, needsRekey } from "../crypto/rekey";
import type { OwnerDevice, OwnerDevicePatch, OwnerPushSounds, OwnerSessionRow } from "./types";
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
import { mailEventStatsOf } from "../mailing/stats";
import type { TeamActivity, TeamInvitation, TeamInvitationPatch, TeamMember, TeamMemberRow } from "./types";
import type { BookingAppointmentMove, PaidTotals, ScheduledNotification, ScheduledNotificationPatch, ScheduledNotificationStatus } from "./types";
import type { DemoPurgeCounts } from "./types";
import type { AccountDeletionClose, AccountDeletionRequest, AccountDeletionStatus } from "./types";
import type { FileRequest, FileRequestAnswer, FileRequestStatus } from "./types";
import type { AppDeletion, AppDeletionStatus, AppMoveRequest, AppMoveStatus, KeptBillingRecord } from "./types";
import { assetIdsIn } from "./asset-ids";
import type { CourseAnswer, CourseAnswerInput, CourseQuestion, CourseQuestionInput, CourseQuestionStatus, CourseReview, CourseReviewPatch, MemberCheckIn } from "./types";
// 46 Links and crash reports
import type { AppLinkTarget, CrashIssue, CrashIssueStatus, CrashReportInput } from "./types";
import type { ApiWebhook, ApiWebhookEvent, ApiWebhookPatch } from "./types";
import type { PaymentRefund, RefundKind } from "./types";
import type { CouponClaimLimits, UserSession, UserTwoFactor } from "./types";
import { mergeCrash } from "../crashes/report";
import { categoryOrder } from "../catalog/bulk";
import { storyOrder } from "../stories/order";
// 51 Media and storage
import type { MediaFile, MediaFilePatch, MediaKind, MediaStatus, StoragePack, StoragePackPatch } from "./types";
import type { AddonTaskStatus, AppAddon, AppAddonPatch } from "../addons/types";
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
import { flightIdsOf, holdsOf, holdsOn } from "../travel/holds";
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
import { rentalHoldsOn, testDriveHolding, testDriveWindow } from "../showroom/holds";

const clone = <T>(value: T): T => structuredClone(value);

/** 79.2 Where each listed cell of a store is, to write it back (kept out of the store's own fields). */
const rekeySlots = new WeakMap<object, Map<string, { get(): unknown; set(text: string): void }>>();
const slotId = (cell: Pick<RekeyCell, "table" | "key" | "column">) => `${cell.table}|${cell.key}|${cell.column}`;

/** 64 The same instant, or both missing (a null-safe comparison, as `<=>`). */
const sameTime = (a: Date | null, b: Date | null): boolean => (a === null || b === null ? a === b : a.getTime() === b.getTime());

/**
 * In-memory store for tests and local runs (YALLAPP_DATA=memory).
 * Data lives as long as the process. Values are cloned on the way in and out
 * so callers can't mutate stored records by accident, as with a real database.
 */
export class MemoryStore implements DataStore {
  private users = new Map<string, User>();
  private clients = new Map<string, Client>();
  private licenses = new Map<string, License>();
  private activations = new Map<string, Activation>();
  private apps = new Map<string, App>();
  private builds = new Map<string, Build>();
  private releases = new Map<string, PluginRelease>();
  private assets = new Map<string, Asset>();
  private resetTokens = new Map<string, ResetToken>();
  private rateLimits = new Map<string, { windowStart: number; hits: number }>();
  private hostedUsers = new Map<number, HostedUser>();
  /** 118 Passwords of Studio apps' users, by user ID. */
  private hostedPasswords = new Map<number, { appId: string; hash: string; updatedAt: Date }>();
  private hostedDevices = new Map<string, HostedDevice>();
  private hostedTokens = new Map<string, HostedRefreshToken>();
  // 34
  private appAuthKeys = new Map<string, AppAuthKey>();
  private hostedChallenges = new Map<string, HostedChallenge>();
  private hostedNotifications = new Map<number, HostedNotification>();
  private notificationRecipients = new Map<number, Set<number>>();
  private nextHostedUserId = 1;
  private nextHostedNotificationId = 1;
  private catalogCategories = new Map<number, CatalogCategory>();
  private catalogProducts = new Map<number, CatalogProduct>();
  private catalogOrders = new Map<number, CatalogOrder>();
  private nextCatalogId = 1;
  private platformSettings = new Map<PlatformSettingKey, PlatformSetting>();
  private planPayments = new Map<string, PlanPayment>();
  private bookingAppointments = new Map<number, BookingAppointment>();
  private nextBookingId = 1;
  // 27 Classes and memberships
  private classSessions = new Map<number, ClassSession>();
  private classBookings = new Map<number, ClassBooking>();
  private memberships = new Map<number, Membership>();
  private nextClassId = 1;
  private courseEnrollments: CourseEnrollment[] = [];
  /** 123 Seconds learned, by `appId|userId|day|courseId`. */
  private learning = new Map<string, number>();
  private lessonProgress = new Map<string, LessonProgress>();
  // 90.1
  private quizAttempts: QuizAttempt[] = [];
  private assignmentSubmissions: AssignmentSubmission[] = [];
  // 113.7
  private lessonNotes = new Map<number, LessonNote>();
  private nextLessonNoteId = 1;
  private lessonBookmarks = new Map<string, LessonBookmark>();
  private catalogCoupons: CatalogCoupon[] = [];
  // 44 Analytics: raw events, and daily totals keyed by app, day, metric and key.
  private analyticsEvents: AnalyticsEventRow[] = [];
  private analyticsDaily = new Map<string, AnalyticsDailyRecord & { appId: string }>();

  async createUser(input: { email: string; name: string; passwordHash: string | null; now: Date }): Promise<User> {
    const email = input.email.toLowerCase();
    for (const user of this.users.values()) {
      if (user.email === email) throw new DuplicateEmailError();
    }
    const user: User = {
      id: newId(),
      email,
      name: input.name,
      passwordHash: input.passwordHash,
      sessionVersion: 1,
      createdAt: input.now,
      updatedAt: input.now,
      lastSignInAt: null,
      language: null,
      emailVerifiedAt: null,
    };
    this.users.set(user.id, clone(user));
    return clone(user);
  }

  async getUserById(id: string): Promise<User | null> {
    const user = this.users.get(id);
    return user ? clone(user) : null;
  }

  async getUserByEmail(email: string): Promise<User | null> {
    const wanted = email.toLowerCase();
    for (const user of this.users.values()) {
      if (user.email === wanted) return clone(user);
    }
    return null;
  }

  async updateUser(id: string, patch: UserPatch, now: Date): Promise<void> {
    const user = this.users.get(id);
    if (user) this.users.set(id, clone({ ...user, ...patch, updatedAt: now }));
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
    this.clients.set(client.id, clone(client));
    return clone(client);
  }

  async getClientById(id: string): Promise<Client | null> {
    const client = this.clients.get(id);
    return client ? clone(client) : null;
  }

  async listClientsByIds(ids: string[]): Promise<Client[]> {
    return [...new Set(ids)].flatMap((id) => {
      const client = this.clients.get(id);
      return client ? [clone(client)] : [];
    });
  }

  async getClientByUserId(userId: string): Promise<Client | null> {
    for (const client of this.clients.values()) {
      if (client.userId === userId) return clone(client);
    }
    return null;
  }

  async updateClient(id: string, patch: ClientPatch, now: Date): Promise<void> {
    const client = this.clients.get(id);
    if (client) this.clients.set(id, clone({ ...client, ...patch, updatedAt: now }));
  }

  // 92 Agencies

  private agencies = new Map<string, Agency>();

  async createAgency(input: AgencyInput, now: Date): Promise<Agency | null> {
    if ([...this.agencies.values()].some((a) => a.clientId === input.clientId) || !this.clients.has(input.clientId)) return null;
    const agency: Agency = { ...input, id: newId(), createdAt: now, updatedAt: now, endedAt: null, sales: null, brand: null, whiteLabelOn: false, domain: null, domainLive: false, subdomain: null, messaging: null };
    this.agencies.set(agency.id, clone(agency));
    return clone(agency);
  }

  async getAgency(id: string): Promise<Agency | null> {
    const agency = this.agencies.get(id);
    return agency ? clone(agency) : null;
  }

  async getAgencyByClient(clientId: string): Promise<Agency | null> {
    const agency = [...this.agencies.values()].find((a) => a.clientId === clientId);
    return agency ? clone(agency) : null;
  }

  async listAgencies(): Promise<Agency[]> {
    return [...this.agencies.values()].sort((a, b) => a.name.localeCompare(b.name) || a.id.localeCompare(b.id)).map(clone);
  }

  async updateAgency(id: string, patch: AgencyPatch, now: Date): Promise<void> {
    const agency = this.agencies.get(id);
    if (agency) this.agencies.set(id, clone({ ...agency, ...patch, updatedAt: now }));
  }

  async setAgencyAddress(id: string, patch: AgencyAddressPatch, now: Date): Promise<boolean> {
    const agency = this.agencies.get(id);
    if (!agency) return false;
    const others = [...this.agencies.values()].filter((a) => a.id !== id);
    if (patch.domain && others.some((a) => a.domain === patch.domain)) return false;
    if (patch.subdomain && others.some((a) => a.subdomain === patch.subdomain)) return false;
    const domainLive = patch.domain !== undefined && patch.domain !== agency.domain ? false : agency.domainLive;
    this.agencies.set(id, clone({ ...agency, ...patch, domainLive, updatedAt: now }));
    return true;
  }

  async getAgencyByDomain(domain: string): Promise<Agency | null> {
    const agency = [...this.agencies.values()].find((a) => a.domain === domain);
    return agency ? clone(agency) : null;
  }

  async getAgencyBySubdomain(subdomain: string): Promise<Agency | null> {
    const agency = [...this.agencies.values()].find((a) => a.subdomain === subdomain);
    return agency ? clone(agency) : null;
  }

  async listAgencyClients(agencyId: string): Promise<AgencyClient[]> {
    return [...this.clients.values()]
      .filter((c) => c.agencyId === agencyId)
      .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime() || a.id.localeCompare(b.id))
      .map(clone);
  }

  async listAgencyPeople(agencyIds: string[]): Promise<AgencyPerson[]> {
    const under = (client: Client) => !!client.agencyId && agencyIds.includes(client.agencyId);
    const people: AgencyPerson[] = [];
    for (const client of [...this.clients.values()].filter(under)) {
      const owner = this.users.get(client.userId);
      if (owner) people.push({ email: owner.email, team: false, ownAccount: false });
      for (const { user } of await this.listTeamMembers(client.id)) {
        const own = await this.getClientByUserId(user.id);
        people.push({ email: user.email, team: true, ownAccount: own !== null && !under(own) });
      }
    }
    return people;
  }

  // 92.5 An agency's balance, line by line.
  private agencyLedger: AgencyLedgerEntry[] = [];

  async listAgencyLedger(agencyId: string, limit: number): Promise<AgencyLedgerEntry[]> {
    return this.agencyLedger
      .filter((e) => e.agencyId === agencyId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime() || b.id.localeCompare(a.id))
      .slice(0, limit)
      .map(clone);
  }

  async agencyBalances(agencyId: string): Promise<Record<string, number>> {
    return this.balancesOf(agencyId);
  }

  private balancesOf(agencyId: string): Record<string, number> {
    const balances: Record<string, number> = {};
    for (const e of this.agencyLedger) if (e.agencyId === agencyId) balances[e.currency] = (balances[e.currency] ?? 0) + e.amountCents;
    return balances;
  }

  async addAgencyLedgerEntry(entry: AgencyLedgerEntry): Promise<boolean> {
    if (!this.agencies.has(entry.agencyId)) return false;
    if (entry.planPaymentId && this.agencyLedger.some((e) => e.planPaymentId === entry.planPaymentId)) return false;
    this.agencyLedger.push(clone(entry));
    return true;
  }

  async payFromAgencyBalance(entry: AgencyLedgerEntry | null, payment: PlanPayment, saleId?: string): Promise<boolean> {
    const agencyId = entry?.agencyId ?? payment.agencyId;
    if (!agencyId || !this.agencies.has(agencyId) || (entry && entry.amountCents >= 0)) return false;
    // No await between counting and writing, as MySQL's lock on the agency's row.
    if (entry && (this.balancesOf(agencyId)[entry.currency] ?? 0) + entry.amountCents < 0) return false;
    const sale = saleId ? this.agencySales.get(saleId) : null;
    if (saleId && (!sale || sale.status !== "paid" || sale.planPaymentId)) return false;
    this.planPayments.set(payment.id, clone(payment));
    if (sale) this.agencySales.set(sale.id, { ...sale, planPaymentId: payment.id, startedAt: payment.createdAt });
    if (entry) this.agencyLedger.push(clone({ ...entry, planPaymentId: payment.id }));
    return true;
  }

  // 92.6 Clients' plans paid to their agency.
  private agencySales = new Map<string, AgencySale>();

  async createAgencySale(sale: AgencySale): Promise<void> {
    if (sale.tokenHash && [...this.agencySales.values()].some((s) => s.tokenHash === sale.tokenHash)) throw new Error("Duplicate sale token");
    this.agencySales.set(sale.id, clone(sale));
  }

  async getAgencySale(id: string): Promise<AgencySale | null> {
    const sale = this.agencySales.get(id);
    return sale ? clone(sale) : null;
  }

  async getAgencySaleByToken(tokenHash: string): Promise<AgencySale | null> {
    const sale = [...this.agencySales.values()].find((s) => s.tokenHash === tokenHash);
    return sale ? clone(sale) : null;
  }

  async listAgencySales(input: { agencyId?: string; clientId?: string; appId?: string; status?: AgencySale["status"]; startedAfter?: Date; startedBefore?: Date; limit: number }): Promise<AgencySale[]> {
    return [...this.agencySales.values()]
      .filter((s) => (!input.agencyId || s.agencyId === input.agencyId) && (!input.clientId || s.clientId === input.clientId) && (!input.appId || s.appId === input.appId))
      .filter((s) => (!input.status || s.status === input.status) && (!input.startedAfter || s.createdAt >= input.startedAfter) && (!input.startedBefore || s.createdAt <= input.startedBefore))
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime() || b.id.localeCompare(a.id))
      .slice(0, input.limit)
      .map(clone);
  }

  async settleAgencySale(id: string, patch: { status: "paid" | "cancelled" | "failed"; paymentId?: string | null; confirmedBy?: string | null }, now: Date): Promise<boolean> {
    const sale = this.agencySales.get(id);
    if (!sale || sale.status !== "pending") return false;
    this.agencySales.set(id, {
      ...sale,
      status: patch.status,
      paymentId: patch.paymentId ?? sale.paymentId,
      confirmedBy: patch.confirmedBy ?? sale.confirmedBy,
      paidAt: patch.status === "paid" ? now : sale.paidAt,
    });
    return true;
  }

  async startAgencySale(id: string, planPaymentId: string, now: Date): Promise<boolean> {
    const sale = this.agencySales.get(id);
    if (!sale || sale.status !== "paid" || sale.planPaymentId) return false;
    if ([...this.agencySales.values()].some((s) => s.planPaymentId === planPaymentId)) return false;
    this.agencySales.set(id, { ...sale, planPaymentId, startedAt: now });
    return true;
  }

  // 92.11 Applications from the resellers page.
  private agencyApplications = new Map<string, AgencyApplication>();

  async createAgencyApplication(application: AgencyApplication): Promise<void> {
    if (this.agencyApplications.has(application.id)) throw new Error("Duplicate agency application");
    this.agencyApplications.set(application.id, clone(application));
  }

  async getAgencyApplication(id: string): Promise<AgencyApplication | null> {
    const application = this.agencyApplications.get(id);
    return application ? clone(application) : null;
  }

  async listAgencyApplications(input: { status?: AgencyApplicationStatus; limit: number }): Promise<AgencyApplication[]> {
    return [...this.agencyApplications.values()]
      .filter((a) => !input.status || a.status === input.status)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime() || b.id.localeCompare(a.id))
      .slice(0, input.limit)
      .map(clone);
  }

  async countAgencyApplications(): Promise<Record<AgencyApplicationStatus, number>> {
    const counts: Record<AgencyApplicationStatus, number> = { new: 0, contacted: 0, accepted: 0, declined: 0 };
    for (const a of this.agencyApplications.values()) counts[a.status] += 1;
    return counts;
  }

  async setAgencyApplicationStatus(id: string, patch: { status: AgencyApplicationStatus; by: string }, now: Date): Promise<boolean> {
    const application = this.agencyApplications.get(id);
    if (!application) return false;
    this.agencyApplications.set(id, { ...application, status: patch.status, statusBy: patch.by, statusAt: now });
    return true;
  }

  private appsOf(clientId: string): App[] {
    return [...this.apps.values()]
      .filter((a) => a.clientId === clientId)
      .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime() || a.id.localeCompare(b.id));
  }

  private rowFor(client: Client): ClientRow | null {
    const user = this.users.get(client.userId);
    if (!user) return null;
    const licenses = this.liveLicenses().filter((l) => l.clientId === client.id);
    const entry = (app: App | null): ClientAppRow => {
      const license = licenses.find((l) => l.appId === (app?.id ?? null)) ?? null;
      const latestBuild = app ? ([...this.builds.values()].filter((b) => b.appId === app.id).sort((a, b) => b.number - a.number)[0] ?? null) : null;
      return {
        app: app ? clone(app) : null,
        license: license ? clone(license) : null,
        activation: license ? clone(this.activations.get(license.id) ?? null) : null,
        latestBuild: latestBuild ? clone(latestBuild) : null,
      };
    };
    const apps = this.appsOf(client.id).map(entry);
    if (licenses.some((l) => l.appId === null)) apps.push(entry(null));
    const longest = longestLicense(licenses);
    return { client: clone(client), user: clone(user), license: longest ? clone(longest) : null, apps };
  }

  async listClients(input: { filter: ClientFilter; query?: string; ids?: string[]; now: Date }): Promise<ClientRow[]> {
    const query = input.query?.trim().toLowerCase();
    const rows: ClientRow[] = [];
    for (const client of this.clients.values()) {
      if (input.ids && !input.ids.includes(client.id)) continue;
      const row = this.rowFor(client);
      if (!row) continue;
      if (input.filter !== "all" && clientAccountState(row.client, row.license ? [row.license] : [], input.now) !== input.filter) continue;
      if (query) {
        const haystack = [row.user.name, row.user.email, row.client.whatsapp, row.client.siteUrl].join(" ").toLowerCase();
        if (!haystack.includes(query)) continue;
      }
      rows.push(row);
    }
    return rows.sort((a, b) => b.client.createdAt.getTime() - a.client.createdAt.getTime());
  }

  async listSetupRequests(): Promise<SetupRequestRow[]> {
    const rows: SetupRequestRow[] = [];
    for (const app of this.apps.values()) {
      if (app.backend !== "setup_requested") continue;
      const client = this.clients.get(app.clientId);
      const user = client ? this.users.get(client.userId) : undefined;
      if (client && user) rows.push({ client: clone(client), user: clone(user), app: clone(app) });
    }
    return rows.sort((a, b) => (a.app.setupRequestedAt?.getTime() ?? 0) - (b.app.setupRequestedAt?.getTime() ?? 0));
  }

  async countClients(now: Date): Promise<Record<ClientFilter, number>> {
    const counts: Record<ClientFilter, number> = { all: 0, pending: 0, active: 0, expired: 0 };
    for (const client of this.clients.values()) {
      const state = clientAccountState(client, this.liveLicenses().filter((l) => l.clientId === client.id), now);
      counts.all += 1;
      if (state !== "suspended") counts[state] += 1;
    }
    return counts;
  }

  async createLicense(license: License): Promise<void> {
    this.addLicense(license);
  }

  private addLicense(license: License): void {
    for (const existing of this.licenses.values()) {
      if (license.appId !== null && existing.appId === license.appId) throw new Error("App already has a license");
      if (license.appId === null && existing.clientId === license.clientId && existing.appId === null) throw new Error("Client already has a license without an app");
      if (existing.keyHash === license.keyHash) throw new Error("Duplicate license key");
    }
    if (license.appId !== null && this.apps.get(license.appId)?.clientId !== license.clientId) throw new Error("The app isn't the client's");
    this.licenses.set(license.id, clone(license));
  }

  async getLicenseById(id: string): Promise<License | null> {
    const license = this.licenses.get(id);
    return license ? clone(license) : null;
  }

  /** 73 Licenses of apps that aren't deleted (and those given before the first app). */
  private liveLicenses(): License[] {
    return [...this.licenses.values()].filter((l) => l.appId === null || !this.deletedApps.has(l.appId));
  }

  async getLicenseForApp(clientId: string, appId: string | null): Promise<License | null> {
    for (const license of this.liveLicenses()) {
      if (license.clientId === clientId && license.appId === appId) return clone(license);
    }
    return null;
  }

  async listLicensesByClient(clientId: string): Promise<License[]> {
    return this.liveLicenses()
      .filter((l) => l.clientId === clientId)
      .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime())
      .map(clone);
  }

  async getLicenseByHash(keyHash: string): Promise<License | null> {
    for (const license of this.liveLicenses()) {
      if (license.keyHash === keyHash) return clone(license);
    }
    return null;
  }

  async updateLicense(id: string, patch: LicensePatch, now: Date): Promise<void> {
    const license = this.licenses.get(id);
    if (license) this.licenses.set(id, clone({ ...license, ...patch, updatedAt: now }));
  }

  async changeLicense(read: LicenseRead, patch: LicensePatch, now: Date): Promise<boolean> {
    return this.writeLicenseAsRead(read, patch, now);
  }

  async giveLicenseTime(paymentId: string, change: ({ create: License } | { read: LicenseRead; patch: LicensePatch }) & { packs?: PackChange[] }, now: Date): Promise<TimeGiven> {
    return this.givePaymentTime(paymentId, now, () => {
      if ("read" in change) {
        if (!this.writeLicenseAsRead(change.read, change.patch, now)) return false;
      } else {
        const { create } = change;
        if ([...this.licenses.values()].some((l) => (create.appId ? l.appId === create.appId : l.appId === null && l.clientId === create.clientId))) return false;
        if (create.appId === null && this.appsOf(create.clientId).some((a) => planFitsSection(create.plan, a.section))) return false;
        this.addLicense(create);
      }
      this.writePacks(change.packs ?? []);
      return true;
    });
  }

  private writePacks(packs: PackChange[]): void {
    for (const pack of packs) {
      if ("create" in pack) {
        this.storagePacks.set(pack.create.id, clone(pack.create));
        continue;
      }
      const had = this.storagePacks.get(pack.id);
      if (had) this.storagePacks.set(pack.id, { ...had, ...clone(pack.patch) });
    }
  }

  private writeLicenseAsRead(read: LicenseRead, patch: LicensePatch, now: Date): boolean {
    const license = this.licenses.get(read.id);
    const time = (date: Date | null | undefined) => date?.getTime() ?? null;
    if (
      !license ||
      license.plan !== read.plan ||
      time(license.expiresAt) !== time(read.expiresAt) ||
      (license.nextPlan ?? null) !== (read.nextPlan ?? null) ||
      time(license.nextPlanAt) !== time(read.nextPlanAt)
    ) {
      return false;
    }
    this.licenses.set(read.id, clone({ ...license, ...patch, updatedAt: now }));
    return true;
  }

  /** 291.12 Marks the payment as added and writes what it's added to, both or neither: no await in between, as MySQL's transaction. */
  private givePaymentTime(paymentId: string, now: Date, write: () => boolean): TimeGiven {
    const payment = this.planPayments.get(paymentId);
    if (!payment || payment.givenAt) return "before";
    if (!write()) return "changed";
    this.planPayments.set(paymentId, { ...payment, givenAt: now });
    return "given";
  }

  async listLicensesEndedBetween(from: Date, to: Date): Promise<License[]> {
    return this.liveLicenses()
      .filter((l) => l.appId !== null && l.expiresAt.getTime() > from.getTime() && l.expiresAt.getTime() <= to.getTime())
      .sort((a, b) => a.expiresAt.getTime() - b.expiresAt.getTime())
      .map(clone);
  }

  async claimLicenseEndRefresh(licenseId: string, expiresAt: Date, now: Date): Promise<boolean> {
    const license = this.licenses.get(licenseId);
    if (!license || license.expiresAt.getTime() !== expiresAt.getTime() || expiresAt.getTime() > now.getTime()) return false;
    if (license.endRefreshedFor && license.endRefreshedFor.getTime() === expiresAt.getTime()) return false;
    this.licenses.set(licenseId, clone({ ...license, endRefreshedFor: new Date(expiresAt) }));
    return true;
  }

  async getActivation(licenseId: string): Promise<Activation | null> {
    const activation = this.activations.get(licenseId);
    return activation ? clone(activation) : null;
  }

  async claimActivation(activation: Activation): Promise<ClaimResult> {
    const existing = this.activations.get(activation.licenseId);
    if (existing && existing.siteUrl !== activation.siteUrl) return { ok: false, existing: clone(existing) };
    const next: Activation = existing
      ? {
          ...existing,
          siteUrlRaw: activation.siteUrlRaw,
          pluginVersion: activation.pluginVersion,
          wpVersion: activation.wpVersion,
          lms: activation.lms,
          store: activation.store,
          bookings: activation.bookings,
          lastCheckedAt: activation.lastCheckedAt,
        }
      : activation;
    this.activations.set(activation.licenseId, clone(next));
    return { ok: true, activation: clone(next) };
  }

  async touchActivation(
    licenseId: string,
    patch: Pick<Activation, "pluginVersion" | "wpVersion" | "lms" | "store" | "bookings" | "lastCheckedAt">,
  ): Promise<void> {
    const activation = this.activations.get(licenseId);
    if (activation) this.activations.set(licenseId, clone({ ...activation, ...patch }));
  }

  async deleteActivation(licenseId: string): Promise<void> {
    this.activations.delete(licenseId);
  }

  async createApp(app: App): Promise<void> {
    if (this.apps.has(app.id) || this.deletedApps.has(app.id)) throw new Error("Duplicate app ID");
    // 103R.3 A Studio project is on Studio's own plans: the first regular app takes what came before it, 323 but a Studio plan is the first project's.
    const first = this.appsOf(app.clientId).every((a) => (a.section === "studio") !== (app.section === "studio"));
    this.apps.set(app.id, clone(app));
    if (!first) return;
    const its = (row: { clientId: string; appId: string | null; plan?: Plan | null }) =>
      row.clientId === app.clientId && row.appId === null && (row.plan ? planFitsSection(row.plan, app.section) : app.section !== "studio");
    // The account's first app takes what was paid and given before it existed.
    let waited = app.section !== "studio";
    for (const [id, license] of this.licenses) {
      if (!its(license)) continue;
      this.licenses.set(id, { ...license, appId: app.id });
      waited = true;
    }
    for (const [id, payment] of this.planPayments) {
      // 323 With no Studio plan waiting, what is paid and given was a deleted project's: it stays without one.
      if (its(payment) && (waited || payment.status === "pending" || payment.undeliveredSince)) this.planPayments.set(id, { ...payment, appId: app.id });
    }
    // 291.12 And what renews it: shown on the app's page, stopped with it.
    for (const [id, s] of this.yallappSubscriptions) {
      if (its(s)) this.yallappSubscriptions.set(id, { ...s, appId: app.id });
    }
  }

  async listAppsByClient(clientId: string): Promise<App[]> {
    return this.appsOf(clientId).map(clone);
  }

  async getAppById(id: string): Promise<App | null> {
    const app = this.apps.get(id);
    return app ? clone(app) : null;
  }

  async updateApp(id: string, patch: AppPatch, now: Date): Promise<void> {
    const app = this.apps.get(id);
    if (app) this.apps.set(id, clone({ ...app, ...patch, updatedAt: now }));
  }

  async claimDownloadSlug(appId: string, slug: string, now: Date): Promise<"claimed" | "taken" | "has"> {
    const app = this.apps.get(appId);
    if (!app || app.downloadSlug) return "has";
    // No await between the read and the write: one call at a time takes it.
    if ([...this.apps.values(), ...this.deletedApps.values()].some((a) => a.downloadSlug === slug)) return "taken";
    this.apps.set(appId, clone({ ...app, downloadSlug: slug, updatedAt: now }));
    return "claimed";
  }

  async getAppByDownloadSlug(slug: string): Promise<App | null> {
    const app = [...this.apps.values()].find((a) => a.downloadSlug === slug);
    return app ? clone(app) : null;
  }

  async claimPublishingAccount(appId: string, accountId: string, now: Date): Promise<{ id: string | null; claimed: boolean }> {
    const app = this.apps.get(appId);
    if (!app) return { id: null, claimed: false };
    const current = app.rollout?.publishingAccount?.id;
    if (current) return { id: current, claimed: false };
    // No await between the read and the write: one call at a time takes it.
    this.apps.set(appId, clone({ ...app, rollout: { ...(app.rollout ?? {}), publishingAccount: { id: accountId, at: now.toISOString() } } }));
    return { id: accountId, claimed: true };
  }

  async saveSigningKeys(appId: string, keys: SigningKeysPatch, now: Date): Promise<boolean> {
    const app = this.apps.get(appId);
    const columns = Object.keys(keys) as SigningKeyColumn[];
    if (!app || columns.length === 0 || columns.some((column) => app[column] !== null)) return false;
    this.apps.set(appId, clone({ ...app, ...keys, updatedAt: now }));
    return true;
  }

  async createBuild(input: Omit<Build, "number" | "versionCode">, options: { exclusive?: boolean } = {}): Promise<Build> {
    const previous = [...this.builds.values()].filter((b) => b.appId === input.appId);
    if (options.exclusive && previous.some((b) => b.status === "queued" || b.status === "building")) throw new BuildRunningError();
    const number = previous.reduce((max, b) => Math.max(max, b.number), 0) + 1;
    const versionCode = previous.reduce((max, b) => Math.max(max, b.versionCode), 0) + 1;
    const build: Build = {
      ...input,
      number,
      versionCode,
      config: { ...input.config, version_code: versionCode },
    };
    this.builds.set(build.id, clone(build));
    return clone(build);
  }

  async getBuild(id: string): Promise<Build | null> {
    const build = this.builds.get(id);
    return build ? clone(build) : null;
  }

  async listBuildsByApp(appId: string, limit: number, variant: BuildVariant | "all" = "app"): Promise<Build[]> {
    return [...this.builds.values()]
      .filter((b) => b.appId === appId && (variant === "all" || (b.variant ?? "app") === variant))
      .sort((a, b) => b.number - a.number)
      .slice(0, limit)
      .map(clone);
  }

  async listBuildFiles(which: { ids: readonly string[] } | { appIds: readonly string[]; variants: readonly BuildVariant[] }): Promise<BuildFiles[]> {
    return [...this.builds.values()]
      .filter((b) => ("ids" in which ? which.ids.includes(b.id) : which.appIds.includes(b.appId) && which.variants.includes(b.variant ?? "app")))
      .sort((a, b) => b.number - a.number)
      .map((b) => clone({ id: b.id, appId: b.appId, variant: b.variant ?? "app", number: b.number, status: b.status, artifacts: b.artifacts }));
  }

  async listNewestBuilds(appIds: readonly string[], limit: number): Promise<BuildHead[]> {
    const taken = new Map<string, number>();
    return [...this.builds.values()]
      .filter((b) => appIds.includes(b.appId))
      .sort((a, b) => b.number - a.number)
      .filter((b) => {
        const of = `${b.appId}:${b.variant ?? "app"}`;
        taken.set(of, (taken.get(of) ?? 0) + 1);
        return taken.get(of)! <= limit;
      })
      .map((b) => clone({ id: b.id, appId: b.appId, variant: b.variant ?? "app", number: b.number, versionName: b.versionName, versionCode: b.versionCode, status: b.status, release: b.release ?? null, createdAt: b.createdAt, updatedAt: b.updatedAt, finishedAt: b.finishedAt }));
  }

  async listAppsWithoutMac(since: Date): Promise<string[]> {
    const builds = [...this.builds.values()].filter((b) => (b.status === "ready" || b.status === "failed") && b.failure?.code === "ios_no_mac_runner" && b.createdAt >= since);
    return [...new Set(builds.map((b) => b.appId))];
  }

  async listBuilds(input: { status?: BuildStatus; limit: number; newestFirst?: boolean }): Promise<Build[]> {
    return [...this.builds.values()]
      .filter((b) => !input.status || b.status === input.status)
      .sort((a, b) => (a.createdAt.getTime() - b.createdAt.getTime()) * (input.newestFirst ? -1 : 1))
      .slice(0, input.limit)
      .map(clone);
  }

  async updateBuild(id: string, patch: BuildPatch, now: Date): Promise<void> {
    const build = this.builds.get(id);
    if (build) this.builds.set(id, clone({ ...build, ...patch, updatedAt: now }));
  }

  async createRelease(release: PluginRelease): Promise<void> {
    for (const existing of this.releases.values()) {
      if (existing.version === release.version && existing.product === release.product) throw new Error("This version already exists");
    }
    this.releases.set(release.id, clone(release));
  }

  async getRelease(id: string): Promise<PluginRelease | null> {
    const release = this.releases.get(id);
    return release ? clone(release) : null;
  }

  async getReleaseByVersion(version: string, product: PluginProduct = "yallapp"): Promise<PluginRelease | null> {
    for (const release of this.releases.values()) {
      if (release.version === version && release.product === product) return clone(release);
    }
    return null;
  }

  async listReleases(): Promise<PluginRelease[]> {
    return [...this.releases.values()].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime()).map(clone);
  }

  async updateRelease(id: string, patch: ReleasePatch): Promise<void> {
    const release = this.releases.get(id);
    if (release) this.releases.set(id, clone({ ...release, ...patch }));
  }

  async deleteRelease(id: string): Promise<void> {
    this.releases.delete(id);
  }

  async createAsset(asset: Asset): Promise<void> {
    this.assets.set(asset.id, clone(asset));
  }

  async listAssetsByClient(clientId: string): Promise<Asset[]> {
    return [...this.assets.values()].filter((a) => a.clientId === clientId).map(clone);
  }

  async deleteAsset(id: string): Promise<void> {
    this.assets.delete(id);
  }

  async getAsset(id: string): Promise<Asset | null> {
    const asset = this.assets.get(id);
    return asset ? clone(asset) : null;
  }

  async createResetToken(token: ResetToken): Promise<void> {
    this.resetTokens.set(token.tokenHash, clone(token));
  }

  async getResetToken(tokenHash: string): Promise<ResetToken | null> {
    const token = this.resetTokens.get(tokenHash);
    return token ? clone(token) : null;
  }

  async consumeResetToken(tokenHash: string, now: Date): Promise<boolean> {
    const token = this.resetTokens.get(tokenHash);
    if (!token || token.usedAt) return false;
    this.resetTokens.set(tokenHash, { ...token, usedAt: now });
    return true;
  }

  async hitRateLimit(bucket: string, windowStart: number, _now?: Date, by = 1): Promise<number> {
    const entry = this.rateLimits.get(bucket);
    if (!entry || entry.windowStart !== windowStart) {
      this.rateLimits.set(bucket, { windowStart, hits: by });
      return by;
    }
    entry.hits += by;
    return entry.hits;
  }

  async peekRateLimit(bucket: string, windowStart: number): Promise<number> {
    const entry = this.rateLimits.get(bucket);
    return entry && entry.windowStart === windowStart ? entry.hits : 0;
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
    if (input.phone !== null && (await this.getHostedUserByPhone(input.appId, input.phone))) return null;
    if (input.username && (await this.getHostedUserByUsername(input.appId, input.username))) return null;
    if (input.phone === null && (!input.email || (await this.getHostedEmailUser(input.appId, input.email)))) return null;
    const user: HostedUser = {
      id: this.nextHostedUserId++,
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
    this.hostedUsers.set(user.id, clone(user));
    return clone(user);
  }

  async getHostedUser(appId: string, id: number): Promise<HostedUser | null> {
    const user = this.hostedUsers.get(id);
    return user && user.appId === appId ? clone(user) : null;
  }

  async getHostedUserByPhone(appId: string, phone: string): Promise<HostedUser | null> {
    for (const user of this.hostedUsers.values()) {
      if (user.appId === appId && user.phone === phone) return clone(user);
    }
    return null;
  }

  async getHostedEmailUser(appId: string, email: string): Promise<HostedUser | null> {
    for (const user of this.hostedUsers.values()) {
      if (user.appId === appId && user.phone === null && user.email === email) return clone(user);
    }
    return null;
  }

  async getHostedUserByUsername(appId: string, username: string): Promise<HostedUser | null> {
    for (const user of this.hostedUsers.values()) {
      if (user.appId === appId && user.username === username) return clone(user);
    }
    return null;
  }

  async getHostedUserPassword(appId: string, userId: number): Promise<string | null> {
    const entry = this.hostedPasswords.get(userId);
    return entry && entry.appId === appId ? entry.hash : null;
  }

  async setHostedUserPassword(appId: string, userId: number, passwordHash: string, now: Date): Promise<void> {
    const user = this.hostedUsers.get(userId);
    if (!user || user.appId !== appId) return;
    this.hostedPasswords.set(userId, { appId, hash: passwordHash, updatedAt: now });
  }

  async updateHostedUser(appId: string, id: number, patch: HostedUserPatch, now: Date): Promise<void> {
    const user = this.hostedUsers.get(id);
    if (user && user.appId === appId) this.hostedUsers.set(id, clone({ ...user, ...patch, updatedAt: now }));
  }

  async deleteHostedUser(appId: string, id: number): Promise<void> {
    const user = this.hostedUsers.get(id);
    if (!user || user.appId !== appId) return;
    this.hostedUsers.delete(id);
    this.hostedPasswords.delete(id);
    for (const device of [...this.hostedDevices.values()]) {
      if (device.userId === id) await this.deleteHostedDevice(appId, device.id);
    }
    for (const [key, n] of this.hostedNotifications) {
      if (n.userId === id) this.hostedNotifications.delete(key);
    }
    // Orders stay with the shop; they no longer belong to an account.
    for (const order of this.catalogOrders.values()) {
      if (order.appId === appId && order.userId === id) order.userId = null;
    }
    // 27 Spots in classes stay counted; memberships go with the account.
    for (const booking of this.classBookings.values()) {
      if (booking.appId === appId && booking.userId === id) booking.userId = null;
    }
    for (const [key, m] of this.memberships) if (m.appId === appId && m.userId === id) this.memberships.delete(key);
    // 63 Their check-ins, reviews, questions and answers go with the account, as in the database.
    for (const [key, c] of this.memberCheckIns) if (c.appId === appId && c.userId === id) this.memberCheckIns.delete(key);
    for (const [key, r] of this.courseReviews) if (r.appId === appId && r.userId === id) this.courseReviews.delete(key);
    // 289.15 Their spins of the shop's wheel go with the account (the codes they won stay the shop's coupons).
    // 289.17 Their reminders of the shop's lives too.
    this.storeLiveReminders = this.storeLiveReminders.filter((r) => !(r.appId === appId && r.userId === id));
    this.storeWheelSpins = this.storeWheelSpins.filter((s) => !(s.appId === appId && s.userId === id));
    // 289.16 Their places in groups go with the account, as in the database (orders made stay the shop's).
    this.storeGroupMembers = this.storeGroupMembers.filter((m) => !(m.appId === appId && m.userId === id));
    // 212 Their wishlist, product reviews and back-in-stock requests go with the account, as in the database.
    for (const [key, w] of this.shopWishlist) if (w.appId === appId && w.userId === id) this.shopWishlist.delete(key);
    for (const [key, r] of this.productReviews) if (r.appId === appId && r.userId === id) this.productReviews.delete(key);
    for (const [key, s] of this.stockAlerts) if (s.appId === appId && s.userId === id) this.stockAlerts.delete(key);
    // 105.3 Their follows and reviews of teachers go with the account; a teacher keeps their profile.
    for (const [key, f] of this.teacherFollows) if (f.appId === appId && f.userId === id) this.teacherFollows.delete(key);
    for (const p of this.schoolPeople.values()) if (p.appId === appId && p.userId === id) p.userId = null;
    for (const [key, r] of this.teacherReviews) if (r.appId === appId && r.userId === id) this.teacherReviews.delete(key);
    for (const t of this.teachers.values()) if (t.appId === appId && t.userId === id) t.userId = null;
    for (const [key, q] of this.courseQuestions) if (q.appId === appId && q.userId === id) this.deleteQuestion(key);
    for (const [key, a] of this.courseAnswers) if (a.appId === appId && a.userId === id) this.courseAnswers.delete(key);
    // 91.4 Their points go with the account.
    this.loyaltyBalances.delete(`${appId}:${id}`);
    this.loyaltyEntries = this.loyaltyEntries.filter((e) => !(e.appId === appId && e.userId === id));
    // 112.5 Their assignments go with them (MySQL: the foreign key).
    this.assignmentSubmissions = this.assignmentSubmissions.filter((s) => !(s.appId === appId && s.userId === id));
    // 113.7 and their notes and bookmarks.
    for (const [key, n] of this.lessonNotes) if (n.appId === appId && n.userId === id) this.lessonNotes.delete(key);
    for (const [key, b] of this.lessonBookmarks) if (b.appId === appId && b.userId === id) this.lessonBookmarks.delete(key);
    // 28 Tickets stay with the organiser, with their holder's name.
    for (const ticket of this.tickets.values()) {
      if (ticket.appId === appId && ticket.userId === id) ticket.userId = null;
    }
    // 29 So do donations, with the charity.
    for (const donation of this.donations.values()) {
      if (donation.appId === appId && donation.userId === id) donation.userId = null;
    }
    // 104 And shipments, with the delivery company.
    for (const shipment of this.shipments.values()) {
      if (shipment.appId === appId && shipment.userId === id) shipment.userId = null;
    }
    // 105.1 And food orders, with the company and its restaurants.
    for (const order of this.foodOrders.values()) {
      if (order.appId === appId && order.userId === id) order.userId = null;
    }
    // 105.2 And rides, with the company and its drivers.
    for (const ride of this.rides.values()) {
      if (ride.appId === appId && ride.userId === id) ride.userId = null;
    }
    this.forgetListingUser(appId, id);
  }

  async createHostedDevice(device: HostedDevice): Promise<void> {
    this.hostedDevices.set(device.id, clone(device));
  }

  async getHostedDevice(appId: string, id: string): Promise<HostedDevice | null> {
    const device = this.hostedDevices.get(id);
    return device && device.appId === appId ? clone(device) : null;
  }

  async findHostedDevice(appId: string, userId: number, deviceId: string): Promise<HostedDevice | null> {
    for (const device of this.hostedDevices.values()) {
      if (device.appId === appId && device.userId === userId && device.deviceId === deviceId) return clone(device);
    }
    return null;
  }

  async listHostedDevices(appId: string, userId: number): Promise<HostedDevice[]> {
    return [...this.hostedDevices.values()]
      .filter((d) => d.appId === appId && d.userId === userId)
      .sort((a, b) => b.lastSeenAt.getTime() - a.lastSeenAt.getTime())
      .map(clone);
  }

  async updateHostedDevice(appId: string, id: string, patch: HostedDevicePatch): Promise<void> {
    const device = this.hostedDevices.get(id);
    if (device && device.appId === appId) this.hostedDevices.set(id, clone({ ...device, ...patch }));
  }

  async listAppHostedDevices(appId: string): Promise<HostedDevice[]> {
    return [...this.hostedDevices.values()].filter((d) => d.appId === appId).map(clone);
  }

  async listHostedUserIds(appId: string): Promise<{ id: number; createdAt: Date }[]> {
    return [...this.hostedUsers.values()].filter((u) => u.appId === appId).map((u) => ({ id: u.id, createdAt: new Date(u.createdAt) }));
  }

  async listAudienceUserIds(input: { appId: string; who: "buyers" | "students" | "members"; courseId?: number | null; now: Date }): Promise<number[]> {
    const ids = new Set<number>();
    if (input.who === "buyers") {
      for (const o of this.catalogOrders.values()) if (o.appId === input.appId && o.userId !== null && o.paidAt) ids.add(o.userId);
    } else if (input.who === "students") {
      for (const e of this.courseEnrollments) if (e.appId === input.appId && (input.courseId == null || e.courseId === input.courseId)) ids.add(e.userId);
    } else {
      for (const m of this.memberships.values()) {
        if (m.appId === input.appId && m.status === "active" && (m.endsAt === null || m.endsAt > input.now)) ids.add(m.userId);
      }
    }
    return [...ids].sort((a, b) => a - b);
  }

  async deleteHostedDevice(appId: string, id: string): Promise<void> {
    const device = this.hostedDevices.get(id);
    if (!device || device.appId !== appId) return;
    this.hostedDevices.delete(id);
    for (const [hash, token] of this.hostedTokens) {
      if (token.deviceRowId === id) this.hostedTokens.delete(hash);
    }
  }

  async listHostedPushDevices(appId: string, userIds: number[] | null, audience: PushAudience = "customers"): Promise<HostedDevice[]> {
    return [...this.hostedDevices.values()]
      .filter((d) => d.appId === appId && d.pushToken && (userIds === null || userIds.includes(d.userId)) && pushAudienceHas(audience, d.appRole ?? null))
      .map(clone);
  }

  async clearHostedPushToken(appId: string, token: string): Promise<void> {
    for (const device of this.hostedDevices.values()) {
      if (device.appId === appId && device.pushToken === token) device.pushToken = null;
    }
  }

  async createHostedRefreshToken(token: HostedRefreshToken): Promise<void> {
    this.hostedTokens.set(token.tokenHash, clone(token));
  }

  async takeHostedRefreshToken(tokenHash: string): Promise<HostedRefreshToken | null> {
    const token = this.hostedTokens.get(tokenHash);
    if (!token) return null;
    this.hostedTokens.delete(tokenHash);
    return clone(token);
  }

  async createHostedChallenge(challenge: HostedChallenge): Promise<void> {
    this.hostedChallenges.set(challenge.tokenHash, clone(challenge));
  }

  async getHostedChallenge(tokenHash: string): Promise<HostedChallenge | null> {
    const challenge = this.hostedChallenges.get(tokenHash);
    return challenge ? clone(challenge) : null;
  }

  async addHostedChallengeAttempt(tokenHash: string): Promise<number> {
    const challenge = this.hostedChallenges.get(tokenHash);
    if (!challenge) return Number.MAX_SAFE_INTEGER;
    challenge.attempts += 1;
    return challenge.attempts;
  }

  async deleteHostedChallenge(tokenHash: string): Promise<void> {
    this.hostedChallenges.delete(tokenHash);
  }

  async purgeHostedExpired(now: Date): Promise<void> {
    for (const [hash, c] of this.hostedChallenges) {
      if (c.expiresAt.getTime() <= now.getTime()) this.hostedChallenges.delete(hash);
    }
    for (const [hash, t] of this.hostedTokens) {
      if (t.expiresAt.getTime() <= now.getTime()) this.hostedTokens.delete(hash);
    }
  }

  async createHostedNotification(input: Omit<HostedNotification, "id">): Promise<HostedNotification> {
    const notification: HostedNotification = { ...input, id: this.nextHostedNotificationId++ };
    this.hostedNotifications.set(notification.id, clone(notification));
    return clone(notification);
  }

  private hostedInbox(appId: string, userId: number, after: Date): HostedNotification[] {
    return [...this.hostedNotifications.values()]
      .filter(
        (n) =>
          n.appId === appId &&
          (n.userId === userId || (n.userId === null && (!n.targeted || this.notificationRecipients.get(n.id)?.has(userId) === true))) &&
          n.createdAt.getTime() > after.getTime(),
      )
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime() || b.id - a.id);
  }

  async listHostedNotifications(input: {
    appId: string;
    userId: number;
    since: Date;
    page: number;
    perPage: number;
  }): Promise<{ items: HostedNotification[]; total: number }> {
    const all = this.hostedInbox(input.appId, input.userId, new Date(input.since.getTime() - 1));
    const start = (input.page - 1) * input.perPage;
    return { items: all.slice(start, start + input.perPage).map(clone), total: all.length };
  }

  async countHostedNotificationsAfter(input: { appId: string; userId: number; after: Date }): Promise<number> {
    return this.hostedInbox(input.appId, input.userId, input.after).length;
  }

  async addHostedNotificationRecipients(appId: string, notificationId: number, userIds: number[]): Promise<void> {
    const n = this.hostedNotifications.get(notificationId);
    if (!n || n.appId !== appId) return;
    const set = this.notificationRecipients.get(notificationId) ?? new Set<number>();
    for (const id of userIds) set.add(id);
    this.notificationRecipients.set(notificationId, set);
  }

  async listHostedBroadcasts(appId: string, limit: number): Promise<HostedNotification[]> {
    return [...this.hostedNotifications.values()]
      .filter((n) => n.appId === appId && n.userId === null && !n.targeted)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime() || b.id - a.id)
      .slice(0, limit)
      .map(clone);
  }

  async countHostedUsers(appId: string): Promise<number> {
    return [...this.hostedUsers.values()].filter((u) => u.appId === appId).length;
  }

  async countHostedEmailOnlyUsers(appId: string): Promise<number> {
    return [...this.hostedUsers.values()].filter((u) => u.appId === appId && u.phone === null).length;
  }

  // 34 Keys that sign own API apps' access tokens

  async listAppAuthKeys(appId: string): Promise<AppAuthKey[]> {
    return [...this.appAuthKeys.values()]
      .filter((k) => k.appId === appId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime() || b.kid.localeCompare(a.kid))
      .map(clone);
  }

  async createAppAuthKey(key: AppAuthKey): Promise<void> {
    this.appAuthKeys.set(key.kid, clone(key));
  }

  async retireAppAuthKeys(appId: string, now: Date): Promise<void> {
    for (const key of this.appAuthKeys.values()) {
      if (key.appId === appId && key.retiredAt === null) {
        key.retiredAt = new Date(now);
        key.privateKeyEncrypted = null;
      }
    }
  }

  async deleteAppAuthKeysRetiredBefore(appId: string, before: Date): Promise<void> {
    for (const [kid, key] of this.appAuthKeys) {
      if (key.appId === appId && key.retiredAt !== null && key.retiredAt < before) this.appAuthKeys.delete(kid);
    }
  }

  // 136 Yallapp sets up notifications

  private platformSigningKeys = new Map<string, PlatformSigningKey>();
  private firebaseProjects = new Map<string, FirebaseProject>();
  private appFirebaseApps = new Map<string, AppFirebaseApp>();

  async listPlatformSigningKeys(purpose: PlatformKeyPurpose): Promise<PlatformSigningKey[]> {
    return [...this.platformSigningKeys.values()]
      .filter((k) => k.purpose === purpose)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime() || b.kid.localeCompare(a.kid))
      .map(clone);
  }

  async createPlatformSigningKey(key: PlatformSigningKey): Promise<void> {
    if (this.platformSigningKeys.has(key.kid)) throw new Error("Duplicate key ID");
    this.platformSigningKeys.set(key.kid, clone(key));
  }

  async retirePlatformSigningKeys(purpose: PlatformKeyPurpose, now: Date): Promise<void> {
    for (const key of this.platformSigningKeys.values()) {
      if (key.purpose === purpose && key.retiredAt === null) {
        key.retiredAt = new Date(now);
        key.privateKeyEncrypted = null;
      }
    }
  }

  async deletePlatformSigningKeysRetiredBefore(purpose: PlatformKeyPurpose, before: Date): Promise<void> {
    for (const [kid, key] of this.platformSigningKeys) {
      if (key.purpose === purpose && key.retiredAt !== null && key.retiredAt < before) this.platformSigningKeys.delete(kid);
    }
  }

  async listFirebaseProjects(): Promise<FirebaseProject[]> {
    return [...this.firebaseProjects.values()].sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime() || a.projectId.localeCompare(b.projectId)).map(clone);
  }

  async getFirebaseProject(projectId: string): Promise<FirebaseProject | null> {
    const found = this.firebaseProjects.get(projectId);
    return found ? clone(found) : null;
  }

  async saveFirebaseProject(project: FirebaseProject): Promise<void> {
    this.firebaseProjects.set(project.projectId, clone(project));
  }

  async deleteFirebaseProject(projectId: string): Promise<void> {
    this.firebaseProjects.delete(projectId);
  }

  async countAppFirebaseAppsByProject(): Promise<Record<string, number>> {
    const counts: Record<string, number> = {};
    for (const row of this.appFirebaseApps.values()) counts[row.firebaseProjectId] = (counts[row.firebaseProjectId] ?? 0) + 1;
    return counts;
  }

  async listAppFirebaseApps(appId: string): Promise<AppFirebaseApp[]> {
    return [...this.appFirebaseApps.values()].filter((row) => row.appId === appId).sort(firebaseAppOrder).map(clone);
  }

  async listFirebaseAppsOfApps(appIds: readonly string[]): Promise<AppFirebaseApp[]> {
    return [...this.appFirebaseApps.values()].filter((row) => appIds.includes(row.appId)).sort(firebaseAppOrder).map(clone);
  }

  async saveAppFirebaseApp(row: AppFirebaseApp): Promise<void> {
    if (!this.apps.has(row.appId) && !this.deletedApps.has(row.appId)) throw new Error("No such app");
    this.appFirebaseApps.set(`${row.appId}|${row.variant}|${row.platform}`, clone(row));
  }

  async deleteAppFirebaseApp(appId: string, variant: FirebaseAppVariant, platform: FirebaseAppPlatform): Promise<void> {
    this.appFirebaseApps.delete(`${appId}|${variant}|${platform}`);
  }

  // Catalog

  async listCatalogCategories(appId: string): Promise<CatalogCategory[]> {
    return [...this.catalogCategories.values()]
      .filter((c) => c.appId === appId)
      .sort((a, b) => a.position - b.position || a.id - b.id)
      .map(clone);
  }

  async createCatalogCategory(input: { appId: string; name: string; now: Date; sample?: boolean; names?: LangText | null; parentId?: number | null }): Promise<CatalogCategory> {
    const position = Math.max(0, ...[...this.catalogCategories.values()].filter((c) => c.appId === input.appId).map((c) => c.position + 1));
    const category: CatalogCategory = { id: this.nextCatalogId++, appId: input.appId, name: input.name, position, ...(input.sample ? { sample: true } : {}), createdAt: input.now, ...(input.names ? { names: { ...input.names } } : {}), ...(input.parentId ? { parentId: input.parentId } : {}) };
    this.catalogCategories.set(category.id, clone(category));
    return category;
  }

  async renameCatalogCategory(appId: string, id: number, name: string): Promise<void> {
    const category = this.catalogCategories.get(id);
    if (!category || category.appId !== appId) return;
    category.name = name;
    // 157 Renamed in the dashboard, a demo's category is the owner's.
    delete category.sample;
  }

  async setCatalogCategoryNames(appId: string, id: number, names: LangText | null): Promise<void> {
    const category = this.catalogCategories.get(id);
    if (category && category.appId === appId) category.names = names ? { ...names } : null;
  }

  async setCatalogCategoryParent(appId: string, id: number, parentId: number | null): Promise<void> {
    const category = this.catalogCategories.get(id);
    if (category && category.appId === appId) category.parentId = parentId;
  }

  async reorderCatalogCategories(appId: string, ids: number[]): Promise<void> {
    const ordered = categoryOrder(await this.listCatalogCategories(appId), ids);
    ordered.forEach((id, position) => {
      const category = this.catalogCategories.get(id);
      if (category && category.appId === appId) category.position = position;
    });
  }

  async deleteCatalogCategory(appId: string, id: number, now: Date): Promise<void> {
    const category = this.catalogCategories.get(id);
    if (!category || category.appId !== appId) return;
    this.catalogCategories.delete(id);
    // 208 Its sub-categories become main categories.
    for (const sub of this.catalogCategories.values()) if (sub.appId === appId && sub.parentId === id) sub.parentId = null;
    for (const product of this.catalogProducts.values()) {
      if (product.appId === appId && product.categoryIds.includes(id)) {
        product.categoryIds = product.categoryIds.filter((c) => c !== id);
        product.updatedAt = now;
      }
    }
  }

  async listCatalogProducts(appId: string): Promise<CatalogProduct[]> {
    return [...this.catalogProducts.values()]
      .filter((p) => p.appId === appId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime() || b.id - a.id)
      .map(clone);
  }

  async getCatalogProduct(appId: string, id: number): Promise<CatalogProduct | null> {
    const product = this.catalogProducts.get(id);
    return product && product.appId === appId ? clone(product) : null;
  }

  async createCatalogProduct(input: CatalogProductInput, now: Date): Promise<CatalogProduct> {
    const product: CatalogProduct = { ...clone(input), id: this.nextCatalogId++, salesCount: 0, createdAt: now, updatedAt: now };
    this.catalogProducts.set(product.id, clone(product));
    return product;
  }

  async updateCatalogProduct(appId: string, id: number, input: Partial<CatalogProductInput>, now: Date): Promise<void> {
    const product = this.catalogProducts.get(id);
    if (product && product.appId === appId) this.catalogProducts.set(id, clone({ ...product, ...input, appId, id, updatedAt: now }));
  }

  async deleteCatalogProduct(appId: string, id: number): Promise<void> {
    const product = this.catalogProducts.get(id);
    if (product && product.appId === appId) this.catalogProducts.delete(id);
  }

  async listCatalogCoupons(appId: string): Promise<CatalogCoupon[]> {
    return this.catalogCoupons.filter((c) => c.appId === appId).map(clone).sort((a, b) => b.id - a.id);
  }

  async getCatalogCouponByCode(appId: string, code: string): Promise<CatalogCoupon | null> {
    const found = this.catalogCoupons.find((c) => c.appId === appId && c.code === code);
    return found ? clone(found) : null;
  }

  async createCatalogCoupon(input: Omit<CatalogCoupon, "id" | "usedCount">): Promise<CatalogCoupon | null> {
    if (this.catalogCoupons.some((c) => c.appId === input.appId && c.code === input.code)) return null;
    const coupon: CatalogCoupon = { ...clone(input), id: this.catalogCoupons.length + 1, usedCount: 0 };
    this.catalogCoupons.push(coupon);
    return clone(coupon);
  }

  async setCatalogCouponActive(appId: string, id: number, active: boolean): Promise<void> {
    const found = this.catalogCoupons.find((c) => c.appId === appId && c.id === id);
    if (found) found.active = active;
  }

  async deleteCatalogCoupon(appId: string, id: number): Promise<void> {
    this.catalogCoupons = this.catalogCoupons.filter((c) => !(c.appId === appId && c.id === id));
  }

  async useCatalogCoupon(appId: string, id: number): Promise<boolean> {
    const found = this.catalogCoupons.find((c) => c.appId === appId && c.id === id);
    if (!found || (found.maxUses !== null && found.usedCount >= found.maxUses)) return false;
    found.usedCount += 1;
    return true;
  }

  async updateCatalogCoupon(appId: string, id: number, patch: Partial<Omit<CatalogCoupon, "id" | "appId" | "usedCount" | "createdAt">>): Promise<boolean> {
    const found = this.catalogCoupons.find((c) => c.appId === appId && c.id === id);
    if (!found) return true;
    if (patch.code !== undefined && this.catalogCoupons.some((c) => c.appId === appId && c.id !== id && c.code === patch.code)) return false;
    Object.assign(found, clone(patch));
    return true;
  }

  // 289.14 "Buy X, get Y" offers

  private storeOffers: StoreOffer[] = [];
  private nextStoreOfferId = 1;

  async listStoreOffers(appId: string): Promise<StoreOffer[]> {
    return this.storeOffers.filter((o) => o.appId === appId).map(clone).sort((a, b) => b.id - a.id);
  }

  async getStoreOffer(appId: string, id: number): Promise<StoreOffer | null> {
    const found = this.storeOffers.find((o) => o.appId === appId && o.id === id);
    return found ? clone(found) : null;
  }

  async createStoreOffer(input: Omit<StoreOffer, "id">): Promise<StoreOffer> {
    const offer: StoreOffer = { ...clone(input), id: this.nextStoreOfferId++ };
    this.storeOffers.push(offer);
    return clone(offer);
  }

  async updateStoreOffer(appId: string, id: number, patch: Partial<Omit<StoreOffer, "id" | "appId" | "createdAt">>): Promise<boolean> {
    const found = this.storeOffers.find((o) => o.appId === appId && o.id === id);
    if (!found) return false;
    Object.assign(found, clone(patch));
    return true;
  }

  async deleteStoreOffer(appId: string, id: number): Promise<boolean> {
    const before = this.storeOffers.length;
    this.storeOffers = this.storeOffers.filter((o) => !(o.appId === appId && o.id === id));
    return this.storeOffers.length < before;
  }

  // 131 The flower shop

  private flashSales: StoreFlashSale[] = [];
  private storeDeliveries: StoreDelivery[] = [];

  async listFlashSales(appId: string): Promise<StoreFlashSale[]> {
    return this.flashSales.filter((f) => f.appId === appId).map(clone).sort((a, b) => b.id - a.id);
  }

  async getFlashSale(appId: string, id: number): Promise<StoreFlashSale | null> {
    const found = this.flashSales.find((f) => f.appId === appId && f.id === id);
    return found ? clone(found) : null;
  }

  async createFlashSale(input: Omit<StoreFlashSale, "id" | "sold">): Promise<StoreFlashSale> {
    const sale: StoreFlashSale = { ...clone(input), id: this.flashSales.length + 1, sold: 0 };
    this.flashSales.push(sale);
    return clone(sale);
  }

  async updateFlashSale(appId: string, id: number, patch: Partial<Omit<StoreFlashSale, "id" | "appId" | "createdAt">>): Promise<void> {
    const found = this.flashSales.find((f) => f.appId === appId && f.id === id);
    if (found) Object.assign(found, clone(patch));
  }

  async deleteFlashSale(appId: string, id: number): Promise<void> {
    this.flashSales = this.flashSales.filter((f) => !(f.appId === appId && f.id === id));
  }

  async addFlashSaleSold(appId: string, id: number, units: number): Promise<void> {
    const found = this.flashSales.find((f) => f.appId === appId && f.id === id);
    if (found) found.sold += units;
  }

  async countCatalogDeliveries(appId: string, date: string, pendingSince: Date): Promise<Record<string, number>> {
    const counts: Record<string, number> = {};
    for (const o of this.catalogOrders.values()) {
      if (o.appId !== appId || o.deliveryDate !== date) continue;
      const counted =
        o.status === "processing" || o.status === "completed" || (o.status === "pending" && (Boolean(o.manualPayment) || o.createdAt.getTime() > pendingSince.getTime()));
      if (!counted) continue;
      const slot = o.delivery?.slot?.id ?? "";
      counts[slot] = (counts[slot] ?? 0) + 1;
    }
    return counts;
  }

  async createStoreDelivery(input: Omit<StoreDelivery, "id">): Promise<StoreDelivery> {
    const row: StoreDelivery = { ...clone(input), id: this.storeDeliveries.length + 1 };
    this.storeDeliveries.push(row);
    return clone(row);
  }

  async countStoreDeliveries(appId: string, date: string): Promise<Record<string, number>> {
    const counts: Record<string, number> = {};
    for (const d of this.storeDeliveries) {
      if (d.appId !== appId || d.delivery.date !== date) continue;
      const slot = d.delivery.slot?.id ?? "";
      counts[slot] = (counts[slot] ?? 0) + 1;
    }
    return counts;
  }

  async listStoreDeliveries(appId: string, limit: number): Promise<StoreDelivery[]> {
    return this.storeDeliveries
      .filter((d) => d.appId === appId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime() || b.id - a.id)
      .slice(0, limit)
      .map(clone);
  }

  async deleteStoreDeliveriesBefore(before: Date): Promise<number> {
    const kept = this.storeDeliveries.filter((d) => d.createdAt.getTime() >= before.getTime());
    const removed = this.storeDeliveries.length - kept.length;
    this.storeDeliveries = kept;
    return removed;
  }

  // 134 Connected stores' orders paid inside the app

  private storePlatformOrders: StorePlatformOrder[] = [];

  async createStorePlatformOrder(input: Omit<StorePlatformOrder, "id">): Promise<StorePlatformOrder> {
    if (this.storePlatformOrders.some((o) => o.orderId === input.orderId)) throw new Error("This payment has its platform order already.");
    const row: StorePlatformOrder = { ...clone(input), id: this.storePlatformOrders.length + 1 };
    this.storePlatformOrders.push(row);
    return clone(row);
  }

  async getStorePlatformOrder(appId: string, orderId: number): Promise<StorePlatformOrder | null> {
    const found = this.storePlatformOrders.find((o) => o.appId === appId && o.orderId === orderId);
    return found ? clone(found) : null;
  }

  async updateStorePlatformOrder(appId: string, orderId: number, patch: Partial<Omit<StorePlatformOrder, "id" | "appId" | "orderId" | "createdAt">>, from?: StorePlatformOrderStatus[]): Promise<boolean> {
    const found = this.storePlatformOrders.find((o) => o.appId === appId && o.orderId === orderId);
    if (!found || (from && !from.includes(found.status))) return false;
    Object.assign(found, clone(patch));
    return true;
  }

  async listStorePlatformOrders(appId: string, limit: number): Promise<StorePlatformOrder[]> {
    return this.storePlatformOrders
      .filter((o) => o.appId === appId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime() || b.id - a.id)
      .slice(0, limit)
      .map(clone);
  }

  private giftOccasions: GiftOccasion[] = [];
  private nextGiftOccasionId = 1;

  async listGiftOccasions(appId: string): Promise<GiftOccasion[]> {
    return this.giftOccasions.filter((o) => o.appId === appId).map(clone).sort((a, b) => a.position - b.position || a.id - b.id);
  }

  async createGiftOccasion(input: Omit<GiftOccasion, "id">): Promise<GiftOccasion> {
    const row: GiftOccasion = { ...clone(input), id: this.nextGiftOccasionId++ };
    this.giftOccasions.push(row);
    return clone(row);
  }

  async updateGiftOccasion(appId: string, id: number, patch: Partial<Omit<GiftOccasion, "id" | "appId" | "createdAt">>): Promise<void> {
    const found = this.giftOccasions.find((o) => o.appId === appId && o.id === id);
    if (found) Object.assign(found, clone(patch));
  }

  async deleteGiftOccasion(appId: string, id: number): Promise<void> {
    this.giftOccasions = this.giftOccasions.filter((o) => !(o.appId === appId && o.id === id));
  }

  // 289.15 The shop's spin wheel.

  private storeWheels = new Map<string, StoreWheel>();
  private storeWheelSpins: StoreWheelSpin[] = [];
  private nextStoreWheelSpinId = 1;

  async getStoreWheel(appId: string): Promise<StoreWheel | null> {
    const found = this.storeWheels.get(appId);
    return found ? clone(found) : null;
  }

  async saveStoreWheel(wheel: StoreWheel): Promise<void> {
    this.storeWheels.set(wheel.appId, clone(wheel));
  }

  /** A spin whose coupon was deleted names none, as the database's foreign key leaves it. */
  private wheelSpinOut(spin: StoreWheelSpin): StoreWheelSpin {
    const out = clone(spin);
    if (out.couponId !== null && !this.catalogCoupons.some((c) => c.appId === spin.appId && c.id === spin.couponId)) out.couponId = null;
    return out;
  }

  async listStoreWheelSpins(appId: string, options: { userId?: number; limit: number }): Promise<StoreWheelSpin[]> {
    return this.storeWheelSpins
      .filter((s) => s.appId === appId && (options.userId === undefined || s.userId === options.userId))
      .sort((a, b) => b.id - a.id)
      .slice(0, options.limit)
      .map((s) => this.wheelSpinOut(s));
  }

  async addStoreWheelSpin(input: Omit<StoreWheelSpin, "id">): Promise<StoreWheelSpin | null> {
    if (this.storeWheelSpins.some((s) => s.appId === input.appId && s.userId === input.userId && s.turn === input.turn)) return null;
    const row: StoreWheelSpin = { ...clone(input), id: this.nextStoreWheelSpinId++ };
    this.storeWheelSpins.push(row);
    return clone(row);
  }

  async countStoreWheelSpins(appId: string): Promise<{ spins: number; wins: number }> {
    const mine = this.storeWheelSpins.filter((s) => s.appId === appId);
    return { spins: mine.length, wins: mine.filter((s) => s.code !== null).length };
  }

  async listStoreWheelCouponIds(appId: string): Promise<number[]> {
    return (await this.listStoreWheelSpins(appId, { limit: Number.MAX_SAFE_INTEGER })).flatMap((s) => (s.couponId !== null ? [s.couponId] : []));
  }

  // 289.16 Group buying.

  private storeGroupDeals: StoreGroupDeal[] = [];
  private storeGroups: Omit<StoreGroup, "memberCount">[] = [];
  private storeGroupMembers: StoreGroupMember[] = [];
  private nextStoreGroupId = 1;

  private groupOut(group: Omit<StoreGroup, "memberCount">): StoreGroup {
    return { ...clone(group), memberCount: this.storeGroupMembers.filter((m) => m.groupId === group.id).length };
  }

  /** A member whose order was deleted names none, as the database's foreign key leaves it. */
  private groupMemberOut(member: StoreGroupMember): StoreGroupMember {
    const out = clone(member);
    if (out.orderId !== null && !this.catalogOrders.has(out.orderId)) out.orderId = null;
    return out;
  }

  async listStoreGroupDeals(appId: string): Promise<StoreGroupDeal[]> {
    return this.storeGroupDeals.filter((d) => d.appId === appId).sort((a, b) => b.id - a.id).map(clone);
  }

  async getStoreGroupDeal(appId: string, id: number): Promise<StoreGroupDeal | null> {
    const found = this.storeGroupDeals.find((d) => d.appId === appId && d.id === id);
    return found ? clone(found) : null;
  }

  async createStoreGroupDeal(input: Omit<StoreGroupDeal, "id">): Promise<StoreGroupDeal> {
    const row: StoreGroupDeal = { ...clone(input), id: this.nextStoreGroupId++ };
    this.storeGroupDeals.push(row);
    return clone(row);
  }

  async updateStoreGroupDeal(appId: string, id: number, patch: Partial<Omit<StoreGroupDeal, "id" | "appId" | "createdAt">>): Promise<boolean> {
    const found = this.storeGroupDeals.find((d) => d.appId === appId && d.id === id);
    if (!found) return false;
    Object.assign(found, clone(patch));
    return true;
  }

  async getStoreGroup(appId: string, id: number): Promise<StoreGroup | null> {
    const found = this.storeGroups.find((g) => g.appId === appId && g.id === id);
    return found ? this.groupOut(found) : null;
  }

  async listStoreGroups(appId: string, filter: { dealIds?: number[]; statuses?: StoreGroupStatus[]; ids?: number[]; limit: number }): Promise<StoreGroup[]> {
    return this.storeGroups
      .filter(
        (g) =>
          g.appId === appId &&
          (!filter.dealIds || filter.dealIds.includes(g.dealId)) &&
          (!filter.statuses || filter.statuses.includes(g.status)) &&
          (!filter.ids || filter.ids.includes(g.id)),
      )
      .sort((a, b) => b.id - a.id)
      .slice(0, filter.limit)
      .map((g) => this.groupOut(g));
  }

  async listStoreGroupMembers(appId: string, groupIds: number[]): Promise<StoreGroupMember[]> {
    return this.storeGroupMembers
      .filter((m) => m.appId === appId && groupIds.includes(m.groupId))
      .sort((a, b) => a.id - b.id)
      .map((m) => this.groupMemberOut(m));
  }

  async listStoreGroupMemberships(appId: string, userId: number, limit: number): Promise<StoreGroupMember[]> {
    return this.storeGroupMembers
      .filter((m) => m.appId === appId && m.userId === userId)
      .sort((a, b) => b.id - a.id)
      .slice(0, limit)
      .map((m) => this.groupMemberOut(m));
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
    const deal = this.storeGroupDeals.find((d) => d.appId === input.appId && d.id === input.dealId);
    if (!deal || !deal.active) return { ok: false, reason: "no_deal" };
    let open = this.storeGroups.find((g) => g.appId === input.appId && g.dealId === input.dealId && g.status === "open");
    let expired: StoreGroup | null = null;
    if (open && open.endsAt.getTime() <= input.now.getTime()) {
      Object.assign(open, { status: "failed", closedAt: open.endsAt });
      expired = this.groupOut(open);
      open = undefined;
    }
    if (open && this.storeGroupMembers.some((m) => m.groupId === open!.id && m.userId === input.userId)) {
      return { ok: false, reason: "member", group: this.groupOut(open), expired };
    }
    if (!open) {
      open = { id: this.nextStoreGroupId++, appId: input.appId, dealId: input.dealId, ...clone(input.terms), status: "open", startedAt: input.now, closedAt: null, settledAt: null };
      this.storeGroups.push(open);
    }
    const member: StoreGroupMember = {
      id: this.nextStoreGroupId++,
      appId: input.appId,
      groupId: open.id,
      userId: input.userId,
      quantity: input.quantity,
      lang: input.lang,
      joinedAt: input.now,
      outcome: null,
      orderId: null,
      place: input.place ? clone(input.place) : null,
    };
    this.storeGroupMembers.push(member);
    const completed = this.storeGroupMembers.filter((m) => m.groupId === open!.id).length >= open.size;
    if (completed) Object.assign(open, { status: "complete", closedAt: input.now });
    return { ok: true, group: this.groupOut(open), member: clone(member), completed, expired };
  }

  async leaveStoreGroup(appId: string, groupId: number, userId: number, now: Date): Promise<"left" | "not_member" | "closed"> {
    const group = this.storeGroups.find((g) => g.appId === appId && g.id === groupId);
    if (!group) return "not_member";
    const member = this.storeGroupMembers.find((m) => m.groupId === groupId && m.userId === userId);
    if (!member) return "not_member";
    if (group.status !== "open" || group.endsAt.getTime() <= now.getTime()) return "closed";
    this.storeGroupMembers = this.storeGroupMembers.filter((m) => m !== member);
    // A group left empty is gone: the next customer starts a new one.
    if (!this.storeGroupMembers.some((m) => m.groupId === groupId)) this.storeGroups = this.storeGroups.filter((g) => g !== group);
    return "left";
  }

  async failStoreGroup(appId: string, groupId: number, at: Date): Promise<boolean> {
    const group = this.storeGroups.find((g) => g.appId === appId && g.id === groupId);
    if (!group || group.status !== "open") return false;
    Object.assign(group, { status: "failed", closedAt: at });
    return true;
  }

  /** A complete group whose settling stopped part way: taken before `staleBefore`, with a member left without an outcome. */
  private groupSettlingStale(group: Omit<StoreGroup, "memberCount">, staleBefore: Date): boolean {
    return (
      group.status === "complete" &&
      group.settledAt !== null &&
      group.settledAt.getTime() < staleBefore.getTime() &&
      this.storeGroupMembers.some((m) => m.groupId === group.id && m.outcome === null)
    );
  }

  async claimStoreGroupSettlement(appId: string, groupId: number, now: Date, staleBefore: Date): Promise<boolean> {
    const group = this.storeGroups.find((g) => g.appId === appId && g.id === groupId);
    if (!group || group.status === "open") return false;
    if (group.settledAt !== null && !this.groupSettlingStale(group, staleBefore)) return false;
    group.settledAt = now;
    return true;
  }

  async setStoreGroupMemberOutcome(appId: string, memberId: number, outcome: StoreGroupMemberOutcome, orderId: number | null): Promise<void> {
    const member = this.storeGroupMembers.find((m) => m.appId === appId && m.id === memberId);
    if (member) Object.assign(member, { outcome, orderId });
  }

  async listStoreGroupsDue(now: Date, staleBefore: Date, limit: number): Promise<StoreGroup[]> {
    return this.storeGroups
      .filter(
        (g) =>
          (g.status === "open" && g.endsAt.getTime() <= now.getTime()) ||
          (g.status !== "open" && g.settledAt === null) ||
          this.groupSettlingStale(g, staleBefore),
      )
      .sort((a, b) => a.id - b.id)
      .slice(0, limit)
      .map((g) => this.groupOut(g));
  }

  async listUnpaidGroupOrders(before: Date, limit: number): Promise<CatalogOrder[]> {
    return [...this.catalogOrders.values()]
      .filter((o) => o.status === "pending" && o.groupBuy && !o.manualPayment && o.createdAt.getTime() <= before.getTime())
      .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime() || a.id - b.id)
      .slice(0, limit)
      .map(clone);
  }

  async cancelUnpaidCatalogOrder(appId: string, id: number, now: Date): Promise<boolean> {
    const order = this.catalogOrders.get(id);
    if (!order || order.appId !== appId || order.status !== "pending" || order.manualPayment) return false;
    Object.assign(order, { status: "cancelled", updatedAt: now });
    return true;
  }

  // 289.17 The shop's lives and the customers' reminders.

  private storeLives: StoreLive[] = [];
  private nextStoreLiveId = 1;
  private storeLiveReminders: StoreLiveReminder[] = [];
  private nextStoreLiveReminderId = 1;

  async listStoreLives(appId: string): Promise<StoreLive[]> {
    return this.storeLives
      .filter((l) => l.appId === appId)
      .sort((a, b) => b.startsAt.getTime() - a.startsAt.getTime() || b.id - a.id)
      .map(clone);
  }

  async getStoreLive(appId: string, id: number): Promise<StoreLive | null> {
    const found = this.storeLives.find((l) => l.appId === appId && l.id === id);
    return found ? clone(found) : null;
  }

  async createStoreLive(input: Omit<StoreLive, "id">): Promise<StoreLive> {
    const live: StoreLive = { ...clone(input), id: this.nextStoreLiveId++ };
    this.storeLives.push(live);
    return clone(live);
  }

  async updateStoreLive(appId: string, id: number, patch: Partial<Omit<StoreLive, "id" | "appId" | "createdAt">>): Promise<boolean> {
    const found = this.storeLives.find((l) => l.appId === appId && l.id === id);
    if (!found) return false;
    Object.assign(found, clone(patch));
    return true;
  }

  async deleteStoreLive(appId: string, id: number): Promise<boolean> {
    const before = this.storeLives.length;
    this.storeLives = this.storeLives.filter((l) => !(l.appId === appId && l.id === id));
    if (this.storeLives.length === before) return false;
    // Its reminders go with it, as the database's foreign key takes them.
    this.storeLiveReminders = this.storeLiveReminders.filter((r) => r.liveId !== id);
    return true;
  }

  async listStoreLivesStarted(from: Date, to: Date, limit: number): Promise<StoreLive[]> {
    const within = (at: Date | null): at is Date => at !== null && at.getTime() > from.getTime() && at.getTime() <= to.getTime();
    return this.storeLives
      .filter((l) => l.endedAt === null && within(l.startedAt))
      .sort((a, b) => a.startedAt!.getTime() - b.startedAt!.getTime() || a.id - b.id)
      .slice(0, limit)
      .map(clone);
  }

  async listStoreLivesCancelled(from: Date, to: Date, limit: number): Promise<StoreLive[]> {
    const within = (at: Date | null): at is Date => at !== null && at.getTime() > from.getTime() && at.getTime() <= to.getTime();
    return this.storeLives
      .filter((l) => within(l.cancelledAt))
      .sort((a, b) => a.cancelledAt!.getTime() - b.cancelledAt!.getTime() || a.id - b.id)
      .slice(0, limit)
      .map(clone);
  }

  async listStoreLivesNeverStarted(from: Date, to: Date, limit: number): Promise<StoreLive[]> {
    return this.storeLives
      .filter((l) => l.startedAt === null && l.cancelledAt === null && l.endedAt === null && l.startsAt.getTime() > from.getTime() && l.startsAt.getTime() <= to.getTime())
      .sort((a, b) => a.startsAt.getTime() - b.startsAt.getTime() || a.id - b.id)
      .slice(0, limit)
      .map(clone);
  }

  async addStoreLiveReminder(input: Omit<StoreLiveReminder, "id" | "notifiedAt">): Promise<void> {
    if (this.storeLiveReminders.some((r) => r.liveId === input.liveId && r.userId === input.userId)) return;
    if (!this.storeLives.some((l) => l.appId === input.appId && l.id === input.liveId)) throw new Error("No such live.");
    this.storeLiveReminders.push({ ...clone(input), id: this.nextStoreLiveReminderId++, notifiedAt: null });
  }

  async removeStoreLiveReminder(appId: string, liveId: number, userId: number): Promise<void> {
    this.storeLiveReminders = this.storeLiveReminders.filter((r) => !(r.appId === appId && r.liveId === liveId && r.userId === userId));
  }

  async listStoreLiveReminders(appId: string, liveId: number, options: { waiting?: boolean; limit: number }): Promise<StoreLiveReminder[]> {
    return this.storeLiveReminders
      .filter((r) => r.appId === appId && r.liveId === liveId && (!options.waiting || r.notifiedAt === null))
      .sort((a, b) => a.id - b.id)
      .slice(0, options.limit)
      .map(clone);
  }

  async listStoreLiveRemindedIds(appId: string, userId: number, liveIds: number[]): Promise<number[]> {
    const wanted = new Set(liveIds);
    return [...new Set(this.storeLiveReminders.filter((r) => r.appId === appId && r.userId === userId && wanted.has(r.liveId)).map((r) => r.liveId))].sort((a, b) => a - b);
  }

  async countStoreLiveReminders(appId: string, liveIds: number[]): Promise<Record<number, number>> {
    const wanted = new Set(liveIds);
    const out: Record<number, number> = {};
    for (const r of this.storeLiveReminders) if (r.appId === appId && wanted.has(r.liveId)) out[r.liveId] = (out[r.liveId] ?? 0) + 1;
    return out;
  }

  async claimStoreLiveReminder(appId: string, id: number, now: Date): Promise<boolean> {
    const found = this.storeLiveReminders.find((r) => r.appId === appId && r.id === id);
    if (!found || found.notifiedAt !== null) return false;
    found.notifiedAt = new Date(now);
    return true;
  }

  private appStories: AppStory[] = [];
  private nextAppStoryId = 1;

  async listAppStories(appId: string): Promise<AppStory[]> {
    return this.appStories.filter((s) => s.appId === appId).map(clone).sort((a, b) => a.position - b.position || a.id - b.id);
  }

  async getAppStory(appId: string, id: number): Promise<AppStory | null> {
    const found = this.appStories.find((s) => s.appId === appId && s.id === id);
    return found ? clone(found) : null;
  }

  async createAppStory(input: Omit<AppStory, "id">): Promise<AppStory | null> {
    if (input.importKey !== null && this.appStories.some((s) => s.appId === input.appId && s.importKey === input.importKey)) return null;
    const row: AppStory = { ...clone(input), id: this.nextAppStoryId++ };
    this.appStories.push(row);
    if (input.importKey === null) this.storiesSaved(input.appId, input.updatedAt);
    return clone(row);
  }

  /** 165 The owner saved the app's stories in Dashboard › Stories (`App.storiesSavedAt`). */
  private storiesSaved(appId: string, now: Date): void {
    const app = this.apps.get(appId);
    if (app) app.storiesSavedAt = now;
  }

  async updateAppStory(appId: string, id: number, patch: Partial<Omit<AppStory, "id" | "appId" | "createdAt" | "importKey">>): Promise<boolean> {
    const found = this.appStories.find((s) => s.appId === appId && s.id === id);
    if (!found) return false;
    Object.assign(found, clone(patch));
    this.storiesSaved(appId, patch.updatedAt ?? new Date());
    return true;
  }

  async deleteAppStory(appId: string, id: number): Promise<boolean> {
    const before = this.appStories.length;
    this.appStories = this.appStories.filter((s) => !(s.appId === appId && s.id === id));
    if (this.appStories.length === before) return false;
    this.storiesSaved(appId, new Date());
    return true;
  }

  async reorderAppStories(appId: string, ids: number[], now: Date): Promise<void> {
    storyOrder(await this.listAppStories(appId), ids).forEach((id, position) => {
      const story = this.appStories.find((s) => s.appId === appId && s.id === id);
      if (story && story.position !== position) Object.assign(story, { position, updatedAt: now });
    });
    this.storiesSaved(appId, now);
  }

  async markStoriesSeeded(appId: string, now: Date): Promise<boolean> {
    const app = this.apps.get(appId);
    if (!app || app.storiesSeededAt) return false;
    app.storiesSeededAt = now;
    return true;
  }

  async createCatalogOrder(input: Omit<CatalogOrder, "id">): Promise<CatalogOrder> {
    const order: CatalogOrder = { ...clone(input), id: this.nextCatalogId++ };
    this.catalogOrders.set(order.id, clone(order));
    return order;
  }

  async getCatalogOrder(appId: string, id: number): Promise<CatalogOrder | null> {
    const order = this.catalogOrders.get(id);
    return order && order.appId === appId ? clone(order) : null;
  }

  async getCatalogOrderByToken(tokenHash: string): Promise<CatalogOrder | null> {
    for (const order of this.catalogOrders.values()) if (order.tokenHash === tokenHash) return clone(order);
    return null;
  }

  async updateCatalogOrder(appId: string, id: number, patch: CatalogOrderPatch): Promise<void> {
    const order = this.catalogOrders.get(id);
    if (order && order.appId === appId) this.catalogOrders.set(id, clone({ ...order, ...patch }));
  }

  async payCatalogOrder(appId: string, id: number, paymentId: string, now: Date): Promise<boolean> {
    const order = this.catalogOrders.get(id);
    if (!order || order.appId !== appId || order.status !== "pending") return false;
    Object.assign(order, { status: "processing", paymentId, paidAt: now, updatedAt: now });
    for (const line of order.lines) {
      const product = this.catalogProducts.get(line.productId);
      if (!product || product.appId !== appId) continue;
      product.salesCount += line.quantity;
      if (product.stock !== null) product.stock = Math.max(0, product.stock - line.quantity);
      // 91.5 And the variation's own stock.
      const variant = line.variantId !== undefined ? product.variants?.items.find((v) => v.id === line.variantId) : undefined;
      if (variant && variant.stock !== null) variant.stock = Math.max(0, variant.stock - line.quantity);
    }
    return true;
  }

  async cancelCatalogOrder(appId: string, id: number, now: Date): Promise<boolean> {
    const order = this.catalogOrders.get(id);
    if (!order || order.appId !== appId || order.status !== "processing") return false;
    Object.assign(order, { status: "cancelled", updatedAt: now });
    const gone = cancelledVendors(order);
    for (const line of order.lines) {
      if (line.vendorId != null && gone.has(line.vendorId)) continue;
      this.restockLine(appId, line);
    }
    return true;
  }

  async cancelCatalogVendorPart(appId: string, orderId: number, vendorId: number, now: Date): Promise<CatalogOrder | null> {
    const order = this.catalogOrders.get(orderId);
    if (!order || order.appId !== appId || !order.paidAt || (order.status !== "processing" && order.status !== "completed")) return null;
    const part = order.vendorParts?.find((p) => p.vendorId === vendorId);
    if (!part || (part.status !== "new" && part.status !== "preparing")) return null;
    order.vendorParts = order.vendorParts!.map((p) => (p.vendorId === vendorId ? { ...p, status: "cancelled" as const, updatedAt: now } : p));
    order.updatedAt = now;
    for (const line of order.lines) if (line.vendorId === vendorId) this.restockLine(appId, line);
    return clone(order);
  }

  /** A cancelled line's quantity back in stock (the product's and its variation's), and off its sales. */
  private restockLine(appId: string, line: CatalogOrderLine): void {
    const product = this.catalogProducts.get(line.productId);
    if (!product || product.appId !== appId) return;
    product.salesCount = Math.max(0, product.salesCount - line.quantity);
    if (product.stock !== null) product.stock += line.quantity;
    const variant = line.variantId !== undefined ? product.variants?.items.find((v) => v.id === line.variantId) : undefined;
    if (variant && variant.stock !== null) variant.stock += line.quantity;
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
    const all = [...this.catalogOrders.values()]
      .filter(
        (o) =>
          o.appId === input.appId &&
          (input.userId === undefined || o.userId === input.userId) &&
          (!input.statuses || input.statuses.includes(o.status) || (input.awaitingManual === true && o.status === "pending" && Boolean(o.manualPayment))) &&
          (!input.manualOnly || Boolean(o.manualPayment)) &&
          (!input.paidFrom || Boolean(o.paidAt && o.paidAt >= input.paidFrom)) &&
          (!input.paidBefore || Boolean(o.paidAt && o.paidAt < input.paidBefore)),
      )
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime() || b.id - a.id);
    return { items: all.slice(input.offset, input.offset + input.limit).map(clone), total: all.length };
  }

  // 47 Refunds

  private refunds = new Map<number, PaymentRefund>();
  private nextRefundId = 1;

  async recordRefund(input: Omit<PaymentRefund, "id">): Promise<PaymentRefund | null> {
    const now = input.createdAt;
    if (input.kind === "order") {
      const order = this.catalogOrders.get(input.targetId);
      if (!order || order.appId !== input.appId) return null;
      const refunded = (order.refundedCents ?? 0) + input.amountCents;
      if (input.amountCents <= 0 || refunded > order.totalCents) return null;
      order.refundedCents = refunded;
      // 175 A cancelled order stays cancelled (refunded in full or not): it is no sale either way.
      if (refunded === order.totalCents && order.status !== "cancelled") order.status = "refunded";
      if (order.commissionCents !== null && input.commissionCents) order.commissionCents = Math.max(0, order.commissionCents - input.commissionCents);
      order.updatedAt = now;
    } else {
      const donation = this.donations.get(input.targetId);
      if (!donation || donation.appId !== input.appId || (donation.status !== "paid" && donation.status !== "refunded")) return null;
      const refunded = (donation.refundedCents ?? 0) + input.amountCents;
      if (input.amountCents <= 0 || refunded > donation.amountCents) return null;
      const full = refunded === donation.amountCents;
      const campaign = donation.campaignId !== null ? this.campaigns.get(donation.campaignId) : undefined;
      if (campaign) {
        campaign.raisedCents = Math.max(0, campaign.raisedCents - input.amountCents);
        const another =
          donation.donorEmail !== null &&
          [...this.donations.values()].some(
            (d) => d.id !== donation.id && d.appId === donation.appId && d.campaignId === donation.campaignId && d.status === "paid" && d.donorEmail === donation.donorEmail,
          );
        if (full && !another) campaign.donorCount = Math.max(0, campaign.donorCount - 1);
      }
      Object.assign(donation, { refundedCents: refunded, updatedAt: now, ...(full ? { status: "refunded" } : {}) });
    }
    const refund: PaymentRefund = { ...clone(input), id: this.nextRefundId++ };
    this.refunds.set(refund.id, clone(refund));
    return refund;
  }

  async listRefunds(appId: string, kind: RefundKind, targetIds: number[]): Promise<PaymentRefund[]> {
    return [...this.refunds.values()]
      .filter((r) => r.appId === appId && r.kind === kind && targetIds.includes(r.targetId))
      .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime() || a.id - b.id)
      .map(clone);
  }

  // Platform settings

  async createBookingAppointment(input: Omit<BookingAppointment, "id">): Promise<BookingAppointment | null> {
    for (const other of this.bookingAppointments.values()) {
      if (
        other.appId === input.appId &&
        other.staffId === input.staffId &&
        ACTIVE_BOOKING_STATUSES.includes(other.status) &&
        other.startAt < input.endAt &&
        input.startAt < other.endAt
      ) {
        return null;
      }
    }
    const appointment: BookingAppointment = { ...clone(input), id: this.nextBookingId++ };
    this.bookingAppointments.set(appointment.id, clone(appointment));
    return appointment;
  }

  async getBookingAppointment(appId: string, id: number): Promise<BookingAppointment | null> {
    const appointment = this.bookingAppointments.get(id);
    return appointment && appointment.appId === appId ? clone(appointment) : null;
  }

  async updateBookingAppointment(appId: string, id: number, patch: BookingAppointmentPatch): Promise<void> {
    const appointment = this.bookingAppointments.get(id);
    if (appointment && appointment.appId === appId) this.bookingAppointments.set(id, clone({ ...appointment, ...patch }));
  }

  async moveBookingAppointment(appId: string, id: number, move: BookingAppointmentMove): Promise<boolean> {
    const appointment = this.bookingAppointments.get(id);
    if (!appointment || appointment.appId !== appId || !ACTIVE_BOOKING_STATUSES.includes(appointment.status)) return false;
    for (const other of this.bookingAppointments.values()) {
      if (
        other.id !== id &&
        other.appId === appId &&
        other.staffId === move.staffId &&
        ACTIVE_BOOKING_STATUSES.includes(other.status) &&
        other.startAt < move.endAt &&
        move.startAt < other.endAt
      ) {
        return false;
      }
    }
    this.bookingAppointments.set(id, clone({ ...appointment, ...move }));
    return true;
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
    const active = (a: BookingAppointment) => ACTIVE_BOOKING_STATUSES.includes(a.status);
    const all = [...this.bookingAppointments.values()]
      .filter((a) => a.appId === input.appId)
      .filter((a) => input.userId === undefined || a.userId === input.userId)
      .filter((a) => !input.statuses || input.statuses.includes(a.status))
      .filter((a) => !input.startFrom || a.startAt >= input.startFrom)
      .filter((a) => !input.startBefore || a.startAt < input.startBefore)
      .filter((a) => {
        if (!input.scope) return true;
        const upcoming = active(a) && a.startAt >= input.scope.now;
        return input.scope.kind === "upcoming" ? upcoming : !upcoming;
      })
      .sort((a, b) => (input.scope?.kind === "past" ? b.startAt.getTime() - a.startAt.getTime() : a.startAt.getTime() - b.startAt.getTime()) || a.id - b.id);
    return { items: all.slice(input.offset, input.offset + input.limit).map(clone), total: all.length };
  }

  // 27 Classes and memberships. Each method changes everything in one synchronous step, so concurrent calls can't interleave.

  async createClassSession(input: Omit<ClassSession, "id">): Promise<ClassSession | null> {
    for (const other of this.classSessions.values()) {
      if (other.appId === input.appId && input.templateId !== null && other.templateId === input.templateId && other.startAt.getTime() === input.startAt.getTime()) return null;
    }
    const session: ClassSession = { ...clone(input), id: this.nextClassId++ };
    this.classSessions.set(session.id, clone(session));
    return session;
  }

  async getClassSession(appId: string, id: number): Promise<ClassSession | null> {
    const session = this.classSessions.get(id);
    return session && session.appId === appId ? clone(session) : null;
  }

  async listClassSessions(input: { appId: string; startFrom?: Date; startBefore?: Date }): Promise<ClassSession[]> {
    return [...this.classSessions.values()]
      .filter((s) => s.appId === input.appId)
      .filter((s) => !input.startFrom || s.startAt >= input.startFrom)
      .filter((s) => !input.startBefore || s.startAt < input.startBefore)
      .sort((a, b) => a.startAt.getTime() - b.startAt.getTime() || a.id - b.id)
      .map(clone);
  }

  async updateClassSession(appId: string, id: number, patch: ClassSessionPatch): Promise<void> {
    const session = this.classSessions.get(id);
    if (!session || session.appId !== appId) return;
    const next = { ...session, ...clone(patch) };
    next.capacity = Math.max(next.capacity, session.bookedCount);
    this.classSessions.set(id, next);
  }

  async deleteClassSession(appId: string, id: number): Promise<boolean> {
    const session = this.classSessions.get(id);
    if (!session || session.appId !== appId || session.bookedCount > 0) return false;
    this.classSessions.delete(id);
    for (const [key, b] of this.classBookings) if (b.sessionId === id) this.classBookings.delete(key);
    return true;
  }

  async bookClass(input: BookClassInput): Promise<BookClassResult> {
    const session = this.classSessions.get(input.sessionId);
    if (!session || session.appId !== input.appId) return { ok: false, reason: "not_found" };
    const existing = [...this.classBookings.values()].find((b) => b.sessionId === session.id && b.userId === input.userId);
    if (existing?.status === "booked") return { ok: true, booking: clone(existing), session: clone(session) };
    if (session.status !== "scheduled") return { ok: false, reason: "cancelled" };
    if (session.startAt < input.bookableFrom) return { ok: false, reason: "too_late" };
    if (session.bookedCount >= session.capacity) return { ok: false, reason: "full" };
    let membershipId: number | null = null;
    if (input.membershipRequired) {
      const mine = [...this.memberships.values()].filter((m) => m.appId === input.appId && m.userId === input.userId);
      // 64 Frozen or not on the class's own day.
      const pick = membershipToUse(mine, input.now, session.startAt);
      if (!pick.ok) return { ok: false, reason: pick.reason };
      const membership = this.memberships.get(pick.membership.id)!;
      if (membership.creditsLeft !== null) membership.creditsLeft -= 1;
      membership.updatedAt = input.now;
      membershipId = membership.id;
    }
    session.bookedCount += 1;
    session.updatedAt = input.now;
    const fields = {
      membershipId,
      customerName: input.customerName,
      customerPhone: input.customerPhone,
      customerEmail: input.customerEmail,
      status: "booked" as const,
      updatedAt: input.now,
    };
    const booking: ClassBooking = existing
      ? { ...existing, ...fields }
      : { id: this.nextClassId++, appId: input.appId, sessionId: session.id, userId: input.userId, createdAt: input.now, ...fields };
    this.classBookings.set(booking.id, clone(booking));
    return { ok: true, booking: clone(booking), session: clone(session) };
  }

  /** Marks a spot cancelled, frees it and gives its credit back. */
  private releaseSpot(booking: ClassBooking, now: Date): void {
    booking.status = "cancelled";
    booking.updatedAt = now;
    const session = this.classSessions.get(booking.sessionId);
    if (session) session.bookedCount = Math.max(0, session.bookedCount - 1);
    const membership = booking.membershipId === null ? null : this.memberships.get(booking.membershipId);
    if (membership && membership.creditsLeft !== null) {
      membership.creditsLeft += 1;
      membership.updatedAt = now;
    }
  }

  async cancelClassBooking(input: { appId: string; sessionId: number; userId: number; now: Date }): Promise<ClassBooking | null> {
    const booking = [...this.classBookings.values()].find(
      (b) => b.appId === input.appId && b.sessionId === input.sessionId && b.userId === input.userId && b.status === "booked",
    );
    if (!booking) return null;
    this.releaseSpot(booking, input.now);
    return clone(booking);
  }

  async cancelClassSession(appId: string, id: number, now: Date): Promise<ClassBooking[]> {
    const session = this.classSessions.get(id);
    if (!session || session.appId !== appId || session.status === "cancelled") return [];
    session.status = "cancelled";
    session.updatedAt = now;
    const released: ClassBooking[] = [];
    for (const booking of this.classBookings.values()) {
      if (booking.sessionId !== id || booking.status !== "booked") continue;
      released.push(clone(booking));
      this.releaseSpot(booking, now);
    }
    return released;
  }

  async listClassBookings(input: { appId: string; sessionIds?: number[]; userId?: number; status?: ClassBookingStatus }): Promise<ClassBooking[]> {
    return [...this.classBookings.values()]
      .filter((b) => b.appId === input.appId)
      .filter((b) => !input.sessionIds || input.sessionIds.includes(b.sessionId))
      .filter((b) => input.userId === undefined || b.userId === input.userId)
      .filter((b) => !input.status || b.status === input.status)
      .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime() || a.id - b.id)
      .map(clone);
  }

  async createMembership(input: Omit<Membership, "id">): Promise<Membership> {
    const membership: Membership = { ...clone(input), id: this.nextClassId++ };
    this.memberships.set(membership.id, clone(membership));
    return membership;
  }

  async getMembership(appId: string, id: number): Promise<Membership | null> {
    const membership = this.memberships.get(id);
    return membership && membership.appId === appId ? clone(membership) : null;
  }

  async listMemberships(input: { appId: string; userId?: number; limit?: number }): Promise<Membership[]> {
    return [...this.memberships.values()]
      .filter((m) => m.appId === input.appId && (input.userId === undefined || m.userId === input.userId))
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime() || b.id - a.id)
      .slice(0, input.limit ?? 500)
      .map(clone);
  }

  async updateMembership(appId: string, id: number, patch: MembershipPatch): Promise<void> {
    const membership = this.memberships.get(id);
    if (membership && membership.appId === appId) this.memberships.set(id, { ...membership, ...clone(patch) });
  }

  async addMembershipCredits(appId: string, id: number, credits: number, now: Date): Promise<void> {
    const membership = this.memberships.get(id);
    if (!membership || membership.appId !== appId || membership.creditsLeft === null) return;
    membership.creditsLeft = Math.max(0, membership.creditsLeft + credits);
    membership.updatedAt = now;
  }

  // 63 Members at the door

  private memberCheckIns = new Map<number, MemberCheckIn>();
  private nextMemberCheckInId = 1;

  async checkInMember(input: Omit<MemberCheckIn, "id">): Promise<{ ok: true; checkIn: MemberCheckIn } | { ok: false; checkIn: MemberCheckIn }> {
    const there = [...this.memberCheckIns.values()].find((c) => c.appId === input.appId && c.userId === input.userId && c.day === input.day);
    if (there) return { ok: false, checkIn: clone(there) };
    const row: MemberCheckIn = { ...clone(input), id: this.nextMemberCheckInId++ };
    this.memberCheckIns.set(row.id, row);
    return { ok: true, checkIn: clone(row) };
  }

  async listMemberCheckIns(appId: string, day: string): Promise<MemberCheckIn[]> {
    return [...this.memberCheckIns.values()]
      .filter((c) => c.appId === appId && c.day === day)
      .sort((a, b) => b.at.getTime() - a.at.getTime() || b.id - a.id)
      .map(clone);
  }

  async countMemberCheckInsOnDay(appId: string, day: string): Promise<number> {
    return [...this.memberCheckIns.values()].filter((c) => c.appId === appId && c.day === day).length;
  }

  /** 63 Whether a membership can get in now (as the database orders them). */
  /** Current: active, started and not ended (64 frozen ones too, as the dashboard's Members). */
  private usable(m: Membership, now: Date): boolean {
    return membershipActive(m, now);
  }

  async listMembershipsPage(input: { appId: string; userIds?: number[]; now: Date; offset: number; limit: number }): Promise<{ items: Membership[]; total: number }> {
    const all = [...this.memberships.values()]
      .filter((m) => m.appId === input.appId && (!input.userIds || input.userIds.includes(m.userId)))
      .sort(
        (a, b) =>
          Number(!this.usable(a, input.now)) - Number(!this.usable(b, input.now)) || b.createdAt.getTime() - a.createdAt.getTime() || b.id - a.id,
      );
    return { items: all.slice(input.offset, input.offset + input.limit).map(clone), total: all.length };
  }

  async findMembershipByCodeHash(appId: string, codeHash: string): Promise<Membership | null> {
    const found = [...this.memberships.values()].find((m) => m.appId === appId && m.codeHash === codeHash);
    return found ? clone(found) : null;
  }

  async listMembershipsWithoutCodeHash(appId: string, now: Date, limit: number): Promise<Membership[]> {
    return [...this.memberships.values()]
      .filter((m) => m.appId === appId && !m.codeHash && membershipActive(m, now))
      .sort((a, b) => b.id - a.id)
      .slice(0, limit)
      .map(clone);
  }

  async setMembershipCodeHash(appId: string, id: number, codeHash: string): Promise<void> {
    const m = this.memberships.get(id);
    if (m && m.appId === appId) m.codeHash = codeHash;
  }

  async freezeMembership(appId: string, id: number, input: { from: Date; until: Date | null; endsAt: Date | null; previousEndsAt: Date | null; now: Date }): Promise<boolean> {
    const m = this.memberships.get(id);
    if (!m || m.appId !== appId || m.status !== "active" || membershipFreezeSet(m, input.now) || !sameTime(m.endsAt, input.previousEndsAt)) return false;
    this.memberships.set(id, { ...m, frozenFrom: new Date(input.from), frozenUntil: input.until ? new Date(input.until) : null, endsAt: input.endsAt ? new Date(input.endsAt) : null, updatedAt: input.now });
    return true;
  }

  async unfreezeMembership(appId: string, id: number, input: { from: Date; until: Date | null; endsAt: Date | null; previousEndsAt: Date | null; now: Date }): Promise<boolean> {
    const m = this.memberships.get(id);
    if (
      !m ||
      m.appId !== appId ||
      m.status !== "active" ||
      !sameTime(m.frozenFrom ?? null, input.from) ||
      !sameTime(m.frozenUntil ?? null, input.until) ||
      !membershipFreezeSet(m, input.now) ||
      !sameTime(m.endsAt, input.previousEndsAt)
    )
      return false;
    this.memberships.set(id, { ...m, frozenFrom: null, frozenUntil: null, endsAt: input.endsAt ? new Date(input.endsAt) : null, updatedAt: input.now });
    return true;
  }

  // 63 Course questions and reviews

  private courseReviews = new Map<number, CourseReview>();
  private nextCourseReviewId = 1;
  private courseQuestions = new Map<number, CourseQuestion>();
  private nextCourseQuestionId = 1;
  private courseAnswers = new Map<number, CourseAnswer>();
  private nextCourseAnswerId = 1;

  private deleteQuestion(id: number) {
    this.courseQuestions.delete(id);
    for (const [key, a] of this.courseAnswers) if (a.questionId === id) this.courseAnswers.delete(key);
  }

  async saveCourseReview(input: { appId: string; courseId: number; userId: number; rating: number; text: string; now: Date }): Promise<CourseReview> {
    const there = [...this.courseReviews.values()].find((r) => r.appId === input.appId && r.courseId === input.courseId && r.userId === input.userId);
    const row: CourseReview = there
      ? { ...there, rating: input.rating, text: input.text, updatedAt: input.now }
      : {
          id: this.nextCourseReviewId++,
          appId: input.appId,
          courseId: input.courseId,
          userId: input.userId,
          rating: input.rating,
          text: input.text,
          hidden: false,
          replyText: null,
          replyAt: null,
          createdAt: input.now,
          updatedAt: input.now,
        };
    this.courseReviews.set(row.id, clone(row));
    return clone(row);
  }

  async getCourseReview(appId: string, id: number): Promise<CourseReview | null> {
    const row = this.courseReviews.get(id);
    return row && row.appId === appId ? clone(row) : null;
  }

  async getCourseReviewOf(appId: string, courseId: number, userId: number): Promise<CourseReview | null> {
    const row = [...this.courseReviews.values()].find((r) => r.appId === appId && r.courseId === courseId && r.userId === userId);
    return row ? clone(row) : null;
  }

  async listCourseReviews(input: { appId: string; courseIds?: number[]; hidden?: boolean; unreplied?: boolean; offset: number; limit: number }): Promise<{ items: CourseReview[]; total: number }> {
    const all = [...this.courseReviews.values()]
      .filter(
        (r) =>
          r.appId === input.appId &&
          (!input.courseIds || input.courseIds.includes(r.courseId)) &&
          (input.hidden === undefined || r.hidden === input.hidden) &&
          (!input.unreplied || r.replyText === null),
      )
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime() || b.id - a.id);
    return { items: all.slice(input.offset, input.offset + input.limit).map(clone), total: all.length };
  }

  async countCourseRatings(appId: string): Promise<{ courseId: number; rating: number; count: number }[]> {
    const counts = new Map<string, { courseId: number; rating: number; count: number }>();
    for (const r of this.courseReviews.values()) {
      if (r.appId !== appId || r.hidden) continue;
      const key = `${r.courseId}:${r.rating}`;
      const row = counts.get(key) ?? { courseId: r.courseId, rating: r.rating, count: 0 };
      row.count++;
      counts.set(key, row);
    }
    return [...counts.values()];
  }

  async updateCourseReview(appId: string, id: number, patch: CourseReviewPatch): Promise<void> {
    const row = this.courseReviews.get(id);
    if (row && row.appId === appId) this.courseReviews.set(id, clone({ ...row, ...patch }));
  }

  async createCourseQuestion(input: CourseQuestionInput): Promise<CourseQuestion> {
    const row: CourseQuestion = { ...clone(input), lessonId: input.lessonId ?? null, pinned: false, hidden: false, id: this.nextCourseQuestionId++, answerCount: 0 };
    this.courseQuestions.set(row.id, clone(row));
    return row;
  }

  /** 63 The question with its answers counted now (a deleted student's answers go with their account; 64 hidden ones aren't counted). */
  private counted(q: CourseQuestion): CourseQuestion {
    let n = 0;
    for (const a of this.courseAnswers.values()) if (a.questionId === q.id && !a.hidden) n++;
    return { ...clone(q), answerCount: n };
  }

  async getCourseQuestion(appId: string, id: number): Promise<CourseQuestion | null> {
    const row = this.courseQuestions.get(id);
    return row && row.appId === appId ? this.counted(row) : null;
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
    const at = (q: CourseQuestion) => (input.order === "created" ? q.createdAt : q.updatedAt).getTime();
    const all = [...this.courseQuestions.values()]
      .filter(
        (q) =>
          q.appId === input.appId &&
          (!input.courseIds || input.courseIds.includes(q.courseId)) &&
          (!input.status || q.status === input.status) &&
          (input.hidden === undefined || q.hidden === input.hidden) &&
          (input.viewerId === undefined || !q.hidden || q.userId === input.viewerId) &&
          (input.lessonId === undefined || (q.lessonId ?? null) === input.lessonId),
      )
      // 113.7 Pinned ones first in the app's lists.
      .sort((a, b) => (input.order === "created" ? Number(b.pinned) - Number(a.pinned) : 0) || at(b) - at(a) || b.id - a.id);
    return { items: all.slice(input.offset, input.offset + input.limit).map((q) => this.counted(q)), total: all.length };
  }

  async addCourseAnswer(input: CourseAnswerInput, status: CourseQuestionStatus): Promise<CourseAnswer> {
    const row: CourseAnswer = { ...clone(input), hidden: false, id: this.nextCourseAnswerId++ };
    this.courseAnswers.set(row.id, clone(row));
    const question = this.courseQuestions.get(input.questionId);
    if (question && question.appId === input.appId) this.courseQuestions.set(question.id, { ...question, status, updatedAt: input.createdAt });
    return row;
  }

  async setCourseQuestionHidden(appId: string, id: number, hidden: boolean): Promise<boolean> {
    const row = this.courseQuestions.get(id);
    if (!row || row.appId !== appId) return false;
    this.courseQuestions.set(id, { ...row, hidden });
    return true;
  }

  async setCourseQuestionPinned(appId: string, id: number, pinned: boolean): Promise<boolean> {
    const row = this.courseQuestions.get(id);
    if (!row || row.appId !== appId) return false;
    this.courseQuestions.set(id, { ...row, pinned });
    return true;
  }

  async deleteCourseQuestion(appId: string, id: number): Promise<boolean> {
    const row = this.courseQuestions.get(id);
    if (!row || row.appId !== appId) return false;
    this.deleteQuestion(id);
    return true;
  }

  async deleteCourseAnswer(appId: string, questionId: number, id: number): Promise<boolean> {
    const row = this.courseAnswers.get(id);
    if (!row || row.appId !== appId || row.questionId !== questionId) return false;
    this.courseAnswers.delete(id);
    return true;
  }

  async setCourseAnswerHidden(appId: string, questionId: number, id: number, hidden: boolean): Promise<boolean> {
    const row = this.courseAnswers.get(id);
    if (!row || row.appId !== appId || row.questionId !== questionId || row.userId === null) return false;
    this.courseAnswers.set(id, { ...row, hidden });
    return true;
  }

  async listCourseAnswers(appId: string, questionId: number): Promise<CourseAnswer[]> {
    return [...this.courseAnswers.values()]
      .filter((a) => a.appId === appId && a.questionId === questionId)
      .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime() || a.id - b.id)
      .map(clone);
  }

  async enrollInCourse(input: CourseEnrollment): Promise<boolean> {
    if (this.courseEnrollments.some((e) => e.appId === input.appId && e.userId === input.userId && e.courseId === input.courseId)) return false;
    this.courseEnrollments.push(clone(input));
    return true;
  }

  async leaveCourse(appId: string, userId: number, courseId: number): Promise<boolean> {
    const index = this.courseEnrollments.findIndex((e) => e.appId === appId && e.userId === userId && e.courseId === courseId);
    if (index < 0) return false;
    this.courseEnrollments.splice(index, 1);
    return true;
  }

  async addLearningSeconds(input: { appId: string; userId: number; day: string; courseId: number; seconds: number; max: number }): Promise<void> {
    const key = `${input.appId}|${input.userId}|${input.day}|${input.courseId}`;
    this.learning.set(key, Math.min((this.learning.get(key) ?? 0) + input.seconds, input.max));
  }

  async learningSeconds(input: { appId: string; userId: number; from: string }): Promise<{ days: Record<string, number>; total: number }> {
    const days: Record<string, number> = {};
    let total = 0;
    for (const [key, seconds] of this.learning) {
      const [appId, userId, day] = key.split("|");
      if (appId !== input.appId || Number(userId) !== input.userId) continue;
      total += seconds;
      if (day! >= input.from) days[day!] = (days[day!] ?? 0) + seconds;
    }
    return { days, total };
  }

  async listCourseEnrollments(input: { appId: string; userId?: number; courseId?: number }): Promise<CourseEnrollment[]> {
    return this.courseEnrollments
      .filter((e) => e.appId === input.appId && (input.userId === undefined || e.userId === input.userId) && (input.courseId === undefined || e.courseId === input.courseId))
      .sort((a, b) => b.enrolledAt.getTime() - a.enrolledAt.getTime())
      .map(clone);
  }

  async setEnrollmentCohort(input: { appId: string; userId: number; courseId: number; cohortId: number | null }): Promise<boolean> {
    const found = this.courseEnrollments.find((e) => e.appId === input.appId && e.userId === input.userId && e.courseId === input.courseId);
    if (!found) return false;
    found.cohortId = input.cohortId;
    return true;
  }

  async saveLessonProgress(input: LessonProgress): Promise<void> {
    const key = `${input.appId}:${input.userId}:${input.lessonId}`;
    const saved = this.lessonProgress.get(key);
    this.lessonProgress.set(key, clone({ ...input, completedAt: saved?.completedAt ?? input.completedAt }));
  }

  async listLessonProgress(input: { appId: string; userId?: number; courseId?: number }): Promise<LessonProgress[]> {
    return [...this.lessonProgress.values()]
      .filter((p) => p.appId === input.appId && (input.userId === undefined || p.userId === input.userId) && (input.courseId === undefined || p.courseId === input.courseId))
      .map(clone);
  }

  async createQuizAttempt(input: Omit<QuizAttempt, "id">): Promise<QuizAttempt> {
    const attempt = { ...clone(input), id: this.quizAttempts.length + 1 };
    this.quizAttempts.push(attempt);
    return clone(attempt);
  }

  async getQuizAttempt(appId: string, id: number): Promise<QuizAttempt | null> {
    const found = this.quizAttempts.find((a) => a.appId === appId && a.id === id);
    return found ? clone(found) : null;
  }

  async submitQuizAttempt(appId: string, id: number, result: Pick<QuizAttempt, "answers" | "scorePercent" | "passed" | "submittedAt">): Promise<boolean> {
    const found = this.quizAttempts.find((a) => a.appId === appId && a.id === id);
    if (!found || found.submittedAt) return false;
    Object.assign(found, clone(result));
    return true;
  }

  async listQuizAttempts(input: { appId: string; userId?: number; courseId?: number; quizId?: number }): Promise<QuizAttempt[]> {
    return this.quizAttempts
      .filter(
        (a) =>
          a.appId === input.appId &&
          (input.userId === undefined || a.userId === input.userId) &&
          (input.courseId === undefined || a.courseId === input.courseId) &&
          (input.quizId === undefined || a.quizId === input.quizId),
      )
      .sort((a, b) => b.id - a.id)
      .map(clone);
  }

  async deleteQuizAttempts(input: { appId: string; userId: number; courseId: number }): Promise<number> {
    const before = this.quizAttempts.length;
    this.quizAttempts = this.quizAttempts.filter((a) => !(a.appId === input.appId && a.userId === input.userId && a.courseId === input.courseId));
    return before - this.quizAttempts.length;
  }

  async saveAssignmentSubmission(input: AssignmentSubmissionInput): Promise<AssignmentSubmission> {
    const found = this.assignmentSubmissions.find((s) => s.appId === input.appId && s.assignmentId === input.assignmentId && s.userId === input.userId);
    const full = { ...clone(input), attempt: input.attempt ?? 1, rubric: input.rubric ?? null };
    if (found) {
      Object.assign(found, full);
      return clone(found);
    }
    const row = { ...full, id: this.assignmentSubmissions.reduce((max, s) => Math.max(max, s.id), 0) + 1 };
    this.assignmentSubmissions.push(row);
    return clone(row);
  }

  async getAssignmentSubmission(appId: string, id: number): Promise<AssignmentSubmission | null> {
    const found = this.assignmentSubmissions.find((s) => s.appId === appId && s.id === id);
    return found ? clone(found) : null;
  }

  async listAssignmentSubmissions(input: { appId: string; userId?: number; courseId?: number; assignmentId?: number; status?: AssignmentSubmission["status"] }): Promise<AssignmentSubmission[]> {
    return this.assignmentSubmissions
      .filter(
        (s) =>
          s.appId === input.appId &&
          (input.userId === undefined || s.userId === input.userId) &&
          (input.courseId === undefined || s.courseId === input.courseId) &&
          (input.assignmentId === undefined || s.assignmentId === input.assignmentId) &&
          (input.status === undefined || s.status === input.status),
      )
      .sort((a, b) => b.submittedAt.getTime() - a.submittedAt.getTime() || b.id - a.id)
      .map(clone);
  }

  async gradeAssignmentSubmission(appId: string, id: number, grade: Pick<AssignmentSubmission, "status" | "score" | "feedback" | "gradedAt" | "gradedBy"> & { rubric?: AssignmentSubmission["rubric"] }): Promise<boolean> {
    const found = this.assignmentSubmissions.find((s) => s.appId === appId && s.id === id);
    if (!found) return false;
    Object.assign(found, clone(grade));
    return true;
  }

  async deleteAssignmentSubmissions(input: { appId: string; userId: number; courseId: number }): Promise<number> {
    const before = this.assignmentSubmissions.length;
    this.assignmentSubmissions = this.assignmentSubmissions.filter((s) => !(s.appId === input.appId && s.userId === input.userId && s.courseId === input.courseId));
    return before - this.assignmentSubmissions.length;
  }

  // 113.7 Notes and bookmarks

  async createLessonNote(input: Omit<LessonNote, "id">): Promise<LessonNote> {
    const row: LessonNote = { ...clone(input), id: this.nextLessonNoteId++ };
    this.lessonNotes.set(row.id, clone(row));
    return row;
  }

  async getLessonNote(appId: string, id: number): Promise<LessonNote | null> {
    const row = this.lessonNotes.get(id);
    return row && row.appId === appId ? clone(row) : null;
  }

  async listLessonNotes(input: { appId: string; userId: number; courseId?: number; lessonId?: number }): Promise<LessonNote[]> {
    return [...this.lessonNotes.values()]
      .filter((n) => n.appId === input.appId && n.userId === input.userId && (input.courseId === undefined || n.courseId === input.courseId) && (input.lessonId === undefined || n.lessonId === input.lessonId))
      .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime() || a.id - b.id)
      .map(clone);
  }

  async updateLessonNote(appId: string, id: number, patch: Pick<LessonNote, "text" | "updatedAt">): Promise<boolean> {
    const row = this.lessonNotes.get(id);
    if (!row || row.appId !== appId) return false;
    this.lessonNotes.set(id, { ...row, ...clone(patch) });
    return true;
  }

  async deleteLessonNote(appId: string, id: number): Promise<boolean> {
    const row = this.lessonNotes.get(id);
    if (!row || row.appId !== appId) return false;
    this.lessonNotes.delete(id);
    return true;
  }

  async setLessonBookmark(input: Omit<LessonBookmark, "createdAt"> & { on: boolean; now: Date }): Promise<void> {
    const key = `${input.appId}:${input.userId}:${input.lessonId}`;
    if (!input.on) this.lessonBookmarks.delete(key);
    else if (!this.lessonBookmarks.has(key)) this.lessonBookmarks.set(key, { appId: input.appId, userId: input.userId, courseId: input.courseId, lessonId: input.lessonId, createdAt: input.now });
  }

  async listLessonBookmarks(input: { appId: string; userId: number; courseId?: number }): Promise<LessonBookmark[]> {
    return [...this.lessonBookmarks.values()]
      .filter((b) => b.appId === input.appId && b.userId === input.userId && (input.courseId === undefined || b.courseId === input.courseId))
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .map(clone);
  }

  async deleteLessonProgress(input: { appId: string; userId: number; courseId: number }): Promise<number> {
    let deleted = 0;
    for (const [key, p] of this.lessonProgress) {
      if (p.appId === input.appId && p.userId === input.userId && p.courseId === input.courseId) {
        this.lessonProgress.delete(key);
        deleted++;
      }
    }
    return deleted;
  }

  private marketplaceSales(deleted = false): CatalogOrder[] {
    return [...this.catalogOrders.values()].filter((o) => o.commissionCents !== null && o.paidAt !== null && Boolean(o.saleDeletedAt) === deleted);
  }

  async listMarketplaceOrders(limit: number, options: { deleted?: boolean } = {}): Promise<CatalogOrder[]> {
    return this.marketplaceSales(options.deleted)
      .sort((a, b) => b.paidAt!.getTime() - a.paidAt!.getTime())
      .slice(0, limit)
      .map(clone);
  }

  async countMarketplaceOrders(options: { deleted?: boolean } = {}): Promise<number> {
    return this.marketplaceSales(options.deleted).length;
  }

  async setMarketplaceSalesDeleted(input: { ids?: number[]; at: Date | null }): Promise<CatalogOrder[]> {
    const changed = this.marketplaceSales(input.at === null).filter((o) => !input.ids || input.ids.includes(o.id));
    return changed.map((o) => {
      const next = { ...o, saleDeletedAt: input.at };
      this.catalogOrders.set(o.id, next);
      return clone(next);
    });
  }

  async createPlanPayment(payment: PlanPayment): Promise<void> {
    this.planPayments.set(payment.id, clone(payment));
  }

  async getPlanPaymentByToken(tokenHash: string): Promise<PlanPayment | null> {
    for (const payment of this.planPayments.values()) if (payment.tokenHash === tokenHash) return clone(payment);
    return null;
  }

  async payPlanPayment(id: string, paymentId: string, now: Date): Promise<boolean> {
    const payment = this.planPayments.get(id);
    if (!payment || payment.status !== "pending") return false;
    // 291.11 One our team deleted while it was still being paid is back: the money is real. 291.12 What it paid for is to deliver now.
    this.planPayments.set(id, { ...payment, status: "paid", paymentId, paidAt: now, deletedAt: null, deletedBy: null, undeliveredSince: now });
    return true;
  }

  async startPlanTrial(id: string, paymentId: string, now: Date): Promise<"started" | "used" | "settled"> {
    const payment = this.planPayments.get(id);
    if (!payment || payment.status !== "pending") return "settled";
    // 320 One for an account: a plan of it paid before (this trial's own payment aside), or one our team gave.
    const paid = [...this.planPayments.values()].some((p) => p.id !== id && p.clientId === payment.clientId && p.status === "paid" && (p.purpose ?? "plan") === "plan");
    if (paid || [...this.licenses.values()].some((l) => l.clientId === payment.clientId)) return "used";
    return (await this.payPlanPayment(id, paymentId, now)) ? "started" : "settled";
  }

  async claimPlanDelivery(id: string, now: Date, startedBefore: Date): Promise<boolean> {
    const payment = this.planPayments.get(id);
    if (payment?.status !== "paid" || !payment.undeliveredSince || payment.undeliveredSince.getTime() >= startedBefore.getTime()) return false;
    this.planPayments.set(id, { ...payment, undeliveredSince: now });
    return true;
  }

  async finishPlanDelivery(id: string): Promise<void> {
    const payment = this.planPayments.get(id);
    if (payment) this.planPayments.set(id, { ...payment, undeliveredSince: null });
  }

  async listUndeliveredPlanPayments(input: { paidAfter: Date; startedBefore: Date; limit: number }): Promise<PlanPayment[]> {
    const since = (p: PlanPayment) => p.undeliveredSince?.getTime() ?? Number.POSITIVE_INFINITY;
    return [...this.planPayments.values()]
      .filter((p) => p.status === "paid" && since(p) < input.startedBefore.getTime() && (p.paidAt?.getTime() ?? 0) > input.paidAfter.getTime())
      .sort((a, b) => since(a) - since(b))
      .slice(0, input.limit)
      .map(clone);
  }

  async failPlanPayment(id: string): Promise<void> {
    const payment = this.planPayments.get(id);
    if (payment?.status === "pending") this.planPayments.set(id, { ...payment, status: "failed" });
  }

  async createRenewalPayment(payment: PlanPayment): Promise<boolean> {
    for (const p of this.planPayments.values()) if (p.tokenHash === payment.tokenHash) return false;
    this.planPayments.set(payment.id, clone(payment));
    return true;
  }

  // 291.4 Yallapp's subscriptions
  private yallappSubscriptions = new Map<string, YallappSubscription>();

  async createYallappSubscription(subscription: YallappSubscription): Promise<boolean> {
    // No await between looking and adding, as the unique index of MySQL: two calls at the same moment record it once.
    if ([...this.yallappSubscriptions.values()].some((s) => s.provider === subscription.provider && s.providerRef === subscription.providerRef)) return false;
    this.yallappSubscriptions.set(subscription.id, clone(subscription));
    return true;
  }

  async getYallappSubscription(id: string): Promise<YallappSubscription | null> {
    const found = this.yallappSubscriptions.get(id);
    return found ? clone(found) : null;
  }

  async getYallappSubscriptionByRef(provider: YallappSubscription["provider"], providerRef: string): Promise<YallappSubscription | null> {
    for (const s of this.yallappSubscriptions.values()) if (s.provider === provider && s.providerRef === providerRef) return clone(s);
    return null;
  }

  async updateYallappSubscription(id: string, patch: Partial<Omit<YallappSubscription, "id" | "clientId" | "provider" | "providerRef" | "createdAt">>): Promise<void> {
    const found = this.yallappSubscriptions.get(id);
    if (found) this.yallappSubscriptions.set(id, { ...found, ...clone(patch) });
  }

  async listYallappSubscriptionsDue(input: { endedBefore: Date; checkedBefore: Date; limit: number }): Promise<YallappSubscription[]> {
    return [...this.yallappSubscriptions.values()]
      .filter(
        (s) =>
          (s.status === "active" || s.status === "past_due") &&
          (s.currentPeriodEnd === null || s.currentPeriodEnd.getTime() < input.endedBefore.getTime()) &&
          s.updatedAt.getTime() < input.checkedBefore.getTime(),
      )
      .sort((a, b) => a.updatedAt.getTime() - b.updatedAt.getTime())
      .slice(0, input.limit)
      .map(clone);
  }

  async listYallappSubscriptionsToStop(input: { askedBefore: Date; limit: number }): Promise<YallappSubscription[]> {
    const asked = (s: YallappSubscription) => s.stopAskedAt?.getTime() ?? 0;
    const nobodyUses = (s: YallappSubscription) =>
      this.clients.get(s.clientId)?.status === "suspended" || (s.appId !== null && (this.deletedApps.has(s.appId) || (this.apps.get(s.appId)?.clientId ?? s.clientId) !== s.clientId));
    return [...this.yallappSubscriptions.values()]
      .filter((s) => (s.status === "active" || s.status === "past_due") && !s.cancelAtPeriodEnd && (s.stopAskedAt ? asked(s) < input.askedBefore.getTime() : nobodyUses(s)))
      .sort((a, b) => asked(a) - asked(b))
      .slice(0, input.limit)
      .map(clone);
  }

  async listYallappSubscriptionsRenewing(input: { from: Date; to: Date; months: number[]; raised?: boolean; trial?: boolean; limit: number }): Promise<YallappSubscription[]> {
    const raised = (s: YallappSubscription) => {
      const first = this.planPayments.get(s.firstPaymentId);
      const days = s.months * 31 + 3 + (first?.trialDays ?? 0);
      return s.currentPeriodEnd!.getTime() <= s.createdAt.getTime() + days * 86_400_000 && (first?.amountCents ?? s.amountCents) < s.amountCents && (!first?.trialDays || this.couponRedemptions.some((r) => r.paymentId === s.firstPaymentId));
    };
    const inTrial = (s: YallappSubscription) => Boolean(this.planPayments.get(s.firstPaymentId)?.trialDays) && ![...this.planPayments.values()].some((p) => p.renewalOf === s.id);
    return [...this.yallappSubscriptions.values()]
      .filter(
        (s) =>
          s.status === "active" &&
          !s.cancelAtPeriodEnd &&
          input.months.includes(s.months) &&
          s.currentPeriodEnd !== null &&
          s.currentPeriodEnd.getTime() > input.from.getTime() &&
          s.currentPeriodEnd.getTime() <= input.to.getTime() &&
          (!input.raised || raised(s)) &&
          (input.trial === undefined || inTrial(s) === input.trial),
      )
      .sort((a, b) => a.currentPeriodEnd!.getTime() - b.currentPeriodEnd!.getTime())
      .slice(0, input.limit)
      .map(clone);
  }

  async listYallappSubscriptions(input: { clientId?: string; appId?: string; limit: number }): Promise<YallappSubscription[]> {
    return [...this.yallappSubscriptions.values()]
      .filter((s) => (!input.clientId || s.clientId === input.clientId) && (!input.appId || s.appId === input.appId))
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(0, input.limit)
      .map(clone);
  }

  async countPlanPayments(input: { status?: PlanPaymentStatus; deleted?: boolean; trial?: boolean } = {}): Promise<number> {
    return [...this.planPayments.values()].filter((p) => Boolean(p.deletedAt) === (input.deleted ?? false) && (!input.status || p.status === input.status) && (input.trial === undefined || Boolean(p.trialDays) === input.trial)).length;
  }

  async setPlanPaymentsDeleted(input: { ids?: string[]; status?: PlanPaymentStatus; trial?: boolean; deleted: { at: Date; by: string } | null }): Promise<PlanPayment[]> {
    const changed = [...this.planPayments.values()].filter(
      (p) => Boolean(p.deletedAt) === (input.deleted === null) && (!input.ids || input.ids.includes(p.id)) && (!input.status || p.status === input.status) && (input.trial === undefined || Boolean(p.trialDays) === input.trial),
    );
    return changed.map((p) => {
      const next = { ...p, deletedAt: input.deleted?.at ?? null, deletedBy: input.deleted?.by ?? null };
      this.planPayments.set(p.id, next);
      return clone(next);
    });
  }

  async listPlanPayments(input: { clientId?: string; appId?: string; id?: string; status?: PlanPaymentStatus; agencyId?: string; deleted?: "only" | "with"; trial?: boolean; limit: number }): Promise<PlanPayment[]> {
    return [...this.planPayments.values()]
      .filter(
        (p) =>
          (input.deleted === "with" || Boolean(p.deletedAt) === (input.deleted === "only")) &&
          (!input.agencyId || p.agencyId === input.agencyId) &&
          (!input.clientId || p.clientId === input.clientId) &&
          (!input.appId || p.appId === input.appId) &&
          (!input.id || p.id === input.id) &&
          (!input.status || p.status === input.status) &&
          (input.trial === undefined || Boolean(p.trialDays) === input.trial),
      )
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(0, input.limit)
      .map(clone);
  }

  async listPlatformSettings(): Promise<PlatformSetting[]> {
    return [...this.platformSettings.values()].map(clone);
  }

  async setPlatformSetting<K extends PlatformSettingKey>(key: K, value: PlatformSettingValues[K] | null, updatedBy: string, now: Date): Promise<void> {
    if (value === null) this.platformSettings.delete(key);
    else this.platformSettings.set(key, clone({ key, value, updatedAt: now, updatedBy }) as PlatformSetting);
  }

  // 23 News & blog

  private articles = new Map<number, Article>();
  private nextArticleId = 1;
  private articleCategories = new Map<number, ArticleCategory>();
  private nextArticleCategoryId = 1;
  private newsSettings = new Map<string, NewsSettings>();

  async listArticles(appId: string): Promise<Article[]> {
    return [...this.articles.values()]
      .filter((a) => a.appId === appId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime() || b.id - a.id)
      .map(clone);
  }

  async getArticle(appId: string, id: number): Promise<Article | null> {
    const article = this.articles.get(id);
    return article && article.appId === appId ? clone(article) : null;
  }

  async createArticle(input: ArticleInput, now: Date): Promise<Article> {
    const article: Article = { ...clone(input), id: this.nextArticleId++, createdAt: now, updatedAt: now };
    this.articles.set(article.id, clone(article));
    return article;
  }

  async updateArticle(appId: string, id: number, patch: Partial<ArticleInput>, now: Date): Promise<void> {
    const article = this.articles.get(id);
    if (article && article.appId === appId) this.articles.set(id, clone({ ...article, ...patch, appId, id, updatedAt: now }));
  }

  async deleteArticle(appId: string, id: number): Promise<void> {
    if (this.articles.get(id)?.appId === appId) this.articles.delete(id);
  }

  async listArticleCategories(appId: string): Promise<ArticleCategory[]> {
    return [...this.articleCategories.values()]
      .filter((c) => c.appId === appId)
      .sort((a, b) => a.position - b.position || a.id - b.id)
      .map(clone);
  }

  async createArticleCategory(input: Omit<ArticleCategory, "id">): Promise<ArticleCategory> {
    const category: ArticleCategory = { ...clone(input), id: this.nextArticleCategoryId++ };
    this.articleCategories.set(category.id, clone(category));
    return category;
  }

  async updateArticleCategory(appId: string, id: number, patch: Partial<Pick<ArticleCategory, "name" | "position">>): Promise<void> {
    const category = this.articleCategories.get(id);
    if (category && category.appId === appId) this.articleCategories.set(id, clone({ ...category, ...patch }));
  }

  async deleteArticleCategory(appId: string, id: number): Promise<void> {
    if (this.articleCategories.get(id)?.appId !== appId) return;
    this.articleCategories.delete(id);
    for (const article of this.articles.values()) {
      if (article.appId === appId && article.categoryIds.includes(id)) article.categoryIds = article.categoryIds.filter((c) => c !== id);
    }
  }

  async getNewsSettings(appId: string): Promise<NewsSettings | null> {
    const settings = this.newsSettings.get(appId);
    return settings ? clone(settings) : null;
  }

  async saveNewsSettings(appId: string, settings: NewsSettings, now: Date): Promise<void> {
    void now;
    this.newsSettings.set(appId, clone(settings));
  }

  // 28 Events & tickets

  private events = new Map<number, EventRecord>();
  private nextEventId = 1;
  private ticketTypes = new Map<number, TicketType>();
  private nextTicketTypeId = 1;
  private tickets = new Map<number, EventTicket>();
  private nextTicketId = 1;
  private eventSettings = new Map<string, EventSettings>();

  async listEvents(appId: string): Promise<EventRecord[]> {
    return [...this.events.values()]
      .filter((e) => e.appId === appId)
      .sort((a, b) => a.startAt.getTime() - b.startAt.getTime() || a.id - b.id)
      .map(clone);
  }

  async getEvent(appId: string, id: number): Promise<EventRecord | null> {
    const event = this.events.get(id);
    return event && event.appId === appId ? clone(event) : null;
  }

  async createEvent(input: EventInput, now: Date): Promise<EventRecord> {
    const event: EventRecord = { ...clone(input), id: this.nextEventId++, createdAt: now, updatedAt: now };
    this.events.set(event.id, clone(event));
    return event;
  }

  async updateEvent(appId: string, id: number, patch: Partial<EventInput>, now: Date): Promise<void> {
    const event = this.events.get(id);
    if (event && event.appId === appId) this.events.set(id, clone({ ...event, ...patch, appId, id, updatedAt: now }));
  }

  async deleteEvent(appId: string, id: number): Promise<void> {
    if (this.events.get(id)?.appId !== appId) return;
    this.events.delete(id);
    for (const [key, t] of this.ticketTypes) if (t.eventId === id) this.ticketTypes.delete(key);
    for (const [key, t] of this.tickets) if (t.eventId === id) this.tickets.delete(key);
  }

  async listTicketTypes(appId: string, eventId?: number): Promise<TicketType[]> {
    return [...this.ticketTypes.values()]
      .filter((t) => t.appId === appId && (eventId === undefined || t.eventId === eventId))
      .sort((a, b) => a.eventId - b.eventId || a.position - b.position || a.id - b.id)
      .map(clone);
  }

  async createTicketType(input: TicketTypeInput, now: Date): Promise<TicketType> {
    const type: TicketType = { ...clone(input), id: this.nextTicketTypeId++, createdAt: now };
    this.ticketTypes.set(type.id, clone(type));
    return type;
  }

  async updateTicketType(appId: string, id: number, patch: Partial<Omit<TicketTypeInput, "appId" | "eventId">>): Promise<void> {
    const type = this.ticketTypes.get(id);
    if (type && type.appId === appId) this.ticketTypes.set(id, clone({ ...type, ...patch, id, appId, eventId: type.eventId }));
  }

  async deleteTicketType(appId: string, id: number): Promise<void> {
    if (this.ticketTypes.get(id)?.appId !== appId) return;
    this.ticketTypes.delete(id);
    for (const [key, t] of this.tickets) if (t.ticketTypeId === id) this.tickets.delete(key);
  }

  /** Whether a ticket takes a place: issued, used, or held for a payment that may still come. */
  private holdsPlace(t: EventTicket, now: Date): boolean {
    return t.status === "valid" || t.status === "used" || (t.status === "pending" && t.holdUntil !== null && t.holdUntil.getTime() > now.getTime());
  }

  async claimTickets(claim: TicketClaim): Promise<{ ok: true; tickets: EventTicket[] } | { ok: false; reason: TicketClaimRefusal }> {
    // No await between the count and the write: claims can't interleave in one process.
    const event = this.events.get(claim.eventId);
    const type = this.ticketTypes.get(claim.ticketTypeId);
    if (!event || event.appId !== claim.appId || event.status !== "published" || !type || type.eventId !== event.id) return { ok: false, reason: "not_on_sale" };
    const holding = [...this.tickets.values()].filter((t) => t.eventId === event.id && this.holdsPlace(t, claim.now));
    const wanted = claim.tickets.length;
    if (event.capacity !== null && holding.length + wanted > event.capacity) return { ok: false, reason: "sold_out" };
    if (type.capacity !== null && holding.filter((t) => t.ticketTypeId === type.id).length + wanted > type.capacity) return { ok: false, reason: "sold_out" };
    const issued = claim.tickets.map((t): EventTicket => ({
      id: this.nextTicketId++,
      appId: claim.appId,
      eventId: event.id,
      ticketTypeId: type.id,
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
    for (const t of issued) this.tickets.set(t.id, clone(t));
    return { ok: true, tickets: issued.map(clone) };
  }

  async countTicketPlaces(appId: string, now: Date): Promise<{ eventId: number; ticketTypeId: number; count: number }[]> {
    const counts = new Map<number, { eventId: number; ticketTypeId: number; count: number }>();
    for (const t of this.tickets.values()) {
      if (t.appId !== appId || !this.holdsPlace(t, now)) continue;
      const row = counts.get(t.ticketTypeId) ?? { eventId: t.eventId, ticketTypeId: t.ticketTypeId, count: 0 };
      row.count++;
      counts.set(t.ticketTypeId, row);
    }
    return [...counts.values()];
  }

  async listTickets(input: { appId: string; eventId?: number; userId?: number; orderId?: number }): Promise<EventTicket[]> {
    return [...this.tickets.values()]
      .filter(
        (t) =>
          t.appId === input.appId &&
          (input.eventId === undefined || t.eventId === input.eventId) &&
          (input.userId === undefined || t.userId === input.userId) &&
          (input.orderId === undefined || t.orderId === input.orderId),
      )
      .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime() || a.id - b.id)
      .map(clone);
  }

  async getTicketByCode(appId: string, code: string): Promise<EventTicket | null> {
    const ticket = [...this.tickets.values()].find((t) => t.appId === appId && t.code === code);
    return ticket ? clone(ticket) : null;
  }

  async issueOrderTickets(appId: string, orderId: number, now: Date): Promise<{ issued: number; released: number }> {
    // No await: nothing can claim a place in between, in one process.
    const pending = [...this.tickets.values()].filter((t) => t.appId === appId && t.orderId === orderId && t.status === "pending");
    const held = pending.filter((t) => this.holdsPlace(t, now));
    const lapsed = pending.filter((t) => !this.holdsPlace(t, now));
    for (const t of held) {
      t.status = "valid";
      t.holdUntil = null;
    }
    if (lapsed.length === 0) return { issued: held.length, released: 0 };
    // 49 Paid after the hold ended: only while the places are still free.
    const event = this.events.get(lapsed[0]!.eventId);
    const holding = [...this.tickets.values()].filter((t) => t.eventId === lapsed[0]!.eventId && this.holdsPlace(t, now));
    let free = event !== undefined && event.status === "published" && (event.capacity === null || holding.length + lapsed.length <= event.capacity);
    for (const typeId of new Set(lapsed.map((t) => t.ticketTypeId))) {
      const type = this.ticketTypes.get(typeId);
      const wanted = lapsed.filter((t) => t.ticketTypeId === typeId).length;
      if (!type || (type.capacity !== null && holding.filter((t) => t.ticketTypeId === typeId).length + wanted > type.capacity)) free = false;
    }
    for (const t of lapsed) {
      t.status = free ? "valid" : "cancelled";
      t.cancelledAt = free ? null : now;
      t.holdUntil = null;
    }
    return free ? { issued: pending.length, released: 0 } : { issued: held.length, released: lapsed.length };
  }

  async holdOrderTickets(appId: string, orderId: number, until: Date, now: Date): Promise<number> {
    let held = 0;
    for (const t of this.tickets.values()) {
      if (t.appId === appId && t.orderId === orderId && t.status === "pending" && this.holdsPlace(t, now)) {
        t.holdUntil = until;
        held++;
      }
    }
    return held;
  }

  async checkInTicket(appId: string, code: string, now: Date): Promise<CheckInResult> {
    const ticket = [...this.tickets.values()].find((t) => t.appId === appId && t.code === code);
    if (!ticket) return { ok: false, reason: "not_found" };
    if (ticket.status !== "valid") return { ok: false, reason: ticket.status, ticket: clone(ticket) };
    ticket.status = "used";
    ticket.usedAt = now;
    return { ok: true, ticket: clone(ticket) };
  }

  async cancelTickets(appId: string, input: { ids?: number[]; eventId?: number; refunded?: boolean }, now: Date): Promise<number> {
    if (input.ids === undefined && input.eventId === undefined) return 0;
    let cancelled = 0;
    for (const t of this.tickets.values()) {
      if (t.appId !== appId || t.status !== "valid") continue;
      if (input.ids !== undefined && !input.ids.includes(t.id)) continue;
      if (input.eventId !== undefined && t.eventId !== input.eventId) continue;
      t.status = "cancelled";
      t.cancelledAt = now;
      if (input.refunded) t.refundedAt = now;
      cancelled++;
    }
    return cancelled;
  }

  async getEventSettings(appId: string): Promise<EventSettings | null> {
    const settings = this.eventSettings.get(appId);
    return settings ? clone(settings) : null;
  }

  async saveEventSettings(appId: string, settings: EventSettings, now: Date): Promise<void> {
    void now;
    this.eventSettings.set(appId, clone(settings));
  }

  // 29 Charity & donations

  private campaigns = new Map<number, Campaign>();
  private nextCampaignId = 1;
  private donations = new Map<number, Donation>();
  private nextDonationId = 1;
  private donationSettings = new Map<string, DonationSettings>();

  async listCampaigns(appId: string): Promise<Campaign[]> {
    return [...this.campaigns.values()]
      .filter((c) => c.appId === appId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime() || b.id - a.id)
      .map(clone);
  }

  async getCampaign(appId: string, id: number): Promise<Campaign | null> {
    const campaign = this.campaigns.get(id);
    return campaign && campaign.appId === appId ? clone(campaign) : null;
  }

  async createCampaign(input: CampaignInput, now: Date): Promise<Campaign> {
    const campaign: Campaign = { ...clone(input), id: this.nextCampaignId++, raisedCents: 0, donorCount: 0, createdAt: now, updatedAt: now };
    this.campaigns.set(campaign.id, clone(campaign));
    return campaign;
  }

  async updateCampaign(appId: string, id: number, patch: Partial<CampaignInput>, now: Date): Promise<void> {
    const campaign = this.campaigns.get(id);
    if (!campaign || campaign.appId !== appId) return;
    const { raisedCents, donorCount } = campaign;
    this.campaigns.set(id, clone({ ...campaign, ...patch, appId, id, raisedCents, donorCount, updatedAt: now }));
  }

  async deleteCampaign(appId: string, id: number): Promise<void> {
    if (this.campaigns.get(id)?.appId !== appId) return;
    this.campaigns.delete(id);
    for (const donation of this.donations.values()) if (donation.campaignId === id) donation.campaignId = null;
  }

  async setCampaignTotals(appId: string, id: number, totals: Pick<Campaign, "raisedCents" | "donorCount">): Promise<void> {
    const campaign = this.campaigns.get(id);
    if (campaign && campaign.appId === appId) this.campaigns.set(id, { ...campaign, raisedCents: totals.raisedCents, donorCount: totals.donorCount });
  }

  async createDonation(input: DonationInput): Promise<Donation> {
    if ([...this.donations.values()].some((d) => d.tokenHash === input.tokenHash || d.receiptCode === input.receiptCode)) {
      throw new Error("Duplicate donation token.");
    }
    const donation: Donation = { ...clone(input), id: this.nextDonationId++ };
    this.donations.set(donation.id, clone(donation));
    return donation;
  }

  async getDonation(appId: string, id: number): Promise<Donation | null> {
    const donation = this.donations.get(id);
    return donation && donation.appId === appId ? clone(donation) : null;
  }

  async getDonationByToken(tokenHash: string): Promise<Donation | null> {
    const donation = [...this.donations.values()].find((d) => d.tokenHash === tokenHash);
    return donation ? clone(donation) : null;
  }

  async getDonationByReceipt(receiptCode: string): Promise<Donation | null> {
    const donation = [...this.donations.values()].find((d) => d.receiptCode === receiptCode);
    return donation ? clone(donation) : null;
  }

  async updateDonation(appId: string, id: number, patch: DonationPatch): Promise<void> {
    const donation = this.donations.get(id);
    if (donation && donation.appId === appId) this.donations.set(id, clone({ ...donation, ...patch, appId, id }));
  }

  async payDonation(appId: string, id: number, paymentId: string, now: Date, options: { count?: boolean } = {}): Promise<boolean> {
    const donation = this.donations.get(id);
    if (!donation || donation.appId !== appId || donation.status !== "pending") return false;
    const firstFromDonor =
      donation.donorEmail === null ||
      ![...this.donations.values()].some(
        (d) => d.id !== id && d.appId === appId && d.campaignId === donation.campaignId && d.status === "paid" && d.donorEmail === donation.donorEmail,
      );
    this.donations.set(id, { ...donation, status: "paid", paymentId, paidAt: now, updatedAt: now });
    const campaign = donation.campaignId !== null ? this.campaigns.get(donation.campaignId) : undefined;
    if (campaign && options.count !== false) {
      campaign.raisedCents += donation.amountCents;
      if (firstFromDonor) campaign.donorCount += 1;
    }
    return true;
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
    const all = [...this.donations.values()]
      .filter(
        (d) =>
          d.appId === input.appId &&
          (input.campaignId === undefined || d.campaignId === input.campaignId) &&
          (input.userId === undefined || d.userId === input.userId) &&
          (!input.statuses || input.statuses.includes(d.status)) &&
          (!input.paidFrom || Boolean(d.paidAt && d.paidAt >= input.paidFrom)) &&
          (!input.paidBefore || Boolean(d.paidAt && d.paidAt < input.paidBefore)),
      )
      .sort((a, b) => (b.paidAt ?? b.createdAt).getTime() - (a.paidAt ?? a.createdAt).getTime() || b.id - a.id);
    return { items: all.slice(input.offset, input.offset + input.limit).map(clone), total: all.length };
  }

  async listCampaignDonorUserIds(appId: string, campaignId: number): Promise<number[]> {
    const ids = new Set<number>();
    for (const d of this.donations.values()) {
      if (d.appId === appId && d.campaignId === campaignId && d.status === "paid" && d.userId !== null) ids.add(d.userId);
    }
    return [...ids].sort((a, b) => a - b);
  }

  async getDonationSettings(appId: string): Promise<DonationSettings | null> {
    const settings = this.donationSettings.get(appId);
    return settings ? clone(settings) : null;
  }

  async saveDonationSettings(appId: string, settings: DonationSettings, now: Date): Promise<void> {
    void now;
    this.donationSettings.set(appId, clone(settings));
  }

  // 104 Delivery and courier companies

  private deliverySettings = new Map<string, DeliverySettings>();
  private deliveryServices = new Map<number, DeliveryService>();
  private nextDeliveryServiceId = 1;
  private couriers = new Map<number, Courier>();
  private nextCourierId = 1;
  private shipments = new Map<number, Shipment>();
  private nextShipmentId = 1;

  async getDeliverySettings(appId: string): Promise<DeliverySettings | null> {
    const settings = this.deliverySettings.get(appId);
    return settings ? clone(settings) : null;
  }

  async listDeliverySettings(appIds: readonly string[]): Promise<Map<string, DeliverySettings>> {
    return new Map([...this.deliverySettings].filter(([appId]) => appIds.includes(appId)).map(([appId, settings]) => [appId, clone(settings)]));
  }

  async saveDeliverySettings(appId: string, settings: DeliverySettings, now: Date): Promise<void> {
    void now;
    this.deliverySettings.set(appId, clone(settings));
  }

  async listDeliveryServices(appId: string): Promise<DeliveryService[]> {
    return [...this.deliveryServices.values()]
      .filter((s) => s.appId === appId)
      .sort((a, b) => a.position - b.position || a.id - b.id)
      .map(clone);
  }

  async getDeliveryService(appId: string, id: number): Promise<DeliveryService | null> {
    const service = this.deliveryServices.get(id);
    return service && service.appId === appId ? clone(service) : null;
  }

  async createDeliveryService(input: DeliveryServiceInput, now: Date): Promise<DeliveryService> {
    const service: DeliveryService = { ...clone(input), id: this.nextDeliveryServiceId++, createdAt: now, updatedAt: now };
    this.deliveryServices.set(service.id, clone(service));
    return service;
  }

  async updateDeliveryService(appId: string, id: number, patch: Partial<DeliveryServiceInput>, now: Date): Promise<void> {
    const service = this.deliveryServices.get(id);
    if (service && service.appId === appId) this.deliveryServices.set(id, clone({ ...service, ...patch, appId, id, updatedAt: now }));
  }

  async deleteDeliveryService(appId: string, id: number): Promise<void> {
    if (this.deliveryServices.get(id)?.appId !== appId) return;
    this.deliveryServices.delete(id);
    for (const shipment of this.shipments.values()) if (shipment.appId === appId && shipment.serviceId === id) shipment.serviceId = null;
  }

  // 105.4 Schools

  private schoolSettings = new Map<string, SchoolSettings>();
  private schoolClasses = new Map<number, SchoolClass>();
  private schoolSubjects = new Map<number, SchoolSubject>();
  private schoolPeople = new Map<number, SchoolPerson>();
  private schoolFamily: SchoolFamilyLink[] = [];
  private schoolPeriods = new Map<number, SchoolPeriod>();
  /** Keyed `studentId:date`. */
  private schoolAttendance = new Map<string, SchoolAttendance>();
  private schoolHomework = new Map<number, SchoolHomework>();
  /** Keyed `homeworkId:studentId`. */
  private schoolSubmissions = new Map<string, SchoolSubmission>();
  private schoolAssessments = new Map<number, SchoolAssessment>();
  /** Keyed `assessmentId:studentId`. */
  private schoolScores = new Map<string, SchoolScore>();
  private schoolAnnouncements = new Map<number, SchoolAnnouncement>();
  private schoolFees = new Map<number, SchoolFee>();
  /** 113.2 Keyed `personId:date`. */
  private schoolCheckins = new Map<string, SchoolCheckin>();
  /** 113.3 */
  private schoolLeave = new Map<number, SchoolLeave>();
  // 113.8
  private schoolEvents = new Map<number, SchoolEvent>();
  private schoolExams = new Map<number, SchoolExam>();
  private schoolBehaviourCategories = new Map<number, SchoolBehaviourCategory>();
  private schoolBehaviour = new Map<number, SchoolBehaviourNote>();
  private nextSchoolId = 1;

  async getSchoolSettings(appId: string): Promise<SchoolSettings | null> {
    const settings = this.schoolSettings.get(appId);
    return settings ? clone(settings) : null;
  }

  async saveSchoolSettings(appId: string, settings: SchoolSettings): Promise<void> {
    this.schoolSettings.set(appId, clone(settings));
  }

  async listSchoolClasses(appId: string): Promise<SchoolClass[]> {
    return [...this.schoolClasses.values()].filter((c) => c.appId === appId).sort((a, b) => a.position - b.position || a.id - b.id).map(clone);
  }

  async saveSchoolClass(input: Pick<SchoolClass, "appId" | "name" | "grade" | "homeroomTeacherId"> & { id: number | null }, now: Date): Promise<SchoolClass | null> {
    if (input.id === null) {
      const position = Math.max(0, ...[...this.schoolClasses.values()].filter((c) => c.appId === input.appId).map((c) => c.position)) + 1;
      const made: SchoolClass = { id: this.nextSchoolId++, appId: input.appId, name: input.name, grade: input.grade, homeroomTeacherId: input.homeroomTeacherId, position, createdAt: now, updatedAt: now };
      this.schoolClasses.set(made.id, clone(made));
      return made;
    }
    const found = this.schoolClasses.get(input.id);
    if (!found || found.appId !== input.appId) return null;
    const next = { ...found, name: input.name, grade: input.grade, homeroomTeacherId: input.homeroomTeacherId, updatedAt: now };
    this.schoolClasses.set(found.id, clone(next));
    return clone(next);
  }

  async deleteSchoolClass(appId: string, id: number): Promise<void> {
    const found = this.schoolClasses.get(id);
    if (!found || found.appId !== appId) return;
    this.schoolClasses.delete(id);
    for (const p of this.schoolPeople.values()) if (p.classId === id) p.classId = null;
    for (const [key, p] of this.schoolPeriods) if (p.classId === id) this.schoolPeriods.delete(key);
    for (const h of [...this.schoolHomework.values()]) if (h.classId === id) await this.deleteSchoolHomework(appId, h.id);
    for (const a of [...this.schoolAssessments.values()]) if (a.classId === id) await this.deleteSchoolAssessment(appId, a.id);
    // 113.5 Its progress goes; its reports stay, without a class.
    for (const [key, p] of this.schoolTopicProgress) if (p.classId === id) this.schoolTopicProgress.delete(key);
    for (const r of this.schoolReports.values()) if (r.classId === id) r.classId = null;
    // 113.8 Its events and exams go with it; its students' behaviour stays theirs.
    for (const [key, e] of this.schoolEvents) if (e.classId === id) this.schoolEvents.delete(key);
    for (const [key, e] of this.schoolExams) if (e.classId === id) this.schoolExams.delete(key);
    for (const n of this.schoolBehaviour.values()) if (n.classId === id) n.classId = null;
    // 113.4 A class's permission slips go with it, and their answers.
    for (const slip of [...this.schoolSlips.values()]) if (slip.classId === id) await this.deleteSchoolSlip(appId, slip.id);
  }

  async listSchoolSubjects(appId: string): Promise<SchoolSubject[]> {
    return [...this.schoolSubjects.values()].filter((s) => s.appId === appId).sort((a, b) => a.name.localeCompare(b.name)).map(clone);
  }

  async saveSchoolSubject(input: { appId: string; id: number | null; name: string }, now: Date): Promise<{ ok: true; subject: SchoolSubject } | { ok: false; reason: "duplicate" | "not_found" }> {
    const taken = [...this.schoolSubjects.values()].some((s) => s.appId === input.appId && s.id !== input.id && s.name.toLowerCase() === input.name.toLowerCase());
    if (taken) return { ok: false, reason: "duplicate" };
    if (input.id === null) {
      const made: SchoolSubject = { id: this.nextSchoolId++, appId: input.appId, name: input.name, createdAt: now };
      this.schoolSubjects.set(made.id, clone(made));
      return { ok: true, subject: made };
    }
    const found = this.schoolSubjects.get(input.id);
    if (!found || found.appId !== input.appId) return { ok: false, reason: "not_found" };
    found.name = input.name;
    return { ok: true, subject: clone(found) };
  }

  async deleteSchoolSubject(appId: string, id: number): Promise<void> {
    const found = this.schoolSubjects.get(id);
    if (!found || found.appId !== appId) return;
    this.schoolSubjects.delete(id);
    for (const [key, p] of this.schoolPeriods) if (p.subjectId === id) this.schoolPeriods.delete(key);
    // 113.5 Its syllabus goes; reports on it stay, without a subject.
    for (const u of [...this.schoolSyllabusUnits.values()]) if (u.subjectId === id) await this.deleteSchoolSyllabusUnit(appId, u.id);
    for (const r of this.schoolReports.values()) if (r.subjectId === id) r.subjectId = null;
    for (const [key, e] of this.schoolExams) if (e.subjectId === id) this.schoolExams.delete(key);
  }

  async listSchoolPeople(appId: string, filter: { role?: SchoolRole; classId?: number; ids?: number[] } = {}): Promise<SchoolPerson[]> {
    return [...this.schoolPeople.values()]
      .filter((p) => p.appId === appId && (!filter.role || p.role === filter.role) && (filter.classId === undefined || p.classId === filter.classId) && (!filter.ids || filter.ids.includes(p.id)))
      .sort((a, b) => a.name.localeCompare(b.name) || a.id - b.id)
      .map(clone);
  }

  async getSchoolPerson(appId: string, id: number): Promise<SchoolPerson | null> {
    const found = this.schoolPeople.get(id);
    return found && found.appId === appId ? clone(found) : null;
  }

  async findSchoolPeople(appId: string, who: { phone: string | null; email: string | null }): Promise<SchoolPerson[]> {
    if (!who.phone && !who.email) return [];
    return [...this.schoolPeople.values()]
      .filter((p) => p.appId === appId && (who.phone ? p.phone === who.phone : who.email !== null && p.email === who.email.toLowerCase()))
      .sort((a, b) => a.id - b.id)
      .map(clone);
  }

  private schoolPersonTaken(appId: string, role: SchoolRole, id: number | null, phone: string | null, email: string | null): boolean {
    return [...this.schoolPeople.values()].some((p) => p.appId === appId && p.role === role && p.id !== id && ((phone !== null && p.phone === phone) || (email !== null && p.email === email)));
  }

  async createSchoolPerson(input: SchoolPersonInput, now: Date): Promise<{ ok: true; person: SchoolPerson } | { ok: false; reason: "duplicate" }> {
    if (this.schoolPersonTaken(input.appId, input.role, null, input.phone, input.email)) return { ok: false, reason: "duplicate" };
    const person: SchoolPerson = { department: null, ...clone(input), id: this.nextSchoolId++, userId: null, createdAt: now, updatedAt: now };
    this.schoolPeople.set(person.id, clone(person));
    return { ok: true, person };
  }

  async updateSchoolPerson(appId: string, id: number, patch: SchoolPersonPatch, now: Date): Promise<{ ok: boolean; reason?: "duplicate" }> {
    const found = this.schoolPeople.get(id);
    if (!found || found.appId !== appId) return { ok: false };
    const next = { ...found, ...clone(patch), updatedAt: now };
    if (this.schoolPersonTaken(appId, found.role, id, next.phone, next.email)) return { ok: false, reason: "duplicate" };
    this.schoolPeople.set(id, next);
    return { ok: true };
  }

  async deleteSchoolPerson(appId: string, id: number): Promise<void> {
    const found = this.schoolPeople.get(id);
    if (!found || found.appId !== appId) return;
    this.schoolPeople.delete(id);
    this.schoolFamily = this.schoolFamily.filter((l) => l.parentId !== id && l.studentId !== id);
    for (const [key, a] of this.schoolAttendance) if (a.studentId === id) this.schoolAttendance.delete(key);
    for (const [key, x] of this.schoolSubmissions) if (x.studentId === id) this.schoolSubmissions.delete(key);
    for (const [key, x] of this.schoolScores) if (x.studentId === id) this.schoolScores.delete(key);
    for (const [key, f] of this.schoolFees) if (f.studentId === id) this.schoolFees.delete(key);
    for (const [key, c] of this.schoolCheckins) if (c.personId === id) this.schoolCheckins.delete(key);
    for (const [key, l] of this.schoolLeave) if (l.personId === id) this.schoolLeave.delete(key);
    // 113.4 A student's answers, excuses and pick-up go with them; a parent's stay, without them.
    for (const [key, x] of this.schoolSlipAnswers) if (x.studentId === id) this.schoolSlipAnswers.delete(key);
    for (const x of this.schoolSlipAnswers.values()) if (x.parentId === id) x.parentId = null;
    for (const [key, x] of this.schoolExcuses) if (x.studentId === id) this.schoolExcuses.delete(key);
    for (const x of this.schoolExcuses.values()) if (x.parentId === id) x.parentId = null;
    this.schoolPickups.delete(id);
    for (const [key, x] of this.schoolPickupNotes) if (x.studentId === id) this.schoolPickupNotes.delete(key);
    // 113.12 Their salary goes with them; their payslips and advances stay, with their name.
    this.schoolSalaries.delete(`${appId}:${id}`);
    for (const [key, n] of this.schoolBehaviour) if (n.studentId === id) this.schoolBehaviour.delete(key);
    for (const p of this.schoolPeriods.values()) if (p.teacherId === id) p.teacherId = null;
    // 113.5 A student's reports go with them; a teacher's stay, with their name.
    for (const [key, r] of this.schoolReports) if (r.studentId === id) this.schoolReports.delete(key);
    for (const r of this.schoolReports.values()) if (r.teacherId === id) r.teacherId = null;
    for (const p of this.schoolTopicProgress.values()) if (p.teacherId === id) p.teacherId = null;
    // 113.6 Their school conversations, with their messages, places and reports (the foreign keys).
    const conversations = [...this.chatConversations.values()].filter((c) => c.kind === "school" && (c.schoolTeacherId === id || c.schoolPersonId === id)).map((c) => c.id);
    for (const [key, m] of this.chatMessages) if (conversations.includes(m.conversationId)) this.chatMessages.delete(key);
    for (const [key, p] of this.chatParticipants) if (conversations.includes(p.conversationId)) this.chatParticipants.delete(key);
    for (const [key, r] of this.chatReports) if (conversations.includes(r.conversationId)) this.chatReports.delete(key);
    for (const conversationId of conversations) this.chatConversations.delete(conversationId);
    // 113.10 Off the bus; 113.11 their loans and holds go.
    for (const r of this.schoolBusRoutes.values()) {
      if (r.driverId === id) r.driverId = null;
      if (r.supervisorId === id) r.supervisorId = null;
    }
    for (const [key, r] of this.schoolBusRiders) if (r.studentId === id) this.schoolBusRiders.delete(key);
    for (const [key, m] of this.schoolBusMarks) if (m.studentId === id) this.schoolBusMarks.delete(key);
    for (const [key, l] of this.schoolBookLoans) if (l.personId === id) this.schoolBookLoans.delete(key);
    for (const [key, h] of this.schoolBookHolds) if (h.personId === id) this.schoolBookHolds.delete(key);
    // 113.9 Their place at the university, and a lecturer's sections and advisees.
    this.dropUniPerson(appId, id);
  }

  async listSchoolFamily(appId: string, filter: { parentId?: number; studentId?: number }): Promise<SchoolFamilyLink[]> {
    return this.schoolFamily
      .filter((l) => l.appId === appId && (filter.parentId === undefined || l.parentId === filter.parentId) && (filter.studentId === undefined || l.studentId === filter.studentId))
      .map(clone);
  }

  async setSchoolChildren(appId: string, parentId: number, studentIds: number[]): Promise<void> {
    this.schoolFamily = this.schoolFamily.filter((l) => !(l.appId === appId && l.parentId === parentId));
    for (const studentId of [...new Set(studentIds)]) {
      const student = this.schoolPeople.get(studentId);
      if (student && student.appId === appId && student.role === "student") this.schoolFamily.push({ appId, parentId, studentId });
    }
  }

  async listSchoolPeriods(appId: string, filter: { classId?: number; teacherId?: number } = {}): Promise<SchoolPeriod[]> {
    return [...this.schoolPeriods.values()]
      .filter((p) => p.appId === appId && (filter.classId === undefined || p.classId === filter.classId) && (filter.teacherId === undefined || p.teacherId === filter.teacherId))
      .sort((a, b) => a.weekday - b.weekday || a.startMinute - b.startMinute || a.id - b.id)
      .map(clone);
  }

  async saveSchoolPeriod(input: Omit<SchoolPeriod, "id"> & { id: number | null }): Promise<SchoolPeriod | null> {
    if (input.id !== null) {
      const found = this.schoolPeriods.get(input.id);
      if (!found || found.appId !== input.appId) return null;
    }
    const period: SchoolPeriod = { ...clone(input), id: input.id ?? this.nextSchoolId++ };
    this.schoolPeriods.set(period.id, clone(period));
    return period;
  }

  async deleteSchoolPeriod(appId: string, id: number): Promise<void> {
    const found = this.schoolPeriods.get(id);
    if (found && found.appId === appId) this.schoolPeriods.delete(id);
  }

  async listSchoolAttendance(appId: string, filter: { classId?: number; studentId?: number; from?: string; to?: string }): Promise<SchoolAttendance[]> {
    return [...this.schoolAttendance.values()]
      .filter(
        (a) =>
          a.appId === appId &&
          (filter.classId === undefined || a.classId === filter.classId) &&
          (filter.studentId === undefined || a.studentId === filter.studentId) &&
          (!filter.from || a.date >= filter.from) &&
          (!filter.to || a.date <= filter.to),
      )
      .sort((a, b) => b.date.localeCompare(a.date) || a.studentId - b.studentId)
      .map(clone);
  }

  async saveSchoolAttendance(rows: SchoolAttendance[]): Promise<void> {
    for (const row of rows) this.schoolAttendance.set(`${row.studentId}:${row.date}`, clone(row));
  }

  async listSchoolHomework(appId: string, filter: { classId?: number; classIds?: number[]; teacherId?: number } = {}): Promise<SchoolHomework[]> {
    return [...this.schoolHomework.values()]
      .filter(
        (h) =>
          h.appId === appId &&
          (filter.classId === undefined || h.classId === filter.classId) &&
          (!filter.classIds || filter.classIds.includes(h.classId)) &&
          (filter.teacherId === undefined || h.teacherId === filter.teacherId),
      )
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime() || b.id - a.id)
      .map(clone);
  }

  async getSchoolHomework(appId: string, id: number): Promise<SchoolHomework | null> {
    const found = this.schoolHomework.get(id);
    return found && found.appId === appId ? clone(found) : null;
  }

  async createSchoolHomework(input: Omit<SchoolHomework, "id">): Promise<SchoolHomework> {
    const made: SchoolHomework = { ...clone(input), id: this.nextSchoolId++ };
    this.schoolHomework.set(made.id, clone(made));
    return made;
  }

  async deleteSchoolHomework(appId: string, id: number): Promise<void> {
    const found = this.schoolHomework.get(id);
    if (!found || found.appId !== appId) return;
    this.schoolHomework.delete(id);
    for (const [key, x] of this.schoolSubmissions) if (x.homeworkId === id) this.schoolSubmissions.delete(key);
  }

  async listSchoolSubmissions(appId: string, filter: { homeworkId?: number; studentId?: number; homeworkIds?: number[] }): Promise<SchoolSubmission[]> {
    return [...this.schoolSubmissions.values()]
      .filter(
        (x) =>
          x.appId === appId &&
          (filter.homeworkId === undefined || x.homeworkId === filter.homeworkId) &&
          (filter.studentId === undefined || x.studentId === filter.studentId) &&
          (!filter.homeworkIds || filter.homeworkIds.includes(x.homeworkId)),
      )
      .map(clone);
  }

  async saveSchoolSubmission(submission: SchoolSubmission): Promise<void> {
    this.schoolSubmissions.set(`${submission.homeworkId}:${submission.studentId}`, clone(submission));
  }

  async listSchoolAssessments(appId: string, filter: { classId?: number; classIds?: number[]; teacherId?: number } = {}): Promise<SchoolAssessment[]> {
    return [...this.schoolAssessments.values()]
      .filter(
        (a) =>
          a.appId === appId &&
          (filter.classId === undefined || a.classId === filter.classId) &&
          (!filter.classIds || filter.classIds.includes(a.classId)) &&
          (filter.teacherId === undefined || a.teacherId === filter.teacherId),
      )
      .sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id)
      .map(clone);
  }

  async getSchoolAssessment(appId: string, id: number): Promise<SchoolAssessment | null> {
    const found = this.schoolAssessments.get(id);
    return found && found.appId === appId ? clone(found) : null;
  }

  async createSchoolAssessment(input: Omit<SchoolAssessment, "id">): Promise<SchoolAssessment> {
    const made: SchoolAssessment = { ...clone(input), id: this.nextSchoolId++ };
    this.schoolAssessments.set(made.id, clone(made));
    return made;
  }

  async deleteSchoolAssessment(appId: string, id: number): Promise<void> {
    const found = this.schoolAssessments.get(id);
    if (!found || found.appId !== appId) return;
    this.schoolAssessments.delete(id);
    for (const [key, x] of this.schoolScores) if (x.assessmentId === id) this.schoolScores.delete(key);
  }

  async listSchoolScores(appId: string, filter: { assessmentId?: number; studentId?: number }): Promise<SchoolScore[]> {
    return [...this.schoolScores.values()]
      .filter((x) => x.appId === appId && (filter.assessmentId === undefined || x.assessmentId === filter.assessmentId) && (filter.studentId === undefined || x.studentId === filter.studentId))
      .map(clone);
  }

  async saveSchoolScores(appId: string, assessmentId: number, rows: { studentId: number; score: number | null; note: string | null }[], now: Date): Promise<void> {
    for (const row of rows) {
      const key = `${assessmentId}:${row.studentId}`;
      if (row.score === null) this.schoolScores.delete(key);
      else this.schoolScores.set(key, { appId, assessmentId, studentId: row.studentId, score: row.score, note: row.note, updatedAt: now });
    }
  }

  async listSchoolAnnouncements(appId: string, filter: { offset?: number; limit?: number } = {}): Promise<SchoolAnnouncement[]> {
    const all = [...this.schoolAnnouncements.values()].filter((a) => a.appId === appId).sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime() || b.id - a.id);
    const offset = filter.offset ?? 0;
    return all.slice(offset, filter.limit === undefined ? undefined : offset + filter.limit).map(clone);
  }

  async createSchoolAnnouncement(input: Omit<SchoolAnnouncement, "id">): Promise<SchoolAnnouncement> {
    const made: SchoolAnnouncement = { ...clone(input), id: this.nextSchoolId++ };
    this.schoolAnnouncements.set(made.id, clone(made));
    return made;
  }

  async deleteSchoolAnnouncement(appId: string, id: number): Promise<void> {
    const found = this.schoolAnnouncements.get(id);
    if (found && found.appId === appId) this.schoolAnnouncements.delete(id);
  }

  async listSchoolFees(appId: string, filter: { studentId?: number; status?: SchoolFee["status"] } = {}): Promise<SchoolFee[]> {
    return [...this.schoolFees.values()]
      .filter((f) => f.appId === appId && (filter.studentId === undefined || f.studentId === filter.studentId) && (!filter.status || f.status === filter.status))
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime() || b.id - a.id)
      .map(clone);
  }

  async getSchoolFee(appId: string, id: number): Promise<SchoolFee | null> {
    const found = this.schoolFees.get(id);
    return found && found.appId === appId ? clone(found) : null;
  }

  async getSchoolFeeByReceipt(code: string): Promise<SchoolFee | null> {
    const found = [...this.schoolFees.values()].find((f) => f.receiptCode === code);
    return found ? clone(found) : null;
  }

  async createSchoolFee(input: Omit<SchoolFee, "id">): Promise<SchoolFee> {
    const made: SchoolFee = { ...clone(input), id: this.nextSchoolId++ };
    this.schoolFees.set(made.id, clone(made));
    return made;
  }

  async updateSchoolFee(
    appId: string,
    id: number,
    patch: Partial<Pick<SchoolFee, "title" | "amountCents" | "dueOn" | "status" | "paidAt" | "paidBy" | "orderId" | "receiptCode" | "updatedAt">>,
    expect: { statuses?: SchoolFee["status"][] } = {},
  ): Promise<boolean> {
    const found = this.schoolFees.get(id);
    if (!found || found.appId !== appId) return false;
    if (expect.statuses && !expect.statuses.includes(found.status)) return false;
    this.schoolFees.set(id, { ...found, ...clone(patch) });
    return true;
  }

  async deleteSchoolFee(appId: string, id: number): Promise<void> {
    const found = this.schoolFees.get(id);
    if (found && found.appId === appId) this.schoolFees.delete(id);
  }

  // 113.5 The syllabus, each class's progress, and the teachers' reports

  private schoolSyllabusUnits = new Map<number, SchoolSyllabusUnit>();
  private schoolSyllabusTopics = new Map<number, SchoolSyllabusTopic>();
  /** Keyed `classId:topicId`. */
  private schoolTopicProgress = new Map<string, SchoolTopicProgress>();
  private schoolReportTemplates = new Map<number, SchoolReportTemplate>();
  private schoolReports = new Map<number, SchoolReport>();

  async listSchoolSyllabusUnits(appId: string, filter: { subjectId?: number; grade?: string } = {}): Promise<SchoolSyllabusUnit[]> {
    return [...this.schoolSyllabusUnits.values()]
      .filter((u) => u.appId === appId && (filter.subjectId === undefined || u.subjectId === filter.subjectId) && (filter.grade === undefined || u.grade === filter.grade))
      .sort((a, b) => a.position - b.position || a.id - b.id)
      .map(clone);
  }

  async saveSchoolSyllabusUnit(input: Pick<SchoolSyllabusUnit, "appId" | "subjectId" | "grade" | "title"> & { id: number | null; position?: number }, now: Date): Promise<SchoolSyllabusUnit | null> {
    const subject = this.schoolSubjects.get(input.subjectId);
    if (!subject || subject.appId !== input.appId) return null;
    if (input.id === null) {
      const same = [...this.schoolSyllabusUnits.values()].filter((u) => u.appId === input.appId && u.subjectId === input.subjectId && u.grade === input.grade);
      const made: SchoolSyllabusUnit = {
        id: this.nextSchoolId++,
        appId: input.appId,
        subjectId: input.subjectId,
        grade: input.grade,
        title: input.title,
        position: input.position ?? Math.max(0, ...same.map((u) => u.position)) + 1,
        createdAt: now,
        updatedAt: now,
      };
      this.schoolSyllabusUnits.set(made.id, clone(made));
      return made;
    }
    const found = this.schoolSyllabusUnits.get(input.id);
    if (!found || found.appId !== input.appId) return null;
    const next: SchoolSyllabusUnit = { ...found, subjectId: input.subjectId, grade: input.grade, title: input.title, position: input.position ?? found.position, updatedAt: now };
    this.schoolSyllabusUnits.set(found.id, clone(next));
    return next;
  }

  async deleteSchoolSyllabusUnit(appId: string, id: number): Promise<void> {
    const found = this.schoolSyllabusUnits.get(id);
    if (!found || found.appId !== appId) return;
    this.schoolSyllabusUnits.delete(id);
    for (const t of [...this.schoolSyllabusTopics.values()]) if (t.unitId === id) await this.deleteSchoolSyllabusTopic(appId, t.id);
  }

  async listSchoolSyllabusTopics(appId: string, filter: { unitIds?: number[]; ids?: number[] } = {}): Promise<SchoolSyllabusTopic[]> {
    return [...this.schoolSyllabusTopics.values()]
      .filter((t) => t.appId === appId && (!filter.unitIds || filter.unitIds.includes(t.unitId)) && (!filter.ids || filter.ids.includes(t.id)))
      .sort((a, b) => a.unitId - b.unitId || a.position - b.position || a.id - b.id)
      .map(clone);
  }

  async saveSchoolSyllabusTopic(input: Pick<SchoolSyllabusTopic, "appId" | "unitId" | "title" | "startsOn" | "endsOn"> & { id: number | null; position?: number }, now: Date): Promise<SchoolSyllabusTopic | null> {
    const unit = this.schoolSyllabusUnits.get(input.unitId);
    if (!unit || unit.appId !== input.appId) return null;
    const fields = { unitId: input.unitId, title: input.title, startsOn: input.startsOn, endsOn: input.endsOn };
    if (input.id === null) {
      const same = [...this.schoolSyllabusTopics.values()].filter((t) => t.unitId === input.unitId);
      const made: SchoolSyllabusTopic = { id: this.nextSchoolId++, appId: input.appId, ...fields, position: input.position ?? Math.max(0, ...same.map((t) => t.position)) + 1, createdAt: now, updatedAt: now };
      this.schoolSyllabusTopics.set(made.id, clone(made));
      return made;
    }
    const found = this.schoolSyllabusTopics.get(input.id);
    if (!found || found.appId !== input.appId) return null;
    const next: SchoolSyllabusTopic = { ...found, ...fields, position: input.position ?? found.position, updatedAt: now };
    this.schoolSyllabusTopics.set(found.id, clone(next));
    return next;
  }

  async deleteSchoolSyllabusTopic(appId: string, id: number): Promise<void> {
    const found = this.schoolSyllabusTopics.get(id);
    if (!found || found.appId !== appId) return;
    this.schoolSyllabusTopics.delete(id);
    for (const [key, p] of this.schoolTopicProgress) if (p.topicId === id) this.schoolTopicProgress.delete(key);
  }

  async listSchoolTopicProgress(appId: string, filter: { classId?: number; topicIds?: number[] } = {}): Promise<SchoolTopicProgress[]> {
    return [...this.schoolTopicProgress.values()]
      .filter((p) => p.appId === appId && (filter.classId === undefined || p.classId === filter.classId) && (!filter.topicIds || filter.topicIds.includes(p.topicId)))
      .map(clone);
  }

  async saveSchoolTopicProgress(row: SchoolTopicProgress): Promise<void> {
    this.schoolTopicProgress.set(`${row.classId}:${row.topicId}`, clone(row));
  }

  async deleteSchoolTopicProgress(appId: string, classId: number, topicId: number): Promise<void> {
    const key = `${classId}:${topicId}`;
    if (this.schoolTopicProgress.get(key)?.appId === appId) this.schoolTopicProgress.delete(key);
  }

  async listSchoolReportTemplates(appId: string): Promise<SchoolReportTemplate[]> {
    return [...this.schoolReportTemplates.values()]
      .filter((t) => t.appId === appId)
      .sort((a, b) => a.kind.localeCompare(b.kind) || a.name.localeCompare(b.name) || a.id - b.id)
      .map(clone);
  }

  async getSchoolReportTemplate(appId: string, id: number): Promise<SchoolReportTemplate | null> {
    const found = this.schoolReportTemplates.get(id);
    return found && found.appId === appId ? clone(found) : null;
  }

  async saveSchoolReportTemplate(input: Pick<SchoolReportTemplate, "appId" | "kind" | "name" | "fields"> & { id: number | null }, now: Date): Promise<SchoolReportTemplate | null> {
    if (input.id === null) {
      const made: SchoolReportTemplate = { id: this.nextSchoolId++, appId: input.appId, kind: input.kind, name: input.name, fields: clone(input.fields), createdAt: now, updatedAt: now };
      this.schoolReportTemplates.set(made.id, clone(made));
      return made;
    }
    const found = this.schoolReportTemplates.get(input.id);
    if (!found || found.appId !== input.appId) return null;
    const next: SchoolReportTemplate = { ...found, kind: input.kind, name: input.name, fields: clone(input.fields), updatedAt: now };
    this.schoolReportTemplates.set(found.id, clone(next));
    return next;
  }

  async deleteSchoolReportTemplate(appId: string, id: number): Promise<void> {
    const found = this.schoolReportTemplates.get(id);
    if (!found || found.appId !== appId) return;
    this.schoolReportTemplates.delete(id);
    for (const r of this.schoolReports.values()) if (r.templateId === id) r.templateId = null;
  }

  async listSchoolReports(appId: string, filter: { teacherId?: number; studentId?: number; classId?: number; statuses?: SchoolReportStatus[] } = {}): Promise<SchoolReport[]> {
    return [...this.schoolReports.values()]
      .filter(
        (r) =>
          r.appId === appId &&
          (filter.teacherId === undefined || r.teacherId === filter.teacherId) &&
          (filter.studentId === undefined || r.studentId === filter.studentId) &&
          (filter.classId === undefined || r.classId === filter.classId) &&
          (!filter.statuses || filter.statuses.includes(r.status)),
      )
      .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime() || b.id - a.id)
      .map(clone);
  }

  async getSchoolReport(appId: string, id: number): Promise<SchoolReport | null> {
    const found = this.schoolReports.get(id);
    return found && found.appId === appId ? clone(found) : null;
  }

  async createSchoolReport(input: Omit<SchoolReport, "id">): Promise<SchoolReport> {
    const made: SchoolReport = { ...clone(input), id: this.nextSchoolId++ };
    this.schoolReports.set(made.id, clone(made));
    return made;
  }

  async updateSchoolReport(
    appId: string,
    id: number,
    patch: Partial<Pick<SchoolReport, "answers" | "subjectId" | "periodFrom" | "periodTo" | "status" | "comments" | "sentAt" | "readAt" | "reviewedAt" | "sharedAt" | "updatedAt">>,
    expect: { statuses?: SchoolReportStatus[] } = {},
  ): Promise<boolean> {
    const found = this.schoolReports.get(id);
    if (!found || found.appId !== appId) return false;
    if (expect.statuses && !expect.statuses.includes(found.status)) return false;
    this.schoolReports.set(id, { ...found, ...clone(patch) });
    return true;
  }

  async deleteSchoolReport(appId: string, id: number): Promise<void> {
    const found = this.schoolReports.get(id);
    if (found && found.appId === appId) this.schoolReports.delete(id);
  }

  async listSchoolCheckins(appId: string, filter: { personId?: number; personIds?: number[]; date?: string; from?: string; to?: string }): Promise<SchoolCheckin[]> {
    return [...this.schoolCheckins.values()]
      .filter(
        (c) =>
          c.appId === appId &&
          (filter.personId === undefined || c.personId === filter.personId) &&
          (!filter.personIds || filter.personIds.includes(c.personId)) &&
          (!filter.date || c.date === filter.date) &&
          (!filter.from || c.date >= filter.from) &&
          (!filter.to || c.date <= filter.to),
      )
      .sort((a, b) => b.date.localeCompare(a.date) || a.personId - b.personId)
      .map(clone);
  }

  async getSchoolCheckin(appId: string, personId: number, date: string): Promise<SchoolCheckin | null> {
    const found = this.schoolCheckins.get(`${personId}:${date}`);
    return found && found.appId === appId ? clone(found) : null;
  }

  async saveSchoolCheckin(row: SchoolCheckin): Promise<void> {
    const person = this.schoolPeople.get(row.personId);
    if (!person || person.appId !== row.appId) return;
    this.schoolCheckins.set(`${row.personId}:${row.date}`, clone(row));
  }

  async listSchoolLeave(appId: string, filter: { personId?: number; statuses?: SchoolLeave["status"][]; from?: string; to?: string } = {}): Promise<SchoolLeave[]> {
    return [...this.schoolLeave.values()]
      .filter(
        (l) =>
          l.appId === appId &&
          (filter.personId === undefined || l.personId === filter.personId) &&
          (!filter.statuses || filter.statuses.includes(l.status)) &&
          (!filter.from || l.endsOn >= filter.from) &&
          (!filter.to || l.startsOn <= filter.to),
      )
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime() || b.id - a.id)
      .map(clone);
  }

  async getSchoolLeave(appId: string, id: number): Promise<SchoolLeave | null> {
    const found = this.schoolLeave.get(id);
    return found && found.appId === appId ? clone(found) : null;
  }

  async createSchoolLeave(input: Omit<SchoolLeave, "id">): Promise<SchoolLeave> {
    const made: SchoolLeave = { ...clone(input), id: this.nextSchoolId++ };
    this.schoolLeave.set(made.id, clone(made));
    return made;
  }

  async updateSchoolLeave(appId: string, id: number, patch: Partial<Pick<SchoolLeave, "status" | "answer" | "answeredBy" | "answeredAt" | "updatedAt">>, statuses: SchoolLeave["status"][]): Promise<boolean> {
    const found = this.schoolLeave.get(id);
    if (!found || found.appId !== appId || !statuses.includes(found.status)) return false;
    this.schoolLeave.set(id, { ...found, ...clone(patch) });
    return true;
  }

  // 113.4 The parent's area: permission slips, absence excuses and pick-up

  private schoolSlips = new Map<number, SchoolSlip>();
  /** Keyed `slipId:studentId`. */
  private schoolSlipAnswers = new Map<string, SchoolSlipAnswer>();
  private schoolExcuses = new Map<number, SchoolExcuse>();
  /** Keyed by student. */
  private schoolPickups = new Map<number, SchoolPickup>();
  /** Keyed `studentId:date`. */
  private schoolPickupNotes = new Map<string, SchoolPickupNote>();

  async listSchoolSlips(appId: string, filter: { from?: string; to?: string } = {}): Promise<SchoolSlip[]> {
    return [...this.schoolSlips.values()]
      .filter((x) => x.appId === appId && (!filter.from || x.dueOn >= filter.from) && (!filter.to || x.dueOn <= filter.to))
      .sort((a, b) => b.dueOn.localeCompare(a.dueOn) || b.id - a.id)
      .map(clone);
  }

  async getSchoolSlip(appId: string, id: number): Promise<SchoolSlip | null> {
    const found = this.schoolSlips.get(id);
    return found && found.appId === appId ? clone(found) : null;
  }

  async saveSchoolSlip(input: SchoolSlipInput & { id: number | null }, now: Date): Promise<SchoolSlip | null> {
    const { id, ...fields } = input;
    if (id === null) {
      const made: SchoolSlip = { ...clone(fields), id: this.nextSchoolId++, remindedAt: null, createdAt: now, updatedAt: now };
      this.schoolSlips.set(made.id, clone(made));
      return made;
    }
    const found = this.schoolSlips.get(id);
    if (!found || found.appId !== input.appId) return null;
    const next: SchoolSlip = { ...found, ...clone(fields), remindedAt: found.dueOn !== fields.dueOn ? null : found.remindedAt, updatedAt: now };
    this.schoolSlips.set(id, clone(next));
    return clone(next);
  }

  async deleteSchoolSlip(appId: string, id: number): Promise<void> {
    const found = this.schoolSlips.get(id);
    if (!found || found.appId !== appId) return;
    this.schoolSlips.delete(id);
    for (const [key, x] of this.schoolSlipAnswers) if (x.slipId === id) this.schoolSlipAnswers.delete(key);
  }

  async markSchoolSlipReminded(appId: string, id: number, now: Date): Promise<boolean> {
    const found = this.schoolSlips.get(id);
    if (!found || found.appId !== appId || found.remindedAt !== null) return false;
    found.remindedAt = now;
    return true;
  }

  async listSchoolSlipAnswers(appId: string, filter: { slipId?: number; slipIds?: number[]; studentIds?: number[] }): Promise<SchoolSlipAnswer[]> {
    return [...this.schoolSlipAnswers.values()]
      .filter((x) => x.appId === appId && (filter.slipId === undefined || x.slipId === filter.slipId) && (!filter.slipIds || filter.slipIds.includes(x.slipId)) && (!filter.studentIds || filter.studentIds.includes(x.studentId)))
      .sort((a, b) => a.slipId - b.slipId || a.studentId - b.studentId)
      .map(clone);
  }

  async saveSchoolSlipAnswer(row: SchoolSlipAnswer): Promise<void> {
    const slip = this.schoolSlips.get(row.slipId);
    const student = this.schoolPeople.get(row.studentId);
    // Only for a slip and a student of the same school.
    if (!slip || slip.appId !== row.appId || !student || student.appId !== row.appId) return;
    this.schoolSlipAnswers.set(`${row.slipId}:${row.studentId}`, clone(row));
  }

  async listSchoolExcuses(appId: string, filter: { studentId?: number; studentIds?: number[]; statuses?: SchoolExcuse["status"][]; from?: string; to?: string } = {}): Promise<SchoolExcuse[]> {
    return [...this.schoolExcuses.values()]
      .filter(
        (x) =>
          x.appId === appId &&
          (filter.studentId === undefined || x.studentId === filter.studentId) &&
          (!filter.studentIds || filter.studentIds.includes(x.studentId)) &&
          (!filter.statuses || filter.statuses.includes(x.status)) &&
          (!filter.from || x.endsOn >= filter.from) &&
          (!filter.to || x.startsOn <= filter.to),
      )
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime() || b.id - a.id)
      .map(clone);
  }

  async getSchoolExcuse(appId: string, id: number): Promise<SchoolExcuse | null> {
    const found = this.schoolExcuses.get(id);
    return found && found.appId === appId ? clone(found) : null;
  }

  private storeRequests = new Map<number, StoreRequest>();
  private nextStoreRequestId = 1;

  async listStoreRequests(appId: string, filter: { statuses?: StoreRequestStatus[] } = {}): Promise<StoreRequest[]> {
    return [...this.storeRequests.values()]
      .filter((x) => x.appId === appId && (!filter.statuses || filter.statuses.includes(x.status)))
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime() || b.id - a.id)
      .map(clone);
  }

  async getStoreRequest(appId: string, id: number): Promise<StoreRequest | null> {
    const found = this.storeRequests.get(id);
    return found && found.appId === appId ? clone(found) : null;
  }

  async createStoreRequest(input: Omit<StoreRequest, "id">): Promise<StoreRequest> {
    const made: StoreRequest = { ...clone(input), id: this.nextStoreRequestId++ };
    this.storeRequests.set(made.id, clone(made));
    return made;
  }

  async updateStoreRequest(appId: string, id: number, patch: Partial<Pick<StoreRequest, "status" | "reply" | "quoteCents" | "updatedAt">>): Promise<boolean> {
    const found = this.storeRequests.get(id);
    if (!found || found.appId !== appId) return false;
    this.storeRequests.set(id, { ...found, ...clone(patch) });
    return true;
  }

  async createSchoolExcuse(input: Omit<SchoolExcuse, "id">): Promise<SchoolExcuse> {
    const made: SchoolExcuse = { ...clone(input), id: this.nextSchoolId++ };
    this.schoolExcuses.set(made.id, clone(made));
    return made;
  }

  async updateSchoolExcuse(appId: string, id: number, patch: Partial<Pick<SchoolExcuse, "status" | "answer" | "answeredBy" | "answeredAt" | "updatedAt">>, statuses: SchoolExcuse["status"][]): Promise<boolean> {
    const found = this.schoolExcuses.get(id);
    if (!found || found.appId !== appId || !statuses.includes(found.status)) return false;
    this.schoolExcuses.set(id, { ...found, ...clone(patch) });
    return true;
  }

  async getSchoolPickup(appId: string, studentId: number): Promise<SchoolPickup | null> {
    const found = this.schoolPickups.get(studentId);
    return found && found.appId === appId ? clone(found) : null;
  }

  async saveSchoolPickup(row: SchoolPickup): Promise<void> {
    const student = this.schoolPeople.get(row.studentId);
    if (!student || student.appId !== row.appId) return;
    this.schoolPickups.set(row.studentId, clone(row));
  }

  async listSchoolPickupNotes(appId: string, filter: { studentId?: number; date?: string; from?: string }): Promise<SchoolPickupNote[]> {
    return [...this.schoolPickupNotes.values()]
      .filter((x) => x.appId === appId && (filter.studentId === undefined || x.studentId === filter.studentId) && (!filter.date || x.date === filter.date) && (!filter.from || x.date >= filter.from))
      .sort((a, b) => a.date.localeCompare(b.date) || a.studentId - b.studentId)
      .map(clone);
  }

  async saveSchoolPickupNote(row: SchoolPickupNote): Promise<void> {
    const student = this.schoolPeople.get(row.studentId);
    if (!student || student.appId !== row.appId) return;
    this.schoolPickupNotes.set(`${row.studentId}:${row.date}`, clone(row));
  }

  async deleteSchoolPickupNote(appId: string, studentId: number, date: string): Promise<void> {
    const key = `${studentId}:${date}`;
    if (this.schoolPickupNotes.get(key)?.appId === appId) this.schoolPickupNotes.delete(key);
  }

  // 113.10 The school bus

  private schoolBusRoutes = new Map<number, SchoolBusRoute>();
  private schoolBusStops = new Map<number, SchoolBusStop>();
  /** Keyed `studentId:trip`. */
  private schoolBusRiders = new Map<string, SchoolBusRider>();
  private schoolBusRuns = new Map<number, SchoolBusRun>();
  /** Keyed `runId:studentId`. */
  private schoolBusMarks = new Map<string, SchoolBusMark>();

  async listSchoolBusRoutes(appId: string): Promise<SchoolBusRoute[]> {
    return [...this.schoolBusRoutes.values()].filter((r) => r.appId === appId).sort((a, b) => a.position - b.position || a.id - b.id).map(clone);
  }

  async getSchoolBusRoute(appId: string, id: number): Promise<SchoolBusRoute | null> {
    const found = this.schoolBusRoutes.get(id);
    return found && found.appId === appId ? clone(found) : null;
  }

  async saveSchoolBusRoute(input: Pick<SchoolBusRoute, "appId" | "name" | "plate" | "capacity" | "driverId" | "supervisorId" | "active"> & { id: number | null }, now: Date): Promise<SchoolBusRoute | null> {
    const fields = { name: input.name, plate: input.plate, capacity: input.capacity, driverId: input.driverId, supervisorId: input.supervisorId, active: input.active };
    if (input.id === null) {
      const position = Math.max(0, ...[...this.schoolBusRoutes.values()].filter((r) => r.appId === input.appId).map((r) => r.position)) + 1;
      const made: SchoolBusRoute = { id: this.nextSchoolId++, appId: input.appId, ...fields, position, createdAt: now, updatedAt: now };
      this.schoolBusRoutes.set(made.id, clone(made));
      return made;
    }
    const found = this.schoolBusRoutes.get(input.id);
    if (!found || found.appId !== input.appId) return null;
    const next = { ...found, ...fields, updatedAt: now };
    this.schoolBusRoutes.set(found.id, clone(next));
    return clone(next);
  }

  async deleteSchoolBusRoute(appId: string, id: number): Promise<void> {
    const found = this.schoolBusRoutes.get(id);
    if (!found || found.appId !== appId) return;
    this.schoolBusRoutes.delete(id);
    for (const [key, x] of this.schoolBusStops) if (x.routeId === id) this.schoolBusStops.delete(key);
    for (const [key, x] of this.schoolBusRiders) if (x.routeId === id) this.schoolBusRiders.delete(key);
    for (const [key, run] of this.schoolBusRuns) {
      if (run.routeId !== id) continue;
      this.schoolBusRuns.delete(key);
      for (const [k, m] of this.schoolBusMarks) if (m.runId === run.id) this.schoolBusMarks.delete(k);
    }
  }

  async listSchoolBusStops(appId: string, filter: { routeId?: number } = {}): Promise<SchoolBusStop[]> {
    return [...this.schoolBusStops.values()]
      .filter((x) => x.appId === appId && (filter.routeId === undefined || x.routeId === filter.routeId))
      .sort((a, b) => a.routeId - b.routeId || a.position - b.position || a.id - b.id)
      .map(clone);
  }

  async saveSchoolBusStop(input: Omit<SchoolBusStop, "id" | "position"> & { id: number | null }): Promise<SchoolBusStop | null> {
    const route = this.schoolBusRoutes.get(input.routeId);
    if (!route || route.appId !== input.appId) return null;
    const fields = { name: input.name, lat: input.lat, lng: input.lng, morningMinute: input.morningMinute, afternoonMinute: input.afternoonMinute };
    if (input.id === null) {
      const position = Math.max(0, ...[...this.schoolBusStops.values()].filter((x) => x.routeId === input.routeId).map((x) => x.position)) + 1;
      const made: SchoolBusStop = { id: this.nextSchoolId++, appId: input.appId, routeId: input.routeId, ...fields, position };
      this.schoolBusStops.set(made.id, clone(made));
      return made;
    }
    const found = this.schoolBusStops.get(input.id);
    if (!found || found.appId !== input.appId || found.routeId !== input.routeId) return null;
    const next = { ...found, ...fields };
    this.schoolBusStops.set(found.id, clone(next));
    return clone(next);
  }

  async deleteSchoolBusStop(appId: string, id: number): Promise<void> {
    const found = this.schoolBusStops.get(id);
    if (!found || found.appId !== appId) return;
    this.schoolBusStops.delete(id);
    for (const [key, x] of this.schoolBusRiders) if (x.stopId === id) this.schoolBusRiders.delete(key);
  }

  async orderSchoolBusStops(appId: string, routeId: number, stopIds: number[]): Promise<void> {
    const stops = [...this.schoolBusStops.values()].filter((x) => x.appId === appId && x.routeId === routeId).sort((a, b) => a.position - b.position || a.id - b.id);
    const ordered = [...stopIds.map((id) => stops.find((x) => x.id === id)).filter((x) => x !== undefined), ...stops.filter((x) => !stopIds.includes(x.id))];
    ordered.forEach((stop, i) => (stop.position = i + 1));
  }

  async listSchoolBusRiders(appId: string, filter: { routeId?: number; stopId?: number; studentId?: number; trip?: SchoolBusTrip } = {}): Promise<SchoolBusRider[]> {
    return [...this.schoolBusRiders.values()]
      .filter(
        (r) =>
          r.appId === appId &&
          (filter.routeId === undefined || r.routeId === filter.routeId) &&
          (filter.stopId === undefined || r.stopId === filter.stopId) &&
          (filter.studentId === undefined || r.studentId === filter.studentId) &&
          (filter.trip === undefined || r.trip === filter.trip),
      )
      .sort((a, b) => a.studentId - b.studentId || a.trip.localeCompare(b.trip))
      .map(clone);
  }

  async setSchoolBusRiders(appId: string, rows: { studentId: number; trip: SchoolBusTrip; stop: Pick<SchoolBusStop, "id" | "routeId"> | null }[]): Promise<void> {
    for (const row of rows) {
      const student = this.schoolPeople.get(row.studentId);
      if (!student || student.appId !== appId) continue;
      const key = `${row.studentId}:${row.trip}`;
      if (!row.stop) {
        this.schoolBusRiders.delete(key);
        continue;
      }
      const stop = this.schoolBusStops.get(row.stop.id);
      if (!stop || stop.appId !== appId) continue;
      this.schoolBusRiders.set(key, { appId, studentId: row.studentId, trip: row.trip, routeId: stop.routeId, stopId: stop.id });
    }
  }

  async listSchoolBusRuns(appId: string, filter: { routeId?: number; routeIds?: number[]; status?: SchoolBusRunStatus; date?: string; limit?: number } = {}): Promise<SchoolBusRun[]> {
    return [...this.schoolBusRuns.values()]
      .filter(
        (r) =>
          r.appId === appId &&
          (filter.routeId === undefined || r.routeId === filter.routeId) &&
          (!filter.routeIds || filter.routeIds.includes(r.routeId)) &&
          (!filter.status || r.status === filter.status) &&
          (!filter.date || r.date === filter.date),
      )
      .sort((a, b) => b.startedAt.getTime() - a.startedAt.getTime() || b.id - a.id)
      .slice(0, filter.limit ?? 10_000)
      .map(clone);
  }

  async getSchoolBusRun(appId: string, id: number): Promise<SchoolBusRun | null> {
    const found = this.schoolBusRuns.get(id);
    return found && found.appId === appId ? clone(found) : null;
  }

  async startSchoolBusRun(input: Omit<SchoolBusRun, "id">): Promise<{ run: SchoolBusRun; created: boolean }> {
    const found = [...this.schoolBusRuns.values()].find((r) => r.appId === input.appId && r.routeId === input.routeId && r.date === input.date && r.trip === input.trip);
    if (found) return { run: clone(found), created: false };
    const made: SchoolBusRun = { ...clone(input), id: this.nextSchoolId++ };
    this.schoolBusRuns.set(made.id, clone(made));
    return { run: made, created: true };
  }

  async updateSchoolBusRun(
    appId: string,
    id: number,
    patch: Partial<Pick<SchoolBusRun, "status" | "endedAt" | "startedAt" | "startedBy" | "lat" | "lng" | "locatedAt" | "passedStopIds" | "toldStopIds">>,
    expect: { status?: SchoolBusRunStatus } = {},
  ): Promise<boolean> {
    const found = this.schoolBusRuns.get(id);
    if (!found || found.appId !== appId || (expect.status && found.status !== expect.status)) return false;
    this.schoolBusRuns.set(id, { ...found, ...clone(patch) });
    return true;
  }

  async listSchoolBusMarks(appId: string, filter: { runId?: number; runIds?: number[]; studentId?: number }): Promise<SchoolBusMark[]> {
    return [...this.schoolBusMarks.values()]
      .filter((m) => m.appId === appId && (filter.runId === undefined || m.runId === filter.runId) && (!filter.runIds || filter.runIds.includes(m.runId)) && (filter.studentId === undefined || m.studentId === filter.studentId))
      .sort((a, b) => a.runId - b.runId || a.studentId - b.studentId)
      .map(clone);
  }

  async saveSchoolBusMark(mark: SchoolBusMark): Promise<void> {
    const run = this.schoolBusRuns.get(mark.runId);
    if (!run || run.appId !== mark.appId) return;
    this.schoolBusMarks.set(`${mark.runId}:${mark.studentId}`, clone(mark));
  }

  async saveSchoolRows<K extends keyof SchoolRows>(kind: K, rows: SchoolRows[K][]): Promise<void> {
    // New rows: as their own create makes them, in this order.
    const add = <T extends { id: number }>(map: Map<number, T>) => {
      for (const row of rows) {
        const made = { ...clone(row), id: this.nextSchoolId++ } as unknown as T;
        map.set(made.id, made);
      }
    };
    // Rows kept one per key: their own save, one by one.
    const each = async <R,>(save: (row: R) => Promise<unknown>) => {
      for (const row of rows as unknown as R[]) await save(row);
    };
    switch (kind) {
      case "people":
        return add(this.schoolPeople);
      case "periods":
        return add(this.schoolPeriods);
      case "homework":
        return add(this.schoolHomework);
      case "assessments":
        return add(this.schoolAssessments);
      case "announcements":
        return add(this.schoolAnnouncements);
      case "fees":
        return add(this.schoolFees);
      case "behaviourCategories":
        return add(this.schoolBehaviourCategories);
      case "behaviour":
        return add(this.schoolBehaviour);
      case "events":
        return add(this.schoolEvents);
      case "exams":
        return add(this.schoolExams);
      case "syllabusUnits":
        return add(this.schoolSyllabusUnits);
      case "syllabusTopics":
        return add(this.schoolSyllabusTopics);
      case "reports":
        return add(this.schoolReports);
      case "books":
        return add(this.schoolBooks);
      case "bookCopies":
        return add(this.schoolBookCopies);
      case "busStops":
        return add(this.schoolBusStops);
      case "busRuns":
        return add(this.schoolBusRuns);
      case "submissions":
        return each<SchoolRows["submissions"]>((row) => this.saveSchoolSubmission(row));
      case "scores":
        return each<SchoolRows["scores"]>((row) => this.saveSchoolScores(row.appId, row.assessmentId, [row], row.updatedAt));
      case "topicProgress":
        return each<SchoolRows["topicProgress"]>((row) => this.saveSchoolTopicProgress(row));
      case "checkins":
        return each<SchoolRows["checkins"]>((row) => this.saveSchoolCheckin(row));
      case "salaries":
        return each<SchoolRows["salaries"]>((row) => this.saveSchoolSalary(row));
      case "busMarks":
        return each<SchoolRows["busMarks"]>((row) => this.saveSchoolBusMark(row));
      case "slipAnswers":
        return each<SchoolRows["slipAnswers"]>((row) => this.saveSchoolSlipAnswer(row));
    }
  }

  async deleteSchoolRows(appId: string, kind: SchoolRowKind, ids: number[]): Promise<void> {
    const one: Record<SchoolRowKind, (id: number) => Promise<void>> = {
      periods: (id) => this.deleteSchoolPeriod(appId, id),
      homework: (id) => this.deleteSchoolHomework(appId, id),
      assessments: (id) => this.deleteSchoolAssessment(appId, id),
      announcements: (id) => this.deleteSchoolAnnouncement(appId, id),
      fees: (id) => this.deleteSchoolFee(appId, id),
      behaviour: (id) => this.deleteSchoolBehaviour(appId, id),
      behaviourCategories: (id) => this.deleteSchoolBehaviourCategory(appId, id),
      events: (id) => this.deleteSchoolEvent(appId, id),
      exams: (id) => this.deleteSchoolExam(appId, id),
      syllabusUnits: (id) => this.deleteSchoolSyllabusUnit(appId, id),
      reports: (id) => this.deleteSchoolReport(appId, id),
      reportTemplates: (id) => this.deleteSchoolReportTemplate(appId, id),
      busRoutes: (id) => this.deleteSchoolBusRoute(appId, id),
      books: (id) => this.deleteSchoolBook(appId, id),
      slips: (id) => this.deleteSchoolSlip(appId, id),
    };
    for (const id of new Set(ids)) await one[kind](id);
  }

  // 113.11 The library

  private schoolBooks = new Map<number, SchoolBook>();
  private schoolBookCopies = new Map<number, SchoolBookCopy>();
  private schoolBookLoans = new Map<number, SchoolBookLoan>();
  private schoolBookHolds = new Map<number, SchoolBookHold>();

  async listSchoolBooks(appId: string, filter: { q?: string; category?: string; ids?: number[]; limit?: number } = {}): Promise<SchoolBook[]> {
    const q = filter.q?.trim().toLowerCase() ?? "";
    return [...this.schoolBooks.values()]
      .filter(
        (b) =>
          b.appId === appId &&
          (!q || b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q) || (b.isbn ?? "").toLowerCase().includes(q)) &&
          (!filter.category || (b.category ?? "").toLowerCase() === filter.category.toLowerCase()) &&
          (!filter.ids || filter.ids.includes(b.id)),
      )
      .sort((a, b) => a.title.localeCompare(b.title) || a.id - b.id)
      .slice(0, filter.limit ?? 100_000)
      .map(clone);
  }

  async getSchoolBook(appId: string, id: number): Promise<SchoolBook | null> {
    const found = this.schoolBooks.get(id);
    return found && found.appId === appId ? clone(found) : null;
  }

  async createSchoolBook(input: Omit<SchoolBook, "id">): Promise<SchoolBook> {
    const made: SchoolBook = { ...clone(input), id: this.nextSchoolId++ };
    this.schoolBooks.set(made.id, clone(made));
    return made;
  }

  async updateSchoolBook(appId: string, id: number, patch: Partial<Omit<SchoolBook, "id" | "appId" | "createdAt">>): Promise<boolean> {
    const found = this.schoolBooks.get(id);
    if (!found || found.appId !== appId) return false;
    this.schoolBooks.set(id, { ...found, ...clone(patch) });
    return true;
  }

  async deleteSchoolBook(appId: string, id: number): Promise<void> {
    const found = this.schoolBooks.get(id);
    if (!found || found.appId !== appId) return;
    this.schoolBooks.delete(id);
    for (const [key, x] of this.schoolBookCopies) if (x.bookId === id) this.schoolBookCopies.delete(key);
    for (const [key, x] of this.schoolBookLoans) if (x.bookId === id) this.schoolBookLoans.delete(key);
    for (const [key, x] of this.schoolBookHolds) if (x.bookId === id) this.schoolBookHolds.delete(key);
  }

  async listSchoolBookCopies(appId: string, filter: { bookId?: number; bookIds?: number[] } = {}): Promise<SchoolBookCopy[]> {
    return [...this.schoolBookCopies.values()]
      .filter((c) => c.appId === appId && (filter.bookId === undefined || c.bookId === filter.bookId) && (!filter.bookIds || filter.bookIds.includes(c.bookId)))
      .sort((a, b) => a.bookId - b.bookId || a.code.localeCompare(b.code) || a.id - b.id)
      .map(clone);
  }

  async getSchoolBookCopyByCode(appId: string, code: string): Promise<SchoolBookCopy | null> {
    const found = [...this.schoolBookCopies.values()].find((c) => c.appId === appId && c.code.toLowerCase() === code.trim().toLowerCase());
    return found ? clone(found) : null;
  }

  async createSchoolBookCopy(input: Omit<SchoolBookCopy, "id">): Promise<{ ok: true; copy: SchoolBookCopy } | { ok: false; reason: "duplicate" }> {
    if (await this.getSchoolBookCopyByCode(input.appId, input.code)) return { ok: false, reason: "duplicate" };
    const copy: SchoolBookCopy = { ...clone(input), id: this.nextSchoolId++ };
    this.schoolBookCopies.set(copy.id, clone(copy));
    return { ok: true, copy };
  }

  async deleteSchoolBookCopy(appId: string, id: number): Promise<void> {
    const found = this.schoolBookCopies.get(id);
    if (!found || found.appId !== appId) return;
    this.schoolBookCopies.delete(id);
    for (const [key, x] of this.schoolBookLoans) if (x.copyId === id) this.schoolBookLoans.delete(key);
    for (const h of this.schoolBookHolds.values()) if (h.copyId === id) h.copyId = null;
  }

  async listSchoolBookLoans(appId: string, filter: { bookId?: number; copyId?: number; personId?: number; personIds?: number[]; open?: boolean; limit?: number } = {}): Promise<SchoolBookLoan[]> {
    return [...this.schoolBookLoans.values()]
      .filter(
        (l) =>
          l.appId === appId &&
          (filter.bookId === undefined || l.bookId === filter.bookId) &&
          (filter.copyId === undefined || l.copyId === filter.copyId) &&
          (filter.personId === undefined || l.personId === filter.personId) &&
          (!filter.personIds || filter.personIds.includes(l.personId)) &&
          (filter.open === undefined || (l.returnedAt === null) === filter.open),
      )
      .sort((a, b) => b.lentAt.getTime() - a.lentAt.getTime() || b.id - a.id)
      .slice(0, filter.limit ?? 10_000)
      .map(clone);
  }

  async createSchoolBookLoan(input: Omit<SchoolBookLoan, "id">): Promise<{ ok: true; loan: SchoolBookLoan } | { ok: false; reason: "on_loan" }> {
    if ([...this.schoolBookLoans.values()].some((l) => l.copyId === input.copyId && l.returnedAt === null)) return { ok: false, reason: "on_loan" };
    const loan: SchoolBookLoan = { ...clone(input), id: this.nextSchoolId++ };
    this.schoolBookLoans.set(loan.id, clone(loan));
    return { ok: true, loan };
  }

  async updateSchoolBookLoan(appId: string, id: number, patch: Partial<Pick<SchoolBookLoan, "dueOn" | "returnedAt" | "dueToldOn" | "overdueToldOn">>, expect: { open?: boolean } = {}): Promise<boolean> {
    const found = this.schoolBookLoans.get(id);
    if (!found || found.appId !== appId || (expect.open !== undefined && (found.returnedAt === null) !== expect.open)) return false;
    this.schoolBookLoans.set(id, { ...found, ...clone(patch) });
    return true;
  }

  async listDueSchoolBookLoans(dueBy: string, limit: number): Promise<SchoolBookLoan[]> {
    return [...this.schoolBookLoans.values()]
      .filter((l) => l.returnedAt === null && l.dueOn <= dueBy)
      .sort((a, b) => a.dueOn.localeCompare(b.dueOn) || a.id - b.id)
      .slice(0, limit)
      .map(clone);
  }

  async listSchoolBookHolds(appId: string, filter: { bookId?: number; personId?: number; personIds?: number[]; statuses?: SchoolBookHoldStatus[] } = {}): Promise<SchoolBookHold[]> {
    return [...this.schoolBookHolds.values()]
      .filter(
        (h) =>
          h.appId === appId &&
          (filter.bookId === undefined || h.bookId === filter.bookId) &&
          (filter.personId === undefined || h.personId === filter.personId) &&
          (!filter.personIds || filter.personIds.includes(h.personId)) &&
          (!filter.statuses || filter.statuses.includes(h.status)),
      )
      .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime() || a.id - b.id)
      .map(clone);
  }

  async createSchoolBookHold(input: Omit<SchoolBookHold, "id">): Promise<SchoolBookHold> {
    const made: SchoolBookHold = { ...clone(input), id: this.nextSchoolId++ };
    this.schoolBookHolds.set(made.id, clone(made));
    return made;
  }

  async updateSchoolBookHold(appId: string, id: number, patch: Partial<Pick<SchoolBookHold, "status" | "copyId" | "readyAt" | "expiresAt" | "updatedAt">>, expect: { statuses?: SchoolBookHoldStatus[] } = {}): Promise<boolean> {
    const found = this.schoolBookHolds.get(id);
    if (!found || found.appId !== appId || (expect.statuses && !expect.statuses.includes(found.status))) return false;
    this.schoolBookHolds.set(id, { ...found, ...clone(patch) });
    return true;
  }

  // 113.12 Salaries, recorded by hand

  /** Keyed `appId:personId`. */
  private schoolSalaries = new Map<string, SchoolSalary>();
  private schoolPayslips = new Map<number, SchoolPayslip>();
  /** Keyed `appId:month`. */
  private schoolSalaryMonths = new Map<string, SchoolSalaryMonth>();
  private schoolSalaryAdvances = new Map<number, SchoolSalaryAdvance>();

  async listSchoolSalaries(appId: string): Promise<SchoolSalary[]> {
    return [...this.schoolSalaries.values()].filter((s) => s.appId === appId).map(clone);
  }

  async getSchoolSalary(appId: string, personId: number): Promise<SchoolSalary | null> {
    const found = this.schoolSalaries.get(`${appId}:${personId}`);
    return found ? clone(found) : null;
  }

  async saveSchoolSalary(salary: SchoolSalary): Promise<boolean> {
    const person = this.schoolPeople.get(salary.personId);
    if (!person || person.appId !== salary.appId || (person.role !== "teacher" && person.role !== "staff")) return false;
    this.schoolSalaries.set(`${salary.appId}:${salary.personId}`, clone(salary));
    return true;
  }

  async deleteSchoolSalary(appId: string, personId: number): Promise<void> {
    this.schoolSalaries.delete(`${appId}:${personId}`);
  }

  async listSchoolPayslips(appId: string, filter: { month?: string; personId?: number; personIds?: number[]; statuses?: SchoolPayslipStatus[] } = {}): Promise<SchoolPayslip[]> {
    return [...this.schoolPayslips.values()]
      .filter(
        (p) =>
          p.appId === appId &&
          (filter.month === undefined || p.month === filter.month) &&
          (filter.personId === undefined || p.personId === filter.personId) &&
          (!filter.personIds || filter.personIds.includes(p.personId)) &&
          (!filter.statuses || filter.statuses.includes(p.status)),
      )
      .sort((a, b) => b.month.localeCompare(a.month) || a.personName.localeCompare(b.personName) || a.id - b.id)
      .map(clone);
  }

  async getSchoolPayslip(appId: string, id: number): Promise<SchoolPayslip | null> {
    const found = this.schoolPayslips.get(id);
    return found && found.appId === appId ? clone(found) : null;
  }

  async createSchoolPayslip(input: Omit<SchoolPayslip, "id">): Promise<{ ok: true; payslip: SchoolPayslip } | { ok: false; reason: "duplicate" }> {
    if ([...this.schoolPayslips.values()].some((p) => p.appId === input.appId && p.personId === input.personId && p.month === input.month)) return { ok: false, reason: "duplicate" };
    const made: SchoolPayslip = { ...clone(input), id: this.nextSchoolId++ };
    this.schoolPayslips.set(made.id, clone(made));
    return { ok: true, payslip: made };
  }

  async updateSchoolPayslip(
    appId: string,
    id: number,
    patch: Partial<Omit<SchoolPayslip, "id" | "appId" | "personId" | "month" | "createdAt">>,
    expect: { statuses: SchoolPayslipStatus[]; updatedAt?: Date },
  ): Promise<boolean> {
    const found = this.schoolPayslips.get(id);
    if (!found || found.appId !== appId || !expect.statuses.includes(found.status)) return false;
    if (expect.updatedAt && found.updatedAt.getTime() !== expect.updatedAt.getTime()) return false;
    this.schoolPayslips.set(id, { ...found, ...clone(patch) });
    return true;
  }

  async deleteSchoolPayslip(appId: string, id: number): Promise<boolean> {
    const found = this.schoolPayslips.get(id);
    if (!found || found.appId !== appId || found.status !== "draft") return false;
    this.schoolPayslips.delete(id);
    return true;
  }

  async getSchoolSalaryMonth(appId: string, month: string): Promise<SchoolSalaryMonth | null> {
    const found = this.schoolSalaryMonths.get(`${appId}:${month}`);
    return found ? clone(found) : null;
  }

  async saveSchoolSalaryMonth(row: SchoolSalaryMonth): Promise<void> {
    this.schoolSalaryMonths.set(`${row.appId}:${row.month}`, clone(row));
  }

  async listSchoolSalaryAdvances(appId: string, filter: { personId?: number; personIds?: number[] } = {}): Promise<SchoolSalaryAdvance[]> {
    return [...this.schoolSalaryAdvances.values()]
      .filter((a) => a.appId === appId && (filter.personId === undefined || a.personId === filter.personId) && (!filter.personIds || filter.personIds.includes(a.personId)))
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime() || b.id - a.id)
      .map(clone);
  }

  async getSchoolSalaryAdvance(appId: string, id: number): Promise<SchoolSalaryAdvance | null> {
    const found = this.schoolSalaryAdvances.get(id);
    return found && found.appId === appId ? clone(found) : null;
  }

  async createSchoolSalaryAdvance(input: Omit<SchoolSalaryAdvance, "id">): Promise<SchoolSalaryAdvance> {
    const made: SchoolSalaryAdvance = { ...clone(input), id: this.nextSchoolId++ };
    this.schoolSalaryAdvances.set(made.id, clone(made));
    return made;
  }

  async updateSchoolSalaryAdvance(appId: string, id: number, patch: Partial<Pick<SchoolSalaryAdvance, "instalmentCents" | "startsMonth" | "repayments" | "updatedAt">>, expectUpdatedAt: Date): Promise<boolean> {
    const found = this.schoolSalaryAdvances.get(id);
    if (!found || found.appId !== appId || found.updatedAt.getTime() !== expectUpdatedAt.getTime()) return false;
    this.schoolSalaryAdvances.set(id, { ...found, ...clone(patch) });
    return true;
  }

  async deleteSchoolSalaryAdvance(appId: string, id: number): Promise<void> {
    const found = this.schoolSalaryAdvances.get(id);
    if (found && found.appId === appId) this.schoolSalaryAdvances.delete(id);
  }

  // 113.8 The school's calendar, the exams' timetable and behaviour

  async listSchoolEvents(appId: string, filter: { from?: string; to?: string } = {}): Promise<SchoolEvent[]> {
    return [...this.schoolEvents.values()]
      .filter((e) => e.appId === appId && (!filter.from || e.endsOn >= filter.from) && (!filter.to || e.startsOn <= filter.to))
      .sort((a, b) => a.startsOn.localeCompare(b.startsOn) || (a.startMinute ?? -1) - (b.startMinute ?? -1) || a.id - b.id)
      .map(clone);
  }

  async getSchoolEvent(appId: string, id: number): Promise<SchoolEvent | null> {
    const found = this.schoolEvents.get(id);
    return found && found.appId === appId ? clone(found) : null;
  }

  async saveSchoolEvent(input: SchoolEventInput & { id: number | null }, now: Date): Promise<SchoolEvent | null> {
    const { id, ...fields } = input;
    if (id === null) {
      const made: SchoolEvent = { ...clone(fields), id: this.nextSchoolId++, createdAt: now, updatedAt: now };
      this.schoolEvents.set(made.id, clone(made));
      return made;
    }
    const found = this.schoolEvents.get(id);
    if (!found || found.appId !== input.appId) return null;
    const next: SchoolEvent = { ...found, ...clone(fields), updatedAt: now };
    this.schoolEvents.set(id, clone(next));
    return next;
  }

  async deleteSchoolEvent(appId: string, id: number): Promise<void> {
    const found = this.schoolEvents.get(id);
    if (found && found.appId === appId) this.schoolEvents.delete(id);
  }

  async listSchoolExams(appId: string, filter: { from?: string; to?: string; published?: boolean } = {}): Promise<SchoolExam[]> {
    return [...this.schoolExams.values()]
      .filter((e) => e.appId === appId && (!filter.from || e.date >= filter.from) && (!filter.to || e.date <= filter.to) && (filter.published === undefined || e.published === filter.published))
      .sort((a, b) => a.date.localeCompare(b.date) || a.startMinute - b.startMinute || a.id - b.id)
      .map(clone);
  }

  async getSchoolExam(appId: string, id: number): Promise<SchoolExam | null> {
    const found = this.schoolExams.get(id);
    return found && found.appId === appId ? clone(found) : null;
  }

  async saveSchoolExam(input: SchoolExamInput & { id: number | null }, now: Date): Promise<SchoolExam | null> {
    const { id, ...fields } = input;
    if (id === null) {
      const made: SchoolExam = { ...clone(fields), id: this.nextSchoolId++, published: false, publishedAt: null, remindedAt: null, createdAt: now, updatedAt: now };
      this.schoolExams.set(made.id, clone(made));
      return made;
    }
    const found = this.schoolExams.get(id);
    if (!found || found.appId !== input.appId) return null;
    // A new date or time: its reminder goes again.
    const moved = found.date !== fields.date || found.startMinute !== fields.startMinute;
    const next: SchoolExam = { ...found, ...clone(fields), remindedAt: moved ? null : found.remindedAt, updatedAt: now };
    this.schoolExams.set(id, clone(next));
    return clone(next);
  }

  async publishSchoolExams(appId: string, ids: number[], now: Date): Promise<SchoolExam[]> {
    const out: SchoolExam[] = [];
    for (const id of new Set(ids)) {
      const found = this.schoolExams.get(id);
      if (!found || found.appId !== appId || found.published) continue;
      found.published = true;
      found.publishedAt = now;
      found.updatedAt = now;
      out.push(clone(found));
    }
    return out.sort((a, b) => a.date.localeCompare(b.date) || a.startMinute - b.startMinute || a.id - b.id);
  }

  async markSchoolExamReminded(appId: string, id: number, now: Date): Promise<boolean> {
    const found = this.schoolExams.get(id);
    if (!found || found.appId !== appId || found.remindedAt !== null) return false;
    found.remindedAt = now;
    return true;
  }

  async deleteSchoolExam(appId: string, id: number): Promise<void> {
    const found = this.schoolExams.get(id);
    if (found && found.appId === appId) this.schoolExams.delete(id);
  }

  async listSchoolBehaviourCategories(appId: string): Promise<SchoolBehaviourCategory[]> {
    return [...this.schoolBehaviourCategories.values()]
      .filter((c) => c.appId === appId)
      .sort((a, b) => a.position - b.position || a.id - b.id)
      .map(clone);
  }

  async saveSchoolBehaviourCategory(input: Pick<SchoolBehaviourCategory, "appId" | "name" | "kind" | "points" | "active"> & { id: number | null }, now: Date): Promise<SchoolBehaviourCategory | null> {
    const { id, ...fields } = input;
    if (id === null) {
      const position = Math.max(0, ...[...this.schoolBehaviourCategories.values()].filter((c) => c.appId === input.appId).map((c) => c.position)) + 1;
      const made: SchoolBehaviourCategory = { ...fields, id: this.nextSchoolId++, position, createdAt: now };
      this.schoolBehaviourCategories.set(made.id, clone(made));
      return made;
    }
    const found = this.schoolBehaviourCategories.get(id);
    if (!found || found.appId !== input.appId) return null;
    const next = { ...found, ...fields };
    this.schoolBehaviourCategories.set(id, clone(next));
    return clone(next);
  }

  async deleteSchoolBehaviourCategory(appId: string, id: number): Promise<void> {
    const found = this.schoolBehaviourCategories.get(id);
    if (!found || found.appId !== appId) return;
    this.schoolBehaviourCategories.delete(id);
    // Its notes keep their name and points.
    for (const n of this.schoolBehaviour.values()) if (n.categoryId === id) n.categoryId = null;
  }

  async listSchoolBehaviour(appId: string, filter: { studentId?: number; studentIds?: number[]; classId?: number; since?: Date; until?: Date } = {}): Promise<SchoolBehaviourNote[]> {
    return [...this.schoolBehaviour.values()]
      .filter(
        (n) =>
          n.appId === appId &&
          (filter.studentId === undefined || n.studentId === filter.studentId) &&
          (!filter.studentIds || filter.studentIds.includes(n.studentId)) &&
          (filter.classId === undefined || n.classId === filter.classId) &&
          (!filter.since || n.createdAt.getTime() >= filter.since.getTime()) &&
          (!filter.until || n.createdAt.getTime() < filter.until.getTime()),
      )
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime() || b.id - a.id)
      .map(clone);
  }

  async getSchoolBehaviour(appId: string, id: number): Promise<SchoolBehaviourNote | null> {
    const found = this.schoolBehaviour.get(id);
    return found && found.appId === appId ? clone(found) : null;
  }

  async createSchoolBehaviour(input: Omit<SchoolBehaviourNote, "id">): Promise<SchoolBehaviourNote> {
    const made: SchoolBehaviourNote = { ...clone(input), id: this.nextSchoolId++ };
    this.schoolBehaviour.set(made.id, clone(made));
    return made;
  }

  async deleteSchoolBehaviour(appId: string, id: number): Promise<void> {
    const found = this.schoolBehaviour.get(id);
    if (found && found.appId === appId) this.schoolBehaviour.delete(id);
  }

  // 105.3 Academies with many teachers

  private teachers = new Map<number, Teacher>();
  private nextTeacherId = 1;
  /** Keyed `teacherId:userId`. */
  private teacherFollows = new Map<string, { appId: string; teacherId: number; userId: number; createdAt: Date }>();
  private teacherReviews = new Map<number, TeacherReview>();
  private nextTeacherReviewId = 1;

  async listTeachers(appId: string, filter: { statuses?: TeacherStatus[] } = {}): Promise<Teacher[]> {
    return [...this.teachers.values()]
      .filter((t) => t.appId === appId && (!filter.statuses || filter.statuses.includes(t.status)))
      .sort((a, b) => Number(b.featured) - Number(a.featured) || a.name.localeCompare(b.name) || a.id - b.id)
      .map(clone);
  }

  async getTeacher(appId: string, id: number): Promise<Teacher | null> {
    const teacher = this.teachers.get(id);
    return teacher && teacher.appId === appId ? clone(teacher) : null;
  }

  async findTeacher(appId: string, who: { phone: string | null; email: string | null }): Promise<Teacher | null> {
    const found = [...this.teachers.values()].find(
      (t) => t.appId === appId && (who.phone ? t.phone === who.phone : who.email !== null && t.email === who.email.toLowerCase()),
    );
    return found ? clone(found) : null;
  }

  async findTeacherByUser(appId: string, userId: number): Promise<Teacher | null> {
    const found = [...this.teachers.values()].find((t) => t.appId === appId && t.userId === userId);
    return found ? clone(found) : null;
  }

  private teacherTaken(appId: string, id: number | null, phone: string | null, email: string | null): boolean {
    return [...this.teachers.values()].some((t) => t.appId === appId && t.id !== id && ((phone !== null && t.phone === phone) || (email !== null && t.email === email)));
  }

  async createTeacher(input: TeacherInput, now: Date): Promise<{ ok: true; teacher: Teacher } | { ok: false; reason: "duplicate" }> {
    if (this.teacherTaken(input.appId, null, input.phone, input.email)) return { ok: false, reason: "duplicate" };
    const teacher: Teacher = { ...clone(input), id: this.nextTeacherId++, note: null, createdAt: now, updatedAt: now };
    this.teachers.set(teacher.id, clone(teacher));
    return { ok: true, teacher };
  }

  async updateTeacher(appId: string, id: number, patch: TeacherPatch, now: Date): Promise<{ ok: boolean; reason?: "duplicate" }> {
    const teacher = this.teachers.get(id);
    if (!teacher || teacher.appId !== appId) return { ok: false };
    const next = { ...teacher, ...clone(patch), appId, id, updatedAt: now };
    if (("phone" in patch || "email" in patch) && this.teacherTaken(appId, id, next.phone, next.email)) return { ok: false, reason: "duplicate" };
    this.teachers.set(id, next);
    return { ok: true };
  }

  async deleteTeacher(appId: string, id: number): Promise<void> {
    if (this.teachers.get(id)?.appId !== appId) return;
    this.teachers.delete(id);
    for (const [key, f] of this.teacherFollows) if (f.teacherId === id) this.teacherFollows.delete(key);
    for (const [key, r] of this.teacherReviews) if (r.teacherId === id) this.teacherReviews.delete(key);
  }

  async setTeacherFollow(input: { appId: string; teacherId: number; userId: number; follow: boolean; now: Date }): Promise<void> {
    if (this.teachers.get(input.teacherId)?.appId !== input.appId) return;
    const key = `${input.teacherId}:${input.userId}`;
    if (!input.follow) this.teacherFollows.delete(key);
    else if (!this.teacherFollows.has(key)) this.teacherFollows.set(key, { appId: input.appId, teacherId: input.teacherId, userId: input.userId, createdAt: input.now });
  }

  async isFollowingTeacher(appId: string, teacherId: number, userId: number): Promise<boolean> {
    return this.teacherFollows.get(`${teacherId}:${userId}`)?.appId === appId;
  }

  async listTeacherFollowerIds(appId: string, teacherId: number): Promise<number[]> {
    return [...this.teacherFollows.values()].filter((f) => f.appId === appId && f.teacherId === teacherId).map((f) => f.userId);
  }

  async countTeacherFollowers(appId: string): Promise<{ teacherId: number; count: number }[]> {
    const counts = new Map<number, number>();
    for (const f of this.teacherFollows.values()) if (f.appId === appId) counts.set(f.teacherId, (counts.get(f.teacherId) ?? 0) + 1);
    return [...counts.entries()].map(([teacherId, count]) => ({ teacherId, count }));
  }

  async saveTeacherReview(input: { appId: string; teacherId: number; userId: number; rating: number; text: string; now: Date }): Promise<TeacherReview> {
    const there = [...this.teacherReviews.values()].find((r) => r.appId === input.appId && r.teacherId === input.teacherId && r.userId === input.userId);
    const row: TeacherReview = there
      ? { ...there, rating: input.rating, text: input.text, updatedAt: input.now }
      : { id: this.nextTeacherReviewId++, appId: input.appId, teacherId: input.teacherId, userId: input.userId, rating: input.rating, text: input.text, hidden: false, createdAt: input.now, updatedAt: input.now };
    this.teacherReviews.set(row.id, clone(row));
    return clone(row);
  }

  async getTeacherReview(appId: string, id: number): Promise<TeacherReview | null> {
    const row = this.teacherReviews.get(id);
    return row && row.appId === appId ? clone(row) : null;
  }

  async getTeacherReviewOf(appId: string, teacherId: number, userId: number): Promise<TeacherReview | null> {
    const row = [...this.teacherReviews.values()].find((r) => r.appId === appId && r.teacherId === teacherId && r.userId === userId);
    return row ? clone(row) : null;
  }

  async listTeacherReviews(input: { appId: string; teacherId?: number; hidden?: boolean; offset: number; limit: number }): Promise<{ items: TeacherReview[]; total: number }> {
    const all = [...this.teacherReviews.values()]
      .filter((r) => r.appId === input.appId && (input.teacherId === undefined || r.teacherId === input.teacherId) && (input.hidden === undefined || r.hidden === input.hidden))
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime() || b.id - a.id);
    return { items: all.slice(input.offset, input.offset + input.limit).map(clone), total: all.length };
  }

  async countTeacherRatings(appId: string): Promise<{ teacherId: number; rating: number; count: number }[]> {
    const counts = new Map<string, { teacherId: number; rating: number; count: number }>();
    for (const r of this.teacherReviews.values()) {
      if (r.appId !== appId || r.hidden) continue;
      const key = `${r.teacherId}:${r.rating}`;
      const row = counts.get(key) ?? { teacherId: r.teacherId, rating: r.rating, count: 0 };
      row.count++;
      counts.set(key, row);
    }
    return [...counts.values()];
  }

  async updateTeacherReview(appId: string, id: number, patch: { hidden: boolean; updatedAt: Date }): Promise<void> {
    const row = this.teacherReviews.get(id);
    if (row && row.appId === appId) this.teacherReviews.set(id, clone({ ...row, ...patch }));
  }

  async listCouriers(appId: string): Promise<Courier[]> {
    return [...this.couriers.values()]
      .filter((c) => c.appId === appId)
      .sort((a, b) => a.name.localeCompare(b.name) || a.id - b.id)
      .map(clone);
  }

  async getCourier(appId: string, id: number): Promise<Courier | null> {
    const courier = this.couriers.get(id);
    return courier && courier.appId === appId ? clone(courier) : null;
  }

  async findCourier(appId: string, who: { phone: string | null; email: string | null }): Promise<Courier | null> {
    const found = [...this.couriers.values()].find(
      (c) => c.appId === appId && (who.phone ? c.phone === who.phone : who.email !== null && c.email === who.email.toLowerCase()),
    );
    return found ? clone(found) : null;
  }

  async listCouriersByContact(who: { phone: string | null; email: string | null }): Promise<Courier[]> {
    const email = who.email?.toLowerCase() ?? null;
    if (!who.phone && !email) return [];
    return [...this.couriers.values()].filter((c) => (who.phone !== null && c.phone === who.phone) || (email !== null && c.email === email)).map(clone);
  }

  private courierTaken(appId: string, id: number | null, phone: string | null, email: string | null): boolean {
    return [...this.couriers.values()].some((c) => c.appId === appId && c.id !== id && ((phone !== null && c.phone === phone) || (email !== null && c.email === email)));
  }

  async createCourier(input: CourierInput, now: Date): Promise<{ ok: true; courier: Courier } | { ok: false; reason: "duplicate" }> {
    if (this.courierTaken(input.appId, null, input.phone, input.email)) return { ok: false, reason: "duplicate" };
    const courier: Courier = { ...clone(input), driver: input.driver ?? null, id: this.nextCourierId++, onDuty: false, lat: null, lng: null, locatedAt: null, createdAt: now, updatedAt: now };
    this.couriers.set(courier.id, clone(courier));
    return { ok: true, courier };
  }

  async updateCourier(appId: string, id: number, patch: CourierPatch, now: Date): Promise<{ ok: boolean; reason?: "duplicate" }> {
    const courier = this.couriers.get(id);
    if (!courier || courier.appId !== appId) return { ok: false };
    const next = { ...courier, ...clone(patch), appId, id, updatedAt: now };
    if (("phone" in patch || "email" in patch) && this.courierTaken(appId, id, next.phone, next.email)) return { ok: false, reason: "duplicate" };
    this.couriers.set(id, next);
    return { ok: true };
  }

  async deleteCourier(appId: string, id: number, now: Date): Promise<void> {
    if (this.couriers.get(id)?.appId !== appId) return;
    this.couriers.delete(id);
    for (const shipment of this.shipments.values()) {
      if (shipment.appId !== appId || shipment.courierId !== id) continue;
      shipment.courierId = null;
      if (shipment.status === "assigned") {
        shipment.status = "pending";
        shipment.timeline = [...shipment.timeline, { status: "pending", at: now.toISOString(), by: "company" }];
        shipment.updatedAt = now;
      }
    }
    // 105.2 Rides they hadn't started look for another driver; the others keep the name.
    for (const ride of this.rides.values()) {
      if (ride.appId !== appId) continue;
      if (ride.offeredTo === id) {
        ride.offeredTo = null;
        ride.offerExpiresAt = null;
      }
      if (ride.driverId !== id) continue;
      ride.driverId = null;
      if (ride.status === "accepted" || ride.status === "arrived") {
        ride.status = "searching";
        ride.driverName = null;
        ride.searchingSince = now;
        ride.timeline = [...ride.timeline, { status: "searching", at: now.toISOString(), by: "company" }];
        ride.updatedAt = now;
      }
    }
  }

  async createShipment(input: ShipmentInput): Promise<Shipment> {
    const shipment: Shipment = { ...clone(input), id: this.nextShipmentId++ };
    this.shipments.set(shipment.id, clone(shipment));
    return shipment;
  }

  async getShipment(appId: string, id: number): Promise<Shipment | null> {
    const shipment = this.shipments.get(id);
    return shipment && shipment.appId === appId ? clone(shipment) : null;
  }

  async listShipments(query: ShipmentQuery): Promise<{ items: Shipment[]; total: number }> {
    const search = query.search?.trim().toLowerCase() ?? "";
    const reference = /^s-?(\d+)$/i.exec(search);
    const all = [...this.shipments.values()]
      .filter(
        (s) =>
          s.appId === query.appId &&
          (query.userId === undefined || s.userId === query.userId) &&
          (query.notUserId === undefined || s.userId !== query.notUserId) &&
          (query.courierId === undefined || s.courierId === query.courierId) &&
          (!query.statuses || query.statuses.includes(s.status)) &&
          (!query.unassigned || s.courierId === null) &&
          (!query.since || s.createdAt.getTime() >= query.since.getTime()) &&
          (!query.updatedSince || s.updatedAt.getTime() >= query.updatedSince.getTime()) &&
          (!search ||
            (reference ? s.id === Number(reference[1]) : [s.senderName, s.senderPhone ?? "", s.recipientName, s.recipientPhone].some((v) => v.toLowerCase().includes(search)))),
      )
      .sort((a, b) => (query.order === "newest" ? b.createdAt.getTime() - a.createdAt.getTime() || b.id - a.id : a.createdAt.getTime() - b.createdAt.getTime() || a.id - b.id));
    return { items: all.slice(query.offset, query.offset + query.limit).map(clone), total: all.length };
  }

  async updateShipment(appId: string, id: number, patch: ShipmentPatch, expect: { statuses?: ShipmentStatus[]; courierId?: number | null } = {}): Promise<boolean> {
    const shipment = this.shipments.get(id);
    if (!shipment || shipment.appId !== appId) return false;
    if (expect.statuses && !expect.statuses.includes(shipment.status)) return false;
    if (expect.courierId !== undefined && shipment.courierId !== expect.courierId) return false;
    this.shipments.set(id, clone({ ...shipment, ...patch, appId, id }));
    return true;
  }

  // 105.1 Food delivery from many restaurants

  private restaurants = new Map<number, Restaurant>();
  private restaurantMenus = new Map<number, RestaurantMenu>();
  private nextRestaurantId = 1;
  private restaurantStaff = new Map<number, RestaurantStaff>();
  private nextRestaurantStaffId = 1;
  private foodOrders = new Map<number, FoodOrder>();
  private nextFoodOrderId = 1;

  async listRestaurants(appId: string, filter: { q?: string } = {}): Promise<Restaurant[]> {
    const q = filter.q?.trim().toLowerCase() ?? "";
    const dishes = (id: number) => (this.restaurantMenus.get(id)?.sections ?? []).flatMap((s) => s.dishes.map((d) => d.name.toLowerCase()));
    return [...this.restaurants.values()]
      .filter((r) => r.appId === appId && (!q || r.name.toLowerCase().includes(q) || dishes(r.id).some((name) => name.includes(q))))
      .sort((a, b) => a.position - b.position || a.id - b.id)
      .map(clone);
  }

  async getRestaurant(appId: string, id: number): Promise<Restaurant | null> {
    const restaurant = this.restaurants.get(id);
    return restaurant && restaurant.appId === appId ? clone(restaurant) : null;
  }

  async getRestaurantMenu(appId: string, id: number): Promise<RestaurantMenu | null> {
    if (this.restaurants.get(id)?.appId !== appId) return null;
    return clone(this.restaurantMenus.get(id) ?? { sections: [], nextId: 1 });
  }

  async createRestaurant(input: RestaurantInput, menu: RestaurantMenu, now: Date): Promise<Restaurant> {
    const restaurant: Restaurant = { ...clone(input), kind: input.kind ?? "restaurant", delivery: input.delivery ?? null, commissionFixed: input.commissionFixed ?? null, taxRateBp: input.taxRateBp ?? null, paused: input.paused ?? false, area: input.area ?? null, deliveryAreas: input.deliveryAreas ?? null, delay: input.delay ?? null, closedDates: input.closedDates ?? null, vendorEdit: input.vendorEdit ?? null, id: this.nextRestaurantId++, busyUntil: null, ratingSum: 0, ratingCount: 0, createdAt: now, updatedAt: now };
    this.restaurants.set(restaurant.id, clone(restaurant));
    this.restaurantMenus.set(restaurant.id, clone(menu));
    return restaurant;
  }

  async updateRestaurant(appId: string, id: number, patch: RestaurantPatch, now: Date): Promise<void> {
    const restaurant = this.restaurants.get(id);
    if (restaurant && restaurant.appId === appId) this.restaurants.set(id, clone({ ...restaurant, ...patch, appId, id, updatedAt: now }));
  }

  async saveRestaurantMenu(appId: string, id: number, menu: RestaurantMenu, now: Date): Promise<void> {
    const restaurant = this.restaurants.get(id);
    if (!restaurant || restaurant.appId !== appId) return;
    this.restaurantMenus.set(id, clone(menu));
    restaurant.updatedAt = now;
  }

  async deleteRestaurant(appId: string, id: number): Promise<void> {
    if (this.restaurants.get(id)?.appId !== appId) return;
    this.restaurants.delete(id);
    this.restaurantMenus.delete(id);
    for (const [key, staff] of this.restaurantStaff) if (staff.restaurantId === id) this.restaurantStaff.delete(key);
    for (const map of [this.marketDepartments, this.marketAisles, this.marketProducts] as Map<number, { vendorId: number }>[]) for (const [key, row] of map) if (row.vendorId === id) map.delete(key);
    for (const order of this.foodOrders.values()) if (order.appId === appId && order.restaurantId === id) order.restaurantId = null;
    for (const order of this.marketOrders.values()) if (order.appId === appId && order.vendorId === id) order.vendorId = null;
    for (const complaint of this.marketComplaints.values()) if (complaint.appId === appId && complaint.vendorId === id) complaint.vendorId = null;
    // 289 A boutique's products stay, as the store's own (the foreign key's ON DELETE SET NULL).
    for (const product of this.catalogProducts.values()) if (product.appId === appId && product.vendorId === id) product.vendorId = null;
  }

  async addRestaurantRating(appId: string, id: number, stars: number): Promise<void> {
    const restaurant = this.restaurants.get(id);
    if (!restaurant || restaurant.appId !== appId) return;
    restaurant.ratingSum += stars;
    restaurant.ratingCount += 1;
  }

  async listRestaurantStaff(appId: string, restaurantId?: number): Promise<RestaurantStaff[]> {
    return [...this.restaurantStaff.values()]
      .filter((s) => s.appId === appId && (restaurantId === undefined || s.restaurantId === restaurantId))
      .sort((a, b) => a.name.localeCompare(b.name) || a.id - b.id)
      .map(clone);
  }

  async findRestaurantStaff(appId: string, who: { phone: string | null; email: string | null }): Promise<RestaurantStaff | null> {
    const found = [...this.restaurantStaff.values()].find(
      (s) => s.appId === appId && (who.phone ? s.phone === who.phone : who.email !== null && s.email === who.email.toLowerCase()),
    );
    return found ? clone(found) : null;
  }

  private staffTaken(appId: string, id: number | null, phone: string | null, email: string | null): boolean {
    return [...this.restaurantStaff.values()].some((s) => s.appId === appId && s.id !== id && ((phone !== null && s.phone === phone) || (email !== null && s.email === email)));
  }

  async createRestaurantStaff(input: RestaurantStaffInput, now: Date): Promise<{ ok: true; staff: RestaurantStaff } | { ok: false; reason: "duplicate" }> {
    if (this.staffTaken(input.appId, null, input.phone, input.email)) return { ok: false, reason: "duplicate" };
    const staff: RestaurantStaff = { ...clone(input), role: input.role ?? "manager", id: this.nextRestaurantStaffId++, createdAt: now, updatedAt: now };
    this.restaurantStaff.set(staff.id, clone(staff));
    return { ok: true, staff };
  }

  async updateRestaurantStaff(appId: string, id: number, patch: Partial<Pick<RestaurantStaff, "name" | "phone" | "email" | "active">>, now: Date): Promise<{ ok: boolean; reason?: "duplicate" }> {
    const staff = this.restaurantStaff.get(id);
    if (!staff || staff.appId !== appId) return { ok: false };
    const next = { ...staff, ...clone(patch), appId, id, updatedAt: now };
    if (("phone" in patch || "email" in patch) && this.staffTaken(appId, id, next.phone, next.email)) return { ok: false, reason: "duplicate" };
    this.restaurantStaff.set(id, next);
    return { ok: true };
  }

  async deleteRestaurantStaff(appId: string, id: number): Promise<void> {
    if (this.restaurantStaff.get(id)?.appId === appId) this.restaurantStaff.delete(id);
  }

  // 115.3 The marketplace's catalogs

  private marketDepartments = new Map<number, MarketDepartment>();
  private nextMarketDepartmentId = 1;
  private marketAisles = new Map<number, MarketAisle>();
  private nextMarketAisleId = 1;
  private marketProducts = new Map<number, MarketProduct>();
  private nextMarketProductId = 1;

  private vendorOf(appId: string, vendorId: number): boolean {
    return this.restaurants.get(vendorId)?.appId === appId;
  }

  async listMarketDepartments(appId: string, vendorId: number): Promise<MarketDepartment[]> {
    return [...this.marketDepartments.values()].filter((d) => d.appId === appId && d.vendorId === vendorId).sort((a, b) => a.position - b.position || a.id - b.id).map(clone);
  }

  async saveMarketDepartment(input: Omit<MarketDepartment, "id"> & { id: number | null }): Promise<MarketDepartment | null> {
    if (!this.vendorOf(input.appId, input.vendorId)) return null;
    if (input.id !== null) {
      const saved = this.marketDepartments.get(input.id);
      if (!saved || saved.appId !== input.appId || saved.vendorId !== input.vendorId) return null;
    }
    const department: MarketDepartment = { ...clone(input), id: input.id ?? this.nextMarketDepartmentId++ };
    this.marketDepartments.set(department.id, clone(department));
    return department;
  }

  async deleteMarketDepartment(appId: string, vendorId: number, id: number): Promise<void> {
    const saved = this.marketDepartments.get(id);
    if (!saved || saved.appId !== appId || saved.vendorId !== vendorId) return;
    this.marketDepartments.delete(id);
    for (const [key, aisle] of this.marketAisles) if (aisle.departmentId === id) this.marketAisles.delete(key);
    for (const product of this.marketProducts.values()) if (product.departmentId === id) Object.assign(product, { departmentId: null, aisleId: null });
  }

  async listMarketAisles(appId: string, vendorId: number, departmentId?: number): Promise<MarketAisle[]> {
    return [...this.marketAisles.values()]
      .filter((a) => a.appId === appId && a.vendorId === vendorId && (departmentId === undefined || a.departmentId === departmentId))
      .sort((a, b) => a.position - b.position || a.id - b.id)
      .map(clone);
  }

  async saveMarketAisle(input: Omit<MarketAisle, "id"> & { id: number | null }): Promise<MarketAisle | null> {
    const department = this.marketDepartments.get(input.departmentId);
    if (!department || department.appId !== input.appId || department.vendorId !== input.vendorId) return null;
    if (input.id !== null) {
      const saved = this.marketAisles.get(input.id);
      if (!saved || saved.appId !== input.appId || saved.vendorId !== input.vendorId) return null;
    }
    const aisle: MarketAisle = { ...clone(input), id: input.id ?? this.nextMarketAisleId++ };
    this.marketAisles.set(aisle.id, clone(aisle));
    return aisle;
  }

  async deleteMarketAisle(appId: string, vendorId: number, id: number): Promise<void> {
    const saved = this.marketAisles.get(id);
    if (!saved || saved.appId !== appId || saved.vendorId !== vendorId) return;
    this.marketAisles.delete(id);
    for (const product of this.marketProducts.values()) if (product.aisleId === id) product.aisleId = null;
  }

  async listMarketProducts(query: MarketProductQuery): Promise<{ items: MarketProduct[]; total: number }> {
    const q = query.q?.trim().toLowerCase() ?? "";
    const code = query.code?.trim() ?? "";
    const all = [...this.marketProducts.values()]
      .filter(
        (p) =>
          p.appId === query.appId &&
          p.vendorId === query.vendorId &&
          (query.departmentId === undefined || p.departmentId === query.departmentId) &&
          (query.aisleId === undefined || p.aisleId === query.aisleId) &&
          (query.outOfStock === undefined || p.inStock !== query.outOfStock) &&
          (!query.withPhoto || p.imageAssetId !== null) &&
          (!query.withoutPhoto || p.imageAssetId === null) &&
          (!code || p.barcode === code || p.sku === code) &&
          (!q || [p.name, p.brand ?? "", p.description ?? ""].some((text) => text.toLowerCase().includes(q))),
      )
      .sort((a, b) => Number(b.inStock) - Number(a.inStock) || a.position - b.position || a.id - b.id);
    const start = (query.page - 1) * query.perPage;
    return { items: all.slice(start, start + query.perPage).map(clone), total: all.length };
  }

  async listMarketProductsAwaitingPhoto(limit: number, only?: { appId: string; vendorId: number }): Promise<MarketProduct[]> {
    return [...this.marketProducts.values()]
      .filter((p) => p.imageAssetId === null && p.imageUrl !== null && !p.photoError && (!only || (p.appId === only.appId && p.vendorId === only.vendorId)))
      .sort((a, b) => a.id - b.id)
      .slice(0, limit)
      .map(clone);
  }

  async getMarketProduct(appId: string, id: number): Promise<MarketProduct | null> {
    const product = this.marketProducts.get(id);
    return product && product.appId === appId ? clone(product) : null;
  }

  private skuTaken(appId: string, vendorId: number, sku: string | null, id: number | null): boolean {
    return sku !== null && [...this.marketProducts.values()].some((p) => p.appId === appId && p.vendorId === vendorId && p.sku === sku && p.id !== id);
  }

  async createMarketProduct(input: MarketProductInput, now: Date): Promise<{ ok: true; product: MarketProduct } | { ok: false; reason: "duplicate_sku" }> {
    if (this.skuTaken(input.appId, input.vendorId, input.sku, null)) return { ok: false, reason: "duplicate_sku" };
    const product: MarketProduct = { ...clone(input), id: this.nextMarketProductId++, createdAt: now, updatedAt: now };
    this.marketProducts.set(product.id, clone(product));
    return { ok: true, product };
  }

  async updateMarketProduct(appId: string, id: number, patch: Partial<Omit<MarketProductInput, "appId" | "vendorId">>, now: Date): Promise<{ ok: boolean; reason?: "duplicate_sku" }> {
    const product = this.marketProducts.get(id);
    if (!product || product.appId !== appId) return { ok: false };
    if (patch.sku !== undefined && this.skuTaken(appId, product.vendorId, patch.sku, id)) return { ok: false, reason: "duplicate_sku" };
    this.marketProducts.set(id, clone({ ...product, ...patch, id, appId, vendorId: product.vendorId, updatedAt: now }));
    return { ok: true };
  }

  async deleteMarketProduct(appId: string, id: number): Promise<void> {
    if (this.marketProducts.get(id)?.appId === appId) this.marketProducts.delete(id);
  }

  async upsertMarketProducts(appId: string, vendorId: number, rows: Omit<MarketProductInput, "appId" | "vendorId">[], now: Date): Promise<{ created: number; updated: number }> {
    if (!this.vendorOf(appId, vendorId)) return { created: 0, updated: 0 };
    let created = 0;
    let updated = 0;
    const mine = () => [...this.marketProducts.values()].filter((p) => p.appId === appId && p.vendorId === vendorId);
    for (const row of rows) {
      const found = (row.sku !== null ? mine().find((p) => p.sku === row.sku) : undefined) ?? (row.barcode !== null ? mine().find((p) => p.barcode === row.barcode) : undefined);
      if (found) {
        this.marketProducts.set(found.id, clone({ ...found, ...row, id: found.id, appId, vendorId, createdAt: found.createdAt, updatedAt: now }));
        updated += 1;
      } else {
        const product: MarketProduct = { ...clone(row), appId, vendorId, id: this.nextMarketProductId++, createdAt: now, updatedAt: now };
        this.marketProducts.set(product.id, product);
        created += 1;
      }
    }
    return { created, updated };
  }

  // 115.3 The marketplace's orders, complaints and wallet

  private marketOrders = new Map<number, MarketOrder>();
  private nextMarketOrderId = 1;
  private marketComplaints = new Map<number, MarketComplaint>();
  private nextMarketComplaintId = 1;
  private walletEntries: WalletEntry[] = [];
  private nextWalletEntryId = 1;

  async createMarketOrder(input: MarketOrderInput): Promise<MarketOrder> {
    const order: MarketOrder = { ...clone(input), id: this.nextMarketOrderId++ };
    this.marketOrders.set(order.id, clone(order));
    return order;
  }

  async getMarketOrder(appId: string, id: number): Promise<MarketOrder | null> {
    const order = this.marketOrders.get(id);
    return order && order.appId === appId ? clone(order) : null;
  }

  async listMarketOrders(query: MarketOrderQuery): Promise<{ items: MarketOrder[]; total: number }> {
    const all = [...this.marketOrders.values()]
      .filter(
        (o) =>
          o.appId === query.appId &&
          (query.userId === undefined || o.userId === query.userId) &&
          (query.vendorId === undefined || o.vendorId === query.vendorId) &&
          (!query.statuses || query.statuses.includes(o.status)) &&
          (!query.completedSince || (o.completedAt !== null && o.completedAt >= query.completedSince)) &&
          (!query.completedUntil || (o.completedAt !== null && o.completedAt < query.completedUntil)) &&
          (!query.createdSince || o.createdAt >= query.createdSince),
      )
      .sort((a, b) => (query.order === "oldest" ? 1 : -1) * (a.createdAt.getTime() - b.createdAt.getTime() || a.id - b.id));
    return { items: all.slice(query.offset, query.offset + query.limit).map(clone), total: all.length };
  }

  async updateMarketOrder(appId: string, id: number, patch: MarketOrderPatch, expect: { statuses?: MarketOrderStatus[] } = {}): Promise<boolean> {
    const order = this.marketOrders.get(id);
    if (!order || order.appId !== appId) return false;
    if (expect.statuses && !expect.statuses.includes(order.status)) return false;
    this.marketOrders.set(id, clone({ ...order, ...patch, id, appId }));
    return true;
  }

  async deleteMarketOrders(appId: string, ids: number[]): Promise<number> {
    const gone = new Set(ids.filter((id) => this.marketOrders.get(id)?.appId === appId));
    for (const id of gone) this.marketOrders.delete(id);
    for (const [id, c] of this.marketComplaints) if (c.appId === appId && gone.has(c.orderId)) this.marketComplaints.delete(id);
    this.marketCouponUses = this.marketCouponUses.filter((u) => !(u.appId === appId && gone.has(u.orderId)));
    this.walletEntries = this.walletEntries.filter((e) => !(e.appId === appId && e.orderId !== null && gone.has(e.orderId)));
    return gone.size;
  }

  async createMarketComplaint(input: MarketComplaintInput): Promise<MarketComplaint> {
    const complaint: MarketComplaint = { ...clone(input), id: this.nextMarketComplaintId++ };
    this.marketComplaints.set(complaint.id, clone(complaint));
    return complaint;
  }

  async getMarketComplaint(appId: string, id: number): Promise<MarketComplaint | null> {
    const complaint = this.marketComplaints.get(id);
    return complaint && complaint.appId === appId ? clone(complaint) : null;
  }

  async listMarketComplaints(query: MarketComplaintQuery): Promise<{ items: MarketComplaint[]; total: number }> {
    const all = [...this.marketComplaints.values()]
      .filter(
        (c) =>
          c.appId === query.appId &&
          (query.userId === undefined || c.userId === query.userId) &&
          (query.vendorId === undefined || c.vendorId === query.vendorId) &&
          (query.orderId === undefined || c.orderId === query.orderId) &&
          (!query.statuses || query.statuses.includes(c.status)) &&
          (query.assignee === undefined || c.assignee === query.assignee),
      )
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime() || b.id - a.id);
    return { items: all.slice(query.offset, query.offset + query.limit).map(clone), total: all.length };
  }

  async updateMarketComplaint(appId: string, id: number, patch: MarketComplaintPatch): Promise<boolean> {
    const complaint = this.marketComplaints.get(id);
    if (!complaint || complaint.appId !== appId) return false;
    this.marketComplaints.set(id, clone({ ...complaint, ...patch, id, appId }));
    return true;
  }

  async addWalletEntry(entry: Omit<WalletEntry, "id">): Promise<{ ok: true; entry: WalletEntry } | { ok: false; reason: "duplicate" | "insufficient" }> {
    if (this.walletEntries.some((e) => e.appId === entry.appId && e.key === entry.key)) return { ok: false, reason: "duplicate" };
    if (entry.amount < 0 && (await this.walletBalance(entry.appId, entry.userId)) + entry.amount < 0) return { ok: false, reason: "insufficient" };
    const saved: WalletEntry = { ...clone(entry), id: this.nextWalletEntryId++ };
    this.walletEntries.push(clone(saved));
    return { ok: true, entry: saved };
  }

  async walletBalance(appId: string, userId: number): Promise<number> {
    return this.walletEntries.filter((e) => e.appId === appId && e.userId === userId).reduce((sum, e) => sum + e.amount, 0);
  }

  async listWalletEntries(appId: string, userId: number, page: { limit: number; offset: number }): Promise<{ items: WalletEntry[]; total: number }> {
    const all = this.walletEntries.filter((e) => e.appId === appId && e.userId === userId).sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime() || b.id - a.id);
    return { items: all.slice(page.offset, page.offset + page.limit).map(clone), total: all.length };
  }

  // 115.3 (part 3) Coupons, the club, joining forms and the vendors' web sign-in

  private marketCoupons = new Map<number, MarketCoupon>();
  private nextMarketCouponId = 1;
  private marketCouponUses: MarketCouponUse[] = [];
  private nextMarketCouponUseId = 1;
  private marketClubPlans = new Map<number, MarketClubPlan>();
  private nextMarketClubPlanId = 1;
  private marketClubMembers = new Map<string, MarketClubMember>();
  private nextMarketClubMemberId = 1;
  private marketApplicationForms = new Map<number, MarketApplicationForm>();
  private nextMarketApplicationFormId = 1;
  private marketApplications = new Map<number, MarketApplication>();
  private nextMarketApplicationId = 1;
  private vendorWebChallenges = new Map<string, VendorWebChallenge>();
  private vendorWebSessions = new Map<string, VendorWebSession>();

  private couponCodeTaken(appId: string, code: string | null, exceptId: number | null): boolean {
    if (code === null) return false;
    return [...this.marketCoupons.values()].some((c) => c.appId === appId && c.code === code && c.id !== exceptId);
  }

  async createMarketCoupon(input: MarketCouponInput): Promise<MarketCoupon | null> {
    const code = input.code === null ? null : input.code.toUpperCase();
    if (this.couponCodeTaken(input.appId, code, null)) return null;
    // 115.18 The vendor's fields as the database keeps them when left out.
    const coupon: MarketCoupon = { productIds: null, createdByVendorId: null, ownerPaused: false, ...clone(input), code, id: this.nextMarketCouponId++ };
    this.marketCoupons.set(coupon.id, clone(coupon));
    return coupon;
  }

  async getMarketCoupon(appId: string, id: number): Promise<MarketCoupon | null> {
    const coupon = this.marketCoupons.get(id);
    return coupon && coupon.appId === appId ? clone(coupon) : null;
  }

  async findMarketCouponByCode(appId: string, code: string): Promise<MarketCoupon | null> {
    const upper = code.trim().toUpperCase();
    const coupon = [...this.marketCoupons.values()].find((c) => c.appId === appId && c.code === upper);
    return coupon ? clone(coupon) : null;
  }

  async listMarketCoupons(appId: string, query: { active?: boolean; automatic?: boolean; createdByVendorId?: number } = {}): Promise<MarketCoupon[]> {
    return [...this.marketCoupons.values()]
      .filter(
        (c) =>
          c.appId === appId &&
          // 115.18 What the owner paused isn't active, whatever its own switch says.
          (query.active === undefined || (c.active && !c.ownerPaused) === query.active) &&
          (query.automatic === undefined || (c.code === null) === query.automatic) &&
          (query.createdByVendorId === undefined || c.createdByVendorId === query.createdByVendorId),
      )
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime() || b.id - a.id)
      .map(clone);
  }

  async updateMarketCoupon(appId: string, id: number, patch: MarketCouponPatch): Promise<boolean> {
    const coupon = this.marketCoupons.get(id);
    if (!coupon || coupon.appId !== appId) return false;
    const next = { ...patch };
    if (next.code !== undefined && next.code !== null) next.code = next.code.toUpperCase();
    if (next.code !== undefined && this.couponCodeTaken(appId, next.code, id)) return false;
    this.marketCoupons.set(id, clone({ ...coupon, ...next, id, appId }));
    return true;
  }

  async deleteMarketCoupon(appId: string, id: number): Promise<boolean> {
    const coupon = this.marketCoupons.get(id);
    if (!coupon || coupon.appId !== appId) return false;
    this.marketCoupons.delete(id);
    this.marketCouponUses = this.marketCouponUses.filter((u) => !(u.appId === appId && u.couponId === id));
    return true;
  }

  async useMarketCoupon(use: Omit<MarketCouponUse, "id">, limits: { usesLimit: number | null; perUserLimit: number | null }): Promise<MarketCouponUseResult> {
    const uses = this.marketCouponUses.filter((u) => u.appId === use.appId && u.couponId === use.couponId);
    if (uses.some((u) => u.orderId === use.orderId)) return { ok: false, reason: "duplicate" };
    if (limits.usesLimit !== null && uses.length >= limits.usesLimit) return { ok: false, reason: "used_up" };
    if (limits.perUserLimit !== null && use.userId !== null && uses.filter((u) => u.userId === use.userId).length >= limits.perUserLimit) return { ok: false, reason: "user_limit" };
    const saved: MarketCouponUse = { ...clone(use), id: this.nextMarketCouponUseId++ };
    this.marketCouponUses.push(clone(saved));
    return { ok: true, use: saved };
  }

  async releaseMarketCouponUse(appId: string, couponId: number, orderId: number): Promise<boolean> {
    const before = this.marketCouponUses.length;
    this.marketCouponUses = this.marketCouponUses.filter((u) => !(u.appId === appId && u.couponId === couponId && u.orderId === orderId));
    return this.marketCouponUses.length < before;
  }

  async countMarketCouponUses(appId: string, couponId: number, userId?: number): Promise<number> {
    return this.marketCouponUses.filter((u) => u.appId === appId && u.couponId === couponId && (userId === undefined || u.userId === userId)).length;
  }

  async createMarketClubPlan(input: MarketClubPlanInput): Promise<MarketClubPlan> {
    const plan: MarketClubPlan = { ...clone(input), id: this.nextMarketClubPlanId++ };
    this.marketClubPlans.set(plan.id, clone(plan));
    return plan;
  }

  async getMarketClubPlan(appId: string, id: number): Promise<MarketClubPlan | null> {
    const plan = this.marketClubPlans.get(id);
    return plan && plan.appId === appId ? clone(plan) : null;
  }

  async listMarketClubPlans(appId: string): Promise<MarketClubPlan[]> {
    return [...this.marketClubPlans.values()].filter((p) => p.appId === appId).sort((a, b) => a.position - b.position || a.id - b.id).map(clone);
  }

  async updateMarketClubPlan(appId: string, id: number, patch: MarketClubPlanPatch): Promise<boolean> {
    const plan = this.marketClubPlans.get(id);
    if (!plan || plan.appId !== appId) return false;
    this.marketClubPlans.set(id, clone({ ...plan, ...patch, id, appId }));
    return true;
  }

  async deleteMarketClubPlan(appId: string, id: number): Promise<boolean> {
    const plan = this.marketClubPlans.get(id);
    if (!plan || plan.appId !== appId) return false;
    this.marketClubPlans.delete(id);
    for (const member of this.marketClubMembers.values()) if (member.appId === appId && member.planId === id) member.planId = null;
    return true;
  }

  async getMarketClubMember(appId: string, userId: number): Promise<MarketClubMember | null> {
    const member = this.marketClubMembers.get(`${appId}:${userId}`);
    return member ? clone(member) : null;
  }

  async saveMarketClubMember(member: MarketClubMemberInput, now: Date): Promise<MarketClubMember> {
    const key = `${member.appId}:${member.userId}`;
    const existing = this.marketClubMembers.get(key);
    const saved: MarketClubMember = { ...clone(member), id: existing?.id ?? this.nextMarketClubMemberId++, createdAt: existing?.createdAt ?? now, updatedAt: now };
    this.marketClubMembers.set(key, clone(saved));
    return saved;
  }

  async listMarketClubMembers(appId: string, query: { status?: MarketClubMember["status"]; planId?: number; limit: number; offset: number }): Promise<{ items: MarketClubMember[]; total: number }> {
    const all = [...this.marketClubMembers.values()]
      .filter((m) => m.appId === appId && (query.status === undefined || m.status === query.status) && (query.planId === undefined || m.planId === query.planId))
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime() || b.id - a.id);
    return { items: all.slice(query.offset, query.offset + query.limit).map(clone), total: all.length };
  }

  async addMarketClubSaving(appId: string, userId: number, amount: number, now: Date): Promise<void> {
    const member = this.marketClubMembers.get(`${appId}:${userId}`);
    if (member) {
      member.saved += amount;
      member.updatedAt = now;
    }
  }

  async createMarketApplicationForm(input: MarketApplicationFormInput): Promise<MarketApplicationForm> {
    const form: MarketApplicationForm = { ...clone(input), id: this.nextMarketApplicationFormId++ };
    this.marketApplicationForms.set(form.id, clone(form));
    return form;
  }

  async getMarketApplicationForm(appId: string, id: number): Promise<MarketApplicationForm | null> {
    const form = this.marketApplicationForms.get(id);
    return form && form.appId === appId ? clone(form) : null;
  }

  async findMarketApplicationFormByToken(token: string): Promise<MarketApplicationForm | null> {
    const form = [...this.marketApplicationForms.values()].find((f) => f.token === token);
    return form ? clone(form) : null;
  }

  async listMarketApplicationForms(appId: string): Promise<MarketApplicationForm[]> {
    return [...this.marketApplicationForms.values()].filter((f) => f.appId === appId).sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime() || a.id - b.id).map(clone);
  }

  async updateMarketApplicationForm(appId: string, id: number, patch: MarketApplicationFormPatch): Promise<boolean> {
    const form = this.marketApplicationForms.get(id);
    if (!form || form.appId !== appId) return false;
    this.marketApplicationForms.set(id, clone({ ...form, ...patch, id, appId }));
    return true;
  }

  async deleteMarketApplicationForm(appId: string, id: number): Promise<boolean> {
    const form = this.marketApplicationForms.get(id);
    if (!form || form.appId !== appId) return false;
    this.marketApplicationForms.delete(id);
    for (const [key, application] of this.marketApplications) if (application.appId === appId && application.formId === id) this.marketApplications.delete(key);
    return true;
  }

  async createMarketApplication(input: MarketApplicationInput): Promise<MarketApplication> {
    const application: MarketApplication = { ...clone(input), email: input.email.toLowerCase(), id: this.nextMarketApplicationId++ };
    this.marketApplications.set(application.id, clone(application));
    return application;
  }

  async getMarketApplication(appId: string, id: number): Promise<MarketApplication | null> {
    const application = this.marketApplications.get(id);
    return application && application.appId === appId ? clone(application) : null;
  }

  async listMarketApplications(appId: string, query: { formId?: number; statuses?: MarketApplicationStatus[]; email?: string; limit: number; offset: number }): Promise<{ items: MarketApplication[]; total: number }> {
    const email = query.email?.toLowerCase();
    const all = [...this.marketApplications.values()]
      .filter((a) => a.appId === appId && (query.formId === undefined || a.formId === query.formId) && (!query.statuses || query.statuses.includes(a.status)) && (email === undefined || a.email === email))
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime() || b.id - a.id);
    return { items: all.slice(query.offset, query.offset + query.limit).map(clone), total: all.length };
  }

  async updateMarketApplication(appId: string, id: number, patch: MarketApplicationPatch, expect?: { statuses: MarketApplicationStatus[] }): Promise<boolean> {
    const application = this.marketApplications.get(id);
    if (!application || application.appId !== appId) return false;
    if (expect && !expect.statuses.includes(application.status)) return false;
    this.marketApplications.set(id, clone({ ...application, ...patch, id, appId }));
    return true;
  }

  async createVendorWebChallenge(challenge: VendorWebChallenge): Promise<void> {
    this.vendorWebChallenges.set(challenge.tokenHash, clone(challenge));
  }

  async getVendorWebChallenge(tokenHash: string): Promise<VendorWebChallenge | null> {
    const challenge = this.vendorWebChallenges.get(tokenHash);
    return challenge ? clone(challenge) : null;
  }

  async addVendorWebChallengeAttempt(tokenHash: string): Promise<number> {
    const challenge = this.vendorWebChallenges.get(tokenHash);
    if (!challenge) return Number.MAX_SAFE_INTEGER;
    challenge.attempts += 1;
    return challenge.attempts;
  }

  async deleteVendorWebChallenge(tokenHash: string): Promise<void> {
    this.vendorWebChallenges.delete(tokenHash);
  }

  async createVendorWebSession(session: VendorWebSession): Promise<void> {
    this.vendorWebSessions.set(session.idHash, clone(session));
  }

  async getVendorWebSession(idHash: string): Promise<VendorWebSession | null> {
    const session = this.vendorWebSessions.get(idHash);
    return session ? clone(session) : null;
  }

  async touchVendorWebSession(idHash: string, lastSeenAt: Date): Promise<void> {
    const session = this.vendorWebSessions.get(idHash);
    if (session) session.lastSeenAt = lastSeenAt;
  }

  async deleteVendorWebSession(idHash: string): Promise<void> {
    this.vendorWebSessions.delete(idHash);
  }

  async deleteVendorWebSessionsOfStaff(appId: string, staffId: number): Promise<number> {
    let n = 0;
    for (const [key, session] of this.vendorWebSessions) {
      if (session.appId === appId && session.staffId === staffId) {
        this.vendorWebSessions.delete(key);
        n++;
      }
    }
    return n;
  }

  async purgeVendorWeb(now: Date): Promise<void> {
    for (const [key, challenge] of this.vendorWebChallenges) if (challenge.expiresAt <= now) this.vendorWebChallenges.delete(key);
    for (const [key, session] of this.vendorWebSessions) if (session.expiresAt <= now) this.vendorWebSessions.delete(key);
  }

  async createFoodOrder(input: FoodOrderInput): Promise<FoodOrder> {
    const order: FoodOrder = { ...clone(input), id: this.nextFoodOrderId++ };
    this.foodOrders.set(order.id, clone(order));
    return order;
  }

  async getFoodOrder(appId: string, id: number): Promise<FoodOrder | null> {
    const order = this.foodOrders.get(id);
    return order && order.appId === appId ? clone(order) : null;
  }

  async listFoodOrders(query: FoodOrderQuery): Promise<{ items: FoodOrder[]; total: number }> {
    const search = query.search?.trim().toLowerCase() ?? "";
    const reference = /^f-?(\d+)$/i.exec(search);
    const all = [...this.foodOrders.values()]
      .filter(
        (o) =>
          o.appId === query.appId &&
          (query.userId === undefined || o.userId === query.userId) &&
          (query.notUserId === undefined || o.userId !== query.notUserId) &&
          (query.restaurantId === undefined || o.restaurantId === query.restaurantId) &&
          (!query.statuses || query.statuses.includes(o.status)) &&
          (!query.since || o.createdAt.getTime() >= query.since.getTime()) &&
          (!query.until || o.createdAt.getTime() < query.until.getTime()) &&
          (!query.updatedSince || o.updatedAt.getTime() >= query.updatedSince.getTime()) &&
          (!search || (reference ? o.id === Number(reference[1]) : [o.customerName, o.customerPhone, o.restaurantName].some((v) => v.toLowerCase().includes(search)))),
      )
      .sort((a, b) => (query.order === "newest" ? b.createdAt.getTime() - a.createdAt.getTime() || b.id - a.id : a.createdAt.getTime() - b.createdAt.getTime() || a.id - b.id));
    return { items: all.slice(query.offset, query.offset + query.limit).map(clone), total: all.length };
  }

  async updateFoodOrder(appId: string, id: number, patch: FoodOrderPatch, expect: { statuses?: FoodOrderStatus[] } = {}): Promise<boolean> {
    const order = this.foodOrders.get(id);
    if (!order || order.appId !== appId) return false;
    if (expect.statuses && !expect.statuses.includes(order.status)) return false;
    this.foodOrders.set(id, clone({ ...order, ...patch, appId, id }));
    return true;
  }

  async foodStatement(appId: string, since: Date, until: Date): Promise<FoodStatementRow[]> {
    const rows = new Map<string, FoodStatementRow>();
    for (const o of this.foodOrders.values()) {
      if (o.appId !== appId || o.status !== "delivered" || o.createdAt < since || o.createdAt >= until) continue;
      const key = o.restaurantId === null ? `name:${o.restaurantName}` : `id:${o.restaurantId}`;
      const row = rows.get(key) ?? { restaurantId: o.restaurantId, restaurantName: o.restaurantName, orders: 0, subtotalCents: 0, deliveryFeeCents: 0, commissionCents: 0, cashSubtotalCents: 0, cardSubtotalCents: 0 };
      row.orders += 1;
      row.subtotalCents += o.subtotalCents;
      row.deliveryFeeCents += o.deliveryFeeCents;
      row.commissionCents += o.commissionCents;
      if (o.paymentMethod === "cash") row.cashSubtotalCents += o.subtotalCents;
      else row.cardSubtotalCents += o.subtotalCents;
      rows.set(key, row);
    }
    return [...rows.values()].sort((a, b) => b.subtotalCents - a.subtotalCents || a.restaurantName.localeCompare(b.restaurantName));
  }

  // 105.2 Ride hailing

  // 126 Travel: hotels and flights

  private travelSettings = new Map<string, TravelSettings>();
  private travelHotels = new Map<number, TravelHotel>();
  private travelRooms = new Map<number, TravelRoom>();
  private travelFlights = new Map<number, TravelFlight>();
  private travelBookings = new Map<number, TravelBooking>();
  private travelReviews = new Map<number, TravelReview>();
  private travelSaved = new Map<string, { appId: string; userId: number; hotelId: number; at: Date }>();
  private travelAlerts = new Map<number, TravelAlert>();
  private nextTravelId = { hotel: 1, room: 1, flight: 1, booking: 1, review: 1, alert: 1 };

  async getTravelSettings(appId: string): Promise<TravelSettings | null> {
    const saved = this.travelSettings.get(appId);
    return saved ? clone(saved) : null;
  }

  async saveTravelSettings(appId: string, settings: TravelSettings, _now?: Date): Promise<void> {
    void _now;
    this.travelSettings.set(appId, clone(settings));
  }

  async listTravelHotels(appId: string): Promise<TravelHotel[]> {
    return [...this.travelHotels.values()].filter((h) => h.appId === appId).sort((a, b) => a.position - b.position || a.id - b.id).map(clone);
  }

  async getTravelHotel(appId: string, id: number): Promise<TravelHotel | null> {
    const hotel = this.travelHotels.get(id);
    return hotel && hotel.appId === appId ? clone(hotel) : null;
  }

  async createTravelHotel(input: TravelHotelInput, now: Date): Promise<TravelHotel> {
    const hotel: TravelHotel = { ...clone(input), id: this.nextTravelId.hotel++, createdAt: now, updatedAt: now };
    this.travelHotels.set(hotel.id, clone(hotel));
    return hotel;
  }

  async updateTravelHotel(appId: string, id: number, patch: Partial<TravelHotelInput>, now: Date): Promise<void> {
    const hotel = this.travelHotels.get(id);
    if (hotel && hotel.appId === appId) this.travelHotels.set(id, clone({ ...hotel, ...patch, appId, id, updatedAt: now }));
  }

  async deleteTravelHotel(appId: string, id: number): Promise<void> {
    if (this.travelHotels.get(id)?.appId !== appId) return;
    this.travelHotels.delete(id);
    for (const [key, room] of this.travelRooms) if (room.hotelId === id) this.travelRooms.delete(key);
    for (const [key, review] of this.travelReviews) if (review.hotelId === id) this.travelReviews.delete(key);
    for (const [key, saved] of this.travelSaved) if (saved.hotelId === id) this.travelSaved.delete(key);
  }

  async listTravelRooms(appId: string, hotelId?: number): Promise<TravelRoom[]> {
    return [...this.travelRooms.values()]
      .filter((r) => r.appId === appId && (hotelId === undefined || r.hotelId === hotelId))
      .sort((a, b) => a.hotelId - b.hotelId || a.position - b.position || a.id - b.id)
      .map(clone);
  }

  async getTravelRoom(appId: string, id: number): Promise<TravelRoom | null> {
    const room = this.travelRooms.get(id);
    return room && room.appId === appId ? clone(room) : null;
  }

  async createTravelRoom(input: TravelRoomInput, now: Date): Promise<TravelRoom> {
    const room: TravelRoom = { ...clone(input), id: this.nextTravelId.room++, createdAt: now, updatedAt: now };
    this.travelRooms.set(room.id, clone(room));
    return room;
  }

  async updateTravelRoom(appId: string, id: number, patch: Partial<TravelRoomInput>, now: Date): Promise<void> {
    const room = this.travelRooms.get(id);
    if (room && room.appId === appId) this.travelRooms.set(id, clone({ ...room, ...patch, appId, id, hotelId: room.hotelId, updatedAt: now }));
  }

  async deleteTravelRoom(appId: string, id: number): Promise<void> {
    if (this.travelRooms.get(id)?.appId === appId) this.travelRooms.delete(id);
  }

  async listTravelFlights(appId: string): Promise<TravelFlight[]> {
    return [...this.travelFlights.values()]
      .filter((f) => f.appId === appId)
      .sort((a, b) => a.departs.localeCompare(b.departs) || a.id - b.id)
      .map(clone);
  }

  async getTravelFlight(appId: string, id: number): Promise<TravelFlight | null> {
    const flight = this.travelFlights.get(id);
    return flight && flight.appId === appId ? clone(flight) : null;
  }

  async createTravelFlight(input: TravelFlightInput, now: Date): Promise<TravelFlight> {
    const flight: TravelFlight = { ...clone(input), id: this.nextTravelId.flight++, createdAt: now, updatedAt: now };
    this.travelFlights.set(flight.id, clone(flight));
    return flight;
  }

  async updateTravelFlight(appId: string, id: number, patch: Partial<TravelFlightInput>, now: Date): Promise<void> {
    const flight = this.travelFlights.get(id);
    if (flight && flight.appId === appId) this.travelFlights.set(id, clone({ ...flight, ...patch, appId, id, updatedAt: now }));
  }

  async deleteTravelFlight(appId: string, id: number): Promise<void> {
    if (this.travelFlights.get(id)?.appId === appId) this.travelFlights.delete(id);
  }

  private travelHoldsNow(appId: string, on: { roomId?: number; from?: string; to?: string; flightIds?: number[] }, now: Date, except?: number): TravelBooking[] {
    return [...this.travelBookings.values()].filter((b) => b.appId === appId && b.id !== except && holdsOn(b, on, now)).map(clone);
  }

  async createTravelBooking(input: TravelBookingInput, check: (others: TravelBooking[]) => string | null, now: Date): Promise<{ ok: true; booking: TravelBooking } | { ok: false; reason: string }> {
    const refused = check(this.travelHoldsNow(input.appId, holdsOf(input), now));
    if (refused) return { ok: false, reason: refused };
    const booking: TravelBooking = { ...clone(input), id: this.nextTravelId.booking++ };
    this.travelBookings.set(booking.id, clone(booking));
    return { ok: true, booking };
  }

  async updateTravelBooking(
    appId: string,
    id: number,
    patch: TravelBookingPatch,
    expect: { statuses: TravelBookingStatus[]; check?: (others: TravelBooking[], next: TravelBooking) => string | null },
    now: Date,
  ): Promise<{ ok: true; booking: TravelBooking } | { ok: false; reason: string }> {
    const booking = this.travelBookings.get(id);
    if (!booking || booking.appId !== appId) return { ok: false, reason: "not_found" };
    if (!expect.statuses.includes(booking.status)) return { ok: false, reason: "invalid_status" };
    const next: TravelBooking = clone({ ...booking, ...patch, id, appId, createdAt: booking.createdAt, updatedAt: now });
    if (expect.check) {
      const refused = expect.check(this.travelHoldsNow(appId, holdsOf(next), now, id), next);
      if (refused) return { ok: false, reason: refused };
    }
    this.travelBookings.set(id, clone(next));
    return { ok: true, booking: next };
  }

  async getTravelBooking(appId: string, id: number): Promise<TravelBooking | null> {
    const booking = this.travelBookings.get(id);
    return booking && booking.appId === appId ? clone(booking) : null;
  }

  async listTravelBookings(query: TravelBookingQuery): Promise<{ items: TravelBooking[]; total: number }> {
    const search = query.search?.trim().toLowerCase() ?? "";
    const all = [...this.travelBookings.values()]
      .filter(
        (b) =>
          b.appId === query.appId &&
          (query.userId === undefined || b.userId === query.userId) &&
          (!query.statuses || query.statuses.includes(b.status)) &&
          (query.hotelId === undefined || b.stay?.hotelId === query.hotelId) &&
          (query.flightId === undefined || flightIdsOf(b).includes(query.flightId)) &&
          (!search || b.reference.toLowerCase().includes(search) || b.contact.name.toLowerCase().includes(search) || (b.contact.phone ?? "").includes(search)),
      )
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime() || b.id - a.id);
    const start = (query.page - 1) * query.perPage;
    return { items: all.slice(start, start + query.perPage).map(clone), total: all.length };
  }

  async listTravelHolds(appId: string, on: { roomId?: number; from?: string; to?: string; flightIds?: number[] }, now: Date): Promise<TravelBooking[]> {
    return this.travelHoldsNow(appId, on, now);
  }

  async addTravelReview(input: TravelReviewInput): Promise<TravelReview | null> {
    if ([...this.travelReviews.values()].some((r) => r.appId === input.appId && r.bookingId === input.bookingId)) return null;
    const review: TravelReview = { ...clone(input), id: this.nextTravelId.review++ };
    this.travelReviews.set(review.id, clone(review));
    return review;
  }

  async listTravelReviews(appId: string, hotelId?: number): Promise<TravelReview[]> {
    return [...this.travelReviews.values()]
      .filter((r) => r.appId === appId && (hotelId === undefined || r.hotelId === hotelId))
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime() || b.id - a.id)
      .map(clone);
  }

  async getTravelReviewOfBooking(appId: string, bookingId: number): Promise<TravelReview | null> {
    const review = [...this.travelReviews.values()].find((r) => r.appId === appId && r.bookingId === bookingId);
    return review ? clone(review) : null;
  }

  async setTravelReviewHidden(appId: string, id: number, hidden: boolean): Promise<void> {
    const review = this.travelReviews.get(id);
    if (review && review.appId === appId) review.hidden = hidden;
  }

  async listTravelSaved(appId: string, userId: number): Promise<number[]> {
    return [...this.travelSaved.values()]
      .filter((s) => s.appId === appId && s.userId === userId)
      .sort((a, b) => b.at.getTime() - a.at.getTime())
      .map((s) => s.hotelId);
  }

  async setTravelSaved(appId: string, userId: number, hotelId: number, saved: boolean, now: Date): Promise<void> {
    const key = `${appId}:${userId}:${hotelId}`;
    if (!saved) this.travelSaved.delete(key);
    else if (!this.travelSaved.has(key)) this.travelSaved.set(key, { appId, userId, hotelId, at: now });
  }

  async listTravelAlerts(appId: string, userId?: number): Promise<TravelAlert[]> {
    return [...this.travelAlerts.values()]
      .filter((a) => a.appId === appId && (userId === undefined || a.userId === userId))
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime() || b.id - a.id)
      .map(clone);
  }

  async createTravelAlert(input: TravelAlertInput): Promise<TravelAlert> {
    const alert: TravelAlert = { ...clone(input), id: this.nextTravelId.alert++ };
    this.travelAlerts.set(alert.id, clone(alert));
    return alert;
  }

  async updateTravelAlert(appId: string, id: number, patch: Partial<Pick<TravelAlert, "lastCents" | "updatedAt">>): Promise<void> {
    const alert = this.travelAlerts.get(id);
    if (alert && alert.appId === appId) this.travelAlerts.set(id, clone({ ...alert, ...patch }));
  }

  async deleteTravelAlert(appId: string, userId: number, id: number): Promise<void> {
    const alert = this.travelAlerts.get(id);
    if (alert && alert.appId === appId && alert.userId === userId) this.travelAlerts.delete(id);
  }

  // 260 The car showroom

  private showroomSettings = new Map<string, ShowroomSettings>();
  private showroomVehicles = new Map<number, ShowroomVehicle>();
  private showroomRentals = new Map<number, ShowroomRental>();
  private showroomTestDrives = new Map<number, ShowroomTestDrive>();
  private showroomSellRequests = new Map<number, ShowroomSellRequest>();
  private showroomInquiries = new Map<number, ShowroomInquiry>();
  private showroomSaved = new Map<string, { appId: string; userId: number; vehicleId: number; at: Date }>();
  private nextShowroomId = { vehicle: 1, rental: 1, testDrive: 1, sell: 1, inquiry: 1 };

  /** A page of a showroom list, newest first, with the query's filters and search. */
  private showroomPage<T extends { appId: string; userId: number | null; status: string; createdAt: Date; id: number; contact: { name: string; phone: string | null } }, S extends string>(
    rows: Iterable<T>,
    query: ShowroomQuery<S>,
    vehicleOf: (row: T) => number | null,
    extra: (row: T) => string = () => "",
  ): { items: T[]; total: number } {
    const search = query.search?.trim().toLowerCase() ?? "";
    const all = [...rows]
      .filter(
        (r) =>
          r.appId === query.appId &&
          (query.userId === undefined || r.userId === query.userId) &&
          (query.vehicleId === undefined || vehicleOf(r) === query.vehicleId) &&
          (!query.statuses || (query.statuses as string[]).includes(r.status)) &&
          (!search || extra(r).toLowerCase().includes(search) || r.contact.name.toLowerCase().includes(search) || (r.contact.phone ?? "").includes(search)),
      )
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime() || b.id - a.id);
    const start = (query.page - 1) * query.perPage;
    return { items: all.slice(start, start + query.perPage).map(clone), total: all.length };
  }

  async getShowroomSettings(appId: string): Promise<ShowroomSettings | null> {
    const saved = this.showroomSettings.get(appId);
    return saved ? clone(saved) : null;
  }

  async saveShowroomSettings(appId: string, settings: ShowroomSettings, _now?: Date): Promise<void> {
    void _now;
    this.showroomSettings.set(appId, clone(settings));
  }

  async listShowroomVehicles(appId: string): Promise<ShowroomVehicle[]> {
    return [...this.showroomVehicles.values()].filter((v) => v.appId === appId).sort((a, b) => a.position - b.position || a.id - b.id).map(clone);
  }

  async getShowroomVehicle(appId: string, id: number): Promise<ShowroomVehicle | null> {
    const vehicle = this.showroomVehicles.get(id);
    return vehicle && vehicle.appId === appId ? clone(vehicle) : null;
  }

  async createShowroomVehicle(input: ShowroomVehicleInput, now: Date): Promise<ShowroomVehicle> {
    const vehicle: ShowroomVehicle = { ...clone(input), id: this.nextShowroomId.vehicle++, createdAt: now, updatedAt: now };
    this.showroomVehicles.set(vehicle.id, clone(vehicle));
    return vehicle;
  }

  async updateShowroomVehicle(appId: string, id: number, patch: Partial<ShowroomVehicleInput>, now: Date): Promise<void> {
    const vehicle = this.showroomVehicles.get(id);
    if (vehicle && vehicle.appId === appId) this.showroomVehicles.set(id, clone({ ...vehicle, ...patch, appId, id, updatedAt: now }));
  }

  async deleteShowroomVehicle(appId: string, id: number): Promise<void> {
    if (this.showroomVehicles.get(id)?.appId !== appId) return;
    this.showroomVehicles.delete(id);
    for (const [key, s] of this.showroomSaved) if (s.appId === appId && s.vehicleId === id) this.showroomSaved.delete(key);
  }

  private showroomHoldsNow(appId: string, vehicleId: number, from: string, to: string, now: Date, except?: number): ShowroomRental[] {
    return [...this.showroomRentals.values()].filter((r) => r.appId === appId && r.id !== except && rentalHoldsOn(r, vehicleId, from, to, now)).map(clone);
  }

  async createShowroomRental(input: ShowroomRentalInput, check: (others: ShowroomRental[]) => string | null, now: Date): Promise<{ ok: true; rental: ShowroomRental } | { ok: false; reason: string }> {
    const refused = check(this.showroomHoldsNow(input.appId, input.vehicleId, input.pickupDate, input.returnDate, now));
    if (refused) return { ok: false, reason: refused };
    const rental: ShowroomRental = { ...clone(input), id: this.nextShowroomId.rental++ };
    this.showroomRentals.set(rental.id, clone(rental));
    return { ok: true, rental };
  }

  async updateShowroomRental(
    appId: string,
    id: number,
    patch: ShowroomRentalPatch,
    expect: { statuses: ShowroomRentalStatus[]; check?: (others: ShowroomRental[], next: ShowroomRental) => string | null },
    now: Date,
  ): Promise<{ ok: true; rental: ShowroomRental } | { ok: false; reason: string }> {
    const rental = this.showroomRentals.get(id);
    if (!rental || rental.appId !== appId) return { ok: false, reason: "not_found" };
    if (!expect.statuses.includes(rental.status)) return { ok: false, reason: "invalid_status" };
    const next: ShowroomRental = clone({ ...rental, ...patch, id, appId, createdAt: rental.createdAt, updatedAt: now });
    if (expect.check) {
      const refused = expect.check(this.showroomHoldsNow(appId, next.vehicleId, next.pickupDate, next.returnDate, now, id), next);
      if (refused) return { ok: false, reason: refused };
    }
    this.showroomRentals.set(id, clone(next));
    return { ok: true, rental: next };
  }

  async getShowroomRental(appId: string, id: number): Promise<ShowroomRental | null> {
    const rental = this.showroomRentals.get(id);
    return rental && rental.appId === appId ? clone(rental) : null;
  }

  async listShowroomRentals(query: ShowroomQuery<ShowroomRentalStatus>): Promise<{ items: ShowroomRental[]; total: number }> {
    return this.showroomPage(this.showroomRentals.values(), query, (r) => r.vehicleId, (r) => r.reference);
  }

  async listShowroomRentalHolds(appId: string, vehicleId: number, from: string, to: string, now: Date): Promise<ShowroomRental[]> {
    return this.showroomHoldsNow(appId, vehicleId, from, to, now);
  }

  async createShowroomTestDrive(input: ShowroomTestDriveInput, check: (others: ShowroomTestDrive[]) => string | null): Promise<{ ok: true; testDrive: ShowroomTestDrive } | { ok: false; reason: string }> {
    const { from, to } = testDriveWindow(input.startsAt);
    const others = [...this.showroomTestDrives.values()]
      .filter((d) => d.appId === input.appId && d.vehicleId === input.vehicleId && testDriveHolding(d) && d.startsAt >= from && d.startsAt < to)
      .map(clone);
    const refused = check(others);
    if (refused) return { ok: false, reason: refused };
    const testDrive: ShowroomTestDrive = { ...clone(input), id: this.nextShowroomId.testDrive++ };
    this.showroomTestDrives.set(testDrive.id, clone(testDrive));
    return { ok: true, testDrive };
  }

  async updateShowroomTestDrive(appId: string, id: number, patch: Partial<Omit<ShowroomTestDrive, "id" | "appId" | "createdAt">>, now: Date): Promise<ShowroomTestDrive | null> {
    const drive = this.showroomTestDrives.get(id);
    if (!drive || drive.appId !== appId) return null;
    const next = clone({ ...drive, ...patch, id, appId, createdAt: drive.createdAt, updatedAt: now });
    this.showroomTestDrives.set(id, clone(next));
    return next;
  }

  async getShowroomTestDrive(appId: string, id: number): Promise<ShowroomTestDrive | null> {
    const drive = this.showroomTestDrives.get(id);
    return drive && drive.appId === appId ? clone(drive) : null;
  }

  async listShowroomTestDrives(query: ShowroomQuery<ShowroomTestDriveStatus> & { from?: Date; to?: Date }): Promise<{ items: ShowroomTestDrive[]; total: number }> {
    if (!query.from && !query.to) return this.showroomPage(this.showroomTestDrives.values(), query, (d) => d.vehicleId);
    const all = this.showroomPage(this.showroomTestDrives.values(), { ...query, page: 1, perPage: Number.MAX_SAFE_INTEGER }, (d) => d.vehicleId)
      .items.filter((d) => (!query.from || d.startsAt >= query.from) && (!query.to || d.startsAt < query.to))
      .sort((a, b) => a.startsAt.getTime() - b.startsAt.getTime() || a.id - b.id);
    const start = (query.page - 1) * query.perPage;
    return { items: all.slice(start, start + query.perPage), total: all.length };
  }

  async createShowroomSellRequest(input: ShowroomSellRequestInput): Promise<ShowroomSellRequest> {
    const request: ShowroomSellRequest = { ...clone(input), id: this.nextShowroomId.sell++ };
    this.showroomSellRequests.set(request.id, clone(request));
    return request;
  }

  async updateShowroomSellRequest(appId: string, id: number, patch: Partial<Omit<ShowroomSellRequest, "id" | "appId" | "createdAt">>, now: Date): Promise<ShowroomSellRequest | null> {
    const request = this.showroomSellRequests.get(id);
    if (!request || request.appId !== appId) return null;
    const next = clone({ ...request, ...patch, id, appId, createdAt: request.createdAt, updatedAt: now });
    this.showroomSellRequests.set(id, clone(next));
    return next;
  }

  async getShowroomSellRequest(appId: string, id: number): Promise<ShowroomSellRequest | null> {
    const request = this.showroomSellRequests.get(id);
    return request && request.appId === appId ? clone(request) : null;
  }

  async listShowroomSellRequests(query: ShowroomQuery<ShowroomSellStatus>): Promise<{ items: ShowroomSellRequest[]; total: number }> {
    return this.showroomPage(this.showroomSellRequests.values(), query, () => null, (r) => `${r.make} ${r.model}`);
  }

  async createShowroomInquiry(input: ShowroomInquiryInput): Promise<ShowroomInquiry> {
    const inquiry: ShowroomInquiry = { ...clone(input), id: this.nextShowroomId.inquiry++ };
    this.showroomInquiries.set(inquiry.id, clone(inquiry));
    return inquiry;
  }

  async updateShowroomInquiry(appId: string, id: number, patch: Partial<Omit<ShowroomInquiry, "id" | "appId" | "createdAt">>, now: Date): Promise<ShowroomInquiry | null> {
    const inquiry = this.showroomInquiries.get(id);
    if (!inquiry || inquiry.appId !== appId) return null;
    const next = clone({ ...inquiry, ...patch, id, appId, createdAt: inquiry.createdAt, updatedAt: now });
    this.showroomInquiries.set(id, clone(next));
    return next;
  }

  async getShowroomInquiry(appId: string, id: number): Promise<ShowroomInquiry | null> {
    const inquiry = this.showroomInquiries.get(id);
    return inquiry && inquiry.appId === appId ? clone(inquiry) : null;
  }

  async listShowroomInquiries(query: ShowroomQuery<ShowroomInquiryStatus>): Promise<{ items: ShowroomInquiry[]; total: number }> {
    return this.showroomPage(this.showroomInquiries.values(), query, (i) => i.vehicleId, (i) => i.message);
  }

  async listShowroomSaved(appId: string, userId: number): Promise<number[]> {
    return [...this.showroomSaved.values()]
      .filter((s) => s.appId === appId && s.userId === userId)
      .sort((a, b) => b.at.getTime() - a.at.getTime())
      .map((s) => s.vehicleId);
  }

  async setShowroomSaved(appId: string, userId: number, vehicleId: number, saved: boolean, now: Date): Promise<void> {
    const key = `${appId}:${userId}:${vehicleId}`;
    if (!saved) this.showroomSaved.delete(key);
    else if (!this.showroomSaved.has(key)) this.showroomSaved.set(key, { appId, userId, vehicleId, at: now });
  }

  private vehicleTypes = new Map<number, VehicleType>();
  private nextVehicleTypeId = 1;
  private rides = new Map<number, Ride>();
  private nextRideId = 1;

  async listVehicleTypes(appId: string): Promise<VehicleType[]> {
    return [...this.vehicleTypes.values()]
      .filter((v) => v.appId === appId)
      .sort((a, b) => a.position - b.position || a.id - b.id)
      .map(clone);
  }

  async getVehicleType(appId: string, id: number): Promise<VehicleType | null> {
    const type = this.vehicleTypes.get(id);
    return type && type.appId === appId ? clone(type) : null;
  }

  async createVehicleType(input: VehicleTypeInput, now: Date): Promise<VehicleType> {
    const type: VehicleType = { ...clone(input), id: this.nextVehicleTypeId++, createdAt: now, updatedAt: now };
    this.vehicleTypes.set(type.id, clone(type));
    return type;
  }

  async updateVehicleType(appId: string, id: number, patch: Partial<VehicleTypeInput>, now: Date): Promise<void> {
    const type = this.vehicleTypes.get(id);
    if (type && type.appId === appId) this.vehicleTypes.set(id, clone({ ...type, ...patch, appId, id, updatedAt: now }));
  }

  async deleteVehicleType(appId: string, id: number, now: Date): Promise<void> {
    if (this.vehicleTypes.get(id)?.appId !== appId) return;
    this.vehicleTypes.delete(id);
    for (const ride of this.rides.values()) if (ride.appId === appId && ride.vehicleTypeId === id) ride.vehicleTypeId = null;
    for (const courier of this.couriers.values()) {
      if (courier.appId === appId && courier.driver?.vehicleTypeId === id) {
        courier.driver = { ...courier.driver, vehicleTypeId: null };
        courier.updatedAt = now;
      }
    }
  }

  async createRide(input: RideInput): Promise<Ride> {
    const ride: Ride = { ...clone(input), id: this.nextRideId++ };
    this.rides.set(ride.id, clone(ride));
    return ride;
  }

  async getRide(appId: string, id: number): Promise<Ride | null> {
    const ride = this.rides.get(id);
    return ride && ride.appId === appId ? clone(ride) : null;
  }

  async findRideByShareToken(token: string): Promise<Ride | null> {
    if (!token) return null;
    const ride = [...this.rides.values()].find((r) => r.shareToken === token);
    return ride ? clone(ride) : null;
  }

  async listRides(query: RideQuery): Promise<{ items: Ride[]; total: number }> {
    const search = query.search?.trim().toLowerCase() ?? "";
    const reference = /^r-?(\d+)$/i.exec(search);
    const all = [...this.rides.values()]
      .filter(
        (r) =>
          r.appId === query.appId &&
          (query.userId === undefined || r.userId === query.userId) &&
          (query.notUserId === undefined || r.userId !== query.notUserId) &&
          (query.notRiderName === undefined || r.riderName !== query.notRiderName) &&
          (query.driverId === undefined || r.driverId === query.driverId) &&
          (query.offeredTo === undefined || r.offeredTo === query.offeredTo) &&
          (!query.statuses || query.statuses.includes(r.status)) &&
          (query.promoCode === undefined || r.promoCode === query.promoCode) &&
          (!query.since || r.createdAt.getTime() >= query.since.getTime()) &&
          (!query.until || r.createdAt.getTime() < query.until.getTime()) &&
          (!query.updatedSince || r.updatedAt.getTime() >= query.updatedSince.getTime()) &&
          (!search || (reference ? r.id === Number(reference[1]) : [r.riderName, r.riderPhone ?? "", r.driverName ?? ""].some((v) => v.toLowerCase().includes(search)))),
      )
      .sort((a, b) => (query.order === "newest" ? b.createdAt.getTime() - a.createdAt.getTime() || b.id - a.id : a.createdAt.getTime() - b.createdAt.getTime() || a.id - b.id));
    return { items: all.slice(query.offset, query.offset + query.limit).map(clone), total: all.length };
  }

  async updateRide(appId: string, id: number, patch: RidePatch, expect: { statuses?: RideStatus[]; offeredTo?: number | null; driverId?: number | null } = {}): Promise<boolean> {
    const ride = this.rides.get(id);
    if (!ride || ride.appId !== appId) return false;
    if (expect.statuses && !expect.statuses.includes(ride.status)) return false;
    if (expect.offeredTo !== undefined && ride.offeredTo !== expect.offeredTo) return false;
    if (expect.driverId !== undefined && ride.driverId !== expect.driverId) return false;
    this.rides.set(id, clone({ ...ride, ...patch, appId, id }));
    return true;
  }

  async listDueRides(dueBy: Date, limit: number): Promise<Ride[]> {
    return [...this.rides.values()]
      .filter((r) => r.status === "searching" || (r.status === "scheduled" && r.scheduledAt !== null && r.scheduledAt.getTime() <= dueBy.getTime()))
      .sort((a, b) => a.updatedAt.getTime() - b.updatedAt.getTime() || a.id - b.id)
      .slice(0, limit)
      .map(clone);
  }

  async addDriverRating(appId: string, courierId: number, stars: number, now: Date): Promise<void> {
    const courier = this.couriers.get(courierId);
    if (!courier || courier.appId !== appId || !courier.driver) return;
    courier.driver = { ...courier.driver, ratingSum: courier.driver.ratingSum + stars, ratingCount: courier.driver.ratingCount + 1 };
    courier.updatedAt = now;
  }

  async rideStatement(appId: string, since: Date, until: Date): Promise<RideStatementRow[]> {
    const rows = new Map<string, RideStatementRow>();
    for (const r of this.rides.values()) {
      // 220 Never the store review driver's sample rides.
      if (r.appId !== appId || r.status !== "completed" || r.createdAt < since || r.createdAt >= until || r.riderName === SAMPLE_RIDER_NAME) continue;
      const key = r.driverId === null ? `name:${r.driverName ?? ""}` : `id:${r.driverId}`;
      const row = rows.get(key) ?? { driverId: r.driverId, driverName: r.driverName ?? "", rides: 0, faresCents: 0, cashCents: 0, cardCents: 0, commissionCents: 0, feesCents: 0 };
      const total = r.finalCents ?? 0;
      row.rides += 1;
      row.faresCents += total - r.previousFeeCents;
      row.feesCents += r.previousFeeCents;
      row.commissionCents += r.commissionCents ?? 0;
      if (r.paymentMethod === "cash") row.cashCents += total;
      else row.cardCents += total;
      rows.set(key, row);
    }
    return [...rows.values()].sort((a, b) => b.faresCents - a.faresCents || a.driverName.localeCompare(b.driverName));
  }

  // 10.7 Listings

  private listings = new Map<number, Listing>();
  private nextListingId = 1;
  private listingSettings = new Map<string, ListingSettings>();
  private listingFavorites: ListingFavorite[] = [];
  private listingInquiries = new Map<number, ListingInquiry>();
  private listingMessages = new Map<number, ListingInquiryMessage>();
  private nextListingInquiryId = 1;

  /** Called when a hosted user is deleted: their favorites and conversations go with them, as in MySQL. */
  private forgetListingUser(appId: string, userId: number): void {
    this.listingFavorites = this.listingFavorites.filter((f) => !(f.appId === appId && f.userId === userId));
    for (const [id, inquiry] of this.listingInquiries) {
      if (inquiry.appId !== appId || inquiry.userId !== userId) continue;
      this.listingInquiries.delete(id);
      for (const [messageId, message] of this.listingMessages) if (message.inquiryId === id) this.listingMessages.delete(messageId);
    }
  }

  async listListings(appId: string): Promise<Listing[]> {
    return [...this.listings.values()]
      .filter((l) => l.appId === appId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime() || b.id - a.id)
      .map(clone);
  }

  async getListing(appId: string, id: number): Promise<Listing | null> {
    const listing = this.listings.get(id);
    return listing && listing.appId === appId ? clone(listing) : null;
  }

  async createListing(input: ListingInput, now: Date): Promise<Listing> {
    const listing: Listing = { ...clone(input), id: this.nextListingId++, createdAt: now, updatedAt: now };
    this.listings.set(listing.id, clone(listing));
    return listing;
  }

  async updateListing(appId: string, id: number, patch: Partial<ListingInput>, now: Date): Promise<void> {
    const listing = this.listings.get(id);
    if (listing && listing.appId === appId) this.listings.set(id, clone({ ...listing, ...patch, appId, id, updatedAt: now }));
  }

  async deleteListing(appId: string, id: number): Promise<void> {
    if (this.listings.get(id)?.appId !== appId) return;
    this.listings.delete(id);
    // Its favorites and conversations go with it, as the foreign keys take them in MySQL.
    this.listingFavorites = this.listingFavorites.filter((f) => !(f.appId === appId && f.listingId === id));
    for (const [key, inquiry] of this.listingInquiries) {
      if (inquiry.appId !== appId || inquiry.listingId !== id) continue;
      this.listingInquiries.delete(key);
      for (const [messageKey, message] of this.listingMessages) if (message.inquiryId === key) this.listingMessages.delete(messageKey);
    }
  }

  async getListingSettings(appId: string): Promise<ListingSettings | null> {
    const settings = this.listingSettings.get(appId);
    return settings ? clone(settings) : null;
  }

  async saveListingSettings(appId: string, settings: ListingSettings, now: Date): Promise<void> {
    void now; // Kept with the row in MySQL only.
    this.listingSettings.set(appId, clone(settings));
  }

  async addListingFavorite(favorite: ListingFavorite): Promise<void> {
    const exists = this.listingFavorites.some(
      (f) => f.appId === favorite.appId && f.userId === favorite.userId && f.listingId === favorite.listingId,
    );
    if (!exists) this.listingFavorites.push(clone(favorite));
  }

  async removeListingFavorite(appId: string, userId: number, listingId: number): Promise<void> {
    this.listingFavorites = this.listingFavorites.filter((f) => !(f.appId === appId && f.userId === userId && f.listingId === listingId));
  }

  async listListingFavorites(appId: string, userId: number): Promise<ListingFavorite[]> {
    return this.listingFavorites
      .filter((f) => f.appId === appId && f.userId === userId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime() || b.listingId - a.listingId)
      .map(clone);
  }

  // 211 Trade-in requests.
  private tradeIns = new Map<number, TradeInRequest>();
  private nextTradeInId = 1;

  async createTradeInRequest(input: Omit<TradeInRequest, "id">): Promise<TradeInRequest> {
    const row: TradeInRequest = { ...clone(input), id: this.nextTradeInId++ };
    this.tradeIns.set(row.id, clone(row));
    return row;
  }

  async listTradeInRequests(input: { appId: string; status?: TradeInStatus; offset: number; limit: number }): Promise<{ items: TradeInRequest[]; total: number }> {
    const all = [...this.tradeIns.values()]
      .filter((r) => r.appId === input.appId && (!input.status || r.status === input.status))
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime() || b.id - a.id);
    return { items: all.slice(input.offset, input.offset + input.limit).map(clone), total: all.length };
  }

  async updateTradeInRequest(appId: string, id: number, patch: Pick<TradeInRequest, "status" | "updatedAt">): Promise<void> {
    const row = this.tradeIns.get(id);
    if (row && row.appId === appId) this.tradeIns.set(id, { ...row, ...clone(patch) });
  }

  async countNewTradeInRequests(appId: string): Promise<number> {
    return [...this.tradeIns.values()].filter((r) => r.appId === appId && r.status === "new").length;
  }

  async createListingInquiry(input: Omit<ListingInquiry, "id">): Promise<ListingInquiry> {
    const inquiry: ListingInquiry = { ...clone(input), id: this.nextListingInquiryId++ };
    this.listingInquiries.set(inquiry.id, clone(inquiry));
    return inquiry;
  }

  async getListingInquiry(appId: string, id: number): Promise<ListingInquiry | null> {
    const inquiry = this.listingInquiries.get(id);
    return inquiry && inquiry.appId === appId ? clone(inquiry) : null;
  }

  async findOpenListingInquiry(appId: string, userId: number, listingId: number): Promise<ListingInquiry | null> {
    const open = [...this.listingInquiries.values()]
      .filter((i) => i.appId === appId && i.userId === userId && i.listingId === listingId && i.status === "open")
      .sort((a, b) => b.id - a.id);
    return open[0] ? clone(open[0]) : null;
  }

  async updateListingInquiry(appId: string, id: number, patch: Partial<Pick<ListingInquiry, "status" | "updatedAt">>): Promise<void> {
    const inquiry = this.listingInquiries.get(id);
    if (inquiry && inquiry.appId === appId) this.listingInquiries.set(id, clone({ ...inquiry, ...patch }));
  }

  async addListingInquiryMessage(input: Omit<ListingInquiryMessage, "id" | "readAt">): Promise<ListingInquiryMessage> {
    const message: ListingInquiryMessage = { ...clone(input), id: this.nextListingInquiryId++, readAt: null };
    this.listingMessages.set(message.id, clone(message));
    const inquiry = this.listingInquiries.get(input.inquiryId);
    if (inquiry && inquiry.appId === input.appId) inquiry.updatedAt = input.createdAt;
    return message;
  }

  async listListingInquiryMessages(appId: string, inquiryId: number): Promise<ListingInquiryMessage[]> {
    return [...this.listingMessages.values()]
      .filter((m) => m.appId === appId && m.inquiryId === inquiryId)
      .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime() || a.id - b.id)
      .map(clone);
  }

  async markListingInquiryRead(appId: string, inquiryId: number, from: "user" | "office", now: Date): Promise<void> {
    for (const message of this.listingMessages.values()) {
      if (message.appId === appId && message.inquiryId === inquiryId && message.from === from && !message.readAt) message.readAt = now;
    }
  }

  async listListingInquiries(input: {
    appId: string;
    userId?: number;
    status?: ListingInquiryStatus;
    offset: number;
    limit: number;
  }): Promise<{ items: ListingInquiryRow[]; total: number }> {
    const all = [...this.listingInquiries.values()]
      .filter((i) => i.appId === input.appId && (input.userId === undefined || i.userId === input.userId) && (!input.status || i.status === input.status))
      .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime() || b.id - a.id);
    const rows = all.slice(input.offset, input.offset + input.limit).map((inquiry): ListingInquiryRow => {
      const messages = [...this.listingMessages.values()]
        .filter((m) => m.inquiryId === inquiry.id)
        .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime() || a.id - b.id);
      return {
        ...clone(inquiry),
        lastMessage: messages.length ? clone(messages[messages.length - 1]!) : null,
        unreadByUser: messages.filter((m) => m.from === "office" && !m.readAt).length,
        unreadByOffice: messages.filter((m) => m.from === "user" && !m.readAt).length,
      };
    });
    return { items: rows, total: all.length };
  }

  async countUnreadListingInquiries(appId: string): Promise<number> {
    const unread = new Set<number>();
    for (const message of this.listingMessages.values()) {
      if (message.appId === appId && message.from === "user" && !message.readAt) unread.add(message.inquiryId);
    }
    return unread.size;
  }

  // 10.4 Pages, looks and languages
  private appLayouts = new Map<string, AppLayoutRecord>();

  async getAppLayout(appId: string): Promise<AppLayoutRecord | null> {
    const layout = this.appLayouts.get(appId);
    return layout ? clone(layout) : null;
  }

  async saveAppLayout(layout: AppLayoutRecord): Promise<void> {
    this.appLayouts.set(layout.appId, clone(layout));
  }
  // 82.4 Publish history

  private layoutVersions = new Map<string, AppLayoutVersion[]>();

  async addLayoutVersion(version: AppLayoutVersion, keep: number): Promise<void> {
    const list = (this.layoutVersions.get(version.appId) ?? []).filter((v) => v.number !== version.number);
    list.push(clone(version));
    list.sort((a, b) => b.number - a.number);
    this.layoutVersions.set(version.appId, list.slice(0, keep));
  }

  async listLayoutVersions(appId: string): Promise<AppLayoutVersionSummary[]> {
    return (this.layoutVersions.get(appId) ?? []).map(({ layout: _layout, ...summary }) => (void _layout, clone(summary)));
  }

  async getLayoutVersion(appId: string, number: number): Promise<AppLayoutVersion | null> {
    const version = (this.layoutVersions.get(appId) ?? []).find((v) => v.number === number);
    return version ? clone(version) : null;
  }

  // 84.3 Saved sections

  private savedSections: SavedSection[] = [];

  async listSavedSections(clientId: string): Promise<SavedSection[]> {
    return this.savedSections.filter((s) => s.clientId === clientId).sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime()).map(clone);
  }

  async createSavedSection(section: SavedSection): Promise<void> {
    this.savedSections.push(clone(section));
  }

  private studioDesigns: StudioDesign[] = [];

  async listStudioDesigns(clientId: string): Promise<StudioDesign[]> {
    return this.studioDesigns.filter((d) => d.clientId === clientId).sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime()).map(clone);
  }

  async createStudioDesign(design: StudioDesign): Promise<void> {
    this.studioDesigns.push(clone(design));
  }

  async getStudioDesign(clientId: string, id: string): Promise<StudioDesign | null> {
    const found = this.studioDesigns.find((d) => d.clientId === clientId && d.id === id);
    return found ? clone(found) : null;
  }

  async deleteStudioDesign(clientId: string, id: string): Promise<boolean> {
    const before = this.studioDesigns.length;
    this.studioDesigns = this.studioDesigns.filter((d) => !(d.clientId === clientId && d.id === id));
    return this.studioDesigns.length < before;
  }

  private studioTemplates: StudioTemplate[] = [];

  async listStudioTemplates(clientId: string): Promise<StudioTemplate[]> {
    return this.studioTemplates.filter((s) => s.clientId === clientId).sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime()).map(clone);
  }

  async createStudioTemplate(template: StudioTemplate): Promise<void> {
    this.studioTemplates.push(clone(template));
  }

  async deleteStudioTemplate(clientId: string, id: string): Promise<boolean> {
    const before = this.studioTemplates.length;
    this.studioTemplates = this.studioTemplates.filter((s) => !(s.clientId === clientId && s.id === id));
    return this.studioTemplates.length < before;
  }

  // 97.2 Own fonts

  private ownFonts: OwnFont[] = [];

  async listOwnFonts(appId: string): Promise<OwnFont[]> {
    return this.ownFonts.filter((f) => f.appId === appId).sort((a, b) => a.family.localeCompare(b.family)).map(clone);
  }

  async saveOwnFont(font: OwnFont): Promise<void> {
    // As the database's unique name per app: the same name replaces that row, keeping its id.
    const same = this.ownFonts.find((f) => f.id !== font.id && f.appId === font.appId && f.family.toLowerCase() === font.family.toLowerCase());
    const saved = same ? { ...clone(font), id: same.id } : clone(font);
    this.ownFonts = [...this.ownFonts.filter((f) => f.id !== font.id && f.id !== same?.id), saved];
  }

  async deleteOwnFont(appId: string, id: string): Promise<boolean> {
    const before = this.ownFonts.length;
    this.ownFonts = this.ownFonts.filter((f) => !(f.appId === appId && f.id === id));
    return this.ownFonts.length < before;
  }

  // 100.2 Store products

  private storeProducts: StoreProduct[] = [];

  async listStoreProducts(appId: string): Promise<StoreProduct[]> {
    return this.storeProducts
      .filter((p) => p.appId === appId)
      .sort((a, b) => a.kind.localeCompare(b.kind) || a.title.localeCompare(b.title) || a.productId.localeCompare(b.productId))
      .map(clone);
  }

  async getStoreProduct(appId: string, productId: string): Promise<StoreProduct | null> {
    const found = this.storeProducts.find((p) => p.appId === appId && p.productId === productId);
    return found ? clone(found) : null;
  }

  async saveStoreProduct(product: StoreProduct): Promise<void> {
    const same = this.storeProducts.find((p) => p.appId === product.appId && p.productId === product.productId);
    const saved = clone({ ...product, id: same?.id ?? product.id });
    this.storeProducts = [...this.storeProducts.filter((p) => p !== same), saved];
  }

  // 100.3 Store purchases and billing sessions

  private storePurchases = new Map<string, StorePurchaseRecord>();
  private billingSessions = new Map<string, BillingSession>();

  async getStorePurchase(appId: string, platform: StorePurchaseRecord["platform"], storeKey: string): Promise<StorePurchaseRecord | null> {
    const found = [...this.storePurchases.values()].find((p) => p.appId === appId && p.platform === platform && p.storeKey === storeKey);
    return found ? clone(found) : null;
  }

  async createStorePurchase(purchase: StorePurchaseRecord): Promise<StorePurchaseRecord> {
    const same = await this.getStorePurchase(purchase.appId, purchase.platform, purchase.storeKey);
    if (same) return same;
    this.storePurchases.set(purchase.id, clone(purchase));
    return clone(purchase);
  }

  async saveStorePurchase(purchase: StorePurchaseRecord): Promise<void> {
    if (this.storePurchases.has(purchase.id)) this.storePurchases.set(purchase.id, clone(purchase));
  }

  async listAccountStorePurchases(appId: string, accountSource: StorePurchaseRecord["accountSource"], accountId: string): Promise<StorePurchaseRecord[]> {
    return [...this.storePurchases.values()]
      .filter((p) => p.appId === appId && p.accountSource === accountSource && p.accountId === accountId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .map(clone);
  }

  async listUndeliveredStorePurchases(before: Date, limit: number): Promise<StorePurchaseRecord[]> {
    return [...this.storePurchases.values()]
      .filter((p) => !p.delivered && p.updatedAt.getTime() < before.getTime())
      .sort((a, b) => a.updatedAt.getTime() - b.updatedAt.getTime())
      .slice(0, limit)
      .map(clone);
  }

  async listEndingStorePurchases(before: Date, limit: number): Promise<StorePurchaseRecord[]> {
    return [...this.storePurchases.values()]
      .filter((p) => p.status === "active" && p.expiresAt !== null && p.expiresAt.getTime() < before.getTime())
      .sort((a, b) => a.expiresAt!.getTime() - b.expiresAt!.getTime())
      .slice(0, limit)
      .map(clone);
  }

  private storePurchaseEvents: StorePurchaseEvent[] = [];

  async addStorePurchaseEvent(event: StorePurchaseEvent): Promise<void> {
    this.storePurchaseEvents.push(clone(event));
  }

  async listStorePurchaseEvents(appId: string, from: Date, to: Date): Promise<StorePurchaseEvent[]> {
    return this.storePurchaseEvents
      .filter((e) => e.appId === appId && !e.test && e.at.getTime() >= from.getTime() && e.at.getTime() < to.getTime())
      .sort((a, b) => a.at.getTime() - b.at.getTime())
      .map(clone);
  }

  // 100.7 What the owner listed as sold in the app

  private storeBillingItems: StoreBillingItem[] = [];

  async listStoreBillingItems(appId: string): Promise<StoreBillingItem[]> {
    return this.storeBillingItems
      .filter((i) => i.appId === appId)
      .sort((a, b) => a.kind.localeCompare(b.kind) || a.title.localeCompare(b.title) || a.itemId.localeCompare(b.itemId))
      .map(clone);
  }

  async saveStoreBillingItem(item: StoreBillingItem): Promise<void> {
    const same = this.storeBillingItems.find((i) => i.appId === item.appId && i.kind === item.kind && i.itemId === item.itemId);
    const saved = clone({ ...item, id: same?.id ?? item.id, createdAt: same?.createdAt ?? item.createdAt });
    this.storeBillingItems = [...this.storeBillingItems.filter((i) => i !== same), saved];
  }

  async createBillingSession(session: BillingSession): Promise<void> {
    this.billingSessions.set(session.tokenHash, clone(session));
  }

  async getBillingSession(tokenHash: string): Promise<BillingSession | null> {
    const found = this.billingSessions.get(tokenHash);
    return found ? clone(found) : null;
  }

  async deleteSavedSection(clientId: string, id: string): Promise<boolean> {
    const before = this.savedSections.length;
    this.savedSections = this.savedSections.filter((s) => !(s.clientId === clientId && s.id === id));
    return this.savedSections.length < before;
  }


  // 11.7 Admin team and audit log
  private adminMembers = new Map<string, AdminMember>();
  private auditEntries: AuditEntry[] = [];

  async listAdminMembers(): Promise<AdminMemberRow[]> {
    const rows: AdminMemberRow[] = [];
    for (const member of [...this.adminMembers.values()].sort((a, b) => a.addedAt.getTime() - b.addedAt.getTime())) {
      const user = this.users.get(member.userId);
      if (user) rows.push({ member: clone(member), user: clone(user) });
    }
    return rows;
  }

  async getAdminMember(userId: string): Promise<AdminMember | null> {
    const member = this.adminMembers.get(userId);
    return member && this.users.has(userId) ? clone(member) : null;
  }

  async saveAdminMember(member: AdminMember): Promise<void> {
    this.adminMembers.set(member.userId, clone(member));
  }

  async deleteAdminMember(userId: string): Promise<void> {
    this.adminMembers.delete(userId);
  }

  async createAuditEntry(entry: Omit<AuditEntry, "id">): Promise<AuditEntry> {
    const saved: AuditEntry = { ...clone(entry), id: this.auditEntries.length + 1 };
    this.auditEntries.push(saved);
    return clone(saved);
  }

  async listAuditEntries(query: AuditQuery): Promise<{ items: AuditEntry[]; total: number }> {
    const actor = query.actor?.toLowerCase();
    const matches = this.auditEntries
      .filter(
        (e) =>
          (!actor || e.actorEmail.toLowerCase().includes(actor)) &&
          (!query.action || e.action === query.action) &&
          (!query.targetType || e.targetType === query.targetType) &&
          (!query.targetId || e.targetId === query.targetId) &&
          (!query.clientId || e.clientId === query.clientId) &&
          (!query.from || e.at.getTime() >= query.from.getTime()) &&
          (!query.to || e.at.getTime() < query.to.getTime()),
      )
      .sort((a, b) => b.at.getTime() - a.at.getTime() || b.id - a.id);
    return { items: matches.slice(query.offset, query.offset + query.limit).map(clone), total: matches.length };
  }

  // 11.1 Overview
  async listApps(): Promise<App[]> {
    return [...this.apps.values()].sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime()).map(clone);
  }

  async listPendingPayments(query: { startedAfter: Date; startedBefore: Date; checkedBefore: Date; limit: number }): Promise<PendingPayment[]> {
    const due = (r: { status: string; createdAt: Date; providerRef?: string | null; providerCheckedAt?: Date | null }) =>
      r.status === "pending" &&
      Boolean(r.providerRef) &&
      r.createdAt.getTime() >= query.startedAfter.getTime() &&
      r.createdAt.getTime() <= query.startedBefore.getTime() &&
      (!r.providerCheckedAt || r.providerCheckedAt.getTime() <= query.checkedBefore.getTime());
    const all: PendingPayment[] = [
      ...[...this.catalogOrders.values()].filter(due).map((record) => ({ kind: "order" as const, record: clone(record) })),
      ...[...this.planPayments.values()].filter(due).map((record) => ({ kind: "plan" as const, record: clone(record) })),
      ...[...this.donations.values()].filter(due).map((record) => ({ kind: "donation" as const, record: clone(record) })),
    ];
    const asked = (p: PendingPayment) => p.record.providerCheckedAt?.getTime() ?? 0;
    return all.sort((a, b) => asked(a) - asked(b) || a.record.createdAt.getTime() - b.record.createdAt.getTime()).slice(0, query.limit);
  }

  async markPaymentChecked(kind: PendingPayment["kind"], id: string | number, now: Date): Promise<void> {
    const map = (kind === "order" ? this.catalogOrders : kind === "plan" ? this.planPayments : this.donations) as Map<string | number, { providerCheckedAt?: Date | null }>;
    const record = map.get(id);
    if (record) map.set(id, { ...record, providerCheckedAt: now });
  }

  async listAppsToCheck(before: Date, limit: number): Promise<App[]> {
    const at = (a: App) => a.integrationsCheckedAt?.getTime() ?? -Infinity;
    return [...this.apps.values()]
      .filter((a) => !a.demo && !a.deletedAt && at(a) <= before.getTime())
      .sort((a, b) => at(a) - at(b) || a.createdAt.getTime() - b.createdAt.getTime())
      .slice(0, limit)
      .map(clone);
  }

  async listStoreBillingApps(): Promise<App[]> {
    return [...this.apps.values()]
      .filter((a) => !a.demo && !a.deletedAt && a.storeBilling?.enabled)
      .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime())
      .map(clone);
  }

  async listNewClients(since: Date): Promise<{ client: Client; user: User }[]> {
    return [...this.clients.values()]
      .filter((c) => c.createdAt.getTime() >= since.getTime())
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .flatMap((c) => {
        const user = this.users.get(c.userId);
        return user ? [{ client: clone(c), user: clone(user) }] : [];
      });
  }

  async listBuildsSince(since: Date): Promise<Build[]> {
    return [...this.builds.values()]
      .filter((b) => b.createdAt.getTime() >= since.getTime())
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .map(clone);
  }

  async listPaidPlanPaymentsSince(since: Date): Promise<PlanPayment[]> {
    return [...this.planPayments.values()].filter((p) => p.status === "paid" && !p.deletedAt && !p.trialDays && p.paidAt && p.paidAt.getTime() >= since.getTime()).map(clone);
  }

  async listMarketplaceOrdersSince(since: Date): Promise<CatalogOrder[]> {
    return this.marketplaceSales()
      .filter((o) => o.paidAt!.getTime() >= since.getTime())
      .map(clone);
  }

  async countHostedUsersByApp(): Promise<Record<string, number>> {
    const counts: Record<string, number> = {};
    for (const user of this.hostedUsers.values()) counts[user.appId] = (counts[user.appId] ?? 0) + 1;
    return counts;
  }

  // 11.2 Client page
  async listHostedUsers(input: { appId: string; query?: string; offset: number; limit: number }): Promise<{ items: HostedUser[]; total: number }> {
    const q = input.query?.trim().toLowerCase();
    const matches = [...this.hostedUsers.values()]
      .filter(
        (u) =>
          u.appId === input.appId &&
          (!q || u.name.toLowerCase().includes(q) || (u.phone ?? "").includes(q) || (u.email ?? "").toLowerCase().includes(q)),
      )
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime() || b.id - a.id);
    return { items: matches.slice(input.offset, input.offset + input.limit).map(clone), total: matches.length };
  }


  // 11.3 Website content
  private siteContent = new Map<string, SiteContentRecord>();

  async listSiteContent(): Promise<SiteContentRecord[]> {
    return [...this.siteContent.values()].map(clone);
  }

  async getSiteContent(key: string): Promise<SiteContentRecord | null> {
    const record = this.siteContent.get(key);
    return record ? clone(record) : null;
  }

  async setSiteContent(key: string, fields: Record<string, string> | null, updatedBy: string, now: Date): Promise<void> {
    if (fields === null) this.siteContent.delete(key);
    else this.siteContent.set(key, clone({ key, fields, updatedAt: now, updatedBy }));
  }

  // 11.4 Email templates
  private emailTemplates = new Map<string, EmailTemplateRecord>();

  async listEmailTemplates(): Promise<EmailTemplateRecord[]> {
    return [...this.emailTemplates.values()].map(clone);
  }

  async getEmailTemplate(key: string): Promise<EmailTemplateRecord | null> {
    const record = this.emailTemplates.get(key);
    return record ? clone(record) : null;
  }

  async setEmailTemplate(key: string, template: { subject: string; body: string } | null, updatedBy: string, now: Date): Promise<void> {
    if (template === null) this.emailTemplates.delete(key);
    else this.emailTemplates.set(key, { key, subject: template.subject, body: template.body, updatedAt: now, updatedBy });
  }

  // 255 Custom apps: Bedo Pro from the start, as the migration adds it.
  private customApps = new Map<string, CustomApp>([[BEDO_PRO_SEED.id, clone(BEDO_PRO_SEED)]]);
  private customAppAssignments = new Map<string, CustomAppAssignment>();
  private customAppLooks = new Map<string, CustomAppLook>();

  private customAppSlugTaken(slug: string, exceptId: string | null): boolean {
    for (const customApp of this.customApps.values()) if (customApp.slug === slug && customApp.id !== exceptId) return true;
    return false;
  }

  async listCustomApps(): Promise<CustomApp[]> {
    return [...this.customApps.values()].sort((a, b) => a.name.localeCompare(b.name)).map(clone);
  }

  async getCustomApp(id: string): Promise<CustomApp | null> {
    const customApp = this.customApps.get(id);
    return customApp ? clone(customApp) : null;
  }

  async createCustomApp(customApp: CustomApp): Promise<boolean> {
    if (this.customAppSlugTaken(customApp.slug, null)) return false;
    this.customApps.set(customApp.id, clone(customApp));
    return true;
  }

  async updateCustomApp(id: string, patch: CustomAppPatch, now: Date): Promise<boolean> {
    const customApp = this.customApps.get(id);
    if (!customApp) return true;
    if (patch.slug !== undefined && this.customAppSlugTaken(patch.slug, id)) return false;
    this.customApps.set(id, clone({ ...customApp, ...patch, updatedAt: now }));
    return true;
  }

  async listCustomAppAssignments(filter: { customAppId?: string; clientId?: string }): Promise<CustomAppAssignment[]> {
    return [...this.customAppAssignments.values()]
      .filter((a) => (!filter.customAppId || a.customAppId === filter.customAppId) && (!filter.clientId || a.clientId === filter.clientId))
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .map(clone);
  }

  async createCustomAppAssignment(assignment: CustomAppAssignment): Promise<boolean> {
    for (const a of this.customAppAssignments.values()) if (a.clientId === assignment.clientId && a.appId === assignment.appId) return false;
    this.customAppAssignments.set(assignment.id, clone(assignment));
    return true;
  }

  async deleteCustomAppAssignment(id: string): Promise<CustomAppAssignment | null> {
    const assignment = this.customAppAssignments.get(id);
    if (!assignment) return null;
    this.customAppAssignments.delete(id);
    return clone(assignment);
  }

  async getCustomAppLook(appId: string): Promise<CustomAppLook | null> {
    const look = this.customAppLooks.get(appId);
    return look ? clone(look) : null;
  }

  async listCustomAppLooks(customAppId: string): Promise<CustomAppLook[]> {
    return [...this.customAppLooks.values()]
      .filter((l) => l.customAppId === customAppId)
      .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime())
      .map(clone);
  }

  async saveCustomAppLook(look: CustomAppLook): Promise<void> {
    this.customAppLooks.set(look.appId, clone(look));
  }

  async deleteCustomAppLook(appId: string): Promise<CustomAppLook | null> {
    const look = this.customAppLooks.get(appId);
    if (!look) return null;
    this.customAppLooks.delete(appId);
    return clone(look);
  }

  // 11.6 Coupons
  private coupons = new Map<string, Coupon>();
  private couponRedemptions: CouponRedemption[] = [];

  private codeTaken(code: string, exceptId: string | null): boolean {
    for (const coupon of this.coupons.values()) if (coupon.code === code && coupon.id !== exceptId) return true;
    return false;
  }

  async createCoupon(coupon: Coupon): Promise<boolean> {
    if (this.codeTaken(coupon.code, null)) return false;
    this.coupons.set(coupon.id, clone(coupon));
    return true;
  }

  async updateCoupon(id: string, patch: CouponPatch, now: Date): Promise<boolean> {
    const coupon = this.coupons.get(id);
    if (!coupon) return true;
    if (patch.code !== undefined && this.codeTaken(patch.code, id)) return false;
    this.coupons.set(id, clone({ ...coupon, ...patch, updatedAt: now }));
    return true;
  }

  async getCoupon(id: string): Promise<Coupon | null> {
    const coupon = this.coupons.get(id);
    return coupon ? clone(coupon) : null;
  }

  async getCouponByCode(code: string): Promise<Coupon | null> {
    for (const coupon of this.coupons.values()) if (coupon.code === code) return clone(coupon);
    return null;
  }

  async listCoupons(): Promise<Coupon[]> {
    return [...this.coupons.values()].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime()).map(clone);
  }

  async createCouponRedemption(redemption: CouponRedemption): Promise<void> {
    this.couponRedemptions.push(clone(redemption));
  }

  /** 291.11 But the uses whose payment our team deleted: they are free again. */
  private countedRedemptions(): CouponRedemption[] {
    return this.couponRedemptions.filter((r) => !this.planPayments.get(r.paymentId)?.deletedAt);
  }

  async claimCouponRedemption(redemption: CouponRedemption, limits: CouponClaimLimits, payment?: PlanPayment): Promise<boolean> {
    // 70 Counted and saved without awaiting in between: one claim at a time.
    const counted = this.countedRedemptions().filter(
      (r) => r.couponId === redemption.couponId && (r.status === "redeemed" || (r.status === "pending" && r.createdAt.getTime() > limits.pendingSince.getTime())),
    );
    if (limits.maxRedemptions !== null && counted.length >= limits.maxRedemptions) return false;
    if (limits.maxPerClient !== null && counted.filter((r) => r.clientId === redemption.clientId).length >= limits.maxPerClient) return false;
    // 253 One use among an offer's codes, in the same synchronous step.
    if (limits.oneOfCoupons?.length) {
      const group = new Set(limits.oneOfCoupons);
      const held = this.countedRedemptions().some(
        (r) =>
          group.has(r.couponId) &&
          r.clientId === redemption.clientId &&
          (r.status === "redeemed" || (r.status === "pending" && r.createdAt.getTime() > limits.pendingSince.getTime())),
      );
      if (held) return false;
    }
    if (payment) this.planPayments.set(payment.id, clone(payment));
    this.couponRedemptions.push(clone(redemption));
    return true;
  }

  async settleCouponRedemption(paymentId: string, status: "redeemed" | "failed", now: Date): Promise<void> {
    for (const r of this.couponRedemptions) {
      if (r.paymentId === paymentId && r.status === "pending") {
        r.status = status;
        r.redeemedAt = status === "redeemed" ? now : null;
      }
    }
  }

  async listCouponRedemptions(input: { couponId?: string; clientId?: string; deleted?: "with" }): Promise<CouponRedemption[]> {
    return (input.deleted === "with" ? this.couponRedemptions : this.countedRedemptions())
      .filter((r) => (input.couponId === undefined || r.couponId === input.couponId) && (input.clientId === undefined || r.clientId === input.clientId))
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .map(clone);
  }

  // 11.8 Announcements
  private announcements = new Map<string, Announcement>();
  private announcementDismissals = new Map<string, Set<string>>();

  async createAnnouncement(announcement: Announcement): Promise<void> {
    this.announcements.set(announcement.id, clone(announcement));
  }

  async updateAnnouncement(id: string, patch: AnnouncementPatch, now: Date): Promise<void> {
    const announcement = this.announcements.get(id);
    if (announcement) this.announcements.set(id, clone({ ...announcement, ...patch, updatedAt: now }));
  }

  async deleteAnnouncement(id: string): Promise<void> {
    this.announcements.delete(id);
    for (const dismissed of this.announcementDismissals.values()) dismissed.delete(id);
    for (const read of this.updateReads.values()) read.delete(`announcement:${id}`);
  }

  async getAnnouncement(id: string): Promise<Announcement | null> {
    const announcement = this.announcements.get(id);
    return announcement ? clone(announcement) : null;
  }

  async listAnnouncements(): Promise<Announcement[]> {
    return [...this.announcements.values()].sort((a, b) => b.startsAt.getTime() - a.startsAt.getTime()).map(clone);
  }

  async dismissAnnouncement(input: { announcementId: string; clientId: string; now: Date }): Promise<void> {
    if (!this.announcements.has(input.announcementId)) return;
    const dismissed = this.announcementDismissals.get(input.clientId) ?? new Set<string>();
    dismissed.add(input.announcementId);
    this.announcementDismissals.set(input.clientId, dismissed);
  }

  async listDismissedAnnouncementIds(clientId: string): Promise<string[]> {
    return [...(this.announcementDismissals.get(clientId) ?? [])];
  }

  // 57 The dashboard's bell: per user, item → when it was first read.
  private updateReads = new Map<string, Map<string, Date>>();

  async markUpdatesRead(input: { userId: string; items: string[]; now: Date }): Promise<void> {
    if (!input.items.length) return;
    const read = this.updateReads.get(input.userId) ?? new Map<string, Date>();
    for (const item of input.items) if (!read.has(item)) read.set(item, new Date(input.now));
    this.updateReads.set(input.userId, read);
  }

  async listReadUpdates(userId: string, items: string[]): Promise<string[]> {
    const read = this.updateReads.get(userId);
    return read ? [...new Set(items)].filter((item) => read.has(item)) : [];
  }

  // 14.1 We publish for you
  private publishingRequests = new Map<string, PublishingRequest>();
  private publishingEvents: PublishingEvent[] = [];
  private nextPublishingEventId = 1;

  async getPublishingRequest(appId: string): Promise<PublishingRequest | null> {
    const request = this.publishingRequests.get(appId);
    return request ? clone(request) : null;
  }

  async savePublishingRequest(request: PublishingRequest): Promise<void> {
    // Like the foreign keys: only for an existing app of that client.
    const app = this.apps.get(request.appId);
    if (!app || app.clientId !== request.clientId) throw new Error("Unknown app");
    this.publishingRequests.set(request.appId, clone(request));
  }

  async listManagedPublishingRequests(): Promise<PublishingRequest[]> {
    return [...this.publishingRequests.values()]
      .filter((r) => r.mode === "managed" && this.apps.has(r.appId))
      .sort((a, b) => (a.requestedAt?.getTime() ?? 0) - (b.requestedAt?.getTime() ?? 0))
      .map(clone);
  }

  async addPublishingEvent(event: Omit<PublishingEvent, "id">): Promise<PublishingEvent> {
    const saved = { ...event, id: this.nextPublishingEventId++ };
    this.publishingEvents.push(clone(saved));
    return saved;
  }

  async listPublishingEvents(appId: string): Promise<PublishingEvent[]> {
    return this.publishingEvents
      .filter((e) => e.appId === appId)
      .sort((a, b) => b.at.getTime() - a.at.getTime() || b.id - a.id)
      .map(clone);
  }

  // 13 Plans, limits and owner notices
  private ownerNotices = new Map<number, OwnerNotice>();
  private nextOwnerNoticeId = 1;

  async listLicenses(): Promise<License[]> {
    return this.liveLicenses().map(clone);
  }

  async createOwnerNotice(notice: Omit<OwnerNotice, "id">): Promise<OwnerNotice | null> {
    for (const existing of this.ownerNotices.values()) {
      if (existing.appId === notice.appId && existing.dedupeKey === notice.dedupeKey) return null;
    }
    const saved: OwnerNotice = { ...notice, id: this.nextOwnerNoticeId++ };
    this.ownerNotices.set(saved.id, clone(saved));
    return clone(saved);
  }

  async listOwnerNotices(input: { clientId: string; appId?: string; open?: boolean; limit?: number }): Promise<OwnerNotice[]> {
    return [...this.ownerNotices.values()]
      .filter(
        (n) =>
          n.clientId === input.clientId &&
          (input.appId === undefined || n.appId === input.appId) &&
          (!input.open || (n.dismissedAt === null && n.resolvedAt === null)),
      )
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime() || b.id - a.id)
      .slice(0, input.limit ?? 100)
      .map(clone);
  }

  async countOwnerNotices(appId: string, kind: OwnerNoticeKind): Promise<number> {
    return [...this.ownerNotices.values()].filter((n) => n.appId === appId && n.kind === kind).length;
  }

  async updateOwnerNotice(clientId: string, id: number, patch: OwnerNoticePatch): Promise<void> {
    const notice = this.ownerNotices.get(id);
    if (notice && notice.clientId === clientId) this.ownerNotices.set(id, clone({ ...notice, ...patch }));
  }

  async resolveOwnerNotices(appId: string, kinds: OwnerNoticeKind[], now: Date): Promise<void> {
    for (const [id, notice] of this.ownerNotices) {
      if (notice.appId === appId && kinds.includes(notice.kind) && notice.resolvedAt === null) this.ownerNotices.set(id, { ...notice, resolvedAt: now });
    }
  }

  // 46 Links that open the app and crash reports
  private crashIssues = new Map<string, CrashIssue>();
  private crashRuns = new Map<string, { sessions: number; crashed: number }>();

  async listAppLinkTargets(): Promise<AppLinkTarget[]> {
    return [...this.apps.values()]
      .filter((a) => a.androidPackage || a.iosBundleId)
      .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime())
      .map((a) => ({
        id: a.id,
        androidPackage: a.androidPackage,
        iosBundleId: a.iosBundleId,
        playSigningSha256: a.playSigningSha256 ?? null,
        androidUploadSha256: a.androidUploadSha256 ?? null,
        appleTeamId: a.appleTeamId ?? null,
      }));
  }

  async recordCrashReports(appId: string, reports: CrashReportInput[], runs: { day: string; sessions: number; crashed: number }): Promise<void> {
    for (const report of reports) {
      const existing = [...this.crashIssues.values()].find((i) => i.appId === appId && i.fingerprint === report.fingerprint) ?? null;
      const merged = mergeCrash(existing, appId, report);
      this.crashIssues.set(merged.id, clone(merged));
    }
    if (runs.sessions > 0 || runs.crashed > 0) {
      const key = `${appId}:${runs.day}`;
      const day = this.crashRuns.get(key) ?? { sessions: 0, crashed: 0 };
      this.crashRuns.set(key, { sessions: day.sessions + runs.sessions, crashed: day.crashed + runs.crashed });
    }
  }

  async listCrashIssues(input: { appId?: string; status?: CrashIssueStatus; limit: number }): Promise<CrashIssue[]> {
    return [...this.crashIssues.values()]
      .filter((i) => (input.appId === undefined || i.appId === input.appId) && (input.status === undefined || i.status === input.status))
      .sort((a, b) => b.lastSeenAt.getTime() - a.lastSeenAt.getTime() || a.id.localeCompare(b.id))
      .slice(0, input.limit)
      .map(clone);
  }

  async getCrashIssue(id: string): Promise<CrashIssue | null> {
    const issue = this.crashIssues.get(id);
    return issue ? clone(issue) : null;
  }

  async setCrashIssueStatus(id: string, status: CrashIssueStatus, now: Date): Promise<void> {
    const issue = this.crashIssues.get(id);
    if (issue) this.crashIssues.set(id, { ...issue, status, resolvedAt: status === "resolved" ? now : null });
  }

  async crashSessionTotalsByApp(sinceDay: string): Promise<Map<string, { sessions: number; crashed: number }>> {
    const totals = new Map<string, { sessions: number; crashed: number }>();
    for (const [key, day] of this.crashRuns) {
      const [app = "", date = ""] = key.split(":");
      if (date < sinceDay) continue;
      const total = totals.get(app) ?? { sessions: 0, crashed: 0 };
      total.sessions += day.sessions;
      total.crashed += day.crashed;
      totals.set(app, total);
    }
    return totals;
  }

  async crashSessionTotals(appId: string, sinceDay: string): Promise<{ sessions: number; crashed: number }> {
    let sessions = 0;
    let crashed = 0;
    for (const [key, day] of this.crashRuns) {
      const [app, date = ""] = key.split(":");
      if (app === appId && date >= sinceDay) {
        sessions += day.sessions;
        crashed += day.crashed;
      }
    }
    return { sessions, crashed };
  }

  // 16 Demo apps
  async purgeDemoActivity(appId: string | readonly string[], before: Date): Promise<DemoPurgeCounts> {
    if (typeof appId === "string") return this.purgeOneDemo(appId, before);
    // Each app's, added up (from nothing: no app has an empty ID).
    const total = await this.purgeOneDemo("", new Date(0));
    for (const id of new Set(appId)) {
      const counts = await this.purgeOneDemo(id, before);
      for (const key of Object.keys(total) as (keyof DemoPurgeCounts)[]) total[key] += counts[key];
    }
    return total;
  }

  private async purgeOneDemo(appId: string, before: Date): Promise<DemoPurgeCounts> {
    const old = (date: Date) => date.getTime() < before.getTime();
    const counts: DemoPurgeCounts = {
      orders: 0,
      appointments: 0,
      inquiries: 0,
      favorites: 0,
      enrollments: 0,
      progress: 0,
      devices: 0,
      notifications: 0,
      classBookings: 0,
      memberships: 0,
      tickets: 0,
      donations: 0,
      questions: 0,
      reviews: 0,
      shipments: 0,
      foodOrders: 0,
      rides: 0,
      teacherFollows: 0,
      teacherReviews: 0,
      travelBookings: 0,
      showroom: 0,
    };
    // 278 The car showroom demo's: visitors' rentals (its own sample rental stays), test drives, cars offered, inquiries and saved cars.
    for (const [id, rental] of this.showroomRentals) {
      if (rental.appId === appId && !rental.sample && old(rental.createdAt)) {
        this.showroomRentals.delete(id);
        counts.showroom++;
      }
    }
    for (const rows of [this.showroomTestDrives, this.showroomSellRequests, this.showroomInquiries] as Map<number, { appId: string; createdAt: Date }>[]) {
      for (const [id, row] of rows) {
        if (row.appId === appId && old(row.createdAt)) {
          rows.delete(id);
          counts.showroom++;
        }
      }
    }
    for (const [key, saved] of this.showroomSaved) if (saved.appId === appId && old(saved.at)) this.showroomSaved.delete(key);
    // 126 Visitors' travel bookings, saved hotels and alerts (the company's own sample bookings stay).
    for (const [id, booking] of this.travelBookings) {
      if (booking.appId === appId && !booking.sample && old(booking.createdAt)) {
        this.travelBookings.delete(id);
        counts.travelBookings++;
      }
    }
    for (const [key, saved] of this.travelSaved) if (saved.appId === appId && old(saved.at)) this.travelSaved.delete(key);
    for (const [id, alert] of this.travelAlerts) if (alert.appId === appId && old(alert.createdAt)) this.travelAlerts.delete(id);
    // 110.5 Teachers visitors followed and rated.
    for (const [key, follow] of this.teacherFollows) {
      if (follow.appId === appId && old(follow.createdAt)) {
        this.teacherFollows.delete(key);
        counts.teacherFollows++;
      }
    }
    for (const [id, review] of this.teacherReviews) {
      if (review.appId === appId && old(review.createdAt)) {
        this.teacherReviews.delete(id);
        counts.teacherReviews++;
      }
    }
    // Studio's demos: what visitors sent, ordered and rode.
    for (const [id, shipment] of this.shipments) {
      if (shipment.appId === appId && old(shipment.createdAt)) {
        this.shipments.delete(id);
        counts.shipments++;
      }
    }
    for (const [id, order] of this.foodOrders) {
      if (order.appId === appId && old(order.createdAt)) {
        this.foodOrders.delete(id);
        counts.foodOrders++;
      }
    }
    for (const [id, ride] of this.rides) {
      if (ride.appId === appId && old(ride.createdAt)) {
        this.rides.delete(id);
        counts.rides++;
      }
    }
    // 28 Tickets first: a ticket of a deleted order goes with it.
    for (const [id, ticket] of this.tickets) {
      if (ticket.appId === appId && old(ticket.createdAt)) {
        this.tickets.delete(id);
        counts.tickets++;
      }
    }
    // 27 Spots taken more than a day ago are freed; memberships bought then are gone.
    for (const [id, booking] of this.classBookings) {
      if (booking.appId !== appId || !old(booking.updatedAt)) continue;
      const session = this.classSessions.get(booking.sessionId);
      if (session && booking.status === "booked") session.bookedCount = Math.max(0, session.bookedCount - 1);
      this.classBookings.delete(id);
      counts.classBookings++;
    }
    for (const [id, membership] of this.memberships) {
      if (membership.appId === appId && old(membership.createdAt)) {
        this.memberships.delete(id);
        for (const [key, c] of this.memberCheckIns) if (c.membershipId === id) this.memberCheckIns.delete(key);
        counts.memberships++;
      }
    }
    // 63 Visitors' questions and reviews of demo academies.
    for (const [id, question] of this.courseQuestions) {
      if (question.appId === appId && old(question.createdAt)) {
        this.deleteQuestion(id);
        counts.questions++;
      }
    }
    for (const [id, review] of this.courseReviews) {
      if (review.appId === appId && old(review.createdAt)) {
        this.courseReviews.delete(id);
        counts.reviews++;
      }
    }
    // 212 Visitors' product reviews, saved products and back-in-stock requests.
    for (const [id, review] of this.productReviews) {
      if (review.appId === appId && old(review.createdAt)) {
        this.productReviews.delete(id);
        counts.reviews++;
      }
    }
    for (const [key, w] of this.shopWishlist) if (w.appId === appId && old(w.createdAt)) this.shopWishlist.delete(key);
    for (const [key, a] of this.stockAlerts) if (a.appId === appId && old(a.createdAt)) this.stockAlerts.delete(key);
    for (const [id, donation] of this.donations) {
      if (donation.appId === appId && old(donation.createdAt)) {
        this.donations.delete(id);
        counts.donations++;
      }
    }
    for (const [id, order] of this.catalogOrders) {
      if (order.appId === appId && old(order.createdAt)) {
        this.catalogOrders.delete(id);
        counts.orders++;
      }
    }
    for (const [id, appointment] of this.bookingAppointments) {
      if (appointment.appId === appId && old(appointment.createdAt)) {
        this.bookingAppointments.delete(id);
        counts.appointments++;
      }
    }
    for (const [id, inquiry] of this.listingInquiries) {
      if (inquiry.appId !== appId || !old(inquiry.createdAt)) continue;
      this.listingInquiries.delete(id);
      for (const [messageId, message] of this.listingMessages) if (message.inquiryId === id) this.listingMessages.delete(messageId);
      counts.inquiries++;
    }
    // 210 Visitors' custom-order requests.
    for (const [id, request] of this.storeRequests) if (request.appId === appId && old(request.createdAt)) this.storeRequests.delete(id);
    const favorites = this.listingFavorites.length;
    this.listingFavorites = this.listingFavorites.filter((f) => !(f.appId === appId && old(f.createdAt)));
    counts.favorites = favorites - this.listingFavorites.length;
    const enrollments = this.courseEnrollments.length;
    this.courseEnrollments = this.courseEnrollments.filter((e) => !(e.appId === appId && old(e.enrolledAt)));
    counts.enrollments = enrollments - this.courseEnrollments.length;
    for (const [key, progress] of this.lessonProgress) {
      if (progress.appId === appId && old(progress.updatedAt)) {
        this.lessonProgress.delete(key);
        counts.progress++;
      }
    }
    // 90.1 Quiz attempts count with the progress.
    const attempts = this.quizAttempts.length;
    this.quizAttempts = this.quizAttempts.filter((a) => !(a.appId === appId && old(a.startedAt)));
    counts.progress += attempts - this.quizAttempts.length;
    for (const [id, notification] of this.hostedNotifications) {
      if (notification.appId === appId && notification.userId !== null && old(notification.createdAt)) {
        this.hostedNotifications.delete(id);
        counts.notifications++;
      }
    }
    for (const device of [...this.hostedDevices.values()]) {
      if (device.appId === appId && old(device.lastSeenAt)) {
        await this.deleteHostedDevice(appId, device.id);
        counts.devices++;
      }
    }
    return counts;
  }

  // 44 Analytics for app owners

  async insertAnalyticsEvents(events: AnalyticsEventRow[]): Promise<void> {
    for (const event of events) this.analyticsEvents.push({ ...event, at: new Date(event.at) });
  }

  async listAnalyticsEvents(appId: string, day: string): Promise<AnalyticsEventRow[]> {
    return this.analyticsEvents.filter((e) => e.appId === appId && e.day === day).map((e) => ({ ...e, at: new Date(e.at) }));
  }

  async countAppOpens(appId: string, day: string): Promise<number> {
    return this.analyticsEvents.filter((e) => e.appId === appId && e.day === day && e.type === "app_open").length;
  }

  async countAnalyticsActive(appId: string, fromDay: string, toDay: string): Promise<number> {
    return new Set(this.analyticsEvents.filter((e) => e.appId === appId && e.day >= fromDay && e.day <= toDay).map((e) => e.installId)).size;
  }

  async countAnalyticsVersions(appId: string, fromDay: string): Promise<{ version: string; installs: number }[]> {
    const latest = new Map<string, AnalyticsEventRow>();
    for (const e of this.analyticsEvents) {
      if (e.appId !== appId || e.day < fromDay) continue;
      const seen = latest.get(e.installId);
      if (!seen || e.at.getTime() > seen.at.getTime()) latest.set(e.installId, e);
    }
    const counts = new Map<string, number>();
    for (const e of latest.values()) counts.set(e.appVersion, (counts.get(e.appVersion) ?? 0) + 1);
    return [...counts].map(([version, installs]) => ({ version, installs })).sort((a, b) => b.installs - a.installs || a.version.localeCompare(b.version));
  }

  async countAnalyticsReturning(appId: string, cohortDay: string, day: string): Promise<number> {
    const cohort = new Set(
      this.analyticsEvents.filter((e) => e.appId === appId && e.day === cohortDay && e.type === "app_open" && e.firstOpen).map((e) => e.installId),
    );
    return new Set(this.analyticsEvents.filter((e) => e.appId === appId && e.day === day && cohort.has(e.installId)).map((e) => e.installId)).size;
  }

  private analyticsKey(appId: string, day: string, metric: string, key: string): string {
    return JSON.stringify([appId, day, metric, key]);
  }

  async saveAnalyticsDaily(appId: string, day: string, rows: AnalyticsDailyRow[]): Promise<void> {
    for (const row of rows) this.analyticsDaily.set(this.analyticsKey(appId, day, row.metric, row.key), { ...row, appId, day });
  }

  async addAnalyticsDaily(appId: string, day: string, row: AnalyticsDailyRow): Promise<void> {
    const key = this.analyticsKey(appId, day, row.metric, row.key);
    const found = this.analyticsDaily.get(key);
    this.analyticsDaily.set(key, { ...row, appId, day, label: row.label ?? found?.label ?? null, value: (found?.value ?? 0) + row.value });
  }

  async listAnalyticsDaily(appId: string, fromDay: string, toDay: string, metrics?: AnalyticsMetric[]): Promise<AnalyticsDailyRecord[]> {
    return [...this.analyticsDaily.values()]
      .filter((r) => r.appId === appId && r.day >= fromDay && r.day <= toDay && (!metrics || metrics.includes(r.metric)))
      .sort((a, b) => a.day.localeCompare(b.day))
      .map(({ day, metric, key, label, value }) => ({ day, metric, key, label, value }));
  }

  async listAnalyticsEventDays(appId: string, fromDay: string): Promise<string[]> {
    return [...new Set(this.analyticsEvents.filter((e) => e.appId === appId && e.day >= fromDay).map((e) => e.day))].sort();
  }

  async listAnalyticsAppIds(fromDay: string): Promise<string[]> {
    return [...new Set(this.analyticsEvents.filter((e) => e.day >= fromDay).map((e) => e.appId))];
  }

  async purgeAnalyticsEvents(beforeDay: string, limit = Infinity): Promise<number> {
    let deleted = 0;
    this.analyticsEvents = this.analyticsEvents.filter((e) => {
      if (e.day >= beforeDay || deleted >= limit) return true;
      deleted += 1;
      return false;
    });
    return deleted;
  }

  async purgeAnalyticsDaily(appId: string, beforeDay: string, limit: number): Promise<number> {
    let deleted = 0;
    for (const [key, row] of this.analyticsDaily) {
      if (deleted >= limit) break;
      if (row.appId !== appId || row.day >= beforeDay) continue;
      this.analyticsDaily.delete(key);
      deleted += 1;
    }
    return deleted;
  }

  // 49 Signed notices to an app's own API
  private apiWebhooks = new Map<string, ApiWebhook>();

  async createApiWebhook(webhook: ApiWebhook): Promise<void> {
    this.apiWebhooks.set(webhook.id, clone(webhook));
  }

  async getApiWebhook(id: string): Promise<ApiWebhook | null> {
    const found = this.apiWebhooks.get(id);
    return found ? clone(found) : null;
  }

  async listDueApiWebhooks(now: Date, limit: number): Promise<ApiWebhook[]> {
    return [...this.apiWebhooks.values()]
      .filter((w) => w.status === "pending" && w.nextAttemptAt !== null && w.nextAttemptAt.getTime() <= now.getTime())
      .sort((a, b) => a.nextAttemptAt!.getTime() - b.nextAttemptAt!.getTime() || a.createdAt.getTime() - b.createdAt.getTime())
      .slice(0, limit)
      .map(clone);
  }

  async claimApiWebhook(id: string, until: Date, now: Date): Promise<boolean> {
    const found = this.apiWebhooks.get(id);
    if (!found || found.status !== "pending" || found.nextAttemptAt === null || found.nextAttemptAt.getTime() > now.getTime()) return false;
    found.nextAttemptAt = until;
    return true;
  }

  async updateApiWebhook(id: string, patch: ApiWebhookPatch): Promise<void> {
    const found = this.apiWebhooks.get(id);
    if (found) this.apiWebhooks.set(id, clone({ ...found, ...patch }));
  }

  async listApiWebhooks(appId: string, limit: number, events?: ApiWebhookEvent[]): Promise<ApiWebhook[]> {
    return [...this.apiWebhooks.values()]
      .filter((w) => w.appId === appId && (!events || events.includes(w.event)))
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(0, limit)
      .map(clone);
  }

  async purgeApiWebhooks(before: Date): Promise<number> {
    let removed = 0;
    for (const [id, w] of this.apiWebhooks) {
      if (w.createdAt.getTime() < before.getTime()) {
        this.apiWebhooks.delete(id);
        removed++;
      }
    }
    return removed;
  }

  // 51 Videos and pictures hosted by Yallapp
  private mediaFiles = new Map<string, MediaFile>();
  private storagePacks = new Map<string, StoragePack>();

  async createMediaFile(file: MediaFile): Promise<void> {
    this.mediaFiles.set(file.id, clone(file));
  }

  async getMediaFile(appId: string, id: string): Promise<MediaFile | null> {
    const file = this.mediaFiles.get(id);
    return file && file.appId === appId ? clone(file) : null;
  }

  async getMediaFiles(appId: string, ids: readonly string[]): Promise<MediaFile[]> {
    return [...new Set(ids)].flatMap((id) => {
      const file = this.mediaFiles.get(id);
      return file && file.appId === appId ? [clone(file)] : [];
    });
  }

  async getMediaFileById(id: string): Promise<MediaFile | null> {
    const file = this.mediaFiles.get(id);
    return file ? clone(file) : null;
  }

  async listMediaFiles(appId: string, input: { kind?: MediaKind; status?: MediaStatus; limit?: number } = {}): Promise<MediaFile[]> {
    return [...this.mediaFiles.values()]
      .filter((f) => f.appId === appId && (!input.kind || f.kind === input.kind) && (!input.status || f.status === input.status))
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime() || a.id.localeCompare(b.id))
      .slice(0, input.limit ?? 1000)
      .map(clone);
  }

  async updateMediaFile(appId: string, id: string, patch: MediaFilePatch): Promise<void> {
    const file = this.mediaFiles.get(id);
    if (file && file.appId === appId) this.mediaFiles.set(id, { ...file, ...clone(patch) });
  }

  async deleteMediaFile(appId: string, id: string): Promise<void> {
    if (this.mediaFiles.get(id)?.appId !== appId) return;
    this.mediaFiles.delete(id);
    // 77 As the foreign key cascades.
    this.chatUploads.delete(id);
  }

  async mediaUsage(appId: string): Promise<number> {
    let total = 0;
    for (const file of this.mediaFiles.values()) if (file.appId === appId) total += file.sizeBytes;
    // 97.2 Own fonts count too.
    for (const font of this.ownFonts) if (font.appId === appId) total += font.sizeBytes;
    return total;
  }

  async listStaleMediaUploads(before: Date, limit: number): Promise<MediaFile[]> {
    return [...this.mediaFiles.values()]
      .filter((f) => f.status === "uploading" && f.updatedAt.getTime() < before.getTime())
      .sort((a, b) => a.updatedAt.getTime() - b.updatedAt.getTime())
      .slice(0, limit)
      .map(clone);
  }

  async createStoragePack(pack: StoragePack): Promise<void> {
    this.storagePacks.set(pack.id, clone(pack));
  }

  async listStoragePacks(appId: string): Promise<StoragePack[]> {
    return [...this.storagePacks.values()]
      .filter((p) => p.appId === appId)
      .sort((a, b) => b.activeUntil.getTime() - a.activeUntil.getTime() || a.id.localeCompare(b.id))
      .map(clone);
  }

  async updateStoragePack(id: string, patch: StoragePackPatch): Promise<void> {
    const pack = this.storagePacks.get(id);
    if (pack) this.storagePacks.set(id, { ...pack, ...clone(patch) });
  }

  async giveStoragePacks(paymentId: string, packs: PackChange[], now: Date): Promise<boolean> {
    const given = this.givePaymentTime(paymentId, now, () => {
      this.writePacks(packs);
      return true;
    });
    return given === "given";
  }

  async deleteStoragePack(appId: string, id: string): Promise<void> {
    if (this.storagePacks.get(id)?.appId === appId) this.storagePacks.delete(id);
  }

  // 133 Add-ons each app has
  private appAddons = new Map<string, AppAddon>();

  async createAppAddon(addon: AppAddon): Promise<void> {
    this.appAddons.set(addon.id, clone(addon));
  }

  async giveAddonTime(paymentId: string, change: { create: AppAddon } | { read: Pick<AppAddon, "id" | "activeUntil" | "status">; patch: AppAddonPatch }, now: Date): Promise<TimeGiven> {
    return this.givePaymentTime(paymentId, now, () => {
      if ("create" in change) {
        this.appAddons.set(change.create.id, clone(change.create));
        return true;
      }
      const { read } = change;
      const addon = this.appAddons.get(read.id);
      if (!addon || addon.status !== read.status || (addon.activeUntil?.getTime() ?? null) !== (read.activeUntil?.getTime() ?? null)) return false;
      this.appAddons.set(read.id, { ...addon, ...clone(change.patch) });
      return true;
    });
  }

  async getAppAddon(id: string): Promise<AppAddon | null> {
    const addon = this.appAddons.get(id);
    return addon ? clone(addon) : null;
  }

  async listAppAddons(filter: { appId?: string; clientId?: string; addonId?: string; taskStatus?: AddonTaskStatus[]; endingBefore?: Date; limit?: number }): Promise<AppAddon[]> {
    return [...this.appAddons.values()]
      .filter(
        (a) =>
          (filter.appId === undefined || a.appId === filter.appId) &&
          (filter.clientId === undefined || a.clientId === filter.clientId) &&
          (filter.addonId === undefined || a.addonId === filter.addonId) &&
          (filter.taskStatus === undefined || (a.taskStatus !== null && filter.taskStatus.includes(a.taskStatus))) &&
          (filter.endingBefore === undefined || (a.status === "active" && a.activeUntil !== null && a.activeUntil.getTime() < filter.endingBefore.getTime())),
      )
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime() || b.id.localeCompare(a.id))
      .slice(0, filter.limit ?? 200)
      .map(clone);
  }

  async updateAppAddon(id: string, patch: AppAddonPatch): Promise<void> {
    const addon = this.appAddons.get(id);
    if (addon) this.appAddons.set(id, { ...addon, ...clone(patch) });
  }

  // 238 Yalla LMS & theme bought for the account
  private yallaCodes = new Map<string, YallaCode>();
  private yallaEntitlements = new Map<string, YallaEntitlement>();

  async createYallaCode(code: YallaCode): Promise<boolean> {
    for (const c of this.yallaCodes.values()) if (c.clientId === code.clientId || c.codeHash === code.codeHash) return false;
    this.yallaCodes.set(code.id, clone(code));
    return true;
  }

  async getYallaCode(id: string): Promise<YallaCode | null> {
    const code = this.yallaCodes.get(id);
    return code && this.clients.has(code.clientId) ? clone(code) : null;
  }

  async getYallaCodeOfClient(clientId: string): Promise<YallaCode | null> {
    const code = [...this.yallaCodes.values()].find((c) => c.clientId === clientId && this.clients.has(c.clientId));
    return code ? clone(code) : null;
  }

  async getYallaCodeByHash(codeHash: string): Promise<YallaCode | null> {
    const code = [...this.yallaCodes.values()].find((c) => c.codeHash === codeHash && this.clients.has(c.clientId));
    return code ? clone(code) : null;
  }

  async updateYallaCode(id: string, patch: YallaCodePatch, ifSite?: string | null): Promise<boolean> {
    const code = this.yallaCodes.get(id);
    if (!code) return false;
    if (ifSite !== undefined && code.siteUrl !== ifSite) return false;
    this.yallaCodes.set(id, { ...code, ...clone(patch) });
    return true;
  }

  async listYallaCodes(filter: { limit?: number } = {}): Promise<YallaCode[]> {
    return [...this.yallaCodes.values()]
      .filter((c) => this.clients.has(c.clientId))
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime() || b.id.localeCompare(a.id))
      .slice(0, filter.limit ?? 200)
      .map(clone);
  }

  async listYallaEntitlements(filter: { clientId?: string; endingBefore?: Date; limit?: number }): Promise<YallaEntitlement[]> {
    return [...this.yallaEntitlements.values()]
      .filter(
        (e) =>
          this.clients.has(e.clientId) &&
          (filter.clientId === undefined || e.clientId === filter.clientId) &&
          (filter.endingBefore === undefined || (e.renew && e.activeUntil.getTime() < filter.endingBefore.getTime())),
      )
      .sort((a, b) => a.product.localeCompare(b.product) || a.activeUntil.getTime() - b.activeUntil.getTime())
      .slice(0, filter.limit ?? 200)
      .map(clone);
  }

  async saveYallaEntitlement(entitlement: YallaEntitlement): Promise<void> {
    for (const [key, e] of this.yallaEntitlements) if (e.clientId === entitlement.clientId && e.product === entitlement.product) this.yallaEntitlements.delete(key);
    this.yallaEntitlements.set(entitlement.id, clone(entitlement));
  }

  async giveYallaTime(paymentId: string, changes: { read: Pick<YallaEntitlement, "id" | "activeUntil"> | null; next: YallaEntitlement }[], now: Date): Promise<TimeGiven> {
    const rowOf = (e: YallaEntitlement) => [...this.yallaEntitlements.values()].find((had) => had.clientId === e.clientId && had.product === e.product);
    return this.givePaymentTime(paymentId, now, () => {
      for (const { read, next } of changes) {
        const had = rowOf(next);
        if (read ? had?.id !== read.id || had.activeUntil.getTime() !== read.activeUntil.getTime() : had) return false;
      }
      for (const { next } of changes) this.yallaEntitlements.set(next.id, clone(next));
      return true;
    });
  }

  // 251 A code's sites, its downloads and the connect page's grants
  private yallaCodeSites: YallaCodeSite[] = [];
  private yallaDownloads: YallaDownload[] = [];
  private yallaGrants = new Map<string, YallaGrant>();

  async listYallaCodeSites(codeId: string): Promise<YallaCodeSite[]> {
    if (!this.yallaCodes.has(codeId)) return [];
    return this.yallaCodeSites
      .filter((s) => s.codeId === codeId)
      .sort((a, b) => a.boundAt.getTime() - b.boundAt.getTime() || a.siteUrl.localeCompare(b.siteUrl) || a.product.localeCompare(b.product))
      .map(clone);
  }

  // No await between the reads and the write: two binds at once can't both take the last room.
  async bindYallaCodeSite(input: { codeId: string; product: YallaProduct; siteUrl: string; now: Date; maxSites: number; maxProductSites: number }): Promise<YallaSiteBind> {
    const code = this.yallaCodes.get(input.codeId);
    if (!code) return "no_site_room";
    const rows = this.yallaCodeSites.filter((s) => s.codeId === input.codeId);
    if (rows.some((s) => s.product === input.product && s.siteUrl === input.siteUrl)) return "already";
    const sites = new Set(rows.map((s) => s.siteUrl));
    if (!sites.has(input.siteUrl) && sites.size >= input.maxSites) return "no_site_room";
    if (rows.filter((s) => s.product === input.product).length >= input.maxProductSites) return "no_product_room";
    this.yallaCodeSites.push({ codeId: input.codeId, product: input.product, siteUrl: input.siteUrl, boundAt: new Date(input.now) });
    if (code.siteUrl === null) this.yallaCodes.set(code.id, { ...code, siteUrl: input.siteUrl, siteBoundAt: new Date(input.now), updatedAt: new Date(input.now) });
    return "bound";
  }

  async releaseYallaCodeSite(codeId: string, siteUrl: string, input: { releases: Date[] | null; now: Date }): Promise<boolean> {
    const code = this.yallaCodes.get(codeId);
    if (!code || !this.yallaCodeSites.some((s) => s.codeId === codeId && s.siteUrl === siteUrl)) return false;
    this.yallaCodeSites = this.yallaCodeSites.filter((s) => !(s.codeId === codeId && s.siteUrl === siteUrl));
    const next = this.yallaCodeSites.filter((s) => s.codeId === codeId).sort((a, b) => a.boundAt.getTime() - b.boundAt.getTime() || a.siteUrl.localeCompare(b.siteUrl))[0] ?? null;
    this.yallaCodes.set(codeId, {
      ...code,
      siteUrl: next?.siteUrl ?? null,
      siteBoundAt: next ? new Date(next.boundAt) : null,
      ...(input.releases ? { releases: input.releases.map((d) => new Date(d)) } : {}),
      updatedAt: new Date(input.now),
    });
    return true;
  }

  async recordYallaDownload(download: YallaDownload): Promise<void> {
    this.yallaDownloads.push(clone(download));
  }

  async listYallaDownloads(filter: { clientId?: string; limit?: number }): Promise<YallaDownload[]> {
    return this.yallaDownloads
      .filter((d) => this.clients.has(d.clientId) && (filter.clientId === undefined || d.clientId === filter.clientId))
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime() || b.id.localeCompare(a.id))
      .slice(0, filter.limit ?? 50)
      .map(clone);
  }

  async createYallaGrant(grant: YallaGrant): Promise<void> {
    this.yallaGrants.set(grant.id, clone(grant));
  }

  async takeYallaGrant(tokenHash: string, now: Date): Promise<YallaGrant | null> {
    const grant = [...this.yallaGrants.values()].find((g) => g.tokenHash === tokenHash);
    if (!grant || grant.usedAt !== null || grant.expiresAt.getTime() <= now.getTime() || !this.clients.has(grant.clientId)) return null;
    const used = { ...grant, usedAt: new Date(now) };
    this.yallaGrants.set(grant.id, used);
    return clone(used);
  }

  // 252 Contracts
  private contractTemplates = new Map<string, ContractTemplate>();
  private contracts = new Map<string, Contract>();
  private contractVersions = new Map<string, ContractVersion>();
  private contractSignatures = new Map<string, ContractSignature>();
  private contractCodes = new Map<string, ContractCode>();
  private contractEvents: ContractEvent[] = [];

  async listContractTemplates(): Promise<ContractTemplate[]> {
    return [...this.contractTemplates.values()].sort((a, b) => a.family.localeCompare(b.family) || a.lang.localeCompare(b.lang) || b.version - a.version).map(clone);
  }

  async getContractTemplate(id: string): Promise<ContractTemplate | null> {
    const t = this.contractTemplates.get(id);
    return t ? clone(t) : null;
  }

  async createContractTemplate(template: ContractTemplate): Promise<boolean> {
    if ([...this.contractTemplates.values()].some((t) => t.family === template.family && t.lang === template.lang && t.version === template.version)) return false;
    this.contractTemplates.set(template.id, clone(template));
    return true;
  }

  async setContractTemplateReview(id: string, review: ContractTemplateReview): Promise<void> {
    const t = this.contractTemplates.get(id);
    if (t) this.contractTemplates.set(id, { ...t, review });
  }

  async createContract(contract: Contract, version: ContractVersion): Promise<void> {
    if ([...this.contracts.values()].some((c) => c.number === contract.number)) throw new Error("Duplicate contract number.");
    // Like the unique key: one automatic contract per account.
    if (contract.autoClientId && [...this.contracts.values()].some((c) => c.autoClientId === contract.autoClientId)) throw Object.assign(new Error("Duplicate automatic contract."), { code: "ER_DUP_ENTRY" });
    this.contracts.set(contract.id, clone(contract));
    this.contractVersions.set(version.id, clone(version));
  }

  private liveContract(c: Contract): Contract {
    // Like the database's ON DELETE SET NULL.
    return c.clientId !== null && !this.clients.has(c.clientId) ? { ...c, clientId: null } : c;
  }

  async getContract(id: string): Promise<Contract | null> {
    const c = this.contracts.get(id);
    return c ? clone(this.liveContract(c)) : null;
  }

  async getAutoContract(clientId: string): Promise<Contract | null> {
    const c = [...this.contracts.values()].find((x) => x.autoClientId === clientId);
    return c ? clone(this.liveContract(c)) : null;
  }

  async getContractByNumber(number: string): Promise<Contract | null> {
    const c = [...this.contracts.values()].find((x) => x.number === number);
    return c ? clone(this.liveContract(c)) : null;
  }

  async listContracts(filter: ContractFilter): Promise<Contract[]> {
    const email = filter.email?.toLowerCase();
    return [...this.contracts.values()]
      .map((c) => this.liveContract(c))
      .filter((c) => (filter.clientId === undefined || c.clientId === filter.clientId) && (email === undefined || c.recipientEmail.toLowerCase() === email) && (!filter.statuses || filter.statuses.includes(c.status)) && (filter.auto === undefined || (c.autoClientId !== null) === filter.auto))
      .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime() || b.id.localeCompare(a.id))
      .slice(0, filter.limit ?? 500)
      .map(clone);
  }

  async updateContract(id: string, patch: Partial<Pick<Contract, "status" | "currentVersion" | "updatedAt" | "cancelledAt" | "clientId" | "companyName" | "recipientEmail" | "note" | "appShownAt" | "autoClientId">>): Promise<void> {
    const c = this.contracts.get(id);
    if (c) this.contracts.set(id, { ...c, ...clone(patch) });
  }

  async listContractVersions(contractId: string): Promise<ContractVersion[]> {
    return [...this.contractVersions.values()].filter((v) => v.contractId === contractId).sort((a, b) => a.version - b.version).map(clone);
  }

  async getContractVersion(id: string): Promise<ContractVersion | null> {
    const v = this.contractVersions.get(id);
    return v ? clone(v) : null;
  }

  async getContractVersionByToken(tokenHash: string): Promise<ContractVersion | null> {
    const v = [...this.contractVersions.values()].find((x) => x.tokenHash === tokenHash);
    return v ? clone(v) : null;
  }

  async createContractVersion(version: ContractVersion): Promise<boolean> {
    if ([...this.contractVersions.values()].some((v) => v.contractId === version.contractId && v.version === version.version)) return false;
    this.contractVersions.set(version.id, clone(version));
    return true;
  }

  async updateDraftContractVersion(id: string, words: Pick<ContractVersion, "title" | "body" | "fields" | "parties" | "contentHash">): Promise<boolean> {
    const v = this.contractVersions.get(id);
    if (!v || v.status !== "draft") return false;
    this.contractVersions.set(id, { ...v, ...clone(words) });
    return true;
  }

  async moveContractVersion(id: string, from: readonly ContractVersionStatus[], patch: Partial<Pick<ContractVersion, "status" | "tokenHash" | "sentAt" | "openedAt">>): Promise<boolean> {
    const v = this.contractVersions.get(id);
    if (!v || !from.includes(v.status)) return false;
    if (patch.tokenHash && [...this.contractVersions.values()].some((x) => x.id !== id && x.tokenHash === patch.tokenHash)) throw new Error("Duplicate contract link.");
    this.contractVersions.set(id, { ...v, ...clone(patch) });
    return true;
  }

  // No await between the check and the writes: two submits at once can't both sign.
  async signContractVersion(signature: ContractSignature, contractStatus: ContractStatus): Promise<boolean> {
    const v = this.contractVersions.get(signature.versionId);
    if (!v || (v.status !== "sent" && v.status !== "opened") || this.contractSignatures.has(signature.versionId)) return false;
    this.contractVersions.set(v.id, { ...v, status: "signed", signedAt: new Date(signature.signedAt) });
    this.contractSignatures.set(signature.versionId, clone(signature));
    const c = this.contracts.get(v.contractId);
    if (c) this.contracts.set(c.id, { ...c, status: contractStatus, updatedAt: new Date(signature.signedAt), appShownAt: null });
    return true;
  }

  async getContractSignature(versionId: string): Promise<ContractSignature | null> {
    const s = this.contractSignatures.get(versionId);
    return s ? clone(s) : null;
  }

  async listContractSignatures(contractId: string): Promise<ContractSignature[]> {
    return [...this.contractSignatures.values()].filter((s) => s.contractId === contractId).sort((a, b) => a.signedAt.getTime() - b.signedAt.getTime()).map(clone);
  }

  async createContractCode(code: ContractCode): Promise<void> {
    this.contractCodes.set(code.id, clone(code));
  }

  async latestContractCode(versionId: string): Promise<ContractCode | null> {
    const code = [...this.contractCodes.values()].filter((c) => c.versionId === versionId).sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime() || b.id.localeCompare(a.id))[0];
    return code ? clone(code) : null;
  }

  async getContractCode(id: string): Promise<ContractCode | null> {
    const c = this.contractCodes.get(id);
    return c ? clone(c) : null;
  }

  async addContractCodeAttempt(id: string): Promise<number> {
    const c = this.contractCodes.get(id);
    if (!c) return 0;
    this.contractCodes.set(id, { ...c, attempts: c.attempts + 1 });
    return c.attempts + 1;
  }

  async verifyContractCode(id: string, proofHash: string, now: Date): Promise<boolean> {
    const c = this.contractCodes.get(id);
    if (!c || c.verifiedAt || c.usedAt) return false;
    this.contractCodes.set(id, { ...c, verifiedAt: new Date(now), proofHash });
    return true;
  }

  async useContractCode(id: string, now: Date): Promise<boolean> {
    const c = this.contractCodes.get(id);
    if (!c || !c.verifiedAt || c.usedAt) return false;
    this.contractCodes.set(id, { ...c, usedAt: new Date(now) });
    return true;
  }

  async addContractEvent(event: ContractEvent): Promise<void> {
    this.contractEvents.push(clone(event));
  }

  async markContractsAccountDeleted(clientId: string, now: Date): Promise<string[]> {
    const ids: string[] = [];
    for (const c of this.contracts.values()) {
      if (c.clientId !== clientId || c.accountDeletedAt) continue;
      this.contracts.set(c.id, { ...c, accountDeletedAt: new Date(now) });
      ids.push(c.id);
    }
    return ids;
  }

  async deleteContractsOfDeletedAccounts(before: Date): Promise<number> {
    const gone = new Set([...this.contracts.values()].filter((c) => c.accountDeletedAt && c.accountDeletedAt.getTime() < before.getTime()).map((c) => c.id));
    if (!gone.size) return 0;
    const versions = new Set([...this.contractVersions.values()].filter((v) => gone.has(v.contractId)).map((v) => v.id));
    for (const id of gone) this.contracts.delete(id);
    for (const id of versions) {
      this.contractVersions.delete(id);
      this.contractSignatures.delete(id);
    }
    for (const [id, code] of this.contractCodes) if (versions.has(code.versionId)) this.contractCodes.delete(id);
    this.contractEvents = this.contractEvents.filter((e) => !gone.has(e.contractId));
    return gone.size;
  }

  private contractSyncs = new Map<string, ContractSync>();

  async requestContractSync(clientId: string, dueAt: Date, now: Date): Promise<void> {
    if (!this.clients.has(clientId)) return;
    const row = this.contractSyncs.get(clientId);
    if (!row) this.contractSyncs.set(clientId, { clientId, dueAt: new Date(dueAt), attempts: 0, lastError: null, failedAt: null, createdAt: new Date(now), updatedAt: new Date(now) });
    else this.contractSyncs.set(clientId, { ...row, dueAt: new Date(Math.min(row.dueAt.getTime(), dueAt.getTime())), updatedAt: new Date(now) });
  }

  async listDueContractSyncs(now: Date, limit: number): Promise<ContractSync[]> {
    return [...this.contractSyncs.values()]
      .filter((s) => this.clients.has(s.clientId) && s.dueAt.getTime() <= now.getTime())
      .sort((a, b) => a.dueAt.getTime() - b.dueAt.getTime() || a.clientId.localeCompare(b.clientId))
      .slice(0, limit)
      .map(clone);
  }

  async listContractSyncs(): Promise<ContractSync[]> {
    return [...this.contractSyncs.values()].filter((s) => this.clients.has(s.clientId)).sort((a, b) => a.dueAt.getTime() - b.dueAt.getTime()).map(clone);
  }

  async getContractSync(clientId: string): Promise<ContractSync | null> {
    const s = this.contractSyncs.get(clientId);
    return s && this.clients.has(clientId) ? clone(s) : null;
  }

  async deleteContractSync(clientId: string): Promise<void> {
    this.contractSyncs.delete(clientId);
  }

  async failContractSync(clientId: string, error: string, nextDue: Date, now: Date): Promise<void> {
    const s = this.contractSyncs.get(clientId);
    if (s) this.contractSyncs.set(clientId, { ...s, attempts: s.attempts + 1, lastError: error.slice(0, 500), failedAt: new Date(now), dueAt: new Date(nextDue), updatedAt: new Date(now) });
  }

  async listContractEvents(contractId: string): Promise<ContractEvent[]> {
    return this.contractEvents.filter((e) => e.contractId === contractId).sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime()).map(clone);
  }

  async listEndedStoragePacks(now: Date, limit: number): Promise<StoragePack[]> {
    return [...this.storagePacks.values()]
      .filter((p) => p.activeUntil.getTime() < now.getTime() && p.endedNoticeAt === null)
      .sort((a, b) => a.activeUntil.getTime() - b.activeUntil.getTime())
      .slice(0, limit)
      .map(clone);
  }

  // 58 Yallapp Business: devices signed in with the dashboard's account
  private ownerDevices = new Map<string, OwnerDevice>();

  async createOwnerDevice(device: OwnerDevice): Promise<void> {
    this.ownerDevices.set(device.id, clone(device));
  }

  async getOwnerDevice(id: string): Promise<OwnerDevice | null> {
    const device = this.ownerDevices.get(id);
    return device ? clone(device) : null;
  }

  async getOwnerSession(by: { id: string } | { refreshHash: string }): Promise<OwnerSessionRow | null> {
    const device = "id" in by ? await this.getOwnerDevice(by.id) : await this.findOwnerDeviceByRefresh(by.refreshHash);
    const user = device ? await this.getUserById(device.userId) : null;
    return device && user ? { device, user, own: await this.getClientByUserId(user.id) } : null;
  }

  async findOwnerDeviceByRefresh(refreshHash: string): Promise<OwnerDevice | null> {
    for (const device of this.ownerDevices.values()) if (device.refreshHash === refreshHash) return clone(device);
    return null;
  }

  async rotateOwnerRefresh(id: string, oldHash: string, next: { refreshHash: string; refreshExpiresAt: Date; lastSeenAt: Date }): Promise<boolean> {
    const device = this.ownerDevices.get(id);
    if (!device || device.refreshHash !== oldHash) return false;
    Object.assign(device, clone(next));
    return true;
  }

  async updateOwnerDevice(id: string, patch: OwnerDevicePatch): Promise<void> {
    const device = this.ownerDevices.get(id);
    if (device) Object.assign(device, clone(patch));
  }

  async listOwnerDevices(userId: string): Promise<OwnerDevice[]> {
    return [...this.ownerDevices.values()]
      .filter((d) => d.userId === userId)
      .sort((a, b) => b.lastSeenAt.getTime() - a.lastSeenAt.getTime())
      .map(clone);
  }

  async deleteOwnerDevice(userId: string, id: string): Promise<boolean> {
    const device = this.ownerDevices.get(id);
    if (!device || device.userId !== userId) return false;
    return this.ownerDevices.delete(id);
  }

  async deleteOwnerDevices(userId: string): Promise<number> {
    let count = 0;
    for (const [id, device] of this.ownerDevices) if (device.userId === userId && this.ownerDevices.delete(id)) count += 1;
    return count;
  }

  async clearOwnerPushToken(token: string, exceptId: string | null): Promise<void> {
    for (const device of this.ownerDevices.values()) if (device.pushToken === token && device.id !== exceptId) device.pushToken = null;
  }

  async purgeOwnerDevices(now: Date): Promise<number> {
    let count = 0;
    for (const [id, device] of this.ownerDevices) if (device.refreshExpiresAt.getTime() <= now.getTime() && this.ownerDevices.delete(id)) count += 1;
    return count;
  }

  async deleteOwnerDevicesOfClient(userId: string, clientId: string): Promise<number> {
    let count = 0;
    for (const [id, device] of this.ownerDevices) if (device.userId === userId && device.clientId === clientId && this.ownerDevices.delete(id)) count += 1;
    return count;
  }

  async listOwnerDevicesOfClient(clientId: string): Promise<OwnerDevice[]> {
    return [...this.ownerDevices.values()].filter((d) => d.clientId === clientId).map(clone);
  }

  async listPhoneSounds(now: Date): Promise<{ clientId: string; sounds: OwnerPushSounds }[]> {
    return [...this.ownerDevices.values()].flatMap((d) => {
      const sounds = d.pushSounds;
      if (!sounds || !d.pushToken || d.refreshExpiresAt.getTime() <= now.getTime()) return [];
      const accounts = [...[...this.clients.values()].filter((c) => c.userId === d.userId).map((c) => c.id), ...this.teamMembers.filter((m) => m.userId === d.userId).map((m) => m.clientId)];
      return accounts.map((clientId) => ({ clientId, sounds: clone(sounds) }));
    });
  }

  // 104.8.2 Yallapp Courier: its accounts, devices and sign-in codes
  private courierAccounts = new Map<string, CourierAccount>();
  private courierDevices = new Map<string, CourierDevice>();
  private courierChallenges = new Map<string, CourierChallenge>();

  async getCourierAccount(id: string): Promise<CourierAccount | null> {
    const account = this.courierAccounts.get(id);
    return account ? clone(account) : null;
  }

  async findCourierAccount(who: { phone: string | null; email: string | null }): Promise<CourierAccount | null> {
    const found = [...this.courierAccounts.values()].find((a) => (who.phone ? a.phone === who.phone : who.email !== null && a.email === who.email.toLowerCase()));
    return found ? clone(found) : null;
  }

  async createCourierAccount(account: CourierAccount): Promise<CourierAccount> {
    const taken = [...this.courierAccounts.values()].find((a) => (account.phone !== null && a.phone === account.phone) || (account.email !== null && a.email === account.email));
    if (taken) return clone(taken);
    this.courierAccounts.set(account.id, clone(account));
    return clone(account);
  }

  async updateCourierAccount(id: string, patch: Partial<Pick<CourierAccount, "lastSignInAt">>): Promise<void> {
    const account = this.courierAccounts.get(id);
    if (account) Object.assign(account, clone(patch));
  }

  async deleteCourierAccount(id: string): Promise<void> {
    for (const device of await this.listCourierDevices(id)) await this.deleteCourierDevice(device.id);
    this.courierAccounts.delete(id);
  }

  async createCourierDevice(device: CourierDevice): Promise<void> {
    this.courierDevices.set(device.id, clone(device));
  }

  async getCourierDevice(id: string): Promise<CourierDevice | null> {
    const device = this.courierDevices.get(id);
    return device ? clone(device) : null;
  }

  async findCourierDeviceByRefresh(refreshHash: string): Promise<CourierDevice | null> {
    for (const device of this.courierDevices.values()) if (device.refreshHash === refreshHash) return clone(device);
    return null;
  }

  async rotateCourierRefresh(id: string, oldHash: string, next: { refreshHash: string; refreshExpiresAt: Date; lastSeenAt: Date }): Promise<boolean> {
    const device = this.courierDevices.get(id);
    if (!device || device.refreshHash !== oldHash) return false;
    Object.assign(device, clone(next));
    return true;
  }

  async updateCourierDevice(id: string, patch: CourierDevicePatch): Promise<void> {
    const device = this.courierDevices.get(id);
    if (device) Object.assign(device, clone(patch));
  }

  async listCourierDevices(accountId: string): Promise<CourierDevice[]> {
    return [...this.courierDevices.values()]
      .filter((d) => d.accountId === accountId)
      .sort((a, b) => b.lastSeenAt.getTime() - a.lastSeenAt.getTime())
      .map(clone);
  }

  async deleteCourierDevice(id: string): Promise<void> {
    if (!this.courierDevices.delete(id)) return;
    // As the database's cascade: the company sessions it opened end with it.
    for (const device of [...this.hostedDevices.values()]) if (device.courierDeviceId === id) await this.deleteHostedDevice(device.appId, device.id);
  }

  async clearCourierPushToken(token: string, exceptId: string | null): Promise<void> {
    for (const device of this.courierDevices.values()) if (device.pushToken === token && device.id !== exceptId) device.pushToken = null;
  }

  async listHostedDevicesOfCourierDevice(courierDeviceId: string): Promise<HostedDevice[]> {
    return [...this.hostedDevices.values()].filter((d) => d.courierDeviceId === courierDeviceId).map(clone);
  }

  async createCourierChallenge(challenge: CourierChallenge): Promise<void> {
    this.courierChallenges.set(challenge.tokenHash, clone(challenge));
  }

  async getCourierChallenge(tokenHash: string): Promise<CourierChallenge | null> {
    const challenge = this.courierChallenges.get(tokenHash);
    return challenge ? clone(challenge) : null;
  }

  async addCourierChallengeAttempt(tokenHash: string): Promise<number> {
    const challenge = this.courierChallenges.get(tokenHash);
    if (!challenge) return Number.MAX_SAFE_INTEGER;
    challenge.attempts += 1;
    return challenge.attempts;
  }

  async deleteCourierChallenge(tokenHash: string): Promise<void> {
    this.courierChallenges.delete(tokenHash);
  }

  async purgeCourierChallenges(now: Date): Promise<void> {
    for (const [hash, challenge] of this.courierChallenges) if (challenge.expiresAt <= now) this.courierChallenges.delete(hash);
  }

  // 60 Team members for clients

  private teamMembers: TeamMember[] = [];
  private teamInvitations = new Map<string, TeamInvitation>();
  private teamActivity: TeamActivity[] = [];
  private nextTeamActivityId = 1;

  async listTeamMembers(clientId: string): Promise<TeamMemberRow[]> {
    const rows: TeamMemberRow[] = [];
    for (const member of this.teamMembers.filter((m) => m.clientId === clientId).sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime())) {
      const user = await this.getUserById(member.userId);
      if (user) rows.push({ member: clone(member), user });
    }
    return rows;
  }

  async getTeamMember(clientId: string, userId: string): Promise<TeamMember | null> {
    const member = this.teamMembers.find((m) => m.clientId === clientId && m.userId === userId);
    return member ? clone(member) : null;
  }

  async listMembershipsOfUser(userId: string): Promise<TeamMember[]> {
    return this.teamMembers
      .filter((m) => m.userId === userId)
      .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime())
      .map(clone);
  }

  async listTeamsOfUser(userId: string): Promise<{ member: TeamMember; client: Client; owner: User }[]> {
    const rows: { member: TeamMember; client: Client; owner: User }[] = [];
    for (const member of await this.listMembershipsOfUser(userId)) {
      const client = await this.getClientById(member.clientId);
      const owner = client ? await this.getUserById(client.userId) : null;
      if (client && owner) rows.push({ member, client, owner });
    }
    return rows;
  }

  async saveTeamMember(member: TeamMember): Promise<void> {
    const index = this.teamMembers.findIndex((m) => m.clientId === member.clientId && m.userId === member.userId);
    if (index >= 0) this.teamMembers[index] = clone(member);
    else this.teamMembers.push(clone(member));
  }

  async deleteTeamMember(clientId: string, userId: string): Promise<boolean> {
    const before = this.teamMembers.length;
    this.teamMembers = this.teamMembers.filter((m) => !(m.clientId === clientId && m.userId === userId));
    return this.teamMembers.length < before;
  }

  async createTeamInvitation(invitation: TeamInvitation): Promise<void> {
    this.teamInvitations.set(invitation.id, clone(invitation));
  }

  async getTeamInvitation(clientId: string, id: string): Promise<TeamInvitation | null> {
    const invitation = this.teamInvitations.get(id);
    return invitation && invitation.clientId === clientId ? clone(invitation) : null;
  }

  async getTeamInvitationByToken(tokenHash: string): Promise<TeamInvitation | null> {
    for (const invitation of this.teamInvitations.values()) if (invitation.tokenHash === tokenHash) return clone(invitation);
    return null;
  }

  async listOpenTeamInvitations(clientId: string): Promise<TeamInvitation[]> {
    return [...this.teamInvitations.values()]
      .filter((i) => i.clientId === clientId && !i.acceptedAt && !i.cancelledAt)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .map(clone);
  }

  async updateTeamInvitation(clientId: string, id: string, patch: TeamInvitationPatch): Promise<void> {
    const invitation = this.teamInvitations.get(id);
    if (invitation && invitation.clientId === clientId) Object.assign(invitation, clone(patch));
  }

  async acceptTeamInvitation(id: string, tokenHash: string, now: Date): Promise<boolean> {
    const invitation = this.teamInvitations.get(id);
    if (!invitation || invitation.tokenHash !== tokenHash || invitation.acceptedAt || invitation.cancelledAt || invitation.expiresAt.getTime() <= now.getTime()) return false;
    invitation.acceptedAt = now;
    return true;
  }

  async addTeamActivity(entry: Omit<TeamActivity, "id">): Promise<void> {
    this.teamActivity.push({ ...clone(entry), id: this.nextTeamActivityId++ });
  }

  async listTeamActivity(clientId: string, input: { limit: number; offset?: number; actorId?: string }): Promise<{ items: TeamActivity[]; total: number }> {
    const all = this.teamActivity
      .filter((a) => a.clientId === clientId && (!input.actorId || a.actorId === input.actorId))
      .sort((a, b) => b.at.getTime() - a.at.getTime() || b.id - a.id);
    const offset = input.offset ?? 0;
    return { items: all.slice(offset, offset + input.limit).map(clone), total: all.length };
  }
  // 61 Today's numbers counted from every row, as the database's aggregates

  async sumPaidCatalogOrders(appId: string, from: Date, to: Date): Promise<PaidTotals> {
    // 175 A cancelled order is no sale.
    const paid = new Set(["processing", "completed", "refunded"]);
    return paidTotals(
      [...this.catalogOrders.values()]
        .filter((o) => o.appId === appId && paid.has(o.status) && within(o.paidAt, from, to))
        .map((o) => ({ currency: o.currency, cents: o.totalCents - (o.refundedCents ?? 0) })),
    );
  }

  async sumPaidDonations(appId: string, from: Date, to: Date): Promise<PaidTotals> {
    return paidTotals(
      [...this.donations.values()]
        .filter((d) => d.appId === appId && (d.status === "paid" || d.status === "refunded") && within(d.paidAt, from, to))
        .map((d) => ({ currency: d.currency, cents: d.amountCents - (d.refundedCents ?? 0) })),
    );
  }

  async countHostedUsersCreated(appId: string, from: Date, to: Date): Promise<number> {
    return [...this.hostedUsers.values()].filter((u) => u.appId === appId && within(u.createdAt, from, to)).length;
  }

  async sumRefunds(appId: string, from: Date, to: Date): Promise<PaidTotals> {
    return paidTotals([...this.refunds.values()].filter((r) => r.appId === appId && within(r.createdAt, from, to)).map((r) => ({ currency: r.currency, cents: r.amountCents })));
  }

  async countEnrollmentsInWindow(appId: string, from: Date, to: Date): Promise<{ total: number; paid: number }> {
    const rows = this.courseEnrollments.filter((e) => e.appId === appId && within(e.enrolledAt, from, to));
    return { total: rows.length, paid: rows.filter((e) => e.source === "paid").length };
  }

  async countAppointmentsMade(appId: string, from: Date, to: Date): Promise<number> {
    return [...this.bookingAppointments.values()].filter((a) => a.appId === appId && within(a.createdAt, from, to)).length;
  }

  async countTicketsInWindow(appId: string, from: Date, to: Date): Promise<{ issued: number; checkedIn: number }> {
    const tickets = [...this.tickets.values()].filter((t) => t.appId === appId);
    return {
      issued: tickets.filter((t) => (t.status === "valid" || t.status === "used") && within(t.createdAt, from, to)).length,
      checkedIn: tickets.filter((t) => within(t.usedAt, from, to)).length,
    };
  }

  // 61 Notifications sent later

  private scheduledNotifications = new Map<number, ScheduledNotification>();
  private nextScheduledId = 1;

  async createScheduledNotification(input: Omit<ScheduledNotification, "id">): Promise<ScheduledNotification> {
    const row: ScheduledNotification = { ...clone(input), id: this.nextScheduledId++ };
    this.scheduledNotifications.set(row.id, clone(row));
    return row;
  }

  async getScheduledNotification(appId: string, id: number): Promise<ScheduledNotification | null> {
    const row = this.scheduledNotifications.get(id);
    return row && row.appId === appId ? clone(row) : null;
  }

  async listScheduledNotifications(appId: string, statuses: ScheduledNotificationStatus[]): Promise<ScheduledNotification[]> {
    return [...this.scheduledNotifications.values()]
      .filter((n) => n.appId === appId && statuses.includes(n.status))
      .sort((a, b) => a.sendAt.getTime() - b.sendAt.getTime() || a.id - b.id)
      .map(clone);
  }

  async listDueScheduledNotifications(now: Date, limit: number): Promise<ScheduledNotification[]> {
    return [...this.scheduledNotifications.values()]
      .filter((n) => n.status === "scheduled" && n.sendAt.getTime() <= now.getTime())
      .sort((a, b) => a.sendAt.getTime() - b.sendAt.getTime() || a.id - b.id)
      .slice(0, limit)
      .map(clone);
  }

  async listStaleScheduledNotifications(before: Date): Promise<ScheduledNotification[]> {
    return [...this.scheduledNotifications.values()].filter((n) => n.status === "sending" && n.claimedAt !== null && n.claimedAt.getTime() < before.getTime()).map(clone);
  }

  async updateScheduledNotification(appId: string, id: number, expect: ScheduledNotificationStatus, patch: ScheduledNotificationPatch): Promise<boolean> {
    const row = this.scheduledNotifications.get(id);
    if (!row || row.appId !== appId || row.status !== expect) return false;
    this.scheduledNotifications.set(id, clone({ ...row, ...patch }));
    return true;
  }

  // 85.3 Automatic notifications

  private autoNotices = new Set<string>();
  private hostedCarts = new Map<string, HostedCart>();

  async claimAutoNotice(input: { appId: string; kind: string; ref: string; userId: number; now: Date }): Promise<boolean> {
    const key = JSON.stringify([input.appId, input.kind, input.ref, input.userId]);
    if (this.autoNotices.has(key)) return false;
    this.autoNotices.add(key);
    return true;
  }

  async saveHostedCart(appId: string, userId: number, items: number, now: Date): Promise<void> {
    const key = `${appId}:${userId}`;
    const found = this.hostedCarts.get(key);
    this.hostedCarts.set(key, { appId, userId, items, updatedAt: new Date(now), remindedAt: found?.remindedAt ?? null });
  }

  async listLeftHostedCarts(after: Date, before: Date, limit: number): Promise<HostedCart[]> {
    return [...this.hostedCarts.values()]
      .filter((c) => c.items > 0 && c.updatedAt >= after && c.updatedAt < before && (c.remindedAt === null || c.remindedAt < c.updatedAt))
      .sort((a, b) => a.updatedAt.getTime() - b.updatedAt.getTime())
      .slice(0, limit)
      .map(clone);
  }

  async markHostedCartReminded(appId: string, userId: number, seenAt: Date, now: Date): Promise<boolean> {
    const cart = this.hostedCarts.get(`${appId}:${userId}`);
    if (!cart || cart.updatedAt.getTime() !== seenAt.getTime()) return false;
    this.hostedCarts.set(`${appId}:${userId}`, { ...cart, remindedAt: new Date(now) });
    return true;
  }

  // 91.2 Order watches

  private orderWatches = new Map<string, HostedOrderWatch>();

  async watchHostedOrders(appId: string, userId: number, until: Date): Promise<void> {
    const key = `${appId}:${userId}`;
    const found = this.orderWatches.get(key);
    if (found) {
      if (until > found.until) found.until = new Date(until);
      return;
    }
    this.orderWatches.set(key, { appId, userId, orders: {}, checkedAt: null, until: new Date(until) });
  }

  async listDueOrderWatches(checkedBefore: Date, now: Date, limit: number): Promise<HostedOrderWatch[]> {
    return [...this.orderWatches.values()]
      .filter((w) => w.until > now && (w.checkedAt === null || w.checkedAt < checkedBefore))
      .sort((a, b) => (a.checkedAt?.getTime() ?? 0) - (b.checkedAt?.getTime() ?? 0))
      .slice(0, limit)
      .map(clone);
  }

  async saveOrderWatch(appId: string, userId: number, orders: Record<string, string>, checkedAt: Date): Promise<void> {
    const found = this.orderWatches.get(`${appId}:${userId}`);
    if (found) Object.assign(found, { orders: { ...orders }, checkedAt: new Date(checkedAt) });
  }

  async deleteEndedOrderWatches(now: Date): Promise<number> {
    let n = 0;
    for (const [key, w] of this.orderWatches) {
      if (w.until <= now) {
        this.orderWatches.delete(key);
        n++;
      }
    }
    return n;
  }

  // 91.4 Loyalty points

  private loyaltyBalances = new Map<string, number>();
  private loyaltyEntries: LoyaltyEntry[] = [];

  async getLoyaltyBalance(appId: string, userId: number): Promise<number> {
    return this.loyaltyBalances.get(`${appId}:${userId}`) ?? 0;
  }

  async changeLoyaltyPoints(input: { appId: string; userId: number; orderId: number | null; points: number; reason: LoyaltyReason; now: Date }): Promise<number> {
    const key = `${input.appId}:${input.userId}`;
    const balance = this.loyaltyBalances.get(key) ?? 0;
    const change = Math.max(input.points, -balance);
    if (change === 0) return 0;
    this.loyaltyBalances.set(key, balance + change);
    this.loyaltyEntries.push({ id: this.loyaltyEntries.length + 1, appId: input.appId, userId: input.userId, orderId: input.orderId, points: change, reason: input.reason, createdAt: new Date(input.now) });
    return change;
  }

  async listLoyaltyEntries(appId: string, userId: number, limit: number): Promise<LoyaltyEntry[]> {
    return this.loyaltyEntries
      .filter((e) => e.appId === appId && e.userId === userId)
      .sort((a, b) => b.id - a.id)
      .slice(0, limit)
      .map(clone);
  }

  // 85.2 Notification campaigns

  private notificationCampaigns = new Map<number, NotificationCampaign>();
  private nextNotificationCampaignId = 1;
  private campaignSends: CampaignSend[] = [];
  private nextCampaignSendId = 1;

  async createNotificationCampaign(input: Omit<NotificationCampaign, "id">): Promise<NotificationCampaign> {
    const row: NotificationCampaign = { ...clone(input), id: this.nextNotificationCampaignId++ };
    this.notificationCampaigns.set(row.id, clone(row));
    return row;
  }

  async getNotificationCampaign(appId: string, id: number): Promise<NotificationCampaign | null> {
    const row = this.notificationCampaigns.get(id);
    return row && row.appId === appId ? clone(row) : null;
  }

  async listNotificationCampaigns(appId: string, limit: number): Promise<NotificationCampaign[]> {
    return [...this.notificationCampaigns.values()]
      .filter((c) => c.appId === appId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime() || b.id - a.id)
      .slice(0, limit)
      .map(clone);
  }

  async updateNotificationCampaign(appId: string, id: number, expect: NotificationCampaignStatus | null, patch: NotificationCampaignPatch): Promise<boolean> {
    const row = this.notificationCampaigns.get(id);
    if (!row || row.appId !== appId || (expect !== null && row.status !== expect)) return false;
    this.notificationCampaigns.set(id, clone({ ...row, ...patch }));
    return true;
  }

  async deleteNotificationCampaign(appId: string, id: number): Promise<boolean> {
    const row = this.notificationCampaigns.get(id);
    if (!row || row.appId !== appId) return false;
    this.notificationCampaigns.delete(id);
    this.campaignSends = this.campaignSends.filter((s) => s.campaignId !== id);
    return true;
  }

  async listDueNotificationCampaigns(now: Date, limit: number): Promise<NotificationCampaign[]> {
    return [...this.notificationCampaigns.values()]
      .filter((c) => c.status === "scheduled" && c.sendAt !== null && c.sendAt.getTime() <= now.getTime())
      .sort((a, b) => a.sendAt!.getTime() - b.sendAt!.getTime() || a.id - b.id)
      .slice(0, limit)
      .map(clone);
  }

  async listStaleNotificationCampaigns(before: Date): Promise<NotificationCampaign[]> {
    return [...this.notificationCampaigns.values()].filter((c) => c.status === "sending" && c.claimedAt !== null && c.claimedAt.getTime() < before.getTime()).map(clone);
  }

  async createCampaignSend(input: Omit<CampaignSend, "id">): Promise<CampaignSend> {
    const row: CampaignSend = { ...clone(input), id: this.nextCampaignSendId++ };
    this.campaignSends.push(clone(row));
    return row;
  }

  async updateCampaignSend(appId: string, id: number, patch: Partial<Pick<CampaignSend, "notificationId" | "recipients" | "reportedAt">>): Promise<void> {
    const row = this.campaignSends.find((s) => s.appId === appId && s.id === id);
    if (row) Object.assign(row, clone(patch));
  }

  async deleteCampaignSend(appId: string, id: number): Promise<void> {
    this.campaignSends = this.campaignSends.filter((s) => !(s.appId === appId && s.id === id));
  }

  async reportCampaignSend(appId: string, id: number, numbers: { pushed: number; failed: number }, now: Date): Promise<CampaignSend | null> {
    const row = this.campaignSends.find((s) => s.appId === appId && s.id === id);
    if (!row || row.reportedAt !== null) return null;
    Object.assign(row, { ...numbers, reportedAt: new Date(now) });
    return clone(row);
  }

  async listCampaignSends(appId: string, campaignIds: number[]): Promise<CampaignSend[]> {
    return this.campaignSends
      .filter((s) => s.appId === appId && campaignIds.includes(s.campaignId))
      .sort((a, b) => b.sentAt.getTime() - a.sentAt.getTime() || b.id - a.id)
      .map(clone);
  }

  // 61 Announcements pushed when they start

  async claimAnnouncementPush(id: string, now: Date): Promise<boolean> {
    const announcement = this.announcements.get(id);
    if (!announcement || announcement.pushedAt) return false;
    this.announcements.set(id, clone({ ...announcement, pushedAt: now }));
    return true;
  }

  // 66 Requests to delete a Yallapp account

  private accountDeletions = new Map<string, AccountDeletionRequest>();

  async createAccountDeletionRequest(request: AccountDeletionRequest): Promise<boolean> {
    if (request.status === "pending" && (await this.getOpenAccountDeletionRequest(request.clientId))) return false;
    this.accountDeletions.set(request.id, clone(request));
    return true;
  }

  async getAccountDeletionRequest(id: string): Promise<AccountDeletionRequest | null> {
    const request = this.accountDeletions.get(id);
    return request ? clone(request) : null;
  }

  async getOpenAccountDeletionRequest(clientId: string): Promise<AccountDeletionRequest | null> {
    for (const request of this.accountDeletions.values()) if (request.clientId === clientId && request.status === "pending") return clone(request);
    return null;
  }

  async listAccountDeletionRequests(statuses: AccountDeletionStatus[], limit: number): Promise<AccountDeletionRequest[]> {
    return [...this.accountDeletions.values()]
      .filter((r) => !statuses.length || statuses.includes(r.status))
      .sort((a, b) => b.requestedAt.getTime() - a.requestedAt.getTime() || b.id.localeCompare(a.id))
      .slice(0, limit)
      .map(clone);
  }

  async closeAccountDeletionRequest(id: string, close: AccountDeletionClose): Promise<boolean> {
    const request = this.accountDeletions.get(id);
    if (!request || request.status !== "pending") return false;
    this.accountDeletions.set(id, clone({ ...request, ...close }));
    return true;
  }

  // 316 Requests for an app's upload key or iPhone file

  private fileRequests = new Map<string, FileRequest>();

  private newestFileRequests(match: (request: FileRequest) => boolean, limit: number): FileRequest[] {
    return [...this.fileRequests.values()]
      .filter(match)
      .sort((a, b) => b.askedAt.getTime() - a.askedAt.getTime() || b.id.localeCompare(a.id))
      .slice(0, limit)
      .map(clone);
  }

  async createFileRequest(request: FileRequest): Promise<boolean> {
    for (const r of this.fileRequests.values()) {
      if (r.status === "pending" && r.appId === request.appId && r.variant === request.variant && r.kind === request.kind) return false;
    }
    this.fileRequests.set(request.id, clone(request));
    return true;
  }

  async getFileRequest(id: string): Promise<FileRequest | null> {
    const request = this.fileRequests.get(id);
    return request ? clone(request) : null;
  }

  async listAppFileRequests(appId: string, limit: number): Promise<FileRequest[]> {
    return this.newestFileRequests((r) => r.appId === appId, limit);
  }

  async listFileRequests(statuses: FileRequestStatus[], limit: number): Promise<FileRequest[]> {
    return this.newestFileRequests((r) => !statuses.length || statuses.includes(r.status), limit);
  }

  async countFileRequests(status: FileRequestStatus): Promise<number> {
    return [...this.fileRequests.values()].filter((r) => r.status === status).length;
  }

  async answerFileRequest(id: string, answer: FileRequestAnswer): Promise<boolean> {
    const request = this.fileRequests.get(id);
    if (!request || request.status !== "pending") return false;
    this.fileRequests.set(id, clone({ ...request, ...answer }));
    return true;
  }

  async countFileRequestDownload(id: string, at: Date): Promise<void> {
    const request = this.fileRequests.get(id);
    if (request) this.fileRequests.set(id, { ...request, downloadedAt: at, downloads: request.downloads + 1 });
  }

  // 70 Sessions kept on the server, and two-step sign-in
  private userSessions = new Map<string, UserSession>();
  private twoFactor = new Map<string, UserTwoFactor>();
  /** By user: code hash → when it was used (null: unused). */
  private recoveryCodes = new Map<string, Map<string, Date | null>>();

  async createUserSession(session: UserSession): Promise<void> {
    this.userSessions.set(session.idHash, clone(session));
  }

  async getUserSession(idHash: string): Promise<UserSession | null> {
    const session = this.userSessions.get(idHash);
    return session ? clone(session) : null;
  }

  async deleteUserSession(idHash: string): Promise<void> {
    this.userSessions.delete(idHash);
  }

  async deleteUserSessions(userId: string): Promise<number> {
    let count = 0;
    for (const [key, session] of this.userSessions) if (session.userId === userId && this.userSessions.delete(key)) count += 1;
    return count;
  }

  async deleteExpiredUserSessions(now: Date): Promise<number> {
    let count = 0;
    for (const [key, session] of this.userSessions) if (session.expiresAt.getTime() <= now.getTime() && this.userSessions.delete(key)) count += 1;
    return count;
  }

  async getTwoFactor(userId: string): Promise<UserTwoFactor | null> {
    const record = this.twoFactor.get(userId);
    return record ? clone(record) : null;
  }

  async saveTwoFactorSetup(userId: string, secretEncrypted: string, now: Date): Promise<boolean> {
    const existing = this.twoFactor.get(userId);
    if (existing?.enabledAt) return false;
    this.twoFactor.set(userId, { userId, secretEncrypted, enabledAt: null, lastStep: 0, createdAt: existing?.createdAt ?? now, updatedAt: now });
    return true;
  }

  async enableTwoFactor(userId: string, step: number, recoveryHashes: string[], now: Date): Promise<boolean> {
    const existing = this.twoFactor.get(userId);
    if (!existing || existing.enabledAt) return false;
    this.twoFactor.set(userId, { ...existing, enabledAt: now, lastStep: step, updatedAt: now });
    this.recoveryCodes.set(userId, new Map(recoveryHashes.map((hash) => [hash, null])));
    return true;
  }

  async useTwoFactorStep(userId: string, step: number, now: Date): Promise<boolean> {
    const existing = this.twoFactor.get(userId);
    if (!existing?.enabledAt || existing.lastStep >= step) return false;
    this.twoFactor.set(userId, { ...existing, lastStep: step, updatedAt: now });
    return true;
  }

  async useRecoveryCode(userId: string, codeHash: string, now: Date): Promise<boolean> {
    const codes = this.recoveryCodes.get(userId);
    if (!codes || !codes.has(codeHash) || codes.get(codeHash) !== null) return false;
    codes.set(codeHash, now);
    return true;
  }

  async replaceRecoveryCodes(userId: string, codeHashes: string[]): Promise<void> {
    this.recoveryCodes.set(userId, new Map(codeHashes.map((hash) => [hash, null])));
  }

  async countUnusedRecoveryCodes(userId: string): Promise<number> {
    return [...(this.recoveryCodes.get(userId)?.values() ?? [])].filter((used) => used === null).length;
  }

  async deleteTwoFactor(userId: string): Promise<boolean> {
    this.recoveryCodes.delete(userId);
    return this.twoFactor.delete(userId);
  }

  // 73 Deleting an app: a deleted app moves out of `apps` (so every read leaves it out) until it is restored or purged.
  private deletedApps = new Map<string, App>();
  private appDeletions = new Map<string, AppDeletion>();
  private keptBilling = new Map<string, KeptBillingRecord>();

  async softDeleteApp(deletion: AppDeletion): Promise<boolean> {
    const app = this.apps.get(deletion.appId);
    if (!app || app.clientId !== deletion.clientId) return false;
    this.apps.delete(app.id);
    this.deletedApps.set(app.id, clone({ ...app, deletedAt: deletion.deletedAt, deletedBy: deletion.deletedBy }));
    this.appDeletions.set(deletion.id, clone(deletion));
    return true;
  }

  async restoreDeletedApp(deletionId: string, by: string, now: Date): Promise<boolean> {
    const deletion = this.appDeletions.get(deletionId);
    const app = deletion ? this.deletedApps.get(deletion.appId) : undefined;
    if (!deletion || deletion.status !== "waiting" || !app) return false;
    this.deletedApps.delete(app.id);
    this.apps.set(app.id, clone({ ...app, deletedAt: null, deletedBy: null, updatedAt: now }));
    this.appDeletions.set(deletionId, clone({ ...deletion, status: "restored", closedAt: now, closedBy: by }));
    return true;
  }

  async getAppDeletion(id: string): Promise<AppDeletion | null> {
    const deletion = this.appDeletions.get(id);
    return deletion ? clone(deletion) : null;
  }

  async listAppDeletions(input: { statuses: AppDeletionStatus[]; clientId?: string; limit: number }): Promise<AppDeletion[]> {
    return [...this.appDeletions.values()]
      .filter((d) => (!input.statuses.length || input.statuses.includes(d.status)) && (!input.clientId || d.clientId === input.clientId))
      .sort((a, b) => b.deletedAt.getTime() - a.deletedAt.getTime() || b.id.localeCompare(a.id))
      .slice(0, input.limit)
      .map(clone);
  }

  async listDueAppDeletions(now: Date, limit: number): Promise<AppDeletion[]> {
    return [...this.appDeletions.values()]
      .filter((d) => d.status === "waiting" && d.purgeAfter.getTime() <= now.getTime())
      .sort((a, b) => a.purgeAfter.getTime() - b.purgeAfter.getTime())
      .slice(0, limit)
      .map(clone);
  }

  async getAppIncludingDeleted(id: string): Promise<App | null> {
    const app = this.apps.get(id) ?? this.deletedApps.get(id);
    return app ? clone(app) : null;
  }

  async listAppsByClientIncludingDeleted(clientId: string): Promise<App[]> {
    return [...this.apps.values(), ...this.deletedApps.values()]
      .filter((a) => a.clientId === clientId)
      .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime() || a.id.localeCompare(b.id))
      .map(clone);
  }

  async purgeDeletedApp(deletionId: string, by: string, now: Date, pendingBuilds: string[]): Promise<boolean> {
    const deletion = this.appDeletions.get(deletionId);
    if (!deletion || deletion.status !== "waiting") return false;
    this.appDeletions.set(deletionId, clone({ ...deletion, status: "purged", closedAt: now, closedBy: by, pendingBuilds }));
    this.cascadeApp(deletion.appId);
    return true;
  }

  async createAppDeletionRecord(deletion: AppDeletion): Promise<void> {
    this.appDeletions.set(deletion.id, clone(deletion));
  }

  async setAppDeletionPendingBuilds(id: string, builds: string[]): Promise<void> {
    const deletion = this.appDeletions.get(id);
    if (deletion) this.appDeletions.set(id, clone({ ...deletion, pendingBuilds: builds }));
  }

  async listAppDeletionsWithPendingBuilds(limit: number): Promise<AppDeletion[]> {
    return [...this.appDeletions.values()]
      .filter((d) => d.status === "purged" && d.pendingBuilds.length > 0)
      .sort((a, b) => a.deletedAt.getTime() - b.deletedAt.getTime())
      .slice(0, limit)
      .map(clone);
  }

  async listAppAssetReferences(appId: string): Promise<string[]> {
    // Every row of the app, as the database's foreign keys would find them.
    const rows: unknown[] = [];
    for (const table of this.tables()) for (const row of table.rows()) if (row.appId === appId) rows.push(row);
    const app = this.apps.get(appId) ?? this.deletedApps.get(appId);
    if (app) rows.push(app);
    return assetIdsIn(JSON.stringify(rows));
  }

  // 132.112 Moving an app to another account. A request goes with its app, and with either account (as the foreign keys do).
  private appMoves = new Map<string, AppMoveRequest>();

  async createAppMoveRequest(request: AppMoveRequest): Promise<boolean> {
    if ([...this.appMoves.values()].some((r) => r.appId === request.appId && r.status === "waiting")) return false;
    this.appMoves.set(request.id, clone(request));
    return true;
  }

  async getAppMoveRequest(id: string): Promise<AppMoveRequest | null> {
    const request = this.appMoves.get(id);
    return request ? clone(request) : null;
  }

  async getOpenAppMoveRequest(appId: string): Promise<AppMoveRequest | null> {
    const request = [...this.appMoves.values()].find((r) => r.appId === appId && r.status === "waiting");
    return request ? clone(request) : null;
  }

  async listAppMoveRequests(input: { clientId?: string; limit: number }): Promise<AppMoveRequest[]> {
    return [...this.appMoves.values()]
      .filter((r) => !input.clientId || r.fromClientId === input.clientId || r.toClientId === input.clientId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime() || b.id.localeCompare(a.id))
      .slice(0, input.limit)
      .map(clone);
  }

  async addAppMoveAttempt(id: string): Promise<number | null> {
    const request = this.appMoves.get(id);
    if (!request || request.status !== "waiting") return null;
    request.attempts += 1;
    return request.attempts;
  }

  async updateAppMoveRequest(id: string, from: AppMoveStatus, patch: Partial<Pick<AppMoveRequest, "status" | "closedAt" | "closedBy" | "resultAppId" | "note">>): Promise<boolean> {
    const request = this.appMoves.get(id);
    if (!request || request.status !== from) return false;
    this.appMoves.set(id, clone({ ...request, ...patch }));
    return true;
  }

  async moveAppToClient(appId: string, toClientId: string, now: Date): Promise<void> {
    const app = this.apps.get(appId);
    if (!app) return;
    this.apps.set(appId, { ...app, clientId: toClientId, updatedAt: now });
    const give = <T extends { appId: string | null; clientId: string }>(map: Map<string | number, T>) => {
      for (const [key, row] of map) if (row.appId === appId) map.set(key, { ...row, clientId: toClientId });
    };
    give(this.licenses);
    give(this.builds);
    give(this.storagePacks);
    // 291.12 Its add-ons and its Prime gift too.
    give(this.appAddons);
    give(this.primeGifts);
    give(this.ownerNotices);
    give(this.appErrors);
    for (const [key, row] of this.publishingRequests) if (row.appId === appId) this.publishingRequests.set(key, { ...row, clientId: toClientId });
  }

  /** 132.112 The maps holding an app's data (lib/apps/app-tables.ts: customers, orders, messages, activity), by field. */
  private static readonly DATA_FIELDS = [
    "hostedUsers", "hostedPasswords", "hostedDevices", "hostedTokens", "hostedChallenges", "hostedNotifications", "catalogOrders", "storePlatformOrders", "bookingAppointments",
    "classSessions", "classBookings", "memberships", "courseEnrollments", "lessonProgress", "quizAttempts", "assignmentSubmissions", "lessonNotes",
    "lessonBookmarks", "analyticsEvents", "analyticsDaily", "storeDeliveries", "refunds", "memberCheckIns", "courseReviews", "courseQuestions", "shopWishlist", "productReviews", "stockAlerts",
    "courseAnswers", "tickets", "donations", "couriers", "shipments", "schoolPeople", "schoolFamily", "schoolAttendance", "schoolHomework",
    "schoolSubmissions", "schoolAssessments", "schoolScores", "schoolAnnouncements", "schoolFees", "schoolCheckins", "schoolLeave", "schoolBehaviour",
    "schoolTopicProgress", "schoolReports", "schoolSlips", "schoolSlipAnswers", "schoolExcuses", "schoolPickups", "schoolPickupNotes", "schoolBusRiders",
    "schoolBusRuns", "schoolBusMarks", "schoolBookLoans", "schoolBookHolds", "schoolSalaries", "schoolPayslips", "schoolSalaryMonths",
    "schoolSalaryAdvances", "teacherFollows", "teacherReviews", "restaurantStaff", "foodOrders", "marketOrders", "marketComplaints", "walletEntries",
    "marketCouponUses", "marketClubMembers", "marketApplications", "vendorWebChallenges", "vendorWebSessions", "travelBookings", "travelReviews",
    "travelSaved", "travelAlerts", "rides", "listingFavorites", "listingInquiries", "listingMessages", "storePurchases", "billingSessions",
    "storePurchaseEvents", "ownerNotices", "crashIssues", "scheduledNotifications", "hostedCarts", "orderWatches", "loyaltyEntries",
    "notificationCampaigns", "campaignSends", "chatMembers", "chatConversations", "chatParticipants", "chatMessages", "chatReports", "chatBlocks",
    "chatSessions", "chatUploads", "appErrors", "uniStudents", "uniRegistrations", "uniEnrolments", "uniAttendance", "storeRequests",
    "siteOrders", "storeWheelSpins", "storeGroups", "storeGroupMembers", "storeLiveReminders",
  ] as const;

  async repointAppRows(fromAppId: string, toAppId: string, group: "plan" | "payments" | "builds" | "data", now: Date): Promise<void> {
    const to = this.apps.get(toAppId);
    if (!to) return;
    if (group === "data") {
      const fields = this as unknown as Record<string, unknown>;
      for (const field of MemoryStore.DATA_FIELDS) {
        const value = fields[field];
        if (value instanceof Map) {
          for (const [key, row] of value) if (row && typeof row === "object" && (row as { appId?: unknown }).appId === fromAppId) value.set(key, { ...row, appId: toAppId });
        } else if (Array.isArray(value)) {
          fields[field] = value.map((row: { appId?: unknown }) => (row && row.appId === fromAppId ? { ...row, appId: toAppId } : row));
        }
      }
      // The counts kept under their app's key.
      const rekey = <V>(map: Map<string, V>, prefix: (appId: string) => string) => {
        for (const [key, value] of [...map]) {
          if (!key.startsWith(prefix(fromAppId))) continue;
          map.delete(key);
          map.set(prefix(toAppId) + key.slice(prefix(fromAppId).length), value);
        }
      };
      rekey(this.learning, (id) => `${id}|`);
      rekey(this.loyaltyBalances, (id) => `${id}:`);
      rekey(this.crashRuns, (id) => `${id}:`);
      rekey(this.shopWishlist, (id) => `${id}:`);
      const versions = this.layoutVersions.get(fromAppId);
      if (versions) {
        this.layoutVersions.delete(fromAppId);
        this.layoutVersions.set(toAppId, versions.map((v) => ({ ...v, appId: toAppId })));
      }
      for (const key of [...this.autoNotices]) {
        const [appId, ...rest] = JSON.parse(key) as [string, ...unknown[]];
        if (appId !== fromAppId) continue;
        this.autoNotices.delete(key);
        this.autoNotices.add(JSON.stringify([toAppId, ...rest]));
      }
      return;
    }
    const move = <T extends { appId: string | null }>(map: Map<string | number, T>, withClient: boolean) => {
      for (const [key, row] of map) if (row.appId === fromAppId) map.set(key, { ...row, appId: toAppId, ...(withClient ? { clientId: to.clientId } : {}) });
    };
    if (group === "plan") {
      move(this.licenses, true);
      move(this.storagePacks, true);
      // 133 The app's add-ons go with its plan, like its storage packs.
      move(this.appAddons, true);
      // 291.12 What renews them too, within the account whose card or PayPal pays it (another account's: stopped, lib/apps/move.ts).
      for (const [id, sub] of this.yallappSubscriptions) {
        if (sub.appId === fromAppId && sub.clientId === to.clientId) this.yallappSubscriptions.set(id, { ...sub, appId: toAppId });
      }
      for (const [id, license] of this.licenses) if (license.appId === toAppId) this.licenses.set(id, { ...license, updatedAt: now });
      // 132 Prime given as a gift, kept by its app.
      const gift = this.primeGifts.get(fromAppId);
      if (gift) {
        this.primeGifts.delete(fromAppId);
        this.primeGifts.set(toAppId, { ...gift, appId: toAppId, clientId: to.clientId, updatedAt: now });
      }
    } else if (group === "payments") {
      move(this.planPayments, false);
    } else {
      move(this.builds, true);
      const request = this.publishingRequests.get(fromAppId);
      if (request) {
        this.publishingRequests.delete(fromAppId);
        this.publishingRequests.set(toAppId, { ...request, appId: toAppId, clientId: to.clientId });
      }
      this.publishingEvents = this.publishingEvents.map((e) => (e.appId === fromAppId ? { ...e, appId: toAppId } : e));
      this.storeProducts = this.storeProducts.map((p) => (p.appId === fromAppId ? { ...p, appId: toAppId } : p));
      this.storeBillingItems = this.storeBillingItems.map((i) => (i.appId === fromAppId ? { ...i, appId: toAppId } : i));
    }
  }

  async replaceAssetIds(appId: string, ids: Record<string, string>): Promise<void> {
    const pairs = Object.entries(ids);
    if (!pairs.length) return;
    const swap = (text: string) => pairs.reduce((t, [from, to]) => t.split(from).join(to), text);
    const walk = (v: unknown): unknown => {
      if (typeof v === "string") return swap(v);
      if (v === null || typeof v !== "object" || v instanceof Date) return v;
      if (Array.isArray(v)) return v.map(walk);
      if (v instanceof Map || v instanceof Set) return v;
      return Object.fromEntries(Object.entries(v as Record<string, unknown>).map(([k, x]) => [k, walk(x)]));
    };
    const app = this.apps.get(appId);
    if (app) this.apps.set(appId, walk(app) as App);
    const fields = this as unknown as Record<string, unknown>;
    for (const key of Object.keys(fields)) {
      const value = fields[key];
      if (value === this.apps || value === this.deletedApps) continue;
      if (value instanceof Map) {
        for (const [k, row] of value) if (row && typeof row === "object" && (row as { appId?: unknown }).appId === appId) value.set(k, walk(row));
      } else if (Array.isArray(value)) {
        fields[key] = value.map((row: { appId?: unknown }) => (row && typeof row === "object" && row.appId === appId ? walk(row) : row));
      }
    }
  }

  async reassignAssets(ids: string[], toClientId: string): Promise<void> {
    for (const id of ids) {
      const asset = this.assets.get(id);
      if (asset) this.assets.set(id, { ...asset, clientId: toClientId });
    }
  }

  async keepBillingRecords(records: KeptBillingRecord[]): Promise<void> {
    for (const record of records) this.keptBilling.set(record.id, clone(record));
  }

  async listKeptBillingRecords(input: { clientId?: string; limit: number }): Promise<KeptBillingRecord[]> {
    return [...this.keptBilling.values()]
      .filter((r) => !input.clientId || r.clientId === input.clientId)
      .sort((a, b) => b.keptAt.getTime() - a.keptAt.getTime() || (b.paidAt?.getTime() ?? 0) - (a.paidAt?.getTime() ?? 0))
      .slice(0, input.limit)
      .map(clone);
  }

  async getKeptBillingRecord(id: string): Promise<KeptBillingRecord | null> {
    const record = this.keptBilling.get(id);
    return record ? clone(record) : null;
  }

  async deleteUserAccount(userId: string): Promise<boolean> {
    if (!this.users.has(userId)) return false;
    const clientIds = [...this.clients.values()].filter((c) => c.userId === userId).map((c) => c.id);
    for (const clientId of clientIds) {
      // 106.11 A designer's checks (their ID and bank) go with their profile, as `on delete cascade` does.
      for (const designer of this.templateDesigners.values()) if (designer.clientId === clientId) this.payoutDetails.delete(designer.id);
      // 106.14 Their ratings go with their account, as `on delete cascade` does.
      for (const [id, rating] of this.marketRatings) if (rating.clientId === clientId) this.marketRatings.delete(id);
      for (const app of [...this.apps.values(), ...this.deletedApps.values()]) if (app.clientId === clientId) this.cascadeApp(app.id);
      for (const license of this.licenses.values()) if (license.clientId === clientId) this.activations.delete(license.id);
      // 92 An agency goes with its account, and its clients become Yallapp's own, as `on delete cascade` and `set null` do.
      for (const [id, agency] of this.agencies) {
        if (agency.clientId !== clientId) continue;
        this.agencies.delete(id);
        for (const client of this.clients.values()) if (client.agencyId === id) client.agencyId = null;
        this.agencyLedger = this.agencyLedger.filter((e) => e.agencyId !== id);
        for (const [saleId, sale] of this.agencySales) if (sale.agencyId === id) this.agencySales.delete(saleId);
      }
      // 92.5 A line keeps its amount when the client it paid for goes, without the client or the payment (`set null`).
      for (const e of this.agencyLedger) if (e.clientId === clientId) e.clientId = null;
      // 92.6 A client's sales go with it (`on delete cascade`).
      for (const [saleId, sale] of this.agencySales) if (sale.clientId === clientId) this.agencySales.delete(saleId);
      // Their payments go with the client, as `on delete cascade` does: the caller keeps them first.
      for (const table of this.tables()) table.remove((row) => row.clientId === clientId);
      for (const [id, move] of this.appMoves) if (move.fromClientId === clientId || move.toClientId === clientId) this.appMoves.delete(id);
      for (const dismissed of this.announcementDismissals.values()) dismissed.delete(clientId);
      this.clients.delete(clientId);
    }
    // Their sessions, two-step sign-in, phones, reset links and team memberships elsewhere.
    for (const table of this.tables()) table.remove((row) => row.userId === userId);
    for (const e of this.agencyLedger) if (e.planPaymentId && !this.planPayments.has(e.planPaymentId)) e.planPaymentId = null;
    for (const sale of this.agencySales.values()) if (sale.planPaymentId && !this.planPayments.has(sale.planPaymentId)) sale.planPaymentId = null;
    this.recoveryCodes.delete(userId);
    this.updateReads.delete(userId);
    this.users.delete(userId);
    return true;
  }

  // 77 Chat. Participants and blocks carry their app (as the rows they belong to do in MySQL) so an app's deletion takes them.
  private chatMembers = new Map<string, ChatMember>();
  private chatConversations = new Map<string, ChatConversation>();
  private chatParticipants = new Map<string, ChatParticipant & { appId: string }>();
  private chatMessages = new Map<number, ChatMessage>();
  private nextChatMessageId = 1;
  private chatReports = new Map<string, ChatReport>();
  private chatBlocks = new Map<string, { appId: string; memberId: string; blockedId: string; createdAt: Date }>();
  private chatSessions = new Map<string, ChatSession>();
  private chatUploads = new Map<string, ChatUploadInfo>();

  private static participantKey = (conversationId: string, memberId: string) => `${conversationId}|${memberId}`;
  private static bare = ({ appId: _appId, ...participant }: ChatParticipant & { appId: string }): ChatParticipant => (void _appId, clone(participant));

  async upsertChatMember(input: { appId: string; source: ChatMemberSource; externalId: string; name: string; imageUrl: string | null }, now: Date): Promise<ChatMember> {
    const found = [...this.chatMembers.values()].find((m) => m.appId === input.appId && m.source === input.source && m.externalId === input.externalId);
    if (found) {
      const updated = { ...found, name: input.name, imageUrl: input.imageUrl, updatedAt: now };
      this.chatMembers.set(found.id, updated);
      return clone(updated);
    }
    const member: ChatMember = { id: newId(), ...input, blockedAt: null, createdAt: now, updatedAt: now };
    this.chatMembers.set(member.id, member);
    return clone(member);
  }

  async getChatMember(appId: string, id: string): Promise<ChatMember | null> {
    const member = this.chatMembers.get(id);
    return member && member.appId === appId ? clone(member) : null;
  }

  async findChatMember(appId: string, source: ChatMemberSource, externalId: string): Promise<ChatMember | null> {
    const found = [...this.chatMembers.values()].find((m) => m.appId === appId && m.source === source && m.externalId === externalId);
    return found ? clone(found) : null;
  }

  async listChatMembersByIds(appId: string, ids: string[]): Promise<ChatMember[]> {
    return ids.map((id) => this.chatMembers.get(id)).filter((m): m is ChatMember => Boolean(m) && m!.appId === appId).map(clone);
  }

  async setChatMemberBlocked(appId: string, id: string, blockedAt: Date | null, now: Date): Promise<boolean> {
    const member = this.chatMembers.get(id);
    if (!member || member.appId !== appId) return false;
    this.chatMembers.set(id, { ...member, blockedAt, updatedAt: now });
    return true;
  }

  async deleteChatMember(appId: string, id: string): Promise<void> {
    const member = this.chatMembers.get(id);
    if (!member || member.appId !== appId) return;
    // As the foreign keys cascade: their direct conversation (and its messages), messages, places, reports, blocks, sessions, uploads.
    const direct = [...this.chatConversations.values()].filter((c) => c.memberId === id).map((c) => c.id);
    for (const [key, message] of this.chatMessages) if (message.memberId === id || direct.includes(message.conversationId)) this.chatMessages.delete(key);
    for (const conversationId of direct) this.chatConversations.delete(conversationId);
    for (const [key, p] of this.chatParticipants) if (p.memberId === id || direct.includes(p.conversationId)) this.chatParticipants.delete(key);
    for (const [key, r] of this.chatReports) if (r.reporterId === id || !this.chatMessages.has(r.messageId)) this.chatReports.delete(key);
    for (const [key, b] of this.chatBlocks) if (b.memberId === id || b.blockedId === id) this.chatBlocks.delete(key);
    for (const [key, session] of this.chatSessions) if (session.memberId === id) this.chatSessions.delete(key);
    for (const [key, upload] of this.chatUploads) if (upload.memberId === id) this.chatUploads.delete(key);
    this.chatMembers.delete(id);
    this.refreshLastMessages(appId);
  }

  /** Each conversation's last message, after messages were removed. */
  private refreshLastMessages(appId: string): void {
    for (const conversation of this.chatConversations.values()) {
      if (conversation.appId !== appId) continue;
      const last = [...this.chatMessages.values()].filter((m) => m.conversationId === conversation.id).sort((a, b) => b.id - a.id)[0];
      this.chatConversations.set(conversation.id, { ...conversation, lastMessageId: last?.id ?? null, lastMessageAt: last?.createdAt ?? null });
    }
  }

  async ensureDirectConversation(appId: string, memberId: string, now: Date): Promise<ChatConversation> {
    let conversation = [...this.chatConversations.values()].find((c) => c.appId === appId && c.kind === "direct" && c.memberId === memberId);
    if (!conversation) {
      conversation = { id: newId(), appId, kind: "direct", memberId, courseKey: null, title: null, imageUrl: null, lastMessageId: null, lastMessageAt: null, businessReadId: null, keepUntil: null, noticeFor: null, createdAt: now, updatedAt: now };
      this.chatConversations.set(conversation.id, conversation);
    }
    await this.addChatParticipant(conversation.id, memberId, now);
    return clone(conversation);
  }

  async ensureGroupConversation(input: { appId: string; courseKey: string; title: string; imageUrl: string | null }, now: Date): Promise<ChatConversation> {
    const found = [...this.chatConversations.values()].find((c) => c.appId === input.appId && c.kind === "group" && c.courseKey === input.courseKey);
    if (found) {
      if (found.title === input.title && found.imageUrl === input.imageUrl) return clone(found);
      const updated = { ...found, title: input.title, imageUrl: input.imageUrl, updatedAt: now };
      this.chatConversations.set(found.id, updated);
      return clone(updated);
    }
    const conversation: ChatConversation = { id: newId(), appId: input.appId, kind: "group", memberId: null, courseKey: input.courseKey, title: input.title, imageUrl: input.imageUrl, lastMessageId: null, lastMessageAt: null, businessReadId: null, keepUntil: null, noticeFor: null, createdAt: now, updatedAt: now };
    this.chatConversations.set(conversation.id, conversation);
    return clone(conversation);
  }

  async ensureSchoolConversation(input: { appId: string; teacherId: number; personId: number }, now: Date): Promise<ChatConversation> {
    const found = [...this.chatConversations.values()].find((c) => c.appId === input.appId && c.kind === "school" && c.schoolTeacherId === input.teacherId && c.schoolPersonId === input.personId);
    if (found) return clone(found);
    const conversation: ChatConversation = {
      id: newId(),
      appId: input.appId,
      kind: "school",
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
    this.chatConversations.set(conversation.id, conversation);
    return clone(conversation);
  }

  async listSchoolConversations(appId: string, input: { personIds?: number[]; limit: number }): Promise<ChatConversation[]> {
    const ids = input.personIds ? new Set(input.personIds) : null;
    return [...this.chatConversations.values()]
      .filter((c) => c.appId === appId && c.kind === "school" && (ids ? ids.has(c.schoolTeacherId ?? 0) || ids.has(c.schoolPersonId ?? 0) : c.lastMessageId !== null))
      .sort((a, b) => (b.lastMessageId ?? 0) - (a.lastMessageId ?? 0) || b.createdAt.getTime() - a.createdAt.getTime())
      .slice(0, input.limit)
      .map(clone);
  }

  async getChatConversation(appId: string, id: string): Promise<ChatConversation | null> {
    const conversation = this.chatConversations.get(id);
    return conversation && conversation.appId === appId ? clone(conversation) : null;
  }

  async updateChatConversation(id: string, patch: ChatConversationPatch): Promise<void> {
    const conversation = this.chatConversations.get(id);
    if (conversation) this.chatConversations.set(id, { ...conversation, ...patch });
  }

  async listChatConversations(appId: string, input: { kind?: ChatConversationKind; limit: number }): Promise<ChatConversation[]> {
    return [...this.chatConversations.values()]
      .filter((c) => c.appId === appId && c.lastMessageId !== null && (!input.kind || c.kind === input.kind))
      .sort((a, b) => (b.lastMessageId ?? 0) - (a.lastMessageId ?? 0))
      .slice(0, input.limit)
      .map(clone);
  }

  async listMemberConversations(appId: string, memberId: string): Promise<{ conversation: ChatConversation; participant: ChatParticipant }[]> {
    const out: { conversation: ChatConversation; participant: ChatParticipant }[] = [];
    for (const participant of this.chatParticipants.values()) {
      if (participant.memberId !== memberId || participant.appId !== appId) continue;
      const conversation = this.chatConversations.get(participant.conversationId);
      if (conversation) out.push({ conversation: clone(conversation), participant: MemoryStore.bare(participant) });
    }
    return out;
  }

  async setMemberGroups(appId: string, memberId: string, conversationIds: string[], now: Date): Promise<void> {
    const wanted = new Set(conversationIds);
    for (const [key, participant] of this.chatParticipants) {
      if (participant.memberId !== memberId || participant.appId !== appId) continue;
      if (this.chatConversations.get(participant.conversationId)?.kind === "group" && !wanted.has(participant.conversationId)) this.chatParticipants.delete(key);
    }
    for (const id of wanted) await this.addChatParticipant(id, memberId, now);
  }

  async addChatParticipant(conversationId: string, memberId: string, now: Date): Promise<void> {
    const key = MemoryStore.participantKey(conversationId, memberId);
    const conversation = this.chatConversations.get(conversationId);
    if (!conversation || this.chatParticipants.has(key)) return;
    this.chatParticipants.set(key, { appId: conversation.appId, conversationId, memberId, readId: null, joinedAt: now });
  }

  async getChatParticipant(conversationId: string, memberId: string): Promise<ChatParticipant | null> {
    const participant = this.chatParticipants.get(MemoryStore.participantKey(conversationId, memberId));
    return participant ? MemoryStore.bare(participant) : null;
  }

  async listChatParticipants(conversationId: string): Promise<ChatParticipant[]> {
    return [...this.chatParticipants.values()].filter((p) => p.conversationId === conversationId).map(MemoryStore.bare);
  }

  async setChatRead(conversationId: string, memberId: string, messageId: number): Promise<void> {
    const key = MemoryStore.participantKey(conversationId, memberId);
    const participant = this.chatParticipants.get(key);
    if (participant && (participant.readId === null || participant.readId < messageId)) this.chatParticipants.set(key, { ...participant, readId: messageId });
  }

  async createChatMessage(input: Omit<ChatMessage, "id">): Promise<{ message: ChatMessage; created: boolean }> {
    if (input.clientId) {
      const same = [...this.chatMessages.values()].find((m) => m.conversationId === input.conversationId && m.clientId === input.clientId);
      if (same) return { message: clone(same), created: false };
    }
    const message: ChatMessage = { id: this.nextChatMessageId++, ...input };
    this.chatMessages.set(message.id, message);
    const conversation = this.chatConversations.get(input.conversationId);
    if (conversation) this.chatConversations.set(conversation.id, { ...conversation, lastMessageId: message.id, lastMessageAt: message.createdAt, updatedAt: message.createdAt });
    return { message: clone(message), created: true };
  }

  async getChatMessage(appId: string, id: number): Promise<ChatMessage | null> {
    const message = this.chatMessages.get(id);
    return message && message.appId === appId ? clone(message) : null;
  }

  async listChatMessages(conversationId: string, input: { after?: number; before?: number; limit: number; hideFrom?: string[] }): Promise<ChatMessage[]> {
    const hidden = new Set(input.hideFrom ?? []);
    const all = [...this.chatMessages.values()].filter((m) => m.conversationId === conversationId && !(m.memberId && hidden.has(m.memberId)));
    if (input.after !== undefined) return all.filter((m) => m.id > input.after!).sort((a, b) => a.id - b.id).slice(0, input.limit).map(clone);
    return all
      .filter((m) => input.before === undefined || m.id < input.before)
      .sort((a, b) => b.id - a.id)
      .slice(0, input.limit)
      .map(clone);
  }

  async countChatUnread(conversationId: string, afterId: number | null, input: { notFromMember?: string; fromMembersOnly?: boolean; hideFrom?: string[] }): Promise<number> {
    const hidden = new Set(input.hideFrom ?? []);
    let count = 0;
    for (const m of this.chatMessages.values()) {
      if (m.conversationId !== conversationId || m.deletedAt || (afterId !== null && m.id <= afterId)) continue;
      if (input.fromMembersOnly && m.senderKind !== "member") continue;
      if (input.notFromMember && m.memberId === input.notFromMember) continue;
      if (m.memberId && hidden.has(m.memberId)) continue;
      count += 1;
    }
    return count;
  }

  async deleteChatMessage(appId: string, id: number, now: Date): Promise<boolean> {
    const message = this.chatMessages.get(id);
    if (!message || message.appId !== appId || message.deletedAt) return false;
    this.chatMessages.set(id, { ...message, text: null, mediaId: null, durationSeconds: null, deletedAt: now });
    return true;
  }

  async clearChatConversation(appId: string, conversationId: string): Promise<string[]> {
    const media: string[] = [];
    for (const [id, m] of this.chatMessages) {
      if (m.appId !== appId || m.conversationId !== conversationId) continue;
      if (m.mediaId) media.push(m.mediaId);
      this.chatMessages.delete(id);
    }
    for (const [key, r] of this.chatReports) if (r.conversationId === conversationId) this.chatReports.delete(key);
    const conversation = this.chatConversations.get(conversationId);
    if (conversation && conversation.appId === appId) this.chatConversations.set(conversationId, { ...conversation, lastMessageId: null, lastMessageAt: null });
    return media;
  }

  async listChatMediaOfMember(appId: string, memberId: string): Promise<string[]> {
    const direct = new Set([...this.chatConversations.values()].filter((c) => c.appId === appId && c.memberId === memberId).map((c) => c.id));
    const media = [...this.chatMessages.values()].filter((m) => m.appId === appId && m.mediaId && (m.memberId === memberId || direct.has(m.conversationId))).map((m) => m.mediaId!);
    for (const upload of this.chatUploads.values()) if (upload.appId === appId && upload.memberId === memberId) media.push(upload.mediaId);
    return [...new Set(media)];
  }

  async deleteChatMessagesBefore(conversationId: string, before: Date): Promise<string[]> {
    const media: string[] = [];
    let appId: string | null = null;
    for (const [id, m] of this.chatMessages) {
      if (m.conversationId !== conversationId || m.createdAt.getTime() >= before.getTime()) continue;
      if (m.mediaId) media.push(m.mediaId);
      appId = m.appId;
      this.chatMessages.delete(id);
    }
    for (const [key, r] of this.chatReports) if (!this.chatMessages.has(r.messageId)) this.chatReports.delete(key);
    if (appId) this.refreshLastMessages(appId);
    return media;
  }

  async listChatConversationsWithMessagesBefore(
    olderThan: Date,
    limit: number,
    input: { appId?: string; notKeptAt?: Date } = {},
  ): Promise<{ conversation: ChatConversation; oldest: Date }[]> {
    const oldest = new Map<string, Date>();
    for (const m of this.chatMessages.values()) {
      if (input.appId && m.appId !== input.appId) continue;
      const seen = oldest.get(m.conversationId);
      if (!seen || m.createdAt.getTime() < seen.getTime()) oldest.set(m.conversationId, m.createdAt);
    }
    const kept = (c: ChatConversation | undefined) => Boolean(input.notKeptAt && c?.keepUntil && c.keepUntil.getTime() > input.notKeptAt.getTime());
    return [...oldest]
      .filter(([id, at]) => at.getTime() < olderThan.getTime() && this.chatConversations.has(id) && !kept(this.chatConversations.get(id)))
      .sort((a, b) => a[1].getTime() - b[1].getTime())
      .slice(0, limit)
      .map(([id, at]) => ({ conversation: clone(this.chatConversations.get(id)!), oldest: at }));
  }

  async createChatReport(report: ChatReport): Promise<boolean> {
    if ([...this.chatReports.values()].some((r) => r.messageId === report.messageId && r.reporterId === report.reporterId)) return false;
    this.chatReports.set(report.id, clone(report));
    return true;
  }

  async getChatReport(appId: string, id: string): Promise<ChatReport | null> {
    const report = this.chatReports.get(id);
    return report && report.appId === appId ? clone(report) : null;
  }

  async listChatReports(appId: string, input: { status: "open" | "closed"; limit: number }): Promise<ChatReport[]> {
    return [...this.chatReports.values()]
      .filter((r) => r.appId === appId && r.status === input.status)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(0, input.limit)
      .map(clone);
  }

  async countOpenChatReports(appId: string): Promise<number> {
    return [...this.chatReports.values()].filter((r) => r.appId === appId && r.status === "open").length;
  }

  async closeChatReports(appId: string, messageId: number, outcome: ChatReportOutcome, by: string, now: Date): Promise<number> {
    let closed = 0;
    for (const [id, r] of this.chatReports) {
      if (r.appId !== appId || r.messageId !== messageId || r.status !== "open") continue;
      this.chatReports.set(id, { ...r, status: "closed", outcome, closedBy: by, closedAt: now });
      closed += 1;
    }
    return closed;
  }

  async listChatBlocks(memberId: string): Promise<string[]> {
    return [...this.chatBlocks.values()].filter((b) => b.memberId === memberId).map((b) => b.blockedId);
  }

  async setChatBlock(memberId: string, blockedId: string, blocked: boolean, now: Date): Promise<void> {
    const key = `${memberId}|${blockedId}`;
    const member = this.chatMembers.get(memberId);
    if (!blocked) this.chatBlocks.delete(key);
    else if (member && !this.chatBlocks.has(key)) this.chatBlocks.set(key, { appId: member.appId, memberId, blockedId, createdAt: now });
  }

  async createChatSession(session: ChatSession): Promise<void> {
    this.chatSessions.set(session.tokenHash, clone(session));
  }

  async getChatSession(tokenHash: string): Promise<ChatSession | null> {
    const session = this.chatSessions.get(tokenHash);
    return session ? clone(session) : null;
  }

  async deleteExpiredChatSessions(now: Date): Promise<number> {
    let deleted = 0;
    for (const [key, session] of this.chatSessions) {
      if (session.expiresAt.getTime() > now.getTime()) continue;
      this.chatSessions.delete(key);
      deleted += 1;
    }
    return deleted;
  }

  async createChatUpload(upload: ChatUploadInfo): Promise<void> {
    this.chatUploads.set(upload.mediaId, clone(upload));
  }

  async getChatUpload(mediaId: string): Promise<ChatUploadInfo | null> {
    const upload = this.chatUploads.get(mediaId);
    return upload && this.mediaFiles.has(mediaId) ? clone(upload) : null;
  }

  async listUnsentChatUploads(before: Date, limit: number): Promise<string[]> {
    const sent = new Set([...this.chatMessages.values()].map((m) => m.mediaId).filter(Boolean));
    return [...this.chatUploads.values()]
      .filter((u) => u.createdAt.getTime() < before.getTime() && !sent.has(u.mediaId))
      .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime())
      .slice(0, limit)
      .map((u) => u.mediaId);
  }
  // 78 Milestones: kept under their client (not their app), so an app's deletion leaves them, as in MySQL.
  private milestones = new Map<string, { clientId: string; milestone: ClientMilestone }>();

  async addClientMilestones(rows: ClientMilestone[]): Promise<number> {
    let added = 0;
    for (const row of rows) {
      const key = `${row.clientId}|${row.kind}|${row.ref}`;
      if (this.milestones.has(key) || !this.clients.has(row.clientId)) continue;
      this.milestones.set(key, { clientId: row.clientId, milestone: clone(row) });
      added++;
    }
    return added;
  }

  async deleteClientMilestones(clientIds: string[], kinds: MilestoneKind[]): Promise<void> {
    for (const [key, { milestone }] of this.milestones) if (clientIds.includes(milestone.clientId) && kinds.includes(milestone.kind)) this.milestones.delete(key);
  }

  async listClientMilestones(clientId: string): Promise<ClientMilestone[]> {
    return this.sortedMilestones().filter((m) => m.clientId === clientId);
  }

  async listMilestones(input: { since?: Date; kinds?: MilestoneKind[] }): Promise<ClientMilestone[]> {
    return this.sortedMilestones().filter((m) => (!input.since || m.at.getTime() >= input.since.getTime()) && (!input.kinds || input.kinds.includes(m.kind)));
  }

  // 78.2 Kept with no client or app: an account's deletion leaves the day's counts.
  private productDays = new Map<string, { snapshot: ProductDay }>();

  async saveProductDay(day: ProductDay): Promise<void> {
    this.productDays.set(day.day, { snapshot: clone(day) });
  }

  async listProductDays(since: string): Promise<ProductDay[]> {
    return [...this.productDays.values()]
      .map((r) => clone(r.snapshot))
      .filter((d) => d.day >= since)
      .sort((a, b) => a.day.localeCompare(b.day));
  }

  // 300 Admin › Analytics, the business
  async listPaymentFacts(input: { startedSince: Date }): Promise<PaymentFact[]> {
    const rows = [...this.planPayments.values()].filter((p) => !p.deletedAt && ((p.status === "paid" && p.paidAt) || p.createdAt.getTime() >= input.startedSince.getTime()));
    const kept = [...this.keptBilling.values()].filter((r) => r.status === "paid" && r.paidAt && !this.planPayments.has(r.id)).map(keptPaymentFact);
    return clone([...rows.map(paymentFact), ...kept.filter((r): r is PaymentFact => r !== null)]);
  }

  async listProductDayCounts(input: { from: string; to: string }): Promise<ProductDayCounts[]> {
    return (await this.listProductDays(input.from)).filter((d) => d.day <= input.to).map(({ activeClientIds: _ids, ...counts }) => (void _ids, counts));
  }

  async listProductDaysOn(days: string[]): Promise<ProductDay[]> {
    return (await this.listProductDays("")).filter((d) => days.includes(d.day));
  }

  async listClientFacts(): Promise<ClientFact[]> {
    return [...this.clients.values()]
      .flatMap((c) => {
        const user = this.users.get(c.userId);
        return user ? [{ id: c.id, name: user.name, country: c.country ?? null, status: c.status, agencyId: c.agencyId ?? null, createdAt: c.createdAt, language: user.language ?? null, lastSignInAt: user.lastSignInAt }] : [];
      })
      .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime() || a.id.localeCompare(b.id))
      .map(clone);
  }

  async listAppFacts(): Promise<AppFact[]> {
    return [...this.apps.values()]
      .filter((a) => !a.deletedAt)
      .map((a): AppFact => ({
        id: a.id,
        clientId: a.clientId,
        name: a.appName?.trim() ?? "",
        appType: a.appType,
        vertical: a.vertical ?? null,
        section: a.section ?? "regular",
        website: websiteOf(a),
        template: a.template,
        design: a.design ?? null,
        publishingMode: a.publishingMode,
        demo: a.demo ?? false,
        createdAt: a.createdAt,
      }))
      .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime() || a.id.localeCompare(b.id))
      .map(clone);
  }

  async listBuildFacts(since: Date): Promise<BuildFact[]> {
    return [...this.builds.values()]
      .filter((b) => b.createdAt.getTime() >= since.getTime())
      .map((b): BuildFact => ({
        id: b.id,
        clientId: b.clientId,
        appId: b.appId,
        variant: b.variant ?? "app",
        status: b.status,
        stages: b.stages,
        autoPublish: b.autoPublish,
        byRelease: b.release?.cause === "app_release",
        rebuild: b.rebuildOf !== null && b.rebuildOf !== undefined,
        only: b.release?.only ?? null,
        failure: b.failure ? { code: b.failure.code, stage: b.failure.stage ?? null } : null,
        createdAt: b.createdAt,
        startedAt: b.startedAt,
        finishedAt: b.finishedAt,
      }))
      .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime() || a.id.localeCompare(b.id))
      .map(clone);
  }

  async listPublishingFacts(): Promise<PublishingFact[]> {
    return [...this.publishingRequests.values()]
      .filter((r) => this.apps.has(r.appId))
      .map((r): PublishingFact => {
        const stores: PublishingFact["stores"] = {};
        for (const store of ["android", "ios", "galaxy", "huawei", "xiaomi"] as const) {
          const track = r[store];
          if (track) stores[store] = { status: track.status, updatedAt: track.updatedAt };
        }
        return { appId: r.appId, clientId: r.clientId, mode: r.mode, requestedAt: r.requestedAt, stores };
      })
      .sort((a, b) => a.appId.localeCompare(b.appId))
      .map(clone);
  }

  async listCommissionFacts(since: Date): Promise<CommissionFact[]> {
    return this.marketplaceSales()
      .filter((o) => o.paidAt!.getTime() >= since.getTime())
      .map((o) => clone({ appId: o.appId, commissionCents: o.commissionCents!, totalCents: o.totalCents, currency: o.currency, status: o.status, paidAt: o.paidAt! }))
      .sort((a, b) => a.paidAt.getTime() - b.paidAt.getTime());
  }

  private usageRows(query: UsageQuery) {
    const apps = new Set(query.appIds);
    return [...this.analyticsDaily.values()].filter((r) => apps.has(r.appId) && r.day >= query.from && r.day <= query.to && query.metrics.includes(r.metric));
  }

  async sumUsageByDay(query: UsageQuery): Promise<UsageByDay[]> {
    const sums = new Map<string, UsageByDay>();
    for (const r of this.usageRows(query)) {
      const key = `${r.day} ${r.metric}`;
      const sum = sums.get(key);
      if (sum) sum.value += r.value;
      else sums.set(key, { day: r.day, metric: r.metric, value: r.value });
    }
    return [...sums.values()].sort((a, b) => a.day.localeCompare(b.day) || a.metric.localeCompare(b.metric));
  }

  async sumUsageByKey(query: UsageQuery & { limit?: number }): Promise<UsageByKey[]> {
    const sums = new Map<string, UsageByKey & { of: Set<string> }>();
    for (const r of this.usageRows(query)) {
      const key = `${r.metric} ${r.key}`;
      const sum = sums.get(key) ?? { metric: r.metric, key: r.key, label: null, value: 0, apps: 0, of: new Set<string>() };
      sum.value += r.value;
      sum.of.add(r.appId);
      if (r.label && (!sum.label || r.label > sum.label)) sum.label = r.label;
      sums.set(key, sum);
    }
    return [...sums.values()]
      .map(({ of, ...sum }) => ({ ...sum, apps: of.size }))
      .sort((a, b) => b.value - a.value || a.key.localeCompare(b.key))
      .slice(0, query.limit ?? Infinity);
  }

  async sumUsageByApp(query: UsageQuery): Promise<UsageByApp[]> {
    const sums = new Map<string, UsageByApp>();
    for (const r of this.usageRows(query)) {
      const key = `${r.appId} ${r.metric}`;
      const sum = sums.get(key);
      if (sum) sum.value += r.value;
      else sums.set(key, { appId: r.appId, metric: r.metric, value: r.value });
    }
    return [...sums.values()].sort((a, b) => a.appId.localeCompare(b.appId) || a.metric.localeCompare(b.metric));
  }

  async latestUsageByApp({ metric, ...query }: Omit<UsageQuery, "metrics"> & { metric: AnalyticsMetric }): Promise<(UsageByApp & { day: string })[]> {
    const last = new Map<string, UsageByApp & { day: string }>();
    for (const r of this.usageRows({ ...query, metrics: [metric] })) if (r.key === "" && r.day > (last.get(r.appId)?.day ?? "")) last.set(r.appId, { appId: r.appId, metric, day: r.day, value: r.value });
    return [...last.values()].sort((a, b) => a.appId.localeCompare(b.appId));
  }

  async sumCrashRuns(input: { appIds: string[]; from: string; to: string; by: "day" | "app" }): Promise<CrashRuns[]> {
    const sums = new Map<string, CrashRuns>();
    for (const [id, runs] of this.crashRuns) {
      const [appId = "", day = ""] = id.split(":");
      if (!input.appIds.includes(appId) || day < input.from || day > input.to) continue;
      const key = input.by === "day" ? day : appId;
      const sum = sums.get(key) ?? { key, sessions: 0, crashed: 0 };
      sums.set(key, { key, sessions: sum.sessions + runs.sessions, crashed: sum.crashed + runs.crashed });
    }
    return [...sums.values()].sort((a, b) => a.key.localeCompare(b.key));
  }

  async countMailSentByHour(input: { campaignIds: string[]; from: Date; to: Date }): Promise<MailHour[]> {
    const sent = [...this.mailRecipients.values()].filter((r) => r.status === "sent" && r.sentAt && input.campaignIds.includes(r.campaignId) && within(r.sentAt, input.from, input.to));
    return byHour(sent.map((r) => ({ name: r.campaignId, at: r.sentAt! }))).map(({ name, ...row }) => ({ campaignId: name, ...row }));
  }

  async mailTotals(campaignIds: string[]): Promise<MailTotals> {
    const recipients = new Map<string, MailTotals["recipients"][number]>();
    for (const r of this.mailRecipients.values()) {
      if (!campaignIds.includes(r.campaignId)) continue;
      const key = `${r.campaignId} ${r.status}`;
      const row = recipients.get(key) ?? { campaignId: r.campaignId, status: r.status, count: 0 };
      recipients.set(key, { ...row, count: row.count + 1 });
    }
    const events = new Map<string, MailTotals["events"][number] & { who: Set<string> }>();
    for (const e of this.mailEvents) {
      if (!campaignIds.includes(e.campaignId)) continue;
      const key = `${e.campaignId} ${e.kind}`;
      const row = events.get(key) ?? { campaignId: e.campaignId, kind: e.kind, count: 0, people: 0, who: new Set<string>() };
      row.who.add(e.email);
      events.set(key, { ...row, count: row.count + 1, people: row.who.size });
    }
    return { recipients: [...recipients.values()], events: [...events.values()].map(({ who: _who, ...row }) => (void _who, row)) };
  }

  async countNoticeMails(input: { from: Date; to: Date; exceptClientId: string | null }): Promise<NoticeMailHour[]> {
    const sent = [...this.ownerNotices.values()].filter((n) => n.emailedAt && n.clientId !== input.exceptClientId && within(n.emailedAt, input.from, input.to));
    return byHour(sent.map((n) => ({ name: n.kind, at: n.emailedAt! }))).map(({ name, ...row }) => ({ kind: name, ...row }));
  }

  // 78.3 Watching: kept under no client or app.
  private jobRuns = new Map<number, { run: JobRun }>();
  private nextJobRunId = 1;
  private teamAlerts = new Map<string, { alert: TeamAlert }>();

  async startJobRun(job: WatchedJob, startedAt: Date): Promise<number> {
    const id = this.nextJobRunId++;
    this.jobRuns.set(id, { run: { id, job, startedAt, finishedAt: null, ok: null, summary: null, error: null } });
    return id;
  }

  async finishJobRun(id: number, result: { finishedAt: Date; ok: boolean; summary: string | null; error: string | null }): Promise<void> {
    const row = this.jobRuns.get(id);
    if (row) row.run = { ...row.run, ...result };
  }

  async listJobRuns(input: { job?: WatchedJob; limit: number }): Promise<JobRun[]> {
    return [...this.jobRuns.values()]
      .map((r) => r.run)
      .filter((r) => !input.job || r.job === input.job)
      .sort((a, b) => b.startedAt.getTime() - a.startedAt.getTime() || b.id - a.id)
      .slice(0, input.limit)
      .map(clone);
  }

  async lastGoodJobRuns(): Promise<Partial<Record<WatchedJob, Date>>> {
    const last: Partial<Record<WatchedJob, Date>> = {};
    for (const { run } of this.jobRuns.values()) {
      if (run.ok && run.finishedAt && (!last[run.job] || run.finishedAt.getTime() > last[run.job]!.getTime())) last[run.job] = run.finishedAt;
    }
    return last;
  }

  async deleteJobRunsBefore(before: Date): Promise<number> {
    let deleted = 0;
    for (const [id, { run }] of this.jobRuns) {
      if (run.startedAt.getTime() < before.getTime()) {
        this.jobRuns.delete(id);
        deleted++;
      }
    }
    return deleted;
  }

  async raiseTeamAlert(input: Pick<TeamAlert, "kind" | "key" | "title" | "detail" | "link">, now: Date): Promise<{ alert: TeamAlert; created: boolean }> {
    const open = [...this.teamAlerts.values()].find((r) => r.alert.key === input.key && !r.alert.resolvedAt);
    if (open) {
      open.alert = { ...open.alert, title: input.title, detail: input.detail, link: input.link, count: open.alert.count + 1, lastSeenAt: now };
      return { alert: clone(open.alert), created: false };
    }
    const alert: TeamAlert = { id: newId(), ...input, count: 1, createdAt: now, lastSeenAt: now, resolvedAt: null, resolvedBy: null, emailedAt: null };
    this.teamAlerts.set(alert.id, { alert });
    return { alert: clone(alert), created: true };
  }

  async markTeamAlertEmailed(id: string, at: Date): Promise<void> {
    const row = this.teamAlerts.get(id);
    if (row) row.alert = { ...row.alert, emailedAt: at };
  }

  async listTeamAlerts(input: { open: boolean; limit: number }): Promise<TeamAlert[]> {
    return [...this.teamAlerts.values()]
      .map((r) => r.alert)
      .filter((a) => (input.open ? !a.resolvedAt : Boolean(a.resolvedAt)))
      .sort((a, b) => (input.open ? b.lastSeenAt.getTime() - a.lastSeenAt.getTime() : b.resolvedAt!.getTime() - a.resolvedAt!.getTime()))
      .slice(0, input.limit)
      .map(clone);
  }

  async countOpenTeamAlerts(): Promise<number> {
    return [...this.teamAlerts.values()].filter((r) => !r.alert.resolvedAt).length;
  }

  async resolveTeamAlert(id: string, by: string, now: Date): Promise<boolean> {
    const row = this.teamAlerts.get(id);
    if (!row || row.alert.resolvedAt) return false;
    row.alert = { ...row.alert, resolvedAt: now, resolvedBy: by };
    return true;
  }

  async resolveTeamAlertsExcept(kind: TeamAlertKind, keep: string[], by: string, now: Date): Promise<number> {
    let closed = 0;
    for (const row of this.teamAlerts.values()) {
      if (row.alert.kind === kind && !row.alert.resolvedAt && !keep.includes(row.alert.key)) {
        row.alert = { ...row.alert, resolvedAt: now, resolvedBy: by };
        closed++;
      }
    }
    return closed;
  }

  // 78.4 Errors per app: kept under their client and app, so their deletion takes them (as in MySQL).
  private appErrors = new Map<string, AppError>();

  async recordAppError(input: Pick<AppError, "clientId" | "appId" | "source" | "code" | "message">, now: Date): Promise<void> {
    if (!this.clients.has(input.clientId) || (input.appId && !this.apps.has(input.appId) && !this.deletedApps.has(input.appId))) return;
    const found = [...this.appErrors.values()].find((e) => e.clientId === input.clientId && e.appId === input.appId && e.source === input.source && e.code === input.code);
    if (found) {
      this.appErrors.set(found.id, { ...found, message: input.message, count: found.count + 1, lastAt: now });
      return;
    }
    const error: AppError = { id: newId(), ...input, count: 1, firstAt: now, lastAt: now };
    this.appErrors.set(error.id, error);
  }

  async listAppErrors(input: { clientId?: string; appId?: string; since?: Date; limit: number }): Promise<AppError[]> {
    return [...this.appErrors.values()]
      .filter((e) => (!input.clientId || e.clientId === input.clientId) && (!input.appId || e.appId === input.appId) && (!input.since || e.lastAt.getTime() >= input.since.getTime()))
      .sort((a, b) => b.lastAt.getTime() - a.lastAt.getTime())
      .slice(0, input.limit)
      .map(clone);
  }

  async deleteAppErrorsBefore(before: Date): Promise<number> {
    let deleted = 0;
    for (const [id, e] of this.appErrors) {
      if (e.lastAt.getTime() < before.getTime()) {
        this.appErrors.delete(id);
        deleted++;
      }
    }
    return deleted;
  }

  // 79.2 Every string in every collection of the store, wherever it is in its row.
  async listCellsToRekey(input: { currentKeyId: string; after: string | null; limit: number }): Promise<{ cells: RekeyCell[]; next: string | null }> {
    const cells: RekeyCell[] = [];
    // Kept across pages (a cell listed earlier is still written back); each slot reads its value when used.
    const slots = rekeySlots.get(this) ?? new Map<string, { get(): unknown; set(text: string): void }>();
    const isPlain = (v: unknown): v is object => typeof v === "object" && v !== null && !(v instanceof Date) && !Buffer.isBuffer(v);
    const walk = (holder: unknown, path: string, found: (column: string, slot: { get(): unknown; set(text: string): void }) => void): void => {
      const visit = (value: unknown, column: string, get: () => unknown, set: (text: string) => void) => {
        if (typeof value === "string") {
          if (needsRekey(value, input.currentKeyId)) found(column, { get, set });
        } else if (isPlain(value)) walk(value, column, found);
      };
      if (holder instanceof Map) {
        for (const [k, v] of holder) visit(v, `${path}/${String(k)}`, () => holder.get(k), (text) => holder.set(k, text));
      } else if (Array.isArray(holder)) {
        holder.forEach((v, i) => visit(v, `${path}/${i}`, () => holder[i], (text) => (holder[i] = text)));
      } else if (isPlain(holder)) {
        const record = holder as Record<string, unknown>;
        for (const k of Object.keys(record)) visit(record[k], `${path}/${k}`, () => record[k], (text) => (record[k] = text));
      }
    };
    for (const table of Object.keys(this).sort()) {
      const collection = (this as unknown as Record<string, unknown>)[table];
      const rows: [unknown, unknown][] = collection instanceof Map ? [...collection.entries()] : Array.isArray(collection) ? collection.map((v, i) => [i, v]) : [];
      for (const [rowKey, row] of rows) {
        const key = JSON.stringify(rowKey);
        const holder = collection as Map<unknown, unknown> | unknown[];
        const found = (column: string, slot: { get(): unknown; set(text: string): void }) => {
          const text = slot.get() as string;
          const cell: RekeyCell = { table, column, key, text, candidates: candidatesIn([rowKey, row]) };
          cells.push(cell);
          slots.set(slotId(cell), slot);
        };
        if (typeof row === "string") {
          if (needsRekey(row, input.currentKeyId))
            found("", {
              get: () => (holder instanceof Map ? holder.get(rowKey) : holder[rowKey as number]),
              set: (text) => (holder instanceof Map ? holder.set(rowKey, text) : (holder[rowKey as number] = text)),
            });
        } else walk(row, "", found);
      }
    }
    rekeySlots.set(this, slots);
    // In order of where they are: cells moved since drop out without moving the others.
    const rest = cells.sort((a, b) => (slotId(a) < slotId(b) ? -1 : 1)).filter((c) => input.after === null || slotId(c) > input.after);
    const page = rest.slice(0, input.limit);
    return { cells: page.map(clone), next: rest.length > page.length ? slotId(page[page.length - 1]!) : null };
  }

  async updateRekeyedCell(cell: RekeyCell, text: string): Promise<boolean> {
    const slot = rekeySlots.get(this)?.get(slotId(cell));
    if (!slot || slot.get() !== cell.text) return false;
    slot.set(text);
    return true;
  }

  private sortedMilestones(): ClientMilestone[] {
    return [...this.milestones.values()].map((r) => clone(r.milestone)).sort((a, b) => a.at.getTime() - b.at.getTime() || a.kind.localeCompare(b.kind));
  }


  /** Every table holding rows, but the records that outlive what they name (no foreign keys in MySQL). */
  private tables(): { rows(): Record<string, unknown>[]; remove(match: (row: Record<string, unknown>) => boolean): void }[] {
    // 106.11 The designers' ledger and payouts are kept like sales (no foreign key in MySQL either), whoever's account goes; 92.13 a campaign's list too.
    const kept = new Set<unknown>([this.appDeletions, this.keptBilling, this.accountDeletions, this.auditEntries, this.deletedApps, this.apps, this.platformSettings, this.designerLedger, this.designerPayouts, this.agencyLedger, this.agencySales, this.mailRecipients]);
    const tables: { rows(): Record<string, unknown>[]; remove(match: (row: Record<string, unknown>) => boolean): void }[] = [];
    const isRow = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !(value instanceof Map) && !(value instanceof Set);
    for (const key of Object.keys(this) as (keyof this)[]) {
      const value = this[key] as unknown;
      if (kept.has(value)) continue;
      if (value instanceof Map) {
        const map = value as Map<unknown, unknown>;
        tables.push({
          rows: () => [...map.values()].filter(isRow),
          remove: (match) => {
            for (const [k, row] of map) if (isRow(row) && match(row)) map.delete(k);
          },
        });
      } else if (Array.isArray(value)) {
        tables.push({
          rows: () => (this[key] as unknown[]).filter(isRow),
          remove: (match) => {
            (this as Record<keyof this, unknown>)[key] = (this[key] as unknown[]).filter((row) => !(isRow(row) && match(row)));
          },
        });
      }
    }
    return tables;
  }

  /** Deletes an app and its rows as `on delete cascade` does; its plan payments stay, without their app (`set null`). */
  private cascadeApp(appId: string): void {
    for (const [id, payment] of this.planPayments) if (payment.appId === appId) this.planPayments.set(id, { ...payment, appId: null });
    for (const e of this.agencyLedger) if (e.appId === appId) e.appId = null;
    for (const sale of this.agencySales.values()) if (sale.appId === appId) sale.appId = null;
    for (const license of this.licenses.values()) if (license.appId === appId) this.activations.delete(license.id);
    for (const table of this.tables()) table.remove((row) => row.appId === appId);
    this.apps.delete(appId);
    this.deletedApps.delete(appId);
  }

  // 113.9 Universities

  /** Keyed by app; each row carries its appId. */
  private uniSettings = new Map<string, UniSettings & { appId: string }>();
  private uniFaculties = new Map<number, UniFaculty>();
  private uniDepartments = new Map<number, UniDepartment>();
  private uniPrograms = new Map<number, UniProgram>();
  private uniCourses = new Map<number, UniCourse>();
  private uniTerms = new Map<number, UniTerm>();
  private uniSections = new Map<number, UniSection>();
  /** Keyed by the student's id. */
  private uniStudents = new Map<number, UniStudent>();
  /** Keyed `termId:studentId`. */
  private uniRegistrations = new Map<string, UniRegistration>();
  private uniEnrolments = new Map<number, UniEnrolment>();
  /** Keyed `sectionId:studentId:date`. */
  private uniAttendance = new Map<string, UniAttendance>();
  private nextUniId = 1;

  private dropUniPerson(appId: string, id: number): void {
    this.uniStudents.delete(id);
    for (const s of this.uniStudents.values()) if (s.appId === appId && s.advisorId === id) s.advisorId = null;
    for (const s of this.uniSections.values()) if (s.appId === appId && s.lecturerId === id) s.lecturerId = null;
    for (const [key, r] of this.uniRegistrations) if (r.studentId === id) this.uniRegistrations.delete(key);
    for (const [key, e] of this.uniEnrolments) if (e.studentId === id) this.uniEnrolments.delete(key);
    for (const [key, a] of this.uniAttendance) if (a.studentId === id) this.uniAttendance.delete(key);
  }

  async getUniSettings(appId: string): Promise<UniSettings | null> {
    const found = this.uniSettings.get(appId);
    if (!found) return null;
    const { appId: _appId, ...settings } = clone(found);
    void _appId;
    return settings;
  }

  async saveUniSettings(appId: string, settings: UniSettings): Promise<void> {
    this.uniSettings.set(appId, { ...clone(settings), appId });
  }

  private byName<T extends { name: string; id: number }>(rows: Iterable<T>, appId: string): T[] {
    return [...rows].filter((r) => (r as T & { appId: string }).appId === appId).sort((a, b) => a.name.localeCompare(b.name) || a.id - b.id).map(clone);
  }

  async listUniFaculties(appId: string): Promise<UniFaculty[]> {
    return this.byName(this.uniFaculties.values(), appId);
  }

  async saveUniFaculty(input: Pick<UniFaculty, "appId" | "name" | "code"> & { id: number | null }, now: Date): Promise<UniFaculty | null> {
    if (input.id === null) {
      const made: UniFaculty = { id: this.nextUniId++, appId: input.appId, name: input.name, code: input.code, createdAt: now };
      this.uniFaculties.set(made.id, clone(made));
      return made;
    }
    const found = this.uniFaculties.get(input.id);
    if (!found || found.appId !== input.appId) return null;
    const next = { ...found, name: input.name, code: input.code };
    this.uniFaculties.set(found.id, clone(next));
    return next;
  }

  async deleteUniFaculty(appId: string, id: number): Promise<void> {
    const found = this.uniFaculties.get(id);
    if (!found || found.appId !== appId) return;
    this.uniFaculties.delete(id);
    for (const d of [...this.uniDepartments.values()]) if (d.facultyId === id) await this.deleteUniDepartment(appId, d.id);
  }

  async listUniDepartments(appId: string): Promise<UniDepartment[]> {
    return this.byName(this.uniDepartments.values(), appId);
  }

  async saveUniDepartment(input: Pick<UniDepartment, "appId" | "facultyId" | "name" | "code"> & { id: number | null }, now: Date): Promise<UniDepartment | null> {
    if (this.uniFaculties.get(input.facultyId)?.appId !== input.appId) return null;
    if (input.id === null) {
      const made: UniDepartment = { id: this.nextUniId++, appId: input.appId, facultyId: input.facultyId, name: input.name, code: input.code, createdAt: now };
      this.uniDepartments.set(made.id, clone(made));
      return made;
    }
    const found = this.uniDepartments.get(input.id);
    if (!found || found.appId !== input.appId) return null;
    const next = { ...found, facultyId: input.facultyId, name: input.name, code: input.code };
    this.uniDepartments.set(found.id, clone(next));
    return next;
  }

  async deleteUniDepartment(appId: string, id: number): Promise<void> {
    const found = this.uniDepartments.get(id);
    if (!found || found.appId !== appId) return;
    this.uniDepartments.delete(id);
    for (const p of [...this.uniPrograms.values()]) if (p.departmentId === id) await this.deleteUniProgram(appId, p.id);
    for (const c of this.uniCourses.values()) if (c.departmentId === id) c.departmentId = null;
  }

  async listUniPrograms(appId: string): Promise<UniProgram[]> {
    return this.byName(this.uniPrograms.values(), appId);
  }

  async saveUniProgram(input: Omit<UniProgram, "id" | "createdAt" | "updatedAt"> & { id: number | null }, now: Date): Promise<UniProgram | null> {
    if (this.uniDepartments.get(input.departmentId)?.appId !== input.appId) return null;
    const { id, ...fields } = clone(input);
    if (id === null) {
      const made: UniProgram = { ...fields, id: this.nextUniId++, createdAt: now, updatedAt: now };
      this.uniPrograms.set(made.id, clone(made));
      return made;
    }
    const found = this.uniPrograms.get(id);
    if (!found || found.appId !== input.appId) return null;
    const next = { ...found, ...fields, updatedAt: now };
    this.uniPrograms.set(id, clone(next));
    return next;
  }

  async deleteUniProgram(appId: string, id: number): Promise<void> {
    const found = this.uniPrograms.get(id);
    if (!found || found.appId !== appId) return;
    this.uniPrograms.delete(id);
    for (const s of this.uniStudents.values()) if (s.programId === id) s.programId = null;
  }

  async listUniCourses(appId: string): Promise<UniCourse[]> {
    return [...this.uniCourses.values()].filter((c) => c.appId === appId).sort((a, b) => a.code.localeCompare(b.code) || a.id - b.id).map(clone);
  }

  async saveUniCourse(
    input: Omit<UniCourse, "id" | "createdAt" | "updatedAt"> & { id: number | null },
    now: Date,
  ): Promise<{ ok: true; course: UniCourse } | { ok: false; reason: "duplicate" | "not_found" }> {
    const { id, ...fields } = clone(input);
    if ([...this.uniCourses.values()].some((c) => c.appId === input.appId && c.id !== id && c.code.toLowerCase() === input.code.toLowerCase())) return { ok: false, reason: "duplicate" };
    if (id === null) {
      const made: UniCourse = { ...fields, id: this.nextUniId++, createdAt: now, updatedAt: now };
      this.uniCourses.set(made.id, clone(made));
      return { ok: true, course: made };
    }
    const found = this.uniCourses.get(id);
    if (!found || found.appId !== input.appId) return { ok: false, reason: "not_found" };
    const next = { ...found, ...fields, updatedAt: now };
    this.uniCourses.set(id, clone(next));
    return { ok: true, course: next };
  }

  async deleteUniCourse(appId: string, id: number): Promise<void> {
    const found = this.uniCourses.get(id);
    if (!found || found.appId !== appId) return;
    this.uniCourses.delete(id);
    for (const s of [...this.uniSections.values()]) if (s.courseId === id) await this.deleteUniSection(appId, s.id);
  }

  async listUniTerms(appId: string): Promise<UniTerm[]> {
    return [...this.uniTerms.values()].filter((t) => t.appId === appId).sort((a, b) => b.startsOn.localeCompare(a.startsOn) || b.id - a.id).map(clone);
  }

  async saveUniTerm(input: Omit<UniTerm, "id" | "createdAt"> & { id: number | null }, now: Date): Promise<UniTerm | null> {
    const { id, ...fields } = clone(input);
    if (id === null) {
      const made: UniTerm = { ...fields, id: this.nextUniId++, createdAt: now };
      this.uniTerms.set(made.id, clone(made));
      return made;
    }
    const found = this.uniTerms.get(id);
    if (!found || found.appId !== input.appId) return null;
    const next = { ...found, ...fields };
    this.uniTerms.set(id, clone(next));
    return next;
  }

  async deleteUniTerm(appId: string, id: number): Promise<void> {
    const found = this.uniTerms.get(id);
    if (!found || found.appId !== appId) return;
    this.uniTerms.delete(id);
    for (const s of [...this.uniSections.values()]) if (s.termId === id) await this.deleteUniSection(appId, s.id);
    for (const [key, r] of this.uniRegistrations) if (r.termId === id) this.uniRegistrations.delete(key);
  }

  async listUniSections(appId: string, filter: { termId?: number; courseId?: number; lecturerId?: number; ids?: number[] } = {}): Promise<UniSection[]> {
    return [...this.uniSections.values()]
      .filter(
        (s) =>
          s.appId === appId &&
          (filter.termId === undefined || s.termId === filter.termId) &&
          (filter.courseId === undefined || s.courseId === filter.courseId) &&
          (filter.lecturerId === undefined || s.lecturerId === filter.lecturerId) &&
          (!filter.ids || filter.ids.includes(s.id)),
      )
      .sort((a, b) => a.courseId - b.courseId || a.code.localeCompare(b.code) || a.id - b.id)
      .map(clone);
  }

  async getUniSection(appId: string, id: number): Promise<UniSection | null> {
    const found = this.uniSections.get(id);
    return found && found.appId === appId ? clone(found) : null;
  }

  async saveUniSection(input: Omit<UniSection, "id" | "createdAt" | "updatedAt"> & { id: number | null }, now: Date): Promise<UniSection | null> {
    if (this.uniTerms.get(input.termId)?.appId !== input.appId || this.uniCourses.get(input.courseId)?.appId !== input.appId) return null;
    const { id, ...fields } = clone(input);
    if (id === null) {
      const made: UniSection = { ...fields, id: this.nextUniId++, createdAt: now, updatedAt: now };
      this.uniSections.set(made.id, clone(made));
      return made;
    }
    const found = this.uniSections.get(id);
    if (!found || found.appId !== input.appId) return null;
    const next = { ...found, ...fields, updatedAt: now };
    this.uniSections.set(id, clone(next));
    return next;
  }

  async deleteUniSection(appId: string, id: number): Promise<void> {
    const found = this.uniSections.get(id);
    if (!found || found.appId !== appId) return;
    this.uniSections.delete(id);
    for (const [key, e] of this.uniEnrolments) if (e.sectionId === id) this.uniEnrolments.delete(key);
    for (const [key, a] of this.uniAttendance) if (a.sectionId === id) this.uniAttendance.delete(key);
  }

  async listUniStudents(appId: string, filter: { studentIds?: number[]; advisorId?: number; programId?: number } = {}): Promise<UniStudent[]> {
    return [...this.uniStudents.values()]
      .filter(
        (s) =>
          s.appId === appId &&
          (!filter.studentIds || filter.studentIds.includes(s.studentId)) &&
          (filter.advisorId === undefined || s.advisorId === filter.advisorId) &&
          (filter.programId === undefined || s.programId === filter.programId),
      )
      .sort((a, b) => a.studentId - b.studentId)
      .map(clone);
  }

  async saveUniStudent(row: UniStudent): Promise<void> {
    const person = this.schoolPeople.get(row.studentId);
    if (!person || person.appId !== row.appId || person.role !== "student") return;
    this.uniStudents.set(row.studentId, clone(row));
  }

  async listUniRegistrations(appId: string, filter: { termId?: number; studentId?: number; studentIds?: number[]; status?: UniRegistrationStatus }): Promise<UniRegistration[]> {
    return [...this.uniRegistrations.values()]
      .filter(
        (r) =>
          r.appId === appId &&
          (filter.termId === undefined || r.termId === filter.termId) &&
          (filter.studentId === undefined || r.studentId === filter.studentId) &&
          (!filter.studentIds || filter.studentIds.includes(r.studentId)) &&
          (filter.status === undefined || r.status === filter.status),
      )
      .sort((a, b) => (a.submittedAt?.getTime() ?? 0) - (b.submittedAt?.getTime() ?? 0) || a.studentId - b.studentId)
      .map(clone);
  }

  async saveUniRegistration(row: UniRegistration): Promise<void> {
    if (this.uniTerms.get(row.termId)?.appId !== row.appId || this.schoolPeople.get(row.studentId)?.appId !== row.appId) return;
    this.uniRegistrations.set(`${row.termId}:${row.studentId}`, clone(row));
  }

  async listUniEnrolments(appId: string, filter: { termId?: number; sectionId?: number; sectionIds?: number[]; studentId?: number; statuses?: UniEnrolmentStatus[] }): Promise<UniEnrolment[]> {
    return [...this.uniEnrolments.values()]
      .filter(
        (e) =>
          e.appId === appId &&
          (filter.termId === undefined || e.termId === filter.termId) &&
          (filter.sectionId === undefined || e.sectionId === filter.sectionId) &&
          (!filter.sectionIds || filter.sectionIds.includes(e.sectionId)) &&
          (filter.studentId === undefined || e.studentId === filter.studentId) &&
          (!filter.statuses || filter.statuses.includes(e.status)),
      )
      .sort((a, b) => a.addedAt.getTime() - b.addedAt.getTime() || a.id - b.id)
      .map(clone);
  }

  async createUniEnrolment(input: Omit<UniEnrolment, "id">): Promise<UniEnrolment | null> {
    const section = this.uniSections.get(input.sectionId);
    if (!section || section.appId !== input.appId || this.schoolPeople.get(input.studentId)?.appId !== input.appId) return null;
    if ([...this.uniEnrolments.values()].some((e) => e.sectionId === input.sectionId && e.studentId === input.studentId)) return null;
    const made: UniEnrolment = { ...clone(input), id: this.nextUniId++ };
    this.uniEnrolments.set(made.id, clone(made));
    return made;
  }

  async updateUniEnrolment(
    appId: string,
    id: number,
    patch: Partial<Pick<UniEnrolment, "status" | "addedBy" | "addedAt" | "droppedAt" | "grade" | "mark" | "gradedAt">>,
    now: Date,
  ): Promise<boolean> {
    const found = this.uniEnrolments.get(id);
    if (!found || found.appId !== appId) return false;
    this.uniEnrolments.set(id, { ...found, ...clone(patch), updatedAt: now });
    return true;
  }

  async listUniAttendance(appId: string, filter: { sectionId?: number; studentId?: number; from?: string; to?: string }): Promise<UniAttendance[]> {
    return [...this.uniAttendance.values()]
      .filter(
        (a) =>
          a.appId === appId &&
          (filter.sectionId === undefined || a.sectionId === filter.sectionId) &&
          (filter.studentId === undefined || a.studentId === filter.studentId) &&
          (filter.from === undefined || a.date >= filter.from) &&
          (filter.to === undefined || a.date <= filter.to),
      )
      .sort((a, b) => a.date.localeCompare(b.date) || a.studentId - b.studentId)
      .map(clone);
  }

  async saveUniAttendance(rows: UniAttendance[]): Promise<void> {
    for (const row of rows) {
      if (this.uniSections.get(row.sectionId)?.appId !== row.appId) continue;
      this.uniAttendance.set(`${row.sectionId}:${row.studentId}:${row.date}`, clone(row));
    }
  }

  // 114 Email campaigns
  private mailCampaigns = new Map<string, MailCampaign>();
  private mailSegments = new Map<string, MailSegment>();
  private mailTemplates = new Map<string, MailTemplate>();
  private mailRecipients = new Map<number, MailRecipient>();
  private mailRecipientSeq = 0;
  private mailEvents: MailEvent[] = [];
  private mailSuppressions = new Map<string, MailSuppression>();
  private mailRuns: MailRun[] = [];

  async listMailCampaigns(filter: { archived?: boolean } = {}): Promise<MailCampaign[]> {
    return [...this.mailCampaigns.values()]
      .filter((c) => c.archived === Boolean(filter.archived))
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .map(clone);
  }

  async getMailCampaign(id: string): Promise<MailCampaign | null> {
    const found = this.mailCampaigns.get(id);
    return found ? clone(found) : null;
  }

  async saveMailCampaign(campaign: MailCampaign): Promise<void> {
    this.mailCampaigns.set(campaign.id, clone(campaign));
  }

  async setMailCampaignStatus(
    id: string,
    from: MailCampaignStatus[],
    patch: Partial<Pick<MailCampaign, "startedAt" | "finishedAt" | "recipients" | "scheduledAt" | "timeZone" | "updatedAt">> & { status: MailCampaignStatus },
  ): Promise<boolean> {
    const found = this.mailCampaigns.get(id);
    if (!found || !from.includes(found.status)) return false;
    Object.assign(found, clone(patch));
    return true;
  }

  async deleteMailCampaign(id: string): Promise<void> {
    this.mailCampaigns.delete(id);
    for (const [key, row] of this.mailRecipients) if (row.campaignId === id) this.mailRecipients.delete(key);
    this.mailEvents = this.mailEvents.filter((e) => e.campaignId !== id);
    this.mailRuns = this.mailRuns.filter((r) => r.campaignId !== id);
  }

  async listMailSegments(): Promise<MailSegment[]> {
    return [...this.mailSegments.values()].sort((a, b) => a.name.localeCompare(b.name)).map(clone);
  }

  async saveMailSegment(segment: MailSegment): Promise<void> {
    this.mailSegments.set(segment.id, clone(segment));
  }

  async deleteMailSegment(id: string): Promise<void> {
    this.mailSegments.delete(id);
  }

  async listMailTemplates(): Promise<MailTemplate[]> {
    return [...this.mailTemplates.values()].sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime()).map(clone);
  }

  async getMailTemplate(id: string): Promise<MailTemplate | null> {
    const found = this.mailTemplates.get(id);
    return found ? clone(found) : null;
  }

  async saveMailTemplate(template: MailTemplate): Promise<void> {
    this.mailTemplates.set(template.id, clone(template));
  }

  async deleteMailTemplate(id: string): Promise<void> {
    this.mailTemplates.delete(id);
  }

  async addMailRecipients(rows: Omit<MailRecipient, "id">[]): Promise<number> {
    const taken = new Set([...this.mailRecipients.values()].map((r) => `${r.campaignId}\n${r.email}`));
    let added = 0;
    for (const row of rows) {
      const key = `${row.campaignId}\n${row.email}`;
      if (taken.has(key) || !this.mailCampaigns.has(row.campaignId)) continue;
      taken.add(key);
      const id = ++this.mailRecipientSeq;
      this.mailRecipients.set(id, { ...clone(row), id });
      added += 1;
    }
    return added;
  }

  async getMailRecipient(id: number): Promise<MailRecipient | null> {
    const found = this.mailRecipients.get(id);
    return found ? clone(found) : null;
  }

  async listMailRecipients(campaignId: string, filter: { status?: MailRecipientStatus; query?: string; offset: number; limit: number }): Promise<{ items: MailRecipient[]; total: number }> {
    const query = filter.query?.trim().toLowerCase();
    const rows = [...this.mailRecipients.values()]
      .filter((r) => r.campaignId === campaignId && (!filter.status || r.status === filter.status) && (!query || r.email.includes(query) || r.name.toLowerCase().includes(query)))
      .sort((a, b) => a.id - b.id);
    return { items: rows.slice(filter.offset, filter.offset + filter.limit).map(clone), total: rows.length };
  }

  async countMailRecipients(campaignId: string): Promise<Record<MailRecipientStatus, number>> {
    const counts: Record<MailRecipientStatus, number> = { queued: 0, sending: 0, sent: 0, failed: 0, skipped: 0 };
    for (const r of this.mailRecipients.values()) if (r.campaignId === campaignId) counts[r.status] += 1;
    return counts;
  }

  async claimMailRecipients(campaignId: string, claim: string, limit: number, now: Date, leaseUntil: Date): Promise<MailRecipient[]> {
    const due = [...this.mailRecipients.values()]
      .filter((r) => r.campaignId === campaignId && r.status === "queued" && (!r.nextAttemptAt || r.nextAttemptAt.getTime() <= now.getTime()))
      .sort((a, b) => a.id - b.id)
      .slice(0, Math.max(0, limit));
    for (const r of due) Object.assign(r, { status: "sending", claim, leaseUntil: new Date(leaseUntil) });
    return due.map(clone);
  }

  async finishMailRecipient(id: number, claim: string, patch: Pick<MailRecipient, "status" | "error" | "nextAttemptAt" | "sentAt" | "attempts">): Promise<boolean> {
    const found = this.mailRecipients.get(id);
    if (!found || found.status !== "sending" || found.claim !== claim) return false;
    Object.assign(found, clone(patch), { claim: null, leaseUntil: null });
    return true;
  }

  async expireMailRecipientClaims(campaignId: string, now: Date): Promise<number> {
    let count = 0;
    for (const r of this.mailRecipients.values()) {
      if (r.campaignId !== campaignId || r.status !== "sending" || !r.leaseUntil || r.leaseUntil.getTime() > now.getTime()) continue;
      Object.assign(r, { status: "failed", error: "interrupted", claim: null, leaseUntil: null, nextAttemptAt: null });
      count += 1;
    }
    return count;
  }

  async countMailSentSince(campaignId: string, since: Date): Promise<number> {
    let count = 0;
    for (const r of this.mailRecipients.values()) if (r.campaignId === campaignId && r.sentAt && r.sentAt.getTime() >= since.getTime()) count += 1;
    return count;
  }

  async skipMailRecipients(campaignId: string, statuses: MailRecipientStatus[], reason: string): Promise<number> {
    let count = 0;
    for (const r of this.mailRecipients.values()) {
      if (r.campaignId !== campaignId || !statuses.includes(r.status)) continue;
      Object.assign(r, { status: "skipped", error: reason, claim: null, leaseUntil: null, nextAttemptAt: null });
      count += 1;
    }
    return count;
  }

  async addMailEvent(event: MailEvent): Promise<void> {
    if (!this.mailCampaigns.has(event.campaignId)) return;
    this.mailEvents.push(clone(event));
  }

  async mailEventStats(campaignId: string): Promise<MailEventStats> {
    return mailEventStatsOf(this.mailEvents.filter((e) => e.campaignId === campaignId));
  }

  async listMailSuppressed(emails: string[]): Promise<string[]> {
    return [...new Set(emails.map((e) => e.toLowerCase()))].filter((e) => this.mailSuppressions.has(e));
  }

  async getMailSuppression(email: string): Promise<MailSuppression | null> {
    const found = this.mailSuppressions.get(email.toLowerCase());
    return found ? clone(found) : null;
  }

  async suppressMail(suppression: MailSuppression): Promise<void> {
    const email = suppression.email.toLowerCase();
    if (!this.mailSuppressions.has(email)) this.mailSuppressions.set(email, { ...clone(suppression), email });
  }

  async unsuppressMail(email: string): Promise<void> {
    this.mailSuppressions.delete(email.toLowerCase());
  }

  async listMailSuppressions(filter: { query?: string; offset: number; limit: number }): Promise<{ items: MailSuppression[]; total: number }> {
    const query = filter.query?.trim().toLowerCase();
    const rows = [...this.mailSuppressions.values()].filter((s) => !query || s.email.includes(query)).sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    return { items: rows.slice(filter.offset, filter.offset + filter.limit).map(clone), total: rows.length };
  }
  async addMailRun(run: Omit<MailRun, "id">): Promise<void> {
    if (!this.mailCampaigns.has(run.campaignId)) return;
    this.mailRuns.push({ ...clone(run), id: this.mailRuns.length + 1 });
  }

  async listMailRuns(campaignId: string, limit: number): Promise<MailRun[]> {
    return this.mailRuns
      .filter((r) => r.campaignId === campaignId)
      .sort((a, b) => b.startedAt.getTime() - a.startedAt.getTime() || b.id - a.id)
      .slice(0, limit)
      .map(clone);
  }

  async pruneMailHistory(before: Date): Promise<{ events: number; recipients: number; runs: number }> {
    const old = new Set([...this.mailCampaigns.values()].filter((c) => c.finishedAt && c.finishedAt.getTime() < before.getTime()).map((c) => c.id));
    const events = this.mailEvents.length;
    this.mailEvents = this.mailEvents.filter((e) => e.at.getTime() >= before.getTime());
    let recipients = 0;
    for (const [id, r] of this.mailRecipients) {
      if (old.has(r.campaignId)) {
        this.mailRecipients.delete(id);
        recipients += 1;
      }
    }
    const runs = this.mailRuns.length;
    this.mailRuns = this.mailRuns.filter((r) => !old.has(r.campaignId));
    return { events: events - this.mailEvents.length, recipients, runs: runs - this.mailRuns.length };
  }

  private mailContacts = new Map<string, MailContact>();

  private sortedMailContacts(): MailContact[] {
    return [...this.mailContacts.values()].sort((a, b) => b.addedAt.getTime() - a.addedAt.getTime() || a.email.localeCompare(b.email));
  }

  async listMailContacts(filter: { query?: string; tag?: string; offset: number; limit: number }): Promise<{ items: MailContact[]; total: number }> {
    const query = filter.query?.trim().toLowerCase();
    const rows = this.sortedMailContacts().filter(
      (c) => (!query || c.email.includes(query) || c.name.toLowerCase().includes(query) || (c.company ?? "").toLowerCase().includes(query)) && (!filter.tag || c.tags.includes(filter.tag)),
    );
    return { items: rows.slice(filter.offset, filter.offset + filter.limit).map(clone), total: rows.length };
  }

  async allMailContacts(): Promise<MailContact[]> {
    return this.sortedMailContacts().map(clone);
  }

  async getMailContact(id: string): Promise<MailContact | null> {
    const found = this.mailContacts.get(id);
    return found ? clone(found) : null;
  }

  async findMailContacts(emails: string[]): Promise<MailContact[]> {
    const wanted = new Set(emails.map((e) => e.toLowerCase()));
    return this.sortedMailContacts().filter((c) => wanted.has(c.email)).map(clone);
  }

  async addMailContacts(contacts: MailContact[]): Promise<number> {
    const taken = new Set([...this.mailContacts.values()].map((c) => c.email));
    let added = 0;
    for (const contact of contacts) {
      const email = contact.email.toLowerCase();
      if (taken.has(email) || this.mailContacts.has(contact.id)) continue;
      taken.add(email);
      this.mailContacts.set(contact.id, { ...clone(contact), email });
      added += 1;
    }
    return added;
  }

  async updateMailContact(id: string, patch: Partial<Pick<MailContact, "email" | "name" | "company" | "lang" | "country" | "tags" | "source" | "sourceNote" | "updatedAt">>): Promise<"ok" | "missing" | "duplicate"> {
    const found = this.mailContacts.get(id);
    if (!found) return "missing";
    const email = patch.email?.toLowerCase();
    if (email && email !== found.email && [...this.mailContacts.values()].some((c) => c.email === email)) return "duplicate";
    Object.assign(found, clone(patch), email ? { email } : {});
    return "ok";
  }

  async deleteMailContact(id: string): Promise<boolean> {
    return this.mailContacts.delete(id);
  }

  async listMailContactTags(): Promise<{ tag: string; count: number }[]> {
    const counts = new Map<string, number>();
    for (const c of this.mailContacts.values()) for (const tag of c.tags) counts.set(tag, (counts.get(tag) ?? 0) + 1);
    return [...counts].map(([tag, count]) => ({ tag, count })).sort((a, b) => a.tag.localeCompare(b.tag));
  }

  async setMailContactUnsubscribed(email: string, at: Date | null): Promise<void> {
    const wanted = email.toLowerCase();
    for (const c of this.mailContacts.values()) if (c.email === wanted) c.unsubscribedAt = at ? new Date(at) : null;
  }

  async listAccountEmails(emails: string[]): Promise<string[]> {
    const wanted = new Set(emails.map((e) => e.toLowerCase()));
    return [...new Set([...this.users.values()].map((u) => u.email.toLowerCase()).filter((e) => wanted.has(e)))];
  }

  // The app-builder bot
  private botPhrases = new Map<string, BotPhrase>();
  private botUnmatched = new Map<number, BotUnmatched>();
  private botUnmatchedNext = 1;

  async listBotPhrases(): Promise<BotPhrase[]> {
    return [...this.botPhrases.values()].sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime() || a.id.localeCompare(b.id)).map(clone);
  }

  async saveBotPhrase(phrase: BotPhrase): Promise<void> {
    this.botPhrases.set(phrase.id, clone(phrase));
  }

  async deleteBotPhrase(id: string): Promise<boolean> {
    return this.botPhrases.delete(id);
  }

  async addBotUnmatched(row: Omit<BotUnmatched, "id">): Promise<number> {
    const id = this.botUnmatchedNext++;
    this.botUnmatched.set(id, { ...clone(row), id });
    return id;
  }

  async getBotUnmatched(id: number): Promise<BotUnmatched | null> {
    const row = this.botUnmatched.get(id);
    return row ? clone(row) : null;
  }

  async setBotUnmatchedChoice(id: number, intent: string): Promise<boolean> {
    const row = this.botUnmatched.get(id);
    if (!row || row.status !== "open" || row.chosenIntent !== null) return false;
    row.chosenIntent = intent;
    return true;
  }

  async listBotUnmatched(filter: { status?: BotUnmatchedStatus; step?: MatchedStep; offset: number; limit: number }): Promise<{ items: BotUnmatched[]; total: number }> {
    const rows = [...this.botUnmatched.values()]
      .filter((r) => (!filter.status || r.status === filter.status) && (!filter.step || r.step === filter.step))
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime() || b.id - a.id);
    return { items: rows.slice(filter.offset, filter.offset + filter.limit).map(clone), total: rows.length };
  }

  async resolveBotUnmatched(input: { step: MatchedStep; normalized: string; status: Exclude<BotUnmatchedStatus, "open">; mappedIntent: string | null; resolvedBy: string; resolvedAt: Date }): Promise<number> {
    let n = 0;
    for (const row of this.botUnmatched.values()) {
      if (row.status !== "open" || row.step !== input.step || row.normalized !== input.normalized) continue;
      Object.assign(row, { status: input.status, mappedIntent: input.mappedIntent, resolvedBy: input.resolvedBy, resolvedAt: new Date(input.resolvedAt) });
      n += 1;
    }
    return n;
  }

  async deleteBotUnmatchedBefore(before: Date): Promise<number> {
    let n = 0;
    for (const [id, row] of this.botUnmatched) {
      if (row.createdAt.getTime() < before.getTime()) {
        this.botUnmatched.delete(id);
        n += 1;
      }
    }
    return n;
  }

  // The website's live activity card
  private liveEntries = new Map<string, LiveActivityEntry>();
  private demoVisits: DemoVisit[] = [];
  private demoVisitNext = 1;

  async listLiveActivityEntries(): Promise<LiveActivityEntry[]> {
    return [...this.liveEntries.values()]
      .sort((a, b) => b.agreedAt.getTime() - a.agreedAt.getTime() || b.createdAt.getTime() - a.createdAt.getTime() || a.id.localeCompare(b.id))
      .map(clone);
  }

  async getLiveActivityEntry(id: string): Promise<LiveActivityEntry | null> {
    const entry = this.liveEntries.get(id);
    return entry ? clone(entry) : null;
  }

  async saveLiveActivityEntry(entry: LiveActivityEntry): Promise<void> {
    this.liveEntries.set(entry.id, clone(entry));
  }

  async deleteLiveActivityEntry(id: string): Promise<boolean> {
    return this.liveEntries.delete(id);
  }

  async addDemoVisit(visit: Omit<DemoVisit, "id">): Promise<number> {
    const id = this.demoVisitNext++;
    this.demoVisits.push({ ...clone(visit), id });
    return id;
  }

  async listDemoVisitsSince(since: Date, limit: number): Promise<DemoVisit[]> {
    return this.demoVisits
      .filter((v) => v.at.getTime() >= since.getTime())
      .sort((a, b) => b.at.getTime() - a.at.getTime() || b.id - a.id)
      .slice(0, limit)
      .map(clone);
  }

  async deleteDemoVisitsBefore(before: Date): Promise<number> {
    const kept = this.demoVisits.filter((v) => v.at.getTime() >= before.getTime());
    const n = this.demoVisits.length - kept.length;
    this.demoVisits = kept;
    return n;
  }

  // Customer reviews on the home page
  private siteReviews = new Map<string, SiteReview>();

  async listSiteReviews(): Promise<SiteReview[]> {
    return [...this.siteReviews.values()].sort((a, b) => a.position - b.position || a.createdAt.getTime() - b.createdAt.getTime() || a.id.localeCompare(b.id)).map(clone);
  }

  async getSiteReview(id: string): Promise<SiteReview | null> {
    const review = this.siteReviews.get(id);
    return review ? clone(review) : null;
  }

  async saveSiteReview(review: SiteReview): Promise<void> {
    this.siteReviews.set(review.id, clone(review));
  }

  async deleteSiteReview(id: string): Promise<boolean> {
    return this.siteReviews.delete(id);
  }

  // 125 Prime's smart alerts, and VIP's account managers
  private primeAlerts = new Map<string, PrimeAlerts>();
  private primeGifts = new Map<string, PrimeGift>();
  private primeSends = new Map<string, Date>();
  private staffProfiles = new Map<string, StaffProfile>();
  private managerCalls = new Map<number, AccountManagerCall>();
  private managerCallNext = 1;

  async getPrimeAlerts(userId: string, appId: string): Promise<PrimeAlerts | null> {
    const row = this.primeAlerts.get(`${userId}:${appId}`);
    return row ? clone(row) : null;
  }

  async savePrimeAlerts(alerts: PrimeAlerts): Promise<void> {
    this.primeAlerts.set(`${alerts.userId}:${alerts.appId}`, clone(alerts));
  }

  async listPrimeAlerts(): Promise<PrimeAlerts[]> {
    return [...this.primeAlerts.values()].filter((a) => a.briefOn || a.alerts.some((x) => x.on)).map(clone);
  }

  async getPrimeGift(appId: string): Promise<PrimeGift | null> {
    const gift = this.primeGifts.get(appId);
    return gift ? clone(gift) : null;
  }

  async listPrimeGifts(clientId: string): Promise<PrimeGift[]> {
    return [...this.primeGifts.values()].filter((g) => g.clientId === clientId).map(clone);
  }

  async savePrimeGift(gift: PrimeGift): Promise<void> {
    this.primeGifts.set(gift.appId, clone(gift));
  }

  async deletePrimeGift(appId: string): Promise<boolean> {
    return this.primeGifts.delete(appId);
  }

  async claimPrimeSend(key: string, now: Date): Promise<boolean> {
    if (this.primeSends.has(key)) return false;
    this.primeSends.set(key, now);
    return true;
  }

  async deletePrimeSendsBefore(before: Date): Promise<number> {
    let n = 0;
    for (const [key, at] of this.primeSends) {
      if (at.getTime() < before.getTime()) {
        this.primeSends.delete(key);
        n += 1;
      }
    }
    return n;
  }

  async getStaffProfile(userId: string): Promise<StaffProfile | null> {
    const profile = this.staffProfiles.get(userId);
    return profile ? clone(profile) : null;
  }

  async listStaffProfiles(): Promise<StaffProfile[]> {
    return [...this.staffProfiles.values()].map(clone);
  }

  async saveStaffProfile(profile: StaffProfile): Promise<void> {
    this.staffProfiles.set(profile.userId, clone(profile));
  }

  /** A call that holds its time: not cancelled. */
  private holdsTime(call: Pick<AccountManagerCall, "managerId" | "date" | "time" | "status">, except: number | null): boolean {
    return [...this.managerCalls.values()].some((c) => c.id !== except && c.status !== "cancelled" && c.managerId === call.managerId && c.date === call.date && c.time === call.time);
  }

  async createAccountManagerCall(input: AccountManagerCallInput): Promise<AccountManagerCall | null> {
    if (input.status !== "cancelled" && this.holdsTime(input, null)) return null;
    const call: AccountManagerCall = { ...clone(input), id: this.managerCallNext++ };
    this.managerCalls.set(call.id, call);
    return clone(call);
  }

  async getAccountManagerCall(id: number): Promise<AccountManagerCall | null> {
    const call = this.managerCalls.get(id);
    return call ? clone(call) : null;
  }

  async listAccountManagerCalls(filter: { clientId?: string; managerId?: string; statuses?: AccountManagerCallStatus[]; fromDate?: string; limit?: number }): Promise<AccountManagerCall[]> {
    return [...this.managerCalls.values()]
      .filter((c) => (!filter.clientId || c.clientId === filter.clientId) && (!filter.managerId || c.managerId === filter.managerId))
      .filter((c) => (!filter.statuses || filter.statuses.includes(c.status)) && (!filter.fromDate || c.date >= filter.fromDate))
      .sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time) || a.id - b.id)
      .slice(0, filter.limit ?? 500)
      .map(clone);
  }

  async updateAccountManagerCall(id: number, patch: AccountManagerCallPatch): Promise<boolean> {
    const call = this.managerCalls.get(id);
    if (!call) return false;
    const next = { ...call, ...clone(patch) };
    if (next.status !== "cancelled" && this.holdsTime(next, id)) return false;
    this.managerCalls.set(id, next);
    return true;
  }

  // ——— 106 Studio Market ———

  private templateDesigners = new Map<string, TemplateDesigner>();
  private marketTemplates = new Map<string, MarketTemplate>();
  private marketVersions = new Map<string, MarketTemplateVersion>();
  private marketReviews: MarketTemplateReview[] = [];
  private nextMarketReviewId = 1;
  private templateLicences = new Map<string, TemplateLicence>();
  private templateApplications = new Map<string, TemplateApplication>();
  private templateLicencePeriods: TemplateLicencePeriod[] = [];
  private templateOrders = new Map<string, TemplateOrder>();

  async getTemplateDesignerByClient(clientId: string): Promise<TemplateDesigner | null> {
    const found = [...this.templateDesigners.values()].find((d) => d.clientId === clientId);
    return found ? clone(found) : null;
  }

  async getTemplateDesigner(id: string): Promise<TemplateDesigner | null> {
    const found = this.templateDesigners.get(id);
    return found ? clone(found) : null;
  }

  async getTemplateDesignerBySlug(slug: string): Promise<TemplateDesigner | null> {
    const found = [...this.templateDesigners.values()].find((d) => d.slug === slug.toLowerCase());
    return found ? clone(found) : null;
  }

  async createTemplateDesigner(designer: TemplateDesigner): Promise<TemplateDesigner | null> {
    if ([...this.templateDesigners.values()].some((d) => d.slug === designer.slug || d.clientId === designer.clientId)) return null;
    this.templateDesigners.set(designer.id, clone(designer));
    return clone(designer);
  }

  async updateTemplateDesigner(id: string, patch: TemplateDesignerPatch, now: Date): Promise<boolean> {
    const found = this.templateDesigners.get(id);
    if (!found) return false;
    if (patch.slug && [...this.templateDesigners.values()].some((d) => d.id !== id && d.slug === patch.slug)) return false;
    this.templateDesigners.set(id, { ...found, ...clone(patch), updatedAt: now });
    return true;
  }

  async listTemplateDesigners(ids?: readonly string[]): Promise<TemplateDesigner[]> {
    return [...this.templateDesigners.values()]
      .filter((d) => !ids || ids.includes(d.id))
      .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime() || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))
      .map(clone);
  }

  // 106.14 Ratings

  private marketRatings = new Map<string, MarketRating>();

  async getMarketRating(id: string): Promise<MarketRating | null> {
    const found = this.marketRatings.get(id);
    return found ? clone(found) : null;
  }

  async getMarketRatingByBuyer(templateId: string, clientId: string): Promise<MarketRating | null> {
    const found = [...this.marketRatings.values()].find((r) => r.templateId === templateId && r.clientId === clientId);
    return found ? clone(found) : null;
  }

  async saveMarketRating(rating: MarketRating): Promise<{ rating: MarketRating; created: boolean }> {
    const found = [...this.marketRatings.values()].find((r) => r.templateId === rating.templateId && r.clientId === rating.clientId);
    if (found) {
      const next = { ...found, stars: rating.stars, comment: rating.comment, authorName: rating.authorName, updatedAt: rating.updatedAt };
      this.marketRatings.set(found.id, next);
      return { rating: clone(next), created: false };
    }
    this.marketRatings.set(rating.id, clone(rating));
    return { rating: clone(rating), created: true };
  }

  async listMarketRatings(filter: { templateIds?: readonly string[]; designerId?: string; withHidden?: boolean; limit?: number }): Promise<MarketRating[]> {
    if (filter.templateIds && !filter.templateIds.length) return [];
    return [...this.marketRatings.values()]
      .filter((r) => (!filter.templateIds || filter.templateIds.includes(r.templateId)) && (!filter.designerId || r.designerId === filter.designerId) && (filter.withHidden || !r.hiddenAt))
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime() || (a.id < b.id ? 1 : -1))
      .slice(0, filter.limit ?? Infinity)
      .map(clone);
  }

  async replyToMarketRating(id: string, designerId: string, reply: string | null, now: Date): Promise<boolean> {
    const found = this.marketRatings.get(id);
    if (!found || found.designerId !== designerId) return false;
    this.marketRatings.set(id, { ...found, reply, repliedAt: reply === null ? null : now });
    return true;
  }

  async hideMarketRating(id: string, hidden: { at: Date; by: string; reason: string | null } | null): Promise<boolean> {
    const found = this.marketRatings.get(id);
    if (!found) return false;
    this.marketRatings.set(id, { ...found, hiddenAt: hidden?.at ?? null, hiddenBy: hidden?.by ?? null, hiddenReason: hidden?.reason ?? null });
    return true;
  }

  async marketRatingSummaries(templateIds?: readonly string[]): Promise<Record<string, MarketRatingSummary>> {
    const out: Record<string, MarketRatingSummary> = {};
    for (const r of this.marketRatings.values()) {
      if (r.hiddenAt || (templateIds && !templateIds.includes(r.templateId))) continue;
      const one = (out[r.templateId] ??= { count: 0, sum: 0 });
      one.count += 1;
      one.sum += r.stars;
    }
    return out;
  }

  async countDesignerBuyers(designerId: string): Promise<number> {
    const templates = new Set([...this.marketTemplates.values()].filter((t) => t.designerId === designerId).map((t) => t.id));
    return new Set([...this.templateLicences.values()].filter((l) => templates.has(l.templateId)).map((l) => l.clientId)).size;
  }

  async createMarketTemplate(template: MarketTemplate): Promise<MarketTemplate | null> {
    if ([...this.marketTemplates.values()].some((t) => t.slug === template.slug)) return null;
    this.marketTemplates.set(template.id, clone(template));
    return clone(template);
  }

  async getMarketTemplate(id: string): Promise<MarketTemplate | null> {
    const found = this.marketTemplates.get(id);
    return found ? clone(found) : null;
  }

  async getMarketTemplateBySlug(slug: string): Promise<MarketTemplate | null> {
    const found = [...this.marketTemplates.values()].find((t) => t.slug === slug);
    return found ? clone(found) : null;
  }

  async updateMarketTemplate(id: string, patch: MarketTemplatePatch, now: Date): Promise<boolean> {
    const found = this.marketTemplates.get(id);
    if (!found) return false;
    if (patch.slug && [...this.marketTemplates.values()].some((t) => t.id !== id && t.slug === patch.slug)) return false;
    this.marketTemplates.set(id, { ...found, ...clone(patch), updatedAt: now });
    return true;
  }

  async moveMarketTemplate(id: string, from: MarketTemplateStatus, patch: MarketTemplatePatch & { status: MarketTemplateStatus }, now: Date): Promise<boolean> {
    const found = this.marketTemplates.get(id);
    if (!found || found.status !== from) return false;
    this.marketTemplates.set(id, { ...found, ...clone(patch), updatedAt: now });
    return true;
  }

  async listMarketTemplates(filter: { designerId?: string; statuses?: readonly MarketTemplateStatus[]; ids?: readonly string[] }): Promise<MarketTemplate[]> {
    return [...this.marketTemplates.values()]
      .filter((t) => (!filter.designerId || t.designerId === filter.designerId) && (!filter.statuses || filter.statuses.includes(t.status)) && (!filter.ids || filter.ids.includes(t.id)))
      .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime())
      .map(clone);
  }

  async deleteMarketTemplate(id: string): Promise<boolean> {
    const found = this.marketTemplates.get(id);
    if (!found || found.currentVersionId || found.status === "published") return false;
    this.marketTemplates.delete(id);
    for (const [key, v] of this.marketVersions) if (v.templateId === id) this.marketVersions.delete(key);
    this.marketReviews = this.marketReviews.filter((r) => r.templateId !== id);
    // 106.12 Its discounts go with it, as the database's foreign key does.
    for (const [key, d] of this.marketDiscounts) if (d.templateId === id) this.marketDiscounts.delete(key);
    return true;
  }

  async addMarketTemplateView(id: string): Promise<void> {
    const found = this.marketTemplates.get(id);
    if (found) found.views += 1;
  }

  async createMarketTemplateVersion(version: MarketTemplateVersion): Promise<void> {
    this.marketVersions.set(version.id, clone(version));
  }

  async getMarketTemplateVersion(id: string): Promise<MarketTemplateVersion | null> {
    const found = this.marketVersions.get(id);
    return found ? clone(found) : null;
  }

  async listMarketTemplateVersions(ids: readonly string[]): Promise<MarketTemplateVersion[]> {
    return ids.flatMap((id) => (this.marketVersions.has(id) ? [clone(this.marketVersions.get(id)!)] : []));
  }

  async lastMarketTemplateVersion(templateId: string): Promise<number> {
    return Math.max(0, ...[...this.marketVersions.values()].filter((v) => v.templateId === templateId).map((v) => v.number));
  }

  async createMarketTemplateReview(review: MarketTemplateReviewInput): Promise<MarketTemplateReview> {
    const saved: MarketTemplateReview = { ...clone(review), id: this.nextMarketReviewId++ };
    this.marketReviews.push(saved);
    return clone(saved);
  }

  async listMarketTemplateReviews(templateId: string): Promise<MarketTemplateReview[]> {
    return this.marketReviews
      .filter((r) => r.templateId === templateId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime() || b.id - a.id)
      .map(clone);
  }

  async createTemplateLicence(licence: TemplateLicence): Promise<void> {
    this.templateLicences.set(licence.id, clone(licence));
  }

  async getTemplateLicence(id: string): Promise<TemplateLicence | null> {
    const found = this.templateLicences.get(id);
    return found ? clone(found) : null;
  }

  async listTemplateLicences(filter: { clientId?: string; templateId?: string; appId?: string }): Promise<TemplateLicence[]> {
    return [...this.templateLicences.values()]
      .filter((l) => (!filter.clientId || l.clientId === filter.clientId) && (!filter.templateId || l.templateId === filter.templateId) && (!filter.appId || l.appId === filter.appId))
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .map(clone);
  }

  async updateTemplateLicence(id: string, patch: TemplateLicencePatch, now: Date): Promise<boolean> {
    const found = this.templateLicences.get(id);
    if (!found) return false;
    this.templateLicences.set(id, { ...found, ...clone(patch), updatedAt: now });
    return true;
  }

  async moveTemplateLicence(id: string, from: string, to: string, notSince: Date, now: Date): Promise<boolean> {
    const found = this.templateLicences.get(id);
    if (!found || found.appId !== from || (found.movedAt && found.movedAt.getTime() > notSince.getTime())) return false;
    this.templateLicences.set(id, { ...found, appId: to, movedAt: now, updatedAt: now });
    return true;
  }

  async countTemplateLicences(since?: Date): Promise<Record<string, number>> {
    const out: Record<string, number> = {};
    for (const l of this.templateLicences.values()) if (!since || l.createdAt.getTime() >= since.getTime()) out[l.templateId] = (out[l.templateId] ?? 0) + 1;
    return out;
  }

  async listTemplateLicencesEndingBy(before: Date): Promise<TemplateLicence[]> {
    return [...this.templateLicences.values()]
      .filter((l) => l.status === "active" && l.endsAt !== null && l.endsAt.getTime() <= before.getTime())
      .sort((a, b) => a.endsAt!.getTime() - b.endsAt!.getTime() || (a.id < b.id ? -1 : 1))
      .map(clone);
  }

  async markTemplateLicenceReminder(id: string, which: "early" | "last", endsAt: Date, now: Date): Promise<boolean> {
    const found = this.templateLicences.get(id);
    if (!found || found.status !== "active" || found.endsAt?.getTime() !== endsAt.getTime()) return false;
    const field = which === "early" ? "remindedEarlyFor" : "remindedLastFor";
    if (found[field]?.getTime() === endsAt.getTime()) return false;
    this.templateLicences.set(id, { ...found, [field]: new Date(endsAt), updatedAt: now });
    return true;
  }

  async endTemplateLicence(id: string, endsAt: Date, now: Date): Promise<boolean> {
    const found = this.templateLicences.get(id);
    if (!found || found.status !== "active" || found.endsAt?.getTime() !== endsAt.getTime()) return false;
    this.templateLicences.set(id, { ...found, status: "ended", endedAt: now, updatedAt: now });
    return true;
  }

  async extendTemplateLicence(id: string, from: Date | null, patch: Pick<TemplateLicence, "plan" | "endsAt" | "afterEnd">, now: Date): Promise<boolean> {
    const found = this.templateLicences.get(id);
    if (!found || (found.endsAt?.getTime() ?? null) !== (from?.getTime() ?? null)) return false;
    this.templateLicences.set(id, { ...found, ...clone(patch), status: "active", endedAt: null, updatedAt: now });
    return true;
  }

  async createTemplateLicencePeriod(period: TemplateLicencePeriod): Promise<void> {
    if (this.templateLicencePeriods.some((p) => p.id === period.id)) return;
    this.templateLicencePeriods.push(clone(period));
  }

  async listTemplateLicencePeriods(licenceId: string): Promise<TemplateLicencePeriod[]> {
    return this.templateLicencePeriods
      .filter((p) => p.licenceId === licenceId)
      .sort((a, b) => a.startsAt.getTime() - b.startsAt.getTime() || a.createdAt.getTime() - b.createdAt.getTime())
      .map(clone);
  }

  async createTemplateOrder(order: TemplateOrder): Promise<void> {
    this.templateOrders.set(order.id, clone(order));
  }

  async getTemplateOrder(id: string): Promise<TemplateOrder | null> {
    const found = this.templateOrders.get(id);
    return found ? clone(found) : null;
  }

  async getTemplateOrderByToken(tokenHash: string): Promise<TemplateOrder | null> {
    const found = [...this.templateOrders.values()].find((o) => o.tokenHash === tokenHash);
    return found ? clone(found) : null;
  }

  async listTemplateOrders(filter: { clientId?: string; designerId?: string; templateId?: string; licenceId?: string; status?: TemplateOrderStatus; undelivered?: boolean; startedAfter?: Date; startedBefore?: Date }): Promise<TemplateOrder[]> {
    return [...this.templateOrders.values()]
      .filter(
        (o) =>
          (!filter.clientId || o.clientId === filter.clientId) &&
          (!filter.designerId || o.designerId === filter.designerId) &&
          (!filter.templateId || o.templateId === filter.templateId) &&
          (!filter.licenceId || o.licenceId === filter.licenceId) &&
          (!filter.status || o.status === filter.status) &&
          (!filter.undelivered || !o.startsAt) &&
          (!filter.startedAfter || o.createdAt >= filter.startedAfter) &&
          (!filter.startedBefore || o.createdAt <= filter.startedBefore),
      )
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime() || (a.id < b.id ? 1 : -1))
      .map(clone);
  }

  async payTemplateOrder(id: string, paymentId: string | null, now: Date): Promise<boolean> {
    const found = this.templateOrders.get(id);
    if (!found || found.status !== "pending") return false;
    this.templateOrders.set(id, { ...found, status: "paid", paymentId, paidAt: now });
    return true;
  }

  async failTemplateOrder(id: string): Promise<boolean> {
    const found = this.templateOrders.get(id);
    if (!found || found.status !== "pending") return false;
    this.templateOrders.set(id, { ...found, status: "failed" });
    return true;
  }

  async updateTemplateOrder(id: string, patch: TemplateOrderPatch): Promise<boolean> {
    const found = this.templateOrders.get(id);
    if (!found) return false;
    this.templateOrders.set(id, { ...found, ...clone(patch) });
    return true;
  }

  async markTemplateOrderDelivered(id: string, startsAt: Date, endsAt: Date | null): Promise<boolean> {
    const found = this.templateOrders.get(id);
    if (!found || found.status !== "paid" || found.startsAt) return false;
    this.templateOrders.set(id, { ...found, startsAt: new Date(startsAt), endsAt: endsAt ? new Date(endsAt) : null });
    return true;
  }

  async createTemplateApplication(application: TemplateApplication): Promise<void> {
    this.templateApplications.set(application.id, clone(application));
  }

  async getTemplateApplication(id: string): Promise<TemplateApplication | null> {
    const found = this.templateApplications.get(id);
    return found ? clone(found) : null;
  }

  async listTemplateApplications(filter: { licenceId?: string; appId?: string; open?: boolean }): Promise<TemplateApplication[]> {
    return [...this.templateApplications.values()]
      .filter((a) => (!filter.licenceId || a.licenceId === filter.licenceId) && (!filter.appId || a.appId === filter.appId) && (filter.open === undefined || (a.endedAt === null) === filter.open))
      .sort((a, b) => b.appliedAt.getTime() - a.appliedAt.getTime())
      .map(clone);
  }

  async updateTemplateApplication(id: string, patch: TemplateApplicationPatch): Promise<boolean> {
    const found = this.templateApplications.get(id);
    if (!found || found.endedAt) return false;
    this.templateApplications.set(id, { ...found, ...clone(patch) });
    return true;
  }

  // ——— 106.12 Studio Market discounts ———

  private marketDiscounts = new Map<string, MarketDiscount>();

  async createMarketDiscount(discount: MarketDiscount): Promise<MarketDiscount | null> {
    if (discount.code !== null && [...this.marketDiscounts.values()].some((d) => d.templateId === discount.templateId && d.code === discount.code)) return null;
    this.marketDiscounts.set(discount.id, clone(discount));
    return clone(discount);
  }

  async getMarketDiscount(id: string): Promise<MarketDiscount | null> {
    const found = this.marketDiscounts.get(id);
    return found ? clone(found) : null;
  }

  async listMarketDiscounts(filter: { templateIds?: readonly string[]; designerId?: string; kinds?: readonly MarketDiscountKind[]; notEndedAt?: Date }): Promise<MarketDiscount[]> {
    if (filter.templateIds && !filter.templateIds.length) return [];
    return [...this.marketDiscounts.values()]
      .filter(
        (d) =>
          (!filter.templateIds || filter.templateIds.includes(d.templateId)) &&
          (!filter.designerId || d.designerId === filter.designerId) &&
          (!filter.kinds || filter.kinds.includes(d.kind)) &&
          (!filter.notEndedAt || d.endsAt === null || d.endsAt.getTime() > filter.notEndedAt.getTime()),
      )
      .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime() || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))
      .map(clone);
  }

  async findMarketCoupon(templateId: string, code: string): Promise<MarketDiscount | null> {
    const found = [...this.marketDiscounts.values()].find((d) => d.templateId === templateId && d.kind === "coupon" && d.code === code);
    return found ? clone(found) : null;
  }

  async endMarketDiscount(id: string, now: Date): Promise<boolean> {
    const found = this.marketDiscounts.get(id);
    if (!found || (found.endsAt && found.endsAt.getTime() <= now.getTime())) return false;
    const startsAt = found.startsAt && found.startsAt.getTime() > now.getTime() ? new Date(now) : found.startsAt;
    this.marketDiscounts.set(id, { ...found, startsAt, endsAt: new Date(now), updatedAt: now });
    return true;
  }

  async deleteMarketDiscount(id: string): Promise<boolean> {
    return this.marketDiscounts.delete(id);
  }

  async countMarketDiscountUses(ids: readonly string[]): Promise<Record<string, number>> {
    const out: Record<string, number> = {};
    for (const o of this.templateOrders.values()) if (o.status === "paid" && o.discount && ids.includes(o.discount.id)) out[o.discount.id] = (out[o.discount.id] ?? 0) + 1;
    return out;
  }

  async createTemplateOrderWithCoupon(order: TemplateOrder, limit: number, holdSince: Date): Promise<"ok" | "used_up" | "held" | "gone"> {
    // One step, nothing awaited in between: two buyers at once can't both take the last use.
    const id = order.discount?.id;
    if (!id || !this.marketDiscounts.has(id)) return "gone";
    const mine = [...this.templateOrders.values()].filter((o) => o.discount?.id === id);
    const paid = mine.filter((o) => o.status === "paid").length;
    if (paid >= limit) return "used_up";
    const held = mine.filter((o) => o.status === "pending" && o.createdAt.getTime() >= holdSince.getTime() && o.clientId !== order.clientId).length;
    if (paid + held >= limit) return "held";
    this.templateOrders.set(order.id, clone(order));
    return "ok";
  }

  // ——— 106.11 The designer's money ———

  private designerLedger = new Map<string, DesignerLedgerEntry>();
  private payoutDetails = new Map<string, DesignerPayoutDetails>();
  private designerPayouts = new Map<string, DesignerPayout>();

  async recordDesignerSale(entry: DesignerLedgerEntry): Promise<boolean> {
    if (this.designerLedger.has(entry.id)) return false;
    this.designerLedger.set(entry.id, clone(entry));
    return true;
  }

  async listDesignerLedger(filter: { designerId?: string }): Promise<DesignerLedgerEntry[]> {
    return [...this.designerLedger.values()]
      .filter((e) => !filter.designerId || e.designerId === filter.designerId)
      .sort((a, b) => b.earnedAt.getTime() - a.earnedAt.getTime() || (a.id < b.id ? 1 : -1))
      .map(clone);
  }

  async designerEarnings(before?: Date): Promise<Record<string, { cents: number; sales: number }>> {
    const out: Record<string, { cents: number; sales: number }> = {};
    for (const e of this.designerLedger.values()) {
      if (before && e.earnedAt.getTime() >= before.getTime()) continue;
      const sum = (out[e.designerId] ??= { cents: 0, sales: 0 });
      sum.cents += e.designerCents;
      sum.sales += 1;
    }
    return out;
  }

  async getDesignerPayoutDetails(designerId: string): Promise<DesignerPayoutDetails | null> {
    const found = this.payoutDetails.get(designerId);
    return found ? clone(found) : null;
  }

  async saveDesignerPayoutDetails(details: DesignerPayoutDetails): Promise<void> {
    this.payoutDetails.set(details.designerId, clone(details));
  }

  async reviewDesignerPayoutDetails(designerId: string, submittedAt: Date, patch: Pick<DesignerPayoutDetails, "status" | "reviewNote" | "reviewedAt" | "reviewedBy">): Promise<boolean> {
    const found = this.payoutDetails.get(designerId);
    if (!found || found.status !== "submitted" || found.submittedAt.getTime() !== submittedAt.getTime()) return false;
    this.payoutDetails.set(designerId, { ...found, ...clone(patch), updatedAt: patch.reviewedAt ?? found.updatedAt });
    return true;
  }

  async listDesignerPayoutDetails(statuses?: readonly PayoutDetailsStatus[]): Promise<DesignerPayoutDetails[]> {
    return [...this.payoutDetails.values()]
      .filter((d) => !statuses || statuses.includes(d.status))
      .sort((a, b) => a.submittedAt.getTime() - b.submittedAt.getTime() || (a.designerId < b.designerId ? -1 : 1))
      .map(clone);
  }

  /** The designer's balance before a cut-off: their sales paid before it less their payouts not cancelled. */
  private designerBalance(designerId: string, before: Date): number {
    let cents = 0;
    for (const e of this.designerLedger.values()) if (e.designerId === designerId && e.earnedAt.getTime() < before.getTime()) cents += e.designerCents;
    for (const p of this.designerPayouts.values()) if (p.designerId === designerId && p.status !== "cancelled") cents -= p.amountCents;
    return cents;
  }

  async createDesignerPayout(payout: DesignerPayout, check: { before: Date; expectedCents: number }): Promise<"created" | "exists" | "changed"> {
    if ([...this.designerPayouts.values()].some((p) => p.id === payout.id || (p.designerId === payout.designerId && p.period === payout.period && p.status !== "cancelled"))) return "exists";
    if (this.designerBalance(payout.designerId, check.before) !== check.expectedCents) return "changed";
    this.designerPayouts.set(payout.id, clone(payout));
    return "created";
  }

  async getDesignerPayout(id: string): Promise<DesignerPayout | null> {
    const found = this.designerPayouts.get(id);
    return found ? clone(found) : null;
  }

  async listDesignerPayouts(filter: { designerId?: string; period?: string; statuses?: readonly DesignerPayoutStatus[] }): Promise<DesignerPayout[]> {
    return [...this.designerPayouts.values()]
      .filter((p) => (!filter.designerId || p.designerId === filter.designerId) && (!filter.period || p.period === filter.period) && (!filter.statuses || filter.statuses.includes(p.status)))
      .sort((a, b) => b.preparedAt.getTime() - a.preparedAt.getTime() || (a.id < b.id ? 1 : -1))
      .map(clone);
  }

  async markDesignerPayoutSent(id: string, patch: Pick<DesignerPayout, "bankReference" | "sentOn" | "sentAt" | "sentBy">): Promise<boolean> {
    const found = this.designerPayouts.get(id);
    if (!found || found.status !== "processing") return false;
    this.designerPayouts.set(id, { ...found, ...clone(patch), status: "sent" });
    return true;
  }

  async cancelDesignerPayout(id: string, patch: Pick<DesignerPayout, "cancelledAt" | "cancelledBy" | "cancelNote">): Promise<boolean> {
    const found = this.designerPayouts.get(id);
    if (!found || found.status !== "processing") return false;
    this.designerPayouts.set(id, { ...found, ...clone(patch), status: "cancelled" });
    return true;
  }

  async markDesignerPayoutEmailed(id: string, at: Date): Promise<void> {
    const found = this.designerPayouts.get(id);
    if (found) this.designerPayouts.set(id, { ...found, emailedAt: new Date(at) });
  }

  // 212 A store's wishlist, reviews with photos and back in stock

  private shopWishlist = new Map<string, ShopWishlistItem>();
  private productReviews = new Map<number, ProductReview>();
  private nextProductReviewId = 1;
  private stockAlerts = new Map<number, StockAlert>();
  private nextStockAlertId = 1;

  async listShopWishlist(appId: string, userId: number): Promise<ShopWishlistItem[]> {
    return [...this.shopWishlist.values()]
      .filter((w) => w.appId === appId && w.userId === userId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime() || b.productId - a.productId)
      .slice(0, 500)
      .map(clone);
  }

  async addShopWishlist(appId: string, userId: number, productId: number, now: Date): Promise<boolean> {
    const key = `${appId}:${userId}:${productId}`;
    if (this.shopWishlist.has(key)) return false;
    this.shopWishlist.set(key, { appId, userId, productId, createdAt: new Date(now) });
    return true;
  }

  async removeShopWishlist(appId: string, userId: number, productId: number): Promise<void> {
    this.shopWishlist.delete(`${appId}:${userId}:${productId}`);
  }

  async countShopWishlist(appId: string): Promise<{ productId: number; count: number }[]> {
    const counts = new Map<number, number>();
    for (const w of this.shopWishlist.values()) if (w.appId === appId) counts.set(w.productId, (counts.get(w.productId) ?? 0) + 1);
    return [...counts].map(([productId, count]) => ({ productId, count })).sort((a, b) => b.count - a.count);
  }

  async saveProductReview(input: ProductReviewInput): Promise<ProductReview> {
    const there = [...this.productReviews.values()].find((r) => r.appId === input.appId && r.productId === input.productId && r.userId === input.userId);
    const { now, ...fields } = input;
    const row: ProductReview = there
      ? { ...there, rating: input.rating, text: input.text, photoIds: [...input.photoIds], authorName: input.authorName, updatedAt: now }
      : { ...fields, photoIds: [...input.photoIds], id: this.nextProductReviewId++, hidden: false, replyText: null, replyAt: null, createdAt: now, updatedAt: now };
    this.productReviews.set(row.id, clone(row));
    return clone(row);
  }

  async getProductReview(appId: string, id: number): Promise<ProductReview | null> {
    const row = this.productReviews.get(id);
    return row && row.appId === appId ? clone(row) : null;
  }

  async getProductReviewOf(appId: string, productId: number, userId: number): Promise<ProductReview | null> {
    const row = [...this.productReviews.values()].find((r) => r.appId === appId && r.productId === productId && r.userId === userId);
    return row ? clone(row) : null;
  }

  async listProductReviews(input: { appId: string; productIds?: number[]; hidden?: boolean; unreplied?: boolean; photos?: boolean; offset: number; limit: number }): Promise<{ items: ProductReview[]; total: number }> {
    const all = [...this.productReviews.values()]
      .filter(
        (r) =>
          r.appId === input.appId &&
          (!input.productIds || input.productIds.includes(r.productId)) &&
          (input.hidden === undefined || r.hidden === input.hidden) &&
          (!input.unreplied || r.replyText === null) &&
          (!input.photos || r.photoIds.length > 0),
      )
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime() || b.id - a.id);
    return { items: all.slice(input.offset, input.offset + input.limit).map(clone), total: all.length };
  }

  async countProductRatings(appId: string, productIds?: number[]): Promise<{ productId: number; rating: number; count: number }[]> {
    const counts = new Map<string, { productId: number; rating: number; count: number }>();
    for (const r of this.productReviews.values()) {
      if (r.appId !== appId || r.hidden || (productIds && !productIds.includes(r.productId))) continue;
      const key = `${r.productId}:${r.rating}`;
      const row = counts.get(key) ?? { productId: r.productId, rating: r.rating, count: 0 };
      row.count++;
      counts.set(key, row);
    }
    return [...counts.values()];
  }

  async updateProductReview(appId: string, id: number, patch: ProductReviewPatch): Promise<void> {
    const row = this.productReviews.get(id);
    if (row && row.appId === appId) this.productReviews.set(id, clone({ ...row, ...patch }));
  }

  async deleteProductReview(appId: string, id: number): Promise<void> {
    const row = this.productReviews.get(id);
    if (row && row.appId === appId) this.productReviews.delete(id);
  }

  async saveStockAlert(input: Omit<StockAlert, "id" | "notifiedAt">): Promise<StockAlert> {
    const there = [...this.stockAlerts.values()].find((a) => a.appId === input.appId && a.productId === input.productId && a.variationId === input.variationId && a.userId === input.userId);
    const row: StockAlert = there ? { ...there, productName: input.productName, createdAt: input.createdAt, notifiedAt: null } : { ...input, id: this.nextStockAlertId++, notifiedAt: null };
    this.stockAlerts.set(row.id, clone(row));
    return clone(row);
  }

  async deleteStockAlert(appId: string, userId: number, productId: number, variationId: number): Promise<void> {
    for (const [key, a] of this.stockAlerts) if (a.appId === appId && a.userId === userId && a.productId === productId && a.variationId === variationId) this.stockAlerts.delete(key);
  }

  async listStockAlerts(input: { appId: string; productId?: number; userId?: number; waiting?: boolean; limit?: number }): Promise<StockAlert[]> {
    return [...this.stockAlerts.values()]
      .filter((a) => a.appId === input.appId && (input.productId === undefined || a.productId === input.productId) && (input.userId === undefined || a.userId === input.userId) && (!input.waiting || a.notifiedAt === null))
      .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime() || a.id - b.id)
      .slice(0, input.limit ?? 5000)
      .map(clone);
  }

  async listAppsWithStockAlerts(limit: number): Promise<string[]> {
    return [...new Set([...this.stockAlerts.values()].filter((a) => a.notifiedAt === null).map((a) => a.appId))].slice(0, limit);
  }

  async markStockAlertsNotified(appId: string, ids: number[], now: Date): Promise<void> {
    for (const id of ids) {
      const row = this.stockAlerts.get(id);
      if (row && row.appId === appId) this.stockAlerts.set(id, { ...row, notifiedAt: new Date(now) });
    }
  }

  // 269 Admin › SEO
  private seoOverrides = new Map<string, SeoOverride>();
  private seoChanges = new Map<number, SeoChange>();
  private seoChangeId = 0;
  private seoRuns = new Map<string, SeoRun>();

  async listSeoOverrides(): Promise<SeoOverride[]> {
    return [...this.seoOverrides.values()].sort((a, b) => a.path.localeCompare(b.path) || a.lang.localeCompare(b.lang)).map(clone);
  }

  async getSeoOverride(path: string, lang: Lang): Promise<SeoOverride | null> {
    const row = this.seoOverrides.get(`${lang}:${path}`);
    return row ? clone(row) : null;
  }

  async saveSeoOverride(override: SeoOverride): Promise<void> {
    this.seoOverrides.set(`${override.lang}:${override.path}`, clone(override));
  }

  async deleteSeoOverride(path: string, lang: Lang): Promise<boolean> {
    return this.seoOverrides.delete(`${lang}:${path}`);
  }

  async addSeoChange(change: Omit<SeoChange, "id">): Promise<SeoChange> {
    const row: SeoChange = { ...clone(change), id: ++this.seoChangeId };
    this.seoChanges.set(row.id, row);
    return clone(row);
  }

  async getSeoChange(id: number): Promise<SeoChange | null> {
    const row = this.seoChanges.get(id);
    return row ? clone(row) : null;
  }

  async listSeoChanges(filter: { path?: string; lang?: Lang; field?: SeoField; runId?: string; offset: number; limit: number }): Promise<{ items: SeoChange[]; total: number }> {
    const all = [...this.seoChanges.values()]
      .filter((c) => (filter.path === undefined || c.path === filter.path) && (filter.lang === undefined || c.lang === filter.lang) && (filter.field === undefined || c.field === filter.field) && (filter.runId === undefined || c.runId === filter.runId))
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime() || b.id - a.id);
    return { items: all.slice(filter.offset, filter.offset + filter.limit).map(clone), total: all.length };
  }

  async markSeoChangeUndone(id: number, by: string, at: Date): Promise<boolean> {
    const row = this.seoChanges.get(id);
    if (!row || row.undoneAt) return false;
    this.seoChanges.set(id, { ...row, undoneAt: new Date(at), undoneBy: by });
    return true;
  }

  async saveSeoRun(run: SeoRun): Promise<void> {
    this.seoRuns.set(run.id, clone(run));
  }

  async getSeoRun(id: string): Promise<SeoRun | null> {
    const row = this.seoRuns.get(id);
    return row ? clone(row) : null;
  }

  async listSeoRuns(limit: number): Promise<SeoRunListItem[]> {
    return [...this.seoRuns.values()]
      .sort((a, b) => b.startedAt.getTime() - a.startedAt.getTime() || b.id.localeCompare(a.id))
      .slice(0, limit)
      .map(({ facts: _f, audit: _a, keywords: _k, links: _l, progress: _p, ...rest }) => {
        void _f;
        void _a;
        void _k;
        void _l;
        void _p;
        return clone(rest);
      });
  }

  async latestSeoRunWith(part: "audit" | "keywords" | "links" | "any"): Promise<SeoRun | null> {
    const found = [...this.seoRuns.values()]
      .filter((r) => part === "any" || (r[part] ?? null) !== null)
      .sort((a, b) => b.startedAt.getTime() - a.startedAt.getTime() || b.id.localeCompare(a.id))[0];
    return found ? clone(found) : null;
  }

  async deleteSeoRunsBefore(before: Date, keep: number): Promise<number> {
    const kept = new Set(
      [...this.seoRuns.values()]
        .sort((a, b) => b.startedAt.getTime() - a.startedAt.getTime())
        .slice(0, keep)
        .map((r) => r.id),
    );
    let gone = 0;
    for (const run of [...this.seoRuns.values()]) {
      if (!kept.has(run.id) && run.startedAt.getTime() < before.getTime()) {
        this.seoRuns.delete(run.id);
        gone += 1;
      }
    }
    return gone;
  }

  // 277 Admin › SEO: redirects, speed, Search Console by day, the weekly report
  private seoRedirects = new Map<number, SeoRedirect>();
  private seoRedirectId = 0;
  private seoSpeed = new Map<string, SeoSpeed>();
  private seoRankDays = new Map<string, SeoRankDay>();
  private seoReports = new Map<string, SeoWeeklyReport>();

  async listSeoRedirects(): Promise<SeoRedirect[]> {
    return [...this.seoRedirects.values()].sort((a, b) => a.id - b.id).map(clone);
  }

  async getSeoRedirect(id: number): Promise<SeoRedirect | null> {
    const row = this.seoRedirects.get(id);
    return row ? clone(row) : null;
  }

  async saveSeoRedirect(redirect: SeoRedirect): Promise<SeoRedirect | null> {
    const taken = [...this.seoRedirects.values()].some((r) => r.id !== redirect.id && r.fromPath === redirect.fromPath && r.lang === redirect.lang);
    if (taken) return null;
    const row: SeoRedirect = { ...clone(redirect), id: redirect.id || ++this.seoRedirectId };
    if (redirect.id && !this.seoRedirects.has(redirect.id)) return null;
    this.seoRedirects.set(row.id, row);
    return clone(row);
  }

  async deleteSeoRedirect(id: number): Promise<boolean> {
    return this.seoRedirects.delete(id);
  }

  async addSeoRedirectHits(id: number, hits: number, at: Date): Promise<void> {
    const row = this.seoRedirects.get(id);
    if (row) this.seoRedirects.set(id, { ...row, hits: row.hits + hits, lastHitAt: new Date(at) });
  }

  async listSeoSpeed(): Promise<SeoSpeed[]> {
    return [...this.seoSpeed.values()].sort((a, b) => a.path.localeCompare(b.path) || a.lang.localeCompare(b.lang) || a.strategy.localeCompare(b.strategy)).map(clone);
  }

  async saveSeoSpeed(speed: SeoSpeed): Promise<void> {
    this.seoSpeed.set(`${speed.lang}:${speed.strategy}:${speed.path}`, clone(speed));
  }

  async saveSeoRankDays(rows: readonly SeoRankDay[]): Promise<void> {
    for (const row of rows) this.seoRankDays.set(`${row.day}|${row.lang}|${row.path}|${row.query}`, clone(row));
  }

  async listSeoRankDays(filter: { from: string; to: string; totals?: boolean; query?: string; limit: number }): Promise<SeoRankDay[]> {
    return [...this.seoRankDays.values()]
      .filter((r) => r.day >= filter.from && r.day <= filter.to)
      .filter((r) => (filter.totals ? r.query === "" && r.path === "" : r.query !== "" && (filter.query === undefined || r.query === filter.query)))
      .sort((a, b) => b.day.localeCompare(a.day) || b.impressions - a.impressions || a.query.localeCompare(b.query) || a.path.localeCompare(b.path))
      .slice(0, filter.limit)
      .map(clone);
  }

  async deleteSeoRankDaysBefore(day: string): Promise<number> {
    let gone = 0;
    for (const [key, row] of [...this.seoRankDays.entries()]) {
      if (row.day < day) {
        this.seoRankDays.delete(key);
        gone += 1;
      }
    }
    return gone;
  }

  async getSeoReport(week: string): Promise<SeoWeeklyReport | null> {
    const row = this.seoReports.get(week);
    return row ? clone(row) : null;
  }

  async listSeoReports(limit: number): Promise<SeoWeeklyReport[]> {
    return [...this.seoReports.values()].sort((a, b) => b.week.localeCompare(a.week)).slice(0, limit).map(clone);
  }

  async saveSeoReport(report: SeoWeeklyReport): Promise<void> {
    this.seoReports.set(report.week, clone(report));
  }

  // 280 Admin › SEO › Settings
  private seoSettings = new Map<string, SeoSettingRow>();

  async listSeoSettings(): Promise<SeoSettingRow[]> {
    return [...this.seoSettings.values()].sort((a, b) => a.section.localeCompare(b.section)).map(clone);
  }

  async saveSeoSetting(row: SeoSettingRow): Promise<void> {
    this.seoSettings.set(row.section, clone(row));
  }

  // 281 The site editor
  private sitePages = new Map<string, SitePageRecord>();
  private sitePageVersions = new Map<string, SitePageVersion[]>();

  async getSitePage(key: string): Promise<SitePageRecord | null> {
    const page = this.sitePages.get(key);
    return page ? clone(page) : null;
  }

  async listPublishedSitePages(): Promise<{ key: string; version: number; document: SiteDocument }[]> {
    return [...this.sitePages.values()].flatMap((p) => (p.published ? [{ key: p.key, version: p.version, document: clone(p.published) }] : []));
  }

  /** The page's record when `rev` is still its own (a new one for rev 0 and no record), else null. */
  private sitePageAt(key: string, rev: number, now: Date): SitePageRecord | null {
    const page = this.sitePages.get(key);
    if (!page) return rev === 0 ? { key, draft: null, draftAt: null, draftBy: null, published: null, version: 0, publishedAt: null, publishedBy: null, rev: 0, updatedAt: now } : null;
    return page.rev === rev ? page : null;
  }

  async saveSitePageDraft(input: { key: string; document: SiteDocument | null; rev: number; by: string; now: Date }): Promise<SitePageWrite> {
    const page = this.sitePageAt(input.key, input.rev, input.now);
    if (!page) return { ok: false, page: await this.getSitePage(input.key) };
    const next: SitePageRecord = {
      ...page,
      draft: input.document ? clone(input.document) : null,
      draftAt: input.document ? input.now : null,
      draftBy: input.document ? input.by : null,
      rev: page.rev + 1,
      updatedAt: input.now,
    };
    this.sitePages.set(input.key, next);
    return { ok: true, page: clone(next) };
  }

  async publishSitePage(input: { key: string; document: SiteDocument | null; rev: number; by: string; note: string; now: Date }): Promise<SitePageWrite> {
    const page = this.sitePageAt(input.key, input.rev, input.now);
    if (!page) return { ok: false, page: await this.getSitePage(input.key) };
    const version = page.version + 1;
    const document = input.document ? clone(input.document) : null;
    const next: SitePageRecord = {
      ...page,
      draft: null,
      draftAt: null,
      draftBy: null,
      published: document,
      version,
      publishedAt: input.now,
      publishedBy: input.by,
      rev: page.rev + 1,
      updatedAt: input.now,
    };
    this.sitePages.set(input.key, next);
    const versions = this.sitePageVersions.get(input.key) ?? [];
    versions.push({ key: input.key, version, document: document ? clone(document) : null, note: input.note, publishedAt: input.now, publishedBy: input.by });
    this.sitePageVersions.set(input.key, versions);
    return { ok: true, page: clone(next) };
  }

  async listSitePageVersions(key: string, limit: number): Promise<SitePageVersion[]> {
    return [...(this.sitePageVersions.get(key) ?? [])].reverse().slice(0, limit).map(clone);
  }

  async getSitePageVersion(key: string, version: number): Promise<SitePageVersion | null> {
    const found = this.sitePageVersions.get(key)?.find((v) => v.version === version);
    return found ? clone(found) : null;
  }

  async listSitePages(): Promise<SitePageRecord[]> {
    return [...this.sitePages.values()].sort((a, b) => a.key.localeCompare(b.key)).map(clone);
  }

  async deleteSitePage(key: string, rev: number): Promise<boolean> {
    if (this.sitePages.get(key)?.rev !== rev) return false;
    return this.sitePages.delete(key);
  }
  // 272 The website's WooCommerce orders
  private siteOrders = new Map<number, SiteOrder>();
  private siteOrderId = 0;

  async saveSiteOrder(input: SiteOrderInput, now: Date): Promise<{ order: SiteOrder; created: boolean; changed: boolean }> {
    const found = [...this.siteOrders.values()].find((o) => o.appId === input.appId && o.wooId === input.wooId);
    if (!found) {
      const row: SiteOrder = { ...clone(input), id: ++this.siteOrderId, createdAt: new Date(now), updatedAt: new Date(now), notifiedAt: null };
      this.siteOrders.set(row.id, row);
      return { order: clone(row), created: true, changed: true };
    }
    if (found.siteUpdatedAt.getTime() > input.siteUpdatedAt.getTime()) return { order: clone(found), created: false, changed: false };
    const row: SiteOrder = { ...found, ...clone(input), id: found.id, createdAt: found.createdAt, updatedAt: new Date(now), notifiedAt: found.notifiedAt };
    this.siteOrders.set(row.id, row);
    return { order: clone(row), created: false, changed: true };
  }

  async getSiteOrder(appId: string, id: number): Promise<SiteOrder | null> {
    const row = this.siteOrders.get(id);
    return row && row.appId === appId ? clone(row) : null;
  }

  async listSiteOrders(filter: { appId: string; groups: SiteOrderGroup[]; placedFrom?: Date; placedBefore?: Date; offset: number; limit: number }): Promise<{ items: SiteOrder[]; total: number }> {
    const all = [...this.siteOrders.values()]
      .filter((o) => o.appId === filter.appId && o.group !== null && filter.groups.includes(o.group))
      .filter((o) => (!filter.placedFrom || o.placedAt.getTime() >= filter.placedFrom.getTime()) && (!filter.placedBefore || o.placedAt.getTime() < filter.placedBefore.getTime()))
      .sort((a, b) => b.placedAt.getTime() - a.placedAt.getTime() || b.id - a.id);
    return { items: all.slice(filter.offset, filter.offset + filter.limit).map(clone), total: all.length };
  }

  async markSiteOrderNotified(appId: string, id: number, now: Date): Promise<boolean> {
    const row = this.siteOrders.get(id);
    if (!row || row.appId !== appId || row.notifiedAt) return false;
    this.siteOrders.set(id, { ...row, notifiedAt: new Date(now) });
    return true;
  }

  // 300 The website's own statistics: kept under no client or app.
  private siteSalts = new Map<string, string>();
  private siteVisits = new Map<string, { visit: SiteVisit }>();
  private siteHits = new Map<string, { hit: SiteHit }>();

  async siteDaySalt(day: string, fresh: string): Promise<string> {
    if (!this.siteSalts.has(day)) this.siteSalts.set(day, fresh);
    return this.siteSalts.get(day)!;
  }

  async deleteSiteSaltsBefore(day: string): Promise<number> {
    let n = 0;
    for (const key of [...this.siteSalts.keys()]) if (key < day && this.siteSalts.delete(key)) n += 1;
    return n;
  }

  async findSiteVisit(visitor: string, area: SiteArea, since: Date): Promise<SiteVisit | null> {
    const found = [...this.siteVisits.values()]
      .map((r) => r.visit)
      .filter((v) => v.visitor === visitor && v.area === area && v.lastAt.getTime() >= since.getTime())
      .sort((a, b) => b.lastAt.getTime() - a.lastAt.getTime())[0];
    return found ? clone(found) : null;
  }

  async createSiteVisit(visit: SiteVisit): Promise<void> {
    this.siteVisits.set(visit.id, { visit: clone(visit) });
  }

  async addSiteHits(visitId: string, sent: SiteHit[]): Promise<void> {
    const visit = this.siteVisits.get(visitId)?.visit;
    const hits = sent.filter((h) => !this.siteHits.has(h.id));
    if (!visit || hits.length === 0) return;
    for (const hit of hits) this.siteHits.set(hit.id, { hit: clone(hit) });
    const views = hits.filter((h) => h.kind === "view");
    visit.views += views.length;
    visit.clicks += hits.length - views.length;
    visit.lastAt = new Date(hits[hits.length - 1]!.at);
    if (views.length) visit.exitPath = views[views.length - 1]!.path;
  }

  async endSiteHit(id: string, end: HitEnd, now: Date): Promise<boolean> {
    const hit = this.siteHits.get(id)?.hit;
    if (!hit || hit.kind !== "view") return false;
    const seconds = Math.max(hit.seconds, end.seconds);
    const visit = this.siteVisits.get(hit.visitId)?.visit;
    if (visit) {
      visit.seconds += seconds - hit.seconds;
      visit.lastAt = new Date(now);
    }
    Object.assign(hit, { seconds, scroll: Math.max(hit.scroll, end.scroll), lcp: end.lcp ?? hit.lcp, inp: end.inp ?? hit.inp, cls: end.cls ?? hit.cls, ttfb: end.ttfb ?? hit.ttfb });
    return true;
  }

  async markSiteSignUp(visitor: string, since: Date): Promise<boolean> {
    const visit = await this.findSiteVisit(visitor, "website", since);
    if (!visit) return false;
    this.siteVisits.get(visit.id)!.visit.signedUp = true;
    return true;
  }

  async deleteSiteVisitsBefore(day: string, limit: number): Promise<number> {
    const old = new Set([...this.siteVisits.values()].filter((r) => r.visit.day < day).slice(0, limit).map((r) => r.visit.id));
    for (const id of old) this.siteVisits.delete(id);
    for (const [id, { hit }] of this.siteHits) if (old.has(hit.visitId)) this.siteHits.delete(id);
    return old.size;
  }

  private siteVisitsOf(days: DayRange | null, filter: VisitFilter): SiteVisit[] {
    const { path, ...values } = filter;
    const saw = path === undefined ? null : new Set([...this.siteHits.values()].filter(({ hit }) => hit.kind === "view" && hit.path === path).map(({ hit }) => hit.visitId));
    return [...this.siteVisits.values()]
      .map((r) => r.visit)
      .filter(
        (v) =>
          (!days || (v.day >= days.from && v.day <= days.to)) &&
          (!saw || saw.has(v.id)) &&
          Object.entries(values).every(([key, value]) => value === undefined || (value === "-" ? v[key as VisitKey] === null : v[key as VisitKey] === value)),
      );
  }

  private siteSums(visits: SiteVisit[]): VisitTotals {
    const sum = (of: (v: SiteVisit) => number) => visits.reduce((n, v) => n + of(v), 0);
    return {
      visitors: new Set(visits.map((v) => v.visitor)).size,
      visits: visits.length,
      views: sum((v) => v.views),
      bounces: visits.filter((v) => v.views <= 1 && v.clicks === 0).length,
      seconds: sum((v) => v.seconds),
      signUps: visits.filter((v) => v.signedUp).length,
      clicks: sum((v) => v.clicks),
    };
  }

  async siteTotals(days: DayRange, filter: VisitFilter): Promise<VisitTotals> {
    return this.siteSums(this.siteVisitsOf(days, filter));
  }

  async siteGroups(days: DayRange, by: [VisitKey] | [VisitKey, VisitKey], filter: VisitFilter, options: { order?: "visitors" | "key"; limit?: number } = {}): Promise<VisitGroup[]> {
    const text = (v: SiteVisit, key: VisitKey) => {
      const value = v[key];
      return value === null ? null : typeof value === "boolean" ? String(Number(value)) : String(value);
    };
    const groups = new Map<string, { key: string | null; key2: string | null; visits: SiteVisit[] }>();
    for (const v of this.siteVisitsOf(days, filter)) {
      const key = text(v, by[0]);
      const key2 = by[1] ? text(v, by[1]) : null;
      const id = JSON.stringify([key, key2]);
      const group = groups.get(id) ?? { key, key2, visits: [] };
      group.visits.push(v);
      groups.set(id, group);
    }
    const order = (a: string | null, b: string | null, key: VisitKey) => (a === null ? (b === null ? 0 : -1) : b === null ? 1 : key === "hour" ? Number(a) - Number(b) : a.localeCompare(b));
    return [...groups.values()]
      .map(({ visits, key, key2 }) => ({ key, key2, ...this.siteSums(visits) }))
      .sort((a, b) =>
        options.order === "key"
          ? order(a.key, b.key, by[0]) || (by[1] ? order(a.key2, b.key2, by[1]) : 0)
          : b.visitors - a.visitors || b.visits - a.visits || order(a.key, b.key, by[0]),
      )
      .slice(0, options.limit ?? 20_000);
  }

  private siteHitsOf(kind: SiteHit["kind"], days: DayRange, filter: VisitFilter): { hit: SiteHit; visit: SiteVisit }[] {
    const visits = new Map(this.siteVisitsOf(null, filter).map((v) => [v.id, v]));
    return [...this.siteHits.values()].flatMap(({ hit }) => {
      const visit = visits.get(hit.visitId);
      return visit && hit.kind === kind && hit.day >= days.from && hit.day <= days.to ? [{ hit, visit }] : [];
    });
  }

  async siteTopPages(days: DayRange, filter: VisitFilter, limit: number): Promise<PageGroup[]> {
    const groups = new Map<string, { hit: SiteHit; visit: SiteVisit }[]>();
    for (const row of this.siteHitsOf("view", days, filter)) groups.set(row.hit.path, [...(groups.get(row.hit.path) ?? []), row]);
    return [...groups]
      .map(([path, rows]) => {
        const read = rows.filter((r) => r.hit.scroll > 0);
        return {
          path,
          views: rows.length,
          visitors: new Set(rows.map((r) => r.visit.visitor)).size,
          seconds: rows.reduce((n, r) => n + r.hit.seconds, 0),
          scroll: read.length ? Math.round(read.reduce((n, r) => n + r.hit.scroll, 0) / read.length) : 0,
          missing: rows.filter((r) => r.hit.missing).length,
        };
      })
      .sort((a, b) => b.views - a.views || a.path.localeCompare(b.path))
      .slice(0, limit);
  }

  async siteClicks(days: DayRange, filter: VisitFilter, by: "target" | "path"): Promise<ClickGroup[]> {
    const groups = new Map<string, { name: string; value: string | null; visitors: Set<string>; clicks: number }>();
    for (const { hit, visit } of this.siteHitsOf("click", days, filter)) {
      const value = by === "target" ? hit.target : hit.path;
      const id = JSON.stringify([hit.name, value]);
      const group = groups.get(id) ?? { name: hit.name ?? "", value, visitors: new Set<string>(), clicks: 0 };
      group.clicks += 1;
      group.visitors.add(visit.visitor);
      groups.set(id, group);
    }
    return [...groups.values()]
      .sort((a, b) => b.clicks - a.clicks || a.name.localeCompare(b.name) || (a.value ?? "").localeCompare(b.value ?? ""))
      .map((g) => ({ name: g.name, target: by === "target" ? g.value : null, path: by === "path" ? g.value : null, clicks: g.clicks, visitors: g.visitors.size }));
  }

  async siteSpeed(days: DayRange, filter: VisitFilter, limit: number): Promise<SpeedRow[]> {
    return this.siteHitsOf("view", days, filter)
      .filter(({ hit }) => hit.lcp !== null || hit.ttfb !== null)
      .sort((a, b) => b.hit.at.getTime() - a.hit.at.getTime())
      .slice(0, limit)
      .map(({ hit, visit }) => ({ path: hit.path, device: visit.device, lcp: hit.lcp, inp: hit.inp, cls: hit.cls, ttfb: hit.ttfb }));
  }

  async listSiteVisits(input: { days?: DayRange; since?: Date; filter: VisitFilter; limit: number; offset?: number }): Promise<SiteVisit[]> {
    const at = (v: SiteVisit) => (input.since ? v.lastAt : v.startedAt).getTime();
    return this.siteVisitsOf(input.days ?? null, input.filter)
      .filter((v) => !input.since || v.lastAt.getTime() >= input.since.getTime())
      .sort((a, b) => at(b) - at(a) || a.id.localeCompare(b.id))
      .slice(input.offset ?? 0, (input.offset ?? 0) + input.limit)
      .map(clone);
  }

  async listSiteHits(visitIds: string[]): Promise<SiteHit[]> {
    const wanted = new Set(visitIds);
    return [...this.siteHits.values()]
      .map((r) => r.hit)
      .filter((h) => wanted.has(h.visitId))
      .sort((a, b) => a.at.getTime() - b.at.getTime() || a.id.localeCompare(b.id))
      .map(clone);
  }

  async firstSiteDay(): Promise<string | null> {
    return [...this.siteVisits.values()].map((r) => r.visit.day).sort()[0] ?? null;
  }
}

/** 300 How many of each name fell in each UTC hour, the earliest first (as MySQL groups them). */
function byHour<T extends string>(rows: { name: T; at: Date }[]): { name: T; at: Date; count: number }[] {
  const hours = new Map<string, { name: T; at: Date; count: number }>();
  for (const { name, at } of rows) {
    const hour = Math.floor(at.getTime() / 3_600_000) * 3_600_000;
    const row = hours.get(`${hour} ${name}`);
    if (row) row.count += 1;
    else hours.set(`${hour} ${name}`, { name, at: new Date(hour), count: 1 });
  }
  return [...hours.values()].sort((a, b) => a.at.getTime() - b.at.getTime() || a.name.localeCompare(b.name));
}

/** 61 Whether `at` is in [from, to). */
function within(at: Date | null | undefined, from: Date, to: Date): boolean {
  return Boolean(at) && at!.getTime() >= from.getTime() && at!.getTime() < to.getTime();
}

/** 61 How many and the sum per currency (currencies in alphabetical order, as the database groups them). */
function paidTotals(rows: { currency: string; cents: number }[]): PaidTotals {
  const totals = new Map<string, number>();
  for (const row of rows) totals.set(row.currency, (totals.get(row.currency) ?? 0) + row.cents);
  return { count: rows.length, totals: [...totals].sort(([a], [b]) => a.localeCompare(b)).map(([currency, cents]) => ({ currency, cents })) };
}
