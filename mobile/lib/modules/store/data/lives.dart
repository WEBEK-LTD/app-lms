import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/api/api_exception.dart';
import '../../../core/api/models/models.dart';
import '../../../core/auth/auth_controller.dart';
import '../../../core/providers.dart';

/// 289.17 The shop's lives (`GET /store/lives`), asked again when the
/// customer signs in or out (the ones they asked to be reminded of). A shop
/// without them, and an older server: none.
final storeLivesProvider = FutureProvider.autoDispose<StoreLives>((ref) async {
  ref.watch(authControllerProvider.select((s) => s.isSignedIn));
  try {
    return await ref.contentApi.getStoreLives();
  } on ApiException catch (e) {
    if (e.statusCode == 404) return StoreLives.none;
    rethrow;
  }
});

/// 289.17 The live a banner shows: the one on now, else the next one; null
/// while it loads and when there's none.
final featuredLiveProvider = Provider.autoDispose<ShopLiveSummary?>(
  (ref) => ref.watch(storeLivesProvider).value?.featured,
);

/// 289.17 One live (`GET /store/lives/{id}`): its player and products. Its
/// screen reads it again about every 10 seconds while it's open.
final storeLiveProvider = FutureProvider.autoDispose.family<StoreLive, int>((
  ref,
  id,
) {
  ref.watch(authControllerProvider.select((s) => s.isSignedIn));
  return ref.contentApi.getStoreLive(id);
});
