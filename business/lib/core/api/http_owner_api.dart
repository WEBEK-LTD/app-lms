import 'dart:convert';
import 'dart:typed_data';

import 'package:dio/dio.dart';

import '../auth/token_manager.dart';
import '../widgets/digits.dart';
import 'api_exception.dart';
import 'content_models.dart';
import 'content_source.dart';
import 'contract_models.dart';
import 'json.dart';
import '../services/live_activity.dart';
import 'models.dart';
import 'owner_api.dart';
import 'realty_models.dart';
import 'shop_models.dart';
import 'staff_models.dart';

const _publicKey = 'yb.public';
const _retriedKey = 'yb.retried';

/// 59 The Owner API on yallapp.com.tr.
class HttpOwnerApi implements OwnerApi {
  HttpOwnerApi({
    required String baseUrl,
    required String Function() language,
    this.tokens,
    HttpClientAdapter? adapter,
    void Function(ApiException error)? onAccountBlocked,
  }) : _dio = Dio(
         BaseOptions(
           baseUrl: baseUrl,
           connectTimeout: const Duration(seconds: 15),
           receiveTimeout: const Duration(seconds: 30),
           sendTimeout: const Duration(seconds: 30),
           contentType: Headers.jsonContentType,
           responseType: ResponseType.json,
           headers: {Headers.acceptHeader: Headers.jsonContentType},
         ),
       ) {
    if (adapter != null) _dio.httpClientAdapter = adapter;
    _dio.interceptors.add(
      InterceptorsWrapper(
        onRequest: (options, handler) {
          options.headers['Accept-Language'] = language();
          handler.next(options);
        },
      ),
    );
    final manager = tokens;
    if (manager != null) {
      _dio.interceptors.add(_AuthInterceptor(_dio, manager));
    }
    if (onAccountBlocked != null) {
      _dio.interceptors.add(
        InterceptorsWrapper(
          onError: (error, handler) {
            final e = ApiException.fromDio(error);
            if (e.accountNotActive) onAccountBlocked(e);
            handler.next(error);
          },
        ),
      );
    }
  }

  final Dio _dio;

  /// Sends the person's token; null for a client that only signs in.
  final TokenManager? tokens;

  Options get _public => Options(extra: {_publicKey: true});

  Future<Json> _send(
    String method,
    String path, {
    Object? body,
    Map<String, dynamic>? query,
    bool public = false,
  }) => ask(method, path, body: body, query: query, public: public);

  /// 301 One request, its errors as `ApiException`; the team's side
  /// (staff_api.dart) asks with a client of its own.
  Future<Json> ask(
    String method,
    String path, {
    Object? body,
    Map<String, dynamic>? query,
    bool public = false,
  }) async {
    try {
      final response = await _dio.request<Object?>(
        path,
        data: body,
        queryParameters: query == null
            ? null
            : {
                for (final e in query.entries)
                  if (e.value != null) e.key: e.value,
              },
        options: (public ? _public : Options()).copyWith(method: method),
      );
      final data = response.data;
      if (data == null || data == '') return const {};
      if (data is Map) return asJson(data);
      throw const ApiException(code: 'invalid_response');
    } on DioException catch (e) {
      throw ApiException.fromDio(e);
    }
  }

  /// 306 A file; an error's own words are JSON all the same.
  Future<Uint8List> _bytes(String path, {Map<String, dynamic>? query}) async {
    try {
      final response = await _dio.get<List<int>>(
        path,
        queryParameters: query,
        options: Options(responseType: ResponseType.bytes),
      );
      return Uint8List.fromList(response.data ?? const []);
    } on DioException catch (e) {
      final data = e.response?.data;
      if (data is List<int>) {
        try {
          e.response!.data = jsonDecode(utf8.decode(data));
        } on FormatException {
          // Not ours (a proxy's page): the status says enough.
        }
      }
      throw ApiException.fromDio(e);
    }
  }

  Future<Json> _get(String path, {Map<String, dynamic>? query}) =>
      _send('GET', path, query: query);
  Future<Json> _post(String path, [Object? body]) =>
      _send('POST', path, body: body ?? const <String, dynamic>{});
  Future<Json> _put(String path, Object body) => _send('PUT', path, body: body);
  Future<Json> _patch(String path, Object body) =>
      _send('PATCH', path, body: body);
  Future<Json> _delete(String path) => _send('DELETE', path);

  String _app(String appId) => '/apps/${Uri.encodeComponent(appId)}';

  // Auth

  @override
  Future<SignInResult> signIn({
    required String email,
    required String password,
    required DeviceInfo device,
    String? otp,
  }) async => SignInResult.fromJson(
    await _send(
      'POST',
      '/auth/sign-in',
      public: true,
      body: {
        'email': email.trim(),
        'password': password,
        if (otp != null) 'otp': otp.trim(),
        'device': device.toJson(),
        // 301 This app knows the side of Yallapp's own team.
        'staff': true,
      },
    ),
  );

  @override
  Future<Session> refresh(String refreshToken) async => Session.fromJson(
    await _send(
      'POST',
      '/auth/refresh',
      public: true,
      body: {'refresh_token': refreshToken},
    ),
  );

  @override
  Future<void> signOut() => _post('/auth/sign-out');

  @override
  Future<void> signOutAll() => _post('/auth/sign-out-all');

  @override
  Future<String> passwordResetLink() async =>
      str(await _send('GET', '/auth/password-reset', public: true), 'url');

  @override
  Future<String> askPasswordReset(String email) async => str(
    await _send(
      'POST',
      '/auth/password-reset',
      body: {'email': email},
      public: true,
    ),
    'message',
  );

  // Account

  @override
  Future<Me> me() async => Me.fromJson(await _get('/me'));

  @override
  Future<Me> setLanguage(String? language) async =>
      Me.fromJson(await _put('/me/language', {'language': language}));

  // 60 Team members

  @override
  Future<Me> setBusiness(String businessId) async =>
      Me.fromJson(await _put('/me/business', {'business_id': businessId}));

  @override
  Future<Team> team() async => Team.fromJson(await _get('/team'));

  @override
  Future<TeamInvitation> inviteTeamMember({
    required String name,
    required String email,
    required TeamRole role,
    List<String> areas = const [],
    List<String>? appIds,
  }) async => TeamInvitation.fromJson(
    await _post('/team/invitations', {
      'name': name,
      'email': email,
      'role': role.name,
      'areas': areas,
      'app_ids': appIds,
    }),
  );

  @override
  Future<TeamInvitation> resendInvitation(String invitationId) async =>
      TeamInvitation.fromJson(
        await _post(
          '/team/invitations/${Uri.encodeComponent(invitationId)}/resend',
        ),
      );

  @override
  Future<void> cancelInvitation(String invitationId) =>
      _delete('/team/invitations/${Uri.encodeComponent(invitationId)}');

  @override
  Future<TeamMember> updateTeamMember(
    String userId, {
    required TeamRole role,
    List<String> areas = const [],
    List<String>? appIds,
  }) async => TeamMember.fromJson(
    await _patch('/team/members/${Uri.encodeComponent(userId)}', {
      'role': role.name,
      'areas': areas,
      'app_ids': appIds,
    }),
  );

  @override
  Future<void> removeTeamMember(String userId) =>
      _delete('/team/members/${Uri.encodeComponent(userId)}');

  @override
  Future<List<Device>> devices() async =>
      listOf(await _get('/me/devices'), 'items', Device.fromJson);

  @override
  Future<void> signOutDevice(String deviceId) =>
      _delete('/me/devices/${Uri.encodeComponent(deviceId)}');

  @override
  Future<void> setPushToken(String token, {String provider = 'fcm'}) =>
      _put('/me/push-token', {'token': token, 'provider': provider});

  @override
  Future<void> deletePushToken() => _delete('/me/push-token');

  @override
  Future<PushPreferences> pushPreferences() async =>
      PushPreferences.fromJson(await _get('/me/push-preferences'));

