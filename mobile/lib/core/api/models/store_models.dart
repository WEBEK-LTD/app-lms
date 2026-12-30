import 'addon_models.dart';
import 'boutique_models.dart';
import 'offer_models.dart';
import 'group_models.dart';
import 'bouquet_models.dart';
import 'commerce_models.dart';
import 'config_models.dart';
import 'json.dart';
import 'money_models.dart';
import 'restaurant_models.dart';
import 'tech_models.dart';
import 'shop_features_models.dart';

/// `Config.store`: the shop's settings for Store apps.
class StoreConfig {
  const StoreConfig({
    required this.currency,
    required this.guestCheckout,
    required this.checkoutOpensIn,
    required this.reviews,
    required this.deliveryDate,
    required this.giftMessage,
    this.fulfilment,
    this.returns,
    this.loyalty,
    this.giftCheckout = false,
    this.shipping,
    this.titles = const SectionTitles(),
    this.payInApp = false,
    this.bouquet,
    this.sizeChart,
    this.tradeIn,
    this.pcBuilder,
    this.installmentsSoon = false,
    this.wishlist = false,
    this.backInStock = false,
    this.reviewPhotos,
    this.orderingOpen,
    this.groupDeals = false,
  });

  factory StoreConfig.fromJson(Json json) => StoreConfig(
    currency: reqString(json, 'currency'),
    guestCheckout: reqBool(json, 'guest_checkout'),
    checkoutOpensIn: enumFromSnake(
      CheckoutOpensIn.values,
      json['checkout_opens_in'],
      CheckoutOpensIn.inApp,
    ),
    reviews: boolOr(json, 'reviews', false),
    deliveryDate: DeliveryDateRules.fromJson(
      asJson(json['delivery_date'], 'delivery_date'),
    ),
    giftMessage: GiftMessageRules.fromJson(
      asJson(json['gift_message'], 'gift_message'),
    ),
    fulfilment: optObject(json, 'fulfilment', FulfilmentConfig.fromJson),
    returns: optObject(json, 'returns', ReturnRules.fromJson),
    loyalty: optObject(json, 'loyalty', LoyaltyRules.fromJson),
    giftCheckout: json['checkout_mode'] == 'gift',
    shipping: StoreShippingRules.tryParse(json['shipping']),
    titles: SectionTitles.fromStore(json['titles']),
    payInApp: json['checkout_payment'] == 'in_app',
    bouquet: BouquetRules.tryParse(json['bouquet']),
    sizeChart: SizeChart.tryParse(json['size_chart']),
    tradeIn: TradeInRules.tryParse(json['trade_in']),
    pcBuilder: PcBuilderRules.tryParse(json['pc_builder']),
    installmentsSoon: json['installments_soon'] == true,
    wishlist: boolOr(json, 'wishlist', false),
    backInStock: boolOr(json, 'back_in_stock', false),
    reviewPhotos: ReviewPhotoRules.tryParse(json['review_photos']),
    orderingOpen: json['ordering_open'] is bool
        ? json['ordering_open'] as bool
        : null,
    groupDeals: boolOr(json, 'group_deals', false),
  );

  /// 289.16 The shop has group deals: "My groups" in the account; false
  /// from older servers.
  final bool groupDeals;

  /// 210 "Installments coming soon" under a product's price (furniture and
  /// electronics shops): a tag, never a way to pay; false from older servers.
  final bool installmentsSoon;

  /// 211 Trade-in: the devices the shop takes and what each is worth; null:
  /// it takes none (the `trade_in` element and flow show nothing / the shop).
  final TradeInRules? tradeIn;

  /// 211 Build your PC: a category for each part; null: off.
  final PcBuilderRules? pcBuilder;

  /// 212 The wishlist is synced for signed-in customers (`/store/wishlist`);
  /// false: the hearts stay on the phone.
  final bool wishlist;

  /// 212 "Notify me when it's back" for what's out of stock.
  final bool backInStock;

  /// 212 Photos with reviews; null: reviews without photos.
  final ReviewPhotoRules? reviewPhotos;

  /// 208 The shop's size chart, under a product's sizes ("Size guide") and
  /// on a Studio page (`size_chart`); null: none.
  final SizeChart? sizeChart;

  /// 176.11 False while the shop can't be paid in the app yet (no card
  /// gateway of its own nor its own method): its products say ordering
  /// isn't open yet. Null: not known (WordPress, older servers).
  final bool? orderingOpen;

  /// 162 Build your bouquet, when the shop has it set up; null: an action
  /// with `flow: bouquet` opens the shop, as before.
  final BouquetRules? bouquet;

  /// 134 The checkout ends inside the app: the customer pays on Yallapp's
  /// payment page with the owner's gateway (`checkout_payment: in_app`);
  /// false: the shop's own checkout, as before.
  final bool payInApp;

  /// 131 The owner's titles of the add-ons, the card and the delivery
  /// picker; a missing language: the app's words.
  final SectionTitles titles;

  /// 131 The gift checkout: the sender, the recipient and the address, the
  /// day and the slot (both required) and the card.
  final bool giftCheckout;

