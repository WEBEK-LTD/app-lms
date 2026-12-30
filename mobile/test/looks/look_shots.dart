/// 311 Draws a look's scenes with the app's own engine, to look at:
///
/// ```
/// OUT=<folder> PHOTOS=<png folder> LOOK=sabgha SCENES=hero,shop \
///   flutter test test/looks/look_shots.dart
/// ```
///
/// FACES: `Family=file.ttf,…`; FACE and TEXT: the look's two families;
/// TAPS: `<key>@<ms>,…`: taps the widget with that key, then a picture that
/// many milliseconds later. Not a test: `flutter test` doesn't run it.
library;

import 'dart:io';
import 'dart:ui' as ui;

import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:yallapp/modules/shared/pages/looks/dye_bath.dart';
import 'package:yallapp/modules/shared/pages/looks/look_face.dart';
import 'package:yallapp/modules/shared/pages/looks/look_piece.dart';
import 'package:yallapp/modules/shared/pages/looks/look_scene.dart';

import '../screenshots/support/shot.dart' show loadAppFonts;

String env(String key, [String or = '']) => Platform.environment[key] ?? or;

const _dyes = {
  'white': ('أبيض', 0xFFF2F0EC),
  'camel': ('جملي', 0xFFA9743A),
  'navy': ('كحلي', 0xFF1C2747),
  'black': ('أسود', 0xFF17171A),
  'sand': ('رملي', 0xFFC4A986),
  'burgundy': ('نبيتي', 0xFF5B1622),
  'forest': ('أخضر غابة', 0xFF1C4032),
  'espresso': ('إسبريسو', 0xFF3B281E),
};

void main() {
  final out = env('OUT'), photos = env('PHOTOS'), look = env('LOOK');
  final page = Color(int.parse(env('PAGE', 'FFF4F1EC'), radix: 16));
  testWidgets('$look scenes', (tester) async {
    tester.view
      ..physicalSize = const Size(780, 1688)
      ..devicePixelRatio = 2;
    addTearDown(tester.view.reset);
    LookShaders.photo = (u) => FileImage(File(u));
    await tester.runAsync(() async {
      await loadAppFonts();
      for (final f in env('FACES').split(',').where((f) => f.contains('='))) {
        final [family, file] = f.split('=');
        final bytes = File(file).readAsBytesSync();
        await (FontLoader(
          family,
        )..addFont(Future.value(ByteData.sublistView(bytes)))).load();
      }
    });
    for (final scene in env('SCENES').split(',')) {
      final build = lookScenes['$look/$scene'];
      if (build == null) {
        fail('No scene $look/$scene');
      }
      var dye = 5;
      String? size;
      final key = GlobalKey();
      await tester.pumpWidget(
        MaterialApp(
          debugShowCheckedModeBanner: false,
          home: Directionality(
            textDirection: TextDirection.rtl,
            child: RepaintBoundary(
              key: key,
              child: Material(
                color: page,
                child: StatefulBuilder(
                  builder: (context, set) => ListView(
                    padding: EdgeInsets.zero,
                    children: [
                      build(
                        LookSceneArgs(
                          scene: scene,
                          page: page,
                          dark: false,
                          face: LookFace(env('FACE', 'Reem Kufi')),
                          textFace: LookFace(env('TEXT', 'Readex Pro')),
                          title: env('TITLE_$scene'),
                          topInset: scene == 'products' || scene == 'categories'
                              ? 0
                              : 104,
                          imageUrls: [
                            for (final f in env(
                              'IMAGES',
                            ).split(',').where((f) => f.isNotEmpty))
                              '$photos/$f.png',
                          ],
                          piece: LookPiece(
                            id: 1,
                            name: 'بولو مضلّع',
                            price: '890 ج.م',
                            dyes: [
                              for (final e in _dyes.entries)
                                LookDye(
                                  key: e.key,
                                  name: e.value.$1,
                                  color: Color(e.value.$2),
                                  imageUrl: '$photos/polo-${e.key}.png',
                                ),
                            ],
                            sizes: [
                              for (final s in [
                                'S',
                                'M',
                                'L',
                                'XL',
                                '2XL',
                                '3XL',
                              ])
                                LookSize(
                                  key: s,
                                  name: s,
                                  inStock: s != '2XL',
                                  kg: const {
                                    'S': (58.0, 66.0),
                                    'M': (66.0, 75.0),
                                    'L': (75.0, 85.0),
                                    'XL': (85.0, 95.0),
                                    '2XL': (95.0, 105.0),
                                    '3XL': (105.0, 115.0),
                                  }[s],
                                ),
                            ],
                          ),
                          dye: dye,
                          onDye: (i) => set(() => dye = i),
                          size: size,
                          onSize: (s) => set(() => size = s),
                          onBuy: () {},
                          buyLabel: 'أضف إلى الحقيبة',
                          onOpen: () {},
                          items: [
                            for (final (i, (photo, name, price, was)) in const [
                              (
                                'overshirt-camel',
                                'أوفرشيرت',
                                '1,266 ج.م',
                                '1,490 ج.م',
                              ),
                              ('trousers-sand', 'بنطلون', '980 ج.م', null),
                              (
                                'longsleeve-forest',
                                'بولو بكم طويل',
                                '1,050 ج.م',
                                null,
                              ),
                              ('tee-white', 'تيشيرت ثقيل', '520 ج.م', null),
                              ('polo-navy', 'بولو مضلّع', '890 ج.م', null),
                              (
                                'trousers-navy',
                                'بنطلون مستقيم',
                                '980 ج.م',
                                null,
                              ),
                            ].indexed)
                              LookItem(
                                id: i + 1,
                                name: name,
                                price: scene == 'categories' ? null : price,
                                wasPrice: scene == 'categories' ? null : was,
                                imageUrl: '$photos/$photo.png',
                              ),
                          ],
                          onItem: (_) {},
                        ),
                      ),
                    ],
                  ),
                ),
              ),
            ),
          ),
        ),
      );
      Future<void> run(int ms) async {
        for (var i = 0; i < ms ~/ 20; i++) {
          await tester.pump(const Duration(milliseconds: 20));
        }
      }

      for (var i = 0; i < 6; i++) {
        await tester.runAsync(
          () => Future<void>.delayed(const Duration(milliseconds: 200)),
        );
        await tester.pump(const Duration(milliseconds: 16));
      }
      Future<void> shot(String name) => tester.runAsync(() async {
        final view =
            key.currentContext!.findRenderObject()! as RenderRepaintBoundary;
        final image = await view.toImage(pixelRatio: 2);
        final png = await image.toByteData(format: ui.ImageByteFormat.png);
        File('$out/$look-$name.png')
            .writeAsBytesSync(png!.buffer.asUint8List());
        image.dispose();
      });
      await run(2400);
      await shot(scene);
      for (final (i, tap) in env(
        'TAPS',
      ).split(',').where((t) => t.contains('@')).indexed) {
        final [name, ms] = tap.split('@');
        final target = find.byKey(ValueKey(name));
        if (target.evaluate().isNotEmpty) await tester.tap(target);
        await run(int.parse(ms));
        await shot('$scene-tap$i');
      }
    }
    await tester.pumpWidget(const SizedBox());
  });
}
