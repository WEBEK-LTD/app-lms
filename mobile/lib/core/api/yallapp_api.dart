import 'package:dio/dio.dart';
import 'package:flutter/foundation.dart'
    show immutable, kIsWeb, listEquals, mapEquals;

import 'api_exception.dart';
import 'http_client.dart';
import 'models/json.dart';
import 'models/models.dart';
import '../config/build_config_data.dart';
import '../l10n/l10n.dart';

enum PriceFilter { all, free, paid }

/// 123 `rating`: the best rated first.
enum CourseOrder { newest, popular, title, rating }

enum MyCoursesStatus { inProgress, completed }

class CourseQuery {
  const CourseQuery({
    this.page = 1,
    this.perPage = 20,
    this.search,
    this.category,
    this.price = PriceFilter.all,
    this.orderBy = CourseOrder.newest,
  });

  final int page;
  final int perPage;
  final String? search;
  final int? category;
  final PriceFilter price;
  final CourseOrder orderBy;

  CourseQuery copyWith({
    int? page,
    String? search,
    int? category,
    bool clearCategory = false,
    PriceFilter? price,
    CourseOrder? orderBy,
  }) => CourseQuery(
    page: page ?? this.page,
    perPage: perPage,
    search: search ?? this.search,
    category: clearCategory ? null : (category ?? this.category),
    price: price ?? this.price,
    orderBy: orderBy ?? this.orderBy,
  );

  Map<String, dynamic> toQuery() => {
    'page': page,
    'per_page': perPage,
    if (search != null && search!.trim().isNotEmpty) 'search': search!.trim(),
    if (category != null) 'category': category,
    'price': price.name,
    'orderby': orderBy.name,
  };

  @override
  bool operator ==(Object other) =>
      other is CourseQuery &&
      other.page == page &&
      other.perPage == perPage &&
      other.search == search &&
      other.category == category &&
      other.price == price &&
      other.orderBy == orderBy;

  @override
  int get hashCode =>
      Object.hash(page, perPage, search, category, price, orderBy);
}

enum AppointmentsFilter { upcoming, past }

enum ProductOrder { newest, popular, rating, priceAsc, priceDesc, title }

class ProductQuery {
  const ProductQuery({
    this.page = 1,
    this.perPage = 20,
    this.search,
    this.category,
    this.onSale = false,
    this.featured = false,
    this.orderBy = ProductOrder.newest,
    this.spec,
    this.specValue,
    this.withSpecs = false,
    this.filters = const {},
    this.ids = const [],
    this.vendor,
  });

  /// 289 One boutique's products only (`vendor`); older servers ignore it.
  final int? vendor;

  /// 211 The shop filtered by a spec's value (`spec`, `spec_value`).
  final String? spec;
  final String? specValue;

  /// 211 Each product with its specs (Build your PC's parts).
  final bool withSpecs;

  /// 212 These products only, in this order (a guest's wishlist).
  final List<int> ids;

  final int page;
  final int perPage;
  final String? search;
  final int? category;
  final bool onSale;
  final bool featured;
  final ProductOrder orderBy;

  /// 212 The listing filters as their query parameters (`size`, `colour`,
  /// `f.<key>`, `min_price`, `max_price`, `brand`), each value joined by
  /// commas; empty: none. Older servers ignore them.
  final Map<String, String> filters;

  /// How many filters are on (each choice and the price count once).
  int get filterCount =>
      filters.keys.where((k) => k != 'min_price' && k != 'max_price').length +
      (filters.containsKey('min_price') || filters.containsKey('max_price')
          ? 1
          : 0);

  ProductQuery copyWith({
    int? page,
    String? search,
    int? category,
    bool clearCategory = false,
    bool? onSale,
    ProductOrder? orderBy,
    Map<String, String>? filters,
  }) => ProductQuery(
    page: page ?? this.page,
    perPage: perPage,
    search: search ?? this.search,
    category: clearCategory ? null : (category ?? this.category),
    onSale: onSale ?? this.onSale,
    featured: featured,
    orderBy: orderBy ?? this.orderBy,
    spec: spec,
    specValue: specValue,
    withSpecs: withSpecs,
    filters: filters ?? this.filters,
    ids: ids,
    vendor: vendor,
  );

  Map<String, dynamic> toQuery() => {
    'page': page,
    'per_page': perPage,
    if (search != null && search!.trim().isNotEmpty) 'search': search!.trim(),
    if (category != null) 'category': category,
    if (onSale) 'on_sale': true,
    if (featured) 'featured': true,
    if (spec != null && specValue != null) ...{
      'spec': spec,
      'spec_value': specValue,
    },
    if (withSpecs) 'with_specs': 1,
    'orderby': switch (orderBy) {
      ProductOrder.priceAsc => 'price_asc',
      ProductOrder.priceDesc => 'price_desc',
      _ => orderBy.name,
    },
    ...filters,
    if (ids.isNotEmpty) 'ids': ids.join(','),
    'vendor': ?vendor,
  };

  @override
  bool operator ==(Object other) =>
      other is ProductQuery &&
      other.page == page &&
      other.perPage == perPage &&
      other.search == search &&
      other.category == category &&
      other.onSale == onSale &&
      other.featured == featured &&
      other.orderBy == orderBy &&
      other.spec == spec &&
      other.specValue == specValue &&
      other.withSpecs == withSpecs &&
      mapEquals(other.filters, filters) &&
      listEquals(other.ids, ids) &&
      other.vendor == vendor;

  @override
  int get hashCode => Object.hash(
    page,
    perPage,
    search,
    category,
    onSale,
    featured,
    orderBy,
    Object.hashAllUnordered(filters.entries.map((e) => '${e.key}=${e.value}')),
    Object.hashAll(ids),
    vendor,
  );
}

enum ListingSort { newest, priceAsc, priceDesc, areaDesc }

/// A listings search (`GET /listings`). Null filters are left out.
class ListingQuery {
  const ListingQuery({
    this.page = 1,
    this.perPage = 20,
    this.search,
    this.purpose,
    this.type,
    this.city,
    this.district,
    this.minPrice,
    this.maxPrice,
    this.minArea,
    this.maxArea,
    this.bedrooms,
    this.bathrooms,
    this.featured = false,
    this.sort = ListingSort.newest,
  });

  final int page;
  final int perPage;
  final String? search;
  final ListingPurpose? purpose;
  final String? type;
  final String? city;
  final String? district;
  final double? minPrice;
  final double? maxPrice;
  final double? minArea;
  final double? maxArea;

  /// At least this many.
  final int? bedrooms;
  final int? bathrooms;
  final bool featured;
  final ListingSort sort;

  /// Filters set in the filter sheet (not the search words, purpose or
  /// order), for the badge on the filter button.
  int get filterCount => [
    type,
    city,
    district,
    minPrice ?? maxPrice,
    minArea ?? maxArea,
    bedrooms,
    bathrooms,
  ].where((v) => v != null).length;

  ListingQuery copyWith({
    int? page,
    String? search,
    ListingSort? sort,
    ListingPurpose? purpose,
    bool clearPurpose = false,
  }) => ListingQuery(
    page: page ?? this.page,
    perPage: perPage,
    search: search ?? this.search,
    purpose: clearPurpose ? null : (purpose ?? this.purpose),
    type: type,
    city: city,
    district: district,
    minPrice: minPrice,
    maxPrice: maxPrice,
    minArea: minArea,
    maxArea: maxArea,
    bedrooms: bedrooms,
    bathrooms: bathrooms,
    featured: featured,
    sort: sort ?? this.sort,
  );

  /// The same search with the filter sheet's values replaced.
  ListingQuery withFilters({
    String? type,
    String? city,
    String? district,
    double? minPrice,
    double? maxPrice,
    double? minArea,
    double? maxArea,
    int? bedrooms,
    int? bathrooms,
  }) => ListingQuery(
    page: 1,
    perPage: perPage,
    search: search,
    purpose: purpose,
    type: type,
    city: city,
    district: city == null ? null : district,
    minPrice: minPrice,
    maxPrice: maxPrice,
    minArea: minArea,
    maxArea: maxArea,
    bedrooms: bedrooms,
    bathrooms: bathrooms,
    featured: featured,
    sort: sort,
  );

  static String _number(double value) => value == value.roundToDouble()
      ? value.toStringAsFixed(0)
      : value.toString();

  Map<String, dynamic> toQuery() => {
    'page': page,
    'per_page': perPage,
    if (search != null && search!.trim().isNotEmpty) 'search': search!.trim(),
    if (purpose != null) 'purpose': purpose!.name,
    'type': ?type,
    'city': ?city,
    'district': ?district,
    if (minPrice != null) 'min_price': _number(minPrice!),
    if (maxPrice != null) 'max_price': _number(maxPrice!),
    if (minArea != null) 'min_area': _number(minArea!),
    if (maxArea != null) 'max_area': _number(maxArea!),
    'bedrooms': ?bedrooms,
    'bathrooms': ?bathrooms,
    if (featured) 'featured': true,
    'sort': snake(sort),
  };

  @override
  bool operator ==(Object other) =>
      other is ListingQuery &&
      other.page == page &&
      other.perPage == perPage &&
      other.search == search &&
      other.purpose == purpose &&
      other.type == type &&
      other.city == city &&
      other.district == district &&
      other.minPrice == minPrice &&
      other.maxPrice == maxPrice &&
      other.minArea == minArea &&
      other.maxArea == maxArea &&
      other.bedrooms == bedrooms &&
      other.bathrooms == bathrooms &&
      other.featured == featured &&
      other.sort == sort;

  @override
  int get hashCode => Object.hash(
    page,
    perPage,
    search,
    purpose,
    type,
    city,
    district,
    minPrice,
    maxPrice,
    minArea,
    maxArea,
    bedrooms,
    bathrooms,
    featured,
    sort,
  );
}

/// An events list (`GET /events`), for Events & tickets apps (28).
@immutable
class EventQuery {
  const EventQuery({
    this.page = 1,
    this.perPage = 20,
    this.search = '',
    this.category,
    this.from,
    this.to,
  });

  final int page;
  final int perPage;
  final String search;

  /// An `EventFilters.categories` id.
  final String? category;

  /// `yyyy-MM-dd` days on the organiser's calendar, both included.
  final String? from;
  final String? to;

  EventQuery copyWith({int? page}) => EventQuery(
    page: page ?? this.page,
    perPage: perPage,
    search: search,
    category: category,
    from: from,
    to: to,
  );

  Map<String, dynamic> toQuery() => {
    'page': page,
    'per_page': perPage,
    if (search.trim().isNotEmpty) 'search': search.trim(),
    'category': ?category,
    'from': ?from,
    'to': ?to,
  };

  @override
  bool operator ==(Object other) =>
      other is EventQuery &&
      other.page == page &&
      other.perPage == perPage &&
      other.search == search &&
      other.category == category &&
      other.from == from &&
      other.to == to;

  @override
  int get hashCode => Object.hash(page, perPage, search, category, from, to);
}

/// An articles list (`GET /news/articles`), for News & blog apps (23).
@immutable
class ArticleQuery {
  const ArticleQuery({
    this.page = 1,
    this.perPage = 20,
    this.search = '',
    this.category,
    this.featured = false,
  });

  final int page;
  final int perPage;
  final String search;

  /// A `NewsCategory.id`.
  final String? category;
  final bool featured;

  ArticleQuery copyWith({int? page}) => ArticleQuery(
    page: page ?? this.page,
    perPage: perPage,
    search: search,
    category: category,
    featured: featured,
  );

  Map<String, dynamic> toQuery() => {
    'page': page,
    'per_page': perPage,
    if (search.trim().isNotEmpty) 'search': search.trim(),
    'category': ?category,
    if (featured) 'featured': true,
  };

  @override
  bool operator ==(Object other) =>
      other is ArticleQuery &&
      other.page == page &&
      other.perPage == perPage &&
      other.search == search &&
      other.category == category &&
      other.featured == featured;

  @override
  int get hashCode => Object.hash(page, perPage, search, category, featured);
}

class RegisterInput {
  const RegisterInput({
    required this.signupToken,
    required this.name,
    required this.device,
    this.email,
    this.city,
    this.username,
    this.password,
  });

  final String signupToken;
  final String name;
  final String? email;
  final String? city;

  /// 118 A Studio app's username and password, where the sign-up asks them.
  final String? username;
  final String? password;
  final DeviceInput device;

  Json toJson() => {
    'signup_token': signupToken,
    'name': name,
    if (email != null && email!.isNotEmpty) 'email': email,
    if (city != null && city!.isNotEmpty) 'city': city,
    if (username != null && username!.isNotEmpty) 'username': username,
    if (password != null && password!.isNotEmpty) 'password': password,
    'device': device.toJson(),
  };
}

/// Every call the app makes to the Yallapp API (`docs/api/openapi.yaml`),
/// served by the WordPress plugin or by a custom or hosted API.
///
/// Implementations throw [ApiException] on failure.
abstract class YallappApi {
  Future<AppConfig> getConfig();
  Future<List<HomeSection>> getHome();

  /// The published tabs and pages, or `null` when the site has none (404),
  /// or its plugin doesn't serve `/pages` yet (404 or 501): the app then
  /// keeps its built-in tabs and `/home`.
  Future<Navigation?> getPages();
  Future<AppPage> getPage(String slug);

  /// 99.4 Sends [answers] (field id, then the answer) to a form block whose
  /// answers go by email. `invalid_answers` carries a message for each field
  /// that needs a change (`details.fields`).
  Future<void> sendFormAnswers(
    String slug,
    String blockId,
    Map<String, String> answers,
  );

  Future<OtpRequestResult> requestOtp({
    required String countryCode,
    required String phone,
  });

  /// 118 [reset]: the code proves the address of an account whose password
  /// was forgotten; the answer is a [PasswordReset].
  Future<VerifyResult> verifyOtp({
    required String requestId,
    required String code,
    required DeviceInput device,
    bool reset = false,
  });

  /// 18 A code by email (`Config.auth.email_sign_in: code`).
  /// 200.3 [reset]: the code is for a forgotten password (`purpose: reset`), so its email is worded for setting a new one.
  Future<OtpRequestResult> requestEmailCode({
    required String email,
    bool reset = false,
  });

  /// 18 Email and password of an existing account (`email_sign_in: password`).
  /// 118 In a Studio app also the phone number (with [countryCode]) or the
  /// username, as `Config.auth.password_sign_in` says.
  Future<Session> signInWithPassword({
    String? email,
    String? countryCode,
    String? phone,
    String? username,
    required String password,
    required DeviceInput device,
  });

  /// 259 "Sign in as reviewer" (`POST /auth/review`): the store review
  /// account, with no number and no code, from a build numbered [build].
  Future<Session> signInAsReviewer({
    required int build,
    required DeviceInput device,
  });

  /// 118 Sets a forgotten password again with the token of its code.
  Future<Session> resetPassword({
    required String resetToken,
    required String password,
    required DeviceInput device,
  });

  /// 118 Changes the signed-in account's password (`PUT /me/password`).
  Future<void> changePassword({
    required String currentPassword,
    required String password,
  });
  Future<Session> register(RegisterInput input);
  Future<Tokens> refreshTokens(String refreshToken);
  Future<void> logout();

  /// Android only. Callers must check the platform first.
  /// 112.5 With a [coupon] of the academy's (courses managed in Yallapp).
  Future<CheckoutLink> createCheckoutLink(int courseId, {String? coupon});

  /// 123 Several courses priced for one checkout, with a [coupon] of the
  /// site's (`PurchaseRules.cart`).
  Future<CourseCart> quoteCourseCart(List<int> courseIds, {String? coupon});

  /// 123 One checkout for the cart's courses, with a saved card chosen.
  Future<CheckoutLink> createCourseCartCheckoutLink(
    List<int> courseIds, {
    String? coupon,
    String? cardId,
  });

  /// 123 The cards the student saved with the site's payment gateway.
  Future<List<SavedCard>> listSavedCards();

  /// 112.5 What a coupon takes off a paid course, or why it doesn't apply.
  Future<CouponCheck> checkCourseCoupon(int courseId, String code);

  /// 113.1 Course bundles: the academy's, one, its checkout (Android only,
  /// as a course's) and a coupon for it.
  Future<List<Bundle>> listBundles();
  Future<BundleDetail> getBundle(int bundleId);
  Future<CheckoutLink> createBundleCheckoutLink(int bundleId, {String? coupon});
  Future<CouponCheck> checkBundleCoupon(int bundleId, String code);

  /// 48 What an address on the site is: the app opened one of the site's
  /// own pages (its permalink). Plugin only; 404 elsewhere.
  Future<LinkResolution> resolveLink(String url);

  /// 124.9 A one-time link to [url], a page of the WordPress site, that
  /// signs the student in there first; [appView], the app hides the site's
  /// header and footer on it. Plugin only: the app asks only a WordPress site (`siteSignedInPage`).
  Future<WebLink> createWebLink(String url, {bool appView = false});

  Future<User> getMe();
  Future<User> updateMe({String? name, String? email, String? city});
  Future<void> deleteMe();
  Future<DeviceList> listDevices();
  Future<void> removeDevice(String deviceId);
  Future<void> setPushToken(
    String token,
    NotificationPreferences preferences, {
    PushProvider provider = PushProvider.fcm,
    String? language,
    AppRole? role,
  });

  /// 85.3 How many items the cart holds, for "You left something in your
  /// cart" (`PUT /me/cart`); a 404 means the server doesn't keep it.
  Future<void> setCart(int items);

  Future<List<Category>> listCategories();
  Future<Paged<CourseSummary>> listCourses(CourseQuery query);
  Future<CourseDetail> getCourse(int courseId);
  Future<List<Topic>> getCurriculum(int courseId);
  Future<Enrollment> enrollFree(int courseId);

  /// 73 Clears the student's progress in a finished course, to take it again.
  Future<Progress> restartCourse(int courseId);

  Future<Paged<MyCourse>> listMyCourses({
    MyCoursesStatus status = MyCoursesStatus.inProgress,
    int page = 1,
  });
  Future<List<CourseSummary>> listWishlist();
  Future<void> addToWishlist(int courseId);
  Future<void> removeFromWishlist(int courseId);

  Future<Lesson> getLesson(int lessonId);
  Future<void> saveLessonProgress(
    int lessonId, {
    required int positionSeconds,
    required double watchedPercent,
  });
  Future<Progress> completeLesson(int lessonId);

  /// 45 Short-lived links to a lesson's files, to save it for offline viewing.
  Future<LessonDownload> downloadLesson(int lessonId);

  /// 45 Which saved lessons the student may keep.
  Future<DownloadCheck> checkDownloads(List<int> lessonIds);

  Future<Quiz> getQuiz(int quizId);
  Future<Attempt> startAttempt(int quizId);
  Future<AttemptResult> submitAttempt(
    int quizId,
    int attemptId,
    List<AnswerInput> answers,
  );
  Future<Paged<AttemptResult>> listMyAttempts({int page = 1});
  Future<List<Certificate>> listCertificates();

  /// 112.5 An assignment, with what the student handed in and its grade.
  Future<Assignment> getAssignment(int assignmentId);

  /// 112.5 Hands an assignment in: text, a file sent with
  /// [startCourseUpload], or both.
  Future<Assignment> submitAssignment(
    int assignmentId, {
    String text = '',
    String? uploadId,
  });

  /// 112.5 A photo or PDF for an assignment, sent in chunks as chat files.
  Future<ChatUpload> startCourseUpload({
    required String name,
    required int size,
    required String type,
  });
  Future<ChatUpload> resumeCourseUpload(String uploadId);
  Future<void> completeCourseUpload(String uploadId);

  /// 112.5 A live class, with its meeting link when it's time to join.
  Future<LiveSession> getLiveSession(int liveId);

  /// 112.5 The live classes of the student's courses: coming (or on now),
  /// or [past].
  Future<Paged<LiveSession>> listMyLiveSessions({
    bool past = false,
    int page = 1,
  });

  /// 90.3 The student's memberships, subscriptions and groups on the website.
  Future<List<SiteSubscription>> listSubscriptions();

  Future<NotificationPage> listNotifications({int page = 1, int perPage = 20});
  Future<void> markNotificationsRead();

  /// 77 A chat token for the signed-in person from the WordPress site
  /// (`POST /chat/session`), when `Config.chat.session` is `site`.
  Future<ChatSession> startChatSession();

  /// 100 A store billing token for the signed-in person from the WordPress
  /// site (`POST /billing/session`), when `Config.store_billing.session` is
  /// `site`. Same shape as the chat's.
  Future<ChatSession> startBillingSession();
  Future<Paged<Order>> listOrders({int page = 1});

  /// 26 One of the customer's orders, for following it.
  Future<Order> getOrder(int orderId);

  /// 91.3 Asks the shop to take a completed order back; answers with the order.
  Future<Order> requestReturn(
    int orderId, {
    required ReturnReason reason,
    String? note,
  });

