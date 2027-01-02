import 'package:yallapp/core/api/api_exception.dart';
import 'package:yallapp/core/api/models/json.dart' show listOf, snake;
import 'package:yallapp/core/api/models/models.dart';
import 'package:yallapp/core/config/build_config_data.dart' show AppRole;
import 'package:yallapp/core/api/yallapp_api.dart';

import 'bus_library_fixtures.dart';
import 'salary_fixtures.dart';
import 'fixtures.dart';
import 'market_order_fixtures.dart';
import 'parent_fixtures.dart';

/// An in-memory [YallappApi] that answers with contract-shaped fixtures and
/// records every call.
class FakeApi implements YallappApi {
  FakeApi({
    Map<String, dynamic>? config,
    Map<String, dynamic>? course,
    Map<String, dynamic>? lesson,
    this.verifyResult,
  }) : config = config ?? configJson(),
       course = course ?? courseDetailJson(),
       lesson = lesson ?? textLessonJson();

  Map<String, dynamic> config;
  Map<String, dynamic> course;
  Map<String, dynamic> lesson;
  Map<String, dynamic>? verifyResult;

  /// `DeviceList.limit` (0: no limit).
  int deviceLimit = 2;

  final calls = <String>[];

  /// Thrown by the next call with this name, then cleared.
  final failures = <String, ApiException>{};

  Future<T> _answer<T>(String name, T Function() value) async {
    calls.add(name);
    final failure = failures.remove(name);
    if (failure != null) throw failure;
    return value();
  }

  int count(String name) => calls.where((c) => c == name).length;

  @override
  Future<AppConfig> getConfig() =>
      _answer('getConfig', () => AppConfig.fromJson(config));

  @override
  Future<List<HomeSection>> getHome() => _answer(
    'getHome',
    () => [
      for (final s in homeJson()['sections'] as List)
        HomeSection.fromJson(s as Map<String, dynamic>),
    ],
  );

  @override
  Future<OtpRequestResult> requestOtp({
    required String countryCode,
    required String phone,
  }) => _answer(
    'requestOtp',
    () => OtpRequestResult.fromJson({
      'request_id': 'req-1',
      'code_length': 6,
      'resend_after_seconds': 45,
      'expires_in_seconds': 300,
    }),
  );

  String? lastPhone;
  String? lastCode;

  /// 118 Whether the last code was for a forgotten password.
  bool lastVerifyReset = false;

  @override
  Future<VerifyResult> verifyOtp({
    required String requestId,
    required String code,
    required DeviceInput device,
    bool reset = false,
  }) {
    lastCode = code;
    lastVerifyReset = reset;
    return _answer(
      'verifyOtp',
      () => VerifyResult.fromJson(verifyResult ?? sessionJson()),
    );
  }

  String? lastEmail;
  String? lastPassword;

  /// 200.3 Whether the last email code was asked for a forgotten password.
  bool? lastEmailReset;

  @override
  Future<OtpRequestResult> requestEmailCode({
    required String email,
    bool reset = false,
  }) {
    lastEmail = email;
    lastEmailReset = reset;
    return _answer(
      'requestEmailCode',
      () => OtpRequestResult.fromJson({
        'request_id': 'req-email-1',
        'code_length': 6,
        'resend_after_seconds': 45,
        'expires_in_seconds': 300,
      }),
    );
  }

  /// 118 What the last password sign-in sent besides the email.
  String? lastUsername;
  String? lastPasswordPhone;

  @override
  Future<Session> signInWithPassword({
    String? email,
    String? countryCode,
    String? phone,
    String? username,
    required String password,
    required DeviceInput device,
  }) {
    lastEmail = email;
    lastUsername = username;
    lastPasswordPhone = phone == null ? null : '$countryCode$phone';
    lastPassword = password;
    return _answer('signInWithPassword', () => Session.fromJson(sessionJson()));
  }

  /// 259 The build the last reviewer sign-in came from.
  int? lastReviewerBuild;

  @override
  Future<Session> signInAsReviewer({
    required int build,
    required DeviceInput device,
  }) {
    lastReviewerBuild = build;
    return _answer('signInAsReviewer', () => Session.fromJson(sessionJson()));
  }

  String? lastResetToken;

  @override
  Future<Session> resetPassword({
    required String resetToken,
    required String password,
    required DeviceInput device,
  }) {
    lastResetToken = resetToken;
    lastPassword = password;
    return _answer('resetPassword', () => Session.fromJson(sessionJson()));
  }

  String? lastCurrentPassword;

  @override
  Future<void> changePassword({
    required String currentPassword,
    required String password,
  }) {
    lastCurrentPassword = currentPassword;
    lastPassword = password;
    return _answer('changePassword', () {});
  }

  RegisterInput? lastRegister;

  @override
  Future<Session> register(RegisterInput input) {
    lastRegister = input;
    return _answer('register', () => Session.fromJson(sessionJson()));
  }

  @override
  Future<Tokens> refreshTokens(String refreshToken) => _answer(
    'refreshTokens',
    () => Tokens.fromJson({
      'access_token': 'access-2',
      'refresh_token': 'refresh-2',
      'expires_in': 900,
    }),
  );

  @override
  Future<void> logout() => _answer('logout', () {});

  /// 112.5 The coupons the course checkout was asked with, and those that apply.
  final checkoutCoupons = <String?>[];
  Set<String> goodCoupons = {'WELCOME10'};

  @override
  Future<CouponCheck> checkCourseCoupon(int courseId, String code) =>
      _answer('checkCourseCoupon', () => _coupon(code));

  /// 113.1 Coupons that take the whole price: checking out with one enrols.
  Set<String> freeCoupons = {};

  CouponCheck _coupon(String code) => freeCoupons.contains(code.toUpperCase())
      ? CouponCheck.fromJson({
          'code': code.toUpperCase(),
          'status': 'applied',
          'message': null,
          'price': '₺450.00',
          'discount': '₺450.00',
          'total': '₺0.00',
          'free': true,
        })
      : CouponCheck.fromJson({
          'code': code.toUpperCase(),
          'status': goodCoupons.contains(code.toUpperCase())
              ? 'applied'
              : 'invalid',
          'message': goodCoupons.contains(code.toUpperCase())
              ? null
              : "This coupon doesn't exist.",
          'price': '₺450.00',
          'discount': goodCoupons.contains(code.toUpperCase())
              ? '₺45.00'
              : null,
          'total': goodCoupons.contains(code.toUpperCase())
              ? '₺405.00'
              : '₺450.00',
        });

  @override
  Future<CheckoutLink> createCheckoutLink(int courseId, {String? coupon}) =>
      _answer('createCheckoutLink', () {
        checkoutCoupons.add(coupon);
        return _link(coupon, [courseId]);
      });

  /// 123 The course cart: the price of each course by ID (`EGP 390.00`
  /// style), the courses the student has, and coupons taking 20% off.
  final cartPrices = <int, double>{1: 390, 2: 450};
  final cartOwned = <int>{};
  final cartTitles = <int, String>{};
  final cartImages = <int, String>{};
  final cartCoupons = <String>{'NOOR20'};
  final cartCheckouts = <({List<int> courses, String? coupon, String? card})>[];

  /// 123 The student's saved cards (`GET /me/cards`).
  List<Map<String, dynamic>> savedCards = [
    {
      'id': '7',
      'brand': 'visa',
      'last4': '4821',
      'exp_month': 8,
      'exp_year': 2028,
      'default': true,
    },
  ];

  /// How the cart writes an amount.
  String Function(double) cartMoney = (v) => 'EGP ${v.toStringAsFixed(2)}';

  String _egp(double v) => cartMoney(v);

  @override
  Future<CourseCart> quoteCourseCart(List<int> courseIds, {String? coupon}) =>
      _answer('quoteCourseCart', () {
        var subtotal = 0.0;
        final lines = [
          for (final id in courseIds)
            () {
              final price = cartPrices[id] ?? 0;
              final ok = !cartOwned.contains(id) && cartPrices.containsKey(id);
              if (ok) subtotal += price;
              return {
                'course_id': id,
                'title': cartTitles[id] ?? 'Course $id',
                'image_url': cartImages[id],
                'price': _egp(price),
                'available': ok,
                'problem': ok ? null : 'You already have this course.',
              };
            }(),
        ];
        final applied = coupon != null && cartCoupons.contains(coupon);
        final off = applied ? subtotal * 0.2 : 0.0;
        return CourseCart.fromJson({
          'lines': lines,
          'subtotal': _egp(subtotal),
          'discount': applied ? _egp(off) : null,
          'total': _egp(subtotal - off),
          'currency': 'EGP',
          'coupon': coupon == null
              ? null
              : {
                  'code': coupon,
                  'status': applied ? 'applied' : 'invalid',
                  'label': applied ? '20%' : null,
                  'message': applied ? null : "This coupon doesn't exist.",
                },
        });
      });

  @override
  Future<CheckoutLink> createCourseCartCheckoutLink(
    List<int> courseIds, {
    String? coupon,
    String? cardId,
  }) => _answer('createCourseCartCheckoutLink', () {
    cartCheckouts.add((courses: courseIds, coupon: coupon, card: cardId));
    return _link(null, courseIds);
  });

  @override
  Future<List<SavedCard>> listSavedCards() => _answer(
    'listSavedCards',
    () => [for (final c in savedCards) SavedCard.fromJson(c)],
  );

  CheckoutLink _link(String? coupon, List<int> courseIds) {
    final free = coupon != null && freeCoupons.contains(coupon);
    return CheckoutLink.fromJson({
      'url': 'https://your-academy.com/checkout?token=once',
      'expires_at': '2026-10-12T09:05:00Z',
      'open_in': 'in_app',
      if (free) 'enrolled': true,
      if (free) 'course_ids': courseIds,
    });
  }

  /// 113.1 What `listBundles` and `getBundle` answer, and the bundle
  /// checkouts asked for (bundle, coupon).
  List<Map<String, dynamic>> bundles = [];
  Map<String, dynamic> bundle = bundleDetailJson();
  final bundleCheckouts = <(int, String?)>[];

  @override
  Future<List<Bundle>> listBundles() => _answer(
    'listBundles',
    () => [for (final b in bundles) Bundle.fromJson(b)],
  );

  @override
  Future<BundleDetail> getBundle(int bundleId) =>
      _answer('getBundle', () => BundleDetail.fromJson(bundle));

  @override
  Future<CheckoutLink> createBundleCheckoutLink(
    int bundleId, {
    String? coupon,
  }) => _answer('createBundleCheckoutLink', () {
    bundleCheckouts.add((bundleId, coupon));
    return _link(coupon, [1, 2, 3]);
  });

  @override
  Future<CouponCheck> checkBundleCoupon(int bundleId, String code) =>
      _answer('checkBundleCoupon', () => _coupon(code));

  /// 48 What `GET /links/resolve` answers, by address (none: kind null).
  final resolvedLinks = <String, Map<String, dynamic>>{};
  final resolvedUrls = <String>[];

  @override
  Future<LinkResolution> resolveLink(String url) => _answer('resolveLink', () {
    resolvedUrls.add(url);
    return LinkResolution.fromJson(
      resolvedLinks[url] ?? {'kind': null, 'id': null},
    );
  });

  /// 124.9 The pages asked to open signed in, and whether the app hides the
  /// site's header and footer on each.
  final webLinks = <({String url, bool appView})>[];

  @override
  Future<WebLink> createWebLink(
    String url, {
    bool appView = false,
  }) => _answer('createWebLink', () {
    webLinks.add((url: url, appView: appView));
    return WebLink.fromJson({
      'url':
          '${Uri.parse(url).origin}/?yallapp_link=one-time-${webLinks.length}',
      'expires_at': '2026-11-12T10:05:00Z',
    });
  });

  /// 104 What [getMe] answers (a courier has `roles: ['courier']`).
  Map<String, dynamic> me = userJson();

  @override
  Future<User> getMe() => _answer('getMe', () => User.fromJson(me));

  @override
  Future<User> updateMe({String? name, String? email, String? city}) =>
      _answer('updateMe', () => User.fromJson({...userJson(), 'name': ?name}));

  @override
  Future<void> deleteMe() => _answer('deleteMe', () {});

  @override
  Future<DeviceList> listDevices() => _answer(
    'listDevices',
    () => DeviceList.fromJson({
      'items': [
        {
          'id': 'dev-1',
          'platform': 'android',
          'name': 'Pixel 8',
          'last_seen_at': '2026-10-12T08:00:00Z',
          'current': true,
        },
      ],
      'limit': deviceLimit,
    }),
  );

  @override
  Future<void> removeDevice(String deviceId) => _answer('removeDevice', () {});

  @override
  Future<void> setPushToken(
    String token,
    NotificationPreferences preferences, {
    PushProvider provider = PushProvider.fcm,
    String? language,
    AppRole? role,
  }) => _answer('setPushToken', () {
    pushTokens.add((token: token, provider: provider));
    pushLanguages.add(language);
    pushRoles.add(role);
  });

  /// 36 The push tokens the app registered, with their provider.
  final pushTokens = <({String token, PushProvider provider})>[];

  /// 85.1 The language sent with each of them.
  final pushLanguages = <String?>[];

  /// 112.3 The build's role sent with each push token.
  final pushRoles = <AppRole?>[];

  @override
  Future<List<Category>> listCategories() => _answer(
    'listCategories',
    () => [
      Category.fromJson({'id': 4, 'name': 'Design', 'count': 12}),
    ],
  );

  @override
  Future<Paged<CourseSummary>> listCourses(CourseQuery query) => _answer(
    'listCourses',
    () => Paged.fromJson(
      pageJson([courseSummaryJson(enrolled: catalogEnrolled)]),
      CourseSummary.fromJson,
    ),
  );

  /// 45 Whether the catalog's course says the student is enrolled.
  bool catalogEnrolled = false;

  @override
  Future<CourseDetail> getCourse(int courseId) =>
      _answer('getCourse', () => CourseDetail.fromJson(course));

  /// 45 The curriculum `getCurriculum` answers; [curriculumJson] by default.
  Map<String, dynamic>? curriculum;

  @override
  Future<List<Topic>> getCurriculum(int courseId) => _answer(
    'getCurriculum',
    () => [
      for (final t in (curriculum ?? curriculumJson())['topics'] as List)
        Topic.fromJson(t as Map<String, dynamic>),
    ],
  );

  @override
  Future<Enrollment> enrollFree(int courseId) => _answer(
    'enrollFree',
    () => Enrollment.fromJson({
      'course_id': courseId,
      'enrolled_at': '2026-10-12T09:00:00Z',
    }),
  );

  /// 73 Every course started again.
  final restarted = <int>[];

  @override
  Future<Progress> restartCourse(int courseId) => _answer('restartCourse', () {
    restarted.add(courseId);
    return Progress.fromJson({
      'course_id': courseId,
      'completed_items': 0,
      'total_items': 20,
      'percent': 0,
      'course_completed': false,
      'completed_at': null,
    });
  });

  @override
  Future<Paged<MyCourse>> listMyCourses({
    MyCoursesStatus status = MyCoursesStatus.inProgress,
    int page = 1,
  }) => _answer(
    'listMyCourses',
    () => Paged.fromJson(
      pageJson(
        status == MyCoursesStatus.completed
            ? completedCourses
            : [myCourseJson()],
      ),
      MyCourse.fromJson,
    ),
  );

  /// 45 What My courses › Completed lists.
  List<Map<String, dynamic>> completedCourses = [];

  @override
  Future<List<CourseSummary>> listWishlist() =>
      _answer('listWishlist', () => <CourseSummary>[]);

  @override
  Future<void> addToWishlist(int courseId) => _answer('addToWishlist', () {});

  @override
  Future<void> removeFromWishlist(int courseId) =>
      _answer('removeFromWishlist', () {});

  @override
  Future<Lesson> getLesson(int lessonId) =>
      _answer('getLesson', () => Lesson.fromJson(lessons[lessonId] ?? lesson));

  /// 45 Lessons by ID; [lesson] for the others.
  final lessons = <int, Map<String, dynamic>>{};

  @override
  Future<void> saveLessonProgress(
    int lessonId, {
    required int positionSeconds,
    required double watchedPercent,
  }) => _answer(
    'saveLessonProgress',
    () => savedProgress.add((positionSeconds, watchedPercent)),
  );

  /// 40 Every progress report: position in seconds and watched percent.
  final savedProgress = <(int, double)>[];

  @override
  Future<Progress> completeLesson(int lessonId) => _answer(
    'completeLesson',
    () => Progress.fromJson({
      'course_id': 1,
      'completed_items': 13,
      'total_items': 20,
      'percent': 65,
      'course_completed': false,
    }),
  );

  /// 45 What `downloadLesson` answers, per lesson; a video file by default.
  final downloads = <int, Map<String, dynamic>>{};

  @override
  Future<LessonDownload> downloadLesson(int lessonId) => _answer(
    'downloadLesson',
    () => LessonDownload.fromJson(
      downloads[lessonId] ??
          {
            'lesson_id': lessonId,
            'course_id': 1,
            'files': [
              {
                'kind': 'video',
                'url': 'https://academy.test/wp-json/yallapp/v1/media/9?dl=1',
              },
            ],
            'expires_at': DateTime.now()
                .add(const Duration(minutes: 15))
                .toUtc()
                .toIso8601String(),
            'keep_days': 30,
          },
    ),
  );

  /// 45 Lessons `checkDownloads` refuses, and whether downloads are on.
  final refusedDownloads = <int>{};
  bool downloadsOn = true;

  @override
  Future<DownloadCheck> checkDownloads(List<int> lessonIds) => _answer(
    'checkDownloads',
    () => DownloadCheck(
      allowed: [
        for (final id in lessonIds)
          if (downloadsOn && !refusedDownloads.contains(id)) id,
      ],
      refused: [
        for (final id in lessonIds)
          if (!downloadsOn || refusedDownloads.contains(id)) id,
      ],
      downloads: downloadsOn,
    ),
  );

  @override
  Future<Quiz> getQuiz(int quizId) =>
      _answer('getQuiz', () => Quiz.fromJson(quiz ?? quizJson()));

  /// 113.7 The quiz `getQuiz` answers; the fixture's when null.
  Map<String, dynamic>? quiz;

  /// 112.5 The attempt started and the result sent back, when a test sets them.
  Map<String, dynamic>? attempt;
  Map<String, dynamic>? attemptResult;

  /// 112.5 The answers of each submitted attempt.
  final submittedAnswers = <List<AnswerInput>>[];

  @override
  Future<Attempt> startAttempt(int quizId) =>
      _answer('startAttempt', () => Attempt.fromJson(attempt ?? attemptJson()));

  @override
  Future<AttemptResult> submitAttempt(
    int quizId,
    int attemptId,
    List<AnswerInput> answers,
  ) => _answer('submitAttempt', () {
    submittedAnswers.add(answers);
    return AttemptResult.fromJson(
      attemptResult ??
          {
            'attempt_id': attemptId,
            'quiz_id': quizId,
            'quiz_title': 'Module 2 quiz',
            'status': 'passed',
            'score_percent': 100,
            'finished_at': '2026-10-12T09:05:00Z',
          },
    );
  });

