import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:yallapp_business/core/api/fake_owner_api.dart';
import 'package:yallapp_business/core/api/models.dart';
import 'package:yallapp_business/core/routing/paths.dart';
import 'package:yallapp_business/core/services/push.dart';
import 'package:yallapp_business/core/services/ringtones.dart';
import 'package:yallapp_business/features/orders/orders_screen.dart';

import '../support/nav.dart';
import '../support/test_app.dart';

/// 272 The website's WooCommerce orders in Yallapp Business: listed with the
/// app's own, marked Website, newest first; read-only, with Open in
/// WordPress; a "new order" push for one opens it.
void main() {
  group('the model', () {
    test('a website order and its features', () {
      final order = Order.fromJson({
        'id': 7,
        'source': 'website',
        'number': '4521',
        'status': 'processing',
        'status_label': 'On hold',
        'total': {
          'amount': '350.50',
          'amount_cents': 35050,
          'currency': 'TRY',
          'formatted': '₺350.50',
        },
        'lines': <Object>[],
        'created_at': '2026-12-10T09:30:00Z',
        'next_statuses': <String>[],
        'website': {
          'status': 'on-hold',
          'payment_method': 'Cash on delivery',
          'via_app': true,
          'edit_url': 'https://shop.example.com/wp-admin/post.php?post=7',
        },
      });
      expect(order.isWebsite, isTrue);
      expect(order.website!.status, 'on-hold');
      expect(order.website!.paymentMethod, 'Cash on delivery');
      expect(order.website!.viaApp, isTrue);
      expect(order.website!.editUrl, contains('wp-admin'));
      // The app's own orders (and older servers): no website.
      final own = Order.fromJson({
        'id': 8,
        'number': '1042',
        'status': 'processing',
        'created_at': '2026-12-10T09:30:00Z',
        'source': 'app',
      });
      expect(own.isWebsite, isFalse);
      expect(AppFeatures.fromJson({'site_orders': true}).anyOrders, isTrue);
      expect(AppFeatures.fromJson(const {}).siteOrders, isFalse);
    });

    test('a new website order push opens it, in the orders sounds', () {
      final data = {
        'type': 'owner',
        'kind': 'new_site_order',
        'app_id': FakeOwnerApi.siteShopId,
        'site_order_id': '21',
      };
      expect(pushTarget(data).location, Paths.siteOrder(21));
      expect(
        pushTarget({...data}..remove('site_order_id')).location,
        Paths.orders,
      );
      expect(soundGroupOf(data), SoundGroup.orders);
    });
  });

  testWidgets('website orders are listed, marked Website, newest first', (
    tester,
  ) async {
    final app = TestApp(
      api: FakeOwnerApi()..addSiteShop(),
      appId: FakeOwnerApi.siteShopId,
    );
    await app.pump(tester);
    await go(tester, app, Paths.orders);
    // The Orders tab of a WordPress shop with only its website's orders.
    expect(find.text('#4521'), findsOneWidget);
    expect(find.byKey(const ValueKey('website-chip')), findsOneWidget);
    // WooCommerce's own status when the tabs don't name it.
    expect(find.textContaining('On hold'), findsOneWidget);
    // No custom-order requests asked for: the app has no orders of its own.
    expect(app.api.calls, isNot(contains('requests:new')));
    // Completed: the other one.
    await tester.tap(find.text('Completed').first);
    await settle(tester);
    expect(find.text('#4520'), findsOneWidget);
  });

  testWidgets('with the app\'s own orders, both lists in one', (tester) async {
    final app = TestApp(
      api: FakeOwnerApi()..addSiteShop(ownOrders: true),
      appId: FakeOwnerApi.siteShopId,
    );
    await app.pump(tester);
    await go(tester, app, Paths.orders);
    expect(find.text('#4521'), findsOneWidget);
    expect(find.byKey(const ValueKey('website-chip')), findsOneWidget);
    // The app's own order too, without the label.
    expect(find.byType(OrderCard), findsNWidgets(2));
    expect(app.api.calls, contains('requests:new'));
  });

  testWidgets('with an older plugin, a website order opens read-only, with '
      'Open in Website', (tester) async {
    final app = TestApp(
      api: FakeOwnerApi()..addSiteShop(statusChanges: false),
      appId: FakeOwnerApi.siteShopId,
    );
    await app.pump(tester, size: const Size(400, 1800));
    await go(tester, app, Paths.orders);
    await tester.tap(find.text('#4521'));
    await settle(tester);
    expect(app.api.calls, contains('siteOrder'));
    expect(find.textContaining('Website order'), findsOneWidget);
    expect(find.textContaining('#4521'), findsOneWidget);
    expect(find.text('Placed in the app'), findsOneWidget);
    expect(
      find.text(
        'This order was placed on your website. Change it in WordPress.',
      ),
      findsOneWidget,
    );
    expect(find.textContaining('Ayşe Kaya'), findsOneWidget);
    expect(find.textContaining('Cash on delivery'), findsOneWidget);
    // Nothing to move it on with here (272.8: its plugin is older).
    expect(find.widgetWithText(FilledButton, 'Ready'), findsNothing);
    expect(find.widgetWithText(FilledButton, 'Mark completed'), findsNothing);
    expect(find.byKey(const ValueKey('site-order-actions')), findsNothing);
    // Its notification goes once it's opened.
    expect(
      app.ringNative.done.where(
        (d) => d['site_order_id'] == '21' && d['kind'] == 'new_site_order',
      ),
      hasLength(1),
    );
    await tester.tap(find.byKey(const ValueKey('open-in-wordpress')));
    await settle(tester);
    expect(app.opened, [
      'https://zeytin.example.com/wp-admin/post.php?post=21&action=edit',
    ]);
  });

  testWidgets('in Arabic, the label and the button are Arabic', (tester) async {
    final app = TestApp(
      api: FakeOwnerApi()..addSiteShop(),
      appId: FakeOwnerApi.siteShopId,
      language: 'ar',
    );
    await app.pump(tester);
    await push(tester, app, Paths.siteOrder(21));
    expect(find.text('الموقع'), findsOneWidget);
    expect(find.text('افتح في الموقع'), findsOneWidget);
  });

  test('older apps\' requests stay without the website orders', () async {
    final api = FakeOwnerApi()..addSiteShop(ownOrders: true);
    final own = await api.orders(FakeOwnerApi.siteShopId);
    expect(own.items.where((o) => o.isWebsite), isEmpty);
    final both = await api.orders(FakeOwnerApi.siteShopId, website: true);
    expect(both.items.where((o) => o.isWebsite).length, 2);
  });
}