  @override
  Future<PushPreferences> setPushPreferences(
    PushPreferences preferences,
  ) async => PushPreferences.fromJson(
    await _put('/me/push-preferences', preferences.toJson()),
  );

  @override
  Future<void> setPushSounds(Map<String, dynamic> sounds) async {
    await _put('/me/push-sounds', sounds);
  }

  @override
  Future<AppSummary> app(String appId) async =>
      AppSummary.fromJson(await _get(_app(appId)));

  // Updates

  @override
  Future<UpdatesList> updates() async =>
      UpdatesList.fromJson(await _get('/updates'));

  @override
  Future<int> markUpdatesRead({
    List<String> keys = const [],
    bool all = false,
  }) async => integer(
    await _post('/updates/read', {
      if (keys.isNotEmpty) 'keys': keys.take(200).toList(),
      if (all) 'all': true,
    }),
    'unread',
  );

  // Today

  @override
  Future<Today> today(String appId) async =>
      Today.fromJson(await _get('${_app(appId)}/today'));

  // Orders

  @override
  Future<Paged<Order>> orders(
    String appId, {
    List<String> statuses = const [],
    int page = 1,
    int perPage = 20,
    String? query,
    bool website = false,
  }) async => Paged.fromJson(
    await _get(
      '${_app(appId)}/orders',
      query: {
        'status': statuses.isEmpty ? null : statuses.join(','),
        'q': _search(query),
        'page': page,
        'per_page': perPage,
        'include': website ? 'website' : null,
      },
    ),
    Order.fromJson,
  );

  /// 207 A search as typed, digits of an Arabic keyboard as Latin ones.
  static String? _search(String? query) {
    final q = latinDigits(query ?? '').trim();
    return q.isEmpty ? null : q;
  }

  @override
  Future<Order> order(String appId, int orderId) async =>
      Order.fromJson(await _get('${_app(appId)}/orders/$orderId'));

  @override
  Future<Order> siteOrder(String appId, int orderId) async =>
      Order.fromJson(await _get('${_app(appId)}/site-orders/$orderId'));

  @override
  Future<GiftCards> giftCards(String appId) async =>
      GiftCards.fromJson(await _get('${_app(appId)}/gift-cards'));

  @override
  Future<Uint8List> orderPdf(
    String appId,
    int orderId, {
    bool website = false,
    String? card,
  }) => _bytes(
    '${_app(appId)}/${website ? 'site-orders' : 'orders'}/$orderId/print',
    query: {
      if (card != null) ...{'part': 'card', 'design': card},
    },
  );

  @override
  Future<Order> changeSiteOrderStatus(
    String appId,
    int orderId,
    String status,
  ) async => Order.fromJson(
    await _post('${_app(appId)}/site-orders/$orderId/status', {
      'status': status,
    }),
  );

  @override
  Future<ShopPauseState> shopPause(String appId) async =>
      ShopPauseState.fromJson(await _get('${_app(appId)}/pause'));

  @override
  Future<ShopPauseState> pauseShop(
    String appId, {
    required int? minutes,
    String? reason,
    String? placeId,
  }) async => ShopPauseState.fromJson(
    await _put('${_app(appId)}/pause', {
      'minutes': minutes,
      'reason': ?reason,
      'place_id': placeId == null ? 'all' : (int.tryParse(placeId) ?? placeId),
    }),
  );

  @override
  Future<ShopPauseState> reopenShop(String appId, {String? placeId}) async =>
      ShopPauseState.fromJson(
        await _send(
          'DELETE',
          '${_app(appId)}/pause',
          query: {'place_id': placeId ?? 'all'},
        ),
      );

  @override
  Future<DaySummary> daySummary(String appId, {String? date}) async =>
      DaySummary.fromJson(
        await _get('${_app(appId)}/day-summary', query: {'date': ?date}),
      );

  @override
  Future<String?> widgetToken() async {
    final token = (await _post('/me/widget-token'))['token'];
    return token is String && token.isNotEmpty ? token : null;
  }

  @override
  Future<String?> watchToken() async {
    try {
      final token = (await _post('/me/watch-token'))['token'];
      return token is String && token.isNotEmpty ? token : null;
    } on ApiException {
      return null;
    }
  }

  @override
  Future<void> setLiveActivity(LiveTokens tokens) => _put('/me/live-activity', {
    'start_token': tokens.start,
    'orders': [for (final o in tokens.orders.take(20)) o.toJson()],
  });

  @override
  Future<Order> shipOrder(
    String appId,
    int orderId,
    ShipmentInput shipment,
  ) async => Order.fromJson(
    await _put('${_app(appId)}/orders/$orderId/shipment', shipment.toJson()),
  );

  @override
  Future<Order> changeOrderStatus(
    String appId,
    int orderId,
    String status, {
    bool? refund,
  }) async => Order.fromJson(
    await _post('${_app(appId)}/orders/$orderId/status', {
      'status': status,
      'refund': ?refund,
    }),
  );

  @override
  Future<RatedItem> replyRating(
    String appId,
    String source,
    String id,
    String text,
  ) async => RatedItem.fromJson(
    await _put('${_app(appId)}/ratings/$source/$id/reply', {'text': text}),
  );

  @override
  Future<RatedItem> deleteRatingReply(
    String appId,
    String source,
    String id,
  ) async => RatedItem.fromJson(
    await _delete('${_app(appId)}/ratings/$source/$id/reply'),
  );

  @override
  Future<Order> markRefunded(String appId, int orderId) async =>
      Order.fromJson(await _post('${_app(appId)}/orders/$orderId/refund-done'));

  @override
  Future<Order> setOrderStage(
    String appId,
    int orderId,
    StageRequest request,
  ) async => Order.fromJson(
    await _post('${_app(appId)}/orders/$orderId/stage', request.toJson()),
  );

  @override
  Future<DeliveryDay> stageSlots(String appId, {String? date}) async =>
      DeliveryDay.fromJson(
        await _get('${_app(appId)}/delivery-slots', query: {'date': ?date}),
      );

  @override
  Future<RefundResult> refundOrder(
    String appId,
    int orderId,
    RefundRequest request,
  ) async => RefundResult.fromJson(
    await _post('${_app(appId)}/orders/$orderId/refunds', request.toJson()),
  );

  // Appointments

  @override
  Future<AppointmentsPage> appointments(
    String appId, {
    String scope = 'upcoming',
    List<String> statuses = const [],
    int page = 1,
  }) async => AppointmentsPage.fromJson(
    await _get(
      '${_app(appId)}/appointments',
      query: {
        'scope': scope,
        'status': statuses.isEmpty ? null : statuses.join(','),
        'page': page,
      },
    ),
  );

  @override
  Future<Appointment> changeAppointmentStatus(
    String appId,
    int appointmentId,
    String status,
  ) async => Appointment.fromJson(
    await _post('${_app(appId)}/appointments/$appointmentId/status', {
      'status': status,
    }),
  );

  @override
  Future<RescheduleTimes> rescheduleTimes(
    String appId,
    int appointmentId, {
    String? from,
    int days = 7,
    int? staffId,
  }) async => RescheduleTimes.fromJson(
    await _get(
      '${_app(appId)}/appointments/$appointmentId/times',
      query: {'from': ?from, 'days': '$days', 'staff_id': ?staffId?.toString()},
    ),
  );

  @override
  Future<Appointment> reschedule(
    String appId,
    int appointmentId, {
    required DateTime start,
    int? staffId,
  }) async => Appointment.fromJson(
    await _post('${_app(appId)}/appointments/$appointmentId/reschedule', {
      'start': start.toUtc().toIso8601String(),
      'staff_id': staffId,
    }),
  );

  // Events

  @override
  Future<EventsList> events(String appId, {String scope = 'open'}) async =>
      EventsList.fromJson(
        await _get('${_app(appId)}/events', query: {'scope': scope}),
      );

  @override
  Future<CheckIn> checkIn(String appId, String code, {int? eventId}) async =>
      CheckIn.fromJson(
        await _post('${_app(appId)}/check-in', {
          'code': code.trim(),
          'event_id': eventId,
        }),
      );

