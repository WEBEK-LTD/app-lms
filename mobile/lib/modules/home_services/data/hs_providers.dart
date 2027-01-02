import 'dart:convert';
import 'dart:math' as math;

import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/api/api_exception.dart';
import '../../../core/api/models/models.dart';
import '../../../core/auth/auth_controller.dart';
import '../../../core/config/build_config_data.dart';
import '../../../core/data/paged_controller.dart';
import '../../../core/gate/app_gate.dart';
import '../../../core/l10n/language.dart';
import '../../../core/providers.dart';
import '../../../core/storage/local_settings.dart'
    show sharedPreferencesProvider;
import '../../chat/data/chat_api.dart';
import 'hs_api.dart';

/// 331 What the home services company's screens share.

final hsConfigProvider = Provider<HsConfig>((ref) {
  final gate = ref.watch(appGateProvider);
  final config = gate is GateReady ? gate.config.homeServices : null;
  return config ?? const HsConfig();
});

final hsApiProvider = Provider<HsApi>(
  (ref) => HsApi(ref.watch(yallappApiProvider)),
);

/// The photos of a problem or of earlier work. Replaced in tests.
final hsUploadsProvider = Provider<ChunkedUploads>(
  (ref) => HsUploads(ref.watch(yallappApiProvider), MediaGate.standalone()),
);

final _signedInProvider = Provider<bool>(
  (ref) => ref.watch(authControllerProvider.select((s) => s.isSignedIn)),
);

/// How far apart two places are, in kilometres, as the crow flies.
double hsKm(HsPoint a, HsPoint b) {
  double rad(double d) => d * math.pi / 180;
  final dLat = rad(b.lat - a.lat), dLng = rad(b.lng - a.lng);
  final h =
      math.pow(math.sin(dLat / 2), 2) +
      math.cos(rad(a.lat)) *
          math.cos(rad(b.lat)) *
          math.pow(math.sin(dLng / 2), 2);
  return 12742 * math.asin(math.min(1, math.sqrt(h)));
}

const _placeKey = 'hs_place';

/// The customer's address, kept on the phone between launches: whoever is
/// nearest is nearest to it.
class HsPlaceController extends Notifier<HsPlace?> {
  @override
  HsPlace? build() {
    final raw = ref.read(sharedPreferencesProvider).getString(_placeKey);
    if (raw == null) return null;
    try {
      return HsPlace.fromJson(jsonDecode(raw) as Map<String, dynamic>);
    } on Object {
      return null;
    }
  }

  Future<void> set(HsPlace place) async {
    state = place;
    await ref
        .read(sharedPreferencesProvider)
        .setString(
          _placeKey,
          jsonEncode({
            'address': place.address,
            'details': place.details,
            'lat': place.at.lat,
            'lng': place.at.lng,
          }),
        );
  }
}

final hsPlaceProvider = NotifierProvider<HsPlaceController, HsPlace?>(
  HsPlaceController.new,
);

final hsFrontProvider = FutureProvider<HsFront>((ref) {
  ref.watch(appLanguageProvider);
  final at = ref.watch(hsPlaceProvider.select((place) => place?.at));
  return ref.watch(hsApiProvider).front(at);
});

final hsProProvider = FutureProvider.autoDispose.family<HsProPage, int>((
  ref,
  id,
) {
  ref.watch(appLanguageProvider);
  return ref
      .watch(hsApiProvider)
      .pro(id, ref.watch(hsPlaceProvider.select((place) => place?.at)));
});

/// The streets between two places; null when the map knows none (the
/// screens draw a straight dotted line then).
final hsRoadProvider = FutureProvider.autoDispose
    .family<TaxiRoute?, (HsPoint, HsPoint)>((ref, ends) async {
      if (!ref.watch(hsConfigProvider).map.routes) return null;
      try {
        final road = await ref
            .watch(yallappApiProvider)
            .getTaxiRoute(ends.$1, ends.$2);
        return road.points.length < 2 ? null : road;
      } on ApiException {
        return null;
      }
    });

/// Someone's way along the streets as they move.
class HsWay {
  /// Where the streets were last asked from: again only once they went a
  /// good part of the way.
  HsPoint? _asked;

  HsPoint from(HsPoint now) {
    final asked = _asked;
    if (asked == null || hsKm(asked, now) > 0.5) return _asked = now;
    return asked;
  }

