import 'dart:math' as math;

typedef HsFakePoint = ({double lat, double lng});

/// 331 A home services company behind its app, for the tests and the app to
/// try: the hosted API's own answers (test/support/home_services/api.json,
/// written by platform/web/tests/unit/phase331-home-services-shots.test.ts)
/// and one request at a time going through its steps, by hand ([step]) or by
/// the clock ([auto]).
class HsFake {
  HsFake(
    Map<String, dynamic> all, {
    String language = 'en',
    this.auto = false,
    DateTime Function()? clock,
    this.road,
  }) : data = (all[language] as Map).cast<String, dynamic>(),
       arabic = language == 'ar',
       clock = clock ?? DateTime.now {
    for (final p in _all) {
      places[p['id'] as int] = _point(p['position'] as Map);
    }
  }

  final Map<String, dynamic> data;
  final bool arabic;
  final bool auto;
  final DateTime Function() clock;

  /// The streets between two places, when the map knows them.
  final List<HsFakePoint> Function(HsFakePoint from, HsFakePoint to)? road;
  final Map<int, HsFakePoint> places = {};
  final orders = <Map<String, dynamic>>[];
  final messages = <Map<String, dynamic>>[];

  /// What was sent, by its address.
  final sent = <(String, Object?)>[];

  /// The next answer fails with this.
  Object? problem;

  Map<String, dynamic> get config => copy(data['config']);

  static Map<String, dynamic> copy(Object? value) => {
    for (final e in (value! as Map).entries) '${e.key}': _deep(e.value),
  };
  static Object? _deep(Object? v) => switch (v) {
    Map() => copy(v),
    List() => [for (final x in v) _deep(x)],
    _ => v,
  };
  static HsFakePoint _point(Map<dynamic, dynamic> json) => (
    lat: (json['lat'] as num).toDouble(),
    lng: (json['lng'] as num).toDouble(),
  );
  static Map<String, dynamic> _json(HsFakePoint p) => {
    'lat': p.lat,
    'lng': p.lng,
  };

  List<Map<String, dynamic>> get _all =>
      ((data['home'] as Map)['nearest'] as List).cast();
  List<Map<String, dynamic>> get services =>
      ((data['home'] as Map)['services'] as List).cast();

  static double km(HsFakePoint a, HsFakePoint b) {
    final x = (b.lng - a.lng) * 111.32 * math.cos(a.lat * math.pi / 180);
    final y = (b.lat - a.lat) * 111.32;
    return math.sqrt(x * x + y * y);
  }

  static double _length(List<HsFakePoint> line) {
    var sum = 0.0;
    for (var i = 1; i < line.length; i++) {
      sum += km(line[i - 1], line[i]);
    }
    return sum;
  }

  /// `POST /maps/route`.
  ({double km, int minutes, List<HsFakePoint> points}) route(
    HsFakePoint from,
    HsFakePoint to,
  ) {
    final line = road?.call(from, to) ?? [from, to];
    final far = _length(line);
    return (km: far, minutes: (far / 8 * 60).round() + 2, points: line);
  }

  Map<String, dynamic> _pro(int id, [HsFakePoint? at]) {
    final way = at == null ? null : route(places[id]!, at);
    return {
      ...copy(_all.firstWhere((p) => p['id'] == id)),
      'position': _json(places[id]!),
      'distance_km': way == null ? null : (way.km * 100).round() / 100,
      'minutes': way?.minutes,
      'by_road': road != null,
    };
  }

  List<Map<String, dynamic>> _near(HsFakePoint? at, [int? service]) =>
      [
        for (final p in _all)
          if (service == null || (p['service_ids'] as List).contains(service))
            _pro(p['id'] as int, at),
      ]..sort(
        (a, b) => at == null
            ? 0
            : (a['distance_km'] as num).compareTo(b['distance_km'] as num),
      );

  static HsFakePoint? _asked(Map<String, dynamic>? query) =>
      query?['lat'] == null ? null : _point(query!);

  Map<String, dynamic> _page(List<Object?> items) => {
    'items': items,
    'page': 1,
    'per_page': 30,
    'total': items.length,
    'total_pages': 1,
  };

