part of 'fake_owner_api.dart';

/// 289 Maarad, a clothes store with seven boutiques selling in it, for the
/// fake API: its boutiques kept as the server's JSON (read back with the
/// app's own `fromJson`), its products, and its orders with each
/// boutique's part. Adding and changing a boutique follow the server's
/// rules (lib/catalog/boutiques.ts `parseBoutiqueForm`, lib/owner/
/// boutiques.ts), and the statement counts as the server does: the parts of
/// the orders paid in the month (UTC), the order not cancelled.
mixin _FakeBoutiques implements OwnerApi {
  DateTime get now;
  Future<void> _call(String name);
  AppSummary _app(String appId, [bool Function(AppFeatures f)? feature]);
  Map<String, List<Product>> get _products;
  Map<String, List<Order>> get _orders;

  static const maaradId = '28928928-2892-4289-8289-289289289289';
  static const _currency = 'SAR';

  /// The apps whose plan has marketplaces: adding a boutique needs it
  /// (tests take Maarad out).
  final boutiquePlanApps = <String>{maaradId};

  final _boutiques = <String, List<Json>>{};

  /// Each paid order's boutique parts: its sales and the commission kept
  /// when it was ordered, by boutique.
  final _boutiqueParts =
      <
        String,
        List<
          ({
            int orderId,
            DateTime paidAt,
            bool counted,
            Map<int, (int, int)> parts,
          })
        >
      >{};
  int _nextBoutiqueId = 320;

  AppSummary _maaradApp(PlanSummary? plan) => AppSummary(
    id: maaradId,
    name: 'Maarad',
    type: 'store',
    typeName: 'Store',
    backend: 'hosted',
    state: AccountState.active,
    plan: plan,
    features: const AppFeatures(
      orders: true,
      products: true,
      appUsers: true,
      notifications: true,
      media: true,
      analytics: true,
      preview: true,
      builds: true,
    ),
  );

  void _seedBoutiques() {
    Json money(int cents) => _FakeStudio._money(cents, _currency);
    // name, area, about, share (basis points), fixed, shown, paused,
    // products, staff, phone.
    const rows = [
      (
        'Nawar Atelier',
        'Jeddah',
        'Midi and maxi dresses cut for the evening.',
        1500,
        null,
        true,
        false,
        14,
        2,
        '+966550102030',
      ),
      (
        'Lina Abayas',
        'Riyadh',
        'Flowing abayas in light crepe, classic and kimono.',
        1500,
        null,
        true,
        false,
        9,
        1,
        '+966550102031',
      ),
      (
        'Dar Ward',
        'Dammam',
        'Short dresses and prints for every day.',
        1500,
        null,
        false,
        false,
        6,
        1,
        null,
      ),
      (
        'Rimal Coats',
        'Riyadh',
        'Coats, jackets and knits that last more than a season.',
        1250,
        500,
        true,
        false,
        11,
        2,
        '+966550102033',
      ),
      (
        'Sada Denim',
        'Khobar',
        'Jeans and easy tops, washed and worn in.',
        1500,
        null,
        true,
        false,
        8,
        1,
        '+966550102034',
      ),
      (
        'Kohl Studio',
        'Jeddah',
        'Heels, sneakers and bags in leather.',
        1000,
        1000,
        true,
        false,
        12,
        3,
        '+966550102035',
      ),
      (
        'Lulu Jewels',
        'Madinah',
        'Fine jewellery and sunglasses, small and gold.',
        1500,
        null,
        true,
        true,
        7,
        1,
        null,
      ),
    ];
    _boutiques[maaradId] = [
      for (final (i, r) in rows.indexed)
        {
          'id': 301 + i,
          'name': r.$1,
          'description': r.$3,
          'phone': r.$10,
          'area': r.$2,
          'logo_url': null,
          'cover_url': null,
          'commission_percent': r.$4 / 100,
          'commission_fixed': r.$5 == null ? null : money(r.$5!),
          'active': r.$6,
          'paused': r.$7,
          'position': i + 1,
          'products': r.$8,
          'staff': r.$9,
        },
    ];

    Money price(int cents) => FakeOwnerApi.money(cents, _currency);
    _products[maaradId] = [
      for (final (i, (name, cents, stock)) in const [
        ('Satin midi dress', 64000, 6),
        ('Crepe kimono abaya', 52000, 4),
        ('Wool wrap coat', 89000, 3),
        ('Straight-leg jeans', 31000, 12),
        ('Leather tote', 42000, 0),
        ('Gold hoop earrings', 26000, null),
      ].indexed)
        Product(
          id: 801 + i,
          name: name,
          price: price(cents),
          stock: stock,
          available: stock != 0,
          sales: 9 - i,
        ),
    ];

    // The orders: this month's spread from its first day until now, then
    // the two months before. A line: (boutique, piece, price, how many).
    final utc = now.toUtc();
    final start = DateTime.utc(utc.year, utc.month);
    DateTime thisMonth(double f) => start.add(
      Duration(seconds: (utc.difference(start).inSeconds * f).floor()),
    );
    DateTime before(int months, int day) =>
        DateTime.utc(utc.year, utc.month - months, day, 11, 20);
    final sales = [
      (
        1312,
        thisMonth(0.9),
        'processing',
        'Reem Alharbi',
        [(301, 'Satin midi dress', 64000, 1), (306, 'Leather tote', 42000, 1)],
      ),
      (
        1311,
        thisMonth(0.75),
        'processing',
        'Huda Saleh',
        [(302, 'Crepe kimono abaya', 52000, 1)],
      ),
      (
        1310,
        thisMonth(0.6),
        'completed',
        'Sara Mansour',
        [
          (304, 'Wool wrap coat', 89000, 1),
          (305, 'Straight-leg jeans', 31000, 2),
        ],
      ),
      (
        1309,
        thisMonth(0.45),
        'cancelled',
        'Noor Kamal',
        [(301, 'Satin midi dress', 64000, 1)],
      ),
      (
        1308,
        thisMonth(0.3),
        'completed',
        'Lama Fahad',
        [
          (301, 'Pleated maxi dress', 78000, 1),
          (307, 'Gold hoop earrings', 26000, 1),
        ],
      ),
      (
        1307,
        thisMonth(0.15),
        'completed',
        'Dana Rashid',
        [
          (306, 'Block heels', 38000, 1),
          (304, 'Cable-knit cardigan', 34000, 1),
        ],
      ),
      (
        1306,
        before(1, 26),
        'completed',
        'Maha Omar',
        [(301, 'Satin midi dress', 64000, 2)],
      ),
      (
        1305,
        before(1, 19),
        'completed',
        'Rana Yousef',
        [
          (302, 'Classic black abaya', 46000, 1),
          (305, 'Linen shirt', 22000, 1),
        ],
      ),
      (
        1304,
        before(1, 11),
        'completed',
        'Aseel Nasser',
        [(304, 'Trench coat', 98000, 1)],
      ),
      (
        1303,
        before(1, 4),
        'completed',
        'Joud Khalid',
        [(306, 'Leather tote', 42000, 1), (307, 'Pearl necklace', 33000, 1)],
      ),
      (
        1302,
        before(2, 21),
        'completed',
        'Hessa Ali',
        [(301, 'Pleated maxi dress', 78000, 1)],
      ),
      (
        1301,
        before(2, 8),
        'completed',
        'Wafa Saad',
        [(302, 'Crepe kimono abaya', 52000, 2)],
      ),
    ];
    final boutiques = {
      for (final b in _boutiques[maaradId]!) b['id'] as int: b,
    };
    _boutiqueParts[maaradId] = [
      for (final (id, paidAt, status, _, lines) in sales)
        (
          orderId: id,
          paidAt: paidAt,
          counted: status == 'processing' || status == 'completed',
          parts: {
            for (final vendor in {for (final l in lines) l.$1})
              vendor: () {
                final sub = lines
                    .where((l) => l.$1 == vendor)
                    .fold(0, (n, l) => n + l.$3 * l.$4);
                return (sub, _commission(sub, boutiques[vendor]!));
              }(),
          },
        ),
    ];
    _orders[maaradId] = [
      for (final (id, paidAt, status, who, lines) in sales)
        Order(
          id: id,
          number: '$id',
          status: status,
          statusLabel: FakeOwnerApi._statusLabel(status),
          total: price(lines.fold(0, (n, l) => n + l.$3 * l.$4)),
          lines: [
            for (final l in lines)
              OrderLine(name: l.$2, quantity: l.$4, unit: price(l.$3)),
          ],
          customer: Customer(
            name: who,
            phone: '+96655010${id % 100}77',
            city: 'Riyadh',
          ),
          createdAt: paidAt,
          paidAt: paidAt,
          nextStatuses: status == 'processing'
              ? const ['completed', 'cancelled']
              : const [],
        ),
    ];
  }

  /// The owner's commission on a part: the share (rounded) plus the fixed
  /// amount, never more than the part.
  static int _commission(int sub, Json boutique) {
    final bp = ((boutique['commission_percent'] as num) * 100).round();
    final fixed = (boutique['commission_fixed'] as Json?)?['amount_cents'];
    final cents = (sub * bp / 10000).round() + ((fixed as int?) ?? 0);
    return cents.clamp(0, sub);
  }

  /// A store whose products are kept in Yallapp, as the server's
  /// `storeScope`; else 404 `not_available`.
  void _store(String appId) {
    final app = _app(appId, (f) => f.products);
    if (app.backend != 'hosted') {
      throw const ApiException(
        code: ApiException.notAvailable,
        statusCode: 404,
      );
    }
  }

  List<Json> _boutiquesOf(String appId) => (_boutiques[appId] ??= [])
    ..sort(
      (a, b) => (a['position'] as int).compareTo(b['position'] as int) != 0
          ? (a['position'] as int).compareTo(b['position'] as int)
          : (a['id'] as int).compareTo(b['id'] as int),
    );

  Json _boutique(String appId, int id) =>
      _boutiquesOf(appId).where((b) => b['id'] == id).firstOrNull ??
      _FakeStudio._missing();

  @override
  Future<List<Boutique>> boutiques(String appId) async {
    await _call('boutiques');
    _store(appId);
    return [for (final b in _boutiquesOf(appId)) Boutique.fromJson(b)];
  }

  @override
  Future<Boutique> addBoutique(String appId, BoutiqueInput boutique) async {
    await _call('addBoutique');
    _store(appId);
    if (!boutiquePlanApps.contains(appId)) {
      throw const ApiException(
        code: ApiException.featureDisabled,
        message: 'Boutiques come with the marketplace plans.',
        statusCode: 403,
      );
    }
    final all = _boutiquesOf(appId);
    final fields = _parseBoutique(boutique.toJson());
    final json = <String, dynamic>{
      'id': _nextBoutiqueId++,
      ...fields,
      'logo_url': null,
      'cover_url': null,
      'position':
          fields['position'] ??
          all.fold<int>(
                0,
                (n, b) => b['position'] as int > n ? b['position'] as int : n,
              ) +
              1,
      'products': 0,
      'staff': 0,
    };
    all.add(json);
    return Boutique.fromJson(json);
  }

  @override
  Future<Boutique> updateBoutique(
    String appId,
    int boutiqueId,
    BoutiqueInput boutique,
  ) async {
    await _call('updateBoutique');
    _store(appId);
    final current = _boutique(appId, boutiqueId);
    final fields = _parseBoutique(boutique.toJson(), current: current);
    current.addAll({
      ...fields,
      'position': fields['position'] ?? current['position'],
    });
    return Boutique.fromJson(current);
  }

  /// The body as the dashboard's form reads it (missing fields keep
  /// [current]'s), checked with its rules; the boutique's JSON fields, or
  /// 400 with the API's field names.
  Json _parseBoutique(Json body, {Json? current}) {
    String text(String key, int max, Object? fallback) {
      final v = body.containsKey(key) ? (body[key] ?? '') : fallback ?? '';
      final t = v is String ? v.trim() : (v is num ? '$v' : '');
      return t.length > max ? t.substring(0, max) : t;
    }

    final fixedNow = current?['commission_fixed'] as Json?;
    final errors = <String, String>{};
    final name = text('name', 80, current?['name']);
    if (name.isEmpty) errors['name'] = "Enter the boutique's name.";
    final percentText = text(
      'commission_percent',
      12,
      current?['commission_percent'],
    ).replaceAll(',', '.').replaceAll('%', '');
    final percent = percentText.isEmpty ? 0 : double.tryParse(percentText);
    final bp = percent == null || !percent.isFinite
        ? null
        : (percent * 100).round();
    if (bp == null || percent! < 0 || bp > 5000) {
      errors['commission_percent'] = 'Enter your share from 0 to 50%.';
    }
    final fixedText = text(
      'commission_fixed',
      20,
      fixedNow == null ? null : Money.fromJson(fixedNow).major,
    );
    final fixed = fixedText.isEmpty
        ? null
        : priceCents(fixedText, currency: _currency);
    if (fixedText.isNotEmpty && fixed == null) {
      errors['commission_fixed'] = 'Enter an amount like 10 or 10.50.';
    }
    final phone = text('phone', 24, current?['phone']);
    if (phone.isNotEmpty && !RegExp(r'^\+?[\d\s()-]{6,24}$').hasMatch(phone)) {
      errors['phone'] = 'Enter a phone number, or leave it empty.';
    }
    final positionText = text('position', 6, current?['position']);
    final position = positionText.isEmpty
        ? null
        : double.tryParse(positionText);
    if (positionText.isNotEmpty &&
        (position == null ||
            position != position.truncateToDouble() ||
            position < 0 ||
            position > 10000)) {
      errors['position'] = 'Enter a whole number from 0.';
    }
    if (errors.isNotEmpty) {
      _FakeStudio._invalid("The request isn't valid.", errors);
    }
    bool flag(String key, bool fallback) =>
        body.containsKey(key) ? body[key] == true : fallback;
    final description = text('description', 500, current?['description']);
    final area = text('area', 80, current?['area']);
    return {
      'name': name,
      'description': description.isEmpty ? null : description,
      'phone': phone.isEmpty ? null : phone.replaceAll(RegExp(r'[\s()-]'), ''),
      'area': area.isEmpty ? null : area,
      'commission_percent': bp! / 100,
      'commission_fixed': fixed == null
          ? null
          : _FakeStudio._money(fixed, _currency),
      'active': flag('active', current?['active'] as bool? ?? true),
      'paused': flag('paused', current?['paused'] as bool? ?? false),
      'position': position?.toInt(),
    };
  }

  @override
  Future<BoutiqueStatement> boutiqueStatement(
    String appId,
    int boutiqueId, {
    String? month,
  }) async {
    await _call('boutiqueStatement');
    _store(appId);
    _boutique(appId, boutiqueId);
    final from = monthOf(month ?? '') ?? monthOf(monthKey(now.toUtc()))!;
    final to = DateTime.utc(from.year, from.month + 1);
    final rows =
        [
          for (final o in [...?_boutiqueParts[appId]])
            if (o.counted &&
                !o.paidAt.isBefore(from) &&
                o.paidAt.isBefore(to) &&
                o.parts.containsKey(boutiqueId))
              (o.orderId, o.paidAt, o.parts[boutiqueId]!),
        ]..sort(
          (a, b) => a.$2.compareTo(b.$2) != 0
              ? a.$2.compareTo(b.$2)
              : a.$1.compareTo(b.$1),
        );
    Json money(int cents) => _FakeStudio._money(cents, _currency);
    int sum(int Function((int, DateTime, (int, int)) r) f) =>
        rows.fold(0, (n, r) => n + f(r));
    return BoutiqueStatement.fromJson({
      'boutique_id': boutiqueId,
      'month': monthKey(from),
      'orders': rows.length,
      'sales': money(sum((r) => r.$3.$1)),
      'commission': money(sum((r) => r.$3.$2)),
      'net': money(sum((r) => r.$3.$1 - r.$3.$2)),
      'items': [
        for (final (id, paidAt, (sales, commission)) in rows)
          {
            'order_id': id,
            'paid_at': paidAt.toIso8601String(),
            'sales': money(sales),
            'commission': money(commission),
            'net': money(sales - commission),
          },
      ],
    });
  }
}