  Future<ReviewPage> listReviews(int courseId, {int page = 1});
  Future<Review> saveMyReview(int courseId, {required int rating, String text});

  /// 113.7 With [lessonId], that lesson's discussion (pinned first).
  Future<Paged<CourseQuestion>> listQuestions(
    int courseId, {
    int page = 1,
    int? lessonId,
  });

  /// 113.7 With [lessonId], under that lesson.
  Future<CourseQuestion> askQuestion(
    int courseId,
    String text, {
    int? lessonId,
  });
  Future<QuestionThread> getQuestion(int questionId);
  Future<QuestionAnswer> answerQuestion(int questionId, String text);

  /// 113.7 The course's teacher pins a question; its author or the teacher
  /// deletes it, or an answer.
  Future<void> pinQuestion(int questionId, {required bool pinned});
  Future<void> deleteQuestion(int questionId);
  Future<void> deleteAnswer(int questionId, int answerId);

  // 113.7 Learning paths, points and badges, notes and bookmarks.
  Future<List<LearningPath>> listLearningPaths();
  Future<LearningPath> getLearningPath(int pathId);
  Future<Achievements> getAchievements();

  /// 123 The time the student spent learning this week, and all of it.
  Future<LearningTime> getLearningTime();

  /// 123 Adds [seconds] (1 to 300) spent in a lesson of [courseId].
  Future<void> addLearningTime(int courseId, int seconds);
  Future<Leaderboard> getLeaderboard(int courseId, {bool cohort = false});
  Future<CourseNotes> listCourseNotes(int courseId);
  Future<LessonNotes> listLessonNotes(int lessonId);
  Future<LessonNote> addLessonNote(
    int lessonId,
    String text, {
    int? positionSeconds,
  });
  Future<LessonNote> editLessonNote(int noteId, String text);
  Future<void> deleteLessonNote(int noteId);
  Future<void> setLessonBookmark(int lessonId, {required bool on});

  Future<List<StoreHomeSection>> getStoreHome();

  /// 135.5 The currencies prices can be shown in, named in the app's
  /// language (`GET /currencies`).
  Future<CurrencyList> listCurrencies();
  Future<List<ProductCategory>> listProductCategories();
  Future<Paged<ProductSummary>> listProducts(ProductQuery query);
  Future<ProductDetail> getProduct(int productId);

  /// 289 The store's boutiques, in the owner's order (`GET /store/vendors`);
  /// none when the app has no boutiques.
  Future<List<StoreVendor>> listStoreVendors();

  /// 289 One boutique (`GET /store/vendors/{id}`); not found when it is gone.
  Future<StoreVendor> getStoreVendor(int vendorId);

  /// 289.15 The shop's spin wheel (`GET /store/wheel`): its slices without
  /// their chances, and whether the signed-in customer can spin now; not
  /// found for a shop without one (and an older server).
  Future<StoreWheel> getStoreWheel();

  /// 289.15 Spins the wheel (`POST /me/wheel/spin`): the server picks the
  /// slice and makes the prize's code. Throws `already_spun` (409, with
  /// `details.next_spin_at`), `wheel_closed` (409) and `rate_limited` (429).
  Future<WheelSpin> spinStoreWheel();

  /// 289.16 A group of a group deal (`GET /store/groups/{id}`), with the
  /// signed-in customer's part when they are in it.
  Future<StoreGroup> getStoreGroup(int groupId);

  /// 289.16 The customer's groups, the newest first (`GET /me/groups`).
  Future<List<StoreGroup>> listMyGroups();

  /// 289.16 Joins a deal's open group, or starts one (`POST /me/groups`):
  /// free; the group as it is now (complete when this filled it, with the
  /// customer's order to pay). Throws `already_joined`, `deal_closed`,
  /// `not_available`, `out_of_stock` (409) and `rate_limited` (429).
  Future<StoreGroup> joinGroup({
    required int dealId,
    int quantity = 1,
    DeliveryPlace? place,
  });

  /// 289.16 Leaves an open group (`DELETE /me/groups/{id}`): the group as
  /// it is now, null when it was left empty. Throws `group_closed` (409).
  Future<StoreGroup?> leaveGroup(int groupId);

  /// 289.17 The shop's lives (`GET /store/lives`): live now first, then the
  /// upcoming, then the last few ended; whether the signed-in customer asked
  /// to be reminded of each. Not found, or none, for a shop without them.
  Future<StoreLives> getStoreLives();

  /// 289.17 One live (`GET /store/lives/{id}`): its player, its products and,
  /// while it is on, the product the owner shows now.
  Future<StoreLive> getStoreLive(int id);

  /// 289.17 "Remind me" when a live starts ([on]), or not
  /// (`POST`/`DELETE /me/lives/{id}/reminder`): whether the customer will be
  /// reminded. Throws `live_started` and `live_ended` (409).
  Future<bool> setLiveReminder(int id, {required bool on});

  /// 211 Sends a trade-in request (the old device, its grade and how to
  /// reach the customer); the answer is the shop's estimate, formatted.
  /// `invalid_answers` carries a message for each field to change.
  Future<String> sendTradeIn({
    required String model,
    required String storage,
    required TradeInGrade grade,
    required String name,
    required String phone,
    String? note,
  });
  Future<ReviewPage> listProductReviews(
    int productId, {
    int page = 1,
    bool photos = false,
  });

  // 212 A store's wishlist, reviews with photos, back in stock, filters.
  Future<WishlistPage> getWishlist({int page = 1});
  Future<void> addToShopWishlist(int productId);
  Future<void> removeFromShopWishlist(int productId);

  /// Adds a guest's hearts after signing in; every saved id.
  Future<List<int>> mergeWishlist(List<int> productIds);
  Future<Review> saveProductReview(
    int productId, {
    required int rating,
    String text = '',
    List<String> photoIds = const [],
  });
  Future<void> deleteProductReview(int productId);
  Future<ChatUpload> startReviewUpload({
    required String name,
    required int size,
    required String type,
  });
  Future<ChatUpload> resumeReviewUpload(String uploadId);
  Future<void> completeReviewUpload(String uploadId);
  Future<void> waitForStock(int productId, {int? variationId});
  Future<void> stopWaitingForStock(int productId, {int? variationId});
  Future<ShopFilters> getShopFilters({
    int? category,
    String? search,
    int? vendor,
  });

  /// Prices the app's cart as the shop sees it now, with the coupon the
  /// customer typed (91.1).
  Future<CartQuote> quoteCart(
    List<CartLineInput> lines, {
    String? coupon,
    bool usePoints = false,
    String? deliveryDate,
    String? deliverySlot,
    GiftPerson? recipient,
    DeliveryPlace? place,
  });

  /// 131 A day's delivery times, and which can still be chosen.
  Future<DeliverySlots> getDeliverySlots(String date);

  /// 131 The card messages by occasion, in the app's language.
  Future<List<GiftOccasion>> getGiftMessages();

  /// 131 The gift add-ons offered with [productId] ("Add a little more");
  /// without one, those offered with every product.
  Future<List<ProductSummary>> getAddons({int? productId});

  /// 162 Build your bouquet: the flowers, the wraps and the cards to choose
  /// from, and the rules (`GET /store/bouquet`).
  Future<BouquetBuilderData> getBouquet();

  /// 91.4 The customer's loyalty points and their latest changes.
  Future<PointsAccount> getMyPoints();

  /// A one-time link that fills the shop's cart and opens its checkout.
  /// Signed-in customers are signed in on the site; guests only when the
  /// shop allows guest checkout.
  Future<CheckoutLink> createStoreCheckoutLink(
    List<CartLineInput> lines, {
    String? deliveryDate,
    String? giftMessage,
    FulfilmentType? fulfilment,
    DeliveryAddress? deliveryAddress,
    DateTime? scheduledFor,
    String? coupon,
    bool usePoints = false,
    String? deliverySlot,
    GiftPerson? sender,
    GiftPerson? recipient,
    bool giftAnonymous = false,
    DeliveryPlace? place,
    bool payInApp = false,
  });

  /// 26 Whether a restaurant's kitchen is open and when an order can be for.
  Future<OrderTimes> getOrderTimes();

  Future<List<BookingsHomeSection>> getBookingsHome();
  Future<List<ServiceCategory>> listServiceCategories();
  Future<Paged<ServiceSummary>> listServices({
    int page = 1,
    String? search,
    int? category,
  });
  Future<ServiceDetail> getService(int serviceId);

  /// Free times from [from] (the business's local date) for [days] days.
  Future<Availability> getAvailability(
    int serviceId, {
    required String from,
    int? staffId,
    int days = 7,
  });

  /// Books a `start` from [getAvailability]. Throws `slot_taken` (409) when
  /// someone else got it first.
  /// [answers]: the intake form's answers by question ID, when it has questions.
  Future<Appointment> bookAppointment({
    required int serviceId,
    required DateTime start,
    int? staffId,
    String? notes,
    Map<String, String>? answers,
  });
  Future<Paged<Appointment>> listMyAppointments({
    AppointmentsFilter filter = AppointmentsFilter.upcoming,
    int page = 1,
  });
  Future<Appointment> getMyAppointment(int appointmentId);
  Future<Appointment> cancelMyAppointment(int appointmentId);

  /// 27 Classes on the timetable from [from] to [to] (the business's local
  /// dates, both included).
  Future<ClassList> listClasses({required String from, String? to});

  /// Books a spot. Throws `class_full` (409), `membership_required` or
  /// `no_credits` (403) and `too_late` (409).
  Future<ClassSession> bookClass(int classId);

  /// Gives the spot back (and its credit). Throws `too_late` (409).
  Future<ClassSession> cancelClass(int classId);
  Future<List<MembershipPlan>> listMembershipPlans();
  Future<List<Membership>> listMyMemberships();

  /// The payment page for a plan. On iOS too: a membership is a service
  /// used in person (App Store Review Guideline 3.1.3(e)).
  Future<CheckoutLink> createMembershipCheckoutLink(int planId);

  Future<ListingFilters> getListingFilters();
  Future<Paged<ListingSummary>> searchListings(ListingQuery query);
  Future<ListingDetail> getListing(int listingId);

  /// Starts a conversation with the office, or adds to the open one.
  Future<Inquiry> sendInquiry(int listingId, String message);
  Future<Paged<ListingSummary>> listFavorites({int page = 1});
  Future<void> addFavorite(int listingId);
  Future<void> removeFavorite(int listingId);
  Future<Paged<Inquiry>> listInquiries({int page = 1});

  /// Also marks the office's messages as read.
  Future<Inquiry> getInquiry(int inquiryId);
  Future<Inquiry> replyToInquiry(int inquiryId, String message);

  // 23 News & blog apps.
  Future<NewsHome> getNewsHome();
  Future<List<NewsCategory>> listNewsCategories();
  Future<Paged<ArticleSummary>> listArticles(ArticleQuery query);
  Future<Article> getArticle(String articleId);

  // 28 Events & tickets apps.
  Future<EventFilters> getEventFilters();
  Future<Paged<EventSummary>> listEvents(EventQuery query);
  Future<EventDetail> getEvent(int eventId);

  /// Free tickets: one per name (the user's own name for the rest).
  Future<List<Ticket>> registerForEvent(
    int eventId, {
    required int ticketTypeId,
    required int quantity,
    List<String> attendeeNames,
  });

  /// Paid tickets: the payment page, where paying issues the tickets.
  Future<CheckoutLink> createEventCheckoutLink(
    int eventId, {
    required int ticketTypeId,
    required int quantity,
    List<String> attendeeNames,
  });
  Future<List<Ticket>> listMyTickets();
  Future<Ticket> cancelMyTicket(String code);

  // 29 Charity & donations apps.
  Future<Paged<CampaignSummary>> listCampaigns({int page = 1});
  Future<Campaign> getCampaign(int campaignId);

  /// The donation page. On iOS its `openIn` is always browser (App Store
  /// guideline 3.2.2): the app never opens it in a web view there.
  Future<CheckoutLink> createDonationLink(DonationRequest request);
  Future<Paged<Donation>> listMyDonations({int page = 1});

  // 104 Delivery and courier companies.
  Future<List<DeliveryService>> listDeliveryServices();
  Future<Quote> quoteShipment(ShipmentRequest request);

  /// The coordinates of a Google Maps or Apple Maps link.
  Future<({double lat, double lng})> locateMapLink(String url);

  /// The shipment and, paid by card, its payment page.
  Future<({Shipment shipment, String? payUrl})> createShipment(
    ShipmentRequest request,
  );
  Future<Paged<Shipment>> listMyShipments({int page = 1, bool active = false});
  Future<Shipment> getMyShipment(int id);
  Future<Shipment> cancelMyShipment(int id);
  Future<String> payMyShipment(int id);
  Future<CourierProfile> getCourier();
  Future<CourierProfile> setCourierDuty(bool onDuty);

  /// 302 The courier's last 30 days, by this phone's own day; null on a
  /// server from before it.
  Future<CourierSummary?> getCourierSummary();
  Future<Paged<CourierJob>> listCourierJobs(JobScope scope, {int page = 1});
  Future<CourierJob> getCourierJob(int id);
  Future<CourierJob> acceptCourierJob(int id);
  Future<CourierJob> moveCourierJob(int id, JobStep step, {String? note});
  Future<void> sendCourierLocation(double lat, double lng, {double? accuracy});

  // 105.1 Food delivery from many restaurants.
  Future<Paged<RestaurantSummary>> listRestaurants({
    int page = 1,
    String? query,
    String? cuisine,
    double? lat,
    double? lng,
  });
  Future<Restaurant> getRestaurant(int id, {double? lat, double? lng});

  // 115 The marketplace: restaurants, groceries and shops.
  Future<Paged<MarketVendorSummary>> listMarketVendors(MarketVendorQuery query);
  Future<MarketVendorDetail> getMarketVendor(
    int id, {
    double? lat,
    double? lng,
  });
  Future<Paged<MarketProduct>> listMarketProducts(
    int vendorId, {
    int page = 1,
    int perPage = 40,
    int? department,
    int? aisle,
    String? query,
    String? barcode,
  });
  Future<MarketSearchResult> searchMarket(
    String query, {
    VendorKind? kind,
    double? lat,
    double? lng,
  });

  /// Public offers and, signed in, the customer's coupons.
  Future<List<MarketCoupon>> listMarketOffers({int? vendorId});

  /// One vendor's cart priced line by line; `quoteId` keeps the prices.
  Future<MarketQuote> quoteMarketOrder(MarketCartInput cart);

  /// The order at the quote's prices and, paid online, its payment page.
  Future<({MarketOrder order, String? payUrl})> placeMarketOrder(
    MarketCartInput cart, {
    required String quoteId,
    required MarketPayMethod payment,
    String? notes,
  });
  Future<Paged<MarketOrder>> listMyMarketOrders({
    int page = 1,
    bool active = false,
  });
  Future<MarketOrder> getMyMarketOrder(int id);
  Future<MarketOrder> cancelMyMarketOrder(int id);

  /// A new payment page for an order waiting for its payment.
  Future<String> payMyMarketOrder(int id);

  // 115.9 Complaints on marketplace orders, with the app's support.
  Future<MarketComplaint> openMarketComplaint(
    int orderId, {
    required ComplaintReason reason,
    required String text,
    List<int> lineIds = const [],
  });
  Future<Paged<MarketComplaint>> listMyComplaints({int page = 1});
  Future<MarketComplaint> getMyComplaint(int id);
  Future<MarketComplaint> addComplaintMessage(int id, String text);
  Future<MarketComplaint> addComplaintPhoto(int id, String uploadId);
  Future<ChatUpload> startMarketUpload({
    required String name,
    required int size,
    required String type,
  });
  Future<ChatUpload> resumeMarketUpload(String uploadId);
  Future<void> completeMarketUpload(String uploadId);

  // 115.10 The wallet and the delivery club.
  Future<MarketWallet> getMyWallet({int page = 1});
  Future<MarketClubInfo> getMarketClub();
  Future<ClubMembership?> getMyClub();

  /// The membership waiting for its payment, and the payment page (null
  /// for a free plan, which starts at once).
  Future<({ClubMembership? membership, String? payUrl})> joinClub(int planId);
  Future<ClubMembership?> cancelClub();
  Future<FoodQuote> quoteFoodOrder(FoodOrderRequest request);

  /// The order and, paid by card, its payment page.
  Future<({FoodOrder order, String? payUrl})> placeFoodOrder(
    FoodOrderRequest request,
  );
  Future<Paged<FoodOrder>> listMyFoodOrders({
    int page = 1,
    bool active = false,
  });
  Future<FoodOrder> getMyFoodOrder(int id);
  Future<FoodOrder> cancelMyFoodOrder(int id);
  Future<String> payMyFoodOrder(int id);
  Future<FoodOrder> rateMyFoodOrder(
    int id, {
    required int restaurant,
    int? courier,
    String? comment,
  });
  Future<RestaurantDesk> getRestaurantDesk();

  /// 0 opens again; 15 to 240 stops new orders for that long.
  Future<RestaurantDesk> setRestaurantBusy(int minutes);
  Future<Paged<RestaurantOrder>> listRestaurantOrders(
    RestaurantScope scope, {
    int page = 1,
  });
  Future<RestaurantOrder> getRestaurantOrder(int id);
  Future<RestaurantOrder> acceptRestaurantOrder(int id, int prepMinutes);
  Future<RestaurantOrder> rejectRestaurantOrder(
    int id,
    FoodRejection reason, {
    String? note,
  });
  Future<RestaurantOrder> readyRestaurantOrder(int id);

  // 115 The vendor app (the Vendor tag).
  Future<VendorDesk> getVendorDesk();

  /// [busyMinutes] stops new orders for that long; [endBusy] takes them
  /// again; [paused] stops them until set false. 115.20 [delay] keeps taking
  /// them, running late; [endDelay] ends it. [hours], [closedDates] and
  /// [prepMinutes] change the place itself (its owner and managers).
  Future<VendorDesk> updateVendorDesk({
    int? busyMinutes,
    bool endBusy = false,
    bool? paused,
    VendorDelaySet? delay,
    bool endDelay = false,
    List<MarketHours>? hours,
    List<VendorClosedDates>? closedDates,
    int? prepMinutes,
  });
  Future<Paged<VendorOrder>> listVendorOrders(
    VendorOrderScope scope, {
    int page = 1,
  });
  Future<VendorOrder> getVendorOrder(int id);
  Future<VendorOrder> acceptVendorOrder(int id, int prepMinutes);
  Future<VendorOrder> rejectVendorOrder(
    int id,
    VendorRejection reason, {
    String? note,
  });
  Future<VendorOrder> pickVendorOrder(int id, List<PickLine> lines);
  Future<VendorOrder> readyVendorOrder(int id);
  Future<VendorOrder> handOverVendorOrder(
    int id,
    VendorHandover to, {
    String? pickupCode,
  });
  Future<Paged<MarketProduct>> listVendorProducts({
    int page = 1,
    String? query,
    bool outOfStock = false,
  });
  Future<MarketProduct> updateVendorProductStock(int id, {bool? inStock});

  /// 115.16 A month's statement (`YYYY-MM`, this month when null): owners
  /// and managers.
  Future<VendorStatement> getVendorStatement({String? month});

  /// 115.16 The complaints the app's support shared with the vendor.
  Future<List<VendorComplaint>> listVendorComplaints();

  /// 126 Travel: the hosted API's /travel and /me/travel endpoints, as they
  /// answer (lib/modules/travel/data/travel_api.dart types them). [signedIn]
  /// for the person's own (`/me/travel`).
  Future<dynamic> travel(
    String method,
    String path, {
    Map<String, dynamic>? query,
    Object? body,
    bool signedIn = false,
  });

  /// 260 Car showroom apps: the hosted API's /showroom and /me/showroom
  /// endpoints, as they answer (the car_showroom module's showroom_api.dart
  /// types them). [signedIn] for the person's own (`/me/showroom`) and the
  /// photos of a car to sell.
  Future<dynamic> showroom(
    String method,
    String path, {
    Map<String, dynamic>? query,
    Object? body,
    bool signedIn = false,
  });

  /// 331 Home services companies: the hosted API's /home-services and
  /// /me/home-services endpoints, as they answer (the home services
  /// module's hs_api.dart types them). [signedIn] for the person's own.
  Future<dynamic> homeServices(
    String method,
    String path, {
    Map<String, dynamic>? query,
    Object? body,
    bool signedIn = false,
  });

  /// 310 Real estate companies: the hosted API's /realty and /me/realty
  /// endpoints, as they answer (the realty module's realty_api.dart types
  /// them). [signedIn] for the person's own (`/me/realty`).
  Future<dynamic> realty(
    String method,
    String path, {
    Map<String, dynamic>? query,
    Object? body,
    bool signedIn = false,
  });

