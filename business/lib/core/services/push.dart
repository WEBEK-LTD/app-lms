import 'dart:async';

import 'package:firebase_core/firebase_core.dart';
import 'package:firebase_messaging/firebase_messaging.dart';
import 'package:flutter/foundation.dart';

import '../config.dart';
import '../routing/paths.dart';

/// 59 Pushes to the owner's phone from Yallapp Business's own Firebase
/// project. Off (every method a no-op) in builds without Firebase options.
abstract class PushService {
  bool get available;
  Future<void> init();

  /// Asks for permission (iOS, Android 13+) and returns the token.
  Future<String?> token();
  Stream<String> get tokenRefreshes;

  /// The `data` of a push tapped while the app was in the background.
  Stream<Map<String, dynamic>> get opened;

  /// A push that arrived while the app is open.
  Stream<RemoteNotice> get foreground;

  /// The push that launched the app, if any.
  Future<Map<String, dynamic>?> initial();
}

class RemoteNotice {
  const RemoteNotice({
    required this.title,
    required this.body,
    required this.data,
  });

  final String title;
  final String body;
  final Map<String, dynamic> data;
}

/// Where a tapped push goes: the app it is about, and the screen.
class PushTarget {
  const PushTarget({
    required this.location,
    this.appId,
    this.kind,
    this.businessId,
    this.businessName,
  });

  final String? appId;
  final String location;
  final String? kind;

  /// 64 The business it is about: the app switches to it when it isn't the
  /// phone's.
  final String? businessId;
  final String? businessName;
}

/// Reads a push's data (`type: owner`, `kind`, `app_id` and the item's ID).
PushTarget pushTarget(Map<String, dynamic> data) {
  String? value(String key) {
    final v = '${data[key] ?? ''}'.trim();
    return v.isEmpty ? null : v;
  }

  int? id(String key) => int.tryParse(value(key) ?? '');
  final appId = value('app_id');
  final kind = value('kind');
  final order = id('order_id');
  final appointment = value('appointment_id');
  final inquiry = id('inquiry_id');
  // 63 A course question opens itself; a review, the Inbox's reviews.
  final question = id('question_id');
  final review = value('review_id');
  // 212 A store's product review: the Inbox's product reviews.
  final productReview = value('product_review_id');
  // 77 A chat message opens its conversation.
  final conversation = value('conversation_id');
  // 125 Studio apps: a food order, a shipment, a ride, a complaint, a
  // school's excuse, report or leave request.
  final foodOrder = value('food_order_id');
  final shipment = value('shipment_id');
  final ride = value('ride_id');
  final complaint = value('complaint_id');
  final marketOrder = value('market_order_id');
  // 310 A real estate office's client.
  final realtyClient = value('lead_id');
  final excuse = value('school_excuse_id');
  final report = value('school_report_id');
  final leave = value('leave_id');
  // 210 A custom-order request (kind new_order) opens itself.
  final storeRequest = value('store_request_id');
  // 272 A website's WooCommerce order (kind new_site_order).
  final siteOrder = id('site_order_id');
  // 315 An entry of what the app holds (a test drive, a trip) opens itself.
  final contentKind = value('content_kind');
  final contentId = value('content_id');
  // 315 The contract with Yallapp, whose week ends.
  final location = value('open') == 'contract'
      ? Paths.contract
      : contentKind != null && contentId != null
      ? Paths.contentItem(
          contentKind,
          contentId,
          parent: value('content_parent'),
        )
      : foodOrder != null
      ? Paths.foodOrder(foodOrder)
      : shipment != null
      ? Paths.shipment(shipment)
      : ride != null
      ? Paths.ride(ride)
      : complaint != null
      ? Paths.complaint(complaint)
      : marketOrder != null
      ? Paths.marketOrder(marketOrder)
      : realtyClient != null
      ? Paths.realtyClient(realtyClient)
      : excuse != null
      ? Paths.schoolReview('excuses', excuse)
      : report != null
      ? Paths.schoolReview('reports', report)
      : leave != null
      ? Paths.schoolReview('leave', leave)
      : storeRequest != null
      ? Paths.request(storeRequest)
      : siteOrder != null
      ? Paths.siteOrder(siteOrder)
      : order != null
      ? Paths.order(order)
      : appointment != null
      ? Paths.appointments
      : inquiry != null
      ? Paths.inquiry(inquiry)
      : question != null
      ? Paths.question(question)
      : productReview != null
      ? Paths.inboxTab('product_reviews')
      : review != null
      ? Paths.inboxTab('reviews')
      : conversation != null
      ? Paths.chatConversation(conversation)
      : value('build_id') != null
      ? Paths.builds
      : value('donation_id') != null
      ? Paths.donations
      : value('update_key') != null
      ? Paths.updates
      : switch (kind) {
          'new_order' || 'new_site_order' => Paths.orders,
          'new_booking' => Paths.appointments,
          'new_message' || 'new_review' => Paths.inbox,
          'new_chat_message' => Paths.chat,
          'build_finished' => Paths.builds,
          'yallapp_updates' || 'account_notices' => Paths.updates,
          'payment_received' => Paths.updates,
          // 125
          'new_food_order' => Paths.foodOrders,
          'shipment_waiting' => Paths.shipments,
          'new_complaint' => Paths.marketTab('complaints'),
          // 207
          'new_market_order' => Paths.marketTab('orders'),
          'prime_alert' => switch (value('alert')) {
            'order_waiting' => Paths.foodOrders,
            'shipment_unassigned' => Paths.shipments,
            'ride_no_driver' => Paths.rides,
            'message_unanswered' => Paths.chat,
            // 132 A product running low opens the product insights.
            'low_stock' => Paths.primeProducts,
            _ => Paths.today,
          },
          'morning_brief' => Paths.today,
          // 214 The end-of-day summary opens its day.
          'daily_summary' => Paths.daySummary(value('date')),
          _ => Paths.today,
        };
  // 214 Accept on a new order's notification: the order opens on its accept.
  final accept =
      value('yb_action') == 'accept' &&
      (location == (foodOrder == null ? null : Paths.foodOrder(foodOrder)) ||
          location == (order == null ? null : Paths.order(order)));
  return PushTarget(
    location: accept ? '$location?accept=1' : location,
    appId: appId,
    kind: kind,
    businessId: value('business_id'),
    businessName: value('business_name'),
  );
}

