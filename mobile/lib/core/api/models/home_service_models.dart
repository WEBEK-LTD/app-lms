import 'json.dart';
import 'taxi_models.dart' show TaxiMap;

/// 331 The home services company's models (tag HomeServices in
/// docs/api/openapi.yaml): what it does, who does it and how far they are,
/// a customer's request, the prices it gets and the job after it.

/// A place on the map.
typedef HsPoint = ({double lat, double lng});

HsPoint _point(Json json) =>
    (lat: optDouble(json, 'lat') ?? 0, lng: optDouble(json, 'lng') ?? 0);

/// An amount in the company's currency, and as it's shown.
class HsMoney {
  const HsMoney(this.amount, this.formatted);

  factory HsMoney.fromJson(Json json) =>
      HsMoney(optDouble(json, 'amount') ?? 0, reqString(json, 'formatted'));

  final double amount;
  final String formatted;
}

/// `Config.home_services`.
class HsConfig {
  const HsConfig({
    this.currency = 'USD',
    this.phone,
    this.cash = true,
    this.card = false,
    this.offerMinutes = 30,
    this.warrantyDays = 30,
    this.joining = false,
    this.documents = const [],
    this.map = const TaxiMap(),
  });

  factory HsConfig.fromJson(Json json) {
    final payment = optObject(json, 'payment', (j) => j) ?? const {};
    final joining = optObject(json, 'joining', (j) => j) ?? const {};
    return HsConfig(
      currency: optString(json, 'currency') ?? 'USD',
      phone: optString(json, 'phone'),
      cash: boolOr(payment, 'cash', true),
      card: boolOr(payment, 'card', false),
      offerMinutes: intOr(json, 'offer_minutes', 30),
      warrantyDays: intOr(json, 'warranty_days', 30),
      joining: boolOr(joining, 'on', false),
      documents: stringList(joining, 'documents'),
      map: optObject(json, 'map', TaxiMap.fromJson) ?? const TaxiMap(),
    );
  }

  final String currency;

  /// The company's number.
  final String? phone;
  final bool cash;
  final bool card;

  /// How long a request waits for prices.
  final int offerMinutes;
  final int warrantyDays;

  /// People may apply to work with the company, with these papers.
  final bool joining;
  final List<String> documents;
  final TaxiMap map;
}

class HsService {
  const HsService({
    required this.id,
    required this.name,
    required this.job,
    this.image,
    this.problems = const [],
    this.nearest,
  });

  factory HsService.fromJson(Json json) => HsService(
    id: reqInt(json, 'id'),
    name: reqString(json, 'name'),
    job: optString(json, 'job') ?? '',
    image: optString(json, 'image_url'),
    problems: stringList(json, 'problems'),
    nearest: optObject(json, 'nearest', HsPro.fromJson),
  );

  final int id;
  final String name;

  /// Who does it: "Plumber".
  final String job;
  final String? image;

  /// What people usually ask for.
  final List<String> problems;

  /// The nearest professional who does it, else the best rated.
  final HsPro? nearest;
}

typedef HsRating = ({double average, int count});

class HsPro {
  const HsPro({
    required this.id,
    required this.name,
    this.photo,
    this.services = const [],
    this.rating,
    this.jobs = 0,
    required this.position,
    this.online = true,
    this.distanceKm,
    this.minutes,
    this.byRoad = false,
  });

  factory HsPro.fromJson(Json json) => HsPro(
    id: reqInt(json, 'id'),
    name: reqString(json, 'name'),
    photo: optString(json, 'photo_url'),
    services: [
      for (final id in (json['service_ids'] as List<Object?>? ?? const []))
        if (id is num) id.toInt(),
    ],
    rating: optObject(
      json,
      'rating',
      (j) =>
          (average: optDouble(j, 'average') ?? 0, count: intOr(j, 'count', 0)),
    ),
    jobs: intOr(json, 'jobs', 0),
    position: optObject(json, 'position', _point) ?? (lat: 0, lng: 0),
    online: boolOr(json, 'online', true),
    distanceKm: optDouble(json, 'distance_km'),
    minutes: optInt(json, 'minutes'),
    byRoad: boolOr(json, 'by_road', false),
  );

