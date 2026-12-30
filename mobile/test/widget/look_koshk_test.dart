import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:yallapp/modules/shared/pages/looks/koshk/koshk_hero.dart';
import 'package:yallapp/modules/shared/pages/looks/look_face.dart';
import 'package:yallapp/modules/shared/pages/looks/look_piece.dart';
import 'package:yallapp/modules/shared/pages/looks/look_scene.dart';

const _scenes = ['hero', 'shop', 'cart', 'product', 'products', 'categories'];

LookPiece _piece({required int dyes, bool sizes = true}) => LookPiece(
  id: 1,
  name: 'بولو مضلّع بياقة وكم قصير واسمه طويل',
  price: '1,890 ج.م',
  wasPrice: '2,100 ج.م',
  dyes: [
    for (var i = 0; i < dyes; i++)
      LookDye(
        key: 'd$i',
        name: 'لون $i',
        color: [
          const Color(0xFF1C2747),
          const Color(0xFFF2F0EC),
          const Color(0xFF5B1622),
          const Color(0xFFA9743A),
        ][i % 4],
      ),
  ],
  sizes: [
    if (sizes)
      for (final s in ['S', 'M', 'L', 'XL', '2XL', '3XL'])
        LookSize(key: s, name: s, inStock: s != '2XL'),
  ],
);

/// 311 The look's scenes hold at every size, in both directions, with as
/// little as a shop may have; and what is tapped is told.
void main() {
  testWidgets('the sticker reads the currency its own way round', (
    tester,
  ) async {
    for (final (price, unit, way) in [
      ('E£890', 'E£', TextDirection.ltr),
      ('890 ر.س', 'ر.س', TextDirection.rtl),
    ]) {
      await tester.pumpWidget(
        Directionality(
          textDirection: TextDirection.rtl,
          child: PriceSticker(
            price: price,
            size: 90,
            face: const LookFace('Lalezar'),
            small: const LookFace('Zain'),
            color: const Color(0xFFFFC400),
          ),
        ),
      );
      expect(find.text('890'), findsOneWidget);
      expect(tester.widget<Text>(find.text(unit)).textDirection, way);
    }
  });

  Future<void> show(
    WidgetTester tester,
    String scene, {
    required Size size,
    TextDirection direction = TextDirection.rtl,
    double text = 1.3,
    bool dark = false,
    bool calm = false,
    String? title = 'عنوان الصفحة',
    LookPiece? piece,
    int items = 7,
    int dye = 0,
    ValueChanged<int>? onDye,
    ValueChanged<String>? onSize,
    VoidCallback? onBuy,
    ValueChanged<int>? onItem,
  }) async {
    tester.view
      ..physicalSize = size
      ..devicePixelRatio = 1;
    addTearDown(tester.view.reset);
    await tester.pumpWidget(
      MaterialApp(
        home: MediaQuery(
          data: MediaQueryData(
            size: size,
            textScaler: TextScaler.linear(text),
            disableAnimations: calm,
          ),
          child: Directionality(
            textDirection: direction,
            child: Material(
              child: ListView(
                padding: EdgeInsets.zero,
                children: [
                  lookScenes['koshk/$scene']!(
                    LookSceneArgs(
                      scene: scene,
                      page: dark ? Colors.black : Colors.white,
                      dark: dark,
                      face: const LookFace('Test'),
                      textFace: const LookFace('Test'),
                      title: title,
                      topInset: 90,
                      piece: piece,
                      dye: dye,
                      onDye: onDye,
                      onSize: onSize,
                      onBuy: onBuy,
                      buyLabel: 'أضف إلى الحقيبة',
                      items: [
                        for (var i = 0; i < items; i++)
                          LookItem(
                            id: i + 10,
                            name: 'قسم اسمه طويل جدا رقم $i',
                            price: '1,250 ج.م',
                            wasPrice: i.isEven ? '1,400 ج.م' : null,
                          ),
                      ],
                      onItem: onItem,
                    ),
                  ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
    for (var i = 0; i < 8; i++) {
      await tester.pump(const Duration(milliseconds: 60));
    }
  }

  for (final scene in _scenes) {
    testWidgets('$scene draws at every width, in both directions', (
      tester,
    ) async {
      for (final size in const [
        Size(320, 568),
        Size(390, 844),
        Size(800, 1200),
      ]) {
        for (final direction in TextDirection.values) {
          for (final calm in [true, false]) {
            await show(
              tester,
              scene,
              size: size,
              direction: direction,
              calm: calm,
              piece: _piece(dyes: 1, sizes: false),
            );
            await show(
              tester,
              scene,
              size: size,
              direction: direction,
              dark: true,
              calm: calm,
              title: null,
              piece: _piece(dyes: 8),
              items: 1,
            );
            expect(tester.takeException(), isNull);
          }
        }
      }
      await show(
        tester,
        scene,
        size: const Size(390, 844),
        piece: null,
        items: 0,
      );
      expect(tester.takeException(), isNull);
      await tester.pumpWidget(const SizedBox());
    });
  }

  testWidgets('open, the first screen tells colour, size and buy', (
    tester,
  ) async {
    int? dye;
    String? size;
    var bought = 0;
    // With animations off there is no wrap.
    await show(
      tester,
      'hero',
      size: const Size(390, 844),
      calm: true,
      piece: _piece(dyes: 5),
      onDye: (i) => dye = i,
      onSize: (s) => size = s,
      onBuy: () => bought++,
    );
    await tester.tap(find.byKey(const ValueKey('look-dye-d3')));
    expect(dye, 3);
    await tester.tap(find.byKey(const ValueKey('look-size-2XL')));
    expect(size, isNull);
    await tester.tap(find.byKey(const ValueKey('look-size-L')));
    expect(size, 'L');
    await tester.tap(find.byKey(const ValueKey('look-buy')));
    expect(bought, 1);
  });

  testWidgets(
    'sealed, nothing under the film can be bought; the sticker opens it',
    (tester) async {
      await show(
        tester,
        'hero',
        size: const Size(390, 844),
        piece: _piece(dyes: 5),
        onBuy: () {},
      );
      expect(find.byKey(const ValueKey('look-buy')), findsNothing);
      await tester.tap(find.byKey(const ValueKey('look-seal')));
      for (var i = 0; i < 60; i++) {
        await tester.pump(const Duration(milliseconds: 50));
      }
      expect(find.byKey(const ValueKey('look-buy')), findsOneWidget);
    },
  );

  testWidgets('the other scenes tell what is tapped', (tester) async {
    int? dye, item;
    for (final scene in ['shop', 'product']) {
      dye = null;
      await show(
        tester,
        scene,
        size: const Size(390, 844),
        piece: _piece(dyes: 5),
        onDye: (i) => dye = i,
      );
      await tester.tap(find.byKey(const ValueKey('look-dye-d2')));
      expect(dye, 2, reason: scene);
    }
    for (final scene in ['products', 'categories']) {
      item = null;
      await show(
        tester,
        scene,
        size: const Size(390, 844),
        piece: _piece(dyes: 5),
        onItem: (i) => item = i,
      );
      await tester.tap(find.byKey(const ValueKey('look-item-11')));
      expect(item, 11, reason: scene);
    }
    await tester.pumpWidget(const SizedBox());
  });
}
