/// 310 The real estate company's pictures: the app of a project started from
/// Nasma (test/support/realty/nasma.json) with the sample projects, in
/// Arabic. Written as 1080 x 2340 PNGs to build/realty-screens. Skipped
/// unless run with `--dart-define=YALLAPP_SCREENSHOTS=true`; Zain comes from
/// build/showroom-fonts (tool/realty_screenshots.sh downloads it).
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
import 'package:yallapp/core/widgets/buttons.dart';
import 'package:yallapp/modules/realty/realty_paths.dart';

import '../support/realty_fixtures.dart';
import '../support/test_app.dart';
import 'support/demo_api.dart';
import 'support/screens.dart';
import 'support/showroom.dart' show showroomFontOverrides;
import 'support/studio_demo.dart';

const _enabled = bool.fromEnvironment('YALLAPP_SCREENSHOTS');
const _language = String.fromEnvironment('SHOTS_LANG', defaultValue: 'ar');
const _out = 'build/realty-screens';

final _demo = StudioDemo.file('realty/nasma.json');
final _data = RealtyFixture(_language);

Future<void> _down(WidgetTester tester, double by) async {
  await TestApp.settle(tester, 20);
  final list = find
      .byWidgetPredicate(
        (w) => w is Scrollable && w.axisDirection == AxisDirection.down,
      )
      .first;
  tester.state<ScrollableState>(list).position.jumpTo(by);
  await TestApp.settle(tester, 40);
}

Shot _shot(
  String name, {
  String? location,
  bool waiting = false,
  Future<void> Function(WidgetTester tester, GoRouter router)? after,
}) => Shot(
  'realty-$name',
  api: () {
    final data = RealtyFixture(_language)..waiting = waiting;
    return _demo.apply(
      DemoApi.realty(data),
      appName: data.data['app_name'] as String,
      primaryColor: '#35504B',
    );
  },
  appName: _data.data['app_name'] as String,
  appType: AppType.realty,
  language: _language,
  location: location,
  prepare: (tester) => _demo.prepare(
    tester,
    Directory('../platform/web/public/realty-photos')
        .listSync()
        .whereType<File>()
        .map((f) => f.uri.pathSegments.last)
        .where((name) => name.endsWith('.jpg'))
        .map((name) => '/realty-photos/$name'),
  ),
  overrides: showroomFontOverrides,
  after: after,
);

Future<void> _go(WidgetTester tester, GoRouter router, String to) async {
  router.go(to);
  await TestApp.settle(tester, 40);
}

final _tower = _data.projects.first['id'] as int;
final _shots = <Shot>[
  _shot('home'),
  _shot('home-2', after: (tester, _) => _down(tester, 620)),
  _shot('project', location: RealtyPaths.project(_tower)),
  _shot(
    'project-2',
    location: RealtyPaths.project(_tower),
    after: (tester, _) => _down(tester, 700),
  ),
  _shot('unit', location: RealtyPaths.unit(_data.homeId)),
  _shot(
    'unit-2',
    location: RealtyPaths.unit(_data.homeId),
    after: (tester, _) => _down(tester, 560),
  ),
  _shot(
    'unit-3',
    location: RealtyPaths.unit(_data.homeId),
    after: (tester, _) => _down(tester, 1200),
  ),
  _shot('tour', location: RealtyPaths.tour(_data.homeId)),
  _shot(
    'visit',
    location: RealtyPaths.visit(unit: _data.homeId),
    after: (tester, _) async {
      await TestApp.settle(tester, 20);
      await tester.tap(find.text('12:00'));
      await TestApp.settle(tester, 20);
    },
  ),
  _shot(
    'search',
    after: (tester, router) => _go(tester, router, RealtyPaths.search),
  ),
  _shot(
    'filters',
    after: (tester, router) async {
      await _go(tester, router, RealtyPaths.search);
      await tester.tap(find.byType(SquareIconButton).first);
      await TestApp.settle(tester, 40);
    },
  ),
  _shot(
    'saved',
    after: (tester, router) => _go(tester, router, RealtyPaths.saved),
  ),
  _shot(
    'compare',
    location:
        '${RealtyPaths.compare}?ids=${_data.units.keys.take(2).join(',')}',
  ),
  _shot(
    'mine',
    after: (tester, router) => _go(tester, router, RealtyPaths.mine),
  ),
  _shot('contract', location: RealtyPaths.contract(_data.contractId)),
  _shot(
    'contract-sign',
    location: RealtyPaths.contract(_data.contractId),
    waiting: true,
    after: (tester, _) => _down(tester, 5000),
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