  /// 131 Where the shop delivers; null: anywhere, as before.
  final StoreShippingRules? shipping;

  final String currency;
  final bool guestCheckout;
  final CheckoutOpensIn checkoutOpensIn;
  final bool reviews;
  final DeliveryDateRules deliveryDate;
  final GiftMessageRules giftMessage;

  /// 26 Pickup and delivery of a restaurant or café; null for other shops.
  final FulfilmentConfig? fulfilment;

  /// 91.3 Returns asked for in the app; null when the shop takes none there.
  final ReturnRules? returns;

  /// 91.4 Loyalty points; null when the shop has none.
  final LoyaltyRules? loyalty;
}

/// 91.4 One point for every [spendPerPoint] paid for products, each worth
/// [pointValue] off a later order once the customer has [minPoints].
class LoyaltyRules {
  const LoyaltyRules({
    required this.spendPerPoint,
    required this.pointValue,
    required this.minPoints,
  });

  factory LoyaltyRules.fromJson(Json json) => LoyaltyRules(
    // 161 In the customer's currency when the server sent it.
    spendPerPoint:
        customerText(json, 'spend_per_point_formatted') ??
        reqString(json, 'spend_per_point_formatted'),
    pointValue:
        customerText(json, 'point_value_formatted') ??
        reqString(json, 'point_value_formatted'),
    minPoints: reqInt(json, 'min_points'),
  );

  /// Formatted, like ₺10.00.
  final String spendPerPoint;

  /// Formatted, like ₺0.10.
  final String pointValue;
  final int minPoints;
}

/// 91.4 The signed-in customer's points for the cart.
class CartPoints {
  const CartPoints({
    required this.balance,
    required this.usable,
    required this.applied,
    this.usableValue,
    this.discount,
  });

  factory CartPoints.fromJson(Json json) => CartPoints(
    balance: reqInt(json, 'balance'),
    usable: reqInt(json, 'usable'),
    // 161 In the customer's currency when the server sent it.
    usableValue: customerText(json, 'usable_value'),
    applied: reqBool(json, 'applied'),
    discount: customerText(json, 'discount'),
  );

  final int balance;

  /// How many this order can take (0 below the fewest used at once).
  final int usable;
  final String? usableValue;
  final bool applied;

  /// Formatted: what they take off the total; null when not applied.
  final String? discount;
}

enum PointsReason { earned, used, givenBack, takenBack }

/// 91.4 The customer's points and their latest changes (`GET /me/points`).
class PointsAccount {
  const PointsAccount({
    required this.balance,
    required this.value,
    required this.entries,
  });

  factory PointsAccount.fromJson(Json json) => PointsAccount(
    balance: reqInt(json, 'balance'),
    // 161 In the customer's currency when the server sent it.
    value: customerText(json, 'value') ?? reqString(json, 'value'),
    entries: reqListOf(json, 'entries', PointsEntry.fromJson),
  );

  final int balance;
  final String value;
  final List<PointsEntry> entries;
}

class PointsEntry {
  const PointsEntry({
    required this.points,
    required this.reason,
    required this.createdAt,
    this.orderId,
    this.orderNumber,
  });

  factory PointsEntry.fromJson(Json json) => PointsEntry(
    points: reqInt(json, 'points'),
    reason: enumFromSnake(
      PointsReason.values,
      json['reason'],
      PointsReason.earned,
    ),
    orderId: optInt(json, 'order_id'),
    orderNumber: optString(json, 'order_number'),
    createdAt: reqDate(json, 'created_at'),
  );

  /// Added (positive) or taken (negative).
  final int points;
  final PointsReason reason;
  final int? orderId;
  final String? orderNumber;
  final DateTime createdAt;
}

/// 91.3 How long after an order is completed a return can be asked for.
class ReturnRules {
  const ReturnRules({required this.enabled, required this.days});

  factory ReturnRules.fromJson(Json json) => ReturnRules(
    enabled: reqBool(json, 'enabled'),
    days: reqInt(json, 'days'),
  );

  final bool enabled;
  final int days;
}

/// The delivery date the customer picks in the cart.
class DeliveryDateRules {
  const DeliveryDateRules({
    required this.enabled,
    required this.required,
    required this.minDays,
    required this.maxDays,
    this.closedWeekdays = const [],
    this.timezone,
    this.utcOffsetMinutes,
    this.sameDayCutoff,
    this.slots = const [],
  });

  factory DeliveryDateRules.fromJson(Json json) => DeliveryDateRules(
    enabled: reqBool(json, 'enabled'),
    required: reqBool(json, 'required'),
    minDays: reqInt(json, 'min_days'),
    maxDays: reqInt(json, 'max_days'),
    closedWeekdays: [
      for (final day in (json['closed_weekdays'] as List? ?? const []))
        if (day is num) day.toInt(),
    ],
    timezone: optString(json, 'timezone'),
    utcOffsetMinutes: optInt(json, 'utc_offset_minutes'),
    sameDayCutoff: optString(json, 'same_day_cutoff'),
    slots: listOf(json, 'slots', DeliverySlot.fromJson),
  );

  /// 131 The shop's time zone (the days and the cut-off count in it).
  final String? timezone;

