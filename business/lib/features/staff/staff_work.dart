import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../core/api/content_models.dart';
import '../../core/api/models.dart' show Paged;
import '../../core/api/staff_models.dart';
import '../../core/providers.dart';
import '../../core/routing/paths.dart';
import '../../core/session.dart';
import '../../core/theme/icons.dart';
import '../../core/theme/theme.dart';
import '../../core/widgets/l10n.dart';
import '../../core/widgets/paged_list.dart';
import '../../core/widgets/states.dart';
import 'staff_data.dart';
import 'staff_words.dart';
import '../content/content_common.dart';

/// 301 The team's work: payments, builds, publishing, alerts, calls and
/// reviews, each with what waits in it.
class StaffWorkScreen extends ConsumerWidget {
  const StaffWorkScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = context.l10n;
    final waiting = ref.watch(staffHomeProvider).value?.waiting ?? const {};
    final rows = [
      (AppIcons.sales, l10n.tmPayments, TeamPaths.payments, 0),
      (
        AppIcons.builds,
        l10n.tmBuilds,
        TeamPaths.builds(),
        waiting['failed_builds'] ?? 0,
      ),
      (
        AppIcons.publish,
        l10n.tmPublishing,
        TeamPaths.publishing,
        waiting['publishing'] ?? 0,
      ),
      (
        AppIcons.alerts,
        l10n.tmAlerts,
        TeamPaths.alerts,
        waiting['alerts'] ?? 0,
      ),
      (AppIcons.phone, l10n.tmCalls, TeamPaths.calls, waiting['calls'] ?? 0),
      // 315 Who signed their contract and who didn't.
      (
        AppIcons.contract,
        l10n.tmContracts,
        TeamPaths.contracts,
        waiting['contracts'] ?? 0,
      ),
      (AppIcons.star, l10n.tmReviews, TeamPaths.reviews, 0),
    ];
    return Scaffold(
      appBar: AppBar(title: Text(l10n.tmWork)),
      body: RefreshIndicator(
        onRefresh: pullToRefresh(
          context,
          () => ref.refresh(staffHomeProvider.future),
        ),
        child: ListView(
          padding: const EdgeInsets.fromLTRB(16, 8, 16, 32),
          children: [
            for (final (icon, title, path, count) in rows)
              Padding(
                padding: const EdgeInsets.only(bottom: 10),
                child: Panel(
                  onTap: () => context.push(path),
                  child: Row(
                    children: [
                      RoundIcon(icon),
                      const SizedBox(width: 14),
                      Expanded(
                        child: Text(
                          title,
                          style: Theme.of(context).textTheme.titleSmall,
                        ),
                      ),
                      if (count > 0) ...[
                        StatusChip(context.number(count), tone: Tone.accent),
                        const SizedBox(width: 6),
                      ],
                      const DirectionalIcon(AppIcons.forward, size: 20),
                    ],
                  ),
                ),
              ),
          ],
        ),
      ),
    );
  }
}

/// A row of choices over a list; null is All.
class _Choices extends StatelessWidget {
  const _Choices({
    required this.values,
    required this.selected,
    required this.label,
    required this.onChanged,
  });

  final List<String?> values;
  final String? selected;
  final String Function(String? value) label;
  final ValueChanged<String?> onChanged;

  @override
  Widget build(BuildContext context) => SizedBox(
    height: 56,
    child: ListView(
      scrollDirection: Axis.horizontal,
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 4),
      children: [
        for (final v in values)
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 4),
            child: ChoiceChip(
              selected: v == selected,
              label: Text(label(v)),
              onSelected: (_) => onChanged(v),
            ),
          ),
      ],
    ),
  );
}

class PaymentRow extends StatelessWidget {
  const PaymentRow(this.payment, {super.key, this.showClient = true});

  final StaffPayment payment;
  final bool showClient;

  @override
  Widget build(BuildContext context) {
    final p = payment;
    final l10n = context.l10n;
    return StaffRow(
      title: isolate(showClient ? p.client : p.what),
      subtitle: [
        if (showClient) isolate(p.what),
        providerName(context, p.provider),
        if (p.renewal) l10n.tmRenewal,
        context.dateTime(p.paidAt ?? p.createdAt),
      ].join(' · '),
      trailing: Column(
        crossAxisAlignment: CrossAxisAlignment.end,
        children: [
          Text(
            amountText(context, p.amount),
            style: Theme.of(context).textTheme.titleSmall,
          ),
          const SizedBox(height: 4),
          StatusChip(
            paymentStatus(context, p.status),
            tone: switch (p.status) {
              'paid' => Tone.good,
              'failed' => Tone.bad,
              _ => Tone.warn,
            },
          ),
        ],
      ),
      onTap: showClient
          ? () => context.push(TeamPaths.client(p.clientId))
          : null,
    );
  }
}

