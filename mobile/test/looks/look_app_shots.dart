/// 311 Draws a whole app started from a store look, as the hosted API
/// serves it, screen by screen, to look at:
///
/// ```
/// LOOKS=sabgha DATA=<folder> PHOTOS=<png folder> FONTS=<folder> OUT=<folder> \
///   flutter test test/looks/look_app_shots.dart
/// ```
///
/// DATA is written by platform/web/tests/unit/phase311-store-looks.test.ts
/// (YALLAPP_LOOK_DATA). Not a test: `flutter test` doesn't run it.
library;

import 'dart:convert';
import 'dart:io';
import 'dart:typed_data';
import 'dart:ui' as ui;

import 'package:flutter/rendering.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:yallapp/core/api/models/models.dart';
import 'package:yallapp/core/api/yallapp_api.dart';
import 'package:yallapp/core/config/build_config_data.dart';
import 'package:yallapp/core/routing/paths.dart';
import 'package:yallapp/core/theme/fonts/font_cache.dart';
import 'package:yallapp/core/theme/fonts/remote_fonts.dart';
import 'package:yallapp/modules/shared/pages/looks/dye_bath.dart';

import '../screenshots/support/screens.dart';
import '../support/fake_api.dart';
import '../support/fixtures.dart';

String env(String key, [String or = '']) => Platform.environment[key] ?? or;

class _LookApi extends FakeApi {
  _LookApi(this.data) : super(config: data['config'] as Map<String, dynamic>) {
    navigation = data['navigation'] as Map<String, dynamic>;
    pages = {
      for (final e in (data['pages'] as Map<String, dynamic>).entries)
        e.key: e.value as Map<String, dynamic>,
    };
    for (final e in (data['product'] as Map<String, dynamic>).entries) {
      productsById[int.parse(e.key)] = e.value as Map<String, dynamic>;
    }
    product = productsById[data['product_id'] as int]!;
  }

  final Map<String, dynamic> data;

  @override
  Future<List<ProductCategory>> listProductCategories() async {
    // As the app draws the categories' own photos: each its first product's.
    final photos = {
      for (final p in (data['products'] as Map)['items'] as List)
        (p as Map)['name']: p['image_url'],
    };
    return [
      for (final (i, c)
          in ((data['categories'] as Map)['items'] as List).indexed)
        ProductCategory.fromJson({
          ...c as Map<String, dynamic>,
          'image_url':
              c['image_url'] ?? photos.values.elementAt(i % photos.length),
        }),
    ];
  }

  @override
  Future<Paged<ProductSummary>> listProducts(ProductQuery query) async =>
      Paged.fromJson(
        pageJson(
          ((data['products'] as Map)['items'] as List)
              .cast<Map<String, dynamic>>(),
        ),
        ProductSummary.fromJson,
      );
}

class _Cache implements FontCache {
  final _files = <String, Uint8List>{};
  @override
  Future<Uint8List?> read(String key) async => _files[key];
  @override
  Future<void> write(String key, Uint8List bytes) async => _files[key] = bytes;
}

final _images = <String, ui.Image>{};

Future<void> _photos(WidgetTester tester) async {
  final photos = env('PHOTOS');
  LookShaders.photo = (url) =>
      FileImage(File('$photos/${url.split('/').last}'));
  await tester.runAsync(() async {
    for (final f in Directory(photos).listSync().whereType<File>()) {
      final name = f.uri.pathSegments.last;
      if (_images.containsKey(name)) continue;
      final codec = await ui.instantiateImageCodec(
        f.readAsBytesSync(),
        targetWidth: 500,
      );
      _images[name] = (await codec.getNextFrame()).image;
    }
  });
  final cache = PaintingBinding.instance.imageCache
    ..maximumSizeBytes = 1 << 30
    ..maximumSize = 4000;
  for (final e in _images.entries) {
    cache.putIfAbsent(
      NetworkImage('https://demo.yallapp.test/looks/${e.key}'),
      () => OneFrameImageStreamCompleter(
        Future.value(ImageInfo(image: e.value.clone())),
      ),
    );
  }
}

void main() {
  setUpAll(loadAppFonts);
  for (final look in env('LOOKS').split(',')) {
    final data = jsonDecode(
      File('${env('DATA')}/$look.json').readAsStringSync(),
    ) as Map<String, dynamic>;
    final screens = <String, (String?, double)>{
      'home': (null, 0),
      'home2': (null, 860),
      'shop': (Paths.shop, 0),
      'product': (Paths.product(data['product_id'] as int), 0),
      'cart': (Paths.cart, 0),
    };
    for (final MapEntry(key: name, value: (location, by)) in screens.entries) {
      if (!env('SCREENS', name).split(',').contains(name)) continue;
      testWidgets('$look $name', (tester) async {
        debugDisableShadows = false;
        final shot = Shot(
          '$look-$name',
          api: () => _LookApi(data),
          appName: data['app_name'] as String,
          appType: AppType.store,
          dark: env('DARK') == '1',
          language: env('LANGUAGE', 'ar'),
          location: location,
          prepare: _photos,
          overrides: [
            remoteFontDepsProvider.overrideWithValue(
              RemoteFontDeps(
                fetch: (url) async {
                  final at = url.path.indexOf('/api/v1/fonts/');
                  if (at < 0) return null;
                  final file = File(
                    '${env('FONTS')}/${Uri.decodeComponent(url.path.substring(at + 14))}',
                  );
                  return file.existsSync() ? file.readAsBytesSync() : null;
                },
                cache: _Cache(),
                register: flutterFontRegistrar,
              ),
            ),
          ],
          after: (tester, router) async {
            for (var i = 0; i < 6; i++) {
              await tester.runAsync(
                () => Future<void>.delayed(const Duration(milliseconds: 150)),
              );
              await tester.pump(const Duration(milliseconds: 100));
            }
            if (by > 0) {
              final list = find
                  .byWidgetPredicate(
                    (w) =>
                        w is Scrollable &&
                        w.axisDirection == AxisDirection.down,
                  )
                  .first;
              tester.state<ScrollableState>(list).position.jumpTo(by);
            }
            for (var i = 0; i < int.parse(env('PUMPS', '80')); i++) {
              await tester.pump(const Duration(milliseconds: 25));
            }
          },
        );
        final app = await shot.render(tester);
        final view = tester.renderObject<RenderRepaintBoundary>(
          find.byKey(shotKey),
        );
        await tester.runAsync(() async {
          final image = await view.toImage(pixelRatio: 2);
          final png = await image.toByteData(format: ui.ImageByteFormat.png);
          File('${env('OUT')}/app-$look-$name.png')
              .writeAsBytesSync(png!.buffer.asUint8List());
          image.dispose();
        });
        await Shot.close(app, tester);
        debugDisableShadows = true;
      });
    }
  }
}
