import 'dart:convert';
import 'dart:math' as math;

import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/api/api_exception.dart';
import '../../../core/api/models/models.dart';
import '../../../core/auth/auth_controller.dart';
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
