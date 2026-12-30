import 'dart:io';

import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:yallapp/core/config/build_config_data.dart';
import 'package:yallapp/core/theme/app_theme.dart' show fontFallback;
import 'package:yallapp/modules/shared/pages/looks/look_face.dart';
import 'package:yallapp/modules/shared/pages/looks/look_piece.dart';
import 'package:yallapp/modules/shared/pages/looks/look_scene.dart';
import 'package:yallapp/modules/shared/pages/looks/look_source.dart';

import '../support/fake_api.dart';
import '../support/fixtures.dart';
import '../support/test_app.dart';

/// 318.5 A look's words before its downloaded font is there, and when it
/// can't be had: its scenes paint them themselves, so the font alone named
/// left Arabic letters as empty boxes. They are drawn in the bundled Readex
/// Pro until then, and again in the font once it comes.
void main() {
  setUpAll(() async {
    for (final (family, file) in [
      ('Readex Pro', 'assets/fonts/readexpro'),
      ('Noto Kufi Arabic', 'assets/fonts/notokufiarabic'),
    ]) {
      final loader = FontLoader(family);
      for (final f in Directory(file).listSync().whereType<File>()) {
        if (!f.path.endsWith('.ttf')) continue;
        loader.addFont(Future.value(ByteData.sublistView(f.readAsBytesSync())));
      }
      await loader.load();
    }
    // A font without a letter in it (its table of characters is hidden), as
    // one that isn't there: in a test, a family nobody loaded is drawn in the
    // test's own font, which has boxes for spaces and digits.
    final file = File('assets/fonts/readexpro/ReadexPro-Variable.ttf');
    final bytes = file.readAsBytesSync();
    for (var at = 12; ; at += 16) {
      if (String.fromCharCodes(bytes, at, at + 4) == 'cmap') {
        bytes[at] = 'x'.codeUnitAt(0);
        break;
      }
    }
    await (FontLoader(
      'Not here yet',
    )..addFont(Future.value(ByteData.sublistView(bytes)))).load();
  });

  const waiting = LookFace('Not here yet');
  const bundled = LookFace('Readex Pro');
  const arrived = LookFace('Noto Kufi Arabic');

  Future<void> show(WidgetTester tester, String scene, LookFace face) async {
    await tester.pumpWidget(
      MaterialApp(
        debugShowCheckedModeBanner: false,
        theme: ThemeData(fontFamily: 'Readex Pro'),
        home: MediaQuery(
          data: const MediaQueryData(
            size: Size(390, 844),
            disableAnimations: true,
          ),
          child: Directionality(
            textDirection: TextDirection.rtl,
            child: RepaintBoundary(
              key: const ValueKey('picture'),
              child: Material(
                child: ListView(
                  padding: EdgeInsets.zero,
                  children: [
                    lookScenes[scene]!(
                      LookSceneArgs(
                        scene: scene.split('/').last,
                        page: Colors.white,
                        dark: false,
                        face: face,
                        textFace: face,
                        title: 'لمّة العيد علينا',
                        button: 'اسحب وافتح',
                        topInset: 60,
                        piece: const LookPiece(
                          id: 1,
                          name: 'قميص كتان',
                          price: '1,250 ج.م',
                          wasPrice: '1,400 ج.م',
                          dyes: [
                            LookDye(
                              key: 'a',
                              name: 'نيلي',
                              color: Color(0xFF23407A),
                            ),
                            LookDye(
                              key: 'b',
                              name: 'رملي',
                              color: Color(0xFFD8B98A),
                            ),
                          ],
                          sizes: [
                            LookSize(key: 's', name: 'صغير', kg: (45, 60)),
                            LookSize(key: 'm', name: 'وسط', kg: (60, 80)),
                          ],
                        ),
                        buyLabel: 'أضف إلى الحقيبة',
                        items: const [
                          LookItem(id: 10, name: 'فساتين', price: '890 ج.م'),
                          LookItem(id: 11, name: 'قمصان', price: '450 ج.م'),
                        ],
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
    // Some words are cut into a picture first, which takes real time.
    for (var i = 0; i < 6; i++) {
      await tester.runAsync(
        () => Future<void>.delayed(const Duration(milliseconds: 15)),
      );
      await tester.pump(const Duration(milliseconds: 400));
    }
  }

  Future<Uint8List> picture(WidgetTester tester) async {
    final box = tester.renderObject<RenderRepaintBoundary>(
      find.byKey(const ValueKey('picture')),
    );
    final bytes = await tester.runAsync(() async {
      final image = await box.toImage();
      final data = await image.toByteData();
      image.dispose();
      return data!.buffer.asUint8List();
    });
    return bytes!;
  }

  /// How much of two pictures differs, of 1.
  double apart(Uint8List a, Uint8List b) {
    var n = 0;
    for (var i = 0; i < a.length; i += 4) {
      if ((a[i] - b[i]).abs() > 24 || (a[i + 1] - b[i + 1]).abs() > 24) n++;
    }
    return n / (a.length / 4);
  }

  // The piece alone; the words are the page's own.
  const wordless = {'sabgha/product', 'tarzi/product', 'malaab/product'};

  for (final scene in lookScenes.keys) {
    // Its chalk falls differently every time, so no two pictures are alike.
    if (scene == 'malaab/product') continue;
    testWidgets('$scene: its Arabic words before its font is there, and again '
        'once it is', (tester) async {
      tester.view
        ..physicalSize = const Size(390, 844)
        ..devicePixelRatio = 1;
      addTearDown(tester.view.reset);

      await show(tester, scene, waiting);
      final before = await picture(tester);
      // The font comes: the same scene, drawn again.
      await show(tester, scene, arrived);
      final after = await picture(tester);
      await tester.pumpWidget(const SizedBox.shrink());
      await show(tester, scene, bundled);
      final readex = await picture(tester);
      await tester.pumpWidget(const SizedBox.shrink());
      await show(tester, scene, arrived);
      final fresh = await picture(tester);
      await tester.pumpWidget(const SizedBox.shrink());

      expect(apart(before, readex), lessThan(.0005), reason: 'no empty boxes');
      expect(apart(after, fresh), lessThan(.0005), reason: 'drawn again');
      if (!wordless.contains(scene)) {
        expect(apart(before, after), greaterThan(0), reason: 'has words');
      }
    });
  }

  testWidgets('a scene on a page has the theme\'s fonts behind its own', (
    tester,
  ) async {
    LookSceneArgs? given;
    final own = lookScenes['koshk/hero']!;
    lookScenes['koshk/hero'] = (args) {
      given = args;
      return const SizedBox(height: 40);
    };
    addTearDown(() => lookScenes['koshk/hero'] = own);
    final api =
        FakeApi(
            config: {
              ...configJson(lms: null, store: true),
              'appearance': {
                // Any font the app has, to tell it from the one a face has anyway.
                'arabic_font': 'Outfit',
              },
            },
          )
          ..navigation = {
            ...navigationJson(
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
            ),
            'pages': [
              {
                'slug': 'home',
                'title': 'Home',
                'updated_at': '2026-11-23T18:00:00Z',
              },
            ],
          }
          ..pages = {
            'home': {
              ...appPageJson(blocks: []),
              'studio': {
                'body': {
                  'id': 'root',
                  'type': 'column',
                  'children': [
                    {
                      'id': 'scene',
                      'type': 'look_scene',
                      'text': 'لمّة العيد',
                      'look_scene': {'look': 'koshk', 'scene': 'hero'},
                    },
                  ],
                },
              },
            },
          };
    final app = TestApp(appType: AppType.store, api: api, signedIn: true);
    await app.pump(tester);
    await TestApp.settle(tester, 20);
    final theme = Theme.of(tester.element(find.byType(StudioLookScene)))
        .textTheme
        .bodyMedium!;
    expect(theme.fontFamilyFallback, ['Outfit', 'Readex Pro']);
    expect(given!.textFace.family, theme.fontFamily);
    expect(given!.textFace.fallback, theme.fontFamilyFallback);
    expect(given!.face.fallback, theme.fontFamilyFallback);
    app.container.dispose();
  });

  test('every font family a look names has the fonts behind it', () {
    expect(waiting.fallback, fontFallback);
    final bare = <String>[];
    for (final f
        in Directory('lib/modules/shared/pages/looks')
            .listSync(recursive: true)
            .whereType<File>()
            .where((f) => f.path.endsWith('.dart'))) {
      final lines = f.readAsLinesSync();
      for (final (i, line) in lines.indexed) {
        if (line.contains('fontFamily:') &&
            !lines[i + 1].contains('fontFamilyFallback:')) {
          bare.add('${f.path}:${i + 1}');
        }
      }
    }
    expect(bare, isEmpty);
  });
}
