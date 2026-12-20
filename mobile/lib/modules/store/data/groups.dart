import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/api/models/models.dart';
import '../../../core/auth/auth_controller.dart';
import '../../../core/providers.dart';

/// 289.16 The groups the customer joined, the newest first
/// (`GET /me/groups`): none while signed out. Asked again when they sign in
/// or out, and after they join, leave or pay.
final myGroupsProvider = FutureProvider.autoDispose<List<StoreGroup>>((ref) {
  final signedIn = ref.watch(
    authControllerProvider.select((s) => s.isSignedIn),
  );
  if (!signedIn) return const <StoreGroup>[];
  return ref.contentApi.listMyGroups();
});
