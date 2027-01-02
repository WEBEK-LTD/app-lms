import 'dart:convert';
import 'dart:io';

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/misc.dart' show Override;
import 'package:flutter_test/flutter_test.dart';
import 'package:yallapp/core/api/models/models.dart';
import 'package:yallapp/core/config/build_config_data.dart';
import 'package:yallapp/core/routing/app_router.dart';
import 'package:yallapp/core/services/external_links.dart';
import 'package:yallapp/modules/chat/data/chat_api.dart';
import 'package:yallapp/modules/chat/data/chat_media.dart';
import 'package:yallapp/modules/delivery/data/delivery_providers.dart';
import 'package:yallapp/modules/home_services/data/hs_providers.dart';
import 'package:yallapp/modules/home_services/hs_paths.dart';
import 'package:yallapp/modules/home_services/screens/earnings_screen.dart';
import 'package:yallapp/modules/home_services/screens/job_screen.dart';
import 'package:yallapp/modules/home_services/screens/work_screen.dart';

import '../support/fake_api.dart';
import '../support/fixtures.dart';
import '../support/home_services_fake.dart';
import '../support/test_app.dart';

class _Here implements Locator {
  @override
  Future<LocateResult> current() async =>
      const LocateResult.found((lat: 60.168, lng: 24.94, accuracy: 5));
}

class _Photo extends ChatFile {
  @override
  String get name => 'card.png';
  @override
  int get size => _png.length;
  @override
  String get type => 'image/png';
  @override
  Future<List<int>> read(int start, int end) async => _png;
  static final _png = base64Decode(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
  );
}

class _Picker implements ChatPicker {
  @override
  Future<ChatPick?> pick(ChatPickSource source) async => ChatPicked(_Photo());
}

class _Uploads implements ChunkedUploads {
  _Uploads(this.id);
  final String id;
  @override
  Future<ChatUpload> startUpload({
    required String name,
    required int size,
    required String type,
    int? durationSeconds,
  }) async => ChatUpload.fromJson({
    'id': id,
    'kind': 'image',
    'upload_url': 'https://demo.yallapp.test/u',
    'chunk_bytes': 1 << 20,
    'size': size,
  });
  @override
  Future<ChatUpload> resumeUpload(String uploadId) => throw UnimplementedError();
  @override
  Future<void> completeUpload(String uploadId) async {}
  @override
  Future<int> uploadOffset(String uploadUrl) async => 0;
  @override
  Future<int> sendChunk(String uploadUrl, int offset, List<int> bytes) async =>
      offset + bytes.length;
}