  /// The shop's offset from UTC when the config was served, in minutes;
  /// null (older servers): the phone's own time.
  final int? utcOffsetMinutes;

  /// The shop's local time at [phoneNow]: what "today" and the cut-off
  /// count in, wherever the customer's phone is (a gift sent from abroad).
  DateTime shopNow(DateTime phoneNow) {
    final offset = utcOffsetMinutes;
    if (offset == null) return phoneNow;
    final at = phoneNow.toUtc().add(Duration(minutes: offset));
    return DateTime(at.year, at.month, at.day, at.hour, at.minute, at.second);
  }

  /// 131 "14:00": orders for today until then; null: all day.
  final String? sameDayCutoff;

  /// 131 The delivery times, chosen with the day.
  final List<DeliverySlot> slots;

  /// 131 The cut-off in minutes past midnight, or null.
  int? get cutoffMinutes {
    final c = sameDayCutoff;
    if (c == null) return null;
    final parts = c.split(':');
    if (parts.length != 2) return null;
    final h = int.tryParse(parts[0]);
    final m = int.tryParse(parts[1]);
    return h == null || m == null ? null : h * 60 + m;
  }

  /// 131 Whether today can be chosen at [shopNow] (the shop's local time):
  /// open today, and before the cut-off.
  bool todayOpen(DateTime shopNow) {
    if (!allows(shopNow, shopNow)) return false;
    final cutoff = cutoffMinutes;
    return cutoff == null || shopNow.hour * 60 + shopNow.minute < cutoff;
  }

  final bool enabled;
  final bool required;
  final int minDays;
  final int maxDays;

  /// 0 = Sunday, as the plugin sends them.
  final List<int> closedWeekdays;

  /// Whether the shop delivers on [day] (a calendar date, time ignored),
  /// counting days from [today].
  bool allows(DateTime day, DateTime today) {
    final d = DateTime(day.year, day.month, day.day);
    final t = DateTime(today.year, today.month, today.day);
    final days = d.difference(t).inDays;
    return days >= minDays &&
        days <= maxDays &&
        !closedWeekdays.contains(d.weekday % 7);
  }

  /// The first day the shop delivers, or null when none is open.
  DateTime? firstDay(DateTime today) {
    final t = DateTime(today.year, today.month, today.day);
    for (var i = minDays; i <= maxDays; i++) {
      final day = DateTime(t.year, t.month, t.day + i);
      if (allows(day, t)) return day;
    }
    return null;
  }
}

class GiftMessageRules {
  const GiftMessageRules({
    required this.enabled,
    required this.maxLength,
    this.starters = const [],
    this.startersByLanguage = const {},
    this.recipient = false,
    this.anonymous = false,
  });

  factory GiftMessageRules.fromJson(Json json) => GiftMessageRules(
    enabled: reqBool(json, 'enabled'),
    maxLength: intOr(json, 'max_length', 200),
    starters: stringList(json, 'starters'),
    startersByLanguage: _startersByLanguage(json['starters_by_language']),
    recipient: boolOr(json, 'recipient', false),
    anonymous: boolOr(json, 'anonymous', false),
  );

  final bool enabled;
  final int maxLength;

  /// 131 Beginnings the owner wrote, which fill the card when tapped: the
  /// app's main language's.
  final List<String> starters;

  /// 169 The same beginnings in the app's other languages (code → lines).
  final Map<String, List<String>> startersByLanguage;

  /// 169 The beginnings for a customer using the app in [languageCode]:
  /// that language's when the owner wrote some, else [starters].
  List<String> startersIn(String languageCode) {
    final own = startersByLanguage[languageCode];
    return own != null && own.isNotEmpty ? own : starters;
  }

  static Map<String, List<String>> _startersByLanguage(Object? value) {
    if (value is! Map) return const {};
    return {
      for (final e in value.entries)
        if (e.value is List)
          '${e.key}': [
            for (final line in e.value as List)
              if (line is String && line.trim().isNotEmpty) line.trim(),
          ],
    }..removeWhere((_, lines) => lines.isEmpty);
  }

  /// 131 The recipient's name and phone can be given.
  final bool recipient;

  /// 131 "Send anonymously" is offered.
  final bool anonymous;
}

class ProductCategory {
  const ProductCategory({
    required this.id,
    required this.name,
    required this.count,
    this.parentId,
    this.imageUrl,
  });

  factory ProductCategory.fromJson(Json json) => ProductCategory(
    id: reqInt(json, 'id'),
    name: reqString(json, 'name'),
    count: reqInt(json, 'count'),
    parentId: optInt(json, 'parent_id'),
    imageUrl: optString(json, 'image_url'),
  );

  final int id;
  final String name;
  final int count;
  final int? parentId;
  final String? imageUrl;
}

class ProductPrice {
  const ProductPrice({
    required this.amount,
    required this.currency,
    required this.formatted,
    required this.onSale,
    required this.range,
    this.regularAmount,
    this.regularFormatted,
    this.display,
  });

