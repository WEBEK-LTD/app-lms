import 'dart:convert';
import 'dart:io';

/// 310 The real estate company Masaken as the hosted API answers its app
/// (test/support/realty/api.json, written by
/// platform/web/tests/unit/phase310-realty-shots.test.ts from the sample
/// projects), in Arabic or English.
class RealtyFixture {
  RealtyFixture([String language = 'en'])
    : data =
          (jsonDecode(File('test/support/realty/api.json').readAsStringSync())
                  as Map<String, dynamic>)[language]
              as Map<String, dynamic>;

  final Map<String, dynamic> data;

  /// The contract waits to be agreed to; else signed, with two payments made.
  bool waiting = false;

  /// `Config.realty`.
  Map<String, dynamic> get config => part('config');

  Map<String, dynamic> part(String name) => _copy(data[name]);
  static Map<String, dynamic> _copy(Object? value) =>
      jsonDecode(jsonEncode(value)) as Map<String, dynamic>;

  List<Map<String, dynamic>> get projects =>
      ((data['home'] as Map)['projects'] as List).cast();
  List<Map<String, dynamic>> get properties =>
      ((data['home'] as Map)['properties'] as List).cast();
  Map<String, dynamic> get units => data['units'] as Map<String, dynamic>;

  /// The home whose contract it is: on the tower's seventh storey.
  int get homeId => int.parse(
    units.keys.firstWhere((id) => (units[id] as Map)['code'] == '701'),
  );
  int get contractId =>
      (((data['mine'] as Map)['contracts'] as List).first as Map)['id'] as int;

  Object? answer(
    String method,
    String path,
    Map<String, dynamic>? query,
    Object? body,
  ) {
    final last = path.split('/').last;
    if (RegExp(r'^/realty/projects/\d+$').hasMatch(path)) {
      return _copy((data['projects'] as Map)[last]);
    }
    if (RegExp(r'^/realty/units/\d+$').hasMatch(path)) {
      final unit = units[last];
      return unit == null ? null : _copy(unit);
    }
    if (method == 'POST' && path == '/me/realty/viewings') return part('visit');
    if (method == 'POST' && path.endsWith('/sign')) {
      waiting = false;
      return _copy(((data['mine'] as Map)['contracts'] as List).first);
    }
    return switch (path) {
      '/realty/home' => part('home'),
      '/realty/search' => _search(query ?? const {}),
      '/realty/slots' => part('slots'),
      '/me/realty' => part(waiting ? 'waiting' : 'mine'),
      '/me/realty/saved' => part('saved'),
      _ => const <String, dynamic>{},
    };
  }

  /// The search as the API filters it.
  Map<String, dynamic> _search(Map<String, dynamic> query) {
    final all = part('search');
    final items = [
      for (final u in (all['items'] as List).cast<Map<String, dynamic>>())
        if ((query['purpose'] == null || u['purpose'] == query['purpose']) &&
            (query['bedrooms'] == null ||
                (u['bedrooms'] as num) >= (query['bedrooms'] as num)) &&
            (query['max_cents'] == null ||
                (u['price_cents'] as num) <= (query['max_cents'] as num)) &&
            (query['q'] == null || jsonEncode(u).contains('${query['q']}')))
          u,
    ];
    return {
      'items': items,
      'page': 1,
      'per_page': 20,
      'total': items.length,
      'total_pages': 1,
    };
  }
}