  /// 235 Community apps: the app's own community, the community engine
  /// with this app as its tenant (/api/app/{app_id}/community/v1, paths from
  /// `/community/v1`). It signs in with its own token ([bearer]), which the
  /// app's customer gets for their account (POST /community/v1/auth/app);
  /// lib/modules/community/data/community_api.dart types it all.
  Future<dynamic> community(
    String method,
    String path, {
    Map<String, dynamic>? query,
    Object? body,
    String? bearer,
  });

  // 105.2 Ride hailing.
  Future<RideEstimate> estimateRide(RideRequest request);
  Future<Ride> requestRide(RideRequest request);
  Future<Paged<Ride>> listMyRides({int page = 1, bool active = false});
  Future<Ride> getMyRide(int id);
  Future<Ride> cancelMyRide(int id, {RiderCancelReason? reason});
  Future<String> payMyRide(int id);
  Future<Ride> rateMyRide(int id, {required int driver, String? comment});
  Future<DriverProfile> getDriver();
  Future<DriverProfile> setDriverOnline(bool online);
  Future<void> sendDriverLocation(
    double lat,
    double lng, {
    double? accuracy,
    double? heading,
  });
  Future<List<DriverRide>> listDriverOffers();
  Future<Paged<DriverRide>> listDriverRides(
    DriverRideScope scope, {
    int page = 1,
  });
  Future<DriverRide> getDriverRide(int id);
  Future<DriverRide> acceptDriverRide(int id);
  Future<void> declineDriverRide(int id);
  Future<DriverRide> moveDriverRide(
    int id,
    DriverStep step, {
    String? pin,
    DriverCancelReason? reason,
    String? note,
  });
  Future<DriverEarnings> getDriverEarnings(EarningsPeriod period);

  // 105.9 Live taxi on the map.
  Future<TaxiLiveToken> getTaxiLiveToken();
  Future<List<NearbyTaxi>> listNearbyTaxis(double lat, double lng);
  Future<List<TaxiPlace>> searchTaxiPlaces(
    String query, {
    double? lat,
    double? lng,
    String? session,
  });
  Future<TaxiPlace> getTaxiPlace(String id, {String? session});

  /// 112.6 The place at a position (`GET /maps/address`), for "My location".
  Future<TaxiPlace> getMapAddress(double lat, double lng);
  Future<TaxiRoute> getTaxiRoute(
    ({double lat, double lng}) from,
    ({double lat, double lng}) to,
  );

  // 105.3 Academies with many teachers.
  Future<TeacherPage> listTeachers({
    String? search,
    String? subject,
    int page = 1,
  });
  Future<TeacherDetail> getTeacher(int id);
  Future<void> followTeacher(int id, {required bool follow});
  Future<Paged<TeacherReview>> listTeacherReviews(int id, {int page = 1});
  Future<TeacherReview> rateTeacher(
    int id, {
    required int rating,
    String? text,
  });

  /// Null when the person never applied.
  Future<TeacherApplication?> getTeacherApplication();
  Future<TeacherApplication> applyToTeach({
    required String name,
    required String bio,
    required List<String> subjects,
  });
  Future<TeacherProfile> getTeacherMe();
  Future<TeacherProfile> updateTeacherMe({String? bio, List<String>? subjects});
  Future<TeacherCourses> listTeacherCourses();
  Future<TeacherCourse> getTeacherCourse(int id);
  Future<TeacherCourse> createTeacherCourse(TeacherCourseInput input);
  Future<TeacherCourse> updateTeacherCourse(int id, TeacherCourseInput input);
  Future<TeacherCourse> submitTeacherCourse(int id);
  Future<TeacherCourse> addTeacherSection(int courseId, String title);
  Future<TeacherCourse> addTeacherLesson(
    int courseId,
    TeacherLessonInput input,
  );
  Future<TeacherCourse> deleteTeacherLesson(int courseId, int lessonId);
  Future<ChatUpload> startTeacherUpload({
    required String name,
    required int size,
    required String type,
  });
  Future<ChatUpload> resumeTeacherUpload(String uploadId);
  Future<void> completeTeacherUpload(String uploadId);
  Future<Paged<TeacherQuestion>> listTeacherQuestions({int page = 1});

  /// 112.5 Assignments handed in on the teacher's courses: waiting for a
  /// grade, or [graded].
  Future<Paged<TeacherSubmission>> listTeacherSubmissions({
    bool graded = false,
    int page = 1,
  });

  /// 112.5 Grades an assignment ([score] and a note), or with [sendBack]
  /// returns it for another try with a note.
  Future<TeacherSubmission> gradeTeacherSubmission(
    int id, {
    bool sendBack = false,
    int? score,
    String feedback = '',
    Map<int, int>? rubric,
  });
  Future<TeacherEarnings> getTeacherEarnings(TeacherPeriod period);

  // 105.4 Schools: a student and their parents.
  Future<SchoolMe> getSchoolMe();
  Future<SchoolTimetable> getStudentTimetable(int studentId);
  Future<StudentAttendance> getStudentAttendance(
    int studentId, {
    String? from,
    String? to,
  });
  Future<Paged<Homework>> listStudentHomework(
    int studentId, {
    HomeworkStatus status = HomeworkStatus.due,
    int page = 1,
  });
  Future<Homework> submitHomework(
    int studentId,
    int homeworkId, {
    String text = '',
    String? uploadId,
  });
  Future<StudentGrades> getStudentGrades(int studentId);

  /// 112.5 The student's report card over the school's term.
  Future<ReportCard> getStudentReportCard(int studentId);

  /// 112.5 A class's gradebook over the term, for its teachers.
  Future<ClassGradebook> getClassGradebook(int classId);

  // 113.9 Universities: a student's (and their parents') part.
  Future<UniversityStudent> getUniversityStudent(int studentId);
  Future<UniRegistration> getUniRegistration(int studentId, {int? termId});

  /// Throws `not_allowed_*`, `registration_closed` or `waiting_for_advisor` (409).
  Future<UniRegistration> addUniSection(
    int studentId,
    int sectionId, {
    int? termId,
  });
  Future<UniRegistration> dropUniSection(
    int studentId,
    int sectionId, {
    int? termId,
  });
  Future<UniRegistration> submitUniRegistration(int studentId, {int? termId});
  Future<UniTimetable> getUniTimetable(int studentId, {int? termId});
  Future<UniResults> getUniResults(int studentId);
  Future<UniResults> getUniTranscript(int studentId);
  Future<UniStudyPlan> getUniStudyPlan(int studentId);

  /// 113.9 A lecturer's sections and the students they advise.
  Future<LecturerHome> getLecturerHome({int? termId});
  Future<UniSectionDetail> getLecturerSection(int sectionId);
  Future<UniSectionAttendance> getSectionAttendance(
    int sectionId, {
    String? date,
  });
  Future<UniSectionAttendance> saveSectionAttendance(
    int sectionId,
    String date,
    List<({int studentId, AttendanceStatus status})> items,
  );
  Future<UniSectionDetail> saveSectionGrades(
    int sectionId,
    List<({int studentId, String? grade, double? mark})> items,
  );
  Future<UniSectionDetail> publishSectionResults(int sectionId);
  Future<AdviseeList> listAdvisees({int? termId});
  Future<AdviseeDetail> getAdvisee(int studentId, {int? termId});
  Future<AdviseeDetail> decideAdvisee(
    int studentId, {
    required bool approve,
    String? note,
    int? termId,
  });
  Future<StudentFees> getStudentFees(int studentId);

  /// The school's payment page for the fee.
  Future<String> payStudentFee(int studentId, int feeId);
  Future<Paged<SchoolAnnouncement>> listSchoolAnnouncements({int page = 1});
  Future<ChatUpload> startSchoolUpload({
    required String name,
    required int size,
    required String type,
  });
  Future<ChatUpload> resumeSchoolUpload(String uploadId);
  Future<void> completeSchoolUpload(String uploadId);

  // 105.4 Schools: the school's teachers (the Classroom tab).
  Future<ClassroomMe> getClassroomMe();
  Future<SchoolTimetable> getClassroomTimetable();
  Future<ClassAttendance> getClassAttendance(int classId, {String? date});
  Future<ClassAttendance> saveClassAttendance(
    int classId,
    String date,
    List<({int studentId, AttendanceStatus status, String? note})> items,
  );
  Future<Paged<ClassroomHomework>> listClassroomHomework({
    int? classId,
    int page = 1,
  });
  Future<ClassroomHomework> giveHomework(HomeworkInput input);
  Future<ClassroomHomeworkDetail> getClassroomHomework(int id);
  Future<ClassroomHomeworkDetail> markHomework(
    int homeworkId,
    int studentId, {
    required String mark,
    String? feedback,
  });
  Future<Paged<SchoolAssessment>> listClassroomAssessments({
    int? classId,
    int page = 1,
  });
  Future<SchoolAssessment> createAssessment(AssessmentInput input);
  Future<AssessmentScores> getAssessmentScores(int id);
  Future<AssessmentScores> saveAssessmentScores(
    int id,
    List<({int studentId, double? score})> items,
  );
  Future<SchoolAnnouncement> postClassAnnouncement(
    int classId, {
    required String title,
    required String body,
  });

  // 113.5 The syllabus and the teachers' reports to the school.
  Future<List<SchoolStudent>> listClassStudents(int classId);
  Future<ClassSyllabus> getClassSyllabus(int classId);
  Future<ClassSyllabus> markTopicCovered(
    int classId,
    int topicId, {
    String? coveredOn,
    String? note,
  });
  Future<ClassSyllabus> unmarkTopicCovered(int classId, int topicId);
  Future<List<ReportTemplate>> listReportTemplates();
  Future<Paged<TeacherReport>> listTeacherReports({
    ReportStatus? status,
    int? studentId,
    int page = 1,
  });
  Future<TeacherReport> getTeacherReport(int id);
  Future<TeacherReport> createTeacherReport(ReportInput input);
  Future<TeacherReport> updateTeacherReport(int id, ReportInput input);
  Future<void> deleteTeacherReport(int id);
  Future<TeacherReport> sendTeacherReport(int id, {String? note});

  /// The teachers' reports the school shared with a student's parents.
  Future<List<SharedReport>> listSharedReports(int studentId);

  // 113.2 Checking in and out at the school.
  Future<CheckinToday> getCheckinToday();

  /// [action] `in` or `out`, with the gate's [code], the phone's position,
  /// or both, as the school's methods ask.
  Future<CheckinResult> checkIn({
    required String action,
    String? code,
    double? lat,
    double? lng,
  });
  Future<CheckinMonth> getCheckinHistory({String? month});
  Future<CheckinMonth> getStudentCheckins(int studentId, {String? month});

  // 113.3 The school's teachers and staff.
  Future<StaffMe> getStaffMe();
  Future<Paged<LeaveRequest>> listLeaveRequests({int page = 1});
  Future<LeaveRequest> requestLeave(LeaveInput input);
  Future<void> withdrawLeaveRequest(int id);
  Future<Paged<SchoolAnnouncement>> listStaffAnnouncements({int page = 1});
  // 113.12 Their own payslips (recorded by hand) and advances.
  Future<PayslipPage> listPayslips({int page = 1});
  Future<Payslip> getPayslip(int id);

  // 113.4 The parent's area: the children, each child's day, permission
  // slips, absence excuses and who picks the child up.
  Future<ParentMe> getParentMe();
  Future<ChildDay> getChildDay(int studentId);
  Future<Paged<PermissionSlip>> listPermissionSlips({
    int? studentId,
    int page = 1,
  });
  Future<PermissionSlip> answerPermissionSlip(
    int slipId, {
    required int studentId,
    required SlipAnswer answer,
    required String signedName,
  });
  Future<List<AbsenceExcuse>> listAbsenceExcuses(int studentId);

  /// For [startsOn] to [endsOn] (the first day when null), with a photo or
  /// PDF ([uploadId], from `/school/uploads`).
  Future<AbsenceExcuse> sendAbsenceExcuse(
    int studentId, {
    required String startsOn,
    String? endsOn,
    required String reason,
    String? uploadId,
  });
  Future<void> withdrawAbsenceExcuse(int excuseId);
  Future<ChildPickup> getChildPickup(int studentId);
  Future<ChildPickup> saveChildPickup(
    int studentId,
    List<PickupPersonInput> people,
  );
  Future<ChildPickup> savePickupNote(
    int studentId, {
    String? date,
    required String name,
    String? relation,
    String? phone,
    String? note,
  });
  Future<ChildPickup> deletePickupNote(int studentId, {String? date});

  // 113.6 Messages between teachers and families.
  Future<SchoolMessages> getSchoolMessages();

  /// The conversation with a contact (a Chat conversation), made the first time.
  Future<String> openSchoolConversation(int personId);

  /// The same text to each parent (or student) of a class, one by one.
  Future<({int sent, int notInApp})> messageClass(
    int classId, {
    required ClassAudience to,
    required String clientId,
    required String text,
  });

  // 113.10 The school bus: a family's view, and the bus's crew.
  Future<List<StudentBusTrip>> getStudentBus(int studentId);
  Future<List<BusCrewRoute>> listBusCrewRoutes();
  Future<BusRun> startBusRun(int routeId, BusTrip trip);
  Future<BusRun> getBusRun(int runId);
  Future<void> sendBusLocation(
    int runId,
    double lat,
    double lng, {
    double? accuracy,
  });
  Future<BusRider> markBusRider(int runId, int studentId, BusMarkStatus status);
  Future<BusRun> endBusRun(int runId);

  // 113.11 The library.
  Future<LibraryBookPage> listLibraryBooks({
    String? query,
    String? category,
    int page = 1,
  });
  Future<LibraryBookDetail> getLibraryBook(int bookId);
  Future<LibraryHold> holdLibraryBook(int bookId, {int? personId});
  Future<void> cancelLibraryHold(int holdId);
  Future<LibraryLoans> listLibraryLoans({int? personId});

  // 113.8 The calendar, the exams' timetable and behaviour.
  /// The calendar the person sees from [from] to [to], or one student's.
  Future<SchoolCalendar> getSchoolCalendar({
    required String from,
    required String to,
    int? studentId,
  });
  Future<ExamLists> getStudentExams(int studentId);
  Future<StudentBehaviour> getStudentBehaviour(int studentId, {int page = 1});
  Future<ExamLists> listClassroomExams({int? classId});
  Future<List<BehaviourCategory>> listBehaviourCategories();
  Future<ClassBehaviour> getClassBehaviour(int classId, {int? studentId});
  Future<BehaviourNote> writeBehaviour({
    required int studentId,
    required int categoryId,
    String? note,
  });
  Future<void> deleteBehaviour(int noteId);
}

/// [YallappApi] over HTTP.
class HttpYallappApi implements YallappApi {
  HttpYallappApi({
    required this._dio,
    required this._refreshDio,
    required this.platform,
    required this.appVersion,
    String Function()? language,
    this.preview = false,
    this.appType,
    Dio? authDio,
    this.authBaseUrl,
  }) : _language = language ?? (() => 'en'),
       _authDio = authDio,
       _yallappAuth = authDio != null && authBaseUrl != null;

  /// 34 The build's `auth_base_url`: Yallapp signs people in to this app on
  /// its own API. Null when the API signs people in (or on Yallapp's hosted
  /// API, which does both).
  final String? authBaseUrl;

  /// 34 Sends sign-in, the account and its devices: to Yallapp when it signs
  /// people in (`Config.auth.provider: yallapp`), else to the same API as the
  /// content. Null in tests that need only one API.
  final Dio? _authDio;

  /// 34 Whether sign-in and the account go to Yallapp now, as the last
  /// `/config` said (the build's `auth_base_url` until then).
  bool _yallappAuth;

  /// 34 Whether Yallapp signs people in (after `getConfig`).
  bool get yallappSignsIn => _yallappAuth;

  Dio get _accountDio => _authDio ?? _dio;

  /// 30 Sent with `/pages`, so a site's default pages are built for this
  /// app's type (not for whatever plugins the site has).
  final AppType? appType;

  /// 17 The app preview on the web: sign-in asks for the store review number
  /// only (`preview: true`) and checkout never opens.
  final bool preview;

  final Dio _dio;

  /// The language sent as `Accept-Language`; cached pages are per language.
  final String Function() _language;

  /// Used only for `POST /auth/refresh`, without the auth interceptor.
  final Dio _refreshDio;
  final DevicePlatform platform;
  final String appVersion;

  static const _public = AuthMode.none;
  static const _optional = AuthMode.optional;
  static const _required = AuthMode.required;

  Future<T> _call<T>(
    Future<Response<dynamic>> Function() send,
    T Function(dynamic data) parse,
  ) async {
    final Response<dynamic> response;
    try {
      response = await send();
    } on DioException catch (e) {
      throw ApiException.fromDio(e);
    }
    try {
      return parse(response.data);
    } on FormatException catch (e) {
      throw ApiException(
        code: ApiException.invalidResponse,
        message: currentL10n.errorInvalidResponse,
        statusCode: response.statusCode,
        details: {'reason': e.message},
      );
    }
  }

  /// [account]: sign-in, the account and its devices (34: Yallapp's when it
  /// signs people in).
  Future<T> _get<T>(
    String path,
    AuthMode auth,
    T Function(Json json) parse, {
    Map<String, dynamic>? query,
    bool account = false,
  }) => _call(
    () => (account ? _accountDio : _dio).get<dynamic>(
      path,
      queryParameters: query,
      options: authOptions(auth),
    ),
    (data) => parse(asJson(data)),
  );

  Future<T> _send<T>(
    String method,
    String path,
    AuthMode auth,
    T Function(dynamic data) parse, {
    Object? body,
    Map<String, dynamic>? query,
    bool account = false,
  }) => _call(
    () => (account ? _accountDio : _dio).request<dynamic>(
      path,
      data: body,
      queryParameters: query,
      options: authOptions(auth, Options(method: method)),
    ),
    parse,
  );

  static void _ignore(dynamic _) {}

  @override
  Future<AppConfig> getConfig() async {
    final query = {'platform': platform.name, 'app_version': appVersion};
    final json = await _get('/config', _public, (json) => json, query: query);
    final authDio = _authDio;
    final authBase = _yallappAuthBase(json);
    if (authDio == null || authBase == null) {
      _routeAuth(null);
      return _parseConfig(json);
    }
    // 34 Yallapp signs people in: its /config has the sign-in rules.
    final Json yallapp;
    try {
      yallapp = await _call(
        () => authDio.get<dynamic>(
          '${_trimSlash(authBase)}/config',
          queryParameters: query,
          options: authOptions(_public),
        ),
        asJson,
      );
    } on ApiException catch (e) {
      // The owner went back to their own API's sign-in.
      if (e.statusCode == 404) {
        _routeAuth(null);
        return _parseConfig(json);
      }
      rethrow;
    }
    final auth = yallapp['auth'];
    if (auth is Map && auth['provider'] == 'yallapp') {
      _routeAuth(authBase);
      // 118.3 A Studio app's sign-in screen and account menu come with it.
      final screens = yallapp['screens'];
      return _parseConfig({
        ...json,
        'auth': auth,
        if (screens is Map) 'screens': screens,
      });
    }
    _routeAuth(null);
    return _parseConfig(json);
  }

  /// 34 Where Yallapp signs people in to this app: the build's
  /// `auth_base_url`, else what the API's own `/config` says (for apps built
  /// before the owner chose it). Null when the API signs people in.
  String? _yallappAuthBase(Json config) {
    final fromBuild = authBaseUrl?.trim() ?? '';
    if (fromBuild.isNotEmpty) return fromBuild;
    final auth = config['auth'];
    if (auth is! Map || auth['provider'] != 'yallapp') return null;
    final base = auth['base_url'];
    return base is String && base.startsWith('https://') ? base : null;
  }

  /// 34 Sends sign-in, the account and token refreshes to [base] (Yallapp),
  /// or with null to the same API as the content.
  void _routeAuth(String? base) {
    final authDio = _authDio;
    if (authDio == null) return;
    final target = base == null ? _dio.options.baseUrl : _trimSlash(base);
    authDio.options.baseUrl = target;
    _refreshDio.options.baseUrl = target;
    _yallappAuth = base != null;
  }

  static String _trimSlash(String url) => url.replaceFirst(RegExp(r'/+$'), '');

  AppConfig _parseConfig(Json json) {
    try {
      return AppConfig.fromJson(json);
    } on FormatException catch (e) {
      throw ApiException(
        code: ApiException.invalidResponse,
        message: currentL10n.errorInvalidResponse,
        statusCode: 200,
        details: {'reason': e.message},
      );
    }
  }

  @override
  Future<List<HomeSection>> getHome() => _get(
    '/home',
    _optional,
    (json) => reqListOf(json, 'sections', HomeSection.fromJson),
  );

  Navigation? _pages;
  String? _pagesTag;
  String? _pagesLanguage;

  static bool _pagesStatus(int? status) =>
      status != null && ((status >= 200 && status < 300) || status == 304);

