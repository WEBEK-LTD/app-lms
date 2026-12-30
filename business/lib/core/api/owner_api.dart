import 'dart:typed_data';

import '../services/live_activity.dart';
import 'content_models.dart';
import 'contract_models.dart';
import 'models.dart';
import 'realty_models.dart';
import 'shop_models.dart';
import 'staff_models.dart';
import 'web_page_models.dart';

/// 59 Every call of the Owner API (docs/api/owner.yaml) that Yallapp
/// Business makes. [HttpOwnerApi] talks to yallapp.com.tr; [FakeOwnerApi]
/// keeps everything in memory for the widget tests and the demo.
abstract class OwnerApi {
  // Auth
  /// 70 [otp]: the authenticator app's code (or a recovery code) of an
  /// account with two-step sign-in, after a `two_factor_required` answer.
  ///
  /// 301 Someone of Yallapp's own team gets a session for that side too, or
  /// only that one.
  Future<SignInResult> signIn({
    required String email,
    required String password,
    required DeviceInfo device,
    String? otp,
  });
  Future<Session> refresh(String refreshToken);
  Future<void> signOut();
  Future<void> signOutAll();
  Future<String> passwordResetLink();

  // Account
  Future<Me> me();
  Future<Me> setLanguage(String? language);
  Future<List<Device>> devices();
  Future<void> signOutDevice(String deviceId);
  Future<void> setPushToken(String token, {String provider = 'fcm'});
  Future<void> deletePushToken();
  Future<PushPreferences> pushPreferences();
  Future<PushPreferences> setPushPreferences(PushPreferences preferences);

  /// 207 This phone's ringtones on the server (`PUT /me/push-sounds`):
  /// from then on its pushes carry them.
  Future<void> setPushSounds(Map<String, dynamic> sounds);
  Future<AppSummary> app(String appId);

  // 60 Team members: the business this phone works on, and the owner's team.
  Future<Me> setBusiness(String businessId);
  Future<Team> team();
  Future<TeamInvitation> inviteTeamMember({
    required String name,
    required String email,
    required TeamRole role,
    List<String> areas = const [],
    List<String>? appIds,
  });
  Future<TeamInvitation> resendInvitation(String invitationId);
  Future<void> cancelInvitation(String invitationId);
  Future<TeamMember> updateTeamMember(
    String userId, {
    required TeamRole role,
    List<String> areas = const [],
    List<String>? appIds,
  });
  Future<void> removeTeamMember(String userId);

  // Updates
  Future<UpdatesList> updates();
  Future<int> markUpdatesRead({List<String> keys = const [], bool all = false});

  // Today
  Future<Today> today(String appId);

  // Orders
  /// 207 [query]: the order's number or who ordered (name, phone, email).
  /// 272 [website]: the website's WooCommerce orders too, newest first with
  /// the app's own (`include=website`; `AppFeatures.siteOrders`).
  Future<Paged<Order>> orders(
    String appId, {
    List<String> statuses = const [],
    int page = 1,
    int perPage = 20,
    String? query,
    bool website = false,
  });
  Future<Order> order(String appId, int orderId);

  /// 272 One of the website's WooCommerce orders.
  Future<Order> siteOrder(String appId, int orderId);

  /// 306 The gift cards a shop prints, for every occasion.
  Future<GiftCards> giftCards(String appId);

  /// 306 The order on paper, a PDF in the person's language: its sheet, or
  /// its gift card alone in the design [card]; [website]: a website order's.
  Future<Uint8List> orderPdf(
    String appId,
    int orderId, {
    bool website = false,
    String? card,
  });

  /// 272.8 Moves a website order on the website to one of its
  /// `nextStatuses` (processing, on-hold, completed, cancelled), as
  /// WordPress would; the order as it is now.
  Future<Order> changeSiteOrderStatus(String appId, int orderId, String status);

  /// 214 Pause the shop: whether it (or each of its places) takes new
  /// orders; pause for 15, 30 or 60 minutes or until reopened ([minutes]
  /// null), a place ([placeId], or null for all of them); reopen now.
  Future<ShopPauseState> shopPause(String appId);
  Future<ShopPauseState> pauseShop(
    String appId, {
    required int? minutes,
    String? reason,
    String? placeId,
  });
  Future<ShopPauseState> reopenShop(String appId, {String? placeId});

  /// 214 A day's summary (today by default), the end-of-day push's screen.
  Future<DaySummary> daySummary(String appId, {String? date});