  // Donations

  @override
  Future<DonationsPage> donations(
    String appId, {
    int? campaignId,
    int page = 1,
  }) async => DonationsPage.fromJson(
    await _get(
      '${_app(appId)}/donations',
      query: {'campaign_id': campaignId, 'page': page},
    ),
  );

  // Catalog

  @override
  Future<List<Product>> products(String appId) async =>
      listOf(await _get('${_app(appId)}/products'), 'items', Product.fromJson);

  @override
  Future<Product> updateProduct(
    String appId,
    int productId,
    ProductPatch patch,
  ) async => Product.fromJson(
    await _patch('${_app(appId)}/products/$productId', patch.toJson()),
  );

  @override
  Future<List<Course>> courses(String appId) async =>
      listOf(await _get('${_app(appId)}/courses'), 'items', Course.fromJson);

  @override
  Future<Course> updateCourse(
    String appId,
    int courseId, {
    required bool published,
  }) async => Course.fromJson(
    await _patch('${_app(appId)}/courses/$courseId', {'published': published}),
  );

  @override
  Future<Course> addLesson(
    String appId,
    int courseId,
    int topicId,
    LessonRequest lesson,
  ) async => Course.fromJson(
    await _post(
      '${_app(appId)}/courses/$courseId/topics/$topicId/lessons',
      lesson.toJson(),
    ),
  );

  @override
  Future<List<Article>> articles(String appId) async =>
      listOf(await _get('${_app(appId)}/articles'), 'items', Article.fromJson);

  @override
  Future<Article> updateArticle(
    String appId,
    int articleId, {
    String? status,
    bool? featured,
  }) async => Article.fromJson(
    await _patch('${_app(appId)}/articles/$articleId', {
      'status': ?status,
      'featured': ?featured,
    }),
  );

  @override
  Future<List<Listing>> listings(String appId) async =>
      listOf(await _get('${_app(appId)}/listings'), 'items', Listing.fromJson);

  @override
  Future<Listing> updateListing(
    String appId,
    int listingId, {
    String? status,
    bool? featured,
  }) async => Listing.fromJson(
    await _patch('${_app(appId)}/listings/$listingId', {
      'status': ?status,
      'featured': ?featured,
    }),
  );

  // Media

  @override
  Future<MediaList> media(String appId, {String? kind}) async =>
      MediaList.fromJson(
        await _get('${_app(appId)}/media', query: {'kind': kind}),
      );

  @override
  Future<Upload> startUpload(
    String appId, {
    required String name,
    required int size,
    required String type,
  }) async => Upload.fromJson(
    await _post('${_app(appId)}/media/uploads', {
      'name': name.length > 200 ? name.substring(0, 200) : name,
      'size': size,
      'type': type,
    }),
  );

  @override
  Future<Upload> resumeUpload(String appId, String mediaId) async =>
      Upload.fromJson(
        await _post('${_app(appId)}/media/uploads/$mediaId/resume'),
      );

  @override
  Future<MediaFile> completeUpload(String appId, String mediaId) async =>
      MediaFile.fromJson(
        await _post('${_app(appId)}/media/uploads/$mediaId/complete'),
      );

  @override
  Future<void> deleteMedia(String appId, String mediaId) =>
      _delete('${_app(appId)}/media/$mediaId');

  // Messages

  @override
  Future<InquiriesPage> inquiries(
    String appId, {
    String? status,
    int page = 1,
  }) async => InquiriesPage.fromJson(
    await _get(
      '${_app(appId)}/inquiries',
      query: {'status': status, 'page': page},
    ),
  );

  @override
  Future<InquiryDetail> inquiry(String appId, int inquiryId) async =>
      InquiryDetail.fromJson(await _get('${_app(appId)}/inquiries/$inquiryId'));

  @override
  Future<InquiryDetail> replyInquiry(
    String appId,
    int inquiryId,
    String text,
  ) async => InquiryDetail.fromJson(
    await _post('${_app(appId)}/inquiries/$inquiryId/replies', {'text': text}),
  );

  // 77 The app's chat

  String _chat(String appId) => '${_app(appId)}/chat';
  String _conversation(String appId, String id) =>
      '${_chat(appId)}/conversations/${Uri.encodeComponent(id)}';

  @override
  Future<ChatInbox> chatConversations(
    String appId, {
    bool unread = false,
    String? kind,
    String? query,
  }) async => ChatInbox.fromJson(
    await _get(
      '${_chat(appId)}/conversations',
      query: {
        'unread': unread ? 'true' : null,
        'kind': kind,
        'q': _search(query),
      },
    ),
  );

  @override
  Future<ChatMessagesPage> chatMessages(
    String appId,
    String conversationId, {
    String? after,
    String? before,
  }) async => ChatMessagesPage.fromJson(
    await _get(
      '${_conversation(appId, conversationId)}/messages',
      query: {'after': after, 'before': before, 'limit': 50},
    ),
  );

  @override
  Future<ChatMessage> sendChatMessage(
    String appId,
    String conversationId, {
    required String clientId,
    String? text,
    String? mediaId,
  }) async => ChatMessage.fromJson(
    await _post('${_conversation(appId, conversationId)}/messages', {
      'client_id': clientId,
      if (text != null && text.isNotEmpty) 'text': text,
      'media_id': ?mediaId,
    }),
  );

  @override
  Future<void> readChat(
    String appId,
    String conversationId,
    String messageId,
  ) => _post('${_conversation(appId, conversationId)}/read', {
    'message_id': messageId,
  });

  @override
  Future<ChatThread> keepChat(String appId, String conversationId) async =>
      ChatThread.fromJson(
        await _post('${_conversation(appId, conversationId)}/keep'),
      );

  @override
  Future<int> keepExpiringChats(String appId) async =>
      integer(await _post('${_chat(appId)}/keep'), 'kept');

  @override
  Future<void> clearChat(String appId, String conversationId) =>
      _delete(_conversation(appId, conversationId));

  @override
  Future<void> deleteChatMessage(String appId, String messageId) =>
      _delete('${_chat(appId)}/messages/${Uri.encodeComponent(messageId)}');

  @override
  Future<List<ChatReport>> chatReports(
    String appId, {
    bool open = true,
  }) async => listOf(
    await _get(
      '${_chat(appId)}/reports',
      query: {'status': open ? 'open' : 'closed'},
    ),
    'items',
    ChatReport.fromJson,
  );

  @override
  Future<void> resolveChatReport(
    String appId,
    String reportId,
    ChatReportAction action,
  ) => _post(
    '${_chat(appId)}/reports/${Uri.encodeComponent(reportId)}/resolve',
    {'action': action.wire},
  );

  @override
  Future<void> blockChatMember(
    String appId,
    String memberId, {
    required bool blocked,
  }) => _send(
    blocked ? 'PUT' : 'DELETE',
    '${_chat(appId)}/members/${Uri.encodeComponent(memberId)}/block',
  );

  @override
  Future<ChatSettings> chatSettings(String appId) async =>
      ChatSettings.fromJson(await _get('${_chat(appId)}/settings'));

  @override
  Future<ChatSettings> updateChatSettings(
    String appId, {
    bool? enabled,
    bool? courseGroups,
  }) async => ChatSettings.fromJson(
    await _patch('${_chat(appId)}/settings', {
      'enabled': ?enabled,
      'course_groups': ?courseGroups,
    }),
  );

  // 63 Course questions and reviews

  @override
  Future<QuestionsPage> questions(
    String appId, {
    String? status,
    int page = 1,
  }) async => QuestionsPage.fromJson(
    await _get(
      '${_app(appId)}/questions',
      query: {'status': status, 'page': page},
    ),
  );

  @override
  Future<QuestionDetail> question(String appId, int questionId) async =>
      QuestionDetail.fromJson(
        await _get('${_app(appId)}/questions/$questionId'),
      );

