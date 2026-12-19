import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:yallapp/core/api/api_exception.dart';
import 'package:yallapp/core/api/models/models.dart';
import 'package:yallapp/core/api/yallapp_api.dart';
import 'package:yallapp/core/config/build_config_data.dart';
import 'package:yallapp/core/routing/app_router.dart';
import 'package:yallapp/core/routing/paths.dart';
import 'package:yallapp/modules/store/data/cart_controller.dart';
import 'package:yallapp/modules/store/widgets/boutique_widgets.dart';

import '../support/fake_api.dart';
import '../support/fixtures.dart';
import '../support/test_app.dart';

/// 289 A clothes marketplace on the store engine: the store's boutiques
/// (their list and a boutique's screen with its products), the product
/// page's "From" and the boutique's name, the cart's lines grouped by boutique and the
/// `boutiques` Studio element. An app without boutiques, and an older
/// server, sends none of it: everything reads as before and nothing shows.
void main() {
  Map<String, dynamic> vendor(
    int id,
    String name, {
    bool snakeCase = false,
    String? description = 'Handmade abayas and kaftans.',
  }) => {
    'id': id,
    'name': name,
    'description': description,
    snakeCase ? 'logo_url' : 'logo': null,
    snakeCase ? 'cover_url' : 'cover': null,
    'area': 'Nişantaşı',
    'rating': 4.6,
    snakeCase ? 'rating_count' : 'ratingCount': 23,
    snakeCase ? 'product_count' : 'productCount': 12,
  };

  final boutiques = [vendor(7, 'Dar Lina'), vendor(8, 'Atelier Noor')];

  Map<String, dynamic> page(List<Map<String, dynamic>> children) => {
    ...appPageJson(blocks: []),
    'studio': {
      'body': {'id': 'root', 'type': 'column', 'children': children},
    },
  };

  Future<TestApp> open(
    WidgetTester tester, {
    List<Map<String, dynamic>> vendors = const [],
    Map<String, dynamic>? element,
    Map<String, dynamic>? product,
    Map<String, dynamic>? cartQuote,
    String language = 'en',
    bool vendorsFail = false,
  }) async {
    tester.view
      ..devicePixelRatio = 3
      ..physicalSize = const Size(390, 1800) * 3;
    addTearDown(tester.view.reset);
    final api =
        FakeApi(
            config: {
              ...configJson(
                lms: null,
                store: true,
                languages: languagesJson(available: const ['en', 'ar', 'tr']),
              ),
              'store': storeConfigJson(),
            },
          )
          ..storeVendors = vendors
          ..productsFor = (query) => [
            productSummaryJson(
              id: query.vendor == 7 ? 31 : 21,
              name: query.vendor == 7 ? 'Linen Kaftan' : 'Sunflower Basket',
            ),
          ];
    if (element != null) {
      api
        ..navigation = navigationJson(
          tabs: [
            navTabJson('home', 'Home', 'home', {
              'type': 'page',
              'page_slug': 'home',
            }),
            navTabJson('shop', 'Shop', 'grid_view', {
              'type': 'screen',
              'screen': 'search',
            }),
          ],
        )
        ..pages = {
          'home': page([
            {'id': 't', 'type': 'text', 'text': 'Welcome'},
            element,
          ]),
        };
    }
    // An older server: no such list.
    if (vendorsFail) {
      api.failures['listStoreVendors'] = const ApiException(
        code: 'not_found',
        message: 'Not found.',
        statusCode: 404,
      );
    }
    if (product != null) api.product = product;
    if (cartQuote != null) api.cartQuote = cartQuote;
    final app = TestApp(
      appType: AppType.store,
      api: api,
      signedIn: true,
      preferences: {'settings.language': language},
    );
    await app.pump(tester);
    await TestApp.settle(tester, 20);
    return app;
  }

  Future<void> go(WidgetTester tester, TestApp app, String path) async {
    app.container.read(appRouterProvider).go(path);
    await TestApp.settle(tester, 20);
  }

  group('reading', () {
    test('a product with and without its boutique', () {
      final from = ProductSummary.fromJson({
        ...productSummaryJson(),
        'vendor': {'id': 7, 'name': 'Dar Lina', 'logo': 'https://x/l.png'},
      });
      expect(from.vendor?.id, 7);
      expect(from.vendor?.name, 'Dar Lina');
      expect(from.vendor?.logoUrl, 'https://x/l.png');
      final detail = ProductDetail.fromJson({
        ...productDetailJson(),
        'vendor': {'id': 8, 'name': 'Atelier Noor', 'logo': null},
      });
      expect(detail.summary.vendor?.name, 'Atelier Noor');
      expect(detail.summary.vendor?.logoUrl, isNull);
      // The store's own, and an older server.
      expect(
        ProductSummary.fromJson({...productSummaryJson(), 'vendor': null})
            .vendor,
        isNull,
      );
      expect(ProductSummary.fromJson(productSummaryJson()).vendor, isNull);
      expect(
        ProductDetail.fromJson(productDetailJson()).summary.vendor,
        isNull,
      );
      // Something that isn't a boutique.
      expect(
        ProductSummary.fromJson({
          ...productSummaryJson(),
          'vendor': {'id': 'x'},
        }).vendor,
        isNull,
      );
    });

    test('a boutique, under either kind of names', () {
      for (final snakeCase in [false, true]) {
        final v = StoreVendor.tryParse(
          vendor(7, 'Dar Lina', snakeCase: snakeCase),
        )!;
        expect(v.id, 7);
        expect(v.name, 'Dar Lina');
        expect(v.area, 'Nişantaşı');
        expect(v.rating, 4.6);
        expect(v.ratingCount, 23);
        expect(v.productCount, 12);
        expect(v.description, 'Handmade abayas and kaftans.');
      }
      final bare = StoreVendor.tryParse({'id': 9, 'name': 'Rosa'})!;
      expect(bare.rating, isNull);
      expect(bare.ratingCount, 0);
      expect(bare.logoUrl, isNull);
      expect(StoreVendor.tryParse({'name': 'No id'}), isNull);
      expect(StoreVendor.listFrom(boutiques).map((v) => v.id), [7, 8]);
      expect(StoreVendor.listFrom(null), isEmpty);
    });

    test('the cart with and without boutiques', () {
      final grouped = CartQuote.fromJson({
        ...cartQuoteJson(),
        'lines': [
          {...(cartQuoteJson()['lines'] as List).first, 'vendorId': null},
          {
            ...(cartQuoteJson()['lines'] as List).first,
            'product_id': 31,
            'vendorId': 7,
          },
          {
            ...(cartQuoteJson()['lines'] as List).first,
            'product_id': 32,
            'vendor_id': 8,
          },
        ],
        'vendors': [
          {'id': 7, 'name': 'Dar Lina', 'logo': null, 'subtotal': '₺400.00'},
          {
            'id': 8,
            'name': 'Atelier Noor',
            'logo': 'https://x/n.png',
            'subtotal': {'amount': '120.00', 'formatted': '₺120.00'},
          },
        ],
      });
      expect(grouped.lines.map((l) => l.vendorId), [null, 7, 8]);
      expect(grouped.vendors.map((v) => v.name), ['Dar Lina', 'Atelier Noor']);
      expect(grouped.vendors.map((v) => v.subtotal), ['₺400.00', '₺120.00']);
      expect(grouped.vendors.last.logoUrl, 'https://x/n.png');
      final plain = CartQuote.fromJson(cartQuoteJson());
      expect(plain.vendors, isEmpty);
      expect(plain.lines.single.vendorId, isNull);
    });

    test('products asked by boutique', () {
      expect(const ProductQuery(vendor: 7).toQuery()['vendor'], 7);
      expect(const ProductQuery().toQuery().containsKey('vendor'), isFalse);
      // Kept through paging, sorting and filtering.
      final q = const ProductQuery(vendor: 7).copyWith(
        page: 2,
        orderBy: ProductOrder.priceAsc,
        filters: {'size': 'M'},
      );
      expect(q.vendor, 7);
      expect(q == const ProductQuery(vendor: 8), isFalse);
    });

    test('the Studio element: its style, count and title', () {
      final nested = StudioNode.tryParse({
        'id': 'b',
        'type': 'boutiques',
        'boutiques': {'style': 'logos', 'count': 40, 'title': 'Our boutiques'},
      })!;
      expect(nested.type, StudioNodeType.boutiques);
      expect(nested.boutiques?.style, StudioBoutiquesStyle.logos);
      expect(nested.boutiques?.count, 20);
      expect(nested.boutiques?.title, 'Our boutiques');
      final flat = StudioNode.tryParse({
        'id': 'b',
        'type': 'boutiques',
        'style': 'grid',
        'count': 3,
      })!;
      expect(flat.boutiques?.style, StudioBoutiquesStyle.grid);
      expect(flat.boutiques?.count, 3);
      final plain = StudioNode.tryParse({'id': 'b', 'type': 'boutiques'})!;
      expect(plain.boutiques?.style, StudioBoutiquesStyle.rail);
      expect(plain.boutiques?.count, 8);
      expect(plain.boutiques?.title, isNull);
      expect(
        StudioNode.tryParse({'id': 't', 'type': 'text'})!.boutiques,
        isNull,
      );
    });

    test('the cart\'s groups: the store\'s own first, then each boutique', () {
      CartQuoteLine line(int id, int? vendorId) => CartQuoteLine(
        productId: id,
        quantity: 1,
        name: 'P$id',
        unitPrice: '1',
        lineTotal: '1',
        available: true,
        vendorId: vendorId,
      );
      const lina = CartVendor(id: 7, name: 'Dar Lina', subtotal: '₺2');
      const noor = CartVendor(id: 8, name: 'Atelier Noor', subtotal: '₺1');
      final lines = [line(1, 8), line(2, null), line(3, 7), line(4, 8)];
      final groups = cartBoutiqueGroups([0, 1, 2, 3], lines, [noor, lina]);
      expect(groups.map((g) => g.vendor?.id), [null, 8, 7]);
      expect(groups.map((g) => g.indexes), [
        [1],
        [0, 3],
        [2],
      ]);
      // Without `vendors` (no boutiques, an older server): as before.
      final flat = cartBoutiqueGroups([0, 1, 2, 3], lines, const []);
      expect(flat.single.vendor, isNull);
      expect(flat.single.indexes, [0, 1, 2, 3]);
      // Only boutiques' lines: no empty group for the store's own.
      expect(
        cartBoutiqueGroups([0], [line(1, 7)], [lina]).map((g) => g.vendor?.id),
        [7],
      );
    });
  });

  for (final language in ['en', 'ar']) {
    testWidgets('a boutique\'s screen: its cover, logo, name, area, rating, '
        'about and its products ($language)', (tester) async {
      final app = await open(tester, vendors: boutiques, language: language);
      await go(tester, app, Paths.boutique(7));
      expect(tester.takeException(), isNull);
      expect(find.byKey(const ValueKey('boutique-name')), findsOneWidget);
      expect(find.text('Dar Lina'), findsOneWidget);
      expect(find.text('Nişantaşı'), findsOneWidget);
      expect(find.text('4.6'), findsOneWidget);
      expect(
        find.byKey(const ValueKey('boutique-description')),
        findsOneWidget,
      );
      expect(find.byKey(const ValueKey('boutique-product-count')), findsOne);
      if (language == 'en') {
        expect(find.text('12 products'), findsOneWidget);
        expect(find.text('(23 ratings)'), findsOneWidget);
      }
      // Its products only.
      final api = app.api;
      expect(api.lastProductQuery?.vendor, 7);
      expect(find.text('Linen Kaftan'), findsOneWidget);
      expect(find.text('Sunflower Basket'), findsNothing);
      // Sorted as the shop's: the products asked again in that order.
      await tester.tap(find.byKey(const ValueKey('boutique-sort-button')));
      await TestApp.settle(tester);
      await tester.tap(find.byKey(const ValueKey('sort-priceAsc')));
      await TestApp.settle(tester, 20);
      expect(api.lastProductQuery?.orderBy, ProductOrder.priceAsc);
      expect(api.lastProductQuery?.vendor, 7);
    });
  }

  testWidgets('a boutique without products, and one that is gone', (
    tester,
  ) async {
    final app = await open(tester, vendors: boutiques);
    app.api.productsFor = (_) => [];
    await go(tester, app, Paths.boutique(8));
    expect(find.text('Atelier Noor'), findsOneWidget);
    expect(find.text('No products here yet'), findsOneWidget);
    await go(tester, app, Paths.boutique(99));
    expect(find.byKey(const ValueKey('boutique-name')), findsNothing);
    expect(find.text('Try again'), findsWidgets);
  });

  testWidgets('the boutiques\' list: a card each, opening the boutique; '
      'none yet', (tester) async {
    final app = await open(tester, vendors: boutiques);
    await go(tester, app, Paths.boutiques);
    expect(find.text('Boutiques'), findsWidgets);
    expect(find.byKey(const ValueKey('boutique-card-7')), findsOneWidget);
    expect(find.byKey(const ValueKey('boutique-card-8')), findsOneWidget);
    await tester.tap(find.byKey(const ValueKey('boutique-card-8')));
    await TestApp.settle(tester, 20);
    expect(find.byKey(const ValueKey('boutique-name')), findsOneWidget);
    expect(app.api.lastProductQuery?.vendor, 8);

    app.api.storeVendors = [];
    await go(tester, app, Paths.cart);
    await go(tester, app, Paths.boutiques);
    expect(find.text('No boutiques yet'), findsOneWidget);
  });

  testWidgets('the product page: "From <boutique>" opens it; nothing on the '
      'store\'s own products', (tester) async {
    final app = await open(
      tester,
      vendors: boutiques,
      product: {
        ...productDetailJson(),
        'vendor': {'id': 7, 'name': 'Dar Lina', 'logo': null},
      },
    );
    await go(tester, app, Paths.product(21));
    expect(find.byKey(const ValueKey('product-boutique-7')), findsOneWidget);
    expect(find.text('From Dar Lina'), findsOneWidget);
    await tester.tap(find.byKey(const ValueKey('product-boutique-7')));
    await TestApp.settle(tester, 20);
    expect(find.byKey(const ValueKey('boutique-name')), findsOneWidget);

    app.api.product = productDetailJson();
    await go(tester, app, Paths.product(22));
    expect(find.textContaining('From '), findsNothing);
  });

  testWidgets('the cart: the store\'s own lines first, then each boutique\'s '
      'under its name and subtotal; one checkout', (tester) async {
    final first = (cartQuoteJson()['lines'] as List).first as Map;
    final app = await open(
      tester,
      vendors: boutiques,
      cartQuote: {
        ...cartQuoteJson(),
        'lines': [
          {...first, 'product_id': 31, 'name': 'Linen Kaftan', 'vendorId': 7},
          {...first, 'name': 'Sunflower Basket', 'vendorId': null},
        ],
        'vendors': [
          {'id': 7, 'name': 'Dar Lina', 'logo': null, 'subtotal': '₺400.00'},
        ],
      },
    );
    final cart = app.container.read(cartProvider.notifier);
    cart.add(const CartItem(productId: 31, quantity: 2, name: 'Linen Kaftan'));
    cart.add(
      const CartItem(productId: 21, quantity: 2, name: 'Sunflower Basket'),
    );
    await go(tester, app, Paths.cart);
    final header = find.byKey(const ValueKey('cart-boutique-7'));
    expect(header, findsOneWidget);
    expect(
      find.descendant(of: header, matching: find.text('Dar Lina')),
      findsOneWidget,
    );
    expect(
      find.descendant(of: header, matching: find.text('₺400.00')),
      findsOneWidget,
    );
    final own = tester.getTopLeft(find.text('Sunflower Basket').first).dy;
    final kaftan = tester.getTopLeft(find.text('Linen Kaftan').first).dy;
    final head = tester.getTopLeft(header).dy;
    expect(own, lessThan(head));
    expect(head, lessThan(kaftan));
  });

  testWidgets('the cart without boutiques: as before', (tester) async {
    final app = await open(tester);
    app.container
        .read(cartProvider.notifier)
        .add(
          const CartItem(productId: 21, quantity: 2, name: 'Sunflower Basket'),
        );
    await go(tester, app, Paths.cart);
    expect(find.text('Sunflower Basket'), findsWidgets);
    expect(find.byType(CartBoutiqueHeader), findsNothing);
  });

  for (final style in ['rail', 'grid', 'logos']) {
    testWidgets(
      'the boutiques element ($style) opens a boutique and the list',
      (tester) async {
        final app = await open(
          tester,
          vendors: boutiques,
          element: {
            'id': 'b',
            'type': 'boutiques',
            'text': 'Shop by boutique',
            'boutiques': {'style': style, 'count': 1},
          },
        );
        expect(tester.takeException(), isNull);
        expect(find.byKey(const ValueKey('studio-boutiques')), findsOneWidget);
        expect(find.byKey(ValueKey('studio-boutiques-$style')), findsOneWidget);
        expect(find.text('Shop by boutique'), findsOneWidget);
        // Its count: the first boutique only.
        expect(find.text('Atelier Noor'), findsNothing);
        final tile = find.byKey(
          ValueKey(style == 'logos' ? 'boutique-logo-7' : 'boutique-card-7'),
        );
        expect(tile, findsOneWidget);
        await tester.tap(tile);
        await TestApp.settle(tester, 20);
        expect(find.byKey(const ValueKey('boutique-name')), findsOneWidget);
        // "See all": every boutique.
        await go(tester, app, Paths.home);
        await tester.tap(find.byKey(const ValueKey('studio-boutiques-all')));
        await TestApp.settle(tester, 20);
        expect(find.byKey(const ValueKey('boutiques-list')), findsOneWidget);
        expect(find.byKey(const ValueKey('boutique-card-8')), findsOneWidget);
      },
    );
  }

  testWidgets('the boutiques element is hidden without boutiques', (
    tester,
  ) async {
    final app = await open(tester, element: {'id': 'b', 'type': 'boutiques'});
    // Asked, and none came back.
    expect(app.api.calls, contains('listStoreVendors'));
    expect(find.text('Welcome'), findsOneWidget);
    expect(find.byKey(const ValueKey('studio-boutiques')), findsNothing);
    expect(find.text('Boutiques'), findsNothing);
  });

  testWidgets('the boutiques element is hidden when the server has no list', (
    tester,
  ) async {
    await open(
      tester,
      element: {'id': 'b', 'type': 'boutiques', 'style': 'grid'},
      vendorsFail: true,
    );
    expect(find.text('Welcome'), findsOneWidget);
    expect(find.byKey(const ValueKey('studio-boutiques')), findsNothing);
  });
}
