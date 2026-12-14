import 'package:flutter/material.dart';
import 'package:flutter_map/flutter_map.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:yallapp/core/routing/paths.dart';
import 'package:yallapp/core/theme/map_tint.dart';
import 'package:yallapp/core/theme/palette.dart';

import '../support/test_app.dart';
import 'phase113_10_11_test.dart' show push, schoolApi, schoolApp, usePhone;

/// The school with the platform's map set.
Map<String, dynamic> withTiles(Map<String, dynamic> config) => {
  ...config,
  'school': {
    ...config['school'] as Map<String, dynamic>,
    'map': {
      'tiles_url': 'https://tiles.example.com/{z}/{x}/{y}.png',
      'attribution': '© Example Maps',
      'search': false,
      'routes': false,
    },
  },
};

Future<void> close(TestApp app, WidgetTester tester) async {
  await tester.pumpWidget(const SizedBox());
  app.container.dispose();
  await TestApp.settle(tester, 2);
}

void main() {
  test('267.5 the map\'s tint goes from the page\'s ink to its paper', () {
    final light = AppPalette.build(
      primary: const Color(0xFF173B2F),
      brightness: Brightness.light,
    );
    final dark = AppPalette.build(
      primary: const Color(0xFF173B2F),
      brightness: Brightness.dark,
    );
    List<double> apply(List<double> m, Color c) {
      final rgb = [c.r * 255, c.g * 255, c.b * 255];
      return [
        for (var i = 0; i < 3; i++)
          (m[i * 5] * rgb[0] +
                  m[i * 5 + 1] * rgb[1] +
                  m[i * 5 + 2] * rgb[2] +
                  m[i * 5 + 4])
              .clamp(0, 255)
              .toDouble(),
      ];
    }

    double light0(List<double> c) =>
        0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
    const white = Color(0xFFFFFFFF), black = Color(0xFF000000);
    // By day the streets are light and the names dark; by night the other
    // way round, both always readable on the map.
    final day = mapTintMatrix(light);
    expect(light0(apply(day, white)), greaterThan(225));
    expect(light0(apply(day, black)), lessThan(60));
    final night = mapTintMatrix(dark);
    expect(light0(apply(night, white)), lessThan(60));
    expect(light0(apply(night, black)), greaterThan(120));
  });

  group('267.5 The bus on the map, in the look\'s colours', () {
    testWidgets('the tiles tinted, the way driven faded and the way ahead '
        'in the main colour, the stops, the child\'s own and the bus', (
      tester,
    ) async {
      usePhone(tester);
      final api = schoolApi();
      api.config = withTiles(api.config);
      final app = schoolApp(api);
      await app.pump(tester);
      await push(app, tester, Paths.schoolPart('bus', student: 11));

      expect(find.byKey(const ValueKey('bus-map')), findsOneWidget);
      // The tiles under the look's tint, the platform's credit kept.
      final tiles = find.ancestor(
        of: find.byType(TileLayer),
        matching: find.byType(ColorFiltered),
      );
      expect(tiles, findsOneWidget);
      expect(find.byKey(const ValueKey('bus-map-credit')), findsOneWidget);
      expect(find.text('© Example Maps'), findsOneWidget);
      // The first stop passed: driven to the bus, then on to Garden Square.
      final route = tester
          .widget<PolylineLayer>(find.byKey(const ValueKey('bus-route')))
          .polylines;
      final p = tester.element(find.byKey(const ValueKey('bus-map'))).palette;
      expect(route, hasLength(2));
      expect(route.first.points, hasLength(2));
      expect(route.first.color.a, lessThan(0.5));
      expect(route.last.color, p.primary);
      expect(route.last.points.first, route.first.points.last);
      expect(find.byKey(const ValueKey('bus-map-stop-1')), findsOneWidget);
      expect(find.byKey(const ValueKey('bus-map-stop-2')), findsOneWidget);
      expect(find.byKey(const ValueKey('bus-map-bus')), findsOneWidget);
      // The bus's ring widens, slowly.
      expect(find.byKey(const ValueKey('bus-map-ring')), findsOneWidget);
      await close(app, tester);
    });

    testWidgets('less motion: the bus without its ring', (tester) async {
      usePhone(tester);
      tester.platformDispatcher.accessibilityFeaturesTestValue =
          const FakeAccessibilityFeatures(disableAnimations: true);
      addTearDown(
        tester.platformDispatcher.clearAccessibilityFeaturesTestValue,
      );
      final api = schoolApi();
      api.config = withTiles(api.config);
      final app = schoolApp(api);
      await app.pump(tester);
      await push(app, tester, Paths.schoolPart('bus', student: 11));

      expect(find.byKey(const ValueKey('bus-map-bus')), findsOneWidget);
      expect(find.byKey(const ValueKey('bus-map-ring')), findsNothing);
      await close(app, tester);
    });
  });
}
