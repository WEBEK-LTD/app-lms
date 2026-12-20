import 'dart:math' as math;

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:yallapp_business/core/api/api_exception.dart';
import 'package:yallapp_business/core/api/fake_owner_api.dart';
import 'package:yallapp_business/core/api/models.dart';

import '../support/nav.dart';
import '../support/test_app.dart';

/// 289 A store's boutiques in Yallapp Business: the shop tab's link (only
/// for a store whose products are kept in Yallapp), the list, adding and
/// editing one with the dashboard's checks and the server's answers, and a
/// boutique's monthly statement exactly as the server counts it.

/// Answers one statement of its own, whose totals aren't the sum of its
/// lines: the app must show them as they come.
class _OddStatementApi extends FakeOwnerApi {
  @override
  Future<BoutiqueStatement> boutiqueStatement(
    String appId,
    int boutiqueId, {
    String? month,
  }) async {
    calls.add('boutiqueStatement:${month ?? 'now'}');
    Json money(int cents) => {
      'amount_cents': cents,
      'currency': 'SAR',
      'formatted': 'SAR ${(cents / 100).toStringAsFixed(2)}',
    };
    return BoutiqueStatement.fromJson({
      'boutique_id': boutiqueId,
      'month': month ?? monthKey(DateTime.now().toUtc()),
      'orders': 7,
      'sales': money(99900),
      'commission': money(11100),
      'net': money(88800),
      'items': [
        {
          'order_id': 1312,
          'paid_at': DateTime.now().toUtc().toIso8601String(),
          'sales': money(1000),
          'commission': money(200),
          'net': money(800),
        },
      ],
    });
  }
}

Future<TestApp> _maarad(
  WidgetTester tester, {
  FakeOwnerApi? api,
  String language = 'en',
  Brightness? brightness,
}) async {
  final app = TestApp(
    api: api,
    appId: FakeOwnerApi.maaradId,
    language: language,
    brightness: brightness,
  );
  await app.pump(tester);
  return app;
}

/// Moves the screen's list from its top until [finder] is built (a list
/// builds only what's near the screen; jumps, as a drag on a long text
/// field would scroll the field).
Future<void> _reach(WidgetTester tester, Finder finder) async {
  final list = tester.state<ScrollableState>(find.byType(Scrollable).first);
  final position = list.position;
  if (finder.evaluate().isEmpty) {
    position.jumpTo(0);
    await tester.pump();
  }
  while (finder.evaluate().isEmpty &&
      position.pixels < position.maxScrollExtent) {
    position.jumpTo(math.min(position.pixels + 200, position.maxScrollExtent));
    await tester.pump();
  }
  await tester.ensureVisible(finder);
  await tester.pump();
}

/// [text] is on the screen, once (scrolled to).
Future<void> _sees(WidgetTester tester, String text) async {
  await _reach(tester, find.text(text));
  expect(find.text(text), findsOneWidget);
}

/// Scrolls to [finder] and taps it.
Future<void> _tap(WidgetTester tester, Finder finder) async {
  await _reach(tester, finder);
  await tapOn(tester, finder);
}

Future<void> _type(WidgetTester tester, String key, String text) async {
  final field = find.byKey(ValueKey('boutique-$key'));
  await _reach(tester, field);
  await tester.enterText(field, text);
  await tester.pump();
}

