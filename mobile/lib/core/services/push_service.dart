import 'dart:async';
import 'dart:convert';

import 'package:firebase_core/firebase_core.dart';
import 'package:firebase_messaging/firebase_messaging.dart';
import 'package:flutter/foundation.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../modules/car_showroom/showroom_paths.dart';
import '../../modules/home_services/hs_paths.dart';
import '../../modules/realty/realty_paths.dart';
import '../../modules/travel/travel_paths.dart';
import '../api/models/models.dart';
import '../config/build_config.dart';
import '../routing/paths.dart';
import '../web/url_policy.dart';

/// Push notifications through Firebase Cloud Messaging, or (36) Huawei Push
/// Kit on Huawei phones without Google Play services.
///
/// Active only when the build config listed the client's Firebase files
/// (`tool/apply_config.dart` turns them into [FirebaseOptionsData]), or for
/// Huawei its agconnect-services.json. Otherwise every method is a no-op.
abstract class PushService {
  bool get isAvailable;

  /// Where the tokens are from; sent with them to the site.
  PushProvider get provider;

  /// Initialises Firebase. Safe to call when push is off.
  Future<void> init();

  /// Asks for permission (iOS, Android 13+) and returns the FCM token.
  Future<String?> token();

  /// New tokens after rotation.
  Stream<String> get tokenRefreshes;

  /// The `data` of notifications the student taps while the app runs in
  /// the background.
  Stream<Map<String, dynamic>> get openedMessages;

  /// The `data` of the notification that launched the app, if any.
  Future<Map<String, dynamic>?> initialMessage();

  /// 132.160 The `data` of notifications that arrive while the app is open
  /// (in the front), shown or not: an order's update refreshes the order.
  Stream<Map<String, dynamic>> get receivedMessages;
}

