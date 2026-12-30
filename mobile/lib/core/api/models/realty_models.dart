import 'json.dart';

/// 310 The real estate company's models (tag Realty in
/// docs/api/openapi.yaml). Every amount is in minor units (cents) of the
/// office's currency.

/// `Config.realty`: the office, and whether visits are booked in the app.
class RealtyConfig {
  const RealtyConfig({
    required this.currency,
    this.feet = false,
    this.name,
    this.address,
    this.city,
    this.phone,
    this.whatsapp,
    this.email,
    this.visits = false,
  });

  factory RealtyConfig.fromJson(Json json) => RealtyConfig(
    currency: reqString(json, 'currency'),
    feet: json['area_unit'] == 'ft2',
    name: optString(json, 'name'),
    address: optString(json, 'address'),
    city: optString(json, 'city'),
    phone: optString(json, 'phone'),
    whatsapp: optString(json, 'whatsapp'),
    email: optString(json, 'email'),
    visits: json['viewings'] != null,
  );

  final String currency;

  /// Areas in square feet, else in square metres.
  final bool feet;
  final String? name;
  final String? address;
  final String? city;
  final String? phone;
  final String? whatsapp;
  final String? email;
  final bool visits;
}

/// The instalments a project offers: a down payment, then equal ones.
class RealtyPlan {
  const RealtyPlan({
    required this.downPercent,
    required this.years,
    required this.everyMonths,
  });

  factory RealtyPlan.fromJson(Json json) => RealtyPlan(
    downPercent: reqInt(json, 'down_percent'),
    years: reqInt(json, 'years'),
    everyMonths: intOr(json, 'every_months', 3),
  );

  final int downPercent;
  final int years;
  final int everyMonths;
}

/// A price paid over some years: as the server works it out
/// (platform/web/src/lib/realty/pricing.ts `schedule`), whole units, the
/// last instalment taking what rounding left.
({int down, int each, int count}) realtySchedule(
  int priceCents, {
  required int downPercent,
  required int years,
  required int everyMonths,
}) {
  final count = downPercent >= 100 ? 0 : years * 12 ~/ everyMonths;
  if (count == 0) return (down: priceCents, each: 0, count: 0);
  final down = (priceCents * downPercent / 10000).round() * 100;
  return (
    down: down,
    each: (priceCents - down) ~/ count ~/ 100 * 100,
    count: count,
  );
}

class RealtyRange {
  const RealtyRange(this.min, this.max);

  factory RealtyRange.fromJson(Json json) =>
      RealtyRange(optDouble(json, 'min') ?? 0, optDouble(json, 'max') ?? 0);

  final double min;
  final double max;
}

class RealtyProject {
  const RealtyProject({
    required this.id,
    required this.name,
    this.city,
    this.cover,
    this.handover,
    this.plan,
    this.priceFrom,
    this.area,
    this.bedrooms,
    this.total = 0,
    this.available = 0,
  });

  factory RealtyProject.fromJson(Json json) => RealtyProject(
    id: reqInt(json, 'id'),
    name: reqString(json, 'name'),
    city: optString(json, 'city'),
    cover: optString(json, 'cover'),
    handover: optString(json, 'handover'),
    plan: optObject(json, 'plan', RealtyPlan.fromJson),
    priceFrom: optInt(json, 'price_from_cents'),
    area: optObject(json, 'area', RealtyRange.fromJson),
    bedrooms: optObject(json, 'bedrooms', RealtyRange.fromJson),
    total: intOr(json, 'units_total', 0),
    available: intOr(json, 'units_available', 0),
  );

  final int id;
  final String name;
  final String? city;
  final String? cover;

  /// "2028-06", or null for ready now.
  final String? handover;
  final RealtyPlan? plan;
  final int? priceFrom;
  final RealtyRange? area;
  final RealtyRange? bedrooms;
  final int total;
  final int available;
}

enum RealtyStatus { available, reserved, sold }

/// A home of a project as its building shows it.
class RealtyHome {
  const RealtyHome({
    required this.id,
    required this.code,
    required this.status,
    this.building,
    this.model,
    this.floor,
    this.price,
    this.area,
    this.bedrooms,
    this.bathrooms,
  });

