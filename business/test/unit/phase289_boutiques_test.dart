import 'dart:convert';

import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:yallapp_business/core/api/api_exception.dart';
import 'package:yallapp_business/core/api/fake_owner_api.dart';
import 'package:yallapp_business/core/api/http_owner_api.dart';
import 'package:yallapp_business/core/api/models.dart';
import 'package:yallapp_business/core/widgets/digits.dart';
import 'package:yallapp_business/features/boutiques/boutique_form_screen.dart';
import 'package:yallapp_business/l10n/app_localizations.dart';

import 'api_client_test.dart' show FakeAdapter, json;

/// 289 A store's boutiques: the Owner API's shapes (docs/api/owner.yaml,
/// Boutique, BoutiqueInput, BoutiqueStatement), the requests, the
/// dashboard's checks made on the phone, and the fake server's rules.

Map<String, Object?> money(int cents, [String currency = 'SAR']) => {
  'amount_cents': cents,
  'currency': currency,
  'formatted': '$currency ${(cents / 100).toStringAsFixed(2)}',
};

Map<String, Object?> boutiqueJson({
  int id = 7,
  Object? fixed,
  Object? percent = 12.5,
}) => {
  'id': id,
  'name': 'Nawar Atelier',
  'description': null,
  'phone': null,
  'area': 'Jeddah',
  'logo_url': 'https://cdn.yallapp.com.tr/b/7/logo.webp',
  'cover_url': null,
  'commission_percent': percent,
  'commission_fixed': fixed,
  'active': true,
  'paused': false,
  'position': 3,
  'products': 14,
  'staff': 2,
};

