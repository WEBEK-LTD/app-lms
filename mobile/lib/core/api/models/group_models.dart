import 'json.dart';
import 'money_models.dart';
import 'store_models.dart';

/// 289.16 Group buying (docs/api/openapi.yaml `ProductGroupDeal`,
/// `StoreGroup`, `StoreGroupMember`): a lower price once enough customers
/// join the same group in time. Joining is free; each member pays only
/// once the group is complete, on the shop's payment page, within 24 hours.
/// An older server, and a shop without group deals, sends none of it.

/// When an open group's time ends by this phone's clock: now and the
/// `seconds_left` the server counted (a phone's clock may be off); null
/// without them, so `ends_at` is read instead.
DateTime? _endsAt(Json json) {
  final left = optInt(json, 'seconds_left');
  if (left == null || left < 0) return null;
  return DateTime.now().add(Duration(seconds: left));
}

/// The customer's place in a product's open group (`ProductGroupDeal.me`).
class GroupPlace {
  const GroupPlace({required this.quantity, required this.joinedAt});

  static GroupPlace? tryParse(Object? value) {
    if (value is! Map) return null;
    final json = asJson(value);
    final quantity = optInt(json, 'quantity');
    final joinedAt = optDate(json, 'joined_at');
    if (quantity == null || quantity < 1 || joinedAt == null) return null;
    return GroupPlace(quantity: quantity, joinedAt: joinedAt);
  }

  final int quantity;
  final DateTime joinedAt;
}

/// `group_deal` on a product: the group price, the group open now (how
/// many joined, when its time ends) or the terms of the next one.
class ProductGroupDeal {
  const ProductGroupDeal({
    required this.id,
    required this.price,
    required this.regularPrice,
    required this.percentOff,
    required this.label,
    required this.size,
    required this.members,
    required this.hours,
    required this.maxQuantity,
    this.variationId,
    this.variationName,
    this.groupId,
    this.endsAt,
    this.me,
    this.needsPlace = false,
  });

  static ProductGroupDeal? tryParse(Object? value) {
    if (value is! Map) return null;
    final json = asJson(value);
    final id = optInt(json, 'id');
    final price = customerText(json, 'price');
    final regular = customerText(json, 'regular_price');
    final size = optInt(json, 'size');
    if (id == null || price == null || regular == null || size == null) {
      return null;
    }
    if (size < 2) return null;
    return ProductGroupDeal(
      id: id,
      price: price,
      regularPrice: regular,
      percentOff: intOr(json, 'percent_off', 0).clamp(0, 100),
      label: optString(json, 'label') ?? '',
      size: size,
      members: intOr(json, 'members', 0).clamp(0, size),
      hours: intOr(json, 'hours', 24),
      maxQuantity: intOr(json, 'max_quantity', 1).clamp(1, 5),
      variationId: optInt(json, 'variation_id'),
      variationName: optString(json, 'variation_name'),
      groupId: optInt(json, 'group_id'),
      endsAt: _endsAt(json) ?? optDate(json, 'ends_at'),
      me: GroupPlace.tryParse(json['me']),
      needsPlace: boolOr(json, 'needs_place', false),
    );
  }

  /// For `POST /me/groups`.
  final int id;

  /// Formatted, in the customer's currency when the server sent it.
  final String price;
  final String regularPrice;
  final int percentOff;

  /// "Group price ₺350" in the language the app asked for.
  final String label;

  /// How many complete a group, and how many joined the open one.
  final int size;
  final int members;

  /// How long a new group stays open.
  final int hours;
  final int maxQuantity;

  /// The variant the deal is on ("Red, L"); null for a product without.
  final int? variationId;
  final String? variationName;

  /// The open group; null when the next customer starts one.
  final int? groupId;
  final DateTime? endsAt;

  /// The signed-in customer's place in the open group (a product's page).
  final GroupPlace? me;

  /// Joining asks where the order goes, as the checkout does
  /// (`StoreConfig.shipping`): the shop delivers to some places only or
  /// prices shipping by place.
  final bool needsPlace;

  int get placesLeft => (size - members).clamp(0, size);

  /// The deal as a join or a leave left it: [group] while it is open (how
  /// many joined, its end, the customer's place); none once it completed,
  /// failed or was left empty, so the next customer starts the next one.
  ProductGroupDeal after(StoreGroup? group, {DateTime? now}) {
    final open = group != null && group.openAt(now ?? DateTime.now());
    final mine = open ? group.me : null;
    return ProductGroupDeal(
      id: id,
      price: price,
      regularPrice: regularPrice,
      percentOff: percentOff,
      label: label,
      size: open ? group.size : size,
      members: open ? group.members : 0,
      hours: hours,
      maxQuantity: maxQuantity,
      variationId: variationId,
      variationName: variationName,
      groupId: open ? group.id : null,
      endsAt: open ? group.endsAt : null,
      me: mine == null
          ? null
          : GroupPlace(quantity: mine.quantity, joinedAt: mine.joinedAt),
      needsPlace: needsPlace,
    );
  }
}

