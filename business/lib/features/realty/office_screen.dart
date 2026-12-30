import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../core/api/realty_models.dart';
import '../../core/providers.dart';
import '../../core/routing/paths.dart';
import '../../core/session.dart';
import '../../core/theme/icons.dart';
import '../../core/theme/theme.dart';
import '../../core/widgets/l10n.dart';
import '../../core/widgets/states.dart';
import '../studio/studio_widgets.dart';
import 'project_screen.dart';
import 'realty_fields.dart';

final realtyProjectsProvider = FutureProvider.autoDispose<RealtyProjects>(
  (ref) => ref.watch(apiProvider).realtyProjects(ref.watch(appIdProvider)),
);

final realtyReportProvider = FutureProvider.autoDispose
    .family<RealtyReport, String>(
      (ref, period) =>
          ref.watch(apiProvider).realtyReport(ref.watch(appIdProvider), period),
    );

/// The colour of a unit's state, as the dashboard's.
Tone unitTone(String status) => switch (status) {
  'available' => Tone.good,
  'held' => Tone.neutral,
  'reserved' => Tone.warn,
  _ => Tone.info,
};

Tone contractTone(String status) => switch (status) {
  'signed' => Tone.good,
  'sent' => Tone.warn,
  'cancelled' => Tone.bad,
  _ => Tone.neutral,
};

/// 310 A real estate company on the phone: its projects and what is free in
/// them (changed by whoever keeps them), its contracts and the money due, and
/// its reports (for whoever has the app's settings).
class RealtyOfficeScreen extends ConsumerStatefulWidget {
  const RealtyOfficeScreen({super.key, this.initialTab});

  /// contracts or reports.
  final String? initialTab;

  @override
  ConsumerState<RealtyOfficeScreen> createState() => _RealtyOfficeScreenState();
}

class _RealtyOfficeScreenState extends ConsumerState<RealtyOfficeScreen> {
  static int _tabOf(String? name) => switch (name) {
    'contracts' => 1,
    'reports' => 2,
    _ => 0,
  };
  late int _tab = _tabOf(widget.initialTab);

  @override
  void didUpdateWidget(RealtyOfficeScreen old) {
    super.didUpdateWidget(old);
    if (widget.initialTab != null && widget.initialTab != old.initialTab) {
      _tab = _tabOf(widget.initialTab);
    }
  }

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final app = ref.watch(currentAppProvider);
    if (app == null) return const SizedBox.shrink();
    final reports = app.access.settings;
    final tab = _tab == 2 && !reports ? 0 : _tab;
    return Scaffold(
      body: SafeArea(
        bottom: false,
        child: Column(
          children: [
            StudioHeader(title: l10n.realtyOffice),
            Segments(
              labels: [
                l10n.realtyProjects,
                l10n.realtyContracts,
                if (reports) l10n.realtyReport,
              ],
              selected: tab,
              onSelected: (i) => setState(() => _tab = i),
            ),
            const SizedBox(height: 10),
            Expanded(
              child: switch (tab) {
                0 => const _Projects(),
                1 => _Contracts(key: ValueKey(app.id), appId: app.id),
                _ => const _Report(),
              },
            ),
          ],
        ),
      ),
    );
  }
}

/// How much is free, reserved and sold, as one bar with its numbers.
class UnitsBar extends StatelessWidget {
  const UnitsBar(this.counts, {super.key});