/// Where tapping a notification goes, from its `data`:
/// - `new_lesson` opens the lesson;
/// - `enrolled`, or `announcement` with a course, opens the course;
/// - `article` (breaking news, 23) opens the article;
/// - 26 one with an `order_id` (a restaurant's order moved on) opens the order;
/// - `event` (a change to an event the user holds tickets to, 28) opens it;
/// - `campaign_update` (29) opens the campaign;
/// - `chat` (77) opens the conversation;
/// - 104 `shipment_update` opens the shipment, `courier_job` the courier's job;
/// - 105.1 `food_order_update` opens the food order, `restaurant_order` the
///   restaurant's order;
/// - 115.22 a marketplace's: `market_order_update` the customer's order,
///   `vendor_order` the order in the vendor's screens, `complaint_update`
///   the customer's complaint, `club_renewal` the club;
/// - 105.2 `ride_update` opens the ride, `ride_offer` the driver's screen;
/// - 105.3 `new_course` opens the course, `teacher_course` the teacher's
///   course, `teacher_question` the question;
/// - 105.4 a school's: `school_absence` the student's attendance,
///   `school_homework` their homework, `school_grade` their grades,
///   `school_fee` their fees, `school_announcement` the school's news;
/// - 113.5 `school_report` the teacher's report, `school_report_shared` the
///   child's reports the school shared with their parents;
///   113.2 `school_checkin` the child's attendance; 113.3 `school_staff` the
///   staff's news, `school_leave` the person's leave requests;
///   113.10 `school_bus` the child's bus, 113.11 `school_library` the
///   library's loans;
///   113.8 `school_exam` their exams, `school_behaviour` their behaviour;
///   113.4 `school_slip` the parent's permission slips, `school_excuse` the
///   child's absence excuses;
///   113.9 a university's: `uni_registration` and `uni_seat` the student's
///   registration, `uni_results` their results, `uni_advisee` the advisee
///   in the Classroom tab;
/// - 126 a travel app's: `travel_update` the trip, `travel_alert` the price
///   alerts;
/// - 260 a car showroom's `showroom_update`: the rental, test drive, car
///   offered or inquiry it is about;
/// - 289.16 `group_update` the customer's groups; a complete group's
///   (`group_event` `ordered`) opens its order's payment there;
/// - 85.3 the app's own: an appointment, the classes, an event, the
///   memberships, the cart or My courses;
/// - anything else opens Home.
String pushTargetLocation(Map<String, dynamic> data) {
  int? id(String key) => int.tryParse('${data[key] ?? ''}'.trim());
  final type = data['type'];
  final course = id('course_id');
  final order = id('order_id');
  if (order != null) return Paths.order(order);
  switch (type) {
    case 'new_lesson':
      final lesson = id('lesson_id');
      if (lesson != null) return Paths.lesson(lesson);
      if (course != null) return Paths.course(course);
    case 'qna_answer':
      final question = id('question_id');
      if (question != null) return Paths.question(question);
      if (course != null) return Paths.course(course);
    case 'enrolled':
    case 'announcement':
      if (course != null) return Paths.course(course);
      // 180.4 The office's reply to a home's message (real estate) and an
      // appointment the business moved: sent as announcements with their own.
      final inquiry = id('inquiry_id');
      if (inquiry != null) return Paths.conversation(inquiry);
      final appointment = id('appointment_id');
      if (appointment != null) return Paths.appointment(appointment);
    case 'article':
      final article = '${data['article_id'] ?? ''}'.trim();
      if (article.isNotEmpty) return Paths.article(article);
    case 'event':
      final event = id('event_id');
      if (event != null) return Paths.event(event);
    case 'campaign_update':
      final campaign = id('campaign_id');
      if (campaign != null) return Paths.campaign(campaign);
    case 'shipment_update':
      final shipment = id('shipment_id');
      return shipment != null ? Paths.shipment(shipment) : Paths.shipments;
    case 'courier_job':
      final job = id('shipment_id');
      return job != null ? Paths.courierJob(job) : Paths.courier;
    case 'food_order_update':
      final food = id('food_order_id');
      return food != null ? Paths.foodOrder(food) : Paths.foodOrders;
    case 'restaurant_order':
      final food = id('food_order_id');
      return food != null ? Paths.restaurantOrder(food) : Paths.restaurantDesk;
    // 115.22 A marketplace's order, a vendor's new order, a complaint, the club.
    case 'market_order_update':
      final market = id('market_order_id');
      return market != null ? Paths.marketOrder(market) : Paths.marketOrders;
    case 'vendor_order':
      final market = id('market_order_id');
      return market != null ? Paths.vendorOrder(market) : Paths.vendorDesk;
    case 'complaint_update':
      final complaint = id('complaint_id');
      return complaint != null
          ? Paths.marketComplaint(complaint)
          : Paths.marketOrders;
    case 'club_renewal':
      return Paths.marketClub;
    case 'ride_update':
      final ride = id('ride_id');
      return ride != null ? Paths.rideFollow(ride) : Paths.myRides;
    case 'ride_offer':
      return Paths.driver;
    case 'new_course':
      if (course != null) return Paths.course(course);
    case 'teacher_course':
      return course != null ? Paths.teacherCourse(course) : Paths.teacherDesk;
    case 'teacher_question':
      final question = id('question_id');
      return question != null ? Paths.question(question) : Paths.teacherDesk;
    case 'school_absence':
      return Paths.schoolPart('attendance', student: id('student_id'));
    case 'school_homework':
      return Paths.schoolPart('homework', student: id('student_id'));
    case 'school_grade':
      return Paths.schoolPart('grades', student: id('student_id'));
    case 'school_fee':
      return Paths.schoolPart('fees', student: id('student_id'));
    case 'school_announcement':
      return Paths.schoolPart('news', student: id('student_id'));
    // 113.5 The teacher's report the school answered; a report shared with a parent.
    case 'school_report':
      final report = id('report_id');
      return report != null
          ? Paths.classroomReport(report)
          : Paths.classroomReports;
    case 'school_report_shared':
      return Paths.schoolPart('reports', student: id('student_id'));
    // 113.2 A child checked in or out; 113.3 the staff's news, a leave answer.
    case 'school_checkin':
      return Paths.schoolPart('attendance', student: id('student_id'));
    case 'school_staff':
      return Paths.staffNews;
    case 'school_leave':
      return Paths.staffLeave;
    // 113.10 The child's bus; 113.11 the library's loans and holds.
    case 'school_bus':
      return Paths.schoolPart('bus', student: id('student_id'));
    case 'school_library':
      return Paths.schoolPart('library-loans');
    // 113.4 A permission slip to sign; the school's answer to an excuse.
    case 'school_slip':
      return Paths.parentSlips;
    case 'school_excuse':
      final student = id('student_id');
      return student != null
          ? Paths.parentPart('excuses', student: student)
          : Paths.parent;
    // 113.9 A university's student (and parents) and advisors.
    case 'uni_registration':
    case 'uni_seat':
      return Paths.schoolPart('uni-registration', student: id('student_id'));
    case 'uni_results':
      return Paths.schoolPart('uni-results', student: id('student_id'));
    case 'uni_advisee':
      final advisee = id('student_id');
      return advisee != null
          ? Paths.classroomAdvisee(advisee)
          : Paths.classroomAdvisees;
    // 113.8
    case 'school_exam':
      return Paths.schoolPart('exams', student: id('student_id'));
    case 'school_behaviour':
      return Paths.schoolPart('behaviour', student: id('student_id'));
    // 126 A trip changed (its flight too); a watched price went down.
    case 'travel_update':
      final booking = id('booking_id');
      return booking != null ? TravelPaths.trip(booking) : TravelPaths.trips;
    case 'travel_alert':
      return TravelPaths.alerts;
    // 260 A showroom's rental, test drive, car offered or inquiry changed.
    case 'showroom_update':
      if (id('rental_id') case final rental?) {
        return ShowroomPaths.rental(rental);
      }
      if (id('test_drive_id') case final drive?) {
        return ShowroomPaths.testDriveBooked(drive);
      }
      if (id('sell_request_id') case final request?) {
        return ShowroomPaths.sellRequest(request);
      }
      if (id('inquiry_id') case final inquiry?) {
        return ShowroomPaths.inquiry(inquiry);
      }
      return ShowroomPaths.mine;
    // 310 A visit confirmed or cancelled, a contract to read, an instalment.
    case 'realty_update':
      final contract = id('contract_id');
      return contract != null
          ? RealtyPaths.contract(contract)
          : RealtyPaths.mine;
    // 331 A price, a professional on the way, a message about the job.
    case 'home_service_update':
      final order = id('service_request_id');
      if (order == null) return HsPaths.orders;
      return data['service_about'] == 'message'
          ? HsPaths.messages(order)
          : HsPaths.order(order);
    // 331 The professional's side of it.
    case 'home_service_job':
      final order = id('service_request_id');
      if (order == null) return HsPaths.work;
      return data['service_about'] == 'message'
          ? HsPaths.messages(order)
          : HsPaths.job(order);
    case 'chat':
      final conversation = '${data['conversation_id'] ?? ''}'.trim();
      if (conversation.isNotEmpty) return Paths.chatConversation(conversation);
      return Paths.chat;
    // 85.3 Sent by the app on its own.
    case 'appointment_confirmed':
    case 'appointment_reminder':
      final appointment = id('appointment_id');
      return appointment != null
          ? Paths.appointment(appointment)
          : Paths.appointments;
    case 'class_soon':
      return Paths.classes;
    case 'event_soon':
      final event = id('event_id');
      return event != null ? Paths.event(event) : Paths.tickets;
    case 'membership_ending':
      return Paths.memberships;
    case 'cart_left':
      return Paths.cart;
    // 212 A product the customer waited for is back in stock.
    case 'back_in_stock':
      final product = id('product_id');
      return product != null ? Paths.product(product) : Paths.shop;
    // 289.17 A live the customer asked to be reminded of started, or was
    // cancelled (its screen says so, with its products).
    case 'live_started':
    case 'live_cancelled':
      final live = id('live_id');
      return live != null ? Paths.shopLive(live) : Paths.shop;
    case 'study_reminder':
      return Paths.myCourses;
    // 112.5 A live class soon, an assignment graded or sent back.
    case 'live_class_soon':
      final live = id('live_id');
      return live != null ? Paths.liveSession(live) : Paths.liveClasses;
    case 'assignment_graded':
      final assignment = id('assignment_id');
      final course = id('course_id');
      return assignment != null
          ? Paths.assignment(assignment)
          : course != null
          ? Paths.course(course)
          : Paths.myCourses;
    // 289.16 A group the customer joined: its order to pay once complete.
    case 'group_update':
      final group = id('group_id');
      return group != null && data['group_event'] == 'ordered'
          ? Paths.myGroupsPay(group)
          : Paths.myGroups;
  }
  // 46 A link (`<base>/<kind>/<id>`): its path, which the router maps with
  // the same table as a link opened from outside the app.
  final link = Uri.tryParse('${data['link'] ?? ''}'.trim());
  if (link != null &&
      link.scheme == 'https' &&
      link.pathSegments.contains('a')) {
    return link.path;
  }
  return Paths.home;
}