  /// 214 The home-screen widget's own token (read-only, `GET /widget` only),
  /// handed to the widget; null when the server has none to give.
  Future<String?> widgetToken();

  /// 315 The watch's own token (`/watch` only: the day, an order and its next
  /// step); null from a server from before it.
  Future<String?> watchToken();

  /// 214 This iPhone's Live Activity push tokens (`PUT /me/live-activity`).
  Future<void> setLiveActivity(LiveTokens tokens);

  /// 207 Marks it shipped with the carrier and the tracking; the customer
  /// is emailed (80.4). Again changes the tracking.
  Future<Order> shipOrder(String appId, int orderId, ShipmentInput shipment);

  /// 175 [refund]: with `cancelled`, the owner's choice for a paid order
  /// (`Order.cancelRefund`): refund what's left, or not.
  Future<Order> changeOrderStatus(
    String appId,
    int orderId,
    String status, {
    bool? refund,
  });

  /// 132 The business's reply under a customer's rating (`food`, `market`
  /// or `ride`), written or changed; the customer is told the first time.
  Future<RatedItem> replyRating(
    String appId,
    String source,
    String id,
    String text,
  );

  /// 132 Takes the reply under a rating back.
  Future<RatedItem> deleteRatingReply(String appId, String source, String id);

  /// 132 "I refunded it": the owner paid an order that needs a refund back.
  Future<Order> markRefunded(String appId, int orderId);

  /// 132 Moves a store order's delivery to another stage (`next_stages`).
  Future<Order> setOrderStage(String appId, int orderId, StageRequest request);

  /// 132 A day's delivery times (YYYY-MM-DD; null: today), to postpone to.
  Future<DeliveryDay> stageSlots(String appId, {String? date});
  Future<RefundResult> refundOrder(
    String appId,
    int orderId,
    RefundRequest request,
  );

  // Appointments
  Future<AppointmentsPage> appointments(
    String appId, {
    String scope = 'upcoming',
    List<String> statuses = const [],
    int page = 1,
  });
  Future<Appointment> changeAppointmentStatus(
    String appId,
    int appointmentId,
    String status,
  );

  /// 61 The free times to move an appointment to, from [from] (a local
  /// date; today when null) for [days] days, for [staffId] or anyone.
  Future<RescheduleTimes> rescheduleTimes(
    String appId,
    int appointmentId, {
    String? from,
    int days = 7,
    int? staffId,
  });

  /// 61 Moves it to a slot's [start]; the customer is told.
  Future<Appointment> reschedule(
    String appId,
    int appointmentId, {
    required DateTime start,
    int? staffId,
  });

  // Events
  Future<EventsList> events(String appId, {String scope = 'open'});
  Future<CheckIn> checkIn(String appId, String code, {int? eventId});

  // Donations
  Future<DonationsPage> donations(
    String appId, {
    int? campaignId,
    int page = 1,
  });

  // Catalog
  Future<List<Product>> products(String appId);
  Future<Product> updateProduct(
    String appId,
    int productId,
    ProductPatch patch,
  );
  Future<List<Course>> courses(String appId);
  Future<Course> updateCourse(
    String appId,
    int courseId, {
    required bool published,
  });
  Future<Course> addLesson(
    String appId,
    int courseId,
    int topicId,
    LessonRequest lesson,
  );
  Future<List<Article>> articles(String appId);
  Future<Article> updateArticle(
    String appId,
    int articleId, {
    String? status,
    bool? featured,
  });
  Future<List<Listing>> listings(String appId);
  Future<Listing> updateListing(
    String appId,
    int listingId, {
    String? status,
    bool? featured,
  });

  // Media
  Future<MediaList> media(String appId, {String? kind});
  Future<Upload> startUpload(
    String appId, {
    required String name,
    required int size,
    required String type,
  });
  Future<Upload> resumeUpload(String appId, String mediaId);
  Future<MediaFile> completeUpload(String appId, String mediaId);
  Future<void> deleteMedia(String appId, String mediaId);

  // Messages
  Future<InquiriesPage> inquiries(String appId, {String? status, int page = 1});
  Future<InquiryDetail> inquiry(String appId, int inquiryId);
  Future<InquiryDetail> replyInquiry(String appId, int inquiryId, String text);

