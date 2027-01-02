import 'dart:typed_data';

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/misc.dart' show Override;
import 'package:flutter_test/flutter_test.dart';
import 'package:yallapp/core/api/models/models.dart';
import 'package:yallapp/core/config/build_config_data.dart';
import 'package:yallapp/core/routing/app_router.dart';
import 'package:yallapp/core/routing/paths.dart';
import 'package:yallapp/modules/shared/pages/studio_flower_cut.dart';
import 'package:yallapp/modules/store/widgets/flower_facts.dart';
import 'package:yallapp/modules/shared/pages/studio_showcase.dart';
import 'package:yallapp/modules/store/data/cart_controller.dart';
import 'package:yallapp/modules/store/data/store_providers.dart';
import 'package:yallapp/modules/store/widgets/quick_add.dart';

import '../support/fake_api.dart';
import '../support/fixtures.dart';
import '../support/test_app.dart';

/// 313 The flower shop's looks C to F in the app: the gift sentence asks
/// only what the shop has and fills in the checkout, the card writes the
/// shop's own words, the products on a stage and as a flower to turn, a
/// photo's white backdrop taken away, the round Add to cart and the add-ons
/// ticked on a Studio product page.
void main() {
  Map<String, dynamic> item(int id, String name) => {
    'source': 'products',
    'id': '$id',
    'title': name,
    'subtitle': null,
    'image_url': null,
    'price_label': r'$20',
    'badge': null,
    'action': {
      'type': 'item',
      'item': {'source': 'products', 'id': '$id'},
    },
  };
  final three = [item(1, 'Roses'), item(2, 'Tulips'), item(3, 'Lilies')];
  Map<String, dynamic> products(Map<String, dynamic> look) => {
    'id': 'list',
    'type': 'items',
    'source': 'products',
    'layout': 'carousel',
    'items': three,
    'card': {'id': 'card', 'type': 'text', 'bind': 'title'},
    ...look,
  };
  Map<String, dynamic> sentence(String part) => {
    'id': 'gift-$part',
    'type': 'gift_sentence',
    'gift_sentence': {'part': part},
    'color': '#2B1633',
    'border_color': '#C9472A',
  };

  Future<(TestApp, FakeApi)> open(
    WidgetTester tester,
    List<Map<String, dynamic>> children, {
    bool plain = false,
    String language = 'en',
    double textScale = 1,
    double width = 390,
    String? cutoff,
    List<Override> overrides = const [],
    Map<String, dynamic>? product,
    Map<String, dynamic>? productPage,
  }) async {
    tester.view
      ..devicePixelRatio = 3
      ..physicalSize = Size(width, 1500) * 3;
    tester.platformDispatcher.textScaleFactorTestValue = textScale;
    addTearDown(tester.view.reset);
    addTearDown(tester.platformDispatcher.clearTextScaleFactorTestValue);
    final config = configJson(
      lms: null,
      store: true,
      languages: languagesJson(available: const ['en', 'ar', 'tr']),
    );
    final api =
        FakeApi(
            config: {
              ...config,
              if (!plain)
                'screens': {
                  'checkout': {
                    'mode': 'gift',
                    'look': 'gift',
                    'style': 'steps',
                  },
                },
              'store': {
                ...storeConfigJson(deliveryDate: !plain),
                // Open every day: the fixture's shop is closed on Sundays, so "Tomorrow" couldn't be chosen on a Saturday.
                if (!plain)
                  'delivery_date': {
                    ...storeConfigJson(deliveryDate: true)['delivery_date']
                        as Map<String, dynamic>,
                    'closed_weekdays': <int>[],
                  },
                if (cutoff != null)
                  'delivery_date': {
                    'enabled': true,
                    'required': false,
                    'min_days': 0,
                    'max_days': 14,
                    'closed_weekdays': <int>[],
                    'same_day_cutoff': cutoff,
                    'slots': <Map<String, dynamic>>[],
                  },
                if (!plain) ...{
                  'checkout_mode': 'gift',
                  'gift_message': {
                    'enabled': true,
                    'max_length': 300,
                    'starters': <String>[],
                    'recipient': true,
                    'anonymous': true,
                  },
                  'shipping': {
                    'countries': [
                      {
                        'code': 'EG',
                        'names': {'en': 'Egypt'},
                        'cities': ['Cairo', 'Giza'],
                      },
                    ],
                  },
                },
              },
            },
          )
          ..deliverySlotsJson = [
            {'id': 's1', 'start': '09:00', 'end': '12:00', 'label': ''},
            {'id': 's3', 'start': '17:00', 'end': '21:00', 'label': ''},
          ]
          ..giftOccasions = plain
              ? []
              : [
                  {
                    'id': 'love',
                    'name': 'Love',
                    'icon': 'favorite',
                    'templates': [
                      {'id': 'l1', 'text': 'Every day with you is spring.'},
                      {'id': 'l2', 'text': 'Always yours.'},
                    ],
                  },
                  {
                    'id': 'own-1',
                    'name': 'Just because',
                    'icon': 'redeem',
                    'templates': [
                      {'id': 'o1', 'text': 'No reason needed.'},
                    ],
                  },
                ]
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
            'home': {
              ...appPageJson(blocks: []),
              'studio': {
                'header': {'type': 'title', 'title': 'Ruban'},
                'body': {
                  'id': 'root',
                  'type': 'column',
                  'children': [
                    {'id': 't', 'type': 'text', 'text': 'Welcome'},
                    ...children,
                  ],
                },
              },
            },
          };
    if (product != null) api.product = product;
    final app = TestApp(
      appType: AppType.store,
      api: api,
      signedIn: true,
      overrides: overrides,
      preferences: {'settings.language': language},
    );
    await app.pump(tester);
    await TestApp.settle(tester, 20);
    return (app, api);
  }

  test('reads the elements, and leaves out what it does not know', () {
    final s = StudioNode.tryParse(sentence('card'))!;
    expect(s.type, StudioNodeType.giftSentence);
    expect(s.giftSentence, StudioGiftSentencePart.card);
    expect(
      StudioNode.tryParse({'id': 'x', 'type': 'gift_sentence'})!.giftSentence,
      StudioGiftSentencePart.sentence,
    );
    final stage = StudioNode.tryParse(
      products({
        'showcase': {'style': 'stage', 'height': 9000, 'petals': false},
        'add_button': 'compact',
      }),
    )!;
    expect(stage.showcase!.style, StudioShowcaseStyle.stage);
    expect(stage.showcase!.height, 640);
    expect(stage.showcase!.petals, isFalse);
    expect(stage.compactAdd, isTrue);
    expect(StudioShowcase.tryParse({'style': 'wheel'}), isNull);
    expect(
      StudioNode.tryParse({'id': 'i', 'type': 'image', 'cutout': true})!.cutout,
      isTrue,
    );
  });

  testWidgets('the sentence: a name, words, a city and a day answered, and '
      'the checkout opens with them', (tester) async {
    final (app, _) = await open(tester, [
      sentence('sentence'),
      sentence('bar'),
    ]);
    expect(find.text('Flowers for'), findsOneWidget);
    expect(find.text('their name'), findsOneWidget);

    await tester.tap(find.byKey(const ValueKey('gift-sentence-name')));
    await TestApp.settle(tester, 10);
    await tester.enterText(
      find.byKey(const ValueKey('gift-sentence-name-field')),
      'Nadia',
    );
    await tester.tap(find.byKey(const ValueKey('gift-sentence-done')));
    await TestApp.settle(tester, 10);
    expect(find.text('Nadia'), findsWidgets);

    await tester.tap(find.byKey(const ValueKey('gift-sentence-occasion')));
    await TestApp.settle(tester, 10);
    // Yallapp's occasion by its phrase, the owner's by its name.
    expect(find.text('Just because'), findsOneWidget);
    await tester.tap(find.text('I love you'));
    await TestApp.settle(tester, 10);

    await tester.tap(find.byKey(const ValueKey('gift-sentence-city')));
    await TestApp.settle(tester, 10);
    await tester.tap(find.text('Giza'));
    await TestApp.settle(tester, 10);

    await tester.tap(find.byKey(const ValueKey('gift-sentence-when')));
    await TestApp.settle(tester, 10);
    await tester.tap(find.byKey(const ValueKey('delivery-tomorrow')));
    await TestApp.settle(tester, 10);
    await tester.tap(find.byKey(const ValueKey('gift-sentence-done')));
    await TestApp.settle(tester, 10);

    final intent = app.container.read(giftIntentProvider);
    expect(intent.name, 'Nadia');
    expect(intent.occasion, 'love');
    final delivery = app.container.read(cartDeliveryProvider);
    expect(delivery.city, 'Giza');
    expect(delivery.country, 'EG');
    expect(delivery.date, isNotNull);
    // The bar says them in one line.
    expect(find.textContaining('Nadia · Giza · '), findsOneWidget);

    app.container
        .read(cartProvider.notifier)
        .add(
          const CartItem(
            productId: 1,
            quantity: 1,
            name: 'Roses',
            price: r'$20',
          ),
        );
    app.container.read(giftIntentProvider.notifier).message('Always yours.');
    app.container.read(appRouterProvider).go(Paths.cart);
    await TestApp.settle(tester, 20);
    // Who it is for and the card, filled in.
    for (final said in ['Nadia', 'Always yours.', 'Giza']) {
      final inField = find.byWidgetPredicate(
        (w) => w is EditableText && w.controller.text == said,
        skipOffstage: false,
      );
      final shown = find.text(said, skipOffstage: false);
      expect(
        inField.evaluate().length + shown.evaluate().length,
        greaterThan(0),
        reason: said,
      );
    }
    expect(app.container.read(cartDeliveryProvider).city, 'Giza');
    expect(tester.takeException(), isNull);
    app.container.dispose();
  });

  testWidgets('a shop without cards, cities or days is asked only the name, '
      'and has no card', (tester) async {
    final (app, _) = await open(tester, [
      sentence('sentence'),
      sentence('card'),
    ], plain: true);
    expect(find.byKey(const ValueKey('gift-sentence-name')), findsOneWidget);
    for (final part in ['occasion', 'city', 'when']) {
      expect(find.byKey(ValueKey('gift-sentence-$part')), findsNothing);
    }
    expect(find.byKey(const ValueKey('studio-gift-card')), findsNothing);
    app.container.dispose();
  });

  testWidgets('the card writes the words of the occasion, another line, and '
      'keeps the one chosen', (tester) async {
    final (app, _) = await open(tester, [sentence('card')]);
    await tester.pump(const Duration(seconds: 3));
    await tester.pump();
    expect(find.text('Every day with you is spring.'), findsWidgets);
    await tester.tap(find.byKey(const ValueKey('gift-card-another')));
    await tester.pump();
    await tester.pump(const Duration(seconds: 3));
    await tester.tap(find.byKey(const ValueKey('gift-card-use')));
    await tester.pump();
    final intent = app.container.read(giftIntentProvider);
    expect(intent.message, 'Always yours.');
    expect(intent.occasion, 'love');
    expect(find.text('Kept for your checkout'), findsOneWidget);
    app.container.dispose();
  });

  for (final (language, scale) in [('ar', 1.0), ('tr', 1.0), ('en', 1.6)]) {
    testWidgets('all of them at 320 wide, $language, text at $scale: nothing '
        'overflows', (tester) async {
      final (app, _) = await open(
        tester,
        [
          sentence('sentence'),
          sentence('card'),
          products({
            'title': 'Flowers',
            'showcase': {'style': 'stage'},
          }),
          products({
            'id': 'bloom',
            'showcase': {'style': 'bloom'},
          }),
          products({'id': 'rows', 'layout': 'list', 'add_button': 'compact'}),
        ],
        language: language,
        textScale: scale,
        width: 320,
      );
      expect(tester.takeException(), isNull);
      app.container.dispose();
    });
  }

  testWidgets('the stage shows one at a time with its card, and a tap on '
      'another brings it', (tester) async {
    final (app, _) = await open(tester, [
      products({
        'title': 'Flowers',
        'showcase': {'style': 'stage'},
      }),
    ]);
    expect(find.byKey(const ValueKey('showcase-card-1')), findsOneWidget);
    await tester.tap(find.byKey(const ValueKey('stage-thumb-2')));
    await TestApp.settle(tester, 20);
    expect(find.byKey(const ValueKey('showcase-card-3')), findsOneWidget);
    expect(find.byKey(const ValueKey('showcase-card-1')), findsNothing);
    app.container.dispose();
  });

  testWidgets('the flower turns under a finger to the next bouquet', (
    tester,
  ) async {
    final (app, _) = await open(tester, [
      products({
        'showcase': {'style': 'bloom'},
      }),
    ]);
    expect(find.byKey(const ValueKey('showcase-card-1')), findsOneWidget);
    final centre = tester.getCenter(
      find
          .descendant(
            of: find.byKey(const ValueKey('studio-bloom')),
            matching: find.byType(CustomPaint),
          )
          .first,
    );
    // Across its top, a third of the way round.
    await tester.dragFrom(
      centre + const Offset(-90, -120),
      const Offset(200, 0),
    );
    await TestApp.settle(tester, 20);
    expect(find.byKey(const ValueKey('showcase-card-1')), findsNothing);
    app.container.dispose();
  });

  testWidgets('the stage\'s card says the stems in the name and the price of '
      'each, with Add to cart on it', (tester) async {
    final (app, _) = await open(tester, [
      products({
        'items': [
          {
            ...item(1, '100 Pink Roses'),
            'price_label': r'$1,799',
            'price': {
              'amount': '1799.00',
              'currency': 'USD',
              'formatted': r'$1,799',
            },
          },
          item(2, 'Tulips'),
        ],
        'showcase': {'style': 'stage', 'button': 'cart', 'facts': true},
      }),
    ]);
    expect(find.text('100 stems'), findsOneWidget);
    expect(find.text(r'$18 a stem'), findsOneWidget);
    expect(find.byKey(const ValueKey('quick-add-1')), findsOneWidget);
    // A name without a number says nothing.
    await tester.tap(find.byKey(const ValueKey('stage-thumb-1')));
    await TestApp.settle(tester, 20);
    expect(find.textContaining('stem'), findsNothing);
    app.container.dispose();
  });

  testWidgets('the flower\'s card says its colour, an arrow opens it', (
    tester,
  ) async {
    final (app, _) = await open(tester, [
      products({
        'showcase': {'style': 'bloom', 'button': 'open', 'facts': true},
      }),
    ]);
    expect(find.text('White'), findsWidgets);
    expect(find.byKey(const ValueKey('showcase-open')), findsOneWidget);
    expect(find.byType(QuickAddButton), findsNothing);
    app.container.dispose();
  });

  testWidgets('how long is left for today, then that today has closed; the '
      'small card with the name', (tester) async {
    var now = DateTime(2026, 12, 30, 11, 46);
    final (app, _) = await open(
      tester,
      [sentence('clock'), sentence('note')],
      cutoff: '14:00',
      overrides: [giftClockProvider.overrideWithValue(() => now)],
    );
    expect(
      find.text('Order within 2 h 14 min for delivery today'),
      findsOneWidget,
    );
    expect(find.text('A card for someone you love'), findsOneWidget);
    app.container.read(giftIntentProvider.notifier).name('Nadia');
    now = DateTime(2026, 12, 30, 14, 5);
    await tester.pump(const Duration(seconds: 21));
    expect(find.textContaining('Order within'), findsNothing);
    expect(find.text('A card for Nadia'), findsOneWidget);
    app.container.dispose();
  });

  testWidgets('the bag shows how many are in the cart once there are some', (
    tester,
  ) async {
    final (app, _) = await open(tester, [
      {'id': 'bag', 'type': 'icon', 'icon': 'shopping_bag', 'cart_count': true},
    ]);
    expect(find.text('2'), findsNothing);
    app.container
        .read(cartProvider.notifier)
        .add(
          const CartItem(
            productId: 1,
            quantity: 2,
            name: 'Roses',
            price: r'$20',
          ),
        );
    await tester.pump();
    expect(find.text('2'), findsWidgets);
    app.container.dispose();
  });

  testWidgets('the round Add to cart beside a row', (tester) async {
    final (app, _) = await open(tester, [
      products({'layout': 'list', 'add_button': 'compact'}),
    ]);
    final buttons = tester.widgetList<QuickAddButton>(
      find.byType(QuickAddButton),
    );
    expect(buttons, hasLength(3));
    expect(buttons.every((b) => b.compact), isTrue);
    app.container.dispose();
  });

  group('the cut', () {
    FlowerPixels picture(int w, int h, int Function(int x, int y) argb) {
      final bytes = Uint8List(w * h * 4);
      for (var y = 0; y < h; y++) {
        for (var x = 0; x < w; x++) {
          final c = argb(x, y);
          final i = (y * w + x) * 4;
          bytes[i] = c >> 16 & 255;
          bytes[i + 1] = c >> 8 & 255;
          bytes[i + 2] = c & 255;
          bytes[i + 3] = c >> 24 & 255;
        }
      }
      return (bytes: bytes, width: w, height: h);
    }

    bool within(int x, int y, int from, int to) =>
        x >= from && x < to && y >= from && y < to;

    test('takes a white backdrop away and keeps white petals inside', () {
      final cut = cutFlower(
        picture(
          40,
          40,
          (x, y) => within(x, y, 18, 22)
              ? 0xFFFFFFFF
              : within(x, y, 10, 30)
              ? 0xFFC81E32
              : 0xFFFDFDFD,
        ),
      );
      expect(cut.cut, isTrue);
      expect((cut.width, cut.height), (18, 18));
      final middle = (9 * cut.width + 9) * 4;
      expect(cut.bytes.sublist(middle, middle + 4), [255, 255, 255, 255]);
      expect(cut.colour, 0xFFC81E32);
    });

    test('never cuts a photo taken somewhere', () {
      final cut = cutFlower(
        picture(
          30,
          30,
          (x, y) => within(x, y, 8, 22) ? 0xFFC81E32 : 0xFF6E5A46,
        ),
      );
      expect(cut.cut, isFalse);
      expect((cut.width, cut.height), (30, 30));
    });

    test('tells the flowers\' colour from the leaves\'', () {
      final cut = cutFlower(
        picture(
          40,
          40,
          (x, y) => within(x, y, 4, 36)
              ? (y < 14 ? 0xFFF08CAA : 0xFF2E7D32)
              : 0xFFFFFFFF,
        ),
      );
      expect(flowerFamily(Color(cut.colour!)), FlowerFamily.pink);
      expect(flowerFamily(const Color(0xFFC2213A)), FlowerFamily.red);
      expect(flowerFamily(const Color(0xFFF0843C)), FlowerFamily.orange);
      expect(flowerFamily(const Color(0xFF7D3FB0)), FlowerFamily.purple);
      expect(flowerFamily(null), FlowerFamily.white);
    });
  });
}
