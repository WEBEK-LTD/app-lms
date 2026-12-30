import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/api/api_exception.dart';
import '../../../core/api/models/json.dart';
import '../../../core/api/models/models.dart';
import '../../../core/api/yallapp_api.dart';
import '../../../core/auth/auth_controller.dart';
import '../../../core/data/paged_controller.dart';
import '../../../core/gate/app_gate.dart';
import '../../../core/l10n/language.dart';
import '../../../core/providers.dart';

/// 310 The real estate company's endpoints of the hosted API, typed (tag
/// Realty in docs/api/openapi.yaml), and what its screens share.
class RealtyApi {
  const RealtyApi(this.api);

  final YallappApi api;

  Future<Json> _send(
    String method,
    String path, {
    Map<String, dynamic>? query,
    Object? body,
    bool signedIn = true,
  }) async => asJson(
    await api.realty(
          method,
          path,
          query: query,
          body: body,
          signedIn: signedIn,
        ) ??
        const <String, dynamic>{},
  );

  Future<RealtyFront> front() async =>
      RealtyFront.fromJson(await _send('GET', '/realty/home', signedIn: false));

  Future<RealtyProjectDetail> project(int id) async =>
      RealtyProjectDetail.fromJson(
        await _send('GET', '/realty/projects/$id', signedIn: false),
      );

  Future<RealtyUnitDetail> unit(int id) async => RealtyUnitDetail.fromJson(
    await _send('GET', '/realty/units/$id', signedIn: false),
  );

  Future<Paged<RealtyUnit>> search(RealtyQuery query, {int page = 1}) async =>
      Paged.fromJson(
        await _send(
          'GET',
          '/realty/search',
          query: query.toQuery(page: page),
          signedIn: false,
        ),
        RealtyUnit.fromJson,
      );

  Future<List<RealtyDay>> days() async => listOf(
    await _send('GET', '/realty/slots', signedIn: false),
    'days',
    RealtyDay.fromJson,
  );

  Future<RealtyMine> mine() async =>
      RealtyMine.fromJson(await _send('GET', '/me/realty'));

  Future<List<RealtyUnit>> saved() async => listOf(
    await _send('GET', '/me/realty/saved'),
    'items',
    RealtyUnit.fromJson,
  );

  Future<void> save(int id, bool saved) => api.realty(
    saved ? 'PUT' : 'DELETE',
    '/me/realty/saved/$id',
    signedIn: true,
  );

  Future<void> ask(String message, {int? unit, int? project}) => _send(
    'POST',
    '/me/realty/questions',
    body: {'message': message, 'unit_id': ?unit, 'project_id': ?project},
  );

  Future<RealtyVisit> book({
    required String date,
    required String time,
    int? unit,
    int? project,
    String? note,
  }) async => RealtyVisit.fromJson(
    await _send(
      'POST',
      '/me/realty/viewings',
      body: {
        'date': date,
        'time': time,
        'unit_id': ?unit,
        'project_id': ?project,
        'note': ?note,
      },
    ),
  );

  Future<RealtyVisit> cancelVisit(int id) async => RealtyVisit.fromJson(
    await _send('POST', '/me/realty/viewings/$id/cancel'),
  );

  Future<RealtyContract> sign(int id, String name) async =>
      RealtyContract.fromJson(
        await _send(
          'POST',
          '/me/realty/contracts/$id/sign',
          body: {'agree': true, 'name': name},
        ),
      );
}

final realtyConfigProvider = Provider<RealtyConfig>((ref) {
  final gate = ref.watch(appGateProvider);
  final config = gate is GateReady ? gate.config.realty : null;
  return config ?? const RealtyConfig(currency: 'USD');
});

final realtyApiProvider = Provider<RealtyApi>(
  (ref) => RealtyApi(ref.watch(yallappApiProvider)),
);

/// Signed-in state, so lists reload (with `saved`) on sign-in and out.
final _signedInProvider = Provider<bool>(
  (ref) => ref.watch(authControllerProvider.select((s) => s.isSignedIn)),
);

final realtyFrontProvider = FutureProvider<RealtyFront>((ref) {
  ref
    ..watch(_signedInProvider)
    ..watch(appLanguageProvider);
  return ref.watch(realtyApiProvider).front();
});

final realtyProjectProvider = FutureProvider.autoDispose
    .family<RealtyProjectDetail, int>((ref, id) {
      ref.watch(appLanguageProvider);
      return ref.watch(realtyApiProvider).project(id);
    });

final realtyUnitProvider = FutureProvider.autoDispose
    .family<RealtyUnitDetail, int>((ref, id) {
      ref
        ..watch(_signedInProvider)
        ..watch(appLanguageProvider);
      return ref.watch(realtyApiProvider).unit(id);
    });

final realtyDaysProvider = FutureProvider.autoDispose<List<RealtyDay>>(
  (ref) => ref.watch(realtyApiProvider).days(),
);

/// The person's visits and contracts; null when signed out.
final realtyMineProvider = FutureProvider.autoDispose<RealtyMine?>((ref) async {
  if (!ref.watch(_signedInProvider)) return null;
  return ref.watch(realtyApiProvider).mine();
});

final realtySavedProvider = FutureProvider.autoDispose<List<RealtyUnit>?>((
  ref,
) async {
  if (!ref.watch(_signedInProvider)) return null;
  ref.watch(appLanguageProvider);
  return ref.watch(realtyApiProvider).saved();
});

/// One search's homes, page by page.
class RealtySearchController extends PagedController<RealtyUnit> {
  RealtySearchController(this.query);

  final RealtyQuery query;

  @override
  PagedState<RealtyUnit> build() {
    ref.watch(_signedInProvider);
    return super.build();
  }

  @override
  Future<Paged<RealtyUnit>> fetch(int page) =>
      ref.read(realtyApiProvider).search(query, page: page);
}

final realtySearchProvider = NotifierProvider.autoDispose
    .family<RealtySearchController, PagedState<RealtyUnit>, RealtyQuery>(
      RealtySearchController.new,
    );

/// Hearts the person toggled, by home, over what the server last sent. One
/// shows at once and is undone if the server refuses it.
final realtyHeartsProvider = NotifierProvider<RealtyHearts, Map<int, bool>>(
  RealtyHearts.new,
);

class RealtyHearts extends Notifier<Map<int, bool>> {
  @override
  Map<int, bool> build() {
    ref.watch(_signedInProvider);
    return const {};
  }

  Future<void> toggle(int id, {required bool current}) async {
    state = {...state, id: !current};
    try {
      await ref.read(realtyApiProvider).save(id, !current);
      ref.invalidate(realtySavedProvider);
    } on ApiException {
      if (ref.mounted) state = {...state, id: current};
      rethrow;
    }
  }
}