  final RealtyUnitCounts counts;

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final parts = [
      (counts.available, l10n.realtyFree, 'available'),
      (counts.held, l10n.realtyHeld, 'held'),
      (counts.reserved, l10n.realtyReserved, 'reserved'),
      (counts.sold, l10n.realtySoldUnits, 'sold'),
    ];
    Color color(String status) => status == 'held'
        ? context.yb.outline
        : toneColors(context, unitTone(status)).$2;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        if (counts.total > 0)
          ExcludeSemantics(
            child: ClipRRect(
              borderRadius: BorderRadius.circular(4),
              child: SizedBox(
                height: 8,
                child: Row(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    for (final (n, _, status) in parts)
                      if (n > 0)
                        Expanded(
                          flex: n,
                          child: ColoredBox(color: color(status)),
                        ),
                  ],
                ),
              ),
            ),
          ),
        const SizedBox(height: 10),
        Wrap(
          spacing: 14,
          runSpacing: 6,
          children: [
            for (final (n, label, status) in parts)
              if (n > 0 || status == 'available')
                Row(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Container(
                      width: 8,
                      height: 8,
                      decoration: BoxDecoration(
                        color: color(status),
                        shape: BoxShape.circle,
                      ),
                    ),
                    const SizedBox(width: 6),
                    Text(
                      '${context.number(n)} $label',
                      style: TextStyle(fontSize: 13, color: context.yb.ink2),
                    ),
                  ],
                ),
          ],
        ),
      ],
    );
  }
}

/// A photo of a project or a unit, or a quiet mark without one.
class RealtyPhoto extends StatelessWidget {
  const RealtyPhoto(this.url, {super.key, this.width, required this.height});

  final String? url;
  final double? width;
  final double height;

  @override
  Widget build(BuildContext context) {
    final c = context.yb;
    final mark = ColoredBox(
      color: c.muted,
      child: Center(child: Icon(AppIcons.listings, color: c.ink2)),
    );
    return ClipRRect(
      borderRadius: BorderRadius.circular(14),
      child: SizedBox(
        width: width,
        height: height,
        child: url == null
            ? mark
            : Image.network(
                url!,
                fit: BoxFit.cover,
                excludeFromSemantics: true,
                errorBuilder: (_, _, _) => mark,
              ),
      ),
    );
  }
}

class _Projects extends ConsumerWidget {
  const _Projects();

  Future<void> _addProject(BuildContext context, WidgetRef ref) async {
    final made = await openForm<RealtyForm>(context, const RealtyProjectForm());
    if (made == null || !context.mounted) return;
    ref.invalidate(realtyProjectsProvider);
    await context.push(Paths.realtyProject(made.text('id')));
  }

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = context.l10n;
    final edits = ref.watch(currentAppProvider)?.access.catalog ?? false;
    return AsyncBody(
      value: ref.watch(realtyProjectsProvider),
      onRetry: () => ref.invalidate(realtyProjectsProvider),
      builder: (d) => RefreshIndicator(
        onRefresh: pullToRefresh(
          context,
          () => ref.refresh(realtyProjectsProvider.future),
        ),
        child: ListView(
          physics: const AlwaysScrollableScrollPhysics(),
          padding: const EdgeInsets.fromLTRB(16, 4, 16, 24),
          children: [
            if (edits)
              Padding(
                padding: const EdgeInsets.only(bottom: 14),
                child: Align(
                  alignment: AlignmentDirectional.centerStart,
                  child: SmallButton(
                    label: l10n.realtyAddProject,
                    icon: AppIcons.add,
                    onPressed: () => _addProject(context, ref),
                  ),
                ),
              ),
            if (d.items.isEmpty && d.properties.total == 0)
              Padding(
                padding: const EdgeInsets.only(top: 60),
                child: Center(child: Text(l10n.realtyNoUnits)),
              ),
            for (final p in d.items)
              Padding(
                padding: const EdgeInsets.only(bottom: 12),
                child: Box(
                  onTap: () => context.push(Paths.realtyUnits(p.id, p.name)),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.stretch,
                    children: [
                      RealtyPhoto(p.photoUrl, height: 150),
                      const SizedBox(height: 12),
                      Text(
                        p.name,
                        style: const TextStyle(
                          fontSize: 18,
                          fontWeight: FontWeight.w700,
                        ),
                      ),
                      Text(
                        [?p.city, p.statusLabel].map(isolate).join(' · '),
                        style: TextStyle(fontSize: 13, color: context.yb.ink2),
                      ),
                      const SizedBox(height: 12),
                      UnitsBar(p.units),
                      if (edits)
                        Align(
                          alignment: AlignmentDirectional.centerEnd,
                          child: TextButton.icon(
                            onPressed: () =>
                                context.push(Paths.realtyProject(p.id)),
                            icon: const Icon(AppIcons.edit, size: 18),
                            label: Text(l10n.realtyEditProject),
                          ),
                        ),
                    ],
                  ),
                ),
              ),
            if (d.properties.total > 0 || edits)
              Box(
                onTap: () => context.push(
                  Paths.realtyUnits('none', l10n.realtyProperties),
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    Text(
                      l10n.realtyProperties,
                      style: const TextStyle(
                        fontSize: 18,
                        fontWeight: FontWeight.w700,
                      ),
                    ),
                    const SizedBox(height: 12),
                    UnitsBar(d.properties),
                  ],
                ),
              ),
          ],
        ),
      ),
    );
  }
}

