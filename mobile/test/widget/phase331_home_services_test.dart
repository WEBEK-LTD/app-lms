import 'dart:convert';
import 'dart:io';

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/misc.dart' show Override;
import 'package:flutter_test/flutter_test.dart';
import 'package:yallapp/core/api/api_exception.dart';
import 'package:yallapp/core/api/models/models.dart';
import 'package:yallapp/core/config/build_config_data.dart';
import 'package:yallapp/core/routing/app_router.dart';
import 'package:yallapp/core/services/external_links.dart';
import 'package:yallapp/core/services/push_service.dart';
import 'package:yallapp/modules/delivery/data/delivery_providers.dart';
import 'package:yallapp/modules/home_services/data/hs_providers.dart';
import 'package:yallapp/modules/home_services/hs_paths.dart';
import 'package:yallapp/modules/home_services/screens/home_screen.dart';
import 'package:yallapp/modules/home_services/screens/request_screen.dart';
import 'package:yallapp/modules/home_services/widgets/hs_map.dart';
import 'package:yallapp/modules/home_services/widgets/hs_widgets.dart';
import 'package:yallapp/modules/home_services/widgets/offers_view.dart';
import 'package:yallapp/modules/home_services/widgets/track_view.dart';

import '../support/fake_api.dart';
import '../support/fixtures.dart';
import '../support/home_services_fake.dart';
import '../support/test_app.dart';

class _Nowhere implements Locator {
  @override
  Future<LocateResult> current() async =>
      const LocateResult.failed(LocateProblem.denied);
}

