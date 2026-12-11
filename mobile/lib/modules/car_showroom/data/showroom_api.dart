import '../../../core/api/models/json.dart';
import '../../../core/api/models/models.dart';
import '../../../core/api/yallapp_api.dart';
import '../../../core/format/dates.dart';
import '../../chat/data/chat_api.dart';

/// 260 The car showroom's endpoints of the hosted API, typed (tag Showroom
/// in docs/api/openapi.yaml). Everything goes through [YallappApi.showroom],
/// so the app's sign-in, refresh and errors are the usual ones.
class ShowroomApi {
  const ShowroomApi(this.api);

  final YallappApi api;

  Future<Json> _get(
    String path, {
    Map<String, dynamic>? query,
    bool signedIn = false,
  }) async => asJson(
    await api.showroom('GET', path, query: query, signedIn: signedIn) ??
        const <String, dynamic>{},
  );

  Future<Json> _send(
    String method,
    String path, {
    Object? body,
    bool signedIn = true,
  }) async => asJson(
    await api.showroom(method, path, body: body, signedIn: signedIn) ??
        const <String, dynamic>{},
  );

  Future<ShowroomFilters> filters({ShowroomListing? listing}) async =>
      ShowroomFilters.fromJson(
        await _get('/showroom/filters', query: {'listing': ?listing?.name}),
      );

  Future<Paged<ShowroomCar>> cars(ShowroomQuery query, {int page = 1}) async =>
      Paged.fromJson(
        await _get(
          '/showroom/vehicles',
          query: query.toQuery(page: page),
          signedIn: true,
        ),
        ShowroomCar.fromJson,
      );

  Future<ShowroomCarDetail> car(int id) async => ShowroomCarDetail.fromJson(
    await _get('/showroom/vehicles/$id', signedIn: true),
  );

  Future<ShowroomAvailability> availability(int id, {DateTime? to}) async =>
      ShowroomAvailability.fromJson(
        await _get(
          '/showroom/vehicles/$id/availability',
          query: {'to': ?(to == null ? null : isoDate(to))},
        ),
      );

  Future<ShowroomSlots> testDriveSlots(int id, DateTime day) async =>
      ShowroomSlots.fromJson(
        await _get(
          '/showroom/vehicles/$id/test-drive-slots',
          query: {'date': isoDate(day)},
        ),
      );

  /// A rental's price before booking.
  Future<ShowroomQuote> quote(ShowroomRentalAsk ask) async =>
      ShowroomQuote.fromJson(
        await _send(
          'POST',
          '/showroom/rentals/quote',
          body: ask.toJson(),
          signedIn: false,
        ),
      );

  /// Books the car; the rental waits for payment.
  Future<ShowroomRental> rent(
    ShowroomRentalAsk ask, {
    String? phone,
    String? note,
  }) async => ShowroomRental.fromJson(
    await _send(
      'POST',
      '/me/showroom/rentals',
      body: {...ask.toJson(), 'phone': ?phone, 'note': ?note},
    ),
  );

  Future<Paged<ShowroomRental>> rentals({int page = 1}) async =>
      Paged.fromJson(
        await _get(
          '/me/showroom/rentals',
          query: {'page': page, 'per_page': 20},
          signedIn: true,
        ),
        ShowroomRental.fromJson,
      );

  Future<ShowroomRental> rental(int id) async => ShowroomRental.fromJson(
    await _get('/me/showroom/rentals/$id', signedIn: true),
  );

  /// The showroom's payment page for what is due now.
  Future<ShowroomPayLink> payRental(int id) async => ShowroomPayLink.fromJson(
    await _send('POST', '/me/showroom/rentals/$id/pay'),
  );

  Future<ShowroomRental> cancelRental(int id, {String? reason}) async =>
      ShowroomRental.fromJson(
        await _send(
          'POST',
          '/me/showroom/rentals/$id/cancel',
          body: {'reason': ?reason},
        ),
      );

  Future<Paged<ShowroomTestDrive>> testDrives({
    int page = 1,
    int perPage = 20,
  }) async => Paged.fromJson(
    await _get(
      '/me/showroom/test-drives',
      query: {'page': page, 'per_page': perPage},
      signedIn: true,
    ),
    ShowroomTestDrive.fromJson,
  );

  Future<ShowroomTestDrive> bookTestDrive({
    required int carId,
    required DateTime day,
    required String time,
    String? phone,
    String? note,
  }) async => ShowroomTestDrive.fromJson(
    await _send(
      'POST',
      '/me/showroom/test-drives',
      body: {
        'vehicle_id': carId,
        'date': isoDate(day),
        'time': time,
        'phone': ?phone,
        'note': ?note,
      },
    ),
  );