/// 85.2 A campaign's web address (an `https` link that isn't one of the
/// app's own `<base>/<kind>/<id>` links): opened in the browser. Null otherwise.
///
/// 242 A notification's link is one the owner typed (Dashboard ›
/// Notifications, or a campaign): checked by [isAllowedUrl] as owner-set, so
/// only an https address is followed.
String? pushOutsideLink(Map<String, dynamic> data, [UrlContext? ctx]) {
  final link = Uri.tryParse('${data['link'] ?? ''}'.trim());
  if (link == null || link.scheme != 'https' || link.host.isEmpty) return null;
  if (link.pathSegments.contains('a')) return null;
  if (ctx != null && !isAllowedUrl(link, ctx.copyWith(ownerSet: true))) {
    return null;
  }
  return link.toString();
}

/// 136.21 A push service that can give the iPhone's APNs device token, for
/// apps whose server sends iPhone pushes straight to Apple
/// (`Config.features.apns`): the token goes to `PUT /me/push-token` with
/// `provider: apns` instead of the Firebase one.
abstract interface class ApnsTokenSource {
  /// Whether this service runs on an iPhone and can give the APNs token.
  bool get hasApnsToken;

  /// Asks for permission and returns the APNs device token (hex), or null
  /// (permission denied, or iOS hasn't registered with APNs yet).
  Future<String?> apnsToken();
}

