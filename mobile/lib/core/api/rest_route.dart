import 'dart:async';
import 'dart:typed_data';

import 'package:dio/dio.dart';
import 'package:shared_preferences/shared_preferences.dart';

/// 241 WordPress's REST API in its query form.
///
/// Some hosts (LiteSpeed set-ups among them) answer `/wp-json/…` with their
/// own HTML 404 page, while WordPress itself serves the same routes as
/// `/?rest_route=/yallapp/v1/…`. A query-form base can't take a path after
/// it: the path goes inside `rest_route`, and the request's own query
/// parameters follow with `&`.
const restRouteParam = 'rest_route';

/// Whether [base] is a query-form REST base (`…/?rest_route=/yallapp/v1`).
bool isQueryFormBase(String base) {
  final uri = Uri.tryParse(base);
  if (uri == null || !uri.hasQuery) return false;
  try {
    return uri.queryParameters.containsKey(restRouteParam);
  } on FormatException {
    return false;
  }
}

/// Whether [base] is the plugin's `/wp-json/` REST base
/// (`<site>[/subdir]/wp-json/yallapp/v1`).
bool isWpJsonBase(String base) {
  final uri = Uri.tryParse(base);
  if (uri == null || uri.hasQuery || uri.host.isEmpty) return false;
  return RegExp(r'/wp-json(/[^?#]*)?$').hasMatch(_trimSlash(uri.path));
}

/// `<origin>[/subdir]/wp-json/yallapp/v1` as
/// `<origin>[/subdir]/?rest_route=/yallapp/v1`; null for any other base.
String? wpJsonToRestRoute(String base) {
  if (!isWpJsonBase(base)) return null;
  final uri = Uri.parse(base);
  final path = _trimSlash(uri.path);
  final at = path.lastIndexOf('/wp-json');
  final before = path.substring(0, at);
  final route = path.substring(at + '/wp-json'.length);
  final prefix = '${uri.scheme}://${uri.authority}$before/';
  return '$prefix?$restRouteParam=${_encodeRoute(route.isEmpty ? '/' : route)}';
}

/// The full URL of [path] (with or without its own `?a=b`) on a query-form
/// [base], with [query] after it:
/// `…/?rest_route=/yallapp/v1/<path>&<base's other params>&a=b&<query>`.
String restRouteUrl(
  String base,
  String path, {
  Map<String, dynamic>? query,
  ListFormat listFormat = ListFormat.multi,
}) {
  final uri = Uri.parse(base);
  final params = uri.queryParameters;
  var route = _trimSlash(params[restRouteParam] ?? '');
  var own = '';
  var target = path;
  final mark = target.indexOf('?');
  if (mark >= 0) {
    own = target.substring(mark + 1);
    target = target.substring(0, mark);
  }
  target = _decode(target).replaceAll(RegExp(r'^/+'), '');
  if (target.isNotEmpty) route = '$route/$target';
  if (!route.startsWith('/')) route = '/$route';
  final parts = <String>['$restRouteParam=${_encodeRoute(route)}'];
  // The base's other parameters, as it wrote them.
  for (final pair in uri.query.split('&')) {
    if (pair.isEmpty) continue;
    final key = Uri.decodeQueryComponent(pair.split('=').first);
    if (key != restRouteParam) parts.add(pair);
  }
  if (own.isNotEmpty) parts.add(own);
  if (query != null && query.isNotEmpty) {
    parts.add(Transformer.urlEncodeQueryMap(query, listFormat));
  }
  final origin = '${uri.scheme}://${uri.authority}${uri.path}';
  return '$origin?${parts.join('&')}';
}

/// The API route a request went to, for matching on it: the `rest_route`
/// value of a query-form URL, else the URL's path.
String routePathOf(Uri uri) {
  if (uri.hasQuery) {
    try {
      final route = uri.queryParameters[restRouteParam];
      if (route != null) {
        final mark = route.indexOf('?');
        return mark >= 0 ? route.substring(0, mark) : route;
      }
    } on FormatException {
      // Not a query we can read: the path it is.
    }
  }
  return uri.path;
}

/// Sends requests on a query-form base to the right URL. Dio joins the base
/// and the path as text, which would put the path after `?`; everything
/// before the network (interceptors, logs) keeps seeing the path as written.
class RestRouteAdapter implements HttpClientAdapter {
  RestRouteAdapter(this.inner);

  final HttpClientAdapter inner;