  factory RealtyHome.fromJson(Json json) => RealtyHome(
    id: reqInt(json, 'id'),
    code: reqString(json, 'code'),
    status: enumFrom(
      RealtyStatus.values,
      json['status'],
      RealtyStatus.reserved,
    ),
    building: optInt(json, 'building_id'),
    model: optInt(json, 'model_id'),
    floor: optInt(json, 'floor'),
    price: optInt(json, 'price_cents'),
    area: optDouble(json, 'area'),
    bedrooms: optInt(json, 'bedrooms'),
    bathrooms: optInt(json, 'bathrooms'),
  );

  final int id;
  final String code;
  final RealtyStatus status;
  final int? building;
  final int? model;
  final int? floor;
  final int? price;
  final double? area;
  final int? bedrooms;
  final int? bathrooms;
}

/// The building's picture and where its storeys are, in percent of it.
class RealtyPicture {
  const RealtyPicture({
    required this.url,
    required this.top,
    required this.bottom,
    required this.left,
    required this.right,
  });

  factory RealtyPicture.fromJson(Json json) => RealtyPicture(
    url: reqString(json, 'url'),
    top: optDouble(json, 'top') ?? 0,
    bottom: optDouble(json, 'bottom') ?? 100,
    left: optDouble(json, 'left') ?? 0,
    right: optDouble(json, 'right') ?? 100,
  );

  final String url;
  final double top;
  final double bottom;
  final double left;
  final double right;
}

class RealtyBuilding {
  const RealtyBuilding({
    required this.id,
    required this.name,
    required this.floors,
  });

  factory RealtyBuilding.fromJson(Json json) => RealtyBuilding(
    id: reqInt(json, 'id'),
    name: reqString(json, 'name'),
    floors: intOr(json, 'floors', 1),
  );

  final int id;
  final String name;
  final int floors;
}

/// A room seen all around.
class RealtyRoom {
  const RealtyRoom({required this.name, required this.picture});

  factory RealtyRoom.fromJson(Json json) => RealtyRoom(
    name: optString(json, 'name') ?? '',
    picture: reqString(json, 'picture'),
  );

  final String name;
  final String picture;
}

class RealtyModel {
  const RealtyModel({
    required this.id,
    required this.name,
    this.area,
    this.bedrooms,
    this.bathrooms,
    this.photos = const [],
    this.floorPlan,
    this.rooms = const [],
  });

  factory RealtyModel.fromJson(Json json) => RealtyModel(
    id: reqInt(json, 'id'),
    name: reqString(json, 'name'),
    area: optDouble(json, 'area'),
    bedrooms: optInt(json, 'bedrooms'),
    bathrooms: optInt(json, 'bathrooms'),
    photos: stringList(json, 'photos'),
    floorPlan: optString(json, 'floor_plan'),
    rooms: listOf(json, 'rooms', RealtyRoom.fromJson),
  );

  final int id;
  final String name;
  final double? area;
  final int? bedrooms;
  final int? bathrooms;
  final List<String> photos;
  final String? floorPlan;
  final List<RealtyRoom> rooms;
}

class RealtyProjectDetail {
  const RealtyProjectDetail({
    required this.project,
    this.address,
    this.lat,
    this.lng,
    this.description,
    this.features = const [],
    this.photos = const [],
    this.video,
    this.picture,
    this.buildings = const [],
    this.models = const [],
    this.homes = const [],
  });

  factory RealtyProjectDetail.fromJson(Json json) => RealtyProjectDetail(
    project: RealtyProject.fromJson(json),
    address: optString(json, 'address'),
    lat: optDouble(json, 'lat'),
    lng: optDouble(json, 'lng'),
    description: optString(json, 'description'),
    features: stringList(json, 'features'),
    photos: stringList(json, 'photos'),
    video: optString(json, 'video'),
    picture: optObject(json, 'picture', RealtyPicture.fromJson),
    buildings: listOf(json, 'buildings', RealtyBuilding.fromJson),
    models: listOf(json, 'models', RealtyModel.fromJson),
    homes: listOf(json, 'units', RealtyHome.fromJson),
  );

