import 'dart:convert';
import 'dart:io';
import 'dart:ui' as ui;

import 'package:flutter/foundation.dart';
import 'package:flutter/painting.dart';
import 'package:flutter_riverpod/misc.dart' show Override;
import 'package:flutter_test/flutter_test.dart';
import 'package:yallapp/core/api/models/models.dart';
import 'package:yallapp/core/api/yallapp_api.dart';
import 'package:yallapp/core/theme/fonts/font_cache.dart';
import 'package:yallapp/core/theme/fonts/remote_fonts.dart';
import 'package:yallapp/modules/store/data/cart_controller.dart';

import '../../support/fake_api.dart';
import '../../support/fixtures.dart';

/// 289 Maarad, the clothes marketplace, for the website's pictures of it: a
/// project started from its template with its samples (seven boutiques,
/// their pieces, the flash sale and the code), its pages, boutiques, a
/// product and a cart from three boutiques exactly as the hosted API serves
/// them in English and Arabic (`test/support/maarad/<language>.json`, written
/// by platform/web/tests/unit/phase289-maarad.test.ts).

/// Where the platform served the project from (its pictures' addresses).
const maaradBase = 'https://demo.yallapp.test';

Map<String, dynamic> _load(String language) =>
    jsonDecode(File('test/support/maarad/$language.json').readAsStringSync())
        as Map<String, dynamic>;

/// The file's flash sale moved to today: begun two hours ago, ending in
/// five hours and forty-one minutes, as the samples' sale runs from the day
/// the project starts.
Object? _today(Object? json, String starts, String ends) {
  final now = DateTime.now().toUtc();
  final begun = now.subtract(const Duration(hours: 2)).toIso8601String();
  final ending = now
      .add(const Duration(hours: 5, minutes: 41, seconds: 22))
      .toIso8601String();
  Object? walk(Object? v) => switch (v) {
    final String s when s == starts => begun,
    final String s when s == ends => ending,
    final Map<String, dynamic> m => <String, dynamic>{
      for (final MapEntry(:key, :value) in m.entries) key: walk(value),
    },
    final List<dynamic> l => <dynamic>[for (final e in l) walk(e)],
    _ => v,
  };
  return walk(json);
}

/// The marketplace's app in [language] ('en' or 'ar'), answering as the
/// hosted API did.
class MaaradApi extends FakeApi {
  MaaradApi._(this.data) : super(config: data['config'] as Map<String, dynamic>);

  factory MaaradApi({String language = 'en'}) {
    final raw = _load(language);
    final flash = (raw['flash_sales'] as Map)['items'] as List;
    final sale = flash.first as Map<String, dynamic>;
    final data =
        _today(raw, sale['starts_at'] as String, sale['ends_at'] as String)
            as Map<String, dynamic>;
    final api = MaaradApi._(data);
    api
      ..navigation = data['navigation'] as Map<String, dynamic>
      ..pages = {
        for (final MapEntry(:key, :value)
            in (data['pages'] as Map<String, dynamic>).entries)
          key: value as Map<String, dynamic>,
      }
      ..storeVendors = (data['vendors'] as List).cast<Map<String, dynamic>>()
      ..cartQuote = (data['cart'] as Map)['quote'] as Map<String, dynamic>;
    for (final MapEntry(:key, :value)
        in (data['product'] as Map<String, dynamic>).entries) {
      api.productsById[int.parse(key)] = value as Map<String, dynamic>;
    }
    api.product = api.productsById[data['product_id'] as int]!;
    return api;
  }

  final Map<String, dynamic> data;

  /// The camel wrap dress, sold by Nawar Atelier.
  int get productId => data['product_id'] as int;

  /// Nawar Atelier, the first boutique.
  int get boutiqueId => (data['vendors'] as List).first['id'] as int;

  List<Map<String, dynamic>> _items(Object? page) =>
      ((page as Map)['items'] as List).cast<Map<String, dynamic>>();

