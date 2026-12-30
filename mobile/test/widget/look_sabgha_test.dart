import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:yallapp/modules/shared/pages/looks/look_face.dart';
import 'package:yallapp/modules/shared/pages/looks/look_piece.dart';
import 'package:yallapp/modules/shared/pages/looks/look_scene.dart';
import 'package:yallapp/modules/shared/pages/looks/look_word.dart';

/// 311 The look Sabgha: every scene in both directions, narrow and wide,
/// with little to show; what is chosen calls back; the word's join.
void main() {
  test('a word whose letters hang under the line stands higher', () {
    double lift(String word) =>
        LookWord.fit(word, const TextStyle(), width: 360, maxSize: 100).lift;
    expect(lift('Burgundy'), greaterThan(0));
    expect(lift('Yeşil'), greaterThan(0));
    expect(lift('أحمر'), greaterThan(0));
    expect(lift('Black'), 0);
    expect(lift('نبيتي'), 0);
  });

  final told = <String>[];

  Future<void> show(
    WidgetTester tester,
    String scene, {
    TextDirection side = TextDirection.rtl,
    double width = 320,
    int colours = 3,
    int sizes = 4,
    String? title = 'تسوّق',
    bool still = false,
  }) async {
    tester.view
      ..physicalSize = Size(width, 900)
      ..devicePixelRatio = 1;
    addTearDown(tester.view.reset);
    told.clear();
    var dye = 0;
    await tester.pumpWidget(
      MaterialApp(
        home: MediaQuery(
          data: MediaQueryData(
            size: Size(width, 900),
            textScaler: const TextScaler.linear(1.3),
            disableAnimations: still,
          ),
          child: Directionality(
            textDirection: side,
            child: Material(
              child: StatefulBuilder(
                builder: (context, set) => SingleChildScrollView(
                  child: lookScenes['sabgha/$scene']!(
                    LookSceneArgs(
                      scene: scene,
                      page: const Color(0xFFF4F1EC),
                      dark: false,
                      face: const LookFace('Outfit'),
                      textFace: const LookFace('Outfit'),
                      title: title,
                      topInset: 90,
                      piece: LookPiece(
                        id: 1,
                        name: 'A piece with quite a long name to carry',
                        price: '1,890 EGP',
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
                            LookSize(key: 's$i', name: 'S$i', inStock: i != 1),
                        ],
                      ),
                      dye: dye,
                      onDye: (i) => set(() {
                        dye = i;
                        told.add('dye $i');
                      }),
                      onSize: (s) => told.add('size $s'),
                      onBuy: () => told.add('buy'),
                      buyLabel: 'Add to cart',
                      onOpen: () => told.add('open'),
                      items: [
                        for (var i = 1; i < 4; i++)
                          LookItem(id: i, name: 'Item $i', price: '$i EGP'),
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
    for (var i = 0; i < 4; i++) {
      await tester.pump(const Duration(milliseconds: 120));
    }
  }

  for (final scene in const [
    'hero',
    'shop',
    'cart',
    'product',
    'products',
    'categories',
  ]) {
    for (final side in TextDirection.values) {
      for (final width in const [320.0, 800.0]) {
        testWidgets('$scene, ${side.name}, $width wide, little to show', (
          tester,
        ) async {
          await show(
            tester,
            scene,
            side: side,
            width: width,
            colours: 1,
            sizes: 0,
            title: null,
          );
          expect(tester.takeException(), isNull);
          await show(tester, scene, side: side, width: width, colours: 8);
          expect(tester.takeException(), isNull);
          await tester.pumpWidget(const SizedBox());
        });
      }
    }
  }

  testWidgets('a bead, a size in stock, the button and a piece call back', (
    tester,
  ) async {
    await show(tester, 'hero');
    await tester.tap(find.byKey(const ValueKey('dye-bead-c2')));
    await tester.pump(const Duration(milliseconds: 100));
    await tester.tap(find.byKey(const ValueKey('look-size-s0')));
    await tester.tap(find.byKey(const ValueKey('look-size-s1')));
    await tester.tap(find.byKey(const ValueKey('look-buy')));
    expect(told, ['dye 2', 'size s0', 'buy']);
    await show(tester, 'products');
    await tester.tap(find.byKey(const ValueKey('look-item-1')));
    expect(told, ['item 1']);
    await tester.pumpWidget(const SizedBox());
  });

  testWidgets('with less motion asked for, nothing moves by itself', (
    tester,
  ) async {
    await show(tester, 'hero', still: true);
    await tester.tap(find.byKey(const ValueKey('dye-bead-c1')));
    await tester.pump();
    await tester.pump(const Duration(seconds: 1));
    expect(told, ['dye 1']);
    expect(tester.binding.hasScheduledFrame, isFalse);
  });

  test('a word is drawn out only where its letters join', () {
    expect(LookWord.joint('نبيتي'), 4);
    expect(LookWord.joint('أسود'), -1 + 3);
    expect(LookWord.joint('دور'), -1);
    expect(LookWord.joint('Navy'), -1);
  });
}
