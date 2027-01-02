import '../../../core/api/models/json.dart';
import '../../../core/api/models/models.dart';
import '../../../core/api/yallapp_api.dart';
import '../../chat/data/chat_api.dart';

/// What a customer is about to ask for.
class HsDraft {
  const HsDraft({
    required this.service,
    required this.problem,
    required this.place,
    this.note,
    this.photos = const [],
    this.at,
    this.pro,
    this.payment = HsPayment.cash,
  });

  final HsService service;
  final String problem;
  final HsPlace place;
  final String? note;
  final List<ChatFile> photos;

  /// Null: as soon as possible.
  final DateTime? at;

  /// The professional asked for by name.
  final HsPro? pro;
  final HsPayment payment;
}

/// 331 The home services endpoints of the hosted API, typed (tag
/// HomeServices in docs/api/openapi.yaml).
class HsApi {
  const HsApi(this.api);

  final YallappApi api;

  Future<Json> _send(
    String method,
    String path, {
    Map<String, dynamic>? query,
    Object? body,
    bool signedIn = true,
  }) async => asJson(
    await api.homeServices(
          method,
          path,
          query: query,
          body: body,
          signedIn: signedIn,
        ) ??
        const <String, dynamic>{},
  );

  static Map<String, dynamic> _at(HsPoint? at) =>
      at == null ? const {} : {'lat': at.lat, 'lng': at.lng};

  Future<HsFront> front(HsPoint? at) async => HsFront.fromJson(
    await _send('GET', '/home-services/home', query: _at(at), signedIn: false),
  );

  /// Who can come to [at], the nearest first.
  Future<List<HsPro>> pros(HsPoint? at, {int? service}) async => listOf(
    await _send(
      'GET',
      '/home-services/pros',
      query: {..._at(at), 'service_id': ?service, 'per_page': 30},
      signedIn: false,
    ),
    'items',
    HsPro.fromJson,
  );

  Future<HsProPage> pro(int id, HsPoint? at) async => HsProPage.fromJson(
    await _send(
      'GET',
      '/home-services/pros/$id',
      query: _at(at),
      signedIn: false,
    ),
  );

  Future<Paged<HsOrder>> orders({int page = 1, bool live = false}) async =>
      Paged.fromJson(
        await _send(
          'GET',
          '/me/home-services/orders',
          query: {'page': page, if (live) 'live': 1},
        ),
        HsOrder.fromJson,
      );

  Future<HsOrder> order(int id) async =>
      HsOrder.fromJson(await _send('GET', '/me/home-services/orders/$id'));

  Future<HsOrder> ask(HsDraft draft, List<String> photos) async =>
      HsOrder.fromJson(
        await _send(
          'POST',
          '/me/home-services/orders',
          body: {
            'service_id': draft.service.id,
            'problem': draft.problem,
            'note': ?draft.note,
            'photo_ids': photos,
            'place': {
              'address': draft.place.address ?? '',
              'details': ?draft.place.details,
              ..._at(draft.place.at),
            },
            'at': ?draft.at?.toUtc().toIso8601String(),
            'pro_id': ?draft.pro?.id,
            'payment': draft.payment.name,
          },
        ),
      );

  Future<HsOrder> _step(int id, String step, [Object? body]) async =>
      HsOrder.fromJson(
        await _send('POST', '/me/home-services/orders/$id/$step', body: body),
      );

  Future<HsOrder> choose(int id, int offer) =>
      _step(id, 'choose', {'offer_id': offer});
  Future<HsOrder> cancel(int id) => _step(id, 'cancel');
  Future<HsOrder> rate(int id, int stars, String? text) =>
      _step(id, 'rating', {'stars': stars, 'text': ?text});
  Future<HsOrder> complain(int id, String text, List<String> photos) =>
      _step(id, 'complaint', {'text': text, 'photo_ids': photos});

  /// The same job again, free: a new request for who did it.
  Future<HsOrder> repairAgain(int id, String? text, List<String> photos) =>
      _step(id, 'warranty', {'text': ?text, 'photo_ids': photos});

  /// The page to pay the job on.
  Future<String> pay(int id) async =>
      reqString(await _send('POST', '/me/home-services/orders/$id/pay'), 'url');

  // The professional.

  Future<HsMeAnswer> me() async =>
      HsMeAnswer.fromJson(await _send('GET', '/me/home-services/pro'));