/// 136.21 The APNs token as Apple's servers take it: hex, lower case.
/// Null when it isn't one. Pure.
String? apnsTokenOrNull(String? token) {
  final value = token?.trim().toLowerCase() ?? '';
  return RegExp(r'^[0-9a-f]{64,200}$').hasMatch(value) ? value : null;
}

class NoopPushService implements PushService {
  const NoopPushService();

  @override
  bool get isAvailable => false;

  @override
  PushProvider get provider => PushProvider.fcm;

  @override
  Future<void> init() async {}

  @override
  Future<String?> token() async => null;

  @override
  Stream<String> get tokenRefreshes => const Stream.empty();

  @override
  Stream<Map<String, dynamic>> get openedMessages => const Stream.empty();

  @override
  Future<Map<String, dynamic>?> initialMessage() async => null;

  @override
  Stream<Map<String, dynamic>> get receivedMessages => const Stream.empty();
}

class FirebasePushService implements PushService, ApnsTokenSource {
  FirebasePushService(this._options, {this.apple = false});

  final FirebaseOptionsData _options;

  /// 136.21 Running on an iPhone: the APNs device token can be read too.
  final bool apple;
  bool _ready = false;

  @override
  bool get hasApnsToken => _ready && apple;

  @override
  bool get isAvailable => _ready;

  @override
  PushProvider get provider => PushProvider.fcm;

  @override
  Future<void> init() async {
    try {
      await Firebase.initializeApp(
        options: FirebaseOptions(
          apiKey: _options.apiKey,
          appId: _options.appId,
          messagingSenderId: _options.messagingSenderId,
          projectId: _options.projectId,
          storageBucket: _options.storageBucket,
          iosBundleId: _options.iosBundleId,
        ),
      );
      _ready = true;
    } on Object catch (e) {
      debugPrint('Push notifications are off: $e');
      _ready = false;
    }
  }

