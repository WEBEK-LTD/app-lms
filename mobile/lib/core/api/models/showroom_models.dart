import 'json.dart';

/// 260 The car showroom's models (tag Showroom in docs/api/openapi.yaml).
/// Every amount is in minor units (cents) of the showroom's currency.

/// For sale (new or used) or for rent.
enum ShowroomListing { sale, rent }

/// A car for sale's condition: new (`new` on the wire) or used.
enum ShowroomCondition {
  brandNew('new'),
  used('used');

  const ShowroomCondition(this.wire);
  final String wire;

  static ShowroomCondition from(Object? wire) =>
      wire == 'used' ? ShowroomCondition.used : ShowroomCondition.brandNew;
}

/// A car's place in the showroom.
enum ShowroomCarStatus { available, reserved, sold, rented }

/// The search's orders.
enum ShowroomSort { newest, priceAsc, priceDesc, yearDesc, mileageAsc }

/// How a rental is paid in the app: all of it, or a deposit now and the rest
/// at pick-up.
enum ShowroomPaymentMode { full, deposit }

/// Where the refundable security deposit is paid.
enum ShowroomSecurityMode { online, showroom }

enum ShowroomRentalStatus {
  awaitingPayment,
  confirmed,
  pickedUp,
  returned,
  cancelled,
}

enum ShowroomPaymentStatus { unpaid, depositPaid, paid, refundDue, refunded }

enum ShowroomSecurityStatus { none, due, held, returnDue, returned }

enum ShowroomTestDriveStatus { requested, confirmed, completed, cancelled }

/// A car offered to the showroom: `new` on the wire is [received].
enum ShowroomSellStatus {
  received,
  contacted,
  offerMade,
  bought,
  declined;

  static ShowroomSellStatus from(Object? wire) => wire == 'new'
      ? ShowroomSellStatus.received
      : enumFromSnake(values, wire, ShowroomSellStatus.received);
}

enum ShowroomInquiryKind { question, quote, callBack }

/// An inquiry's state: `new` on the wire is [waiting].
enum ShowroomInquiryStatus {
  waiting,
  answered,
  closed;

  static ShowroomInquiryStatus from(Object? wire) => wire == 'new'
      ? ShowroomInquiryStatus.waiting
      : enumFromSnake(values, wire, ShowroomInquiryStatus.waiting);
}

/// `Config.showroom`: the one showroom's place and hours, and what the app
/// offers. A part that is off is null.
class ShowroomConfig {
  const ShowroomConfig({
    required this.currency,
    required this.place,
    this.inquiries = true,
    this.testDrives,
    this.sellYourCar,
    this.rentals,
    this.finance,
  });

  factory ShowroomConfig.fromJson(Json json) => ShowroomConfig(
    currency: optString(json, 'currency') ?? 'USD',
    place: ShowroomPlace.fromJson(
      asJson(json['showroom'] ?? const <String, dynamic>{}),
    ),
    inquiries: boolOr(json, 'inquiries', true),
    testDrives: optObject(json, 'test_drives', ShowroomTestDrives.fromJson),
    sellYourCar: optObject(json, 'sell_your_car', ShowroomSellYourCar.fromJson),
    rentals: optObject(json, 'rentals', ShowroomRentals.fromJson),
    finance: optObject(json, 'finance', ShowroomFinance.fromJson),
  );

  final String currency;
  final ShowroomPlace place;

  /// Questions, quote and call-back requests.
  final bool inquiries;
  final ShowroomTestDrives? testDrives;
  final ShowroomSellYourCar? sellYourCar;

  /// Null: cars for rent are shown without booking.
  final ShowroomRentals? rentals;

  /// The monthly instalment estimate (not a finance offer).
  final ShowroomFinance? finance;
}

class ShowroomPlace {
  const ShowroomPlace({
    this.name,
    this.address,
    this.city,
    this.lat,
    this.lng,
    this.phone,
    this.whatsapp,
    this.email,
    this.opens = '09:00',
    this.closes = '21:00',
    this.closedDays = const [],
    this.timeZone = 'UTC',
  });

  factory ShowroomPlace.fromJson(Json json) => ShowroomPlace(
    name: optString(json, 'name'),
    address: optString(json, 'address'),
    city: optString(json, 'city'),
    lat: optDouble(json, 'lat'),
    lng: optDouble(json, 'lng'),
    phone: optString(json, 'phone'),
    whatsapp: optString(json, 'whatsapp'),
    email: optString(json, 'email'),
    opens: optString(json, 'opens') ?? '09:00',
    closes: optString(json, 'closes') ?? '21:00',
    closedDays: _ints(json['closed_days']),
    timeZone: optString(json, 'time_zone') ?? 'UTC',
  );

  final String? name;
  final String? address;
  final String? city;
  final double? lat;
  final double? lng;
  final String? phone;
  final String? whatsapp;
  final String? email;

