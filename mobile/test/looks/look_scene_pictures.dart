/// 311 Every scene of the store looks as a picture, for Studio's canvas and
/// the market's phones (platform/web/public/looks-scenes):
///
/// ```
/// LANGUAGE=ar DATA=<folder> PHOTOS=<folder> FONTS=<folder> OUT=<folder> \
///   flutter test test/looks/look_scene_pictures.dart
/// ```
///
/// DATA: each look's project (YALLAPP_LOOK_DATA in
/// platform/web/tests/unit/phase311-store-looks.test.ts). Writes
/// `<look>-<scene>-<language>[-night].png`. Not a test: `flutter test`
/// doesn't run it.
library;

import 'dart:convert';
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

const _buy = {'en': 'Add to cart', 'ar': 'أضف إلى السلة', 'tr': 'Sepete ekle'};

/// Always by night: their own mode.
const _night = {'bayt', 'malaab'};

/// Those with a header of their own over the home's scene.
const _board = {'dolab', 'koshk', 'malaab'};

Color _color(String hex) =>
    Color(0xFF000000 | int.parse(hex.substring(1), radix: 16));

void _scenes(Object? value, Map<String, Map<String, dynamic>> out) {
  if (value is List) {
    for (final v in value) {
      _scenes(v, out);
    }
  } else if (value is Map<String, dynamic>) {
    if (value['type'] == 'look_scene') {
      out[(value['look_scene'] as Map)['scene'] as String] = value;
    }
    for (final v in value.values) {
      _scenes(v, out);
    }
  }
}