  @override
  Future<Navigation?> getPages() async {
    final language = _language();
    final cached = _pagesLanguage == language ? _pages : null;
    final Response<dynamic> response;
    try {
      response = await _dio.get<dynamic>(
        '/pages',
        queryParameters: _pagesQuery,
        options: authOptions(
          _optional,
          Options(
            headers: {
              // In a browser (the app preview) the browser's own cache
              // revalidates; this header would need the site's permission.
              if (cached != null && !kIsWeb)
                'If-None-Match': _pagesTag ?? cached.version,
            },
            validateStatus: _pagesStatus,
          ),
        ),
      );
    } on DioException catch (e) {
      final status = e.response?.statusCode;
      if (status == 404 || status == 501) {
        _pages = null;
        return null;
      }
      throw ApiException.fromDio(e);
    }
    if (response.statusCode == 304) {
      if (cached != null) return cached;
      // Nothing cached to reuse: ask again for the full answer.
      _pagesTag = null;
      _pages = null;
      return getPages();
    }
    final navigation = await _call(
      () async => response,
      (data) => Navigation.fromJson(asJson(data)),
    );
    _pages = navigation;
    _pagesTag = response.headers.value('etag') ?? navigation.version;
    _pagesLanguage = language;
    return navigation;
  }

  @override
  Future<AppPage> getPage(String slug) => _get(
    '/pages/${Uri.encodeComponent(slug)}',
    _optional,
    AppPage.fromJson,
    query: _pagesQuery,
  );

  @override
  Future<void> sendFormAnswers(
    String slug,
    String blockId,
    Map<String, String> answers,
  ) => _send(
    'POST',
    '/forms/${Uri.encodeComponent(slug)}/${Uri.encodeComponent(blockId)}',
    _optional,
    _ignore,
    body: {'answers': answers},
  );

  Map<String, String> get _pagesQuery => {
    'platform': platform.name,
    if (appType != null) 'app_type': appType!.wire,
  };

  @override
  Future<OtpRequestResult> requestOtp({
    required String countryCode,
    required String phone,
  }) => _send(
    'POST',
    '/auth/otp/request',
    _public,
    (data) => OtpRequestResult.fromJson(asJson(data)),
    body: {
      'country_code': countryCode,
      'phone': phone,
      if (preview) 'preview': true,
    },
    account: true,
  );

  /// 17 What the preview shows instead of opening a checkout.
  Future<CheckoutLink> _noCheckoutInPreview() => Future.error(
    ApiException(
      code: ApiException.previewUnavailable,
      message: currentL10n.previewCheckoutNote,
    ),
  );

  @override
  Future<VerifyResult> verifyOtp({
    required String requestId,
    required String code,
    required DeviceInput device,
    bool reset = false,
  }) => _send(
    'POST',
    '/auth/otp/verify',
    _public,
    (data) => VerifyResult.fromJson(asJson(data)),
    body: {
      'request_id': requestId,
      'code': code,
      'device': device.toJson(),
      if (reset) 'purpose': 'reset',
    },
    account: true,
  );

  @override
  Future<OtpRequestResult> requestEmailCode({
    required String email,
    bool reset = false,
  }) => _send(
    'POST',
    '/auth/email/request',
    _public,
    (data) => OtpRequestResult.fromJson(asJson(data)),
    body: {
      'email': email,
      if (preview) 'preview': true,
      if (reset) 'purpose': 'reset',
    },
    account: true,
  );

  @override
  Future<Session> signInWithPassword({
    String? email,
    String? countryCode,
    String? phone,
    String? username,
    required String password,
    required DeviceInput device,
  }) => _send(
    'POST',
    '/auth/password',
    _public,
    (data) => Session.fromJson(asJson(data)),
    body: {
      'email': ?email,
      if (phone != null) ...{'country_code': countryCode, 'phone': phone},
      'username': ?username,
      'password': password,
      'device': device.toJson(),
      if (preview) 'preview': true,
    },
    account: true,
  );

  @override
  Future<Session> signInAsReviewer({
    required int build,
    required DeviceInput device,
  }) => _send(
    'POST',
    '/auth/review',
    _public,
    (data) => Session.fromJson(asJson(data)),
    body: {'build': build, 'device': device.toJson()},
    account: true,
  );

  @override
  Future<Session> resetPassword({
    required String resetToken,
    required String password,
    required DeviceInput device,
  }) => _send(
    'POST',
    '/auth/password/reset',
    _public,
    (data) => Session.fromJson(asJson(data)),
    body: {
      'reset_token': resetToken,
      'password': password,
      'device': device.toJson(),
    },
    account: true,
  );

  @override
  Future<void> changePassword({
    required String currentPassword,
    required String password,
  }) => _send(
    'PUT',
    '/me/password',
    _required,
    _ignore,
    body: {'current_password': currentPassword, 'password': password},
    account: true,
  );

  @override
  Future<Session> register(RegisterInput input) => _send(
    'POST',
    '/auth/register',
    _public,
    (data) => Session.fromJson(asJson(data)),
    body: input.toJson(),
    account: true,
  );

  @override
  Future<Tokens> refreshTokens(String refreshToken) => _call(
    () => _refreshDio.post<dynamic>(
      '/auth/refresh',
      data: {'refresh_token': refreshToken},
    ),
    (data) => Tokens.fromJson(asJson(data)),
  );

  @override
  Future<void> logout() =>
      _send('POST', '/auth/logout', _required, _ignore, account: true);

  @override
  Future<CouponCheck> checkCourseCoupon(int courseId, String code) => _send(
    'POST',
    '/courses/$courseId/coupon',
    _required,
    (data) => CouponCheck.fromJson(asJson(data)),
    body: {'code': code},
  );

  @override
  Future<CheckoutLink> createCheckoutLink(int courseId, {String? coupon}) =>
      _checkoutLink({'course_id': courseId, 'coupon': ?coupon});

  @override
  Future<List<Bundle>> listBundles() => _get(
    '/bundles',
    _optional,
    (json) => reqListOf(json, 'items', Bundle.fromJson),
  );

  @override
  Future<BundleDetail> getBundle(int bundleId) => _get(
    '/bundles/$bundleId',
    _optional,
    BundleDetail.fromJson,
    query: {'platform': platform.name},
  );

  @override
  Future<CheckoutLink> createBundleCheckoutLink(
    int bundleId, {
    String? coupon,
  }) => _checkoutLink({'bundle_id': bundleId, 'coupon': ?coupon});

  @override
  Future<CouponCheck> checkBundleCoupon(int bundleId, String code) => _send(
    'POST',
    '/bundles/$bundleId/coupon',
    _required,
    (data) => CouponCheck.fromJson(asJson(data)),
    body: {'code': code},
  );

  /// `POST /auth/checkout-link` for a course or 113.1 a bundle.
  @override
  Future<CourseCart> quoteCourseCart(List<int> courseIds, {String? coupon}) =>
      _send(
        'POST',
        '/courses/cart',
        _required,
        (data) => CourseCart.fromJson(asJson(data)),
        body: {'course_ids': courseIds, 'coupon': ?coupon},
        query: {'platform': platform.name},
      );

  @override
  Future<CheckoutLink> createCourseCartCheckoutLink(
    List<int> courseIds, {
    String? coupon,
    String? cardId,
  }) => _checkoutLink({
    'course_ids': courseIds,
    'coupon': ?coupon,
    'card_id': ?cardId,
  }, path: '/courses/cart/checkout-link');

  @override
  Future<List<SavedCard>> listSavedCards() => _get(
    '/me/cards',
    _required,
    (json) => listOf(json, 'items', SavedCard.fromJson),
  );

  Future<CheckoutLink> _checkoutLink(
    Map<String, Object> body, {
    String path = '/auth/checkout-link',
  }) {
    if (platform != DevicePlatform.android) {
      // iOS never shows or opens a purchase flow (Apple's digital goods rule).
      return Future.error(
        ApiException(
          code: ApiException.purchaseNotAllowed,
          message: currentL10n.errorPurchaseNotAllowed,
        ),
      );
    }
    if (preview) return _noCheckoutInPreview();
    return _send(
      'POST',
      path,
      _required,
      (data) => CheckoutLink.fromJson(asJson(data)),
      body: body,
      query: {'platform': platform.name},
    );
  }

  @override
  Future<LinkResolution> resolveLink(String url) => _get(
    '/links/resolve',
    _public,
    LinkResolution.fromJson,
    query: {'url': url},
  );

  @override
  Future<WebLink> createWebLink(String url, {bool appView = false}) => _send(
    'POST',
    '/auth/web-link',
    _required,
    (data) => WebLink.fromJson(asJson(data)),
    body: {'url': url, if (appView) 'app_view': true},
  );

  @override
  Future<User> getMe() => _get('/me', _required, User.fromJson, account: true);

  @override
  Future<User> updateMe({String? name, String? email, String? city}) => _send(
    'PATCH',
    '/me',
    _required,
    (data) => User.fromJson(asJson(data)),
    body: {'name': ?name, 'email': ?email, 'city': ?city},
    account: true,
  );

  @override
  Future<void> deleteMe() async {
    // 34 Yallapp signs people in: the client's API deletes its own data
    // first (404 or 405 when it keeps none), then Yallapp the account.
    // 49 Whatever the client's API answers (an error, no answer), Yallapp
    // still deletes the account and sends the client's API a signed notice,
    // retried until it's received: a person is never stuck with an account
    // they asked to delete.
    if (_yallappAuth && _authDio != null) {
      try {
        await _send('DELETE', '/me', _required, _ignore);
      } on ApiException {
        // Yallapp's notice tells the client's API.
      }
    }
    await _send('DELETE', '/me', _required, _ignore, account: true);
  }

  @override
  Future<DeviceList> listDevices() =>
      _get('/me/devices', _required, DeviceList.fromJson, account: true);

  @override
  Future<void> removeDevice(String deviceId) => _send(
    'DELETE',
    '/me/devices/${Uri.encodeComponent(deviceId)}',
    _required,
    _ignore,
    account: true,
  );

  @override
  Future<void> setPushToken(
    String token,
    NotificationPreferences preferences, {
    PushProvider provider = PushProvider.fcm,
    String? language,
    AppRole? role,
  }) => _send(
    'PUT',
    '/me/push-token',
    _required,
    _ignore,
    body: {
      'token': token,
      // 36 fcm or hms: the site sends each token through its own service.
      'provider': provider.name,
      'preferences': preferences.toJson(),
      // 85.1 The language the app shows, for campaigns to the people who read it.
      'language': ?language,
      // 112.3 Which of the company's apps this is: each gets its own pushes.
      'role': ?role?.name,
    },
  );

  @override
  Future<List<Category>> listCategories() => _get(
    '/categories',
    _public,
    (json) => reqListOf(json, 'items', Category.fromJson),
  );

  @override
  Future<Paged<CourseSummary>> listCourses(CourseQuery query) => _get(
    '/courses',
    _optional,
    (json) => Paged.fromJson(json, CourseSummary.fromJson),
    query: query.toQuery(),
  );

  @override
  Future<CourseDetail> getCourse(int courseId) => _get(
    '/courses/$courseId',
    _optional,
    CourseDetail.fromJson,
    query: {'platform': platform.name},
  );

  @override
  Future<List<Topic>> getCurriculum(int courseId) => _get(
    '/courses/$courseId/curriculum',
    _optional,
    (json) => reqListOf(json, 'topics', Topic.fromJson),
  );

  @override
  Future<Enrollment> enrollFree(int courseId) => _send(
    'POST',
    '/courses/$courseId/enroll',
    _required,
    (data) => Enrollment.fromJson(asJson(data)),
  );

  @override
  Future<Progress> restartCourse(int courseId) => _send(
    'POST',
    '/courses/$courseId/restart',
    _required,
    (data) => Progress.fromJson(asJson(data)),
  );

  @override
  Future<Paged<MyCourse>> listMyCourses({
    MyCoursesStatus status = MyCoursesStatus.inProgress,
    int page = 1,
  }) => _get(
    '/me/courses',
    _required,
    (json) => Paged.fromJson(json, MyCourse.fromJson),
    query: {
      'status': status == MyCoursesStatus.inProgress
          ? 'in_progress'
          : 'completed',
      'page': page,
      'per_page': 20,
    },
  );

  @override
  Future<List<CourseSummary>> listWishlist() => _get(
    '/me/wishlist',
    _required,
    (json) => reqListOf(json, 'items', CourseSummary.fromJson),
  );

  @override
  Future<void> addToWishlist(int courseId) =>
      _send('PUT', '/me/wishlist/$courseId', _required, _ignore);

  @override
  Future<void> removeFromWishlist(int courseId) =>
      _send('DELETE', '/me/wishlist/$courseId', _required, _ignore);

  @override
  Future<Lesson> getLesson(int lessonId) =>
      _get('/lessons/$lessonId', _optional, Lesson.fromJson);

  @override
  Future<void> saveLessonProgress(
    int lessonId, {
    required int positionSeconds,
    required double watchedPercent,
  }) => _send(
    'PUT',
    '/lessons/$lessonId/progress',
    _required,
    _ignore,
    body: {
      'position_seconds': positionSeconds < 0 ? 0 : positionSeconds,
      'watched_percent': double.parse(
        watchedPercent.clamp(0, 100).toStringAsFixed(1),
      ),
    },
  );

  @override
  Future<Progress> completeLesson(int lessonId) => _send(
    'POST',
    '/lessons/$lessonId/complete',
    _required,
    (data) => Progress.fromJson(asJson(data)),
  );

  @override
  Future<LessonDownload> downloadLesson(int lessonId) => _send(
    'POST',
    '/lessons/$lessonId/download',
    _required,
    (data) => LessonDownload.fromJson(asJson(data)),
  );

  @override
  Future<DownloadCheck> checkDownloads(List<int> lessonIds) => _send(
    'POST',
    '/me/downloads/check',
    _required,
    (data) => DownloadCheck.fromJson(asJson(data)),
    body: {'lesson_ids': lessonIds},
  );

  @override
  Future<Quiz> getQuiz(int quizId) =>
      _get('/quizzes/$quizId', _required, Quiz.fromJson);

  @override
  Future<Attempt> startAttempt(int quizId) => _send(
    'POST',
    '/quizzes/$quizId/attempts',
    _required,
    (data) => Attempt.fromJson(asJson(data)),
  );

  @override
  Future<AttemptResult> submitAttempt(
    int quizId,
    int attemptId,
    List<AnswerInput> answers,
  ) => _send(
    'POST',
    '/quizzes/$quizId/attempts/$attemptId/submit',
    _required,
    (data) => AttemptResult.fromJson(asJson(data)),
    body: {
      'answers': [for (final a in answers) a.toJson()],
    },
  );

  @override
  Future<Paged<AttemptResult>> listMyAttempts({int page = 1}) => _get(
    '/me/quiz-attempts',
    _required,
    (json) => Paged.fromJson(json, AttemptResult.fromJson),
    query: {'page': page, 'per_page': 20},
  );

  @override
  Future<List<Certificate>> listCertificates() => _get(
    '/me/certificates',
    _required,
    (json) => reqListOf(json, 'items', Certificate.fromJson),
  );

  @override
  Future<Assignment> getAssignment(int assignmentId) =>
      _get('/assignments/$assignmentId', _required, Assignment.fromJson);

  @override
  Future<Assignment> submitAssignment(
    int assignmentId, {
    String text = '',
    String? uploadId,
  }) => _send(
    'PUT',
    '/assignments/$assignmentId/submission',
    _required,
    (data) => Assignment.fromJson(asJson(data)),
    body: {'text': text, 'upload_id': ?uploadId},
  );

  @override
  Future<ChatUpload> startCourseUpload({
    required String name,
    required int size,
    required String type,
  }) => _send(
    'POST',
    '/course-uploads',
    _required,
    (data) => ChatUpload.fromJson(asJson(data)),
    body: {'name': name, 'size': size, 'type': type},
  );

  @override
  Future<ChatUpload> resumeCourseUpload(String uploadId) => _send(
    'POST',
    '/course-uploads/${Uri.encodeComponent(uploadId)}/resume',
    _required,
    (data) => ChatUpload.fromJson(asJson(data)),
  );

  @override
  Future<void> completeCourseUpload(String uploadId) => _send(
    'POST',
    '/course-uploads/${Uri.encodeComponent(uploadId)}/complete',
    _required,
    _ignore,
  );

  @override
  Future<LiveSession> getLiveSession(int liveId) =>
      _get('/live-sessions/$liveId', _required, LiveSession.fromJson);

  @override
  Future<Paged<LiveSession>> listMyLiveSessions({
    bool past = false,
    int page = 1,
  }) => _get(
    '/me/live-sessions',
    _required,
    (json) => Paged.fromJson(json, LiveSession.fromJson),
    query: {'when': past ? 'past' : 'upcoming', 'page': page, 'per_page': 20},
  );

  @override
  Future<List<SiteSubscription>> listSubscriptions() => _get(
    '/me/subscriptions',
    _required,
    (json) => reqListOf(json, 'items', SiteSubscription.fromJson),
  );

  @override
  Future<NotificationPage> listNotifications({
    int page = 1,
    int perPage = 20,
  }) => _get(
    '/me/notifications',
    _required,
    NotificationPage.fromJson,
    query: {'page': page, 'per_page': perPage},
  );

  @override
  Future<void> markNotificationsRead() =>
      _send('POST', '/me/notifications/read', _required, _ignore);

  @override
  Future<void> setCart(int items) =>
      _send('PUT', '/me/cart', _required, _ignore, body: {'items': items});

  @override
  Future<ChatSession> startChatSession() => _send(
    'POST',
    '/chat/session',
    _required,
    (data) => ChatSession.fromJson(asJson(data)),
  );

  @override
  Future<ChatSession> startBillingSession() => _send(
    'POST',
    '/billing/session',
    _required,
    (data) => ChatSession.fromJson(asJson(data)),
  );

  @override
  Future<Paged<Order>> listOrders({int page = 1}) => _get(
    '/me/orders',
    _required,
    (json) => Paged.fromJson(json, Order.fromJson),
    query: {'page': page, 'per_page': 20},
  );

  @override
  Future<Order> getOrder(int orderId) =>
      _get('/me/orders/$orderId', _required, Order.fromJson);

  @override
  Future<Order> requestReturn(
    int orderId, {
    required ReturnReason reason,
    String? note,
  }) => _send(
    'POST',
    '/me/orders/$orderId/return',
    _required,
    (data) => Order.fromJson(asJson(data)),
    body: {
      'reason': snake(reason),
      if (note != null && note.trim().isNotEmpty) 'note': note.trim(),
    },
  );

  @override
  Future<ReviewPage> listReviews(int courseId, {int page = 1}) => _get(
    '/courses/$courseId/reviews',
    _optional,
    ReviewPage.fromJson,
    query: {'page': page, 'per_page': 20},
  );

  @override
  Future<Review> saveMyReview(
    int courseId, {
    required int rating,
    String text = '',
  }) => _send(
    'PUT',
    '/courses/$courseId/reviews/mine',
    _required,
    (data) => Review.fromJson(asJson(data)),
    body: {'rating': rating.clamp(1, 5), 'text': text.trim()},
  );

  @override
  Future<Paged<CourseQuestion>> listQuestions(
    int courseId, {
    int page = 1,
    int? lessonId,
  }) => _get(
    '/courses/$courseId/questions',
    _required,
    (json) => Paged.fromJson(json, CourseQuestion.fromJson),
    query: {'page': page, 'per_page': 20, 'lesson_id': ?lessonId},
  );

  @override
  Future<CourseQuestion> askQuestion(
    int courseId,
    String text, {
    int? lessonId,
  }) => _send(
    'POST',
    '/courses/$courseId/questions',
    _required,
    (data) => CourseQuestion.fromJson(asJson(data)),
    body: {'text': text.trim(), 'lesson_id': ?lessonId},
  );

  @override
  Future<void> pinQuestion(int questionId, {required bool pinned}) => _send(
    'PUT',
    '/questions/$questionId/pin',
    _required,
    _ignore,
    body: {'pinned': pinned},
  );

  @override
  Future<void> deleteQuestion(int questionId) =>
      _send('DELETE', '/questions/$questionId', _required, _ignore);

  @override
  Future<void> deleteAnswer(int questionId, int answerId) => _send(
    'DELETE',
    '/questions/$questionId/answers/$answerId',
    _required,
    _ignore,
  );

  @override
  Future<List<LearningPath>> listLearningPaths() => _get(
    '/learning-paths',
    _optional,
    (json) => reqListOf(json, 'items', LearningPath.fromJson),
  );

  @override
  Future<LearningPath> getLearningPath(int pathId) =>
      _get('/learning-paths/$pathId', _optional, LearningPath.fromJson);

  @override
  Future<Achievements> getAchievements() =>
      _get('/me/achievements', _required, Achievements.fromJson);