  @override
  Future<QuestionDetail> answerQuestion(
    String appId,
    int questionId,
    String text,
  ) async => QuestionDetail.fromJson(
    await _post('${_app(appId)}/questions/$questionId/answers', {'text': text}),
  );

  @override
  Future<QuestionDetail> setQuestionHidden(
    String appId,
    int questionId,
    bool hidden,
  ) async => QuestionDetail.fromJson(
    await _patch('${_app(appId)}/questions/$questionId', {'hidden': hidden}),
  );

  @override
  Future<QuestionDetail> setAnswerHidden(
    String appId,
    int questionId,
    int answerId,
    bool hidden,
  ) async => QuestionDetail.fromJson(
    await _patch('${_app(appId)}/questions/$questionId/answers/$answerId', {
      'hidden': hidden,
    }),
  );

  @override
  Future<ReviewsPage> reviews(
    String appId, {
    String filter = 'all',
    int page = 1,
  }) async => ReviewsPage.fromJson(
    await _get(
      '${_app(appId)}/reviews',
      query: {'filter': filter, 'page': page},
    ),
  );

  // 212 A store's product reviews with photos, and who waits for what.
  @override
  Future<ReviewsPage> productReviews(
    String appId, {
    String filter = 'all',
    int page = 1,
  }) async => ReviewsPage.fromProductJson(
    await _get(
      '${_app(appId)}/product-reviews',
      query: {'filter': filter, 'page': page},
    ),
  );

  @override
  Future<Review> setProductReviewHidden(
    String appId,
    int reviewId,
    bool hidden,
  ) async => Review.fromProductJson(
    await _patch('${_app(appId)}/product-reviews/$reviewId', {
      'hidden': hidden,
    }),
  );

  @override
  Future<Review> replyProductReview(
    String appId,
    int reviewId,
    String text,
  ) async => Review.fromProductJson(
    await _put('${_app(appId)}/product-reviews/$reviewId/reply', {
      'text': text,
    }),
  );

  @override
  Future<Review> deleteProductReviewReply(String appId, int reviewId) async =>
      Review.fromProductJson(
        await _delete('${_app(appId)}/product-reviews/$reviewId/reply'),
      );

  @override
  Future<ShopWishes> shopWishes(String appId) async =>
      ShopWishes.fromJson(await _get('${_app(appId)}/shop-wishes'));

  @override
  Future<Review> setReviewHidden(
    String appId,
    int reviewId,
    bool hidden,
  ) async => Review.fromJson(
    await _patch('${_app(appId)}/reviews/$reviewId', {'hidden': hidden}),
  );

  @override
  Future<Review> replyReview(String appId, int reviewId, String text) async =>
      Review.fromJson(
        await _put('${_app(appId)}/reviews/$reviewId/reply', {'text': text}),
      );

  @override
  Future<Review> deleteReviewReply(String appId, int reviewId) async =>
      Review.fromJson(await _delete('${_app(appId)}/reviews/$reviewId/reply'));

  // 63 Members at the door

  @override
  Future<MembersPage> members(
    String appId, {
    String? query,
    int page = 1,
  }) async => MembersPage.fromJson(
    await _get(
      '${_app(appId)}/members',
      query: {'q': _search(query), 'page': page},
    ),
  );

  @override
  Future<MemberCheckIn> checkInMember(
    String appId, {
    String? code,
    int? membershipId,
  }) async => MemberCheckIn.fromJson(
    await _post('${_app(appId)}/members/check-in', {
      'code': ?code?.trim(),
      'membership_id': ?membershipId,
    }),
  );

  @override
  Future<MemberVisits> memberCheckIns(String appId, {String? date}) async =>
      MemberVisits.fromJson(
        await _get('${_app(appId)}/members/check-ins', query: {'date': date}),
      );

  @override
  Future<Member> freezeMember(
    String appId,
    int membershipId, {
    required String from,
    String? until,
  }) async => Member.fromJson(
    await _put('${_app(appId)}/members/$membershipId/freeze', {
      'from': from,
      'until': until,
    }),
  );

  @override
  Future<Member> unfreezeMember(String appId, int membershipId) async =>
      Member.fromJson(
        await _delete('${_app(appId)}/members/$membershipId/freeze'),
      );

  // App users

  @override
  Future<AppUsersPage> appUsers(
    String appId, {
    String? query,
    int page = 1,
  }) async => AppUsersPage.fromJson(
    await _get(
      '${_app(appId)}/users',
      query: {'q': _search(query), 'page': page},
    ),
  );

  // Analytics

  @override
  Future<Analytics> analytics(
    String appId, {
    String range = '30',
    String? from,
    String? to,
  }) async => Analytics.fromJson(
    await _get(
      '${_app(appId)}/analytics',
      query: {'range': range, 'from': from, 'to': to},
    ),
  );

  // Notifications

  @override
  Future<SentNotifications> sentNotifications(String appId) async =>
      SentNotifications.fromJson(await _get('${_app(appId)}/notifications'));

  @override
  Future<NotificationResult> sendNotification(
    String appId, {
    required String title,
    required String body,
  }) async => NotificationResult.fromJson(
    await _post('${_app(appId)}/notifications', {'title': title, 'body': body}),
  );

  @override
  Future<ScheduledNotifications> scheduledNotifications(String appId) async =>
      ScheduledNotifications.fromJson(
        await _get('${_app(appId)}/notifications/scheduled'),
      );

  @override
  Future<ScheduledNotification> scheduleNotification(
    String appId, {
    required String title,
    required String body,
    required String date,
    required String time,
  }) async => ScheduledNotification.fromJson(
    await _post('${_app(appId)}/notifications/scheduled', {
      'title': title,
      'body': body,
      'date': date,
      'time': time,
    }),
  );

  @override
  Future<ScheduledNotification> editScheduledNotification(
    String appId,
    int id, {
    required String title,
    required String body,
    required String date,
    required String time,
  }) async => ScheduledNotification.fromJson(
    await _put('${_app(appId)}/notifications/scheduled/$id', {
      'title': title,
      'body': body,
      'date': date,
      'time': time,
    }),
  );

  @override
  Future<void> cancelScheduledNotification(String appId, int id) =>
      _delete('${_app(appId)}/notifications/scheduled/$id');

  // 125 Studio apps: food orders and restaurants.

  String _id(String id) => Uri.encodeComponent(id);

  Map<String, dynamic> _listQuery(
    String key,
    String value,
    String? q,
    int page,
  ) => {key: value, 'q': ?_search(q), 'page': page, 'per_page': 20};

  Map<String, dynamic> _withNote(Map<String, dynamic> body, String? note) => {
    ...body,
    if (note != null && note.trim().isNotEmpty) 'note': note.trim(),
  };

  @override
  Future<Paged<FoodOrder>> foodOrders(
    String appId, {
    String filter = 'new',
    String? query,
    int page = 1,
  }) async => Paged.fromJson(
    await _get(
      '${_app(appId)}/food-orders',
      query: _listQuery('filter', filter, query, page),
    ),
    FoodOrder.fromJson,
  );

  @override
  Future<FoodOrderDetail> foodOrder(String appId, String id) async =>
      FoodOrderDetail.fromJson(
        await _get('${_app(appId)}/food-orders/${_id(id)}'),
      );

  @override
  Future<FoodOrderDetail> foodOrderStep(
    String appId,
    String id, {
    required String step,
    int? prepMinutes,
    String? reason,
    String? note,
  }) async => FoodOrderDetail.fromJson(
    await _post(
      '${_app(appId)}/food-orders/${_id(id)}/step',
      _withNote({
        'step': step,
        'prep_minutes': ?prepMinutes,
        'reason': ?reason,
      }, note),
    ),
  );

  @override
  Future<List<Restaurant>> restaurants(String appId) async => listOf(
    await _get('${_app(appId)}/restaurants'),
    'items',
    Restaurant.fromJson,
  );

  @override
  Future<Restaurant> openRestaurant(String appId, String id) async =>
      Restaurant.fromJson(
        await _post('${_app(appId)}/restaurants/${_id(id)}/open'),
      );

