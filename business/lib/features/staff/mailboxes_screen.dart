import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../core/api/staff_models.dart';
import '../../core/providers.dart';
import '../../core/routing/paths.dart';
import '../../core/theme/icons.dart';
import '../../core/widgets/l10n.dart';
import '../../core/widgets/states.dart';
import 'staff_data.dart';

({String label, Tone tone}) mailboxState(BuildContext context, Mailbox b) {
  final l10n = context.l10n;
  if (!b.enabled) return (label: l10n.tmBoxOff, tone: Tone.neutral);
  final problem = b.problem;
  if (problem != null) {
    return problem.stopped
        ? (label: l10n.tmBoxNeedsPassword, tone: Tone.bad)
        : (label: l10n.tmBoxTrying, tone: Tone.warn);
  }
  return b.lastOkAt == null
      ? (label: l10n.tmBoxFirstCheck, tone: Tone.info)
      : (label: l10n.tmBoxConnected, tone: Tone.good);
}

/// 301 The mailboxes: the team's (connected and given out by its owners),
/// the person's own, and for the owners that others' own exist.
class MailboxesScreen extends ConsumerWidget {
  const MailboxesScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = context.l10n;
    final value = ref.watch(mailboxesProvider);
    return Scaffold(
      appBar: AppBar(title: Text(l10n.tmMailboxes)),
      body: RefreshIndicator(
        onRefresh: pullToRefresh(context, () {
          ref.invalidate(managedMailboxesProvider);
          return ref.refresh(mailboxesProvider.future);
        }),
        child: AsyncBody(
          value: value,
          onRetry: () => ref.invalidate(mailboxesProvider),
          builder: (boxes) => _List(boxes),
        ),
      ),
    );
  }
}

class _List extends ConsumerWidget {
  const _List(this.boxes);
  final Mailboxes boxes;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = context.l10n;
    final text = Theme.of(context).textTheme;
    final managed = boxes.canAddTeam
        ? ref.watch(managedMailboxesProvider).value
        : null;
    final team = managed?.items ?? boxes.items.where((b) => !b.personal);
    final own = boxes.items.where((b) => b.personal);
    String users(Mailbox b) {
      final names = [
        for (final p in managed?.team ?? const <TeamPerson>[])
          if (b.people.contains(p.id)) isolate(p.name),
      ];
      return names.isEmpty ? l10n.tmBoxOwnersOnly : names.join(' · ');
    }

    Widget card(Mailbox b) {
      final state = mailboxState(context, b);
      return Padding(
        padding: const EdgeInsets.only(bottom: 10),
        child: Panel(
          padding: EdgeInsets.zero,
          child: StaffRow(
            leading: Padding(
              padding: const EdgeInsets.only(top: 4),
              child: MailboxDot(b.colour, size: 14),
            ),
            title: isolate(b.name),
            subtitle: [
              isolate(b.address),
              if (managed != null && !b.personal) users(b),
            ].join('\n'),
            trailing: StatusChip(state.label, tone: state.tone),
            onTap: b.canManage
                ? () => context.push(TeamPaths.mailbox(b.id))
                : null,
          ),
        ),
      );
    }

    return ListView(
      padding: const EdgeInsets.fromLTRB(16, 4, 16, 32),
      children: [
        Text(
          l10n.tmMailboxesHelp(context.number(boxes.keepDays)),
          style: text.bodySmall,
        ),
        if (team.isNotEmpty || boxes.canAddTeam)
          SectionTitle(l10n.tmTeamBoxes, start: 4),
        for (final b in team) card(b),
        if (boxes.canAddTeam)
          FilledButton.icon(
            onPressed: () =>
                context.push(TeamPaths.newMailbox(personal: false)),
            icon: const Icon(AppIcons.add),
            label: Text(l10n.tmAddTeamBox),
          ),
        SectionTitle(l10n.tmOwnBoxes, start: 4),
        Text(l10n.tmOwnBoxesHelp, style: text.bodySmall),
        const SizedBox(height: 12),
        for (final b in own) card(b),
        if (boxes.canAddPersonal)
          OutlinedButton.icon(
            onPressed: () => context.push(TeamPaths.newMailbox(personal: true)),
            icon: const Icon(AppIcons.lock, size: 18),
            label: Text(l10n.tmAddOwnBox),
          ),
        if (managed != null && managed.personal.isNotEmpty) ...[
          SectionTitle(l10n.tmOtherBoxes, start: 4),
          Text(l10n.tmOtherBoxesHelp, style: text.bodySmall),
          const SizedBox(height: 12),
          Panel(
            padding: const EdgeInsets.symmetric(vertical: 4),
            child: Column(
              children: [
                for (final p in managed.personal)
                  StaffRow(
                    title: isolate(p.address),
                    subtitle: p.person == null ? null : isolate(p.person!),
                    trailing: IconButton(
                      tooltip: l10n.tmBoxRemove,
                      icon: const Icon(AppIcons.delete),
                      onPressed: () =>
                          removeMailbox(context, ref, p.id, p.address),
                    ),
                  ),
              ],
            ),
          ),
        ],
      ],
    );
  }
}

/// Asks first; true when it's gone.
Future<bool> removeMailbox(
  BuildContext context,
  WidgetRef ref,
  String id,
  String address,
) async {
  final l10n = context.l10n;
  final ok = await confirm(
    context,
    title: l10n.tmBoxRemoveTitle(isolate(address)),
    text: l10n.tmBoxRemoveText,
    action: l10n.tmBoxRemove,
    destructive: true,
  );
  if (!ok) return false;
  try {
    await ref.read(staffApiProvider).removeMailbox(id);
  } on Object catch (e) {
    if (context.mounted) showError(context, e);
    return false;
  }
  ref
    ..invalidate(managedMailboxesProvider)
    ..read(mailChangesProvider.notifier).changed();
  return true;
}
