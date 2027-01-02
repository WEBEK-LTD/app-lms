/// 331 The home services app to try in a browser, with a made-up company and
/// no server: the real app on the hosted API's own answers (the page around
/// it sets `hsBase` and serves the data, the photos, the map's tiles and the
/// fonts beside it):
///
/// ```
/// flutter build web --release -t test/looks/home_services_demo.dart
/// ```
///
/// Not a test and never part of an app.
library;

import 'dart:convert';
import 'dart:js_interop';
import 'dart:math' as math;
import 'dart:typed_data';

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
// The web build's own package.
// ignore: depend_on_referenced_packages
import 'package:flutter_web_plugins/url_strategy.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:yallapp/app.dart';
import 'package:yallapp/core/api/models/models.dart';
import 'package:yallapp/core/app_environment.dart';
import 'package:yallapp/core/auth/token_manager.dart';
import 'package:yallapp/core/auth/token_store.dart';
import 'package:yallapp/core/config/build_config.dart';
import 'package:yallapp/core/providers.dart';
import 'package:yallapp/core/services/push_service.dart';
import 'package:yallapp/core/storage/local_settings.dart';
import 'package:yallapp/core/theme/fonts/font_cache.dart';
import 'package:yallapp/core/theme/fonts/remote_fonts.dart';
import 'package:yallapp/modules/chat/data/chat_api.dart';
import 'package:yallapp/modules/home_services/data/hs_providers.dart';

import '../support/fake_api.dart';
import '../support/fixtures.dart';
import '../support/home_services_fake.dart';

@JS('fetch')
external JSPromise<_Reply> _fetch(JSString url);

extension type _Reply(JSObject _) implements JSObject {
  external bool get ok;
  external JSPromise<JSArrayBuffer> arrayBuffer();
}

@JS('hsBase')
external JSString get _base;
@JS('hsLang')
external JSString get _lang;

/// `pro`: the professionals' app; `join`: for someone who isn't one yet.
@JS('hsRole')
external JSString get _role;

/// The town's streets (`g.json`): points in metres from its north west
/// corner, and which are joined.
class _Streets {
  _Streets(Map<String, dynamic> json)
    : n = (json['n'] as List).cast<num>(),
      joined = List.generate((json['n'] as List).length ~/ 2, (_) => []) {
    final e = (json['e'] as List).cast<int>();
    for (var i = 0; i < e.length; i += 2) {
      joined[e[i]].add(e[i + 1]);
      joined[e[i + 1]].add(e[i]);
    }
  }

  final List<num> n;
  final List<List<int>> joined;

  static const _west = 24.9352, _north = 60.1791;
  static final _x = 111320 * math.cos(60.17 * math.pi / 180);

  HsFakePoint at(num x, num y) =>
      (lat: _north - y / 111320, lng: _west + x / _x);
  HsFakePoint _of(int i) => at(n[2 * i], n[2 * i + 1]);
  double _far(int a, int b) => math.sqrt(
    math.pow(n[2 * a] - n[2 * b], 2) + math.pow(n[2 * a + 1] - n[2 * b + 1], 2),
  );

  int _nearest(HsFakePoint p) {
    final x = (p.lng - _west) * _x, y = (_north - p.lat) * 111320;
    var best = 0;
    var least = double.infinity;
    for (var i = 0; i < joined.length; i++) {
      final d = math.pow(n[2 * i] - x, 2) + math.pow(n[2 * i + 1] - y, 2);
      if (d < least) {
        least = d.toDouble();
        best = i;
      }
    }
    return best;
  }

  HsFakePoint snap(HsFakePoint p) => _of(_nearest(p));

  /// From each place to [_to], the shortest way; kept for the last door.
  int? _to;
  late List<int> _next;

  List<HsFakePoint> way(HsFakePoint from, HsFakePoint to) {
    final end = _nearest(to);
    if (end != _to) {
      _to = end;
      final far = List.filled(joined.length, double.infinity)..[end] = 0;
      _next = List.filled(joined.length, -1);
      final heap = <(double, int)>[(0, end)];
      void up(int i) {
        while (i > 0 && heap[(i - 1) >> 1].$1 > heap[i].$1) {
          final t = heap[i];
          heap[i] = heap[(i - 1) >> 1];
          heap[(i - 1) >> 1] = t;
          i = (i - 1) >> 1;
        }
      }

      while (heap.isNotEmpty) {
        final (d, u) = heap.first;
        final last = heap.removeLast();
        if (heap.isNotEmpty) {
          heap[0] = last;
          var i = 0;
          while (true) {
            var c = 2 * i + 1;
            if (c >= heap.length) break;
            if (c + 1 < heap.length && heap[c + 1].$1 < heap[c].$1) c++;
            if (heap[i].$1 <= heap[c].$1) break;
            final t = heap[i];
            heap[i] = heap[c];
            heap[c] = t;
            i = c;
          }
        }
        if (d > far[u]) continue;
        for (final v in joined[u]) {
          final w = d + _far(u, v);
          if (w < far[v]) {
            far[v] = w;
            _next[v] = u;
            heap.add((w, v));
            up(heap.length - 1);
          }
        }
      }
    }
    final line = <HsFakePoint>[];
    for (var u = _nearest(from); u >= 0; u = _next[u]) {
      line.add(_of(u));
    }
    return line.length < 2 ? [from, to] : line;
  }
}