/// 301 Where a push to Yallapp's own team goes (`type: staff`).
String teamPushLocation(Map<String, dynamic> data) {
  String? value(String key) {
    final v = '${data[key] ?? ''}'.trim();
    return v.isEmpty ? null : v;
  }

  if (value('thread_id') case final id?) return TeamPaths.thread(id);
  if (value('mailbox_id') != null) return TeamPaths.mail;
  if (value('client_id') case final id?) return TeamPaths.client(id);
  if (value('build_id') != null) return TeamPaths.builds('failed');
  if (value('app_id') case final id?) return TeamPaths.publishingApp(id);
  if (value('alert_id') != null) return TeamPaths.alerts;
  if (value('call_id') != null) return TeamPaths.calls;
  return value('kind') == 'new_client' ? TeamPaths.clients : TeamPaths.home;
}

class NoPushService implements PushService {
  const NoPushService();

  @override
  bool get available => false;
  @override
  Future<void> init() async {}
  @override
  Future<String?> token() async => null;
  @override
  Stream<String> get tokenRefreshes => const Stream.empty();
  @override
  Stream<Map<String, dynamic>> get opened => const Stream.empty();
  @override
  Stream<RemoteNotice> get foreground => const Stream.empty();
  @override
  Future<Map<String, dynamic>?> initial() async => null;
}

class FirebasePushService implements PushService {
  FirebasePushService(this._config);

  final FirebaseConfig _config;
  bool _ready = false;

  @override
  bool get available => _ready;

  @override
  Future<void> init() async {
    try {
      await Firebase.initializeApp(
        options: FirebaseOptions(
          apiKey: _config.apiKey,
          appId: _config.appId,
          messagingSenderId: _config.senderId,
          projectId: _config.projectId,
          iosBundleId: 'tr.com.yallapp.business',
        ),
      );
      await FirebaseMessaging.instance
          .setForegroundNotificationPresentationOptions(
            alert: false,
            badge: true,
            sound: false,
          );
      _ready = true;
    } on Object catch (e) {
      debugPrint('Push is off: $e');
    }
  }

  @override
  Future<String?> token() async {
    if (!_ready) return null;
    try {
      final settings = await FirebaseMessaging.instance.requestPermission();
      if (settings.authorizationStatus == AuthorizationStatus.denied) {
        return null;
      }
      return await FirebaseMessaging.instance.getToken();
    } on Object {
      return null;
    }
  }

  @override
  Stream<String> get tokenRefreshes =>
      _ready ? FirebaseMessaging.instance.onTokenRefresh : const Stream.empty();

  @override
  Stream<Map<String, dynamic>> get opened => _ready
      ? FirebaseMessaging.onMessageOpenedApp.map((m) => m.data)
      : const Stream.empty();

  @override
  Stream<RemoteNotice> get foreground => _ready
      ? FirebaseMessaging.onMessage.map(
          (m) => RemoteNotice(
            // 207 Android's ringing pushes are data only, with their words
            // in the data.
            title: m.notification?.title ?? '${m.data['yb_title'] ?? ''}',
            body: m.notification?.body ?? '${m.data['yb_body'] ?? ''}',
            data: m.data,
          ),
        )
      : const Stream.empty();

  @override
  Future<Map<String, dynamic>?> initial() async {
    if (!_ready) return null;
    try {
      return (await FirebaseMessaging.instance.getInitialMessage())?.data;
    } on Object {
      return null;
    }
  }
}