  Object? answer(
    String method,
    String path,
    Map<String, dynamic>? query,
    Object? body,
  ) {
    if (method != 'GET') sent.add(('$method $path', body));
    if (problem case final p?) {
      problem = null;
      // ignore: only_throw_errors
      throw p;
    }
    final at = _asked(query);
    final parts = path.split('/').skip(1).toList();
    switch (path) {
      case '/home-services/home':
        return {
          ...copy(data['home']),
          'services': [
            for (final s in services)
              {...copy(s), 'nearest': _near(at, s['id'] as int).firstOrNull},
          ],
          'nearest': _near(at),
        };
      case '/home-services/pros':
        return _page(_near(at, query?['service_id'] as int?));
      case '/me/home-services/orders' when method == 'POST':
        return _ask((body! as Map).cast());
      case '/me/home-services/orders':
        orders.forEach(_tick);
        return _page([
          for (final o in orders.reversed)
            if (query?['live'] == null || _live(o)) _shown(o),
        ]);
    }
    if (path.startsWith('/home-services/pros/')) {
      final id = int.parse(parts.last);
      return {...copy((data['pros'] as Map)['$id']), ..._pro(id, at)};
    }
    if (path.startsWith('/me/home-services/orders/')) {
      final order = orders.firstWhere((o) => '${o['id']}' == parts[3]);
      _tick(order);
      final sent = (body as Map?)?.cast<String, dynamic>() ?? const {};
      switch (parts.length > 4 ? parts[4] : '') {
        case 'choose':
          final offer = (order['offers'] as List)
              .cast<Map<String, dynamic>>()
              .firstWhere((o) => o['id'] == sent['offer_id']);
          _choose(order, offer);
        case 'cancel':
          order
            ..['status'] = 'cancelled'
            ..['cancelled_by'] = 'customer'
            ..['cancellable'] = false;
        case 'rating':
          order
            ..['rating'] = {'stars': sent['stars'], 'text': sent['text']}
            ..['ratable'] = false;
        case 'complaint':
          order['complaint'] = {
            'id': 1,
            'text': sent['text'],
            'status': 'open',
            'reply': null,
            'created_at': _now,
          };
        case 'warranty':
          final again = {
            ...copy(order),
            'id': orders.length + 1,
            'reference': 'H-${2001 + orders.length}',
            'warranty_of': order['id'],
            'price': {'amount': '0.00', 'formatted': '0'},
            'rating': null,
            'warranty': null,
            'complaint': null,
            'last_message_id': null,
          };
          orders.add(again);
          _to(again, 'chosen');
          return _shown(again);
        case 'messages' when method == 'POST':
          final made = _say(order, 'customer', '${sent['text']}');
          if (auto) {
            order['reply_at'] = clock().add(const Duration(seconds: 3));
          }
          return made;
        case 'messages':
          final after = query?['after'] as int? ?? 0;
          return {
            'you': 'customer',
            'open': _busy(order),
            'items': [
              for (final m in messages)
                if (m['order'] == order['id'] && (m['id'] as int) > after) m,
            ],
          };
      }
      return _shown(order);
    }
    return const <String, dynamic>{};
  }

  String get _now => clock().toUtc().toIso8601String();
  static const _way = ['chosen', 'on_the_way', 'arrived', 'working'];
  static bool _busy(Map<String, dynamic> o) => _way.contains(o['status']);
  static bool _live(Map<String, dynamic> o) =>
      o['status'] == 'open' || _busy(o);

  Map<String, dynamic> _say(
    Map<String, dynamic> order,
    String from,
    String text,
  ) {
    final made = {
      'id': messages.length + 1,
      'order': order['id'],
      'from': from,
      'text': text,
      'at': _now,
    };
    messages.add(made);
    order['last_message_id'] = made['id'];
    return made;
  }

  Map<String, dynamic> _ask(Map<String, dynamic> body) {
    final service = services.firstWhere((s) => s['id'] == body['service_id']);
    final order = {
      ...copy((data['steps'] as Map)['open']),
      'id': orders.length + 1,
      'reference': 'H-${2001 + orders.length}',
      'service': copy(service)..remove('nearest'),
      'problem': body['problem'],
      'note': body['note'],
      'place': copy(body['place']),
      'at': body['at'],
      'payment': body['payment'],
      'created_at': _now,
      'expires_at': clock()
          .add(const Duration(minutes: 30))
          .toUtc()
          .toIso8601String(),
      'since': clock(),
      'wanted': body['pro_id'],
    };
    orders.add(order);
    return _shown(order);
  }

  /// The prices that come: the nearest who do it, and whoever was asked for.
  List<Map<String, dynamic>> _prices(Map<String, dynamic> order) {
    final home = _point(order['place'] as Map);
    final near = _near(home, (order['service'] as Map)['id'] as int);
    final wanted = near.where((p) => p['id'] == order['wanted']).firstOrNull;
    final who = [?wanted, ...near.where((p) => p != wanted)].take(3).toList()
      ..sort(
        (a, b) => (a['distance_km'] as num).compareTo(b['distance_km'] as num),
      );
    const prices = [220, 250, 190], days = [14, 30, 30];
    final like =
        (((data['steps'] as Map)['priced'] as Map)['offers'] as List).first
            as Map;
    final pattern = (like['price'] as Map)['formatted'] as String;
    return [
      for (final (i, pro) in who.indexed)
        {
          'id': (order['id'] as int) * 10 + i,
          'price': {
            'amount': '${prices[i]}.00',
            'formatted': pattern.replaceFirst('220', '${prices[i]}'),
          },
          'minutes': (pro['minutes'] as int) + 4,
          'warranty_days': days[i],
          'note': null,
          'pro': pro,
        },
    ];
  }

