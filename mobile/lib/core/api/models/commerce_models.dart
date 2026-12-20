import 'addon_models.dart';
import 'json.dart';
import 'money_models.dart';

/// 131 The flower shop's commerce in the app API: a product's sale, the
/// delivery slots of a day, the card messages by occasion, the coupons the
/// shop shows in the app, where it delivers, the gift checkout's look and
/// an order's delivery.

/// `ProductSale`: was and now, the share off, when it ends and how many are
/// left at this price.
class ProductSale {
  const ProductSale({
    required this.was,
    required this.wasFormatted,
    required this.now,
    required this.nowFormatted,
    required this.percentOff,
    this.startsAt,
    this.endsAt,
    this.remaining,
    this.total,
    this.flashSaleId,
    this.title,
    this.titles = const {},
    String? shopNowFormatted,
  }) : shopNowFormatted = shopNowFormatted ?? nowFormatted;

  static ProductSale? tryParse(Object? value) {
    if (value is! Map) return null;
    try {
      final json = asJson(value);
      // 161 Its prices in the customer's currency when the server sent
      // them (`display`): the price now approximate ("≈ \$9.80"), the one
      // before as it is, struck through.
      final shown = DisplayMoney.tryParse(json['display']);
      return ProductSale(
        was: reqString(json, 'was'),
        wasFormatted:
            shown?['was_formatted'] ?? reqString(json, 'was_formatted'),
        now: reqString(json, 'now'),
        nowFormatted: customerPrice(
          reqString(json, 'now_formatted'),
          shown?['now_formatted'],
        ),
        shopNowFormatted: reqString(json, 'now_formatted'),
        percentOff: intOr(json, 'percent_off', 0).clamp(0, 100),
        startsAt: optDate(json, 'starts_at'),
        endsAt: optDate(json, 'ends_at'),
        remaining: optInt(json, 'remaining'),
        total: optInt(json, 'total'),
        flashSaleId: optInt(json, 'flash_sale_id'),
        title: optString(json, 'title'),
        titles: {
          if (json['titles'] is Map)
            for (final e in (json['titles'] as Map).entries)
              if (e.value is String && (e.value as String).trim().isNotEmpty)
                '${e.key}': (e.value as String).trim(),
        },
      );
    } on FormatException {
      return null;
    }
  }

  final String was;

  /// The price before the sale, in the customer's currency when the server
  /// sent it (161), else the shop's.
  final String wasFormatted;
  final String now;

  /// The price now as the customer sees it (161): "≈ \$9.80" in their
  /// currency, else the shop's.
  final String nowFormatted;

  /// The price now in the shop's currency (read out after the customer's).
  final String shopNowFormatted;
  final int percentOff;
  final DateTime? startsAt;
  final DateTime? endsAt;
  final int? remaining;
  final int? total;
  final int? flashSaleId;

  /// 168 The flash sale's name as the owner wrote it; null for the source's
  /// own sale.
  final String? title;

  /// 168 Its name in the app's other languages (`ar`, `tr`, …).
  final Map<String, String> titles;

  /// 168 Its name in [language], else as named; null without one.
  String? titleIn(String language) {
    final named = titles[language] ?? title;
    return named == null || named.trim().isEmpty ? null : named.trim();
  }

  /// Still on at [at]: not ended (a sale without an end is on).
  bool liveAt(DateTime at) => endsAt == null || endsAt!.isAfter(at);

  /// Ends within a day of [at]: a small countdown shows.
  bool endsSoon(DateTime at) =>
      endsAt != null &&
      endsAt!.isAfter(at) &&
      endsAt!.difference(at) <= const Duration(days: 1);
}

/// A flash sale element's look.
enum FlashLook { banner, carousel, grid }

/// `StudioNode.flash_sale`: the element's options.
class StudioFlashOptions {
  const StudioFlashOptions({
    this.look = FlashLook.banner,
    this.saleId,
    this.limit = 6,
    this.countdown = true,
    this.stockBar = true,
    this.accent,
  });