  @override
  Future<ResponseBody> fetch(
    RequestOptions options,
    Stream<Uint8List>? requestStream,
    Future<void>? cancelFuture,
  ) {
    if (options.path.startsWith(RegExp(r'https?:')) ||
        !isQueryFormBase(options.baseUrl)) {
      return inner.fetch(options, requestStream, cancelFuture);
    }
    final url = restRouteUrl(
      options.baseUrl,
      options.path,
      query: options.queryParameters,
      listFormat: options.listFormat,
    );
    return inner.fetch(
      options.copyWith(path: url, queryParameters: const {}),
      requestStream,
      cancelFuture,
    );
  }

  @override
  void close({bool force = false}) => inner.close(force: force);
}

/// Wraps [dio]'s adapter in a [RestRouteAdapter] (once).
void useRestRoute(Dio dio) {
  if (dio.httpClientAdapter is RestRouteAdapter) return;
  dio.httpClientAdapter = RestRouteAdapter(dio.httpClientAdapter);
}

/// Where the app remembers that a site's `/wp-json/` base answers with the
/// host's 404 page and its query form works.
abstract class RestRouteMemory {
  /// The query-form base to use instead of [base], if one was remembered.
  String? read(String base);
  Future<void> write(String base, String queryBase);
}

class PrefsRestRouteMemory implements RestRouteMemory {
  PrefsRestRouteMemory(this._prefs);

  final SharedPreferences _prefs;

  static String _key(String base) => 'yallapp.rest_route.${_trimSlash(base)}';

  @override
  String? read(String base) {
    final value = _prefs.getString(_key(base));
    return value != null && isQueryFormBase(value) ? value : null;
  }

  @override
  Future<void> write(String base, String queryBase) =>
      _prefs.setString(_key(base), queryBase);
}

class MemoryRestRouteMemory implements RestRouteMemory {
  final Map<String, String> values = {};

  @override
  String? read(String base) => values[_trimSlash(base)];

  @override
  Future<void> write(String base, String queryBase) async =>
      values[_trimSlash(base)] = queryBase;
}

/// Called once a `/wp-json/` base turned out not to work and its query form
/// did: [from] is the old base, [to] the query form.
typedef RestRouteSwitch = void Function(String from, String to);

const _fallbackKey = 'yallapp.rest_route_retry';

/// 241 When the site's `/wp-json/` address answers with a 404 that isn't
/// WordPress's (an HTML or text page: the host never passed it on), the
/// request is sent once more on `?rest_route=`. When that answers as
/// WordPress, the client stays on the query form ([onSwitch]).
///
/// A POST is retried too: the host's 404 page means WordPress never saw the
/// first request, so nothing happens twice.
class RestRouteFallback extends Interceptor {
  RestRouteFallback(this._dio, {this.onSwitch});

  final Dio _dio;
  final RestRouteSwitch? onSwitch;

  @override
  Future<void> onError(
    DioException err,
    ErrorInterceptorHandler handler,
  ) async {
    final request = err.requestOptions;
    final response = err.response;
    final to = wpJsonToRestRoute(request.baseUrl);
    if (response == null ||
        response.statusCode != 404 ||
        isJsonResponse(response) ||
        to == null ||
        request.extra[_fallbackKey] == true ||
        request.path.startsWith(RegExp(r'https?:'))) {
      return handler.next(err);
    }
    final from = request.baseUrl;
    final data = request.data;
    final retry = request.copyWith(
      baseUrl: to,
      // A form can be sent once: the retry sends a copy.
      data: data is FormData ? data.clone() : data,
      extra: {...request.extra, _fallbackKey: true},
    );
    try {
      final answer = await _dio.fetch<dynamic>(retry);
      _switch(from, to);
      handler.resolve(answer);
    } on DioException catch (e) {
      final again = e.response;
      // WordPress answered on the query form, even with an error: that's the
      // form that works.
      if (again != null && isJsonResponse(again)) {
        _switch(from, to);
        return handler.next(e);
      }
      handler.next(err);
    }
  }

  void _switch(String from, String to) {
    if (_dio.options.baseUrl == from) _dio.options.baseUrl = to;
    onSwitch?.call(from, to);
  }
}

/// Whether [response] says it is JSON.
bool isJsonResponse(Response<dynamic> response) {
  final type = response.headers.value(Headers.contentTypeHeader) ?? '';
  return type.toLowerCase().contains('json');
}

String _trimSlash(String value) {
  var v = value;
  while (v.endsWith('/')) {
    v = v.substring(0, v.length - 1);
  }
  return v;
}

String _decode(String value) {
  try {
    return Uri.decodeComponent(value);
  } on ArgumentError {
    return value;
  } on FormatException {
    return value;
  }
}

/// `rest_route`'s value, encoded but with its slashes kept readable.
String _encodeRoute(String route) =>
    Uri.encodeQueryComponent(route).replaceAll('%2F', '/');
