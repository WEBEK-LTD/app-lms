import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/api/api_exception.dart';
import '../../../core/api/models/models.dart';
import '../../../core/auth/auth_controller.dart';
import '../../../core/data/paged_controller.dart';
import '../../../core/gate/app_gate.dart';
import '../../../core/l10n/l10n.dart';
import '../../../core/l10n/language.dart';
import '../../../core/providers.dart';
import '../../chat/data/chat_api.dart';
import 'showroom_api.dart';

/// 260 What the car showroom's screens share: the showroom's choices
/// (`Config.showroom`), the API, and the lists.

final showroomConfigProvider = Provider<ShowroomConfig>((ref) {
  final gate = ref.watch(appGateProvider);
  final config = gate is GateReady ? gate.config.showroom : null;
  return config ??
      const ShowroomConfig(currency: 'USD', place: ShowroomPlace());
});

final showroomApiProvider = Provider<ShowroomApi>(
  (ref) => ShowroomApi(ref.watch(yallappApiProvider)),
);

/// The photos of a car to sell. Replaced in tests.
final showroomUploadsProvider = Provider<ChunkedUploads>(
  (ref) =>
      ShowroomUploads(ref.watch(yallappApiProvider), MediaGate.standalone()),
);

/// Signed-in state, so lists reload (with `saved`) on sign-in and out.
final _signedInProvider = Provider<bool>(
  (ref) => ref.watch(authControllerProvider.select((s) => s.isSignedIn)),
);

/// The search's choices, for the cars for sale or for rent (null: all).
final showroomFiltersProvider = FutureProvider.autoDispose
    .family<ShowroomFilters, ShowroomListing?>((ref, listing) {
      ref.watch(appLanguageProvider);
      return ref.watch(showroomApiProvider).filters(listing: listing);
    });

/// One search's cars, page by page.
class ShowroomCarsController extends PagedController<ShowroomCar> {
  ShowroomCarsController(this.query);

  final ShowroomQuery query;

  @override
  PagedState<ShowroomCar> build() {
    ref.watch(_signedInProvider);
    return super.build();
  }

  @override
  Future<Paged<ShowroomCar>> fetch(int page) =>
      ref.read(showroomApiProvider).cars(query, page: page);
}

final showroomCarsProvider = NotifierProvider.autoDispose
    .family<ShowroomCarsController, PagedState<ShowroomCar>, ShowroomQuery>(
      ShowroomCarsController.new,
    );

/// A car's page.
final showroomCarProvider = FutureProvider.autoDispose
    .family<ShowroomCarDetail, int>((ref, id) {
      ref
        ..watch(_signedInProvider)
        ..watch(appLanguageProvider);
      return ref.watch(showroomApiProvider).car(id);
    });

/// A car for rent's taken days, as far ahead as rentals may start.
final showroomAvailabilityProvider = FutureProvider.autoDispose
    .family<ShowroomAvailability, int>((ref, id) {
      final ahead = ref.watch(showroomConfigProvider).rentals?.daysAhead ?? 90;
      final now = DateTime.now();
      final to = DateTime(now.year, now.month, now.day + ahead + 31);
      return ref.watch(showroomApiProvider).availability(id, to: to);
    });

/// A day's test-drive times for a car.
final showroomSlotsProvider = FutureProvider.autoDispose
    .family<ShowroomSlots, ({int car, DateTime day})>(
      (ref, key) =>
          ref.watch(showroomApiProvider).testDriveSlots(key.car, key.day),
    );

/// The saved cars of the person signed in (none when signed out).
final showroomSavedProvider = FutureProvider.autoDispose<List<ShowroomCar>>((
  ref,
) {
  if (!ref.watch(_signedInProvider)) return const [];
  ref.watch(appLanguageProvider);
  return ref.watch(showroomApiProvider).saved();
});

/// Hearts the person toggled, by car ID, over what the server last sent. A
/// toggle shows at once and is undone if the server refuses it.
final showroomSavedOverridesProvider =
    NotifierProvider<ShowroomSavedOverrides, Map<int, bool>>(
      ShowroomSavedOverrides.new,
    );