  @override
  Future<Restaurant> endRestaurantDelay(String appId, String id) async =>
      Restaurant.fromJson(
        await _post('${_app(appId)}/restaurants/${_id(id)}/end-delay'),
      );

  // 125 Shipments and couriers.

  @override
  Future<Paged<Shipment>> shipments(
    String appId, {
    String filter = 'waiting',
    String? query,
    int page = 1,
  }) async => Paged.fromJson(
    await _get(
      '${_app(appId)}/shipments',
      query: _listQuery('filter', filter, query, page),
    ),
    Shipment.fromJson,
  );

  @override
  Future<ShipmentDetail> shipment(String appId, String id) async =>
      ShipmentDetail.fromJson(
        await _get('${_app(appId)}/shipments/${_id(id)}'),
      );

  @override
  Future<ShipmentDetail> assignShipment(
    String appId,
    String id,
    String courierId,
  ) async => ShipmentDetail.fromJson(
    await _post('${_app(appId)}/shipments/${_id(id)}/assign', {
      'courier_id': wireId(courierId),
    }),
  );

  @override
  Future<ShipmentDetail> moveShipment(
    String appId,
    String id,
    String status, {
    String? note,
  }) async => ShipmentDetail.fromJson(
    await _post(
      '${_app(appId)}/shipments/${_id(id)}/move',
      _withNote({'status': status}, note),
    ),
  );

  @override
  Future<List<Courier>> couriers(String appId, {String? shipmentId}) async =>
      listOf(
        await _get(
          '${_app(appId)}/couriers',
          query: {'shipment_id': shipmentId},
        ),
        'items',
        Courier.fromJson,
      );

  // 125 Rides and drivers.

  @override
  Future<Paged<Ride>> rides(
    String appId, {
    String filter = 'now',
    String? query,
    int page = 1,
  }) async => Paged.fromJson(
    await _get(
      '${_app(appId)}/rides',
      query: _listQuery('filter', filter, query, page),
    ),
    Ride.fromJson,
  );

  @override
  Future<RideDetail> ride(String appId, String id) async =>
      RideDetail.fromJson(await _get('${_app(appId)}/rides/${_id(id)}'));

  @override
  Future<RideDetail> assignRide(
    String appId,
    String id,
    String driverId,
  ) async => RideDetail.fromJson(
    await _post('${_app(appId)}/rides/${_id(id)}/assign', {
      'driver_id': wireId(driverId),
    }),
  );

  @override
  Future<RideDetail> cancelRide(
    String appId,
    String id, {
    String? note,
  }) async => RideDetail.fromJson(
    await _post('${_app(appId)}/rides/${_id(id)}/cancel', _withNote({}, note)),
  );

  @override
  Future<List<Driver>> drivers(String appId, {String? rideId}) async => listOf(
    await _get('${_app(appId)}/drivers', query: {'ride_id': rideId}),
    'items',
    Driver.fromJson,
  );

  // 310 A real estate office's agents.

  String _realty(String appId, String path) => '${_app(appId)}/realty/$path';

  Future<RealtyClientDetail> _realtyPost(
    String appId,
    String path,
    Json body,
  ) async =>
      RealtyClientDetail.fromJson(await _post(_realty(appId, path), body));

  @override
  Future<RealtyDay> realtyDay(String appId) async =>
      RealtyDay.fromJson(await _get(_realty(appId, 'day')));

  @override
  Future<Paged<RealtyClient>> realtyClients(
    String appId, {
    String stage = 'open',
    String? query,
    int page = 1,
  }) async => Paged.fromJson(
    await _get(
      _realty(appId, 'clients'),
      query: _listQuery('stage', stage, query, page),
    ),
    RealtyClient.fromJson,
  );

  @override
  Future<RealtyClientDetail> realtyClient(String appId, String id) async =>
      RealtyClientDetail.fromJson(
        await _get(_realty(appId, 'clients/${_id(id)}')),
      );

  @override
  Future<RealtyClientDetail> addRealtyClient(
    String appId, {
    required String name,
    required String phone,
    required String source,
    String? note,
  }) => _realtyPost(
    appId,
    'clients',
    _withNote({
      'name': name,
      'phone': latinDigits(phone),
      'source': source,
    }, note),
  );

  @override
  Future<RealtyClientDetail> logRealtyContact(
    String appId,
    String id, {
    required String kind,
    String? result,
    String? text,
    DateTime? nextAt,
  }) => _realtyPost(appId, 'clients/${_id(id)}/contact', {
    'kind': kind,
    'result': ?result,
    if (text != null && text.trim().isNotEmpty) 'text': text.trim(),
    if (nextAt != null) 'next_at': nextAt.toUtc().toIso8601String(),
  });

  @override
  Future<RealtyClientDetail> moveRealtyClient(
    String appId,
    String id,
    String stage, {
    String? reason,
  }) => _realtyPost(appId, 'clients/${_id(id)}/stage', {
    'stage': stage,
    if (reason != null && reason.trim().isNotEmpty) 'reason': reason.trim(),
  });

  @override
  Future<RealtyClientDetail> chooseRealtyUnit(
    String appId,
    String id,
    String? unitId,
  ) => _realtyPost(appId, 'clients/${_id(id)}/unit', {
    'unit_id': unitId == null ? null : wireId(unitId),
  });

  @override
  Future<RealtyClientDetail> giveRealtyClient(
    String appId,
    String id,
    String agentId,
  ) => _realtyPost(appId, 'clients/${_id(id)}/agent', {'agent_id': agentId});

  @override
  Future<RealtyClientDetail> addRealtyVisit(
    String appId,
    String id, {
    required DateTime at,
    required RealtyPlace place,
    String? note,
  }) => _realtyPost(
    appId,
    'clients/${_id(id)}/visits',
    _withNote({
      'at': at.toUtc().toIso8601String(),
      'unit_id': place.unitId,
      'project_id': place.projectId,
    }, note),
  );

  @override
  Future<RealtyProjects> realtyProjects(String appId) async =>
      RealtyProjects.fromJson(await _get(_realty(appId, 'projects')));

  @override
  Future<Paged<RealtyListUnit>> realtyUnits(
    String appId, {
    required String project,
    String status = 'all',
    String? query,
    int page = 1,
  }) async => Paged.fromJson(
    await _get(
      _realty(appId, 'units'),
      query: {..._listQuery('status', status, query, page), 'project': project},
    ),
    RealtyListUnit.fromJson,
  );

  @override
  Future<RealtyContracts> realtyContracts(
    String appId, {
    String status = 'all',
    int page = 1,
  }) async => RealtyContracts.fromJson(
    await _get(
      _realty(appId, 'contracts'),
      query: _listQuery('status', status, null, page),
    ),
  );

  @override
  Future<RealtyContract> realtyContract(String appId, String id) async =>
      RealtyContract.fromJson(
        await _get(_realty(appId, 'contracts/${_id(id)}')),
      );

  @override
  Future<RealtyReport> realtyReport(String appId, String period) async =>
      RealtyReport.fromJson(
        await _get(_realty(appId, 'report'), query: {'period': period}),
      );

  @override
  Future<RealtyVisit> answerRealtyVisit(
    String appId,
    String id,
    String status,
  ) async => RealtyVisit.fromJson(
    await _post(_realty(appId, 'visits/${_id(id)}/status'), {'status': status}),
  );

  @override
  Future<RealtyPicture> addRealtyPhoto(String appId, List<int> bytes) async =>
      RealtyPicture.fromJson(
        await _post(_realty(appId, 'photos'), {'content': base64Encode(bytes)}),
      );

  @override
  Future<RealtyForm> realtyProject(String appId, String id) async =>
      RealtyForm(await _get(_realty(appId, 'projects/${_id(id)}')));

  @override
  Future<RealtyForm> saveRealtyProject(
    String appId,
    String? id,
    Json changes,
  ) async => RealtyForm(
    id == null
        ? await _post(_realty(appId, 'projects'), changes)
        : await _patch(_realty(appId, 'projects/${_id(id)}'), changes),
  );

