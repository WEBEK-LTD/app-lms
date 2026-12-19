import 'json.dart';
import 'money_models.dart';

/// 289 A store's boutiques: the vendors of a clothes marketplace on the
/// store engine (`GET /store/vendors`, docs/api/openapi.yaml). An app
/// without boutiques, and an older server, sends none of it: every field
/// that points at one is optional.

/// 289 A field under its contract name or its snake-case twin (the hosted
/// API writes both kinds of names).
Object? _either(Json json, String name, String snakeName) =>
    json[name] ?? json[snakeName];

String? _text(Object? value) =>
    value is String && value.trim().isNotEmpty ? value.trim() : null;

int? _int(Object? value) => switch (value) {
  final int v => v,
  final num v => v.toInt(),
  final String v => int.tryParse(v),
  _ => null,
};

/// 289 `Vendor`: a boutique as the store's customers see it.
class StoreVendor {
  const StoreVendor({
    required this.id,
    required this.name,
    this.description,
    this.logoUrl,
    this.coverUrl,
    this.area,
    this.rating,
    this.ratingCount = 0,
    this.productCount = 0,
  });

  /// Null for anything that isn't a boutique with an id and a name.
  static StoreVendor? tryParse(Object? value) {
    if (value is! Map) return null;
    final json = asJson(value);
    final id = _int(json['id']);
    final name = _text(json['name']);
    if (id == null || name == null) return null;
    final rating = json['rating'];
    return StoreVendor(
      id: id,
      name: name,
      description: _text(json['description']),
      logoUrl: _text(_either(json, 'logo', 'logo_url')),
      coverUrl: _text(_either(json, 'cover', 'cover_url')),
      area: _text(json['area']),
      rating: rating is num && rating > 0 ? rating.toDouble() : null,
      ratingCount: _int(_either(json, 'ratingCount', 'rating_count')) ?? 0,
      productCount: _int(_either(json, 'productCount', 'product_count')) ?? 0,
    );
  }

  /// `{ vendors: Vendor[] }`, skipping what can't be read.
  static List<StoreVendor> listFrom(Object? value) => [
    for (final v in value is List ? value : const []) ?StoreVendor.tryParse(v),
  ];

  final int id;
  final String name;
  final String? description;
  final String? logoUrl;
  final String? coverUrl;
  final String? area;

  /// Its customers' average (one decimal); null before anyone rated it.
  final double? rating;
  final int ratingCount;
  final int productCount;
}

/// 289 The boutique a product is from (`vendor` on a product); null for the
/// store's own products.
class ProductVendor {
  const ProductVendor({required this.id, required this.name, this.logoUrl});

  static ProductVendor? tryParse(Object? value) {
    if (value is! Map) return null;
    final json = asJson(value);
    final id = _int(json['id']);
    final name = _text(json['name']);
    if (id == null || name == null) return null;
    return ProductVendor(
      id: id,
      name: name,
      logoUrl: _text(_either(json, 'logo', 'logo_url')),
    );
  }

  final int id;
  final String name;
  final String? logoUrl;
}

/// 289 A boutique's part of the cart (`vendors` on `POST /store/cart`): its
/// name, logo and the subtotal of its lines, formatted as the cart's sums.
class CartVendor {
  const CartVendor({
    required this.id,
    required this.name,
    required this.subtotal,
    this.logoUrl,
  });

  static CartVendor? tryParse(Object? value) {
    if (value is! Map) return null;
    final json = asJson(value);
    final id = _int(json['id']);
    final name = _text(json['name']);
    if (id == null || name == null) return null;
    final raw = json['subtotal'];
    final subtotal = switch (raw) {
      // As the cart's own sums: the shop's text, in the customer's
      // currency when the server sent it.
      String() => customerText(json, 'subtotal') ?? raw,
      Map() =>
        _text(raw['display'] is Map ? raw['display']['formatted'] : null) ??
            _text(raw['formatted']) ??
            '',
      _ => '',
    };
    return CartVendor(
      id: id,
      name: name,
      subtotal: subtotal,
      logoUrl: _text(_either(json, 'logo', 'logo_url')),
    );
  }

  static List<CartVendor> listFrom(Object? value) => [
    for (final v in value is List ? value : const []) ?CartVendor.tryParse(v),
  ];

  final int id;
  final String name;
  final String? logoUrl;

  /// Formatted; empty when the server sent none.
  final String subtotal;
}

/// 289 The boutique a cart line is from (`vendorId`); null: the store's own.
int? cartLineVendorId(Json json) =>
    _int(_either(json, 'vendorId', 'vendor_id'));

/// 289 How a `boutiques` Studio element lays them out: cards in a rail, in
/// a grid, or their logos in a row.
enum StudioBoutiquesStyle { rail, grid, logos }

/// 289 A `boutiques` element's options: its style (a rail by default), how
/// many it shows (1 to 20, 8 by default) and its title (null: the app's
/// "Boutiques"). Read from the element's `boutiques` object, else from the
/// element itself.
class StudioBoutiques {
  const StudioBoutiques({
    this.style = StudioBoutiquesStyle.rail,
    this.count = 8,
    this.title,
  });

  static StudioBoutiques tryParse(Json json) {
    final own = json['boutiques'] is Map
        ? asJson(json['boutiques'])
        : const <String, dynamic>{};
    Object? pick(String key) => own[key] ?? json[key];
    final style = pick('style');
    return StudioBoutiques(
      style:
          StudioBoutiquesStyle.values
              .where((s) => s.name == style)
              .firstOrNull ??
          StudioBoutiquesStyle.rail,
      count: (_int(pick('count')) ?? _int(pick('limit')) ?? 8).clamp(1, 20),
      title: _text(own['title']) ?? _text(json['title']),
    );
  }

  final StudioBoutiquesStyle style;
  final int count;
  final String? title;
}