  factory ProductPrice.fromJson(Json json) => ProductPrice(
    amount: reqString(json, 'amount'),
    regularAmount: optString(json, 'regular_amount'),
    regularFormatted: optString(json, 'regular_formatted'),
    currency: reqString(json, 'currency'),
    formatted: reqString(json, 'formatted'),
    onSale: boolOr(json, 'on_sale', false),
    range: boolOr(json, 'range', false),
    display: DisplayMoney.tryParse(json['display']),
  );

  final String amount;
  final String? regularAmount;
  final String? regularFormatted;
  final String currency;
  final String formatted;
  final bool onSale;
  final bool range;

  /// 135.5 The price in the customer's currency; null when none.
  final DisplayMoney? display;

  /// 161 The price as the customer sees it: "≈ \$12.40" in their currency,
  /// else the shop's [formatted].
  String get shown => customerPrice(formatted, display?.formatted);

  /// 161 The regular price (struck through while on sale) in the
  /// customer's currency when there is one, else the shop's.
  String? get shownRegular => display?.regularFormatted ?? regularFormatted;
}

enum ProductType { simple, variable, grouped, external, other }

enum StockStatus { inStock, outOfStock, onBackorder }

class ProductSummary {
  const ProductSummary({
    required this.id,
    required this.name,
    required this.type,
    required this.price,
    required this.stockStatus,
    required this.purchasable,
    required this.digital,
    this.imageUrl,
    this.rating,
    this.ratingCount = 0,
    this.sale,
    this.addon = false,
    this.specLine,
    this.specs = const [],
    this.vendor,
    this.offer,
    this.groupDeal,
  });

  factory ProductSummary.fromJson(Json json) => ProductSummary(
    id: reqInt(json, 'id'),
    name: reqString(json, 'name'),
    type: enumFrom(ProductType.values, json['type'], ProductType.other),
    imageUrl: optString(json, 'image_url'),
    price: ProductPrice.fromJson(asJson(json['price'], 'price')),
    rating: optDouble(json, 'rating'),
    ratingCount: intOr(json, 'rating_count', 0),
    stockStatus: enumFromSnake(
      StockStatus.values,
      json['stock_status'],
      StockStatus.inStock,
    ),
    purchasable: reqBool(json, 'purchasable'),
    digital: boolOr(json, 'digital', false),
    sale: ProductSale.tryParse(json['sale']),
    addon: boolOr(json, 'addon', false),
    specLine: optString(json, 'spec_line'),
    specs: ProductSpec.listFrom(json['specs']),
    vendor: ProductVendor.tryParse(json['vendor']),
    offer: ProductOffer.tryParse(json['offer']),
    groupDeal: ProductGroupDeal.tryParse(json['group_deal']),
  );

  /// 289.16 Its group deal (group buying): the group price, the open
  /// group; null for none (and from older servers).
  final ProductGroupDeal? groupDeal;

  /// 289 The boutique it is from; null for the store's own (and from
  /// apps without boutiques and older servers).
  final ProductVendor? vendor;

  /// 289.14 Its best "Buy X, get Y" offer, for its badge; null for none
  /// (and from older servers).
  final ProductOffer? offer;

  /// 211 Its key specs in a line ("256 GB · 6.7″ OLED · 5G"); null: none.
  final String? specLine;

  /// 211 Its specs, in lists asked `with_specs` (Build your PC's parts).
  final List<ProductSpec> specs;

  /// 131 A gift add-on: offered with other products, never bought alone.
  final bool addon;

  /// 131 Its sale (a flash sale's, or the shop's own sale price); null when
  /// it isn't on sale.
  final ProductSale? sale;

  final int id;
  final String name;
  final ProductType type;
  final String? imageUrl;
  final ProductPrice price;
  final double? rating;
  final int ratingCount;
  final StockStatus stockStatus;

  /// Whether it can go in the app's cart.
  final bool purchasable;

  /// Virtual or downloadable: never sold in the iOS app.
  final bool digital;
}

class ProductImage {
  const ProductImage({required this.url, this.alt});

  factory ProductImage.fromJson(Json json) =>
      ProductImage(url: reqString(json, 'url'), alt: optString(json, 'alt'));

  final String url;
  final String? alt;
}

class AttributeOption {
  const AttributeOption({
    required this.value,
    required this.label,
    this.swatch,
    this.weightKg,
  });

  factory AttributeOption.fromJson(Json json) => AttributeOption(
    value: reqString(json, 'value'),
    label: reqString(json, 'label'),
    swatch: _hexColor(optString(json, 'swatch')),
    weightKg: switch (json['weight_kg']) {
      {'min': final num min, 'max': final num max} when min <= max => (
        min.toDouble(),
        max.toDouble(),
      ),
      _ => null,
    },
  );

  final String value;
  final String label;

  /// 209 Its swatch colour (`#RRGGBB`, a lipstick's shade); null: none.
  final String? swatch;

  /// 311 The body weight a size is for, in kg, as the shop wrote it; null:
  /// not known.
  final (double, double)? weightKg;
}

String? _hexColor(String? v) =>
    v != null && RegExp(r'^#[0-9A-Fa-f]{6}$').hasMatch(v) ? v : null;

/// 209 A part of a product's page in its own words (`ProductDetail.info`).
enum ProductInfoKind {
  ingredients,
  howToUse,
  safety,
  materials,
  care,
  inTheBox,
}