  @override
  Future<Paged<AttemptResult>> listMyAttempts({int page = 1}) => _answer(
    'listMyAttempts',
    () => Paged.fromJson(pageJson([]), AttemptResult.fromJson),
  );

  @override
  Future<List<Certificate>> listCertificates() => _answer(
    'listCertificates',
    () => [for (final c in certificates) Certificate.fromJson(c)],
  );

  /// `GET /me/certificates` items (112.5 with their PDF).
  List<Map<String, dynamic>> certificates = [];

  @override
  Future<List<SiteSubscription>> listSubscriptions() => _answer(
    'listSubscriptions',
    () => [for (final s in subscriptions) SiteSubscription.fromJson(s)],
  );

  /// 90.3 `GET /me/subscriptions` items.
  List<Map<String, dynamic>> subscriptions = [];

  List<Map<String, dynamic>> notifications = [
    notificationJson(),
    notificationJson(id: 2, type: 'qna_answer', courseId: 42, questionId: 3),
  ];

  @override
  Future<NotificationPage> listNotifications({
    int page = 1,
    int perPage = 20,
  }) => _answer(
    'listNotifications',
    () => NotificationPage.fromJson({
      ...pageJson(notifications),
      'unread_count': notifications.where((n) => n['read'] != true).length,
    }),
  );

  @override
  Future<ChatSession> startChatSession() => _answer(
    'startChatSession',
    () => ChatSession(
      token: 'chat-token-${count('startChatSession')}',
      expiresAt: DateTime.now().toUtc().add(const Duration(hours: 1)),
      baseUrl: 'https://yallapp.example/api/app/app-1',
    ),
  );

  @override
  Future<ChatSession> startBillingSession() => _answer(
    'startBillingSession',
    () => ChatSession(
      token: 'billing-token-${count('startBillingSession')}',
      expiresAt: DateTime.now().toUtc().add(const Duration(hours: 1)),
      baseUrl: 'https://yallapp.example/api/app/app-1',
    ),
  );

  /// 85.3 The item counts the app reported for its cart.
  final carts = <int>[];

  @override
  Future<void> setCart(int items) => _answer('setCart', () => carts.add(items));

  @override
  Future<void> markNotificationsRead() => _answer('markNotificationsRead', () {
    notifications = [
      for (final n in notifications) {...n, 'read': true},
    ];
  });

  /// 71 What `GET /me/orders` answers.
  List<Map<String, dynamic>> orders = [orderJson()];

  @override
  Future<Paged<Order>> listOrders({int page = 1}) => _answer(
    'listOrders',
    () => Paged.fromJson(pageJson(orders), Order.fromJson),
  );

  Map<String, dynamic> order = orderJson();

  @override
  Future<Order> getOrder(int orderId) =>
      _answer('getOrder', () => Order.fromJson(order));

  /// 91.3 What the last return request said.
  ({ReturnReason reason, String? note})? lastReturn;

  @override
  Future<Order> requestReturn(
    int orderId, {
    required ReturnReason reason,
    String? note,
  }) => _answer('requestReturn', () {
    lastReturn = (reason: reason, note: note);
    order = {
      ...order,
      'can_return': false,
      'return_request': {
        'status': 'requested',
        'reason': snake(reason),
        'note': note,
        'requested_at': '2026-10-26T12:00:00Z',
        'decided_at': null,
        'reply': null,
      },
    };
    return Order.fromJson(order);
  });

  Map<String, dynamic> orderTimes = orderTimesJson();

  @override
  Future<OrderTimes> getOrderTimes() =>
      _answer('getOrderTimes', () => OrderTimes.fromJson(orderTimes));

  Map<String, dynamic> reviews = reviewPageJson();

  @override
  Future<ReviewPage> listReviews(int courseId, {int page = 1}) =>
      _answer('listReviews', () => ReviewPage.fromJson(reviews));

  ({int rating, String text})? savedReview;

  @override
  Future<Review> saveMyReview(
    int courseId, {
    required int rating,
    String text = '',
  }) => _answer('saveMyReview', () {
    savedReview = (rating: rating, text: text);
    final review = reviewJson(id: 9, rating: rating, mine: true);
    reviews = {...reviews, 'mine': review};
    return Review.fromJson(review);
  });

  List<Map<String, dynamic>> questions = [questionJson()];

  /// 113.7 The lesson the last list was asked for.
  int? listedLesson;

  @override
  Future<Paged<CourseQuestion>> listQuestions(
    int courseId, {
    int page = 1,
    int? lessonId,
  }) => _answer('listQuestions', () {
    listedLesson = lessonId;
    return Paged.fromJson(
      pageJson([
        for (final q in questions)
          if (lessonId == null || q['lesson_id'] == lessonId) q,
      ]),
      CourseQuestion.fromJson,
    );
  });

  String? lastQuestion;
  int? lastQuestionLesson;

  @override
  Future<CourseQuestion> askQuestion(
    int courseId,
    String text, {
    int? lessonId,
  }) => _answer('askQuestion', () {
    lastQuestion = text;
    lastQuestionLesson = lessonId;
    final question = {
      ...questionJson(id: 5, answers: 0),
      'text': text,
      'lesson_id': lessonId,
    };
    questions = [question, ...questions];
    return CourseQuestion.fromJson(question);
  });

  // 113.7 Pinned and deleted questions and answers.
  final pinned = <int, bool>{};
  final deletedQuestions = <int>[];
  final deletedAnswers = <int>[];

  @override
  Future<void> pinQuestion(int questionId, {required bool pinned}) =>
      _answer('pinQuestion', () => this.pinned[questionId] = pinned);

  @override
  Future<void> deleteQuestion(int questionId) =>
      _answer('deleteQuestion', () => deletedQuestions.add(questionId));

  @override
  Future<void> deleteAnswer(int questionId, int answerId) =>
      _answer('deleteAnswer', () => deletedAnswers.add(answerId));

  // 113.7 Learning paths, points and badges, notes and bookmarks.

  List<Map<String, dynamic>> learningPaths = [learningPathJson()];
  Map<String, dynamic> achievements = achievementsJson();
  Map<String, dynamic> leaderboard = leaderboardJson();
  bool? leaderboardCohort;
  List<Map<String, dynamic>> notes = [noteJson()];
  final bookmarks = <int>{};
  int _nextNote = 50;

  @override
  Future<List<LearningPath>> listLearningPaths() => _answer(
    'listLearningPaths',
    () => [for (final p in learningPaths) LearningPath.fromJson(p)],
  );

  @override
  Future<LearningPath> getLearningPath(int pathId) => _answer(
    'getLearningPath',
    () => LearningPath.fromJson(
      learningPaths.firstWhere((p) => p['id'] == pathId),
    ),
  );

  @override
  Future<Achievements> getAchievements() =>
      _answer('getAchievements', () => Achievements.fromJson(achievements));

  /// 123 The week `getLearningTime` answers, and the seconds the app sent.
  Map<String, dynamic> learningTime = {
    'days': [
      for (var i = 6; i >= 0; i--)
        {
          'date': DateTime(
            2026,
            11,
            11,
          ).subtract(Duration(days: i)).toIso8601String().substring(0, 10),
          'minutes': const [30, 0, 45, 80, 20, 0, 25][6 - i],
        },
    ],
    'week_minutes': 200,
    'last_week_minutes': 160,
    'total_minutes': 2280,
  };
  final learningSent = <({int courseId, int seconds})>[];

  @override
  Future<LearningTime> getLearningTime() =>
      _answer('getLearningTime', () => LearningTime.fromJson(learningTime));

  @override
  Future<void> addLearningTime(int courseId, int seconds) =>
      _answer('addLearningTime', () {
        learningSent.add((courseId: courseId, seconds: seconds));
      });

  @override
  Future<Leaderboard> getLeaderboard(int courseId, {bool cohort = false}) =>
      _answer('getLeaderboard', () {
        leaderboardCohort = cohort;
        return Leaderboard.fromJson({
          ...leaderboard,
          'scope': cohort ? 'cohort' : 'course',
        });
      });

  @override
  Future<CourseNotes> listCourseNotes(int courseId) => _answer(
    'listCourseNotes',
    () => CourseNotes.fromJson({
      'course_id': courseId,
      'items': notes,
      'bookmarks': [
        for (final id in bookmarks)
          {
            'lesson_id': id,
            'lesson_title': 'Lesson $id',
            'created_at': '2026-10-03T12:00:00Z',
          },
      ],
    }),
  );

  @override
  Future<LessonNotes> listLessonNotes(int lessonId) => _answer(
    'listLessonNotes',
    () => LessonNotes.fromJson({
      'lesson_id': lessonId,
      'bookmarked': bookmarks.contains(lessonId),
      'items': [
        for (final n in notes)
          if (n['lesson_id'] == lessonId) n,
      ],
    }),
  );

  @override
  Future<LessonNote> addLessonNote(
    int lessonId,
    String text, {
    int? positionSeconds,
  }) => _answer('addLessonNote', () {
    final note = noteJson(
      id: _nextNote++,
      lessonId: lessonId,
      text: text.trim(),
      positionSeconds: positionSeconds,
    );
    notes = [...notes, note];
    return LessonNote.fromJson(note);
  });

  @override
  Future<LessonNote> editLessonNote(int noteId, String text) =>
      _answer('editLessonNote', () {
        final i = notes.indexWhere((n) => n['id'] == noteId);
        notes[i] = {...notes[i], 'text': text.trim()};
        return LessonNote.fromJson(notes[i]);
      });

  @override
  Future<void> deleteLessonNote(int noteId) => _answer(
    'deleteLessonNote',
    () => notes = [
      for (final n in notes)
        if (n['id'] != noteId) n,
    ],
  );

  @override
  Future<void> setLessonBookmark(int lessonId, {required bool on}) => _answer(
    'setLessonBookmark',
    () => on ? bookmarks.add(lessonId) : bookmarks.remove(lessonId),
  );

  /// 64 The thread `getQuestion` answers; the fixture's when null.
  Map<String, dynamic>? thread;

  @override
  Future<QuestionThread> getQuestion(int questionId) => _answer(
    'getQuestion',
    () => QuestionThread.fromJson(thread ?? questionThreadJson()),
  );

  String? lastAnswer;

  @override
  Future<QuestionAnswer> answerQuestion(int questionId, String text) =>
      _answer('answerQuestion', () {
        lastAnswer = text;
        return QuestionAnswer.fromJson({
          'id': 6,
          'text': text,
          'author': personJson(),
          'created_at': '2026-10-03T12:00:00Z',
          'mine': true,
        });
      });

  /// 135.5 `GET /currencies`.
  Map<String, dynamic> currencies = {
    'rate_date': '2026-11-16',
    'items': [
      {
        'code': 'EGP',
        'name': 'Egyptian Pound',
        'symbol': 'E£',
        'digits': 2,
        'usual': true,
      },
      {
        'code': 'KWD',
        'name': 'Kuwaiti Dinar',
        'symbol': 'KWD',
        'digits': 3,
        'usual': true,
      },
      {
        'code': 'USD',
        'name': 'US Dollar',
        'symbol': r'$',
        'digits': 2,
        'usual': true,
      },
      {
        'code': 'JPY',
        'name': 'Japanese Yen',
        'symbol': '¥',
        'digits': 0,
        'usual': false,
      },
    ],
  };

  @override
  Future<CurrencyList> listCurrencies() =>
      _answer('listCurrencies', () => CurrencyList.fromJson(currencies));

  @override
  Future<List<StoreHomeSection>> getStoreHome() => _answer(
    'getStoreHome',
    () => [
      for (final s in storeHomeJson()['sections'] as List)
        StoreHomeSection.fromJson(s as Map<String, dynamic>),
    ],
  );

  @override
  Future<List<ProductCategory>> listProductCategories() => _answer(
    'listProductCategories',
    () => [
      ProductCategory.fromJson(productCategoryJson()),
      ProductCategory.fromJson(productCategoryJson(id: 6, name: 'Gifts')),
    ],
  );

  ProductQuery? lastProductQuery;

  /// 211 The products a query lists, when a test sets them (Build your PC's
  /// parts by category); null: the two usual ones.
  List<Map<String, dynamic>> Function(ProductQuery query)? productsFor;

  @override
  Future<Paged<ProductSummary>> listProducts(ProductQuery query) {
    lastProductQuery = query;
    return _answer(
      'listProducts',
      () => Paged.fromJson(
        pageJson(
          productsFor?.call(query) ??
              [
                productSummaryJson(),
                productSummaryJson(id: 22, name: 'Chocolate Box'),
              ],
        ),
        ProductSummary.fromJson,
      ),
    );
  }

  /// 289 The store's boutiques (`GET /store/vendors`); empty: none.
  List<Map<String, dynamic>> storeVendors = [];

  @override
  Future<List<StoreVendor>> listStoreVendors() =>
      _answer('listStoreVendors', () => StoreVendor.listFrom(storeVendors));

  @override
  Future<StoreVendor> getStoreVendor(int vendorId) =>
      _answer('getStoreVendor', () {
        final json = storeVendors.where((v) => v['id'] == vendorId).firstOrNull;
        if (json == null) {
          throw const ApiException(
            code: 'not_found',
            message: 'Boutique not found.',
            statusCode: 404,
          );
        }
        return StoreVendor.tryParse(json)!;
      });

  /// 289.15 The shop's spin wheel (`GET /store/wheel`); null: not found (a
  /// shop without one, an older server).
  Map<String, dynamic>? storeWheel;

  /// 289.15 What the next spins answer, in turn (`POST /me/wheel/spin`).
  final wheelSpins = <Map<String, dynamic>>[];

  @override
  Future<StoreWheel> getStoreWheel() => _answer('getStoreWheel', () {
    final json = storeWheel;
    if (json == null) {
      throw const ApiException(
        code: 'not_found',
        message: 'Not found.',
        statusCode: 404,
      );
    }
    return StoreWheel.fromJson(json);
  });

  @override
  Future<WheelSpin> spinStoreWheel() => _answer('spinStoreWheel', () {
    if (wheelSpins.isEmpty) {
      throw const ApiException(
        code: 'already_spun',
        message: "You've already had your spin.",
        statusCode: 409,
      );
    }
    return WheelSpin.fromJson(wheelSpins.removeAt(0));
  });

  /// 289.16 Groups by their id (`GET /store/groups/{id}`, `GET /me/groups`:
  /// those with `me`).
  final storeGroups = <int, Map<String, dynamic>>{};

  /// 289.16 What the next joins answer, in turn (`POST /me/groups`); an
  /// [ApiException] in the list is thrown.
  final groupJoins = <Object>[];

  /// 289.16 The joins asked for: the deal and the quantity.
  final joinedDeals = <(int, int)>[];

  /// 289.16 Where each join said the order goes (null: not asked).
  final joinedPlaces = <DeliveryPlace?>[];

  /// 289.16 The groups left (`DELETE /me/groups/{id}`).
  final leftGroups = <int>[];

  @override
  Future<StoreGroup> getStoreGroup(int groupId) => _answer('getStoreGroup', () {
    final json = storeGroups[groupId];
    if (json == null) {
      throw const ApiException(
        code: 'not_found',
        message: 'Group not found.',
        statusCode: 404,
      );
    }
    return StoreGroup.fromJson(json);
  });

  @override
  Future<List<StoreGroup>> listMyGroups() => _answer('listMyGroups', () {
    return [
      for (final json in storeGroups.values)
        if (json['me'] != null) StoreGroup.fromJson(json),
    ];
  });

  @override
  Future<StoreGroup> joinGroup({
    required int dealId,
    int quantity = 1,
    DeliveryPlace? place,
  }) => _answer('joinGroup', () {
    joinedDeals.add((dealId, quantity));
    joinedPlaces.add(place);
    if (groupJoins.isEmpty) {
      throw const ApiException(
        code: 'deal_closed',
        message: "This group deal isn't on right now.",
        statusCode: 409,
      );
    }
    final next = groupJoins.removeAt(0);
    if (next is ApiException) throw next;
    final json = next as Map<String, dynamic>;
    storeGroups[json['id'] as int] = json;
    return StoreGroup.fromJson(json);
  });

  @override
  Future<StoreGroup?> leaveGroup(int groupId) => _answer('leaveGroup', () {
    leftGroups.add(groupId);
    final json = storeGroups.remove(groupId);
    if (json == null) return null;
    final left = {...json, 'me': null, 'members': (json['members'] as int) - 1};
    if ((left['members'] as int) <= 0) return null;
    storeGroups[groupId] = left;
    return StoreGroup.fromJson(left);
  });

  /// 289.17 The shop's lives (`GET /store/lives`); null: not found (an
  /// older server).
  Map<String, dynamic>? storeLives;

  /// 289.17 Each live as `GET /store/lives/{id}` answers it.
  final storeLive = <int, Map<String, dynamic>>{};

  /// 289.17 The reminders asked for and taken back, in turn.
  final liveReminders = <({int id, bool on})>[];

  @override
  Future<StoreLives> getStoreLives() => _answer('getStoreLives', () {
    final json = storeLives;
    if (json == null) {
      throw const ApiException(
        code: 'not_found',
        message: 'Not found.',
        statusCode: 404,
      );
    }
    return StoreLives.fromJson(json);
  });

  @override
  Future<StoreLive> getStoreLive(int id) => _answer('getStoreLive', () {
    final json = storeLive[id];
    if (json == null) {
      throw const ApiException(
        code: 'not_found',
        message: 'Live not found.',
        statusCode: 404,
      );
    }
    return StoreLive.fromJson(json);
  });

  @override
  Future<bool> setLiveReminder(int id, {required bool on}) =>
      _answer('setLiveReminder', () {
        liveReminders.add((id: id, on: on));
        return on;
      });

  /// 211 The last trade-in request sent.
  Map<String, String>? lastTradeIn;

  @override
  Future<String> sendTradeIn({
    required String model,
    required String storage,
    required TradeInGrade grade,
    required String name,
    required String phone,
    String? note,
  }) => _answer('sendTradeIn', () {
    lastTradeIn = {
      'model': model,
      'storage': storage,
      'grade': snake(grade),
      'name': name,
      'phone': phone,
      'note': ?note,
    };
    return 'SAR 1,350';
  });

  /// 211 Products by id, for the compare screen; missing: [product].
  final productsById = <int, Map<String, dynamic>>{};

  Map<String, dynamic> product = productDetailJson();

  /// 152 Products the shop no longer has: `GET /store/products/{id}` answers 404.
  final missingProducts = <int>{};

  /// The products asked for, in order.
  final productsAsked = <int>[];

  @override
  Future<ProductDetail> getProduct(int productId) => _answer('getProduct', () {
    productsAsked.add(productId);
    if (missingProducts.contains(productId)) {
      throw const ApiException(
        code: 'not_found',
        message: 'Product not found.',
        statusCode: 404,
      );
    }
    return ProductDetail.fromJson(productsById[productId] ?? product);
  });

