import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:yallapp/core/api/models/models.dart';
import 'package:yallapp/core/config/build_config_data.dart';
import 'package:yallapp/core/l10n/l10n.dart';
import 'package:yallapp/core/routing/app_router.dart';
import 'package:yallapp/modules/realty/realty_paths.dart';
import 'package:yallapp/modules/realty/screens/project_screen.dart';
import 'package:yallapp/modules/realty/screens/unit_screen.dart';
import 'package:yallapp/modules/realty/widgets/realty_widgets.dart';

import '../support/fake_api.dart';
import '../support/fixtures.dart';
import '../support/realty_fixtures.dart';
import '../support/test_app.dart';

/// 310.4 The real estate company's app on the hosted API's answers: a
/// project's storeys, a home and its instalments, a visit, the search, what
/// is saved and compared, and a contract agreed to.
void main() {
  late RealtyFixture data;
  late FakeApi api;

  setUp(() {
    data = RealtyFixture();
    api =
        FakeApi(
            config: {
              ...configJson(lms: null, languages: languagesJson()),
              'realty': data.config,
            },
          )
          ..me = userJson()
          ..realtyHandler = data.answer;
  });

  Future<TestApp> open(
    WidgetTester tester,
    String location, {
    bool signedIn = true,
    double height = 844,
    double width = 390,
    String lang = 'en',
  }) async {
    final view = tester.view
      ..physicalSize = Size(width, height) * 2
      ..devicePixelRatio = 2;
    addTearDown(view.reset);
    final app = TestApp(
      api: api,
      appType: AppType.realty,
      signedIn: signedIn,
      preferences: {'settings.language': lang},
    );
    await app.pump(tester);
    final router = app.container.read(appRouterProvider);
    if (app.container.read(appModuleProvider).isTabPath(location)) {
      router.go(location);
    } else {
      router.push(location);
    }
    await TestApp.settle(tester, 30);
    return app;
  }

  List<Object?> sent(String method, String path) => [
    for (final r in api.realtyRequests)
      if (r.method == method && r.path == path) r.body,
  ];

  testWidgets('opens on the projects, and on a project from there', (
    tester,
  ) async {
    await open(tester, RealtyPaths.home, signedIn: false);
    expect(find.text('Rawda Tower'), findsWidgets);
    expect(tester.takeException(), isNull);
    await tester.tap(find.text('Explore the project').first);
    await TestApp.settle(tester, 30);
    expect(find.byType(RealtyProjectScreen), findsOneWidget);
  });

  testWidgets('a storey tapped shows its homes, a taken one without a price', (
    tester,
  ) async {
    await open(
      tester,
      RealtyPaths.project(data.projects.first['id'] as int),
      height: 1600,
    );
    expect(find.text('Home 1101'), findsOneWidget);
    expect(find.text('Reserved'), findsWidgets);
    await tester.tap(find.text('7'));
    await TestApp.settle(tester, 20);
    expect(find.text('Home 1101'), findsNothing);
    expect(find.text('Home 701'), findsOneWidget);
    expect(tester.takeException(), isNull);
  });

  testWidgets('a home works out its instalments as they are moved', (
    tester,
  ) async {
    await open(tester, RealtyPaths.unit(data.homeId), height: 2600);
    final price = (data.units['${data.homeId}'] as Map)['price_cents'] as int;
    final long = realtySchedule(
      price,
      downPercent: 10,
      years: 8,
      everyMonths: 3,
    );
    final short = realtySchedule(
      price,
      downPercent: 10,
      years: 4,
      everyMonths: 3,
    );
    String money(int cents) => realtyMoney(
      tester.element(find.byType(RealtyUnitScreen)).l10n,
      cents,
      data.config['currency'] as String,
    );
    // The parts add up to the price, the last taking what rounding left.
    expect(long.count, 32);
    expect(
      price - long.down - long.each * long.count,
      inInclusiveRange(0, 3200),
    );
    expect(find.text(money(long.each)), findsOneWidget);
    await tester.tap(find.text('Over 4 years'));
    await TestApp.settle(tester, 10);
    expect(find.text(money(short.each)), findsOneWidget);
    expect(tester.takeException(), isNull);
  });

  testWidgets('books a visit once its time is chosen, and says so', (
    tester,
  ) async {
    await open(tester, RealtyPaths.visit(unit: data.homeId), height: 1100);
    await tester.tap(find.text('Book a visit').last);
    await TestApp.settle(tester, 10);
    expect(sent('POST', '/me/realty/viewings'), isEmpty);
    await tester.tap(find.text('12:00'));
    await TestApp.settle(tester, 10);
    await tester.tap(find.text('Book a visit').last);
    await TestApp.settle(tester, 30);
    expect(sent('POST', '/me/realty/viewings'), [
      {'date': '2027-03-01', 'time': '12:00', 'unit_id': data.homeId},
    ]);
    expect(find.text('Done'), findsOneWidget);
  });

  testWidgets('searches for rent, and keeps a home with its heart', (
    tester,
  ) async {
    await open(tester, RealtyPaths.search, height: 1400);
    await tester.tap(find.text('For rent').first);
    await TestApp.settle(tester, 20);
    expect(api.realtyRequests.last.query, containsPair('purpose', 'rent'));
    expect(find.byType(UnitCard), findsOneWidget);
    await tester.tap(find.byType(HeartButton));
    await TestApp.settle(tester, 20);
    final id = data.properties.firstWhere((u) => u['purpose'] == 'rent')['id'];
    expect(sent('PUT', '/me/realty/saved/$id'), hasLength(1));
  });

  testWidgets('asks a guest to sign in for what is theirs', (tester) async {
    await open(tester, RealtyPaths.mine, signedIn: false);
    expect(sent('GET', '/me/realty'), isEmpty);
    expect(find.text('Sign in'), findsWidgets);
  });

  testWidgets('a contract is agreed to only by name and by the box', (
    tester,
  ) async {
    data.waiting = true;
    await open(tester, RealtyPaths.contract(data.contractId), height: 4200);
    final sign = find.text('Agree and sign');
    await tester.scrollUntilVisible(
      sign,
      400,
      scrollable: find.byType(Scrollable).first,
    );
    await TestApp.settle(tester, 10);
    await tester.tap(sign);
    await TestApp.settle(tester, 10);
    await tester.enterText(find.byType(TextField), 'Layla Hassan');
    await TestApp.settle(tester, 10);
    await tester.tap(sign);
    await TestApp.settle(tester, 10);
    final path = '/me/realty/contracts/${data.contractId}/sign';
    expect(sent('POST', path), isEmpty);
    await tester.tap(find.byType(Checkbox));
    await TestApp.settle(tester, 10);
    await tester.tap(sign);
    await TestApp.settle(tester, 30);
    expect(sent('POST', path), [
      {'agree': true, 'name': 'Layla Hassan'},
    ]);
    // Signed now: its payments, and nothing left to sign.
    expect(sign, findsNothing);
    await tester.drag(find.byType(ListView), const Offset(0, 5000));
    await TestApp.settle(tester, 20);
    expect(find.text('Paid'), findsWidgets);
  });

  for (final (lang, width) in [('ar', 320.0), ('en', 320.0), ('en', 820.0)]) {
    testWidgets('every screen fits, $lang at $width', (tester) async {
      data = RealtyFixture(lang);
      api.realtyHandler = data.answer;
      final app = await open(
        tester,
        RealtyPaths.home,
        width: width,
        lang: lang,
        height: 700,
      );
      final router = app.container.read(appRouterProvider);
      for (final to in [
        RealtyPaths.search,
        RealtyPaths.saved,
        RealtyPaths.mine,
      ]) {
        router.go(to);
        await TestApp.settle(tester, 20);
        expect(tester.takeException(), isNull, reason: to);
      }
      for (final to in [
        for (final p in data.projects) RealtyPaths.project(p['id'] as int),
        for (final id in data.units.keys) RealtyPaths.unit(int.parse(id)),
        RealtyPaths.tour(data.homeId),
        RealtyPaths.visit(unit: data.homeId),
        '${RealtyPaths.compare}?ids=${data.units.keys.take(3).join(',')}',
        RealtyPaths.contract(data.contractId),
      ]) {
        router.push(to);
        await TestApp.settle(tester, 20);
        expect(tester.takeException(), isNull, reason: to);
        router.pop();
        await TestApp.settle(tester, 20);
      }
    });
  }
}