  /// What is left of [line] from where they are.
  static List<HsPoint> left(List<HsPoint> line, HsPoint now) {
    if (line.length < 2) return line;
    final near = line.map((p) => hsKm(p, now)).reduce(math.min);
    // Streets that pass the same corner twice: they are on the later one.
    final best = line.lastIndexWhere((p) => hsKm(p, now) < near + 0.02);
    return [now, ...line.skip(math.min(best + 1, line.length - 1))];
  }

  static double length(List<HsPoint> line) {
    var km = 0.0;
    for (var i = 1; i < line.length; i++) {
      km += hsKm(line[i - 1], line[i]);
    }
    return km;
  }
}

/// What is being asked for, until it is sent: signing in on the way doesn't
/// lose it.
class HsDraftController extends Notifier<HsDraft?> {
  @override
  HsDraft? build() => null;

  void set(HsDraft? draft) => state = draft;
}

final hsDraftProvider = NotifierProvider<HsDraftController, HsDraft?>(
  HsDraftController.new,
);

/// The person's own requests, page by page.
class HsOrdersController extends PagedController<HsOrder> {
  @override
  PagedState<HsOrder> build() {
    ref
      ..watch(_signedInProvider)
      ..watch(appLanguageProvider);
    return super.build();
  }

  @override
  Future<Paged<HsOrder>> fetch(int page) =>
      ref.read(hsApiProvider).orders(page: page);
}

final hsOrdersProvider =
    NotifierProvider.autoDispose<HsOrdersController, PagedState<HsOrder>>(
      HsOrdersController.new,
    );

final hsOrderProvider = FutureProvider.autoDispose.family<HsOrder, int>((
  ref,
  id,
) {
  ref.watch(appLanguageProvider);
  return ref.watch(hsApiProvider).order(id);
});

/// How often a request is looked at again: while prices come in, while
/// someone is on the way, and otherwise.
Duration hsLookEvery(HsStatus? status) => switch (status) {
  HsStatus.open || null => const Duration(seconds: 4),
  HsStatus.onTheWay => const Duration(seconds: 5),
  HsStatus.chosen => const Duration(seconds: 8),
  _ => const Duration(seconds: 15),
};

/// The request under way, for the bar over the home: the newest one.
final hsLiveProvider = FutureProvider.autoDispose<HsOrder?>((ref) async {
  if (!ref.watch(_signedInProvider)) return null;
  ref.watch(appLanguageProvider);
  final live = await ref.watch(hsApiProvider).orders(live: true);
  return live.items.firstOrNull;
});

// The professional.

/// Who the signed-in person is in the company's work; null signed out.
final hsMeProvider = FutureProvider<HsMeAnswer?>((ref) async {
  if (!ref.watch(_signedInProvider)) return null;
  ref.watch(appLanguageProvider);
  return ref.watch(hsApiProvider).me();
});

/// The requests near them, their jobs and what they did.
final hsJobsProvider = FutureProvider.autoDispose<HsJobs>((ref) {
  ref
    ..watch(appLanguageProvider)
    // Further, or off: other requests.
    ..watch(
      hsMeProvider.select((me) {
        final it = me.value?.me;
        return (it?.pro.online, it?.radiusKm, it?.base);
      }),
    );
  return ref.watch(hsApiProvider).jobs();
});

final hsJobProvider = FutureProvider.autoDispose.family<HsJob, int>((ref, id) {
  ref.watch(appLanguageProvider);
  return ref.watch(hsApiProvider).job(id);
});

final hsEarningsProvider = FutureProvider.autoDispose<HsEarnings>((ref) {
  ref.watch(appLanguageProvider);
  return ref.watch(hsApiProvider).earnings();
});

/// Papers only the company sees. Replaced in tests.
final hsPapersProvider = Provider<ChunkedUploads>(
  (ref) => HsUploads(
    ref.watch(yallappApiProvider),
    MediaGate.standalone(),
    private: true,
  ),
);

/// 331 This build is the company's app for its professionals: their work,
/// their jobs, their money and their account only.
final hsProAppProvider = Provider<bool>((ref) {
  final build = ref.watch(appEnvironmentProvider).build;
  return build.appType == AppType.homeServices && build.role == AppRole.driver;
});