/// 209 A promise a product's page shows as a badge.
enum ProductBadge {
  genuine,
  safetyTested,
  organic,
  handmade,
  crueltyFree,
  giftWrap,
}

class ProductInfo {
  const ProductInfo({required this.kind, required this.text});

  static ProductInfo? tryParse(Object? value) {
    if (value is! Map) return null;
    final json = asJson(value);
    final kind = enumOrNull(ProductInfoKind.values, json['kind']);
    final text = optString(json, 'text')?.trim() ?? '';
    return kind == null || text.isEmpty
        ? null
        : ProductInfo(kind: kind, text: text);
  }

  final ProductInfoKind kind;
  final String text;
}

/// 209 The ages a product is for, in months (`max` null: and up).
class ProductAges {
  const ProductAges({required this.min, this.max});

  static ProductAges? tryParse(Object? value) {
    if (value is! Map) return null;
    final json = asJson(value);
    final min = optInt(json, 'min');
    final max = optInt(json, 'max');
    if (min == null || min < 0 || (max != null && max < min)) return null;
    return ProductAges(min: min, max: max);
  }

  final int min;
  final int? max;
}

class ProductAttribute {
  const ProductAttribute({
    required this.slug,
    required this.name,
    required this.variation,
    required this.options,
  });

  factory ProductAttribute.fromJson(Json json) => ProductAttribute(
    slug: reqString(json, 'slug'),
    name: reqString(json, 'name'),
    variation: boolOr(json, 'variation', false),
    options: listOf(json, 'options', AttributeOption.fromJson),
  );

  final String slug;
  final String name;

  /// Chosen before a variable product goes in the cart.
  final bool variation;
  final List<AttributeOption> options;

  String labelOf(String value) =>
      options.where((o) => o.value == value).firstOrNull?.label ?? value;
}

class ProductVariation {
  const ProductVariation({
    required this.id,
    required this.attributes,
    required this.price,
    required this.stockStatus,
    required this.purchasable,
    this.imageUrl,
    this.maxQuantity,
  });

  factory ProductVariation.fromJson(Json json) {
    final raw = json['attributes'];
    return ProductVariation(
      id: reqInt(json, 'id'),
      attributes: {
        if (raw is Map)
          for (final entry in raw.entries) '${entry.key}': '${entry.value}',
      },
      price: ProductPrice.fromJson(asJson(json['price'], 'price')),
      imageUrl: optString(json, 'image_url'),
      stockStatus: enumFromSnake(
        StockStatus.values,
        json['stock_status'],
        StockStatus.inStock,
      ),
      maxQuantity: optInt(json, 'max_quantity'),
      purchasable: boolOr(json, 'purchasable', false),
    );
  }

  final int id;

  /// Attribute slug to option value; an empty value means any option.
  final Map<String, String> attributes;
  final ProductPrice price;
  final String? imageUrl;
  final StockStatus stockStatus;
  final int? maxQuantity;
  final bool purchasable;

  /// Whether this variation fits the chosen options (empty values match any).
  bool matches(Map<String, String> chosen) => attributes.entries.every(
    (a) => a.value.isEmpty || chosen[a.key] == a.value,
  );
}

class ProductDetail {
  const ProductDetail({
    required this.summary,
    required this.descriptionHtml,
    required this.images,
    required this.attributes,
    required this.variations,
    required this.categories,
    required this.related,
    required this.permalink,
    this.shortDescriptionHtml,
    this.sku,
    this.maxQuantity,
    this.externalUrl,
    this.optionGroups = const [],
    this.defaultAttributes = const {},
    this.addons = const [],
    this.completeLook = const [],
    this.info = const [],
    this.badges = const [],
    this.expiry,
    this.ages,
    this.dimensions,
    this.makeDays,
    this.specs = const [],
    this.accessories = const [],
    this.reviewsPreview,
    this.backInStock,
    this.brand,
  });

  factory ProductDetail.fromJson(Json json) => ProductDetail(
    summary: ProductSummary.fromJson(json),
    descriptionHtml: optString(json, 'description_html') ?? '',
    shortDescriptionHtml: optString(json, 'short_description_html'),
    images: listOf(json, 'images', ProductImage.fromJson),
    sku: optString(json, 'sku'),
    maxQuantity: optInt(json, 'max_quantity'),
    attributes: listOf(json, 'attributes', ProductAttribute.fromJson),
    variations: listOf(json, 'variations', ProductVariation.fromJson),
    categories: listOf(json, 'categories', ProductCategory.fromJson),
    related: listOf(json, 'related', ProductSummary.fromJson),
    externalUrl: optString(json, 'external_url'),
    permalink: reqString(json, 'permalink'),
    optionGroups: listOf(json, 'option_groups', OptionGroup.fromJson),
    defaultAttributes: {
      if (json['default_attributes'] case final Map d)
        for (final e in d.entries)
          if (e.value is String && (e.value as String).isNotEmpty)
            '${e.key}': e.value as String,
    },
    addons: listOf(json, 'addons', ProductSummary.fromJson),
    completeLook: listOf(json, 'complete_look', ProductSummary.fromJson),
    info: [
      for (final i in json['info'] is List ? json['info'] as List : const [])
        ?ProductInfo.tryParse(i),
    ],
    badges: [
      for (final b
          in json['badges'] is List ? json['badges'] as List : const [])
        ?enumOrNull(ProductBadge.values, b),
    ],
    expiry: switch (optString(json, 'expiry')) {
      final String e when RegExp(r'^\d{4}-\d{2}$').hasMatch(e) => e,
      _ => null,
    },
    ages: ProductAges.tryParse(json['age_months']),
    dimensions: _lineOf(json['dimensions']),
    makeDays: _lineOf(json['make_days']),
    specs: ProductSpec.listFrom(json['specs']),
    accessories: listOf(json, 'accessories', ProductSummary.fromJson),
    reviewsPreview: ReviewsPreview.tryParse(json['reviews_preview']),
    backInStock: BackInStock.tryParse(json['back_in_stock']),
    brand: optString(json, 'brand'),
  );

