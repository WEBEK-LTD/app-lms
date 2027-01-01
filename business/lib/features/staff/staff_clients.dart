import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../core/api/content_models.dart';
import '../../core/api/staff_models.dart';
import '../../core/providers.dart';
import '../../core/routing/paths.dart';
import '../../core/theme/icons.dart';
import '../../core/theme/theme.dart';
import '../../core/widgets/adaptive.dart';
import '../../core/widgets/contact.dart';
import '../../core/widgets/digits.dart';
import '../../core/widgets/l10n.dart';
import '../../core/widgets/paged_list.dart';
import '../../core/widgets/states.dart';
import 'staff_data.dart';
import 'staff_work.dart' show PaymentRow;
import 'staff_words.dart';
import '../content/content_common.dart';

const _groups = ['waiting', 'renew', 'expired', 'live', 'suspended'];

/// 301 Every client by what the team does next, the most urgent first, as
/// the admin's Clients.
class StaffClientsScreen extends ConsumerStatefulWidget {
  const StaffClientsScreen({super.key, this.initialGroup});

  final String? initialGroup;

  @override
  ConsumerState<StaffClientsScreen> createState() => _StaffClientsState();
}

class _StaffClientsState extends ConsumerState<StaffClientsScreen> {
  late String? _group = _groups.contains(widget.initialGroup)
      ? widget.initialGroup
      : null;
  String _query = '';
  Map<String, int> _counts = const {};
  Timer? _typing;

  @override
  void dispose() {
    _typing?.cancel();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    return Scaffold(
      appBar: AppBar(title: Text(l10n.tmClients)),
      body: Column(
        children: [
          Padding(
            padding: const EdgeInsets.fromLTRB(16, 4, 16, 8),
            child: TextField(
              textInputAction: TextInputAction.search,
              autocorrect: false,
              decoration: InputDecoration(
                hintText: l10n.tmClientSearch,
                prefixIcon: const Icon(AppIcons.search),
              ),
              onChanged: (v) {
                _typing?.cancel();
                _typing = Timer(const Duration(milliseconds: 400), () {
                  if (mounted) setState(() => _query = latinDigits(v).trim());
                });
              },
            ),
          ),
          SizedBox(
            height: 48,
            child: ListView(
              scrollDirection: Axis.horizontal,
              padding: const EdgeInsets.symmetric(horizontal: 12),
              children: [
                for (final g in [null, ..._groups])
                  Padding(
                    padding: const EdgeInsets.symmetric(horizontal: 4),
                    child: ChoiceChip(
                      selected: _group == g,
                      label: Text(
                        g == null
                            ? l10n.tmAll
                            : [
                                groupName(context, g),
                                if ((_counts[g] ?? 0) > 0)
                                  context.number(_counts[g]!),
                              ].join(' '),
                      ),
                      onSelected: (_) => setState(() => _group = g),
                    ),
                  ),
              ],
            ),
          ),
          Expanded(
            child: PagedList<StaffClient>(
              key: ValueKey('$_group $_query'),
              load: (page) async {
                final result = await ref
                    .read(staffApiProvider)
                    .clients(
                      page: page,
                      query: _query.isEmpty ? null : _query,
                      group: _group,
                    );
                if (mounted) setState(() => _counts = result.counts);
                return result;
              },
              empty: EmptyState(title: l10n.tmNoClients, icon: AppIcons.users),
              itemBuilder: (context, c) => _ClientCard(c),
            ),
          ),
        ],
      ),
    );
  }
}

/// "6 days left", "Ended 3 Dec", "For life".
String planLine(BuildContext context, StaffClient c) {
  final l10n = context.l10n;
  if (c.lifetime) return l10n.tmLifetime;
  final ends = c.endsAt;
  final left = c.daysLeft;
  if (ends == null || left == null) return l10n.tmNoPlan;
  if (left <= 0) return l10n.tmEndedOn(context.date(ends));
  return left <= 30 ? l10n.tmDaysLeft(left) : l10n.tmEndsOn(context.date(ends));
}

class _ClientCard extends StatelessWidget {
  const _ClientCard(this.client);
  final StaffClient client;

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final c = context.yb;
    final waiting = client.group == 'waiting';
    return Panel(
      padding: EdgeInsets.zero,
      child: StaffRow(
        title: isolate(client.name),
        subtitle: [
          waiting
              ? l10n.tmClientSince(context.ago(client.createdAt))
              : planLine(context, client),
          l10n.tmAppsCount(client.apps),
        ].join(' · '),
        trailing: StatusChip(
          groupName(context, client.group),
          tone: groupTone(client.group),
        ),
        below: client.group == 'renew' || client.group == 'expired'
            ? ClipRRect(
                borderRadius: BorderRadius.circular(4),
                child: LinearProgressIndicator(
                  value: client.used,
                  minHeight: 4,
                  color: client.group == 'expired' ? c.danger : c.warning,
                ),
              )
            : null,
        onTap: () => openDetail(context, TeamPaths.client(client.id)),
      ),
    );
  }
}

/// 301 One client: how to reach them, their apps, payments and what happened.
class StaffClientScreen extends ConsumerWidget {
  const StaffClientScreen({super.key, required this.clientId});