/// 331 The professional's side of the home services app: applying, the
/// requests near them, a price, the job step by step, and their money.
void main() {
  final all =
      jsonDecode(
            File('test/support/home_services/api.json').readAsStringSync(),
          )
          as Map<String, dynamic>;
  late HsProFake data;
  late FakeApi api;
  final opened = <String>[];

  void company(String lang, {String? status = 'active'}) {
    data = HsProFake(all, language: lang, status: status);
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
    String location, {
    bool proApp = true,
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
      signedIn: true,
      build: (b) => proApp
          ? BuildConfigData(
              appType: b.appType,
              role: AppRole.driver,
              appName: b.appName,
              shortName: b.shortName,
              siteUrl: b.siteUrl,
              androidPackage: b.androidPackage,
              iosBundleId: b.iosBundleId,
              versionName: b.versionName,
              versionCode: b.versionCode,
              primaryColor: b.primaryColor,
              splashColor: b.splashColor,
              template: b.template,
              font: b.font,
            )
          : b,
      preferences: {
        'settings.language': lang,
        'settings.theme_mode': dark ? 'dark' : 'light',
      },
      overrides: <Override>[
        locatorProvider.overrideWithValue(_Here()),
        chatPickerProvider.overrideWithValue(_Picker()),
        hsUploadsProvider.overrideWithValue(_Uploads('face')),
        hsPapersProvider.overrideWithValue(_Uploads('paper')),
        openExternalProvider.overrideWithValue((url) async {
          opened.add(url);
          return true;
        }),
      ],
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

  List<Object?> sent(String what) => [
    for (final (path, body) in data.sent)
      if (path == what) body,
  ];
  Future<void> look(WidgetTester tester) async {
    await tester.pump(const Duration(seconds: 13));
    await TestApp.settle(tester, 30);
  }

  testWidgets('their app opens on the nearest request, and has their tabs', (
    tester,
  ) async {
    await open(tester, HsPaths.work);
    expect(find.byType(HsWorkScreen), findsOneWidget);
    expect(find.byType(HsJobCard), findsOneWidget);
    expect(find.text('Taking requests'), findsOneWidget);
    for (final tab in ['My work', 'My jobs', 'Earnings', 'Account']) {
      expect(find.text(tab), findsWidgets, reason: tab);
    }
    // Never whose it is, or the door.
    expect(find.textContaining('Mona'), findsNothing);
    await tester.tap(find.text('Taking requests'));
    await TestApp.settle(tester, 30);
    expect(sent('PATCH /me/home-services/pro'), [
      {'online': false},
    ]);
    expect(find.text("You're off"), findsOneWidget);
    expect(tester.takeException(), isNull);
  });

  testWidgets('a price is sent, taken, and the job goes to its money', (
    tester,
  ) async {
    await open(tester, HsPaths.work);
    final job = data.near.first;
    final id = job['id'];
    await tester.tap(find.text('Send your price'));
    await TestApp.settle(tester, 30);
    await tester.enterText(find.byType(TextField).first, '٣٠٠');
    await TestApp.settle(tester, 5);
    await tester.tap(find.text('7 days'));
    await TestApp.settle(tester, 5);
    await tester.tap(find.text('Send your price').last);
    await TestApp.settle(tester, 40);
    final offer = sent('PUT /me/home-services/pro/orders/$id/offer').single
        as Map;
    expect(offer['price'], '300');
    expect(offer['warranty_days'], 7);
    expect(offer['minutes'], greaterThan(0));

    data.choose(job);
    await look(tester);
    expect(find.byType(HsJobBar), findsOneWidget);
    await tester.tap(find.byType(HsJobBar));
    await TestApp.settle(tester, 40);
    expect(find.byType(HsJobScreen), findsOneWidget);
    expect(find.text('Mona Ahmed'), findsOneWidget);
    await tester.tap(find.text("I'm on my way"));
    await TestApp.settle(tester, 40);
    // Where they are is sent from now on.
    expect(sent('PUT /me/home-services/pro/position'), isNotEmpty);
    await tester.tap(find.byTooltip('Directions'));
    expect(opened.single, contains('destination=60.1'));
    await tester.tap(find.text("I'm at the door"));
    await TestApp.settle(tester, 30);
    await tester.tap(find.text('Start the work'));
    await TestApp.settle(tester, 30);
    await tester.tap(find.text('The work is done'));
    await TestApp.settle(tester, 30);
    expect(find.textContaining('in cash'), findsOneWidget);
    await tester.tap(find.text('I have it, the work is done'));
    await TestApp.settle(tester, 40);
    expect(
      sent('POST /me/home-services/pro/orders/$id/status'),
      [
        for (final s in ['on_the_way', 'arrived', 'working', 'done'])
          {'status': s},
      ],
    );
    expect(find.text('Yours from this job'), findsOneWidget);
    final places = sent('PUT /me/home-services/pro/position').length;
    await look(tester);
    expect(sent('PUT /me/home-services/pro/position'), hasLength(places));
    expect(tester.takeException(), isNull);
  });

  testWidgets('someone new applies with their trades, area and papers', (
    tester,
  ) async {
    company('en', status: null);
    await open(tester, HsPaths.work, proApp: false, height: 1500);
    await tester.tap(find.text('Apply to work'));
    await TestApp.settle(tester, 40);
    await tester.tap(find.text('Plumbing'));
    await TestApp.settle(tester, 5);
    await tester.tap(find.text('Choose on the map'));
    await TestApp.settle(tester, 40);
    await tester.tap(find.text('Save'));
    await TestApp.settle(tester, 40);
    await tester.tap(find.text('Identity card'));
    await TestApp.settle(tester, 30);
    await tester.tap(find.text('Take a photo'));
    await TestApp.settle(tester, 40);
    await tester.tap(find.text('Send application'));
    await TestApp.settle(tester, 50);
    final body = sent('POST /me/home-services/pro').single! as Map;
    expect(body['service_ids'], [1]);
    expect(body['radius_km'], 10);
    expect((body['base'] as Map)['lat'], closeTo(60.168, 0.01));
    expect(body['documents'], [
      {'name': 'Identity card', 'id': 'paper'},
    ]);
    expect(find.text("We're checking your papers"), findsOneWidget);
    expect(tester.takeException(), isNull);
  });

  testWidgets('their page and how far they go are changed in place', (
    tester,
  ) async {
    final app = await open(tester, HsPaths.me, height: 1800);
    await tester.tap(find.text('Painting'));
    await TestApp.settle(tester, 30);
    expect(sent('PATCH /me/home-services/pro'), [
      {
        'service_ids': [1, 4, 5],
      },
    ]);
    app.container.read(appRouterProvider).push(HsPaths.area);
    await TestApp.settle(tester, 40);
    await tester.drag(find.byType(Slider), const Offset(-60, 0));
    await TestApp.settle(tester, 20);
    await tester.tap(find.text('Save'));
    await TestApp.settle(tester, 40);
    final area = sent('PATCH /me/home-services/pro').last! as Map;
    expect(area['radius_km'], lessThan(15));
    expect(area['base'], isNotNull);
  });

  testWidgets('their money says what is between them and the company', (
    tester,
  ) async {
    await open(tester, HsPaths.earnings);
    expect(find.byType(HsEarningsScreen), findsOneWidget);
    expect(find.text('You owe the company'), findsOneWidget);
    expect(find.textContaining('425'), findsNWidgets(3));
  });

  testWidgets('every screen holds on a small phone with large letters, in '
      'Arabic and by night', (tester) async {
    company('ar');
    final app = await open(
      tester,
      HsPaths.work,
      width: 320,
      height: 640,
      text: 1.6,
      lang: 'ar',
      dark: true,
    );
    expect(tester.takeException(), isNull);
    final router = app.container.read(appRouterProvider);
    final job = data.near.first;
    job['offer'] = HsFake.copy((data.steps['priced'] as Map)['offer']);
    data.choose(job);
    final id = job['id'] as int;
    for (final to in [HsPaths.jobs, HsPaths.earnings, HsPaths.work]) {
      router.go(to);
      await TestApp.settle(tester, 30);
      expect(tester.takeException(), isNull, reason: to);
    }
    for (final to in [
      HsPaths.area,
      HsPaths.me,
      HsPaths.job(id),
      HsPaths.job(data.near.first['id'] as int),
      HsPaths.join,
      HsPaths.messages(id),
    ]) {
      router.push(to);
      await TestApp.settle(tester, 40);
      expect(tester.takeException(), isNull, reason: to);
      router.pop();
      await TestApp.settle(tester, 10);
    }
    data.jobs.first['status'] = 'done';
    app.container.invalidate(hsJobProvider(id));
    router.push(HsPaths.job(id));
    await TestApp.settle(tester, 40);
    expect(tester.takeException(), isNull);
  });
}
