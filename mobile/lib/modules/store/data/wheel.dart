import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/api/models/models.dart';
import '../../../core/auth/auth_controller.dart';
import '../../../core/providers.dart';

/// 289.15 The shop's spin wheel (`GET /store/wheel`), asked again when the
/// customer signs in or out (whether they can spin, their last spin).
final storeWheelProvider = FutureProvider.autoDispose<StoreWheel>((ref) {
  ref.watch(authControllerProvider.select((s) => s.isSignedIn));
  return ref.contentApi.getStoreWheel();
});

/// 289.15 Whether the wheel is open: false while it loads, without one (an
/// older server, a shop that has none) and while it's off or outside its
/// days, so its banner stays out of the way.
final storeWheelOpenProvider = Provider.autoDispose<bool>(
  (ref) => ref.watch(storeWheelProvider).value?.open ?? false,
);