  final String clientId;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = context.l10n;
    final provider = staffClientProvider(clientId);
    final detail = ref.watch(provider);
    final text = Theme.of(context).textTheme;
    final c = context.yb;
    return Scaffold(
      appBar: AppBar(
        title: Text(detail.value?.client.name ?? l10n.tmClients),
        actions: [
          if (detail.value != null)
            IconButton(
              key: const ValueKey('client-whole'),
              tooltip: l10n.allDetails,
              icon: const Icon(AppIcons.edit),
              onPressed: () => openContent(
                context,
                ref,
                ContentTo('clients', as: ContentAs.item, item: clientId),
              ),
            ),
        ],
      ),
      body: RefreshIndicator(
        onRefresh: pullToRefresh(context, () => ref.refresh(provider.future)),
        child: AsyncBody(
          value: detail,
          onRetry: () => ref.invalidate(provider),
          builder: (d) => ListView(
            padding: const EdgeInsets.fromLTRB(16, 8, 16, 32),
            children: [
              Panel(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    PersonCard(
                      name: d.client.name,
                      phone: d.client.whatsapp.isEmpty
                          ? null
                          : d.client.whatsapp,
                      email: d.client.email,
                      note: [
                        l10n.tmClientSince(context.date(d.client.createdAt)),
                        d.client.lastSeenAt == null
                            ? l10n.tmNeverSeen
                            : l10n.tmSeen(context.ago(d.client.lastSeenAt!)),
                      ].join(' · '),
                    ),
                    const SizedBox(height: 12),
                    Wrap(
                      spacing: 8,
                      runSpacing: 8,
                      crossAxisAlignment: WrapCrossAlignment.center,
                      children: [
                        StatusChip(
                          groupName(context, d.client.group),
                          tone: groupTone(d.client.group),
                        ),
                        StatusChip(planLine(context, d.client)),
                        if (d.site != null)
                          ActionPill(
                            icon: AppIcons.web,
                            label: l10n.tmOpenSite,
                            onPressed: () => openLink(context, ref, d.site),
                          ),
                      ],
                    ),
                  ],
                ),
              ),
              if (d.teamNote != null) ...[
                SectionTitle(l10n.tmTeamNote, start: 4),
                Panel(child: Text(isolate(d.teamNote!))),
              ],
              SectionTitle(l10n.tmClientApps, start: 4),
              Panel(
                padding: const EdgeInsets.symmetric(vertical: 4),
                child: d.apps.isEmpty
                    ? ListTile(title: Text(l10n.tmClientNoApps))
                    : Column(
                        children: [
                          for (final app in d.apps)
                            StaffRow(
                              title: isolate(app.name),
                              subtitle: [
                                app.plan ?? l10n.tmNoPlan,
                                if (app.lifetime)
                                  l10n.tmLifetime
                                else if (app.endsAt != null)
                                  app.endsAt!.isAfter(DateTime.now())
                                      ? l10n.tmEndsOn(context.date(app.endsAt!))
                                      : l10n.tmEndedOn(
                                          context.date(app.endsAt!),
                                        ),
                              ].join(' · '),
                              trailing: app.buildStatus == null
                                  ? null
                                  : StatusChip(
                                      '${isolate(app.buildVersion!)} ${buildStatus(context, app.buildStatus!)}',
                                      tone: buildTone(app.buildStatus!),
                                    ),
                            ),
                        ],
                      ),
              ),
              SectionTitle(l10n.tmPayments, start: 4),
              Panel(
                padding: const EdgeInsets.symmetric(vertical: 4),
                child: d.payments.isEmpty
                    ? ListTile(title: Text(l10n.tmNoPayments))
                    : Column(
                        children: [
                          for (final p in d.payments)
                            PaymentRow(p, showClient: false),
                        ],
                      ),
              ),
              if (d.timeline.isNotEmpty) ...[
                SectionTitle(l10n.tmHappened, start: 4),
                Panel(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.stretch,
                    children: [
                      for (final (i, t) in d.timeline.indexed)
                        Padding(
                          padding: EdgeInsets.only(top: i == 0 ? 0 : 14),
                          child: Row(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Padding(
                                padding: const EdgeInsets.only(top: 6),
                                child: Container(
                                  width: 8,
                                  height: 8,
                                  decoration: BoxDecoration(
                                    shape: BoxShape.circle,
                                    color: switch (t.tone) {
                                      'good' => c.success,
                                      'bad' => c.danger,
                                      _ => c.outline,
                                    },
                                  ),
                                ),
                              ),
                              const SizedBox(width: 12),
                              Expanded(
                                child: Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    Text(
                                      isolate(t.title),
                                      style: text.bodyMedium,
                                    ),
                                    Text(
                                      [
                                        if (t.detail != null)
                                          isolate(t.detail!),
                                        if (t.app != null) isolate(t.app!),
                                        context.dateTime(t.at),
                                      ].join(' · '),
                                      style: text.bodySmall?.copyWith(
                                        color: c.ink2,
                                      ),
                                    ),
                                  ],
                                ),
                              ),
                            ],
                          ),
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
