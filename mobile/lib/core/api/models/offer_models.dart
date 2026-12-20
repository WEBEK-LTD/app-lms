import 'json.dart';
import 'money_models.dart';

/// 289.14 A store's "Buy X, get Y" offers (docs/api/openapi.yaml
/// `ProductOffer`, `CartOffer`): the badge on a product, and what each
/// offer the cart applied by itself saves. An older server, and a shop
/// without offers, sends none of it.

/// `offer` on a product: its best offer, for the badge. Buy [buy] and get
/// [getCount] more at [percent] off (100: free), the cheapest of them.
class ProductOffer {
  const ProductOffer({
    required this.id,
    required this.buy,
    required this.getCount,
    required this.percent,
    required this.label,
    this.endsAt,
  });

  static ProductOffer? tryParse(Object? value) {
    if (value is! Map) return null;
    final json = asJson(value);
    final id = optInt(json, 'id');
    final buy = optInt(json, 'buy');
    final get = optInt(json, 'get');
    final percent = optInt(json, 'percent');
    if (id == null || buy == null || get == null || percent == null) {
      return null;
    }
    if (buy < 1 || get < 1 || percent < 1 || percent > 100) return null;
    return ProductOffer(
      id: id,
      buy: buy,
      getCount: get,
      percent: percent,
      label: optString(json, 'label') ?? '',
      endsAt: optDate(json, 'ends_at'),
    );
  }

  final int id;
  final int buy;
  final int getCount;

  /// The share off the units got; 100 is free.
  final int percent;

  /// The server's words for it, in the language the app asked for.
  final String label;
  final DateTime? endsAt;

  bool get free => percent >= 100;
}

/// A line an offer touched: its index in the cart's lines, the units it
/// discounted and what it saved on them.
class CartOfferLine {
  const CartOfferLine({
    required this.line,
    required this.productId,
    required this.units,
    required this.saving,
    this.variationId,
  });

  static CartOfferLine? tryParse(Object? value) {
    if (value is! Map) return null;
    final json = asJson(value);
    final line = optInt(json, 'line');
    final productId = optInt(json, 'product_id');
    final saving = customerText(json, 'saving');
    if (line == null || line < 0 || productId == null || saving == null) {
      return null;
    }
    return CartOfferLine(
      line: line,
      productId: productId,
      variationId: optInt(json, 'variation_id'),
      units: intOr(json, 'units', 1),
      saving: saving,
    );
  }

  final int line;
  final int productId;
  final int? variationId;
  final int units;

  /// Formatted, in the customer's currency when the server sent it.
  final String saving;
}

/// `offers` on `POST /store/cart`: an offer the cart applied, what it saves
/// and the lines it touched.
class CartOffer {
  const CartOffer({
    required this.id,
    required this.buy,
    required this.getCount,
    required this.percent,
    required this.label,
    required this.saving,
    this.lines = const [],
  });

  static CartOffer? tryParse(Object? value) {
    if (value is! Map) return null;
    final json = asJson(value);
    final terms = ProductOffer.tryParse(json);
    final saving = customerText(json, 'saving');
    if (terms == null || saving == null) return null;
    return CartOffer(
      id: terms.id,
      buy: terms.buy,
      getCount: terms.getCount,
      percent: terms.percent,
      label: terms.label,
      saving: saving,
      lines: [
        if (json['lines'] is List)
          for (final l in json['lines'] as List) ?CartOfferLine.tryParse(l),
      ],
    );
  }

  static List<CartOffer> listFrom(Object? value) => [
    if (value is List)
      for (final o in value) ?CartOffer.tryParse(o),
  ];

  final int id;
  final int buy;
  final int getCount;
  final int percent;
  final String label;

  /// Formatted, in the customer's currency when the server sent it.
  final String saving;
  final List<CartOfferLine> lines;

  bool get free => percent >= 100;
}
