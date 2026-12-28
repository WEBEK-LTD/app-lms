// 302 Yallapp Courier's own look on every screen: in English, Arabic and
// Turkish, by day and by night, on a 360 px wide phone, and with the words
// at twice their size. Nothing may overflow. With a folder, each screen is
// also written there as a picture:
//
//   ROAD_SHOTS_DIR=/tmp/road flutter test test/store/courier_look_test.dart
import 'dart:io';
import 'dart:ui' as ui;

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';

import '../screenshots/support/map_tiles.dart';
import 'courier_store_screenshots_test.dart' hide main;

const _phone = Device(
  'phone',
  Size(780, 1688),
  2,
  EdgeInsets.only(top: 44, bottom: 24),
);
const _small = Device('small', Size(720, 1280), 2, EdgeInsets.only(top: 24));

typedef _Screen = ({
  CourierPhone Function(String lang) app,
  Future<void> Function(WidgetTester tester, CourierPhone app) go,
});

Future<void> _to(WidgetTester tester, CourierPhone app, String path) async {
  await app.open(tester);
  app.router.go(path);
  await settle(tester);
}

final Map<String, _Screen> _screens = {
  'sign_in': (
    app: (l) => CourierPhone(l, signedIn: false),
    go: (tester, app) async {},
  ),
  'companies': (app: CourierPhone.new, go: (tester, app) async {}),
  'now': (app: CourierPhone.new, go: (tester, app) => app.open(tester)),
  'free': (
    app: (l) => CourierPhone(l, jobs: false),
    go: (tester, app) => app.open(tester),
  ),
  'off': (
    app: (l) => CourierPhone(l, jobs: false, onDuty: false),
    go: (tester, app) => app.open(tester),
  ),
  'jobs': (
    app: CourierPhone.new,
    go: (tester, app) => _to(tester, app, '/courier-jobs'),
  ),
  'job': (
    app: CourierPhone.new,
    go: (tester, app) async {
      await app.open(tester);
      app.router.push('/courier-job/1');
      await settle(tester);
    },
  ),
  'delivered': (
    app: CourierPhone.new,
    go: (tester, app) async {
      await app.open(tester);
      app.router.push('/courier-job/1');
      await settle(tester);
      final delivered = find.byKey(const ValueKey('job-delivered'));
      await tester.tap(delivered);
      await settle(tester);
      await tester.tap(
        find
            .descendant(
              of: find.byType(AlertDialog),
              matching: find.byWidgetPredicate((w) => w is ButtonStyleButton),
            )
            .last,
      );
      await settle(tester);
    },
  ),
  'waiting_job': (
    app: CourierPhone.new,
    go: (tester, app) async {
      await app.open(tester);
      app.router.push('/courier-job/2');
      await settle(tester);
    },
  ),
  'days': (
    app: CourierPhone.new,
    go: (tester, app) => _to(tester, app, '/courier-days'),
  ),
  'days_no_pay': (
    app: (l) => CourierPhone(l, pays: false),
    go: (tester, app) => _to(tester, app, '/courier-days'),
  ),
  'now_no_pay': (
    app: (l) => CourierPhone(l, pays: false),
    go: (tester, app) => app.open(tester),
  ),
  'account': (
    app: CourierPhone.new,
    go: (tester, app) => _to(tester, app, '/account'),
  ),
  'settings': (
    app: CourierPhone.new,
    go: (tester, app) async {
      await app.open(tester);
      app.router.push('/account/settings');
      await settle(tester);
    },
  ),
};

void main() {
  final out = Platform.environment['ROAD_SHOTS_DIR'] ?? '';
  const frame = ValueKey('road-shot');

  setUpAll(() async {
    await loadAppFonts();
    final cache = Directory.systemTemp.createTempSync('courier-look');
    TestDefaultBinaryMessengerBinding.instance.defaultBinaryMessenger
        .setMockMethodCallHandler(
          const MethodChannel('plugins.flutter.io/path_provider'),
          (call) async => cache.path,
        );
  });

  void look(
    String lang,
    String name, {
    required Device device,
    bool dark = false,
    double scale = 1,
  }) {
    final screen = _screens[name]!;
    final id =
        '${lang}_${name}_${dark ? 'dark' : 'light'}'
        '${device == _small ? '_small' : ''}${scale == 1 ? '' : '_large'}';
    testWidgets(id, (tester) async {
      debugDisableShadows = false;
      try {
        seedMapTiles(lat: 30.008, lng: 31.293);
        tester.platformDispatcher
          ..platformBrightnessTestValue = dark
              ? Brightness.dark
              : Brightness.light
          ..textScaleFactorTestValue = scale;
        addTearDown(tester.platformDispatcher.clearAllTestValues);
        final app = screen.app(lang);
        await app.pump(tester, device, frame);
        await screen.go(tester, app);
        expect(tester.takeException(), isNull);
        if (out.isNotEmpty) {
          final image = await capture(tester, frame, device);
          await tester.runAsync(() async {
            final png = await image.toByteData(format: ui.ImageByteFormat.png);
            File('$out/$id.png')
              ..parent.createSync(recursive: true)
              ..writeAsBytesSync(png!.buffer.asUint8List());
          });
          image.dispose();
        }
        await tester.pumpWidget(const SizedBox());
        await tester.pump(const Duration(minutes: 5));
      } finally {
        debugDisableShadows = true;
      }
    });
  }

  for (final name in _screens.keys) {
    for (final lang in languages) {
      look(lang, name, device: _phone);
      look(lang, name, device: _phone, dark: true);
      look(lang, name, device: _small, scale: 2, dark: lang == 'tr');
    }
    look('ar', name, device: _small);
  }
}
