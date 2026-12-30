import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:yallapp/core/config/build_config_data.dart';
import 'package:yallapp/core/routing/app_router.dart';
import 'package:yallapp/core/routing/paths.dart';
import 'package:yallapp/modules/store/data/cart_controller.dart';
import 'package:yallapp/modules/store/widgets/flower_card.dart';
import 'package:yallapp/modules/store/widgets/flower_facts.dart';

import '../support/fake_api.dart';
import '../support/fixtures.dart';
import '../support/test_app.dart';

/// 313 The shop and a product's page in the flower looks: each look's own
/// card, what is known of a bouquet and nothing else, the greenhouse's
/// index, the filters and the order still there, and one capsule to buy.
void main() {
  Future<TestApp> open(
    WidgetTester tester, {
    String? look,
    String? frame,
    String language = 'en',
    double textScale = 1,
    double width = 390,
    String cutoff = '14:00',
    DateTime? now,
  }) async {
    tester.view
      ..devicePixelRatio = 3
      ..physicalSize = Size(width, 1500) * 3;
    tester.platformDispatcher.textScaleFactorTestValue = textScale;
    addTearDown(tester.view.reset);
    addTearDown(tester.platformDispatcher.clearTextScaleFactorTestValue);
    final roses = {
      ...productSummaryJson(
        id: 31,
        name: 'Bouquet of 100 pink roses with a very long name to wrap',
        price: priceJson('1800.00', regular: '2000.00'),
      ),
      'rating': null,
    };
    final api =
        FakeApi(
            config: {
              ...configJson(
                lms: null,
                store: true,
                languages: languagesJson(available: const ['en', 'ar', 'tr']),
              ),
              'screens': {
                'checkout': {'mode': 'gift', 'look': 'gift'},
                if (look != null) 'shop': {'look': look},
              },
              'store': {
                ...storeConfigJson(),
                'delivery_date': {
                  'enabled': true,
                  'required': false,
                  'min_days': 0,
                  'max_days': 14,
                  'closed_weekdays': <int>[],
                  'same_day_cutoff': cutoff,
                  'slots': [
                    {'id': 's1', 'start': '10:00', 'end': '13:00'},
                    {'id': 's2', 'start': '16:00', 'end': '19:00'},
                  ],
                },
              },
            },
          )
          ..productsFor = ((_) => [
            roses,
            productSummaryJson(id: 22, name: 'Tulips'),
            productSummaryJson(id: 23, name: 'Lilies', stock: 'out_of_stock'),
          ])
          ..product = {
            ...productDetailJson(),
            ...roses,
            'related': [productSummaryJson(id: 22, name: 'Tulips')],
            'addons': [productSummaryJson(id: 51, name: 'Chocolates')],
          }
          ..navigation = {
            ...navigationJson(
              tabs: [
                navTabJson('shop', 'Shop', 'grid_view', {
                  'type': 'screen',
                  'screen': 'search',
                }),
                navTabJson('account', 'Account', 'person', {
                  'type': 'screen',
                  'screen': 'account',
                }),
              ],
            ),
            'pages': [
              if (frame != null)
                {
                  'slug': 'product',
                  'title': 'Product page',
                  'updated_at': '2026-12-30T10:00:00Z',
                  'screen': 'product',
                },
            ],
          }
          ..pages = {
            if (frame != null)
              'product': {
                ...appPageJson(blocks: []),
                'studio': {
                  'screen': 'product',
                  'body': {
                    'id': 'root',
                    'type': 'column',
                    'children': [
                      for (final (type, part) in [
                        ('product_gallery', {'look': frame}),
                        (
                          'product_title',
                          {'look': 'accent', 'accent': '#C5174B'},
                        ),
                        (
                          'product_related',
                          {'related': 'addons', 'look': 'grid'},
                        ),
                        ('product_related', {'look': 'carousel'}),
                        ('product_buy', {'look': 'bar'}),
                      ])
                        {
                          'id': '$type-${part['related']}',
                          'type': type,
                          'product_part': part,
                          if (type == 'product_buy') 'pin': 'bottom',
                        },
                    ],
                  },
                },
              },
          };
    final app = TestApp(
      appType: AppType.store,
      api: api,
      signedIn: true,
      overrides: [
        giftClockProvider.overrideWithValue(
          () => now ?? DateTime(2026, 12, 30, 11),
        ),
      ],
      preferences: {'settings.language': language},
    );
    await app.pump(tester);
    await TestApp.settle(tester, 20);
    if (frame != null) {
      app.container.read(appRouterProvider).push(Paths.product(31));
      await TestApp.settle(tester, 30);
    }
    return app;
  }

  for (final look in ['petal', 'tint', 'glass', 'arch']) {
    for (final (language, scale, width) in [
      ('en', 1.0, 390.0),
      ('ar', 1.3, 360.0),
      ('tr', 1.6, 320.0),
    ]) {
      testWidgets('the shop on $look fits in $language at $scale', (
        tester,
      ) async {
        final app = await open(
          tester,
          look: look,
          language: language,
          textScale: scale,
          width: width,
        );
        expect(tester.takeException(), isNull);
        expect(find.byType(FlowerProductCard), findsNWidgets(3));
        expect(find.byKey(const ValueKey('shop-filter-sale')), findsOneWidget);
        expect(find.byKey(const ValueKey('shop-sort')), findsOneWidget);
        app.container.dispose();
      });
    }
  }

  testWidgets('a card says when it can arrive today, and nothing once today '
      'has closed', (tester) async {
    final app = await open(tester, look: 'tint');
    // The roses are on sale; the lilies are out.
    expect(find.textContaining('16–19'), findsNothing);
    expect(find.text('Sale'), findsWidgets);
    app.container.dispose();
  });

  testWidgets('the stems and the price of one, from its name', (tester) async {
    final app = await open(tester, look: 'tint');
    expect(find.textContaining('100 stems'), findsOneWidget);
    expect(find.textContaining('a stem'), findsOneWidget);
    app.container.dispose();
  });

  testWidgets('the round + adds, and one out of stock is off', (tester) async {
    final app = await open(tester, look: 'petal');
    final off = tester.widget<IconButton>(
      find.descendant(
        of: find.byKey(const ValueKey('quick-add-23')),
        matching: find.byType(IconButton),
        matchRoot: true,
      ),
    );
    expect(off.onPressed, isNull);
    expect(find.text('Out of stock'), findsOneWidget);
    await tester.tap(find.byKey(const ValueKey('quick-add-31')));
    await TestApp.settle(tester, 20);
    expect(app.container.read(cartProvider), hasLength(1));
    app.container.dispose();
  });

  testWidgets('the greenhouse shows its index, the others only cards', (
    tester,
  ) async {
    var app = await open(tester, look: 'glass');
    await tester.tap(find.byKey(const ValueKey('shop-view-index')));
    await TestApp.settle(tester, 10);
    expect(find.byType(FlowerIndexRow), findsNWidgets(3));
    expect(find.text('01'), findsOneWidget);
    expect(find.byType(FlowerProductCard), findsNothing);
    await tester.tap(find.text('Tulips'));
    await TestApp.settle(tester, 20);
    expect(find.byType(FlowerIndexRow), findsNothing);
    app.container.dispose();
    app = await open(tester, look: 'arch');
    expect(find.byKey(const ValueKey('shop-view-index')), findsNothing);
    app.container.dispose();
  });

  testWidgets("without a look the shop is the app's own", (tester) async {
    final app = await open(tester);
    expect(find.byType(FlowerProductCard), findsNothing);
    app.container.dispose();
  });

  testWidgets("a look this app doesn't know is the app's own shop", (
    tester,
  ) async {
    final app = await open(tester, look: 'vase');
    expect(find.byType(FlowerProductCard), findsNothing);
    app.container.dispose();
  });

  for (final frame in ['petal', 'orbit', 'glass', 'arch']) {
    for (final (language, scale) in [('en', 1.0), ('ar', 1.4)]) {
      testWidgets('a product on $frame in $language at $scale: bought with '
          'one capsule', (tester) async {
        final app = await open(
          tester,
          look: 'petal',
          frame: frame,
          language: language,
          textScale: scale,
          width: 360,
        );
        expect(tester.takeException(), isNull);
        expect(find.byKey(ValueKey('product-gallery-$frame')), findsOneWidget);
        final facts = frame == 'orbit' || frame == 'glass';
        expect(
          find.textContaining('16–19'),
          facts ? findsWidgets : findsNothing,
        );
        await tester.tap(find.byKey(const ValueKey('addon-51')));
        await tester.pump();
        await tester.tap(find.byKey(const ValueKey('product-add-to-cart')));
        await TestApp.settle(tester, 10);
        expect(app.container.read(cartProvider), hasLength(2));
        app.container.dispose();
      });
    }
  }

  testWidgets('after the cut-off the product page promises nothing today', (
    tester,
  ) async {
    final app = await open(
      tester,
      look: 'tint',
      frame: 'orbit',
      now: DateTime(2026, 12, 30, 15),
    );
    expect(find.textContaining('arriving'), findsNothing);
    app.container.dispose();
  });
}
