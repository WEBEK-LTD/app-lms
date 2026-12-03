import 'dart:convert';
import 'dart:typed_data';

import 'package:dio/dio.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:yallapp/core/api/http_client.dart';
import 'package:yallapp/core/api/rest_route.dart';
import 'package:yallapp/core/auth/token_manager.dart';
import 'package:yallapp/core/auth/token_store.dart';
import 'package:yallapp/core/config/build_config.dart';
import 'package:yallapp/core/config/build_config_json.dart';
import 'package:yallapp/core/web/site_sign_in.dart';

import '../support/test_app.dart';

/// 241 A host that answers `/wp-json/` with its own HTML 404 page, while
/// WordPress answers `?rest_route=`.
class LiteSpeedHost implements HttpClientAdapter {
  LiteSpeedHost({this.wpJsonWorks = false, this.jsonNotFound = false});

  final bool wpJsonWorks;

  /// `/wp-json/` reaches WordPress, which has no such route (a JSON 404).
  final bool jsonNotFound;
  final seen = <String>[];

  @override
  Future<ResponseBody> fetch(
    RequestOptions options,
    Stream<Uint8List>? requestStream,
    Future<void>? cancelFuture,
  ) async {
    final uri = options.uri;
    seen.add('${options.method} $uri');
    ResponseBody json(int status, Object body) => ResponseBody.fromString(
      jsonEncode(body),
      status,
      headers: {
        Headers.contentTypeHeader: [Headers.jsonContentType],
      },
    );
    if (uri.path.contains('/wp-json/')) {
      if (jsonNotFound) {
        return json(404, {'code': 'rest_no_route', 'message': 'No route.'});
      }
      if (!wpJsonWorks) {
        return ResponseBody.fromString(
          '<!DOCTYPE html><html><body>404 Not Found</body></html>',
          404,
          headers: {
            Headers.contentTypeHeader: ['text/html; charset=UTF-8'],
          },
        );
      }
      return json(200, {'route': uri.path, 'query': uri.queryParameters});
    }
    final route = uri.queryParameters['rest_route'];
    if (route == null) return json(404, {'code': 'rest_no_route'});
    if (route.endsWith('/missing')) {
      return ResponseBody.fromString(
        '<html>404</html>',
        404,
        headers: {
          Headers.contentTypeHeader: ['text/html'],
        },
      );
    }
    final rest = Map.of(uri.queryParameters)..remove('rest_route');
    return json(200, {'route': route, 'query': rest});
  }

  @override
  void close({bool force = false}) {}
}

Dio client(LiteSpeedHost host, String base, {RestRouteSwitch? onSwitch}) =>
    createHttpClient(
      baseUrl: base,
      tokens: TokenManager(
        store: MemoryTokenStore(),
        refresh: (_) async => throw StateError('no refresh'),
      ),
      adapter: host,
      onRestRoute: onSwitch,
    );

Options get public => authOptions(AuthMode.none);

