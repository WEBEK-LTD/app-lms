import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:yallapp/core/api/models/models.dart';
import 'package:yallapp/core/config/build_config_data.dart';
import 'package:yallapp/core/routing/app_router.dart';
import 'package:yallapp/core/routing/paths.dart';
import 'package:yallapp/core/l10n/l10n.dart';
import 'package:yallapp/core/widgets/offer_widgets.dart';
import 'package:yallapp/modules/shared/account/order_screen.dart';
import 'package:yallapp/modules/shared/pages/studio_page.dart';
import 'package:yallapp/modules/store/data/cart_controller.dart';

import '../support/fake_api.dart';
import '../support/fixtures.dart';
import '../support/test_app.dart';

/// 289.14 "Buy X, get Y" offers: a product's badge on its card and its
/// page, in the app's language; the cart's saving for each offer and on
/// each line it touched; an order's offers. A shop without offers, and an
/// older server, sends none of it: everything reads as before.
void main() {
  Map<String, dynamic> offer({
    int id = 5,
    int buy = 2,
    int get = 1,
    int percent = 100,
  }) => {
    'id': id,
    'buy': buy,
    'get': get,
    'percent': percent,
    'label': 'Buy $buy, get $get free',
    'ends_at': null,
  };

  Future<TestApp> open(
    WidgetTester tester, {
    Map<String, dynamic>? product,
    Map<String, dynamic>? cartQuote,
    List<Map<String, dynamic>>? products,
    String language = 'en',
  }) async {
    tester.view
      ..devicePixelRatio = 3
      ..physicalSize = const Size(390, 1800) * 3;
    addTearDown(tester.view.reset);
    final api = FakeApi(
      config: {
        ...configJson(
          lms: null,
          store: true,
          languages: languagesJson(available: const ['en', 'ar', 'tr']),
        ),
        'store': storeConfigJson(),
      },
    );
    if (products != null) api.productsFor = (_) => products;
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
    test('a product with and without an offer', () {
      final on = ProductSummary.fromJson({
        ...productSummaryJson(),
        'offer': offer(buy: 3, percent: 50),
      });
      expect(on.offer?.id, 5);
      expect(on.offer?.buy, 3);
      expect(on.offer?.getCount, 1);
      expect(on.offer?.percent, 50);
      expect(on.offer?.free, isFalse);
      expect(ProductSummary.fromJson(productSummaryJson()).offer, isNull);
      // Terms that can't be an offer are left out.
      for (final bad in [
        {...offer(), 'percent': 0},
        {...offer(), 'buy': null},
        'Buy 2, get 1 free',
      ]) {
        expect(
          ProductSummary.fromJson({...productSummaryJson(), 'offer': bad})
              .offer,
          isNull,
        );
      }
      final detail = ProductDetail.fromJson({
        ...productDetailJson(),
        'offer': offer(),
      });
      expect(detail.summary.offer?.free, isTrue);
    });

    test('a cart with its offers, and one without', () {
      final quote = CartQuote.fromJson({
        ...cartQuoteJson(),
        'offers': [
          {
            ...offer(),
            'saving': '₺200.00',
            'saving_amount': '200.00',
            'currency': 'TRY',
            'display': {
              'currency': 'USD',
              'rate': 0.03,
              'saving': '\$6.00',
              'saving_amount': '6.00',
            },
            'lines': [
              {
                'line': 0,
                'product_id': 21,
                'variation_id': null,
                'units': 1,
                'saving': '₺200.00',
                'saving_amount': '200.00',
                'currency': 'TRY',
              },
            ],
          },
          {'id': 6, 'buy': 2},
        ],
        'offers_discount': '₺200.00',
        'offers_discount_amount': '200.00',
      });
      expect(quote.offers, hasLength(1));
      // In the customer's currency when the server sent it.
      expect(quote.offers.single.saving, contains('\$6.00'));
      expect(quote.offers.single.lines.single.line, 0);
      expect(quote.offers.single.lines.single.saving, '₺200.00');
      expect(quote.offersDiscount, '₺200.00');
      final plain = CartQuote.fromJson(cartQuoteJson());
      expect(plain.offers, isEmpty);
      expect(plain.offersDiscount, isNull);
    });

    test('an order\'s amounts with their offers', () {
      final amounts = OrderAmounts.tryParse({
        'subtotal': '₺600.00',
        'discount': null,
        'points': null,
        'shipping': null,
        'slot_fee': null,
        'fees': <Object>[],
        'tax': null,
        'total': '₺400.00',
        'offers': [
          {'id': 5, 'label': 'Buy 2, get 1 free', 'amount': '₺200.00'},
          {'id': 6},
        ],
      })!;
      expect(amounts.offers, [(label: 'Buy 2, get 1 free', amount: '₺200.00')]);
      expect(
        OrderAmounts.tryParse({'subtotal': '₺1', 'total': '₺1'})!.offers,
        isEmpty,
      );
    });
  });

  test(
    'a Studio card\'s `offer` element: the entry\'s offer, else nothing',
    () {
      final node = StudioNode.tryParse({
        'id': 'o',
        'type': 'text',
        'bind': 'offer',
      })!;
      expect(node.bind, StudioBind.offer);
      final entry = PageItem.fromJson({
        'source': 'products',
        'id': '21',
        'title': 'Linen Kaftan',
        'offer': offer(buy: 3, percent: 50),
      });
      expect(entry.offer?.buy, 3);
      String? shown(PageItem item) => studioOwnText(
        node,
        StudioScope(pageSlug: 'home', dark: false, entry: item),
      );
      expect(shown(entry), 'Buy 3, get 1 at 50% off');
      setCurrentLanguage('tr');
      addTearDown(() => setCurrentLanguage('en'));
      expect(shown(entry), '3 alana 1 %50 indirimli');
      setCurrentLanguage('en');
      const plain = PageItem(
        source: ItemSource.products,
        id: '22',
        title: 'Silk Scarf',
      );
      expect(shown(plain), '');
    },
  );

  testWidgets('the shop\'s cards: the badge on the products with an offer', (
    tester,
  ) async {
    final app = await open(
      tester,
      products: [
        {...productSummaryJson(id: 21), 'offer': offer()},
        productSummaryJson(id: 22, name: 'Tulip Bouquet'),
      ],
    );
    await go(tester, app, Paths.shop);
    expect(find.byType(OfferBadge), findsOneWidget);
    expect(find.text('Buy 2, get 1 free'), findsOneWidget);
  });

  for (final (language, terms, text) in [
    ('en', offer(), 'Buy 2, get 1 free'),
    ('ar', offer(), 'اشترِ 2 واحصل على 1 مجانًا'),
    ('tr', offer(buy: 3, percent: 50), '3 alana 1 %50 indirimli'),
  ]) {
    testWidgets('the product page\'s badge in $language', (tester) async {
      final app = await open(
        tester,
        language: language,
        product: {...productDetailJson(), 'offer': terms},
      );
      await go(tester, app, Paths.product(21));
      final badge = find.byKey(const ValueKey('product-offer'));
      expect(badge, findsOneWidget);
      expect(
        find.descendant(
          of: badge,
          matching: find.byWidgetPredicate(
            (w) =>
                w is Text &&
                (w.data ?? '').replaceAll(RegExp('[\u2066-\u2069]'), '') ==
                    text,
          ),
        ),
        findsOneWidget,
      );
    });
  }

  testWidgets('a product without an offer: no badge', (tester) async {
    final app = await open(tester, product: productDetailJson());
    await go(tester, app, Paths.product(21));
    expect(find.byKey(const ValueKey('product-offer')), findsNothing);
    expect(find.byType(OfferBadge), findsNothing);
  });

  testWidgets('the cart: each offer\'s saving, the lines it touched and the '
      'total', (tester) async {
    final first = (cartQuoteJson()['lines'] as List).first as Map;
    final app = await open(
      tester,
      cartQuote: {
        ...cartQuoteJson(),
        'lines': [
          {...first, 'quantity': 3, 'line_total': '₺600.00'},
        ],
        'subtotal': '₺600.00',
        'subtotal_amount': '600.00',
        'offers': [
          {
            ...offer(),
            'saving': '₺200.00',
            'saving_amount': '200.00',
            'currency': 'TRY',
            'lines': [
              {
                'line': 0,
                'product_id': 21,
                'variation_id': null,
                'units': 1,
                'saving': '₺200.00',
                'saving_amount': '200.00',
                'currency': 'TRY',
              },
            ],
          },
        ],
        'offers_discount': '₺200.00',
        'offers_discount_amount': '200.00',
        'total': '₺400.00',
        'total_amount': '400.00',
      },
    );
    app.container
        .read(cartProvider.notifier)
        .add(
          const CartItem(productId: 21, quantity: 3, name: 'Sunflower Basket'),
        );
    await go(tester, app, Paths.cart);
    final row = find.byKey(const ValueKey('cart-offer-5'));
    expect(row, findsOneWidget);
    expect(
      find.descendant(of: row, matching: find.text('Buy 2, get 1 free')),
      findsOneWidget,
    );
    expect(
      find.descendant(of: row, matching: find.textContaining('₺200.00')),
      findsOneWidget,
    );
    expect(find.textContaining('Buy 2, get 1 free: you save'), findsOneWidget);
    expect(find.text('₺400.00'), findsWidgets);
  });

  testWidgets('the cart without offers: as before', (tester) async {
    final app = await open(tester);
    app.container
        .read(cartProvider.notifier)
        .add(
          const CartItem(productId: 21, quantity: 2, name: 'Sunflower Basket'),
        );
    await go(tester, app, Paths.cart);
    expect(find.text('Sunflower Basket'), findsWidgets);
    expect(
      find.byWidgetPredicate(
        (w) =>
            w.key is ValueKey<String> &&
            (w.key! as ValueKey<String>).value.startsWith('cart-offer-'),
      ),
      findsNothing,
    );
    expect(find.textContaining('you save'), findsNothing);
  });

  testWidgets('an order\'s offers among its amounts, before the coupon', (
    tester,
  ) async {
    final order = {
      ...orderJson(),
      'id': 1061,
      'number': '1061',
      'status': 'processing',
      'total': '₺360.00',
      'amounts': {
        'subtotal': '₺600.00',
        'offers': [
          {'id': 5, 'label': 'Buy 2, get 1 free', 'amount': '₺200.00'},
        ],
        'discount': {'code': 'TEN', 'amount': '₺40.00'},
        'points': null,
        'shipping': null,
        'slot_fee': null,
        'fees': <Object>[],
        'tax': null,
        'total': '₺360.00',
      },
    };
    final app = await open(tester);
    app.api
      ..orders = [order]
      ..order = order;
    app.container.read(appRouterProvider).push(Paths.order(1061));
    await TestApp.settle(tester, 30);
    expect(find.byType(OrderScreen), findsOneWidget);
    final offerRow = find.byKey(const ValueKey('order-amount-offer-0'));
    await tester.scrollUntilVisible(
      offerRow,
      200,
      scrollable: find
          .descendant(
            of: find.byType(OrderScreen),
            matching: find.byType(Scrollable),
          )
          .first,
    );
    expect(
      find.descendant(of: offerRow, matching: find.text('Buy 2, get 1 free')),
      findsOneWidget,
    );
    expect(
      find.descendant(of: offerRow, matching: find.textContaining('₺200.00')),
      findsOneWidget,
    );
    expect(
      tester.getTopLeft(offerRow).dy,
      lessThan(
        tester
            .getTopLeft(find.byKey(const ValueKey('order-amount-discount')))
            .dy,
      ),
    );
  });
}