  static StudioFlashOptions fromJson(Object? value) {
    final json = value is Map ? asJson(value) : const <String, Object?>{};
    return StudioFlashOptions(
      look: enumFrom(FlashLook.values, json['look'], FlashLook.banner),
      saleId: optInt(json, 'sale_id'),
      limit: intOr(json, 'limit', 6).clamp(1, 12),
      countdown: boolOr(json, 'countdown', true),
      stockBar: boolOr(json, 'stock_bar', true),
      accent: optString(json, 'accent'),
    );
  }

  final FlashLook look;
  final int? saleId;
  final int limit;
  final bool countdown;
  final bool stockBar;
  final String? accent;
}

/// `StudioNode.flash`: the sale the servers filled in.
class StudioFlashServed {
  const StudioFlashServed({
    this.id,
    this.title,
    this.startsAt,
    this.endsAt,
    this.percentOff,
    this.remaining,
    this.total,
  });

  static StudioFlashServed? tryParse(Object? value) {
    if (value is! Map) return null;
    final json = asJson(value);
    return StudioFlashServed(
      id: optInt(json, 'id'),
      title: optString(json, 'title'),
      startsAt: optDate(json, 'starts_at'),
      endsAt: optDate(json, 'ends_at'),
      percentOff: optInt(json, 'percent_off'),
      remaining: optInt(json, 'remaining'),
      total: optInt(json, 'total'),
    );
  }

  final int? id;
  final String? title;
  final DateTime? startsAt;
  final DateTime? endsAt;
  final int? percentOff;
  final int? remaining;
  final int? total;

  /// Over at [at]: the app hides the element.
  bool overAt(DateTime at) =>
      (endsAt != null && !endsAt!.isAfter(at)) || remaining == 0;
}

/// How a products list's own cards show a sale.
enum SaleBadgeStyle { chip, ribbon, price }

class StudioSaleBadge {
  const StudioSaleBadge({
    this.style = SaleBadgeStyle.chip,
    this.countdown = false,
    this.color,
  });

  static StudioSaleBadge? tryParse(Object? value) {
    if (value is! Map) return null;
    final json = asJson(value);
    return StudioSaleBadge(
      style: enumFrom(
        SaleBadgeStyle.values,
        json['style'],
        SaleBadgeStyle.chip,
      ),
      countdown: boolOr(json, 'countdown', false),
      color: optString(json, 'color'),
    );
  }

  final SaleBadgeStyle style;
  final bool countdown;
  final String? color;
}

/// A coupon element's look.
enum CouponLook { classic, ticket, glass }

/// `PublicCoupon`: a coupon the shop shows in the app.
class PublicCoupon {
  const PublicCoupon({
    required this.code,
    this.percentOff,
    this.amountOff,
    this.minOrder,
    this.endsAt,
  });

  static PublicCoupon? tryParse(Object? value) {
    if (value is! Map) return null;
    final json = asJson(value);
    final code = optString(json, 'code');
    if (code == null || code.isEmpty) return null;
    return PublicCoupon(
      code: code,
      percentOff: optInt(json, 'percent_off'),
      // 161 In the customer's currency when the server sent it.
      amountOff: customerText(json, 'amount_off_formatted'),
      minOrder: customerText(json, 'min_order_formatted'),
      endsAt: optDate(json, 'ends_at'),
    );
  }

  final String code;
  final int? percentOff;
  final String? amountOff;
  final String? minOrder;
  final DateTime? endsAt;
}

/// The commerce parts of a Studio element: the flash sale, the sale on a
/// products list's cards, the coupon's look and the shop's coupon it shows.
class StudioCommerce {
  const StudioCommerce({
    this.flashSale,
    this.flash,
    this.saleBadge,
    this.couponLook = CouponLook.classic,
    this.couponPublic = false,
    this.couponOffer,
  });

