import type { Channel, Device, SiteArea, SiteHit } from "../site-analytics/types";
import type { DownloadPageSettings, LiabilityAcceptance, ProductDimensions, ProductMakeDays, StoreRequestAnswer, StoreRequestCustomer, StoreRequestStatus, ProductSpec, TradeInGrade, TradeInStatus, ProductTranslations } from "../data/types";
import type { AgencyApplicationStatus, AgencyBrand, AgencyClientCount, AgencyMessaging, AgencySaleKind, AgencySaleMethod, AgencySaleStatus, AgencySales } from "../data/types";
import type { OrderMoney } from "../market/money";
import type { SiteOrder, SiteOrderGroup } from "../data/site-order-types";
import type {
  AppAuthKey,
  // 136 Yallapp sets up notifications
  FirebaseAppPlatform,
  FirebaseAppStatus,
  FirebaseAppVariant,
  FirebaseProject,
  FirebaseProjectCreation,
  FirebaseProjectStatus,
  PlatformKeyPurpose,
  PlatformSigningKey,
  PushSetup,
  AppBackend,
  AppSection,
  AppType,
  AppVertical,
  AssetKind,
  CatalogCurrency,
  CatalogFulfilment,
  LoyaltyReason, OrderPoints, OrderReturn, OrderShipment, CatalogVariants, CatalogOrder, OrderManualPayment,
  // 131 The flower shop
  OrderDelivery,
  DeliveryStage,
  OrderStageEntry,
  OrderStageRefund,
  OrderCustomerCurrency,
  StorePlatformOrder,
  StorePlatformOrderStatus,
  StoreFlashSale,
  // 289.14 "Buy X, get Y" offers
  OrderOffer,
  StoreOfferScope,
  AddonRule,
  ProductDetails,
  GiftOccasion,
  // 165 The app's stories
  AppStory,
  CatalogOptionGroup,
  CatalogCustomer,
  CatalogOrderLine,
  CatalogOrderStatus,
  CatalogVendorPart,
  CatalogSettings,
  FulfilmentStatus,
  ConnectorConfig,
  HostedSettings,
  PlatformSettingKey,
  PlanPaymentStatus,
  YallappSubscriptionStatus,
  PaymentProviderId,
  BookingSetup,
  CourseSetup,
  BookingStatus,
  IntakeAnswer,
  ClassBookingStatus,
  ClassSessionStatus,
  MembershipPeriod,
  PushPreferences,
  PushProvider,
  HostedAppRole,
  StaffAppPlace,
  OwnerPushPreferences,
  OwnerLiveActivity,
  OwnerPushSounds,
  ShopPauses,
  ScheduledNotificationStatus,
  CourseQuestionStatus,
  MoreStoresRow,
  AuditChanges,
  OwnerNoticeKind,
  IntegrationChecks,
  LinksCheckSnapshot,
  CrashIssueStatus,
  ApiWebhookEvent,
  ApiWebhookStatus,
  PaymentRefund,
  RefundKind,
  // 51 Media and storage
  MediaKind,
  MediaStatus,
  PaidStoragePack,
  PlanPaymentMethod,
  PlanPaymentPurpose,
  // 73 Deleted apps and kept billing records
  AppDeletion,
  AppDeletionStatus,
  AppMoveKind,
  AppMoveStatus,
  KeptBillingRecord,
  // 77 Chat
  ChatSettings,
  MediaSource,
  ChatMemberSource,
  ChatConversationKind,
  ChatSenderKind,
  ChatReportReason,
  ChatReportOutcome,
  // 289.15 The shop's spin wheel.
  StoreWheelFrequency,
  StoreWheelSlice,
  StoreWheelSpin,
  // 289.17 The shop's lives.
  StoreLivePlatform,
  // 289.16 Group buying.
  OrderGroupBuy,
  StoreGroupStatus,
  StoreGroupMemberOutcome,
  StoreGroupPlace,
} from "../data/types";
// 11.6 and 11.8
import type { AutoScreenshots, BuildFailure, BuildRelease, BuildVariant, FileRequestKind, FileRequestStatus, LangText, ListingTranslation, ReviewsRow, RolloutState, ScreenshotFrame, StagedRelease } from "../data/types";
import type { ApiWebhookData, OwnFontFile, StorePurchaseEventKind, StoreAccountSource, StoreBillingItem, StoreBillingSettings, StorePlatform, StoreProductKind, StoreProductSync } from "../data/types";
import type { AnnouncementAudience, AnnouncementKind, AnnouncementSeverity, CouponDiscount, CouponRedemption } from "../data/types";
import type { CustomAppStatus } from "../data/types";
import type { CustomAppKitChanges } from "../custom-apps/kit";
import type { SeoAuditResult, SeoChangeReason, SeoField, SeoKeywordData, SeoLinkReport, SeoPageFacts, SeoRun, SeoRunStage, SeoRunSummary, SeoSpeed, SeoWeeklyReportData } from "../seo-bot/types";
import type { Plan, PlanFeature } from "../plans";
// 133 Add-ons
import type { AddonBilling, AddonKind, AddonLimit, AddonTaskStatus, AppAddonStatus, PaidAddon } from "../addons/types";
import type { PaidYalla, YallaCodeStatus, YallaEntitlementSource, YallaProduct } from "../yalla/types";
import type { PeriodMonths } from "../billing/periods";
import type { ArabicTag, MatchedStep, PhraseLang } from "../bot/intents";
// 252 Contracts
import type { ContractEventKind, ContractFields, ContractParties, ContractStatus, ContractTemplateReview, ContractVersionStatus, SignatureMethod } from "../contracts/types";
import type { BotUnmatchedStatus } from "../bot/types";
import type { MailAudience, MailCampaignStatus, MailContactSource, MailContents, MailEventKind, MailLang, MailRecipientStatus, MailSuppressionReason } from "../mailing/types";
import type { Layout, LayoutBlock, LayoutContent, StudioPage } from "../pages/types";
// 106 Studio Market
import type { DesignerProfileReview, MarketPlanPrice, MarketTemplate, MarketTemplateCover } from "../data/types";
import type { MarketDiscountKind, MarketPlanPeriod } from "../data/types";
import type { AdminRole } from "../admin/permissions";
import type { DemoId } from "../demo/constants";
import type { ReviewRating } from "../reviews/types";
import type { ReviewSource } from "../brands";
import type { AccountManagerCallStatus, PrimeAlertSetting, StaffHours } from "../data/types";
// 126 Travel
import type { TravelAlertData, TravelBookingData, TravelFlightData, TravelHotelData, TravelReviewData, TravelRoomData } from "../travel/rows";
import type { TravelBookingStatus, TravelSettings } from "../data/types";
// 260 The car showroom
import type { ShowroomInquiryData, ShowroomRentalData, ShowroomSellData, ShowroomTestDriveData, ShowroomVehicleData } from "../showroom/rows";
import type { ShowroomInquiryStatus, ShowroomListing, ShowroomRentalStatus, ShowroomSellStatus, ShowroomSettings, ShowroomTestDriveStatus, ShowroomVehicleStatus } from "../data/types";
import {
  type AnyMySqlColumn,
  bigint,
  boolean,
  double,
  customType,
  datetime,
  foreignKey,
  index,
  int,
  mediumtext,
  mysqlTable,
  primaryKey,
  text,
  smallint,
  tinyint,
  uniqueIndex,
  varchar,
} from "drizzle-orm/mysql-core";
import { sql } from "drizzle-orm";
import type { ListingInquiryStatus, ListingPurpose, ListingSettings, ListingStatus } from "../data/types";
// 23 News & blog
import type { ArticleStatus, NewsSettings } from "../data/types";
// 28 Events & tickets
import type { EventSettings, EventStatus, TicketStatus } from "../data/types";
// 29 Charity & donations
import type { CampaignStatus, DonationRecurring, DonationSettings, DonationStatus } from "../data/types";
// 104 Delivery and courier companies
import type {
  DeliverySettings,
  FoodOrderLine,
  FoodOrderStage,
  FoodOrder,
  Ride,
  DriverDetails,
  RideCancellation,
  RideFareMode,
  RideFares,
  RideStage,
  RideStatus,
  FoodOrderStatus,
  FoodRejection,
  OpeningPeriod,
  PackageSize,
  RestaurantMenu,
  MarketUnit,
  ComplaintDecision,
  ComplaintReason,
  ComplaintStatus,
  MarketOrderLine,
  MarketOrderStage,
  MarketOrderStatus,
  MarketOrder,
  MarketComplaint,
  VendorClosedDates,
  VendorDelay,
  VendorDelivery,
  VendorEdit,
  VendorKind,
  VendorRole,
  ApplicationField,
  MarketApplicationStatus,
  MarketClubMember,
  ShipmentPlace,
  ShipmentStage,
  ShipmentStatus,
} from "../data/types";
// 44 Analytics
import type { AnalyticsEventType, AnalyticsItemKind, AnalyticsMetric, InstallStore, LinkSource } from "../analytics/types";
// 14.1 We publish for you
import type { PublishingChecklist, PublishingListing, PublishingMode, PublishingStatus, PublishingStore } from "../data/types";
import type { AppErrorSource, MilestoneKind, ProductDay, SignupSource, TeamAlertKind, WatchedJob } from "../data/types";
import type { NotificationAudience, NotificationCampaignStatus } from "../data/types";
import type { TeacherStatus } from "../data/types";
// 105.4 Schools
import type {
  SchoolAssessmentKind,
  SchoolAttendanceStatus,
  SchoolBehaviourKind,
  SchoolCheckin,
  SchoolCheckinCorrection,
  SchoolCheckinMethod,
  SchoolEventAudience,
  SchoolEventKind,
  SchoolFeeStatus,
  SchoolFileRef,
  SchoolLeaveKind,
  SchoolLeaveStatus,
  SchoolReportComment,
  SchoolReportField,
  SchoolReportKind,
  SchoolReportStatus,
  SchoolRole,
  SchoolSettings,
  SchoolWorkHours,
} from "../data/types";
// 113.10 The school bus; 113.11 the library
import type { SchoolBookHoldStatus, SchoolBusMarkStatus, SchoolBusRunStatus, SchoolBusTrip } from "../data/types";
import type { SchoolExcuseStatus, SchoolPickupPerson, SchoolSlipAudience } from "../data/types";
// 113.12 Salaries
import type { SchoolPayRecord, SchoolPayslipAttendance, SchoolPayslipLine, SchoolPayslipStatus, SchoolSalaryAllowance } from "../data/types";
// 113.9 Universities
import type { UniEnrolmentStatus, UniMeeting, UniPlanCourse, UniRegistrationStatus, UniSettings } from "../data/types";
import type { SiteDocument } from "../site-editor/types";
import type { YallaTemplate } from "../yalla/templates";

/**
 * MySQL schema (MySQL 8.0.13+ and MariaDB 10.3+, the usual cPanel servers).
 * JSON is stored as LONGTEXT and parsed in code, because MariaDB's JSON type
 * is an alias that mysql2 returns as a string. Times are UTC with milliseconds.
 */

const jsonText = <T>(name: string) =>
  customType<{ data: T; driverData: string }>({
    dataType: () => "longtext",
    toDriver: (value) => JSON.stringify(value),
    fromDriver: (value) => JSON.parse(value) as T,
  })(name);

/** JSON whose times are written as ISO strings and read back as dates (`at` keys named here). */
const jsonDated = <T>(name: string, dates: readonly string[]) =>
  customType<{ data: T; driverData: string }>({
    dataType: () => "longtext",
    toDriver: (value) => JSON.stringify(value),
    fromDriver: (value) => {
      const parsed = JSON.parse(value) as Record<string, unknown> | null;
      if (!parsed || typeof parsed !== "object") return parsed as T;
      for (const key of dates) if (typeof parsed[key] === "string") parsed[key] = new Date(parsed[key]);
      return parsed as T;
    },
  })(name);

/** 289 A JSON list whose items' times (`at` keys named here) are written as ISO strings and read back as dates. */
const jsonDatedList = <T>(name: string, dates: readonly string[]) =>
  customType<{ data: T; driverData: string }>({
    dataType: () => "longtext",
    toDriver: (value) => JSON.stringify(value),
    fromDriver: (value) => {
      const parsed = JSON.parse(value) as unknown;
      if (!Array.isArray(parsed)) return parsed as T;
      for (const item of parsed) {
        if (!item || typeof item !== "object") continue;
        const row = item as Record<string, unknown>;
        for (const key of dates) if (typeof row[key] === "string") row[key] = new Date(row[key]);
      }
      return parsed as T;
    },
  })(name);

const id = (name: string) => varchar(name, { length: 36 });
const time = (name: string) => datetime(name, { mode: "date", fsp: 3 });
/**
 * An auto-increment id. Not drizzle's serial(): its SQL ("serial AUTO_INCREMENT")
 * is a syntax error on MariaDB, which the production database runs.
 */
const autoId = (name: string) => bigint(name, { mode: "number", unsigned: true }).autoincrement();

export const users = mysqlTable(
  "users",
  {
    id: id("id").primaryKey(),
    email: varchar("email", { length: 191 }).notNull(),
    name: varchar("name", { length: 120 }).notNull(),
    passwordHash: varchar("password_hash", { length: 255 }),
    sessionVersion: int("session_version").notNull().default(1),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
    lastSignInAt: time("last_sign_in_at"),
    // 56 The dashboard's language this person chose ("en", "ar", "tr"); null until they choose one.
    language: varchar("language", { length: 8 }),
    // 231 When the person proved the email is theirs (lib/auth/email-confirm.ts); null until then.
    emailVerifiedAt: time("email_verified_at"),
  },
  (t) => [uniqueIndex("users_email_unique").on(t.email)],
);

export const clients = mysqlTable(
  "clients",
  {
    id: id("id").primaryKey(),
    userId: id("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    whatsapp: varchar("whatsapp", { length: 32 }).notNull(),
    siteUrl: varchar("site_url", { length: 255 }).notNull(),
    status: varchar("status", { length: 16 }).notNull().$type<"pending" | "active" | "suspended">(),
    paymentNote: text("payment_note"),
    activatedAt: time("activated_at"),
    // 52 The account's country: the currency Yallapp's prices are shown in.
    country: varchar("country", { length: 2 }),
    // 125 The account manager Yallapp chose from its team (VIP).
    accountManagerId: id("account_manager_id").references((): AnyMySqlColumn => users.id, { onDelete: "set null" }),
    // The team's own note on the client (Admin › Clients › a client), never shown to the client.
    teamNote: text("team_note"),
    // 92 The agency the client came through; null: Yallapp's own client.
    agencyId: id("agency_id").references((): AnyMySqlColumn => agencies.id, { onDelete: "set null" }),
    // 317.13 The account has no contract to sign (a free or a test account), as the team said; null: as everyone.
    contractChoice: varchar("contract_choice", { length: 12 }).$type<"not_needed">(),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [uniqueIndex("clients_user_unique").on(t.userId), index("clients_status_idx").on(t.status), index("clients_agency_idx").on(t.agencyId)],
);

/** 92 Agencies: a client account the team marked as one, its tier and own discount (lib/agencies). */
export const agencies = mysqlTable(
  "agencies",
  {
    id: id("id").primaryKey(),
    clientId: id("client_id")
      .notNull()
      .references((): AnyMySqlColumn => clients.id, { onDelete: "cascade" }),
    name: varchar("name", { length: 120 }).notNull(),
    status: varchar("status", { length: 16 }).notNull().$type<"active" | "suspended" | "ended">(),
    tier: varchar("tier", { length: 32 }).notNull(),
    // Basis points; null: the tier's.
    discountBp: int("discount_bp"),
    noContact: boolean("no_contact").notNull().default(false),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
    endedAt: time("ended_at"),
    // 92.6 Its prices for its clients and how they pay it (the gateway's keys encrypted).
    sales: jsonText<AgencySales>("sales"),
    // 92.8 White label: its brand, and whether the team turned it on (a tier where it's paid).
    brand: jsonText<AgencyBrand>("brand"),
    whiteLabelOn: boolean("white_label_on").notNull().default(false),
    // 92.9 Its own domain (served once our team set it up on the proxy) and its ready address of ours.
    domain: varchar("domain", { length: 191 }),
    domainLive: boolean("domain_live").notNull().default(false),
    subdomain: varchar("subdomain", { length: 40 }),
    // 92.10 Its own email server and WhatsApp number for its clients' messages (the password and key encrypted).
    messaging: jsonText<AgencyMessaging>("messaging"),
  },
  (t) => [
    uniqueIndex("agencies_client_unique").on(t.clientId),
    index("agencies_status_idx").on(t.status),
    uniqueIndex("agencies_domain_unique").on(t.domain),
    uniqueIndex("agencies_subdomain_unique").on(t.subdomain),
  ],
);

/**
 * One license per app: its plan, end date and key (bound to one site).
 * `app_id` is null only for a license given before the account's first app
 * exists; creating that app takes it (and its plan payments).
 */
export const licenses = mysqlTable(
  "licenses",
  {
    id: id("id").primaryKey(),
    clientId: id("client_id")
      .notNull()
      .references(() => clients.id, { onDelete: "cascade" }),
    appId: id("app_id").references((): AnyMySqlColumn => apps.id, { onDelete: "cascade" }),
    keyHash: varchar("key_hash", { length: 64 }).notNull(),
    keyEncrypted: text("key_encrypted").notNull(),
    keyLast4: varchar("key_last4", { length: 4 }).notNull(),
    plan: varchar("plan", { length: 16 }).notNull().$type<Plan>(),
    expiresAt: time("expires_at").notNull(),
    // 13.3 A downgrade that starts when the paid period ends.
    nextPlan: varchar("next_plan", { length: 16 }).$type<Plan>(),
    nextPlanAt: time("next_plan_at"),
    // 68 The end date the WordPress site was last asked to check at (once per end).
    endRefreshedFor: time("end_refreshed_for"),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [
    index("licenses_client_idx").on(t.clientId),
    uniqueIndex("licenses_app_unique").on(t.appId),
    uniqueIndex("licenses_key_hash_unique").on(t.keyHash),
  ],
);

export const activations = mysqlTable("license_activations", {
  licenseId: id("license_id")
    .primaryKey()
    .references(() => licenses.id, { onDelete: "cascade" }),
  siteUrl: varchar("site_url", { length: 255 }).notNull(),
  siteUrlRaw: varchar("site_url_raw", { length: 2048 }).notNull(),
  pluginVersion: varchar("plugin_version", { length: 32 }).notNull(),
  wpVersion: varchar("wp_version", { length: 32 }),
  lms: varchar("lms", { length: 64 }),
  // 30 "" when the site has none, null when the plugin didn't say (before Phase 30).
  store: varchar("store", { length: 64 }),
  bookings: varchar("bookings", { length: 64 }),
  activatedAt: time("activated_at").notNull(),
  lastCheckedAt: time("last_checked_at").notNull(),
});

export const apps = mysqlTable(
  "apps",
  {
    id: id("id").primaryKey(),
    clientId: id("client_id")
      .notNull()
      .references(() => clients.id, { onDelete: "cascade" }),
    appType: varchar("app_type", { length: 16 }).notNull().$type<AppType>(),
    // 103R "studio" for a Yallapp Studio project (lib/data/types.ts AppSection).
    section: varchar("section", { length: 8 }).notNull().default("regular").$type<AppSection>(),
    // 20 The kind of business (lib/app/kinds.ts); null for the engine's own wording.
    vertical: varchar("vertical", { length: 16 }).$type<AppVertical>(),
    siteUrl: varchar("site_url", { length: 255 }),
    backend: varchar("backend", { length: 20 }).notNull().default("wordpress").$type<AppBackend>(),
    apiBaseUrl: varchar("api_base_url", { length: 2048 }),
    setupRequestedAt: time("setup_requested_at"),
    setupNote: text("setup_note"),
    appName: varchar("app_name", { length: 60 }),
    shortName: varchar("short_name", { length: 24 }),
    iconAssetId: id("icon_asset_id"),
    logoAssetId: id("logo_asset_id"),
    primaryColor: varchar("primary_color", { length: 7 }).notNull(),
    splashColor: varchar("splash_color", { length: 7 }).notNull(),
    template: varchar("template", { length: 16 }).notNull().$type<"classic" | "bold" | "minimal">(),
    font: varchar("font", { length: 64 }).notNull(),
    // 33 The ready-made design the owner last started from (lib/pages/designs); null for none.
    design: varchar("design", { length: 40 }),
    androidPackage: varchar("android_package", { length: 150 }),
    iosBundleId: varchar("ios_bundle_id", { length: 155 }),
    storeTitle: varchar("store_title", { length: 60 }),
    shortDescription: varchar("short_description", { length: 160 }),
    fullDescription: text("full_description"),
    supportEmail: varchar("support_email", { length: 191 }),
    privacyUrl: varchar("privacy_url", { length: 2048 }),
    phoneScreenshotIds: jsonText<string[]>("phone_screenshot_ids").notNull().default(sql`('[]')`),
    iphoneScreenshotIds: jsonText<string[]>("iphone_screenshot_ids").notNull().default(sql`('[]')`),
    firebaseAndroidAssetId: id("firebase_android_asset_id"),
    firebaseIosAssetId: id("firebase_ios_asset_id"),
    connector: jsonText<ConnectorConfig>("connector"),
    hostedSettings: jsonText<HostedSettings>("hosted_settings"),
    catalogSettings: jsonText<CatalogSettings>("catalog_settings"),
    // 214 Pause the shop (lib/shop/pause.ts).
    shopPause: jsonText<ShopPauses>("shop_pause"),
    // 77 The chat's settings (null: on when the plan has chat, without course groups).
    chatSettings: jsonText<ChatSettings>("chat_settings"),
    // 83.3 The switches turned off for the app (lib/app/switches.ts).
    switches: jsonText<Partial<Record<string, boolean>>>("switches"),
    bookingSetup: jsonText<BookingSetup>("booking_setup"),
    courseSetup: jsonText<CourseSetup>("course_setup"),
    // 100.2 Courses and memberships sold through the stores.
    storeBilling: jsonText<StoreBillingSettings>("store_billing"),
    firebaseServiceAccountEncrypted: text("firebase_service_account_encrypted"),
    // 136 "yallapp": Yallapp registers the apps in its own Firebase project (`firebase_project_id`); null: the client's own Firebase.
    pushSetup: varchar("push_setup", { length: 8 }).$type<PushSetup>(),
    firebaseProjectId: varchar("firebase_project_id", { length: 64 }),
    // 136.45 A WordPress app's owner chose Yallapp's Firebase while the site's plugin relays (0.4.49+); null: a WordPress app stays on its own.
    pushRelayAt: time("push_relay_at"),
    // 165 When the Studio design's stories were copied into Dashboard › Stories (once); null: not yet.
    storiesSeededAt: time("stories_seeded_at"),
    // 165 When the owner last saved its stories in Dashboard › Stories (not the copy from Studio); null: never, Studio's design shows.
    storiesSavedAt: time("stories_saved_at"),
    googlePlayKeyEncrypted: text("google_play_key_encrypted"),
    googlePlayClientEmail: varchar("google_play_client_email", { length: 191 }),
    ascIssuerId: varchar("asc_issuer_id", { length: 64 }),
    ascKeyId: varchar("asc_key_id", { length: 32 }),
    ascPrivateKeyEncrypted: text("asc_private_key_encrypted"),
    androidUploadKeyEncrypted: text("android_upload_key_encrypted"),
    iosDistributionEncrypted: text("ios_distribution_encrypted"),
    // 35 Samsung Galaxy Store: content ID and Seller Portal service account (private key encrypted).
    galaxyContentId: varchar("galaxy_content_id", { length: 20 }),
    galaxyServiceAccountId: varchar("galaxy_service_account_id", { length: 64 }),
    galaxyKeyEncrypted: text("galaxy_key_encrypted"),
    // 36 Huawei AppGallery: app ID, Connect API client (secret encrypted), agconnect-services.json, Push Kit app secret (encrypted).
    huaweiAppId: varchar("huawei_app_id", { length: 20 }),
    huaweiClientId: varchar("huawei_client_id", { length: 64 }),
    huaweiClientSecretEncrypted: text("huawei_client_secret_encrypted"),
    huaweiAgconnectAssetId: id("huawei_agconnect_asset_id"),
    huaweiPushSecretEncrypted: text("huawei_push_secret_encrypted"),
    // 136.20 Direct APNs: the client's APNs auth key (encrypted), its Key ID and Team ID.
    apnsKeyEncrypted: text("apns_key_encrypted"),
    apnsKeyId: varchar("apns_key_id", { length: 10 }),
    apnsTeamId: varchar("apns_team_id", { length: 10 }),
    // 42 Xiaomi GetApps: the developer account's email, the API private key (encrypted), Xiaomi's public certificate, what's new.
    xiaomiUserName: varchar("xiaomi_user_name", { length: 254 }),
    xiaomiPasswordEncrypted: text("xiaomi_password_encrypted"),
    xiaomiCertificate: text("xiaomi_certificate"),
    xiaomiReleaseNotes: varchar("xiaomi_release_notes", { length: 500 }),
    // 46 Links that open the app: the Play App Signing key's SHA-256 (the owner enters it), the upload key's and the Apple
    // Team ID (the build pipeline reports them; the owner may enter the Team ID), and the last "Check links".
    playSigningSha256: varchar("play_signing_sha256", { length: 95 }),
    androidUploadSha256: varchar("android_upload_sha256", { length: 95 }),
    appleTeamId: varchar("apple_team_id", { length: 10 }),
    linksCheck: jsonText<LinksCheckSnapshot>("links_check"),
    // 80.1 The last test of each connection (Dashboard › Integrations).
    integrationChecks: jsonText<IntegrationChecks>("integration_checks"),
    // 80.2 When the daily checks last looked at them (lib/integrations/schedule.ts).
    integrationsCheckedAt: time("integrations_checked_at"),
    // 46 The owner's switches: the store's own rating prompt after good moments, and crash reports.
    reviewPrompt: boolean("review_prompt").notNull().default(true),
    crashReports: boolean("crash_reports").notNull().default(true),
    // 47 The owner's time zone for Analytics; null: from the account's country.
    timeZone: varchar("time_zone", { length: 64 }),
    // 86.4 The weekly summary email, on unless the owner turns it off.
    weeklySummary: boolean("weekly_summary").notNull().default(true),
    // 87.4 The automatic build of the latest saves, a few minutes after the last one.
    autoBuildDueAt: time("auto_build_due_at"),
    // 93.1 The overview's guide through the first app, hidden by the owner.
    guideHiddenAt: time("guide_hidden_at"),
    // 208 The owner's "I read it and agree" to each shop type's liability notice (JSON, by notice: when and who).
    liabilityAccepted: jsonText<LiabilityAcceptance>("liability_accepted"),
    // 116 Where a school's or academy's staff work: "bundle" (their own app) or "same" (the main app); null: a project made before, "same".
    staffApp: varchar("staff_app", { length: 8 }).$type<StaffAppPlace>(),
    // 88.2 The listing in more languages, tablet and iPad screenshots, framed screenshots.
    listingLanguage: varchar("listing_language", { length: 10 }),
    listingTranslations: jsonText<ListingTranslation[]>("listing_translations"),
    tabletScreenshotIds: jsonText<string[]>("tablet_screenshot_ids"),
    ipadScreenshotIds: jsonText<string[]>("ipad_screenshot_ids"),
    screenshotFrame: jsonText<ScreenshotFrame>("screenshot_frame"),
    // 139 The store screenshots made from the app ("Make them for me").
    autoScreenshots: jsonText<AutoScreenshots>("auto_screenshots"),
    // 89.1 The versions the app's users must have, and the one they're asked to update to.
    minVersion: varchar("min_version", { length: 32 }),
    recommendedVersion: varchar("recommended_version", { length: 32 }),
    // 89.2 Staged releases: the owner's choice and the release in progress.
    stagedRelease: jsonText<StagedRelease>("staged_release"),
    rollout: jsonText<RolloutState>("rollout"),
    appTypeDoneAt: time("app_type_done_at"),
    websiteDoneAt: time("website_done_at"),
    brandingDoneAt: time("branding_done_at"),
    listingDoneAt: time("listing_done_at"),
    publishingDoneAt: time("publishing_done_at"),
    // 14.1 "self" or "managed" (we publish it for the client); null until they choose.
    publishingMode: varchar("publishing_mode", { length: 8 }).$type<PublishingMode>(),
    // 16 Demo apps: set by the admin's Demo apps page only; the build whose APK /demo offers.
    demo: boolean("demo").notNull().default(false),
    demoBuildId: id("demo_build_id"),
    // 73 Deleted by the owner (null: not deleted): left out of every read, purged after 7 days unless restored.
    deletedAt: time("deleted_at"),
    deletedBy: varchar("deleted_by", { length: 191 }),
    // 132.112 Moved to another account; this app stayed behind with what didn't move, to read.
    movedAt: time("moved_at"),
    movedToClientId: id("moved_to_client_id"),
    // 262 The app's download page (/get/<slug>): its address, given once from the app's name and never changed; null: none yet.
    downloadSlug: varchar("download_slug", { length: 64 }),
    // 262 The owner's own headline and words on it, per language (null: the store listing's).
    downloadPage: jsonText<DownloadPageSettings>("download_page"),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
  },
  // An account can have several apps, listed oldest first.
  (t) => [
    index("apps_client_idx").on(t.clientId, t.createdAt),
    index("apps_deleted_idx").on(t.deletedAt),
    index("apps_integrations_checked_idx").on(t.integrationsCheckedAt),
    // 262 One app per download page address.
    uniqueIndex("apps_download_slug_unique").on(t.downloadSlug),
  ],
);

export const builds = mysqlTable(
  "builds",
  {
    id: id("id").primaryKey(),
    clientId: id("client_id")
      .notNull()
      .references(() => clients.id, { onDelete: "cascade" }),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    number: int("number").notNull(),
    // 104.6 "app", or "courier" for a delivery company's courier app.
    variant: varchar("variant", { length: 8 }).notNull().default("app").$type<BuildVariant>(),
    versionName: varchar("version_name", { length: 32 }).notNull(),
    versionCode: int("version_code").notNull(),
    status: varchar("status", { length: 16 }).notNull().$type<"queued" | "building" | "ready" | "failed">(),
    stages: jsonText<Record<string, string>>("stages").notNull(),
    config: jsonText<Record<string, unknown>>("config").notNull(),
    storeListing: jsonText<Record<string, string>>("store_listing").notNull(),
    autoPublish: boolean("auto_publish").notNull(),
    artifacts: jsonText<unknown[]>("artifacts").notNull(),
    message: text("message"),
    logUrl: varchar("log_url", { length: 2048 }),
    // 87.2 Why it failed (BuildFailure): its code, stage and the log the client may read.
    failure: jsonText<BuildFailure>("failure"),
    // 87.3 The code it was built from, and the build it rebuilds as it was.
    sourceRef: varchar("source_ref", { length: 40 }),
    sourceCommit: varchar("source_commit", { length: 40 }),
    rebuildOf: int("rebuild_of"),
    // 89.2 How it's released.
    release: jsonText<BuildRelease>("release"),
    // 255 The custom app it's built from (custom-apps/<slug>/); null: Yallapp's own app.
    customApp: varchar("custom_app", { length: 64 }),
    createdAt: time("created_at").notNull(),
    startedAt: time("started_at"),
    finishedAt: time("finished_at"),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [
    // Numbers and version codes go up per app.
    uniqueIndex("builds_app_number_unique").on(t.appId, t.number),
    index("builds_client_idx").on(t.clientId, t.createdAt),
    index("builds_status_idx").on(t.status, t.createdAt),
  ],
);

export const pluginReleases = mysqlTable(
  "plugin_releases",
  {
    id: id("id").primaryKey(),
    /** 237 The plugin the release is of: the Yallapp plugin, or Yalla LMS. */
    product: varchar("product", { length: 32 }).$type<"yallapp" | "yalla_lms" | "yalla_theme" | "yalla_exams" | "yalla_seasons" | "yalla_editor" | "yalla_store" | YallaTemplate>().notNull().default("yallapp"),
    version: varchar("version", { length: 32 }).notNull(),
    changelog: text("changelog").notNull(),
    requiresWp: varchar("requires_wp", { length: 16 }).notNull(),
    requiresPhp: varchar("requires_php", { length: 16 }).notNull(),
    testedWp: varchar("tested_wp", { length: 16 }).notNull(),
    blobKey: varchar("blob_key", { length: 255 }).notNull(),
    size: int("size").notNull(),
    sha256: varchar("sha256", { length: 64 }).notNull(),
    published: boolean("published").notNull(),
    createdAt: time("created_at").notNull(),
  },
  (t) => [uniqueIndex("plugin_releases_product_version_unique").on(t.product, t.version)],
);

/** The longest asset kind `assets.kind` takes (every one of ASSET_KINDS fits: tests/unit/auto-screenshots.test.ts). */
export const ASSET_KIND_LENGTH = 32;

export const assets = mysqlTable(
  "assets",
  {
    id: id("id").primaryKey(),
    clientId: id("client_id")
      .notNull()
      .references(() => clients.id, { onDelete: "cascade" }),
    // 139 32: "tablet_screenshot" (88.2) didn't fit the 16 it had, so a tablet screenshot failed to save on MySQL.
    kind: varchar("kind", { length: ASSET_KIND_LENGTH }).notNull().$type<AssetKind>(),
    blobKey: varchar("blob_key", { length: 255 }).notNull(),
    contentType: varchar("content_type", { length: 64 }).notNull(),
    size: int("size").notNull(),
    createdAt: time("created_at").notNull(),
  },
  (t) => [index("assets_client_idx").on(t.clientId)],
);

export const resetTokens = mysqlTable(
  "password_reset_tokens",
  {
    tokenHash: varchar("token_hash", { length: 64 }).primaryKey(),
    userId: id("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    expiresAt: time("expires_at").notNull(),
    usedAt: time("used_at"),
    createdAt: time("created_at").notNull(),
  },
  (t) => [index("reset_tokens_user_idx").on(t.userId)],
);

export const rateLimits = mysqlTable("rate_limits", {
  bucket: varchar("bucket", { length: 191 }).primaryKey(),
  windowStart: bigint("window_start", { mode: "number" }).notNull(),
  hits: int("hits").notNull(),
  updatedAt: time("updated_at").notNull(),
});

// Hosted API (apps with backend "hosted"): the apps' customers, their devices
// and sign-ins, and the notifications sent to them.

export const hostedUsers = mysqlTable(
  "hosted_users",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    // 18 Null for someone who signed up by email.
    phone: varchar("phone", { length: 20 }),
    name: varchar("name", { length: 120 }).notNull(),
    email: varchar("email", { length: 191 }),
    city: varchar("city", { length: 120 }),
    // 118 Studio apps' username sign-in: lowercase, one per app (nulls don't clash).
    username: varchar("username", { length: 40 }),
    notificationsReadAt: time("notifications_read_at"),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [
    uniqueIndex("hosted_users_phone_unique").on(t.appId, t.phone),
    uniqueIndex("hosted_users_username_unique").on(t.appId, t.username),
    index("hosted_users_email_idx").on(t.appId, t.email),
    // 61 New users of the day, counted by the database.
    index("hosted_users_created_idx").on(t.appId, t.createdAt),
  ],
);

// 118 The password of a Studio app's user who signs in with one (Argon2id), apart
// from the user's row so it never travels with it.
export const hostedUserPasswords = mysqlTable("hosted_user_passwords", {
  userId: bigint("user_id", { mode: "number", unsigned: true })
    .primaryKey()
    .references(() => hostedUsers.id, { onDelete: "cascade" }),
  appId: id("app_id")
    .notNull()
    .references(() => apps.id, { onDelete: "cascade" }),
  passwordHash: varchar("password_hash", { length: 255 }).notNull(),
  updatedAt: time("updated_at").notNull(),
});

export const hostedDevices = mysqlTable(
  "hosted_devices",
  {
    id: id("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    userId: bigint("user_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => hostedUsers.id, { onDelete: "cascade" }),
    deviceId: varchar("device_id", { length: 64 }).notNull(),
    platform: varchar("platform", { length: 8 }).notNull().$type<"android" | "ios">(),
    name: varchar("name", { length: 100 }).notNull(),
    appVersion: varchar("app_version", { length: 20 }).notNull(),
    pushToken: varchar("push_token", { length: 512 }),
    // 36 Which service the token is from: Firebase ("fcm") or Huawei Push Kit ("hms").
    pushProvider: varchar("push_provider", { length: 4 }).notNull().default("fcm").$type<PushProvider>(),
    pushPreferences: jsonText<PushPreferences>("push_preferences"),
    // 85.1 The app's language and the phone's country, for campaigns' audiences.
    language: varchar("language", { length: 8 }),
    country: varchar("country", { length: 2 }),
    // 112.3 Which of the company's apps registered for push: customer, courier or driver; null before.
    appRole: varchar("app_role", { length: 8 }).$type<HostedAppRole>(),
    // 104.8.2 The Yallapp Courier device that opened it; it ends with that device.
    courierDeviceId: id("courier_device_id").references((): AnyMySqlColumn => courierDevices.id, { onDelete: "cascade" }),
    createdAt: time("created_at").notNull(),
    lastSeenAt: time("last_seen_at").notNull(),
  },
  (t) => [uniqueIndex("hosted_devices_unique").on(t.userId, t.deviceId), index("hosted_devices_app_idx").on(t.appId), index("hosted_devices_courier_idx").on(t.courierDeviceId)],
);

// 34 The keys that sign an own API app's access tokens when Yallapp signs people in.
export const appAuthKeys = mysqlTable(
  "app_auth_keys",
  {
    kid: varchar("kid", { length: 64 }).primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    alg: varchar("alg", { length: 10 }).notNull().$type<"ES256">(),
    publicJwk: jsonText<AppAuthKey["publicJwk"]>("public_jwk").notNull(),
    privateKeyEncrypted: text("private_key_encrypted"),
    createdAt: time("created_at").notNull(),
    retiredAt: time("retired_at"),
  },
  (t) => [index("app_auth_keys_app_idx").on(t.appId, t.createdAt)],
);

// 136 The platform's own OpenID Connect issuer keys (`<APP_URL>/oidc`), for Workload Identity Federation with Google.
export const platformSigningKeys = mysqlTable(
  "platform_signing_keys",
  {
    kid: varchar("kid", { length: 64 }).primaryKey(),
    purpose: varchar("purpose", { length: 16 }).notNull().$type<PlatformKeyPurpose>(),
    alg: varchar("alg", { length: 10 }).notNull().$type<"ES256">(),
    publicJwk: jsonText<PlatformSigningKey["publicJwk"]>("public_jwk").notNull(),
    privateKeyEncrypted: text("private_key_encrypted"),
    createdAt: time("created_at").notNull(),
    retiredAt: time("retired_at"),
  },
  (t) => [index("platform_signing_keys_purpose_idx").on(t.purpose, t.createdAt)],
);

// 136 Yallapp's Firebase projects, the pool the apps are registered in (Admin › Settings › Yallapp Firebase projects).
export const firebaseProjects = mysqlTable("firebase_projects", {
  projectId: varchar("project_id", { length: 64 }).primaryKey(),
  projectNumber: varchar("project_number", { length: 24 }).notNull(),
  apiKeyId: varchar("api_key_id", { length: 64 }).notNull(),
  maxApps: int("max_apps").notNull().default(28),
  status: varchar("status", { length: 8 }).notNull().$type<FirebaseProjectStatus>(),
  // "team" (added in Admin) or "platform" (created when the pool ran low), and where a created one is in its steps (JSON).
  createdBy: varchar("created_by", { length: 8 }).notNull().default("team").$type<FirebaseProject["createdBy"]>(),
  creation: jsonText<FirebaseProjectCreation>("creation"),
  checkedAt: time("checked_at"),
  checkProblem: varchar("check_problem", { length: 500 }),
  createdAt: time("created_at").notNull(),
  updatedAt: time("updated_at").notNull(),
});

// 136 Each of an app's apps (the customers' app and its bundle's second apps, on Android and iOS) in a Yallapp Firebase project.
export const appFirebaseApps = mysqlTable(
  "app_firebase_apps",
  {
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    variant: varchar("variant", { length: 10 }).notNull().$type<FirebaseAppVariant>(),
    platform: varchar("platform", { length: 8 }).notNull().$type<FirebaseAppPlatform>(),
    firebaseProjectId: varchar("firebase_project_id", { length: 64 }).notNull(),
    identifier: varchar("identifier", { length: 160 }).notNull(),
    firebaseAppId: varchar("firebase_app_id", { length: 100 }),
    operation: varchar("operation", { length: 255 }),
    status: varchar("status", { length: 10 }).notNull().$type<FirebaseAppStatus>(),
    error: varchar("error", { length: 500 }),
    apnsConfiguredAt: time("apns_configured_at"),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.appId, t.variant, t.platform] }),
    index("app_firebase_apps_project_idx").on(t.firebaseProjectId),
    index("app_firebase_apps_status_idx").on(t.status, t.updatedAt),
  ],
);

export const hostedRefreshTokens = mysqlTable(
  "hosted_refresh_tokens",
  {
    tokenHash: varchar("token_hash", { length: 64 }).primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    userId: bigint("user_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => hostedUsers.id, { onDelete: "cascade" }),
    deviceRowId: id("device_row_id")
      .notNull()
      .references(() => hostedDevices.id, { onDelete: "cascade" }),
    expiresAt: time("expires_at").notNull(),
    createdAt: time("created_at").notNull(),
  },
  (t) => [index("hosted_refresh_tokens_device_idx").on(t.deviceRowId)],
);

export const hostedChallenges = mysqlTable(
  "hosted_challenges",
  {
    tokenHash: varchar("token_hash", { length: 64 }).primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    // 118 "reset": a forgotten password's code was right; the token sets a new one.
    kind: varchar("kind", { length: 8 }).notNull().$type<"otp" | "signup" | "reset">(),
    phone: varchar("phone", { length: 20 }),
    // 18 Email sign-in.
    email: varchar("email", { length: 191 }),
    codeHash: varchar("code_hash", { length: 64 }),
    attempts: int("attempts").notNull(),
    review: boolean("review").notNull(),
    expiresAt: time("expires_at").notNull(),
    createdAt: time("created_at").notNull(),
  },
  (t) => [index("hosted_challenges_expires_idx").on(t.expiresAt)],
);

export const hostedNotifications = mysqlTable(
  "hosted_notifications",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    userId: bigint("user_id", { mode: "number", unsigned: true }).references(() => hostedUsers.id, { onDelete: "cascade" }),
    title: varchar("title", { length: 120 }).notNull(),
    body: text("body").notNull(),
    // 23 Breaking news: the article it opens.
    articleId: varchar("article_id", { length: 64 }),
    // 28 An event that changed or was cancelled, told to its ticket holders.
    eventId: bigint("event_id", { mode: "number", unsigned: true }),
    // 29 A campaign update: the campaign it opens.
    campaignId: bigint("campaign_id", { mode: "number", unsigned: true }),
    // 85.2 What it opens and its picture; to a campaign's audience only (hosted_notification_recipients).
    link: varchar("link", { length: 500 }),
    imageUrl: varchar("image_url", { length: 500 }),
    targeted: boolean("targeted").notNull().default(false),
    // 85.3 An automatic one's type and ids, as its push carries them.
    data: jsonText<Record<string, string>>("data"),
    createdAt: time("created_at").notNull(),
  },
  (t) => [index("hosted_notifications_app_idx").on(t.appId, t.createdAt)],
);

/** 85.2 Who a targeted notification is for. */
export const hostedNotificationRecipients = mysqlTable(
  "notice_recipients",
  {
    notificationId: bigint("notification_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => hostedNotifications.id, { onDelete: "cascade" }),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    userId: bigint("user_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => hostedUsers.id, { onDelete: "cascade" }),
  },
  (t) => [primaryKey({ columns: [t.notificationId, t.userId] }), index("notice_recipients_user_idx").on(t.appId, t.userId)],
);

// Catalog: products managed in the dashboard for apps without a website.

export const catalogCategories = mysqlTable(
  "catalog_categories",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    name: varchar("name", { length: 80 }).notNull(),
    position: int("position").notNull(),
    // 110.2 A sample entry (lib/samples).
    sample: boolean("sample").notNull().default(false),
    createdAt: time("created_at").notNull(),
    // 175 Its name in the app's other languages ({ "ar": "…", "tr": "…" }, JSON); null: `name` in every language.
    names: jsonText<LangText>("names"),
    // 208 The main category it sits inside (one level deep); null: a main category.
    parentId: bigint("parent_id", { mode: "number", unsigned: true }),
  },
  (t) => [index("catalog_categories_app_idx").on(t.appId)],
);

export const catalogProducts = mysqlTable(
  "catalog_products",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    name: varchar("name", { length: 120 }).notNull(),
    description: text("description").notNull(),
    priceCents: bigint("price_cents", { mode: "number", unsigned: true }).notNull(),
    salePriceCents: bigint("sale_price_cents", { mode: "number", unsigned: true }),
    categoryIds: jsonText<number[]>("category_ids").notNull(),
    imageAssetIds: jsonText<string[]>("image_asset_ids").notNull(),
    stock: int("stock"),
    digital: boolean("digital").notNull(),
    featured: boolean("featured").notNull(),
    active: boolean("active").notNull(),
    sku: varchar("sku", { length: 64 }),
    // 26 A dish's choices (size, extras), as JSON; null for none.
    optionGroups: jsonText<CatalogOptionGroup[]>("option_groups"),
    // 91.5 Variations: attributes and combinations, each with its price and stock (JSON).
    variants: jsonText<CatalogVariants>("variants"),
    // 131 Its weight, for shipping priced by weight.
    weightGrams: int("weight_grams"),
    // 210 Its size in cm and the days it takes to make (JSON); null: none.
    dimensions: jsonText<ProductDimensions>("dimensions"),
    makeDays: jsonText<ProductMakeDays>("make_days"),
    // 131 A gift add-on (never listed or bought alone), and what it's offered with (JSON; null: everything).
    addon: boolean("addon").notNull().default(false),
    addonFor: jsonText<AddonRule>("addon_for"),
    // 209 What its page tells besides its description (JSON; null: none).
    details: jsonText<ProductDetails>("details"),
    salesCount: int("sales_count").notNull().default(0),
    // 110.2 A sample entry (lib/samples).
    sample: boolean("sample").notNull().default(false),
    // 211 Its specifications (JSON; null: none).
    specs: jsonText<ProductSpec[]>("specs"),
    // 212 Its words in the app's other languages (JSON; null: none), and its brand for the filters.
    translations: jsonText<ProductTranslations>("translations"),
    brand: varchar("brand", { length: 80 }),
    // 289 The boutique that sells it (a `restaurants` row of kind "boutique"); null: the store's own.
    vendorId: bigint("vendor_id", { mode: "number", unsigned: true }).references(() => restaurants.id, { onDelete: "set null" }),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [index("catalog_products_app_idx").on(t.appId, t.createdAt), index("catalog_products_vendor_idx").on(t.appId, t.vendorId)],
);

export const catalogOrders = mysqlTable(
  "catalog_orders",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    tokenHash: varchar("token_hash", { length: 64 }).notNull(),
    userId: bigint("user_id", { mode: "number", unsigned: true }).references(() => hostedUsers.id, { onDelete: "set null" }),
    status: varchar("status", { length: 16 }).notNull().$type<CatalogOrderStatus>(),
    lines: jsonText<CatalogOrderLine[]>("lines").notNull(),
    subtotalCents: bigint("subtotal_cents", { mode: "number", unsigned: true }).notNull(),
    shippingCents: bigint("shipping_cents", { mode: "number", unsigned: true }).notNull(),
    totalCents: bigint("total_cents", { mode: "number", unsigned: true }).notNull(),
    currency: varchar("currency", { length: 3 }).notNull().$type<CatalogCurrency>(),
    customer: jsonText<CatalogCustomer>("customer"),
    paymentId: varchar("payment_id", { length: 64 }),
    createdAt: time("created_at").notNull(),
    paidAt: time("paid_at"),
    updatedAt: time("updated_at").notNull(),
    commissionCents: bigint("commission_cents", { mode: "number", unsigned: true }),
    itemTransactionIds: jsonText<string[]>("item_transaction_ids"),
    payoutApprovedAt: time("payout_approved_at"),
    // 26 A restaurant's order: pickup or delivery (JSON) and where it is in the kitchen; null for other orders.
    fulfilment: jsonText<CatalogFulfilment>("fulfilment"),
    fulfilmentStatus: varchar("fulfilment_status", { length: 24 }).$type<FulfilmentStatus>(),
    // 37 Who takes the payment (null: iyzico) and its reference there (Kashier's session, Fawaterk's invoice).
    paymentProvider: varchar("payment_provider", { length: 16 }).$type<PaymentProviderId>(),
    providerRef: varchar("provider_ref", { length: 191 }),
    // 80.3 When the pending-payments check last asked the provider.
    providerCheckedAt: time("provider_checked_at"),
    // 47 What was refunded so far (payment_refunds).
    refundedCents: bigint("refunded_cents", { mode: "number", unsigned: true }).notNull().default(0),
    // 80.4 How the shop shipped it (JSON); null until it is shipped.
    shipment: jsonText<OrderShipment>("shipment"),
    // 91.1 The coupon applied, and what it took off.
    couponCode: varchar("coupon_code", { length: 50 }),
    discountCents: bigint("discount_cents", { mode: "number", unsigned: true }).notNull().default(0),
    // 91.3 The return the customer asked for, and the shop's answer (JSON).
    returnRequest: jsonText<OrderReturn>("return_request"),
    // 91.4 Loyalty points used on it and earned by it (JSON).
    points: jsonText<OrderPoints>("points"),
    // 91.5 The tax in it (JSON).
    tax: jsonText<NonNullable<CatalogOrder["tax"]>>("tax"),
    // 96.2 Bank transfer or the owner's own method, with its details (JSON); null for a card payment.
    manualPayment: jsonText<OrderManualPayment>("manual_payment"),
    // 96.4 The app's language at checkout, for the customer's receipt.
    lang: varchar("lang", { length: 8 }),
    // 131 The delivery day and slot and the gift details (JSON), and the day apart for counting a slot's orders.
    delivery: jsonText<OrderDelivery>("delivery"),
    deliveryDate: varchar("delivery_date", { length: 10 }),
    // 132 Where its delivery is, and every change of it (JSON).
    deliveryStage: varchar("delivery_stage", { length: 16 }).$type<DeliveryStage>(),
    stageLog: jsonText<OrderStageEntry[]>("stage_log"),
    // 132 The money back after a failed delivery cancelled it (JSON).
    stageRefund: jsonText<OrderStageRefund>("stage_refund"),
    // 135.7 The total in the customer's currency at checkout, its rate and day, and whether the card was charged in it (JSON).
    customerCurrency: jsonText<OrderCustomerCurrency>("customer_currency"),
    // 289 Each boutique's part of it: subtotal, the owner's commission, status (JSON); null: no boutique lines.
    vendorParts: jsonDatedList<CatalogVendorPart[]>("vendor_parts", ["updatedAt"]),
    // 289.14 The "Buy X, get Y" offers applied: their terms, what each took off and from which lines (JSON); null: none.
    offers: jsonText<OrderOffer[]>("offers"),
    // 289.16 The group deal it was made for when its group completed: the group and the deal (JSON); null: an ordinary order.
    groupBuy: jsonText<OrderGroupBuy>("group_buy"),
    // 291.11 A sale through Yallapp's account our team took off its list and totals; the shop keeps its order.
    saleDeletedAt: time("sale_deleted_at"),
  },
  (t) => [
    uniqueIndex("catalog_orders_token_unique").on(t.tokenHash),
    // 131 A day's deliveries, for the slots' capacity.
    index("catalog_orders_delivery_idx").on(t.appId, t.deliveryDate),
    // 80.3 Payments still pending, oldest first.
    index("catalog_orders_pending_idx").on(t.status, t.createdAt),
    index("catalog_orders_app_idx").on(t.appId, t.createdAt),
    index("catalog_orders_user_idx").on(t.appId, t.userId),
    // 61 The day's paid orders, summed by the database.
    index("catalog_orders_paid_idx").on(t.appId, t.paidAt),
  ],
);