  // 63 Course questions (Messages) and reviews (Catalog & content).
  Future<QuestionsPage> questions(String appId, {String? status, int page = 1});
  Future<QuestionDetail> question(String appId, int questionId);
  Future<QuestionDetail> answerQuestion(
    String appId,
    int questionId,
    String text,
  );

  /// 64 Hides a question from others (its author still sees it), or shows it.
  Future<QuestionDetail> setQuestionHidden(
    String appId,
    int questionId,
    bool hidden,
  );

  /// 64 Hides a student's answer from others, or shows it again.
  Future<QuestionDetail> setAnswerHidden(
    String appId,
    int questionId,
    int answerId,
    bool hidden,
  );
  Future<ReviewsPage> reviews(
    String appId, {
    String filter = 'all',
    int page = 1,
  });
  Future<Review> setReviewHidden(String appId, int reviewId, bool hidden);
  Future<Review> replyReview(String appId, int reviewId, String text);
  Future<Review> deleteReviewReply(String appId, int reviewId);

  // 212 A store's product reviews with photos, and who waits for what.
  Future<ReviewsPage> productReviews(
    String appId, {
    String filter = 'all',
    int page = 1,
  });
  Future<Review> setProductReviewHidden(
    String appId,
    int reviewId,
    bool hidden,
  );
  Future<Review> replyProductReview(String appId, int reviewId, String text);
  Future<Review> deleteProductReviewReply(String appId, int reviewId);
  Future<ShopWishes> shopWishes(String appId);

  // 63 A gym's members at the door.
  Future<MembersPage> members(String appId, {String? query, int page = 1});
  Future<MemberCheckIn> checkInMember(
    String appId, {
    String? code,
    int? membershipId,
  });
  Future<MemberVisits> memberCheckIns(String appId, {String? date});

  /// 64 Freezes a membership from `from` (YYYY-MM-DD) until `until`, the day
  /// it's back, or until it is unfrozen.
  Future<Member> freezeMember(
    String appId,
    int membershipId, {
    required String from,
    String? until,
  });

  /// 64 Unfreezes it now, or removes a freeze to come.
  Future<Member> unfreezeMember(String appId, int membershipId);

  // 77 The app's chat.
  Future<ChatInbox> chatConversations(
    String appId, {
    bool unread = false,
    String? kind,
    String? query,
  });
  Future<ChatMessagesPage> chatMessages(
    String appId,
    String conversationId, {
    String? after,
    String? before,
  });

  /// A reply as the business: text, a Media file, or both. [clientId] makes
  /// sending it again safe.
  Future<ChatMessage> sendChatMessage(
    String appId,
    String conversationId, {
    required String clientId,
    String? text,
    String? mediaId,
  });
  Future<void> readChat(String appId, String conversationId, String messageId);
  Future<ChatThread> keepChat(String appId, String conversationId);
  Future<int> keepExpiringChats(String appId);
  Future<void> clearChat(String appId, String conversationId);
  Future<void> deleteChatMessage(String appId, String messageId);
  Future<List<ChatReport>> chatReports(String appId, {bool open = true});
  Future<void> resolveChatReport(
    String appId,
    String reportId,
    ChatReportAction action,
  );
  Future<void> blockChatMember(
    String appId,
    String memberId, {
    required bool blocked,
  });
  Future<ChatSettings> chatSettings(String appId);
  Future<ChatSettings> updateChatSettings(
    String appId, {
    bool? enabled,
    bool? courseGroups,
  });

  // App users
  Future<AppUsersPage> appUsers(String appId, {String? query, int page = 1});

  // Analytics
  Future<Analytics> analytics(
    String appId, {
    String range = '30',
    String? from,
    String? to,
  });

  // Notifications
  Future<SentNotifications> sentNotifications(String appId);
  Future<NotificationResult> sendNotification(
    String appId, {
    required String title,
    required String body,
  });

  /// 61 Notifications sent later: waiting ones, a new one, a change, cancel.
  Future<ScheduledNotifications> scheduledNotifications(String appId);
  Future<ScheduledNotification> scheduleNotification(
    String appId, {
    required String title,
    required String body,
    required String date,
    required String time,
  });
  Future<ScheduledNotification> editScheduledNotification(
    String appId,
    int id, {
    required String title,
    required String body,
    required String date,
    required String time,
  });
  Future<void> cancelScheduledNotification(String appId, int id);

  // 125 Studio apps: food orders and restaurants.
  Future<Paged<FoodOrder>> foodOrders(
    String appId, {
    String filter = 'new',
    String? query,
    int page = 1,
  });
  Future<FoodOrderDetail> foodOrder(String appId, String id);

