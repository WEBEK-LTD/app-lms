import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/api/models/models.dart';
import '../../../core/api/yallapp_api.dart';
import '../../../core/data/paged_controller.dart';
import '../../../core/providers.dart';
import 'cart_controller.dart';

final storeHomeProvider = FutureProvider.autoDispose<List<StoreHomeSection>>(
  (ref) => ref.contentApi.getStoreHome(),
);

final productCategoriesProvider = FutureProvider<List<ProductCategory>>(
  (ref) => ref.contentApi.listProductCategories(),
);

final productProvider = FutureProvider.autoDispose.family<ProductDetail, int>(
  (ref, id) => ref.contentApi.getProduct(id),
);

/// 289 The store's boutiques, in the owner's order: none when the app has
/// none.
final storeVendorsProvider = FutureProvider.autoDispose<List<StoreVendor>>(
  (ref) => ref.contentApi.listStoreVendors(),
);

/// 289 Whether the store has boutiques to show: false while they load, on
/// an older server (it has no such list) and without any, so what shows
/// them (the Studio element, the list's link) stays out of the way.
final hasStoreVendorsProvider = Provider.autoDispose<bool>(
  (ref) => ref.watch(storeVendorsProvider).value?.isNotEmpty ?? false,
);

/// 289 One boutique, for its screen.
final storeVendorProvider = FutureProvider.autoDispose.family<StoreVendor, int>(
  (ref, id) => ref.contentApi.getStoreVendor(id),
);

/// The catalog for one search, category, filter and order.
class ProductsController extends PagedController<ProductSummary> {
  ProductsController(this.query);

  final ProductQuery query;

  @override
  Future<Paged<ProductSummary>> fetch(int page) =>
      ref.read(yallappApiProvider).listProducts(query.copyWith(page: page));
}

final productsProvider = NotifierProvider.autoDispose
    .family<ProductsController, PagedState<ProductSummary>, ProductQuery>(
      ProductsController.new,
    );

class ProductReviewsController extends PagedController<Review> {
  ProductReviewsController(this.productId);

  final int productId;
  RatingSummary? summary;

  @override
  Future<Paged<Review>> fetch(int page) async {
    final result = await ref
        .read(yallappApiProvider)
        .listProductReviews(productId, page: page);
    summary = result.summary;
    return result.page;
  }
}

final productReviewsProvider = NotifierProvider.autoDispose
    .family<ProductReviewsController, PagedState<Review>, int>(
      ProductReviewsController.new,
    );

/// 91.1 The coupon code the customer typed in the cart; null without one.
class CartCouponController extends Notifier<String?> {
  @override
  String? build() => null;

  void set(String? code) {
    final value = code?.trim().replaceAll(RegExp(r'\s+'), '').toUpperCase();
    state = value == null || value.isEmpty ? null : value;
  }
}

final cartCouponProvider = NotifierProvider<CartCouponController, String?>(
  CartCouponController.new,
);

/// 91.4 Whether the customer uses their loyalty points on this order.
class CartUsePointsController extends Notifier<bool> {
  @override
  bool build() => false;

  void set(bool use) => state = use;
}

final cartUsePointsProvider = NotifierProvider<CartUsePointsController, bool>(
  CartUsePointsController.new,
);

/// 131 The delivery day and slot and where it goes, as chosen in the cart so
/// far: the quote prices the slot's fee and the shipping by place.
typedef CartDelivery = ({
  String? date,
  String? slot,
  String? country,
  String? city,
  double? lat,
  double? lng,
});

class CartDeliveryController extends Notifier<CartDelivery> {
  @override
  CartDelivery build() =>
      (date: null, slot: null, country: null, city: null, lat: null, lng: null);

  void set(CartDelivery value) {
    if (value != state) state = value;
  }

  void clear() => state = build();
}

final cartDeliveryProvider =
    NotifierProvider<CartDeliveryController, CartDelivery>(
      CartDeliveryController.new,
    );

/// 313 Who the flowers are for and what they say, as answered in the gift
/// sentence on a page (its city, day and time are [cartDeliveryProvider]'s):
/// the checkout opens with them.
typedef GiftIntent = ({String name, String? occasion, String? message});

class GiftIntentController extends Notifier<GiftIntent> {
  @override
  GiftIntent build() => (name: '', occasion: null, message: null);

  void name(String value) => state = (
    name: value.trim(),
    occasion: state.occasion,
    message: state.message,
  );

  void occasion(String? id) =>
      state = (name: state.name, occasion: id, message: state.message);

  /// The card's words, chosen with the occasion they are for.
  void message(String? text, {String? occasion}) => state = (
    name: state.name,
    occasion: occasion ?? state.occasion,
    message: text,
  );

  void clear() => state = build();
}

final giftIntentProvider = NotifierProvider<GiftIntentController, GiftIntent>(
  GiftIntentController.new,
);

/// The cart as the shop prices it now, with the customer's coupon (91.4 and
/// points). Reloads when the cart, the coupon or the points choice changes;
/// 131 and the delivery day, slot and place.
final cartQuoteProvider = FutureProvider.autoDispose<CartQuote?>((ref) {
  final items = ref.watch(cartProvider);
  final coupon = ref.watch(cartCouponProvider);
  final usePoints = ref.watch(cartUsePointsProvider);
  final delivery = ref.watch(cartDeliveryProvider);
  if (items.isEmpty) return Future.value();
  return ref.contentApi.quoteCart(
    [for (final i in items) i.toInput()],
    coupon: coupon,
    usePoints: usePoints,
    deliveryDate: delivery.date,
    deliverySlot: delivery.date != null ? delivery.slot : null,
    // 131 Where it goes, once chosen: the shop prices shipping by it.
    place: DeliveryPlace(
      country: delivery.country,
      city: delivery.city,
      lat: delivery.lat,
      lng: delivery.lng,
    ),
  );
});

/// 131 A day's delivery times, and which can still be chosen. Asked again
/// each time the day is chosen.
final deliverySlotsProvider = FutureProvider.autoDispose
    .family<DeliverySlots, String>(
      (ref, date) => ref.contentApi.getDeliverySlots(date),
    );

/// 131 The card messages by occasion; none when the shop's API has none.
final giftMessagesProvider = FutureProvider.autoDispose<List<GiftOccasion>>((
  ref,
) async {
  try {
    return await ref.contentApi.getGiftMessages();
  } on Object {
    return const [];
  }
});

/// 131 The gift add-ons offered with a product ("Add a little more" in the
/// cart); none when the shop's API has none.
final addonsProvider = FutureProvider.autoDispose
    .family<List<ProductSummary>, int>((ref, productId) async {
      try {
        return await ref.contentApi.getAddons(productId: productId);
      } on Object {
        return const [];
      }
    });

/// 26 Whether a restaurant's kitchen is open now and the times an order can
/// be for. Asked again whenever the cart opens.
final orderTimesProvider = FutureProvider.autoDispose<OrderTimes>(
  (ref) => ref.contentApi.getOrderTimes(),
);

/// 162 Build your bouquet: the flowers, the wraps and the cards to choose
/// from, asked each time it opens.
final bouquetBuilderProvider = FutureProvider.autoDispose<BouquetBuilderData>(
  (ref) => ref.contentApi.getBouquet(),
);