  /// 209 Its parts in its own words (ingredients, how to use it, safety,
  /// materials, care, what is in the box), in the shop's order.
  final List<ProductInfo> info;

  /// 209 The promises shown as badges (genuine, safety tested, organic…).
  final List<ProductBadge> badges;

  /// 209 Its batch's expiry, `YYYY-MM`; null: none shown.
  final String? expiry;

  /// 209 The ages it is for; null: none shown.
  final ProductAges? ages;

  /// 209 Its facts (brand, material, volume): the attributes not chosen.
  List<ProductAttribute> get facts => [
    for (final a in attributes)
      if (!a.variation && a.options.isNotEmpty) a,
  ];

  /// 210 A part's words as the shop's API writes them (`text`), or null.
  static String? _lineOf(Object? value) {
    if (value is! Map) return null;
    final text = value['text'];
    return text is String && text.trim().isNotEmpty ? text.trim() : null;
  }

  /// 210 Its size in cm as the server words it ("W 220 × D 95 × H 82 cm");
  /// null for none (and from older servers).
  final String? dimensions;

  /// 210 Made to order: the days it takes ("Made in 3–5 days"); null when
  /// it is ready to send.
  final String? makeDays;

  /// 211 Its specifications, in the shop's order (names in the app's
  /// language); empty: none.
  final List<ProductSpec> specs;

  /// 211 Matching accessories ("Goes with it"); empty: none.
  final List<ProductSummary> accessories;

  /// 212 Its reviews on its page (the bars, the photos, the first ones);
  /// null on older servers.
  final ReviewsPreview? reviewsPreview;

  /// 212 What the signed-in customer waits for; null: not offered.
  final BackInStock? backInStock;

  /// 212 Its brand, when the shop gave one.
  final String? brand;

  /// 208 "Complete the look": a product of each of the shop's other main
  /// categories; empty when the shop has it off.
  final List<ProductSummary> completeLook;

  /// 131 "Add a little more": the gift add-ons offered with it.
  final List<ProductSummary> addons;

  final ProductSummary summary;
  final String descriptionHtml;
  final String? shortDescriptionHtml;
  final List<ProductImage> images;
  final String? sku;
  final int? maxQuantity;
  final List<ProductAttribute> attributes;
  final List<ProductVariation> variations;
  final List<ProductCategory> categories;
  final List<ProductSummary> related;
  final String? externalUrl;
  final String permalink;

  /// 26 Choices made before adding it to the cart (a dish's size or extras).
  final List<OptionGroup> optionGroups;

  /// 131 The variation chosen when the page opens, as its attributes'
  /// values by slug (`default_attributes`); empty: none.
  final Map<String, String> defaultAttributes;

  int get id => summary.id;
  String get name => summary.name;

  /// Attributes the customer chooses before adding to the cart.
  List<ProductAttribute> get choices => [
    for (final a in attributes)
      if (a.variation) a,
  ];
}

enum StoreSectionType {
  banner,
  categories,
  featuredProducts,
  saleProducts,
  newProducts,
  bestSellers,
  unknown,
}

class StoreBanner {
  const StoreBanner({
    required this.imageUrl,
    this.linkProductId,
    this.linkCategoryId,
  });

  factory StoreBanner.fromJson(Json json) => StoreBanner(
    imageUrl: reqString(json, 'image_url'),
    linkProductId: optInt(json, 'link_product_id'),
    linkCategoryId: optInt(json, 'link_category_id'),
  );

  final String imageUrl;
  final int? linkProductId;
  final int? linkCategoryId;
}

class StoreHomeSection {
  const StoreHomeSection({
    required this.type,
    this.title,
    this.banner,
    this.categories = const [],
    this.products = const [],
  });

  factory StoreHomeSection.fromJson(Json json) => StoreHomeSection(
    type: enumFromSnake(
      StoreSectionType.values,
      json['type'],
      StoreSectionType.unknown,
    ),
    title: optString(json, 'title'),
    banner: optObject(json, 'banner', StoreBanner.fromJson),
    categories: listOf(json, 'categories', ProductCategory.fromJson),
    products: listOf(json, 'products', ProductSummary.fromJson),
  );