  final int id;
  final String name;
  final String? photo;
  final List<int> services;

  /// Null until someone rated them.
  final HsRating? rating;
  final int jobs;

  /// About where they work from.
  final HsPoint position;
  final bool online;

  /// From the place asked for.
  final double? distanceKm;
  final int? minutes;
  final bool byRoad;
}

class HsReview {
  const HsReview({required this.name, required this.stars, this.text});

  factory HsReview.fromJson(Json json) => HsReview(
    name: optString(json, 'name') ?? '',
    stars: intOr(json, 'stars', 5),
    text: optString(json, 'text'),
  );

  final String name;
  final int stars;
  final String? text;
}

class HsProPage {
  const HsProPage({
    required this.pro,
    this.bio,
    this.works = const [],
    this.warrantyDays = 0,
    this.reviews = const [],
  });

  factory HsProPage.fromJson(Json json) => HsProPage(
    pro: HsPro.fromJson(json),
    bio: optString(json, 'bio'),
    works: stringList(json, 'works'),
    warrantyDays: intOr(json, 'warranty_days', 0),
    reviews: listOf(json, 'reviews', HsReview.fromJson),
  );

  final HsPro pro;
  final String? bio;
  final List<String> works;
  final int warrantyDays;
  final List<HsReview> reviews;
}

class HsArea {
  const HsArea({required this.name, required this.at, required this.radiusKm});

  factory HsArea.fromJson(Json json) => HsArea(
    name: optString(json, 'name') ?? '',
    at: _point(json),
    radiusKm: optDouble(json, 'radius_km') ?? 10,
  );

  final String name;
  final HsPoint at;
  final double radiusKm;
}

/// `GET /home-services/home`.
class HsFront {
  const HsFront({
    this.served = true,
    this.areas = const [],
    this.services = const [],
    this.nearest = const [],
  });

  factory HsFront.fromJson(Json json) => HsFront(
    served: boolOr(json, 'served', true),
    areas: listOf(json, 'areas', HsArea.fromJson),
    services: listOf(json, 'services', HsService.fromJson),
    nearest: listOf(json, 'nearest', HsPro.fromJson),
  );

  /// The company works at the place asked for.
  final bool served;
  final List<HsArea> areas;
  final List<HsService> services;
  final List<HsPro> nearest;
}

enum HsStatus {
  open,
  chosen,
  onTheWay,
  arrived,
  working,
  done,
  cancelled,
  expired;

  /// A professional has it and it isn't over.
  bool get busy =>
      this == chosen || this == onTheWay || this == arrived || this == working;
  bool get live => this == open || busy;

  static HsStatus from(Object? wire) =>
      enumFromSnake(HsStatus.values, wire, HsStatus.open);
}

enum HsPayment { cash, card }

class HsOffer {
  const HsOffer({
    required this.id,
    required this.price,
    required this.minutes,
    required this.warrantyDays,
    this.note,
    required this.pro,
  });

  factory HsOffer.fromJson(Json json) => HsOffer(
    id: reqInt(json, 'id'),
    price: HsMoney.fromJson(asJson(json['price'])),
    minutes: intOr(json, 'minutes', 0),
    warrantyDays: intOr(json, 'warranty_days', 0),
    note: optString(json, 'note'),
    pro: HsPro.fromJson(asJson(json['pro'])),
  );

  final int id;
  final HsMoney price;

  /// In how many minutes they can be there.
  final int minutes;
  final int warrantyDays;
  final String? note;
  final HsPro pro;
}

class HsPlace {
  const HsPlace({this.address, this.details, required this.at});

  factory HsPlace.fromJson(Json json) => HsPlace(
    address: optString(json, 'address'),
    details: optString(json, 'details'),
    at: _point(json),
  );

  final String? address;
  final String? details;
  final HsPoint at;
}

class HsComplaint {
  const HsComplaint({required this.text, required this.closed, this.reply});

  factory HsComplaint.fromJson(Json json) => HsComplaint(
    text: optString(json, 'text') ?? '',
    closed: json['status'] == 'closed',
    reply: optString(json, 'reply'),
  );

  final String text;
  final bool closed;
  final String? reply;
}