  static StudioCommerce? tryParse(Json json) {
    final coupon = json['coupon'];
    final hasFlash = json['flash_sale'] is Map || json['type'] == 'flash_sale';
    final out = StudioCommerce(
      flashSale: hasFlash
          ? StudioFlashOptions.fromJson(json['flash_sale'])
          : null,
      flash: StudioFlashServed.tryParse(json['flash']),
      saleBadge: StudioSaleBadge.tryParse(json['sale_badge']),
      couponLook: coupon is Map
          ? enumFrom(CouponLook.values, coupon['look'], CouponLook.classic)
          : CouponLook.classic,
      couponPublic: coupon is Map && coupon['bind'] == 'public',
      couponOffer: PublicCoupon.tryParse(json['coupon_offer']),
    );
    return out.flashSale == null &&
            out.flash == null &&
            out.saleBadge == null &&
            out.couponLook == CouponLook.classic &&
            !out.couponPublic &&
            out.couponOffer == null
        ? null
        : out;
  }

  final StudioFlashOptions? flashSale;
  final StudioFlashServed? flash;
  final StudioSaleBadge? saleBadge;
  final CouponLook couponLook;
  final bool couponPublic;
  final PublicCoupon? couponOffer;
}

/// `DeliverySlot`: a delivery time of the shop's, and (from
/// `GET /store/delivery-slots`) whether it can still be chosen.
class DeliverySlot {
  const DeliverySlot({
    required this.id,
    required this.start,
    required this.end,
    required this.label,
    this.fee,
    this.capacity,
    this.available = true,
    this.full = false,
    this.remaining,
  });

  factory DeliverySlot.fromJson(Json json) => DeliverySlot(
    id: reqString(json, 'id'),
    start: reqString(json, 'start'),
    end: reqString(json, 'end'),
    label: optString(json, 'label') ?? '',
    // 161 In the customer's currency when the server sent it.
    fee: customerText(json, 'fee_formatted'),
    capacity: optInt(json, 'capacity'),
    available: boolOr(json, 'available', true),
    full: boolOr(json, 'full', false),
    remaining: optInt(json, 'remaining'),
  );

  final String id;
  final String start;
  final String end;
  final String label;

  /// Formatted extra fee; null when free or not charged by the app's checkout.
  final String? fee;
  final int? capacity;
  final bool available;
  final bool full;
  final int? remaining;

  /// Minutes past midnight of [start].
  int get startMinutes {
    final parts = start.split(':');
    return (int.tryParse(parts.first) ?? 0) * 60 +
        (int.tryParse(parts.length > 1 ? parts[1] : '0') ?? 0);
  }
}

/// `GET /store/delivery-slots`.
class DeliverySlots {
  const DeliverySlots({
    required this.date,
    required this.open,
    required this.slots,
    this.reason,
  });

  factory DeliverySlots.fromJson(Json json) => DeliverySlots(
    date: reqString(json, 'date'),
    open: reqBool(json, 'open'),
    reason: optString(json, 'reason'),
    slots: reqListOf(json, 'slots', DeliverySlot.fromJson),
  );

  final String date;
  final bool open;
  final String? reason;
  final List<DeliverySlot> slots;
}

/// One ready card message.
class GiftTemplate {
  const GiftTemplate({required this.id, required this.text});

  factory GiftTemplate.fromJson(Json json) =>
      GiftTemplate(id: reqString(json, 'id'), text: reqString(json, 'text'));

  final String id;
  final String text;
}

/// An occasion with its ready messages (`GET /store/gift-messages`).
class GiftOccasion {
  const GiftOccasion({
    required this.id,
    required this.name,
    required this.icon,
    required this.templates,
  });

  factory GiftOccasion.fromJson(Json json) => GiftOccasion(
    id: reqString(json, 'id'),
    name: reqString(json, 'name'),
    icon: optString(json, 'icon') ?? 'redeem',
    templates: reqListOf(json, 'templates', GiftTemplate.fromJson),
  );