  final StoreSectionType type;
  final String? title;
  final StoreBanner? banner;
  final List<ProductCategory> categories;
  final List<ProductSummary> products;
}

/// One line of the cart the app keeps, as sent to the plugin.
class CartLineInput {
  const CartLineInput({
    required this.productId,
    required this.quantity,
    this.variationId,
    this.attributes = const {},
    this.options = const [],
    this.addonOf,
    this.bouquet,
  });

  final int productId;
  final int? variationId;
  final int quantity;
  final Map<String, String> attributes;

  /// 162 Part of a bouquet the customer built.
  final BouquetPart? bouquet;

  /// 26 The IDs of the chosen options.
  final List<String> options;

  /// 131 A gift add-on's line: the product of the line it goes with.
  final int? addonOf;

  Json toJson() => {
    'product_id': productId,
    if (variationId != null) 'variation_id': variationId,
    'quantity': quantity,
    if (attributes.isNotEmpty) 'attributes': attributes,
    if (options.isNotEmpty) 'options': options,
    if (addonOf != null) 'addon_of': addonOf,
    if (bouquet != null) 'bouquet': bouquet!.toJson(),
  };
}

/// `POST /store/cart`: the app's cart as the shop prices it now.
class CartQuote {
  const CartQuote({
    required this.lines,
    required this.itemCount,
    required this.subtotal,
    required this.subtotalAmount,
    required this.currency,
    this.coupon,
    this.discount,
    this.shipping,
    this.tax,
    this.total,
    this.totalFinal = false,
    this.points,
    this.taxIncluded,
    this.taxLabel,
    this.deliveryFee,
    this.deliveryZone,
    this.breakdown = const [],
    this.deliveryProblem,
    this.display,
    this.charge,
    this.vendors = const [],
    this.offers = const [],
    this.offersDiscount,
  });

  factory CartQuote.fromJson(Json json) => CartQuote(
    lines: reqListOf(json, 'lines', CartQuoteLine.fromJson),
    itemCount: reqInt(json, 'item_count'),
    subtotal: reqString(json, 'subtotal'),
    subtotalAmount: reqString(json, 'subtotal_amount'),
    currency: reqString(json, 'currency'),
    coupon: optObject(json, 'coupon', CartCoupon.fromJson),
    discount: optString(json, 'discount'),
    shipping: optString(json, 'shipping'),
    tax: optString(json, 'tax'),
    total: optString(json, 'total'),
    totalFinal: boolOr(json, 'total_final', false),
    points: optObject(json, 'points', CartPoints.fromJson),
    taxIncluded: optString(json, 'tax_included'),
    taxLabel: optString(json, 'tax_label'),
    deliveryFee: optString(json, 'delivery_fee'),
    deliveryZone: optString(json, 'delivery_zone'),
    breakdown: [
      for (final line in (json['shipping_breakdown'] as List? ?? const []))
        if (line is Map &&
            line['label'] is String &&
            line['formatted'] is String)
          (
            label: line['label'] as String,
            // 161 In the customer's currency when the server sent it.
            amount: customerText(asJson(line), 'formatted')!,
          ),
    ],
    deliveryProblem: json['delivery_problem'] is Map
        ? optString(asJson(json['delivery_problem']), 'message')
        : null,
    display: DisplayMoney.tryParse(json['display']),
    charge: CartCharge.tryParse(json['charge']),
    vendors: CartVendor.listFrom(json['vendors']),
    offers: CartOffer.listFrom(json['offers']),
    offersDiscount: optString(json, 'offers_discount'),
  );

  /// 289.14 The "Buy X, get Y" offers the cart applied by itself, each with
  /// what it saves and its lines; empty for none (and from older servers).
  final List<CartOffer> offers;

  /// 289.14 What all of [offers] take off the subtotal, before the coupon.
  final String? offersDiscount;

  /// 289 The boutiques of its lines, in the order they first appear; empty
  /// when every line is the store's own (and from older servers).
  final List<CartVendor> vendors;

  /// 135.5 The subtotal and total in the customer's currency; null when none.
  /// 161 And the discount, shipping, taxes and the slot's fee.
  final DisplayMoney? display;

  /// 161 The sums as the customer sees them: in their currency when the
  /// server sent it ("≈ \$13.40"), else the shop's. The shop's own texts
  /// ([subtotal], [total]...) stay for what is charged ([charge]).
  String get shownSubtotal => customerPrice(subtotal, display?.subtotal);
  String? get shownTotal => customerPriceOr(total, display?.total);
  String? get shownDiscount => customerPriceOr(discount, display?['discount']);
  String? get shownShipping => customerPriceOr(shipping, display?['shipping']);
  String? get shownTax => customerPriceOr(tax, display?['tax']);
  String? get shownTaxIncluded =>
      customerPriceOr(taxIncluded, display?['tax_included']);

  /// 135.7 What the card is charged, and in which currency.
  final CartCharge? charge;

  /// 131 The chosen slot's fee, formatted (in [shipping]).
  final String? deliveryFee;

  /// 131 Where it goes as shipping priced it ("Istanbul · 4.2 km").
  final String? deliveryZone;