/** Settings the team edits in the admin; secrets inside `value` are encrypted. */
export const platformSettings = mysqlTable("platform_settings", {
  key: varchar("setting_key", { length: 32 }).primaryKey().$type<PlatformSettingKey>(),
  value: jsonText<unknown>("value").notNull(),
  updatedAt: time("updated_at").notNull(),
  updatedBy: varchar("updated_by", { length: 191 }).notNull(),
});

/** Clients paying an app's plan by card (Yallapp's account: iyzico, 37 Kashier or Fawaterk). */
export const planPayments = mysqlTable(
  "plan_payments",
  {
    id: id("id").primaryKey(),
    clientId: id("client_id")
      .notNull()
      .references(() => clients.id, { onDelete: "cascade" }),
    /** The app whose plan it pays; null for a payment before the account's first app (creating it fills this in). */
    appId: id("app_id").references(() => apps.id, { onDelete: "set null" }),
    // 238 Null for a Yalla LMS & theme purchase, which needs no plan.
    plan: varchar("plan", { length: 16 }).$type<Plan>(),
    // 133 1, 6, 12, 24 or 36 months, or 0 for life (an add-on's one-time payment too).
    months: int("months").notNull().$type<PeriodMonths>(),
    amountCents: bigint("amount_cents", { mode: "number", unsigned: true }).notNull(),
    currency: varchar("currency", { length: 3 }).notNull().$type<CatalogCurrency>(),
    status: varchar("status", { length: 16 }).notNull().$type<PlanPaymentStatus>(),
    tokenHash: varchar("token_hash", { length: 64 }).notNull(),
    paymentId: varchar("payment_id", { length: 64 }),
    createdAt: time("created_at").notNull(),
    paidAt: time("paid_at"),
    // 37 Who takes the payment (null: iyzico) and its reference there.
    paymentProvider: varchar("payment_provider", { length: 16 }).$type<PaymentProviderId>(),
    providerRef: varchar("provider_ref", { length: 191 }),
    // 80.3 When the pending-payments check last asked the provider.
    providerCheckedAt: time("provider_checked_at"),
    // 52 The price as the client saw it, when another currency than the charge (dollars outside Egypt).
    shownCents: bigint("shown_cents", { mode: "number", unsigned: true }),
    shownCurrency: varchar("shown_currency", { length: 3 }).$type<CatalogCurrency>(),
    // 51 A plan (with the storage packs renewed with it) or storage packs only (null: a plan).
    purpose: varchar("purpose", { length: 8 }).$type<PlanPaymentPurpose>(),
    storagePacks: jsonText<PaidStoragePack[]>("storage_packs"),
    // 95.2 A bank transfer the team recorded (null: by card or coupon), its reference and who recorded it.
    method: varchar("method", { length: 16 }).$type<PlanPaymentMethod>(),
    bankReference: varchar("bank_reference", { length: 100 }),
    recordedBy: varchar("recorded_by", { length: 191 }),
    // The website's live activity card: the client allowed their first name and plan on the website (null: not allowed).
    showOnSite: boolean("show_on_site"),
    // 133 An add-on payment: which add-on and how it's paid (null: a plan or storage packs).
    addon: jsonText<PaidAddon>("addon"),
    // 238 A Yalla LMS & theme payment: the item, its list price and the plan discount (null: anything else).
    yalla: jsonText<PaidYalla>("yalla"),
    // 92.5 The agency that paid it (a client's plan, or its own top-up); null: none.
    agencyId: id("agency_id").references((): AnyMySqlColumn => agencies.id, { onDelete: "set null" }),
    // 291.4 A renewal Stripe or PayPal charged on its own: the subscription it renews (null: paid by the client).
    renewalOf: id("renewal_of"),
    // 291.11 Deleted by our team (a test payment): the row stays, so nothing is recorded twice; no list or total counts it.
    deletedAt: time("deleted_at"),
    deletedBy: varchar("deleted_by", { length: 191 }),
    // 291.12 Paid and not delivered yet: when its delivery last started (null: delivered).
    undeliveredSince: time("undelivered_since"),
    // 291.12 When its time was added to the app's license or add-on, in the same transaction (once, however often it's delivered).
    givenAt: time("given_at"),
    // 320 A free trial's own payment: how many days it starts with, nothing paid (null: any other payment).
    trialDays: smallint("trial_days"),
  },
  (t) => [
    uniqueIndex("plan_payments_token_unique").on(t.tokenHash),
    index("plan_payments_agency_idx").on(t.agencyId, t.createdAt),
    index("plan_payments_client_idx").on(t.clientId, t.createdAt),
    index("plan_payments_app_idx").on(t.appId, t.createdAt),
    // 80.3 Payments still pending, oldest first.
    index("plan_payments_pending_idx").on(t.status, t.createdAt),
    // 291.12 Paid ones whose delivery never finished.
    index("plan_payments_undelivered_idx").on(t.undeliveredSince),
  ],
);

/**
 * 291.4 Yallapp's own subscriptions: a plan or an add-on of an app paid by
 * Stripe or PayPal and renewed by them each period until the client stops
 * it. One row per subscription at the gateway (its reference unique); each
 * paid renewal is a plan payment of its own.
 */