  /// "09:00" to "21:00", the showroom's local time.
  final String opens;
  final String closes;

  /// 0 Sunday … 6 Saturday.
  final List<int> closedDays;
  final String timeZone;

  /// Whether [day] is a weekday the showroom is closed.
  bool closedOn(DateTime day) => closedDays.contains(day.weekday % 7);

  /// "Street, City", or what there is of it.
  String? get where {
    final parts = [
      for (final part in [address, city])
        if (part != null && part.trim().isNotEmpty) part.trim(),
    ];
    return parts.isEmpty ? null : parts.join(', ');
  }
}

class ShowroomTestDrives {
  const ShowroomTestDrives({
    this.minutes = 30,
    this.daysAhead = 14,
    this.note,
  });

  factory ShowroomTestDrives.fromJson(Json json) => ShowroomTestDrives(
    minutes: intOr(json, 'minutes', 30),
    daysAhead: intOr(json, 'days_ahead', 14),
    note: optString(json, 'note'),
  );

  final int minutes;
  final int daysAhead;

  /// "Bring a valid driving licence."
  final String? note;
}

class ShowroomSellYourCar {
  const ShowroomSellYourCar({this.note, this.maxPhotos = 12});

  factory ShowroomSellYourCar.fromJson(Json json) => ShowroomSellYourCar(
    note: optString(json, 'note'),
    maxPhotos: intOr(json, 'max_photos', 12),
  );

  final String? note;
  final int maxPhotos;
}

/// The refundable security deposit, apart from the rental.
class ShowroomSecurity {
  const ShowroomSecurity({
    required this.mode,
    required this.cents,
    required this.returnDays,
  });

  factory ShowroomSecurity.fromJson(Json json) => ShowroomSecurity(
    mode: enumFrom(
      ShowroomSecurityMode.values,
      json['mode'],
      ShowroomSecurityMode.showroom,
    ),
    cents: intOr(json, 'cents', 0),
    returnDays: intOr(json, 'return_days', 0),
  );

  final ShowroomSecurityMode mode;
  final int cents;

  /// Given back within this many days of the return.
  final int returnDays;
}

class ShowroomRentals {
  const ShowroomRentals({
    this.paymentMode = ShowroomPaymentMode.full,
    this.depositPercent,
    this.depositCents,
    this.security,
    this.minDays = 1,
    this.maxDays = 30,
    this.daysAhead = 90,
    this.insurancePerDayCents,
    this.deliveryCents,
    this.cancelHours = 0,
    this.terms,
  });

  factory ShowroomRentals.fromJson(Json json) {
    final deposit = json['deposit'] is Map ? asJson(json['deposit']) : null;
    return ShowroomRentals(
      paymentMode: enumFrom(
        ShowroomPaymentMode.values,
        json['payment_mode'],
        ShowroomPaymentMode.full,
      ),
      depositPercent: deposit == null || deposit['kind'] != 'percent'
          ? null
          : optInt(deposit, 'percent'),
      depositCents: deposit == null || deposit['kind'] != 'fixed'
          ? null
          : optInt(deposit, 'cents'),
      security: optObject(json, 'security', ShowroomSecurity.fromJson),
      minDays: intOr(json, 'min_days', 1),
      maxDays: intOr(json, 'max_days', 30),
      daysAhead: intOr(json, 'days_ahead', 90),
      insurancePerDayCents: optInt(json, 'insurance_per_day_cents'),
      deliveryCents: optInt(json, 'delivery_cents'),
      cancelHours: intOr(json, 'cancel_hours', 0),
      terms: optString(json, 'terms'),
    );
  }

  final ShowroomPaymentMode paymentMode;

  /// With [ShowroomPaymentMode.deposit]: a percent of the total, or a fixed
  /// amount.
  final int? depositPercent;
  final int? depositCents;
  final ShowroomSecurity? security;
  final int minDays;
  final int maxDays;
  final int daysAhead;

  /// Null when no insurance is offered.
  final int? insurancePerDayCents;

  /// Null: pick-up at the showroom only.
  final int? deliveryCents;
  final int cancelHours;
  final String? terms;
}

class ShowroomFinance {
  const ShowroomFinance({
    required this.ratePercent,
    required this.downPercent,
    required this.months,
  });

  factory ShowroomFinance.fromJson(Json json) => ShowroomFinance(
    ratePercent: optDouble(json, 'rate_percent') ?? 0,
    downPercent: intOr(json, 'down_percent', 0),
    months: _ints(json['months']),
  );

  final double ratePercent;
  final int downPercent;
  final List<int> months;
}