void main() {
  group('the shapes', () {
    test('a boutique, with nulls and without a fixed amount', () {
      final b = Boutique.fromJson(boutiqueJson());
      expect(b.id, 7);
      expect(b.name, 'Nawar Atelier');
      expect(b.description, isNull);
      expect(b.phone, isNull);
      expect(b.area, 'Jeddah');
      expect(b.logoUrl, 'https://cdn.yallapp.com.tr/b/7/logo.webp');
      expect(b.coverUrl, isNull);
      expect(b.commissionPercent, 12.5);
      expect(b.commissionFixed, isNull);
      expect(b.position, 3);
      expect(b.products, 14);
      expect(b.staff, 2);
      expect(b.open, isTrue);
      expect(b.percentText, '12.5');
    });

    test('a boutique with a fixed amount, a whole share, paused', () {
      final b = Boutique.fromJson({
        ...boutiqueJson(fixed: money(500), percent: 15),
        'paused': true,
        'phone': '+966550102030',
      });
      expect(b.commissionPercent, 15);
      expect(b.percentText, '15');
      expect(b.commissionFixed!.amountCents, 500);
      expect(b.commissionFixed!.currency, 'SAR');
      expect(b.commissionFixed!.major, '5.00');
      expect(b.paused, isTrue);
      expect(b.open, isFalse);
      expect(
        Boutique.fromJson(boutiqueJson(percent: 7.25)).percentText,
        '7.25',
      );
      expect(Boutique.fromJson(boutiqueJson(percent: 0)).percentText, '0');
      expect(
        Boutique.fromJson({...boutiqueJson(), 'active': false}).open,
        isFalse,
      );
    });

    test('a statement, as the server counts it', () {
      final s = BoutiqueStatement.fromJson({
        'boutique_id': 7,
        'month': '2026-12',
        'orders': 2,
        'sales': money(142000),
        'commission': money(21300),
        'net': money(120700),
        'items': [
          {
            'order_id': 1308,
            'paid_at': '2026-12-04T09:30:00Z',
            'sales': money(78000),
            'commission': money(11700),
            'net': money(66300),
          },
          {
            'order_id': 1312,
            'paid_at': '2026-12-18T17:05:00.000Z',
            'sales': money(64000),
            'commission': money(9600),
            'net': money(54400),
          },
        ],
      });
      expect(s.boutiqueId, 7);
      expect(s.month, '2026-12');
      expect(s.orders, 2);
      expect(s.sales.formatted, 'SAR 1420.00');
      expect(s.commission.amountCents, 21300);
      expect(s.net.amountCents, 120700);
      expect(s.items, hasLength(2));
      expect(s.items.first.orderId, 1308);
      expect(s.items.first.paidAt, DateTime.utc(2026, 12, 4, 9, 30));
      expect(s.items.last.net.formatted, 'SAR 544.00');
    });

    test('an empty month', () {
      final s = BoutiqueStatement.fromJson({
        'boutique_id': 7,
        'month': '2026-09',
        'orders': 0,
        'sales': money(0),
        'commission': money(0),
        'net': money(0),
        'items': <Object>[],
      });
      expect(s.items, isEmpty);
      expect(s.net.amountCents, 0);
    });

    test('what is sent: trimmed, empty fields as null', () {
      const input = BoutiqueInput(
        name: '  Mira Couture ',
        description: '  ',
        phone: '+966 55 123 4567',
        area: ' Riyadh ',
        commissionPercent: 7.5,
        commissionFixed: ' 12.50 ',
        paused: true,
      );
      expect(input.toJson(), {
        'name': 'Mira Couture',
        'description': null,
        'phone': '+966 55 123 4567',
        'area': 'Riyadh',
        'commission_percent': 7.5,
        'commission_fixed': '12.50',
        'active': true,
        'paused': true,
        'position': null,
      });
      expect(
        const BoutiqueInput(
          name: 'A',
          commissionFixed: '',
          position: 0,
        ).toJson(),
        containsPair('commission_fixed', null),
      );
      expect(
        const BoutiqueInput(name: 'A', position: 0).toJson()['position'],
        0,
      );
    });

    test('the months: keys, parsing and the last twelve', () {
      expect(monthKey(DateTime.utc(2026, 3, 31)), '2026-03');
      expect(monthOf('2026-12'), DateTime.utc(2026, 12));
      expect(monthOf('2026-13'), isNull);
      expect(monthOf('2026-1'), isNull);
      expect(monthOf(''), isNull);
      final months = statementMonths(DateTime.utc(2026, 2, 10));
      expect(months, hasLength(12));
      expect(months.first, '2026-02');
      expect(months[1], '2026-01');
      expect(months[2], '2025-12');
      expect(months.last, '2025-03');
    });
  });

  group('the dashboard\'s checks, on the phone', () {
    test('an amount as the server reads it', () {
      expect(priceCents('10'), 1000);
      expect(priceCents('10.50'), 1050);
      expect(priceCents('10,5'), 1050);
      expect(priceCents('1,250.50'), 125050);
      expect(priceCents('1.250,5'), 125050);
      expect(priceCents('1.250'), 125000);
      expect(priceCents('٤٥٠٫٥٠'), 45050);
      expect(priceCents('SAR 12', currency: 'SAR'), 1200);
      expect(priceCents('12sar', currency: 'SAR'), 1200);
      expect(priceCents('₺7.5'), 750);
      expect(priceCents('abc'), isNull);
      expect(priceCents('10.5.5x'), isNull);
      expect(priceCents('-5'), isNull);
      // Three digits after a point read as thousands, as on the dashboard.
      expect(priceCents('10.555'), 1055500);
      // The yen has no fractions; the dinar three digits.
      expect(priceCents('450', currency: 'JPY'), 45000);
      expect(priceCents('450.5', currency: 'JPY'), isNull);
      expect(priceCents('1.250', currency: 'KWD'), 125);
      expect(priceCents('1.255', currency: 'KWD'), isNull);
      expect(currencyDigits('jpy'), 0);
      expect(currencyDigits('KWD'), 3);
      expect(currencyDigits(null), 2);
    });

    test('the share and the place in the list', () {
      expect(sharePercent(''), 0);
      expect(sharePercent('15'), 15);
      expect(sharePercent('12,5'), 12.5);
      expect(sharePercent('7.5%'), 7.5);
      expect(sharePercent('٧٫٥'), 7.5);
      expect(sharePercent('50'), 50);
      expect(sharePercent('50.004'), 50.004);
      expect(sharePercent('50.01'), isNull);
      expect(sharePercent('-1'), isNull);
      expect(sharePercent('ten'), isNull);
      expect(listPosition('4'), 4);
      expect(listPosition('٤'), 4);
      expect(listPosition('0'), 0);
      expect(listPosition('10000'), 10000);
      expect(listPosition('10001'), isNull);
      expect(listPosition('1.5'), isNull);
      expect(listPosition('-1'), isNull);
      expect(listPosition(''), isNull);
    });

    test('the messages, by the Owner API\'s field names', () {
      final l10n = lookupAppLocalizations(const Locale('en'));
      expect(
        boutiqueFormErrors(
          l10n,
          name: ' ',
          share: '60',
          fixed: '10.5.5x',
          phone: 'call me',
          position: '1.5',
        ),
        {
          'name': "Enter the boutique's name.",
          'commission_percent': 'Enter your share from 0 to 50%.',
          'commission_fixed': 'Enter an amount like 10 or 10.50.',
          'phone': 'Enter a phone number, or leave it empty.',
          'position': 'Enter a whole number from 0.',
        },
      );
      expect(
        boutiqueFormErrors(
          l10n,
          name: 'Mira',
          share: '',
          fixed: '',
          phone: '',
          position: '',
        ),
        isEmpty,
      );
      expect(
        boutiqueFormErrors(
          l10n,
          name: 'Mira',
          share: '٧٫٥',
          fixed: '١٢٫٥٠',
          phone: '+966 (55) ١٢٣-4567',
          position: '٨',
          currency: 'SAR',
        ),
        isEmpty,
      );
      expect(
        boutiqueFormErrors(
          l10n,
          name: 'Mira',
          share: '1',
          fixed: '12.5',
          phone: '12345',
          position: '',
          currency: 'JPY',
        ).keys,
        ['commission_fixed', 'phone'],
      );
      final ar = lookupAppLocalizations(const Locale('ar'));
      expect(
        boutiqueFormErrors(
          ar,
          name: '',
          share: '',
          fixed: '',
          phone: '',
          position: '',
        )['name'],
        'أدخل اسم البوتيك.',
      );
    });
  });

  group('the requests', () {
    test('list, add, change and a month\'s statement', () async {
      final adapter = FakeAdapter((options, body) async {
        final path = options.uri.path;
        if (path.endsWith('/statement')) {
          return json(200, {
            'boutique_id': 7,
            'month': options.uri.queryParameters['month'] ?? '2026-12',
            'orders': 0,
            'sales': money(0),
            'commission': money(0),
            'net': money(0),
            'items': <Object>[],
          });
        }
        if (options.method == 'GET') {
          return json(200, {
            'items': [boutiqueJson(), boutiqueJson(id: 8, fixed: money(500))],
          });
        }
        return json(options.method == 'POST' ? 201 : 200, boutiqueJson());
      });
      final api = HttpOwnerApi(
        baseUrl: 'https://yallapp.com.tr/api/owner/v1',
        language: () => 'en',
        adapter: adapter,
      );

      final all = await api.boutiques('app 1');
      expect(adapter.requests.last.method, 'GET');
      expect(
        adapter.requests.last.uri.path,
        '/api/owner/v1/apps/app%201/boutiques',
      );
      expect(all.map((b) => b.id), [7, 8]);
      expect(all.last.commissionFixed!.amountCents, 500);

      const input = BoutiqueInput(
        name: 'Mira Couture',
        commissionPercent: 7.5,
        commissionFixed: '12.50',
        position: 8,
      );
      await api.addBoutique('a', input);
      expect(adapter.requests.last.method, 'POST');
      expect(adapter.requests.last.uri.path, '/api/owner/v1/apps/a/boutiques');
      expect(jsonDecode(adapter.bodies.last!), {
        'name': 'Mira Couture',
        'description': null,
        'phone': null,
        'area': null,
        'commission_percent': 7.5,
        'commission_fixed': '12.50',
        'active': true,
        'paused': false,
        'position': 8,
      });

      await api.updateBoutique('a', 7, input);
      expect(adapter.requests.last.method, 'PATCH');
      expect(
        adapter.requests.last.uri.path,
        '/api/owner/v1/apps/a/boutiques/7',
      );

      final s = await api.boutiqueStatement('a', 7, month: '2026-09');
      expect(adapter.requests.last.method, 'GET');
      expect(
        adapter.requests.last.uri.path,
        '/api/owner/v1/apps/a/boutiques/7/statement',
      );
      expect(adapter.requests.last.uri.queryParameters, {'month': '2026-09'});
      expect(s.month, '2026-09');

      // No month: the server's this month.
      await api.boutiqueStatement('a', 7);
      expect(adapter.requests.last.uri.queryParameters, isEmpty);
    });

    test('a plan without marketplaces, and a field refused', () async {
      final adapter = FakeAdapter((options, body) async {
        if (options.method == 'POST') {
          return json(403, {
            'code': 'feature_disabled',
            'message': 'Boutiques come with the marketplace plans.',
          });
        }
        return json(400, {
          'code': 'invalid_request',
          'message': "The request isn't valid.",
          'errors': {'commission_percent': 'Enter your share from 0 to 50%.'},
        });
      });
      final api = HttpOwnerApi(
        baseUrl: 'https://yallapp.com.tr/api/owner/v1',
        language: () => 'en',
        adapter: adapter,
      );
      await expectLater(
        api.addBoutique('a', const BoutiqueInput(name: 'Mira')),
        throwsA(
          isA<ApiException>()
              .having((e) => e.code, 'code', ApiException.featureDisabled)
              .having((e) => e.statusCode, 'status', 403),
        ),
      );
      await expectLater(
        api.updateBoutique('a', 7, const BoutiqueInput(name: 'Mira')),
        throwsA(
          isA<ApiException>().having((e) => e.fieldErrors, 'fields', {
            'commission_percent': 'Enter your share from 0 to 50%.',
          }),
        ),
      );
    });
  });

  group('the fake server', () {
    test('counts the paid parts of the month, not the cancelled', () async {
      final api = FakeOwnerApi();
      const id = FakeOwnerApi.maaradId;
      final s = await api.boutiqueStatement(id, 301);
      expect(s.month, monthKey(api.now.toUtc()));
      expect(s.items.map((l) => l.orderId), [1308, 1312]);
      expect(s.orders, 2);
      expect(s.sales.amountCents, 142000);
      expect(s.commission.amountCents, 21300);
      expect(s.net.amountCents, 120700);
      // A share and a fixed amount: 12.5% + SAR 5.00 on each part.
      final rimal = await api.boutiqueStatement(id, 304);
      expect(rimal.items.map((l) => l.commission.amountCents), [4750, 11625]);
      // An invalid month: this month.
      expect(
        (await api.boutiqueStatement(id, 301, month: 'soon')).month,
        s.month,
      );
    });

    test('adds and changes with the dashboard\'s rules', () async {
      final api = FakeOwnerApi();
      const id = FakeOwnerApi.maaradId;
      final added = await api.addBoutique(
        id,
        const BoutiqueInput(
          name: 'Mira',
          phone: '+966 (55) 123-4567',
          commissionPercent: 7.5,
          commissionFixed: '1.250,5',
        ),
      );
      expect(added.position, 8);
      expect(added.phone, '+966551234567');
      expect(added.commissionFixed!.amountCents, 125050);
      await expectLater(
        api.updateBoutique(
          id,
          added.id,
          const BoutiqueInput(name: 'Mira', commissionPercent: 51),
        ),
        throwsA(
          isA<ApiException>().having((e) => e.fieldErrors.keys, 'fields', [
            'commission_percent',
          ]),
        ),
      );
      api.boutiquePlanApps.clear();
      await expectLater(
        api.addBoutique(id, const BoutiqueInput(name: 'Mira')),
        throwsA(
          isA<ApiException>().having(
            (e) => e.code,
            'code',
            ApiException.featureDisabled,
          ),
        ),
      );
      // A shop whose products are on its website has none.
      api.addSiteShop();
      await expectLater(
        api.boutiques(FakeOwnerApi.siteShopId),
        throwsA(
          isA<ApiException>().having(
            (e) => e.code,
            'code',
            ApiException.notAvailable,
          ),
        ),
      );
    });
  });
}