  final RealtyProject project;
  final String? address;
  final double? lat;
  final double? lng;
  final String? description;
  final List<String> features;
  final List<String> photos;
  final String? video;
  final RealtyPicture? picture;
  final List<RealtyBuilding> buildings;
  final List<RealtyModel> models;
  final List<RealtyHome> homes;

  /// A building's storeys with homes, from the top; null: homes in none.
  List<int> floorsOf(int? building) => {
    for (final h in homes)
      if (h.building == building && h.floor != null) h.floor!,
  }.toList()..sort((a, b) => b - a);
}

/// A home as the lists show it: a project's, or a property by itself.
class RealtyUnit {
  const RealtyUnit({
    required this.id,
    required this.code,
    this.title,
    this.type,
    this.forRent = false,
    this.status = RealtyStatus.available,
    this.price,
    this.area,
    this.bedrooms,
    this.bathrooms,
    this.floor,
    this.city,
    this.cover,
    this.projectId,
    this.projectName,
    this.hasTour = false,
    this.saved = false,
  });

  factory RealtyUnit.fromJson(Json json) {
    final project = optObject(json, 'project', (p) => p);
    return RealtyUnit(
      id: reqInt(json, 'id'),
      code: reqString(json, 'code'),
      title: optString(json, 'title'),
      type: optString(json, 'type'),
      forRent: json['purpose'] == 'rent',
      status: enumFrom(
        RealtyStatus.values,
        json['status'],
        RealtyStatus.reserved,
      ),
      price: optInt(json, 'price_cents'),
      area: optDouble(json, 'area'),
      bedrooms: optInt(json, 'bedrooms'),
      bathrooms: optInt(json, 'bathrooms'),
      floor: optInt(json, 'floor'),
      city: optString(json, 'city'),
      cover: optString(json, 'cover'),
      projectId: project == null ? null : optInt(project, 'id'),
      projectName: project == null ? null : optString(project, 'name'),
      hasTour: boolOr(json, 'has_tour', false),
      saved: boolOr(json, 'saved', false),
    );
  }

  final int id;
  final String code;
  final String? title;
  final String? type;
  final bool forRent;
  final RealtyStatus status;
  final int? price;
  final double? area;
  final int? bedrooms;
  final int? bathrooms;
  final int? floor;
  final String? city;
  final String? cover;
  final int? projectId;
  final String? projectName;
  final bool hasTour;
  final bool saved;
}

class RealtyUnitDetail {
  const RealtyUnitDetail({
    required this.unit,
    this.model,
    this.description,
    this.features = const [],
    this.photos = const [],
    this.floorPlan,
    this.rooms = const [],
    this.video,
    this.address,
    this.lat,
    this.lng,
    this.handover,
    this.plan,
  });

  factory RealtyUnitDetail.fromJson(Json json) => RealtyUnitDetail(
    unit: RealtyUnit.fromJson(json),
    model: optString(json, 'model'),
    description: optString(json, 'description'),
    features: stringList(json, 'features'),
    photos: stringList(json, 'photos'),
    floorPlan: optString(json, 'floor_plan'),
    rooms: listOf(json, 'rooms', RealtyRoom.fromJson),
    video: optString(json, 'video'),
    address: optString(json, 'address'),
    lat: optDouble(json, 'lat'),
    lng: optDouble(json, 'lng'),
    handover: optString(json, 'handover'),
    plan: optObject(json, 'plan', RealtyPlan.fromJson),
  );

  final RealtyUnit unit;
  final String? model;
  final String? description;
  final List<String> features;
  final List<String> photos;
  final String? floorPlan;
  final List<RealtyRoom> rooms;
  final String? video;
  final String? address;
  final double? lat;
  final double? lng;
  final String? handover;
  final RealtyPlan? plan;
}

/// What the search offers: only what there is.
class RealtyFilters {
  const RealtyFilters({
    this.sale = false,
    this.rent = false,
    this.types = const [],
    this.cities = const [],
    this.minPrice,
    this.maxPrice,
    this.bedrooms = 0,
  });