  Future<ShowroomTestDrive> cancelTestDrive(int id) async =>
      ShowroomTestDrive.fromJson(
        await _send('POST', '/me/showroom/test-drives/$id/cancel'),
      );

  Future<Paged<ShowroomSellRequest>> sellRequests({int page = 1}) async =>
      Paged.fromJson(
        await _get(
          '/me/showroom/sell-requests',
          query: {'page': page, 'per_page': 20},
          signedIn: true,
        ),
        ShowroomSellRequest.fromJson,
      );

  Future<ShowroomSellRequest> sellRequest(int id) async =>
      ShowroomSellRequest.fromJson(
        await _get('/me/showroom/sell-requests/$id', signedIn: true),
      );

  /// "Sell your car": the car, its photos (sent first) and the price asked.
  Future<ShowroomSellRequest> offerCar(Json body) async =>
      ShowroomSellRequest.fromJson(
        await _send('POST', '/me/showroom/sell-requests', body: body),
      );

  Future<Paged<ShowroomInquiry>> inquiries({
    int page = 1,
    int perPage = 20,
  }) async => Paged.fromJson(
    await _get(
      '/me/showroom/inquiries',
      query: {'page': page, 'per_page': perPage},
      signedIn: true,
    ),
    ShowroomInquiry.fromJson,
  );

  Future<ShowroomInquiry> sendInquiry({
    required ShowroomInquiryKind kind,
    required String message,
    int? carId,
    String? phone,
  }) async => ShowroomInquiry.fromJson(
    await _send(
      'POST',
      '/me/showroom/inquiries',
      body: {
        'kind': snake(kind),
        'vehicle_id': ?carId,
        'message': message,
        'phone': ?phone,
      },
    ),
  );

  Future<List<ShowroomCar>> saved() async => listOf(
    await _get('/me/showroom/saved', signedIn: true),
    'items',
    ShowroomCar.fromJson,
  );

  Future<void> save(int carId, bool saved) => api.showroom(
    saved ? 'PUT' : 'DELETE',
    '/me/showroom/saved/$carId',
    signedIn: true,
  );
}

/// What a rental asks for: the car, the days, insurance and delivery.
class ShowroomRentalAsk {
  const ShowroomRentalAsk({
    required this.carId,
    required this.pickup,
    required this.back,
    this.pickupTime,
    this.insurance = false,
    this.deliveryAddress,
  });

  final int carId;
  final DateTime pickup;

  /// The day the car comes back (a return day can be the next pick-up).
  final DateTime back;
  final String? pickupTime;
  final bool insurance;
  final String? deliveryAddress;

  int get days => back.difference(pickup).inDays;

  Json toJson() => {
    'vehicle_id': carId,
    'pickup_date': isoDate(pickup),
    'return_date': isoDate(back),
    'pickup_time': ?pickupTime,
    'insurance': insurance,
    'delivery_address': ?deliveryAddress,
  };

  @override
  bool operator ==(Object other) =>
      other is ShowroomRentalAsk &&
      other.carId == carId &&
      other.pickup == pickup &&
      other.back == back &&
      other.pickupTime == pickupTime &&
      other.insurance == insurance &&
      other.deliveryAddress == deliveryAddress;

  @override
  int get hashCode =>
      Object.hash(carId, pickup, back, pickupTime, insurance, deliveryAddress);
}

/// 260 The photos of a car to sell: started on the API (`/showroom/uploads`),
/// sent in chunks to the media gate, as chat files are. The upload's ID is
/// the photo's, sent in `photo_ids`.
class ShowroomUploads implements ChunkedUploads {
  ShowroomUploads(this._api, this._gate);

  final YallappApi _api;
  final MediaGate _gate;

  @override
  Future<ChatUpload> startUpload({
    required String name,
    required int size,
    required String type,
    int? durationSeconds,
  }) async => ChatUpload.fromJson(
    asJson(
      await _api.showroom(
        'POST',
        '/showroom/uploads',
        body: {'name': name, 'size': size, 'type': type},
        signedIn: true,
      ),
    ),
  );

  @override
  Future<ChatUpload> resumeUpload(String uploadId) async => ChatUpload.fromJson(
    asJson(
      await _api.showroom(
        'POST',
        '/showroom/uploads/${Uri.encodeComponent(uploadId)}/resume',
        signedIn: true,
      ),
    ),
  );

  @override
  Future<void> completeUpload(String uploadId) => _api.showroom(
    'POST',
    '/showroom/uploads/${Uri.encodeComponent(uploadId)}/complete',
    signedIn: true,
  );

  @override
  Future<int> uploadOffset(String uploadUrl) => _gate.uploadOffset(uploadUrl);

  @override
  Future<int> sendChunk(String uploadUrl, int offset, List<int> bytes) =>
      _gate.sendChunk(uploadUrl, offset, bytes);
}