enum GroupStatus { open, complete, failed }

enum GroupOutcome { ordered, outOfStock, unavailable }

/// The order a complete group made for the customer, and its payment.
class GroupOrder {
  const GroupOrder({
    required this.id,
    required this.number,
    required this.status,
    required this.total,
    this.awaitingManualPayment = false,
    this.payUrl,
    this.payBy,
  });

  static GroupOrder? tryParse(Object? value) {
    if (value is! Map) return null;
    final json = asJson(value);
    final id = optInt(json, 'id');
    final total = customerText(json, 'total');
    if (id == null || total == null) return null;
    return GroupOrder(
      id: id,
      number: optString(json, 'number') ?? '$id',
      status: optString(json, 'status') ?? 'pending',
      total: total,
      awaitingManualPayment: boolOr(json, 'awaiting_manual_payment', false),
      payUrl: optString(json, 'pay_url'),
      payBy: optDate(json, 'pay_by'),
    );
  }

  final int id;
  final String number;

  /// `pending` until paid; `processing` or `completed` once paid;
  /// `cancelled` when it wasn't paid in time.
  final String status;
  final String total;
  final bool awaitingManualPayment;

  /// The shop's payment page while it waits for its payment.
  final String? payUrl;
  final DateTime? payBy;

  bool get paid =>
      status == 'processing' || status == 'completed' || status == 'refunded';
  bool get cancelled => status == 'cancelled' || status == 'failed';
}

/// The customer's part of a group.
class GroupMember {
  const GroupMember({
    required this.quantity,
    required this.joinedAt,
    required this.canLeave,
    this.outcome,
    this.order,
  });

  static GroupMember? tryParse(Object? value) {
    if (value is! Map) return null;
    final json = asJson(value);
    final quantity = optInt(json, 'quantity');
    final joinedAt = optDate(json, 'joined_at');
    if (quantity == null || joinedAt == null) return null;
    return GroupMember(
      quantity: quantity,
      joinedAt: joinedAt,
      canLeave: boolOr(json, 'can_leave', false),
      outcome: enumOrNull(GroupOutcome.values, json['outcome']),
      order: GroupOrder.tryParse(json['order']),
    );
  }

  final int quantity;
  final DateTime joinedAt;
  final bool canLeave;
  final GroupOutcome? outcome;
  final GroupOrder? order;
}

/// `StoreGroup`: a group of a deal, as it opened, how many joined and how
/// it ended, with the customer's part when they are in it.
class StoreGroup {
  const StoreGroup({
    required this.id,
    required this.dealId,
    required this.status,
    required this.productId,
    required this.name,
    required this.price,
    required this.size,
    required this.members,
    required this.startedAt,
    required this.endsAt,
    required this.maxQuantity,
    this.variationId,
    this.product,
    this.closedAt,
    this.me,
  });

  factory StoreGroup.fromJson(Json json) {
    final size = reqInt(json, 'size');
    return StoreGroup(
      id: reqInt(json, 'id'),
      dealId: reqInt(json, 'deal_id'),
      status: enumFrom(GroupStatus.values, json['status'], GroupStatus.failed),
      productId: reqInt(json, 'product_id'),
      variationId: optInt(json, 'variation_id'),
      name: optString(json, 'name') ?? '',
      product: json['product'] is Map
          ? ProductSummary.fromJson(asJson(json['product']))
          : null,
      price: customerText(json, 'price') ?? reqString(json, 'price'),
      size: size,
      members: intOr(json, 'members', 0).clamp(0, size),
      startedAt: reqDate(json, 'started_at'),
      endsAt: _endsAt(json) ?? reqDate(json, 'ends_at'),
      closedAt: optDate(json, 'closed_at'),
      maxQuantity: intOr(json, 'max_quantity', 5),
      me: GroupMember.tryParse(json['me']),
    );
  }

  static List<StoreGroup> listFrom(Json json) =>
      listOf(json, 'items', StoreGroup.fromJson);

  final int id;
  final int dealId;
  final GroupStatus status;
  final int productId;
  final int? variationId;

  /// The product (with its variant) in the app's language.
  final String name;

  /// Its card while the shop sells it.
  final ProductSummary? product;
  final String price;
  final int size;
  final int members;
  final DateTime startedAt;
  final DateTime endsAt;
  final DateTime? closedAt;
  final int maxQuantity;
  final GroupMember? me;

  int get placesLeft => (size - members).clamp(0, size);

  /// Open, and its time hasn't ended.
  bool openAt(DateTime now) =>
      status == GroupStatus.open && endsAt.isAfter(now);
}