  @override
  Future<LearningTime> getLearningTime() =>
      _get('/me/learning-time', _required, LearningTime.fromJson);

  @override
  Future<void> addLearningTime(int courseId, int seconds) => _send(
    'POST',
    '/me/learning-time',
    _required,
    _ignore,
    body: {'course_id': courseId, 'seconds': seconds.clamp(1, 300)},
  );

  @override
  Future<Leaderboard> getLeaderboard(int courseId, {bool cohort = false}) =>
      _get(
        '/courses/$courseId/leaderboard',
        _required,
        Leaderboard.fromJson,
        query: {'scope': cohort ? 'cohort' : 'course'},
      );

  @override
  Future<CourseNotes> listCourseNotes(int courseId) =>
      _get('/courses/$courseId/notes', _required, CourseNotes.fromJson);

  @override
  Future<LessonNotes> listLessonNotes(int lessonId) =>
      _get('/lessons/$lessonId/notes', _required, LessonNotes.fromJson);

  @override
  Future<LessonNote> addLessonNote(
    int lessonId,
    String text, {
    int? positionSeconds,
  }) => _send(
    'POST',
    '/lessons/$lessonId/notes',
    _required,
    (data) => LessonNote.fromJson(asJson(data)),
    body: {'text': text.trim(), 'position_seconds': ?positionSeconds},
  );

  @override
  Future<LessonNote> editLessonNote(int noteId, String text) => _send(
    'PATCH',
    '/notes/$noteId',
    _required,
    (data) => LessonNote.fromJson(asJson(data)),
    body: {'text': text.trim()},
  );

  @override
  Future<void> deleteLessonNote(int noteId) =>
      _send('DELETE', '/notes/$noteId', _required, _ignore);

  @override
  Future<void> setLessonBookmark(int lessonId, {required bool on}) => _send(
    on ? 'PUT' : 'DELETE',
    '/lessons/$lessonId/bookmark',
    _required,
    _ignore,
  );

  @override
  Future<QuestionThread> getQuestion(int questionId) =>
      _get('/questions/$questionId', _required, QuestionThread.fromJson);

  @override
  Future<QuestionAnswer> answerQuestion(int questionId, String text) => _send(
    'POST',
    '/questions/$questionId/answers',
    _required,
    (data) => QuestionAnswer.fromJson(asJson(data)),
    body: {'text': text.trim()},
  );

  @override
  Future<List<StoreHomeSection>> getStoreHome() => _get(
    '/store/home',
    _public,
    (json) => reqListOf(json, 'sections', StoreHomeSection.fromJson),
  );

  @override
  Future<CurrencyList> listCurrencies() =>
      _get('/currencies', _public, CurrencyList.fromJson);

  @override
  Future<List<ProductCategory>> listProductCategories() => _get(
    '/store/categories',
    _public,
    (json) => reqListOf(json, 'items', ProductCategory.fromJson),
  );

  @override
  Future<Paged<ProductSummary>> listProducts(ProductQuery query) => _get(
    '/store/products',
    _public,
    (json) => Paged.fromJson(json, ProductSummary.fromJson),
    query: query.toQuery(),
  );

  @override
  Future<ProductDetail> getProduct(int productId) =>
      // 212 Signed in when the customer is: their review, what they wait for.
      _get('/store/products/$productId', _optional, ProductDetail.fromJson);

  @override
  Future<List<StoreVendor>> listStoreVendors() => _get(
    '/store/vendors',
    _public,
    (json) => StoreVendor.listFrom(json['vendors']),
  );

  @override
  Future<StoreVendor> getStoreVendor(int vendorId) => _get(
    '/store/vendors/$vendorId',
    _public,
    (json) =>
        StoreVendor.tryParse(json['vendor']) ??
        (throw const FormatException('vendor')),
  );

  @override
  Future<StoreWheel> getStoreWheel() =>
      // Signed in when the customer is: whether they can spin, their last spin.
      _get('/store/wheel', _optional, StoreWheel.fromJson);

  @override
  Future<WheelSpin> spinStoreWheel() => _send(
    'POST',
    '/me/wheel/spin',
    _required,
    (data) => WheelSpin.fromJson(asJson(data)),
    body: const <String, Object?>{},
  );

  @override
  Future<StoreGroup> getStoreGroup(int groupId) =>
      // Signed in when the customer is: their part of it.
      _get('/store/groups/$groupId', _optional, StoreGroup.fromJson);

  @override
  Future<List<StoreGroup>> listMyGroups() =>
      _get('/me/groups', _required, StoreGroup.listFrom);

  @override
  Future<StoreGroup> joinGroup({
    required int dealId,
    int quantity = 1,
    DeliveryPlace? place,
  }) => _send(
    'POST',
    '/me/groups',
    _required,
    (data) => StoreGroup.fromJson(asJson(data)),
    body: {
      'deal_id': dealId,
      'quantity': quantity,
      // Where the order goes, as at checkout (`ProductGroupDeal.needs_place`).
      if (place != null && !place.isEmpty) 'place': place.toJson(),
    },
  );

  @override
  Future<StoreGroup?> leaveGroup(int groupId) => _send(
    'DELETE',
    '/me/groups/$groupId',
    _required,
    (data) => switch (asJson(data)['group']) {
      final Map group => StoreGroup.fromJson(asJson(group)),
      _ => null,
    },
  );

  @override
  Future<StoreLives> getStoreLives() =>
      // Signed in when the customer is: the lives they asked to be reminded of.
      _get('/store/lives', _optional, StoreLives.fromJson);

  @override
  Future<StoreLive> getStoreLive(int id) =>
      _get('/store/lives/$id', _optional, StoreLive.fromJson);

  @override
  Future<bool> setLiveReminder(int id, {required bool on}) => _send(
    on ? 'POST' : 'DELETE',
    '/me/lives/$id/reminder',
    _required,
    (data) => boolOr(asJson(data), 'reminded', on),
    body: on ? const <String, Object?>{} : null,
  );

  @override
  Future<String> sendTradeIn({
    required String model,
    required String storage,
    required TradeInGrade grade,
    required String name,
    required String phone,
    String? note,
  }) => _send(
    'POST',
    '/store/trade-in',
    _optional,
    (json) => optString(json, 'estimate') ?? '',
    body: {
      'model': model,
      'storage': storage,
      'grade': snake(grade),
      'name': name,
      'phone': phone,
      if (note != null && note.trim().isNotEmpty) 'note': note.trim(),
    },
  );

  @override
  Future<ReviewPage> listProductReviews(
    int productId, {
    int page = 1,
    bool photos = false,
  }) => _get(
    '/store/products/$productId/reviews',
    _optional,
    ReviewPage.fromJson,
    query: {'page': page, 'per_page': 20, if (photos) 'photos': 1},
  );

  // 212

  @override
  Future<WishlistPage> getWishlist({int page = 1}) => _get(
    '/store/wishlist',
    _required,
    WishlistPage.fromJson,
    query: {'page': page, 'per_page': 50},
  );

  @override
  Future<void> addToShopWishlist(int productId) =>
      _send('PUT', '/store/wishlist/$productId', _required, _ignore);

  @override
  Future<void> removeFromShopWishlist(int productId) =>
      _send('DELETE', '/store/wishlist/$productId', _required, _ignore);

  @override
  Future<List<int>> mergeWishlist(List<int> productIds) => _send(
    'POST',
    '/store/wishlist/merge',
    _required,
    (data) => [
      for (final v in (asJson(data)['ids'] as List? ?? const []))
        if (v is num) v.toInt(),
    ],
    body: {'product_ids': productIds.take(200).toList()},
  );

  @override
  Future<Review> saveProductReview(
    int productId, {
    required int rating,
    String text = '',
    List<String> photoIds = const [],
  }) => _send(
    'PUT',
    '/store/products/$productId/reviews/mine',
    _required,
    (data) => Review.fromJson(asJson(data)),
    body: {'rating': rating, 'text': text, 'photo_ids': photoIds},
  );

  @override
  Future<void> deleteProductReview(int productId) => _send(
    'DELETE',
    '/store/products/$productId/reviews/mine',
    _required,
    _ignore,
  );

  @override
  Future<ChatUpload> startReviewUpload({
    required String name,
    required int size,
    required String type,
  }) => _send(
    'POST',
    '/store/review-uploads',
    _required,
    (data) => ChatUpload.fromJson(asJson(data)),
    body: {'name': name, 'size': size, 'type': type},
  );

  @override
  Future<ChatUpload> resumeReviewUpload(String uploadId) => _send(
    'POST',
    '/store/review-uploads/${Uri.encodeComponent(uploadId)}/resume',
    _required,
    (data) => ChatUpload.fromJson(asJson(data)),
  );

  @override
  Future<void> completeReviewUpload(String uploadId) => _send(
    'POST',
    '/store/review-uploads/${Uri.encodeComponent(uploadId)}/complete',
    _required,
    _ignore,
  );

  @override
  Future<void> waitForStock(int productId, {int? variationId}) => _send(
    'PUT',
    '/store/products/$productId/back-in-stock',
    _required,
    _ignore,
    body: {'variation_id': variationId},
  );

  @override
  Future<void> stopWaitingForStock(int productId, {int? variationId}) => _send(
    'DELETE',
    '/store/products/$productId/back-in-stock',
    _required,
    _ignore,
    query: {'variation_id': ?variationId},
  );

  @override
  Future<ShopFilters> getShopFilters({
    int? category,
    String? search,
    int? vendor,
  }) => _get(
    '/store/filters',
    _public,
    ShopFilters.fromJson,
    query: {
      'category': ?category,
      // 289 One boutique's choices only.
      'vendor': ?vendor,
      if (search != null && search.trim().isNotEmpty) 'search': search.trim(),
    },
  );

  @override
  Future<CartQuote> quoteCart(
    List<CartLineInput> lines, {
    String? coupon,
    bool usePoints = false,
    String? deliveryDate,
    String? deliverySlot,
    GiftPerson? recipient,
    DeliveryPlace? place,
  }) => _send(
    'POST',
    '/store/cart',
    _optional,
    (data) => CartQuote.fromJson(asJson(data)),
    body: {
      'lines': [for (final l in lines) l.toJson()],
      // 131 The day, the slot and where it goes, once chosen: priced here.
      'delivery_date': ?deliveryDate,
      'delivery_slot': ?deliverySlot,
      if (recipient != null) 'recipient': recipient.toRecipient(),
      if (place != null && !place.isEmpty) 'place': place.toJson(),
      'coupon': ?coupon,
      if (usePoints) 'use_points': true,
    },
    query: {'platform': platform.name},
  );

  @override
  Future<PointsAccount> getMyPoints() =>
      _get('/me/points', _required, PointsAccount.fromJson);

  @override
  Future<CheckoutLink> createStoreCheckoutLink(
    List<CartLineInput> lines, {
    String? deliveryDate,
    String? giftMessage,
    FulfilmentType? fulfilment,
    DeliveryAddress? deliveryAddress,
    DateTime? scheduledFor,
    String? coupon,
    bool usePoints = false,
    String? deliverySlot,
    GiftPerson? sender,
    GiftPerson? recipient,
    bool giftAnonymous = false,
    DeliveryPlace? place,
    bool payInApp = false,
  }) => preview
      ? _noCheckoutInPreview()
      : _send(
          'POST',
          '/store/checkout-link',
          _optional,
          (data) => CheckoutLink.fromJson(asJson(data)),
          body: {
            'lines': [for (final l in lines) l.toJson()],
            'delivery_date': ?deliveryDate,
            if (giftMessage != null && giftMessage.trim().isNotEmpty)
              'gift_message': giftMessage.trim(),
            if (fulfilment != null) 'fulfilment': fulfilment.name,
            if (fulfilment == FulfilmentType.delivery &&
                deliveryAddress != null)
              'delivery_address': deliveryAddress.toJson(),
            if (scheduledFor != null)
              'scheduled_for': scheduledFor.toUtc().toIso8601String(),
            'coupon': ?coupon,
            if (usePoints) 'use_points': true,
            // 131 The slot, the people and "send anonymously".
            'delivery_slot': ?deliverySlot,
            if (sender != null) 'sender': sender.toSender(),
            if (recipient != null) 'recipient': recipient.toRecipient(),
            if (giftAnonymous) 'gift_anonymous': true,
            // 131 Where it goes, for the shop's shipping (the standard checkout).
            if (place != null && !place.isEmpty) 'place': place.toJson(),
            // 134 Pay inside the app, when the store does.
            if (payInApp) 'payment': 'in_app',
          },
          query: {'platform': platform.name},
        );

  @override
  Future<DeliverySlots> getDeliverySlots(String date) => _get(
    '/store/delivery-slots',
    _public,
    DeliverySlots.fromJson,
    query: {'date': date},
  );

  @override
  Future<List<GiftOccasion>> getGiftMessages() => _get(
    '/store/gift-messages',
    _public,
    (json) => listOf(json, 'occasions', GiftOccasion.fromJson),
  );

  @override
  Future<List<ProductSummary>> getAddons({int? productId}) => _get(
    '/store/addons',
    _public,
    (json) => listOf(json, 'items', ProductSummary.fromJson),
    query: {'product_id': ?productId},
  );

  @override
  Future<BouquetBuilderData> getBouquet() =>
      _get('/store/bouquet', _public, BouquetBuilderData.fromJson);

  @override
  Future<OrderTimes> getOrderTimes() =>
      _get('/store/order-times', _public, OrderTimes.fromJson);

  @override
  Future<List<BookingsHomeSection>> getBookingsHome() => _get(
    '/bookings/home',
    _optional,
    (json) => reqListOf(json, 'sections', BookingsHomeSection.fromJson),
  );

  @override
  Future<List<ServiceCategory>> listServiceCategories() => _get(
    '/bookings/categories',
    _public,
    (json) => reqListOf(json, 'items', ServiceCategory.fromJson),
  );

  @override
  Future<Paged<ServiceSummary>> listServices({
    int page = 1,
    String? search,
    int? category,
  }) => _get(
    '/bookings/services',
    _public,
    (json) => Paged.fromJson(json, ServiceSummary.fromJson),
    query: {
      'page': page,
      'per_page': 50,
      if (search != null && search.trim().isNotEmpty) 'search': search.trim(),
      'category': ?category,
    },
  );

  @override
  Future<ServiceDetail> getService(int serviceId) =>
      _get('/bookings/services/$serviceId', _public, ServiceDetail.fromJson);

  @override
  Future<Availability> getAvailability(
    int serviceId, {
    required String from,
    int? staffId,
    int days = 7,
  }) => _get(
    '/bookings/availability',
    _optional,
    Availability.fromJson,
    query: {
      'service': serviceId,
      'staff': ?staffId,
      'from': from,
      'days': days,
    },
  );

  @override
  Future<Appointment> bookAppointment({
    required int serviceId,
    required DateTime start,
    int? staffId,
    String? notes,
    Map<String, String>? answers,
  }) => _send(
    'POST',
    '/bookings/appointments',
    _required,
    (data) => Appointment.fromJson(asJson(data)),
    body: {
      'service_id': serviceId,
      'staff_id': staffId,
      'start': start.toUtc().toIso8601String(),
      if (notes != null && notes.trim().isNotEmpty) 'notes': notes.trim(),
      if (answers != null && answers.isNotEmpty) 'answers': answers,
    },
    query: {'platform': platform.name},
  );

  @override
  Future<Paged<Appointment>> listMyAppointments({
    AppointmentsFilter filter = AppointmentsFilter.upcoming,
    int page = 1,
  }) => _get(
    '/me/appointments',
    _required,
    (json) => Paged.fromJson(json, Appointment.fromJson),
    query: {'status': filter.name, 'page': page, 'per_page': 20},
  );

  @override
  Future<Appointment> getMyAppointment(int appointmentId) =>
      _get('/me/appointments/$appointmentId', _required, Appointment.fromJson);

  @override
  Future<Appointment> cancelMyAppointment(int appointmentId) => _send(
    'POST',
    '/me/appointments/$appointmentId/cancel',
    _required,
    (data) => Appointment.fromJson(asJson(data)),
  );

  @override
  Future<ClassList> listClasses({required String from, String? to}) => _get(
    '/bookings/classes',
    _optional,
    ClassList.fromJson,
    query: {'from': from, 'to': ?to},
  );

  @override
  Future<ClassSession> bookClass(int classId) => _send(
    'POST',
    '/bookings/classes/$classId/book',
    _required,
    (data) => ClassSession.fromJson(asJson(data)),
  );

  @override
  Future<ClassSession> cancelClass(int classId) => _send(
    'POST',
    '/bookings/classes/$classId/cancel',
    _required,
    (data) => ClassSession.fromJson(asJson(data)),
  );

  @override
  Future<List<MembershipPlan>> listMembershipPlans() => _get(
    '/memberships/plans',
    _optional,
    (json) => reqListOf(json, 'items', MembershipPlan.fromJson),
  );

  @override
  Future<List<Membership>> listMyMemberships() => _get(
    '/me/memberships',
    _required,
    (json) => reqListOf(json, 'items', Membership.fromJson),
  );

  @override
  Future<CheckoutLink> createMembershipCheckoutLink(int planId) => preview
      ? _noCheckoutInPreview()
      : _send(
          'POST',
          '/memberships/checkout-link',
          _required,
          (data) => CheckoutLink.fromJson(asJson(data)),
          body: {'plan_id': planId},
          query: {'platform': platform.name},
        );

  @override
  Future<ListingFilters> getListingFilters() =>
      _get('/listings/filters', _optional, ListingFilters.fromJson);

  @override
  Future<Paged<ListingSummary>> searchListings(ListingQuery query) => _get(
    '/listings',
    _optional,
    (json) => Paged.fromJson(json, ListingSummary.fromJson),
    query: query.toQuery(),
  );

  @override
  Future<ListingDetail> getListing(int listingId) =>
      _get('/listings/$listingId', _optional, ListingDetail.fromJson);

  @override
  Future<Inquiry> sendInquiry(int listingId, String message) => _send(
    'POST',
    '/listings/$listingId/inquiries',
    _required,
    (data) => Inquiry.fromJson(asJson(data)),
    body: {'message': message.trim()},
  );

  @override
  Future<Paged<ListingSummary>> listFavorites({int page = 1}) => _get(
    '/me/favorites',
    _required,
    (json) => Paged.fromJson(json, ListingSummary.fromJson),
    query: {'page': page, 'per_page': 20},
  );

  @override
  Future<void> addFavorite(int listingId) =>
      _send('PUT', '/me/favorites/$listingId', _required, _ignore);

  @override
  Future<void> removeFavorite(int listingId) =>
      _send('DELETE', '/me/favorites/$listingId', _required, _ignore);

  @override
  Future<Paged<Inquiry>> listInquiries({int page = 1}) => _get(
    '/me/inquiries',
    _required,
    (json) => Paged.fromJson(json, Inquiry.fromJson),
    query: {'page': page, 'per_page': 20},
  );

  @override
  Future<Inquiry> getInquiry(int inquiryId) =>
      _get('/me/inquiries/$inquiryId', _required, Inquiry.fromJson);

  @override
  Future<Inquiry> replyToInquiry(int inquiryId, String message) => _send(
    'POST',
    '/me/inquiries/$inquiryId/messages',
    _required,
    (data) => Inquiry.fromJson(asJson(data)),
    body: {'message': message.trim()},
  );

  @override
  Future<NewsHome> getNewsHome() =>
      _get('/news/home', _optional, NewsHome.fromJson);

  @override
  Future<List<NewsCategory>> listNewsCategories() => _get(
    '/news/categories',
    _optional,
    (json) => reqListOf(json, 'items', NewsCategory.fromJson),
  );

  @override
  Future<Paged<ArticleSummary>> listArticles(ArticleQuery query) => _get(
    '/news/articles',
    _optional,
    (json) => Paged.fromJson(json, ArticleSummary.fromJson),
    query: query.toQuery(),
  );

  @override
  Future<Article> getArticle(String articleId) => _get(
    '/news/articles/${Uri.encodeComponent(articleId)}',
    _optional,
    Article.fromJson,
  );

  @override
  Future<EventFilters> getEventFilters() =>
      _get('/events/filters', _optional, EventFilters.fromJson);

  @override
  Future<Paged<EventSummary>> listEvents(EventQuery query) => _get(
    '/events',
    _optional,
    (json) => Paged.fromJson(json, EventSummary.fromJson),
    query: query.toQuery(),
  );

  @override
  Future<EventDetail> getEvent(int eventId) => _get(
    '/events/$eventId',
    _optional,
    EventDetail.fromJson,
    query: {'platform': platform.name},
  );

  @override
  Future<List<Ticket>> registerForEvent(
    int eventId, {
    required int ticketTypeId,
    required int quantity,
    List<String> attendeeNames = const [],
  }) => _send(
    'POST',
    '/events/$eventId/register',
    _required,
    (data) => reqListOf(asJson(data), 'tickets', Ticket.fromJson),
    body: {
      'ticket_type_id': ticketTypeId,
      'quantity': quantity,
      'attendee_names': [for (final n in attendeeNames) n.trim()],
    },
  );