/// 331 The home services company's app on the hosted API's answers: who is
/// nearest, a request in three taps, its prices, the way here, and what
/// comes after.
void main() {
  const door = (lat: 60.17003, lng: 24.94674);
  final all = jsonDecode(
    File('test/support/home_services/api.json').readAsStringSync(),
  ) as Map<String, dynamic>;
  late HsFake data;
  late FakeApi api;
  final opened = <String>[];

  void company(String lang) {
    data = HsFake(all, language: lang);
    api =
        FakeApi(
            config: {
              ...configJson(lms: null, languages: languagesJson()),
              'home_services': data.config,
            },
          )
          ..me = userJson()
          ..homeServicesHandler = data.answer;
  }

  setUp(() {
    opened.clear();
    company('en');
  });

  Future<TestApp> open(
    WidgetTester tester,
    String? location, {
    bool signedIn = true,
    bool placed = true,
    double height = 844,
    double width = 390,
    double text = 1,
    String lang = 'en',
    bool dark = false,
  }) async {
    final view = tester.view
      ..physicalSize = Size(width, height) * 2
      ..devicePixelRatio = 2;
    tester.platformDispatcher.textScaleFactorTestValue = text;
    addTearDown(view.reset);
    addTearDown(tester.platformDispatcher.clearTextScaleFactorTestValue);
    final app = TestApp(
      api: api,
      appType: AppType.homeServices,
      signedIn: signedIn,
      guest: !signedIn,
      preferences: {
        'settings.language': lang,
        'settings.theme_mode': dark ? 'dark' : 'light',
        if (placed)
          'hs_place': jsonEncode({
            'address': lang == 'ar' ? 'شارع النصر' : 'Al Nasr Street',
            'lat': door.lat,
            'lng': door.lng,
          }),
      },
      overrides: <Override>[
        locatorProvider.overrideWithValue(_Nowhere()),
        openExternalProvider.overrideWithValue((url) async {
          opened.add(url);
          return true;
        }),
      ],
    );
    await app.pump(tester);
    final router = app.container.read(appRouterProvider);
    if (location != null) {
      if (app.container.read(appModuleProvider).isTabPath(location)) {
        router.go(location);
      } else {
        router.push(location);
      }
    }
    await TestApp.settle(tester, 30);
    return app;
  }

  List<Object?> sent(String what) => [
    for (final (path, body) in data.sent)
      if (path == what) body,
  ];

  /// What the app asked lately: [step] done, and looked at again.
  Future<void> look(WidgetTester tester, [int seconds = 16]) async {
    await tester.pump(Duration(seconds: seconds));
    await TestApp.settle(tester, 30);
  }

  testWidgets('opens on who is nearest in each trade, and every service', (
    tester,
  ) async {
    await open(tester, HsPaths.home, signedIn: false, height: 1700);
    expect(find.byType(HsHomeScreen), findsOneWidget);
    expect(find.text('Al Nasr Street'), findsOneWidget);
    for (final s in data.services) {
      expect(find.text(s['name'] as String), findsOneWidget);
    }
    expect(find.textContaining('Nearest Plumber'), findsOneWidget);
    // The four nearest, by their faces, ratings and distance.
    expect(find.byType(HsProRow), findsNWidgets(4));
    final at = api.homeServicesRequests.first.query!;
    expect((at['lat'], at['lng']), (door.lat, door.lng));
    expect(tester.takeException(), isNull);
  });

  testWidgets('a service, what is wrong, and the nearest are asked', (
    tester,
  ) async {
    await open(tester, HsPaths.home, height: 1700);
    await tester.tap(find.text('Plumbing'));
    await TestApp.settle(tester, 30);
    expect(find.text("What's the problem?"), findsOneWidget);
    await tester.tap(find.text('A leak'));
    await TestApp.settle(tester, 40);
    expect(find.byType(HsRequestScreen), findsOneWidget);
    expect(sent('POST /me/home-services/orders'), [
      {
        'service_id': 1,
        'problem': 'A leak',
        'photo_ids': <String>[],
        'place': {
          'address': 'Al Nasr Street',
          ...data.orders.first['place'] as Map,
        }..remove('details'),
        'payment': 'cash',
      },
    ]);
    expect(find.textContaining("We've asked the nearest"), findsOneWidget);
  });

  testWidgets('someone signed out signs in on the way, and it is still sent', (
    tester,
  ) async {
    await open(tester, HsPaths.home, signedIn: false, height: 1700);
    await tester.tap(find.text('Plumbing'));
    await TestApp.settle(tester, 30);
    await tester.tap(find.text('A leak'));
    await TestApp.settle(tester, 40);
    expect(data.orders, isEmpty);
    expect(find.byType(HsSendScreen), findsNothing);
    await tester.enterText(find.byType(TextField).last, '5551234567');
    await TestApp.settle(tester, 5);
    await tester.tap(find.text('Send code'));
    await TestApp.settle(tester, 30);
    await tester.enterText(find.byType(EditableText).first, '123456');
    await TestApp.settle(tester, 60);
    expect(data.orders.single['problem'], 'A leak');
    expect(find.byType(HsRequestScreen), findsOneWidget);
  });

  testWidgets('without an address the map asks for it first', (tester) async {
    await open(tester, HsPaths.home, placed: false, height: 1700);
    expect(find.text('Set your address'), findsWidgets);
    await tester.tap(find.text('Plumbing'));
    await TestApp.settle(tester, 30);
    await tester.tap(find.text('A leak'));
    await TestApp.settle(tester, 40);
    expect(find.byType(HsDropPin), findsOneWidget);
    await look(tester, 1);
    await tester.enterText(find.byType(TextField), '12 Mill Road');
    await TestApp.settle(tester, 10);
    await tester.tap(find.text('Confirm address'));
    await TestApp.settle(tester, 40);
    expect(data.orders, hasLength(1));
  });

  testWidgets('prices come, one is taken, and the way here is followed', (
    tester,
  ) async {
    data.answer('POST', '/me/home-services/orders', null, {
      'service_id': 1,
      'problem': 'A leak',
      'place': {'address': 'Al Nasr Street', 'lat': door.lat, 'lng': door.lng},
      'payment': 'cash',
    });
    final order = data.orders.first;
    await open(tester, HsPaths.order(1));
    expect(find.byType(HsOfferCard), findsNothing);
    data.step(order, count: 3);
    await look(tester, 5);
    expect(find.byType(HsOfferCard), findsNWidgets(3));
    expect(find.text('Nearest to you'), findsOneWidget);
    expect(find.text('Lowest price'), findsOneWidget);

    // A card opens on their work and what they promise.
    await tester.tap(find.byType(HsFace).first);
    await TestApp.settle(tester, 30);
    expect(find.text('Arrives in'), findsOneWidget);
    expect(find.text('14 days'), findsOneWidget);

    final offer = (order['offers'] as List).first as Map;
    await tester.tap(find.textContaining('220'));
    await TestApp.settle(tester, 60);
    expect(sent('POST /me/home-services/orders/1/choose'), [
      {'offer_id': offer['id']},
    ]);
    await tester.pump(const Duration(seconds: 2));
    await TestApp.settle(tester, 30);
    expect(find.byType(HsTrackView), findsOneWidget);
    expect(find.textContaining('is getting ready'), findsOneWidget);

    data.step(order, status: 'on_the_way');
    await look(tester);
    expect(find.textContaining('is on the way'), findsOneWidget);
    await tester.tap(find.text('Call'));
    expect(opened, ['tel:+447700900102']);

    data.step(order, status: 'working');
    await look(tester);
    expect(find.text('Cancel request'), findsNothing);

    data.step(order, status: 'done');
    await look(tester);
    expect(find.textContaining('How was'), findsOneWidget);
    await tester.tap(find.text('5'));
    await TestApp.settle(tester, 20);
    await tester.tap(find.text('Send rating'));
    await TestApp.settle(tester, 30);
    expect(sent('POST /me/home-services/orders/1/rating'), [
      {'stars': 5},
    ]);
    expect(find.textContaining('Under warranty until'), findsOneWidget);
    expect(tester.takeException(), isNull);
  });

  testWidgets('a price that is gone says so and the others stay', (
    tester,
  ) async {
    data.answer('POST', '/me/home-services/orders', null, {
      'service_id': 1,
      'problem': 'A leak',
      'place': {'address': 'x', 'lat': door.lat, 'lng': door.lng},
      'payment': 'cash',
    });
    data.step(data.orders.first, count: 2);
    await open(tester, HsPaths.order(1));
    data.problem = const ApiException(
      statusCode: 409,
      code: 'offer_gone',
      message: "This price isn't there any more.",
    );
    await tester.tap(find.textContaining('220'));
    await TestApp.settle(tester, 90);
    expect(find.text("This price isn't there any more."), findsOneWidget);
    expect(find.byType(HsOfferCard), findsNWidgets(2));
    await tester.pump(const Duration(seconds: 6));
  });

  testWidgets('repairs again under its warranty, and a complaint', (
    tester,
  ) async {
    data.answer('POST', '/me/home-services/orders', null, {
      'service_id': 1,
      'problem': 'A leak',
      'place': {'address': 'x', 'lat': door.lat, 'lng': door.lng},
      'payment': 'cash',
    });
    final order = data.orders.first;
    data.step(order, count: 1);
    data.answer('POST', '/me/home-services/orders/1/choose', null, {
      'offer_id': ((order['offers'] as List).first as Map)['id'],
    });
    data.step(order, status: 'done');
    await open(tester, HsPaths.orders, height: 1500);
    expect(find.text('Done'), findsOneWidget);
    await tester.tap(find.text('A leak'));
    await TestApp.settle(tester, 30);
    await tester.tap(find.text('File a complaint'));
    await TestApp.settle(tester, 30);
    await tester.enterText(find.byType(TextField).last, 'Very late');
    await TestApp.settle(tester, 5);
    await tester.tap(find.text('Send').last);
    await TestApp.settle(tester, 40);
    expect(find.text('Your complaint is being looked at'), findsOneWidget);
    await tester.pump(const Duration(seconds: 6));
    await tester.tap(find.text('Repair it again, free'));
    await TestApp.settle(tester, 30);
    await tester.enterText(find.byType(TextField).last, 'It leaks again');
    await TestApp.settle(tester, 5);
    await tester.tap(find.text('Send').last);
    await TestApp.settle(tester, 50);
    expect(data.orders, hasLength(2));
    expect(find.byType(HsTrackView), findsOneWidget);
    expect(tester.takeException(), isNull);
  });

  testWidgets('messages go both ways', (tester) async {
    data.answer('POST', '/me/home-services/orders', null, {
      'service_id': 1,
      'problem': 'A leak',
      'place': {'address': 'x', 'lat': door.lat, 'lng': door.lng},
      'payment': 'cash',
    });
    final order = data.orders.first;
    data.step(order, count: 1);
    data.answer('POST', '/me/home-services/orders/1/choose', null, {
      'offer_id': ((order['offers'] as List).first as Map)['id'],
    });
    await open(tester, HsPaths.messages(1));
    await tester.enterText(find.byType(TextField), 'The green door');
    await TestApp.settle(tester, 5);
    await tester.testTextInput.receiveAction(TextInputAction.done);
    await TestApp.settle(tester, 20);
    expect(find.text('The green door'), findsOneWidget);
  });

  testWidgets('every screen holds on a small phone with large letters, in '
      'Arabic and by night', (tester) async {
    company('ar');
    data.answer('POST', '/me/home-services/orders', null, {
      'service_id': 1,
      'problem': data.services.first['problems'][0],
      'place': {'address': 'شارع', 'lat': door.lat, 'lng': door.lng},
      'payment': 'cash',
    });
    final order = data.orders.first;
    data.step(order, count: 3);
    final app = await open(
      tester,
      HsPaths.home,
      width: 320,
      height: 640,
      text: 1.6,
      lang: 'ar',
      dark: true,
    );
    final router = app.container.read(appRouterProvider);
    expect(tester.takeException(), isNull);
    for (final to in [HsPaths.orders]) {
      router.go(to);
      await TestApp.settle(tester, 30);
      expect(tester.takeException(), isNull, reason: to);
    }
    for (final to in [HsPaths.address, HsPaths.order(1), HsPaths.messages(1)]) {
      router.push(to);
      await TestApp.settle(tester, 40);
      expect(tester.takeException(), isNull, reason: to);
      router.pop();
      await TestApp.settle(tester, 10);
    }
    data.answer('POST', '/me/home-services/orders/1/choose', null, {
      'offer_id': ((order['offers'] as List).first as Map)['id'],
    });
    for (final status in ['on_the_way', 'done']) {
      data.step(order, status: status);
      app.container.invalidate(hsOrderProvider(1));
      router.push(HsPaths.order(1));
      await TestApp.settle(tester, 40);
      expect(tester.takeException(), isNull, reason: status);
      router.pop();
      await TestApp.settle(tester, 10);
    }
  });

  test('a notification opens what it is about', () {
    String at(Map<String, dynamic> data) => pushTargetLocation(data);
    expect(
      at({'type': 'home_service_update', 'service_request_id': '7'}),
      HsPaths.order(7),
    );
    expect(
      at({
        'type': 'home_service_update',
        'service_request_id': '7',
        'service_about': 'message',
      }),
      HsPaths.messages(7),
    );
    expect(at({'type': 'home_service_job'}), HsPaths.work);
    expect(NotificationType.values.byName('homeServiceJob'), isNotNull);
  });
}