  final String id;
  final String name;
  final String icon;
  final List<GiftTemplate> templates;
}

/// Where the shop delivers (`StoreConfig.shipping`).
class StoreShippingRules {
  const StoreShippingRules({
    required this.countries,
    this.needsLocation = false,
    this.charged = true,
    this.freeOver,
    this.mapTilesUrl,
    this.mapAttribution,
    this.mapSearch = false,
    this.center,
  });

  static StoreShippingRules? tryParse(Object? value) {
    if (value is! Map) return null;
    final json = asJson(value);
    final list = json['countries'];
    return StoreShippingRules(
      countries: [
        for (final c in list is List ? list : const [])
          if (c is Map && c['code'] is String)
            ShippingCountry(
              code: c['code'] as String,
              names: {
                if (c['names'] is Map)
                  for (final e in (c['names'] as Map).entries)
                    if (e.value is String) '${e.key}': e.value as String,
              },
              cities: c['cities'] is List
                  ? [
                      for (final city in c['cities'] as List)
                        if (city is String) city,
                    ]
                  : null,
            ),
      ],
      needsLocation: boolOr(json, 'needs_location', false),
      charged: boolOr(json, 'charged', true),
      // 161 In the customer's currency when the server sent it.
      freeOver: customerText(json, 'free_over_formatted'),
      mapTilesUrl: json['map'] is Map
          ? optString(asJson(json['map']), 'tiles_url')
          : null,
      mapAttribution: json['map'] is Map
          ? optString(asJson(json['map']), 'attribution')
          : null,
      mapSearch:
          json['map'] is Map && boolOr(asJson(json['map']), 'search', false),
      center: json['center'] is Map
          ? switch ((
              optDouble(asJson(json['center']), 'lat'),
              optDouble(asJson(json['center']), 'lng'),
            )) {
              (final double lat, final double lng) => (lat: lat, lng: lng),
              _ => null,
            }
          : null,
    );
  }

  final List<ShippingCountry> countries;
  final bool needsLocation;
  final bool charged;
  final String? freeOver;

  /// 131 Priced by distance: the map the customer pins the place on (the
  /// platform's tiles; null: the phone's own position only), whether its
  /// place search works, and where it opens (the shop).
  final String? mapTilesUrl;
  final String? mapAttribution;
  final bool mapSearch;
  final ({double lat, double lng})? center;

  /// Whether the customer picks a country (several), a city from a list.
  bool get hasAreas => countries.isNotEmpty;
}

/// 131 Where an order goes, for the shop's shipping (`DeliveryPlace`): the
/// standard checkout's (the gift checkout's is the recipient's).
class DeliveryPlace {
  const DeliveryPlace({this.country, this.city, this.lat, this.lng});

  final String? country;
  final String? city;
  final double? lat;
  final double? lng;

  bool get isEmpty => country == null && city == null && lat == null;

  Json toJson() => {
    'country': ?country,
    'city': ?city,
    'lat': ?lat,
    'lng': ?lng,
  };
}

class ShippingCountry {
  const ShippingCountry({
    required this.code,
    this.names = const {},
    this.cities,
  });

  final String code;
  final Map<String, String> names;

  /// Null: all its cities (the city is typed); else a picker.
  final List<String>? cities;

  String nameIn(String lang) => names[lang] ?? names['en'] ?? code;
}

/// How the checkout is drawn (`Config.screens.checkout`).
enum CheckoutStyle { classic, cards, steps }

/// 131.25 The checkout's premium looks (`Config.screens.checkout.look`):
/// `gift`, the gift checkout in five steps on one screen under a step bar
/// that stays at the top, with the gift card's live preview.
enum CheckoutLookName { gift }

class CheckoutLook {
  const CheckoutLook({
    this.gift = false,
    this.style = CheckoutStyle.classic,
    this.squareChips = false,
    this.glass = false,
    this.accent,
    this.radius,
    this.imageUrl,
    this.title = const {},
    this.look,
    this.darkAccent,
    this.titles = const SectionTitles(),
  });