  /// 131 What made up [shipping].
  final List<({String label, String amount})> breakdown;

  /// 131 Why the delivery chosen so far doesn't work, for the customer.
  final String? deliveryProblem;

  final List<CartQuoteLine> lines;
  final int itemCount;
  final String subtotal;
  final String subtotalAmount;
  final String currency;

  /// 91.1 The coupon the customer typed, and whether it applies.
  final CartCoupon? coupon;

  /// 91.1 Formatted; null without a coupon.
  final String? discount;

  /// 91.1 Formatted; null when the checkout works it out.
  final String? shipping;
  final String? tax;

  /// 91.1 The subtotal less the discount, plus shipping and taxes when
  /// known. Null on older servers.
  final String? total;

  /// 91.1 False when the checkout still adds shipping or taxes.
  final bool totalFinal;

  /// 91.4 The customer's loyalty points; null signed out or without any.
  final CartPoints? points;

  /// 91.5 Formatted: the tax already inside the prices; null otherwise.
  final String? taxIncluded;

  /// 91.5 The tax's name and rate ("KDV 20%"), for [tax] and [taxIncluded].
  final String? taxLabel;
}

enum CouponStatus { applied, invalid, atCheckout }

/// 91.1 A coupon code in the cart.
class CartCoupon {
  const CartCoupon({required this.code, required this.status, this.message});

  factory CartCoupon.fromJson(Json json) => CartCoupon(
    code: reqString(json, 'code'),
    status: switch (optString(json, 'status')) {
      'applied' => CouponStatus.applied,
      'at_checkout' => CouponStatus.atCheckout,
      _ => CouponStatus.invalid,
    },
    message: optString(json, 'message'),
  );

  final String code;
  final CouponStatus status;
  final String? message;
}

class CartQuoteLine {
  const CartQuoteLine({
    required this.productId,
    required this.quantity,
    required this.name,
    required this.unitPrice,
    required this.lineTotal,
    required this.available,
    this.variationId,
    this.imageUrl,
    this.problem,
    this.maxQuantity,
    this.digital = false,
    this.options = const [],
    this.addon = false,
    this.addonOf,
    this.bouquet,
    this.vendorId,
  });

  factory CartQuoteLine.fromJson(Json json) => CartQuoteLine(
    productId: reqInt(json, 'product_id'),
    variationId: optInt(json, 'variation_id'),
    quantity: reqInt(json, 'quantity'),
    name: reqString(json, 'name'),
    imageUrl: optString(json, 'image_url'),
    // 161 In the customer's currency when the server sent it.
    unitPrice:
        customerText(json, 'unit_price') ?? reqString(json, 'unit_price'),
    lineTotal:
        customerText(json, 'line_total') ?? reqString(json, 'line_total'),
    available: reqBool(json, 'available'),
    problem: optString(json, 'problem'),
    maxQuantity: optInt(json, 'max_quantity'),
    digital: boolOr(json, 'digital', false),
    options: listOf(json, 'options', CartLineOption.fromJson),
    addon: boolOr(json, 'addon', false),
    addonOf: optInt(json, 'addon_of'),
    bouquet: BouquetPart.tryParse(json['bouquet']),
    vendorId: cartLineVendorId(json),
  );

  /// 289 The boutique it is from; null: the store's own.
  final int? vendorId;

  /// 131 A gift add-on's line, and the product of the line it goes with.
  final bool addon;
  final int? addonOf;

  /// 162 The bouquet it is part of, as sent.
  final BouquetPart? bouquet;

  final int productId;
  final int? variationId;
  final int quantity;
  final String name;
  final String? imageUrl;
  final String unitPrice;
  final String lineTotal;
  final bool available;
  final String? problem;
  final int? maxQuantity;
  final bool digital;

  /// 26 The chosen options, as priced.
  final List<CartLineOption> options;
}

/// 208 A clothes shop's size chart (`StoreConfig.size_chart`): its titles
/// (the first the size's), then a row per size, in [unit] (cm or in).
class SizeChart {
  const SizeChart({
    required this.headers,
    required this.rows,
    required this.unit,
  });

  /// Null for none, or a chart without titles or rows.
  static SizeChart? tryParse(Object? value) {
    if (value is! Map) return null;
    final headers = [
      for (final h
          in value['headers'] is List ? value['headers'] as List : const [])
        if (h is String) h,
    ];
    final rows = [
      for (final r in value['rows'] is List ? value['rows'] as List : const [])
        if (r is List &&
            r.length == headers.length &&
            r.every((c) => c is String))
          [for (final c in r) c as String],
    ];
    if (headers.length < 2 || rows.isEmpty) return null;
    return SizeChart(
      headers: headers,
      rows: rows,
      unit: value['unit'] == 'in' ? 'in' : 'cm',
    );
  }

  final List<String> headers;
  final List<List<String>> rows;
  final String unit;

  /// Whether a choice's options are the chart's sizes (one of them in its
  /// first column): the choice the size guide goes with.
  bool fits(Iterable<String> options) {
    final sizes = {for (final r in rows) r.first.trim().toLowerCase()};
    return options.any((o) => sizes.contains(o.trim().toLowerCase()));
  }
}
