import 'dart:math' as math;

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:yallapp/core/api/api_exception.dart';
import 'package:yallapp/core/api/models/models.dart';
import 'package:yallapp/core/config/build_config_data.dart';
import 'package:yallapp/core/routing/app_router.dart';
import 'package:yallapp/core/routing/paths.dart';
import 'package:yallapp/modules/store/data/store_providers.dart';
import 'package:yallapp/modules/store/screens/cart_screen.dart';
import 'package:yallapp/modules/store/screens/wheel_screen.dart';
import 'package:yallapp/modules/store/widgets/wheel_widgets.dart';

import '../support/fake_api.dart';
import '../support/fixtures.dart';
import '../support/test_app.dart';

/// 289.15 The shop's spin wheel: reading the wheel and a spin, the turn that
/// stops on the slice the server chose, the wheel's screen (spin, the prize
/// and its code to copy or use in the cart, no prize, a guest, a customer
/// whose turn isn't due, a closed wheel, right to left) and the
/// `spin_wheel` Studio element. A shop without a wheel, and an older
/// server, answer not found: nothing shows.
void main() {
  Map<String, dynamic> prize(String kind, {int? percent, String? amount}) => {
    'kind': kind,
    'currency': 'TRY',
    'percent_off': percent,
    'amount_off': amount == null ? null : '50.00',
    'amount_off_formatted': amount,
    'min_order': amount == null ? null : '300.00',
    'min_order_formatted': amount == null ? null : '₺300',
  };

  final slices = [
    {'label': '10% off', 'prize': prize('percent', percent: 10)},
    {'label': 'No prize', 'prize': prize('none')},
    {'label': '₺50 off', 'prize': prize('amount', amount: '₺50')},
    {'label': '20% off', 'prize': prize('percent', percent: 20)},
  ];

  Map<String, dynamic> wheelJson({
    bool open = true,
    bool signedIn = true,
    bool canSpin = true,
    String? nextSpinAt,
    String frequency = 'day',
    Map<String, dynamic>? lastSpin,
  }) => {
    'open': open,
    'slices': open ? slices : [],
    'frequency': open ? frequency : null,
    'code_days': open ? 7 : null,
    'starts_at': null,
    'ends_at': null,
    'signed_in': signedIn,
    'can_spin': canSpin,
    'next_spin_at': nextSpinAt,
    'last_spin': lastSpin,
  };

  final expires = DateTime.now().add(const Duration(days: 7)).toUtc();
  Map<String, dynamic> spinJson(int index, {String? code}) => {
    'slice_index': index,
    'label': slices[index]['label'],
    'won': code != null,
    'prize': slices[index]['prize'],
    'code': code,
    'expires_at': code == null ? null : expires.toIso8601String(),
    'created_at': DateTime.now().toUtc().toIso8601String(),
    'next_spin_at': DateTime.now()
        .add(const Duration(days: 1))
        .toUtc()
        .toIso8601String(),
  };

  Map<String, dynamic> page(List<Map<String, dynamic>> children) => {
    ...appPageJson(blocks: []),
    'studio': {
      'body': {'id': 'root', 'type': 'column', 'children': children},
    },
  };

  Future<TestApp> open(
    WidgetTester tester, {
    Map<String, dynamic>? wheel,
    List<Map<String, dynamic>> spins = const [],
    Map<String, dynamic>? element,
    bool signedIn = true,
    String language = 'en',
  }) async {
    tester.view
      ..devicePixelRatio = 3
      ..physicalSize = const Size(390, 1600) * 3;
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
          ..storeWheel = wheel
          ..wheelSpins.addAll(spins);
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
    );
    await app.pump(tester);
    await TestApp.settle(tester, 20);
    return app;
  }

  Future<void> go(WidgetTester tester, TestApp app, String path) async {
    app.container.read(appRouterProvider).go(path);
    await TestApp.settle(tester, 20);
  }

  /// Taps Spin and lets the wheel turn to its stop.
  Future<void> spin(WidgetTester tester) async {
    await tester.tap(find.byKey(const ValueKey('wheel-spin')));
    await tester.pump();
    await tester.pump(const Duration(milliseconds: 100));
    // Turning: no prize yet.
    expect(find.byKey(const ValueKey('wheel-prize')), findsNothing);
    await tester.pump(WheelScreen.spinTime);
    await TestApp.settle(tester, 10);
  }

  double turnOf(WidgetTester tester) {
    final paint = tester.widget<CustomPaint>(
      find.byKey(const ValueKey('wheel')),
    );
    return (paint.painter! as WheelPainter).turn!.value;
  }

  group('reading', () {
    test('the wheel, its slices and the customer\'s turn', () {
      final wheel = StoreWheel.fromJson(
        wheelJson(canSpin: false, nextSpinAt: '2026-12-21T09:00:00.000Z'),
      );
      expect(wheel.open, isTrue);
      expect(wheel.slices.map((s) => s.label), [
        '10% off',
        'No prize',
        '₺50 off',
        '20% off',
      ]);
      expect(wheel.slices[0].prize.kind, WheelPrizeKind.percent);
      expect(wheel.slices[0].prize.percentOff, 10);
      expect(wheel.slices[1].prize.isPrize, isFalse);
      expect(wheel.slices[2].prize.amountOff, '₺50');
      expect(wheel.slices[2].prize.minOrder, '₺300');
      expect(wheel.frequency, WheelFrequency.day);
      expect(wheel.codeDays, 7);
      expect(wheel.canSpin, isFalse);
      expect(wheel.nextSpinAt, DateTime.utc(2026, 12, 21, 9));
      // Closed, and a "wheel" of one slice: nothing to turn.
      expect(StoreWheel.fromJson(wheelJson(open: false)).open, isFalse);
      expect(
        StoreWheel.fromJson({
          ...wheelJson(),
          'slices': [slices.first],
        }).open,
        isFalse,
      );
      // An unknown prize reads as no prize.
      expect(
        WheelPrize.fromJson({'kind': 'mystery'}).kind,
        WheelPrizeKind.none,
      );
    });

    test('a spin, with and without a code, in the customer\'s currency', () {
      final won = WheelSpin.fromJson({
        ...spinJson(2, code: 'WIN-7KQ3MZP2HD'),
        'prize': {
          ...prize('amount', amount: '₺50'),
          'display': {
            'currency': 'USD',
            'rate': 0.03,
            'amount_off_formatted': r'$1.50',
          },
        },
      });
      expect(won.won, isTrue);
      expect(won.sliceIndex, 2);
      expect(won.code, 'WIN-7KQ3MZP2HD');
      expect(won.prize.amountOff, contains(r'$1.50'));
      expect(won.expired(DateTime.now()), isFalse);
      expect(won.nextSpinAt, isNotNull);
      final none = WheelSpin.fromJson(spinJson(1));
      expect(none.won, isFalse);
      expect(none.prize.isPrize, isFalse);
      expect(WheelSpin.tryParse(null), isNull);
    });

    test('the Studio element', () {
      final node = StudioNode.tryParse({
        'id': 'w',
        'type': 'spin_wheel',
        'text': 'Try your luck',
      })!;
      expect(node.type, StudioNodeType.spinWheel);
      expect(node.text, 'Try your luck');
    });

    test('the turn stops each slice under the pointer, after whole turns', () {
      final random = math.Random(28915);
      for (var count = 4; count <= 8; count++) {
        for (var index = 0; index < count; index++) {
          final from = random.nextDouble() * 2 * math.pi;
          final offset = (random.nextDouble() - 0.5) * 0.6;
          final to = WheelScreen.stopAt(
            index,
            count,
            from: from,
            offset: offset,
          );
          expect(WheelScreen.sliceAt(to, count), index, reason: '$count');
          expect(
            to - from,
            greaterThanOrEqualTo(WheelScreen.turns * 2 * math.pi),
          );
          expect(to - from, lessThan((WheelScreen.turns + 1) * 2 * math.pi));
        }
      }
      // Still, the first slice's edge is at the top.
      expect(WheelScreen.sliceAt(0, 4), 0);
    });
  });

  testWidgets('a spin: the wheel eases to the server\'s slice, then the '
      'prize and its code, copied and used in the cart', (tester) async {
    String? copied;
    tester.binding.defaultBinaryMessenger.setMockMethodCallHandler(
      SystemChannels.platform,
      (call) async {
        if (call.method == 'Clipboard.setData') {
          copied = (call.arguments as Map)['text'] as String?;
        }
        return null;
      },
    );
    addTearDown(
      () => tester.binding.defaultBinaryMessenger.setMockMethodCallHandler(
        SystemChannels.platform,
        null,
      ),
    );
    final app = await open(
      tester,
      wheel: wheelJson(),
      spins: [spinJson(2, code: 'WIN-7KQ3MZP2HD')],
    );
    await go(tester, app, Paths.wheel);
    expect(tester.takeException(), isNull);
    expect(find.text('Spin the wheel'), findsWidgets);
    expect(
      find.text(
        'One spin a day. Every prize is a discount code for one order.',
      ),
      findsOneWidget,
    );
    expect(turnOf(tester), 0);
    // After the spin, the server says the turn isn't due.
    app.api.storeWheel = wheelJson(
      canSpin: false,
      nextSpinAt: DateTime.now()
          .add(const Duration(days: 1))
          .toUtc()
          .toIso8601String(),
      lastSpin: spinJson(2, code: 'WIN-7KQ3MZP2HD'),
    );
    await spin(tester);
    expect(tester.takeException(), isNull);
    expect(app.api.count('spinStoreWheel'), 1);
    // Stopped on the slice the server chose, after whole turns.
    expect(WheelScreen.sliceAt(turnOf(tester), 4), 2);
    expect(turnOf(tester), greaterThan(WheelScreen.turns * 2 * math.pi));
    expect(find.text('You won: ₺50 off'), findsOneWidget);
    expect(find.text('₺50 off your order'), findsOneWidget);
    expect(find.text('On orders of ₺300 or more'), findsOneWidget);
    expect(find.text('WIN-7KQ3MZP2HD'), findsOneWidget);
    expect(find.byKey(const ValueKey('wheel-next')), findsOneWidget);
    expect(find.byKey(const ValueKey('wheel-spin')), findsNothing);
    await tester.tap(find.byKey(const ValueKey('wheel-copy')));
    await TestApp.settle(tester, 4);
    expect(copied, 'WIN-7KQ3MZP2HD');
    expect(find.text('Code copied'), findsOneWidget);
    await TestApp.settle(tester, 80);
    await tester.ensureVisible(find.byKey(const ValueKey('wheel-use')));
    await tester.tap(find.byKey(const ValueKey('wheel-use')));
    await TestApp.settle(tester, 20);
    expect(app.container.read(cartCouponProvider), 'WIN-7KQ3MZP2HD');
    expect(find.byType(CartScreen), findsOneWidget);
  });

  testWidgets('no prize this time', (tester) async {
    final app = await open(tester, wheel: wheelJson(), spins: [spinJson(1)]);
    await go(tester, app, Paths.wheel);
    await spin(tester);
    expect(WheelScreen.sliceAt(turnOf(tester), 4), 1);
    expect(find.byKey(const ValueKey('wheel-no-prize')), findsOneWidget);
    expect(find.text('No prize this time'), findsOneWidget);
    expect(find.byKey(const ValueKey('wheel-code')), findsNothing);
  });

  testWidgets('a refused spin says why and doesn\'t turn the wheel', (
    tester,
  ) async {
    final app = await open(tester, wheel: wheelJson());
    app.api.failures['spinStoreWheel'] = const ApiException(
      code: 'already_spun',
      message: "You've already spun the wheel. You can spin again later.",
      statusCode: 409,
    );
    await go(tester, app, Paths.wheel);
    await tester.tap(find.byKey(const ValueKey('wheel-spin')));
    await TestApp.settle(tester, 4);
    expect(
      find.text("You've already spun the wheel. You can spin again later."),
      findsOneWidget,
    );
    expect(turnOf(tester), 0);
    expect(find.byKey(const ValueKey('wheel-prize')), findsNothing);
    // The wheel asked again.
    expect(app.api.count('getStoreWheel'), greaterThanOrEqualTo(2));
  });

  testWidgets('a guest signs in to spin', (tester) async {
    final app = await open(
      tester,
      wheel: wheelJson(signedIn: false, canSpin: false),
      signedIn: false,
    );
    await go(tester, app, Paths.wheel);
    expect(find.byKey(const ValueKey('wheel-sign-in')), findsOneWidget);
    expect(find.text('Sign in to spin'), findsOneWidget);
    expect(find.byKey(const ValueKey('wheel-spin')), findsNothing);
  });

  testWidgets('a customer whose turn isn\'t due sees when, and their code', (
    tester,
  ) async {
    final app = await open(
      tester,
      wheel: wheelJson(
        canSpin: false,
        frequency: 'once',
        lastSpin: spinJson(0, code: 'WIN-ABCDEFGHJK'),
      ),
    );
    await go(tester, app, Paths.wheel);
    expect(find.text("You've had your spin."), findsOneWidget);
    expect(find.text('Your latest prize'), findsOneWidget);
    expect(find.text('WIN-ABCDEFGHJK'), findsOneWidget);
    expect(find.byKey(const ValueKey('wheel-spin')), findsNothing);
  });

  testWidgets('a closed wheel', (tester) async {
    final app = await open(tester, wheel: wheelJson(open: false));
    await go(tester, app, Paths.wheel);
    expect(find.byKey(const ValueKey('wheel-closed')), findsOneWidget);
    expect(find.text('The wheel is resting'), findsOneWidget);
    expect(find.byKey(const ValueKey('wheel')), findsNothing);
  });

  testWidgets('a shop without a wheel (an older server)', (tester) async {
    final app = await open(tester);
    await go(tester, app, Paths.wheel);
    expect(tester.takeException(), isNull);
    expect(find.byKey(const ValueKey('wheel-closed')), findsOneWidget);
  });

  for (final language in ['ar', 'tr']) {
    testWidgets('in $language: its words (right to left in Arabic)', (
      tester,
    ) async {
      final app = await open(
        tester,
        wheel: wheelJson(),
        spins: [spinJson(0, code: 'WIN-7KQ3MZP2HD')],
        language: language,
      );
      await go(tester, app, Paths.wheel);
      expect(tester.takeException(), isNull);
      final title = language == 'ar' ? 'أدر العجلة' : 'Çarkı çevirin';
      expect(find.text(title), findsWidgets);
      expect(
        Directionality.of(tester.element(find.byKey(const ValueKey('wheel')))),
        language == 'ar' ? TextDirection.rtl : TextDirection.ltr,
      );
      await spin(tester);
      expect(tester.takeException(), isNull);
      expect(WheelScreen.sliceAt(turnOf(tester), 4), 0);
      expect(
        find.text(language == 'ar' ? 'ربحت: 10% off' : 'Kazandınız: 10% off'),
        findsOneWidget,
      );
      // The code reads left to right in every language.
      final code = tester.widget<SelectableText>(
        find.byKey(const ValueKey('wheel-code')),
      );
      expect(code.textDirection, TextDirection.ltr);
    });
  }

  testWidgets('the Studio element opens the wheel', (tester) async {
    await open(
      tester,
      wheel: wheelJson(),
      element: {'id': 'w', 'type': 'spin_wheel', 'text': 'Try your luck'},
    );
    expect(tester.takeException(), isNull);
    expect(find.byKey(const ValueKey('studio-spin-wheel')), findsOneWidget);
    expect(find.text('Try your luck'), findsOneWidget);
    expect(find.text('Win a discount code for your next order.'), findsOne);
    await tester.tap(find.byKey(const ValueKey('studio-spin-wheel')));
    await TestApp.settle(tester, 20);
    expect(find.byKey(const ValueKey('wheel')), findsOneWidget);
    expect(find.byType(WheelScreen), findsOneWidget);
  });

  testWidgets('the Studio element is hidden while the wheel is closed', (
    tester,
  ) async {
    await open(
      tester,
      wheel: wheelJson(open: false),
      element: {'id': 'w', 'type': 'spin_wheel'},
    );
    expect(find.text('Welcome'), findsOneWidget);
    expect(find.byKey(const ValueKey('studio-spin-wheel')), findsNothing);
  });

  testWidgets('the Studio element is hidden without a wheel (an older '
      'server)', (tester) async {
    final app = await open(tester, element: {'id': 'w', 'type': 'spin_wheel'});
    expect(app.api.calls, contains('getStoreWheel'));
    expect(find.text('Welcome'), findsOneWidget);
    expect(find.byKey(const ValueKey('studio-spin-wheel')), findsNothing);
  });
}