  static CheckoutLook? tryParse(Object? value) {
    if (value is! Map) return null;
    final json = asJson(value);
    // 131.25 The premium gift look; one this app doesn't know, none.
    final look = CheckoutLookName.values
        .where((l) => l.name == json['look'])
        .firstOrNull;
    return CheckoutLook(
      // The premium gift look is the gift checkout too.
      gift: json['mode'] == 'gift' || look == CheckoutLookName.gift,
      look: look,
      darkAccent: optString(json, 'dark_accent'),
      style: enumFrom(
        CheckoutStyle.values,
        json['style'],
        CheckoutStyle.classic,
      ),
      squareChips: json['chips'] == 'square',
      glass: json['surface'] == 'glass',
      accent: optString(json, 'accent'),
      radius: optDouble(json, 'radius')?.clamp(0, 32).toDouble(),
      imageUrl: optString(json, 'image_url'),
      title: {
        if (json['title'] is Map)
          for (final e in (json['title'] as Map).entries)
            if (e.value is String) '${e.key}': e.value as String,
      },
      // 131 The add-ons', the card's and the delivery picker's titles.
      titles: SectionTitles.fromLook(json),
    );
  }

  final bool gift;
  final CheckoutStyle style;
  final bool squareChips;
  final bool glass;
  final String? accent;
  final double? radius;
  final String? imageUrl;
  final Map<String, String> title;

  /// 131.25 The premium look; null, the style above.
  final CheckoutLookName? look;

  /// 131.25 The accent by night (#RRGGBB); null, [accent].
  final String? darkAccent;

  /// 131.25 The accent by day or by night, as the app draws it.
  String? accentFor({required bool dark}) =>
      dark ? (darkAccent ?? accent) : accent;

  /// 131 The look's own titles of the add-ons, the card and the delivery
  /// picker, over the store's.
  final SectionTitles titles;
}

/// The gift checkout's people, as the customer typed them.
class GiftPerson {
  const GiftPerson({
    required this.name,
    required this.phone,
    this.email,
    this.address,
    this.country,
    this.city,
    this.lat,
    this.lng,
  });

  final String name;
  final String phone;
  final String? email;
  final String? address;
  final String? country;
  final String? city;

  /// The pin where it goes (the phone's location), for shipping by distance.
  final double? lat;
  final double? lng;

  Json toSender() => {
    'name': name.trim(),
    'phone': phone.trim(),
    'email': (email ?? '').trim(),
  };

  Json toRecipient() => {
    'name': name.trim(),
    'phone': phone.trim(),
    if ((address ?? '').trim().isNotEmpty) 'address': address!.trim(),
    'country': ?country,
    if ((city ?? '').trim().isNotEmpty) 'city': city!.trim(),
    'lat': ?lat,
    'lng': ?lng,
  };
}

/// `Order.delivery`: the day and slot, the people and the card.
class OrderDelivery {
  const OrderDelivery({
    this.date,
    this.slotLabel,
    this.recipientName,
    this.recipientPhone,
    this.recipientAddress,
    this.recipientCity,
    this.senderName,
    this.message,
    this.anonymous = false,
  });

  static OrderDelivery? tryParse(Object? value) {
    if (value is! Map) return null;
    final json = asJson(value);
    final slot = json['slot'];
    final recipient = json['recipient'];
    final sender = json['sender'];
    String? text(Object? map, String key) {
      if (map is! Map) return null;
      final v = map[key];
      return v is String && v.trim().isNotEmpty ? v.trim() : null;
    }

    return OrderDelivery(
      date: optString(json, 'date'),
      slotLabel: text(slot, 'label'),
      recipientName: text(recipient, 'name'),
      recipientPhone: text(recipient, 'phone'),
      recipientAddress: text(recipient, 'address'),
      recipientCity: text(recipient, 'city'),
      senderName: text(sender, 'name'),
      message: text(json, 'gift_message'),
      anonymous: boolOr(json, 'anonymous', false),
    );
  }