  @override
  Future<void> deleteRealtyProject(String appId, String id) =>
      _delete(_realty(appId, 'projects/${_id(id)}'));

  @override
  Future<RealtyForm> showRealtyProject(
    String appId,
    String id, {
    required bool shown,
  }) async => RealtyForm(
    await _post(_realty(appId, 'projects/${_id(id)}/status'), {
      'status': shown ? 'published' : 'archived',
    }),
  );

  @override
  Future<RealtyForm> saveRealtyModels(
    String appId,
    String id,
    List<Json> models,
  ) async => RealtyForm(
    await _put(_realty(appId, 'projects/${_id(id)}/models'), {
      'models': models,
    }),
  );

  @override
  Future<RealtyForm> makeRealtyUnits(
    String appId,
    String id,
    Json layout,
  ) async => RealtyForm(
    await _post(_realty(appId, 'projects/${_id(id)}/units'), layout),
  );

  @override
  Future<RealtyForm> realtyUnit(String appId, String id) async =>
      RealtyForm(await _get(_realty(appId, 'units/${_id(id)}')));

  @override
  Future<RealtyForm> saveRealtyUnit(
    String appId,
    String? id,
    Json changes,
  ) async => RealtyForm(
    id == null
        ? await _post(_realty(appId, 'units'), changes)
        : await _patch(_realty(appId, 'units/${_id(id)}'), changes),
  );

  @override
  Future<void> deleteRealtyUnit(String appId, String id) =>
      _delete(_realty(appId, 'units/${_id(id)}'));

  @override
  Future<RealtyForm> realtyClientForm(String appId, String id) async =>
      RealtyForm(await _get(_realty(appId, 'clients/${_id(id)}/form')));

  @override
  Future<RealtyClientDetail> saveRealtyClient(
    String appId,
    String id,
    Json changes,
  ) async => RealtyClientDetail.fromJson(
    await _patch(_realty(appId, 'clients/${_id(id)}'), changes),
  );

  @override
  Future<void> deleteRealtyClient(String appId, String id) =>
      _delete(_realty(appId, 'clients/${_id(id)}'));

  @override
  Future<RealtyForm> realtyContractStart(String appId, String clientId) async =>
      RealtyForm(
        await _get(_realty(appId, 'clients/${_id(clientId)}/contract')),
      );

  @override
  Future<RealtyContract> writeRealtyContract(
    String appId,
    String clientId,
    Json terms,
  ) async => RealtyContract.fromJson(
    await _post(_realty(appId, 'clients/${_id(clientId)}/contract'), terms),
  );

  @override
  Future<RealtyForm> realtyContractForm(String appId, String id) async =>
      RealtyForm(await _get(_realty(appId, 'contracts/${_id(id)}/form')));

  @override
  Future<RealtyContract> rewriteRealtyContract(
    String appId,
    String id,
    Json terms,
  ) async => RealtyContract.fromJson(
    await _patch(_realty(appId, 'contracts/${_id(id)}'), terms),
  );

  @override
  Future<RealtyContract> stepRealtyContract(
    String appId,
    String id,
    String step, {
    String? name,
  }) async => RealtyContract.fromJson(
    await _post(_realty(appId, 'contracts/${_id(id)}/step'), {
      'do': step,
      'name': ?name,
    }),
  );

  @override
  Future<RealtyContract> markRealtyPayment(
    String appId,
    String id,
    String paymentId, {
    required bool paid,
  }) async => RealtyContract.fromJson(
    await _post(
      _realty(appId, 'contracts/${_id(id)}/payments/${_id(paymentId)}'),
      {'paid': paid},
    ),
  );

  // 125 The marketplace.

  @override
  Future<Paged<MarketOrder>> marketOrders(
    String appId, {
    String filter = 'active',
    String? query,
    int page = 1,
  }) async => Paged.fromJson(
    await _get(
      '${_app(appId)}/market/orders',
      query: _listQuery('filter', filter, query, page),
    ),
    MarketOrder.fromJson,
  );

  @override
  Future<MarketOrderDetail> marketOrder(String appId, String id) async =>
      MarketOrderDetail.fromJson(
        await _get('${_app(appId)}/market/orders/${_id(id)}'),
      );

  @override
  Future<Paged<Complaint>> complaints(
    String appId, {
    String queue = 'all',
    int page = 1,
  }) async => Paged.fromJson(
    await _get(
      '${_app(appId)}/market/complaints',
      query: _listQuery('queue', queue, null, page),
    ),
    Complaint.fromJson,
  );

  @override
  Future<ComplaintDetail> complaint(String appId, String id) async =>
      ComplaintDetail.fromJson(
        await _get('${_app(appId)}/market/complaints/${_id(id)}'),
      );

  @override
  Future<ComplaintDetail> replyComplaint(
    String appId,
    String id,
    String text,
  ) async => ComplaintDetail.fromJson(
    await _post('${_app(appId)}/market/complaints/${_id(id)}/reply', {
      'text': text,
    }),
  );

  @override
  Future<ComplaintDetail> decideComplaint(
    String appId,
    String id, {
    required String decision,
    int? amountCents,
    String? note,
    String? to,
    String funder = 'owner',
    bool shareWithVendor = false,
  }) async => ComplaintDetail.fromJson(
    await _post(
      '${_app(appId)}/market/complaints/${_id(id)}/decide',
      _withNote({
        'decision': decision,
        'amount_cents': ?amountCents,
        'to': ?to,
        'funder': funder,
        'share_with_vendor': shareWithVendor,
      }, note),
    ),
  );

  @override
  Future<List<Vendor>> vendors(String appId) async => listOf(
    await _get('${_app(appId)}/market/vendors'),
    'items',
    Vendor.fromJson,
  );

  // 289 A store's boutiques.

  @override
  Future<List<Boutique>> boutiques(String appId) async => listOf(
    await _get('${_app(appId)}/boutiques'),
    'items',
    Boutique.fromJson,
  );

  @override
  Future<Boutique> addBoutique(String appId, BoutiqueInput boutique) async =>
      Boutique.fromJson(
        await _post('${_app(appId)}/boutiques', boutique.toJson()),
      );

  @override
  Future<Boutique> updateBoutique(
    String appId,
    int boutiqueId,
    BoutiqueInput boutique,
  ) async => Boutique.fromJson(
    await _patch('${_app(appId)}/boutiques/$boutiqueId', boutique.toJson()),
  );

  @override
  Future<BoutiqueStatement> boutiqueStatement(
    String appId,
    int boutiqueId, {
    String? month,
  }) async => BoutiqueStatement.fromJson(
    await _get(
      '${_app(appId)}/boutiques/$boutiqueId/statement',
      query: {'month': ?month},
    ),
  );

  // 315 Everything the app holds.
  @override
  ContentSource content(String appId) => HttpContentSource(this, _app(appId));

  @override
  Future<ContractState> contract() async =>
      ContractState.fromJson(await _get('/contract'));

  @override
  Future<void> sendContractCode() => _post('/contract/code');

  @override
  Future<String> checkContractCode(String code) async =>
      str(await _post('/contract/verify', {'code': code}), 'proof');

  @override
  Future<ContractState> signContract(ContractSignature signature) async =>
      ContractState.fromJson(await _post('/contract/sign', signature.toJson()));

  // 125 A school's day.

  @override
  Future<SchoolToday> schoolToday(String appId) async =>
      SchoolToday.fromJson(await _get('${_app(appId)}/school/today'));

  @override
  Future<Paged<Excuse>> excuses(
    String appId, {
    String status = 'pending',
    int page = 1,
  }) async => Paged.fromJson(
    await _get(
      '${_app(appId)}/school/excuses',
      query: _listQuery('status', status, null, page),
    ),
    Excuse.fromJson,
  );

  @override
  Future<Excuse> excuse(String appId, String id) async =>
      Excuse.fromJson(await _get('${_app(appId)}/school/excuses/${_id(id)}'));