/// A car in a list.
class ShowroomCar {
  const ShowroomCar({
    required this.id,
    required this.listing,
    required this.condition,
    required this.title,
    required this.make,
    required this.model,
    required this.year,
    required this.currency,
    this.trim,
    this.body = 'sedan',
    this.fuel = 'petrol',
    this.transmission = 'automatic',
    this.mileageKm = 0,
    this.colour,
    this.reference,
    this.priceCents,
    this.negotiable = false,
    this.dailyCents,
    this.weeklyCents,
    this.photo,
    this.status = ShowroomCarStatus.available,
    this.featured = false,
    this.saved = false,
  });

  factory ShowroomCar.fromJson(Json json) => ShowroomCar(
    id: reqInt(json, 'id'),
    listing: enumFrom(
      ShowroomListing.values,
      json['listing'],
      ShowroomListing.sale,
    ),
    condition: ShowroomCondition.from(json['condition']),
    title: optString(json, 'title') ?? '',
    make: optString(json, 'make') ?? '',
    model: optString(json, 'model') ?? '',
    year: intOr(json, 'year', 0),
    trim: optString(json, 'trim'),
    body: optString(json, 'body') ?? 'sedan',
    fuel: optString(json, 'fuel') ?? 'petrol',
    transmission: optString(json, 'transmission') ?? 'automatic',
    mileageKm: intOr(json, 'mileage_km', 0),
    colour: optString(json, 'colour'),
    reference: optString(json, 'reference'),
    currency: optString(json, 'currency') ?? 'USD',
    priceCents: optInt(json, 'price_cents'),
    negotiable: boolOr(json, 'negotiable', false),
    dailyCents: optInt(json, 'daily_cents'),
    weeklyCents: optInt(json, 'weekly_cents'),
    photo: optString(json, 'photo'),
    status: enumFrom(
      ShowroomCarStatus.values,
      json['status'],
      ShowroomCarStatus.available,
    ),
    featured: boolOr(json, 'featured', false),
    saved: boolOr(json, 'saved', false),
  );

  final int id;
  final ShowroomListing listing;
  final ShowroomCondition condition;

  /// "Toyota Land Cruiser".
  final String title;
  final String make;
  final String model;
  final int year;
  final String? trim;
  final String body;
  final String fuel;
  final String transmission;
  final int mileageKm;
  final String? colour;

  /// The showroom's stock number.
  final String? reference;
  final String currency;

  /// A car for sale's price.
  final int? priceCents;
  final bool negotiable;

  /// A car for rent's price per day, and per week when cheaper.
  final int? dailyCents;
  final int? weeklyCents;
  final String? photo;
  final ShowroomCarStatus status;
  final bool featured;

  /// Saved by the person signed in.
  final bool saved;

  bool get forRent => listing == ShowroomListing.rent;
}

class ShowroomInspectionPart {
  const ShowroomInspectionPart({required this.name, required this.score});

  factory ShowroomInspectionPart.fromJson(Json json) => ShowroomInspectionPart(
    name: optString(json, 'name') ?? '',
    score: intOr(json, 'score', 0),
  );

  final String name;

  /// 0–100.
  final int score;
}

/// A used car's inspection at the showroom.
class ShowroomInspection {
  const ShowroomInspection({
    required this.score,
    this.date,
    this.notes,
    this.parts = const [],
  });

  factory ShowroomInspection.fromJson(Json json) => ShowroomInspection(
    score: intOr(json, 'score', 0),
    date: optString(json, 'date'),
    notes: optString(json, 'notes'),
    parts: listOf(json, 'parts', ShowroomInspectionPart.fromJson),
  );

  final int score;

  /// `yyyy-MM-dd`.
  final String? date;
  final String? notes;
  final List<ShowroomInspectionPart> parts;
}

class ShowroomInstalment {
  const ShowroomInstalment({required this.months, required this.monthlyCents});

  factory ShowroomInstalment.fromJson(Json json) => ShowroomInstalment(
    months: intOr(json, 'months', 0),
    monthlyCents: intOr(json, 'monthly_cents', 0),
  );

  final int months;
  final int monthlyCents;
}

/// The monthly instalment estimate of a car for sale.
class ShowroomCarFinance {
  const ShowroomCarFinance({
    required this.ratePercent,
    required this.downPercent,
    required this.downCents,
    required this.terms,
  });

  factory ShowroomCarFinance.fromJson(Json json) => ShowroomCarFinance(
    ratePercent: optDouble(json, 'rate_percent') ?? 0,
    downPercent: intOr(json, 'down_percent', 0),
    downCents: intOr(json, 'down_cents', 0),
    terms: listOf(json, 'months', ShowroomInstalment.fromJson),
  );

  final double ratePercent;
  final int downPercent;
  final int downCents;
  final List<ShowroomInstalment> terms;
}

/// A car's page.
class ShowroomCarDetail {
  const ShowroomCarDetail({
    required this.car,
    this.photos = const [],
    this.description,
    this.features = const [],
    this.engine,
    this.horsepower,
    this.seats,
    this.doors,
    this.drive,
    this.inspection,
    this.warrantyMonths,
    this.finance,
    this.canInquire = false,
    this.canTestDrive = false,
    this.canRent = false,
    this.similar = const [],
  });