  @override
  Future<CheckoutLink> createEventCheckoutLink(
    int eventId, {
    required int ticketTypeId,
    required int quantity,
    List<String> attendeeNames = const [],
  }) => preview
      ? _noCheckoutInPreview()
      : _send(
          'POST',
          '/events/checkout-link',
          _required,
          (data) => CheckoutLink.fromJson(asJson(data)),
          body: {
            'event_id': eventId,
            'ticket_type_id': ticketTypeId,
            'quantity': quantity,
            'attendee_names': [for (final n in attendeeNames) n.trim()],
          },
          query: {'platform': platform.name},
        );

  @override
  Future<Paged<CampaignSummary>> listCampaigns({int page = 1}) => _get(
    '/donations/campaigns',
    _optional,
    (json) => Paged.fromJson(json, CampaignSummary.fromJson),
    query: {'page': page, 'per_page': 20},
  );

  @override
  Future<Campaign> getCampaign(int campaignId) =>
      _get('/donations/campaigns/$campaignId', _optional, Campaign.fromJson);

  @override
  Future<CheckoutLink> createDonationLink(DonationRequest request) => preview
      ? _noCheckoutInPreview()
      : _send(
          'POST',
          '/donations/checkout-link',
          _optional,
          (data) => CheckoutLink.fromJson(asJson(data)),
          body: request.toJson(),
          query: {'platform': platform.name},
        );

  @override
  Future<List<Ticket>> listMyTickets() => _get(
    '/me/tickets',
    _required,
    (json) => reqListOf(json, 'items', Ticket.fromJson),
  );

  @override
  Future<Ticket> cancelMyTicket(String code) => _send(
    'POST',
    '/me/tickets/${Uri.encodeComponent(code)}/cancel',
    _required,
    (data) => Ticket.fromJson(asJson(data)),
  );

  @override
  Future<Paged<Donation>> listMyDonations({int page = 1}) => _get(
    '/me/donations',
    _required,
    (json) => Paged.fromJson(json, Donation.fromJson),
    query: {'page': page, 'per_page': 20},
  );

  // 104 Delivery and courier companies.

  @override
  Future<List<DeliveryService>> listDeliveryServices() => _get(
    '/delivery/services',
    _optional,
    (json) => reqListOf(json, 'items', DeliveryService.fromJson),
  );

  @override
  Future<Quote> quoteShipment(ShipmentRequest request) => _send(
    'POST',
    '/delivery/quote',
    _optional,
    (data) => Quote.fromJson(asJson(data)),
    body: request.quoteJson(),
  );

  @override
  Future<({double lat, double lng})> locateMapLink(String url) =>
      _send('POST', '/delivery/locate', _required, (data) {
        final json = asJson(data);
        return (
          lat: optDouble(json, 'lat') ?? 0,
          lng: optDouble(json, 'lng') ?? 0,
        );
      }, body: {'url': url.trim()});

  @override
  Future<({Shipment shipment, String? payUrl})> createShipment(
    ShipmentRequest request,
  ) => _send(
    'POST',
    '/delivery/shipments',
    _required,
    (data) {
      final json = asJson(data);
      return (
        shipment: Shipment.fromJson(asJson(json['shipment'], 'shipment')),
        payUrl: optString(json, 'pay_url'),
      );
    },
    body: request.toJson(),
    query: {'platform': platform.name},
  );

  @override
  Future<Paged<Shipment>> listMyShipments({
    int page = 1,
    bool active = false,
  }) => _get(
    '/me/shipments',
    _required,
    (json) => Paged.fromJson(json, Shipment.fromJson),
    query: {'page': page, 'per_page': 20, if (active) 'active': 'true'},
  );

  @override
  Future<Shipment> getMyShipment(int id) =>
      _get('/me/shipments/$id', _required, Shipment.fromJson);

  @override
  Future<Shipment> cancelMyShipment(int id) => _send(
    'POST',
    '/me/shipments/$id/cancel',
    _required,
    (data) => Shipment.fromJson(asJson(data)),
  );

  @override
  Future<String> payMyShipment(int id) => _send(
    'POST',
    '/me/shipments/$id/pay',
    _required,
    (data) => reqString(asJson(data), 'url'),
  );

  @override
  Future<CourierProfile> getCourier() =>
      _get('/courier/me', _required, CourierProfile.fromJson);

  @override
  Future<CourierSummary?> getCourierSummary() async {
    try {
      return await _get(
        '/courier/summary',
        _required,
        CourierSummary.fromJson,
        query: {'utc_offset': DateTime.now().timeZoneOffset.inMinutes},
      );
    } on ApiException catch (e) {
      if (e.code == 'not_found') return null;
      rethrow;
    }
  }

  @override
  Future<CourierProfile> setCourierDuty(bool onDuty) => _send(
    'PATCH',
    '/courier/me',
    _required,
    (data) => CourierProfile.fromJson(asJson(data)),
    body: {'on_duty': onDuty},
  );

  @override
  Future<Paged<CourierJob>> listCourierJobs(JobScope scope, {int page = 1}) =>
      _get(
        '/courier/jobs',
        _required,
        (json) => Paged.fromJson(json, CourierJob.fromJson),
        query: {'scope': scope.name, 'page': page, 'per_page': 20},
      );

  @override
  Future<CourierJob> getCourierJob(int id) =>
      _get('/courier/jobs/$id', _required, CourierJob.fromJson);

  @override
  Future<CourierJob> acceptCourierJob(int id) => _send(
    'POST',
    '/courier/jobs/$id/accept',
    _required,
    (data) => CourierJob.fromJson(asJson(data)),
  );

  @override
  Future<CourierJob> moveCourierJob(int id, JobStep step, {String? note}) =>
      _send(
        'POST',
        '/courier/jobs/$id/status',
        _required,
        (data) => CourierJob.fromJson(asJson(data)),
        body: {'status': snake(step), 'note': ?note},
      );

  @override
  Future<void> sendCourierLocation(
    double lat,
    double lng, {
    double? accuracy,
  }) => _send(
    'PUT',
    '/courier/location',
    _required,
    _ignore,
    body: {'lat': lat, 'lng': lng, 'accuracy': ?accuracy},
  );

  // 105.1 Food delivery from many restaurants.

  @override
  Future<Paged<RestaurantSummary>> listRestaurants({
    int page = 1,
    String? query,
    String? cuisine,
    double? lat,
    double? lng,
  }) => _get(
    '/food/restaurants',
    _optional,
    (json) => Paged.fromJson(json, RestaurantSummary.fromJson),
    query: {
      'page': page,
      'per_page': 20,
      if (query != null && query.trim().isNotEmpty) 'q': query.trim(),
      'cuisine': ?cuisine,
      'lat': ?lat,
      'lng': ?lng,
    },
  );

  @override
  Future<Restaurant> getRestaurant(int id, {double? lat, double? lng}) => _get(
    '/food/restaurants/$id',
    _optional,
    Restaurant.fromJson,
    query: {'lat': ?lat, 'lng': ?lng},
  );

  // 115 The marketplace.

  @override
  Future<Paged<MarketVendorSummary>> listMarketVendors(
    MarketVendorQuery query,
  ) => _get(
    '/market/vendors',
    _optional,
    (json) => Paged.fromJson(json, MarketVendorSummary.fromJson),
    query: query.toQuery(),
  );

  @override
  Future<MarketVendorDetail> getMarketVendor(
    int id, {
    double? lat,
    double? lng,
  }) => _get(
    '/market/vendors/$id',
    _optional,
    MarketVendorDetail.fromJson,
    query: {'lat': ?lat, 'lng': ?lng},
  );

  @override
  Future<Paged<MarketProduct>> listMarketProducts(
    int vendorId, {
    int page = 1,
    int perPage = 40,
    int? department,
    int? aisle,
    String? query,
    String? barcode,
  }) => _get(
    '/market/vendors/$vendorId/products',
    _optional,
    (json) => Paged.fromJson(json, MarketProduct.fromJson),
    query: {
      'page': page,
      'per_page': perPage,
      'department': ?department,
      'aisle': ?aisle,
      if (query != null && query.trim().isNotEmpty) 'q': query.trim(),
      if (barcode != null && barcode.trim().isNotEmpty)
        'barcode': barcode.trim(),
    },
  );

  @override
  Future<MarketSearchResult> searchMarket(
    String query, {
    VendorKind? kind,
    double? lat,
    double? lng,
  }) => _get(
    '/market/search',
    _optional,
    MarketSearchResult.fromJson,
    query: {
      'q': query.trim(),
      if (kind != null) 'kind': kind.name,
      'lat': ?lat,
      'lng': ?lng,
    },
  );

  @override
  Future<List<MarketCoupon>> listMarketOffers({int? vendorId}) => _get(
    '/market/offers',
    _optional,
    (json) => reqListOf(json, 'items', MarketCoupon.fromJson),
    query: {'vendor_id': ?vendorId},
  );

  @override
  Future<MarketQuote> quoteMarketOrder(MarketCartInput cart) => _send(
    'POST',
    '/market/quote',
    _optional,
    (data) => MarketQuote.fromJson(asJson(data)),
    body: cart.toJson(),
  );

  @override
  Future<({MarketOrder order, String? payUrl})> placeMarketOrder(
    MarketCartInput cart, {
    required String quoteId,
    required MarketPayMethod payment,
    String? notes,
  }) => _send(
    'POST',
    '/market/orders',
    _required,
    (data) {
      final json = asJson(data);
      return (
        order: MarketOrder.fromJson(asJson(json['order'], 'order')),
        payUrl: optString(json, 'pay_url'),
      );
    },
    body: cart.orderJson(quoteId: quoteId, payment: payment, notes: notes),
    query: {'platform': platform.name},
  );

  @override
  Future<Paged<MarketOrder>> listMyMarketOrders({
    int page = 1,
    bool active = false,
  }) => _get(
    '/me/market-orders',
    _required,
    (json) => Paged.fromJson(json, MarketOrder.fromJson),
    query: {'page': page, if (active) 'active': true},
  );

  @override
  Future<MarketOrder> getMyMarketOrder(int id) =>
      _get('/me/market-orders/$id', _required, MarketOrder.fromJson);

  @override
  Future<MarketOrder> cancelMyMarketOrder(int id) => _send(
    'POST',
    '/me/market-orders/$id/cancel',
    _required,
    (data) => MarketOrder.fromJson(asJson(data)),
  );

  @override
  Future<String> payMyMarketOrder(int id) => _send(
    'POST',
    '/me/market-orders/$id/pay',
    _required,
    (data) => reqString(asJson(data), 'pay_url'),
    query: {'platform': platform.name},
  );

  @override
  Future<MarketComplaint> openMarketComplaint(
    int orderId, {
    required ComplaintReason reason,
    required String text,
    List<int> lineIds = const [],
  }) => _send(
    'POST',
    '/me/market-orders/$orderId/complaints',
    _required,
    (data) => MarketComplaint.fromJson(asJson(data)),
    body: {
      'reason': snake(reason),
      'text': text,
      if (lineIds.isNotEmpty) 'line_ids': lineIds,
    },
  );

  @override
  Future<Paged<MarketComplaint>> listMyComplaints({int page = 1}) => _get(
    '/me/complaints',
    _required,
    (json) => Paged.fromJson(json, MarketComplaint.fromJson),
    query: {'page': page},
  );

  @override
  Future<MarketComplaint> getMyComplaint(int id) =>
      _get('/me/complaints/$id', _required, MarketComplaint.fromJson);

  @override
  Future<MarketComplaint> addComplaintMessage(int id, String text) => _send(
    'POST',
    '/me/complaints/$id/messages',
    _required,
    (data) => MarketComplaint.fromJson(asJson(data)),
    body: {'text': text},
  );

  @override
  Future<MarketComplaint> addComplaintPhoto(int id, String uploadId) => _send(
    'POST',
    '/me/complaints/$id/photos',
    _required,
    (data) => MarketComplaint.fromJson(asJson(data)),
    body: {'upload_id': uploadId},
  );

  @override
  Future<ChatUpload> startMarketUpload({
    required String name,
    required int size,
    required String type,
  }) => _send(
    'POST',
    '/market/uploads',
    _required,
    (data) => ChatUpload.fromJson(asJson(data)),
    body: {'name': name, 'size': size, 'type': type},
  );

  @override
  Future<ChatUpload> resumeMarketUpload(String uploadId) => _send(
    'POST',
    '/market/uploads/${Uri.encodeComponent(uploadId)}/resume',
    _required,
    (data) => ChatUpload.fromJson(asJson(data)),
  );

  @override
  Future<void> completeMarketUpload(String uploadId) => _send(
    'POST',
    '/market/uploads/${Uri.encodeComponent(uploadId)}/complete',
    _required,
    _ignore,
  );

  @override
  Future<MarketWallet> getMyWallet({int page = 1}) => _get(
    '/me/wallet',
    _required,
    MarketWallet.fromJson,
    query: {'page': page},
  );

  @override
  Future<MarketClubInfo> getMarketClub() =>
      _get('/market/club', _optional, MarketClubInfo.fromJson);

  @override
  Future<ClubMembership?> getMyClub() => _get(
    '/me/club',
    _required,
    (json) => optObject(json, 'membership', ClubMembership.fromJson),
  );

  @override
  Future<({ClubMembership? membership, String? payUrl})> joinClub(int planId) =>
      _send(
        'POST',
        '/me/club',
        _required,
        (data) {
          final json = asJson(data);
          return (
            membership: optObject(json, 'membership', ClubMembership.fromJson),
            payUrl: optString(json, 'pay_url'),
          );
        },
        body: {'plan_id': planId},
        query: {'platform': platform.name},
      );

  @override
  Future<ClubMembership?> cancelClub() => _send(
    'POST',
    '/me/club/cancel',
    _required,
    (data) => optObject(asJson(data), 'membership', ClubMembership.fromJson),
  );

  @override
  Future<FoodQuote> quoteFoodOrder(FoodOrderRequest request) => _send(
    'POST',
    '/food/quote',
    _optional,
    (data) => FoodQuote.fromJson(asJson(data)),
    body: request.cartJson(),
  );

  @override
  Future<({FoodOrder order, String? payUrl})> placeFoodOrder(
    FoodOrderRequest request,
  ) => _send(
    'POST',
    '/food/orders',
    _required,
    (data) {
      final json = asJson(data);
      return (
        order: FoodOrder.fromJson(asJson(json['order'], 'order')),
        payUrl: optString(json, 'pay_url'),
      );
    },
    body: request.toJson(),
    query: {'platform': platform.name},
  );

  @override
  Future<Paged<FoodOrder>> listMyFoodOrders({
    int page = 1,
    bool active = false,
  }) => _get(
    '/me/food-orders',
    _required,
    (json) => Paged.fromJson(json, FoodOrder.fromJson),
    query: {'page': page, 'per_page': 20, if (active) 'active': 'true'},
  );

  @override
  Future<FoodOrder> getMyFoodOrder(int id) =>
      _get('/me/food-orders/$id', _required, FoodOrder.fromJson);

  @override
  Future<FoodOrder> cancelMyFoodOrder(int id) => _send(
    'POST',
    '/me/food-orders/$id/cancel',
    _required,
    (data) => FoodOrder.fromJson(asJson(data)),
  );

  @override
  Future<String> payMyFoodOrder(int id) => _send(
    'POST',
    '/me/food-orders/$id/pay',
    _required,
    (data) => reqString(asJson(data), 'url'),
  );

  @override
  Future<FoodOrder> rateMyFoodOrder(
    int id, {
    required int restaurant,
    int? courier,
    String? comment,
  }) => _send(
    'PUT',
    '/me/food-orders/$id/rating',
    _required,
    (data) => FoodOrder.fromJson(asJson(data)),
    body: {
      'restaurant': restaurant,
      'courier': courier,
      'comment': (comment?.trim().isEmpty ?? true) ? null : comment!.trim(),
    },
  );

  @override
  Future<RestaurantDesk> getRestaurantDesk() =>
      _get('/restaurant/me', _required, RestaurantDesk.fromJson);

  @override
  Future<RestaurantDesk> setRestaurantBusy(int minutes) => _send(
    'PATCH',
    '/restaurant/me',
    _required,
    (data) => RestaurantDesk.fromJson(asJson(data)),
    body: {'busy_minutes': minutes},
  );

  @override
  Future<Paged<RestaurantOrder>> listRestaurantOrders(
    RestaurantScope scope, {
    int page = 1,
  }) => _get(
    '/restaurant/orders',
    _required,
    (json) => Paged.fromJson(json, RestaurantOrder.fromJson),
    query: {'scope': scope.wire, 'page': page, 'per_page': 20},
  );

  @override
  Future<RestaurantOrder> getRestaurantOrder(int id) =>
      _get('/restaurant/orders/$id', _required, RestaurantOrder.fromJson);

  @override
  Future<RestaurantOrder> acceptRestaurantOrder(int id, int prepMinutes) =>
      _send(
        'POST',
        '/restaurant/orders/$id/accept',
        _required,
        (data) => RestaurantOrder.fromJson(asJson(data)),
        body: {'prep_minutes': prepMinutes},
      );

  @override
  Future<RestaurantOrder> rejectRestaurantOrder(
    int id,
    FoodRejection reason, {
    String? note,
  }) => _send(
    'POST',
    '/restaurant/orders/$id/reject',
    _required,
    (data) => RestaurantOrder.fromJson(asJson(data)),
    body: {'reason': snake(reason), 'note': ?note},
  );

  @override
  Future<RestaurantOrder> readyRestaurantOrder(int id) => _send(
    'POST',
    '/restaurant/orders/$id/ready',
    _required,
    (data) => RestaurantOrder.fromJson(asJson(data)),
  );

  @override
  Future<VendorDesk> getVendorDesk() =>
      _get('/vendor/me', _required, VendorDesk.fromJson);

  @override
  Future<VendorDesk> updateVendorDesk({
    int? busyMinutes,
    bool endBusy = false,
    bool? paused,
    VendorDelaySet? delay,
    bool endDelay = false,
    List<MarketHours>? hours,
    List<VendorClosedDates>? closedDates,
    int? prepMinutes,
  }) => _send(
    'PATCH',
    '/vendor/me',
    _required,
    (data) => VendorDesk.fromJson(asJson(data)),
    body: {
      if (busyMinutes != null || endBusy) 'busy_minutes': busyMinutes,
      'paused': ?paused,
      if (delay != null || endDelay) 'delay': delay?.toJson(),
      if (hours != null)
        'hours': [
          for (final h in hours)
            {'day': h.day, 'opens': h.opens, 'closes': h.closes},
        ],
      if (closedDates != null)
        'closed_dates': [for (final c in closedDates) c.toJson()],
      'prep_minutes': ?prepMinutes,
    },
  );

  @override
  Future<Paged<VendorOrder>> listVendorOrders(
    VendorOrderScope scope, {
    int page = 1,
  }) => _get(
    '/vendor/orders',
    _required,
    (json) => Paged.fromJson(json, VendorOrder.fromJson),
    query: {'status': scope.wire, 'page': page, 'per_page': 20},
  );

  @override
  Future<VendorOrder> getVendorOrder(int id) =>
      _get('/vendor/orders/$id', _required, VendorOrder.fromJson);

  @override
  Future<VendorOrder> acceptVendorOrder(int id, int prepMinutes) => _send(
    'POST',
    '/vendor/orders/$id/accept',
    _required,
    (data) => VendorOrder.fromJson(asJson(data)),
    body: {'prep_minutes': prepMinutes},
  );

  @override
  Future<VendorOrder> rejectVendorOrder(
    int id,
    VendorRejection reason, {
    String? note,
  }) => _send(
    'POST',
    '/vendor/orders/$id/reject',
    _required,
    (data) => VendorOrder.fromJson(asJson(data)),
    body: {'reason': snake(reason), 'note': ?note},
  );

  @override
  Future<VendorOrder> pickVendorOrder(int id, List<PickLine> lines) => _send(
    'PATCH',
    '/vendor/orders/$id/lines',
    _required,
    (data) => VendorOrder.fromJson(asJson(data)),
    body: {
      'lines': [for (final l in lines) l.toJson()],
    },
  );

  @override
  Future<VendorOrder> readyVendorOrder(int id) => _send(
    'POST',
    '/vendor/orders/$id/ready',
    _required,
    (data) => VendorOrder.fromJson(asJson(data)),
  );

  @override
  Future<VendorOrder> handOverVendorOrder(
    int id,
    VendorHandover to, {
    String? pickupCode,
  }) => _send(
    'POST',
    '/vendor/orders/$id/handover',
    _required,
    (data) => VendorOrder.fromJson(asJson(data)),
    body: {'to': to.name, 'pickup_code': ?pickupCode},
  );

