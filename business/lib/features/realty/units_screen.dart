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
import '../../core/widgets/paged_list.dart';
import '../../core/widgets/states.dart';
import '../studio/studio_widgets.dart';
import 'office_screen.dart';
import 'project_screen.dart';
import 'realty_fields.dart';
import 'unit_form.dart';

/// 310 A project's units (or the properties outside projects): each one's
/// price and state, and whose it is when that client is theirs to see.
class RealtyUnitsScreen extends ConsumerStatefulWidget {
  const RealtyUnitsScreen({
    super.key,
    required this.project,
    required this.name,
  });

  final String project;
  final String name;

  @override
  ConsumerState<RealtyUnitsScreen> createState() => _RealtyUnitsScreenState();
}

class _RealtyUnitsScreenState extends ConsumerState<RealtyUnitsScreen> {
  static const _statuses = ['all', 'available', 'held', 'reserved', 'sold'];
  int _status = 0;
  bool _searching = false;
  String? _query;
  Map<String, int> _counts = const {};
  final _list = GlobalKey<PagedListState<RealtyListUnit>>();

  /// [unit] changed, or a new one when it is null.
  Future<void> _edit(RealtyListUnit? unit) async {
    final l10n = context.l10n;
    final api = ref.read(apiProvider);
    final appId = ref.read(appIdProvider);
    final alone = widget.project == 'none';
    RealtyUnitForm form(RealtyForm from) => RealtyUnitForm(
      unit: unit == null ? null : from,
      id: unit?.id,
      project: alone ? null : widget.project,
      clientId: unit?.clientId,
      currency: from.text('currency'),
      areaUnit: areaUnitOf(context, from),
    );
    final saved = await openForm<bool>(
      context,
      FormLoader(
        title:
            unit?.title ??
            (alone ? l10n.realtyAddProperty : l10n.realtyAddUnit),
        load: () => unit != null
            ? api.realtyUnit(appId, unit.id)
            : api.realtyProjects(appId).then((d) => d.money),
        builder: form,
      ),
    );
    if (saved != true || !mounted) return;
    ref
      ..invalidate(realtyProjectsProvider)
      ..invalidate(realtyProjectProvider(widget.project));
    showMessage(context, l10n.saved);
    await _list.currentState?.reload();
  }

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final appId = ref.watch(appIdProvider);
    final api = ref.watch(apiProvider);
    final status = _statuses[_status];
    final edits = ref.watch(currentAppProvider)?.access.catalog ?? false;
    String label(String text, String key) =>
        _counts.isEmpty ? text : '$text ${context.number(_counts[key] ?? 0)}';
    return Scaffold(
      appBar: AppBar(
        title: Text(widget.name),
        actions: [
          IconButton(
            tooltip: l10n.searchAction,
            icon: const Icon(AppIcons.search),
            onPressed: () => setState(() => _searching = true),
          ),
        ],
      ),
      body: Column(
        children: [
          if (_searching)
            SearchBarField(
              hint: l10n.realtyFindUnit,
              onSubmitted: (q) => setState(() => _query = q),
              onClose: () => setState(() {
                _searching = false;
                _query = null;
              }),
            ),
          FilterTabs(
            labels: [
              l10n.realtyEverything,
              label(l10n.realtyFree, 'available'),
              label(l10n.realtyHeld, 'held'),
              label(l10n.realtyReserved, 'reserved'),
              label(l10n.realtySoldUnits, 'sold'),
            ],
            selected: _status,
            onSelected: (i) => setState(() => _status = i),
          ),
          if (edits)
            Padding(
              padding: const EdgeInsets.fromLTRB(16, 14, 16, 0),
              child: Align(
                alignment: AlignmentDirectional.centerStart,
                child: SmallButton(
                  label: widget.project == 'none'
                      ? l10n.realtyAddProperty
                      : l10n.realtyAddUnit,
                  icon: AppIcons.add,
                  onPressed: () => _edit(null),
                ),
              ),
            ),
          Expanded(
            child: PagedList<RealtyListUnit>(
              key: _list,
              filter: '$appId-$status-$_query',
              padding: const EdgeInsets.fromLTRB(16, 14, 16, 24),
              spacing: 10,
              load: (page) async {
                final result = await api.realtyUnits(
                  appId,
                  project: widget.project,
                  status: status,
                  query: _query,
                  page: page,
                );
                if (mounted) setState(() => _counts = result.counts);
                return result;
              },
              empty: EmptyState(
                icon: AppIcons.listings,
                title: l10n.realtyNoUnits,
              ),
              itemBuilder: (context, u) => _UnitCard(
                u,
                onTap: edits
                    ? () => _edit(u)
                    : u.clientId == null
                    ? null
                    : () => context.push(Paths.realtyClient(u.clientId!)),
              ),
            ),
          ),
        ],
      ),
    );
  }
}

class _UnitCard extends StatelessWidget {
  const _UnitCard(this.unit, {this.onTap});

  final RealtyListUnit unit;
  final VoidCallback? onTap;

  @override
  Widget build(BuildContext context) {
    final c = context.yb;
    final u = unit;
    return Box(
      padding: const EdgeInsets.all(12),
      onTap: onTap,
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          RealtyPhoto(u.photoUrl, width: 72, height: 72),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  u.title,
                  style: const TextStyle(
                    fontSize: 16,
                    fontWeight: FontWeight.w700,
                  ),
                ),
                const SizedBox(height: 2),
                Text(
                  [
                    u.line,
                    u.purposeLabel,
                  ].where((t) => t.isNotEmpty).join(' · '),
                  style: TextStyle(fontSize: 13, height: 1.4, color: c.ink2),
                ),
                const SizedBox(height: 6),
                Wrap(
                  spacing: 10,
                  runSpacing: 6,
                  crossAxisAlignment: WrapCrossAlignment.center,
                  children: [
                    if (u.price != null)
                      Text(
                        u.price!,
                        style: const TextStyle(
                          fontSize: 15,
                          fontWeight: FontWeight.w600,
                        ),
                      ),
                    Tag(u.statusLabel, tone: unitTone(u.status)),
                  ],
                ),
                if (u.clientName != null) ...[
                  const SizedBox(height: 6),
                  IconLine(AppIcons.person, u.clientName!),
                ],
              ],
            ),
          ),
        ],
      ),
    );
  }
}
