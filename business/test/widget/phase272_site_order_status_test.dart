import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:yallapp_business/core/api/api_exception.dart';
import 'package:yallapp_business/core/api/fake_owner_api.dart';
import 'package:yallapp_business/core/api/models.dart';
import 'package:yallapp_business/core/routing/paths.dart';

import '../support/nav.dart';
import '../support/test_app.dart';

/// 272.8 A website order's status changed from Yallapp Business: the app's
/// own orders' buttons with WooCommerce's statuses, Cancel asked first, the
/// button showing the change as it goes, the site's error when it can't,
/// and the order read again after.
void main() {
  TestApp siteShop({FakeOwnerApi? api, String language = 'en'}) => TestApp(
    api: api ?? (FakeOwnerApi()..addSiteShop()),
    appId: FakeOwnerApi.siteShopId,
    language: language,
  );

  /// The order's status button saying [text] (filled or outlined).
  Finder button(String text) => find.ancestor(
    of: find.descendant(
      of: find.byKey(const ValueKey('site-order-actions')),
      matching: find.text(text),
    ),
    matching: find.byWidgetPredicate((w) => w is ButtonStyleButton),
  );

  testWidgets('offers the statuses it may move to, and moves it', (
    tester,
  ) async {
    final app = siteShop();
    await app.pump(tester);
    await push(tester, app, Paths.siteOrder(21));
    // On hold on the website: processing, completed or cancelled.
    expect(button('Mark processing'), findsOneWidget);
    expect(button('Mark completed'), findsOneWidget);
    expect(button('Cancel order'), findsOneWidget);
    expect(button('Put on hold'), findsNothing);
    expect(
      find.text(
        'This order was placed on your website. Change its status here, '
        'and anything else in WordPress.',
      ),
      findsOneWidget,
    );
    // Open in Website stays.
    expect(find.byKey(const ValueKey('open-in-wordpress')), findsOneWidget);

    await tester.tap(button('Mark completed'));
    await settle(tester);
    expect(app.api.calls.where((c) => c.startsWith('changeSiteOrderStatus')), [
      'changeSiteOrderStatus:completed',
    ]);
    // Never the app's own orders' route.
    expect(
      app.api.calls.where((c) => c.startsWith('changeOrderStatus')),
      isEmpty,
    );
    expect(find.text('Order #4521: Completed'), findsOneWidget);
    // Read again: completed now, and what it may move to from there.
    expect(app.api.calls.where((c) => c == 'siteOrder'), hasLength(2));
    expect(button('Mark completed'), findsNothing);
    expect(button('Mark processing'), findsOneWidget);
    expect(button('Put on hold'), findsOneWidget);
    expect(find.text('Completed'), findsWidgets);
    // Its new-order notification goes too.
    expect(
      app.ringNative.done.where(
        (d) => d['site_order_id'] == '21' && d['kind'] == 'new_site_order',
      ),
      hasLength(2),
    );
  });

  testWidgets('Cancel order asks first', (tester) async {
    final app = siteShop();
    await app.pump(tester);
    await push(tester, app, Paths.siteOrder(21));
    await tester.tap(button('Cancel order'));
    await settle(tester);
    expect(find.text('Cancel order #4521?'), findsOneWidget);
    expect(
      find.text(
        "It's cancelled on your website too, as in WordPress, and its items "
        'go back in stock. Refunds are made in WordPress.',
      ),
      findsOneWidget,
    );
    // Kept: nothing sent.
    await tester.tap(find.widgetWithText(TextButton, 'Cancel'));
    await settle(tester);
    expect(
      app.api.calls.where((c) => c.startsWith('changeSiteOrderStatus')),
      isEmpty,
    );
    await tester.tap(button('Cancel order'));
    await settle(tester);
    await tester.tap(
      find.descendant(
        of: find.byType(AlertDialog),
        matching: find.widgetWithText(FilledButton, 'Cancel order'),
      ),
    );
    await settle(tester);
    expect(app.api.calls.where((c) => c.startsWith('changeSiteOrderStatus')), [
      'changeSiteOrderStatus:cancelled',
    ]);
    expect(find.text('Order #4521: Cancelled'), findsOneWidget);
  });

  testWidgets('shows the change as it goes, one tap at a time', (tester) async {
    final api = _SlowSiteApi()..addSiteShop();
    final app = siteShop(api: api);
    await app.pump(tester);
    await push(tester, app, Paths.siteOrder(21));
    await tester.tap(button('Mark processing'));
    await tester.pump(const Duration(milliseconds: 100));
    expect(find.byKey(const ValueKey('order-action-sending')), findsOneWidget);
    // The other buttons wait.
    expect(
      tester.widget<ButtonStyleButton>(button('Mark completed')).onPressed,
      isNull,
    );
    api.answer.complete();
    await settle(tester);
    expect(find.byKey(const ValueKey('order-action-sending')), findsNothing);
    expect(app.api.calls.where((c) => c.startsWith('changeSiteOrderStatus')), [
      'changeSiteOrderStatus:processing',
    ]);
  });

  testWidgets('says why when the website can\'t change it, and keeps it', (
    tester,
  ) async {
    final app = siteShop();
    await app.pump(tester);
    await push(tester, app, Paths.siteOrder(21));
    app.api.failOn['changeSiteOrderStatus'] = const ApiException(
      code: 'site_unreachable',
      message:
          "Your website couldn't be reached. Try again, or change the order "
          'in WordPress.',
      statusCode: 502,
    );
    await tester.tap(button('Mark completed'));
    await settle(tester);
    expect(
      find.text(
        "Your website couldn't be reached. Try again, or change the order "
        'in WordPress.',
      ),
      findsOneWidget,
    );
    // As it was, and the buttons are back.
    expect(app.api.calls.where((c) => c == 'siteOrder'), hasLength(1));
    expect(button('Mark completed'), findsOneWidget);
    expect(
      tester.widget<ButtonStyleButton>(button('Mark completed')).onPressed,
      isNotNull,
    );
  });

  testWidgets('the list leaves it to the order\'s page', (tester) async {
    final app = siteShop();
    await app.pump(tester);
    await go(tester, app, Paths.orders);
    expect(find.text('#4521'), findsOneWidget);
    expect(find.widgetWithText(FilledButton, 'Mark completed'), findsNothing);
    expect(find.widgetWithText(OutlinedButton, 'Cancel order'), findsNothing);
  });

  testWidgets('in Arabic', (tester) async {
    final app = siteShop(language: 'ar');
    await app.pump(tester);
    await push(tester, app, Paths.siteOrder(21));
    expect(button('تعليم كقيد التنفيذ'), findsOneWidget);
    expect(button('إلغاء الطلب'), findsOneWidget);
    expect(find.text('افتح في الموقع'), findsOneWidget);
  });

  testWidgets('in Turkish, from a completed order', (tester) async {
    final app = siteShop(language: 'tr');
    await app.pump(tester);
    await push(tester, app, Paths.siteOrder(20));
    // Completed on the website: back to processing, on hold or cancelled.
    expect(button('Beklemeye al'), findsOneWidget);
    expect(button('Siparişi iptal et'), findsOneWidget);
  });

  test('the fake API moves it as the server does', () async {
    final api = FakeOwnerApi()..addSiteShop();
    final moved = await api.changeSiteOrderStatus(
      FakeOwnerApi.siteShopId,
      21,
      'cancelled',
    );
    expect(moved.status, 'cancelled');
    expect(moved.website!.status, 'cancelled');
    expect(moved.nextStatuses, ['processing', 'on-hold', 'completed']);
    expect(
      () => api.changeSiteOrderStatus(FakeOwnerApi.siteShopId, 21, 'cancelled'),
      throwsA(isA<ApiException>()),
    );
    final older = FakeOwnerApi()..addSiteShop(statusChanges: false);
    expect(
      (await older.siteOrder(FakeOwnerApi.siteShopId, 21)).nextStatuses,
      isEmpty,
    );
  });
}

/// Answers a status change only once [answer] completes.
class _SlowSiteApi extends FakeOwnerApi {
  final answer = Completer<void>();

  @override
  Future<Order> changeSiteOrderStatus(
    String appId,
    int orderId,
    String status,
  ) async {
    await answer.future;
    return super.changeSiteOrderStatus(appId, orderId, status);
  }
}