  @override
  Future<String?> token() async {
    if (!_ready) return null;
    try {
      final messaging = FirebaseMessaging.instance;
      final settings = await messaging.requestPermission();
      if (settings.authorizationStatus == AuthorizationStatus.denied) {
        return null;
      }
      return await messaging.getToken();
    } on Object {
      return null;
    }
  }

  @override
  Future<String?> apnsToken() async {
    if (!hasApnsToken) return null;
    try {
      final messaging = FirebaseMessaging.instance;
      final settings = await messaging.requestPermission();
      if (settings.authorizationStatus == AuthorizationStatus.denied) {
        return null;
      }
      // iOS registers with APNs once notifications are allowed; the token
      // can take a moment to arrive the first time.
      for (var attempt = 0; attempt < 5; attempt++) {
        final token = apnsTokenOrNull(await messaging.getAPNSToken());
        if (token != null) return token;
        await Future<void>.delayed(const Duration(seconds: 1));
      }
      return null;
    } on Object {
      return null;
    }
  }

  @override
  Stream<String> get tokenRefreshes =>
      _ready ? FirebaseMessaging.instance.onTokenRefresh : const Stream.empty();

  @override
  Stream<Map<String, dynamic>> get openedMessages => _ready
      ? FirebaseMessaging.onMessageOpenedApp.map((m) => m.data)
      : const Stream.empty();

  @override
  Future<Map<String, dynamic>?> initialMessage() async {
    if (!_ready) return null;
    try {
      return (await FirebaseMessaging.instance.getInitialMessage())?.data;
    } on Object {
      return null;
    }
  }

  @override
  Stream<Map<String, dynamic>> get receivedMessages => _ready
      ? FirebaseMessaging.onMessage.map((m) => m.data)
      : const Stream.empty();
}

/// Picks the Firebase push service for this platform from the build config.
PushService createPushService(BuildConfigData build, DevicePlatform platform) {
  final options = platform == DevicePlatform.ios
      ? build.firebaseIos
      : build.firebaseAndroid;
  if (options == null) return const NoopPushService();
  return FirebasePushService(options, apple: platform == DevicePlatform.ios);
}

/// 36 Which push services an Android phone has.
typedef PushAvailability = ({bool googlePlay, bool huawei});

/// 36 Which service a device's push goes through, or null for none:
/// Firebase on iPhones and on Android phones with Google Play services, and
/// Huawei Push Kit on Android phones without them that have Huawei Mobile
/// Services, when the build includes Huawei push. Pure.
PushProvider? choosePushProvider({
  required DevicePlatform platform,
  required bool hasFirebase,
  required bool hasHuawei,
  required PushAvailability availability,
}) {
  if (platform == DevicePlatform.android &&
      hasHuawei &&
      !availability.googlePlay &&
      availability.huawei) {
    return PushProvider.hms;
  }
  return hasFirebase ? PushProvider.fcm : null;
}

/// 36 Picks the push service at start-up: Huawei Push Kit when
/// [choosePushProvider] says so, else Firebase as before.
Future<PushService> choosePushService(
  BuildConfigData build,
  DevicePlatform platform, {
  HmsPushBridge bridge = const HmsPushBridge(),
}) async {
  final appId = build.huaweiAppId;
  if (platform == DevicePlatform.android && appId != null) {
    final provider = choosePushProvider(
      platform: platform,
      hasFirebase: build.firebaseAndroid != null,
      hasHuawei: true,
      availability: await bridge.availability(),
    );
    if (provider == PushProvider.hms) return HmsPushService(bridge, appId);
  }
  return createPushService(build, platform);
}

/// 36 The app's own channel to Huawei's push SDK (android/hms_push), which
/// the Android build includes only with the client's agconnect-services.json.
/// Without it every call answers as if the phone had no Huawei services.
class HmsPushBridge {
  const HmsPushBridge({
    this.channel = const MethodChannel('yallapp/hms_push'),
    this.eventChannel = const EventChannel('yallapp/hms_push/events'),
  });

  final MethodChannel channel;
  final EventChannel eventChannel;