  @override
  Future<Paged<MarketProduct>> listVendorProducts({
    int page = 1,
    String? query,
    bool outOfStock = false,
  }) => _get(
    '/vendor/products',
    _required,
    (json) => Paged.fromJson(json, MarketProduct.fromJson),
    query: {
      'page': page,
      'per_page': 40,
      'q': ?query,
      if (outOfStock) 'out_of_stock': true,
    },
  );

  @override
  Future<MarketProduct> updateVendorProductStock(int id, {bool? inStock}) =>
      _send(
        'PATCH',
        '/vendor/products/$id',
        _required,
        (data) => MarketProduct.fromJson(asJson(data)),
        body: {'in_stock': ?inStock},
      );

  @override
  Future<VendorStatement> getVendorStatement({String? month}) => _get(
    '/vendor/statements',
    _required,
    VendorStatement.fromJson,
    query: {'month': ?month},
  );

  @override
  Future<List<VendorComplaint>> listVendorComplaints() => _get(
    '/vendor/complaints',
    _required,
    (json) => reqListOf(json, 'items', VendorComplaint.fromJson),
  );

  // 126 Travel.

  @override
  Future<dynamic> travel(
    String method,
    String path, {
    Map<String, dynamic>? query,
    Object? body,
    bool signedIn = false,
  }) => _send(
    method,
    path,
    signedIn ? _required : _optional,
    (data) => data,
    body: body,
    query: query,
  );

  // 331 Home services companies.

  @override
  Future<dynamic> homeServices(
    String method,
    String path, {
    Map<String, dynamic>? query,
    Object? body,
    bool signedIn = false,
  }) => _send(
    method,
    path,
    signedIn ? _required : _optional,
    (data) => data,
    body: body,
    query: query,
  );

  // 310 Real estate companies.

  @override
  Future<dynamic> realty(
    String method,
    String path, {
    Map<String, dynamic>? query,
    Object? body,
    bool signedIn = false,
  }) => _send(
    method,
    path,
    signedIn ? _required : _optional,
    (data) => data,
    body: body,
    query: query,
  );

  // 260 Car showroom.

  @override
  Future<dynamic> showroom(
    String method,
    String path, {
    Map<String, dynamic>? query,
    Object? body,
    bool signedIn = false,
  }) => _send(
    method,
    path,
    signedIn ? _required : _optional,
    (data) => data,
    body: body,
    query: query,
  );

  @override
  Future<dynamic> community(
    String method,
    String path, {
    Map<String, dynamic>? query,
    Object? body,
    String? bearer,
  }) => _call(
    () => _dio.request<dynamic>(
      path,
      data: body,
      queryParameters: query,
      options: authOptions(
        AuthMode.none,
        Options(
          method: method,
          headers: {
            'Authorization': ?(bearer == null ? null : 'Bearer $bearer'),
          },
        ),
      ),
    ),
    (data) => data,
  );

  // 105.2 Ride hailing.

  @override
  Future<RideEstimate> estimateRide(RideRequest request) => _send(
    'POST',
    '/rides/estimate',
    _required,
    (data) => RideEstimate.fromJson(asJson(data)),
    body: request.estimateJson(),
    query: {'platform': platform.name},
  );

  @override
  Future<Ride> requestRide(RideRequest request) => _send(
    'POST',
    '/rides',
    _required,
    (data) => Ride.fromJson(asJson(data)),
    body: request.toJson(),
    query: {'platform': platform.name},
  );

  @override
  Future<Paged<Ride>> listMyRides({int page = 1, bool active = false}) => _get(
    '/me/rides',
    _required,
    (json) => Paged.fromJson(json, Ride.fromJson),
    query: {'page': page, 'per_page': 20, if (active) 'active': 'true'},
  );

  @override
  Future<Ride> getMyRide(int id) =>
      _get('/me/rides/$id', _required, Ride.fromJson);

  @override
  Future<Ride> cancelMyRide(int id, {RiderCancelReason? reason}) => _send(
    'POST',
    '/me/rides/$id/cancel',
    _required,
    (data) => Ride.fromJson(asJson(data)),
    body: {'reason': reason == null ? null : snake(reason)},
  );

  @override
  Future<String> payMyRide(int id) => _send(
    'POST',
    '/me/rides/$id/pay',
    _required,
    (data) => reqString(asJson(data), 'url'),
  );

  @override
  Future<Ride> rateMyRide(int id, {required int driver, String? comment}) =>
      _send(
        'POST',
        '/me/rides/$id/rating',
        _required,
        (data) => Ride.fromJson(asJson(data)),
        body: {
          'driver': driver,
          'comment': (comment?.trim().isEmpty ?? true) ? null : comment!.trim(),
        },
      );

  @override
  Future<DriverProfile> getDriver() =>
      _get('/driver/me', _required, DriverProfile.fromJson);

  @override
  Future<DriverProfile> setDriverOnline(bool online) => _send(
    'PATCH',
    '/driver/me',
    _required,
    (data) => DriverProfile.fromJson(asJson(data)),
    body: {'online': online},
  );

  @override
  Future<void> sendDriverLocation(
    double lat,
    double lng, {
    double? accuracy,
    double? heading,
  }) => _send(
    'PUT',
    '/driver/location',
    _required,
    _ignore,
    body: {'lat': lat, 'lng': lng, 'accuracy': ?accuracy, 'heading': ?heading},
  );

  @override
  Future<List<DriverRide>> listDriverOffers() => _get(
    '/driver/offers',
    _required,
    (json) => reqListOf(json, 'items', DriverRide.fromJson),
  );

  @override
  Future<Paged<DriverRide>> listDriverRides(
    DriverRideScope scope, {
    int page = 1,
  }) => _get(
    '/driver/rides',
    _required,
    (json) => Paged.fromJson(json, DriverRide.fromJson),
    query: {'scope': scope.name, 'page': page, 'per_page': 20},
  );

  @override
  Future<DriverRide> getDriverRide(int id) =>
      _get('/driver/rides/$id', _required, DriverRide.fromJson);

  @override
  Future<DriverRide> acceptDriverRide(int id) => _send(
    'POST',
    '/driver/rides/$id/accept',
    _required,
    (data) => DriverRide.fromJson(asJson(data)),
  );

  @override
  Future<void> declineDriverRide(int id) =>
      _send('POST', '/driver/rides/$id/decline', _required, _ignore);

  @override
  Future<DriverRide> moveDriverRide(
    int id,
    DriverStep step, {
    String? pin,
    DriverCancelReason? reason,
    String? note,
  }) => _send(
    'POST',
    '/driver/rides/$id/status',
    _required,
    (data) => DriverRide.fromJson(asJson(data)),
    body: {
      'status': snake(step),
      'pin': ?pin,
      if (reason != null) 'reason': snake(reason),
      'note': ?note,
    },
  );

  @override
  Future<DriverEarnings> getDriverEarnings(EarningsPeriod period) => _get(
    '/driver/earnings',
    _required,
    DriverEarnings.fromJson,
    query: {'period': period.name},
  );

  // 105.9 Live taxi on the map.

  @override
  Future<TaxiLiveToken> getTaxiLiveToken() => _send(
    'POST',
    '/taxi/live-token',
    _required,
    (data) => TaxiLiveToken.fromJson(asJson(data)),
  );

  @override
  Future<List<NearbyTaxi>> listNearbyTaxis(double lat, double lng) => _get(
    '/taxi/nearby',
    _optional,
    (json) => listOf(json, 'items', NearbyTaxi.fromJson),
    query: {'lat': lat, 'lng': lng},
  );

  @override
  Future<List<TaxiPlace>> searchTaxiPlaces(
    String query, {
    double? lat,
    double? lng,
    String? session,
  }) => _get(
    // 112 The map's places, for every app with a map (105.9's `/taxi/places`).
    '/maps/places',
    _optional,
    (json) => listOf(json, 'items', TaxiPlace.fromJson),
    query: {'q': query, 'lat': ?lat, 'lng': ?lng, 'session': ?session},
  );

  @override
  Future<TaxiPlace> getTaxiPlace(String id, {String? session}) => _get(
    '/maps/places/${Uri.encodeComponent(id)}',
    _optional,
    TaxiPlace.fromJson,
    query: {'session': ?session},
  );

  @override
  Future<TaxiPlace> getMapAddress(double lat, double lng) => _get(
    '/maps/address',
    _optional,
    TaxiPlace.fromJson,
    query: {'lat': lat, 'lng': lng},
  );

  @override
  Future<TaxiRoute> getTaxiRoute(
    ({double lat, double lng}) from,
    ({double lat, double lng}) to,
  ) => _send(
    'POST',
    '/maps/route',
    _optional,
    (data) => TaxiRoute.fromJson(asJson(data)),
    body: {
      'from': {'lat': from.lat, 'lng': from.lng},
      'to': {'lat': to.lat, 'lng': to.lng},
    },
  );

  @override
  Future<TeacherPage> listTeachers({
    String? search,
    String? subject,
    int page = 1,
  }) => _get(
    '/teachers',
    _optional,
    TeacherPage.fromJson,
    query: {
      if (search != null && search.trim().isNotEmpty) 'search': search.trim(),
      'subject': ?subject,
      'page': page,
      'per_page': 20,
    },
  );

  @override
  Future<TeacherDetail> getTeacher(int id) =>
      _get('/teachers/$id', _optional, TeacherDetail.fromJson);

  @override
  Future<void> followTeacher(int id, {required bool follow}) => _send(
    follow ? 'PUT' : 'DELETE',
    '/teachers/$id/follow',
    _required,
    _ignore,
  );

  @override
  Future<Paged<TeacherReview>> listTeacherReviews(int id, {int page = 1}) =>
      _get(
        '/teachers/$id/reviews',
        _optional,
        (json) => Paged.fromJson(json, TeacherReview.fromJson),
        query: {'page': page, 'per_page': 10},
      );

  @override
  Future<TeacherReview> rateTeacher(
    int id, {
    required int rating,
    String? text,
  }) => _send(
    'PUT',
    '/teachers/$id/reviews/mine',
    _required,
    (data) => TeacherReview.fromJson(asJson(data)),
    body: {'rating': rating, 'text': text?.trim() ?? ''},
  );

  @override
  Future<TeacherApplication?> getTeacherApplication() async {
    try {
      return await _get(
        '/teachers/application',
        _required,
        TeacherApplication.fromJson,
      );
    } on ApiException catch (e) {
      if (e.statusCode == 404) return null;
      rethrow;
    }
  }

  @override
  Future<TeacherApplication> applyToTeach({
    required String name,
    required String bio,
    required List<String> subjects,
  }) => _send(
    'POST',
    '/teachers/application',
    _required,
    (data) => TeacherApplication.fromJson(asJson(data)),
    body: {'name': name.trim(), 'bio': bio.trim(), 'subjects': subjects},
  );

  @override
  Future<TeacherProfile> getTeacherMe() =>
      _get('/teacher/me', _required, TeacherProfile.fromJson);

  @override
  Future<TeacherProfile> updateTeacherMe({
    String? bio,
    List<String>? subjects,
  }) => _send(
    'PATCH',
    '/teacher/me',
    _required,
    (data) => TeacherProfile.fromJson(asJson(data)),
    body: {'bio': ?bio, 'subjects': ?subjects},
  );

  @override
  Future<TeacherCourses> listTeacherCourses() =>
      _get('/teacher/courses', _required, TeacherCourses.fromJson);

  @override
  Future<TeacherCourse> getTeacherCourse(int id) =>
      _get('/teacher/courses/$id', _required, TeacherCourse.fromJson);

  @override
  Future<TeacherCourse> createTeacherCourse(TeacherCourseInput input) => _send(
    'POST',
    '/teacher/courses',
    _required,
    (data) => TeacherCourse.fromJson(asJson(data)),
    body: input.toJson(),
  );

  @override
  Future<TeacherCourse> updateTeacherCourse(int id, TeacherCourseInput input) =>
      _send(
        'PATCH',
        '/teacher/courses/$id',
        _required,
        (data) => TeacherCourse.fromJson(asJson(data)),
        body: input.toJson(),
      );

  @override
  Future<TeacherCourse> submitTeacherCourse(int id) => _send(
    'POST',
    '/teacher/courses/$id/submit',
    _required,
    (data) => TeacherCourse.fromJson(asJson(data)),
  );

  @override
  Future<TeacherCourse> addTeacherSection(int courseId, String title) => _send(
    'POST',
    '/teacher/courses/$courseId/sections',
    _required,
    (data) => TeacherCourse.fromJson(asJson(data)),
    body: {'title': title.trim()},
  );

  @override
  Future<TeacherCourse> addTeacherLesson(
    int courseId,
    TeacherLessonInput input,
  ) => _send(
    'POST',
    '/teacher/courses/$courseId/lessons',
    _required,
    (data) => TeacherCourse.fromJson(asJson(data)),
    body: input.toJson(),
  );

  @override
  Future<TeacherCourse> deleteTeacherLesson(int courseId, int lessonId) =>
      _send(
        'DELETE',
        '/teacher/courses/$courseId/lessons/$lessonId',
        _required,
        (data) => TeacherCourse.fromJson(asJson(data)),
      );

  @override
  Future<ChatUpload> startTeacherUpload({
    required String name,
    required int size,
    required String type,
  }) => _send(
    'POST',
    '/teacher/uploads',
    _required,
    (data) => ChatUpload.fromJson(asJson(data)),
    body: {'name': name, 'size': size, 'type': type},
  );

  @override
  Future<ChatUpload> resumeTeacherUpload(String uploadId) => _send(
    'POST',
    '/teacher/uploads/${Uri.encodeComponent(uploadId)}/resume',
    _required,
    (data) => ChatUpload.fromJson(asJson(data)),
  );

  @override
  Future<void> completeTeacherUpload(String uploadId) => _send(
    'POST',
    '/teacher/uploads/${Uri.encodeComponent(uploadId)}/complete',
    _required,
    _ignore,
  );

  @override
  Future<Paged<TeacherQuestion>> listTeacherQuestions({int page = 1}) => _get(
    '/teacher/questions',
    _required,
    (json) => Paged.fromJson(json, TeacherQuestion.fromJson),
    query: {'page': page, 'per_page': 20},
  );

  @override
  Future<Paged<TeacherSubmission>> listTeacherSubmissions({
    bool graded = false,
    int page = 1,
  }) => _get(
    '/teacher/submissions',
    _required,
    (json) => Paged.fromJson(json, TeacherSubmission.fromJson),
    query: {
      'status': graded ? 'graded' : 'submitted',
      'page': page,
      'per_page': 20,
    },
  );

  @override
  Future<TeacherSubmission> gradeTeacherSubmission(
    int id, {
    bool sendBack = false,
    int? score,
    String feedback = '',
    Map<int, int>? rubric,
  }) => _send(
    'PUT',
    '/teacher/submissions/$id/grade',
    _required,
    (data) => TeacherSubmission.fromJson(asJson(data)),
    body: {
      'outcome': sendBack ? 'return' : 'grade',
      'score': ?score,
      'feedback': feedback,
      // 113.7 The level chosen for each rubric criterion.
      if (rubric != null && rubric.isNotEmpty)
        'rubric': {for (final e in rubric.entries) '${e.key}': e.value},
    },
  );

  @override
  Future<TeacherEarnings> getTeacherEarnings(TeacherPeriod period) => _get(
    '/teacher/earnings',
    _required,
    TeacherEarnings.fromJson,
    query: {'period': snake(period)},
  );

  // 105.4 Schools: a student and their parents.

  @override
  Future<SchoolMe> getSchoolMe() =>
      _get('/school/me', _required, SchoolMe.fromJson);

  @override
  Future<SchoolTimetable> getStudentTimetable(int studentId) => _get(
    '/school/students/$studentId/timetable',
    _required,
    SchoolTimetable.fromJson,
  );

  @override
  Future<StudentAttendance> getStudentAttendance(
    int studentId, {
    String? from,
    String? to,
  }) => _get(
    '/school/students/$studentId/attendance',
    _required,
    StudentAttendance.fromJson,
    query: {'from': ?from, 'to': ?to},
  );

  @override
  Future<Paged<Homework>> listStudentHomework(
    int studentId, {
    HomeworkStatus status = HomeworkStatus.due,
    int page = 1,
  }) => _get(
    '/school/students/$studentId/homework',
    _required,
    (json) => Paged.fromJson(json, Homework.fromJson),
    query: {'status': status.name, 'page': page, 'per_page': 20},
  );

  @override
  Future<Homework> submitHomework(
    int studentId,
    int homeworkId, {
    String text = '',
    String? uploadId,
  }) => _send(
    'PUT',
    '/school/students/$studentId/homework/$homeworkId/submission',
    _required,
    (data) => Homework.fromJson(asJson(data)),
    body: {'text': text, 'upload_id': ?uploadId},
  );

  @override
  Future<ReportCard> getStudentReportCard(int studentId) => _get(
    '/school/students/$studentId/report-card',
    _required,
    ReportCard.fromJson,
  );

  @override
  Future<ClassGradebook> getClassGradebook(int classId) => _get(
    '/classroom/classes/$classId/gradebook',
    _required,
    ClassGradebook.fromJson,
  );

  // 113.9 Universities

  String _uni(int studentId) => '/school/students/$studentId/university';

  Map<String, dynamic>? _term(int? termId) =>
      termId == null ? null : {'term_id': termId};

  @override
  Future<UniversityStudent> getUniversityStudent(int studentId) =>
      _get(_uni(studentId), _required, UniversityStudent.fromJson);

  @override
  Future<UniRegistration> getUniRegistration(int studentId, {int? termId}) =>
      _get(
        '${_uni(studentId)}/registration',
        _required,
        UniRegistration.fromJson,
        query: _term(termId),
      );

  @override
  Future<UniRegistration> addUniSection(
    int studentId,
    int sectionId, {
    int? termId,
  }) => _send(
    'POST',
    '${_uni(studentId)}/registration/sections',
    _required,
    (data) => UniRegistration.fromJson(asJson(data)),
    body: {'section_id': sectionId, 'term_id': ?termId},
  );

  @override
  Future<UniRegistration> dropUniSection(
    int studentId,
    int sectionId, {
    int? termId,
  }) => _send(
    'DELETE',
    '${_uni(studentId)}/registration/sections/$sectionId',
    _required,
    (data) => UniRegistration.fromJson(asJson(data)),
    query: _term(termId),
  );

  @override
  Future<UniRegistration> submitUniRegistration(int studentId, {int? termId}) =>
      _send(
        'POST',
        '${_uni(studentId)}/registration/submit',
        _required,
        (data) => UniRegistration.fromJson(asJson(data)),
        body: {'term_id': ?termId},
      );

  @override
  Future<UniTimetable> getUniTimetable(int studentId, {int? termId}) => _get(
    '${_uni(studentId)}/timetable',
    _required,
    UniTimetable.fromJson,
    query: _term(termId),
  );

  @override
  Future<UniResults> getUniResults(int studentId) =>
      _get('${_uni(studentId)}/results', _required, UniResults.fromJson);

  @override
  Future<UniResults> getUniTranscript(int studentId) =>
      _get('${_uni(studentId)}/transcript', _required, UniResults.fromJson);

  @override
  Future<UniStudyPlan> getUniStudyPlan(int studentId) =>
      _get('${_uni(studentId)}/plan', _required, UniStudyPlan.fromJson);

  @override
  Future<LecturerHome> getLecturerHome({int? termId}) => _get(
    '/classroom/university',
    _required,
    LecturerHome.fromJson,
    query: _term(termId),
  );

  @override
  Future<UniSectionDetail> getLecturerSection(int sectionId) => _get(
    '/classroom/university/sections/$sectionId',
    _required,
    UniSectionDetail.fromJson,
  );

  @override
  Future<UniSectionAttendance> getSectionAttendance(
    int sectionId, {
    String? date,
  }) => _get(
    '/classroom/university/sections/$sectionId/attendance',
    _required,
    UniSectionAttendance.fromJson,
    query: date == null ? null : {'date': date},
  );

  @override
  Future<UniSectionAttendance> saveSectionAttendance(
    int sectionId,
    String date,
    List<({int studentId, AttendanceStatus status})> items,
  ) => _send(
    'PUT',
    '/classroom/university/sections/$sectionId/attendance',
    _required,
    (data) => UniSectionAttendance.fromJson(asJson(data)),
    body: {
      'date': date,
      'items': [
        for (final item in items)
          {'student_id': item.studentId, 'status': item.status.name},
      ],
    },
  );

  @override
  Future<UniSectionDetail> saveSectionGrades(
    int sectionId,
    List<({int studentId, String? grade, double? mark})> items,
  ) => _send(
    'PUT',
    '/classroom/university/sections/$sectionId/grades',
    _required,
    (data) => UniSectionDetail.fromJson(asJson(data)),
    body: {
      'items': [
        for (final item in items)
          {
            'student_id': item.studentId,
            'grade': item.grade,
            'mark': item.mark,
          },
      ],
    },
  );

