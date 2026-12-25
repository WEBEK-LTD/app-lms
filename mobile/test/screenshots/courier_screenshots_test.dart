/// 299.15 Yallapp Courier's own screens for its page on yallapp.com.tr
/// (platform/web/src/site/courier-sections.tsx): the real app with the store
/// listing's sample companies and jobs, in English, Arabic and Turkish.
/// Written as 1080 x 2340 PNGs to build/courier-screens;
/// tool/courier_screenshots.sh makes them the website's small WebP pictures
/// (platform/web/public/screens/courier-*.webp). Skipped unless run with
/// `--dart-define=YALLAPP_SCREENSHOTS=true`.
@Tags(['screenshots'])
library;

import 'dart:io';
import 'dart:typed_data';
import 'dart:ui' as ui;

import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:yallapp/core/widgets/buttons.dart' show SegmentedTabs;

import '../store/courier_store_screenshots_test.dart'
    show CourierPhone, Device, languages, settle;
import 'support/map_tiles.dart';
import 'support/shot.dart';

const _enabled = bool.fromEnvironment('YALLAPP_SCREENSHOTS');
const _out = 'build/courier-screens';

/// The website's phone: 360 x 780 points at 3x, its bars drawn over the app.
final _phone = Device(
  'website',
  shotSize * shotPixelRatio,
  shotPixelRatio,
  const EdgeInsets.only(top: statusBarHeight, bottom: gestureBarHeight),
);

/// The screens, and how to get to each from the companies' list.
final _shots = <String, Future<void> Function(WidgetTester, CourierPhone)>{
  'courier-companies': (tester, app) async {},
  'courier-jobs': (tester, app) => app.open(tester),
  'courier-waiting': (tester, app) async {
    await app.open(tester);
    final tabs = find.descendant(
      of: find.byType(SegmentedTabs),
      matching: find.byType(Text),
    );
    await tester.tap(tabs.at(1));
    await settle(tester);
  },
  // A job to take, and the one picked up.
  'courier-take': (tester, app) => _job(tester, app, 2),
  'courier-job': (tester, app) => _job(tester, app, 1),
};

Future<void> _job(WidgetTester tester, CourierPhone app, int id) async {
  await app.open(tester);
  app.router.push('/courier-job/$id');
  await settle(tester);
}

void main() {
  setUpAll(() async {
    if (!_enabled) return;
    await loadAppFonts();
    // The map's tile cache asks for a folder: a temporary one.
    final cache = Directory.systemTemp.createTempSync('courier-screens');
    TestDefaultBinaryMessengerBinding.instance.defaultBinaryMessenger
        .setMockMethodCallHandler(
          const MethodChannel('plugins.flutter.io/path_provider'),
          (call) async => cache.path,
        );
  });

  for (final lang in languages) {
    for (final MapEntry(key: name, value: open) in _shots.entries) {
      testWidgets('$name $lang', skip: !_enabled, (tester) async {
        debugDisableShadows = false;
        try {
          seedMapTiles(lat: 30.008, lng: 31.293);
          final app = CourierPhone(lang);
          await app.pump(
            tester,
            _phone,
            const ValueKey('courier-screen'),
            around: (app) =>
                withStatusBar(app, lightIcons: ValueNotifier(false)),
          );
          await open(tester, app);
          expect(tester.takeException(), isNull);
          final boundary = tester.renderObject<RenderRepaintBoundary>(
            find.byKey(shotKey),
          );
          await tester.runAsync(() async {
            final image = await boundary.toImage(pixelRatio: shotPixelRatio);
            final data = await image.toByteData(format: ui.ImageByteFormat.png);
            image.dispose();
            final file = File('$_out/$name${lang == 'en' ? '' : '-$lang'}.png');
            await file.parent.create(recursive: true);
            await file.writeAsBytes(Uint8List.view(data!.buffer));
          });
          // The app's timers (polling, animations) run out.
          await tester.pumpWidget(const SizedBox());
          await tester.pump(const Duration(minutes: 5));
        } finally {
          debugDisableShadows = true;
        }
      });
    }
  }
}
