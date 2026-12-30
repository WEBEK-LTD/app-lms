/// 311 The store looks to try in a browser, with a made-up shop and no server
/// (the page around it sets `lookName` and `lookBase` and serves the data,
/// photos and fonts beside it):
///
/// ```
/// flutter build web --release -t test/looks/demo_main.dart
/// ```
///
/// Not a test and never part of an app.
library;

import 'dart:convert';
import 'dart:js_interop';
import 'dart:typed_data';

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
// The web build's own package.
// ignore: depend_on_referenced_packages
import 'package:flutter_web_plugins/url_strategy.dart';
import 'package:shared_preferences/shared_preferences.dart';

import '../support/fake_api.dart';
import '../support/fixtures.dart';

import 'package:yallapp/app.dart';
import 'package:yallapp/core/api/models/models.dart';
import 'package:yallapp/core/api/yallapp_api.dart';
import 'package:yallapp/core/app_environment.dart';
import 'package:yallapp/core/auth/token_manager.dart';
import 'package:yallapp/core/auth/token_store.dart';
import 'package:yallapp/core/config/build_config.dart';
import 'package:yallapp/core/format/money.dart';
import 'package:yallapp/core/providers.dart';
import 'package:yallapp/core/services/push_service.dart';
import 'package:yallapp/core/storage/local_settings.dart';
import 'package:yallapp/core/theme/fonts/font_cache.dart';
import 'package:yallapp/core/theme/fonts/remote_fonts.dart';

@JS('fetch')
external JSPromise<_Reply> _fetch(JSString url);

extension type _Reply(JSObject _) implements JSObject {
  external bool get ok;
  external JSPromise<JSArrayBuffer> arrayBuffer();
}

@JS('lookName')
external JSString get _look;
@JS('lookBase')
external JSString get _base;

class _Api extends FakeApi {
  _Api(this.data) : super(config: data['config'] as Map<String, dynamic>) {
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
  List<Map<String, dynamic>> get _items =>
      ((data['products'] as Map)['items'] as List).cast<Map<String, dynamic>>();

  @override
  Future<List<ProductCategory>> listProductCategories() async => [
    for (final (i, c) in ((data['categories'] as Map)['items'] as List).indexed)
      ProductCategory.fromJson({
        ...c as Map<String, dynamic>,
        'image_url': c['image_url'] ?? _items[i % _items.length]['image_url'],
      }),
  ];

  /// The cart priced from the shop's own products.
  @override
  Future<CartQuote> quoteCart(
    List<CartLineInput> lines, {
    String? coupon,
    bool usePoints = false,
    String? deliveryDate,
    String? deliverySlot,
    GiftPerson? recipient,
    DeliveryPlace? place,
  }) async {
    var sum = 0, count = 0;
    final out = <Map<String, dynamic>>[];
    for (final l in lines) {
      final p = productsById[l.productId]!;
      final v = (p['variations'] as List)
          .cast<Map<String, dynamic>>()
          .where((v) => v['id'] == l.variationId)
          .firstOrNull;
      final cents = centsOf(((v ?? p)['price'] as Map)['amount'] as String);
      sum += cents * l.quantity;
      count += l.quantity;
      final chosen = (v?['attributes'] as Map?)?.values.join('، ');
      out.add({
        'product_id': l.productId,
        'variation_id': l.variationId,
        'quantity': l.quantity,
        'name': chosen == null ? p['name'] : '${p['name']} – $chosen',
        'image_url': v?['image_url'] ?? p['image_url'],
        'unit_price': formatMoney(cents, 'EGP'),
        'line_total': formatMoney(cents * l.quantity, 'EGP'),
        'available': true,
        'problem': null,
        'max_quantity': 5,
        'digital': false,
      });
    }
    return CartQuote.fromJson({
      'lines': out,
      'item_count': count,
      'subtotal': formatMoney(sum, 'EGP'),
      'subtotal_amount': (sum / 100).toStringAsFixed(2),
      'currency': 'EGP',
    });
  }

  @override
  Future<Paged<ProductSummary>> listProducts(ProductQuery query) async =>
      Paged.fromJson(pageJson(_items), ProductSummary.fromJson);
}

class _Cache implements FontCache {
  final _files = <String, Uint8List>{};
  @override
  Future<Uint8List?> read(String key) async => _files[key];
  @override
  Future<void> write(String key, Uint8List bytes) async => _files[key] = bytes;
}

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  setUrlStrategy(null);
  final base = Uri.parse(_base.toDart);
  Future<Uint8List> load(String path) async {
    final r = await _fetch(base.resolve(path).toString().toJS).toDart;
    if (!r.ok) throw StateError('missing $path');
    return (await r.arrayBuffer().toDart).toDart.asUint8List();
  }

  final look = _look.toDart;
  // The pictures' addresses are the page's own files.
  final raw = utf8
      .decode(await load('data/$look.json'))
      .replaceAllMapped(
        RegExp(r'https://demo\.yallapp\.test/looks/([a-z-]+)\.png'),
        (m) => base.resolve('photos/${m[1]}.webp').toString(),
      );
  final data = jsonDecode(raw) as Map<String, dynamic>;
  SharedPreferences.setPrefix('looks.$look.');
  final prefs = await SharedPreferences.getInstance();
  await prefs.setString('settings.language', 'ar');
  await prefs.setBool('settings.guest_mode', true);
  final api = _Api(data);
  final config = data['config'] as Map<String, dynamic>;
  runApp(
    ProviderScope(
      retry: (_, _) => null,
      overrides: [
        sharedPreferencesProvider.overrideWithValue(prefs),
        appEnvironmentProvider.overrideWithValue(
          AppEnvironment(
            build: BuildConfigData(
              appName: 'LENG',
              shortName: 'LENG',
              siteUrl: 'https://demo.yallapp.test',
              androidPackage: 'com.example.looks',
              iosBundleId: 'com.example.looks',
              versionName: '1.0.0',
              versionCode: 1,
              primaryColor: 0xFF111111,
              splashColor: 0xFFF4EFE6,
              template: AppTemplate.minimal,
              font: 'DM Sans',
              appType: AppType.store,
            ),
            platform: DevicePlatform.android,
            appVersion: '1.0.0',
            deviceId: 'demo',
            deviceName: 'Demo',
          ),
        ),
        yallappApiProvider.overrideWithValue(api),
        tokenManagerProvider.overrideWithValue(
          TokenManager(
            store: MemoryTokenStore(null),
            refresh: api.refreshTokens,
          ),
        ),
        pushServiceProvider.overrideWithValue(const NoopPushService()),
        remoteFontDepsProvider.overrideWithValue(
          RemoteFontDeps(
            fetch: (url) async {
              final at = url.path.indexOf('/api/v1/fonts/');
              if (at < 0) return null;
              final name = Uri.decodeComponent(url.path.split('/').last)
                  .replaceAll(RegExp(r'\[.*\]'), '');
              return load('fonts/$name');
            },
            cache: _Cache(),
            register: flutterFontRegistrar,
          ),
        ),
      ],
      child: const YallappApp(),
    ),
  );
  assert(config.isNotEmpty && formatMoney(1, 'EGP').isNotEmpty);
}
