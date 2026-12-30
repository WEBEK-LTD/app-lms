import 'dart:async';

import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../core/api/api_exception.dart';
import '../../core/api/contract_models.dart';
import '../../core/api/models.dart';
import '../../core/providers.dart';
import '../../core/session.dart';

/// 315 The account's contract, for its owner alone: read as the app opens and
/// each time it comes back in front.
class ContractController extends AsyncNotifier<ContractState> {
  @override
  Future<ContractState> build() async {
    final account = ref.watch(
      meProvider.select(
        (me) => me == null || me.role != TeamRole.owner || me.state.blocked
            ? null
            : '${me.business?.id} ${me.user.email}',
      ),
    );
    if (account == null) return const ContractState();
    try {
      return await _keep(await ref.read(apiProvider).contract());
    } on ApiException catch (e) {
      // A server from before contracts in the app.
      if (e.code == ApiException.notFound || e.statusCode == 404) {
        return const ContractState();
      }
      rethrow;
    }
  }

  Future<ContractState> _keep(ContractState state) async {
    await ref.read(settingsProvider).setContractDue(state.toSign?.dueAt);
    return state;
  }

  /// Signed: the app opens again.
  Future<void> signed(ContractState after) async =>
      state = AsyncData(await _keep(after));
}

final contractProvider =
    AsyncNotifierProvider<ContractController, ContractState>(
      ContractController.new,
    );

/// Whether the contract opened by itself since the app started.
class ContractShown extends Notifier<bool> {
  @override
  bool build() => false;

  void done() => state = true;
}

final contractShownProvider = NotifierProvider<ContractShown, bool>(
  ContractShown.new,
);

/// The week is over and it isn't signed: the app opens only to it. With no
/// connection, the last day the phone knows counts.
bool contractBlocks(Ref ref, {DateTime? now}) {
  final me = ref.read(meProvider);
  if (me == null || me.role != TeamRole.owner) return false;
  final value = ref.read(contractProvider);
  final due = value.hasValue && !value.hasError
      ? value.value!.toSign?.dueAt
      : ref.read(settingsProvider).contractDue;
  return due != null && !(now ?? DateTime.now()).isBefore(due);
}
