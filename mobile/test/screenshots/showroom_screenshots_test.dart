/// 260.8 The car showroom's pictures for its page on the website
/// (/solutions/car-showroom): the real app drawing a project started from
/// each of its three templates (Diwan, Mizan, Layan) with the sample cars,
/// and the cars, a car's page and renting one with its quote; 266 and the
/// two premium templates (Majd, Raya), their homes, cars and a car's page,
/// renting one in Raya. Written as 1080 x 2340 PNGs to
/// build/showroom-screens; tool/showroom_screenshots.sh
/// makes them the website's small WebP pictures
/// (platform/web/public/screens/showroom-*.webp). Skipped unless run with
/// `--dart-define=YALLAPP_SCREENSHOTS=true`.
@Tags(['screenshots'])
library;

import 'dart:io';
import 'dart:typed_data';
import 'dart:ui' as ui;

import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:go_router/go_router.dart';
import 'package:yallapp/core/config/build_config_data.dart';
import 'package:yallapp/core/format/dates.dart';
import 'package:yallapp/modules/car_showroom/showroom_paths.dart';
import 'package:yallapp/modules/car_showroom/screens/rent_screen.dart'
    show ShowroomPriceCard;

import '../support/test_app.dart';
import 'support/screens.dart';
import 'support/showroom.dart';

const _enabled = bool.fromEnvironment('YALLAPP_SCREENSHOTS');
const _out = 'build/showroom-screens';

/// The Audi A4 allroad for rent and the featured Porsche 911 (964) for sale
/// (test/support/showroom/api.json).
const _rentId = 10;
const _saleId = 1;

/// 266 The premium templates' own cars: Majd's 300 SL Gullwing and Raya's
/// BMW M4 for sale, and the Mercedes-Benz E 300 for rent.
const _gullwingId = 8;
const _m4Id = 6;
const _eClassId = 11;

/// 266 The home scrolled [by] logical pixels down, to show what follows
/// its first screen; null, to its end.
Future<void> _scrolled(WidgetTester tester, double? by) async {
  await TestApp.settle(tester, 20);
  final list = find
      .byWidgetPredicate(
        (w) => w is Scrollable && w.axisDirection == AxisDirection.down,
      )
      .first;
  final position = tester.state<ScrollableState>(list).position;
  // Twice to the end: the list knows how long it is once its end is built.
  for (var i = 0; i < (by == null ? 3 : 1); i++) {
    position.jumpTo(by ?? position.maxScrollExtent);
    await TestApp.settle(tester, 20);
  }
}

Shot _shot(
  String name,
  String template, {
  bool dark = false,
  String language = 'en',
  String? location,
  Future<void> Function(WidgetTester tester, GoRouter router)? after,
}) => Shot(
  name,
  api: () => showroomStudioApi(template, language: language),
  // 266 Each template as its own showroom.
  appName: showroomName(template, language),
  appType: AppType.carShowroom,
  dark: dark,
  language: language,
  location: location,
  prepare: (tester) => prepareShowroom(tester, template),
  overrides: showroomFontOverrides,
  after: after,
);

/// Picks three days from two days ahead on the rental's calendar, then
/// brings its quote into view.
Future<void> _threeDays(WidgetTester tester) async {
  final now = DateTime.now();
  final today = DateTime(now.year, now.month, now.day);
  var pickup = addDays(today, 2);
  if (addDays(pickup, 3).month != pickup.month) {
    pickup = DateTime(pickup.year, pickup.month + 1, 2);
  }
  final back = addDays(pickup, 3);
  Future<void> tap(Finder finder) async {
    await tester.ensureVisible(finder);
    await tester.pumpAndSettle();
    await tester.tap(finder);
    await tester.pumpAndSettle();
  }

  if (pickup.month != today.month) {
    await tap(find.byKey(const ValueKey('showroom-month-next')));
  }
  await tap(find.byKey(ValueKey('showroom-day-${isoDate(pickup)}')));
  await tap(find.byKey(ValueKey('showroom-day-${isoDate(back)}')));
  // The price as quoted, under the calendar, the time and the extras.
  final card = find.byType(ShowroomPriceCard);
  await tester.scrollUntilVisible(
    card,
    300,
    scrollable: find
        .byWidgetPredicate(
          (w) => w is Scrollable && w.axisDirection == AxisDirection.down,
        )
        .first,
  );
  await tester.pumpAndSettle();
  await Scrollable.ensureVisible(tester.element(card), alignment: 0.2);
  await tester.pumpAndSettle();
  expect(find.text('Deposit paid in the app'), findsOneWidget);
}

