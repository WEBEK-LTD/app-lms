import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:yallapp_business/core/api/fake_owner_api.dart';
import 'package:yallapp_business/core/api/studio_models.dart';
import 'package:yallapp_business/core/routing/paths.dart';
import 'package:yallapp_business/features/orders/line_product.dart';

import '../support/nav.dart';
import '../support/test_app.dart';

/// 306 A website order's products and a restaurant's dishes in full, as the
/// app's own orders draw theirs (phase306_order_products_test.dart); an
/// order from an older plugin or server, and what was deleted since, keep
/// their line of text.

// Tall enough for the whole order.
const _tall = Size(400, 4200);

void main() {
  testWidgets("a website order's product: picture, choices, details, page", (
    tester,
  ) async {
    String? copied;
    tester.binding.defaultBinaryMessenger.setMockMethodCallHandler(
      SystemChannels.platform,
      (call) async {
        if (call.method == 'Clipboard.setData') {
          copied = (call.arguments as Map)['text'] as String;
        }
        return null;
      },
    );
    final app = TestApp(
      api: FakeOwnerApi()..addSiteShop(products: true),
      appId: FakeOwnerApi.siteShopId,
    );
    await app.pump(tester, size: _tall);
    await push(tester, app, Paths.siteOrder(21));
    expect(find.text('Olive oil 1 L'), findsOneWidget);
    expect(find.text('Harvest: Early'), findsOneWidget);
    expect(find.text('Code (SKU)'), findsOneWidget);
    expect(find.textContaining('OIL-1L'), findsOneWidget);
    expect(find.textContaining('1.1 kg'), findsOneWidget);
    expect(
      find.textContaining('Cold pressed from early olives.'),
      findsOneWidget,
    );
    // Its page on the website, to open or copy.
    const page = 'https://zeytin.example.com/product/olive-oil/';
    await tester.tap(find.text('Copy the link'));
    await settle(tester);
    expect(copied, page);
    await tester.tap(find.text('Open the product'));
    await settle(tester);
    expect(app.opened, [page]);
    // One picture: the oil's. The soap, deleted since, is a line of text.
    expect(find.text('Olive soap'), findsOneWidget);
    expect(find.byType(ProductPicture), findsOneWidget);
    expect(find.byType(LineProductDetails), findsOneWidget);
    await tester.tap(find.byKey(const ValueKey('line-picture')));
    await settle(tester);
    expect(find.byType(InteractiveViewer), findsOneWidget);
  });

  testWidgets('a website order from an older plugin keeps its lines of text', (
    tester,
  ) async {
    final app = TestApp(
      api: FakeOwnerApi()..addSiteShop(),
      appId: FakeOwnerApi.siteShopId,
    );
    await app.pump(tester, size: _tall);
    await push(tester, app, Paths.siteOrder(21));
    expect(find.text('Olive oil 1 L'), findsOneWidget);
    expect(find.byType(ProductPicture), findsNothing);
    expect(find.byType(LineProductDetails), findsNothing);
  });

  for (final language in ['en', 'ar']) {
    testWidgets("a food order's dishes, $language", (tester) async {
      final app = TestApp(appId: FakeOwnerApi.foodId, language: language);
      await app.pump(tester, size: _tall);
      await go(tester, app, '/food-orders/48');
      expect(find.textContaining('Smash burger'), findsOneWidget);
      expect(find.text('No onions · Extra cheddar'), findsOneWidget);
      expect(
        find.text('Two beef patties, cheddar, pickles and the house sauce.'),
        findsOneWidget,
      );
      // The fries have no picture (a plain square); the ayran left the menu.
      expect(find.byType(ProductPicture), findsNWidgets(2));
      expect(find.textContaining('Ayran'), findsOneWidget);
      // A dish has no link, and nothing more to unfold.
      expect(
        find.descendant(
          of: find.byType(LineProductDetails),
          matching: find.byType(Wrap),
        ),
        findsNothing,
      );
      await tester.tap(find.byKey(const ValueKey('dish-picture')).first);
      await settle(tester);
      expect(find.byType(InteractiveViewer), findsOneWidget);
    });
  }

  testWidgets("a marketplace's order shows its products", (tester) async {
    final app = TestApp(appId: FakeOwnerApi.marketId);
    await app.pump(tester, size: _tall);
    await push(tester, app, Paths.marketOrder('42'));
    expect(find.textContaining('Olive oil 1 L'), findsWidgets);
    expect(find.text('Cold pressed from early olives.'), findsOneWidget);
    expect(find.textContaining('OIL-1L'), findsOneWidget);
    expect(find.byType(ProductPicture), findsOneWidget);
    // Deleted since: the line of text it was ordered with.
    await push(tester, app, Paths.marketOrder('41'));
    expect(find.textContaining('Apples 1 kg'), findsWidgets);
    expect(find.byType(LineProductDetails), findsNothing);
  });

  test('a food line from an older server has no dish', () {
    final line = FoodLine.fromJson(const {'quantity': 2, 'name': 'Koshari'});
    expect(line.product, isNull);
    expect(line.imageUrl, isNull);
  });
}