  void _choose(Map<String, dynamic> order, Map<String, dynamic> offer) {
    order
      ..['pro'] = copy(offer['pro'])
      ..['price'] = copy(offer['price'])
      ..['days'] = offer['warranty_days']
      ..['offers'] = <Object?>[];
    _to(order, 'chosen');
  }

  void _to(Map<String, dynamic> order, String status) {
    final done = status == 'done';
    order
      ..['status'] = status
      ..['since'] = clock()
      ..['cancellable'] = status != 'working' && !done
      ..['expires_at'] = null
      ..['paid'] = done
      ..['ratable'] = done;
    final pro = (order['pro'] as Map).cast<String, dynamic>();
    pro['phone'] = done ? null : '+447700900102';
    pro['live'] = null;
    if (status == 'on_the_way') {
      pro['live'] = {..._json(places[pro['id']]!), 'at': _now};
    }
    if (done && order['warranty_of'] == null) {
      final days = order['days'] as int;
      order['warranty'] = {
        'days': days,
        'until': clock().add(Duration(days: days)).toUtc().toIso8601String(),
        'open': true,
      };
    }
  }

  /// By hand: [count] prices there, or the job at its next [status].
  void step(Map<String, dynamic> order, {int? count, String? status}) {
    if (count != null) order['offers'] = _prices(order).take(count).toList();
    if (status != null) _to(order, status);
  }

  /// How long the way takes in the app to try, in seconds.
  static const wayTakes = 45;

  void _tick(Map<String, dynamic> order) {
    if (!auto || !_live(order)) return;
    final since = clock().difference(order['since'] as DateTime).inMilliseconds;
    final seconds = since / 1000;
    if (order['reply_at'] case final DateTime at when clock().isAfter(at)) {
      order['reply_at'] = null;
      _say(
        order,
        'pro',
        arabic ? 'تمام، وصلتني. شكرًا لك.' : 'Got it, thank you.',
      );
    }
    switch (order['status']) {
      case 'open':
        final count = seconds < 2.5
            ? 0
            : seconds < 5
            ? 1
            : seconds < 9
            ? 2
            : 3;
        order['offers'] = _prices(order).take(count).toList();
      case 'chosen' when seconds > 5:
        _to(order, 'on_the_way');
      case 'on_the_way' when seconds > wayTakes:
        _to(order, 'arrived');
      case 'on_the_way':
        final pro = (order['pro'] as Map).cast<String, dynamic>();
        final line = route(
          places[pro['id']]!,
          _point(order['place'] as Map),
        ).points;
        var left = _length(line) * seconds / wayTakes;
        var here = line.last;
        for (var i = 1; i < line.length; i++) {
          final part = km(line[i - 1], line[i]);
          if (left <= part && part > 0) {
            final t = left / part;
            here = (
              lat: line[i - 1].lat + (line[i].lat - line[i - 1].lat) * t,
              lng: line[i - 1].lng + (line[i].lng - line[i - 1].lng) * t,
            );
            break;
          }
          left -= part;
        }
        pro['live'] = {..._json(here), 'at': _now};
      case 'arrived' when seconds > 7:
        _to(order, 'working');
      case 'working' when seconds > 9:
        _to(order, 'done');
    }
  }

  Map<String, dynamic> _shown(Map<String, dynamic> order) => copy(
    {...order}
      ..remove('since')
      ..remove('reply_at')
      ..remove('wanted')
      ..remove('days'),
  );
}

/// 331 The same company from a professional's side: the requests near them,
/// a price sent and taken, each step of the job and what it left them.
class HsProFake extends HsFake {
  HsProFake(
    super.all, {
    super.language,
    super.auto,
    super.clock,
    super.road,
    this.status = 'active',
  }) {
    final pro = data['pro'] as Map;
    me = HsFake.copy((pro['me'] as Map)['pro']);
    steps = HsFake.copy(pro['jobs']);
    near = [for (final j in pro['near'] as List) HsFake.copy(j)];
    earnings = HsFake.copy(pro['earnings']);
  }

  /// Null: nobody here yet, who may apply.
  String? status;
  late Map<String, dynamic> me;
  late final Map<String, dynamic> steps;
  late final List<Map<String, dynamic>> near;
  late final Map<String, dynamic> earnings;
  final jobs = <Map<String, dynamic>>[];
  DateTime? _applied;