  @override
  Future<ReviewPage> listProductReviews(
    int productId, {
    int page = 1,
    bool photos = false,
  }) => _answer('listProductReviews', () => ReviewPage.fromJson(reviews));

  // 212 A store's wishlist, reviews with photos, back in stock, filters.

  /// The signed-in customer's saved products on the server.
  final wishlistIds = <int>[];

  /// Products the server serves for the wishlist (by id).
  Map<int, Map<String, dynamic>> wishlistProducts = {};

  @override
  Future<WishlistPage> getWishlist({int page = 1}) => _answer(
    'getWishlist',
    () => WishlistPage.fromJson({
      'ids': wishlistIds,
      'page': 1,
      'per_page': 50,
      'total': wishlistIds.length,
      'total_pages': 1,
      'items': [
        for (final id in wishlistIds)
          if (wishlistProducts[id] != null) wishlistProducts[id],
      ],
    }),
  );

  @override
  Future<void> addToShopWishlist(int productId) =>
      _answer('addToShopWishlist', () {
        if (!wishlistIds.contains(productId)) wishlistIds.insert(0, productId);
      });

  @override
  Future<void> removeFromShopWishlist(int productId) =>
      _answer('removeFromShopWishlist', () => wishlistIds.remove(productId));

  @override
  Future<List<int>> mergeWishlist(List<int> productIds) =>
      _answer('mergeWishlist', () {
        for (final id in productIds) {
          if (!wishlistIds.contains(id)) wishlistIds.add(id);
        }
        return [...wishlistIds];
      });

  /// The reviews saved with `saveProductReview`: rating, text, photo ids.
  final savedReviews =
      <({int productId, int rating, String text, List<String> photoIds})>[];

  @override
  Future<Review> saveProductReview(
    int productId, {
    required int rating,
    String text = '',
    List<String> photoIds = const [],
  }) => _answer('saveProductReview', () {
    savedReviews.add((
      productId: productId,
      rating: rating,
      text: text,
      photoIds: photoIds,
    ));
    return Review.fromJson({
      'id': 900 + savedReviews.length,
      'rating': rating,
      'text': text,
      'author': {'name': 'Sara Y.', 'instructor': false},
      'created_at': '2026-11-23T10:00:00Z',
      'status': 'approved',
      'mine': true,
      'photos': [
        for (final id in photoIds) {'url': 'https://yallapp.test/m/$id'},
      ],
    });
  });

  @override
  Future<void> deleteProductReview(int productId) =>
      _answer('deleteProductReview', () {});

  final reviewUploads = <String>[];

  @override
  Future<ChatUpload> startReviewUpload({
    required String name,
    required int size,
    required String type,
  }) => _answer('startReviewUpload', () {
    reviewUploads.add(name);
    return ChatUpload.fromJson({
      'id': '00000000-0000-4000-8000-00000000030${reviewUploads.length}',
      'kind': 'image',
      'upload_url': 'https://media.test/u/r',
      'chunk_bytes': 1024,
      'size': size,
    });
  });

  @override
  Future<ChatUpload> resumeReviewUpload(String uploadId) => _answer(
    'resumeReviewUpload',
    () => ChatUpload.fromJson({
      'id': uploadId,
      'kind': 'image',
      'upload_url': 'https://media.test/u/r',
      'chunk_bytes': 1024,
      'size': 10,
    }),
  );

  @override
  Future<void> completeReviewUpload(String uploadId) =>
      _answer('completeReviewUpload', () {});

  /// What the customer asked to be told about: (product, variation or null).
  final stockWaits = <(int, int?)>[];

  @override
  Future<void> waitForStock(int productId, {int? variationId}) =>
      _answer('waitForStock', () => stockWaits.add((productId, variationId)));

  @override
  Future<void> stopWaitingForStock(int productId, {int? variationId}) =>
      _answer(
        'stopWaitingForStock',
        () => stockWaits.remove((productId, variationId)),
      );

  /// `GET /store/filters`; null answers 404 (an older server).
  Map<String, dynamic>? shopFilters;

  @override
  Future<ShopFilters> getShopFilters({
    int? category,
    String? search,
    int? vendor,
  }) => _answer('getShopFilters', () {
    final json = shopFilters;
    if (json == null) {
      throw const ApiException(
        code: 'not_found',
        message: 'Not found.',
        statusCode: 404,
      );
    }
    return ShopFilters.fromJson(json);
  });

  Map<String, dynamic> cartQuote = cartQuoteJson();
  List<CartLineInput>? lastCartLines;

  /// 91.1 The coupon of the last quote or checkout.
  String? lastCoupon;

  /// 131 Where the last quote and the last checkout said it goes.
  DeliveryPlace? lastQuotePlace;
  DeliveryPlace? lastPlace;

  @override
  Future<CartQuote> quoteCart(
    List<CartLineInput> lines, {
    String? coupon,
    bool usePoints = false,
    String? deliveryDate,
    String? deliverySlot,
    GiftPerson? recipient,
    DeliveryPlace? place,
  }) {
    lastQuoteDelivery = (date: deliveryDate, slot: deliverySlot);
    lastQuotePlace = place;
    lastCartLines = lines;
    lastCoupon = coupon;
    lastUsePoints = usePoints;
    return _answer(
      'quoteCart',
      () => CartQuote.fromJson(
        usePoints && cartQuoteWithPoints != null
            ? cartQuoteWithPoints!
            : cartQuote,
      ),
    );
  }

  /// 91.4 Whether the last quote or checkout used the customer's points.
  bool lastUsePoints = false;

  /// 91.4 The cart's answer when the points are used; [cartQuote] otherwise.
  Map<String, dynamic>? cartQuoteWithPoints;

  /// 91.4 `GET /me/points`.
  Map<String, dynamic> points = {
    'balance': 0,
    'value': '₺0.00',
    'entries': <Map<String, dynamic>>[],
  };

  @override
  Future<PointsAccount> getMyPoints() =>
      _answer('getMyPoints', () => PointsAccount.fromJson(points));

  ({String? deliveryDate, String? giftMessage})? lastStoreCheckout;

  /// 131 The day and slot of the last quote.
  ({String? date, String? slot})? lastQuoteDelivery;

  /// 131 The slot, the people and "send anonymously" of the last checkout.
  ({String? slot, GiftPerson? sender, GiftPerson? recipient, bool anonymous})?
  lastGift;

  /// 131 `GET /store/delivery-slots`, by date; missing dates are open with
  /// [deliverySlotsJson]'s slots.
  Map<String, Map<String, dynamic>> deliverySlots = {};
  List<Map<String, dynamic>> deliverySlotsJson = [];

  /// 131 `GET /store/gift-messages`.
  List<Map<String, dynamic>> giftOccasions = [];

  @override
  Future<DeliverySlots> getDeliverySlots(String date) => _answer(
    'getDeliverySlots',
    () => DeliverySlots.fromJson(
      deliverySlots[date] ??
          {'date': date, 'open': true, 'slots': deliverySlotsJson},
    ),
  );

  @override
  Future<List<GiftOccasion>> getGiftMessages() => _answer(
    'getGiftMessages',
    () => [for (final o in giftOccasions) GiftOccasion.fromJson(o)],
  );

  /// 131 `GET /store/addons`, by the product they go with (0: every product).
  Map<int, List<Map<String, dynamic>>> addons = {};

  @override
  Future<List<ProductSummary>> getAddons({int? productId}) => _answer(
    'getAddons',
    () => [
      for (final a in addons[productId ?? 0] ?? const <Map<String, dynamic>>[])
        ProductSummary.fromJson(a),
    ],
  );

  /// 162 `GET /store/bouquet`; null: the shop hasn't set it up (404).
  Map<String, dynamic>? bouquet;

  @override
  Future<BouquetBuilderData> getBouquet() => _answer('getBouquet', () {
    final b = bouquet;
    if (b == null) {
      throw const ApiException(
        statusCode: 404,
        code: 'not_found',
        message: "This shop doesn't build bouquets in the app.",
      );
    }
    return BouquetBuilderData.fromJson(b);
  });