  /// Google Play services and Huawei Mobile Services on this phone. When the
  /// question can't be answered, Google Play is assumed (Firebase, as before).
  Future<PushAvailability> availability() async {
    try {
      final status = await channel.invokeMapMethod<String, Object?>(
        'availability',
      );
      return (
        googlePlay: status?['googlePlay'] != false,
        huawei: status?['huawei'] == true,
      );
    } on MissingPluginException {
      return (googlePlay: true, huawei: false);
    } on PlatformException {
      return (googlePlay: true, huawei: false);
    }
  }

  /// A Push Kit token for the app, or null (it may then come as an event).
  Future<String?> token(String appId) async {
    try {
      final token = await channel.invokeMethod<String>('token', {
        'appId': appId,
      });
      return token == null || token.isEmpty ? null : token;
    } on MissingPluginException {
      return null;
    } on PlatformException {
      return null;
    }
  }

  /// The data of the notification that opened the app, if any.
  Future<Map<String, dynamic>?> initialMessage() async {
    try {
      final data = await channel.invokeMapMethod<String, Object?>(
        'initialMessage',
      );
      final message = data == null ? null : messageData(data);
      // Only a notification of ours: the launch may carry other extras.
      return message != null && message.containsKey('type') ? message : null;
    } on MissingPluginException {
      return null;
    } on PlatformException {
      return null;
    }
  }

  /// New tokens (`{"type": "token", "token": …}`) and tapped notifications
  /// (`{"type": "opened", "data": {…}}`) while the app runs.
  Stream<Map<String, Object?>> get events => eventChannel
      .receiveBroadcastStream()
      .where((event) => event is Map)
      .map((event) => Map<String, Object?>.from(event as Map))
      .handleError((Object _) {});

  /// A notification's data with string values, as FCM gives them. Push Kit
  /// may send the data as one JSON string, under `data`. Pure.
  static Map<String, dynamic> messageData(Map<Object?, Object?> raw) {
    final data = <String, dynamic>{};
    for (final entry in raw.entries) {
      final key = '${entry.key}';
      if (key.startsWith('_') || key.startsWith('android.')) continue;
      final value = entry.value;
      if (key == 'data' && value is String && value.trim().startsWith('{')) {
        try {
          final decoded = jsonDecode(value);
          if (decoded is Map) {
            for (final inner in decoded.entries) {
              data['${inner.key}'] = '${inner.value}';
            }
            continue;
          }
        } on FormatException {
          // Not JSON: kept as it is below.
        }
      }
      data[key] = '$value';
    }
    return data;
  }
}

/// 36 Push through Huawei Push Kit, on Huawei phones without Google Play.
class HmsPushService implements PushService {
  HmsPushService(this._bridge, this._appId);

  final HmsPushBridge _bridge;
  final String _appId;
  bool _ready = false;

  @override
  bool get isAvailable => _ready;

  @override
  PushProvider get provider => PushProvider.hms;

  @override
  Future<void> init() async {
    _ready = (await _bridge.availability()).huawei;
  }

  @override
  Future<String?> token() async => _ready ? _bridge.token(_appId) : null;

  @override
  Stream<String> get tokenRefreshes => _ready
      ? _bridge.events
            .where((e) => e['type'] == 'token' && e['token'] is String)
            .map((e) => e['token']! as String)
      : const Stream.empty();

  @override
  Stream<Map<String, dynamic>> get openedMessages => _ready
      ? _bridge.events
            .where((e) => e['type'] == 'opened' && e['data'] is Map)
            .map((e) => HmsPushBridge.messageData(e['data']! as Map))
            .where((data) => data.containsKey('type'))
      : const Stream.empty();

  @override
  Future<Map<String, dynamic>?> initialMessage() async =>
      _ready ? _bridge.initialMessage() : null;

  /// 132.160 Push Kit's data messages while the app runs
  /// (`{"type": "received", "data": {…}}`), when the bridge sends them.
  @override
  Stream<Map<String, dynamic>> get receivedMessages => _ready
      ? _bridge.events
            .where((e) => e['type'] == 'received' && e['data'] is Map)
            .map((e) => HmsPushBridge.messageData(e['data']! as Map))
            .where((data) => data.containsKey('type'))
      : const Stream.empty();
}

/// Must be overridden with the instance created at start-up.
final pushServiceProvider = Provider<PushService>(
  (ref) => const NoopPushService(),
);
