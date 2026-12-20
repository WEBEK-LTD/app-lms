import 'json.dart';
import 'models.dart' show Money;

/// 289 A store's boutiques (docs/api/owner.yaml, tag Boutiques): other shops
/// selling in the owner's app, each with its products, its staff (who sign
/// in to the partner panel on Yallapp's site) and the owner's commission.

/// `Boutique`: one of the store's boutiques, as the dashboard lists it.
class Boutique {
  const Boutique({
    required this.id,
    required this.name,
    required this.commissionPercent,
    required this.active,
    required this.paused,
    required this.position,
    required this.products,
    required this.staff,
    this.description,
    this.phone,
    this.area,
    this.logoUrl,
    this.coverUrl,
    this.commissionFixed,
  });

  factory Boutique.fromJson(Json json) => Boutique(
    id: integer(json, 'id'),
    name: str(json, 'name'),
    description: optStr(json, 'description'),
    phone: optStr(json, 'phone'),
    area: optStr(json, 'area'),
    logoUrl: optStr(json, 'logo_url'),
    coverUrl: optStr(json, 'cover_url'),
    commissionPercent: number(json, 'commission_percent'),
    commissionFixed: Money.opt(json, 'commission_fixed'),
    active: boolean(json, 'active', true),
    paused: boolean(json, 'paused'),
    position: integer(json, 'position'),
    products: integer(json, 'products'),
    staff: integer(json, 'staff'),
  );

  final int id;
  final String name;
  final String? description;

  /// For the owner and the team; customers don't see it.
  final String? phone;

  /// Its district or city, shown under its name.
  final String? area;
  final String? logoUrl;
  final String? coverUrl;

  /// The owner's share of each order's part, 0 to 50 (12.5).
  final double commissionPercent;

  /// Added to the share on each order's part; null: none.
  final Money? commissionFixed;

  /// Shown in the app.
  final bool active;

  /// Its products aren't sold meanwhile.
  final bool paused;
  final int position;

  /// Its products in the store.
  final int products;

  /// Its staff (partner panel sign-ins).
  final int staff;

  /// Shown and selling.
  bool get open => active && !paused;

  /// The share as the owner typed it: "15", "12.5".
  String get percentText {
    final whole = commissionPercent.truncateToDouble() == commissionPercent;
    if (whole) return commissionPercent.toStringAsFixed(0);
    return commissionPercent
        .toStringAsFixed(2)
        .replaceFirst(RegExp(r'0+$'), '')
        .replaceFirst(RegExp(r'\.$'), '');
  }
}

/// `BoutiqueInput`: a new boutique, or a change (only the fields sent
/// change). [commissionFixed] is in the store's currency as typed ("10.50");
/// null or empty: none. [position] null: last for a new one, unchanged for
/// an edit.
class BoutiqueInput {
  const BoutiqueInput({
    required this.name,
    this.description,
    this.phone,
    this.area,
    this.commissionPercent = 0,
    this.commissionFixed,
    this.active = true,
    this.paused = false,
    this.position,
  });

  final String name;
  final String? description;
  final String? phone;
  final String? area;
  final num commissionPercent;
  final String? commissionFixed;
  final bool active;
  final bool paused;
  final int? position;

  Json toJson() {
    String? text(String? value) {
      final t = value?.trim() ?? '';
      return t.isEmpty ? null : t;
    }

    return {
      'name': name.trim(),
      'description': text(description),
      'phone': text(phone),
      'area': text(area),
      'commission_percent': commissionPercent,
      'commission_fixed': text(commissionFixed),
      'active': active,
      'paused': paused,
      'position': position,
    };
  }
}

/// One of the boutique's parts on the statement.
class BoutiqueStatementLine {
  const BoutiqueStatementLine({
    required this.orderId,
    required this.paidAt,
    required this.sales,
    required this.commission,
    required this.net,
  });

  factory BoutiqueStatementLine.fromJson(Json json) => BoutiqueStatementLine(
    orderId: integer(json, 'order_id'),
    paidAt: date(json, 'paid_at'),
    sales: _money(json, 'sales'),
    commission: _money(json, 'commission'),
    net: _money(json, 'net'),
  );

  final int orderId;
  final DateTime paidAt;
  final Money sales;
  final Money commission;
  final Money net;
}

/// `BoutiqueStatement`: a boutique's month (UTC), as the server counts it:
/// its parts of the orders paid in the month, the order not cancelled nor
/// refunded and the part not cancelled. [net] is what the owner owes the
/// boutique (sales less the commission). Shown as it comes; the app adds
/// nothing up.
class BoutiqueStatement {
  const BoutiqueStatement({
    required this.boutiqueId,
    required this.month,
    required this.orders,
    required this.sales,
    required this.commission,
    required this.net,
    required this.items,
  });

  factory BoutiqueStatement.fromJson(Json json) => BoutiqueStatement(
    boutiqueId: integer(json, 'boutique_id'),
    month: str(json, 'month'),
    orders: integer(json, 'orders'),
    sales: _money(json, 'sales'),
    commission: _money(json, 'commission'),
    net: _money(json, 'net'),
    items: listOf(json, 'items', BoutiqueStatementLine.fromJson),
  );

  final int boutiqueId;

  /// "2026-12".
  final String month;
  final int orders;
  final Money sales;
  final Money commission;
  final Money net;
  final List<BoutiqueStatementLine> items;
}

Money _money(Json json, String key) =>
    Money.fromJson(optObject(json, key) ?? const {});

/// "2026-12" for a month (its year and month only).
String monthKey(DateTime t) =>
    '${t.year.toString().padLeft(4, '0')}-${t.month.toString().padLeft(2, '0')}';

/// The month of "2026-12" (the first, UTC); null when it isn't one.
DateTime? monthOf(String key) {
  final m = RegExp(r'^(\d{4})-(0[1-9]|1[0-2])$').firstMatch(key);
  if (m == null) return null;
  return DateTime.utc(int.parse(m.group(1)!), int.parse(m.group(2)!));
}

/// The last [count] months ("2026-12", newest first) up to [now]'s month in
/// UTC, as the dashboard's statement offers them.
List<String> statementMonths(DateTime now, {int count = 12}) {
  final utc = now.toUtc();
  return [
    for (var i = 0; i < count; i++)
      monthKey(DateTime.utc(utc.year, utc.month - i)),
  ];
}
