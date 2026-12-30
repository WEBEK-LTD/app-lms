import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../core/api/realty_models.dart';
import '../../core/providers.dart';
import '../../core/routing/paths.dart';
import '../../core/session.dart';
import '../../core/theme/icons.dart';
import '../../core/theme/theme.dart';
import '../../core/widgets/contact.dart';
import '../../core/widgets/l10n.dart';
import '../../core/widgets/paged_list.dart';
import '../../core/widgets/states.dart';
import '../studio/studio_widgets.dart';
import 'realty_sheets.dart';

final realtyDayProvider = FutureProvider.autoDispose<RealtyDay>(
  (ref) => ref.watch(apiProvider).realtyDay(ref.watch(appIdProvider)),
);

/// The colour of a client's stage, or of a visit's state.
Tone realtyTone(String status) => switch (status) {
  'new' || 'requested' => Tone.warn,
  'viewing' || 'contacted' => Tone.info,
  'negotiation' => Tone.accent,
  'won' || 'confirmed' || 'done' => Tone.good,
  'lost' || 'missed' || 'cancelled' => Tone.bad,
  _ => Tone.neutral,
};

/// 310 A real estate office's clients on an agent's phone: their day (who
/// nobody has called, today's visits, who to talk to), and every client.
class RealtyClientsScreen extends ConsumerStatefulWidget {
  const RealtyClientsScreen({super.key});

  @override
  ConsumerState<RealtyClientsScreen> createState() =>
      _RealtyClientsScreenState();
}

class _RealtyClientsScreenState extends ConsumerState<RealtyClientsScreen> {
  static const _stages = [
    'open',
    'new',
    'contacted',
    'viewing',
    'negotiation',
    'won',
    'lost',
  ];
  int _tab = 0;
  int _stage = 0;
  int _version = 0;
  bool _searching = false;
  String? _query;
  Map<String, int> _counts = const {};

  void _changed() {
    ref.invalidate(realtyDayProvider);
    setState(() => _version++);
  }

  Future<void> _open(String id) async {
    await context.push(Paths.realtyClient(id));
    if (mounted) _changed();
  }