void main() {
  group('restRouteUrl', () {
    const base = 'https://site.test/?rest_route=/yallapp/v1';

    test('a path goes inside rest_route', () {
      expect(
        restRouteUrl(base, '/courses/12'),
        'https://site.test/?rest_route=/yallapp/v1/courses/12',
      );
      expect(
        restRouteUrl(base, 'config'),
        'https://site.test/?rest_route=/yallapp/v1/config',
      );
      expect(restRouteUrl(base, ''), base);
    });

    test('query parameters follow with &', () {
      expect(
        restRouteUrl(base, '/courses', query: {'page': 2, 'search': 'a b'}),
        'https://site.test/?rest_route=/yallapp/v1/courses&page=2&search=a+b',
      );
    });

    test('a path with its own query keeps it, after rest_route', () {
      expect(
        restRouteUrl(base, '/media/9?dl=1', query: {'x': 'y'}),
        'https://site.test/?rest_route=/yallapp/v1/media/9&dl=1&x=y',
      );
      final uri = Uri.parse(restRouteUrl(base, '/media/9?dl=1'));
      expect(uri.queryParameters['rest_route'], '/yallapp/v1/media/9');
      expect(uri.queryParameters['dl'], '1');
    });

    test('the base keeps its other parameters, a subdirectory, index.php', () {
      expect(
        restRouteUrl(
          'https://site.test/blog/index.php?lang=ar&rest_route=/yallapp/v1/',
          '/me',
          query: {'a': '1'},
        ),
        'https://site.test/blog/index.php?rest_route=/yallapp/v1/me&lang=ar&a=1',
      );
    });

    test('query forms and wp-json bases', () {
      expect(isQueryFormBase(base), isTrue);
      expect(isQueryFormBase('https://site.test/wp-json/yallapp/v1'), isFalse);
      expect(isWpJsonBase('https://site.test/wp-json/yallapp/v1'), isTrue);
      expect(isWpJsonBase('https://yallapp.test/api/app/abc'), isFalse);
      expect(wpJsonToRestRoute('https://site.test/wp-json/yallapp/v1'), base);
      expect(
        wpJsonToRestRoute('https://site.test/blog/wp-json/yallapp/v1/'),
        'https://site.test/blog/?rest_route=/yallapp/v1',
      );
      expect(wpJsonToRestRoute('https://yallapp.test/api/app/abc'), isNull);
      expect(wpJsonToRestRoute(base), isNull);
    });

    test('routePathOf reads the route from either form', () {
      expect(
        routePathOf(Uri.parse('$base/courses/12&page=2')),
        '/yallapp/v1/courses/12',
      );
      expect(
        routePathOf(Uri.parse('https://s.test/wp-json/yallapp/v1/courses/12')),
        '/wp-json/yallapp/v1/courses/12',
      );
    });
  });

  group('client on a query-form base', () {
    test('sends the path inside rest_route and the query after it', () async {
      final host = LiteSpeedHost();
      final dio = client(host, 'https://site.test/?rest_route=/yallapp/v1');
      final res = await dio.get<Map<String, dynamic>>(
        '/courses',
        queryParameters: {'page': 2},
        options: public,
      );
      expect(res.data!['route'], '/yallapp/v1/courses');
      expect(res.data!['query'], {'page': '2'});
      expect(
        host.seen.single,
        contains('rest_route=/yallapp/v1/courses&page=2'),
      );
    });
  });

  group('fallback', () {
    test('an HTML 404 on /wp-json/ is retried once on ?rest_route=', () async {
      final host = LiteSpeedHost();
      final switches = <String>[];
      final dio = client(
        host,
        'https://site.test/wp-json/yallapp/v1',
        onSwitch: (from, to) => switches.add('$from -> $to'),
      );
      final res = await dio.get<Map<String, dynamic>>(
        '/config',
        options: public,
      );
      expect(res.data!['route'], '/yallapp/v1/config');
      expect(host.seen, hasLength(2));
      expect(switches, [
        'https://site.test/wp-json/yallapp/v1 -> '
            'https://site.test/?rest_route=/yallapp/v1',
      ]);
      // The client stays on the query form: no more /wp-json/ requests.
      expect(dio.options.baseUrl, 'https://site.test/?rest_route=/yallapp/v1');
      await dio.post<dynamic>('/courses/3/enroll', options: public);
      expect(host.seen, hasLength(3));
      expect(host.seen.last, startsWith('POST https://site.test/?rest_route='));
    });

    test('a JSON 404 from WordPress is not retried', () async {
      final host = LiteSpeedHost(jsonNotFound: true);
      final dio = client(host, 'https://site.test/wp-json/yallapp/v1');
      await expectLater(
        dio.get<dynamic>('/nope', options: public),
        throwsA(isA<DioException>()),
      );
      expect(host.seen, hasLength(1));
      expect(dio.options.baseUrl, 'https://site.test/wp-json/yallapp/v1');
    });

    test('a working /wp-json/ stays as it is', () async {
      final host = LiteSpeedHost(wpJsonWorks: true);
      final dio = client(host, 'https://site.test/wp-json/yallapp/v1');
      final res = await dio.get<Map<String, dynamic>>(
        '/config',
        options: public,
      );
      expect(res.data!['route'], '/wp-json/yallapp/v1/config');
      expect(host.seen, hasLength(1));
    });

    test('the switch is remembered per site', () async {
      final memory = MemoryRestRouteMemory();
      const site = 'https://site.test/wp-json/yallapp/v1';
      expect(memory.read(site), isNull);
      final dio = client(
        LiteSpeedHost(),
        site,
        onSwitch: (from, to) => memory.write(from, to),
      );
      await dio.get<dynamic>('/config', options: public);
      expect(memory.read(site), 'https://site.test/?rest_route=/yallapp/v1');
      expect(memory.read('https://other.test/wp-json/yallapp/v1'), isNull);
      // Next launch: the client starts on the remembered form.
      final host = LiteSpeedHost();
      final next = client(host, memory.read(site) ?? site);
      await next.get<dynamic>('/config', options: public);
      expect(host.seen, hasLength(1));
    });
  });

  group('rest_base in the build', () {
    test('apiUrlOf uses the reported rest_base for a WordPress build', () {
      final build = buildConfigFromJson({
        'app_name': 'Academy',
        'site_url': 'https://site.test',
        'rest_base': 'https://site.test/?rest_route=/yallapp/v1',
      });
      expect(build.restBase, 'https://site.test/?rest_route=/yallapp/v1');
      expect(apiUrlOf(build), 'https://site.test/?rest_route=/yallapp/v1');
      expect(isWordPressBuild(build), isTrue);
      // Only the form is taken; the URL is rebuilt from site_url.
      final odd = buildConfigFromJson({
        'site_url': 'https://site.test/blog',
        'rest_base': 'https://site.test/x/index.php?rest_route=/other',
      });
      expect(apiUrlOf(odd), 'https://site.test/blog/?rest_route=/yallapp/v1');
      // No www-equivalence, no other scheme.
      for (final rest in [
        'https://www.site.test/?rest_route=/yallapp/v1',
        'http://site.test/?rest_route=/yallapp/v1',
      ]) {
        expect(
          apiUrlOf(
            buildConfigFromJson({
              'site_url': 'https://site.test',
              'rest_base': rest,
            }),
          ),
          'https://site.test/wp-json/yallapp/v1',
        );
      }
    });

    test('a request already on ?rest_route= is never retried', () async {
      final host = LiteSpeedHost();
      final dio = client(host, 'https://site.test/?rest_route=/yallapp/v1');
      await expectLater(
        dio.get<dynamic>('/missing', options: public),
        throwsA(isA<DioException>()),
      );
      expect(host.seen, hasLength(1));
    });

    test('a rest_base on another host is ignored; api_base_url wins', () {
      final other = testBuild.copyWith(
        siteUrl: 'https://site.test',
        restBase: 'https://evil.test/?rest_route=/yallapp/v1',
      );
      expect(apiUrlOf(other), 'https://site.test/wp-json/yallapp/v1');
      final custom = testBuild.copyWith(
        siteUrl: 'https://site.test',
        apiBaseUrl: 'https://api.site.test/v1',
        restBase: 'https://site.test/?rest_route=/yallapp/v1',
      );
      expect(apiUrlOf(custom), 'https://api.site.test/v1');
    });

    test('a development site override drops rest_base', () {
      final build = testBuild.copyWith(
        siteUrl: 'https://x.test',
        restBase: 'https://site.test/?rest_route=/yallapp/v1',
        clearApiBaseUrl: true,
      );
      expect(build.restBase, isNull);
    });
  });
}