class StaffPaymentsScreen extends ConsumerStatefulWidget {
  const StaffPaymentsScreen({super.key});

  @override
  ConsumerState<StaffPaymentsScreen> createState() => _StaffPaymentsState();
}

class _StaffPaymentsState extends ConsumerState<StaffPaymentsScreen> {
  String? _status;

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    return Scaffold(
      appBar: AppBar(title: Text(l10n.tmPayments)),
      body: Column(
        children: [
          _Choices(
            values: const [null, 'paid', 'pending', 'failed'],
            selected: _status,
            label: (v) => v == null ? l10n.tmAll : paymentStatus(context, v),
            onChanged: (v) => setState(() => _status = v),
          ),
          Expanded(
            child: PagedList<StaffPayment>(
              key: ValueKey(_status),
              load: (page) => ref
                  .read(staffApiProvider)
                  .payments(page: page, status: _status),
              empty: EmptyState(title: l10n.tmNoPayments, icon: AppIcons.sales),
              itemBuilder: (_, p) =>
                  Panel(padding: EdgeInsets.zero, child: PaymentRow(p)),
            ),
          ),
        ],
      ),
    );
  }
}

class StaffBuildsScreen extends ConsumerStatefulWidget {
  const StaffBuildsScreen({super.key, this.initialStatus});

  final String? initialStatus;

  @override
  ConsumerState<StaffBuildsScreen> createState() => _StaffBuildsState();
}

class _StaffBuildsState extends ConsumerState<StaffBuildsScreen> {
  static const _statuses = ['queued', 'building', 'ready', 'failed'];
  late String? _status = _statuses.contains(widget.initialStatus)
      ? widget.initialStatus
      : null;
  int _version = 0;