  Future<void> _add() async {
    final made = await addClientSheet(context);
    if (made == null || !mounted) return;
    await _open(made.client.id);
  }

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final app = ref.watch(currentAppProvider);
    if (app == null) return const SizedBox.shrink();
    return Scaffold(
      body: SafeArea(
        bottom: false,
        child: Column(
          children: [
            StudioHeader(
              title: l10n.realtyClients,
              actions: [
                IconButton(
                  tooltip: l10n.searchAction,
                  icon: const Icon(AppIcons.search),
                  onPressed: () => setState(() {
                    _searching = !_searching;
                    _tab = 1;
                    if (!_searching) _query = null;
                  }),
                ),
                IconButton(
                  tooltip: l10n.realtyAdd,
                  icon: Icon(AppIcons.newUsers, color: context.yb.accentText),
                  onPressed: _add,
                ),
                const SizedBox(width: 8),
              ],
            ),
            if (_searching)
              SearchBarField(
                hint: l10n.searchMembers,
                onSubmitted: (q) => setState(() => _query = q),
                onClose: () => setState(() {
                  _searching = false;
                  _query = null;
                }),
              ),
            Segments(
              labels: [l10n.realtyDay, l10n.realtyAll],
              selected: _tab,
              onSelected: (i) => setState(() {
                _tab = i;
                if (i == 0) {
                  _searching = false;
                  _query = null;
                }
              }),
            ),
            const SizedBox(height: 10),
            Expanded(child: _tab == 0 ? _day() : _all(app.id)),
          ],
        ),
      ),
    );
  }

  Widget _day() => AsyncBody(
    value: ref.watch(realtyDayProvider),
    onRetry: () => ref.invalidate(realtyDayProvider),
    builder: (day) {
      final l10n = context.l10n;
      Widget client(RealtyClient c) => Padding(
        padding: const EdgeInsets.only(bottom: 12),
        child: RealtyClientCard(
          client: c,
          onOpen: () => _open(c.id),
          onChanged: _changed,
        ),
      );
      return RefreshIndicator(
        onRefresh: pullToRefresh(
          context,
          () => ref.refresh(realtyDayProvider.future),
        ),
        child: ListView(
          physics: const AlwaysScrollableScrollPhysics(),
          padding: const EdgeInsets.fromLTRB(0, 4, 0, 24),
          children: [
            CountRow(
              tiles: [
                CountTile(
                  value: context.number(day.lateCount),
                  label: l10n.realtyLate,
                  tone: day.lateCount > 0 ? Tone.bad : Tone.neutral,
                ),
                CountTile(
                  value: context.number(day.visitCount),
                  label: l10n.realtyVisits,
                ),
                CountTile(
                  value: context.number(day.dueCount),
                  label: l10n.realtyDue,
                ),
              ],
            ),
            if (day.isEmpty)
              Padding(
                padding: const EdgeInsets.only(top: 40),
                child: _Quiet(
                  title: l10n.realtyNothing,
                  text: l10n.realtyNothingText,
                ),
              ),
            if (day.late.isNotEmpty) SectionTitle(l10n.realtyLate),
            _Inset([for (final c in day.late) client(c)]),
            if (day.visits.isNotEmpty) SectionTitle(l10n.realtyVisits),
            _Inset([
              for (final v in day.visits)
                Padding(
                  padding: const EdgeInsets.only(bottom: 12),
                  child: RealtyVisitCard(
                    visit: v,
                    onOpen: () => _open(v.leadId),
                    onChanged: _changed,
                  ),
                ),
            ]),
            if (day.due.isNotEmpty) SectionTitle(l10n.realtyDue),
            _Inset([for (final c in day.due) client(c)]),
          ],
        ),
      );
    },
  );

  Widget _all(String appId) {
    final l10n = context.l10n;
    final api = ref.watch(apiProvider);
    // A search looks through everyone.
    final stage = _query != null ? 'all' : _stages[_stage];
    return Column(
      children: [
        if (_query == null)
          FilterTabs(
            labels: [
              l10n.realtyOpen,
              l10n.realtyStageNew,
              l10n.realtyStageContacted,
              l10n.realtyStageViewing,
              l10n.realtyStageNegotiation,
              l10n.realtyStageWon,
              l10n.realtyStageLost,
            ],
            counts: {1: _counts['new'] ?? 0},
            selected: _stage,
            onSelected: (i) => setState(() => _stage = i),
          ),
        Expanded(
          child: PagedList<RealtyClient>(
            key: ValueKey('$appId-$stage-$_query-$_version'),
            padding: const EdgeInsets.fromLTRB(16, 14, 16, 24),
            spacing: 12,
            load: (page) async {
              final result = await api.realtyClients(
                appId,
                stage: stage,
                query: _query,
                page: page,
              );
              if (mounted) setState(() => _counts = result.counts);
              return result;
            },
            empty: EmptyState(
              icon: AppIcons.users,
              title: l10n.realtyNoClients,
            ),
            itemBuilder: (context, c) => RealtyClientCard(
              client: c,
              onOpen: () => _open(c.id),
              onChanged: _changed,
            ),
          ),
        ),
      ],
    );
  }
}

class _Inset extends StatelessWidget {
  const _Inset(this.children);

  final List<Widget> children;

  @override
  Widget build(BuildContext context) => Padding(
    padding: const EdgeInsets.symmetric(horizontal: 16),
    child: Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: children,
    ),
  );
}

/// Nothing to do, said without an error's look.
class _Quiet extends StatelessWidget {
  const _Quiet({required this.title, required this.text});

  final String title;
  final String text;

  @override
  Widget build(BuildContext context) => Padding(
    padding: const EdgeInsets.symmetric(horizontal: 32),
    child: Column(
      children: [
        Icon(AppIcons.checkCircle, size: 44, color: context.yb.success),
        const SizedBox(height: 14),
        Text(
          title,
          textAlign: TextAlign.center,
          style: const TextStyle(fontSize: 17, fontWeight: FontWeight.w700),
        ),
        const SizedBox(height: 6),
        Text(
          text,
          textAlign: TextAlign.center,
          style: TextStyle(fontSize: 14, height: 1.5, color: context.yb.ink2),
        ),
      ],
    ),
  );
}

/// A client: who, what they want, when to talk to them, and the call itself.
class RealtyClientCard extends ConsumerWidget {
  const RealtyClientCard({
    super.key,
    required this.client,
    required this.onOpen,
    required this.onChanged,
  });

  final RealtyClient client;
  final VoidCallback onOpen;
  final VoidCallback onChanged;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = context.l10n;
    final c = context.yb;
    final what = [?client.line, ?client.money].map(isolate).join(' · ');
    Future<void> reach(String kind) async {
      final after = await reachOut(
        context,
        ref,
        id: client.id,
        name: client.name,
        phone: client.phone,
        kind: kind,
      );
      if (after != null) onChanged();
    }