  factory ShowroomCarDetail.fromJson(Json json) {
    final can = asJson(json['can'] ?? const <String, dynamic>{});
    return ShowroomCarDetail(
      car: ShowroomCar.fromJson(json),
      photos: stringList(json, 'photos'),
      description: optString(json, 'description'),
      features: stringList(json, 'features'),
      engine: optString(json, 'engine'),
      horsepower: optInt(json, 'horsepower'),
      seats: optInt(json, 'seats'),
      doors: optInt(json, 'doors'),
      drive: optString(json, 'drive'),
      inspection: optObject(json, 'inspection', ShowroomInspection.fromJson),
      warrantyMonths: optInt(json, 'warranty_months'),
      finance: optObject(json, 'finance', ShowroomCarFinance.fromJson),
      canInquire: boolOr(can, 'inquire', false),
      canTestDrive: boolOr(can, 'test_drive', false),
      canRent: boolOr(can, 'rent', false),
      similar: listOf(json, 'similar', ShowroomCar.fromJson),
    );
  }

  final ShowroomCar car;
  final List<String> photos;
  final String? description;
  final List<String> features;
  final String? engine;
  final int? horsepower;
  final int? seats;
  final int? doors;

  /// `fwd`, `rwd` or `awd`.
  final String? drive;
  final ShowroomInspection? inspection;
  final int? warrantyMonths;
  final ShowroomCarFinance? finance;
  final bool canInquire;
  final bool canTestDrive;
  final bool canRent;
  final List<ShowroomCar> similar;

  int get id => car.id;
}

/// One choice of the search, with how many cars have it.
class ShowroomCount {
  const ShowroomCount({required this.id, required this.count});

  factory ShowroomCount.fromJson(Json json) => ShowroomCount(
    id: optString(json, 'id') ?? optString(json, 'name') ?? '',
    count: intOr(json, 'count', 0),
  );

  final String id;
  final int count;
}

class ShowroomMake {
  const ShowroomMake({
    required this.name,
    required this.count,
    this.models = const [],
  });

  factory ShowroomMake.fromJson(Json json) => ShowroomMake(
    name: optString(json, 'name') ?? '',
    count: intOr(json, 'count', 0),
    models: listOf(json, 'models', ShowroomCount.fromJson),
  );

  final String name;
  final int count;

  /// Each model's name is its [ShowroomCount.id].
  final List<ShowroomCount> models;
}

/// From the lowest to the highest.
class ShowroomRange {
  const ShowroomRange(this.min, this.max);

  static ShowroomRange? tryParse(Object? value) {
    if (value is! Map) return null;
    final json = asJson(value);
    final min = optInt(json, 'min');
    final max = optInt(json, 'max');
    return min == null || max == null ? null : ShowroomRange(min, max);
  }

  final int min;
  final int max;
}

/// The search's choices (`GET /showroom/filters`).
class ShowroomFilters {
  const ShowroomFilters({
    this.newCount = 0,
    this.usedCount = 0,
    this.rentCount = 0,
    this.makes = const [],
    this.bodies = const [],
    this.fuels = const [],
    this.transmissions = const [],
    this.colours = const [],
    this.years,
    this.price,
    this.daily,
    this.mileageMax,
    this.sorts = ShowroomSort.values,
  });

  factory ShowroomFilters.fromJson(Json json) {
    final counts = asJson(json['counts'] ?? const <String, dynamic>{});
    final sorts = [
      for (final s in json['sorts'] is List ? json['sorts'] as List : const [])
        ?enumOrNull(ShowroomSort.values, s),
    ];
    return ShowroomFilters(
      newCount: intOr(counts, 'new', 0),
      usedCount: intOr(counts, 'used', 0),
      rentCount: intOr(counts, 'rent', 0),
      makes: listOf(json, 'makes', ShowroomMake.fromJson),
      bodies: listOf(json, 'bodies', ShowroomCount.fromJson),
      fuels: listOf(json, 'fuels', ShowroomCount.fromJson),
      transmissions: listOf(json, 'transmissions', ShowroomCount.fromJson),
      colours: listOf(json, 'colours', ShowroomCount.fromJson),
      years: ShowroomRange.tryParse(json['years']),
      price: ShowroomRange.tryParse(json['price']),
      daily: ShowroomRange.tryParse(json['daily']),
      mileageMax: optInt(json, 'mileage_max'),
      sorts: sorts.isEmpty ? ShowroomSort.values : sorts,
    );
  }