void main() {
  testWidgets('the shop tab links to the boutiques, and the list', (
    tester,
  ) async {
    final app = await _maarad(tester);
    await go(tester, app, '/catalog');
    expect(find.text('Satin midi dress'), findsOneWidget);
    expect(find.byKey(const ValueKey('boutiques-card')), findsOneWidget);
    expect(find.text('7 boutiques · 5 open'), findsOneWidget);

    await tapOn(tester, find.byKey(const ValueKey('boutiques-card')));
    expect(find.text('Boutiques'), findsWidgets);
    expect(find.textContaining('partner panel'), findsOneWidget);
    expect(find.text('Nawar Atelier'), findsOneWidget);
    expect(find.text('\u2068Jeddah\u2069 · 14 products'), findsOneWidget);
    // In the dashboard's order; hidden and paused say so.
    final hidden = find.byKey(const ValueKey('boutique-303'));
    expect(
      find.descendant(of: hidden, matching: find.text('Hidden')),
      findsOneWidget,
    );
    await tester.scrollUntilVisible(
      find.text('Lulu Jewels'),
      200,
      scrollable: find.byType(Scrollable).last,
    );
    expect(
      find.descendant(
        of: find.byKey(const ValueKey('boutique-307')),
        matching: find.text('Paused'),
      ),
      findsOneWidget,
    );
    // A logo not added yet: the initials.
    expect(find.text('LJ'), findsOneWidget);
    expect(tester.takeException(), isNull);
  });

  testWidgets('no link for a restaurant', (tester) async {
    final app = TestApp();
    await app.pump(tester);
    await go(tester, app, '/catalog');
    expect(find.text('Chicken shawarma'), findsOneWidget);
    expect(find.byKey(const ValueKey('boutiques-card')), findsNothing);
    expect(app.api.calls, isNot(contains('boutiques')));
  });

  testWidgets('no link for a shop whose products are on its website', (
    tester,
  ) async {
    final api = FakeOwnerApi()..addSiteShop();
    final app = TestApp(api: api, appId: FakeOwnerApi.siteShopId);
    await app.pump(tester);
    await go(tester, app, '/catalog');
    expect(find.byKey(const ValueKey('boutiques-card')), findsNothing);
    expect(api.calls, isNot(contains('boutiques')));
  });

  testWidgets('a server without boutiques for the app: no link', (
    tester,
  ) async {
    final app = await _maarad(tester);
    app.api.failOn['boutiques'] = const ApiException(
      code: ApiException.notAvailable,
      statusCode: 404,
    );
    await go(tester, app, '/catalog');
    expect(app.api.calls, contains('boutiques'));
    expect(find.text('Satin midi dress'), findsOneWidget);
    expect(find.byKey(const ValueKey('boutiques-card')), findsNothing);
  });

  testWidgets(
    'a store without boutiques: the link, an empty list, and the plan',
    (tester) async {
      final app = TestApp(appId: FakeOwnerApi.flowersId);
      await app.pump(tester);
      await go(tester, app, '/catalog');
      expect(find.text('Other shops selling in your app'), findsOneWidget);
      await tapOn(tester, find.byKey(const ValueKey('boutiques-card')));
      expect(find.text('No boutiques yet'), findsOneWidget);

      await tapOn(tester, find.byKey(const ValueKey('boutique-add')));
      expect(find.text('New boutique'), findsOneWidget);
      await _type(tester, 'name', 'Petal Studio');
      await _tap(tester, find.byKey(const ValueKey('boutique-save')));
      expect(app.api.calls, contains('addBoutique'));
      expect(
        find.text('Boutiques come with the marketplace plans.'),
        findsOneWidget,
      );
      // The plan, read-only (nothing to buy in the app).
      await tapOn(tester, find.text('See the plan'));
      expect(find.text('Plan & storage'), findsOneWidget);
    },
  );

  testWidgets('adding one: the dashboard\'s checks first, then the server', (
    tester,
  ) async {
    final app = await _maarad(tester);
    await push(tester, app, '/boutiques');
    await tapOn(tester, find.byKey(const ValueKey('boutique-add')));
    // The store's currency, from a boutique's fixed amount.
    expect(find.text('Fixed amount per order (SAR)'), findsOneWidget);
    expect(find.text('None yet'), findsNWidgets(2));

    await _type(tester, 'share', '60');
    await _type(tester, 'fixed', '10.5.5x');
    await _type(tester, 'phone', 'call me');
    await _type(tester, 'position', '1.5');
    await _tap(tester, find.byKey(const ValueKey('boutique-save')));
    await _sees(tester, "Enter the boutique's name.");
    await _sees(tester, 'Enter a phone number, or leave it empty.');
    await _sees(tester, 'Enter your share from 0 to 50%.');
    await _sees(tester, 'Enter an amount like 10 or 10.50.');
    await _sees(tester, 'Enter a whole number from 0.');
    expect(app.api.calls, isNot(contains('addBoutique')));

    // Typed on an Arabic keyboard: 7.5%, 12.50 and the phone.
    await _type(tester, 'name', '  Mira Couture ');
    await _type(tester, 'about', 'Evening gowns made to measure.');
    await _type(tester, 'area', 'Riyadh');
    await _type(tester, 'share', '٧٫٥');
    await _type(tester, 'fixed', '١٢٫٥٠');
    await _type(tester, 'phone', '+966 55 ١٢٣ 4567');
    await _type(tester, 'position', '');
    await _tap(tester, find.byKey(const ValueKey('boutique-paused')));
    await _tap(tester, find.byKey(const ValueKey('boutique-save')));
    expect(app.api.calls, contains('addBoutique'));
    expect(find.textContaining('The boutique is added.'), findsOneWidget);

    // Back on the list, last.
    expect(find.text('New boutique'), findsNothing);
    final all = await app.api.boutiques(FakeOwnerApi.maaradId);
    final added = all.last;
    expect(added.name, 'Mira Couture');
    expect(added.description, 'Evening gowns made to measure.');
    expect(added.commissionPercent, 7.5);
    expect(added.commissionFixed!.amountCents, 1250);
    expect(added.phone, '+966551234567');
    expect(added.position, 8);
    expect(added.paused, isTrue);
    expect(added.active, isTrue);
    await tester.scrollUntilVisible(
      find.text('Mira Couture'),
      200,
      scrollable: find.byType(Scrollable).last,
    );
    expect(find.text('Mira Couture'), findsOneWidget);
  });

  testWidgets('a field the server refuses says why under it', (tester) async {
    final app = await _maarad(tester);
    await push(tester, app, '/boutiques/304/edit');
    app.api.failOn['updateBoutique'] = const ApiException(
      code: ApiException.invalidRequest,
      message: "The request isn't valid.",
      statusCode: 400,
      fieldErrors: {'commission_fixed': 'Too much for one order.'},
    );
    await _tap(tester, find.byKey(const ValueKey('boutique-save')));
    await _sees(tester, 'Too much for one order.');
    expect(find.text('Edit the boutique'), findsOneWidget);

    // A failure without fields: its message, and the form stays.
    app.api.failOn['updateBoutique'] = const ApiException(
      code: 'server_error',
      message: 'Something went wrong.',
      statusCode: 500,
    );
    await _tap(tester, find.byKey(const ValueKey('boutique-save')));
    expect(find.text('Something went wrong.'), findsOneWidget);
    expect(find.text('Edit the boutique'), findsOneWidget);
    expect(find.text('Saved'), findsNothing);
  });

  testWidgets('editing one starts from it, and its page shows the change', (
    tester,
  ) async {
    final app = await _maarad(tester);
    await push(tester, app, '/boutiques');
    await tapOn(tester, find.text('Rimal Coats'));
    // Its page: your share with the fixed amount, products, staff, phone.
    expect(find.textContaining('Your share: 12.5% + '), findsOneWidget);
    expect(find.textContaining('SAR 5.00'), findsOneWidget);
    expect(find.text('11 products · 2 staff'), findsOneWidget);
    expect(find.text('Call'), findsOneWidget);
    await tapOn(tester, find.text('Call'));
    expect(app.opened.last, 'tel:+966550102033');

    await tapOn(tester, find.byKey(const ValueKey('boutique-edit')));
    expect(find.text('Edit the boutique'), findsOneWidget);
    expect(find.widgetWithText(TextField, 'Rimal Coats'), findsOneWidget);
    await _reach(tester, find.byKey(const ValueKey('boutique-fixed')));
    expect(find.widgetWithText(TextField, '12.5'), findsOneWidget);
    expect(find.widgetWithText(TextField, '5.00'), findsOneWidget);
    await _reach(tester, find.byKey(const ValueKey('boutique-position')));
    expect(find.widgetWithText(TextField, '4'), findsOneWidget);
    await _type(tester, 'share', '14');
    await _type(tester, 'fixed', '');
    await _tap(tester, find.byKey(const ValueKey('boutique-paused')));
    await _tap(tester, find.byKey(const ValueKey('boutique-save')));
    expect(app.api.calls, contains('updateBoutique'));
    expect(find.text('Saved'), findsOneWidget);

    // Back on its page.
    expect(find.text('Edit the boutique'), findsNothing);
    expect(find.text('Your share: 14%'), findsOneWidget);
    expect(find.text('Paused'), findsOneWidget);
    final saved = (await app.api.boutiques(FakeOwnerApi.maaradId))
        .firstWhere((b) => b.id == 304);
    expect(saved.commissionFixed, isNull);
    expect(saved.paused, isTrue);
    expect(saved.position, 4);
  });

  testWidgets('the statement: the month as the server counts it, and others', (
    tester,
  ) async {
    final app = await _maarad(tester);
    await push(tester, app, '/boutiques/301');
    expect(find.text('Nawar Atelier'), findsWidgets);
    expect(find.text('Monthly statement'), findsOneWidget);
    // This month: two parts paid (the cancelled order isn't counted).
    final now = DateTime.now().toUtc();
    expect(find.byKey(ValueKey('statement-${monthKey(now)}')), findsOneWidget);
    expect(find.text('2'), findsOneWidget);
    expect(find.textContaining('SAR 1,420.00'), findsOneWidget);
    expect(find.textContaining('SAR 213.00'), findsOneWidget);
    expect(find.textContaining('SAR 1,207.00'), findsOneWidget);
    expect(find.textContaining('SAR 544.00'), findsOneWidget);
    expect(find.textContaining('SAR 663.00'), findsOneWidget);
    expect(find.byKey(const ValueKey('statement-line-1312')), findsOneWidget);
    expect(find.byKey(const ValueKey('statement-line-1309')), findsNothing);
    // Nothing after this month.
    final next = tester.widget<IconButton>(
      find.byKey(const ValueKey('month-next')),
    );
    expect(next.onPressed, isNull);

    // The month before.
    await tapOn(tester, find.byKey(const ValueKey('month-previous')));
    expect(app.api.calls.last, 'boutiqueStatement');
    final before = monthKey(DateTime.utc(now.year, now.month - 1));
    expect(find.byKey(ValueKey('statement-$before')), findsOneWidget);
    // One order: its line and the totals say the same.
    expect(find.textContaining('SAR 1,280.00'), findsNWidgets(2));
    expect(find.textContaining('SAR 1,088.00'), findsNWidgets(2));
    expect(find.byKey(const ValueKey('statement-line-1306')), findsOneWidget);
    expect(
      tester
          .widget<IconButton>(find.byKey(const ValueKey('month-next')))
          .onPressed,
      isNotNull,
    );

    // A month from the list: three months ago had none.
    final quiet = monthKey(DateTime.utc(now.year, now.month - 3));
    await tapOn(tester, find.byKey(const ValueKey('month-choose')));
    expect(find.text('Choose a month'), findsOneWidget);
    await tapOn(tester, find.byKey(ValueKey('month-$quiet')));
    expect(find.byKey(ValueKey('statement-$quiet')), findsOneWidget);
    expect(find.text('No paid orders this month.'), findsOneWidget);

    // Back to this month, and an order's part opens the order.
    await tapOn(tester, find.byKey(const ValueKey('month-choose')));
    await tapOn(tester, find.byKey(ValueKey('month-${monthKey(now)}')));
    await tapOn(tester, find.byKey(const ValueKey('statement-line-1312')));
    expect(find.textContaining('Reem Alharbi'), findsWidgets);
  });

  testWidgets('the totals and lines are shown as they come', (tester) async {
    final app = await _maarad(tester, api: _OddStatementApi());
    await push(tester, app, '/boutiques/302');
    expect(find.text('7'), findsOneWidget);
    expect(find.textContaining('SAR 999.00'), findsOneWidget);
    expect(find.textContaining('SAR 111.00'), findsOneWidget);
    expect(find.textContaining('SAR 888.00'), findsOneWidget);
    expect(find.textContaining('SAR 8.00'), findsOneWidget);
    expect(find.textContaining('Sales \u2068SAR 10.00\u2069'), findsOneWidget);
  });

  testWidgets('a statement that fails says why in place', (tester) async {
    final app = await _maarad(tester);
    app.api.failOn['boutiqueStatement'] = const ApiException(
      code: 'server_error',
      message: 'Something went wrong.',
      statusCode: 500,
    );
    await push(tester, app, '/boutiques/301');
    expect(find.text('Something went wrong.'), findsOneWidget);
    await tapOn(tester, find.text('Try again'));
    expect(find.textContaining('SAR 1,420.00'), findsOneWidget);
  });

  testWidgets('Arabic, dark: right to left, the list, a boutique, the form', (
    tester,
  ) async {
    final app = await _maarad(
      tester,
      language: 'ar',
      brightness: Brightness.dark,
    );
    await go(tester, app, '/catalog');
    expect(find.text('البوتيكات'), findsOneWidget);
    final dir = Directionality.of(tester.element(find.text('البوتيكات')));
    expect(dir, TextDirection.rtl);
    await tapOn(tester, find.byKey(const ValueKey('boutiques-card')));
    expect(find.text('مخفي'), findsOneWidget);
    await tapOn(tester, find.text('Nawar Atelier'));
    expect(find.text('الكشف الشهري'), findsOneWidget);
    expect(find.text('المستحق للبوتيك'), findsOneWidget);
    await tapOn(tester, find.byKey(const ValueKey('boutique-edit')));
    expect(find.text('تعديل البوتيك'), findsOneWidget);
    await _type(tester, 'name', '');
    await _tap(tester, find.byKey(const ValueKey('boutique-save')));
    await _sees(tester, 'أدخل اسم البوتيك.');
    expect(tester.takeException(), isNull);
  });

  testWidgets('a small phone, Arabic, larger text: nothing overflows', (
    tester,
  ) async {
    tester.platformDispatcher.textScaleFactorTestValue = 1.3;
    addTearDown(tester.platformDispatcher.clearTextScaleFactorTestValue);
    final app = TestApp(appId: FakeOwnerApi.maaradId, language: 'ar');
    await app.pump(tester, size: const Size(320, 640));
    await push(tester, app, '/boutiques');
    expect(find.text('البوتيكات'), findsOneWidget);
    await push(tester, app, '/boutiques/304');
    await _sees(tester, 'الكشف الشهري');
    await _reach(tester, find.byKey(const ValueKey('statement-line-1310')));
    await push(tester, app, '/boutiques/304/edit');
    await _reach(tester, find.byKey(const ValueKey('boutique-save')));
    expect(tester.takeException(), isNull);
  });

  testWidgets('Turkish: the list and the statement', (tester) async {
    final app = await _maarad(tester, language: 'tr');
    await push(tester, app, '/boutiques');
    expect(find.text('Butikler'), findsOneWidget);
    expect(find.text('Gizli'), findsOneWidget);
    await tapOn(tester, find.text('Sada Denim'));
    expect(find.text('Aylık döküm'), findsOneWidget);
    expect(find.text('Butiğe ödenecek'), findsOneWidget);
  });
}
