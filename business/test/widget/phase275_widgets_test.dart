import 'package:flutter_test/flutter_test.dart';
import 'package:yallapp_business/app.dart';
import 'package:yallapp_business/core/api/fake_owner_api.dart';
import 'package:yallapp_business/core/routing/paths.dart';
import 'package:yallapp_business/core/services/push.dart';
import 'package:yallapp_business/core/session.dart';
import 'package:yallapp_business/features/food/food_order_screen.dart';
import 'package:yallapp_business/features/orders/order_screen.dart';
import 'package:yallapp_business/features/orders/site_order_screen.dart';
import 'package:yallapp_business/features/today/today_screen.dart';

import '../support/test_app.dart';

/// 275 The home-screen widgets: a website order refreshes them, This week
/// opens the shop's day, a row of Latest orders opens its order (275.8 the
/// Studio's too: food, a marketplace's, shipments, rides).
void main() {
  test('a website order counts on the widgets', () {
    expect(widgetKinds, contains('new_site_order'));
    expect(widgetKinds, contains('new_order'));
  });

  test('a row of Latest orders opens its order, as its push does', () {
    expect(
      pushTarget({'app_id': FakeOwnerApi.siteShopId, 'site_order_id': '21'})
          .location,
      Paths.siteOrder(21),
    );
    expect(
      pushTarget({'app_id': FakeOwnerApi.restaurantId, 'order_id': '1040'})
          .location,
      Paths.order(1040),
    );
  });

  test('275.8 a Studio row opens its own screen, as its push does', () {
    String? at(Map<String, dynamic> data) => pushTarget(data).location;
    // The keys the widgets put for `source` food, market, delivery and ride.
    expect(
      at({'app_id': FakeOwnerApi.foodId, 'food_order_id': '47'}),
      Paths.foodOrder('47'),
    );
    expect(
      at({'app_id': FakeOwnerApi.marketId, 'market_order_id': '42'}),
      Paths.marketOrder('42'),
    );
    expect(
      at({'app_id': FakeOwnerApi.deliveryId, 'shipment_id': '2031'}),
      Paths.shipment('2031'),
    );
    expect(
      at({'app_id': FakeOwnerApi.ridesId, 'ride_id': '551'}),
      Paths.ride('551'),
    );
  });

  testWidgets('275.8 a food row opens the food order', (tester) async {
    final app = TestApp(appId: FakeOwnerApi.clinicId);
    await app.pump(tester);
    app.ringNative.tap({'app_id': FakeOwnerApi.foodId, 'food_order_id': '47'});
    await settle(tester);
    expect(find.byType(FoodOrderScreen), findsOneWidget);
    expect(app.container.read(appIdProvider), FakeOwnerApi.foodId);
  });

  testWidgets('a new website order while open: the widgets read again', (
    tester,
  ) async {
    final push = FakePush();
    final app = TestApp(
      api: FakeOwnerApi()..addSiteShop(),
      appId: FakeOwnerApi.siteShopId,
      push: push,
    );
    await app.pump(tester);
    final before = app.homeWidget.refreshes;
    push.foregroundController.add(
      const RemoteNotice(
        title: 'New order 4522',
        body: '',
        data: {
          'kind': 'new_site_order',
          'app_id': FakeOwnerApi.siteShopId,
          'site_order_id': '21',
        },
      ),
    );
    await settle(tester);
    expect(app.homeWidget.refreshes, before + 1);
  });

  testWidgets('This week opens the day of its shop', (tester) async {
    final app = TestApp(appId: FakeOwnerApi.clinicId);
    await app.pump(tester);
    app.ringNative.tap({
      'widget': 'today',
      'app_id': FakeOwnerApi.restaurantId,
    });
    await settle(tester);
    expect(find.byType(TodayScreen), findsOneWidget);
    expect(app.container.read(appIdProvider), FakeOwnerApi.restaurantId);
  });

  testWidgets('a website row opens the website order', (tester) async {
    final app = TestApp(
      api: FakeOwnerApi()..addSiteShop(),
      appId: FakeOwnerApi.siteShopId,
    );
    await app.pump(tester);
    app.ringNative.tap({
      'app_id': FakeOwnerApi.siteShopId,
      'site_order_id': '21',
    });
    await settle(tester);
    expect(find.byType(SiteOrderScreen), findsOneWidget);
    expect(find.byType(OrderScreen), findsNothing);
  });
}