  final int newCount;
  final int usedCount;
  final int rentCount;
  final List<ShowroomMake> makes;
  final List<ShowroomCount> bodies;
  final List<ShowroomCount> fuels;
  final List<ShowroomCount> transmissions;
  final List<ShowroomCount> colours;
  final ShowroomRange? years;
  final ShowroomRange? price;
  final ShowroomRange? daily;
  final int? mileageMax;
  final List<ShowroomSort> sorts;

  int get saleCount => newCount + usedCount;
}

/// One search of the showroom's cars (`GET /showroom/vehicles`). Equal
/// searches are the same list.
class ShowroomQuery {
  const ShowroomQuery({
    this.listing,
    this.condition,
    this.makes = const [],
    this.model,
    this.bodies = const [],
    this.fuels = const [],
    this.transmission,
    this.yearMin,
    this.yearMax,
    this.priceMin,
    this.priceMax,
    this.mileageMax,
    this.search = '',
    this.featured = false,
    this.sort = ShowroomSort.newest,
  });

  final ShowroomListing? listing;

  /// Cars for sale only.
  final ShowroomCondition? condition;
  final List<String> makes;
  final String? model;
  final List<String> bodies;
  final List<String> fuels;
  final String? transmission;
  final int? yearMin;
  final int? yearMax;

  /// In cents: a car for sale's price, or a car for rent's daily rate.
  final int? priceMin;
  final int? priceMax;
  final int? mileageMax;
  final String search;
  final bool featured;
  final ShowroomSort sort;

  /// How many of the filter sheet's choices are made (for its badge).
  int get filterCount =>
      (makes.isEmpty ? 0 : 1) +
      (model == null ? 0 : 1) +
      (bodies.isEmpty ? 0 : 1) +
      (fuels.isEmpty ? 0 : 1) +
      (transmission == null ? 0 : 1) +
      (yearMin == null && yearMax == null ? 0 : 1) +
      (priceMin == null && priceMax == null ? 0 : 1) +
      (mileageMax == null ? 0 : 1);

  /// The request's query, page [page].
  Map<String, dynamic> toQuery({int page = 1, int perPage = 20}) => {
    'listing': ?listing?.name,
    if (listing != ShowroomListing.rent && condition != null)
      'condition': condition!.wire,
    if (makes.isNotEmpty) 'make': makes.join(','),
    'model': ?model,
    if (bodies.isNotEmpty) 'body': bodies.join(','),
    if (fuels.isNotEmpty) 'fuel': fuels.join(','),
    'transmission': ?transmission,
    'year_min': ?yearMin,
    'year_max': ?yearMax,
    'price_min': ?priceMin,
    'price_max': ?priceMax,
    'mileage_max': ?mileageMax,
    if (search.trim().isNotEmpty) 'q': search.trim(),
    if (featured) 'featured': true,
    if (sort != ShowroomSort.newest) 'sort': snake(sort),
    'page': page,
    'per_page': perPage,
  };

  ShowroomQuery copyWith({
    ShowroomListing? listing,
    bool clearListing = false,
    ShowroomCondition? condition,
    bool clearCondition = false,
    String? search,
    ShowroomSort? sort,
  }) => ShowroomQuery(
    listing: clearListing ? null : (listing ?? this.listing),
    condition: clearCondition ? null : (condition ?? this.condition),
    makes: makes,
    model: model,
    bodies: bodies,
    fuels: fuels,
    transmission: transmission,
    yearMin: yearMin,
    yearMax: yearMax,
    priceMin: priceMin,
    priceMax: priceMax,
    mileageMax: mileageMax,
    search: search ?? this.search,
    featured: featured,
    sort: sort ?? this.sort,
  );

  /// The same search with the filter sheet's choices.
  ShowroomQuery withFilters({
    List<String> makes = const [],
    String? model,
    List<String> bodies = const [],
    List<String> fuels = const [],
    String? transmission,
    int? yearMin,
    int? yearMax,
    int? priceMin,
    int? priceMax,
    int? mileageMax,
  }) => ShowroomQuery(
    listing: listing,
    condition: condition,
    makes: makes,
    model: model,
    bodies: bodies,
    fuels: fuels,
    transmission: transmission,
    yearMin: yearMin,
    yearMax: yearMax,
    priceMin: priceMin,
    priceMax: priceMax,
    mileageMax: mileageMax,
    search: search,
    featured: featured,
    sort: sort,
  );

  String get _key => Uri(
    queryParameters: {
      for (final e in toQuery().entries) e.key: '${e.value}',
    },
  ).query;

  @override
  bool operator ==(Object other) =>
      other is ShowroomQuery && other._key == _key;

  @override
  int get hashCode => _key.hashCode;
}

/// A car for rent's taken days and the showroom's closed weekdays.
class ShowroomAvailability {
  const ShowroomAvailability({
    this.busy = const [],
    this.closedDays = const [],
    this.bookable = false,
  });

