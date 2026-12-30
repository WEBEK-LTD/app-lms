import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:yallapp/modules/shared/pages/looks/look_face.dart';
import 'package:yallapp/modules/shared/pages/looks/look_piece.dart';
import 'package:yallapp/modules/shared/pages/looks/look_scene.dart';

/// 311 The look tarzi: every scene stands on narrow and wide screens, from
/// both sides, with large letters and with little to show; and what is
/// chosen on it is told to the page.
const _look = 'tarzi';
const _scenes = ['hero', 'shop', 'cart', 'product', 'products', 'categories'];

/// Whether the shop wrote the weight each size is for.
var weights = true;

void main() {
  final told = <String>[];

  Future<void> show(
    WidgetTester tester,
    String scene, {
    double width = 390,
    TextDirection side = TextDirection.rtl,
    double letters = 1,
    int colours = 3,
    int sizes = 4,
    int items = 3,
    String? title = 'Two words',
    bool still = false,
    bool dark = false,
  }) async {
    tester.view
      ..physicalSize = Size(width, 900)
      ..devicePixelRatio = 1;
    addTearDown(tester.view.reset);
    told.clear();
    var dye = 0;
    String? size;
    await tester.pumpWidget(
      MaterialApp(
        home: MediaQuery(
          data: MediaQueryData(
            size: Size(width, 900),
            textScaler: TextScaler.linear(letters),
            disableAnimations: still,
          ),
          child: Directionality(
            textDirection: side,
            child: Material(
              child: StatefulBuilder(
                builder: (context, set) => SingleChildScrollView(
                  child: lookScenes['$_look/$scene']!(
                    LookSceneArgs(
                      scene: scene,
                      page: const Color(0xFF101010),
                      dark: dark,
                      face: const LookFace('Outfit'),
                      textFace: const LookFace('Outfit'),
                      title: title,
                      topInset: 90,
                      piece: LookPiece(
                        id: 1,
                        name: 'A piece with quite a long name to carry',
                        price: '1,890 EGP',
                        wasPrice: '2,150 EGP',
                        dyes: [
                          for (var i = 0; i < colours; i++)
                            LookDye(
                              key: 'c$i',
                              name: 'Colour $i',
                              color: Color(0xFF203040 + i * 0x301808),
                            ),
                        ],
                        sizes: [
                          for (var i = 0; i < sizes; i++)
                            LookSize(
                              key: 's$i',
                              name: 'S$i',
                              inStock: i != 1,
                              kg: weights
                                  ? (
                                      40.0 + i * 20,
                                      60.0 + i * 20 + (i == 3 ? 60 : 0),
                                    )
                                  : null,
                            ),
                        ],
                      ),
                      dye: dye,
                      onDye: (i) => set(() {
                        dye = i;
                        told.add('dye $i');
                      }),
                      size: size,
                      onSize: (s) => set(() {
                        size = s;
                        told.add('size $s');
                      }),
                      onBuy: () => told.add('buy'),
                      buyLabel: 'Add to bag',
                      items: [
                        for (var i = 0; i < items; i++)
                          LookItem(
                            id: i,
                            name: i.isEven
                                ? 'Item $i'
                                : 'An item with quite a long name $i',
                            price: '890 EGP',
                            wasPrice: i == 0 ? '990 EGP' : null,
                          ),
                      ],
                      onItem: (id) => told.add('item $id'),
                    ),
                  ),
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }

  /// Lets what loads outside the test's clock arrive, then the motion end.
  Future<void> settle(WidgetTester tester) async {
    for (var i = 0; i < 3; i++) {
      await tester.runAsync(
        () => Future<void>.delayed(const Duration(milliseconds: 60)),
      );
      await tester.pump(const Duration(milliseconds: 16));
    }
    for (var i = 0; i < 150; i++) {
      await tester.pump(const Duration(milliseconds: 40));
    }
  }

  for (final scene in _scenes) {
    testWidgets('$scene stands with little to show', (tester) async {
      for (final width in [320.0, 800.0]) {
        for (final side in TextDirection.values) {
          await show(
            tester,
            scene,
            width: width,
            side: side,
            letters: 1.3,
            colours: 1,
            sizes: 0,
            items: 1,
            dark: side == TextDirection.ltr,
          );
          await settle(tester);
          expect(tester.takeException(), isNull, reason: '$width $side');
        }
      }
      await tester.pumpWidget(const SizedBox());
    });
  }

  testWidgets('and with much, with no title, and keeping still', (
    tester,
  ) async {
    for (final scene in _scenes) {
      await show(
        tester,
        scene,
        width: 320,
        letters: 1.3,
        colours: 8,
        sizes: 9,
        items: 30,
        title: null,
        still: true,
      );
      await settle(tester);
      expect(tester.takeException(), isNull, reason: scene);
      expect(tester.binding.hasScheduledFrame, isFalse, reason: scene);
    }
    await tester.pumpWidget(const SizedBox());
  });

  Future<void> press(WidgetTester tester, String key) async {
    final target = find.byKey(ValueKey(key));
    await tester.ensureVisible(target);
    await tester.pump();
    await tester.tap(target);
    await tester.pump(const Duration(milliseconds: 40));
  }

  testWidgets('what is chosen is told to the page', (tester) async {
    await show(tester, 'hero');
    await settle(tester);
    await press(tester, 'look-dye-c2');
    await press(tester, 'look-size-s2');
    // Sold out: nothing is chosen.
    await press(tester, 'look-size-s1');
    await press(tester, 'look-buy');
    expect(told, ['dye 2', 'size s2', 'buy']);
    await settle(tester);

    await show(tester, 'product');
    await settle(tester);
    await press(tester, 'look-dye-c1');
    expect(told, ['dye 1']);
    for (final scene in ['products', 'categories']) {
      await show(tester, scene);
      await settle(tester);
      await press(tester, 'look-item-0');
      expect(told, ['item 0'], reason: scene);
    }
    await tester.pumpWidget(const SizedBox());
  });

  testWidgets('the tapes point at one of the sizes, never a sold out one', (
    tester,
  ) async {
    await show(tester, 'hero', side: TextDirection.ltr);
    await settle(tester);
    final weight = find.byKey(const ValueKey('look-tape-weight'));
    await tester.ensureVisible(weight);
    await tester.pump();
    // To the lightest, then to the heaviest.
    await tester.drag(weight, const Offset(700, 0));
    await settle(tester);
    expect(told, ['size s0']);
    await tester.drag(weight, const Offset(-1600, 0));
    await settle(tester);
    expect(told.last, 'size s3');
    expect(told, isNot(contains('size s1')));
    expect(tester.binding.hasScheduledFrame, isFalse);
    await tester.pumpWidget(const SizedBox());
  });

  testWidgets('without the weights of its sizes there are no tapes', (
    tester,
  ) async {
    weights = false;
    addTearDown(() => weights = true);
    await show(tester, 'hero', side: TextDirection.ltr);
    await settle(tester);
    expect(find.byKey(const ValueKey('look-tape-weight')), findsNothing);
    expect(find.byKey(const ValueKey('look-tape-height')), findsNothing);
    expect(find.byKey(const ValueKey('look-size-s0')), findsOneWidget);
    await tester.pumpWidget(const SizedBox());
  });
}