  /// accept (with [prepMinutes]), reject (with [reason]), ready or cancel.
  Future<FoodOrderDetail> foodOrderStep(
    String appId,
    String id, {
    required String step,
    int? prepMinutes,
    String? reason,
    String? note,
  });
  Future<List<Restaurant>> restaurants(String appId);
  Future<Restaurant> openRestaurant(String appId, String id);
  Future<Restaurant> endRestaurantDelay(String appId, String id);

  // 125 Shipments and couriers.
  Future<Paged<Shipment>> shipments(
    String appId, {
    String filter = 'waiting',
    String? query,
    int page = 1,
  });
  Future<ShipmentDetail> shipment(String appId, String id);
  Future<ShipmentDetail> assignShipment(
    String appId,
    String id,
    String courierId,
  );
  Future<ShipmentDetail> moveShipment(
    String appId,
    String id,
    String status, {
    String? note,
  });
  Future<List<Courier>> couriers(String appId, {String? shipmentId});

  // 125 Rides and drivers.
  Future<Paged<Ride>> rides(
    String appId, {
    String filter = 'now',
    String? query,
    int page = 1,
  });
  Future<RideDetail> ride(String appId, String id);
  Future<RideDetail> assignRide(String appId, String id, String driverId);
  Future<RideDetail> cancelRide(String appId, String id, {String? note});
  Future<List<Driver>> drivers(String appId, {String? rideId});

  // 310 A real estate office's agents.
  Future<RealtyDay> realtyDay(String appId);

  /// [stage]: one of them, `open` or `all`.
  Future<Paged<RealtyClient>> realtyClients(
    String appId, {
    String stage = 'open',
    String? query,
    int page = 1,
  });
  Future<RealtyClientDetail> realtyClient(String appId, String id);
  Future<RealtyClientDetail> addRealtyClient(
    String appId, {
    required String name,
    required String phone,
    required String source,
    String? note,
  });

  /// What was said: [kind] call, whatsapp or note; [nextAt] when to talk
  /// next (null: as it was).
  Future<RealtyClientDetail> logRealtyContact(
    String appId,
    String id, {
    required String kind,
    String? result,
    String? text,
    DateTime? nextAt,
  });
  Future<RealtyClientDetail> moveRealtyClient(
    String appId,
    String id,
    String stage, {
    String? reason,
  });

  /// Null: no unit any more.
  Future<RealtyClientDetail> chooseRealtyUnit(
    String appId,
    String id,
    String? unitId,
  );
  Future<RealtyClientDetail> giveRealtyClient(
    String appId,
    String id,
    String agentId,
  );
  Future<RealtyClientDetail> addRealtyVisit(
    String appId,
    String id, {
    required DateTime at,
    required RealtyPlace place,
    String? note,
  });
  Future<RealtyProjects> realtyProjects(String appId);

  /// [project]: its ID, or `none` for the properties outside projects;
  /// [status]: all, available, held, reserved or sold.
  Future<Paged<RealtyListUnit>> realtyUnits(
    String appId, {
    required String project,
    String status = 'all',
    String? query,
    int page = 1,
  });

  /// [status]: all, draft, sent, signed or cancelled.
  Future<RealtyContracts> realtyContracts(
    String appId, {
    String status = 'all',
    int page = 1,
  });
  Future<RealtyContract> realtyContract(String appId, String id);

  /// [period]: month, last, quarter or year. Only with the app's settings.
  Future<RealtyReport> realtyReport(String appId, String period);
  Future<RealtyVisit> answerRealtyVisit(String appId, String id, String status);

  // 310.9 The office changed from the phone. Changes hold only what changed,
  // by the Owner API's names.
  Future<RealtyPicture> addRealtyPhoto(String appId, List<int> bytes);
  Future<RealtyForm> realtyProject(String appId, String id);

  /// [id] null: a new one.
  Future<RealtyForm> saveRealtyProject(String appId, String? id, Json changes);
  Future<void> deleteRealtyProject(String appId, String id);
  Future<RealtyForm> showRealtyProject(
    String appId,
    String id, {
    required bool shown,
  });