  factory ShowroomAvailability.fromJson(Json json) => ShowroomAvailability(
    busy: [
      for (final range in listOf(json, 'busy', (r) => r))
        if (parseDay(optString(range, 'from')) case final from?)
          if (parseDay(optString(range, 'to')) case final to?)
            (from: from, to: to),
    ],
    closedDays: _ints(json['closed_days']),
    bookable: boolOr(json, 'bookable', false),
  );

  /// Each taken range: from its first day up to (not including) [to], the
  /// day the car is free again.
  final List<({DateTime from, DateTime to})> busy;

  /// 0 Sunday … 6 Saturday.
  final List<int> closedDays;

  /// The car can be rented in the app now.
  final bool bookable;

  bool isBusy(DateTime day) =>
      busy.any((r) => !day.isBefore(r.from) && day.isBefore(r.to));

  bool isClosed(DateTime day) => closedDays.contains(day.weekday % 7);

  /// Whether every day from [pickup] up to [back] is free.
  bool freeBetween(DateTime pickup, DateTime back) => !busy.any(
    (r) => r.from.isBefore(back) && pickup.isBefore(r.to),
  );
}

class ShowroomSlot {
  const ShowroomSlot({required this.time, required this.free});

  factory ShowroomSlot.fromJson(Json json) => ShowroomSlot(
    time: optString(json, 'time') ?? '',
    free: boolOr(json, 'free', false),
  );

  /// "10:30", the showroom's local time.
  final String time;
  final bool free;
}

/// A day's test-drive times.
class ShowroomSlots {
  const ShowroomSlots({required this.minutes, this.slots = const []});

  factory ShowroomSlots.fromJson(Json json) => ShowroomSlots(
    minutes: intOr(json, 'minutes', 30),
    slots: listOf(json, 'slots', ShowroomSlot.fromJson),
  );

  final int minutes;
  final List<ShowroomSlot> slots;
}

/// A rental's price, as quoted or as booked.
class ShowroomPrice {
  const ShowroomPrice({
    required this.days,
    required this.dailyCents,
    required this.totalCents,
    required this.dueNowCents,
    this.weeks = 0,
    this.rentCents = 0,
    this.insuranceCents = 0,
    this.deliveryCents = 0,
    this.paymentMode = ShowroomPaymentMode.full,
    this.payNowCents = 0,
    this.atPickupCents = 0,
    this.security,
  });

  factory ShowroomPrice.fromJson(Json json) => ShowroomPrice(
    days: intOr(json, 'days', 0),
    dailyCents: intOr(json, 'daily_cents', 0),
    weeks: intOr(json, 'weeks', 0),
    rentCents: intOr(json, 'rent_cents', 0),
    insuranceCents: intOr(json, 'insurance_cents', 0),
    deliveryCents: intOr(json, 'delivery_cents', 0),
    totalCents: intOr(json, 'total_cents', 0),
    paymentMode: enumFrom(
      ShowroomPaymentMode.values,
      json['payment_mode'],
      ShowroomPaymentMode.full,
    ),
    payNowCents: intOr(json, 'pay_now_cents', 0),
    atPickupCents: intOr(json, 'at_pickup_cents', 0),
    security: optObject(json, 'security', ShowroomSecurity.fromJson),
    dueNowCents: intOr(json, 'due_now_cents', 0),
  );

  final int days;
  final int dailyCents;

  /// Whole weeks at the weekly rate.
  final int weeks;
  final int rentCents;
  final int insuranceCents;
  final int deliveryCents;

  /// Rent, insurance and delivery (the security deposit is apart).
  final int totalCents;
  final ShowroomPaymentMode paymentMode;

  /// Of the total: paid in the app, and at pick-up.
  final int payNowCents;
  final int atPickupCents;
  final ShowroomSecurity? security;

  /// Paid in the app now: [payNowCents], plus the security deposit online.
  final int dueNowCents;
}

/// `POST /showroom/rentals/quote`.
class ShowroomQuote {
  const ShowroomQuote({
    required this.price,
    required this.currency,
    this.available = true,
    this.terms,
  });

  factory ShowroomQuote.fromJson(Json json) => ShowroomQuote(
    price: ShowroomPrice.fromJson(json),
    currency: optString(json, 'currency') ?? 'USD',
    available: boolOr(json, 'available', true),
    terms: optString(json, 'terms'),
  );

  final ShowroomPrice price;
  final String currency;

  /// The car is free those days now.
  final bool available;
  final String? terms;
}

/// The car as a rental, test drive or inquiry keeps it.
class ShowroomBookedCar {
  const ShowroomBookedCar({
    required this.title,
    this.id,
    this.year = 0,
    this.photo,
  });

  factory ShowroomBookedCar.fromJson(Json json) => ShowroomBookedCar(
    id: optInt(json, 'id'),
    title: optString(json, 'title') ?? '',
    year: intOr(json, 'year', 0),
    photo: optString(json, 'photo'),
  );