class _Contracts extends ConsumerStatefulWidget {
  const _Contracts({super.key, required this.appId});

  final String appId;

  @override
  ConsumerState<_Contracts> createState() => _ContractsState();
}

class _ContractsState extends ConsumerState<_Contracts> {
  static const _statuses = ['all', 'draft', 'sent', 'signed', 'cancelled'];
  int _status = 0;
  AsyncValue<RealtyContracts> _first = const AsyncLoading();
  final _more = <RealtyContractItem>[];
  int _page = 1;
  bool _hasMore = false;
  bool _busy = false;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<RealtyContracts> _read(int page) => ref
      .read(apiProvider)
      .realtyContracts(widget.appId, status: _statuses[_status], page: page);

  Future<void> _load() async {
    final asked = _status;
    final value = await AsyncValue.guard(() => _read(1));
    if (!mounted || asked != _status) return;
    setState(() {
      _first = value;
      _more.clear();
      _page = 1;
      _hasMore = value.value?.hasMore ?? false;
    });
  }

  Future<void> _open(String id) async {
    await context.push(Paths.realtyContract(id));
    // Paid, signed or cancelled there.
    if (mounted) await _load();
  }

  Future<void> _next() async {
    setState(() => _busy = true);
    try {
      final asked = _status;
      final next = await _read(_page + 1);
      if (!mounted || asked != _status) return;
      setState(() {
        _page++;
        _more.addAll(next.items);
        _hasMore = next.hasMore;
      });
    } on Object catch (e) {
      if (mounted) showError(context, e);
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final c = context.yb;
    return AsyncBody(
      value: _first,
      onRetry: () {
        setState(() => _first = const AsyncLoading());
        _load();
      },
      builder: (d) => RefreshIndicator(
        onRefresh: _load,
        child: ListView(
          physics: const AlwaysScrollableScrollPhysics(),
          padding: const EdgeInsets.only(top: 4, bottom: 24),
          children: [
            CountRow(
              tiles: [
                CountTile(
                  value: context.number(d.signed),
                  label: l10n.realtySigned,
                ),
                CountTile(
                  value: d.dueSoon,
                  label: l10n.realtyDueSoon('${d.dueDays}'),
                ),
                CountTile(
                  value: d.late ?? context.number(0),
                  label: l10n.realtyLateMoney,
                  tone: d.late == null ? Tone.neutral : Tone.bad,
                ),
              ],
            ),
            if (d.payments.isNotEmpty) ...[
              SectionTitle(l10n.realtyPaymentsDue),
              Padding(
                padding: const EdgeInsets.symmetric(horizontal: 16),
                child: Box(
                  child: Column(
                    children: [
                      for (final (i, p) in d.payments.indexed) ...[
                        if (i > 0) Divider(height: 21, color: c.line),
                        _TwoSides(
                          onTap: () => _open(p.contractId),
                          title: p.client,
                          line: p.unit,
                          value: p.amount,
                          under: p.day,
                          late: p.late,
                        ),
                      ],
                    ],
                  ),
                ),
              ),
            ],
            const SizedBox(height: 16),
            FilterTabs(
              labels: [
                l10n.realtyEverything,
                l10n.realtyDraft,
                l10n.realtySent,
                l10n.realtySigned,
                l10n.realtyCancelled,
              ],
              selected: _status,
              onSelected: (i) {
                setState(() => _status = i);
                _load();
              },
            ),
            const SizedBox(height: 14),
            if (d.items.isEmpty)
              Padding(
                padding: const EdgeInsets.symmetric(vertical: 40),
                child: Center(child: Text(l10n.realtyNoContracts)),
              ),
            for (final k in [...d.items, ..._more])
              Padding(
                padding: const EdgeInsets.fromLTRB(16, 0, 16, 12),
                child: Box(
                  onTap: () => _open(k.id),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        children: [
                          Expanded(
                            child: Text(
                              k.client,
                              style: const TextStyle(
                                fontSize: 17,
                                fontWeight: FontWeight.w700,
                              ),
                            ),
                          ),
                          const SizedBox(width: 8),
                          Tag(k.statusLabel, tone: contractTone(k.status)),
                        ],
                      ),
                      const SizedBox(height: 6),
                      Text(
                        k.price,
                        style: const TextStyle(
                          fontSize: 15,
                          fontWeight: FontWeight.w600,
                        ),
                      ),
                      const SizedBox(height: 4),
                      Text(
                        [k.number, k.unit, ?k.agent].map(isolate).join(' · '),
                        style: TextStyle(fontSize: 13, color: c.ink2),
                      ),
                    ],
                  ),
                ),
              ),
            if (_hasMore) LoadMore(onPressed: _next, busy: _busy),
          ],
        ),
      ),
    );
  }
}