  @override
  Future<UniSectionDetail> publishSectionResults(int sectionId) => _send(
    'POST',
    '/classroom/university/sections/$sectionId/publish',
    _required,
    (data) => UniSectionDetail.fromJson(asJson(data)),
  );

  @override
  Future<AdviseeList> listAdvisees({int? termId}) => _get(
    '/classroom/university/advisees',
    _required,
    AdviseeList.fromJson,
    query: _term(termId),
  );

  @override
  Future<AdviseeDetail> getAdvisee(int studentId, {int? termId}) => _get(
    '/classroom/university/advisees/$studentId',
    _required,
    AdviseeDetail.fromJson,
    query: _term(termId),
  );

  @override
  Future<AdviseeDetail> decideAdvisee(
    int studentId, {
    required bool approve,
    String? note,
    int? termId,
  }) => _send(
    'POST',
    '/classroom/university/advisees/$studentId/${approve ? 'approve' : 'return'}',
    _required,
    (data) => AdviseeDetail.fromJson(asJson(data)),
    body: {'term_id': ?termId, 'note': ?note},
  );

  @override
  Future<StudentGrades> getStudentGrades(int studentId) => _get(
    '/school/students/$studentId/grades',
    _required,
    StudentGrades.fromJson,
  );

  @override
  Future<StudentFees> getStudentFees(int studentId) =>
      _get('/school/students/$studentId/fees', _required, StudentFees.fromJson);

  @override
  Future<String> payStudentFee(int studentId, int feeId) => _send(
    'POST',
    '/school/students/$studentId/fees/$feeId/pay',
    _required,
    (data) => reqString(asJson(data), 'payment_url'),
  );

  @override
  Future<Paged<SchoolAnnouncement>> listSchoolAnnouncements({int page = 1}) =>
      _get(
        '/school/announcements',
        _required,
        (json) => Paged.fromJson(json, SchoolAnnouncement.fromJson),
        query: {'page': page, 'per_page': 20},
      );

  @override
  Future<ChatUpload> startSchoolUpload({
    required String name,
    required int size,
    required String type,
  }) => _send(
    'POST',
    '/school/uploads',
    _required,
    (data) => ChatUpload.fromJson(asJson(data)),
    body: {'name': name, 'size': size, 'type': type},
  );

  @override
  Future<ChatUpload> resumeSchoolUpload(String uploadId) => _send(
    'POST',
    '/school/uploads/${Uri.encodeComponent(uploadId)}/resume',
    _required,
    (data) => ChatUpload.fromJson(asJson(data)),
  );

  @override
  Future<void> completeSchoolUpload(String uploadId) => _send(
    'POST',
    '/school/uploads/${Uri.encodeComponent(uploadId)}/complete',
    _required,
    _ignore,
  );

  // 105.4 Schools: the Classroom.

  @override
  Future<ClassroomMe> getClassroomMe() =>
      _get('/classroom/me', _required, ClassroomMe.fromJson);

  @override
  Future<SchoolTimetable> getClassroomTimetable() =>
      _get('/classroom/timetable', _required, SchoolTimetable.fromJson);

  @override
  Future<ClassAttendance> getClassAttendance(int classId, {String? date}) =>
      _get(
        '/classroom/classes/$classId/attendance',
        _required,
        ClassAttendance.fromJson,
        query: {'date': ?date},
      );

  @override
  Future<ClassAttendance> saveClassAttendance(
    int classId,
    String date,
    List<({int studentId, AttendanceStatus status, String? note})> items,
  ) => _send(
    'PUT',
    '/classroom/classes/$classId/attendance',
    _required,
    (data) => ClassAttendance.fromJson(asJson(data)),
    body: {
      'date': date,
      'items': [
        for (final item in items)
          {
            'student_id': item.studentId,
            'status': item.status.name,
            'note': ?item.note,
          },
      ],
    },
  );

  @override
  Future<Paged<ClassroomHomework>> listClassroomHomework({
    int? classId,
    int page = 1,
  }) => _get(
    '/classroom/homework',
    _required,
    (json) => Paged.fromJson(json, ClassroomHomework.fromJson),
    query: {'class_id': ?classId, 'page': page, 'per_page': 20},
  );

  @override
  Future<ClassroomHomework> giveHomework(HomeworkInput input) => _send(
    'POST',
    '/classroom/homework',
    _required,
    (data) => ClassroomHomework.fromJson(asJson(data)),
    body: input.toJson(),
  );

  @override
  Future<ClassroomHomeworkDetail> getClassroomHomework(int id) => _get(
    '/classroom/homework/$id',
    _required,
    ClassroomHomeworkDetail.fromJson,
  );

  @override
  Future<ClassroomHomeworkDetail> markHomework(
    int homeworkId,
    int studentId, {
    required String mark,
    String? feedback,
  }) => _send(
    'PUT',
    '/classroom/homework/$homeworkId/submissions/$studentId',
    _required,
    (data) => ClassroomHomeworkDetail.fromJson(asJson(data)),
    body: {'mark': mark, 'feedback': ?feedback},
  );

  @override
  Future<Paged<SchoolAssessment>> listClassroomAssessments({
    int? classId,
    int page = 1,
  }) => _get(
    '/classroom/assessments',
    _required,
    (json) => Paged.fromJson(json, SchoolAssessment.fromJson),
    query: {'class_id': ?classId, 'page': page, 'per_page': 20},
  );

  @override
  Future<SchoolAssessment> createAssessment(AssessmentInput input) => _send(
    'POST',
    '/classroom/assessments',
    _required,
    (data) => SchoolAssessment.fromJson(asJson(data)),
    body: input.toJson(),
  );

  @override
  Future<AssessmentScores> getAssessmentScores(int id) => _get(
    '/classroom/assessments/$id/scores',
    _required,
    AssessmentScores.fromJson,
  );

  @override
  Future<AssessmentScores> saveAssessmentScores(
    int id,
    List<({int studentId, double? score})> items,
  ) => _send(
    'PUT',
    '/classroom/assessments/$id/scores',
    _required,
    (data) => AssessmentScores.fromJson(asJson(data)),
    body: {
      'items': [
        for (final item in items)
          {'student_id': item.studentId, 'score': item.score},
      ],
    },
  );

  @override
  Future<SchoolAnnouncement> postClassAnnouncement(
    int classId, {
    required String title,
    required String body,
  }) => _send(
    'POST',
    '/classroom/announcements',
    _required,
    (data) => SchoolAnnouncement.fromJson(asJson(data)),
    body: {'class_id': classId, 'title': title, 'body': body},
  );

  // 113.5 The syllabus and the teachers' reports to the school.

  @override
  Future<List<SchoolStudent>> listClassStudents(int classId) => _get(
    '/classroom/classes/$classId/students',
    _required,
    (json) => reqListOf(json, 'items', SchoolStudent.fromJson),
  );

  @override
  Future<ClassSyllabus> getClassSyllabus(int classId) => _get(
    '/classroom/classes/$classId/syllabus',
    _required,
    ClassSyllabus.fromJson,
  );

  @override
  Future<ClassSyllabus> markTopicCovered(
    int classId,
    int topicId, {
    String? coveredOn,
    String? note,
  }) => _send(
    'PUT',
    '/classroom/classes/$classId/syllabus/$topicId',
    _required,
    (data) => ClassSyllabus.fromJson(asJson(data)),
    body: {'covered_on': ?coveredOn, 'note': ?note},
  );

  @override
  Future<ClassSyllabus> unmarkTopicCovered(int classId, int topicId) => _send(
    'DELETE',
    '/classroom/classes/$classId/syllabus/$topicId',
    _required,
    (data) => ClassSyllabus.fromJson(asJson(data)),
  );

  @override
  Future<List<ReportTemplate>> listReportTemplates() => _get(
    '/classroom/report-templates',
    _required,
    (json) => reqListOf(json, 'items', ReportTemplate.fromJson),
  );

  @override
  Future<Paged<TeacherReport>> listTeacherReports({
    ReportStatus? status,
    int? studentId,
    int page = 1,
  }) => _get(
    '/classroom/reports',
    _required,
    (json) => Paged.fromJson(json, TeacherReport.fromJson),
    query: {
      'status': ?status?.name,
      'student_id': ?studentId,
      'page': page,
      'per_page': 20,
    },
  );

  @override
  Future<TeacherReport> getTeacherReport(int id) =>
      _get('/classroom/reports/$id', _required, TeacherReport.fromJson);

  @override
  Future<TeacherReport> createTeacherReport(ReportInput input) => _send(
    'POST',
    '/classroom/reports',
    _required,
    (data) => TeacherReport.fromJson(asJson(data)),
    body: input.toJson(),
  );

  @override
  Future<TeacherReport> updateTeacherReport(int id, ReportInput input) => _send(
    'PUT',
    '/classroom/reports/$id',
    _required,
    (data) => TeacherReport.fromJson(asJson(data)),
    body: {'subject_id': input.subjectId, 'answers': input.answers},
  );

  @override
  Future<void> deleteTeacherReport(int id) =>
      _send('DELETE', '/classroom/reports/$id', _required, _ignore);

  @override
  Future<TeacherReport> sendTeacherReport(int id, {String? note}) => _send(
    'POST',
    '/classroom/reports/$id/send',
    _required,
    (data) => TeacherReport.fromJson(asJson(data)),
    body: {'note': ?note},
  );

  @override
  Future<List<SharedReport>> listSharedReports(int studentId) => _get(
    '/school/students/$studentId/reports',
    _required,
    (json) => reqListOf(json, 'items', SharedReport.fromJson),
  );

  // 113.2 Checking in and out.

  @override
  Future<CheckinToday> getCheckinToday() =>
      _get('/school/checkin', _required, CheckinToday.fromJson);

  @override
  Future<CheckinResult> checkIn({
    required String action,
    String? code,
    double? lat,
    double? lng,
  }) => _send(
    'POST',
    '/school/checkin',
    _required,
    (data) => CheckinResult.fromJson(asJson(data)),
    body: {'action': action, 'code': ?code, 'lat': ?lat, 'lng': ?lng},
  );

  @override
  Future<CheckinMonth> getCheckinHistory({String? month}) => _get(
    '/school/checkin/history',
    _required,
    CheckinMonth.fromJson,
    query: {'month': ?month},
  );

  @override
  Future<CheckinMonth> getStudentCheckins(int studentId, {String? month}) =>
      _get(
        '/school/students/$studentId/checkins',
        _required,
        CheckinMonth.fromJson,
        query: {'month': ?month},
      );

  // 113.3 Teachers and staff.

  @override
  Future<StaffMe> getStaffMe() =>
      _get('/staff/me', _required, StaffMe.fromJson);

  @override
  Future<Paged<LeaveRequest>> listLeaveRequests({int page = 1}) => _get(
    '/staff/leave',
    _required,
    (json) => Paged.fromJson(json, LeaveRequest.fromJson),
    query: {'page': page, 'per_page': 20},
  );

  @override
  Future<LeaveRequest> requestLeave(LeaveInput input) => _send(
    'POST',
    '/staff/leave',
    _required,
    (data) => LeaveRequest.fromJson(asJson(data)),
    body: input.toJson(),
  );

  @override
  Future<void> withdrawLeaveRequest(int id) =>
      _send('DELETE', '/staff/leave/$id', _required, _ignore);

  @override
  Future<Paged<SchoolAnnouncement>> listStaffAnnouncements({int page = 1}) =>
      _get(
        '/staff/announcements',
        _required,
        (json) => Paged.fromJson(json, SchoolAnnouncement.fromJson),
        query: {'page': page, 'per_page': 20},
      );

  // 113.4 The parent's area.

  @override
  Future<ParentMe> getParentMe() =>
      _get('/parent/me', _required, ParentMe.fromJson);

  @override
  Future<ChildDay> getChildDay(int studentId) =>
      _get('/parent/children/$studentId/day', _required, ChildDay.fromJson);

  @override
  Future<Paged<PermissionSlip>> listPermissionSlips({
    int? studentId,
    int page = 1,
  }) => _get(
    '/parent/slips',
    _required,
    (json) => Paged.fromJson(json, PermissionSlip.fromJson),
    query: {'student_id': ?studentId, 'page': page, 'per_page': 20},
  );

  @override
  Future<PermissionSlip> answerPermissionSlip(
    int slipId, {
    required int studentId,
    required SlipAnswer answer,
    required String signedName,
  }) => _send(
    'POST',
    '/parent/slips/$slipId/answers',
    _required,
    (data) => PermissionSlip.fromJson(asJson(data)),
    body: {
      'student_id': studentId,
      'answer': answer.name,
      'signed_name': signedName,
    },
  );

  @override
  Future<List<AbsenceExcuse>> listAbsenceExcuses(int studentId) => _get(
    '/parent/children/$studentId/excuses',
    _required,
    (json) => listOf(json, 'items', AbsenceExcuse.fromJson),
  );

  @override
  Future<AbsenceExcuse> sendAbsenceExcuse(
    int studentId, {
    required String startsOn,
    String? endsOn,
    required String reason,
    String? uploadId,
  }) => _send(
    'POST',
    '/parent/children/$studentId/excuses',
    _required,
    (data) => AbsenceExcuse.fromJson(asJson(data)),
    body: {
      'starts_on': startsOn,
      'ends_on': endsOn,
      'reason': reason,
      'upload_id': uploadId,
    },
  );

  @override
  Future<void> withdrawAbsenceExcuse(int excuseId) =>
      _send('DELETE', '/parent/excuses/$excuseId', _required, _ignore);

  @override
  Future<ChildPickup> getChildPickup(int studentId) => _get(
    '/parent/children/$studentId/pickup',
    _required,
    ChildPickup.fromJson,
  );

  @override
  Future<ChildPickup> saveChildPickup(
    int studentId,
    List<PickupPersonInput> people,
  ) => _send(
    'PUT',
    '/parent/children/$studentId/pickup',
    _required,
    (data) => ChildPickup.fromJson(asJson(data)),
    body: {
      'people': [for (final p in people) p.toJson()],
    },
  );

  @override
  Future<ChildPickup> savePickupNote(
    int studentId, {
    String? date,
    required String name,
    String? relation,
    String? phone,
    String? note,
  }) => _send(
    'PUT',
    '/parent/children/$studentId/pickup/note',
    _required,
    (data) => ChildPickup.fromJson(asJson(data)),
    body: {
      'date': date,
      'name': name,
      'relation': relation,
      'phone': phone,
      'note': note,
    },
  );

  @override
  Future<ChildPickup> deletePickupNote(int studentId, {String? date}) => _send(
    'DELETE',
    '/parent/children/$studentId/pickup/note',
    _required,
    (data) => ChildPickup.fromJson(asJson(data)),
    query: {'date': ?date},
  );

  // 113.12 Payslips.

  @override
  Future<PayslipPage> listPayslips({int page = 1}) => _get(
    '/staff/payslips',
    _required,
    PayslipPage.fromJson,
    query: {'page': page, 'per_page': 24},
  );

  @override
  Future<Payslip> getPayslip(int id) =>
      _get('/staff/payslips/$id', _required, Payslip.fromJson);

  // 113.6 Messages between teachers and families.

  @override
  Future<SchoolMessages> getSchoolMessages() =>
      _get('/school/messages', _required, SchoolMessages.fromJson);

  @override
  Future<String> openSchoolConversation(int personId) => _send(
    'POST',
    '/school/messages/conversations',
    _required,
    (data) => reqString(asJson(data), 'conversation_id'),
    body: {'person_id': personId},
  );

  @override
  Future<({int sent, int notInApp})> messageClass(
    int classId, {
    required ClassAudience to,
    required String clientId,
    required String text,
  }) =>
      _send('POST', '/classroom/classes/$classId/messages', _required, (data) {
        final json = asJson(data);
        return (
          sent: intOr(json, 'sent', 0),
          notInApp: intOr(json, 'not_in_app', 0),
        );
      }, body: {'to': to.name, 'client_id': clientId, 'text': text});

  // 113.10 The school bus.

  @override
  Future<List<StudentBusTrip>> getStudentBus(int studentId) => _get(
    '/school/students/$studentId/bus',
    _required,
    (json) => listOf(json, 'items', StudentBusTrip.fromJson),
  );

  @override
  Future<List<BusCrewRoute>> listBusCrewRoutes() => _get(
    '/school/bus/routes',
    _required,
    (json) => listOf(json, 'items', BusCrewRoute.fromJson),
  );

  @override
  Future<BusRun> startBusRun(int routeId, BusTrip trip) => _send(
    'POST',
    '/school/bus/routes/$routeId/runs',
    _required,
    (data) => BusRun.fromJson(asJson(data)),
    body: {'trip': trip.name},
  );

  @override
  Future<BusRun> getBusRun(int runId) =>
      _get('/school/bus/runs/$runId', _required, BusRun.fromJson);

  @override
  Future<void> sendBusLocation(
    int runId,
    double lat,
    double lng, {
    double? accuracy,
  }) => _send(
    'PUT',
    '/school/bus/runs/$runId/location',
    _required,
    _ignore,
    body: {'lat': lat, 'lng': lng, 'accuracy': ?accuracy},
  );

  @override
  Future<BusRider> markBusRider(
    int runId,
    int studentId,
    BusMarkStatus status,
  ) => _send(
    'PUT',
    '/school/bus/runs/$runId/riders/$studentId',
    _required,
    (data) => BusRider.fromJson(asJson(data)),
    body: {'status': status.name},
  );

  @override
  Future<BusRun> endBusRun(int runId) => _send(
    'POST',
    '/school/bus/runs/$runId/end',
    _required,
    (data) => BusRun.fromJson(asJson(data)),
  );

  // 113.11 The library.

  @override
  Future<LibraryBookPage> listLibraryBooks({
    String? query,
    String? category,
    int page = 1,
  }) => _get(
    '/school/library/books',
    _required,
    LibraryBookPage.fromJson,
    query: {
      if (query != null && query.isNotEmpty) 'q': query,
      if (category != null && category.isNotEmpty) 'category': category,
      'page': page,
    },
  );

  @override
  Future<LibraryBookDetail> getLibraryBook(int bookId) => _get(
    '/school/library/books/$bookId',
    _required,
    LibraryBookDetail.fromJson,
  );

  @override
  Future<LibraryHold> holdLibraryBook(int bookId, {int? personId}) => _send(
    'POST',
    '/school/library/books/$bookId/hold',
    _required,
    (data) => LibraryHold.fromJson(asJson(data)),
    body: {'person_id': ?personId},
  );

  @override
  Future<void> cancelLibraryHold(int holdId) =>
      _send('DELETE', '/school/library/holds/$holdId', _required, _ignore);

  @override
  Future<LibraryLoans> listLibraryLoans({int? personId}) => _get(
    '/school/library/loans',
    _required,
    LibraryLoans.fromJson,
    query: {'person_id': ?personId},
  );

  // 113.8 The calendar, the exams' timetable and behaviour.

  @override
  Future<SchoolCalendar> getSchoolCalendar({
    required String from,
    required String to,
    int? studentId,
  }) => _get(
    '/school/calendar',
    _required,
    SchoolCalendar.fromJson,
    query: {'from': from, 'to': to, 'student_id': ?studentId},
  );

  @override
  Future<ExamLists> getStudentExams(int studentId) =>
      _get('/school/students/$studentId/exams', _required, ExamLists.fromJson);

  @override
  Future<StudentBehaviour> getStudentBehaviour(int studentId, {int page = 1}) =>
      _get(
        '/school/students/$studentId/behaviour',
        _required,
        StudentBehaviour.fromJson,
        query: {'page': page, 'per_page': 50},
      );

  @override
  Future<ExamLists> listClassroomExams({int? classId}) => _get(
    '/classroom/exams',
    _required,
    ExamLists.fromJson,
    query: {'class_id': ?classId},
  );

  @override
  Future<List<BehaviourCategory>> listBehaviourCategories() => _get(
    '/classroom/behaviour/categories',
    _required,
    (json) => listOf(json, 'items', BehaviourCategory.fromJson),
  );

  @override
  Future<ClassBehaviour> getClassBehaviour(int classId, {int? studentId}) =>
      _get(
        '/classroom/classes/$classId/behaviour',
        _required,
        ClassBehaviour.fromJson,
        query: {'student_id': ?studentId},
      );

  @override
  Future<BehaviourNote> writeBehaviour({
    required int studentId,
    required int categoryId,
    String? note,
  }) => _send(
    'POST',
    '/classroom/behaviour',
    _required,
    (data) => BehaviourNote.fromJson(asJson(data)),
    body: {
      'student_id': studentId,
      'category_id': categoryId,
      if (note != null && note.trim().isNotEmpty) 'note': note.trim(),
    },
  );

  @override
  Future<void> deleteBehaviour(int noteId) =>
      _send('DELETE', '/classroom/behaviour/$noteId', _required, _ignore);
}