  /// Null once the showroom deleted the car.
  final int? id;
  final String title;
  final int year;
  final String? photo;

  /// "2023 Toyota Land Cruiser".
  String get name => year > 0 ? '$year $title' : title;
}

class ShowroomContact {
  const ShowroomContact({required this.name, this.phone, this.email});

  factory ShowroomContact.fromJson(Json json) => ShowroomContact(
    name: optString(json, 'name') ?? '',
    phone: optString(json, 'phone'),
    email: optString(json, 'email'),
  );

  final String name;
  final String? phone;
  final String? email;
}

class ShowroomCancellation {
  const ShowroomCancellation({required this.by, this.reason});

  factory ShowroomCancellation.fromJson(Json json) => ShowroomCancellation(
    by: optString(json, 'by') ?? 'customer',
    reason: optString(json, 'reason'),
  );

  /// `customer`, `showroom` or `unpaid` (not paid before its hold ended).
  final String by;
  final String? reason;
}

class ShowroomRental {
  const ShowroomRental({
    required this.id,
    required this.reference,
    required this.status,
    required this.car,
    required this.pickupDate,
    required this.returnDate,
    required this.currency,
    required this.price,
    this.pickupTime = '',
    this.deliveryAddress,
    this.insurance = false,
    this.paidCents = 0,
    this.refundCents = 0,
    this.dueNowCents = 0,
    this.owedAtPickupCents = 0,
    this.paymentStatus = ShowroomPaymentStatus.unpaid,
    this.securityStatus = ShowroomSecurityStatus.none,
    this.holdUntil,
    this.canPay = false,
    this.canCancel = false,
    this.cancellation,
  });

  factory ShowroomRental.fromJson(Json json) => ShowroomRental(
    id: reqInt(json, 'id'),
    reference: optString(json, 'reference') ?? '',
    status: enumFromSnake(
      ShowroomRentalStatus.values,
      json['status'],
      ShowroomRentalStatus.confirmed,
    ),
    car: ShowroomBookedCar.fromJson(
      asJson(json['vehicle'] ?? const <String, dynamic>{}),
    ),
    pickupDate: optString(json, 'pickup_date') ?? '',
    returnDate: optString(json, 'return_date') ?? '',
    pickupTime: optString(json, 'pickup_time') ?? '',
    deliveryAddress: optString(json, 'delivery_address'),
    insurance: boolOr(json, 'insurance', false),
    currency: optString(json, 'currency') ?? 'USD',
    price: ShowroomPrice.fromJson(
      asJson(json['price'] ?? const <String, dynamic>{}),
    ),
    paidCents: intOr(json, 'paid_cents', 0),
    refundCents: intOr(json, 'refund_cents', 0),
    dueNowCents: intOr(json, 'due_now_cents', 0),
    owedAtPickupCents: intOr(json, 'owed_at_pickup_cents', 0),
    paymentStatus: enumFromSnake(
      ShowroomPaymentStatus.values,
      json['payment_status'],
      ShowroomPaymentStatus.unpaid,
    ),
    securityStatus: enumFromSnake(
      ShowroomSecurityStatus.values,
      json['security_status'],
      ShowroomSecurityStatus.none,
    ),
    holdUntil: optDate(json, 'hold_until'),
    canPay: boolOr(json, 'can_pay', false),
    canCancel: boolOr(json, 'can_cancel', false),
    cancellation: optObject(
      json,
      'cancellation',
      ShowroomCancellation.fromJson,
    ),
  );

  final int id;

  /// "R-7KQ2MX".
  final String reference;
  final ShowroomRentalStatus status;
  final ShowroomBookedCar car;

  /// `yyyy-MM-dd`: the car is the customer's from the pick-up day up to the
  /// return day.
  final String pickupDate;
  final String returnDate;
  final String pickupTime;

  /// Brought here; null: picked up at the showroom.
  final String? deliveryAddress;
  final bool insurance;
  final String currency;
  final ShowroomPrice price;
  final int paidCents;
  final int refundCents;

  /// Still to pay in the app now.
  final int dueNowCents;

  /// Still to pay at the showroom on pick-up.
  final int owedAtPickupCents;
  final ShowroomPaymentStatus paymentStatus;
  final ShowroomSecurityStatus securityStatus;

  /// While waiting for payment: the car is held until then.
  final DateTime? holdUntil;
  final bool canPay;
  final bool canCancel;
  final ShowroomCancellation? cancellation;
}

class ShowroomTestDrive {
  const ShowroomTestDrive({
    required this.id,
    required this.status,
    required this.car,
    required this.date,
    required this.time,
    this.minutes = 30,
    this.note,
    this.reply,
    this.canCancel = false,
  });