/// Who and what at the start, an amount and its day at the end; under each
/// other where they don't fit.
class _TwoSides extends StatelessWidget {
  const _TwoSides({
    required this.title,
    required this.line,
    required this.value,
    this.under,
    this.late = false,
    this.onTap,
  });

  final String title;
  final String line;
  final String value;
  final String? under;
  final bool late;
  final VoidCallback? onTap;

  @override
  Widget build(BuildContext context) {
    final c = context.yb;
    final quiet = TextStyle(fontSize: 13, color: c.ink2);
    return InkWell(
      onTap: onTap,
      child: Container(
        constraints: const BoxConstraints(minHeight: 44),
        width: double.infinity,
        child: Wrap(
          alignment: WrapAlignment.spaceBetween,
          crossAxisAlignment: WrapCrossAlignment.center,
          spacing: 12,
          runSpacing: 4,
          children: [
            Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  title,
                  style: const TextStyle(
                    fontSize: 15,
                    fontWeight: FontWeight.w600,
                  ),
                ),
                Text(line, style: quiet),
              ],
            ),
            Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  value,
                  style: const TextStyle(
                    fontSize: 15,
                    fontWeight: FontWeight.w600,
                  ),
                ),
                if (under != null)
                  Text(
                    late
                        ? '${context.l10n.realtyLateMoney} · ${isolate(under!)}'
                        : under!,
                    style: late
                        ? quiet.copyWith(
                            color: c.danger,
                            fontWeight: FontWeight.w600,
                          )
                        : quiet,
                  ),
              ],
            ),
          ],
        ),
      ),
    );
  }
}

class _Report extends ConsumerStatefulWidget {
  const _Report();

  @override
  ConsumerState<_Report> createState() => _ReportState();
}

