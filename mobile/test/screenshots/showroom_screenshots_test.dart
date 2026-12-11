/// 260.8 The car showroom's pictures for its page on the website
/// (/solutions/car-showroom): the real app drawing a project started from
/// each of its three templates (Diwan, Mizan, Layan) with the sample cars,
/// and the cars, a car's page and renting one with its quote. Written as
/// 1080 x 2340 PNGs to build/showroom-screens; tool/showroom_screenshots.sh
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

import 'support/screens.dart';
import 'support/showroom.dart';

const _enabled = bool.fromEnvironment('YALLAPP_SCREENSHOTS');
const _out = 'build/showroom-screens';

/// The Audi A4 allroad for rent and the featured Porsche 911 (964) for sale
/// (test/support/showroom/api.json).
const _rentId = 10;
const _saleId = 1;

Shot _shot(
  String name,
  String template, {
  bool dark = false,
  String? location,
  Future<void> Function(WidgetTester tester, GoRouter router)? after,
}) => Shot(
  name,
  api: () => showroomStudioApi(template),
  appName: 'Diwan Motors',
  appType: AppType.carShowroom,
  dark: dark,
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