  /// Applies to work with the company.
  Future<HsMeAnswer> join({
    required String name,
    required List<int> services,
    required HsPoint base,
    String? address,
    required double radiusKm,
    String? bio,
    String? photo,
    List<({String name, String id})> documents = const [],
  }) async => HsMeAnswer.fromJson(
    await _send(
      'POST',
      '/me/home-services/pro',
      body: {
        'name': name,
        'service_ids': services,
        'base': {..._at(base), 'address': ?address},
        'radius_km': radiusKm,
        'bio': ?bio,
        'photo_id': ?photo,
        'documents': [
          for (final d in documents) {'name': d.name, 'id': d.id},
        ],
      },
    ),
  );

  Future<HsMeAnswer> changeMe({
    bool? online,
    List<int>? services,
    HsPoint? base,
    String? address,
    double? radiusKm,
    String? bio,
    String? photo,
    List<String>? works,
  }) async => HsMeAnswer.fromJson(
    await _send(
      'PATCH',
      '/me/home-services/pro',
      body: {
        'online': ?online,
        'service_ids': ?services,
        if (base != null) 'base': {..._at(base), 'address': ?address},
        'radius_km': ?radiusKm,
        'bio': ?bio,
        'photo_id': ?photo,
        'work_ids': ?works,
      },
    ),
  );

  Future<void> position(HsPoint at) =>
      _send('PUT', '/me/home-services/pro/position', body: _at(at));

  Future<HsJobs> jobs() async =>
      HsJobs.fromJson(await _send('GET', '/me/home-services/pro/orders'));
  Future<HsJob> job(int id) async =>
      HsJob.fromJson(await _send('GET', '/me/home-services/pro/orders/$id'));

  Future<HsJob> offer(
    int id, {
    required String price,
    required int minutes,
    required int warrantyDays,
    String? note,
  }) async => HsJob.fromJson(
    await _send(
      'PUT',
      '/me/home-services/pro/orders/$id/offer',
      body: {
        'price': price,
        'minutes': minutes,
        'warranty_days': warrantyDays,
        'note': ?note,
      },
    ),
  );
  Future<void> withdraw(int id) =>
      _send('DELETE', '/me/home-services/pro/orders/$id/offer');
  Future<void> pass(int id) =>
      _send('POST', '/me/home-services/pro/orders/$id/pass');

  /// The job's next step; [HsStatus.cancelled] gives it back.
  Future<HsJob> move(int id, HsStatus to) async => HsJob.fromJson(
    await _send(
      'POST',
      '/me/home-services/pro/orders/$id/status',
      body: {'status': snake(to)},
    ),
  );

  Future<HsEarnings> earnings() async => HsEarnings.fromJson(
    await _send('GET', '/me/home-services/pro/earnings'),
  );

  Future<({bool pro, bool open, List<HsMessage> items})> messages(
    int id, {
    int? after,
  }) async {
    final json = await _send(
      'GET',
      '/me/home-services/orders/$id/messages',
      query: {'after': ?after},
    );
    return (
      pro: json['you'] == 'pro',
      open: boolOr(json, 'open', false),
      items: listOf(json, 'items', HsMessage.fromJson),
    );
  }

  Future<HsMessage> write(int id, String text) async => HsMessage.fromJson(
    await _send(
      'POST',
      '/me/home-services/orders/$id/messages',
      body: {'text': text},
    ),
  );
}

/// Photos of a problem, of earlier work, and a professional's papers
/// ([private]: only the company sees them): started on the API, sent in
/// chunks to the media gate. The upload's ID is the file's.
class HsUploads implements ChunkedUploads {
  HsUploads(this._api, this._gate, {this.private = false});

  final YallappApi _api;
  final MediaGate _gate;
  final bool private;

  static const _path = '/me/home-services/uploads';

  Future<ChatUpload> _post(String path, [Object? body]) async =>
      ChatUpload.fromJson(
        asJson(
          await _api.homeServices('POST', path, body: body, signedIn: true),
        ),
      );

  @override
  Future<ChatUpload> startUpload({
    required String name,
    required int size,
    required String type,
    int? durationSeconds,
  }) => _post(_path, {
    'name': name,
    'size': size,
    'type': type,
    if (private) 'document': true,
  });

  @override
  Future<ChatUpload> resumeUpload(String uploadId) =>
      _post('$_path/${Uri.encodeComponent(uploadId)}/resume');

  @override
  Future<void> completeUpload(String uploadId) => _api.homeServices(
    'POST',
    '$_path/${Uri.encodeComponent(uploadId)}/complete',
    signedIn: true,
  );

  @override
  Future<int> uploadOffset(String uploadUrl) => _gate.uploadOffset(uploadUrl);

  @override
  Future<int> sendChunk(String uploadUrl, int offset, List<int> bytes) =>
      _gate.sendChunk(uploadUrl, offset, bytes);
}