  @override
  Future<Excuse> answerExcuse(
    String appId,
    String id, {
    required String answer,
    String? note,
  }) async => Excuse.fromJson(
    await _post(
      '${_app(appId)}/school/excuses/${_id(id)}/answer',
      _withNote({'answer': answer}, note),
    ),
  );

  // 210 The shop's custom-order requests.

  @override
  Future<Paged<StoreRequest>> requests(
    String appId, {
    String status = 'open',
    int page = 1,
  }) async => Paged.fromJson(
    await _get(
      '${_app(appId)}/requests',
      query: _listQuery('status', status, null, page),
    ),
    StoreRequest.fromJson,
  );

  @override
  Future<StoreRequest> request(String appId, String id) async =>
      StoreRequest.fromJson(await _get('${_app(appId)}/requests/${_id(id)}'));

  @override
  Future<StoreRequest> answerRequest(
    String appId,
    String id, {
    required String status,
    String? reply,
    String? quote,
  }) async => StoreRequest.fromJson(
    await _post('${_app(appId)}/requests/${_id(id)}/answer', {
      'status': status,
      'reply': reply?.trim() ?? '',
      if (quote != null && quote.trim().isNotEmpty) 'quote': quote.trim(),
    }),
  );

  @override
  Future<Paged<SchoolReport>> reports(
    String appId, {
    String status = 'sent',
    int page = 1,
  }) async => Paged.fromJson(
    await _get(
      '${_app(appId)}/school/reports',
      query: _listQuery('status', status, null, page),
    ),
    SchoolReport.fromJson,
  );

  @override
  Future<SchoolReport> report(String appId, String id) async =>
      SchoolReport.fromJson(
        await _get('${_app(appId)}/school/reports/${_id(id)}'),
      );

  @override
  Future<SchoolReport> reviewReport(
    String appId,
    String id, {
    required String action,
    String? text,
  }) async => SchoolReport.fromJson(
    await _post('${_app(appId)}/school/reports/${_id(id)}/review', {
      'action': action,
      if (text != null && text.trim().isNotEmpty) 'text': text.trim(),
    }),
  );

  @override
  Future<Paged<LeaveRequest>> leaveRequests(
    String appId, {
    String status = 'pending',
    int page = 1,
  }) async => Paged.fromJson(
    await _get(
      '${_app(appId)}/school/leave',
      query: _listQuery('status', status, null, page),
    ),
    LeaveRequest.fromJson,
  );

  @override
  Future<LeaveRequest> answerLeave(
    String appId,
    String id, {
    required String answer,
    String? note,
  }) async => LeaveRequest.fromJson(
    await _post(
      '${_app(appId)}/school/leave/${_id(id)}/answer',
      _withNote({'answer': answer}, note),
    ),
  );

  // 125 Prime.

  @override
  Future<PrimeInsights> primeInsights(
    String appId, {
    String period = 'week',
  }) async => PrimeInsights.fromJson(
    await _get('${_app(appId)}/prime/insights', query: {'period': period}),
  );

  @override
  Future<PrimeAlerts> primeAlerts(String appId) async =>
      PrimeAlerts.fromJson(await _get('${_app(appId)}/prime/alerts'));

  @override
  Future<PrimeAlerts> setPrimeAlerts(String appId, PrimeAlerts alerts) async =>
      PrimeAlerts.fromJson(
        await _put('${_app(appId)}/prime/alerts', alerts.toJson()),
      );

  // 132 Prime's second set.

  @override
  Future<PrimeCustomers> primeCustomers(
    String appId, {
    String period = 'month',
  }) async => PrimeCustomers.fromJson(
    await _get('${_app(appId)}/prime/customers', query: {'period': period}),
  );

  @override
  Future<PrimeProducts> primeProducts(
    String appId, {
    String period = 'month',
  }) async => PrimeProducts.fromJson(
    await _get('${_app(appId)}/prime/products', query: {'period': period}),
  );

  @override
  Future<PrimeReviews> primeReviews(String appId) async =>
      PrimeReviews.fromJson(await _get('${_app(appId)}/prime/reviews'));

  @override
  Future<WeeklyReport> weeklyReport(String appId) async =>
      WeeklyReport.fromJson(await _get('${_app(appId)}/prime/weekly-report'));

  @override
  Future<WeeklyReport> setWeeklyReport(String appId, bool on) async =>
      WeeklyReport.fromJson(
        await _put('${_app(appId)}/prime/weekly-report', {'on': on}),
      );

  @override
  Future<String> createCoupon(String appId, Json coupon) async =>
      str(await _post('${_app(appId)}/prime/coupons', coupon), 'code');

  @override
  Future<String> createFlashSale(String appId, Json sale) async =>
      str(await _post('${_app(appId)}/prime/flash-sales', sale), 'title');

  @override
  Future<SlotsDay> deliverySlots(String appId, {String? date}) async =>
      SlotsDay.fromJson(
        await _get(
          '${_app(appId)}/prime/delivery-slots',
          query: {'date': ?date},
        ),
      );

  @override
  Future<SlotsDay> setSlotClosed(
    String appId,
    String slotId, {
    required String date,
    required bool closed,
  }) async => SlotsDay.fromJson(
    await _put(
      '${_app(appId)}/prime/delivery-slots/${Uri.encodeComponent(slotId)}',
      {'date': date, 'closed': closed},
    ),
  );

  @override
  Future<DateTime?> setRestaurantBusy(
    String appId,
    String restaurantId,
    int minutes,
  ) async => optDate(
    await _put(
      '${_app(appId)}/restaurants/${Uri.encodeComponent(restaurantId)}/busy',
      {'minutes': minutes},
    ),
    'busy_until',
  );

  // 125 VIP.

  @override
  Future<List<CallDay>> accountManagerSlots() async =>
      listOf(await _get('/me/account-manager/slots'), 'days', CallDay.fromJson);

  @override
  Future<BookedCall> bookAccountManagerCall({
    required String date,
    required String time,
    String? note,
  }) async => BookedCall.fromJson(
    await _post(
      '/me/account-manager/calls',
      _withNote({'date': date, 'time': time}, note),
    ),
  );

  // Publishing and license

  @override
  Future<Preview> preview(String appId, {bool draft = false}) async =>
      Preview.fromJson(await _post('${_app(appId)}/preview', {'draft': draft}));

  @override
  Future<Builds> builds(String appId) async =>
      Builds.fromJson(await _get('${_app(appId)}/builds'));

  @override
  Future<License> license(String appId) async =>
      License.fromJson(await _get('${_app(appId)}/license'));
}

/// Adds the bearer token and, after a 401, renews it once and retries.
class _AuthInterceptor extends Interceptor {
  _AuthInterceptor(this._dio, this._tokens);

  final Dio _dio;
  final TokenManager _tokens;

  @override
  Future<void> onRequest(
    RequestOptions options,
    RequestInterceptorHandler handler,
  ) async {
    if (options.extra[_publicKey] == true ||
        options.headers.containsKey('Authorization')) {
      return handler.next(options);
    }
    try {
      final token = await _tokens.validAccessToken();
      if (token != null) options.headers['Authorization'] = 'Bearer $token';
      handler.next(options);
    } on ApiException catch (e) {
      handler.reject(DioException(requestOptions: options, error: e));
    }
  }

  @override
  Future<void> onError(
    DioException err,
    ErrorInterceptorHandler handler,
  ) async {
    final request = err.requestOptions;
    final header = request.headers['Authorization'];
    if (err.response?.statusCode != 401 ||
        header is! String ||
        request.extra[_retriedKey] == true) {
      return handler.next(err);
    }
    try {
      final token = await _tokens.refresh(
        failedAccessToken: header.replaceFirst('Bearer ', ''),
      );
      if (token == null) return handler.next(err);
      final retry = request.copyWith(
        headers: {...request.headers, 'Authorization': 'Bearer $token'},
        extra: {...request.extra, _retriedKey: true},
      );
      handler.resolve(await _dio.fetch<Object?>(retry));
    } on DioException catch (e) {
      handler.next(e);
    } on ApiException catch (e) {
      handler.next(DioException(requestOptions: request, error: e));
    }
  }
}