export const yallappSubscriptions = mysqlTable(
  "yallapp_subscriptions",
  {
    id: id("id").primaryKey(),
    clientId: id("client_id")
      .notNull()
      .references(() => clients.id, { onDelete: "cascade" }),
    appId: id("app_id").references((): AnyMySqlColumn => apps.id, { onDelete: "set null" }),
    provider: varchar("provider", { length: 16 }).notNull().$type<"stripe" | "paypal">(),
    providerRef: varchar("provider_ref", { length: 191 }).notNull(),
    // Stripe's customer, for its billing page (null with PayPal).
    customerRef: varchar("customer_ref", { length: 191 }),
    firstPaymentId: id("first_payment_id").notNull(),
    purpose: varchar("purpose", { length: 8 }).notNull().$type<"plan" | "addon">(),
    plan: varchar("plan", { length: 16 }).$type<Plan>(),
    appAddonId: id("app_addon_id"),
    months: int("months").notNull().$type<PeriodMonths>(),
    amountCents: bigint("amount_cents", { mode: "number", unsigned: true }).notNull(),
    currency: varchar("currency", { length: 3 }).notNull().$type<CatalogCurrency>(),
    status: varchar("status", { length: 16 }).notNull().$type<YallappSubscriptionStatus>(),
    cancelAtPeriodEnd: boolean("cancel_at_period_end").notNull().default(false),
    currentPeriodEnd: time("current_period_end"),
    // The last failed renewal: when, its reference (emailed once each) and the page to pay it.
    failedAt: time("failed_at"),
    failedRef: varchar("failed_ref", { length: 191 }),
    payUrl: varchar("pay_url", { length: 1000 }),
    // 291.12 Asked to stop and not stopped at the gateway yet: when it was last asked (tried again until it is).
    stopAskedAt: time("stop_asked_at"),
    // 291.12 Started with the gateway's test keys: it charges no real money.
    sandbox: boolean("sandbox").notNull().default(false),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [
    uniqueIndex("yallapp_subscriptions_ref_unique").on(t.provider, t.providerRef),
    index("yallapp_subscriptions_client_idx").on(t.clientId, t.createdAt),
    index("yallapp_subscriptions_app_idx").on(t.appId, t.createdAt),
  ],
);

/**
 * 92.5 An agency's balance, line by line, in one currency each: top-ups,
 * clients' plans paid from it, money back and the team's corrections. One
 * line per plan payment, so a top-up confirmed twice is counted once.
 */
export const agencyLedger = mysqlTable(
  "agency_ledger",
  {
    id: id("id").primaryKey(),
    agencyId: id("agency_id")
      .notNull()
      .references(() => agencies.id, { onDelete: "cascade" }),
    kind: varchar("kind", { length: 16 }).notNull().$type<"topup" | "charge" | "refund" | "adjust">(),
    amountCents: bigint("amount_cents", { mode: "number" }).notNull(),
    currency: varchar("currency", { length: 3 }).notNull().$type<CatalogCurrency>(),
    clientId: id("client_id").references(() => clients.id, { onDelete: "set null" }),
    appId: id("app_id").references(() => apps.id, { onDelete: "set null" }),
    planPaymentId: id("plan_payment_id").references(() => planPayments.id, { onDelete: "set null" }),
    note: varchar("note", { length: 300 }).notNull(),
    createdBy: varchar("created_by", { length: 191 }),
    createdAt: time("created_at").notNull(),
  },
  (t) => [index("agency_ledger_agency_idx").on(t.agencyId, t.createdAt), uniqueIndex("agency_ledger_payment_unique").on(t.planPaymentId)],
);

/**
 * 92.6 Clients' plans paid to their agency, at its price: by transfer it
 * confirms, or on its own gateway. The plan starts once the agency's part
 * is paid to Yallapp (`plan_payment_id`).
 */
export const agencySales = mysqlTable(
  "agency_sales",
  {
    id: id("id").primaryKey(),
    agencyId: id("agency_id")
      .notNull()
      .references(() => agencies.id, { onDelete: "cascade" }),
    clientId: id("client_id")
      .notNull()
      .references(() => clients.id, { onDelete: "cascade" }),
    appId: id("app_id").references(() => apps.id, { onDelete: "set null" }),
    kind: varchar("kind", { length: 16 }).notNull().default("plan").$type<AgencySaleKind>(),
    plan: varchar("plan", { length: 16 }).$type<Plan>(),
    item: varchar("item", { length: 64 }),
    period: varchar("period", { length: 16 }).notNull(),
    renews: varchar("renews", { length: 36 }),
    amountCents: bigint("amount_cents", { mode: "number", unsigned: true }).notNull(),
    currency: varchar("currency", { length: 3 }).notNull().$type<CatalogCurrency>(),
    method: varchar("method", { length: 16 }).notNull().$type<AgencySaleMethod>(),
    status: varchar("status", { length: 16 }).notNull().$type<AgencySaleStatus>(),
    tokenHash: varchar("token_hash", { length: 64 }),
    providerRef: varchar("provider_ref", { length: 191 }),
    paymentId: varchar("payment_id", { length: 100 }),
    confirmedBy: varchar("confirmed_by", { length: 191 }),
    planPaymentId: id("plan_payment_id").references(() => planPayments.id, { onDelete: "set null" }),
    createdAt: time("created_at").notNull(),
    paidAt: time("paid_at"),
    startedAt: time("started_at"),
  },
  (t) => [
    index("agency_sales_agency_idx").on(t.agencyId, t.createdAt),
    index("agency_sales_client_idx").on(t.clientId, t.createdAt),
    uniqueIndex("agency_sales_token_unique").on(t.tokenHash),
    uniqueIndex("agency_sales_payment_unique").on(t.planPaymentId),
  ],
);

/** 92.11 Agencies applying to resell Yallapp, from the resellers page; our team reads them in Admin › Agencies › Applications. */
export const agencyApplications = mysqlTable(
  "agency_applications",
  {
    id: id("id").primaryKey(),
    name: varchar("name", { length: 120 }).notNull(),
    agencyName: varchar("agency_name", { length: 120 }).notNull(),
    email: varchar("email", { length: 191 }).notNull(),
    phone: varchar("phone", { length: 32 }).notNull(),
    country: varchar("country", { length: 2 }).notNull(),
    website: varchar("website", { length: 255 }),
    clients: varchar("clients", { length: 8 }).notNull().$type<AgencyClientCount>(),
    message: text("message").notNull(),
    lang: varchar("lang", { length: 8 }).notNull(),
    status: varchar("status", { length: 16 }).notNull().$type<AgencyApplicationStatus>(),
    statusBy: varchar("status_by", { length: 191 }),
    statusAt: time("status_at"),
    createdAt: time("created_at").notNull(),
  },
  (t) => [index("agency_applications_status_idx").on(t.status, t.createdAt), index("agency_applications_created_idx").on(t.createdAt)],
);

/** Appointments of apps whose bookings are managed in the dashboard. */
export const bookingAppointments = mysqlTable(
  "booking_appointments",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    userId: bigint("user_id", { mode: "number", unsigned: true }).references(() => hostedUsers.id, { onDelete: "set null" }),
    serviceId: int("service_id").notNull(),
    staffId: int("staff_id").notNull(),
    serviceName: varchar("service_name", { length: 120 }).notNull(),
    staffName: varchar("staff_name", { length: 120 }).notNull(),
    customerName: varchar("customer_name", { length: 120 }).notNull(),
    // 19 Someone who signed in by email has no phone: their email is kept instead.
    customerPhone: varchar("customer_phone", { length: 24 }),
    customerEmail: varchar("customer_email", { length: 191 }),
    startAt: time("start_at").notNull(),
    endAt: time("end_at").notNull(),
    status: varchar("status", { length: 16 }).notNull().$type<BookingStatus>(),
    priceCents: bigint("price_cents", { mode: "number", unsigned: true }).notNull(),
    currency: varchar("currency", { length: 3 }).notNull().$type<CatalogCurrency>(),
    notes: text("notes"),
    // 21 A clinic's intake answers (health data): never in emails or notifications.
    answers: jsonText<IntakeAnswer[]>("answers_json"),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [
    index("booking_appointments_app_start_idx").on(t.appId, t.startAt),
    index("booking_appointments_user_idx").on(t.appId, t.userId, t.startAt),
    // 86.1 Bookings made in a period.
    index("booking_appointments_app_created_idx").on(t.appId, t.createdAt),
  ],
);

/** 27 Group classes made from the weekly timetable (apps.booking_setup.classTemplates), one row per class so spots are counted and locked. */
export const classSessions = mysqlTable(
  "class_sessions",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    templateId: int("template_id"),
    serviceId: int("service_id").notNull(),
    staffId: int("staff_id").notNull(),
    serviceName: varchar("service_name", { length: 120 }).notNull(),
    staffName: varchar("staff_name", { length: 120 }).notNull(),
    startAt: time("start_at").notNull(),
    endAt: time("end_at").notNull(),
    capacity: int("capacity").notNull(),
    // Spots taken: raised only by a conditional update below the capacity.
    bookedCount: int("booked_count").notNull().default(0),
    status: varchar("status", { length: 16 }).notNull().$type<ClassSessionStatus>(),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [uniqueIndex("class_sessions_template_start_unique").on(t.appId, t.templateId, t.startAt), index("class_sessions_app_start_idx").on(t.appId, t.startAt)],
);

/** 27 Customers' spots in classes: one row per class and customer. */
export const classBookings = mysqlTable(
  "class_bookings",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    sessionId: bigint("session_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => classSessions.id, { onDelete: "cascade" }),
    userId: bigint("user_id", { mode: "number", unsigned: true }).references(() => hostedUsers.id, { onDelete: "set null" }),
    membershipId: bigint("membership_id", { mode: "number", unsigned: true }),
    customerName: varchar("customer_name", { length: 120 }).notNull(),
    customerPhone: varchar("customer_phone", { length: 24 }),
    customerEmail: varchar("customer_email", { length: 191 }),
    status: varchar("status", { length: 16 }).notNull().$type<ClassBookingStatus>(),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [uniqueIndex("class_bookings_session_user_unique").on(t.sessionId, t.userId), index("class_bookings_user_idx").on(t.appId, t.userId)],
);

/** 27 Customers' memberships of a gym or studio. */
export const memberships = mysqlTable(
  "memberships",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    userId: bigint("user_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => hostedUsers.id, { onDelete: "cascade" }),
    planId: int("plan_id").notNull(),
    planName: varchar("plan_name", { length: 120 }).notNull(),
    period: varchar("period", { length: 16 }).notNull().$type<MembershipPeriod>(),
    creditsLeft: int("credits_left"),
    status: varchar("status", { length: 16 }).notNull().$type<"active" | "cancelled">(),
    startsAt: time("starts_at").notNull(),
    endsAt: time("ends_at"),
    orderId: bigint("order_id", { mode: "number", unsigned: true }),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
    // 63 A hash of the member code (lib/bookings/member-codes.ts), so a typed code is one indexed lookup; set when the code is first shown or used.
    codeHash: varchar("code_hash", { length: 32 }),
    // 64 A freeze (lib/bookings/freeze.ts): from the start of a gym's day until the start of the day it's back (null: until unfrozen).
    frozenFrom: time("frozen_from"),
    frozenUntil: time("frozen_until"),
  },
  (t) => [
    index("memberships_user_idx").on(t.appId, t.userId),
    uniqueIndex("memberships_order_unique").on(t.orderId),
    index("memberships_code_idx").on(t.appId, t.codeHash),
  ],
);

/** Students of courses managed in the dashboard. */
export const courseEnrollments = mysqlTable(
  "course_enrollments",
  {
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    userId: bigint("user_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => hostedUsers.id, { onDelete: "cascade" }),
    courseId: int("course_id").notNull(),
    source: varchar("source", { length: 16 }).notNull().$type<"free" | "paid" | "manual">(),
    enrolledAt: time("enrolled_at").notNull(),
    /** 112.5 The course's cohort (`Course.cohorts`). */
    cohortId: int("cohort_id"),
  },
  (t) => [primaryKey({ columns: [t.appId, t.userId, t.courseId] }), index("course_enrollments_course_idx").on(t.appId, t.courseId), index("course_enrollments_app_enrolled_idx").on(t.appId, t.enrolledAt)],
);

/** 123 The time each student spent learning, per day (in the academy's time zone) and course. */
export const learningTime = mysqlTable(
  "learning_time",
  {
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    userId: bigint("user_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => hostedUsers.id, { onDelete: "cascade" }),
    day: varchar("day", { length: 10 }).notNull(),
    courseId: int("course_id").notNull(),
    seconds: int("seconds").notNull(),
  },
  (t) => [primaryKey({ columns: [t.appId, t.userId, t.day, t.courseId] })],
);

export const lessonProgress = mysqlTable(
  "lesson_progress",
  {
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    userId: bigint("user_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => hostedUsers.id, { onDelete: "cascade" }),
    courseId: int("course_id").notNull(),
    lessonId: int("lesson_id").notNull(),
    positionSeconds: int("position_seconds").notNull(),
    completedAt: time("completed_at"),
    updatedAt: time("updated_at").notNull(),
  },
  // 113.7 A course's every student (its leaderboard).
  (t) => [primaryKey({ columns: [t.appId, t.userId, t.lessonId] }), index("lesson_progress_course_idx").on(t.appId, t.userId, t.courseId), index("lesson_progress_course_all_idx").on(t.appId, t.courseId)],
);

/** 113.7 A student's own notes on lessons; only they see them. */
export const lessonNotes = mysqlTable(
  "lesson_notes",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    userId: bigint("user_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => hostedUsers.id, { onDelete: "cascade" }),
    courseId: int("course_id").notNull(),
    lessonId: int("lesson_id").notNull(),
    text: text("text").notNull(),
    positionSeconds: int("position_seconds"),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [index("lesson_notes_user_idx").on(t.appId, t.userId, t.courseId, t.lessonId)],
);

/** 113.7 Lessons a student bookmarked. */
export const lessonBookmarks = mysqlTable(
  "lesson_bookmarks",
  {
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    userId: bigint("user_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => hostedUsers.id, { onDelete: "cascade" }),
    courseId: int("course_id").notNull(),
    lessonId: int("lesson_id").notNull(),
    createdAt: time("created_at").notNull(),
  },
  (t) => [primaryKey({ columns: [t.appId, t.userId, t.lessonId] }), index("lesson_bookmarks_course_idx").on(t.appId, t.userId, t.courseId)],
);

/** 90.1 Quiz attempts of courses managed in Yallapp. */
// 91.1 Coupons of shops without a website.
export const catalogCoupons = mysqlTable(
  "catalog_coupons",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    code: varchar("code", { length: 50 }).notNull(),
    kind: varchar("kind", { length: 8 }).notNull().$type<"percent" | "amount">(),
    value: bigint("value", { mode: "number", unsigned: true }).notNull(),
    minOrderCents: bigint("min_order_cents", { mode: "number", unsigned: true }),
    endsAt: time("ends_at"),
    maxUses: int("max_uses"),
    usedCount: int("used_count").notNull().default(0),
    active: boolean("active").notNull().default(true),
    createdAt: time("created_at").notNull(),
    // 131 Valid from then (null: from when it was made), and shown in the app.
    startsAt: time("starts_at"),
    public: boolean("in_app").notNull().default(false),
  },
  (t) => [uniqueIndex("catalog_coupons_code_unique").on(t.appId, t.code)],
);

// 289.14 "Buy X, get Y" offers of a shop without a website, applied by themselves in the cart.
export const storeOffers = mysqlTable(
  "store_offers",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    buy: int("buy").notNull(),
    // The units got ("get" is kept out of SQL as a bare name).
    get: int("get_units").notNull(),
    percent: int("percent").notNull(),
    scope: varchar("scope", { length: 10 }).notNull().$type<StoreOfferScope>(),
    // The chosen products (JSON); empty for a category's or every product.
    productIds: jsonText<number[]>("product_ids").notNull(),
    categoryId: bigint("category_id", { mode: "number", unsigned: true }),
    startsAt: time("starts_at"),
    endsAt: time("ends_at"),
    active: boolean("active").notNull().default(true),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [index("store_offers_app_idx").on(t.appId)],
);

// 131 The flower shop: flash sales of every store app, and the deliveries asked for in apps of connected shops.
export const storeFlashSales = mysqlTable(
  "store_flash_sales",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    title: varchar("title", { length: 80 }).notNull(),
    // The products, the category, the discount and the platform's code (JSON).
    data: jsonText<Pick<StoreFlashSale, "productIds" | "categoryId" | "discount" | "platformCode" | "titles">>("data").notNull(),
    startsAt: time("starts_at").notNull(),
    endsAt: time("ends_at").notNull(),
    unitLimit: int("unit_limit"),
    sold: int("sold").notNull().default(0),
    active: boolean("active").notNull().default(true),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [index("store_flash_sales_app_idx").on(t.appId, t.endsAt)],
);

export const storeGiftOccasions = mysqlTable(
  "store_gift_occasions",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    // A built-in occasion ("birthday"); null for the owner's own.
    occasionKey: varchar("occasion_key", { length: 24 }),
    position: int("position").notNull(),
    hidden: boolean("hidden").notNull().default(false),
    // Its names and ready messages by language, and its icon (JSON).
    data: jsonText<Pick<GiftOccasion, "names" | "icon" | "templates">>("data").notNull(),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [index("store_gift_occasions_app_idx").on(t.appId, t.position)],
);

// 289.15 The shop's spin wheel: its setup (one row per app, copied with the app), and each customer's spins (customers' data).
export const storeWheels = mysqlTable("store_wheels", {
  appId: id("app_id")
    .primaryKey()
    .references(() => apps.id, { onDelete: "cascade" }),
  enabled: boolean("enabled").notNull().default(false),
  // The slices: each one's label, prize and weight (JSON).
  slices: jsonText<StoreWheelSlice[]>("slices").notNull(),
  frequency: varchar("frequency", { length: 8 }).notNull().$type<StoreWheelFrequency>(),
  codeDays: int("code_days").notNull(),
  startsOn: varchar("starts_on", { length: 10 }),
  endsOn: varchar("ends_on", { length: 10 }),
  updatedAt: time("updated_at").notNull(),
});

export const storeWheelSpins = mysqlTable(
  "store_wheel_spins",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    userId: bigint("user_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => hostedUsers.id, { onDelete: "cascade" }),
    // The customer's spins so far, this one included: unique, so two spins at the same moment can't both be recorded.
    turn: int("turn").notNull(),
    sliceIndex: int("slice_index").notNull(),
    // The slice as it was when spun (JSON).
    prize: jsonText<StoreWheelSpin["prize"]>("prize").notNull(),
    couponId: bigint("coupon_id", { mode: "number", unsigned: true }).references(() => catalogCoupons.id, { onDelete: "set null" }),
    code: varchar("code", { length: 50 }),
    expiresAt: time("expires_at"),
    createdAt: time("created_at").notNull(),
  },
  (t) => [uniqueIndex("store_wheel_spins_turn_unique").on(t.appId, t.userId, t.turn), index("store_wheel_spins_app_idx").on(t.appId, t.id)],
);

// 289.16 Group buying: the shop's group deals (copied with the app), each deal's groups (orders' data) and their members (customers' data).
export const storeGroupDeals = mysqlTable(
  "store_group_deals",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    productId: bigint("product_id", { mode: "number", unsigned: true }).notNull(),
    // The variant it is on, for a product with variants; null otherwise.
    variantId: bigint("variant_id", { mode: "number", unsigned: true }),
    priceCents: bigint("price_cents", { mode: "number", unsigned: true }).notNull(),
    size: int("size").notNull(),
    hours: int("hours").notNull(),
    startsAt: time("starts_at"),
    endsAt: time("ends_at"),
    active: boolean("active").notNull().default(true),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [index("store_group_deals_app_idx").on(t.appId, t.id), index("store_group_deals_product_idx").on(t.appId, t.productId)],
);

export const storeGroups = mysqlTable(
  "store_groups",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    dealId: bigint("deal_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => storeGroupDeals.id, { onDelete: "cascade" }),
    // The deal's terms when it opened.
    productId: bigint("product_id", { mode: "number", unsigned: true }).notNull(),
    variantId: bigint("variant_id", { mode: "number", unsigned: true }),
    priceCents: bigint("price_cents", { mode: "number", unsigned: true }).notNull(),
    size: int("size").notNull(),
    status: varchar("status", { length: 8 }).notNull().$type<StoreGroupStatus>(),
    startedAt: time("started_at").notNull(),
    endsAt: time("ends_at").notNull(),
    closedAt: time("closed_at"),
    // When its members' orders were made, or they were told it failed: each group is settled once.
    settledAt: time("settled_at"),
  },
  (t) => [
    index("store_groups_deal_idx").on(t.dealId, t.status),
    index("store_groups_app_idx").on(t.appId, t.id),
    // Open groups whose time ended, for the frequent job.
    index("store_groups_due_idx").on(t.status, t.endsAt),
  ],
);

export const storeGroupMembers = mysqlTable(
  "store_group_members",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    groupId: bigint("group_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => storeGroups.id, { onDelete: "cascade" }),
    userId: bigint("user_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => hostedUsers.id, { onDelete: "cascade" }),
    quantity: int("quantity").notNull(),
    lang: varchar("lang", { length: 8 }),
    joinedAt: time("joined_at").notNull(),
    outcome: varchar("outcome", { length: 16 }).$type<StoreGroupMemberOutcome>(),
    orderId: bigint("order_id", { mode: "number", unsigned: true }).references(() => catalogOrders.id, { onDelete: "set null" }),
    // Where their order goes (the checkout's place), when the shop prices shipping by place or weight.
    place: jsonText<StoreGroupPlace>("place"),
  },
  // Once per group: two joins at the same moment can't both be recorded.
  (t) => [uniqueIndex("store_group_members_unique").on(t.groupId, t.userId), index("store_group_members_user_idx").on(t.appId, t.userId)],
);

// 289.17 The shop's lives on YouTube or Facebook (content, copied with the app), and the customers' "Remind me" (theirs).
export const storeLives = mysqlTable(
  "store_lives",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    title: varchar("title", { length: 120 }).notNull(),
    platform: varchar("platform", { length: 10 }).notNull().$type<StoreLivePlatform>(),
    // The video's link as checked (https, YouTube's or Facebook's), and its id there.
    videoUrl: varchar("video_url", { length: 500 }).notNull(),
    videoId: varchar("video_id", { length: 64 }).notNull(),
    startsAt: time("starts_at").notNull(),
    // When the owner pressed Go live; null: not on yet.
    startedAt: time("started_at"),
    // When the owner pressed End; null: 12 hours after it went live (or after its start, when it never did).
    endedAt: time("ended_at"),
    // When the owner cancelled it before it went live.
    cancelledAt: time("cancelled_at"),
    // Its products, in the owner's order (JSON, up to 30).
    productIds: jsonText<number[]>("product_ids").notNull(),
    pinnedProductId: bigint("pinned_product_id", { mode: "number", unsigned: true }),
    // A picture of the app's Media library.
    coverMediaId: varchar("cover_media_id", { length: 36 }),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [index("store_lives_app_idx").on(t.appId, t.startsAt), index("store_lives_starts_idx").on(t.startsAt), index("store_lives_started_idx").on(t.startedAt), index("store_lives_cancelled_idx").on(t.cancelledAt)],
);

export const storeLiveReminders = mysqlTable(
  "store_live_reminders",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    liveId: bigint("live_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => storeLives.id, { onDelete: "cascade" }),
    userId: bigint("user_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => hostedUsers.id, { onDelete: "cascade" }),
    createdAt: time("created_at").notNull(),
    // When the push went; null: not yet (one run of the job takes each).
    notifiedAt: time("notified_at"),
  },
  (t) => [uniqueIndex("store_live_reminders_unique").on(t.liveId, t.userId), index("store_live_reminders_app_idx").on(t.appId, t.liveId)],
);

// 165 The app's stories (Dashboard › Stories).
export const appStories = mysqlTable(
  "app_stories",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id").notNull(),
    position: int("position").notNull(),
    enabled: boolean("enabled").notNull().default(true),
    startsAt: time("starts_at"),
    endsAt: time("ends_at"),
    categoryId: varchar("category_id", { length: 64 }),
    // Copied from the app's Studio design once (`<page>:<element>:<n>`); null for the owner's own.
    importKey: varchar("import_key", { length: 191 }),
    // Its photo or video, its words by language, its icon and what its button opens (JSON).
    data: jsonText<Pick<AppStory, "media" | "texts" | "icon" | "action">>("data").notNull(),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [
    foreignKey({ name: "app_stories_app_fk", columns: [t.appId], foreignColumns: [apps.id] }).onDelete("cascade"),
    index("app_stories_app_idx").on(t.appId, t.position),
    uniqueIndex("app_stories_import_unique").on(t.appId, t.importKey),
  ],
);

export const storeDeliveries = mysqlTable(
  "store_deliveries",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    userId: bigint("user_id", { mode: "number", unsigned: true }).references(() => hostedUsers.id, { onDelete: "set null" }),
    deliveryDate: varchar("delivery_date", { length: 10 }),
    slotId: varchar("slot_id", { length: 16 }),
    // The delivery, the products, the buyer and whether the platform's order carries them (JSON).
    data: jsonText<{ delivery: OrderDelivery; lines: string[]; buyer: { name: string | null; phone: string | null; email: string | null }; passed: boolean }>("data").notNull(),
    createdAt: time("created_at").notNull(),
  },
  (t) => [index("store_deliveries_day_idx").on(t.appId, t.deliveryDate), index("store_deliveries_created_idx").on(t.appId, t.createdAt)],
);

// 134 A connected store's order paid inside the app (Demo): its payment's catalog order, and the platform's order made once it is paid.
export const storePlatformOrders = mysqlTable(
  "store_platform_orders",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    orderId: bigint("order_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => catalogOrders.id, { onDelete: "cascade" }),
    platform: varchar("platform", { length: 24 }).notNull().$type<StorePlatformOrder["platform"]>(),
    status: varchar("status", { length: 24 }).notNull().$type<StorePlatformOrderStatus>(),
    platformOrderId: varchar("platform_order_id", { length: 64 }),
    platformOrderNumber: varchar("platform_order_number", { length: 64 }),
    attempts: int("attempts").notNull().default(0),
    // What to create, the platform's last quote and why it needs attention (JSON).
    data: jsonText<Pick<StorePlatformOrder, "intent" | "quote" | "problem">>("data").notNull(),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [uniqueIndex("store_platform_orders_order_unique").on(t.orderId), index("store_platform_orders_app_idx").on(t.appId, t.createdAt), index("store_platform_orders_status_idx").on(t.status, t.updatedAt)],
);

// 272 The website's WooCommerce orders, as the plugin sends them (read-only): one row per app and WooCommerce order.
export const siteOrders = mysqlTable(
  "site_orders",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    wooId: bigint("woo_id", { mode: "number", unsigned: true }).notNull(),
    number: varchar("number", { length: 40 }).notNull(),
    status: varchar("status", { length: 40 }).notNull(),
    statusLabel: varchar("status_label", { length: 80 }),
    listGroup: varchar("list_group", { length: 12 }).$type<SiteOrderGroup>(),
    currency: varchar("currency", { length: 3 }).notNull(),
    totalMinor: bigint("total_minor", { mode: "number" }).notNull(),
    // The subtotal, shipping, discount, tax and refunded amounts, the lines, the customer and the shipping address (JSON).
    details: jsonText<Pick<SiteOrder, "subtotalMinor" | "shippingMinor" | "discountMinor" | "taxMinor" | "refundedMinor" | "lines" | "customer" | "shipping">>("details").notNull(),
    paymentMethod: varchar("payment_method", { length: 120 }),
    viaApp: boolean("via_app").notNull().default(false),
    editUrl: varchar("edit_url", { length: 500 }),
    placedAt: time("placed_at").notNull(),
    paidAt: time("paid_at"),
    siteUpdatedAt: time("site_updated_at").notNull(),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
    notifiedAt: time("notified_at"),
  },
  (t) => [uniqueIndex("site_orders_woo_unique").on(t.appId, t.wooId), index("site_orders_list_idx").on(t.appId, t.listGroup, t.placedAt)],
);

export const quizAttempts = mysqlTable(
  "quiz_attempts",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    userId: bigint("user_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => hostedUsers.id, { onDelete: "cascade" }),
    courseId: int("course_id").notNull(),
    quizId: int("quiz_id").notNull(),
    answers: jsonText<Record<string, string[]>>("answers"),
    scorePercent: int("score_percent"),
    passed: boolean("passed"),
    startedAt: time("started_at").notNull(),
    submittedAt: time("submitted_at"),
  },
  (t) => [index("quiz_attempts_user_idx").on(t.appId, t.userId, t.courseId), index("quiz_attempts_quiz_idx").on(t.appId, t.quizId)],
);

/** 112.5 What a student handed in for an assignment of a course managed in Yallapp, and its grade. */
export const assignmentSubmissions = mysqlTable(
  "assignment_submissions",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    userId: bigint("user_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => hostedUsers.id, { onDelete: "cascade" }),
    courseId: int("course_id").notNull(),
    assignmentId: int("assignment_id").notNull(),
    text: text("text").notNull(),
    file: jsonText<{ fileId: string; name: string; kind: "image" | "pdf" }>("file"),
    status: varchar("status", { length: 16 }).$type<"submitted" | "graded" | "returned">().notNull(),
    score: int("score"),
    feedback: text("feedback"),
    submittedAt: time("submitted_at").notNull(),
    gradedAt: time("graded_at"),
    gradedBy: varchar("graded_by", { length: 120 }),
    // 113.7 Which time it was handed in, and the rubric's levels chosen.
    attempt: int("attempt").notNull().default(1),
    rubric: jsonText<Record<string, number>>("rubric"),
  },
  (t) => [
    uniqueIndex("assignment_submissions_unique").on(t.appId, t.assignmentId, t.userId),
    index("assignment_submissions_course_idx").on(t.appId, t.courseId, t.status),
    index("assignment_submissions_user_idx").on(t.appId, t.userId, t.courseId),
  ],
);

// 10.7 Listings: property listings of Real estate apps, managed in the dashboard.

export const listings = mysqlTable(
  "listings",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    reference: varchar("reference", { length: 40 }),
    title: varchar("title", { length: 150 }).notNull(),
    description: text("description").notNull(),
    purpose: varchar("purpose", { length: 8 }).notNull().$type<ListingPurpose>(),
    type: varchar("type", { length: 24 }).notNull(),
    priceCents: bigint("price_cents", { mode: "number", unsigned: true }).notNull(),
    currency: varchar("currency", { length: 3 }).notNull(),
    pricePeriod: varchar("price_period", { length: 8 }).$type<"month" | "year">(),
    negotiable: boolean("negotiable").notNull(),
    city: varchar("city", { length: 80 }).notNull(),
    district: varchar("district", { length: 80 }),
    address: varchar("address", { length: 200 }),
    latitude: double("latitude"),
    longitude: double("longitude"),
    area: double("area"),
    bedrooms: int("bedrooms"),
    bathrooms: int("bathrooms"),
    floor: int("floor"),
    yearBuilt: int("year_built"),
    furnished: boolean("furnished"),
    features: jsonText<string[]>("features").notNull(),
    imageAssetIds: jsonText<string[]>("image_asset_ids").notNull(),
    videoUrl: varchar("video_url", { length: 500 }),
    featured: boolean("featured").notNull(),
    status: varchar("status", { length: 16 }).notNull().$type<ListingStatus>(),
    publishedAt: time("published_at"),
    // 110.2 A sample entry (lib/samples).
    sample: boolean("sample").notNull().default(false),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [index("listings_app_idx").on(t.appId, t.status, t.createdAt)],
);

// 23 News & blog apps: articles written in the dashboard.

export const articleCategories = mysqlTable(
  "article_categories",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    name: varchar("name", { length: 60 }).notNull(),
    position: int("position").notNull(),
    // 110.2 A sample entry (lib/samples).
    sample: boolean("sample").notNull().default(false),
    createdAt: time("created_at").notNull(),
  },
  (t) => [index("article_categories_app_idx").on(t.appId, t.position)],
);

export const articles = mysqlTable(
  "articles",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    title: varchar("title", { length: 200 }).notNull(),
    excerpt: varchar("excerpt", { length: 400 }),
    body: mediumtext("body").notNull(),
    imageAssetId: id("image_asset_id"),
    author: varchar("author", { length: 80 }),
    categoryIds: jsonText<number[]>("category_ids").notNull(),
    featured: boolean("featured").notNull(),
    status: varchar("status", { length: 16 }).notNull().$type<ArticleStatus>(),
    publishedAt: time("published_at"),
    // 110.2 A sample entry (lib/samples).
    sample: boolean("sample").notNull().default(false),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [index("articles_app_idx").on(t.appId, t.status, t.publishedAt)],
);

/** How articles show in the app (Config.news), one row per app. */
export const newsSettings = mysqlTable("news_settings", {
  appId: id("app_id")
    .primaryKey()
    .references(() => apps.id, { onDelete: "cascade" }),
  settings: jsonText<NewsSettings>("settings").notNull(),
  updatedAt: time("updated_at").notNull(),
});

// 28 Events & tickets apps: events, ticket types and tickets managed in the dashboard.

export const events = mysqlTable(
  "events",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    title: varchar("title", { length: 150 }).notNull(),
    description: mediumtext("description").notNull(),
    category: varchar("category", { length: 60 }),
    imageAssetIds: jsonText<string[]>("image_asset_ids").notNull(),
    startAt: time("start_at").notNull(),
    endAt: time("end_at").notNull(),
    venueName: varchar("venue_name", { length: 150 }),
    venueAddress: varchar("venue_address", { length: 250 }),
    latitude: double("latitude"),
    longitude: double("longitude"),
    onlineUrl: varchar("online_url", { length: 500 }),
    organiser: varchar("organiser", { length: 120 }),
    capacity: int("capacity"),
    status: varchar("status", { length: 16 }).notNull().$type<EventStatus>(),
    publishedAt: time("published_at"),
    // 110.2 A sample entry (lib/samples).
    sample: boolean("sample").notNull().default(false),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [index("events_app_idx").on(t.appId, t.status, t.startAt)],
);

export const eventTicketTypes = mysqlTable(
  "event_ticket_types",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    eventId: bigint("event_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => events.id, { onDelete: "cascade" }),
    name: varchar("name", { length: 80 }).notNull(),
    priceCents: bigint("price_cents", { mode: "number", unsigned: true }).notNull(),
    capacity: int("capacity"),
    saleEndsAt: time("sale_ends_at"),
    maxPerOrder: int("max_per_order").notNull(),
    position: int("position").notNull(),
    createdAt: time("created_at").notNull(),
  },
  (t) => [index("event_ticket_types_event_idx").on(t.eventId, t.position)],
);

export const eventTickets = mysqlTable(
  "event_tickets",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    eventId: bigint("event_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => events.id, { onDelete: "cascade" }),
    ticketTypeId: bigint("ticket_type_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => eventTicketTypes.id, { onDelete: "cascade" }),
    // The holder keeps their ticket's record for the organiser after deleting their account.
    userId: bigint("user_id", { mode: "number", unsigned: true }).references(() => hostedUsers.id, { onDelete: "set null" }),
    orderId: bigint("order_id", { mode: "number", unsigned: true }).references(() => catalogOrders.id, { onDelete: "cascade" }),
    code: varchar("code", { length: 16 }).notNull(),
    holderName: varchar("holder_name", { length: 80 }).notNull(),
    priceCents: bigint("price_cents", { mode: "number", unsigned: true }).notNull(),
    status: varchar("status", { length: 16 }).notNull().$type<TicketStatus>(),
    holdUntil: time("hold_until"),
    usedAt: time("used_at"),
    cancelledAt: time("cancelled_at"),
    createdAt: time("created_at").notNull(),
    // 47 Cancelled because the organiser refunded it.
    refundedAt: time("refunded_at"),
  },
  (t) => [
    uniqueIndex("event_tickets_code_unique").on(t.code),
    index("event_tickets_event_idx").on(t.eventId, t.ticketTypeId, t.status),
    index("event_tickets_user_idx").on(t.appId, t.userId),
    index("event_tickets_order_idx").on(t.orderId),
    // 61 Tickets issued and checked in during the day, counted by the database.
    index("event_tickets_created_idx").on(t.appId, t.createdAt),
    index("event_tickets_used_idx").on(t.appId, t.usedAt),
  ],
);

/** How events show and sell in the app (Config.events), one row per app. */
export const eventSettings = mysqlTable("event_settings", {
  appId: id("app_id")
    .primaryKey()
    .references(() => apps.id, { onDelete: "cascade" }),
  settings: jsonText<EventSettings>("settings").notNull(),
  updatedAt: time("updated_at").notNull(),
});

// 29 Charity & donations apps: campaigns and donations managed in the dashboard.

export const campaigns = mysqlTable(
  "campaigns",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    title: varchar("title", { length: 120 }).notNull(),
    summary: varchar("summary", { length: 300 }),
    story: mediumtext("story").notNull(),
    imageAssetIds: jsonText<string[]>("image_asset_ids").notNull(),
    goalCents: bigint("goal_cents", { mode: "number", unsigned: true }),
    presetCents: jsonText<number[]>("preset_cents").notNull(),
    allowCustomAmount: boolean("allow_custom_amount").notNull(),
    minCents: bigint("min_cents", { mode: "number", unsigned: true }).notNull(),
    endsAt: time("ends_at"),
    status: varchar("status", { length: 16 }).notNull().$type<CampaignStatus>(),
    featured: boolean("featured").notNull(),
    // Confirmed donations only, added in the same transaction that marks one paid.
    raisedCents: bigint("raised_cents", { mode: "number", unsigned: true }).notNull().default(0),
    donorCount: int("donor_count").notNull().default(0),
    publishedAt: time("published_at"),
    // 110.2 A sample entry (lib/samples).
    sample: boolean("sample").notNull().default(false),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [index("campaigns_app_idx").on(t.appId, t.status, t.publishedAt)],
);

export const donations = mysqlTable(
  "donations",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    campaignId: bigint("campaign_id", { mode: "number", unsigned: true }).references(() => campaigns.id, { onDelete: "set null" }),
    campaignTitle: varchar("campaign_title", { length: 120 }).notNull(),
    tokenHash: varchar("token_hash", { length: 64 }).notNull(),
    receiptCode: varchar("receipt_code", { length: 48 }).notNull(),
    userId: bigint("user_id", { mode: "number", unsigned: true }).references(() => hostedUsers.id, { onDelete: "set null" }),
    amountCents: bigint("amount_cents", { mode: "number", unsigned: true }).notNull(),
    currency: varchar("currency", { length: 3 }).notNull().$type<CatalogCurrency>(),
    recurring: varchar("recurring", { length: 16 }).notNull().$type<DonationRecurring>(),
    anonymous: boolean("anonymous").notNull(),
    message: varchar("message", { length: 280 }),
    donorName: varchar("donor_name", { length: 80 }),
    donorEmail: varchar("donor_email", { length: 191 }),
    donorPhone: varchar("donor_phone", { length: 24 }),
    status: varchar("status", { length: 16 }).notNull().$type<DonationStatus>(),
    paymentId: varchar("payment_id", { length: 64 }),
    createdAt: time("created_at").notNull(),
    paidAt: time("paid_at"),
    updatedAt: time("updated_at").notNull(),
    // 37 Who takes the payment (null: iyzico) and its reference there.
    paymentProvider: varchar("payment_provider", { length: 16 }).$type<PaymentProviderId>(),
    providerRef: varchar("provider_ref", { length: 191 }),
    // 80.3 When the pending-payments check last asked the provider.
    providerCheckedAt: time("provider_checked_at"),
    // 47 What was refunded so far (payment_refunds).
    refundedCents: bigint("refunded_cents", { mode: "number", unsigned: true }).notNull().default(0),
    // 96.4 The app's language when the donor started it, for their receipt.
    lang: varchar("lang", { length: 8 }),
  },
  (t) => [
    uniqueIndex("donations_token_unique").on(t.tokenHash),
    // 80.3 Payments still pending, oldest first.
    index("donations_pending_idx").on(t.status, t.createdAt),
    uniqueIndex("donations_receipt_unique").on(t.receiptCode),
    index("donations_app_idx").on(t.appId, t.status, t.createdAt),
    index("donations_campaign_idx").on(t.campaignId, t.donorEmail),
    index("donations_user_idx").on(t.appId, t.userId),
    // 61 The day's donations, summed by the database.
    index("donations_paid_idx").on(t.appId, t.paidAt),
  ],
);

/** How the app takes donations (Config.donations), one row per app. */
export const donationSettings = mysqlTable("donation_settings", {
  appId: id("app_id")
    .primaryKey()
    .references(() => apps.id, { onDelete: "cascade" }),
  settings: jsonText<DonationSettings>("settings").notNull(),
  updatedAt: time("updated_at").notNull(),
});

// 104 Delivery and courier companies

/** How the company prices, takes payment and follows shipments (Config.delivery), one row per app. */
export const deliverySettings = mysqlTable("delivery_settings", {
  appId: id("app_id")
    .primaryKey()
    .references(() => apps.id, { onDelete: "cascade" }),
  settings: jsonText<DeliverySettings>("settings").notNull(),
  updatedAt: time("updated_at").notNull(),
});

export const deliveryServices = mysqlTable(
  "delivery_services",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    name: varchar("name", { length: 80 }).notNull(),
    description: varchar("description", { length: 300 }),
    imageAssetId: varchar("image_asset_id", { length: 36 }),
    extraCents: bigint("extra_cents", { mode: "number", unsigned: true }).notNull(),
    eta: varchar("eta", { length: 60 }),
    position: int("position").notNull(),
    active: boolean("active").notNull(),
    // 110.2 A sample entry (lib/samples).
    sample: boolean("sample").notNull().default(false),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [index("delivery_services_app_idx").on(t.appId, t.position)],
);

export const couriers = mysqlTable(
  "couriers",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    name: varchar("name", { length: 80 }).notNull(),
    phone: varchar("phone", { length: 24 }),
    email: varchar("email", { length: 191 }),
    vehicle: varchar("vehicle", { length: 60 }),
    active: boolean("active").notNull(),
    onDuty: boolean("on_duty").notNull().default(false),
    // The last position sent while a job was on the way; cleared when none is.
    lat: double("lat"),
    lng: double("lng"),
    locatedAt: time("located_at"),
    // 105.2 A ride app's driver: photo, car, vehicle type, share, papers, rating.
    driver: jsonText<DriverDetails | null>("driver"),
    // 104.8.2 When they last opened the company in Yallapp Courier.
    hubSignedInAt: time("hub_signed_in_at"),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [
    uniqueIndex("couriers_app_phone_unique").on(t.appId, t.phone),
    uniqueIndex("couriers_app_email_unique").on(t.appId, t.email),
    // 104.8.2 Yallapp Courier finds a person's companies by their number or email.
    index("couriers_phone_idx").on(t.phone),
    index("couriers_email_idx").on(t.email),
  ],
);

export const shipments = mysqlTable(
  "shipments",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    userId: bigint("user_id", { mode: "number", unsigned: true }).references(() => hostedUsers.id, { onDelete: "set null" }),
    senderName: varchar("sender_name", { length: 120 }).notNull(),
    senderPhone: varchar("sender_phone", { length: 24 }),
    serviceId: bigint("service_id", { mode: "number", unsigned: true }).references(() => deliveryServices.id, { onDelete: "set null" }),
    serviceName: varchar("service_name", { length: 80 }),
    pickup: jsonText<ShipmentPlace>("pickup").notNull(),
    dropoff: jsonText<ShipmentPlace>("dropoff").notNull(),
    zoneId: varchar("zone_id", { length: 32 }),
    zoneName: varchar("zone_name", { length: 80 }),
    distanceKm: double("distance_km"),
    packageSize: varchar("package_size", { length: 8 }).notNull().$type<PackageSize>(),
    packageDescription: varchar("package_description", { length: 200 }),
    recipientName: varchar("recipient_name", { length: 80 }).notNull(),
    recipientPhone: varchar("recipient_phone", { length: 24 }).notNull(),
    notes: varchar("notes", { length: 300 }),
    priceCents: bigint("price_cents", { mode: "number", unsigned: true }).notNull(),
    currency: varchar("currency", { length: 3 }).notNull().$type<CatalogCurrency>(),
    paymentMethod: varchar("payment_method", { length: 8 }).notNull().$type<"cash" | "card">(),
    paymentStatus: varchar("payment_status", { length: 16 }).notNull().$type<"unpaid" | "paid" | "refunded">(),
    orderId: bigint("order_id", { mode: "number", unsigned: true }),
    status: varchar("status", { length: 20 }).notNull().$type<ShipmentStatus>(),
    courierId: bigint("courier_id", { mode: "number", unsigned: true }).references(() => couriers.id, { onDelete: "set null" }),
    courierName: varchar("courier_name", { length: 80 }),
    timeline: jsonText<ShipmentStage[]>("timeline").notNull(),
    lang: varchar("lang", { length: 8 }),
    // 105.1 The food order this job delivers.
    foodOrderId: bigint("food_order_id", { mode: "number", unsigned: true }),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [
    index("shipments_app_idx").on(t.appId, t.status, t.createdAt),
    index("shipments_user_idx").on(t.appId, t.userId, t.createdAt),
    index("shipments_courier_idx").on(t.appId, t.courierId, t.status),
  ],
);

// 105.1 Food delivery from many restaurants

export const restaurants = mysqlTable(
  "restaurants",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    name: varchar("name", { length: 80 }).notNull(),
    description: varchar("description", { length: 500 }),
    logoAssetId: varchar("logo_asset_id", { length: 36 }),
    coverAssetId: varchar("cover_asset_id", { length: 36 }),
    cuisines: jsonText<string[]>("cuisines").notNull(),
    address: jsonText<ShipmentPlace>("address").notNull(),
    phone: varchar("phone", { length: 24 }),
    hours: jsonText<OpeningPeriod[]>("hours").notNull(),
    prepMinutes: int("prep_minutes").notNull(),
    minOrderCents: bigint("min_order_cents", { mode: "number", unsigned: true }).notNull(),
    maxKm: double("max_km"),
    commissionBp: int("commission_bp").notNull(),
    active: boolean("active").notNull(),
    busyUntil: time("busy_until"),
    ratingSum: int("rating_sum").notNull().default(0),
    ratingCount: int("rating_count").notNull().default(0),
    position: int("position").notNull(),
    // Its menu (read with the restaurant, never listed), and its dishes' names for search.
    menu: jsonText<RestaurantMenu>("menu").notNull(),
    dishNames: text("dish_names").notNull(),
    // 110.2 A sample entry (lib/samples).
    sample: boolean("sample").notNull().default(false),
    // 115.3 A marketplace vendor: its kind, delivery terms, fixed commission, tax rate, paused, district.
    kind: varchar("kind", { length: 16 }).$type<VendorKind>().notNull().default("restaurant"),
    delivery: jsonText<VendorDelivery | null>("delivery"),
    commissionFixed: bigint("commission_fixed", { mode: "number", unsigned: true }),
    taxRateBp: int("tax_rate_bp"),
    paused: boolean("paused").notNull().default(false),
    area: varchar("area", { length: 80 }),
    // 115 Where it delivers by area: the marketplace's service areas it chose; null: by distance (max_km).
    deliveryAreas: jsonText<string[] | null>("delivery_areas"),
    // 115.20 Running late (extra minutes and why), its days off, and what the place itself last changed (for the owner's Undo).
    delay: jsonDated<VendorDelay | null>("delay", ["until", "setAt"]),
    closedDates: jsonText<VendorClosedDates[] | null>("closed_dates"),
    vendorEdit: jsonDated<VendorEdit | null>("vendor_edit", ["at"]),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [index("restaurants_app_idx").on(t.appId, t.position)],
);

export const restaurantStaff = mysqlTable(
  "restaurant_staff",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    restaurantId: bigint("restaurant_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => restaurants.id, { onDelete: "cascade" }),
    name: varchar("name", { length: 80 }).notNull(),
    phone: varchar("phone", { length: 24 }),
    email: varchar("email", { length: 191 }),
    active: boolean("active").notNull(),
    // 115.3 What they may do at the vendor.
    role: varchar("role", { length: 16 }).$type<VendorRole>().notNull().default("manager"),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
  },
  // One person works for one restaurant of an app.
  (t) => [uniqueIndex("restaurant_staff_app_phone_unique").on(t.appId, t.phone), uniqueIndex("restaurant_staff_app_email_unique").on(t.appId, t.email)],
);

// 115.3 The marketplace's catalogs: a grocery's or shop's departments, aisles and products.

export const marketDepartments = mysqlTable(
  "market_departments",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    vendorId: bigint("vendor_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => restaurants.id, { onDelete: "cascade" }),
    name: varchar("name", { length: 80 }).notNull(),
    imageAssetId: varchar("image_asset_id", { length: 36 }),
    position: int("position").notNull(),
  },
  (t) => [index("market_departments_vendor_idx").on(t.appId, t.vendorId, t.position)],
);

export const marketAisles = mysqlTable(
  "market_aisles",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    vendorId: bigint("vendor_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => restaurants.id, { onDelete: "cascade" }),
    departmentId: bigint("department_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => marketDepartments.id, { onDelete: "cascade" }),
    name: varchar("name", { length: 80 }).notNull(),
    position: int("position").notNull(),
  },
  (t) => [index("market_aisles_vendor_idx").on(t.appId, t.vendorId, t.departmentId, t.position)],
);

export const marketProducts = mysqlTable(
  "market_products",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    vendorId: bigint("vendor_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => restaurants.id, { onDelete: "cascade" }),
    departmentId: bigint("department_id", { mode: "number", unsigned: true }).references(() => marketDepartments.id, { onDelete: "set null" }),
    aisleId: bigint("aisle_id", { mode: "number", unsigned: true }).references(() => marketAisles.id, { onDelete: "set null" }),
    name: varchar("name", { length: 160 }).notNull(),
    description: varchar("description", { length: 1000 }),
    brand: varchar("brand", { length: 80 }),
    sku: varchar("sku", { length: 64 }),
    barcode: varchar("barcode", { length: 64 }),
    imageAssetId: varchar("image_asset_id", { length: 36 }),
    imageUrl: varchar("image_url", { length: 500 }),
    // 115 The photos after the main one, and why a picture link couldn't be fetched.
    galleryAssetIds: jsonText<string[]>("gallery_asset_ids"),
    photoError: varchar("photo_error", { length: 160 }),
    price: bigint("price", { mode: "number", unsigned: true }).notNull(),
    wasPrice: bigint("was_price", { mode: "number", unsigned: true }),
    unit: varchar("unit", { length: 8 }).$type<MarketUnit>().notNull(),
    step: double("step").notNull(),
    maxQuantity: double("max_quantity"),
    stock: int("stock"),
    inStock: boolean("in_stock").notNull(),
    tags: jsonText<string[]>("tags").notNull(),
    position: int("position").notNull(),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [
    // An import updates by SKU: one per vendor (MySQL lets many rows have none).
    uniqueIndex("market_products_vendor_sku_unique").on(t.appId, t.vendorId, t.sku),
    index("market_products_vendor_idx").on(t.appId, t.vendorId, t.inStock, t.position),
    index("market_products_department_idx").on(t.appId, t.vendorId, t.departmentId, t.aisleId),
    index("market_products_barcode_idx").on(t.appId, t.vendorId, t.barcode),
    // 115 Links waiting to be fetched into photos (lib/market/photos.ts).
    index("market_products_photo_wait_idx").on(t.imageAssetId, t.photoError),
  ],
);

// 115.3 The marketplace's orders, complaints and wallet.

export const marketOrders = mysqlTable(
  "market_orders",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    vendorId: bigint("vendor_id", { mode: "number", unsigned: true }).references(() => restaurants.id, { onDelete: "set null" }),
    vendorName: varchar("vendor_name", { length: 80 }).notNull(),
    vendorKind: varchar("vendor_kind", { length: 16 }).$type<VendorKind>().notNull(),
    userId: bigint("user_id", { mode: "number", unsigned: true }),
    customerName: varchar("customer_name", { length: 80 }).notNull(),
    customerPhone: varchar("customer_phone", { length: 24 }).notNull(),
    fulfilment: varchar("fulfilment", { length: 12 }).$type<"delivery" | "pickup">().notNull(),
    deliveryBy: varchar("delivery_by", { length: 8 }).$type<"app" | "vendor">(),
    scheduledFor: time("scheduled_for"),
    lines: jsonText<MarketOrderLine[]>("lines").notNull(),
    money: jsonText<OrderMoney>("money").notNull(),
    // The total, apart, for sums and sorting.
    total: bigint("total", { mode: "number" }).notNull(),
    currency: varchar("currency", { length: 3 }).notNull(),
    paymentMethod: varchar("payment_method", { length: 12 }).$type<"cash" | "card" | "apple_pay" | "google_pay" | "wallet">().notNull(),
    paymentStatus: varchar("payment_status", { length: 16 }).$type<"unpaid" | "paid" | "partly_refunded" | "refunded">().notNull(),
    paymentRef: varchar("payment_ref", { length: 120 }),
    couponCode: varchar("coupon_code", { length: 40 }),
    status: varchar("status", { length: 20 }).$type<MarketOrderStatus>().notNull(),
    dropoff: jsonText<ShipmentPlace | null>("dropoff"),
    distanceKm: double("distance_km"),
    notes: varchar("notes", { length: 300 }),
    pickupCode: varchar("pickup_code", { length: 4 }),
    prepMinutes: int("prep_minutes"),
    readyAt: time("ready_at"),
    rejection: jsonText<MarketOrder["rejection"]>("rejection"),
    shipmentId: bigint("shipment_id", { mode: "number", unsigned: true }),
    rating: jsonText<MarketOrder["rating"]>("rating"),
    timeline: jsonText<MarketOrderStage[]>("timeline").notNull(),
    completedAt: time("completed_at"),
    lang: varchar("lang", { length: 8 }),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [
    index("market_orders_app_idx").on(t.appId, t.status, t.createdAt),
    index("market_orders_user_idx").on(t.appId, t.userId, t.createdAt),
    index("market_orders_vendor_idx").on(t.appId, t.vendorId, t.status, t.createdAt),
    index("market_orders_completed_idx").on(t.appId, t.vendorId, t.completedAt),
  ],
);

export const marketComplaints = mysqlTable(
  "market_complaints",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    orderId: bigint("order_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => marketOrders.id, { onDelete: "cascade" }),
    vendorId: bigint("vendor_id", { mode: "number", unsigned: true }).references(() => restaurants.id, { onDelete: "set null" }),
    userId: bigint("user_id", { mode: "number", unsigned: true }),
    reason: varchar("reason", { length: 20 }).$type<ComplaintReason>().notNull(),
    text: varchar("text", { length: 2000 }).notNull(),
    lineIds: jsonText<number[]>("line_ids").notNull(),
    photoAssetIds: jsonText<string[]>("photo_asset_ids").notNull(),
    status: varchar("status", { length: 24 }).$type<ComplaintStatus>().notNull(),
    assignee: varchar("assignee", { length: 191 }),
    sharedWithVendor: boolean("shared_with_vendor").notNull(),
    messages: jsonText<MarketComplaint["messages"]>("messages").notNull(),
    notes: jsonText<MarketComplaint["notes"]>("notes").notNull(),
    decision: jsonText<ComplaintDecision | null>("decision"),
    answeredAt: time("answered_at"),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [
    index("market_complaints_app_idx").on(t.appId, t.status, t.createdAt),
    index("market_complaints_user_idx").on(t.appId, t.userId, t.createdAt),
    index("market_complaints_vendor_idx").on(t.appId, t.vendorId, t.createdAt),
    index("market_complaints_order_idx").on(t.appId, t.orderId),
  ],
);

export const walletEntries = mysqlTable(
  "wallet_entries",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    userId: bigint("user_id", { mode: "number", unsigned: true }).notNull(),
    kind: varchar("kind", { length: 12 }).$type<"refund" | "credit" | "payment" | "expired">().notNull(),
    amount: bigint("amount", { mode: "number" }).notNull(),
    label: varchar("label", { length: 160 }).notNull(),
    orderId: bigint("order_id", { mode: "number", unsigned: true }),
    complaintId: bigint("complaint_id", { mode: "number", unsigned: true }),
    key: varchar("entry_key", { length: 120 }).notNull(),
    createdAt: time("created_at").notNull(),
  },
  (t) => [uniqueIndex("wallet_entries_app_key_unique").on(t.appId, t.key), index("wallet_entries_user_idx").on(t.appId, t.userId, t.createdAt)],
);

// 115.3 (part 3) Coupons, the club, joining forms and the vendors' web sign-in

export const marketCoupons = mysqlTable(
  "market_coupons",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    code: varchar("code", { length: 40 }),
    title: varchar("title", { length: 120 }).notNull(),
    kind: varchar("kind", { length: 16 }).$type<"percent" | "amount" | "free_delivery">().notNull(),
    value: bigint("value", { mode: "number" }).notNull(),
    maxDiscount: bigint("max_discount", { mode: "number" }),
    minOrder: bigint("min_order", { mode: "number" }).notNull(),
    currency: varchar("currency", { length: 3 }).notNull(),
    paidBy: varchar("paid_by", { length: 8 }).$type<"owner" | "vendor">().notNull(),
    firstOrderOnly: boolean("first_order_only").notNull(),
    vendorIds: jsonText<number[]>("vendor_ids").notNull(),
    vendorKinds: jsonText<VendorKind[]>("vendor_kinds").notNull(),
    departmentIds: jsonText<number[]>("department_ids").notNull(),
    // 115.18 Vendors' own coupons.
    productIds: jsonText<number[]>("product_ids"),
    createdByVendorId: bigint("created_by_vendor_id", { mode: "number", unsigned: true }),
    ownerPaused: boolean("owner_paused").notNull().default(false),
    usesLimit: int("uses_limit"),
    perUserLimit: int("per_user_limit"),
    startsAt: time("starts_at"),
    endsAt: time("ends_at"),
    active: boolean("active").notNull(),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [uniqueIndex("market_coupons_app_code_unique").on(t.appId, t.code), index("market_coupons_app_idx").on(t.appId, t.active), index("market_coupons_vendor_idx").on(t.appId, t.createdByVendorId)],
);

export const marketCouponUses = mysqlTable(
  "market_coupon_uses",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    couponId: bigint("coupon_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => marketCoupons.id, { onDelete: "cascade" }),
    orderId: bigint("order_id", { mode: "number", unsigned: true }).notNull(),
    userId: bigint("user_id", { mode: "number", unsigned: true }),
    discount: bigint("discount", { mode: "number" }).notNull(),
    createdAt: time("created_at").notNull(),
  },
  (t) => [uniqueIndex("market_coupon_uses_order_unique").on(t.couponId, t.orderId), index("market_coupon_uses_user_idx").on(t.couponId, t.userId)],
);

export const marketClubPlans = mysqlTable(
  "market_club_plans",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    name: varchar("name", { length: 80 }).notNull(),
    description: varchar("description", { length: 500 }),
    period: varchar("period", { length: 8 }).$type<"month" | "year">().notNull(),
    price: bigint("price", { mode: "number" }).notNull(),
    currency: varchar("currency", { length: 3 }).notNull(),
    freeDeliveryOver: bigint("free_delivery_over", { mode: "number" }),
    deliveryDiscountPercent: int("delivery_discount_percent"),
    perks: jsonText<string[]>("perks").notNull(),
    active: boolean("active").notNull(),
    position: int("position").notNull(),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [index("market_club_plans_app_idx").on(t.appId, t.position)],
);

export const marketClubMembers = mysqlTable(
  "market_club_members",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    userId: bigint("user_id", { mode: "number", unsigned: true }).notNull(),
    planId: bigint("plan_id", { mode: "number", unsigned: true }).references(() => marketClubPlans.id, { onDelete: "set null" }),
    status: varchar("status", { length: 12 }).$type<MarketClubMember["status"]>().notNull(),
    renews: boolean("renews").notNull(),
    startedAt: time("started_at"),
    paidUntil: time("paid_until"),
    paymentRef: varchar("payment_ref", { length: 120 }),
    saved: bigint("saved", { mode: "number" }).notNull(),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [uniqueIndex("market_club_members_user_unique").on(t.appId, t.userId), index("market_club_members_status_idx").on(t.appId, t.status, t.paidUntil)],
);

export const marketApplicationForms = mysqlTable(
  "market_application_forms",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    title: varchar("title", { length: 120 }).notNull(),
    intro: varchar("intro", { length: 2000 }),
    kinds: jsonText<VendorKind[]>("kinds").notNull(),
    fields: jsonText<ApplicationField[]>("fields").notNull(),
    token: varchar("token", { length: 64 }).notNull(),
    open: boolean("open").notNull(),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [uniqueIndex("market_application_forms_token_unique").on(t.token), index("market_application_forms_app_idx").on(t.appId)],
);

export const marketApplications = mysqlTable(
  "market_applications",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    formId: bigint("form_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => marketApplicationForms.id, { onDelete: "cascade" }),
    status: varchar("status", { length: 12 }).$type<MarketApplicationStatus>().notNull(),
    businessName: varchar("business_name", { length: 120 }).notNull(),
    kind: varchar("kind", { length: 16 }).$type<VendorKind>().notNull(),
    email: varchar("email", { length: 191 }).notNull(),
    answers: jsonText<Record<string, unknown>>("answers").notNull(),
    fileAssetIds: jsonText<string[]>("file_asset_ids").notNull(),
    message: varchar("message", { length: 2000 }),
    vendorId: bigint("vendor_id", { mode: "number", unsigned: true }).references(() => restaurants.id, { onDelete: "set null" }),
    decidedBy: varchar("decided_by", { length: 191 }),
    decidedAt: time("decided_at"),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [index("market_applications_app_idx").on(t.appId, t.status, t.createdAt), index("market_applications_form_idx").on(t.formId), index("market_applications_email_idx").on(t.appId, t.email)],
);

export const vendorWebChallenges = mysqlTable(
  "vendor_web_challenges",
  {
    tokenHash: varchar("token_hash", { length: 64 }).primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    email: varchar("email", { length: 191 }).notNull(),
    codeHash: varchar("code_hash", { length: 64 }).notNull(),
    attempts: int("attempts").notNull(),
    expiresAt: time("expires_at").notNull(),
    createdAt: time("created_at").notNull(),
  },
  (t) => [index("vendor_web_challenges_expires_idx").on(t.expiresAt)],
);

export const vendorWebSessions = mysqlTable(
  "vendor_web_sessions",
  {
    idHash: varchar("id_hash", { length: 64 }).primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    vendorId: bigint("vendor_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => restaurants.id, { onDelete: "cascade" }),
    staffId: bigint("staff_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => restaurantStaff.id, { onDelete: "cascade" }),
    createdAt: time("created_at").notNull(),
    expiresAt: time("expires_at").notNull(),
    lastSeenAt: time("last_seen_at").notNull(),
  },
  (t) => [index("vendor_web_sessions_staff_idx").on(t.appId, t.staffId), index("vendor_web_sessions_expires_idx").on(t.expiresAt)],
);

export const foodOrders = mysqlTable(
  "food_orders",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    restaurantId: bigint("restaurant_id", { mode: "number", unsigned: true }).references(() => restaurants.id, { onDelete: "set null" }),
    restaurantName: varchar("restaurant_name", { length: 80 }).notNull(),
    userId: bigint("user_id", { mode: "number", unsigned: true }).references(() => hostedUsers.id, { onDelete: "set null" }),
    customerName: varchar("customer_name", { length: 120 }).notNull(),
    customerPhone: varchar("customer_phone", { length: 24 }).notNull(),
    lines: jsonText<FoodOrderLine[]>("order_lines").notNull(),
    subtotalCents: bigint("subtotal_cents", { mode: "number", unsigned: true }).notNull(),
    deliveryFeeCents: bigint("delivery_fee_cents", { mode: "number", unsigned: true }).notNull(),
    totalCents: bigint("total_cents", { mode: "number", unsigned: true }).notNull(),
    commissionCents: bigint("commission_cents", { mode: "number", unsigned: true }).notNull(),
    currency: varchar("currency", { length: 3 }).notNull().$type<CatalogCurrency>(),
    paymentMethod: varchar("payment_method", { length: 8 }).notNull().$type<"cash" | "card">(),
    paymentStatus: varchar("payment_status", { length: 16 }).notNull().$type<"unpaid" | "paid" | "refunded">(),
    orderId: bigint("order_id", { mode: "number", unsigned: true }),
    status: varchar("status", { length: 20 }).notNull().$type<FoodOrderStatus>(),
    dropoff: jsonText<ShipmentPlace>("dropoff").notNull(),
    zoneId: varchar("zone_id", { length: 32 }),
    distanceKm: double("distance_km"),
    notes: varchar("notes", { length: 300 }),
    readyAt: time("ready_at"),
    rejection: jsonText<{ reason: FoodRejection; note: string | null } | null>("rejection"),
    shipmentId: bigint("shipment_id", { mode: "number", unsigned: true }),
    rating: jsonText<FoodOrder["rating"]>("rating"),
    timeline: jsonText<FoodOrderStage[]>("timeline").notNull(),
    lang: varchar("lang", { length: 8 }),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [
    index("food_orders_app_idx").on(t.appId, t.status, t.createdAt),
    index("food_orders_user_idx").on(t.appId, t.userId, t.createdAt),
    index("food_orders_restaurant_idx").on(t.appId, t.restaurantId, t.status, t.createdAt),
  ],
);

// 105.2 Ride hailing

export const vehicleTypes = mysqlTable(
  "vehicle_types",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    name: varchar("name", { length: 60 }).notNull(),
    description: varchar("description", { length: 200 }),
    icon: varchar("icon", { length: 60 }).notNull(),
    imageAssetId: varchar("image_asset_id", { length: 36 }),
    seats: int("seats").notNull(),
    baseCents: bigint("base_cents", { mode: "number", unsigned: true }).notNull(),
    perKmCents: bigint("per_km_cents", { mode: "number", unsigned: true }).notNull(),
    perMinuteCents: bigint("per_minute_cents", { mode: "number", unsigned: true }).notNull(),
    minCents: bigint("min_cents", { mode: "number", unsigned: true }).notNull(),
    waitPerMinuteCents: bigint("wait_per_minute_cents", { mode: "number", unsigned: true }).notNull(),
    position: int("position").notNull(),
    active: boolean("active").notNull(),
    // 110.2 A sample entry (lib/samples).
    sample: boolean("sample").notNull().default(false),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [index("vehicle_types_app_idx").on(t.appId, t.position)],
);

export const rides = mysqlTable(
  "rides",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    userId: bigint("user_id", { mode: "number", unsigned: true }).references(() => hostedUsers.id, { onDelete: "set null" }),
    riderName: varchar("rider_name", { length: 120 }).notNull(),
    riderPhone: varchar("rider_phone", { length: 24 }),
    vehicleTypeId: bigint("vehicle_type_id", { mode: "number", unsigned: true }).references(() => vehicleTypes.id, { onDelete: "set null" }),
    vehicleTypeName: varchar("vehicle_type_name", { length: 60 }).notNull(),
    vehicleTypeIcon: varchar("vehicle_type_icon", { length: 60 }).notNull(),
    fares: jsonText<RideFares>("fares").notNull(),
    fareMode: varchar("fare_mode", { length: 8 }).notNull().$type<RideFareMode>(),
    pickup: jsonText<ShipmentPlace>("pickup").notNull(),
    dropoff: jsonText<ShipmentPlace>("dropoff").notNull(),
    scheduledAt: time("scheduled_at"),
    estimateKm: double("estimate_km").notNull(),
    estimateMinutes: int("estimate_minutes").notNull(),
    quotedCents: bigint("quoted_cents", { mode: "number", unsigned: true }).notNull(),
    promoCode: varchar("promo_code", { length: 40 }),
    discountCents: bigint("discount_cents", { mode: "number", unsigned: true }).notNull(),
    previousFeeCents: bigint("previous_fee_cents", { mode: "number", unsigned: true }).notNull(),
    previousFeeRideId: bigint("previous_fee_ride_id", { mode: "number", unsigned: true }),
    finalCents: bigint("final_cents", { mode: "number", unsigned: true }),
    meterKm: double("meter_km").notNull(),
    rideMinutes: int("ride_minutes"),
    waitMinutes: int("wait_minutes"),
    commissionBp: int("commission_bp"),
    commissionCents: bigint("commission_cents", { mode: "number", unsigned: true }),
    currency: varchar("currency", { length: 3 }).notNull().$type<CatalogCurrency>(),
    paymentMethod: varchar("payment_method", { length: 8 }).notNull().$type<"cash" | "card">(),
    paymentStatus: varchar("payment_status", { length: 16 }).notNull().$type<"unpaid" | "paid" | "refunded">(),
    orderId: bigint("order_id", { mode: "number", unsigned: true }),
    status: varchar("status", { length: 20 }).notNull().$type<RideStatus>(),
    pin: varchar("pin", { length: 4 }),
    notes: varchar("notes", { length: 300 }),
    driverId: bigint("driver_id", { mode: "number", unsigned: true }).references(() => couriers.id, { onDelete: "set null" }),
    driverName: varchar("driver_name", { length: 80 }),
    offeredTo: bigint("offered_to", { mode: "number", unsigned: true }),
    offerExpiresAt: time("offer_expires_at"),
    declinedBy: jsonText<number[]>("declined_by").notNull(),
    searchingSince: time("searching_since"),
    cancellation: jsonText<RideCancellation | null>("cancellation"),
    feeCarriedTo: bigint("fee_carried_to", { mode: "number", unsigned: true }),
    shareToken: varchar("share_token", { length: 40 }),
    rating: jsonText<Ride["rating"]>("rating"),
    timeline: jsonText<RideStage[]>("timeline").notNull(),
    lang: varchar("lang", { length: 8 }),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [
    index("rides_app_idx").on(t.appId, t.status, t.createdAt),
    index("rides_user_idx").on(t.appId, t.userId, t.createdAt),
    index("rides_driver_idx").on(t.appId, t.driverId, t.status),
    index("rides_offer_idx").on(t.appId, t.offeredTo),
    uniqueIndex("rides_share_unique").on(t.shareToken),
  ],
);

/** The office's settings (Config.listings), one row per app. */
export const listingSettings = mysqlTable("listing_settings", {
  appId: id("app_id")
    .primaryKey()
    .references(() => apps.id, { onDelete: "cascade" }),
  settings: jsonText<ListingSettings>("settings").notNull(),
  updatedAt: time("updated_at").notNull(),
});

export const listingFavorites = mysqlTable(
  "listing_favorites",
  {
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    userId: bigint("user_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => hostedUsers.id, { onDelete: "cascade" }),
    listingId: bigint("listing_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => listings.id, { onDelete: "cascade" }),
    createdAt: time("created_at").notNull(),
  },
  (t) => [primaryKey({ columns: [t.appId, t.userId, t.listingId] }), index("listing_favorites_user_idx").on(t.appId, t.userId, t.createdAt)],
);

/** 211 Trade-in requests sent from a store's app (Store › Trade-in). */
export const tradeInRequests = mysqlTable(
  "trade_in_requests",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    userId: bigint("user_id", { mode: "number", unsigned: true }).references(() => hostedUsers.id, { onDelete: "set null" }),
    name: varchar("name", { length: 80 }).notNull(),
    phone: varchar("phone", { length: 32 }).notNull(),
    model: varchar("model", { length: 60 }).notNull(),
    storage: varchar("storage", { length: 20 }).notNull(),
    grade: varchar("grade", { length: 10 }).notNull().$type<TradeInGrade>(),
    estimateCents: bigint("estimate_cents", { mode: "number", unsigned: true }).notNull(),
    currency: varchar("currency", { length: 3 }).notNull(),
    note: varchar("note", { length: 500 }),
    status: varchar("status", { length: 10 }).notNull().$type<TradeInStatus>(),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [index("trade_in_requests_app_idx").on(t.appId, t.createdAt)],
);

export const listingInquiries = mysqlTable(
  "listing_inquiries",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    listingId: bigint("listing_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => listings.id, { onDelete: "cascade" }),
    userId: bigint("user_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => hostedUsers.id, { onDelete: "cascade" }),
    status: varchar("status", { length: 8 }).notNull().$type<ListingInquiryStatus>(),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [
    index("listing_inquiries_app_idx").on(t.appId, t.updatedAt),
    index("listing_inquiries_user_idx").on(t.appId, t.userId, t.updatedAt),
  ],
);

export const listingInquiryMessages = mysqlTable(
  "listing_inquiry_messages",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    inquiryId: bigint("inquiry_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => listingInquiries.id, { onDelete: "cascade" }),
    from: varchar("sender", { length: 8 }).notNull().$type<"user" | "office">(),
    text: text("text").notNull(),
    readAt: time("read_at"),
    createdAt: time("created_at").notNull(),
  },
  (t) => [index("listing_inquiry_messages_inquiry_idx").on(t.inquiryId, t.createdAt)],
);

// 10.4 Pages, looks and languages

/** An app's pages, tabs, look and languages: the dashboard's draft and the published copy (AppLayoutRecord). */
export const appLayouts = mysqlTable("app_layouts", {
  appId: id("app_id")
    .primaryKey()
    .references(() => apps.id, { onDelete: "cascade" }),
  draft: jsonText<LayoutContent>("draft").notNull(),
  draftUpdatedAt: time("draft_updated_at").notNull(),
  published: jsonText<Layout>("published"),
  publishedAt: time("published_at"),
  publishedBy: varchar("published_by", { length: 191 }),
  publishCount: int("publish_count").notNull().default(0),
});

/** 82.4 An app's last publishes (AppLayoutVersion): the layout apps got at each. */
export const appLayoutVersions = mysqlTable(
  "app_layout_versions",
  {
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    number: int("number").notNull(),
    layout: jsonText<Layout>("layout").notNull(),
    publishedAt: time("published_at").notNull(),
    publishedBy: varchar("published_by", { length: 191 }),
  },
  (t) => [primaryKey({ columns: [t.appId, t.number] })],
);

// 84.3 Saved sections: blocks an account saved together, for any page of its apps.
export const savedSections = mysqlTable(
  "saved_sections",
  {
    id: id("id").primaryKey(),
    clientId: id("client_id")
      .notNull()
      .references(() => clients.id, { onDelete: "cascade" }),
    name: varchar("name", { length: 60 }).notNull(),
    blocks: jsonText<LayoutBlock[]>("blocks").notNull(),
    createdAt: time("created_at").notNull(),
    createdBy: varchar("created_by", { length: 191 }),
  },
  (t) => [index("saved_sections_client_idx").on(t.clientId, t.createdAt)],
);

// 103R An account's own Studio templates: a Studio page saved to start others from.
export const studioTemplates = mysqlTable(
  "studio_templates",
  {
    id: id("id").primaryKey(),
    clientId: id("client_id")
      .notNull()
      .references(() => clients.id, { onDelete: "cascade" }),
    name: varchar("name", { length: 60 }).notNull(),
    page: jsonText<StudioPage>("page").notNull(),
    createdAt: time("created_at").notNull(),
    createdBy: varchar("created_by", { length: 191 }),
  },
  (t) => [index("studio_templates_client_idx").on(t.clientId, t.createdAt)],
);

// 108.7 An account's own whole designs for Studio (saved from a project or imported): the design file is kept in the file store.
export const studioDesigns = mysqlTable(
  "studio_designs",
  {
    id: id("id").primaryKey(),
    clientId: id("client_id")
      .notNull()
      .references(() => clients.id, { onDelete: "cascade" }),
    name: varchar("name", { length: 80 }).notNull(),
    source: varchar("source", { length: 16 }).notNull(),
    pages: int("pages").notNull(),
    blobKey: varchar("blob_key", { length: 191 }).notNull(),
    sizeBytes: int("size_bytes").notNull(),
    createdAt: time("created_at").notNull(),
    createdBy: varchar("created_by", { length: 191 }),
  },
  (t) => [index("studio_designs_client_idx").on(t.clientId, t.createdAt)],
);

// 97.2 Own fonts: an app's uploaded fonts (their files are assets of kind "font").
export const ownFonts = mysqlTable(
  "own_fonts",
  {
    id: id("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    family: varchar("family", { length: 64 }).notNull(),
    files: jsonText<OwnFontFile[]>("files").notNull(),
    sizeBytes: int("size_bytes").notNull(),
    licenceConfirmedBy: varchar("licence_confirmed_by", { length: 191 }).notNull(),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [uniqueIndex("own_fonts_app_family_idx").on(t.appId, t.family)],
);

// 100.2 Store products: paid courses and membership plans sold through Google Play and the App Store.
export const storeProducts = mysqlTable(
  "store_products",
  {
    id: id("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    productId: varchar("product_id", { length: 100 }).notNull(),
    kind: varchar("kind", { length: 16 }).notNull().$type<StoreProductKind>(),
    courseId: int("course_id"),
    planId: varchar("plan_id", { length: 64 }),
    title: varchar("title", { length: 200 }).notNull(),
    period: varchar("period", { length: 8 }).$type<"month" | "year">(),
    courseIds: jsonText<number[]>("course_ids").notNull(),
    currency: varchar("currency", { length: 3 }).notNull(),
    sitePrice: varchar("site_price", { length: 20 }).notNull(),
    ownPrice: varchar("own_price", { length: 20 }),
    active: boolean("active").notNull(),
    google: jsonText<StoreProductSync>("google"),
    apple: jsonText<StoreProductSync>("apple"),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [uniqueIndex("store_products_app_product_idx").on(t.appId, t.productId)],
);

// 100.3 Store purchases: each checked once, with the account it gives access to.
export const storePurchases = mysqlTable(
  "store_purchases",
  {
    id: id("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    platform: varchar("platform", { length: 8 }).notNull().$type<StorePlatform>(),
    storeKey: varchar("store_key", { length: 128 }).notNull(),
    purchaseToken: text("purchase_token"),
    productId: varchar("product_id", { length: 100 }).notNull(),
    kind: varchar("kind", { length: 16 }).notNull().$type<StoreProductKind>(),
    courseId: int("course_id"),
    planId: varchar("plan_id", { length: 64 }),
    accountSource: varchar("account_source", { length: 16 }).notNull().$type<StoreAccountSource>(),
    accountId: varchar("account_id", { length: 64 }).notNull(),
    transactionId: varchar("transaction_id", { length: 128 }),
    status: varchar("status", { length: 16 }).notNull().$type<"active" | "pending" | "expired" | "revoked">(),
    expiresAt: time("expires_at"),
    acknowledged: boolean("acknowledged").notNull(),
    delivered: boolean("delivered").notNull(),
    reason: varchar("reason", { length: 16 }).$type<"refunded" | "revoked" | "expired">(),
    test: boolean("test").notNull(),
    // 100.7 Teachable and Thinkific: the courses Yallapp enrolled the person in for it.
    grantedCourseIds: jsonText<number[]>("granted_course_ids"),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [
    uniqueIndex("store_purchases_key_idx").on(t.appId, t.platform, t.storeKey),
    index("store_purchases_account_idx").on(t.appId, t.accountSource, t.accountId),
    index("store_purchases_due_idx").on(t.delivered, t.updatedAt),
  ],
);

// 100.7 What an app on its own API (or a Teachable or Thinkific school) sells in the app, as the owner listed it.
export const storeBillingItems = mysqlTable(
  "store_billing_items",
  {
    id: id("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    kind: varchar("kind", { length: 16 }).notNull().$type<StoreBillingItem["kind"]>(),
    itemId: varchar("item_id", { length: 64 }).notNull(),
    title: varchar("title", { length: 200 }).notNull(),
    price: varchar("price", { length: 20 }).notNull(),
    currency: varchar("currency", { length: 3 }).notNull(),
    period: varchar("period", { length: 8 }).$type<"month" | "year">(),
    courseIds: jsonText<number[]>("course_ids").notNull(),
    active: boolean("active").notNull(),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [uniqueIndex("store_billing_items_app_item_idx").on(t.appId, t.kind, t.itemId)],
);

// 100.6 What happened to each store purchase, for sales.
export const storePurchaseEvents = mysqlTable(
  "store_purchase_events",
  {
    id: id("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    purchaseId: id("purchase_id")
      .notNull()
      .references(() => storePurchases.id, { onDelete: "cascade" }),
    platform: varchar("platform", { length: 8 }).notNull().$type<StorePlatform>(),
    kind: varchar("kind", { length: 16 }).notNull().$type<StorePurchaseEventKind>(),
    productId: varchar("product_id", { length: 100 }).notNull(),
    amountCents: int("amount_cents"),
    currency: varchar("currency", { length: 3 }),
    test: boolean("test").notNull(),
    at: time("at").notNull(),
  },
  (t) => [index("store_purchase_events_app_idx").on(t.appId, t.at)],
);

// 100.3 Store billing tokens of people signed in on a WordPress site.
export const billingSessions = mysqlTable(
  "billing_sessions",
  {
    tokenHash: varchar("token_hash", { length: 64 }).primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    userId: int("user_id").notNull(),
    name: varchar("name", { length: 120 }).notNull(),
    email: varchar("email", { length: 191 }),
    expiresAt: time("expires_at").notNull(),
    createdAt: time("created_at").notNull(),
  },
  (t) => [index("billing_sessions_expires_idx").on(t.expiresAt)],
);

// 11.7 Admin team and audit log

/** The WEBEK team in the super admin pages, besides SUPER_ADMIN_EMAILS (always owners). */
export const adminMembers = mysqlTable("admin_members", {
  userId: id("user_id")
    .primaryKey()
    .references(() => users.id, { onDelete: "cascade" }),
  role: varchar("role", { length: 16 }).notNull().$type<AdminRole>(),
  addedBy: varchar("added_by", { length: 191 }).notNull(),
  addedAt: time("added_at").notNull(),
  updatedAt: time("updated_at").notNull(),
});

/**
 * Every change made in the admin. No foreign keys: entries outlive the
 * people and clients they name. `changes` never holds secret values.
 */
export const adminAuditLog = mysqlTable(
  "admin_audit_log",
  {
    id: autoId("id").primaryKey(),
    at: time("at").notNull(),
    actorId: id("actor_id"),
    actorEmail: varchar("actor_email", { length: 191 }).notNull(),
    action: varchar("action", { length: 64 }).notNull(),
    targetType: varchar("target_type", { length: 32 }).notNull(),
    targetId: varchar("target_id", { length: 64 }),
    clientId: id("client_id"),
    summary: varchar("summary", { length: 500 }).notNull(),
    changes: jsonText<AuditChanges>("changes"),
  },
  (t) => [
    index("admin_audit_log_at_idx").on(t.at),
    index("admin_audit_log_actor_idx").on(t.actorEmail, t.at),
    index("admin_audit_log_action_idx").on(t.action, t.at),
    index("admin_audit_log_target_idx").on(t.targetType, t.targetId),
    index("admin_audit_log_client_idx").on(t.clientId, t.at),
  ],
);


// 11.3 Website content

/** The team's edits of yallapp.com.tr's texts, one row per page or section. */
export const siteContent = mysqlTable("site_content", {
  key: varchar("content_key", { length: 64 }).primaryKey(),
  fields: jsonText<Record<string, string>>("fields").notNull(),
  updatedAt: time("updated_at").notNull(),
  updatedBy: varchar("updated_by", { length: 191 }).notNull(),
});

// 11.4 Email templates

/** The team's edits of the emails the platform sends, one row per email. */
export const emailTemplates = mysqlTable("email_templates", {
  key: varchar("template_key", { length: 64 }).primaryKey(),
  subject: varchar("subject", { length: 255 }).notNull(),
  body: text("body").notNull(),
  updatedAt: time("updated_at").notNull(),
  updatedBy: varchar("updated_by", { length: 191 }).notNull(),
});

// 11.6 Coupons

export const coupons = mysqlTable(
  "coupons",
  {
    id: id("id").primaryKey(),
    code: varchar("code", { length: 40 }).notNull(),
    note: varchar("note", { length: 200 }).notNull(),
    discount: jsonText<CouponDiscount>("discount").notNull(),
    plans: jsonText<Plan[] | null>("plans"),
    // 133 Any of the billing periods (0: lifetime or one-time).
    periods: jsonText<PeriodMonths[] | null>("periods"),
    // 133 The add-ons it applies to; null: none (coupons from before were for plans only).
    addons: jsonText<string[] | null>("addons"),
    validFrom: time("valid_from"),
    validUntil: time("valid_until"),
    maxRedemptions: int("max_redemptions"),
    maxPerClient: int("max_per_client"),
    firstPaymentOnly: boolean("first_payment_only").notNull(),
    active: boolean("active").notNull(),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
    createdBy: varchar("created_by", { length: 191 }).notNull(),
  },
  (t) => [uniqueIndex("coupons_code_unique").on(t.code)],
);

/** Coupons used on plan payments. */
export const couponRedemptions = mysqlTable(
  "coupon_redemptions",
  {
    paymentId: id("payment_id")
      .primaryKey()
      .references(() => planPayments.id, { onDelete: "cascade" }),
    couponId: id("coupon_id")
      .notNull()
      .references(() => coupons.id, { onDelete: "cascade" }),
    clientId: id("client_id")
      .notNull()
      .references(() => clients.id, { onDelete: "cascade" }),
    code: varchar("code", { length: 40 }).notNull(),
    plan: varchar("plan", { length: 16 }).notNull().$type<Plan>(),
    fullCents: bigint("full_cents", { mode: "number", unsigned: true }).notNull(),
    discountCents: bigint("discount_cents", { mode: "number", unsigned: true }).notNull(),
    currency: varchar("currency", { length: 3 }).notNull().$type<CatalogCurrency>(),
    status: varchar("status", { length: 16 }).notNull().$type<CouponRedemption["status"]>(),
    createdAt: time("created_at").notNull(),
    redeemedAt: time("redeemed_at"),
  },
  (t) => [index("coupon_redemptions_coupon_idx").on(t.couponId, t.createdAt), index("coupon_redemptions_client_idx").on(t.clientId, t.couponId)],
);

// 11.8 Announcements

export const announcements = mysqlTable(
  "announcements",
  {
    id: id("id").primaryKey(),
    title: varchar("title", { length: 120 }).notNull(),
    body: text("body").notNull(),
    audience: jsonText<AnnouncementAudience>("audience").notNull(),
    severity: varchar("severity", { length: 16 }).notNull().$type<AnnouncementSeverity>(),
    // 57 Its chip in the dashboard's bell, whether it is also a banner, and the Arabic and Turkish texts.
    kind: varchar("kind", { length: 16 }).notNull().default("announcement").$type<AnnouncementKind>(),
    showAsBanner: boolean("show_as_banner").notNull().default(true),
    titleAr: varchar("title_ar", { length: 120 }),
    bodyAr: text("body_ar"),
    titleTr: varchar("title_tr", { length: 120 }),
    bodyTr: text("body_tr"),
    linkUrl: varchar("link_url", { length: 500 }),
    linkLabel: varchar("link_label", { length: 60 }),
    startsAt: time("starts_at").notNull(),
    endsAt: time("ends_at"),
    emailedAt: time("emailed_at"),
    emailedCount: int("emailed_count").notNull().default(0),
    // 61 When it went to the owners' phones (at creation when live, else when it started).
    pushedAt: time("pushed_at"),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
    createdBy: varchar("created_by", { length: 191 }).notNull(),
  },
  (t) => [index("announcements_starts_idx").on(t.startsAt)],
);

/** Announcements a client closed on their dashboard. */
export const announcementDismissals = mysqlTable(
  "announcement_dismissals",
  {
    announcementId: id("announcement_id")
      .notNull()
      .references(() => announcements.id, { onDelete: "cascade" }),
    clientId: id("client_id")
      .notNull()
      .references(() => clients.id, { onDelete: "cascade" }),
    dismissedAt: time("dismissed_at").notNull(),
  },
  (t) => [primaryKey({ columns: [t.clientId, t.announcementId] })],
);

/**
 * 57 What each person has read in the dashboard's bell ("Notifications from
 * Yallapp"): per user, not per client, so everyone who opens a client's
 * dashboard (our team too) has their own. `item` is the bell's key of what
 * was read: `announcement:<id>`, or one of the account's own items
 * (`notice:<id>`, `build:<id>`, `payment:<id>`); an announcement's reads are
 * deleted with it. Separate from closing a banner (`announcement_dismissals`).
 */
export const updateReads = mysqlTable(
  "update_reads",
  {
    userId: id("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    item: varchar("item", { length: 64 }).notNull(),
    readAt: time("read_at").notNull(),
  },
  // The item's own index: deleting an announcement deletes its reads.
  (t) => [primaryKey({ columns: [t.userId, t.item] }), index("update_reads_item_idx").on(t.item)],
);

// 14.1 We publish for you

/**
 * An app the client asked us to publish, one row per app: their checklist,
 * the extra listing details, and the status on each store. No passwords:
 * clients invite our team email to their own store accounts.
 */
export const publishingRequests = mysqlTable(
  "publishing_requests",
  {
    appId: id("app_id")
      .primaryKey()
      .references(() => apps.id, { onDelete: "cascade" }),
    clientId: id("client_id")
      .notNull()
      .references(() => clients.id, { onDelete: "cascade" }),
    mode: varchar("mode", { length: 8 }).notNull().$type<PublishingMode>(),
    firebaseBy: varchar("firebase_by", { length: 8 }).notNull().$type<"client" | "team">(),
    checklist: jsonText<PublishingChecklist>("checklist").notNull(),
    listing: jsonText<PublishingListing>("listing").notNull(),
    androidStatus: varchar("android_status", { length: 16 }).notNull().$type<PublishingStatus>(),
    androidNote: text("android_note"),
    androidStoreUrl: varchar("android_store_url", { length: 2048 }),
    androidUpdatedAt: time("android_updated_at"),
    iosStatus: varchar("ios_status", { length: 16 }).notNull().$type<PublishingStatus>(),
    iosNote: text("ios_note"),
    iosStoreUrl: varchar("ios_store_url", { length: 2048 }),
    iosUpdatedAt: time("ios_updated_at"),
    // 35, 36 Samsung Galaxy Store and Huawei AppGallery, when the client wants the app there too.
    moreStores: jsonText<MoreStoresRow>("more_stores"),
    // 88.3 Why Google Play or the App Store turned it down, and the store's own state.
    reviews: jsonText<ReviewsRow>("reviews"),
    teamNotes: text("team_notes"),
    requestedAt: time("requested_at"),
    readyAt: time("ready_at"),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [index("publishing_requests_queue_idx").on(t.mode, t.requestedAt)],
);

/** Each status change on a store, for the history the client and the team see. */
export const publishingEvents = mysqlTable(
  "publishing_events",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    // 19 Also "mode" with the mode chosen ("managed" or "self") as the status.
    store: varchar("store", { length: 8 }).notNull().$type<PublishingStore | "mode">(),
    status: varchar("status", { length: 16 }).notNull().$type<PublishingStatus | PublishingMode>(),
    note: text("note"),
    actorEmail: varchar("actor_email", { length: 191 }).notNull(),
    at: time("at").notNull(),
  },
  (t) => [index("publishing_events_app_idx").on(t.appId, t.at)],
);

// 13 Plans, limits and owner notices: what the dashboard and emails tell an app's owner.
export const ownerNotices = mysqlTable(
  "owner_notices",
  {
    id: autoId("id").primaryKey(),
    clientId: id("client_id")
      .notNull()
      .references(() => clients.id, { onDelete: "cascade" }),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    kind: varchar("kind", { length: 32 }).notNull().$type<OwnerNoticeKind>(),
    dedupeKey: varchar("dedupe_key", { length: 100 }).notNull(),
    title: varchar("title", { length: 200 }).notNull(),
    body: text("body").notNull(),
    linkUrl: varchar("link_url", { length: 500 }),
    linkLabel: varchar("link_label", { length: 60 }),
    tone: varchar("tone", { length: 8 }).notNull().$type<"info" | "warn">(),
    createdAt: time("created_at").notNull(),
    emailedAt: time("emailed_at"),
    dismissedAt: time("dismissed_at"),
    resolvedAt: time("resolved_at"),
  },
  (t) => [uniqueIndex("owner_notices_app_key_unique").on(t.appId, t.dedupeKey), index("owner_notices_client_idx").on(t.clientId, t.createdAt)],
);

// 44 Analytics for app owners: raw usage events for 90 days (72: 40 before; never
// an IP or a search text), and daily totals for as long as the app's plan keeps
// them (72, lib/analytics/retention.ts), at most until the app is deleted.

export const analyticsEvents = mysqlTable(
  "analytics_events",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    installId: varchar("install_id", { length: 36 }).notNull(),
    type: varchar("type", { length: 16 }).notNull().$type<AnalyticsEventType>(),
    at: time("at").notNull(),
    day: varchar("day", { length: 10 }).notNull(),
    platform: varchar("platform", { length: 8 }).notNull().$type<"android" | "ios">(),
    appVersion: varchar("app_version", { length: 32 }).notNull(),
    osVersion: varchar("os_version", { length: 32 }),
    language: varchar("language", { length: 3 }),
    country: varchar("country", { length: 2 }),
    firstOpen: boolean("first_open").notNull(),
    screen: varchar("screen", { length: 40 }),
    itemKind: varchar("item_kind", { length: 16 }).$type<AnalyticsItemKind>(),
    itemId: varchar("item_id", { length: 64 }),
    title: varchar("title", { length: 120 }),
    amountCents: bigint("amount_cents", { mode: "number", unsigned: true }),
    currency: varchar("currency", { length: 3 }),
    notificationId: varchar("notification_id", { length: 64 }),
    pushType: varchar("push_type", { length: 32 }),
    // 86.2 The store of a first open, or how a link came (link, qr); a link's campaign and referrer.
    source: varchar("source", { length: 16 }).$type<InstallStore | LinkSource>(),
    campaign: varchar("campaign", { length: 40 }),
    referrer: varchar("referrer", { length: 40 }),
  },
  (t) => [index("analytics_events_app_day_idx").on(t.appId, t.day, t.installId), index("analytics_events_day_idx").on(t.day)],
);

export const analyticsDaily = mysqlTable(
  "analytics_daily",
  {
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    day: varchar("day", { length: 10 }).notNull(),
    metric: varchar("metric", { length: 16 }).notNull().$type<AnalyticsMetric>(),
    key: varchar("key", { length: 100 }).notNull(),
    label: varchar("label", { length: 120 }),
    value: bigint("value", { mode: "number" }).notNull(),
  },
  (t) => [primaryKey({ columns: [t.appId, t.day, t.metric, t.key] })],
);

// 46 Crash reports from the apps, grouped by fingerprint, and the app runs counted for the crash-free share.
export const crashIssues = mysqlTable(
  "crash_issues",
  {
    id: id("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    fingerprint: varchar("fingerprint", { length: 64 }).notNull(),
    title: varchar("title", { length: 300 }).notNull(),
    stack: text("stack").notNull(),
    library: varchar("library", { length: 60 }),
    screen: varchar("screen", { length: 80 }),
    fatal: boolean("fatal").notNull(),
    platforms: jsonText<string[]>("platforms").notNull(),
    versions: jsonText<string[]>("versions").notNull(),
    lastOs: varchar("last_os", { length: 60 }),
    count: int("count").notNull(),
    status: varchar("status", { length: 10 }).notNull().$type<CrashIssueStatus>(),
    firstSeenAt: time("first_seen_at").notNull(),
    lastSeenAt: time("last_seen_at").notNull(),
    resolvedAt: time("resolved_at"),
  },
  (t) => [uniqueIndex("crash_issues_app_fingerprint_unique").on(t.appId, t.fingerprint), index("crash_issues_last_seen_idx").on(t.lastSeenAt)],
);

export const crashSessions = mysqlTable(
  "crash_sessions",
  {
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    day: varchar("day", { length: 10 }).notNull(),
    sessions: int("sessions").notNull(),
    crashed: int("crashed").notNull(),
  },
  (t) => [primaryKey({ columns: [t.appId, t.day] })],
);

// 49 Signed notices to an app's own API (account.deleted), with their tries; kept 30 days.

export const apiWebhooks = mysqlTable(
  "api_webhooks",
  {
    id: id("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    event: varchar("event", { length: 32 }).notNull().$type<ApiWebhookEvent>(),
    subject: varchar("subject", { length: 64 }).notNull(),
    status: varchar("status", { length: 10 }).notNull().$type<ApiWebhookStatus>(),
    attempts: int("attempts").notNull(),
    nextAttemptAt: time("next_attempt_at"),
    lastAttemptAt: time("last_attempt_at"),
    lastStatus: int("last_status"),
    lastError: varchar("last_error", { length: 200 }),
    createdAt: time("created_at").notNull(),
    deliveredAt: time("delivered_at"),
    // 100.7 A purchase notice's change and claim.
    data: jsonText<ApiWebhookData>("data"),
  },
  (t) => [index("api_webhooks_due_idx").on(t.status, t.nextAttemptAt), index("api_webhooks_app_idx").on(t.appId, t.createdAt)],
);

// 47 Refunds made from the dashboard: of an order (catalog_orders) or a donation, through the provider's API or recorded.
export const paymentRefunds = mysqlTable(
  "payment_refunds",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    kind: varchar("kind", { length: 16 }).notNull().$type<RefundKind>(),
    targetId: bigint("target_id", { mode: "number", unsigned: true }).notNull(),
    amountCents: bigint("amount_cents", { mode: "number", unsigned: true }).notNull(),
    currency: varchar("currency", { length: 3 }).notNull().$type<CatalogCurrency>(),
    reason: varchar("reason", { length: 32 }).notNull(),
    note: varchar("note", { length: 300 }),
    provider: varchar("provider", { length: 16 }).notNull().$type<PaymentProviderId>(),
    method: varchar("method", { length: 8 }).notNull().$type<PaymentRefund["method"]>(),
    parts: jsonText<PaymentRefund["parts"]>("parts").notNull(),
    providerRef: varchar("provider_ref", { length: 191 }),
    commissionCents: bigint("commission_cents", { mode: "number", unsigned: true }),
    revoked: jsonText<PaymentRefund["revoked"]>("revoked").notNull(),
    byUserId: varchar("by_user_id", { length: 36 }),
    byEmail: varchar("by_email", { length: 191 }).notNull(),
    createdAt: time("created_at").notNull(),
  },
  (t) => [index("payment_refunds_target_idx").on(t.appId, t.kind, t.targetId), index("payment_refunds_app_created_idx").on(t.appId, t.createdAt)],
);

// 51 Videos and pictures hosted by Yallapp: each app's Media library and its storage packs.
export const mediaFiles = mysqlTable(
  "media_files",
  {
    id: id("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    name: varchar("name", { length: 200 }).notNull(),
    kind: varchar("kind", { length: 8 }).notNull().$type<MediaKind>(),
    contentType: varchar("content_type", { length: 100 }).notNull(),
    sizeBytes: bigint("size_bytes", { mode: "number", unsigned: true }).notNull(),
    storageKey: varchar("storage_key", { length: 300 }).notNull(),
    status: varchar("status", { length: 12 }).notNull().$type<MediaStatus>(),
    public: boolean("public").notNull().default(false),
    // 77 The Media library, or a message in the chat.
    source: varchar("source", { length: 8 }).notNull().default("library").$type<MediaSource>(),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [index("media_files_app_idx").on(t.appId, t.createdAt), index("media_files_status_idx").on(t.status, t.updatedAt)],
);

export const storagePacks = mysqlTable(
  "storage_packs",
  {
    id: id("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    clientId: id("client_id")
      .notNull()
      .references(() => clients.id, { onDelete: "cascade" }),
    offer: varchar("offer", { length: 32 }).notNull(),
    gb: int("gb").notNull(),
    activeUntil: time("active_until").notNull(),
    paymentId: id("payment_id"),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
    endedNoticeAt: time("ended_notice_at"),
  },
  (t) => [index("storage_packs_app_idx").on(t.appId, t.activeUntil), index("storage_packs_until_idx").on(t.activeUntil)],
);

/**
 * 133 The add-ons each app has (Admin › Add-ons defines them): bought by
 * card through Yallapp's plan gateway, or given by the team. A service's
 * task for the team is kept on its row.
 */
/**
 * 238 An account's standalone Yalla LMS & theme code (one per account),
 * stored like licence keys: hashed for lookup, encrypted to show its owner.
 * Bound to one WordPress site on its first activation.
 */
export const yallaCodes = mysqlTable(
  "yalla_codes",
  {
    id: id("id").primaryKey(),
    clientId: id("client_id")
      .notNull()
      .references(() => clients.id, { onDelete: "cascade" }),
    codeHash: varchar("code_hash", { length: 64 }).notNull(),
    codeEncrypted: text("code_encrypted").notNull(),
    codeLast4: varchar("code_last4", { length: 4 }).notNull(),
    siteUrl: varchar("site_url", { length: 512 }),
    siteBoundAt: time("site_bound_at"),
    // When the owner released its site, newest first (at most a few kept).
    releases: jsonText<string[]>("releases").notNull(),
    status: varchar("status", { length: 12 }).notNull().$type<YallaCodeStatus>(),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [uniqueIndex("yalla_codes_client_unique").on(t.clientId), uniqueIndex("yalla_codes_hash_unique").on(t.codeHash)],
);

/** 238 How long an account has Yalla LMS or the theme: one row per account and product. */
export const yallaEntitlements = mysqlTable(
  "yalla_entitlements",
  {
    id: id("id").primaryKey(),
    clientId: id("client_id")
      .notNull()
      .references(() => clients.id, { onDelete: "cascade" }),
    product: varchar("product", { length: 16 }).notNull().$type<YallaProduct>(),
    activeUntil: time("active_until").notNull(),
    boughtAs: varchar("bought_as", { length: 8 }).notNull().$type<"single" | "bundle">(),
    source: varchar("source", { length: 12 }).notNull().$type<YallaEntitlementSource>(),
    renew: boolean("renew").notNull(),
    lastPaymentId: id("last_payment_id"),
    grantedBy: varchar("granted_by", { length: 191 }),
    remindedFor: time("reminded_for"),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [uniqueIndex("yalla_entitlements_client_product_unique").on(t.clientId, t.product), index("yalla_entitlements_until_idx").on(t.activeUntil)],
);

/**
 * 251 The sites a code is used on, one row per product and site (a site
 * holds each product activated or checked there). Backfilled from
 * `yalla_codes.site_url` for every product, so the one site a code had
 * counts for all of them, as it did; `yalla_codes.site_url` stays the
 * first site.
 */
export const yallaCodeSites = mysqlTable(
  "yalla_code_sites",
  {
    codeId: id("code_id")
      .notNull()
      .references(() => yallaCodes.id, { onDelete: "cascade" }),
    product: varchar("product", { length: 16 }).notNull().$type<YallaProduct>(),
    siteUrl: varchar("site_url", { length: 512 }).notNull(),
    boundAt: time("bound_at").notNull(),
  },
  (t) => [primaryKey({ columns: [t.codeId, t.product, t.siteUrl] })],
);

/** 251 Downloads from Dashboard › Plugins & themes (a signed link valid 5 minutes, for one account and one file). */
export const yallaDownloads = mysqlTable(
  "yalla_downloads",
  {
    id: id("id").primaryKey(),
    clientId: id("client_id")
      .notNull()
      .references(() => clients.id, { onDelete: "cascade" }),
    userId: id("user_id"),
    product: varchar("product", { length: 16 }).notNull().$type<YallaProduct>(),
    releaseId: id("release_id").notNull(),
    version: varchar("version", { length: 32 }).notNull(),
    createdAt: time("created_at").notNull(),
  },
  (t) => [index("yalla_downloads_client_idx").on(t.clientId, t.createdAt)],
);

/** 251 The connect page's one-time grants (10 minutes), exchanged once by POST /licenses/claim. */
export const yallaGrants = mysqlTable(
  "yalla_grants",
  {
    id: id("id").primaryKey(),
    tokenHash: varchar("token_hash", { length: 64 }).notNull(),
    clientId: id("client_id")
      .notNull()
      .references(() => clients.id, { onDelete: "cascade" }),
    product: varchar("product", { length: 16 }).notNull().$type<YallaProduct>(),
    siteUrl: varchar("site_url", { length: 512 }).notNull(),
    expiresAt: time("expires_at").notNull(),
    usedAt: time("used_at"),
    createdAt: time("created_at").notNull(),
  },
  (t) => [uniqueIndex("yalla_grants_token_unique").on(t.tokenHash), index("yalla_grants_expires_idx").on(t.expiresAt)],
);

export const appAddons = mysqlTable(
  "app_addons",
  {
    id: id("id").primaryKey(),
    clientId: id("client_id")
      .notNull()
      .references(() => clients.id, { onDelete: "cascade" }),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    addonId: varchar("addon_id", { length: 40 }).notNull(),
    kind: varchar("kind", { length: 12 }).notNull().$type<AddonKind>(),
    name: varchar("name", { length: 191 }).notNull(),
    limit: varchar("limit_key", { length: 48 }).$type<AddonLimit>(),
    amount: double("amount"),
    feature: varchar("feature", { length: 32 }).$type<PlanFeature>(),
    billing: varchar("billing", { length: 12 }).notNull().$type<AddonBilling>(),
    activeUntil: time("active_until"),
    status: varchar("status", { length: 12 }).notNull().$type<AppAddonStatus>(),
    paymentId: id("payment_id"),
    grantedBy: varchar("granted_by", { length: 191 }),
    taskStatus: varchar("task_status", { length: 12 }).$type<AddonTaskStatus>(),
    taskNote: text("task_note"),
    remindedFor: time("reminded_for"),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [
    index("app_addons_app_idx").on(t.appId, t.createdAt),
    index("app_addons_client_idx").on(t.clientId, t.createdAt),
    index("app_addons_until_idx").on(t.activeUntil),
    index("app_addons_task_idx").on(t.taskStatus, t.createdAt),
  ],
);

// 58 Yallapp Business

/**
 * 58 Devices signed in to Yallapp Business (the owners' own app) with the
 * dashboard's account: one row per sign-in, deleted on sign-out. The refresh
 * token is kept only as its SHA-256 (unique, rotated on each use); access
 * tokens are signed and checked against the row on every request, so a
 * signed-out device stops at once. `session_version` is the user's when it
 * signed in: a password change signs every device out.
 */
export const ownerDevices = mysqlTable(
  "owner_devices",
  {
    id: id("id").primaryKey(),
    userId: id("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    clientId: id("client_id")
      .notNull()
      .references(() => clients.id, { onDelete: "cascade" }),
    name: varchar("name", { length: 100 }).notNull(),
    platform: varchar("platform", { length: 8 }).notNull().$type<"android" | "ios">(),
    appVersion: varchar("app_version", { length: 20 }),
    language: varchar("language", { length: 8 }),
    refreshHash: varchar("refresh_hash", { length: 64 }).notNull(),
    refreshExpiresAt: time("refresh_expires_at").notNull(),
    sessionVersion: int("session_version").notNull(),
    pushToken: varchar("push_token", { length: 512 }),
    pushProvider: varchar("push_provider", { length: 4 }).notNull().default("fcm").$type<PushProvider>(),
    pushPreferences: jsonText<OwnerPushPreferences>("push_preferences"),
    // 207 Its ringtones (lib/owner/push-sounds.ts).
    pushSounds: jsonText<OwnerPushSounds>("push_sounds"),
    // 214 Its Live Activity push tokens (lib/owner/live-activity.ts).
    liveActivity: jsonText<OwnerLiveActivity>("live_activity"),
    createdAt: time("created_at").notNull(),
    lastSeenAt: time("last_seen_at").notNull(),
  },
  (t) => [
    uniqueIndex("owner_devices_refresh_unique").on(t.refreshHash),
    index("owner_devices_user_idx").on(t.userId, t.lastSeenAt),
    index("owner_devices_push_idx").on(t.pushToken),
    index("owner_devices_expires_idx").on(t.refreshExpiresAt),
  ],
);

// 104.8.2 Yallapp Courier: its accounts, their phones and sign-in codes (lib/courier-hub)
export const courierAccounts = mysqlTable(
  "courier_accounts",
  {
    id: id("id").primaryKey(),
    phone: varchar("phone", { length: 24 }),
    email: varchar("email", { length: 191 }),
    createdAt: time("created_at").notNull(),
    lastSignInAt: time("last_sign_in_at").notNull(),
  },
  (t) => [uniqueIndex("courier_accounts_phone_unique").on(t.phone), uniqueIndex("courier_accounts_email_unique").on(t.email)],
);

export const courierDevices = mysqlTable(
  "courier_devices",
  {
    id: id("id").primaryKey(),
    accountId: id("account_id")
      .notNull()
      .references(() => courierAccounts.id, { onDelete: "cascade" }),
    deviceId: varchar("device_id", { length: 64 }).notNull(),
    platform: varchar("platform", { length: 8 }).notNull().$type<"android" | "ios">(),
    name: varchar("name", { length: 100 }).notNull(),
    appVersion: varchar("app_version", { length: 20 }).notNull(),
    refreshHash: varchar("refresh_hash", { length: 64 }).notNull(),
    refreshExpiresAt: time("refresh_expires_at").notNull(),
    pushToken: varchar("push_token", { length: 512 }),
    pushProvider: varchar("push_provider", { length: 4 }).notNull().default("fcm").$type<PushProvider>(),
    createdAt: time("created_at").notNull(),
    lastSeenAt: time("last_seen_at").notNull(),
  },
  (t) => [
    uniqueIndex("courier_devices_refresh_unique").on(t.refreshHash),
    index("courier_devices_account_idx").on(t.accountId, t.lastSeenAt),
    index("courier_devices_push_idx").on(t.pushToken),
  ],
);

export const courierChallenges = mysqlTable(
  "courier_challenges",
  {
    tokenHash: varchar("token_hash", { length: 64 }).primaryKey(),
    phone: varchar("phone", { length: 24 }),
    email: varchar("email", { length: 191 }),
    codeHash: varchar("code_hash", { length: 64 }),
    attempts: int("attempts").notNull(),
    review: boolean("review").notNull(),
    expiresAt: time("expires_at").notNull(),
    createdAt: time("created_at").notNull(),
  },
  (t) => [index("courier_challenges_expires_idx").on(t.expiresAt)],
);

// 60 Team members for clients (lib/team)

/** Who works with a client besides its owner: role, areas and apps (lib/team/permissions.ts). */
export const teamMembers = mysqlTable(
  "team_members",
  {
    clientId: id("client_id")
      .notNull()
      .references(() => clients.id, { onDelete: "cascade" }),
    userId: id("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    role: varchar("role", { length: 16 }).notNull().$type<"manager" | "staff">(),
    areas: jsonText<string[]>("areas").notNull(),
    // Null: every app of the client.
    appIds: jsonText<string[]>("app_ids"),
    addedBy: varchar("added_by", { length: 191 }).notNull(),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [primaryKey({ columns: [t.clientId, t.userId] }), index("team_members_user_idx").on(t.userId)],
);

/** Invitations to a client's team: the token's SHA-256, single use, 7 days. */
export const teamInvitations = mysqlTable(
  "team_invitations",
  {
    id: id("id").primaryKey(),
    clientId: id("client_id")
      .notNull()
      .references(() => clients.id, { onDelete: "cascade" }),
    email: varchar("email", { length: 191 }).notNull(),
    name: varchar("name", { length: 120 }).notNull(),
    role: varchar("role", { length: 16 }).notNull().$type<"manager" | "staff">(),
    areas: jsonText<string[]>("areas").notNull(),
    appIds: jsonText<string[]>("app_ids"),
    tokenHash: varchar("token_hash", { length: 64 }).notNull(),
    lang: varchar("lang", { length: 8 }).notNull(),
    invitedBy: id("invited_by").notNull(),
    expiresAt: time("expires_at").notNull(),
    acceptedAt: time("accepted_at"),
    cancelledAt: time("cancelled_at"),
    sentAt: time("sent_at").notNull(),
    createdAt: time("created_at").notNull(),
  },
  (t) => [uniqueIndex("team_invitations_token_unique").on(t.tokenHash), index("team_invitations_client_idx").on(t.clientId, t.createdAt)],
);

/** What people on a client's team did (order steps, refunds, notifications sent, the team's changes). */
export const teamActivity = mysqlTable(
  "team_activity",
  {
    id: autoId("id").primaryKey(),
    clientId: id("client_id")
      .notNull()
      .references(() => clients.id, { onDelete: "cascade" }),
    appId: id("app_id"),
    actorId: id("actor_id").references(() => users.id, { onDelete: "set null" }),
    actorName: varchar("actor_name", { length: 120 }).notNull(),
    actorEmail: varchar("actor_email", { length: 191 }).notNull(),
    action: varchar("action", { length: 48 }).notNull(),
    targetType: varchar("target_type", { length: 32 }).notNull(),
    targetId: varchar("target_id", { length: 64 }),
    summary: varchar("summary", { length: 500 }).notNull(),
    at: time("at").notNull(),
  },
  (t) => [
    index("team_activity_client_idx").on(t.clientId, t.at),
    index("team_activity_actor_idx").on(t.actorId),
    // 64 The Team page's activity of one person, newest first, and its count.
    index("team_activity_client_actor_idx").on(t.clientId, t.actorId, t.at),
  ],
);

/**
 * 61 Notifications to everyone who uses an app, sent later by the frequent
 * job (lib/hosted/scheduled-notifications.ts). A row is taken by one run
 * (`scheduled` to `sending`, a conditional update) and kept once sent.
 */
export const scheduledNotifications = mysqlTable(
  "scheduled_notifications",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    title: varchar("title", { length: 120 }).notNull(),
    body: text("body").notNull(),
    sendAt: time("send_at").notNull(),
    status: varchar("status", { length: 16 }).notNull().$type<ScheduledNotificationStatus>(),
    createdBy: varchar("created_by", { length: 36 }),
    claimedAt: time("claimed_at"),
    sentAt: time("sent_at"),
    notificationId: bigint("notification_id", { mode: "number", unsigned: true }),
    result: varchar("result", { length: 500 }),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [index("scheduled_notifications_due_idx").on(t.status, t.sendAt), index("scheduled_notifications_app_idx").on(t.appId, t.status, t.sendAt)],
);

/** 85.3 Each automatic notice sent, once per person and what it's about (an appointment, a class, a day…). */
export const autoNotices = mysqlTable(
  "auto_notices",
  {
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    kind: varchar("kind", { length: 32 }).notNull(),
    ref: varchar("ref", { length: 64 }).notNull(),
    userId: bigint("user_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => hostedUsers.id, { onDelete: "cascade" }),
    sentAt: time("sent_at").notNull(),
  },
  (t) => [primaryKey({ columns: [t.appId, t.kind, t.ref, t.userId] }), index("auto_notices_sent_idx").on(t.sentAt)],
);

/** 85.3 What's in each person's cart, as the app reports it (for "You left something in your cart"). */
export const hostedCarts = mysqlTable(
  "hosted_carts",
  {
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    userId: bigint("user_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => hostedUsers.id, { onDelete: "cascade" }),
    items: int("items").notNull(),
    updatedAt: time("updated_at").notNull(),
    remindedAt: time("reminded_at"),
  },
  (t) => [primaryKey({ columns: [t.appId, t.userId] }), index("hosted_carts_left_idx").on(t.updatedAt)],
);

/** 91.2 A person's orders on a connected platform, watched after they check out (order updates). */
export const hostedOrderWatches = mysqlTable(
  "hosted_order_watches",
  {
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    userId: bigint("user_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => hostedUsers.id, { onDelete: "cascade" }),
    orders: jsonText<Record<string, string>>("orders").notNull(),
    checkedAt: time("checked_at"),
    until: time("until_at").notNull(),
  },
  (t) => [primaryKey({ columns: [t.appId, t.userId] }), index("hosted_order_watches_due_idx").on(t.until, t.checkedAt)],
);

/** 91.4 A customer's loyalty points in a shop without a website. */
export const loyaltyBalances = mysqlTable(
  "loyalty_balances",
  {
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    userId: bigint("user_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => hostedUsers.id, { onDelete: "cascade" }),
    balance: int("balance").notNull(),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [primaryKey({ columns: [t.appId, t.userId] })],
);

/** 91.4 Each change to a customer's points, for their history. */
export const loyaltyEntries = mysqlTable(
  "loyalty_entries",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    userId: bigint("user_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => hostedUsers.id, { onDelete: "cascade" }),
    orderId: bigint("order_id", { mode: "number", unsigned: true }),
    points: int("points").notNull(),
    reason: varchar("reason", { length: 16 }).$type<LoyaltyReason>().notNull(),
    createdAt: time("created_at").notNull(),
  },
  (t) => [index("loyalty_entries_user_idx").on(t.appId, t.userId, t.id)],
);

/** 85.2 Notification campaigns: drafts, sent once (now or later) or every week. */
export const notificationCampaigns = mysqlTable(
  "notification_campaigns",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    title: varchar("title", { length: 120 }).notNull(),
    body: text("body").notNull(),
    imageUrl: varchar("image_url", { length: 500 }),
    link: varchar("link", { length: 500 }),
    audience: jsonText<NotificationAudience>("audience").notNull(),
    repeat: varchar("repeats", { length: 8 }).notNull().$type<"once" | "weekly">(),
    sendAt: time("send_at"),
    weekday: tinyint("weekday"),
    time: varchar("local_time", { length: 5 }),
    status: varchar("status", { length: 16 }).notNull().$type<NotificationCampaignStatus>(),
    claimedAt: time("claimed_at"),
    lastSentAt: time("last_sent_at"),
    result: varchar("result", { length: 500 }),
    createdBy: varchar("created_by", { length: 255 }),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [index("notification_campaigns_due_idx").on(t.status, t.sendAt), index("notification_campaigns_app_idx").on(t.appId, t.createdAt)],
);

/** 85.2 Each time a campaign went out, with how it went. */
export const campaignSends = mysqlTable(
  "campaign_sends",
  {
    id: autoId("id").primaryKey(),
    campaignId: bigint("campaign_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => notificationCampaigns.id, { onDelete: "cascade" }),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    notificationId: bigint("notification_id", { mode: "number", unsigned: true }).notNull(),
    sentAt: time("sent_at").notNull(),
    recipients: int("recipients").notNull(),
    pushed: int("pushed").notNull(),
    failed: int("failed").notNull(),
    // 85.4 A WordPress site reports its numbers once its batches are sent.
    reportedAt: time("reported_at"),
  },
  (t) => [index("campaign_sends_campaign_idx").on(t.appId, t.campaignId, t.sentAt)],
);

/**
 * 63 A gym's members checked in at the door: one row per app user and day in
 * the gym's time zone (the unique key makes two scans at once count once).
 */
export const memberCheckIns = mysqlTable(
  "member_check_ins",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    membershipId: bigint("membership_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => memberships.id, { onDelete: "cascade" }),
    userId: bigint("user_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => hostedUsers.id, { onDelete: "cascade" }),
    day: varchar("day", { length: 10 }).notNull(),
    at: time("at").notNull(),
    byName: varchar("by_name", { length: 120 }).notNull(),
  },
  // The day's list and count read (app, day); the same key makes a member count once a day.
  (t) => [uniqueIndex("member_check_ins_day_unique").on(t.appId, t.day, t.userId)],
);

/** 63 Students' reviews of courses managed in the dashboard: one per student and course. */
export const courseReviews = mysqlTable(
  "course_reviews",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    courseId: int("course_id").notNull(),
    userId: bigint("user_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => hostedUsers.id, { onDelete: "cascade" }),
    rating: int("rating").notNull(),
    text: text("text").notNull(),
    hidden: boolean("hidden").notNull().default(false),
    replyText: text("reply_text"),
    replyAt: time("reply_at"),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [uniqueIndex("course_reviews_student_unique").on(t.appId, t.courseId, t.userId), index("course_reviews_app_idx").on(t.appId, t.createdAt)],
);

/** 105.3 An academy's teachers: added by number (or email), or applied from the app. */
export const teachers = mysqlTable(
  "teachers",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    name: varchar("name", { length: 80 }).notNull(),
    phone: varchar("phone", { length: 24 }),
    email: varchar("email", { length: 191 }),
    userId: bigint("user_id", { mode: "number", unsigned: true }).references(() => hostedUsers.id, { onDelete: "set null" }),
    photoAssetId: id("photo_asset_id"),
    bio: text("bio").notNull(),
    subjects: jsonText<string[]>("subjects").notNull(),
    status: varchar("status", { length: 12 }).notNull().$type<TeacherStatus>(),
    shareBp: int("share_bp").notNull(),
    featured: boolean("featured").notNull().default(false),
    note: varchar("note", { length: 500 }),
    // 110.2 A sample entry (lib/samples).
    sample: boolean("sample").notNull().default(false),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [uniqueIndex("teachers_app_phone_unique").on(t.appId, t.phone), uniqueIndex("teachers_app_email_unique").on(t.appId, t.email)],
);

/** 105.3 Students who follow a teacher (told of the teacher's new courses). */
export const teacherFollows = mysqlTable(
  "teacher_follows",
  {
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    teacherId: bigint("teacher_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => teachers.id, { onDelete: "cascade" }),
    userId: bigint("user_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => hostedUsers.id, { onDelete: "cascade" }),
    createdAt: time("created_at").notNull(),
  },
  (t) => [primaryKey({ columns: [t.teacherId, t.userId] }), index("teacher_follows_user_idx").on(t.appId, t.userId)],
);

/** 105.3 Students' reviews of teachers: one per student and teacher. */
export const teacherReviews = mysqlTable(
  "teacher_reviews",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    teacherId: bigint("teacher_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => teachers.id, { onDelete: "cascade" }),
    userId: bigint("user_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => hostedUsers.id, { onDelete: "cascade" }),
    rating: int("rating").notNull(),
    text: text("text").notNull(),
    hidden: boolean("hidden").notNull().default(false),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [uniqueIndex("teacher_reviews_student_unique").on(t.teacherId, t.userId), index("teacher_reviews_app_idx").on(t.appId, t.createdAt)],
);

/** 63 Questions students ask in courses managed in the dashboard. */
export const courseQuestions = mysqlTable(
  "course_questions",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    courseId: int("course_id").notNull(),
    userId: bigint("user_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => hostedUsers.id, { onDelete: "cascade" }),
    text: text("text").notNull(),
    status: varchar("status", { length: 16 }).notNull().$type<CourseQuestionStatus>(),
    // 64 Hidden by the business: only its author sees it.
    hidden: boolean("hidden").notNull().default(false),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
    // 113.7 A lesson's discussion, and pinned by the teacher or the academy.
    lessonId: int("lesson_id"),
    pinned: boolean("pinned").notNull().default(false),
  },
  (t) => [
    index("course_questions_course_idx").on(t.appId, t.courseId, t.createdAt),
    index("course_questions_lesson_idx").on(t.appId, t.courseId, t.lessonId),
    index("course_questions_app_idx").on(t.appId, t.status, t.updatedAt),
    index("course_questions_hidden_idx").on(t.appId, t.hidden, t.status, t.updatedAt),
  ],
);

/** 63 Answers under a question: a student's, or the business's (`user_id` null). */
export const courseAnswers = mysqlTable(
  "course_answers",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    questionId: bigint("question_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => courseQuestions.id, { onDelete: "cascade" }),
    userId: bigint("user_id", { mode: "number", unsigned: true }).references(() => hostedUsers.id, { onDelete: "cascade" }),
    text: text("text").notNull(),
    // 64 Hidden by the business: only its author sees it.
    hidden: boolean("hidden").notNull().default(false),
    createdAt: time("created_at").notNull(),
  },
  (t) => [index("course_answers_question_idx").on(t.questionId, t.createdAt)],
);

/**
 * 66 Requests to delete a Yallapp account (Dashboard › Your account), handled
 * by Yallapp's team in Admin › Account deletion. No foreign keys: the record
 * of the request outlives the account it deleted. `open_client_id` is the
 * client while the request is open and null once it is closed, so a client
 * has at most one open request (unique; MySQL allows many nulls).
 */
export const accountDeletionRequests = mysqlTable(
  "account_deletion_requests",
  {
    id: id("id").primaryKey(),
    clientId: id("client_id").notNull(),
    userId: id("user_id").notNull(),
    openClientId: id("open_client_id"),
    email: varchar("email", { length: 191 }).notNull(),
    name: varchar("name", { length: 120 }).notNull(),
    // The dashboard language of the person who asked ("en", "ar" or "tr"): the emails to them.
    lang: varchar("lang", { length: 8 }).notNull(),
    reason: text("reason"),
    status: varchar("status", { length: 16 }).notNull().$type<"pending" | "done" | "cancelled">(),
    requestedAt: time("requested_at").notNull(),
    closedAt: time("closed_at"),
    // Who closed it: our team member's email, or the client's own when they cancelled it.
    closedBy: varchar("closed_by", { length: 191 }),
    teamNote: text("team_note"),
  },
  (t) => [
    uniqueIndex("account_deletion_requests_open_unique").on(t.openClientId),
    index("account_deletion_requests_status_idx").on(t.status, t.requestedAt),
    index("account_deletion_requests_client_idx").on(t.clientId, t.requestedAt),
  ],
);

/**
 * 316 A client's request for the Android upload key or the iPhone app's file
 * (Dashboard › Builds & downloads), answered in Admin › File requests.
 * `open_key` ("<app>:<variant>:<kind>") is set while it waits and null once
 * it is answered, so a file has at most one waiting request (unique; MySQL
 * allows many nulls).
 */
export const fileRequests = mysqlTable(
  "file_requests",
  {
    id: id("id").primaryKey(),
    clientId: id("client_id")
      .notNull()
      .references(() => clients.id, { onDelete: "cascade" }),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    variant: varchar("variant", { length: 8 }).notNull().$type<BuildVariant>(),
    kind: varchar("kind", { length: 16 }).notNull().$type<FileRequestKind>(),
    status: varchar("status", { length: 12 }).notNull().$type<FileRequestStatus>(),
    openKey: varchar("open_key", { length: 80 }),
    note: text("note"),
    askedBy: varchar("asked_by", { length: 191 }).notNull(),
    askedName: varchar("asked_name", { length: 120 }).notNull(),
    lang: varchar("lang", { length: 8 }).notNull(),
    askedAt: time("asked_at").notNull(),
    answeredAt: time("answered_at"),
    answeredBy: varchar("answered_by", { length: 191 }),
    answer: text("answer"),
    openUntil: time("open_until"),
    downloadedAt: time("downloaded_at"),
    downloads: int("downloads").notNull(),
  },
  (t) => [
    uniqueIndex("file_requests_open_unique").on(t.openKey),
    index("file_requests_status_idx").on(t.status, t.askedAt),
    index("file_requests_app_idx").on(t.appId, t.askedAt),
  ],
);

/**
 * 73 Deleted apps: the record of each deletion (no foreign keys, so it
 * outlives the app). `open_app_id` is set while it waits, so an app has one
 * waiting deletion; the daily job purges it after `purge_after`.
 */
/**
 * 132.112 Moving an app to another account, approved by the owner of the
 * account it leaves with a 6-digit code (its HMAC kept). `open_app_id` is set
 * while it waits, so an app has one waiting request.
 */
export const appMoveRequests = mysqlTable(
  "app_move_requests",
  {
    id: id("id").primaryKey(),
    // 132.115 "app", or "plan": only the app's plan moves, to `to_app_id`.
    kind: varchar("kind", { length: 8 }).notNull().default("app").$type<AppMoveKind>(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    toAppId: id("to_app_id").references(() => apps.id, { onDelete: "cascade" }),
    fromClientId: id("from_client_id")
      .notNull()
      .references(() => clients.id, { onDelete: "cascade" }),
    toClientId: id("to_client_id")
      .notNull()
      .references(() => clients.id, { onDelete: "cascade" }),
    moveData: boolean("move_data").notNull(),
    moveSubscription: boolean("move_subscription").notNull(),
    codeHash: varchar("code_hash", { length: 64 }).notNull(),
    attempts: int("attempts").notNull().default(0),
    status: varchar("status", { length: 12 }).notNull().$type<AppMoveStatus>(),
    openAppId: id("open_app_id"),
    requestedBy: id("requested_by").notNull(),
    requestedByEmail: varchar("requested_by_email", { length: 191 }).notNull(),
    requestedByName: varchar("requested_by_name", { length: 120 }).notNull(),
    createdAt: time("created_at").notNull(),
    expiresAt: time("expires_at").notNull(),
    closedAt: time("closed_at"),
    closedBy: varchar("closed_by", { length: 191 }),
    resultAppId: id("result_app_id"),
    note: varchar("note", { length: 255 }),
  },
  (t) => [
    uniqueIndex("app_move_requests_open_unique").on(t.openAppId),
    index("app_move_requests_from_idx").on(t.fromClientId, t.createdAt),
    index("app_move_requests_to_idx").on(t.toClientId, t.createdAt),
  ],
);

export const appDeletions = mysqlTable(
  "app_deletions",
  {
    id: id("id").primaryKey(),
    appId: id("app_id").notNull(),
    clientId: id("client_id").notNull(),
    openAppId: id("open_app_id"),
    appName: varchar("app_name", { length: 120 }).notNull(),
    reason: varchar("reason", { length: 16 }).notNull().$type<AppDeletion["reason"]>(),
    deletedBy: varchar("deleted_by", { length: 191 }).notNull(),
    deletedAt: time("deleted_at").notNull(),
    purgeAfter: time("purge_after").notNull(),
    status: varchar("status", { length: 16 }).notNull().$type<AppDeletionStatus>(),
    closedAt: time("closed_at"),
    closedBy: varchar("closed_by", { length: 191 }),
    pendingBuilds: jsonText<string[]>("pending_builds").notNull(),
  },
  (t) => [
    uniqueIndex("app_deletions_open_unique").on(t.openAppId),
    index("app_deletions_status_idx").on(t.status, t.purgeAfter),
    index("app_deletions_client_idx").on(t.clientId, t.deletedAt),
  ],
);

/**
 * 73 Paid plan payments kept when their account is deleted, as accounting and
 * tax laws require (no foreign keys): who paid, the payment and its coupon,
 * and the receipt as it was made, to make its PDF again.
 */
export const keptBillingRecords = mysqlTable(
  "kept_billing_records",
  {
    id: id("id").primaryKey(),
    clientId: id("client_id").notNull(),
    userId: id("user_id").notNull(),
    appId: id("app_id"),
    receiptNumber: varchar("receipt_number", { length: 16 }).notNull(),
    buyerName: varchar("buyer_name", { length: 120 }).notNull(),
    buyerEmail: varchar("buyer_email", { length: 191 }).notNull(),
    buyerWhatsapp: varchar("buyer_whatsapp", { length: 32 }).notNull(),
    buyerCountry: varchar("buyer_country", { length: 2 }),
    amountCents: bigint("amount_cents", { mode: "number", unsigned: true }).notNull(),
    currency: varchar("currency", { length: 3 }).notNull().$type<CatalogCurrency>(),
    status: varchar("status", { length: 16 }).notNull().$type<PlanPaymentStatus>(),
    paidAt: time("paid_at"),
    details: jsonText<KeptBillingRecord["details"]>("details").notNull(),
    receipt: jsonText<KeptBillingRecord["receipt"]>("receipt"),
    keptAt: time("kept_at").notNull(),
  },
  (t) => [index("kept_billing_records_client_idx").on(t.clientId, t.paidAt), index("kept_billing_records_kept_idx").on(t.keptAt)],
);

/**
 * 70 Website sessions kept on the server: the sealed cookie carries a random
 * session ID, and only its SHA-256 is stored here. Signing out deletes the
 * row, so a copy of the cookie stops working; "Sign out of all devices"
 * deletes every row of the person. Expired rows go with the daily job.
 */
export const userSessions = mysqlTable(
  "user_sessions",
  {
    idHash: varchar("id_hash", { length: 64 }).primaryKey(),
    userId: id("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    createdAt: time("created_at").notNull(),
    expiresAt: time("expires_at").notNull(),
  },
  (t) => [index("user_sessions_user_idx").on(t.userId), index("user_sessions_expires_idx").on(t.expiresAt)],
);

/**
 * 70 Two-step sign-in with an authenticator app (RFC 6238). The secret is
 * encrypted with ENCRYPTION_KEY (context `two-step:<user id>`); `enabled_at`
 * stays null until a first code confirms the setup. `last_step` is the last
 * 30-second step whose code was used: each code works once (claimed by a
 * conditional update).
 */
export const userTwoFactor = mysqlTable("user_two_factor", {
  userId: id("user_id")
    .primaryKey()
    .references(() => users.id, { onDelete: "cascade" }),
  secretEncrypted: varchar("secret_encrypted", { length: 255 }).notNull(),
  enabledAt: time("enabled_at"),
  lastStep: bigint("last_step", { mode: "number", unsigned: true }).notNull().default(0),
  createdAt: time("created_at").notNull(),
  updatedAt: time("updated_at").notNull(),
});

/** 70 One-time recovery codes for two-step sign-in, kept as SHA-256 hashes; each works once. */
export const userRecoveryCodes = mysqlTable(
  "user_recovery_codes",
  {
    userId: id("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    codeHash: varchar("code_hash", { length: 64 }).notNull(),
    usedAt: time("used_at"),
    createdAt: time("created_at").notNull(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.codeHash] })],
);

/** 77 The people using an app who chat: hosted users or WordPress users. */
export const chatMembers = mysqlTable(
  "chat_members",
  {
    id: id("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    source: varchar("source", { length: 12 }).notNull().$type<ChatMemberSource>(),
    externalId: varchar("external_id", { length: 40 }).notNull(),
    name: varchar("name", { length: 120 }).notNull(),
    imageUrl: varchar("image_url", { length: 500 }),
    blockedAt: time("blocked_at"),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [uniqueIndex("chat_members_person_unique").on(t.appId, t.source, t.externalId)],
);

/** 77 A person and the business, or a course's group. */
export const chatConversations = mysqlTable(
  "chat_conversations",
  {
    id: id("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    kind: varchar("kind", { length: 8 }).notNull().$type<ChatConversationKind>(),
    memberId: id("member_id").references(() => chatMembers.id, { onDelete: "cascade" }),
    courseKey: varchar("course_key", { length: 60 }),
    title: varchar("title", { length: 200 }),
    imageUrl: varchar("image_url", { length: 500 }),
    lastMessageId: bigint("last_message_id", { mode: "number", unsigned: true }),
    lastMessageAt: time("last_message_at"),
    businessReadId: bigint("business_read_id", { mode: "number", unsigned: true }),
    keepUntil: time("keep_until"),
    noticeFor: time("notice_for"),
    // 113.6 A school's teacher and a parent or student; closed by the administration.
    schoolTeacherId: bigint("school_teacher_id", { mode: "number", unsigned: true }).references(() => schoolPeople.id, { onDelete: "cascade" }),
    schoolPersonId: bigint("school_person_id", { mode: "number", unsigned: true }).references(() => schoolPeople.id, { onDelete: "cascade" }),
    teacherWroteAt: time("teacher_wrote_at"),
    closedAt: time("closed_at"),
    closedBy: varchar("closed_by", { length: 120 }),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [
    uniqueIndex("chat_conversations_direct_unique").on(t.appId, t.memberId),
    uniqueIndex("chat_conversations_group_unique").on(t.appId, t.courseKey),
    uniqueIndex("chat_conversations_school_unique").on(t.appId, t.schoolTeacherId, t.schoolPersonId),
    index("chat_conversations_school_person_idx").on(t.appId, t.schoolPersonId),
    index("chat_conversations_recent_idx").on(t.appId, t.lastMessageAt),
  ],
);

/** 77 Who is in a conversation, and what they read. */
export const chatParticipants = mysqlTable(
  "chat_participants",
  {
    conversationId: id("conversation_id")
      .notNull()
      .references(() => chatConversations.id, { onDelete: "cascade" }),
    memberId: id("member_id")
      .notNull()
      .references(() => chatMembers.id, { onDelete: "cascade" }),
    readId: bigint("read_id", { mode: "number", unsigned: true }),
    joinedAt: time("joined_at").notNull(),
  },
  (t) => [primaryKey({ columns: [t.conversationId, t.memberId] }), index("chat_participants_member_idx").on(t.memberId)],
);

export const chatMessages = mysqlTable(
  "chat_messages",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    conversationId: id("conversation_id")
      .notNull()
      .references(() => chatConversations.id, { onDelete: "cascade" }),
    senderKind: varchar("sender_kind", { length: 8 }).notNull().$type<ChatSenderKind>(),
    memberId: id("member_id").references(() => chatMembers.id, { onDelete: "cascade" }),
    teamUserId: id("team_user_id"),
    teamName: varchar("team_name", { length: 120 }),
    clientId: varchar("client_id", { length: 64 }),
    text: text("text"),
    mediaId: id("media_id"),
    durationSeconds: int("duration_seconds"),
    deletedAt: time("deleted_at"),
    createdAt: time("created_at").notNull(),
  },
  (t) => [
    index("chat_messages_conversation_idx").on(t.conversationId, t.id),
    uniqueIndex("chat_messages_client_unique").on(t.conversationId, t.clientId),
    index("chat_messages_created_idx").on(t.appId, t.createdAt),
    index("chat_messages_media_idx").on(t.mediaId),
  ],
);

export const chatReports = mysqlTable(
  "chat_reports",
  {
    id: id("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    messageId: bigint("message_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => chatMessages.id, { onDelete: "cascade" }),
    conversationId: id("conversation_id").notNull(),
    reporterId: id("reporter_id")
      .notNull()
      .references(() => chatMembers.id, { onDelete: "cascade" }),
    reason: varchar("reason", { length: 16 }).notNull().$type<ChatReportReason>(),
    note: varchar("note", { length: 500 }),
    status: varchar("status", { length: 8 }).notNull().$type<"open" | "closed">(),
    outcome: varchar("outcome", { length: 12 }).$type<ChatReportOutcome>(),
    closedBy: varchar("closed_by", { length: 191 }),
    createdAt: time("created_at").notNull(),
    closedAt: time("closed_at"),
  },
  (t) => [uniqueIndex("chat_reports_once_unique").on(t.messageId, t.reporterId), index("chat_reports_app_idx").on(t.appId, t.status, t.createdAt)],
);

/** 77 Members a member doesn't want to see (their own choice, in groups). */
export const chatBlocks = mysqlTable(
  "chat_blocks",
  {
    memberId: id("member_id")
      .notNull()
      .references(() => chatMembers.id, { onDelete: "cascade" }),
    blockedId: id("blocked_id")
      .notNull()
      .references(() => chatMembers.id, { onDelete: "cascade" }),
    createdAt: time("created_at").notNull(),
  },
  (t) => [primaryKey({ columns: [t.memberId, t.blockedId] })],
);

/** 77 WordPress people's chat tokens (hashes), for an hour. */
export const chatSessions = mysqlTable(
  "chat_sessions",
  {
    tokenHash: varchar("token_hash", { length: 64 }).primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    memberId: id("member_id")
      .notNull()
      .references(() => chatMembers.id, { onDelete: "cascade" }),
    expiresAt: time("expires_at").notNull(),
    createdAt: time("created_at").notNull(),
  },
  (t) => [index("chat_sessions_expiry_idx").on(t.expiresAt)],
);

/** 77 Files sent from the app: who uploaded them, and a voice message's length. */
export const chatUploads = mysqlTable(
  "chat_uploads",
  {
    mediaId: id("media_id")
      .primaryKey()
      .references(() => mediaFiles.id, { onDelete: "cascade" }),
    appId: id("app_id").notNull(),
    memberId: id("member_id")
      .notNull()
      .references(() => chatMembers.id, { onDelete: "cascade" }),
    durationSeconds: int("duration_seconds"),
    createdAt: time("created_at").notNull(),
  },
  (t) => [index("chat_uploads_member_idx").on(t.memberId)],
);


/**
 * 78 Each client's milestones (lib/milestones): one row per kind and what it
 * is about (`ref`: the app, "" for the account, the payment of a renewal).
 * No foreign key to the app: a deleted app's milestones stay, as the account's
 * history; the account's deletion takes them.
 */
export const clientMilestones = mysqlTable(
  "client_milestones",
  {
    clientId: id("client_id")
      .notNull()
      .references(() => clients.id, { onDelete: "cascade" }),
    kind: varchar("kind", { length: 24 }).notNull().$type<MilestoneKind>(),
    ref: varchar("ref", { length: 36 }).notNull(),
    appId: id("app_id"),
    at: time("at").notNull(),
    source: jsonText<SignupSource>("source"),
  },
  (t) => [primaryKey({ columns: [t.clientId, t.kind, t.ref] }), index("client_milestones_kind_at_idx").on(t.kind, t.at)],
);

/** 78.2 What the daily job saw each day (lib/admin/product-days.ts): the clients with a plan running, for Admin › Product's months. */
export const productDays = mysqlTable("product_days", {
  day: varchar("day", { length: 10 }).primaryKey(),
  snapshot: jsonText<Omit<ProductDay, "day">>("snapshot").notNull(),
  updatedAt: time("updated_at").notNull(),
});

/** 78.3 Each run of a scheduled job (lib/watch/runs.ts), kept 30 days. */
export const jobRuns = mysqlTable(
  "job_runs",
  {
    id: autoId("id").primaryKey(),
    job: varchar("job", { length: 16 }).notNull().$type<WatchedJob>(),
    startedAt: time("started_at").notNull(),
    finishedAt: time("finished_at"),
    ok: boolean("ok"),
    summary: text("summary"),
    error: varchar("error", { length: 500 }),
  },
  (t) => [index("job_runs_job_started_idx").on(t.job, t.startedAt)],
);

/** 78.3 What the team should look at (lib/watch/alerts.ts): one open alert per key. */
export const teamAlerts = mysqlTable(
  "team_alerts",
  {
    id: id("id").primaryKey(),
    kind: varchar("kind", { length: 24 }).notNull().$type<TeamAlertKind>(),
    key: varchar("key", { length: 120 }).notNull(),
    title: varchar("title", { length: 200 }).notNull(),
    detail: text("detail").notNull(),
    link: varchar("link", { length: 300 }),
    count: int("count").notNull(),
    createdAt: time("created_at").notNull(),
    lastSeenAt: time("last_seen_at").notNull(),
    resolvedAt: time("resolved_at"),
    resolvedBy: varchar("resolved_by", { length: 254 }),
    emailedAt: time("emailed_at"),
    // Null once resolved, so one open alert per key and any number of closed ones.
    openKey: varchar("open_key", { length: 120 }),
  },
  (t) => [uniqueIndex("team_alerts_open_key_unique").on(t.openKey), index("team_alerts_resolved_idx").on(t.resolvedAt, t.lastSeenAt)],
);

/** 78.4 Each app's errors, counted per source and code (lib/watch/app-errors.ts); kept 90 days after last seen. */
export const appErrors = mysqlTable(
  "app_errors",
  {
    id: id("id").primaryKey(),
    clientId: id("client_id")
      .notNull()
      .references(() => clients.id, { onDelete: "cascade" }),
    appId: id("app_id").references(() => apps.id, { onDelete: "cascade" }),
    // The app's ID, or "" for the account's: part of the unique key (a null wouldn't be).
    appKey: varchar("app_key", { length: 36 }).notNull(),
    source: varchar("source", { length: 16 }).notNull().$type<AppErrorSource>(),
    code: varchar("code", { length: 64 }).notNull(),
    message: varchar("message", { length: 500 }).notNull(),
    count: int("count").notNull(),
    firstAt: time("first_at").notNull(),
    lastAt: time("last_at").notNull(),
  },
  (t) => [uniqueIndex("app_errors_unique").on(t.clientId, t.appKey, t.source, t.code), index("app_errors_last_idx").on(t.lastAt)],
);

// 105.4 Schools

export const schoolSettings = mysqlTable("school_settings", {
  appId: id("app_id")
    .primaryKey()
    .references(() => apps.id, { onDelete: "cascade" }),
  settings: jsonText<SchoolSettings>("settings").notNull(),
  updatedAt: time("updated_at").notNull(),
});

export const schoolClasses = mysqlTable(
  "school_classes",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    name: varchar("name", { length: 80 }).notNull(),
    grade: varchar("grade", { length: 80 }),
    homeroomTeacherId: bigint("homeroom_teacher_id", { mode: "number", unsigned: true }),
    position: int("position").notNull(),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [index("school_classes_app_idx").on(t.appId, t.position)],
);

export const schoolSubjects = mysqlTable(
  "school_subjects",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    name: varchar("name", { length: 80 }).notNull(),
    createdAt: time("created_at").notNull(),
  },
  (t) => [uniqueIndex("school_subjects_app_name_unique").on(t.appId, t.name)],
);

/** Students, parents and teachers; one row per role (a teacher who is a parent is on twice). */
export const schoolPeople = mysqlTable(
  "school_people",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    role: varchar("role", { length: 10 }).notNull().$type<SchoolRole>(),
    name: varchar("name", { length: 120 }).notNull(),
    phone: varchar("phone", { length: 24 }),
    email: varchar("email", { length: 191 }),
    userId: bigint("user_id", { mode: "number", unsigned: true }).references(() => hostedUsers.id, { onDelete: "set null" }),
    classId: bigint("class_id", { mode: "number", unsigned: true }).references(() => schoolClasses.id, { onDelete: "set null" }),
    code: varchar("code", { length: 40 }),
    photoAssetId: id("photo_asset_id"),
    active: boolean("active").notNull().default(true),
    // 113.3 A teacher's or staff member's job, department (113.6 the administration's messages to it), working hours and duties.
    jobTitle: varchar("job_title", { length: 80 }),
    department: varchar("department", { length: 80 }),
    workHours: jsonText<SchoolWorkHours>("work_hours"),
    duties: varchar("duties", { length: 1000 }),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [
    uniqueIndex("school_people_role_phone_unique").on(t.appId, t.role, t.phone),
    uniqueIndex("school_people_role_email_unique").on(t.appId, t.role, t.email),
    index("school_people_class_idx").on(t.appId, t.classId),
  ],
);

export const schoolFamily = mysqlTable(
  "school_family",
  {
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    parentId: bigint("parent_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => schoolPeople.id, { onDelete: "cascade" }),
    studentId: bigint("student_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => schoolPeople.id, { onDelete: "cascade" }),
  },
  (t) => [primaryKey({ columns: [t.parentId, t.studentId] }), index("school_family_student_idx").on(t.studentId)],
);

export const schoolPeriods = mysqlTable(
  "school_periods",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    classId: bigint("class_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => schoolClasses.id, { onDelete: "cascade" }),
    subjectId: bigint("subject_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => schoolSubjects.id, { onDelete: "cascade" }),
    teacherId: bigint("teacher_id", { mode: "number", unsigned: true }).references(() => schoolPeople.id, { onDelete: "set null" }),
    weekday: tinyint("weekday").notNull(),
    startMinute: int("start_minute").notNull(),
    endMinute: int("end_minute").notNull(),
    room: varchar("room", { length: 40 }),
  },
  (t) => [index("school_periods_class_idx").on(t.classId, t.weekday), index("school_periods_teacher_idx").on(t.teacherId)],
);

export const schoolAttendance = mysqlTable(
  "school_attendance",
  {
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    classId: bigint("class_id", { mode: "number", unsigned: true }).notNull(),
    studentId: bigint("student_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => schoolPeople.id, { onDelete: "cascade" }),
    date: varchar("date", { length: 10 }).notNull(),
    status: varchar("status", { length: 8 }).notNull().$type<SchoolAttendanceStatus>(),
    note: varchar("note", { length: 300 }),
    takenBy: bigint("taken_by", { mode: "number", unsigned: true }),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [primaryKey({ columns: [t.studentId, t.date] }), index("school_attendance_class_idx").on(t.classId, t.date)],
);

export const schoolHomework = mysqlTable(
  "school_homework",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    classId: bigint("class_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => schoolClasses.id, { onDelete: "cascade" }),
    subjectId: bigint("subject_id", { mode: "number", unsigned: true }).notNull(),
    teacherId: bigint("teacher_id", { mode: "number", unsigned: true }),
    title: varchar("title", { length: 200 }).notNull(),
    text: text("text").notNull(),
    dueOn: varchar("due_on", { length: 10 }).notNull(),
    files: jsonText<SchoolFileRef[]>("files").notNull(),
    createdAt: time("created_at").notNull(),
  },
  (t) => [index("school_homework_class_idx").on(t.classId, t.dueOn), index("school_homework_teacher_idx").on(t.appId, t.teacherId)],
);

export const schoolSubmissions = mysqlTable(
  "school_submissions",
  {
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    homeworkId: bigint("homework_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => schoolHomework.id, { onDelete: "cascade" }),
    studentId: bigint("student_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => schoolPeople.id, { onDelete: "cascade" }),
    text: text("text").notNull(),
    file: jsonText<SchoolFileRef>("file"),
    submittedAt: time("submitted_at"),
    late: boolean("late").notNull().default(false),
    mark: varchar("mark", { length: 20 }),
    feedback: varchar("feedback", { length: 1000 }),
    markedAt: time("marked_at"),
  },
  (t) => [primaryKey({ columns: [t.homeworkId, t.studentId] }), index("school_submissions_student_idx").on(t.studentId)],
);

export const schoolAssessments = mysqlTable(
  "school_assessments",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    classId: bigint("class_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => schoolClasses.id, { onDelete: "cascade" }),
    subjectId: bigint("subject_id", { mode: "number", unsigned: true }).notNull(),
    teacherId: bigint("teacher_id", { mode: "number", unsigned: true }),
    kind: varchar("kind", { length: 12 }).notNull().$type<SchoolAssessmentKind>(),
    title: varchar("title", { length: 120 }).notNull(),
    date: varchar("date", { length: 10 }).notNull(),
    maxScore: double("max_score").notNull(),
    createdAt: time("created_at").notNull(),
  },
  (t) => [index("school_assessments_class_idx").on(t.classId, t.date), index("school_assessments_teacher_idx").on(t.appId, t.teacherId)],
);

export const schoolScores = mysqlTable(
  "school_scores",
  {
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    assessmentId: bigint("assessment_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => schoolAssessments.id, { onDelete: "cascade" }),
    studentId: bigint("student_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => schoolPeople.id, { onDelete: "cascade" }),
    score: double("score").notNull(),
    note: varchar("note", { length: 300 }),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [primaryKey({ columns: [t.assessmentId, t.studentId] }), index("school_scores_student_idx").on(t.studentId)],
);

export const schoolAnnouncements = mysqlTable(
  "school_announcements",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    audience: varchar("audience", { length: 8 }).notNull().$type<"school" | "class" | "student" | "staff">(),
    classId: bigint("class_id", { mode: "number", unsigned: true }),
    studentId: bigint("student_id", { mode: "number", unsigned: true }),
    title: varchar("title", { length: 120 }).notNull(),
    body: text("body").notNull(),
    teacherId: bigint("teacher_id", { mode: "number", unsigned: true }),
    // 110.2 A sample entry (lib/samples).
    sample: boolean("sample").notNull().default(false),
    createdAt: time("created_at").notNull(),
  },
  (t) => [index("school_announcements_app_idx").on(t.appId, t.createdAt)],
);

export const schoolFees = mysqlTable(
  "school_fees",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    studentId: bigint("student_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => schoolPeople.id, { onDelete: "cascade" }),
    title: varchar("title", { length: 120 }).notNull(),
    amountCents: bigint("amount_cents", { mode: "number" }).notNull(),
    dueOn: varchar("due_on", { length: 10 }),
    status: varchar("status", { length: 10 }).notNull().$type<SchoolFeeStatus>(),
    paidAt: time("paid_at"),
    paidBy: varchar("paid_by", { length: 8 }).$type<"card" | "office">(),
    orderId: bigint("order_id", { mode: "number", unsigned: true }),
    receiptCode: varchar("receipt_code", { length: 40 }),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [index("school_fees_student_idx").on(t.appId, t.studentId), uniqueIndex("school_fees_receipt_unique").on(t.receiptCode)],
);

// 113.5 The syllabus of each subject per grade, each class's progress, and the teachers' reports

export const schoolSyllabusUnits = mysqlTable(
  "school_syllabus_units",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    subjectId: bigint("subject_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => schoolSubjects.id, { onDelete: "cascade" }),
    grade: varchar("grade", { length: 80 }).notNull(),
    title: varchar("title", { length: 200 }).notNull(),
    position: int("position").notNull(),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [index("school_syllabus_units_subject_idx").on(t.appId, t.subjectId, t.grade, t.position)],
);

export const schoolSyllabusTopics = mysqlTable(
  "school_syllabus_topics",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    unitId: bigint("unit_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => schoolSyllabusUnits.id, { onDelete: "cascade" }),
    title: varchar("title", { length: 200 }).notNull(),
    startsOn: varchar("starts_on", { length: 10 }).notNull(),
    endsOn: varchar("ends_on", { length: 10 }).notNull(),
    position: int("position").notNull(),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [index("school_syllabus_topics_unit_idx").on(t.unitId, t.position)],
);

export const schoolTopicProgress = mysqlTable(
  "school_topic_progress",
  {
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    classId: bigint("class_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => schoolClasses.id, { onDelete: "cascade" }),
    topicId: bigint("topic_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => schoolSyllabusTopics.id, { onDelete: "cascade" }),
    coveredOn: varchar("covered_on", { length: 10 }).notNull(),
    note: varchar("note", { length: 500 }),
    teacherId: bigint("teacher_id", { mode: "number", unsigned: true }).references(() => schoolPeople.id, { onDelete: "set null" }),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [primaryKey({ columns: [t.classId, t.topicId] }), index("school_topic_progress_topic_idx").on(t.topicId)],
);

export const schoolReportTemplates = mysqlTable(
  "school_report_templates",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    kind: varchar("kind", { length: 8 }).notNull().$type<SchoolReportKind>(),
    name: varchar("name", { length: 120 }).notNull(),
    fields: jsonText<SchoolReportField[]>("fields").notNull(),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [index("school_report_templates_app_idx").on(t.appId, t.kind)],
);

export const schoolReports = mysqlTable(
  "school_reports",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    kind: varchar("kind", { length: 8 }).notNull().$type<SchoolReportKind>(),
    templateId: bigint("template_id", { mode: "number", unsigned: true }).references(() => schoolReportTemplates.id, { onDelete: "set null" }),
    templateName: varchar("template_name", { length: 120 }).notNull(),
    fields: jsonText<SchoolReportField[]>("fields").notNull(),
    answers: jsonText<Record<string, string | number>>("answers").notNull(),
    teacherId: bigint("teacher_id", { mode: "number", unsigned: true }).references(() => schoolPeople.id, { onDelete: "set null" }),
    teacherName: varchar("teacher_name", { length: 120 }).notNull(),
    studentId: bigint("student_id", { mode: "number", unsigned: true }).references(() => schoolPeople.id, { onDelete: "cascade" }),
    classId: bigint("class_id", { mode: "number", unsigned: true }).references(() => schoolClasses.id, { onDelete: "set null" }),
    subjectId: bigint("subject_id", { mode: "number", unsigned: true }).references(() => schoolSubjects.id, { onDelete: "set null" }),
    periodFrom: varchar("period_from", { length: 10 }),
    periodTo: varchar("period_to", { length: 10 }),
    status: varchar("status", { length: 10 }).notNull().$type<SchoolReportStatus>(),
    comments: jsonText<SchoolReportComment[]>("comments").notNull(),
    sentAt: time("sent_at"),
    readAt: time("read_at"),
    reviewedAt: time("reviewed_at"),
    sharedAt: time("shared_at"),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [
    index("school_reports_app_idx").on(t.appId, t.status, t.updatedAt),
    index("school_reports_teacher_idx").on(t.appId, t.teacherId),
    index("school_reports_student_idx").on(t.studentId),
  ],
);

// 113.2 Checking in and out at the gate: one row per person and day, with the office's corrections.
export const schoolCheckins = mysqlTable(
  "school_checkins",
  {
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    personId: bigint("person_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => schoolPeople.id, { onDelete: "cascade" }),
    role: varchar("role", { length: 10 }).notNull().$type<SchoolCheckin["role"]>(),
    date: varchar("date", { length: 10 }).notNull(),
    inAt: time("in_at"),
    inMethod: varchar("in_method", { length: 10 }).$type<SchoolCheckinMethod>(),
    outAt: time("out_at"),
    outMethod: varchar("out_method", { length: 10 }).$type<SchoolCheckinMethod>(),
    late: boolean("late").notNull().default(false),
    leftEarly: boolean("left_early").notNull().default(false),
    mark: varchar("mark", { length: 8 }).$type<"absent" | "excused">(),
    corrections: jsonText<SchoolCheckinCorrection[]>("corrections").notNull(),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [primaryKey({ columns: [t.personId, t.date] }), index("school_checkins_app_date_idx").on(t.appId, t.date)],
);

// 113.3 Teachers' and staff's leave requests.
export const schoolLeave = mysqlTable(
  "school_leave",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    personId: bigint("person_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => schoolPeople.id, { onDelete: "cascade" }),
    kind: varchar("kind", { length: 8 }).notNull().$type<SchoolLeaveKind>(),
    startsOn: varchar("starts_on", { length: 10 }).notNull(),
    endsOn: varchar("ends_on", { length: 10 }).notNull(),
    note: varchar("note", { length: 1000 }),
    file: jsonText<SchoolFileRef>("file"),
    status: varchar("status", { length: 10 }).notNull().$type<SchoolLeaveStatus>(),
    answer: varchar("answer", { length: 1000 }),
    answeredBy: varchar("answered_by", { length: 191 }),
    answeredAt: time("answered_at"),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [index("school_leave_app_idx").on(t.appId, t.status, t.startsOn), index("school_leave_person_idx").on(t.personId)],
);


// 113.10 The school bus

export const schoolBusRoutes = mysqlTable(
  "school_bus_routes",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    name: varchar("name", { length: 80 }).notNull(),
    plate: varchar("plate", { length: 20 }).notNull(),
    capacity: int("capacity").notNull(),
    driverId: bigint("driver_id", { mode: "number", unsigned: true }).references(() => schoolPeople.id, { onDelete: "set null" }),
    supervisorId: bigint("supervisor_id", { mode: "number", unsigned: true }).references(() => schoolPeople.id, { onDelete: "set null" }),
    active: boolean("active").notNull().default(true),
    position: int("position").notNull(),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [index("school_bus_routes_app_idx").on(t.appId, t.position), index("school_bus_routes_driver_idx").on(t.driverId), index("school_bus_routes_supervisor_idx").on(t.supervisorId)],
);

export const schoolBusStops = mysqlTable(
  "school_bus_stops",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    routeId: bigint("route_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => schoolBusRoutes.id, { onDelete: "cascade" }),
    name: varchar("name", { length: 80 }).notNull(),
    lat: double("lat").notNull(),
    lng: double("lng").notNull(),
    morningMinute: int("morning_minute"),
    afternoonMinute: int("afternoon_minute"),
    position: int("position").notNull(),
  },
  (t) => [index("school_bus_stops_route_idx").on(t.routeId, t.position)],
);

export const schoolBusRiders = mysqlTable(
  "school_bus_riders",
  {
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    studentId: bigint("student_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => schoolPeople.id, { onDelete: "cascade" }),
    trip: varchar("trip", { length: 10 }).notNull().$type<SchoolBusTrip>(),
    routeId: bigint("route_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => schoolBusRoutes.id, { onDelete: "cascade" }),
    stopId: bigint("stop_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => schoolBusStops.id, { onDelete: "cascade" }),
  },
  (t) => [primaryKey({ columns: [t.studentId, t.trip] }), index("school_bus_riders_route_idx").on(t.routeId), index("school_bus_riders_stop_idx").on(t.stopId)],
);

export const schoolBusRuns = mysqlTable(
  "school_bus_runs",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    routeId: bigint("route_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => schoolBusRoutes.id, { onDelete: "cascade" }),
    trip: varchar("trip", { length: 10 }).notNull().$type<SchoolBusTrip>(),
    date: varchar("date", { length: 10 }).notNull(),
    status: varchar("status", { length: 10 }).notNull().$type<SchoolBusRunStatus>(),
    startedAt: time("started_at").notNull(),
    endedAt: time("ended_at"),
    startedBy: bigint("started_by", { mode: "number", unsigned: true }),
    lat: double("lat"),
    lng: double("lng"),
    locatedAt: time("located_at"),
    passedStopIds: jsonText<number[]>("passed_stop_ids").notNull(),
    toldStopIds: jsonText<number[]>("told_stop_ids").notNull(),
  },
  (t) => [uniqueIndex("school_bus_runs_trip_unique").on(t.routeId, t.date, t.trip), index("school_bus_runs_app_idx").on(t.appId, t.status, t.startedAt)],
);

export const schoolBusMarks = mysqlTable(
  "school_bus_marks",
  {
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    runId: bigint("run_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => schoolBusRuns.id, { onDelete: "cascade" }),
    studentId: bigint("student_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => schoolPeople.id, { onDelete: "cascade" }),
    status: varchar("status", { length: 10 }).notNull().$type<SchoolBusMarkStatus>(),
    boardedAt: time("boarded_at"),
    offAt: time("off_at"),
    markedBy: bigint("marked_by", { mode: "number", unsigned: true }),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [primaryKey({ columns: [t.runId, t.studentId] }), index("school_bus_marks_student_idx").on(t.studentId)],
);

// 113.11 The library

export const schoolBooks = mysqlTable(
  "school_books",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    title: varchar("title", { length: 200 }).notNull(),
    author: varchar("author", { length: 120 }).notNull(),
    isbn: varchar("isbn", { length: 20 }),
    coverAssetId: id("cover_asset_id"),
    shelf: varchar("shelf", { length: 40 }),
    category: varchar("category", { length: 60 }),
    language: varchar("language", { length: 40 }),
    description: text("description"),
    file: jsonText<SchoolFileRef>("file"),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [index("school_books_app_idx").on(t.appId, t.title)],
);

export const schoolBookCopies = mysqlTable(
  "school_book_copies",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    bookId: bigint("book_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => schoolBooks.id, { onDelete: "cascade" }),
    code: varchar("code", { length: 40 }).notNull(),
    note: varchar("note", { length: 120 }),
    createdAt: time("created_at").notNull(),
  },
  (t) => [uniqueIndex("school_book_copies_code_unique").on(t.appId, t.code), index("school_book_copies_book_idx").on(t.bookId)],
);

export const schoolBookLoans = mysqlTable(
  "school_book_loans",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    bookId: bigint("book_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => schoolBooks.id, { onDelete: "cascade" }),
    copyId: bigint("copy_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => schoolBookCopies.id, { onDelete: "cascade" }),
    // The copy while the loan is open, so one copy is out on one loan at a time.
    openCopyId: bigint("open_copy_id", { mode: "number", unsigned: true }),
    personId: bigint("person_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => schoolPeople.id, { onDelete: "cascade" }),
    lentAt: time("lent_at").notNull(),
    dueOn: varchar("due_on", { length: 10 }).notNull(),
    returnedAt: time("returned_at"),
    dueToldOn: varchar("due_told_on", { length: 10 }),
    overdueToldOn: varchar("overdue_told_on", { length: 10 }),
  },
  (t) => [
    uniqueIndex("school_book_loans_open_unique").on(t.openCopyId),
    index("school_book_loans_person_idx").on(t.appId, t.personId),
    index("school_book_loans_book_idx").on(t.bookId),
    index("school_book_loans_due_idx").on(t.returnedAt, t.dueOn),
  ],
);

export const schoolBookHolds = mysqlTable(
  "school_book_holds",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    bookId: bigint("book_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => schoolBooks.id, { onDelete: "cascade" }),
    personId: bigint("person_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => schoolPeople.id, { onDelete: "cascade" }),
    status: varchar("status", { length: 10 }).notNull().$type<SchoolBookHoldStatus>(),
    copyId: bigint("copy_id", { mode: "number", unsigned: true }).references(() => schoolBookCopies.id, { onDelete: "set null" }),
    readyAt: time("ready_at"),
    expiresAt: time("expires_at"),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [index("school_book_holds_book_idx").on(t.bookId, t.status), index("school_book_holds_person_idx").on(t.appId, t.personId)],
);

// 113.8 The school's calendar, the exams' timetable and behaviour

export const schoolEvents = mysqlTable(
  "school_events",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    kind: varchar("kind", { length: 8 }).notNull().$type<SchoolEventKind>(),
    title: varchar("title", { length: 120 }).notNull(),
    notes: varchar("notes", { length: 1000 }),
    startsOn: varchar("starts_on", { length: 10 }).notNull(),
    endsOn: varchar("ends_on", { length: 10 }).notNull(),
    startMinute: int("start_minute"),
    endMinute: int("end_minute"),
    place: varchar("place", { length: 120 }),
    audience: varchar("audience", { length: 8 }).notNull().$type<SchoolEventAudience>(),
    grade: varchar("grade", { length: 80 }),
    classId: bigint("class_id", { mode: "number", unsigned: true }).references(() => schoolClasses.id, { onDelete: "cascade" }),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [index("school_events_app_idx").on(t.appId, t.startsOn)],
);

export const schoolExams = mysqlTable(
  "school_exams",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    classId: bigint("class_id", { mode: "number", unsigned: true }).references(() => schoolClasses.id, { onDelete: "cascade" }),
    grade: varchar("grade", { length: 80 }),
    subjectId: bigint("subject_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => schoolSubjects.id, { onDelete: "cascade" }),
    date: varchar("date", { length: 10 }).notNull(),
    startMinute: int("start_minute").notNull(),
    durationMinutes: int("duration_minutes").notNull(),
    room: varchar("room", { length: 40 }),
    notes: varchar("notes", { length: 2000 }),
    published: boolean("published").notNull().default(false),
    publishedAt: time("published_at"),
    remindedAt: time("reminded_at"),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [index("school_exams_app_idx").on(t.appId, t.date)],
);

export const schoolBehaviourCategories = mysqlTable(
  "school_behaviour_categories",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    name: varchar("name", { length: 60 }).notNull(),
    kind: varchar("kind", { length: 8 }).notNull().$type<SchoolBehaviourKind>(),
    points: int("points").notNull(),
    position: int("position").notNull(),
    active: boolean("active").notNull().default(true),
    createdAt: time("created_at").notNull(),
  },
  (t) => [index("school_behaviour_categories_app_idx").on(t.appId, t.position)],
);

export const schoolBehaviour = mysqlTable(
  "school_behaviour",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    studentId: bigint("student_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => schoolPeople.id, { onDelete: "cascade" }),
    classId: bigint("class_id", { mode: "number", unsigned: true }).references(() => schoolClasses.id, { onDelete: "set null" }),
    categoryId: bigint("category_id", { mode: "number", unsigned: true }).references(() => schoolBehaviourCategories.id, { onDelete: "set null" }),
    categoryName: varchar("category_name", { length: 60 }).notNull(),
    kind: varchar("kind", { length: 8 }).notNull().$type<SchoolBehaviourKind>(),
    points: int("points").notNull(),
    note: varchar("note", { length: 500 }),
    teacherId: bigint("teacher_id", { mode: "number", unsigned: true }),
    createdAt: time("created_at").notNull(),
  },
  (t) => [index("school_behaviour_student_idx").on(t.appId, t.studentId, t.createdAt), index("school_behaviour_class_idx").on(t.appId, t.classId)],
);

// 113.4 The parent's area: permission slips, absence excuses and pick-up.

export const schoolSlips = mysqlTable(
  "school_slips",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    title: varchar("title", { length: 120 }).notNull(),
    details: varchar("details", { length: 2000 }),
    dueOn: varchar("due_on", { length: 10 }).notNull(),
    feeNote: varchar("fee_note", { length: 200 }),
    audience: varchar("audience", { length: 8 }).notNull().$type<SchoolSlipAudience>(),
    grade: varchar("grade", { length: 80 }),
    classId: bigint("class_id", { mode: "number", unsigned: true }).references(() => schoolClasses.id, { onDelete: "cascade" }),
    remindedAt: time("reminded_at"),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [index("school_slips_app_idx").on(t.appId, t.dueOn)],
);

export const schoolSlipAnswers = mysqlTable(
  "school_slip_answers",
  {
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    slipId: bigint("slip_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => schoolSlips.id, { onDelete: "cascade" }),
    studentId: bigint("student_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => schoolPeople.id, { onDelete: "cascade" }),
    answer: varchar("answer", { length: 3 }).notNull().$type<"yes" | "no">(),
    signedName: varchar("signed_name", { length: 120 }).notNull(),
    parentId: bigint("parent_id", { mode: "number", unsigned: true }).references(() => schoolPeople.id, { onDelete: "set null" }),
    answeredAt: time("answered_at").notNull(),
  },
  (t) => [primaryKey({ columns: [t.slipId, t.studentId] }), index("school_slip_answers_student_idx").on(t.appId, t.studentId)],
);

/** 210 The custom-order requests sent from an app's forms (lib/selling/requests.ts). */
export const storeRequests = mysqlTable(
  "store_requests",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    userId: bigint("user_id", { mode: "number", unsigned: true }).references(() => hostedUsers.id, { onDelete: "set null" }),
    title: varchar("title", { length: 200 }).notNull(),
    answers: jsonText<StoreRequestAnswer[]>("answers").notNull(),
    customer: jsonText<StoreRequestCustomer>("customer").notNull(),
    status: varchar("status", { length: 12 }).notNull().$type<StoreRequestStatus>(),
    reply: varchar("reply", { length: 2000 }),
    quoteCents: bigint("quote_cents", { mode: "number", unsigned: true }),
    currency: varchar("currency", { length: 3 }).notNull(),
    lang: varchar("lang", { length: 8 }),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [index("store_requests_app_idx").on(t.appId, t.status, t.createdAt)],
);

export const schoolExcuses = mysqlTable(
  "school_excuses",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    studentId: bigint("student_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => schoolPeople.id, { onDelete: "cascade" }),
    parentId: bigint("parent_id", { mode: "number", unsigned: true }).references(() => schoolPeople.id, { onDelete: "set null" }),
    startsOn: varchar("starts_on", { length: 10 }).notNull(),
    endsOn: varchar("ends_on", { length: 10 }).notNull(),
    reason: varchar("reason", { length: 1000 }).notNull(),
    file: jsonText<SchoolFileRef>("file"),
    status: varchar("status", { length: 10 }).notNull().$type<SchoolExcuseStatus>(),
    answer: varchar("answer", { length: 1000 }),
    answeredBy: varchar("answered_by", { length: 191 }),
    answeredAt: time("answered_at"),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [index("school_excuses_app_idx").on(t.appId, t.status, t.startsOn), index("school_excuses_student_idx").on(t.studentId)],
);

export const schoolPickups = mysqlTable("school_pickups", {
  appId: id("app_id")
    .notNull()
    .references(() => apps.id, { onDelete: "cascade" }),
  studentId: bigint("student_id", { mode: "number", unsigned: true })
    .primaryKey()
    .references(() => schoolPeople.id, { onDelete: "cascade" }),
  people: jsonText<SchoolPickupPerson[]>("people").notNull(),
  updatedBy: varchar("updated_by", { length: 191 }),
  updatedAt: time("updated_at").notNull(),
});

export const schoolPickupNotes = mysqlTable(
  "school_pickup_notes",
  {
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    studentId: bigint("student_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => schoolPeople.id, { onDelete: "cascade" }),
    date: varchar("date", { length: 10 }).notNull(),
    name: varchar("name", { length: 120 }).notNull(),
    relation: varchar("relation", { length: 60 }),
    phone: varchar("phone", { length: 30 }),
    note: varchar("note", { length: 300 }),
    writtenBy: varchar("written_by", { length: 191 }),
    createdAt: time("created_at").notNull(),
  },
  (t) => [primaryKey({ columns: [t.studentId, t.date] }), index("school_pickup_notes_app_date_idx").on(t.appId, t.date)],
);

// 113.12 Salaries, recorded by hand (nothing moves money)

export const schoolSalaries = mysqlTable(
  "school_salaries",
  {
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    personId: bigint("person_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => schoolPeople.id, { onDelete: "cascade" }),
    monthlyCents: bigint("monthly_cents", { mode: "number" }).notNull(),
    currency: varchar("currency", { length: 3 }).notNull().$type<CatalogCurrency>(),
    allowances: jsonText<SchoolSalaryAllowance[]>("allowances").notNull(),
    note: varchar("note", { length: 500 }),
    updatedBy: varchar("updated_by", { length: 191 }),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [primaryKey({ columns: [t.appId, t.personId] })],
);

export const schoolPayslips = mysqlTable(
  "school_payslips",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    // No foreign key: the sheet stays when the person is removed, with their name.
    personId: bigint("person_id", { mode: "number", unsigned: true }).notNull(),
    month: varchar("month", { length: 7 }).notNull(),
    personName: varchar("person_name", { length: 120 }).notNull(),
    role: varchar("role", { length: 8 }).notNull().$type<"teacher" | "staff">(),
    jobTitle: varchar("job_title", { length: 80 }),
    department: varchar("department", { length: 80 }),
    currency: varchar("currency", { length: 3 }).notNull().$type<CatalogCurrency>(),
    baseCents: bigint("base_cents", { mode: "number" }).notNull(),
    allowances: jsonText<SchoolSalaryAllowance[]>("allowances").notNull(),
    lines: jsonText<SchoolPayslipLine[]>("sheet_lines").notNull(),
    attendance: jsonText<SchoolPayslipAttendance>("attendance"),
    netCents: bigint("net_cents", { mode: "number" }).notNull(),
    status: varchar("status", { length: 8 }).notNull().$type<SchoolPayslipStatus>(),
    payments: jsonText<SchoolPayRecord[]>("payments").notNull(),
    paidCents: bigint("paid_cents", { mode: "number" }).notNull(),
    note: varchar("note", { length: 500 }),
    finalAt: time("final_at"),
    finalBy: varchar("final_by", { length: 191 }),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [uniqueIndex("school_payslips_person_month_unique").on(t.appId, t.personId, t.month), index("school_payslips_month_idx").on(t.appId, t.month)],
);

export const schoolSalaryMonths = mysqlTable(
  "school_salary_months",
  {
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    month: varchar("month", { length: 7 }).notNull(),
    lockedAt: time("locked_at"),
    lockedBy: varchar("locked_by", { length: 191 }),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [primaryKey({ columns: [t.appId, t.month] })],
);

export const schoolSalaryAdvances = mysqlTable(
  "school_salary_advances",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    personId: bigint("person_id", { mode: "number", unsigned: true }).notNull(),
    personName: varchar("person_name", { length: 120 }).notNull(),
    currency: varchar("currency", { length: 3 }).notNull().$type<CatalogCurrency>(),
    amountCents: bigint("amount_cents", { mode: "number" }).notNull(),
    instalmentCents: bigint("instalment_cents", { mode: "number" }).notNull(),
    startsMonth: varchar("starts_month", { length: 7 }).notNull(),
    given: jsonText<SchoolPayRecord>("given").notNull(),
    repayments: jsonText<SchoolPayRecord[]>("repayments").notNull(),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [index("school_salary_advances_person_idx").on(t.appId, t.personId)],
);
// 113.9 Universities: a school in university mode

export const uniSettings = mysqlTable("uni_settings", {
  appId: id("app_id")
    .primaryKey()
    .references(() => apps.id, { onDelete: "cascade" }),
  settings: jsonText<UniSettings>("settings").notNull(),
  updatedAt: time("updated_at").notNull(),
});

export const uniFaculties = mysqlTable(
  "uni_faculties",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    name: varchar("name", { length: 120 }).notNull(),
    code: varchar("code", { length: 20 }),
    createdAt: time("created_at").notNull(),
  },
  (t) => [index("uni_faculties_app_idx").on(t.appId, t.name)],
);

export const uniDepartments = mysqlTable(
  "uni_departments",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    facultyId: bigint("faculty_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => uniFaculties.id, { onDelete: "cascade" }),
    name: varchar("name", { length: 120 }).notNull(),
    code: varchar("code", { length: 20 }),
    createdAt: time("created_at").notNull(),
  },
  (t) => [index("uni_departments_app_idx").on(t.appId, t.name), index("uni_departments_faculty_idx").on(t.facultyId)],
);

export const uniPrograms = mysqlTable(
  "uni_programs",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    departmentId: bigint("department_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => uniDepartments.id, { onDelete: "cascade" }),
    name: varchar("name", { length: 120 }).notNull(),
    code: varchar("code", { length: 20 }),
    degree: varchar("degree", { length: 40 }).notNull(),
    creditsRequired: int("credits_required").notNull(),
    years: int("years").notNull(),
    minTermCredits: int("min_term_credits").notNull(),
    maxTermCredits: int("max_term_credits").notNull(),
    plan: jsonText<UniPlanCourse[]>("plan").notNull(),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [index("uni_programs_app_idx").on(t.appId, t.name), index("uni_programs_department_idx").on(t.departmentId)],
);

export const uniCourses = mysqlTable(
  "uni_courses",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    departmentId: bigint("department_id", { mode: "number", unsigned: true }).references(() => uniDepartments.id, { onDelete: "set null" }),
    code: varchar("code", { length: 20 }).notNull(),
    title: varchar("title", { length: 160 }).notNull(),
    credits: double("credits").notNull(),
    prerequisites: jsonText<string[]>("prerequisites").notNull(),
    description: text("description").notNull(),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [uniqueIndex("uni_courses_app_code_unique").on(t.appId, t.code)],
);

export const uniTerms = mysqlTable(
  "uni_terms",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    name: varchar("name", { length: 80 }).notNull(),
    academicYear: varchar("academic_year", { length: 20 }).notNull(),
    startsOn: varchar("starts_on", { length: 10 }).notNull(),
    endsOn: varchar("ends_on", { length: 10 }).notNull(),
    registrationOpens: varchar("registration_opens", { length: 10 }).notNull(),
    registrationCloses: varchar("registration_closes", { length: 10 }).notNull(),
    dropUntil: varchar("drop_until", { length: 10 }).notNull(),
    createdAt: time("created_at").notNull(),
  },
  (t) => [index("uni_terms_app_idx").on(t.appId, t.startsOn)],
);

export const uniSections = mysqlTable(
  "uni_sections",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    termId: bigint("term_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => uniTerms.id, { onDelete: "cascade" }),
    courseId: bigint("course_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => uniCourses.id, { onDelete: "cascade" }),
    code: varchar("code", { length: 20 }).notNull(),
    lecturerId: bigint("lecturer_id", { mode: "number", unsigned: true }).references(() => schoolPeople.id, { onDelete: "set null" }),
    seats: int("seats").notNull(),
    meetings: jsonText<UniMeeting[]>("meetings").notNull(),
    resultsPublishedAt: time("results_published_at"),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [index("uni_sections_term_idx").on(t.appId, t.termId), index("uni_sections_course_idx").on(t.courseId), index("uni_sections_lecturer_idx").on(t.lecturerId)],
);

export const uniStudents = mysqlTable(
  "uni_students",
  {
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    studentId: bigint("student_id", { mode: "number", unsigned: true })
      .primaryKey()
      .references(() => schoolPeople.id, { onDelete: "cascade" }),
    programId: bigint("program_id", { mode: "number", unsigned: true }).references(() => uniPrograms.id, { onDelete: "set null" }),
    advisorId: bigint("advisor_id", { mode: "number", unsigned: true }).references(() => schoolPeople.id, { onDelete: "set null" }),
    startYear: varchar("start_year", { length: 20 }),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [index("uni_students_app_idx").on(t.appId), index("uni_students_advisor_idx").on(t.advisorId)],
);

export const uniRegistrations = mysqlTable(
  "uni_registrations",
  {
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    termId: bigint("term_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => uniTerms.id, { onDelete: "cascade" }),
    studentId: bigint("student_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => schoolPeople.id, { onDelete: "cascade" }),
    status: varchar("status", { length: 10 }).notNull().$type<UniRegistrationStatus>(),
    note: varchar("note", { length: 500 }),
    submittedAt: time("submitted_at"),
    decidedAt: time("decided_at"),
    decidedBy: bigint("decided_by", { mode: "number", unsigned: true }),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [primaryKey({ columns: [t.termId, t.studentId] }), index("uni_registrations_app_idx").on(t.appId, t.termId, t.status), index("uni_registrations_student_idx").on(t.studentId)],
);

export const uniEnrolments = mysqlTable(
  "uni_enrolments",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    termId: bigint("term_id", { mode: "number", unsigned: true }).notNull(),
    sectionId: bigint("section_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => uniSections.id, { onDelete: "cascade" }),
    courseId: bigint("course_id", { mode: "number", unsigned: true }).notNull(),
    studentId: bigint("student_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => schoolPeople.id, { onDelete: "cascade" }),
    status: varchar("status", { length: 10 }).notNull().$type<UniEnrolmentStatus>(),
    addedBy: varchar("added_by", { length: 8 }).notNull().$type<"student" | "office">(),
    addedAt: time("added_at").notNull(),
    droppedAt: time("dropped_at"),
    grade: varchar("grade", { length: 4 }),
    mark: double("mark"),
    gradedAt: time("graded_at"),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [
    uniqueIndex("uni_enrolments_section_student_unique").on(t.sectionId, t.studentId),
    index("uni_enrolments_student_idx").on(t.appId, t.studentId),
    index("uni_enrolments_term_idx").on(t.appId, t.termId),
  ],
);

export const uniAttendance = mysqlTable(
  "uni_attendance",
  {
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    sectionId: bigint("section_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => uniSections.id, { onDelete: "cascade" }),
    studentId: bigint("student_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => schoolPeople.id, { onDelete: "cascade" }),
    date: varchar("date", { length: 10 }).notNull(),
    status: varchar("status", { length: 10 }).notNull().$type<SchoolAttendanceStatus>(),
    note: varchar("note", { length: 300 }),
    takenBy: bigint("taken_by", { mode: "number", unsigned: true }),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [primaryKey({ columns: [t.sectionId, t.studentId, t.date] }), index("uni_attendance_student_idx").on(t.studentId)],
);

// 114 Email campaigns (Admin › Email campaigns)

export const mailCampaigns = mysqlTable(
  "mail_campaigns",
  {
    id: id("id").primaryKey(),
    name: varchar("name", { length: 200 }).notNull(),
    status: varchar("status", { length: 16 }).notNull().$type<MailCampaignStatus>(),
    archived: boolean("archived").notNull().default(false),
    audience: jsonText<MailAudience>("audience").notNull(),
    segmentId: id("segment_id"),
    fromName: varchar("from_name", { length: 120 }),
    replyTo: varchar("reply_to", { length: 191 }),
    contents: jsonText<MailContents>("contents").notNull(),
    defaultLang: varchar("default_lang", { length: 4 }).notNull().$type<MailLang>(),
    track: boolean("track").notNull().default(true),
    perMinute: int("per_minute").notNull().default(60),
    scheduledAt: time("scheduled_at"),
    timeZone: varchar("time_zone", { length: 64 }),
    recipients: int("recipients").notNull().default(0),
    createdBy: varchar("created_by", { length: 191 }).notNull(),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
    startedAt: time("started_at"),
    finishedAt: time("finished_at"),
  },
  (t) => [index("mail_campaigns_status_idx").on(t.status, t.scheduledAt)],
);

export const mailSegments = mysqlTable("mail_segments", {
  id: id("id").primaryKey(),
  name: varchar("name", { length: 120 }).notNull(),
  audience: jsonText<MailAudience>("audience").notNull(),
  createdAt: time("created_at").notNull(),
  updatedAt: time("updated_at").notNull(),
});

export const mailTemplates = mysqlTable("mail_templates", {
  id: id("id").primaryKey(),
  name: varchar("name", { length: 120 }).notNull(),
  category: varchar("category", { length: 40 }).notNull(),
  contents: jsonText<MailContents>("contents").notNull(),
  createdBy: varchar("created_by", { length: 191 }).notNull(),
  createdAt: time("created_at").notNull(),
  updatedAt: time("updated_at").notNull(),
});

export const mailRecipients = mysqlTable(
  "mail_recipients",
  {
    id: autoId("id").primaryKey(),
    campaignId: id("campaign_id")
      .notNull()
      .references(() => mailCampaigns.id, { onDelete: "cascade" }),
    email: varchar("email", { length: 191 }).notNull(),
    userId: id("user_id"),
    clientId: id("client_id"),
    name: varchar("name", { length: 120 }).notNull(),
    lang: varchar("lang", { length: 4 }).notNull().$type<MailLang>(),
    status: varchar("status", { length: 12 }).notNull().$type<MailRecipientStatus>(),
    attempts: int("attempts").notNull().default(0),
    error: varchar("error", { length: 300 }),
    nextAttemptAt: time("next_attempt_at"),
    claim: varchar("claim", { length: 36 }),
    leaseUntil: time("lease_until"),
    sentAt: time("sent_at"),
    team: boolean("team").notNull().default(false),
    // One of the admin's contacts (no foreign key: a deleted contact's rows and report stay).
    contactId: id("contact_id"),
  },
  (t) => [
    // A campaign never lists an address twice, so it never mails one twice.
    uniqueIndex("mail_recipients_campaign_email_unique").on(t.campaignId, t.email),
    index("mail_recipients_queue_idx").on(t.campaignId, t.status, t.id),
    index("mail_recipients_sent_idx").on(t.campaignId, t.sentAt),
    index("mail_recipients_claim_idx").on(t.claim),
  ],
);

export const mailEvents = mysqlTable(
  "mail_events",
  {
    id: autoId("id").primaryKey(),
    campaignId: id("campaign_id")
      .notNull()
      .references(() => mailCampaigns.id, { onDelete: "cascade" }),
    email: varchar("email", { length: 191 }).notNull(),
    kind: varchar("kind", { length: 12 }).notNull().$type<MailEventKind>(),
    url: varchar("url", { length: 1024 }),
    at: time("at").notNull(),
  },
  (t) => [index("mail_events_campaign_idx").on(t.campaignId, t.kind)],
);

export const mailSuppressions = mysqlTable("mail_suppressions", {
  email: varchar("email", { length: 191 }).primaryKey(),
  reason: varchar("reason", { length: 16 }).notNull().$type<MailSuppressionReason>(),
  campaignId: id("campaign_id"),
  createdAt: time("created_at").notNull(),
});

/**
 * 114 The admin's contacts: customers and leads without a Yallapp account,
 * whom campaigns can go to (lib/mailing/contacts.ts). One row per address;
 * the tags are a JSON list of lower-case words. Whether one may be mailed is
 * mail_suppressions', like any address.
 */
export const mailContacts = mysqlTable(
  "mail_contacts",
  {
    id: id("id").primaryKey(),
    email: varchar("email", { length: 191 }).notNull(),
    name: varchar("name", { length: 120 }).notNull(),
    company: varchar("company", { length: 160 }),
    lang: varchar("lang", { length: 4 }).notNull().$type<MailLang>(),
    country: varchar("country", { length: 2 }),
    tags: jsonText<string[]>("tags").notNull(),
    source: varchar("source", { length: 12 }).notNull().$type<MailContactSource>(),
    sourceNote: varchar("source_note", { length: 200 }),
    addedBy: varchar("added_by", { length: 191 }).notNull(),
    addedAt: time("added_at").notNull(),
    updatedAt: time("updated_at").notNull(),
    unsubscribedAt: time("unsubscribed_at"),
  },
  (t) => [uniqueIndex("mail_contacts_email_unique").on(t.email), index("mail_contacts_added_idx").on(t.addedAt)],
);

/** 114 Each sending run of a campaign: what it sent in how long (the report's pace, the slow-sending alert). */
export const mailRuns = mysqlTable(
  "mail_runs",
  {
    id: autoId("id").primaryKey(),
    campaignId: id("campaign_id")
      .notNull()
      .references(() => mailCampaigns.id, { onDelete: "cascade" }),
    startedAt: time("started_at").notNull(),
    finishedAt: time("finished_at").notNull(),
    sent: int("sent").notNull(),
    failed: int("failed").notNull(),
    attempted: int("attempted").notNull(),
  },
  (t) => [index("mail_runs_campaign_idx").on(t.campaignId, t.startedAt)],
);

/** The app-builder bot: the team's changes to its dictionary (lib/bot/dictionary.ts). */
export const botPhrases = mysqlTable(
  "bot_phrases",
  {
    id: id("id").primaryKey(),
    intent: varchar("intent", { length: 40 }).notNull(),
    lang: varchar("lang", { length: 12 }).notNull().$type<PhraseLang>(),
    text: varchar("text", { length: 80 }).notNull(),
    normalized: varchar("normalized", { length: 160 }).notNull(),
    kind: varchar("kind", { length: 8 }).notNull().$type<"added" | "off">(),
    createdBy: varchar("created_by", { length: 191 }).notNull(),
    createdAt: time("created_at").notNull(),
  },
  (t) => [index("bot_phrases_intent_idx").on(t.intent)],
);

/** The app-builder bot: what owners typed that it didn't understand, and the button they chose next (no one's id is kept). */
export const botUnmatched = mysqlTable(
  "bot_unmatched",
  {
    id: autoId("id").primaryKey(),
    step: varchar("step", { length: 12 }).notNull().$type<MatchedStep>(),
    text: varchar("text", { length: 200 }).notNull(),
    normalized: varchar("normalized", { length: 200 }).notNull(),
    dashLang: varchar("dash_lang", { length: 2 }).notNull().$type<"en" | "ar" | "tr">(),
    dialect: varchar("dialect", { length: 12 }).$type<ArabicTag>(),
    chosenIntent: varchar("chosen_intent", { length: 40 }),
    status: varchar("status", { length: 8 }).notNull().$type<BotUnmatchedStatus>(),
    mappedIntent: varchar("mapped_intent", { length: 40 }),
    createdAt: time("created_at").notNull(),
    resolvedAt: time("resolved_at"),
    resolvedBy: varchar("resolved_by", { length: 191 }),
  },
  (t) => [index("bot_unmatched_open_idx").on(t.status, t.step, t.normalized), index("bot_unmatched_created_idx").on(t.createdAt)],
);

/** The website's live activity card: customers the team added by hand, with their agreement (lib/live-activity). Only the last name's initial is kept. */
export const liveActivityEntries = mysqlTable(
  "live_activity_entries",
  {
    id: id("id").primaryKey(),
    firstName: varchar("first_name", { length: 40 }).notNull(),
    lastInitial: varchar("last_initial", { length: 4 }),
    plan: varchar("plan", { length: 16 }).notNull().$type<Plan>(),
    city: varchar("city", { length: 60 }),
    country: varchar("country", { length: 2 }),
    agreedAt: time("agreed_at").notNull(),
    clientId: id("client_id").references(() => clients.id, { onDelete: "set null" }),
    consent: boolean("consent").notNull(),
    hidden: boolean("hidden").notNull().default(false),
    createdBy: varchar("created_by", { length: 191 }).notNull(),
    createdAt: time("created_at").notNull(),
  },
  (t) => [index("live_activity_entries_agreed_idx").on(t.agreedAt)],
);

/** The website's live activity card: demo sign-ins, with the demo and the request's country only, kept 7 days. */
export const demoVisits = mysqlTable(
  "demo_visits",
  {
    id: autoId("id").primaryKey(),
    demo: varchar("demo", { length: 20 }).notNull().$type<DemoId>(),
    country: varchar("country", { length: 2 }),
    at: time("at").notNull(),
  },
  (t) => [index("demo_visits_at_idx").on(t.at)],
);

/** Customer reviews on the website's home page (Admin › Reviews, lib/reviews): real reviews the customers agreed to show. */
export const siteReviews = mysqlTable(
  "site_reviews",
  {
    id: id("id").primaryKey(),
    name: varchar("name", { length: 80 }).notNull(),
    role: varchar("role", { length: 80 }),
    city: varchar("city", { length: 60 }),
    appName: varchar("app_name", { length: 80 }),
    plan: varchar("plan", { length: 16 }).$type<Plan>(),
    clientId: id("client_id").references(() => clients.id, { onDelete: "set null" }),
    rating: tinyint("rating").notNull().$type<ReviewRating>(),
    lang: varchar("lang", { length: 2 }).notNull().$type<"en" | "ar" | "tr">(),
    text: text("text").notNull(),
    translations: jsonText<Partial<Record<"en" | "ar" | "tr", string>>>("translations").notNull(),
    photo: varchar("photo", { length: 64 }),
    source: varchar("source", { length: 16 }).notNull().default("direct").$type<ReviewSource>(),
    sourceUrl: varchar("source_url", { length: 500 }),
    reviewedAt: time("reviewed_at").notNull(),
    consent: boolean("consent").notNull(),
    hidden: boolean("hidden").notNull().default(false),
    position: int("position").notNull(),
    createdBy: varchar("created_by", { length: 191 }).notNull(),
    createdAt: time("created_at").notNull(),
  },
  (t) => [index("site_reviews_position_idx").on(t.position)],
);

// 125 Prime's smart alerts and VIP's account managers (Yallapp Business 1.0.2)

/** One person's smart alerts and morning brief on one app (Yallapp Business › Prime). */
export const primeAlerts = mysqlTable(
  "prime_alerts",
  {
    userId: id("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    clientId: id("client_id")
      .notNull()
      .references(() => clients.id, { onDelete: "cascade" }),
    alerts: jsonText<PrimeAlertSetting[]>("alerts").notNull(),
    briefOn: boolean("brief_on").notNull(),
    briefTime: varchar("brief_time", { length: 5 }).notNull(),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.appId] }), index("prime_alerts_app_idx").on(t.appId)],
);

/** 132 Prime given by Yallapp's team as a gift to one app (Admin › client), whatever its plan. */
export const primeGifts = mysqlTable(
  "prime_gifts",
  {
    appId: id("app_id")
      .primaryKey()
      .references(() => apps.id, { onDelete: "cascade" }),
    clientId: id("client_id")
      .notNull()
      .references(() => clients.id, { onDelete: "cascade" }),
    until: time("until"),
    note: text("note"),
    givenBy: varchar("given_by", { length: 191 }).notNull(),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [index("prime_gifts_client_idx").on(t.clientId)],
);

/** The alerts and briefs pushed, each once (an item's alert on a day, a person's brief on a day); kept a few days. */
export const primeSends = mysqlTable(
  "prime_sends",
  {
    key: varchar("send_key", { length: 191 }).primaryKey(),
    sentAt: time("sent_at").notNull(),
  },
  (t) => [index("prime_sends_at_idx").on(t.sentAt)],
);

/** A Yallapp team member's contact card (Admin › Team) and whether they are an account manager. */
export const staffProfiles = mysqlTable("staff_profiles", {
  userId: id("user_id")
    .primaryKey()
    .references(() => users.id, { onDelete: "cascade" }),
  photo: varchar("photo", { length: 64 }),
  whatsapp: varchar("whatsapp", { length: 32 }),
  phone: varchar("phone", { length: 32 }),
  hours: jsonText<StaffHours | null>("hours"),
  accountManager: boolean("account_manager").notNull().default(false),
  updatedBy: varchar("updated_by", { length: 191 }).notNull(),
  updatedAt: time("updated_at").notNull(),
});

/** Calls clients asked for with their account manager; `slot` (unique) holds the time while the call isn't cancelled. */
export const accountManagerCalls = mysqlTable(
  "account_manager_calls",
  {
    id: autoId("id").primaryKey(),
    clientId: id("client_id")
      .notNull()
      .references(() => clients.id, { onDelete: "cascade" }),
    managerId: id("manager_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    requestedBy: id("requested_by").references(() => users.id, { onDelete: "set null" }),
    requesterName: varchar("requester_name", { length: 120 }).notNull(),
    date: varchar("date", { length: 10 }).notNull(),
    time: varchar("time", { length: 5 }).notNull(),
    note: text("note"),
    status: varchar("status", { length: 16 }).notNull().$type<AccountManagerCallStatus>(),
    slot: varchar("slot", { length: 64 }),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [
    uniqueIndex("account_manager_calls_slot_unique").on(t.slot),
    index("account_manager_calls_client_idx").on(t.clientId, t.date),
    index("account_manager_calls_manager_idx").on(t.managerId, t.date),
  ],
);

// 126 Travel: hotels and flights. Each row's own fields are in `data` (JSON); the columns are what is looked up.

export const travelSettings = mysqlTable("travel_settings", {
  appId: id("app_id")
    .primaryKey()
    .references(() => apps.id, { onDelete: "cascade" }),
  settings: jsonText<TravelSettings>("settings").notNull(),
  updatedAt: time("updated_at").notNull(),
});

export const travelHotels = mysqlTable(
  "travel_hotels",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    position: int("position").notNull(),
    active: boolean("active").notNull(),
    sample: boolean("sample").notNull().default(false),
    data: jsonText<TravelHotelData>("data").notNull(),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [index("travel_hotels_app_idx").on(t.appId, t.position)],
);

export const travelRooms = mysqlTable(
  "travel_rooms",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    hotelId: bigint("hotel_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => travelHotels.id, { onDelete: "cascade" }),
    position: int("position").notNull(),
    active: boolean("active").notNull(),
    sample: boolean("sample").notNull().default(false),
    data: jsonText<TravelRoomData>("data").notNull(),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [index("travel_rooms_hotel_idx").on(t.appId, t.hotelId, t.position)],
);

export const travelFlights = mysqlTable(
  "travel_flights",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    departs: varchar("departs", { length: 16 }).notNull(),
    active: boolean("active").notNull(),
    sample: boolean("sample").notNull().default(false),
    data: jsonText<TravelFlightData>("data").notNull(),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [index("travel_flights_app_idx").on(t.appId, t.departs)],
);

export const travelBookings = mysqlTable(
  "travel_bookings",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    userId: bigint("user_id", { mode: "number", unsigned: true }).references(() => hostedUsers.id, { onDelete: "set null" }),
    reference: varchar("reference", { length: 16 }).notNull(),
    status: varchar("status", { length: 20 }).notNull().$type<TravelBookingStatus>(),
    hotelId: bigint("hotel_id", { mode: "number", unsigned: true }),
    roomId: bigint("room_id", { mode: "number", unsigned: true }),
    checkIn: varchar("check_in", { length: 10 }),
    checkOut: varchar("check_out", { length: 10 }),
    outFlightId: bigint("out_flight_id", { mode: "number", unsigned: true }),
    inFlightId: bigint("in_flight_id", { mode: "number", unsigned: true }),
    holdUntil: time("hold_until"),
    sample: boolean("sample").notNull().default(false),
    data: jsonText<TravelBookingData>("data").notNull(),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [
    uniqueIndex("travel_bookings_reference_idx").on(t.appId, t.reference),
    index("travel_bookings_user_idx").on(t.appId, t.userId, t.createdAt),
    index("travel_bookings_room_idx").on(t.appId, t.roomId, t.checkIn),
    index("travel_bookings_out_idx").on(t.appId, t.outFlightId),
    index("travel_bookings_in_idx").on(t.appId, t.inFlightId),
  ],
);

export const travelReviews = mysqlTable(
  "travel_reviews",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    hotelId: bigint("hotel_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => travelHotels.id, { onDelete: "cascade" }),
    bookingId: bigint("booking_id", { mode: "number", unsigned: true }).notNull(),
    userId: bigint("user_id", { mode: "number", unsigned: true }).references(() => hostedUsers.id, { onDelete: "set null" }),
    hidden: boolean("hidden").notNull().default(false),
    data: jsonText<TravelReviewData>("data").notNull(),
    createdAt: time("created_at").notNull(),
  },
  (t) => [uniqueIndex("travel_reviews_booking_idx").on(t.appId, t.bookingId), index("travel_reviews_hotel_idx").on(t.appId, t.hotelId, t.createdAt)],
);

export const travelSaved = mysqlTable(
  "travel_saved",
  {
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    userId: bigint("user_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => hostedUsers.id, { onDelete: "cascade" }),
    hotelId: bigint("hotel_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => travelHotels.id, { onDelete: "cascade" }),
    createdAt: time("created_at").notNull(),
  },
  (t) => [primaryKey({ columns: [t.appId, t.userId, t.hotelId] })],
);

export const travelAlerts = mysqlTable(
  "travel_alerts",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    userId: bigint("user_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => hostedUsers.id, { onDelete: "cascade" }),
    data: jsonText<TravelAlertData>("data").notNull(),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [index("travel_alerts_user_idx").on(t.appId, t.userId)],
);

// 260 The car showroom: one showroom's cars, rentals, test drives, cars offered to it and inquiries. Each row's own fields are in `data` (JSON); the columns are what is looked up.

export const showroomSettings = mysqlTable("showroom_settings", {
  appId: id("app_id")
    .primaryKey()
    .references(() => apps.id, { onDelete: "cascade" }),
  settings: jsonText<ShowroomSettings>("settings").notNull(),
  updatedAt: time("updated_at").notNull(),
});

export const showroomVehicles = mysqlTable(
  "showroom_vehicles",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    listing: varchar("listing", { length: 8 }).notNull().$type<ShowroomListing>(),
    status: varchar("status", { length: 12 }).notNull().$type<ShowroomVehicleStatus>(),
    active: boolean("active").notNull(),
    featured: boolean("featured").notNull().default(false),
    position: int("position").notNull(),
    sample: boolean("sample").notNull().default(false),
    data: jsonText<ShowroomVehicleData>("data").notNull(),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [index("showroom_vehicles_app_idx").on(t.appId, t.position)],
);

export const showroomRentals = mysqlTable(
  "showroom_rentals",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    vehicleId: bigint("vehicle_id", { mode: "number", unsigned: true }).notNull(),
    userId: bigint("user_id", { mode: "number", unsigned: true }).references(() => hostedUsers.id, { onDelete: "set null" }),
    reference: varchar("reference", { length: 16 }).notNull(),
    status: varchar("status", { length: 20 }).notNull().$type<ShowroomRentalStatus>(),
    pickupDate: varchar("pickup_date", { length: 10 }).notNull(),
    returnDate: varchar("return_date", { length: 10 }).notNull(),
    holdUntil: time("hold_until"),
    sample: boolean("sample").notNull().default(false),
    data: jsonText<ShowroomRentalData>("data").notNull(),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [
    uniqueIndex("showroom_rentals_reference_idx").on(t.appId, t.reference),
    index("showroom_rentals_vehicle_idx").on(t.appId, t.vehicleId, t.pickupDate),
    index("showroom_rentals_user_idx").on(t.appId, t.userId, t.createdAt),
  ],
);

export const showroomTestDrives = mysqlTable(
  "showroom_test_drives",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    vehicleId: bigint("vehicle_id", { mode: "number", unsigned: true }).notNull(),
    userId: bigint("user_id", { mode: "number", unsigned: true }).references(() => hostedUsers.id, { onDelete: "set null" }),
    status: varchar("status", { length: 12 }).notNull().$type<ShowroomTestDriveStatus>(),
    startsAt: time("starts_at").notNull(),
    data: jsonText<ShowroomTestDriveData>("data").notNull(),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [index("showroom_test_drives_vehicle_idx").on(t.appId, t.vehicleId, t.startsAt), index("showroom_test_drives_user_idx").on(t.appId, t.userId, t.createdAt)],
);

export const showroomSellRequests = mysqlTable(
  "showroom_sell_requests",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    userId: bigint("user_id", { mode: "number", unsigned: true }).references(() => hostedUsers.id, { onDelete: "set null" }),
    status: varchar("status", { length: 12 }).notNull().$type<ShowroomSellStatus>(),
    data: jsonText<ShowroomSellData>("data").notNull(),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [index("showroom_sell_requests_app_idx").on(t.appId, t.createdAt), index("showroom_sell_requests_user_idx").on(t.appId, t.userId)],
);

export const showroomInquiries = mysqlTable(
  "showroom_inquiries",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    vehicleId: bigint("vehicle_id", { mode: "number", unsigned: true }),
    userId: bigint("user_id", { mode: "number", unsigned: true }).references(() => hostedUsers.id, { onDelete: "set null" }),
    status: varchar("status", { length: 12 }).notNull().$type<ShowroomInquiryStatus>(),
    data: jsonText<ShowroomInquiryData>("data").notNull(),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [index("showroom_inquiries_app_idx").on(t.appId, t.createdAt), index("showroom_inquiries_user_idx").on(t.appId, t.userId)],
);

export const showroomSaved = mysqlTable(
  "showroom_saved",
  {
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    userId: bigint("user_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => hostedUsers.id, { onDelete: "cascade" }),
    vehicleId: bigint("vehicle_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => showroomVehicles.id, { onDelete: "cascade" }),
    createdAt: time("created_at").notNull(),
  },
  (t) => [primaryKey({ columns: [t.appId, t.userId, t.vehicleId] })],
);

// 106 Studio Market: designers, their templates (snapshots of a Studio project's design), the team's reviews,
// buyers' licences and the templates on their apps (the design each app had before kept in the file store).
export const studioMarketDesigners = mysqlTable(
  "studio_market_designers",
  {
    id: id("id").primaryKey(),
    clientId: id("client_id")
      .notNull()
      .references(() => clients.id, { onDelete: "cascade" }),
    name: varchar("name", { length: 60 }).notNull(),
    slug: varchar("slug", { length: 60 }).notNull(),
    country: varchar("country", { length: 2 }).notNull(),
    bio: varchar("bio", { length: 400 }),
    status: varchar("status", { length: 16 }).notNull(),
    termsAcceptedAt: time("terms_accepted_at").notNull(),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
    // 106.14 The designer's public page: their photo, the team's first look at it and the line about them,
    // what they show (their country, their links) and the team's lock.
    photoAssetId: id("photo_asset_id"),
    profileReview: varchar("profile_review", { length: 16 }).$type<DesignerProfileReview>().notNull().default("none"),
    profileNote: varchar("profile_note", { length: 1000 }),
    profileReviewedAt: time("profile_reviewed_at"),
    showCountry: boolean("show_country").notNull().default(false),
    links: jsonText<string[]>("links").notNull().default(sql`('[]')`),
    showLinks: boolean("show_links").notNull().default(false),
    pageLockedAt: time("page_locked_at"),
    pageLockedReason: varchar("page_locked_reason", { length: 400 }),
  },
  (t) => [uniqueIndex("studio_market_designers_client_idx").on(t.clientId), uniqueIndex("studio_market_designers_slug_idx").on(t.slug), index("studio_market_designers_review_idx").on(t.profileReview, t.updatedAt)],
);

export const studioMarketTemplates = mysqlTable(
  "studio_market_templates",
  {
    id: id("id").primaryKey(),
    designerId: id("designer_id").notNull(),
    clientId: id("client_id").notNull(),
    sourceAppId: id("source_app_id").references(() => apps.id, { onDelete: "set null" }),
    slug: varchar("slug", { length: 80 }).notNull(),
    status: varchar("status", { length: 24 }).notNull(),
    texts: jsonText<MarketTemplate["texts"]>("texts").notNull(),
    kinds: jsonText<string[]>("kinds").notNull(),
    tags: jsonText<string[]>("tags").notNull(),
    free: boolean("free").notNull().default(true),
    plans: jsonText<MarketPlanPrice[]>("plans").notNull(),
    afterEnd: varchar("after_end", { length: 8 }).notNull(),
    screens: jsonText<string[]>("screens").notNull(),
    rightsConfirmedAt: time("rights_confirmed_at"),
    noteToTeam: varchar("note_to_team", { length: 1000 }),
    currentVersionId: id("current_version_id"),
    reviewVersionId: id("review_version_id"),
    submittedAt: time("submitted_at"),
    publishedAt: time("published_at"),
    views: int("views").notNull().default(0),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [
    // Named here: drizzle's own name for it is longer than MariaDB's 64 characters.
    foreignKey({ name: "studio_market_templates_designer_fk", columns: [t.designerId], foreignColumns: [studioMarketDesigners.id] }).onDelete("cascade"),
    uniqueIndex("studio_market_templates_slug_idx").on(t.slug),
    index("studio_market_templates_designer_idx").on(t.designerId, t.updatedAt),
    index("studio_market_templates_status_idx").on(t.status, t.submittedAt),
  ],
);

/**
 * 106.14 A buyer's rating of a template they got: once per template and
 * account (the unique key), changed in place; the designer's one answer;
 * hidden by the team when abusive. It goes with the buyer's account, the
 * template and the designer.
 */
export const studioMarketRatings = mysqlTable(
  "studio_market_ratings",
  {
    id: id("id").primaryKey(),
    templateId: id("template_id").notNull(),
    designerId: id("designer_id").notNull(),
    clientId: id("client_id").notNull(),
    stars: int("stars").notNull(),
    comment: varchar("comment", { length: 1000 }),
    authorName: varchar("author_name", { length: 80 }).notNull(),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
    reply: varchar("reply", { length: 1000 }),
    repliedAt: time("replied_at"),
    hiddenAt: time("hidden_at"),
    hiddenBy: varchar("hidden_by", { length: 191 }),
    hiddenReason: varchar("hidden_reason", { length: 400 }),
  },
  (t) => [
    foreignKey({ name: "studio_market_ratings_template_fk", columns: [t.templateId], foreignColumns: [studioMarketTemplates.id] }).onDelete("cascade"),
    foreignKey({ name: "studio_market_ratings_designer_fk", columns: [t.designerId], foreignColumns: [studioMarketDesigners.id] }).onDelete("cascade"),
    foreignKey({ name: "studio_market_ratings_client_fk", columns: [t.clientId], foreignColumns: [clients.id] }).onDelete("cascade"),
    uniqueIndex("studio_market_ratings_once_idx").on(t.templateId, t.clientId),
    index("studio_market_ratings_designer_idx").on(t.designerId, t.createdAt),
    index("studio_market_ratings_template_idx").on(t.templateId, t.createdAt),
  ],
);

export const studioMarketVersions = mysqlTable(
  "studio_market_versions",
  {
    id: id("id").primaryKey(),
    templateId: id("template_id").notNull(),
    number: int("number").notNull(),
    blobKey: varchar("blob_key", { length: 191 }).notNull(),
    sizeBytes: int("size_bytes").notNull(),
    pages: int("pages").notNull(),
    elements: int("elements").notNull(),
    languages: jsonText<string[]>("languages").notNull(),
    cover: jsonText<MarketTemplateCover | null>("cover"),
    createdAt: time("created_at").notNull(),
    createdBy: varchar("created_by", { length: 191 }),
  },
  (t) => [
    foreignKey({ name: "studio_market_versions_template_fk", columns: [t.templateId], foreignColumns: [studioMarketTemplates.id] }).onDelete("cascade"),
    uniqueIndex("studio_market_versions_number_idx").on(t.templateId, t.number),
  ],
);

export const studioMarketReviews = mysqlTable(
  "studio_market_reviews",
  {
    id: autoId("id").primaryKey(),
    templateId: id("template_id").notNull(),
    versionId: id("version_id"),
    decision: varchar("decision", { length: 24 }).notNull(),
    notes: text("notes"),
    teamNote: text("team_note"),
    checks: jsonText<string[]>("checks").notNull(),
    reviewerEmail: varchar("reviewer_email", { length: 191 }).notNull(),
    reviewerName: varchar("reviewer_name", { length: 120 }),
    createdAt: time("created_at").notNull(),
  },
  (t) => [
    foreignKey({ name: "studio_market_reviews_template_fk", columns: [t.templateId], foreignColumns: [studioMarketTemplates.id] }).onDelete("cascade"),
    index("studio_market_reviews_template_idx").on(t.templateId, t.createdAt),
  ],
);

export const studioMarketLicences = mysqlTable(
  "studio_market_licences",
  {
    id: id("id").primaryKey(),
    templateId: id("template_id").notNull(),
    clientId: id("client_id")
      .notNull()
      .references(() => clients.id, { onDelete: "cascade" }),
    plan: varchar("plan", { length: 8 }).notNull(),
    status: varchar("status", { length: 16 }).notNull(),
    appId: id("app_id").references(() => apps.id, { onDelete: "set null" }),
    versionId: id("version_id"),
    startsAt: time("starts_at").notNull(),
    endsAt: time("ends_at"),
    movedAt: time("moved_at"),
    // 106.2 The plan's end: what happens then (as bought), the reminders sent for an end date, when it ended.
    afterEnd: varchar("after_end", { length: 8 }),
    remindedEarlyFor: time("reminded_early_for"),
    remindedLastFor: time("reminded_last_for"),
    endedAt: time("ended_at"),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [
    foreignKey({ name: "studio_market_licences_template_fk", columns: [t.templateId], foreignColumns: [studioMarketTemplates.id] }).onDelete("cascade"),
    index("studio_market_licences_client_idx").on(t.clientId, t.createdAt),
    index("studio_market_licences_template_idx").on(t.templateId, t.createdAt),
    index("studio_market_licences_app_idx").on(t.appId),
    // 106.2 The daily job: active licences by end date.
    index("studio_market_licences_ends_idx").on(t.status, t.endsAt),
  ],
);

/** 106.2 Each paid period of a licence (a purchase or a renewal). */
export const studioMarketLicencePeriods = mysqlTable(
  "studio_market_licence_periods",
  {
    id: id("id").primaryKey(),
    licenceId: id("licence_id").notNull(),
    orderId: id("order_id").notNull(),
    plan: varchar("plan", { length: 8 }).notNull(),
    startsAt: time("starts_at").notNull(),
    endsAt: time("ends_at"),
    createdAt: time("created_at").notNull(),
  },
  (t) => [
    foreignKey({ name: "studio_market_periods_licence_fk", columns: [t.licenceId], foreignColumns: [studioMarketLicences.id] }).onDelete("cascade"),
    index("studio_market_periods_licence_idx").on(t.licenceId, t.startsAt),
  ],
);

/**
 * 106.2 The payments for templates (purchases and renewals) through Yallapp's
 * own payment account, with each sale's split (the designer's 75%, Yallapp's
 * 25%). Kept when a template, a buyer or a designer is gone: they are sales.
 */
export const studioMarketOrders = mysqlTable(
  "studio_market_orders",
  {
    id: id("id").primaryKey(),
    templateId: id("template_id").notNull(),
    designerId: id("designer_id").notNull(),
    clientId: id("client_id").notNull(),
    kind: varchar("kind", { length: 8 }).notNull().$type<"buy" | "renew">(),
    licenceId: id("licence_id"),
    plan: varchar("plan", { length: 8 }).notNull(),
    appId: id("app_id"),
    grossCents: bigint("gross_cents", { mode: "number", unsigned: true }).notNull(),
    designerCents: bigint("designer_cents", { mode: "number", unsigned: true }).notNull(),
    yallappCents: bigint("yallapp_cents", { mode: "number", unsigned: true }).notNull(),
    amountCents: bigint("amount_cents", { mode: "number", unsigned: true }).notNull(),
    currency: varchar("currency", { length: 3 }).notNull(),
    egpPerUsd: double("egp_per_usd"),
    status: varchar("status", { length: 8 }).notNull().$type<"pending" | "paid" | "failed">(),
    tokenHash: varchar("token_hash", { length: 64 }).notNull(),
    paymentProvider: varchar("payment_provider", { length: 16 }).notNull(),
    providerRef: varchar("provider_ref", { length: 191 }),
    paymentId: varchar("payment_id", { length: 191 }),
    consentAt: time("consent_at").notNull(),
    startsAt: time("starts_at"),
    endsAt: time("ends_at"),
    appliedAt: time("applied_at"),
    applyError: varchar("apply_error", { length: 191 }),
    createdAt: time("created_at").notNull(),
    paidAt: time("paid_at"),
    // 106.12 The discount it was bought with: the plan's price before it and what came off (gross_cents is after it).
    discountId: id("discount_id"),
    discountKind: varchar("discount_kind", { length: 8 }).$type<MarketDiscountKind>(),
    discountCode: varchar("discount_code", { length: 24 }),
    listCents: bigint("list_cents", { mode: "number", unsigned: true }),
    discountCents: bigint("discount_cents", { mode: "number", unsigned: true }),
  },
  (t) => [
    uniqueIndex("studio_market_orders_token_idx").on(t.tokenHash),
    index("studio_market_orders_client_idx").on(t.clientId, t.createdAt),
    index("studio_market_orders_designer_idx").on(t.designerId, t.status, t.paidAt),
    index("studio_market_orders_template_idx").on(t.templateId, t.createdAt),
    index("studio_market_orders_licence_idx").on(t.licenceId),
    // 106.12 A coupon's uses: its paid orders, and those still being paid.
    index("studio_market_orders_discount_idx").on(t.discountId, t.status, t.createdAt),
  ],
);

export const studioMarketApplications = mysqlTable(
  "studio_market_applications",
  {
    id: id("id").primaryKey(),
    licenceId: id("licence_id").notNull(),
    templateId: id("template_id").notNull(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    versionId: id("version_id").notNull(),
    previousKey: varchar("previous_key", { length: 191 }).notNull(),
    replacedId: id("replaced_id"),
    appliedAt: time("applied_at").notNull(),
    endedAt: time("ended_at"),
    endReason: varchar("end_reason", { length: 16 }),
    appliedBy: varchar("applied_by", { length: 191 }),
  },
  (t) => [
    foreignKey({ name: "studio_market_applications_licence_fk", columns: [t.licenceId], foreignColumns: [studioMarketLicences.id] }).onDelete("cascade"),
    index("studio_market_applications_app_idx").on(t.appId, t.endedAt),
    index("studio_market_applications_licence_idx").on(t.licenceId, t.appliedAt),
  ],
);

/**
 * 106.12 A designer's discounts on their templates: price drops and flash
 * sales (automatic) and coupon codes, each an amount or a percentage off
 * some or all plans, from a start to an end; a coupon's code is unique on
 * its template, in upper case, with an optional usage limit (its paid
 * orders, studio_market_orders.discount_id).
 */
export const studioMarketDiscounts = mysqlTable(
  "studio_market_discounts",
  {
    id: id("id").primaryKey(),
    templateId: id("template_id").notNull(),
    designerId: id("designer_id").notNull(),
    kind: varchar("kind", { length: 8 }).notNull().$type<MarketDiscountKind>(),
    code: varchar("code", { length: 24 }),
    offType: varchar("off_type", { length: 8 }).notNull().$type<"percent" | "amount">(),
    offValue: int("off_value").notNull(),
    plans: jsonText<MarketPlanPeriod[] | null>("plans"),
    startsAt: time("starts_at"),
    endsAt: time("ends_at"),
    usageLimit: int("usage_limit"),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [
    // Named here: drizzle's own name for it is longer than MariaDB's 64 characters.
    foreignKey({ name: "studio_market_discounts_template_fk", columns: [t.templateId], foreignColumns: [studioMarketTemplates.id] }).onDelete("cascade"),
    // Drops and flash sales have no code: NULLs don't collide.
    uniqueIndex("studio_market_discounts_code_idx").on(t.templateId, t.code),
    index("studio_market_discounts_template_idx").on(t.templateId, t.kind, t.endsAt),
    index("studio_market_discounts_designer_idx").on(t.designerId, t.createdAt),
  ],
);

/**
 * 106.11 The designer's ledger: one row per paid sale (its id is the
 * order's), with the order's own split: the sale, the designer's 75% and
 * Yallapp's 25%. Kept when a template, a buyer or a designer is gone, like
 * the orders.
 */
export const studioMarketLedger = mysqlTable(
  "studio_market_ledger",
  {
    id: id("id").primaryKey(),
    designerId: id("designer_id").notNull(),
    templateId: id("template_id").notNull(),
    clientId: id("client_id").notNull(),
    kind: varchar("kind", { length: 8 }).notNull().$type<"buy" | "renew">(),
    plan: varchar("plan", { length: 8 }).notNull(),
    grossCents: bigint("gross_cents", { mode: "number", unsigned: true }).notNull(),
    designerCents: bigint("designer_cents", { mode: "number", unsigned: true }).notNull(),
    yallappCents: bigint("yallapp_cents", { mode: "number", unsigned: true }).notNull(),
    earnedAt: time("earned_at").notNull(),
    createdAt: time("created_at").notNull(),
  },
  (t) => [index("studio_market_ledger_designer_idx").on(t.designerId, t.earnedAt)],
);

/**
 * 106.11 The checks before a designer's first payout: their ID, name and
 * country, and their bank for SWIFT. The ID number and the IBAN or account
 * number are encrypted (lib/crypto/encryption.ts); they go with the designer.
 */
export const studioMarketPayoutDetails = mysqlTable(
  "studio_market_payout_details",
  {
    designerId: id("designer_id").primaryKey(),
    legalName: varchar("legal_name", { length: 120 }).notNull(),
    country: varchar("country", { length: 2 }).notNull(),
    idType: varchar("id_type", { length: 16 }).notNull().$type<"passport" | "national_id">(),
    idNumberEncrypted: text("id_number_encrypted").notNull(),
    idDocumentAssetId: id("id_document_asset_id"),
    holderName: varchar("holder_name", { length: 120 }).notNull(),
    accountKind: varchar("account_kind", { length: 8 }).notNull().$type<"iban" | "number">(),
    accountEncrypted: text("account_encrypted").notNull(),
    swift: varchar("swift", { length: 11 }).notNull(),
    bankCode: varchar("bank_code", { length: 34 }),
    bankName: varchar("bank_name", { length: 120 }).notNull(),
    bankCountry: varchar("bank_country", { length: 2 }).notNull(),
    address: varchar("address", { length: 300 }).notNull(),
    status: varchar("status", { length: 24 }).notNull().$type<"submitted" | "approved" | "changes_requested">(),
    reviewNote: varchar("review_note", { length: 1000 }),
    submittedAt: time("submitted_at").notNull(),
    reviewedAt: time("reviewed_at"),
    reviewedBy: varchar("reviewed_by", { length: 191 }),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [
    // Named here: drizzle's own name for it is longer than MariaDB's 64 characters.
    foreignKey({ name: "studio_market_payout_details_designer_fk", columns: [t.designerId], foreignColumns: [studioMarketDesigners.id] }).onDelete("cascade"),
    index("studio_market_payout_details_status_idx").on(t.status, t.submittedAt),
  ],
);

/**
 * 106.11 The designers' monthly payouts by SWIFT, recorded by the team:
 * prepared for the bank's file (the amount and the approved bank details
 * fixed then), then sent or cancelled. `month_slot` (unique) holds the
 * designer's month while the payout isn't cancelled: one a month. Kept
 * when the designer is gone.
 */
export const studioMarketPayouts = mysqlTable(
  "studio_market_payouts",
  {
    id: id("id").primaryKey(),
    designerId: id("designer_id").notNull(),
    period: varchar("period", { length: 7 }).notNull(),
    monthSlot: varchar("month_slot", { length: 48 }),
    status: varchar("status", { length: 16 }).notNull().$type<"processing" | "sent" | "cancelled">(),
    amountCents: bigint("amount_cents", { mode: "number", unsigned: true }).notNull(),
    currency: varchar("currency", { length: 3 }).notNull().$type<"USD">(),
    payeeName: varchar("payee_name", { length: 120 }).notNull(),
    payeeCountry: varchar("payee_country", { length: 2 }).notNull(),
    payeeAddress: varchar("payee_address", { length: 300 }).notNull(),
    accountKind: varchar("account_kind", { length: 8 }).notNull().$type<"iban" | "number">(),
    accountEncrypted: text("account_encrypted").notNull(),
    accountHint: varchar("account_hint", { length: 48 }).notNull(),
    swift: varchar("swift", { length: 11 }).notNull(),
    bankCode: varchar("bank_code", { length: 34 }),
    bankName: varchar("bank_name", { length: 120 }).notNull(),
    bankCountry: varchar("bank_country", { length: 2 }).notNull(),
    preparedAt: time("prepared_at").notNull(),
    preparedBy: varchar("prepared_by", { length: 191 }).notNull(),
    bankReference: varchar("bank_reference", { length: 64 }),
    sentOn: varchar("sent_on", { length: 10 }),
    sentAt: time("sent_at"),
    sentBy: varchar("sent_by", { length: 191 }),
    emailedAt: time("emailed_at"),
    cancelledAt: time("cancelled_at"),
    cancelledBy: varchar("cancelled_by", { length: 191 }),
    cancelNote: varchar("cancel_note", { length: 500 }),
  },
  (t) => [
    uniqueIndex("studio_market_payouts_month_idx").on(t.monthSlot),
    index("studio_market_payouts_designer_idx").on(t.designerId, t.preparedAt),
    index("studio_market_payouts_period_idx").on(t.period, t.status),
  ],
);

/** 212 A store customer's saved products (any store's: Yallapp's own, Shopify, the connected platforms), by the source's id. */
export const shopWishlist = mysqlTable(
  "shop_wishlist",
  {
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    userId: bigint("user_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => hostedUsers.id, { onDelete: "cascade" }),
    productId: bigint("product_id", { mode: "number", unsigned: true }).notNull(),
    createdAt: time("created_at").notNull(),
  },
  (t) => [primaryKey({ columns: [t.appId, t.userId, t.productId] }), index("shop_wishlist_product_idx").on(t.appId, t.productId)],
);

/** 212 Customers' reviews of a store's products, with photos: one per product and customer. */
export const productReviews = mysqlTable(
  "product_reviews",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    productId: bigint("product_id", { mode: "number", unsigned: true }).notNull(),
    userId: bigint("user_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => hostedUsers.id, { onDelete: "cascade" }),
    rating: int("rating").notNull(),
    text: text("text").notNull(),
    photoIds: jsonText<string[]>("photo_ids").notNull(),
    authorName: varchar("author_name", { length: 60 }).notNull(),
    hidden: boolean("hidden").notNull().default(false),
    replyText: text("reply_text"),
    replyAt: time("reply_at"),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [uniqueIndex("product_reviews_customer_unique").on(t.appId, t.productId, t.userId), index("product_reviews_app_idx").on(t.appId, t.createdAt)],
);

/** 212 "Notify me when it's back": a customer waiting for a product or one of its variations (0: the product). */
export const stockAlerts = mysqlTable(
  "stock_alerts",
  {
    id: autoId("id").primaryKey(),
    appId: id("app_id")
      .notNull()
      .references(() => apps.id, { onDelete: "cascade" }),
    productId: bigint("product_id", { mode: "number", unsigned: true }).notNull(),
    variationId: bigint("variation_id", { mode: "number", unsigned: true }).notNull().default(0),
    userId: bigint("user_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => hostedUsers.id, { onDelete: "cascade" }),
    productName: varchar("product_name", { length: 160 }).notNull(),
    createdAt: time("created_at").notNull(),
    notifiedAt: time("notified_at"),
  },
  (t) => [uniqueIndex("stock_alerts_customer_unique").on(t.appId, t.productId, t.variationId, t.userId), index("stock_alerts_waiting_idx").on(t.appId, t.notifiedAt)],
);

/**
 * 252 Contract templates: one row per family, language and version (an edit
 * is a new version; contracts keep the words they were sent with).
 */
export const contractTemplates = mysqlTable(
  "contract_templates",
  {
    id: id("id").primaryKey(),
    family: varchar("family", { length: 32 }).notNull(),
    lang: varchar("lang", { length: 2 }).notNull().$type<"en" | "ar" | "tr">(),
    version: int("version").notNull(),
    name: varchar("name", { length: 160 }).notNull(),
    title: varchar("title", { length: 200 }).notNull(),
    body: mediumtext("body").notNull(),
    review: varchar("review", { length: 16 }).notNull().$type<ContractTemplateReview>().default("draft"),
    createdBy: varchar("created_by", { length: 191 }).notNull(),
    createdAt: time("created_at").notNull(),
  },
  (t) => [uniqueIndex("contract_templates_family_lang_version_unique").on(t.family, t.lang, t.version)],
);

/** 252 Contracts between Yallapp and a client: an account on Yallapp, or a company and an email not on it yet. */
export const contracts = mysqlTable(
  "contracts",
  {
    id: id("id").primaryKey(),
    number: varchar("number", { length: 16 }).notNull(),
    clientId: id("client_id").references(() => clients.id, { onDelete: "set null" }),
    companyName: varchar("company_name", { length: 160 }).notNull(),
    recipientEmail: varchar("recipient_email", { length: 191 }).notNull(),
    lang: varchar("lang", { length: 2 }).notNull().$type<"en" | "ar" | "tr">(),
    templateId: id("template_id"),
    status: varchar("status", { length: 16 }).notNull().$type<ContractStatus>(),
    currentVersion: int("current_version").notNull(),
    createdBy: varchar("created_by", { length: 191 }).notNull(),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
    cancelledAt: time("cancelled_at"),
    /** 252 When the client's account was deleted: the contract goes CONTRACT_KEEP_DAYS later. */
    accountDeletedAt: time("account_deleted_at"),
    /** 254 The account of an automatic contract: unique, so a payment's webhook and its redirect make one. */
    autoClientId: id("auto_client_id"),
    /** 254 The team's note on an automatic contract. */
    note: varchar("note", { length: 1000 }),
    /** 315 When the version waiting now was first shown in Yallapp Business: a week later the app opens only to sign it. Null: not shown, or signed. */
    appShownAt: datetime("app_shown_at", { mode: "date", fsp: 3 }),
  },
  (t) => [uniqueIndex("contracts_auto_client_unique").on(t.autoClientId), index("contracts_account_deleted_idx").on(t.accountDeletedAt), uniqueIndex("contracts_number_unique").on(t.number), index("contracts_client_idx").on(t.clientId), index("contracts_status_idx").on(t.status, t.updatedAt), index("contracts_email_idx").on(t.recipientEmail)],
);

/**
 * 252 A contract's versions: each an immutable snapshot of the words sent
 * (the store never changes a version's words once it is sent) and the
 * SHA-256 of exactly what is signed.
 */
export const contractVersions = mysqlTable(
  "contract_versions",
  {
    id: id("id").primaryKey(),
    contractId: id("contract_id")
      .notNull()
      .references(() => contracts.id, { onDelete: "cascade" }),
    version: int("version").notNull(),
    status: varchar("status", { length: 16 }).notNull().$type<ContractVersionStatus>(),
    title: varchar("title", { length: 200 }).notNull(),
    body: mediumtext("body").notNull(),
    fields: jsonText<ContractFields>("fields").notNull(),
    parties: jsonText<ContractParties>("parties").notNull(),
    contentHash: varchar("content_hash", { length: 64 }).notNull(),
    tokenHash: varchar("token_hash", { length: 64 }),
    sentAt: time("sent_at"),
    openedAt: time("opened_at"),
    signedAt: time("signed_at"),
    createdBy: varchar("created_by", { length: 191 }).notNull(),
    createdAt: time("created_at").notNull(),
    /** 254 An automatic contract's services as a key (lib/contracts/services.ts). */
    servicesKey: varchar("services_key", { length: 64 }),
  },
  (t) => [uniqueIndex("contract_versions_contract_version_unique").on(t.contractId, t.version), uniqueIndex("contract_versions_token_unique").on(t.tokenHash)],
);

/** 252 Signatures: who signed which version, how, from where, and the hash of what they signed. One per version. */
export const contractSignatures = mysqlTable(
  "contract_signatures",
  {
    id: id("id").primaryKey(),
    contractId: id("contract_id")
      .notNull()
      .references(() => contracts.id, { onDelete: "cascade" }),
    versionId: id("version_id")
      .notNull()
      .references(() => contractVersions.id, { onDelete: "cascade" }),
    signerName: varchar("signer_name", { length: 120 }).notNull(),
    signerTitle: varchar("signer_title", { length: 120 }).notNull(),
    signerEmail: varchar("signer_email", { length: 191 }).notNull(),
    method: varchar("method", { length: 8 }).notNull().$type<SignatureMethod>(),
    typedText: varchar("typed_text", { length: 120 }),
    image: mediumtext("image").notNull(),
    contentHash: varchar("content_hash", { length: 64 }).notNull(),
    codeId: id("code_id").notNull(),
    emailVerifiedAt: time("email_verified_at").notNull(),
    ip: varchar("ip", { length: 64 }).notNull(),
    userAgent: varchar("user_agent", { length: 512 }).notNull(),
    signedAt: time("signed_at").notNull(),
  },
  (t) => [uniqueIndex("contract_signatures_version_unique").on(t.versionId), index("contract_signatures_contract_idx").on(t.contractId)],
);

/** 252 The 6-digit codes emailed to a version's signer: 10 minutes, 5 tries, used once. */
export const contractCodes = mysqlTable(
  "contract_codes",
  {
    id: id("id").primaryKey(),
    versionId: id("version_id")
      .notNull()
      .references(() => contractVersions.id, { onDelete: "cascade" }),
    email: varchar("email", { length: 191 }).notNull(),
    codeHash: varchar("code_hash", { length: 64 }).notNull(),
    expiresAt: time("expires_at").notNull(),
    attempts: int("attempts").notNull().default(0),
    verifiedAt: time("verified_at"),
    proofHash: varchar("proof_hash", { length: 64 }),
    usedAt: time("used_at"),
    createdAt: time("created_at").notNull(),
  },
  (t) => [index("contract_codes_version_idx").on(t.versionId, t.createdAt)],
);

/** 252 What happened to a contract, oldest first: created, sent, opened, signed, a new version, cancelled. */
export const contractEvents = mysqlTable(
  "contract_events",
  {
    id: id("id").primaryKey(),
    contractId: id("contract_id")
      .notNull()
      .references(() => contracts.id, { onDelete: "cascade" }),
    version: int("version"),
    kind: varchar("kind", { length: 16 }).notNull().$type<ContractEventKind>(),
    actor: varchar("actor", { length: 191 }).notNull(),
    ip: varchar("ip", { length: 64 }),
    userAgent: varchar("user_agent", { length: 512 }),
    note: varchar("note", { length: 500 }),
    createdAt: time("created_at").notNull(),
  },
  (t) => [index("contract_events_contract_idx").on(t.contractId, t.createdAt)],
);

/** 254 Accounts whose automatic contract is due to be made or brought up to date, and the ones that failed. */
export const contractSyncs = mysqlTable(
  "contract_syncs",
  {
    clientId: id("client_id")
      .primaryKey()
      .references(() => clients.id, { onDelete: "cascade" }),
    dueAt: time("due_at").notNull(),
    attempts: int("attempts").notNull().default(0),
    lastError: varchar("last_error", { length: 500 }),
    failedAt: time("failed_at"),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [index("contract_syncs_due_idx").on(t.dueAt)],
);

/** 255 Custom apps: apps of their own (custom-apps/<slug>/) the team assigns to clients' apps. */
export const customApps = mysqlTable(
  "custom_apps",
  {
    id: id("id").primaryKey(),
    slug: varchar("slug", { length: 64 }).notNull(),
    name: varchar("name", { length: 120 }).notNull(),
    siteName: varchar("site_name", { length: 160 }).notNull(),
    siteUrl: varchar("site_url", { length: 500 }).notNull(),
    status: varchar("status", { length: 16 }).notNull().default("active").$type<CustomAppStatus>(),
    notes: text("notes").notNull(),
    screenshots: jsonText<string[]>("screenshots").notNull(),
    // The team's changes to its store kit (lib/custom-apps/kit.ts); null: the repository's as it is.
    kit: jsonText<CustomAppKitChanges>("kit"),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [uniqueIndex("custom_apps_slug_unique").on(t.slug)],
);

/** 255 Who may use a custom app: one app of a client, or every app of the client (scope "*"). */
export const customAppAssignments = mysqlTable(
  "custom_app_assignments",
  {
    id: id("id").primaryKey(),
    customAppId: id("custom_app_id")
      .notNull()
      .references(() => customApps.id, { onDelete: "cascade" }),
    clientId: id("client_id")
      .notNull()
      .references(() => clients.id, { onDelete: "cascade" }),
    appId: id("app_id").references(() => apps.id, { onDelete: "cascade" }),
    // The app's id, or "*" for every app of the client: one custom app per app, and one for the whole account.
    scope: varchar("scope", { length: 36 }).notNull(),
    createdAt: time("created_at").notNull(),
    createdBy: varchar("created_by", { length: 191 }).notNull(),
  },
  (t) => [uniqueIndex("custom_app_assignments_scope_unique").on(t.clientId, t.scope), index("custom_app_assignments_app_idx").on(t.customAppId)],
);

/** 257 What a client changed in Studio on an app built from a custom app (its editor.json fields); the app reads it live. */
export const customAppLooks = mysqlTable("custom_app_looks", {
  appId: id("app_id")
    .primaryKey()
    .references(() => apps.id, { onDelete: "cascade" }),
  customAppId: id("custom_app_id")
    .notNull()
    .references(() => customApps.id, { onDelete: "cascade" }),
  // Only the fields that differ from the custom app's defaults (lib/custom-apps/editor.ts).
  values: jsonText<Record<string, unknown>>("values").notNull(),
  updatedAt: time("updated_at").notNull(),
  updatedBy: varchar("updated_by", { length: 191 }).notNull(),
});

/** 269 Admin › SEO: a public page's own title and description in one language (lib/seo-bot), winning over the built-in text. */
export const seoOverrides = mysqlTable(
  "seo_overrides",
  {
    path: varchar("path", { length: 255 }).notNull(),
    lang: varchar("lang", { length: 2 }).notNull().$type<"en" | "ar" | "tr">(),
    title: varchar("title", { length: 255 }),
    description: varchar("description", { length: 500 }),
    ogTitle: varchar("og_title", { length: 255 }),
    ogDescription: varchar("og_description", { length: 500 }),
    source: varchar("source", { length: 8 }).notNull().$type<"bot" | "team">(),
    updatedAt: time("updated_at").notNull(),
    updatedBy: varchar("updated_by", { length: 191 }).notNull(),
    // 277 The share image, the lock, hidden from search and out of the sitemap (Admin › SEO › Pages).
    ogImage: varchar("og_image", { length: 500 }),
    locked: boolean("locked").notNull().default(false),
    noindex: boolean("noindex").notNull().default(false),
    noSitemap: boolean("no_sitemap").notNull().default(false),
    // 280 The page's focus keyword in its language (Admin › SEO › Pages).
    focusKeyword: varchar("focus_keyword", { length: 120 }),
  },
  (t) => [primaryKey({ columns: [t.path, t.lang] })],
);

/** 269 Every change the SEO bot (or the team) made to a page's text, with the value before it, for undo. */
export const seoChanges = mysqlTable(
  "seo_changes",
  {
    id: autoId("id").primaryKey(),
    runId: id("run_id"),
    path: varchar("path", { length: 255 }).notNull(),
    lang: varchar("lang", { length: 2 }).notNull().$type<"en" | "ar" | "tr">(),
    field: varchar("field", { length: 12 }).notNull().$type<SeoField>(),
    beforeValue: varchar("before_value", { length: 500 }),
    afterValue: varchar("after_value", { length: 500 }),
    beforeText: varchar("before_text", { length: 500 }).notNull(),
    afterText: varchar("after_text", { length: 500 }).notNull(),
    reason: varchar("reason", { length: 24 }).notNull().$type<SeoChangeReason>(),
    keyword: varchar("keyword", { length: 120 }),
    createdAt: time("created_at").notNull(),
    createdBy: varchar("created_by", { length: 191 }).notNull(),
    undoneAt: time("undone_at"),
    undoneBy: varchar("undone_by", { length: 191 }),
  },
  (t) => [index("seo_changes_created_idx").on(t.createdAt), index("seo_changes_page_idx").on(t.path, t.lang, t.field)],
);

/** 269 The SEO bot's runs: the audit, the keywords and the changes, done in steps. */
export const seoRuns = mysqlTable(
  "seo_runs",
  {
    id: id("id").primaryKey(),
    trigger: varchar("run_trigger", { length: 12 }).notNull().$type<SeoRun["trigger"]>(),
    startedBy: varchar("started_by", { length: 191 }).notNull(),
    startedAt: time("started_at").notNull(),
    finishedAt: time("finished_at"),
    status: varchar("status", { length: 12 }).notNull().$type<SeoRun["status"]>(),
    stage: varchar("stage", { length: 12 }).notNull().$type<SeoRunStage>(),
    summary: jsonText<SeoRunSummary>("summary").notNull(),
    facts: jsonText<SeoPageFacts[]>("facts"),
    audit: jsonText<SeoAuditResult>("audit"),
    keywords: jsonText<SeoKeywordData>("keywords"),
    // 277 The links step's result.
    links: jsonText<SeoLinkReport>("links"),
    progress: jsonText<NonNullable<SeoRun["progress"]>>("progress"),
  },
  (t) => [index("seo_runs_started_idx").on(t.startedAt)],
);

/** 277 Redirects on the public website (Admin › SEO › Redirects), from an address the site doesn't have to one of its pages, with a hit counter. */
export const seoRedirects = mysqlTable(
  "seo_redirects",
  {
    id: autoId("id").primaryKey(),
    fromPath: varchar("from_path", { length: 255 }).notNull(),
    lang: varchar("lang", { length: 3 }).notNull().$type<"en" | "ar" | "tr" | "all">(),
    toPath: varchar("to_path", { length: 255 }).notNull(),
    code: int("code").notNull().$type<301 | 302>(),
    hits: int("hits").notNull().default(0),
    lastHitAt: time("last_hit_at"),
    note: varchar("note", { length: 255 }),
    createdAt: time("created_at").notNull(),
    createdBy: varchar("created_by", { length: 191 }).notNull(),
    updatedAt: time("updated_at").notNull(),
    updatedBy: varchar("updated_by", { length: 191 }).notNull(),
  },
  (t) => [uniqueIndex("seo_redirects_from_unique").on(t.fromPath, t.lang)],
);

/** 277 Each page's latest speed check (Google PageSpeed Insights), on phones and on computers. */
export const seoSpeed = mysqlTable(
  "seo_speed",
  {
    path: varchar("path", { length: 255 }).notNull(),
    lang: varchar("lang", { length: 2 }).notNull().$type<"en" | "ar" | "tr">(),
    strategy: varchar("strategy", { length: 8 }).notNull().$type<SeoSpeed["strategy"]>(),
    checkedAt: time("checked_at").notNull(),
    score: int("score"),
    labLcpMs: int("lab_lcp_ms"),
    labCls: double("lab_cls"),
    labTbtMs: int("lab_tbt_ms"),
    labFcpMs: int("lab_fcp_ms"),
    fieldLcpMs: int("field_lcp_ms"),
    fieldCls: double("field_cls"),
    fieldInpMs: int("field_inp_ms"),
    fieldSource: varchar("field_source", { length: 8 }).$type<"page" | "origin">(),
    error: varchar("error", { length: 300 }),
  },
  (t) => [primaryKey({ columns: [t.path, t.lang, t.strategy] })],
);

/** 277 Search Console by day: a query on a page (the site's whole day has an empty query and path), kept about 16 months. */
export const seoRankDays = mysqlTable(
  "seo_rank_days",
  {
    id: autoId("id").primaryKey(),
    day: varchar("day", { length: 10 }).notNull(),
    /** sha1 of language, path and query: one row a day for each. */
    rowKey: varchar("row_key", { length: 40 }).notNull(),
    query: varchar("query", { length: 200 }).notNull(),
    path: varchar("path", { length: 255 }).notNull(),
    lang: varchar("lang", { length: 2 }).notNull().$type<"en" | "ar" | "tr">(),
    clicks: int("clicks").notNull(),
    impressions: int("impressions").notNull(),
    position: double("position").notNull(),
  },
  (t) => [uniqueIndex("seo_rank_days_unique").on(t.day, t.rowKey), index("seo_rank_days_query_idx").on(t.query, t.day)],
);

/** 277 The SEO bot's weekly report to the team, one a week, and to whom it was emailed. */
export const seoReports = mysqlTable("seo_reports", {
  week: varchar("week", { length: 10 }).primaryKey(),
  createdAt: time("created_at").notNull(),
  data: jsonText<SeoWeeklyReportData>("data").notNull(),
  emailedTo: jsonText<string[]>("emailed_to").notNull(),
  emailDone: boolean("email_done").notNull().default(false),
});

/**
 * 280 Admin › SEO › Settings: the public website's SEO settings, one row a
 * section (titles, social, schema, verification, robots, sitemap, indexing,
 * IndexNow, the bot's automation), each with the value before its last save
 * for an undo (lib/seo-bot/site-settings.ts).
 */
export const seoSettings = mysqlTable("seo_settings", {
  section: varchar("section", { length: 32 }).primaryKey(),
  value: jsonText<unknown>("value").notNull(),
  previous: jsonText<unknown>("previous"),
  updatedAt: time("updated_at").notNull(),
  updatedBy: varchar("updated_by", { length: 191 }).notNull(),
});

/**
 * 281 The site editor (Admin › Site editor): a public page's document, its
 * draft and what visitors see (lib/site-editor). `rev` goes up on every
 * save, publish and restore, so a save that started from an older one is
 * refused instead of overwriting someone else's work.
 */
export const sitePages = mysqlTable("site_pages", {
  key: varchar("page_key", { length: 64 }).primaryKey(),
  draft: jsonText<SiteDocument | null>("draft"),
  draftAt: time("draft_at"),
  draftBy: varchar("draft_by", { length: 191 }),
  published: jsonText<SiteDocument | null>("published"),
  version: int("version").notNull().default(0),
  publishedAt: time("published_at"),
  publishedBy: varchar("published_by", { length: 191 }),
  rev: int("rev").notNull().default(0),
  updatedAt: time("updated_at").notNull(),
});

/** 281 Every version of a page that was published, for Versions and "Restore". A null document: back to the page in code. */
export const sitePageVersions = mysqlTable(
  "site_page_versions",
  {
    key: varchar("page_key", { length: 64 }).notNull(),
    version: int("version").notNull(),
    document: jsonText<SiteDocument | null>("document"),
    note: varchar("note", { length: 200 }).notNull(),
    publishedAt: time("published_at").notNull(),
    publishedBy: varchar("published_by", { length: 191 }).notNull(),
  },
  (t) => [primaryKey({ columns: [t.key, t.version] })],
);

/**
 * 300 The website's own statistics (Admin › Analytics, lib/site-analytics):
 * one row a visit. No cookie, no IP: `visitor` is a hash with the day's salt
 * (site_salts), which is deleted two days later.
 */
export const siteVisits = mysqlTable(
  "site_visits",
  {
    id: id("id").primaryKey(),
    visitor: varchar("visitor", { length: 24 }).notNull(),
    area: varchar("area", { length: 12 }).notNull().$type<SiteArea>(),
    startedAt: time("started_at").notNull(),
    lastAt: time("last_at").notNull(),
    day: varchar("day", { length: 10 }).notNull(),
    hour: tinyint("hour", { unsigned: true }).notNull(),
    country: varchar("country", { length: 2 }),
    region: varchar("region", { length: 80 }),
    city: varchar("city", { length: 80 }),
    channel: varchar("channel", { length: 12 }).notNull().$type<Channel>(),
    source: varchar("source", { length: 120 }).notNull(),
    medium: varchar("medium", { length: 60 }),
    campaign: varchar("campaign", { length: 120 }),
    content: varchar("content", { length: 120 }),
    term: varchar("term", { length: 120 }),
    referrer: varchar("referrer", { length: 120 }),
    device: varchar("device", { length: 10 }).notNull().$type<Device>(),
    os: varchar("os", { length: 20 }).notNull(),
    browser: varchar("browser", { length: 30 }).notNull(),
    language: varchar("language", { length: 3 }),
    screen: varchar("screen", { length: 16 }),
    entryPath: varchar("entry_path", { length: 160 }).notNull(),
    exitPath: varchar("exit_path", { length: 160 }).notNull(),
    views: int("views", { unsigned: true }).notNull(),
    seconds: int("seconds", { unsigned: true }).notNull(),
    clicks: int("clicks", { unsigned: true }).notNull(),
    signedUp: boolean("signed_up").notNull(),
    signedIn: boolean("signed_in").notNull(),
  },
  (t) => [index("site_visits_day_idx").on(t.day, t.area), index("site_visits_visitor_idx").on(t.visitor, t.lastAt), index("site_visits_last_idx").on(t.lastAt)],
);

/** 300 The pages seen and the clicks made in a visit. */
export const siteHits = mysqlTable(
  "site_hits",
  {
    id: id("id").primaryKey(),
    visitId: id("visit_id")
      .notNull()
      .references(() => siteVisits.id, { onDelete: "cascade" }),
    kind: varchar("kind", { length: 6 }).notNull().$type<SiteHit["kind"]>(),
    at: time("at").notNull(),
    day: varchar("day", { length: 10 }).notNull(),
    hour: tinyint("hour", { unsigned: true }).notNull(),
    area: varchar("area", { length: 12 }).notNull().$type<SiteArea>(),
    path: varchar("path", { length: 160 }).notNull(),
    lang: varchar("lang", { length: 2 }).notNull(),
    name: varchar("name", { length: 20 }),
    target: varchar("target", { length: 100 }),
    missing: boolean("missing").notNull(),
    seconds: int("seconds", { unsigned: true }).notNull(),
    scroll: tinyint("scroll", { unsigned: true }).notNull(),
    lcp: int("lcp", { unsigned: true }),
    inp: int("inp", { unsigned: true }),
    cls: int("cls", { unsigned: true }),
    ttfb: int("ttfb", { unsigned: true }),
  },
  (t) => [index("site_hits_visit_idx").on(t.visitId, t.at), index("site_hits_day_idx").on(t.day, t.kind, t.path)],
);

/** 300 The secret part of a day's visitor hashes; deleted two days later, after which nobody can match a visitor to it. */
export const siteSalts = mysqlTable("site_salts", {
  day: varchar("day", { length: 10 }).primaryKey(),
  salt: varchar("salt", { length: 64 }).notNull(),
});