  /// Every model, in order; one left out is deleted.
  Future<RealtyForm> saveRealtyModels(
    String appId,
    String id,
    List<Json> models,
  );
  Future<RealtyForm> makeRealtyUnits(String appId, String id, Json layout);
  Future<RealtyForm> realtyUnit(String appId, String id);
  Future<RealtyForm> saveRealtyUnit(String appId, String? id, Json changes);
  Future<void> deleteRealtyUnit(String appId, String id);
  Future<RealtyForm> realtyClientForm(String appId, String id);
  Future<RealtyClientDetail> saveRealtyClient(
    String appId,
    String id,
    Json changes,
  );
  Future<void> deleteRealtyClient(String appId, String id);

  /// What a new contract of this client's unit starts with.
  Future<RealtyForm> realtyContractStart(String appId, String clientId);
  Future<RealtyContract> writeRealtyContract(
    String appId,
    String clientId,
    Json terms,
  );
  Future<RealtyForm> realtyContractForm(String appId, String id);
  Future<RealtyContract> rewriteRealtyContract(
    String appId,
    String id,
    Json terms,
  );

  /// [step]: send, sign, cancel, commission_paid or commission_unpaid.
  Future<RealtyContract> stepRealtyContract(
    String appId,
    String id,
    String step, {
    String? name,
  });
  Future<RealtyContract> markRealtyPayment(
    String appId,
    String id,
    String paymentId, {
    required bool paid,
  });

  // 125 The marketplace.
  Future<Paged<MarketOrder>> marketOrders(
    String appId, {
    String filter = 'active',
    String? query,
    int page = 1,
  });
  Future<MarketOrderDetail> marketOrder(String appId, String id);
  Future<Paged<Complaint>> complaints(
    String appId, {
    String queue = 'all',
    int page = 1,
  });
  Future<ComplaintDetail> complaint(String appId, String id);
  Future<ComplaintDetail> replyComplaint(String appId, String id, String text);

  /// [to]: payment, wallet or coupon; [funder]: owner or vendor.
  Future<ComplaintDetail> decideComplaint(
    String appId,
    String id, {
    required String decision,
    int? amountCents,
    String? note,
    String? to,
    String funder = 'owner',
    bool shareWithVendor = false,
  });
  Future<List<Vendor>> vendors(String appId);

  // 289 A store's boutiques (`/apps/{app_id}/boutiques…`), with the
  // dashboard's rules (Store › Boutiques).

  /// In the dashboard's order.
  Future<List<Boutique>> boutiques(String appId);

  /// 403 `feature_disabled`: the app's plan has no marketplaces; field
  /// errors as [ApiException.fieldErrors] (the API's field names).
  Future<Boutique> addBoutique(String appId, BoutiqueInput boutique);

  /// The boutique as it is now.
  Future<Boutique> updateBoutique(
    String appId,
    int boutiqueId,
    BoutiqueInput boutique,
  );

  /// Its month ("2026-12"; null: this month, UTC), as the server counts it.
  Future<BoutiqueStatement> boutiqueStatement(
    String appId,
    int boutiqueId, {
    String? month,
  });

  // 315 Everything the app holds, whatever its type
  // (`/apps/{app_id}/content…`), changed with the dashboard's rules. An entry
  // that belongs to another (a hotel's room) needs that one as [parent].

  Future<List<ContentKind>> contentKinds(String appId);
  Future<ContentPage> contentList(
    String appId,
    String kind, {
    int page = 1,
    String? filter,
    String? search,
    String? parent,
  });
  Future<ContentItem> contentItem(
    String appId,
    String kind,
    String id, {
    String? parent,
  });

  /// A new entry's form, [item]'s, or a page of settings.
  Future<ContentForm> contentForm(
    String appId,
    String kind, {
    String? item,
    String? parent,
  });

  /// Adds one, changes [item], or saves a page of settings ([single]). Field
  /// errors as [ApiException.fieldErrors], by the fields' names.
  Future<ContentSaved> saveContent(
    String appId,
    String kind,
    ContentInput input, {
    String? item,
    String? parent,
    bool single = false,
  });
  Future<void> deleteContent(
    String appId,
    String kind,
    String id, {
    String? parent,
  });

  /// Up or down in its list.
  Future<void> moveContent(
    String appId,
    String kind,
    String id, {
    required bool up,
    String? parent,
  });

  /// Presses one of the entry's buttons.
  Future<ContentActed> actOnContent(
    String appId,
    String kind,
    String id,
    String action, {
    Map<String, String> values = const {},
    String? parent,
  });

  /// Sends a photo for an entry; its ID goes with the form.
  Future<String> uploadContentPicture(String appId, Uint8List bytes);