class _ReportState extends ConsumerState<_Report> {
  static const _periods = ['month', 'last', 'quarter', 'year'];
  int _period = 0;

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final c = context.yb;
    final provider = realtyReportProvider(_periods[_period]);
    final quiet = TextStyle(fontSize: 13, height: 1.5, color: c.ink2);
    Widget inset(Widget child) => Padding(
      padding: const EdgeInsets.fromLTRB(16, 0, 16, 12),
      child: child,
    );
    return Column(
      children: [
        FilterTabs(
          labels: [
            l10n.realtyThisMonth,
            l10n.realtyLastMonth,
            l10n.realtyQuarter,
            l10n.realtyYear,
          ],
          selected: _period,
          onSelected: (i) => setState(() => _period = i),
        ),
        Expanded(
          child: AsyncBody(
            value: ref.watch(provider),
            onRetry: () => ref.invalidate(provider),
            builder: (r) => RefreshIndicator(
              onRefresh: pullToRefresh(
                context,
                () => ref.refresh(provider.future),
              ),
              child: ListView(
                physics: const AlwaysScrollableScrollPhysics(),
                padding: const EdgeInsets.only(top: 14, bottom: 24),
                children: [
                  CountRow(
                    tiles: [
                      CountTile(
                        value: context.number(r.clients),
                        label: l10n.realtyNewClients,
                      ),
                      CountTile(
                        value: context.number(r.visits),
                        label: l10n.realtyVisits,
                      ),
                      CountTile(
                        value: context.number(r.contracts),
                        label: l10n.realtyContracts,
                      ),
                    ],
                  ),
                  CountRow(
                    tiles: [
                      CountTile(value: r.sold, label: l10n.realtySoldFor),
                    ],
                  ),
                  SectionTitle(l10n.realtyTeam),
                  if (r.agents.isEmpty)
                    inset(Text(l10n.realtyNoReport, style: quiet)),
                  for (final a in r.agents)
                    inset(
                      Box(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.stretch,
                          children: [
                            Text(
                              a.name,
                              style: const TextStyle(
                                fontSize: 16,
                                fontWeight: FontWeight.w700,
                              ),
                            ),
                            const SizedBox(height: 4),
                            Text(
                              [
                                '${l10n.realtyNewClients}: ${context.number(a.clients)}',
                                '${l10n.realtyVisits}: ${context.number(a.visits)}',
                                '${l10n.realtyContracts}: ${context.number(a.contracts)}',
                              ].map(isolate).join(' · '),
                              style: quiet,
                            ),
                            Text(
                              '${l10n.realtySoldFor}: ${isolate(a.sold)}',
                              style: quiet,
                            ),
                            Text(
                              '${l10n.realtyCommission}: ${isolate(a.commission)}',
                              style: quiet,
                            ),
                          ],
                        ),
                      ),
                    ),
                  SectionTitle(l10n.realtySources),
                  if (r.sources.isEmpty)
                    inset(Text(l10n.realtyNoReport, style: quiet))
                  else
                    inset(Box(child: _Sources(r.sources))),
                  if (r.commissions.isNotEmpty) ...[
                    SectionTitle(l10n.realtyCommissionsDue),
                    inset(
                      Box(
                        child: Column(
                          children: [
                            for (final (i, k) in r.commissions.indexed) ...[
                              if (i > 0) Divider(height: 21, color: c.line),
                              _TwoSides(
                                onTap: () => context.push(
                                  Paths.realtyContract(k.contractId),
                                ),
                                title: k.agent,
                                line: k.about,
                                value: k.amount,
                              ),
                            ],
                          ],
                        ),
                      ),
                    ),
                  ],
                ],
              ),
            ),
          ),
        ),
      ],
    );
  }
}

class _Sources extends StatelessWidget {
  const _Sources(this.sources);

  final List<RealtySourceLine> sources;

  @override
  Widget build(BuildContext context) {
    final c = context.yb;
    final most = sources.fold(1, (m, s) => s.clients > m ? s.clients : m);
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        for (final (i, s) in sources.indexed) ...[
          if (i > 0) const SizedBox(height: 14),
          Text.rich(
            TextSpan(
              text: '${s.label}  ${context.number(s.clients)}',
              style: const TextStyle(fontSize: 14, fontWeight: FontWeight.w600),
              children: [
                if (s.won > 0)
                  TextSpan(
                    text: ' · ${context.l10n.realtyBought('${s.won}')}',
                    style: TextStyle(
                      fontWeight: FontWeight.w400,
                      color: c.ink2,
                    ),
                  ),
              ],
            ),
          ),
          const SizedBox(height: 6),
          ExcludeSemantics(
            child: ClipRRect(
              borderRadius: BorderRadius.circular(4),
              child: LinearProgressIndicator(
                value: s.clients / most,
                minHeight: 8,
                backgroundColor: c.muted,
                color: c.ink,
              ),
            ),
          ),
        ],
      ],
    );
  }
}
