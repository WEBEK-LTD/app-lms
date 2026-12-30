import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../core/api/staff_models.dart';
import '../../core/providers.dart';
import '../../core/routing/paths.dart';
import '../../core/theme/icons.dart';
import '../../core/widgets/l10n.dart';
import '../../core/widgets/paged_list.dart';
import '../../core/widgets/states.dart';
import '../studio/studio_widgets.dart';

/// 315 Who agreed to their contract in Yallapp Business and who didn't.
class StaffContractsScreen extends ConsumerStatefulWidget {
  const StaffContractsScreen({super.key});

  @override
  ConsumerState<StaffContractsScreen> createState() =>
      _StaffContractsScreenState();
}

class _StaffContractsScreenState extends ConsumerState<StaffContractsScreen> {
  String? _state;
  Map<String, int> _counts = const {};

  static String label(BuildContext context, String state) {
    final l10n = context.l10n;
    return switch (state) {
      'late' => l10n.tmContractLate,
      'shown' => l10n.tmContractShown,
      'not_shown' => l10n.tmContractNotShown,
      'no_contract' => l10n.tmContractNone,
      _ => l10n.tmContractSigned,
    };
  }

  static Tone tone(String state) => switch (state) {
    'late' => Tone.bad,
    'shown' => Tone.warn,
    'signed' => Tone.good,
    _ => Tone.neutral,
  };

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    const states = StaffContract.states;
    return Scaffold(
      appBar: AppBar(title: Text(l10n.tmContracts)),
      body: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          FilterTabs(
            labels: [
              l10n.tmAll,
              for (final s in states)
                (_counts[s] ?? 0) > 0
                    ? '${label(context, s)} (${context.number(_counts[s]!)})'
                    : label(context, s),
            ],
            selected: _state == null ? 0 : states.indexOf(_state!) + 1,
            onSelected: (i) =>
                setState(() => _state = i == 0 ? null : states[i - 1]),
          ),
          Expanded(
            child: PagedList<StaffContract>(
              filter: _state ?? '',
              load: (page) async {
                final found = await ref
                    .read(staffApiProvider)
                    .contracts(page: page, state: _state);
                if (mounted) setState(() => _counts = found.counts);
                return found;
              },
              empty: EmptyState(
                icon: AppIcons.contract,
                title: l10n.nothingYet,
              ),
              itemBuilder: (context, c) => Panel(
                onTap: c.clientId == null
                    ? null
                    : () => context.push(TeamPaths.client(c.clientId!)),
                child: Row(
                  children: [
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            isolate(c.name),
                            style: const TextStyle(
                              fontSize: 15,
                              fontWeight: FontWeight.w600,
                            ),
                          ),
                          Text(
                            c.email,
                            textDirection: TextDirection.ltr,
                            style: Theme.of(context).textTheme.bodySmall,
                          ),
                          if (c.signedAt ?? c.dueAt case final at?)
                            Text(
                              c.signedAt != null
                                  ? l10n.tmContractSignedOn(context.date(at))
                                  : l10n.tmContractUntil(context.date(at)),
                              style: Theme.of(context).textTheme.bodySmall,
                            ),
                        ],
                      ),
                    ),
                    const SizedBox(width: 10),
                    Tag(label(context, c.state), tone: tone(c.state)),
                  ],
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }
}