  // 315 The contract with Yallapp, for the account's owner. Signing: a code
  // to its email, the code's proof, then the signature.
  Future<ContractState> contract();
  Future<void> sendContractCode();
  Future<String> checkContractCode(String code);
  Future<ContractState> signContract(ContractSignature signature);

  /// 315 The dashboard's pages that open inside the app, and a ticket for one.
  Future<List<WebPageGroup>> webPages(String appId);
  Future<WebPageTicket> openWebPage(String appId, String path);

  // 125 A school's day.
  Future<SchoolToday> schoolToday(String appId);
  Future<Paged<Excuse>> excuses(
    String appId, {
    String status = 'pending',
    int page = 1,
  });
  Future<Excuse> excuse(String appId, String id);

  /// accepted, or declined with a [note] to the parents.
  Future<Excuse> answerExcuse(
    String appId,
    String id, {
    required String answer,
    String? note,
  });
  Future<Paged<SchoolReport>> reports(
    String appId, {
    String status = 'sent',
    int page = 1,
  });

  /// Reading it marks it read.
  Future<SchoolReport> report(String appId, String id);

  /// comment, return (with what to change) or approve.
  Future<SchoolReport> reviewReport(
    String appId,
    String id, {
    required String action,
    String? text,
  });
  Future<Paged<LeaveRequest>> leaveRequests(
    String appId, {
    String status = 'pending',
    int page = 1,
  });

  /// approved or refused.
  Future<LeaveRequest> answerLeave(
    String appId,
    String id, {
    required String answer,
    String? note,
  });

  // 210 The shop's custom-order requests (the orders area).

  /// all, open (new, quoted, accepted), new, quoted, accepted, declined or
  /// done; new ones first.
  Future<Paged<StoreRequest>> requests(
    String appId, {
    String status = 'open',
    int page = 1,
  });
  Future<StoreRequest> request(String appId, String id);

  /// Where it is now, with a [reply] to the customer and a [quote] in the
  /// shop's currency as typed ("450.50"); an empty one clears it (field
  /// errors as [ApiException.fieldErrors]).
  Future<StoreRequest> answerRequest(
    String appId,
    String id, {
    required String status,
    String? reply,
    String? quote,
  });

  // 125 Prime.
  Future<PrimeInsights> primeInsights(String appId, {String period = 'week'});
  Future<PrimeAlerts> primeAlerts(String appId);
  Future<PrimeAlerts> setPrimeAlerts(String appId, PrimeAlerts alerts);

  // 132 Prime's second set: insights, reviews, the weekly report, quick actions.
  Future<PrimeCustomers> primeCustomers(
    String appId, {
    String period = 'month',
  });
  Future<PrimeProducts> primeProducts(String appId, {String period = 'month'});
  Future<PrimeReviews> primeReviews(String appId);
  Future<WeeklyReport> weeklyReport(String appId);
  Future<WeeklyReport> setWeeklyReport(String appId, bool on);

  /// A coupon: its code once saved (field errors as [ApiException.fieldErrors]).
  Future<String> createCoupon(String appId, Json coupon);

  /// A flash sale: its title once saved.
  Future<String> createFlashSale(String appId, Json sale);
  Future<SlotsDay> deliverySlots(String appId, {String? date});
  Future<SlotsDay> setSlotClosed(
    String appId,
    String slotId, {
    required String date,
    required bool closed,
  });

  /// A restaurant's busy time (0: open again); when it ends.
  Future<DateTime?> setRestaurantBusy(
    String appId,
    String restaurantId,
    int minutes,
  );

  // 125 VIP: the account manager's free times, and a call booked.
  Future<List<CallDay>> accountManagerSlots();
  Future<BookedCall> bookAccountManagerCall({
    required String date,
    required String time,
    String? note,
  });

  // Publishing and license
  Future<Preview> preview(String appId, {bool draft = false});
  Future<Builds> builds(String appId);
  Future<License> license(String appId);
}

/// Sends an upload's bytes to the media gate's signed link (the same
/// protocol as the dashboard: 64b `GET` for the offset, `POST` with the
/// bytes and the offset in `Upload-Offset` and the query).
abstract class UploadTransport {
  /// How many bytes the gate has.
  Future<int> offset(String uploadUrl);

  /// Sends [bytes] at [offset]; returns the new offset.
  Future<int> send(String uploadUrl, int offset, List<int> bytes);
}