    return Box(
      onTap: onOpen,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Expanded(
                child: Text(
                  client.name,
                  style: const TextStyle(
                    fontSize: 17,
                    fontWeight: FontWeight.w700,
                  ),
                ),
              ),
              const SizedBox(width: 8),
              Tag(client.stageLabel, tone: realtyTone(client.stage)),
            ],
          ),
          if (what.isNotEmpty) ...[
            const SizedBox(height: 6),
            Text(what, style: const TextStyle(fontSize: 14)),
          ],
          const SizedBox(height: 6),
          Text.rich(
            TextSpan(
              style: TextStyle(fontSize: 13, color: c.ink2),
              children: [
                TextSpan(
                  text: client.when,
                  style: client.late
                      ? TextStyle(color: c.danger, fontWeight: FontWeight.w600)
                      : null,
                ),
                TextSpan(
                  text: [
                    '',
                    client.sourceLabel,
                    ?client.agent,
                  ].map((t) => t.isEmpty ? t : isolate(t)).join(' · '),
                ),
              ],
            ),
          ),
          if (client.phone != null) ...[
            const SizedBox(height: 12),
            Wrap(
              spacing: 8,
              runSpacing: 8,
              children: [
                SmallButton(
                  label: l10n.call,
                  icon: AppIcons.phone,
                  filled: true,
                  onPressed: () => reach('call'),
                ),
                SmallButton(
                  label: l10n.whatsappAction,
                  icon: AppIcons.whatsapp,
                  quiet: true,
                  onPressed: () => reach('whatsapp'),
                ),
              ],
            ),
          ],
        ],
      ),
    );
  }
}

/// A visit: who, what and when, with what it can be answered with now.
class RealtyVisitCard extends ConsumerWidget {
  const RealtyVisitCard({
    super.key,
    required this.visit,
    required this.onChanged,
    this.onOpen,
  });

  final RealtyVisit visit;

  /// Null on the client's own page.
  final VoidCallback? onOpen;
  final VoidCallback onChanged;

  Future<void> _answer(
    BuildContext context,
    WidgetRef ref,
    String status,
  ) async {
    final l10n = context.l10n;
    if (status == 'cancelled' &&
        !await confirm(
          context,
          title: l10n.realtyCancelVisit,
          text: l10n.realtyCancelVisitText,
          action: l10n.realtyCancelVisit,
          destructive: true,
        )) {
      return;
    }
    try {
      final after = await ref
          .read(apiProvider)
          .answerRealtyVisit(ref.read(appIdProvider), visit.id, status);
      if (context.mounted) {
        showMessage(context, '${isolate(visit.client)}: ${after.statusLabel}');
      }
    } on Object catch (e) {
      if (context.mounted) showError(context, e);
    }
    onChanged();
  }

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = context.l10n;
    final c = context.yb;
    final v = visit;
    return Box(
      onTap: onOpen,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Expanded(
                child: Text(
                  v.when,
                  style: const TextStyle(
                    fontSize: 17,
                    fontWeight: FontWeight.w700,
                  ),
                ),
              ),
              const SizedBox(width: 8),
              Tag(v.statusLabel, tone: realtyTone(v.status)),
            ],
          ),
          const SizedBox(height: 8),
          if (onOpen != null) ...[
            IconLine(AppIcons.person, isolate(v.client)),
            const SizedBox(height: 6),
          ],
          IconLine(AppIcons.location, isolate(v.what)),
          if (v.note != null)
            Padding(
              padding: const EdgeInsets.only(top: 6),
              child: Text(
                isolate(v.note!),
                style: TextStyle(fontSize: 13, color: c.ink2),
              ),
            ),
          if (v.answers.isNotEmpty || v.phone != null) ...[
            const SizedBox(height: 12),
            Wrap(
              spacing: 8,
              runSpacing: 8,
              children: [
                for (final a in v.answers)
                  SmallButton(
                    label: switch (a) {
                      'confirmed' => l10n.realtyConfirm,
                      'done' => l10n.realtyCame,
                      'missed' => l10n.realtyMissed,
                      _ => l10n.cancel,
                    },
                    filled: a == 'confirmed' || a == 'done',
                    onPressed: () => _answer(context, ref, a),
                  ),
                if (onOpen != null && v.phone != null)
                  SmallButton(
                    label: l10n.call,
                    icon: AppIcons.phone,
                    quiet: true,
                    onPressed: () => openLink(context, ref, telUrl(v.phone!)),
                  ),
              ],
            ),
          ],
        ],
      ),
    );
  }
}