  /// YYYY-MM-DD, the shop's day.
  final String? date;

  /// "10:00–13:00", in the shop's time.
  final String? slotLabel;
  final String? recipientName;

  /// 173 Who receives it: their phone, the street and the city.
  final String? recipientPhone;
  final String? recipientAddress;
  final String? recipientCity;
  final String? senderName;
  final String? message;
  final bool anonymous;

  /// 173 Whether there is a day, a slot, a recipient or an address to show.
  bool get hasDelivery =>
      date != null ||
      slotLabel != null ||
      recipientName != null ||
      recipientAddress != null;

  /// 173 Whether there is a card to show: its message, or who sends it.
  bool get hasGift => message != null;
}

/// 173 `Order.amounts`: what the total is made of, each formatted like the
/// total, so the lines add up: the subtotal, less the coupon and the points,
/// plus the delivery, the delivery time's fee, the other fees and an added
/// tax. Null on older servers.
class OrderAmounts {
  const OrderAmounts({
    required this.subtotal,
    required this.total,
    this.discountCode,
    this.discount,
    this.pointsUsed = 0,
    this.points,
    this.shippingZone,
    this.shipping,
    this.slotFee,
    this.fees = const [],
    this.taxLabel,
    this.tax,
    this.taxIncluded = false,
    this.offers = const [],
  });

  static OrderAmounts? tryParse(Object? value) {
    if (value is! Map) return null;
    final json = asJson(value);
    final subtotal = json['subtotal'];
    final total = json['total'];
    if (subtotal is! String || total is! String) return null;
    Json? obj(String key) => json[key] is Map ? asJson(json[key]) : null;
    final discount = obj('discount');
    final points = obj('points');
    final shipping = obj('shipping');
    final tax = obj('tax');
    final fees = json['fees'];
    return OrderAmounts(
      subtotal: subtotal,
      total: total,
      discountCode: discount == null ? null : optString(discount, 'code'),
      discount: discount == null ? null : optString(discount, 'amount'),
      pointsUsed: points == null ? 0 : intOr(points, 'used', 0),
      points: points == null ? null : optString(points, 'amount'),
      shippingZone: shipping == null ? null : optString(shipping, 'zone'),
      shipping: shipping == null ? null : optString(shipping, 'amount'),
      slotFee: optString(json, 'slot_fee'),
      fees: [
        if (fees is List)
          for (final f in fees)
            if (f is Map && f['label'] is String && f['amount'] is String)
              (label: f['label'] as String, amount: f['amount'] as String),
      ],
      taxLabel: tax == null ? null : optString(tax, 'label'),
      tax: tax == null ? null : optString(tax, 'amount'),
      taxIncluded: tax != null && boolOr(tax, 'included', false),
      offers: [
        if (json['offers'] is List)
          for (final o in json['offers'] as List)
            if (o is Map && o['label'] is String && o['amount'] is String)
              (label: o['label'] as String, amount: o['amount'] as String),
      ],
    );
  }

  /// 289.14 Each "Buy X, get Y" offer the order had and what it took off,
  /// before the coupon; empty for none (and from older servers).
  final List<({String label, String amount})> offers;

  final String subtotal;
  final String total;

  /// The coupon's code; null when the discount has none.
  final String? discountCode;

  /// What the coupon took off; null without one.
  final String? discount;
  final int pointsUsed;

  /// What the points took off; null without any.
  final String? points;

  /// Where the delivery was priced for ("Marrakech").
  final String? shippingZone;

  /// The delivery, without the slot's fee; null for none.
  final String? shipping;

  /// The delivery time's fee; null for none.
  final String? slotFee;
  final List<({String label, String amount})> fees;
  final String? taxLabel;
  final String? tax;

  /// True: the tax is inside the other amounts, only said.
  final bool taxIncluded;
}