  factory RealtyFilters.fromJson(Json json) {
    final purposes = stringList(json, 'purposes');
    final price = optObject(json, 'price', (p) => p);
    return RealtyFilters(
      sale: purposes.contains('sale'),
      rent: purposes.contains('rent'),
      types: stringList(json, 'types'),
      cities: stringList(json, 'cities'),
      minPrice: price == null ? null : optInt(price, 'min_cents'),
      maxPrice: price == null ? null : optInt(price, 'max_cents'),
      bedrooms: intOr(json, 'bedrooms', 0),
    );
  }

  final bool sale;
  final bool rent;
  final List<String> types;
  final List<String> cities;
  final int? minPrice;
  final int? maxPrice;
  final int bedrooms;
}

class RealtyFront {
  const RealtyFront({
    this.projects = const [],
    this.properties = const [],
    this.filters = const RealtyFilters(),
  });

  factory RealtyFront.fromJson(Json json) => RealtyFront(
    projects: listOf(json, 'projects', RealtyProject.fromJson),
    properties: listOf(json, 'properties', RealtyUnit.fromJson),
    filters:
        optObject(json, 'filters', RealtyFilters.fromJson) ??
        const RealtyFilters(),
  );

  final List<RealtyProject> projects;
  final List<RealtyUnit> properties;
  final RealtyFilters filters;
}

enum RealtySort { newest, priceLow, priceHigh, area }

/// One search, as the server reads it.
class RealtyQuery {
  const RealtyQuery({
    this.text = '',
    this.purpose,
    this.type,
    this.city,
    this.maxPrice,
    this.bedrooms,
    this.sort = RealtySort.newest,
  });

  final String text;

  /// `sale` or `rent`; null: both.
  final String? purpose;
  final String? type;
  final String? city;
  final int? maxPrice;
  final int? bedrooms;
  final RealtySort sort;

  Map<String, dynamic> toQuery({int page = 1}) => {
    if (text.trim().isNotEmpty) 'q': text.trim(),
    'purpose': ?purpose,
    'type': ?type,
    'city': ?city,
    'max_cents': ?maxPrice,
    'bedrooms': ?bedrooms,
    if (sort != RealtySort.newest) 'sort': snake(sort),
    'page': page,
    'per_page': 20,
  };

  RealtyQuery copyWith({
    String? text,
    String? Function()? purpose,
    String? Function()? type,
    String? Function()? city,
    int? Function()? maxPrice,
    int? Function()? bedrooms,
    RealtySort? sort,
  }) => RealtyQuery(
    text: text ?? this.text,
    purpose: purpose == null ? this.purpose : purpose(),
    type: type == null ? this.type : type(),
    city: city == null ? this.city : city(),
    maxPrice: maxPrice == null ? this.maxPrice : maxPrice(),
    bedrooms: bedrooms == null ? this.bedrooms : bedrooms(),
    sort: sort ?? this.sort,
  );

  /// How many of the sheet's choices are made.
  int get choices =>
      [type, city, maxPrice, bedrooms].nonNulls.length +
      (sort == RealtySort.newest ? 0 : 1);

  @override
  bool operator ==(Object other) =>
      other is RealtyQuery &&
      other.text == text &&
      other.purpose == purpose &&
      other.type == type &&
      other.city == city &&
      other.maxPrice == maxPrice &&
      other.bedrooms == bedrooms &&
      other.sort == sort;

  @override
  int get hashCode =>
      Object.hash(text, purpose, type, city, maxPrice, bedrooms, sort);
}

class RealtySlot {
  const RealtySlot({required this.time, required this.free});

  factory RealtySlot.fromJson(Json json) => RealtySlot(
    time: reqString(json, 'time'),
    free: boolOr(json, 'free', false),
  );

  final String time;
  final bool free;
}

/// A day visits are taken on, with its times.
class RealtyDay {
  const RealtyDay({required this.date, required this.slots});

  factory RealtyDay.fromJson(Json json) => RealtyDay(
    date: reqString(json, 'date'),
    slots: listOf(json, 'slots', RealtySlot.fromJson),
  );

