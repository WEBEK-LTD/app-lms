import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../core/api/models.dart';
import '../../core/providers.dart';
import '../../core/routing/paths.dart';
import '../../core/session.dart';
import '../../core/theme/icons.dart';
import '../../core/widgets/contact.dart';
import '../../core/widgets/l10n.dart';
import '../../core/widgets/paged_list.dart';
import '../../core/widgets/states.dart';
import 'reschedule_screen.dart';

/// 59 Appointments: today's, the upcoming ones and the past ones; confirm,
/// decline, cancel, complete or mark a no-show (the dashboard's steps);
/// 61 move one to another time.
class AppointmentsScreen extends ConsumerStatefulWidget {
  const AppointmentsScreen({super.key});

  @override
  ConsumerState<AppointmentsScreen> createState() => _AppointmentsScreenState();
}

class _AppointmentsScreenState extends ConsumerState<AppointmentsScreen> {
  String _scope = 'today';
  int _version = 0;

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final appId = ref.watch(appIdProvider);
    final api = ref.watch(apiProvider);
    return Scaffold(
      appBar: AppBar(title: Text(l10n.appointments)),
      body: Column(
        children: [
          Padding(
            padding: const EdgeInsets.fromLTRB(16, 4, 16, 4),
            child: SizedBox(
              width: double.infinity,
              child: SegmentedButton<String>(
                showSelectedIcon: false,
                segments: [
                  ButtonSegment(value: 'today', label: Text(l10n.scopeToday)),
                  ButtonSegment(
                    value: 'upcoming',
                    label: Text(l10n.scopeUpcoming),
                  ),
                  ButtonSegment(value: 'past', label: Text(l10n.scopePast)),
                ],
                selected: {_scope},
                onSelectionChanged: (s) => setState(() => _scope = s.first),
              ),
            ),
          ),
          Expanded(
            child: PagedList<Appointment>(
              key: ValueKey('$appId-$_scope-$_version'),
              load: (page) async => (await api.appointments(
                appId,
                scope: _scope,
                page: page,
              )).page,
              empty: EmptyState(
                icon: AppIcons.appointments,
                title: switch (_scope) {
                  'today' => l10n.noAppointmentsToday,
                  'past' => l10n.noPastAppointments,
                  _ => l10n.noUpcomingAppointments,
                },
              ),
              itemBuilder: (context, a) => AppointmentCard(
                appointment: a,
                showDate: _scope != 'today',
                onChanged: () => setState(() => _version++),
              ),
            ),
          ),
        ],
      ),
    );
  }
}

/// 315 "10:00–10:45": when it starts and ends, on the business's clock.
String appointmentHours(Appointment a) {
  final at = a.localTime.split(':').map(int.tryParse).toList();
  final length = a.endAt.difference(a.startAt).inMinutes;
  if (at.length < 2 || at[0] == null || at[1] == null || length <= 0) {
    return a.localTime;
  }
  final end = (at[0]! * 60 + at[1]! + length) % (24 * 60);
  String two(int n) => n.toString().padLeft(2, '0');
  return '${a.localTime}–${two(end ~/ 60)}:${two(end % 60)}';
}

String appointmentStatusLabel(BuildContext context, Appointment a) {
  final l10n = context.l10n;
  // 63 The app's own words for the statuses it knows.
  return switch (a.status) {
    'pending' => l10n.apptPending,
    'approved' => l10n.apptApproved,
    'rejected' => l10n.apptRejected,
    'cancelled' => l10n.statusCancelled,
    'completed' => l10n.statusCompleted,
    'no_show' => l10n.apptNoShow,
    _ => a.statusLabel ?? a.status,
  };
}

String appointmentActionLabel(BuildContext context, String status) {
  final l10n = context.l10n;
  return switch (status) {
    'approved' => l10n.confirmAction,
    'rejected' => l10n.decline,
    'cancelled' => l10n.cancelAppointment,
    'completed' => l10n.markDone,
    'no_show' => l10n.apptNoShow,
    _ => status,
  };
}

class AppointmentCard extends ConsumerWidget {
  const AppointmentCard({
    super.key,
    required this.appointment,
    required this.onChanged,
    this.showDate = false,
  });

  final Appointment appointment;
  final VoidCallback onChanged;
  final bool showDate;