  /// 26 How the last restaurant checkout wanted the order.
  ({
    FulfilmentType? fulfilment,
    DeliveryAddress? address,
    DateTime? scheduledFor,
  })?
  lastFulfilment;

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
  }) {
    lastPlace = place;
    lastPayInApp = payInApp;
    lastCartLines = lines;
    lastCoupon = coupon;
    lastUsePoints = usePoints;
    lastStoreCheckout = (deliveryDate: deliveryDate, giftMessage: giftMessage);
    lastGift = (
      slot: deliverySlot,
      sender: sender,
      recipient: recipient,
      anonymous: giftAnonymous,
    );
    lastFulfilment = (
      fulfilment: fulfilment,
      address: deliveryAddress,
      scheduledFor: scheduledFor,
    );
    return _answer(
      'createStoreCheckoutLink',
      () => CheckoutLink.fromJson(
        checkoutLinkJson ??
            {
              'url': 'https://your-shop.com/?yallapp_link=abc',
              'expires_at': '2030-01-01T00:00:00Z',
              'open_in': 'in_app',
            },
      ),
    );
  }

  /// 134 Whether the last store checkout asked to pay inside the app.
  bool? lastPayInApp;

  /// 134 The store checkout link's answer, when a test gives its own.
  Map<String, dynamic>? checkoutLinkJson;

  @override
  Future<List<BookingsHomeSection>> getBookingsHome() => _answer(
    'getBookingsHome',
    () => [
      for (final s in bookingsHomeJson()['sections'] as List)
        BookingsHomeSection.fromJson(s as Map<String, dynamic>),
    ],
  );

  @override
  Future<List<ServiceCategory>> listServiceCategories() => _answer(
    'listServiceCategories',
    () => [
      ServiceCategory.fromJson({'id': 1, 'name': 'Hair', 'count': 2}),
      ServiceCategory.fromJson({'id': 2, 'name': 'Spa', 'count': 1}),
    ],
  );

  ({String? search, int? category})? lastServicesQuery;

  @override
  Future<Paged<ServiceSummary>> listServices({
    int page = 1,
    String? search,
    int? category,
  }) {
    lastServicesQuery = (search: search, category: category);
    return _answer(
      'listServices',
      () => Paged.fromJson(
        pageJson([
          serviceSummaryJson(),
          serviceSummaryJson(
            id: 3,
            name: 'Massage',
            minutes: 60,
            price: '600.00',
          ),
        ]),
        ServiceSummary.fromJson,
      ),
    );
  }

  Map<String, dynamic> service = serviceDetailJson();

  @override
  Future<ServiceDetail> getService(int serviceId) =>
      _answer('getService', () => ServiceDetail.fromJson(service));

  bool noFreeTimes = false;
  ({int service, int? staff, String from})? lastAvailability;

  @override
  Future<Availability> getAvailability(
    int serviceId, {
    required String from,
    int? staffId,
    int days = 7,
  }) {
    lastAvailability = (service: serviceId, staff: staffId, from: from);
    return _answer(
      'getAvailability',
      () => Availability.fromJson(availabilityJson(from, empty: noFreeTimes)),
    );
  }

  ({
    int service,
    DateTime start,
    int? staff,
    String? notes,
    Map<String, String>? answers,
  })?
  lastBooking;

  @override
  Future<Appointment> bookAppointment({
    required int serviceId,
    required DateTime start,
    int? staffId,
    String? notes,
    Map<String, String>? answers,
  }) {
    lastBooking = (
      service: serviceId,
      start: start,
      staff: staffId,
      notes: notes,
      answers: answers,
    );
    return _answer(
      'bookAppointment',
      () => Appointment.fromJson(appointmentJson()),
    );
  }

  List<Map<String, dynamic>> upcoming = [appointmentJson()];

  @override
  Future<Paged<Appointment>> listMyAppointments({
    AppointmentsFilter filter = AppointmentsFilter.upcoming,
    int page = 1,
  }) => _answer(
    'listMyAppointments',
    () => Paged.fromJson(
      pageJson(
        filter == AppointmentsFilter.upcoming
            ? upcoming
            : [appointmentJson(id: 5, status: 'cancelled', canCancel: false)],
      ),
      Appointment.fromJson,
    ),
  );

  Map<String, dynamic> appointment = appointmentJson();

  @override
  Future<Appointment> getMyAppointment(int appointmentId) =>
      _answer('getMyAppointment', () => Appointment.fromJson(appointment));

  @override
  Future<Appointment> cancelMyAppointment(int appointmentId) =>
      _answer('cancelMyAppointment', () {
        appointment = appointmentJson(status: 'cancelled', canCancel: false);
        upcoming = [];
        return Appointment.fromJson(appointment);
      });

  // 27 A gym's classes and memberships.

  /// The timetable `GET /bookings/classes` answers with (every day).
  List<Map<String, dynamic>> classes = [];
  List<Map<String, dynamic>> plans = [];
  List<Map<String, dynamic>> memberships = [];
  ({String from, String? to})? lastClassesQuery;
  int? lastPlanBought;

  @override
  Future<ClassList> listClasses({required String from, String? to}) {
    lastClassesQuery = (from: from, to: to);
    return _answer(
      'listClasses',
      () =>
          ClassList.fromJson({'timezone': 'Europe/Istanbul', 'items': classes}),
    );
  }

  /// Books like the server: the spot is the member's and one fewer is left.
  @override
  Future<ClassSession> bookClass(int classId) => _answer('bookClass', () {
    final i = classes.indexWhere((c) => c['id'] == classId);
    final booked = {
      ...classes[i],
      'booked': true,
      'can_cancel': true,
      'spots_left': (classes[i]['spots_left'] as int) - 1,
    };
    classes = [...classes]..[i] = booked;
    return ClassSession.fromJson(booked);
  });

  @override
  Future<ClassSession> cancelClass(int classId) => _answer('cancelClass', () {
    final i = classes.indexWhere((c) => c['id'] == classId);
    final freed = {
      ...classes[i],
      'booked': false,
      'can_cancel': false,
      'spots_left': (classes[i]['spots_left'] as int) + 1,
    };
    classes = [...classes]..[i] = freed;
    return ClassSession.fromJson(freed);
  });

  @override
  Future<List<MembershipPlan>> listMembershipPlans() => _answer(
    'listMembershipPlans',
    () => [for (final p in plans) MembershipPlan.fromJson(p)],
  );

  @override
  Future<List<Membership>> listMyMemberships() => _answer(
    'listMyMemberships',
    () => [for (final m in memberships) Membership.fromJson(m)],
  );

  @override
  Future<CheckoutLink> createMembershipCheckoutLink(int planId) {
    lastPlanBought = planId;
    return _answer(
      'createMembershipCheckoutLink',
      () => CheckoutLink.fromJson({
        'url': 'https://yallapp.com.tr/pay/token-1',
        'expires_at': '2026-10-12T11:00:00Z',
        'open_in': 'in_app',
      }),
    );
  }

  /// `GET /pages`: null answers like a site without pages (404).
  Map<String, dynamic>? navigation;

  /// `GET /pages/{slug}` by slug; other slugs answer 404.
  Map<String, Map<String, dynamic>> pages = {};

  @override
  Future<Navigation?> getPages() => _answer(
    'getPages',
    () => navigation == null ? null : Navigation.fromJson(navigation!),
  );

  @override
  Future<AppPage> getPage(String slug) => _answer('getPage', () {
    final page = pages[slug];
    if (page == null) {
      throw const ApiException(
        code: 'not_found',
        message: "We couldn't find what you were looking for.",
        statusCode: 404,
      );
    }
    return AppPage.fromJson(page);
  });

  /// 99.4 The answers sent to forms, by `slug/block_id`.
  final formAnswers = <String, Map<String, String>>{};

  @override
  Future<void> sendFormAnswers(
    String slug,
    String blockId,
    Map<String, String> answers,
  ) => _answer('sendFormAnswers', () {
    formAnswers['$slug/$blockId'] = answers;
  });

  List<Map<String, dynamic>> listings = [
    listingSummaryJson(),
    listingSummaryJson(id: 43, title: 'Garden duplex', purpose: 'rent'),
  ];
  Map<String, dynamic> listing = listingDetailJson();
  List<Map<String, dynamic>> favorites = [listingSummaryJson(favorited: true)];
  List<Map<String, dynamic>> inquiries = [inquiryJson()];
  Map<String, dynamic> inquiry = inquiryJson();
  ListingQuery? lastListingQuery;
  String? lastInquiry;
  String? lastReply;

  @override
  Future<ListingFilters> getListingFilters() => _answer(
    'getListingFilters',
    () => ListingFilters.fromJson(listingFiltersJson()),
  );

  @override
  Future<Paged<ListingSummary>> searchListings(ListingQuery query) {
    lastListingQuery = query;
    return _answer(
      'searchListings',
      () => Paged.fromJson(pageJson(listings), ListingSummary.fromJson),
    );
  }

  @override
  Future<ListingDetail> getListing(int listingId) =>
      _answer('getListing', () => ListingDetail.fromJson(listing));

  @override
  Future<Inquiry> sendInquiry(int listingId, String message) {
    lastInquiry = message;
    return _answer('sendInquiry', () => Inquiry.fromJson(inquiry));
  }

  @override
  Future<Paged<ListingSummary>> listFavorites({int page = 1}) => _answer(
    'listFavorites',
    () => Paged.fromJson(pageJson(favorites), ListingSummary.fromJson),
  );

  @override
  Future<void> addFavorite(int listingId) => _answer('addFavorite', () {});

  @override
  Future<void> removeFavorite(int listingId) =>
      _answer('removeFavorite', () {});

  @override
  Future<Paged<Inquiry>> listInquiries({int page = 1}) => _answer(
    'listInquiries',
    () => Paged.fromJson(pageJson(inquiries), Inquiry.fromJson),
  );

  @override
  Future<Inquiry> getInquiry(int inquiryId) =>
      _answer('getInquiry', () => Inquiry.fromJson(inquiry));

  @override
  Future<Inquiry> replyToInquiry(int inquiryId, String message) {
    lastReply = message;
    return _answer('replyToInquiry', () {
      final messages = [
        ...(inquiry['messages'] as List).cast<Map<String, dynamic>>(),
        {
          'id': 99,
          'from': 'user',
          'text': message,
          'created_at': '2026-10-12T11:00:00Z',
        },
      ];
      inquiry = {...inquiry, 'messages': messages, 'unread': 0};
      return Inquiry.fromJson(inquiry);
    });
  }

  // News & blog (23).

  Map<String, dynamic> newsHome = newsHomeJson();
  List<Map<String, dynamic>> newsCategories = [
    newsCategoryJson(),
    newsCategoryJson(id: '8', name: 'Sport', count: 1),
  ];
  List<Map<String, dynamic>> articles = [
    articleSummaryJson(featured: true),
    articleSummaryJson(id: '1043', title: 'A late goal wins the derby'),
  ];
  Map<String, dynamic> article = articleJson();
  final articleQueries = <ArticleQuery>[];
  String? lastArticleId;

  @override
  Future<NewsHome> getNewsHome() =>
      _answer('getNewsHome', () => NewsHome.fromJson(newsHome));

  @override
  Future<List<NewsCategory>> listNewsCategories() => _answer(
    'listNewsCategories',
    () => [for (final c in newsCategories) NewsCategory.fromJson(c)],
  );

  @override
  Future<Paged<ArticleSummary>> listArticles(ArticleQuery query) {
    articleQueries.add(query);
    return _answer(
      'listArticles',
      () => Paged.fromJson(pageJson(articles), ArticleSummary.fromJson),
    );
  }

  @override
  Future<Article> getArticle(String articleId) {
    lastArticleId = articleId;
    return _answer('getArticle', () => Article.fromJson(article));
  }

  // Events & tickets (28).

  Map<String, dynamic> eventFilters = {
    'categories': [
      {'id': 'concerts', 'name': 'Concerts', 'count': 2},
      {'id': 'film', 'name': 'Film', 'count': 1},
    ],
    'first_date': null,
    'last_date': null,
  };
  List<Map<String, dynamic>> events = [
    eventSummaryJson(),
    eventSummaryJson(
      id: 8,
      title: 'Saturday Film Club',
      daysAhead: 3,
      priceLabel: 'Free',
      category: 'Film',
    ),
    eventSummaryJson(
      id: 9,
      title: 'Online masterclass',
      daysAhead: 9,
      venue: false,
      online: true,
      priceLabel: '₺150.00',
      spotsLeft: null,
      category: null,
    ),
  ];
  Map<String, dynamic> event = eventDetailJson();
  List<Map<String, dynamic>> tickets = [ticketJson()];
  final eventQueries = <EventQuery>[];
  int? lastEventId;
  ({int eventId, int ticketTypeId, int quantity, List<String> names})?
  lastTicketOrder;
  String? lastCancelledTicket;

  @override
  Future<EventFilters> getEventFilters() =>
      _answer('getEventFilters', () => EventFilters.fromJson(eventFilters));

  @override
  Future<Paged<EventSummary>> listEvents(EventQuery query) {
    eventQueries.add(query);
    return _answer(
      'listEvents',
      () => Paged.fromJson(pageJson(events), EventSummary.fromJson),
    );
  }

  @override
  Future<EventDetail> getEvent(int eventId) {
    lastEventId = eventId;
    return _answer('getEvent', () => EventDetail.fromJson(event));
  }

  @override
  Future<List<Ticket>> registerForEvent(
    int eventId, {
    required int ticketTypeId,
    required int quantity,
    List<String> attendeeNames = const [],
  }) {
    lastTicketOrder = (
      eventId: eventId,
      ticketTypeId: ticketTypeId,
      quantity: quantity,
      names: attendeeNames,
    );
    return _answer('registerForEvent', () {
      final issued = [
        for (var i = 0; i < quantity; i++)
          ticketJson(
            code: 'NEWT${i}KT2HD9W'.substring(0, 12),
            holder: i < attendeeNames.length && attendeeNames[i].isNotEmpty
                ? attendeeNames[i]
                : 'Mona Aziz',
          ),
      ];
      tickets = [...tickets, ...issued];
      return [for (final t in issued) Ticket.fromJson(t)];
    });
  }

  @override
  Future<CheckoutLink> createEventCheckoutLink(
    int eventId, {
    required int ticketTypeId,
    required int quantity,
    List<String> attendeeNames = const [],
  }) {
    lastTicketOrder = (
      eventId: eventId,
      ticketTypeId: ticketTypeId,
      quantity: quantity,
      names: attendeeNames,
    );
    return _answer(
      'createEventCheckoutLink',
      () => CheckoutLink.fromJson({
        'url': 'https://yallapp.com.tr/pay/abc',
        'expires_at': '2030-01-01T00:00:00Z',
        'open_in': 'in_app',
      }),
    );
  }

  // Charity & donations (29).

  List<Map<String, dynamic>> campaigns = [
    campaignSummaryJson(),
    campaignSummaryJson(
      id: 2,
      title: 'School lunches for 200 children',
      goal: '120000.00',
      raised: '37800.00',
      donorCount: 96,
      featured: false,
    ),
    campaignSummaryJson(
      id: 3,
      title: 'Flood relief',
      goal: null,
      raised: '9100.00',
      donorCount: 31,
      status: 'closed',
      featured: false,
      endsAt: null,
    ),
  ];
  Map<String, dynamic> campaign = campaignJson();
  List<Map<String, dynamic>> donations = [donationJson()];

  /// What [createDonationLink] answers: the server decides `open_in`.
  String donationOpenIn = 'in_app';
  final donationRequests = <DonationRequest>[];

  @override
  Future<Paged<CampaignSummary>> listCampaigns({int page = 1}) => _answer(
    'listCampaigns',
    () => Paged.fromJson(pageJson(campaigns), CampaignSummary.fromJson),
  );

  @override
  Future<Campaign> getCampaign(int campaignId) =>
      _answer('getCampaign', () => Campaign.fromJson(campaign));

  @override
  Future<CheckoutLink> createDonationLink(DonationRequest request) {
    donationRequests.add(request);
    return _answer(
      'createDonationLink',
      () => CheckoutLink.fromJson({
        'url': 'https://yallapp.com.tr/give/token-1',
        'expires_at': '2026-10-12T11:00:00.000Z',
        'open_in': donationOpenIn,
      }),
    );
  }

  @override
  Future<List<Ticket>> listMyTickets() => _answer(
    'listMyTickets',
    () => [for (final t in tickets) Ticket.fromJson(t)],
  );

  @override
  Future<Ticket> cancelMyTicket(String code) {
    lastCancelledTicket = code;
    return _answer('cancelMyTicket', () {
      tickets = [
        for (final t in tickets)
          t['code'] == code
              ? {...t, 'status': 'cancelled', 'can_cancel': false}
              : t,
      ];
      return Ticket.fromJson(tickets.firstWhere((t) => t['code'] == code));
    });
  }

  @override
  Future<Paged<Donation>> listMyDonations({int page = 1}) => _answer(
    'listMyDonations',
    () => Paged.fromJson(pageJson(donations), Donation.fromJson),
  );

  // 104 Delivery and courier companies.

  List<Map<String, dynamic>> deliveryServices = [
    deliveryServiceJson(),
    deliveryServiceJson(id: 2, name: 'Express'),
  ];
  List<Map<String, dynamic>> shipments = [shipmentJson()];
  Map<String, dynamic> courier = courierJson();
  Map<String, List<Map<String, dynamic>>> courierJobs = {
    'active': [courierJobJson()],
    'available': [courierJobJson(id: 2, status: 'pending', mine: false)],
    'done': [],
  };

  /// What [createShipment] answers as `pay_url` (null: cash).
  String? shipmentPayUrl;
  final shipmentRequests = <ShipmentRequest>[];
  final quoteRequests = <ShipmentRequest>[];
  final jobMoves = <({int id, JobStep step, String? note})>[];
  final courierLocations = <({double lat, double lng})>[];

  @override
  Future<List<DeliveryService>> listDeliveryServices() => _answer(
    'listDeliveryServices',
    () => [for (final s in deliveryServices) DeliveryService.fromJson(s)],
  );

  @override
  Future<Quote> quoteShipment(ShipmentRequest request) {
    quoteRequests.add(request);
    return _answer(
      'quoteShipment',
      () => Quote.fromJson({'price_formatted': 'E£62.00', 'distance_km': 12.4}),
    );
  }

  @override
  Future<({double lat, double lng})> locateMapLink(String url) =>
      _answer('locateMapLink', () => (lat: 30.0444, lng: 31.2357));

  @override
  Future<({Shipment shipment, String? payUrl})> createShipment(
    ShipmentRequest request,
  ) {
    shipmentRequests.add(request);
    return _answer('createShipment', () {
      final json = shipmentJson(
        id: shipments.length + 1,
        status: shipmentPayUrl == null ? 'pending' : 'awaiting_payment',
        method: shipmentPayUrl == null ? 'cash' : 'card',
        withCourier: false,
      );
      shipments = [json, ...shipments];
      return (shipment: Shipment.fromJson(json), payUrl: shipmentPayUrl);
    });
  }

  @override
  Future<Paged<Shipment>> listMyShipments({
    int page = 1,
    bool active = false,
  }) => _answer(
    'listMyShipments',
    () => Paged.fromJson(pageJson(shipments), Shipment.fromJson),
  );

  @override
  Future<Shipment> getMyShipment(int id) => _answer(
    'getMyShipment',
    () => Shipment.fromJson(shipments.firstWhere((s) => s['id'] == id)),
  );

  @override
  Future<Shipment> cancelMyShipment(int id) => _answer('cancelMyShipment', () {
    shipments = [
      for (final s in shipments)
        s['id'] == id ? {...s, 'status': 'cancelled', 'courier': null} : s,
    ];
    return Shipment.fromJson(shipments.firstWhere((s) => s['id'] == id));
  });

  @override
  Future<String> payMyShipment(int id) =>
      _answer('payMyShipment', () => 'https://yallapp.com.tr/pay/shipment-$id');

  @override
  Future<CourierProfile> getCourier() =>
      _answer('getCourier', () => CourierProfile.fromJson(courier));

  /// 302 What [getCourierSummary] answers; null: an older server.
  Map<String, dynamic>? courierSummary;

  @override
  Future<CourierSummary?> getCourierSummary() =>
      _answer('getCourierSummary', () {
        final json = courierSummary;
        return json == null ? null : CourierSummary.fromJson(json);
      });

  @override
  Future<CourierProfile> setCourierDuty(bool onDuty) =>
      _answer('setCourierDuty', () {
        courier = {...courier, 'on_duty': onDuty};
        return CourierProfile.fromJson(courier);
      });

  @override
  Future<Paged<CourierJob>> listCourierJobs(JobScope scope, {int page = 1}) =>
      _answer(
        'listCourierJobs',
        () => Paged.fromJson(
          pageJson(courierJobs[scope.name] ?? const []),
          CourierJob.fromJson,
        ),
      );

  Map<String, dynamic> _job(int id) => courierJobs.values
      .expand((jobs) => jobs)
      .firstWhere((j) => j['id'] == id);

  @override
  Future<CourierJob> getCourierJob(int id) =>
      _answer('getCourierJob', () => CourierJob.fromJson(_job(id)));

  @override
  Future<CourierJob> acceptCourierJob(int id) =>
      _answer('acceptCourierJob', () {
        final job = courierJobJson(id: id);
        courierJobs = {
          'active': [job, ...?courierJobs['active']],
          'available': [
            for (final j
                in courierJobs['available'] ?? const <Map<String, dynamic>>[])
              if (j['id'] != id) j,
          ],
          'done': [...?courierJobs['done']],
        };
        return CourierJob.fromJson(job);
      });

  @override
  Future<CourierJob> moveCourierJob(int id, JobStep step, {String? note}) {
    jobMoves.add((id: id, step: step, note: note));
    return _answer('moveCourierJob', () {
      final status = switch (step) {
        JobStep.pickedUp => 'picked_up',
        JobStep.onTheWay => 'on_the_way',
        JobStep.delivered => 'delivered',
        JobStep.failed => 'failed',
        JobStep.released => 'pending',
      };
      final job = {..._job(id), 'status': status};
      courierJobs = {
        for (final e in courierJobs.entries)
          e.key: [for (final j in e.value) j['id'] == id ? job : j],
      };
      return CourierJob.fromJson(job);
    });
  }

  @override
  Future<void> sendCourierLocation(double lat, double lng, {double? accuracy}) {
    courierLocations.add((lat: lat, lng: lng));
    return _answer('sendCourierLocation', () {});
  }

  // 105.1 Food delivery from many restaurants.

  List<Map<String, dynamic>> restaurants = [
    restaurantSummaryJson(),
    restaurantSummaryJson(id: 2, name: 'Night Grill', open: false),
  ];
  Map<int, Map<String, dynamic>> restaurantMenus = {1: restaurantJson()};
  List<Map<String, dynamic>> foodOrders = [foodOrderJson()];
  Map<String, dynamic> restaurantDesk = restaurantDeskJson();
  Map<String, List<Map<String, dynamic>>> restaurantOrders = {
    'new': [deskOrderJson()],
    'active': [],
    'done': [],
  };

  /// What [placeFoodOrder] answers as `pay_url` (null: cash).
  String? foodPayUrl;
  final restaurantQueries = <({String? query, String? cuisine})>[];
  final foodQuotes = <FoodOrderRequest>[];
  final foodOrderRequests = <FoodOrderRequest>[];
  final foodRatings = <({int id, int restaurant, int? courier})>[];
  final restaurantMoves = <({int id, String move, int? minutes})>[];
  final busyMinutes = <int>[];

  @override
  Future<Paged<RestaurantSummary>> listRestaurants({
    int page = 1,
    String? query,
    String? cuisine,
    double? lat,
    double? lng,
  }) {
    restaurantQueries.add((query: query, cuisine: cuisine));
    return _answer('listRestaurants', () {
      final q = (query ?? '').toLowerCase();
      return Paged.fromJson(
        pageJson([
          for (final r in restaurants)
            if (q.isEmpty || '${r['name']}'.toLowerCase().contains(q)) r,
        ]),
        RestaurantSummary.fromJson,
      );
    });
  }

  @override
  Future<Restaurant> getRestaurant(int id, {double? lat, double? lng}) =>
      _answer(
        'getRestaurant',
        () =>
            Restaurant.fromJson(restaurantMenus[id] ?? restaurantJson(id: id)),
      );

  // 115 The marketplace: what the tests put here is what the server says.
  final marketVendors = <Map<String, dynamic>>[];
  final marketVendorPages = <int, Map<String, dynamic>>{};
  final marketProducts = <int, List<Map<String, dynamic>>>{};

  /// 115 What the marketplace's search was asked, in order.
  final marketSearches = <String>[];
  final marketOffers = <Map<String, dynamic>>[];
  final marketVendorQueries = <MarketVendorQuery>[];

  @override
  Future<Paged<MarketVendorSummary>> listMarketVendors(
    MarketVendorQuery query,
  ) {
    marketVendorQueries.add(query);
    return _answer('listMarketVendors', () {
      final q = (query.query ?? '').toLowerCase();
      return Paged.fromJson(
        pageJson([
          for (final v in marketVendors)
            if ((query.kind == null || v['kind'] == query.kind!.name) &&
                (q.isEmpty || '${v['name']}'.toLowerCase().contains(q)))
              v,
        ]),
        MarketVendorSummary.fromJson,
      );
    });
  }

  @override
  Future<MarketVendorDetail> getMarketVendor(
    int id, {
    double? lat,
    double? lng,
  }) => _answer('getMarketVendor', () {
    final json = marketVendorPages[id];
    if (json == null) {
      throw const ApiException(
        code: 'not_found',
        message: 'Not found',
        statusCode: 404,
      );
    }
    return MarketVendorDetail.fromJson(json);
  });

  @override
  Future<Paged<MarketProduct>> listMarketProducts(
    int vendorId, {
    int page = 1,
    int perPage = 40,
    int? department,
    int? aisle,
    String? query,
    String? barcode,
  }) => _answer(
    'listMarketProducts',
    () => Paged.fromJson(
      pageJson([
        for (final p in marketProducts[vendorId] ?? const [])
          if (department == null || p['department_id'] == department) p,
      ]),
      MarketProduct.fromJson,
    ),
  );

  @override
  Future<MarketSearchResult> searchMarket(
    String query, {
    VendorKind? kind,
    double? lat,
    double? lng,
  }) => _answer('searchMarket', () {
    final q = query.toLowerCase();
    marketSearches.add(query);
    return MarketSearchResult.fromJson({
      'vendors': [
        for (final v in marketVendors)
          if ('${v['name']}'.toLowerCase().contains(q)) v,
      ],
      // A vendor's products by their name, with the vendor.
      'items': [
        for (final v in marketVendors)
          for (final product in marketProducts[v['id']] ?? const [])
            if ('${product['name']}'.toLowerCase().contains(q))
              {'vendor': v, 'product': product},
      ],
    });
  });

  @override
  Future<List<MarketCoupon>> listMarketOffers({int? vendorId}) => _answer(
    'listMarketOffers',
    () => [
      for (final o in marketOffers)
        if (vendorId == null || o['vendor_id'] == vendorId)
          MarketCoupon.fromJson(o),
    ],
  );

  final marketQuotes = <MarketCartInput>[];
  final marketOrdersPlaced =
      <({MarketCartInput cart, MarketPayMethod payment})>[];
  final marketOrders = <int, Map<String, dynamic>>{};
  String? marketPayUrl;

  @override
  Future<MarketQuote> quoteMarketOrder(MarketCartInput cart) {
    marketQuotes.add(cart);
    return _answer(
      'quoteMarketOrder',
      () => MarketQuote.fromJson(marketQuoteJson()),
    );
  }

  @override
  Future<({MarketOrder order, String? payUrl})> placeMarketOrder(
    MarketCartInput cart, {
    required String quoteId,
    required MarketPayMethod payment,
    String? notes,
  }) {
    marketOrdersPlaced.add((cart: cart, payment: payment));
    return _answer('placeMarketOrder', () {
      final json = marketOrderJson(
        id: 900 + marketOrdersPlaced.length,
        status:
            payment == MarketPayMethod.cash || payment == MarketPayMethod.wallet
            ? 'placed'
            : 'awaiting_payment',
      );
      marketOrders[json['id'] as int] = json;
      return (
        order: MarketOrder.fromJson(json),
        payUrl:
            payment == MarketPayMethod.cash || payment == MarketPayMethod.wallet
            ? null
            : marketPayUrl,
      );
    });
  }

  @override
  Future<Paged<MarketOrder>> listMyMarketOrders({
    int page = 1,
    bool active = false,
  }) => _answer(
    'listMyMarketOrders',
    () => Paged.fromJson(
      pageJson(marketOrders.values.toList()),
      MarketOrder.fromJson,
    ),
  );

  @override
  Future<MarketOrder> getMyMarketOrder(int id) => _answer(
    'getMyMarketOrder',
    () => MarketOrder.fromJson(marketOrders[id] ?? marketOrderJson(id: id)),
  );

  @override
  Future<MarketOrder> cancelMyMarketOrder(int id) => _answer(
    'cancelMyMarketOrder',
    () => MarketOrder.fromJson({
      ...(marketOrders[id] ?? marketOrderJson(id: id)),
      'status': 'cancelled',
      'can_cancel': false,
    }),
  );

  final marketComplaints = <int, Map<String, dynamic>>{};
  final complaintPhotos = <({int complaint, String upload})>[];

  Map<String, dynamic> _complaint(int id) =>
      marketComplaints[id] ?? marketComplaintJson(id: id);

  @override
  Future<MarketComplaint> openMarketComplaint(
    int orderId, {
    required ComplaintReason reason,
    required String text,
    List<int> lineIds = const [],
  }) => _answer('openMarketComplaint', () {
    final id = 300 + marketComplaints.length;
    final json = marketComplaintJson(
      id: id,
      orderId: orderId,
      reason: snake(reason),
      text: text,
      lineIds: lineIds,
    );
    marketComplaints[id] = json;
    return MarketComplaint.fromJson(json);
  });

  @override
  Future<Paged<MarketComplaint>> listMyComplaints({int page = 1}) => _answer(
    'listMyComplaints',
    () => Paged.fromJson(
      pageJson(marketComplaints.values.toList()),
      MarketComplaint.fromJson,
    ),
  );

  @override
  Future<MarketComplaint> getMyComplaint(int id) =>
      _answer('getMyComplaint', () => MarketComplaint.fromJson(_complaint(id)));

  @override
  Future<MarketComplaint> addComplaintMessage(int id, String text) =>
      _answer('addComplaintMessage', () {
        final json = {..._complaint(id)};
        json['messages'] = [
          ...(json['messages'] as List),
          {
            'id': 99,
            'from': 'customer',
            'text': text,
            'at': '2026-11-04T11:00:00Z',
          },
        ];
        marketComplaints[id] = json;
        return MarketComplaint.fromJson(json);
      });

  @override
  Future<MarketComplaint> addComplaintPhoto(int id, String uploadId) =>
      _answer('addComplaintPhoto', () {
        complaintPhotos.add((complaint: id, upload: uploadId));
        final json = {..._complaint(id)};
        json['photos'] = [
          ...(json['photos'] as List),
          {'id': complaintPhotos.length, 'url': 'https://x.test/$uploadId.jpg'},
        ];
        marketComplaints[id] = json;
        return MarketComplaint.fromJson(json);
      });

  @override
  Future<ChatUpload> startMarketUpload({
    required String name,
    required int size,
    required String type,
  }) => startSchoolUpload(name: name, size: size, type: type);

  @override
  Future<ChatUpload> resumeMarketUpload(String uploadId) =>
      resumeSchoolUpload(uploadId);

  @override
  Future<void> completeMarketUpload(String uploadId) =>
      completeSchoolUpload(uploadId);

  Map<String, dynamic> marketWallet = {
    'balance': {'amount': '0.00', 'formatted': 'EGP 0.00'},
    'entries': const <Map<String, dynamic>>[],
    'page': 1,
    'total_pages': 1,
  };
  Map<String, dynamic>? marketClub;
  Map<String, dynamic>? myClub;
  String? clubPayUrl;
  final clubJoins = <int>[];

  @override
  Future<MarketWallet> getMyWallet({int page = 1}) =>
      _answer('getMyWallet', () => MarketWallet.fromJson(marketWallet));

  @override
  Future<MarketClubInfo> getMarketClub() => _answer('getMarketClub', () {
    final club = marketClub;
    if (club == null) {
      throw const ApiException(
        code: 'not_found',
        message: 'Not found',
        statusCode: 404,
      );
    }
    return MarketClubInfo.fromJson(club);
  });

  @override
  Future<ClubMembership?> getMyClub() => _answer(
    'getMyClub',
    () => myClub == null ? null : ClubMembership.fromJson(myClub!),
  );

  @override
  Future<({ClubMembership? membership, String? payUrl})> joinClub(int planId) =>
      _answer('joinClub', () {
        clubJoins.add(planId);
        final plan = ((marketClub?['plans'] as List?) ?? const [])
            .cast<Map<String, dynamic>>()
            .firstWhere((p) => p['id'] == planId);
        final membership = {
          'plan': plan,
          'status': clubPayUrl == null ? 'active' : 'awaiting_payment',
          'renews': false,
          'current_period_end': null,
          'saved': {'amount': '0.00', 'formatted': 'EGP 0.00'},
        };
        if (clubPayUrl == null) myClub = membership;
        return (
          membership: ClubMembership.fromJson(membership),
          payUrl: clubPayUrl,
        );
      });

  @override
  Future<ClubMembership?> cancelClub() => _answer('cancelClub', () {
    if (myClub == null) return null;
    myClub = {...myClub!, 'status': 'ending', 'renews': false};
    return ClubMembership.fromJson(myClub!);
  });

  @override
  Future<String> payMyMarketOrder(int id) =>
      _answer('payMyMarketOrder', () => marketPayUrl ?? 'https://pay.test/p');

  @override
  Future<FoodQuote> quoteFoodOrder(FoodOrderRequest request) {
    foodQuotes.add(request);
    return _answer(
      'quoteFoodOrder',
      () => FoodQuote.fromJson({
        'lines': [foodLineJson()],
        'subtotal': '130.00',
        'subtotal_formatted': 'E£130.00',
        'delivery_fee': '32.00',
        'delivery_fee_formatted': 'E£32.00',
        'total': '162.00',
        'total_formatted': 'E£162.00',
        'currency': 'EGP',
        'distance_km': 1.2,
        'delivery_minutes': 33,
      }),
    );
  }

  @override
  Future<({FoodOrder order, String? payUrl})> placeFoodOrder(
    FoodOrderRequest request,
  ) {
    foodOrderRequests.add(request);
    return _answer('placeFoodOrder', () {
      final json = foodOrderJson(
        id: foodOrders.length + 1,
        status: foodPayUrl == null ? 'placed' : 'awaiting_payment',
        method: foodPayUrl == null ? 'cash' : 'card',
      );
      foodOrders = [json, ...foodOrders];
      return (order: FoodOrder.fromJson(json), payUrl: foodPayUrl);
    });
  }

  @override
  Future<Paged<FoodOrder>> listMyFoodOrders({
    int page = 1,
    bool active = false,
  }) => _answer(
    'listMyFoodOrders',
    () => Paged.fromJson(pageJson(foodOrders), FoodOrder.fromJson),
  );

  @override
  Future<FoodOrder> getMyFoodOrder(int id) => _answer(
    'getMyFoodOrder',
    () => FoodOrder.fromJson(foodOrders.firstWhere((o) => o['id'] == id)),
  );

  void _setFoodOrder(int id, Map<String, dynamic> patch) => foodOrders = [
    for (final o in foodOrders) o['id'] == id ? {...o, ...patch} : o,
  ];

  @override
  Future<FoodOrder> cancelMyFoodOrder(int id) =>
      _answer('cancelMyFoodOrder', () {
        _setFoodOrder(id, {'status': 'cancelled'});
        return FoodOrder.fromJson(foodOrders.firstWhere((o) => o['id'] == id));
      });

  @override
  Future<String> payMyFoodOrder(int id) =>
      _answer('payMyFoodOrder', () => 'https://yallapp.com.tr/pay/food-$id');

  @override
  Future<FoodOrder> rateMyFoodOrder(
    int id, {
    required int restaurant,
    int? courier,
    String? comment,
  }) {
    foodRatings.add((id: id, restaurant: restaurant, courier: courier));
    return _answer('rateMyFoodOrder', () {
      _setFoodOrder(id, {
        'rating': {
          'restaurant': restaurant,
          'courier': courier,
          'comment': comment,
        },
      });
      return FoodOrder.fromJson(foodOrders.firstWhere((o) => o['id'] == id));
    });
  }

  // 115 The vendor app: what the tests put here is what the server says.
  Map<String, dynamic> vendorDesk = {
    'id': 7,
    'kind': 'restaurant',
    'name': 'Nile Grill House',
    'logo_url': null,
    'open': true,
    'busy_until': null,
    'paused': false,
    'accepting': true,
    'delivery_by': 'app',
    'role': 'manager',
    'today': {
      'orders': 3,
      'sales': {'amount': '780.00', 'formatted': 'EGP 780.00'},
      'new_orders': 1,
    },
  };
  final vendorOrders = <String, List<Map<String, dynamic>>>{};
  final vendorCalls = <String>[];
  final vendorProducts = <Map<String, dynamic>>[];

  Map<String, dynamic> _vendorOrder(int id) =>
      vendorOrders.values.expand((l) => l).firstWhere((o) => o['id'] == id);

  /// Moves an order to [status] in place, as the server would.
  VendorOrder _moveVendorOrder(int id, String status) {
    final o = _vendorOrder(id)..['status'] = status;
    return VendorOrder.fromJson(o);
  }

  @override
  Future<VendorDesk> getVendorDesk() =>
      _answer('getVendorDesk', () => VendorDesk.fromJson(vendorDesk));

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
  }) => _answer('updateVendorDesk', () {
    if (delay != null || endDelay) {
      vendorCalls.add(
        'delay ${delay == null ? 'end' : '${delay.minutes} ${delay.reason.name} ${delay.note ?? ''} ${delay.forMinutes}'}',
      );
      vendorDesk['delay'] = delay == null
          ? null
          : {
              ...delay.toJson(),
              'until': delay.forMinutes == null ? null : '2026-11-04T15:00:00Z',
              'set_at': '2026-11-04T14:00:00Z',
            };
      return VendorDesk.fromJson(vendorDesk);
    }
    if (hours != null || closedDates != null || prepMinutes != null) {
      vendorCalls.add(
        'place hours=${hours?.map((h) => '${h.day} ${h.opens}-${h.closes}').join(',')} '
        'closed=${closedDates?.map((c) => '${c.from}..${c.to}').join(',')} prep=$prepMinutes',
      );
      if (hours != null) {
        vendorDesk['hours'] = [
          for (final h in hours)
            {'day': h.day, 'opens': h.opens, 'closes': h.closes},
        ];
      }
      if (closedDates != null) {
        vendorDesk['closed_dates'] = [for (final c in closedDates) c.toJson()];
      }
      if (prepMinutes != null) vendorDesk['prep_minutes'] = prepMinutes;
      return VendorDesk.fromJson(vendorDesk);
    }
    vendorCalls.add('desk busy=$busyMinutes end=$endBusy paused=$paused');
    if (paused != null) vendorDesk['paused'] = paused;
    if (busyMinutes != null) {
      vendorDesk['busy_until'] = '2026-11-04T15:00:00Z';
    }
    if (endBusy) vendorDesk['busy_until'] = null;
    vendorDesk['accepting'] =
        vendorDesk['paused'] != true && vendorDesk['busy_until'] == null;
    return VendorDesk.fromJson(vendorDesk);
  });

  @override
  Future<Paged<VendorOrder>> listVendorOrders(
    VendorOrderScope scope, {
    int page = 1,
  }) => _answer(
    'listVendorOrders',
    () => Paged.fromJson(
      pageJson(vendorOrders[scope.wire] ?? const []),
      VendorOrder.fromJson,
    ),
  );

  @override
  Future<VendorOrder> getVendorOrder(int id) =>
      _answer('getVendorOrder', () => VendorOrder.fromJson(_vendorOrder(id)));

  @override
  Future<VendorOrder> acceptVendorOrder(int id, int prepMinutes) =>
      _answer('acceptVendorOrder', () {
        vendorCalls.add('accept $id $prepMinutes');
        _vendorOrder(id)['prep_minutes'] = prepMinutes;
        return _moveVendorOrder(id, 'accepted');
      });

  @override
  Future<VendorOrder> rejectVendorOrder(
    int id,
    VendorRejection reason, {
    String? note,
  }) => _answer('rejectVendorOrder', () {
    vendorCalls.add('reject $id ${reason.name}');
    return _moveVendorOrder(id, 'rejected');
  });

  @override
  Future<VendorOrder> pickVendorOrder(
    int id,
    List<PickLine> lines,
  ) => _answer('pickVendorOrder', () {
    vendorCalls.add(
      'pick $id ${[for (final l in lines) '${l.lineId}:${l.outcome.name}:${l.quantity ?? ''}:${l.substituteProductId ?? ''}'].join(',')}',
    );
    final o = _vendorOrder(id)..['status'] = 'picking';
    for (final l in lines) {
      for (final line in (o['lines'] as List).cast<Map<String, dynamic>>()) {
        if (line['id'] == l.lineId) {
          line['outcome'] = l.outcome.name;
          line['picked_quantity'] = l.quantity;
        }
      }
    }
    return VendorOrder.fromJson(o);
  });

  @override
  Future<VendorOrder> readyVendorOrder(int id) =>
      _answer('readyVendorOrder', () {
        vendorCalls.add('ready $id');
        return _moveVendorOrder(id, 'ready');
      });

  @override
  Future<VendorOrder> handOverVendorOrder(
    int id,
    VendorHandover to, {
    String? pickupCode,
  }) => _answer('handOverVendorOrder', () {
    vendorCalls.add('handover $id ${to.name} $pickupCode');
    return _moveVendorOrder(id, switch (to) {
      VendorHandover.driver => 'on_the_way',
      VendorHandover.delivered => 'delivered',
      VendorHandover.customer => 'picked_up',
    });
  });

  @override
  Future<Paged<MarketProduct>> listVendorProducts({
    int page = 1,
    String? query,
    bool outOfStock = false,
  }) => _answer(
    'listVendorProducts',
    () => Paged.fromJson(
      pageJson([
        for (final p in vendorProducts)
          if ((!outOfStock || p['in_stock'] == false) &&
              (query == null ||
                  '${p['name']}'.toLowerCase().contains(query.toLowerCase())))
            p,
      ]),
      MarketProduct.fromJson,
    ),
  );

  @override
  Future<MarketProduct> updateVendorProductStock(int id, {bool? inStock}) =>
      _answer('updateVendorProductStock', () {
        vendorCalls.add('stock $id $inStock');
        final p = vendorProducts.firstWhere((p) => p['id'] == id);
        if (inStock != null) p['in_stock'] = inStock;
        return MarketProduct.fromJson(p);
      });

  /// 115.16 The statements by month (`YYYY-MM`, `''` for this month) and
  /// the complaints shared with the vendor.
  final vendorStatements = <String, Map<String, dynamic>>{};
  final vendorComplaints = <Map<String, dynamic>>[];

  @override
  Future<VendorStatement> getVendorStatement({String? month}) =>
      _answer('getVendorStatement', () {
        vendorCalls.add('statement ${month ?? 'now'}');
        return VendorStatement.fromJson(
          vendorStatements[month ?? ''] ??
              {
                'month': month ?? '2026-11',
                'totals': {'orders': 0},
                'orders': const [],
                'adjustments': const [],
              },
        );
      });

  @override
  Future<List<VendorComplaint>> listVendorComplaints() => _answer(
    'listVendorComplaints',
    () => [for (final c in vendorComplaints) VendorComplaint.fromJson(c)],
  );

  @override
  Future<RestaurantDesk> getRestaurantDesk() => _answer(
    'getRestaurantDesk',
    () => RestaurantDesk.fromJson(restaurantDesk),
  );

  @override
  Future<RestaurantDesk> setRestaurantBusy(int minutes) {
    busyMinutes.add(minutes);
    return _answer('setRestaurantBusy', () {
      restaurantDesk = restaurantDeskJson(
        busyUntil: minutes == 0 ? null : '2026-10-28T11:00:00.000Z',
      );
      return RestaurantDesk.fromJson(restaurantDesk);
    });
  }

  @override
  Future<Paged<RestaurantOrder>> listRestaurantOrders(
    RestaurantScope scope, {
    int page = 1,
  }) => _answer(
    'listRestaurantOrders',
    () => Paged.fromJson(
      pageJson(restaurantOrders[scope.wire] ?? const []),
      RestaurantOrder.fromJson,
    ),
  );

  Map<String, dynamic> _restaurantOrder(int id) => restaurantOrders.values
      .expand((orders) => orders)
      .firstWhere((o) => o['id'] == id);

  RestaurantOrder _moveRestaurantOrder(int id, String status, String to) {
    final order = {..._restaurantOrder(id), 'status': status};
    restaurantOrders = {
      for (final e in restaurantOrders.entries)
        e.key: [
          for (final o in e.value)
            if (o['id'] != id) o,
          if (e.key == to) order,
        ],
    };
    return RestaurantOrder.fromJson(order);
  }

  @override
  Future<RestaurantOrder> getRestaurantOrder(int id) => _answer(
    'getRestaurantOrder',
    () => RestaurantOrder.fromJson(_restaurantOrder(id)),
  );

  @override
  Future<RestaurantOrder> acceptRestaurantOrder(int id, int prepMinutes) {
    restaurantMoves.add((id: id, move: 'accept', minutes: prepMinutes));
    return _answer(
      'acceptRestaurantOrder',
      () => _moveRestaurantOrder(id, 'accepted', 'active'),
    );
  }

  @override
  Future<RestaurantOrder> rejectRestaurantOrder(
    int id,
    FoodRejection reason, {
    String? note,
  }) {
    restaurantMoves.add((id: id, move: 'reject', minutes: null));
    return _answer(
      'rejectRestaurantOrder',
      () => _moveRestaurantOrder(id, 'rejected', 'done'),
    );
  }

  @override
  Future<RestaurantOrder> readyRestaurantOrder(int id) {
    restaurantMoves.add((id: id, move: 'ready', minutes: null));
    return _answer(
      'readyRestaurantOrder',
      () => _moveRestaurantOrder(id, 'ready', 'active'),
    );
  }

  // 105.2 Ride hailing.

  Map<String, dynamic> rideEstimate = rideEstimateJson();
  List<Map<String, dynamic>> rides = [rideJson()];
  Map<String, dynamic> driver = driverJson();
  List<Map<String, dynamic>> driverOffers = [];
  Map<String, List<Map<String, dynamic>>> driverRides = {
    'active': [],
    'done': [driverRideJson(id: 9, status: 'completed')],
  };
  final rideRequests = <RideRequest>[];
  final rideEstimates = <RideRequest>[];
  final rideRatings = <({int id, int driver})>[];
  final driverLocations = <({double lat, double lng})>[];
  final driverMoves = <({int id, String move, String? pin})>[];

  /// 126 Travel: what each travel request answers, by its method and path
  /// ("GET /travel/explore"); the requests made, in order.
  Object? Function(
    String method,
    String path,
    Map<String, dynamic>? query,
    Object? body,
  )?
  travelHandler;
  final travelRequests =
      <
        ({
          String method,
          String path,
          Map<String, dynamic>? query,
          Object? body,
        })
      >[];

  @override
  Future<dynamic> travel(
    String method,
    String path, {
    Map<String, dynamic>? query,
    Object? body,
    bool signedIn = false,
  }) {
    travelRequests.add((method: method, path: path, query: query, body: body));
    return _answer(
      'travel',
      () =>
          travelHandler?.call(method, path, query, body) ??
          const <String, dynamic>{},
    );
  }

  /// 331 Home services requests, and what answers them ("GET
  /// /home-services/home").
  final homeServicesRequests =
      <
        ({
          String method,
          String path,
          Map<String, dynamic>? query,
          Object? body,
        })
      >[];
  Object? Function(
    String method,
    String path,
    Map<String, dynamic>? query,
    Object? body,
  )?
  homeServicesHandler;

  @override
  Future<dynamic> homeServices(
    String method,
    String path, {
    Map<String, dynamic>? query,
    Object? body,
    bool signedIn = false,
  }) {
    homeServicesRequests.add((
      method: method,
      path: path,
      query: query,
      body: body,
    ));
    return _answer(
      'home_services',
      () =>
          homeServicesHandler?.call(method, path, query, body) ??
          const <String, dynamic>{},
    );
  }

  /// 310 Real estate requests, and what answers them ("GET
  /// /realty/home").
  final realtyRequests =
      <
        ({
          String method,
          String path,
          Map<String, dynamic>? query,
          Object? body,
        })
      >[];
  Object? Function(
    String method,
    String path,
    Map<String, dynamic>? query,
    Object? body,
  )?
  realtyHandler;

  @override
  Future<dynamic> realty(
    String method,
    String path, {
    Map<String, dynamic>? query,
    Object? body,
    bool signedIn = false,
  }) {
    realtyRequests.add((method: method, path: path, query: query, body: body));
    return _answer(
      'realty',
      () =>
          realtyHandler?.call(method, path, query, body) ??
          const <String, dynamic>{},
    );
  }

  /// 260 Car showroom requests, and what answers them ("GET
  /// /showroom/vehicles").
  final showroomRequests =
      <
        ({
          String method,
          String path,
          Map<String, dynamic>? query,
          Object? body,
        })
      >[];
  Object? Function(
    String method,
    String path,
    Map<String, dynamic>? query,
    Object? body,
  )?
  showroomHandler;

  @override
  Future<dynamic> showroom(
    String method,
    String path, {
    Map<String, dynamic>? query,
    Object? body,
    bool signedIn = false,
  }) {
    showroomRequests.add((
      method: method,
      path: path,
      query: query,
      body: body,
    ));
    return _answer(
      'showroom',
      () =>
          showroomHandler?.call(method, path, query, body) ??
          const <String, dynamic>{},
    );
  }

  /// 235 Community requests, and what answers them.
  final communityRequests =
      <
        ({
          String method,
          String path,
          Map<String, dynamic>? query,
          Object? body,
        })
      >[];
  dynamic Function(
    String method,
    String path,
    Map<String, dynamic>? query,
    Object? body,
  )?
  communityHandler;

  @override
  Future<dynamic> community(
    String method,
    String path, {
    Map<String, dynamic>? query,
    Object? body,
    String? bearer,
  }) {
    communityRequests.add((
      method: method,
      path: path,
      query: query,
      body: body,
    ));
    return _answer(
      'community',
      () =>
          communityHandler?.call(method, path, query, body) ??
          const <String, dynamic>{},
    );
  }

  @override
  Future<RideEstimate> estimateRide(RideRequest request) {
    rideEstimates.add(request);
    return _answer('estimateRide', () => RideEstimate.fromJson(rideEstimate));
  }

  @override
  Future<Ride> requestRide(RideRequest request) {
    rideRequests.add(request);
    return _answer('requestRide', () {
      final json = {
        ...rideJson(id: rides.length + 1, status: 'searching'),
        'scheduled_at': request.scheduledAt?.toUtc().toIso8601String(),
        if (request.scheduledAt != null) 'status': 'scheduled',
        'payment': {'method': request.payment.name, 'status': 'unpaid'},
      };
      rides = [json, ...rides];
      return Ride.fromJson(json);
    });
  }

  @override
  Future<Paged<Ride>> listMyRides({int page = 1, bool active = false}) =>
      _answer('listMyRides', () {
        final list = [
          for (final r in rides)
            if (!active || rideStatusFrom(r['status']).active) r,
        ];
        return Paged.fromJson(pageJson(list), Ride.fromJson);
      });

  @override
  Future<Ride> getMyRide(int id) => _answer(
    'getMyRide',
    () => Ride.fromJson(rides.firstWhere((r) => r['id'] == id)),
  );

  Ride _setRide(int id, Map<String, dynamic> patch) {
    rides = [
      for (final r in rides) r['id'] == id ? {...r, ...patch} : r,
    ];
    return Ride.fromJson(rides.firstWhere((r) => r['id'] == id));
  }

  @override
  Future<Ride> cancelMyRide(int id, {RiderCancelReason? reason}) => _answer(
    'cancelMyRide',
    () => _setRide(id, {
      'status': 'cancelled',
      'cancellation': {
        'by': 'rider',
        'reason': reason == null ? null : snake(reason),
        'fee_formatted': null,
      },
    }),
  );

  @override
  Future<String> payMyRide(int id) =>
      _answer('payMyRide', () => 'https://yallapp.com.tr/pay/ride-$id');

  @override
  Future<Ride> rateMyRide(int id, {required int driver, String? comment}) {
    rideRatings.add((id: id, driver: driver));
    return _answer(
      'rateMyRide',
      () => _setRide(id, {
        'rating': {'driver': driver, 'comment': comment},
      }),
    );
  }

  @override
  Future<DriverProfile> getDriver() =>
      _answer('getDriver', () => DriverProfile.fromJson(driver));

  @override
  Future<DriverProfile> setDriverOnline(bool online) =>
      _answer('setDriverOnline', () {
        driver = {...driver, 'online': online};
        return DriverProfile.fromJson(driver);
      });

  @override
  Future<void> sendDriverLocation(
    double lat,
    double lng, {
    double? accuracy,
    double? heading,
  }) {
    driverLocations.add((lat: lat, lng: lng));
    return _answer('sendDriverLocation', () {});
  }

  @override
  Future<List<DriverRide>> listDriverOffers() => _answer(
    'listDriverOffers',
    () => [for (final o in driverOffers) DriverRide.fromJson(o)],
  );

  @override
  Future<Paged<DriverRide>> listDriverRides(
    DriverRideScope scope, {
    int page = 1,
  }) => _answer(
    'listDriverRides',
    () => Paged.fromJson(
      pageJson(driverRides[scope.name] ?? const []),
      DriverRide.fromJson,
    ),
  );

  Map<String, dynamic> _driverRide(int id) => [
    ...driverOffers,
    ...driverRides.values.expand((r) => r),
  ].firstWhere((r) => r['id'] == id);

  DriverRide _moveDriverRide(int id, String status, String to) {
    final ride = {..._driverRide(id), 'status': status};
    driverOffers = [
      for (final o in driverOffers)
        if (o['id'] != id) o,
    ];
    driverRides = {
      for (final e in driverRides.entries)
        e.key: [
          for (final r in e.value)
            if (r['id'] != id) r,
          if (e.key == to) ride,
        ],
    };
    return DriverRide.fromJson(ride);
  }

  @override
  Future<DriverRide> getDriverRide(int id) =>
      _answer('getDriverRide', () => DriverRide.fromJson(_driverRide(id)));

  @override
  Future<DriverRide> acceptDriverRide(int id) {
    driverMoves.add((id: id, move: 'accept', pin: null));
    return _answer('acceptDriverRide', () {
      driver = {...driver, 'active_ride_id': id};
      return _moveDriverRide(id, 'accepted', 'active');
    });
  }

  @override
  Future<void> declineDriverRide(int id) {
    driverMoves.add((id: id, move: 'decline', pin: null));
    return _answer('declineDriverRide', () {
      driverOffers = [
        for (final o in driverOffers)
          if (o['id'] != id) o,
      ];
    });
  }

  @override
  Future<DriverRide> moveDriverRide(
    int id,
    DriverStep step, {
    String? pin,
    DriverCancelReason? reason,
    String? note,
  }) {
    driverMoves.add((id: id, move: snake(step), pin: pin));
    return _answer('moveDriverRide', () {
      final over = step == DriverStep.completed || step == DriverStep.cancelled;
      if (over) driver = {...driver, 'active_ride_id': null};
      return _moveDriverRide(id, snake(step), over ? 'done' : 'active');
    });
  }

  @override
  Future<DriverEarnings> getDriverEarnings(EarningsPeriod period) => _answer(
    'getDriverEarnings',
    () => DriverEarnings.fromJson(driverEarningsJson()),
  );

  // 105.9 Live taxi on the map.

  List<Map<String, dynamic>> nearbyTaxis = [];
  List<Map<String, dynamic>> taxiPlaces = [];
  Map<String, dynamic>? taxiRoute;
  final List<({double lat, double lng})> nearbyAsked = [];

  @override
  Future<TaxiLiveToken> getTaxiLiveToken() => _answer(
    'getTaxiLiveToken',
    () => throw const ApiException(
      code: 'feature_disabled',
      message: 'This app has no live database.',
      statusCode: 403,
    ),
  );

  @override
  Future<List<NearbyTaxi>> listNearbyTaxis(double lat, double lng) =>
      _answer('listNearbyTaxis', () {
        nearbyAsked.add((lat: lat, lng: lng));
        return [for (final t in nearbyTaxis) NearbyTaxi.fromJson(t)];
      });

  @override
  Future<List<TaxiPlace>> searchTaxiPlaces(
    String query, {
    double? lat,
    double? lng,
    String? session,
  }) => _answer(
    'searchTaxiPlaces',
    () => [for (final p in taxiPlaces) TaxiPlace.fromJson(p)],
  );

  @override
  Future<TaxiPlace> getTaxiPlace(String id, {String? session}) => _answer(
    'getTaxiPlace',
    () => TaxiPlace.fromJson(taxiPlaces.firstWhere((p) => p['id'] == id)),
  );

  /// 112.6 `GET /maps/address`'s answer; null: `not_found`.
  Map<String, dynamic>? mapAddress;
  final addressAsked = <({double lat, double lng})>[];

  @override
  Future<TaxiPlace> getMapAddress(double lat, double lng) =>
      _answer('getMapAddress', () {
        addressAsked.add((lat: lat, lng: lng));
        final found = mapAddress;
        if (found == null) {
          throw const ApiException(
            code: 'not_found',
            message: 'No address here.',
            statusCode: 404,
          );
        }
        return TaxiPlace.fromJson(found);
      });

  @override
  Future<TaxiRoute> getTaxiRoute(
    ({double lat, double lng}) from,
    ({double lat, double lng}) to,
  ) => _answer('getTaxiRoute', () {
    final route = taxiRoute;
    if (route == null) {
      throw const ApiException(
        code: 'feature_disabled',
        message: "Routes aren't set up in this app.",
        statusCode: 403,
      );
    }
    return TaxiRoute.fromJson(route);
  });

  // 105.3 Academies with many teachers.

  List<Map<String, dynamic>> teachers = [teacherSummaryJson()];
  List<String> teacherSubjects = ['Arabic', 'Grammar'];
  Map<String, dynamic> teacher = teacherDetailJson();
  List<Map<String, dynamic>> teacherReviews = [teacherReviewJson()];
  Map<String, dynamic>? teacherApplication;
  final follows = <({int id, bool follow})>[];
  Map<String, dynamic> teacherMe = teacherProfileJson();
  List<Map<String, dynamic>> teacherCourses = [teacherCourseJson()];
  List<Map<String, dynamic>> teacherQuestions = [teacherQuestionJson()];
  final teacherLessons = <TeacherLessonInput>[];
  final teacherUploads = <String>[];

  Map<String, dynamic> _teacherCourse(int id) => teacherCourses.firstWhere(
    (c) => c['id'] == id,
    orElse: () => throw const ApiException(
      code: 'not_found',
      message: 'Course not found.',
      statusCode: 404,
    ),
  );

  TeacherCourse _changeCourse(
    int id,
    Map<String, dynamic> Function(Map<String, dynamic> c) change,
  ) {
    final next = change(_teacherCourse(id));
    teacherCourses = [for (final c in teacherCourses) c['id'] == id ? next : c];
    return TeacherCourse.fromJson(next);
  }

  @override
  Future<TeacherPage> listTeachers({
    String? search,
    String? subject,
    int page = 1,
  }) => _answer('listTeachers', () {
    final q = search?.trim().toLowerCase() ?? '';
    final items = [
      for (final t in teachers)
        if ((q.isEmpty || (t['name'] as String).toLowerCase().contains(q)) &&
            (subject == null || (t['subjects'] as List).contains(subject)))
          t,
    ];
    return TeacherPage.fromJson({
      'items': items,
      'subjects': teacherSubjects,
      'page': 1,
      'total_pages': 1,
    });
  });

  @override
  Future<TeacherDetail> getTeacher(int id) => _answer(
    'getTeacher',
    () => TeacherDetail.fromJson({...teacher, 'id': id}),
  );

  @override
  Future<void> followTeacher(int id, {required bool follow}) {
    follows.add((id: id, follow: follow));
    return _answer('followTeacher', () {
      final count = teacher['follower_count'] as int;
      teacher = {
        ...teacher,
        'following': follow,
        'follower_count': follow ? count + 1 : count - 1,
      };
    });
  }

  @override
  Future<Paged<TeacherReview>> listTeacherReviews(int id, {int page = 1}) =>
      _answer(
        'listTeacherReviews',
        () => Paged.fromJson({
          'items': teacherReviews,
          'page': 1,
          'per_page': 10,
          'total': teacherReviews.length,
          'total_pages': 1,
        }, TeacherReview.fromJson),
      );

  @override
  Future<TeacherReview> rateTeacher(
    int id, {
    required int rating,
    String? text,
  }) => _answer('rateTeacher', () {
    final review = teacherReviewJson(
      id: 9,
      rating: rating,
      text: text ?? '',
      mine: true,
    );
    teacher = {...teacher, 'my_review': review};
    return TeacherReview.fromJson(review);
  });

  @override
  Future<TeacherApplication?> getTeacherApplication() => _answer(
    'getTeacherApplication',
    () => teacherApplication == null
        ? null
        : TeacherApplication.fromJson(teacherApplication!),
  );

  @override
  Future<TeacherApplication> applyToTeach({
    required String name,
    required String bio,
    required List<String> subjects,
  }) => _answer('applyToTeach', () {
    teacherApplication = {
      'status': 'pending',
      'name': name,
      'bio': bio,
      'subjects': subjects,
      'note': null,
      'created_at': '2026-10-28T10:00:00.000Z',
    };
    return TeacherApplication.fromJson(teacherApplication!);
  });

  @override
  Future<TeacherProfile> getTeacherMe() =>
      _answer('getTeacherMe', () => TeacherProfile.fromJson(teacherMe));

  @override
  Future<TeacherProfile> updateTeacherMe({
    String? bio,
    List<String>? subjects,
  }) => _answer('updateTeacherMe', () {
    teacherMe = {...teacherMe, 'bio': ?bio, 'subjects': ?subjects};
    return TeacherProfile.fromJson(teacherMe);
  });

  @override
  Future<TeacherCourses> listTeacherCourses() => _answer(
    'listTeacherCourses',
    () => TeacherCourses.fromJson({
      'items': teacherCourses,
      'categories': [
        {'id': 1, 'name': 'Languages', 'count': 0},
      ],
      'currency': 'EGP',
    }),
  );

  @override
  Future<TeacherCourse> getTeacherCourse(int id) => _answer(
    'getTeacherCourse',
    () => TeacherCourse.fromJson(_teacherCourse(id)),
  );

  @override
  Future<TeacherCourse> createTeacherCourse(TeacherCourseInput input) =>
      _answer('createTeacherCourse', () {
        final made = {
          ...teacherCourseJson(id: 40, title: input.title, withLesson: false),
          'description': input.description,
          'sections': <Object>[],
        };
        teacherCourses = [made, ...teacherCourses];
        return TeacherCourse.fromJson(made);
      });

  @override
  Future<TeacherCourse> updateTeacherCourse(int id, TeacherCourseInput input) =>
      _answer(
        'updateTeacherCourse',
        () => _changeCourse(
          id,
          (c) => {...c, 'title': input.title, 'description': input.description},
        ),
      );

  @override
  Future<TeacherCourse> submitTeacherCourse(int id) => _answer(
    'submitTeacherCourse',
    () => _changeCourse(
      id,
      (c) => {...c, 'stage': 'in_review', 'review_note': null},
    ),
  );

  @override
  Future<TeacherCourse> addTeacherSection(int courseId, String title) =>
      _answer(
        'addTeacherSection',
        () => _changeCourse(
          courseId,
          (c) => {
            ...c,
            'sections': [
              ...c['sections'] as List,
              {'id': 50, 'title': title, 'lessons': <Object>[]},
            ],
          },
        ),
      );

  @override
  Future<TeacherCourse> addTeacherLesson(
    int courseId,
    TeacherLessonInput input,
  ) {
    teacherLessons.add(input);
    return _answer(
      'addTeacherLesson',
      () => _changeCourse(courseId, (c) {
        final kind = input.uploadId != null
            ? 'pdf'
            : input.videoUrl != null
            ? 'video'
            : 'text';
        final lesson = {
          'id': 60 + teacherLessons.length,
          'title': input.title,
          'kind': kind,
          'duration_minutes': input.durationMinutes,
          'preview': input.preview,
        };
        return {
          ...c,
          'lesson_count': (c['lesson_count'] as int) + 1,
          'sections': [
            for (final s in c['sections'] as List)
              (s as Map)['id'] == input.sectionId
                  ? {
                      ...s,
                      'lessons': [...s['lessons'] as List, lesson],
                    }
                  : s,
          ],
        };
      }),
    );
  }

  @override
  Future<TeacherCourse> deleteTeacherLesson(int courseId, int lessonId) =>
      _answer(
        'deleteTeacherLesson',
        () => _changeCourse(
          courseId,
          (c) => {
            ...c,
            'lesson_count': (c['lesson_count'] as int) - 1,
            'sections': [
              for (final s in c['sections'] as List)
                {
                  ...s as Map<String, dynamic>,
                  'lessons': [
                    for (final l in s['lessons'] as List)
                      if ((l as Map)['id'] != lessonId) l,
                  ],
                },
            ],
          },
        ),
      );

  @override
  Future<ChatUpload> startTeacherUpload({
    required String name,
    required int size,
    required String type,
  }) => _answer('startTeacherUpload', () {
    teacherUploads.add(name);
    return ChatUpload.fromJson({
      'id': '00000000-0000-4000-8000-00000000000${teacherUploads.length}',
      'kind': 'file',
      'upload_url': 'https://media.test/u/x',
      'chunk_bytes': 1024,
      'size': size,
    });
  });

  @override
  Future<ChatUpload> resumeTeacherUpload(String uploadId) => _answer(
    'resumeTeacherUpload',
    () => ChatUpload.fromJson({
      'id': uploadId,
      'kind': 'file',
      'upload_url': 'https://media.test/u/x',
      'chunk_bytes': 1024,
      'size': 1,
    }),
  );

  @override
  Future<void> completeTeacherUpload(String uploadId) =>
      _answer('completeTeacherUpload', () {});

  // 112.5 Grading in the Teacher tab.
  List<Map<String, dynamic>> teacherSubmissions = [];
  final graded =
      <
        ({
          int id,
          bool sendBack,
          int? score,
          String feedback,
          Map<int, int>? rubric,
        })
      >[];

  @override
  Future<Paged<TeacherSubmission>> listTeacherSubmissions({
    bool graded = false,
    int page = 1,
  }) => _answer(
    'listTeacherSubmissions',
    () => _paged([
      for (final s in teacherSubmissions)
        if ((s['status'] == 'graded') == graded) s,
    ], TeacherSubmission.fromJson),
  );

  @override
  Future<TeacherSubmission> gradeTeacherSubmission(
    int id, {
    bool sendBack = false,
    int? score,
    String feedback = '',
    Map<int, int>? rubric,
  }) => _answer('gradeTeacherSubmission', () {
    graded.add((
      id: id,
      sendBack: sendBack,
      score: score,
      feedback: feedback,
      rubric: rubric,
    ));
    final i = teacherSubmissions.indexWhere((s) => s['id'] == id);
    teacherSubmissions[i] = {
      ...teacherSubmissions[i],
      'status': sendBack ? 'returned' : 'graded',
      'score': score,
      'feedback': feedback,
    };
    return TeacherSubmission.fromJson(teacherSubmissions[i]);
  });

  @override
  Future<Paged<TeacherQuestion>> listTeacherQuestions({int page = 1}) =>
      _answer(
        'listTeacherQuestions',
        () => Paged.fromJson({
          'items': teacherQuestions,
          'page': 1,
          'per_page': 20,
          'total': teacherQuestions.length,
          'total_pages': 1,
        }, TeacherQuestion.fromJson),
      );

  @override
  Future<TeacherEarnings> getTeacherEarnings(TeacherPeriod period) => _answer(
    'getTeacherEarnings',
    () => TeacherEarnings.fromJson({
      ...teacherEarningsJson(),
      'period': snake(period),
    }),
  );

  // 105.4 Schools.

  Map<String, dynamic> schoolMe = schoolMeJson();
  Map<String, dynamic> timetable = schoolTimetableJson();
  List<Map<String, dynamic>> homeworkDue = [schoolHomeworkJson()];
  List<Map<String, dynamic>> homeworkDone = [];
  Map<String, dynamic> studentFees = studentFeesJson();
  Map<String, dynamic> classAttendance = classAttendanceJson();
  final handedIn =
      <({int student, int homework, String text, String? upload})>[];
  final attendanceSaved =
      <
        ({
          int classId,
          String date,
          List<({int studentId, AttendanceStatus status, String? note})> items,
        })
      >[];
  final homeworkGiven = <HomeworkInput>[];
  final assessmentsMade = <AssessmentInput>[];
  final scoresSaved = <List<({int studentId, double? score})>>[];
  final marks =
      <({int homework, int student, String mark, String? feedback})>[];
  final classMessages = <({int classId, String title, String body})>[];
  final schoolUploads = <String>[];

  Paged<T> _paged<T>(
    List<Map<String, dynamic>> items,
    T Function(Map<String, dynamic>) parse,
  ) => Paged.fromJson({
    'items': items,
    'page': 1,
    'per_page': 20,
    'total': items.length,
    'total_pages': 1,
  }, parse);

  @override
  Future<SchoolMe> getSchoolMe() =>
      _answer('getSchoolMe', () => SchoolMe.fromJson(schoolMe));

  @override
  Future<SchoolTimetable> getStudentTimetable(int studentId) =>
      _answer('getStudentTimetable', () => SchoolTimetable.fromJson(timetable));

  @override
  Future<StudentAttendance> getStudentAttendance(
    int studentId, {
    String? from,
    String? to,
  }) => _answer(
    'getStudentAttendance',
    () => StudentAttendance.fromJson(studentAttendanceJson()),
  );

  @override
  Future<Paged<Homework>> listStudentHomework(
    int studentId, {
    HomeworkStatus status = HomeworkStatus.due,
    int page = 1,
  }) => _answer(
    'listStudentHomework',
    () => _paged(
      status == HomeworkStatus.due ? homeworkDue : homeworkDone,
      Homework.fromJson,
    ),
  );

  @override
  Future<Homework> submitHomework(
    int studentId,
    int homeworkId, {
    String text = '',
    String? uploadId,
  }) => _answer('submitHomework', () {
    handedIn.add((
      student: studentId,
      homework: homeworkId,
      text: text,
      upload: uploadId,
    ));
    final done = schoolHomeworkJson(
      id: homeworkId,
      submission: {
        'text': text,
        'file': null,
        'submitted_at': '2026-10-12T15:00:00Z',
        'late': false,
        'mark': null,
        'feedback': null,
      },
    );
    homeworkDue = [
      for (final h in homeworkDue)
        if (h['id'] != homeworkId) h,
    ];
    homeworkDone = [done, ...homeworkDone];
    return Homework.fromJson(done);
  });

  /// 112.5 The report card and the gradebook answered.
  Map<String, dynamic> reportCard = {
    'period': {'from': '2026-09-27', 'to': '2027-01-20', 'term': 'First term'},
    'class_name': 'Grade 5 A',
    'subjects': [
      {
        'subject_id': 1,
        'name': 'Mathematics',
        'percent': 85,
        'scores': [
          {
            'title': 'Midterm',
            'kind': 'exam',
            'date': '2026-10-10',
            'score': 17,
            'max_score': 20,
          },
        ],
      },
    ],
    'overall': 85,
    'attendance': {'present': 40, 'absent': 1, 'late': 2, 'excused': 0},
  };
  Map<String, dynamic> classGradebook = {
    'period': {'from': '2026-09-27', 'to': '2027-01-20', 'term': 'First term'},
    'class_name': 'Grade 5 A',
    'subjects': [
      {'id': 1, 'name': 'Mathematics'},
      {'id': 2, 'name': 'Arabic'},
    ],
    'students': [
      {
        'id': 11,
        'name': 'Omar Hassan',
        'percents': [85, null],
        'overall': 85,
        'attendance': {'present': 40, 'absent': 1, 'late': 2, 'excused': 0},
      },
    ],
  };

  @override
  Future<ReportCard> getStudentReportCard(int studentId) =>
      _answer('getStudentReportCard', () => ReportCard.fromJson(reportCard));

  @override
  Future<ClassGradebook> getClassGradebook(int classId) => _answer(
    'getClassGradebook',
    () => ClassGradebook.fromJson(classGradebook),
  );

  @override
  Future<StudentGrades> getStudentGrades(int studentId) => _answer(
    'getStudentGrades',
    () => StudentGrades.fromJson(studentGradesJson()),
  );

  @override
  Future<StudentFees> getStudentFees(int studentId) =>
      _answer('getStudentFees', () => StudentFees.fromJson(studentFees));

  @override
  Future<String> payStudentFee(int studentId, int feeId) =>
      _answer('payStudentFee', () => 'https://yallapp.test/pay/fee-$feeId');

  @override
  Future<Paged<SchoolAnnouncement>> listSchoolAnnouncements({int page = 1}) =>
      _answer(
        'listSchoolAnnouncements',
        () => _paged([schoolAnnouncementJson()], SchoolAnnouncement.fromJson),
      );

  // 112.5 Assignments and live classes.

  Map<String, dynamic> assignment = assignmentJson();
  Map<String, dynamic> liveSession = liveSessionJson();
  List<Map<String, dynamic>> liveSessions = [liveSessionJson()];
  final assignmentsHandedIn =
      <({int assignment, String text, String? upload})>[];
  final courseUploads = <String>[];

  @override
  Future<Assignment> getAssignment(int assignmentId) =>
      _answer('getAssignment', () => Assignment.fromJson(assignment));

  @override
  Future<Assignment> submitAssignment(
    int assignmentId, {
    String text = '',
    String? uploadId,
  }) => _answer('submitAssignment', () {
    assignmentsHandedIn.add((
      assignment: assignmentId,
      text: text,
      upload: uploadId,
    ));
    assignment = {
      ...assignment,
      'submission': assignmentSubmissionJson(text: text),
    };
    return Assignment.fromJson(assignment);
  });

  @override
  Future<ChatUpload> startCourseUpload({
    required String name,
    required int size,
    required String type,
  }) => _answer('startCourseUpload', () {
    courseUploads.add(name);
    return ChatUpload.fromJson({
      'id': '00000000-0000-4000-8000-00000000020${courseUploads.length}',
      'kind': type == 'application/pdf' ? 'pdf' : 'image',
      'upload_url': 'https://media.test/u/x',
      'chunk_bytes': 1024,
      'size': size,
    });
  });

  @override
  Future<ChatUpload> resumeCourseUpload(String uploadId) => _answer(
    'resumeCourseUpload',
    () => ChatUpload.fromJson({
      'id': uploadId,
      'kind': 'pdf',
      'upload_url': 'https://media.test/u/x',
      'chunk_bytes': 1024,
      'size': 1,
    }),
  );

  @override
  Future<void> completeCourseUpload(String uploadId) =>
      _answer('completeCourseUpload', () {});

  @override
  Future<LiveSession> getLiveSession(int liveId) =>
      _answer('getLiveSession', () => LiveSession.fromJson(liveSession));

  @override
  Future<Paged<LiveSession>> listMyLiveSessions({
    bool past = false,
    int page = 1,
  }) => _answer(
    'listMyLiveSessions',
    () => _paged(past ? const [] : liveSessions, LiveSession.fromJson),
  );

  @override
  Future<ChatUpload> startSchoolUpload({
    required String name,
    required int size,
    required String type,
  }) => _answer('startSchoolUpload', () {
    schoolUploads.add(name);
    return ChatUpload.fromJson({
      'id': '00000000-0000-4000-8000-00000000010${schoolUploads.length}',
      'kind': type == 'application/pdf' ? 'pdf' : 'image',
      'upload_url': 'https://media.test/u/x',
      'chunk_bytes': 1024,
      'size': size,
    });
  });

  @override
  Future<ChatUpload> resumeSchoolUpload(String uploadId) => _answer(
    'resumeSchoolUpload',
    () => ChatUpload.fromJson({
      'id': uploadId,
      'kind': 'pdf',
      'upload_url': 'https://media.test/u/x',
      'chunk_bytes': 1024,
      'size': 1,
    }),
  );

  @override
  Future<void> completeSchoolUpload(String uploadId) =>
      _answer('completeSchoolUpload', () {});

  @override
  Future<ClassroomMe> getClassroomMe() =>
      _answer('getClassroomMe', () => ClassroomMe.fromJson(classroomMeJson()));

  @override
  Future<SchoolTimetable> getClassroomTimetable() => _answer(
    'getClassroomTimetable',
    () => SchoolTimetable.fromJson(timetable),
  );

  @override
  Future<ClassAttendance> getClassAttendance(int classId, {String? date}) =>
      _answer(
        'getClassAttendance',
        () => ClassAttendance.fromJson({
          ...classAttendance,
          'date': date ?? classAttendance['date'],
        }),
      );

  @override
  Future<ClassAttendance> saveClassAttendance(
    int classId,
    String date,
    List<({int studentId, AttendanceStatus status, String? note})> items,
  ) => _answer('saveClassAttendance', () {
    attendanceSaved.add((classId: classId, date: date, items: items));
    classAttendance = {
      ...classAttendance,
      'students': [
        for (final row in classAttendance['students'] as List)
          {
            ...(row as Map<String, dynamic>),
            'status': items
                .where((i) => i.studentId == (row['student'] as Map)['id'])
                .firstOrNull
                ?.status
                .name,
          },
      ],
    };
    return ClassAttendance.fromJson(classAttendance);
  });

  @override
  Future<Paged<ClassroomHomework>> listClassroomHomework({
    int? classId,
    int page = 1,
  }) => _answer(
    'listClassroomHomework',
    () => _paged([classroomHomeworkJson()], ClassroomHomework.fromJson),
  );

  @override
  Future<ClassroomHomework> giveHomework(HomeworkInput input) =>
      _answer('giveHomework', () {
        homeworkGiven.add(input);
        return ClassroomHomework.fromJson({
          ...classroomHomeworkJson(id: 22),
          'title': input.title,
          'handed_in': 0,
        });
      });

  @override
  Future<ClassroomHomeworkDetail> getClassroomHomework(int id) => _answer(
    'getClassroomHomework',
    () => ClassroomHomeworkDetail.fromJson(classroomHomeworkDetailJson()),
  );

  @override
  Future<ClassroomHomeworkDetail> markHomework(
    int homeworkId,
    int studentId, {
    required String mark,
    String? feedback,
  }) => _answer('markHomework', () {
    marks.add((
      homework: homeworkId,
      student: studentId,
      mark: mark,
      feedback: feedback,
    ));
    return ClassroomHomeworkDetail.fromJson(classroomHomeworkDetailJson());
  });

  @override
  Future<Paged<SchoolAssessment>> listClassroomAssessments({
    int? classId,
    int page = 1,
  }) => _answer(
    'listClassroomAssessments',
    () => _paged([schoolAssessmentJson(scored: 1)], SchoolAssessment.fromJson),
  );

  @override
  Future<SchoolAssessment> createAssessment(AssessmentInput input) =>
      _answer('createAssessment', () {
        assessmentsMade.add(input);
        return SchoolAssessment.fromJson({
          ...schoolAssessmentJson(id: 33),
          'title': input.title,
        });
      });

  @override
  Future<AssessmentScores> getAssessmentScores(int id) => _answer(
    'getAssessmentScores',
    () => AssessmentScores.fromJson(assessmentScoresJson()),
  );

  @override
  Future<AssessmentScores> saveAssessmentScores(
    int id,
    List<({int studentId, double? score})> items,
  ) => _answer('saveAssessmentScores', () {
    scoresSaved.add(items);
    return AssessmentScores.fromJson(assessmentScoresJson());
  });

  @override
  Future<SchoolAnnouncement> postClassAnnouncement(
    int classId, {
    required String title,
    required String body,
  }) => _answer('postClassAnnouncement', () {
    classMessages.add((classId: classId, title: title, body: body));
    return SchoolAnnouncement.fromJson({
      ...schoolAnnouncementJson(),
      'title': title,
      'body': body,
      'audience': 'class',
    });
  });

  // 113.5 The syllabus and the teachers' reports.

  Map<String, dynamic> syllabus = classSyllabusJson();
  List<Map<String, dynamic>> reportTemplates = [reportTemplateJson()];
  Map<String, dynamic> teacherReport = teacherReportJson();
  List<Map<String, dynamic>> sharedReports = [sharedReportJson()];
  final topicsMarked =
      <({int classId, int topicId, String? day, String? note})>[];
  final reportsMade = <ReportInput>[];
  final reportsSaved = <({int id, ReportAnswers answers})>[];
  final reportsSent = <({int id, String? note})>[];

  @override
  Future<List<SchoolStudent>> listClassStudents(int classId) => _answer(
    'listClassStudents',
    () => [SchoolStudent.fromJson(schoolStudentJson())],
  );

  @override
  Future<ClassSyllabus> getClassSyllabus(int classId) =>
      _answer('getClassSyllabus', () => ClassSyllabus.fromJson(syllabus));

  @override
  Future<ClassSyllabus> markTopicCovered(
    int classId,
    int topicId, {
    String? coveredOn,
    String? note,
  }) => _answer('markTopicCovered', () {
    topicsMarked.add((
      classId: classId,
      topicId: topicId,
      day: coveredOn,
      note: note,
    ));
    syllabus = classSyllabusJson(coveredTopic: topicId, coveredOn: coveredOn);
    return ClassSyllabus.fromJson(syllabus);
  });

  @override
  Future<ClassSyllabus> unmarkTopicCovered(int classId, int topicId) =>
      _answer('unmarkTopicCovered', () {
        syllabus = classSyllabusJson();
        return ClassSyllabus.fromJson(syllabus);
      });

  @override
  Future<List<ReportTemplate>> listReportTemplates() => _answer(
    'listReportTemplates',
    () => [for (final t in reportTemplates) ReportTemplate.fromJson(t)],
  );

  @override
  Future<Paged<TeacherReport>> listTeacherReports({
    ReportStatus? status,
    int? studentId,
    int page = 1,
  }) => _answer(
    'listTeacherReports',
    () => _paged([
      if (status == null || teacherReport['status'] == status.name)
        teacherReport,
    ], TeacherReport.fromJson),
  );

  @override
  Future<TeacherReport> getTeacherReport(int id) =>
      _answer('getTeacherReport', () => TeacherReport.fromJson(teacherReport));

  @override
  Future<TeacherReport> createTeacherReport(ReportInput input) =>
      _answer('createTeacherReport', () {
        reportsMade.add(input);
        return TeacherReport.fromJson(teacherReport);
      });

  @override
  Future<TeacherReport> updateTeacherReport(int id, ReportInput input) =>
      _answer('updateTeacherReport', () {
        reportsSaved.add((id: id, answers: input.answers));
        teacherReport = {...teacherReport, 'answers': input.answers};
        return TeacherReport.fromJson(teacherReport);
      });

  @override
  Future<void> deleteTeacherReport(int id) =>
      _answer('deleteTeacherReport', () {});

  @override
  Future<TeacherReport> sendTeacherReport(int id, {String? note}) =>
      _answer('sendTeacherReport', () {
        reportsSent.add((id: id, note: note));
        teacherReport = {...teacherReport, 'status': 'sent'};
        return TeacherReport.fromJson(teacherReport);
      });

  @override
  Future<List<SharedReport>> listSharedReports(int studentId) => _answer(
    'listSharedReports',
    () => [for (final r in sharedReports) SharedReport.fromJson(r)],
  );

  // 113.2 Checking in and out; 113.3 teachers and staff.

  Map<String, dynamic> checkinToday = checkinTodayJson();
  Map<String, dynamic> checkinMonth = checkinMonthJson();
  Map<String, dynamic> staffMe = staffMeJson();
  List<Map<String, dynamic>> leaveRequests = [leaveRequestJson()];
  // 113.12 The person's own payslips and advances.
  List<Map<String, dynamic>> payslips = [
    payslipJson(),
    payslipJson(id: 41, month: '2026-09', status: 'paid'),
  ];
  List<Map<String, dynamic>> salaryAdvances = [salaryAdvanceJson()];
  final checkins =
      <({String action, String? code, double? lat, double? lng})>[];
  final leaveAsked = <LeaveInput>[];
  final leaveWithdrawn = <int>[];

  @override
  Future<CheckinToday> getCheckinToday() =>
      _answer('getCheckinToday', () => CheckinToday.fromJson(checkinToday));

  @override
  Future<CheckinResult> checkIn({
    required String action,
    String? code,
    double? lat,
    double? lng,
  }) => _answer('checkIn', () {
    checkins.add((action: action, code: code, lat: lat, lng: lng));
    final day = action == 'in'
        ? checkinDayJson(state: 'in', inTime: '07:40')
        : checkinDayJson(state: 'left', inTime: '07:40', outTime: '14:10');
    checkinToday = {...checkinToday, 'today': day};
    return CheckinResult.fromJson({
      'result': action == 'in' ? 'on_time' : 'out',
      'time': action == 'in' ? '07:40' : '14:10',
      'day': day,
    });
  });

  @override
  Future<CheckinMonth> getCheckinHistory({String? month}) =>
      _answer('getCheckinHistory', () => CheckinMonth.fromJson(checkinMonth));

  @override
  Future<CheckinMonth> getStudentCheckins(int studentId, {String? month}) =>
      _answer('getStudentCheckins', () => CheckinMonth.fromJson(checkinMonth));

  @override
  Future<StaffMe> getStaffMe() =>
      _answer('getStaffMe', () => StaffMe.fromJson(staffMe));

  @override
  Future<Paged<LeaveRequest>> listLeaveRequests({int page = 1}) => _answer(
    'listLeaveRequests',
    () => _paged(leaveRequests, LeaveRequest.fromJson),
  );

  @override
  Future<LeaveRequest> requestLeave(LeaveInput input) =>
      _answer('requestLeave', () {
        leaveAsked.add(input);
        final made = {
          ...leaveRequestJson(id: 72),
          'kind': input.kind.name,
          'starts_on': input.startsOn,
          'ends_on': input.endsOn,
          'note': input.note,
        };
        leaveRequests = [made, ...leaveRequests];
        return LeaveRequest.fromJson(made);
      });

  @override
  Future<void> withdrawLeaveRequest(int id) =>
      _answer('withdrawLeaveRequest', () {
        leaveWithdrawn.add(id);
        leaveRequests = [
          for (final l in leaveRequests)
            l['id'] == id ? {...l, 'status': 'cancelled'} : l,
        ];
      });

  @override
  Future<PayslipPage> listPayslips({int page = 1}) => _answer(
    'listPayslips',
    () => PayslipPage.fromJson({
      'items': payslips,
      'page': 1,
      'per_page': 24,
      'total': payslips.length,
      'total_pages': 1,
      'advances': salaryAdvances,
    }),
  );

  @override
  Future<Payslip> getPayslip(int id) => _answer('getPayslip', () {
    final found = payslips.where((p) => p['id'] == id).firstOrNull;
    if (found == null) {
      throw const ApiException(
        statusCode: 404,
        code: 'not_found',
        message: 'Payslip not found.',
      );
    }
    return Payslip.fromJson(found);
  });

  @override
  Future<Paged<SchoolAnnouncement>> listStaffAnnouncements({int page = 1}) =>
      _answer(
        'listStaffAnnouncements',
        () => _paged([
          {
            ...schoolAnnouncementJson(),
            'title': 'Staff meeting',
            'audience': 'staff',
          },
        ], SchoolAnnouncement.fromJson),
      );

  // 113.4 The parent's area.
  Map<String, dynamic> parentMe = parentMeJson();
  Map<String, dynamic> childDay = childDayJson();
  List<Map<String, dynamic>> permissionSlips = [permissionSlipJson()];
  final slipAnswers =
      <({int slip, int student, SlipAnswer answer, String name})>[];
  List<Map<String, dynamic>> absenceExcuses = [];
  final excusesSent =
      <({int student, String startsOn, String? endsOn, String reason})>[];
  final excusesWithdrawn = <int>[];
  Map<String, dynamic> childPickup = childPickupJson();
  final pickupSaved = <List<PickupPersonInput>>[];
  final pickupNotes = <({int student, String? date, String name})>[];

  @override
  Future<ParentMe> getParentMe() =>
      _answer('getParentMe', () => ParentMe.fromJson(parentMe));

  @override
  Future<ChildDay> getChildDay(int studentId) => _answer(
    'getChildDay',
    () => ChildDay.fromJson(
      studentId == 12
          ? childDayJson(id: 12, name: 'Laila Hassan', className: 'Grade 3 B')
          : childDay,
    ),
  );

  @override
  Future<Paged<PermissionSlip>> listPermissionSlips({
    int? studentId,
    int page = 1,
  }) => _answer(
    'listPermissionSlips',
    () => _paged(permissionSlips, PermissionSlip.fromJson),
  );

  @override
  Future<PermissionSlip> answerPermissionSlip(
    int slipId, {
    required int studentId,
    required SlipAnswer answer,
    required String signedName,
  }) => _answer('answerPermissionSlip', () {
    slipAnswers.add((
      slip: slipId,
      student: studentId,
      answer: answer,
      name: signedName,
    ));
    final made = permissionSlipJson(id: slipId, answer: answer.name);
    permissionSlips = [
      for (final s in permissionSlips) s['id'] == slipId ? made : s,
    ];
    return PermissionSlip.fromJson(made);
  });

  @override
  Future<List<AbsenceExcuse>> listAbsenceExcuses(int studentId) => _answer(
    'listAbsenceExcuses',
    () => [for (final e in absenceExcuses) AbsenceExcuse.fromJson(e)],
  );

  @override
  Future<AbsenceExcuse> sendAbsenceExcuse(
    int studentId, {
    required String startsOn,
    String? endsOn,
    required String reason,
    String? uploadId,
  }) => _answer('sendAbsenceExcuse', () {
    excusesSent.add((
      student: studentId,
      startsOn: startsOn,
      endsOn: endsOn,
      reason: reason,
    ));
    final made = {
      ...absenceExcuseJson(id: 82),
      'starts_on': startsOn,
      'ends_on': endsOn ?? startsOn,
      'reason': reason,
    };
    absenceExcuses = [made, ...absenceExcuses];
    return AbsenceExcuse.fromJson(made);
  });

  @override
  Future<void> withdrawAbsenceExcuse(int excuseId) =>
      _answer('withdrawAbsenceExcuse', () {
        excusesWithdrawn.add(excuseId);
        absenceExcuses = [
          for (final e in absenceExcuses)
            e['id'] == excuseId ? {...e, 'status': 'cancelled'} : e,
        ];
      });

  @override
  Future<ChildPickup> getChildPickup(int studentId) =>
      _answer('getChildPickup', () => ChildPickup.fromJson(childPickup));

  @override
  Future<ChildPickup> saveChildPickup(
    int studentId,
    List<PickupPersonInput> people,
  ) => _answer('saveChildPickup', () {
    pickupSaved.add(people);
    childPickup = childPickupJson(
      people: [
        for (final p in people)
          {
            'name': p.name,
            'relation': p.relation,
            'phone': p.phone,
            'photo': null,
            'photo_id': p.photoId,
          },
      ],
    );
    return ChildPickup.fromJson(childPickup);
  });

  @override
  Future<ChildPickup> savePickupNote(
    int studentId, {
    String? date,
    required String name,
    String? relation,
    String? phone,
    String? note,
  }) => _answer('savePickupNote', () {
    pickupNotes.add((student: studentId, date: date, name: name));
    childPickup = {
      ...childPickup,
      'today': {
        'date': date ?? '2026-11-02',
        'name': name,
        'relation': relation,
        'phone': phone,
        'note': note,
        'written_by': 'Hassan Ali',
        'created_at': '2026-11-02T05:00:00Z',
      },
    };
    childPickup['notes'] = [childPickup['today']];
    return ChildPickup.fromJson(childPickup);
  });

  @override
  Future<ChildPickup> deletePickupNote(int studentId, {String? date}) =>
      _answer('deletePickupNote', () {
        childPickup = {...childPickup, 'today': null, 'notes': []};
        return ChildPickup.fromJson(childPickup);
      });

  // 113.6 Messages between teachers and families.

  Map<String, dynamic> schoolMessages = schoolMessagesJson();
  final openedWith = <int>[];
  String openedConversation = 'c0a8e0f2-0000-4000-8000-000000000003';
  final classMessagesSent =
      <({int classId, ClassAudience to, String clientId, String text})>[];

  @override
  Future<SchoolMessages> getSchoolMessages() => _answer(
    'getSchoolMessages',
    () => SchoolMessages.fromJson(schoolMessages),
  );

  @override
  Future<String> openSchoolConversation(int personId) =>
      _answer('openSchoolConversation', () {
        openedWith.add(personId);
        return openedConversation;
      });

  @override
  Future<({int sent, int notInApp})> messageClass(
    int classId, {
    required ClassAudience to,
    required String clientId,
    required String text,
  }) => _answer('messageClass', () {
    classMessagesSent.add((
      classId: classId,
      to: to,
      clientId: clientId,
      text: text,
    ));
    return (sent: 2, notInApp: 1);
  });

  // 113.10 The school bus.

  Map<String, dynamic> studentBus = studentBusJson();
  List<Map<String, dynamic>> busCrewRoutes = [busCrewRouteJson()];
  Map<String, dynamic> busRun = busRunJson();
  final busStarted = <({int route, BusTrip trip})>[];
  final busPositions = <({int run, double lat, double lng})>[];
  final busMarks = <({int run, int student, BusMarkStatus status})>[];

  @override
  Future<List<StudentBusTrip>> getStudentBus(int studentId) => _answer(
    'getStudentBus',
    () => listOf(studentBus, 'items', StudentBusTrip.fromJson),
  );

  @override
  Future<List<BusCrewRoute>> listBusCrewRoutes() => _answer(
    'listBusCrewRoutes',
    () => [for (final r in busCrewRoutes) BusCrewRoute.fromJson(r)],
  );

  @override
  Future<BusRun> startBusRun(int routeId, BusTrip trip) =>
      _answer('startBusRun', () {
        busStarted.add((route: routeId, trip: trip));
        return BusRun.fromJson(busRun);
      });

  @override
  Future<BusRun> getBusRun(int runId) =>
      _answer('getBusRun', () => BusRun.fromJson(busRun));

  @override
  Future<void> sendBusLocation(
    int runId,
    double lat,
    double lng, {
    double? accuracy,
  }) => _answer('sendBusLocation', () {
    busPositions.add((run: runId, lat: lat, lng: lng));
  });

  @override
  Future<BusRider> markBusRider(
    int runId,
    int studentId,
    BusMarkStatus status,
  ) => _answer('markBusRider', () {
    busMarks.add((run: runId, student: studentId, status: status));
    busRun = busRunJson(omar: status.name);
    return BusRider.fromJson(busRiderJson(status: status.name));
  });

  @override
  Future<BusRun> endBusRun(int runId) => _answer('endBusRun', () {
    busRun = busRunJson(status: 'done');
    return BusRun.fromJson(busRun);
  });

  // 113.11 The library.

  Map<String, dynamic> libraryBooks = libraryBookPageJson();
  Map<String, dynamic> libraryBook = libraryBookDetailJson();
  Map<String, dynamic> libraryLoans = libraryLoansJson();
  final libraryQueries = <({String? query, String? category})>[];
  final holdsPlaced = <({int book, int? person})>[];
  final holdsCancelled = <int>[];

  @override
  Future<LibraryBookPage> listLibraryBooks({
    String? query,
    String? category,
    int page = 1,
  }) => _answer('listLibraryBooks', () {
    libraryQueries.add((query: query, category: category));
    return LibraryBookPage.fromJson(libraryBooks);
  });

  @override
  Future<LibraryBookDetail> getLibraryBook(int bookId) =>
      _answer('getLibraryBook', () => LibraryBookDetail.fromJson(libraryBook));

  @override
  Future<LibraryHold> holdLibraryBook(int bookId, {int? personId}) =>
      _answer('holdLibraryBook', () {
        holdsPlaced.add((book: bookId, person: personId));
        libraryBook = libraryBookDetailJson(holds: [libraryHoldJson()]);
        return LibraryHold.fromJson(libraryHoldJson());
      });

  @override
  Future<void> cancelLibraryHold(int holdId) =>
      _answer('cancelLibraryHold', () {
        holdsCancelled.add(holdId);
      });

  @override
  Future<LibraryLoans> listLibraryLoans({int? personId}) =>
      _answer('listLibraryLoans', () => LibraryLoans.fromJson(libraryLoans));

  // 113.8 The calendar, the exams' timetable and behaviour.

  Map<String, dynamic> schoolCalendar = schoolCalendarJson();
  Map<String, dynamic> examLists = examListsJson();
  Map<String, dynamic> studentBehaviour = studentBehaviourJson();
  Map<String, dynamic> classBehaviour = classBehaviourJson();
  List<Map<String, dynamic>> behaviourCategories = behaviourCategoriesJson();

  /// The calendars asked for: from, to and the student.
  final calendarQueries = <({String from, String to, int? studentId})>[];

  /// Merits and notes written: the student, the category and the note.
  final behaviourWritten = <({int studentId, int categoryId, String? note})>[];
  final behaviourDeleted = <int>[];

  @override
  Future<SchoolCalendar> getSchoolCalendar({
    required String from,
    required String to,
    int? studentId,
  }) => _answer('getSchoolCalendar', () {
    calendarQueries.add((from: from, to: to, studentId: studentId));
    return SchoolCalendar.fromJson(schoolCalendar);
  });

  @override
  Future<ExamLists> getStudentExams(int studentId) =>
      _answer('getStudentExams', () => ExamLists.fromJson(examLists));

  @override
  Future<StudentBehaviour> getStudentBehaviour(int studentId, {int page = 1}) =>
      _answer(
        'getStudentBehaviour',
        () => StudentBehaviour.fromJson(studentBehaviour),
      );

  @override
  Future<ExamLists> listClassroomExams({int? classId}) =>
      _answer('listClassroomExams', () => ExamLists.fromJson(examLists));

  @override
  Future<List<BehaviourCategory>> listBehaviourCategories() => _answer(
    'listBehaviourCategories',
    () => [for (final c in behaviourCategories) BehaviourCategory.fromJson(c)],
  );

  @override
  Future<ClassBehaviour> getClassBehaviour(int classId, {int? studentId}) =>
      _answer(
        'getClassBehaviour',
        () => ClassBehaviour.fromJson(classBehaviour),
      );

  @override
  Future<BehaviourNote> writeBehaviour({
    required int studentId,
    required int categoryId,
    String? note,
  }) => _answer('writeBehaviour', () {
    behaviourWritten.add((
      studentId: studentId,
      categoryId: categoryId,
      note: note,
    ));
    return BehaviourNote.fromJson(behaviourNoteJson(studentId: studentId));
  });

  @override
  Future<void> deleteBehaviour(int noteId) =>
      _answer('deleteBehaviour', () => behaviourDeleted.add(noteId));

  // 113.9 Universities

  Map<String, dynamic> universityStudent = universityStudentJson();
  Map<String, dynamic> uniRegistration = uniRegistrationJson();
  Map<String, dynamic> uniResults = uniResultsJson();
  Map<String, dynamic> uniPlan = uniPlanJson();
  Map<String, dynamic> lecturerHome = lecturerHomeJson();
  Map<String, dynamic> uniSection = uniSectionDetailJson();
  Map<String, dynamic> adviseeList = adviseeListJson();
  Map<String, dynamic> advisee = adviseeDetailJson();

  /// What was sent: the sections added and dropped, grades and attendance.
  final uniSent = <String, Object?>{};

  @override
  Future<UniversityStudent> getUniversityStudent(int studentId) => _answer(
    'getUniversityStudent',
    () => UniversityStudent.fromJson(universityStudent),
  );

  @override
  Future<UniRegistration> getUniRegistration(int studentId, {int? termId}) =>
      _answer(
        'getUniRegistration',
        () => UniRegistration.fromJson(uniRegistration),
      );

  @override
  Future<UniRegistration> addUniSection(
    int studentId,
    int sectionId, {
    int? termId,
  }) => _answer('addUniSection', () {
    uniSent['added'] = sectionId;
    return UniRegistration.fromJson(uniRegistration);
  });

  @override
  Future<UniRegistration> dropUniSection(
    int studentId,
    int sectionId, {
    int? termId,
  }) => _answer('dropUniSection', () {
    uniSent['dropped'] = sectionId;
    return UniRegistration.fromJson(uniRegistration);
  });

  @override
  Future<UniRegistration> submitUniRegistration(int studentId, {int? termId}) =>
      _answer(
        'submitUniRegistration',
        () =>
            UniRegistration.fromJson(uniRegistrationJson(status: 'submitted')),
      );

  @override
  Future<UniTimetable> getUniTimetable(int studentId, {int? termId}) => _answer(
    'getUniTimetable',
    () => UniTimetable.fromJson({
      'term': uniTermJson(),
      'days': [
        {
          'weekday': 1,
          'lectures': [
            {
              'section_id': 21,
              'course_code': 'CS201',
              'course_title': 'Data structures',
              'section_code': '01',
              'starts': '09:00',
              'ends': '10:30',
              'room': 'B2',
              'lecturer_name': 'Mona Adel',
              'status': 'enrolled',
            },
          ],
        },
      ],
    }),
  );

  @override
  Future<UniResults> getUniResults(int studentId) =>
      _answer('getUniResults', () => UniResults.fromJson(uniResults));

  @override
  Future<UniResults> getUniTranscript(int studentId) =>
      _answer('getUniTranscript', () => UniResults.fromJson(uniResults));

  @override
  Future<UniStudyPlan> getUniStudyPlan(int studentId) =>
      _answer('getUniStudyPlan', () => UniStudyPlan.fromJson(uniPlan));

  @override
  Future<LecturerHome> getLecturerHome({int? termId}) =>
      _answer('getLecturerHome', () => LecturerHome.fromJson(lecturerHome));

  @override
  Future<UniSectionDetail> getLecturerSection(int sectionId) => _answer(
    'getLecturerSection',
    () => UniSectionDetail.fromJson(uniSection),
  );

  @override
  Future<UniSectionAttendance> getSectionAttendance(
    int sectionId, {
    String? date,
  }) => _answer(
    'getSectionAttendance',
    () => UniSectionAttendance.fromJson(uniSectionAttendanceJson()),
  );

  @override
  Future<UniSectionAttendance> saveSectionAttendance(
    int sectionId,
    String date,
    List<({int studentId, AttendanceStatus status})> items,
  ) => _answer('saveSectionAttendance', () {
    uniSent['attendance'] = {for (final i in items) i.studentId: i.status.name};
    return UniSectionAttendance.fromJson(uniSectionAttendanceJson());
  });

  @override
  Future<UniSectionDetail> saveSectionGrades(
    int sectionId,
    List<({int studentId, String? grade, double? mark})> items,
  ) => _answer('saveSectionGrades', () {
    uniSent['grades'] = {for (final i in items) i.studentId: (i.grade, i.mark)};
    return UniSectionDetail.fromJson(uniSection);
  });

  @override
  Future<UniSectionDetail> publishSectionResults(int sectionId) => _answer(
    'publishSectionResults',
    () => UniSectionDetail.fromJson(
      uniSectionDetailJson(published: '2026-10-12T10:00:00Z'),
    ),
  );

  @override
  Future<AdviseeList> listAdvisees({int? termId}) =>
      _answer('listAdvisees', () => AdviseeList.fromJson(adviseeList));

  @override
  Future<AdviseeDetail> getAdvisee(int studentId, {int? termId}) =>
      _answer('getAdvisee', () => AdviseeDetail.fromJson(advisee));

  @override
  Future<AdviseeDetail> decideAdvisee(
    int studentId, {
    required bool approve,
    String? note,
    int? termId,
  }) => _answer('decideAdvisee', () {
    uniSent['decision'] = (approve, note);
    return AdviseeDetail.fromJson(
      adviseeDetailJson(status: approve ? 'approved' : 'returned'),
    );
  });
}
