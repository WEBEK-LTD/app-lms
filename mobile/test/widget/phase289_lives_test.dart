import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:yallapp/core/api/api_exception.dart';
import 'package:yallapp/core/api/models/models.dart';
import 'package:yallapp/core/config/build_config_data.dart';
import 'package:yallapp/core/routing/app_router.dart';
import 'package:yallapp/core/routing/paths.dart';
import 'package:yallapp/core/services/external_links.dart';
import 'package:yallapp/core/services/push_service.dart';
import 'package:yallapp/core/web/web_view.dart';
import 'package:yallapp/modules/store/data/cart_controller.dart';
import 'package:yallapp/modules/store/screens/live_screen.dart';

import '../support/fake_api.dart';
import '../support/fixtures.dart';
import '../support/test_app.dart';

/// 289.17 A shop's live shopping: reading the lives and one live (only
/// YouTube's and Facebook's own players), the live's screen (the video in a
/// web view, "Now showing" with Add to cart, the products' strip, read again
/// every 10 seconds; before it starts the time left and "Remind me", then
/// "Starting soon" until the owner goes live; after it ended its products
/// still there; cancelled, that it was and its products only; right to
/// left) and the `live_shopping` Studio element (live now, else the next
/// one, else nothing). A shop without lives, and an older server, show
/// nothing.
void main() {
  const video = 'abc123XYZ_-';
  const player = 'https://www.youtube.com/embed/$video?playsinline=1';

  String at(Duration offset) =>
      DateTime.now().add(offset).toUtc().toIso8601String();

  Map<String, dynamic> summaryJson({
    int id = 7,
    String status = 'live',
    Duration start = const Duration(minutes: -30),
    String title = 'Spring collection live',
    bool reminded = false,
    String platform = 'youtube',
  }) => {
    'id': id,
    'title': title,
    'status': status,
    'starts_at': at(start),
    // The owner went live at its planned start.
    'started_at': status == 'live' || status == 'ended' ? at(start) : null,
    'ends_at': at(start + const Duration(hours: 12)),
    'platform': platform,
    'platform_name': platform == 'youtube' ? 'YouTube' : 'Facebook',
    'cover_url': null,
    'product_count': 2,
    'reminded': reminded,
  };

  final products = [
    productSummaryJson(),
    productSummaryJson(id: 22, name: 'Chocolate Box'),
  ];

  Map<String, dynamic> liveJson({
    int id = 7,
    String status = 'live',
    Duration start = const Duration(minutes: -30),
    bool reminded = false,
    bool signedIn = true,
    String embed = player,
    int? pinned = 21,
  }) => {
    ...summaryJson(id: id, status: status, start: start, reminded: reminded),
    'embed_url': embed,
    'watch_url': 'https://www.youtube.com/watch?v=$video',
    'signed_in': signedIn,
    'products': products,
    'pinned_product': status == 'live' && pinned != null
        ? products.firstWhere((p) => p['id'] == pinned)
        : null,
  };

  Map<String, dynamic> page(List<Map<String, dynamic>> children) => {
    ...appPageJson(blocks: []),
    'studio': {
      'body': {'id': 'root', 'type': 'column', 'children': children},
    },
  };

  late List<String> opened;

  Future<TestApp> open(
    WidgetTester tester, {
    Map<String, dynamic>? lives,
    Map<int, Map<String, dynamic>> live = const {},
    Map<String, dynamic>? element,
    bool signedIn = true,
    String language = 'en',
  }) async {
    tester.view
      ..devicePixelRatio = 3
      ..physicalSize = const Size(390, 1600) * 3;
    addTearDown(tester.view.reset);
    opened = [];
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
          ..storeLives = lives
          ..storeLive.addAll(live)
          ..product = productDetailJson();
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
    final app = TestApp(
      appType: AppType.store,
      api: api,
      signedIn: signedIn,
      preferences: {'settings.language': language},
      overrides: [
        openExternalProvider.overrideWithValue((url) async {
          opened.add(url);
          return true;
        }),
      ],
    );
    await app.pump(tester);
    await TestApp.settle(tester, 20);
    return app;
  }

  Future<void> go(WidgetTester tester, TestApp app, String path) async {
    app.container.read(appRouterProvider).go(path);
    await TestApp.settle(tester, 20);
  }

  /// The next read of the open screen, 10 seconds on.
  Future<void> poll(WidgetTester tester) async {
    await tester.pump(LiveScreen.refreshEvery);
    await TestApp.settle(tester, 10);
  }

  Iterable<WebViewRequest> players(TestApp app) =>
      app.webViews.requests.where((r) => r.debugLabel == 'shop-live');

  Finder key(String value) => find.byKey(ValueKey(value));

  group('reading', () {
    test('the shop\'s lives: the one on now, else the next', () {
      final lives = StoreLives.fromJson({
        'lives': [
          summaryJson(),
          summaryJson(
            id: 9,
            status: 'scheduled',
            start: const Duration(days: 3),
          ),
          summaryJson(
            id: 8,
            status: 'scheduled',
            start: const Duration(days: 1),
          ),
          summaryJson(id: 1, status: 'ended', start: const Duration(days: -2)),
          summaryJson(
            id: 3,
            status: 'cancelled',
            start: const Duration(hours: 2),
          ),
          'not a live',
        ],
      });
      expect(lives.lives.map((l) => l.id), [7, 9, 8, 1, 3]);
      expect(lives.current?.id, 7);
      expect(lives.next?.id, 8);
      expect(lives.featured?.id, 7);
      expect(lives.lives.first.startedAt, isNotNull);
      expect(lives.lives[1].startedAt, isNull);
      expect(lives.lives.last.status, ShopLiveStatus.cancelled);
      expect(StoreLives(lives: lives.lives.skip(1).toList()).featured?.id, 8);
      // A cancelled live is never the next one, nor an ended one.
      expect(StoreLives(lives: lives.lives.skip(3).toList()).featured, isNull);
      // Its planned start passed, the owner hasn't gone live: soon.
      final waiting = ShopLiveSummary.fromJson(
        summaryJson(status: 'scheduled', start: const Duration(minutes: -3)),
      );
      expect(waiting.startsSoon(DateTime.now()), isTrue);
      expect(lives.lives[1].startsSoon(DateTime.now()), isFalse);
      expect(lives.lives.first.startsSoon(DateTime.now()), isFalse);
      expect(StoreLives.none.featured, isNull);
      expect(lives.lives.first.platformName, 'YouTube');
      expect(
        ShopLiveSummary.fromJson(summaryJson(platform: 'facebook'))
            .platformName,
        'Facebook',
      );
      // An unknown status reads as ended.
      expect(
        ShopLiveSummary.fromJson({...summaryJson(), 'status': 'paused'}).status,
        ShopLiveStatus.ended,
      );
    });

    test('a live: its player only from YouTube or Facebook, over https', () {
      final live = StoreLive.fromJson(liveJson());
      expect(live.embedUrl.toString(), player);
      expect(
        live.watchUrl.toString(),
        'https://www.youtube.com/watch?v=$video',
      );
      expect(live.products.map((p) => p.id), [21, 22]);
      expect(live.pinnedProduct?.id, 21);
      expect(live.signedIn, isTrue);
      expect(
        livePlayerUri(
          'https://www.facebook.com/plugins/video.php?href=https%3A%2F%2Fwww.facebook.com%2Fshop%2Fvideos%2F123',
        ),
        isNotNull,
      );
      for (final refused in [
        'http://www.youtube.com/embed/$video',
        'https://youtube.com.example.com/embed/$video',
        'https://www.youtube.com/watch?v=$video',
        'https://me@www.youtube.com/embed/$video',
        'https://www.facebook.com/shop/videos/123',
        'javascript:alert(1)',
        '',
        null,
      ]) {
        expect(livePlayerUri(refused), isNull, reason: refused);
      }
      for (final watch in [
        'https://youtu.be/$video',
        'https://m.youtube.com/watch?v=$video',
        'https://fb.watch/abcDEF/',
        'https://www.facebook.com/shop/videos/123',
      ]) {
        expect(liveWatchUri(watch), isNotNull, reason: watch);
      }
      for (final refused in [
        'https://example.com/live',
        'http://youtu.be/$video',
        null,
      ]) {
        expect(liveWatchUri(refused), isNull, reason: refused);
      }
      // Ended: no pinned product, whatever was sent.
      expect(
        StoreLive.fromJson(liveJson(status: 'ended')).pinnedProduct,
        isNull,
      );
    });

    test('the Studio element and the notification', () {
      final node = StudioNode.tryParse({
        'id': 'l',
        'type': 'live_shopping',
        'text': 'Watch us live',
      })!;
      expect(node.type, StudioNodeType.liveShopping);
      expect(node.text, 'Watch us live');
      expect(
        pushTargetLocation({'type': 'live_started', 'live_id': '7'}),
        '/shop-live/7',
      );
      expect(
        pushTargetLocation({'type': 'live_cancelled', 'live_id': '7'}),
        '/shop-live/7',
      );
      expect(Paths.shopLive(7), '/shop-live/7');
      expect(pushTargetLocation({'type': 'live_started'}), Paths.shop);
    });
  });

  testWidgets('live now: the video, the product shown now with Add to '
      'cart, the products, read again every 10 seconds', (tester) async {
    final app = await open(tester, live: {7: liveJson()});
    await go(tester, app, Paths.shopLive(7));
    expect(tester.takeException(), isNull);
    expect(find.byType(LiveScreen), findsOneWidget);
    expect(find.text('Spring collection live'), findsOneWidget);
    // "Live now" in the header and on the video.
    expect(key('live-now-badge'), findsNWidgets(2));
    // The player: YouTube's own, from the app's site.
    expect(players(app), hasLength(1));
    final request = players(app).single;
    expect(request.html, contains(player));
    expect(request.baseUrl, startsWith('https://'));
    expect(request.openLinksOutside, isTrue);
    expect(request.browserFrame, isTrue);
    // The product shown now, and the strip.
    final pinned = key('live-pinned');
    expect(pinned, findsOneWidget);
    expect(
      find.descendant(of: pinned, matching: find.text('Now showing')),
      findsOneWidget,
    );
    expect(
      find.descendant(of: pinned, matching: find.text('Sunflower Basket')),
      findsOneWidget,
    );
    expect(find.text('In this live'), findsOneWidget);
    expect(key('live-product-21'), findsOneWidget);
    expect(key('live-product-22'), findsOneWidget);
    // Add to cart from "Now showing".
    await tester.tap(
      find.descendant(of: pinned, matching: key('quick-add-21')),
    );
    await TestApp.settle(tester, 10);
    final cart = app.container.read(cartProvider);
    expect(cart.map((i) => i.productId), [21]);
    expect(find.text('Added to cart'), findsOneWidget);
    // Open it on YouTube.
    await tester.tap(key('live-open-outside'));
    await TestApp.settle(tester, 4);
    expect(opened, ['https://www.youtube.com/watch?v=$video']);

    // The owner shows another product: it slides in at the next read, the
    // video plays on.
    final asked = app.api.count('getStoreLive');
    app.api.storeLive[7] = liveJson(pinned: 22);
    await poll(tester);
    expect(app.api.count('getStoreLive'), asked + 1);
    expect(key('pin-22'), findsOneWidget);
    expect(key('pin-21'), findsNothing);
    expect(players(app), hasLength(1));

    // The owner ends it: the products stay, the reads stop.
    app.api.storeLive[7] = liveJson(status: 'ended');
    await poll(tester);
    expect(key('live-ended'), findsOneWidget);
    expect(find.text('This live has ended'), findsOneWidget);
    expect(find.text('You can still shop the products from it.'), findsOne);
    expect(key('live-pinned'), findsNothing);
    expect(key('live-now-badge'), findsNothing);
    expect(key('live-product-21'), findsOneWidget);
    final ended = app.api.count('getStoreLive');
    await poll(tester);
    expect(app.api.count('getStoreLive'), ended);
    expect(tester.takeException(), isNull);
  });

  testWidgets('a player that isn\'t YouTube\'s or Facebook\'s own is never '
      'loaded: its cover and the link', (tester) async {
    final app = await open(
      tester,
      live: {7: liveJson(embed: 'https://example.com/embed/$video')},
    );
    await go(tester, app, Paths.shopLive(7));
    expect(tester.takeException(), isNull);
    expect(players(app), isEmpty);
    expect(key('live-open-outside'), findsOneWidget);
    expect(find.text('Open on YouTube'), findsOneWidget);
  });

  testWidgets('before it starts: the time left, Remind me, and taking it '
      'back', (tester) async {
    final app = await open(
      tester,
      live: {
        7: liveJson(
          status: 'scheduled',
          start: const Duration(days: 2, hours: 3, minutes: 4, seconds: 30),
        ),
      },
    );
    await go(tester, app, Paths.shopLive(7));
    expect(tester.takeException(), isNull);
    expect(players(app), isEmpty);
    expect(key('live-cover'), findsOneWidget);
    expect(find.text('Starts in'), findsOneWidget);
    final countdown = key('live-countdown');
    expect(countdown, findsOneWidget);
    expect(
      find.descendant(of: countdown, matching: find.text('02')),
      findsOneWidget,
    );
    expect(
      find.descendant(of: countdown, matching: find.text('03')),
      findsOneWidget,
    );
    expect(find.text('days'), findsOneWidget);
    expect(find.text('hours'), findsOneWidget);
    // No product shown now before it starts; the products are there.
    expect(key('live-pinned'), findsNothing);
    expect(key('live-product-22'), findsOneWidget);

    await tester.tap(key('live-remind'));
    await TestApp.settle(tester, 10);
    expect(app.api.liveReminders, [(id: 7, on: true)]);
    expect(key('live-reminded'), findsOneWidget);
    expect(find.text("We'll remind you"), findsOneWidget);
    expect(
      find.text("You'll get a notification when it starts."),
      findsOneWidget,
    );

    await tester.tap(key('live-remind-off'));
    await TestApp.settle(tester, 10);
    expect(app.api.liveReminders.last, (id: 7, on: false));
    expect(key('live-remind'), findsOneWidget);
    expect(tester.takeException(), isNull);
  });

  testWidgets('a customer already reminded sees it; once the time passed it '
      'starts soon, until the owner goes live', (tester) async {
    final app = await open(
      tester,
      live: {
        7: liveJson(
          status: 'scheduled',
          start: const Duration(seconds: -5),
          reminded: true,
        ),
      },
    );
    await go(tester, app, Paths.shopLive(7));
    expect(key('live-reminded'), findsOneWidget);
    expect(key('live-starting-soon'), findsOneWidget);
    expect(key('live-countdown'), findsNothing);
    expect(find.text('Starts in'), findsNothing);
    // On the cover and in place of the time left.
    expect(find.text('Starting soon'), findsNWidgets(2));
    // Still soon at the next read, the owner not live yet.
    await poll(tester);
    expect(key('live-starting-soon'), findsOneWidget);
    expect(players(app), isEmpty);
    // The owner went live: the next read shows the video.
    app.api.storeLive[7] = liveJson();
    await poll(tester);
    expect(players(app), hasLength(1));
    expect(key('live-pinned'), findsOneWidget);
  });

  testWidgets('cancelled: that it was, and its products only; the reads '
      'stop', (tester) async {
    final app = await open(
      tester,
      live: {7: liveJson(status: 'scheduled', start: const Duration(hours: 2))},
    );
    await go(tester, app, Paths.shopLive(7));
    expect(key('live-remind'), findsOneWidget);
    // The owner cancels it: the next read says so.
    app.api.storeLive[7] = liveJson(
      status: 'cancelled',
      start: const Duration(hours: 2),
    );
    await poll(tester);
    expect(tester.takeException(), isNull);
    expect(key('live-cancelled'), findsOneWidget);
    expect(find.text('This live was cancelled'), findsOneWidget);
    expect(
      find.text('The shop cancelled it. You can still shop its products.'),
      findsOneWidget,
    );
    expect(key('live-product-21'), findsOneWidget);
    expect(key('live-product-22'), findsOneWidget);
    for (final gone in [
      'live-cover',
      'live-countdown',
      'live-remind',
      'live-reminded',
      'live-open-outside',
      'live-pinned',
      'live-now-badge',
      'live-ended',
    ]) {
      expect(key(gone), findsNothing, reason: gone);
    }
    expect(players(app), isEmpty);
    final asked = app.api.count('getStoreLive');
    await poll(tester);
    expect(app.api.count('getStoreLive'), asked);
  });

  testWidgets('a refused reminder says why', (tester) async {
    final app = await open(
      tester,
      live: {7: liveJson(status: 'scheduled', start: const Duration(hours: 1))},
    );
    app.api.failures['setLiveReminder'] = const ApiException(
      code: 'live_started',
      message: 'This live has already started.',
      statusCode: 409,
    );
    await go(tester, app, Paths.shopLive(7));
    await tester.tap(key('live-remind'));
    await TestApp.settle(tester, 6);
    expect(find.text('This live has already started.'), findsOneWidget);
    expect(key('live-reminded'), findsNothing);
  });

  testWidgets('a guest signs in to be reminded', (tester) async {
    final app = await open(
      tester,
      signedIn: false,
      live: {
        7: liveJson(
          status: 'scheduled',
          start: const Duration(hours: 5),
          signedIn: false,
        ),
      },
    );
    await go(tester, app, Paths.shopLive(7));
    expect(key('live-remind-sign-in'), findsOneWidget);
    expect(find.text('Sign in to be reminded'), findsOneWidget);
    expect(key('live-remind'), findsNothing);
  });

  testWidgets('a live that isn\'t there (removed, or an older server)', (
    tester,
  ) async {
    final app = await open(tester);
    await go(tester, app, Paths.shopLive(7));
    expect(tester.takeException(), isNull);
    expect(key('live-missing'), findsOneWidget);
    expect(find.text("This live isn't available"), findsOneWidget);
  });

  for (final language in ['ar', 'tr']) {
    testWidgets('in $language: its words (right to left in Arabic)', (
      tester,
    ) async {
      final app = await open(
        tester,
        language: language,
        live: {
          7: liveJson(status: 'scheduled', start: const Duration(days: 1)),
        },
      );
      await go(tester, app, Paths.shopLive(7));
      expect(tester.takeException(), isNull);
      final ar = language == 'ar';
      expect(find.text(ar ? 'يبدأ بعد' : 'Başlamasına kalan'), findsOneWidget);
      expect(
        Directionality.of(tester.element(key('live-body'))),
        ar ? TextDirection.rtl : TextDirection.ltr,
      );
      // The time left reads the same way in every language.
      expect(
        tester.widget<Row>(key('live-countdown')).textDirection,
        TextDirection.ltr,
      );
      await tester.tap(key('live-remind'));
      await TestApp.settle(tester, 10);
      expect(find.text(ar ? 'سنذكّرك' : 'Size hatırlatacağız'), findsOneWidget);
      // Live: "Live now" in its language, the brand name as it is.
      app.api.storeLive[7] = liveJson();
      await poll(tester);
      expect(find.text(ar ? 'مباشر الآن' : 'Şimdi canlı'), findsNWidgets(2));
      expect(
        find.text(ar ? 'فتح في YouTube' : 'YouTube üzerinde aç'),
        findsOneWidget,
      );
      // Cancelled, in its language.
      app.api.storeLive[7] = liveJson(status: 'cancelled');
      await poll(tester);
      expect(
        find.text(ar ? 'أُلغي هذا البث' : 'Bu canlı yayın iptal edildi'),
        findsOneWidget,
      );
      expect(tester.takeException(), isNull);
    });
  }

  testWidgets('the Studio element: live now, opening the live', (tester) async {
    final app = await open(
      tester,
      lives: {
        'lives': [
          summaryJson(),
          summaryJson(
            id: 8,
            status: 'scheduled',
            start: const Duration(days: 1),
          ),
        ],
      },
      live: {7: liveJson()},
      element: {'id': 'l', 'type': 'live_shopping'},
    );
    expect(tester.takeException(), isNull);
    final banner = key('studio-live-7');
    expect(banner, findsOneWidget);
    expect(
      find.descendant(of: banner, matching: find.text('Live now')),
      findsOneWidget,
    );
    expect(
      find.descendant(
        of: banner,
        matching: find.text('Spring collection live'),
      ),
      findsOneWidget,
    );
    expect(
      find.descendant(of: banner, matching: find.text('Watch')),
      findsOneWidget,
    );
    await tester.tap(banner);
    await TestApp.settle(tester, 20);
    expect(find.byType(LiveScreen), findsOneWidget);
    expect(players(app), hasLength(1));
  });

  testWidgets('the Studio element: the next live, with its own title', (
    tester,
  ) async {
    await open(
      tester,
      lives: {
        'lives': [
          summaryJson(
            id: 8,
            status: 'scheduled',
            start: const Duration(days: 1),
          ),
          summaryJson(id: 1, status: 'ended', start: const Duration(days: -3)),
        ],
      },
      element: {'id': 'l', 'type': 'live_shopping', 'text': 'Watch us live'},
    );
    final banner = key('studio-live-8');
    expect(banner, findsOneWidget);
    expect(
      find.descendant(of: banner, matching: find.textContaining('Next live:')),
      findsOneWidget,
    );
    expect(find.text('Watch us live'), findsOneWidget);
    expect(find.text('Details'), findsOneWidget);
    expect(find.text('Live now'), findsNothing);
  });

  testWidgets('the Studio element: a live whose time passed starts soon', (
    tester,
  ) async {
    await open(
      tester,
      lives: {
        'lives': [
          summaryJson(
            id: 8,
            status: 'scheduled',
            start: const Duration(minutes: -4),
          ),
        ],
      },
      element: {'id': 'l', 'type': 'live_shopping'},
    );
    final banner = key('studio-live-8');
    expect(banner, findsOneWidget);
    expect(
      find.descendant(of: banner, matching: find.text('Starting soon')),
      findsOneWidget,
    );
    expect(find.textContaining('Next live:'), findsNothing);
    expect(find.text('Live now'), findsNothing);
  });

  testWidgets('the Studio element is hidden with only ended or cancelled '
      'lives, and without lives (an older server)', (tester) async {
    await open(
      tester,
      lives: {
        'lives': [
          summaryJson(id: 1, status: 'ended', start: const Duration(days: -3)),
          summaryJson(
            id: 2,
            status: 'cancelled',
            start: const Duration(days: 1),
          ),
        ],
      },
      element: {'id': 'l', 'type': 'live_shopping'},
    );
    expect(find.text('Welcome'), findsOneWidget);
    expect(key('studio-live-1'), findsNothing);
    expect(key('studio-live-2'), findsNothing);
    expect(find.text('Live now'), findsNothing);
  });

  testWidgets('the Studio element is hidden without lives (an older '
      'server)', (tester) async {
    final app = await open(
      tester,
      element: {'id': 'l', 'type': 'live_shopping'},
    );
    expect(app.api.calls, contains('getStoreLives'));
    expect(find.text('Welcome'), findsOneWidget);
    expect(find.text('Live now'), findsNothing);
    expect(tester.takeException(), isNull);
  });
}