  Future<void> _change(
    BuildContext context,
    WidgetRef ref,
    String status,
  ) async {
    final l10n = context.l10n;
    if (status == 'rejected' || status == 'cancelled') {
      final ok = await confirm(
        context,
        title: status == 'rejected'
            ? l10n.declineAppointmentTitle
            : l10n.cancelAppointmentTitle,
        text: l10n.appointmentChangeText(appointment.customerName),
        action: appointmentActionLabel(context, status),
        destructive: true,
      );
      if (!ok) return;
    }
    try {
      final updated = await ref
          .read(apiProvider)
          .changeAppointmentStatus(
            ref.read(appIdProvider),
            appointment.id,
            status,
          );
      if (context.mounted) {
        showMessage(
          context,
          l10n.appointmentUpdated(appointmentStatusLabel(context, updated)),
        );
      }
      onChanged();
    } on Object catch (e) {
      if (context.mounted) showError(context, e);
    }
  }

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = context.l10n;
    final theme = Theme.of(context);
    final a = appointment;
    final forward = a.nextStatuses.where(
      (s) => s != 'cancelled' && s != 'rejected' && s != 'no_show',
    );
    final back = a.nextStatuses.where(
      (s) => s == 'cancelled' || s == 'rejected' || s == 'no_show',
    );
    return Panel(
      onTap: () => _details(context, ref),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              // 61 A long day name (Arabic) wraps instead of pushing the rest out.
              ConstrainedBox(
                constraints: const BoxConstraints(maxWidth: 112),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(a.localTime, style: theme.textTheme.titleLarge),
                    if (appointmentHours(a) != a.localTime)
                      Text(
                        isolate(appointmentHours(a)),
                        style: theme.textTheme.bodySmall,
                      ),
                    if (showDate)
                      Text(
                        context.day(a.localDate),
                        style: theme.textTheme.bodySmall,
                      ),
                  ],
                ),
              ),
              const SizedBox(width: 16),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(a.customerName, style: theme.textTheme.titleSmall),
                    Text(
                      '${isolate(a.service)} · ${isolate(a.staff)}',
                      style: theme.textTheme.bodySmall,
                    ),
                    // 315 Under them: beside a long name it left no room.
                    const SizedBox(height: 6),
                    StatusChip(
                      appointmentStatusLabel(context, a),
                      tone: StatusChip.toneOf(a.status),
                    ),
                  ],
                ),
              ),
            ],
          ),
          // 315 What they wrote is read before the day, not after a tap.
          if (a.notes != null) ...[
            const SizedBox(height: 10),
            Text(
              '${l10n.notes}: ${isolate(a.notes!)}',
              style: theme.textTheme.bodyMedium,
            ),
          ],
          if (a.answers.isNotEmpty) ...[
            const SizedBox(height: 6),
            Text(
              l10n.answersCount(a.answers.length),
              style: theme.textTheme.bodySmall,
            ),
          ],
          if (a.nextStatuses.isNotEmpty || a.canReschedule) ...[
            const SizedBox(height: 12),
            Wrap(
              spacing: 8,
              runSpacing: 8,
              children: [
                if (a.canReschedule)
                  ChangeTimeButton(
                    onPressed: () async {
                      final moved = await context.push<bool>(
                        Paths.moveAppointment(a.id),
                        extra: a,
                      );
                      if (moved ?? false) onChanged();
                    },
                  ),
                for (final s in back)
                  OutlinedButton(
                    onPressed: () => _change(context, ref, s),
                    child: Text(appointmentActionLabel(context, s)),
                  ),
                for (final s in forward)
                  FilledButton(
                    onPressed: () => _change(context, ref, s),
                    child: Text(appointmentActionLabel(context, s)),
                  ),
              ],
            ),
          ],
        ],
      ),
    );
  }

  void _details(BuildContext context, WidgetRef ref) {
    final l10n = context.l10n;
    final a = appointment;
    showModalBottomSheet<void>(
      context: context,
      isScrollControlled: true,
      builder: (sheet) => SafeArea(
        child: ListView(
          shrinkWrap: true,
          padding: const EdgeInsets.fromLTRB(20, 0, 20, 24),
          children: [
            Row(
              children: [
                Expanded(
                  child: Text(
                    a.service,
                    style: Theme.of(sheet).textTheme.titleLarge,
                  ),
                ),
                const SizedBox(width: 8),
                StatusChip(
                  appointmentStatusLabel(context, a),
                  tone: StatusChip.toneOf(a.status),
                ),
              ],
            ),
            const SizedBox(height: 4),
            Text(
              '${context.day(a.localDate)} · ${isolate(appointmentHours(a))} · ${isolate(a.price.formatted)}',
            ),
            Text(isolate(a.staff), style: Theme.of(sheet).textTheme.bodySmall),
            const SizedBox(height: 16),
            PersonCard(
              name: a.customerName,
              phone: a.customerPhone,
              email: a.customerEmail,
            ),
            const SizedBox(height: 16),
            if (a.notes != null) ...[
              Text(l10n.notes, style: Theme.of(sheet).textTheme.titleSmall),
              OwnText(a.notes!),
              const SizedBox(height: 8),
            ],
            for (final answer in a.answers)
              Padding(
                padding: const EdgeInsets.only(bottom: 6),
                child: Text('${answer.label}: ${answer.value}'),
              ),
          ],
        ),
      ),
    );
  }
}