  factory ShowroomTestDrive.fromJson(Json json) => ShowroomTestDrive(
    id: reqInt(json, 'id'),
    status: enumFrom(
      ShowroomTestDriveStatus.values,
      json['status'],
      ShowroomTestDriveStatus.requested,
    ),
    car: ShowroomBookedCar.fromJson(
      asJson(json['vehicle'] ?? const <String, dynamic>{}),
    ),
    date: optString(json, 'date') ?? '',
    time: optString(json, 'time') ?? '',
    minutes: intOr(json, 'minutes', 30),
    note: optString(json, 'note'),
    reply: optString(json, 'reply'),
    canCancel: boolOr(json, 'can_cancel', false),
  );

  final int id;
  final ShowroomTestDriveStatus status;
  final ShowroomBookedCar car;

  /// The showroom's local day (`yyyy-MM-dd`) and time ("10:30").
  final String date;
  final String time;
  final int minutes;
  final String? note;

  /// The showroom's word with its answer.
  final String? reply;
  final bool canCancel;
}

/// A car the person offered the showroom ("Sell your car").
class ShowroomSellRequest {
  const ShowroomSellRequest({
    required this.id,
    required this.status,
    required this.make,
    required this.model,
    required this.year,
    required this.currency,
    this.trim,
    this.mileageKm = 0,
    this.fuel,
    this.transmission,
    this.colour,
    this.askingCents,
    this.notes,
    this.photos = const [],
    this.offerCents,
    this.reply,
  });

  factory ShowroomSellRequest.fromJson(Json json) => ShowroomSellRequest(
    id: reqInt(json, 'id'),
    status: ShowroomSellStatus.from(json['status']),
    make: optString(json, 'make') ?? '',
    model: optString(json, 'model') ?? '',
    year: intOr(json, 'year', 0),
    trim: optString(json, 'trim'),
    mileageKm: intOr(json, 'mileage_km', 0),
    fuel: optString(json, 'fuel'),
    transmission: optString(json, 'transmission'),
    colour: optString(json, 'colour'),
    askingCents: optInt(json, 'asking_cents'),
    currency: optString(json, 'currency') ?? 'USD',
    notes: optString(json, 'notes'),
    photos: stringList(json, 'photos'),
    offerCents: optInt(json, 'offer_cents'),
    reply: optString(json, 'reply'),
  );

  final int id;
  final ShowroomSellStatus status;
  final String make;
  final String model;
  final int year;
  final String? trim;
  final int mileageKm;
  final String? fuel;
  final String? transmission;
  final String? colour;

  /// Null: the person asked for an offer.
  final int? askingCents;
  final String currency;
  final String? notes;
  final List<String> photos;

  /// The showroom's offer and word.
  final int? offerCents;
  final String? reply;

  /// "2019 Hyundai Tucson".
  String get name => '$year $make $model';
}

class ShowroomInquiry {
  const ShowroomInquiry({
    required this.id,
    required this.kind,
    required this.status,
    required this.message,
    this.car,
    this.reply,
    this.repliedAt,
    this.createdAt,
  });

  factory ShowroomInquiry.fromJson(Json json) => ShowroomInquiry(
    id: reqInt(json, 'id'),
    kind: enumFromSnake(
      ShowroomInquiryKind.values,
      json['kind'],
      ShowroomInquiryKind.question,
    ),
    status: ShowroomInquiryStatus.from(json['status']),
    car: optObject(json, 'vehicle', ShowroomBookedCar.fromJson),
    message: optString(json, 'message') ?? '',
    reply: optString(json, 'reply'),
    repliedAt: optDate(json, 'replied_at'),
    createdAt: optDate(json, 'created_at'),
  );

  final int id;
  final ShowroomInquiryKind kind;
  final ShowroomInquiryStatus status;

  /// Null: about the showroom.
  final ShowroomBookedCar? car;
  final String message;
  final String? reply;
  final DateTime? repliedAt;
  final DateTime? createdAt;
}

/// The showroom's payment page for what is due now.
class ShowroomPayLink {
  const ShowroomPayLink({
    required this.url,
    required this.amountCents,
    required this.currency,
  });

  factory ShowroomPayLink.fromJson(Json json) => ShowroomPayLink(
    url: reqString(json, 'url'),
    amountCents: intOr(json, 'amount_cents', 0),
    currency: optString(json, 'currency') ?? 'USD',
  );

  final String url;
  final int amountCents;
  final String currency;
}

/// A `yyyy-MM-dd` day as a local calendar day, or null.
DateTime? parseDay(String? value) {
  final m = RegExp(r'^(\d{4})-(\d{2})-(\d{2})$').firstMatch(value ?? '');
  if (m == null) return null;
  return DateTime(int.parse(m[1]!), int.parse(m[2]!), int.parse(m[3]!));
}

List<int> _ints(Object? value) => [
  if (value is List)
    for (final item in value)
      if (item is num) item.toInt(),
];
