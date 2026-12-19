/// 289 Maarad's pictures for the website: the real app drawing a project
/// started from the clothes marketplace's template with its samples
/// (test/support/maarad, written by
/// platform/web/tests/unit/phase289-maarad.test.ts): its home by day (its
/// first screen and further down), by night and in Arabic, a boutique's
/// page, a product's page, the cart grouped by boutique and the boutiques'
/// list. Written as 1080 x 2340 PNGs to build/maarad-screens;
/// tool/maarad_screenshots.sh makes them the website's small WebP pictures
/// (platform/web/public/screens/maarad-*.webp). Skipped unless run with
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
import 'package:yallapp/core/routing/paths.dart';

import '../support/test_app.dart';
import 'support/maarad.dart';
import 'support/screens.dart';

const _enabled = bool.fromEnvironment('YALLAPP_SCREENSHOTS');
const _out = 'build/maarad-screens';

/// The home scrolled [by] logical pixels down.
Future<void> _scrolled(WidgetTester tester, double by) async {
  await TestApp.settle(tester, 20);
  final list = find
      .byWidgetPredicate(
        (w) => w is Scrollable && w.axisDirection == AxisDirection.down,
      )
      .first;
  tester.state<ScrollableState>(list).position.jumpTo(by);
  await TestApp.settle(tester, 20);
}

Shot _shot(
  String name, {
  bool dark = false,
  String language = 'en',
  String? Function(MaaradApi api)? location,
  bool cart = false,
  Future<void> Function(WidgetTester tester, GoRouter router)? after,
}) {
  final api = MaaradApi(language: language == 'ar' ? 'ar' : 'en');
  return Shot(
    name,
    api: () => MaaradApi(language: language == 'ar' ? 'ar' : 'en'),
    appName: api.data['app_name'] as String,
    appType: AppType.store,
    dark: dark,
    language: language,
    location: location?.call(api),
    preferences: cart ? maaradCart(api) : const {},
    prepare: prepareMaarad,
    overrides: maaradFontOverrides,
    after: after,
  );
}

final _shots = <Shot>[
  _shot('maarad-home'),
  _shot('maarad-home-2', after: (tester, router) => _scrolled(tester, 1215)),
  _shot('maarad-home-dark', dark: true),
  _shot('maarad-home-ar', language: 'ar'),
  _shot('maarad-boutique', location: (api) => Paths.boutique(api.boutiqueId)),
  _shot('maarad-product', location: (api) => Paths.product(api.productId)),
  _shot('maarad-cart', cart: true, location: (_) => Paths.cart),
  _shot('maarad-boutiques', location: (_) => Paths.boutiques),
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
