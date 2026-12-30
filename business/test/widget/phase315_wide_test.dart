import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:yallapp_business/core/api/fake_owner_api.dart';
import 'package:yallapp_business/core/routing/paths.dart';
import 'package:yallapp_business/features/orders/order_screen.dart';

import '../support/nav.dart';
import '../support/test_app.dart';

/// 315 A tablet, an iPad and a phone turned sideways: every tab of every kind
/// of app fits (an overflow fails the test), and lists open beside.
void main() {
  const sizes = {
    'iPad sideways': Size(1180, 820),
    'iPad': Size(820, 1180),
    'phone sideways': Size(780, 360),
  };
  const tabs = {
    FakeOwnerApi.restaurantId: [
      Paths.today,
      Paths.orders,
      Paths.catalog,
      Paths.inbox,
      Paths.stats,
      Paths.more,
    ],
    FakeOwnerApi.clinicId: [Paths.today, Paths.appointments],
    FakeOwnerApi.eventsId: [Paths.today, Paths.events],
    FakeOwnerApi.charityId: [Paths.today, Paths.donations],
    FakeOwnerApi.academyId: [Paths.today, Paths.catalog, Paths.inbox],
    FakeOwnerApi.foodId: [Paths.today, Paths.foodOrders, Paths.shipments],
    FakeOwnerApi.marketId: [Paths.today, Paths.market],
    FakeOwnerApi.ridesId: [Paths.today, Paths.rides],
    FakeOwnerApi.schoolId: [Paths.today, Paths.school, Paths.notifyTab],
    FakeOwnerApi.showroomId: [Paths.today, Paths.manage],
  };
  for (final MapEntry(key: name, value: size) in sizes.entries) {
    for (final MapEntry(key: appId, value: paths) in tabs.entries) {
      testWidgets('$name: $appId', (t) async {
        final app = TestApp(
          api: FakeOwnerApi()..addContentApps(),
          appId: appId,
          language: 'ar',
        );
        await app.pump(t, size: size, pixelRatio: 1);
        for (final path in paths) {
          await go(t, app, path);
          expect(find.byType(NavigationRail), findsOneWidget, reason: path);
        }
      });
    }
    testWidgets("$name: the team's side", (t) async {
      final app = TestApp(team: true, signedIn: false);
      await app.pump(t, size: size, pixelRatio: 1);
      for (final path in TeamPaths.tabs) {
        await go(t, app, path);
        expect(find.byType(NavigationRail), findsOneWidget, reason: path);
      }
    });
  }

  testWidgets('an order opens beside the list on an iPad', (t) async {
    final app = TestApp();
    await app.pump(t, size: const Size(1180, 820), pixelRatio: 1);
    await go(t, app, Paths.orders);
    expect(find.byType(OrderScreen), findsNothing);
    final row = find.textContaining('#').first;
    await tapOn(t, row);
    expect(find.byType(OrderScreen), findsOneWidget);
    expect(find.byType(NavigationRail), findsOneWidget);
    expect(find.byType(BackButton), findsNothing);
  });

  testWidgets('a phone upright keeps its bar', (t) async {
    final app = TestApp();
    await app.pump(t);
    expect(find.byType(NavigationBar), findsOneWidget);
    expect(find.byType(NavigationRail), findsNothing);
  });
}