  Future<void> _close(StaffBuild b) async {
    final l10n = context.l10n;
    final ok = await confirm(
      context,
      title: l10n.tmBuildClose,
      text: l10n.tmBuildCloseText,
      action: l10n.tmBuildClose,
      destructive: true,
    );
    if (!ok) return;
    try {
      await ref.read(staffApiProvider).closeBuild(b.id);
      ref.invalidate(staffHomeProvider);
      if (mounted) setState(() => _version += 1);
    } on Object catch (e) {
      if (mounted) showError(context, e);
    }
  }

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final may = ref.watch(staffMeProvider)?.can('builds.manage') ?? false;
    return Scaffold(
      appBar: AppBar(title: Text(l10n.tmBuilds)),
      body: Column(
        children: [
          _Choices(
            values: const [null, ..._statuses],
            selected: _status,
            label: (v) => v == null ? l10n.tmAll : buildStatus(context, v),
            onChanged: (v) => setState(() => _status = v),
          ),
          Expanded(
            child: PagedList<StaffBuild>(
              key: ValueKey('$_status $_version'),
              load: (_) async {
                final items = await ref
                    .read(staffApiProvider)
                    .builds(status: _status);
                return Paged(items: items, total: items.length);
              },
              empty: EmptyState(title: l10n.tmNoBuilds, icon: AppIcons.builds),
              itemBuilder: (context, b) => Panel(
                padding: EdgeInsets.zero,
                child: StaffRow(
                  title: '${isolate(b.app)} ${isolate(b.version)}',
                  subtitle: [
                    if (b.client != b.app) isolate(b.client),
                    context.ago(b.finishedAt ?? b.createdAt),
                  ].join(' · '),
                  trailing: StatusChip(
                    buildStatus(context, b.status),
                    tone: buildTone(b.status),
                  ),
                  below: b.reason == null && !b.stopped
                      ? null
                      : Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            if (b.reason != null)
                              Text(
                                isolate(b.reason!),
                                style: TextStyle(color: context.yb.danger),
                              ),
                            if (b.stopped) ...[
                              Text(
                                l10n.tmBuildStopped,
                                style: TextStyle(color: context.yb.warning),
                              ),
                              if (may)
                                TextButton(
                                  style: TextButton.styleFrom(
                                    padding: EdgeInsets.zero,
                                  ),
                                  onPressed: () => _close(b),
                                  child: Text(l10n.tmBuildClose),
                                ),
                            ],
                          ],
                        ),
                  onTap: () => context.push(TeamPaths.client(b.clientId)),
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }
}

class StaffPublishingScreen extends ConsumerStatefulWidget {
  const StaffPublishingScreen({super.key});

  @override
  ConsumerState<StaffPublishingScreen> createState() => _StaffPublishingState();
}

class _StaffPublishingState extends ConsumerState<StaffPublishingScreen> {
  bool _live = false;

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    return Scaffold(
      appBar: AppBar(title: Text(l10n.tmPublishing)),
      body: Column(
        children: [
          _Choices(
            values: const ['open', 'live'],
            selected: _live ? 'live' : 'open',
            label: (v) =>
                v == 'live' ? l10n.tmLiveEverywhere : l10n.tmInProgress,
            onChanged: (v) => setState(() => _live = v == 'live'),
          ),
          Expanded(
            child: PagedList<StaffPublishing>(
              key: ValueKey(_live),
              load: (_) async {
                final items = await ref
                    .read(staffApiProvider)
                    .publishing(live: _live);
                return Paged(items: items, total: items.length);
              },
              empty: EmptyState(
                title: l10n.tmNoPublishing,
                icon: AppIcons.publish,
              ),
              itemBuilder: (context, p) => Panel(
                padding: EdgeInsets.zero,
                child: StaffRow(
                  title: isolate(p.app),
                  subtitle: [
                    if (p.client != p.app) isolate(p.client),
                    if (p.requestedAt != null) context.ago(p.requestedAt!),
                  ].join(' · '),
                  below: _Stores(p.stores),
                  trailing: const DirectionalIcon(AppIcons.forward, size: 20),
                  onTap: () => context.push(TeamPaths.publishingApp(p.appId)),
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }
}

class _Stores extends StatelessWidget {
  const _Stores(this.stores);
  final List<StaffStore> stores;

  @override
  Widget build(BuildContext context) => Wrap(
    spacing: 6,
    runSpacing: 6,
    children: [
      for (final s in stores)
        StatusChip(
          '${isolate(storeName(s.store))}: ${publishingStatus(context, s.status)}',
          tone: publishingTone(s.status),
        ),
    ],
  );
}

class StaffPublishingAppScreen extends ConsumerWidget {
  const StaffPublishingAppScreen({super.key, required this.appId});

  final String appId;

  Future<void> _notes(
    BuildContext context,
    WidgetRef ref,
    StaffPublishing p,
  ) async {
    final text = await editText(
      context,
      title: context.l10n.tmTeamNotes,
      initial: p.teamNotes ?? '',
      help: context.l10n.tmTeamNotesHelp,
    );
    if (text == null) return;
    try {
      await ref.read(staffApiProvider).setPublishingNotes(appId, text);
      ref.invalidate(staffPublishingAppProvider(appId));
    } on Object catch (e) {
      if (context.mounted) showError(context, e);
    }
  }

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = context.l10n;
    final text = Theme.of(context).textTheme;
    final provider = staffPublishingAppProvider(appId);
    final value = ref.watch(provider);
    final may = ref.watch(staffMeProvider)?.can('publishing.manage') ?? false;
    return Scaffold(
      appBar: AppBar(title: Text(value.value?.app ?? l10n.tmPublishing)),
      body: RefreshIndicator(
        onRefresh: pullToRefresh(context, () => ref.refresh(provider.future)),
        child: AsyncBody(
          value: value,
          onRetry: () => ref.invalidate(provider),
          builder: (p) => ListView(
            padding: const EdgeInsets.fromLTRB(16, 8, 16, 32),
            children: [
              for (final s in p.stores)
                Padding(
                  padding: const EdgeInsets.only(bottom: 10),
                  child: Panel(
                    padding: EdgeInsets.zero,
                    child: StaffRow(
                      title: storeName(s.store),
                      subtitle: [
                        if (s.updatedAt != null) context.ago(s.updatedAt!),
                        if (s.note != null) isolate(s.note!),
                      ].join(' · '),
                      trailing: StatusChip(
                        publishingStatus(context, s.status),
                        tone: publishingTone(s.status),
                      ),
                      onTap: s.url == null
                          ? null
                          : () => openLink(context, ref, s.url),
                    ),
                  ),
                ),
              Padding(
                padding: const EdgeInsets.symmetric(horizontal: 4),
                child: Text(l10n.tmPubChangeOnWebsite, style: text.bodySmall),
              ),
              const SizedBox(height: 8),
              Wrap(
                spacing: 8,
                children: [
                  OutlinedButton.icon(
                    onPressed: () => openContent(
                      context,
                      ref,
                      ContentTo('publishing', as: ContentAs.item, item: appId),
                    ),
                    icon: const Icon(AppIcons.edit, size: 18),
                    label: Text(l10n.allDetails),
                  ),
                  OutlinedButton(
                    onPressed: () => context.push(TeamPaths.client(p.clientId)),
                    child: Text(isolate(p.client)),
                  ),
                ],
              ),
              SectionTitle(
                l10n.tmTeamNotes,
                trailing: may
                    ? IconButton(
                        tooltip: l10n.edit,
                        onPressed: () => _notes(context, ref, p),
                        icon: const Icon(AppIcons.edit),
                      )
                    : null,
              ),
              Panel(child: Text(p.teamNotes ?? l10n.tmTeamNotesHelp)),
              if (p.events.isNotEmpty) ...[
                SectionTitle(l10n.tmHistory, start: 4),
                Panel(
                  padding: const EdgeInsets.symmetric(vertical: 4),
                  child: Column(
                    children: [
                      for (final e in p.events)
                        StaffRow(
                          title: e.store == 'mode'
                              ? isolate(e.status)
                              : '${isolate(storeName(e.store))}: ${publishingStatus(context, e.status)}',
                          subtitle: [
                            isolate(e.by),
                            context.dateTime(e.at),
                            if (e.note != null) isolate(e.note!),
                          ].join(' · '),
                        ),
                    ],
                  ),
                ),
              ],
            ],
          ),
        ),
      ),
    );
  }
}

/// A sheet with a text to change; null when it was left.
Future<String?> editText(
  BuildContext context, {
  required String title,
  required String initial,
  String? help,
}) async {
  final controller = TextEditingController(text: initial);
  final result = await showModalBottomSheet<String>(
    context: context,
    isScrollControlled: true,
    builder: (sheet) => Padding(
      padding: EdgeInsets.fromLTRB(
        16,
        0,
        16,
        16 + MediaQuery.viewInsetsOf(sheet).bottom,
      ),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Text(title, style: Theme.of(sheet).textTheme.titleLarge),
          const SizedBox(height: 12),
          TextField(
            controller: controller,
            autofocus: true,
            minLines: 4,
            maxLines: 10,
            decoration: InputDecoration(helperText: help),
          ),
          const SizedBox(height: 12),
          FilledButton(
            onPressed: () => Navigator.pop(sheet, controller.text.trim()),
            child: Text(sheet.l10n.save),
          ),
        ],
      ),
    ),
  );
  // The sheet is still drawn while it slides away.
  Future<void>.delayed(const Duration(seconds: 1), controller.dispose);
  return result;
}

class StaffAlertsScreen extends ConsumerWidget {
  const StaffAlertsScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = context.l10n;
    final text = Theme.of(context).textTheme;
    final may = ref.watch(staffMeProvider)?.can('builds.manage') ?? false;
    return Scaffold(
      appBar: AppBar(title: Text(l10n.tmAlerts)),
      body: RefreshIndicator(
        onRefresh: pullToRefresh(
          context,
          () => ref.refresh(staffAlertsProvider.future),
        ),
        child: AsyncBody(
          value: ref.watch(staffAlertsProvider),
          onRetry: () => ref.invalidate(staffAlertsProvider),
          builder: (a) => a.open.isEmpty && a.closed.isEmpty
              ? EmptyState(title: l10n.tmNoAlerts, icon: AppIcons.checkCircle)
              : ListView(
                  padding: const EdgeInsets.fromLTRB(16, 8, 16, 32),
                  children: [
                    if (a.open.isEmpty)
                      Panel(
                        child: Row(
                          children: [
                            Icon(
                              AppIcons.checkCircle,
                              color: context.yb.success,
                            ),
                            const SizedBox(width: 12),
                            Expanded(child: Text(l10n.tmNoAlerts)),
                          ],
                        ),
                      ),
                    for (final alert in a.open)
                      Padding(
                        padding: const EdgeInsets.only(bottom: 10),
                        child: Panel(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              // The platform writes its alerts in English.
                              Text(
                                isolate(alert.title),
                                style: text.titleSmall,
                              ),
                              const SizedBox(height: 6),
                              Text(isolate(alert.detail)),
                              const SizedBox(height: 8),
                              Row(
                                children: [
                                  Expanded(
                                    child: Text(
                                      [
                                        context.ago(alert.createdAt),
                                        if (alert.count > 1)
                                          l10n.tmAlertTimes(alert.count),
                                      ].join(' · '),
                                      style: text.bodySmall,
                                    ),
                                  ),
                                  if (may)
                                    OutlinedButton(
                                      onPressed: () async {
                                        try {
                                          await ref
                                              .read(staffApiProvider)
                                              .closeAlert(alert.id);
                                        } on Object catch (e) {
                                          if (context.mounted) {
                                            showError(context, e);
                                          }
                                        }
                                        ref
                                          ..invalidate(staffAlertsProvider)
                                          ..invalidate(staffHomeProvider);
                                      },
                                      child: Text(l10n.tmAlertDone),
                                    ),
                                ],
                              ),
                            ],
                          ),
                        ),
                      ),
                    if (a.closed.isNotEmpty) ...[
                      SectionTitle(l10n.tmAlertClosed, start: 4),
                      Panel(
                        padding: const EdgeInsets.symmetric(vertical: 4),
                        child: Column(
                          children: [
                            for (final alert in a.closed)
                              StaffRow(
                                title: isolate(alert.title),
                                subtitle: alert.resolvedAt == null
                                    ? null
                                    : context.ago(alert.resolvedAt!),
                              ),
                          ],
                        ),
                      ),
                    ],
                  ],
                ),
        ),
      ),
    );
  }
}

class StaffCallsScreen extends ConsumerWidget {
  const StaffCallsScreen({super.key});

  Future<void> _answer(
    BuildContext context,
    WidgetRef ref,
    StaffCall call,
    String op,
  ) async {
    String? date;
    String? time;
    if (op == 'move') {
      final now = DateTime.now();
      final day = await showDatePicker(
        context: context,
        firstDate: DateTime(now.year, now.month, now.day),
        lastDate: now.add(const Duration(days: 180)),
        initialDate: switch (DateTime.tryParse(call.date)) {
          final d? when d.isAfter(now) => d,
          _ => now,
        },
      );
      if (day == null || !context.mounted) return;
      final parts = call.time.split(':');
      final clock = await showTimePicker(
        context: context,
        initialTime: TimeOfDay(
          hour: int.tryParse(parts.first) ?? 10,
          minute: int.tryParse(parts.last) ?? 0,
        ),
      );
      if (clock == null) return;
      String two(int n) => '$n'.padLeft(2, '0');
      date = '${day.year}-${two(day.month)}-${two(day.day)}';
      time = '${two(clock.hour)}:${two(clock.minute)}';
    } else if (op == 'cancel') {
      final ok = await confirm(
        context,
        title: context.l10n.tmCallCancel,
        action: context.l10n.tmCallCancel,
        destructive: true,
      );
      if (!ok) return;
    }
    try {
      await ref
          .read(staffApiProvider)
          .answerCall(call.id, op, date: date, time: time);
    } on Object catch (e) {
      if (context.mounted) showError(context, e);
    }
    ref
      ..invalidate(staffCallsProvider)
      ..invalidate(staffHomeProvider);
  }

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = context.l10n;
    final text = Theme.of(context).textTheme;
    final may = ref.watch(staffMeProvider)?.can('clients.edit') ?? false;
    return Scaffold(
      appBar: AppBar(title: Text(l10n.tmCalls)),
      body: RefreshIndicator(
        onRefresh: pullToRefresh(
          context,
          () => ref.refresh(staffCallsProvider.future),
        ),
        child: AsyncBody(
          value: ref.watch(staffCallsProvider),
          onRetry: () => ref.invalidate(staffCallsProvider),
          builder: (calls) => calls.isEmpty
              ? EmptyState(title: l10n.tmNoCalls, icon: AppIcons.phone)
              : ListView(
                  padding: const EdgeInsets.fromLTRB(16, 8, 16, 32),
                  children: [
                    for (final call in calls)
                      Padding(
                        padding: const EdgeInsets.only(bottom: 10),
                        child: Panel(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.stretch,
                            children: [
                              Row(
                                children: [
                                  Expanded(
                                    child: Text(
                                      '${context.day(call.date)}، ${isolate(call.time)}'
                                          .replaceFirst(
                                            '،',
                                            context.lang == 'ar' ? '،' : ',',
                                          ),
                                      style: text.titleSmall,
                                    ),
                                  ),
                                  StatusChip(
                                    callStatus(context, call.status),
                                    tone: call.status == 'requested'
                                        ? Tone.warn
                                        : Tone.good,
                                  ),
                                ],
                              ),
                              const SizedBox(height: 6),
                              Text(
                                [
                                  isolate(call.requester),
                                  if (call.client != call.requester)
                                    isolate(call.client),
                                  l10n.tmCallWith(isolate(call.manager)),
                                ].join(' · '),
                              ),
                              if (call.timeZone != null)
                                Text(
                                  isolate(call.timeZone!),
                                  style: text.bodySmall,
                                ),
                              if (call.note != null) ...[
                                const SizedBox(height: 6),
                                Text(
                                  isolate(call.note!),
                                  style: text.bodyMedium?.copyWith(
                                    color: context.yb.ink2,
                                  ),
                                ),
                              ],
                              if (may) ...[
                                const SizedBox(height: 12),
                                Wrap(
                                  spacing: 8,
                                  runSpacing: 8,
                                  children: [
                                    if (call.status == 'requested')
                                      FilledButton(
                                        onPressed: () => _answer(
                                          context,
                                          ref,
                                          call,
                                          'confirm',
                                        ),
                                        child: Text(l10n.tmCallConfirm),
                                      ),
                                    OutlinedButton(
                                      onPressed: () =>
                                          _answer(context, ref, call, 'move'),
                                      child: Text(l10n.tmCallMove),
                                    ),
                                    TextButton(
                                      onPressed: () =>
                                          _answer(context, ref, call, 'cancel'),
                                      child: Text(l10n.tmCallCancel),
                                    ),
                                  ],
                                ),
                              ],
                            ],
                          ),
                        ),
                      ),
                  ],
                ),
        ),
      ),
    );
  }
}

class StaffReviewsScreen extends ConsumerWidget {
  const StaffReviewsScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = context.l10n;
    final text = Theme.of(context).textTheme;
    final may = ref.watch(staffMeProvider)?.can('marketing.edit') ?? false;
    return Scaffold(
      appBar: AppBar(title: Text(l10n.tmReviews)),
      body: RefreshIndicator(
        onRefresh: pullToRefresh(
          context,
          () => ref.refresh(staffReviewsProvider.future),
        ),
        child: AsyncBody(
          value: ref.watch(staffReviewsProvider),
          onRetry: () => ref.invalidate(staffReviewsProvider),
          builder: (reviews) => reviews.isEmpty
              ? EmptyState(title: l10n.tmNoReviews, icon: AppIcons.star)
              : ListView(
                  padding: const EdgeInsets.fromLTRB(16, 8, 16, 32),
                  children: [
                    Text(l10n.tmReviewsHelp, style: text.bodySmall),
                    const SizedBox(height: 12),
                    for (final r in reviews)
                      Padding(
                        padding: const EdgeInsets.only(bottom: 10),
                        child: Panel(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.stretch,
                            children: [
                              Row(
                                children: [
                                  Expanded(
                                    child: Text(
                                      isolate(r.name),
                                      style: text.titleSmall,
                                    ),
                                  ),
                                  Icon(
                                    AppIcons.star,
                                    size: 18,
                                    fill: 1,
                                    color: context.yb.accent,
                                  ),
                                  const SizedBox(width: 4),
                                  Text(context.number(r.rating)),
                                ],
                              ),
                              if (r.role != null)
                                Text(isolate(r.role!), style: text.bodySmall),
                              const SizedBox(height: 8),
                              Text(isolate(r.text)),
                              if (may)
                                SwitchListTile(
                                  contentPadding: EdgeInsets.zero,
                                  title: Text(l10n.tmShown),
                                  value: !r.hidden,
                                  onChanged: (on) async {
                                    try {
                                      await ref
                                          .read(staffApiProvider)
                                          .hideReview(r.id, hidden: !on);
                                    } on Object catch (e) {
                                      if (context.mounted) {
                                        showError(context, e);
                                      }
                                    }
                                    ref.invalidate(staffReviewsProvider);
                                  },
                                ),
                            ],
                          ),
                        ),
                      ),
                  ],
                ),
        ),
      ),
    );
  }
}