class ShowroomSavedOverrides extends Notifier<Map<int, bool>> {
  @override
  Map<int, bool> build() {
    ref.watch(_signedInProvider);
    return const {};
  }

  /// Saves or stops saving [id]. Throws [ApiException] after undoing the
  /// change when the server refuses.
  Future<void> toggle(int id, {required bool current}) async {
    final next = !current;
    state = {...state, id: next};
    try {
      await ref.read(showroomApiProvider).save(id, next);
      ref.invalidate(showroomSavedProvider);
    } on ApiException {
      if (ref.mounted) state = {...state, id: current};
      rethrow;
    }
  }
}

abstract class _MineController<T> extends PagedController<T> {
  @override
  PagedState<T> build() {
    if (!ref.watch(_signedInProvider)) return PagedState<T>(page: 1);
    return super.build();
  }
}

class ShowroomRentalsController extends _MineController<ShowroomRental> {
  @override
  Future<Paged<ShowroomRental>> fetch(int page) =>
      ref.read(showroomApiProvider).rentals(page: page);
}

class ShowroomTestDrivesController extends _MineController<ShowroomTestDrive> {
  @override
  Future<Paged<ShowroomTestDrive>> fetch(int page) =>
      ref.read(showroomApiProvider).testDrives(page: page);
}

class ShowroomSellRequestsController
    extends _MineController<ShowroomSellRequest> {
  @override
  Future<Paged<ShowroomSellRequest>> fetch(int page) =>
      ref.read(showroomApiProvider).sellRequests(page: page);
}

class ShowroomInquiriesController extends _MineController<ShowroomInquiry> {
  @override
  Future<Paged<ShowroomInquiry>> fetch(int page) =>
      ref.read(showroomApiProvider).inquiries(page: page);
}

/// The person's rentals, test drives, cars offered and inquiries, newest
/// first.
final showroomRentalsProvider =
    NotifierProvider.autoDispose<
      ShowroomRentalsController,
      PagedState<ShowroomRental>
    >(ShowroomRentalsController.new);

final showroomTestDrivesProvider =
    NotifierProvider.autoDispose<
      ShowroomTestDrivesController,
      PagedState<ShowroomTestDrive>
    >(ShowroomTestDrivesController.new);

final showroomSellRequestsProvider =
    NotifierProvider.autoDispose<
      ShowroomSellRequestsController,
      PagedState<ShowroomSellRequest>
    >(ShowroomSellRequestsController.new);

final showroomInquiriesProvider =
    NotifierProvider.autoDispose<
      ShowroomInquiriesController,
      PagedState<ShowroomInquiry>
    >(ShowroomInquiriesController.new);

final showroomRentalProvider = FutureProvider.autoDispose
    .family<ShowroomRental, int>(
      (ref, id) => ref.watch(showroomApiProvider).rental(id),
    );

final showroomSellRequestProvider = FutureProvider.autoDispose
    .family<ShowroomSellRequest, int>(
      (ref, id) => ref.watch(showroomApiProvider).sellRequest(id),
    );

/// One test drive (the API lists them; a notification opens one): among the
/// person's latest 50.
final showroomTestDriveProvider = FutureProvider.autoDispose
    .family<ShowroomTestDrive, int>((ref, id) async {
      final page = await ref
          .watch(showroomApiProvider)
          .testDrives(perPage: 50);
      final found = page.items.where((t) => t.id == id).firstOrNull;
      if (found == null) throw _notFound();
      return found;
    });

/// One inquiry, among the person's latest 50.
final showroomInquiryProvider = FutureProvider.autoDispose
    .family<ShowroomInquiry, int>((ref, id) async {
      final page = await ref.watch(showroomApiProvider).inquiries(perPage: 50);
      final found = page.items.where((i) => i.id == id).firstOrNull;
      if (found == null) throw _notFound();
      return found;
    });

ApiException _notFound() => ApiException(
  statusCode: 404,
  code: 'not_found',
  message: currentL10n.showroomNotFound,
);

/// A rental's price for the days and extras chosen (anyone can ask).
final showroomQuoteProvider = FutureProvider.autoDispose
    .family<ShowroomQuote, ShowroomRentalAsk>(
      (ref, ask) => ref.watch(showroomApiProvider).quote(ask),
    );
