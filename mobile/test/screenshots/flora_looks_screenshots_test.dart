/// 313 The flower shop's looks C to F (Ruban, Majorelle, Herbier, Atelier)
/// drawn by the real app from the projects their templates start
/// (`test/support/signatures/flowers_<c|d|e|f>.json`), with Leqaa's demo
/// shop: each look's home on the first screen and whole, and the pages after
/// it, by day, by night, in Arabic and in Turkish.
///
/// Skipped unless run with `--dart-define=YALLAPP_FLORA=<folder>` (where the
/// pictures go) and `--dart-define=YALLAPP_FLORA_FONTS=<folder>` (the looks'
/// free fonts, laid out as Google Fonts' `ofl/<family>/<file>`); only some
/// with `--plain-name`.
@Tags(['screenshots'])
library;

import 'dart:io';
import 'dart:typed_data';
import 'dart:ui' as ui;

import 'package:flutter/rendering.dart';
import 'package:flutter_riverpod/misc.dart' show Override;
import 'package:flutter_test/flutter_test.dart';
import 'package:yallapp/core/config/build_config_data.dart';
import 'package:yallapp/core/theme/fonts/font_cache.dart';
import 'package:yallapp/core/theme/fonts/remote_fonts.dart';
import 'package:yallapp/modules/shared/pages/studio_flower_cut.dart';

import 'support/leqaa.dart';
import 'support/screens.dart';
import 'support/studio_demo.dart';

const _out = String.fromEnvironment('YALLAPP_FLORA');
const _fonts = String.fromEnvironment('YALLAPP_FLORA_FONTS');

class _Cache implements FontCache {
  final _files = <String, Uint8List>{};
  @override
  Future<Uint8List?> read(String key) async => _files[key];
  @override
  Future<void> write(String key, Uint8List bytes) async => _files[key] = bytes;
}

final _fontOverrides = <Override>[
  remoteFontDepsProvider.overrideWithValue(
    RemoteFontDeps(
      fetch: (url) async {
        final path = Uri.decodeFull(url.path);
        final at = path.indexOf('/fonts/');
        if (at < 0) return null;
        final file = File('$_fonts/${path.substring(at + 7)}');
        return file.existsSync() ? file.readAsBytesSync() : null;
      },
      cache: _Cache(),
      register: flutterFontRegistrar,
    ),
  ),
];

const _primary = {
  'c': '#C9472A',
  'd': '#D11A50',
  'e': '#24503A',
  'f': '#8E2C48',
};

Shot _shot(
  String look,
  String page,
  String mode,
  Size size, {
  String? location,
}) {
  final demo = StudioDemo.signature('flowers', look);
  final language = mode.startsWith('ar') ? 'ar' : (mode == 'tr' ? 'tr' : 'en');
  return Shot(
    'flora-$look-$page-$mode',
    api: () => leqaaStudioApi(
      look: demo,
      primaryColor: _primary[look]!,
      lang: language,
      cut: true,
    ),
    appName: 'Leqaa',
    appType: AppType.store,
    dark: mode.endsWith('dark'),
    language: language,
    location: location,
    size: size,
    preferences: page == 'cart'
        ? leqaaCartPreferences(demo, lang: language)
        : const {},
    overrides: _fontOverrides,
    designPictures: true,
    shadows: true,
    prepare: (tester) async {
      await demo.prepare(tester, [
        ...leqaaPhotoPaths,
        ...leqaaCutPaths,
        '/flower-photos/satin-bow.png',
      ]);
      await tester.runAsync(() async {
        for (final path in leqaaCutPaths) {
          await FlowerCuts.of('${demo.base}$path');
        }
      });
    },
  );
}

const _phone = Size(390, 844);

final _shots = <Shot>[
  for (final look in ['c', 'd', 'e', 'f'])
    for (final mode in ['light', 'dark', 'ar', 'ar-dark', 'tr']) ...[
      _shot(look, 'home', mode, _phone),
      _shot(look, 'whole', mode, const Size(390, 5200)),
      for (final (page, location) in [
        ('product', '/product/101'),
        ('shop', '/page/shop'),
        ('cart', '/page/cart'),
        ('orders', '/page/orders'),
        ('account', '/account'),
      ])
        _shot(
          look,
          page,
          mode,
          page == 'product' ? const Size(390, 1900) : _phone,
          location: location,
        ),
    ],
];

void main() {
  setUpAll(() async {
    if (_out.isNotEmpty) await loadAppFonts();
  });

  for (final shot in _shots) {
    testWidgets(shot.name, skip: _out.isEmpty || !leqaaPhotosReady, (
      tester,
    ) async {
      debugDisableShadows = false;
      final app = await shot.render(tester);
      final boundary = tester.renderObject<RenderRepaintBoundary>(
        find.byKey(shotKey),
      );
      await tester.runAsync(() async {
        final image = await boundary.toImage(pixelRatio: 2);
        final data = await image.toByteData(format: ui.ImageByteFormat.png);
        image.dispose();
        File('$_out/${shot.name}.png')
          ..createSync(recursive: true)
          ..writeAsBytesSync(Uint8List.view(data!.buffer));
      });
      await Shot.close(app, tester);
      debugDisableShadows = true;
    });
  }
}