/// The media gate: a separate client with no Yallapp token (the link is
/// signed) and long timeouts for big chunks. 64b Each chunk goes as a `POST`
/// with `application/octet-stream` and the offset in `Upload-Offset` and the
/// query (platform/web/deploy/media-host), as the dashboard's uploader sends
/// it: server firewalls refuse `PUT` and unusual content types, and proxies
/// may drop unknown headers. The gate's offset comes in the header or in a
/// JSON body. A refusal becomes `upload_refused`, `upload_storage` or
/// `upload_too_big` with the HTTP status, so the owner sees why.
class HttpUploadTransport implements UploadTransport {
  HttpUploadTransport({HttpClientAdapter? adapter})
    : _dio = Dio(
        BaseOptions(
          connectTimeout: const Duration(seconds: 20),
          sendTimeout: const Duration(minutes: 5),
          receiveTimeout: const Duration(minutes: 2),
        ),
      ) {
    if (adapter != null) _dio.httpClientAdapter = adapter;
  }

  final Dio _dio;

  /// The gate's offset: the `Upload-Offset` header, else `{"offset": n}`.
  static int? _offsetOf(Response<Object?>? response) {
    final header = int.tryParse(
      response?.headers.value('upload-offset')?.trim() ?? '',
    );
    if (header != null) return header;
    var data = response?.data;
    if (data is String && data.trim().startsWith('{')) {
      try {
        data = jsonDecode(data);
      } on FormatException {
        return null;
      }
    }
    final value = data is Map ? data['offset'] : null;
    return value is int && value >= 0 ? value : null;
  }

  /// The link with the chunk's offset (not signed: the gate reads it when a
  /// proxy dropped the header).
  static String chunkUrl(String uploadUrl, int offset) {
    final uri = Uri.parse(uploadUrl);
    return uri
        .replace(queryParameters: {...uri.queryParameters, 'offset': '$offset'})
        .toString();
  }

  @override
  Future<int> offset(String uploadUrl) async {
    try {
      return _offsetOf(await _dio.get<Object?>(uploadUrl)) ?? 0;
    } on DioException catch (e) {
      if (e.response != null) {
        throw ApiException.fromGate(e.response!.statusCode);
      }
      throw ApiException.fromDio(e);
    }
  }

  @override
  Future<int> send(String uploadUrl, int offset, List<int> bytes) async {
    Response<Object?> response;
    try {
      response = await _dio.post<Object?>(
        chunkUrl(uploadUrl, offset),
        data: Stream.value(bytes),
        options: Options(
          headers: {
            'Upload-Offset': '$offset',
            Headers.contentTypeHeader: 'application/octet-stream',
            Headers.contentLengthHeader: bytes.length,
          },
        ),
      );
    } on DioException catch (e) {
      // 409: the gate has a different offset (an earlier chunk did arrive);
      // carry on from there.
      final at = _offsetOf(e.response);
      if (e.response?.statusCode == 409 && at != null) return at;
      if (e.response != null) {
        throw ApiException.fromGate(e.response!.statusCode);
      }
      throw ApiException.fromDio(e);
    }
    // 200 with the offset (204 from gates before 64b). A success without
    // one isn't the gate's answer: a firewall's page.
    final at = _offsetOf(response);
    if (at == null) throw ApiException.fromGate(response.statusCode);
    return at;
  }
}

/// 326 The content of an app, or of the admin, under [_root].
class HttpContentSource implements ContentSource {
  HttpContentSource(this._http, this._root);

  final HttpOwnerApi _http;
  final String _root;

  /// What one part of a file may weigh (the site takes requests up to 6 MB).
  static const partSize = 3 * 1024 * 1024;

  String _path(String kind, [String? item]) =>
      '$_root/content/${Uri.encodeComponent(kind)}'
      '${item == null ? '' : '/items/${Uri.encodeComponent(item)}'}';

  Map<String, dynamic> _query(String? parent, Map<String, String> picks) => {
    // What this app draws: every kind of field.
    'v': 2,
    'parent': ?parent,
    for (final e in picks.entries) 'pick.${e.key}': e.value,
  };

  Json _body(String? parent, Map<String, String> picks) => {
    'v': 2,
    'parent': ?parent,
    if (picks.isNotEmpty) 'picks': picks,
  };

  @override
  Future<ContentMenu> menu() async =>
      ContentMenu.fromJson(await _http._get('$_root/content', query: {'v': 2}));

  @override
  Future<ContentPage> list(
    String kind, {
    int page = 1,
    String? filter,
    String? search,
    String? parent,
    Map<String, String> picks = const {},
  }) async => ContentPage.fromJson(
    await _http._get(
      _path(kind),
      query: {
        'page': page,
        'filter': ?filter,
        if (search != null && search.isNotEmpty) 'q': search,
        ..._query(parent, picks),
      },
    ),
  );

  @override
  Future<ContentItem> item(
    String kind,
    String id, {
    String? parent,
    Map<String, String> picks = const {},
  }) async => ContentItem.fromJson(
    await _http._get(_path(kind, id), query: _query(parent, picks)),
  );

  @override
  Future<ContentForm> form(
    String kind, {
    String? item,
    String? parent,
    Map<String, String> picks = const {},
  }) async => ContentForm.fromJson(
    await _http._get(
      '${_path(kind)}/form',
      query: {'item': ?item, ..._query(parent, picks)},
    ),
  );

  @override
  Future<ContentSaved> save(
    String kind,
    ContentInput input, {
    String? item,
    String? parent,
    bool single = false,
    Map<String, String> picks = const {},
  }) async {
    final body = {...input.toJson(), ..._body(parent, picks)};
    final path = _path(kind, item);
    return ContentSaved.fromJson(
      item != null || single
          ? await _http._put(path, body)
          : await _http._post(path, body),
    );
  }

  @override
  Future<void> delete(String kind, String id, {String? parent}) =>
      _http._send('DELETE', _path(kind, id), query: {'parent': ?parent});

  @override
  Future<void> move(
    String kind,
    String id, {
    required bool up,
    String? parent,
  }) => _http._post('${_path(kind, id)}/move', {
    'step': up ? 'up' : 'down',
    'parent': ?parent,
  });

  @override
  Future<ContentActed> act(
    String kind,
    String action, {
    String? id,
    ContentInput input = const ContentInput(),
    List<String> items = const [],
    String? of,
    String? parent,
    Map<String, String> picks = const {},
  }) async => ContentActed.fromJson(
    await _http._post(
      '${_path(kind, id)}/actions/${Uri.encodeComponent(action)}',
      {
        ...input.toJson(),
        if (items.isNotEmpty) 'items': items,
        'of': ?of,
        ..._body(parent, picks),
      },
    ),
  );

  @override
  Future<String> uploadPicture(Uint8List bytes) async => str(
    await _http._post('$_root/content-pictures', {
      'content': base64Encode(bytes),
    }),
    'id',
  );

  @override
  Future<String> uploadFile(String name, Uint8List bytes) async {
    final parts = (bytes.length / partSize).ceil().clamp(1, 1000);
    String? id;
    for (var n = 0; n < parts; n++) {
      final end = (n + 1) * partSize;
      id = str(
        await _http._post('$_root/content-files', {
          'name': name,
          'part': n,
          'parts': parts,
          'id': ?id,
          'content': base64Encode(
            Uint8List.sublistView(
              bytes,
              n * partSize,
              end > bytes.length ? bytes.length : end,
            ),
          ),
        }),
        'id',
      );
    }
    return id!;
  }

  @override
  Future<Uint8List> file(
    String kind,
    String file, {
    String? id,
    String? parent,
    Map<String, String> picks = const {},
  }) => _http._bytes(
    '${_path(kind, id)}/files/${Uri.encodeComponent(file)}',
    query: _query(parent, picks),
  );
}