/// Where the professional is now, and when they will be there.
typedef HsLive = ({HsPoint at, DateTime? seen});

/// A customer's own request.
class HsOrder {
  const HsOrder({
    required this.id,
    required this.reference,
    required this.status,
    this.service,
    required this.problem,
    this.note,
    this.photos = const [],
    required this.place,
    this.at,
    required this.createdAt,
    this.expiresAt,
    this.offers = const [],
    this.pro,
    this.proPhone,
    this.live,
    this.price,
    this.payment = HsPayment.cash,
    this.paid = false,
    this.payable = false,
    this.cancellable = false,
    this.stars,
    this.ratable = false,
    this.warrantyDays,
    this.warrantyUntil,
    this.warrantyOpen = false,
    this.warrantyOf,
    this.complaint,
    this.lastMessageId,
  });

  factory HsOrder.fromJson(Json json) {
    final pro = optObject(json, 'pro', (j) => j);
    final warranty = optObject(json, 'warranty', (j) => j);
    return HsOrder(
      id: reqInt(json, 'id'),
      reference: optString(json, 'reference') ?? '',
      status: HsStatus.from(json['status']),
      service: optObject(json, 'service', HsService.fromJson),
      problem: optString(json, 'problem') ?? '',
      note: optString(json, 'note'),
      photos: stringList(json, 'photos'),
      place: HsPlace.fromJson(asJson(json['place'])),
      at: optDate(json, 'at'),
      createdAt: reqDate(json, 'created_at'),
      expiresAt: optDate(json, 'expires_at'),
      offers: listOf(json, 'offers', HsOffer.fromJson),
      pro: pro == null ? null : HsPro.fromJson(pro),
      proPhone: pro == null ? null : optString(pro, 'phone'),
      live: pro == null
          ? null
          : optObject(
              pro,
              'live',
              (j) => (at: _point(j), seen: optDate(j, 'at')),
            ),
      price: optObject(json, 'price', HsMoney.fromJson),
      payment: enumFrom(HsPayment.values, json['payment'], HsPayment.cash),
      paid: boolOr(json, 'paid', false),
      payable: boolOr(json, 'payable', false),
      cancellable: boolOr(json, 'cancellable', false),
      stars: optObject(json, 'rating', (j) => intOr(j, 'stars', 0)),
      ratable: boolOr(json, 'ratable', false),
      warrantyDays: warranty == null ? null : optInt(warranty, 'days'),
      warrantyUntil: warranty == null ? null : optDate(warranty, 'until'),
      warrantyOpen: warranty != null && boolOr(warranty, 'open', false),
      warrantyOf: optInt(json, 'warranty_of'),
      complaint: optObject(json, 'complaint', HsComplaint.fromJson),
      lastMessageId: optInt(json, 'last_message_id'),
    );
  }

  final int id;

  /// "H-2051".
  final String reference;
  final HsStatus status;
  final HsService? service;
  final String problem;
  final String? note;
  final List<String> photos;
  final HsPlace place;

  /// When they want it; null: as soon as possible.
  final DateTime? at;
  final DateTime createdAt;
  final DateTime? expiresAt;

  /// The nearest first.
  final List<HsOffer> offers;
  final HsPro? pro;

  /// Only while the job is under way.
  final String? proPhone;
  final HsLive? live;
  final HsMoney? price;
  final HsPayment payment;
  final bool paid;
  final bool payable;
  final bool cancellable;
  final int? stars;
  final bool ratable;
  final int? warrantyDays;
  final DateTime? warrantyUntil;
  final bool warrantyOpen;

  /// The job it repairs again, free.
  final int? warrantyOf;
  final HsComplaint? complaint;
  final int? lastMessageId;
}

class HsMessage {
  const HsMessage({
    required this.id,
    required this.fromPro,
    required this.text,
    required this.at,
  });

  factory HsMessage.fromJson(Json json) => HsMessage(
    id: reqInt(json, 'id'),
    fromPro: json['from'] == 'pro',
    text: optString(json, 'text') ?? '',
    at: reqDate(json, 'at'),
  );

  final int id;
  final bool fromPro;
  final String text;
  final DateTime at;
}