/// The town's quarters, by what each is called.
const _quarters = [
  ('شارع النصر', 'Al Nasr Street', 432, 953),
  ('حي الزهور', 'Al Zohour', 300, 1200),
  ('شارع البحر', 'Sea Street', 850, 700),
  ('الميدان', 'The Square', 330, 800),
  ('المنطقة الشمالية', 'North District', 800, 350),
  ('الحي الجنوبي', 'South District', 640, 1480),
];

class _Api extends FakeApi {
  _Api(this.hs, this.streets, {required super.config}) {
    homeServicesHandler = hs.answer;
  }

  final HsFake hs;
  final _Streets streets;

  @override
  Future<TaxiPlace> getMapAddress(double lat, double lng) async {
    final near = [..._quarters]
      ..sort((a, b) {
        double far((String, String, int, int) q) =>
            HsFake.km(streets.at(q.$3, q.$4), (lat: lat, lng: lng));
        return far(a).compareTo(far(b));
      });
    final name = hs.arabic ? near.first.$1 : near.first.$2;
    return TaxiPlace(id: 'x', name: name, address: name, lat: lat, lng: lng);
  }

  @override
  Future<TaxiRoute> getTaxiRoute(HsFakePoint from, HsFakePoint to) async {
    final way = hs.route(from, to);
    return TaxiRoute(
      distanceKm: way.km,
      minutes: way.minutes,
      points: way.points,
    );
  }
}

/// A photo chosen goes nowhere.
class _Uploads implements ChunkedUploads {
  int _n = 0;
  @override
  Future<ChatUpload> startUpload({
    required String name,
    required int size,
    required String type,
    int? durationSeconds,
  }) async => ChatUpload.fromJson({
    'id': 'photo-${++_n}',
    'kind': 'image',
    'upload_url': 'https://demo.yallapp.test/u',
    'chunk_bytes': 1 << 24,
    'size': size,
  });
  @override
  Future<ChatUpload> resumeUpload(String uploadId) =>
      startUpload(name: '', size: 0, type: '');
  @override
  Future<void> completeUpload(String uploadId) async {}
  @override
  Future<int> uploadOffset(String uploadUrl) async => 0;
  @override
  Future<int> sendChunk(String uploadUrl, int offset, List<int> bytes) async =>
      offset + bytes.length;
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
  final lang = _lang.toDart;
  Future<Uint8List> load(String path) async {
    final r = await _fetch(base.resolve(path).toString().toJS).toDart;
    if (!r.ok) throw StateError('missing $path');
    return (await r.arrayBuffer().toDart).toDart.asUint8List();
  }

  Future<Map<String, dynamic>> json(String path) async => jsonDecode(
    utf8
        .decode(await load(path))
        // The pictures' addresses are the page's own files.
        .replaceAll(
          'https://demo.yallapp.test/home-services-photos/',
          base.resolve('photos/').toString(),
        ),
  ) as Map<String, dynamic>;

  final streets = _Streets(await json('data/g.json'));
  final role = _role.toDart;
  final works = role == 'pro' || role == 'join';
  final answers = await json('data/api.json');
  final hs = works
      ? HsProFake(
          answers,
          language: lang,
          auto: true,
          road: streets.way,
          status: role == 'join' ? null : 'active',
        )
      : HsFake(answers, language: lang, auto: true, road: streets.way);
  // Where each works from, on the town's streets.
  const spots = [
    (610, 905), (330, 1230), (860, 1330), (820, 1150), (480, 960), //
    (215, 1150), (880, 760), (560, 1290), (760, 620), (420, 1500),
    (830, 1010), (180, 905),
  ];
  for (final (i, id) in (hs.places.keys.toList()..sort()).indexed) {
    hs.places[id] = streets.snap(streets.at(spots[i].$1, spots[i].$2));
  }
  final door = streets.snap(streets.at(432, 953));
  if (hs is HsProFake) {
    const doors = [(300, 1010), (560, 1160), (432, 953)];
    final base = streets.snap(streets.at(480, 1190));
    hs.me['base'] = {
      'lat': base.lat,
      'lng': base.lng,
      'address': lang == 'ar' ? 'حي الزهور' : 'Al Zohour',
    };
    hs.me['radius_km'] = 0.5;
    hs.places[hs.me['id'] as int] = base;
    for (final (i, job) in hs.near.indexed) {
      final at = streets.snap(streets.at(doors[i].$1, doors[i].$2));
      job['place'] = {...job['place'] as Map, 'lat': at.lat, 'lng': at.lng};
    }
  }