  final String date;
  final List<RealtySlot> slots;
}

enum RealtyVisitStatus { requested, confirmed, done, missed, cancelled }

class RealtyVisit {
  const RealtyVisit({
    required this.id,
    required this.what,
    required this.at,
    required this.status,
    this.unitId,
    this.projectId,
    this.canCancel = false,
  });

  factory RealtyVisit.fromJson(Json json) => RealtyVisit(
    id: reqInt(json, 'id'),
    what: optString(json, 'what') ?? '',
    at: reqDate(json, 'at').toLocal(),
    status: enumFrom(
      RealtyVisitStatus.values,
      json['status'],
      RealtyVisitStatus.requested,
    ),
    unitId: optInt(json, 'unit_id'),
    projectId: optInt(json, 'project_id'),
    canCancel: boolOr(json, 'can_cancel', false),
  );

  final int id;
  final String what;
  final DateTime at;
  final RealtyVisitStatus status;
  final int? unitId;
  final int? projectId;
  final bool canCancel;
}

class RealtyPayment {
  const RealtyPayment({
    required this.seq,
    required this.dueOn,
    required this.amount,
    this.paid = false,
    this.late = false,
  });

  factory RealtyPayment.fromJson(Json json) => RealtyPayment(
    seq: intOr(json, 'seq', 0),
    dueOn: reqString(json, 'due_on'),
    amount: reqInt(json, 'amount_cents'),
    paid: boolOr(json, 'paid', false),
    late: boolOr(json, 'late', false),
  );

  /// 0 is the down payment.
  final int seq;
  final String dueOn;
  final int amount;
  final bool paid;
  final bool late;
}

class RealtyContract {
  const RealtyContract({
    required this.id,
    required this.number,
    required this.signed,
    required this.unit,
    required this.price,
    this.unitId,
    this.project,
    this.place,
    this.area,
    this.clientName = '',
    this.terms,
    this.signedAt,
    this.signedName,
    this.paid = 0,
    this.left = 0,
    this.late = 0,
    this.nextOn,
    this.nextAmount,
    this.payments = const [],
  });

  factory RealtyContract.fromJson(Json json) {
    final next = optObject(json, 'next', (n) => n);
    return RealtyContract(
      id: reqInt(json, 'id'),
      number: reqString(json, 'number'),
      signed: json['status'] == 'signed',
      unit: reqString(json, 'unit'),
      unitId: optInt(json, 'unit_id'),
      project: optString(json, 'project'),
      place: optString(json, 'place'),
      area: optDouble(json, 'area'),
      clientName: optString(json, 'client_name') ?? '',
      price: reqInt(json, 'price_cents'),
      terms: optString(json, 'terms'),
      signedAt: optDate(json, 'signed_at')?.toLocal(),
      signedName: optString(json, 'signed_name'),
      paid: intOr(json, 'paid_cents', 0),
      left: intOr(json, 'left_cents', 0),
      late: intOr(json, 'late', 0),
      nextOn: next == null ? null : optString(next, 'due_on'),
      nextAmount: next == null ? null : optInt(next, 'amount_cents'),
      payments: listOf(json, 'payments', RealtyPayment.fromJson),
    );
  }

  final int id;
  final String number;

  /// Agreed to; else it waits for the person to read it.
  final bool signed;
  final String unit;
  final int? unitId;
  final String? project;
  final String? place;
  final double? area;
  final String clientName;
  final int price;
  final String? terms;
  final DateTime? signedAt;
  final String? signedName;
  final int paid;
  final int left;
  final int late;
  final String? nextOn;
  final int? nextAmount;
  final List<RealtyPayment> payments;
}

/// The person's visits and contracts.
class RealtyMine {
  const RealtyMine({this.visits = const [], this.contracts = const []});

  factory RealtyMine.fromJson(Json json) => RealtyMine(
    visits: listOf(json, 'viewings', RealtyVisit.fromJson),
    contracts: listOf(json, 'contracts', RealtyContract.fromJson),
  );

  final List<RealtyVisit> visits;
  final List<RealtyContract> contracts;
}