void main() {
  final language = env('LANGUAGE', 'ar');
  String photo(Object? url) =>
      '${env('PHOTOS')}/${(url! as String).split('/').last}';

  setUpAll(() async {
    await loadAppFonts();
    const families = {
      'alexandria': 'Alexandria',
      'baloobhaijaan2': 'Baloo Bhaijaan 2',
      'fustat': 'Fustat',
      'handjet': 'Handjet',
      'ibmplexsansarabic': 'IBM Plex Sans Arabic',
      'kufam': 'Kufam',
      'lalezar': 'Lalezar',
      'reemkufi': 'Reem Kufi',
      'zain': 'Zain',
    };
    for (final MapEntry(:key, :value) in families.entries) {
      final loader = FontLoader(value);
      for (final f in Directory('${env('FONTS')}/ofl/$key').listSync()) {
        if (f is! File || !f.path.endsWith('.ttf')) continue;
        loader.addFont(Future.value(ByteData.sublistView(f.readAsBytesSync())));
      }
      await loader.load();
    }
    LookShaders.photo = (u) => FileImage(File(u));
  });

  for (final look in env(
    'LOOKS',
    'sabgha,asli,bayt,dolab,koshk,malaab,tarzi',
  ).split(',')) {
    final data = jsonDecode(
      File('${env('DATA')}/$look.json').readAsStringSync(),
    ) as Map<String, dynamic>;
    final scenes = <String, Map<String, dynamic>>{};
    _scenes(data['pages'], scenes);
    final face = (data['appearance'] as Map)['font_family'] as String;
    final product =
        (data['product'] as Map)['${data['product_id']}']
            as Map<String, dynamic>;
    final options = {
      for (final a in (product['attributes'] as List).cast<Map>())
        if (a['variation'] == true) a['slug'] as String: a,
    };
    final dyes = options.values.firstWhere(
      (a) => ((a['options'] as List).first as Map)['swatch'] != null,
    );
    final sizes = options.values.firstWhere((a) => a != dyes);
    final piece = LookPiece(
      id: product['id'] as int,
      name: product['name'] as String,
      price: (product['price'] as Map)['formatted'] as String,
      dyes: [
        for (final o in (dyes['options'] as List).cast<Map>())
          LookDye(
            key: o['value'] as String,
            name: o['label'] as String,
            color: _color(o['swatch'] as String),
            imageUrl: photo(
              (product['variations'] as List).cast<Map>().firstWhere(
                (v) => (v['attributes'] as Map).values.contains(o['value']),
              )['image_url'],
            ),
          ),
      ],
      sizes: [
        for (final o in (sizes['options'] as List).cast<Map>())
          LookSize(
            key: o['value'] as String,
            name: o['label'] as String,
            kg: (
              ((o['weight_kg'] as Map)['min'] as num).toDouble(),
              ((o['weight_kg'] as Map)['max'] as num).toDouble(),
            ),
          ),
      ],
    );
    final products = ((data['products'] as Map)['items'] as List).cast<Map>();
    final categories = ((data['categories'] as Map)['items'] as List)
        .cast<Map>();
    for (final dark in _night.contains(look) ? [true] : [false, true]) {
      for (final MapEntry(key: scene, value: node) in scenes.entries) {
        if (!env('SCENES', scene).split(',').contains(scene)) continue;
        testWidgets('$look $scene $dark', (tester) async {
          tester.view
            ..physicalSize = const Size(780, 1688)
            ..devicePixelRatio = 2;
          addTearDown(tester.view.reset);
          final page = _color(
            node[dark ? 'dark_background' : 'background'] as String,
          );
          final list = scene == 'products' || scene == 'categories';
          final own = scene == 'hero' && _board.contains(look);
          final key = GlobalKey();
          await tester.pumpWidget(
            MaterialApp(
              debugShowCheckedModeBanner: false,
              theme: dark ? ThemeData.dark() : ThemeData.light(),
              home: Directionality(
                textDirection: language == 'ar'
                    ? TextDirection.rtl
                    : TextDirection.ltr,
                child: SingleChildScrollView(
                  child: RepaintBoundary(
                    key: key,
                    child: Material(
                      color: page,
                      child: lookScenes['$look/$scene']!(
                        LookSceneArgs(
                          scene: scene,
                          page: page,
                          dark: dark,
                          face: LookFace(
                            (node['font'] as Map)['family'] as String,
                          ),
                          textFace: LookFace(face),
                          title: node['text'] as String?,
                          button: node['title'] as String?,
                          height: scene == 'hero' ? (own ? 643 : 752) : null,
                          topInset: list || own
                              ? 0
                              : (scene == 'product' ? 30 : 92),
                          imageUrls: const [],
                          piece: piece,
                          dye: 0,
                          onDye: (_) {},
                          onSize: (_) {},
                          onBuy: () {},
                          buyLabel: _buy[language]!,
                          onOpen: () {},
                          items: [
                            if (scene == 'products')
                              for (final p in products)
                                LookItem(
                                  id: p['id'] as int,
                                  name: p['name'] as String,
                                  price:
                                      (p['price'] as Map)['formatted']
                                          as String,
                                  wasPrice:
                                      (p['price'] as Map)['regular_formatted']
                                          as String?,
                                  imageUrl: photo(p['image_url']),
                                ),
                            if (scene == 'categories')
                              for (final (i, c) in categories.indexed)
                                LookItem(
                                  id: c['id'] as int,
                                  name: c['name'] as String,
                                  imageUrl: photo(
                                    c['image_url'] ??
                                        products[i %
                                            products.length]['image_url'],
                                  ),
                                ),
                          ],
                          onItem: (_) {},
                        ),
                      ),
                    ),
                  ),
                ),
              ),
            ),
          );
          for (var i = 0; i < 12; i++) {
            await tester.runAsync(
              () => Future<void>.delayed(const Duration(milliseconds: 120)),
            );
            await tester.pump(const Duration(milliseconds: 40));
          }
          for (var i = 0; i < 250; i++) {
            await tester.pump(const Duration(milliseconds: 40));
          }
          await tester.runAsync(() async {
            final view =
                key.currentContext!.findRenderObject()!
                    as RenderRepaintBoundary;
            final image = await view.toImage(pixelRatio: 2);
            final png = await image.toByteData(format: ui.ImageByteFormat.png);
            File(
              '${env('OUT')}/$look-$scene-$language${dark ? '-night' : ''}.png',
            ).writeAsBytesSync(png!.buffer.asUint8List());
            image.dispose();
          });
          await tester.pumpWidget(const SizedBox());
        });
      }
    }
  }
}