  final osta = await json('data/osta.json');
  final layout = osta['layout'] as Map<String, dynamic>;
  Object? words(Object? v) => switch (v) {
    {'en': final Object? en} => v[lang] ?? en,
    Map() => {for (final e in v.entries) '${e.key}': words(e.value)},
    List() => [for (final x in v) words(x)],
    _ => v,
  };
  final pages = (words(layout['pages'])! as List).cast<Map<String, dynamic>>();
  final screens = {
    for (final p in pages) p['slug']: (p['studio'] as Map?)?['screen'],
  };
  final name = (osta['app_name'] as Map)[lang] as String;
  final plain = configJson(lms: null, languages: languagesJson());
  final api =
      _Api(
          hs,
          streets,
          config: {
            ...plain,
            'site': {...plain['site'] as Map<String, dynamic>, 'name': name},
            'branding': {'logo_url': null, 'primary_color': '#0071E3'},
            'appearance': layout['appearance'],
            'screens': words(osta['screens']),
            'home_services': {
              ...hs.config,
              'map': {
                'provider': 'osm',
                'tiles_url': '${base.resolve('tiles/')}{z}-{x}-{y}.webp',
                'attribution': '© OpenStreetMap',
                'search': false,
                'routes': true,
              },
            },
          },
        )
        ..me = {
          ...userJson(),
          for (final key in ['name', 'display_name'])
            key: works
                ? hs is HsProFake
                      ? hs.me['name']
                      : ''
                : lang == 'ar'
                ? 'منى أحمد'
                : 'Mona Ahmed',
        }
        ..navigation = {
          'version': '1',
          'tabs': [
            for (final t
                in (words(layout['tabs'])! as List)
                    .cast<Map<String, dynamic>>())
              {
                ...t,
                'label': switch ((lang, t['id'])) {
                  ('ar', 'home') => 'الخدمات',
                  ('ar', 'requests') => 'طلباتي',
                  ('ar', _) => 'حسابي',
                  _ => t['label'],
                },
                'target': switch (screens[(t['target'] as Map)['page_slug']]) {
                  final String s => {'type': 'screen', 'screen': s},
                  _ => t['target'],
                },
              },
          ],
          'more': <dynamic>[],
          'menu': <dynamic>[],
          'tab_bar': layout['tab_bar'],
          'pages': <dynamic>[],
        };
  SharedPreferences.setPrefix('osta.');
  final prefs = await SharedPreferences.getInstance();
  await prefs.setString('settings.language', lang);
  await prefs.setString('settings.theme_mode', 'light');
  await prefs.setString(
    'hs_place',
    jsonEncode({
      if (works) 'details': null,
      'address': lang == 'ar' ? 'شارع النصر' : 'Al Nasr Street',
      'lat': door.lat,
      'lng': door.lng,
    }),
  );
  final tokens = MemoryTokenStore(
    StoredTokens(
      accessToken: 'demo',
      refreshToken: 'demo',
      expiresAt: DateTime.utc(2040),
    ),
  );
  runApp(
    ProviderScope(
      retry: (_, _) => null,
      overrides: [
        sharedPreferencesProvider.overrideWithValue(prefs),
        appEnvironmentProvider.overrideWithValue(
          AppEnvironment(
            build: BuildConfigData(
              appName: name,
              shortName: name,
              siteUrl: 'https://demo.yallapp.test',
              androidPackage: 'com.example.osta',
              iosBundleId: 'com.example.osta',
              versionName: '1.0.0',
              versionCode: 1,
              primaryColor: 0xFF0071E3,
              splashColor: 0xFFFFFFFF,
              template: AppTemplate.minimal,
              font: 'DM Sans',
              appType: AppType.homeServices,
              role: works ? AppRole.driver : AppRole.customer,
            ),
            platform: DevicePlatform.ios,
            appVersion: '1.0.0',
            deviceId: 'demo',
            deviceName: 'Demo',
          ),
        ),
        yallappApiProvider.overrideWithValue(api),
        hsUploadsProvider.overrideWithValue(_Uploads()),
        hsPapersProvider.overrideWithValue(_Uploads()),
        tokenManagerProvider.overrideWithValue(
          TokenManager(store: tokens, refresh: api.refreshTokens),
        ),
        pushServiceProvider.overrideWithValue(const NoopPushService()),
        remoteFontDepsProvider.overrideWithValue(
          RemoteFontDeps(
            fetch: (url) async {
              if (!url.path.contains('/api/v1/fonts/')) return null;
              final file = Uri.decodeComponent(url.path.split('/').last);
              return load('fonts/${file.split(RegExp(r'[\[.]')).first}.ttf');
            },
            cache: _Cache(),
            register: flutterFontRegistrar,
          ),
        ),
      ],
      child: const YallappApp(),
    ),
  );
}