final _shots = <Shot>[
  _shot('showroom-diwan-home', 'diwan'),
  _shot(
    'showroom-cars',
    'diwan',
    after: (tester, router) async => router.go(ShowroomPaths.cars),
  ),
  _shot('showroom-car', 'diwan', location: ShowroomPaths.car(_saleId)),
  _shot(
    'showroom-rent',
    'diwan',
    location: ShowroomPaths.rentCar(_rentId),
    after: (tester, router) => _threeDays(tester),
  ),
  // Mizan opens at night, as its template does.
  _shot('showroom-mizan-home', 'mizan', dark: true),
  _shot('showroom-layan-home', 'layan'),
  // 266 The car showroom, premium: Majd opens at night, as its template
  // does; Raya by day. Each home whole (scrolled), its own car's page, and
  // the cars for rent (Majd) or renting one (Raya).
  _shot('showroom-majd-home', 'majd', dark: true),
  _shot(
    'showroom-majd-home-2',
    'majd',
    dark: true,
    after: (tester, router) => _scrolled(tester, 560),
  ),
  _shot(
    'showroom-majd-home-3',
    'majd',
    dark: true,
    after: (tester, router) => _scrolled(tester, 1420),
  ),
  _shot(
    'showroom-majd-home-4',
    'majd',
    dark: true,
    after: (tester, router) => _scrolled(tester, null),
  ),
  _shot(
    'showroom-majd-car',
    'majd',
    dark: true,
    location: ShowroomPaths.car(_gullwingId),
  ),
  _shot(
    'showroom-majd-rent-cars',
    'majd',
    dark: true,
    after: (tester, router) async => router.go(ShowroomPaths.rent),
  ),
  _shot('showroom-raya-home', 'raya'),
  // 266 And both homes in Arabic, right to left.
  _shot('showroom-majd-home-ar', 'majd', dark: true, language: 'ar'),
  _shot('showroom-raya-home-ar', 'raya', language: 'ar'),
  _shot(
    'showroom-raya-home-2',
    'raya',
    after: (tester, router) => _scrolled(tester, 760),
  ),
  _shot(
    'showroom-raya-home-3',
    'raya',
    after: (tester, router) => _scrolled(tester, null),
  ),
  _shot('showroom-raya-car', 'raya', location: ShowroomPaths.car(_m4Id)),
  _shot(
    'showroom-raya-rent',
    'raya',
    location: ShowroomPaths.rentCar(_eClassId),
    after: (tester, router) => _threeDays(tester),
  ),
];

void main() {
  setUpAll(() async {
    if (_enabled) await loadAppFonts();
  });

  for (final shot in _shots) {
    testWidgets(shot.name, skip: !_enabled, (tester) async {
      debugDisableShadows = false;
      final app = await shot.render(tester);
      final boundary = tester.renderObject<RenderRepaintBoundary>(
        find.byKey(shotKey),
      );
      await tester.runAsync(() async {
        final image = await boundary.toImage(pixelRatio: shotPixelRatio);
        final data = await image.toByteData(format: ui.ImageByteFormat.png);
        image.dispose();
        final file = File('$_out/${shot.name}.png');
        await file.parent.create(recursive: true);
        await file.writeAsBytes(Uint8List.view(data!.buffer));
      });
      await Shot.close(app, tester);
      debugDisableShadows = true;
    });
  }
}
