import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:yallapp/modules/shared/pages/looks/look_face.dart';
import 'package:yallapp/modules/shared/pages/looks/look_piece.dart';
import 'package:yallapp/modules/shared/pages/looks/look_scene.dart';
import 'package:yallapp/modules/shared/pages/looks/bayt/bayt_scenes.dart';

/// 311 The look Bayt: every scene stands at every width, both ways, with
/// little to show and with much, and what is tapped calls back.
void main() {
  const scenes = ['hero', 'shop', 'cart', 'product', 'products', 'categories'];

  Future<void> show(
    WidgetTester tester,
    String scene, {
    double width = 390,
    TextDirection way = TextDirection.rtl,
    double text = 1,
    int dyes = 1,
    bool sizes = false,
    int items = 1,
    bool dark = false,
    String? title = 'A long name of a page',
    double? height,
    void Function(String)? said,
  }) async {
    tester.view
      ..physicalSize = Size(width, 844)
      ..devicePixelRatio = 1;
    addTearDown(tester.view.reset);
    var dye = 0;
    await tester.pumpWidget(
      MaterialApp(
        home: MediaQuery(
          data: MediaQueryData(
            size: Size(width, 844),
            textScaler: TextScaler.linear(text),
          ),
          child: Directionality(
            textDirection: way,
            child: Material(
              child: SingleChildScrollView(
                child: StatefulBuilder(
                  builder: (context, set) => baytScenes[scene]!(
                    LookSceneArgs(
                      scene: scene,
                      page: dark ? Colors.black : Colors.white,
                      dark: dark,
                      face: const LookFace('Roboto'),
                      textFace: const LookFace('Roboto'),
                      title: title,
                      height: height,
                      topInset: 90,
                      piece: LookPiece(
                        id: 1,
                        name: 'A piece with quite a long name indeed',
                        price: '12,890.00 EGP',
                        dyes: [
                          for (var i = 0; i < dyes; i++)
                            LookDye(
                              key: 'd$i',
                              name: 'Dye $i',
                              color: Color(0xFF203040 + i * 0x181008),
                              inStock: i != 2,
                            ),
                        ],
                        sizes: [
                          if (sizes)
                            for (final s in ['S', 'M', 'L', 'XL', '2XL', '3XL'])
                              LookSize(key: s, name: s, inStock: s != 'L'),
                        ],
                      ),
                      dye: dye,
                      onDye: (i) {
                        said?.call('dye $i');
                        set(() => dye = i);
                      },
                      onSize: (s) => said?.call('size $s'),
                      onBuy: () => said?.call('buy'),
                      buyLabel: 'Add it to the bag',
                      onOpen: () => said?.call('open'),
                      items: [
                        for (var i = 0; i < items; i++)
                          LookItem(
                            id: i,
                            name: 'An item with quite a long name $i',
                            price: '1,890.00 EGP',
                            wasPrice: i.isEven ? '2,890.00 EGP' : null,
                          ),
                      ],
                      onItem: (i) => said?.call('item $i'),
                    ),
                  ),
                ),
              ),
            ),
          ),
        ),
      ),
    );
    await tester.pump(const Duration(milliseconds: 50));
    await tester.pump(const Duration(seconds: 1));
    expect(tester.takeException(), isNull, reason: '$scene $width $way');
  }

  for (final scene in scenes) {
    testWidgets('$scene with little', (tester) async {
      for (final width in [320.0, 800.0]) {
        for (final way in TextDirection.values) {
          await show(tester, scene, width: width, way: way, text: 1.3);
        }
      }
    });
    testWidgets('$scene with much, by night, without a title', (tester) async {
      for (final width in [320.0, 430.0, 800.0]) {
        await show(
          tester,
          scene,
          width: width,
          text: 1.3,
          dyes: 8,
          sizes: true,
          items: 30,
          dark: true,
        );
        await show(
          tester,
          scene,
          width: width,
          dyes: 5,
          sizes: true,
          items: 5,
          title: null,
        );
        await show(
          tester,
          scene,
          width: width,
          dyes: 8,
          sizes: true,
          items: 5,
          height: 700,
        );
      }
    });
  }

  testWidgets('what is tapped calls back', (tester) async {
    final heard = <String>[];
    Future<void> tap(String key) async {
      final found = find.byKey(ValueKey(key));
      await tester.ensureVisible(found);
      await tester.pump();
      await tester.tap(found);
      await tester.pump(const Duration(seconds: 2));
      await tester.pump(const Duration(seconds: 2));
    }

    await show(tester, 'hero', dyes: 4, sizes: true, said: heard.add);
    await tap('look-dye-d3');
    await tap('look-size-M');
    await tap('look-buy');
    await show(tester, 'product', dyes: 4, said: heard.add);
    await tap('look-dye-d1');
    await show(tester, 'products', items: 3, said: heard.add);
    await tap('look-item-0');
    await show(tester, 'categories', items: 2, said: heard.add);
    await tap('look-item-1');
    expect(heard, ['dye 3', 'size M', 'buy', 'dye 1', 'item 0', 'item 1']);
  });
}