  @override
  Future<List<ProductCategory>> listProductCategories() => super
      .listProductCategories()
      .then(
        (_) => [
          for (final c in (data['categories'] as Map)['items'] as List)
            ProductCategory.fromJson(c as Map<String, dynamic>),
        ],
      );

  @override
  Future<Paged<ProductSummary>> listProducts(ProductQuery query) => super
      .listProducts(query)
      .then((_) {
        final everything = _items(data['products']);
        final vendor = query.vendor;
        final List<Map<String, dynamic>> items;
        if (vendor != null) {
          items = _items(
            (data['vendor_products'] as Map)['$vendor'] ??
                {'items': <dynamic>[]},
          );
        } else if (query.ids.isNotEmpty) {
          items = [
            for (final p in everything)
              if (query.ids.contains(p['id'])) p,
          ];
        } else {
          items = everything;
        }
        return Paged.fromJson(pageJson(items), ProductSummary.fromJson);
      });
}

/// The cart as the device keeps it, its lines as the quote has them (the
/// red dress in M from Nawar Atelier, the floral bag from Kohl Studio and
/// two stacked bracelets from Lulu Jewels).
Map<String, Object> maaradCart(MaaradApi api) {
  final lines = ((api.data['cart'] as Map)['quote'] as Map)['lines'] as List;
  return {
    CartController.storageKey: jsonEncode([
      for (final l in lines.cast<Map<String, dynamic>>())
        {
          'product_id': l['product_id'],
          'variation_id': l['variation_id'],
          'quantity': l['quantity'],
          'name': l['name'],
          'attributes': <String, String>{},
          'image_url': l['image_url'],
          'price': l['unit_price'],
          'max_quantity': l['max_quantity'] ?? 5,
        },
    ]),
  };
}

final _images = <String, ui.Image>{};

/// Every clothes photo (platform/web/public/clothes-photos, CC0 1.0) and
/// the boutiques' wordmarks (public/maarad) in the image cache, at the
/// addresses the project serves them from.
Future<void> prepareMaarad(WidgetTester tester) async {
  final files = [
    for (final dir in const ['clothes-photos', 'maarad'])
      for (final f
          in Directory('../platform/web/public/$dir').listSync().whereType<File>())
        if (f.path.endsWith('.jpg') || f.path.endsWith('.png'))
          '/$dir/${f.uri.pathSegments.last}',
  ];
  await tester.runAsync(() async {
    for (final path in files) {
      if (_images.containsKey(path)) continue;
      final codec = await ui.instantiateImageCodec(
        File('../platform/web/public$path').readAsBytesSync(),
        targetWidth: path.startsWith('/maarad/') ? 256 : 900,
      );
      _images[path] = (await codec.getNextFrame()).image;
    }
  });
  final cache = PaintingBinding.instance.imageCache
    ..maximumSizeBytes = 1 << 30
    ..maximumSize = 4000;
  for (final path in files) {
    cache.putIfAbsent(
      NetworkImage('$maaradBase$path'),
      () => OneFrameImageStreamCompleter(
        SynchronousFuture(ImageInfo(image: _images[path]!.clone())),
      ),
    );
  }
}

/// The template's fonts (Alexandria; Readex Pro is the app's own), from
/// the copies tool/maarad_screenshots.sh downloads to build/maarad-fonts
/// from the font library the platform serves them from.
final maaradFontOverrides = <Override>[
  remoteFontDepsProvider.overrideWithValue(
    RemoteFontDeps(
      fetch: (url) async {
        const prefix = '/api/v1/fonts/';
        final at = url.path.indexOf(prefix);
        if (at < 0) return null;
        final file = File(
          'build/maarad-fonts/'
          '${Uri.decodeComponent(url.path.substring(at + prefix.length))}',
        );
        return file.existsSync() ? file.readAsBytesSync() : null;
      },
      cache: _Cache(),
      register: flutterFontRegistrar,
    ),
  ),
];

class _Cache implements FontCache {
  final _files = <String, Uint8List>{};
  @override
  Future<Uint8List?> read(String key) async => _files[key];
  @override
  Future<void> write(String key, Uint8List bytes) async => _files[key] = bytes;
}