  Map<String, dynamic> get _me => {
    'pro': status == null ? null : {...me, 'status': status},
    'can_join': status == null,
  };

  void _clock() {
    if (!auto) return;
    if (status == 'waiting' &&
        clock().difference(_applied!) > const Duration(seconds: 8)) {
      status = 'active';
    }
    for (final job in [...near]) {
      if (job['since'] case final DateTime since
          when job['offer'] != null &&
              clock().difference(since) > const Duration(seconds: 5)) {
        choose(job);
      }
    }
  }

  /// The customer takes the price.
  void choose(Map<String, dynamic> job) {
    near.remove(job);
    final given = HsFake.copy(steps['chosen']);
    final price = HsFake.copy((job['offer'] as Map)['price']);
    jobs.insert(0, {
      ...given,
      for (final key in [
        'id',
        'reference',
        'service',
        'problem',
        'distance_km',
        'minutes',
      ])
        key: job[key],
      'offer': null,
      'price': price,
      'yours': _money(double.parse(price['amount'] as String) * 0.9),
      'place': {
        ...given['place'] as Map<String, dynamic>,
        ...HsFake._json(
          places[-(job['id'] as int)] ?? HsFake._point(job['place'] as Map),
        ),
      },
    });
  }

  Map<String, dynamic> _money(double amount) {
    final like =
        ((steps['chosen'] as Map)['price'] as Map)['formatted'] as String;
    return {
      'amount': amount.toStringAsFixed(2),
      'formatted': like.replaceFirst('250', '${amount.round()}'),
    };
  }

  Map<String, dynamic> _job(Map<String, dynamic> job) {
    final at = HsFake._point(job['place'] as Map);
    final way = route(HsFake._point(me['base'] as Map), at);
    return HsFake.copy(
      {
        ...job,
        'distance_km': (way.km * 100).round() / 100,
        'minutes': way.minutes,
      }..remove('since'),
    );
  }

  @override
  Object? answer(
    String method,
    String path,
    Map<String, dynamic>? query,
    Object? body,
  ) {
    if (!path.startsWith('/me/home-services/')) {
      return super.answer(method, path, query, body);
    }
    if (method != 'GET') sent.add(('$method $path', body));
    _clock();
    final part = path.split('/').skip(3).toList();
    final said = (body as Map?)?.cast<String, dynamic>() ?? const {};
    if (path == '/me/home-services/pro') {
      if (method == 'POST') {
        status = 'waiting';
        _applied = clock();
      }
      if (method != 'GET') {
        me = {
          ...me,
          'name': ?said['name'],
          'online': ?said['online'],
          'service_ids': ?said['service_ids'],
          'bio': ?said['bio'],
          'radius_km': ?said['radius_km'],
          'base': ?said['base'],
        };
      }
      return HsFake.copy(_me);
    }
    if (path == '/me/home-services/orders') return _page(const []);
    if (part.first == 'orders' && part.last == 'messages') {
      final job = jobs.firstWhere((j) => '${j['id']}' == part[1]);
      if (method == 'POST') return _say(job, 'pro', '${said['text']}');
      final after = query?['after'] as int? ?? 0;
      return {
        'you': 'pro',
        'open': HsFake._busy(job),
        'items': [
          for (final m in messages)
            if (m['order'] == job['id'] && (m['id'] as int) > after) m,
        ],
      };
    }
    if (part.length < 2) return const <String, dynamic>{};
    if (part[1] == 'position') return {'kept': true};
    if (part[1] == 'earnings') return HsFake.copy(earnings);
    if (part[1] != 'orders') return const <String, dynamic>{};
    if (part.length == 2) {
      return {
        'near': me['online'] == true
            ? [for (final j in near) _job(j)]
            : const <Object?>[],
        'jobs': [
          for (final j in jobs)
            if (HsFake._busy(j)) _job(j),
        ],
        'past': [
          for (final j in jobs)
            if (!HsFake._busy(j)) _job(j),
        ],
      };
    }
    final job = [...near, ...jobs].firstWhere((j) => '${j['id']}' == part[2]);
    switch (part.length > 3 ? part[3] : '') {
      case 'offer' when method == 'DELETE':
        job['offer'] = null;
      case 'offer':
        job
          ..['since'] = clock()
          ..['offer'] = {
            'price': _money(double.parse('${said['price']}')),
            'minutes': said['minutes'],
            'warranty_days': said['warranty_days'],
            'note': said['note'],
          };
      case 'pass':
        near.remove(job);
      case 'status':
        job['status'] = said['status'];
        if (said['status'] == 'done') {
          job['paid'] = true;
          (job['customer'] as Map)['phone'] = null;
        }
    }
    return _job(job);
  }
}
